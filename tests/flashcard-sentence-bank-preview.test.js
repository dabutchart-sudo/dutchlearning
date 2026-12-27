import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {createSentenceBankPreview} from '../preview/serve-sentence-bank.mjs';
import {createPilotStore} from '../preview/sentence-bank-store.mjs';
import {selectPilotSentence} from '../src/engine/flashcard-sentence-pilot.js';

const fixtureCard = 'fixture-1';
const fixtureSentence = 'fixture-1-example-1';
const fixedTime = () => '2026-12-27T12:00:00Z';
const mock = (scenario, requestId, extra = {}) => ({scenario, requestId, cardId: fixtureCard, sentenceId: fixtureSentence, revision: 1, ...extra});
const select = view => selectPilotSentence(view.cards[0], view.pairs, {presentationId: 'study', exposures: view.exposures});

test('two HTTP clients share edits, persistent revision history and idempotent exposure', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'zin-bank-preview-test-'));
  const file = join(directory, 'state.json');
  t.after(() => rmSync(directory, {recursive: true, force: true}));
  const server = createSentenceBankPreview(createPilotStore({file, now: fixedTime}));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const device = () => ({
    async view() { return (await fetch(base + '/api/state')).json(); },
    async post(route, data, origin = base) {
      return fetch(`${base}/api/${route}`, {method: 'POST', headers: {origin, 'Content-Type': 'application/json'}, body: JSON.stringify(data)});
    },
  });
  const iphone = device();
  const mac = device();
  const before = await iphone.view();
  assert.equal(before.cards.length, 24);
  assert.equal(select(before).sentenceId, fixtureSentence);
  const otherChange = fixture => ({sentenceId: fixtureSentence, revision: 1, nl: 'Ik loop naar huis.', en: fixture});
  const correction = otherChange('I walk home.');
  assert.equal((await iphone.post('edit', correction, 'https://elsewhere.test')).status, 403);
  const edits = await Promise.all([iphone.post('edit', correction), mac.post('edit', otherChange('I am walking home.'))]);
  assert.deepEqual(edits.map(result => result.status).sort(), [200, 409]);
  const synced = await mac.view();
  const edited = synced.pairs.find(item => item.id === fixtureSentence);
  assert.equal(edited.revision, 2);
  assert.equal(edited.review, null);
  const previouslyShown = {presentationId: 'phone-hint', sentenceId: fixtureSentence, revision: 1};
  assert.equal((await iphone.post('exposure', previouslyShown)).status, 200);
  assert.equal((await mac.post('exposure', previouslyShown)).status, 200);
  assert.equal((await mac.post('exposure', {...previouslyShown, revision: 2})).status, 409);
  const reopened = createPilotStore({file, now: fixedTime}).view();
  assert.equal(reopened.exposures.length, 1);
  assert.equal(reopened.exposures[0].revision, 1);
  assert.notEqual(select(reopened).sentenceId, fixtureSentence);
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(raw.sentences.find(item => item.id === fixtureSentence && item.revision === 1).reviews[0].status, 'approved');
  assert.equal('nl' in raw.exposures[0], false);
  const page = await fetch(base);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('Content-Security-Policy'), /connect-src 'self'/);
  assert.equal((await fetch(base + '/.env')).status, 404);
  assert.equal((await fetch(base + '/supabase/config.toml')).status, 404);
});

test('generation is pending until independent review and duplicate candidates do not multiply', async () => {
  const store = createPilotStore({now: fixedTime});
  const generated = await store.requestMock('generation', mock('approved', 'generate-1'));
  assert.match(generated.message, /separate mock review/);
  let candidate = store.view().pairs.find(pair => pair.source === 'mock');
  assert.equal(candidate.review, null);
  await store.requestMock('review', mock('approved', 'review-1', {sentenceId: candidate.id}));
  candidate = store.view().pairs.find(pair => pair.id === candidate.id);
  assert.equal(candidate.review.status, 'approved');
  assert.equal(candidate.review.checks.grammar, 'pass');
  assert.deepEqual(await store.requestMock('generation', mock('approved', 'generate-1')), generated);
  const duplicate = await store.requestMock('generation', mock('approved', 'generate-2'));
  assert.match(duplicate.message, /existing pair/);
  assert.equal(store.view().pairs.filter(pair => pair.source === 'mock').length, 1);
  assert.equal(store.view().budget.generation, 4);
  assert.equal(store.view().budget.review, 1);
});

test('uncertain, rejected, malformed and unavailable reviews stay out of rotation', async () => {
  for (const [scenario, expected] of [['uncertain', 'uncertain'], ['rejected', 'rejected'], ['malformed', 'uncertain'], ['unavailable', 'uncertain']]) {
    const store = createPilotStore({now: fixedTime});
    await store.requestMock('review', mock(scenario, 'review'));
    const view = store.view();
    assert.equal(view.pairs.find(pair => pair.id === fixtureSentence).review.status, expected);
    assert.notEqual(select(view).sentenceId, fixtureSentence);
    assert.equal(view.budget.review, scenario === 'unavailable' ? 2 : 1);
  }
  const store = createPilotStore({now: fixedTime});
  await store.requestMock('generation', mock('malformed', 'bad-generation'));
  assert.equal(store.view().pairs.some(pair => pair.source === 'mock'), false);
  store.edit({sentenceId: fixtureSentence, revision: 1, nl: 'Ik fiets naar huis.', en: 'I cycle home.'});
  await store.requestMock('review', mock('approved', 'wrong-word', {revision: 2}));
  assert.equal(store.view().pairs.find(pair => pair.id === fixtureSentence).review.status, 'rejected');
});

test('an edit during a mock review keeps the new revision pending', async () => {
  let complete;
  const review = () => new Promise(resolve => { complete = resolve; });
  const store = createPilotStore({now: fixedTime, review});
  const inFlight = store.requestMock('review', mock('approved', 'review'));
  store.edit({sentenceId: fixtureSentence, revision: 1, nl: 'Ik loop naar huis.', en: 'I walk home.'});
  complete({cost: 1, reply: {status: 'approved'}});
  assert.match((await inFlight).message, /changed during review/);
  assert.equal(store.view().pairs.find(pair => pair.id === fixtureSentence).review, null);
  assert.equal(store.view().budget.review, 1);
});

test('spending reservations are shared across stages and survive retries, failures and UTC rollovers', async () => {
  let day = '2026-12-27T23:59:59Z';
  let finish;
  const generate = () => new Promise((_, reject) => { finish = reject; });
  const store = createPilotStore({now: () => day, limits: {day: 4, month: 4}, generate});
  const first = store.requestMock('generation', mock('unavailable', 'one'));
  const replay = store.requestMock('generation', mock('unavailable', 'one'));
  const concurrent = store.requestMock('review', mock('approved', 'two'));
  await assert.rejects(replay, {status: 409});
  await assert.rejects(concurrent, {status: 429, message: /daily/});
  finish(new Error('Ambiguous completion'));
  await first;
  assert.equal(store.view().budget.day, 3);
  await store.requestMock('generation', mock('unavailable', 'one'));
  assert.equal(store.view().budget.day, 3);
  day = '2026-12-28T00:00:00Z';
  await assert.rejects(store.requestMock('review', mock('approved', 'two')), {status: 429, message: /monthly/});
  day = '2027-01-01T00:00:00Z';
  await store.requestMock('review', mock('approved', 'two'));
  assert.deepEqual(store.view().budget, {day: 1, month: 1, generation: 0, review: 1, dayLimit: 4, monthLimit: 4});
});

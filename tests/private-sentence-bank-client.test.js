import assert from 'node:assert/strict';
import test from 'node:test';
import {createPrivateSentenceBank, pilotOrigin} from '../preview/private-supabase/sentence-bank-client.mjs';
import {pilotCards, seedPilotState} from '../preview/sentence-bank-fixtures.mjs';

const cardId = 'fixture-1';
const freshState = () => ({
  cards: pilotCards,
  pairs: seedPilotState().sentences.map(({reviews, ...pair}) => ({...pair, approval: reviews.at(-1).status})),
  exposures: [],
});
const client = fetchImpl => createPrivateSentenceBank({
  publishableKey: 'sb_publishable_fixture', getAccessToken: () => 'synthetic-session', fetchImpl,
});

test('the private client refreshes each new presentation and withholds offline cached pairs', async () => {
  let requests = 0;
  let disconnected = false;
  const store = client((url, options) => {
    requests++;
    assert.equal(url, pilotOrigin + '/rest/v1/rpc/zin_sentence_pilot_snapshot');
    assert.equal(options.headers.Authorization, 'Bearer synthetic-session');
    if (disconnected) throw new TypeError('Offline');
    return Response.json(freshState());
  });
  const shown = await store.prepare(cardId, 'first');
  assert.ok(shown);
  disconnected = true;
  assert.equal(await store.prepare(cardId, 'first', shown), shown);
  assert.equal(requests, 1);
  assert.equal(await store.prepare(cardId, 'second', shown), null);
  assert.equal(requests, 2);
});

test('a pending edit is excluded and offline exposure retries preserve identity and time', async () => {
  const data = freshState();
  data.pairs[0] = {...data.pairs[0], revision: 2, approval: 'pending'};
  let interrupted = true;
  const delivered = [];
  const store = client((url, options) => {
    if (url.endsWith('_snapshot')) return Response.json(data);
    if (interrupted) throw new TypeError('Offline');
    delivered.push(JSON.parse(options.body));
    return Response.json(false); // The server has already logged this presentation.
  });
  assert.equal((await store.prepare(cardId, 'next'))?.sentenceId, data.pairs[1].id);
  const event = {presentationId: 'first', sentenceId: data.pairs[0].id, revision: 1, shownAt: '2026-12-27T12:00:00Z'};
  assert.deepEqual(await store.syncExposures([event]), [event]);
  interrupted = false;
  assert.deepEqual(await store.syncExposures([event]), []);
  assert.deepEqual(delivered, [{
    p_presentation_id: event.presentationId, p_sentence_id: event.sentenceId, p_revision: 1, p_shown_at: event.shownAt,
  }]);
});

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('../supabase/functions/generate-sentences/index.ts', import.meta.url), 'utf8');
const script = stripTypeScriptTypes(source);
const origin = 'https://zin.example';
const api = 'https://supabase.example';
const reference = 'synthetic-diagnostic-reference';
const json = (value, status = 200) => Response.json(value, {status});

function fixture({owner = true, reservation = true, provider} = {}) {
  let handle;
  const calls = [];
  const warnings = [];
  const env = {
    APP_ORIGIN: origin,
    SUPABASE_URL: api,
    SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service-role',
    OPENAI_API_KEY: 'synthetic-openai-key',
    SENTENCE_OWNER_ID: 'owner',
  };
  runInNewContext(script, {
    Deno: {env: {get: name => env[name]}, serve: handler => { handle = handler; }},
    Response, AbortSignal, Error,
    crypto: {randomUUID: () => reference},
    console: {warn: entry => warnings.push(JSON.parse(entry))},
    fetch: async (url, options) => {
      calls.push(url);
      if (url === api + '/auth/v1/user') return json({id: owner ? 'owner' : 'other', identities: [{provider: 'google'}]});
      if (url.startsWith(api + '/rest/v1/cards?')) {
        const ids = url.match(/\(([^)]+)\)$/)[1].split(',').map(Number);
        return json(ids.map(id => ({id, dutch: 'lopen', english: 'to walk'})));
      }
      if (url === api + '/rest/v1/rpc/reserve_sentence_generation') return json(reservation);
      assert.equal(url, 'https://api.openai.com/v1/responses');
      const request = JSON.parse(options.body);
      assert.equal(request.model, 'gpt-6.1-terra');
      assert.equal(request.reasoning.effort, 'none');
      assert.equal(request.max_output_tokens, 6000);
      assert.equal(request.store, false);
      assert.equal(request.text.format.strict, true);
      assert.equal(options.headers.Authorization, 'Bearer synthetic-openai-key');
      return provider(request);
    },
  });
  const request = (ids = [1]) => handle(new Request(api, {
    method: 'POST', headers: {origin, authorization: 'Bearer synthetic-session'}, body: JSON.stringify({ids}),
  }));
  return {request, calls, warnings};
}

test('the same handler supplies five pairs for replacement and supports a five-card preparation batch', async () => {
  const pairs = Array.from({length: 5}, (_, index) => ({nl: `Ik loop ${index}.`, en: `I walk ${index}.`}));
  const {request, warnings} = fixture({
    provider: payload => {
      const cards = JSON.parse(payload.input).map(({id}) => ({id, sentences: pairs}));
      return json({status: 'completed', output: [{content: [{type: 'output_text', text: JSON.stringify({cards})}]}]});
    },
  });
  for (const ids of [[1], [1, 2, 3, 4, 5]]) {
    const response = await request(ids);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {cards: ids.map(id => ({id, sentences: pairs}))});
  }
  assert.deepEqual(warnings, []);
});

test('sentence maintenance renders five suggestions and saves only the chosen pair', async () => {
  const pairs = Array.from({length: 5}, (_, index) => ({nl: `Ik loop ${index}.`, en: `I walk ${index}.`}));
  const {request} = fixture({
    provider: () => json({status: 'completed', output: [{content: [{
      type: 'output_text', text: JSON.stringify({cards: [{id: 1, sentences: pairs}]}),
    }]}]}),
  });
  const card = {id: 1, dutch_sentence: 'Ik loop elke dag.', english_sentence: 'I walk every day.', reps: 7};
  const elements = new Map();
  const choices = pairs.map((_, index) => ({dataset: {sentenceChoice: String(index)}}));
  const writes = [];
  const browser = readFileSync(new URL('../src/ui/word-browser.js', import.meta.url), 'utf8')
    .replace(/^import .*;\r?\n/gm, '')
    .replace(/async function config\(\)\{[^\n]+\}/, 'async function config(){return testConfig;}');
  const generate = runInNewContext(browser + '\ngenerateReplacementOptions;', {
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, {addEventListener() {}});
        return elements.get(id);
      },
    },
    testConfig: {SUPABASE_URL: api, SUPABASE_ANON_KEY: 'synthetic-browser-key'},
    setTimeout() {},
    async generateSentenceBanks(cards, options) {
      assert.equal(options.force, true);
      const response = await request(cards.map(item => item.id));
      const data = await response.json();
      return {cards: data.cards.map(item => ({generatedSentences: item.sentences}))};
    },
    async fetch(url, options) {
      writes.push({url, method: options.method, body: JSON.parse(options.body)});
      return new Response(null, {status: 204});
    },
  });
  const options = {querySelectorAll: () => choices};
  elements.set('sentence-maintenance-options', options);
  await generate(card);
  assert.equal((options.innerHTML.match(/data-sentence-choice=/g) || []).length, 5);
  assert.deepEqual(writes, []);
  await choices[2].onclick();
  assert.deepEqual(writes, [{
    url: api + '/rest/v1/cards?id=eq.1', method: 'PATCH',
    body: {dutch_sentence: pairs[2].nl, english_sentence: pairs[2].en},
  }]);
  assert.equal(card.reps, 7);
});

test('authorization and the daily quota stop generation before calling OpenAI', async () => {
  for (const [options, status] of [[{owner: false}, 403], [{reservation: false}, 429], [{reservation: {}}, 502]]) {
    const {request, calls} = fixture(options);
    assert.equal((await request()).status, status);
    assert.equal(calls.some(url => url.includes('openai.com')), false);
  }
});

test('provider failures expose a safe reference and log only classified fields', async () => {
  for (const [status, code, loggedCode, message] of [
    [401, 'invalid_api_key', 'invalid_api_key', /credentials/],
    [429, 'insufficient_quota', 'insufficient_quota', /usage limit/],
    [400, 'synthetic-sensitive-value', 'unclassified', /configuration/],
  ]) {
    const {request, warnings} = fixture({provider: () => json({error: {code, message: 'synthetic-sensitive-value'}}, status)});
    const response = await request();
    assert.equal(response.status, 502);
    const body = await response.json();
    assert.equal(body.reference, reference);
    assert.match(body.error, message);
    assert.doesNotMatch(JSON.stringify(body), /synthetic-sensitive-value/);
    assert.deepEqual(warnings, [{event: 'sentence_generation_failed', reference, stage: 'provider_request', status, code: loggedCode}]);
  }
});

test('incomplete, malformed and timed-out responses each produce a diagnostic without retrying', async () => {
  for (const [provider, stage, code] of [
    [() => json({status: 'incomplete', incomplete_details: {reason: 'max_output_tokens'}}), 'provider_output', 'max_output_tokens'],
    [() => json({status: 'completed', output: [{content: [{type: 'output_text', text: 'invalid JSON'}]}]}), 'response_validation', undefined],
    [() => { throw new DOMException('private transport details', 'TimeoutError'); }, 'provider_request', 'timeout'],
  ]) {
    const {request, warnings, calls} = fixture({provider});
    assert.equal((await request()).status, 502);
    assert.equal(warnings[0].stage, stage);
    assert.equal(warnings[0].code, code);
    assert.equal(calls.filter(url => url.includes('openai.com')).length, 1);
  }
});

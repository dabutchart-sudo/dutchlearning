import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {
  calibrationResult, interpretReview, prepareReview, requestReview, requireReservation, rubricDigest,
} from '../preview/private-supabase/reviewer.mjs';
import {reviewCriteria} from '../preview/sentence-bank-fixtures.mjs';

const fixtures = JSON.parse(readFileSync(new URL('../preview/private-supabase/reviewer-calibration.json', import.meta.url), 'utf8'));
const timestamp = '2026-12-28T10:00:00Z';
const prior = (at, costMicros) => ({at, costMicros});

test('review data excludes answer labels, explanations and source identifiers', () => {
  const entry = {...fixtures[0], sourceCardId: 200, reason: 'private-reference'};
  const prepared = prepareReview(entry);
  assert.doesNotMatch(prepared.countPayload.input, /expected|private-reference|sourceCardId|good-noun/);
  assert.match(prepared.countPayload.input, /herinnering/);
});

test('reservations count unresolved requests and enforce UTC day, month and lifetime caps', () => {
  assert.doesNotThrow(() => requireReservation(Array.from({length: 24}, () => prior(timestamp)), timestamp));
  assert.throws(() => requireReservation(Array.from({length: 25}, () => prior(timestamp)), timestamp), /UTC-day/);
  assert.doesNotThrow(() => requireReservation(Array.from({length: 25}, () => prior(timestamp, 800)), timestamp));
  const earlier = Array.from({length: 100}, () => prior('2026-12-27T15:00:00Z', 1999));
  assert.throws(() => requireReservation(earlier, timestamp), /monthly/);
  assert.throws(() => requireReservation(earlier, '2027-01-01T01:00:00Z'), /trial/);
  assert.doesNotThrow(() => requireReservation([prior(timestamp)], '2026-12-29T00:00:00Z'));
});

test('calibration rejects a false approval, missing result, or mismatched pair', () => {
  const entries = fixtures.map(item => ({
    id: item.id, stage: 'calibration', rubricDigest, fingerprint: prepareReview(item).fingerprint,
    decision: {status: item.expected, modelStatus: item.expected},
  }));
  assert.equal(calibrationResult(fixtures, entries).passed, true);
  assert.equal(calibrationResult(fixtures, entries.slice(0, -1)).passed, false);
  assert.equal(calibrationResult(fixtures, [...entries.slice(0, -1), {...entries.at(-1), fingerprint: 'wrong'}]).passed, false);
  const bad = {...entries.at(-1), decision: {status: 'uncertain', modelStatus: 'approved'}};
  assert.equal(calibrationResult(fixtures, [...entries.slice(0, -1), bad]).passed, false);
});

test('response validation holds conflicting verdicts and rejects incomplete checks', () => {
  const checks = Object.fromEntries(reviewCriteria.map(name => [name, 'pass']));
  assert.equal(interpretReview({status: 'approved', checks: {...checks, meaning: 'fail'}, reason: 'Wrong sense'}).status, 'uncertain');
  assert.throws(() => interpretReview({status: 'approved', checks: {}, reason: 'Missing'}), /invalid decision/);
});

test('OpenAI is called for generation of a verdict only within the preflight token limit', async () => {
  const prepared = prepareReview(fixtures[0]);
  const paths = [];
  await assert.rejects(requestReview(prepared, 'synthetic', async url => {
    paths.push(url);
    return Response.json({input_tokens: 3001});
  }), /preflight/);
  assert.equal(paths.length, 1);
  const calls = [];
  const result = await requestReview(prepared, 'synthetic', async (url, options) => {
    const body = JSON.parse(options.body);
    calls.push(body);
    if (url.endsWith('/input_tokens')) return Response.json({input_tokens: 410});
    const decision = {status: 'approved', checks: Object.fromEntries(reviewCriteria.map(name => [name, 'pass'])), reason: 'Appropriate.'};
    return Response.json({status: 'completed', model: 'gpt-6-luna', usage: {input_tokens: 410, output_tokens: 110},
      output: [{content: [{type: 'output_text', text: JSON.stringify(decision)}]}]});
  });
  assert.equal(result.costMicros, 137);
  assert.equal(result.decision.status, 'approved');
  assert.equal(calls[1].max_output_tokens, 1000);
  assert.equal(calls[1].store, false);
  assert.deepEqual(calls[0].text, calls[1].text);
});

import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createPrivateSentenceBank, pilotOrigin} from './sentence-bank-client.mjs';

const publishableKey = process.env.ZIN_PILOT_PUBLISHABLE_KEY;
const ownerPassword = process.env.ZIN_PILOT_OWNER_PASSWORD;
const outsiderPassword = process.env.ZIN_PILOT_OUTSIDER_PASSWORD;
assert.ok(publishableKey?.startsWith('sb_publishable_') && ownerPassword && outsiderPassword, 'Provide the isolated pilot test credentials via the environment.');

async function signIn(email, password) {
  const response = await fetch(`${pilotOrigin}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {apikey: publishableKey, 'Content-Type': 'application/json'},
    body: JSON.stringify({email, password}),
  });
  const result = await response.json();
  assert.ok(response.ok && result.access_token, `Synthetic Auth failed with HTTP ${response.status} (${result.error_code ?? 'unknown'}).`);
  return result.access_token;
}

const [phoneToken, macToken, outsiderToken] = await Promise.all([
  signIn('owner@zin-pilot.example.invalid', ownerPassword),
  signIn('owner@zin-pilot.example.invalid', ownerPassword),
  signIn('outsider@zin-pilot.example.invalid', outsiderPassword),
]);
assert.notEqual(phoneToken, macToken, 'The two devices need independent Auth sessions.');

const api = (route, token, options = {}) => fetch(`${pilotOrigin}/rest/v1/${route}`, {
  ...options,
  headers: {apikey: publishableKey, ...(token ? {Authorization: `Bearer ${token}`} : {}), ...options.headers},
});
const rpc = (name, token, body = {}) => api('rpc/zin_sentence_pilot_' + name, token, {
  method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
});
const denied = response => assert.ok([401, 403].includes(response.status), `Expected access denied, received HTTP ${response.status}`);
for (const token of [null, outsiderToken]) {
  denied(await rpc('snapshot', token));
  denied(await rpc('edit', token, {p_sentence_id: 'fixture-1-example-1', p_revision: 1, p_nl: 'Ik loop naar huis.', p_en: 'I walk home.'}));
  denied(await rpc('expose', token, {p_presentation_id: randomUUID(), p_sentence_id: 'fixture-1-example-1', p_revision: 1, p_shown_at: new Date().toISOString()}));
}
const raw = await api('revisions?select=*', phoneToken, {headers: {'Accept-Profile': 'zin_sentence_pilot'}});
assert.equal(raw.ok, false, 'The private schema must not be exposed in the Data API.');
const forged = await rpc('edit', phoneToken, {
  p_sentence_id: 'fixture-1-example-1', p_revision: 1, p_nl: 'Ik loop naar huis.', p_en: 'I walk home.',
  p_approval: 'approved',
});
assert.equal(forged.ok, false, 'Authenticated devices cannot set approval status.');
console.log('Access controls passed for anonymous, non-member and member sessions.');

let disconnected = false;
const phone = createPrivateSentenceBank({
  publishableKey,
  getAccessToken: () => phoneToken,
  fetchImpl: (...args) => {
    if (disconnected) throw new TypeError('Network is offline');
    return fetch(...args);
  },
});
const mac = createPrivateSentenceBank({publishableKey, getAccessToken: () => macToken});
const baseline = await mac.snapshot();
assert.equal(baseline.cards.length, 24);
const cardId = process.env.ZIN_PILOT_TEST_CARD ?? 'fixture-1';
assert.ok(['fixture-1', 'fixture-2'].includes(cardId), 'Use one of the two multi-example synthetic fixtures.');
const presentationId = randomUUID();
const shown = await phone.prepare(cardId, presentationId);
assert.ok(shown, 'Start verification with approved synthetic fixtures.');
const sameCard = baseline.pairs.find(pair => pair.cardId === cardId && pair.id !== shown.sentenceId);
await assert.rejects(mac.edit({sentenceId: shown.sentenceId, revision: shown.revision, nl: sameCard.nl, en: sameCard.en}), {status: 409});

disconnected = true;
assert.equal(await phone.prepare(cardId, presentationId, shown), shown);
assert.equal(await phone.prepare(cardId, randomUUID()), null);
const queued = [{
  presentationId, sentenceId: shown.sentenceId, revision: shown.revision,
  shownAt: new Date(Date.now() - 60_000).toISOString(),
}];
assert.deepEqual(await phone.syncExposures(queued), queued);
console.log('Offline fallback passed. A new review omitted the example, while an already-shown pair stayed stable.');

const correction = {sentenceId: shown.sentenceId, revision: shown.revision, nl: shown.nl, en: shown.en + ' [synthetic edit]'};
const edits = await Promise.allSettled([mac.edit(correction), mac.edit({...correction, en: shown.en + ' [second synthetic edit]'})]);
assert.equal(edits.filter(item => item.status === 'fulfilled' && item.value === shown.revision + 1).length, 1);
assert.equal(edits.filter(item => item.status === 'rejected' && item.reason.status === 409).length, 1);

disconnected = false;
const next = await phone.prepare(cardId, randomUUID());
assert.equal(next?.sentenceId, sameCard.id);
const updated = (await phone.snapshot()).pairs.find(pair => pair.id === shown.sentenceId);
assert.equal(updated.revision, shown.revision + 1);
assert.equal(updated.approval, 'pending');
assert.equal(updated.review, null);
console.log('Edit invalidation passed. A concurrent edit was refused, and device two excluded the corrected pending pair.');

assert.deepEqual(await phone.syncExposures(queued), []);
assert.deepEqual(await mac.syncExposures(queued), []);
const shared = (await mac.snapshot()).exposures.filter(item => item.presentationId === presentationId);
assert.equal(shared.length, 1);
assert.equal(shared[0].revision, shown.revision);
assert.equal(Date.parse(shared[0].shownAt), Date.parse(queued[0].shownAt));
console.log('Exposure sync passed. An offline event arrived on the second session once and retained its original revision and time.');

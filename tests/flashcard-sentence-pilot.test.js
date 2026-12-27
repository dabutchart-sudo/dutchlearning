import assert from 'node:assert/strict';
import test from 'node:test';
import {
  pilotDuplicateKey,
  pilotExposureOnReveal,
  pilotReviewKey,
  selectPilotSentence,
} from '../src/engine/flashcard-sentence-pilot.js';

const walk = {id: 1, dutch: 'lopen', english: 'to walk', partofword: 'verb'};
const time = day => `2026-12-${day}T12:00:00Z`;
const pair = (card, id, nl, en, metadata = {}) => ({
  cardId: card.id, id, revision: 1, nl, en, difficulty: 1, ...metadata,
});
const review = (card, candidate, status = 'approved') => ({
  ...candidate, review: {status, key: pilotReviewKey(card, candidate)},
});
const school = review(walk, pair(walk, 'school', 'Ik loop naar school.', 'I walk to school.', {context: 'school'}));
const park = review(walk, pair(walk, 'park', 'Wij liepen door het park.', 'We walked through the park.', {context: 'outdoors'}));
const shop = review(walk, pair(walk, 'shop', 'Zij loopt naar de winkel.', 'She walks to the shop.', {context: 'shopping'}));
const select = (pairs, options = {}) => selectPilotSentence(walk, pairs, {presentationId: 'display-1', ...options});
const show = (candidate, day, id) => pilotExposureOnReveal(select([candidate], {presentationId: id}), [], time(day));

test('the review applies to the exact pair, its revision and its card sense', () => {
  assert.equal(select([school]).sentenceId, 'school');
  assert.equal(select([{...school, en: 'I run to school.'}]), null);
  assert.equal(select([{...school, nl: 'Ik loop vandaag naar school.'}]), null);
  assert.equal(select([{...school, revision: 2}]), null);
  for (const changed of [{...walk, english: 'to run'}, {...walk, partofword: 'noun'}, {...walk, id: 99}]) {
    assert.equal(selectPilotSentence(changed, [school], {presentationId: 'display-2'}), null);
  }
});

test('only a suitable exact approval can supply a fallback', () => {
  const substitution = review(walk, pair(walk, 'run', 'Ik ren naar school.', 'I run to school.'));
  const held = review(walk, school, 'uncertain');
  const rejected = review(walk, park, 'rejected');
  const difficult = review(walk, {...shop, difficulty: 3});
  assert.equal(select([substitution, held, rejected, difficult], {maxDifficulty: 2}), null);
  assert.equal(select([held], {fallback: park}).sentenceId, 'park');
  assert.equal(select([], {fallback: {...park, revision: 2}}), null);
});

test('normalised duplicates share exposure for one card only', () => {
  const duplicate = review(walk, {...school, id: 'school-copy', nl: ' IK LOOP  NAAR SCHOOL! ', en: 'i walk to school'});
  const deviceOne = show(school, '20', 'phone-1');
  assert.equal(pilotDuplicateKey(school), pilotDuplicateKey(duplicate));
  assert.notEqual(pilotDuplicateKey(school), pilotDuplicateKey({...duplicate, cardId: 99}));
  assert.equal(select([duplicate, park], {exposures: [deviceOne]}).sentenceId, 'park');
});

test('rotation prefers unseen then least-recently-seen and uses context as a tie-breaker', () => {
  const schoolExposure = show(school, '20', 'phone-1');
  const parkExposure = show(park, '21', 'mac-1');
  assert.equal(select([school, park, shop], {exposures: [schoolExposure, parkExposure]}).sentenceId, 'shop');
  assert.equal(select([school, park], {exposures: [parkExposure, schoolExposure]}).sentenceId, 'school');
  const copyContext = {...park, context: 'school'};
  assert.equal(select([copyContext, shop], {exposures: [schoolExposure]}).sentenceId, 'shop');
  assert.equal(select([park, {...shop, overfamiliar: true}], {exposures: [parkExposure]}).sentenceId, 'shop');
});

test('Hint and reveal keep the same snapshot, with one exposure and no rating fields', () => {
  const candidate = {...school};
  const picked = select([candidate]);
  candidate.nl = 'Ik loop naar huis.';
  assert.equal(picked.nl, 'Ik loop naar school.');
  const exposure = pilotExposureOnReveal(picked, [], time('22'));
  assert.equal(exposure.revision, 1);
  assert.equal(exposure.presentationId, 'display-1');
  assert.equal('rating' in exposure, false);
  assert.equal(pilotExposureOnReveal(picked, [exposure], time('22')), null);
  assert.equal(pilotExposureOnReveal(null, [], time('22')), null);
});

test('synthetic examples cover nouns, separable verbs and different senses of one headword', () => {
  const examples = [
    [{id: 2, dutch: 'de tafel', english: 'the table'}, 'De tafel staat buiten.', 'The table is outside.'],
    [{id: 3, dutch: 'ophouden', english: 'to stop', partofword: 'verb'}, 'Hij houdt ermee op.', 'He stops doing it.'],
    [{id: 4, dutch: 'de bank', english: 'the sofa'}, 'Ik zit op de bank.', 'I am sitting on the sofa.'],
    [{id: 5, dutch: 'de bank', english: 'the bank'}, 'De bank is vandaag gesloten.', 'The bank is closed today.'],
  ];
  for (const [card, nl, en] of examples) {
    const candidate = review(card, pair(card, `sentence-${card.id}`, nl, en));
    assert.equal(selectPilotSentence(card, [candidate], {presentationId: 'fixture'}).nl, nl);
  }
});

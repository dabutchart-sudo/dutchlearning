import {sentenceUsesCardWord} from './sentence-bank.js';

const cardId = card => String(card.id);
const wordType = card => card.partofword ?? card.partOfSpeech ?? '';
const normalised = (value, locale) => value.normalize('NFC').trim().toLocaleLowerCase(locale)
  .replace(/[.!?]+$/u, '').replace(/\s+/gu, ' ').trim();

export function pilotDuplicateKey(pair) {
  return JSON.stringify([String(pair.cardId), normalised(pair.nl, 'nl-NL'), normalised(pair.en, 'en-GB')]);
}

// The reviewer must approve the immutable revision they actually assessed.
// This follows the DAB-214 exact-pair rule, with word type and revision included.
export function pilotReviewKey(card, pair) {
  return JSON.stringify([cardId(card), card.dutch, card.english, wordType(card), pair.id, pair.revision, pair.nl, pair.en]);
}

function approvedPair(card, pair, maxDifficulty) {
  return Boolean(pair && String(pair.cardId) === cardId(card) &&
    typeof pair.id === 'string' && pair.id.length && Number.isSafeInteger(pair.revision) && pair.revision > 0 &&
    typeof pair.nl === 'string' && pair.nl.trim() && typeof pair.en === 'string' && pair.en.trim() &&
    Number.isFinite(pair.difficulty) && pair.difficulty <= maxDifficulty &&
    pair.review?.status === 'approved' && pair.review.key === pilotReviewKey(card, pair) &&
    sentenceUsesCardWord(card, pair.nl));
}

function exposureHistory(card, exposures) {
  const history = {last: null, byPair: new Map()};
  for (const event of exposures) {
    if (event.cardId !== cardId(card)) continue;
    const time = Date.parse(event.shownAt);
    if (!Number.isFinite(time)) continue;
    const previous = history.byPair.get(event.pairKey) ?? -Infinity;
    history.byPair.set(event.pairKey, Math.max(time, previous));
    if (!history.last || time > history.last.time) history.last = {time, event};
  }
  return history;
}

function rank(candidate, history) {
  const {last, byPair} = history;
  const lastEvent = last?.event;
  const key = pilotDuplicateKey(candidate);
  return [
    Number(lastEvent?.pairKey === key || lastEvent?.sentenceId === candidate.id),
    Number(Boolean(candidate.overfamiliar)),
    byPair.get(key) ?? -Infinity,
    Number(Boolean(candidate.context) && candidate.context === lastEvent?.context),
    Number(Boolean(candidate.construction) && candidate.construction === lastEvent?.construction),
    candidate.id,
  ];
}

function compareRank(left, right) {
  for (let index = 0; index < left.length; index++) {
    if (left[index] < right[index]) return -1;
    if (left[index] > right[index]) return 1;
  }
  return 0;
}

// The pilot caller keeps this snapshot for Hint and reveal. The normal
// Flashcards picker does not use the pilot module.
export function selectPilotSentence(card, pairs, {presentationId, exposures = [], fallback, maxDifficulty = Infinity}) {
  const history = exposureHistory(card, exposures);
  const eligible = pairs.filter(pair => approvedPair(card, pair, maxDifficulty));
  const ranked = eligible.map(pair => ({pair, rank: rank(pair, history)}));
  const selected = ranked.sort((left, right) => compareRank(left.rank, right.rank))[0]?.pair ??
    (approvedPair(card, fallback, maxDifficulty) ? fallback : null);
  if (!selected) return null;
  return Object.freeze({
    presentationId, cardId: cardId(card), sentenceId: selected.id, revision: selected.revision,
    nl: selected.nl, en: selected.en, pairKey: pilotDuplicateKey(selected),
    context: selected.context ?? null, construction: selected.construction ?? null,
  });
}

export function pilotExposureOnReveal(presentation, recordedExposures, shownAt) {
  if (!presentation || recordedExposures.some(event => event.presentationId === presentation.presentationId)) return null;
  const {presentationId, cardId, sentenceId, revision, pairKey, context, construction} = presentation;
  return {presentationId, cardId, sentenceId, revision, pairKey, context, construction, shownAt};
}

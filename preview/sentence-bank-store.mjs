import {randomUUID} from 'node:crypto';
import {readFileSync, renameSync, writeFileSync} from 'node:fs';
import {pilotDuplicateKey, pilotReviewKey} from '../src/engine/flashcard-sentence-pilot.js';
import {sentenceUsesCardWord} from '../src/engine/sentence-bank.js';
import {mockPilotGeneration, mockPilotReview, pilotCards, reviewCriteria, seedPilotState} from './sentence-bank-fixtures.mjs';

export class PilotError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const scenarios = {
  generation: ['approved', 'malformed', 'unavailable'],
  review: ['approved', 'uncertain', 'rejected', 'malformed', 'unavailable'],
};
const maxCharge = {generation: 3, review: 2};
const token = value => typeof value === 'string' && /^[a-z0-9-]{1,80}$/i.test(value);
const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 500;
const exactPair = ({nl, en}) => ({nl: nl.trim(), en: en.trim()});
const held = reason => ({status: 'uncertain', reason});

function checkedReview(reply) {
  const values = reviewCriteria.map(name => reply?.checks?.[name]);
  if (!values.every(check => ['pass', 'uncertain', 'fail'].includes(check)) || !text(reply?.reason)) {
    return held('The mock response was incomplete.');
  }
  const verdict = values.includes('fail') ? 'rejected' : values.includes('uncertain') ? 'uncertain' : 'approved';
  if (verdict !== reply.status) return held('The mock verdict conflicted with its checks.');
  return {status: verdict, checks: Object.fromEntries(reviewCriteria.map((name, index) => [name, values[index]])), reason: reply.reason};
}

function currentPairs(state) {
  return [...new Map(state.sentences.map(pair => [pair.id, pair])).values()];
}

function findCard(id) {
  const card = pilotCards.find(item => item.id === id);
  if (!card) throw new PilotError(404, 'Select a synthetic card.');
  return card;
}

function currentPair(state, id, revision) {
  const pair = state.sentences.findLast(item => item.id === id);
  if (!pair) throw new PilotError(404, 'Sentence not found.');
  if (pair.revision !== revision) throw new PilotError(409, 'This sentence changed on another device. Refresh it before editing or reviewing.');
  return pair;
}

function ensureUnique(state, candidate) {
  const duplicate = currentPairs(state).some(pair => pair.id !== candidate.id &&
    pilotDuplicateKey(pair) === pilotDuplicateKey(candidate));
  if (duplicate) throw new PilotError(409, 'This card already has that Dutch–English pair.');
}

export function createPilotStore({
  file,
  limits = {day: 9, month: 18},
  now = () => new Date().toISOString(),
  generate = mockPilotGeneration,
  review = mockPilotReview,
} = {}) {
  if (![limits.day, limits.month].every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw new Error('Mock budgets must be non-negative integer credits.');
  }
  let state = seedPilotState();
  if (file) {
    try {
      state = JSON.parse(readFileSync(file, 'utf8'));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  // This preview has one server process. The copy/write/rename happens
  // synchronously before another request can observe or reserve this state.
  function commit(change) {
    const next = structuredClone(state);
    const result = change(next);
    next.revision++;
    if (file) {
      writeFileSync(file + '.tmp', JSON.stringify(next), {mode: 0o600});
      renameSync(file + '.tmp', file);
    }
    state = next;
    return result;
  }

  function budget(at) {
    const day = at.slice(0, 10);
    const month = at.slice(0, 7);
    const totals = {day: 0, month: 0, generation: 0, review: 0};
    for (const entry of state.usage) {
      if (!entry.at.startsWith(month)) continue;
      const charge = entry.cost ?? entry.maximum;
      totals.month += charge;
      totals[entry.stage] += charge;
      if (entry.at.startsWith(day)) totals.day += charge;
    }
    return {...totals, dayLimit: limits.day, monthLimit: limits.month};
  }

  function view() {
    const revisions = new Map(state.sentences.map(item => [`${item.id}/${item.revision}`, item]));
    const exposures = state.exposures.map(event => {
      const pair = revisions.get(`${event.sentenceId}/${event.revision}`);
      return {...event, cardId: pair.cardId, pairKey: pilotDuplicateKey(pair), context: pair.context, construction: pair.construction};
    });
    return {
      revision: state.revision, cards: pilotCards, exposures,
      pairs: currentPairs(state).map(item => ({...item, review: item.reviews.at(-1) ?? null})),
      budget: budget(now()),
    };
  }

  function edit({sentenceId, revision, nl, en}) {
    if (!text(nl) || !text(en)) throw new PilotError(400, 'Enter both sentences, up to 500 characters each.');
    const prior = currentPair(state, sentenceId, revision);
    const wording = exactPair({nl, en});
    if (wording.nl === prior.nl && wording.en === prior.en) return {message: 'The wording is unchanged.'};
    const candidate = {...prior, ...wording, revision: prior.revision + 1, reviews: [], source: 'edit', createdAt: now()};
    ensureUnique(state, candidate);
    return commit(next => {
      next.sentences.push(candidate);
      return {message: 'Saved as pending review. This wording needs its own approval.'};
    });
  }

  function expose({presentationId, sentenceId, revision, shownAt}) {
    if (!token(presentationId)) throw new PilotError(400, 'Invalid presentation.');
    const replay = state.exposures.find(event => event.presentationId === presentationId);
    if (replay) {
      if (replay.sentenceId !== sentenceId || replay.revision !== revision) throw new PilotError(409, 'That presentation already belongs to another sentence.');
      return {message: 'Exposure already recorded.'};
    }
    const pair = state.sentences.find(item => item.id === sentenceId && item.revision === revision);
    if (!pair?.reviews.some(decision => decision.status === 'approved')) throw new PilotError(404, 'No approved sentence revision was found.');
    const receivedAt = now();
    const shownTime = Date.parse(shownAt);
    const time = Number.isFinite(shownTime) && shownTime <= Date.parse(receivedAt)
      ? new Date(shownTime).toISOString()
      : receivedAt;
    return commit(next => {
      next.exposures.push({presentationId, sentenceId, revision, shownAt: time});
      return {message: 'Exposure recorded.'};
    });
  }

  async function requestMock(stage, {requestId, scenario, cardId, sentenceId, revision}) {
    if (!token(requestId) || !scenarios[stage].includes(scenario)) throw new PilotError(400, 'Choose a valid mock request.');
    const target = stage === 'generation' ? cardId : `${sentenceId}/${revision}`;
    const previous = state.usage.find(entry => entry.requestId === requestId);
    if (previous) {
      if (previous.stage !== stage || previous.target !== target || previous.scenario !== scenario) {
        throw new PilotError(409, 'This request ID already belongs to another action.');
      }
      if (previous.result) return previous.result;
      throw new PilotError(409, 'This mock request is already reserved.');
    }
    const pair = stage === 'review' ? currentPair(state, sentenceId, revision) : null;
    const card = findCard(pair?.cardId ?? cardId);
    if (state.usage.some(entry => entry.stage === stage && entry.target === target && entry.status === 'reserved')) {
      throw new PilotError(409, 'A mock request is already running for this item.');
    }
    const at = now();
    const available = budget(at);
    const maximum = maxCharge[stage];
    if (available.day + maximum > limits.day) throw new PilotError(429, 'The simulated daily budget is exhausted.');
    if (available.month + maximum > limits.month) throw new PilotError(429, 'The simulated monthly budget is exhausted.');
    commit(next => next.usage.push({requestId, stage, target, scenario, status: 'reserved', at, maximum}));

    let output;
    try {
      output = await (pair ? review(scenario, card, structuredClone(pair)) : generate(card, scenario));
    } catch {
      // A transport failure leaves the maximum reserved for the billing period.
    }
    return commit(next => {
      const entry = next.usage.find(item => item.requestId === requestId);
      const cost = output?.cost;
      const knownCost = Number.isSafeInteger(cost) && cost >= 0 && cost <= maximum;
      entry.status = knownCost ? 'settled' : 'uncertain';
      if (knownCost) entry.cost = cost;

      if (pair) {
        const current = next.sentences.findLast(item => item.id === pair.id);
        if (current.revision !== pair.revision) {
          entry.result = {message: 'The sentence changed during review. The new revision is still pending.'};
          return entry.result;
        }
        const decision = !knownCost ? held('The mock reviewer was unavailable.') : checkedReview(output.reply);
        if (decision.status === 'approved' && !sentenceUsesCardWord(card, pair.nl)) {
          Object.assign(decision, {status: 'rejected', reason: 'The target word or a recognised form is missing.'});
        }
        current.reviews.push({...decision, key: pilotReviewKey(card, pair), source: 'mock', at: now(), requestId});
        entry.result = {message: decision.reason, status: decision.status};
        return entry.result;
      }

      const candidate = output?.candidate;
      if (knownCost && text(candidate?.nl) && text(candidate?.en) && Number.isFinite(candidate.difficulty)) {
        const generated = {id: randomUUID(), cardId, revision: 1, ...exactPair(candidate), difficulty: candidate.difficulty,
          context: candidate.context, construction: candidate.construction, source: 'mock', createdAt: now(), requestId, reviews: []};
        const duplicate = currentPairs(next).some(item => pilotDuplicateKey(item) === pilotDuplicateKey(generated));
        if (!duplicate) next.sentences.push(generated);
        entry.result = {message: duplicate ? 'The mock returned an existing pair.' : 'Mock example added. Run a separate mock review to approve it.'};
      } else {
        entry.result = {message: knownCost ? 'The mock generator returned invalid data.' : 'The mock generator was unavailable.'};
      }
      return entry.result;
    });
  }

  return {view, edit, expose, requestMock};
}

import {pilotDuplicateKey, pilotReviewKey, selectPilotSentence} from '../../src/engine/flashcard-sentence-pilot.js';

export const pilotOrigin = 'https://qnobtnkkxomylapvorkn.supabase.co';

// The pilot cannot point at production. Pass a publishable key and an
// ordinary pilot Auth session. This module does not accept a service client.
export function createPrivateSentenceBank({publishableKey, getAccessToken, fetchImpl = fetch, approvedReal = false}) {
  if (!publishableKey?.startsWith('sb_publishable_') || typeof getAccessToken !== 'function') {
    throw new Error('An isolated pilot publishable key and user session are required.');
  }

  async function rpc(name, args) {
    const token = await getAccessToken();
    if (!token) throw new Error('Sign in to the synthetic pilot.');
    const response = await fetchImpl(`${pilotOrigin}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: {apikey: publishableKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(5000),
    });
    const result = await response.json();
    if (!response.ok) throw Object.assign(new Error(result.message ?? 'The pilot request failed.'), {status: response.status});
    return result;
  }

  async function snapshot() {
    const raw = await rpc(approvedReal ? 'zin_sentence_trial_approved_snapshot' : 'zin_sentence_pilot_snapshot', {});
    const cards = new Map(raw.cards.map(card => [card.id, card]));
    if (approvedReal && (cards.size !== 18 || raw.cards.length !== 18 || raw.pairs.length !== 18 ||
        new Set(raw.pairs.map(pair => pair.cardId)).size !== 18 ||
        raw.pairs.some(pair => pair.approval !== 'approved' || !cards.has(pair.cardId)))) {
      throw new Error('The real-card preview does not match the approved cohort.');
    }
    return {
      cards: raw.cards,
      pairs: raw.pairs.map(pair => ({
        ...pair,
        review: pair.approval === 'approved' ? {status: 'approved', key: pilotReviewKey(cards.get(pair.cardId), pair)} : null,
      })),
      exposures: (raw.exposures ?? []).map(({nl, en, ...event}) => ({
        ...event, pairKey: pilotDuplicateKey({cardId: event.cardId, nl, en}),
      })),
    };
  }

  async function prepare(cardId, presentationId, alreadyShown = null) {
    if (alreadyShown?.presentationId === presentationId && alreadyShown.cardId === cardId) return alreadyShown;
    let state;
    try {
      state = await snapshot();
    } catch {
      // A new presentation cannot establish that a cached revision is
      // still current. Its optional sentence stays hidden when disconnected.
      return null;
    }
    const card = state.cards.find(item => item.id === cardId);
    return card ? selectPilotSentence(card, state.pairs, {presentationId, exposures: state.exposures}) : null;
  }

  function edit({sentenceId, revision, nl, en}) {
    if (approvedReal) throw new Error('Editing is unavailable in the real-card preview.');
    return rpc('zin_sentence_pilot_edit', {p_sentence_id: sentenceId, p_revision: revision, p_nl: nl, p_en: en});
  }

  function expose({presentationId, sentenceId, revision, shownAt}) {
    if (approvedReal) throw new Error('Real-card preview exposures stay in the preview process.');
    return rpc('zin_sentence_pilot_expose', {p_presentation_id: presentationId, p_sentence_id: sentenceId, p_revision: revision, p_shown_at: shownAt});
  }

  async function syncExposures(queue) {
    const pending = [];
    for (const {presentationId, sentenceId, revision, shownAt} of queue) {
      try {
        await expose({presentationId, sentenceId, revision, shownAt});
      } catch {
        pending.push({presentationId, sentenceId, revision, shownAt});
      }
    }
    return pending;
  }

  return {snapshot, prepare, edit, expose, syncExposures};
}

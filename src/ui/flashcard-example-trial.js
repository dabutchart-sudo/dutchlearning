import {sentenceUsesCardWord} from '../engine/sentence-bank.js';

// Sentences and approval metadata only live in memory for the current Cards session.
const fields = card => [String(card.id), card.dutch, card.english, card.partofword, card.dutch_sentence, card.english_sentence];
const emptyExample = Object.freeze({nl:'', en:''});
const encoder = new TextEncoder();
const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('');

export async function fingerprintFlashcardExample(card) {
  const serialized = fields(card).map(value => value == null ? '-' : hex(encoder.encode(value))).join(':');
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(serialized))));
}

export function createFlashcardExampleTrial({read, online, now=Date.now, timeoutMs=1200, freshnessMs=30000}) {
  let membership = null, checkedAt = 0, pending = null;

  function invalidate() {
    pending?.abort();
    pending = null;
    checkedAt = 0;
  }

  async function refresh(cards) {
    if (!online() || pending) return;
    checkedAt = 0;
    const controller = new AbortController();
    pending = controller;
    let timer;
    try {
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => { controller.abort(); reject(new Error('Trial lookup timed out')); }, timeoutMs);
      });
      const result = await Promise.race([(async () => {
        const snapshot = await read(controller.signal);
        if (snapshot === null) return null;
        const expiresAt = Date.parse(snapshot.expires_at);
        if (!Number.isFinite(expiresAt) || !Array.isArray(snapshot.approvals) || snapshot.approvals.length > 18) throw new Error('Invalid approval snapshot');
        const byId = new Map();
        for (const row of snapshot.approvals) {
          if (typeof row?.card_id !== 'string' || !/^\d+$/.test(row.card_id) || byId.has(row.card_id) ||
            (row.digest !== null && (typeof row.digest !== 'string' || !/^[0-9a-f]{64}$/.test(row.digest)))) throw new Error('Invalid approval row');
          byId.set(row.card_id, {digest:row.digest, exact:null});
        }
        await Promise.all(cards.filter(card => byId.get(String(card.id))?.digest).map(async card => {
          const match = byId.get(String(card.id));
          const exact = fields(card);
          try {
            if (await fingerprintFlashcardExample(card) === match.digest) match.exact = exact;
          } catch { /* An unverifiable optional example stays hidden. */ }
        }));
        return {expiresAt, byId};
      })(), timeout]);
      if (pending === controller && !controller.signal.aborted && online()) {
        membership = result;
        checkedAt = now();
      }
    } catch { /* Keep known membership but withhold unverified examples after a failed read. */ }
    finally {
      clearTimeout(timer);
      if (pending === controller) pending = null;
    }
  }

  function select(card) {
    const entry = membership?.byId.get(String(card.id));
    if (!entry || membership.expiresAt <= now()) return undefined;
    const currentFields = fields(card);
    if (!online() || !checkedAt || now() - checkedAt >= freshnessMs || !entry.exact?.every((value, index) => value === currentFields[index])) return emptyExample;
    if (!card.dutch_sentence?.trim() || !card.english_sentence?.trim() || !sentenceUsesCardWord(card, card.dutch_sentence)) return emptyExample;
    return {nl:card.dutch_sentence, en:card.english_sentence, reviewed:true};
  }

  const needsRefresh = card => online() && !pending && membership?.expiresAt > now() &&
    membership.byId.has(String(card.id)) && now() - checkedAt >= freshnessMs;
  return {refresh, invalidate, select, needsRefresh};
}

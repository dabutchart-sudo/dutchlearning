import {randomBytes, timingSafeEqual} from 'node:crypto';
import {createPrivateSentenceBank, pilotOrigin} from './sentence-bank-client.mjs';
import {PilotError} from '../sentence-bank-store.mjs';
import {pilotDuplicateKey} from '../../src/engine/flashcard-sentence-pilot.js';

const maxAttempts = 6;
const retryAfter = 5 * 60_000;
const sessionLifetime = 60 * 60_000;

export function createDeviceAccess({publishableKey, email, password, code, expiresAt, host, approvedReal = false}, {
  fetchImpl = fetch, now = Date.now,
} = {}) {
  if (!publishableKey?.startsWith('sb_publishable_') || !email?.endsWith('@zin-pilot.example.invalid') ||
      !password || typeof code !== 'string' || !/^[A-Z0-9]{12}$/.test(code) ||
      !Number.isFinite(Date.parse(expiresAt))) {
    throw new Error('The device bridge requires time-limited private pilot credentials.');
  }
  const cookie = approvedReal ? 'zin_real_pilot_device' : 'zin_pilot_device';
  const cookiePattern = new RegExp(`(?:^|;\\s*)${cookie}=([a-f0-9]{48})(?:;|$)`);
  const end = Date.parse(expiresAt);
  const expected = Buffer.from(code);
  const attempts = new Map();
  const sessions = new Map();
  const previewExposures = new Map();

  function prune() {
    const current = now();
    for (const [id, entry] of attempts) if (entry.until <= current) attempts.delete(id);
    for (const [id, entry] of sessions) if (entry.until <= current) sessions.delete(id);
  }

  function key(request) {
    return request.headers.cookie?.match(cookiePattern)?.[1];
  }

  async function signIn(request, input) {
    if (now() >= end) throw new PilotError(403, 'This test window has ended.');
    prune();
    const address = request.socket.remoteAddress;
    const entry = attempts.get(address) ?? {count: 0, until: now() + retryAfter};
    if (entry.count >= maxAttempts) throw new PilotError(429, 'Too many attempts. Try again in five minutes.');
    const supplied = Buffer.from(typeof input.code === 'string' ? input.code.trim().toUpperCase() : '');
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      attempts.set(address, {...entry, count: entry.count + 1});
      throw new PilotError(401, 'That test code did not match.');
    }

    const response = await fetchImpl(`${pilotOrigin}/auth/v1/token?grant_type=password`, {
      method: 'POST', headers: {apikey: publishableKey, 'Content-Type': 'application/json'},
      body: JSON.stringify({email, password}), signal: AbortSignal.timeout(5000),
    });
    const auth = await response.json();
    if (!response.ok || !auth.access_token || !Number.isFinite(auth.expires_in) || auth.expires_in <= 0) {
      throw new PilotError(503, 'The isolated Supabase sign-in is unavailable. Try again shortly.');
    }
    const id = randomBytes(24).toString('hex');
    const until = Math.min(end, now() + sessionLifetime, now() + auth.expires_in * 1000);
    const bank = createPrivateSentenceBank({publishableKey, getAccessToken: () => auth.access_token, fetchImpl, approvedReal});
    attempts.delete(address);
    sessions.delete(key(request));
    sessions.set(id, {bank, until});
    return `${cookie}=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor((until - now()) / 1000)}`;
  }

  function getStore(request) {
    prune();
    const bank = sessions.get(key(request))?.bank;
    if (!bank) throw new PilotError(401, 'Enter the pilot test code to sign in.');
    return {
      async view() {
        const data = await bank.snapshot();
        const exposures = approvedReal ? [...previewExposures.values()] : data.exposures;
        return {
          ...data, exposures, budget: null, mode: approvedReal ? 'approved-real' : 'hosted',
          revision: JSON.stringify([data.pairs.map(({id, revision, approval}) => [id, revision, approval]),
            exposures.map(event => event.presentationId)]),
        };
      },
      async edit(input) {
        if (approvedReal) throw new PilotError(404, 'Editing is unavailable in the real-card preview.');
        const revision = await bank.edit(input);
        return {message: revision === input.revision
          ? 'The wording is unchanged.'
          : 'Saved to the shared pilot as pending review.'};
      },
      async expose(input) {
        if (approvedReal) {
          const {presentationId, sentenceId, revision} = input;
          if (typeof presentationId !== 'string' || !/^[a-f0-9]{32}$/i.test(presentationId)) {
            throw new PilotError(400, 'Invalid preview presentation.');
          }
          const pair = (await bank.snapshot()).pairs.find(item => item.id === sentenceId && item.revision === revision);
          if (!pair) throw new PilotError(404, 'This pair is outside the approved preview.');
          const previous = previewExposures.get(presentationId);
          if (previous && (previous.sentenceId !== sentenceId || previous.revision !== revision)) {
            throw new PilotError(409, 'This presentation belongs to a different pair.');
          }
          if (!previous) {
            previewExposures.set(presentationId, {presentationId, sentenceId, revision, cardId: pair.cardId,
              pairKey: pilotDuplicateKey(pair), shownAt: new Date(now()).toISOString()});
          }
          return {message: 'Preview exposure synced.'};
        }
        await bank.expose(input);
        return {message: 'Exposure synced.'};
      },
    };
  }

  function signOut(request) {
    sessions.delete(key(request));
    return `${cookie}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`;
  }

  return {signIn, signOut, getStore, approvedReal, acceptsHost: (value, port) => value === `${host}:${port}`};
}

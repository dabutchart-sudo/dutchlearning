import assert from 'node:assert/strict';
import {once} from 'node:events';
import {get} from 'node:http';
import test from 'node:test';
import {createSentenceBankPreview} from '../preview/serve-sentence-bank.mjs';
import {createDeviceAccess} from '../preview/private-supabase/device-access.mjs';
import {pilotOrigin} from '../preview/private-supabase/sentence-bank-client.mjs';

test('hosted device preview requires a code, gives each device an Auth session, and hides mock write routes', async t => {
  const auth = [];
  const requests = [];
  let edits = 0;
  let time = Date.parse('2026-12-27T15:00:00Z');
  const createAccess = createDeviceAccess({
    publishableKey: 'sb_publishable_fixture', email: 'device-preview@zin-pilot.example.invalid',
    password: 'synthetic-server-password', code: 'SYNTHETIC123', expiresAt: '2026-12-27T15:30:00Z', host: '127.0.0.1',
  }, {
    now: () => time,
    fetchImpl: async (url, options) => {
      assert.ok(url.startsWith(pilotOrigin));
      if (url.includes('/auth/v1/')) {
        auth.push(JSON.parse(options.body));
        return Response.json({access_token: `synthetic-session-${auth.length}`, expires_in: 3600});
      }
      requests.push({url, authorization: options.headers.Authorization});
      if (url.endsWith('_edit')) return Response.json(++edits + 1);
      if (url.endsWith('_expose')) return Response.json(true);
      return Response.json({cards: [], pairs: [], exposures: []});
    },
  });
  const server = createSentenceBankPreview(null, {deviceAccess: createAccess});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body, session, origin = base) => fetch(base + '/api/' + path, {
    method: 'POST', headers: {origin, 'Content-Type': 'application/json', ...(session ? {cookie: session} : {})},
    body: JSON.stringify(body),
  });
  const state = session => fetch(base + '/api/state', {headers: session ? {cookie: session} : {}});
  assert.equal((await state()).status, 401);
  assert.equal((await post('sign-in', {code: 'wrong'})).status, 401);
  assert.equal((await post('sign-in', {code: 'SYNTHETIC123'}, null, 'https://wrong.invalid')).status, 403);
  const wrongHost = await new Promise((resolve, reject) => {
    get(base + '/api/state', {headers: {host: 'wrong.invalid'}}, response => {
      response.resume();
      resolve(response.statusCode);
    }).on('error', reject);
  });
  assert.equal(wrongHost, 403);
  assert.equal(auth.length, 0);
  const signIn = async () => {
    const response = await post('sign-in', {code: 'SYNTHETIC123'});
    assert.equal(response.status, 200);
    const cookie = response.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly; SameSite=Strict/);
    assert.doesNotMatch(cookie, /synthetic-session/);
    return cookie.split(';')[0];
  };
  const phone = await signIn();
  const mac = await signIn();
  assert.notEqual(phone, mac);
  assert.equal((await (await state(phone)).json()).mode, 'hosted');
  assert.equal((await post('edit', {sentenceId: 'fixture-1-example-1', revision: 1, nl: 'Ik loop.', en: 'I walk.'}, mac)).status, 200);
  assert.equal((await post('exposure', {presentationId: 'fixture-exposure'}, phone)).status, 200);
  assert.equal((await post('generate', {}, phone)).status, 404);
  assert.equal((await post('review', {}, phone)).status, 404);
  assert.deepEqual(requests.map(item => item.authorization), ['Bearer synthetic-session-1', 'Bearer synthetic-session-2', 'Bearer synthetic-session-1']);
  assert.equal((await post('sign-out', {}, mac)).status, 200);
  assert.equal((await state(mac)).status, 401);
  assert.equal((await state(phone)).status, 200);
  time = Date.parse('2026-12-27T15:30:01Z');
  assert.equal((await state(phone)).status, 401);
  assert.equal((await post('sign-in', {code: 'SYNTHETIC123'})).status, 403);
});

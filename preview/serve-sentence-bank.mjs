import {createServer} from 'node:http';
import {readFileSync, mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPilotStore, PilotError} from './sentence-bank-store.mjs';
import {createDeviceAccess} from './private-supabase/device-access.mjs';

const assets = new Map([
  ['/', ['sentence-bank.html', 'text/html; charset=utf-8']],
  ['/sentence-bank.css', ['sentence-bank.css', 'text/css; charset=utf-8']],
  ['/sentence-bank-ui.mjs', ['sentence-bank-ui.mjs', 'text/javascript; charset=utf-8']],
  ...['flashcard-sentence-pilot', 'sentence-bank', 'sentence-bank-cache'].map(name =>
    [`/engine/${name}.js`, [`../src/engine/${name}.js`, 'text/javascript; charset=utf-8']]),
]);
const headers = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
};

async function readBody(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 8192) throw new PilotError(413, 'Request too large.');
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error();
    return data;
  } catch {
    throw new PilotError(400, 'Invalid JSON request.');
  }
}

export function createSentenceBankPreview(store = createPilotStore(), {deviceAccess} = {}) {
  const mutations = new Set(['/api/edit', '/api/exposure', '/api/generate', '/api/review', '/api/sign-in', '/api/sign-out']);
  const server = createServer(async (request, response) => {
    const pathname = request.url.split('?')[0];
    const reply = (status, value, extraHeaders = {}) => {
      response.writeHead(status, {...headers, ...extraHeaders, 'Content-Type': 'application/json; charset=utf-8'});
      response.end(JSON.stringify(value));
    };
    try {
      if (deviceAccess && !deviceAccess.acceptsHost(request.headers.host, server.address().port)) {
        throw new PilotError(403, 'Open the preview at its listed private network address.');
      }
      if (request.method === 'GET' && assets.has(pathname)) {
        const [file, type] = assets.get(pathname);
        const body = readFileSync(new URL(file, import.meta.url));
        response.writeHead(200, {...headers, 'Content-Type': type});
        response.end(body);
      } else if (request.method === 'GET' && pathname === '/api/mode') {
        reply(200, {hosted: Boolean(deviceAccess), approvedReal: Boolean(deviceAccess?.approvedReal)});
      } else if (request.method === 'GET' && pathname === '/api/state') {
        const active = deviceAccess ? deviceAccess.getStore(request) : store;
        reply(200, await active.view());
      } else if (request.method === 'POST' && mutations.has(pathname)) {
        if (request.headers.origin !== `http://${request.headers.host}` ||
            request.headers['content-type'] !== 'application/json') {
          throw new PilotError(403, 'Use the sentence-bank preview to make changes.');
        }
        const body = await readBody(request);
        if (deviceAccess && pathname === '/api/sign-in') {
          const session = await deviceAccess.signIn(request, body);
          reply(200, {message: 'Signed in to the private pilot.'}, {'Set-Cookie': session});
        } else if (deviceAccess && pathname === '/api/sign-out') {
          reply(200, {message: 'Signed out.'}, {'Set-Cookie': deviceAccess.signOut(request)});
        } else {
          const active = deviceAccess ? deviceAccess.getStore(request) : store;
          if (pathname === '/api/edit') reply(200, await active.edit(body));
          else if (pathname === '/api/exposure') reply(200, await active.expose(body));
          else if (!deviceAccess && ['/api/generate', '/api/review'].includes(pathname)) {
            reply(200, await store.requestMock(pathname === '/api/generate' ? 'generation' : 'review', body));
          } else throw new PilotError(404, 'This action is outside this preview.');
        }
      } else {
        reply(404, {error: 'This route is outside the synthetic preview.'});
      }
    } catch (error) {
      if (error instanceof PilotError || [400, 401, 403, 404, 409, 429].includes(error.status)) {
        reply(error.status, {error: error.message});
      }
      else {
        console.error('Synthetic sentence-bank request failed.', error.name);
        reply(500, {error: 'The synthetic preview could not save that change.'});
      }
    }
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [host = '127.0.0.1', port = '8786', statePath] = process.argv.slice(2);
  const deviceConfig = process.env.ZIN_PILOT_DEVICE_CONFIG;
  const file = deviceConfig ? null
    : statePath ? resolve(statePath) : join(mkdtempSync(join(tmpdir(), 'zin-synthetic-bank-')), 'state.json');
  const deviceAccess = deviceConfig ? createDeviceAccess({...JSON.parse(readFileSync(deviceConfig, 'utf8')), host}) : null;
  const preview = createSentenceBankPreview(deviceAccess ? null : createPilotStore({file}), {deviceAccess});
  preview.listen(Number(port), host, () => {
    console.log(`Zin synthetic sentence-bank preview at http://${host}:${preview.address().port}/`);
    console.log(deviceAccess ? 'Connected to the isolated Supabase pilot.' : `Synthetic state: ${file}`);
  });
}

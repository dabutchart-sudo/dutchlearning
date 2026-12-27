import {createServer} from 'node:http';
import {readFileSync, mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPilotStore, PilotError} from './sentence-bank-store.mjs';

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

export function createSentenceBankPreview(store = createPilotStore()) {
  const api = new Map([
    ['/api/edit', store.edit],
    ['/api/exposure', store.expose],
    ['/api/generate', body => store.requestMock('generation', body)],
    ['/api/review', body => store.requestMock('review', body)],
  ]);
  return createServer(async (request, response) => {
    const pathname = request.url.split('?')[0];
    const reply = (status, value) => {
      response.writeHead(status, {...headers, 'Content-Type': 'application/json; charset=utf-8'});
      response.end(JSON.stringify(value));
    };
    try {
      if (request.method === 'GET' && assets.has(pathname)) {
        const [file, type] = assets.get(pathname);
        const body = readFileSync(new URL(file, import.meta.url));
        response.writeHead(200, {...headers, 'Content-Type': type});
        response.end(body);
      } else if (request.method === 'GET' && pathname === '/api/state') {
        reply(200, store.view());
      } else if (request.method === 'POST' && api.has(pathname)) {
        if (request.headers.origin !== `http://${request.headers.host}` ||
            request.headers['content-type'] !== 'application/json') {
          throw new PilotError(403, 'Use the sentence-bank preview to make changes.');
        }
        reply(200, await api.get(pathname)(await readBody(request)));
      } else {
        reply(404, {error: 'This route is outside the synthetic preview.'});
      }
    } catch (error) {
      if (error instanceof PilotError) reply(error.status, {error: error.message});
      else {
        console.error('Synthetic sentence-bank request failed:', error.message);
        reply(500, {error: 'The synthetic preview could not save that change.'});
      }
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [host = '127.0.0.1', port = '8786', statePath] = process.argv.slice(2);
  const file = statePath ? resolve(statePath) : join(mkdtempSync(join(tmpdir(), 'zin-synthetic-bank-')), 'state.json');
  const preview = createSentenceBankPreview(createPilotStore({file}));
  preview.listen(Number(port), host, () => {
    console.log(`Zin synthetic sentence-bank preview at http://${host}:${preview.address().port}/`);
    console.log(`Synthetic state: ${file}`);
  });
}

import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const root = new URL('../', import.meta.url);
const allowedPreview = new Set(['speaking-experiment.html', 'speaking-experiment.css', 'speaking-experiment-ui.js', 'speaking-experiment.js']);
const allowedEngine = new Set(['scoring.js', 'exercises.js', 'util.js', 'format-release.js', 'question-formats.js', 'study-origin.js']);
const mime = {html:'text/html', css:'text/css', js:'text/javascript', json:'application/json'};

export function previewAsset(pathname) {
  const path = pathname;
  const preview = /^\/preview\/([a-z-]+\.(?:html|css|js))$/.exec(path);
  const engine = /^\/src\/engine\/([a-z-]+\.js)$/.exec(path);
  const allowed = (preview && allowedPreview.has(preview[1])) || (engine && allowedEngine.has(engine[1])) ||
    /^\/src\/content\/[a-z0-9-]+\.(?:json|js)$/.test(path) ||
    ['/src/ui/styles.css', '/src/ui/speech.js'].includes(path);
  return allowed ? path.slice(1) : null;
}

export function speakingPreviewServer() {
  return createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/' && ['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(302, {Location:'/preview/speaking-experiment.html', 'Cache-Control':'no-store'}).end();
      return;
    }
    const path = previewAsset(pathname);
    if (!path || !['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const bytes = await readFile(new URL(path, root));
      const type = mime[path.split('.').at(-1)];
      response.writeHead(200, {
        'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Content-Type-Options':'nosniff',
        'Content-Security-Policy': "default-src 'self'; base-uri 'none'; form-action 'none'; connect-src 'self'; frame-ancestors 'none'",
        'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()'
      });
      response.end(request.method === 'HEAD' ? undefined : bytes);
    } catch { response.writeHead(404).end(); }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const host = process.argv[2] || '127.0.0.1';
  const port = Number(process.argv[3] || 8794);
  if (host !== '127.0.0.1' && !/^192\.168\.\d+\.\d+$/.test(host)) throw Error('Use loopback or a specific private LAN address.');
  speakingPreviewServer().listen(port, host, () => console.log(`Zin speaking preview: http://${host}:${port}/`));
}

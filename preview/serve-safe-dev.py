"""Serve a synthetic, network-isolated Zin development copy on localhost."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import json
import os

ROOT = Path(__file__).resolve().parent.parent
CONSTANTS = 'https://dabutchart-sudo.github.io/flashcards/constants.js'
MOCK = '/preview/mock-constants.js'
os.chdir(ROOT)


class SafeDev(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Security-Policy',
                         "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net https://dabutchart-sudo.github.io; "
                         "connect-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; "
                         "media-src 'self' blob:; worker-src 'none'; form-action 'self'")
        super().end_headers()

    def data(self, status, payload):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/sw.js':
            self.send_error(404, 'No service worker in safe development')
            return
        if path == '/mock/rest/v1/cards':
            self.data(200, [
                dict(id=900001, dutch='lopen', english='to walk', partofword='verb',
                     dutch_sentence='Wij lopen naar huis.', english_sentence='We walk home.',
                     type='review', interval=2, ease=2.5, reps=2, lapses=0,
                     due_date='2020-01-01T00:00:00Z', first_seen='2020-01-01', suspended=False),
                dict(id=900002, dutch='de fiets', english='the bicycle', partofword='noun',
                     dutch_sentence='De fiets staat buiten.', english_sentence='The bicycle is outside.',
                     type='new', interval=0, ease=2.5, reps=0, lapses=0, suspended=False)
            ])
            return
        if path == '/mock/rest/v1/reviewhistory' or path == '/mock/rest/v1/flashcard_example_approvals':
            self.data(200, [])
            return
        if path.startswith('/mock/') or path.startswith('/listen/'):
            self.data(503, {'error': 'Disabled in isolated development'})
            return
        if path.endswith(('.js', '.mjs')):
            target = (ROOT / path.lstrip('/')).resolve()
            if target.is_file() and target.is_relative_to(ROOT):
                body = target.read_bytes().replace(CONSTANTS.encode(), MOCK.encode())
                self.send_response(200)
                self.send_header('Content-Type', 'text/javascript; charset=utf-8')
                self.send_header('Content-Length', str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
        super().do_GET()

    def do_POST(self):
        self.data(403, {'error': 'Isolated development does not write data'})

    do_PATCH = do_POST
    do_PUT = do_POST
    do_DELETE = do_POST


if __name__ == '__main__':
    print('Zin safe development: http://127.0.0.1:8771/', flush=True)
    print('Synthetic Cards, no production writes, no chargeable services. Ctrl+C to stop.', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 8771), SafeDev).serve_forever()

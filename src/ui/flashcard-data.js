// Share one short-lived read snapshot between the Cards overview and its report.
// Ratings and card edits invalidate it; another device's changes become visible
// after the short freshness window or an explicit refresh.
export function createFlashcardDataLoader({
  config = () => import('https://dabutchart-sudo.github.io/flashcards/constants.js'),
  fetchImpl = (...args) => globalThis.fetch(...args),
  now = () => Date.now(),
  maxAgeMs = 15000
} = {}) {
  let cached = null, loadedAt = 0, pending = null, generation = 0;

  async function fetchAll(base, key, table) {
    const rows = [], size = 1000;
    for (let from = 0;; from += size) {
      const response = await fetchImpl(`${base}/rest/v1/${table}?select=*`, {
        headers: {apikey: key, Authorization: `Bearer ${key}`, Range: `${from}-${from + size - 1}`, 'Range-Unit': 'items'}
      });
      if (!response.ok) throw Error(`Could not read ${table} (${response.status}).`);
      const page = await response.json();
      rows.push(...page);
      if (page.length < size) break;
    }
    return rows;
  }

  function load({fresh = false} = {}) {
    if (!fresh && cached && now() - loadedAt < maxAgeMs) return Promise.resolve(cached);
    if (pending && pending.generation === generation) return pending.request;
    const started = generation;
    const request = (async () => {
      const c = await config();
      const [cards, history] = await Promise.all([
        fetchAll(c.SUPABASE_URL, c.SUPABASE_ANON_KEY, 'cards'),
        fetchAll(c.SUPABASE_URL, c.SUPABASE_ANON_KEY, 'reviewhistory')
      ]);
      const data = {cards, history, supabaseUrl: c.SUPABASE_URL, key: c.SUPABASE_ANON_KEY};
      // A rating/edit may finish while these pages are in flight. All consumers
      // must join a new read instead of rendering that superseded snapshot.
      if (started !== generation) return load({fresh: true});
      if (started === generation) { cached = data; loadedAt = now(); }
      return data;
    })();
    pending = {request, generation: started};
    request.finally(() => { if (pending?.request === request) pending = null; }).catch(() => {});
    return request;
  }

  function invalidate() { generation++; cached = null; loadedAt = 0; }
  return {load, invalidate};
}

const shared = createFlashcardDataLoader();
export const loadFlashcardData = options => shared.load(options);
export const invalidateFlashcardData = () => shared.invalidate();

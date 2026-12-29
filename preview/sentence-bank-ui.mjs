import {selectPilotSentence} from '/engine/flashcard-sentence-pilot.js';

const get = id => document.getElementById(id);
const pendingKey = 'zin-synthetic-sentence-exposures';
let state, presentation, editing, retry;
let pending = [];
let busy = false;
let hosted = false;
let approvedReal = false;
let simulatedOffline = false;
let refreshVersion = 0;
let signedIn = false;
try { pending = JSON.parse(localStorage.getItem(pendingKey) || '[]'); } catch {}
if (!Array.isArray(pending)) pending = [];

const makeId = () => [...crypto.getRandomValues(new Uint8Array(16))]
  .map(byte => byte.toString(16).padStart(2, '0')).join('');
const currentCard = () => state?.cards.find(card => card.id === get('card').value);
const note = message => { get('message').textContent = message; };

async function api(route, body) {
  if (simulatedOffline) throw new Error('The preview is simulating an offline connection.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const options = body ? {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
    } : {cache: 'no-store'};
    const response = await fetch('/api/' + route, {...options, signal: controller.signal});
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error), {status: response.status});
    return data;
  } catch (error) {
    if (controller.signal.aborted) throw new Error('The synthetic preview did not respond. Try again when connected.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function rememberQueue() {
  try { localStorage.setItem(pendingKey, JSON.stringify(pending)); } catch {}
}

async function syncExposures() {
  for (const item of [...pending]) {
    try {
      await api('exposure', item);
    } catch (error) {
      if (![400, 404, 409].includes(error.status)) return;
    }
    pending = pending.filter(candidate => candidate.presentationId !== item.presentationId);
    rememberQueue();
  }
}

function paragraph(value, lang) {
  const result = document.createElement('p');
  if (lang) result.lang = lang;
  result.textContent = value;
  return result;
}

function button(label, action) {
  const result = document.createElement('button');
  result.type = 'button';
  result.textContent = label;
  result.onclick = action;
  return result;
}

function render() {
  const card = currentCard();
  if (!card) return;
  get('word').textContent = card.dutch;
  const count = state.exposures.filter(item => item.cardId === card.id).length;
  get('exposures').textContent = `${approvedReal ? 'Shared preview exposures' : 'Shared sentence exposures'}: ${count}`;
  const b = state.budget;
  if (b) get('budget').textContent = `Mock credits · Today ${b.day}/${b.dayLimit} · This month ${b.month}/${b.monthLimit} · Generation ${b.generation}, review ${b.review} this month`;
  const entries = state.pairs.filter(pair => pair.cardId === card.id).map(pair => {
    const article = document.createElement('article');
    const title = document.createElement('h3');
    const decision = pair.review;
    const status = pair.approval ?? decision?.status ?? 'pending';
    title.textContent = `${approvedReal ? 'AI-approved' : status[0].toUpperCase() + status.slice(1)} · revision ${pair.revision}`;
    article.append(title, paragraph(pair.nl, 'nl'), paragraph(pair.en, 'en'));
    if (decision?.reason) article.append(paragraph(decision.reason));
    if (!approvedReal) {
      const actions = document.createElement('div');
      actions.className = 'actions';
      actions.append(button('Edit', () => openEditor(pair)));
      if (!hosted) actions.append(button('Run mock review', () => runMock('review', pair)));
      article.append(actions);
    }
    return article;
  });
  get('sentences').replaceChildren(...entries);
  updateButtons();
}

function updateButtons() {
  const enabled = Boolean(currentCard()) && !busy;
  const generationScenario = ['approved', 'malformed', 'unavailable'].includes(get('scenario').value);
  get('generate').disabled = !enabled || !generationScenario;
  for (const id of ['start', 'hint', 'reveal']) get(id).disabled = !enabled;
  for (const item of document.querySelectorAll('#sentences button, #edit button')) item.disabled = busy || simulatedOffline;
}

function lockPreview() {
  refreshVersion++;
  signedIn = false;
  state = null;
  presentation = undefined;
  closeEditor();
  get('shown').replaceChildren();
  get('card').replaceChildren();
  get('study').hidden = true;
  get('sign-in').hidden = false;
  get('connection').textContent = approvedReal ? 'Private pilot · Approved examples' : 'Private pilot · Synthetic data';
}

async function refresh() {
  if (simulatedOffline) return false;
  const version = ++refreshVersion;
  try {
    await syncExposures();
    const next = await api('state');
    if (simulatedOffline || version !== refreshVersion) return false;
    if (!state) {
      for (const card of next.cards) {
        get('card').append(new Option(`${card.dutch} · ${card.english}`, card.id));
      }
    }
    const changed = next.revision !== state?.revision || next.budget?.day !== state?.budget?.day ||
      next.budget?.month !== state?.budget?.month;
    state = next;
    signedIn = true;
    get('study').hidden = false;
    get('sign-in').hidden = true;
    if (changed) render();
    get('connection').textContent = approvedReal ? 'Private pilot · 18 approved examples'
      : hosted ? 'Private pilot · Supabase connected' : 'Development · Synthetic data';
    return true;
  } catch (error) {
    if (version !== refreshVersion) return false;
    if (hosted && [401, 403].includes(error.status)) {
      lockPreview();
      return false;
    }
    get('connection').textContent = 'Development · Offline';
    return false;
  }
}

async function action(callback) {
  if (busy || !currentCard()) return;
  busy = true;
  updateButtons();
  try {
    const result = await callback();
    if (result) note(result.message);
  } catch (error) {
    note(error.message);
  } finally {
    busy = false;
    updateButtons();
    await refresh();
  }
}

function openEditor(pair) {
  editing = {sentenceId: pair.id, revision: pair.revision};
  get('nl').value = pair.nl;
  get('en').value = pair.en;
  get('edit').hidden = false;
  get('nl').focus();
}

function closeEditor() {
  editing = null;
  get('edit').hidden = true;
}

function runMock(route, pair) {
  const target = pair ? {sentenceId: pair.id, revision: pair.revision} : {cardId: currentCard().id};
  const body = {...target, scenario: get('scenario').value};
  const signature = JSON.stringify([route, body]);
  return action(async () => {
    if (retry?.signature !== signature) retry = {signature, id: makeId()};
    const result = await api(route, {...body, requestId: retry.id});
    retry = null;
    return result;
  });
}

function newPresentation() {
  presentation = undefined;
  get('shown').replaceChildren();
  note('');
}

async function display(reveal) {
  if (busy || !currentCard()) return;
  // Refresh immediately before showing a new pair. An already shown pair
  // stays on this presentation so that Hint and Reveal remain consistent.
  if (presentation === undefined) {
    busy = true;
    updateButtons();
    const loaded = await refresh();
    const card = currentCard();
    presentation = loaded && card ? selectPilotSentence(card, state.pairs.filter(pair => pair.cardId === card.id), {
      presentationId: makeId(), exposures: state.exposures,
    }) : null;
    if (presentation) {
      const {presentationId, sentenceId, revision} = presentation;
      pending.push({presentationId, sentenceId, revision, shownAt: new Date().toISOString()});
      rememberQueue();
      void refresh();
    }
    busy = false;
    updateButtons();
  }
  if (!currentCard()) return;
  const parts = [];
  if (reveal) parts.push(paragraph(currentCard().english, 'en'));
  if (presentation) parts.push(paragraph(presentation.nl, 'nl'));
  if (presentation && reveal) parts.push(paragraph(presentation.en, 'en'));
  if (!presentation) parts.push(paragraph('No approved sentence is available for this review.'));
  get('shown').replaceChildren(...parts);
}

get('card').onchange = () => { closeEditor(); newPresentation(); render(); };
get('scenario').onchange = updateButtons;
get('cancel').onclick = closeEditor;
get('edit').onsubmit = event => {
  event.preventDefault();
  if (!editing) return;
  const body = {...editing, nl: get('nl').value, en: get('en').value};
  void action(async () => {
    const result = await api('edit', body);
    closeEditor();
    return result;
  });
};
get('generate').onclick = () => runMock('generate');
get('refresh').onclick = refresh;
get('start').onclick = newPresentation;
get('hint').onclick = () => display(false);
get('reveal').onclick = () => display(true);
get('sign-in').onsubmit = async event => {
  event.preventDefault();
  const submit = get('sign-in').querySelector('button');
  submit.disabled = true;
  try {
    await api('sign-in', {code: get('test-code').value});
    get('test-code').value = '';
    if (await refresh()) note('');
  } catch (error) {
    note(error.message);
  } finally {
    submit.disabled = false;
  }
};
get('sign-out').onclick = async () => {
  try {
    await api('sign-out', {});
    lockPreview();
    note('Signed out.');
  } catch (error) { note(error.message); }
};
get('offline').onclick = () => {
  simulatedOffline = !simulatedOffline;
  get('offline').setAttribute('aria-pressed', String(simulatedOffline));
  get('offline').textContent = simulatedOffline ? 'Resume connection' : 'Simulate offline';
  if (simulatedOffline) {
    refreshVersion++;
    get('connection').textContent = 'Private pilot · Simulated offline';
    note('Start a new review to check the offline fallback.');
  } else {
    note('');
    void refresh();
  }
  updateButtons();
};

async function start() {
  try {
    ({hosted, approvedReal} = await api('mode'));
    get('mock-controls').hidden = hosted;
    get('device-actions').hidden = !hosted;
    if (approvedReal) {
      get('card-label').textContent = 'Choose a flashcard';
      get('bank').textContent = 'Approved example';
    }
    await refresh();
  } catch (error) {
    note(error.message);
  }
}
updateButtons();
void start();
setInterval(() => { if (signedIn && !busy && !document.hidden) void refresh(); }, 5000);
document.addEventListener('visibilitychange', () => { if (signedIn && !busy && !document.hidden) void refresh(); });

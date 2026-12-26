import {registerPacks} from '../src/content/registry.js';
import {speakDevice} from '../src/ui/speech.js';
import {createSpeakingPreviewSession, encounteredSpeakingItems, ENCOUNTERED_IDS, speakingExercisesContext} from './speaking-experiment.js';

const $ = id => document.getElementById(id);
const setText = (id, text) => { $(id).textContent = text; };
const display = (id, visible) => { $(id).hidden = !visible; };
const enable = (id, enabled) => { $(id).disabled = !enabled; };
const context = speakingExercisesContext(location);

function render(view) {
  const active = Boolean(view.mode);
  $('recall-mode').setAttribute('aria-pressed', String(view.mode === 'recall'));
  $('pronunciation-mode').setAttribute('aria-pressed', String(view.mode === 'pronunciation'));
  display('intro', !active);
  display('exercise', active);
  if (!active) return;
  setText('sentence-count', `Sentence ${view.index + 1} of ${view.total}`);
  const pronunciation = view.mode === 'pronunciation';
  setText('instruction', pronunciation ? 'Say this sentence in Dutch' : 'Say this in Dutch');
  setText('dutch-prompt', view.dutch);
  display('dutch-prompt', Boolean(view.dutch));
  $('prompt').classList.toggle('has-dutch', Boolean(view.dutch));
  setText('english-prompt', view.english);
  display('reveal', view.canReveal);
  display('listen-prompt', Boolean(view.dutch) && !view.result);
  enable('listen-prompt', view.canPlay);
  const support = view.result?.support || view.support;
  setText('support', pronunciation ? 'Read the Dutch aloud.' : support === 'assisted' ? 'Supported recall · the Dutch model has been shown.' : 'Recall the sentence. Reveal Dutch if you need help.');
  display('speech-area', view.channel === 'speech');
  enable('record', view.canRecord);
  enable('stop', view.canStop);
  const status = {starting:'Waiting for microphone…', listening:'Listening… speak your answer.', finishing:'Finishing recognition…', idle:view.transcript ? 'Recording finished. Check your answer.' : 'Select Record answer when ready.'};
  setText('recognition', view.result ? '' : status[view.status]);
  setText('heard', view.transcript || 'Nothing recognised yet.');
  display('typed-area', view.channel === 'typed');
  if ($('typed').value !== view.typed) $('typed').value = view.typed;
  enable('typed', !view.result);
  display('speech-error', Boolean(view.issue) && !view.result && view.channel === 'speech');
  setText('speech-error', view.issueMessage);
  display('switch-channel', !view.result);
  setText('switch-channel', view.channel === 'typed' ? 'Use microphone instead' : 'Type instead');
  display('check', !view.result);
  enable('check', view.canCheck);
  display('feedback', Boolean(view.result));
  if (view.result) {
    const result = view.result;
    $('feedback').classList.toggle('review', result.outcome !== 'match');
    setText('feedback-title', result.headline);
    setText('model', result.dutch);
    setText('meaning', result.english);
    const comparison = result.outcome === 'match' ? 'The words match a valid Dutch answer.' : result.differences.length ? 'Compare ' + result.differences.join(', ') + '.' : 'Compare your response with the Dutch model above.';
    setText('comparison', comparison + (result.channel === 'speech' && result.outcome !== 'match' ? ' If Zin heard you incorrectly, try another recording.' : ''));
    const classification = result.channel === 'typed' ? 'Writing fallback · no speaking evidence.' : result.mode === 'pronunciation' ? 'Reading aloud · word recognition only.' : result.support === 'assisted' ? 'Assisted spoken recall.' : 'Independent spoken recall attempt.';
    setText('classification', result.channel === 'typed' ? classification : classification + ' Speech recognition cannot assess pronunciation quality.');
    enable('listen-feedback', view.canPlay);
    display('next', view.canNext);
  } else {
    for (const id of ['feedback-title','model','meaning','comparison','classification']) setText(id, '');
  }
  setText('audio-status', view.audioStatus);
}

async function start() {
  if (!context) {
    for (const id of ['recall-mode','pronunciation-mode']) enable(id, false);
    setText('intro', 'Speaking exercises are currently unavailable here.');
    return;
  }
  if (context === 'practice') {
    setText('practice-context', 'Optional practice · Speaking');
    display('preview-brand', false);
    display('back-to-zin', true);
    setText('privacy', 'Optional practice. These familiar sentences do not use today’s 20 or save learning results. Speech recognition uses your browser’s speech service.');
  }
  const manifestUrl = new URL('../src/content/packs.json', import.meta.url);
  const manifest = await fetch(manifestUrl).then(response => { if (!response.ok) throw Error('Course content unavailable'); return response.json(); });
  const packs = await Promise.all(manifest.packs.map(async path => {
    const response = await fetch(new URL(path, manifestUrl));
    if (!response.ok) throw Error('Course content unavailable');
    return response.json();
  }));
  const content = registerPacks(packs);
  const items = encounteredSpeakingItems(content, ENCOUNTERED_IDS);
  if (items.length !== ENCOUNTERED_IDS.length) throw Error('A familiar sentence could not be found.');
  const session = createSpeakingPreviewSession(items, {
    Recognition: globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition,
    secure: globalThis.isSecureContext,
    playDutch: speakDevice,
    cancelPlayback: () => globalThis.speechSynthesis?.cancel(),
    onChange: render
  });
  $('recall-mode').onclick = () => session.selectMode('recall');
  $('pronunciation-mode').onclick = () => session.selectMode('pronunciation');
  $('reveal').onclick = () => session.current().reveal();
  $('record').onclick = () => session.current().record();
  $('stop').onclick = () => session.current().stop();
  $('switch-channel').onclick = () => { session.current().switchChannel(); if (session.snapshot().channel === 'typed') $('typed').focus(); };
  $('typed').oninput = event => session.current().type(event.target.value);
  $('check').onclick = () => session.current().check();
  $('listen-prompt').onclick = () => session.current().play();
  $('listen-feedback').onclick = () => session.current().play();
  $('retry').onclick = () => session.current().retry();
  $('next').onclick = session.next;
  globalThis.addEventListener('pagehide', session.dispose);
  globalThis.addEventListener('pageshow', event => { if (event.persisted) render(session.snapshot()); });
  render(session.snapshot());
  enable('recall-mode', true);
  enable('pronunciation-mode', true);
}

enable('recall-mode', false);
enable('pronunciation-mode', false);
start().catch(() => setText('intro', 'The familiar speaking sentence could not load. Refresh the development preview to try again.'));

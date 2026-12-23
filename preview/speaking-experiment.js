import {assess} from '../src/engine/scoring.js';
import {correctiveFeedback} from '../src/engine/exercises.js';
import {normalize} from '../src/engine/util.js';
import {formatAvailable} from '../src/engine/format-release.js';
import {PRODUCTION_HOST} from '../src/engine/study-origin.js';

// Owner accepted both formats on iPhone and Mac before the Practice promotion.
// Disabling this override removes the Learn entry and the production route.
export const SPEAKING_EXERCISES_RELEASE = Object.freeze({speaking:Object.freeze({releaseLevel:'practice',enabled:true})});
export const SPEAKING_EXERCISES_PATH = './preview/speaking-experiment.html';

export function speakingExercisesAvailable(release = SPEAKING_EXERCISES_RELEASE) {
  return formatAvailable('speaking','practice',release);
}

export function speakingExercisesContext(location, release = SPEAKING_EXERCISES_RELEASE) {
  const {hostname,protocol,pathname} = location;
  if (hostname === PRODUCTION_HOST && protocol === 'https:' && pathname === '/dutchlearning/preview/speaking-experiment.html') {
    return speakingExercisesAvailable(release) ? 'practice' : null;
  }
  if (['localhost','127.0.0.1','[::1]'].includes(hostname) || /^192\.168\.\d+\.\d+$/.test(hostname)) return 'development';
  return null;
}

// The coffee sentence was shown in the V6.0.1 preview. A1.23 and S1's
// lesson examples were reviewed by the owner in October (DEVELOPMENT.md).
// Store course identifiers only. Never load an account or learner repository here.
export const ENCOUNTERED_IDS = Object.freeze(['F2-21b10f27c483', 'A1.23-p-01', 'S1-p-12']);

export function encounteredSpeakingItems(content, encounteredIds) {
  return [...new Set(encounteredIds)].map(id => content.byId?.[id]).filter(item => item && item.pool === 'practice' &&
    normalize(item.nl) && normalize(item.en) &&
    (!item.suitableKinds || item.suitableKinds.includes('speaking') || item.suitableKinds.includes('typed')));
}

export function createSpeakingPreviewSession(items, options) {
  if (!items.length) throw Error('No familiar speaking sentences are available.');
  let index = 0;
  const decorate = view => Object.freeze({...view, index, total:items.length,
    canNext:Boolean(view.result) && index < items.length - 1});
  const exercises = items.map((item, itemIndex) => createSpeakingExperiment(item, {...options,
    onChange:view => { if (index === itemIndex) options.onChange?.(decorate(view)); }}));
  const current = () => exercises[index];
  function selectMode(mode) {
    current().dispose();
    index = 0;
    current().selectMode(mode);
  }
  function next() {
    const view = decorate(current().snapshot());
    if (!view.canNext) return;
    current().dispose();
    index++;
    current().selectMode(view.mode);
  }
  return Object.freeze({current, selectMode, next, snapshot:() => decorate(current().snapshot()), dispose:() => current().dispose()});
}

const messages = {
  denied: 'Microphone access was denied. Allow access and try again, or type instead.',
  microphone: 'The microphone could not be accessed. Check the device or type instead.',
  unavailable: 'Speech recognition is unavailable here. Try a supported browser on a secure connection, or type instead.',
  service: 'The speech recognition service could not respond. Try again or type instead.',
  unclear: 'No words were recognised. Try speaking again or type instead.',
  interrupted: 'Recording was interrupted. Try again or type instead.'
};

function failureReason(error) {
  switch (error) {
    case 'not-allowed': case 'service-not-allowed': case 'NotAllowedError': return 'denied';
    case 'audio-capture': case 'NotFoundError': case 'NotReadableError': return 'microphone';
    case 'language-not-supported': case 'NotSupportedError': return 'unavailable';
    case 'no-speech': return 'unclear';
    case 'aborted': case 'AbortError': return 'interrupted';
    default: return 'service';
  }
}

export function createSpeakingExperiment(item, {Recognition, secure = false, playDutch, cancelPlayback = () => {}, onChange = () => {}}) {
  if (!item || item.pool !== 'practice') throw Error('A familiar practice sentence is required.');
  const supported = Boolean(Recognition && secure);
  let mode = null, channel = 'speech', revealed = false, modelSeen = false;
  let transcript = '', typed = '', issue = null, result = null;
  let recognition = null, recording = false, status = 'idle';
  let audioStatus = '', audioBusy = false, audioGeneration = 0, audioTimer;

  function snapshot() {
    const hasPrompt = mode !== null;
    const showDutch = mode === 'pronunciation' || revealed;
    return Object.freeze({mode, channel, supported, recording, status, issue, issueMessage: messages[issue] || '',
      english: hasPrompt ? item.en : '', dutch: showDutch ? item.nl : '',
      support: mode === 'pronunciation' ? 'read-aloud' : modelSeen ? 'assisted' : 'independent',
      transcript, typed, result, audioStatus, audioBusy,
      canReveal: mode === 'recall' && !showDutch && !result && !recognition,
      canRecord: hasPrompt && supported && channel === 'speech' && !recognition && !result && !audioBusy,
      canStop: Boolean(recognition) && status !== 'finishing',
      canCheck: hasPrompt && !recognition && !result && !audioBusy && Boolean((channel === 'typed' ? typed : transcript).trim()),
      canPlay: Boolean(showDutch || result) && !recognition && !audioBusy});
  }
  const notify = () => onChange(snapshot());

  function abandonRecognition() {
    const previous = recognition;
    recognition = null;
    recording = false;
    if (previous) try { previous.abort(); } catch { /* already stopped */ }
  }

  function abandonAudio() {
    audioGeneration++;
    clearTimeout(audioTimer);
    if (audioBusy) cancelPlayback();
    audioBusy = false;
    audioStatus = '';
  }

  function resetAttempt() {
    abandonRecognition();
    abandonAudio();
    channel = 'speech';
    revealed = false;
    transcript = '';
    typed = '';
    result = null;
    issue = supported ? null : 'unavailable';
    status = 'idle';
  }

  function selectMode(next) {
    if (!['pronunciation', 'recall'].includes(next)) throw Error('Choose a speaking exercise.');
    resetAttempt();
    mode = next;
    if (mode === 'pronunciation') modelSeen = true;
    notify();
  }

  function reveal() {
    if (!snapshot().canReveal) return;
    revealed = true;
    modelSeen = true;
    notify();
  }

  function failSpeech(reason) {
    abandonRecognition();
    transcript = '';
    status = 'idle';
    issue = reason;
    notify();
  }

  function record() {
    if (!snapshot().canRecord) return;
    transcript = '';
    issue = null;
    status = 'starting';
    try {
      const current = new Recognition();
      recognition = current;
      current.lang = 'nl-NL';
      current.continuous = false;
      current.interimResults = false;
      current.onstart = () => {
        if (recognition !== current || status === 'finishing') return;
        recording = true;
        status = 'listening';
        notify();
      };
      current.onresult = event => {
        if (recognition !== current) return;
        transcript = Array.from(event.results).filter(part => part.isFinal !== false)
          .map(part => part[0]?.transcript || '').join(' ').trim();
        notify();
      };
      current.onerror = event => {
        if (recognition === current) failSpeech(failureReason(event.error));
      };
      current.onend = () => {
        if (recognition !== current) return;
        recognition = null;
        recording = false;
        status = 'idle';
        if (!transcript) issue = 'unclear';
        notify();
      };
      current.start();
      notify();
    } catch (error) {
      failSpeech(failureReason(error.name));
    }
  }

  function stop() {
    if (!snapshot().canStop) return;
    status = 'finishing';
    try { recognition.stop(); notify(); } catch (error) { failSpeech(failureReason(error.name)); }
  }

  function switchChannel() {
    if (!mode || result) return;
    abandonRecognition();
    transcript = '';
    typed = '';
    channel = channel === 'speech' ? 'typed' : 'speech';
    status = 'idle';
    if (channel === 'speech') issue = supported ? null : 'unavailable';
    notify();
  }

  function type(value) {
    if (channel !== 'typed' || result) return;
    typed = String(value);
    notify();
  }

  function check() {
    const view = snapshot();
    if (!view.canCheck) return null;
    const raw = channel === 'typed' ? typed : transcript;
    const question = {kind: 'speaking', phase: 'practice', direction: 'en-nl', concept: item.concept,
      answer: item.nl, alternatives: mode === 'recall' ? item.alternatives || [] : []};
    const score = assess(question, raw);
    const exact = score.grammar === true && score.spelling !== false;
    const outcome = exact ? 'match' : score.grammar === true ? 'near' : 'different';
    const feedback = correctiveFeedback(question, item, raw, score);
    result = Object.freeze({sourceId: item.id, mode, channel, support: view.support, outcome,
      capability: channel === 'typed' ? 'writing' : mode === 'pronunciation' ? 'read-aloud' : 'spoken-recall',
      pronunciationAssessed: false, countsTowardProgress: false, speechIssue: channel === 'typed' ? issue : null,
      dutch: item.nl, english: item.en, response: raw, differences: feedback.differences,
      headline: exact ? (channel === 'typed' ? 'The words match' : 'Understood!') : outcome === 'near' ? 'Very close' : 'Some words differ from the model'});
    // Feedback gives away the model, so later attempts on this sentence are assisted.
    modelSeen = true;
    notify();
    return result;
  }

  function play() {
    if (!snapshot().canPlay) return;
    modelSeen = true;
    const generation = ++audioGeneration;
    audioBusy = true;
    audioStatus = 'Preparing Dutch audio…';
    const finish = message => {
      if (generation !== audioGeneration) return;
      audioGeneration++;
      clearTimeout(audioTimer);
      audioBusy = false;
      audioStatus = message;
      notify();
    };
    audioTimer = setTimeout(() => {
      if (generation !== audioGeneration) return;
      cancelPlayback();
      finish('Dutch audio did not finish. Try Listen again.');
    }, 15000);
    try {
      const started = playDutch(item.nl, message => finish(message), {
        isCurrent: () => generation === audioGeneration && audioBusy,
        onStart: () => { if (generation === audioGeneration && audioBusy) { audioStatus = 'Playing Dutch…'; notify(); } },
        onEnd: () => finish('')
      });
      if (started === false && audioBusy) finish('Dutch audio is unavailable. Try again.');
    } catch { finish('Dutch audio is unavailable. Try again.'); }
    notify();
  }

  function retry() {
    if (!mode) return;
    resetAttempt();
    notify();
  }

  return Object.freeze({snapshot, selectMode, reveal, record, stop, switchChannel, type, check, play, retry,
    dispose() {
      const interrupted=Boolean(recognition);
      abandonRecognition(); abandonAudio(); status='idle';
      if(interrupted){transcript='';issue='interrupted';}
    }});
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerPacks} from '../src/content/registry.js';
import {freshState} from '../src/engine/learner.js';
import {speakDevice} from '../src/ui/speech.js';
import {createSpeakingExperiment, createSpeakingPreviewSession, encounteredSpeakingItems, ENCOUNTERED_IDS, speakingExercisesAvailable, speakingExercisesContext, SPEAKING_EXERCISES_RELEASE} from '../preview/speaking-experiment.js';
import {formatAvailable} from '../src/engine/format-release.js';
import {coursePage} from '../src/ui/course-overview.js';
import {previewAsset, speakingPreviewServer} from '../preview/serve-speaking.mjs';

const content = registerPacks([JSON.parse(readFileSync(new URL('../src/content/foundation-a1.json', import.meta.url)))]);
const familiarItems = encounteredSpeakingItems(content, ENCOUNTERED_IDS);
const [item] = familiarItems;

function harness({sentence = item, secure = true, available = true, startError, playDutch, cancelPlayback} = {}) {
  const instances = [];
  class Recognition {
    constructor() { instances.push(this); }
    start() { if (startError) throw Object.assign(Error('start failed'), {name:startError}); this.onstart(); }
    stop() { this.stopped = true; }
    abort() { this.aborted = true; this.onerror({error:'aborted'}); }
    answer(text) { this.onresult({results:[Object.assign([{transcript:text}], {isFinal:true})]}); this.onend(); }
  }
  const exercise = createSpeakingExperiment(sentence, {Recognition: available ? Recognition : undefined, secure,
    playDutch: playDutch || (() => false), cancelPlayback});
  return {exercise, instances, speak(text) { exercise.record(); instances.at(-1).answer(text); return exercise.check(); }};
}

test('preview uses previously reviewed sentences by their real validated practice IDs only', () => {
  assert.equal(item.id, 'F2-21b10f27c483');
  assert.equal(item.pool, 'practice');
  assert.equal(item.nl, 'Ik drink koffie.');
  assert.deepEqual(familiarItems.map(row => row.id), ENCOUNTERED_IDS);
  assert.equal(familiarItems[1].nl, content.conceptById['A1.23'].example);
  assert.equal(familiarItems[2].nl, content.conceptById.S1.example);
  const proof = content.sentences.find(row => row.pool !== 'practice');
  assert.deepEqual(encounteredSpeakingItems(content, [proof.id, 'unknown']), []);
  assert.deepEqual(encounteredSpeakingItems(content, []), []);
});

test('the release is optional Practice only, with independent rollback and a restricted production route', () => {
  const location={hostname:'dabutchart-sudo.github.io',protocol:'https:',pathname:'/dutchlearning/preview/speaking-experiment.html'};
  assert.equal(speakingExercisesAvailable(),true);
  assert.equal(formatAvailable('speaking','trial',SPEAKING_EXERCISES_RELEASE),false);
  assert.equal(formatAvailable('speaking','core',SPEAKING_EXERCISES_RELEASE),false);
  assert.equal(speakingExercisesContext(location),'practice');
  assert.equal(speakingExercisesContext({...location,pathname:'/other/preview/speaking-experiment.html'}),null);
  assert.equal(speakingExercisesContext({...location,protocol:'http:'}),null);
  assert.equal(speakingExercisesContext({...location,hostname:'example.com'}),null);
  assert.equal(speakingExercisesContext({...location,hostname:'192.168.0.124'}),'development');
  const disabled={speaking:{releaseLevel:'practice',enabled:false}};
  assert.equal(speakingExercisesAvailable(disabled),false);
  assert.equal(speakingExercisesContext(location,disabled),null);
});

test('Learn provides the isolated optional entry without altering learner state or daily and proof actions', () => {
  const learner=freshState(content,new Date('2026-12-23T12:00:00Z'));
  const before=structuredClone(learner);
  const path=coursePage(learner,content,{today:'2026-12-23',pane:'path'});
  assert.match(path,/href="\.\/preview\/speaking-experiment\.html">Optional speaking practice<\/a>/);
  assert.match(path,/data-course-start=/);
  const evidence=coursePage(learner,content,{today:'2026-12-23',pane:'evidence'});
  assert.doesNotMatch(evidence,/Optional speaking practice<\/a>/);
  assert.deepEqual(learner,before);
});

test('the optional page is cached and exposes a return route without a learner repository or paid service', () => {
  const page=readFileSync(new URL('../preview/speaking-experiment.html',import.meta.url),'utf8');
  const ui=readFileSync(new URL('../preview/speaking-experiment-ui.js',import.meta.url),'utf8');
  const worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
  assert.match(page,/data-device-speech-only/);
  assert.match(page,/id="back-to-zin"[^>]*href="\.\.\/index\.html"/);
  assert.match(ui,/speakingExercisesContext\(location\)/);
  assert.match(ui,/playDutch: speakDevice/);
  assert.doesNotMatch(ui,/createRepository|localStorage|sessionStorage|transcribeSpokenAnswer|\.functions\/v1/);
  for(const file of ['speaking-experiment.html','speaking-experiment.js','speaking-experiment-ui.js','speaking-experiment.css']) assert.ok(worker.includes('./preview/'+file));
});

test('leaving the optional page aborts capture and does not make a stale response scorable on browser return', () => {
  const {exercise,instances}=harness();
  exercise.selectMode('recall'); exercise.record();
  instances[0].onresult({results:[[{transcript:item.nl}]]});
  exercise.dispose();
  assert.equal(instances[0].aborted,true);
  assert.equal(exercise.snapshot().status,'idle');
  assert.equal(exercise.snapshot().issue,'interrupted');
  assert.equal(exercise.snapshot().canCheck,false);
  assert.equal(exercise.snapshot().canRecord,true);
  instances[0].answer(item.nl);
  assert.equal(exercise.check(),null);
});

test('the finite sample advances through distinct familiar sentences and retains shared model exposure across modes', () => {
  const session = createSpeakingPreviewSession(familiarItems, {secure:false,playDutch:()=>false});
  session.selectMode('recall');
  assert.equal(session.snapshot().index, 0);
  assert.equal(session.snapshot().support, 'independent');
  assert.equal(session.snapshot().total, 3);
  session.next();
  assert.equal(session.snapshot().index, 0);
  for (const [index, row] of familiarItems.entries()) {
    assert.equal(session.snapshot().index, index);
    assert.equal(session.snapshot().english, row.en);
    assert.equal(session.snapshot().dutch, '');
    assert.equal(session.snapshot().support, 'independent');
    session.current().switchChannel();
    session.current().type(row.nl);
    const result = session.current().check();
    assert.equal(result.sourceId, row.id);
    assert.equal(session.snapshot().canNext, index < familiarItems.length - 1);
    session.next();
  }
  assert.equal(session.snapshot().index, 2);
  session.selectMode('pronunciation');
  assert.equal(session.snapshot().index, 0);
  assert.equal(session.snapshot().dutch, familiarItems[0].nl);
  session.selectMode('recall');
  assert.equal(session.snapshot().support, 'assisted');
  assert.equal(session.snapshot().dutch, '');
});

test('recall initially shows only English, while pronunciation presents Dutch and English', () => {
  const {exercise, speak} = harness();
  assert.equal(exercise.snapshot().mode, null);
  exercise.selectMode('recall');
  assert.equal(exercise.snapshot().english, item.en);
  assert.equal(exercise.snapshot().dutch, '');
  assert.equal(exercise.snapshot().canReveal, true);
  assert.equal(exercise.snapshot().canPlay, false);
  assert.equal(exercise.snapshot().support, 'independent');
  const result = speak(item.nl);
  assert.equal(result.support, 'independent');
  assert.equal(result.mode, 'recall');
  assert.equal(result.capability, 'spoken-recall');
  assert.equal(result.outcome, 'match');
  assert.equal(result.dutch, item.nl);
  exercise.selectMode('pronunciation');
  assert.equal(exercise.snapshot().english, item.en);
  assert.equal(exercise.snapshot().dutch, item.nl);
  assert.equal(exercise.snapshot().canReveal, false);
  assert.equal(exercise.snapshot().canPlay, true);
  const read = speak(item.nl);
  assert.equal(read.support, 'read-aloud');
  assert.equal(read.capability, 'read-aloud');
  assert.equal(read.pronunciationAssessed, false);
  assert.equal(read.countsTowardProgress, false);
});

test('reveal marks a recall answer assisted, including retries and mode switches', () => {
  const {exercise, speak} = harness();
  exercise.selectMode('recall');
  exercise.reveal();
  assert.equal(exercise.snapshot().dutch, item.nl);
  assert.equal(exercise.snapshot().support, 'assisted');
  assert.equal(speak(item.nl).support, 'assisted');
  exercise.retry();
  assert.equal(exercise.snapshot().dutch, '');
  assert.equal(speak(item.nl).support, 'assisted');
  exercise.selectMode('pronunciation');
  exercise.selectMode('recall');
  assert.equal(exercise.snapshot().dutch, '');
  assert.equal(speak(item.nl).support, 'assisted');
});

test('recognised exact, close and different responses receive distinct feedback', () => {
  const {exercise, speak} = harness();
  exercise.selectMode('recall');
  const different = speak('Wij eten brood');
  assert.equal(different.outcome, 'different');
  assert.equal(different.support, 'independent');
  assert.equal(different.response, 'Wij eten brood');
  assert.equal(different.dutch, item.nl);
  assert.ok(different.differences.length);
  exercise.retry();
  const near = speak('Ik drink kofe');
  assert.equal(near.outcome, 'near');
  assert.equal(near.support, 'assisted');
  exercise.retry();
  assert.equal(speak('ik drink koffie').outcome, 'match');
});

test('recall accepts validated alternatives; pronunciation reads the shown sentence', () => {
  const sentence = {...item, alternatives:['Ik ben koffie aan het drinken.']};
  const {exercise, speak} = harness({sentence});
  exercise.selectMode('recall');
  assert.equal(speak(sentence.alternatives[0]).outcome, 'match');
  exercise.selectMode('pronunciation');
  assert.equal(speak(sentence.alternatives[0]).outcome, 'different');
});

test('microphone permission denial permits typed fallback without inventing speech evidence', () => {
  const {exercise, instances} = harness();
  exercise.selectMode('recall');
  exercise.record();
  instances[0].onerror({error:'not-allowed'});
  assert.equal(exercise.snapshot().issue, 'denied');
  assert.equal(exercise.snapshot().result, null);
  assert.equal(exercise.snapshot().canCheck, false);
  exercise.switchChannel();
  exercise.type(item.nl);
  const result = exercise.check();
  assert.equal(result.channel, 'typed');
  assert.equal(result.capability, 'writing');
  assert.equal(result.speechIssue, 'denied');
  assert.equal(result.countsTowardProgress, false);
  assert.equal(result.pronunciationAssessed, false);
});

test('speech and microphone errors have separate messages and no learning result', () => {
  for (const [error, reason] of [['network','service'],['audio-capture','microphone'],['no-speech','unclear'],['language-not-supported','unavailable']]) {
    const {exercise, instances} = harness();
    exercise.selectMode('pronunciation');
    exercise.record();
    instances[0].onresult({results:[[{transcript:'partial words'}]]});
    instances[0].onerror({error});
    instances[0].onend();
    const view = exercise.snapshot();
    assert.equal(view.issue, reason);
    assert.equal(view.transcript, '');
    assert.equal(view.result, null);
    assert.equal(exercise.check(), null);
    assert.equal(view.canRecord, true);
  }
  const {exercise} = harness({startError:'NotAllowedError'});
  exercise.selectMode('recall'); exercise.record();
  assert.equal(exercise.snapshot().issue, 'denied');
});

test('missing API or insecure origin offers typing without initiating a recording', () => {
  for (const options of [{available:false}, {secure:false}]) {
    const {exercise, instances} = harness(options);
    exercise.selectMode('pronunciation');
    assert.equal(exercise.snapshot().issue, 'unavailable');
    assert.equal(exercise.snapshot().canRecord, false);
    exercise.record();
    assert.equal(instances.length, 0);
    exercise.switchChannel();
    exercise.type(item.nl);
    assert.equal(exercise.check().capability, 'writing');
  }
});

test('stop waits for a final transcript, and mode change or fallback discards stale callbacks', () => {
  const {exercise, instances} = harness();
  exercise.selectMode('recall');
  exercise.record();
  assert.equal(instances[0].lang, 'nl-NL');
  assert.equal(exercise.snapshot().recording, true);
  exercise.stop();
  assert.equal(instances[0].stopped, true);
  assert.equal(exercise.snapshot().canCheck, false);
  assert.equal(exercise.snapshot().canStop, false);
  instances[0].answer(item.nl);
  assert.equal(exercise.snapshot().canCheck, true);
  exercise.record();
  const abandoned = instances[1];
  exercise.switchChannel();
  assert.equal(abandoned.aborted, true);
  abandoned.answer('old response');
  assert.equal(exercise.snapshot().transcript, '');
  assert.equal(exercise.snapshot().result, null);
  exercise.switchChannel(); exercise.record();
  exercise.selectMode('pronunciation');
  assert.equal(instances[2].aborted, true);
  instances[2].answer(item.nl);
  assert.equal(exercise.snapshot().transcript, '');
});

test('empty recognition is an unclear service outcome and never an incorrect attempt', () => {
  const {exercise, instances, speak} = harness();
  exercise.selectMode('recall');
  exercise.record(); instances[0].onend();
  assert.equal(exercise.snapshot().issue, 'unclear');
  assert.equal(exercise.check(), null);
  assert.equal(speak(item.nl).support, 'independent');
});

test('audio plays the model only when available and retry resets response without restoring independence', () => {
  const played = [];
  let cancelled = 0;
  const {exercise, speak} = harness({playDutch(text, onError, events) { played.push({text,onError,events}); events.onStart(); return true; }, cancelPlayback(){cancelled++;}});
  exercise.selectMode('recall');
  exercise.play();
  assert.equal(played.length, 0);
  const first = speak(item.nl);
  assert.equal(first.support, 'independent');
  exercise.play();
  assert.equal(played[0].text, item.nl);
  assert.equal(exercise.snapshot().audioBusy, true);
  played[0].events.onEnd();
  assert.equal(exercise.snapshot().audioBusy, false);
  exercise.play();
  played[1].onError('Audio unavailable');
  assert.equal(exercise.snapshot().audioStatus, 'Audio unavailable');
  assert.equal(exercise.snapshot().result, first);
  exercise.play();
  exercise.retry();
  assert.equal(cancelled, 1);
  played[2].events.onEnd();
  assert.equal(exercise.snapshot().audioStatus, '');
  assert.equal(exercise.snapshot().result, null);
  assert.equal(exercise.snapshot().support, 'assisted');
  assert.equal(exercise.snapshot().transcript, '');
});

test('switching exercise cancels a device voice queued during the existing iOS playback delay', async () => {
  const spoken = [];
  const previousSynth = globalThis.speechSynthesis;
  const previousUtterance = globalThis.SpeechSynthesisUtterance;
  globalThis.speechSynthesis = {speaking:true,pending:false,paused:false,getVoices:()=>[],cancel(){this.speaking=false;},speak(u){spoken.push(u);}};
  globalThis.SpeechSynthesisUtterance = class {constructor(text){this.text=text;}};
  try {
    const {exercise} = harness({playDutch:speakDevice,cancelPlayback:()=>globalThis.speechSynthesis.cancel()});
    exercise.selectMode('pronunciation');
    exercise.play();
    exercise.selectMode('recall');
    await new Promise(resolve=>setTimeout(resolve,80));
    assert.equal(spoken.length,0);
    assert.equal(exercise.snapshot().audioBusy,false);
  } finally {
    if (previousSynth === undefined) delete globalThis.speechSynthesis; else globalThis.speechSynthesis = previousSynth;
    if (previousUtterance === undefined) delete globalThis.SpeechSynthesisUtterance; else globalThis.SpeechSynthesisUtterance = previousUtterance;
  }
});

test('preview never changes existing learner data, progress, mastery, schedules or attempt statistics', () => {
  const learner = freshState(content, new Date('2026-12-22T10:00:00'));
  learner.daily.count = 9;
  learner.progress.F2.masteredAt = '2026-10-01';
  learner.attempts.push({sourceId:item.id, phase:'practice', grammar:true});
  const before = structuredClone(learner);
  const [familiar] = encounteredSpeakingItems(content, learner.attempts.map(attempt => attempt.sourceId));
  const {exercise, speak} = harness({sentence:familiar});
  exercise.selectMode('recall'); exercise.reveal(); speak('unexpected');
  exercise.retry(); exercise.switchChannel(); exercise.type(item.nl); exercise.check();
  exercise.selectMode('pronunciation'); speak(item.nl);
  assert.deepEqual(learner, before);
});

test('isolated development server allowlists preview and content assets, never production storage or service routes', () => {
  for (const path of ['/preview/speaking-experiment.html','/preview/speaking-experiment-ui.js','/src/content/packs.json','/src/ui/speech.js']) assert.ok(previewAsset(path));
  for (const path of ['/index.html','/sw.js','/.git/config','/.env','/src/ui/app.js','/src/engine/persistence.js','/listen/tts','/preview/stt','/src/content/../engine/learner.js']) assert.equal(previewAsset(path), null);
  const server = speakingPreviewServer();
  assert.equal(typeof server.listen, 'function');
  server.close();
});

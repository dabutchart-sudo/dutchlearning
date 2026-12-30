import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createFlashcardExampleTrial, fingerprintFlashcardExample} from '../src/ui/flashcard-example-trial.js';
import {applyFlashcardRating} from '../src/engine/flashcards.js';

const card = {id:4,dutch:'lopen',english:'to walk',partofword:'verb',dutch_sentence:'Ik loop naar huis.',english_sentence:'I walk home.'};
const digest = await fingerprintFlashcardExample(card);
const expires_at = '2027-01-10T00:00:00Z';
const approved = {expires_at, approvals:[{card_id:'4',digest}]};
const empty = {nl:'',en:''};
const reviewed = {nl:card.dutch_sentence,en:card.english_sentence,reviewed:true};

test('the trial shows only a current exact match and leaves unenrolled cards on their usual path',async()=>{
  const trial=createFlashcardExampleTrial({read:async()=>approved,online:()=>true,now:()=>Date.parse('2027-01-01')});
  await trial.refresh([card]);
  assert.deepEqual(trial.select(card),reviewed);
  assert.equal(trial.select({...card,id:9}),undefined);
  for(const {field,value} of [
    {field:'dutch',value:'wandelen'},{field:'english',value:'to run'},
    {field:'partofword',value:'noun'},{field:'dutch_sentence',value:'Wij lopen.'},
    {field:'english_sentence',value:'I walk home'},
  ]) assert.deepEqual(trial.select({...card,[field]:value}),empty);
});

test('offline, stale, withdrawn and failed approvals never return a sentence for an active cohort card',async()=>{
  let online=true, now=Date.parse('2027-01-01'), snapshot=approved;
  const trial=createFlashcardExampleTrial({read:async()=>snapshot,online:()=>online,now:()=>now});
  await trial.refresh([card]);
  online=false;trial.invalidate();
  assert.deepEqual(trial.select(card),empty);
  online=true;await trial.refresh([card]);
  assert.deepEqual(trial.select(card),reviewed);
  now+=30000;
  assert.equal(trial.needsRefresh(card),true);
  assert.deepEqual(trial.select(card),empty);
  snapshot={expires_at,approvals:[{card_id:'4',digest:null}]};
  await trial.refresh([card]);
  assert.deepEqual(trial.select(card),empty);
  snapshot=Promise.reject(new Error('Simulated lookup failure'));
  await trial.refresh([card]);
  assert.deepEqual(trial.select(card),empty);
  now=Date.parse(expires_at);
  assert.equal(trial.select(card),undefined);
});

test('a timed-out cold lookup aborts without blocking the normal path',async()=>{
  let signal;
  const trial=createFlashcardExampleTrial({read:nextSignal=>{signal=nextSignal;return new Promise(()=>{});},online:()=>true,timeoutMs:15});
  await trial.refresh([card]);
  assert.equal(signal.aborted,true);
  assert.equal(trial.select(card),undefined);
});

test('sign-out and invalid payloads retain the normal path unless membership is already known',async()=>{
  let snapshot=approved;
  const trial=createFlashcardExampleTrial({read:async()=>snapshot,online:()=>true,now:()=>Date.parse('2027-01-01')});
  await trial.refresh([card]);
  snapshot={expires_at,approvals:[{card_id:'4',digest},{card_id:'4',digest}]};
  await trial.refresh([card]);
  assert.deepEqual(trial.select(card),empty);
  snapshot=null;
  await trial.refresh([card]);
  assert.equal(trial.select(card),undefined);
});

test('actual Hint and Reveal markup use the same trial pair and preserve the unreviewed fallback',()=>{
  const source=readFileSync(new URL('../src/ui/flashcards-preview.js',import.meta.url),'utf8');
  const context={session:{completed:0,trial:{select:()=>reviewed,needsRefresh:()=>false}},esc:String,localStorage:{},shownReviewSentence:()=>({nl:'Cachevoorbeeld.',en:'Cached example.'})};
  vm.createContext(context);
  vm.runInContext(source.slice(source.indexOf('function reviewExample('),source.indexOf('function revealCardHint(')),context);
  assert.match(context.dutchHint(card),/Ik loop naar huis\./);
  context.session.trial.select=()=>empty;
  assert.match(context.answerSentences(card),/AI-reviewed example.*Ik loop naar huis\..*I walk home\./);
  context.session.completed++;
  assert.match(context.dutchHint(card),/Show hint/);
  assert.match(context.dutchHint(card),/aria-expanded="false" hidden/);
  assert.equal(context.answerSentences(card),'');
  context.session.completed++;
  context.session.trial.select=()=>undefined;
  assert.match(context.answerSentences(card),/Cachevoorbeeld\./);
  assert.match(source,/const REVIEWED_EXAMPLE_TRIAL_ENABLED=true/);
});

test('starting Cards does not read approvals when disabled or redraw a destination left during lookup',async()=>{
  const source=readFileSync(new URL('../src/ui/flashcards-preview.js',import.meta.url),'utf8');
  let reads=0, renders=0, finish;
  const context={
    trialEnabled:false,session:null,loaded:{cards:[card]},contentEl:{firstElementChild:{}},
    counts:()=>({day:'2027-01-01',dueReview:1,dueNew:0,budget:{remaining:60}}),
    coursePriority:()=>({}),buildFlashcardQueue:()=>[card],renderCard:()=>renders++,
    createReviewTrial:()=>({refresh:()=>{reads++;return new Promise(resolve=>{finish=resolve;});}}),
  };
  const start=vm.runInNewContext(`(${source.slice(source.indexOf('async function startSession('),source.indexOf('function current(')).trim()})`,context);
  await start();
  assert.equal(reads,0);
  assert.equal(renders,1);
  context.trialEnabled=true;
  const pending=start();
  await start();
  assert.equal(reads,1);
  context.contentEl.firstElementChild={};
  finish();
  await pending;
  assert.equal(renders,1);
});

test('a later cohort card gets one bounded approval refresh before its first render',async()=>{
  const source=readFileSync(new URL('../src/ui/flashcards-preview.js',import.meta.url),'utf8');
  let reads=0, renders=0, finish;
  const trial={needsRefresh:c=>c===card,refresh:()=>{reads++;return new Promise(resolve=>{finish=resolve;});}};
  const contentEl={firstElementChild:{},set innerHTML(value){this.firstElementChild={value};}};
  const context={session:{trial,completed:4},contentEl,loaded:{cards:[card]},current:()=>card,renderCard:()=>renders++};
  const wait=vm.runInNewContext(`(${source.slice(source.indexOf('function waitForReviewTrial('),source.indexOf('function speakDutch(')).trim()})`,context);
  assert.equal(wait({...card,id:8}),false);
  assert.equal(wait(card),true);
  assert.match(contentEl.firstElementChild.value,/Checking/);
  assert.equal(reads,1);
  finish();await Promise.resolve();
  assert.equal(renders,1);
  assert.equal(wait(card),false);
  context.session.completed++;
  assert.equal(wait(card),true);
  contentEl.firstElementChild={};
  finish();await Promise.resolve();
  assert.equal(renders,1);
});

test('the real Cards rating path sends the same scheduling and history writes with the trial active',async()=>{
  const source=readFileSync(new URL('../src/ui/flashcards-preview.js',import.meta.url),'utf8');
  async function rate(trial){
    const original={...card,type:'review',interval:3,ease:2.5,reps:4,lapses:0};
    const day='2027-01-01', requests=[];
    const context={
      session:{day,queue:[original],completed:0,flipped:true,trial},
      loaded:{cards:[original],history:[],supabaseUrl:'https://example.test',key:'public'},
      message:{innerHTML:''},document:{querySelectorAll:()=>[]},current:()=>original, dayKey:()=>day,
      Date:class extends Date{constructor(){super(`${day}T12:00:00Z`);}},
      applyFlashcardRating,request:async(url,options)=>requests.push({url,method:options.method,body:JSON.parse(options.body)}),
      flashcardsStatus(){},invalidateFlashcardData(){},renderCard(){},
    };
    const run=vm.runInNewContext(`(${source.slice(source.indexOf('async function saveRating('),source.indexOf('async function openPreview(')).trim()})`,context);
    await run('good');
    assert.equal(context.session.completed,1);
    assert.equal(context.loaded.history.length,1);
    return requests;
  }
  const control=await rate();
  assert.deepEqual(control.map(({method})=>method),['PATCH','POST']);
  assert.deepEqual(await rate({select:()=>reviewed}),control);
});

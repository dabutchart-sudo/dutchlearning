import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerPacks} from '../src/content/registry.js';
import {freshState,dailyProofOffer,prepareQuestion,startProof,submit} from '../src/engine/learner.js';
import {availableProofCount} from '../src/engine/scheduler.js';
import {normalize,tokens} from '../src/engine/util.js';
import {makeExercise} from '../src/engine/exercises.js';
import {assess} from '../src/engine/scoring.js';

const pack=JSON.parse(readFileSync(new URL('../src/content/foundation-a1.json',import.meta.url)));
const content=registerPacks([pack]);
const additions=content.sentences.filter(row=>row.id.startsWith('F4-recovery-'));
const noon=day=>new Date(`${day}T12:00:00Z`);

test('F4 adds forty distinct familiar descriptions without changing existing sentences',()=>{
 assert.equal(additions.length,40);
 const oldText=new Set(content.sentences.filter(row=>!row.id.startsWith('F4-recovery-')).map(row=>normalize(row.nl)));
 const familiar=new Set(content.sentences.filter(row=>['F1','F2','F3','F4'].includes(row.concept)&&row.pool==='practice').flatMap(row=>tokens(row.nl)));
 const seen=new Set();
 for(const row of additions){
  const text=normalize(row.nl);
  assert.ok(!oldText.has(text)&&!seen.has(text),row.nl);seen.add(text);
  assert.ok(tokens(row.nl).every(word=>familiar.has(word)),row.nl);
  assert.equal(tokens(row.nl)[row.verbIndex],'is');
  assert.equal(row.pool,'proof');assert.deepEqual(row.suitableKinds,['choice','typed']);
 }
 for(const row of pack.sentences.filter(row=>row.concept==='F4'))assert.deepEqual(content.byId[row.id],row);
});

test('every added description scores correctly in both written proof directions',()=>{
 for(const item of additions)for(const [kind,direction] of [['choice','nl-en'],['typed','en-nl']]){
  const q=makeExercise(item,kind,content,{phase:'mastery',direction});
  assert.equal(assess(q,q.answer).grammar,true,`${item.id}: ${direction}`);
 }
});

function exhausted(){
 const state=freshState(content,noon('2026-12-01'));
 for(const id of ['F1','F2','F3'])Object.assign(state.progress[id],{status:'mastered',masteredAt:'2026-11-12',nextMaintenance:'2099-01-01'});
 Object.assign(state.progress.F4,{status:'proof-ready',taught:true,lessonAcknowledged:true,practiceAttempts:258,
  proofHistory:[{type:'mastery',passed:true,studyDate:'2026-11-23'},{type:'retention',passed:false,studyDate:'2026-11-27'}]});
 const original=pack.sentences.filter(row=>row.concept==='F4'&&row.pool==='proof');
 for(const row of original.slice(0,70))state.exposures.push({id:row.id,nl:normalize(row.nl),reason:'retention',words:[]});
 state.daily={date:'2026-12-01',count:20};
 return state;
}

test('exhausted F4 can fail mastery, retake next day and pass delayed retention using fifty unseen sentences',()=>{
 const state=exhausted();
 const prior=JSON.stringify(state.progress.F4.proofHistory);
 const oldContent={...content,sentences:content.sentences.filter(row=>!row.id.startsWith('F4-recovery-'))};
 assert.equal(availableProofCount(state,oldContent,'F4'),10);
 assert.equal(dailyProofOffer(state,oldContent,noon('2026-12-02')).canStartToday,false);
 assert.equal(availableProofCount(state,content,'F4'),50);
 assert.equal(dailyProofOffer(state,content,noon('2026-12-01')).canStartToday,false,'completed day stays closed');
 assert.equal(JSON.stringify(state.progress.F4.proofHistory),prior,'checking readiness never rewrites reports');
 const used=new Set(state.exposures.map(row=>row.nl));
 for(const [date,type,fail] of [['2026-12-02','mastery',true],['2026-12-03','mastery',false],['2026-12-06','retention',false]]){
  const now=noon(date),offer=dailyProofOffer(state,content,now);
  assert.equal(offer.canStartToday,true);assert.equal(offer.type,type);
  startProof(state,content,'F4',type,now);
  let index=0;
  while(state.proof){
   const q=prepareQuestion(state,content,now),text=normalize(content.byId[q.sourceId].nl);
   assert.ok(!used.has(text),text);used.add(text);
   submit(state,content,q.id,fail&&index<2?'definitely wrong':q.answer,now);index++;
  }
  assert.equal(state.lastProof.passed,!fail);assert.equal(index,type==='mastery'?20:10);
 }
 assert.equal(state.progress.F4.masteredAt,'2026-12-06');
 assert.equal(state.progress.F4.proofHistory.length,5);
 assert.equal(state.daily.count,10);
 assert.equal(used.size,120);
});

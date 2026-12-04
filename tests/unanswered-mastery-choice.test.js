import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {registerPacks} from '../src/content/registry.js';
import {freshState,ensureDay,startProof,prepareQuestion,submit,dailyProofOffer,canChooseUnansweredMastery,releaseUnansweredMastery,releaseExtraPractice} from '../src/engine/learner.js';
import {createRepository} from '../src/engine/persistence.js';
import {coursePage,topicPage,testTiming} from '../src/ui/course-overview.js';
const content=registerPacks([JSON.parse(readFileSync(new URL('../src/content/foundation-a1.json',import.meta.url)))]);
const date='2026-12-04',now=new Date(date+'T12:00:00Z');
function selected(type='mastery',{display=true}={}){
 const s=freshState(content,now);
 for(const id of ['F1','F2','F3'])Object.assign(s.progress[id],{status:'mastered',masteredAt:'2026-11-12',nextMaintenance:'2099-01-01'});
 Object.assign(s.progress.F4,{status:'proof-ready',taught:true,lessonAcknowledged:true,practiceAttempts:258,proofHistory:[{type:'mastery',passed:false,studyDate:'2026-12-03'}]});
 if(type==='retention')Object.assign(s.progress.F4,{status:'retention-wait',retentionDue:date});
 startProof(s,content,'F4',type,now);if(display)prepareQuestion(s,content,now);
 return s;
}

test('an unanswered mastery returns direct Test/Practise choices on Course and topic detail',()=>{
 const s=selected(),before=JSON.stringify(s),offer=dailyProofOffer(s,content,now);
 assert.equal(offer.canStartToday,true);assert.equal(offer.resume,true);
 for(const html of [coursePage(s,content,{today:date,offer}),topicPage(s,content,'F4',{today:date,offer})]){
  assert.match(html,/aria-label="Continue mastery test" data-course-test="F4">Mastery Test/);assert.match(html,/data-course-practice="F4">Practice/);
 }
 assert.equal(testTiming(s,content,'F4',date,offer).mastery.when,'Available today');
 assert.equal(JSON.stringify(s),before);
});

test('switching to practice preserves exposures, reports, progress and zero daily answers',()=>{
 const s=selected(),exposures=JSON.stringify(s.exposures),progress=JSON.stringify(s.progress),first=s.pending;
 releaseUnansweredMastery(s);
 assert.equal(s.proof,null);assert.equal(s.pending,null);assert.equal(s.daily.count,0);
 assert.equal(s.attempts.length,0);assert.equal(JSON.stringify(s.progress),progress);assert.equal(JSON.stringify(s.exposures),exposures);
 assert.ok(s.exposures.some(e=>e.questionId===first.id));
 const practice=prepareQuestion(s,content,now);assert.ok(['practice','maintenance'].includes(practice.phase));
 assert.equal(s.daily.count,0);
 submit(s,content,practice.id,practice.answer,now);assert.equal(s.daily.count,1);
 assert.equal(dailyProofOffer(s,content,now).canStartToday,false,'practice still consumes the normal test allowance');
});

test('save/reopen keeps the choice and continuing reuses the exact question and proof',()=>{
 const s=selected(),saved=new Map(),storage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
 const repo=createRepository(storage,content,{key:'unanswered-mastery',now:()=>now});repo.save(s);
 const resumed=repo.load(),before=JSON.stringify(resumed.proof),id=resumed.pending.id;
 assert.equal(dailyProofOffer(resumed,content,now).resume,true);
 assert.equal(prepareQuestion(resumed,content,now).id,id);assert.equal(JSON.stringify(resumed.proof),before);
 assert.equal(resumed.daily.count,0);
});

test('the first submitted answer locks the test even when wrong',()=>{
 for(const answer of ['correct','wrong']){
  const s=selected();submit(s,content,s.pending.id,answer==='correct'?s.pending.answer:'definitely wrong',now);
  assert.equal(canChooseUnansweredMastery(s),false);
  assert.equal(dailyProofOffer(s,content,now).canStartToday,false);
  const before=JSON.stringify(s);assert.throws(()=>releaseUnansweredMastery(s),/Continue the test/);assert.equal(JSON.stringify(s),before);
 }
});

test('retention and inconsistent or already-scored mastery records cannot be discarded',()=>{
 const variants=[selected('retention'),selected(),selected(),selected(),selected()];
 variants[1].proof.index=1;variants[2].proof.attemptIds.push('recorded');
 variants[3].attempts.push({id:'remote-answer',questionId:variants[3].proof.questions[0].id});
 variants[4].pending={id:'other-question',phase:'practice'};
 for(const s of variants){const before=JSON.stringify(s);assert.equal(canChooseUnansweredMastery(s),false);assert.throws(()=>releaseUnansweredMastery(s));assert.equal(JSON.stringify(s),before);}
});

test('selected but not yet displayed mastery can still be released without exposure',()=>{
 const s=selected('mastery',{display:false});assert.equal(s.exposures.length,0);
 assert.equal(canChooseUnansweredMastery(s),true);releaseUnansweredMastery(s);assert.equal(s.proof,null);
});

const app=readFileSync(new URL('../src/ui/app.js',import.meta.url),'utf8');
function route(s){
 const calls=[];
 const context={state:s,content,now:()=>now,ensureDay,dailyProofOffer,canChooseUnansweredMastery,releaseUnansweredMastery,releaseExtraPractice,
  skipProofGate:false,transaction:async fn=>fn(s),renderProofGate:o=>calls.push(['choice',o.resume]),
  openQuestion:async()=>{calls.push(['question']);return prepareQuestion(s,content,now);},
  proofPreparation:()=>assert.fail('An existing unanswered test must not be regenerated'),render:()=>{},notify:()=>{},el:{}};
 vm.createContext(context);vm.runInContext(app.slice(app.indexOf('async function beginDaily('),app.indexOf('function bindCourseTestActions(')),context);
 return {context,calls};
}

test('Learning entry offers the choice, Test continues, and Practice clears only an unanswered proof',async()=>{
 const s=selected(),f=route(s),proof=s.proof.id,question=s.pending.id;
 await f.context.beginDaily();assert.deepEqual(f.calls,[['choice',true]]);assert.equal(s.daily.count,0);
 await f.context.beginCourseTest('F4');assert.equal(s.proof.id,proof);assert.equal(s.pending.id,question);
 await f.context.beginDaily({skipGate:true});assert.equal(s.proof,null);assert.notEqual(s.pending.phase,'mastery');assert.equal(s.daily.count,0);
});

test('a scored answer arriving before a practice click preserves the active test',async()=>{
 const s=selected(),f=route(s);submit(s,content,s.pending.id,s.pending.answer,now);
 const proof=s.proof.id;await f.context.beginDaily({skipGate:true});
 assert.equal(s.proof.id,proof);assert.equal(s.proof.index,1);assert.equal(s.pending.phase,'mastery');assert.equal(s.daily.count,1);
});

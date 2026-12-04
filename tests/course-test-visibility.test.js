import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {registerPacks} from '../src/content/registry.js';
import {freshState,dailyProofOffer,ensureDay,startProof,releaseUnscoredPractice,prepareQuestion,submit} from '../src/engine/learner.js';
import {coursePage,topicPage,courseTestStatus} from '../src/ui/course-overview.js';
import {normalize} from '../src/engine/util.js';
import {seedCompletedPractice} from './helpers/practice-evidence.js';

const content=registerPacks([JSON.parse(readFileSync(new URL('../src/content/foundation-a1.json',import.meta.url)))]);
const today='2026-12-02',now=new Date(today+'T12:00:00Z');
const app=readFileSync(new URL('../src/ui/app.js',import.meta.url),'utf8');
function ready(){
 const state=freshState(content,now);
 for(const id of ['F1','F2','F3'])Object.assign(state.progress[id],{status:'mastered',masteredAt:'2026-11-12',nextMaintenance:'2099-01-01'});
 Object.assign(state.progress.F4,{status:'proof-ready',taught:true,lessonAcknowledged:true,practiceAttempts:40,proofHistory:[{type:'mastery',passed:false,studyDate:'2026-12-01'}]});
 return state;
}
const offer=s=>dailyProofOffer(s,content,now);
const status=s=>courseTestStatus(s,content,'F4',today,offer(s));

test('ready mastery retake has a compact status and direct Test/Practise actions on path and topic',()=>{
 const state=ready(),before=JSON.stringify(state);
 assert.equal(status(state).label,'Mastery retake ready');
 for(const html of [coursePage(state,content,{today,offer:offer(state)}),topicPage(state,content,'F4',{today,offer:offer(state)})]){
  assert.match(html,/Mastery retake ready<\/strong><span>20 questions/);
  assert.match(html,/data-course-test="F4">Start mastery retake/);
  assert.match(html,/data-course-practice="F4"/);
  assert.match(html,/Practice first means testing tomorrow/);
  assert.match(html,/<details><summary>Test details/);
  assert.doesNotMatch(html,/Choose test or practice|<details open/);
 }
 assert.equal(JSON.stringify(state),before,'rendering is read-only');
});

test('first mastery retains its own label and readiness gate',()=>{
 const state=ready();state.progress.F4.proofHistory=[];
 assert.equal(offer(state).canStartToday,false);
 assert.equal(status(state).label,'Preparing for mastery');
 seedCompletedPractice(state,content,'F4');
 assert.equal(offer(state).canStartToday,true);
 assert.equal(status(state).label,'Mastery test ready');
 assert.match(coursePage(state,content,{today,offer:offer(state)}),/>Start mastery test</);
});

test('retention date stays visible while the learner practises the next topic',()=>{
 const state=ready();Object.assign(state.progress.F4,{status:'retention-wait',retentionDue:'2026-12-05',proofHistory:[{type:'mastery',passed:true,studyDate:today}]});
 const html=coursePage(state,content,{today,offer:offer(state)});
 assert.equal(status(state).label,'Retention test');assert.equal(status(state).meta,'Sat 5 Dec');
 assert.match(html,/F4 test status/);assert.match(html,/Sat 5 Dec/);
 assert.match(html,/data-course-start="F5"/);
 assert.doesNotMatch(html,/data-course-test=/);
});

test('due retention with ten daily questions left stays directly available',()=>{
 const state=ready();Object.assign(state.progress.F4,{status:'retention-wait',retentionDue:today});state.daily.count=10;
 assert.equal(status(state).label,'Retention test due today');
 const html=coursePage(state,content,{today,offer:offer(state)});
 assert.match(html,/10 questions/);assert.match(html,/>Start retention test</);
 assert.match(html,/Keep 10 daily questions for the test \(10 left\)/);
 state.daily.count=11;
 assert.equal(status(state).meta,'Tomorrow, before practice');
 assert.doesNotMatch(coursePage(state,content,{today,offer:offer(state)}),/data-course-test=/);
});

test('answered practice postpones mastery while an unanswered question does not',()=>{
 const state=ready();state.pending={id:'unanswered',phase:'practice',concept:'F4'};
 assert.equal(status(state).label,'Mastery retake ready');
 state.daily.count=1;
 assert.equal(status(state).meta,'Tomorrow, before practice');
 state.daily.count=20;
 const html=coursePage(state,content,{today,offer:offer(state)});
 assert.match(html,/Tomorrow, before practice/);assert.match(html,/Learning complete for today/);
 assert.doesNotMatch(html,/data-course-test=|data-course-practice=|data-course-start=/);
});

test('a fresh study day restores the offer without replenishing today',()=>{
 const state=ready();state.daily={date:'2026-12-01',count:20};
 assert.equal(status(state).label,'Mastery retake ready');
 assert.deepEqual(state.daily,{date:'2026-12-01',count:20});
});

test('exhausted proof content shows an unavailable state rather than promising tomorrow',()=>{
 const state=ready();state.daily.count=20;
 state.exposures=content.sentences.filter(x=>x.concept==='F4'&&x.pool==='proof').map(x=>({nl:normalize(x.nl)}));
 assert.equal(status(state).label,'Test temporarily unavailable');
 assert.equal(status(state).meta,'Mastery retake');
 assert.doesNotMatch(status(state).meta,/Tomorrow/);
});

test('an active proof shows resume and no practice choice',()=>{
 const state=ready();startProof(state,content,'F4','mastery',now);
 const q=prepareQuestion(state,content,now);submit(state,content,q.id,q.answer,now);
 assert.equal(status(state).label,'Mastery retake in progress');
 const html=coursePage(state,content,{today,offer:offer(state)});
 assert.match(html,/>Resume test</);assert.doesNotMatch(html,/data-course-test=|data-course-practice=/);
});

function routing(state,{fail=false}={}){
 const calls=[],messages=[],controls={test:{dataset:{courseTest:'F4'},textContent:'Start mastery retake'},practice:{}};
 const context={state,content,now:()=>now,ensureDay,dailyProofOffer,
  transaction:async fn=>{calls.push('save');return fn(state);},
  proofPreparation:async id=>{calls.push('prepare');if(fail)throw Error('Save failed');releaseUnscoredPractice(state);startProof(state,content,id,offer(state).type,now);},
  render:()=>calls.push('render'),notify:m=>messages.push(m),
  beginDaily:async options=>calls.push(options.skipGate?'practice':'gate'),
  el:{querySelectorAll:selector=>selector==='[data-course-test]'?[controls.test]:[controls.practice]}};
 vm.createContext(context);vm.runInContext(app.slice(app.indexOf('async function beginCourseTest('),app.indexOf('async function beginExtra(')),context);
 context.bindCourseTestActions();return {context,calls,messages,controls};
}

test('direct Test starts existing proof preparation without creating a scored practice answer',async()=>{
 const state=ready();state.pending={id:'unanswered',phase:'practice',concept:'F4'};
 const f=routing(state);await f.controls.test.onclick();
 assert.equal(state.proof.type,'mastery');assert.equal(state.proof.questions.length,20);
 assert.equal(state.daily.count,0);assert.equal(state.attempts.length,0);assert.equal(state.pending,null);
 assert.deepEqual(f.calls,['save','prepare']);
});

test('Test rechecks the shared daily allowance and reports stale eligibility',async()=>{
 const state=ready(),f=routing(state);state.daily.count=1;
 await f.controls.test.onclick();
 assert.equal(state.proof,null);assert.ok(!f.calls.includes('prepare'));
 assert.match(f.messages[0],/next study day/);
});

test('practice bypasses the redundant choice gate and test errors remain visible and retryable',async()=>{
 const state=ready(),f=routing(state,{fail:true});
 await f.controls.practice.onclick();assert.deepEqual(f.calls,['practice']);
 await f.controls.test.onclick();assert.deepEqual(f.messages,['Save failed']);
 assert.equal(f.controls.test.disabled,false);assert.equal(f.controls.test.textContent,'Start mastery retake');
 assert.equal(state.daily.count,0);assert.equal(state.proof,null);
});

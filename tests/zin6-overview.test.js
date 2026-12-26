import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freshState} from '../src/engine/learner.js';
import {homePage,testsPage} from '../src/ui/zin6-overview.js';

const today='2026-12-13';
const content={concepts:[{id:'F1',title:'Subject + verb',level:'Foundation',prerequisites:[],minPractice:40}],sentences:[]};
content.conceptById=Object.fromEntries(content.concepts.map(c=>[c.id,c]));
content.byId={};

test('Home starts the existing Learning flow and shows the daily allowance',()=>{
 const state=freshState(content,new Date(`${today}T12:00:00Z`));
 const html=homePage(state,content,{today});
 assert.match(html,/data-home-start>Start lesson/);
 assert.match(html,/0 of 20 answers/);
 assert.match(html,/data-home-tests>View Tests/);
 state.daily={date:today,count:20};
 const complete=homePage(state,content,{today});
 assert.match(complete,/Learning complete for today/);
 assert.doesNotMatch(complete,/data-home-start/);
});

test('a ready offer is presented as a choice, while Tests explains prerequisites without a start action',()=>{
 const state=freshState(content,new Date(`${today}T12:00:00Z`));
 const unavailable=testsPage(state,content,{today});
 assert.match(unavailable,/40 more practice answers/);
 assert.doesNotMatch(unavailable,/data-course-test=/);
 const offer={id:'F1',type:'mastery',needed:20,canStartToday:true};
 const ready=homePage(state,content,{today,offer});
 assert.match(ready,/Choose test or practice/);
 const testView=testsPage(state,content,{today,offer});
 assert.match(testView,/data-course-test="F1"/);
 assert.match(testView,/data-course-practice="F1"/);
 state.daily={date:today,count:1};
 assert.doesNotMatch(testsPage(state,content,{today,offer}),/data-course-test=/);
});

test('Home labels the existing resume action for saved mastery without displacing the unanswered choice or daily limit',()=>{
 const state=freshState(content,new Date(`${today}T12:00:00Z`));
 const questions=Array.from({length:20},(_,i)=>({id:`saved-${i}`}));
 state.proof={concept:'F1',type:'mastery',index:0,attemptIds:[],questions};
 const offer={id:'F1',type:'mastery',needed:20,canStartToday:true,resume:true};
 const unanswered=homePage(state,content,{today,offer});
 assert.match(unanswered,/Choose test or practice/);
 assert.doesNotMatch(unanswered,/Resume mastery test/);
 state.proof.index=1;
 state.proof.attemptIds.push('first-answer');
 state.daily.count=1;
 const before=structuredClone(state);
 const saved=homePage(state,content,{today});
 assert.match(saved,/<h3>Resume mastery test<\/h3>/);
 assert.match(saved,/data-home-start>Resume mastery test/);
 assert.match(saved,/F1 · Subject \+ verb\. Your test progress is saved\./);
 assert.deepEqual(state,before);
 state.daily.count=20;
 assert.match(homePage(state,content,{today}),/Learning complete for today/);
 assert.doesNotMatch(homePage(state,content,{today}),/data-home-start/);
});

test('due maintenance is discoverable, blocked during a proof, and respects the daily limit',()=>{
 const state=freshState(content,new Date(`${today}T12:00:00Z`));
 Object.assign(state.progress.F1,{status:'reinforcement',masteredAt:'2026-12-10',nextMaintenance:today,taught:true});
 const home=homePage(state,content,{today});
 assert.match(home,/Maintenance review ready/);
 const available=testsPage(state,content,{today});
 assert.match(available,/MAINTENANCE · F1/);
 assert.match(available,/data-course-review="F1" >Review/);
 state.proof={concept:'F1',type:'mastery',questions:[],index:0};
 assert.match(testsPage(state,content,{today}),/data-course-review="F1" disabled>Review/);
 state.proof=null;
 state.daily={date:today,count:20};
 assert.doesNotMatch(homePage(state,content,{today}),/Maintenance review ready/);
 assert.match(testsPage(state,content,{today}),/data-course-review="F1" disabled>Review/);
});

test('completed proof leads to a visible pass and score, with existing feedback available',()=>{
 const state=freshState(content,new Date(`${today}T12:00:00Z`));
 state.lastProof={concept:'F1',type:'mastery',passed:true,correct:19,total:20,directions:{'nl-en':{correct:10,total:10},'en-nl':{correct:9,total:10}}};
 const html=testsPage(state,content,{today});
 assert.match(html,/Mastery passed · 19\/20/);
 assert.match(html,/1 incorrect · 95% accuracy/);
 assert.match(html,/zin-result-teaser is-passed/);
 assert.match(html,/NL → EN 10\/10 · EN → NL 9\/10/);
 assert.match(html,/data-latest-result><summary>Feedback and next step/);
 const app=readFileSync(new URL('../src/ui/app.js',import.meta.url),'utf8');
 assert.match(app,/else if\(!state\.proof&&\['mastery','retention'\]\.includes\(q\.phase\)\)show\('tests'\)/);
 assert.ok(app.includes("el.querySelector('[data-latest-result]')?.insertAdjacentHTML('beforeend',proofReport());"));
 Object.assign(state.lastProof,{type:'retention',correct:9,total:10,passed:false,directions:{'nl-en':{correct:5,total:5},'en-nl':{correct:4,total:5}}});
 const failed=testsPage(state,content,{today});
 assert.match(failed,/Retention not yet passed · 9\/10/);
 assert.match(failed,/1 incorrect · 90% accuracy/);
 Object.assign(state.lastProof,{correct:0,total:0});
 assert.doesNotMatch(testsPage(state,content,{today}),/% accuracy/);
});

for(const type of ['mastery','retention'])test(`Tests offers direct resume for an answered ${type} proof without a practice escape`,()=>{
 const state=freshState(content,new Date(`${today}T12:00:00Z`));
 Object.assign(state.progress.F1,{status:'proof-ready',taught:true,lessonAcknowledged:true,practiceAttempts:40});
 if(type==='retention')state.progress.F1.retentionDue=today;
 state.proof={concept:'F1',type,index:1,questions:[{sourceId:'saved-1'},{sourceId:'saved-2'}]};
 state.pending={id:'keep-this-question',sourceId:'saved-2',phase:type};state.daily.count=1;
 const before=JSON.stringify(state),offer={id:'F1',type,needed:type==='mastery'?20:10,canStartToday:false,reason:'Finish the test already in progress.'};
 const html=testsPage(state,content,{today,offer});
 assert.match(html,new RegExp(`data-tests-resume>Continue ${type} test`));
 assert.doesNotMatch(html,/data-course-practice/);assert.equal(JSON.stringify(state),before);
 state.daily.count=20;
 assert.match(testsPage(state,content,{today,offer}),/data-tests-resume disabled>Continue next study day/);
});

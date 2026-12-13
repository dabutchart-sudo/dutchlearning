import test from 'node:test';
import assert from 'node:assert/strict';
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

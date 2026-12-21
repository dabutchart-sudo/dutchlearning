// Offline scheduler probe only. Candidate metadata is inferred from an existing
// A1.22 verb model; no candidate is registered with the app or saved remotely.
import {readFileSync} from 'node:fs';
import {registerPacks} from '../src/content/registry.js';
import {a122PracticeCandidates} from '../src/content/a122-practice-candidates.js';
import {freshState,prepareQuestion,proofEligibility,submit,teachConcept} from '../src/engine/learner.js';
import {selectProof} from '../src/engine/scheduler.js';
import {tokens} from '../src/engine/util.js';

const original=registerPacks([JSON.parse(readFileSync(new URL('../src/content/foundation-a1.json',import.meta.url),'utf8'))]);
const models=original.sentences.filter(x=>x.concept==='A1.22'&&x.pool==='practice');
function proposed(row){
 const words=row.nl.split(/\s+/);
 const verbForm=words.find(word=>['draaien','draai','ligt','is','wacht','lopen'].includes(word));
 const verb=({draaien:'draaien',draai:'draaien',ligt:'liggen',is:'zijn',wacht:'wachten',lopen:'lopen'})[verbForm];
 const model=models.find(x=>x.verb===verb);
 if(!model)throw Error(`${row.id}: missing A1.22 verb model`);
 const index=words.indexOf(verbForm);
 return {...model,...row,verb,verbIndex:index,verbSlots:[index],subject:words.slice(0,index).join(' '),family:`A1.22:${verb}`};
}
const candidateRows=a122PracticeCandidates.map(proposed);
const content={...original,sentences:[...original.sentences,...candidateRows],byId:{...original.byId,...Object.fromEntries(candidateRows.map(x=>[x.id,x]))}};
function run(c,{errorEvery=0}={}){
 const day=new Date('2026-12-01T12:00:00Z'),state=freshState(c,day);
 for(const item of c.concepts){
  if(item.id==='A1.22')break;
  Object.assign(state.progress[item.id],{masteredAt:'2026-11-30',status:'mastered',nextMaintenance:'2099-01-01'});
  // Optimistic upper bound: every earlier registered practice row was completed.
  for(const row of c.sentences.filter(x=>x.concept===item.id&&x.pool==='practice'))
   state.attempts.push({id:`prior-${row.id}`,date:'2026-11-30',sourceId:row.id,phase:'practice',correctSentence:row.nl});
 }
 teachConcept(state,'A1.22',c);
 const selected=[];
 for(let i=0;i<40;i++){
  const now=new Date(i<20?'2026-12-01T12:00:00Z':'2026-12-02T12:00:00Z');
  const question=prepareQuestion(state,c,now,false,false);
  if(question.phase!=='practice')throw Error(`Unexpected ${question.phase||'teaching'} selection at ${i}`);
  selected.push(question.sourceId);
  submit(state,c,question.id,errorEvery&&(i+1)%errorEvery===0?'__incorrect__':question.answer,now);
 }
 const practised=new Set(state.attempts.flatMap(a=>tokens(a.correctSentence)));
 const proof=c.sentences.filter(x=>x.concept==='A1.22'&&x.pool==='proof');
 const unintroduced=proof.filter(x=>tokens(x.nl).some(word=>!practised.has(word)));
 const reserved=selectProof(state,c,'A1.22',30);
 const hasUnpractised=row=>tokens(row.nl).some(word=>!practised.has(word));
 return {practiceAttempts:state.progress['A1.22'].practiceAttempts,correctAttempts:state.attempts.filter(a=>a.concept==='A1.22'&&a.grammar===true).length,retryQueue:state.retries.length,uniquePracticeRows:new Set(selected).size,candidateSelections:selected.filter(id=>id.includes('-candidate-')).length,uniqueCandidates:new Set(selected.filter(id=>id.includes('-candidate-'))).size,unselectedCandidates:a122PracticeCandidates.filter(row=>!selected.includes(row.id)).map(row=>row.id),unintroducedProofRows:unintroduced.map(x=>x.id),unseenProofReserve:reserved.length,unpractisedInSelectedMastery:reserved.slice(0,20).filter(hasUnpractised).map(x=>x.id),nextDayMasteryBlocker:proofEligibility(state,c,'A1.22','mastery',new Date('2026-12-03T12:00:00Z'))};
}
console.log(JSON.stringify({method:'Offline 40-answer prepareQuestion/submit traces, assuming every earlier registered practice row completed. Provisional candidate grammar metadata is inferred from existing verb models. Every fifth wrong answer is synthetic, not a learner observation.',allCorrect:{baseline:run(original),proposed:run(content)},everyFifthWrong:{baseline:run(original,{errorEvery:5}),proposed:run(content,{errorEvery:5})}},null,2));

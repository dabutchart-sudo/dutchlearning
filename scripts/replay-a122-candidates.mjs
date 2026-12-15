// Offline scheduler probe only. Candidate metadata is inferred from an existing
// A1.22 verb model; no candidate is registered with the app or saved remotely.
import {readFileSync} from 'node:fs';
import {registerPacks} from '../src/content/registry.js';
import {a122PracticeCandidates} from '../src/content/a122-practice-candidates.js';
import {freshState} from '../src/engine/learner.js';
import {selectPractice,selectProof} from '../src/engine/scheduler.js';
import {normalize,tokens} from '../src/engine/util.js';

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
function run(c){
 const day=new Date('2026-12-01T12:00:00Z'),state=freshState(c,day);
 for(const item of c.concepts){
  if(item.id==='A1.22')break;
  Object.assign(state.progress[item.id],{masteredAt:'2026-11-30',status:'mastered',nextMaintenance:'2099-01-01'});
  // Optimistic upper bound: every earlier registered practice row was completed.
  for(const row of c.sentences.filter(x=>x.concept===item.id&&x.pool==='practice'))
   state.attempts.push({id:`prior-${row.id}`,date:'2026-11-30',sourceId:row.id,phase:'practice',correctSentence:row.nl});
 }
 Object.assign(state.progress['A1.22'],{taught:true,lessonAcknowledged:true,recognised:4,constructed:4});
 const selected=[];
 for(let i=0;i<40;i++){
  const date=i<20?'2026-12-01':'2026-12-02';
  if(i===20)state.daily={date,count:0};
  const {item,phase}=selectPractice(state,c,'A1.22',date,false,false);
  if(phase!=='practice')throw Error('Unexpected maintenance selection');
  selected.push(item.id);
  state.exposures.push({id:item.id,nl:normalize(item.nl),verb:item.verb,subject:item.subject,family:item.family,words:item.vocabulary.map(w=>w.id),reason:'question'});
  state.attempts.push({id:`synthetic-${i}`,date,sourceId:item.id,phase,correctSentence:item.nl});
  state.progress['A1.22'].practiceAttempts++;
  state.daily.count++;
 }
 const practised=new Set(state.attempts.flatMap(a=>tokens(a.correctSentence)));
 const proof=c.sentences.filter(x=>x.concept==='A1.22'&&x.pool==='proof');
 const unintroduced=proof.filter(x=>tokens(x.nl).some(word=>!practised.has(word)));
 const reserved=selectProof(state,c,'A1.22',30);
 return {uniquePracticeRows:new Set(selected).size,candidateAnswers:selected.filter(id=>id.includes('-candidate-')).length,uniqueCandidates:new Set(selected.filter(id=>id.includes('-candidate-'))).size,unselectedCandidates:a122PracticeCandidates.filter(row=>!selected.includes(row.id)).map(row=>row.id),unintroducedProofRows:unintroduced.map(x=>x.id),unseenProofReserve:reserved.length};
}
console.log(JSON.stringify({method:'One deterministic, synthetic 40-answer scheduler trace, assuming all earlier registered practice sentences were completed. Candidate grammar metadata is inferred from existing verb models; actual learner histories, answer outcomes, and retries are not simulated.',baseline:run(original),proposed:run(content)},null,2));

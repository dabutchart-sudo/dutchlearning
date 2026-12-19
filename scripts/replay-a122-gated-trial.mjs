// Experimental offline trial. Copy the source to a temporary directory and
// extend only the copied A1.22 vocabulary rule. Never alters the live app.
import {cpSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {a122PracticeCandidates} from '../src/content/a122-practice-candidates.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const temporary=mkdtempSync(join(tmpdir(),'zin-a122-gated-'));
try{
 cpSync(join(root,'src'),join(temporary,'src'),{recursive:true});
 writeFileSync(join(temporary,'package.json'),'{"type":"module"}\n');
 const filename=join(temporary,'src/engine/proof-vocabulary.js');
 const original=readFileSync(filename,'utf8');
 const marker='(?:[7-9]|1\\d|2[01])';
 if(original.split(marker).length!==2)throw Error('Personal vocabulary rule changed; stop the trial and inspect it.');
 writeFileSync(filename,original.replace(marker,'(?:[7-9]|1\\d|2[012])'));
 const entry=path=>import(pathToFileURL(join(temporary,'src',path)).href);
 const [{registerPacks},{freshState,prepareQuestion,proofEligibility,submit,teachConcept},{proofVocabularyNeed},{selectProof},{tokens}]=await Promise.all([
  entry('content/registry.js'),entry('engine/learner.js'),entry('engine/proof-vocabulary.js'),entry('engine/scheduler.js'),entry('engine/util.js')
 ]);
 const pack=JSON.parse(readFileSync(join(temporary,'src/content/foundation-a1.json'),'utf8'));
 const base=registerPacks([pack]),models=base.sentences.filter(x=>x.concept==='A1.22'&&x.pool==='practice');
 const aliases={draaien:'draaien',draai:'draaien',ligt:'liggen',is:'zijn',wacht:'wachten',lopen:'lopen'};
 const candidates=a122PracticeCandidates.map(row=>{
  const words=row.nl.split(/\s+/),form=words.find(word=>aliases[word]),verb=aliases[form],model=models.find(x=>x.verb===verb);
  if(!model)throw Error(`${row.id}: missing verb metadata`);
  const index=words.indexOf(form);
  return {...model,...row,verb,verbIndex:index,verbSlots:[index],subject:words.slice(0,index).join(' '),family:`A1.22:${verb}`};
 });
 const content={...base,sentences:[...base.sentences,...candidates],byId:{...base.byId,...Object.fromEntries(candidates.map(row=>[row.id,row]))}};
 function replay(errorEvery,{priorEvery=1}={}){
  const state=freshState(content,new Date('2026-12-01T12:00:00Z'));
  for(const concept of content.concepts){
   if(concept.id==='A1.22')break;
   Object.assign(state.progress[concept.id],{masteredAt:'2026-11-30',status:'mastered',nextMaintenance:'2099-01-01'});
   for(const [index,row] of content.sentences.filter(x=>x.concept===concept.id&&x.pool==='practice').entries()){
    if(index%priorEvery!==0)continue;
    state.attempts.push({id:`prior-${row.id}`,date:'2026-11-30',sourceId:row.id,phase:'practice',correctSentence:row.nl});
   }
  }
  teachConcept(state,'A1.22',content);
  const selected=[];
  for(let i=0;i<40;i++){
   const now=new Date(i<20?'2026-12-01T12:00:00Z':'2026-12-02T12:00:00Z');
   const question=prepareQuestion(state,content,now,false,false);
   if(question.phase!=='practice')throw Error(`Unexpected ${question.phase||'teaching'} at ${i}`);
   selected.push(question.sourceId);
   submit(state,content,question.id,errorEvery&&(i+1)%errorEvery===0?'__incorrect__':question.answer,now);
  }
  const practised=new Set(state.attempts.flatMap(a=>tokens(a.correctSentence||'')));
  const need=proofVocabularyNeed(state,content,'A1.22','mastery');
  const reason=proofEligibility(state,content,'A1.22','mastery',new Date('2026-12-03T12:00:00Z'));
  const picked=reason?[]:selectProof(state,content,'A1.22',20);
  return {candidateSelections:selected.filter(id=>id.includes('-candidate-')).length,uniqueCandidates:new Set(selected.filter(id=>id.includes('-candidate-'))).size,unselectedCandidates:a122PracticeCandidates.filter(row=>!selected.includes(row.id)).map(row=>row.id),proofVocabulary:need,nextDayMasteryBlocker:reason,unpractisedInSelectedMastery:picked.filter(row=>tokens(row.nl).some(word=>!practised.has(word))).map(row=>row.id)};
 }
 console.log(JSON.stringify({method:'Temporary copy of the actual engine with A1.22 added to the existing personal-vocabulary gate and practice priority. Earlier registered practice assumed complete unless stated; candidate metadata provisional. Sparse prior histories are synthetic safety cases, not real learners. No app/DB write.',allCorrect:replay(0),everyFifthWrong:replay(5),everySecondEarlierRowOnly:replay(0,{priorEvery:2}),firstEarlierRowOnly:replay(0,{priorEvery:1000000})},null,2));
}finally{rmSync(temporary,{recursive:true,force:true});}

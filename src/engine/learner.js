import {uid,dayKey,addDays,normalize} from './util.js';
import {selectPractice,selectProof,selectExtraPractice,availableProofCount,grammarReviewBudget} from './scheduler.js';
import {makeExercise} from './exercises.js';
import {recallEvidence,recordRecall} from './word-recall.js';
import {assess} from './scoring.js';
import {proofVocabularyNeed} from './proof-vocabulary.js';
import {firstMasteryReadinessNeed} from './mastery-readiness.js';
import {recoveryTargets} from './mastery-recovery.js';
export const DAY_SIZE=20;
export const EXTRA_PRACTICE_SIZE=5;
export function blankProgress(){return {status:'learning',taught:false,lessonAcknowledged:false,practiceAttempts:0,recognised:0,constructed:0,independent:0,weakness:0,remedial:0,masteredAt:null,retentionDue:null,nextMaintenance:null,reviewStep:0,proofHistory:[]};}
export function freshState(content,now=new Date()){return {schemaVersion:5,revision:0,learnerId:uid(),deviceId:uid(),createdAt:now.toISOString(),progress:Object.fromEntries(content.concepts.map(c=>[c.id,blankProgress()])),attempts:[],exposures:[],words:{},wordStruggles:{},retries:[],daily:{date:dayKey(now),count:0},pending:null,proof:null,lastProof:null,extra:null,settings:{listening:true,speaking:false,dailyListenSpeakBeats:true},migration:null};}
export function ensureDay(s,now=new Date()){const date=dayKey(now);if(date>s.daily.date){s.daily={date,count:0};if(s.pending?.phase==='extra')s.pending=null;s.extra=null;}return s.daily;}
export function phase(p,date){
 if(p.masteredAt&&p.status!=='reinforcement')return 'mastered';
 if(p.retentionDue)return date>=p.retentionDue?'retention-ready':'retention-wait';
 const latest=p.proofHistory?.at(-1);
 if(latest?.type==='mastery'&&!latest.passed){
  const failedOn=latest.studyDate||latest.completedAt?.slice(0,10);
  if(failedOn&&date>failedOn)return 'proof-ready';
 }
 return p.status;
}
export function unlocked(c,s,content){
 if(!c.prerequisites.every(id=>!!(s.progress[id]?.masteredAt||s.progress[id]?.retentionDue)))return false;
 if(c.checkpoint){
  const earlier=(content?.concepts||[]).filter(other=>other.id!==c.id&&!other.requiresA1Checkpoint);
  if(!earlier.length||!earlier.every(other=>!!s.progress[other.id]?.masteredAt))return false;
 }
 if(c.requiresA1Checkpoint&&!s.progress?.['A1.26']?.masteredAt)return false;
 return true;
}
export function masteryPrerequisiteNeed(s,c,id){
 const waiting=c.conceptById[id]?.prerequisites.find(previous=>!s.progress[previous]?.masteredAt);
 return waiting?`Pass ${waiting}'s delayed retention test before taking this mastery test.`:null;
}
export function activeConcept(s,c,date=s.daily?.date||dayKey()){
 const available=c.concepts.filter(x=>unlocked(x,s,c)&&!s.progress[x.id]?.masteredAt);
 return available.find(x=>phase(s.progress[x.id]||blankProgress(),date)==='retention-ready')?.id
  ||available.find(x=>phase(s.progress[x.id]||blankProgress(),date)!=='retention-wait')?.id
  ||available[0]?.id||c.concepts.at(-1).id;
}
export function teachConcept(s,id,content,{acknowledge=true}={}){const c=content.conceptById[id];if(!unlocked(c,s,content))throw Error('Finish the previous concept first');s.progress[id].taught=true;if(acknowledge){s.progress[id].lessonAcknowledged=true;if(c.checkpoint)s.progress[id].status='proof-ready';}const item=content.byId[c.exampleId];if(item)expose(s,item,'teaching');}
export function expose(s,item,reason){if(s.exposures.some(x=>x.nl===normalize(item.nl)))return;s.exposures.push({id:item.id,nl:normalize(item.nl),verb:item.verb,subject:item.subject,family:item.family,words:item.vocabulary.map(w=>w.id),reason});}
export function markWordsTaught(s,item,date){for(const w of item.vocabulary){s.words[w.id]??={weakness:0,attempts:0,spellingErrors:0,recallErrors:0};s.words[w.id].taughtAt=date;}}
export function prepareQuestion(s,c,now=new Date(),canListen=false,canSpeak=false){
 ensureDay(s,now);if(s.daily.count>=DAY_SIZE)return null;
 if(!s.proof){
  const current=activeConcept(s,c),progress=s.progress[current];
  // Older V5 builds could save both `taught` and a pending first question before the learner
  // explicitly acknowledged the guided lesson. Only truly untouched concepts need this migration gate.
  const noPracticeEvidence=(progress.practiceAttempts||0)===0&&(progress.recognised||0)===0&&(progress.constructed||0)===0&&(progress.independent||0)===0;
  if(!progress.lessonAcknowledged&&noPracticeEvidence){
   if(s.pending?.concept===current&&['practice','maintenance'].includes(s.pending.phase))s.pending=null;
   return {teachingConcept:current};
  }
 }
 if(s.pending?.phase==='extra')throw Error('Finish extra practice first, or leave it.');
 if(s.pending){
  if(s.pending.presentationVersion!==516&&['practice','maintenance'].includes(s.pending.phase)){
   const old=s.pending;s.pending={...makeExercise(c.byId[old.sourceId],old.kind,c,{phase:old.phase,direction:old.direction,seed:old.id}),id:old.id,assisted:old.assisted,retryId:old.retryId,reviewFollowUp:old.reviewFollowUp};
  }
  if(s.pending.presentationVersion!==516&&['mastery','retention'].includes(s.pending.phase)&&s.pending.kind==='typed'){
   const item=c.byId[s.pending.sourceId];s.pending={...s.pending,presentationVersion:516,prompt:item.englishPrompt||item.en,alternatives:item.alternatives||[]};
  }
  return s.pending;
 }
 let q,item,retryId;
 if(s.proof){q=s.proof.questions[s.proof.index];item=c.byId[q.sourceId];}
 else{
  const current=activeConcept(s,c);
  const selected=selectPractice(s,c,current,s.daily.date,canListen,canSpeak);item=selected.item;retryId=selected.retryId;
  // Vocabulary is intentionally not marked as taught here. The UI can surface unknown or
  // weak words in context before the scored question and records them only after acknowledgement.
  q=makeExercise(item,selected.kind,c,{phase:selected.phase});q.reviewFollowUp=!!selected.reviewFollowUp;
 }
 q.retryId=retryId||null;s.pending=q;expose(s,item,q.phase);
 // Repeated exposures also penalise recent use; the full exposure ledger protects proof novelty.
 s.exposures.push({id:item.id,nl:normalize(item.nl),verb:item.verb,subject:item.subject,family:item.family,words:item.vocabulary.map(w=>w.id),reason:'question',questionId:q.id});
 return q;
}
export function canChooseUnansweredMastery(s){
 const proof=s.proof;
 if(proof?.type!=='mastery'||proof.index!==0||!Array.isArray(proof.attemptIds)||proof.attemptIds.length||!Array.isArray(proof.questions)||proof.questions.length!==20)return false;
 if(proof.questions.some(q=>!q||typeof q.id!=='string'||!q.id))return false;
 const ids=new Set(proof.questions.map(q=>q.id));
 if(ids.size!==20||ids.has(undefined)||ids.has(null))return false;
 if((s.attempts||[]).some(a=>ids.has(a.questionId)))return false;
 return !s.pending||s.pending.phase==='mastery'&&s.pending.id===proof.questions[0].id;
}
export function releaseUnansweredMastery(s){
 if(!canChooseUnansweredMastery(s))throw Error('Continue the test already in progress. Practice is only available before the first mastery answer.');
 s.pending=null;s.proof=null;
 // Keep every exposure, answer and report. Seeing a question is still exposure.
}
export function dailyProofOffer(s,c,now=new Date()){
 const id=activeConcept(s,c,dayKey(now));
 const date=dayKey(now);
 const status=phase(s.progress[id],date);
 if(status!=='proof-ready'&&status!=='retention-ready')return null;
 const type=status==='proof-ready'?'mastery':'retention';
 const needed=type==='mastery'?20:10;
 const count=date>s.daily.date?0:s.daily.count;
 const remaining=Math.max(0,DAY_SIZE-count);
 if(s.proof){
  if(type==='mastery'&&canChooseUnansweredMastery(s)&&s.proof.concept===id&&remaining>=needed)return {id,type,needed,remaining,canStartToday:true,resume:true,reason:null};
  return {id,type,needed,remaining,canStartToday:false,reason:'Finish the test already in progress.'};
 }
 const prerequisite=type==='mastery'?masteryPrerequisiteNeed(s,c,id):null;
 if(prerequisite)return {id,type,needed,remaining,canStartToday:false,reason:prerequisite};
 const practice=type==='mastery'?masteryPracticeNeed(s,c,id):null;
 if(practice)return {id,type,needed,remaining,canStartToday:false,reason:practice};
 const writing=type==='mastery'&&!c.conceptById[id]?.checkpoint?firstMasteryReadinessNeed(s,id,now):null;
 if(writing)return {id,type,needed,remaining,canStartToday:false,reason:writing};
 if(remaining<needed)return {id,type,needed,remaining,canStartToday:false,reason:`This test needs ${needed} of your daily 20 questions. Start it on your next study day.`};
 const vocabulary=proofVocabularyNeed(s,c,id,type);
 if(vocabulary?.missing)return {id,type,needed,remaining,canStartToday:false,reason:vocabulary.potential<vocabulary.required
  ?'More fresh test sentences are needed for this topic before another test. Practice is still available, but it cannot restore used test questions.'
  :`Practise more of this topic’s vocabulary before the test. ${vocabulary.available} of ${vocabulary.required} fresh test sentences currently use words you have practised.`};
 if(availableProofCount(s,c,id)<needed)return {id,type,needed,remaining,canStartToday:false,reason:'More fresh test sentences are needed for this topic before another test. Practice is still available, but it cannot restore used test questions.'};
 return {id,type,needed,remaining,canStartToday:true,reason:null};
}
export function maintenanceReviewEligibility(s,c,id,now=new Date()){
 const date=dayKey(now),p=s.progress[id];
 if(!p?.masteredAt||p.status!=='reinforcement')return 'This topic does not need a maintenance review.';
 if(s.proof)return 'Finish your test first.';
 if((date>s.daily.date?0:s.daily.count)>=DAY_SIZE)return 'Today’s 20 are complete. Review tomorrow.';
 if(dailyProofOffer(s,c,now)?.canStartToday)return 'Take your ready test first.';
 if(s.pending&&(s.pending.concept!==id||s.pending.phase!=='maintenance'||s.pending.reviewFollowUp))return 'Finish your current question first.';
 if(s.extra)return 'Finish or leave extra practice first.';
 if(p.nextMaintenance&&p.nextMaintenance>date)return 'Review available on your next scheduled study day.';
 const today=s.attempts.filter(a=>a.date===date&&a.phase==='maintenance');
 if(today.some(a=>a.concept===id&&!a.reviewFollowUp))return 'Review again on your next scheduled study day.';
 if(today.length>=grammarReviewBudget(s,c,date))return 'Today’s review allowance is used. Review on your next study day.';
 return null;
}
export function prepareMaintenanceReview(s,c,id,now=new Date()){
 ensureDay(s,now);
 const reason=maintenanceReviewEligibility(s,c,id,now);if(reason)throw Error(reason);
 if(s.pending)return s.pending;
 const selected=selectPractice(s,c,id,s.daily.date,false,false,id),item=selected.item;
 const q=makeExercise(item,'typed',c,{phase:'maintenance'});
 q.reviewFollowUp=false;q.retryId=null;s.pending=q;expose(s,item,q.phase);
 s.exposures.push({id:item.id,nl:normalize(item.nl),verb:item.verb,subject:item.subject,family:item.family,words:item.vocabulary.map(w=>w.id),reason:'question',questionId:q.id});
 return q;
}
export function extraPracticeEligibility(s,id){
 if(!s.progress[id]?.masteredAt)return 'Extra practice is for topics you have already retained.';
 if(s.proof)return 'Finish the test already in progress.';
 if(s.pending&&s.pending.phase!=='extra')return 'Finish the current question first.';
 return null;
}
export function startExtraPractice(s,id,now=new Date()){
 ensureDay(s,now);
 const reason=extraPracticeEligibility(s,id);if(reason)throw Error(reason);
 if(s.pending?.phase==='extra')s.pending=null;
 s.extra={concept:id,remaining:EXTRA_PRACTICE_SIZE,date:dayKey(now)};
 s.revision++;
 return s.extra;
}
export function releaseExtraPractice(s){
 if(s.pending?.phase==='extra')s.pending=null;
 if(s.extra){s.extra=null;s.revision++;}
 return s;
}
export function prepareExtraQuestion(s,c,now=new Date(),canListen=false,canSpeak=false){
 ensureDay(s,now);
 if(!s.extra||s.extra.remaining<=0)return null;
 const reason=extraPracticeEligibility(s,s.extra.concept);if(reason)throw Error(reason);
 if(s.pending?.phase==='extra')return s.pending;
 const selected=selectExtraPractice(s,c,s.extra.concept,canListen,canSpeak);
 const q=makeExercise(selected.item,selected.kind,c,{phase:'extra'});
 s.pending=q;expose(s,selected.item,'extra');
 s.exposures.push({id:selected.item.id,nl:normalize(selected.item.nl),verb:selected.item.verb,subject:selected.item.subject,family:selected.item.family,words:selected.item.vocabulary.map(w=>w.id),reason:'extra',questionId:q.id});
 return q;
}
export function releaseUnscoredPractice(s){
 if(s.pending&&!s.proof&&['practice','maintenance','extra'].includes(s.pending.phase)){s.pending=null;s.revision++;}
 return s;
}
export function masteryPracticeNeed(s,c,id){
 if(c.conceptById[id]?.checkpoint)return null;
 const progress=s.progress[id];
 // A recorded mastery attempt has already crossed the initial practice gate.
 // Preserve next-day retakes for older histories without rewriting their counts.
 if(progress?.proofHistory?.some(report=>report.type==='mastery'))return null;
 const required=Math.max(1,Number(c.conceptById[id]?.minPractice)||40);
 const answered=Math.max(0,Number(progress?.practiceAttempts)||0);
 const remaining=Math.max(0,required-answered);
 return remaining?`${remaining} more ${remaining===1?'practice answer is':'practice answers are'} needed before the first mastery test (${answered} of ${required} recorded).`:null;
}
export function proofEligibility(s,c,id,type,now=new Date()){
 const p=s.progress[id],date=dayKey(now),status=phase(p,date),n=type==='mastery'?20:10;
 const count=date>s.daily.date?0:s.daily.count;
 if(s.proof)return 'Finish the test already in progress.';
 if(s.pending)return 'Finish the current question first.';
 if(type==='mastery'&&status!=='proof-ready'||type==='retention'&&status!=='retention-ready')return 'This test is not ready yet.';
 if(type==='mastery'){
  const prerequisite=masteryPrerequisiteNeed(s,c,id);
  if(prerequisite)return prerequisite;
  const practice=masteryPracticeNeed(s,c,id);
  if(practice)return practice;
  const writing=c.conceptById[id]?.checkpoint?null:firstMasteryReadinessNeed(s,id,now);
  if(writing)return writing;
 }
 if(DAY_SIZE-count<n)return `This test needs ${n} of your daily 20 questions. Start it on your next study day.`;
 const vocabulary=proofVocabularyNeed(s,c,id,type);
 if(vocabulary?.missing)return vocabulary.potential<vocabulary.required
  ?'More fresh test sentences are needed for this topic before another test. Practice cannot restore used test questions.'
  :`Practise more of this topic’s vocabulary first (${vocabulary.available} of ${vocabulary.required} suitable fresh test sentences).`;
 if(availableProofCount(s,c,id)<n)return 'More fresh test sentences are needed for this topic before another test. Practice cannot restore used test questions.';
 return null;
}
export function startProof(s,c,id,type,now=new Date()){
 ensureDay(s,now);const reason=proofEligibility(s,c,id,type,now);if(reason)throw Error(reason);
 const n=type==='mastery'?20:10;const items=selectProof(s,c,id,n);
 const questions=items.map((item,i)=>makeExercise(item,i%2===0?'choice':'typed',c,{phase:type,direction:i%2===0?'nl-en':'en-nl'}));
 s.proof={id:uid(),concept:id,type,startedAt:now.toISOString(),index:0,questions,attemptIds:[]};return s.proof;
}
function finishProof(s,now){
 const proof=s.proof,p=s.progress[proof.concept],n=proof.type==='mastery'?10:5;
 const attempts=s.attempts.filter(x=>proof.attemptIds.includes(x.id));
 const directions=Object.fromEntries(['nl-en','en-nl'].map(d=>{const a=attempts.filter(x=>x.direction===d);return [d,{correct:a.filter(x=>x.grammar===true&&!x.assisted).length,total:a.length}]}));
 const correct=Object.values(directions).reduce((total,x)=>total+x.correct,0);
 const complete=Object.values(directions).every(x=>x.total===n);
 const passed=proof.type==='mastery'?complete&&correct>=19&&Object.values(directions).every(x=>x.correct>=9):complete&&Object.values(directions).every(x=>x.correct===n);
 const missed=attempts.filter(x=>x.grammar!==true||x.assisted);
 const report={id:proof.id,type:proof.type,concept:proof.concept,completedAt:now.toISOString(),studyDate:dayKey(now),directions,correct,total:attempts.length,required:proof.type==='mastery'?19:10,passed};p.proofHistory.push(report);s.lastProof=report;
 if(proof.type==='mastery')s.retries=s.retries.filter(retry=>retry.reason!=='mastery-recovery'||retry.concept!==proof.concept);
 if(passed&&proof.type==='mastery'){
  p.status='retention-wait';p.retentionDue=addDays(dayKey(now),3);
  for(const attempt of missed)s.retries.push({id:uid(),concept:proof.concept,verb:attempt.verb,sourceId:attempt.sourceId,after:s.attempts.length+2,date:dayKey(now),reason:'mastery-follow-up'});
 }
 else if(passed){p.status='mastered';p.masteredAt=dayKey(now);p.reviewStep=0;p.nextMaintenance=addDays(dayKey(now),3);p.retentionDue=null;p.weakness=0;}
 else{
  p.status='learning';p.retentionDue=null;p.remedial=proof.type==='mastery'?0:8;p.weakness=Math.max(p.weakness,4);
  if(proof.type==='mastery'){
   const recovery=recoveryTargets(missed).map(attempt=>({id:uid(),concept:proof.concept,verb:attempt.verb,sourceId:attempt.sourceId,direction:attempt.direction,errorType:attempt.errorType,after:s.attempts.length,date:dayKey(now),reason:'mastery-recovery'}));
   s.retries.unshift(...recovery);
  }
 }
 s.proof=null;
}
export function submit(s,c,questionId,raw,now=new Date()){
 ensureDay(s,now);
 const q=s.pending;if(!q||q.id!==questionId)throw Error('This question has already been answered or changed.');
 const extra=q.phase==='extra';
 if(!extra&&s.daily.count>=DAY_SIZE)throw Error('Today’s 20 questions are complete.');
 if(!String(raw).trim())throw Error('Enter or choose an answer first.');
 const item=c.byId[q.sourceId],p=s.progress[q.concept];
 const knownWords=new Set(c.sentences.flatMap(x=>normalize(x.nl).split(' ')));
 const a=assess(q,raw,{assisted:q.assisted,knownWords});
 const wordEvidence=recallEvidence(q,item,a);
 const rec={...a,wordEvidence,id:uid(),learnerId:s.learnerId,deviceId:s.deviceId,occurredAt:now.toISOString(),date:s.daily.date,questionId:q.id,sourceId:q.sourceId,concept:q.concept,phase:q.phase,kind:q.kind,direction:q.direction,reviewFollowUp:!!q.reviewFollowUp,prompt:q.prompt,answer:raw,expected:q.answer,correctSentence:item.nl,englishMeaning:item.en,verb:item.verb,words:item.vocabulary.map(w=>w.id)};
 s.attempts.push(rec);s.pending=null;
 if(extra){
  if(s.extra){s.extra.remaining=Math.max(0,s.extra.remaining-1);if(s.extra.remaining<=0)s.extra=null;}
  s.revision++;return rec;
 }
 recordRecall(s,q,wordEvidence);s.daily.count++;
 if(q.kind==='listening')s.daily.listeningBeat=true;
 if(q.kind==='speaking')s.daily.speakingBeat=true;
 p.weakness=Math.max(0,Math.min(12,p.weakness+(a.grammar===true?-1:a.grammar===false?2:0)));
 if(q.phase==='practice'){
  p.practiceAttempts++;
  if(a.grammar===true){if(['choice','correct-sentence','listening','speaking'].includes(q.kind))p.recognised++;if(['wordbank','gap','form'].includes(q.kind))p.constructed++;if(a.independent)p.independent++;if(p.remedial)p.remedial--;}
  const latest=p.proofHistory?.at(-1);
  const failedMasteryToday=latest?.type==='mastery'&&!latest.passed&&(latest.studyDate||latest.completedAt?.slice(0,10))===s.daily.date;
  if(p.practiceAttempts>=c.conceptById[q.concept].minPractice&&!p.remedial&&!p.retentionDue&&!p.masteredAt&&!failedMasteryToday)p.status='proof-ready';
 }
 if(q.phase==='maintenance'&&!q.reviewFollowUp){
  p.lastIndependentReview=dayKey(now);
  if(a.grammar===false){p.status='reinforcement';p.reviewStep=0;p.nextMaintenance=addDays(dayKey(now),1);}
  else if(a.grammar===true&&q.kind==='typed'&&!q.assisted){p.status='mastered';p.reviewStep=Math.min(3,(p.reviewStep||0)+1);p.nextMaintenance=addDays(dayKey(now),[3,7,14,30][p.reviewStep]);}
 }
 for(const w of item.vocabulary){
  const v=s.words[w.id]??={weakness:0,attempts:0,spellingErrors:0,recallErrors:0};v.attempts++;v.lastSeen=dayKey(now);const failed=wordEvidence.failed.includes(normalize(w.nl));const recalled=wordEvidence.successful.includes(normalize(w.nl));v.weakness=Math.max(0,Math.min(10,v.weakness+(failed?1:recalled?-.5:0)));if(failed)v.spellingErrors++;if(q.assisted||failed)v.recallErrors++;
 }
 if(q.retryId)s.retries=s.retries.filter(x=>x.id!==q.retryId);
 if(['practice','maintenance'].includes(q.phase)&&!q.reviewFollowUp&&(a.grammar!==true||a.spelling===false||q.assisted))s.retries.push({id:uid(),concept:q.concept,verb:item.verb,sourceId:item.id,after:s.attempts.length+2,date:dayKey(now)});
 if(s.proof){s.proof.attemptIds.push(rec.id);s.proof.index++;if(s.proof.index===s.proof.questions.length)finishProof(s,now);}
 s.revision++;return rec;
}
export function useListeningText(s,c){
 if(!s.pending||s.pending.kind!=='listening')throw Error('This is not a listening question.');
 const item=c.byId[s.pending.sourceId];
 s.pending={...s.pending,kind:'choice',prompt:item.nl};
 // The fallback uses this daily slot, but remains reading evidence.
 if(s.pending.phase!=='extra')s.daily.listeningBeat=true;
 s.revision++;
 return s.pending;
}
export function skipSpeaking(s){
 if(!s.pending||s.pending.kind!=='speaking')throw Error('This is not a spoken question.');
 s.pending={...s.pending,kind:'typed'};
 s.daily.speakingBeat=true;
 s.revision++;
 return s.pending;
}
export function useHelp(s){if(!s.pending||!['practice','maintenance','extra'].includes(s.pending.phase))throw Error('Word help is unavailable during proof.');s.pending.assisted=true;s.revision++;}
export function statistics(attempts){const spelled=attempts.filter(x=>x.spelling!==null);return {total:attempts.length,grammar:attempts.filter(x=>x.grammar===true).length,spelling:spelled.filter(x=>x.spelling).length,spellingTotal:spelled.length,independent:attempts.filter(x=>x.independent).length,recall:attempts.filter(x=>x.vocabulary).length};}

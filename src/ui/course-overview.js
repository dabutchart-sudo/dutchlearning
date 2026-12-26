import {courseOutline,learningProgress} from '../engine/course-progress.js';
import {capabilityProfile} from '../engine/capability-progress.js';
import {maintenanceReviewEligibility,dailyProofOffer,masteryPracticeNeed,masteryPrerequisiteNeed,phase} from '../engine/learner.js';
import {firstMasteryReadinessNeed} from '../engine/mastery-readiness.js';
import {proofVocabularyNeed} from '../engine/proof-vocabulary.js';
import {availableProofCount} from '../engine/scheduler.js';
import {addDays,dayKey} from '../engine/util.js';
import {dailyRecap} from './teaching-support.js';
import {sentenceDiscriminationOffer} from '../engine/listening-discrimination.js';
import {missingWordOffer} from '../engine/listening-missing-word.js';
import {dictationOffer} from '../engine/listening-dictation.js';
import {exchangeOffer} from '../engine/listening-exchange.js';
import {speakingPracticeOffer} from '../engine/speaking-practice.js';
import {controlledDialogueOffer} from '../engine/controlled-dialogue.js';
import {ENCOUNTERED_IDS, encounteredSpeakingItems, speakingExercisesAvailable, SPEAKING_EXERCISES_PATH} from '../../preview/speaking-experiment.js';
import {SENTENCE_VARIETY_ENABLED,SENTENCE_VARIETY_PATH} from '../../preview/variation-release.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const percent=n=>n===null?'—':`${Math.round(n*100)}%`;
const dateLabel=day=>new Date(day+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const nextStudyDay=day=>`From ${dateLabel(addDays(day,1))}, on a study day`;
const remainingToday=(state,today)=>state.daily?.date===today?Math.max(0,20-(state.daily.count||0)):20;

export function testTiming(state,content,id,today,offer=dailyProofOffer(state,content,new Date(today+'T12:00:00'))){
 const progress=state.progress[id],latest=progress.proofHistory?.at(-1),status=phase(progress,today);
 const activeOffer=offer?.id===id?offer:null;
 const masteryPassed=!!(progress.retentionDue||progress.masteredAt||progress.proofHistory?.some(report=>report.type==='mastery'&&report.passed));
 const needsMasteryRetake=latest?.passed===false&&['mastery','retention'].includes(latest.type);
 const masteryName=progress.proofHistory?.some(report=>report.type==='mastery')?'Mastery retake':'Mastery test';
 let mastery;
 if(state.proof?.concept===id&&state.proof.type==='mastery')mastery=activeOffer?.resume?{name:masteryName,when:'Available today',detail:'Continue the same unanswered mastery test, or choose practice instead.'}:{name:masteryName,when:'In progress',detail:'Finish the test already under way.'};
 else if(masteryPassed&&!needsMasteryRetake)mastery={name:'Mastery test',when:'Passed',detail:'The next check is retention.'};
 else{
  const practice=masteryPracticeNeed(state,content,id);
  const writing=firstMasteryReadinessNeed(state,id,new Date(today+'T12:00:00'));
  const vocabulary=proofVocabularyNeed(state,content,id,'mastery');
  const fresh=availableProofCount(state,content,id);
  const failedToday=latest?.type==='mastery'&&latest.passed===false&&(latest.studyDate||latest.completedAt?.slice(0,10))===today;
  let detail;
  if(status==='proof-ready'&&masteryPrerequisiteNeed(state,content,id))detail=masteryPrerequisiteNeed(state,content,id);
  else if(progress.remedial&&latest?.type==='retention'&&latest.passed===false)detail=`Complete ${progress.remedial} successful practice ${progress.remedial===1?'answer':'answers'} after the missed retention check.`;
  else if(practice)detail=practice;
  else if(writing)detail=writing;
  else if(vocabulary?.missing)detail=vocabulary.potential<vocabulary.required?'More fresh test sentences are needed; practice cannot restore already-used questions.':`${vocabulary.available} of ${vocabulary.required} fresh test sentences currently use words you have completed in practice. Continue this topic’s practice to introduce the missing words.`;
  else if(fresh<20)detail='More fresh test sentences are needed; practice cannot restore already-used questions.';
  else detail=null;
  if(detail)mastery={name:masteryName,when:'No date yet',detail:`${detail} Once ready, take the full test on a study day with all 20 questions unused.`};
  else if(failedToday||remainingToday(state,today)<20)mastery={name:masteryName,when:nextStudyDay(today),detail:'A full mastery test needs all 20 questions unused on that day.'};
  else if(status==='proof-ready'&&activeOffer?.canStartToday)mastery={name:masteryName,when:'Available today',detail:'Start before answering an ordinary practice question; an unanswered question can be set aside.'};
  else mastery={name:masteryName,when:'No date yet',detail:'Continue this topic’s practice until the mastery test is ready.'};
 }
 let retention;
 if(state.proof?.concept===id&&state.proof.type==='retention')retention={name:'Retention test',when:'In progress',detail:'Finish the test already under way.'};
 else if(progress.masteredAt)retention={name:'Retention test',when:'Passed',detail:'This topic is retained.'};
 else if(progress.retentionDue){
  const vocabulary=proofVocabularyNeed(state,content,id,'retention');
  const fresh=availableProofCount(state,content,id);
  const missing=vocabulary?.missing||fresh<10;
  const exhausted=vocabulary?.potential<vocabulary?.required||!vocabulary&&fresh<10;
  const freshDetail=vocabulary?.missing?`${vocabulary.available} of 10 fresh test sentences currently use practised words.`:fresh<10?'Fewer than ten compatible fresh test sentences remain.':'Ten fresh test sentences are available.';
  if(today<progress.retentionDue&&exhausted)retention={name:'Retention test',when:'No date yet',detail:`The three-day wait ends ${dateLabel(progress.retentionDue)}, but more fresh test sentences are needed. Practice cannot restore used questions.`};
  else if(today<progress.retentionDue)retention={name:'Retention test',when:`Earliest ${dateLabel(progress.retentionDue)}`,detail:`It needs ten unused daily questions. ${freshDetail}`};
  else if(missing)retention={name:'Retention test',when:'No date yet',detail:vocabulary?.potential<vocabulary?.required||fresh<10?'More fresh test sentences are needed; practice cannot restore already-used questions.':`${vocabulary.available} of 10 fresh test sentences currently use words you have completed in practice.`};
  else if(remainingToday(state,today)<10)retention={name:'Retention test',when:nextStudyDay(today),detail:'It needs ten unused daily questions and ten fresh sentences.'};
  else if(status==='retention-ready'&&activeOffer?.canStartToday)retention={name:'Retention test',when:'Available today',detail:'It uses ten of today’s 20 questions.'};
  else retention={name:'Retention test',when:'No date yet',detail:'Complete the current test before another one can start.'};
 }else retention={name:'Retention test',when:needsMasteryRetake?'After the next mastery pass':'After mastery passes',detail:'It opens three calendar days after a passed mastery test, provided ten fresh sentences and ten daily questions are available.'};
 return {mastery,retention};
}

export function courseTestStatus(state,content,id,today,offer){
 const p=state.progress[id],active=offer?.id===id?offer:null;
 const type=state.proof?.concept===id?state.proof.type:p.retentionDue?'retention':'mastery';
 const retake=type==='mastery'&&p.proofHistory?.some(report=>report.type==='mastery');
 const name=type==='retention'?'Retention test':retake?'Mastery retake':'Mastery test';
 const needed=type==='retention'?10:20;
 if(state.proof?.concept===id&&!active?.resume)return {label:`${name} in progress`,meta:`${needed} questions`,tone:'ready',detail:'Resume your saved test.'};
 if(active?.canStartToday&&remainingToday(state,today)>=needed)return {label:type==='retention'?'Retention test due today':`${name} ready`,meta:`${needed} questions`,tone:'ready',detail:type==='mastery'?'Availability does not predict a pass. Start before practice to keep all 20 questions available.':'The delayed check uses 10 of today’s 20 questions.'};
 const timing=testTiming(state,content,id,today,offer)[type];
 if(timing.when==='In progress')return {label:`${name} in progress`,meta:`${needed} questions`,tone:'ready',detail:timing.detail};
 if(/more fresh test sentences|fewer than ten compatible/i.test(timing.detail))return {label:'Test temporarily unavailable',meta:name,tone:'unavailable',detail:timing.detail};
 if(timing.when.startsWith('From '))return {label:name,meta:'Tomorrow, before practice',tone:'waiting',detail:timing.detail};
 if(p.retentionDue&&today<p.retentionDue)return {label:'Retention test',meta:new Date(p.retentionDue+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),tone:'waiting',detail:timing.detail};
 return {label:type==='retention'?'Preparing for retention':'Preparing for mastery',meta:'Not ready yet',tone:'preparing',detail:timing.detail};
}
function testStatusStrip(state,content,id,today,offer){
 const status=courseTestStatus(state,content,id,today,offer);
 return `<section class="course-test-status is-${status.tone}" aria-label="${esc(id)} test status"><strong>${esc(status.label)}</strong><span>${esc(status.meta)}</span><details><summary>Test details</summary><p>${esc(status.detail)}</p></details></section>`;
}
function reviewAction(state,content,id,today){
 if(!state.progress[id]?.masteredAt||state.progress[id].status!=='reinforcement')return '';
 const reason=maintenanceReviewEligibility(state,content,id,new Date(today+'T12:00:00'));
 return `<div class="course-path-actions"><button type="button" class="primary" data-course-review="${esc(id)}" ${reason?'disabled':''}>Review</button><p class="course-caption">${esc(reason||'Answer independently to refresh this topic. Uses 1 of today’s 20.')}</p></div>`;
}
function directTestActions(state,id,offer){
 const retake=offer.type==='mastery'&&state.progress[id].proofHistory?.some(report=>report.type==='mastery');
 const label=offer.type==='retention'?'Retention Test':'Mastery Test';
 const accessible=offer.resume?'Continue mastery test':offer.type==='retention'?'Start retention test':retake?'Start mastery retake':'Start mastery test';
 return `<div class="course-path-actions course-test-actions"><button type="button" class="primary" aria-label="${accessible}" data-course-test="${esc(id)}">${label}</button><button type="button" class="secondary" data-course-practice="${esc(id)}">Practice</button></div>`;
}
function testTimingCard(state,content,id,today,offer){
 const timing=testTiming(state,content,id,today,offer);
 const outline=courseOutline(state,content,{today});
 return `${id===outline.current?.id?retentionPriorityCard(outline,{done:remainingToday(state,today)===0},offer):''}<section class="course-test-timing" aria-label="Mastery and retention test timing"><h3>When can I take a test?</h3>${[timing.mastery,timing.retention].map(row=>`<div class="course-test-timing-row"><span>${esc(row.name)}</span><strong>${esc(row.when)}</strong><p>${esc(row.detail)}</p></div>`).join('')}</section>`;
}
const button=(id,label,extra='')=>`<button type="button" id="${id}" class="secondary" ${extra}>${label}</button>`;
function paneName(pane){if(pane==='syllabus'||pane==='path')return 'path';if(pane==='progress'||pane==='evidence')return 'evidence';return 'path';}
function ring(retained,total){const portion=total?retained/total*100:0;return `<div class="course-ring"><svg viewBox="0 0 120 120" role="img" aria-label="${retained} of ${total} available topics retained"><circle cx="60" cy="60" r="50" pathLength="100" class="ring-track"/><circle cx="60" cy="60" r="50" pathLength="100" class="ring-value" stroke-dasharray="${portion} 100" transform="rotate(-90 60 60)"/></svg><div aria-hidden="true"><strong>${retained}<small> / ${total}</small></strong><span>topics retained</span></div></div>`;}
function currentCard(outline){const c=outline.current;return `<article class="course-location"><div><div class="eyebrow">${c?'YOU ARE HERE':'AVAILABLE COURSE RETAINED'}</div><h3>${c?`${esc(c.id)} · ${esc(c.title)}`:'A foundation you can build on'}</h3><p>${c?esc(c.nextStep):'You have retained every available topic. Maintenance keeps those skills in use; more A1 material is planned.'}</p>${c?`<button type="button" data-course-concept="${esc(c.id)}">See this topic <span aria-hidden="true">→</span></button>`:''}</div>${ring(outline.retained,outline.total)}<div class="course-mobile-total">${outline.retained} of ${outline.total} available topics retained</div></article>`;}
function chart(progress){
 const rows=progress.daily,hasPoint=rows.some(d=>d.grammar.total||d.spelling.total);
 if(!hasPoint)return `<div class="course-chart-empty"><span aria-hidden="true">↗</span><h4>${progress.todayTotal||progress.selected.total?'Your first evidence is here':'Your progress starts with practice'}</h4><p>${progress.todayTotal||progress.selected.total?`${progress.todayTotal||progress.selected.total} answers recorded. A comparison line appears after assessed answers on at least two study days.`:'Complete today’s Learning session to begin your chart. Days without practice never count as failures.'}</p></div>`;
 const width=640,height=220,left=56,right=20,top=20,bottom=36;
 const first=Date.parse(progress.start+'T12:00:00Z'),last=Date.parse(progress.today+'T12:00:00Z');
 const x=date=>left+(Date.parse(date+'T12:00:00Z')-first)/Math.max(86400000,last-first)*(width-left-right);
 const y=rate=>top+(1-rate)*(height-top-bottom);
 const traces=['grammar','spelling'].map(field=>{
  let previous=null,lines='',dots='';
  for(const row of rows){const metric=row[field];if(metric.rate===null){previous=null;continue;}
   if(previous&&(Date.parse(row.date)-Date.parse(previous.date))===86400000)lines+=`<line x1="${x(previous.date)}" y1="${y(previous[field].rate)}" x2="${x(row.date)}" y2="${y(metric.rate)}"/>`;
   dots+=`<circle cx="${x(row.date)}" cy="${y(metric.rate)}" r="4"><title>${esc(dateLabel(row.date))}: ${field} ${metric.correct}/${metric.total} (${percent(metric.rate)})</title></circle>`;previous=row;
  }
  return `<g class="chart-${field}">${lines}${dots}</g>`;
 }).join('');
 return `<svg class="course-trend-chart" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="course-chart-title course-chart-description"><title id="course-chart-title">Grammar and spelling accuracy by study day</title><desc id="course-chart-description">${progress.cohort==='independent'?'Independent sentence writing':progress.cohort==='supported'?'Supported and recognition exercises':'All scored Learning answers'}. Missing days are gaps, not zero scores. Exact counts are in the daily numbers below.</desc>${[0,.5,1].map(rate=>`<line class="chart-grid" x1="${left}" y1="${y(rate)}" x2="${width-right}" y2="${y(rate)}"/><text class="chart-axis" x="${left-8}" y="${y(rate)+4}" text-anchor="end">${rate*100}%</text>`).join('')}${traces}<text class="chart-axis" x="${left}" y="${height-10}">${esc(dateLabel(progress.start))}</text><text class="chart-axis" x="${width-right}" y="${height-10}" text-anchor="end">${esc(dateLabel(progress.today))}</text></svg>`;
}
function summaryMetric(label,metric){return `<div><span>${label}</span><strong>${percent(metric.rate)}</strong><small>${metric.total?`${metric.correct} of ${metric.total} assessed answers`:'No assessed answers yet'}</small></div>`;}
function trendCard(p){const group=p.cohort==='independent'?'independent':p.cohort==='supported'?'supported':'learning';const delta=p.comparison?Math.round(p.comparison.delta*100):null;
 const comparison=delta===null?'A comparison appears after 40 answers in this group, with at least 10 assessed grammar answers in each set of 20.':delta===0?'Grammar accuracy is unchanged across your last two sets of 20 answers.':`Grammar accuracy is ${Math.abs(delta)} percentage points ${delta>0?'higher':'lower'} in your latest 20 answers than in the preceding 20.`;
 return `<article class="card course-panel"><div class="course-panel-heading"><div><div class="eyebrow">YOUR ${group.toUpperCase()} PRACTICE</div><h3>How your answers are changing</h3></div><div class="course-cohorts" role="group" aria-label="Evidence group">${[['all','All practice'],['independent','On my own'],['supported','With support']].map(([id,label])=>`<button type="button" data-course-cohort="${id}" aria-pressed="${p.cohort===id}">${label}</button>`).join('')}</div></div><p class="course-caption">${p.cohort==='independent'?'Full English → Dutch sentences, without word help. Every attempt counts here, including unsuccessful attempts.':p.cohort==='supported'?'Word banks, missing forms, recognition, listening and answers using help. These are kept separate from independent sentence writing.':'Every scored Learning answer, including today’s listening, speaking, recognition and typed sentences.'}</p><div class="course-accuracy">${summaryMetric('Grammar',p.selected.grammar)}${summaryMetric('Spelling',p.selected.spelling)}</div><div class="course-chart-legend"><span><i class="legend-grammar"></i>Grammar</span><span><i class="legend-spelling"></i>Spelling</span></div>${chart(p)}<p class="course-caption">Each point is one study day. Gaps mean no assessed answers. ${p.selected.grammar.unassessed} grammar answers unproven or unrecorded; excluded from grammar accuracy. Spelling includes only recorded spelling checks.</p><div class="course-comparison"><strong>${esc(comparison)}</strong><p>Exercise difficulty and topic mix can change. These are practice results, not a fluency score.</p></div>${p.daily.length?`<details class="course-data"><summary>View daily numbers</summary><div class="course-table-wrap"><table><caption class="sr-only">${group} practice by study day</caption><thead><tr><th scope="col">Day</th><th scope="col">Answers</th><th scope="col">Grammar</th><th scope="col">Spelling</th></tr></thead><tbody>${p.daily.slice().reverse().map(d=>`<tr><th scope="row">${esc(dateLabel(d.date))}</th><td>${d.total}</td><td>${d.grammar.total?`${d.grammar.correct}/${d.grammar.total}`:'—'}</td><td>${d.spelling.total?`${d.spelling.correct}/${d.spelling.total}`:'—'}</td></tr>`).join('')}</tbody></table></div></details>`:''}</article>`;
}
function activityCard(p){const total=p.total||1;return `<article class="card course-panel"><div class="eyebrow">WAYS YOU PRACTISE</div><h3>Building independence</h3><div class="course-practice-mix" role="img" aria-label="${p.independent} independent and ${p.supported} supported answers"><span class="mix-independent" style="width:${p.independent/total*100}%"></span><span class="mix-supported" style="width:${p.supported/total*100}%"></span></div><dl class="course-mix-labels"><div><dt>On my own</dt><dd>${p.independent}</dd></div><div><dt>With support</dt><dd>${p.supported}</dd></div></dl><p class="course-caption">Support includes recognition and guided exercises, not just word help. ${p.assisted} answers used word help. Both kinds of practice have a place.${p.unclassified?` ${p.unclassified} older answers lack enough information to classify and are excluded from both groups.`:''}</p></article>`;}
function retainedCard(outline){const retained=outline.topics.filter(c=>c.retained);return `<article class="card course-panel"><div class="eyebrow">WHAT HAS STUCK</div><h3>Skills you’ve retained</h3>${retained.length?`<ul class="course-retained-list">${retained.map(c=>`<li><span aria-hidden="true">✓</span><button type="button" data-course-concept="${esc(c.id)}">${esc(c.title)}</button><small>${esc(c.retainedAt)}</small></li>`).join('')}</ul>`:'<p class="course-caption">Your first retained skill appears here after a mastery test and a successful delayed retention check. Practice answers alone do not mark a skill retained.</p>'}</article>`;}
function capabilityCard(state,today){
 const profile=capabilityProfile(state,{today});
 return `<section class="card course-panel" aria-labelledby="capability-title"><div class="eyebrow">WHAT YOUR ANSWERS SHOW</div><h3 id="capability-title">Capability profile</h3><p class="course-caption">Each area uses its own recorded evidence. Counts show recorded answers or distinct words, not a combined ability score. A correct practice answer is not a passed proof.</p><div class="course-capability-grid">${profile.map(c=>`<article class="course-capability"><h4>${esc(c.title)}</h4><strong>${c.id==='recall'?(c.total?`${c.correct} of ${c.total} distinct words recalled`:'No word recall recorded yet'):c.total?`${c.correct} of ${c.total} assessed answers`:'No assessed answers yet'}</strong><p>${esc(c.detail)}</p><small>${esc(c.rule)}</small></article>`).join('')}</div></section>`;
}
function journeyCard(outline){const c=outline.current;return `<article class="card course-panel"><div class="eyebrow">COURSE JOURNEY</div><h3>Where you are</h3>${c?`<p><strong>${esc(c.id)} · ${esc(c.title)} — ${esc(c.journey.label)}</strong></p><p class="course-caption">${esc(c.journey.reason)} ${esc(c.nextStep)}</p>`:'<p class="course-caption">All available topics have passed delayed retention. Future reviews keep them in use.</p>'}<p class="course-caption">Topic states describe the learning path. Capability evidence and Flashcard retention are shown separately.</p></article>`;}
function progressView(outline,p,days,content,state,today){return `${currentCard(outline)}${capabilityCard(state,today)}<details class="course-journey-details"><summary>How this course stage works</summary>${journeyCard(outline)}</details><div class="course-filter-row"><h3>Your practice history</h3><label>Period <select id="course-period"><option value="14" ${days===14?'selected':''}>Last 14 days</option><option value="30" ${days===30?'selected':''}>Last 30 days</option><option value="all" ${days===null?'selected':''}>All history</option></select></label><label>Topic <select id="course-topic-filter"><option value="">All topics</option>${content.concepts.map(c=>`<option value="${esc(c.id)}" ${p.concept===c.id?'selected':''}>${esc(c.id)} · ${esc(c.title)}</option>`).join('')}</select></label></div><div class="course-stat-strip"><div><strong>${p.todayTotal}</strong><span>answers today</span></div><div><strong>${p.studyDays}</strong><span>days studied</span></div><div><strong>${p.total}</strong><span>answers recorded</span></div><div><strong>${p.independent}</strong><span>independent attempts</span></div></div>${trendCard(p)}<div class="course-two-columns">${activityCard(p)}${retainedCard(outline)}</div><p class="course-caption">Learning-course history only. Your existing Flashcard Report remains separate.${p.undated?` ${p.undated} older undated answers cannot be placed on the timeline.`:''}</p>`;}
function unitCopy(level){if(level==='Foundation')return {eyebrow:'Start here',title:'Foundation'};return {eyebrow:'Everyday Dutch',title:level};}
const courseOutcomes={
 'A1.22':'Lets you give a simple direction and say where a place is.',
 'A1.23':'Lets you order politely, ask a price, and ask for help or a repetition.',
 'A1.24':'Lets you join two short ideas, give a reason, and say what comes first and next.',
 'A1.25':'Lets you talk about home, work, food, travel, an appointment, or free time.',
 'S1':'Lets you say what is wrong and ask for help.',
 'S2':'Lets you say your name, where you come from, and where you live, and ask a name politely.',
 'S3':'Lets you name an appointment, say the time, and say that you are coming.',
 'A1.26':'Checks a mix of everyday situations you have already studied. It is not an official certificate.',
 'A2.1':'Lets you say what happened, with a familiar past form.'
};
const courseOutcome=id=>courseOutcomes[id]||'';
function courseCompleteNotice(outline){
 if(outline.current)return '';
 return `<article class="card course-panel course-complete-notice"><span class="eyebrow">Course complete so far</span><h3>All available topics retained</h3><p class="course-caption">More A1 topics are planned. Retained topics remain available below.</p></article>`;
}
function pathNode(c,daily,offer,state,content,today){
 const locked=!c.available&&!c.retained;
 const reason=locked?`<small class="course-locked-reason">${c.lockReason?esc(c.lockReason):c.journey.label==='Paused'?'Pass earlier retention to continue':'Pass '+esc((c.prerequisites||[]).join(' and '))+' mastery first'}</small>`:'';
 const outcome=courseOutcome(c.id);
 const ready=c.current&&!daily.done&&offer?.canStartToday&&(!offer.id||offer.id===c.id);
 const startLabel=state.proof?'Resume test':c.status==='lesson'?'Start learning':'Continue learning';
 const currentNote=!c.current?'':daily.done?'Learning complete for today.':c.status==='lesson'?'Begins with the lesson.':'';
 return `<li class="course-path-node ${c.current?'is-current':''} ${c.retained?'is-retained':''} ${locked?'is-locked':''}" ${c.current?'data-course-current="true" aria-current="step"':''}>
  <div class="course-node-wrap"><span class="course-node" aria-hidden="true">${c.retained?'✓':c.current?'●':''}</span></div>
  <div class="course-path-card">
   <div class="course-path-summary">
    <span class="course-topic-code">${esc(c.id)}${c.current?' · You’re here':''}</span>
    <span class="course-path-main"><strong>${esc(c.title)}</strong><button type="button" class="course-path-info" data-course-concept="${esc(c.id)}" aria-label="Stage info: ${esc(c.id)} · ${esc(c.title)}" title="Stage info"><span aria-hidden="true">i</span></button><span class="course-topic-status status-${esc(c.status)}">${esc(c.journey.label)}</span></span>
    ${outcome?`<span class="course-topic-outcome">${esc(outcome)}</span>`:''}
    ${currentNote?`<small class="course-stage-note">${esc(currentNote)}</small>`:''}
    ${reason}
   </div>
   ${reviewAction(state,content,c.id,today)}${ready?directTestActions(state,c.id,offer):c.current&&!daily.done?`<div class="course-path-actions"><button type="button" class="primary" data-course-start="${esc(c.id)}" aria-label="${esc(startLabel)}: ${esc(c.id)} · ${esc(c.title)}">${esc(startLabel)}</button></div>`:''}
  </div>
 </li>`;
}
function plannedNode(c){const status=c.note?'Not open yet':'Coming later';const note=c.note?`<p class="course-planned-note">${esc(c.note)}</p>`:'';return `<li class="course-path-node is-planned"><div class="course-node-wrap"><span class="course-node" aria-hidden="true"></span></div><div class="course-path-card"><div class="course-planned-label"><span class="course-topic-code">${esc(c.id)}</span><strong>${esc(c.title)}</strong><span class="course-topic-status">${status}</span>${note}</div></div></li>`;}
function recapCard(recap){
 if(!recap)return '';
 return `<article class="card course-daily-recap"><div class="eyebrow">TODAY'S LEARNING</div><h3>Your daily recap</h3><p>You finished all ${recap.answered} questions. ${recap.independent} answers showed independent Dutch writing${recap.supported?`; ${recap.supported} used help`:''}.</p>${recap.revisit.length?`<h4>Useful patterns to revisit</h4><ul>${recap.revisit.map(item=>`<li><strong>${esc(item.concept)} · ${esc(item.title)}</strong><span lang="nl">${esc(item.sentence)}</span><small>${esc(item.meaning)}</small></li>`).join('')}</ul>`:'<p>Your last 20 answers had no grammar or spelling misses to revisit.</p>'}<p class="course-caption">This recap reflects recorded answers. It does not change your course evidence or add questions.</p></article>`;
}
function retentionPriorityCard(outline,daily,offer){
 const current=outline.current;
 if(daily.done||current?.status!=='retention-ready')return '';
 const next=outline.topics.find(topic=>topic.prerequisites.includes(current.id)&&topic.available&&!topic.retained);
 const history=`You passed ${current.id} mastery${next?` and could study ${next.id} during the three-day wait`:''}. `;
 const priority=next?`It comes before ${next.id} practice so we can check what has stuck after the wait.`:'It comes before ordinary practice so we can check what has stuck after the wait.';
 const saved=next?.attempts?` Your ${next.attempts} ${next.id} practice answers are saved. You do not need to repeat them.`:'';
 const resume=next?` After passing, you can continue ${next.id} with any questions left in today’s 20.`:'';
 const availability=offer?.id===current.id&&!offer.canStartToday?`<p>${esc(offer.reason)}</p>`:'';
 return `<article class="card course-panel course-retention-priority"><div class="eyebrow">WHY ${esc(current.id)} TODAY?</div><h3>A delayed check before moving on</h3><p>${esc(history)}${esc(current.id)}’s retention check is due from ${esc(dateLabel(current.retentionDue))}. ${esc(priority)}</p><p>The written check uses 10 of today’s 20 questions.${esc(saved)}${esc(resume)}</p>${availability}</article>`;
}
function pathView(outline,daily,offer,recap,state,content,today){
 const waiting=outline.topics.find(c=>c.status==='retention-wait'&&!c.current);
 const priority=retentionPriorityCard(outline,daily,offer);
 return `<section class="course-path" data-course-path>
  ${courseCompleteNotice(outline)}
  ${priority?`<details class="course-retention-context"><summary>Why retention comes first</summary>${priority}</details>`:''}
  ${waiting?`<article class="card course-panel course-waiting-path"><strong>${esc(waiting.id)} retention is still due</strong>${testStatusStrip(state,content,waiting.id,today,offer)}<button type="button" data-course-concept="${esc(waiting.id)}">See retention timing</button></article>`:''}
  ${recapCard(recap)}
  ${outline.levels.map(level=>{const topics=outline.topics.filter(c=>c.level===level),copy=unitCopy(level);return `<section class="course-unit"><header class="course-unit-banner ${level==='Foundation'?'is-foundation':'is-a1'}"><span>${esc(copy.eyebrow)}</span><h3>${esc(copy.title)}</h3><small>${topics.filter(c=>c.retained).length} / ${topics.length} retained</small></header><ol class="course-path-list">${topics.map(c=>pathNode(c,daily,offer,state,content,today)).join('')}</ol></section>`;}).join('')}
  ${outline.planned.length?`<section class="course-unit"><header class="course-unit-banner is-planned"><span>Still to come</span><h3>Completing A1</h3><small>${outline.planned.length} planned</small></header><ol class="course-path-list">${outline.planned.map(plannedNode).join('')}</ol></section>`:''}
  <section class="course-future"><span class="eyebrow">Later</span><h3>A2 · Beyond the basics</h3><p>A2.1 is on the course path and stays closed until the A1 checkpoint is passed. A2.2–A2.8 are still planned. Finishing Zin’s course is not an official CEFR qualification.</p></section>
 </section>`;
}
export function coursePage(state,content,{today,pane='path',days=30,cohort='independent',concept=null,offer=null}={}){
 const outline=courseOutline(state,content,{today});
 const progress=learningProgress(state,{today,days,cohort,concept});
 const view=paneName(pane);
 const dailyCount=state.daily?.date===today?state.daily.count||0:0;
 const daily={done:dailyCount>=20};
 const speakingLink = view==='path'&&speakingExercisesAvailable()&&encounteredSpeakingItems(content,ENCOUNTERED_IDS).length===ENCOUNTERED_IDS.length ? `<a class="secondary course-speaking-exercises-action" href="${SPEAKING_EXERCISES_PATH}">Optional speaking practice</a>` : '';
 const variationLink=view==='path'&&SENTENCE_VARIETY_ENABLED?`<a class="secondary course-sentence-variety-action" href="${SENTENCE_VARIETY_PATH}">Optional sentence variety</a>`:'';
 const optionalLinks=speakingLink||variationLink?`<div class="course-optional-practice">${speakingLink}${variationLink}</div>`:'';
 return `<section class="course-dashboard" data-course-overview ${view==='path'?'data-course-home':'data-course-evidence'}><header class="course-heading">${view==='path'?'<div class="eyebrow">Your course</div><h2 class="sr-only" tabindex="-1">Course</h2>':'<div><div class="eyebrow">Your evidence</div><h2 tabindex="-1">How your answers are changing</h2><p>The numbers behind your Learning answers, when you want them.</p></div>'}${optionalLinks}</header>${view==='path'?pathView(outline,daily,offer,dailyRecap(state,content,today),state,content,today):progressView(outline,progress,days,content,state,today)}</section>`;
}
export function topicPage(state,content,id,{today=dayKey(),proofHTML='',dailyCount=0,dailyDone=false,offer}={}){
 const c=courseOutline(state,content,{today}).topics.find(c=>c.id===id);if(!c)return '';
 const outcome=courseOutcome(id);
 // Only display lesson/practice examples, never an unseen proof question.
 const example=content.sentences.find(s=>s.concept===id&&s.pool==='practice'&&s.nl===c.example)||content.sentences.find(s=>s.concept===id&&s.pool==='practice');
 const startLabel=state.pending&&['practice','maintenance'].includes(state.pending.phase)?'Continue current question':dailyCount?'Continue today’s practice':'Start today’s practice';
 const ready=c.current&&!dailyDone&&offer?.id===id&&offer.canStartToday;
 const strip=c.current?testStatusStrip(state,content,id,today,offer):'';
 const currentStart=c.current&&c.available&&!c.retained?strip+(dailyDone?'<p class="course-caption">Today’s 20 questions are complete. Come back tomorrow, or practise a finished topic.</p>':ready?directTestActions(state,id,offer):`<button type="button" id="start-course" class="primary">${esc(state.proof?'Resume test':startLabel)}</button>`):'';
 const extraStart=c.retained?`${reviewAction(state,content,id,today)}${button('extra-course','Practise this area')}<p class="course-caption">Five extra questions. This is not a second daily session and does not use today’s 20.</p>`:'';
 const testVisible=['proof-ready','retention-ready'].includes(c.status);
 const practiceDetail=c.checkpoint?'<p class="course-caption">This check does not add a new practice target. It uses situations from topics you have already retained.</p>':`<label class="course-practice-label" for="topic-practice">${Math.min(c.attempts,c.required)} of ${c.required} required practice answers</label><progress id="topic-practice" max="${c.required}" value="${Math.min(c.attempts,c.required)}"></progress>`;
 const evidence=c.available?`<details class="course-topic-evidence"><summary>Practice and proof details</summary>${practiceDetail}${testVisible?'':proofHTML}<p class="course-caption">Today’s 20 includes one listening question from this topic. Speaking can be skipped and typed. Mastery and delayed retention tests stay written.</p><p class="course-caption">A topic is retained only after a mastery test and a successful delayed retention check.</p></details>`:'';
 const listening=discriminationPracticeCard(state,content,c)+missingWordPracticeCard(state,content,c)+dictationPracticeCard(state,content,c)+exchangePracticeCard(state,c);
 const speaking=speakingPracticeCard(state,content,c);
 const dialogue=controlledDialogueCard(state,c);
 return `<section class="course-dashboard" data-course-overview>${button('back-course','← Back to your course')}<article class="card course-panel course-topic-detail"><div class="eyebrow">${esc(c.level)} · ${esc(c.label)}</div><h2 tabindex="-1">${esc(c.id)} · ${esc(c.title)}</h2>${outcome?`<div class="course-can-do"><h3>What you can do</h3><p>${esc(outcome)}</p></div>`:''}<div class="course-next"><h3>Your next step</h3><p><strong>${esc(c.journey.label)}.</strong> ${esc(c.journey.reason)}</p><p>${esc(c.nextStep)}</p></div>${c.available&&!c.retained&&(c.current||c.status==='retention-wait'||c.status==='retention-ready')?testTimingCard(state,content,id,today,offer):''}${currentStart}${testVisible?proofHTML:''}${extraStart}<div class="course-topic-lesson"><h3>${c.checkpoint?'About this check':'What you’ll learn'}</h3><p>${esc(c.rule)}</p>${example?`<div class="course-example"><strong lang="nl">${esc(example.nl)}</strong><span>${esc(example.en)}</span></div>`:''}</div>${listening}${speaking}${dialogue}${evidence}${c.available?button('read-course','Read the lesson'):''}</article></section>`;
}

function discriminationPracticeCard(state,content,topic){
 if(!topic.available)return '';
 const offer=sentenceDiscriminationOffer(state,content,topic.id);
 if(!offer)return '';
 const label=offer.count===1?'Practise 1 sentence':`Practise ${offer.count} sentences`;
 return `<section class="course-listen-discrimination"><div class="eyebrow">OPTIONAL PRACTICE · LISTENING</div><h3>Which sentence did you hear?</h3><p>Play a hidden Dutch sentence, then choose the matching Dutch line. This short activity does not use today’s 20 or change Course, mastery, or retention progress.</p>${button('start-listening-discrimination',label)}</section>`;
}

function missingWordPracticeCard(state,content,topic){
 if(!topic.available)return '';
 const offer=missingWordOffer(state,content,topic.id);
 if(!offer)return '';
 const label=offer.count===1?'Practise 1 sentence':`Practise ${offer.count} sentences`;
 return `<section class="course-listen-discrimination course-listen-missing-word"><div class="eyebrow">OPTIONAL PRACTICE · LISTENING</div><h3>Which word did you hear?</h3><p>Play a hidden Dutch sentence, then choose the word that fills the gap. This short activity does not use today’s 20 or change Course, mastery, or retention progress.</p>${button('start-listening-missing-word',label)}</section>`;
}

function dictationPracticeCard(state,content,topic){
 if(!topic.available)return '';
 const offer=dictationOffer(state,content,topic.id);
 if(!offer)return '';
 const label=offer.count===1?'Practise 1 sentence':`Practise ${offer.count} sentences`;
 return `<section class="course-listen-discrimination course-listen-dictation"><div class="eyebrow">OPTIONAL PRACTICE · LISTENING</div><h3>Type what you hear</h3><p>Play a short hidden Dutch sentence, then type it. This short activity does not use today’s 20 or change Course, mastery, or retention progress.</p>${button('start-listening-dictation',label)}</section>`;
}

function exchangePracticeCard(state,topic){
 if(!topic.available)return '';
 const offer=exchangeOffer(state,topic.id);
 if(!offer)return '';
 const label=offer.count===1?'Practise 1 exchange':`Practise ${offer.count} exchanges`;
 return `<section class="course-listen-discrimination course-listen-exchange"><div class="eyebrow">OPTIONAL PRACTICE · LISTENING</div><h3>Follow a short exchange</h3><p>Hear a question and its reply, then choose what was said. This short activity does not use today’s 20 or change Course, mastery, or retention progress.</p>${button('start-listening-exchange',label)}</section>`;
}

function speakingPracticeCard(state,content,topic){
 if(!topic.available)return '';
 const offer=speakingPracticeOffer(state,content,topic.id);
 if(!offer)return '';
 const label=offer.count===1?'Practise 1 sentence':`Practise ${offer.count} sentences`;
 return `<section class="course-speak-practice"><div class="eyebrow">OPTIONAL PRACTICE · SPEAKING</div><h3>Say the Dutch</h3><p>Read the English sentence, then say it in Dutch. This short activity does not use today’s 20 or change Course, mastery, or retention progress.</p>${button('start-speaking-practice',label)}</section>`;
}

function controlledDialogueCard(state,topic){
 if(!topic.available)return '';
 const offer=controlledDialogueOffer(state,topic.id);
 if(!offer)return '';
 return `<section class="course-speak-practice course-dialogue-practice"><div class="eyebrow">OPTIONAL PRACTICE · INTERACTION</div><h3>Handle a short exchange</h3><p>Reply to a familiar Dutch question in a short, bounded situation. More than one response can work. This does not use today’s 20 or change Course, mastery, or retention progress.</p>${button('start-controlled-dialogue','Practise the exchange')}</section>`;
}

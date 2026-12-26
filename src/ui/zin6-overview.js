import {courseOutline} from '../engine/course-progress.js';
import {courseTestStatus,testTiming} from './course-overview.js';
import {canChooseUnansweredMastery,maintenanceReviewEligibility} from '../engine/learner.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const countToday=(state,today)=>state.daily?.date===today?state.daily.count||0:0;
const formatDay=day=>new Date(`${day}T12:00:00`).toLocaleDateString('en-GB',{day:'numeric',month:'short'});

export function homePage(state,content,{today,offer}={}){
 const outline=courseOutline(state,content,{today}),current=outline.current,done=countToday(state,today),remaining=Math.max(0,20-done);
 const active=offer?.canStartToday&&remaining>=offer.needed;
 const resumeMastery=remaining>0&&state.proof?.type==='mastery'&&!canChooseUnansweredMastery(state);
 const resumeLabel='Resume mastery test';
 const maintenance=outline.topics.find(c=>state.progress[c.id]?.status==='reinforcement'&&!maintenanceReviewEligibility(state,content,c.id,new Date(`${today}T12:00:00`)));
 const next=active?`${offer.type==='retention'?'Retention':'Mastery'} test ready`:
  resumeMastery?resumeLabel:
  maintenance?'Maintenance review ready':
  remaining===0?'Learning complete for today':current?current.status==='lesson'?'Start your next lesson':'Continue learning':'Available course retained';
 const action=active?`<button class="primary" type="button" data-home-tests>Choose test or practice</button>`:
  resumeMastery?`<button class="primary" type="button" data-home-start>${resumeLabel}</button>`:
  maintenance?'<button class="primary" type="button" data-home-tests>View review</button>':
  remaining&&current?`<button class="primary" type="button" data-home-start>${current.status==='lesson'?'Start lesson':'Continue learning'}</button>`:'<button class="secondary" type="button" data-home-learn>View course path</button>';
 const sub=active?`${offer.id} · ${offer.needed} written questions · choose before ordinary practice.`:
  resumeMastery?`${state.proof.concept} · ${content.conceptById[state.proof.concept]?.title||'Mastery test'}. Your test progress is saved.`:
  maintenance?`${maintenance.id} · ${maintenance.title}. One independent sentence uses today’s Learning allowance.`:
  remaining&&current?`${current.id} · ${current.title}. ${current.nextStep}`:
  remaining?'All available topics are retained. Review the course path for maintenance.':'Your 20 Learning answers are recorded. The next study day starts with a fresh allowance.';
 const pending=outline.topics.filter(c=>c.retentionDue&&!c.retained).sort((a,b)=>a.retentionDue.localeCompare(b.retentionDue))[0];
 return `<section class="zin-home" data-zin-home><header class="zin-page-head"><span class="eyebrow">YOUR STUDY</span><h2 tabindex="-1">A clear next step.</h2><p>Pick up where your Dutch is today.</p></header>
  <div class="zin-home-grid"><div class="zin-home-main"><article class="card zin-hero"><span class="eyebrow">NEXT UP</span><h3>${esc(next)}</h3><p>${esc(sub)}</p>${action}</article>
  <article class="card zin-overview-card"><div class="eyebrow">TODAY'S LEARNING</div><h3>${done} of 20 answers</h3><div class="zin-meter" role="progressbar" aria-label="Learning answers today" aria-valuemin="0" aria-valuemax="20" aria-valuenow="${done}"><span style="width:${done*5}%"></span></div><p>${remaining?`${remaining} answer${remaining===1?'':'s'} left in today’s Learning allowance.`:'Daily Learning complete. Optional reviews remain separate.'}</p></article></div>
  <div class="zin-home-side"><article class="card zin-overview-card"><div class="eyebrow">COURSE POSITION</div><h3>${current?`${esc(current.id)} · ${esc(current.title)}`:'Available course complete'}</h3><p>${outline.retained} of ${outline.total} available topics retained after a delayed check.</p><button class="secondary" type="button" data-home-learn>Explore Learn</button></article>
  <article class="card zin-overview-card"><div class="eyebrow">TEST TIMING</div><h3>${pending?`Retention · ${esc(pending.id)}`:current?`Next check · ${esc(current.id)}`:'No check scheduled'}</h3><p>${pending?`Earliest ${formatDay(pending.retentionDue)}. Availability also depends on unused sentences and your daily allowance.`:current?'See the current mastery and retention requirements in Tests.':'A future maintenance review may still be due.'}</p><button class="secondary" type="button" data-home-tests>View Tests</button></article></div></div></section>`;
}

export function testsPage(state,content,{today,offer}={}){
 const outline=courseOutline(state,content,{today}),remaining=Math.max(0,20-countToday(state,today));
 const relevant=outline.topics.filter(c=>c.current||c.retentionDue&&!c.retained||state.progress[c.id]?.proofHistory?.at(-1)?.passed===false);
 const unique=[...new Map(relevant.map(c=>[c.id,c])).values()];
 const rows=unique.map(c=>{
  const timing=testTiming(state,content,c.id,today,offer);
  const status=courseTestStatus(state,content,c.id,today,offer);
  const ready=offer?.canStartToday&&offer.id===c.id&&remaining>=offer.needed;
  const saved=state.proof?.concept===c.id;
  const displayed=c.retentionDue&&!c.retained?timing.retention:timing.mastery;
  const actions=ready?`<div class="zin-actions"><button class="primary" type="button" data-course-test="${esc(c.id)}">${offer.type==='retention'?'Retention Test':'Mastery Test'}</button><button class="secondary" type="button" data-course-practice="${esc(c.id)}">Practice</button></div>`:
   saved?`<div class="zin-actions"><button class="primary" type="button" data-tests-resume${remaining?'':' disabled'}>${remaining?`Continue ${esc(state.proof.type)} test`:'Continue next study day'}</button></div>`:'';
  return `<article class="card zin-test-card"><div class="zin-test-title"><div><span class="eyebrow">${esc(c.id)} · ${esc(c.title)}</span><h3>${esc(status.label)}</h3></div><span class="zin-pill is-${esc(status.tone)}">${esc(displayed.when)}</span></div><p>${esc(displayed.detail)}</p>${actions}<details><summary>Both test milestones</summary><dl>${[timing.mastery,timing.retention].map(row=>`<div><dt>${esc(row.name)} · ${esc(row.when)}</dt><dd>${esc(row.detail)}</dd></div>`).join('')}</dl></details></article>`;
 });
 const maintenance=outline.topics.filter(c=>state.progress[c.id]?.status==='reinforcement'&&state.progress[c.id]?.masteredAt).map(c=>{
  const reason=maintenanceReviewEligibility(state,content,c.id,new Date(`${today}T12:00:00`));
  const scheduled=state.progress[c.id].nextMaintenance;
  const when=reason&&scheduled&&scheduled>today?`From ${formatDay(scheduled)}`:reason?'Unavailable now':'Available today';
  return `<article class="card zin-test-card"><div class="zin-test-title"><div><span class="eyebrow">MAINTENANCE · ${esc(c.id)}</span><h3>${esc(c.title)} · review</h3></div><span class="zin-pill ${reason?'is-waiting':'is-ready'}">${esc(when)}</span></div><p>${esc(reason||'Recall one sentence independently to refresh this retained topic. Uses one of today’s 20 Learning answers.')}</p><div class="zin-actions"><button class="secondary" type="button" data-course-review="${esc(c.id)}" ${reason?'disabled':''}>Review</button></div></article>`;
 });
 const items=offer?.canStartToday?rows.join('')+maintenance.join(''):maintenance.join('')+rows.join('');
 const latest=state.lastProof;
 const hasScore=Number.isInteger(latest?.total)&&latest.total>0&&Number.isInteger(latest.correct)&&latest.correct>=0&&latest.correct<=latest.total;
 const scoreDetails=hasScore?`<p>${latest.total-latest.correct} incorrect · ${Math.round(100*latest.correct/latest.total)}% accuracy</p>`:'';
 return `<section class="zin-tests" data-zin-tests><header class="zin-page-head"><span class="eyebrow">INDEPENDENT CHECKS</span><h2 tabindex="-1">Tests</h2><p>What is ready, what is scheduled, and why.</p></header>
  ${latest?`<article class="card zin-result-teaser ${latest.passed?'is-passed':'is-not-passed'}"><span class="eyebrow">LATEST RESULT · ${esc(latest.concept)}</span><h3>${latest.type==='retention'?'Retention':'Mastery'} ${latest.passed?'passed':'not yet passed'} · ${latest.correct}/${latest.total}</h3>${scoreDetails}<p>NL → EN ${latest.directions['nl-en'].correct}/${latest.directions['nl-en'].total} · EN → NL ${latest.directions['en-nl'].correct}/${latest.directions['en-nl'].total}</p><details data-latest-result><summary>Feedback and next step</summary></details></article>`:''}
  <div class="zin-test-list">${items||'<article class="card zin-test-card"><h3>No active check</h3><p>Your available course is retained. Continue Learn for future practice.</p></article>'}</div></section>`;
}

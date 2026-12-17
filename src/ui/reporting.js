import {REPORT_RANGES,dailyActivity,dailyRetention,ratingBreakdown,upcomingReviews,cardStatus,reportSummary} from '../engine/reporting.js';
import {reportingOverview,dailyNumbers} from './reporting-overview.js';
import {loadFlashcardData} from './flashcard-data.js';
const tab=document.getElementById('report-tab'),host=document.getElementById('content');let loaded=null,range='30';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=loadFlashcardData;
const shortDate=s=>new Date(s+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short'});
function majorTick(index,length){const step=length<=10?1:length<=18?2:Math.ceil(length/7);return index===0||index===length-1||index%step===0;}
function bars(rows,keys,{labels=false,barClass=null}={}){const max=Math.max(1,...rows.map(r=>keys.reduce((n,k)=>n+(r[k]||0),0))),shown=rows.length>35?rows.filter((_,i)=>i%Math.ceil(rows.length/35)===0||i===rows.length-1):rows;return `<div class="report-bars">${shown.map((r,index)=>{const total=keys.reduce((n,k)=>n+(r[k]||0),0),major=majorTick(index,shown.length);return `<div class="report-bar-col" title="${esc(shortDate(r.date))}: ${keys.map(k=>`${k} ${r[k]||0}`).join(', ')}"><div class="report-bar-stack">${keys.map(k=>{const value=r[k]||0,height=Math.max(value?4:0,value/max*150),cls=barClass||k;return `<span class="report-bar ${cls}" style="height:${height}px">${labels&&keys.length===1?`<b class="report-bar-value">${total}</b>`:''}</span>`}).join('')}</div><span class="report-date-label ${major?'axis-major':''}">${esc(shortDate(r.date))}</span></div>`}).join('')}</div>`;}
function retentionChart(rows){if(!rows.length)return'<p class="report-empty">No review history in this period.</p>';const shown=rows.length>35?rows.filter((_,i)=>i%Math.ceil(rows.length/35)===0||i===rows.length-1):rows;return `<div class="retention-bars">${shown.map((r,index)=>`<div class="retention-col" title="${esc(shortDate(r.date))}: ${Math.round(r.rate*100)}%"><div class="retention-track"><span style="height:${Math.max(2,r.rate*100)}%"></span></div><small class="${majorTick(index,shown.length)?'axis-major':''}">${Math.round(r.rate*100)}%</small></div>`).join('')}</div>`;}
function render(){
 const {cards,history}=loaded;
 const s=reportSummary(cards,history,range),activity=dailyActivity(history,range),retention=dailyRetention(history,range),ratings=ratingBreakdown(history,range),future=upcomingReviews(cards,14),status=cardStatus(cards),rangeLabel=REPORT_RANGES.find(x=>x.value===range)?.label||range;
 document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===tab));
 host.innerHTML=`<section class="stack report-view">
  <div class="row report-actions"><button type="button" id="back-to-flashcards" class="text-link">← Cards</button><button type="button" id="refresh-flashcard-report" class="text-link">Refresh data</button></div>
  <div class="report-head"><div><div class="eyebrow">FLASHCARD REPORT</div><h2>How your cards are going</h2><p>Review activity and the next scheduled cards, in one place.</p></div><div class="report-ranges" aria-label="Reporting period">${REPORT_RANGES.map(x=>`<button type="button" class="${x.value===range?'active':''}" data-range="${x.value}" aria-pressed="${x.value===range}">${esc(x.label)}</button>`).join('')}</div></div>
  ${reportingOverview(s,future,rangeLabel)}
  <div class="report-section-head"><div class="eyebrow">LOOK CLOSER</div><h3>Activity and recall</h3></div>
  <div class="report-chart-grid"><article class="card report-card"><h4>Daily activity</h4><p>New cards and review attempts each study day · ${esc(rangeLabel)}</p>${activity.length?bars(activity,['new','reviewed']):'<p class="report-empty">No study activity in this period.</p>'}<div class="report-legend"><span><i class="new"></i>New</span><span><i class="reviewed"></i>Reviews</span></div></article>
  <article class="card report-card"><h4>Recall on reviews</h4><p>Hard, Good or Easy ratings on review attempts. New cards are excluded.</p>${retentionChart(retention)}</article></div>
  ${dailyNumbers(activity,retention,future)}
  <div class="report-chart-grid"><article class="card report-card"><h4>How reviews felt</h4><p>Rating shares across ${esc(rangeLabel.toLowerCase())}; ${ratings.total} review attempts.</p><div class="rating-grid">${['again','hard','good','easy'].map(k=>`<div class="rating-stat ${k}"><strong>${ratings.total?Math.round(ratings.percentages[k]*100):0}%</strong><span>${k[0].toUpperCase()+k.slice(1)}</span><small>${ratings.counts[k]} reviews</small></div>`).join('')}</div></article>
  <article class="card report-card"><h4>Cards now</h4><p>Current card states. Past states were not recorded, so this is a snapshot rather than a trend.</p><div class="status-grid">${[['New',status.new],['Learning',status.learning],['Longer intervals',status.mature],['Suspended',status.suspended]].map(([l,v])=>`<div><strong>${v}</strong><span>${l}</span></div>`).join('')}</div></article></div>
  <article class="card report-card report-future"><h4>Coming up</h4><p>Cards currently scheduled over 14 days. Overdue cards are included in today; daily batch limits may apply.</p>${bars(future,['count'],{labels:true,barClass:'upcoming'})}</article>
 </section>`;
 host.querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>{range=b.dataset.range;render();});
 host.querySelectorAll('#back-to-flashcards,[data-go-cards]').forEach(b=>b.addEventListener('click',()=>document.getElementById('flashcards-preview-tab')?.click()));
 document.getElementById('refresh-flashcard-report')?.addEventListener('click',()=>open(true));
}
async function open(fresh=false){host.innerHTML='<article class="card evidence-card"><h2>Loading reports…</h2></article>';const loading=host.firstElementChild;try{const data=await load({fresh});if(host.firstElementChild!==loading)return;loaded=data;render();}catch(e){if(host.firstElementChild!==loading)return;host.innerHTML=`<article class="card evidence-card"><h2>Reports unavailable</h2><p>${esc(e.message)}</p></article>`;}}
tab?.addEventListener('click',()=>open());

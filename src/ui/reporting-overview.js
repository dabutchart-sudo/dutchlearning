const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=value=>Math.max(0,Number(value)||0).toLocaleString('en-GB');

export function reportingOverview(summary,future,rangeLabel){
 const due=future[0]?.count||0;
 const hasReviews=summary.reviewed>0;
 const recall=summary.retention==null?'—':`${Math.round(summary.retention*100)}%`;
 const headline=hasReviews?`${number(summary.reviewed)} review attempts in ${rangeLabel.toLowerCase()}.`:`No reviews recorded in ${rangeLabel.toLowerCase()} yet.`;
 const explanation=hasReviews?`${recall} of review attempts were rated Hard, Good or Easy. A rating describes that attempt; it is not a test of every word you know.`:'Your recall rate appears after you review cards. New-card introductions do not count toward it.';
 return `<div class="report-overview"><article class="card report-hero"><div><div class="eyebrow">YOUR CARDS · ${esc(rangeLabel.toUpperCase())}</div><h3>${esc(headline)}</h3><p>${esc(explanation)}</p></div><button type="button" class="primary" data-go-cards>${due?'Open review batch':'Open Cards'}</button></article>
 <div class="report-at-glance"><article class="card report-due"><span class="eyebrow">DUE NOW</span><strong>${number(due)}</strong><p>Includes overdue cards. The daily review batch may be smaller.</p></article><article class="card"><span class="eyebrow">RECALL ON REVIEWS</span><strong>${recall}</strong><p>${hasReviews?`${number(summary.reviewed)} review attempts in this period; new cards excluded.`:'No review attempts in this period.'}</p></article><article class="card"><span class="eyebrow">NEW IN THIS PERIOD</span><strong>${number(summary.newCards)}</strong><p>Card introductions, separate from review attempts.</p></article><article class="card"><span class="eyebrow">LONGER INTERVALS</span><strong>${number(summary.mature)}</strong><p>Current cards scheduled more than 21 days apart, not a fluency score.</p></article></div></div>`;
}

export function dailyNumbers(activity,retention,future){
 const date=day=>new Date(`${day}T12:00:00`).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
 const table=(caption,heads,rows)=>`<div class="report-table-wrap"><table><caption class="sr-only">${esc(caption)}</caption><thead><tr>${heads.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 return `<details class="report-numbers"><summary>View daily numbers</summary>${activity.length?table('Card activity by day',['Day','New','Reviews'],activity.map(r=>[date(r.date),r.new,r.reviewed])):'<p>No activity recorded in this period.</p>'}${retention.length?table('Recall on reviews by day',['Day','Recalled','Attempts'],retention.map(r=>[date(r.date),r.correct,r.total])):''}</details>
 <details class="report-numbers"><summary>View upcoming review counts</summary>${table('Upcoming scheduled reviews',['Day','Cards due'],future.map(r=>[date(r.date),r.count]))}</details>`;
}

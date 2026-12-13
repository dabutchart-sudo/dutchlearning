export function flashcardBatchSummary(saved=[]){
 const rows=saved.filter(row=>row&&['again','hard','good','easy'].includes(String(row.rating).toLowerCase()));
 const reviews=rows.filter(row=>String(row.review_type).toLowerCase()!=='new');
 const newCards=rows.length-reviews.length;
 const recalled=reviews.filter(row=>String(row.rating).toLowerCase()!=='again').length;
 const again=reviews.length-recalled;
 const detail=reviews.length
  ?`${recalled} of ${reviews.length} review attempts rated Hard, Good or Easy. ${again} rated Again.`
  :'No review attempts in this batch. Recall appears after you review cards.';
 return `<div class="flashcard-batch-summary" aria-label="Saved batch results"><div class="eyebrow">THIS BATCH</div><div class="flashcard-batch-facts"><div><strong>${reviews.length}</strong><span>review attempts</span></div><div><strong>${newCards}</strong><span>new-card attempts</span></div></div><p>${detail}</p><small>These are your self-ratings, not a formal test score.</small></div>`;
}

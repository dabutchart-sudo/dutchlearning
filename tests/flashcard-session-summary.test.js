import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {flashcardBatchSummary} from '../src/ui/flashcard-session-summary.js';

test('batch summary separates saved review ratings from new-card attempts and retries',()=>{
 const html=flashcardBatchSummary([
  {review_type:'review',rating:'again'},
  {review_type:'review',rating:'hard'},
  {review_type:'review',rating:'good'},
  {review_type:'new',rating:'easy'},
  {review_type:'new',rating:'again'}
 ]);
 assert.match(html,/<strong>3<\/strong><span>review attempts<\/span>/);
 assert.match(html,/<strong>2<\/strong><span>new-card attempts<\/span>/);
 assert.match(html,/2 of 3 review attempts rated Hard, Good or Easy\. 1 rated Again/);
 assert.match(html,/self-ratings, not a formal test score/);
});
test('empty batch never invents a recall score, and completion uses only successful saves',()=>{
 assert.match(flashcardBatchSummary([]),/No review attempts in this batch/);
 const source=readFileSync(new URL('../src/ui/flashcards-preview.js',import.meta.url),'utf8');
 assert.match(source,/savedRatings:\[\]/);
 assert.match(source,/loaded\.history\.push\(result\.history\);\(session\.savedRatings \|\|= \[\]\)\.push\(result\.history\)/);
 assert.match(source,/flashcardBatchSummary\(session\.savedRatings\)/);
});

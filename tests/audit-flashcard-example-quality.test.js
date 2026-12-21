import test from 'node:test';
import assert from 'node:assert/strict';
import {auditFlashcardExamples} from '../scripts/audit-flashcard-example-quality.mjs';

test('private example triage counts candidate problems without claiming semantic correctness',()=>{
 const report=auditFlashcardExamples({cards:[
  {id:1,dutch:'ophouden',english:'to stop',partofword:'verb',dutch_sentence:'De regen houdt op.',english_sentence:'The rain stops.'},
  {id:2,dutch:'opgeven',english:'a) to state b) to give up',partofword:'verb',dutch_sentence:'a) Ik heb de gegevens opgegeven.',english_sentence:'a) I gave up the details.'},
  {id:3,dutch:'ingreep',english:'operation',partofword:'noun',dutch_sentence:'De ingreep is op de rÃ¶ntgenafdeling.',english_sentence:'The operation is in the X-ray department.'},
  {id:4,dutch:'fiets',english:'bicycle',dutch_sentence:'',english_sentence:''}
 ],cacheByCard:{1:{sentences:[{nl:'De regen stopt.',en:'The rain stops.'},{nl:'Het lawaai hield op.',en:'The noise stopped.'}]},4:[{nl:'',en:'Bicycle'}]}});
 assert.equal(report.cards,4);
 assert.equal(report.cachedPairs,3);
 assert.equal(report.categories.cachedTargetForm.count,1);
 assert.deepEqual(report.categories.cachedTargetForm.cardIds,['1']);
 assert.deepEqual(report.categories.originalEncoding.cardIds,['3']);
 assert.deepEqual(report.categories.missingOriginal.cardIds,['4']);
 assert.deepEqual(report.categories.labelledPolysemy.cardIds,['2']);
 assert.equal(report.categories.invalidCachedPair.count,1);
 assert.equal(report.categories.originalTargetForm.count,0,'a wrong translation still passes a lexical check');
 assert.doesNotMatch(JSON.stringify(report),/details|rÃ¶ntgen|stopt/u,'output must not include private example text');
});

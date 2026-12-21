import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {examplePairFingerprint,indexExampleApprovals,trialExampleForCard} from '../src/engine/flashcard-example-approvals.js';
import {loadFlashcardExampleApprovals} from '../src/ui/flashcard-example-approvals.js';

const card={id:42,dutch:'lopen',english:'to walk',dutch_sentence:'Wij lopen naar huis.',english_sentence:'We walk home.'};
const storage=()=>{const data=new Map();return{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};};
const row=async(status='accepted')=>({card_id:'42',pair_sha256:await examplePairFingerprint(card),status});

test('exact approved pair is optional; a card or translation edit invalidates it',async()=>{
 const approvals=await indexExampleApprovals([card],[await row()]);
 const decision=approvals.get('42');
 assert.equal(trialExampleForCard(card,decision).nl,card.dutch_sentence);
 for(const change of [{dutch:'wandelen'},{english:'to stroll'},{dutch_sentence:'Wij lopen snel naar huis.'},{english_sentence:'We go home.'},{id:43}]){
  assert.equal(trialExampleForCard({...card,...change},decision),null,JSON.stringify(change));
 }
 assert.equal(trialExampleForCard(card,(await indexExampleApprovals([card],[await row('hold')])).get('42')),null);
 assert.equal(trialExampleForCard(card,(await indexExampleApprovals([card],[await row('rejected')])).get('42')),null);
 assert.equal(trialExampleForCard(card,(await indexExampleApprovals([card],[{...await row(),pair_sha256:'a'.repeat(64)}])).get('42')),null);
});

test('successful server status supersedes cache, offline retains it, missing table clears it',async()=>{
 const cache=storage(),base='https://example.test',key='anon',cached=async()=>loadFlashcardExampleApprovals([card],{base,key,storage:cache,fetchImpl});
 let fetchImpl=async()=>({ok:true,status:200,json:async()=>[await row()]});
 assert.equal(trialExampleForCard(card,(await cached()).get('42')).source,'reviewed-card');
 fetchImpl=async()=>{throw Error('offline');};
 assert.equal(trialExampleForCard(card,(await cached()).get('42')).source,'reviewed-card');
 fetchImpl=async()=>({ok:true,status:200,json:async()=>[await row('hold')]});
 assert.equal(trialExampleForCard(card,(await cached()).get('42')),null);
 fetchImpl=async()=>({ok:true,status:200,json:async()=>[]});
 assert.equal((await cached()).size,0);
 fetchImpl=async()=>({ok:true,status:200,json:async()=>[await row()]});
 await cached();
 fetchImpl=async()=>({ok:false,status:404});
 assert.equal((await cached()).size,0);
 fetchImpl=async()=>({ok:true,status:200,json:async()=>[await row()]});
 await cached();
 fetchImpl=async()=>({ok:false,status:403});
 assert.equal((await cached()).size,0);
 fetchImpl=async()=>{throw Error('offline');};
 assert.equal((await cached()).size,0);
});

test('trial stays scoped to reviewed cards and the runtime UI omits an uncertain hint',async()=>{
 const decisions=await indexExampleApprovals([card,{...card,id:43}], [await row('hold')]);
 assert.equal(decisions.has('42'),true);
 assert.equal(decisions.has('43'),false);
 for(const path of ['../src/ui/flashcards-preview.js','../src/ui/flashcard-sandbox.js']){
  const source=readFileSync(new URL(path,import.meta.url),'utf8');
  assert.match(source,/trialExampleForCard\(c,approval\)\|\|\{nl:'',en:''\}/);
  assert.match(source,/if\(approval\)/);
 }
 const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 assert.match(sw,/flashcard-example-approvals\.js/);
 const sql=readFileSync(new URL('../supabase/migrations/20261221_flashcard_example_approvals.sql',import.meta.url),'utf8');
 assert.match(sql,/revoke all .* from public, anon, authenticated/i);
 assert.match(sql,/grant select \(card_id, pair_sha256, status\)/i);
 assert.doesNotMatch(sql,/grant (insert|update|delete)/i);
});

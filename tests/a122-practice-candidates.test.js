import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerPacks} from '../src/content/registry.js';
import {normalize,tokens} from '../src/engine/util.js';
import {a122PracticeCandidates} from '../src/content/a122-practice-candidates.js';

const content=registerPacks([JSON.parse(readFileSync(new URL('../src/content/foundation-a1.json',import.meta.url),'utf8'))]);
const position=content.concepts.findIndex(x=>x.id==='A1.22');
const through=new Set(content.concepts.slice(0,position+1).map(x=>x.id));
const prior=content.sentences.filter(x=>x.pool==='practice'&&through.has(x.concept));
const proof=content.sentences.filter(x=>x.pool==='proof'&&x.concept==='A1.22');

test('A1.22 preview candidates introduce vocabulary gradually and keep the unresolved proof coverage visible',()=>{
 const seen=new Set(content.sentences.map(x=>normalize(x.nl)));
 const familiar=new Set(prior.flatMap(x=>tokens(x.nl)));
 const initiallyUncovered=proof.filter(x=>tokens(x.nl).some(word=>!familiar.has(word))).length;
 assert.equal(initiallyUncovered,21);
 assert.equal(a122PracticeCandidates.length,15);
 for(const row of a122PracticeCandidates){
  assert.ok(row.nl&&row.en&&row.id);
  assert.equal(row.concept,'A1.22');assert.equal(row.pool,'practice');
  const key=normalize(row.nl);assert.ok(!seen.has(key),`${row.id} collides with course text`);seen.add(key);
  const introduced=[...new Set(tokens(row.nl).filter(word=>!familiar.has(word)))];
  assert.ok(introduced.length<=2,`${row.id} introduces ${introduced.join(', ')}`);
  const sample=new Set(tokens(row.nl));
  const closest=Math.max(...proof.map(item=>{
   const other=new Set(tokens(item.nl));
   return [...sample].filter(word=>other.has(word)).length/new Set([...sample,...other]).size;
  }));
  assert.ok(closest<.7,`${row.id} is too close to an A1.22 proof sentence`);
  tokens(row.nl).forEach(word=>familiar.add(word));
 }
 const uncovered=proof.filter(x=>tokens(x.nl).some(word=>!familiar.has(word)));
 assert.equal(uncovered.length,3);
 assert.deepEqual([...new Set(uncovered.flatMap(x=>tokens(x.nl).filter(word=>!familiar.has(word))))].sort(),['draai','draaien']);
});

test('A1.22 candidates are cached for the standalone activity without registering them in Learning',()=>{
 for(const file of ['../src/content/registry.js','../index.html','../src/ui/app.js'])
  assert.doesNotMatch(readFileSync(new URL(file,import.meta.url),'utf8'),/a122-practice-candidates/);
 assert.ok(a122PracticeCandidates.every(row=>!content.byId[row.id]));
});

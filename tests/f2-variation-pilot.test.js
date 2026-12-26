import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerPacks} from '../src/content/registry.js';
import {normalize,tokens} from '../src/engine/util.js';
import {f2VariationCandidates} from '../src/content/f2-variation-pilot.js';
import {freshState} from '../src/engine/learner.js';
import {coursePage} from '../src/ui/course-overview.js';
import {SENTENCE_VARIETY_PATH,sentenceVarietyContext} from '../preview/variation-release.js';

const pack=JSON.parse(readFileSync(new URL('../src/content/foundation-a1.json',import.meta.url),'utf8'));
const content=registerPacks([pack]);

test('pilot candidates recombine only F2 practice words and do not reuse course text',()=>{
 const familiar=new Set(content.sentences.filter(x=>x.concept==='F2'&&x.pool==='practice').flatMap(x=>tokens(x.nl)));
 const corpus=new Set(content.sentences.map(x=>normalize(x.nl)));
 const ids=new Set(),seen=new Set();
 assert.equal(f2VariationCandidates.length,5);
 for(const row of f2VariationCandidates){
  assert.ok(row.id&&row.en&&row.nl&&row.focus);
  assert.ok(!ids.has(row.id));ids.add(row.id);
  assert.ok(!seen.has(normalize(row.nl)));seen.add(normalize(row.nl));
  assert.ok(!corpus.has(normalize(row.nl)),`${row.id} reuses a registered sentence`);
  assert.deepEqual(tokens(row.nl).filter(word=>!familiar.has(word)),[],`${row.id} introduces a new token`);
 }
});

test('sentence variety stays outside registered course and proof selection',()=>{
 const source=readFileSync(new URL('../preview/variation-pilot.html',import.meta.url),'utf8');
 assert.match(source,/f2-variation-pilot\.js/);
 assert.match(source,/a122-practice-candidates\.js/);
 assert.match(source,/Skip sentence/);
 assert.doesNotMatch(source,/localStorage|sessionStorage|indexedDB|fetch\s*\(|sendBeacon/);
 assert.doesNotMatch(readFileSync(new URL('../src/content/registry.js',import.meta.url),'utf8'),/f2-variation-pilot/);
 assert.doesNotMatch(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/variation-pilot/);
 assert.doesNotMatch(source,/submit\(|createRepository|prepareQuestion/);
 assert.ok(f2VariationCandidates.every(row=>!content.byId[row.id]));
});

test('only Learn links to the trial and rendering it preserves learner state',()=>{
 const today='2026-12-26';
 const state=freshState(content,new Date(today+'T12:00:00'));
 const before=structuredClone(state);
 assert.ok(coursePage(state,content,{today}).includes(`href="${SENTENCE_VARIETY_PATH}">Optional sentence variety</a>`));
 assert.doesNotMatch(coursePage(state,content,{today,pane:'evidence'}),/Optional sentence variety/);
 assert.deepEqual(state,before);
});

test('the production trial has a reversible route and a separate development context',()=>{
 const live=new URL('https://dabutchart-sudo.github.io/dutchlearning/preview/variation-pilot.html');
 assert.equal(sentenceVarietyContext(live),'practice');
 assert.equal(sentenceVarietyContext(live,false),null);
 assert.equal(sentenceVarietyContext(new URL('/preview/variation-pilot.html',live)),null);
 assert.equal(sentenceVarietyContext(new URL('http://127.0.0.1:8794/preview/variation-pilot.html')),'preview');
});

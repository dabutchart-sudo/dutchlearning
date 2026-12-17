import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createFlashcardDataLoader} from '../src/ui/flashcard-data.js';

function fixture(cardCount=5159, historyCount=14485) {
  let time=1000, requests=0, fail=false;
  const rows={
    cards:Array.from({length:cardCount},(_,i)=>({id:i+1,type:'review'})),
    reviewhistory:Array.from({length:historyCount},(_,i)=>({id:i+1,cardid:i%cardCount+1}))
  };
  const loader=createFlashcardDataLoader({
    now:()=>time,
    config:async()=>({SUPABASE_URL:'https://example.test',SUPABASE_ANON_KEY:'test'}),
    fetchImpl:async(url,{headers})=>{
      requests++;
      if(fail)return{ok:false,status:503};
      const table=new URL(url).pathname.split('/').pop();
      const [from,to]=headers.Range.split('-').map(Number);
      return{ok:true,json:async()=>rows[table].slice(from,to+1)};
    }
  });
  return{loader,get requests(){return requests;},advance:ms=>time+=ms,setFailure:value=>fail=value};
}

test('overview then report share a short-lived full collection without dropping history',async()=>{
  const f=fixture();
  const overview=await f.loader.load();
  const report=await f.loader.load();
  assert.equal(overview,report);
  assert.equal(overview.cards.length,5159);
  assert.equal(overview.history.length,14485);
  assert.equal(f.requests,21);
  f.advance(15000);
  assert.notEqual(await f.loader.load(),overview);
  assert.equal(f.requests,42);
});

test('concurrent navigation deduplicates reads; a successful write invalidates the snapshot',async()=>{
  const f=fixture(1000,1000);
  const [a,b]=await Promise.all([f.loader.load(),f.loader.load()]);
  assert.equal(a,b);
  assert.equal(f.requests,4);
  f.loader.invalidate();
  assert.notEqual(await f.loader.load(),a);
  assert.equal(f.requests,8);
  await f.loader.load({fresh:true});
  assert.equal(f.requests,12);
});

test('failed reads are not cached, and a retry can recover',async()=>{
  const f=fixture(1,1);
  f.setFailure(true);
  await assert.rejects(f.loader.load(),/Could not read/);
  f.setFailure(false);
  const data=await f.loader.load();
  assert.equal(data.cards.length,1);
  assert.equal(data.history.length,1);
  assert.equal(f.requests,4);
});

for(const explicitRefresh of [false,true])test(`invalidation during a pending read returns current data${explicitRefresh?' to an explicit refresh':''}`,async()=>{
 let version=1,requests=0,release;
 const gate=new Promise(resolve=>release=resolve);
 const loader=createFlashcardDataLoader({
  config:async()=>({SUPABASE_URL:'https://example.test',SUPABASE_ANON_KEY:'test'}),
  fetchImpl:async()=>{requests++;const snapshot=version;if(snapshot===1)await gate;return{ok:true,json:async()=>[{id:snapshot}]};}
 });
 const earlier=loader.load();await new Promise(resolve=>setImmediate(resolve));
 loader.invalidate();version=2;
 const refreshed=explicitRefresh?loader.load({fresh:true}):null;
 release();
 if(refreshed)assert.equal((await refreshed).cards[0].id,2);
 const current=await earlier;
 assert.equal(current.cards[0].id,2,'a write-invalidated result must never render the older snapshot');
 assert.equal(current.history[0].id,2);
 assert.equal(await loader.load(),current);
 assert.equal(requests,4,'one superseded read and one shared current read');
});

test('Cards and report use the same loader and provide an immediate report refresh',()=>{
  const overview=readFileSync(new URL('../src/ui/flashcards-preview.js',import.meta.url),'utf8');
  const report=readFileSync(new URL('../src/ui/reporting.js',import.meta.url),'utf8');
  assert.match(overview,/const loadFlashcards=loadFlashcardData/);
  assert.match(overview,/invalidateFlashcardData\(\);Object.assign\(original,result.card\)/);
  assert.match(overview,/invalidateFlashcardData\(\);Object.assign\(card,patch\)/);
  assert.match(report,/const load=loadFlashcardData/);
  assert.match(report,/refresh-flashcard-report/);
  assert.match(report,/const data=await load\(\{fresh\}\)/);
  const worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
  assert.match(worker,/\.\/src\/ui\/flashcard-data\.js/);
});

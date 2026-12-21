import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function root(){let html='';return{firstElementChild:null,get innerHTML(){return html;},set innerHTML(value){html=value;this.firstElementChild={};}};}
for(const view of ['cards','report'])for(const departed of [false,true])for(const fails of [false,true])test(`${view} ${fails?'failure':'success'} ${departed?'cannot replace a later destination':'still updates its own loading screen'}`,async()=>{
 const host=root();let resolve,reject,rendered=0;
 const pending=new Promise((yes,no)=>{resolve=yes;reject=no;});
 const context={host,contentEl:host,message:{innerHTML:''},loaded:null,
  document:{body:{classList:{remove(){}}},querySelector:()=>({removeAttribute(){}}),querySelectorAll:()=>[]},
  load:()=>pending,loadFlashcards:()=>pending,loadCourseContent:async()=>({}),loadFlashcardExampleApprovals:async()=>new Map(),flashcardsStatus(){},
  render:()=>{rendered++;host.innerHTML='loaded view';},navigator:{onLine:true},esc:value=>value};
 const source=readFileSync(new URL(`../src/ui/${view==='cards'?'flashcards-preview':'reporting'}.js`,import.meta.url),'utf8');
 const start=source.indexOf(view==='cards'?'async function openPreview(':'async function open(fresh=false)');
 const end=source.indexOf(view==='cards'?'if(tab){':'tab?.addEventListener',start);
 const run=vm.runInNewContext(`(${source.slice(start,end).trim()})`,context);
 const completion=run();if(departed)host.innerHTML='Home is the newer destination';
 if(fails)reject(Error('Synthetic network failure'));else resolve({cards:[],history:[]});
 await completion;
 if(departed){assert.equal(host.innerHTML,'Home is the newer destination');assert.equal(rendered,0);}
 else if(fails){assert.match(host.innerHTML,/Synthetic network failure/);assert.equal(rendered,0);}
 else{assert.equal(host.innerHTML,'loaded view');assert.equal(rendered,1);}
});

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

test('a late example approval lookup cannot replace a newer Cards snapshot',async()=>{
 const host=root(),requests=[],rendered=[];
 const source=readFileSync(new URL('../src/ui/flashcards-preview.js',import.meta.url),'utf8');
 const start=source.indexOf('async function openPreview('),end=source.indexOf('if(tab){',start);
 const context={contentEl:host,message:{innerHTML:''},loaded:null,exampleApprovals:null,
  document:{body:{classList:{remove(){}}},querySelector:()=>({removeAttribute(){}}),querySelectorAll:()=>[]},
  loadFlashcards:async()=>({cards:[{id:requests.length+1}]}),loadCourseContent:async()=>({}),
  loadFlashcardExampleApprovals:cards=>new Promise(resolve=>requests.push({cards,resolve})),flashcardsStatus(){},
  render:data=>{rendered.push(data);host.innerHTML='loaded view';},navigator:{onLine:true},esc:value=>value};
 const open=vm.runInNewContext(`(${source.slice(start,end).trim()})`,context);
 const first=open();await new Promise(resolve=>setImmediate(resolve));
 const second=open();await new Promise(resolve=>setImmediate(resolve));
 requests[1].resolve(new Map([['2',{status:'hold'}]]));await second;
 requests[0].resolve(new Map([['1',{status:'accepted'}]]));await first;
 assert.equal(rendered.length,1);
 assert.equal(context.loaded.cards[0].id,2);
 assert.equal(context.exampleApprovals.get('2').status,'hold');
});

test('leaving Cards during sandbox approval loading cannot open the sandbox later',async()=>{
 const host=root();host.innerHTML='Cards overview';
 const button={disabled:false};let resolveApprovals,rendered=0;
 const pending=new Promise(resolve=>{resolveApprovals=resolve;});
 const context={content:host,sandbox:null,document:{getElementById:()=>button},
  loadSnapshot:async()=>({cards:[{id:1,type:'new'}],history:[]}),dayKey:()=> '2026-12-21',addDays:date=>date,
  config:()=>({maxNew:5}),adjustedMaxNew:()=>5,remainingNewCards:()=>5,buildFlashcardQueue:cards=>cards,
  confirm:()=>true,alert:()=>assert.fail('Unexpected sandbox error'),loadFlashcardExampleApprovals:()=>pending,
  renderSandboxCard:()=>{rendered++;}};
 const source=readFileSync(new URL('../src/ui/flashcard-sandbox.js',import.meta.url),'utf8');
 const start=source.indexOf('async function startSandbox('),end=source.indexOf('function current()',start);
 const open=vm.runInNewContext(`(${source.slice(start,end).trim()})`,context);
 const completion=open();await new Promise(resolve=>setImmediate(resolve));
 host.innerHTML='Home';resolveApprovals(new Map());await completion;
 assert.equal(context.sandbox,null);assert.equal(rendered,0);assert.equal(button.disabled,false);
});

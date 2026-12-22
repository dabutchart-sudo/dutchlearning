import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/ui/app.js');
const settingsSource=app.slice(app.indexOf('function renderSettings('),app.indexOf('async function init('));

function settingsFixture(dev=false){
 const el={innerHTML:''},controls={listening:{},speaking:{},import:{}},handlers={},messages=[],imports=[];
 const state={settings:{listening:false,speaking:true,dailyListenSpeakBeats:true},migration:null};
 let confirmed=true,renders=0;
 const repo={import:text=>{imports.push(text);return state;}};
 const context={el,state,dev,repo,content:{concepts:[{id:'F1',title:'Foundation'}]},
  canUseServerListen:()=>true,dutchVoice:()=>null,esc:String,
  button:(id,label)=>`<button id="${id}">${label}</button>`,on:(id,fn)=>{handlers[id]=fn;},
  document:{getElementById:id=>controls[id]},transaction:async fn=>fn(state),
  confirm:()=>confirmed,notify:message=>messages.push(message),render:()=>renders++};
 vm.createContext(context);vm.runInContext(`${settingsSource}\nrenderSettings();`,context);
 return {el,controls,handlers,messages,imports,state,context,setConfirmation:value=>{confirmed=value;},get renders(){return renders;}};
}

test('Settings groups existing preferences, recovery and account entry points without writing state',async()=>{
 const f=settingsFixture();
 const headings=['settings-learning-title','settings-accessibility-title','settings-account-title','settings-data-title','settings-advanced-title'];
 let previous=-1;
 for(const heading of headings){const position=f.el.innerHTML.indexOf(`id="${heading}"`);assert.ok(position>previous,heading);previous=position;}
 for(const id of ['listening','speaking','settings-flashcards','settings-account-panel','export','import','settings-sync-details','settings-reset','settings-developer']){
  assert.equal(f.el.innerHTML.split(`id="${id}"`).length,2,id);
 }
 assert.match(f.el.innerHTML,/href="https:\/\/dabutchart-sudo\.github\.io\/flashcards\/"/);
 assert.deepEqual(f.state.settings,{listening:false,speaking:true,dailyListenSpeakBeats:true});
 assert.match(f.el.innerHTML,/id="listening" type="checkbox"\s*>/);
 assert.match(f.el.innerHTML,/id="speaking" type="checkbox" checked/);
 await f.controls.listening.onchange({target:{checked:true}});
 assert.deepEqual(f.state.settings,{listening:true,speaking:true,dailyListenSpeakBeats:true});
 await f.controls.speaking.onchange({target:{checked:false}});
 assert.deepEqual(f.state.settings,{listening:true,speaking:false,dailyListenSpeakBeats:true});
});

test('developer tools are collapsed in normal Settings and live reset is absent from sandbox Settings',()=>{
 const normal=settingsFixture(),sandbox=settingsFixture(true);
 assert.match(normal.el.innerHTML,/<details id="settings-developer"\s*>/);
 assert.doesNotMatch(normal.el.innerHTML,/id="(?:jump|reset-sandbox|next-day)"/);
 assert.match(sandbox.el.innerHTML,/<details id="settings-developer" open>/);
 assert.match(sandbox.el.innerHTML,/Return to real learning/);
 assert.match(sandbox.el.innerHTML,/Export sandbox progress/);
 assert.match(sandbox.el.innerHTML,/id="reset-sandbox"/);
 assert.doesNotMatch(sandbox.el.innerHTML,/id="settings-reset"/);
});

test('cancelled import is repeatable and a pending sandbox import cannot target a different repository',async()=>{
 const f=settingsFixture(true);
 let reads=0,finish;
 const file={text:()=>{reads++;return new Promise(resolve=>{finish=resolve;});}};
 const event={target:{files:[file],value:'backup.json'}};
 f.setConfirmation(false);await f.controls.import.onchange(event);
 assert.equal(reads,0);assert.equal(event.target.value,'');assert.equal(f.imports.length,0);
 f.setConfirmation(true);
 const pending=f.controls.import.onchange(event);
 const realWrites=[];f.context.dev=false;f.context.repo={import:text=>{realWrites.push(text);return f.state;}};
 finish('synthetic-backup');await pending;
 assert.equal(f.imports.length,0);assert.equal(realWrites.length,0);assert.equal(f.renders,0);
 assert.match(f.messages[0],/learning environment changed/);
 await f.controls.import.onchange({target:{files:[{text:async()=> 'confirmed-backup'}],value:'backup.json'}});
 assert.deepEqual(realWrites,['confirmed-backup']);assert.equal(f.renders,1);
});

test('Settings injectors use their explicit groups and preserve the reset and development guards',()=>{
 const flashcards=read('../src/ui/flashcard-settings.js'),sync=read('../src/ui/v51.js'),reset=read('../src/ui/learning-reset.js'),gallery=read('../src/ui/question-type-gallery.js');
 assert.match(flashcards,/querySelector\('#settings-flashcards'\)/);
 for(const key of ['dfc_max_new','dutch_flashcards_review_target','dutch_flashcards_ret_threshold'])assert.ok(flashcards.includes(key),key);
 assert.match(sync,/querySelector\('#settings-account-panel'\)/);
 assert.match(reset,/querySelector\('#settings-reset'\)/);
 assert.match(reset,/createElement\('details'\)/);
 assert.ok(reset.indexOf('if(!ok)return;')<reset.indexOf('.resetLearning()'));
 assert.match(reset,/querySelector\('\.debug-banner'\)/);
 assert.match(gallery,/classifyOrigin\(globalThis\.location\?\.hostname\|\|''\)!=='production'/);
 assert.match(gallery,/querySelector\('#settings-developer'\)/);
 assert.match(gallery,/getElementById\('settings-tab'\)\?\.click\(\)/);
});

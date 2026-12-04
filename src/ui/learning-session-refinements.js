import {registerPacks} from '../content/registry.js';
import {activeConcept,dailyProofOffer,teachConcept,markWordsTaught,canChooseUnansweredMastery} from '../engine/learner.js';
import {createRepository} from '../engine/persistence.js';
import {dayKey} from '../engine/util.js';
import {sessionVocabulary,briefingDone,rememberBriefing,shouldShowSessionBriefing} from '../engine/session-briefing.js';

let content=null,repo=null,autoSkipping=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inSandbox=()=>!!document.querySelector('.debug-banner');

function installLayoutRules(){
 const style=document.createElement('style');
 style.textContent=`
  .session .question-card{min-height:0}
  .session .question-card.session-briefing{min-height:0}
  .session-briefing .vocabulary-list{flex:1 1 auto;min-height:0;max-height:min(360px,42dvh);overflow:auto;-webkit-overflow-scrolling:touch}
  .correction-instruction{margin:-10px 0 4px;color:var(--muted);font-size:.9rem}
  @media(max-width:520px){.session .question-card,.session .question-card.session-briefing{min-height:0}}
 `;
 document.head.appendChild(style);
}

async function loadContent(){
 const manifestURL=new URL('../content/packs.json',import.meta.url);
 const response=await fetch(manifestURL);if(!response.ok)throw Error('Course content unavailable');
 const manifest=await response.json();
 const packs=await Promise.all(manifest.packs.map(async path=>{const r=await fetch(new URL(path,manifestURL));if(!r.ok)throw Error('Course pack unavailable');return r.json()}));
 return registerPacks(packs);
}

function vocabularyHTML(words){return `<div class="vocabulary-list">${words.map(w=>`<div class="row"><strong lang="nl">${esc(w.nl)}</strong><span>${esc(w.en)}${w.mature?' <span class="pill">Mature card</span>':''}</span></div>`).join('')}</div>`;}

function showBriefing(conceptId,{onContinue}){
 const words=sessionVocabulary(content,conceptId),date=dayKey(new Date());
 document.body.classList.add('session-active');
 document.querySelector('footer')?.setAttribute('aria-hidden','true');
 const host=document.getElementById('content');if(!host)return;
 host.innerHTML=`<section class="session stack"><article class="card question-card session-briefing"><span class="direction">Vocabulary briefing · not scored</span><h2>Words for today’s practice</h2><p>Review these once now. Their translations will not be shown immediately before individual questions. Today’s 20 includes one listening question from this topic. Speaking, if switched on, is one spoken sentence you can skip and type.</p>${vocabularyHTML(words)}<p id="session-briefing-error" class="error-message" role="alert" hidden></p><div class="actions"><button id="session-briefing-continue" class="primary">Start practice</button></div></article></section>`;
 document.getElementById('session-briefing-continue')?.addEventListener('click',async()=>{
  const errorBox=document.getElementById('session-briefing-error');
  if(errorBox){errorBox.hidden=true;errorBox.textContent='';}
  try{
   const state=repo.load();
   markWordsTaught(state,{vocabulary:words},date);
   repo.save(state);
   rememberBriefing(localStorage,date,conceptId);
   await onContinue();
  }catch(error){
   if(errorBox){
    errorBox.textContent=error?.name==='QuotaExceededError'?'This browser is out of storage, so practice could not start. Your existing progress has not been cleared. Export a backup in Settings before clearing any browser data.':`Practice could not start: ${error?.message||String(error)}`;
    errorBox.hidden=false;
   }
  }
 });
}

function currentState(){try{return repo?.load()||null}catch{return null}}
function briefingNeeded(state,date,conceptId,{proofReady=false,practiceChosen=false}={}){
 return shouldShowSessionBriefing({dailyCount:state.daily.count,lessonAcknowledged:state.progress[conceptId]?.lessonAcknowledged,alreadyShown:briefingDone(localStorage,date,conceptId),proofReady,practiceChosen});
}

function adjustCorrectionScreen(){
 const qType=document.querySelector('.q-type');
 if(!qType||!['Correct the Dutch sentence','Type the missing letters'].includes(qType.textContent.trim()))return;
 // This function runs from a child-list MutationObserver. Replacing an already-correct
 // label would create another child-list mutation and recursively trigger the observer.
 if(qType.textContent.trim()!=='Type the missing letters')qType.textContent='Type the missing letters';
 const prompt=document.querySelector('.question-card .prompt');
 if(prompt&&!prompt.dataset.separatedBlanks){
  prompt.textContent=prompt.textContent.replace(/_+/g,run=>run.split('').join(' '));
  prompt.dataset.separatedBlanks='true';
 }
 const input=document.getElementById('typed-answer');
 if(input){input.placeholder='Missing letters only';input.setAttribute('aria-label','Missing letters only');}
 if(!document.querySelector('.correction-instruction'))prompt?.insertAdjacentHTML('afterend','<p class="correction-instruction">Type only the missing letters — one letter for each blank.</p>');
}

function skipMidSessionReminder(){
 if(autoSkipping||inSandbox())return;
 const direction=document.querySelector('.question-card .direction');
 const button=document.getElementById('words-learned');
 if(!direction||!button||!direction.textContent.includes('Vocabulary reminder'))return;
 const state=currentState();
 if(!state||state.daily.count===0)return;
 autoSkipping=true;
 requestAnimationFrame(()=>{button.click();setTimeout(()=>{autoSkipping=false},0)});
}

function observe(){
 const observer=new MutationObserver(()=>{adjustCorrectionScreen();skipMidSessionReminder();});
 observer.observe(document.getElementById('content'),{subtree:true,childList:true});
 adjustCorrectionScreen();
}

function interceptClicks(){
 document.addEventListener('click',event=>{
  if(inSandbox())return;
  const practice=event.target.closest?.('#gate-practice,[data-course-practice]');
  if(practice){
   const state=currentState();if(!state||state.proof&&!canChooseUnansweredMastery(state))return;
   const date=dayKey(new Date()),conceptId=activeConcept(state,content,date);
   if(briefingNeeded(state,date,conceptId,{proofReady:true,practiceChosen:true})){
    // The detached button keeps app.js's direct listener and cannot re-enter this document handler.
    event.preventDefault();event.stopImmediatePropagation();showBriefing(conceptId,{onContinue:()=>practice.click()});
   }
   return;
  }
  const start=event.target.closest?.('#start,#start-course,[data-course-start]');
  if(start){
   const state=currentState();if(!state||state.proof)return;
   const date=dayKey(new Date()),conceptId=activeConcept(state,content,date);
   const proofReady=!!dailyProofOffer(state,content,new Date())?.canStartToday;
   if(briefingNeeded(state,date,conceptId,{proofReady})){
    event.preventDefault();event.stopImmediatePropagation();showBriefing(conceptId,{onContinue:()=>start.click()});
   }
   return;
  }
  const learned=event.target.closest?.('#learned');
  if(learned&&/let.?s practise/i.test(learned.textContent)){
   const state=currentState();if(!state)return;
   const date=dayKey(new Date()),conceptId=activeConcept(state,content,date);
   if(briefingDone(localStorage,date,conceptId))return;
   event.preventDefault();event.stopImmediatePropagation();
   teachConcept(state,conceptId,content,{acknowledge:true});repo.save(state);showBriefing(conceptId,{onContinue:()=>learned.click()});
  }
 },true);
}

async function init(){
 try{
  installLayoutRules();
  content=await loadContent();repo=createRepository(localStorage,content);
  interceptClicks();observe();
 }catch(error){console.warn('Learning session refinements unavailable',error);}
}

init();

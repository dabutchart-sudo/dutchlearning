import { createClient, isAuthSessionMissingError } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import {registerPacks} from '../content/registry.js';
import {applyLearningSync,attemptMergeBase,mergeRemoteAttempts,preserveSavedLearningAnswers} from '../engine/learning-sync.js';
import {readLocalState,writeLocalState} from '../engine/recovery-storage.js';

const SUPABASE_URL='https://dntitlrtvkgisxwqjxch.supabase.co';
const SUPABASE_KEY='sb_publishable_0QmYB4lwmjfJLkY3pH5dCQ_EVKC47Lb';
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let syncing=false,lastRevision=-1;

const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localState=()=>{try{return readLocalState(localStorage)}catch{return null}};
const setStatus=(text,kind='checking')=>{
 const footer=document.querySelector('#offline-status');if(footer)footer.textContent=text;
 document.dispatchEvent(new CustomEvent('zin:sync-status',{detail:{kind,text}}));
};

function injectSyncPanel(){
 const settings=document.querySelector('#settings-account-panel');if(!settings||settings.querySelector('#v51-sync'))return;
 const panel=document.createElement('section');panel.id='v51-sync';panel.className='sync-panel';panel.innerHTML='<div id="v51-sync-body"><p class="muted small">Checking sign-in…</p></div>';
 settings.replaceChildren(panel);renderSyncPanel();
}

async function renderSyncPanel(){
 // Turn on only after the production Auth email template includes the code.
 const learningEmailCodeEnabled=false;
 const body=document.querySelector('#v51-sync-body');if(!body)return;
 const {data:{user},error}=await supabase.auth.getUser();
 if(document.querySelector('#v51-sync-body')!==body)return;
 if(error&&!isAuthSessionMissingError(error)){console.warn('Supabase auth:',error);body.innerHTML='<p class="muted small">Sign-in could not be checked. Your Learning answers remain on this device; try again when connected.</p>';return;}
 if(user){
   body.innerHTML=`<p class="small sync-good">✓ Signed in as <strong>${escapeHtml(user.email||'your account')}</strong></p><p class="muted small">Progress is saved locally immediately and synced after answers, when the app opens, and when it comes back online.</p><div class="assist-row"><button class="secondary" id="sync-now">Sync now</button><button class="secondary" id="sync-out">Sign out</button></div><p id="sync-message" class="muted small" role="status"></p>`;
   document.querySelector('#sync-now').onclick=()=>syncNow(true);
   document.querySelector('#sync-out').onclick=async()=>{await supabase.auth.signOut();location.reload()};
 }else{
   if(learningEmailCodeEnabled){
     const {createLearningEmailCode,mountLearningEmailCode}=await import('./learning-email-code.js');
     if(document.querySelector('#v51-sync-body')!==body)return;
     mountLearningEmailCode(body,createLearningEmailCode(supabase.auth),{storage:localStorage});
     return;
   }
   body.innerHTML='<p class="muted small">Sync is currently off. Your progress is safe on this device, but it will not appear on another device until you sign in.</p><label for="sync-email">Email address</label><input id="sync-email" class="input" type="email" autocomplete="email"><div class="spaced"><button class="primary" id="sync-signin">Email me a sign-in link</button></div><p id="sync-message" class="muted small" role="status"></p>';
   document.querySelector('#sync-signin').onclick=async()=>{const email=document.querySelector('#sync-email').value.trim();if(!email)return;const msg=document.querySelector('#sync-message');msg.textContent='Sending sign-in link…';const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.href.split('#')[0]}});msg.textContent=error?error.message:'Check your email for the sign-in link.'};
 }
}

let courseContent=null;
async function course(){
 if(courseContent)return courseContent;
 const manifestURL=new URL('../content/packs.json',import.meta.url);
 const response=await fetch(manifestURL);
 if(!response.ok)throw Error('The course could not load for sync.');
 const manifest=await response.json();
 const packs=await Promise.all(manifest.packs.map(async path=>{
  const r=await fetch(new URL(path,manifestURL));
  if(!r.ok)throw Error('A course pack could not load for sync.');
  return r.json();
 }));
 courseContent=registerPacks(packs);
 return courseContent;
}

async function pushAttempts(user,state){
 const rows=(state.attempts||[]).filter(a=>/^[0-9a-f-]{36}$/i.test(a.id||'')).map(a=>({
   id:a.id,user_id:user.id,attempted_at:a.occurredAt||new Date().toISOString(),day:a.date,concept_id:a.concept,direction:a.direction,exercise_type:a.kind,phase:a.phase,source_id:a.sourceId||null,answer:String(a.answer??''),correct_answer:String(a.expected??''),grammar_correct:a.grammar===true,spelling_correct:a.spelling==null?null:!!a.spelling,error_types:[...(a.errorType?[String(a.errorType)]:[]),...(a.capitalization===false?['capitalization']:[])],used_help:!!a.assisted
 }));
 if(!rows.length)return;
 const {error}=await supabase.from('trainer_attempts').upsert(rows,{onConflict:'id',ignoreDuplicates:true});if(error)throw error;
}

async function pullAttempts(user){
 const rows=[],size=1000;
 for(let from=0;;from+=size){
  const {data,error}=await supabase.from('trainer_attempts').select('id,attempted_at,day,concept_id,direction,exercise_type,phase,source_id,answer,correct_answer,grammar_correct,spelling_correct,used_help').eq('user_id',user.id).order('attempted_at',{ascending:true}).range(from,from+size-1);
  if(error)throw error;
  const page=data||[];
  rows.push(...page);
  if(page.length<size)break;
 }
 return rows;
}

async function syncNow(manual=false){
 if(syncing)return;syncing=true;
 try{
   const {data:{user},error:authError}=await supabase.auth.getUser();
   if(authError&&!isAuthSessionMissingError(authError))throw authError;
   if(!user){setStatus('Learning saved on this device · sign in to sync','local');return;}
   setStatus('Syncing Learning progress','syncing');
   const local=localState();
   const {data:remote,error}=await supabase.from('trainer_state').select('state,updated_at').eq('user_id',user.id).maybeSingle();if(error)throw error;
   let content=null;
   try{content=await course();}catch(e){console.warn('Trainer sync content:',e);}
   const result=applyLearningSync({user,local,remote,content});
   if(result.reason==='invalid-remote'||result.reason==='content-unavailable'){
     setStatus('Learning saved locally · remote state needs checking','error');
     if(manual){const msg=document.querySelector('#sync-message');if(msg)msg.textContent='Remote Learning state was not applied because it could not be validated.';}
     return;
   }
   let tableAttempts=[];
   try{tableAttempts=await pullAttempts(user);}catch(e){console.warn('Trainer attempt pull:',e);}
   const base=attemptMergeBase(result.action==='download'?result.state:local,content);
   const saved=preserveSavedLearningAnswers(base,local,remote?.state);
   const merged=mergeRemoteAttempts(saved.state,tableAttempts);
   const next=merged.state;
   const knownOnline=new Set([...(Array.isArray(remote?.state?.attempts)?remote.state.attempts:[]),...tableAttempts].map(item=>item?.id));
   const unsynced=(local?.attempts??[]).filter(item=>item?.id&&!knownOnline.has(item.id));
   if((result.action==='download'||result.pushAttempts)&&unsynced.length)await pushAttempts(user,{attempts:unsynced});
   if(result.action==='upload'){
     const {error:e}=await supabase.from('trainer_state').upsert({user_id:user.id,state:next||local,updated_at:new Date().toISOString()});if(e)throw e;
   }
   // A learner answer saved while requests were in flight must win locally.
   if(Number(localState()?.revision||0)!==Number(local?.revision||0))return;
   if(result.action==='download'||((saved.added||merged.added)&&next)){
     writeLocalState(localStorage,next);setStatus('Learning history updated — reloading…','syncing');setTimeout(()=>location.reload(),250);return;
   }
   lastRevision=Number(localState()?.revision||0);setStatus('Learning synced','synced');
   const msg=document.querySelector('#sync-message');if(msg)msg.textContent='Synced just now.';
   if(manual)renderSyncPanel();
 }catch(e){setStatus(navigator.onLine?'Learning saved locally · sync failed':'Offline · Learning saved locally',navigator.onLine?'error':'offline');console.warn('Trainer sync:',e);const msg=document.querySelector('#sync-message');if(msg)msg.textContent='Sync failed: '+e.message}
 finally{syncing=false}
}

function enhance(){
 injectSyncPanel();
}

const observer=new MutationObserver(enhance);observer.observe(document.documentElement,{subtree:true,childList:true});
window.addEventListener('online',()=>syncNow());
supabase.auth.onAuthStateChange(()=>{renderSyncPanel();setTimeout(()=>syncNow(),0)});
setInterval(()=>{const r=Number(localState()?.revision||0);if(r!==lastRevision)syncNow()},2500);
setTimeout(async()=>{enhance();setStatus('Checking Learning sync','checking');syncNow()},400);

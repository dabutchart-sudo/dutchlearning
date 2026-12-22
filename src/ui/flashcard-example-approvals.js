import {indexExampleApprovals} from '../engine/flashcard-example-approvals.js';

const prefix='zin_example_approvals_v1:';
const APPROVAL_TIMEOUT_MS=5000;
const parse=text=>{try{const value=JSON.parse(text||'[]');return Array.isArray(value)?value:[];}catch{return[];}};
const valid=rows=>rows.filter(row=>row&&Number.isSafeInteger(Number(row.card_id))&&
 ['accepted','hold','rejected'].includes(row.status)&&/^[0-9a-f]{64}$/.test(String(row.pair_sha256||'')))
 .map(row=>({card_id:String(row.card_id),pair_sha256:row.pair_sha256,status:row.status}));

// The sidecar is optional until its reviewed seed is released. A successful
// empty response clears older offline status; a network failure uses the last
// successful status snapshot. A missing table leaves existing behavior alone.
export async function loadFlashcardExampleApprovals(cards,{base,key,storage,fetchImpl=globalThis.fetch,timeoutMs=APPROVAL_TIMEOUT_MS}){
 const cacheKey=prefix+base;
 let rows=[];
 try{
  if(storage===undefined)storage=globalThis.localStorage;
  rows=parse(storage?.getItem(cacheKey));
 }catch{/* Storage is optional too. */}
 const controller=new AbortController();
 let timer;
 try{
  const deadline=new Promise((_,reject)=>{
   timer=setTimeout(()=>{controller.abort();reject(Error('Example approvals timed out.'));},timeoutMs);
  });
  const request=(async()=>{
   const response=await fetchImpl(`${base}/rest/v1/flashcard_example_approvals?select=card_id,pair_sha256,status&limit=100`,{
    headers:{apikey:key,Authorization:`Bearer ${key}`},cache:'no-store',signal:controller.signal
   });
   if([401,403,404].includes(response.status))return {unavailable:true,rows:[]};
   if(!response.ok)throw Error('Example approvals unavailable.');
   const received=await response.json();
   if(!Array.isArray(received))throw Error('Invalid example approval response.');
   return {unavailable:false,rows:valid(received)};
  })();
  const result=await Promise.race([request,deadline]);
  rows=result.rows;
  if(result.unavailable)storage?.removeItem(cacheKey);
  else storage?.setItem(cacheKey,JSON.stringify(rows));
 }catch{/* Offline uses only the last successfully fetched status list. */}
 finally{clearTimeout(timer);}
 return indexExampleApprovals(cards,valid(rows));
}

import {indexExampleApprovals} from '../engine/flashcard-example-approvals.js';

const prefix='zin_example_approvals_v1:';
const parse=text=>{try{const value=JSON.parse(text||'[]');return Array.isArray(value)?value:[];}catch{return[];}};
const valid=rows=>rows.filter(row=>row&&Number.isSafeInteger(Number(row.card_id))&&
 ['accepted','hold','rejected'].includes(row.status)&&/^[0-9a-f]{64}$/.test(String(row.pair_sha256||'')))
 .map(row=>({card_id:String(row.card_id),pair_sha256:row.pair_sha256,status:row.status}));

// The sidecar is optional until its reviewed seed is released. A successful
// empty response clears older offline status; a network failure uses the last
// successful status snapshot. A missing table leaves existing behavior alone.
export async function loadFlashcardExampleApprovals(cards,{base,key,storage=globalThis.localStorage,fetchImpl=globalThis.fetch}){
 const cacheKey=prefix+base;
 let rows=parse(storage?.getItem(cacheKey)),response;
 try{
  response=await fetchImpl(`${base}/rest/v1/flashcard_example_approvals?select=card_id,pair_sha256,status&limit=100`,{
   headers:{apikey:key,Authorization:`Bearer ${key}`}
  });
  if([401,403,404].includes(response.status)){rows=[];storage?.removeItem(cacheKey);}
  else if(response.ok){
   const received=await response.json();
   if(!Array.isArray(received))throw Error('Invalid example approval response.');
   rows=valid(received);
   storage?.setItem(cacheKey,JSON.stringify(rows));
  }
 }catch{/* Offline uses only the last successfully fetched status list. */}
 return indexExampleApprovals(cards,valid(rows));
}

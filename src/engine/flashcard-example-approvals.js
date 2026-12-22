const fields=card=>[
 String(card?.id??''),String(card?.dutch??''),String(card?.english??''),
 String(card?.dutch_sentence??''),String(card?.english_sentence??'')
];
const sameFields=(card,snapshot)=>fields(card).every((value,i)=>value===snapshot[i]);

export async function examplePairFingerprint(card,cryptoImpl=globalThis.crypto){
 if(!cryptoImpl?.subtle)throw new Error('Secure hashing is unavailable.');
 const bytes=new TextEncoder().encode(fields(card).join('\0'));
 const digest=await cryptoImpl.subtle.digest('SHA-256',bytes);
 return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}

// A record exists for every trial card, including holds and rejections. The
// absence of a record means the card retains its existing study presentation.
export async function indexExampleApprovals(cards,rows,{cryptoImpl=globalThis.crypto}={}){
 const byId=new Map(cards.map(card=>[String(card.id),card])),index=new Map();
 for(const row of rows){
  const id=String(row?.card_id??''),card=byId.get(id);
  if(!card||index.has(id)||!['accepted','hold','rejected'].includes(row?.status))continue;
  const snapshot=fields(card);
  let matches=false;
  if(row.status==='accepted'&&/^[0-9a-f]{64}$/.test(String(row.pair_sha256||''))){
   try{matches=await examplePairFingerprint(card,cryptoImpl)===row.pair_sha256;}
   catch{/* Withhold the optional example if its exact match cannot be verified. */}
  }
  index.set(id,{status:row.status,matches,snapshot});
 }
 return index;
}

export function trialExampleForCard(card,approval){
 if(!approval||approval.status!=='accepted'||!approval.matches||
    !sameFields(card,approval.snapshot))return null;
 const nl=String(card.dutch_sentence||''),en=String(card.english_sentence||'');
 return nl&&en?{id:`card:${card.id}:reviewed`,nl,en,source:'reviewed-card'}:null;
}

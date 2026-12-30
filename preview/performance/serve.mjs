import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {registerPacks} from '../../src/content/registry.js';
import {freshState} from '../../src/engine/learner.js';
import {mapTrainerAttempt} from '../../src/engine/learning-sync.js';
import {STORAGE_KEY} from '../../src/engine/recovery-storage.js';

const host=process.argv[2]??'127.0.0.1', port=Number(process.argv[3]??8789);
if(!/^(127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})$/.test(host)||!Number.isInteger(port)||port<1024||port>65535)throw Error('Use localhost or a private LAN IPv4 address and an unprivileged port.');
const root=new URL('../../',import.meta.url);
const json=async pathname=>JSON.parse(await readFile(new URL(pathname,root),'utf8'));
const manifest=await json('src/content/packs.json');
const content=registerPacks(await Promise.all(manifest.packs.map(name=>json(`src/content/${name}`))));
const past=days=>new Date(Date.now()-days*86400000).toISOString();
const version='V6.0.6';
const fixtureUser={id:'21000000-0000-4000-8000-000000000001',email:'benchmark@example.invalid'};
const cards=Array.from({length:5159},(_,i)=>({id:i+100001,dutch:`proefwoord ${i+1}`,english:`sample word ${i+1}`,partofword:'noun',
 dutch_sentence:'Dit is een voorbeeld voor de kaartentest.',english_sentence:'This is an example for the card test.',
 type:'review',interval:4,ease:2.5,reps:3,lapses:0,first_seen:past(90).slice(0,10),last_reviewed:past(5).slice(0,10),
 due_date:(i<180?past(1):new Date(Date.now()+86400000*(2+i%30)).toISOString()).slice(0,10),suspended:false}));
const reviews=Array.from({length:14500},(_,i)=>({cardid:cards[i%cards.length].id,timestamp:past(2+i%80),rating:i%10?'good':'again',
 review_type:'review',interval:4,ease:2.5,reps:3,lapses:0}));
const attempts=Array.from({length:1850},(_,i)=>({id:`22000000-0000-4000-8000-${String(i+1).padStart(12,'0')}`,user_id:fixtureUser.id,
 attempted_at:past(2+i%80),day:past(2+i%80).slice(0,10),concept_id:content.concepts[0].id,direction:'en-nl',exercise_type:'type',
 phase:'practice',answer:'synthetic answer',correct_answer:'synthetic answer',grammar_correct:true,spelling_correct:true,used_help:false}));
const state=freshState(content);
state.attempts=attempts.map(mapTrainerAttempt);
const seed=`localStorage.setItem(${JSON.stringify(STORAGE_KEY)},${JSON.stringify(JSON.stringify({...state,revision:state.revision+1}))});`;
const fixtureModule='/preview/performance/mock-auth.js';
const fixtureConstants='/preview/performance/constants.js';
const origin=`http://${host}:${port}`;
const fixtureDelay=40;
const policy="default-src 'self'; script-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'none'; worker-src 'none'; form-action 'none'; frame-ancestors 'none'";
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',png:'image/png'};
function send(res,status,body='',type=mime.json){
 const payload=Buffer.isBuffer(body)?body:Buffer.from(body);
 res.writeHead(status,{'Content-Type':type,'Content-Length':payload.length,'Cache-Control':'no-store','Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff'});
 res.end(payload);
}
const reply=(res,body)=>send(res,200,JSON.stringify(body));

async function request(req,res){
 if(req.headers.host!==new URL(origin).host){send(res,403);return;}
 const url=new URL(req.url,origin),path=url.pathname;
 if(path.startsWith('/perf-data/')){
   const table=path.slice('/perf-data/'.length).replace(/^rest\/v1\//,'');
   await new Promise(resolve=>setTimeout(resolve,fixtureDelay));
   if(req.method==='GET'){
     if(table==='auth')return reply(res,fixtureUser);
     if(table==='trainer_state')return reply(res,{state,updated_at:past(2)});
     if(table==='cards'&&url.searchParams.has('id'))return reply(res,cards.filter(card=>`eq.${card.id}`===url.searchParams.get('id')));
     if(table==='cards'&&url.searchParams.get('sentence_flagged')==='eq.true')return reply(res,[]);
     const rows={cards,reviewhistory:reviews,trainer_attempts:attempts}[table];
     const range=/^(\d+)-(\d+)$/.exec(req.headers.range??'');
     if(rows&&range&&Number(range[2])-Number(range[1])<1000)return reply(res,rows.slice(Number(range[1]),Number(range[2])+1));
   }
   // The real client builds these requests. The fixture acknowledges and discards them.
   if((req.method==='PATCH'&&table==='cards'&&/^eq\.10\d{4}$/.test(url.searchParams.get('id')??''))||
      (req.method==='POST'&&['reviewhistory','trainer_attempts','trainer_state'].includes(table))){req.resume();return send(res,204);}
   return send(res,404);
 }
 if(req.method!=='GET')return send(res,405);
 if(path==='/benchmark-state.js')return send(res,200,seed,mime.js);
 if(path===fixtureConstants)return send(res,200,`export const SUPABASE_URL=location.origin+'/perf-data'; export const SUPABASE_ANON_KEY='synthetic';`,mime.js);
 const filename=path==='/'?'index.html':path.slice(1);
 if(!/^(index\.html|preview\/(?:speaking-experiment(?:-ui)?|variation-release)\.js|(?:src|icons|preview\/performance)\/[a-z0-9/_-]+\.(?:js|css|json|png))$/i.test(filename))return send(res,404);
 let body=await readFile(new URL(filename,root));
 if(filename==='index.html'){
   body=body.toString().replace('<script type="module"',`<script src="/benchmark-state.js"></script><script src="/preview/performance/measure.js" defer></script><script type="module"`);
 }else if(filename.endsWith('.js')){
   body=body.toString().replaceAll('https://dabutchart-sudo.github.io/flashcards/constants.js',fixtureConstants)
     .replaceAll('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm',fixtureModule);
 }
 return send(res,200,body,mime[filename.split('.').at(-1)]);
}

createServer((req,res)=>request(req,res).catch(error=>{
 const status=error.code==='ENOENT'?404:500;
 if(status===500)console.error(error.message);
 if(!res.headersSent)send(res,status);else res.end();
})).listen(port,host,()=>console.log(`Zin ${version} synthetic-only performance preview: ${origin}/`));

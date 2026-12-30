(() => {
 const count=20;
 const fixtureFetch=window.fetch.bind(window);
 let currentSample=null;
 const time=()=>performance.now();
 window.fetch=async (input,options)=>{
   const url=new URL(typeof input==='string'||input instanceof URL?input:input.url,location.href);
   const sample=currentSample;
   const method=options?.method??'GET';
   if(!sample||url.origin!==location.origin||!url.pathname.startsWith('/perf-data/')||
      url.searchParams.has('sentence_flagged')||(sample.matches&&!sample.matches(url,method)))return fixtureFetch(input,options);
   const entry={start:time(),bodyReady:null,parse:0,bytes:0,body:options?.body,method,path:url.pathname};
   sample.requests.push(entry);
   const response=await fixtureFetch(input,options);
   entry.bodyReady=time();
   entry.bytes=Number(response.headers.get('content-length'))||0;
   const json=async()=>{
     const body=await response.text();
     const start=time();
     entry.bodyReady=start;
     const value=JSON.parse(body);
     entry.parse=time()-start;
     return value;
   };
   response.json=json;
   return response;
 };

 const panel=document.createElement('aside');
 panel.setAttribute('aria-label','Zin performance check');
 panel.style.cssText='margin:12px auto;padding:12px;max-width:640px;background:#fff;border:1px solid #567;border-radius:10px';
 panel.innerHTML='<h1>Zin performance check</h1><p>Synthetic cards and Learning history. No account sign-in is needed.</p><button type="button" id="benchmark-run">Run check</button><p role="status" id="benchmark-status"></p><textarea readOnly hidden aria-label="Copy benchmark results" id="benchmark-results" rows="10" style="width:100%"></textarea>';
 document.body.prepend(panel);
 const run=document.querySelector('#benchmark-run'),status=document.querySelector('#benchmark-status'),results=document.querySelector('#benchmark-results');
 const find=selector=>document.querySelector(selector);
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 async function until(check,message){
   const stop=time()+12000;
   while(time()<stop){if(check())return;await delay(16);}
   throw Error(message);
 }
 async function show(button,visible){
   const target=find(button);if(!target)throw Error(`The preview is missing ${button}`);
   target.click();await until(()=>find(visible),`The preview did not open ${visible}`);
 }
 function unionDuration(requests){
   let elapsed=0,end=0;
   for(const row of requests.filter(item=>item.bodyReady!==null).sort((a,b)=>a.start-b.start)){
     elapsed+=Math.max(0,row.bodyReady-Math.max(row.start,end));end=Math.max(end,row.bodyReady);
   }
   return elapsed;
 }
 async function measure(work,expected,matches){
   const sample={requests:[],matches};
   currentSample=sample;
   const start=time();
   try{await work();await paint();}
   finally{currentSample=null;}
   const requests=sample.requests.map(entry=>`${entry.method} ${entry.path}`);
   if(expected&&requests.join('|')!==expected.join('|'))throw Error(`Expected ${expected.length} fixture requests, got ${requests.join(', ')||'none'}. Reload the preview and retry.`);
   const elapsed=time()-start;
   const encoder=new TextEncoder();
   return {elapsed,requests:requests.length,bytes:sample.requests.reduce((sum,row)=>sum+row.bytes,0),
     upload:sample.requests.reduce((sum,row)=>sum+(typeof row.body==='string'?encoder.encode(row.body).byteLength:0),0),
     waiting:unionDuration(sample.requests),parse:sample.requests.reduce((sum,row)=>sum+row.parse,0)};
 }
 function nextSync(){
   return new Promise((resolve,reject)=>{
     const deadline=setTimeout(()=>{document.removeEventListener('zin:sync-status',changed);reject(Error('Learning sync timed out'));},12000);
     function changed(event){
       const result=event.detail.kind;
       if(!['synced','error','offline'].includes(result))return;
       clearTimeout(deadline);document.removeEventListener('zin:sync-status',changed);
       if(result==='synced'){currentSample=null;resolve();}else reject(Error(event.detail.text));
     }
     document.addEventListener('zin:sync-status',changed);
     find('#sync-now').click();
   });
 }
 const quantile=(samples,key,p)=>Math.round(samples.map(row=>row[key]).sort((a,b)=>a-b)[Math.ceil(samples.length*p)-1]);
 const ratingRequest=(url,method)=>url.pathname==='/perf-data/rest/v1/cards'&&url.searchParams.has('id')||
   url.pathname==='/perf-data/rest/v1/reviewhistory'&&method==='POST';
 const learningRequest=url=>!url.pathname.startsWith('/perf-data/rest/');
 run.onclick=async()=>{
   run.disabled=true;results.hidden=true;
   try{
     status.textContent='Preparing the synthetic app…';
     await until(()=>find('[data-zin-home]')&&find('#offline-status')?.textContent==='Learning synced','Zin did not finish loading the synthetic account. Reload and retry.');
     const navigation=[],ratings=[],sync=[];
     await show('#course-tab','[data-course-path]');await show('#home-tab','[data-zin-home]');await paint();
     status.textContent='1 of 3 · Home and Learn navigation';
     for(let i=0;i<count;i++)navigation.push(await measure(async()=>{
       await show('#course-tab','[data-course-path]');await paint();await show('#home-tab','[data-zin-home]');
     }));
     status.textContent='2 of 3 · Synthetic rating saves';
     await show('#flashcards-preview-tab','.flashcard-hero');
     await show('#start-flashcard-review','#review-card');
     await delay(1500); // Allow the separate overview completion check to drain.
     for(let i=0;i<count;i++){
       await show('#review-card','.flashcard-settled[aria-pressed="true"]');
       ratings.push(await measure(async()=>{
         find('[data-rating="good"]').click();
         await until(()=>find('.flashcard-settled[aria-pressed="false"]'),'The fixture rating could not be saved.');
       },['GET /perf-data/rest/v1/cards','PATCH /perf-data/rest/v1/cards','POST /perf-data/rest/v1/reviewhistory'],ratingRequest));
     }
     status.textContent='3 of 3 · Signed-in Learning sync';
     await show('#settings-tab','#sync-now');
     for(let i=0;i<count;i++){
       sync.push(await measure(nextSync,['GET /perf-data/auth','GET /perf-data/trainer_state','GET /perf-data/trainer_attempts','GET /perf-data/trainer_attempts','POST /perf-data/trainer_state'],learningRequest));
       await until(()=>find('#sync-message')?.textContent==='', 'The Settings panel did not settle.');
     }
     const line=(name,rows)=>`${name}: ${quantile(rows,'elapsed',.5)}/${quantile(rows,'elapsed',.95)} ms p50/p95; ${quantile(rows,'requests',.5)} requests, ${quantile(rows,'bytes',.5)} down / ${quantile(rows,'upload',.5)} up bytes; ${quantile(rows,'waiting',.5)} ms wait and ${quantile(rows,'parse',.5)} ms JSON parse (medians).`;
     results.value=[`Zin V6.0.6 synthetic benchmark · ${count} samples per action`,line('Home → Learn → Home',navigation),line('Guarded rating',ratings),line('Signed-in Learning sync',sync),navigator.userAgent].join('\n');
     results.hidden=false;status.textContent='Done. Copy these results or send a screenshot.';
   }catch(error){status.textContent=error.message;}
   finally{run.disabled=false;}
 };
})();

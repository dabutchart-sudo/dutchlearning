// The isolated preview uses the real Learning sync UI with a same-origin synthetic session.
export const isAuthSessionMissingError=error=>error?.name==='AuthSessionMissingError';
export function createClient(_url,_key,options={}){
 const signedIn=!options.auth?.storageKey;
 async function read(path,range){
   const response=await fetch(`/perf-data/${path}`,range?{headers:{Range:range}}:{});
   return response.ok?{data:await response.json(),error:null}:{data:null,error:new Error(`Fixture read failed (${response.status})`)};
 }
 return {
   auth:{
     async getUser(){return signedIn?{data:{user:(await read('auth')).data},error:null}:{data:{user:null},error:null};},
     async getSession(){return {data:{session:null},error:null};},
     onAuthStateChange(){},
   },
   from(table){
     return {
       select(){return this;},eq(){return this;},order(){return this;},
       maybeSingle:()=>read(table),range:(start,end)=>read(table,`${start}-${end}`),
       async upsert(rows){
         const response=await fetch(`/perf-data/${table}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows)});
         return {error:response.ok?null:new Error('Fixture rejected the synthetic save')};
       },
     };
   },
 };
}

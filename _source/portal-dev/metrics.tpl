<script>
(()=>{
'use strict'
if(location.origin!=='https://alevelplan.com'&&location.origin!=='https://neo-icc.github.io'&&location.origin!=='https://www.alevelplan.com')return
const api=(location.hostname==='alevelplan.com'||location.hostname==='www.alevelplan.com')?'/api/':'https://api.alevelplan.com/'
async function request(path,body,tries=1){
 let last
 for(let attempt=0;attempt<tries;attempt++){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000)
  try{
   const options={mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal}
   if(body)Object.assign(options,{method:'POST',keepalive:true,body:JSON.stringify(body)})
   const r=await fetch(api+path,options)
   const data=await r.json()
   if(!r.ok)throw Error(data.error||'unavailable')
   return data
  }catch(e){last=e;if(attempt+1<tries)await new Promise(r=>setTimeout(r,350))}
  finally{clearTimeout(timer)}
 }
 throw last
}
let clicks=0,timer,summary,pending=new Set()
function receive(data){
 if(data.summary&&(!summary||summary.visits<=data.summary.visits)){
  summary=data.summary
  if(window.partwiseCommunity.update)window.partwiseCommunity.update(summary)
 }
 try{if(data.regions&&data.people)localStorage.setItem('partwise.stats.cache',JSON.stringify({at:Date.now(),data}))}catch{}
 return data
}
const outbox='partwise.pending.'
function clearItem(id){try{sessionStorage.removeItem(outbox+id)}catch{}}
function deliver(batch){
 const send=()=>request('event',batch)
 const task=send().catch(e=>{
  if(document.visibilityState==='hidden'||e.message==='address')throw e
  return send()
 }).then(data=>{clearItem(batch.id);return receive(data)})
 pending.add(task)
 task.then(()=>pending.delete(task),()=>pending.delete(task))
 return task
}
function recover(){
 try{
  const ids=Object.keys(sessionStorage).filter(key=>key.startsWith(outbox))
  for(const id of ids){
   const entry=JSON.parse(sessionStorage.getItem(id))
   if(entry?.data&&Date.now()-entry.when<120000)deliver({...entry.data,detail:false}).catch(()=>{})
   else sessionStorage.removeItem(id)
  }
 }catch{}
}
function report(visits=0,detail=false){
 clearTimeout(timer)
 if(!visits&&!clicks)return Promise.resolve()
 const batch={visits,clicks,id:crypto.randomUUID(),detail}
 clicks=0
 try{sessionStorage.setItem(outbox+batch.id,JSON.stringify({when:Date.now(),data:batch}))}catch{}
 return deliver(batch)
}
function flush(){if(clicks)report().catch(()=>{})}
addEventListener('click',evt=>{
 if(!evt.isTrusted)return
 clicks++
 if(clicks>=30)return flush()
 clearTimeout(timer)
 timer=setTimeout(flush,1600)
},true)
addEventListener('pageshow',()=>{recover();report(1).catch(()=>{})})
addEventListener('load',()=>setTimeout(()=>{try{if(navigator.connection&&navigator.connection.saveData)return;request('stats?offset=0').then(receive).catch(()=>{});request('ideas?offset=0&q=').then(d=>{try{localStorage.setItem('partwise.ideas.cache',JSON.stringify({at:Date.now(),items:d.items||[],more:!!d.more}))}catch{}}).catch(()=>{})}catch{}},2600))
addEventListener('pagehide',flush)
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()})
window.partwiseCommunity={request,async stats(offset=0){
 let direct=null
 if(clicks&&!offset){direct=report(0,true)}
 else flush()
 if(direct){
  const quick=await Promise.race([direct.catch(()=>null),new Promise(r=>setTimeout(()=>r(null),1800))])
  if(quick&&quick.summary)return receive(quick)
 }
 return receive(await request('stats?offset='+offset,undefined,2))
}}
})()
</script>

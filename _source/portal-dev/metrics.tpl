<script>
(()=>{
'use strict'
if(location.origin!=='https://neo-icc.github.io'||!location.pathname.startsWith('/partwise-3d/'))return
const api='https://partwise-ideas-neo-icc.boiledkoala128.chatgpt.site/'
async function request(path,body){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8500)
 try{
  const options={mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal}
  if(body)Object.assign(options,{method:'POST',keepalive:true,body:JSON.stringify(body)})
  const r=await fetch(api+path,options)
  const data=await r.json()
  if(!r.ok)throw Error(data.error||'unavailable')
  return data
 }finally{clearTimeout(timer)}
}
let clicks=0,timer,summary,pending=new Set()
function receive(data){
 if(data.summary&&(!summary||summary.visits<=data.summary.visits)){
  summary=data.summary
  if(window.partwiseCommunity.update)window.partwiseCommunity.update(summary)
 }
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
addEventListener('pagehide',flush)
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()})
window.partwiseCommunity={request,async stats(offset=0){
 if(clicks&&!offset&&!pending.size)return report(0,true)
 flush()
 await Promise.allSettled(Array.from(pending))
 return receive(await request('stats?offset='+offset))
}}
})()
</script>

import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {local} from './server.mjs'
import {excludeStressTraffic} from './quiet-load.mjs'
const {server,url}=await local(),base=process.env.LIVE_BASE||url
const out=process.env.EVIDENCE_DIR||'checks/voice'
mkdirSync(out,{recursive:true})
const gpu=!!process.env.GPU
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:[gpu?'--enable-unsafe-swiftshader':'--disable-webgl','--disable-dev-shm-usage']})
const lessons={
 camera:['compare','match','demo-1','finder','range','focus'],
 bicycle:['push','pull','demo-drive','chain','pedals','rearWheel'],
 heart:['right','14','valve','3','0','8'],
 motor:['feed','magnet','demo-2','rotor','input','counter'],
 turbo:['fire','out','demo-1','turbine','shaft','compressor']
}
const preset={camera:'reading',bicycle:'push',heart:'fill',motor:'coast',turbo:'out'}
const errors=[]
async function run(id,offline=false){
 const [first,second,demo,one,two,three]=lessons[id]
 const bike=id==='bicycle',engine=['motor','turbo','camera'].includes(id)
 const p=await browser.newPage({locale:'zh-CN',viewport:offline?{width:390,height:844}:{width:1300,height:830},isMobile:offline,hasTouch:offline,reducedMotion:offline?'reduce':'no-preference'})
 p.setDefaultTimeout(24000)
 await excludeStressTraffic(p)
 const downloads=[]
 p.on('request',r=>{if(r.url().includes('.mp3'))downloads.push(r.url())})
 p.on('pageerror',e=>{errors.push(e.message);console.log(id,e.message.slice(0,130))})
 await p.addInitScript(()=>{
  window.clips=[]
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(when,o,d){
   if(this.loop||!Number.isFinite(d))return start.apply(this,arguments) // synthesized SFX
   const pcm=this.buffer.getChannelData(0),rate=this.buffer.sampleRate
   let n=0,s=0
   for(let i=Math.round(o*rate);i<Math.floor((o+d)*rate);i+=13){n++;s+=pcm[i]**2}
   window.clips.push({o,d,rms:Math.sqrt(s/n)})
   window.ctx=this.context
   return start.apply(this,arguments)
  }
 })
 const act=l=>offline?l.tap():l.click()
 const q=offline?p.frameLocator('#offline-view'):p
 const n=k=>q.locator('#'+k),click=k=>act(n(k)),btn=n('explain')
 const shot=k=>p.screenshot({path:out+'/'+id+'-'+k+(offline?'-mobile':'')+'.jpg',quality:86})
 const attr=k=>btn.getAttribute('data-'+k)
 const state=s=>q.locator('#explain[data-state="'+s+'"]').waitFor()
 const at=key=>q.locator('#explain[data-audio="recorded"][data-cue="'+key+'"]').waitFor()
 const start=async key=>{
  await click('explain')
  await state('playing')
  if(key)await at(key)
  assert.equal(await attr('audio'),'recorded')
  assert(await n('voice-caption').isVisible())
  const observed=await btn.evaluate(()=>[window.ctx?.state,window.clips.at(-1)])
  assert.equal(observed[0],'running')
  assert(observed[1].rms>.025)
 }
 const play=bike?'motion':'play'
 const pick=async (...parts)=>{
  await click(bike?'list-btn':'catalog')
  for(const k of parts)await act(q.locator((engine?'#items [data-part':'#rows [data-id')+'="'+k+'"]'))
  await click('done')
 }
 try{
  await p.goto(offline?url+'all.html':base)
  if(offline){await p.context().setOffline(true);await act(p.locator('#lang'))}
  await act(p.locator('#'+id+' .open'))
  await n('view[data-renderer]').waitFor()
  await n('loading').waitFor({state:'hidden'})
  assert.equal(await n('view').getAttribute('data-renderer'),gpu?'webgl2':'canvas')
  await state('idle')
  assert.equal(downloads.length,0)
  assert.equal(await btn.getAttribute('aria-label'),offline?'Explain':'讲解')
  await start(first)
  for(const enabled of ['false','true']){
   await click('sfx')
   assert.equal(await n('sfx').getAttribute('aria-pressed'),enabled)
   assert.equal(await attr('state'),'playing','Sound toggle interrupted speech')
  }
  await click(play);await state('paused')
  const before=await btn.evaluate(e=>[e.style.getPropertyValue('--arc'),window.ctx.currentTime])
  await shot('pause')
  await p.waitForTimeout(210)
  assert.deepEqual(await btn.evaluate(e=>[e.style.getPropertyValue('--arc'),window.ctx.currentTime]),before)
  assert.equal(await btn.evaluate(()=>window.ctx.state),'suspended')
  await click(play);await state('playing')
  if(!offline&&!gpu)await at(second)
  await shot('full')
  await click('explain');await state('idle')
  assert.equal(await n('voice-caption').isVisible(),false)
  assert.equal(downloads.length,offline?0:1)
  await click(demo)
  await start(preset[id])
  await shot('preset')
  if(offline){
   await p.setViewportSize({width:844,height:390})
   await shot('wide')
   await click('explain');await state('idle')
   await p.setViewportSize({width:390,height:844})
   await click('to-library')
   await p.locator('#topics').waitFor()
   assert.equal(downloads.length,0)
  }else{
   await click('lang');await state('idle')
   await click('clear')
   await pick(one)
   await start(one);await shot('one')
   if(!gpu)await state('idle')
   else await click('explain')
   await pick(two,three)
   await start(bike?'push':id==='heart'?'0':one)
   if(!gpu)await at(bike?'pull':id==='heart'?'3':two)
   await shot('multiple')
   await p.keyboard.press('Escape');await state('idle')
   assert.equal(await q.locator(engine?'#items .on':'#rows [aria-pressed=true]').count(),3)
   await click('clear')
   assert.equal(downloads.length,2)
   assert(downloads[0].includes(id+'-zh.mp3')&&downloads[1].includes(id+'-en.mp3'))
   if(bike){
    await pick('frontWheel');await click('isolate')
    await act(q.locator('#subitems [data-detail="hub"]'))
    await start('wheel.hub');await shot('detail')
    await click('explain');await state('idle')
   }
  }
  console.log('PASS',id,offline?'offline mobile EN':'online ZH/EN',gpu?'WebGL':'canvas',downloads.length)
 }catch(e){
  console.log('FAIL',id,offline,e.message.slice(0,500),await attr('state').catch(()=>'-'),await attr('cue').catch(()=>'-'))
  await shot('failed').catch(()=>{})
  throw e
 }finally{await p.close()}
}
try{
 for(const isOffline of (process.env.ONLY_OFFLINE?[true]:[false,true])){
  const queue=(process.env.TOPICS||Object.keys(lessons).join(' ')).split(' ')
  const tasks=Array.from({length:gpu?1:2},async()=>{while(queue.length)await run(queue.shift(),isOffline)})
  const results=await Promise.allSettled(tasks)
  for(const r of results)if(r.status==='rejected')throw r.reason
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}

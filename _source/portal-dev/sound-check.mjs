// Exercise real playback. Tap the existing controls and measure the signal
// connected to AudioDestination, without replacing or faking the audio graph.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {local} from './server.mjs'
import {mkdirSync} from 'node:fs'
const {server,url}=await local()
const out=process.env.EVIDENCE_DIR||'checks/sound'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:[process.env.GPU?'--enable-unsafe-swiftshader':'--disable-webgl','--disable-dev-shm-usage']})
function meter(){
 const orig=AudioNode.prototype.connect
 const meters=new Map()
 window.soundReport={peak:0,hits:[],tones:[],samples:0}
 const report=window.soundReport
 AudioNode.prototype.connect=function(dest,...args){
  const res=orig.call(this,dest,...args)
  if(dest===this.context.destination){
   let m=meters.get(this.context)
   if(!m){
    m=this.context.createAnalyser();m.fftSize=8192;meters.set(this.context,m)
   }
   orig.call(this,m)
  }
  return res
 }
 const start=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...a){
  if(!this.loop&&this.buffer?.duration<.6)report.hits.push(Math.round(this.buffer.duration*1000))
  return start.apply(this,a)
 }
 const begin=OscillatorNode.prototype.start
 OscillatorNode.prototype.start=function(...a){
  report.tones.push(this.frequency.value)
  return begin.apply(this,a)
 }
 const x=new Float32Array(8192)
 setInterval(()=>{
  for(const [c,m] of meters)if(c.state==='running'){
   m.getFloatTimeDomainData(x)
   let peak=0
   for(const v of x)peak=Math.max(peak,Math.abs(v))
   report.peak=Math.max(report.peak,peak)
   if(peak>.0001)report.samples++
  }
 },18)
}
async function lesson(k,mobile){
 const errors=[],remote=process.env.LIVE_BASE,base=remote||url
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:840},hasTouch:mobile,isMobile:mobile,locale:'zh-CN',reducedMotion:'reduce',serviceWorkers:'block'})
 p.setDefaultTimeout(24000)
 await p.addInitScript(meter)
 p.on('pageerror',e=>errors.push(e.message))
 if(remote)await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin===new URL(base).origin&&r.request().method()==='GET')return r.continue()
  if(u.pathname.endsWith('/event'))return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}',headers:{'Access-Control-Allow-Origin':'*'}})
  return r.abort()
 })
 try{
  const n=id=>p.locator('#'+id)
  const click=id=>mobile?n(id).tap():n(id).click()
  const read=()=>p.evaluate(()=>window.soundReport)
  const clear=()=>p.evaluate(()=>{window.soundReport.peak=0;window.soundReport.samples=0})
  const silence=async name=>{
   await p.waitForTimeout(290);await clear();await p.waitForTimeout(220)
   const x=await read()
   assert(x.peak<.0001,k+' '+name+' leaked '+x.peak)
  }
  const audible=async name=>{
   await p.waitForFunction(()=>window.soundReport.peak>.003,undefined,{timeout:5400}).catch(async()=>{
    throw Error(k+' '+name+' no output '+JSON.stringify(await read()).slice(0,200))
   })
  }
  await p.goto(base+k+'.html')
  await n('loading').waitFor({state:'hidden'})
  await n('sfx').waitFor()
  assert.equal(await n('sfx').getAttribute('aria-pressed'),'true')
  assert.equal((await read()).samples,0)
  const play=k==='bicycle'?'motion':'play'
  const trigger=({bicycle:'demo-drive',heart:'pump',motor:'demo-0',turbo:'demo-0',camera:'demo-2'})[k]
  // A winding pass has a finite duration. Leave room to mute and resume it even on a slow renderer.
  if(k==='camera')await n('rate').selectOption('.25')
  await click(trigger);await audible('start')
  const first=await read()
  if(k==='heart'){
   await p.waitForFunction(()=>[270,204].every(d=>window.soundReport.hits.includes(d)))
  }
  if(k==='turbo')await p.waitForFunction(()=>window.soundReport.hits.includes(282))
  if(k==='motor'||k==='turbo')assert(first.tones.length>=4)
  await click(play);await silence('pause')
  await click('sfx')
  assert.equal(await n('sfx').getAttribute('aria-pressed'),'false')
  await click(play);await silence('muted')
  if(k==='camera')assert.equal(await n(play).getAttribute('aria-pressed'),'true','wind still running')
  await click('sfx');await audible('unmute')
  await click(play);await silence('second pause')
  const size=await n('sfx').boundingBox()
  assert(size.width>20&&size.height>20)
  if(mobile){
   await p.setViewportSize({width:844,height:390})
   await p.waitForTimeout(250)
   await click('sfx');await click('sfx')
  }
  await p.screenshot({path:out+'/'+k+(mobile?'-touch':'')+'.jpg',quality:83})
  const reset=k==='heart'?'reset':'restore'
  await click(reset);await silence('reset')
  if(k==='camera'){
   await n('rate').selectOption('2')
   await click('fire')
   await p.waitForFunction(()=>window.soundReport.hits.includes(204)&&window.soundReport.hits.includes(174))
   await n('wind').waitFor()
   await click('wind')
   await p.waitForFunction(()=>window.soundReport.hits.includes(126))
   await p.waitForFunction(()=>!document.getElementById('fire').disabled)
   await silence('completed winding')
   await click('restore')
   await n('focusDist').press('ArrowRight');await audible('focus ring')
  }
  await click('lang')
  assert.match(await n('sfx').getAttribute('aria-label'),/motion sounds/i)
  await click('sfx')
  await p.reload()
  await n('sfx').waitFor()
  assert.equal(await n('sfx').getAttribute('aria-pressed'),'false','mute persists')
  assert.deepEqual(errors,[])
  console.log('PASS',k,mobile?'touch':'desktop','peak',first.peak.toFixed(4),'play, pause, mute, resume, reset, language, retained preference')
 }catch(e){
  await p.screenshot({path:out+'/'+k+'-fail.jpg',quality:85}).catch(()=>{})
  console.log('FAIL',k,mobile,errors.join().slice(0,180),e.message.slice(0,360))
  throw e
 }finally{await p.close()}
}
try{
 let failures=0
 for(const mobile of process.env.ONLY_TOUCH?[true]:process.env.ONLY_DESKTOP?[false]:[false,true])
  for(const id of (process.env.TOPICS||'bicycle heart motor turbo camera').split(' ')){
   try{await lesson(id,mobile)}catch{failures++}
  }
 assert.equal(failures,0)
}finally{server.close();await browser.close()}

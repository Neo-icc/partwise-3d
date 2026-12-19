// Run in _source after a build. LIVE_BASE may be a deployed site with trailing slash.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync} from 'node:fs'
import {local} from '../portal-dev/server.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../portal-dev/',import.meta.url)))
const {server,url}=await local()
const base=process.env.LIVE_BASE||url,folder=process.env.EVIDENCE_DIR||'checks/lab'
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl','--disable-dev-shm-usage']})
const topics=['plane','rocket','emotion']
const errors=[]
const make=async(mobile)=>{
 const pg=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1380,height:865},locale:'zh-CN',hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',serviceWorkers:'block'})
 await pg.addInitScript(probe)
 pg.on('pageerror',e=>errors.push(e.message));pg.setDefaultTimeout(process.env.GL?24000:12000)
 await pg.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin===new URL(base).origin&&r.request().method()==='GET')return r.continue()
  if(u.pathname.endsWith('/event'))return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}',headers:{'Access-Control-Allow-Origin':'*'}})
  return r.abort()
 })
 return pg
}
function probe(){
 const prev=AudioNode.prototype.connect
 const record=window.out={peak:0}
 AudioNode.prototype.connect=function(node,...extra){
  const res=prev.call(this,node,...extra)
  if(node===this.context.destination){
   const m=this.context.createAnalyser();m.fftSize=4096
   prev.call(this,m);const a=new Float32Array(m.fftSize)
   const interval=setInterval(()=>{
    if(this.context.state==='running'){
     m.getFloatTimeDomainData(a)
     for(const val of a)record.peak=Math.max(record.peak,Math.abs(val))
    }
   },35)
  }
  return res
 }
}
async function run(k,mobile){
 const pg=await make(mobile),tag=k+(mobile?'-m':'')
 const n=id=>pg.locator('#'+id),click=id=>mobile?n(id).tap():n(id).click()
 const shot=s=>pg.screenshot({path:folder+'/'+tag+s+'.jpg',quality:84})
 const set=(id,val)=>n(id).evaluate((o,v)=>{o.value=v;o.dispatchEvent(new Event('input',{bubbles:true}))},val)
 const seek=async v=>{await set('time',v*10);await pg.waitForFunction(t=>document.getElementById('clock').textContent===t+'%',v)}
 const quiet=async()=>{await pg.waitForTimeout(190);await pg.evaluate(()=>window.out.peak=0);await pg.waitForTimeout(240);assert.ok((await pg.evaluate(()=>window.out.peak))<.0001,'silent')}
 const hear=()=>pg.waitForFunction(()=>window.out.peak>.002)
 try{
  const index=await pg.goto(base+'index.html?q=lab')
  assert.ok(index.ok());await n(k).waitFor({state:'attached'})
  assert.equal(await pg.locator('.card').count(),8)
  await click('new-topic')
  if(k==='plane')await shot('-home')
  await click(k)
  await n('loading').waitFor({state:'hidden'})
  await n('sfx').waitFor()
  const renderer=await n('view').getAttribute('data-renderer')
  assert.equal(renderer,process.env.GL?'webgl2':'canvas')
  await shot('')
  const count=await pg.locator('#demos > button').count()
  assert.equal(count,k==='rocket'?8:7)
  await click(k==='rocket'?'demo-1':'demo-0')
  await hear()
  await click('sfx');await quiet()
  await click('sfx');await hear()
  await click('play');await quiet()
  await click('explain')
  await pg.waitForSelector('#explain[data-audio="recorded"][data-state="playing"]')
  // Check the full pause sequence within the clip, even with a slow software GPU.
  // Real pointer/touch actions are tested separately on the full desktop/mobile runs.
  if(process.env.GL){
   const states=await pg.evaluate(()=>{
    const $=id=>document.getElementById(id),state=()=>$('explain').dataset.state
    const a=[$('voice-caption').getBoundingClientRect().height>0]
    for(const id of ['sfx','sfx','play','play','explain']){$(id).click();a.push(state())}
    return a
   })
   assert.deepEqual(states,[true,'playing','playing','paused','playing','idle'])
  }else{
   await pg.waitForSelector('#voice-caption:visible')
   await click('sfx');assert.equal(await n('explain').getAttribute('data-state'),'playing')
   await click('sfx');await click('play')
   assert.equal(await n('explain').getAttribute('data-state'),'paused')
   await click('play');await click('explain')
  }
  await click('restore')
  if(!process.env.FAST){
   for(let i=0;i<count;i++){
    await click('demo-'+i);await seek(53)
    assert.equal(await n('demo-'+i).getAttribute('aria-pressed'),'true')
    if([0,3,6,count-1].includes(i))await shot('-'+i)
    await seek(90);await seek(19)
   }
  }
  if(k==='emotion'){
   await click('demo-6');await seek(58)
   await n('setting').selectOption('pulse');await set('power',117)
   for(let i=0;i<3;i++){await pg.locator('#contexts button').nth(i).click();assert.equal(await n('val0').textContent(),'117')}
   await click('contrast');await shot('-brain');await click('contrast')
  }else{
   await click('contrast');await click('none')
   assert.deepEqual(await pg.locator('#airTracks b').allTextContents(),['0 kN','0%','100%'])
   await click('airClose')
   if(k==='plane'){
    await n('setting').selectOption('rho');await set('power',0)
    await pg.waitForFunction(()=>document.getElementById('val0').textContent==='0')
   }else{
    await n('setting').selectOption('pressure');await set('power',0);await seek(38);await click('play');await quiet()
    await n('setting').selectOption('inside');await set('power',1);await hear()
    await n('setting').selectOption('orbit');await set('power',80);await seek(100)
    assert.match(await n('phase').textContent(),/到达地表/)
   }
  }
  await click('restore');await click('separate');await pg.waitForFunction(()=>document.getElementById('explosion').value==='100')
  await click('assemble');await pg.waitForFunction(()=>document.getElementById('explosion').value==='0')
  await click('catalog')
  const list=pg.locator('#items button')
  assert.equal(await list.count(),k==='plane'?14:13)
  for(const i of [0,2])await list.nth(i).click()
  await click('done');assert.equal(await pg.locator('.chip').count(),2)
  await click('solo');await click('solid');await click('ghost')
  if(mobile)await pg.setViewportSize({width:844,height:390})
  await shot('-select');await click('clear')
  await click('lang');await click('explain')
  await pg.waitForSelector('#explain[data-audio="recorded"][data-state="playing"]')
  assert.match(await n('voice-caption').textContent(),/[a-z]/i)
  await click('explain');await click('restore')
  await click('to-library');await n(k).waitFor({state:'attached'})
  assert.equal(await pg.locator('html').getAttribute('lang'),'en')
  console.log('PASS',tag,renderer,count,'demos, output, mute, narration ZH/EN, experiments, selection, return')
 }catch(e){await shot('-fail').catch(()=>{});errors.push(tag+' '+e.message.slice(0,350));console.log('FAIL',tag,e.message.slice(0,260))}
 finally{await pg.close()}
}
try{
 const todo=process.env.TOPICS?.split(' ')||topics
 for(const m of process.env.TOUCH?[true]:process.env.DESKTOP?[false]:[false,true]){
  if(process.env.GL)for(const k of todo)await run(k,m)
  else await Promise.all(todo.map(k=>run(k,m)))
 }
 assert.deepEqual(errors,[])
}finally{server.close();await browser.close()}

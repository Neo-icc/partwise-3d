import {local} from './server.mjs'
import {chromium} from 'playwright-core'
import {excludeStressTraffic} from './quiet-load.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const {url,server}=await local(),base=process.env.LIVE_BASE||url,cpu=!!process.env.CPU_RENDER
const out=process.env.EVIDENCE_DIR||'checks/power';mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:[cpu?'--disable-webgl':'--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const errors=[]
async function verify(mobile,offline){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1330,height:860},hasTouch:mobile,isMobile:mobile,locale:'zh-CN',reducedMotion:'reduce'})
 p.setDefaultTimeout(13000)
 await excludeStressTraffic(p)
 p.on('pageerror',e=>{console.log('JS error',e.message.slice(0,170));errors.push(e.message)})
 const files=[]
 p.on('request',r=>{if(r.url().startsWith('http'))files.push(new URL(r.url()).pathname.split('/').pop())})
 await p.goto(offline?url+'all.html':base)
 const act=async n=>mobile?n.tap():n.click()
 const shot=async label=>p.screenshot({path:out+'/'+label+(mobile?'-phone':'')+(offline?'-offline':'')+'.jpg',quality:88})
 assert.deepEqual(await p.locator('#topics a').evaluateAll(ns=>ns.map(n=>n.id)),['bicycle','heart','motor','turbo','camera'])
 await p.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth))
 assert(!files.some(s=>/^(bicycle|heart|motor|turbo|camera)\.html$/.test(s)))
 await shot('home')
 if(offline)await act(p.locator('#lang'))
 for(const id of ['motor','turbo']){
  const turbo=id==='turbo',count=turbo?17:12
  files.length=0
  await act(p.locator('#'+id+' .open'))
  const q=offline?p.frameLocator('#offline-view'):p
  const n=k=>q.locator('#'+k),click=k=>act(n(k))
  await q.locator('#view[data-renderer]').waitFor({state:'visible'})
  await n('loading').waitFor({state:'hidden'})
  assert.equal(await n('view').getAttribute('data-renderer'),cpu?'canvas':'webgl2')
  if(!offline)assert.equal(p.url(),base+id+'.html')
  assert.equal(await q.locator('html').getAttribute('lang'),offline?'en':'zh-CN')
  assert.equal(await q.locator('#items button').count(),count)
  assert.equal(await n('number').innerText(),turbo?'TOPIC 04':'TOPIC 03')
  const wait=()=>n('view').evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  const chosen=()=>q.locator('#chips .chip').count()
  const pressed=async(id,b=true)=>assert.equal(await n(id).getAttribute('aria-pressed'),String(b),id)
  await wait();await shot(id)
  const labels=q.locator('#labels button:visible')
  assert(await labels.count()>1)
  await act(labels.first());assert.equal(await chosen(),1);await click('clear')
  if(!offline){
   await click('catalog')
   for(const item of await q.locator('#items button').all())await act(item)
   await click('done');assert.equal(await chosen(),count)
   await click('solo');await pressed('solo')
   await click('solid');await pressed('solid')
   await click('ghost');await pressed('ghost')
   await click('clear');assert.equal(await chosen(),0)
   await click('outside');await pressed('outside');await click('section')
   await click('label-switch');await pressed('label-switch',false);await click('label-switch')
   await click('flow');await pressed('flow',false);await click('flow')
   const rect=await n('view').boundingBox()
   const X=rect.x+rect.width*.5,Y=rect.y+rect.height*.5
   await click('label-switch')
   if(mobile)await p.touchscreen.tap(X,Y)
   else await p.mouse.click(X,Y)
   assert.equal(await chosen(),1,'Click geometry directly')
   await click('clear');await click('label-switch')
   await n('explosion').press('ArrowRight');await wait()
   assert.equal(await n('explosion').inputValue(),'1')
   await n('explosion').press('ArrowLeft');await wait()
   assert.equal(await n('explosion').inputValue(),'0')
   if(!mobile&&await n('full').isVisible()){
    await click('full');await p.waitForFunction(()=>!!document.fullscreenElement)
    await click('full');await p.waitForFunction(()=>!document.fullscreenElement)
   }
   await click('in');await click('out');await click('fit')
   const r=await n('view').boundingBox()
   if(!mobile){
    const x=r.x+r.width*.5,y=r.y+r.height*.51
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+80,y+52,{steps:5});await p.mouse.up()
    assert.equal(await chosen(),0);await click('fit')
    await click('help');await act(q.locator('#guide .close'))
   }
  }
  for(let i=0;i<3;i++){
   await click('demo-'+i);await pressed('play');await wait();await click('play')
   await pressed('play',false);assert(await chosen()>=3)
   await shot(id+'-demo'+i)
   assert((await n('caption').textContent()).length>12)
  }
  await click('restore')
  if(turbo){
   for(const [i,a] of [[2,450],[3,630],[0,90],[1,270]]){
    await act(q.locator('[data-phase="'+i+'"]'));await wait()
    const deg=Number((await n('degree').innerText()).split('°')[0])
    assert.equal(deg,a);await pressed('play',false)
   }
   await shot('valves')
  }else{
   for(const item of await q.locator('[data-gear]').all())await act(item)
   assert.equal(await chosen(),3)
   await click('clear')
  }
  await click('catalog')
  for(const k of (turbo?['turbine','shaft','compressor']:['rotor','input','counter']))await act(q.locator('#items [data-part="'+k+'"]'))
  await click('done');assert.equal(await chosen(),3)
  await click('inspect');assert.equal(await chosen(),1);await pressed('solo')
  await click('play');await wait();await click('play')
  await shot(id+'-solo');await click('inspect');assert.equal(await chosen(),3)
  if(mobile){
   await click('more');await act(q.locator('#details .close'))
   await p.setViewportSize({width:844,height:390});await wait();await shot(id+'-wide')
   assert.equal(await chosen(),3)
  }
  await click('large');await click('quick');await pressed('play');await wait()
  await click('quick');await click('large');await pressed('play',false)
  if(mobile)await p.setViewportSize({width:390,height:844})
  await click('clear')
  await click('separate');await wait();assert.equal(await n('explosion').inputValue(),'100')
  await shot(id+'-split');await click('assemble');await wait()
  assert.equal(await n('explosion').inputValue(),'0')
  await n('speed').selectOption('.5');await n('power').press('ArrowRight');await wait()
  assert.equal(await n('percent').textContent(),'65%')
  await click('restart');await pressed('play');await click('restore')
  await pressed('play',false);assert.equal(await chosen(),0)
  assert.equal(await n('speed').inputValue(),'1')
  await click('lang');await click('lang')
  await click('to-library')
  await p.locator('#heart').waitFor({state:'visible'})
  assert.equal(await p.locator('html').getAttribute('lang'),offline?'en':'zh-CN')
  if(!offline)assert(!files.includes((turbo?'motor':'turbo')+'.html'))
  console.log('PASS',id,offline?'offline':'web',mobile?'touch':'desktop',count,'parts, demos, motion, controls, return')
 }
 await p.close()
}
try{
 await verify(false,false)
 await verify(true,false)
 if(!process.env.LIVE_BASE&&cpu)await verify(true,true)
 assert.deepEqual(errors,[])
 console.log('PASS',cpu?'software':'WebGL 2',process.env.LIVE_BASE||'local')
}finally{await browser.close();server.close()}

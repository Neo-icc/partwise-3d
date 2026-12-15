import {local} from './server.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {excludeStressTraffic} from './quiet-load.mjs'
const out=process.env.EVIDENCE_DIR||'checks/mobile';mkdirSync(out,{recursive:true})
const {url,server}=await local(),base=process.env.LIVE_BASE||url
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
const problems=[]
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN',reducedMotion:'reduce'})
 page.on('pageerror',e=>{problems.push(e.message);console.log('ERROR',e.message.slice(0,100))})
 await excludeStressTraffic(page)
 page.setDefaultTimeout(7500)
 const el=s=>page.locator(s)
 const tap=async s=>el('#'+s).tap()
 const after=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))))
 const size=async(w,h)=>{await page.setViewportSize({width:w,height:h});await after()}
 const shot=async s=>{
  await after()
  const info=await page.evaluate(()=>{
   const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect()
   const area=rect('#area,#usable'),dock=rect('.bottom,#bottom'),rail=q('#rail'),bar=rect('.tools,#tools'),head=rect('header')
   const buttons=Array.from(document.querySelectorAll('header button,#presets button,#quick-play,#big-view,#show-panel,#isolate,#clear,.player button,#transport button,#phases button,#palette,#clock,#explosion,#slice,#speed,#only,#xray,#solo'))
   const blocked=buttons.filter(b=>{const r=b.getBoundingClientRect()
    if(!r.height||!r.width||b.closest('dialog')||b.disabled||b.inert||b.closest('[inert]'))return false
    if(b.closest('#rail')&&(r.bottom>rail.getBoundingClientRect().bottom+1||r.top<rail.getBoundingClientRect().top-1))return false
    return !b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
   }).map(b=>b.id||b.innerText)
   const space=bar.width>120?bar.y-area.bottom:bar.x-area.right
   return {area:[area.width,area.height],overflow:rail.scrollHeight-rail.clientHeight,expand:!!q('#show-panel').offsetHeight,blocked,space:Math.round(space),top:bar.top-head.bottom,extra:bar.bottom-dock.top,width:document.documentElement.scrollWidth-innerWidth}
  })
  console.log(s,JSON.stringify(info))
  if(info.width>1||info.area[1]<75||info.area[0]<135||info.blocked.length||info.space<-1)problems.push(s)
  await page.screenshot({path:out+'/'+s+'.jpg',quality:89})
 }
 await page.goto(base)
 await page.screenshot({path:out+'/home.jpg',quality:90})
 for(const type of ['bicycle','heart']){
  const bike=type==='bicycle',control=bike?'motion':'play'
  await size(390,844); await page.goto(base+type+'.html')
  await el('canvas[data-renderer]').waitFor()
  await el('#loading').waitFor({state:'hidden'})
  await shot(type+'-start')
  assert(await el('#mobile-tip').isVisible())
  await tap(bike?'demo-drive':'valve');await tap(control)
  const selected=async()=>el('#chips .chip').count()
  const n=await selected();assert(n>=3)
  await shot(type+'-select')
  await size(844,390);await shot(type+'-wide')
  assert.equal(await selected(),n)
  assert(await el('#mobile-tip').isVisible())
  await tap('big-view');await shot(type+'-large')
  await tap('quick-play')
  assert.equal(await el('#'+control).getAttribute('aria-pressed'),'true')
  await size(360,640);await shot(type+'-large-tall')
  await tap('quick-play');await tap('big-view')
  assert.equal(await el('#'+control).getAttribute('aria-pressed'),'false')
  assert.equal(await selected(),n)
  await shot(type+'-360')
  await size(320,568);await shot(type+'-320')
  if(await el('#show-panel').isVisible()){await tap('show-panel');await after();await page.screenshot({path:out+'/'+type+'-more.jpg'});await tap('show-panel')}
  await size(568,320);await shot(type+'-568')
  await tap('clear');await shot(type+'-568-start')
  await size(667,375);await shot(type+'-667')
  await tap('lang');await shot(type+'-667-en')
  await size(320,568);await shot(type+'-320-en')
  await tap('lang');await size(390,844)
  if(!bike){
   await tap('loop');await shot('heart-loop')
   await tap('big-view');await shot('heart-loop-big')
   await tap('big-view');await tap('cut');await shot('heart-cut')
  }else{
   await tap('separate');await size(844,390)
   assert.equal(await el('#explosion').inputValue(),'100')
   await shot('bicycle-split')
   await tap('assemble')
  }
  await tap('mobile-tip');assert(!await el('#mobile-tip').isVisible())
  await tap('to-library')
  await el('#bicycle').waitFor()
 }
 console.log('Issues:',problems)
 assert.deepEqual(problems,[])
 console.log('PASS. Mobile orientation, selection retention, screen controls, enlarged view and hints.')
}finally{await browser.close();server.close()}

import {excludeStressTraffic} from './quiet-load.mjs'
import {chromium} from 'playwright-core'
import {local} from './server.mjs'
import assert from 'node:assert/strict'
import {readFileSync,mkdirSync} from 'node:fs'
const {url:host,server}=await local()
const base=process.env.LIVE_BASE||host
const out=process.env.EVIDENCE_DIR||'checks/final'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:[process.env.CPU_RENDER?'--disable-webgl':'--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const errors=[]
try{
const track=p=>{
 p.on('pageerror',e=>errors.push(String(e).slice(0,240)))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,240))})
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().slice(0,200)])})
 p.setDefaultTimeout(35000)
}
const shot=async(p,n)=>{await p.mouse.move(4,4);await p.screenshot({path:out+'/'+n+'.jpg',quality:94})}
const settle=p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
const p=await browser.newPage({reducedMotion:'reduce',locale:'zh-CN'})
await excludeStressTraffic(p)
track(p)
const network=[]
p.on('request',q=>{if(!q.url().startsWith('data:'))network.push(q.url())})
assert.equal((await p.goto(base)).status(),200)
await p.locator('#heart').waitFor()
console.log('Landing requests',network)
assert(network.every(x=>x==='https://partwise-ideas-neo-icc.boiledkoala128.chatgpt.site/event'||x.startsWith(base)&&!x.endsWith('bicycle.html')&&!x.endsWith('heart.html')))
assert.equal(await p.locator('canvas,iframe').count(),0)
for(const [width,height] of [[1440,900],[1280,720],[1024,768],[912,1368],[768,1024],[390,844],[360,640],[320,568],[844,390],[667,375]]){
 await p.setViewportSize({width,height})
 for(const en of [false,true]){
  if(en)await p.locator('#lang').click()
  await settle(p)
  const stats=await p.evaluate(()=>{
   const cards=Array.from(document.querySelectorAll('.card')).map(c=>{
    const {x,y,width,height,bottom,right}=c.getBoundingClientRect()
    const target=c.querySelector('.open').getBoundingClientRect(),img=c.querySelector('img')
    return {x,y,width,height,bottom,right,visible:img.complete&&img.naturalWidth>0,hitable:c.contains(document.elementFromPoint(target.x+target.width/2,target.y+target.height/2)),overflow:c.scrollWidth-c.clientWidth}
   })
   return {cards,w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight}
  })
  console.log('Home',width,height,en?'en':'cn',stats.w,stats.h,stats.cards.map(c=>[Math.round(c.bottom),c.overflow,c.hitable]))
  await shot(p,'home-'+width+(en?'-en':''))
  const [a,b]=stats.cards
  assert(a.right<=b.x&&Math.abs(a.y-b.y)<2&&a.visible&&b.visible)
  assert(stats.w<=width+1)
  assert(a.overflow<2&&b.overflow<2)
  if(width>320){assert(a.hitable&&b.hitable)}
  if(en)await p.locator('#lang').click()
 }
}
await p.locator('#guide').click();assert(await p.locator('#manual').isVisible())
await p.locator('#manual .close').click();assert(!await p.locator('#manual').isVisible())
await p.close()
async function flow({mobile=false,offline=false,english=false}){
 const viewport=mobile?{width:390,height:844}:{width:1440,height:900}
 const p=await browser.newPage({viewport,reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile,locale:'zh-CN'})
await excludeStressTraffic(p)
 const log=[];track(p)
 p.on('request',r=>{if(!r.url().startsWith('data:'))log.push(r.url())})
 const url=offline?host+'all.html':base
 await p.goto(url)
 const use=async loc=>mobile?loc.tap():loc.click()
 const key=(offline?'offline':mobile?'mobile':'desktop')
 if(english)await use(p.locator('#lang'))
 for(const id of ['bicycle','heart']){
   log.splice(0)
   const bike=id==='bicycle',other=bike?'heart':'bicycle'
   await use(p.locator('#'+id+' .open'))
   const q=offline?p.frameLocator('#offline-view'):p
   await q.locator('#to-library').waitFor()
   await q.locator('canvas#view[data-renderer]').waitFor({state:'visible',timeout:40000})
   await q.locator('#loading').waitFor({state:'hidden'})
   await q.locator(bike?'#demo-drive':'#pump').waitFor()
   assert.equal(await q.locator('canvas#view').count(),1)
   assert.equal(await q.locator('canvas#view').getAttribute('data-renderer'),process.env.CPU_RENDER?'canvas':'webgl2')
   assert.equal(await q.locator(bike?'#cut':'#demo-drive').count(),0)
   assert(!log.some(x=>x.endsWith(other+'.html')))
   if(!offline)assert(p.url().includes(id+'.html'))
   assert.equal(await q.locator('#library-name').textContent(),english?'Home':'返回首页')
   await shot(p,key+'-'+id)
   await use(q.locator(bike?'#demo-drive':'#valve'))
   const control=q.locator(bike?'#motion':'#play')
   assert.equal(await control.getAttribute('aria-pressed'),'true')
   await use(control)
   assert.equal(await control.getAttribute('aria-pressed'),'false')
   await use(q.locator('#clear'))
   if(bike){
    await use(q.locator('#separate'));assert.equal(await q.locator('#explosion').inputValue(),'100')
    await use(q.locator('#assemble'));assert.equal(await q.locator('#explosion').inputValue(),'0')
   }else{
    await use(q.locator('#exchange'));await use(control);await use(q.locator('#palette'))
    assert.equal(await q.locator('#loop').getAttribute('aria-pressed'),'true')
    assert.equal(await q.locator('#palette').getAttribute('aria-pressed'),'true')
   }
   await use(q.locator('#to-library'))
   await p.locator('.card#'+other).waitFor({state:'visible'})
   assert.equal(await p.locator('canvas,iframe').count(),0)
   assert.equal(await p.locator('html').getAttribute('lang'),english?'en':'zh-CN')
   console.log('PASS',key,id,'selection, play/pause, clear, independent page, return.')
 }
 await p.close()
}
await flow({})
await flow({mobile:true,english:true})
if(!process.env.LIVE_BASE)await flow({offline:true})
assert.deepEqual(errors,[])
console.log('PASS. Two separate models, desktop and touch, bilingual navigation and return.')
}finally{if(errors.length)console.log(errors.slice(0,4));server.close();await browser.close()}

import {chromium} from 'playwright-core'
import {local} from './server.mjs'
import assert from 'node:assert/strict'
const {server,url}=await local()
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
const errors=[]
let checks=0
try{
 const p=await browser.newPage({locale:'zh-CN',viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(10000)
 p.on('pageerror',err=>errors.push(err.message))
 for(const topic of ['bicycle','heart','motor','turbo','camera']){
  const car=['motor','turbo','camera'].includes(topic)
  const n=k=>p.locator('#'+k),click=k=>n(k).tap()
  await p.goto(url+topic+'.html')
  await n('loading').waitFor({state:'hidden'})
  await click('lang')
  const pause=topic==='bicycle'?'motion':'play'
  await click(topic==='bicycle'?'demo-drive':topic==='heart'?'valve':'demo-1')
  await click(pause)
  for(const big of [false,true]){
   if(big)await click(car?'large':'big-view')
   await click('explain')
   await n('explain[data-state="playing"]').waitFor()
   const toggle=big?(car?'quick':'quick-play'):pause
   await click(toggle)
   await n('explain[data-state="paused"]').waitFor()
   const sizes=big?[[320,568],[390,844],[568,320],[667,375],[844,390]]:[[320,568],[360,640],[390,844],[568,320],[667,375],[844,390],[768,1024],[960,680],[1024,768],[1366,768],[390,844]]
   for(const [width,height] of sizes){
    await p.setViewportSize({width,height})
    const issues=await p.evaluate(async toggle=>{
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
     const issues=[]
     const cap=document.getElementById('voice-caption').getBoundingClientRect()
     const fits=r=>r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
     if(!fits(cap)||!cap.width)issues.push('caption')
     for(const b of document.querySelectorAll('#tools button,.tools button,#explain,#'+toggle)){
      const r=b.getBoundingClientRect()
      if(!r.width&&b.id!=='explain'&&b.id!==toggle)continue
      if(!fits(r)||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push([b.id,Math.round(r.x),Math.round(r.y)])
      if(cap.x<r.right&&cap.right>r.x&&cap.y<r.bottom&&cap.bottom>r.y)issues.push(b.id+' touches caption')
     }
     return issues
    },toggle)
    checks++
    if(issues.length){
     console.log(topic,big,width,issues)
     errors.push([topic,big,width,issues])
     await p.screenshot({path:'checks/voice/layout-'+topic+'-'+big+'-'+width+'.jpg'})
    }
   }
   await click(toggle)
   await n('explain[data-state="playing"]').waitFor()
   await click('explain')
  }
  console.log(topic,'checked')
 }
 console.log(checks,'layouts',errors.length,'failures')
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}

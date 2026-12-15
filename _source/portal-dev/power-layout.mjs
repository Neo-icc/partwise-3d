import {local} from './server.mjs'
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const {url,server}=await local()
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
const out='checks/power-layout'
mkdirSync(out,{recursive:true})
let bad=0
try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,reducedMotion:'reduce',locale:'zh-CN'})
 for(const id of ['turbo','motor']){
  await p.goto(url+id+'.html')
  await p.locator('#loading').waitFor({state:'hidden'})
  await p.locator('#demo-0').tap()
  await p.locator('#play').tap()
  for(const language of ['zh','en']){
   if(language==='en')await p.locator('#lang').tap()
   for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[667,375],[844,390],[768,1024],[960,680],[1024,768],[961,662],[1280,720]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))))
    const errs=await p.evaluate(()=>{
     const issues=[]
     if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)issues.push('overflow')
     for(const el of document.querySelectorAll('header button,#to-library,#deck button,#deck select,#deck input,#tools button,#labels button,#clear,#focus button,#more,#demos button,#inspect')){
      const rect=el.getBoundingClientRect()
      if(!rect.width||!rect.height||getComputedStyle(el).visibility==='hidden')continue
      const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
      if(!el.contains(hit))issues.push((el.id||el.innerText)+' blocked by '+(hit?.id||hit?.tagName))
     }
     return issues
    })
    if(errs.length||width===320||width===568||width===961)await p.screenshot({path:out+'/'+id+'-'+language+'-'+width+'.jpg',quality:87})
    if(errs.length){console.log(id,language,width,errs);bad++}
   }
  }
 }
 assert.equal(bad,0,'Unreachable controls')
 console.log('PASS four layouts per size / 44 engine viewports including Chinese and English')
}finally{await browser.close();server.close()}

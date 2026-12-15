import {excludeStressTraffic} from './quiet-load.mjs'
import {local} from './server.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const out=process.env.EVIDENCE_DIR||'checks/compat'
mkdirSync(out,{recursive:true})
const {url,server}=await local()
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage({viewport:{width:1180,height:757},locale:'zh-CN',reducedMotion:'reduce'})
await excludeStressTraffic(p)
 const errors=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,240))})
 const click=async selector=>p.locator(selector).click()
 const capture=async name=>{
   await p.mouse.move(5,200)
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
   await p.screenshot({path:out+'/'+name+'.jpg',quality:95})
   const pixels=await p.evaluate(()=>{
     const c=document.querySelector('canvas#view'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let alpha=0,faint=0
     for(let i=3;i<d.length;i+=4){
       if(d[i]>170)alpha++
       if(d[i]>0&&d[i]<50)faint++
     }
     return {alpha,faint}
   })
   console.log(name,pixels)
   assert(pixels.alpha>300)
   if(name.includes('ghost'))assert(pixels.faint>800)
 }
 await p.goto(process.env.LIVE_BASE||url)
 for(const item of ['bicycle','heart']){
   const bike=item==='bicycle'
   await click('#'+item)
   await p.locator('canvas#view[data-renderer]').waitFor({state:'visible',timeout:40000})
   await p.locator('#loading').waitFor({state:'hidden',timeout:15000})
   assert.equal(await p.locator('canvas#view').getAttribute('data-renderer'),'canvas')
   await capture(item+'-start')
   if(bike){
    for(const id of ['pedals','chain','rearWheel'])await click('.pin[data-id="'+id+'"]')
    await capture('bicycle-ghost')
    await click('#clear');await click('#separate');await capture('bicycle-split')
    await click('#assemble');await click('#demo-drive')
   }else{
    await click('#cut');await capture('heart-cut');await click('#loop');await capture('heart-flow')
    await click('#valve')
   }
   const fps=await p.evaluate(()=>new Promise(resolve=>{
    let n=0,t0=performance.now()
    function r(t){
      if(t>t0+1200)resolve((++n*1000/(t-t0)).toFixed(1))
      else{n++;requestAnimationFrame(r)}
    }
    requestAnimationFrame(r)
   }))
   console.log('Animation fps, including UI:',fps)
   await capture(item+'-playing')
   await click(bike?'#motion':'#play')
   await click('#to-library')
   await p.locator('#heart').waitFor()
 }
 assert.deepEqual(errors,[])
 console.log('PASS. No-WebGL fallback loads, draws both 3D models and animates.')
}finally{await browser.close();server.close()}

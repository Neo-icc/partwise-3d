import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {local} from './server.mjs'
import {excludeStressTraffic} from './quiet-load.mjs'
import {headIcons,iconAssets} from './icons.mjs'
const {url,server}=await local()
const base=process.env.LIVE_BASE||url
const ico=readFileSync('../partwise-3d/favicon.ico')
assert.equal(ico.readUInt32LE(0),65536)
assert.equal(ico.readUInt16LE(4),5)
for(const [i,sz] of [16,24,32,48,64].entries()){
 const j=6+i*16
 assert.equal(ico[j],sz)
 assert.equal(ico[j+1],sz)
 assert.equal(ico.readUInt16LE(j+6),32)
 assert(ico.readUInt32LE(j+8)+ico.readUInt32LE(j+12)<=ico.length)
}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage({locale:'zh-CN',reducedMotion:'reduce',viewport:{width:1200,height:820}})
 await excludeStressTraffic(p)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 for(const name of ['','index.html','bicycle.html','heart.html','motor.html','turbo.html','camera.html']){
  const result=await p.goto(base+name)
  assert.equal(result.status(),200)
  if(name&&name!=='index.html')await p.locator('#explain[data-state="idle"]').waitFor()
  else assert.equal(await p.locator('#topics a').count(),5)
  const findings=await p.evaluate(async()=>{
   const tags=Array.from(document.querySelectorAll('head link[rel~="icon"],head link[rel="apple-touch-icon"],head link[rel="manifest"]'))
   const manifest=tags.find(e=>e.rel==='manifest').href
   const app=await (await fetch(manifest)).json()
   const images=[...tags.filter(e=>e.rel!=='manifest').map(e=>e.href),...app.icons.map(i=>new URL(i.src,manifest).href)]
   const loaded=[]
   for(const link of images){
    const img=new Image()
    img.src=link
    await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=64
    const ctx=canvas.getContext('2d')
    ctx.drawImage(img,0,0,64,64)
    // A vertical slice through the mark must have three separated red bands.
    const pixels=ctx.getImageData(32,0,1,64).data
    let runs=0,prev=false
    for(let i=0;i<pixels.length;i+=4){
     const red=pixels[i]>165&&pixels[i+1]<150&&pixels[i+2]<130&&pixels[i+3]>120
     if(red&&!prev)runs++
     prev=red
    }
    loaded.push([new URL(link).pathname.split('/').pop(),img.width,img.height,runs])
   }
   return {loaded,head:tags.map(t=>t.outerHTML).join('\n'),short:app.short_name}
  })
  assert.equal(findings.short,'Partwise')
  assert.equal(findings.head,headIcons)
  assert.deepEqual(new Set(findings.loaded.map(r=>r[0])),new Set(iconAssets))
  for(const [file,width,height,bands] of findings.loaded){
   assert.equal(bands,3,name+' '+file)
   if(file.endsWith('.png')){
    assert.equal(width,height)
    assert.equal(width,file==='apple-touch-icon.png'?180:Number(file.match(/\d+/)[0]))
   }
  }
  console.log('PASS',name||'/',findings.loaded.map(([n,w,h,l])=>n+'='+l).join(', '))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}

// Run after building the library: node lab/mobile-check.mjs
// LIVE_BASE is optional and must include a trailing slash.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'
import {local} from '../portal-dev/server.mjs'
process.chdir(fileURLToPath(new URL('../portal-dev/',import.meta.url)))
const {server,url}=process.env.LIVE_BASE?{url:process.env.LIVE_BASE}:await local()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
const sizes=[[320,568],[356,735],[375,667],[390,844],[430,932],[650,930],[651,970],[768,1024],[820,1180],[960,1280],[844,390]]
async function run(topic){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',locale:'zh-CN',serviceWorkers:'block'})
 const touch=await page.context().newCDPSession(page)
 const $=id=>page.locator('#'+id)
 const tap=id=>$(id).tap()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>{
  const req=r.request(),u=new URL(req.url())
  if(req.method()==='GET'&&u.origin===new URL(url).origin&&!u.pathname.startsWith('/api/'))return r.continue()
  return r.abort()
 })
 function send(type,points=[]){
  return touch.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({id:i+1,x,y}))})
 }
 const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 async function countPixels(){
  await frame()
  return $('view').evaluate(c=>{
   const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let count=0
   for(let i=3;i<data.length;i+=4)if(data[i]>110)count++
   return count
  })
 }
 try{
  await page.goto(url+topic+'.html')
  await page.waitForSelector('#view[data-renderer="canvas"]')
  const labels=page.locator('#labels button:visible')
  await labels.first().waitFor()
  for(const reverse of [false,true]){
   await tap('fit');await frame()
   const start=await countPixels()
   const pair=await page.evaluate(()=>{
    const view=document.querySelector('#view'),r=view.getBoundingClientRect()
    for(const b of document.querySelectorAll('#labels button')){
     const rect=b.getBoundingClientRect()
     const x=rect.x+rect.width/2,y=rect.y+rect.height/2
     if(document.elementFromPoint(x,y)!==b)continue
     for(const f of [.65,.35,.55,.45]){
      const other=r.x+r.width*f
      if(Math.abs(other-x)>80&&document.elementFromPoint(other,y)===view)return [[x,y],[other,y]]
     }
    }
   })
   assert.ok(pair,'need one finger on a label and one on the canvas')
   if(reverse)pair.reverse()
   const mid=(pair[0][0]+pair[1][0])/2
   await send('touchStart',pair)
   for(let j=1;j<=6;j++)await send('touchMove',pair.map(([x,y])=>[mid+(x-mid)*(1-j*.055),y]))
   await send('touchEnd')
   assert.ok(await countPixels()<.8*start,'pinch must scale the model even on a label')
   assert.equal(await page.locator('.chip').count(),0,'no selection from a pinch')
   await send('touchStart',pair);await send('touchCancel');await frame()
   assert.equal(await page.locator('.chip').count(),0)
  }
  await tap('fit');await frame()
  await labels.first().tap()
  assert.equal(await page.locator('.chip').count(),1)
  await tap('clear');await labels.first().press('Enter')
  assert.equal(await page.locator('.chip').count(),1)
  await tap('clear')
  for(const language of ['zh','en']){
   if(language==='en')await tap('lang')
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});await frame()
    const checks=await page.evaluate(()=>{
     const home=document.querySelector('#to-library'),view=document.querySelector('#views')
     const rect=home.getBoundingClientRect(),mid=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
     return [home.contains(mid),rect.right<=view.getBoundingClientRect().left,view.getBoundingClientRect().right<=document.querySelector('nav').getBoundingClientRect().left]
    })
    assert.deepEqual(checks,[true,true,true],topic+' '+language+' '+width+'x'+height)
   }
  }
  await page.setViewportSize({width:768,height:1024})
  await tap('section');await tap('to-library')
  await $('new-topic').waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'),'en')
  assert.deepEqual(errors,[])
  console.log('PASS',topic,'label-first and canvas-first pinch, cancellation, tap, keyboard, bilingual header, tablet return')
 }finally{await page.close()}
}
try{for(const topic of ['eye','ear','plane','rocket','emotion'])await run(topic)}
finally{server?.close();await browser.close()}

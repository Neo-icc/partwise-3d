import {excludeStressTraffic} from './quiet-load.mjs'
import {chromium} from 'playwright-core'
import {serve} from './serve.mjs'
import assert from 'node:assert/strict'
import {parts} from '../heart/src/content.js'
const {server,url:base}=await serve()
const url=(process.env.LIVE_BASE||base)+'heart.html'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:[process.env.CPU_RENDER?'--disable-webgl':'--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800},locale:'zh-CN'})
await excludeStressTraffic(p)
 const problems=[]
 p.on('pageerror',err=>problems.push(err.message.slice(0,300)))
 p.on('request',r=>{if(r.url()!==url&&r.url()!=='https://partwise-ideas-neo-icc.boiledkoala128.chatgpt.site/event'&&!r.url().startsWith('data:'))problems.push(r.url().slice(0,100))})
 await p.goto(url)
 await p.waitForSelector('#loading',{state:'hidden',timeout:40000})
 const click=s=>p.locator(s).click({timeout:8000})
 const pressed=async(id,b)=>assert.equal(await p.locator(id).getAttribute('aria-pressed'),String(b))
 const step=()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
 await pressed('#play',true)
 await click('#cut')
 for(const id of [0,1,2,3,9,10,11,12]){
   const key='.tag[data-id="'+id+'"]'
   await click(key);await pressed(key,true)
   await click(key);await pressed(key,false)
 }
 await click('#play');await pressed('#play',false)
 for(let i=1;i<=5;i++){
   const sel='#phases button:nth-child('+i+')'
   await click(sel);await step();await pressed(sel,true)
 }
 await click('#replay');await pressed('#play',true)
 await click('#play')
 await click('#catalog')
 for(let i=0;i<parts.length;i++){
   const sel='.part[data-id="'+i+'"]'
   await click(sel);await pressed(sel,true)
 }
 await click('#clearlist')
 assert.equal(await p.locator('.part[aria-pressed=true]').count(),0)
 await click('#list .close')
 await click('#cut')
 await click('.tag[data-id="3"]');await click('.tag[data-id="11"]')
 await click('.chip:first-child button:first-child')
 assert.equal(await p.locator('#name').textContent(),parts[3][0])
 await click('#isolate');await click('#prev')
 assert.equal(await p.locator('#name').textContent(),parts[2][0])
 await click('#back');await click('.chip.on button:last-child')
 await click('#clear')
 await click('#help');await click('#guide .close')
 await click('#view');await p.keyboard.press('Escape')
 await click('#reset')
 if(await p.locator('#full').isVisible()){
   await click('#full')
   await p.waitForFunction(()=>!!document.fullscreenElement,null,{timeout:3000})
   await click('#full')
   await p.waitForFunction(()=>!document.fullscreenElement,null,{timeout:3000})
 }
 assert.deepEqual(problems,[])
 console.log('PASS. Autoplay, all section labels during motion, all 16 catalog entries, five phase buttons, replay, clear, chips, return, fullscreen if available.')
}finally{await browser.close();server.close()}

import {excludeStressTraffic} from './quiet-load.mjs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {serve} from "./serve.mjs"
import {chromium} from 'playwright-core'
import {parts} from '../heart/src/content.js'
const dir=process.env.EVIDENCE_DIR||'/tmp/heart-qa'
mkdirSync(dir,{recursive:true})
const {server,url:base}=await serve()
const url=(process.env.LIVE_BASE||base)+'heart.html'
const errors=[]
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:[process.env.CPU_RENDER?'--disable-webgl':'--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',locale:'zh-CN'})
await excludeStressTraffic(p)
p.on('pageerror',e=>errors.push(String(e).slice(0,300)))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
p.on('request',r=>{if(r.url()!==url&&r.url()!=='https://partwise-ideas-neo-icc.boiledkoala128.chatgpt.site/event'&&!r.url().startsWith('data:'))errors.push('External resource '+r.url().slice(0,120))})
p.setDefaultTimeout(40000)
await p.goto(url)
await p.waitForSelector('#loading',{state:'hidden'})
const el=id=>p.locator('#'+id)
const hit=id=>el(id).click()
const text=id=>el(id).textContent()
const pressed=async(id,b)=>assert.equal(await el(id).getAttribute('aria-pressed'),String(b),id)
const wait=()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
const input=async(id,x)=>{await p.evaluate(([id,x])=>{const e=document.getElementById(id);e.value=x;e.dispatchEvent(new Event('input'))},[id,x]);await wait()}
const seek=x=>input('clock',x)
const shot=async name=>{
 await p.mouse.move(4,46);await wait()
 await p.screenshot({path:dir+'/'+name+'.jpg',quality:95})
 console.log(name)
}
const row=id=>p.locator('.part[data-id="'+id+'"]')
const tag=id=>p.locator('.tag[data-id="'+id+'"]')
const selected=async n=>assert.equal(await p.locator('.part[aria-pressed=true]').count(),n)
await pressed('play',false)
await shot('start')
await p.mouse.click(780,466);await selected(1)
await hit('clear');await selected(0)
await p.mouse.move(780,459);await p.mouse.down();await p.mouse.move(570,474,{steps:3});await p.mouse.up()
await selected(0)
await wait();assert.equal(await text('orientation'),'侧面观')
await hit('home');await hit('zin');await hit('zout')
await input('slice',54);await shot('fade')
await hit('expose');await pressed('cut',true)
assert.equal(await text('pct'),'100%')
await seek(350);await shot('full-volume')
await seek(760);await shot('low-volume')
await hit('loop');await seek(680);await shot('double')
assert(await el('exchangePanel').isVisible())
const colors=()=>p.evaluate(()=>['gain','lose'].map(id=>document.getElementById(id).style.backgroundColor))
const previous=await colors()
await seek(30);assert.notDeepEqual(previous,await colors())
await hit('palette');await pressed('palette',true);await shot('red')
await hit('streams');assert(!await el('exchangePanel').isVisible());await hit('streams')
await hit('valve')
for(const [i,t] of [140,350,425,560,765].entries()){
 await seek(t)
 const v=await p.locator('#valvestate b').allTextContents()
 const a='开放',b='关闭'
 assert.deepEqual(v,i<2?[a,a,b,b]:i===3?[b,b,a,a]:[b,b,b,b])
 if(i===2||i===4)assert.equal(await text('ml'),i===2?'120':'50')
 if(i===3)await shot('valves')
}
await pressed('play',false)
await hit('solo');await pressed('solo',true)
await hit('xray');await pressed('xray',true)
await hit('clear');await selected(0)
await hit('reset');await hit('cut')
for(const id of [2,11,3,12])await tag(id).click()
await selected(4);await hit('catalog');await row(8).click();await hit('done');await selected(5)
await seek(546);await shot('combined')
await hit('read');assert(await el('guide').isVisible());await p.keyboard.press('Escape')
await hit('isolate');assert.equal(await text('name'),'主动脉')
await shot('isolated')
for(const id of [13,0,1,2,3,4,9,10,11,12,5,6,7,8]){
  await hit('next')
  assert.equal(await text('name'),parts[id][0])
}
await hit('back');await selected(5);await wait()
assert.equal(await el('clock').inputValue(),'546')
await hit('clear');await selected(0)
await hit('help');await p.keyboard.press('Escape')
await hit('pump');await pressed('play',true)
await el('speed').selectOption('0.1')
const time=await el('clock').inputValue()
await p.waitForFunction(old=>document.getElementById('clock').value!==old,time)
await hit('play');await pressed('play',false)
await hit('exchange');await pressed('loop',true);await hit('play')
await hit('catalog');await row(14).click();await row(15).click();await hit('done')
assert.equal(await text('name'),'全身组织')
await hit('cut');await selected(0)
await hit('reset');await hit('labels');assert(!await tag(3).isVisible())
await hit('labels');await hit('lang');assert.equal(await text('phase'),'Filling')
await hit('loop');await shot('en');await hit('lang')
for(const [width,height] of [[1280,720],[1024,768],[390,844],[360,640],[844,390]]){
 await p.setViewportSize({width,height})
 await hit('loop');await seek(450);await shot('circulation-'+width)
 await hit('cut');await seek(140);await shot('section-'+width)
 await tag(3).click()
 await hit('catalog');await row(11).click();await hit('done');await selected(2)
 await shot('selected-'+width)
 await hit('clear');await selected(0);await hit('reset')
}
assert.deepEqual(errors,[])
console.log('PASS. Offline, playback, all stages, tracer colors, rotation, controls, 14 isolated structures, 16 selection entries, languages and responsive views.')
}finally{if(errors.length)console.error(errors.slice(0,3));await browser.close();server.close()}


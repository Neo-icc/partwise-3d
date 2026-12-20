// Run from _source after building the library with Playwright and Chromium.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {local} from '../portal-dev/server.mjs'
import {mkdirSync} from 'node:fs'
const folder=process.env.EVIDENCE_DIR
if(folder)mkdirSync(folder,{recursive:true})
process.chdir(fileURLToPath(new URL('../portal-dev/',import.meta.url)))
const {server,url}=await local()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl','--disable-dev-shm-usage']})
const err=[]
const checkOffline=process.env.OFFLINE
try{
 const p=await browser.newPage({viewport:{width:1370,height:862},deviceScaleFactor:process.env.GL ? 0.65 : 1,locale:'zh-CN'})
 p.on('pageerror',e=>err.push(String(e)))
 p.setDefaultTimeout(process.env.GL?30000:11000)
 await p.addInitScript(()=>{
  const fn=AudioContext.prototype.createOscillator
  window.freq=[]
  AudioContext.prototype.createOscillator=function(){
   const x=fn.call(this);window.freq.push(x.frequency);return x
  }
 })
 await p.route('**/*',r=>r.request().url().startsWith(url)&&!r.request().url().includes('/api/')?r.continue():r.abort())
 const save=async key=>{if(folder)await p.screenshot({path:folder+'/'+key+'.jpg',quality:91})}
 await p.goto(url+(checkOffline?'all.html':'index.html'))
 await p.waitForSelector('#topics .card')
 if(checkOffline)await p.context().setOffline(true)
 assert.equal(await p.locator('#topics .card').count(),10)
 assert.deepEqual(await p.locator('#topics .card').evaluateAll(nodes=>nodes.map(x=>x.id).slice(-2)),['eye','ear'])
 assert.equal(await p.locator('#topics .fresh').count(),2)
 for(const id of ['eye','ear']){
  const eye=id==='eye'
  await p.locator('#new-topic').click()
  await p.waitForTimeout(620)
  await save('senses')
  await p.locator('#'+id+' .open').click()
  const view=checkOffline?p.frameLocator('#offline-view'):p
  const $=selector=>view.locator(selector)
  const click=key=>$('#'+key).click()
  const edit=async(key,v)=>{await $('#'+key).evaluate((n,x)=>{n.value=x;n.dispatchEvent(new Event('input',{bubbles:true}))},v);await p.waitForTimeout(225)}
  await $('#view[data-renderer]').waitFor()
  await $('#labels button').first().waitFor()
  assert.equal(await $('#demos button').count(),7)
  assert.equal(await $('#items button').count(),14)
  await save(id+'-hero')
  await click('tour')
  await $('#explain[data-cue=scene0_0][data-audio=recorded][data-state=playing]').waitFor()
  await click('play')
  await $('#explain[data-state=paused]').waitFor()
  await click('play')
  const rect=await $('#view').boundingBox()
  await p.mouse.move(rect.x+rect.width*.61,rect.y+rect.height*.4)
  await p.mouse.down();await p.mouse.move(rect.x+rect.width*.42,rect.y+rect.height*.5,{steps:3});await p.mouse.up()
  await $('#follow[aria-pressed=false]').waitFor()
  await click('follow');await $('#follow[aria-pressed=true]').waitFor()
  assert.equal(await $('#explain').getAttribute('data-state'),'playing')
  await click('explain')
  if(!checkOffline){
   for(let i=0;i<7;i++){
    await click('demo-'+i);await edit('time',426)
    assert.equal(await $('#play').getAttribute('aria-pressed'),'false')
    assert.match(await $('#phase').textContent(),new RegExp('0'+(i+1)))
    if(i===3||i===5){await p.waitForTimeout(725);await save(id+'-scene'+i)}
    await click('notes')
    assert.ok(await $('.quote').count()>=3)
    assert.equal(await $('.answers').first().locator('button').count(),2)
    await $('.answers').first().locator('button').first().click()
    assert.ok((await $('#detail-text [aria-live]').textContent()).length>10)
    if(i===3)await save(id+'-study')
    await $('.quote').nth(1).click()
    await $('#explain[data-cue=scene'+i+'_1][data-audio=recorded]').waitFor()
    await click('explain')
   }
   await click('restore')
   const set=async(k,v)=>{
    await $('#setting').selectOption(k);await edit('power',v)
   }
   const read=async k=>Number(await $('#val'+k).textContent())
   if(eye){
    await set('light',20);assert.equal(await read(0),6)
    const large=await read(1)
    await edit('power',80);assert.equal(await read(0),3)
    assert.ok(Math.abs(large/(await read(1))-4)<.04)
    await set('distance',25);assert.equal(await read(1),25)
    await set('myopia',4);assert.equal(await $('#val1').textContent(),'偏前')
    await click('correction');await p.waitForTimeout(300);assert.equal(await $('#val1').textContent(),'清晰')
   }else{
    await set('freq',250);assert.equal(await read(0),250)
    await edit('power',2000);assert.equal(await read(0),2000)
    await set('amp',28);assert.equal(await read(0),2000);assert.equal(await read(1),28)
    await p.waitForTimeout(450)
    assert.ok(await p.evaluate(()=>window.freq.some(t=>Math.abs(t.value-2000)<3)))
   }
   await click('sfx');await click('sfx')
   await click('restore');await edit('explosion',100);await save(id+'-exploded')
   await edit('explosion',0)
   await click('catalog')
   for(let i=0;i<3;i++)await $('#items button').nth(i+2).click()
   await click('done')
   assert.equal(await $('.chip').count(),3)
   await click('solo');await click('ghost');await click('inspect');assert.equal(await $('.chip').count(),1)
   await click('inspect');assert.equal(await $('.chip').count(),3)
   await click('clear');assert.equal(await $('.chip').count(),0)
  }
  await click('restore');await click('lang')
  await $('#app:lang(en)').waitFor()
  await click('demo-2');await click('explain')
  await $('#explain[data-cue=scene2_0][data-audio=recorded]').waitFor()
  await click('explain');await click('restore');await click('lang')
  await click('to-library')
  await p.locator('#new-topic').waitFor()
  console.log('PASS',id,checkOffline?'standalone offline':'site','two languages, guided audio, pause, drag, resume, return')
 }
 assert.deepEqual(err,[])
}finally{await browser.close();server.close()}

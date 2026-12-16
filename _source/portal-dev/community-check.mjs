import {chromium} from 'playwright-core'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import worker from '../sites/partwise-ideas-neo-icc/worker/index.js'
import {environment} from '../sites/partwise-ideas-neo-icc/test/db.js'
const env=environment()
const home='https://neo-icc.github.io/partwise-3d/',api='https://api.alevelplan.com/'
const preview=process.argv.includes('--preview-api'),live=process.argv.includes('--live')
const out='checks/'+(live?'live':'community')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-dev-shm-usage','--disable-webgl']})
const errors=[]
const proposals='显微镜如何放大图像？'
async function visit(ip,width=1280,height=830,context=null) {
 const p=await (context||await browser.newContext({viewport:{width,height},locale:'zh-CN',isMobile:width<600,hasTouch:width<600})).newPage()
 p.setDefaultTimeout(13500)
 p.on('pageerror',e=>errors.push(e.message.slice(0,180)))
 p.on('response',r=>{if(r.url().startsWith(api)&&r.status()>=400)console.log('response',r.url().split('?')[0],r.status())})
 if(!preview&&!live)await p.route(api+'**',r=>r.abort())
 if(!live)await p.route(home+'**',async route=>{
  const path=new URL(route.request().url()).pathname.split('/').at(-1)||'index.html'
  if(!['index.html','topics.js','bicycle.html','bicycle.webp','heart.html','heart.webp','motor.html','turbo.html','motor.webp','turbo.webp','camera.html','camera.webp'].includes(path))return route.abort()
  if(path.endsWith('.html')&&!preview)return route.fulfill({contentType:'text/html; charset=utf-8',body:readFileSync('../partwise-3d/'+path,'utf8').replaceAll(api,'https://partwise.invalid/')})
  await route.fulfill({path:'../partwise-3d/'+path})
 })
 if(!live&&!preview)await p.route('https://partwise.invalid/**',async route=>{
  const req=route.request()
  const headers={...req.headers(),'CF-Connecting-IP':ip,'CF-IPCountry':ip.endsWith('1')?'CN':'GB'}
  const r=await worker.fetch(new Request(req.url(),{method:req.method(),headers,body:req.postData()||undefined}),env)
  await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()})
 })
 await p.goto(home)
 await p.waitForFunction(()=>Number(document.querySelector('#openStats bdi')?.textContent)>0,null,{timeout:19000}).catch(async e=>{console.log('count error',errors,await p.locator('#openStats').innerText());throw e})
 return p
}
const shot=(p,f)=>p.screenshot({path:out+'/'+f+'.jpg',quality:90})
async function ready(p){
 await p.locator('#statsPanel .report').waitFor({state:'visible'})
 const byline=p.locator('#community .maker')
 assert.equal(await byline.innerText(),'由 Stephen 校长手搓')
 assert(await byline.isVisible())
 assert(await byline.evaluate(n=>n.getBoundingClientRect().bottom<innerHeight&&n.scrollWidth<=n.clientWidth+1))
}
const close=p=>p.locator('#community .close').click()
try{
 const p=await visit('192.0.2.1')
 await shot(p,'library')
 await p.click('#openStats');await ready(p)
 await shot(p,'community-stats')
 console.log('Initial overview',await p.locator('.metrics').innerText(),'region totals',await p.locator('.regions').innerText(),'this IP rows',await p.locator('tr.mine').count())
 assert.equal(await p.locator('tr.mine').count(),0)
 assert(!/192\.0\.2\./.test(await p.locator('#statsPanel').innerText()))
 await p.keyboard.press('Escape')
 await p.click('#openIdeas')
 assert(!await p.locator('#community .maker').isVisible())
 await p.locator('.ranking>:first-child').waitFor()
 await shot(p,'community-ideas')
 assert.match(await p.locator('#ideaPanel .intro').innerText(),/只能投一票/)
 if(!live&&!preview){
  assert(await p.locator('.ranking .empty').isVisible())
  await p.fill('#ideaPanel input',proposals)
  await p.click('#ideaPanel .publish')
  await p.locator('.idea .vote[aria-pressed="true"]').waitFor()
  await p.fill('#ideaPanel input','涡轮如何推动飞机？');await p.click('#ideaPanel .publish')
  await p.locator('.idea:nth-child(2)').waitFor()
  const other=await visit('192.0.2.2',390,844)
  await shot(other,'phone');await other.tap('#openIdeas')
  const line=other.locator('.idea').filter({hasText:'显微镜'})
  const tab=await visit('192.0.2.2',390,844,other.context())
  const stale=await visit('192.0.2.2',390,844)
  for(const page of [tab,stale]){
    await page.click('#openIdeas')
    await page.locator('.idea:nth-child(2) button[aria-pressed="false"]').waitFor()
  }
  const original=await line.locator('button').boundingBox()
  const xy=[original.x+original.width/2,original.y+original.height/2]
  await other.touchscreen.tap(...xy)
  await other.locator('.idea:first-child button[aria-pressed="true"]').waitFor()
  assert.equal(await other.locator('.idea:first-child .title').innerText(),proposals)
  assert.equal(await line.locator('.vote b').innerText(),'2')
  for(let k=0;k<4;k++)await other.touchscreen.tap(...xy)
  const locked=page=>page.locator('.idea').filter({hasText:'显微镜'}).locator('button[aria-pressed="true"]:disabled')
  await locked(tab).waitFor()
  for(const page of [other,tab]){
    assert.equal(await locked(page).locator('b').innerText(),'2')
    assert.equal(await locked(page).locator('span').innerText(),'已支持')
    assert.equal(await page.locator('.idea:nth-child(2) .vote b').innerText(),'1')
  }
  await stale.locator('.idea').filter({hasText:'显微镜'}).locator('button').tap()
  await locked(stale).waitFor()
  assert.equal(await locked(stale).locator('b').innerText(),'2')
  await tab.close();await stale.close()
  await shot(other,'vote-phone')
  await other.tap('#community .close')
  await other.tap('#openStats');await ready(other)
  assert.equal(await other.locator('.metric:first-child b').innerText(),'2')
  assert.equal(await other.locator('.region').count(),2)
  await shot(other,'stats-phone')
  await other.tap('#community .close')
  await other.reload()
  await other.tap('#openIdeas')
  await locked(other).waitFor()
  assert.equal(await locked(other).locator('b').innerText(),'2')
  await other.fill('#ideaPanel input',' 显微镜如何放大图像 ')
  await other.tap('.publish')
  await other.locator('#ideaPanel .status').filter({hasText:'未重复计票'}).waitFor()
  await p.click('#community .reload')
  await p.locator('.idea:first-child .vote b').filter({hasText:'2'}).waitFor()
  await shot(p,'votes')
  console.log('PASS. Two browser profiles with isolated SQL data, single vote, repeat taps, synced tabs, stale session, duplicate idea and refresh.')
  await other.close()
 }
 await close(p)
 await p.click('#lang')
 await p.setViewportSize({width:320,height:568})
 await p.click('#openIdeas')
 await p.locator('.ranking>:first-child').waitFor()
 assert.equal(await p.locator('#panelName').innerText(),'What should we build next?')
 assert(await p.locator('#community').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
 await close(p)
 await p.click('#lang')
 if(!preview&&!live){
  await p.reload()
  await p.waitForFunction(()=>document.querySelector('#openStats bdi')?.textContent==='2')
  await p.click('#openStats')
  await ready(p)
  assert(Number(await p.locator('.metric:nth-child(2) b').innerText())>=2)
  assert(Number(await p.locator('.metric:nth-child(3) b').innerText())>2)
  await close(p)
  await p.route('https://partwise.invalid/**',r=>r.abort())
  await p.click('#openIdeas')
  await p.locator('#ideaPanel .status.error').waitFor()
  await close(p)
  await p.click('#bicycle')
  await p.waitForSelector('canvas#view')
  console.log('PASS. Repeat visits and clicks, failure message, model still loads with API unavailable.')
 }else{
  await p.setViewportSize({width:390,height:844})
  await p.click('#openStats');await ready(p)
  await shot(p,'stats-phone')
  console.log('Aggregate counts',await p.locator('.metric b').allInnerTexts())
 }
 assert.deepEqual(errors,[])
 console.log('PASS. Library links, live CORS or isolated service, stats, privacy, bilingual dialogs, keyboard and small viewport.',{live,preview})
}finally{await browser.close()}

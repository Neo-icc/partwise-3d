import {excludeStressTraffic} from './quiet-load.mjs'
// Run from the project root after npm run build. Serve only the built document.
// Changing DEMO_URL cannot redirect these checks to another site.
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {parts} from '../src/bicycle.js'
import {details,notes} from '../src/guide.js'

const doc=await readFile('../partwise-3d/bicycle.html')
const out=process.env.EVIDENCE_DIR||'evidence'
const candidates=[process.env.CHROME_PATH,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',...[process.env.PROGRAMFILES,process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA].filter(Boolean).flatMap(root=>[join(root,'Google','Chrome','Application','chrome.exe'),join(root,'Microsoft','Edge','Application','msedge.exe')])]
const executablePath=candidates.find(p=>p&&existsSync(p))
if(!executablePath)throw Error('请先把 CHROME_PATH 设为 Chrome、Edge 或 Chromium 可执行文件的完整路径。')
process.env.CHROME_PATH=executablePath
const server=createServer((req,res)=>{
  if(req.url!=='/') {res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(doc)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const url=process.env.LIVE_BASE?process.env.LIVE_BASE+'bicycle.html':'http://127.0.0.1:'+server.address().port+'/'
process.env.DEMO_URL=url
let browser
try{
  const hash=createHash('sha256').update(doc).digest('hex')
  console.log('Build SHA-256',hash)
  if(!process.argv.includes('--shots-only'))await import('./bike-check.mjs')
  await mkdir(join(out,'parts'),{recursive:true})
  browser=await chromium.launch({executablePath,args:[process.env.CPU_RENDER?'--disable-webgl':'--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',deviceScaleFactor:1,locale:'zh-CN'})
await excludeStressTraffic(page)
  const errors=[],shots=[],checked=[]
  page.setDefaultTimeout(40000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(r.url()!==url&&r.url()!=='https://partwise-ideas-neo-icc.boiledkoala128.chatgpt.site/event'&&!r.url().startsWith('data:'))errors.push(r.url())})
  const el=id=>page.locator('#'+id)
  const click=id=>el(id).click()
  const pin=id=>page.locator('.pin[data-id="'+id+'"]')
  const row=id=>page.locator('.row[data-id="'+id+'"]')
  const sub=id=>page.locator('[data-detail="'+id+'"]')
  const selected=async n=>assert.equal(await page.locator('.row[aria-pressed=true]').count(),n)
  const settle=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
  const snap=async(name,description)=>{
    await page.mouse.move(4,84)
    await settle()
    const s=await page.evaluate(()=>{
      const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(x=>Math.round(x*10)/10)}
      return {viewport:[innerWidth,innerHeight],safeArea:box('#usable'),controls:box('.controls'),
        selection:[...document.querySelectorAll('.row.selected')].map(b=>b.dataset.id),
        nested:document.querySelector('#app').classList.contains('inspect')?[...document.querySelectorAll('#subitems [aria-pressed=true]')].map(b=>b.dataset.detail):[],
        progress:+document.querySelector('#explosion').value,mode:document.querySelector('#mode').value,
        playing:document.querySelector('#motion').getAttribute('aria-pressed')==='true'}
    })
    await page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:93})
    shots.push({file:name+'.jpg',description,...s})
    console.log('Saved',name)
  }
  await page.goto(url)
  await el('loading').waitFor({state:'hidden'})
  await pin('pedals').waitFor()
  await page.evaluate(()=>document.fonts.ready)
  await snap('01-home','初始整车')
  await click('labels')
  await snap('02-names','名称标签')
  await click('labels')
  const first=await pin('frontWheel').boundingBox()
  for(const id of ['pedals','chain','rearWheel']){
    await pin(id).click()
    await settle()
    const b=await pin('frontWheel').boundingBox()
    assert.ok(Math.abs(b.x-first.x)<1&&Math.abs(b.y-first.y)<1,'Camera moved on selection')
    if(id==='pedals')await snap('03-pedals','单选脚踏')
  }
  await selected(3)
  await snap('04-xray','原位多选，脚踏、链条和后轮')
  await click('read')
  await snap('05-article','后轮说明与失效影响')
  await page.keyboard.press('Escape')
  await click('xray')
  await snap('06-context','选择不变，关闭透视')
  await click('only')
  await snap('07-solo','仅看所选')
  await click('only')
  await click('list-btn')
  await row('crank').click()
  await row('cassette').click()
  await snap('08-list','目录补选曲柄与牙盘、后飞轮')
  await click('done')
  await selected(5)
  await el('speed').selectOption('.5')
  await click('motion')
  await page.waitForFunction(()=>Number(document.querySelector('#pedal-count').textContent)>.17)
  await click('motion')
  await snap('09-drive','五项传动，半速播放后暂停')
  await click('restore')
  await el('explosion').evaluate(e=>{e.value='50';e.dispatchEvent(new Event('input',{bubbles:true}))})
  await snap('10-half','整车拆解至 50%')
  await click('separate')
  await snap('11-exploded','整车完全拆解')
  await pin('rearWheel').click()
  await click('isolate')
  await click('separate')
  await snap('12-wheel','独立后轮，分解为四组')
  await sub('hub').click()
  await sub('spokes').click()
  await snap('13-wheel-xray','后轮内部，花鼓和辐条多选')
  await click('back')
  await selected(1)
  assert.equal(await el('explosion').inputValue(),'100')
  await click('restore')
  // Regression: reassemble before selecting, then visit an inner view during playback.
  await click('separate')
  await click('assemble')
  await settle()
  for(const id of ['pedals','chain','rearWheel'])await pin(id).click()
  await selected(3)
  await settle()
  assert.equal(Number(await el('pedal-count').textContent()),0)
  for(const rate of ['.25','.5','1','1.5','2','.5']) {
    await el('speed').selectOption(rate)
    assert.equal(await el('speed').inputValue(),rate)
  }
  await click('motion')
  await page.waitForFunction(()=>Number(document.querySelector('#pedal-count').textContent)>.2)
  const beforeInner=Number(await el('pedal-count').textContent())
  await click('isolate')
  assert.equal(await el('motion').getAttribute('aria-pressed'),'false')
  await click('separate')
  await sub('hub').click()
  await page.keyboard.press('Escape')
  assert.equal(await sub('hub').getAttribute('aria-pressed'),'false')
  assert.equal(await el('back').isVisible(),true)
  await page.keyboard.press('Escape')
  await settle()
  await selected(3)
  assert.equal(await el('speed').inputValue(),'.5')
  assert.equal(await el('motion').getAttribute('aria-pressed'),'true')
  assert.equal(await el('explosion').inputValue(),'0')
  const afterInner=Number(await el('pedal-count').textContent())
  console.log('Resume counters',beforeInner,afterInner)
  assert.ok(afterInner>=beforeInner)
  await click('clear')
  await selected(0)
  assert.equal(await el('motion').getAttribute('aria-pressed'),'true')
  await click('restore')
  console.log('Reassembled selection, speed options, Escape, resume and clear passed')
  await click('demo-steer')
  await selected(3)
  await page.waitForFunction(()=>parseFloat(document.querySelector('#action-value').textContent)>17)
  await click('motion')
  await snap('14-steer','车把转向')
  await click('restore')
  await click('demo-brake')
  await selected(5)
  await page.waitForFunction(()=>document.querySelector('#action-value').textContent.includes('100%'))
  await click('motion')
  await snap('15-brake','碟刹制动')
  await click('restore')
  await click('lang')
  await snap('16-english','整车英文界面')
  await click('lang')
  await page.setViewportSize({width:390,height:844})
  await snap('17-phone','手机竖屏')
  for(const id of ['pedals','chain','rearWheel'])await pin(id).click()
  await snap('18-phone-xray','手机竖屏原位透视')
  await page.setViewportSize({width:844,height:390})
  await snap('19-landscape','手机横屏原位透视')
  await click('restore')
  await page.setViewportSize({width:1280,height:800})
  await click('list-btn')
  await row('frame').click()
  await click('done')
  await click('isolate')
  for(const [i,p] of parts.entries()){
    const id=p.id,k='parts/'+String(i+1).padStart(2,'0')+'-'+id
    assert.equal(await el('part-title').textContent(),notes[id][0])
    assert.equal(await el('part-caption').textContent(),notes[id][2])
    assert.equal(await el('motion').isVisible(),!!p.action)
    await snap(k,notes[id][0])
    await click('separate')
    await snap(k+'-split',notes[id][0]+' · 拆解')
    for(const [key,d] of Object.entries(details[id])){
      await sub(key).click()
      assert.equal(await sub(key).getAttribute('aria-pressed'),'true')
      assert.equal(await el('sub-caption').textContent(),d[3])
      await click('lang')
      assert.equal(await el('sub-caption').textContent(),d[4])
      assert.equal(await sub(key).textContent(),d[1])
      assert.equal(await sub(key).getAttribute('aria-pressed'),'true')
      await click('lang')
      await sub(key).click()
      assert.equal(await sub(key).getAttribute('aria-pressed'),'false')
      checked.push(id+'.'+key)
    }
    await click('assemble')
    await click('next')
  }
  await click('restore')
  assert.equal(checked.length,47)
  assert.equal(shots.length,47)
  assert.deepEqual(errors,[])
  await writeFile(join(out,'checks.json'),JSON.stringify({sha256:hash,browser:browser.version(),os:process.platform,checked,shots},null,2))
  console.log('Passed',checked.length,'bilingual details and',shots.length,'screenshots')
}finally{
  if(browser)await browser.close()
  server.close()
}

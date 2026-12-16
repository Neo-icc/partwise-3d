import {chromium} from 'playwright-core'
import {local} from './server.mjs'
import {excludeStressTraffic} from './quiet-load.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const {server,url:localURL}=await local()
const url=process.env.LIVE_BASE||localURL
const gl=!!process.env.GPU
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:[gl?'--enable-unsafe-swiftshader':'--disable-webgl','--disable-dev-shm-usage']})
const out='checks/camera/'+(gl?'gl':'cpu');mkdirSync(out,{recursive:true})
try{
 const p=await browser.newPage({locale:'zh-CN',reducedMotion:'reduce',viewport:{width:1440,height:900}})
 p.setDefaultTimeout(gl?120000:30000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))errors.push(m.text().slice(0,120))})
 await p.route('**/*',r=>{const u=r.request().url();if(!/^https?:/.test(u)||u.startsWith(url))return r.continue();errors.push(u);return r.abort()})
 await excludeStressTraffic(p)
 const n=id=>p.locator('#'+id),click=id=>n(id).click(),shot=async id=>{await p.waitForTimeout(170);await p.screenshot({path:out+'/'+id+'.jpg',quality:92})}
 const seek=(id,v)=>n(id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},v)
 const value=async id=>n(id).innerText()
 await p.goto(url)
 assert.deepEqual(await p.locator('#topics a').evaluateAll(a=>a.map(e=>e.id)),['bicycle','heart','motor','turbo','camera'])
 assert.equal(await p.locator('canvas,iframe').count(),0)
 await p.locator('img').evaluateAll(images=>Promise.all(images.map(i=>{i.loading='eager';return i.decode()})))
 await p.screenshot({path:out+'/library.jpg',fullPage:true,quality:90})
 assert.match(await value('new-topic'),/上新/)
 assert.equal(await n('new-topic').evaluate(a=>a.href),await n('camera').evaluate(a=>a.href))
 await click('new-topic');await n('loading').waitFor({state:'hidden'})
 assert.equal(await n('view').getAttribute('data-renderer'),gl?'webgl2':'canvas')
 assert.equal(await p.locator('#items button').count(),19)
 await shot('main')
 await p.mouse.click(817,248)
 await p.locator('#emblem[open]').waitFor()
 await shot('emblem')
 assert.match(await value('emblem'),/Leitz/)
 await p.keyboard.press('Escape')
 await click('help');await click('badge-help');await p.locator('#emblem .close').click()
 await p.locator('#info .close').click()
 console.log('PASS featured shortcut, badge hit and keyboard-accessible guide')
 await click('separate');assert.equal(await n('explosion').inputValue(),'100');await shot('spread')
 await click('assemble');assert.equal(await n('explosion').inputValue(),'0')
 const r=await n('view').boundingBox()
 await p.mouse.move(r.x+r.width*.5,r.y+r.height*.47);await p.mouse.down()
 await p.mouse.move(r.x+r.width*.8,r.y+r.height*.47,{steps:5});await p.mouse.up()
 assert.equal(await value('badge'),'19')
 await click('fit')
 // Look exactly across the optical axis. A detached barrel shows up as
 // background between the front rim and the body, even at a single stop.
 await p.mouse.move(r.x+r.width*.55,r.y+r.height*.52);await p.mouse.down()
 await p.mouse.move(r.x+r.width*.55-129,r.y+r.height*.52-26)
 await p.mouse.up();await p.mouse.move(2,2)
 for(const q of [1430,1000,500,125,0,1430]){
  const scan=await p.evaluate(q=>new Promise(resolve=>{
   const slider=document.getElementById('focusDist')
   slider.value=q;slider.dispatchEvent(new Event('input',{bubbles:true}))
   requestAnimationFrame(()=>{
    const v=document.getElementById('view'),w=v.width,h=v.height
    const probe=document.createElement('canvas');probe.width=w;probe.height=h
    const c=probe.getContext('2d')
    c.drawImage(v,0,0)
    const lines=[.46,.53,.60].map(y=>{
     const row=c.getImageData(0,Math.round(y*h),w,1).data
     const start=row.findIndex((a,i)=>i%4===3&&a>224)>>2
     let blanks=0
     for(let i=start;i<w/2;i++)if(row[4*i+3]<32)blanks++
     return {start,blanks}
    })
    resolve(lines)
   })
  }),q)
  for(const {start,blanks} of scan){
   assert.ok(start>0,'Missing rendered silhouette at '+q)
   assert.equal(blanks,0,'Light leak across the lens at '+q)
  }
  if(q===0||q===1430)await shot('barrel-'+q)
 }
 console.log('PASS close focus to infinity and back, continuous lens silhouette')
 await click('restore')
 await p.mouse.click(r.x+r.width*.47,r.y+r.height*.50)
 await p.locator('#current:not([hidden])').waitFor()
 console.log('PASS direct hit',await value('name'),'drag, assembly and explosion')
 await click('clear');await click('catalog')
 for(const k of ['film','curtain','iris'])await click('part-'+k)
 await click('done');assert.equal(await value('badge'),'3/19')
 await shot('multi');await click('inspect');assert.equal(await value('badge'),'1/19')
 await click('inspect');assert.equal(await value('badge'),'3/19')
 for(const id of ['solid','solo','ghost']){await click(id);assert.equal(await n(id).getAttribute('aria-pressed'),'true')}
 await click('clear');assert.equal(await value('badge'),'19')
 await click('eye');await seek('focusDist',500);assert.match(await value('match'),/已合一/)
 await shot('aligned')
 await click('rays');await shot('rangefinder');await click('rays')
 assert.equal(await n('focusDist').inputValue(),'500')
 await n('aperture').selectOption('8');await n('speed').selectOption('250')
 assert.match(await value('ev'),/-2\.0/)
 await n('aperture').selectOption('5.6');await n('speed').selectOption('125')
 assert.match(await value('ev'),/平衡/)
 await n('rate').selectOption('2')
 await click('fire')
 await p.locator('#wind:enabled').waitFor()
 assert(await n('fire').isDisabled());await click('result');await shot('print')
 const [save]=await Promise.all([p.waitForEvent('download'),click('download')])
 assert.equal(save.suggestedFilename(),'Partwise-M6-1.jpg');await p.keyboard.press('Escape')
 await click('wind');await p.locator('#fire:enabled').waitFor()
 assert.match(await value('count'),/02/);await shot('wound')
 await n('aperture').selectOption('11')
 await click('fire');await p.locator('#wind:enabled').waitFor();await click('result')
 assert.match(await value('previousInfo'),/#01.*f\/5\.6/)
 assert.match(await value('printInfo'),/#02.*f\/11/)
 assert.match(await value('comparison'),/少曝光约 1\.9 挡/)
 await shot('comparison')
 const [a,b]=await p.locator('#proofs canvas').evaluateAll(nodes=>nodes.map(n=>n.toDataURL()))
 assert.notEqual(a,b)
 const [old]=await Promise.all([p.waitForEvent('download'),click('savePrevious')])
 assert.equal(old.suggestedFilename(),'Partwise-M6-1.jpg')
 await p.setViewportSize({width:390,height:844});await shot('compare-phone')
 await p.keyboard.press('Escape');await p.setViewportSize({width:1440,height:900})
 console.log('PASS shot history, exposure change and previous print download')
 console.log('PASS selection, inspection, ghost, RF, scene meter, exposure interlock, simulated print, download, advance')
 await click('restore');assert.match(await value('count'),/01/)
 assert(await n('result').isHidden())
 await click('demo-1');await click('play');await seek('timeline',510)
 await n('speed').selectOption('30');assert.match(await value('readout'),/36\.0/);await shot('slow')
 await n('speed').selectOption('1000');assert.match(await value('readout'),/2\.0/);await shot('fast')
 await click('demo-2');await click('play');await seek('timeline',920)
 assert.match(await value('readout'),/38\.0/)
 await click('restore')
 await click('large');await click('quick');await click('quick');await click('large')
 await click('restore')
 await p.route('**/*.mp3*',r=>r.abort(),{times:1})
 await click('explain');await p.locator('#explain[data-audio="captions"]').waitFor()
 await click('play');await p.locator('#explain[data-state="paused"]').waitFor()
 await click('explain')
 await click('explain');await p.locator('#explain[data-audio="recorded"]').waitFor()
 await click('play');await p.locator('#explain[data-state="paused"]').waitFor()
 await p.keyboard.press('Escape')
 console.log('PASS shutter gaps, winding distance, enlarged playback, silent captions, retry and voice stop')
 await click('lang')
 for(const [width,height] of [[320,568],[390,844],[768,1024],[568,320],[844,390],[1024,768],[1366,768]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(220)
  const issues=await p.evaluate(()=>{
   const ids=['catalog','restore','lang','demo-0','demo-1','demo-2','outside','section','eye','timeline','play','focusDist','speed','aperture','fire','wind','separate','assemble','rate','explain','large']
   return ids.filter(id=>{
    const b=document.getElementById(id),r=b.getBoundingClientRect()
    return !r.width||r.left<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   })
  })
  await shot('layout-'+width);console.log('Layout',width,height,issues)
  if(issues.length)errors.push([width,issues])
 }
 await click('to-library')
 await n('camera').waitFor();assert.equal(await p.locator('html').getAttribute('lang'),'en')
 assert.match(await value('new-topic'),/NEW/)
 await click('camera');await n('loading').waitFor({state:'hidden'})
 assert.equal(await p.locator('html').getAttribute('lang'),'en')
 assert.deepEqual(errors,[])
 console.log('PASS browser M6',gl?'webgl2':'canvas')
}finally{await browser.close();server.close()}

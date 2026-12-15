import {excludeStressTraffic} from './quiet-load.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {local} from './server.mjs'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
const {url,server}=await local()
try{
const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
await excludeStressTraffic(p)
p.setDefaultTimeout(15000)
const before=readFileSync('../partwise-3d/topics.js','utf8')
await p.route('**/topics.js',r=>r.fulfill({contentType:'text/javascript;charset=utf-8',body:before+'\nwindow.PARTWISE_TOPICS.push({...window.PARTWISE_TOPICS[0],id:"third",title:["测试主题","Test topic"]})'}))
await p.goto(process.env.LIVE_BASE||url)
assert.equal(await p.locator('.card').count(),3)
const group=async()=>await p.locator('.card').evaluateAll(c=>c.map(x=>x.getBoundingClientRect().toJSON()))
for(const [width,height] of [[1440,900],[390,844],[320,568]]){
 await p.setViewportSize({width,height})
 const [a,b,c]=await group()
 assert(a.y===b.y&&a.right<b.left&&c.y>a.bottom&&c.x===a.x)
}
console.log('Three-card mock verified without altering the published catalog.')
await p.unroute('**/topics.js')
await p.reload()
assert.equal(await p.locator('.card').count(),2)
await p.locator('#guide').focus()
await p.keyboard.press('Enter');await p.locator('#manual').waitFor()
await p.keyboard.press('Escape');assert(!await p.locator('#manual').isVisible())
for(const id of ['bicycle','heart']){
 await p.locator('#'+id).focus()
 await p.keyboard.press('Enter')
 await p.locator('canvas#view[data-renderer]').waitFor({state:'visible',timeout:40000})
 await p.locator('#loading').waitFor({state:'hidden'})
 assert.equal(await p.locator('canvas#view').getAttribute('data-renderer'),'canvas')
 await p.locator('#to-library').click()
 await p.locator('#'+id).waitFor()
}
console.log('Keyboard navigation, software 3D fallback and return to home passed.')
} finally{await browser.close();server.close()}

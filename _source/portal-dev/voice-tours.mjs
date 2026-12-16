import {chromium} from 'playwright-core'
import {local} from './server.mjs'
import {tours} from '../voice/tours.js'
import assert from 'node:assert/strict'
const {server,url}=await local()
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
const errors=[]
const types=Object.keys(tours)
async function verify(topic){
 const p=await browser.newPage({locale:'zh-CN',viewport:{width:1040,height:700},reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(24000)
 const n=k=>p.locator('#'+k),click=k=>n(k).click()
 const state=s=>n('explain[data-state="'+s+'"]').waitFor()
 const reset=topic==='heart'?'reset':'restore'
 const bike=topic==='bicycle',heart=topic==='heart'
 await p.goto(url+topic+'.html')
 await n('loading').waitFor({state:'hidden'})
 try{
  if(topic==='turbo'){
   await p.route('**/*.mp3*',r=>r.abort(),{times:1})
   await click('explain');await state('playing')
   assert.equal(await n('explain').getAttribute('data-audio'),'captions')
   assert((await n('voice-caption').innerText()).includes('字幕'))
   await click('play');await state('paused')
   await click('play');await state('playing')
   await click(reset);await state('idle')
   console.log('PASS blocked audio, captions, pause, reset')
   let settle
   const delay=new Promise(done=>settle=done)
   await p.route('**/*.mp3*',async r=>{await delay;await r.abort().catch(()=>{})},{times:1})
   await click('explain');await state('loading')
   await click('explain');await state('idle');settle()
   await click('explain');await state('playing')
   assert.equal(await n('explain').getAttribute('data-audio'),'recorded')
   await click('in');await state('playing')
   await p.mouse.move(610,360);await p.mouse.down()
   await p.mouse.move(710,345,{steps:6});await p.mouse.up()
   await state('playing')
   await click('restore');await state('idle')
   console.log('PASS cancelled load, retry, zoom and rotate during narration')
  }
  for(const [key,steps] of Object.entries(tours[topic])){
   await click(reset)
   if(key!=='all')await click(heart?key:'demo-'+key)
   await click('explain')
   await state('playing')
   for(const step of steps){
    await n('explain[data-cue="'+step.key+'"][data-audio="recorded"]').waitFor()
    assert((await n('voice-caption').innerText()).trim())
   }
   await state('idle')
   assert(await n('voice-caption').isHidden())
   assert.equal(await n(bike?'motion':'play').getAttribute('aria-pressed'),String(key!=='all'&&(topic!=='camera'||await n('timeline').inputValue()!=='1000')))
   console.log('PASS',topic,key,steps.map(s=>s.key).join(' → '))
  }
 }finally{await p.close()}
}
try{
 const queue=process.env.TOPICS?.split(' ')||types.reverse()
 const run=async()=>{while(queue.length)await verify(queue.shift())}
 const results=await Promise.allSettled([run(),run()])
 for(const r of results)if(r.status==='rejected')throw r.reason
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}

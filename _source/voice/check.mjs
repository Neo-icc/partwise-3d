import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {parts as bicycle} from '../src/bicycle.js'
import {details} from '../src/guide.js'
import {parts as heart} from '../heart/src/content.js'
import {LESSONS} from '../engines/copy.js'
import {plan,tours} from './tours.js'
import {voiceBook} from './pack.mjs'
import {parts as camera} from '../camera/copy.js'
let total=0
for(const topic of Object.keys(tours)){
 const html=voiceBook(topic)
 const read=id=>JSON.parse(html.match(new RegExp('id="'+id+'">([^<]+)</script>'))[1])
 const {tracks}=read('voice-book')
 const ids=topic==='camera'?camera.map(row=>row[0]):topic==='bicycle'?bicycle.map(p=>p.id):topic==='heart'?heart.map((_,i)=>String(i)):LESSONS[topic].list.map(p=>p[0])
 const used=new Set()
 function check(input,allowed=ids){
  const steps=plan({topic,...input})
  assert(steps.length)
  for(const s of steps){
   used.add(s.key)
   for(const k of s.ids)assert(allowed.includes(k),topic+' unknown '+k)
   for(const t of tracks)assert(t.clips[s.key]?.[0],topic+' missing '+s.key)
  }
  return steps
 }
 check({})
 for(const demo of Object.keys(tours[topic]))check({demo})
 for(const id of ids){
  assert.equal(check({ids:[id]})[0].key,id)
  assert.equal(check({focus:id})[0].key,id)
 }
 assert.deepEqual(check({ids:ids.slice().reverse()}).map(s=>s.key).sort(),ids.slice().sort())
 if(topic==='bicycle')for(const [focus,info] of Object.entries(details)){
  const keys=Object.keys(info)
  check({focus,ids:keys},keys)
  for(const id of keys)check({focus,ids:[id]},keys)
 }
 for(const t of tracks){
  assert.deepEqual(new Set(Object.keys(t.clips)),used)
  const local=new URL('media/'+t.name.slice(6),import.meta.url)
  const path=fileURLToPath(existsSync(local)?local:new URL('../../'+t.name,import.meta.url))
  const ff=spawnSync('ffmpeg',['-v','error','-i',path,'-ac','1','-ar','24000','-f','s16le','pipe:1'],{maxBuffer:32*1024*1024})
  assert.equal(ff.status,0,ff.stderr?.toString())
  const pcm=new Int16Array(ff.stdout.buffer,ff.stdout.byteOffset,ff.stdout.length/2)
  let end=0,minimum=1,max=0
  for(const [caption,start,duration] of Object.values(t.clips).sort((a,b)=>a[1]-b[1])){
   assert(caption.trim()&&duration>1&&duration<19)
   const a=Math.round(start*24000),b=a+Math.round(duration*24000)
   assert(a>=end+1000&&b<=pcm.length)
   let sum=0
   for(let k=a;k<b;k++){const x=pcm[k]/32768;sum+=x*x;max=Math.max(max,Math.abs(x))}
   minimum=Math.min(minimum,Math.sqrt(sum/(b-a)))
   end=b
  }
  assert(minimum>.025&&max<1,t.name)
  total+=used.size
  console.log(t.name,used.size,'clips, quietest RMS',minimum.toFixed(3),'peak',max.toFixed(3))
 }
}
console.log('PASS',total,'spoken clips. All overviews, presets, components and details covered.')

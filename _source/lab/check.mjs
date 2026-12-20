// Run with Node in _source. ffmpeg is optional unless CHECK_AUDIO=1.
import assert from 'node:assert/strict'
import * as T from 'three'
import {fileURLToPath} from 'node:url'
import {readFileSync,existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {sample,defaults,orbit,flight,physiology,radius} from './physics.js'
import {voiceBook} from '../voice/pack.mjs'
const decode=spawnSync('ffmpeg',['-version']).status===0
if(process.env.CHECK_AUDIO)assert.ok(decode,'ffmpeg required for CHECK_AUDIO')
const fly=a=>flight(0,0,{...defaults.plane,...a})
assert.equal(fly({rho:0}).lift,0)
assert.equal(fly({speed:100}).lift,4*fly({speed:50}).lift)
assert.ok(fly({alpha:22}).stall&&fly({alpha:22}).lift<fly({alpha:15}).lift)
const circle=orbit(100)
assert.ok(!circle.impact&&Math.abs(circle.t-5545)<10)
assert.ok(circle.pts.every(p=>Math.abs(Math.hypot(...p)-radius)<.025))
assert.ok(orbit(80).impact)
for(let scene=0;scene<3;scene++)assert.equal(physiology(6,.45,{...defaults.emotion,scene}).bpm,108)
assert.ok(physiology(1,1,defaults.emotion).bpm<physiology(1,.3,defaults.emotion).bpm)
function payloadClearance(payload){
 const inv=payload.matrixWorld.clone().invert()
 payload.traverse(o=>{
  if(!o.isMesh)return
  const m=inv.clone().multiply(o.matrixWorld)
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  const {min,max}=o.geometry.boundingBox
  for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
   const v=new T.Vector3(x,y,z).applyMatrix4(m)
   assert.ok(Math.hypot(v.x,v.z)<2.66,'payload must fit inside the fairing')
  }
 })
}
function audio(id,keys){
 const html=voiceBook(id)
 const {tracks}=JSON.parse(html.match(/id="voice-book">([^<]+)/)[1])

 assert.equal(tracks.length,2)
 for(const [i,track] of tracks.entries()){
  assert.deepEqual(Object.keys(track.clips).sort(),[...keys].sort())
  let pcm
  if(decode){
   const local=new URL('../voice/media/'+track.name.slice(6),import.meta.url)
   const path=existsSync(local)?local:new URL('../../'+track.name,import.meta.url)
   const result=spawnSync('ffmpeg',['-nostdin','-loglevel','error','-i',fileURLToPath(path),'-f','s16le','-ar','24000','-ac','1','pipe:1'],
     {timeout:10000,maxBuffer:24e6})
   assert.equal(result.status,0)
   pcm=result.stdout
  }
  let end=0
  for(const key of keys){
   const [caption,offset,duration]=track.clips[key]
   const start=Math.round(offset*24000),length=Math.round(duration*24000)
   assert.ok(caption.trim()&&start>=end&&duration>1,key)
   end=start+length
   if(pcm){
    assert.ok(end*2<=pcm.length)
    let peak=0
    for(let n=start;n<end;n++)peak=Math.max(peak,Math.abs(pcm.readInt16LE(n*2)))
    assert.ok(peak>2000,track.name+' '+key+' silence')
   }
  }
 }
}
for(const id of Object.keys(defaults)){
 const {create}=await import('./'+id+'.js')
 const scene=new T.Scene(),model=create(scene)
 const {list,demos,cues}=JSON.parse(readFileSync(new URL('./'+id+'.json',import.meta.url)))
 const ids=list.map(r=>r[0])
 assert.deepEqual([...ids].sort(),model.parts.map(p=>p.id).sort())
 const keys=cues?cues.flat().map(line=>line[0]):demos.map((_,i)=>'scene'+i)
 if(cues){
  assert.equal(cues.length,demos.length)
  for(const [key,targets,zh,en] of cues.flat()){
   assert.ok(zh&&en&&key)
   for(const part of targets.split(' '))assert.ok(model.ids[part],part)
  }
 }
 audio(id,[...ids,...keys])
 for(const [mode,demo] of demos.entries()){
  for(const k of demo[2].split(' ').filter(Boolean))assert.ok(model.ids[k],k)
  const ui={mode,params:{...defaults[id]},chosen:new Set(),visibility:'ghost',energy:true,explode:0,playing:true,section:false,aspect:1.6}
  let beats=-1
  for(let frame=0;frame<=100;frame++){
   const p=frame/100,o=sample(id,ui,p)
   model.update(o,p,p*12,ui,true)
   scene.updateMatrixWorld(true)
   for(const item of model.parts)assert.ok(item.pin.matrixWorld.elements.every(Number.isFinite),item.id)
   if(id==='plane')for(const {node,axis} of model.hinges){
    assert.ok(axis.clone().applyQuaternion(node.quaternion).distanceTo(axis)<1e-7)
   }
   if(id==='rocket'){
    if(!o.space&&o.split===0&&frame===0)payloadClearance(model.ids.payload.body)
    for(let i=0;i<model.gimbals.length;i+=2){
     assert.ok(model.gimbals[i].matrixWorld.equals(model.gimbals[i+1].matrixWorld),'engine joint')
    }
    if(o.panels>0)assert.ok(o.split===1&&o.deploy>.2)
    assert.ok(!(o.first&&o.second))
   }
   if(id==='emotion'){
    assert.ok(o.beats>beats&&o.bpm>0&&o.breath>0)
    beats=o.beats
   }
  }
 }
 console.log('PASS',id,list.length,'parts,',demos.length,'timelines × 101 frames,',decode?'decoded audio':'clip table')
}

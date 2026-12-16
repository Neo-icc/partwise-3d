// Load the same binary surfaces as the Vite '?cast' plugin, with no browser.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import assert from 'node:assert/strict'
import {sample} from '../src/cycle.js'
const hooks=registerHooks({load(url,context,next){
 if(!url.endsWith('.bin?cast'))return next(url,context)
 const bytes=readFileSync(new URL(url))
 return {shortCircuit:true,format:'module',source:'export default "data:application/octet-stream;base64,'+bytes.toString('base64')+'"'}
}})
const {buildHeart,valves}=await import('../src/heart.js')
hooks.deregister()
const sets=valves.map(v=>({...v,leaves:[],cords:[]}))
buildHeart((id,g,material,layer,opt)=>{
 if(layer!=='valve')return
 const valve=sets.find(v=>v.id===id)
 if(g.type==='TorusGeometry')valve.rim=g
 if(!opt?.gate)return
 if(g.type==='TubeGeometry')valve.cords.push(g)
 else valve.leaves.push(g)
})
function vertex(g,i,s){
 const v=new T.Vector3().fromBufferAttribute(g.attributes.position,i)
 const weights=[s.ventricular,s.atrial,s.va]
 for(const [j,a] of g.morphAttributes.position.entries()){
  v.addScaledVector(new T.Vector3().fromBufferAttribute(a,i),weights[j])
 }
 return v
}
// A chord starts on the moving leaflet, not on the resting triangle.
function attachment(leaf,u,s){
 const x=u*20,y=.84*7,i=Math.floor(x)+21*Math.floor(y)
 const a=vertex(leaf,i,s).lerp(vertex(leaf,i+1,s),x%1)
 const b=vertex(leaf,i+21,s).lerp(vertex(leaf,i+22,s),x%1)
 return a.lerp(b,y%1)
}
let maxError=0,cords=0
for(const {id,leaves,cords:lines,inlet,count} of sets){
 assert.equal(leaves.length,count)
 assert.equal(lines.length,inlet?count*3:0)
 cords+=lines.length
 for(let t=0;t<=800;t+=5){
  const s=sample(t/1000)
  // No gate motion at the hinge edge. Adjacent cusps share their edges.
  for(const [i,leaf] of leaves.entries()){
   const gate=leaf.morphAttributes.position[2]
   for(let k=0;k<=20;k++)assert.ok(new T.Vector3().fromBufferAttribute(gate,k).length()<1e-6)
   const next=leaves[(i+1)%count]
   const state={...s,va:inlet?s.va:s.vs}
   for(let k=0;k<=7;k++){
    const gap=vertex(leaf,21*k+20,state).distanceTo(vertex(next,21*k,state))
    assert.ok(gap<.001,'Separated valve seam '+id+' at '+t+' ms')
   }
  }
  for(const [i,line] of lines.entries()){
   const tip=new T.Vector3()
   // Five unique vertices in the end ring; the sixth closes the UV seam.
   for(let k=0;k<5;k++)tip.addScaledVector(vertex(line,k,s),.2)
   const site=attachment(leaves[Math.floor(i/3)],[.28,.48,.68][i%3],s)
   maxError=Math.max(maxError,site.distanceTo(tip))
  }
 }
}
assert.equal(cords,15)
assert.ok(maxError<.23,'Chord detached by more than its tip radius: '+maxError)
console.log('PASS four valve seams and 15 chordal insertions at 161 phases, max attachment error (mm)',maxError.toFixed(3))

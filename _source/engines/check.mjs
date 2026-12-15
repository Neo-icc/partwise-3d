import assert from 'node:assert/strict'
import * as T from 'three'
import {state,L,R,train,cycle,offsets} from './physics.js'
import {LESSONS} from './copy.js'
const near=(l,r)=>assert(Math.abs(l-r)<1e-7,l+' != '+r)
near(Math.hypot(train.z+10.8,5),(60+20)*.3/2)
near(10.8,(18+54)*.3/2)
const order=[]
for(let n=0;n<720;n++){
 const a=n*Math.PI/180
 const gears=train.angles(n/180)
 near(gears.input,-gears.middle*3)
 near(gears.middle,-gears.output*3)
 const cylinders=offsets.map((_,i)=>state(a,i))
 for(const [i,s] of cylinders.entries()){
  near(s.z,Math.sin(a)*(i===0||i===3?R:-R))
  near(s.y,Math.cos(a)*(i===0||i===3?R:-R))
  near(s.z+L*Math.sin(s.rod),0)
  near(s.y+L*Math.cos(s.rod),s.pin)
  assert(s.crown<22&&s.crown>13)
  assert(s.inlet*s.exhaust===0)
  if(s.inlet>.0001)assert.equal(s.stroke,2)
  if(s.exhaust>.0001)assert.equal(s.stroke,1)
  if(s.phase<1e-7)order.push(i+1)
  near(state(a+cycle,i).pin,s.pin)
  const clearance=23.08-.24-(s.exhaust+s.inlet)-s.crown
  assert(clearance>0)
 }
 if(n%180!==0)assert.equal(new Set(cylinders.map(c=>c.stroke)).size,4)
}
assert.deepEqual(order,[1,3,4,2])
near(state(0,0).crown-state(Math.PI,0).crown,8.6)
console.log('PASS 720 crank samples, piston motion, 86 mm stroke, valve clearance, 1-3-4-2 firing, 9:1 reduction and gear centres.')
for(const id of ['motor','turbo']){
 const {create}=await import('./'+id+'.js')
 const scene=new T.Scene(),model=create(scene),list=LESSONS[id].list
 assert.deepEqual(model.parts.map(p=>p.id).sort(),list.map(x=>x[0]).sort())
 for(const d of LESSONS[id].demos)for(const key of d[2].split(' '))assert(list.some(r=>r[0]===key))
 for(const item of list)assert(item[3].length>16&&item[4].length>30)
 for(const t of [0,.17,2.05]){
  model.update(t,60,0,true,1.1)
  scene.updateMatrixWorld(true)
  for(const p of model.parts){
   const matrices=[]
   p.root.traverse(o=>{if(o.isMesh){assert(o.matrixWorld.elements.every(Number.isFinite));matrices.push(o.matrixWorld.clone())}})
   assert(matrices.length&&p.delta.length()>0)
   p.root.position.copy(p.delta)
   p.root.updateMatrixWorld(true)
   p.root.position.set(0,0,0);p.root.updateMatrixWorld(true)
   let i=0
   p.root.traverse(o=>{if(o.isMesh)assert(o.matrixWorld.equals(matrices[i++]))})
  }
 }
 console.log('PASS',id,list.length,'groups, definitions in both languages, complete reassembly.')
}

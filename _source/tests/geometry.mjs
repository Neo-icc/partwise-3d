import assert from 'node:assert/strict'
import * as T from 'three'
import {createBicycle,parts} from '../src/bicycle.js'
import {TAU,front,rear,seat,steer,bb,armPoint,chainPath,crankLength,pitch,teeth,ratio,chainLine,radius,rake} from '../src/dimensions.js'

function close(a,b,tolerance=1e-5) {
  assert.ok(Math.abs(a-b)<tolerance,`Expected ${b}, got ${a}`)
}
function compare(a,b,tolerance) {
  assert.equal(a.length,b.length)
  a.forEach((v,i)=>close(v,b[i],tolerance))
}
const scene=new T.Scene()
const {nodes,bike,animate,assemble}=createBicycle(scene)
assert.equal(Object.keys(nodes).length,parts.length)
assert.equal(new Set(parts.map(p=>p.id)).size,parts.length)
for(const p of parts) assert.ok(p.description && p.name && p.spec)
compare(nodes.frontWheel.dimensions.toArray(),[680,680,100],.01)
compare(nodes.rearWheel.dimensions.toArray(),[680,680,142],.01)
compare(nodes.frontWheel.center.toArray(),front,.01)
compare(nodes.rearWheel.center.toArray(),rear,.01)
close(front[0]-rear[0],1010)
close(nodes.saddle.dimensions.x,259,.01)
close(nodes.saddle.dimensions.z,144,.01)
close(nodes.frontBrake.dimensions.y,160,.01)
close(nodes.rearBrake.dimensions.y,140,.01)
close((front[0]-steer(front[1])[0])*Math.sin(72.5*Math.PI/180),rake)
compare(seat(bb[1]),bb)
for (const s of [-1,1]) close(new T.Vector3(...armPoint(s)).distanceTo(new T.Vector3(...bb)),crankLength)
close(chainPath.length,chainPath.count*pitch)
close(chainPath.count,108)
close(ratio,46/19)
for(const span of chainPath.spans){
  compare(span.sample(1),chainPath.at(span.start+span.size))
  compare(span.sample(.37),chainPath.at(span.start+span.size*.37))
}
assert.equal(chainLine,46)
const point=new T.Vector3()
function tyreClearance(part,hub){
  let nearest=Infinity
  part.root.traverse(o=>{
    if(!o.isMesh) return
    const pos=o.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
      const r=Math.hypot(point.x-hub[0],point.y-hub[1])
      nearest=Math.min(nearest,Math.hypot(r-radius+14.5,point.z)-14.5)
    }
  })
  return nearest
}
for(const [obj,hub] of [[nodes.frame,rear],[nodes.frame,front],[nodes.fork,front]]) {
  const distance=tyreClearance(obj,hub)
  console.log('Sampled tire clearance',obj.id,hub===front?'front':'rear',distance.toFixed(2),'mm')
  assert.ok(distance>5)
}

function snapshot() {
  bike.updateMatrixWorld(true)
  const result=[]
  bike.traverse(o=>{
    if(o.isMesh) result.push(...o.matrixWorld.elements)
    if(o.isInstancedMesh) result.push(...o.instanceMatrix.array)
  })
  assert.ok(result.every(Number.isFinite))
  return result
}
const initial=snapshot()
for(let t of [0,.13,.71,1,.66,0]) {
  assemble(t)
  for(const part of Object.values(nodes)){
    compare(part.root.position.toArray(),part.offset.clone().multiplyScalar(t).toArray())
    compare(part.root.scale.toArray(),[1,1,1])
  }
}
compare(snapshot(),initial)
const crank=nodes.crank.root.children[0]
const pedals=nodes.pedals.root.children[0]
const frontWheel=nodes.frontWheel.root.children[0]
const rearWheel=nodes.rearWheel.root.children[0]
for(let i=0;i<=32;i++){
  const angle=i*TAU/32
  animate(i/32/.34)
  bike.updateMatrixWorld(true)
  close(crank.rotation.z,-angle)
  close(frontWheel.rotation.z,-angle*ratio)
  close(rearWheel.rotation.z,frontWheel.rotation.z)
  close(nodes.cassette.root.children[0].rotation.z,rearWheel.rotation.z)
  for(const [index,o] of pedals.children[0].children.entries()) {
    const q=o.getWorldQuaternion(new T.Quaternion())
    close(Math.abs(q.w),1)
    const actual=o.getWorldPosition(new T.Vector3())
    const expected=crank.children[0].localToWorld(new T.Vector3(...armPoint(index===0?1:-1)))
    close(actual.distanceTo(expected),0)
  }
  close(nodes.derailleur.root.children.filter(o=>o.isGroup)[0].rotation.z,-angle*teeth.ring/teeth.pulley)
  close(nodes.derailleur.root.children.filter(o=>o.isGroup)[1].rotation.z,angle*teeth.ring/teeth.pulley)
}
animate(0)
compare(snapshot(),initial)
console.log('Assembly, scale, transmission and alignment checks passed')

// A second hierarchy lives inside each of the fourteen components.
import {createFocus} from '../src/focus.js'
import {details,demos} from '../src/guide.js'
const layer=createFocus(nodes)
let total=0
for(const node of Object.values(nodes)){
  const implemented=new Set()
  node.root.traverse(o=>{if(o.isMesh)implemented.add(o.userData.detail)})
  assert.deepEqual(implemented,new Set(Object.keys(details[node.id])))
  total+=implemented.size
  layer.detailSlide(node.id,1)
  assert.notDeepEqual(snapshot(),initial)
  layer.apply(node.id,new Set([[...implemented][0]]),true)
  for(const n of Object.values(nodes))assert.equal(n.root.visible,n===node)
  layer.detailSlide(null,0)
  layer.apply(null,new Set(),true)
  compare(snapshot(),initial)
}
console.log('All nested structures separate and return exactly:',total)
const selection=new Set(demos.drive.ids)
const materials=new Map()
bike.traverse(o=>{if(o.isMesh)materials.set(o,o.material)})
layer.apply(null,selection,true)
for(const [o,mat] of materials) {
  const keep=selection.has(o.userData.part)
  assert.equal(o.material===mat,keep)
  assert.equal(o.userData.faded,!keep)
  if(!keep) {
    assert.equal(o.material.depthWrite,false)
    assert.equal(o.material.stencilFunc,T.EqualStencilFunc)
    assert.equal(o.material.stencilZPass,T.IncrementStencilOp)
  }else assert.equal(o.material.stencilZPass,T.ReplaceStencilOp)
}
compare(snapshot(),initial)
for(const t of [0,.1,1,2.5,5,15,30]){
  const m=animate(t)
  close(m.wheels,m.turns*46/19)
  close(frontWheel.rotation.z,-TAU*m.wheels)
  close(pedals.rotation.z,-TAU*m.turns)
  const pt=chainPath.at((m.turns*46+15.5)*pitch)
  compare(m.link.slice(0,2),pt)
}
animate(0)
layer.apply(null,selection,true,true)
for(const [o] of materials)assert.equal(o.visible,selection.has(o.userData.part))
layer.apply(null,new Set(),true)
for(const [o,mat] of materials)assert.ok(o.material===mat&&o.visible)
compare(snapshot(),initial)

for(const t of [0,.5,1.2,3,4.9]){
  animate(t,null,'steer')
  bike.updateMatrixWorld(true)
  const axisPt=new T.Vector3(...steer(872))
  const hub=frontWheel.getWorldPosition(new T.Vector3())
  for(const id of ['frontWheel','frontBrake','fork','bars']){
    close(axisPt.clone().applyMatrix4(nodes[id].root.matrixWorld).distanceTo(axisPt),0)
    close(new T.Vector3(...front).applyMatrix4(nodes[id].root.matrixWorld).distanceTo(hub),0)
  }
  compare(rearWheel.getWorldPosition(new T.Vector3()).toArray(),rear)
}
for(const t of [0,.4,1,1.5,2.5,3,3.75,4.99,5]){
  const m=animate(t,null,'brake')
  for(const id of ['frontBrake','rearBrake']){
    const rotor=nodes[id].root.children.find(o=>o.name==='rotor')
    assert.ok(rotor)
    close(rotor.rotation.z,frontWheel.rotation.z)
    const padGroup=nodes[id].root.children.find(o=>o.children.some(c=>c.userData.detail==='pad'))
    close(Math.abs(padGroup.position.z),.2*m.pressure)
  }
  if(t===2.5||t===3)close(m.turns,1.75*.34)
}
animate(0)
compare(snapshot(),initial)
console.log('Multi-selection, ghost masking, counters, marker, steering and braking passed')

// The two instanced plate sets must form a single continuous loop. Check
// the physical pins, including the wrap from link 108 back to link 1.
const plates=['body','outer'].map(name=>nodes.chain.root.children.find(o=>o.isInstancedMesh&&o.userData.detail===name))
const plateMatrix=new T.Matrix4(),nextPin=new T.Vector3(),startPin=new T.Vector3(),join=new T.Vector3()
for(let i=0;i<=96;i++){
  animate(i/96*chainPath.count/(teeth.ring*.34))
  for(let j=0;j<chainPath.count;j++){
    plates[j%2].getMatrixAt(j>>1,plateMatrix)
    join.set(0,0,0).applyMatrix4(plateMatrix)
    close(join.z,chainLine)
    if(j===0)startPin.copy(join)
    else close(join.distanceTo(nextPin),0,.0001)
    nextPin.set(pitch,0,0).applyMatrix4(plateMatrix)
  }
  close(nextPin.distanceTo(startPin),0,.0001)
}
// A steer check at zero yaw alone cannot reveal a wheel striking the frame.
// Work in the steered wheel frame, undoing the actual hinge transformation.
const frontInv=new T.Matrix4()
let minSteerGap=Infinity
for(let i=-30;i<=30;i++){
  animate(i*Math.PI/(60*1.6),null,'steer')
  bike.updateMatrixWorld(true)
  frontInv.copy(nodes.frontWheel.root.matrixWorld).invert()
  nodes.frame.root.traverse(o=>{
    if(!o.isMesh)return
    const pos=o.geometry.attributes.position
    for(let j=0;j<pos.count;j++){
      point.fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld).applyMatrix4(frontInv)
      const r=Math.hypot(point.x-front[0],point.y-front[1])
      minSteerGap=Math.min(minSteerGap,Math.hypot(r-radius+14.5,point.z)-14.5)
    }
  })
}
assert.ok(minSteerGap>0,'Front tyre intersects the frame')
animate(0)
compare(snapshot(),initial)
console.log('PASS chain closure and steering extremes, minimum sampled frame clearance',minSteerGap.toFixed(2),'mm')

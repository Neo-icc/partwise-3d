import assert from 'node:assert/strict'
import {framePitch,filmZ,flange,stops,speeds,pose,transit,sweep,exposureAt,wind,lever,pupil,extension,mismatch,meter} from './physics.js'
import {parts,demos} from './copy.js'
import {plan} from '../voice/tours.js'
const near=(x,y,e=1e-8)=>assert(Math.abs(x-y)<e,x+' != '+y)
near(flange-filmZ,27.8);near(framePitch,38);near(extension(0),0);near(extension(.5),2500/1950)
near(mismatch(.5),0);assert(mismatch(.125)<0&&mismatch(1) >0)
near(pupil(2),25);near(pupil(16),3.125)
for(const n of stops)near(meter(n,125)-meter(n,250),1)
near(meter(4,125)-meter(8,125),2)
assert.equal(parts.length,19)
assert.equal(new Set(parts.map(p=>p[0])).size,19)
for(const [id,...copy] of parts){assert(copy.length===4&&copy.every(v=>v.trim()));assert.equal(plan({topic:'camera',ids:[id]})[0].key,id)}
assert.deepEqual(plan({topic:'camera',ids:['spool','sprocket','film']}).map(s=>s.key),['film','sprocket','spool'])
for(const [,,ids] of demos)for(const id of ids.split(' '))assert(parts.some(p=>p[0]===id))
console.log('PASS 19 parts, 3 demos, optical limits, focus alignment, EV differences, flange and frame pitch')
for(const speed of speeds){
 let before=0,max=0
 for(let j=0;j<=1000;j++){
  const {lead,trail}=sweep(j/1000,speed)
  assert(trail>=0&&lead>=trail&&lead<=1&&lead>=before)
  before=lead;max=Math.max(max,lead-trail)
  const [a,b]=exposureAt(j/1000,speed)
  near(b-a,1/speed)
  near(sweep(a/(transit+1/speed),speed).lead,j/1000)
  near(sweep(b/(transit+1/speed),speed).trail,j/1000)
 }
 near(max,Math.min(1,1/speed/transit))
}
let before=0
for(let j=0;j<=1000;j++){
 const p=j/1000,q=pose('wind',p,.5,5.6,125)
 near(q.lead,q.trail);assert(q.feed>=before);before=q.feed
 assert(q.stroke>=0&&q.stroke<=1)
}
near(lever(1),0);near(wind(1),1)
console.log('PASS 12 × 1001 shutter samples, slit and open gate, closed when winding, monotonic advance with lever return')

// Check assembled metal, not just the thin-lens equation. Lathed parts
// are axisymmetric, so a radial/axial section describes their full sweep.
import * as T from 'three'
import {lensBarrel} from './model.js'
const cell=lensBarrel(new T.Group(),new T.Group(),new T.Group())
function section(mesh){
 const p=mesh.geometry.getAttribute('position'),v=new T.Vector3()
 let lo=Infinity,hi=-Infinity,bore=Infinity,rim=0
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyQuaternion(mesh.quaternion).add(mesh.position)
  lo=Math.min(lo,v.z);hi=Math.max(hi,v.z)
  const r=Math.hypot(v.x,v.y)
  bore=Math.min(bore,r);rim=Math.max(rim,r)
 }
 return {lo,hi,rim,bore}
}
const fixed=section(cell.guide),slider=section(cell.sleeve),back=section(cell.rear)
const metal=[cell.seat,cell.foc,cell.lens,cell.ir].flatMap(parent=>parent.children
 .filter(o=>o.geometry?.type==='LatheGeometry').map(o=>({parent,...section(o)})))
const nearest=1/.7,origin=new T.Vector3(),tip=new T.Vector3()
assert.ok(slider.rim<fixed.bore)
assert.ok(metal.filter(o=>o.parent===cell.foc).every(o=>o.bore>fixed.rim))
assert.ok(metal.filter(o=>o.parent===cell.seat).every(o=>o.bore>back.rim))
assert.ok(metal.every(o=>o.bore>pupil(2)/2),'Barrel blocks the wide-open pupil')
let minEngaged=Infinity
for(let step=0;step<=2860;step++){
 const q=Math.min(nearest,Math.abs(step-1430)/1000),travel=extension(q)
 cell.focus(q)
 for(const part of [cell.seat,cell.foc,cell.ir,cell.lens]){
  const pos=part.getWorldPosition(origin)
  near(pos.x,9);near(pos.y,-6)
  near(pos.z,flange+([cell.ir,cell.lens].includes(part)?travel:0))
 }
 near(cell.seat.rotation.z,0)
 near(cell.foc.rotation.z,q*2*Math.PI*.2215)
 const spans=metal.map(({lo,hi,parent})=>{
  const start=parent.getWorldPosition(tip).z
  return [lo+start,hi+start]
 }).sort((a,b)=>a[0]-b[0])
 let end=flange
 for(const [lo,hi] of spans){
  assert.ok(lo<=end+1e-5,'Open barrel at '+q+' inverse metres, z='+end)
  end=Math.max(end,hi)
 }
 near(end-flange,43.5+travel,1e-5)
 minEngaged=Math.min(minEngaged,fixed.hi-slider.lo-travel)
}
assert.ok(minEngaged>1,'Sleeve leaves the guide at close focus')
console.log('PASS all 1,431 focus settings both ways, fixed seat, connected shell, minimum sleeve engagement',minEngaged.toFixed(2),'mm')

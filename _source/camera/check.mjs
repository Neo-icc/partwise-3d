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

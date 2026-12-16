// Motion checks use world-space mesh locations, including the parent rotations.
import assert from 'node:assert/strict'
import * as T from 'three'
import {initial,train} from './physics.js'
const world=o=>o.getWorldPosition(new T.Vector3())
const aligned=(a,b,msg)=>assert.ok(a.distanceTo(b)<1e-5,msg)
function radiusRange(root,axis,centre){
 const point=new T.Vector3()
 let min=Infinity,max=0
 root.traverse(o=>{
  if(!o.isMesh||o.userData.effect)return
  const v=o.geometry.attributes.position
  for(let j=0;j<v.count;j++){
   point.fromBufferAttribute(v,j).applyMatrix4(o.matrixWorld).sub(centre)
   point[axis]=0
   const r=point.length()
   min=Math.min(min,r);max=Math.max(max,r)
  }
 })
 return [min,max]
}
function drive(part,model,scene){
 const [rotor,input,counter,diff,out]=['rotor','input','counter','diff','output'].map(id=>part(id).children[0])
 const centre=world(rotor),outer=radiusRange(rotor,'x',centre)[1]
 const inner=Math.min(...['stator','windings'].map(id=>radiusRange(part(id),'x',centre)[0]))
 assert.ok(outer<inner&&inner-outer<.4,'Rotor air gap out of range')
 // Actual metal overlap at the motor shaft / input shaft coupling.
 const span=o=>new T.Box3().setFromObject(o,true)
 const shaft=span(rotor.children[0]),pin=span(input.children.find(o=>o.isMesh))
 assert.ok(shaft.min.x<pin.max.x,'Disconnected input shaft')
 for(let j=0;j<=360;j++){
  model.update(j/360*18/.82,60,1,false)
  scene.updateMatrixWorld(true)
  aligned(world(input),centre,'Rotor/input axis')
  aligned(world(diff),world(out),'Differential/half shaft axis')
  assert.ok(Math.abs(world(counter).distanceTo(world(input))-10.8)<1e-6)
  assert.ok(Math.abs(world(counter).distanceTo(world(diff))-12)<1e-6)
  const a=train.angles(j/360*18/.82)
  for(const [node,angle] of [[rotor,a.input],[input,a.input],[counter,a.middle],[diff,a.output],[out,a.output]]){
   const y=new T.Vector3(0,1,0).transformDirection(node.matrixWorld)
   aligned(y,new T.Vector3(0,Math.cos(angle),Math.sin(angle)),'Gear train orientation')
  }
 }
 console.log('PASS motor, 9 input revolutions, 2 gear meshes, coupled shafts, radial clearance (mm)',((inner-outer)*10).toFixed(2))
}
function engine(part,model,scene){
 const pistons=part('pistons').children,rods=part('rods').children
 const journals=part('crank').children[0].children.filter(o=>o.isMesh&&o.position.y!==0)
 const valves=part('valves').children.filter(c=>c.isGroup)
 const wheels=['turbine','compressor'].map(k=>scene.getObjectByName(k+'-wheel'))
 const spindle=part('shaft').children[0]
 assert.equal(journals.length,4);assert.equal(valves.length,8)
 let maxRadius=0
 for(const p of pistons)maxRadius=Math.max(maxRadius,radiusRange(p,'y',world(p))[1])
 // Smaller than the apothem even for the coarser of the two shell sectors.
 const wall=4.3*Math.cos(Math.PI*1.08/48)
 assert.ok(maxRadius<wall,'Piston hardware touches the cylinder liner: radius '+maxRadius)
 const followers=valves.map((v,j)=>{
  const wheel=v.getObjectByName('cam-follower')
  const cam=part('cams').children[j%2].children[1+Math.floor(j/2)].children[0]
  const contour=cam.geometry.parameters.shapes.getPoints().map(p=>new T.Vector2(p.y,-p.x))
  const r=wheel.geometry.parameters.radiusTop
  return {wheel,cam,contour,r}
 })
 let worst=0
 const point=new T.Vector3()
 for(let deg=0;deg<=720;deg++){
  model.update((deg*Math.PI/180-initial)/(.8*Math.PI),60,0,true,deg*.025)
  scene.updateMatrixWorld(true)
  for(let i=0;i<4;i++){
   aligned(world(rods[i]),world(journals[i]),'Crank journal '+i)
   aligned(world(rods[i].children[0]),world(pistons[i]),'Wrist pin '+i)
  }
  for(const wheel of wheels){
   const delta=world(wheel).sub(world(spindle))
   assert.ok(Math.hypot(delta.x,delta.y)<1e-6&&Math.abs(delta.z)<8,'Impeller lost shaft')
  }
  for(const {wheel,cam,contour,r} of followers){
   cam.worldToLocal(wheel.getWorldPosition(point))
   assert.ok(Math.abs(point.x)<1e-6)
   // Shortest distance to the polygon edges, not just to the cam vertices.
   let best=Infinity,prev=contour.at(-1)
   for(const {x,y} of contour){
    const dx=x-prev.x,dy=y-prev.y,len=dx*dx+dy*dy
    if(len>1e-14){
     const u=point.y-prev.x,v=point.z-prev.y
     const k=Math.min(1,Math.max(0,(u*dx+v*dy)/len))
     best=Math.min(best,(u-dx*k)**2+(v-dy*k)**2)
    }
    prev={x,y}
   }
   worst=Math.max(worst,Math.abs(Math.sqrt(best)-r))
  }
 }
 assert.ok(worst<.005,'Cam contact error (mm): '+worst*10)
 console.log('PASS four pistons, both rod pivots, 8 followers and common turbo shaft over 720 degrees, maximum cam contact error (mm)',(worst*10).toFixed(4))
}
export function checkJoints(id,model,scene){
 scene.updateMatrixWorld(true)
 const part=key=>model.parts.find(o=>o.id===key).root
 if(id==='motor')drive(part,model,scene)
 else engine(part,model,scene)
}

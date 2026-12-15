import * as T from 'three'
import { group, vec, add, finishPivot } from './geometry.js'
import { TAU, bb, clamp, seat, steer, rear, front, armPoint, teeth, ratio, rollingRadius, chainLine, chainPath, pitch } from './dimensions.js'
import { buildFrame, buildFork, buildSeatpost, buildSaddle, buildBars } from './chassis.js'
import { buildBrake, buildWheel } from './wheels.js'
import { buildCassette, buildCrank, buildPedals, buildChain, buildDerailleur } from './drive.js'

// Each offset is a translation from a common assembled coordinate system.
// Neither the slider nor the inspection camera changes the scale of any mesh.
export const parts = [
  {
    id:'frame', name:'Frame', title:'Frame', spec:'73° seat tube · 72.5° head tube',
    description:'The frame carries the rider and connects both wheels, the seat and the steering assembly. Its two triangles resist bending as you pedal.',
    anchor:[101,810,21], offset:[0,0,0], main:true
  },
  {
    id:'fork', name:'Fork', title:'Front fork', spec:'46 mm offset',
    description:'The fork holds the front axle. Its steerer passes through bearings in the frame so the handlebars can turn the fork and front wheel together.',
    anchor:[424,527,48], offset:[250,-22,96], yaw:.64, main:true, action:'Turn fork'
  },
  {
    id:'bars', name:'Handlebars', title:'Drop handlebars', spec:'400 mm wide at the hoods',
    description:'The bars give the rider several hand positions. The stem connects them to the fork. Squeezing a lever sends hydraulic pressure to a brake caliper.',
    anchor:[485,938,199], offset:[-42,234,-30], yaw:.68, main:true, action:'Squeeze levers'
  },
  {
    id:'saddle', name:'Saddle', title:'Saddle', spec:'259 mm long · 144 mm wide',
    description:'The saddle supports the rider’s pelvis. Two rails underneath slide in the seatpost clamp to set the rider’s forward or backward position.',
    anchor:add(clamp,-42,39,40), offset:[-173,187,-72], elev:.37, yaw:.75, main:true
  },
  {
    id:'post', name:'Seatpost', title:'Seatpost', spec:'Aero profile · 7 mm rail clamp',
    description:'This post holds the saddle and transfers the rider’s weight into the frame. Sliding it in the seat tube before tightening the clamp sets saddle height.',
    anchor:seat(880,12), offset:[138,225,104]
  },
  {
    id:'frontWheel', name:'Front wheel', title:'Front wheel', spec:'700 × 29C · 24 spokes',
    description:'The front wheel rolls freely on its hub bearings and follows the fork as you steer. Tensioned spokes support the rim, while the inflated tire grips the road.',
    anchor:front, offset:[610,-59,-95], main:true, action:'Spin wheel'
  },
  {
    id:'rearWheel', name:'Rear wheel', title:'Rear wheel', spec:'700 × 29C · 24 spokes',
    description:'The rear hub takes torque from the cassette and passes it through the spokes to the rim and tire. Its freehub lets the wheel keep rolling when you stop pedaling.',
    anchor:rear, offset:[-624,-83,-81], main:true, action:'Spin wheel'
  },
  {
    id:'frontBrake', name:'Front brake', title:'Front disc brake', spec:'160 mm rotor',
    description:'The rotor turns with the front hub. When the rider squeezes the lever, pads in the fixed caliper press the rotor to slow the wheel. The larger front rotor adds braking leverage.',
    anchor:add(front,-56,45,-43), offset:[384,478,-79], action:'Show braking'
  },
  {
    id:'rearBrake', name:'Rear brake', title:'Rear disc brake', spec:'140 mm rotor',
    description:'The rear rotor bolts to the hub and spins between two brake pads. The caliper stays on the frame and squeezes the pads against the rotor, turning motion into heat.',
    anchor:add(rear,56,13,-60), offset:[-400,451,-62], action:'Show braking'
  },
  {
    id:'crank', name:'Crankset', title:'Crankset', spec:'170 mm cranks · 46 teeth',
    description:'The two crank arms turn a shared spindle. As you push the pedals, the 46-tooth chainring pulls the chain forward, moving it 46 links per revolution.',
    anchor:add(bb,0,0,75), offset:[219,-274,155], main:true, action:'Turn cranks'
  },
  {
    id:'pedals', name:'Pedals', title:'Pedals', spec:'84 × 73 mm platforms',
    description:'Each pedal transfers force from the rider’s foot to a crank arm. Bearings let the platform turn on its spindle so it can stay level as the cranks go around.',
    anchor:armPoint(1,131), offset:[632,-271,121], elev:.48, action:'Move pedals'
  },
  {
    id:'chain', name:'Chain', title:'Roller chain', spec:'108 links · 12.7 mm pitch',
    description:'The chain transfers force from the chainring to the rear sprocket. Rollers engage the teeth, and pins let the links bend. Follow the gold connecting link as the chain moves.',
    anchor:[-292,369,chainLine], offset:[-33,-313,169], action:'Run chain'
  },
  {
    id:'cassette', name:'Cassette', title:'Rear cassette', spec:'11 speeds · 11–36 teeth',
    description:'These sprockets let the rider trade speed for climbing leverage. On the selected 19-tooth sprocket, one full turn of the 46-tooth chainring turns the rear wheel about 2.42 times.',
    anchor:add(rear,-2,2,60), offset:[-121,97,168], action:'Spin cassette', yaw:.72
  },
  {
    id:'derailleur', name:'Rear derailleur', title:'Rear derailleur', spec:'Two 12-tooth pulleys',
    description:'The upper pulley guides the chain onto the chosen sprocket. The spring-loaded cage holds the lower pulley under tension to take up slack as gears change.',
    anchor:[-521,267,91], offset:[-144,-151,155], yaw:-.53, elev:.16, action:'Turn pulleys'
  }
]

export function createBicycle(scene) {
  const bike=group(scene,'Bicycle')
  const nodes={}
  for(const part of parts){
    const root=group(bike,part.id)
    root.userData.part=part.id
    nodes[part.id]={...part,root,offset:vec(part.offset),point:vec(part.anchor)}
  }
  const root=id=>nodes[id].root
  const rotor=(id,p,build)=>{
    const inner=group(root(id))
    build(inner)
    return finishPivot(inner,p)
  }
  buildFrame(root('frame'))
  const steerer=rotor('fork',steer(746),buildFork)
  const steeringAxis=vec(steer(801)).sub(vec(steer(700))).normalize()
  const levers=buildBars(root('bars'))
  buildSaddle(root('saddle'))
  buildSeatpost(root('post'))
  const frontWheel=rotor('frontWheel',front,g=>buildWheel(g,true))
  const rearWheel=rotor('rearWheel',rear,g=>buildWheel(g,false))
  const discF=buildBrake(root('frontBrake'),true)
  const discR=buildBrake(root('rearBrake'),false)
  const cassette=rotor('cassette',rear,buildCassette)
  const crank=rotor('crank',bb,buildCrank)
  const pedalGroup=group(root('pedals'))
  const pedals=buildPedals(pedalGroup)
  const pedalPivot=finishPivot(pedalGroup,bb)
  const chain=buildChain(root('chain'))
  const [lower,upper]=buildDerailleur(root('derailleur'))

  const pivot=vec(steer(746))
  const steeringParts=['bars','fork','frontWheel','frontBrake'].map(id=>nodes[id])
  const steeringQ=new T.Quaternion()
  const displacement=new T.Vector3()
  const pedalPos=vec(armPoint(1,131)).sub(vec(bb))
  const zAxis=new T.Vector3(0,0,1)
  let separation=0
  function setSteering(angle) {
    steeringQ.setFromAxisAngle(steeringAxis,angle)
    displacement.copy(pivot).sub(pivot.clone().applyQuaternion(steeringQ))
    for(const node of steeringParts) {
      node.root.quaternion.copy(steeringQ)
      node.root.position.copy(node.offset).multiplyScalar(separation).add(displacement)
    }
  }
  function assemble(progress){
    separation=progress
    for(const part of Object.values(nodes)) part.root.position.copy(part.offset).multiplyScalar(progress)
    for(const node of steeringParts) node.root.position.add(displacement)
  }
  function animate(t,focus=null,mode='drive'){
    const braking=focus?['bars','frontBrake','rearBrake'].includes(focus):mode==='brake'
    const steering=focus?focus==='fork':mode==='steer'
    const time=t%5
    // Coast, decelerate linearly, stop, then accelerate for the next pass.
    // Integrate the speed to preserve rotor and wheel phase between cycles.
    const phase=time<1?time:time<2.5?time-(time-1)**2/3:time<3.5?1.75:1.75+(time-3.5)**2/3
    const pressure=braking?Math.max(0,Math.min(1,(time-.8)/.2,(3.5-time)/.35)):0
    const turns=(steering?0:braking?Math.floor(t/5)*2.5+phase:t)*.34
    const theta=turns*TAU
    const angle=steering?Math.sin(t*1.6)*.59:0
    setSteering(focus?0:angle)
    steerer.quaternion.setFromAxisAngle(steeringAxis,focus?angle:0)
    crank.rotation.z=pedalPivot.rotation.z=-theta
    pedals.forEach(o=>o.rotation.z=theta)
    frontWheel.rotation.z=rearWheel.rotation.z=cassette.rotation.z=-theta*ratio
    discF(-theta*ratio,pressure)
    discR(-theta*ratio,pressure)
    const path=theta*rollingRadius(teeth.ring)
    lower.rotation.z=-path/rollingRadius(teeth.pulley)
    upper.rotation.z=-lower.rotation.z
    if(!focus || focus==='chain') chain(path)
    for(const lever of levers) lever.rotation.z=-.128*pressure
    nodes.pedals.point.copy(pedalPos).applyAxisAngle(zAxis,-theta).add(vec(bb))
    // The highlighted master link is instance 7 among the odd-numbered links.
    const [x,y]=chainPath.at(path+15.5*pitch)
    return {turns,wheels:turns*ratio,steer:angle*360/TAU,pressure,time,link:[x,y,chainLine+3]}
  }
  animate(0)
  bike.updateMatrixWorld(true)
  for(const part of Object.values(nodes)){
    const bounds=new T.Box3().setFromObject(part.root,true)
    part.center=bounds.getCenter(new T.Vector3())
    part.dimensions=bounds.getSize(new T.Vector3())
    if(part.id==='pedals'||part.id==='crank'){
      part.center=vec(bb)
      part.dimensions.set(421,421,240)
    }
  }
  return {bike,nodes,assemble,animate}
}

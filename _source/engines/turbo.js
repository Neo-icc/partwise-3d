import * as T from 'three'
import {C,box,cyl,wheel,bolts,ring,lathe,pipe,torus,group,paint,obj,cut,kit,tau,curve,between} from './kit.js'
import {state,offsets,crank,R,L,valveLift} from './physics.js'
const {PI,cos,sin}=Math
const steel=C.steel
const cold=0x1786be,hot=0xc36739
// Twisted radial impeller. Each strip spans the curved hub and the outer shroud.
function impeller(parent,turbine){
 const g=group(parent)
 const metal=turbine?0xa78763:0x9cb9ce
 const sun=turbine?10:12
 lathe(g,metal,[[.55,-1.53],[4.16,-1.53],[4.16,-1.27],[2.6,-1.05],[1.72,-.38],[1.06,1.15],[.85,2.5],[.55,2.5]],0,0,0,'z')
 for(let i=0;i<sun;i++){
  const pos=[],ind=[]
  const indexStart=!turbine&&i%2?4:0
  for(let j=indexStart;j<=12;j++){
   const u=j/12
   const z=2.16-3.44*u,inner=.88+3.26*u**3.2,outer=2.36+1.78*u**2.2
   for(let k=0;k<=3;k++){
    const w=k/3,r=inner+(outer-inner)*w
    const th=i*tau/sun+(turbine?1:-1)*(.86*u-.24*w+.17*sin(u*PI))
    pos.push(r*cos(th),r*sin(th),z+.79*w*u)
    if(j>indexStart&&k){const a=pos.length/3-1;ind.push(a-5,a-4,a,a-5,a,a-1)}
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ind);geo.computeVertexNormals()
  obj(g,geo,i%2?metal:C.lip)
 }
 for(let i=0;i<sun;i++){
  const a=i*tau/sun
  const pts=Array.from({length:7},(_,k)=>{
   const u=k/6,r=2.36+1.78*u**2.2
   const th=a+(turbine?1:-1)*(.86*u-.24+.17*sin(u*PI))
   return [r*cos(th),r*sin(th),2.16-2.65*u]
  })
  pipe(g,i%2?C.iron:0xf1e5c7,.069,pts,7,5)
 }
 cyl(g,C.iron,.73,.63,0,0,2.79,'z',6)
 cyl(g,C.silver,.37,.21,0,0,3.19,'z',16)
 return g
}
function scroll(parent,metal,isHot){
 // Continuously widening volute and a machined circular inlet lip.
 const pts=[],indices=[],n=64,k=16,turn=isHot?PI/2:0
 for(let i=0;i<=n;i++){
  const t=i/n,a=turn+tau*(1-t),radius=4.52+1.63*t
  for(let j=0;j<=k;j++){
   const phi=tau*j/k,r=radius+(.62+1.61*t)*cos(phi)
   pts.push(r*cos(a),r*sin(a),(.9+1.37*t)*sin(phi))
   if(i&&j){const x=i*(k+1)+j;indices.push(x-k-2,x-k-1,x,x-k-2,x,x-1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(indices);geo.computeVertexNormals()
 obj(parent,geo,metal)
 ring(parent,C.iron,5.08,.7,.72,0,0,-1.96,'z')
 ring(parent,metal,4.62,4.21,1.2,0,0,-.85,'z')
 torus(parent,C.silver,4.47,.115,0,0,-.06,'z')
 const lip=group(parent)
 ring(lip,isHot?0x8c513d:0x8ba4b7,4.96,3.87,.92,0,0,2.03,'z')
 ring(lip,C.silver,4.84,4.66,.17,0,0,2.56,'z')
 for(let i=0;i<10;i++){
  const a=i*tau/10
  cyl(lip,C.iron,.235,.23,4.45*cos(a),4.45*sin(a),2.55,'z',6)
 }
 const cover=cut(group(parent))
 lathe(cover,metal,[[4.27,-.5],[4.82,-.5],[4.77,.6],[3.12,2.48],[3,4.1],[2.58,4.1],[2.58,2.21]],0,0,0,'z')
 torus(cover,C.lip,2.83,.27,0,0,4.15,'z')
 for(let i=0;i<7;i++){
  const a=i*tau/7
  cyl(cover,C.silver,.26,.4,4.48*cos(a),4.48*sin(a),.65,'z',6)
 }
}
const baseCircle=1.3,followerRadius=.36,camHeight=31
const followerY=camHeight-baseCircle-followerRadius,springLength=2.76
function lobe(p,x,angle){
 const q=group(p,x,0,0);q.rotation.x=angle
 const path=new T.Shape()
 // The lift law defines the centre of the round follower. Offset that
 // pitch curve along its normal so the cam touches it even on the flanks.
 for(let i=0;i<=160;i++){
  const a=(i/160-.5)*tau,active=Math.abs(a)<PI/4
  const r=baseCircle+followerRadius+(active?valveLift*cos(2*a)**2:0)
  const dr=active?-2*valveLift*sin(4*a):0
  const k=followerRadius/Math.hypot(r,dr)
  path[i?'lineTo':'moveTo'](r*(1-k)*sin(a)+k*dr*cos(a),-r*(1-k)*cos(a)+k*dr*sin(a))
 }
 const g=new T.ExtrudeGeometry(path,{depth:1.34,bevelEnabled:false})
 g.translate(0,0,-.67);g.rotateY(PI/2);obj(q,g,0xb8c4ce)
}
function sprocket(p,n,r,x){
 cyl(p,C.iron,r,.8,x,0,0)
 cyl(p,C.steel,r*.84,.89,x,0,0)
 cyl(p,C.dark,r*.52,.97,x,0,0)
 cyl(p,C.lip,r*.25,1.18,x,0,0,'x',6)
 wheel(p,n,x,0,0,g=>box(g,C.silver,.76,.26,.28,0,r+.02,0))
}
export function create(scene){
 const {parts,part,flows,path}=kit(scene)
 const block=part('block',[-8,-1,-17],[17,12,-1])
 const pan=part('pan',[-5,-18,-4],[-7,-7,6])
 const head=part('head',[-6,15,-9],[16,28,1])
 const pistons=part('pistons',[1,9,10],[-15,0,0])
 const rods=part('rods',[1,1,18],[-5,8,1])
 const crankcase=part('crank',[-8,-9,10],[5,2,3])
 const fly=part('flywheel',[25,-9,3],[23,2,4])
 const cams=part('cams',[-3,26,-4],[-8,31,2])
 const chain=part('timing',[-21,4,0],[-23,28,3])
 const valves=part('valves',[-9,17,4],[5,27,2])
 const plugs=part('plugs',[7,20,11],[-15,24,0])
 const intake=part('intake',[1,13,21],[-8,26,12])
 const manifold=part('manifold',[7,8,-18],[13,22,-10])
 const turbine=part('turbine',[17,8,-13],[31.3,20.95,-7])
 const linkage=part('shaft',[17,8,-1],[30,15,1])
 const compressor=part('compressor',[17,8,13],[30,15,9.8])
 const cooler=part('cooler',[11,-13,12],[31,-1,9])
 // A rigid crank with webs flanking each throw. A journal is the same point used by its rod.
 const shaft=group(crankcase),rot=group(fly,22.98,0,0),bottom=group(chain,-22.75,0,0)
 const camsRot=[],followers=[],movers=[],marks=[]
 for(let i=0;i<=4;i++){
  const x=i*10-20
  cyl(shaft,steel,1.81,4.15,x,0,0)
  if(i<4){
   const z=i===0||i===3?1:-1
   cyl(shaft,C.silver,1.59,3.7,x+5,R*z,0)
   for(const s of [-1,1]){
    const a=group(shaft,x+5+s*2.26,0,0)
    box(a,0x475565,1.63,8.66,3.68,0,z*.53,0,.64)
    cyl(a,C.iron,1.85,1.62,0,R*z,0)
    ring(a,0x647481,5.83,1.81,1.86,0,0,0,'x',z>0?.84:PI+.84,1.46,16)
   }
  }
 }
 cyl(rot,0x576570,9.85,1.83,0,0,0,'x',60)
 ring(rot,steel,9.55,7.96,2.13,0,0,0)
 ring(rot,0xc2cbd0,5.55,2.09,2.29,0,0,0)
 cyl(rot,C.iron,2.12,2.87,.17,0,0)
 wheel(rot,88,0,0,0,g=>box(g,steel,1.27,.4,.34,0,10,0))
 wheel(rot,8,0,0,0,g=>cyl(g,C.dark,.7,2.07,0,6.89,0,'x',14))
 bolts(rot,8,1.47,0,0,3.68,.48)
 // Cut away the near half of the cylinder bank. Valve deck, sleeves and sump retain real wall thickness.
 box(block,0x35495c,41.4,26,1.84,0,8.8,-5.44,.54)
 box(pan,0x253847,40.5,3.1,12.6,0,-7.81,0,.8)
 box(pan,0x697782,42.1,.58,13.87,0,-6.23,0,.24)
 for(let j=0;j<17;j++)box(pan,C.iron,.45,2.18,12.62,-18+j*2.25,-7.65,0)
 for(let i=0;i<=4;i++){
  const x=-20+i*10
  box(block,0x668296,1.24,15,11.24,x,14.45,0,.2)
  box(block,C.steel,1.31,16,.53,x,13.91,5.54,.16)
  box(block,C.iron,1.18,9,4.2,x,1.67,-3.92,.26)
  box(block,0x526a7d,1.09,5.62,5.06,x,-3.44,-1.88,.27)
  box(block,C.steel,1.11,.57,8.52,x,-5.82,-.99,.12)
  box(block,0x5d7484,1.02,5.41,4.12,x,4.53,0,.16)
  ring(block,C.iron,2.81,1.88,1.14,x,0,0)
  for(const z of [-1,1]){
   cyl(block,C.lip,.41,14.92,x,14.46,4.8*z,'y',8)
   cyl(pan,C.silver,.44,.54,x,-6.62,6.48*z,'y',6)
  }
 }
 const sheath=cut(group(block))
 box(sheath,0x536e84,41.3,28,1.46,0,7.93,6.62,.52)
 for(let i=0;i<9;i++)box(sheath,0x8296a3,.56,26.7,1.2,-19+i*4.75,7.95,7.34,.19)
 const cap=cut(group(head))
 box(cap,0x24587e,42,4.1,11.9,0,31.9,0,1.2)
 box(cap,0x2a6996,42,7.11,1.6,0,26.89,5.4,.4)
 box(cap,C.steel,42,.48,12.37,0,30,0)
 for(const x of [-20,-10,0,10,20]){
  box(head,C.iron,1.8,9.61,10.4,x,27.38,0,.5)
  for(const sign of [-1,1]){
   cyl(head,C.lip,.47,.57,x,32.31,3.32*sign,'y',6)
   cyl(cap,steel,.45,.32,x,34,3.92*sign,'y',6)
  }
 }
 box(head,0x476379,41.85,7.1,1.74,0,26.18,-4.94,.37)
 // Two end sprockets have twice as many teeth as the crank sprocket.
 sprocket(bottom,12,1.08,0)
 for(const s of [-1,1]){
  const g=group(cams,0,camHeight,2.49*s)
  cyl(g,C.iron,.81,44.31,-.91,0,0)
  const gear=group(chain,-22.75,31,s*2.49);sprocket(gear,24,2.16,0)
  camsRot.push(g,gear)
  for(let i=0;i<4;i++)lobe(g,i*10-15,-(offsets[i]+(s>0?2.5:1.5)*PI)/2)
 }
 const pts=[]
 for(let j=0;j<=10;j++){
  const a=PI*.5+PI*j/10
  pts.push([-22.75,1.24*cos(a),1.24*sin(a)])
 }
 for(let j=0;j<=10;j++){
  const a=-PI/2+PI/2*j/10
  pts.push([-22.75,31+2.32*cos(a),-2.49+2.32*sin(a)])
 }
 for(let j=0;j<=10;j++){
  const a=PI/2*j/10
  pts.push([-22.75,31+2.32*cos(a),2.49+2.32*sin(a)])
 }
 pts.push(pts[0])
 const belt=new T.CurvePath()
 for(let j=1;j<pts.length;j++){
  const u=new T.Vector3(...pts[j-1]),v=new T.Vector3(...pts[j])
  belt.add(new T.LineCurve3(u,v));between(chain,C.rubber,.22,pts[j-1],pts[j],7)
 }
 for(let i=0;i<65;i++)marks.push(cyl(chain,steel,.2,.63,0,0,0,'x',6))
 for(let i=0;i<4;i++){
  const x=-15+i*10
  ring(block,0x8c9da6,4.75,4.3,14.6,x,14.7,0,'y',PI*.54,.92*PI,24)
  cut(ring(block,0x526677,4.75,4.3,14.6,x,14.7,0,'y',PI*1.46,PI*1.08,24))
  ring(head,C.steel,5.02,4.27,1.23,x,22.58,0,'y')
  cyl(head,C.iron,4.36,.27,x,23.21,0,'y')
  const p=group(pistons,x,0,0),rod=group(rods,x,0,0)
  lathe(p,C.silver,[[3.69,-2.25],[4.22,-2.25],[4.25,3.13],[4,3.35],[2.86,3.35],[2.4,3.09],[.01,3.09],[.01,2.52],[3.69,2.52]],0,0,0,'y',0,tau,36)
  for(const y of [1.37,2.02,2.64])ring(p,C.iron,4.28,4.19,.245,0,y,0,'y',0,tau,36)
  // Recess both pin ends into the skirt; their outer corners, not just
  // their centres, must clear the bore throughout the stroke.
  for(const s of [-1,1])cyl(p,C.iron,.93,.29,0,0,s*3.91,'z',16)
  cyl(p,0x99abba,.81,7.84,0,0,0,'z')
  // The pin axis follows the crank axis. Small and big ends are on a single rigid rod.
  p.rotation.y=PI/2
  ring(rod,C.steel,1.43,.84,2.14,0,L,0)
  box(rod,0x8997a4,1.57,12.48,1.86,0,7.43,0,.24)
  for(const s of [-1,1])box(rod,C.lip,.28,11.28,.39,s*.74,7.57,.79,.07)
  ring(rod,0xb8c5cd,2.24,1.62,2.74,0,0,0)
  box(rod,0x647582,2.9,1.28,4.95,0,-.61,0,.21)
  for(const s of [-1,1])cyl(rod,C.lip,.4,1.85,0,-1.06,2*s,'y',6)
  const charge=new T.MeshBasicMaterial({color:0xffad31,transparent:true,depthWrite:false,opacity:.3,side:T.DoubleSide})
  const chamber=cyl(block,charge,4.17,1,x,0,0,'y',32)
  chamber.userData.effect=true
  const flash=obj(plugs,new T.IcosahedronGeometry(.95),new T.MeshBasicMaterial({color:0xffcf35}),x,22.53,0)
  flash.userData.effect=true
  cyl(plugs,0xf7f0df,.74,5.04,x,27.28,0,'y',14)
  cyl(plugs,C.steel,.83,1.47,x,24.26,0,'y',6)
  cyl(plugs,C.gold,.44,.79,x,23.22,0,'y',10)
  cyl(plugs,C.dark,.96,1.81,x,30.45,0,'y',12)
  for(let k=0;k<4;k++)torus(plugs,C.lip,.73,.13,x,26.75+k*.56,0,'y',16)
  movers.push({p,rod,chamber,flash,charge})
  for(const s of [-1,1]){
   const lift=group(valves,x,0,2.49*s)
   cyl(lift,C.silver,1.46,.48,0,23.08,0,'y',20,.81)
   cyl(lift,C.steel,.29,5.87,0,26.13,0,'y',12)
   cyl(lift,C.iron,1.04,.4,0,28.43,0,'y',16)
   cyl(lift,C.silver,followerRadius,1.17,0,followerY,0,'x',36).name='cam-follower'
   cyl(lift,C.iron,.12,1.23,0,followerY,0,'x',16)
   const turns=Array.from({length:50},(_,n)=>[cos(n*.81)*.78,n/49*springLength,sin(n*.81)*.78])
   const spring=pipe(valves,0xad995e,.122,turns,53,5);spring.position.set(x,25.52,s*2.49)
   cyl(head,C.iron,1.05,.4,x,25.28,s*2.49,'y',16)
   followers.push({lift,spring,i,s})
  }
  const fresh=[[x,26.31,10.22],[x,26.2,7.6],[x,24.04,5.77],[x,23.88,2.54]]
  const spent=[[x,23.8,-2.57],[x,24.1,-6],[x+1.62,22.84,-9.3],[x+3.25,19.7,-10.8],[x+5.5,19.78,-10.8]]
  pipe(intake,0x417f99,1.34,fresh,17)
  pipe(manifold,0xab603e,1.48,spent,19)
  path(['intake','valves','pistons'],0x63eeff,.32,[[x,26.4,11.4],[x,25.5,8],[x,24,6.6],[x,22.1,3],[x,20,1]],5,.91,0,theta=>state(theta,i).stroke===2)
  path(['manifold','valves','pistons'],0xff9349,.33,[[x,20.3,-1],[x,22.2,-3],[x,24,-6.1],[x,22.7,-10.4],[x+3.5,20.12,-12.22]],5,.94,0,theta=>state(theta,i).stroke===1)
 }
 // Hot and cold scrolls share a shaft, never a gas duct.
 const tc=group(turbine,30,15,-7),cc=group(compressor,30,15,7)
 // Rotate the complete hot end about the centre of the wheel, including the
 // translations of the back plate, shroud and machined lip.
 const hotEnd=group(tc)
 hotEnd.rotation.y=PI
 scroll(hotEnd,0x96513b,true);scroll(cc,0x6e96b2,false)
 const hotWheel=impeller(hotEnd,true)
 const coldWheel=impeller(cc,false)
 hotWheel.name='turbine-wheel'
 coldWheel.name='compressor-wheel'
 const spindle=group(linkage,30,15,0)
 cyl(spindle,C.gold,.57,16,0,0,0,'z',18)
 box(spindle,C.iron,1.23,1.54,4.21,0,0,0,.23)
 for(const z of [-3.54,3.54])ring(linkage,C.iron,2.73,.73,2.34,30,15,z,'z')
 ring(linkage,0xb8a578,1.57,.62,4.9,30,15,0,'z',PI*.52,PI,21)
 cut(ring(linkage,C.steel,2.54,.62,4.93,30,15,0,'z',PI*1.52,PI,21))
 cyl(manifold,C.iron,2.27,.64,27.18,21.15,-7)
 cyl(manifold,0xc7865a,2.24,1.22,29.96,21.15,-7)
 const exhaust=[[-10,19.75,-10.8],[5,19.75,-10.8],[21,19.75,-10.8],[25,21.1,-7.18],[30,21.15,-7]]
 pipe(manifold,0xab603e,1.94,exhaust,36,18)
 for(const x of [3,13])cyl(manifold,C.iron,2.13,.76,x,19.75,-10.8)
 const outlet=cut(group(manifold))
 const exhaustOut=[[30,15,-10.45],[30,15,-15.2],[33,13,-17.75],[39,10,-18]]
 pipe(outlet,0x7a7774,2.64,exhaustOut,23,20)
 cyl(outlet,C.iron,2.85,.67,39,10,-18)
 cyl(outlet,C.black,2.41,.69,39.12,10,-18)
 path(['manifold','turbine'],0xff9341,.51,[[-10,20,-12.9],[8,20,-12.9],[20,20,-12.9],[28,22.4,-7],[34,18,-6],[30,15,-9.9],[30,15,-18.24],[38,11,-20.8]],18,2.84)
 const up=[[36.15,15,7],[36.15,9,7],[37,5.09,7],[37,3,7]]
 pipe(cooler,0x4d6f80,2.02,up,18,16)
 for(const y of [7.1,8.3])cyl(cooler,C.silver,2.24,.43,36.32,y,7,'y')
 const coldpipe=[[24.4,2.34,7],[22,5,11.9],[21.4,16,13.3],[20.75,24,12.4],[17,26.31,10.22],[-15.6,26.31,10.22]]
 pipe(intake,0x376c83,1.71,coldpipe,54,18)
 for(const y of [10.6,12.3])cyl(intake,C.silver,1.96,.45,21.63,y,13.18,'y')
 cyl(intake,C.iron,1.9,.95,-15.47,26.31,10.22)
 for(const x of [24.4,37])box(cooler,0x376174,3.82,8.82,5.7,x,-1.38,7,.84)
 box(cooler,C.iron,10.39,8.35,5.09,30.63,-1.38,7,.32)
 for(let i=0;i<14;i++)box(cooler,C.silver,9.06,.31,5.6,30.62,-5.35+i*.61,7,.06)
 for(let i=0;i<16;i++)box(cooler,0x93b9ce,.17,8.04,5.53,26.51+i*.55,-1.43,7)
 path(['compressor','cooler'],0x10a0cf,.51,[[30,15,19],[30,15,12],[30,15,10.41],[32,18.05,9.62],[35.8,14.77,9.43],[36.32,10.04,9.39],[37,4,9.53],[37,-1,10.1]],13,2.45)
 path(['cooler','intake'],0x47dfff,.41,[[36,-1,10.25],[25,-1,10.25],[22,5,13.96],[21.48,17,15.19],[21,25,14.08],[17,27.03,12.03],[-15.5,27.03,12.03]],21,4.67)
 return {parts,flows,update(t,rate,mode,flow,spin){
  const a=crank(t)
  shaft.rotation.x=rot.rotation.x=bottom.rotation.x=a
  for(const c of camsRot)c.rotation.x=a/2
  for(const [i,mark] of marks.entries())mark.position.copy(belt.getPoint((i/marks.length+(a% (belt.getLength()/1.16))*1.16/belt.getLength())%1))
  spindle.rotation.z=coldWheel.rotation.z=spin
  hotWheel.rotation.z=-spin
  const states=movers.map(({rod,p,chamber,flash,charge},i)=>{
   const s=state(a,i)
   p.position.y=s.pin;rod.position.y=s.y;rod.position.z=s.z;rod.rotation.x=s.rod
   const h=22.91-s.crown
   chamber.visible=flow;chamber.position.y=s.crown+h*.5;chamber.scale.y=h
   charge.color.setHex([0xff882d,0xe56737,0x29c6f5,0x307df2][s.stroke])
   charge.opacity=flow?(s.stroke===0?.3+.48*(1-s.phase/PI):.35):0
   flash.visible=flow&&(s.phase<.28||s.phase>4*PI-.13)
   if(!i)parts.find(pt=>pt.id==='pistons').anchor.set(-15,s.pin+1,4)
   return s
  })
  for(const {lift,spring,i,s} of followers){
   const u=s>0?states[i].inlet:states[i].exhaust
   lift.position.y=-u;spring.scale.y=1-u/springLength
  }
  return a
 }}
}

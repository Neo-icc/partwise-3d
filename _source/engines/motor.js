import * as T from 'three'
import {C,box,cyl,wheel,bolts,ring,lathe,pipe,torus,group,paint,obj,cut,kit,tau} from './kit.js'
import {train} from './physics.js'
const {sin,cos,PI,sqrt,atan2}=Math
// All coordinates in centimetres. A 20 degree involute spur pair, module 3 mm.
function gear(p,n,width,rim,c,offset=0){
 const m=.3,root=(n/2-1.25)*m,pitch=n*m/2,base=pitch*cos(PI/9),outer=pitch+m
 const invol=r=>{const a=Math.acos(Math.min(1,base/r));return Math.tan(a)-a}
 const side=r=>PI/(2*n)+invol(pitch)-invol(r)
 const shape=new T.Shape(),hole=new T.Path()
 const put=(r,a,first=false)=>shape[first?'moveTo':'lineTo'](-r*sin(a),r*cos(a))
 for(let j=0;j<n;j++){
  const center=offset+j*tau/n,low=Math.max(root,base)
  put(root,center-PI/n,j===0)
  put(root,center-side(low))
  for(let i=0;i<=4;i++){const r=low+(outer-low)*i/4;put(r,center-side(r))}
  for(let i=4;i>=0;i--){const r=low+(outer-low)*i/4;put(r,center+side(r))}
  put(root,center+side(low))
 }
 shape.closePath();hole.absarc(0,0,rim,0,tau,false);shape.holes.push(hole)
 const geo=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false,curveSegments:24})
 geo.translate(0,0,-width/2);geo.rotateY(PI/2);obj(p,geo,c)
 if(n>=40){
  const plate=new T.Shape()
  plate.absarc(0,0,rim+.04,0,tau)
  for(let i=0;i<8;i++){
   const r=rim*.715,t=i*PI/4,h=new T.Path()
   h.absarc(r*sin(t),r*cos(t),rim*.175,0,tau);plate.holes.push(h)
  }
  const blank=new T.ExtrudeGeometry(plate,{depth:width*.76,bevelEnabled:false,curveSegments:10})
  blank.translate(0,0,-width*.38);blank.rotateY(PI/2)
  obj(p,blank,C.steel)
  ring(p,C.lip,rim+.3,rim+.12,width+.025,0,0,0)
  ring(p,C.iron,rim*.49,1.47,width+.35,0,0,0)
  ring(p,C.silver,rim*.42,1.51,width+.42,0,0,0)
  bolts(p,6,-width*.5-.25,0,0,rim*.369,.28)
 }
}
export function create(scene){
 const {parts,part,flows,path}=kit(scene)
 const body=part('body',[12,-12,7],[18,2,12])
 const stator=part('stator',[3,3,-9],[12,13,2])
 const coils=part('windings',[-3,12,6],[2,11,5])
 const rotor=part('rotor',[-25,-3,11],[10,3,6.8])
 const supply=part('supply',[21,16,0],[25,21,7])
 const inv=part('inverter',[6,20,-4],[14,24,4])
 const bus=part('phases',[-4,15,1],[3,17,7])
 const casing=part('case',[-21,-14,-10],[-10,4,-18])
 const pin=part('input',[-29,3,2],[-8,4,0])
 const secondary=part('counter',[-18,8,-8],[-10,9,-11])
 const diff=part('diff',[-6,-9,-19],[-4,-3,-29])
 const shafts=part('output',[11,-18,-15],[-18,-2,train.z+2])
 const r=group(rotor,0,3,0),a=group(pin,0,3,0),b=group(secondary,0,3,-10.8),d=group(diff,0,-2,train.z),out=group(shafts,0,-2,train.z)
 const arc=.99,span=3.12
 const jacket=(p,c,R,ri,w,x)=>{ring(p,c,R,ri,w,x,3,0,'x',arc,span,36);cut(ring(p,c,R,ri,w,x,3,0,'x',arc+span,tau-span,36))}
 jacket(body,0x627a92,13,12,21,11)
 for(let i=0;i<11;i++)jacket(body,0x8496a9,13.48,12.98,.32,2.3+i*1.7)
 for(const x of [.35,20.7,21.65])jacket(body,C.silver,13.85,11.98,.52,x)
 lathe(body,0x7e94aa,[[2.3,-1.25],[12.8,-1.25],[12.9,-.5],[11.9,.6],[7.3,1.6],[5.5,1.9],[3.5,1.9],[3.4,2.4],[2.3,2.4]],22.85,3,0)
 wheel(body,12,22.6,3,0,(g,i)=>{
  betweenRib(g)
  cyl(g,C.iron,.43,1.38,.1,12.25,0,'x',6)
  if(i%3===0)box(g,C.steel,3.6,2.9,3,0,13,0,.4)
 })
 function betweenRib(g){
  const m=box(g,0xaabcce,1.2,9.6,.35,1,7.6,0);m.rotation.z=.25
 }
 ring(body,C.iron,3.37,1.96,1.35,24.8,3,0)
 ring(body,C.lip,3.05,2.28,.84,25.1,3,0)
 // A slotted core and the two visible end turns of each coil pack.
 jacket(stator,0x4d606e,11.98,10.68,16.4,10.9)
 for(let i=0;i<14;i++)jacket(stator,0x8c9bac,12.02,11.96,.095,3.3+i*1.15)
 const phases=[[],[],[]]
 wheel(stator,24,10.9,3,0,(g,i)=>{
  const piece=group(g)
  if(i<10||i>20)cut(piece)
  box(piece,C.iron,16.32,3.63,1.06,0,8.95,0,.1)
  box(piece,C.steel,16.4,.45,1.84,0,7.36,0,.09)
 })
 wheel(coils,24,10.9,3,0,(g,i)=>{
  const c=paint([0xce5b22,0xe48a30,0xb64518][i%3],.44,.32).clone()
  phases[i%3].push(c)
  for(let j=0;j<3;j++){
   const radius=7.78+j*.87
   for(const end of [-1,1]){
    pipe(g,c,.39,[[end*7.9,radius,-.96],[end*(8.77+j*.14),radius,-.95],[end*(9.29+j*.14),radius,0],[end*(8.77+j*.14),radius,.95],[end*7.9,radius,.96]],10,7)
   }
   const core=box(g,c,16,.78,.81,0,radius,.993,.08)
   if(i<10||i>20)cut(core)
  }
 })
 // Eight alternating surface magnet poles share a synchronous rotating field.
 cyl(r,C.steel,1.94,29,10.95,0,0)
 cyl(r,C.dark,6.31,16.4,10.9,0,0)
 for(const x of [2.45,19.35]){
  ring(r,C.silver,6.62,1.94,.46,x,0,0);ring(r,C.iron,4.2,2,.64,x,0,0)
  bolts(r,8,x-.28,0,0,5.45,.31)
 }
 const pole=[]
 for(let i=0;i<8;i++){
  const m=paint(i%2?0x226ebc:0xe44d35,.42,.27)
  pole.push(ring(r,m,6.91,6.3,16.3,10.9,0,0,'x',i*PI/4+.02,PI/4-.04,12))
  for(const x of [4.8,10.9,17])ring(r,0x40556d,6.95,6.89,.15,x,0,0,'x',i*PI/4+.015,PI/4-.03,10)
 }
 // Three-phase bridge, DC link capacitor and cable terminals.
 box(inv,0x35485e,19.6,1.7,17.5,11.2,16.9,0,.55)
 box(inv,C.silver,20.5,.68,18.1,11.2,17.77,0,.25)
 for(const s of [-1,1]){
  box(inv,C.steel,20.3,4.7,.55,11.2,20.3,8.62*s,.18)
  box(inv,C.steel,.54,4.7,17.5,11.2+s*9.83,20.3,0,.16)
 }
 box(inv,0x215565,19,.32,16.4,11.2,18.42,0)
 for(let i=0;i<3;i++){
  const x=4.6+i*3.6
  box(inv,0x253449,3.04,1.7,9.36,x,19.55,-2.8,.23)
  box(inv,0x9fbad0,2.65,.15,4.7,x,20.5,-3.15,.06)
  for(const z of [-6.5,.72])cyl(inv,C.gold,.51,.34,x,20.56,z,'y',8)
 }
 for(let j=0;j<5;j++){
  cyl(inv,C.dark,1.28,3.32,17,20.2,-6.3+j*3.05,'y',22)
  cyl(inv,C.steel,1.14,.17,17,21.89,-6.3+j*3.05,'y',22)
 }
 const lid=cut(group(inv))
 box(lid,0x304865,20.6,.86,18.2,11.2,22.91,0,.32)
 for(let j=0;j<9;j++)box(lid,0x526d86,16,.34,.37,11.3,23.44,-5.8+j*1.45)
 for(const x of [2,20.4])for(const z of [-7.93,0,7.93])cyl(lid,C.silver,.43,.31,x,23.45,z,'y',6)
 for(const [i,s] of [-1,1].entries()){
  const z=3.9+s*1.8
  cyl(supply,C.dark,1.54,2.6,22.12,20.05,z)
  cyl(supply,C.orange,1.39,1.7,23.55,20.05,z,'x',8)
  const route=[[24.1,20,z],[28,20,z],[32,17.5,z+1],[33,12.2,z+1]]
  pipe(supply,C.orange,.95,route)
  for(const y of [12.1,13.46])cyl(supply,C.iron,1.24,.84,33,y,z+1,'y',16)
  cyl(supply,C.gold,.72,.46,33,11.49,z+1,'y',12)
  path(['supply','inverter'],0xffe596,.31,route.slice().reverse().map(([x,y,z])=>[x,y+.69,z+.75]),5,1.55,0)
 }
 for(let i=0;i<3;i++){
  const x=4.6+i*3.6
  const pts=[[x,20.5,1.2],[x,20.7,4],[x,19.3,6.4],[x,16.2,6.6],[x,13,6.1],[3+i*.7,11,5.8]]
  pipe(bus,C.copper,.6,pts);box(bus,C.orange,1.9,.7,2.9,x,20.9,3.55,.17)
  cyl(bus,C.lip,.48,.35,x,21.47,3.37,'y',6)
  path(['phases','windings','inverter'],0xffec9d,.31,pts.map(([x,y,z])=>[x,y+.1,z+.67]),5,1.5,i/3)
 }
 const input=group(a,-8.25,0,0);gear(input,18,3.45,1.52,C.silver)
 cyl(a,C.steel,1.52,9.15,-6.57,0,0)
 cyl(a,C.iron,1.2,.27,-11.19,0,0,'x',12)
 cyl(a,C.silver,.87,.33,-11.25,0,0,'x',6)
 const first=group(b,-8.25,0,0)
 gear(first,54,3.42,6.63,0xc3cbd3,PI/54)
 cyl(b,C.iron,1.42,10.87,-5.81,0,0)
 cyl(b,C.silver,1.04,.83,-11.14,0,0,'x',8)
 const alpha=atan2(train.z+10.8,-5)
 gear(group(b,-3.19,0,0),20,3.32,1.42,0xb1c1d0,alpha)
 gear(group(d,-3.19,0,0),60,3.32,7.56,0xe2af66,alpha+PI+PI/60)
 ring(d,C.iron,4.14,1.5,5.95,-1.65,0,0)
 for(const x of [-7.1,.6])ring(d,C.steel,4.1,1.5,1.6,x,0,0)
 wheel(d,6,-6,0,0,g=>box(g,C.steel,3,1,1.32,0,3.41,0,.19))
 ring(d,C.lip,2.96,1.45,.7,-8.11,0,0)
 bolts(d,8,-7.93,0,0,3.53,.29)
 for(const s of [-1,1]){
  const half=group(out,-3.2,0,0);if(s<0)half.rotation.y=PI
  const len=s>0?30:17
  cyl(half,0x778693,1.48,len,len/2,0,0)
  cyl(half,C.iron,2.04,1.63,len-6.2,0,0)
  for(let i=0;i<5;i++)cyl(half,C.rubber,2.43+i*.24,.93,len-5+i*.92,0,0,'x',24,2+i*.18)
  cyl(half,C.silver,3.53,2.72,len,0,0)
  ring(half,C.dark,3.07,1.98,1.21,len+1.56,0,0)
  cyl(half,C.iron,1.5,4.56,len+3.6,0,0,'x',20)
  wheel(half,16,len+4.23,0,0,g=>box(g,C.steel,3.5,.19,.19,0,1.5,0))
 }
 // Transmission enclosure follows the gear centres. Circular apertures clear both axles.
 const plate=(p,x,w,skin=false)=>{
  const shape=new T.Shape()
  shape.moveTo(3,10.2);shape.lineTo(10.8,12.5);shape.lineTo(21,9)
  shape.bezierCurveTo(35.6,5,35.8,-12,22,-12.8)
  shape.lineTo(0,-10.9);shape.bezierCurveTo(-14,-10,-14,10,3,10.2)
  if(skin){
   const outline=shape.getPoints(17).map(pt=>new T.Vector3(-12,pt.y,-pt.x))
   const pos=[],ind=[]
   for(let i=0;i<=outline.length;i++){
    const v=outline[i%outline.length]
    pos.push(-11.88,v.y,v.z,-.5,v.y,v.z)
    if(i>0)ind.push(2*i-2,2*i-1,2*i+1,2*i-2,2*i+1,2*i)
   }
   const wall=new T.BufferGeometry()
   wall.setAttribute('position',new T.Float32BufferAttribute(pos,3));wall.setIndex(ind);wall.computeVertexNormals()
   obj(p,wall,0x6e8394)
   for(const x of [-9,-6,-3])pipe(p,C.steel,.21,outline.map(a=>[x,a.y,a.z]),80,5)
  }
  for(const [z,y,r] of [[0,3,2.17],[-10.8,3,1.68],[train.z,-2,2.57]]){
   const hole=new T.Path();hole.absarc(-z,y,r,0,tau);shape.holes.push(hole)
  }
  const geo=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:true,bevelSize:.13,bevelThickness:.15,bevelSegments:1,curveSegments:9})
  geo.rotateY(PI/2);obj(p,geo,C.steel,x,0,0)
  wheel(p,8,x,-2,train.z,g=>cyl(g,C.silver,.44,.76,-.37,8.72,0,'x',6))
 }
 plate(casing,-1,.81)
 for(const [x,y,z] of [[-2.2,-10.6,-20],[-2.2,-9.5,-4],[-2.2,-4,8],[-2.2,10,4],[-2.2,11.2,-10],[-2.2,7,-23]]){
  cyl(casing,0x8195a6,.83,2.71,x,y,z)
  cyl(casing,C.silver,.68,.62,x-1.54,y,z,'x',6)
  cyl(casing,C.iron,.31,.1,x-1.89,y,z,'x',6)
 }
 const cover=cut(group(casing));plate(cover,-12.16,.72,true)
 ring(cover,0x7f96a8,13.14,2.13,.71,.11,3,0)
 ring(casing,C.iron,3.2,1.966,1.03,-.45,3,0)
 for(const [y,z,r] of [[3,0,3.07],[3,-10.8,3.48]]){
  cyl(cover,0x788b9b,r,1.18,-12.83,y,z)
  cyl(cover,C.silver,r*.82,.41,-13.52,y,z)
  cyl(cover,C.iron,r*.56,.19,-13.81,y,z)
  cyl(cover,C.steel,1.24,.38,-14,y,z,'x',6)
  bolts(cover,6,-13.66,y,z,r*.725,.27)
 }
 wheel(cover,8,-12.45,3,-10.8,g=>box(g,0x899eaf,.54,5.5,.39,0,5.97,0,.12))
 bolts(cover,10,-12.52,-2,train.z,7.7,.48)
 for(const [z,y,ro] of [[0,3,3.1],[-10.8,3,8.6],[train.z,-2,9.8]]){

  ring(cover,C.steel,ro+.93,ro+.6,.58,-12.42,y,z)
 }
 ring(cover,C.dark,3.61,1.51,2.26,-12.22,-2,train.z)
 const field=group(rotor,0,3,0)
 for(let i=0;i<8;i++){
  const seg=group(field);seg.rotation.x=i*PI/4
  ring(seg,i%2?0x3190d4:0xff6140,7.58,7.3,.66,10.9,0,0,'x',.09,.595,10)
  const cone=new T.ConeGeometry(.59,1.6,8)
  const tip=obj(seg,cone,i%2?0x429dec:0xff603f,10.9,-4.87,5.64);tip.rotation.x=2.27
 }
 path(['input','rotor','counter','diff','output'],0x067a98,.39,[[12,4,7.5],[1,5,6],[-10.6,3,1],[-11.7,3,-4],[-11.7,4,-10.8],[-9,1,-16],[-9,-2,train.z],[-18,-2,train.z+3]],12,4)
 path(['diff','output'],0x067a98,.38,[[1,-2,train.z+4],[8,-2,train.z+1.8],[25,-2,train.z+3.5]],6,2.2)
 return {parts,flows,update(t,rate,mode,flow){
  const q=train.angles(t)
  r.rotation.x=a.rotation.x=field.rotation.x=q.input
  b.rotation.x=q.middle;d.rotation.x=out.rotation.x=q.output
  field.visible=flow&&mode!==1
  const phi=q.input*4+(mode===2?-PI/2:PI/2)
  phases.forEach((list,i)=>list.forEach(m=>m.emissive.setHex(0xf17014).multiplyScalar(flow?.23*(1+sin(phi-i*tau/3)):0)))
  return q.input
 }}
}

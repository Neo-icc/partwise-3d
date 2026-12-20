import {T,V,model,tau,mat,ink,group,mesh,rod,egg,tube,surface,hoop} from './kit.js'
import {clamp,ramp} from './physics.js'
const {sin,cos,PI:pi}=Math
const skin=mat('#ed987a',.035,.49),pink=mat('#d77966',.035,.48),deep=mat('#a94846',.04,.56)
const bone=mat('#f3d3a1',.08,.29),joint=mat('#d49762',.13,.38)
const teal=mat('#40a6b0',.11,.32),sea=mat('#246f88',.12,.29),miel=mat('#f0ac41',.09,.42)
function channel(p,c,points,r,n=42,start=0,arc=tau){
 const path=new T.CatmullRomCurve3(points.map(v=>V(...v)))
 const frames=path.computeFrenetFrames(n,false)
 const out=surface(p,c,n,18,(u,v,i)=>{
  const a=start+arc*v,radius=r(u)
  return path.getPointAt(u).addScaledVector(frames.normals[i],radius*cos(a)).addScaledVector(frames.binormals[i],radius*sin(a)).toArray()
 })
 return out
}
const entrance=[-25,0,0]
const line=[entrance,[-21.4,.08,.74],[-16.45,.71,.35],[-11.6,.68,-.16],[-5.4,.35,-.18],[-.35,0,0]]
const coil=u=>{
 const a=2.88+tau*2.54*u,r=5.27-4.68*u
 return [14.59+r*cos(a),.04+r*sin(a),.29+3.85*u]
}
// Parameterise by arc length. Equal angle intervals on a tightening
// spiral do not represent equal portions of the basilar membrane.
const scaled=new T.CatmullRomCurve3(Array.from({length:321},(_,i)=>V(...coil(i/320))))
scaled.arcLengthDivisions=1500
export const spiral=u=>scaled.getPointAt(clamp(u)).toArray()
function auricle(p){
 // The folded rim, antihelix and tragus are separate curved ridges on a
 // continuous concha. Its opening is the first cross section of the canal.
 const base=group(p,-25,0,0)
 base.rotation.y=-.43
 const contour=a=>{
  const x=cos(a),y=sin(a)
  return [17.97*x*(1+.21*y)-2.86*y-3.56,30.4*y+2.5,2.9+3*y-2*x]
 }
 const cup=surface(base,mat('#ffffff',.012,.56),96,29,(u,v)=>{
  const a=tau*u,[x,y,z]=contour(a),s=sin(a),q=cos(a)
  const d=v*v*(3-2*v)
  return [x*v+3.67*q*(1-v),y*v+3.52*s*(1-v),z*d-2.3*sin(v*pi)**2+.3*(1-v)]
 })
 const cols=[]
 for(let i=0;i<=96;i++)for(let j=0;j<=29;j++){
  const v=j/29
  const k=.32+.49*v+.18*cos(i*.071+1.5)-.17*sin(v*pi)
  cols.push(...new T.Color('#a94037').lerp(new T.Color('#ffb899'),clamp(k)).toArray())
 }
 cup.material.vertexColors=true
 cup.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 const rimPts=Array.from({length:34},(_,i)=>contour(-1.69-i/33*5.57))
 channel(base,skin,rimPts,t=>.19+(2.26+1.11*(1-t))*Math.pow(sin(pi*t),.29),65)
 egg(base,skin,[-1.6,-22.6,-.8],[6.64,6.94,3.92],28)
 channel(base,skin,[[3.5,-16,1.7],[-4.8,-13.1,2],[-10,-5.4,2.88],[-11.3,3.8,3.4],[-9.8,12.4,3.81],[-6.8,18.4,4.2],[-2,23.8,5.1]],t=>.15+2.62*Math.pow(sin(pi*t),.48))
 channel(base,skin,[[-10,7.7,3.4],[-5.1,11.3,3.5],[3.9,13.14,2.21]],t=>.14+2.26*(1-t**2))
 channel(base,skin,[[11,15.1,4.3],[9.8,9.7,4.32],[5.39,7.1,3.2],[-1.75,8.6,.5]],t=>.25+2.16*Math.pow(sin(pi*t),.39))
 egg(base,skin,[6,.3,2.4],[2.99,4.58,2.74],22)
 egg(base,pink,[-3.4,-8.7,2.5],[3.33,2.3,2.7],20)
 // Return the lip of the concha onto the lateral end of the curved canal.
 surface(base,deep,46,12,(u,v)=>{
  const a=u*tau,b=3.43+.37*cos(v*pi*2)
  return [b*cos(a)+1.05*v,b*sin(a),.29-2.95*v+.54*sin(v*pi)]
 })
}
export function create(scene){
 const kit=model(scene),{effects,part,trail}=kit
 const ear=part('pinna',[-36,19,2],[-16,4,1])
 auricle(ear)
 const duct=part('canal',[-13,3.92,0],[-6,-5,0])
 const path=new T.CatmullRomCurve3(line.map(v=>V(...v)))
 // The elbow turns just inside the concha, where the canal changes axis.
 egg(duct,deep,[-24.18,.05,-1.47],[3.55,3.52,1.19],21)
 egg(duct,mat('#732d2c',0,.68),[-24.18,.05,-.67],[2.98,2.87,.68],21)
 // Rings lie in the oblique plane of the drum as the canal approaches it.
 for(let j=0;j<2;j++){
  for(const [radius,c] of [[3.82,pink],[3.33,mat('#e79779',0,.56)]]){
   const wall=surface(duct,c,36,22,(u,v)=>{
    const a=(j+v)*pi,r=radius+.69*u**4-.39*sin(u*pi)
    const p=path.getPointAt(u)
    return [p.x+.35*u-Math.tan(.303)*u**4*r*cos(a),p.y+r*cos(a),p.z+r*sin(a)]
   })
   wall.userData.skin=j===0
  }
 }
 const drum=part('drum',[.27,-2,1.4],[.5,-6.5,6])
 const membrane=group(drum)
 membrane.rotation.z=.303
 hoop(membrane,'#e2a383',[0,0,0],4.26,.25,'x')
 const film=surface(membrane,mat('#edb697',.085,.35,.75),14,48,(u,v)=>[.48*(1-u**1.3),4.21*u*cos(tau*v),4.21*u*sin(tau*v)])
 const handle=part('malleus',[1.28,5.29,.1],[.2,7.5,4])
 const block=part('incus',[3.33,5.15,0],[3.25,9.5,.1])
 const fork=part('stapes',[6.24,1.99,0],[3.25,4.4,6.4])
 const entry=part('oval',[7.98,1.41,0],[4.7,1.34,-4.9])
 const escape=part('round',[9.28,-1.35,0],[5.52,-4.3,3.5])
 const cTube=part('tube',[7,-13,0],[.4,-7.6,1])
 const snail=part('cochlea',spiral(.142),[12,-1,-1])
 const base=part('membrane',spiral(.43),[13,-13,1.27])
 const receptors=part('hair',spiral(.28),[13,-19,4.5])
 const axons=part('auditory',[24.3,.7,-3.3],[18.4,4,0])
 const canals=part('vestibule',[12,10,-1],[8,11.3,-1])
 const pivot=[2.2,5.2,0]
 function lever(p){
  const a=group(p,...pivot)
  const o=group(a,...pivot.map(v=>-v))
  return [a,o]
 }
 const [m,b1]=lever(handle),[i,b2]=lever(block)
 kit.pin('malleus',b1,[1,5.35,.13]);kit.pin('incus',b2,[3.44,5.08,.16])
 egg(b1,bone,[1.11,5.12,.02],[1.19,1.41,1.01],24)
 channel(b1,bone,[[1.19,4.9,0],[.55,3.74,0],[-.14,2.59,.18],[.06,1.15,.17],[.45,-.46,.12]],t=>.64-.36*t,23)
 egg(b1,bone,[-.18,2.5,0],[.69,.49,.44])
 egg(b2,bone,[3.21,5.1,0],[1.17,1.09,.89],24)
 egg(b2,joint,[2.17,5.12,.01],[.2,.73,.71])
 rod(b2,bone,[3.43,5.42,0],[5.91,5.28,-.99],.75,.23,15)
 channel(b2,bone,[[3.22,5.24,0],[3.68,4.42,0],[3.88,2.43,.09],[4.25,1.38,.14],[4.78,1.38,0]],t=>.63-.39*t,21)
 egg(b2,joint,[4.78,1.38,0],[.29,.35,.34])
 egg(fork,bone,[5.04,1.38,0],[.485,.49,.52])
 for(const d of [-1,1]){
  tube(fork,bone,[[5.04,1.38,0],[5.67,1.38+d*.61,.19*d],[6.67,1.38+.82*d,.23*d],[7.66,1.38+d*.91,0]],.208,18,10)
 }
 egg(fork,bone,[7.66,1.38,0],[.211,1.43,.75],24)
 const hinge=hoop(entry,'#ce8a64',[7.9,1.38,0],1.42,.22,'x');hinge.scale.y=.61
 egg(entry,sea,[8.34,1.38,-.2],[.73,1.57,1.16],20)
 const rv=egg(escape,mat('#b7625b',.07,.4),[9.25,-1.35,.19],[.37,.92,1.12],20)
 tube(escape,sea,[[9.61,-1.35,-.32],[10.07,-1.68,-.11],[10.7,-2.14,.38]],1.01)
 surface(cTube,mat('#f6be9e',.01,.64,.31),18,24,(u,v)=>{
  const b=pi+v*pi,x=u*8.4
  return [x-.29*cos(b)*(1-u)*4,1.2+cos(b)*(5.35-2.1*u),sin(b)*3.8-1.08]
 })
 const passage=[[2.25,-2.48,-1.1],[4.3,-8.2,-1.15],[8,-13.6,-1.13],[13,-19.3,-1],[18.27,-24,-1]]
 for(let j=0;j<2;j++){
  const slit=surface(cTube,j?pink:skin,26,21,(u,v)=>{
   const t=(j+v)*pi
   const a=new T.CatmullRomCurve3(passage.map(d=>V(...d))).getPointAt(u)
   const b=(1.83+.54*cos(tau*u))*(j?.93:1)
   return [a.x+.8*b*cos(t),a.y+.6*b*cos(t),a.z+b*sin(t)]
  })
  slit.userData.skin=!j
 }
 const gate=egg(cTube,pink,[8,-13.5,-.72],[.97,1.19,.48],16)
 egg(canals,teal,[10.14,3.44,-1.14],[2.7,2.73,2.3],26)
 for(const [n,points]of [
  [[9,4.43,-1],[8.06,8.49,-1.43],[8.27,12.58,-.34],[11.1,14.6,.43],[14.43,12.3,.72],[14.63,8,.46],[11.33,4.39,-1.22]],
  [[11.46,4.28,-1],[14.05,8.63,-2.87],[17.73,10.84,-3.45],[20,8.4,-3.65],[19.13,5.1,-3.55],[15.53,3.8,-3.4],[11.24,2.34,-2.41]],
  [[10.63,3.22,.62],[10.47,6,3.78],[12.62,7.1,6.2],[16.53,6.3,5.25],[16.6,4.47,1.42],[12.46,3.81,-.2]]
 ].entries()){
  tube(canals,teal,points,.642,46,11)
  egg(canals,teal,points[0],[1.01,1,1.15])
 }
 egg(snail,mat('#64b4b9',.09,.48),[14.48,-.06,.22],[5.05,4.78,1.45],42)
 egg(snail,sea,[14.59,.04,1.42],[3.82,3.64,1.18],30)

 // Show the anterior half of the bony spiral only in exterior view.
 for(let j=0;j<2;j++){
  const cover=surface(snail,j?teal:mat('#80d8dc',.09,.24,.43),192,14,(u,v,i)=>{
   const ang=tau*(v+j)*.5,d=.993-.287*u
   const p=V(...spiral(u)),t=scaled.getTangentAt(u)
   const across=V(-t.y,t.x,0).normalize()
   return p.addScaledVector(across,cos(ang)*d).addScaledVector(V(0,0,1),sin(ang)*d).toArray()
  })
  cover.userData.skin=!j
 }
 const strip=surface(base,'#efa443',165,3,(u,v)=>{
  const p=V(...spiral(u)),d=scaled.getTangentAt(u)
  return p.addScaledVector(V(-d.y,d.x,0).normalize(),(v-.5)*(.54+.57*u)).toArray()
 })
 const heights=Array.from({length:166},(_,i)=>spiral(i/165)[2])
 const hair=[]
 for(let n=0;n<88;n++){
  const u=(n+.4)/88,pt=spiral(u),r=group(receptors,...pt)
  rod(r,'#f9d480',[0,0,0],[0,0,.335],.063,.048,5)
  r.userData.height=pt[2];hair.push(r)
 }
 const cord=[[14,0,-.47],[17.68,.68,-2.17],[21.14,.66,-3],[25.4,.73,-3.38],[29.58,1.62,-3.84]]
 tube(axons,miel,cord,1.46,28,17)
 for(let k=0;k<13;k++){
  const a=k*tau/13
  tube(axons,'#fbc963',cord.map(([x,y,z])=>[x,y+cos(a)*1.38,z+1.38*sin(a)]),.147,23,6)
 }
 tube(axons,'#ffc756',[[11,3.3,-1],[14,3.62,-2.79],[19.39,1.68,-3.41],[24.5,1.52,-3.8]],.77)
 const ripples=Array.from({length:8},(_,i)=>hoop(effects,ink('#007abb',.65),[0,0,0],1,.037,'x'))
 const pulse=Array.from({length:26},()=>egg(effects,ink('#ffba2e'),[0,0,0],[.15,.15,.15],8))
 const hot=egg(effects,ink('#f86821'),[0,0,0],[.46,.46,.48],17)
 const hotRing=hoop(effects,ink('#ffb124',.74),[0,0,0],.78,.082,'z')
 const signals=group(effects)
 trail(signals,cord.map(([x,y,z])=>[x,y,z+1.65]),'#c03b89',.26,5,1)
 const gas=group(effects)
 trail(gas,passage.slice().reverse().map(([x,y,z])=>[x,y,z+1.15]),'#1684bd',.234,7,1)
 const as=film.geometry.attributes.position,orig=as.array.slice()
 function update(o,t,seconds,ui,active){
  const push=o.gain*o.wave,phi=push*.052+o.pressure*.11
  m.rotation.z=i.rotation.z=phi
  const x=2.2+2.58*cos(phi)+3.82*sin(phi)-4.78
  const y=5.2+2.58*sin(phi)-3.82*cos(phi)-1.38
  fork.position.set(x,y*.51,0)
  rv.position.x=9.25-x*.78
  for(let n=0;n<as.count;n++){
   const y=orig[3*n+1],z=orig[3*n+2]
   as.setX(n,orig[3*n]+5.59*phi*(1-(y*y+z*z)/17.73))
  }
  as.needsUpdate=true;film.geometry.computeVertexNormals()
  gate.scale.x=.97-.81*o.swallow
  const pos=strip.geometry.attributes.position
  const level=u=>o.gain*Math.exp(-(((u-o.peak)/(u<o.peak?.164:.071))**2))
  const phase=u=>sin(tau*(o.cycles-2.7*u))
  for(let n=0;n<166;n++){
   const u=n/165,z=heights[n]+level(u)*phase(u)*.39
   for(let k=0;k<4;k++)pos.setZ(n*4+k,z)
  }
  pos.needsUpdate=true
  hair.forEach((cell,n)=>{
   const u=(n+.4)/88
   cell.position.z=cell.userData.height+level(u)*phase(u)*.39
   cell.rotation.y=level(u)*phase(u)*1.1
  })
  if(!active)return
  for(const [i,r] of ripples.entries()){
   const u=((o.cycles*.26+i/8)%1)
   const loc=path.getPointAt(u)
   r.position.copy(loc);r.rotation.z=.18*u
   r.scale.setScalar(1.05+o.gain*(1.03+.54*cos(u*tau)))
   r.visible=o.gain>0&&ui.section
  }
  {
   const p=spiral(o.peak)
   hot.position.set(p[0],p[1],p[2]+.83)
   hotRing.position.copy(hot.position)
   hotRing.scale.setScalar(.68+o.gain*(.44+.14*o.wave))
   hot.visible=hotRing.visible=o.gain>0&&ui.section
  }
  for(let j=0;j<pulse.length;j++){
   const u=((seconds*.32+j/26)%1)*(o.peak+.13),dot=pulse[j]
   const p=spiral(u)
   dot.position.set(p[0],p[1],p[2]+.49)
   dot.scale.setScalar(.064+.21*level(u));dot.visible=o.gain>0&&ui.section
  }
  signals.visible=ui.section&&o.gain>0
  gas.visible=o.swallow>.2
  kit.animate(seconds*(o.m===6?.65:.33))
 }
 return {...kit,defaults:[-.29,.15],span:94,update}
}

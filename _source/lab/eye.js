import {T,V,model,tau,mat,ink,group,mesh,rod,egg,tube,surface,hoop} from './kit.js'
import {keyframes} from './senses.js'
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const glass=(c,a)=>mat(c,.17,.16,a)
const axial=(x,r,b)=>[x,r*cos(b),r*sin(b)]
const retinaX=10.68
const front=-10.15
const limAngle=Math.acos(front/11.82)
const rim=r=>r*sin(limAngle)
function hemisphere(parent,geo){
 const base=geo(pi)
 const other=geo(0)
 other.userData.skin=true
 return [base,other]
}
function arc(body,c,x,ri,ro,a=pi){
 return surface(body,c,60,1,(u,v)=>axial(x,ri+(ro-ri)*v,a+pi*u))
}
function band(body,c,r){
 const end=limAngle
 return hemisphere(body,a=>surface(body,c,38,64,(u,v)=>{
  const b=.001+u*(end-.001)
  return axial(r*cos(b),r*sin(b),a+v*pi)
 }))
}
function segment(parent,c,r){
 const v=rod(parent,c,[0,0,0],[0,1,0],r,r,7)
 const p=V(),u=V(0,1,0)
 return (a,b)=>{
  p.fromArray(b).sub(V(...a))
  v.position.fromArray(a).addScaledVector(p,.5);v.scale.y=p.length()
  v.quaternion.setFromUnitVectors(u,p.normalize())
 }
}
function irisPetal(body,start){
 const cols=192,rows=8
 const obj=surface(body,mat('#ffffff',.075,.44),cols,rows,(u,v)=>axial(0,v,start+pi*u))
 const g=obj.geometry,pos=g.attributes.position,colors=[]
 for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
  const f=.5+.2*sin(i*.7)+.15*cos(i*4.136)+.12*sin(i*2.78+j*.94)
  const color=new T.Color(j<2?'#847047':j>6?'#112f3b':'#104458').lerp(new T.Color(j<2?'#e9b868':'#48bcb9'),f*(j>6?.22:1))
  colors.push(...color.toArray())
 }
 obj.material.vertexColors=true
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 function redraw(radius){
  for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
   const t=j/rows,b=start+i*pi/cols
   const r=radius+(5.79-radius)*t+.034*sin(i*4.3)*Math.sin(t*pi)
   pos.setXYZ(i*(rows+1)+j,-9.53+.265*t+.042*sin(i*.78)*sin(t*pi),r*cos(b),r*sin(b))
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
 redraw(2);g.computeBoundingSphere()
 return {obj,redraw}
}
export function create(scene){
 const kit=model(scene),{part,effects,trail}=kit
 const outer=part('sclera',[-1,11.78,-1],[.7,9,-6])
 const wall=part('choroid',[1.2,-11,-1],[2.3,-8.6,-4])
 const inner=part('retina',[8.92,-5.37,-1.6],[5.1,0,1.7])
 const fovea=part('fovea',[10.55,0,-.08],[8,1,4.9])
 const nerve=part('nerve',[16.9,2.37,-3.16],[13.5,1.2,0])
 const disc=part('disc',[9.94,.77,-3.18],[8,4,0])
 const cornea=part('cornea',[-12.62,1.3,.07],[-16,0,0])
 const aq=part('aqueous',[-11,2,0],[-12,2,1])
 const iris=part('iris',[-9.4,4.33,-1.58],[-9,-.3,0])
 const pupil=part('pupil',[-9.52,0,0],[-9,-7,4])
 const muscle=part('ciliary',[-7.38,6.46,-.2],[-4.5,7,0])
 const fibers=part('zonules',[-7.32,-5.05,-.54],[-3.8,-7.65,0])
 const lens=part('lens',[-7.03,-1.62,1.3],[-3.45,.1,2])
 const jelly=part('vitreous',[2.45,3.6,0],[.36,-.3,8.4])
 // Concentric coats with cut edges and a common limbus.
 const rs=11.82,rc=11.21,rr=retinaX
 for(const [owner,c,r,inside,edge] of [[outer,'#eae4d9',rs,rc,'#f2e8d8'],[wall,'#772738',rc,rr,'#ae3842'],[inner,'#ea9365',rr,10.37,'#ffb75e']]){
  band(owner,mat(c,0,.59),r)
  const angle=limAngle
  for(const sign of [1,-1]){
   const cut=surface(owner,edge,65,1,(u,v)=>{
    const x=angle*u,h=r-v*(r-inside)
    return [cos(x)*h,sign*sin(x)*h,0]
   });cut.userData.cross=true
  }
  hemisphere(owner,a=>surface(owner,edge,1,54,(u,v)=>{
   const h=inside+(r-inside)*u
   return axial(cos(angle)*h,sin(angle)*h,a+v*pi)
  }))
 }
 // The vessels follow the inner retinal surface from the optic disc.
 // Branches taper with order, with both ends of every branch retained
 // on the retinal sphere even in the peripheral field.
 for(const sign of [1,-1])for(const [j,col]of ['#ac313b','#853349'].entries()){
  function vessel(points,r){
   const curved=new T.CatmullRomCurve3(points.map(([a,b])=>V(a,b,0)))
   const coordinates=Array.from({length:25},(_,i)=>{
    const {x,y}=curved.getPoint(i/24)
    const a=.074+sign*x,b=y+j*.022
    return [10.52*cos(a)*cos(b),10.52*sin(a),-10.52*cos(a)*sin(b)]
   })
   tube(inner,col,coordinates,r,24,5)
  }
  vessel([[0,.31],[.12,.4],[.25,.56],[.31,.84],[.24,1.17],[.18,1.38]],.074-j*.017)
  vessel([[.12,.4],[.29,.34],[.51,.32],[.61,.23],[.76,.2]],.054-j*.011)
  vessel([[.25,.56],[.41,.62],[.54,.71],[.73,.72],[.91,.86]],.045-j*.008)
  vessel([[.54,.71],[.62,.91],[.75,1.24]],.03)
  vessel([[.31,.84],[.46,1.04],[.53,1.31]],.041)
  vessel([[.24,1.17],[.11,1.3],[.074,1.47]],.035)
  vessel([[0,.31],[.164,.165],[.38,.111],[.56,.08],[.78,.13],[1.03,.15]],.059-j*.011)
  vessel([[.78,.13],[.91,.28],[.93,.38],[1.09,.51]],.03)
 }
 egg(disc,'#ffe599',[9.94,.77,-3.18],[.29,.77,.75],24)
 egg(fovea,'#9e412d',[10.45,0,-.26],[.19,.79,.72],20)
 egg(fovea,'#ffbf43',[10.28,0,-.23],[.115,.34,.29],16)
 const axon=[[10.39,.8,-3.25],[11.99,1.08,-3.32],[14.7,2.2,-3],[17,2.45,-3.1],[20.7,2.38,-4.4]]
 rod(nerve,'#f3c384',axon[0],axon[1],.66,1.6,24)
 tube(nerve,mat('#eebb73',.02,.48),axon.slice(1),1.6,30,24)
 for(let n=0;n<13;n++){
  const a=n*tau/13
  tube(nerve,'#ffe1a0',axon.slice(1).map(([x,y,z],j)=>[x,y+1.49*cos(a+.12*j),z+1.49*sin(a+.12*j)]),.137,20,5)
 }
 const limbus=rim(rs)
 hemisphere(cornea,a=>surface(cornea,glass('#72c2dc',.36),26,54,(u,v)=>axial(-12.75+2.6*u*u,limbus*u,a+v*pi)))
 hemisphere(cornea,a=>arc(cornea,'#b7d9d9',front,limbus-.17,limbus,a))
 // Fluid chamber follows the dome and iris, without overlapping the lens.
 hemisphere(aq,a=>surface(aq,glass('#8ee8ed',.137),23,38,(u,v)=>{
  const x=-12.55+3.02*u
  return axial(x,Math.min(5.63,Math.sqrt(3.02*u/2.6)*(limbus-.21)),a+pi*v)
 }))
 const gPair=[irisPetal(iris,pi),irisPetal(iris,0)]
 gPair[1].obj.userData.skin=true
 const opening=egg(pupil,ink('#122137',.9),[-9.55,0,0],[.018,1,1],36)
 const lip=hoop(pupil,'#122f37',[-9.56,0,0],1,.04,'x')
 const gel=hemisphere(jelly,a=>surface(jelly,glass('#75d5e3',.112),33,40,(u,v)=>{
  const b=.001+2.187*u
  const r=10.15*sin(b)
  return axial(10.15*cos(b)+1.21*Math.exp(-((r/3.77)**2))*Math.max(0,-cos(b)),r,a+v*pi)
 }))
 const crystal=egg(lens,glass('#63bbdb',.65),[-7.06,0,0],[1.77,4.57,4.57],50)
 const nucleus=egg(lens,glass('#aedee8',.49),[-7,0,0],[1.18,3.34,3.34],35)
 const line=hoop(lens,'#62acc2',[-7.06,0,0],4.55,.07,'x')
 const bundles=[],loops=[]
 for(let j=0;j<2;j++){
  const side=j===0?pi:0
  const ring=surface(muscle,'#a0444a',54,12,(u,v)=>axial(-7.5+1.53*cos(tau*v),6.77+1.04*sin(tau*v),side+pi*u))
  ring.userData.skin=!!j;loops.push(ring)
  for(let k=0;k<26;k++){
   const b=side+pi*(k+.5)/26
   const ridge=egg(muscle,'#cb6560',axial(-7.85,6.41,b),[1.19,.91,.234],9)
   ridge.rotation.x=b;ridge.userData.skin=!!j
   const f=rod(fibers,'#ffe8b6',axial(-7.84,5.78,b),axial(-7.1,4.5,b+.018),.044,.034,5)
   f.userData.skin=!!j
   bundles.push({ridge,f,b})
  }
 }
 const flow=group(effects),neural=group(effects)
 const inverted=group(flow)
 for(const d of [-1,1])rod(inverted,d<0?'#e87913':'#0885bc',[9.95,0,.16],[9.95,d*2.04,.16],.085)
 rod(inverted,'#e87913',[9.95,-1.41,.16],[9.95,-2.21,.16],.33,0)
 const artwork=group(flow)
 // A red tip and a blue base define two different object points.
 rod(artwork,'#0885bc',[-16.8,-3.45,0],[-16.8,0,0],.14)
 rod(artwork,'#e87913',[-16.8,0,0],[-16.8,2.6,0],.14)
 rod(artwork,'#e87913',[-16.8,2.55,0],[-16.8,3.45,0],.48,.01)

 const lensOutline=[-1,1].map(sign=>tube(flow,'#4a8bb3',Array.from({length:21},(_,i)=>[-14.63+sign*(.12+.54*((i-10)/10)**2),(i-10)*.49,.12]),.06,26))
 const rays=[]
 for(const sign of [1,-1]){
  const c=sign===1?'#e78316':'#0687cb'
  const target=egg(flow,ink(c),[0,0,0],[.14,.22,.22],15)
  for(let i=-1;i<=1;i++){
   const beam=group(flow)
   const links=Array.from({length:5},()=>segment(beam,ink(c),i===0?.048:.033))
   const dot=egg(beam,ink(c),[0,0,0],[.125,.125,.125],9)
   rays.push({i,sign,dot,links,target})
  }
 }
 const tract=[[10.16,.01,.15],[10.19,.42,-1.14],[9.92,.72,-2.99],...axon.slice(1).map(([x,y,z])=>[x,y,z+1.66])]
 trail(neural,tract,'#c33a93',.182,5,1.15)
 let radius=-1
 function update(o,t,seconds,ui,active){
  const R=o.diameter/2,N=o.near,m=ui.mode
  if(R!==radius){gPair.forEach(g=>g.redraw(R));radius=R}
  opening.scale.set(.025,R,R)
  if(!opening.userData.faded){
   const open=ui.section&&ui.visibility!=='solo'&&!ui.explode
   opening.material.opacity=open?.055:1
   if(opening.material.transparent!==open){
    opening.material.transparent=open;opening.material.depthWrite=!open;opening.material.needsUpdate=true
   }
  }
  lip.scale.setScalar(R)
  const h=1.76+.476*N,w=4.57-.28*N
  crystal.scale.set(h,w,w);nucleus.scale.set(h*.674,w*.74,w*.74);line.scale.setScalar(w/4.55)
  loops.forEach(r=>r.scale.set(1,1-.052*N,1-.052*N))
  for(const {ridge,f,b} of bundles){
   ridge.position.set(...axial(-7.85,6.41-.37*N,b))
   const from=V(...axial(-7.84,5.78-.37*N,b)),to=V(...axial(-7.1,w-.02,b+.018))
   f.position.copy(from).lerp(to,.5)
   const d=to.sub(from)
   f.scale.y=d.length()/f.geometry.parameters.height
   f.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
  }
  flow.visible=ui.section&&![1,5].includes(m)
  inverted.visible=m===3
  neural.visible=ui.section&&(m===5||m<0||m===4)
  for(const body of gel)if(!body.userData.faded)body.material.opacity=ui.section?.064:.16
  if(!crystal.userData.faded){
   crystal.material.opacity=ui.section?.42:.64
   nucleus.material.opacity=ui.section?.22:.46
  }
  if(!active)return
  kit.animate(seconds*.28)
  const correction=o.correct
  artwork.visible=m!==6
  lensOutline.forEach(n=>n.visible=correction)
  for(const {i,sign,dot,links,target} of rays){
   const r=m===6?sign*R*(.52+i*.25):R*.64*i
   const origin=sign*3.45
   const end=m===6?0:-sign*2.04
   target.visible=dot.visible=m!==3||t>.355||sign===1
   dot.parent.visible=target.visible
   const exit=r-(m===6?0:sign*.18)
   const yR=exit+(end-exit)*(10.15+7.05)/(o.focus+7.05)
   const xR=m===6?10.15:Math.sqrt(10.36**2-yR*yR)
   const atCornea=m===6?r*1.28:1.22*r+sign*(.33+.27*N)
   const start=m===6?atCornea*(correction?.78:1):origin
   const pts=[[-16.8,start,.09],[-14.63,m===6?start:start+(atCornea-start)*.48,.09],[-12.75+2.6*(atCornea/limbus)**2,atCornea,.09],[-9.53,m===6?r*1.08:r+sign*.16,.09],[-7.05,exit,.09],[xR,yR,.09]]
   const phase=((seconds*.55+(i+1)/3)%1)*5
   links.forEach((put,j)=>put(pts[j],pts[j+1]))
   const j=Math.floor(phase)
   dot.position.fromArray(pts[j]).lerp(V(...pts[j+1]),phase-j)
   target.position.set(10.14,end,.12)
   target.scale.y=.21+.12*o.delta
  }
 }
 return {...kit,defaults:[-.48,.155],span:46,update}
}

import * as T from 'three'
import {redDot,nameplate} from './badge.js'
import {V,pi,TAU,mat,plain,mesh,grp,box,cyl,ring,disc,plane,bevel,path,chrome,ink,dark,edge,rubber,steel,brass,silver,red,white,texture,textured,text,mark,ribs,screw,leather,windowMat,stripe} from './geometry.js'
import {extension,pupil,filmZ,flange,framePitch} from './physics.js'
const X=9,Y=-6
const materialFace=mat(0x242428,.52,.37)
function shell(parent,material,x,y,width,height,depth,radius){
 const shape=new T.Shape(),l=-width/2,r=width/2,t=-depth/2,b=depth/2
 shape.moveTo(l+radius,t)
 shape.lineTo(r-radius,t);shape.quadraticCurveTo(r,t,r,t+radius)
 shape.lineTo(r,b-radius);shape.quadraticCurveTo(r,b,r-radius,b)
 shape.lineTo(l+radius,b);shape.quadraticCurveTo(l,b,l,b-radius)
 shape.lineTo(l,t+radius);shape.quadraticCurveTo(l,t,l+radius,t)
 const geo=new T.ExtrudeGeometry(shape,{depth:height-.64,bevelEnabled:true,bevelThickness:.32,bevelSize:.3,bevelSegments:3,curveSegments:12})
 const o=mesh(parent,geo,material,x,y-height/2+.32,0);o.rotation.x=-pi/2
}
function body(p){
 const front=grp(p)
 const skin=leather()
 // The leather front panel and its backing have a real through-hole at the mount.
 const rect=new T.Shape()
 rect.moveTo(-54,-34);rect.lineTo(54,-34);rect.lineTo(54,14);rect.lineTo(-54,14);rect.closePath()
 const hole=new T.Path();hole.absarc(X,Y,18.8,0,TAU,true);rect.holes.push(hole)
 const frontGeo=new T.ExtrudeGeometry(rect,{depth:2.8,bevelEnabled:false,curveSegments:48})
 mesh(front,frontGeo,dark,0,0,13.6)
 const skinGeo=new T.ShapeGeometry(rect,48)
 const pos=skinGeo.attributes.position,uv=skinGeo.attributes.uv
 for(let j=0;j<pos.count;j++)uv.setXY(j,(pos.getX(j)+54)/108,(pos.getY(j)+34)/48)
 mesh(front,skinGeo,skin,0,0,16.45)
 for(const sign of [-1,1]){
  const geo=new T.CylinderGeometry(15,15,48,50,1,true,sign===1?0:pi,pi)
  geo.scale(1,1,1.097)
  const uv=geo.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*.39)
  mesh(p,geo,skin,54*sign,-10,0)
  box(p,dark,sign*63.7,-10,0,8,48,15,3.9)
  const lug=grp(p,sign*69,9.5,0)
  box(lug,edge,0,0,0,4.2,8,8,1.6)
  ring(lug,chrome,1.5*sign,0,0,3.8,1.93,4.3)
  box(lug,chrome,0,0,0,1.8,7.4,4,.9)
 }
 box(p,dark,0,-10,-14.4,109.7,48,3.9,.8)
 box(p,skin,0,-10,-16.45,107.8,46,.12)
 shell(p,ink,0,-36.55,137.3,5.4,32.45,14.8)
 shell(p,edge,0,-34.32,136.4,.78,32.15,14.8)
 shell(p,materialFace,0,17,137.4,6.25,32.3,14.9)
 box(p,materialFace,-38.5,25.9,0,61,12.6,32.8,2.2)
 box(p,materialFace,25.3,28.48,0,69,17.8,32.8,1.2)
 const slope=box(p,ink,62,25,0,11.3,13,30,1.6);slope.rotation.z=-.49
 shell(p,ink,0,20,136,1.02,32,12)
 // Top plate fittings and ISO reminder dial on the back.
 box(p,rubber,5,37.6,0,20,1.4,19,.5)
 box(p,chrome,5,38.3,0,18.8,.65,17,.25)
 for(const i of [-1,1]){
  box(p,chrome,5+i*8.6,39,0,1.7,1.7,17,.5)
  box(p,chrome,5+i*7.75,39.9,0,3.2,.6,17,.2)
 }
 cyl(p,rubber,5,38.7,0,2.15,.35,'y');cyl(p,silver,5,38.95,0,1.4,.3,'y')
 bevel(p,rubber,X,-6,-17.9,13.1,.7).rotation.y=pi
 ring(p,edge,X,-6,-18.4,12,9,1.25)
 const iso=disc(p,textured(texture(400,400,(g,w,h)=>{
  g.fillStyle='#202127';g.fillRect(0,0,w,h)
  text(g,'ISO',200,163,36);text(g,'100',200,228,53,'#ffbd45')
  g.translate(200,200)
  for(const s of ['6','12','25','50','100','200','400','800','1600','3200','6400']){
   text(g,s,0,-145,20);g.rotate(TAU/11)
  }
 }),true),X,-6,-19.1,11.5);iso.rotation.y=pi
 plane(p,textured(texture(1035,444,nameplate),true),-40,26.25,16.54,19,8.15)
 cyl(p,edge,1,28.6,16.4,5.33,.5)
 disc(p,textured(texture(552,552,redDot),true),1,28.6,16.75,5.05).userData.emblem=true
 bevel(p,dark,-33,-16.3,17.1,9.1,2.6)
 bevel(p,edge,-33,-16.3,18.65,6.9,.85)
 box(p,rubber,-33,-16.3,19.15,10.6,.93,.4,.16).rotation.z=pi*.258
 bevel(p,ink,41.5,-6,17.7,4.65,2.8)
 const selector=grp(p,41.5,-6,18.5);selector.rotation.z=-.32
 box(selector,ink,0,7.6,0,6.9,18,2.2,1)
 box(selector,edge,0,12.7,1.22,4,6.9,.56,.24)
 cyl(selector,dark,0,0,1.7,3.65,.64)
 bevel(p,ink,-36,12.5,17.1,2.9,1.8)
 box(p,edge,-36,15.4,17.45,4.1,7.5,1.34,.85)
 cyl(p,steel,-36,17.4,18.25,1.67,.47)
 screw(p,-36,12.5,18.2,1.97)
 mark(p,-29.5,15.25,16.63,3,3,'R',.96)
 for(const i of [-1,1])cyl(p,chrome,i*40,-39.3,0,3.15,.18,'y')
 // Door hinge, back lip and tripod socket.
 box(p,edge,0,13.1,-16.47,97,1.55,1.1,.49)
 for(let i=-3;i<=3;i++)cyl(p,ink,i*11,13,-16.4,1.1,10.8,'x',16)
 cyl(p,chrome,-46,-39.12,0,4.7,.56,'y')
 cyl(p,rubber,-46,-39.47,0,3,.23,'y')
}
// Local z=0 is the flange. The reference scale is fixed, the knurled ring
// rotates in place, and only the optical cell and diaphragm translate.
const focusTurn=.2215
export function lensBarrel(group,irisGroup,focusGroup){
 const seat=grp(focusGroup,X,Y,flange),foc=grp(seat)
 const lens=grp(group,X,Y,flange),ir=grp(irisGroup,X,Y,flange)
 ring(seat,ink,0,0,1.25,25,17.2,2.5)
 ring(seat,chrome,0,0,2.78,24.4,17.4,.57)
 ring(seat,ink,0,0,5.1,24.65,17.15,4.1)
 ring(seat,edge,0,0,7.2,24.6,18.1,.32)
 // Stationary guide inside the rotating ring. The moving sleeve runs
 // inside its 21.90 mm radius bore, still engaged at 0.7 m (+3.85 mm).
 const guide=ring(seat,dark,0,0,12.74,22.55,21.90,11.6)
 ring(foc,dark,0,0,13,26,22.75,11.05)
 ribs(foc,edge,26.12,15,6.65,165,.44,.64)
 ring(foc,edge,0,0,18.37,26.4,22.75,.5)
 ring(foc,edge,0,0,11.54,26.42,22.75,.34)
 const rear=ring(lens,ink,0,0,6.72,16.91,14.48,12.4)
 const sleeve=ring(lens,ink,0,0,15.74,21.7,14.48,6.32)
 ring(lens,ink,0,0,21.35,22.8,14.6,5.3)
 ring(lens,chrome,0,0,23.96,22.7,18,.35)
 // The aperture control turns around a continuous optical barrel.
 ring(lens,dark,0,0,27.92,15.96,14.6,8.4)
 ring(ir,dark,0,0,28,23.5,16.2,7.6)
 ribs(ir,edge,23.52,29.85,3.68,126,.6,.63)
 ring(lens,ink,0,0,33.1,22.38,14.6,2.68)
 ring(lens,edge,0,0,34.47,22.85,18,.5)
 ring(lens,ink,0,0,38.8,23.15,19.6,8.6)
 ring(lens,edge,0,0,43.15,23.1,19.5,.7)
 for(let k=0;k<6;k++)ring(lens,dark,0,0,41.3-1.06*k,19.65-k*.48,18.9-k*.51,1.08)
 function focus(q){
  lens.position.z=ir.position.z=flange+extension(q)
  foc.rotation.z=q*TAU*focusTurn
 }
 return {seat,foc,lens,ir,guide,rear,sleeve,focus}
}
function optics(group,irisGroup,focusGroup,mount){
 const base=grp(mount,X,Y,0)
 ring(base,dark,0,0,17.85,26.25,18.55,3.25)
 ring(base,chrome,0,0,19.68,25,18.9,1.64)
 for(let i=0;i<6;i++)screw(base,23.3*Math.cos(i*pi/3),23.3*Math.sin(i*pi/3),20.52,.98)
 bevel(mount,ink,-20.75,-6.4,17.5,5.14,3.5);bevel(mount,chrome,-20.75,-6.4,19.85,3.92,1.45)
 cyl(mount,red,-20.75,-6.4,20.84,1.76,.52)
 const {seat,lens,foc,ir,focus}=lensBarrel(group,irisGroup,focusGroup)
 const engraved=texture(1536,56,(g,w,h)=>{
  g.fillStyle='#222228';g.fillRect(0,0,w,h)
  g.translate(w/2,0)
  for(let j=-6;j<=6;j++){
   text(g,j===0?'◆':['','2','4','5.6','8','11','16'][Math.abs(j)],j*43,17,20,j===0?'#f74526':'#fff')
   g.fillRect(j*43,34,2,19)
  }
 })
 stripe(seat,engraved,24.74,5.2,3.49)
 // Inverse metres drive both the focus helicoid and its engraved scale.
 const dist=texture(2048,59,(g,w,h)=>{
  g.fillStyle='#171719';g.fillRect(0,0,w,h)
  for(const m of [Infinity,7,3.5,2,1.6,1.25,1.05,.9,.8,.7])
   text(g,m===Infinity?'∞':m,w/2-w*focusTurn/m,15,26)
  for(const ft of [Infinity,22,11,7,5,4,3.4,3,2.6,2.3])
   text(g,ft===Infinity?'∞':ft,w/2-w*focusTurn/(ft*.3048),44,23,'#ffae37')
 })
 stripe(foc,dist,26.04,9.5,3.75)
 const aperture=texture(1900,55,(g,w,h)=>{
  g.fillStyle='#17191b';g.fillRect(0,0,w,h)
  for(const [i,n] of [2,2.8,4,5.6,8,11,16].entries())text(g,n,w/2-i*87,30,31)
 })
 stripe(ir,aperture,23.54,26.1,3.48)
 const engrave=texture(768,768,(g,w,h)=>{
  g.translate(w/2,h/2);g.rotate(-1.29)
  for(const c of 'SUMMICRON-M   1:2/50   E39    LEICA   ·   MADE IN GERMANY   ·    '){
   text(g,c,0,-346,26,'#e7e7ea');g.rotate(TAU/67)
  }
  g.globalCompositeOperation='destination-over';g.fillStyle='#16161a';g.beginPath();g.arc(0,0,384,0,TAU);g.arc(0,0,308,0,TAU,true);g.fill()
 })
 disc(lens,textured(engrave,true),0,0,36.2,17.35)
 const blades=[]
 for(let j=0;j<10;j++){
  const blade=new T.BufferGeometry()
  blade.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3))
  blade.setIndex([0,1,2,2,3,0])
  const o=mesh(ir,blade,mat(j%2?0x252531:0x34323c,.48,.48,{side:T.DoubleSide}),0,0,24.8);o.frustumCulled=false
  blades.push(o)
 }
 // Six elements in four groups, illustrative optical surfaces.
 const glass=mat(0x41738a,.38,.19,{transparent:true,opacity:.20,depthWrite:false})
 for(const [z,r,d] of [[3.5,13.7,2.6],[11,14.3,2.5],[14.9,14,1.4],[28.6,14,1.45],[31.65,14.4,1.6],[35.36,14,2.37]]){
  const s=mesh(lens,new T.SphereGeometry(r,44,14),glass,0,0,z)
  s.scale.z=d/r
 }
 const coat=texture(640,640,(g,w,h)=>{
  const gd=g.createRadialGradient(320,320,20,320,320,321)
  for(const [s,c] of [[0,'#060c1308'],[.45,'#0e173034'],[.76,'#2e446b77'],[.91,'#506993ad'],[1,'#080918dd']])gd.addColorStop(s,c)
  g.fillStyle=gd;g.fillRect(0,0,w,h)
  for(const [x,y,r,c] of [[224,168,89,'#95caff88'],[246,195,33,'#61bbc477'],[400,420,61,'#b05ba544'],[367,386,21,'#ffb45daa']]){
   const grad=g.createRadialGradient(x,y,3,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,'transparent')
   g.fillStyle=grad;g.fillRect(0,0,w,h)
  }
 })
 disc(lens,new T.MeshBasicMaterial({map:coat,transparent:true,depthWrite:false}),0,0,37.84,13.88)
 return ({q,N})=>{
  focus(q)
  ir.rotation.z=Math.round(Math.log2(N/2)*2)*TAU*87/1900
  const r=pupil(N)/2
  for(let j=0;j<10;j++){
   const n=blades[j],pos=n.geometry.attributes.position
   const a=j*TAU/10,b=a+TAU/10
   for(const [k,theta,rho] of [[0,a,r],[1,b,r],[2,b+.19,18.15],[3,a+.19,18.15]])pos.setXYZ(k,rho*Math.sin(theta),rho*Math.cos(theta),0)
   pos.needsUpdate=true;n.geometry.computeVertexNormals()
  }
 }
}
function roof({finder,range,light,dial,release,advance,rewind}){
 box(finder,edge,45.75,26.6,16.5,23.5,17,.96,1.16)
 plane(finder,windowMat('#565574'),45.75,26.6,17.1,21.6,15.2)
 box(finder,dark,45.75,26.6,0,19.7,13,31,.8)
 ring(finder,rubber,45.75,26.6,-17.9,8.9,5.15,4.85)
 ring(finder,edge,45.75,26.6,-20.25,8,5.1,.78)
 const eye=disc(finder,windowMat('#335267'),45.75,26.6,-19.8,5.19);eye.rotation.y=pi
 box(range,edge,-23.5,26.75,16.49,10.6,7.6,.86,.6)
 plane(range,windowMat('#413c4c'),-23.5,26.7,16.96,9.7,6.7)
 const mirror=grp(range,-23.5,26.7,2.4)
 box(mirror,chrome,0,0,0,10,6,.65,.24)
 box(range,brass,11,25,-1.2,67.25,1.2,1.38,.3)
 for(const x of [-22.5,42])cyl(range,silver,x,25,-1.25,1.3,4,'y')
 box(range,steel,9,20.45,-1.22,1.6,10,1.6)
 box(light,ink,19,28.3,16.57,18,13.7,1.15,.69)
 for(let i=-5;i<=5;i++)box(light,i%2?white:silver,19+1.4*i,28.4,17.33,1.33,10.8,.77,.3)
 // Top controls turn about their own axes.
 const wheel=grp(dial,-18.7,32,0);wheel.rotation.x=-pi/2
 cyl(wheel,ink,0,0,2.17,9.05,4.7);ribs(wheel,edge,9.13,2.35,4.05,70,.42)
 const marks=[1000,500,250,125,60,50,30,15,8,4,2,1,'B']
 disc(wheel,textured(texture(512,512,(g,w,h)=>{
  g.fillStyle='#222326';g.fillRect(0,0,w,h);g.translate(256,256)
  for(const s of marks){text(g,s,0,184,s===1000?28:32,s===50?'#fc3537':'#f6f4f2');g.rotate(TAU/marks.length)}
 }),true),0,0,4.65,8.92)
 cyl(wheel,steel,0,0,4.72,1.22,.44)
 box(dial,white,-18.7,32.28,-10.9,.5,.29,2.66)
 const hub=grp(advance,-43,32.53,2)
 cyl(hub,ink,0,0,0,8.26,1.5,'y')
 const arm=grp(hub)
 box(arm,ink,-6.6,.9,-6.6,8,1.81,18,1).rotation.y=pi*.29
 box(arm,edge,-16.4,.91,-10.3,12.8,2.06,5.6,1.1).rotation.y=-.28
 box(arm,rubber,-21,.95,-11.68,6.6,2.2,6.3,.91).rotation.y=-.28
 const button=grp(release,-43,34.6,2)
 cyl(button,dark,0,0,0,6.96,2.1,'y')
 cyl(button,chrome,0,1.58,0,4.2,1.43,'y');cyl(button,ink,0,2.32,0,1.22,.18,'y')
 const count=grp(advance,-57.8,32.56,5);count.rotation.x=-pi/2
 cyl(count,steel,0,0,0,5.2,.8);disc(count,plain(0xecdfc8),0,0,.51,4.5)
 const counter=grp(count)
 disc(counter,textured(texture(256,256,(g)=>{
  g.translate(128,128)
  for(let i=0;i<36;i++){
   if(i%4===0)text(g,i,0,-77,28,'#151515')
   g.fillStyle='#383838';g.fillRect(-1,-117,3,14);g.rotate(TAU/36)
  }
 }),true),0,0,.75,4.45)
 box(count,red,0,4.5,1,.34,1.28,.19)
 const rewindAxis=grp(rewind,63.3,32.55,.2);rewindAxis.rotation.z=-.514
 cyl(rewindAxis,edge,0,1,0,8.38,6.3,'y')
 const knob=grp(rewindAxis)
 cyl(knob,ink,0,4.2,0,8.25,1.22,'y');box(knob,dark,0,5.06,0,13.5,.77,3.45,.38)
 cyl(knob,chrome,5.4,5.46,0,1.5,.51,'y')
 return ({speed,q,stroke,push,feed},frame)=>{
  mirror.rotation.y=-pi/4+Math.atan(.06925*q)*.5
  arm.rotation.y=-stroke*1.98
  button.position.y=34.6-push*1.43
  wheel.rotation.z=pi+TAU*marks.indexOf(speed)/marks.length
  knob.rotation.y=-(frame-1+feed)*3.68
  counter.rotation.z=(frame-1+feed)*TAU/36
 }
}
function transport({cassette,film,spool,sprocket,curtain,meter,plate}){
 const bronze=mat(0xa06132,.23,.38),neg=mat(0x7e4326,.12,.46)
 cyl(cassette,ink,50.3,Y,2.6,11.7,44,'y')
 cyl(cassette,mat(0xf8a62a,.24),50.3,Y,2.6,11.8,34,'y')
 for(const i of [-1,1]){
  cyl(cassette,dark,50.3,Y+i*22,2.6,12.1,1.36,'y')
  cyl(cassette,edge,50.3,Y+i*23,2.6,5,4.4,'y')
 }
 box(cassette,ink,40.7,Y,-6.5,7.5,40,4,.79)
 for(const s of [-1,1]){
  const n=mark(cassette,50.3,Y,2.6+11.92*s,13,5.5,'100',.92,'#252327');if(s===-1)n.rotation.y=pi
 }
 const roller=grp(spool,-47,Y,.2)
 cyl(roller,edge,0,0,0,7.64,40,'y')
 cyl(roller,neg,0,0,0,7.68,35,'y')
 for(let j=0;j<4;j++){
  const rib=grp(roller);rib.rotation.y=pi*j/2
  box(rib,ink,0,0,7.6,3.9,40,.81,.3)
 }
 const teeth=grp(sprocket,-26,Y,-1.2)
 cyl(teeth,steel,0,0,0,4.23,42,'y')
 for(const s of [-1,1]){
  cyl(roller,dark,0,s*20,0,8.84,2,'y')
  cyl(teeth,brass,0,s*14.9,0,5.68,2.05,'y')
  for(let j=0;j<8;j++){
   const rib=grp(teeth);rib.rotation.y=j*pi/4
   box(rib,brass,0,s*14.9,5.98,1.84,1.55,1.5,.21)
  }
 }
 box(film,bronze,-3,Y,filmZ,88,27.7,.17)
 const tabs=[],number=[]
 for(const s of [-1,1]){
  box(film,neg,-3,Y+16.7*s,filmZ,88,1.6,.17)
  for(let i=0;i<20;i++)tabs.push(box(film,neg,0,Y+14.88*s,filmZ,1.94,2.12,.17))
 }
 for(let j=0;j<3;j++){
  const mark=box(film,mat(0xffbe5f,.3),0,Y,filmZ,1.1,25,.225)
  number.push(mark)
 }
 box(plate,ink,X,Y,-9.1,57,36,2.9,.98)
 for(const s of [-1,1])box(plate,steel,X,Y+s*12.54,-7.66,53,.65,.32,.1)
 for(let j=0;j<4;j++)box(plate,steel,X-12+8*j,Y,-10.66,4,23,.8,.32)
 const cloth=mat(0x23202b,.11,.79)
 const first=grp(curtain,X,Y,-3.85),second=grp(curtain,X,Y,-4.61)
 const firstWeb=box(first,cloth,0,0,0,36,24.2,.44)
 const lastWeb=box(second,mat(0x343035,.14,.7),0,0,0,36,24.2,.47)
 const spot=disc(first,mat(0xe0e0d9,.06,.74),0,0,.234,6)
 const leading=box(first,silver,0,0,0,.46,24.4,.58),trailing=box(second,brass,0,0,0,.45,24.4,.59)
 for(const s of [-1,1]){
  box(curtain,edge,X,Y+12.95*s,-4.38,43.6,1.65,4.9,.32)
  cyl(curtain,steel,X+20*s,Y,-4.08,1.98,28.6,'y')
 }
 const bright=box(film,plain(0xffc464),X,Y,filmZ+.14,36,24,.045)
 box(meter,edge,-4.5,5.9,3.5,5.31,5.31,5.2,.72)
 ring(meter,brass,-4.5,5.9,.92,2.6,1.71,1.68)
 disc(meter,plain(0x4c9fba),-4.5,5.9,-.04,1.78).rotation.y=pi
 const base=spot.geometry.getAttribute('position').array.slice()
 return ({feed,lead,trail},frame)=>{
  const amount=framePitch*(frame-1+feed)
  teeth.rotation.y=amount*TAU/framePitch
  roller.rotation.y=amount/7.68
  for(const [i,o] of tabs.entries()){
   const x=-47.375+(i%20)*4.75-(amount%4.75)
   o.position.x=x;o.visible=x>-47&&x<41.1
  }
  for(const [j,o] of number.entries()){
   o.position.x=X+19+(j-1)*38-amount%38
   o.visible=o.position.x>-46.9&&o.position.x<40.9
  }
  // From +Z the front curtain retracts towards +X, followed by the second.
  firstWeb.scale.x=Math.max(.0001,1-lead);firstWeb.position.x=lead*18
  lastWeb.scale.x=Math.max(.0001,trail);lastWeb.position.x=-18+trail*18
  firstWeb.visible=lead<1;lastWeb.visible=trail>0
  leading.position.x=-18+lead*36;trailing.position.x=-18+trail*36
  const pos=spot.geometry.attributes.position
  for(let i=0;i<pos.count;i++)pos.setX(i,Math.max(base[3*i],leading.position.x))
  pos.needsUpdate=true;spot.visible=lead<2/3
  bright.visible=lead>trail+.0001
  bright.position.x=X-18+18*(lead+trail);bright.scale.x=Math.max(.0001,lead-trail)
 }
}

// Reference anchor and separation in mm. Position changes never scale the parts.
const coords={
 case:[[-48,-4,16],[0,0,-76]],finder:[[46,26,16],[39,40,0]],
 range:[[-23.5,26.7,17],[-41,43,4]],light:[[19,28,17],[12,63,9]],
 mount:[[-21,-6,20.5],[0,0,42]],lens:[[11,-10,57],[0,0,137]],
 focus:[[31,2,35],[0,0,63]],iris:[[5,-24,48],[0,0,86]],
 dial:[[-18.7,36,0],[-40,25,0]],release:[[-43,36,2],[-65,46,0]],
 advance:[[-56,33,-7],[-75,17,0]],rewind:[[64,35,0],[76,29,0]],
 film:[[-8,-20.9,-7],[0,0,-23]],cassette:[[48,-10,12],[80,0,6]],
 sprocket:[[-26,9,-1],[-32,0,4]],spool:[[-47,-9,.2],[-72,0,5]],
 meter:[[-4.5,5.9,3.5],[-18,14,26]],curtain:[[26.3,3,-4],[0,0,8]],
 plate:[[9,-6,-9],[0,0,-48]]
}
export function create(scene){
 const roots={}
 const parts=Object.entries(coords).map(([id,[a,d]])=>{
  const root=roots[id]=grp(scene)
  return {id,root,anchor:V(...a),delta:V(...d),nodes:[]}
 })
 body(roots.case)
 const optic=optics(roots.lens,roots.iris,roots.focus,roots.mount)
 const top=roof(roots),move=transport(roots)
 const rays=grp(scene)
 const blue=plain(0x099eb5),gold=plain(0xe69725),hot=plain(0xe9582a)
 const bundles=[]
 function beam(nodes,col,category){
  const g=grp(rays),knots=nodes.map(p=>V(...p))
  for(let j=1;j<nodes.length;j++)path(g,col,nodes[j-1],nodes[j],.19)
  g.traverse(o=>{if(o.isMesh){
   o.material=o.material.clone();o.material.depthTest=false;o.material.depthWrite=false;o.renderOrder=7
  }})
  const dot=mesh(g,new T.SphereGeometry(.88,10,6),plain(0xff7332))
  dot.material.depthTest=false;dot.material.depthWrite=false;dot.renderOrder=8
  bundles.push({g,dot,knots,category})
 }
 beam([[45.75,26.65,51],[45.75,26.65,-31]],blue,'rf')
 beam([[-23.5,26.6,51],[-23.5,26.6,2.4],[45.75,26.6,2.4],[45.75,26.65,-31]],gold,'rf')
 beam([[9,-6,80],[9,-6,-3.2],[-4.5,5.9,.15]],gold,'meter')
 for(const sign of [-1,1])beam([[9,6,82],[9,-6+sign*6,42],[9,-11,-7.1]],hot,'expose')
 return {parts,update(s,frame,mode,p){
  optic(s);top(s,frame);move(s,frame)
  for(const {category,g,knots,dot} of bundles){
   g.visible=category===mode
   if(category==='rf'&&knots.length===4){
    const x=-23.5+48.6*.06925*s.q
    knots[0].x=x
    const entrance=g.children[0],d=knots[1].clone().sub(knots[0])
    entrance.position.lerpVectors(knots[0],knots[1],.5)
    entrance.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
    entrance.scale.y=d.length()/48.6
   }
   const f=(p%1)*(knots.length-1),i=Math.floor(f)
   dot.position.lerpVectors(knots[i],knots[i+1],f-i)
  }
 }}
}

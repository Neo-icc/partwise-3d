import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const pi=Math.PI,TAU=pi*2
export const V=(...a)=>new T.Vector3(...a)
export function mat(color,metalness=.55,roughness=.32,opts={}){
 return solid(new T.MeshStandardMaterial({color,metalness,roughness,...opts}))
}
function solid(m){
 Object.assign(m,{stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilRef:1,stencilZPass:T.ReplaceStencilOp})
 return m
}
export const ink=mat(0x222328,.6,.38),dark=mat(0x141518,.44,.29),chrome=mat(0xb7b8ba,.84,.2),edge=mat(0x393a40,.75,.26),rubber=mat(0x0e0e11,.04,.58),silver=mat(0xdad8d1,.6,.26),red=mat(0xee251b,.2),brass=mat(0xc9934c,.75),white=mat(0xeeeeed,.04),steel=mat(0x535158,.76)
export const plain=c=>solid(new T.MeshBasicMaterial({color:c}))
export function texture(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');fn(g,w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
export function textured(map,basic=false){
 return basic?solid(new T.MeshBasicMaterial({map,alphaTest:.25,side:T.DoubleSide})):mat(0xffffff,.14,.56,{map,side:T.DoubleSide,alphaTest:.25})
}
export function grp(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export function mesh(p,geo,m,x=0,y=0,z=0){
 const n=new T.Mesh(geo,m);p.add(n);n.position.set(x,y,z);return n
}
export function box(p,m,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
export function cyl(p,m,x,y,z,r,h,axis='z',n=64){
 const a=mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
 if(axis==='z')a.rotation.x=pi/2
 if(axis==='x')a.rotation.z=pi/2
 return a
}
export function ring(p,m,x,y,z,r,i,depth){
 const e=Math.min(depth*.2,.19,(r-i)*.27)
 const a=new T.LatheGeometry([[i,-depth/2],[r-e,-depth/2],[r,-depth/2+e],[r,depth/2-e],[r-e,depth/2],[i,depth/2],[i,-depth/2]].map(([x,y])=>new T.Vector2(x,y)),88)
 const n=mesh(p,a,m,x,y,z);n.rotation.x=pi/2;return n
}
export function disc(p,m,x,y,z,r){return mesh(p,new T.CircleGeometry(r,80),m,x,y,z)}
export function plane(p,m,x,y,z,w,h){return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)}
export function text(g,s,x,y,sz,color='#fafaf7',font='bold',family='Arial'){
 g.textAlign='center';g.textBaseline='middle';g.font=font+' '+sz+'px '+family;g.fillStyle=color;g.fillText(s,x,y)
}
export function mark(p,x,y,z,w,h,str,sz=.8,c='#fff'){
 return plane(p,textured(texture(512,Math.ceil(512*h/w),(g,W,H)=>text(g,str,W/2,H*.54,H*sz,c)),true),x,y,z,w,h)
}
export function ribs(p,m,r,z,h,count,w=.42,depth=.43){
 const geo=new T.BoxGeometry(w,depth,h)
 const o=new T.InstancedMesh(geo,m,count)
 for(let i=0;i<count;i++){
  const a=i*TAU/count
  const M=new T.Matrix4().makeRotationZ(-a);M.setPosition(r*Math.sin(a),r*Math.cos(a),z);o.setMatrixAt(i,M)
 }
 p.add(o);return o
}
export function stripe(p,map,r,z,h){
 const o=mesh(p,new T.CylinderGeometry(r,r,h,112,1,true),textured(map,true),0,0,z)
 o.rotation.x=pi/2
 return o
}
export function bevel(p,m,x,y,z,r,dep){
 const t=cyl(p,m,x,y,z,r,dep);ring(p,m,x,y,z+dep/2,r,r-.45,.28);return t
}
export function screw(p,x,y,z,r=1.1){
 cyl(p,chrome,x,y,z,r,.32,'z',24)
 box(p,dark,x,y,z+.19,1.5*r,.22,.09).rotation.z=.5
}
export function path(p,m,a,b,r=.27){
 const u=V(...a),v=V(...b),d=v.clone().sub(u),c=v.clone().lerp(u,.5)
 const o=cyl(p,m,c.x,c.y,c.z,r,d.length(),'y',10)
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
}
export function leather(){
 let seed=57
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 return textured(texture(1280,512,(g,w,h)=>{
  g.fillStyle='#141418';g.fillRect(0,0,w,h)
  for(let i=0;i<21500;i++){
   const x=rand()*w,y=rand()*h,r=2.3+rand()*4.1
   const grad=g.createLinearGradient(x,y-r,x,y+r)
   const k=54+(rand()*34|0)
   for(const [s,n] of [[0,k],[.36,k*.48],[1,12]])grad.addColorStop(s,'rgb('+n+','+n+','+(n+2)+')')
   g.fillStyle=grad;g.beginPath();g.ellipse(x,y,r*1.38,r*.81,rand()*2-.7,0,TAU);g.fill()
  }
 }))
}
export function windowMat(hue){
 return textured(texture(420,300,(g,w,h)=>{
  const grd=g.createLinearGradient(0,0,w*.48,h)
  ;['#1b2127','#202734',hue,'#21232d','#0c1928','#6495aa'].forEach((c,i)=>grd.addColorStop([0,.16,.37,.63,.81,1][i],c))
  g.fillStyle=grd;g.fillRect(0,0,w,h)
  for(let n=0;n<4;n++){
   g.strokeStyle=['#b6d8ff40','#020310aa','#9dc6ed27','#0607138f'][n];g.lineWidth=6
   g.strokeRect(14+18*n,14+14*n,w-28-36*n,h-28-28*n)
  }
  g.fillStyle='#020717ed';g.beginPath();g.roundRect(149,96,122,108,17);g.fill()
  g.fillStyle='#72bdc477';g.fillRect(10,274,401,14)
 }),true)
}

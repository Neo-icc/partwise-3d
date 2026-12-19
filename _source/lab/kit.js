import * as T from 'three'
import {tau} from './physics.js'
export {T,tau}
export const V=(...q)=>new T.Vector3(...q)
export const mat=(color,metalness=.19,roughness=.42,opacity=1)=>new T.MeshStandardMaterial({color,metalness,roughness,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})
export const ink=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})
const materials=new Map()
export function place(parent,obj,pos=[0,0,0]){parent.add(obj);obj.position.set(...pos);return obj}
export const group=(p,...pos)=>place(p,new T.Group(),pos.length?pos:undefined)
export function mesh(parent,geom,c,pos){
 if(!c?.isMaterial){if(!materials.has(c))materials.set(c,mat(c));c=materials.get(c)}
 return place(parent,new T.Mesh(geom,c),pos)
}
export const box=(p,c,pos,size)=>mesh(p,new T.BoxGeometry(...size),c,pos)
export function egg(p,c,pos,size,n=16){
 const a=mesh(p,new T.SphereGeometry(1,n,Math.max(6,n*.65|0)),c,pos)
 a.scale.set(...size);return a
}
export function cyl(p,c,pos,r,h,top=r,n=26){return mesh(p,new T.CylinderGeometry(top,r,h,n),c,pos)}
export function rod(p,c,a,b,r,tip=r,n=10){
 const d=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(d,.5)
 const o=cyl(p,c,mid.toArray(),r,d.length(),tip,n);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
}
export function tube(p,c,pts,r,n=24,sides=6){
 const curve=new T.CatmullRomCurve3(pts.map(q=>V(...q)))
 return mesh(p,new T.TubeGeometry(curve,n,r,sides,false),c)
}
export function hoop(p,c,pos,r,t,axis='y'){
 const o=mesh(p,new T.TorusGeometry(r,t,8,40),c,pos)
 if(axis==='y')o.rotation.x=Math.PI/2
 if(axis==='x')o.rotation.y=Math.PI/2
 return o
}
export function surface(p,c,U,W,fn){
 const pts=[],indices=[]
 for(let i=0;i<=U;i++)for(let j=0;j<=W;j++){
  pts.push(...fn(i/U,j/W,i,j))
  const a=i*(W+1)+j,b=a+W+1
  if(i<U&&j<W)indices.push(a,b,b+1,a,b+1,a+1)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.setIndex(indices);geom.computeVertexNormals()
 return mesh(p,geom,c)
}
export function shell(p,c,rows,axis='y',start=0,arc=tau,n=44){
 // coordinate, radius, offset in the vertical/longitudinal section, lateral radius
 const body=surface(p,c,rows.length-1,n,(u,v,i)=>{
  const [a,r,h=0,s=r]=rows[i],phi=start+arc*v
  return axis==='x'?[a,h+r*Math.cos(phi),s*Math.sin(phi)]:[r*Math.cos(phi),a,h+s*Math.sin(phi)]
 })
 if(axis==='x'){
  const g=body.geometry
  for(let i=0;i<g.index.count;i+=3){
   const a=g.index.array[i]
   g.index.array[i]=g.index.array[i+1];g.index.array[i+1]=a
  }
  g.computeVertexNormals()
 }
 return body
}
export function model(scene){
 const assembly=group(scene),effects=group(scene),parts=[],ids={},paths=[]
 function part(id,pos,delta){
  const root=group(assembly),body=group(root)
  const entry={id,root,body,delta:V(...delta),pin:group(body,...pos),nodes:[]}
  parts.push(entry);ids[id]=entry;return body
 }
 function pin(id,p,pos){const marker=ids[id].pin;p.add(marker);marker.position.set(...pos)}
 function trail(p,pts,color,w,dots=5,speed=1,n=30){
  const track=tube(p,ink(color,.33),pts,w*.33,n,5)
  const curve=track.geometry.parameters.path
  const bulbs=Array.from({length:dots},()=>egg(p,ink(color),[0,0,0],[w,w,w],7))
  const path=(t)=>{for(let i=0;i<dots;i++)curve.getPointAt(((i/dots+speed*t)%1+1)%1,bulbs[i].position)}
  paths.push(path)
  return track
 }
 return {assembly,effects,parts,ids,part,pin,trail,animate:t=>paths.forEach(f=>f(t))}
}

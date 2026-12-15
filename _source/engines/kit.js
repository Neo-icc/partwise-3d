import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const tau=2*Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),v=a=>V(...a)
export const C={steel:0xa4b0bc,silver:0xd4dde5,lip:0xf1f5f8,iron:0x535f6a,dark:0x253444,black:0x151e26,blue:0x18549b,teal:0x047d91,copper:0xc45d27,gold:0xefaa53,red:0xdb4029,orange:0xff691a,rubber:0x263039,ice:0x45c6eb,hot:0xea5c24}
const materials=new Map()
export function paint(c,metal=.57,rough=.32){
 if(c?.isMaterial)return c
 const key=[c,metal,rough].join()
 if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough,side:T.DoubleSide}))
 return materials.get(key)
}
export function group(p,x=0,y=0,z=0){
 const a=new T.Group();a.position.set(x,y,z);p.add(a);return a
}
export function obj(p,g,c,x=0,y=0,z=0){
 const a=new T.Mesh(g,paint(c));a.position.set(x,y,z);p.add(a);return a
}
function align(a,axis){
 if(axis==='x')a.rotation.z=-Math.PI/2
 if(axis==='z')a.rotation.x=Math.PI/2
 return a
}
export function cyl(p,c,r,h,x,y,z,axis='x',n=32,r2=r){
 return align(obj(p,new T.CylinderGeometry(r2,r,h,n),c,x,y,z),axis)
}
export function box(p,c,w,h,d,x,y,z,r=0){
 return obj(p,r>0?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z)
}
export function between(p,c,r,from,to,n=12){
 const a=v(from),b=v(to),mid=a.clone().lerp(b,.5)
 const m=cyl(p,c,r,a.distanceTo(b),...mid.toArray(),'y',n)
 m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());return m
}
export const curve=pts=>new T.CatmullRomCurve3(pts.map(v))
export function pipe(p,c,r,pts,n=24,k=10){
 return obj(p,new T.TubeGeometry(curve(pts),n,r,k,false),c)
}
// Rotate a closed axial profile, capping the exposed cut faces of partial sectors.
export function lathe(p,c,points,x,y,z,axis='x',start=0,arc=tau,n=44){
 const g=align(group(p,x,y,z),axis)
 const a=points.map(([r,t])=>new T.Vector2(r,t))
 obj(g,new T.LatheGeometry([...a,a[0]],n,start,arc),c)
 if(arc<tau-1e-5){
  const geo=new T.ShapeGeometry(new T.Shape(a))
  for(const angle of [start,start+arc])obj(g,geo,c).rotation.y=angle-Math.PI/2
 }
 return g
}
export function ring(p,c,outer,inner,len,x,y,z,axis='x',start=0,arc=tau,n=44){
 return lathe(p,c,[[inner,-len/2],[outer,-len/2],[outer,len/2],[inner,len/2]],x,y,z,axis,start,arc,n)
}
export function torus(p,c,r,t,x,y,z,axis='x',steps=44){
 const a=obj(p,new T.TorusGeometry(r,t,7,steps),c,x,y,z)
 if(axis==='x')a.rotation.y=Math.PI/2
 if(axis==='y')a.rotation.x=Math.PI/2
 return a
}
export function wheel(p,n,x,y,z,fn,offset=0){
 for(let i=0;i<n;i++){
  const a=group(p,x,y,z);a.rotation.x=i*tau/n+offset;fn(a,i)
 }
}
export function bolts(p,n,x,y,z,r,size=.37){
 wheel(p,n,x,y,z,a=>{
  cyl(a,C.iron,size*1.32,size*.23,0,r,0,'x',12)
  cyl(a,C.silver,size,size*.9,-size*.47,r,0,'x',6)
  cyl(a,C.dark,size*.48,size*.07,-size*.94,r,0,'x',6)
 })
}
export function cut(a,kind='skin'){a.userData.layer=kind;return a}
export function kit(scene){
 const parts=[],flows=[]
 function part(id,delta,anchor){
  const root=group(scene)
  const pt={id,root,delta:v(delta),anchor:v(anchor),nodes:[]}
  parts.push(pt);root.userData.id=id
  return root
 }
 function path(owners,c,r,pts,number=8,period=2.5,phase=0,show=()=>true){
  const track=curve(pts),geo=new T.SphereGeometry(r,8,5),mat=new T.MeshBasicMaterial({color:c})
  const dots=new T.InstancedMesh(geo,mat,number)
  dots.frustumCulled=false
  const dir=V(0,1,0),dummy=new T.Object3D()
  dots.userData.eff=true
  scene.add(dots)
  flows.push({owners,dots,step(t,rev,angle){
   dots.visible=show(angle)
   if(!dots.visible)return
   for(let j=0;j<number;j++){
    const u=((j/number+t/period+phase)%1+1)%1
    const f=rev?1-u:u
    track.getPointAt(f,dummy.position)
    dummy.quaternion.setFromUnitVectors(dir,track.getTangentAt(f))
    dummy.scale.set(1,1.85,1)
    dummy.updateMatrix();dots.setMatrixAt(j,dummy.matrix)
   }
   dots.instanceMatrix.needsUpdate=true
  }})
 }
 return {parts,part,path,flows}
}

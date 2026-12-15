import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { TAU } from './dimensions.js'

export const vec = a => new T.Vector3(...a)
export const add = (p,x=0,y=0,z=0) => [p[0]+x,p[1]+y,p[2]+z]
export const lerp = (a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export const radial = ([x,y,z],r,angle,dz=0) => [x+r*Math.cos(angle),y+r*Math.sin(angle),z+dz]
export function group(parent, name) {
  const g=new T.Group()
  if(name) g.name=name
  if(parent) parent.add(g)
  return g
}
export function finishPivot(g, pivot) {
  const obj=group(null, g.name)
  obj.position.copy(vec(pivot))
  g.position.sub(obj.position)
  if(g.parent) g.parent.add(obj)
  obj.add(g)
  return obj
}
export function material(color,metalness=0.1,roughness=0.45,options={}) {
  return new T.MeshStandardMaterial({color,metalness,roughness,...options})
}
export const m={
  red: new T.MeshPhysicalMaterial({color:0xf72812,roughness:.27,metalness:.17,clearcoat:.81,clearcoatRoughness:.185}),
  darkRed:material(0xad190d,.36,.27),
  lightRed:material(0xff5b30,.24,.22),
  rubber:material(0x161719,.04,.72),
  tape:material(0x202123,.07,.71),
  leather:material(0x17191c,.03,.55),
  black:material(0x111317,.36,.36),
  carbon:material(0x222429,.44,.35),
  satin:material(0x303237,.49,.34),
  dark:material(0x090b0d,.21,.42),
  alloy:material(0x494b51,.72,.29),
  gun:material(0x666970,.8,.29),
  steel:material(0xaaadb1,.8,.27),
  silver:material(0xd6d8db,.81,.24),
  bright:material(0xeeeeee,.67,.23),
  white:material(0xfffaf3,.16,.34),
  tan:material(0xbb885b,.04,.62),
  brass:material(0xd1a269,.69,.3)
}
export function mesh(g, geo, mat, position) {
  const o=new T.Mesh(geo,mat)
  o.userData.detail=g.userData.detail||"body"
  if(position) o.position.set(...position)
  g.add(o)
  return o
}
const Y=new T.Vector3(0,1,0)
export function rod(g,a,b,r,mat,r2=r,n=18) {
  const v=vec(b).sub(vec(a))
  const obj=mesh(g,new T.CylinderGeometry(r2,r,v.length(),n),mat,lerp(a,b,.5))
  obj.quaternion.setFromUnitVectors(Y,v.normalize())
  return obj
}
export const disc = (g,p,r,h,mat,n=48) => rod(g,add(p,0,0,-h/2),add(p,0,0,h/2),r,mat,r,n)
export function bulb(g,p,r,mat,segments=24) {
  const o=mesh(g,new T.SphereGeometry(1,segments,Math.ceil(segments*.65)),mat,p)
  o.scale.set(...r)
  return o
}
export function box(g,p,dims,mat,round=0,angle=0) {
  const geo=round?new RoundedBoxGeometry(...dims,2,round):new T.BoxGeometry(...dims)
  const o=mesh(g,geo,mat,p)
  o.rotation.z=angle
  return o
}
export function ring(g,p,r,t,mat,segments=72,side=8) {
  return mesh(g,new T.TorusGeometry(r,t,side,segments),mat,p)
}
export function curve(g,points,r,mat,segments=40,sides=10) {
  const path=new T.CatmullRomCurve3(points.map(vec))
  return mesh(g,new T.TubeGeometry(path,segments,r,sides,false),mat)
}
export function bolt(g,p,r,side=1,mat=m.steel){
  disc(g,p,r,r*.45,mat,16)
  disc(g,add(p,0,0,r*.24*side),r*.53,r*.055,m.dark,6)
}
export function surface(g,mat,nu,nv,sample,flip=false) {
  const pos=[], uv=[], idx=[]
  for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
    const u=i/nu,v=j/nv
    pos.push(...sample(u,v,i,j))
    uv.push(u,v)
    if(i<nu && j<nv){
      const a=i+j*(nu+1),b=a+1,c=a+nu+1,d=c+1
      if(flip) idx.push(a,c,b,c,d,b)
      else idx.push(a,b,c,c,b,d)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  // Weld the normals across the seam of closed sections.
  const norm=geo.getAttribute('normal'),xyz=geo.getAttribute('position')
  const v=new T.Vector3(),w=new T.Vector3()
  for(let j=0;j<=nv;j++){
    const a=j*(nu+1),b=a+nu
    if (v.fromBufferAttribute(xyz,a).distanceToSquared(w.fromBufferAttribute(xyz,b))>1e-7) continue
    v.fromBufferAttribute(norm,a).add(w.fromBufferAttribute(norm,b)).normalize()
    norm.setXYZ(a,v.x,v.y,v.z)
    norm.setXYZ(b,v.x,v.y,v.z)
  }
  return mesh(g,geo,mat)
}
const pow=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e)
// Variable section tubes. Each station specifies its center and two radii.
export function loft(g,stations,mat,exponent=1,sides=32,hint=[0,0,1]) {
  const section=stations.map(([point,a,b=a],i)=>{
    const prev=stations[Math.max(i-1,0)][0],next=stations[Math.min(i+1,stations.length-1)][0]
    const tangent=vec(next).sub(vec(prev)).normalize()
    const u=vec(hint).cross(tangent).normalize()
    const v=tangent.clone().cross(u).normalize()
    return [vec(point),u.multiplyScalar(a),v.multiplyScalar(b)]
  })
  return surface(g,mat,sides,stations.length-1,(u,v,i,j)=>{
    const [p,x,y]=section[j]
    return p.clone().addScaledVector(x,pow(Math.cos(u*TAU),exponent)).addScaledVector(y,pow(Math.sin(u*TAU),exponent)).toArray()
  })
}
// A wheel section is listed from the inside on the drive side, around the tire,
// then back down the opposite face. Radius and offset refer to the hub axis.
export function lathe(g,p,profile,mat,segments=144) {
  return surface(g,mat,segments,profile.length-1,(u,v,i,j)=>radial(p,profile[j][0],u*TAU,profile[j][1]),true)
}
export function band(g,p,inner,outer,h,mat,n=96) {
  const bevel=Math.min((outer-inner)*.15,h*.2,.42)
  return lathe(g,p,[[inner+bevel,h/2],[outer-bevel,h/2],[outer,h/2-bevel],
    [outer,-h/2+bevel],[outer-bevel,-h/2],[inner+bevel,-h/2],
    [inner,-h/2+bevel],[inner,h/2-bevel],[inner+bevel,h/2]],mat,n)
}
export function plate(g,points,z,h,mat,bevel=.5) {
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:h-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,bevelEnabled:bevel>0})
  return mesh(g,geo,mat,[0,0,z-h/2+bevel])
}
const labels=new Map()
export function ink(label,color='#fff',italic=true,weight=900,aspect=5) {
  if(typeof document==='undefined') return m.white
  const key=[label,color,italic,weight,aspect].join('|')
  if (labels.has(key)) return labels.get(key)
  const c=document.createElement('canvas')
  c.width=1024; c.height=Math.round(c.width/aspect)
  const ctx=c.getContext('2d')
  ctx.fillStyle=color
  ctx.font=''+weight+' 180px "Inter Variable", Arial, sans-serif'
  const size=ctx.measureText(label)
  const h=size.actualBoundingBoxAscent+size.actualBoundingBoxDescent
  ctx.scale((c.width-6)/(size.width+(italic?h*.23:0)),(c.height-5)/h)
  ctx.translate(1, size.actualBoundingBoxAscent+1.5)
  if(italic) ctx.transform(1,0,-.23,1,0,0)
  ctx.fillText(label,0,0)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const mat=new T.MeshStandardMaterial({color:0xffffff,map,transparent:true,alphaTest:.15,roughness:.47,depthWrite:false,side:T.DoubleSide})
  labels.set(key,mat)
  return mat
}
export function decal(g,mat,position,width,height,angle=0,side=1){
  const o=mesh(g,new T.PlaneGeometry(width,height),mat,position)
  o.rotation.order='ZXY'
  o.rotation.z=angle
  o.rotation.y=side===1?0:Math.PI
  return o
}
// Batch rigid meshes by finish. Preserve articulated children and individual part IDs.
export function batch(g) {
  const batches=new Map()
  for(const o of [...g.children]) {
    if(!o.isMesh || o.isInstancedMesh) continue
    const key=o.userData.detail+"-"+o.material.id
    if(!batches.has(key)) batches.set(key,[])
    batches.get(key).push(o)
  }
  for(const items of batches.values()) {
    const mat=items[0].material
    if(items.length<2) continue
    const pieces=items.map(o=>{
      o.updateMatrix()
      const geo=o.geometry
      geo.applyMatrix4(o.matrix)
      if(!geo.index) geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
      g.remove(o)
      return geo
    })
    const merged=mergeGeometries(pieces)
    if(!merged) throw Error('Incompatible geometry')
    mesh(g,merged,mat).userData.detail=items[0].userData.detail
    for(const p of pieces) p.dispose()
  }
  return g
}

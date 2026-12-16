import './joints.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {sample,period,starts,shift,atPoint} from '../src/cycle.js'
import {paths} from '../src/routes.js'
import {parts} from '../src/content.js'
const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,`${a} vs ${b}`)
const moments=[.14,.35,.425,.56,.765]
for (const [i,t] of moments.entries()){
 const s=sample(t)
 assert(s.phase===i)
 assert(s.va===(i<2?1:0));assert(s.vs===(i===3?1:0))
}
let prev=sample(0)
for(let j=1;j<=8000;j++){
 const s=sample(j*.001)
 assert(s.va*s.vs===0)
 assert(s.volume>=49.999&&s.volume<=120.001)
 near(s.volume,50+70*(s.filling-s.ejection))
 for(const k of ['filling','ejection','returnFlow'])assert(s[k]>=prev[k]-1e-6)
 if([2,4].includes(s.phase))near(s.volume,s.phase===2?120:50)
 assert(Math.abs(prev.ventricular-s.ventricular)<.011)
 assert(Math.abs(prev.atrial-s.atrial)<.011)
 prev=s
}
for(const [i,t] of starts.entries())assert(sample(t).phase===i%5)
near(period*75,60);near(prev.t,0)
for(const row of parts)for(const point of row.slice(4,6)){
 assert(shift(...point).every(Number.isFinite))
 for(const t of moments)assert(atPoint(point,sample(t)).every(Number.isFinite))
}
for(const en of paths){
 assert(en.ids.every(i=>parts[i]))
 if(en.ids.includes(14))assert.equal(en.oxygen,'gain')
 else if(en.ids.includes(15))assert.equal(en.oxygen,'lose')
 else assert([0,1].includes(en.oxygen))
 if(en.ids.some(i=>[9,11].includes(i)))assert(en.gate==='va'&&en.clock==='filling')
 if(en.ids.some(i=>[10,12].includes(i)))assert(en.gate==='vs'&&en.clock==='ejection')
}
console.log('Cycle, volumes, four valves, oxygen states and flow timing passed.')
// Check the animated centrelines against both halves of the actual tissue
// mesh. Valve leaflets and the artificial cut face are not tissue walls.
const buf=readFileSync('src/heart.bin')
const cast=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)
let ptr=0
function next(Type,n){const a=new Type(cast,ptr,n);ptr+=n*Type.BYTES_PER_ELEMENT;return a}
const halves=[]
for(let k=0;k<2;k++){
 const [n,f]=next(Uint32Array,2)
 const a=next(Int16Array,n*3)
 ptr+=4*n
 const idx=next(Uint16Array,f*3)
 ptr=(ptr+f+3)&~3
 halves.push({a,idx})
}
const ray=new T.Raycaster()
const collisions=[]
for(const t of [.01,.14,.30,.35,.39,.425,.46,.56,.63,.70,.72,.765]){
 const s=sample(t)
 const meshes=halves.map(({a,idx})=>{
   const g=new T.BufferGeometry(),b=new Float32Array(a.length)
   for(let i=0;i<a.length;i+=3)b.set(atPoint([a[i]/200,a[i+1]/200,a[i+2]/200],s),i)
   g.setAttribute('position',new T.BufferAttribute(b,3));g.setIndex(new T.BufferAttribute(idx,1))
   g.computeBoundingBox();return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
 })
 for(const en of paths.filter(en=>!en.outer&&(!en.gate||s[en.gate]>.07))){
   const route=new T.CatmullRomCurve3(en.coords.map(p=>new T.Vector3(...p)))
   const pts=route.getSpacedPoints(Math.ceil(route.getLength()/4)).map(p=>new T.Vector3(...atPoint(p.toArray(),s)))
   for(let i=1;i<pts.length;i++){
     const p=pts[i-1],v=pts[i].clone().sub(p)
     ray.far=v.length();ray.set(p,v.normalize())
     const hit=ray.intersectObjects(meshes,false)[0]
     if(hit)collisions.push([t,en.ids,hit.point.toArray().map(v=>v.toFixed(1))])
   }
 }
}
console.log('Wall crossings at sampled phases:',collisions.length,collisions.slice(0,12))
assert.equal(collisions.length,0)

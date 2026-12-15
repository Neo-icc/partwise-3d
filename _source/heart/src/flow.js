import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {atPoint,shift,smooth} from './cycle.js'
import {V,hose} from './heart.js'
import {paths} from './routes.js'
const cat=a=>new T.CatmullRomCurve3(a.map(V))
const blue=new T.Color('#2462dc'),scarlet=new T.Color('#fc2e41'),wine=new T.Color('#700e29')
const flowColor=(v,trueRed)=>new T.Color().lerpColors(trueRed?wine:blue,scarlet,smooth(.08,.92,v))
const material=color=>new T.MeshStandardMaterial({color,roughness:.58,metalness:0})
// The schematic circuit follows each moving vessel at the join, with the
// displacement falling off to zero before reaching an exchange bed.
function junction(path){
  const id=path.ids[0]
  if(id>=14)return null
  const start=id===6||id===8
  const delta=shift(...path.coords.at(start?0:-1))
  return f=>{
    const a=start?smooth(.63,0,f):smooth(.37,1,f)
    return delta.map(d=>a*d)
  }
}
export function createFlow(scene,add){
  const tubes=[],tissueParts=[]
  for(const sign of [-1,1]){
    const lung=new T.SphereGeometry(1,32,24),p=lung.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      p.setXYZ(i,sign*(58+6*y+x*(28-6*y)),110+29*y+4*x*x+3*x,3+10*z)
    }
    lung.computeVertexNormals()
    const m=material(0xf5b9bb);m.side=T.DoubleSide
    tissueParts.push(add(14,lung,m,'circuit'))
  }
  const cells=[]
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const s=new T.SphereGeometry(9.3,14,10)
    s.scale(1,.85,.64);s.translate(-45+i*17.5+(j%2)*6,-126+j*17,1);cells.push(s)
  }
  tissueParts.push(add(15,mergeGeometries(cells),material(0xf2b095),'circuit'))
  const entries=paths.map(p=>{
    const route=cat(p.coords),offset=p.outer?junction(p):null
    if(p.outer){
      const g=hose(p.coords,p.r,p.r,48,8)
      if(offset){
        g.morphTargetsRelative=true
        g.morphAttributes.position=[0,3].map(d=>{
          const b=new Float32Array(g.attributes.position.count*3)
          for(let i=0;i<b.length/3;i++)b.set(offset(Math.floor(i/9)/48).slice(d,d+3),3*i)
          return new T.BufferAttribute(b,3)
        })
      }
      const m=material(0xffffff);m.vertexColors=true
      g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3))
      const tube=add(p.ids[0],g,m,'circuit')
      tubes.push({p,g,m,tube})
    }
    const track=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({depthWrite:false,transparent:true,opacity:.55}))
    const coords=Array.from({length:50},(_,i)=>route.getPointAt(i/49).toArray())
    track.geometry.setFromPoints(coords.map(V));track.renderOrder=7;track.frustumCulled=false
    scene.add(track)
    const ring=p.marker?[0,1,2].map(i=>{
      const r=[4.10,3.55,2.72][i]
      const m=new T.MeshBasicMaterial({color:i===0?0x272838:0xffffff,transparent:true,depthWrite:false,depthTest:false,toneMapped:false})
      const bead=new T.Mesh(new T.SphereGeometry(r,20,14),m)
      bead.visible=false;bead.renderOrder=14+i;scene.add(bead)
      return bead
    }):null
    return {...p,route,coordsCurve:coords,track,offset,ring}
  })
  const count=paths.reduce((n,p)=>n+p.n,0)
  const make=(geo,material,order)=>{
    const obj=new T.InstancedMesh(geo,material,count)
    obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.renderOrder=order;scene.add(obj);return obj
  }
  const dot=make(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({toneMapped:false}),11)
  const arrow=make(new T.ConeGeometry(.92,2.4,10),new T.MeshBasicMaterial({toneMapped:false}),12)
  const edge=make(new T.SphereGeometry(1.31,10,7),new T.MeshBasicMaterial({color:0xffffff,side:T.BackSide,toneMapped:false}),10)
  const matrix=new T.Matrix4(),rot=new T.Quaternion(),up=new T.Vector3(0,1,0),scale=new T.Vector3()
  let opt
  function configure(o){
    opt=o
    const {real,view,focus}=opt
    const loop=view==='loop'&&focus===null
    for(const {p,g,tube,m} of tubes){
      const a=g.attributes.color
      for(let i=0;i<a.count;i++){
        const t=Math.floor(i/9)/48
        const c=flowColor(p.oxygen==='gain'?t:p.oxygen==='lose'?1-t:p.oxygen,real)
        a.setXYZ(i,c.r,c.g,c.b)
      }
      a.needsUpdate=true
      if(!loop)tube.visible=false
      m.transparent=true;m.opacity=.56;m.depthWrite=false
    }
    for(const item of tissueParts){
      const m=item.userData.original
      m.transparent=true;m.opacity=.42;m.depthWrite=false
    }
    for(const en of entries)en.track.material.color.copy(flowColor(en.oxygen===1?1:0,real))
  }
  function tick(s){
    const {sel,focus,view,streams,cut,real}=opt,loop=view==='loop'&&focus===null
    let n=0,k=0;const exchange={}
    for(const en of entries){
      const {gate,outer,n:amount,ids,route,clock,oxygen,track}=en
      const ok=streams&&(outer?loop:true)&&(focus===null?(!sel.size||ids.some(id=>sel.has(id))):ids.includes(focus))
      const visible=ok&&(!gate||s[gate]>.07)
      if(en.ring)for(const bead of en.ring)bead.visible=visible
      track.visible=visible&&!outer&&(cut>.14||loop)&&focus===null
      if(!visible)continue
      if(track.visible){
        const a=track.geometry.attributes.position
        en.coordsCurve.forEach((p,i)=>a.setXYZ(i,...atPoint(p,s)))
        a.needsUpdate=true
        track.material.opacity=gate?.74*s[gate]:.47
      }
      for(let j=0;j<amount;j++){
        const fraction=(j/amount+(s[clock]*(outer?.62:clock==='returnFlow'?.64:1)))%1
        const v=route.getPointAt(fraction),tangent=route.getTangentAt(fraction)
        if(!outer)v.set(...atPoint(v.toArray(),s))
        else if(en.offset){
          const d=en.offset(fraction)
          v.x+=s.ventricular*d[0]+s.atrial*d[3]
          v.y+=s.ventricular*d[1]+s.atrial*d[4]
          v.z+=s.ventricular*d[2]+s.atrial*d[5]
        }
        const col=flowColor(oxygen==='gain'?fraction:oxygen==='lose'?1-fraction:oxygen,real)
        if(en.ring&&j===0){
          en.ring.forEach(bead=>bead.position.copy(v))
          en.ring[2].material.color.copy(col)
          exchange[oxygen]={progress:fraction,color:'#'+col.getHexString()}
        }
        const r=(outer?(en.r<2?1.42:2.48):loop?2.18:1.54)*(gate?s[gate]**.5:1)
        if(r<.2)continue
        if(j%3===1&&(!outer||en.r>2)){
          rot.setFromUnitVectors(up,tangent)
          matrix.compose(v,rot,scale.set(1.42*r,1.5*r,1.42*r))
          arrow.setMatrixAt(k,matrix);arrow.setColorAt(k++,col)
        }else{
          matrix.makeScale(r,r,r);matrix.setPosition(v)
          edge.setMatrixAt(n,matrix);dot.setMatrixAt(n,matrix)
          dot.setColorAt(n++,col)
        }
      }
    }
    for(const ob of [edge,dot,arrow]){
      ob.count=ob===arrow?k:n;ob.visible=ob.count>0
      ob.instanceMatrix.needsUpdate=true
      if(ob.instanceColor)ob.instanceColor.needsUpdate=true
    }
    return exchange
  }
  return {configure,tick}
}

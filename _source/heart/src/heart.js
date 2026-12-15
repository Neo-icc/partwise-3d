import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import cast from './heart.bin?cast'
import regions from './regions.bin?cast'
import skin from './surface.bin?cast'
import {shift,sat} from './cycle.js'
export const V=p=>new T.Vector3(...p)
const data=url=>Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0)).buffer
const tau=2*Math.PI
const white=new T.Color('white')
const pos=(g)=>g.getAttribute('position')
export function animateGeometry(geo,include=true) {
  const p=pos(geo),a=new Float32Array(p.count*3),b=new Float32Array(p.count*3)
  for(let j=0;j<p.count;j++){
    const m=include?shift(p.getX(j),p.getY(j),p.getZ(j)):[0,0,0,0,0,0]
    for(let k=0;k<3;k++){a[3*j+k]=m[k];b[3*j+k]=m[3+k]}
  }
  geo.morphTargetsRelative=true
  geo.morphAttributes.position=[new T.BufferAttribute(a,3),new T.BufferAttribute(b,3)]
  return geo
}
const tissue=(color,roughness=.47)=>new T.MeshStandardMaterial({color,roughness,metalness:.03,side:T.DoubleSide})
function textured(color,cut,artery){
  const mat=tissue(color,cut?.64:artery?.34:.405)
  mat.vertexColors=true
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 tissueP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tissueP=position;')
    shader.fragmentShader='varying vec3 tissueP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 h=tissueP;
      float s=h.x*.35+h.z*.52+sin(.12*h.y);
      float f=h.y+.29*h.x+3.8*sin(s*.16)+.4*cos(s*.9);
      float v=cos(f*3.)*.45+sin(f*6.25+.33*s)*.31+sin(f*11.12+cos(.23*h.x))*.24;
      float marbling=sin(.64*h.x+sin(h.y))*sin(h.y*.48)*sin(h.z*.81+1.);
      diffuseColor.rgb*=1.+v*${cut?'.11':artery?'.026':'.055'}+marbling*.053;
      `)
  }
  mat.customProgramCacheKey=()=>String(cut)+'/'+artery
  return mat
}
const shades=[0xca5161,0xc94a50,0xc64951,0xbf3e47,0xbf4548,0x557ab9,0x456fb4,0xe04c50,0xe54b49]
const section=[0xf69285,0xf58375,0xf69184,0xf78371,0xf18a7b,0x91b5df,0x90b2dd,0xfa867d,0xf8796b]
const readSurface=(separate=false)=>{
  const raw=data(separate?regions:cast);let cursor=0
  function take(type,n){const c=new type(raw,cursor,n);cursor+=n*type.BYTES_PER_ELEMENT;return c}
  const bag=[]
  for(let pass=0;pass<(separate?27:3);pass++){
    const k=pass%3,region=Math.floor(pass/3)
    const [n,f]=take(Uint32Array,2)
    const coords=take(Int16Array,n*3),norm=take(Int8Array,n*3),internal=take(Uint8Array,n)
    const index=take(Uint16Array,f*3),key=separate?null:take(Uint8Array,f)
    cursor=(cursor+3)&~3
    for(let id=0;id<9;id++){
      if(!f||separate&&id!==region)continue
      const indices=[],verts=[],normals=[],rgb=[],remap=new Map()
      for(let i=0;i<f;i++)if(!key||key[i]===id){
        for(let w=i*3;w<i*3+3;w++){
          const v=index[w]
          if(!remap.has(v)){
            remap.set(v,remap.size)
            const u=v*3,x=coords[u]/200,y=coords[u+1]/200,z=coords[u+2]/200
            verts.push(x,y,z)
            normals.push(norm[u]/126,norm[u+1]/126,norm[u+2]/126)
            const d=internal[v]/255
            let shade=1+.065*Math.sin(x*.44+y*.2)*Math.cos(z*.36-.12*y)
            if(k!==2){
              shade*=1-(id>4?.5:.53)*d
              if(id<5)shade*=1-.27*Math.exp(-((y-6-x*.225)**2)/24)
            }else shade*=.89+.12*d
            rgb.push(shade,shade*(1-.18*d),shade*(1-.08*d))
          }
          indices.push(remap.get(v))
        }
      }
      if(!indices.length)continue
      const g=new T.BufferGeometry()
      for(const [key,a] of [['position',verts],['normal',normals],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
      g.setIndex(indices)
      const material=textured(k===2?section[id]:shades[id],k===2,id>=5)
      bag.push({id,geo:animateGeometry(g),material,layer:['front','back','slice'][k]})
    }
  }
  return bag
}
// A tapering tube follows a spatial curve. Used for the coronary tree and chordae.
export function hose(points,r0,r1=r0,steps=24,edges=9){
  const curve=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(p)))
  const g=new T.TubeGeometry(curve,steps,1,edges,false)
  const p=pos(g),n=g.attributes.normal
  for(let i=0;i<=steps;i++){
    const t=i/steps,r=r0*(1-t)+r1*t,mid=curve.getPointAt(t)
    for(let j=0;j<=edges;j++){
      const k=i*(edges+1)+j
      p.setXYZ(k,mid.x+n.getX(k)*r,mid.y+n.getY(k)*r,mid.z+n.getZ(k)*r)
    }
  }
  return g
}
function coronaries(add){
  const surface=new Int16Array(data(skin))
  const zAt=(x,y,side=1)=>{
    const i=x+55,j=y+74,ix=Math.floor(i),iy=Math.floor(j),col=i-ix,row=j-iy
    const m=ix+iy*111+(side===1?0:11100)
    if(Math.min(...[m,m+1,m+111,m+112].map(k=>side*surface[k]))<650)return NaN
    return ((surface[m]*(1-col)+surface[m+1]*col)*(1-row)+(surface[m+111]*(1-col)+surface[m+112]*col)*row)/200
  }
  const tubes=[[],[],[],[]]
  let seed=97
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function tree(list,r,t,type=0,side=1,branches=0){
    let points=[],curve=new T.CatmullRomCurve3(list.map(([a,b])=>new T.Vector3(a,b,0)))
    let count=Math.max(6,Math.ceil(curve.getLength()*.78))
    for(let i=0;i<=count;i++){
      const u=i/count,p=curve.getPointAt(u),z=zAt(p.x,p.y,side)
      if(!Number.isFinite(z)||Math.abs(z)>44||side*z<3)break
      if(points.length&&Math.abs(z-points.at(-1).z)>3.9)break
      p.z=z+side*((r*(1-u)+u*t)*.48+.10)
      points.push(p)
    }
    if(points.length<3)return
    tubes[type].push(hose(points,r,t,count,8))
    if(r>1)tubes[3].push(hose(points.map(p=>p.clone().add(new T.Vector3(0,0,-1.10*side*r))),r*1.68,t*1.8,count,9))
    for(let i=0;i<branches;i++){
      const p=points[Math.floor((.1+.77*(i+rand()*.7)/branches)*points.length)]
      const sign=(i%2?1:-1)
      let dx=sign*(5+rand()*12),dy=-3-rand()*9
      const x=p.x,y=p.y
      tree([[x,y],[x+dx*.28,y+dy*.48],[x+dx*.8,y+dy*.7],[x+dx,y+dy]],r*.47,.12,type,side)
    }
  }
  // Anterior interventricular groove and marginal branches
  tree([[2,17],[7,11],[15,5],[20,-6],[23,-16],[26,-26],[24,-37],[26,-48],[29,-57],[31,-67]],1.64,.42,0,1,11)
  tree([[5,14],[11,10],[18,5],[22,-4],[25,-17],[28,-26],[26,-39],[29,-51],[31,-56]],1.12,.26,1,1,6)
  tree([[14,6],[27,4],[37,-2],[44,-10],[46,-23],[43,-33]],1.3,.49,0,1,6)
  tree([[17,3],[29,1],[37,-7],[41,-16],[42,-27]],.91,.19,1,1,3)
  tree([[-8,14],[-12,7],[-20,2],[-32,-3],[-42,-9],[-46,-18],[-39,-28],[-30,-37],[-20,-43]],1.72,.41,0,1,8)
  tree([[-29,-2],[-35,-10],[-31,-17],[-23,-23],[-19,-30],[-6,-36],[2,-45],[15,-50]],1.12,.3,0,1,7)
  tree([[-25,-3],[-34,-9],[-29,-17],[-19,-22],[-15,-29],[-3,-36],[3,-46]],.89,.2,1,1,5)
  tree([[-10,6],[-10,-3],[-11,-10],[-3,-20],[2,-33],[12,-42]],.95,.16,0,1,5)
  tree([[15,1],[13,-8],[11,-15],[15,-26],[14,-37],[21,-47]],.97,.18,0,1,4)
  tree([[-34,-5],[-22,-14],[-12,-15],[-4,-23],[-2,-29]],.78,.15,1,1,4)
  tree([[0,2],[-8,-10],[-5,-22],[1,-32],[12,-44],[24,-58]],1.8,.26,0,-1,10)
  tree([[-35,-8],[-19,-6],[-4,1],[17,5],[34,1],[43,-14]],1.9,.7,1,-1,7)
  tree([[27,4],[34,-10],[36,-22],[32,-37],[32,-54]],1.43,.29,0,-1,8)
  // Proximal branches dive into the sulcus beneath the pulmonary trunk.
  tubes[0].push(hose([[-5,21,2],[-4,18,16],[5,11,29],[14,6,34],[17,3,35]],1.85,1.49))
  tubes[0].push(hose([[-4,21,1],[-6,17,19],[-8,11,32],[-13,7,35],[-22,1,35]],1.98,1.47))
  for(const [i,group] of tubes.entries()){
    if(!group.length)continue
    for(const s of [1,-1]){
      const a=group.filter(g=>pos(g).getZ(0)*s>0)
      if(a.length)add(13,animateGeometry(mergeGeometries(a)),tissue([0xee4438,0x53467b,0xf9b681,0xedaa65][i],.35),s===1?'front':'back')
    }
  }
}
export const valves=[
  {id:9,center:[-22,0,2],radius:14.2,count:3,angle:.13,inlet:true},
  {id:10,center:[6.0,23.5,12],radius:9.4,count:3,angle:-.47},
  {id:11,center:[16,8,-3],radius:13.4,count:2,angle:.14,inlet:true},
  {id:12,center:[-5.8,19.7,-7.5],radius:8.65,count:3,angle:.42}
]
function makeValve(add,v){
  const {id,center,radius:r,count,angle,inlet}=v
  const c=V(center)
  const x=new T.Vector3(Math.cos(angle),Math.sin(angle),0)
  const z=new T.Vector3(0,0,1)
  const n=new T.Vector3(-Math.sin(angle),Math.cos(angle),0).multiplyScalar(inlet?-1:1)
  const P=(u,d,h)=>c.clone().addScaledVector(x,d*Math.cos(u)).addScaledVector(z,d*Math.sin(u)).addScaledVector(n,h)
  const rim=new T.TorusGeometry(r,.84,8,54)
  rim.rotateX(Math.PI/2);rim.rotateZ(angle);rim.translate(...center)
  add(id,animateGeometry(rim),tissue(0xf3bc88,.35),'valve')
  for(let i=0;i<count;i++){
    const points=[],opened=[],index=[]
    const leaf=(u,w,f)=>{
      const a=tau*(i+u)/count+(count===2?.03:.47)
      const bulge=Math.sin(Math.PI*u)
      const reach=f?1-(.038+.20*bulge)*w:1-w
      const h=r*(f?(inlet?.95:.58)*w*(.15+.85*bulge):.17*w+.23*bulge*Math.sin(w*Math.PI))
      return P(a,r*reach,h)
    }
    const A=20,B=7
    for(let j=0;j<=B;j++)for(let k=0;k<=A;k++){
      const a=leaf(k/A,j/B,0),b=leaf(k/A,j/B,1)
      points.push(...a.toArray());opened.push(...b.sub(a).toArray())
      const e=j*(A+1)+k
      if(j<B&&k<A)index.push(e,e+1,e+A+1,e+1,e+A+2,e+A+1)
    }
    const g=new T.BufferGeometry();g.setIndex(index)
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.computeVertexNormals();animateGeometry(g)
    g.morphAttributes.position.push(new T.Float32BufferAttribute(opened,3))
    add(id,g,tissue(0xffe8bb,.47),'valve',{gate:inlet?'va':'vs'})
    if(inlet){
      const a=tau*(i+.5)/count
      const [base,end]=(id===9?
        [[[-9,-34,-12],[-10,-21,-5]],[[-35,-29,-12],[-28,-21,-7]],[[-19,-37,-9],[-19,-24,-9]]]:
        [[[32,-40,-20],[26,-25,-8]],[[12,-37,-23],[11,-21,-8]]])[i].map(V)
      const mid=base.clone().lerp(end,.62)
      mid.z+=2.1
      add(id,animateGeometry(hose([base,mid,end],4.18,1.56,10)),tissue(0xbd5148),'valve')
      for(const u of [.28,.48,.68]){
        const start=leaf(u,.84,0),open=leaf(u,.84,1)
        const cord=hose([start,end],.23,.35,6,5)
        const orig=pos(cord),delta=[],change=open.sub(start)
        for(let j=0;j<orig.count;j++){
          const t=1-Math.floor(j/6)/6
          delta.push(...change.clone().multiplyScalar(t).toArray())
        }
        animateGeometry(cord)
        cord.morphAttributes.position.push(new T.Float32BufferAttribute(delta,3))
        add(id,cord,tissue(0xfce0b8),'valve',{gate:'va'})
      }
    }
  }
}
export function buildHeart(add){
  for(const separate of [false,true])for(const {id,geo,material,layer} of readSurface(separate))add(id,geo,material,layer,{separate})
  coronaries(add)
  for(const v of valves)makeValve(add,v)
}


import * as T from 'three'
import { group, batch, finishPivot, m, add, radial, bolt, rod, box, disc, band, plate, ink, decal, surface, ring } from './geometry.js'
import { TAU, bb, rear, armPoint, pitch, crankAngle, chainPath, teeth, rollingRadius, sprockets, chainLine, engaged, guide, idler } from './dimensions.js'

function phase(p, span, n, direction=1) {
  const {start,sample}=chainPath.spans[span], q=sample(0)
  return Math.atan2(q[1]-p[1],q[0]-p[0])+direction*start/rollingRadius(n)+Math.PI/n
}

function sprocket(g,p,n,inner,depth,mat,rotation=0){
  const r=rollingRadius(n)
  const outline=[[0,r+2.4],[.075,r+2.4],[.14,r+1.6],[.21,r-1.45],[.3,r-3],[.4,r-3.65],[.5,r-3.85],[.6,r-3.65],[.7,r-3],[.79,r-1.45],[.86,r+1.6],[.925,r+2.4]]
  // Duplicate face boundaries so the flat sprocket faces keep their axial normals.
  const profile=[[0,1],[1,1],[1,1],[2,.58],[2,-.58],[1,-1],[1,-1],[0,-1],[0,-1],[0,1]]
  surface(g,mat,n*outline.length,profile.length-1,(u,v,i,j)=>{
    const [fraction,radius]=outline[i%outline.length]
    const a=TAU*(Math.floor(i/outline.length)+fraction)/n+rotation
    const [side,z]=profile[j]
    const bevel=Math.min(.32,(radius-inner)*.45)
    return radial(p,side===0?inner:side===1?radius-bevel:radius,a,depth*.5*z)
  },true)
}
export function buildCassette(g) {
  const center=add(rear,0,0,chainLine)
  for (const [i,n] of sprockets.entries()) {
    const p=add(center,0,0,(i-engaged)*3.78),r=rollingRadius(n), inner=Math.max(17.3,r-8.4)
    g.userData.detail=i<engaged?"large":i===engaged?"body":"small"
    const alignment=i===engaged?phase(p,7,n):i*.33
    sprocket(g,p,n,inner,1.62,i===0?m.gun:m.steel,alignment)
    band(g,p,16.8,19.1,3.78,m.gun,32)
    if(inner>18.9) for(let j=0;j<6;j++){
      const xy=(d,v)=>radial(p,d,j*TAU/6+v+i*.08)
      plate(g,[xy(17,0),xy(inner+1,.1),xy(inner+1,.32),xy(17,.56)],p[2],1.5,m.alloy,0)
    }
  }
  g.userData.detail='lock'
  band(g,add(center,0,0,20),11,17.5,4,m.black,72)
  ring(g,add(center,0,0,22),16.6,.42,m.alloy)
  for(let i=0;i<12;i++) {
    const p=radial(center,11.1,i*TAU/12,20)
    disc(g,p,1.1,3.8,m.black,8)
  }
  batch(g)
}

export function buildCrank(g) {
  const center=add(bb,0,0,chainLine)
  const r=rollingRadius(teeth.ring)
  disc(g,bb,12,142,m.gun)
  g.userData.detail='ring'
  sprocket(g,center,teeth.ring,r-12,2,m.gun,phase(center,1,teeth.ring))
  band(g,center,68,r-5,4.6,m.carbon)
  ring(g,add(center,0,0,2.2),r-7,.78,m.satin)
  ring(g,add(center,0,0,2),70,.8,m.alloy)
  g.userData.detail='spider'
  for(let i=0;i<4;i++){
    const a=crankAngle+Math.PI/4+i*TAU/4
    const xy=(d,v)=>radial(center,d,a+v)
    plate(g,[xy(19,-.59),xy(58,-.15),xy(75,-.17),xy(76,.18),xy(61,.17),xy(37,.54),xy(23,.83)],51,10,m.black,1)
    disc(g,xy(66,0),10,6,m.satin,30)
    bolt(g,radial(center,65,a,11),4,1,m.gun)
  }
  for(const s of [-1,1]){
    g.userData.detail='arms'
    const a=crankAngle+(s>0?0:Math.PI), p=add(bb,0,0,64*s)
    const xy=(dist,off=0)=>add(radial(p,dist,a),-off*Math.sin(a),off*Math.cos(a))
    disc(g,add(bb,0,0,s*48),22,10,m.black)
    disc(g,p,22,24,m.carbon)
    plate(g,[xy(-6,19),xy(43,18),xy(127,12),xy(170,13),xy(180,9),xy(182,-8),xy(170,-13),xy(119,-13),xy(20,-21),xy(-5,-19)],65*s,20,m.carbon,2.6)
    disc(g,xy(170),15,22,m.carbon)
    disc(g,add(p,0,0,s*12),15,3,m.black)
    bolt(g,add(p,0,0,s*14),8,s,m.alloy)
    decal(g,ink('VELOCE','#d5d6d7',true,900,5.6),add(xy(92),0,0,s*12),73,12,a,s)
    bolt(g,armPoint(s,53),8,-s,m.alloy)
  }
  batch(g)
}

export function buildPedals(g) {
  return [1,-1].map(s=>{
    const pedal=group(g)
    const p=armPoint(s,0)
    const at=(x,y,z)=>add(p,x,y,s*z)
    rod(pedal,at(0,0,68),at(0,0,152),7,m.steel)
    rod(pedal,at(0,0,77),at(0,0,87),10,m.gun,9,18)
    rod(pedal,at(0,0,91),at(0,0,161),10,m.black,9)
    pedal.userData.detail='platform'
    for(const z of [96,159]) {
      box(pedal,at(0,0,z),[84,14,10],m.black,3)
      box(pedal,at(0,0,z),[42,1.7,8],m.gun,.7)
      for(const x of [-31,31]) {
        rod(pedal,at(x,-9,z),at(x,9,z),2,m.gun,2,8)
      }
    }
    for(const x of [-38,38]) {
      box(pedal,at(x,0,127.5),[10,15,69],m.carbon,2)
      box(pedal,at(x+Math.sign(x)*5,0,127.5),[1.8,7,43],m.alloy,.9)
      g.userData.detail='spider'
  for(let i=0;i<4;i++){
        const z=105+i*15
        rod(pedal,at(x,-10,z),at(x,10,z),1.7,m.gun,1.7,8)
      }
    }
    pedal.userData.detail='body'
    bolt(pedal,at(0,0,164),5,s,m.gun)
    return finishPivot(batch(pedal),p)
  })
}

export function buildDerailleur(g) {
  // Hanger, parallel linkage, spring housing and cage.
  plate(g,[[-514,338],[-498,333],[-500,303],[-523,285],[-543,301]],79,9,m.alloy,1.5)
  rod(g,[-514,307,67],[-514,307,92],13,m.gun)
  bolt(g,[-514,307,92],8)
  for(const z of [68,85]) {
    plate(g,[[-545,305],[-516,301],[-503,275],[-524,254],[-548,276]],z,9,m.carbon,1.8)
    bolt(g,[-532,293,z+5],5)
  }
  box(g,[-533,276,78],[43,25,29],m.black,5,.3)
  rod(g,add(guide,0,0,6),add(guide,0,0,41),17,m.carbon,20)
  disc(g,add(guide,0,0,42),16,5,m.black)
  bolt(g,add(guide,0,0,46),8)
  decal(g,ink('R 1','#eee',true,800,2),[-538,278,93],15,7,.3)
  g.userData.detail='cage'
  for(const side of [-1,1]){
    const outline=[[-534,256],[-527,268],[-507,269],[-502,255],[-506,230],[-479,idler[1]+19],[-463,idler[1]+6],[-469,idler[1]-8],[-486,idler[1]-9],[-492,idler[1]+16],[-521,227]]
    plate(g,outline,chainLine+side*5.7,2.5,m.carbon,.5)
    bolt(g,add(idler,0,0,side*7),5.3,side)
  }
  batch(g)
  return [idler,guide].map((p,i)=>{
    const jockey=group(g)
    jockey.userData.detail=i===0?"lower":"upper"
    sprocket(jockey,p,teeth.pulley,16,2.1,m.black,phase(p,i===0?3:5,teeth.pulley,i===0?1:-1))
    for(let j=0;j<5;j++) rod(jockey,p,radial(p,18,j*TAU/5),3,m.satin,2,8)
    disc(jockey,p,8,9,m.gun)
    return finishPivot(batch(jockey),p)
  })
}

export function buildChain(g) {
  const {count,at}=chainPath
  const matrix=new T.Matrix4()
  const base=new T.Vector3(), quat=new T.Quaternion(), scale=new T.Vector3(1,1,1)
  const axis=new T.Vector3(0,0,1)
  // Alternating narrow and wide pairs of side plates. Rollers share one instanced mesh.
  const layers=[]
  for (const wide of [false,true]) {
    const link=group()
    const z=wide?2.45:1.67
    for(const s of [-1,1]) {
      const p=[0,0,z*s],q=[pitch,0,z*s]
      const mat=wide?m.steel:m.gun
      disc(link,p,4.05,.63,mat,12)
      disc(link,q,4.05,.63,mat,12)
      box(link,[pitch/2,0,z*s],[pitch,5.95,.59],mat)
      if(wide){
        disc(link,[0,0,(z+.36)*s],1.95,.36,m.black,9)
        disc(link,[pitch,0,(z+.36)*s],1.95,.36,m.black,9)
      }
    }
    link.userData.detail="roller"
    disc(link,[0,0,0],3.78,2.67,m.alloy,12)
    batch(link)
    const pieces=link.children.map(o=>{
      o.updateMatrix()
      const geo=o.geometry.applyMatrix4(o.matrix)
      const inst=new T.InstancedMesh(geo,o.material,count/2)
      inst.userData.detail=o.userData.detail==="roller"?"roller":wide?"outer":"body"
      // A brass-colored master link makes the direction of travel easy to follow.
      if(wide && o.material===m.steel) {
        inst.setColorAt(7,new T.Color(2.6,1.32,.27))
      }
      inst.frustumCulled=false
      inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
      g.add(inst)
      return inst
    })
    layers.push(pieces)
  }
  function move(distance) {
    let a=at(distance)
    for(let i=0;i<count;i++) {
      const b=at(distance+(i+1)*pitch)
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      quat.setFromAxisAngle(axis,angle)
      base.set(a[0],a[1],chainLine)
      scale.x=Math.hypot(b[1]-a[1],b[0]-a[0])/pitch
      matrix.compose(base,quat,scale)
      for(const part of layers[i%2]) part.setMatrixAt(i>>1,matrix)
      a=b
    }
    for(const part of layers.flat()) part.instanceMatrix.needsUpdate=true
  }
  move(0)
  return move
}

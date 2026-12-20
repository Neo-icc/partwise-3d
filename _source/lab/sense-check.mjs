import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {create as eye} from './eye.js'
import {create as ear,spiral} from './ear.js'
import {cochlearPlace,senses,sensory,senseDefaults} from './senses.js'
import {shot} from './framing.js'
const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const parameters=(id,mode,patch={})=>({mode,section:true,energy:true,explode:0,params:{...senseDefaults[id],...patch},trial:true})
const sample=(mode,p,patch)=>sensory('eye',parameters('eye',mode,patch),p)
near(sample(1,0,{light:20}).area/sample(1,0,{light:80}).area,4)
near(sample(2,0,{distance:25}).near,1)
near(sample(2,0,{distance:500}).near,0)
for(let d=0;d<=6;d+=.25){
 const focal=sample(6,.3,{myopia:d})
 const corrected=sample(6,.3,{myopia:d,correct:true})
 assert.equal(focal.delta>0,d>0)
 assert.ok(corrected.focus>=focal.focus)
 near(corrected.delta,0)
}
for(let f=125;f<2000;f+=25){
 const pitch=a=>sensory('ear',parameters('ear',3,{freq:f,amp:a}),.617)
 assert.ok(cochlearPlace(f+25)<pitch(50).peak)
 near(pitch(0).peak,pitch(100).peak)
 assert.ok(spiral(pitch(20).peak).every(Number.isFinite))
}
const a=spiral(.2),b=spiral(.201),d=(a,b)=>new Vector3(...a).distanceTo(new Vector3(...b))
for(let i=0;i<1000;i++)near(d(spiral(i/1000),spiral((i+1)/1000)),d(a,b),1e-4)
for(const [id,make]of [['eye',eye],['ear',ear]]){
 const scene=new Scene(),kit=make(scene),{ids}=kit
 const def=senses[id]
 const points=kit.parts.map(p=>p.pin.getWorldPosition(new Vector3()))
 for(const u of [0,.12,.75,1,.5,0]){
  for(const [i,pt]of kit.parts.entries()){
   pt.root.position.copy(pt.delta).multiplyScalar(u)
   const pos=pt.pin.getWorldPosition(new Vector3())
   near(pos.distanceTo(points[i]),pt.delta.length()*u)
  }
 }
 for(const [mode,chapter]of def.cues.entries()){
  const ui={...parameters(id,mode),trial:false}
  for(let frame=0;frame<=80;frame++){
   const t=frame/80,o=sensory(id,ui,t),view=shot(id,t,o)
   assert.ok(view.length===6&&view.every(Number.isFinite)&&view[3]>0)
   assert.ok(chapter.some(row=>row[0]===o.cue[0]))
   kit.update(o,t,t*def.duration[mode],ui,true);scene.updateMatrixWorld(true)
   if(id==='eye'){
    const lens=ids.lens.body.children.find(n=>n.isMesh)
    const pupil=ids.pupil.body.children.find(n=>n.isMesh)
    near(pupil.scale.y,o.diameter/2)
    assert.ok(lens.position.x-lens.scale.x>pupil.position.x,'lens crosses iris')
    const fibres=ids.zonules.body.children.filter(n=>n.isMesh)
    assert.equal(fibres.length,52)
    for(const edge of fibres){
     const v=edge.localToWorld(new Vector3(0,edge.geometry.parameters.height*.5,0))
     near(Math.hypot(v.y,v.z),lens.scale.y,.035)
    }
   }else{
    const [m]=ids.malleus.body.children.filter(n=>n.isGroup)
    const [i]=ids.incus.body.children.filter(n=>n.isGroup)
    near(m.rotation.z,i.rotation.z)
    const lenticular=i.children[0].localToWorld(new Vector3(4.78,1.38,0))
    const head=ids.stapes.body.localToWorld(new Vector3(5.04,1.38,0))
    assert.ok(lenticular.distanceTo(head)<.36,'incus slipped off stapes')
    const rv=ids.round.body.children.find(n=>n.isMesh)
    assert.ok((rv.position.x-9.25)*ids.stapes.body.position.x<=.000001)
    if(mode===5)assert.ok(ids.hair.body.children.length>=88)
   }
   if(frame%20===0)scene.traverse(node=>{
    if(!node.isMesh)return
    assert.ok(node.matrixWorld.elements.every(Number.isFinite))
    assert.ok(node.geometry.attributes.position.array.every(Number.isFinite))
   })
  }
 }
 console.log('PASS',id,'7 chapters, all camera samples, attachments and reassembly')
}

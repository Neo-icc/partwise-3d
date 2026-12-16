import * as T from 'three'
import {createRenderer} from '../src/canvas-renderer.js'
import {lightStudio} from './light.js'
import {create} from '$machine'
import {V} from './kit.js'
import {shaftDelta,initial} from './physics.js'

export function studio(id,ui,select,update){
 const turbo=id==='turbo',canvas=document.getElementById('view'),stage=canvas.parentElement
 const renderer=createRenderer(canvas,{WebGLRenderer:T.WebGLRenderer,Matrix4:T.Matrix4,Matrix3:T.Matrix3,BackSide:T.BackSide})
 renderer.toneMapping=T.NeutralToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(21,1,.1,2500)
 if(!renderer.software)lightStudio(scene)
 const {parts,flows,update:motion}=create(scene)
 const index=Object.fromEntries(parts.map(p=>[p.id,p]))
 const GhostMaterial=renderer.software?T.MeshStandardMaterial:T.MeshBasicMaterial
 const ghost=new GhostMaterial({color:0x53687e,transparent:true,opacity:.104,depthWrite:false,side:T.DoubleSide,
  stencilWrite:true,stencilFunc:T.NotEqualStencilFunc,stencilRef:1,stencilZPass:T.ReplaceStencilOp})
 const defaults=turbo?[.48,.177]:[-1.095,.389]
 const pickables=[],ray=new T.Raycaster(),mouse=new T.Vector2()
 const coords=V(),dir=V(),at=V(),center=V(),temp=V(),right=V(),up=V(),target=V()
 let [yaw,pitch]=defaults,zoom=1,panX=0,panY=0,frame=0,then=0,w=1,h=1,t=0,spin=0
 let progress=0,dest=0,transition=null,pose=null,dirty=true,hover=null,drag=null
 let reach=80,viewCenter=V(),bounds=[]
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 motion(0,ui.load,-1,true,0)
 scene.updateMatrixWorld(true)
 for(const pt of parts){
  pt.skins=[]
  pt.root.traverse(o=>{
   if(o.userData.layer)pt.skins.push(o)
   if(!o.isMesh)return
   o.userData.owner=pt.id;o.userData.normal=o.material
   pt.nodes.push(o)
   if(!o.userData.effect)pickables.push(o)
  })
  // Store the true silhouettes across representative shaft positions. They remain
  // fixed during playback, so the camera does not pump with the moving mechanism.
  pt.box=new T.Box3()
 }
 for(let j=0;j<12;j++){
  motion(j*5/12,ui.load,0,true,j)
  scene.updateMatrixWorld(true)
  for(const pt of parts)pt.box.expandByObject(pt.root,true)
 }
 motion(0,ui.load,-1,true,0)
 for(const pt of parts){
  const {min,max}=pt.box
  pt.boxPoints=[]
  for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])pt.boxPoints.push(V(x,y,z))
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function adjust(){
  const r=stage.getBoundingClientRect()
  w=Math.max(1,Math.round(r.width));h=Math.max(1,Math.round(r.height))
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,Math.max(1.18,devicePixelRatio)))
  renderer.setSize(w,h,false)
  dirty=true;request()
 }
 const observer=new ResizeObserver(adjust);observer.observe(stage)
 function refresh(){
  const selected=ui.chosen.size>0
  for(const p of parts){
   const other=selected&&!ui.chosen.has(p.id),faded=other&&ui.visibility==='ghost'
   p.root.visible=!(other&&ui.visibility==='solo')
   for(const o of p.skins)o.visible=!ui.section
   for(const o of p.nodes){
    o.userData.faded=faded
    o.material=faded?ghost:o.userData.normal
    if(o.userData.effect)o.visible=false
   }
  }
  dirty=true;request()
 }
 function fitCamera(){
  const sy=Math.sin(yaw),cy=Math.cos(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
  dir.set(sy*cp,sp,cy*cp)
  right.set(cy,0,-sy);up.crossVectors(dir,right)
  if(dirty){
   bounds=[]
   for(const p of parts)if(p.root.visible)for(const point of p.boxPoints)bounds.push(point.clone().add(p.root.position))
   const box=new T.Box3().setFromPoints(bounds);box.getCenter(viewCenter)
   reach=box.getSize(temp).length()
   dirty=false
  }
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity
  for(const pt of bounds){
   const x=right.dot(pt),y=up.dot(pt)
   xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y)
  }
  const margin=ui.visibility==='solo'&&ui.chosen.size?.835:((w<540||h<370)?.94:.953)
  const tan=Math.tan(Math.PI*camera.fov/360)
  center.copy(viewCenter).addScaledVector(right,(xmax+xmin)/2-right.dot(viewCenter)).addScaledVector(up,(ymax+ymin)/2-up.dot(viewCenter))
  let distance=0
  for(const pt of bounds){
   temp.subVectors(pt,center)
   distance=Math.max(distance,dir.dot(temp)+Math.max(Math.abs(right.dot(temp))/camera.aspect,Math.abs(up.dot(temp)))/(tan*margin))
  }
  let front=0
  for(const p of bounds)front=Math.max(front,temp.subVectors(p,center).dot(dir))
  const d=Math.max(front+reach*.043,distance/zoom)
  target.copy(center).addScaledVector(right,panX*d*tan*camera.aspect).addScaledVector(up,panY*d*tan)
  camera.position.copy(target).addScaledVector(dir,d)
  camera.near=Math.max(d*.002,.005);camera.far=d+reach*2.4;camera.updateProjectionMatrix()
  camera.lookAt(target);camera.updateMatrixWorld()
 }
 function anchor(id){
  const p=index[id]
  coords.copy(p.anchor).add(p.root.position).project(camera)
  return [(coords.x+1)*w*.5,(1-coords.y)*h*.5,coords.z]
 }
 const lerp=(a,b,t)=>a+(b-a)*t
 function draw(now){
  frame=0
  const dt=Math.min(.1,Math.max(0,(now-(then||now))/1000))
  then=now
  if(transition){
   const f=Math.min(1,(now-transition.at)/transition.ms)
   progress=lerp(transition.from,dest,f*f*(3-2*f))
   if(f>=1){transition=null;progress=dest}
   dirty=true
  }
  if(pose){
   const f=Math.min(1,(now-pose.start)/pose.ms),q=f*f*(3-2*f)
   yaw=lerp(pose.old[0],pose.view[0],q);pitch=lerp(pose.old[1],pose.view[1],q);zoom=lerp(pose.old[2],pose.view[2],q)
   if(f>=1)pose=null
  }
  if(ui.playing&&!ui.guided&&!document.hidden){
   const seconds=dt*ui.speed
   t+=seconds*(turbo?(ui.load+30)/90:ui.load/60)
   spin+=shaftDelta(seconds,ui.load)
  }
  if(dirty)for(const pt of parts)pt.root.position.copy(pt.delta).multiplyScalar(progress)
  const active=ui.energy&&progress<.001
  const angle=motion(t,ui.load,ui.mode,active,spin)
  for(const flow of flows){
   const show=active&&(!ui.chosen.size||flow.owners.filter(k=>ui.chosen.has(k)).length>=2)
   if(!show)flow.dots.visible=false
   else flow.step(t,!turbo&&ui.mode===2,angle)
  }
  for(const pt of parts)for(const o of pt.nodes)if(o.userData.effect&&(o.userData.faded||!active))o.visible=false
  fitCamera()
  renderer.render(scene,camera)
  if(hover&&!drag)hoverAt(hover)
  update({t,progress,angle,spin,anchor,w,h,active})
  if((ui.playing&&!ui.guided)||transition||pose)request()
  else then=0
 }
 function view(y=defaults[0],p=defaults[1],mag=1,animate=true){
  panX=panY=0
  if(animate&&!reduced){
   const delta=Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw))
   pose={start:performance.now(),ms:460,old:[yaw,pitch,zoom],view:[yaw+delta,p,mag]}
  }else{pose=null;yaw=y;pitch=p;zoom=mag}
  request()
 }
 function separate(value,animate=false){
  dest=value
  if(animate&&!reduced)transition={from:progress,at:performance.now(),ms:580}
  else{transition=null;progress=value}
  dirty=true;request()
 }
 function seek(time=0){
  t=time;spin=0;then=0;request()
 }
 function guide(){
  const before={t,spin,yaw,pitch,zoom,panX,panY,progress:dest}
  const old={...ui}
  ui.guided=true
  ui.playing=true
  ui.energy=true
  if(ui.visibility!=='solo')ui.visibility='ghost'
  separate(0)
  return {
   scene(step,manual){
    ui.mode=step.mode??old.mode
    ui.section=!(step.ids.length===1&&['case','body','block','head'].includes(step.key))
    if(!manual)view(...step.view)
    refresh()
   },
   frame(step,p,dt){
    const elapsed=dt*ui.speed
    if(turbo&&step.range){
     const [a,b]=step.range
     t=((a+(b-a)*p)*Math.PI/180-initial)/(.8*Math.PI)
    }else t+=elapsed*(turbo?(ui.load+30)/90:ui.load/60)
    spin+=shaftDelta(elapsed,ui.load)
    request()
   },
   end(manual){
    Object.assign(ui,old,{guided:false})
    t=before.t;spin=before.spin;then=0;pose=null
    if(!manual)({yaw,pitch,zoom,panX,panY}=before)
    separate(before.progress)
    refresh()
   }
  }
 }
 function magnify(f){pose=null;zoom=Math.max(.5,Math.min(6,zoom*f));request()}
 function pick(pt){
  const rect=canvas.getBoundingClientRect()
  mouse.set((pt.x-rect.x)/w*2-1,1-(pt.y-rect.y)/h*2)
  ray.setFromCamera(mouse,camera)
  const hits=ray.intersectObjects(pickables,false).filter(o=>{
   for(let n=o.object;n;n=n.parent)if(!n.visible)return false
   return true
  })
  return (hits.find(o=>!o.object.userData.faded)||hits[0])?.object.userData.owner
 }
 const pointers=new Map(),tooltip=document.getElementById('tooltip')
 function hoverAt(pt){
  const id=pick(pt)
  canvas.style.cursor=id?'pointer':'grab'
  tooltip.hidden=!id
  if(id){
   tooltip.textContent=ui.title(id)
   const rect=canvas.getBoundingClientRect()
   tooltip.style.left=Math.min(w-tooltip.offsetWidth-4,pt.x-rect.left+12)+'px'
   tooltip.style.top=Math.max(4,pt.y-rect.top-36)+'px'
  }
 }
 const point=e=>({x:e.clientX,y:e.clientY}),distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 function down(e){
  if(e.button!==0&&e.button!==2)return
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,point(e))
  pose=null;hover=null;tooltip.hidden=true
  drag={...point(e),prev:point(e),moved:pointers.size>1,pan:e.shiftKey||e.button===2,span:pointers.size>1?distance():0}
  canvas.style.cursor='grabbing'
 }
 function move(e){
  if(!pointers.has(e.pointerId)||!drag){
   if(e.pointerType==='mouse'){hover=point(e);request()}
   return
  }
  const old=pointers.get(e.pointerId),dx=e.clientX-old.x,dy=e.clientY-old.y
  pointers.set(e.pointerId,point(e))
  if(pointers.size>1){
   const span=distance();if(drag.span>3)magnify(span/drag.span);drag.span=span
   panX-=dx/w;panY+=dy/h;drag.moved=true
  }else{
   drag.moved||=Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>4
   if(drag.moved){
    if(drag.pan){panX-=dx*2/w;panY+=dy*2/h}
    else{yaw-=dx*.009;pitch=Math.max(-1.53,Math.min(1.53,pitch+dy*.009))}
   }
  }
  request()
 }
 function upPointer(e){
  if(!pointers.has(e.pointerId))return
  pointers.delete(e.pointerId)
  if(drag&&!drag.moved&&e.type==='pointerup'){
   const id=pick(point(e));if(id)select(id)
  }
  if(!pointers.size){canvas.style.cursor='grab';drag=null}
 }
 canvas.addEventListener('pointerdown',down)
 canvas.addEventListener('pointermove',move)
 for(const k of ['pointercancel','lostpointercapture','pointerup'])canvas.addEventListener(k,upPointer)
 canvas.addEventListener('pointerleave',()=>{hover=null;tooltip.hidden=true})
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0013))},{passive:false})
 canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?.19:-.19
  else if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch=Math.min(1.5,Math.max(-1.5,pitch+(e.key==='ArrowUp'?.14:-.14)))
  else return
  e.preventDefault();pose=null;request()
 }
 document.addEventListener('visibilitychange',()=>{then=0;request()})
 adjust();refresh()
 return {view,refresh,separate,magnify,seek,request,adjust,parts,defaults,guide,software:renderer.software}
}

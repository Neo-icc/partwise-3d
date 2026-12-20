import {magnifier} from './sense-macro.js'
import * as T from 'three'
import {createRenderer} from '../src/canvas-renderer.js'
import {lightStudio} from '../engines/light.js'
import {create} from '$machine'
import {shot} from './framing.js'
import {V} from './kit.js'
import {sample,clamp} from './physics.js'

export function studio(id,ui,select,update){
 const canvas=document.getElementById('view'),stage=canvas.parentElement
 const renderer=createRenderer(canvas,{WebGLRenderer:T.WebGLRenderer,Matrix4:T.Matrix4,Matrix3:T.Matrix3,BackSide:T.BackSide})
 renderer.toneMapping=T.NeutralToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(21,1,.1,2500)
 if(!renderer.software)lightStudio(scene)
 const {parts,ids:index,effects,update:motion,defaults,span}=create(scene)
 const GhostMaterial=renderer.software?T.MeshStandardMaterial:T.MeshBasicMaterial
 const ghost=new GhostMaterial({color:0x53687e,transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide,
  stencilWrite:true,stencilFunc:T.NotEqualStencilFunc,stencilRef:1,stencilZPass:T.ReplaceStencilOp})
 const sense=id==='eye'||id==='ear'
 const macro=sense?magnifier(id,scene,stage):null
 const pickables=[],ray=new T.Raycaster(),mouse=new T.Vector2()
 const coords=V(),dir=V(),center=V(),right=V(),up=V(),target=V()
 let [yaw,pitch]=defaults,zoom=1,panX=0,panY=0,frame=0,then=0,w=1,h=1,t=0
 let autoPose=null,free=null,last=null,change=null
 function release(){
  if(!sense||!autoPose||!last)return
  free=last.slice()
  yaw=free[4];pitch=free[5];panX=panY=0;zoom=1;pose=null
  autoPose=change=null;ui.follow=false
 }
 function direct(o,now){
  if(!sense)return
  const open=ui.mode>=0&&ui.follow&&!ui.chosen.size&&!progress&&!dest&&!(id==='eye'&&ui.mode===1&&ui.section===true)
  const next=open?shot(id,t,o):null
  const key=open?[ui.mode,!!ui.trial,ui.section].join('.'):''
  if(open&&key!==autoPose){
   if(last&&!reduced)change={from:last,at:now,duration:ui.guided?1050:770}
   free=pose=null;zoom=1;panX=panY=0
  }else if(!open){autoPose=change=null;return}
  autoPose=key
  const [x,y,z,size,Y,P]=next
  const target=[x,y,z,size/Math.min(camera.aspect,id==='ear'?1.26-.25*clamp((size-35)/24):1.26),Y,P]
  if(change){
   const k=clamp((now-change.at)/change.duration),s=k*k*(3-2*k)
   for(let i=0;i<6;i++)target[i]=lerp(change.from[i],target[i],s)
   if(k>=1)change=null
  }
  yaw=target[4];pitch=target[5];return target
 }
 let progress=0,dest=0,transition=null,pose=null,hover=null,drag=null
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 for(const pt of parts){
  pt.skins=[]
  pt.root.traverse(o=>{
   if(o.userData.skin)pt.skins.push(o)
   if(!o.isMesh||o.userData.fx)return
   o.userData.owner=pt.id;o.userData.normal=o.material
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   pt.nodes.push(o)
   pickables.push(o)
  })
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function adjust(){
  const r=stage.getBoundingClientRect()
  w=Math.max(1,Math.round(r.width));h=Math.max(1,Math.round(r.height))
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,Math.max(1.18,devicePixelRatio)))
  renderer.setSize(w,h,false);request()
 }
 const observer=new ResizeObserver(adjust);observer.observe(stage)
 function refresh(){
  const selected=ui.chosen.size>0
  for(const pt of parts){
   const other=selected&&!ui.chosen.has(pt.id),faded=other&&ui.visibility==='ghost'
   pt.root.visible=!(other&&ui.visibility==='solo')
   for(const o of pt.skins)o.visible=!ui.section||ui.visibility==='solo'||progress>.01
   for(const o of pt.nodes){
    o.userData.faded=faded
    o.material=faded?ghost:o.userData.normal
   }
  }
  request()
 }
 function anchor(id){
  const p=index[id]
  if(!p.root.visible||!p.body.visible)return [-1,-1,3]
  p.pin.getWorldPosition(coords).project(camera)
  return [(coords.x+1)*w*.5,(1-coords.y)*h*.5,coords.z]
 }
 const rotation=new T.Matrix4(),modelView=new T.Matrix4(),box=new T.Box3(),tmp=new T.Box3()
 function fitCamera(o,now){
  const active=direct(o,now)
  const sy=Math.sin(yaw),cy=Math.cos(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
  dir.set(sy*cp,sp,cy*cp)
  right.set(cy,0,-sy);up.crossVectors(dir,right)
  rotation.makeBasis(right,up,dir).transpose()
  box.makeEmpty()
  // Fit projected local bounds rather than a world AABB, especially for a slender rocket.
  for(const pt of parts)if(pt.root.visible&&pt.body.visible)for(const node of pt.nodes){
   if(!node.visible)continue
   modelView.multiplyMatrices(rotation,node.matrixWorld)
   box.union(tmp.copy(node.geometry.boundingBox).applyMatrix4(modelView))
  }
  const single=ui.visibility==='solo'&&ui.chosen.size
  if(box.isEmpty())box.set(V(-2,-2,-2),V(2,2,2))
  if(o.space&&!single){
   const r=o.orbit.speed>7.7?Math.max(25,...o.orbit.pts.map(q=>Math.hypot(...q)/300)):25
   box.set(V(-r,-r,-r),V(r,r,r))
  }
  if(ui.brain&&!single&&!progress){
   box.makeEmpty()
   for(const pt of parts.slice(0,8))for(const node of pt.nodes){
    modelView.multiplyMatrices(rotation,node.matrixWorld)
    box.union(tmp.copy(node.geometry.boundingBox).applyMatrix4(modelView))
   }
  }else if(id==='emotion'&&!single&&!progress)box.union(tmp.set(V(-18,-34,-10),V(18,32,10)))
  const mid=box.getCenter(coords),size=box.getSize(target)
  center.copy(right).multiplyScalar(mid.x).addScaledVector(up,mid.y).addScaledVector(dir,mid.z)
  const tan=Math.tan(Math.PI*camera.fov/360)
  const fit=Math.max(size.x/camera.aspect,size.y,1)
  const scale=single?.78:o.test?.68:o.first>.001?.715:id==='plane'&&ui.energy?.84:.921
  let extent=fit/scale
  if(!single&&id==='plane'&&ui.energy)extent=Math.max(extent,24)
  if(sense&&!single&&!progress&&!active&&!free){
   if(id==='eye'&&ui.section&&ui.energy){center.x-=1.7;extent=Math.max(extent,42/camera.aspect,29)}
   if(id==='ear')extent=Math.max(extent,78/camera.aspect,73)
  }
  if(active||free){
   const src=active||free
   center.fromArray(src);extent=src[3]
  }
  const reach=Math.max(size.length(),1)
  const d=Math.max(active||free?0:size.z*.51+.1,extent/(2*tan*zoom)+(active||free?0:size.z*.245))
  target.copy(center).addScaledVector(right,panX*d*tan*camera.aspect).addScaledVector(up,panY*d*tan)
  if(sense)last=[target.x,target.y,target.z,2*d*tan,yaw,pitch]
  camera.position.copy(target).addScaledVector(dir,d)
  camera.near=Math.max(d*.001,.005);camera.far=d+reach*4+span;camera.updateProjectionMatrix()
  camera.lookAt(target);camera.updateMatrixWorld()
 }
 const lerp=(a,b,t)=>a+(b-a)*t
 function draw(now){
  frame=0
  const dt=Math.min(.11,Math.max(0,(now-(then||now))/1000))
  then=now
  if(transition){
   const f=clamp((now-transition.at)/transition.ms)
   progress=lerp(transition.from,dest,f*f*(3-2*f))
   if(f>=1){transition=null;progress=dest}
  }
  if(pose){
   const f=clamp((now-pose.start)/pose.ms),q=f*f*(3-2*f)
   yaw=lerp(pose.old[0],pose.view[0],q);pitch=lerp(pose.old[1],pose.view[1],q);zoom=lerp(pose.old[2],pose.view[2],q)
   if(f>=1)pose=null
  }
  if(ui.playing&&!ui.guided&&!document.hidden){
   t+=dt*ui.speed/ui.duration()
   if(t>=1){t=1;ui.playing=false;ui.ended=true}
  }
  for(const pt of parts){
   pt.root.position.copy(pt.delta).multiplyScalar(progress)
   for(const skin of pt.skins)skin.visible=!ui.section||ui.visibility==='solo'||progress>.01
  }
  ui.explode=progress;ui.aspect=w/h
  if(sense)for(const pt of parts)for(const node of pt.nodes){
   if(node.userData.cross)node.visible=ui.section&&progress<.01&&ui.visibility!=='solo'
  }
  const active=ui.energy&&progress<.001&&(!ui.chosen.size||ui.visibility==='solid'||ui.guided&&ui.visibility!=='solo')
  const o=sample(id,ui,t)
  effects.visible=!!(active||o.space)
  motion(o,t,t*ui.duration(),ui,active)
  scene.updateMatrixWorld(true)
  fitCamera(o,now)
  if(macro)macro(ui,o,t,camera,w,h,camera.position.distanceTo(target))
  renderer.render(scene,camera)
  if(hover&&!drag)hoverAt(hover)
  update({t,progress,anchor,w,h,active,o})
  if((ui.playing&&!ui.guided&&!document.hidden)||transition||pose||change)request()
  else then=0
 }
 function view(y=defaults[0],p=defaults[1],mag=1,animate=true){
  autoPose=free=change=null
  panX=panY=0
  if(animate&&!reduced){
   const delta=Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw))
   pose={start:performance.now(),ms:380,old:[yaw,pitch,zoom],view:[yaw+delta,p,mag]}
  }else{pose=null;yaw=y;pitch=p;zoom=mag}
  request()
 }
 function separate(value,animate=false){
  if(sense&&value>0){free=null;zoom=1;panX=panY=0}
  dest=value
  if(animate&&!reduced)transition={from:progress,at:performance.now(),ms:530}
  else{transition=null;progress=value}
  request()
 }
 function seek(time=0){t=clamp(time);then=0;request()}
 function guide(){
  const before={t,yaw,pitch,zoom,panX,panY,progress:dest,free,autoPose},old={...ui}
  ui.guided=true;ui.playing=true;ui.energy=true
  separate(0)
  return {
   scene(step,manual){
    ui.mode=step.mode
    ui.section=step.section
    if(!manual&&step.view&&!sense)view(...step.view)
    if(sense){if(manual)release();ui.trial=step.trial;ui.follow=!manual&&ui.follow;t=step.from||0}
    refresh()
   },
   frame(step,p){t=step.from==null?p:lerp(step.from,step.to,p);request()},
   end(manual){
    Object.assign(ui,old,{guided:false})
    t=before.t;then=0;pose=null
    change=null
    if(!manual)({yaw,pitch,zoom,panX,panY,free,autoPose}=before)
    else if(sense)ui.follow=false
    separate(before.progress);refresh()
   }
  }
 }
 function magnify(f){release();pose=null;zoom=Math.max(.5,Math.min(6,zoom*f));request()}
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
 let handledTouch=false
 function down(e){
  if(e.button!==0&&e.button!==2)return
  const label=e.target.closest('#labels button[data-part]')
  if(!pointers.size)handledTouch=false
  // Mouse and keyboard keep native button clicks. Touch labels and geometry
  // share one stable capture target, even if a moving label is replaced.
  if(e.target!==canvas&&(!label||e.pointerType==='mouse'))return
  if(e.pointerType!=='mouse')handledTouch=true
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,point(e))
  pose=null;hover=null;tooltip.hidden=true
  drag={...point(e),part:label?.dataset.part,moved:pointers.size>1,pan:e.shiftKey||e.button===2,span:pointers.size>1?distance():0}
  canvas.style.cursor='grabbing'
 }
 function move(e){
  if(!pointers.has(e.pointerId)||!drag){
   if(e.target===canvas&&e.pointerType==='mouse'){hover=point(e);request()}
   return
  }
  const old=pointers.get(e.pointerId),dx=e.clientX-old.x,dy=e.clientY-old.y
  pointers.set(e.pointerId,point(e))
  if(pointers.size>2)return
  if(pointers.size===2){
   const span=distance();if(drag.span>3)magnify(span/drag.span);drag.span=span
   panX-=dx/w;panY+=dy/h;drag.moved=true
  }else{
   drag.moved||=Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>4
   if(drag.moved){
    release()
    if(drag.pan){panX-=dx*2/w;panY+=dy*2/h}
    else{yaw-=dx*.009;pitch=Math.max(-1.53,Math.min(1.53,pitch+dy*.009))}
   }
  }
  request()
 }
 function upPointer(e){
  if(!pointers.has(e.pointerId))return
  pointers.delete(e.pointerId)
  if(pointers.size){
   drag.moved=true
   drag.span=pointers.size===2?distance():0
   return
  }
  const tap=drag&&!drag.moved&&e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=5
  const part=drag?.part
  canvas.style.cursor='grab';drag=null
  if(tap){
   const id=part||pick(point(e));if(id)select(id)
  }
 }
 stage.addEventListener('pointerdown',down)
 stage.addEventListener('pointermove',move)
 // Some touch browsers also synthesize a click on the original label.
 // A keyboard activation has detail 0 and must still work.
 stage.addEventListener('click',e=>{
  if(handledTouch&&e.detail&&e.target.closest('#labels button')){
   e.preventDefault();e.stopPropagation()
  }
 },true)
 for(const k of ['pointercancel','lostpointercapture','pointerup'])canvas.addEventListener(k,upPointer)
 function cancelGesture(){
  for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
  pointers.clear();drag=null;hover=null;tooltip.hidden=true;canvas.style.cursor='grab'
 }
 window.addEventListener('blur',cancelGesture)
 canvas.addEventListener('pointerleave',()=>{hover=null;tooltip.hidden=true})
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0013))},{passive:false})
 canvas.onkeydown=e=>{
  if(e.key.startsWith('Arrow'))release()
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?.19:-.19
  else if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch=Math.min(1.5,Math.max(-1.5,pitch+(e.key==='ArrowUp'?.14:-.14)))
  else return
  e.preventDefault();pose=null;request()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture();then=0;request()})
 adjust();refresh()
 return {view,refresh,separate,magnify,seek,request,adjust,parts,defaults,release,guide,software:renderer.software}
}

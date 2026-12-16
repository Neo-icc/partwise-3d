import {createRenderer} from './canvas-renderer.js'
import * as T from 'three'
import { front, rear } from './dimensions.js'
import { createBicycle } from './bicycle.js'
import { createFocus } from './focus.js'

function lightStudio(scene){
  // A small procedural studio light map with soft strips for the clearcoat highlights.
  const width=512,height=256
  const data=new Uint16Array(width*height*4)
  const lights=[
    [ .15,.86, .49,3.0, .64,.13],
    [-.76,.44, .48,2.1, .22,.76],
    [ .75,.16,-.64,3.2, .19,.89],
    [-.12,.78,-.62,4.1, .75,.29],
    [ .94,.23, .25,1.5, .11,.84],
    [ .02,.12, .99,.66, .71,.18]
  ].map(([x,y,z,power,w,h])=>{
    const n=new T.Vector3(x,y,z).normalize()
    const u=new T.Vector3(n.z,0,-n.x).normalize()
    const v=n.clone().cross(u)
    return {n,u,v,power,w,h}
  })
  const dir=new T.Vector3()
  for(let y=0;y<height;y++) for(let x=0;x<width;x++){
    const a=(x/width-.5)*2*Math.PI,b=(y/height-.5)*Math.PI
    dir.set(Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a))
    let f=.1+.23*Math.max(0,dir.y)+.25*Math.max(0,-dir.y)
    for(const {n,u,v,power,w,h} of lights){
      const d=n.dot(dir)
      if(d<.45) continue
      const dx=u.dot(dir)/(w*d), dy=v.dot(dir)/(h*d)
      const m=Math.max(Math.abs(dx),Math.abs(dy))
      if(m<1.15) f+=power*Math.min(1,(1.15-m)*4)
    }
    const i=4*(y*width+x)
    for(let j=0;j<4;j++) data[i+j]=T.DataUtils.toHalfFloat(j===3?1:f)
  }
  const env=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType)
  env.mapping=T.EquirectangularReflectionMapping
  env.needsUpdate=true
  scene.environment=env
  scene.environmentIntensity=.9
  const key=new T.DirectionalLight(0xfff6ee,2.17)
  key.position.set(3,6,4)
  const fill=new T.DirectionalLight(0xe7eeff,1.52)
  fill.position.set(-4,3,-4)
  const rim=new T.DirectionalLight(0xffffff,.77)
  rim.position.set(-2,.5,4)
  scene.add(key,fill,rim)
}

function studioShadows(scene) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  const gradient=ctx.createRadialGradient(128,128,0,128,128,128)
  gradient.addColorStop(0,'rgba(13,17,24,1)')
  gradient.addColorStop(.19,'rgba(13,17,24,.83)')
  gradient.addColorStop(.48,'rgba(13,17,24,.35)')
  gradient.addColorStop(.78,'rgba(13,17,24,.07)')
  gradient.addColorStop(1,'rgba(13,17,24,0)')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,256,256)
  const map=new T.CanvasTexture(canvas)
  const objects=[]
  function shadow(p,w,d,opacity,wheel=null){
    const plane=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
    plane.position.set(...p)
    plane.rotation.x=-Math.PI/2
    scene.add(plane)
    objects.push({plane,opacity,base:plane.position.clone(),wheel})
  }
  shadow([-36,0,-55],2160,735,.138)
  shadow([10,0,0],1760,344,.092)
  for(const p of [front,rear]){
    const which=p===front?'frontWheel':'rearWheel'
    shadow([p[0],0,0],670,213,.21,which)
    shadow([p[0],0,0],355,99,.3,which)
    shadow([p[0],0,0],160,52,.73,which)
  }
  return (nodes,show,elev)=>{
    for(const {plane,opacity,base,wheel} of objects){
      plane.visible=show>0 && elev>0
      plane.material.opacity=opacity*show*Math.min(1,elev*10)
      if(wheel) plane.position.copy(base).add(nodes[wheel].root.position)
    }
  }
}

function samples(node,expanded=false) {
  // Sample once in the assembled coordinate system for perspective-aware fitting.
  const pts=[],v=new T.Vector3()
  node.root.traverse(o=>{
    if(!o.isMesh) return
    if (o.isInstancedMesh) return
    const pos=o.geometry.getAttribute('position')
    const step=Math.max(1,Math.ceil(pos.count/300))
    for(let i=0;i<pos.count;i+=step) {
      v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
      pts.push(v.clone())
    }
  })
  if(['chain','crank','pedals'].includes(node.id)){
    const d=node.dimensions.clone().multiplyScalar(.5)
    if(expanded) d.z+={chain:133,pedals:106,crank:210}[node.id]
    for(let s of [-1,1]) for(let t of [-1,1]) for(let z of [-1,1]){
      pts.push(node.center.clone().add(new T.Vector3(s*d.x,t*d.y,z*d.z)))
    }
  }
  return pts
}

function bounds(points,target,yaw,elev,focal,distance) {
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
  const u=Math.cos(yaw),v=Math.sin(yaw),a=Math.cos(elev),b=Math.sin(elev)
  for(const {samples,offset} of points) for(const p of samples) {
    const x=p.x+offset.x-target.x,y=p.y+offset.y-target.y,z=p.z+offset.z-target.z
    const depth=x*v+z*u,scale=focal/(distance-y*b-depth*a)
    const px=(x*u-z*v)*scale,py=(y*a-depth*b)*scale
    x0=Math.min(px,x0);x1=Math.max(px,x1);y0=Math.min(py,y0);y1=Math.max(py,y1)
  }
  return {w:x1-x0,h:y1-y0,x:(x1+x0)/2,y:(y1+y0)/2}
}
const mix=T.MathUtils.lerp
const clamp=T.MathUtils.clamp
const ease=t=>t*t*(3-2*t)
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
function copyPose(p) {return {...p,center:p.center.clone()}}
function blend(a,b,t) {
  const out={center:a.center.clone().lerp(b.center,t)}
  for(const k of ['yaw','elev','distance','x','y','zoom']) out[k]=mix(a[k],b[k],t)
  return out
}

export function createStudio(canvas,usable,pick,onHover,updatePins,onFrame){
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(19,1,40,35000)
  const renderer=createRenderer(canvas,{WebGLRenderer:T.WebGLRenderer,Matrix4:T.Matrix4,Matrix3:T.Matrix3,BackSide:T.BackSide},false)
  renderer.toneMapping=T.NeutralToneMapping
  renderer.toneMappingExposure=1
  if(!renderer.software)lightStudio(scene)
  const shadow=studioShadows(scene)
  const {nodes,bike,assemble,animate}=createBicycle(scene)
  const all=Object.values(nodes)
  const focusLayer=createFocus(nodes)
  for(const p of all) {
    p.samples=samples(p)
    focusLayer.detailSlide(p.id,1)
    p.root.updateMatrixWorld(true)
    p.spread=samples(p,true)
    focusLayer.detailSlide(null,0)
    p.root.updateMatrixWorld(true)
  }
  let selected=new Set(),xray=true,solo=false,speed=1,mode='drive'
  let panX=0,panY=0,metrics=animate(0)
  let savedState=null
  function highlight(ids,transparent=true,alone=false){
    selected=new Set(ids)
    xray=transparent
    solo=alone
    focusLayer.apply(focus,selected,xray,solo)
    onHover(null)
    requestDraw()
  }
  const movingBounds=all.map(p=>({samples:p.samples,offset:p.root.position}))
  const ray=new T.Raycaster(),mouse=new T.Vector2()
  ray.params.Line.threshold=2
  let width,height,focus=null,progress=0,playing=false,elapsed=0
  let pose,assembled,exploded,lastTime=0,transition=null,animationFrame=null
  let inMotion=false,guided=false
  let hoverPoint=null,hoverFrame=null,area
  const v=new T.Vector3()

  function fit(id,assembly){
    const area=usable.getBoundingClientRect()
    const item=nodes[id]
    const yaw=id?mix(item.yaw??.40,.94,assembly):mix(.354,.21,assembly)
    const elev=id?item.elev??.17:mix(.128,.118,assembly)
    const center=id?item.center.clone():new T.Vector3(0,509,0)
    const focal=height/(2*Math.tan(camera.fov*Math.PI/360))
    const points=id?[{samples:assembly?item.spread:item.samples,offset:new T.Vector3()}]:
      all.map(p=>({samples:p.samples,offset:p.offset.clone().multiplyScalar(assembly)}))
    const size=id?item.dimensions.length():1800+1210*assembly
    let distance=size*3,projected
    for(let i=0;i<6;i++){
      projected=bounds(points,center,yaw,elev,focal,distance)
      const scale=Math.max(projected.w/area.width,projected.h/area.height)
      distance=Math.max(size*.78, distance*scale)
    }
    return {
      center,yaw,elev,zoom:1,distance,
      x:area.left+area.width/2-projected.x,
      y:area.top+area.height/2+projected.y
    }
  }
  function home(){
    area=usable.getBoundingClientRect()
    return blend(assembled,exploded,progress)
  }
  function resize(){
    width=canvas.clientWidth; height=canvas.clientHeight
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1,Math.sqrt(4500000/(width*height))))
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    const last=transition?.target??pose
    transition=null
    assembled=fit(focus,0);exploded=fit(focus,1)
    pose=home()
    if(last) {
      pose.yaw=last.yaw; pose.elev=last.elev; pose.zoom=last.zoom
    }
    requestDraw()
  }
  function tween(target,ms=500){
    if(reduced.matches) {pose=target;transition=null}
    else transition={start:performance.now(),from:copyPose(pose),target,ms}
    requestDraw()
  }
  function inspect(id){
    if(!id&&!focus)return
    if(!focus){
      const {yaw,elev,zoom}=transition?.target??pose
      savedState={progress,elapsed,playing,mode,speed,panX,panY,yaw,elev,zoom}
    }
    focus=id
    transition=null
    if(focus) {
      progress=elapsed=panX=panY=0
      playing=false
    } else {
      ;({progress,elapsed,playing,mode,speed,panX,panY}=savedState)
    }
    hoverPoint=null
    focusLayer.detailSlide(null,0)
    assemble(focus?0:progress)
    metrics=animate(elapsed,focus,mode)
    highlight([])
    assembled=fit(focus,0);exploded=fit(focus,1)
    const target=home()
    if(!focus) {
      const {yaw,elev,zoom}=savedState
      Object.assign(target,{yaw,elev,zoom})
    }
    pose=copyPose(target)
    if(focus){pose.zoom=.84;pose.yaw+=.18;tween(target,360)}
    lastTime=performance.now()
    requestDraw()
  }
  function explode(t) {
    if(transition)pose=transition.target
    const old=home()
    progress=clamp(t,0,1)
    const target=home()
    target.yaw+=pose.yaw-old.yaw
    target.elev+=pose.elev-old.elev
    target.zoom=pose.zoom
    transition=null;pose=target
    if(focus)focusLayer.detailSlide(focus,progress)
    else assemble(progress)
    requestDraw()
  }
  function zoom(factor) {
    if(transition) {pose=transition.target; transition=null}
    pose.zoom=clamp(pose.zoom*factor,.48,5)
    requestDraw()
  }
  function turn(dx,dy){
    if(transition)pose=transition.target
    transition=null
    pose.yaw-=dx*.007
    pose.elev=clamp(pose.elev+dy*.007,-1.48,1.48)
    requestDraw()
  }
  function pan(dx,dy){
    panX=clamp(panX+dx,-width*1.6,width*1.6)
    panY=clamp(panY+dy,-height*1.6,height*1.6)
    requestDraw()
  }
  function reset(){
    panX=panY=0
    const target=home()
    pose.yaw=target.yaw+Math.atan2(Math.sin(pose.yaw-target.yaw),Math.cos(pose.yaw-target.yaw))
    tween(target)
  }
  function hit(x,y){
    mouse.set(x/width*2-1,1-y/height*2)
    ray.setFromCamera(mouse,camera)
    const hits=ray.intersectObject(focus?nodes[focus].root:bike,true)
    const visible=hits.filter(h=>h.object.visible && !h.object.material.map)
    const hit=visible.find(h=>!h.object.userData.faded)??visible[0]
    return hit?.object.userData[focus?'detail':'part']??null
  }
  function showHovered(){
    hoverFrame=null
    if(hoverPoint&&!inMotion){
      const {x,y}=hoverPoint
      onHover(hit(x,y),x,y)
      hoverPoint=null
    }
  }
  // Keep the silhouette inside the free space as the model turns. This adjusts
  // only the camera. An explicit user zoom can still move past the edges.
  function compose(){
    const {distance,elev,yaw,zoom,x,y,center}=pose
    const focal=height/(2*Math.tan(camera.fov*Math.PI/360))
    const points=focus?[{samples:nodes[focus].samples,offset:nodes[focus].root.position}]:movingBounds
    // Use both endpoint silhouettes during a component explosion. Their weighted
    // screen limits provide a stable camera while rotating individual assemblies.
    const b=bounds(points,center,yaw,elev,focal,distance)
    if(focus && progress){
      const out=bounds([{samples:nodes[focus].spread,offset:nodes[focus].root.position}],center,yaw,elev,focal,distance)
      for(const key of ['w','h','x','y']) b[key]=mix(b[key],out[key],progress)
    }
    const scale=Math.min(1,area.width/b.w,area.height/b.h)
    const hx=Math.max(0,(area.width-b.w*scale)/2),hy=Math.max(0,(area.height-b.h*scale)/2)
    const cx=area.left+area.width/2-b.x*scale,cy=area.top+area.height/2+b.y*scale
    const px=clamp(x,cx-hx,cx+hx),py=clamp(y,cy-hy,cy+hy)
    camera.setViewOffset(width,height,width/2-px-panX,height/2-py-panY,width,height)
    camera.zoom=zoom*scale
  }
  function draw(now) {
    animationFrame=null
    const dt=lastTime?clamp((now-lastTime)/1000,0,.20):0
    lastTime=now
    if(playing&&!guided){
      elapsed+=dt*speed
      metrics=animate(elapsed,focus,mode)
    }
    if(transition){
      const t=clamp((now-transition.start)/transition.ms,0,1)
      pose=blend(transition.from,transition.target,ease(t))
      if(t>=1)transition=null
    }
    const {distance,elev,yaw,center}=pose
    // Keep depth precision for the thin painted decals and metal hardware.
    camera.near=distance*.12
    camera.far=distance*3
    compose()
    camera.updateProjectionMatrix()
    camera.position.setFromSphericalCoords(distance,Math.PI/2-elev,yaw).add(center)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    shadow(nodes,focus?0:Math.max(0,1-1.8*progress)*(selected.size&&xray?.13:1),elev)
    renderer.render(scene,camera)
    if(!focus){
      for(const p of all){
        v.copy(p.point).applyMatrix4(p.root.matrixWorld).project(camera)
        p.sx=(v.x+1)*width/2
        p.sy=(1-v.y)*height/2
      }
      updatePins(all,progress)
    }
    v.set(...metrics.link).applyMatrix4(nodes.chain.root.matrixWorld).project(camera)
    onFrame(metrics,(v.x+1)*width/2,(1-v.y)*height/2)
    if(playing&&!guided||transition)requestDraw()
  }
  function requestDraw(){
    if(!animationFrame) animationFrame=requestAnimationFrame(draw)
  }
  const touches=new Map()
  const spread=()=>{
    const [a,b]=touches.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  let start=null,panning=false
  canvas.addEventListener("contextmenu",e=>e.preventDefault())
  canvas.addEventListener('pointerdown',e=>{
    if(!touches.size)panning=e.shiftKey||e.button===2||e.button===1
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
    start={x:e.clientX,y:e.clientY}
    if(touches.size>1)inMotion=true
    hoverPoint=null;onHover(null)
  })
  canvas.addEventListener('pointermove',e=>{
    const x=e.clientX,y=e.clientY
    if(!touches.has(e.pointerId)){
      if(e.pointerType==='mouse') {
        hoverPoint={x,y}
        if(!hoverFrame)hoverFrame=requestAnimationFrame(showHovered)
      }
      return
    }
    const p=touches.get(e.pointerId)
    const d=touches.size===2?spread():0
    touches.set(e.pointerId,{x,y})
    if(Math.hypot(start.x-x,start.y-y)>4) inMotion=true
    if(inMotion) {
      canvas.classList.add('grabbing')
      if(touches.size===1)(panning?pan:turn)(x-p.x,y-p.y)
      else if(touches.size===2&&d>0){
        zoom(spread()/d)
        pan((x-p.x)/2,(y-p.y)/2)
      }
    }
  })
  function release(e) {
    if(!touches.delete(e.pointerId))return
    if(!touches.size) {
      canvas.classList.remove('grabbing')
      if(!inMotion&&!panning&&e.type==='pointerup') {
        const id=hit(e.clientX,e.clientY)
        if(id)pick(id)
      }
      start=null;inMotion=false
    }
  }
  canvas.addEventListener('pointerup',release)
  canvas.addEventListener('pointercancel',release)
  canvas.addEventListener('pointerleave',()=>{hoverPoint=null;onHover(null)})
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    const delta=e.deltaMode?e.deltaY*15:e.deltaY
    zoom(Math.exp(-clamp(delta,-150,150)*.0019))
  },{passive:false})
  window.addEventListener('resize',resize)
  resize()
  function motion(action=mode,run=playing){
    mode=action
    elapsed=0
    playing=run
    lastTime=performance.now()
    metrics=animate(0,focus,mode)
    requestDraw()
  }
  function resetAll(){
    if(focus) inspect(null)
    highlight([])
    explode(0)
    motion('drive',false)
    speed=1
    panX=panY=0
    transition=null
    pose=home()
    requestDraw()
  }
  function guide(){
    const {yaw,elev,zoom}=transition?.target??pose
    const before={elapsed,mode,progress,playing,panX,panY,yaw,elev,zoom}
    guided=true
    playing=true
    explode(0)
    return {
      cue(step,manual){
        const next=step.mode||'drive'
        if(mode!==next)elapsed=0
        mode=next
        if(!manual){
          panX=panY=0
          const target=home()
          if(step.view)[target.yaw,target.elev]=step.view
          target.zoom=.95
          tween(target,570)
        }
      },
      frame(step,p,dt){
        if(step.range)elapsed=mix(step.range[0],step.range[1],p)
        else elapsed+=dt*speed
        metrics=animate(elapsed,focus,mode)
        requestDraw()
      },
      end(manual){
        guided=false
        ;({elapsed,mode,playing}=before)
        metrics=animate(elapsed,focus,mode)
        explode(before.progress)
        if(!manual){
          panX=before.panX;panY=before.panY
          pose=Object.assign(home(),{yaw:before.yaw,elev:before.elev,zoom:before.zoom})
        }
        lastTime=performance.now()
        requestDraw()
      }
    }
  }
  return {inspect,highlight,explode,zoom,pan,reset,resetAll,turn,resize,motion,guide,
    setSpeed(value){speed=value},
    get speed(){return speed},
    get mode(){return mode},
    get progress(){return progress},
    play(state){playing=state;lastTime=performance.now();requestDraw()},
    get playing(){return playing}
  }
}

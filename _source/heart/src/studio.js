import {createRenderer} from '../../src/canvas-renderer.js'
import * as T from 'three'
import {buildHeart,V} from './heart.js'
import {atPoint,sat} from './cycle.js'
import {createFlow} from './flow.js'
export function studio(canvas,area,pick,hover){
 const R=createRenderer(canvas,{WebGLRenderer:T.WebGLRenderer,Matrix4:T.Matrix4,Matrix3:T.Matrix3,BackSide:T.BackSide},true)
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(20,1,1,3000)
 const sun=(color,p,pos)=>{const l=new T.DirectionalLight(color,p);l.position.copy(V(pos));scene.add(l)}
 scene.add(new T.HemisphereLight(0xfffaf7,0xf6c4d4,1.53))
 sun(0xfff8f0,2.08,[-4,6,5]);sun(0xd6e5ff,1.04,[4,1,3]);sun(0xffdbc9,2.5,[2,4,-5]);sun(0xe6efff,1.6,[-2,-1,-3])
 const items=[],ray=new T.Raycaster(),mouse=new T.Vector2()
 const ghost=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,stencilWrite:true,
   stencilFunc:T.EqualStencilFunc,stencilRef:0,stencilZPass:T.IncrementStencilOp,
   vertexShader:`varying float edge;
    #include <common>
    #include <morphtarget_pars_vertex>
    void main(){
      #include <begin_vertex>
      #include <morphtarget_vertex>
      edge=1.-abs(normalize(normalMatrix*normal).z);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
    }`,
   fragmentShader:`varying float edge;void main(){gl_FragColor=vec4(.21,.28,.37,.054+.083*edge*edge);}`})
 function add(id,geo,m,layer,other={}){
   const obj=new T.Mesh(geo,m)
   obj.frustumCulled=false
   m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=T.AlwaysStencilFunc;m.stencilZPass=T.ReplaceStencilOp
   // Keep deformation bounds independent of the current cardiac phase.
   geo.computeBoundingSphere()
   obj.userData={id,layer,original:m,base:m.color.clone(),...other}
   items.push(obj);scene.add(obj);return obj
 }
 buildHeart(add)
 const flow=createFlow(scene,add)
 const axes=new T.Vector3(),center=new T.Vector3()
 let w=0,h=0,active=null,opt={},lastS,box
 const state={yaw:-.085,pitch:.14,zoom:1,x:0,y:0}
 let focusHeight=0,focusCenter=new T.Vector3()
 function home(view='outer'){
   Object.assign(state,{yaw:view==='outer'?-.085:0,pitch:view==='outer'?.14:view==='cut'?.094:0,zoom:1,x:0,y:0})
   if(active!==null&&active>=9&&active<=12){state.pitch=.84;state.yaw=.18}
 }
 function resize(){
   box=area.getBoundingClientRect()
   w=canvas.clientWidth;h=canvas.clientHeight
   R.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3200000/(w*h))))
   R.setSize(w,h,false)
   cam.aspect=w/h
 }
 function fit(id){
   const b=new T.Box3(),tmp=new T.Box3()
   for(const o of items)if(o.userData.id===id&&o.userData.layer!=='circuit'&&o.userData.separate!==false){
     const g=o.geometry
     if(!g.boundingBox)g.computeBoundingBox()
     tmp.copy(g.boundingBox);b.union(tmp)
   }
   if(b.isEmpty())return
   b.getCenter(focusCenter)
   const v=b.getSize(new T.Vector3())
   focusHeight=Math.max(v.y,Math.hypot(v.x,v.z)*.84,v.z,22)*1.32
 }
 function camera(){
   const circuit=opt.view==='loop'&&active===null
   center.set(0,circuit?3:6,0)
   if(active!==null)center.copy(focusCenter)
   const needed=active!==null?focusHeight:circuit?293:169
   const ratio=active!==null?1:circuit?1.07:.79
   const height=needed*h/Math.max(40,box.height)*Math.max(1,ratio*box.height/box.width)
   const dist=height/Math.tan(10*Math.PI/180)*.5
   cam.zoom=state.zoom
   cam.near=Math.max(.1,dist*.21);cam.far=dist*3.5
   cam.position.setFromSphericalCoords(dist,Math.PI/2-state.pitch,state.yaw).add(center)
   cam.lookAt(center)
   cam.setViewOffset(w,h,w/2-(box.left+box.width/2)-state.x,h/2-(box.top+box.height/2)-state.y,w,h)
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function mode(o){
   opt=o
   if(active!==o.focus){active=o.focus;if(active!==null)fit(active)}
   const {view,cut,sel,vision}=opt
   const loop=view==='loop'&&active===null
   const fade=loop?.77:cut
   for(const o of items){
     const d=o.userData,{id,layer,original:m}=d
     const external=layer==='circuit'
     if(!external){
       m.color.copy(d.base)
       if(opt.real){
         if(id===5||id===6)m.color.setHex(layer==='slice'?0xc77888:0x77213a)
         if(id===13&&d.base.getHex()===0x53467b)m.color.setHex(0x671628)
       }
     }
     let show=active!==null?active===id:!external||loop
     if(id<9&&!external){
       const dedicated=active!==null||sel.has(id)&&vision!=='all'
       if(dedicated!==d.separate)show=false
     }
     const muted=active===null&&sel.size>0&&!sel.has(id)&&vision!=='all'
     if(muted&&vision==='solo')show=false
     const front=layer==='front'
     if(front&&fade>=.999)show=false
     if(layer==='slice'&&fade<.001)show=false
     if(front&&id===13&&sel.has(13)&&!loop)show=true
     if(layer==='valve'&&active===null&&!sel.has(id)&&fade===0)show=false
     if(muted&&layer==='valve')show=false
     o.visible=show
     d.faded=muted
     o.material=muted?ghost:m
     const opacity=external?.56:id===13&&(active===13||sel.has(13))?1:loop&&!external&&!sel.has(id)?(front?.08:.29):(front?1-fade:1)
     const trans=opacity<.999
     if(m.transparent!==trans){m.transparent=trans;m.needsUpdate=true}
     m.opacity=opacity;m.depthWrite=!trans
     o.renderOrder=muted?5:front?3:layer==='slice'?1:0
   }
   flow.configure(opt)
 }
 function render(s){
   lastS=s
   for(const obj of items){
     if(!obj.visible||!obj.morphTargetInfluences)continue
     const u=obj.morphTargetInfluences
     if(u.length>=2){u[0]=s.ventricular;u[1]=s.atrial}
     if(obj.userData.gate)u[2]=s[obj.userData.gate]
   }
   const exchange=flow.tick(s)
   camera();R.render(scene,cam)
   return exchange
 }
 function project(point,move=true){
   const p=move?atPoint(point,lastS):point
   axes.set(...p).project(cam)
   return [(axes.x+1)*w*.5,(1-axes.y)*h*.5,axes.z]
 }
 function hit(x,y){
   mouse.set(2*x/w-1,1-2*y/h);ray.setFromCamera(mouse,cam)
   const a=ray.intersectObjects(items.filter(o=>o.visible&&(!o.material.transparent||o.material.opacity>.21||o.userData.faded)),false)
   const o=a.find(i=>!i.object.userData.faded)??a[0]
   return o?.object.userData.id
 }
 function scale(q){state.zoom=T.MathUtils.clamp(state.zoom*q,.44,5)}
 function turn(x,y){state.yaw-=x*.007;state.pitch=T.MathUtils.clamp(state.pitch+y*.007,-1.48,1.48)}
 const pointers=new Map()
 let moving=false,pan=false,st,redraw=()=>{},pending
 const pos=e=>[e.clientX,e.clientY]
 const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
   if(!pointers.size)pan=e.shiftKey||e.button!==0
   canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,st=pos(e))
   if(pointers.size>1)moving=true
   hover();canvas.classList.add('dragging')
 }
 canvas.onpointermove=e=>{
   const [x,y]=pos(e),prev=pointers.get(e.pointerId)
   if(!prev){
     if(e.pointerType==='mouse'&&active===null){
       cancelAnimationFrame(pending)
       pending=requestAnimationFrame(()=>{if(!pointers.size)hover(hit(x,y),x,y)})
     }return
   }
   const dx=x-prev[0],dy=y-prev[1],dist=pointers.size===2?gap():0
   pointers.set(e.pointerId,[x,y])
   if(Math.hypot(x-st[0],y-st[1])>4)moving=true
   if(!moving)return
   if(dist>0||pan){
     if(dist>0)scale(gap()/dist)
     state.x+=dx/pointers.size;state.y+=dy/pointers.size
   }else turn(dx,dy)
   redraw()
 }
 canvas.onpointerup=canvas.onpointercancel=e=>{
   if(!pointers.delete(e.pointerId)||pointers.size)return
   if(!moving&&!pan&&e.type==='pointerup'&&active===null){
     const id=hit(...pos(e));if(id!=null)pick(id)
   }
   moving=false;canvas.classList.remove('dragging')
 }
 canvas.onpointerleave=()=>{cancelAnimationFrame(pending);hover()}
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-Math.sign(e.deltaY)*Math.min(.24,Math.abs(e.deltaY)*.0025)));redraw()}
 resize()
 return {render,project,resize,mode,scale,turn,home,state,request(fn){redraw=fn}}
}

import * as T from 'three'
import {details} from './guide.js'

// Solid geometry claims its screen pixels first. The stencil lets the faint
// context shade each remaining pixel only once, even through stacked gears.
export function createFocus(nodes){
  const ghost=new T.ShaderMaterial({
    transparent:true,depthWrite:false,stencilWrite:true,
    stencilFunc:T.EqualStencilFunc,stencilRef:0,stencilZPass:T.IncrementStencilOp,
    vertexShader:`
      varying float rim;
      void main(){
        vec4 p=vec4(position,1.0);
        vec3 n=normal;
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
          n=mat3(instanceMatrix)*n;
        #endif
        vec4 v=modelViewMatrix*p;
        rim=1.0-abs(dot(normalize(normalMatrix*n),normalize(v.xyz)));
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying float rim;
      void main(){
        gl_FragColor=vec4(0.045,0.11,0.20,0.062+0.038*rim);
      }`
  })
  const meshes=[]
  for(const node of Object.values(nodes)){
    node.root.traverse(o=>{
      if(!o.isMesh)return
      const material=o.material, key=o.userData.detail
      material.stencilWrite=true
      material.stencilFunc=T.AlwaysStencilFunc
      material.stencilRef=1
      material.stencilZPass=T.ReplaceStencilOp
      const info=details[node.id][key]
      if(!info) throw Error('Missing description for '+node.id+'/'+key)
      const rest=o.position.clone(),delta=new T.Vector3(...info[2])
      if(node.id==='pedals'&&key==='platform'){
        // The platform on each side slides outward along its own spindle.
        const center=new T.Box3().setFromObject(o).getCenter(new T.Vector3())
        delta.z*=Math.sign(center.z)||1
      }
      o.userData.part=node.id
      meshes.push({o,material,rest,delta,key,id:node.id})
    })
  }
  function apply(id,selection,xray,solo=false) {
    const active=selection.size>0
    for(const node of Object.values(nodes)) node.root.visible=!id||node.id===id
    for(const item of meshes){
      const {o,key,material}=item
      const selected=selection.has(id?key:item.id)
      const faded=active&&xray&&!selected
      o.material=faded?ghost:material
      o.visible=!(faded&&material.map)&&!(active&&solo&&!selected)
      o.renderOrder=faded?10:0
      o.userData.faded=faded
    }
  }
  function detailSlide(id,progress){
    for(const item of meshes) {
      const {o,rest,delta}=item
      o.position.copy(rest)
      if(id===item.id) o.position.addScaledVector(delta,progress)
    }
  }
  return {apply,detailSlide}
}

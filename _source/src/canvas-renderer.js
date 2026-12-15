// Image-space fallback for the two Partwise studios when GPU rendering is unavailable.
// Left in the scene graph: geometry, morphs, cameras, animation, picking and annotations.
// Each rendered pixel receives the nearest solid fragment and at most one translucent layer.
export function createRenderer(canvas, T, heart = false) {
  const opts = {alpha:true, antialias:true, stencil:true, powerPreference:'high-performance'}
  let gl
  try { gl = canvas.getContext('webgl2', {...opts, depth:true, premultipliedAlpha:true}) } catch {}
  if (gl) {
    canvas.dataset.renderer = 'webgl2'
    return new T.WebGLRenderer({canvas, context:gl, ...opts})
  }
  canvas.dataset.renderer='canvas'
  return software(canvas, T, heart)
}

function software(canvas,T,heart){
  const ctx=canvas.getContext('2d')
  const model=new T.Matrix4(), clip=new T.Matrix4()
  const normal=new T.Matrix3(), instance=new T.Matrix4(), world=new T.Matrix4()
  const textures=new WeakMap()
  let target,color,depth,overlay,overDepth,W,H,ratio=1,verts=new Float32Array(0)
  const display=new Float32Array(4096)
  for(let i=0;i<4096;i++){
    const c=i/4095
    display[i]=255*(c<.0031308?12.92*c:1.055*c**(1/2.4)-.055)
  }
  const gamma=x=>display[Math.max(0,Math.min(4095,x*4095+.5|0))]
  function setSize(w,h){
    const d=Math.min(Math.max(heart?1.35:1.5,ratio),2,Math.sqrt(1850000/(w*h)))
    const width=Math.max(1,Math.round(w*d)),height=Math.max(1,Math.round(h*d))
    if(width===W&&height===H)return
    W=canvas.width=width; H=canvas.height=height
    target=ctx.createImageData(W,H)
    color=new Uint32Array(target.data.buffer)
    depth=new Float32Array(W*H)
    overlay=new Uint32Array(W*H)
    overDepth=new Float32Array(W*H)
  }
  function texture(mat){
    const source=mat.map?.image
    if(!source?.getContext)return null
    if(!textures.has(source)){
      const {width,height}=source
      const data=source.getContext('2d').getImageData(0,0,width,height).data
      textures.set(source,{width,height,rgba:new Uint32Array(data.buffer)})
    }
    return textures.get(source)
  }
  // Barycentric rasterization. Interpolate reciprocal eye depth so that thin spokes,
  // adjacent chain links and valve leaflets are correctly occluded at oblique angles.
  function triangles(indices,count,side,pass,alpha,tex,flat){
    const v=verts, zbuf=pass===1?overDepth:depth, pixels=pass===1?overlay:color
    const isShadow=tex&&alpha<255
    for(let i=0;i<count;i+=3){
      const a=(indices?indices[i]:i)*8,b=(indices?indices[i+1]:i+1)*8,c=(indices?indices[i+2]:i+2)*8
      const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
      const abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay,area=abx*acy-aby*acx
      if(side===0?area>=-1e-6:side===1?area<=1e-6:Math.abs(area)<1e-6)continue
      let left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)))
      if(left>right)continue
      let top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
      if(top>bottom)continue
      const az=v[a+2],bz=v[b+2],cz=v[c+2]
      if(az<=0||bz<=0||cz<=0)continue
      const inv=1/area,ux=acy*inv,uy=-acx*inv,vx=-aby*inv,vy=abx*inv
      let u0=(left-ax)*ux+(top-ay)*uy,v0=(left-ax)*vx+(top-ay)*vy
      for(let y=top;y<=bottom;y++,u0+=uy,v0+=vy){
        let u=u0,t=v0,j=y*W+left
        for(let x=left;x<=right;x++,u+=ux,t+=vx,j++){
          if(u<-.00001||t<-.00001||u+t>1.00001)continue
          const s=1-u-t
          const z=az*s+bz*u+cz*t
          if(pass===2){
            if(depth[j]!==0||pixels[j]!==0)continue
            pixels[j]=((heart?22:20)+Math.floor(v[a+3]*12))<<24|0x5c4431
            continue
          }
          if(pass!==3 && ((!isShadow&&z<=zbuf[j])||pass===1&&z<depth[j]))continue
          if(tex){
            const ix=Math.floor(Math.min(.999999,Math.max(0,v[a+6]*s+v[b+6]*u+v[c+6]*t))*tex.width)
            const iy=Math.floor(Math.min(.999999,Math.max(0,1-(v[a+7]*s+v[b+7]*u+v[c+7]*t)))*tex.height)
            const sample=tex.rgba[iy*tex.width+ix]
            const ta=(sample>>>24)*alpha/255
            if(ta<2||isShadow&&ta<=(pixels[j]>>>24))continue
            pixels[j]=(ta<<24)|(sample&0xffffff)
          }else if(flat){
            pixels[j]=flat
          }else{
            const r=v[a+3]*s+v[b+3]*u+v[c+3]*t
            const g=v[a+4]*s+v[b+4]*u+v[c+4]*t
            const bl=v[a+5]*s+v[b+5]*u+v[c+5]*t
            pixels[j]=(alpha<<24)|(bl<<16)|(g<<8)|r
          }
          zbuf[j]=z
        }
      }
    }
  }
  function projectObject(obj,camera,pass){
    const geo=obj.geometry,mat=obj.material
    const positions=geo.attributes.position, p=positions.array, n=geo.attributes.normal?.array
    if(verts.length<positions.count*8)verts=new Float32Array((positions.count+128)*8)
    const v=verts
    const vertexColors=mat.vertexColors&&geo.attributes.color?.array
    const morph=geo.morphAttributes.position, weights=obj.morphTargetInfluences
    const d0=morph?.[0]?.array,d1=morph?.[1]?.array,d2=morph?.[2]?.array
    const f0=weights?.[0]||0,f1=weights?.[1]||0,f2=weights?.[2]||0
    const tex=texture(mat),uv=tex&&geo.attributes.uv?.array
    const count=obj.isInstancedMesh?obj.count:1, indices=geo.index?.array
    const alpha=Math.round(255*mat.opacity), gloss=mat.metalness||0
    const basic=mat.isMeshBasicMaterial
    const tint=mat.color,ic=obj.instanceColor?.array
    const flipped=mat.side===T.BackSide?-1:1
    for(let k=0;k<count;k++){
      if(obj.isInstancedMesh){
        instance.fromArray(obj.instanceMatrix.array,k*16)
        world.multiplyMatrices(obj.matrixWorld,instance)
      }else world.copy(obj.matrixWorld)
      model.multiplyMatrices(camera.matrixWorldInverse,world)
      clip.multiplyMatrices(camera.projectionMatrix,model)
      const m=clip.elements,b=normal.getNormalMatrix(model).elements
      const cr=tint?tint.r*(ic?ic[k*3]:1):0,cg=tint?tint.g*(ic?ic[k*3+1]:1):0,cb=tint?tint.b*(ic?ic[k*3+2]:1):0
      const flat=basic?(alpha<<24)|(gamma(cb)<<16)|(gamma(cg)<<8)|gamma(cr):0
      for(let j=0,q=0,i=0;j<p.length;j+=3,q+=8,i+=2){
        let x=p[j],y=p[j+1],z=p[j+2]
        if(d0){
          x+=d0[j]*f0+d1[j]*f1;y+=d0[j+1]*f0+d1[j+1]*f1;z+=d0[j+2]*f0+d1[j+2]*f1
          if(d2){x+=d2[j]*f2;y+=d2[j+1]*f2;z+=d2[j+2]*f2}
        }
        const iw=1/(m[3]*x+m[7]*y+m[11]*z+m[15])
        v[q]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*iw)*W*.5-.5
        v[q+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*iw)*H*.5-.5
        v[q+2]=iw
        if(uv){v[q+6]=uv[i];v[q+7]=uv[i+1];continue}
        if(basic||!n)continue
        const nx=n[j],ny=n[j+1],nz=n[j+2]
        let a=b[0]*nx+b[3]*ny+b[6]*nz,h=b[1]*nx+b[4]*ny+b[7]*nz,d=b[2]*nx+b[5]*ny+b[8]*nz
        const len=flipped/Math.sqrt(a*a+h*h+d*d+1e-20)
        a*=len;h*=len;d*=len
        if(pass===2){v[q+3]=1-Math.abs(d);continue}
        const key=Math.max(0,-.44*a+.68*h+.58*d),fill=Math.max(0,.77*a+.53*h+.34*d)
        const rim=1-Math.min(1,Math.abs(d)),rim2=rim*rim
        let spec=Math.max(0,-.254*a+.391*h+.884*d)
        spec*=spec;spec*=spec;spec*=spec;spec*=spec;spec*=spec
        const shine=(heart?.19:.145+gloss*.39)*spec*spec+rim2*rim2*(heart?.074:.032+gloss*.2)
        const illumination=(heart?.36:.42)+.65*key+.24*fill+.16*h
        const r=cr*illumination*(vertexColors?vertexColors[j]:1)+shine
        const g=cg*illumination*(vertexColors?vertexColors[j+1]:1)+shine
        const blue=cb*illumination*(vertexColors?vertexColors[j+2]:1)+shine*1.08
        v[q+3]=gamma(r);v[q+4]=gamma(g);v[q+5]=gamma(blue)
      }
      if(obj.isLine){
        const rgba=(alpha<<24)|(gamma(cb)<<16)|(gamma(cg)<<8)|gamma(cr)
        for(let j=8;j<positions.count*8;j+=8){
          const x=v[j-8],y=v[j-7],z=v[j-6],dx=v[j]-x,dy=v[j+1]-y,dz=v[j+2]-z
          const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)))
          for(let t=0;t<=steps;t++){
            const f=t/(steps||1),px=Math.round(x+dx*f),py=Math.round(y+dy*f),i=py*W+px
            if(px>=0&&px<W&&py>=0&&py<H&&depth[i]<z+dz*f&&overDepth[i]<z+dz*f){overlay[i]=rgba;overDepth[i]=z+dz*f}
          }
        }
      }else{
        triangles(indices,indices?indices.length:positions.count,mat.side,pass,alpha,tex,flat)
      }
    }
  }
  function render(scene,camera){
    scene.updateMatrixWorld();camera.updateMatrixWorld()
    color.fill(0);depth.fill(0);overlay.fill(0);overDepth.fill(0)
    const groups=[[],[],[],[]]
    scene.traverseVisible(o=>{
      if(!o.isMesh&&!o.isLine)return
      const m=o.material
      if(!m.visible||m.opacity===0)return
      const pass=o.userData.faded?2:!m.depthTest?3:m.transparent||o.isLine?1:0
      groups[pass].push(o)
    })
    for(const pass of [0,2,1])for(const o of groups[pass])projectObject(o,camera,pass)
    if(groups[1].length)for(let i=0;i<color.length;i++){
      const top=overlay[i]
      if(!top)continue
      const old=color[i]
      if(!old){color[i]=top;continue}
      const a=top>>>24,b=(old>>>24)*(255-a)/255,sa=a+b
      const r=((top&255)*a+(old&255)*b)/sa
      const g=(((top>>>8)&255)*a+((old>>>8)&255)*b)/sa
      const blue=(((top>>>16)&255)*a+((old>>>16)&255)*b)/sa
      color[i]=((sa+.5)<<24)|(blue<<16)|(g<<8)|r
    }
    for(const o of groups[3].sort((a,b)=>a.renderOrder-b.renderOrder))projectObject(o,camera,3)
    ctx.putImageData(target,0,0)
  }
  return {setPixelRatio(d){ratio=d},setSize,render,software:true}
}

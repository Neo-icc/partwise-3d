import * as T from 'three'
export function lightStudio(scene){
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

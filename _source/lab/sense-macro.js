import {T,group,ink,mat,mesh,rod,egg,tube,hoop,cyl} from './kit.js'
// A camera-relative magnifier. The cells are a second 3D scale, so they do
// not take part in the millimetre assembly, silhouette fit or hit-testing.
export function magnifier(id,scene,stage){
 const root=group(scene),obj=group(root)
 const tag=document.createElement('span')
 tag.id='microKey';tag.hidden=true;stage.append(tag)
 root.visible=false
 const eye=id==='eye'
 mesh(root,new T.CircleGeometry(1,80),ink('#102d43'),[0,0,-.32])
 hoop(root,'#d9ecf0',[0,0,-.324],1,.019,'z')
 const aqua=mat('#75d8d0',.07,.34),yellow=mat('#ffc46a',.1,.28)
 const purple=mat('#d476b7',.1,.43),lilac=mat('#829fcd',.04,.45)
 const tip=ink('#fff8b3'),pulses=[]
 const dot=(r,c)=>egg(obj,c,[0,0,0],[r,r,r],9)
 const beads=Array.from({length:5},()=>dot(.035,tip))
 let animate
 if(eye){
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.303,cone=i>=2,c=cone?yellow:aqua
   const block=group(obj,x,0,.02)
   cyl(block,c,[0,.336,0],.081,.555,cone?.018:.081,14)
   for(let j=0;j<=8;j++){
    const r=cone?.084-.0074*j:.085
    hoop(block,c,[0,.092+j*.062,0],r,.0087)
   }
   egg(block,c,[0,-.036,0],[.114,.17,.104])
   rod(block,c,[0,-.13,0],[0,-.4,0],.039)
   egg(block,lilac,[0,-.253,0],[.082,.108,.079])
   egg(block,c,[0,-.43,0],[.109,.065,.077])
   tube(block,purple,[[-.055,-.533,0],[0,-.576,.035],[.055,-.533,0]],.023,9)
   rod(block,purple,[0,-.57,0],[0,-.638,0],.023)
   pulses.push(dot(.016,tip))
  }
  animate=(o,time)=>{
   const f=o.light/100
   // Light comes through the inner retina towards the outer segments.
   for(const [i,p] of beads.entries()){
    const v=(time*.69+i*.293)%1,x=(i%4-1.5)*.303
    p.position.set(x+.048*Math.cos(time*5+i),-.567+v*1.14,.156)
    p.visible=i<2||f>.17+i*.068
   }
   pulses.forEach((p,i)=>{
    const u=(time*1.72+i*.17)%1
    p.position.set((i-1.5)*.303,-.478-.084*u,.046)
    p.visible=u<1-f*.78
   })
  }
 }else{
  // Hair bundle, ribbon synapse and one afferent nerve terminal.
  egg(obj,aqua,[0,-.066,.003],[.43,.35,.236],31)
  egg(obj,lilac,[-.106,-.082,.211],[.142,.135,.049],16)
  rod(obj,aqua,[-.38,.15,0],[.38,.15,0],.055,.055,11)
  const hairs=[]
  for(let i=-3;i<=3;i++){
   const g=group(obj,i*.107,.166,.04)
   const len=.342+.058*i
   cyl(g,yellow,[0,len/2,0],.033,len,.047,10)
   egg(g,yellow,[0,len,0],[.047,.04,.047],8)
   hairs.push(g)
  }
  egg(obj,purple,[.072,-.558,0],[.295,.068,.17],20)
  tube(obj,purple,[[.09,-.566,0],[.33,-.588,0],[.52,-.505,0],[.675,-.378,0]],.05,20)
  const ion=[dot(.031,tip),dot(.027,tip),dot(.028,tip)]
  const spike=dot(.045,ink('#ffc0f1'))
  animate=(o,time)=>{
   const open=(1+o.wave)*.5
   for(const strand of hairs)strand.rotation.z=-.55*o.wave*o.gain
   ion.forEach((p,i)=>{
    const u=(time*2.15+i*.333)%1
    p.position.set(.108*i-.098+.14*o.wave*o.gain,.65-.48*u,.142)
    p.visible=o.gain>0&&open>.4
   })
   for(const [i,p]of beads.entries()){
    const u=(time*2.7+i*.223)%1
    p.position.set(-.108+.08*i,-.365-.155*u,.077)
    p.visible=o.gain>0&&u<.14+o.gain*open
   }
   const v=(time*1.97)%1
   spike.position.set(.12+.56*v,-.56+.194*v*v,.104)
   spike.visible=o.gain>0&&v<.38+o.gain
  }
 }
 return (ui,o,t,camera,w,h,dist)=>{
  const show=(eye?(ui.mode===4||ui.mode===5&&t<.46):ui.mode===5&&t<.79)&&!ui.chosen.size&&ui.energy&&ui.section&&ui.explode===0
  const r=Math.min(w*.209,h*.214,134)
  root.visible=!!show&&r>40;tag.hidden=!root.visible
  if(!root.visible){ui.inset=null;return}
  const label=eye?['左 · 视杆　右 · 视锥','Rods  /  Cones']:['毛束与突触','Hair bundle']
  const s=label[document.documentElement.lang==='en'?1:0]
  if(tag.textContent!==s)tag.textContent=s
  const x=r+Math.min(w*.045,29),y=r+Math.min(27,h*.065)
  ui.inset={x,y,r:r+10}
  const d=dist*.138,pixel=d*2*Math.tan(camera.fov*Math.PI/360)/h
  root.position.set((x-w/2)*pixel,(h/2-y)*pixel,-d).applyQuaternion(camera.quaternion).add(camera.position)
  root.quaternion.copy(camera.quaternion)
  root.scale.setScalar(pixel*r)
  obj.rotation.y=.21*Math.sin(t*6.28)
  obj.rotation.x=.115
  animate(o,t*ui.duration())
  tag.style.left=x+'px';tag.style.top=(y+r*.94)+'px'
  tag.style.fontSize=Math.max(10,Math.min(13,r*.136))+'px'
 }
}

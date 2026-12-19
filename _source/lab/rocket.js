import {T,tau,V,mat,ink,group,box,egg,rod,hoop,tube,shell,cyl,model} from './kit.js'
import {rad,ramp,earth,orbit} from './physics.js'
const white=mat(0xf2f1e9,.14,.39),alloy=mat(0xa2b4c3,.73,.26),carbon=0x192735,red=0xe84128,gold=mat(0xeaa344,.71,.32)
export function create(scene){
 const kit=model(scene),{part,pin,assembly,effects}=kit
 const panels=[],shells=[],fluids=[],gimbals=[],plumes=[]
 const fairing=part('fairing',[0,25,2.3],[0,11,0])
 const payload=part('payload',[0,21,1.1],[7,6,0])
 const adapter=part('adapter',[0,17.9,1.4],[0,3,0])
 const upper=part('upper',[0,11.7,2],[0,2,0])
 const upperTank=part('upperTank',[0,14,1.8],[7,1,0])
 const vac=part('vac',[0,5.4,1.5],[0,0,5])
 const ring=part('ring',[0,5,2],[-6,0,0])
 const lower=part('lower',[0,-10,2],[0,-1,0])
 const oxygen=part('oxygen',[0,-3,1.7],[7,0,0])
 const fuel=part('fuel',[0,-17,1.7],[7,-3,0])
 const chamber=part('chamber',[0,-22,1.3],[0,-4,0])
 const nozzle=part('nozzle',[0,-24.6,1.81],[0,-8,0])
 const gimbal=part('gimbal',[0,-21.5,1.6],[-6,-3,0])
 // All heights refer to one longitudinal station table. The interstage overlaps the vacuum bell only radially.
 for(const s of [-1,1]){
  const g=group(fairing);shells.push([g,s]);g.userData.skin=s>0
  shell(g,white,[[17.2,2],[18.74,2.66],[24.4,2.66],[25.7,2.55],[27,2.18],[28,1.72],[29,1.06],[29.7,.39],[29.86,.01]],'y',s<0?Math.PI:0,Math.PI)
  for(const y of [19.1,19.43,23.7])
   shell(g,y<19.4?red:alloy,[[y,2.683],[y+(y<19.4?.24:.098),2.683]],'y',s<0?Math.PI:0,Math.PI)
  for(let i=0;i<3;i++)box(g,red,[0,21.03+i*.56,2.665*s],[1.28,.32,.05]).rotation.z=.38
  let previous=group(payload,1.1*s,21.49,0)
  for(let k=0;k<3;k++){
   const panel=group(previous,k?1.37*s:0,0,0)
   panels.push([panel,s,k]);previous=panel
   box(panel,0x194b97,[s*(.69),0,0],[1.31,1.89,.092])
   for(let j=0;j<=4;j++)box(panel,alloy,[s*(.041+j*.324),0,0],[.023,1.89,.11])
   for(let j=0;j<=5;j++)box(panel,alloy,[s*(.68),-.94+j*.375,0],[1.35,.018,.11])
  }
 }
 box(payload,gold,[0,21.14,0],[2.02,2.69,1.98])
 box(payload,carbon,[0,21,.992],[1.31,1.37,.12])
 for(const y of [19.81,22.42])box(payload,alloy,[0,y,0],[2.06,.16,2])
 cyl(payload,white,[0,22.86,0],.43,.78,1.04)
 cyl(payload,carbon,[0,23.28,0],.97,.04)
 rod(payload,alloy,[0,23,0],[0,23.9,0],.06)
 egg(payload,gold,[0,23.93,0],[.17,.17,.17])
 cyl(adapter,carbon,[0,18.46,0],1.92,2.52,.87)
 for(let i=0;i<12;i++){
  const c=Math.cos(i*tau/12),s=Math.sin(i*tau/12)
  rod(adapter,alloy,[1.94*c,17.24,1.94*s],[.88*c,19.69,.88*s],.045)
 }
 function barrel(p,start,end,col){
  for(const s of [-1,1]){
   const g=group(p);g.userData.skin=s>0
   shell(g,col,[[start,2],[end,2]],'y',s<0?Math.PI:0,Math.PI)
  }
  for(const y of [start+.07,end-.07])hoop(p,alloy,[0,y,0],1.99,.07)
 }
 barrel(lower,-20.9,2.7,white);barrel(upper,7.48,17.2,white);barrel(ring,2.7,7.48,carbon)
 for(const y of [-20.8,-20.46,-12.4,1,1.38,8.3,16.85]){
  const h=y===1?.36:.12
  barrel(y>7?upper:lower,y,y+h,red)
 }
 for(const s of [-1,1]){
  box(lower,alloy,[2.02*s,-9.1,0],[.12,23.44,.21])
  box(lower,carbon,[0,-3.01,2*s],[.36,4.62,.043])
  for(let i=0;i<3;i++)box(lower,red,[0,-8.9+.79*i,2*s],[1.55,.49,.044]).rotation.z=.39
 }
 function tank(p,l,h,c,key){
  const r=1.8,b=.68
  const skin=shell(p,mat(0xcde7ed,.1,.36,.18),[[l,.01],[l+.23,1.24],[l+b,r],[h-b,r],[h-.23,1.24],[h,.01]])
  for(const z of [l+b,h-b])hoop(p,alloy,[0,z,0],r,.06)
  const liquid=cyl(p,c,[0,(l+h)/2,0],1.77,h-l-2*b)
  fluids.push({liquid,key,l:l+b,H:h-l-2*b})
  rod(p,alloy,[1.88,l,0],[1.88,h,0],.067)
 }
 tank(oxygen,-12.3,2.62,0x279fda,1);tank(fuel,-20.82,-12.4,0xea952f,1)
 tank(upperTank,11.44,17.16,0x279fda,2);tank(upperTank,7.55,11.4,0xd98a33,2)
 for(let i=0;i<16;i++){
  const a=tau*i/16
  rod(ring,alloy,[1.95*Math.cos(a),2.78,1.95*Math.sin(a)],[1.95*Math.cos(a),7.4,1.95*Math.sin(a)],.045)
 }
 function jet(parent,q,second){
  const g=group(parent,...q)
  const bell=group(g)
  const boost=second?2.91:1
  shell(bell,alloy,[[-2.92,.498],[-2.29,.459],[-1.86,.38],[-1.33,.218],[-1.21,.165],[-.98,.232]],'y')
  shell(bell,carbon,[[-2.93,.478],[-2.29,.437],[-1.86,.35],[-1.33,.198],[-1.2,.14]],'y')
  bell.scale.set(boost,second?1.49:1,boost)
  for(const [y,r] of [[-2.91,.5],[-2.44,.473],[-1.81,.366],[-1.04,.217]])hoop(bell,carbon,[0,y,0],r,.033)
  const fx=group(g,0,second?-4.31:-2.86,0)
  const plume=shell(fx,ink(0xff8320,.42),[[-8,.01],[-4,.47],[-1,.61],[0,.42]])
  const core=shell(fx,ink(0xffdb79,.88),[[-5,.01],[-1.2,.43],[0,.36]])
  shell(fx,ink(0xfff6da),[[-2.55,.01],[0,.34]])
  fx.traverse(o=>o.userData.fx=true)
  plumes.push({fx,second,boost,plume,core})
  return g
 }
 for(let i=-1;i<8;i++){
  const x=i<0?0:1.364*Math.sin(i*tau/8),z=i<0?0:1.364*Math.cos(i*tau/8)
  const pos=[x,-21.21,z]
  const a=group(chamber,...pos)
  cyl(a,0x8c5543,[0,-.52,0],.24,1.1)
  for(let j=0;j<4;j++)hoop(a,alloy,[0,-.15-.22*j,0],.25,.041)
  const b=jet(nozzle,pos,false)
  gimbals.push(a,b)
  egg(gimbal,carbon,pos,[.32,.39,.32])
  rod(gimbal,alloy,[x+.33,-20.82,z],[x+.22,-21.47,z],.062)
 }
 jet(vac,[0,7.5,0],true)
 cyl(vac,carbon,[0,6.73,0],.49,1.54)
 for(let i=0;i<5;i++)hoop(vac,gold,[0,6.23+.21*i,0],.5,.066)
 pin('fairing',shells[0][0],[0,24,-2.6])
 pin('nozzle',gimbals[3],[0,-2.51,.4])
 const earthGroup=group(effects)
 const world=group(earthGroup)
 const R=earth/300
 egg(world,mat(0x175898,.08,.66),[0,0,0],[R,R,R],56)
 egg(world,ink(0x3fbcfa,.115),[0,0,0],[R+.49,R+.49,R+.49],48)
 // Meridian grid is independent of the orbital plane.
 for(let i=0;i<9;i++)hoop(world,ink(0x609dc4),[0,0,0],R+.072,.041,'z').rotation.y=i*Math.PI/9
 for(let i=-6;i<=6;i++){
  const a=i*.21
  hoop(world,ink(0x609dc4),[0,R*Math.sin(a),0],R*Math.cos(a)+.085,.043)
 }
 const trace=group(earthGroup)
 let last=-1,track
 function update(o,p,t,ui,show){
  const {u,release,split,deploy,tilt,space}=o
  earthGroup.visible=space
  const staticPose=ui.mode<0&&!ui.playing&&p===0
  assembly.rotation.z=space||ui.chosen.size&&ui.visibility==='solo'?0:staticPose?(ui.aspect<1?-.4:-1.12):-tilt*rad
  for(const name of ['lower','oxygen','fuel','ring','gimbal','nozzle','chamber']){
   const g=kit.ids[name].body
   g.position.set(3*release,-release*23,0)
   g.visible=!space&&(release<1||ui.chosen.has(name))&&!o.test
  }
  for(const id of ['adapter','upper','vac','upperTank'])kit.ids[id].body.visible=!space
  fairing.visible=!o.test&&!space&&(split<1||ui.chosen.has('fairing'))
  shells.forEach(([g,s])=>{
    g.position.set(s*5*split,-split*3,s*9*split);g.rotation.x=.15*s*split
  })
  for(const {liquid,l,H,key} of fluids){
   liquid.scale.y=Math.max(.012,key===1?o.fuel1:o.fuel2)
   liquid.position.y=l+H*liquid.scale.y/2
  }
  panels.forEach(([panel,s,k])=>panel.rotation.y=s*(1-o.panels)*1.44*[1,-2,2][k])
  for(const g of gimbals)g.rotation.z=rad*3*Math.sin(tau*2*u)*o.first
  plumes.forEach(({fx,second,boost},i)=>{
   const f=second?o.second:o.first
   fx.visible=show&&f>.002&&!space
   fx.scale.setScalar(boost*(1.28-.28*o.pressure));fx.scale.y=f*(second?2:1)*(.91+.08*Math.sin(41*t+i))
  })
  payload.position.set(0,12*deploy,0);payload.scale.setScalar(1)
  if(space){
   const speed=ui.params.orbit
   if(speed!==last){
    last=speed;track=orbit(speed)
    if(trace.children[0])trace.children[0].geometry.dispose()
    trace.clear()
    tube(trace,ink(track.impact?0xff9949:0x3ccec1),track.pts.map(([x,y])=>[x/300,y/300,0]),.115,200)
   }
   const f=p*(track.pts.length-1),i=Math.min(track.pts.length-2,Math.floor(f))
   const a=track.pts[i],b=track.pts[i+1]
   const x=(a[0]+(b[0]-a[0])*(f-i))/300,y=(a[1]+(b[1]-a[1])*(f-i))/300
   payload.scale.setScalar(.42)
   payload.position.set(x,y-21.5*.42,0)
   trace.visible=show;world.rotation.y=t*.04
   panels.forEach(([g])=>g.rotation.y=0)
   o.orbit=track
  }
 }
 return {...kit,panels,gimbals,update,defaults:[.09,.19],span:55}
}

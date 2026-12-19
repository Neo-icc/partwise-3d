import {T,tau,V,mat,ink,group,box,egg,rod,hoop,tube,shell,mesh,surface,model} from './kit.js'
import {rad,ramp} from './physics.js'
const snow=mat(0xe5ecf1,.26,.31),steel=mat(0xb0bac7,.68,.27),dark=0x182934,navy=0x163750,red=0xda3924,amber=0xf99436
// A 37.6 m single-aisle twin. Wing stations in metres from the aircraft centreline.
export function station(z,u,tail=false){
 const s=tail?(z-.55)/5.7:(z-1.47)/16.43
 const c=tail?4.48-3.03*s:7.05-5.44*s
 return [(tail?11.76:-4.48)+(tail?3.65:8.55)*s+u*c,(tail?1.23:-.86)+(tail?.9:1.47)*s,c]
}
export function create(scene){
 const kit=model(scene),{part,pin,assembly,effects,trail}=kit
 const body=part('body',[3,1.9,0],[0,3,0]),cockpit=part('cockpit',[-16.04,1.16,.86],[-6,4,0])
 const wing=part('wing',[.1,-.03,7],[0,-2,1]),flap=part('flap',[3,0,5],[0,-5,0])
 const aileron=part('aileron',[5,0,14],[4,1,0]),spoiler=part('spoiler',[1,0,7],[0,4,2])
 const nac=part('nacelle',[-3.4,-1.6,5.8],[-3,-7,0]),fan=part('fan',[-4,-2,6],[-8,-7,0])
 const rev=part('reverse',[-1.6,-2,6.8],[2,-7,0])
 const tail=part('tail',[14,1.9,3],[5,4,0]),elev=part('elevator',[16,1.6,4],[9,2,0])
 const fin=part('fin',[14,5,0],[0,8,0]),rudder=part('rudder',[16,5,0],[5,8,0])
 const gear=part('gear',[-12,-3.9,0],[0,-9,0])
 const skin=group(body);skin.userData.skin=true
 shell(skin,snow,[[-18.8,.01,-.63],[-18.62,.44,-.59],[-18.15,.89,-.48],[-17.35,1.24,-.34],[-16.55,1.46,-.19],[-15.5,1.78,-.06],[-14,1.96],[-12,1.98],[9.2,1.98],[11,1.92,.05],[13,1.58,.35],[15,1.12,.76],[17,.71,1.09],[18.7,.24,1.35],[18.8,.01,1.35]],'x')
 shell(skin,navy,[[-17.5,1.216,-.33],[-16.55,1.478,-.19],[-15.5,1.8,-.06],[-14,1.974],[-12,1.994],[9.2,1.994],[11,1.935,.05],[13,1.6,.35],[15,1.14,.76]],'x',1.98,tau-3.96)
 box(body,0x9aa5b4,[-1,-.63,0],[25,.12,3.62])
 const fanRot=[],wheels=[],hinges=[],sleeves=[],pressures=[]
 const front=group(gear,-12.2,-1.43,0)
 for(const s of [-1,1]){
  // Match the radius and centreline on every fuselage station. The front
  // panes wrap around the nose without floating above the compound curve.
  const glass=[[-17.35,1.24,-.34],[-16.55,1.46,-.19],[-15.5,1.78,-.06],[-14,1.96,0]]
  for(const [lo,hi] of [[.025,.52],[.553,.88],[.916,1.19]]){
   surface(cockpit,dark,10,6,(u,v)=>{
    const angle=lo+u*(hi-lo)
    const x=-17.15+1.21*angle+.88*v
    const i=glass.findIndex(q=>q[0]>=x),[x1,r1,h1]=glass[i-1],[x2,r2,h2]=glass[i]
    const f=(x-x1)/(x2-x1),r=r1+f*(r2-r1)+.021,h=h1+f*(h2-h1)
    const phi=angle*(.94+.17*v)
    return [x,h+Math.cos(phi)*r,Math.sin(phi)*r*s]
   })
  }
  for(let j=0;j<32;j++){
   const x=-11.45+j*.65
   if(j===15||j===16)continue
   egg(skin,navy,[x,.39,s*1.93],[.155,.228,.061],10)
   box(body,0x425c76,[x,-.12,s*1.08],[.17,.86,.95]).rotation.z=-.13
  }
  for(const x of [-12.79,-1.7,9.69]){
   box(skin,steel,[x,.29,1.94*s],[.91,1.69,.085])
   box(skin,snow,[x,.29,1.96*s],[.82,1.6,.086])
   box(skin,red,[x,.89,2.02*s],[.55,.09,.05])
  }
  // All moving surfaces share the swept hinge line with the fixed skin.
  function panel(parent,lo,hi,u0,u1,c,move='',stab=false,raised=false){
   const at=(z,u)=>{const [x,y,ch]=station(z,u,stab);return [x,y+(raised?.061*ch:0),s*z]}
   const a=V(...at(lo,u0)),b=V(...at(hi,u0))
   const node=group(parent,...a.toArray())
   if(move){
    const axis=b.clone().sub(a).normalize().multiplyScalar(s)
    hinges.push({node,axis,move,s})
    if(s===1)pin(move,node,b.clone().sub(a).multiplyScalar(.48).toArray())
   }
   for(const side of [-1,1]){
    surface(node,c,1,18,(v,t)=>{
     const u=u0+t*(u1-u0),z=lo+v*(hi-lo)
     const [x,y,ch]=station(z,u,stab)
     const half=ch*.5*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4)
     return [x-a.x,y+ch*.012*Math.sin(Math.PI*u)+half*(raised?1:side)+(raised?.018+side*.011:0)-a.y,s*z-a.z]
    })
   }
   for(const edge of [lo,hi])if(!raised){
    surface(node,c,1,18,(f,t)=>{
     const u=u0+t*(u1-u0),[x,y,ch]=station(edge,u,stab)
     const half=ch*.5*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4)
     return [x-a.x,y+ch*.012*Math.sin(Math.PI*u)+half*(2*f-1)-a.y,s*edge-a.z]
    })
   }
   for(const edge of [u0,u1])if(edge>0&&edge<1&&!raised){
    const [x,y,ch]=station(lo,edge,stab),[X,Y,C]=station(hi,edge,stab)
    const thick=.5*(.2969*Math.sqrt(edge)-.126*edge-.3516*edge**2+.2843*edge**3-.1036*edge**4)
    surface(node,c,1,1,(f,t)=>[(f?X:x)-a.x,(f?Y:y)+(f?C:ch)*(.012*Math.sin(Math.PI*edge)+(2*t-1)*thick)-a.y,s*(f?hi:lo)-a.z])
   }
   return node
  }
  panel(wing,1.47,17.9,0,.734,snow)
  panel(wing,1.47,17.9,0,.065,steel,'',false,true)
  panel(flap,1.97,11.64,.734,1,0xacbdc9,'flap')
  panel(aileron,11.64,17.9,.734,1,0x869eaf,'aileron')
  for(let j=0;j<4;j++)panel(spoiler,3.2+2.1*j,5.23+2.1*j,.51,.723,0xb6c8d4,'spoiler',false,true)
  panel(tail,.55,6.25,0,.7,snow,'',true)
  panel(elev,.55,6.25,.7,1,0x97b0c5,'elevator',true)
  const tip=station(17.9,0)
  surface(wing,red,1,1,(t,u)=>[tip[0]+1.25*t+(1.61-t)*u,tip[1]+1.73*t,s*(17.9+.21*t)])
  egg(wing,ink(s===1?0xff4633:0x02cf8e),[4.11,.65,17.9*s],[.15,.09,.09])
  const pressure=mat(0x149ccb,.05,.56,.42);pressures.push(pressure)
  panel(wing,1.98,17.88,.075,.51,pressure,'',false,true)
  const z=5.72*s
  const pod=group(nac,-2.97,-2.35,z)
  box(pod,steel,[1.07,1.28,0],[2.7,1.35,.39]).rotation.z=.16
  const cowling=group(pod);cowling.userData.skin=true
  shell(cowling,red,[[-1.55,1.12],[-1.48,1.24],[-1.1,1.3],[-.1,1.33],[.37,1.28]],'x')
  shell(cowling,steel,[[-1.4,1.19],[-1.54,1.21],[-1.61,1.15],[-1.57,1.055],[-1.2,1.04]],'x')
  shell(pod,dark,[[-1.24,1.04],[-.56,1.03],[.19,1.1],[1.43,.93]],'x')
  shell(pod,steel,[[-.33,.67],[1.4,.74],[2.04,.58],[2.27,.47]],'x')
  shell(pod,dark,[[1.98,.53],[2.06,.53],[2.66,.16],[2.67,.01]],'x')
  const sleeve=group(rev,-2.97,-2.35,z)
  shell(sleeve,snow,[[.37,1.28],[1.05,1.2],[1.62,1.05]],'x');sleeves.push(sleeve)
  const hub=group(fan,-4.06,-2.35,z);fanRot.push(hub)
  for(let j=0;j<20;j++){
   const b=group(hub);b.rotation.x=j*tau/20
   box(b,steel,[0,.65,0],[.095,.8,.185]).rotation.set(.15,.54,.02)
  }
  rod(hub,dark,[-.54,0,0],[.31,0,0],.07,.37,24)
  const joint=group(gear,1.58,-1.2,2.86*s);wheels.push([joint,s])
  rod(joint,steel,[0,0,0],[0,-2.9,0],.127)
  rod(joint,navy,[.1,-2.02,0],[0,-2.85,.14*s],.11)
  for(const d of [-1,1]){
   const x=.31*d
   hoop(joint,0x1e2631,[0,-2.91,x],.405,.17,'z')
   rod(joint,steel,[0,-2.91,x-.17],[0,-2.91,x+.17],.28)
  }
  hoop(front,dark,[0,-2.8,.21*s],.326,.119,'z')
  rod(front,steel,[0,-2.8,0],[0,-2.8,.3*s],.22)
 }
 rod(front,steel,[0,0,0],[0,-2.8,0],.13)
 function vertical(g,lo,hi,c){
  for(const s of [-1,1])surface(g,c,1,10,(v,t)=>{
   const u=lo+t*(hi-lo)
   return [10.32+5.38*v+(6.45-4.57*v)*u,1.5+6.1*v,s*(.3-.19*v)*Math.sin(Math.PI*u)]
  })
 }
 vertical(fin,0,.74,red)
 const pivot=group(rudder,15.093,1.5,0),r=group(pivot,-15.093,-1.5,0)
 vertical(r,.74,1,navy)
 for(let i=0;i<3;i++)for(const s of [-1,1])box(fin,snow,[14.09+.37*i,4.1+.58*i,.222*s],[1.54,.27,.055]).rotation.z=.15
 const flow=group(effects),wake=group(effects),vectors=group(effects)
 for(const s of [-1,1])for(const z of [4,7,10,13,16]){
  const [x,y,c]=station(z,0)
  for(const k of [-1,1]){
   const coords=[[-11,0],[-3,0],[-.6,.16],[0,.24],[c*.32,.43],[c,.1],[c+3,-.1*k],[c+9,-k]].map(([d,h])=>[x+d,y+k*(.28+h*c*.24),z*s])
   trail(flow,coords,k>0?0x1889cd:0xe99426,.082,5,.45)
  }
  trail(wake,[[x,y+.4,z*s],[x+c*.42,y+1.1,z*s],[x+c,y+2,z*s],[x+c+1.5,y+.8,z*s],[x+c*.78,y+.6,z*s],[x+c,y+1.3,z*s],[x+c+5,y+2,z*s]],0xd84c32,.11,6,.55)
 }
 const arrows=[0x1684bd,0xe34029,0x198c68,0xcf851c].map(c=>{
  const g=group(vectors)
  rod(g,ink(c),[0,0,0],[0,.85,0],.104);rod(g,ink(c),[0,.82,0],[0,1,0],.36,.01)
  return g
 })
 const ground=group(effects)
 for(let i=-3;i<=3;i++)box(ground,0x9eabb9,[i*6,-4.69,2],[3.2,.023,.22])
 const axes=V(0,1,0)
 function update(o,p,t,ui,show){
  assembly.rotation.order='ZXY';assembly.rotation.z=-o.pitch*rad;assembly.rotation.x=-o.bank*rad
  for(const {node,move,axis,s} of hinges){
   const angle={aileron:-s*o.aileron,flap:-o.f,spoiler:49*o.spoiler,elevator:o.stick}[move]
   node.quaternion.setFromAxisAngle(axis,angle*rad)
  }
  pivot.quaternion.setFromAxisAngle(V(2,6.1,0).normalize(),rad*o.rudder)
  fanRot.forEach(h=>h.rotation.x=t*(2+o.rot*.165))
  sleeves.forEach(g=>g.position.x=-2.97+o.spoiler*.65)
  wheels.forEach(([g,s])=>g.rotation.x=(1-o.gear)*1.54*s)
  front.rotation.z=(1-o.gear)*1.54
  ground.visible=o.ground>.5&&!ui.chosen.size&&show
  ground.position.y=-Math.max(0,1-o.ground)*9
  flow.visible=show&&o.v>0&&o.rho>0
  wake.visible=flow.visible&&o.sep>.14
  flow.quaternion.copy(assembly.quaternion);wake.quaternion.copy(assembly.quaternion)
  pressures.forEach(q=>{q.opacity=show?Math.min(.63,Math.abs(o.cl)*.41*o.rho):0})
  vectors.visible=show
  const up=V(Math.sin(o.path*rad),Math.cos(o.path*rad)*Math.cos(o.bank*rad),-Math.sin(o.bank*rad)).normalize()
  const along=V(-Math.cos(o.path*rad),Math.sin(o.path*rad),0)
  ;[up,axes.clone().negate(),along.clone().multiplyScalar(Math.sign(o.thrust)),along.clone().negate()].forEach((d,i)=>{
    const a=arrows[i],f=[o.lift,o.weight,o.thrust,o.drag][i]
    a.visible=Math.abs(f)>.01
    if(!a.visible)return
    a.quaternion.setFromUnitVectors(axes,d.multiplyScalar(Math.sign(i===0?f:1)))
    a.scale.y=Math.min(8,.225*Math.sqrt(Math.abs(f)))
    a.position.copy(d).multiplyScalar(i<2?2.1:3);a.position.z+=i<2?3:5.6
  })
  kit.animate(t*o.v/100)
 }
 return {...kit,hinges,update,defaults:[-.67,.48],span:37}
}

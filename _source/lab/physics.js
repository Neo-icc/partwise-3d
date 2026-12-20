// Curves are illustrative classroom examples, not vehicle performance data.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const ramp=(x,a,b)=>{const s=clamp((x-a)/(b-a));return s*s*(3-2*s)}
export const rad=Math.PI/180, tau=2*Math.PI
export const ranges=[[0,1],[0,.16],[.14,.34],[.32,.5],[.48,.64],[.65,1],[.52,.69],[0,1]]
import {senseDefaults,sensory} from './senses.js'
export const defaults={
 ...senseDefaults,
 plane:{speed:100,alpha:8,flap:0,thrust:46,rho:100,mass:60},
 rocket:{pressure:100,orbit:100,inside:0},
 emotion:{pulse:108,scene:0,breath:6}
}
export function flight(m,p,a){
 const landing=m===5,takeoff=m===1
 const pitchWave=Math.sin(tau*p)
 let alpha=a.alpha,v=a.speed,f=a.flap,gear=0,spoiler=0,bank=0,stick=0,rudder=0,aileron=0,thrust=a.thrust
 if(takeoff){
  v=15+81*ramp(p,0,.87);alpha=1+9*ramp(p,.4,.61)-4*ramp(p,.73,1)
  f=15*(1-ramp(p,.75,.99));gear=1-ramp(p,.65,.81);thrust=94
  stick=-15*(ramp(p,.35,.5)-ramp(p,.55,.72))
 }else if(m===2){
  bank=29*(ramp(p,.07,.4)-ramp(p,.62,.98))
  aileron=18*(ramp(p,.03,.21)-ramp(p,.21,.4)-ramp(p,.61,.79)+ramp(p,.79,.98))
  rudder=aileron*.6
 }else if(m===3){alpha=6+5*pitchWave;stick=-15*Math.sin(tau*p+.45)}
 else if(m===4){alpha=5+17*(ramp(p,.04,.51)-ramp(p,.59,.97))}
 else if(landing){
  gear=ramp(p,0,.24);f=28*ramp(p,0,.32)
  v=85-15*ramp(p,0,.45)-57*ramp(p,.51,1)
  alpha=5+2*ramp(p,.32,.49)-6*ramp(p,.52,.71)
  spoiler=ramp(p,.52,.62)*(1-ramp(p,.88,1));thrust=13-13*ramp(p,.37,.52)
 }else if(m===6){thrust=0;v=96;alpha=8}
 const stall=15-f*.075,sep=ramp(alpha,stall,stall+6)
 const rho=1.225*a.rho/100,q=.5*rho*v*v,area=122.6
 const cl=(.088*(Math.min(alpha,stall)+2)+f*.021)*(1-.55*sep)*(1-.72*spoiler)
 const cd=.023+.047*cl*cl+f*.0016+sep*.2+gear*.022+spoiler*.16
 const lift=q*area*cl/1000,weight=a.mass*9.81,drag=q*area*cd/1000
 const glide=m===6?-Math.atan2(cd,cl)/rad:0
 const path=takeoff?6*ramp(p,.59,.82):landing?-3*(1-ramp(p,.37,.51)):glide
 return {v,alpha,f,gear,spoiler,bank,rudder,stick,aileron,thrust:2.45*thrust*(a.rho/100)-spoiler*81,sep,lift,weight,drag,cl,path,rho,
 pitch:alpha+path,ground:takeoff?1-ramp(p,.56,.73):landing?ramp(p,.32,.5):0,rot:thrust,stall:alpha>stall}
}
// Circular reference at 400 km. Integrate in the orbital plane until first surface contact.
export const earth=6371, radius=earth+400, mu=398600.44, vc=Math.sqrt(mu/radius)
export function orbit(percent){
 const step=2, pts=[[0,radius]]
 let x=0,y=radius,v=vc*percent/100,w=0,t=0,impact=false
 for(let i=1;i<=3600;i++){
  const k=-mu/Math.hypot(x,y)**3
  v+=x*k;w+=y*k;x+=step*v;y+=step*w
  const h=-mu/Math.hypot(x,y)**3
  v+=x*h;w+=y*h;t+=step
  if(Math.hypot(x,y)<earth){impact=true;const r=earth/Math.hypot(x,y);pts.push([x*r,y*r]);break}
  if(i%10===0)pts.push([x,y])
  if(i>100&&x>=0&&x-step*v<0)break
 }
 return {pts,t,impact,speed:vc*percent/100}
}
export function ascent(m,p,a){
 const [l,h]=ranges[Math.max(m,0)]
 const u=l+(h-l)*p,test=m===6,space=m===7
 const first=ramp(u,.012,.051)*(1-ramp(u,.326,.35))
 const second=ramp(u,.412,.445)*(1-ramp(u,.78,.805))
 const pressure=test?a.pressure/100:Math.exp(-Math.pow(Math.max(0,u-.05)*9,2))
 const phase=[.05,.14,.35,.415,.512,.69,.83,.969].filter(x=>u>=x).length
 return {u,phase,space,test,pressure,first,second,throttle:space?0:first+second,
  release:ramp(u,.351,.49),split:ramp(u,.515,.643),deploy:ramp(u,.832,.986),
  panels:ramp(u,.90,.974),tilt:2.5*ramp(u,.14,.27)+84*ramp(u,.27,.75),
  fuel1:1-ramp(u,.04,.35),fuel2:1-ramp(u,.42,.8),inside:a.inside}
}
export function response(m,p,a){
 const fixed=m===6,slow=m===5,relief=m===1
 const hit=ramp(p,.075,.15),rethink=ramp(p,.35,.46)
 const activation=[.84,.84,.57,.67,.69,.28,.52][m<0?0:m]
 const arousal=slow?.3*(1-p):fixed?.5:activation*hit*(1-(relief?.97:.45)*ramp(p,relief?.4:.63,.99))
 const stress=slow?0:activation*ramp(p,.25,.65)*(relief?1-.45*ramp(p,.53,1):1)
 const breath=slow?a.breath:Math.round(14+arousal*10)
 const seconds=slow?20:12
 const bpm=fixed?a.pulse:Math.round(71+arousal*48+(slow?4*Math.sin(tau*p*seconds*a.breath/60):0))
 const focus=(m<0||m===0||relief)?hit*(1-(relief?rethink:0)):arousal
 return {arousal,stress,focus,breath,bpm,seconds,fixed,slow,relief,rethink,
  recall:fixed||m===2||m===4||relief&&rethink>.2,reward:m===2||fixed&&a.scene===2,scene:a.scene}
}
// Integrate instantaneous rates for reproducible beats at any point on a scrubbed timeline.
export function physiology(m,p,a){
 const o=response(m,p,a)
 let h=0,b=0
 for(let i=0;i<72;i++){
  const r=response(m,p*(i+.5)/72,a);h+=r.bpm;b+=r.breath
 }
 o.beats=h*p*o.seconds/4320;o.breaths=b*p*o.seconds/4320
 return o
}
export function sample(id,ui,p){
 if(senseDefaults[id])return sensory(id,ui,p)
 const fn=id==='plane'?flight:id==='rocket'?ascent:physiology
 return fn(ui.mode,p,ui.params)
}

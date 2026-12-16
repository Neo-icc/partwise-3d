// World units: mm. +Z faces the subject. Lens axis (9,-6), flange z=20.5.
export const filmZ=-7.3, flange=20.5, baseline=69.25, framePitch=8*4.75
export const stops=[2,2.8,4,5.6,8,11,16], speeds=[1,2,4,8,15,30,50,60,125,250,500,1000]
export const sat=x=>Math.min(1,Math.max(0,x))
export const ramp=x=>sat(x)**2*(3-2*sat(x))
export const distance=q=>q===0?Infinity:1000/q
export const pupil=N=>50/N
export const extension=q=>2500/(distance(q)-50)
export const mismatch=(q,target=2)=>Math.atan(baseline*q/1000)-Math.atan(baseline/(target*1000))
export const meter=(N,speed)=>12-Math.log2(N*N*speed) // 100 ISO, illustrative fixed scene at EV 12
// Free-running curtain transit is assumed, not a measured shutter calibration.
// Both edges follow the same path. Each point on the negative is lit for 1/speed.
export const transit=.018
export function sweep(p,speed){
 const hold=1/speed,t=sat(p)*(transit+hold)
 return {lead:sat(t/transit),trail:sat((t-hold)/transit),ms:t*1000}
}
export function exposureAt(x,speed){return [x*transit,x*transit+1/speed]}
export const wind=p=>ramp(p/.79)
export const lever=p=>wind(p)-ramp((p-.79)/.21)
export const displayDistance=q=>q===0?'∞':(1/q).toFixed(2).replace(/0$/,'')+' m'
export const clip=(v,a,b)=>sat((v-a)/(b-a))
export function pose(key,p,q,N,speed){
 let lead=0,trail=0,stroke=0,push=0,feed=0
 if(key==='focus')q=.118+(0.5-.118)*ramp(p/.82)
 if(key==='shoot'){
  ;({lead,trail}=sweep(clip(p,.1,.92),speed))
  push=ramp(p/.1)*(1-ramp((p-.85)/.15))
 }
 if(key==='spent')lead=trail=1
 if(key==='wind'){
  feed=wind(p);stroke=lever(p)
  // Curtains overlap during the return. No exposure during winding.
  lead=trail=1-feed
 }
 return {lead,trail,feed,stroke,push,q,N,speed}
}

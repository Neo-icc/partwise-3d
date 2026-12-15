// Reference cycle in seconds at 75 beats/min. It drives all geometry and flow.
// Timings and displacements are illustrative, not a patient-specific trace.
export const period=.8, starts=[0,.30,.40,.45,.73,.80]
export const sat=x=>Math.max(0,Math.min(1,x))
export function smooth(a,b,t){
  const u=sat((t-a)/(b-a)); return u*u*(3-2*u)
}
export function sample(clock){
  const beat=Math.floor(clock/period+1e-10)
  const t=Math.max(0,clock-beat*period)
  const phase=starts.findLastIndex(v=>v<=t+1e-10)
  const filling=.80*(.78*smooth(0,.14,t)+.22*smooth(.08,.3,t))+.20*smooth(.3,.40,t)
  const ejection=.74*smooth(.45,.63,t)+.26*smooth(.50,.73,t)
  const va= smooth(0,.022,t)*smooth(.40,.372,t)
  const vs= smooth(.45,.47,t)*smooth(.73,.705,t)
  const ventricular=1-filling+ejection
  const atrial=(.34*smooth(0,.22,t)+.66*smooth(.3,.4,t))*smooth(.8,.40,t)
  return {clock,t,phase:Math.min(4,phase),va,vs,ventricular,atrial,
    filling:beat+filling,ejection:beat+ejection,returnFlow:clock/period,
    volume:120-70*ventricular}
}
// Two continuous deformation fields, shared by tissue, tendinous cords, vessels,
// flow paths and label anchors. The base moves towards the relatively stable apex.
export function shift(x,y,z){
  const q=smooth(17,-24,y)
  const side=5-.32*y+.32*z
  const axis=4-.33*y
  const twist=.114*q*smooth(0,-66,y)
  const dx=(-(x-axis)*.256+3.55*Math.tanh((x-side)/8))*q-z*twist
  const dz=-z*.242*q+(x-axis)*twist
  const dy=-9.3*smooth(-74,3,y)*smooth(54,5,y)
  const a=smooth(-2,17,y)*smooth(46,25,y)
  const away=-32+46*smooth(-21,-4,x)
  const ease=a*(.22+.78*smooth(5,27,Math.abs(x)))
  return [dx,dy,dz,-.15*(x-away)*ease,-(y-9)*.19*a,-.19*(z+8*smooth(-8,7,x))*ease]
}
export function atPoint(pos,s){
  const [x,y,z]=pos
  const v=shift(x,y,z)
  return pos.map((c,i)=>c+s.ventricular*v[i]+s.atrial*v[i+3])
}

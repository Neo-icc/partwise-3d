// cm, radians and seconds on the slow-motion illustration clock
const {PI,cos,sin,sqrt}=Math
export const train={
 z:-10.8-sqrt(12**2-5**2),
 angles(t){const input=t*PI*.82;return {input,middle:-input/3,output:input/9}}
}
export const R=4.3,L=14.3,offsets=[0,3*PI,PI,2*PI],cycle=4*PI
export const valveLift=.84
export function state(angle,index){
 const phase=((angle-offsets[index])%cycle+cycle)%cycle
 const stroke=Math.min(3,Math.floor(phase/PI))
 const z=R*sin(phase),y=R*cos(phase),rise=sqrt(L*L-z*z)
 return {phase,stroke,z,y,pin:y+rise,rod:Math.asin(-z/L),crown:y+rise+3.35,
  inlet:stroke===2?valveLift*sin(phase)**2:0,exhaust:stroke===1?valveLift*sin(phase)**2:0}
}
export const initial=PI*.385,crank=t=>initial+t*PI*.8
export const exampleRPM=rate=>900+rate*30
export const shaftRPM=rate=>15000+rate*1050
// The turbo is on its own slow-motion scale. Both wheels use the same integral.
export const shaftDelta=(seconds,rate)=>seconds*shaftRPM(rate)*Math.PI/30000

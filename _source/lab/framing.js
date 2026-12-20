import {keyframes} from './senses.js'
// Coordinates in the same anatomical frame as the meshes, then field width,
// yaw and elevation. The slower moves leave room for the narrated observation.
const eyeWide=[1,0,0,41,-.27,.08],front=[-9.6,0,0,18,-1.46,.04],lens=[-7.16,0,0,18.1,-.27,.08]
const retina=[6.9,.1,-1.1,17.4,-.11,.08],fundus=[7,1,-2,16,-.55,.13]
const whole=[-6,2,0,83,-.24,.13],conduct=[3,1.46,.4,20.5,-.22,.12],shell=[14.36,.68,1.7,16.9,-.11,.09]
const earNear=[-6,1,0,44,-.32,.09],drum=[1,1,0,16,-.53,.11],end=[8.4,1,.12,12,-.15,.09]
const path=rows=>rows.map(([t,p])=>[t,...p])
const moves={
 eye:[
  [[0,eyeWide],[.24,[-9.8,.16,0,23,-.44,.17]],[.47,[-10.79,0,.2,17,-.18,.06]],[.67,lens],[1,eyeWide]],
  [[0,[-7,0,0,32,-.93,.25]],[.31,front],[.66,[-10,.12,0,14,-1.56,0]],[1,front]],
  [[0,eyeWide],[.25,lens],[.43,[-7.73,4.4,0,12,-.51,.12]],[.65,[-7.48,.3,.1,16,.13,.07]],[1,lens]],
  [[0,eyeWide],[.28,[-6.8,.11,.1,26,-.12,.07]],[.47,eyeWide],[.68,retina],[1,eyeWide]],
  [[0,eyeWide],[.32,retina],[.66,fundus],[1,[9,0,-.6,9.2,-.68,.1]]],
  [[0,fundus],[.27,retina],[.53,[10,1.7,-2.6,10.8,-.36,.16]],[.72,[12.6,2,-2.6,14,.02,.16]],[1,[12,1.4,-1.6,24,.16,.12]]],
  [[0,eyeWide],[.34,retina],[.57,retina],[.71,eyeWide],[1,[1,0,0,40,.03,.04]]]
 ],
 ear:[
  [[0,whole],[.24,[-25,1,0,63,-.46,.03]],[.5,earNear],[.69,[-12,0,0,33,-.28,.16]],[1,drum]],
  [[0,earNear],[.16,drum],[.37,conduct],[.59,[5.85,2.66,.3,13.8,-.12,.17]],[.8,end],[1,[7,.8,.2,29,-.12,.24]]],
  [[0,conduct],[.34,end],[.61,[9,.4,.2,10.7,-.34,.16]],[.78,shell],[1,[14.1,.3,1.3,16,.15,.15]]],
  [[0,[10,1,.5,33,-.33,.2]],[.31,shell],[.58,[14.8,.1,1.71,14.5,.07,.08]],[1,[14,.3,1.5,16.2,-.12,.03]]],
  [[0,conduct],[.36,drum],[.61,conduct],[.82,[10.44,1,1,29,-.11,.18]],[1,shell]],
  [[0,shell],[.25,[14.2,-.1,2,12,.1,.09]],[.57,shell],[.77,[18,0,1.5,22,-.33,.24]],[1,[20,0,-1,27,.05,.09]]],
  [[0,earNear],[.23,drum],[.43,[8,-7,0,42,-.15,.21]],[.61,[9,-9,0,38,-.18,.06]],[.82,[13,6,0,30,.26,.24]],[1,[13,6,0,33,-.26,.21]]]
 ]
}
export function shot(id,t,o){
 const mode=Math.max(0,o.m)
 if(o.manual){
  if(id==='ear')return mode===3?shell:conduct
  return mode===1?front:mode===2?lens:eyeWide
 }
 return keyframes(t,path(moves[id][mode]))
}

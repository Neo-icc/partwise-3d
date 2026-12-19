import {T,tau,V,mat,ink,group,egg,rod,hoop,tube,shell,surface,model} from './kit.js'
import {ramp} from './physics.js'
// Dimensions in approximate centimetres. Anterior is +Z. Patient left is +X.
// Each tract is a schematic bundle, not a reconstruction of a person's nerves.
export function create(scene){
 const kit=model(scene),{part,pin,trail,assembly,effects}=kit
 const cortex=part('cortex',[-4.9,26.2,1],[-11,9,0])
 const pre=part('prefrontal',[2.7,24.8,6.9],[3,7,12])
 const amyg=part('amygdala',[2.69,20.67,1],[9,2,11])
 const hip=part('hippocampus',[3,20,-2],[11,1,-7])
 const ins=part('insula',[3.9,22.5,1],[16,6,1])
 const hypo=part('hypothalamus',[0,19.55,1],[-7,-3,9])
 const stem=part('stem',[0,16,-2],[-9,0,-7])
 const reward=part('reward',[1.45,21.26,3],[-13,3,9])
 const sym=part('sympathetic',[-2,-2,-4],[-15,-1,-8])
 const vagus=part('vagus',[3,6,1],[15,-1,3])
 const adrenal=part('adrenal',[5.55,-22,-3],[13,-8,0])
 const heart=part('heart',[2.2,-9,4],[0,0,14])
 const lungs=part('lungs',[-9,-10,3],[0,-9,-8])
 const outline=group(assembly),face=group(outline)
 const skin=mat(0x7598ad,.05,.62,.116),edge=mat(0x587389,.05,.67,.26)
 shell(face,skin,[[9.65,.66,5.86,1.37],[10,3.4,3.8,3.5],[11,4.51,2.9,4.7],[12.5,5.5,1.4,6.03],[14,6.67,.1,7.84],[16,7.35,-.35,8.42],[18.7,7.63,-.61,9.04],[22,7.83,-.68,9.54],[24,7.81,-.92,9.41],[26.4,7.44,-.89,8.88],[29,5.98,-.86,7.38],[30.62,3.7,-.97,4.55],[31.5,.06,-1,.08]])
 shell(outline,skin,[[-34,14,.36,10.1],[-23,15.2,.4,10.9],[-14,16.6,.24,11.72],[-6.1,18,.15,11.39],[-1,20,0,9.38],[1.15,20.4,0,7.66],[2.76,17.7,0,6.85],[4.4,10,-.37,6.41],[6.2,6.26,-1.01,5.7],[10.2,5,-1.16,5.39],[16,5.68,-1,6]])
 egg(face,edge,[0,15.88,8.04],[1.18,1.54,1.32])
 tube(face,edge,[[-1.89,12.86,7.46],[0,12.65,7.8],[1.89,12.86,7.46]],.09)
 const orange=0xeb8b1e,blue=0x008da2,ivory=0xe1c099
 const blueNerve=mat(blue,.06),goldNerve=mat(orange,.06)
 const hemispheres=[],lobes=[],kidneys=[]
 const cortexM=mat(0xe09c85,.035,.57),frontM=mat(0xd97054,.045,.53)
 const activeM=mat(0xc03966,.02),insulaM=mat(0xb54c88,.035),nuclei=mat(0xe9a229,.06)
 const lungsM=mat(0xcd7c7a,.045,.54,1)
 const nerveFlow=group(effects),returnFlow=group(effects),brainFlow=group(effects),hormoneFlow=group(effects)
 for(const s of [-1,1]){
  egg(face,edge,[s*7.51,15.65,-1.26],[1.09,2.62,1.42])
  tube(face,edge,[[s*1.41,17.9,8.1],[s*3.1,18.32,7.73],[s*4.88,17.92,6.58]],.1)
  tube(outline,edge,[[s*1,1,8.6],[s*9,1.6,7.95],[s*17,1.7,4.35]],.16)
  // Two contiguous patches share the same folded boundary at the frontal region.
  function fold(u,v){
   const lat=(v-.5)*Math.PI,lon=(u-.5)*tau,c=Math.cos(lat),a=Math.sin(lon)*c,b=Math.sin(lat),d=Math.cos(lon)*c
   const x=3.34+3.27*a,y=5.84*b,z=8.55*d
   const w=.16*(Math.sin(z*1.36+y)+Math.sin(x*1.65-z*.6))
   const sulcus=(q)=>Math.exp(-8*Math.sin(q)**2)
   const f1=sulcus(z*1.16+.85*Math.sin(y*1.28+x*.49)+Math.sin(1.62*x-.3*y)+w)
   const f2=sulcus(y*1.4+.7*Math.sin(x*1.3+z*.7)+.41*z+Math.sin(z*.84)+w)
   const r=1-.061*(f1+f2*.85)+.012*Math.sin(y*2.2+z)
   return [s*(3.36+3.27*a*r),23.96+y*r-.88*Math.max(0,-d),-.92+z*r]
  }
  for(const [u0,u1,frontal] of [[0,.348,false],[.348,.652,true],[.652,1,false]]){
   const brain=surface(frontal?pre:cortex,frontal?frontM:cortexM,54,64,(u,v)=>fold(u0+(u1-u0)*u,v))
   brain.userData.skin=s===1;hemispheres.push(brain)
  }
  const cb=group(cortex,s*2.4,18.19,-5.38)
  for(let j=-5;j<=5;j++){
   const b=Math.sqrt(1-(j/6)**2)
   egg(cb,0xc38b82,[0,.32*j,0],[2.51*b,.45,2.62*b])
  }
  egg(amyg,activeM,[2.69*s,20.67,1],[.83,.83,1.23]).rotation.z=.2*s
  tube(hip,0x387bb4,[[s*2.65,20.04,.27],[s*3.16,19.81,-1.1],[s*3.04,20.23,-3.27],[s*2,21.3,-4.59],[s*1.42,21.5,-4.22]],.58,24,10)
  for(let j=-2;j<=2;j++)egg(ins,insulaM,[s*(3.88-.11*Math.abs(j)),22.4+.13*j,.8*j],[.54,1.52-.17*Math.abs(j),.65]).rotation.x=-.44
  egg(reward,nuclei,[s*1.45,21.26,3],[.76,.68,1.14])
  const line=[[.49*s,15,-2.27],[1.07*s,10,-3.41],[1.73*s,5,-4.09],[2.15*s,-4,-5.27],[1.9*s,-16,-5.57],[2.46*s,-25,-5.51]]
  tube(sym,goldNerve,line,.19)
  for(let i=0;i<=13;i++){
   const q=new T.CatmullRomCurve3(line.map(q=>V(...q))).getPoint(i/13)
   egg(sym,orange,q.toArray(),[.36,.52,.35],9)
  }
  const exit=[[s*2,0,-4.85],[s*3.9,-2,-2.52],[1+s*1.46,-5,2.1]]
  const branch=[[s*1.94,-11,-5.4],[s*4.61,-17.54,-4.54],[s*5.51,-22,-3]]
  tube(sym,goldNerve,exit,.135);tube(sym,goldNerve,branch,.14)
  trail(nerveFlow,[[0,19.6,1],[0,16,-2],...line.slice(1,3),...exit],0xff7923,.36,4,.6)
  trail(hormoneFlow,branch,0xffaf19,.35,3,.25)
  const vroute=[[s*.8,15.26,-1.52],[s*2.87,11.3,-.71],[s*3,6,1],[s*3.22,2,1.4],[s*1.68,-3,1.5],[1+s*1.68,-6,2.2]]
  tube(vagus,blueNerve,vroute,.18)
  tube(vagus,blueNerve,[vroute[3],[s*3,-4,0],[s*6.92,-7,-1]],.14)
  trail(returnFlow,[...vroute].reverse(),0x12bac8,.31,5,.33)
  trail(brainFlow,[[s*3,21.3,-3.5],[s*2.68,20.6,1],[s*3.48,23,5],[s*2,25.35,4.6],[s*3,23,1],[0,19.6,1]],0xf7b33a,.26,5,.42)
  const kidney=egg(outline,mat(0xbe7e75,.05,.65),[6.77*s,-26,-3.84],[3.15,4.68,2.5],24)
  kidney.rotation.z=.23*s;kidneys.push(kidney)
  const gland=group(adrenal,5.55*s,-21.94,-3.6)
  shell(gland,0xf2ad38,[[-.58,2.24,0,1.51],[.48,1.89,0,1.37],[1.6,.78,0,.88],[1.96,.1,0,.1]],'y',0,tau,18)
  gland.rotation.z=.27*s
  const lobe=group(lungs,s*7,-2,.06);lobes.push(lobe)
  surface(lobe,lungsM,29,36,(u,v)=>{
   const h=Math.PI*u,angle=tau*v,d=Math.sin(h)**.65
   const width=(4.24+u*2.22)*d,medial=Math.cos(angle)
   const notch=s===1?Math.max(0,-medial)*Math.exp(-((u-.58)**2)/.067)*2.15:0
   return [s*(.93*u+width*medial+notch),-7.74+10.61*Math.cos(h)+Math.max(0,u-.81)*14,Math.sin(angle)*d*(6.03+2.13*u)-1.07]
  })
  tube(lobe,mat(0x973e51,.06,.66,.68),[[-4*s,-8,2.69],[s,-10.89,6.04],[s*5.26,-11.8,1.6]],.107)
  const main=[[0,-2,1.26],[s*3,-4,1],[s*7,-7,-1]]
  tube(lungs,ivory,main,.49)
  for(let j=-1;j<=1;j++)tube(lungs,ivory,[main[2],[s*(7+1.4*j),-9,j*2],[s*(8+2.34*j),-12,j*3]],.22)
 }
 egg(hypo,0x8750bc,[0,19.55,1],[.92,1.04,1.16])
 tube(stem,0xdda87b,[[0,20,-1.68],[0,17,-1.92],[0,15,-2.33],[0,12,-3.29]],1.18,18,14)
 egg(stem,0xe8b98c,[0,16.61,-1.29],[1.43,1.39,1.35])
 tube(outline,mat(0xbf976f,.08,.57,.48),[[0,12,-3.29],[0,5,-4.4],[0,-12,-6],[0,-28,-5.57]],.63)
 tube(lungs,ivory,[[0,8,2],[0,3,1.57],[0,-2,1.26]],.79,12,12)
 for(let j=0;j<12;j++)hoop(lungs,0xc69e7e,[0,6-j*.66,1.77-.04*j],.8,.094)
 const diaphragm=surface(lungs,mat(0xbc6879,.05,.53),14,36,(u,v)=>[Math.cos(tau*v)*u*13.1,-17-u*u*3.7,8.36*u*Math.sin(tau*v)])
 const beat=group(heart,1.48,-9.28,3.14)
 const muscular=group(beat);muscular.rotation.z=.5
 shell(muscular,0xa52337,[[-6,.13],[-5,1.72],[-3,3.18],[-1,3.97],[1,4.13],[2.7,3.71],[3.5,1.32],[3.61,.01]],'y')
 egg(muscular,0xd44343,[-1.46,.12,1.23],[2.5,3.25,2.84])
 egg(muscular,0x992d45,[-2.86,2,0],[1.82,2.12,2.5])
 tube(heart,0xb52e31,[[2,-7,4],[1,-4,3.4],[2,-1.67,2.37],[3,-2.72,.23],[3,-8,-1]],.92,24,12)
 tube(heart,0x275785,[[-3,1,.75],[-2.55,-4,1],[-2.13,-7,2.83]],.83)
 tube(heart,0x397db2,[[0,-8,5.23],[.44,-5.5,5.44],[2,-4,3.6],[5,-5,.13]],.88)
 tube(beat,0xff9075,[[.5,2.51,3],[.78,.4,3.96],[1.12,-1.52,3.31],[2.57,-4.12,1.75]],.115)
 function update(o,p,t,ui,show){
  outline.visible=!ui.chosen.size&&ui.explode<.01&&!ui.brain
  const focusBrain=ui.brain&&ui.explode<.01
  for(const pt of kit.parts.slice(8))pt.body.visible=!focusBrain

  face.visible=true
  const pulse=o.beats%1,squeeze=ramp(pulse,.04,.24)*(1-ramp(pulse,.24,.54))
  beat.scale.set(1-.115*squeeze,1-.071*squeeze,1-.103*squeeze)
  const air=.5-.5*Math.cos(tau*o.breaths)
  for(const lobe of lobes)lobe.scale.set(1+air*.035,1+air*.078,1+air*.065)
  diaphragm.position.y=-air*1.5
  activeM.emissive.setHex(0xf43a19).multiplyScalar(o.focus*.68)
  frontM.emissive.setHex(0xff8d35).multiplyScalar(o.recall?.36:0)
  nuclei.emissive.setHex(0xffc850).multiplyScalar(o.reward?.8:0)
  nerveFlow.visible=show&&o.arousal>.23;returnFlow.visible=show;hormoneFlow.visible=show&&o.stress>.22
  brainFlow.visible=show;effects.visible=show;nerveFlow.visible&&=!focusBrain;returnFlow.visible&&=!focusBrain;hormoneFlow.visible&&=!focusBrain
  kit.animate(t*.77)
 }
 return {...kit,update,defaults:[.34,.08],span:65}
}

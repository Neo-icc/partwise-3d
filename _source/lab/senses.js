import eye from './eye.json' with {type:'json'}
import ear from './ear.json' with {type:'json'}
export const senses={
 eye:{...eye,no:'09',title:['人眼如何看见','How we see'],sub:['视觉 · 从光线到神经信号','Vision · From light to neural signals'],
 intro:['点全程讲解，沿光路走一遍。也可以挑一节，拖动下方滑块做实验。','Take the guided tour or choose a chapter and experiment with the slider below.'],
 scope:['以成人眼球约 24 毫米的前后径为参照。部分膜层和形变放大。光路是近轴示意，物距和光线夹角经过压缩。近视实验固定远物、模拟屈光力过强，红蓝两色区分物点，不代表色散。调节时长和光脉冲速度为慢放，提示音是教学配音。数值用于比较，不能用于验光。','Adult eye with an axial length of about 24 mm. Layers and deformation are exaggerated. This paraxial sketch compresses distances and ray angles. Two colours distinguish object points, not dispersion. Myopia here means excess optical power at distance. Motion is slowed and sound is illustrative. Not for refraction testing.'],
 views:['cornea','iris','lens','retina','nerve'],duration:[18,17,22,17,18,22,17],
 icons:['Sun','Aperture','Focus','ArrowDownUp','Palette','Activity','Glasses'],
 settings:[['light','环境亮度','Light',0,100,1,'%'],['distance','物距','Distance',25,500,5,' cm'],['myopia','近视程度','Myopia',0,6,.25,' D']],
 labs:[1,2,6],control:[0,0,1,1,0,0,2],
 legends:[['物点 A','Point A','#e37919'],['物点 B','Point B','#0987c6'],['神经信号','Nerve','#c24097']],
 angles:Array(7).fill([-.53,.14])},
 ear:{...ear,no:'10',title:['耳朵如何听见','How we hear'],sub:['听觉 · 从振动到神经信号','Hearing · From waves to neural signals'],
 intro:['跟随一次声音进入耳蜗。点下方频率或振幅，听一听，观察振动峰怎么变化。','Follow a sound into the cochlea. Vary frequency and amplitude and watch the peak move.'],
 scope:['示意成人右耳，外耳道约 25 毫米，鼓膜约 9 毫米。听小骨和内耳适度放大，省略颞骨、部分软组织与分支。基底膜展开图和毛束是局部放大示意。位置用人类耳蜗的 Greenwood 频率映射近似。振动幅度放大，动画慢放，声音保持所示频率。振幅为相对量，并非实测声压级或听力测试。请使用舒适的小音量。','Adult ear with a canal of about 25 mm and a drum about 9 mm across. Ossicles and inner ear are enlarged. Surrounding bone, soft tissues and branches are simplified. Close-ups show a schematic unrolled membrane and hair bundle. Peak position uses the human Greenwood approximation. Motion is enlarged and slowed. Test tones use the indicated frequency. Amplitude is relative, not a hearing test. Use a comfortable low volume.'],
 views:['pinna','canal','drum','cochlea','auditory'],duration:[18,24,19,18,18,24,18],
 icons:['AudioLines','Link','Waves','Music','Volume2','Activity','Plane'],
 settings:[['freq','频率','Frequency',125,2000,25,' Hz'],['amp','相对振幅','Amplitude',0,100,1,'%']],
 labs:[3,4],control:[0,1,0,0,1,0,1],
 legends:[['声压变化','Pressure','#0987c6'],['振动峰','Peak','#d57415'],['神经信号','Nerve','#c24097']],
 angles:Array(7).fill([-.24,.1])}
}
export const senseDefaults={eye:{light:46,distance:500,myopia:4,correct:false},ear:{freq:500,amp:48}}
const clamp=x=>Math.min(1,Math.max(0,x)),sm=x=>(x=clamp(x),x*x*(3-2*x))
const ramp=(t,a,b)=>sm((t-a)/(b-a))
export const interpolate=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
export function keyframes(t,points){
 const i=points.findIndex(x=>t<=x[0])
 if(i<=0)return (i===0?points[0]:points.at(-1)).slice(1)
 const [a,...p]=points[i-1],[b,...q]=points[i]
 return interpolate(p,q,ramp(t,a,b))
}
// x is distance from the basal end as a fraction of the basilar membrane.
export const cochlearPlace=hz=>clamp(1-Math.log10(hz/165.4+.88)/2.1)
export function sensory(id,ui,p){
 const m=ui.mode,a=ui.params,manual=ui.trial
 const rows=senses[id].cues[Math.max(m,0)]
 const i=Math.min(rows.length-1,Math.floor(rows.length*p))
 const cue=rows[i]
 const u=(l,h)=>ramp(p,l,h)
 const meta={i,cue,m,manual}
 if(id==='eye'){
  let {light,distance,myopia,correct}=a
  if(!manual){
   if(m===1)light=12+84*(u(.29,.51)-u(.56,.76))
   if(m===2)distance=100/(.2+3.8*(u(.16,.58)-u(.76,.94)))
   if(m===4)light=10+77*u(.27,.62)
   if(m===6)correct=p>=.707
  }
  if(m===6)distance=Infinity
  const D=m===6?myopia:0,rest=D*(correct?0:1)
  // A reduced eye (60 dioptres, index 1.336) estimates the defocus, then
  // exaggerate axial separation in the diagram so it is visible on phones.
  const delta=1336/60-1336/(60+rest)
  const diameter=7-5*light/100
  return {...meta,light,distance,near:(100/distance-.2)/3.8*(m!==6),diameter,area:Math.PI*diameter**2/4,
   correct:!!(m===6&&correct&&D),D,focus:10.68-delta*2.55,delta}
 }
 let {freq,amp}=a
 if(!manual){
  if(m===3)freq=Math.round(250*Math.pow(2,3*u(.54,.765)))
  if(m===4)amp=14+69*u(.29,.51)
 }
 if(m===6)amp=0
 const peak=cochlearPlace(freq)
 const wave=(.84+.48*Math.log2(freq/125))
 // Integrate the chirp from its starting frequency to avoid phase jumps.
 const v=clamp((p-.54)/.225)
 const ph=m===3&&!manual?1.32*p+1.44*(.225*(v**3-.5*v**4)+Math.max(0,p-.765)):wave*p
 const cycles=ph*(m<0?18:senses.ear.duration[m])
 const pressure=m===6?u(.03,.25)-u(.39,.59):0
 return {...meta,amp,freq,peak,cycles,pressure,swallow:m===6?u(.28,.42)-u(.53,.7):0,
  wave:Math.sin(cycles*Math.PI*2),gain:amp*.01}
}
export function senseSound(id,m,o,t,mix,last){
 if(id==='ear'){
  const gate=.63+.37*Math.sin(2*Math.PI*2*t)
  // The visual oscillator is slow. Keep the audio oscillator at the actual pitch.
  mix.layer('tone',o.freq,(m===6?0:.062*o.gain)*gate)
  if(m===6&&last.t<.47&&t>=.47)mix.hit('catch',.11,1.2)
 }else{
  if(o.i!==last.i||t<.025&&last.t===0)mix.hit('catch',.056,1.92)
  const focus=Math.abs(o.near-last.near)
  mix.layer('lens',490+134*o.near,Math.min(focus*1.2,.018))
  if(o.correct&&!last.correct)mix.hit('catch',.087,1.19)
  if(m===5&&Math.floor(t*13)!==Math.floor(last.t*13))mix.hit('catch',.055,2.1)
 }
}

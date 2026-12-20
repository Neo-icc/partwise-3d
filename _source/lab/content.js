import {senses,senseSound} from './senses.js'
import plane from './plane.json'
import rocket from './rocket.json'
import emotion from './emotion.json'
export const LESSONS={
 ...senses,
 plane:{...plane,no:'06',title:['飞机如何飞行','How planes fly'],sub:['空气动力学 · 双发客机','Aerodynamics · Twinjet'],
 intro:['点选任意零件，或在下方切换参数。把空气密度拉到零，观察升力和推力。','Select a part or choose a control below. Set density to zero and watch lift and thrust.'],
 scope:['以翼面积 122.6 平方米的双发客机为例。升力等于动压、翼面积和升力系数的乘积。系数曲线、舵面动作、流线和压力着色为教学近似。箭长按力的平方根缩放，风扇慢放，航迹按预设展示。参数实验不作飞行预测。','Illustrative 122.6 m² twinjet. Lift equals dynamic pressure times area times lift coefficient. Coefficients, surface motions, streamlines and pressure shading are illustrative. Arrow lengths scale with the square root of force. Fan motion is slowed. Scripted manoeuvres are not flight predictions.'],
 views:['wing','nacelle','tail','cockpit','flap'],duration:[12,14,10,10,12,14,10],
 icons:['Wind','PlaneTakeoff','Rotate3d','MoveVertical','TriangleAlert','PlaneLanding','Power'],
 settings:[['alpha','迎角','AoA',-4,24,1,'°'],['speed','空速','Speed',0,155,1,' m/s'],['flap','襟翼','Flaps',0,32,1,'°'],['thrust','推力','Thrust',0,100,1,'%'],['rho','空气密度','Density',0,100,1,'%'],['mass','质量','Mass',40,78,1,' t']],
 legends:[['升力','Lift','#1684bd'],['重力','Weight','#e34029'],['推力','Thrust','#198c68'],['阻力','Drag','#cf851c']],
 angles:[[-.65,.43],[-.39,.15],[.08,.38],[.05,.14],[-.19,.32],[-.38,.19],[-.62,.24]]},
 rocket:{...rocket,no:'07',title:['火箭如何升空','How rockets fly'],sub:['航天力学 · 两级火箭','Spaceflight · Two stages'],
 intro:['播放发射全过程，或拖动进度条重看分级。在轨道实验中改变横向速度。','Play the mission or scrub back to staging. Change sideways speed in the orbit lab.'],
 scope:['两级液体火箭的教学构型。发射时间、分离距离和发动机偏转为压缩示意，液面仅示意余量。真空实验比较环境气压与外部声音。轨道实验从离地 400 公里开始，只考虑球形地球引力，忽略空气阻力，卫星放大显示。','An illustrative liquid rocket. Launch timing, staging distance and gimbal motion are compressed. Tank levels indicate reserves. The orbit lab starts 400 km above a spherical Earth with gravity alone, no drag. Satellite enlarged.'],
 views:['fairing','upper','ring','lower','nozzle'],duration:[32,7,8,8,7,12,10,16],
 icons:['Rocket','Flame','Wind','Unlink','Split','Satellite','Volume2','Orbit'],
 settings:[['pressure','环境气压','Pressure',0,100,1,'%'],['orbit','横向速度','Velocity',78,109,1,'%'],['inside','听音位置','Listen',0,1,1,'']],
 legends:[['液氧','Oxygen','#279fda'],['燃料','Fuel','#ea952f']],
 angles:[[.18,.07],[.14,.08],[.28,.19],[.15,.08],[.14,.32],[.2,.16],[.25,.19],[.025,.06]]},
 emotion:{...emotion,no:'08',title:['情绪如何产生','How we feel'],sub:['脑与身体 · 反应示意','Brain & body · Illustration'],
 intro:['点选神经和器官，跟随身体的反馈。试试固定心率，切换三种情境，比较感受。','Select nerves and organs. Keep heart rate fixed and compare three different situations.'],
 scope:['这是可能的体验，不能用于诊断或预测个人情绪。颜色和光点示意参与的网络与信息方向，不能表示真实脑扫描或活动强度。为便于观察，部分结构放大，神经路径简化。神经、激素信号的时间尺度不同，演示经过压缩。','One possible experience, not a diagnosis or a prediction. Colours and lights illustrate networks and directions of signalling, not brain scans or measured activity. Structures are enlarged selectively, tracts simplified and neural and hormonal timing compressed.'],
 views:['prefrontal','cortex','vagus','heart','lungs','adrenal'],duration:[12,12,12,12,12,20,12],
 icons:['AudioLines','Lightbulb','Gift','Mic','Scale','Wind','HeartPulse'],
 settings:[['scene','情境','Setting',0,2,1,''],['pulse','固定心率','Pulse',65,130,1,' bpm'],['breath','呼吸频率','Breaths',5,12,1,' /min']],
 legends:[['交感传出','Sympathetic','#e48519'],['内脏反馈','Feedback','#08a1b4'],['脑内网络','Brain networks','#f4b532']],
 angles:[[.4,.13],[.15,.08],[-.42,.18],[.54,.07],[-.15,.22],[.24,.07],[.31,.12]]}
}
export const situations=[['小巷 · 警觉','Alley · Alert'],['过山车 · 兴奋','Ride · Excited'],['重逢 · 期待','Reunion · Eager']]
export const stages=[['点火','Ignition'],['离架','Liftoff'],['穿越大气层','Ascent'],['一级分离','Staging'],['二级点火','Ignition II'],['抛整流罩','Fairing'],['入轨','Insertion'],['释放卫星','Release'],['太阳翼展开','Deployment']]
export function sound(sfx,id,mode,o,t){
 sfx.lesson({...o,t,mode},(mix,last)=>{
  if(last.mode!==mode||t<last.t)return
  const passes=x=>last.t<x&&t>=x
  if(senses[id])return senseSound(id,mode,o,t,mix,last)
  if(id==='plane'){
   const speed=o.v/100,f=o.rot/100*o.rho
   mix.layer('air',610+speed*310,.167*speed*o.rho,'wind')
   mix.layer('fan',77+f*95,.043*f)
   mix.layer('whistle',455+f*620,.016*f)
   mix.layer('core',205,.26*f,'wind')
   mix.layer('reverse',785,o.spoiler*.27,'wind')
   mix.layer('buffet',115,o.sep*.3*o.rho,'wind')
   mix.layer('alert',820,o.stall&&Math.sin(t*94)>.4?.015:0)
   if(o.gear===1&&last.gear<1||o.gear===0&&last.gear>0)mix.hit('catch',.18,.77)
   if(mode===5&&passes(.51))mix.hit('fire',.18,.66)
  }else if(id==='rocket'){
   const level=o.space?0:o.inside?.38:Math.sqrt(o.pressure)
   mix.layer('rumble',58+9*o.throttle,.073*level*o.throttle)
   mix.layer('roar',129,.72*level*o.throttle,'wind')
   mix.layer('jet',585,.26*level*o.throttle,'wind')
   if([.35,.515,.83].some(u=>last.u<u&&o.u>=u))mix.hit('catch',level*.35,.61)
  }else{
   const shift=x=>Math.floor(o.beats-x)>Math.floor(last.beats-x)
   if(shift(.04))mix.hit('lub',.27)
   if(shift(.38))mix.hit('dub',.19)
   if((mode<=1)&&passes(.075))mix.hit('fire',.31,2.6)
   mix.layer('breath',405+o.arousal*216,.135*Math.abs(Math.sin(tau*o.breaths)),'wind')
  }
 })
}
const tau=2*Math.PI

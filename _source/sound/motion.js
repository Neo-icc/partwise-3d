import './sound.css'
import {makeMixer} from './audio.js'

const preference='partwise.motionSound.v1'
const bounded=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const crossed=(a,b,edge)=>a<edge&&b>=edge
const intervalCrossed=(a,b,step,at=0)=>b>a&&Math.floor((b-at+1e-7)/step)>Math.floor((a-at+1e-7)/step)
// One controller per document. No permission prompt, fetch, or sound on page load.
export function installMotionSound(topic){
 const C=window.AudioContext||window.webkitAudioContext
 const app=document.getElementById('app'),btn=document.createElement('button')
 const tools=document.getElementById('tools')||document.querySelector('.tools')
 let enabled=true,ctx,mixer,previous=null,lastTouch=-Infinity,failed=false
 const gain=({bicycle:1.4,heart:1.5,motor:2.2,turbo:1.5,camera:2.3})[topic]||1.5
 try{enabled=localStorage.getItem(preference)!=='off'}catch{}
 btn.id='sfx';btn.type='button';btn.disabled=!C
 btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10v4m4.5-8v12M12 3v18m4.5-14v10M21 9v6"/><path class="slash" d="M3 3l18 18"/></svg><span></span>'
 tools.prepend(btn)
 const autoHeart=()=>topic==='heart'&&document.getElementById('play')?.getAttribute('aria-pressed')==='true'&&!ctx
 function paint(){
  const en=document.documentElement.lang.startsWith('en')
  const on=!!C&&enabled&&!failed&&!autoHeart()
  btn.dataset.state=!C?'unsupported':failed?'blocked':on?'on':'off'
  btn.setAttribute('aria-pressed',String(on))
  btn.lastChild.textContent=en?'Sound':'音效'
  btn.title=!C?(en?'Motion audio unavailable':'此浏览器不支持运动音效'):on?
   (en?'Mute motion sounds':'关闭运动音效'):(en?'Enable motion sounds':'开启运动音效')
  btn.setAttribute('aria-label',btn.title)
 }
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 function stop(){mixer?.stop();previous=null}
 function unlock(){
  if(!C||!enabled||document.hidden)return
  try{
   if(!ctx||ctx.state==='closed'){
    ctx=new C({latencyHint:'interactive'})
    mixer=makeMixer(ctx)
    ctx.onstatechange=()=>{if(ctx.state!=='running')stop();else{failed=false;paint()}}
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{failed=true;paint()})
   failed=false
  }catch{failed=true}
  paint()
 }
 btn.onclick=()=>{
  enabled=!enabled||failed||autoHeart()
  try{localStorage.setItem(preference,enabled?'on':'off')}catch{}
  if(enabled)unlock();else stop()
  paint()
 }
 // The heart may begin its visual cycle before a gesture. Show the muted
 // icon until tapping Sound or a playback control can actually unlock audio.
 if(topic==='heart')new MutationObserver(paint).observe(document.getElementById('play'),{attributes:true,attributeFilter:['aria-pressed']})
 const controls='#play,#quick,#quick-play,#motion,#replay,#restart,[id^=demo-],#pump,#valve,#exchange,#fire,#wind,#explain,#power,#speed,#rate,#mode,#aperture,#focusDist'
 function activate(e){
  if(e.target.closest?.(controls))unlock()
 }
 // iOS needs resume() on a real gesture, before any model or voice promises.
 window.addEventListener('click',activate,true)
 window.addEventListener('input',activate,true)
 window.addEventListener('pointerdown',e=>{if(e.target.matches('input,select'))activate(e)},true)
 window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('input,select,button,a'))unlock()},true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop)
 paint()
 function frame(data){
  if(!enabled||!mixer||ctx.state!=='running'||document.hidden)return
  const last=previous
  previous=data
  mixer.frame(app.classList.contains('speaking'),gain)
  return last
 }
 function bike(m,speed,teeth){
  const old=frame(m)
  if(!old)return
  const wheels=m.wheels-old.wheels,steer=Math.abs(m.steer-old.steer)
  const rolling=wheels>0&&wheels<.6
  const rollingGain=rolling?bounded(speed*(m.time>1&&m.time<2.5&&m.pressure?1-(m.time-1)/1.5:1),0,1.5):0
  mixer.layer('road',395+140*rollingGain,.051*rollingGain,'wind')
  mixer.layer('brake',1360,.110*rollingGain*m.pressure,'wind')
  mixer.layer('steer',560,steer>.025&&steer<16?.065:0,'wind')
  if(!rolling)return
  // One roller per tooth. The depicted drivetrain is locked, so there is
  // no freehub chatter while it is driven. A second contact follows at the cog.
  const a=old.turns*teeth,b=m.turns*teeth
  const count=Math.min(4,Math.floor(b)-Math.floor(a))
  for(let i=0;i<count;i++){
   const at=i*.048/Math.max(1,speed),pitch=.94+.1*Math.random()
   mixer.hit('chain',.104,pitch,at)
   mixer.hit('tooth',.057,pitch,.019/Math.max(.7,speed)+at)
  }
 }
 function heart(s,period,first,second){
  const old=frame(s)
  if(!old)return
  const dt=s.clock-old.clock
  if(dt<=0||dt>period/2){mixer.layer('flow',260,0,'wind');return}
  const flow=bounded((s.filling-old.filling+s.ejection-old.ejection)/dt/6,0,1)
  mixer.layer('flow',200+180*flow,.012+.105*flow,'wind')
  if(intervalCrossed(old.clock,s.clock,period,first))mixer.hit('lub',.39)
  if(intervalCrossed(old.clock,s.clock,period,second))mixer.hit('dub',.315)
 }
 function power(o,speed,rpm,shaft,mode){
  const old=frame({angle:o.angle,spin:o.spin})
  if(!old)return
  if(o.angle===old.angle&&o.spin===old.spin)return
  // RPM is the operating point displayed in the lesson. The visible
  // mechanism is slowed down. Only the event accents follow its angle.
  const timeScale=Math.pow(speed,.28),hz=rpm/60*timeScale
  if(topic==='motor'){
   const load=bounded(rpm/4500,.1,1)
   const g=(.6+.4*load)*(mode===2?.8:1)
   mixer.layer('field',hz*4,.051*g)
   mixer.layer('rotor',hz*8,.027*g)
   mixer.layer('mesh1',hz*18,.012*g)
   mixer.layer('mesh2',hz*20/3,.015*g)
   mixer.layer('stator',340+hz*12,.048*g,'wind')
  }else{
   const load=bounded((rpm-900)/3000,0,1)
   // Two combustion events per crank revolution in a four-stroke inline four.
   mixer.layer('crank',hz,.025)
   mixer.layer('exhaust',hz*2,.071+.023*load,'triangle')
   mixer.layer('pulses',hz*4,.037)
   mixer.layer('valves',hz*6,.018)
   mixer.layer('intake',220+hz*4,.128,'wind')
   mixer.layer('boost',shaft/60*timeScale,.005+.015*load)
   mixer.layer('air',720+shaft/90,.02+.07*load,'wind')
   if(o.angle-old.angle<Math.PI&&intervalCrossed(old.angle,o.angle,Math.PI))mixer.hit('fire',.163)
  }
 }
 function camera(key,phase,pose){
  const old=frame({key,phase,...pose})
  if(!old||key!==old.key||phase<old.phase)return
  if(key==='shoot'){
   if(crossed(old.push,pose.push,.42))mixer.hit('release',.128)
   if(crossed(old.lead,pose.lead,.001))mixer.hit('curtain',.27)
   if(crossed(old.trail,pose.trail,.999))mixer.hit('catch',.244)
  }
  if(key==='wind'){
   if(intervalCrossed(old.feed,pose.feed,1/23))mixer.hit('wind',.137,.90+.18*Math.random())
   if(crossed(old.feed,pose.feed,.999))mixer.hit('catch',.16)
   if(old.stroke>.06&&pose.stroke<=.06)mixer.hit('return',.17)
  }
  if(key==='focus'&&Math.floor(old.q*35)!==Math.floor(pose.q*35))mixer.hit('focus',.09,.91+.13*Math.random())
  if(old.N!==pose.N||old.speed!==pose.speed)mixer.hit('dial',.142)
 }
 function setting(kind){
  if(!enabled||!mixer||ctx.state!=='running'||document.hidden)return
  const now=performance.now()
  if(now-lastTouch<38)return
  lastTouch=now
  mixer.frame(false,gain)
  if(kind==='q')mixer.hit('focus',.103,.92+Math.random()*.15)
  else mixer.hit('dial',.135)
 }
 return {bike,heart,power,camera,setting,stop,lesson(data,fn){const old=frame(data);if(old)fn(mixer,old)}}
}

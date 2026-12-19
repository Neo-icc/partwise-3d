// Companion visualizations use the same state as the 3D scene.
import {flight,defaults} from './physics.js'
const $=s=>document.getElementById(s)
const word=(a,b)=>document.documentElement.lang.startsWith('en')?b:a
const set=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
export function extras(id,ui,pause,redraw){
 const bio=id==='emotion'
 const block=document.createElement('section')
 block.innerHTML='<div id="reading"><span id="lineA"></span><strong id="lineB"></strong></div><canvas width="540" height="138" id="trace"></canvas>'
 block.id='meter'
 $('rail').insertBefore(block,$('story'))
 const ctx=$('trace').getContext('2d')
 const action=document.createElement('button')
 action.id='contrast'
 $('views').append(action)
 const pop=document.createElement('dialog')
 pop.id='testAir'
 pop.innerHTML='<div class="row hd"><h2 id="airTitle"></h2><button class="close" id="airClose" type="button">×</button></div><div id="airBody"><p id="airGuide"></p><div class="row"><label for="air" id="airLabel"></label><strong id="airValue"></strong></div><input type="range" min="0" max="100" id="air" value="100"><div class="row"><button id="none"></button><button id="normal"></button></div><div id="airTracks"></div><p id="airNote"></p></div>'
 document.body.append(pop)
 function display(){
  const n=+$('air').value
  set('airValue',n+'%')
  $('air').style.setProperty('--f',n+'%')
  const lift=flight(0,0,{...defaults.plane,rho:n}).lift
  const captions=[
   [word('机翼升力','Wing lift'),lift.toFixed(0)+' kN',n,'#1674a8'],
   [word('涡扇可用推力','Turbofan thrust'),n+'%',n,'#16896d'],
   [word('火箭喷气动量项','Rocket momentum term'),'100%',100,'#db472a']]
  $('airTracks').replaceChildren(...captions.map(([label,value,x,tint])=>{
   const row=document.createElement('div')
   row.innerHTML='<div class="row"><span>'+label+'</span><b>'+value+'</b></div><div class="track"><i></i></div>'
   Object.assign(row.querySelector('i').style,{background:tint,width:x+'%'})
   return row
  }))
  set('airNote',word('涡扇需要吸入空气，机翼也需要气流。火箭自带燃料和氧化剂。固定排气速度和质量流量时，喷气的动量项不变。总推力还包含压差项。','Turbofans draw in air and wings need airflow. A rocket carries its own oxidizer. At fixed exhaust speed and mass flow the momentum term stays constant. Total thrust also depends on pressure.'))
 }
 $('air').oninput=display
 $('none').onclick=()=>{$('air').value=0;display()}
 $('normal').onclick=()=>{$('air').value=100;display()}
 $('airClose').onclick=()=>pop.close()
 function localize(){
  set('contrast',bio?(ui.brain?word('全身','Body'):word('脑区','Brain')):word('空气实验','Air lab'))
  action.setAttribute('aria-pressed',String(!!ui.brain))
  set('airTitle',word('没有空气，还能飞吗？','Can it fly in a vacuum?'))
  set('airGuide',word('保持空速 100 米/秒、迎角 8°。把空气密度降到零。涡扇推力采用简化的比例关系。','Hold speed at 100 m/s and angle of attack at 8°. Reduce air density to zero. Turbofan thrust uses a proportional approximation.'))
  set('airLabel',word('相对空气密度','Relative density'));set('none',word('真空','Vacuum'));set('normal',word('海平面','Sea level'))
  $('airClose').setAttribute('aria-label',word('关闭','Close'))
 }
 action.onclick=()=>{
  if(bio){ui.brain=!ui.brain;localize();redraw();return}
  pause();display();pop.showModal()
 }
 const path=(fn,c,width=3)=>{
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath()
  for(let j=0;j<=120;j++)ctx.lineTo(...fn(j/120))
  ctx.stroke()
 }
 function pointer(x,y){
  ctx.fillStyle='#dc412c';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()
 }
 function update(o,t){
  block.hidden=ui.chosen.size>0||ui.guided||ui.explode>.01
  if(block.hidden||!block.offsetWidth)return
  ctx.clearRect(0,0,540,138)
  if(id==='plane'){
   const glide=ui.mode===6
   set('lineA',glide?word('滑翔 · 航迹角','Glide angle'):word('迎角与升力','Angle of attack & lift'))
   set('lineB',(glide?o.path:o.alpha).toFixed(1)+'°')
   if(glide){
    const f=x=>[10+x*520,12+x*108]
    path(f,'#2583b4');pointer(...f(t))
   }else{
    const point=x=>{
     const y=flight(0,0,{...ui.params,alpha:x*28-4,flap:o.f})
     return [10+x*520,111-y.cl*45]
    }
    path(x=>[10+x*520,111],'#ccd8e2',2)
    path(point,'#1887ac',4);pointer(...point((o.alpha+4)/28))
   }
  }else if(bio){
   set('lineA',word('心跳节律示意','Pulse rhythm'));set('lineB',o.bpm+' bpm')
   path(x=>{
    const ph=((o.beats+(x-1)*o.bpm/25)%1+1)%1
    return [x*540,106-88*Math.exp(-((ph-.17)**2)/.007)-23*Math.exp(-((ph-.43)**2)/.017)]
   },'#cd4550',3)
  }else if(o.space){
   set('lineA',word('初速度','Initial velocity'));set('lineB',o.orbit.speed.toFixed(2)+' km/s')
   const pts=o.orbit.pts
   const alt=pts.map(q=>Math.hypot(...q)-6371)
   const scale=100/Math.max(420,...alt)
   const f=x=>[10+x*520,121-scale*alt[Math.round(x*(alt.length-1))]]
   path(x=>[10+x*520,121],'#d3dce5');path(f,'#2487b1');pointer(...f(t))
  }else{
   set('lineA',word('推进剂余量示意','Propellant levels'));set('lineB',o.u<.35?word('一级','Stage 1'):word('二级','Stage 2'))
   ctx.font='bold 23px sans-serif';ctx.fillStyle='#707985'
   for(const i of [0,1]){
    ctx.fillStyle='#707985';ctx.fillText(String(i+1),5,48+55*i)
    ctx.fillStyle='#dfe6ee';ctx.fillRect(40,30+55*i,490,20)
    ctx.fillStyle=i?'#d9792e':'#2288bc';ctx.fillRect(40,30+55*i,490*(i?o.fuel2:o.fuel1),20)
   }
  }
 }
 return {localize,update}
}

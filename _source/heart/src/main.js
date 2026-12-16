import './style.css'
import {installVoice} from '../../voice/player.js'
import {installMotionSound} from '../../sound/motion.js'
import {createElement,Box,Layers,Repeat2,List,RotateCcw,CircleHelp,Maximize,Minimize,HeartPulse,PanelsTopLeft,ArrowRightLeft,Play,Pause,ArrowLeft,ScanEye,Focus,ChevronLeft,ChevronRight,Info,ArrowUpRight,Palette,Plus,Minus,Scan,Tags,Droplets,ChevronDown,Rotate3d,Mouse,MousePointer2,Activity,X,Check} from 'lucide'
import {studio} from './studio.js'
import {sample,starts,period} from './cycle.js'
import {parts,guides,stages} from './content.js'
const sfx=installMotionSound('heart')
const icons={Box,Layers,Repeat2,List,RotateCcw,CircleHelp,Maximize,Minimize,HeartPulse,PanelsTopLeft,ArrowRightLeft,Play,Pause,ArrowLeft,ScanEye,Focus,ChevronLeft,ChevronRight,Info,ArrowUpRight,Palette,Plus,Minus,Scan,Tags,Droplets,ChevronDown,Rotate3d,Mouse,MousePointer2,Activity,X,Check}
const $=k=>document.getElementById(k)
const icon=k=>createElement(icons[k])
const make=(tag,cls='',txt='')=>{let o=document.createElement(tag);o.className=cls;o.textContent=txt;return o}
for(const e of document.querySelectorAll('[data-i]'))e.replaceWith(icon(e.dataset.i.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join('')))
const words={
 follow:['跟随带圈的示踪点','Follow the ringed tracers'],lung:['肺部吸氧','In lungs'],tissues:['组织释氧','In tissues'],
 title:['心脏与血流','The heart'],intro:['成人心脏 · 结构与功能','Anatomy and blood flow'],outer:['整体','Exterior'],cut:['剖面','Section'],loop:['双循环','Circulation'],
 demo:['联动演示','Demonstrations'],pump:['心腔舒缩','Chamber motion'],valve:['瓣膜开合','Valve motion'],exchange:['血氧变化','Oxygen exchange'],
 catalog:['结构目录','Structures'],restore:['全部复原','Reset all'],back:['返回整体','Back'],clear:['清空选择','Clear'],xray:['原位透视','X-ray'],solo:['仅看所选','Solo'],isolate:['独立查看','Inspect'],surface:['完整外观','Exterior'],expose:['心腔剖面','Section'],rich:['富氧血','O₂ rich'],poor:['低氧血','O₂ poor'],real:['近似血色','Reds'],vol:['左心室容积 · 示意','LV volume · est.'],rotate:['拖动旋转','Drag to orbit'],wheel:['滚轮缩放','Scroll to zoom'],pick:['点击多选，再点取消','Click to toggle parts'],ref:['示例心率 75 次/分','Reference 75 bpm'],
 help:['使用与模型说明','Guide and limits'],full:['全屏','Full screen'],exit:['退出全屏','Exit full screen'],close:['关闭','Close'],zin:['放大','Zoom in'],zout:['缩小','Zoom out'],home:['重置视角','Reset view'],labels:['显示或隐藏名称','Toggle labels'],streams:['显示或隐藏血流示踪','Toggle blood flow'],palette:['切换为鲜红和暗红','Use two shades of red'],play:['播放','Play'],pause:['暂停','Pause'],replay:['从头播放','Replay'],speed:['播放速度','Playback speed'],clock:['心动周期，拖动暂停并定位','Drag to pause and scrub'],slice:['渐隐心脏前壁','Fade the anterior wall'],canvas:['心脏三维模型，可用方向键旋转','3D heart. Use arrow keys to orbit.'],prev:['上一个结构','Previous structure'],next:['下一个结构','Next structure'],read:['结构与功能','Structure and function'],done:['完成','Done'],sel:['已选','Selected'],open:['开放','Open'],closed:['关闭','Closed'],resetcolor:['切换回红蓝示意色','Use red and blue'],key:['示意色 · 低氧血实际为暗红色','Blue indicates oxygen-poor blood.'],realkey:['颜色近似血色，并非血氧测量。','Approximate colors, not oxygen readings.'],schematic:['示意回路 · 肺部吸氧，组织释氧','Schematic · gains O₂ in lungs, releases it in tissues'],front:['正面观 · 图左为人体右侧','Anterior · patient’s right is on the left'],rear:['背面观 · 图左为人体左侧','Posterior · patient’s left is on the left'],side:['侧面观','Lateral view'],tilt:['斜面观','Oblique view'],tip:['示意图 · 外周路径与耗时非等比','Schematic · paths and transit times not to scale'],demoValve:['四组瓣膜','The four valves'],
 valveCopy:['充盈时，房室瓣开。射血时，半月瓣开。两个等容阶段，四组瓣膜都关闭。','The AV valves open for filling and the semilunar valves for ejection. All four close during the isovolumic phases.'],
 routeCopy:['体循环把富氧血从左心室送到全身，低氧血返回右心房。肺循环从右心室出发，在肺部吸氧后回到左心房。','Systemic blood leaves the left ventricle and returns to the right atrium. The right ventricle sends it to the lungs to gain oxygen and return to the left atrium.']
}
let lang=0,sim,playing=false,clock=.07,speed=.25,last=0,requested=0,saved=null,active=null,lastPhase=-1,shownValve=false
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const o={view:'outer',cut:0,sel:new Set(),focus:null,vision:'xray',streams:true,labels:true,real:false}
let voice,spoken,lastDemo=null
const t=k=>words[k][lang],name=i=>parts[i][lang]
const vis=(id,b)=>$(id).hidden=!b
const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b))
const hint=(el,s)=>{el.title=s;el.setAttribute('aria-label',s)}
const viewNames=['outer','cut','loop']
const tags=[],rows=[],phaseButtons=[],ns='http://www.w3.org/2000/svg'
const list=$('list'),guide=$('guide')
const order=[0,1,2,3,4,9,10,11,12,5,6,7,8,13,14,15]
for(const i of order){
 const b=make('button','part')
 b.dataset.id=i
 b.append(make('small','',String(order.indexOf(i)+1).padStart(2,'0')),make('span'),icon('Check'))
 b.onclick=()=>toggle(i)
 $('rows').append(b);rows[i]=b
 const tag=make('button','tag')
 tag.dataset.id=i;tag.onclick=()=>toggle(i)
 const path=document.createElementNS(ns,'path'),c=document.createElementNS(ns,'circle')
 c.setAttribute('r',4.4);$('guides').append(path,c);$('tags').append(tag)
 tags[i]={b:tag,path,c}
}
for(let i=0;i<5;i++){
 const b=make('button')
 b.onclick=()=>seek([.14,.35,.425,.56,.765][i])
 $('phases').append(b);phaseButtons.push(b)
}
const traceXY=s=>[s.t/.8*130+2,28-(s.volume-50)/70*24]
$('trace').setAttribute('d',Array.from({length:160},(_,i)=>(i?'L':'M')+traceXY(sample(.005*i)).join(' ')).join(' '))
function refreshLabels(){
 if(o.focus!==null||!o.labels)return
 const loop=o.view==='loop',cut=o.cut>=.48
 const b=$('area').getBoundingClientRect()
 const narrow=innerWidth<950||b.height<390
 let ids=loop?[14,15,6,7,8,5]:cut?[0,1,2,3,9,11,10,12]:[5,8,6,0,1,3,7,13]
 if(narrow)ids=loop?[14,15,6,5]:cut?[0,1,2,3]:[5,8,1,3]
 if(o.sel.size)ids=[...o.sel].reverse().concat(o.vision==='solo'||shownValve?[]:ids)
 ids=[...new Set(ids)].filter(id=>(loop||id<14)&&(o.sel.has(id)||cut||loop||!([4,9,10,11,12].includes(id)))&&!(cut&&id===13&&!o.sel.has(13)))
 if(spoken)ids=spoken
 const mid=b.x+b.width/2,tools=$('tools')
 const maxX=innerWidth-(tools.offsetWidth<100?tools.offsetWidth+parseFloat(getComputedStyle(tools).right)+9:8)
 const lower=tools.offsetWidth>100?6:$('rail').getBoundingClientRect().right+8
 const onscreen=new Set()
 const spacing=narrow?28:38, maxCount=Math.max(1,Math.floor((b.height-6)/spacing))
 const cols=[[],[]]
 for(const id of ids){
   const item=parts[id],pt=item[cut?5:4]
   let [x,y,z]=sim.project(pt,id<14)
   const [restX,restY]=sim.project(pt,false)
   if(x<2||x>innerWidth-2||y<b.top-8||y>b.bottom+7||z>1)continue
   let side=item[6]
   if(Math.cos(sim.state.yaw)<0)side*=-1
   if(Math.abs(restX-mid)>b.width*.18)side=restX<mid?-1:1
   let group=cols[side===1?1:0]
   if(group.length>=maxCount)continue
   group.push({id,x,y,side,restY})
 }
 for(const group of cols){
   group.sort((l,r)=>l.restY-r.restY)
   let top=b.y+13
   for(const k of group){k.target=Math.max(k.restY,top);top=k.target+spacing}
   let bottom=b.bottom-13
   for(const k of [...group].reverse()){
     const {id,x,y,side}=k
     const {b:label,path,c}=tags[id]
     const sy=Math.min(k.target,bottom)
     bottom=sy-spacing
     const edge=narrow?Math.min(.305*b.height,.285*b.width):Math.min(.41*b.height,.328*b.width)
     const width=tags[id].width
     const gap=narrow?5:12
     const left=Math.max(lower,Math.min(maxX-width,side>0?mid+edge:mid-edge-width))
     const end=side>0?left:left+width
     if(Math.abs(x-end)<gap&&Math.abs(sy-y)<16&&sim.state.zoom>1.33)continue
     onscreen.add(id)
     label.style.transform='translate('+Math.round(left)+'px,'+Math.round(sy-tags[id].height/2)+'px)'
     path.setAttribute('d','M'+x.toFixed(1)+','+y.toFixed(1)+' L'+(end-side*Math.min(Math.abs(x-end)*.39,24))+','+sy+' H'+end)
     c.setAttribute('cx',x);c.setAttribute('cy',y)
   }
 }
 tags.forEach(({b,path,c},i)=>{
   const show=onscreen.has(i)
   b.style.visibility=show?'visible':'hidden'
   path.style.display=c.style.display=show?'':'none'
 })
}
function hover(id,x,y){
 const tip=$('tooltip');tip.hidden=id==null
 $('view').classList.toggle('pointing',id!=null)
 if(id!=null){
   tip.textContent=name(id)
   tip.style.left=Math.max(85,Math.min(x,innerWidth-85))+'px';tip.style.top=(y<100?y+56:y-14)+'px'
 }
}
function resize(){
 if(!sim)return
 $('app').style.setProperty('--used',$('rail').offsetHeight+'px')
 for(const {b} of tags){tags[b.dataset.id].width=b.offsetWidth;tags[b.dataset.id].height=b.offsetHeight}
 sim.resize();request()
}
function translate(){
 document.documentElement.lang=lang?'en':'zh-CN';document.title=t('title')+' · Partwise'
 for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t)
 for(const e of document.querySelectorAll('[data-h]'))hint(e,t(e.dataset.h))
 $('lang').textContent=lang?'中':'EN';hint($('lang'),lang?'简体中文':'English')
 for(let i=0;i<parts.length;i++){
   rows[i].querySelector('span').textContent=tags[i].b.textContent=name(i)
 }
 phaseButtons.forEach((b,i)=>{
   b.textContent=lang?['Filling','Atria','Iso. contr.','Eject','Iso. relax.'][i]:stages[i][0]
   hint(b,stages[i][lang]+' · '+Math.round(1000*starts[i])+'–'+Math.round(1000*starts[i+1])+' ms')
 })
 sync()
}
function updatePlayer(){
 if(!playing)sfx.stop()
 const b=$('play')
 b.replaceChildren(icon(playing?'Pause':'Play'));pressed(b,playing);hint(b,t(playing?'pause':'play'))
 $('speed').value=String(speed)
}
function sync(){
 const picked=o.sel.size,id=o.focus??active,ins=o.focus!==null
 const loop=o.view==='loop'&&!ins
 vis('exchangePanel',loop&&!picked&&o.streams)
 $('app').classList.toggle('circuit',loop)
 hover()
 vis('intro',!picked&&!ins);vis('selection',picked||ins);vis('picks',!ins)
 vis('back',ins);vis('browse',ins);vis('isolate',!ins);vis('labels',!ins);vis('views',!ins)
 vis('tags',!ins&&o.labels)
 vis('sectioning',!loop&&(!ins||id<9))
 vis('legend',!ins||id!==13)
 vis('orientation',!ins)
 $('app').classList.toggle('real',o.real)
 $('count').textContent=(picked?picked+'/':'')+parts.length
 $('count').classList.toggle('picked',!!picked)
 $('total').textContent=t('sel')+' '+String(picked).padStart(2,'0')
 $('clearlist').disabled=!picked;$('done').textContent=t('done')+' · '+picked
 $('slice').value=100*o.cut
 $('slice').style.setProperty('--pct',100*o.cut+'%');$('pct').textContent=Math.round(o.cut*100)+'%'
 pressed($('solo'),o.vision==='solo');pressed($('xray'),o.vision==='xray')
 for(const v of viewNames)pressed($(v),o.view===v)
 for(const v of ['streams','labels'])pressed($(v),o[v])
 pressed($('palette'),o.real);hint($('palette'),t(o.real?'resetcolor':'palette'))
 $('palette').querySelector('span').textContent=o.real?(lang?'R/B':'红蓝配色'):t('real')
 $('hint').textContent=t(loop?'schematic':o.real?'realkey':'key')
 for(let i=0;i<parts.length;i++){
   const selected=o.sel.has(i)
   pressed(tags[i].b,selected);pressed(rows[i],selected)
   tags[i].b.classList.toggle('faint',!!picked&&!selected&&o.vision==='xray')
 }
 $('chips').replaceChildren()
 for(const i of o.sel){
   const div=make('div','chip'+(i===id?' on':'')),b=make('button','',name(i)),r=make('button')
   b.onclick=()=>{active=i;shownValve=false;sync()}
   r.append(icon('X'));hint(r,(lang?'Remove ':'移除')+name(i));r.onclick=()=>toggle(i)
   div.append(b,r);$('chips').append(div)
 }
 const current=$('chips').querySelector('.on')
 if(current)$('chips').scrollLeft=current.offsetLeft-16
 if(id!=null){
   const allValves=!ins&&[9,10,11,12].every(i=>o.sel.has(i))
   $('name').textContent=allValves&&shownValve?t('demoValve'):name(id)
   $('summary').textContent=allValves&&shownValve?t('valveCopy'):parts[id][2+lang]
   vis('isolate',!ins&&id<14&&!(allValves&&shownValve))
   vis('read',!(allValves&&shownValve))
   const valveIds=allValves?[9,11,10,12]:[id].filter(i=>i>=9&&i<=12)
   vis('valvestate',valveIds.length>0);$('valvestate').replaceChildren()
   for(const i of valveIds){
     const line=make('div','row')
     const label=make('b');label.dataset.v=i;line.append(make('span','',name(i)),label);$('valvestate').append(line)
   }
 }
 $('orientation').textContent=''
 lastPhase=-1;updatePlayer();sim.mode(o);resize()
}
function draw(now){
 requested=0
 if(playing&&last&&!spoken)clock+=Math.min(.16,Math.max(0,(now-last)*.001))*speed
 last=now
 const s=sample(clock)
 if(playing)sfx.heart(s,period,starts[2],starts[4])
 else sfx.stop()
 const points=sim.render(s)
 for(const [id,{progress,color}] of Object.entries(points)){
   $(id).style.left=progress*100+'%';$(id).style.backgroundColor=color
 }
 refreshLabels()
 if(lastPhase!==s.phase){
   $('phase').textContent=stages[s.phase][lang];$('phaseDesc').textContent=stages[s.phase][2+lang]
   phaseButtons.forEach((b,i)=>pressed(b,i===s.phase));lastPhase=s.phase
 }
 const time=Math.min(799,Math.floor((s.t+.0000001)*1000))
 $('timer').textContent=(time/1000).toFixed(2)+' / 0.80 s'
 $('clock').value=time;$('clock').style.setProperty('--pct',(time/799*100)+'%')
 $('ml').textContent=Math.round(s.volume)
 const [x,y]=traceXY(s)
 $('cursor').setAttribute('cx',x);$('cursor').setAttribute('cy',y)
 for(const b of $('valvestate').querySelectorAll('b')){
   const on=([9,11].includes(+b.dataset.v)?s.va:s.vs)>.01
   b.textContent=t(on?'open':'closed');b.classList.toggle('on',on)
 }
 const front=Math.cos(sim.state.yaw)
 $('orientation').textContent=t(o.view==='loop'?'tip':Math.abs(sim.state.pitch)>.8?'tilt':front>.64?'front':front<-.64?'rear':'side')
 if(playing&&!spoken)request()
}
function request(){if(!requested)requested=requestAnimationFrame(draw)}
function play(v){playing=v;last=0;updatePlayer();request()}
function seek(t){clock=t;play(false)}
function view(v){
 lastDemo=null
 o.view=v;o.cut=v==='cut'?1:0
 if(v!=='loop'){o.sel.delete(14);o.sel.delete(15);if(!o.sel.has(active))active=[...o.sel].at(-1)??null}
 if(!o.sel.size)o.vision='xray'
 sim.home(v);sync()
}
function toggle(i){
 voice?.stop()
 lastDemo=null
 if(o.sel.has(i))o.sel.delete(i)
 else{
   o.sel.add(i)
   if(i>=14&&o.view!=='loop'){o.view='loop';o.cut=0;sim.home('loop')}
 }
 active=[...o.sel].at(-1)??null;shownValve=false
 if(!o.sel.size)o.vision='xray'
 sync()
}
function clear(){lastDemo=null;o.sel.clear();active=null;shownValve=false;o.vision='xray';sync()}
function inspect(id){
 if(o.focus===null)saved={clock,playing,speed,camera:{...sim.state},cut:o.cut,view:o.view,streams:o.streams}
 o.focus=id;o.cut=0;o.view='outer';o.streams=false
 playing=false;clock=.08;last=0
 sim.mode(o);sim.home('outer');sync()
}
function back(){
 if(!saved)return
 o.focus=null;({clock,playing,speed}=saved)
 Object.assign(o,{cut:saved.cut,view:saved.view,streams:saved.streams})
 Object.assign(sim.state,saved.camera)
 saved=null;last=0;sync()
}
function reset(){
 lastDemo=null
 saved=null;o.focus=null;playing=false;speed=.25;clock=.07;last=0
 Object.assign(o,{sel:new Set(),vision:'xray',cut:0,streams:true,labels:true,real:false,view:'outer'})
 active=null;shownValve=false;sim.mode(o);sim.home();sync()
}
function demo(v){
 o.sel=new Set(v==='valve'?[9,11,10,12]:[])
 active=v==='valve'?12:null;shownValve=v==='valve'
 o.streams=true;o.labels=true;o.vision='xray'
 clock=0;speed=.25;last=0;playing=true
 view(v==='exchange'?'loop':'cut')
 lastDemo=v
}
function narrateHeart({ids,demo}){
 const before={...o},camera={...sim.state},wasPlaying=playing,at=clock
 let from
 playing=true
 return {
  cue(step){
   spoken=step.ids.map(Number)
   const loop=step.mode==='loop'
   const exterior=o.focus!==null||step.mode==='outer'
   o.view=loop?'loop':exterior?'outer':'cut'
   o.streams=o.focus===null
   o.cut=o.view==='cut'?1:0
   if(loop)o.real=false
   const targets=ids.length&&!demo&&o.focus===null?ids:spoken
   const selected=new Set(targets)
   from={...sim.state}
   sync()
   sim.mode({...o,sel:selected,vision:before.vision==='solo'?'solo':'xray'})
   tags.forEach(({b},i)=>{
    b.classList.toggle('voiced',spoken.includes(i))
    b.classList.toggle('faint',!selected.has(i))
   })
  },
  frame(step,p,dt,manual){
   const [a,b]=step.range
   clock=a+(b-a)*p
   if(!manual){
    const u=reduce?1:Math.min(1,p*7)
    const k=u*u*(3-2*u)
    const [yaw,pitch]=step.view
    for(const [key,v] of Object.entries({yaw,pitch,zoom:.96,x:0,y:0}))sim.state[key]=from[key]+(v-from[key])*k
   }
   request()
  },
  play,
  finish(manual){
   spoken=null
   tags.forEach(({b})=>b.classList.remove('voiced'))
   Object.assign(o,before)
   if(!manual)Object.assign(sim.state,camera)
   clock=at;last=0;playing=wasPlaying;sync()
  }
 }
}

function article(info){
 const content=guide.querySelector('article')
 content.replaceChildren()
 $('articleTitle').textContent=info?name(o.focus??active):t('help')
 if(info){
   const id=o.focus??active
   const direction=[
     ['腔静脉 → 右心房 → 三尖瓣','Venae cavae → right atrium → tricuspid valve'],
     ['三尖瓣 → 右心室 → 肺动脉瓣','Tricuspid valve → right ventricle → pulmonary valve'],
     ['肺静脉 → 左心房 → 二尖瓣','Pulmonary veins → left atrium → mitral valve'],
     ['二尖瓣 → 左心室 → 主动脉瓣','Mitral valve → left ventricle → aortic valve']
   ]
   content.append(make('h3','',t('read')),make('p','',parts[id][lang+2]))
   if(id<4)content.append(make('p','',direction[id][lang]))
   if(id>=9&&id<=12)content.append(make('p','',t('valveCopy')))
   content.append(make('h3','',t('loop')),make('p','',t('routeCopy')))
 }
 for(const [i,g] of guides.entries()){
   if(info&&i!==3)continue
   content.append(make('h3','',g[lang]),make('p','',g[lang+2]))
 }
 guide.showModal();guide.scrollTop=0
}
function events(){
 for(const v of viewNames)$(v).onclick=()=>view(v)
 for(const d of ['pump','valve','exchange'])$(d).onclick=()=>demo(d)
 $('xray').onclick=()=>{o.vision=o.vision==='xray'?'all':'xray';sync()}
 $('solo').onclick=()=>{o.vision=o.vision==='solo'?'xray':'solo';sync()}
 $('clear').onclick=$('clearlist').onclick=clear
 $('back').onclick=back
 $('isolate').onclick=()=>inspect(active)
 for(const [k,d] of [['prev',-1],['next',1]])$(k).onclick=()=>inspect(order[(order.indexOf(o.focus)+d+14)%14])
 $('palette').onclick=()=>{o.real=!o.real;sync()}
 for(const v of ['labels','streams'])$(v).onclick=()=>{o[v]=!o[v];sync()}
 $('slice').oninput=e=>{
   o.cut=Number(e.target.value)/100;o.view=o.cut>0?'cut':'outer'
   $('slice').style.setProperty('--pct',o.cut*100+'%');$('pct').textContent=Math.round(o.cut*100)+'%'
   for(const v of viewNames)pressed($(v),o.view===v)
   sim.mode(o);request()
 }
 $('expose').onclick=()=>{$('slice').value=o.cut===1?0:100;$('slice').dispatchEvent(new Event('input'))}
 $('clock').oninput=e=>seek(+e.target.value/1000)
 $('clock').onpointerdown=()=>play(false)
 $('speed').onchange=e=>{speed=Number(e.target.value);last=0}
 $('play').onclick=()=>play(!playing)
 $('replay').onclick=()=>{clock=0;play(true)}
 $('reset').onclick=reset
 $('home').onclick=()=>{sim.home(o.view);request()}
 $('zin').onclick=()=>{sim.scale(1.2);request()}
 $('zout').onclick=()=>{sim.scale(1/1.2);request()}
 $('lang').onclick=()=>{lang=1-lang;translate()}
 $('catalog').onclick=()=>{if(o.focus!==null)back();list.showModal();list.scrollTop=0}
 $('done').onclick=()=>list.close()
 $('help').onclick=()=>article(false)
 $('read').onclick=()=>article(true)
 for(const d of [guide,list]){
   d.querySelector('.close').onclick=()=>d.close()
   d.onclick=e=>{if(e.target===d){
     const r=d.getBoundingClientRect()
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
   }}
 }
 $('full').hidden=!document.fullscreenEnabled
 $('full').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}
 }
 document.onfullscreenchange=()=>{
   $('full').replaceChildren(icon(document.fullscreenElement?'Minimize':'Maximize'))
   $('full').dataset.h=document.fullscreenElement?'exit':'full';hint($('full'),t($('full').dataset.h))
 }
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||list.open||guide.open)return
   if(e.key==='Escape'){if(o.focus!==null)back();else clear();return}
   if(e.target.closest('select,input'))return
   if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();play(!playing)}
   if(e.key==='0')$('home').click()
   if(e.key==='+'||e.key==='=')$('zin').click()
   if(e.key==='-')$('zout').click()
   if(e.target===$('view')&&e.key.startsWith('Arrow')){
     e.preventDefault()
     sim.turn(e.key==='ArrowRight'?-22:e.key==='ArrowLeft'?22:0,e.key==='ArrowUp'?22:e.key==='ArrowDown'?-22:0)
     request()
   }
 })
 window.addEventListener('resize',resize)
 const obs=new ResizeObserver(resize)
 for(const id of ['area','rail','app'])obs.observe($(id))
 document.onvisibilitychange=()=>{last=0}
}
async function start(){
 await document.fonts.load('700 20px Inter')
 sim=studio($('view'),$('area'),toggle,hover)
 sim.request(request)
 events()
 playing=!reduce
 translate()
 voice=installVoice({
  context:()=>({ids:o.focus===null?[...o.sel]:[],focus:o.focus,demo:o.focus!==null?null:lastDemo||(!o.sel.size&&o.view==='loop'?'exchange':null)}),
  begin:narrateHeart
 })
 requestAnimationFrame(()=>{$('loading').hidden=true;resize()})
}
start().catch(e=>{console.error(e);$('loading').textContent='请在支持 WebGL 2 的现代浏览器中打开。 / WebGL 2 is required.'})


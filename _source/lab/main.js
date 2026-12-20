import '../engines/style.css'
import './style.css'
import {senseTools} from './sense-tools.js'
import './senses.css'
import {installVoice} from '../voice/player.js'
import {installMotionSound} from '../sound/motion.js'
import {createElement,ArrowLeft,ArrowRight,List,RotateCcw,CircleHelp,Maximize,Minimize,RectangleHorizontal,X,ChevronDown,Box,MousePointerClick,Plus,Minus,Scan,Tags,Route,Play,Pause,Expand,Shrink,Check,Magnet,Settings,Activity,Wind,RefreshCw,BatteryCharging,Rotate3d,CircleGauge,PlaneTakeoff,MoveVertical,TriangleAlert,PlaneLanding,Power,Rocket,Flame,Unlink,Split,Satellite,Volume2,Orbit,AudioLines,Lightbulb,Gift,Mic,Scale,HeartPulse,Sun,Aperture,Focus,ArrowDownUp,Palette,Glasses,Link,Waves,Music,Plane} from 'lucide'
import {LESSONS,stages,situations,sound} from './content.js'
import {studio} from './view.js'
import {extras} from './extras.js'
import {defaults} from './physics.js'
const sfx=installMotionSound(__LESSON__)
const ID=__LESSON__,lesson=LESSONS[ID],icons={ArrowLeft,ArrowRight,List,RotateCcw,CircleHelp,Maximize,Minimize,RectangleHorizontal,X,ChevronDown,Box,MousePointerClick,Plus,Minus,Scan,Tags,Route,Play,Pause,Expand,Shrink,Check,Magnet,Settings,Activity,Wind,RefreshCw,BatteryCharging,Rotate3d,CircleGauge,PlaneTakeoff,MoveVertical,TriangleAlert,PlaneLanding,Power,Rocket,Flame,Unlink,Split,Satellite,Volume2,Orbit,AudioLines,Lightbulb,Gift,Mic,Scale,HeartPulse,Sun,Aperture,Focus,ArrowDownUp,Palette,Glasses,Link,Waves,Music,Plane}
const $=id=>document.getElementById(id),all=selector=>Array.from(document.querySelectorAll(selector))
const app=$('app'),qs=new Set(),byId=Object.fromEntries(lesson.list.map(item=>[item[0],item]))
const icon=k=>createElement(icons[k]),on=(node,b)=>node.setAttribute('aria-pressed',String(b))
const txt=(node,s)=>{if(node&&node.textContent!==String(s))node.textContent=s}
const el=(tag,s,cls)=>{const o=document.createElement(tag);if(s!=null)txt(o,s);if(cls)o.className=cls;return o}
const btn=(s,fn)=>{const o=el('button',s);o.onclick=fn;return o}
const lab=(n,l)=>{n.title=l;n.setAttribute('aria-label',l)}
const offline=parent!==window&&window.frameElement?.id==='offline-view'
let en=(offline?window.frameElement.dataset.start:location.hash).slice(1).split('-').includes('en')?1:0
const tr=(a,b)=>en?b:a,read=a=>a[en],name=k=>byId[k][1+en],desc=k=>byId[k][3+en]
const local=all('[data-en]').map(n=>[n,n.textContent,n.dataset.en])
for(const n of all('[data-symbol]'))n.replaceWith(icon(n.dataset.symbol))
const ui={title:name,chosen:qs,visibility:'ghost',mode:-1,section:false,energy:true,labels:true,playing:false,speed:1,load:60}
const sense=!!lesson.cues,eye=ID==='eye'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
if(sense)Object.assign(ui,{follow:!reduced,section:true,trial:false})
let fullTour=false,sentence=null
let active='',large=false,legendValue='',lastStage=-1,amount=0,focusBack=null
app.dataset.topic=ID
const demoNames=lesson.icons
let engine,voice,spoken
function labelsUI(){
 const sel=Array.from(qs)
 const desired=spoken?[...spoken,...sel.filter(k=>!spoken.includes(k)&&ui.chosen.has(k))]:sel.length?[active,...sel.filter(k=>k!==active)].filter(Boolean):sense&&ui.mode>=0&&ui.highlight?ui.highlight:ui.brain?['cortex','prefrontal','hippocampus','insula','amygdala','stem']:lesson.views
 const nodes=desired.map(id=>{
  const b=btn(name(id),()=>toggle(id));b.dataset.part=id
  if(spoken?.includes(id))b.className='voiced'
  else if(!spoken&&qs.has(id))b.className='on'
  return b
 })
 $('labels').replaceChildren(...nodes)
 $('leaders').replaceChildren(...nodes.map(()=>{
  const g=document.createElementNS('http://www.w3.org/2000/svg','g')
  g.append(document.createElementNS(g.namespaceURI,'path'),document.createElementNS(g.namespaceURI,'circle'))
  g.lastChild.setAttribute('r','3.35')
  return g
 }))
}
function layoutTags({anchor,w,h}){
 const nodes=Array.from($('labels').children),lines=$('leaders').children
 const small=w<540||h<370
 const used=[],space=small?5:8
 const max=small?(h<250?3:4):7
 const coords=nodes.map((n,i)=>({n,i,p:anchor(n.dataset.part),width:n.offsetWidth,height:n.offsetHeight}))
 for(const {n,i,p:[x,y,z],width:W,height:H} of coords){
  const line=lines[i]
  let best=null
  if(z<1&&x>=0&&x<=w&&y>=0&&y<=h&&used.length<max){
   for(const dir of (x<w/2?[-1,1]:[1,-1])){
    for(const dy of [0,-1,1,-2,2,-3,3]){
     const shift=sense?(small?Math.min(58,w*.14):Math.min(128,w*.16)):small?24:Math.min(84,w*.085)
     const xx=Math.min(w-W-space,Math.max(space,x+shift*dir-(dir===1?0:W)))
     const yy=Math.max(space,Math.min(h-H-space,y-H/2+dy*(H+4)))
     if(ui.inset&&xx<ui.inset.x+ui.inset.r&&yy<ui.inset.y+ui.inset.r+13)continue
     if(used.some(a=>xx<a.x+a.w+4&&xx+W+4>a.x&&yy<a.y+a.h+4&&yy+H+4>a.y))continue
     if(coords.some(({p:[a,b]})=>xx<a+5&&xx+W>a-5&&yy<b+5&&yy+H>b-5))continue
     const join=Math.min(xx+W,Math.max(xx,x))
     const score=Math.abs(dy)*6+(dir===(x<w/2?-1:1)?0:8)+Math.min(xx,w-xx-W)*.15+Math.max(0,shift*.88-Math.abs(x-join))*.42
     if(!best||score<best.score)best={x:xx,y:yy,w:W,h:H,join,score}
    }
   }
  }
  n.style.visibility=best?'visible':'hidden'
  line.style.display=best?'':'none'
  if(!best)continue
  used.push(best)
  n.style.transform='translate('+Math.round(best.x)+'px,'+Math.round(best.y)+'px)'
  const edge=best.y+H/2
  line.firstChild.setAttribute('d','M'+x.toFixed(1)+' '+y.toFixed(1)+' L'+((x+best.join)/2).toFixed(1)+' '+edge.toFixed(1)+' H'+best.join)
  line.lastChild.setAttribute('cx',x);line.lastChild.setAttribute('cy',y)
 }
}
const plane=ID==='plane',rocket=ID==='rocket'
const phases=[['起飞前','Ready'],['加速','Accelerate'],['抬轮','Rotate'],['爬升','Climb']]
const fields=lesson.settings
let field=fields[0],cursor=0
ui.params={...defaults[ID]}
ui.duration=()=>lesson.duration[Math.max(0,ui.mode)]
const side=sense?senseTools({ID,lesson,ui,tr,read,txt,btn,el,on,lab,icon,
 tour(){fullTour=true;$('explain').click();fullTour=false},
 notes(){openInfo()},speak(i,j){sentence=[i,j];$('explain').click();sentence=null},
 follow(){if(ui.follow){engine.release();ui.follow=false}else{ui.follow=true;engine.view()}engine.request()},
 correct(){ui.trial=true;ui.params.correct=!side.corrected();readout();engine.request()},
 go:demo,
}):extras(ID,ui,()=>play(false),()=>{engine.view();sync()})
function update({o,t,progress,anchor,w,h,active:flow}){
 cursor=t;amount=progress;side.update(o,t)
 if(ui.ended){ui.ended=false;playback()}
 if(ui.playing)sound(sfx,ID,ui.mode,o,t)
 else sfx.stop()
 const v=Math.round(progress*100)
 $('explosion').value=v;$('explosion').style.setProperty('--f',v+'%');txt($('progress'),v+'%')
 $('time').value=Math.round(t*1000);$('time').style.setProperty('--f',t*100+'%')
 txt($('clock'),Math.round(t*100)+'%')
 $('stage').style.setProperty('--floor',0)
 if(sense&&ui.mode>=0&&ui.highlightKey!==o.cue[0]){
  ui.highlight=o.cue[1].split(' ');ui.highlightKey=o.cue[0]
  if(!qs.size&&!spoken)labelsUI()
 }
 if(ui.labels)layoutTags({anchor,w,h})
 const m=ui.mode,trial=ID==='emotion'&&m===6
 $('contexts').hidden=!trial
 let items=lesson.legends,phase=m<0?tr('演示进度','Timeline'):lesson.demos[m][en],values
 if(sense){
  if(m>=0)phase=String(m+1).padStart(2,'0')+' · '+lesson.demos[m][en]
  if(eye){
   values=m===6?[[tr('近视','Myopia'),o.D,'D'],[tr('焦点','Focus'),o.delta>.01?tr('偏前','Front'):tr('清晰','Sharp'),'']]:[[tr('瞳孔','Pupil'),o.diameter.toFixed(1),'mm'],[tr('物距','Range'),Math.round(o.distance),'cm']]
   if(m===1)values[1]=[tr('开口面积','Area'),o.area.toFixed(1),'mm²']
   items=m===1?[]:m===5?[items[2]]:m===6?[[tr('远处的光','Distant rays'),'Distant rays','#e37919']]:items.slice(0,m<0||m===4?3:2)
  }else{
   values=[[tr('频率','Frequency'),o.freq,'Hz'],[tr('振幅','Amplitude'),Math.round(o.amp),'%']]
   if(m===6){
    values=[[tr('压差示意','Pressure'),Math.round(o.pressure*100),'%'],[tr('咽鼓管','Tube'),o.swallow>.15?tr('打开','Open'):tr('关闭','Shut'),'']]
    items=[]
   }
  }
  if(!ui.section)items=[]
  if(!ui.trial&&m>=0){
   const display=eye?({light:Math.round(o.light),distance:Math.round(o.distance),myopia:o.D}):({freq:o.freq,amp:Math.round(o.amp)})
   const v=display[field[0]]
   if(Number.isFinite(v)){
    $('power').value=v;$('power').style.setProperty('--f',100*(v-field[3])/(field[4]-field[3])+'%')
    txt($('percent'),v+field[6]);$('power').setAttribute('aria-valuetext',v+field[6])
   }
  }
 }else if(plane){
  if(o.stall)phase=tr('失速 · 气流分离','Stall · separation')
  else if(m===1)phase=read(phases[t<.04?0:t<.43?1:t<.59?2:3])
  else if(m===5)phase=t<.51?tr('进近','Approach'):tr('接地减速','Braking')
  else if(o.rho===0)phase=tr('真空 · 无气动力','Vacuum')
  values=[[tr('升力','Lift'),Math.round(o.lift),'kN'],[tr('重力','Weight'),Math.round(o.weight),'kN']]
  if(field[0]==='thrust'||m===6)values=[[tr('推力','Thrust'),Math.round(o.thrust),'kN'],[tr('阻力','Drag'),Math.round(o.drag),'kN']]
  if(m===4)values[1]=[tr('迎角','AoA'),o.alpha.toFixed(1),'°']
 }else if(rocket){
  phase=read(stages[o.phase])
  values=[[tr('气压','Pressure'),(100*o.pressure).toFixed(0),'%'],[tr('推力示意','Engine'),Math.round(o.throttle*100),'%']]
  if(!ui.section)items=[[tr('发射时间按阶段压缩','Mission time compressed'),'Mission time compressed','#dd432a']]
  if(o.test){
   phase=tr('二级工作','Upper stage')
   items=[[o.inside?tr('舱内 · 结构传声','Inside · vibration'):o.pressure?tr('舱外 · 空气传声','Outside · air'):tr('真空 · 舱外无声','Vacuum · silent outside'),'','#2c91be']]
   items[0][1]=items[0][0]
  }
  if(o.space){
   phase=o.orbit.impact?(t===1?tr('到达地表','Surface'):tr('轨道穿过地表','Impact path')):tr('绕地飞行','In orbit')
   values=[[tr('初速度','Initial'),o.orbit.speed.toFixed(2),'km/s'],[tr('时间','Time'),(o.orbit.t*t/60).toFixed(1),'min']]
   items=[['400 km 高度 · 100% 为圆轨道速度','400 km · 100% = circular speed','#128995']]
  }
 }else{
  if(m===1)phase=t<.4?tr('巨响 · 警觉','Startle'):tr('认出气球 · 恢复','Relief')
  else if(m===5)phase=o.breaths%1<.5?tr('吸气 · 膈肌下降','Inhale'):tr('呼气 · 膈肌上升','Exhale')
  else if(trial)phase=read(situations[o.scene])
  values=[[tr('心率','Pulse'),o.bpm,'bpm'],[tr('呼吸','Breaths'),o.breath,'/min']]
  if(trial){
   const meanings=[['脚步声可能让你提高警惕。','Footsteps may put you on alert.'],['预知安全的刺激可能让你感到兴奋。','A safe thrill may feel exciting.'],['熟悉的面孔可能引起期待与喜悦。','A familiar face may bring anticipation and joy.']]
   txt($('story').lastChild,read(meanings[o.scene])+' '+lesson.demos[6][3+en])
  }
  if(trial)items=[['相同心率 · 感受因人而异','Same pulse · experiences vary','#c13f29']]
 }
 if(!flow&&!o.space)items=progress>0?[[tr('拆解示意','Exploded'),'Exploded','#697688']]:[]
 txt($('phase'),phase)
 for(let i=0;i<2;i++){
  const [label,n,u]=values[i]
  txt($('key'+i),label);txt($('val'+i),n);txt($('unit'+i),u)
 }
 const key=JSON.stringify(items)+en
 if(legendValue!==key){
  legendValue=key
  $('legend').replaceChildren(...items.map(([cn,us,c])=>{
   const s=el('span',tr(cn,us)),dot=el('i');dot.style.background=c;s.prepend(dot);return s
  }))
 }
}
function readout(){
 const [id,cn,us,min,max,step,suffix]=field,x=ui.params[id]
 $('power').value=x
 $('power').style.setProperty('--f',((x-min)*100/(max-min))+'%')
 const label=id==='scene'?[tr('小巷','Alley'),tr('过山车','Ride'),tr('重逢','Reunion')][x]:id==='inside'?(x?tr('舱内','Inside'):tr('舱外','Outside')):x+suffix
 txt($('percent'),label);$('power').setAttribute('aria-valuetext',label)
 for(const [i,b] of Array.from($('contexts').children).entries())on(b,i===ui.params.scene)
}
function setField(f){
 field=f
 const [id,cn,us,min,max,step]=field
 $('setting').value=id
 Object.assign($('power'),{min,max,step})
 lab($('power'),tr(cn,us))
 readout()
}
function transport(){
 lab($('setting'),tr('选择实验变量','Choose a variable'))
 lab($('time'),tr('演示进度','Timeline'))
 $('setting').replaceChildren(...fields.map(([id,cn,us])=>new Option(tr(cn,us),id)))
 $('contexts').replaceChildren(...situations.map((d,i)=>btn(read(d).split(' · ')[0],()=>{
  ui.params.scene=i;readout();engine.request()
 })))
 setField(field)
}
function experiment(){
 const k=field[0]
 if(sense){
  if(!ui.trial)side.freeze(k)
  const m=lesson.labs[fields.indexOf(field)],switching=m!==ui.mode
  ui.mode=m;ui.trial=true;ui.section=!(eye&&m===1);ui.energy=true
  if(switching){engine.view();engine.seek(.5)}
  if(qs.size){qs.clear();active='';focusBack=null;ui.visibility='ghost'}
  engine.separate(0)
  if(!eye){if(cursor>=.999)engine.seek();ui.playing=true}
  readout();sync();return
 }
 if(plane){
  if(ui.mode!==0){ui.mode=0;engine.view()}
 }else{
  const m=rocket?(k==='orbit'?7:k==='inside'&&ui.mode!==7&&ui.mode>=0?ui.mode:6):k==='breath'?5:6
  if(ui.mode!==m){
   ui.mode=m;ui.section=rocket&&m===6;engine.seek();engine.view(...lesson.angles[m])
  }
 }
 readout();sync()
}
$('time').oninput=e=>{ui.playing=false;playback();engine.seek(+e.target.value/1000)}
$('setting').onchange=e=>{setField(fields.find(f=>f[0]===e.target.value));experiment()}
$('power').oninput=e=>{ui.params[field[0]]=Number(e.target.value);experiment()}
function demo(i){
 if(ui.mode===i&&!qs.size&&!ui.trial){play();return}
 focusBack=null;ui.mode=i;ui.visibility='ghost';ui.section=rocket&&i===6||ID==='emotion';ui.energy=true
 qs.clear();active=''
 ui.brain=false;side.localize()
 if(sense){
  ui.section=!(eye&&i===1)
  ui.trial=false;ui.highlight=null;ui.highlightKey=''
  ui.params={...defaults[ID]}
  setField(fields[lesson.control[i]])
 }else if(plane){
  ui.params={...defaults[ID]}
  setField(fields[i===6?3:0])
 }else if(rocket){
  if(i===6)ui.params.pressure=100
  setField(fields[i===7?1:0])
 }else setField(fields[i===5?2:0])
 engine.separate(0,true);engine.view(...lesson.angles[i]);engine.seek()
 $('rail').scrollTop=0;ui.playing=true;sync()
}
function explanation(){
 const ids=[...qs],m=ui.mode
 if(sense&&(sentence||fullTour||!ids.length)){
  const chapters=sentence?[sentence[0]]:!fullTour&&m>=0?[m]:lesson.cues.map((_,i)=>i)
  return chapters.flatMap(i=>lesson.cues[i].flatMap(([key,labels],j,all)=>{
   if(sentence&&sentence[1]!==j)return []
   return [{key,ids:labels.split(' '),mode:i,section:!(eye&&i===1),from:j/all.length,to:(j+1)/all.length}]
  }))
 }
 if(ids.length)return ids.map(key=>{
  const guidedMode=sense?(eye?({iris:1,pupil:1,lens:2,zonules:2,ciliary:2,retina:4,disc:5,nerve:5}[key]??0):({tube:6,vestibule:6,membrane:3,hair:5,auditory:5}[key]??1)):m
  return {key,ids:[key],mode:guidedMode,section:ui.section,trial:sense?false:ui.trial}
 })
 return (m>=0?[m]:plane?[0,1,2,4,6]:rocket?[1,2,3,4,5,7]:[0,1,5,6]).map(i=>({
  key:'scene'+i,ids:lesson.demos[i][2].split(' '),mode:i,section:rocket?i===6:ID==='emotion',view:lesson.angles[i]
 }))
}

function playback(){
 if(!ui.playing)sfx.stop()
 for(const id of ['play','quick']){
  const s=ui.playing?tr('暂停','Pause'):tr('播放','Play')
  const n=$(id);n.replaceChildren(icon(ui.playing?'Pause':'Play'))
  if(id==='play')n.append(el('span',s))
  lab(n,s);on(n,ui.playing)
 }
 for(const [i,b] of Array.from($('demos').children).entries()){
  on(b,i===ui.mode)
  b.lastElementChild.replaceWith(icon(ui.playing&&i===ui.mode?'Pause':'Play'))
 }
}
function play(force){
 if(sense&&!ui.guided&&ui.mode<0&&qs.size&&force!==false){
  ui.mode=explanation().find(s=>s.key===active)?.mode??0
  setField(fields[lesson.control[ui.mode]])
 }
 if(sense&&!ui.guided&&ui.mode<0&&!qs.size&&!amount&&force!==false){demo(0);return}ui.playing=force??!ui.playing;if(ui.playing&&cursor>=.999)engine.seek();playback();engine.request()}

function sync(){
 if(!qs.has(active))active=Array.from(qs).at(-1)||''
 const has=qs.size>0
 $('current').hidden=!has;$('starter').hidden=has||ui.mode>=0
 $('story').hidden=ui.mode<0||has
 if(ui.mode>=0){
  const d=lesson.demos[ui.mode]
  txt($('story').firstChild,d[en]);txt($('story').lastChild,d[3+en])
 }
 $('badge').hidden=!has;txt($('badge'),qs.size+'/'+lesson.list.length)
 txt($('amount'),tr('已选 ','Selected ')+qs.size)
 $('clearList').disabled=!has;txt($('done'),tr('完成','Done')+'  ·  '+qs.size+'/'+lesson.list.length)
 for(const b of $('items').children){
  const yep=qs.has(b.dataset.part);on(b,yep);b.classList.toggle('on',yep)
  b.lastElementChild.replaceChildren(...(yep?[icon('Check')]:[]))
 }
 $('chips').replaceChildren(...Array.from(qs).map(id=>{
  const node=el('div',null,'chip'+(id===active?' active':'')),focus=btn(name(id),()=>{active=id;sync()}),x=btn('',()=>toggle(id))
  x.append(icon('X'));lab(x,tr('移除 ','Remove ')+name(id))
  node.append(focus,x);return node
 }))
 if(has){
  txt($('name'),name(active));txt($('caption'),desc(active))
  $('inspect').lastElementChild.textContent=focusBack?tr('返回组合','Back'):tr('独立查看','Inspect')
 }
 for(const b of $('focus').children)on(b,b.id===ui.visibility)
 for(const b of all('[data-gear]'))b.classList.toggle('on',qs.has(b.dataset.gear))
 on($('section'),ui.section);on($('outside'),!ui.section)
 on($('flow'),ui.energy);on($('label-switch'),ui.labels);on($('large'),large)
 $('labels').hidden=!ui.labels;$('leaders').style.display=ui.labels?'':'none'
 labelsUI();playback()
 app.classList.toggle('selected',has);app.classList.toggle('large',large)
 $('large').replaceChildren(icon(large?'Shrink':'Expand'),el('span',large?tr('退出','Exit'):tr('大图','Enlarge')))
 lab($('large'),large?tr('退出大图','Exit enlarged view'):tr('大图观察','Enlarge model'))
 txt($('more').firstChild,has||ui.mode>=0?tr('查看说明','Details'):tr('使用说明','Guide'))
 engine?.refresh()
}
function clear(){
 if(sense&&qs.size)engine?.view()
 qs.clear();focusBack=null;active='';ui.visibility='ghost';sync()
}
function toggle(id){
 if(ui.brain&&!['cortex','prefrontal','amygdala','hippocampus','insula','hypothalamus','stem','reward'].includes(id)){ui.brain=false;side.localize()}
 if(rocket&&id!=='payload'&&(ui.mode===7||cursor>.25||ui.mode>=2)){
  ui.playing=false;ui.mode=-1;engine.seek(0);engine.view()
 }
 voice?.stop()
 if(sense&&ui.follow)engine.release()
 if(focusBack){focusBack=null;ui.visibility='ghost'}
 if(qs.has(id))qs.delete(id)
 else{qs.add(id);active=id}
 if(!qs.size)ui.visibility='ghost'
 sync()
}
function inspect(){
 if(focusBack){
  const prev=focusBack;focusBack=null;qs.clear();prev.ids.forEach(id=>qs.add(id))
  Object.assign(ui,prev.ui);engine.separate(prev.amount);engine.view()
 }else if(active){
  focusBack={ids:Array.from(qs),amount,ui:{mode:ui.mode,visibility:ui.visibility,section:ui.section}}
  qs.clear();qs.add(active);ui.visibility='solo';ui.section=false
  engine.separate(0);engine.view()
 }
 sync()
}
function info(node,heading,content){node.append(el('h3',heading),el('p',content))}
function localize(){
 document.documentElement.lang=tr('zh-CN','en')
 txt($('lang'),tr('EN','中'));document.title=read(lesson.title)+' · Partwise'
 for(const [n,zh,us] of local)txt(n,tr(zh,us))
 txt($('title'),read(lesson.title));txt($('sub'),read(lesson.sub));txt($('intro'),read(lesson.intro));txt($('number'),'TOPIC '+lesson.no)
 $('to-library').href=en?'index.html#en':'index.html'
 for(const [n,a,b] of [['in','放大','Zoom in'],['out','缩小','Zoom out'],['fit','视角复位','Fit view'],['label-switch','显示或隐藏标注','Toggle labels'],['flow','显示或隐藏运动示意','Toggle flow'],['help','使用指南','Guide'],['lang','English','简体中文'],['restore','全部复原','Reset all'],['restart','从头播放','Replay'],['full','切换全屏','Fullscreen'],['tip','横屏看全景，关闭提示','Landscape recommended. Dismiss'],['view','拖动旋转，双指缩放，点击选取部件','Drag to rotate, pinch to zoom and tap to select'],['speed','慢放倍率','Playback speed'],['power','示例工况','Illustrative operating point'],['explosion','拆解程度','Exploded view']])lab($(n),tr(a,b))
 for(const b of all('.close'))lab(b,tr('关闭','Close'))
 $('demos').replaceChildren(...lesson.demos.map((d,i)=>{
  const b=btn('',()=>demo(i));b.id='demo-'+i;b.append(icon(demoNames[i]),el('span',d[en]),icon('Play'));return b
 }))
 $('items').replaceChildren(...lesson.list.map(([k],i)=>{
  const b=btn('',()=>toggle(k));b.dataset.part=k
  b.append(el('small',String(i+1).padStart(2,'0')),el('span',name(k)))
  if(byId[k][5]){const m=icon('Rotate3d');lab(m,tr('运动件','Moving part'));b.append(m)}
  b.append(el('span',null,'tick'));return b
 }))
 const doc=$('helpText')
 doc.replaceChildren()
 info(doc,tr('旋转与缩放','Rotate and zoom'),tr('拖动模型旋转，滚轮或双指缩放。双指平移，或按住 Shift 拖动。点击取景框恢复视角。横屏可获得更大视野。','Drag to orbit and pinch or scroll to zoom. Drag with two fingers or Shift to pan. Use Fit to reset. On a phone try landscape.'))
 info(doc,tr('聚焦与拆解','Focus and assembly'),tr('点击部件、标注或目录项，多选后其余部件会淡出。可选择只看所选，或独立查看当前部件。调节拆解滑块时，动态示意线会暂时隐藏。','Select parts, labels or directory entries to see through the assembly. Isolate a set or inspect one part. Flow is hidden while separated.'))
 info(doc,tr('互动实验','Experiments'),tr('点下方带箭头的变量名切换实验条件，拖动其下方的滑块调节数值。拖动进度条会自动暂停。点播放继续。点波形控制音效，点扬声器播放讲解。','Choose a variable in the bottom menu and drag its slider. Scrubbing pauses playback. Use Play to continue, the waveform for effects, and the speaker for narration.'))
 info(doc,tr('示意范围','Model scope'),read(lesson.scope))
 if(sense)info(doc,tr('跟着镜头学','Guided views'),tr('全程讲解会逐节播放。选一节再点讲解可单独听。点图解可逐句回听和自测。拖动或缩放接管镜头，重新点跟随可继续。','Play the full tour or select a chapter and press Explain. Open Notes for individual sentences and a quick check. Drag to take over, then press Follow to rejoin.'))
 side.localize();transport();sync()
}
function openInfo(){
 const details=$('details'),d=$('detail-text')
 d.replaceChildren();txt($('detail-title'),active?name(active):read(lesson.title))
 if(ui.mode>=0&&!sense){
  const a=lesson.demos[ui.mode];info(d,a[en],a[3+en])
 }
 if(active){
  d.append(el('p',desc(active)))
  for(const id of qs)if(id!==active){
   const b=btn(name(id),()=>{active=id;sync();details.close();openInfo()});b.append(icon('ArrowRight'));d.append(b)
  }
 }else if(!sense)d.append(el('p',read(lesson.scope)))
 txt($('detail-focus'),focusBack?tr('返回组合','Return to selection'):tr('独立查看','Inspect'))
 if(sense)side.note(d,active)
 $('detail-focus').hidden=!active
 details.showModal();d.scrollTop=0
}
$('more').onclick=()=>active||ui.mode>=0?openInfo():$('guide').showModal()
$('detail-focus').onclick=()=>{$('details').close();inspect()}
$('inspect').onclick=inspect
$('catalog').onclick=()=>{$('library').showModal();$('items').scrollTop=0}
$('done').onclick=()=>$('library').close()
$('help').onclick=()=>$('guide').showModal()
for(const d of all('dialog')){
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)d.close()
 }
}
$('tip').onclick=()=>$('tip').hidden=true
$('clear').onclick=$('clearList').onclick=clear
$('restart').onclick=()=>{engine.seek();play(true)}
$('play').onclick=$('quick').onclick=()=>play()
$('speed').onchange=e=>ui.speed=+e.target.value

$('explosion').oninput=e=>engine.separate(+e.target.value/100)
$('assemble').onclick=()=>engine.separate(0,true)
$('separate').onclick=()=>engine.separate(1,true)
$('restore').onclick=()=>{
 ui.playing=false;large=false;ui.brain=false;side.localize();ui.labels=ui.energy=true;ui.section=false;ui.mode=-1;ui.params={...defaults[ID]}
 ui.speed=1;ui.load=60;$('speed').value='1'
 if(sense)Object.assign(ui,{follow:!reduced,section:true,trial:false,highlight:null,highlightKey:''})
 clear();setField(fields[0]);engine.seek();engine.separate(0,true);engine.view()
 $('rail').scrollTop=0
}
for(const id of ['ghost','solo','solid'])$(id).onclick=()=>{ui.visibility=id;sync()}
$('outside').onclick=()=>{ui.section=false;if(sense&&eye&&ui.mode!==1){ui.follow=false;engine.view(-.88,.17)}sync()}
$('section').onclick=()=>{ui.section=true;if(sense&&eye&&ui.mode===1){ui.follow=false;engine.view()}sync()}
$('in').onclick=()=>engine.magnify(1.22)
$('out').onclick=()=>engine.magnify(1/1.22)
$('fit').onclick=()=>{if(sense)ui.follow=false;engine.view()}
$('label-switch').onclick=()=>{ui.labels=!ui.labels;sync()}
$('flow').onclick=()=>{ui.energy=!ui.energy;sync()}
$('large').onclick=()=>{large=!large;sync()}
$('lang').onclick=()=>{en=+!en;localize();if(!offline)try{history.replaceState(null,'',location.pathname+location.search+(en?'#en':''))}catch{}}
$('to-library').onclick=e=>{if(offline){e.preventDefault();parent.postMessage({kind:'library',en:!!en},'*')}}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('large').click()}}
document.onfullscreenchange=()=>{$('full').replaceChildren(icon(document.fullscreenElement?'Minimize':'Maximize'));engine.adjust()}
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return
 if(e.key==='Escape'){if(large)$('large').click();else if(focusBack)inspect();else clear()}
 if(e.code==='Space'&&!e.target.closest('button,a,input,select')){e.preventDefault();play()}
})
localize()
try{
 engine=studio(ID,ui,toggle,update)
 voice=installVoice({
  context:()=>({ids:fullTour||sentence?[]:[...qs],steps:explanation(),auto:fullTour||!!sentence}),
  begin({ids,auto}){
   const oldField=field
   const guide=engine.guide()
   if(sense&&!ids.length){
    ui.params={...defaults[ID]};ui.brain=false;ui.visibility='ghost'
    if(auto&&!reduced)ui.follow=true
   }
   return {
    cue(step,manual){
     spoken=step.ids
     ui.chosen=new Set(ids)
     guide.scene(step,manual)
     on($('section'),ui.section);on($('outside'),!ui.section);on($('flow'),true)
     if(sense&&!ids.length){
      setField(fields[lesson.control[step.mode]])
      const scene=lesson.demos[step.mode]
      $('starter').hidden=true;$('story').hidden=false
      txt($('story').firstChild,scene[en]);txt($('story').lastChild,scene[3+en])
      ui.highlightKey=''
     }
     labelsUI();playback()
    },
    frame:guide.frame,
    play,
    finish(manual){
     spoken=null;guide.end(manual);if(sense)setField(oldField);sync()
    }
   }
  }
 })
 $('loading').hidden=true
}catch(e){
 console.error(e)
 $('loading').replaceChildren(el('p',tr('模型无法启动，请刷新后重试。','Could not start the model. Reload to retry.')),btn(tr('重新载入','Reload'),()=>location.reload()))
}

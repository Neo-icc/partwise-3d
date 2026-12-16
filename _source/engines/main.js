import './style.css'
import {installVoice} from '../voice/player.js'
import {installMotionSound} from '../sound/motion.js'
import {createElement,ArrowLeft,ArrowRight,List,RotateCcw,CircleHelp,Maximize,Minimize,RectangleHorizontal,X,ChevronDown,Box,MousePointerClick,Plus,Minus,Scan,Tags,Route,Play,Pause,Expand,Shrink,Check,Magnet,Settings,Activity,Wind,RefreshCw,BatteryCharging,Rotate3d,CircleGauge} from 'lucide'
import {LESSONS} from './copy.js'
import {studio} from './view.js'
import {state,initial,exampleRPM,shaftRPM} from './physics.js'
const sfx=installMotionSound(__LESSON__)
const ID=__LESSON__,turbo=ID==='turbo',lesson=LESSONS[ID],icons={ArrowLeft,ArrowRight,List,RotateCcw,CircleHelp,Maximize,Minimize,RectangleHorizontal,X,ChevronDown,Box,MousePointerClick,Plus,Minus,Scan,Tags,Route,Play,Pause,Expand,Shrink,Check,Magnet,Settings,Activity,Wind,RefreshCw,BatteryCharging,Rotate3d,CircleGauge}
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
const ui={title:name,chosen:qs,visibility:'ghost',mode:-1,section:true,energy:true,labels:true,playing:false,speed:1,load:60}
let active='',large=false,legendValue='',lastStage=-1,amount=0,focusBack=null
app.dataset.topic=ID
const stages=[['做功','Power'],['排气','Exhaust'],['进气','Intake'],['压缩','Compress']]
const stageNotes=[
 ['高温燃气推活塞下行，两阀关闭。','Burning gases drive the piston down. Both valves shut.'],
 ['活塞上行，废气经排气门排出。','Piston rises. Exhaust valve open.'],
 ['活塞下行，进气门打开。','Piston descends. Intake valve open.'],
 ['活塞上行压缩混合气，两阀关闭。','Piston rises and compresses the charge. Both valves shut.']]
const demoNames=turbo?['RefreshCw','Activity','Wind']:['Magnet','Settings','BatteryCharging']
let engine,voice,spoken
function labelsUI(){
 const sel=Array.from(qs)
 const desired=spoken?[...spoken,...sel.filter(k=>!spoken.includes(k)&&ui.chosen.has(k))]:sel.length?[active,...sel.filter(k=>k!==active)].filter(Boolean):lesson.views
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
     const shift=small?24:Math.min(84,w*.085)
     const xx=Math.min(w-W-space,Math.max(space,x+shift*dir-(dir===1?0:W)))
     const yy=Math.max(space,Math.min(h-H-space,y-H/2+dy*(H+4)))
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
function update(o){
 if(ui.playing)sfx.power(o,ui.speed,turbo?exampleRPM(ui.load):ui.load*45,turbo?shaftRPM(ui.load):0,ui.mode)
 else sfx.stop()
 amount=o.progress
 const v=Math.round(o.progress*100)
 if(Number($('explosion').value)!==v)$('explosion').value=v
 txt($('progress'),v+'%');$('explosion').style.setProperty('--f',v+'%')
 $('stage').style.setProperty('--floor',1-o.progress)
 if(ui.labels)layoutTags(o)
 if(turbo){
  const s=state(o.angle,0)
  // Mid-stroke presets can be a fraction of an ulp below the intended degree.
  const deg=Math.min(719,Math.floor(s.phase*180/Math.PI+1e-9))
  txt($('degree'),deg+'° / 720°')
  if(s.stroke!==lastStage){
   lastStage=s.stroke
   txt($('stroke'),tr('1 缸 · ','Cyl 1 · ')+read(stages[s.stroke]))
   for(const b of $('steps').children){const match=+b.dataset.phase===s.stroke;b.classList.toggle('on',match);on(b,match)}
   if($('phaseNote'))txt($('phaseNote'),read(stageNotes[s.stroke]))
  }
 }
 const legend=String(o.active)+'/'+ui.mode+'/'+en
 if(legendValue!==legend){
  legendValue=legend
  $('legend').replaceChildren()
  if(o.active){
   const items=turbo?[[tr('新鲜空气','Intake'),'#118ec8'],[tr('燃烧与排气','Power & exhaust'),'#eb662a']]:[[tr('电能','Electrical'),'#eba31d'],[tr('机械能','Mechanical'),'#038799']]
   for(const [s,c] of items){const node=el('span',s),i=el('i');i.style.background=c;node.prepend(i);$('legend').append(node)}
  }
  if(turbo){const note=el('span',null,'phase-note');note.id='phaseNote';$('legend').append(note)}
  if(turbo)txt($('phaseNote'),read(stageNotes[state(o.angle,0).stroke]))
  else $('legend').append(el('span',ui.mode===2?tr('车轮 → 电机 → 电池','Wheels → motor → battery'):tr('电池 → 电机 → 车轮','Battery → motor → wheels')))
 }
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
function play(force){ui.playing=force??!ui.playing;playback();engine.request()}
function values(){
 $('power').value=ui.load;$('power').style.setProperty('--f',(ui.load-10)/.9+'%')
 txt($('percent'),ui.load+'%')
 const stats=turbo?[[tr('曲轴','Crank'),exampleRPM(ui.load)],[tr('增压器','Turbo'),shaftRPM(ui.load)]]:[[tr('电机','Motor'),ui.load*45],[tr('半轴','Axles'),ui.load*5]]
 $('values').replaceChildren(...stats.map(([label,n])=>{
  const node=el('div',null,'stat'),val=el('strong',n.toLocaleString('en-US'))
  val.append(el('small',' rpm'));node.append(el('span',label),val);return node
 }))
}
function transport(){
 values()
 $('steps').replaceChildren();$('phaseLine').replaceChildren()
 if(turbo){
  const note=el('span'),degree=el('small');note.id='stroke';degree.id='degree'
  $('phaseLine').append(note,degree)
  for(const i of [2,3,0,1]){
   const n=btn(read(stages[i]),()=>{
    play(false);ui.section=true;ui.energy=true
    engine.separate(0);engine.seek(((i+.5)*Math.PI-initial)/(.8*Math.PI))
    if(ui.mode>0||ui.mode===-1&&qs.size){clear();engine.view(.04,.1)}
    sync()
   })
   n.dataset.phase=i;lab(n,read(stageNotes[i]));$('steps').append(n)
  }
  lastStage=-1
 }else{
  $('phaseLine').append(el('span',tr('两级减速','Two stages')),el('small','3 × 3 = 9∶1'))
  for(const [i,t] of [['input','18 T'],['counter','54 / 20 T'],['diff','60 T']]){
   const b=btn(t,()=>toggle(i));lab(b,name(i));b.dataset.gear=i;$('steps').append(b)
  }
 }
}
function sync(){
 if(!qs.has(active))active=Array.from(qs).at(-1)||''
 const has=qs.size>0
 $('current').hidden=!has;$('starter').hidden=has
 $('story').hidden=ui.mode<0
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
 txt($('more').firstChild,has?tr('查看说明','Details'):tr('使用说明','Guide'))
 engine?.refresh()
}
function clear(){
 qs.clear();focusBack=null;active='';ui.mode=-1;ui.visibility='ghost';sync()
}
function toggle(id){
 voice?.stop()
 if(focusBack){focusBack=null;ui.visibility='ghost'}
 if(qs.has(id))qs.delete(id)
 else{qs.add(id);active=id}
 ui.mode=-1
 if(!qs.size)ui.visibility='ghost'
 sync()
}
function inspect(){
 if(focusBack){
  const prev=focusBack;focusBack=null;qs.clear();prev.ids.forEach(id=>qs.add(id))
  Object.assign(ui,prev.ui);engine.separate(prev.amount);engine.view()
 }else if(active){
  focusBack={ids:Array.from(qs),amount,ui:{mode:ui.mode,visibility:ui.visibility,section:ui.section}}
  qs.clear();qs.add(active);ui.mode=-1;ui.visibility='solo'
  ui.section=!['body','head','block','stator','inverter','case','windings'].includes(active)
  engine.separate(0);engine.view(active==='turbine'?Math.PI+.16:active==='manifold'?2.6:active==='shaft'?1.12:turbo?.38:-.82,.2)
 }
 sync()
}
function demo(i){
 if(ui.mode===i){play();return}
 const d=lesson.demos[i]
 focusBack=null;ui.mode=i;ui.visibility='ghost';ui.section=true;ui.energy=true
 qs.clear();d[2].split(' ').forEach(k=>qs.add(k));active=Array.from(qs)[0]
 engine.separate(0,true);engine.view(d[5],d[6]);engine.seek()
 $('rail').scrollTop=0;ui.playing=true;sync()
}

function info(node,heading,content){node.append(el('h3',heading),el('p',content))}
function localize(){
 document.documentElement.lang=tr('zh-CN','en')
 txt($('lang'),tr('EN','中'));document.title=read(lesson.title)+' · Partwise'
 for(const [n,zh,us] of local)txt(n,tr(zh,us))
 txt($('title'),read(lesson.title));txt($('sub'),read(lesson.sub));txt($('intro'),read(lesson.intro));txt($('number'),turbo?'TOPIC 04':'TOPIC 03')
 $('to-library').href=en?'index.html#en':'index.html'
 for(const [n,a,b] of [['in','放大','Zoom in'],['out','缩小','Zoom out'],['fit','视角复位','Fit view'],['label-switch','显示或隐藏标注','Toggle labels'],['flow',turbo?'显示或隐藏气流':'显示或隐藏能量流','Toggle flow'],['help','使用指南','Guide'],['lang','English','简体中文'],['restore','全部复原','Reset all'],['restart','从头播放','Replay'],['full','切换全屏','Fullscreen'],['tip','横屏看全景，关闭提示','Landscape recommended. Dismiss'],['view','拖动旋转，双指缩放，点击选取部件','Drag to rotate, pinch to zoom and tap to select'],['speed','慢放倍率','Playback speed'],['power','示例工况','Illustrative operating point'],['explosion','拆解程度','Exploded view']])lab($(n),tr(a,b))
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
 info(doc,tr('旋转与缩放','Rotate and zoom'),tr('拖动模型旋转，滚轮或双指缩放。双指平移，或按住 Shift 拖动。点击取景框恢复视角。手机横屏适合看传动和气流。','Drag to orbit and pinch or scroll to zoom. Drag with two fingers or Shift to pan. Use Fit to reset. On a phone try landscape.'))
 info(doc,tr('聚焦与拆解','Focus and assembly'),tr('点击部件、标注或目录项，多选后其余部件会淡出。可选择只看所选，或独立查看当前部件。调节拆解滑块时，能量流和气流会暂时隐藏。','Select parts, labels or directory entries to see through the assembly. Isolate a set or inspect one part. Flow is hidden while separated.'))
 info(doc,tr('时间与转速','Time and speed'),turbo?tr('四缸点火顺序为 1、3、4、2。1 缸位于正时传动一端，0° 对应做功起点。转速为示例工况，1× 时曲轴按实际速度的 1/112.5 演示，增压器按 1/1000 演示。涡轮与压气机始终同速。','Firing order is 1–3–4–2. Cylinder 1 is by the timing drive. 0° starts its power stroke. Speeds are illustrative. At 1× the crank is slowed 112.5 times and the turbo 1,000 times. Both turbo wheels turn together.'):tr('转速为示例工况，1× 为约 110 倍慢放。T 表示齿数。直行时两根半轴等速。演示保持各级真实转速比，忽略摩擦损失和轮胎打滑。','Illustrative speeds. Base playback slows the motor about 110 times. T means teeth. Both axles turn equally in straight-line motion. Ratios are preserved. Losses and tyre slip are omitted.'))
 info(doc,tr('示意范围','Model scope'),turbo?tr('光点代表两条气路，颜色表示阶段，省略喷油、气门重叠和增压调节。为便于观察，管路和中冷器按教学布局布置。','Dots trace separate gas paths. Colours show cycle stages. Injection, valve overlap and boost control are omitted. Ducts and intercooler are arranged for visibility.'):tr('光点表示能量流，铜色绕组的亮度示意相位变化。转子与定子的间隙为方便观察略放大。此处展示电驱总成，电池组和车轮在画面外。','Dots show power transfer and winding brightness suggests phase changes. The motor gap is exaggerated for clarity. The battery and wheels lie outside this drive unit.'))
 transport();sync()
}
function openInfo(){
 const details=$('details'),d=$('detail-text')
 d.replaceChildren();txt($('detail-title'),active?name(active):read(lesson.title))
 if(ui.mode>=0){
  const a=lesson.demos[ui.mode];info(d,a[en],a[3+en])
 }
 if(active){
  d.append(el('p',desc(active)))
  for(const id of qs)if(id!==active){
   const b=btn(name(id),()=>{active=id;sync();details.close();openInfo()});b.append(icon('ArrowRight'));d.append(b)
  }
 }else d.append(el('p',read(lesson.intro)))
 txt($('detail-focus'),focusBack?tr('返回组合','Return to selection'):tr('独立查看','Inspect'))
 $('detail-focus').hidden=!active
 details.showModal();d.scrollTop=0
}
$('more').onclick=()=>active?openInfo():$('guide').showModal()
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
$('power').oninput=e=>{ui.load=+e.target.value;values();engine.request()}
$('explosion').oninput=e=>engine.separate(+e.target.value/100)
$('assemble').onclick=()=>engine.separate(0,true)
$('separate').onclick=()=>engine.separate(1,true)
$('restore').onclick=()=>{
 ui.playing=false;large=false;ui.labels=ui.energy=ui.section=true
 ui.speed=1;ui.load=60;$('speed').value='1'
 clear();values();engine.seek();engine.separate(0,true);engine.view()
 $('rail').scrollTop=0
}
for(const id of ['ghost','solo','solid'])$(id).onclick=()=>{ui.visibility=id;sync()}
$('outside').onclick=()=>{ui.section=false;sync()}
$('section').onclick=()=>{ui.section=true;sync()}
$('in').onclick=()=>engine.magnify(1.22)
$('out').onclick=()=>engine.magnify(1/1.22)
$('fit').onclick=()=>engine.view()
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
  context:()=>({ids:[...qs],demo:ui.mode>=0?ui.mode:null}),
  begin({ids,demo}){
   const guide=engine.guide()
   return {
    cue(step,manual){
     spoken=step.ids
     ui.chosen=new Set(ids.length&&demo==null?ids:step.ids)
     guide.scene(step,manual)
     on($('section'),ui.section);on($('outside'),!ui.section);on($('flow'),true)
     labelsUI();playback()
    },
    frame:guide.frame,
    play,
    finish(manual){
     spoken=null;guide.end(manual);sync()
    }
   }
  }
 })
 $('loading').hidden=true
}catch(e){
 console.error(e)
 $('loading').replaceChildren(el('p',tr('模型无法启动，请刷新后重试。','Could not start the model. Reload to retry.')),btn(tr('重新载入','Reload'),()=>location.reload()))
}


import './style.css'
import {installVoice} from '../voice/player.js'
import {installMotionSound} from '../sound/motion.js'
import {createElement,ArrowLeft,List,RotateCcw,CircleHelp,Maximize,Minimize,Scan,Box,Plus,Minus,Tags,Expand,Shrink,Play,Pause,Camera,RefreshCw,Images,X,Check,Focus,Aperture,Film,ChevronRight} from 'lucide'
import {studio} from './studio.js'
import {finder} from './finder.js'
import {redDot} from './badge.js'
import {parts,demos} from './copy.js'
import {pose,meter,stops,speeds,displayDistance,mismatch,clip,ramp} from './physics.js'
const sfx=installMotionSound('camera')
const $=s=>document.getElementById(s),all=s=>Array.from(document.querySelectorAll(s)),app=$('app')
const icons={ArrowLeft,List,RotateCcw,CircleHelp,Maximize,Minimize,Scan,Box,Plus,Minus,Tags,Expand,Shrink,Play,Pause,Camera,RefreshCw,Images,X,Check,Focus,Aperture,Film,ChevronRight}
const icon=k=>createElement(icons[k])
for(const n of all('[data-symbol]'))n.replaceWith(icon(n.dataset.symbol))
const offline=parent!==window&&window.frameElement?.id==='offline-view'
const cover=new URLSearchParams(location.search).has('cover')
if(cover)app.dataset.cover=''
let en=(offline?window.frameElement.dataset.start:location.hash).slice(1).split('-').includes('en')?1:0
const tr=(a,b)=>en?b:a,txt=(n,s)=>{if(n.textContent!==String(s))n.textContent=s},press=(n,b)=>n.setAttribute('aria-pressed',String(!!b))
const tip=(n,s)=>{n.title=s;n.setAttribute('aria-label',s)},words=all('[data-en]').map(n=>[n,n.textContent,n.dataset.en])
const byId=Object.fromEntries(parts.map(a=>[a[0],a])),name=id=>byId[id][1+en],desc=id=>byId[id][3+en]
const ui={chosen:new Set(),title:id=>id==='emblem'?tr('放大 Leitz 红标','Enlarge Leitz badge'):name(id),visibility:'ghost',section:false,pose:pose('idle',0,.125,5.6,125),frame:1,beam:null,phase:0}
const optic=finder($('scene')),print=finder($('sample'))
let lastPhoto=null,printPrevious
const signature=$('signature')
redDot(signature.getContext('2d'),signature.width,signature.height)
const base=()=>({q:.125,N:5.6,speed:125,spent:false,frame:1})
let camera=base(),photo=null,active=null,preset=null,inspected=null,mode='outside',labels=false,guided=false,speaking=[],amount=0,voice,engine
let rayMode=false,hideLabels=false,clock=0,previous=0,playing=false,anim=null,phase=0,af=0,toastId=0
const marks=new Map(),rows=new Map()
const cnv=(id,fn)=>{const b=document.createElement('button');b.id=id;b.onclick=fn;return b}
function range(n,v){
 n.value=v;n.style.setProperty('--fill',100*(+n.value-+n.min)/(+n.max-+n.min)+'%')
}
function toast(s){
 clearTimeout(toastId);txt($('toast'),s);$('toast').hidden=false
 toastId=setTimeout(()=>$('toast').hidden=true,2100)
}
function createLists(){
 for(const [i] of demos.entries()){
  const b=cnv('demo-'+i,()=>demo(i));b.append(icon(['Focus','Aperture','Film'][i]),document.createElement('span'),icon('ChevronRight'))
  $('demos').append(b)
 }
 for(const [id] of parts){
  const b=cnv('part-'+id,()=>toggle(id))
  b.dataset.part=id;b.append(document.createElement('span'),icon('Check'));rows.set(id,b);$('items').append(b)
  const label=cnv('pin-'+id,()=>toggle(id));label.hidden=true
  $('labels').append(label)
  const line=document.createElementNS('http://www.w3.org/2000/svg','path')
  $('leaders').append(line)
  marks.set(id,{label,line})
 }
 for(const v of stops)$('aperture').add(new Option('f/'+v,v))
 for(const v of speeds)$('speed').add(new Option(v===1?'1 s':'1/'+v,v))
}
function localize(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=tr('徕卡 M6 旁轴胶片相机','Leica M6 rangefinder')+' · Partwise'
 for(const [n,a,b] of words)txt(n,tr(a,b))
 for(const n of all('[data-tip]'))tip(n,n.dataset.tip.split('|')[en])
 for(const [id,b] of rows){txt(b.firstChild,name(id));txt(marks.get(id).label,name(id))}
 for(const [i,d] of demos.entries())txt($('demo-'+i).querySelector('span'),d[en])
 txt($('lang'),en?'中':'EN')
 $('to-library').href=en?'index.html#en':'index.html'
 txt($('fallback'),tr('拖动旋转 · 滚轮或双指缩放 · 点击多选','Drag to orbit · Pinch to zoom · Tap to select'))
 if(window.innerWidth<760)txt($('fallback'),tr('横屏看结构，竖屏读说明。','Rotate for a wider view.'))
 sync()
}
function drawLabels({w,h,anchor,progress}){
 $('loading').hidden=true
 const keys=hideLabels&&!guided?[]:(speaking.length?speaking:ui.chosen.size?[...ui.chosen]:labels||progress>.3?mode==='section'?['range','finder','meter','cassette','spool','curtain','film','advance']:['lens','focus','finder','light','case','release','dial','rewind','advance']:[])
 if(active&&keys.includes(active)&&!speaking.length)keys.unshift(...keys.splice(keys.indexOf(active),1))
 const targets=keys.map(id=>[id,...anchor(id)])
 const placed=[],compact=w<490||h<310
 for(const [id,m] of marks){
  if(!keys.includes(id)||mode==='eye'){m.label.hidden=true;m.line.setAttribute('d','')}
 }
 if(mode==='eye')return
 for(const [id,x,y,z] of targets){
  const {label,line}=marks.get(id)
  let pos=null
  if(z<1&&z>-1&&x>=0&&x<w&&y>=0&&y<h&&placed.length<(compact?3:8)){
   const hw=10+name(id).length*(en?(compact?2.9:3.37):(compact?5.1:6.1))
   const dir=x<w/2?-1:1,dy=y<h/2?-1:1
   for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0]]){
    const cx=Math.max(hw+3,Math.min(w-hw-3,x+a*dir*(hw+(compact?15:38))))
    const cy=Math.max(15,Math.min(h-16,y+b*dy*(compact?28:44)))
    if(placed.some(([px,py,pw])=>Math.abs(cx-px)<hw+pw+7&&Math.abs(cy-py)<29))continue
    if(targets.some(([,px,py])=>Math.abs(cx-px)<hw+4&&Math.abs(cy-py)<16))continue
    pos=[cx,cy,hw];break
   }
  }
  label.hidden=!pos
  if(!pos){line.setAttribute('d','');continue}
  placed.push(pos)
  label.classList.toggle('chosen',ui.chosen.has(id)||guided)
  label.style.left=pos[0]+'px';label.style.top=pos[1]+'px'
  line.setAttribute('d','M'+pos[0]+' '+pos[1]+' L'+x+' '+y+' m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0')
 }
}
function view(modeId){
 mode=modeId;ui.section=mode==='section'
 app.toggleAttribute('data-eye',mode==='eye')
 $('viewfinder').hidden=mode!=='eye'
 for(const k of ['outside','section','eye'])press($(k),mode===k)
 engine?.refresh()
}
function help(detail){
 const d=$('info'),a=d.querySelector('article')
 a.replaceChildren()
 const entry=(h,s)=>{
  const t=document.createElement('h3'),p=document.createElement('p');t.textContent=h;p.textContent=s;a.append(t,p)
 }
 d.querySelector('h2').textContent=detail&&active?name(active):tr('操作与模型说明','Controls & model limits')
 if(detail&&active){
  entry(tr('功能','Function'),desc(active))
  const b=cnv('detail-view',()=>{d.close();inspect()})
  b.className='primary';b.textContent=inspected?tr('返回组合','Back'):tr('独立查看','Inspect')
  a.append(b)
 }
 entry(tr('从取景到过片','Take a picture'),tr('先进入取景器，拖动对焦环，使两米外的灯塔模型重影合一。用光圈和快门调到红点亮起。按下快门后可看模拟样片。要拍下一张，先过片。','Enter the finder. Align the two images of the model lighthouse at 2 m. Adjust aperture and shutter until the red dot lights up. Shoot, check the print, then wind to take the next frame.'))
 const emblemButton=cnv('badge-help',()=>$('emblem').showModal())
 emblemButton.textContent=tr('放大红标 · 为什么写 Leitz？','Enlarge the badge · Why Leitz?')
 a.append(emblemButton)
 entry(tr('对比两次曝光','Compare exposures'),tr('对准同一个主体，固定快门速度为 1/125 秒。先用 f/4 拍摄，过片后换成 f/8 再拍。点「看样片」，比较亮度和远景清晰度。','Keep the subject in focus and set 1/125 s. Shoot at f/4, wind, then shoot at f/8. Open Prints to compare brightness and background detail.'))
 entry(tr('观察内部结构','Explore the structure'),tr('拖动旋转，双指缩放或平移。手机横屏适合看运转，竖屏适合读说明。点击模型、名称或目录多选。清空保留观察角度。空格暂停，Esc 退出当前操作。','Drag to orbit, pinch to zoom and use two fingers to pan. Try landscape on a phone. Select several parts on the model or in the list. Clear keeps the current view. Space pauses. Esc exits.'))
 entry(tr('演示与手动拍摄','Demo and manual operation'),tr('演示可以拖动、重放，不消耗实际模拟片格。中间白斑用于测光。快门实验里金色是此刻曝光的胶片，首帘为深灰色，后帘为棕灰色。','Scrub and replay demonstrations without advancing your own frame counter. The white spot is used for metering. Gold marks film being exposed between the grey first curtain and the brown second curtain.'))
 entry(tr('模型边界','Model limits'),tr('依据 2022 款 M6 和 50 mm f/2 镜头。示例光线 EV 12、ISO 100。保留部分常用整档，省略 B 门和装卷。快门帘横越画幅假设为 18 ms，慢放只用于解释时间差。测距偏移、镜片曲面、光路、机械传动和模拟冲洗均为教学近似。','Based on the 2022 M6 with a 50 mm f/2 lens. Fixed EV 12 at ISO 100. Selected full stops only. No bulb or loading. The 18 ms curtain transit is assumed. The rangefinder shift, lens surfaces, light paths, linkage and simulated print are illustrative.'))
 for(const [s,k] of [['Leica M6','cameras/m/m6'],['Summicron-M 50 mm f/2','lenses/m/summicron-m-50mm-f2-black']]){
  const n=document.createElement('a');n.href='https://leica-camera.com/en-int/photography/'+k+'/technical-specification';n.target='_blank';n.rel='noopener noreferrer';n.textContent=s+' ↗';a.append(document.createElement('br'),n)
 }
 d.showModal()
}
function sync(){
 const {chosen,visibility}=ui
 const count=chosen.size
 if(preset!==0&&mode!=='eye')rayMode=false
 $('current').hidden=!count
 $('story').hidden=!!count&&preset===null
 txt($('lesson'),preset!=null?demos[preset][en]:tr('眼睛和胶片，看到的一样吗？','Two different views'))
 txt($('note'),preset!=null?demos[preset][en+3]:tr('上方的窗用来取景，下方的镜头负责曝光。试试黄斑对焦，再亲手拍一张。','Look through the top window and make the photo with the lens below. Try the finder, then take a picture.'))
 for(let i=0;i<3;i++)press($('demo-'+i),i===preset)
 for(const k of ['ghost','solo','solid'])press($(k),k===visibility)
 press($('label-switch'),(count||amount>.3)?!hideLabels:labels)
 txt($('badge'),count?count+'/19':19)
 txt($('amount'),tr('已选 ','Selected ')+count)
 txt($('details'),active?name(active)+' ↗':tr('操作说明 ↗','Guide ↗'))
 $('clearList').disabled=!count
 $('chips').replaceChildren()
 for(const [id,row] of rows){press(row,chosen.has(id));row.classList.toggle('on',chosen.has(id))}
 for(const id of chosen){
  const b=cnv('chip-'+id,()=>toggle(id));b.classList.toggle('on',id===active);b.append(name(id),icon('X'))
  $('chips').append(b)
 }
 if(active){
  txt($('name'),name(active));txt($('caption'),desc(active))
  txt($('inspect').lastElementChild,inspected?tr('返回','Back'):tr('独立查看','Inspect'))
 }
 range($('explosion'),amount*100)
 app.toggleAttribute('data-floating',!!(amount||count||mode!=='outside'))
 view(mode);transport();render()
}
function exitDetail(){
 if(!inspected)return
 const prev=inspected;inspected=null
 ui.chosen=prev.chosen;active=prev.active;ui.visibility=prev.visibility;mode=prev.mode;amount=prev.amount;preset=prev.preset
 engine.separate(amount);engine.view()
}
function clear(){
 exitDetail();rayMode=false;ui.beam=null;ui.chosen.clear()
 if(!anim?.manual&&anim&&!playing){camera.q=ui.pose.q;settle()};active=preset=null;ui.visibility='ghost'
 if(mode==='section'||mode==='eye')mode='outside'
 sync()
}
function toggle(id){
 if(id==='emblem'){$('tooltip').hidden=true;$('emblem').showModal();return}
 voice?.stop()
 if(inspected){exitDetail();sync();return}
 if(mode==='eye')mode='outside'
 if(rayMode){ui.beam=null;rayMode=false}
 if(!anim?.manual&&anim){camera.q=ui.pose.q;settle()}
 if(ui.chosen.has(id)){ui.chosen.delete(id);active=[...ui.chosen].at(-1)||null}
 else{ui.chosen.add(id);active=id}
 if(!active)ui.visibility='ghost'
 preset=null;sync()
}
function inspect(){
 if(inspected){exitDetail();sync();return}
 if(!active)return
 inspected={chosen:ui.chosen,active,visibility:ui.visibility,mode,amount,preset}
 preset=null;amount=0;engine.separate(0)
 mode='outside';ui.chosen=new Set([active]);ui.visibility='solo'
 engine.view(...(['plate','spool','film'].includes(active)?[2.94,.18]:['release','dial','advance','rewind'].includes(active)?[.4,.98]:[.36,.2]))
 sync()
}
function transport(){
 const label=playing?tr('暂停','Pause'):anim&&phase>0&&phase<1?tr('继续','Resume'):tr('演示','Play')
 for(const k of ['play','quick']){
  const b=$(k);b.firstChild.replaceWith(icon(playing?'Pause':'Play'));if(k==='play')txt(b.lastElementChild,label)
  tip(b,label);press(b,playing)
 }
 const locked=!!anim?.manual&&phase<1
 $('fire').disabled=camera.spent||locked;$('wind').disabled=!camera.spent||locked
 $('timeline').disabled=locked||guided
 for(const id of ['speed','focusDist','aperture'])$(id).disabled=locked
 $('result').hidden=!photo
 $('result').disabled=locked
}
const exposure=s=>Math.abs(meter(s.N,s.speed))<=.25?tr('测光平衡','Balanced'):(meter(s.N,s.speed)>0?'+':'')+meter(s.N,s.speed).toFixed(1)+' EV'
function render(){
 const s=ui.pose
 if(!guided&&rayMode)ui.beam='rf'
 $('rays').hidden=guided||(!rayMode&&mode!=='eye')||!!anim?.manual
 txt($('rays'),rayMode?tr('回取景器','Finder'):tr('测距光路','Light paths'))
 range($('timeline'),Math.round(phase*1000))
 range($('focusDist'),Math.round(s.q*1000));$('aperture').value=s.N;$('speed').value=s.speed
 txt($('focusValue'),displayDistance(s.q))
 txt($('count'),tr('第 ','Frame ')+String(camera.frame).padStart(2,'0')+tr(' 格',''))
 const job=anim?.key==='all'?anim.last:anim?.key
 txt($('status'),anim?.manual&&phase<1?job==='shoot'?tr('曝光中','Exposing'):tr('过片中','Winding'):camera.spent?tr('待过片','Wind next'):tr('已上弦','Ready'))
 const hit=Math.abs(mismatch(s.q))<.0009
 $('match').classList.toggle('ok',hit)
 txt($('match'),hit?tr('重影已合一','Images aligned'):tr('转动对焦环，让重影合一','Turn the ring to align the images'))
 txt($('ev'),'ISO 100  ·  '+exposure(s))
 const stage=job==='iris'?tr('光圈开合','Iris'):job==='dial'?tr('快门速度','Shutter dial'):guided?tr('语音讲解','Narration'):job==='shoot'?tr('快门慢放','Shutter'):job==='wind'?tr('过片上弦','Film wind'):job==='focus'?tr('黄斑对焦','Focusing'):tr('完整演示','Full cycle')
 txt($('stageText'),stage)
 txt($('progressText'),Math.round(phase*100)+'%')
 let info=mode==='eye'?tr('灯塔模型 · 2 m','Model · 2 m'):tr('35 mm 胶片 · 36 × 24 mm','35 mm film · 36 × 24 mm')
 if(mode!=='eye'){
  if(rayMode)info=tr('蓝 · 直视　橙 · 测距','Blue · Direct　Gold · Range')
  if(job==='shoot'||ui.beam==='meter')info=ui.beam==='meter'?tr('首帘测光 · 白斑 Ø 12 mm','Meter spot · Ø 12 mm'):tr('开口 ','Gap ')+((s.lead-s.trail)*36).toFixed(1)+' mm'
  if(job==='wind'||s.feed>0)info=tr('走片 ','Travel ')+(s.feed*38).toFixed(1)+' mm'
  if(amount>0)info=tr('拆解 ','Exploded ')+Math.round(amount*100)+'%'
 }
 txt($('readout'),info)
 if(mode==='eye')optic(s)
 ui.phase=phase
 engine.request()
}
function separate(n,smooth=false){
 exitDetail();amount=n;engine.separate(n,smooth)
 if(mode==='eye')mode='outside'
 sync()
}
function settle(keepSound=false){
 if(!keepSound)sfx.stop()
 cancelAnimationFrame(af);playing=false;previous=0;phase=clock=0;anim=null
 ui.pose=pose(camera.spent?'spent':'idle',0,camera.q,camera.N,camera.speed)
 ui.frame=camera.frame;ui.beam=null
}
function frameAt(p){
 phase=p
 let key=anim.key,f=p
 if(key==='all'){
  key=p<.34?'focus':p<.69?'shoot':'wind'
  f=key==='focus'?p/.34:key==='shoot'?(p-.34)/.35:(p-.69)/.31
  if(anim.last!==key){
   anim.last=key
   if(key==='focus')view('eye')
   else{
    view('section')
    engine.view(...(key==='shoot'?[.05,.08]:[2.98,.21]))
   }
  }
 }
 ui.beam=key==='shoot'&&f<.08?'meter':null
 const N=key==='iris'?stops[Math.round(ramp(f)*6)]:camera.N
 const speed=key==='dial'?speeds[Math.round(ramp(f)*(speeds.length-1))]:camera.speed
 ui.pose=pose(key,f,anim.key==='all'?.5:camera.q,N,speed)
 if(playing)sfx.camera(key,f,ui.pose)
 render()
}
function pause(){
 sfx.stop()
 if(playing){cancelAnimationFrame(af);playing=false;previous=0;transport()}
}
function tick(now){
 if(!playing||!anim||guided)return
 if(previous)clock+=Math.min(.25,(now-previous)/1000)*+$('rate').value
 previous=now
 frameAt(Math.min(1,clock/anim.duration))
 if(phase<1){af=requestAnimationFrame(tick);return}
 pause()
 if(anim.key==='focus'||anim.key==='all')camera.q=ui.pose.q
 if(anim.key==='iris')camera.N=ui.pose.N
 if(anim.key==='dial')camera.speed=ui.pose.speed
 if(anim.manual){
  if(anim.key==='shoot'){
   camera.spent=true;lastPhoto=photo;photo={...camera};toast(lastPhoto?tr('曝光完成 · 点「看样片」对比两张照片','Exposed · Open Prints to compare'):tr('曝光完成 · 过片后可再拍','Exposed · Wind before the next shot'))
  }else{
   camera.spent=false;camera.frame++
   toast(tr('已过片 · 快门就绪','Wound · Shutter ready'))
  }
  settle();phase=1
 }
 transport();render()
}
function run(){previous=0;playing=true;af=requestAnimationFrame(tick);transport()}
function begin(key,manual=false){
 settle()
 anim={key,manual,duration:({focus:4,iris:4.5,dial:5,shoot:4,wind:4.1,all:12.5})[key]}
 frameAt(0)
}
function play(){
 if(playing){pause();return}
 if(!anim||phase>=1){
  const pick=active==='iris'||active==='dial'?active:active&&['advance','sprocket','spool','cassette','rewind','plate'].includes(active)?'wind':active&&['finder','range','light','lens','focus','mount'].includes(active)?'focus':active?'shoot':'all'
  const next=preset==null?pick:['focus','shoot','wind'][preset]
  begin(next)
 }
 run()
}
function demo(i){
 rayMode=false;hideLabels=false
 exitDetail();settle()
 preset=i;ui.visibility='ghost';ui.chosen=new Set(demos[i][2].split(' '));active=i===1?'curtain':i===2?'advance':'focus'
 amount=0;engine.separate(0);mode=i===0?'eye':'section'
 engine.view(...(i===1?[.04,.045]:i===2?[2.97,.27]:[.29,.28]))
 begin(['focus','shoot','wind'][i])
 sync();run()
}
function manual(key){
 rayMode=false;hideLabels=false
 if(anim?.manual&&phase<1)return
 exitDetail();settle();amount=0;engine.separate(0)
 preset=null;ui.visibility='ghost'
 if(key==='wind'||mode!=='eye'){
  mode='section'
  ui.chosen=new Set(demos[key==='wind'?2:1][2].split(' '))
  active=key==='wind'?'advance':'curtain'
  engine.view(...(key==='wind'?[2.97,.27]:[.04,.05]))
 }
 begin(key,true);sync();run()
}
function adjustSetting(prop,n){
 const live={...ui.pose}
 if(!anim?.manual){
  camera.q=live.q;camera[prop]=n
  if(prop==='q'&&Math.abs(n-.5)<.011)camera.q=.5
  const old=anim?.key,portion=phase
  settle(true)
  if(live[prop]!==n)sfx.setting(prop)
  if(['shoot','wind'].includes(old)&&prop!=='q'){
   begin(old);clock=portion*anim.duration;frameAt(portion)
  }
  transport();render()
 }
}
function narrate(){
 const oldRays=rayMode;rayMode=false
 const before={pose:ui.pose,mode,phase,playing,anim,preset,active,amount,clock,selected:ui.chosen,vis:ui.visibility,beam:ui.beam}
 pause();guided=playing=true;amount=0;engine.separate(0);ui.visibility='ghost';anim=null
 let action
 return {
  cue(step,manual){
   speaking=step.ids
   ui.chosen=before.selected.size&&before.preset===null?before.selected:new Set(step.ids)
   active=ui.chosen.has(step.ids[0])?step.ids[0]:[...ui.chosen][0]
   mode=step.key==='match'?'eye':'outside'
   action=['match','focus','range','finder','compare','lens'].includes(step.key)?'focus':['next','advance','spool','sprocket','cassette','rewind'].includes(step.key)?'wind':['exposing','travel','curtain','release','film','dial'].includes(step.key)?'shoot':'idle'
   ui.beam=['compare','range','finder'].includes(step.key)?'rf':['meter','reading'].includes(step.key)?'meter':step.key==='through'?'expose':null
   if(!manual)engine.view(...step.view)
   sync()
  },
  frame(step,p){
   phase=p
   const n=step.key==='iris'?stops[Math.round(ramp(p)*6)]:camera.N
   const speed=step.key==='travel'?1000:step.key==='exposing'?30:step.key==='dial'?(p<.5?125:250):camera.speed
   ui.pose=pose(action,p,camera.q,n,speed)
   if(playing)sfx.camera(action,p,ui.pose)
   render()
  },
  play(v){playing=v;if(!v)sfx.stop();transport()},
  finish(manual){
   sfx.stop()
   guided=playing=false;rayMode=oldRays;speaking=[];mode=before.mode;phase=before.phase;anim=before.anim;clock=before.clock
   amount=before.amount;active=before.active;preset=before.preset
   Object.assign(ui,{chosen:before.selected,visibility:before.vis,pose:before.pose,beam:before.beam})
   engine.separate(amount);if(!manual)engine.view(...(preset===2?[2.97,.27]:preset===1?[.04,.045]:engine.defaults))
   sync();if(before.playing&&anim)run()
  }
 }
}
function enlarge(b){
 app.classList.toggle('large',b)
 $('large').replaceChildren(icon(b?'Shrink':'Expand'))
 press($('large'),b)
}
function restore(){
 voice?.stop();exitDetail();camera=base();photo=lastPhoto=null;labels=false;hideLabels=rayMode=false;mode='outside'
 preset=active=null;ui.chosen=new Set();ui.visibility='ghost'
 settle();engine.separate(0);amount=0;engine.view();$('rate').value='1'
 $('toast').hidden=true;enlarge(false);sync()
}
function showProofs(){
 if(!photo)return
 const info=s=>'#'+String(s.frame).padStart(2,'0')+'　f/'+s.N+'　'+(s.speed===1?'1':'1/'+s.speed)+' s　'+displayDistance(s.q)+'　'+exposure(s)
 print(photo,true);txt($('printInfo'),info(photo))
 $('previousProof').hidden=!lastPhoto
 let tip=tr('过片后，改变光圈、快门或焦点再拍一张，就能对照两次拍摄的效果。','Wind, change the aperture, shutter or focus, and take another shot to compare both prints.')
 if(lastPhoto){
  printPrevious??=finder($('previousSample'))
  printPrevious(lastPhoto,true);txt($('previousInfo'),info(lastPhoto))
  const delta=meter(photo.N,photo.speed)-meter(lastPhoto.N,lastPhoto.speed)
  const d=Number(Math.abs(delta).toFixed(1))
  tip=d===0?tr('两张的曝光量相同。','Both frames received the same exposure.'):d<.12?tr('两张的曝光量基本相同。','Both frames received nearly the same exposure.'):tr('本张比上一张'+(delta>0?'多':'少')+'曝光约 '+d+' 挡。','The latest frame received about '+d+' stop'+(d===1?'':'s')+(delta>0?' more':' less')+' exposure.')
  if(photo.q!==lastPhoto.q)tip+=tr('比较两张照片里灯塔的轮廓，看看哪一个焦点更准。',' Compare the edges of the lighthouse to judge focus.')
  else if(photo.N!==lastPhoto.N)tip+=tr('光圈越小（f 值越大），景深越大。',' A smaller aperture (larger f-number) gives greater depth of field.')
  else if(delta===0)tip+=tr('试着只改一个参数再拍一张。',' Try changing one setting for your next shot.')
 }
 txt($('comparison'),tip)
 $('prints').showModal();$('prints').scrollTop=0
}
function bind(){
 for(const k of ['ghost','solo','solid'])$(k).onclick=()=>{ui.visibility=k;if(k==='solid'||mode==='eye')mode='outside';sync()}
 for(const k of ['outside','section','eye'])$(k).onclick=()=>{
  rayMode=false
  if(!anim?.manual){
   camera.q=ui.pose.q;settle()
  }
  if(k==='eye'){amount=0;engine.separate(0)}
  else if(k==='outside'){ui.chosen=new Set();active=preset=null;ui.visibility='ghost';inspected=null;engine.view()}
  else if(mode==='outside')engine.view(.14,.13)
  mode=k;sync()
 }
 $('clear').onclick=$('clearList').onclick=clear
 $('restore').onclick=restore
 $('play').onclick=$('quick').onclick=play
 $('wind').onclick=()=>manual('wind');$('fire').onclick=()=>{camera.q=ui.pose.q;camera.N=ui.pose.N;camera.speed=ui.pose.speed;manual('shoot')}
 $('inspect').onclick=inspect
 $('assemble').onclick=()=>separate(0,true);$('separate').onclick=()=>separate(1,true)
 $('explosion').oninput=e=>separate(+e.target.value/100)
 $('timeline').oninput=e=>{
  const p=+e.target.value/1000;pause()
  if(!anim)begin(preset==null?'all':['focus','shoot','wind'][preset])
  clock=p*anim.duration;frameAt(p);transport()
 }
 $('focusDist').oninput=e=>adjustSetting('q',Math.min(1/.7,+e.target.value/1000))
 $('speed').onchange=e=>adjustSetting('speed',+e.target.value)
 $('aperture').onchange=e=>adjustSetting('N',+e.target.value)
 $('fit').onclick=()=>engine.view()
 $('in').onclick=()=>engine.magnify(1.21);$('out').onclick=()=>engine.magnify(1/1.21)
 $('label-switch').onclick=()=>{
  if(ui.chosen.size||amount>.3)hideLabels=!hideLabels
  else{labels=!labels;hideLabels=false}
  sync()
 }
 $('rays').onclick=()=>{
  camera.q=ui.pose.q;settle();exitDetail();amount=0;engine.separate(0)
  rayMode=!rayMode;preset=0;mode=rayMode?'section':'eye'
  ui.chosen=new Set(['finder','range','focus']);active='range';ui.visibility='ghost'
  if(rayMode){engine.view(.2,1.06);ui.beam='rf'}
  sync()
 }
 $('catalog').onclick=()=>{exitDetail();sync();$('catalogDialog').showModal()}
 $('done').onclick=()=>$('catalogDialog').close()
 $('help').onclick=()=>help(false);$('details').onclick=()=>help(true)
 $('large').onclick=()=>enlarge(!app.classList.contains('large'))
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{enlarge(true)}}
 $('lang').onclick=()=>{
  en=1-en;localize()
  if(!offline)try{history.replaceState(null,'',location.pathname+location.search+(en?'#en':''))}catch{}
 }
 $('to-library').onclick=e=>{if(!offline&&location.protocol==='file:'){e.preventDefault();location.href='https://alevelplan.com/'+(en?'#en':'');return}if(offline){e.preventDefault();parent.postMessage({kind:'library',en:!!en},'*')}}
 $('result').onclick=showProofs
 function saveProof(canvas,shot){
  const a=document.createElement('a');a.download='Partwise-M6-'+shot.frame+'.jpg'
  a.href=$(canvas).toDataURL('image/jpeg',.95);a.click()
 }
 $('download').onclick=()=>saveProof('sample',photo)
 $('savePrevious').onclick=()=>saveProof('previousSample',lastPhoto)
 for(const d of all('dialog')){
  d.querySelector('.close').onclick=()=>d.close()
  d.addEventListener('click',e=>{if(e.target===d&&!(e.clientX>=d.getBoundingClientRect().left&&e.clientX<=d.getBoundingClientRect().right&&e.clientY>=d.getBoundingClientRect().top&&e.clientY<=d.getBoundingClientRect().bottom))d.close()})
 }
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(e.key==='Escape'){if(app.classList.contains('large'))enlarge(false);else if(inspected)inspect();else if(mode==='eye'){mode='outside';sync()}else clear()}
  else if(!e.target.matches('input,button,a,select')&&e.code==='Space'){e.preventDefault();play()}
 })
 document.addEventListener('visibilitychange',()=>{previous=0})
}
createLists()
engine=studio(ui,toggle,drawLabels)
voice=installVoice({context:()=>({ids:[...ui.chosen],demo:preset}),begin:narrate})
bind();localize()
if(cover)engine.view(.41,.24,1.02,false)

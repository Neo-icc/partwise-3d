import './style.css'
import {installVoice} from '../voice/player.js'
import {installMotionSound} from '../sound/motion.js'
import {createIcons,createElement,List,CircleQuestionMark,Maximize,Minimize,Plus,Minus,RotateCcw,ScanEye,Box,Layers,Play,Pause,Rotate3d,Mouse,MousePointer2,ArrowLeft,ChevronLeft,ChevronRight,X,Focus,ArrowRight,Info,ArrowUpRight,Scan,MapPin,Tags,ChevronDown,Move,Disc3,Bike,MoveHorizontal,Check} from 'lucide'
import {parts} from './bicycle.js'
import {teeth} from './dimensions.js'
import {createStudio} from './studio.js'
import {details,demos,notes} from './guide.js'
import {copy,helpRows} from './text.js'

const sfx=installMotionSound('bicycle')
const $=id=>document.getElementById(id)
const app=$('app'),view=$('view'),slider=$('explosion'),list=$('part-list')
const byId=Object.fromEntries(parts.map(p=>[p.id,p]))
const pad=n=>String(n).padStart(2,'0')
const icons={List,CircleQuestionMark,Maximize,Minimize,Plus,Minus,RotateCcw,ScanEye,Box,Layers,Play,Pause,Rotate3d,Mouse,MousePointer2,ArrowLeft,ChevronLeft,ChevronRight,X,Focus,ArrowRight,Info,ArrowUpRight,Scan,MapPin,Tags,ChevronDown,Move,Disc3,Bike,MoveHorizontal,Check}
const create=(tag,cls,txt)=>{
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(txt!=null)el.textContent=txt
  return el
}
const icon=key=>createElement(icons[key])
const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value))
const hint=(el,label)=>{el.title=label;el.setAttribute('aria-label',label)}
const pins=new Map(),rows=new Map()
const selection=new Set(),inner=new Set()
let voice,spoken
let active=null,focus=null,lang=0,markers=true,labels=false,slideFrame,studio
let xray=true,solo=false,detailXray=true,detailSolo=false
const t=key=>copy[key][lang]
const name=id=>lang?byId[id].name:notes[id][0]
const title=id=>lang?byId[id].title:notes[id][0]
const spec=id=>lang?byId[id].spec:notes[id][1]
const desc=id=>lang?byId[id].description:notes[id][2]
const pickSet=()=>focus?inner:selection
const driveSelected=()=>demos.drive.ids.every(id=>selection.has(id))
const currently=()=>focus||active

function buildUI(){
  for(const [idx,part] of parts.entries()){
    const id=part.id
    const row=create('button','row')
    row.dataset.id=id
    row.append(create('small','',pad(idx+1)),create('span'),icon('Check'))
    row.onclick=()=>toggle(id)
    $('rows').append(row)
    rows.set(id,row)
    const pin=create('button','pin')
    pin.dataset.id=id
    pin.hidden=true
    pin.onclick=()=>toggle(id)
    $('pins').append(pin)
    pins.set(id,pin)
  }
  for(const [id,demo] of Object.entries(demos)){
    const b=create('button','preset')
    b.id='demo-'+id
    const graphic=create('i')
    graphic.dataset.icon=demo.icon
    b.append(graphic,create('span'),icon('Play'))
    b.onclick=()=>runDemo(id)
    $('presets').append(b)
    $('mode').append(new Option('',id))
  }
  createIcons({icons,nameAttr:'data-icon'})
}

function translate(){
  document.documentElement.lang=lang?'en':'zh-CN'
  document.title=t('bike')+' · Partwise'
  for(const el of document.querySelectorAll('[data-t]')) el.textContent=t(el.dataset.t)
  for(const el of document.querySelectorAll('[data-h]')) hint(el,t(el.dataset.h))
  view.setAttribute('aria-label',t('canvas'))
  $('lang').textContent=lang?'中':'EN'
  $('lang').title=lang?'简体中文':'English'
  $('instructions').replaceChildren()
  for(const [key,...data] of helpRows){
    const line=create('div','help-row'),text=create('div')
    text.append(create('h3','',data[lang]),create('p','',data[2+lang]))
    line.append(icon(key==='mouse-pointer-2'?'MousePointer2':key==='scan-eye'?'ScanEye':key[0].toUpperCase()+key.slice(1)),text)
    $('instructions').append(line)
  }
  for(const [id,demo] of Object.entries(demos)){
    const b=$('demo-'+id)
    const label=lang?demo.en:demo.zh
    b.querySelector('span').textContent=label
    b.title=demo.ids.map(name).join(' · ')
    $('mode').querySelector('[value='+id+']').textContent=label
  }
  for(const [id,pin] of pins){
    pin.setAttribute('aria-label',name(id))
    rows.get(id).querySelector('span').textContent=name(id)
  }
  updateScreen()
}

function updatePins(nodes,progress){
  if(!markers||focus)return
  const placed=[],shown=new Set()
  const chosen=selection.size>0
  const bounds=labels&&(spoken||app.dataset.phone)?$('usable').getBoundingClientRect():null
  const candidates=nodes.filter(p=>spoken?spoken.includes(p.id):selection.has(p.id)||labels||p.main||progress>.47||['chain','pedals'].includes(p.id))
  candidates.sort((a,b)=>Number(selection.has(b.id))-Number(selection.has(a.id))||Number(!!b.main)-Number(!!a.main))
  for(const {id,sx,sy} of candidates){
    if(sx<11||sx>innerWidth-11||sy<50||sy>innerHeight-24)continue
    if(!spoken&&solo&&chosen&&!selection.has(id))continue
    const pin=pins.get(id)
    if(spoken){
      // Float the name clear of the mechanism. A fine line ends at its anchor.
      const small=bounds.width<490||bounds.height<315
      const half=Math.min(58,Math.max(24,name(id).length*(lang?3.4:6)+10))
      const dir=id==='crank'?1:id==='pedals'?-1:sx<bounds.left+bounds.width/2?-1:1
      const dx=small?44:77,dy=small?37:60
      let pos
      for(const sign of [-1,1])for(const side of [dir,-dir]){
        const x=Math.max(bounds.left+half,Math.min(bounds.right-half,sx+side*dx))
        const y=sy+sign*dy
        if(y<bounds.top+13||y>bounds.bottom-13)continue
        if(placed.some(([a,b,w])=>Math.abs(x-a)<half+w+5&&Math.abs(y-b)<29))continue
        if(candidates.some(p=>Math.abs(x-p.sx)<half+4&&Math.abs(y-p.sy)<20))continue
        pos??=[x,y,half]
      }
      if(!pos)continue
      const x=pos[0]-sx,y=pos[1]-sy
      pin.style.setProperty('--vx',x+'px')
      pin.style.setProperty('--vy',y+'px')
      pin.style.setProperty('--length',Math.hypot(x,y)+'px')
      pin.style.setProperty('--angle',Math.atan2(y,x)+'rad')
      placed.push(pos)
    }else if(placed.some(([x,y])=>Math.hypot((sx-x)/(labels?76:29),(sy-y)/(labels?30:29))<1))continue
    else if(bounds){
      const margin=Math.min(54,bounds.width*.22)
      const center=Math.max(bounds.left+margin,Math.min(bounds.right-margin,sx))
      pin.style.setProperty('--nudge',Math.round(center-sx)+'px')
    }
    pin.classList.toggle('muted',!spoken&&chosen&&!selection.has(id)&&xray)
    pin.classList.toggle('on',!!spoken||selection.has(id))
    pin.style.transform='translate('+sx.toFixed(2)+'px,'+sy.toFixed(2)+'px)'
    shown.add(id)
    if(!spoken)placed.push([sx,sy])
  }
  for(const [id,pin] of pins)pin.hidden=!shown.has(id)
}
function hover(id,x,y){
  const tip=$('tooltip')
  tip.hidden=!id
  view.classList.toggle('pointing',!!id)
  if(id) {
    tip.textContent=focus?details[focus][id][lang]:name(id)
    tip.style.left=Math.max(79,Math.min(innerWidth-79,x))+'px'
    tip.style.top=(y<125?y+57:y-14)+'px'
  }
}
function frame(metrics,x,y){
  if(studio?.playing)sfx.bike(metrics,studio.speed,teeth.ring)
  else sfx.stop()
  if(!$('relation').hidden){
    $('pedal-count').textContent=metrics.turns.toFixed(2)
    $('wheel-count').textContent=metrics.wheels.toFixed(2)
  }
  if(!$('action-status').hidden){
    const steer=studio.mode==='steer'
    const angle=Math.abs(metrics.steer)
    const stage=metrics.time<.8?0:metrics.time<2.5?1:metrics.time<3.5?2:3
    const key=steer?(angle<.01?0:metrics.steer>0?1:2):stage
    const line=steer?[['回正','Centered'],['向左转向','Turning left'],['向右转向','Turning right']]:
      [['车轮滚动','Rolling'],['刹车减速','Braking'],['车轮停转','Stopped'],['松开再起步','Restarting']]
    $('action-label').textContent=line[key][lang]
    $('action-value').textContent=steer?angle.toFixed(1)+'°':(lang?'Lever ':'刹把行程 ')+Math.round(metrics.pressure*100)+'%'
    $('action-bar').style.transform='scaleX('+(steer?angle/34:metrics.pressure)+')'
  }
  const track=$('tracker')
  track.hidden=!!focus||!selection.has('chain')||studio.mode!=='drive'
  if(!track.hidden) track.style.transform='translate('+x+'px,'+y+'px)'
}
function renderList(){
  for(const [key,b] of rows) {
    b.classList.toggle('selected',selection.has(key))
    pressed(b,selection.has(key))
    pressed(pins.get(key),selection.has(key))
  }
  $('done').textContent=t('done')+' · '+selection.size
  $('clear-list').disabled=!selection.size
  $('part-count').textContent=selection.size?selection.size+'/'+parts.length:parts.length
  $('list-btn').classList.toggle('has-selection',!!selection.size)
}
function renderChips(){
  const bar=$('chips')
  bar.replaceChildren()
  if(focus)return
  for(const id of selection){
    const chip=create('div','chip'+(active===id?' current':''))
    const text=create('button','',name(id)),remove=create('button','remove')
    text.onclick=()=>{active=id;updateScreen()}
    remove.append(icon('X'))
    hint(remove,t('remove')+' '+name(id))
    remove.onclick=()=>toggle(id)
    chip.append(text,remove)
    bar.append(chip)
  }
  const current=bar.querySelector('.current')
  if(current)bar.scrollTo({left:current.offsetLeft-10,top:current.offsetTop-4})
}
function renderSub(){
  $('sub').hidden=!focus
  if(!focus)return
  const sub=$('subitems')
  sub.replaceChildren()
  for(const [key,data] of Object.entries(details[focus])){
    const b=create('button','',data[lang])
    pressed(b,inner.has(key))
    b.dataset.detail=key
    b.onclick=()=>toggle(key)
    sub.append(b)
  }
  $('sub-caption').hidden=!inner.size
  $('sub-caption').textContent=inner.size?details[focus][[...inner].at(-1)][lang+3]:''
}
function renderPanel(){
  const id=currently(),picked=pickSet()
  app.classList.toggle('inspect',!!focus)
  app.classList.toggle('has-pick',!!picked.size)
  $('intro').hidden=!!id
  $('panel').hidden=!id
  $('back').hidden=!focus
  $('part-info').hidden=!id
  $('action-status').hidden=!!focus||!id||studio.mode==='drive'
  $('relation').hidden=!!focus||!driveSelected()||studio.mode!=='drive'
  $('panel').classList.toggle('show-data',!$('relation').hidden)
  $('panel').classList.toggle('has-inner',inner.size>0)
  if(!id)return
  $('count').textContent=t('selected')+'  '+pad(picked.size)
  $('clear').disabled=!picked.size
  $('visibility').hidden=!picked.size
  $('chips').hidden=!!focus
  $('arrows').hidden=!focus
  $('isolate').hidden=!!focus
  $('part-index').textContent=t('member')+'  '+pad(parts.indexOf(byId[id])+1)+' / '+parts.length
  $('part-title').textContent=title(id)
  $('part-spec').textContent=spec(id)
  $('part-caption').textContent=desc(id)
  $('isolate').title=t('isolate')+' · '+title(id)
  pressed($('xray'),focus?detailXray&&!detailSolo:xray&&!solo)
  pressed($('only'),focus?detailSolo:solo)
  renderChips()
  renderSub()
}
function showMotion(){
  const b=$('motion')
  const play=studio.playing
  if(!play)sfx.stop()
  b.querySelector('svg').replaceWith(icon(play?'Pause':'Play'))
  b.querySelector('span').textContent=play?t('pause'):t('play')
  pressed(b,play)
  $('mode-box').hidden=!!focus
  $('mode').value=studio.mode
  $('speed').value=studio.speed===.25?'.25':studio.speed===.5?'.5':String(studio.speed)
  const isFixed=focus&&!byId[focus].action&&!spoken
  document.querySelector('.player').hidden=!!isFixed
  document.querySelector('.controls').classList.toggle('fixed-view',!!isFixed)
  $('motion').title=focus&&byId[focus].action?(lang?byId[focus].action:t('play')+title(focus)):t('play')
  app.classList.toggle('playing',play)
}
function updateScreen(){
  hover(null)
  renderList()
  renderPanel()
  showMotion()
  $('pins').hidden=!markers||!!focus
  $('pins').classList.toggle('named',labels)
  $('markers').hidden=$('labels').hidden=!!focus
  pressed($('markers'),markers)
  pressed($('labels'),labels)
  studio.highlight(pickSet(),focus?detailXray:xray,focus?detailSolo:solo)
  slideUI(studio.progress*100)
}
function toggle(key){
  voice?.stop()
  const set=pickSet()
  if(set.has(key))set.delete(key)
  else set.add(key)
  if(!focus){
    active=[...set].at(-1)||null
    if(!set.size){xray=true;solo=false}
    if(!studio.playing&&set.size===1) {
      const m=active==='fork'||active==='bars'?'steer':active.endsWith('Brake')?'brake':'drive'
      if(m!==studio.mode)studio.motion(m,false)
    }
  } else if(!inner.size){detailXray=true;detailSolo=false}
  updateScreen()
}
function clearSelection(){
  pickSet().clear()
  if(focus){detailXray=true;detailSolo=false}
  else {active=null;xray=true;solo=false}
  updateScreen()
}
function inspect(id){
  cancelAnimationFrame(slideFrame)
  focus=id
  inner.clear()
  detailXray=true;detailSolo=false
  app.classList.toggle('inspect',!!focus)
  $('rail').scrollTop=0
  renderPanel()
  layoutRail()
  studio.inspect(id)
  updateScreen()
}
function step(dir){
  const i=parts.indexOf(byId[focus])
  inspect(parts[(i+dir+parts.length)%parts.length].id)
}
function runDemo(key){
  selection.clear()
  for(const id of demos[key].ids)selection.add(id)
  active=demos[key].ids[0]
  xray=true;solo=false
  studio.motion(key,true)
  updateScreen()
}
function toggleMotion(){
  if(focus&&!byId[focus].action)return
  studio.play(!studio.playing)
  showMotion()
}
function restore(){
  cancelAnimationFrame(slideFrame)
  if(focus)inspect(null)
  markers=true;labels=false
  clearSelection()
  studio.resetAll()
  updateScreen()
}
function slideUI(n){
  slider.value=n
  const actual=Number(slider.value)
  const percent=Math.round(actual)+'%'
  $('amount').textContent=percent
  slider.setAttribute('aria-valuetext',actual===0?t('assembled'):actual===100?t('exploded'):percent)
  slider.style.setProperty('--pct',actual+'%')
  $('assemble').classList.toggle('active',actual<50)
  $('separate').classList.toggle('active',actual>=50)
}
function setSlide(value){
  slideUI(value)
  studio.explode(Number(slider.value)/100)
}
function slideTo(value){
  cancelAnimationFrame(slideFrame)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setSlide(value);return}
  const start=performance.now(),initial=Number(slider.value),duration=225+Math.abs(initial-value)*8
  function tick(now){
    const t=Math.max(0,Math.min(1,(now-start)/duration))
    setSlide(initial+(value-initial)*t*t*(3-2*t))
    if(t<1) slideFrame=requestAnimationFrame(tick)
  }
  slideFrame=requestAnimationFrame(tick)
}

function openInfo(){
  const id=currently(),body=$('article')
  $('info-title').textContent=title(id)
  body.replaceChildren(create('small','',spec(id)),create('p','',desc(id)))
  for(const data of Object.values(details[id])){
    body.append(create('h3','',data[lang]),create('p','',data[lang+3]))
  }
  body.append(create('h3','',t('failure')),create('p','',notes[id][lang+3]))
  $('knowledge').showModal()
  $('knowledge').scrollTop=0
}
function layoutRail(){
  const h=$('rail').offsetHeight
  app.style.setProperty('--rail-h',h+'px')
}
function listen(){
  slider.oninput=()=>{cancelAnimationFrame(slideFrame);setSlide(slider.value)}
  slider.onpointerdown=()=>cancelAnimationFrame(slideFrame)
  $('separate').onclick=()=>slideTo(100)
  $('assemble').onclick=()=>slideTo(0)
  $('motion').onclick=toggleMotion
  $('speed').onchange=e=>studio.setSpeed(Number(e.target.value))
  $('mode').onchange=e=>{studio.motion(e.target.value,studio.playing);updateScreen()}
  $('replay').onclick=()=>{studio.motion(studio.mode,true);showMotion()}
  $('back').onclick=()=>inspect(null)
  $('next').onclick=()=>step(1)
  $('prev').onclick=()=>step(-1)
  $('isolate').onclick=()=>inspect(active)
  $('clear').onclick=$('clear-list').onclick=clearSelection
  $('read').onclick=openInfo
  $('restore').onclick=restore
  $('xray').onclick=()=>{
    if(focus){detailXray=detailSolo||!detailXray;detailSolo=false}
    else{xray=solo||!xray;solo=false}
    updateScreen()
  }
  $('only').onclick=()=>{
    if(focus){detailSolo=!detailSolo;detailXray=true}
    else{solo=!solo;xray=true}
    updateScreen()
  }
  $('zoom-in').onclick=()=>studio.zoom(1.21)
  $('zoom-out').onclick=()=>studio.zoom(1/1.21)
  $('reset').onclick=()=>studio.reset()
  $('markers').onclick=()=>{markers=!markers;labels=false;updateScreen()}
  $('labels').onclick=()=>{labels=!labels;markers=true;updateScreen()}
  $('lang').onclick=()=>{lang=1-lang;translate();studio.resize()}
  $('list-btn').onclick=()=>{
    if(focus)inspect(null)
    list.showModal()
    $('list-btn').setAttribute('aria-expanded','true')
    list.scrollTop=0
  }
  list.onclose=()=>$('list-btn').setAttribute('aria-expanded','false')
  $('done').onclick=()=>list.close()
  $('help-btn').onclick=()=>$('help').showModal()
  for(const d of document.querySelectorAll('dialog')){
    d.querySelector('.close').onclick=()=>d.close()
    d.addEventListener('click',e=>{
      if(e.target!==d)return
      const {top,bottom,left,right}=d.getBoundingClientRect()
      if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)d.close()
    })
  }
  const fs=$('fullscreen')
  fs.hidden=!document.fullscreenEnabled
  fs.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{fs.hidden=true}
  }
  document.onfullscreenchange=()=>{
    fs.dataset.h=document.fullscreenElement?'exit':'fullscreen'
    hint(fs,t(fs.dataset.h))
    fs.replaceChildren(icon(document.fullscreenElement?'Minimize':'Maximize'))
  }
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='Escape'){
      if(focus&&inner.size)clearSelection()
      else if(focus)inspect(null)
      else clearSelection()
      return
    }
    if(e.target===slider||e.target.closest('select'))return
    if(e.key==='+'||e.key==='=')studio.zoom(1.21)
    if(e.key==='-')studio.zoom(1/1.21)
    if(e.key==='0')studio.reset()
    if(e.target===view){
      if(e.key==='ArrowLeft')studio.turn(19,0)
      if(e.key==='ArrowRight')studio.turn(-19,0)
      if(e.key==='ArrowUp')studio.turn(0,19)
      if(e.key==='ArrowDown')studio.turn(0,-19)
    }else if(focus){
      if(e.key==='ArrowLeft')step(-1)
      if(e.key==='ArrowRight')step(1)
    }
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggleMotion()}
  })
  new ResizeObserver(layoutRail).observe($('rail'))
  new ResizeObserver(()=>studio.resize()).observe($('usable'))
}
function voiceContext(){
  const ids=[...pickSet()]
  const demo=demos[studio.mode]
  const matches=!focus&&demo&&ids.length===demo.ids.length&&demo.ids.every(id=>selection.has(id))
  return {ids,focus,demo:matches?studio.mode:null}
}
function narrateBike({ids,demo}){
  cancelAnimationFrame(slideFrame)
  const before={markers,labels},guide=studio.guide()
  markers=labels=true
  $('pins').hidden=!!focus
  $('pins').classList.add('named')
  slideUI(0)
  return {
    cue(step,manual){
      spoken=step.ids
      guide.cue(step,manual)
      const target=focus?ids:ids.length?(demo?[...ids,...spoken]:ids):spoken
      studio.highlight(target,true,focus?detailSolo:solo)
      for(const b of $('subitems').children)b.classList.toggle('voiced',spoken.includes(b.dataset.detail))
      showMotion()
    },
    frame:guide.frame,
    play(v){studio.play(v);showMotion()},
    finish(manual){
      guide.end(manual)
      spoken=null;markers=before.markers;labels=before.labels
      updateScreen()
    }
  }
}
async function init(){
  buildUI()
  await document.fonts.load('900 24px "Inter Variable"')
  studio=createStudio(view,$('usable'),toggle,hover,updatePins,frame)
  translate()
  listen()
  voice=installVoice({context:voiceContext,begin:narrateBike})
  requestAnimationFrame(()=>$('loading').hidden=true)
}
init().catch(error=>{
  console.error(error)
  $('loading').textContent=t('fault')
})

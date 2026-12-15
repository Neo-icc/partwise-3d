<style>
/* Mobile layout uses the real edges of the controls to frame the 3D scene. */
#mobile-tip,#big-view,#quick-play,#show-panel,#info-shade{display:none}
#app :is(#mobile-tip,#big-view,#quick-play,#show-panel) svg{display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none;width:16px;height:16px}
#app[data-phone]{
 --st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px);--sl:env(safe-area-inset-left,0px);--sr:env(safe-area-inset-right,0px);
 --left:max(var(--sl),var(--margin));--right:max(var(--sr),var(--margin));
 --head:calc(var(--st) + var(--row-h));--deck-gap:8px;--deck-h:125px;--rail-top:calc(var(--head) + 9px);
 --view-b:calc(var(--sb) + var(--deck-gap) + var(--deck-h));
}
#app[data-phone] header{padding:var(--st) var(--right) 0 var(--left);height:var(--head);gap:5px}
#app[data-phone] #to-library{flex-shrink:0;padding:0;min-height:34px}
#app[data-phone] #to-library .brand{display:none}
#app[data-phone] #to-library .go-library{gap:4px;background:#fff;border:1px solid #e2e5e9;padding:6px 10px;font-size:12px;min-height:34px;display:flex;border-radius:18px}
#app[data-phone] nav{margin-left:auto}
#app[data-phone] #mobile-tip{
 color:#676d77;font-size:11px;font-weight:460;display:inline-flex;white-space:nowrap;align-items:center;gap:5px;
 padding:2px 5px;border-radius:9px;min-height:31px;line-height:1.2;background:none;border:0
}
#app[data-phone] #mobile-tip svg{width:15px;height:15px;color:#c83d2b}
#app[data-phone] #mobile-tip svg:last-child{height:13px;width:13px;color:#777e89}
#app[data-phone] #mobile-tip:hover{background:#eaedf1}
#app[data-phone] #intro{position:relative}
#app[data-phone] #rail{top:var(--rail-top);left:var(--left);overscroll-behavior:contain;scrollbar-width:thin}
#app[data-phone] :is(.bottom,#bottom){bottom:calc(var(--sb) + var(--deck-gap))}
#app[data-phone] :is(#tools,.tools){z-index:4;gap:6px}
#app[data-phone] :is(.tool-group,.group){gap:0}
#app[data-phone] :is(#tools,.tools) button{flex-shrink:0;box-sizing:border-box}
#app[data-phone] :is(#tools,.tools) :is(#big-view,#quick-play){align-items:center;justify-content:center;border-radius:19px;box-shadow:0 2px 7px #161b2412}
#app[data-phone] :is(#tools,.tools) #big-view{display:flex;gap:5px;background:#22252a;color:white;font-weight:550;border:0;white-space:nowrap;font-size:12px}
#app[data-phone] :is(#tools,.tools) :is(#big-view,#quick-play) svg{width:16px;height:16px}
#app[data-phone] #show-panel{display:flex;height:27px;position:absolute;z-index:5;border-radius:12px;border:1px solid #dfe3e9;background:#fff;box-shadow:0 2px 6px #00000008;font-size:11px;align-items:center;justify-content:center;gap:5px}
#app[data-phone] #show-panel svg{width:14px;height:14px}
#app[data-phone] :is(#list,#part-list){top:calc(var(--head) + 2px);max-height:calc(100dvh - var(--head) - var(--sb) - 10px);right:max(8px,var(--sr));max-width:calc(100% - 16px - var(--sr) - var(--sl))}
#app[data-phone] :is(#guide,#knowledge,#help){max-height:calc(94dvh - var(--sb) - var(--st));max-width:calc(100% - 16px - var(--sr) - var(--sl))}
#app[data-phone] :is(.chip,.chip>button){flex-shrink:0}
#app[data-phone] #chips{flex-wrap:nowrap;overflow:auto;scrollbar-width:none;scroll-padding:8px}
#app[data-phone] .named .pin:after{max-width:110px;overflow:hidden;text-overflow:ellipsis;transform:translateX(calc(-50% + var(--nudge,0px)))}
#app[data-phone] :is(#pins,#tags){clip-path:inset(var(--clip,0px))}
#app[data-phone] #loading{z-index:12}
#app[data-phone] #pins:not(.named) .pin:after,#app[data-phone] #tooltip{display:none}
#app[data-phone] #rail[data-fold]{mask-image:linear-gradient(#000 calc(100% - 14px),#0002)}
#app[data-phone][data-sheet] #rail #chips{flex-wrap:wrap;max-height:none;gap:5px}
#app[data-phone][data-sheet] #rail #card #isolate{position:static;width:100%;margin:7px 0 0}
#app[data-phone][data-sheet] #rail #card .titleline{padding-right:0}
#app[data-phone][data-sheet] #rail #card #summary{display:block}
#app[data-phone]:not([data-sheet]) #card:has(#valvestate:not([hidden])) #summary{display:none}
#app[data-phone="portrait"]{--row-h:51px;--tool:clamp(34px,9.5vw,40px);--margin:clamp(9px,3.5vw,20px)}
#app[data-phone="portrait"] #mobile-tip{position:absolute;right:0;top:0}
#app[data-phone="portrait"] #intro :is(.eyebrow,.demo-label){display:none}
#app[data-phone="portrait"] #intro h1{margin:0 0 10px;font-size:clamp(21px,6.1vw,27px);line-height:31px}
#app[data-phone="portrait"] #rail{width:calc(100% - var(--left) - var(--right));max-height:min(28dvh,246px)}
#app[data-phone="portrait"] #presets button{height:36px;border-radius:11px}
#app[data-phone="portrait"] #views{top:calc(100% + 5px);width:calc(100% - var(--left) - var(--right))}
#app[data-phone="portrait"] #views button{min-height:33px}
#app[data-phone="portrait"] #presets{max-width:none}
#app[data-phone="portrait"] :is(#tools,.tools){bottom:calc(var(--view-b) + 9px);top:auto;right:50%;transform:translateX(50%)}
#app[data-phone="portrait"] :is(#tools,.tools) #big-view{width:auto;padding:0 12px}
#app[data-phone="portrait"] #orientation{bottom:calc(var(--view-b) + var(--tool) + 16px)}
#app[data-phone="portrait"] #card{position:relative}
#app[data-phone="portrait"] #card #isolate{right:10px;top:62px;height:29px}
#app[data-phone="portrait"] #card .titleline{min-height:30px}
#app[data-phone="portrait"] #card:has(#isolate:not([hidden])) .titleline{padding-right:93px}
#app[data-phone="portrait"] #name{overflow-wrap:anywhere}
#app[data-phone="portrait"] #panel #visibility,#app[data-phone="portrait"] #picks #visions{gap:9px;font-size:11px;right:auto;left:50%;transform:translateX(-50%);margin:0;white-space:nowrap}
#app[data-phone="portrait"] #panel #visibility{top:11px}
#app[data-phone="portrait"].inspect #panel #visibility{top:48px}
#app[data-phone="portrait"] #panel #visibility button{font-size:11px}
#app[data-phone="portrait"] #panel:not(.has-inner) #part-caption{line-height:1.5}
#app[data-phone="portrait"] #tools .group{align-items:center}
#app[data-phone="portrait"] #phases button{min-height:21px}
#app[data-phone="portrait"] #deck{gap:4px 8px;padding:9px 12px}
#app[data-phone="portrait"] #phaseDesc{min-height:0}
#app[data-phone="portrait"] #valvestate{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));font-size:11px;padding:6px 10px;margin-top:6px}
#app[data-phone="portrait"] #valvestate .row{justify-content:space-between}
#app[data-phone="portrait"] #selection:not([hidden])~:is(#sectioning,#legend){margin-top:6px}
#app[data-phone="portrait"] #sectioning input{height:24px}
#app[data-phone="portrait"] #panel #isolate{height:32px}
#app[data-phone="portrait"] :is(#part-caption,#summary,#drive-desc){text-align:left}
#app[data-phone="portrait"] #subitems{max-height:none}
#app[data-phone="portrait"] #rail:has(#selection:not([hidden])){align-items:start}
#app[data-phone="portrait"]:lang(en) :is(#total,#count){font-size:10px}
@media(max-width:380px){
 #app[data-phone="portrait"] #to-library .go-library{font-size:11px;padding:4px 7px}
 #app[data-phone="portrait"] :is(#tools,.tools){gap:4px}
 #app[data-phone="portrait"] :is(#tools,.tools) #big-view{padding:0 9px}
 #app[data-phone="portrait"] #panel #visibility,#app[data-phone="portrait"] #picks #visions{gap:5px}
 #app[data-phone="portrait"] :is(#visibility,#visions) button{font-size:10px}
 #app[data-phone="portrait"] #panel :is(#visibility) button{font-size:10px}
 #app[data-phone="portrait"] :is(#panel,#card){padding:8px}
 #app[data-phone="portrait"] :is(#clear,#total){font-size:11px}
 #app[data-phone="portrait"] :is(#tools,.tools) :is(.hline,.group em){display:none}
 #app[data-phone="portrait"] #intro h1:lang(en){font-size:19px}
 #app[data-phone="portrait"] #part-spec{display:none}
}
@media(max-height:735px) and (orientation:portrait){
 #app[data-phone="portrait"]{--row-h:46px;--rail-top:calc(var(--head) + 6px);--deck-gap:6px}
 #app[data-phone="portrait"] #intro h1{line-height:28px;margin-bottom:6px}
 #app[data-phone="portrait"] #rail{max-height:27dvh}
 #app[data-phone="portrait"] #presets button{height:32px}
 #app[data-phone="portrait"] :is(#sectioning,#legend){margin-top:4px}
 #app[data-phone="portrait"] #panel:not(.show-data) #part-caption,#app[data-phone="portrait"] #card #summary{display:none}
 #app[data-phone="portrait"] #panel #drive-desc{display:none}
 #app[data-phone="portrait"] #panel #relation{padding:0;justify-content:center}
 #app[data-phone="portrait"] #panel #relation .numbers{justify-content:space-evenly;width:100%}
 #app[data-phone="portrait"] #panel #relation .numbers span{display:flex;align-items:center;gap:6px}
 #app[data-phone="portrait"] #panel #isolate{margin:0;height:28px}
 #app[data-phone="portrait"] #panel #chips{margin:4px 0}
 #app[data-phone="portrait"] :is(#tools,.tools){bottom:calc(var(--view-b) + 5px)}
 #app[data-phone="portrait"] #deck{padding:6px 10px}
}
#app[data-phone="landscape"]{--row-h:45px;--margin:13px;--deck-gap:6px;--rail-top:calc(var(--head) + 7px);--rail-w:clamp(159px,25vw,215px);--tool:clamp(26px,calc((100dvh - var(--sb) - 154px) / 6),38px)}
#app[data-phone="landscape"] #mobile-tip{margin-right:auto}
#app[data-phone="landscape"] #rail{width:var(--rail-w);max-height:calc(100% - var(--rail-top) - var(--view-b) - 5px);padding:0}
#app[data-phone="landscape"] #intro :is(.eyebrow,.demo-label,.tiny,.sub){display:none}
#app[data-phone="landscape"] #intro h1{font-size:20px;line-height:23px;margin:0 0 8px}
#app[data-phone="landscape"] #presets{gap:5px}
#app[data-phone="landscape"] #presets button{width:100%;font-size:12px;height:32px;gap:6px}
#app[data-phone="landscape"] :is(#tools,.tools){top:calc((100% + var(--head) - var(--view-b)) / 2);gap:4px;right:max(var(--sr),8px)}
#app[data-phone="landscape"] :is(#tools,.tools) :is(.hline,.group em){display:none}
#app[data-phone="landscape"] :is(#markers,#labels,#streams){height:var(--tool);width:var(--tool)}
#app[data-phone="landscape"] :is(#tools,.tools) #big-view{width:max(var(--tool),34px);align-self:center;flex-direction:column;gap:1px}
#app[data-phone="landscape"] :is(#tools,.tools) #big-view span{font-size:9px;line-height:10px}
#app[data-phone="landscape"]:lang(en) :is(#tools,.tools) #big-view span{display:none}
#app[data-phone="landscape"] :is(#tools,.tools) #big-view svg{height:13px}
#app[data-phone="landscape"] #valvestate{padding:4px 7px;margin:4px 0 0;font-size:11px}
#app[data-phone="landscape"] #valvestate .row{padding:0}
#app[data-phone="landscape"] #deck{padding:5px 10px}
#app[data-phone="landscape"] :is(#bottom,.bottom){width:calc(100% - var(--left) - var(--right));max-width:815px;left:calc((100% + var(--left) - var(--right)) / 2)}
#app[data-phone="landscape"] .controls{width:100%;padding:8px 13px;gap:12px}
#app[data-phone="landscape"] #panel :is(#part-caption,#part-spec){display:none}
#app[data-phone="landscape"] :is(#panel,#card){padding:7px 10px;border-radius:14px}
#app[data-phone="landscape"] #panel .part-top{margin:0}
#app[data-phone="landscape"] :is(#chips,#visibility,#visions,#part-info,#isolate,#relation,#summary){margin:4px 0}
#app[data-phone="landscape"] :is(#visibility,#visions){padding-bottom:5px}
#app[data-phone="landscape"] :is(#visibility,#visions) button{font-size:11px}
#app[data-phone="landscape"] #panel #relation{padding:1px 0}
#app[data-phone="landscape"] #panel #part-info{padding:0}
#app[data-phone="landscape"] #panel #isolate{height:30px}
#app[data-phone="landscape"] #subitems{max-height:none}
#app[data-phone="landscape"] #sectioning{margin-top:5px}
#app[data-phone="landscape"] #views{left:46%}
#app[data-phone="landscape"] #tools .group{padding:1px 0}
#app[data-phone="landscape"] #views button{min-height:30px}
@media(max-width:740px) and (orientation:landscape){
 #app[data-phone="landscape"] #views{left:44%}
 #app[data-phone="landscape"] #views button{padding:0 7px}
 #app[data-phone="landscape"] nav :is(#help,#help-btn,#restore span,#part-count,.vline){display:none}
 #app[data-phone="landscape"] #to-library .go-library{font-size:11px;padding:4px 7px}
 #app[data-phone="landscape"] #bottom #volume{width:58px}
 #app[data-phone="landscape"] #volume .tiny{display:none}
 #app[data-phone="landscape"] #deck{gap:3px}
 #app[data-phone="landscape"] #deck #timePanel{padding:0 7px}
 #app[data-phone="landscape"] #panel :is(#visibility,#visions) button{font-size:10px}
 #app[data-phone="landscape"] #panel #visibility{gap:4px}
 #app[data-phone="landscape"] :is(.controls,#mode,.player .choice select){gap:6px;font-size:11px}
 #app[data-phone="landscape"] #motion{min-width:70px}
 #app[data-phone="landscape"] .controls{padding:7px 9px;gap:7px}
}
#app[data-phone][data-large] :is(header,#rail,#bottom,.bottom,#orientation,#show-panel){display:none}
#app[data-phone][data-large] :is(#tools,.tools) #quick-play{display:flex;background:#22252a;color:white}
#app[data-phone="portrait"][data-large] :is(#tools,.tools){bottom:calc(12px + var(--sb));gap:4px}
#app[data-phone="landscape"][data-large] :is(#tools,.tools){--tool:clamp(30px,10dvh,40px);top:calc((100% + var(--st) - var(--sb)) / 2)}
#app[data-phone][data-sheet] #rail{z-index:8;background:#fff;border-radius:16px;box-shadow:0 8px 36px #1417281f;padding:10px 11px;border:1px solid #e4e7eb;max-height:calc(100% - var(--rail-top) - var(--sb) - 47px)}
#app[data-phone][data-sheet] #show-panel{z-index:9;background:white;height:33px}
#app[data-phone][data-sheet] #info-shade{display:block;position:absolute;inset:0;background:#1a202b45;z-index:7;backdrop-filter:blur(2px)}
#app[data-phone][data-sheet] #card #summary,#app[data-phone][data-sheet] #panel #part-caption,#app[data-phone][data-sheet] #panel #drive-desc{display:block}
#app[data-phone][data-sheet] #panel #relation{flex-wrap:wrap}
#app[data-phone][data-sheet] #rail :is(#card,#panel){padding:0 0 5px;box-shadow:none;border:0}
#app[data-phone][data-sheet] #panel #visibility{top:10px}
#app[data-phone][data-sheet].inspect #panel #visibility{top:48px}
#app[data-phone="landscape"][data-sheet] #rail{width:min(78vw,455px)}
#app[data-phone="landscape"][data-sheet] #rail #presets{flex-direction:row}
#app[data-phone="landscape"][data-sheet] #presets button{padding:0 6px}
#app[data-phone="landscape"][data-sheet] #presets button svg:last-child{display:none}
</style>
<script>
(()=>{
'use strict'
const $=id=>document.getElementById(id)
const app=$('app'),heart=!!$('area'),scene=heart?$('area'):$('usable'),rail=$('rail')
const dock=heart?$('bottom'):app.querySelector('.bottom'),tools=heart?$('tools'):app.querySelector('.tools')
const play=heart?$('play'):$('motion'),header=app.querySelector('header')
const btn=(id,where)=>{
 const b=document.createElement('button');b.type='button';b.id=id;where.append(b);return b
}
const tip=btn('mobile-tip',$('intro')),big=btn('big-view',tools),quick=btn('quick-play',tools)
const more=btn('show-panel',app),shade=btn('info-shade',app)
const vars=(k,v)=>{if(app.style.getPropertyValue(k)!==v)app.style.setProperty(k,v)}
const attr=(key,on)=>{if(app.hasAttribute(key)!==on)app.toggleAttribute(key,on)}
const label=(b,name)=>{b.title=name;b.setAttribute('aria-label',name)}
const template=(b,s)=>{if(b.dataset.svg!==s){b.innerHTML=s;b.dataset.svg=s}}
const t=(zh,en)=>document.documentElement.lang==='en'?en:zh
const pixels=n=>Math.round(n)+'px'
const rect=n=>n.getBoundingClientRect()
const on=n=>n&&!n.hidden&&n.offsetHeight>0
const mode=()=>app.dataset.phone
const open=()=>app.hasAttribute('data-sheet')
const large=()=>app.hasAttribute('data-large')
let last='',frame=0,dismissed=false
function later(){if(!frame)frame=requestAnimationFrame(layout)}
function player(){
 const running=play.getAttribute('aria-pressed')==='true'
 quick.hidden=!!play.closest('[hidden]')
 template(quick,running?'@@Pause@@':'@@Play@@')
 label(quick,running?t('暂停','Pause'):t('播放','Play'))
 quick.setAttribute('aria-pressed',String(running))
}
function sheet(value){
 attr('data-sheet',value)
 shade.hidden=!value
 for(const part of [tools,dock,header,$('view'),$('tags')||$('pins')])part.inert=value
 rail.scrollTop=0
 later()
}
function focusMode(value){
 sheet(false)
 attr('data-large',value)
 player();later()
}
function present(wide){
 const tallHint=heart?(app.classList.contains('circuit')?t('竖屏看循环','Portrait for flow'):t('横屏看剖面','Turn for layers')):t('横屏看传动','Turn for drive')
 const name=wide?(heart?t('竖屏看血流','Portrait for flow'):t('竖屏读说明','Portrait for text')):tallHint
 const vertical=wide||(heart&&app.classList.contains('circuit'))
 if(wide&&tip.parentNode!==header)$('to-library').after(tip)
 if(!wide&&tip.parentNode!==$('intro'))$('intro').append(tip)
 template(tip,(vertical?'@@Smartphone@@':'@@RectangleHorizontal@@')+'<span>'+name+'</span>@@X@@')
 label(tip,name+t('，关闭提示',', dismiss'))
 tip.hidden=dismissed||(!wide&&vertical)
 if(wide&&!tip.hidden){
  const limit=heart&&on($('views'))?rect($('views')).left:rect(header.querySelector('nav')).left
  if(rect(tip).right>limit-5)tip.hidden=true
 }
 if(!wide&&!tip.hidden&&rect(tip).left<rect($('intro').querySelector('h1')).left+$('intro').querySelector('h1').scrollWidth*.44&&app.clientWidth<350)tip.hidden=true
 const full=large()
 const action=full?t(wide?'退出':'退出大图','Exit'):t('大图','Enlarge')
 label(big,full?t('退出大图','Exit enlarged view'):t('大图观察','Enlarge model'))
 big.setAttribute('aria-pressed',String(full))
 template(big,(full?'@@Shrink@@':'@@Expand@@')+'<span>'+action+'</span>')
 player()
}
function layout(){
 frame=0
 const w=app.clientWidth,h=app.clientHeight
 const wide=w>h
 const m=wide?(h<=620&&w<=1024?'landscape':''):(w<=900?'portrait':'')
 if(last!==m){
   last=m
   if(open())sheet(false)
   if(m)app.dataset.phone=m
   else{
    focusMode(false)
    delete app.dataset.phone
    scene.style.removeProperty('inset')
    rail.style.removeProperty('max-height')
    return
   }
 }
 if(!m)return
 present(wide)
 const full=large(),css=getComputedStyle(app),st=parseFloat(css.getPropertyValue('--st'))||0,sb=parseFloat(css.getPropertyValue('--sb'))||0
 const sl=parseFloat(css.getPropertyValue('--sl'))||0,sr=parseFloat(css.getPropertyValue('--sr'))||0
 const hasViews=heart&&on($('views'))&&!wide
 const pad=wide?7:8
 const top=full?st+7:Math.ceil(hasViews?rect($('views')).bottom:rect(header).bottom)+pad
 vars('--rail-top',pixels(top))
 vars('--deck-h',pixels(dock.offsetHeight))
 const base=full?h-sb-5:rect(dock).top
 const bar=rect(tools)
 const orient=!wide&&!full&&heart&&on($('orientation'))?rect($('orientation')).top:Infinity
 const cutoff=Math.min(orient,bar.top)
 const bottom=wide?h-base+4:h-cutoff+8
 const cap=Math.max(88,wide?base-top-6:Math.min(260,Math.max(126,h*.31),cutoff-top-140))
 const setCap=n=>{const v=n?pixels(n):'';if(rail.style.maxHeight!==v)rail.style.maxHeight=v}
 if(!full&&!open()){
   const details=heart?$('summary'):$('part-caption')
   const hiddenText=!!(details&&!details.hidden&&!on(details)&&details.textContent.trim()&&on(heart?$('card'):$('panel')))
   const chips=$('chips'),hiddenChips=on(chips)&&chips.scrollWidth>chips.clientWidth+2
   more.hidden=!(rail.scrollHeight>cap+1||hiddenText||hiddenChips)
   setCap(more.hidden?cap:cap-31)
 }else if(open()){
   setCap(null);more.hidden=false
 }else more.hidden=true
 rail.toggleAttribute('data-fold',!open()&&!full&&rail.scrollHeight>rail.clientHeight+3&&rail.scrollTop+rail.clientHeight<rail.scrollHeight-3)
 if(!more.hidden){
   const r=rect(rail)
   more.style.left=pixels(r.left);more.style.top=pixels(r.bottom+3);more.style.width=pixels(r.width)
   const caption=open()?t('收起面板','Collapse panel'):t('展开面板','More controls')
   template(more,'<span>'+caption+'</span>'+(open()?'@@ChevronUp@@':'@@ChevronDown@@'))
   more.setAttribute('aria-expanded',String(open()))
 }
 if(open())return
 const right=wide?w-bar.left+9:Math.max(sr+6,w*.038)
 const left=wide?(full?sl+9:rect(rail).right+9):Math.max(sl+6,w*.038)
 const ceil=wide||full?top:Math.max(rect(rail).bottom,more.hidden?0:rect(more).bottom)+6
 const inset=[ceil,right,bottom,left].map(pixels).join(' ')
 if(scene.style.inset!==inset)scene.style.inset=inset
 vars('--clip',[Math.max(st,ceil-6),Math.max(sr,right-14),Math.max(sb,bottom-5),Math.max(sl,left-14)].map(pixels).join(' '))
}
more.setAttribute('aria-controls','rail')
rail.addEventListener('scroll',later,{passive:true})
more.onclick=()=>{sheet(!open());later()}
shade.onclick=()=>sheet(false)
shade.tabIndex=-1
shade.setAttribute('aria-hidden','true');shade.hidden=true
tip.onclick=()=>{dismissed=true;tip.hidden=true}
quick.onclick=()=>{play.click();player()}
big.onclick=()=>focusMode(!large())
rail.addEventListener('click',e=>{
 if(open()&&e.target.closest('#back,#isolate,#clear,#presets button'))sheet(false)
})
header.addEventListener('click',e=>{
 if(e.target.closest('#restore,#reset,#outer,#cut,#loop'))rail.scrollTop=0
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]')||!mode())return
 if(open()||large()){
  e.preventDefault();e.stopImmediatePropagation()
  if(open())sheet(false);else focusMode(false)
 }
},true)
const observer=new ResizeObserver(later)
for(const n of [app,rail,dock,tools,$('intro'),$('panel')||$('card'),$('views'),$('sectioning'),$('legend'),$('exchangePanel'),$('back')])if(n)observer.observe(n)
const changed=new MutationObserver(later)
for(const n of [app,$('intro'),$('views'),$('back'),$('orientation'),document.documentElement])if(n)changed.observe(n,{attributes:true,attributeFilter:['hidden','class','lang']})
new MutationObserver(player).observe(play,{attributes:true,attributeFilter:['aria-pressed']})
window.addEventListener('resize',later)
window.visualViewport?.addEventListener('resize',later)
layout()
})()
</script>

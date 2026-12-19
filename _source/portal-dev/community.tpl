<style>
body:has(dialog[open]){overflow:hidden}
#library{min-height:100svh;display:flex;flex-direction:column}
#contribute{margin-top:auto;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 clamp(10px,2.5vw,42px) max(7px,env(safe-area-inset-bottom));line-height:1.35;color:#707680}
#contribute button{font-size:12px;min-height:38px;padding:0 6px;gap:6px;border-radius:8px}
#contribute svg{width:15px;height:15px;stroke-width:1.65}
#contribute button:hover,#contribute button:focus-visible{color:#bd3020;text-decoration:underline;text-underline-offset:3px}
#openIdeas{grid-column:2}
#openStats{grid-column:3;justify-self:end;font-variant-numeric:tabular-nums}
#openStats span{color:#515863}
#community{width:min(94vw,514px);max-height:min(88dvh,790px);padding:0 25px 22px;overscroll-behavior:contain;scrollbar-width:thin;font-variant-numeric:tabular-nums}
#community h2{font-size:21px}
#community .head{z-index:1;gap:9px}
#community .head .title-group{margin-right:auto;min-width:0}
#community .maker{margin-top:4px}
#community:has(#statsPanel[hidden]) .maker,body:has(#contribute:not([hidden])) #manual .maker{display:none}
#community button{border-radius:10px;min-height:38px;justify-content:center;font-size:13px;flex-shrink:0}
#community button:disabled{cursor:wait;opacity:.62}
#community .reload{color:#666f7b;width:35px}
#community .reload svg{width:17px}
#community .reload:hover{background:#f2f4f7}
#community .close{border-radius:50%}
#community .intro{margin:17px 0 13px;line-height:1.6}
#community .entry{display:flex;align-items:center;gap:8px}
#community input{height:44px;border-radius:12px;background:#f7f8fa;padding:0 13px;min-width:0;flex:1;border:1px solid #e1e4e8;color:inherit;font:inherit;font-size:15px;outline-color:#bb4439}
#community .publish{background:#e3402c;color:white;font-weight:bold;padding:0 16px;height:44px;border-radius:12px}
#community .publish:hover{background:#cb3320}
#community .small{font-size:12px;color:#666d78;line-height:1.65;margin-top:9px}
#community .row{display:flex;gap:12px;align-items:center;justify-content:space-between}
#community .listHead{margin:21px 0 6px;font-size:14px}
#community .listHead span{font-size:12px;color:#707680}
#community .listHead h3{margin:0;font-size:15px}
#community .idea{padding:13px 0;border-bottom:1px solid #eceef0;font-size:15px}
#community .rank{font-size:13px;color:#747c89;text-align:center;min-width:20px;font-weight:600}
#community .idea:first-child .rank{color:#c83321}
#community .title{flex:1;overflow-wrap:anywhere;line-height:1.5}
#community .reply{margin-top:5px;padding:5px 8px;border-radius:7px;background:#f2f4f7;color:#3c434d;font-size:12.5px;line-height:1.5;display:block;width:fit-content;max-width:100%}
#community .reply b{font-weight:600;color:#b43324}
#community .vote{min-width:78px;gap:7px;padding:0 12px;background:#f4f5f7;font-weight:600;border:1px solid transparent}
#community .vote span{font-size:12px;color:#6b7280;font-weight:500}
#community .vote[aria-pressed=true]{background:#fff2ee;color:#b43324;border-color:#f8d8ce;cursor:default;opacity:1}
#community .vote[aria-pressed=true] span{color:inherit}
#community .vote:enabled:hover{border-color:#de8c7e}
#community .idea:focus-visible{outline:2px solid #3468c0;outline-offset:2px;border-radius:8px}
#community .empty{padding:18px 13px;border-radius:13px;background:#f6f7f9;color:#626974;font-size:14px;text-align:center;margin:13px 0 4px;line-height:1.6}
#community .more{margin:12px auto 0;color:#444e5a;padding:0 14px;border:1px solid #e1e4e8}
#community .status:not(:empty){font-size:13px;line-height:1.6;margin:13px 0 0;color:#456055}
#community .status.error:not(:empty){color:#b43224}
#community .metrics{display:grid;grid-template-columns:repeat(3,1fr);background:#f6f7f9;border-radius:15px;padding:17px 0;margin-top:19px}
#community .metric{text-align:center;font-size:12px;color:#5e6570}
#community .metric+.metric{border-left:1px solid #dce0e5}
#community .metric b{display:block;font-size:clamp(17px,5vw,24px);font-weight:650;color:var(--ink);margin-bottom:5px;overflow-wrap:anywhere}
#community .metric:first-child b{color:#c83421}
#community .globeBox{margin-top:16px}
#community .globeHead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
#community .globeTabs{display:inline-flex;background:#f1f3f6;border-radius:11px;padding:3px;gap:2px}
#community .globeTab{min-height:32px;padding:0 13px;border-radius:8px;font-size:12.5px;font-weight:600;color:#5f6772;background:transparent}
#community .globeTab:hover{color:#222730}
#community .globeTab[aria-selected=true]{background:#fff;color:#20242b;box-shadow:0 1px 2px #1b20341f}
#community .globeLegend{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#6a7280;white-space:nowrap}
#community .globeLegend i{width:52px;height:6px;border-radius:6px;background:linear-gradient(90deg,#f6d5cc,#ee7d68,#d12f1e)}
#community .globeWrap{position:relative;width:100%;max-width:440px;margin:0 auto;aspect-ratio:1/1;border-radius:18px;border:1px solid #e6ebf1;background:radial-gradient(circle at 50% 40%,#fbfdff 0%,#f1f6fb 58%,#e9f0f8 100%);overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#community .globeWrap.drag{cursor:grabbing}
#community .globeCanvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none}
#community .globeCanvas:focus-visible{outline:2px solid #3468c0;outline-offset:-4px;border-radius:18px}
#community .globeWait{position:absolute;inset:0;display:grid;place-items:center;padding:0 24px;text-align:center;font-size:13px;line-height:1.6;color:#626974;background:radial-gradient(circle at 50% 40%,#fbfdff 0%,#f1f6fb 58%,#e9f0f8 100%);pointer-events:none}
#community .globeWait[hidden]{display:none}
#community .globeTip{position:absolute;left:0;top:0;z-index:3;pointer-events:none;background:#20252df2;color:#fff;font-size:12px;line-height:1.5;padding:7px 10px;border-radius:9px;white-space:nowrap;box-shadow:0 5px 16px #10182833;transform:translate(-50%,-100%);margin-top:-9px}
#community .globeTip[hidden]{display:none}
#community .globeTip b{font-weight:650}
#community .globeTip small{display:block;font-size:11px;color:#cfd6df;font-weight:400;margin-top:1px}
#community .globeHint{margin:9px 2px 0;text-align:center;font-size:12px;line-height:1.6;color:#6c7480}
#community .srOnly{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
@media(max-width:550px){
 #community{padding:0 17px 20px;border-radius:20px}
 #community input{font-size:16px;padding:0 9px}
 #community .publish{padding:0 12px}
 #community h2{font-size:19px}
 #community .idea{gap:7px;font-size:14px}
 #community .vote{padding:0 8px;min-width:68px}
 #community .globeTab{padding:0 11px;min-height:34px}
 #community .globeLegend i{width:40px}
 #contribute{padding-left:6px;padding-right:6px}
 #contribute button{font-size:11px;gap:4px}
 #openStats{max-width:100%;overflow-wrap:anywhere}
}
@media(max-width:370px){#contribute svg{display:none}#openStats{padding:0 1px}#community .globeTab{padding:0 9px;font-size:12px}#community .globeLegend{font-size:11px}}
</style>
<div id="contribute" hidden>
 <button id="openIdeas" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/></svg><span></span></button>
 <button id="openStats" aria-haspopup="dialog"><span></span><bdi></bdi></button>
</div>
<dialog id="community" aria-labelledby="panelName">
 <div class="head"><div class="title-group"><h2 id="panelName"></h2><small class="maker" data-en="Handcrafted by Stephen, husband to Michelle, father of Evelynn.">由 Stephen 校长手搓</small></div><button class="reload"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg></button><button class="close"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>
 <div id="ideaPanel" hidden>
   <p class="intro"></p>
   <form class="entry"><input maxlength="80" type="text" required autocomplete="off" enterkeyhint="send"><button class="publish"></button></form>
   <p class="small"></p>
   <div class="status" role="status" aria-live="polite"></div>
   <div class="row listHead"><h3></h3><span></span></div>
   <div class="ranking"></div>
   <button class="more" hidden></button>
 </div>
 <div id="statsPanel" hidden>
   <div class="status" role="status" aria-live="polite"></div>
   <div class="report" hidden>
    <div class="metrics"></div>
    <p class="small definition"></p>
    <div class="globeBox">
     <div class="globeHead">
      <div class="globeTabs" role="tablist"></div>
      <span class="globeLegend" aria-hidden="true"><span class="gLess"></span><i></i><span class="gMore"></span></span>
     </div>
     <div class="globeWrap">
      <canvas class="globeCanvas" role="img" tabindex="0"></canvas>
      <div class="globeTip" hidden></div>
      <div class="globeWait"></div>
     </div>
     <p class="globeHint"></p>
     <p class="srOnly globeAlt" aria-live="polite"></p>
    </div>
    <p class="small privacy"></p>
   </div>
 </div>
</dialog>
<script>
(()=>{
'use strict'
const api=window.partwiseCommunity
if(!api)return
const $=s=>document.querySelector(s),el=(tag,txt,cls)=>{
 const node=document.createElement(tag)
 if(txt!==undefined)node.textContent=txt
 if(cls)node.className=cls
 return node
}
const bar=$('#contribute'),openIdeas=$('#openIdeas'),openStats=$('#openStats'),panel=$('#community'),ideas=$('#ideaPanel'),stats=$('#statsPanel')
const query=(node,s)=>node.querySelector(s),q=s=>query(ideas,s),v=s=>query(stats,s),txt=(node,t)=>{node.textContent=t}
const reload=query(panel,'.reload'),closeBtn=query(panel,'.close'),input=q('input'),submit=q('.publish')
const en=()=>document.documentElement.lang==='en',t=(a,b)=>en()?b:a,num=n=>n.toLocaleString(en()?'en-US':'zh-CN')
const setLabel=(button,name)=>{button.setAttribute('aria-label',name);button.title=name}
let count,active,revision=0,rows=[],search='',searchTimer
try{const c=JSON.parse(localStorage.getItem('partwise.stats.cache'));if(c&&c.data&&c.data.summary)count=c.data.summary}catch{}
let channel,lastVote
try{
 channel=new BroadcastChannel('partwise-3d-votes')
 channel.onmessage=()=>{
  if(panel.open&&active===ideas&&!submit.disabled)loadIdeas()
 }
}catch{}
function labels(){
 txt(query(openIdeas,'span'),t('下一期想看什么？','Suggest a topic'))
 txt(query(openStats,'span'),t('访问','Visits'))
 txt(query(openStats,'bdi'),count?num(count.visitors):'')
 setLabel(openStats,t('访问统计','Visit statistics')+(count?t(' · '+num(count.visitors)+' 个独立 IP',' · '+num(count.visitors)+' unique IPs'):''))
 setLabel(reload,t('刷新','Refresh'))
 setLabel(closeBtn,t('关闭','Close'))
 const maker=query(panel,'.maker')
 if(maker)txt(maker,t('由 Stephen 校长手搓','Handcrafted by Stephen, husband to Michelle, father of Evelynn.'))
}
$('#library').append(bar)
bar.hidden=false
labels()
new MutationObserver(()=>{labels();if(panel.open&&active===ideas&&rows.length)drawIdeas();if(panel.open&&active===stats&&reportShown){hideTip();if(GMstats)drawStats(GMstats);else updateGlobeTexts()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
api.update=s=>{count=s;labels()}
function status(node,msg='',error=false){
 const area=query(node,'.status')
 area.classList.toggle('error',error);txt(area,msg)
}
const loading=t=>t('正在载入…','Loading…')
function fail(node,error){
 let msg=t('暂时无法连接，请点右上角的刷新按钮重试。','Could not connect. Use Refresh to try again.')
 if(error.message==='limit')msg=t('每个 IP 每 24 小时可提 5 个新主题，仍可为其他主题投票。','Up to 5 new topics per IP every 24 hours. You can still vote.')
 if(error.message==='invalid')msg=t('请填写简短的主题名称，去掉链接、联系方式和特殊符号。','Enter a short topic without links, contact details or special characters.')
 if(error.message==='address')msg=t('暂时无法识别网络地址，请稍后重试。','Unable to identify the network. Please try again later.')
 status(node,msg,true)
}
const localeName=code=>{
 if(!code)return t('地区未知','Unknown region')
 try{return new Intl.DisplayNames([en()?'en':'zh-CN'],{type:'region'}).of(code)}catch{return code}
}
// ---------- visit globe (orthographic canvas, bundled map data) ----------
const GLOBE_CDN='https://ed-prep-d1ghkj0d8c6eee5ed-1416308580.tcloudbaseapp.com/pw/assets/'
const GLOBE_FILE='globe-map.6e4c800a.json'
const RAD=Math.PI/180
const GLOBE_PH='system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif'
const gWrap=v('.globeWrap'),gCanvas=v('.globeCanvas'),gTip=v('.globeTip'),gWait=v('.globeWait'),gCtx=gCanvas.getContext('2d')
const CLIP=new Float64Array(3*16384)
let G=null,GP=null,gLoading=false,GMstats=null,reportShown=false
let gMode='world',gView={lon:100,lat:28,zoom:1},gAnim=null,gRaf=0,gLast=0,gDirty=true,gHover=null,gDrag=null,gTipTimer=0,gSticky=0,gReduced=false
let cw=0,ch=0,gDpr=1,PJ=null
try{gReduced=matchMedia('(prefers-reduced-motion: reduce)').matches}catch{}
const tabsEl=v('.globeTabs')
for(const id of ['world','cn']){
 const b=el('button',undefined,'globeTab')
 b.type='button';b.dataset.view=id;b.setAttribute('role','tab')
 b.onclick=()=>setMode(id)
 tabsEl.append(b)
}
const unit=(lat,lon)=>{
 const a=lat*RAD,b=lon*RAD,c=Math.cos(a)
 return [c*Math.sin(b),Math.sin(a),c*Math.cos(b)]
}
function prepPolys(polys){
 const out=[]
 for(const poly of polys){
  const rings=[]
  for(const r of poly){
   const n=r.length/2
   if(n<3)continue
   const u=new Float32Array(n*3),ll=new Float32Array(n*2)
   let x0=180,y0=90,x1=-180,y1=-90
   for(let i=0;i<n;i++){
    const lon=r[i*2],lat=r[i*2+1],a=lat*RAD,b=lon*RAD,c=Math.cos(a)
    u[i*3]=c*Math.sin(b);u[i*3+1]=Math.sin(a);u[i*3+2]=c*Math.cos(b)
    ll[i*2]=lon;ll[i*2+1]=lat
    if(lon<x0)x0=lon;if(lon>x1)x1=lon;if(lat<y0)y0=lat;if(lat>y1)y1=lat
   }
   rings.push({u,ll,n,x0,y0,x1,y1})
  }
  if(rings.length)out.push(rings)
 }
 return out
}
function featBounds(polys){
 let x0=180,y0=90,x1=-180,y1=-90
 for(const poly of polys)for(const r of poly){if(r.x0<x0)x0=r.x0;if(r.x1>x1)x1=r.x1;if(r.y0<y0)y0=r.y0;if(r.y1>y1)y1=r.y1}
 return {x0,y0,x1,y1}
}
function makeGraticule(){
 const g=[]
 for(let lon=-180;lon<180;lon+=30){
  const n=35,u=new Float32Array(n*3)
  for(let i=0;i<n;i++){const lat=-90+i*180/(n-1),a=lat*RAD,b=lon*RAD,c=Math.cos(a);u[i*3]=c*Math.sin(b);u[i*3+1]=Math.sin(a);u[i*3+2]=c*Math.cos(b)}
  g.push({u,n})
 }
 for(let lat=-60;lat<=60;lat+=30){
  const n=48,u=new Float32Array(n*3)
  for(let i=0;i<n;i++){const lon=i*360/n,a=lat*RAD,b=lon*RAD,c=Math.cos(a);u[i*3]=c*Math.sin(b);u[i*3+1]=Math.sin(a);u[i*3+2]=c*Math.cos(b)}
  g.push({u,n})
 }
 return g
}
function prepareGlobe(data){
 const world=[],cn=[],jd=[],provByCode=new Map(),byCode=new Map()
 for(const [code,polys] of data.world){
  const ps=prepPolys(polys)
  if(!ps.length)continue
  const p=code&&data.places[code]
  const f={k:'w',code:code||'',zh:p?p[0]:'',en:p?p[1]:'',lat:p?p[2]:0,lng:p?p[3]:0,c:p?unit(p[2],p[3]):null,polys:ps,b:featBounds(ps)}
  world.push(f)
  if(code&&p&&!byCode.has(code))byCode.set(code,f)
 }
 for(const [code,zh,full,enName,lat,lng,polys] of data.cn){
  const ps=prepPolys(polys)
  if(!ps.length)continue
  const f={k:'p',code,zh,full,en:enName,lat,lng,c:unit(lat,lng),polys:ps,b:featBounds(ps)}
  cn.push(f);provByCode.set(code,f)
 }
 for(const r of data.jd){
  const n=r.length/2
  if(n<2)continue
  const u=new Float32Array(n*3)
  for(let i=0;i<n;i++){const a=r[i*2+1]*RAD,b=r[i*2]*RAD,c=Math.cos(a);u[i*3]=c*Math.sin(b);u[i*3+1]=Math.sin(a);u[i*3+2]=c*Math.cos(b)}
  jd.push({u,n})
 }
 return {places:data.places,alias:data.alias,cnByCountry:data.cnByCountry,world,cn,jd,byCode,provByCode,grat:makeGraticule(),W:new Map(),C:new Map(),maxW:1}
}
function ensureGlobe(){
 if(G)return Promise.resolve(G)
 if(GP)return GP
 const urls=[GLOBE_CDN+GLOBE_FILE,'./assets/'+GLOBE_FILE,'./'+GLOBE_FILE]
 GP=(async()=>{
  let last
  for(const u of urls){
   try{
    const r=await fetch(u,{credentials:'omit'})
    if(!r.ok)throw new Error(r.status)
    const data=await r.json()
    G=prepareGlobe(data)
    return G
   }catch(e){last=e}
  }
  throw last||new Error('map')
 })().catch(e=>{GP=null;throw e})
 return GP
}
function toneColor(u){
 const a=[247,214,205],b=[238,125,104],c=[209,47,30]
 let r,g,bl
 if(u<.55){const k=u/.55;r=a[0]+(b[0]-a[0])*k;g=a[1]+(b[1]-a[1])*k;bl=a[2]+(b[2]-a[2])*k}
 else{const k=(u-.55)/.45;r=b[0]+(c[0]-b[0])*k;g=b[1]+(c[1]-b[1])*k;bl=b[2]+(c[2]-b[2])*k}
 return 'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(bl)+')'
}
function provLabel(f,tip){
 if(tip&&!/^中国/.test(f.zh))return f.full||f.zh
 return f.zh
}
function applyGlobeStats(data){
 if(!G)return
 const W=new Map(),C=new Map()
 const add=(map,id,base,r)=>{
  let e=map.get(id)
  if(!e){e={id,zh:base.zh,en:base.en,c:base.c||unit(base.lat,base.lng),clicks:0,visits:0,n:0};map.set(id,e)}
  // 旧版本地缓存只有独立 IP 数（n）：在慢网只显示缓存时退回按 n 着色，新接口数据始终带 clicks
  e.clicks+=(typeof r.clicks==='number'?r.clicks:(typeof r.visits==='number'?0:(+r.n||0)))
  e.visits+=(+r.visits||0);e.n+=(+r.n||0)
 }
 const P=G.places
 const placeBase=code=>{const p=P[code];return {zh:p[0],en:p[1],lat:p[2],lng:p[3]}}
 const provBase=code=>{
  const f=G.provByCode.get(code)
  if(!f)return {zh:t('中国其他地区','Other regions in China'),en:'Other regions in China',lat:35,lng:103}
  return {zh:f.zh,en:f.en,c:f.c,lat:f.lat,lng:f.lng}
 }
 for(const r of data.regions||[]){
  const code=String(r.country||'').toUpperCase(),reg=String(r.region||'').trim().toLowerCase()
  if(code==='CN'){
   add(W,'CN',placeBase('CN'),r)
   const pc=G.alias[reg]
   if(pc&&G.provByCode.has(pc))add(C,pc,provBase(pc),r)
   else add(C,'other',provBase('other'),r)
  }else if(G.cnByCountry[code]){
   add(W,'CN',placeBase('CN'),r)
   const pc=G.cnByCountry[code]
   add(C,pc,provBase(pc),r)
  }else if(P[code]){
   add(W,code,placeBase(code),r)
  }
 }
 const all=[...W.values(),...C.values()]
 let maxW=1
 for(const e of all)if(e.clicks>maxW)maxW=e.clicks
 for(const e of all){
  e.weight=e.clicks
  e.color=toneColor(Math.pow(e.weight/maxW,.52))
 }
 G.W=W;G.C=C;G.maxW=maxW
 globeAlt()
 gDirty=true
}
function globeAlt(){
 const node=v('.globeAlt')
 if(!node)return
 if(!G){txt(node,'');return}
 const ws=[...G.W.values()].filter(e=>e.clicks>0).sort((a,b)=>b.clicks-a.clicks)
 const cs=[...G.C.values()].filter(e=>e.clicks>0).sort((a,b)=>b.clicks-a.clicks)
 const label=(e,lang)=>lang?e.en:e.zh
 if(en()){
  let s='World map: '+ws.length+' countries and regions with visits. '+ws.slice(0,4).map(e=>label(e,1)+' '+num(e.clicks)+' clicks').join(', ')+'.'
  if(cs.length)s+=' China by province: '+cs.slice(0,6).map(e=>label(e,1)+' '+num(e.clicks)+' clicks').join(', ')+'.'
  txt(node,s)
 }else{
  let s='世界地图：共 '+ws.length+' 个国家和地区有访问。'+ws.slice(0,4).map(e=>label(e,0)+' '+num(e.clicks)+' 次点击').join('、')+'。'
  if(cs.length)s+='中国按省份：'+cs.slice(0,6).map(e=>label(e,0)+' '+num(e.clicks)+' 次点击').join('、')+'。'
  txt(node,s)
 }
}
function updateGlobeTexts(){
 gDirty=true
 globeAlt()
 for(const b of tabsEl.children){
  const cn=b.dataset.view==='cn'
  txt(b,cn?t('中国省份','China'):t('全球','World'))
  b.setAttribute('aria-selected',String(cn===(gMode==='cn')))
 }
 txt(v('.gLess'),t('少','Less'))
 txt(v('.gMore'),t('多','More'))
 txt(v('.globeHint'),gMode==='cn'
  ?t('拖动旋转 · 点击「全球」返回世界地图','Drag to rotate · Choose World to go back')
  :t('拖动旋转 · 点击中国查看各省 · 悬停查看点击次数','Drag to rotate · Click China for provinces · Hover for clicks'))
 gCanvas.setAttribute('aria-label',gMode==='cn'
  ?t('中国地图：按点击次数着色的省级行政区','China map: provinces shaded by clicks')
  :t('世界地图：按点击次数着色的国家和地区','World map: countries and regions shaded by clicks'))
}
function sizeGlobe(){
 const r=gCanvas.getBoundingClientRect()
 const w=Math.round(r.width),h=Math.round(r.height)
 if(w<20||h<20)return
 const d=Math.min(window.devicePixelRatio||1,2)
 if(w===cw&&h===ch&&d===gDpr&&gCanvas.width)return
 cw=w;ch=h;gDpr=d;gCanvas.width=Math.round(w*d);gCanvas.height=Math.round(h*d)
 gDirty=true
}
function basis(lon,lat){
 const sl=Math.sin(lon*RAD),cl=Math.cos(lon*RAD),sp=Math.sin(lat*RAD),cp=Math.cos(lat*RAD)
 return {rx:cl,ry:0,rz:-sl,ux:-sp*sl,uy:cp,uz:-sp*cl,fx:cp*sl,fy:sp,fz:cp*cl}
}
function pathRing(ring){
 const u=ring.u,n=ring.n,B=PJ.B,cx=PJ.cx,cy=PJ.cy,R=PJ.R
 let front=0,back=0
 for(let i=0;i<n;i++){
  const d=u[i*3]*B.fx+u[i*3+1]*B.fy+u[i*3+2]*B.fz
  if(d>=0)front++;else back++
 }
 if(!front)return false
 if(!back){
  for(let i=0;i<n;i++){
   const x=u[i*3]*B.rx+u[i*3+1]*B.ry+u[i*3+2]*B.rz,y=u[i*3]*B.ux+u[i*3+1]*B.uy+u[i*3+2]*B.uz
   if(i)gCtx.lineTo(cx+R*x,cy-R*y);else gCtx.moveTo(cx+R*x,cy-R*y)
  }
  gCtx.closePath();return true
 }
 let m=0,px=u[(n-1)*3],py=u[(n-1)*3+1],pz=u[(n-1)*3+2]
 let pd=px*B.fx+py*B.fy+pz*B.fz
 for(let i=0;i<n;i++){
  const qx=u[i*3],qy=u[i*3+1],qz=u[i*3+2],qd=qx*B.fx+qy*B.fy+qz*B.fz
  if((qd>=0)!==(pd>=0)){
   const k=pd/(pd-qd)
   let ix=px+k*(qx-px),iy=py+k*(qy-py),iz=pz+k*(qz-pz)
   const L=Math.hypot(ix,iy,iz)||1
   CLIP[m++]=ix/L;CLIP[m++]=iy/L;CLIP[m++]=iz/L
  }
  if(qd>=0){CLIP[m++]=qx;CLIP[m++]=qy;CLIP[m++]=qz}
  px=qx;py=qy;pz=qz;pd=qd
 }
 const cnt=m/3
 if(cnt<3)return false
 for(let i=0;i<cnt;i++){
  const x=CLIP[i*3]*B.rx+CLIP[i*3+1]*B.ry+CLIP[i*3+2]*B.rz,y=CLIP[i*3]*B.ux+CLIP[i*3+1]*B.uy+CLIP[i*3+2]*B.uz
  if(i)gCtx.lineTo(cx+R*x,cy-R*y);else gCtx.moveTo(cx+R*x,cy-R*y)
 }
 gCtx.closePath();return true
}
function polysPath(polys){
 let any=false
 for(const poly of polys)for(const ring of poly)if(pathRing(ring))any=true
 return any
}
function drawFeature(f,fill,edge,lw){
 for(const poly of f.polys){
  gCtx.beginPath()
  let any=false
  for(const ring of poly)if(pathRing(ring))any=true
  if(!any)continue
  gCtx.fillStyle=fill;gCtx.fill('evenodd')
  if(edge){gCtx.strokeStyle=edge;gCtx.lineWidth=lw;gCtx.stroke()}
 }
}
function rrect(x,y,w,h,r){
 gCtx.beginPath()
 gCtx.moveTo(x+r,y)
 gCtx.arcTo(x+w,y,x+w,y+h,r)
 gCtx.arcTo(x+w,y+h,x,y+h,r)
 gCtx.arcTo(x,y+h,x,y,r)
 gCtx.arcTo(x,y,x+w,y,r)
 gCtx.closePath()
}
function drawMarks(){
 const B=PJ.B,cx=PJ.cx,cy=PJ.cy,R=PJ.R
 const cnView=gView.zoom>1.45
 const list=[]
 const push=e=>{
  if(!e||!e.c||!e.weight)return
  const d=e.c[0]*B.fx+e.c[1]*B.fy+e.c[2]*B.fz
  if(d<.08)return
  list.push({e,x:cx+R*(e.c[0]*B.rx+e.c[1]*B.ry+e.c[2]*B.rz),y:cy-R*(e.c[0]*B.ux+e.c[1]*B.uy+e.c[2]*B.uz)})
 }
 if(cnView){
  for(const p of G.cn){const e=G.C.get(p.code);if(e)push(e)}
 }else{
  for(const e of G.W.values())push(e)
 }
 for(const o of list){
  const r=2.7+4.3*Math.pow(Math.min(1,o.e.weight/G.maxW),.5)
  gCtx.beginPath();gCtx.arc(o.x,o.y,r,0,Math.PI*2)
  gCtx.fillStyle='rgba(214,52,32,.95)';gCtx.fill()
  gCtx.lineWidth=1.4;gCtx.strokeStyle='rgba(255,255,255,.95)';gCtx.stroke()
 }
 const boxes=[]
 const fits=(x,y,w,h)=>{
  const x0=x-w/2,y0=y-h/2,x1=x+w/2,y1=y+h/2
  if(x0<5||y0<5||x1>cw-5||y1>ch-5)return false
  for(const b of boxes)if(x0<b[2]&&x1>b[0]&&y0<b[3]&&y1>b[1])return false
  boxes.push([x0-2,y0-2,x1+2,y1+2]);return true
 }
 const lang=en()
 list.sort((a,b)=>b.e.weight-a.e.weight)
 gCtx.textBaseline='middle';gCtx.textAlign='left'
 gCtx.font='600 11px '+GLOBE_PH
 for(const o of list){
  const name=lang?o.e.en:o.e.zh,count=num(o.e.clicks)
  const w1=gCtx.measureText(name).width,w2=gCtx.measureText(count).width
  const pw=10+w1+4+w2+10,ph=19
  for(const pos of [[8+pw/2,-11],[8+pw/2,4],[-8-pw/2,-11],[0,15+ph/2]]){
   const x=o.x+pos[0],y=o.y+pos[1]
   if(!fits(x,y,pw,ph))continue
   rrect(x-pw/2,y-ph/2,pw,ph,9.5)
   gCtx.fillStyle='rgba(255,255,255,.95)';gCtx.fill()
   gCtx.lineWidth=1;gCtx.strokeStyle='#f0d3cb';gCtx.stroke()
   gCtx.fillStyle='#4c403c';gCtx.fillText(name,x-pw/2+10,y+.5)
   gCtx.fillStyle='#c3321f';gCtx.fillText(count,x-pw/2+10+w1+4,y+.5)
   break
  }
 }
 if(cnView){
  gCtx.font='500 9.5px '+GLOBE_PH
  const provs=[...G.cn].sort((a,b)=>((b.b.x1-b.b.x0)*(b.b.y1-b.b.y0))-((a.b.x1-a.b.x0)*(a.b.y1-a.b.y0)))
  for(const p of provs){
   const e=G.C.get(p.code)
   if(e&&e.weight)continue
   const d=p.c[0]*B.fx+p.c[1]*B.fy+p.c[2]*B.fz
   if(d<.1)continue
   const name=lang?p.en:p.zh
   const x=cx+R*(p.c[0]*B.rx+p.c[1]*B.ry+p.c[2]*B.rz),y=cy-R*(p.c[0]*B.ux+p.c[1]*B.uy+p.c[2]*B.uz)
   const w=gCtx.measureText(name).width+4
   if(!fits(x,y,w,12))continue
   gCtx.textAlign='center'
   gCtx.lineWidth=2.5;gCtx.strokeStyle='rgba(255,255,255,.86)';gCtx.strokeText(name,x,y)
   gCtx.fillStyle='#69757f';gCtx.fillText(name,x,y)
   gCtx.textAlign='left'
  }
 }
}
function drawGlobe(){
 if(!gCtx||!cw||!ch)return
 const B=basis(gView.lon,gView.lat)
 const cx=cw/2,cy=ch/2,R=Math.min(cw,ch)*.455*gView.zoom
 gCtx.setTransform(gDpr,0,0,gDpr,0,0)
 gCtx.clearRect(0,0,cw,ch)
 if(gView.zoom<=1.02){
  const rr=Math.min(cw,ch)*.455,gr=gCtx.createRadialGradient(cw*.36,ch*.3,4,cx,cy,rr*1.12)
  gr.addColorStop(0,'#fbfdff');gr.addColorStop(1,'#dce8f5')
  gCtx.beginPath();gCtx.arc(cx,cy,rr,0,Math.PI*2);gCtx.fillStyle=gr;gCtx.fill()
  gCtx.lineWidth=1;gCtx.strokeStyle='#c8d8e8';gCtx.stroke()
 }else{
  const gr=gCtx.createRadialGradient(cw*.5,ch*.32,8,cx,cy,Math.max(cw,ch)*.8)
  gr.addColorStop(0,'#fbfdff');gr.addColorStop(1,'#dce8f5')
  gCtx.fillStyle=gr;gCtx.fillRect(0,0,cw,ch)
 }
 if(!G)return
 PJ={B,cx,cy,R}
 if(gView.zoom<1.4){
  gCtx.beginPath()
  for(const r of G.grat)pathRing(r)
  gCtx.lineWidth=.8;gCtx.strokeStyle='rgba(255,255,255,.72)';gCtx.stroke()
 }
 // land base
 gCtx.beginPath()
 for(const f of G.world)polysPath(f.polys)
 gCtx.fillStyle='#e2e8ef';gCtx.fill('evenodd')
 gCtx.lineWidth=.9;gCtx.strokeStyle='#fff';gCtx.stroke()
 // countries with visits
 for(const [code,e] of G.W){
  if(code==='CN'||!e.weight)continue
  const f=G.byCode.get(code)
  if(f)drawFeature(f,e.color,'#fff',.9)
 }
 // China base + provinces with visits
 gCtx.beginPath()
 for(const f of G.cn)polysPath(f.polys)
 gCtx.fillStyle='#e2e8ef';gCtx.fill('evenodd')
 gCtx.lineWidth=.9;gCtx.strokeStyle='#fff';gCtx.stroke()
 for(const f of G.cn){
  const e=G.C.get(f.code)
  if(e&&e.weight)drawFeature(f,e.color,'#fff',gView.zoom>1.45?1.1:.9)
 }
 if(gView.zoom>1.3){
  gCtx.beginPath()
  for(const r of G.jd)pathRing(r)
  gCtx.lineWidth=1.1;gCtx.strokeStyle='#aebfd2';gCtx.stroke()
 }
 if(gHover){
  for(const poly of gHover.polys){
   gCtx.beginPath()
   let any=false
   for(const ring of poly)if(pathRing(ring))any=true
   if(!any)continue
   gCtx.fillStyle='rgba(255,255,255,.16)';gCtx.fill('evenodd')
   gCtx.lineWidth=1.7;gCtx.strokeStyle='#a5281a';gCtx.stroke()
  }
 }
 drawMarks()
}
function ringHas(ring,lon,lat){
 const a=ring.ll,n=ring.n
 let inside=false
 for(let i=0,j=n-1;i<n;j=i++){
  const xi=a[i*2],yi=a[i*2+1],xj=a[j*2],yj=a[j*2+1]
  if((yi>lat)!==(yj>lat)&&lon<(xj-xi)*(lat-yi)/(yj-yi)+xi)inside=!inside
 }
 return inside
}
function featHas(f,lon,lat){
 const b=f.b
 if(lon<b.x0||lon>b.x1||lat<b.y0||lat>b.y1)return false
 for(const poly of f.polys){
  if(!ringHas(poly[0],lon,lat))continue
  let hole=false
  for(let i=1;i<poly.length;i++)if(ringHas(poly[i],lon,lat)){hole=true;break}
  if(!hole)return true
 }
 return false
}
function hitExact(x,y){
 if(!G||!PJ)return null
 const nx=(x-PJ.cx)/PJ.R,ny=-(y-PJ.cy)/PJ.R,r2=nx*nx+ny*ny
 if(r2>1)return null
 const nz=Math.sqrt(1-r2),B=PJ.B
 const ex=nx*B.rx+ny*B.ux+nz*B.fx,ey=nx*B.ry+ny*B.uy+nz*B.fy,ez=nx*B.rz+ny*B.uz+nz*B.fz
 const lat=Math.asin(Math.max(-1,Math.min(1,ey)))/RAD,lon=Math.atan2(ex,ez)/RAD
 for(const f of G.cn)if(featHas(f,lon,lat))return f
 for(const f of G.world)if(f.code&&featHas(f,lon,lat))return f
 return null
}
function hitAt(x,y){
 // 省界各自简化后可能在交界处留出亚像素缝隙：原点未命中时取邻近 2px 再试
 let hit=hitExact(x,y)
 if(hit)return hit
 for(const d of [[2.2,0],[-2.2,0],[0,2.2],[0,-2.2],[1.6,1.6],[-1.6,1.6],[1.6,-1.6],[-1.6,-1.6]]){
  hit=hitExact(x+d[0],y+d[1])
  if(hit)return hit
 }
 return null
}
function entityOf(f){
 if(!G||!f)return null
 if(f.k==='p')return G.C.get(f.code)||null
 return G.W.get(f.code)||null
}
function hideTip(){
 clearTimeout(gTipTimer);gSticky=0
 if(!gTip.hidden){gTip.hidden=true;gDirty=true}
}
function showTip(f,x,y,sticky){
 if(!f||!G){hideTip();return}
 const e=entityOf(f),lang=en()
 let name
 if(f.k==='p')name=lang?f.en:provLabel(f,true)
 else name=lang?(f.en||localeName(f.code)):(f.zh||localeName(f.code))
 const head=el('b',name),sub=el('small')
 if(e&&(e.clicks||e.n))sub.textContent=num(e.clicks)+t(' 次点击 · ',' clicks · ')+num(e.visits)+t(' 次访问 · ',' visits · ')+num(e.n)+t(' 个独立 IP',' unique IPs')
 else sub.textContent=t('暂时没有访问记录','No visits yet')
 gTip.replaceChildren(head,sub)
 gTip.hidden=false
 const tw=gTip.offsetWidth,th=gTip.offsetHeight
 const px=Math.max(tw/2+6,Math.min(cw-tw/2-6,x)),py=Math.max(th+12,Math.min(ch-6,y))
 gTip.style.left=px+'px';gTip.style.top=py+'px'
 clearTimeout(gTipTimer)
 gSticky=sticky?performance.now()+4200:0
 if(sticky)gTipTimer=setTimeout(()=>{gSticky=0;gTip.hidden=true;gDirty=true},4200)
 gDirty=true
}
function hoverAt(x,y,e){
 const f=hitAt(x,y)
 if(f!==gHover){gHover=f;gDirty=true}
 if(!f){hideTip();return}
 showTip(f,x,y,false)
}
function resetGlobeView(){
 gAnim=null;gMode='world';gView={lon:100,lat:28,zoom:1};gHover=null;gDrag=null
 hideTip();updateGlobeTexts();gDirty=true
}
function setMode(mode){
 if(mode==='cn'&&gMode==='cn')return
 if(mode==='world'&&gMode==='world'&&!gAnim&&Math.abs(gView.zoom-1)<.01)return
 gMode=mode
 const from={lon:gView.lon,lat:gView.lat,zoom:gView.zoom}
 let to
 if(mode==='cn'){
  const lon=104.5+Math.round((gView.lon-104.5)/360)*360
  to={lon,lat:35.5,zoom:1.98}
 }else to={lon:gView.lon,lat:28,zoom:1}
 gAnim={from,to,t0:performance.now(),dur:gReduced?1:680,mode}
 hideTip();gHover=null;updateGlobeTexts();gDirty=true
}
function updateView(ts,dt){
 if(gAnim){
  const k=Math.min(1,(ts-gAnim.t0)/gAnim.dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2
  gView.lon=gAnim.from.lon+(gAnim.to.lon-gAnim.from.lon)*e
  gView.lat=gAnim.from.lat+(gAnim.to.lat-gAnim.from.lat)*e
  gView.zoom=gAnim.from.zoom+(gAnim.to.zoom-gAnim.from.zoom)*e
  if(k>=1){gView.lon=((gAnim.to.lon+180)%360+360)%360-180;gAnim=null;gDirty=true}
  return
 }
 if(gMode==='world'&&gView.zoom<=1.001&&!gDrag&&!gHover&&!gReduced&&gTip.hidden){
  gView.lon+=dt*.0042
  if(gView.lon>180)gView.lon-=360
  gDirty=true
 }
}
function loop(ts){
 gRaf=0
 if(!panel.open||stats.hidden||document.hidden)return
 const dt=gLast?Math.min(60,ts-gLast):16;gLast=ts
 updateView(ts,dt)
 if(gDirty){gDirty=false;drawGlobe()}
 gRaf=requestAnimationFrame(loop)
}
function startGlobe(){
 if(!gRaf){gLast=0;gRaf=requestAnimationFrame(loop)}
}
function stopGlobe(){
 if(gRaf){cancelAnimationFrame(gRaf);gRaf=0}
 gLast=0;gDrag=null;gWrap.classList.remove('drag');hideTip()
}
function setPointerTip(x,y,sticky){
 if(!G)return
 const f=hitAt(x,y)
 showTip(f,x,y,sticky)
}
gWrap.addEventListener('pointerdown',e=>{
 if(e.button&&e.button!==0)return
 gAnim=null
 gDrag={id:e.pointerId,x:e.clientX,y:e.clientY,lon:gView.lon,lat:gView.lat,moved:0,t:performance.now()}
 try{gWrap.setPointerCapture(e.pointerId)}catch{}
})
gWrap.addEventListener('pointermove',e=>{
 if(gDrag&&gDrag.id===e.pointerId){
  const dx=e.clientX-gDrag.x,dy=e.clientY-gDrag.y
  gDrag.moved=Math.max(gDrag.moved,Math.abs(dx)+Math.abs(dy))
  if(gDrag.moved>5){
   gWrap.classList.add('drag');gHover=null;hideTip()
   const degPerPx=126/(Math.min(cw,ch)*.455*gView.zoom)
   gView.lon=gDrag.lon-dx*degPerPx
   gView.lat=Math.max(-78,Math.min(82,gDrag.lat+dy*degPerPx))
   gDirty=true
  }
  return
 }
 if(e.pointerType==='mouse'&&e.buttons===0){
  const r=gCanvas.getBoundingClientRect()
  hoverAt(e.clientX-r.left,e.clientY-r.top,e)
 }
},{passive:true})
gWrap.addEventListener('pointerup',e=>{
 if(!gDrag||gDrag.id!==e.pointerId)return
 const d=gDrag;gDrag=null;gWrap.classList.remove('drag')
 gView.lon=((gView.lon+180)%360+360)%360-180
 if(d.moved<=6&&performance.now()-d.t<600){
  const r=gCanvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
  const hit=hitAt(x,y)
  if(gMode==='world'&&gView.zoom<1.4&&hit&&(hit.k==='p'||hit.code==='CN')){setMode('cn');return}
  if(hit)showTip(hit,x,y,true)
  else hideTip()
 }
 gDirty=true
})
gWrap.addEventListener('pointercancel',()=>{gDrag=null;gWrap.classList.remove('drag')})
gWrap.addEventListener('pointerleave',()=>{if(!gDrag&&performance.now()>gSticky){gHover=null;hideTip();gDirty=true}})
gCanvas.addEventListener('keydown',e=>{
 const k=e.key
 if(k!=='ArrowLeft'&&k!=='ArrowRight'&&k!=='ArrowUp'&&k!=='ArrowDown')return
 e.preventDefault();gAnim=null;hideTip()
 const step=gView.zoom>1.4?1.5:6
 if(k==='ArrowLeft')gView.lon-=step
 if(k==='ArrowRight')gView.lon+=step
 if(k==='ArrowUp')gView.lat=Math.min(82,gView.lat+step)
 if(k==='ArrowDown')gView.lat=Math.max(-78,gView.lat-step)
 gDirty=true
})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&panel.open&&active===stats)startGlobe()})
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>sizeGlobe()).observe(gWrap)
function drawStats(data){
 v('.metrics').replaceChildren()
 const summary=data.summary
 for(const [key,label] of [['visitors',t('独立 IP','Unique IPs')],['visits',t('页面访问','Page views')],['clicks',t('点击','Clicks')]]){
  const box=el('div',undefined,'metric');box.append(el('b',num(summary[key])),label);v('.metrics').append(box)
 }
 txt(v('.definition'),t('每个公网 IP 只算一次。每次打开或重新进入首页、互动页各算一次页面访问。同一网络可能有多人共用。','Each public IP counts once. Opening or revisiting a page adds a view. Several people may share one IP.'))
 GMstats=data
 reportShown=true
 updateGlobeTexts()
 if(G){
  applyGlobeStats(data)
  gWait.hidden=true
  requestAnimationFrame(()=>{sizeGlobe();gDirty=true;if(panel.open&&active===stats)startGlobe()})
 }else if(!gLoading){
  gLoading=true
  gWait.hidden=false
  txt(gWait,t('正在载入地图…','Loading map…'))
  ensureGlobe().then(()=>{
   gLoading=false
   gWait.hidden=true
   if(GMstats)applyGlobeStats(GMstats)
   sizeGlobe()
   if(panel.open&&active===stats)startGlobe()
  }).catch(()=>{
   gLoading=false
   txt(gWait,t('地图暂时无法载入，地区数字见上方汇总。','Map is unavailable right now. Totals are shown above.'))
  })
 }
 txt(v('.privacy'),t('只公开汇总数字，不公开完整 IP。地区由网络服务商估算。点击只统计次数，不记录点了什么或输入内容。','Only totals are shown. Full addresses are hidden. Regions are approximate. Clicks are counted without recording targets or what you type.'))
 v('.report').hidden=false
}
async function loadStats(){
 const ticket=++revision
 let cached=null
 try{const c=JSON.parse(localStorage.getItem('partwise.stats.cache'));if(c&&c.data&&c.data.summary)cached=c.data}catch{}
 if(cached){drawStats(cached);status(stats,t('正在刷新…','Refreshing…'))}
 else status(stats,loading(t))
 try{
  const data=await api.stats()
  if(ticket!==revision)return
  drawStats(data);status(stats)
 }catch(e){
  if(ticket!==revision)return
  if(cached){status(stats,t('网络较慢，显示上次数据。','Slow connection — showing saved data.'))}
  else fail(stats,e)
 }
}
function drawIdeas(focusId){
 const list=q('.ranking');list.replaceChildren()
 if(!rows.length)list.append(el('div',search?t('还没有相同主题。点击「提交」发起提议。','No match yet. Submit your idea to start the vote.'):t('还没有人提议。来写下你最想看的第一个主题吧。','No ideas yet. Be the first to suggest a topic.'),'empty'))
 for(const [index,item] of rows.entries()){
  const row=el('div',undefined,'idea row')
  const title=el('div',undefined,'title')
  title.dir='auto'
  title.append(el('span',item.title))
  const answer=en()?(item.reply_en||item.reply):item.reply;if(answer){const reply=el('div',undefined,'reply');reply.append(el('b',t('管理员回复：','Admin reply: ')),answer);title.append(reply)}
  const button=el('button',undefined,'vote')
  const chosen=!!item.voted
  button.setAttribute('aria-pressed',String(chosen))
  button.disabled=chosen
  const voted=t('已支持','Voted')
  setLabel(button,(chosen?voted:t('支持 +1','Vote +1'))+' · '+item.title+' · '+num(item.score))
  button.append(el('span',chosen?voted:'+1'),el('b',num(item.score)))
  if(!chosen)button.onclick=async event=>{
   if(submit.disabled||button.disabled||item.voted)return
   // Ranking can move another idea under the pointer between taps.
   const now=performance.now(),x=event.clientX,y=event.clientY
   if(event.detail&&lastVote&&now-lastVote.at<1600&&Math.hypot(x-lastVote.x,y-lastVote.y)<24){
    lastVote.at=now
    return
   }
   const ticket=++revision
   submit.disabled=true;button.disabled=true;input.readOnly=true;clearTimeout(searchTimer)
   status(ideas,t('正在保存…','Saving…'))
   try{
    const data=await api.request('vote',{id:item.id,on:true})
    if(event.detail)lastVote={x,y,at:performance.now()}
    channel?.postMessage('refresh')
    if(ticket!==revision)return
    item.score=data.score;item.voted=true
    rows.sort((a,b)=>b.score-a.score||b.id-a.id)
    drawIdeas(item.id)
    status(ideas,data.recorded===false?t('该 IP 已支持这个主题，未重复计票。','This IP already voted. The total is unchanged.'):t('已支持，计入 1 票。','Your vote has been counted.'))
   }catch(e){if(ticket===revision)fail(ideas,e)}
   finally{button.disabled=!!item.voted;submit.disabled=false;input.readOnly=false}
  }
  row.append(el('span',String(index+1).padStart(2,'0'),'rank'),title,button)
  list.append(row)
  if(item.id===focusId){row.tabIndex=-1;row.focus({preventScroll:true})}
 }
}
async function loadIdeas(more=false,notice=''){
 const ticket=++revision
 if(!more&&!search&&!rows.length){
  try{const c=JSON.parse(localStorage.getItem('partwise.ideas.cache'));if(c&&c.items&&c.items.length){rows=c.items.slice();q('.more').hidden=!c.more;drawIdeas();notice=notice||t('正在刷新…','Refreshing…')}}catch{}
 }
 status(ideas,notice||loading(t));q('.more').disabled=true
 txt(q('.listHead h3'),search?t('相似提议','Matching ideas'):t('大家最想看','Most requested'))
 try{
  const data=await api.request('ideas?offset='+(more?rows.length:0)+'&q='+encodeURIComponent(search))
  if(ticket!==revision)return
  if(!more)rows=[]
  rows=rows.concat(data.items.filter(item=>!rows.some(other=>item.id===other.id)))
  q('.more').hidden=!data.more
  if(!more&&!search){try{localStorage.setItem('partwise.ideas.cache',JSON.stringify({at:Date.now(),items:rows,more:!!data.more}))}catch{}}
  drawIdeas()
  status(ideas,notice)
 }catch(e){if(ticket===revision)fail(ideas,e)}
 finally{q('.more').disabled=false}
}
q('form').onsubmit=async e=>{
 e.preventDefault()
 const title=input.value.trim()
 if(!title||submit.disabled)return input.focus()
 const ticket=++revision
 clearTimeout(searchTimer);submit.disabled=true;input.readOnly=true
 status(ideas,t('正在保存…','Saving…'))
 try{
  const data=await api.request('ideas',{title})
  if(data.result!=='already')channel?.postMessage('refresh')
  if(ticket!==revision)return
  input.value='';search=''
  const msg={new:t('已公开提议，计入你的第 1 票。','Suggestion published with your vote.'),matched:t('已合并到相同提议，并为它 +1。','Matched an existing suggestion and added your vote.'),already:t('这个 IP 已支持该提议，未重复计票。','This IP has already voted for that idea.')}[data.result]
  await loadIdeas(false,msg)
 }catch(e){if(ticket===revision)fail(ideas,e)}
 finally{submit.disabled=false;input.readOnly=false}
}
input.oninput=()=>{
 clearTimeout(searchTimer)
 search=input.value.trim()
 searchTimer=setTimeout(()=>loadIdeas(),350)
}
q('.more').onclick=()=>loadIdeas(true)
function show(node){
 active=node
 ideas.hidden=node!==ideas;stats.hidden=node!==stats
 txt($('#panelName'),node===stats?t('访问统计','Visit statistics'):t('下一期想看什么？','What should we build next?'))
 if(node===ideas){
  stopGlobe()
  txt(q('.intro'),t('写下你想看的 3D 互动，或给喜欢的提议点 +1。同一公网 IP 对每个主题只能投一票，投票后不能撤回。','Suggest a 3D model or vote +1. Each public IP gets one vote per topic. Votes are final.'))
  input.placeholder=t('例如，肺泡如何交换氧气？','How do lungs exchange oxygen?')
  input.setAttribute('aria-label',t('想看的互动主题','Suggested topic'))
  txt(submit,t('提交','Submit'))
  txt(q('.small'),t('提议会公开显示，限 80 字。请勿填写联系方式。','Public suggestions, up to 80 characters. Leave out contact details.'))
  txt(q('.listHead span'),t('按票数排序','By votes'));txt(q('.more'),t('显示更多','Show more'))
  q('.ranking').replaceChildren();q('.more').hidden=true
  search=input.value.trim()
  loadIdeas()
 }else{
  v('.report').hidden=true
  reportShown=false
  resetGlobeView()
  loadStats()
  startGlobe()
 }
 panel.showModal()
 panel.scrollTop=0
}
openIdeas.onclick=()=>show(ideas)
openStats.onclick=()=>show(stats)
reload.onclick=()=>active===ideas?loadIdeas():loadStats()
closeBtn.onclick=()=>panel.close()
panel.addEventListener('close',()=>{revision++;clearTimeout(searchTimer);reportShown=false;stopGlobe()})
panel.onclick=e=>{
 if(e.target!==panel)return
 const r=panel.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
}
})()
</script>

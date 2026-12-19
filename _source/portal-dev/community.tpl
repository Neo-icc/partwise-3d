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
#community .region{margin:13px 0;font-size:13px}
#community .region small{font-size:12px;color:#626974}
#community .track{height:5px;background:#eef0f3;border-radius:6px;margin-top:7px;overflow:hidden}
#community .track i{display:block;background:#e76452;border-radius:6px;height:100%}
#community table{width:100%;border-collapse:collapse;text-align:right;font-size:13px}
#community th{color:#6c737e;font-size:12px;font-weight:500}
#community td,#community th{border-bottom:1px solid #eef0f2;padding:9px 0}
#community tr>:first-child{text-align:left}
#community tr.mine{color:#b43223;font-weight:600}
#community code{font:12px ui-monospace,monospace}
@media(max-width:550px){
 #community{padding:0 17px 20px;border-radius:20px}
 #community input{font-size:16px;padding:0 9px}
 #community .publish{padding:0 12px}
 #community h2{font-size:19px}
 #community .idea{gap:7px;font-size:14px}
 #community .vote{padding:0 8px;min-width:68px}
 #contribute{padding-left:6px;padding-right:6px}
 #contribute button{font-size:11px;gap:4px}
 #openStats{max-width:100%;overflow-wrap:anywhere}
}
@media(max-width:370px){#contribute svg{display:none}#openStats{padding:0 1px}}
</style>
<div id="contribute" hidden>
 <button id="openIdeas" aria-haspopup="dialog">@@MessageCircle@@<span></span></button>
 <button id="openStats" aria-haspopup="dialog"><span></span><bdi></bdi></button>
</div>
<dialog id="community" aria-labelledby="panelName">
 <div class="head"><div class="title-group"><h2 id="panelName"></h2><small class="maker" data-en="Handcrafted by Stephen, husband to Michelle, father of Evelynn.">由 Stephen 校长手搓</small></div><button class="reload">@@RefreshCw@@</button><button class="close">@@X@@</button></div>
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
    <div class="row listHead"><h3 class="regionTitle"></h3><span class="regionHint"></span></div>
    <div class="regions"></div>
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
new MutationObserver(()=>{labels();if(panel.open&&active===ideas&&rows.length)drawIdeas()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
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
function drawStats(data){
 v('.metrics').replaceChildren()
 const summary=data.summary
 for(const [key,label] of [['visitors',t('独立 IP','Unique IPs')],['visits',t('页面访问','Page views')],['clicks',t('点击','Clicks')]]){
  const box=el('div',undefined,'metric');box.append(el('b',num(summary[key])),label);v('.metrics').append(box)
 }
 txt(v('.definition'),t('每个公网 IP 只算一次。每次打开或重新进入首页、互动页各算一次页面访问。同一网络可能有多人共用。','Each public IP counts once. Opening or revisiting a page adds a view. Several people may share one IP.'))
 txt(v('.regionTitle'),t('地区分布','Regions'));txt(v('.regionHint'),t('按独立 IP','By unique IP'))
 const regions=v('.regions');regions.replaceChildren()
 for(const group of data.regions){
  const row=el('div',undefined,'region'),line=el('div',undefined,'row'),track=el('div',undefined,'track'),fill=el('i')
  const percent=group.n*100/summary.visitors
  const name=[localeName(group.country),group.region].filter(Boolean).join(' · ')
  line.append(el('span',name),el('small',num(group.n)+'  ·  '+(percent<0.1?'<0.1':+percent.toFixed(1))+'%'))
  fill.style.width=Math.max(percent,.6)+'%';track.append(fill);row.append(line,track);regions.append(row)
 }
 if(!data.regions.length)regions.append(el('p',t('暂时没有访问记录。','No visits yet.'),'empty'))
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
  loadStats()
 }
 panel.showModal()
 panel.scrollTop=0
}
openIdeas.onclick=()=>show(ideas)
openStats.onclick=()=>show(stats)
reload.onclick=()=>active===ideas?loadIdeas():loadStats()
closeBtn.onclick=()=>panel.close()
panel.addEventListener('close',()=>{revision++;clearTimeout(searchTimer)})
panel.onclick=e=>{
 if(e.target!==panel)return
 const r=panel.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
}
})()
</script>

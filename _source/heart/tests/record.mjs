import {chromium} from 'playwright-core'
import {serve} from './serve.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const fps=20, dir=process.env.FRAMES_DIR||'/tmp/cardiac-film'
mkdirSync(dir,{recursive:true})
const {url,server}=await serve()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--hide-scrollbars']})
let seq=0,part=0
const start=Date.now()
try{
const page=await browser.newPage({viewport:{width:1440,height:900},locale:'zh-CN',reducedMotion:'reduce'})
const cdp=await page.context().newCDPSession(page)
page.on('pageerror',e=>console.log(String(e).slice(0,300)))
await page.goto(url)
await page.waitForSelector('#loading',{state:'hidden',timeout:20000})
await page.addStyleTag({content:`
  #bottom{bottom:12px}
  #tips{height:34px;font-size:20px;font-weight:540;color:#232229;margin-top:11px;gap:16px}
  #tips b{font-size:14px;font-weight:700;letter-spacing:.06em;color:#cd273c;padding-right:16px;border-right:1px solid #c4c1c5}
  #tooltip{display:none}
`})
// Render the real application's animation loop at a fixed time step.
// The instructional captions occupy the space of the shortcut hints.
await page.evaluate(()=>{
  let now=performance.now(),i=0
  const q=new Map()
  performance.now=()=>now
  window.requestAnimationFrame=f=>{q.set(++i,f);return i}
  window.cancelAnimationFrame=id=>q.delete(id)
  window.advance=dt=>{now+=dt;const a=[...q.values()];q.clear();for(const f of a)f(now)}
  window.act=(s,v)=>{
    const e=document.querySelector(s)
    if(v===undefined)e.click()
    else{e.value=v;e.dispatchEvent(new Event(s==='#speed'?'change':'input'))}
  }
})
const act=(s,v)=>page.evaluate(([s,v])=>act(s,v),[s,v])
const title=(n,t)=>{
 console.log('Time',seq/fps,'s',n,t,'wall time',Math.round((Date.now()-start)/1000))
 return page.evaluate(([n,t])=>{const b=document.createElement('b');b.textContent=n;document.getElementById('tips').replaceChildren(b,t)},[n,t])
}
async function tick(run){
 await page.evaluate(ms=>advance(ms),1000/fps)
 const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:96,optimizeForSpeed:true})
 const img=Buffer.from(shot.data,'base64')
 for(let k=0;k<run;k++)writeFileSync(dir+'/'+String(seq++).padStart(5,'0')+'.jpg',img)
}
async function animate(s,change){
 const n=Math.round(s*fps)
 for(let i=0;i<n;i++){
   if(change)await change(i/(n-1))
   await tick(1)
 }
}
const ease=t=>t*t*(3-2*t)
async function orbit(s,dx,dy){
 await page.mouse.move(783,439);await page.mouse.down()
 await animate(s,t=>page.mouse.move(783+dx*ease(t),439+dy*ease(t)))
 await page.mouse.up()
}
await title('01　整体','心脏每搏动一次，心房和心室依次收缩、舒张。')
await act('#replay')
await orbit(1.6,-75,14);await orbit(1.6,62,-21)
await act('#play')
await title('02　剖面','逐渐移去前壁。正面看，画面左侧是人体的右心。')
await animate(1.4,t=>act('#slice',Math.round(100*ease(t))))
await act('#pump');await act('#speed','0.1')
await title('03　充盈','三尖瓣和二尖瓣打开，血液从心房流入心室。')
await animate(4)
await title('03　射血','房室瓣先关闭。随后两组半月瓣打开，血液进入动脉。')
await animate(4)
await act('#valve')
await title('04　瓣膜','两段等容期，四组瓣膜同时关闭，心室容积保持不变。')
await animate(3.2)
await act('#clear');await act('#clock',140)
await title('05　多选透视','同时选中左心房、二尖瓣、左心室、主动脉瓣和主动脉。')
for(const id of [2,11,3,12,8]){
 await act(id===8?'.part[data-id="8"]':'.tag[data-id="'+id+'"]')
 await tick(9)
}
await act('#replay')
await title('05　多选透视','血液经过二尖瓣进入左心室，再经主动脉瓣流向全身。')
await orbit(3.2,-63,22)
await act('#clear');await act('#exchange')
await title('06　双循环','跟随带圈的示踪点。血液在肺部吸氧，在全身组织释放氧。')
await animate(5.15)
await act('#palette');await act('#replay')
await title('07　血液颜色','蓝色只用于教学。低氧血是暗红色，富氧血是鲜红色。')
await animate(5.15)
await act('#play')
await title('07　血液颜色','本模型为教学示意，循环路径与时间经过简化。')
await tick(42)
console.log('Captured',seq,'frames in',Math.round((Date.now()-start)/1000),'s.')
} finally {await browser.close();server.close()}
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',dir+'/%05d.jpg','-frames:v',String(seq),'-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',process.env.VIDEO_PATH||'Heart-Demo.mp4'],{stdio:'inherit'})

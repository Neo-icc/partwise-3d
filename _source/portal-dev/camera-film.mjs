// Capture the actual application at fixed 24 fps. The only overlay is the tap indicator.
// The PCM mix uses the published clips at the exact offsets scheduled by the player.
import {chromium} from 'playwright-core'
import {local} from './server.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const {server,url}=await local()
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl','--disable-dev-shm-usage']})
const fps=24,rate=24000
const lang=process.argv[2]||'zh',dir='/tmp/leica-frames-'+lang
mkdirSync(dir,{recursive:true})
const start=Date.now()
try{
 const p=await browser.newPage({locale:'zh-CN',viewport:{width:1440,height:900},deviceScaleFactor:1})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url+'camera.html'+(lang==='en'?'#en':''))
 await p.locator('#loading').waitFor({state:'hidden'})
 await p.evaluate(()=>document.fonts.ready)
 await p.addStyleTag({content:'*{transition:none!important} #tapRing {position:fixed;z-index:100;pointer-events:none; border:3px solid #ed492c;border-radius:50%;background:#fa482525;transform:translate(-50%,-50%);}'})
 await p.evaluate(async fps=>{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))
  const ring=document.createElement('div')
  ring.id='tapRing'
  document.body.append(ring)
  let time=0,request=0
  const queue=new Map(),epoch=performance.now()
  performance.now=()=>epoch+time*1000
  window.requestAnimationFrame=cb=>{queue.set(++request,cb);return request}
  window.cancelAnimationFrame=id=>queue.delete(id)
  const flush=()=>{const tasks=[...queue.values()];queue.clear();tasks.forEach(task=>task(performance.now()))}
  window.speech=[]
  Object.defineProperty(AudioContext.prototype,'currentTime',{get(){return time}})
  AudioBufferSourceNode.prototype.start=function(at,offset,duration){
   window.speech.push([at,offset,duration])
  }
  const by=id=>document.getElementById(id)
  const taps=[[27,'explain']]
  window.frameAt=async f=>{
   time=f/fps
   ring.hidden=true
   for(const [frame,id] of taps){
    if(f-frame>=-7&&f-frame<10){
     const b=by(id).getBoundingClientRect(),delta=(f-frame)
     const size=delta<0?18-delta*3:18+delta*4
     Object.assign(ring.style,{width:size+'px',height:size+'px',left:b.left+(id==='explain'?b.width/2:b.width-23)+'px',top:b.top+b.height/2+'px',opacity:delta<0?1+delta/8:1-delta/10})
     ring.hidden=false
    }
    if(f===frame){
     by(id).click()
     if(id==='explain'){
      while(by(id).dataset.state==='loading')await new Promise(r=>setTimeout(r,10))
      if(by(id).dataset.audio!=='recorded')throw Error('No audio track')
     }
    }
   }
   flush()
   return [by('explain').dataset.cue||'-',by('voice-caption').innerText]
  }
 },fps)
 const cdp=await p.context().newCDPSession(p)
 let end,prev,frames=0
 for(let f=0;f<fps*85;f++){
  const [cue,cap]=await p.evaluate(f=>window.frameAt(f),f)
  if(prev!==cue){
   console.log('cue',f,cue,cap,(Date.now()-start)/1000)
   if(cue==='-'&&f>48)end=f+20
   prev=cue
  }
  const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:96,optimizeForSpeed:true})
  writeFileSync(dir+'/'+String(f).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
  frames++
  if(f===end)break
 }
 const events=await p.evaluate(()=>window.speech)
 assert.equal(events.length,6)
 assert(end&&frames===end+1)
 assert.deepEqual(errors,[])
 const pcm=execFileSync('ffmpeg',['-v','error','-i','../partwise-3d/voice-camera-'+lang+'.mp3','-ar','24000','-ac','1','-f','s16le','pipe:1'],{maxBuffer:20*1024*1024})
 const mix=Buffer.alloc(2*rate*frames/fps)
 for(const [t,o,d] of events)pcm.copy(mix,2*Math.round(rate*t),2*Math.round(rate*o),2*Math.round(rate*(o+d)))
 writeFileSync(dir+'/voice.pcm',mix)
 writeFileSync(dir+'/schedule.json',JSON.stringify(events))
 execFileSync('ffmpeg',['-hide_banner','-v','error','-y','-framerate',String(fps),'-i',dir+'/%04d.jpg','-f','s16le','-ar','24000','-ac','1','-i',dir+'/voice.pcm','-frames:v',String(frames),'-c:v','libx264','-preset','fast','-threads','2','-crf','16','-vf','scale=in_range=jpeg:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','96k','-ar','48000','-movflags','+faststart','../Partwise-M6-'+lang.toUpperCase()+'.mp4'])
 console.log('PASS',lang,frames,frames/fps,events)
}finally{await browser.close();server.close()}

// Partwise · procedural Foley. No recordings or network requests. All event
// timing comes from the model; the audio clock only shapes the sound of a hit.
const TAU=2*Math.PI
// Partial frequencies (Hz), decay (s), transient noise, attack (s), pitch bend.
// Short attacks retain the small metallic differences between the two curtains.
const colours={
 chain:[[580,1440,2730,4670],.008,.58,.0006,.04],
 tooth:[[340,990,1720,3720],.006,.55,.0006,.04],
 lub:[[54,87,145,183],.045,.12,.013,.38],
 dub:[[68,114,184,238],.034,.11,.008,.23],
 fire:[[74,138,236,420],.047,.33,.003,.50],
 release:[[354,780,1730,2820],.014,.42,.001,.14],
 curtain:[[149,287,1050,2110],.034,.72,.001,.11],
 catch:[[184,457,1030,3340],.029,.53,.001,.09],
 return:[[240,505,879,2150],.021,.31,.001,.06],
 wind:[[380,943,1850,3500],.012,.52,.001,.08],
 focus:[[318,662,1040,1600],.015,.92,.006,.04],
 dial:[[524,1060,2308,4270],.012,.39,.001,.07]
}
export function makeMixer(ctx){
 const cache=new Map(), lanes=new Map(), voices=new Set()
 let bus=null, noise=null, volume=-1, decayTimer, finishTime=0
 function hitBuffer(id){
  if(cache.has(id))return cache.get(id)
  const [modes,tail,hiss,rise,bend]=colours[id]
  const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*tail*6),ctx.sampleRate)
  const pcm=b.getChannelData(0)
  let pink=0,peak=0
  const low=['lub','dub','fire'].includes(id)
  for(let i=0;i<pcm.length;i++){
   const t=i/ctx.sampleRate,u=t+(.012*bend)*(1-Math.exp(-t/.012))
   const env=(1-Math.exp(-t/rise))*Math.exp(-t/tail)
   const white=Math.random()*2-1
   pink+=(white-pink)*(low?.047:.34)
   const soft=(id==='focus'||low)
   const body=Math.sin(TAU*modes[0]*u)+.71*Math.sin(TAU*modes[1]*u+.36)+
     .47*Math.sin(TAU*modes[2]*u+.08)+.23*Math.sin(TAU*modes[3]*u+.76)
   pcm[i]=env*((1-hiss)*body+hiss*(soft?pink*3.5:white+.65*pink))
   peak=Math.max(peak,Math.abs(pcm[i]))
  }
  for(let i=0;i<pcm.length;i++)pcm[i]/=peak||1
  cache.set(id,b)
  return b
 }
 function track(node,target){
  node.connect(target)
  voices.add(node)
  node.onended=()=>{voices.delete(node);node.disconnect();target.disconnect()}
 }
 function frame(quiet,scale=1){
  if(!bus){
   bus=ctx.createGain()
   bus.gain.value=0
   bus.connect(ctx.destination)
  }
  // Leave headroom for voice. Never change the narration gain or its clock.
  const level=(quiet?.19:.78)*(scale||1)
  if(level!==volume){
   volume=level
   bus.gain.setTargetAtTime(level,ctx.currentTime,.006)
  }
  finishTime=performance.now()+420
  if(!decayTimer)decayTimer=setTimeout(expire,450)
 }
 // Safety fade if the renderer is discarded or stalls. This does not drive playback.
 function expire(){
  decayTimer=0
  const remaining=finishTime-performance.now()
  if(remaining>0)decayTimer=setTimeout(expire,remaining+20)
  else stop()
 }
 function hit(id,amp,rate=1,delay=0){
  if(!bus)return
  const src=ctx.createBufferSource(),g=ctx.createGain()
  src.buffer=hitBuffer(id)
  src.playbackRate.value=rate
  g.gain.value=amp
  track(src,g);g.connect(bus)
  src.start(ctx.currentTime+delay)
 }
 function layer(key,hz,amp,kind='sine'){
  let lane=lanes.get(key)
  if(!lane){
   if(amp<=0)return
   const g=ctx.createGain()
   let src,tone
   if(kind==='wind'){
    if(!noise){
     noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
     const data=noise.getChannelData(0)
     for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
    }
    src=ctx.createBufferSource();src.buffer=noise;src.loop=true
    tone=ctx.createBiquadFilter();tone.type='bandpass';tone.Q.value=.86
    track(src,tone);tone.connect(g)
   }else{
    src=ctx.createOscillator();src.type=kind
    track(src,g);tone=src
   }
   g.connect(bus);g.gain.value=0;tone.frequency.value=hz
   src.start()
   lane={pitch:tone.frequency,gain:g.gain,hz,amp:0}
   lanes.set(key,lane)
  }
  if(Math.abs(lane.hz-hz)>.01){
   lane.pitch.setTargetAtTime(hz,ctx.currentTime,.035)
   lane.hz=hz
  }
  if(Math.abs(lane.amp-amp)>.00001){
   lane.gain.setTargetAtTime(amp,ctx.currentTime,amp>0?.024:.006)
   lane.amp=amp
  }
 }
 function stop(){
  clearTimeout(decayTimer);decayTimer=0
  if(!bus)return
  const now=ctx.currentTime
  bus.gain.cancelScheduledValues(now)
  bus.gain.setTargetAtTime(0,now,.003)
  for(const node of voices)node.stop(now+.018)
  voices.clear();lanes.clear()
  const out=bus
  setTimeout(()=>out.disconnect(),45)
  bus=null;volume=-1
 }
 return {hit,layer,frame,stop}
}

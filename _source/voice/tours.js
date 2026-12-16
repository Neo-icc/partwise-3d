// The visual target, camera and optional time interval of each spoken cue.
// Intervals are crank degrees, heartbeat seconds or seconds on the bike clock.
const cue=(key,parts,view,range,mode)=>({key:String(key),ids:parts.split(' '),view,range,mode})
const bike={
 push:cue('push','pedals crank',[.29,.15]),
 pull:cue('pull','chain crank cassette',[.08,.08]),
 roll:cue('roll','rearWheel cassette',[.45,.19]),
 turn:cue('turn','bars fork',[.50,.34],null,'steer'),
 fork:cue('fork','fork frontWheel',[.77,.27],null,'steer'),
 front:cue('frontWheel','frontWheel fork',[.36,.21],null,'steer'),
 lever:cue('lever','bars',[.31,.25],[.7,1.02],'brake'),
 grip:cue('grip','frontBrake rearBrake frontWheel rearWheel',[.12,.14],[1.02,2.6],'brake'),
 slow:cue('slow','frontBrake rearBrake frontWheel rearWheel',[.33,.18],[2.6,4.85],'brake')
}
const h={
 right:cue('right','0 9 1 10 6',[-.21,.10],[0,.73]),
 lung:cue(14,'14 6 7',[0,0],[0,1.29],'loop'),
 left:cue('left','2 11 3 12 8',[.17,.08],[0,.73]),
 body:cue(15,'15 8 5',[0,0],[0,1.29],'loop'),
 loop:cue('loop','5 6 7 8 14 15',[0,0],[0,1.29],'loop'),
 fill:cue('fill','0 2 9 11 1 3',[.04,.12],[.004,.3]),
 topup:cue('topup','0 2 9 11 1 3',[-.1,.11],[.30,.4]),
 close:cue('close','9 11 10 12',[.12,.48],[.384,.45]),
 eject:cue('eject','1 3 10 12 6 8',[.07,.19],[.45,.73]),
 relax:cue('relax','10 12 9 11',[.1,.44],[.695,.80]),
 pair:cue('pair','1 3 6 8',[.05,.1],[0,.8])
}
const m={
 feed:cue('feed','supply inverter phases windings',[-.72,.49]),
 field:cue('windings','windings stator phases',[-.43,.27]),
 rotor:cue('magnet','rotor windings stator',[-.65,.23]),
 input:cue('input','input counter',[-1.54,.09]),
 second:cue('second','counter diff',[-1.16,.33]),
 ratio:cue('ratio','input counter diff output',[-1.51,.16]),
 coast:cue('coast','output diff counter input rotor',[-1.35,.24],null,2),
 generate:cue('generate','rotor stator windings',[-.6,.28],null,2),
 battery:cue('return','windings phases inverter supply',[-.81,.53],null,2)
}
const t={
 draw:cue('draw','pistons valves intake rods crank',[.08,.10],[360,540]),
 squeeze:cue('squeeze','pistons valves plugs rods crank',[-.10,.11],[540,720]),
 fire:cue('fire','pistons plugs valves crank rods',[.04,.09],[0,180]),
 out:cue('out','valves pistons rods crank manifold',[-.13,.23],[180,360]),
 spin:cue('spin','manifold turbine shaft',[2.68,.21]),
 link:cue('link','turbine shaft compressor',[1.55,.19]),
 boost:cue('boost','compressor cooler intake',[.38,.21]),
 more:cue('more','intake valves pistons rods crank plugs',[.12,.12],[360,900])
}
const m6={
 compare:cue('compare','finder range light',[.2,.34]),
 match:cue('match','finder range focus',[0,0]),
 through:cue('through','finder range lens iris film',[-1.24,.21]),
 reading:cue('reading','curtain meter',[.42,.12]),
 exposing:cue('exposing','curtain film release',[-.13,.16]),
 travel:cue('travel','curtain film',[.04,.03]),
 next:cue('next','advance film cassette sprocket spool',[2.94,.35])
}
export const tours={
 camera:{all:[m6.compare,m6.match,m6.through,m6.reading,m6.exposing,m6.next],0:[m6.compare,m6.match,m6.through],1:[m6.reading,m6.exposing,m6.travel],2:[m6.next]},
 bicycle:{all:[bike.push,bike.pull,bike.roll,bike.turn,bike.lever,bike.grip],drive:[bike.push,bike.pull,bike.roll],brake:[bike.lever,bike.grip,bike.slow],steer:[bike.turn,bike.fork,bike.front]},
 heart:{all:[h.right,h.lung,h.left,h.body],pump:[h.fill,h.topup,h.eject,h.pair],
  valve:[h.fill,h.close,h.eject,h.relax],exchange:[h.loop,h.lung,h.body]},
 motor:{all:[m.feed,m.rotor,m.ratio,m.coast,m.battery],0:[m.feed,m.field,m.rotor],1:[m.input,m.second,m.ratio],2:[m.coast,m.generate,m.battery]},
 turbo:{all:[t.fire,t.out,t.spin,t.link,t.boost,t.more],0:[t.draw,t.squeeze,t.fire,t.out],1:[t.out,t.spin,t.link],2:[t.boost,cue('cooler','cooler intake',[.64,.23]),t.more]}
}
const order={
 camera:'case finder range light focus mount lens iris dial release meter curtain film advance sprocket spool cassette rewind plate',
 bicycle:'pedals crank chain cassette rearWheel derailleur bars fork frontWheel frontBrake rearBrake saddle post frame',
 motor:'supply inverter phases windings stator rotor input counter diff output body case',
 turbo:'intake valves plugs pistons rods crank flywheel timing cams manifold turbine shaft compressor cooler head block pan',
 heart:'5 0 9 1 10 6 14 7 2 11 3 12 8 15 4 13'
}
const views={
 motor:{supply:[.46,.52],inverter:[-.62,.72],phases:[-.18,.55],input:[-1.5,.13],counter:[-1.26,.18],diff:[-1.03,.34],output:[-.78,.28],case:[-1.12,.32]},
 turbo:{manifold:[2.59,.24],turbine:[2.98,.15],shaft:[1.66,.30],compressor:[.13,.09],cooler:[.38,.19],cams:[-.4,.42],timing:[-1.22,.27],flywheel:[1.28,.20],pan:[.39,-.33]}
}
export function detailKey(focus,id){
 const group=focus.endsWith('Wheel')?'wheel':focus.endsWith('Brake')?'brake':focus
 return group+'.'+id
}
export function plan({topic,ids=[],demo,focus=null}){
 const set=ids.map(String)
 if(demo!=null&&tours[topic][demo])return tours[topic][demo]
 const detail=topic==='bicycle'&&focus!=null&&set.length
 if(!set.length){
  if(focus==null)return tours[topic].all
  set.push(String(focus))
 }
 const priority=order[topic].split(' ')
 if(!detail)set.sort((a,b)=>priority.indexOf(a)-priority.indexOf(b))
 // Arbitrary selections follow the mechanism's order. Each clip describes its
 // actual connection, even if the user chose two parts that never touch.
 return set.map((id,i)=>{
  const key=detail?detailKey(focus,id):id
  if(topic==='camera'){
   const back=['plate','advance','sprocket','spool','cassette','film'].includes(id)
   return cue(key,id,back?[2.92,.32]:['dial','release','rewind'].includes(id)?[.17,1.01]:[.27,.17])
  }
  if(topic==='bicycle'){
   const part=focus||id
   const brake=part.endsWith('Brake')||key==='bars.lever'||(part==='bars'&&set.some(n=>n.endsWith('Brake')))
   const steer=part==='bars'||part==='fork'||part==='frontWheel'&&set.includes('fork')
   return cue(key,id,focus?null:[steer?.58:.16+.09*(i%3),.18],null,brake?'brake':steer?'steer':'drive')
  }
  if(topic==='heart'){
   const loop=+id>=14
   const view=loop?[0,0]:+id===13?[-.47,.12]:+id>=9?[.16,.58]:[+id<2?-.23:.2,.14]
   return cue(key,id,view,loop?[0,1.29]:[0,.8],loop?'loop':+id===13?'outer':'cut')
  }
  const range=topic==='turbo'?({pistons:[0,180],rods:[0,360],plugs:[580,826],manifold:[180,360],valves:[0,720],intake:[360,540]})[id]:null
  return cue(key,id,views[topic][id]||(topic==='turbo'?[.12,.13]:[-.63,.35]),range)
 })
}

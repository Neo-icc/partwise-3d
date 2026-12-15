import { group, finishPivot, batch, m, add, lerp, loft, rod, ring, bolt, disc, box, curve, bulb, surface, ink, decal, band } from './geometry.js'
import { TAU, rear, front, bb, seat, clamp, steer, bar } from './dimensions.js'

function collar(g,path,lo,hi,outer,inner,mat) {
  const s=[[lo,inner],[lo,outer-1],[lo+1,outer],[hi-1,outer],[hi,outer-1],[hi,inner],[lo,inner]]
  const a=path(lo), b=path(hi), dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy)
  surface(g,mat,48,s.length-1,(u,v,i,j)=>{
    const [y,r]=s[j],o=r*Math.cos(u*TAU)
    return add(path(y),-o*dy/len,o*dx/len,r*Math.sin(u*TAU))
  })
}
export function buildFrame(g) {
  // Tapered aero down tube, top tube and hollow head tube.
  const top=steer(733), alpha=Math.atan2(top[1]-bb[1],top[0]-bb[0])
  loft(g,[[bb,36,40],[lerp(bb,top,.07),43,37],[lerp(bb,top,.2),42,33],[lerp(bb,top,.8),42,33],[lerp(bb,top,.93),44,33],[top,41,31]],m.red,.77,48)
  for(const s of [1,-1]) {
    // Curve the painted wordmark onto both faces of the tube.
    surface(g,ink('VELOCE','#fffdf9',true,900,5.45),4,26,(u,v)=>{
      const d=(v-.5)*46
      const z=33*Math.pow(1-Math.pow(Math.abs(d/42),2/.77),.77/2)+.32
      return add(lerp(bb,top,.503+(u-.5)*.424*s),-d*Math.sin(alpha),d*Math.cos(alpha),z*s)
    },s===-1)
  }
  g.userData.detail='top'
  loft(g,[[seat(780),15,13],[seat(781),16,16],[[-207,786,0],15,18],[[81,807,0],17,21],[[240,819,0],22,26],[steer(825),28,28]],m.red,.79)
  g.userData.detail='head'
  collar(g,steer,697,852,31,19,m.red)
  g.userData.detail='head'
  collar(g,steer,697,699,30,16,m.darkRed)
  collar(g,steer,851,855,30,15,m.dark)
  collar(g,steer,855,864,28,15,m.black)
  collar(g,steer,864,867,24,15,m.alloy)
  collar(g,steer,867,883,24,15,m.carbon)
  g.userData.detail='seat'
  // The rear face of the seat tube curves around the rear tire.
  loft(g,[[bb,37,38],[add(seat(335),5),34,31],[add(seat(394),12),31,26],[add(seat(451),12),30,24],[add(seat(510),7),27,22],[seat(610),24,19],[seat(702),23,19],[seat(771),22,18],[seat(798),22,17.5]],m.red,.82,40)
  loft(g,[[seat(797),22.4,18],[seat(799),23,18],[seat(808),22.8,18],[seat(809),21,17.5]],m.black,.8)
  bolt(g,add(seat(803),-20,0,15),3.7)
  for(const y of [569,580]) loft(g,[[seat(y),26,21],[seat(y+4),26,21]],m.white,.84)
  g.userData.detail='body'
  for(const f of [.35,.45]) {
    const p=add(lerp(bb,top,f),-42*Math.sin(alpha),42*Math.cos(alpha))
    rod(g,p,add(p,-3*Math.sin(alpha),3*Math.cos(alpha)),4,m.alloy)
  }
  g.userData.detail='seat'
  for(const y of [431,495]) {
    const p=add(seat(y),y>480?38:43,0)
    rod(g,p,add(p,3,1),4,m.alloy)
  }
  g.userData.detail='bearing'
  band(g,bb,17,34,86,m.red)
  disc(g,bb,17,84,m.dark)
  for(const s of [-1,1]){
    g.userData.detail='bearing'
    band(g,add(bb,0,0,43*s),12,23,2,m.black,48)
    band(g,add(bb,0,0,44*s),12.1,15,1.6,m.steel,48)
    ring(g,add(bb,0,0,44*s),20,.58,m.alloy,48)
    g.userData.detail='rear'
    const dropout=add(rear,0,0,s*77)
    const end=add(bb,0,0,s*25)
    loft(g,[[end,28,14],[[-151,270,s*28],23,11],[[-229,276,s*30],18,10],[[-280,285,s*37],16,10],[[-370,305,s*56],13,9],[[-473,332,s*75],11,8],[dropout,12,7]],m.red,.81,24)
    loft(g,[[dropout,12,7],[[-484,369,s*75],11,7],[[-320,579,s*47],9,7],[[-250,665,s*28],10,8],[add(seat(704),0,0,13*s),15,9],[seat(713),16,8]],m.red,.83,24)
    band(g,dropout,6,14,12,m.red,32)
    disc(g,add(dropout,0,0,6*s),10,2,m.dark)
    bolt(g,add(dropout,0,0,8*s),7,s,m.gun)
  }
  // Flat mount for the rear caliper, one mount on each end.
  rod(g,[-454,334,-69],[-443,359,-62],5,m.red)
  rod(g,[-416,322,-63],[-413,347,-62],6,m.red)
  for (const s of [-1,1]) {
    g.userData.detail='seat'
    decal(g,ink('R1','#fff',true,800,1.7),add(seat(674),0,0,s*20),23,12,0,s)
    g.userData.detail='top'
    decal(g,ink('V E L O C E   /   R 1','#fff',false,700,11),[190,816,25*s],80,6,.08,s)
  }
  batch(g)
}
export function buildFork(g) {
  rod(g,steer(680),steer(926),14.3,m.carbon,14.3,32)
  collar(g,steer,693,697,30,14,m.black)
  g.userData.detail='blades'
  loft(g,[[steer(663),7,14],[steer(666),23,20],[steer(673),30,28],[steer(684),31,32],[steer(693),30,30]],m.red,.94,40)
  for(const s of [-1,1]) {
    const drop=add(front,0,0,s*56)
    // Blade sections stay parallel to the bearing seat where they meet the crown.
    const sections=[
      [505,340,56,13,6],[498,358,55,15,6.8],[474,412,51,19,8],
      [434,509,45,23,9],[395,603,38,26,10],[377,645,34,27,11],
      [366,663,30,28,12],[356,675,23,29,14],[350,683,14,28,17],
      [348,688,7,24,14]
    ]
    surface(g,m.red,40,sections.length-1,(u,v,i,j)=>{
      const [x,y,z,w,d]=sections[j], a=u*TAU
      const dx=Math.cos(a)*w
      return [x-dx*.954,y-dx*.301,z*s+d*Math.sin(a)]
    })
    g.userData.detail='axle'
    band(g,drop,6,14,12,m.red,40)
    disc(g,add(drop,0,0,6*s),10,1.8,m.dark)
    bolt(g,add(drop,0,0,7*s),7,s,m.gun)
    g.userData.detail='blades'
    loft(g,[[drop,13.4,6.2],[add(drop,-7,17),15.7,7.2]],m.carbon,.79,26)
    decal(g,ink('V','#fff',true,900,1.13),[390,617,s*48],24,22,-.03,s)
  }
  rod(g,[457,430,-48],[438,417,-45],6,m.red)
  rod(g,[480,384,-52],[454,384,-45],6,m.red)
  batch(g)
}
export function buildSeatpost(g) {
  rod(g,seat(725),seat(727),13,m.black)
  loft(g,[[seat(725),19,13],[seat(927),19,13],[seat(940),20,14],[clamp,23,13]],m.carbon,.8,36)
  g.userData.detail='clamp'
  loft(g,[[seat(948),22,14],[clamp,24,16],[add(clamp,-1,4),18,16]],m.black,.85)
  for(const s of [-1,1]) {
    g.userData.detail='clamp'
    box(g,add(clamp,0,1,20*s),[41,13,7],m.alloy,3)
    bolt(g,add(clamp,0,1,24*s),6,s)
    g.userData.detail='body'
    decal(g,ink('V','#ceced1',true,800,1),add(seat(918),0,0,13.5*s),15,14,0,s)
    for(let i=0;i<7;i++) {
      const p=add(seat(811+i*9),-7,0,13*s)
      rod(g,p,add(p,i%3===0?10:6),.65,m.gun,.65,6)
    }
  }
  batch(g)
}
export function buildSaddle(g) {
  // Contoured shell and two continuous 7 mm rails, centered on the seatpost clamp.
  const profile=[
    [-138,1019,2,1],[-136,1015,29,5],[-130,1012,50,9],[-115,1009,65,13],
    [-93,1006,72,15],[-66,1003,70,15],[-47,1000,61,14],[-22,998,44,13],
    [4,997,30,12],[28,997,22,11],[70,998,18,11],[101,998,17,11],[112,996,15,10],[118,994,10,7],[121,993,1,1]
  ]
  surface(g,m.leather,52,profile.length-1,(u,v,i,j)=>{
    const [x,y,w,h]=profile[j],a=u*TAU
    const z=Math.cos(a)*w
    const channel=Math.exp(-((z/11)**2))*Math.min(1,w/25)*Math.max(0,Math.sin(a))
    return [clamp[0]+x,y+Math.sin(a)*h-5*channel,z]
  },true)
  for(const s of [-1,1]){
    const path=[[-99,998,49],[-89,985,41],[-56,967,24],[-37,963,19],[26,963,19],[48,966,17],[73,984,12],[89,991,8]]
    g.userData.detail='rails'
    curve(g,path.map(([x,y,z])=>[clamp[0]+x,y,s*z]),3.5,m.gun,36)
    g.userData.detail='body'
    bulb(g,add(clamp,-92,28,46*s),[24,10,11],m.black)
    decal(g,ink('R1','#e9e9ea',true,700,2),[clamp[0]-83,1007,72*s],23,9,0,s)
  }
  batch(g)
}
export function buildBars(g) {
  const levers=[]
  // Integrated stem with independent faceplate and bar clamp.
  collar(g,steer,883,922,23,14.4,m.carbon)
  rod(g,steer(922),steer(927),21,m.black,19)
  rod(g,steer(926),steer(929),6,m.alloy)
  const stem=steer(901)
  loft(g,[[stem,19,22],[lerp(stem,bar,.4),16,18],[lerp(stem,bar,.86),18,21],[bar,21,23]],m.carbon,.68,30)
  disc(g,bar,21,48,m.black)
  g.userData.detail='grips'
  rod(g,add(bar,0,0,-64),add(bar,0,0,64),15.9,m.carbon,15.9,32)
  for(const s of [-1,1]) {
    g.userData.detail='body'
    bolt(g,add(stem,5,4,s*22.8),4,s)
    bolt(g,add(stem,7,-6,s*22.8),4,s)
    g.userData.detail='grips'
    const path=[[383,925,44],[383,924,112],[388,922,160],[402,919,190],[428,914,199],[461,911,199],[487,896,200],[498,868,202],[492,838,205],[470,815,209],[433,803,213],[381,799,215],[350,798,216]]
    const pts=path.map(([x,y,z])=>[x,y,z*s])
    curve(g,pts,15.4,m.tape,92,24)
    rod(g,add(bar,0,0,53*s),add(bar,0,0,62*s),16.6,m.black)
    rod(g,[351,798,216*s],[347,798,216*s],15.8,m.alloy)
    rod(g,[347,798,216*s],[345,798,216*s],14,m.black)
    // Spiral seam in the wrapped tape.
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],len=Math.hypot(...a.map((v,k)=>v-b[k]))
      const wraps=Math.max(1,Math.round(len/14))
      for(let j=0;j<wraps;j++){
        const f=(j+.48)/wraps
        rod(g,lerp(a,b,f),lerp(a,b,f+1/len),15.48,m.rubber,15.36,18)
      }
    }
    const z=199*s
    // Rubber hoods fair smoothly into the upper bends.
    g.userData.detail='grips'
    loft(g,[[[434,914,z],16,16],[[452,918,z],18,18],[[470,926,z],23,19],[[491,939,z],24,18],[[499,957,z],20,16],[[503,970,z],17,13],[[504,977,z],11,10],[[504,980,z],1,1]],m.rubber,.74,32)
    bulb(g,[489,917,z],[24,23,18],m.black)
    bolt(g,[501,925,z+17*s],5,s,m.gun)
    const lever=group(g)
    lever.userData.detail='lever'
    loft(lever,[[[501,928,z],10,11],[[511,913,z],9,12],[[523,891,z],7,10],[[528,864,z],6,9],[[524,838,z],5,9],[[514,814,z],5,8],[[510,810,z],5,6],[[508,808,z],1,2]],m.carbon,.83,22)
    box(lever,[518,869,z-s*8],[9,40,9],m.black,3,-.06)
    levers.push(finishPivot(batch(lever),[501,925,z]))
  }
  batch(g)
  return levers
}

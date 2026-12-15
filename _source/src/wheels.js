import * as T from 'three'
import { add, m, group, batch, finishPivot, rod, ring, disc, bolt, lathe, ink, surface, radial, plate, band, box, mesh } from './geometry.js'
import { TAU, wheel, front, rear } from './dimensions.js'

function rimText(g,hub,mat,angle,r,width,height,z,s) {
  surface(g,mat,44,2,(u,v)=>radial(hub,r+(v-.5)*height,angle+(0.5-u)*width/r*s,z*s),s<0)
}

export function buildWheel(g, isFront) {
  const p=isFront?front:rear
  const bead=wheel.beadDiameter/2
  const inside=bead-wheel.rimDepth
  // Hookless carbon rim, seated sidewalls and round crown.
  lathe(g,p,[[inside,0],[inside+1,3.3],[inside+3,6.7],[inside+8,9.6],[inside+16,12],[inside+26,13.5],[bead-6,14.7],[bead,14],[bead,-14],[bead-6,-14.7],[inside+26,-13.5],[inside+16,-12],[inside+8,-9.6],[inside+3,-6.7],[inside+1,-3.3],[inside,0]],m.carbon,224)
  g.userData.detail='tire'
  lathe(g,p,[[310,13.5],[314,13.7],[318,14.1],[324,14.5],[328,14],[328,-14],[324,-14.5],[318,-14.1],[314,-13.7],[310,-13.5]],m.tan,224)
  lathe(g,p,[[325,14.4],[326,14.6],[329,14.1],[332,13.2],[335,11.4],[338,8],[339.5,4.1],[340,1.8],[340,-1.8],[339.5,-4.1],[338,-8],[335,-11.4],[332,-13.2],[329,-14.1],[326,-14.6],[325,-14.4]],m.rubber,224)
  for(const s of [-1,1]){
    g.userData.detail='tire'
    ring(g,add(p,0,0,13.85*s),310.3,1.2,m.black,180)
    ring(g,add(p,0,0,14.15*s),314,.4,m.rubber,180,5)
    ring(g,add(p,0,0,13.9*s),329.5,.55,m.dark,180,5)
    ring(g,add(p,0,0,11.85*s),334.3,.51,m.black,180,5)
    g.userData.detail='body'
    ring(g,add(p,0,0,14.45*s),305,.42,m.satin,180,5)
    ring(g,add(p,0,0,9.35*s),270,.56,m.satin,180,5)
    for(let j=0;j<2;j++){
      g.userData.detail='body'
      const angle=(isFront?.80:2.16)+j*Math.PI
      rimText(g,p,ink('AERO','#bfc1c5',true,900,5.1),angle,288,115,19,14,s)
      rimText(g,p,ink('48','#9ea1a6',true,780,1.9),angle-.282*s,288,33,19,14,s)
      rimText(g,p,ink('V E L O C E','#c6c7c9',false,700,9.1),angle+1.54,292,88,7.5,14.6,s)
      g.userData.detail='tire'
      rimText(g,p,ink('ROAD    700 × 29 C','#1d1c19',false,760,12),angle+.58,319,56,4.6,14.4,s)
    }
  }
  g.userData.detail='tire'
  const valveAngle=(isFront?-1.18:-1.95)
  rod(g,radial(p,264,valveAngle),radial(p,241,valveAngle),3,m.black)
  rod(g,radial(p,243,valveAngle),radial(p,237,valveAngle),2.4,m.brass)
  rod(g,radial(p,265,valveAngle),radial(p,260,valveAngle),4.1,m.gun)
  // Flanges are offset to accommodate the disc rotor and the rear freehub.
  g.userData.detail='hub'
  const width=isFront?50:71
  const flange=[isFront?-24:-34,isFront?34:20]
  disc(g,p,9,2*width,m.gun)
  lathe(g,p,[[10,flange[1]+4],[18,flange[1]+2],[21,flange[1]],[16,flange[1]-4],[13,flange[1]-10],[12,0],[14,flange[0]+10],[21,flange[0]],[18,flange[0]-4],[10,flange[0]-5]],m.black,48)
  for(const s of [-1,1]){
    g.userData.detail='hub'
    const z=flange[s>0?1:0]
    disc(g,add(p,0,0,z),23,4,m.carbon)
    disc(g,add(p,0,0,z),19,9,m.alloy)
    ring(g,add(p,0,0,z),13,2,m.satin,40)
    disc(g,add(p,0,0,s*(width-3)),11.5,6,m.black)
    g.userData.detail='spokes'
    for(let i=0;i<wheel.spokes/2;i++){
      const angle=valveAngle+(i*2+s*.5)*TAU/wheel.spokes
      const cross=i%2===0?1:-1
      const q=radial(p,21,angle+cross*TAU/6,z+cross*2)
      const d=radial(p,inside+2,angle)
      rod(g,q,d,1.19,m.black,1.14,6)
      rod(g,radial(p,inside-6,angle),d,1.92,m.gun,2.07,8)
      disc(g,q,1.85,2,m.gun,8)
    }
  }
  g.userData.detail='hub'
  if(!isFront) {
    disc(g,add(p,0,0,47),16,39,m.alloy)
    for(let i=0;i<9;i++){
      const a=i*TAU/9
      rod(g,radial(p,16,a,28),radial(p,16,a,64),1.48,m.steel,1.48,6)
    }
  }
  const rotorOffset=isFront?-39:-60
  disc(g,add(p,0,0,rotorOffset+5),20,10,m.satin)
  batch(g)
}

export function buildBrake(g,isFront) {
  const hub=isFront?front:rear
  const p=add(hub,0,0,isFront?-39:-60)
  const r=isFront?80:70
  const rotor=group(g,'rotor')
  const face=new T.Shape()
  face.absarc(0,0,r,0,TAU,false)
  const hole=(x,y,radius,segments)=>{
    const cut=new T.Path()
    for(let i=0;i<segments;i++){
      const a=-i*TAU/segments
      cut[i?'lineTo':'moveTo'](x+radius*Math.cos(a),y+radius*Math.sin(a))
    }
    cut.closePath()
    face.holes.push(cut)
  }
  hole(0,0,r-13,128)
  band(rotor,p,r-15,r-12.8,1.8,m.gun,120)
  band(rotor,p,14,26,2.8,m.alloy,60)
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    const xy=(dist,da)=>radial(p,dist,a+da)
    plate(rotor,[xy(22,-.2),xy(r-14,.12),xy(r-12,.32),xy(r-16,.42),xy(36,.27),xy(22,.49)],p[2],2.3,m.gun,.25)
    for(const s of [1,-1]) bolt(rotor,radial(p,21,a+.08,s*1.6),3,s,m.silver)
    for(let j=0;j<7;j++) {
      const [x,y]=radial([0,0,0],r-((j%3)*2.85+3.7),a+j*TAU/42)
      hole(x,y,1.95,12)
    }
  }
  const track=new T.ExtrudeGeometry(face,{depth:1.8,curveSegments:72,bevelEnabled:false})
  mesh(rotor,track,m.steel,add(p,0,0,-.9))
  batch(rotor)
  const angle=isFront?2.54:.22
  const at=(radius,t,z=0)=>add(radial(p,radius,angle,z),-t*Math.sin(angle),t*Math.cos(angle))
  // U-shaped caliper straddles the 1.8 mm rotor.
  g.userData.detail='caliper'
  const pads=[]
  for(const s of [-1,1]){
    box(g,at(r-4,0,s*8.5),[24,50,11],m.black,4,angle)
    const pad=group(g)
    pad.userData.detail='pad'
    box(pad,at(r-6,0,s*2),[12,32,1.8],m.gun,.5,angle)
    pads.push({pad,s})
    bolt(g,at(r,-14,s*14),3,s)
    bolt(g,at(r,14,s*14),3,s)
  }
  box(g,at(r+8,0),[12,50,23],m.carbon,3.5,angle)
  box(g,at(r+6,-17,-11),[8,11,10],m.alloy,3,angle)
  if(isFront) {
    rod(g,at(r+5,-18,-6),[438,417,-45],5,m.carbon)
    rod(g,at(r+5,17,-6),[454,384,-45],5,m.carbon)
  } else {
    rod(g,at(r+5,-16,-6),[-413,347,-62],5,m.carbon)
    rod(g,at(r-4,-9,-6),[-443,359,-62],6,m.carbon)
  }
  batch(g)
  const carrier=finishPivot(rotor,p)
  return (angle,pressure=0)=>{
    carrier.rotation.z=angle
    // Each pad closes the 0.2 mm running gap to its side of the rotor.
    for(const {pad,s} of pads) pad.position.z=-s*.2*pressure
  }
}

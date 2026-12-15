// Coordinates are in mm. X points forward, Y upward, Z toward the drivetrain.
// Both hubs, bearing seats, axle holes, and their mating components use these datums.
export const TAU = 2 * Math.PI
export const wheel = { beadDiameter: 622, tire: 29, rimDepth: 48, spokes: 24, base: 1010 }
export const radius = wheel.beadDiameter / 2 + wheel.tire
export const front = [wheel.base/2, radius, 0]
export const rear = [-wheel.base/2, radius, 0]
export const bb = [-96, radius - 72, 0]
export const crankLength = 170
export const crankAngle = -Math.PI * 0.222
export const armPoint = (side, z=0) => [bb[0]+side*crankLength*Math.cos(crankAngle), bb[1]+side*crankLength*Math.sin(crankAngle), side*z]
export const rake = 46
const headAngle = 72.5 * Math.PI / 180
export const steer = (y, z=0) => [front[0] - rake/Math.sin(headAngle) - (y-radius)/Math.tan(headAngle), y, z]
export const seat = (y, z=0) => [bb[0] - (y-bb[1])/Math.tan(73*Math.PI/180), y, z]
export const clamp = seat(963)
export const bar = [383,925,0]
export const sprockets = [36,32,28,25,22,19,17,15,13,12,11]
export const engaged = 5
export const teeth = {ring:46, cog:sprockets[engaged], pulley:12}
export const chainLine = 46
export const pitch = 12.7
export const rollingRadius = count => count*pitch/TAU
export const ratio = teeth.ring/teeth.cog
export const guide = [-517,259,chainLine]

const circle = ([x,y], n, dir) => ({x,y,r:rollingRadius(n),dir})
// Common tangents, including the two internal tangents in the derailleur's S-bend.
// Positive sign wraps clockwise as seen from the drive side.
function pathFor(y) {
  const idler = [-476, y, chainLine]
  const c = [circle(rear,teeth.cog,1),circle(bb,teeth.ring,1),circle(idler,teeth.pulley,1),circle(guide,teeth.pulley,-1)]
  let length=0
  const spans=[]
  const points=c.map((a,i)=>{
    const b=c[(i+1)%c.length], dx=b.x-a.x, dy=b.y-a.y
    const angle=Math.atan2(dy,dx)+Math.acos((a.dir*a.r-b.dir*b.r)/Math.hypot(dx,dy))
    const contact = p => [p.x + p.dir*p.r*Math.cos(angle), p.y + p.dir*p.r*Math.sin(angle)]
    return [contact(a),contact(b)]
  })
  const add=(size,sample)=>{ spans.push({start:length,size,sample}); length+=size }
  for (let i=0;i<4;i++) {
    const [a,b]=points[i], p=c[(i+1)%4], d=points[(i+1)%4][0]
    add(Math.hypot(b[0]-a[0],b[1]-a[1]), t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
    const from=Math.atan2(b[1]-p.y,b[0]-p.x), to=Math.atan2(d[1]-p.y,d[0]-p.x)
    const arc=((p.dir*(from-to)+TAU)%TAU)
    add(p.r*arc, t=>[p.x+p.r*Math.cos(from-p.dir*arc*t),p.y+p.r*Math.sin(from-p.dir*arc*t)])
  }
  function at(s) {
    const offset=((s%length)+length)%length
    const span=spans.find(q=>offset < q.start+q.size) || spans[0]
    return span.sample((offset-span.start)/span.size)
  }
  return {length,at,idler,spans}
}
// Position the lower jockey wheel to close the loop on an even number of half-links.
function tensionChain() {
  let low=130, high=185
  const count=Math.round(pathFor(158).length/(2*pitch))*2
  for (let i=0;i<42;i++) {
    const mid=(low+high)/2
    if(pathFor(mid).length>count*pitch) low=mid
    else high=mid
  }
  return {...pathFor((low+high)/2),count}
}
export const chainPath=tensionChain()
export const idler=chainPath.idler

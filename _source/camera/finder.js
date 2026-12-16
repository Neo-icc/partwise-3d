import {meter,mismatch,sat} from './physics.js'
// All artwork is drawn locally. The near subject is a model, two metres away.
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const sky=make(1200,800),subject=make(1200,800)
function paint(c){
 const g=c.getContext('2d')
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const poly=(color,...pts)=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()}
 const disk=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 const line=(x,y,X,Y,w,col)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 const gradient=(y,Y,colors)=>{const a=g.createLinearGradient(0,y,0,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
 let seed=671
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 if(c===sky){
  rect(0,0,1200,475,gradient(0,465,['#517da8','#b5d3d4','#f7dfb6','#f0a472']))
  disk(805,270,64,'#ffe3a0');disk(805,270,53,'#fff4ca')
  for(let i=0;i<18;i++){
   const x=rand()*1200,y=80+rand()*220
   poly('#fff8de52',[x-90,y],[x+12,y-6],[x+35,y-8],[x+128,y+1])
  }
  for(let i=0;i<3;i++){
   const points=[[-25,503]]
   for(let x=-25;x<1240;x+=15){
    const y=429+i*19-Math.pow(Math.abs((610-x)/600),1.5)*(250-i*38)+Math.sin(x*.018+i)*29+Math.sin(x*.048+i)*10+rand()*13
    points.push([x,y])
   }
   points.push([1240,520]);poly(['#84909a','#536e7b','#294858'][i],...points)
  }
  rect(0,476,1200,324,gradient(476,800,['#91bfc0','#4d889c','#123e58']))
  for(let j=0;j<840;j++){
   const x=rand()*1200,y=478+rand()*332,w=rand()*49
   rect(x,y,w,rand()*3,Math.abs(x-800)<(y-425)*.34&&rand()>.26?'#ffdb90a0':rand()>.36?'#dce8db48':'#103e6247')
  }
  for(const [x,y,k] of [[339,556,.78],[933,501,.58],[255,505,.28]]){
   poly('#eee8cc',[x,y],[x+38*k,y],[x,y-85*k]);poly('#eee8cc',[x-28*k,y],[x-4*k,y],[x-4*k,y-64*k])
   poly('#2a4147',[x-37*k,y+4],[x+46*k,y+4],[x+26*k,y+13],[x-22*k,y+13])
  }
  for(const [x,y,w] of [[368,274,16],[413,256,22],[458,283,13],[841,180,12]]){
   line(x-w,y-4,x,y+4,3,'#333f4b');line(x,y+4,x+w,y-4,3,'#333f4b')
  }
  return
 }
 poly('#233c3c',[-60,805],[180,722],[303,688],[470,608],[539,585],[749,591],[889,697],[1090,737],[1210,806])
 poly('#8c8055',[263,718],[464,606],[549,569],[721,574],[876,681],[589,620])
 poly('#e9d3b2',[650,502],[714,465],[790,501],[790,586],[650,578])
 poly('#a0392b',[638,506],[713,454],[802,506])
 for(const x of [689,735,760])rect(x,528,18,29,'#365264')
 const colors=['#f3e5cb','#c5462f','#f3e5cb','#c5462f','#f4ead3']
 for(let j=0;j<5;j++){
  const w=36+j*5,y=340+j*50
  poly(colors[j],[600-w,y],[600+w,y],[605+w,y+51],[595-w,y+51])
 }
 poly('#2c394b55',[564,340],[593,340],[581,591],[539,591])
 for(const y of [350,449,551])rect(590,y,16,25,'#173541')
 rect(548,328,104,15,'#192f3c')
 rect(569,272,62,57,'#26394a')
 rect(573,277,54,43,'#fadc89')
 for(let x=574;x<630;x+=17)rect(x,276,4,48,'#283846')
 rect(556,269,88,7,'#213134')
 poly('#b14229',[554,269],[600,233],[646,269])
 line(600,199,600,240,5,'#293b46');disk(600,196,6,'#393632')
 for(let x=548;x<=656;x+=13)line(x,302,x,330,3,'#213135')
 line(546,302,656,302,4,'#213135')
 for(let i=0;i<57;i++){
  const x=rand()*1200,y=628+Math.abs(x-618)*.3+rand()*74,r=rand()*48
  poly(['#615d53','#4c514b','#293f40','#887253'][i%4],[x-r,y],[x-14,y-r],[x+r,y+8],[x+r*.4,y+r*.55])
 }
}
paint(sky);paint(subject)
export function finder(canvas){
 const g=canvas.getContext('2d')
 canvas.width=1200;canvas.height=800
 const scene=make(1200,800),c=scene.getContext('2d')
 c.drawImage(sky,0,0);c.drawImage(subject,0,0)
 let last=''
 return ({q,N,speed},proof=false)=>{
  const key=[q,N,speed,proof].join('/')
  if(key===last)return
  last=key
  const offset=1900*mismatch(q),delta=meter(N,speed)
  const x=600+q*61,y=400+q*54,w=802,h=535
  g.fillStyle='#132127';g.fillRect(0,0,1200,800)
  if(proof){
   g.save()
   g.fillStyle='#0f1114';g.fillRect(0,0,1200,800)
   g.translate(600,400);g.scale(1200/w,800/h);g.translate(-x,-y)
   const bright=Math.pow(2,Math.max(-5,Math.min(5,delta))*.57)
   const draw=(img,d)=>{g.filter='brightness('+bright+') blur('+Math.min(19,Math.abs(d-q)*56/N)+'px)';g.drawImage(img,0,0)}
   draw(sky,0);draw(subject,.5)
   g.restore()
   return
  }
  g.drawImage(scene,0,0)
  const shade=g.createRadialGradient(600,400,220,600,400,755)
  shade.addColorStop(0,'#0e212612');shade.addColorStop(.78,'#11151b4c');shade.addColorStop(1,'#03070df7')
  g.fillStyle=shade;g.fillRect(0,0,1200,800)
  g.save();g.beginPath();g.rect(493,336,214,128);g.clip()
  g.drawImage(scene,0,0);g.globalAlpha=.48;g.drawImage(scene,offset,0)
  g.fillStyle='#feef92a6';g.fillRect(490,330,220,140);g.restore()
  g.strokeStyle='#fff9db';g.lineWidth=4
  g.shadowColor='#191d20';g.shadowBlur=4
  for(const a of [-1,1])for(const b of [-1,1]){
   const X=x+a*w/2,Y=y+b*h/2
   g.beginPath();g.moveTo(X-a*113,Y);g.lineTo(X,Y);g.lineTo(X,Y-b*85);g.stroke()
  }
  for(const b of [-1,1]){
   g.fillStyle='#fff9db';g.fillRect(x-36,y+b*h/2-2,72,4)
  }
  g.shadowBlur=0
  // Arrows indicate the adjustment direction. Centre dot indicates balance.
  g.fillStyle='#171a1dbe';g.beginPath();g.roundRect(508,707,184,61,18);g.fill()
  g.fillStyle='#ff4125'
  if(Math.abs(delta)<=.25){g.beginPath();g.arc(600,738,11,0,7);g.fill()}
  else{
   const side=delta>0?1:-1
   g.beginPath();g.moveTo(600+side*40,738);g.lineTo(600+side*65,723);g.lineTo(600+side*65,753);g.closePath();g.fill()
  }
 }
}

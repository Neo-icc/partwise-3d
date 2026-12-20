const $=id=>document.getElementById(id)
const red='#df4726',amber='#ed9439',blue='#097aab',ink='#283c54',mint='#179c99',pale='#dbe8ed',violet='#ac3d85'
const quiz={
 eye:[
 ['光进入眼睛时，哪里使它偏折最多？','Where does most refraction occur?','角膜','Cornea','瞳孔','Pupil',0],
 ['瞳孔直径减半，开口面积变成多少？','Halve pupil diameter. What area remains?','一半','One half','四分之一','One quarter',1],
 ['看近处，悬韧带会怎样？','What happens to the fibres for near vision?','放松','They relax','拉紧','They tighten',0],
 ['箭头顶端的像落在哪里？','Where does the top of the arrow land?','视网膜上方','Above centre','视网膜下方','Below centre',1],
 ['昏暗时，哪种细胞对弱光更敏感？','Which receptor is more sensitive in dim light?','视杆细胞','Rods','视锥细胞','Cones',0],
 ['为什么视盘对应一个盲点？','Why is there a blind spot at the disc?','没有感光细胞','No photoreceptors','没有神经纤维','No nerve fibres',0],
 ['看远时近视眼的焦点在哪里？','Where is the distant focus in myopia?','视网膜后','Behind retina','视网膜前','In front of retina',1]
 ],
 ear:[
 ['什么沿外耳道传播？','What travels through the ear canal?','一团空气','A lump of air','压力的变化','Pressure changes',1],
 ['哪块听小骨直接接触卵圆窗？','Which bone is at the oval window?','镫骨','Stapes','锤骨','Malleus',0],
 ['镫骨向内推时，圆窗膜通常怎样动？','The stapes goes in. What does the round window do?','向内移','Moves in','向外鼓','Bulges out',1],
 ['高音的振动峰更靠近哪里？','Where does a high note peak?','蜗底','Near the base','蜗顶','Near the apex',0],
 ['只加大振幅，纯音会怎样变？','Increase amplitude alone. What changes?','音调升高','Higher pitch','声音变响','Greater loudness',1],
 ['谁把振动转换成细胞电压变化？','What converts motion into a voltage change?','毛细胞','Hair cells','听小骨','Ossicles',0],
 ['吞咽时什么结构帮助平衡气压？','What can open when you swallow?','半规管','Semicircular canals','咽鼓管','Eustachian tube',1]
 ]
}
// Companion diagrams share the state of the model and remain readable at
// phone sizes. The basilar strip uses the same arc coordinate as the coil.
function chart(canvas,eye,o,t,tr){
 const g=canvas.getContext('2d'),m=o.m
 g.clearRect(0,0,560,178)
 const text=(s,x,y,c=ink,align='center',size=22)=>{
  g.fillStyle=c;g.font='600 '+size+'px Arial,"Noto Sans CJK SC",sans-serif';g.textAlign=align;g.fillText(s,x,y)
 }
 const line=(pts,c=ink,w=3)=>{
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.lineJoin='round';g.lineCap='round'
  pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()
 }
 function dot(x,y,r,c){g.beginPath();g.fillStyle=c;g.arc(x,y,r,0,2*Math.PI);g.fill()}
 function lens(x,y,w,h,c){g.beginPath();g.fillStyle=c;g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
 const arr=(x,y,y2,c)=>{
  const d=Math.sign(y2-y)
  line([[x,y],[x,y2]],c,6);line([[x-8,y2-10*d],[x,y2],[x+8,y2-10*d]],c,5)
 }
 if(eye&&m===1){
  for(const [x,d] of [[115,6],[392,o.diameter]]){
   dot(x,70,60,mint);dot(x,70,d*7,ink)
   text(d.toFixed(1)+' mm',x,166)
  }
  text('→',250,82,ink,'center',38)
  text(Math.round(o.area/(9*Math.PI)*100)+'%',540,72,red,'right',21)
  return tr('同等照明下的开口面积','Area at equal illumination')
 }
 if(eye&&m===2){
  const d=17+o.near*21
  lens(279,69,d,57-6*o.near,'#8bd4e7')
  for(const s of [-1,1]){
   const x=279+s*(167-o.near*42)
   for(const j of [-1,1])line([[x,69+j*24],[279+s*87,69+j*(26*o.near+12)],[279+s*d,69]],'#c28846',5)
   lens(x,69,20+o.near*9,45,'#d9614d')
  }
  text(o.near>.45?tr('韧带放松 · 镜片变厚','Less tension · rounder lens'):tr('韧带拉紧 · 镜片变扁','More tension · flatter lens'),280,162)
  return tr('调节 · 晶状体侧面','Accommodation · side view')
 }
 if(eye&&(m===4||m===5)){
  for(let j=0;j<6;j++){
   const x=45+j*49,c=j<3?ink:[blue,mint,red][j-3]
   line([[x,98],[x,50]],c,12)
   if(j<3)line([[x,20],[x,54]],c,18)
   else for(let k=0;k<6;k++)line([[x,16+6*k],[x,21+6*k]],c,3+3*k)
   dot(x,99,11,c)
  }
  text(tr('视杆','Rods'),92,151);text(tr('视锥','Cones'),240,151)
  const p=t*5%1
  line([[311,68],[350,68],[376,40],[428,64],[523,64]],blue,4)
  for(const [x,y]of [[350,68],[417,58]])dot(x,y,11,blue)
  dot(424+99*p,64,8,violet)
  text(tr('神经冲动','Spikes'),435,151)
  return tr('视网膜 · 细胞示意','Retina · enlarged cells')
 }
 if(eye&&m===6){
  const extra=o.correct?30:0,focus=459-o.delta*61
  lens(229,76,23,69,'#9bdfef')
  line([[459,9],[459,142]],ink,6)
  for(const n of [-1,0,1])line([[16,76+n*24],[105,76+n*24],[229,76+n*(24+extra)],[focus,76],[482,76-n*(24+extra)*(482-focus)/(focus-229)]],amber,4)
  if(o.correct)for(const n of [-1,1])line([[105+16*n,12],[105+4*n,76],[105+16*n,140]],blue,4)
  dot(focus,76,8,red)
  text(tr('焦点','Focus'),focus-8,120,red,'right')
  text(tr('视网膜','Retina'),459,168)
  return tr('远处一点 · 焦点对照','Distant point · focus')
 }
 if(eye){
  lens(216,71,27,64,'#a2def2')
  line([[450,10],[450,136]],ink,5)
  for(const n of [1,-1]){
   const c=n===1?red:blue
   for(const k of [-1,1])line([[57,72-n*56],[216,72+k*32-n*11],[440,72+34*n]],c,3)
   if(n>0){arr(57,127,16,red);arr(440,38,106,red)}
   else{dot(57,127,7,blue);dot(440,38,7,blue)}
  }
  text(tr('物体','Object'),58,165);text(tr('晶状体','Lens'),216,165);text(tr('倒像','Image'),447,165)
  return tr('两点成像 · 光路简图','Two points · ray diagram')
 }
 if(m===5){
  const x=135,b=24*o.wave
  lens(x,103,67,41,'#7ed1c8')
  for(let j=-2;j<=2;j++)line([[x+j*19,79],[x+j*19+b,34-j*9]],mint,10)
  line([[215,78],[265,78]],ink)
  for(let i=0;i<4;i++)dot(301+i*29,65+9*Math.sin(i*5+t*42),6,amber)
  line([[405,62],[441,62],[451,27],[468,94],[479,62],[531,62]],violet,4)
  text(tr('毛束偏转','Bundle bends'),116,170);text(tr('递质','Release'),332,170);text(tr('脉冲','Spikes'),473,170)
  return tr('毛细胞 · 局部放大','Hair cell · close-up')
 }
 if(m===6){
  const x=240+48*o.pressure
  line([[24,58],[223,58],[223,8]],amber,5)
  line([[24,98],[223,98],[223,134],[300,144],[421,102],[497,120]],blue,5)
  line([[223,25],[x,72],[223,117]],red,9)
  text(tr('外耳','Outer'),114,34);text(tr('中耳','Middle'),365,65)
  text(o.swallow>.15?tr('打开','Open'):tr('咽鼓管','Tube'),464,164)
  return tr('鼓膜两侧的压力','Pressure on the drum')
 }
 const n=m===0||m===1||m===4
 const samples=Array.from({length:272},(_,i)=>{
  const f=i/271,x=19+521*f
  const level=n?1:Math.exp(-(((f-o.peak)/(f<o.peak?.16:.072))**2))
  return [x,70-60*o.gain*level*Math.sin(2*Math.PI*(f*(n?o.freq/154:6.35)-o.cycles))]
 })
 line([[19,70],[540,70]],'#b7ccd8')
 line(samples,blue,4)
 if(!n){
  const x=19+o.peak*521
  line([[x,15],[x,128]],amber,3)
  dot(x,70,8,red)
  text(tr('蜗底 · 高频','Base · high'),14,162,ink,'left')
  text(tr('蜗顶 · 低频','Apex · low'),545,162,ink,'right')
 }else{
  text(o.freq+' Hz',22,162,ink,'left')
  text(tr('相对振幅 ','Amplitude ')+Math.round(o.amp)+'%',534,162,ink,'right')
 }
 return n?tr('声压变化 · 慢放','Sound pressure · slowed'):tr('基底膜展开 · 振动峰','Unrolled membrane · peak')
}
export function senseTools({ID,lesson,ui,tr,read,txt,btn,el,on,lab,icon,tour,notes,speak,follow,correct,go}){
 const eye=ID==='eye',bar=el('div'),followBtn=btn('',follow),tourBtn=btn('',tour),note=btn('',notes)
 bar.id='lessonBar';followBtn.id='follow';tourBtn.id='tour';note.id='notes'
 bar.append(tourBtn,followBtn,note);$('demos').before(bar)
 const ribbon=el('div');ribbon.id='hintLine';$('demos').after(ribbon)
 const inset=el('button'),heading=el('span'),chartEl=el('canvas')
 inset.id='diagram';chartEl.width=560;chartEl.height=178;inset.append(heading,chartEl);inset.onclick=notes
 $('story').before(inset)
 const lensBtn=btn('',correct);lensBtn.id='correction';$('views').append(lensBtn)
 let last=-2,state,position
 function localize(){
  followBtn.replaceChildren(icon('Scan'),tr('跟随','Follow'))
  note.replaceChildren(icon('List'),tr('图解','Notes'))
  tourBtn.replaceChildren(icon('Volume2'),tr('全程讲解','Full tour'))
  lab(followBtn,tr('自动跟随讲解运镜，拖动可接管','Follow the camera. Drag to take over.'))
  lab(note,tr('查看图解、回听与自测','Open diagrams, replay and quiz'))
  lab(inset,tr('放大图解','Open diagram'))
 }
 function update(o,t){
  state=o;position=t
  ribbon.hidden=ui.mode<0||ui.chosen.size>0||ui.guided
  if(!ribbon.hidden)txt(ribbon,ui.trial?lesson.demos[ui.mode][tr(3,4)]:o.cue[tr(2,3)])
  const m=ui.mode,chapter=lesson.demos[m]
  on(followBtn,!!ui.follow)
  lensBtn.hidden=!(eye&&m===6)
  if(!lensBtn.hidden){on(lensBtn,o.correct);txt(lensBtn,o.correct?tr('摘眼镜','Remove'):tr('戴眼镜','Correct'))}
  if(last!==m){
   last=m
   if(m>=0&&ui.guided){
    const node=$('demo-'+m),strip=$('demos')
    if(node&&strip.scrollWidth>strip.clientWidth)strip.scrollLeft=node.offsetLeft-strip.offsetLeft-8
   }
  }
  if(ui.mode>=0&&ui.trial===false&&ui.chosen.size===0&&!ui.guided)txt($('story').lastChild,o.cue[tr(2,3)])
  if(!$('details').open&&inset.offsetWidth)txt(heading,chart(chartEl,eye,o,t,tr))
 }
 function noteDetails(root,active){
  if(active)return
  const m=ui.mode<0?0:ui.mode
  const d=lesson.demos[m]
  const cn=el('canvas');cn.width=560;cn.height=178
  const box=el('div',null,'study')
  root.append(box)
  if(state)box.append(el('strong',chart(cn,eye,state,position,tr)),cn)
  root.append(el('h3',read(d)),el('p',d[tr(3,4)]))
  root.append(el('h3',tr('点一句，回听并看对应位置','Replay a step with the model')))
  for(const [j,cue] of lesson.cues[m].entries()){
   const b=btn(cue[tr(2,3)],()=>{$('details').close();speak(m,j)})
   b.prepend(icon('Volume2'));b.className='quote'
   root.append(b)
  }
  const item=quiz[ID][m],row=el('div',null,'answers'),result=el('p')
  result.setAttribute('aria-live','polite')
  root.append(el('h3',tr('想一想 · ','Test yourself · ')+read(item)),row,result)
  for(let k=0;k<2;k++){
   const b=btn(item[2+2*k+tr(0,1)],()=>{
    const ok=k===item[6]
    b.dataset.right=ok
    txt(result,(ok?tr('答对了。','Correct. '):tr('再试试。','Try again. '))+d[tr(3,4)])
   })
   row.append(b)
  }
  const nav=el('div',null,'answers')
  for(const j of [m-1,m+1])if(lesson.demos[j])nav.append(btn((j<m?'‹ ':'')+read(lesson.demos[j])+(j>m?' ›':''),()=>{$('details').close();go(j)}))
  root.append(nav,el('h3',tr('模型与比例','Scale and scope')),el('p',read(lesson.scope)))
 }
 return {localize,update,note:noteDetails,corrected:()=>!!state?.correct,freeze(k){
  if(!state)return
  if(!eye&&state.m!==6){
   if(k==='amp')ui.params.freq=Math.max(125,Math.round(state.freq/25)*25)
   else ui.params.amp=Math.round(state.amp)
  }
  if(eye&&state.m===6)ui.params.correct=state.correct
 }}
}

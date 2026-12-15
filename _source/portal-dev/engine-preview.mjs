import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const server=createServer((q,r)=>{r.setHeader('Content-Type','text/html; charset=utf-8');r.end(readFileSync('built-'+(q.url==='/turbo'?'turbo':'motor')+'/index.html'))})
await new Promise(done=>server.listen(0,'127.0.0.1',done));server.unref()
import {mkdirSync,writeFileSync} from 'node:fs'
const gpu=process.env.GPU==='1',art=process.argv.includes('--covers')
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:[gpu?'--enable-unsafe-swiftshader':'--disable-webgl','--disable-dev-shm-usage']})
const path='checks/engines';mkdirSync(path,{recursive:true})
try{
 for(const id of ['motor','turbo']){
  const page=await browser.newPage({viewport:{width:art?1900:1320,height:art?1280:828},reducedMotion:'reduce',locale:'zh-CN'})
  page.on('pageerror',e=>console.log(e.message.slice(0,180)))
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,160))})
  if(art)await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return get.call(this,t,t==='webgl2'?{...o,preserveDrawingBuffer:true}:o)}})
  await page.goto('http://127.0.0.1:'+server.address().port+'/'+id)
  await page.locator('#loading').waitFor({state:'hidden',timeout:10000})
  const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  await wait()
  if(art){
   const result=await page.evaluate(()=>{
    const view=document.querySelector('#view'),w=view.width,h=view.height
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
    const ctx=canvas.getContext('2d');ctx.drawImage(view,0,0)
    const buf=ctx.getImageData(0,0,w,h).data;let left=w,right=0,top=h,bottom=0
    for(let i=3;i<buf.length;i+=4)if(buf[i]>12){
     const j=i>>2,x=j%w,y=(j/w)|0
     left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
    }
    if(left>=right)throw Error('Empty cover')
    const crop=document.createElement('canvas'),W=right-left+12,H=bottom-top+12,k=Math.min(1,1040/Math.max(W,H))
    crop.width=Math.round(W*k);crop.height=Math.round(H*k)
    const c=crop.getContext('2d');c.imageSmoothingQuality='high'
    c.drawImage(canvas,left-6,top-6,W,H,0,0,crop.width,crop.height)
    return crop.toDataURL('image/webp',.91).split(',')[1]
   })
   writeFileSync('art/'+id+'0.webp',Buffer.from(result,'base64'))
  }else{
   const snap=async k=>{await wait();await page.screenshot({path:path+'/'+id+'-'+k+(gpu?'-gpu':'')+'.jpg',quality:90})}
   const click=async i=>page.locator('#'+i).click({timeout:5000})
   await snap('start')
   if(!process.argv.includes('--quick')){
    await click('demo-1');await click('play');await snap('demo')
    await click('clear');await click('fit');await click('separate');await snap('split')
    await click('restore');await click('outside');await snap('outside')
    await click('section')
    await page.setViewportSize({width:390,height:844});await snap('phone')
    await click('demo-0');await click('play');await snap('selected')
    await page.setViewportSize({width:844,height:390});await snap('wide')
   }
  }
  await page.close()
 }
}finally{server.close();await browser.close()}

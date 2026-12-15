import { chromium } from 'playwright-core'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
const page=await browser.newPage({viewport:{width:Number(process.argv[2])||1440,height:Number(process.argv[3])||900},deviceScaleFactor:Number(process.env.DPR||1)})
page.setDefaultTimeout(12000)
page.on('console',m=>console.log(m.type(),m.text().slice(0,900)))
page.on('pageerror',e=>console.error(e))
await page.goto('http://127.0.0.1:3000/')
await page.waitForTimeout(1000)
console.log(await page.locator('#loading').isVisible(),await page.locator('.pin:visible').count())
async function shot(file){
  await page.waitForTimeout(430)
  await page.screenshot({path:'/tmp/'+page.viewportSize().width+'-'+file+'.png',timeout:20000})
}
await shot('main')
if(!await page.locator('#loading').isVisible()){
for(const op of process.argv.slice(4)){
  if(op.startsWith('move')) {
    const [,x,y]=op.split('_')
    await page.mouse.move(500,190)
    await page.mouse.down()
    await page.mouse.move(500+Number(x),190+Number(y))
    await page.mouse.up()
  }
  else if(op.startsWith('p_')) {
    await page.locator('.pin[data-id="'+op.slice(2)+'"]').click()
  }else if(op.startsWith('d_')) {
    await page.locator('button[data-detail="'+op.slice(2)+'"]').click()
  }else if(op.startsWith('r_')){
    await page.locator('#list-btn').click()
    await page.locator('.row[data-id="'+op.slice(2)+'"]').click()
    await page.locator('#done').click()
  }else if(!isNaN(Number(op)))await page.locator('#explosion').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},Number(op))
  else await page.locator('#'+op).click()
  await page.mouse.move(5,85)
  await shot(op)
}
}
}finally{await browser.close()}

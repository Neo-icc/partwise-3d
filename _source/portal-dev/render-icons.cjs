// Optional brand update. Normal builds use the checked-in files in art/.
const {readFileSync, writeFileSync, mkdtempSync, rmSync} = require('node:fs')
const {tmpdir} = require('node:os')
const {join} = require('node:path')
const {execFileSync} = require('node:child_process')
const sharp = require('sharp')
process.chdir(__dirname)
async function render(){
  const home=readFileSync('index.tpl','utf8')
  const path=home.match(/<div class="brand"><svg [^>]*><path d="([^"]+)"/)[1]
  const color=home.match(/--accent:(#[\da-f]{6})/i)[1]
  const mark='<path d="'+path+'" fill="'+color+'"/>'
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">'+mark+'</svg>\n'
  writeFileSync('art/favicon.svg',svg)
  const tile='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="white"/><g transform="translate(6 5.5)">'+mark+'</g></svg>'
  const sizes=[16,24,32,48,64]
  const frames=[]
  for(const size of [...sizes,180,192,512]){
    const mobile=size>64
    const source=Buffer.from(mobile?tile:svg)
    const image=sharp(source,{density:2304}).resize(size,size,{kernel:'lanczos3'})
    const bytes=await (mobile?image.removeAlpha():image).png({compressionLevel:9}).toBuffer()
    if(!mobile)frames.push(bytes)
    if(mobile||size===16||size===32)writeFileSync('art/'+(size===180?'apple-touch-icon':'partwise-'+size)+'.png',bytes)
  }
  // Keep 32-bit DIB frames for Windows shell shortcuts as well as browsers.
  const tmp=mkdtempSync(join(tmpdir(),'partwise-ico-'))
  try{
    const images=frames.map((bytes,i)=>{
      const file=join(tmp,sizes[i]+'.png')
      writeFileSync(file,bytes)
      return file
    })
    execFileSync('magick',[...images,'-depth','8','-strip','art/favicon.ico'])
    const ico=readFileSync('art/favicon.ico')
    if(ico.readUInt16LE(4)!==sizes.length)throw Error('Missing ICO resolutions')
  }finally{rmSync(tmp,{recursive:true})}
}
render().catch(e=>{console.error(e);process.exitCode=1})

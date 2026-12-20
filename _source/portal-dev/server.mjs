import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {iconFiles,iconTypes} from './icons.mjs'
export async function local(){
 const files=Object.fromEntries(['index.html','bicycle.html','heart.html','topics.js','bicycle.webp','heart.webp','motor.html','turbo.html','camera.html','motor.webp','turbo.webp','camera.webp','plane.html','rocket.html','emotion.html','plane.webp','rocket.webp','emotion.webp','eye.html','ear.html','eye.webp','ear.webp'].map(n=>[n,readFileSync('../partwise-3d/'+n)]))
 for(const topic of ['bicycle','heart','motor','turbo','camera','plane','rocket','emotion','eye','ear'])for(const language of ['zh','en']){
  const name='voice-'+topic+'-'+language+'.mp3'
  files[name]=readFileSync('../partwise-3d/'+name)
 }
 for(const name of iconFiles)files[name]=readFileSync('../partwise-3d/'+name)
 files['all.html']=readFileSync('../Partwise-3D.html')
 const server=createServer((req,res)=>{
   const path=req.url.split('?')[0].split('/').at(-1)||'index.html'
   if(!Object.hasOwn(files,path)){res.writeHead(404);res.end();return}
   const type=iconTypes[path.split('.').at(-1)]||(path.endsWith('.mp3')?'audio/mpeg':path.endsWith('.js')?'text/javascript; charset=utf-8':path.endsWith('.webp')?'image/webp':'text/html; charset=utf-8')
   res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'})
   res.end(files[path])
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 server.unref()
 return {server,url:'http://127.0.0.1:'+server.address().port+'/partwise-3d/'}
}

import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
// Serve just the standalone page. No build service, public host or other assets.
export async function serve(){
 const html=await readFile('dist/index.html')
 const server=createServer((req,res)=>{
   if(req.url!=='/'){res.writeHead(404);res.end();return}
   res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'})
   res.end(html)
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 server.unref()
 return {url:'http://127.0.0.1:'+server.address().port+'/',server}
}

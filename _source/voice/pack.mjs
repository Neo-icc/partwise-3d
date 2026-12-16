import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const file=p=>new URL(p,import.meta.url)
const read=p=>readFileSync(file(p),'utf8')
export function voiceBook(topic){
 const lines=read(topic+'.txt').trim().split(/\r?\n/).map(l=>l.split('|'))
 const files=[],book={topic,tracks:[]}
 for(const [i,lang] of ['zh','en'].entries()){
  const id=topic+'-'+lang, name='voice-'+id+'.mp3'
  const path=file('media/'+id+'.mp3')
  // In the GitHub checkout the production mp3 files live at repository root.
  const bytes=readFileSync(existsSync(path)?path:file('../../'+name))
  const sha=createHash('sha256').update(bytes).digest('hex').slice(0,12)
  const table=JSON.parse(read('media/'+id+'.json')),clips={}
  for(const row of lines){
   const [offset,length,segs]=table[row[0]]
   if(!row[i+1]||length<=0||clips[row[0]])throw Error('Invalid narration '+id+' '+row[0])
   const clip=[row[i+1],offset/24000,length/24000]
   if(Array.isArray(segs)&&segs.length)clip.push(segs)
   clips[row[0]]=clip
  }
  files.push(bytes.toString('base64'))
  book.tracks.push({name,sha,clips})
 }
 const script=(id,data)=>'<script type="application/json" id="'+id+'">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>'
 return script('voice-book',book)+script('voice-files',files)
}
export function narrate(topic){
 return {name:'partwise-voice-'+topic,transformIndexHtml:{order:'post',handler:html=>html.replace('</body>',()=>voiceBook(topic)+'</body>')}}
}
const fileTag=/<script type="application\/json" id="voice-files">([^<]+)<\/script>/
export function onlineAudio(html,dir){
 const book=JSON.parse(html.match(/<script type="application\/json" id="voice-book">([^<]+)<\/script>/)[1])
 const files=JSON.parse(html.match(fileTag)[1])
 book.tracks.forEach(({name},i)=>writeFileSync(dir+name,Buffer.from(files[i],'base64')))
 return html.replace(fileTag,'')
}

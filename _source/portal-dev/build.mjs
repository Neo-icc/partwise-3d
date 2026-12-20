import {onlineAudio} from '../voice/pack.mjs'
import {writeIcons,onlineIcons} from './icons.mjs'
import * as icons from 'lucide'
import {readFileSync,writeFileSync} from 'node:fs'
const site='../partwise-3d/'
const text=p=>readFileSync(p,'utf8')
const svg=x=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[x].map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const art=x=>'data:image/webp;base64,'+readFileSync('art/'+x+'.webp').toString('base64')
const nav=text('nav.tpl')+text('mobile.tpl').replace(/@@(\w+)@@/g,(_,k)=>svg(k))
const license='<script type="text/plain" id="icon-license">'+text('../node_modules/lucide/LICENSE')+'</script>'
const home=text('index.tpl').replace(/@@(\w+)@@/g,(_,k)=>/^(bike|heart)\d$/.test(k)?art(k):svg(k)).replace('</body>',()=>license+'</body>').replace('</style>',`.card[aria-busy="true"] .open svg{display:none}.card[aria-busy="true"] .open:after{content:'';width:14px;height:14px;border-radius:50%;border:2px solid #fff5;border-top-color:#fff;animation:load .7s linear infinite}@keyframes load{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.card[aria-busy="true"] .open:after{animation:none}}</style>`)
const metrics=text('metrics.tpl')
const community=text('community.tpl').replace(/@@(\w+)@@/g,(_,name)=>svg(name))
writeIcons(site)
const liveDoc=(doc,extra='')=>onlineIcons(doc).replace('</body>',()=>metrics+extra+'</body>')
writeFileSync(site+'index.html',liveDoc(home,community))
const apps={}
for(const [id,file,key] of [['bicycle','portal-dev/built-bike/index.html','separate'],['heart','portal-dev/built-heart/index.html','cut']]){
 const raw=text('../'+file)
 const doc=raw.replace(/<div class="brand">[\s\S]*?<\/div>/,title=>'<a id="to-library" href="index.html">'+title+'<span class="go-library">'+svg('ArrowLeft')+'<span id="library-name">返回首页</span></span></a>')
 .replace('</body>',()=>nav.replace('@@inside@@',key)+'</body>')
 if(!doc.includes('id="to-library"')||doc.includes('@@inside@@'))throw Error(id)
 apps[id]=doc
 writeFileSync(site+id+'.html',liveDoc(onlineAudio(doc,site)))
}
for(const id of ['motor','turbo','camera','plane','rocket','emotion','eye','ear']){
 const raw=text('built-'+id+'/index.html')
 apps[id]=raw
 const web=liveDoc(onlineAudio(raw,site))
 // Remove trailing blanks in generated GLSL snippets on new pages.
 writeFileSync(site+id+'.html',id==='eye'||id==='ear'?web.replace(/[ \t]+$/gm,''):web)
 writeFileSync(site+id+'.webp',readFileSync('art/'+id+'0.webp'))
}
const embedded=JSON.stringify(apps).replace(/</g,'\\u003c')
const config=text('topics.js')
writeFileSync(site+'topics.js',config)
writeFileSync(site+'bicycle.webp',readFileSync('art/bike0.webp'))
writeFileSync(site+'heart.webp',readFileSync('art/heart0.webp'))
const offlineTopics=Object.keys(apps).reduce((result,id)=>result.replace(id+'.webp',art((id==='bicycle'?'bike':id)+'0')),config)
const standalone=home.replace(/<script src="topics\.js[^"]*"><\/script>/,()=>'<script data-topics>'+offlineTopics+'</script>').replace('<script>',()=>'<script id="models" type="application/json">'+embedded+'</script><script>')
if(!standalone.includes('id="models"'))throw Error('No data')
writeFileSync('../Partwise-3D.html',standalone)
console.log('Model library',home.length,apps.bicycle.length,apps.heart.length,standalone.length)

import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'

// A conventional ICO for /favicon.ico requests, real PNGs for favorites,
// and opaque, padded touch icons. All URLs resolve from the site's own folder.
const sizes=[16,32,192,512]
export const iconAssets=['favicon.ico','favicon.svg',...sizes.map(n=>'partwise-'+n+'.png'),'apple-touch-icon.png']
export const iconFiles=[...iconAssets,'site.webmanifest']
export const iconTypes={ico:'image/x-icon',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json'}
const data=Object.fromEntries(iconAssets.map(name=>[name,readFileSync(new URL('art/'+name,import.meta.url))]))
const version=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12)
const href=name=>'./'+name+'?v='+version(data[name])
const icons=sizes.filter(n=>n>=192).map(n=>({src:href('partwise-'+n+'.png'),sizes:n+'x'+n,type:'image/png'}))
data['site.webmanifest']=Buffer.from(JSON.stringify({
 name:'Partwise · 万物如何运作', short_name:'Partwise', start_url:'./', scope:'./',
 display:'browser', background_color:'#ffffff', theme_color:'#f7f8fa', icons
},null,2)+'\n')
export const headIcons=[
 '<link rel="icon" type="image/x-icon" href="'+href('favicon.ico')+'">',
 '<link rel="icon" type="image/svg+xml" sizes="any" href="'+href('favicon.svg')+'">',
 ...[32,16].map(n=>'<link rel="icon" type="image/png" sizes="'+n+'x'+n+'" href="'+href('partwise-'+n+'.png')+'">'),
 '<link rel="apple-touch-icon" sizes="180x180" href="'+href('apple-touch-icon.png')+'">',
 '<link rel="manifest" href="'+href('site.webmanifest')+'">'
].join('\n')
export function writeIcons(dir){
 for(const file of iconFiles)writeFileSync(dir+file,data[file])
}
export function onlineIcons(html){
 const tag=/<link rel="icon" href="data:image\/svg\+xml,[^"]+">/
 if(!tag.test(html))throw Error('No standalone icon to replace')
 return html.replace(tag,()=>headIcons)
}

import {narrate} from '../voice/pack.mjs'
import {build} from 'vite'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {viteSingleFile} from 'vite-plugin-singlefile'
const root=fileURLToPath(new URL('.',import.meta.url))
const licenses=['three','lucide','@fontsource-variable/inter'].map(key=>key+'\n'+readFileSync(resolve(root,'../node_modules',key,'LICENSE'),'utf8')).join('\n\n')
for(const id of (process.env.TOPICS||'plane rocket emotion eye ear').split(' ')){
 await build({root,configFile:false,logLevel:'error',define:{__LESSON__:JSON.stringify(id)},
 resolve:{alias:{'$machine':resolve(root,id+'.js')}},
 plugins:[viteSingleFile(),narrate(id),{name:'notices',transformIndexHtml:{order:'post',handler:html=>html.replace('</body>',()=>'<script type="text/plain" id="licenses">'+licenses+'</script></body>')}}],
 build:{outDir:resolve(root,'../portal-dev/built-'+id),emptyOutDir:true,target:'es2022'}})
 console.log('Built',id)
}

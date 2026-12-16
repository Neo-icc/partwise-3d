import {narrate} from '../voice/pack.mjs'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

function includeLicenses() {
  const notices=['three','lucide','@fontsource-variable/inter']
    .map(name=>name+'\n'+readFileSync('node_modules/'+name+'/LICENSE','utf8'))
    .join('\n\n')
  return {
    name:'viewer-licenses',
    transformIndexHtml:{
      order:'post',
      handler(html) {
        return html.replace('</body>',()=>'<script type="text/plain" id="third-party-licenses">\n'+notices+'\n</script>\n</body>')
      }
    }
  }
}

export default defineConfig({
  plugins:[{name:'cardiac-data',enforce:'pre',load(id){
    if(id.endsWith('.bin?cast'))return 'export default '+JSON.stringify('data:application/octet-stream;base64,'+readFileSync(id.slice(0,-5)).toString('base64'))
  }},viteSingleFile(),narrate('heart'),includeLicenses()],
  build:{target:'es2022'},
  server:{allowedHosts:['.chatgpt.site']},
  preview:{allowedHosts:['.chatgpt.site']}
})

import {narrate} from './voice/pack.mjs'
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
  plugins:[viteSingleFile(),narrate('bicycle'),includeLicenses()],
  build:{target:'es2022'},
  server:{allowedHosts:['.chatgpt.site']},
  preview:{allowedHosts:['.chatgpt.site']}
})

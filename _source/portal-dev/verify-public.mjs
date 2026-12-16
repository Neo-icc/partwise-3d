import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { local } from './server.mjs'
import {iconFiles,iconTypes,headIcons} from './icons.mjs'

// A fresh client with no signed-in browser state must get the actual model files.
const fixture = process.env.LIVE_BASE ? null : await local()
const base = new URL(process.env.LIVE_BASE || fixture.url)
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
try {
  if (!fixture) {
    assert.equal(base.protocol, 'https:')
    assert.equal(base.hostname, 'neo-icc.github.io')
    assert.equal(base.pathname, '/partwise-3d/')
    assert.equal(base.search + base.hash + base.username + base.password, '')
  }
  console.log(fixture ? 'LOCAL REHEARSAL' : 'PUBLIC', base.href)
  const audio=[]
  for(const topic of ['bicycle','heart','motor','turbo','camera']){
    const html=await readFile(new URL('../partwise-3d/'+topic+'.html',import.meta.url),'utf8')
    const {tracks}=JSON.parse(html.match(/<script type="application\/json" id="voice-book">([^<]+)<\/script>/)[1])
    for(const {name,sha} of tracks)audio.push(name+'?v='+sha)
  }
  assert.equal(audio.length,10)
  const manifest=JSON.parse(await readFile(new URL('../partwise-3d/site.webmanifest',import.meta.url)))
  const versioned=[...Array.from(headIcons.matchAll(/href="\.\/([^"]+)"/g),m=>m[1]),...manifest.icons.map(i=>i.src.slice(2))]
  assert.deepEqual(new Set(versioned.map(path=>path.split('?')[0])),new Set(iconFiles))
  for (const name of [...iconFiles,...versioned,...audio,'', 'index.html', 'topics.js', 'topics.js?v=5', 'bicycle.webp', 'heart.webp','motor.html','turbo.html','camera.html','motor.webp','turbo.webp','camera.webp', 'bicycle.html', 'heart.html']) {
    const file = name.split('?')[0] || 'index.html'
    const url = new URL(name, base)
    const source = await readFile(new URL('../partwise-3d/' + file, import.meta.url))
    const response = await fetch(url, {
      credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(45000),
      headers: {Origin:'null'}
    })
    assert.equal(response.status, 200, file + ' returned HTTP ' + response.status)
    const mime = response.headers.get('content-type')?.split(';')[0]
    const expected = file.endsWith('.mp3') ? ['audio/mpeg','audio/mp3'] : file.endsWith('.html') ? ['text/html'] : file.endsWith('.webp') ? ['image/webp'] : ['text/javascript', 'application/javascript']
    const ext=file.split('.').at(-1)
    const accepted=ext==='ico'?['image/x-icon','image/vnd.microsoft.icon']:ext==='webmanifest'?['application/manifest+json','application/json']:iconTypes[ext]?[iconTypes[ext]]:expected
    assert.ok(accepted.includes(mime), file + ' returned ' + mime)
    const body = Buffer.from(await response.arrayBuffer())
    assert.equal(digest(body), digest(source), 'Unexpected file version at ' + url.href)
    if(ext==='html')assert(body.toString('utf8').split('</head>')[0].includes(headIcons),file)
    if(versioned.includes(name))assert.equal(url.searchParams.get('v'),digest(body).slice(0,12))
    console.log(name || '/', response.status, mime, body.length, digest(body), 'CORS', response.headers.get('access-control-allow-origin') ?? 'absent')
  }
  console.log('PASS: directory, all 30 site files, versioned links and content types match the release')
} finally {
  fixture?.server.close()
}

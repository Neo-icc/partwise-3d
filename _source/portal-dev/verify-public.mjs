import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { local } from './server.mjs'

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
  for(const topic of ['bicycle','heart','motor','turbo']){
    const html=await readFile(new URL('../partwise-3d/'+topic+'.html',import.meta.url),'utf8')
    const {tracks}=JSON.parse(html.match(/<script type="application\/json" id="voice-book">([^<]+)<\/script>/)[1])
    for(const {name,sha} of tracks)audio.push(name+'?v='+sha)
  }
  assert.equal(audio.length,8)
  for (const name of [...audio,'', 'index.html', 'topics.js', 'topics.js?v=4', 'bicycle.webp', 'heart.webp','motor.html','turbo.html','motor.webp','turbo.webp', 'bicycle.html', 'heart.html']) {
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
    assert.ok(expected.includes(mime), file + ' returned ' + mime)
    const body = Buffer.from(await response.arrayBuffer())
    assert.equal(digest(body), digest(source), 'Unexpected file version at ' + url.href)
    console.log(name || '/', response.status, mime, body.length, digest(body), 'CORS', response.headers.get('access-control-allow-origin') ?? 'absent')
  }
  console.log('PASS: directory entry point and all 18 site files match the release')
} finally {
  fixture?.server.close()
}

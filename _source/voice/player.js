import './voice.css'
import {plan} from './tours.js'

const $ = (id) => document.getElementById(id)
const playKeys = '#play,#motion,#quick,#quick-play'
const cameraKeys = '#zin,#zout,#in,#out,#fit,#zoom-in,#zoom-out,#reset,#home'
const words = {
  idle: ['讲解', 'Explain'], loading: ['取消', 'Cancel'], playing: ['停止', 'Stop'], paused: ['停止', 'Stop'],
  loadingText: ['正在加载讲解…', 'Loading narration…'],
  stop: ['停止讲解', 'Stop explanation'], cancel: ['取消加载讲解', 'Cancel loading narration'],
  silent: ['语音暂不可用，正在显示字幕', 'Audio unavailable · showing captions'],
}
const speaker = '<path d="M11 4 5.5 9H2v6h3.5l5.5 5z"/><path d="M15 8a6 6 0 0 1 0 8m3.6-11.6a11 11 0 0 1 0 15.2"/>'
const square = '<rect x="5.6" y="5.6" width="12.8" height="12.8" rx="2.6" fill="currentColor" stroke="none"/>'
const GAP = 0.06
const LEAD = 0.08

export function installVoice({context, begin}) {
  const book = JSON.parse($('voice-book').textContent)
  const area = $('stage') || $('area') || $('usable')
  const tools = $('tools') || document.querySelector('.tools')
  const button = document.createElement('button')
  button.type = 'button'; button.id = 'explain'
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24">' + speaker + '</svg><span></span>'
  tools.prepend(button)
  const line = document.createElement('div')
  line.id = 'voice-caption'; line.hidden = true
  line.setAttribute('aria-live', 'off'); line.setAttribute('dir', 'auto')
  $('app').append(line)
  let audio, cache, run = null
  const language = () => document.documentElement.lang.startsWith('en') ? 1 : 0

  function paint(state) {
    const lang = language(), label = state === 'idle' ? 'idle' : state === 'loading' ? 'cancel' : 'stop'
    button.title = words[label][lang]
    button.setAttribute('aria-label', button.title)
    button.setAttribute('aria-pressed', String(state !== 'idle'))
    button.dataset.state = state
    button.firstChild.innerHTML = state === 'idle' ? speaker : square
    button.lastChild.textContent = words[state][lang]
  }
  paint('idle')
  new MutationObserver(() => { stop(); paint('idle') }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })

  function align() {
    if (!run || line.hidden) return
    const box = area.getBoundingClientRect()
    const x = Math.max(7, box.left), right = Math.min(innerWidth - 7, box.right)
    line.style.maxWidth = Math.min(right - x, 625) + 'px'
    line.style.left = (x + right) / 2 + 'px'
    const reserved = parseFloat(getComputedStyle(area).marginBottom) || 0
    line.style.top = Math.min(innerHeight - 8, box.bottom + reserved - 5) + 'px'
    line.classList.toggle('small', box.width < 475 || box.height < 310)
  }
  const observer = new ResizeObserver(align)
  observer.observe(area)
  window.addEventListener('resize', align)
  function caption(s) {
    if (line.hidden) { line.hidden = false; align() }
    if (line.textContent !== s) line.textContent = s
  }

  async function buffer(session) {
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) throw Error('No audio context')
    if (!audio || audio.state === 'closed') {
      try { audio = new C({ sampleRate: 24000 }) } catch { audio = new C() }
    }
    await audio.resume()
    if (cache?.lang === session.lang) return cache.buffer
    if (run !== session) return
    const track = book.tracks[session.lang]
    const offline = $('voice-files')
    let bytes
    if (offline) {
      const encoded = JSON.parse(offline.textContent)[session.lang]
      const binary = atob(encoded), data = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) data[i] = binary.charCodeAt(i)
      bytes = data.buffer
    } else {
      const res = await fetch(track.name + '?v=' + track.sha, { credentials: 'omit', signal: session.cancel.signal })
      if (!res.ok) throw Error('Audio HTTP ' + res.status)
      bytes = await res.arrayBuffer()
    }
    if (session.cancel.signal.aborted) return
    const decoded = await audio.decodeAudioData(bytes)
    const end = Math.max(...Object.values(track.clips).map(([, s, d]) => s + d))
    if (decoded.duration + 0.04 < end) throw Error('Incomplete audio')
    if (run === session) cache = { lang: session.lang, buffer: decoded }
    return decoded
  }

  function stop() {
    if (!run) return
    const s = run
    run = null
    s.cancel.abort(); clearTimeout(s.timeout); cancelAnimationFrame(s.frame)
    if (s.sources) for (const src of s.sources) { try { src.stop() } catch {} try { src.disconnect() } catch {} }
    line.hidden = true; line.textContent = ''
    delete button.dataset.cue; delete button.dataset.audio
    button.style.removeProperty('--arc')
    $('app').classList.remove('speaking')
    s.model?.finish(s.manual)
    paint('idle')
    if (audio?.state === 'running') audio.suspend().catch(() => {})
  }
  function time(s) { return s.sound ? audio.currentTime : performance.now() / 1000 }

  // Each clip may carry server-side word/sentence timestamps [text,start,end] relative to the clip.
  function segments(it) {
    if (Array.isArray(it.segs) && it.segs.length) {
      const out = []; let last = 0
      for (const seg of it.segs) {
        if (!Array.isArray(seg) || !seg[0]) continue
        const st = Math.max(last, Number(seg[1]) || 0), en = Math.max(st, Number(seg[2]) || st)
        out.push({ text: String(seg[0]), start: st, end: en })
        last = st
      }
      if (out.length) return out
    }
    return [{ text: it.text, start: 0, end: it.dur }]
  }

  // The whole spoken sequence is scheduled up front on the Web Audio clock, so clip joins are sample-accurate.
  function build(s) {
    const track = book.tracks[s.lang]
    let at = LEAD
    s.items = []
    for (const step of s.steps) {
      const clip = track.clips[step.key]
      if (!clip) continue
      const [text, start, dur, segs] = clip
      s.items.push({ step, text, start, dur, segs: Array.isArray(segs) && segs.length ? segs : null, at })
      at += dur + GAP
    }
  }
  function activate(s, idx) {
    const it = s.items[idx]; if (!it) return
    s.active = idx
    s.segs = segments(it)
    button.dataset.cue = it.step.key
    s.model.cue(it.step, s.manual)
  }
  function advance(s) {
    if (run !== s || s.paused || !s.items.length) return
    const now = time(s), rel = now - s.t0
    const dt = Math.max(0, Math.min(0.18, now - s.previous))
    s.previous = now
    while (s.active + 1 < s.items.length && rel >= s.items[s.active + 1].at - 0.012) activate(s, s.active + 1)
    const idx = Math.max(0, s.active), it = s.items[idx]
    const local = rel - it.at, p = Math.max(0, Math.min(1, local / it.dur))
    s.index = idx
    let seg = s.segs[0]
    for (const sg of s.segs) { if (local >= sg.start - 0.012) seg = sg; else break }
    caption(s.sound ? seg.text : words.silent[s.lang] + ' · ' + seg.text)
    button.style.setProperty('--arc', ((idx + p) / s.items.length * 360).toFixed(1) + 'deg')
    s.model.frame(it.step, p, dt, s.manual)
    const last = s.items[s.items.length - 1]
    if (idx === s.items.length - 1 && rel >= last.at + last.dur + 0.16) { stop(); return }
    s.frame = requestAnimationFrame(() => advance(s))
  }
  function pause() {
    const s = run
    if (!s?.model) { stop(); return }
    if (s.paused) {
      if (s.sound) audio.resume().catch(stop); else s.t0 += time(s) - s.pausedAt
      s.paused = false; s.previous = time(s); s.model.play(true); paint('playing'); advance(s)
    } else {
      s.paused = true; s.pausedAt = time(s); cancelAnimationFrame(s.frame)
      if (s.sound) audio.suspend().catch(stop)
      s.model.play(false); paint('paused')
    }
  }
  async function start() {
    const input = { topic: book.topic, ...context() }
    const s = run = { index: -1, active: -1, steps: input.steps ?? plan(input), lang: language(), manual: false, cancel: new AbortController() }
    paint('loading'); caption(words.loadingText[s.lang])
    try {
      s.sound = await Promise.race([buffer(s), new Promise((_, reject) => { s.timeout = setTimeout(() => reject(Error('Narration timeout')), 18000) })])
    } catch { s.cancel.abort(); s.sound = null }
    clearTimeout(s.timeout)
    if (run !== s) return
    button.dataset.audio = s.sound ? 'recorded' : 'captions'
    $('app').classList.add('speaking')
    s.model = begin(input)
    paint('playing')
    build(s)
    if (!s.items.length) { stop(); return }
    const t = time(s)
    s.t0 = t; s.previous = t; s.paused = false; s.sources = []
    if (s.sound) {
      for (const it of s.items) {
        const src = audio.createBufferSource()
        src.buffer = s.sound
        src.connect(audio.destination)
        try { src.start(t + it.at, it.start, it.dur) } catch {}
        s.sources.push(src)
      }
    }
    activate(s, 0)
    advance(s)
  }

  button.onclick = () => { if (run) stop(); else start().catch((e) => { stop(); console.error(e) }) }
  document.addEventListener('click', (e) => {
    if (!run || button.contains(e.target) || e.target.closest('#sfx')) return
    if (e.target.closest('#follow')) { run.manual = !run.manual; return }
    if (e.target.closest(playKeys)) { e.preventDefault(); e.stopImmediatePropagation(); pause() }
    else if (e.target.closest(cameraKeys) && !(book.topic === 'heart' && e.target.closest('#reset'))) { run.manual = true }
    else if (e.target.closest('button,a,input,select')) stop()
  }, true)
  document.addEventListener('keydown', (e) => {
    if (!run) return
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); stop() }
    else if (e.code === 'Space' && !e.target.closest('input,button,a,select')) { e.stopImmediatePropagation(); e.preventDefault(); pause() }
    else if (e.key.startsWith('Arrow')) { if (e.target === $('view')) run.manual = true; else stop() }
  }, true)
  document.addEventListener('pointerdown', (e) => { if (run && e.target.matches('input,select')) stop() }, true)
  for (const type of ['input', 'change']) document.addEventListener(type, (e) => {
    if (run && e.target.matches('input,select')) { const value = e.target.value; stop(); e.target.value = value }
  }, true)
  for (const type of ['pointerdown', 'wheel']) $('view').addEventListener(type, () => { if (run) run.manual = true }, { passive: true })
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  window.addEventListener('pagehide', stop)
  return { stop }
}

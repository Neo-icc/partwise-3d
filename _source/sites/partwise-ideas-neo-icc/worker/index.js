const sites = ['https://neo-icc.github.io', 'https://alevelplan.com', 'https://www.alevelplan.com']
const encoder = new TextEncoder()
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/
const norm = title => title.normalize('NFKC').toLowerCase().replace(/[\s?？。！!，,、.·]+/gu,'')
const limit = 32
function fail(code, status=400) { throw Object.assign(new Error(code),{code,status}) }
function getAddress(request) {
  let host = request.headers.get('CF-Connecting-IP')?.trim().toLowerCase()
  if (!host || host==='2a06:98c0:3600::103' || !/^[0-9a-f.:]{3,45}$/.test(host)) return null
  try { return new URL('https://'+(host.includes(':')?'['+host+']':host)).hostname }
  catch { return null }
}
async function identify(request, env) {
  const addr = getAddress(request)
  if(!env.IP_PEPPER) fail('unavailable',503)
  if(!addr) return null
  const key = await crypto.subtle.importKey('raw',encoder.encode(env.IP_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  const hash = async category => Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(category+'|'+addr))),v=>v.toString(16).padStart(2,'0')).join('')
  const [visitor,voter] = await Promise.all([hash('visitor'),hash('voter')])
  const country = request.cf?.country || request.headers.get('CF-IPCountry') || ''
  const region = request.cf?.region || ''
  return {visitor,voter,country:/^[A-Z]{2}$/.test(country)&&country!=='XX'?country:'',region:region.slice(0,64)}
}
async function log(db, identity, data, now) {
  const {visitor,country,region} = identity
  const {id,visits,clicks} = data
  if (typeof id!=='string'||!uuid.test(id)||![0,1].includes(visits)||!Number.isInteger(clicks)||clicks<0||clicks>60||clicks+visits<1) fail('invalid')
  const event = visitor+':'+id
  // Count a transport retry once. The checks, upsert and idempotency marker commit together.
  await db.batch([
    db.prepare('DELETE FROM events WHERE rowid IN (SELECT rowid FROM events WHERE created<? LIMIT 200)').bind(now-3600000),
    db.prepare(`INSERT INTO visitors(key,country,region,visits,clicks)
      SELECT ?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM events WHERE event=?)
      AND (SELECT count(*) FROM events WHERE key=? AND created>=?) < 120
      ON CONFLICT(key) DO UPDATE SET visits=visits+excluded.visits,clicks=clicks+excluded.clicks,
      country=CASE WHEN excluded.country<>'' THEN excluded.country ELSE country END,
      region=CASE WHEN excluded.country<>'' THEN excluded.region ELSE region END`).bind(visitor,country,region,visits,clicks,event,visitor,now-60000),
    db.prepare(`INSERT OR IGNORE INTO events(event,key,created) SELECT ?,?,?
      WHERE (SELECT count(*) FROM events WHERE key=? AND created>=?) < 120`).bind(event,visitor,now,visitor,now-60000)
  ])
}
const sumSQL = 'SELECT count(*) AS visitors, coalesce(sum(visits),0) AS visits, coalesce(sum(clicks),0) AS clicks FROM visitors WHERE visits>0'
async function stats(db, n, identity) {
  const key=identity?.visitor||''
  const [summary,regions,people,mine]=await db.batch([
    db.prepare(sumSQL),
    db.prepare(`SELECT country,region,count(*) AS n,coalesce(sum(visits),0) AS visits,coalesce(sum(clicks),0) AS clicks FROM visitors WHERE visits>0 GROUP BY country,region ORDER BY clicks DESC,n DESC,country,region`),
    db.prepare(`SELECT substr(key,1,10) AS ref,visits,clicks FROM visitors WHERE visits>0 AND key<>? ORDER BY clicks DESC,visits DESC,key LIMIT ? OFFSET ?`).bind(key,limit+1,n),
    db.prepare('SELECT substr(key,1,10) AS ref,visits,clicks FROM visitors WHERE key=? AND visits>0').bind(key)
  ])
  return {summary:summary.results[0],regions:regions.results,mine:mine.results[0]||null,people:people.results.slice(0,limit),more:people.results.length>limit}
}
async function board(db, n, who, search) {
  const q = norm(search).slice(0,80)
  const {results} = await db.prepare(`SELECT i.id,i.title,i.reply,i.reply_en,count(v.voter) AS score,coalesce(max(v.voter=?),0) AS voted
    FROM ideas i LEFT JOIN votes v ON i.id=v.idea WHERE instr(i.normalized,?)>0
    GROUP BY i.id ORDER BY score DESC,i.id DESC LIMIT ? OFFSET ?`).bind(who,q,limit+1,n).all()
  return {items:results.slice(0,limit),more:results.length>limit}
}
async function suggest(db, voter, data, now) {
  if (typeof data.title!=='string') fail('invalid')
  const title=data.title.normalize('NFC').replace(/\s+/gu,' ').trim()
  const tid=norm(title)
  if (!tid||title.length>80||!/[\p{L}\p{N}]/u.test(title)||/[<>@\p{Cc}\p{Cf}]|https?:|www\.|\d{7,}|\b[a-z0-9-]+\.(com|cn|net|org|io|xyz)\b/iu.test(title.normalize('NFKC'))) fail('invalid')
  const [created,current,action]=await db.batch([
    db.prepare(`INSERT OR IGNORE INTO ideas(title,normalized,author,created) SELECT ?,?,?,?
      WHERE (SELECT count(*) FROM ideas WHERE author=? AND created>?)<5`).bind(title,tid,voter,now,voter,now-86400000),
    db.prepare('SELECT id FROM ideas WHERE normalized=?').bind(tid),
    db.prepare('INSERT OR IGNORE INTO votes(idea,voter) SELECT id,? FROM ideas WHERE normalized=?').bind(voter,tid)
  ])
  if(!current.results.length) fail('limit',429)
  return {id:current.results[0].id,result:created.meta.changes?'new':action.meta.changes?'matched':'already'}
}
async function vote(db,voter,{id,on}) {
  if(!Number.isSafeInteger(id)||id<=0)fail('invalid')
  // Older clients sent on:false to revoke a vote. Never let that become a new vote.
  if(on===false)fail('vote_locked',409)
  if(on!==undefined&&on!==true)fail('invalid')
  // The existing primary key (idea, voter) also protects concurrent tabs and retries.
  const [added,row]=await db.batch([
    db.prepare('INSERT OR IGNORE INTO votes(idea,voter) SELECT id,? FROM ideas WHERE id=?').bind(voter,id),
    db.prepare('SELECT count(*) AS score FROM votes WHERE idea=?').bind(id)
  ])
  const score=row.results[0].score
  if(!score)fail('missing',404)
  return {id,score,on:true,recorded:added.meta.changes===1}
}
export default {
  async fetch(req,env) {
    const url=new URL(req.url)
    const path=url.pathname.replace(/^\/api(?=\/)/,"")
    const headers={'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Vary':'Origin'}
    const reply=(data,status=200)=>Response.json(data,{status,headers})
    if(path==='/'||path==='/health')return reply({service:'Partwise · 万物如何运作',home:'https://alevelplan.com/'})
    const origin=req.headers.get('Origin')
    if(origin && !sites.includes(origin)) return reply({error:'origin'},403)
    if(origin) headers['Access-Control-Allow-Origin']=origin
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}})
    try {
      const db=env.DB,now=Date.now()
      const page=Number(url.searchParams.get('offset')||0)
      if(!Number.isSafeInteger(page)||page<0||page>1000000) fail('invalid')
      const identity=await identify(req,env)
      if(req.method==='GET') {
        if(path==='/stats') return reply(await stats(db,page,identity))
        if(path==='/ideas') return reply(await board(db,page,identity?.voter||'',url.searchParams.get('q')||''))
      }
      if(req.method!=='POST')fail('missing',404)
      if(!identity)fail('address',503)
      if(!/^(text\/plain|application\/json)\b/i.test(req.headers.get('Content-Type')||'')) fail('invalid')
      if(Number(req.headers.get('Content-Length'))>2048)fail('invalid',413)
      const reader=req.body?.getReader()
      if(!reader) fail('invalid')
      const decoder=new TextDecoder()
      let raw='',size=0
      while(true) {
        const {value,done}=await reader.read()
        if(done)break
        size+=value.byteLength
        if(size>2048){await reader.cancel();fail('invalid',413)}
        raw+=decoder.decode(value,{stream:true})
      }
      let data
      try { data=JSON.parse(raw+decoder.decode()) } catch{fail('invalid')}
      if(!data||typeof data!=='object')fail('invalid')
      if(path==='/event') {
        await log(db,identity,data,now)
        if(data.detail===true)return reply(await stats(db,0,identity))
        return reply(data.visits?{summary:await db.prepare(sumSQL).first()}:{ok:true})
      }
      if(path==='/ideas')return reply(await suggest(db,identity.voter,data,now))
      if(path==='/vote')return reply(await vote(db,identity.voter,data))
      fail('missing',404)
    } catch(e) {
      return e.status&&Number.isInteger(e.status)&&e.code?reply({error:e.code},e.status):reply({error:'unavailable'},503)
    }
  }
}

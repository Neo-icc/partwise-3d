import {DatabaseSync} from 'node:sqlite'
import {readdirSync,readFileSync} from 'node:fs'
export function environment(){
 const db = new DatabaseSync(':memory:')
 for(const f of readdirSync(new URL('../drizzle/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort()){
   db.exec(readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8'))
 }
 // The live board also has bilingual admin replies. Mirror these columns in
 // the isolated test database when using the original schema snapshot.
 const columns=db.prepare('PRAGMA table_info(ideas)').all().map(c=>c.name)
 for(const key of ['reply','reply_en'])if(!columns.includes(key))db.exec('ALTER TABLE ideas ADD COLUMN '+key+' TEXT')
 class Statement {
   constructor(sql){this.s=db.prepare(sql);this.args=[]}
   bind(...args){this.args=args;return this}
   first(){return this.s.get(...this.args)}
   all(){return this.s.columns().length?{results:this.s.all(...this.args)}:{meta:this.s.run(...this.args)}}
 }
 return {IP_PEPPER:crypto.randomUUID(),DB:{
   prepare(sql){return new Statement(sql)},
   batch(stmts){
     db.exec('BEGIN')
     try {const r=stmts.map(s=>s.all());db.exec('COMMIT');return r}
     catch(e){db.exec('ROLLBACK');throw e}
   }
 }}
}

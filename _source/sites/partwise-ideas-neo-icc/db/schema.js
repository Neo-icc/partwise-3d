import {sqliteTable,text,integer,primaryKey,uniqueIndex,index} from 'drizzle-orm/sqlite-core'
export const ideas = sqliteTable('ideas', {
 id:integer('id').primaryKey({autoIncrement:true}),
 title:text('title').notNull(),
 normalized:text('normalized').notNull(),
 author:text('author').notNull(),
 created:integer('created').notNull()
}, t=>[uniqueIndex('one_idea').on(t.normalized),index('by_author').on(t.author,t.created)])
export const votes=sqliteTable('votes',{
 idea:integer('idea').notNull().references(()=>ideas.id,{onDelete:'cascade'}),
 voter:text('voter').notNull()
}, t=>[primaryKey({columns:[t.idea,t.voter]})])
export const visitors=sqliteTable('visitors',{
 key:text('key').primaryKey(),
 country:text('country').notNull(),
 region:text('region').notNull(),
 visits:integer('visits').notNull(),
 clicks:integer('clicks').notNull()
})
export const events=sqliteTable('events',{
 event:text('event').primaryKey(),
 key:text('key').notNull(),
 created:integer('created').notNull()
},t=>[index('event_expiry').on(t.created), index('user_limit').on(t.key,t.created)])

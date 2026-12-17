// A throwaway Postgres with just enough of Supabase around it (roles, auth.uid(),
// realtime.send) to load the real migration and act as different signed-in guests.
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createServer} from 'node:net';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';

const around=`
create role anon nologin; create role authenticated nologin;
create schema auth; create schema extensions; create schema realtime;
create extension pgcrypto schema extensions;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid $$;
create table realtime.messages (id bigint generated always as identity, topic text, extension text, event text, payload jsonb, private boolean);
alter table realtime.messages enable row level security;
create function realtime.topic() returns text language sql stable as $$ select nullif(current_setting('realtime.topic', true), '') $$;
create function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language plpgsql security definer as $$
begin perform pg_notify('realtime', jsonb_build_object('topic', topic, 'event', event)::text); end $$;
grant usage on schema public, auth, extensions, realtime to anon, authenticated;
grant select, insert on realtime.messages to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;`;

const freePort=()=>new Promise(done=>{const s=createServer().listen(0,'127.0.0.1',()=>{const {port}=s.address();s.close(()=>done(port))})});
export async function startDatabase(){
 const port=await freePort();
 const dir=mkdtempSync(join(tmpdir(),'rawiya-pg-'));
 const server=new EmbeddedPostgres({databaseDir:join(dir,'data'),user:'postgres',password:'postgres',port,persistent:false,initdbFlags:['--encoding=UTF8','--locale=C'],onLog:m=>process.env.PG_LOG&&console.log(String(m)),onError:m=>process.env.PG_LOG&&console.log(String(m))});
 await server.initialise();await server.start();
 const pool=new pg.Pool({host:'127.0.0.1',port,user:'postgres',password:'postgres',database:'postgres',max:12});
 pool.on('error',()=>{});
 await pool.query(around);
 const folder=new URL('../migrations/',import.meta.url);
 for(const file of readdirSync(folder).filter(f=>f.endsWith('.sql')).sort())await pool.query(readFileSync(new URL(file,folder),'utf8'));
 // Runs one statement exactly as Supabase would: as that role, with that user's claims.
 async function as(uid,sql,args=[],topic=''){
  const client=await pool.connect();
  try{
   await client.query('begin');
   await client.query("select set_config('request.jwt.claims',$1,true),set_config('realtime.topic',$2,true)",[JSON.stringify(uid?{sub:uid,role:'authenticated',is_anonymous:true}:{role:'anon'}),topic]);
   await client.query('set local role '+(uid?'authenticated':'anon'));
   const result=await client.query(sql,args);
   await client.query('commit');
   return result.rows;
  }catch(error){await client.query('rollback');throw error}finally{client.release()}
 }
 return {
  pool,as,
  async guest(){const id=randomUUID();await pool.query('insert into auth.users values ($1)',[id]);return id},
  async rpc(uid,name,args={}){
   if(!/^circle_[a-z_]+$/.test(name)||Object.keys(args).some(k=>!/^p_[a-z]+$/.test(k)))throw Error('bad call');
   const keys=Object.keys(args);
   return (await as(uid,'select public.'+name+'('+keys.map((k,i)=>k+' => $'+(i+1)).join(', ')+') as result',Object.values(args)))[0].result;
  },
  async stop(){await pool.end();await server.stop();rmSync(dir,{recursive:true,force:true})}
 };
}

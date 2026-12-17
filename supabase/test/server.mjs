// A small stand-in for Supabase's web API, so the real client library can be tested
// without a project: guest sign-in, RPC, and private Realtime channels. The database
// behind it is real Postgres with the real migration. It is NOT Supabase itself.
import {createServer} from 'node:http';
import {createHmac,randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {join,extname,normalize} from 'node:path';
import {WebSocketServer} from 'ws';
import {startDatabase} from './postgres.mjs';
const secret=randomBytes(24),b64=v=>Buffer.from(typeof v==='string'?v:JSON.stringify(v)).toString('base64url');
const sign=body=>createHmac('sha256',secret).update(body).digest('base64url');
const token=sub=>{const body=b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub,role:'authenticated',is_anonymous:true,aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600});return body+'.'+sign(body)};
const reader=jwt=>{const [a,b,c]=String(jwt).split('.');return c&&sign(a+'.'+b)===c?JSON.parse(Buffer.from(b,'base64url')).sub:null};
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json'};

export async function startServer({port=0,site=''}={}){
 const db=await startDatabase(),refresh=new Map(),seats=new Set();
 const user=id=>({id,aud:'authenticated',role:'authenticated',email:'',is_anonymous:true,app_metadata:{},user_metadata:{},created_at:new Date().toISOString()});
 const session=id=>{const r=randomBytes(9).toString('hex');refresh.set(r,id);return {access_token:token(id),token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:r,user:user(id)}};
 const http=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://x');
  const send=(code,body)=>{res.writeHead(code,{'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'});res.end(body===undefined?'':JSON.stringify(body))};
  if(req.method==='OPTIONS')return send(204);
  let text='';for await(const part of req)text+=part;
  const who=reader((req.headers.authorization||'').replace('Bearer ',''));
  try{
   if(url.pathname==='/auth/v1/signup')return send(200,session(await db.guest()));
   if(url.pathname==='/auth/v1/token'){const id=refresh.get(JSON.parse(text).refresh_token);return id?send(200,session(id)):send(400,{code:'refresh_token_not_found'})}
   if(url.pathname==='/auth/v1/user')return who?send(200,user(who)):send(401,{});
   if(url.pathname.startsWith('/rest/v1/rpc/')){
    try{return send(200,await db.rpc(who,url.pathname.slice(13),text?JSON.parse(text):{}))}
    catch(error){return send(400,{code:error.code||'XX000',message:error.message,details:null,hint:null})}
   }
   if(site){
    const path=normalize(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname));
    const data=await readFile(join(site,path));
    res.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream'});return res.end(data);
   }
   send(404,{});
  }catch{send(404,{})}
 });
 const wss=new WebSocketServer({server:http,path:'/realtime/v1/websocket'});
 const state=topic=>{const out={};for(const s of seats)if(s.topic===topic&&s.meta)(out[s.key]??={metas:[]}).metas.push(s.meta);return out};
 const tell=(topic,event,payload,skip)=>{for(const s of seats)if(s.topic===topic&&s!==skip)s.ws.send(JSON.stringify([null,null,topic,event,payload]))};
 const rise=s=>{seats.delete(s);if(s.meta)tell(s.topic,'presence_diff',{joins:{},leaves:{[s.key]:{metas:[s.meta]}}})};
 wss.on('connection',ws=>{
  const mine=new Map();
  ws.on('message',async raw=>{
   const [join_ref,ref,topic,event,payload]=JSON.parse(raw);
   const reply=(status,response={})=>ws.send(JSON.stringify([join_ref,ref,topic,'phx_reply',{status,response}]));
   if(event==='heartbeat')return reply('ok');
   if(event==='phx_join'){
    // The same check Supabase makes: may this user read and write this topic under the policies?
    const uid=reader(payload.access_token),name=topic.replace('realtime:','');
    const may=uid&&payload.config.private&&await db.as(uid,"insert into realtime.messages (topic,extension) values ($1,'presence') returning 1",[name],name).then(()=>true,()=>false);
    if(!may)return reply('error',{reason:'Unauthorized: You do not have permissions to read from this Channel topic'});
    const seat={ws,topic,key:payload.config.presence?.key||uid,meta:null};
    mine.set(topic,seat);seats.add(seat);reply('ok',{postgres_changes:[]});
    ws.send(JSON.stringify([join_ref,null,topic,'presence_state',state(topic)]));return;
   }
   const seat=mine.get(topic);
   if(!seat)return;
   if(event==='phx_leave'){mine.delete(topic);rise(seat);return reply('ok')}
   if(event==='presence'){
    if(payload.event==='track'){seat.meta={phx_ref:randomBytes(6).toString('hex'),...payload.payload};tell(topic,'presence_diff',{joins:{[seat.key]:{metas:[seat.meta]}},leaves:{}})}
    else if(seat.meta){const meta=seat.meta;seat.meta=null;tell(topic,'presence_diff',{joins:{},leaves:{[seat.key]:{metas:[meta]}}})}
    return reply('ok');
   }
  });
  ws.on('close',()=>mine.forEach(rise));
 });
 const ear=await db.pool.connect();await ear.query('listen realtime');
 ear.on('notification',n=>{const {topic,event}=JSON.parse(n.payload);tell('realtime:'+topic,'broadcast',{type:'broadcast',event,payload:{}})});
 await new Promise(done=>http.listen(port,'127.0.0.1',done));
 return {db,url:'http://127.0.0.1:'+http.address().port,dropSockets(){for(const ws of wss.clients)ws.terminate()},
  async stop(){for(const ws of wss.clients)ws.terminate();ear.release(true);http.closeAllConnections();http.close();await db.stop()}};
}

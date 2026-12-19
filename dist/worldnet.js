// Shared world (Al-Jar) for online Circles. Movement is sent over Supabase Realtime
// broadcast; presence tracks who is in the world. No movement is stored in Postgres.
// Solo/offline mode is unaffected.
const worldNet={channel:null,topic:'',circleId:'',world:'',joined:false,sending:0,lastSent:0,lastKey:'',ghosts:new Map(),self:null,err:''};
const WORLD_NET_RATE=100; // ms
const WORLD_NET_STALE=8000;
const WORLD_NET_LERP=12;

function worldNetReady(){
 return Boolean(window.rawiyaCloud&&typeof onlineReady==='function'&&onlineReady()&&typeof onlineOwner==='function'&&onlineOwner()?.online?.id&&online.uid);
}
function worldNetTopic(){
 const p=onlineOwner();
 if(!p?.online?.id) return '';
 return 'world:'+p.online.id+':'+(worldNet.world||'jar');
}
function worldNetPayload(){
 const p=onlineOwner();
 const m=world?.state;
 if(!p||!m||!online.uid) return null;
 return {
  uid:online.uid,
  id:p.id,
  name:playerName(p),
  hero:+p.hero||0,
  x:+m.p?.[0]||0,
  y:+m.p?.[1]||0,
  stage:+m.stage||0,
  moving:!!m.moving,
  flip:!!m.flip,
  away:!!m.away,
  cycle:+m.cycle||0,
  t:Date.now()
 };
}
function worldNetSelfSync(){
 worldNet.self=worldNetPayload();
}
function worldNetUpsert(remote){
 if(!remote||!remote.uid||remote.uid===online.uid) return;
 const prev=worldNet.ghosts.get(remote.uid)||{};
 const sameWorld=(remote.world||worldNet.world||'jar')===(worldNet.world||'jar');
 if(!sameWorld) return;
 const now=Date.now();
 const next={
  uid:remote.uid,
  id:remote.id||prev.id||remote.uid,
  name:remote.name||prev.name||'',
  hero:Number.isFinite(+remote.hero)?+remote.hero:(prev.hero||0),
  x:Number.isFinite(+remote.x)?+remote.x:(prev.x||0),
  y:Number.isFinite(+remote.y)?+remote.y:(prev.y||0),
  stage:Number.isFinite(+remote.stage)?+remote.stage:(prev.stage||0),
  moving:!!remote.moving,
  flip:!!remote.flip,
  away:!!remote.away,
  cycle:Number.isFinite(+remote.cycle)?+remote.cycle:(prev.cycle||0),
  lastSeen:now,
  // render state for interpolation
  rx:Number.isFinite(prev.rx)?prev.rx:(Number.isFinite(+remote.x)?+remote.x:0),
  ry:Number.isFinite(prev.ry)?prev.ry:(Number.isFinite(+remote.y)?+remote.y:0),
  rc:Number.isFinite(prev.rc)?prev.rc:(Number.isFinite(+remote.cycle)?+remote.cycle:0)
 };
 worldNet.ghosts.set(remote.uid,next);
}

function worldNetJoin(worldId){
 worldNet.world=worldId||'jar';
 if(!worldNetReady()) { worldNetLeave(); return; }
 const topic=worldNetTopic();
 if(worldNet.channel && worldNet.topic===topic) { worldNetSend(true); return; }
 worldNetLeave();
 worldNet.topic=topic;
 worldNet.circleId=onlineOwner().online.id;
 const channel=worldNet.channel=window.rawiyaCloud.channel(topic,{config:{private:true,presence:{key:online.uid},broadcast:{self:false}}});
 channel.on('broadcast',{event:'move'},msg=>{ worldNetUpsert(msg?.payload); });
 channel.on('presence',{event:'sync'},()=>{
  if(channel!==worldNet.channel) return;
  const state=channel.presenceState();
  const seen=new Set();
  for(const [uid,items] of Object.entries(state)){
   seen.add(uid);
   const item=Array.isArray(items)?items[items.length-1]:items;
   if(item && uid!==online.uid) worldNetUpsert({uid,...item});
  }
  for(const uid of Array.from(worldNet.ghosts.keys())) if(!seen.has(uid)) worldNet.ghosts.delete(uid);
 });
 channel.subscribe(async status=>{
  if(channel!==worldNet.channel) return;
  if(status==='SUBSCRIBED'){
   worldNet.joined=true; worldNet.err='';
   try{ await channel.track({world:worldNet.world,at:new Date().toISOString(),name:playerName(onlineOwner()),hero:+(onlineOwner()?.hero||0)}); }catch(e){ worldNet.err=String(e?.message||e); }
   worldNetSend(true);
  }else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){
   worldNet.joined=false;
  }
 });
}

function worldNetLeave(){
 const channel=worldNet.channel;
 worldNet.channel=null; worldNet.topic=''; worldNet.joined=false; worldNet.lastKey=''; worldNet.ghosts.clear();
 if(channel){
  try{ channel.untrack?.(); }catch{}
  try{ window.rawiyaCloud.removeChannel(channel); }catch{}
 }
}

function worldNetSend(force){
 if(!worldNet.channel||!worldNet.joined) return;
 const payload=worldNetPayload();
 if(!payload) return;
 const now=Date.now();
 const key=[payload.x.toFixed(1),payload.y.toFixed(1),payload.moving?1:0,payload.flip?1:0,payload.away?1:0,payload.stage,payload.hero,payload.cycle.toFixed(2)].join('|');
 if(!force && key===worldNet.lastKey) return;
 if(!force && now-worldNet.lastSent < WORLD_NET_RATE) return;
 worldNet.lastSent=now; worldNet.lastKey=key;
 worldNet.channel.send({type:'broadcast',event:'move',payload}).catch(()=>{});
}

function worldNetTick(dt){
 // dt in ms
 const now=Date.now();
 for(const [uid,g] of worldNet.ghosts){
  if(now-(g.lastSeen||0)>WORLD_NET_STALE){ worldNet.ghosts.delete(uid); continue; }
  const k=Math.min(1, (dt||16) * WORLD_NET_LERP / 1000);
  g.rx += ((+g.x||0)-g.rx)*k;
  g.ry += ((+g.y||0)-g.ry)*k;
  // keep cycle moving a bit when moving for walk animation
  if(g.moving) g.rc += (dt||16)/260;
  else g.rc = g.cycle;
 }
 worldNetSend(false);
}

function worldNetGhosts(){
 const out=[];
 for(const g of worldNet.ghosts.values()) out.push(g);
 return out;
}

if(typeof window!=='undefined'){
 window.addEventListener('beforeunload',()=>{ try{ worldNetLeave(); }catch{} });
}

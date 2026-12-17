'use strict';
// Online Circles. Supabase holds the truth: this file signs the player in as a guest,
// sends what they did, and keeps a copy of the Circle that the existing pages can draw.
// The copy has the same shape as a local Circle, with the player's own cloud id replaced
// by their local one, so points, votes and Harvests need no second set of screens.
Object.assign(STORY,{
 onlineCreate:bi('Create online Circle','أنشئ حلقة عبر الإنترنت'),onlineJoin:bi('Join with a code','انضم برمز الدعوة'),
 onlineCode:bi('Invitation code','رمز الدعوة'),onlineLocal:bi('Share this device instead','العبوا معًا على هذا الجهاز'),
 onlineAbout:bi('Play with up to four friends, each on their own device. No email or password.','العب مع أربعة أصدقاء كحد أقصى، كلٌّ على جهازه. دون بريد إلكتروني أو كلمة مرور.'),
 onlineMissing:bi('Online Circles are not set up in this copy of the game. You can still share this device.','الحلقات عبر الإنترنت غير مهيأة في هذه النسخة من اللعبة. يمكنكم اللعب معًا على هذا الجهاز.')
});
const onlineErrors={
 not_found:bi('No Circle uses this code. Check it with your Circle Leader.','لا توجد حلقة بهذا الرمز. تأكد منه مع قائد الحلقة.'),
 bad_code:bi('A code has six letters and numbers, like K7M2QX.','يتكون الرمز من ستة أحرف وأرقام، مثل K7M2QX.'),
 circle_full:bi('This Circle is full. All five places are taken.','هذه الحلقة مكتملة. الأماكن الخمسة كلها مشغولة.'),
 already_member:bi('You are already a member of this Circle.','أنت عضو في هذه الحلقة بالفعل.'),
 in_circle:bi('You are already in an online Circle on this device. Leave it first.','أنت في حلقة عبر الإنترنت على هذا الجهاز. غادرها أولًا.'),
 need_name:bi('Enter both names.','أدخل الاسمين.'),
 name_taken:bi('Someone in this Circle uses that name. Choose another.','هذا الاسم مستخدم في الحلقة. اختر اسمًا آخر.'),
 no_circle:bi('You are no longer in this Circle.','لم تعد عضوًا في هذه الحلقة.'),
 already_voted:bi('You have already voted.','لقد صوّتت من قبل.'),
 vote_closed:bi('This vote has closed.','انتهى هذا التصويت.'),
 not_a_voter:bi('You can vote in the next Harvest.','يمكنك التصويت في الحصاد القادم.'),
 leader_only:bi('Only the Circle Leader can do this.','هذا متاح لقائد الحلقة فقط.'),
 guests_off:bi('Guest sign-in is turned off on the server.','تسجيل دخول الضيوف غير مفعّل على الخادم.'),
 busy:bi('Too many new guests right now. Wait a little and try again.','عدد الضيوف الجدد كبير الآن. انتظر قليلًا ثم حاول مجددًا.'),
 offline:bi('Could not reach the Circle. Check your connection and try again.','تعذّر الوصول إلى الحلقة. تحقق من اتصالك وحاول مجددًا.'),
 other:bi('Something went wrong on the server. Try again soon.','حدث خطأ في الخادم. حاول مجددًا بعد قليل.')
};
const onlineReady=()=>!demoMode&&!showcaseMode&&Boolean(window.rawiyaCloud);
// connected: the live channel is open. here: ids of the members who are online now.
const online={uid:'',channel:null,topic:'',connected:false,here:new Set(),sending:false,retry:0,timer:0,busy:false,leaving:false,again:false};
const onlineOwner=()=>journey.profiles.find(p=>p.online);
const onlineHere=p=>p===onlineOwner()?online.connected:online.here.has(p.id);

function onlineProblem(error){
 const text=String(error?.message||'');
 if(onlineErrors[text])return text;
 if(error?.code==='anonymous_provider_disabled'||/anonymous sign-ins are disabled/i.test(text))return 'guests_off';
 if(error?.status===429)return 'busy';
 // Postgres and Auth errors carry a code. Anything without one never reached the server.
 return !error?.code&&(!error?.status||error.status>=502)?'offline':'other';
}
async function onlineGuest(){
 const {auth}=window.rawiyaCloud,{data,error}=await auth.getSession();
 if(error)throw error;
 let user=data?.session?.user;
 if(!user){
  const made=await auth.signInAnonymously();
  if(made.error)throw made.error;
  user=made.data.user;
 }
 online.uid=user.id;
 return user.id;
}
async function onlineCall(name,args={}){
 await onlineGuest();
 const {data,error}=await window.rawiyaCloud.rpc(name,args);
 if(error)throw error;
 return data;
}

// ------------------------------------------------------- The server's copy
function onlineApply(p,s){
 const id='online:'+s.id,old=journey.circles[id];
 p.online.id=s.id;
 // Answers can arrive out of order. An older one never replaces a newer one.
 if(old?.updated&&Date.parse(s.updated)<Date.parse(old.updated))return old;
 const mine=x=>x===online.uid?p.id:x,keys=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[mine(k),v]));
 const people=s.members.map(m=>({id:mine(m.id),name:m.name,hero:m.hero,gone:m.left,rounds:m.rounds,week:s.week,contribution:0,xp:0}));
 const c=journey.circles[id]={id,online:true,name:s.name,code:s.code,created:s.created,updated:s.updated,leader:mine(s.leader),goal:0,people,
  achievements:s.achievements,members:Object.fromEntries(s.members.map(m=>[mine(m.id),{points:m.points,missions:m.missions,last:m.last}])),
  harvests:s.harvests.map(h=>({id:h.id,no:h.no,goal:h.goal,size:h.size,shares:keys(h.shares),voters:h.voters.map(mine),votes:keys(h.votes),status:h.status,
   at:h.opened_at,closes:h.closes_at,leaderMustChoose:h.leader_must_choose,tied:h.tied,tieBroken:h.tie_broken,project:h.project||'',amount:h.amount,
   decided:h.decided_at||'',sent:h.sent_at||'',confirmed:h.confirmed_at||'',ref:h.project?'SIM-'+h.project.toUpperCase()+'-'+h.id.slice(3):'',evidence:h.status==='confirmed'?'SIM-NOTE-'+h.id.slice(3):''}))};
 // A delivery made on another device counts here too, so it cannot be repeated.
 if(p.week===s.week){const me=people.find(m=>m.id===p.id);p.rounds=Math.max(p.rounds,me?.rounds||0);p.weekly=p.rounds>=balance.rounds}
 const known=new Set(old?.harvests.map(h=>h.id));
 if(old)for(const h of c.harvests)if(!known.has(h.id)&&h.voters.includes(p.id)){jot(p,'harvest',h.id);harvestNews=true}
 return c;
}
function onlineForget(p){
 if(p.online)delete journey.circles['online:'+p.online.id];
 p.online=null;onlineStop();
}
async function onlineRefresh(){
 const p=onlineOwner();
 if(!p||!onlineReady())return;
 // A change that arrives during a fetch asks for one more fetch, never a pile of them.
 if(online.busy){online.again=true;return}
 online.busy=true;
 try{
  const s=await onlineCall('circle_snapshot');
  if(p!==onlineOwner())return;
  if(s)onlineApply(p,s);
  else{onlineForget(p);notice(tr(onlineErrors.no_circle))}
  save();onlineDraw();
  if(s){onlineListen();onlineSend()}
 }catch(error){online.connected=false;onlineLater();onlineDraw()}
 finally{online.busy=false;if(online.again){online.again=false;onlineRefresh()}}
}
// Redraws only pages that show the Circle, and never while someone is typing.
function onlineDraw(){
 if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
 if(screen==='dashboard'){if(['dashHome','dashCircle','dashMyImpact'].includes(dashTab))dashShow(dashTab,false)}
 else if(screen==='team')show('team');
 else if(screen==='play'&&harvestNews){harvestNews=false;notice(dT('Impact Goal reached! Your Circle unlocked a Harvest.','بلغتم هدف الأثر! فتحت حلقتك حصادًا جديدًا.'))}
}

// ------------------------------------------------------------ Sending points
// Finished missions wait in the save until the server has them, so nothing is lost
// offline. Each carries its own id: sending one twice can never pay twice.
function onlineEarn(p,type,id){
 const activity=type==='weekly'?'weekly':type+':'+id;
 p.online.queue.push({activity,answers:type==='tale'?p.tales?.[id]?.right||0:0,request:onlineUuid()});
 setTimeout(onlineSend,0);
}
function onlineUuid(){
 if(window.crypto?.randomUUID)return window.crypto.randomUUID();
 return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>Math.floor(Math.random()*16).toString(16));
}
async function onlineSend(){
 const p=onlineOwner();
 if(online.sending||!p?.online.queue.length||!onlineReady())return;
 online.sending=true;
 try{
  while(p.online?.queue.length){
   const item=p.online.queue[0];
   try{
    const s=await onlineCall('circle_earn',{p_activity:item.activity,p_answers:item.answers,p_request:item.request});
    if(!p.online)break;
    onlineApply(p,s);
   }catch(error){
    const problem=onlineProblem(error);
    if(problem==='offline'||problem==='busy'){onlineLater();break}
    if(problem==='no_circle'){onlineForget(p);notice(tr(onlineErrors.no_circle));break}
    console.warn('Circle points were refused',item.activity,error.message);
   }
   p.online.queue.shift();save();
  }
 }finally{online.sending=false;save();onlineDraw()}
}

// ------------------------------------------------------------------- Realtime
function onlineListen(){
 const p=onlineOwner(),topic=p?.online.id?'circle:'+p.online.id:'';
 if(!topic||online.topic===topic)return;
 onlineStop();online.topic=topic;
 const channel=online.channel=window.rawiyaCloud.channel(topic,{config:{private:true,presence:{key:online.uid}}});
 channel.on('broadcast',{event:'changed'},()=>onlineRefresh())
  .on('presence',{event:'sync'},()=>{
   if(channel!==online.channel)return;
   online.here=new Set(Object.keys(channel.presenceState()).map(id=>id===online.uid?onlineOwner()?.id:id));onlineDraw();
  })
  .subscribe(status=>{
   if(channel!==online.channel)return;
   const was=online.connected;
   online.connected=status==='SUBSCRIBED';
   if(online.connected){
    online.retry=0;channel.track({at:new Date().toISOString()});
    // Anything that happened while the line was down is fetched now.
    if(!was)onlineRefresh();
   }else{online.here.clear();onlineDraw();onlineLater()}
  });
}
function onlineStop(){
 const channel=online.channel;
 online.channel=null;online.topic='';online.connected=false;online.here.clear();
 if(channel)window.rawiyaCloud.removeChannel(channel);
}
// Waits 2, 4, 8 and then at most 30 seconds before building a new connection.
function onlineLater(){
 if(online.timer)return;
 online.timer=setTimeout(()=>{online.timer=0;if(online.connected&&!onlineOwner()?.online.queue.length)return;if(!online.connected)onlineStop();onlineRefresh()},Math.min(30000,2000*2**online.retry++));
}

// -------------------------------------------------------- Creating and joining
let onlineSelf=false,onlineHero=0,onlineFrom='circleMode';
function onlinePage(next){
 const create=next==='onlineCreate';
 return panel(t(next),'<p>'+t('onlineAbout')+'</p>'+
  (create?ifield('onlineName',t('code'),{max:22}):'<div class="online-code-entry">'+ifield('onlineCode',t('onlineCode'),{max:9})+'</div>')+
  ifield('onlineNick',t('nickname'),{max:22,value:onlineSelf?state.name:''})+avatarPicker(onlineHero,'onlineHero')+
  '<p id="problem" role="alert"></p>'+btn('onlineGo',next,'gold','team'),'onlineBack','who-panel online-panel');
}
const onlineChoices=()=>onlineReady()?'<p>'+t('onlineAbout')+'</p>'+btn('onlineCreate','onlineCreate','gold','team')+btn('onlineJoin','onlineJoin','','team')+'<h3>'+t('onlineLocal')+'</h3>':'<p>'+t('onlineMissing')+'</p>';
async function onlineGo(){
 const create=screen==='onlineCreate',page=screen,name=cleanName(ivalue('onlineNick')),title=create?cleanName(ivalue('onlineName')):ivalue('onlineCode');
 const fail=code=>{if(screen===page&&$('problem')){$('problem').textContent=tr(onlineErrors[code]);tone(175)}};
 if(online.joining)return;
 if(!name||!title)return fail('need_name');
 if(onlineOwner())return fail('in_circle');
 online.joining=true;$('problem').textContent=dT('Connecting…','جارٍ الاتصال…');
 try{
  let s,back=false;
  try{s=await onlineCall(create?'circle_create':'circle_join',create?{p_name:title,p_display:name,p_avatar:onlineHero}:{p_code:title,p_display:name,p_avatar:onlineHero})}
  catch(error){
   // This guest is in a Circle but the local save was lost. Bring them back to it.
   if(!['in_circle','already_member'].includes(onlineProblem(error)))throw error;
   s=await onlineCall('circle_snapshot');back=true;
   if(!s)throw error;
  }
  const me=s.members.find(m=>m.id===online.uid);
  if(!onlineSelf||state.hero===null){
   if(screen==='play'&&world?.state?.p)state.position=[...world.state.p];
   state=player(me.hero,state.lang,state.sound,'',me.name);
   journey.active=journey.profiles.push(state)-1;defaults(state);restoreSide();memberKey(state);
  }else{state.hero=me.hero;state.name=me.name}
  // Points earned before this moment stay in the local Circle.
  circleOf(state);
  state.online={id:s.id,queue:[]};
  onlineApply(state,s);iclear('onlineName','onlineCode','onlineNick');save();reward();onlineListen();
  dashCircleView='members';dashShow('dashCircle');dashReturn='home';
  notice(tr(back?onlineErrors.already_member:create?bi('Your Circle is open. Share the code with your friends.','حلقتك جاهزة. شارك الرمز مع أصدقائك.'):bi('You joined the Circle!','انضممت إلى الحلقة!')));
 }catch(error){console.warn('Circle',error?.message);fail(onlineProblem(error))}
 finally{online.joining=false}
}
// Changes that must be accepted by the server before anything is shown.
async function onlineChange(name,args,done=''){
 const p=onlineOwner();
 try{
  const s=await onlineCall(name,args);
  if(p.online&&s)onlineApply(p,s);
  save();if(done){reward();notice(done)}
  if(screen==='dashboard')dashShow(dashTab,false);
  return true;
 }catch(error){notice(tr(onlineErrors[onlineProblem(error)]));onlineRefresh();return false}
}
function onlineProfile(p){if(p===onlineOwner())onlineChange('circle_profile',{p_display:playerName(p),p_avatar:p.hero})}

function onlineAction(act){
 const [name,id='']=act.split(':');
 if(name==='onlineCreate'||name==='onlineJoin'){
  onlineFrom=screen==='dashboard'?'dashboard':'circleMode';onlineSelf=onlineFrom==='dashboard';onlineHero=onlineSelf?state.hero:0;
  tone(392);show(name);return true;
 }
 if(/^onlineHero[01]$/.test(act)){onlineHero=+act.at(-1);show(screen);return true}
 if(act==='onlineBack'){if(onlineFrom==='dashboard')dashShow('dashCircle');else show('circleMode');return true}
 if(act==='onlineGo'){onlineGo();return true}
 const p=onlineOwner(),c=p&&circleOf(p);
 if(!c||p!==state)return false;
 if(act==='onlineCopy'){
  const done=()=>notice(dT('Code copied: ','نُسخ الرمز: ')+c.code);
  if(navigator.clipboard)navigator.clipboard.writeText(c.code).then(done,()=>notice(c.code));else notice(c.code);
  return true;
 }
 if(act==='onlineLeave'){online.leaving=!online.leaving;dashShow('dashCircle',false);return true}
 if(act==='onlineLeaveYes'){
  online.leaving=false;
  onlineCall('circle_leave').then(()=>{onlineForget(p);save();dashShow('dashCircle');notice(dT('You left the Circle.','غادرت الحلقة.'))},error=>notice(tr(onlineErrors[onlineProblem(error)])));
  return true;
 }
 if(act==='onlineRetry'){onlineStop();onlineRefresh();return true}
 if(name==='circleLead'){onlineChange('circle_set_leader',{p_user:id},dT('There is a new Leader.','للحلقة قائد جديد.'));return true}
 if(name==='voteCast'||name==='voteLead'){
  const project=dashPick,cast=name==='voteCast',harvest=act.slice(name.length+1);
  if(!project)return true;
  dashPick='';
  onlineChange(cast?'circle_vote':'circle_decide',{p_harvest:harvest,p_project:project},dT('Your choice is saved.','حُفظ اختيارك.')).then(ok=>{if(ok&&cast){jot(p,'vote',harvest);save()}});
  return true;
 }
 return false;
}

// --------------------------------------------------------------- Page pieces
function onlineStatus(c){
 const waiting=onlineOwner()?.online.queue.length||0;
 return '<div class="online-bar"><div class="online-code"><small>'+t('onlineCode')+'</small><strong dir="ltr">'+escapeText(c.code)+'</strong></div>'+ibtn('onlineCopy',dT('Copy code','انسخ الرمز'),'gold small','book')+
  dashPill(online.connected?dT('Live','متصل مباشرة'):dT('Reconnecting…','جارٍ إعادة الاتصال…'),online.connected?'check':'clock',online.connected?'teal':'coral')+(online.connected?'':ibtn('onlineRetry',dT('Try now','حاول الآن'),'ghost small'))+'</div>'+
  (waiting?inote(dT('Missions waiting to be sent: ','مهام بانتظار الإرسال: ')+dashNum(waiting)+'. '+dT('They are safe and will be sent when you are back online.','وهي محفوظة وستُرسل عند عودة الاتصال.'),'clock'):'');
}
const onlineLeaving=()=>online.leaving?'<div class="online-leave" role="alert"><p>'+dT('Leave this Circle? The points you gave stay with it.','هل تغادر هذه الحلقة؟ تبقى النقاط التي قدّمتها لها.')+'</p>'+iactions(ibtn('onlineLeaveYes',dT('Yes, leave','نعم، غادر'),'gold'),ibtn('onlineLeave',dT('Stay','ابقَ'),'ghost'))+'</div>':iactions(ibtn('onlineLeave',dT('Leave Circle','غادر الحلقة'),'ghost small','exit'));
function onlineInvite(){
 const owner=onlineOwner();
 if(!onlineReady()||owner===state)return '';
 return '<div class="open-circle"><h3>'+dT('Play online','العب عبر الإنترنت')+'</h3><p>'+t('onlineAbout')+' '+dT('The online Circle starts at zero. Your points here stay here.','تبدأ الحلقة عبر الإنترنت من الصفر، وتبقى نقاطك هنا محفوظة.')+'</p>'+
  (owner?inote(tr(onlineErrors.in_circle),'shield'):iactions(ibtn('onlineCreate',t('onlineCreate'),'gold','circle'),ibtn('onlineJoin',t('onlineJoin'),'ghost','plus')))+'</div>';
}
function onlineAchievements(c){
 const rows=Object.entries(c.achievements||{}).sort((a,b)=>a[1]<b[1]?1:-1).map(([key,at])=>{
  const text=key==='full-circle'?dT('All five places filled','اكتملت الأماكن الخمسة'):key==='first-harvest'?dT('First Harvest unlocked','فُتح الحصاد الأول'):dT('Pantry stocked by everyone','ملأ الجميع المخزن');
  return '<li><span class="row-ico">'+dashIcon('check')+'</span><span class="row-text"><strong>'+text+'</strong><small>'+dashDate(at)+'</small></span></li>';
 }).join('');
 return '<section class="book-part wide"><h2>'+dT('What you did together','ما أنجزتموه معًا')+'</h2>'+(rows?'<ol class="milestones">'+rows+'</ol>':'<p>'+dT('Your shared achievements will appear here.','ستظهر هنا إنجازاتكم المشتركة.')+'</p>')+'</section>';
}

if(typeof window!=='undefined'){
 window.addEventListener('online',()=>{if(onlineOwner()&&onlineReady()){online.retry=0;onlineStop();onlineRefresh()}});
 window.addEventListener('pagehide',()=>{if(online.channel)online.channel.untrack?.()});
 // Phones freeze hidden pages, so fetch again when the player returns.
 window.addEventListener('pageshow',event=>{if(event.persisted&&onlineOwner()&&onlineReady()){onlineStop();onlineRefresh()}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&onlineOwner()&&onlineReady())onlineRefresh()});
}

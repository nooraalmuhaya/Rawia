'use strict';
// Circle simulation for presentations, at #demo (for example Rawiya-Phaser.html#demo).
// It uses the real Circle, voting and impact rules with its own separate saves.
// Members made here are marked as simulated everywhere. Nobody is online.
const demoNames=[bi('Aisyah','عائشة'),bi('Omar','عمر'),bi('Lina','لينا'),bi('Yusuf','يوسف'),bi('Maryam','مريم')];
const demoClub='DEMO CIRCLE';
let demoSize=5,demoResetting=false;
const demoCircle=()=>journey.circles?.[demoClub]||null;
const demoBanner=()=>demoMode?'<div class="demo-banner" role="note"><span><b>'+dT('DEMO','عرض تجريبي')+'</b> '+dT('Simulated members on one device. Nobody is online.','أعضاء محاكاة على جهاز واحد. لا أحد متصل بالإنترنت.')+'</span>'+(screen==='demo'?'':'<button data-act="demo">'+dT('Simulation panel','لوحة المحاكاة')+'</button>')+'</div>':showcaseBanner();

function demoMember(i){
 const taken=circleProfiles({id:demoClub}).map(p=>p.name),name=demoNames.map(tr).find((n,k)=>k>=i&&!taken.includes(n))||demoNames.map(tr).find(n=>!taken.includes(n))||dT('Member ','عضو ')+(i+1);
 const p=player(i%2?0:1,state.lang,state.sound,demoClub,name);
 // Chapter one is marked as finished so that all three worlds are open.
 Object.assign(p,{sim:true,stage:4,done:['house']});
 defaults(p);memberKey(p);journey.profiles.push(p);circleOf(p);
 return p;
}
function demoCreate(size){
 const {lang,sound}=state;
 Object.assign(journey,{profiles:[],active:0,circles:{}});
 state=player(0,lang,sound);
 for(let i=0;i<size;i++)demoMember(i);
 state=journey.profiles[0];world=null;
 save();
}
// One session is one mission, paid by the same rules as real play.
function demoSession(p){
 const tale=tales.find(x=>!taleDone(p,x.id));
 if(tale){
  const right=taleAsks(tale)||tale.steps.filter(s=>s.kind==='task').length,base=balance.rewards.story,each=balance.rewards.storyAnswer;
  p.tales[tale.id]={i:tale.steps.length,found:[],right,picked:-1,done:new Date().toISOString()};
  pay(p,Object.fromEntries(Object.keys(base).map(k=>[k,base[k]+each[k]*right])),'tale',tale.id);
 }else pay(p,{...balance.rewards.errand},'errand',0);
 unlockBadges(p);
}
function demoPoints(c,p,points){
 c.members[p.id].points+=points;c.members[p.id].last=new Date().toISOString();
 return circleUnlock(c,p.id);
}
function demoFill(c){
 const people=circleProfiles(c);
 let left=circleProgress(c).left;
 people.forEach((p,i)=>{const part=Math.ceil(left/(people.length-i));left-=part;if(part)demoPoints(c,p,part)});
}
function demoTie(c,h){
 const picks=ballot().map(p=>p.id),others=h.voters.filter(id=>id!==c.leader&&!h.votes[id]);
 others.forEach((id,i)=>castVote(c,h,id,picks[i%2]));
 // With 3 or 5 members the Leader has not voted when the 48 hours end, so they must choose.
 // With 2 or 4 members the Leader's own vote is part of the tie, so it settles it.
 if(others.length%2){if(!h.votes[c.leader])castVote(c,h,c.leader,picks[1])}
 else if(h.status==='ready'){h.closes=new Date(Date.now()-1).toISOString();settleHarvest(c,h)}
}
function demoPage(){
 const c=demoCircle(),part=(no,heading,body)=>'<section class="book-part wide demo-part"><h2><span class="demo-no">'+no+'</span>'+heading+'</h2>'+body+'</section>';
 const sizes='<div class="dash-filter-pills" role="group" aria-label="'+dT('Circle size','حجم الحلقة')+'">'+[1,2,3,4,5].map(n=>'<button data-act="demoSize:'+n+'" class="'+(n===demoSize?'on':'')+'" aria-pressed="'+(n===demoSize)+'">'+n+'</button>').join('')+'</div>';
 let body=part(1,dT('Create a test Circle','أنشئ حلقة تجريبية'),'<p>'+dT('Number of members','عدد الأعضاء')+'</p>'+sizes+iactions(ibtn('demoCreate',c?dT('Start again with this size','ابدأ من جديد بهذا الحجم'):dT('Create the Circle','أنشئ الحلقة'),c?'ghost':'gold','circle'))+(c?'':inote(dT('Demo saves are separate. Your real journey is not touched.','حفظ العرض منفصل، ولا يمسّ رحلتك الحقيقية.'),'shield')));
 if(c){
  const people=circleProfiles(c),g=circleProgress(c),open=openHarvests(c)[0],last=c.harvests.findLast(h=>h.project);
  body+=part(2,dT('Members','الأعضاء'),'<ul class="demo-members">'+people.map(p=>'<li><button class="demo-face" data-act="demoFace:'+p.id+'" aria-label="'+dT('Change picture','غيّر الصورة')+'">'+dashFace(p,'md')+'</button><label><span>'+dT('Display name','الاسم الظاهر')+'</span><input class="impact-input" maxlength="22" dir="auto" autocomplete="off" data-demo="'+p.id+'" value="'+impactEsc(p.name)+'"></label><div class="impact-pills">'+(p.id===c.leader?dashPill(dT('Leader','القائد'),'star','gold'):'')+dashSimTag(p)+'</div><strong>'+dashNum(c.members[p.id].points)+' <small>'+dT('points','نقطة')+'</small></strong><div class="dash-actions">'+
   ibtn('demoPlay:'+p.id,dT('Play a session','العب جلسة'),'teal small','play')+ibtn('demoAdd:'+p.id,dT('+25 points','+25 نقطة'),'ghost small')+ibtn('demoView:'+p.id,dT('View as member','اعرض كعضو'),'ghost small','profile')+'</div></li>').join('')+'</ul><p id="problem" role="alert"></p>'+(people.length<circleConfig.maxMembers?iactions(ibtn('demoMember',dT('Add a simulated member','أضف عضو محاكاة'),'ghost','plus')):''));
  body+=part(3,dT('Reach the Impact Goal','ابلغوا هدف الأثر'),'<div class="goal-line"><strong>'+dashNum(g.into)+'</strong><span>'+dT('of ','من ')+dashNum(g.goal)+' '+dT('points','نقطة')+'</span></div>'+dashBar(g.pct,'teal big')+'<div class="demo-goal">'+ifield('demoGoal',dT('Points for each Harvest','النقاط لكل حصاد'),{max:4,number:true,value:circleGoal(c)})+ibtn('demoGoalSave',dT('Set the goal','حدّد الهدف'),'ghost')+'</div>'+iactions(ibtn('demoAll',dT('Everyone plays a session','يلعب الجميع جلسة'),'teal','play'),ibtn('demoFill',dT('Reach the goal now','ابلغوا الهدف الآن'),'gold','target')));
  let vote='<p>'+dT('Reach the Impact Goal to unlock a Harvest.','ابلغوا هدف الأثر لفتح الحصاد.')+'</p>';
  if(open){
   const choices=open.leaderMustChoose?open.tied.map(impactProject):ballot();
   const row=(p,act)=>'<li><span class="demo-voter">'+dashFace(p,'sm')+dashWho(p)+'</span><div class="demo-choices" role="group" aria-label="'+escapeText(playerName(p))+'">'+choices.map(x=>'<button data-act="'+act+':'+p.id+':'+x.id+'" class="'+(open.votes[p.id]===x.id&&act==='demoVote'?'on':'')+'"'+(act==='demoVote'&&open.votes[p.id]?' disabled':'')+' title="'+dTr(x.title)+'" aria-label="'+dTr(x.title)+'">'+dashIcon(x.icon)+'<span>'+dTr(x.title)+'</span></button>').join('')+'</div></li>';
   vote='<p><bdi>'+open.id+'</bdi> · '+dashNum(Object.keys(open.votes).length+' / '+open.voters.length)+' '+dT('votes','أصوات')+' · '+voteTime(open)+'</p>'+
    (open.leaderMustChoose?'<p><strong>'+dT('It is a tie. The Leader chooses.','تعادلت الأصوات، والقائد يختار.')+'</strong></p><ul class="demo-votes">'+row(people.find(p=>p.id===c.leader),'demoLead')+'</ul>':
    '<ul class="demo-votes">'+people.filter(p=>open.voters.includes(p.id)).map(p=>row(p,'demoVote')).join('')+'</ul>'+iactions(ibtn('demoVotes',dT('Everyone votes','يصوّت الجميع'),'gold','heart'),open.voters.length>1?ibtn('demoTie',dT('Make a tie','اصنع تعادلًا'),'ghost','scale'):'',ibtn('demoSkip',dT('Skip 48 hours','تخطَّ 48 ساعة'),'ghost','clock')));
  }else if(last)vote=voteResult(last);
  body+=part(4,dT('Vote for a project','صوّتوا لمشروع'),vote);
  body+=part(5,dT('Follow the impact record','تابع سجل الأثر'),(last?harvestRecord(c,last)+iactions(last.status==='committed'?ibtn('demoStep',dT('Mark as sent','سجّله مُرسَلًا'),'teal','arrow'):last.status==='sent'?ibtn('demoStep',dT('Confirm with evidence','أكّده مع إثبات'),'teal','check'):''):'<p>'+dT('The chosen project will appear here.','سيظهر المشروع المختار هنا.')+'</p>')+iactions(ibtn('demoOpen:dashCircle',dT('Open Circle page','افتح صفحة الحلقة'),'ghost','circle'),ibtn('demoOpen:dashMyImpact',dT('Open My Impact','افتح أثري'),'ghost','hands')));
  body+=part(6,dT('Reset','إعادة الضبط'),demoResetting?'<p>'+dT('Delete all demo data? Your real journey stays as it is.','هل تحذف كل بيانات العرض؟ تبقى رحلتك الحقيقية كما هي.')+'</p>'+iactions(ibtn('demoResetYes',dT('Yes, delete demo data','نعم، احذف بيانات العرض'),'coral'),ibtn('demo',dT('Cancel','إلغاء'),'ghost')):iactions(ibtn('demoReset',dT('Reset demo data','أعد ضبط بيانات العرض'),'ghost')));
 }
 return '<section class="dashboard book" aria-label="'+dT('Circle simulation','محاكاة الحلقة')+'"><div class="dash-bg" aria-hidden="true"></div>'+demoBanner()+'<header class="dash-top"><span class="dash-brand-mark"><img src="'+(state.lang?'art/rawiya-ar.svg':'art/rawiya-en.svg')+'" alt="Rawiya"></span><div class="dash-top-actions"><button class="dash-chipbtn" data-act="language">'+dashIcon('globe')+'<span>'+(state.lang?'English':'العربية')+'</span></button><button class="dash-exitbtn" data-act="demoExit">'+dashIcon('exit')+'<span>'+dT('Leave the demo','اخرج من العرض')+'</span></button></div></header><main class="dash-main book-main" id="dash-main">'+dashHead('circle',dT('PRESENTER TOOL','أداة العرض'),dT('Circle simulation','محاكاة الحلقة'),dT('Run the whole Circle journey on one device, from the first mission to a confirmed project.','شغّل رحلة الحلقة كاملة على جهاز واحد، من المهمة الأولى إلى المشروع المؤكَّد.'))+moneyNote()+body+'</main></section>';
}
function demoAction(act){
 if(!demoMode||!act.startsWith('demo'))return false;
 const [name,id='',extra='']=act.split(':'),c=demoCircle(),open=c&&openHarvests(c)[0],before=c?.harvests.length||0;
 const member=c&&circleProfiles(c).find(p=>p.id===id);
 demoResetting=name==='demoReset';tone(392);
 if(name==='demoExit'){location.hash='';return true}
 if(name==='demoSize')demoSize=clamp(Number(id)||1,1,circleConfig.maxMembers);
 else if(name==='demoCreate')demoCreate(demoSize);
 else if(name==='demoResetYes'){
  const {lang,sound}=state;
  Object.assign(journey,{profiles:[],active:-1,circles:{}});state=player(null,lang,sound);world=null;
  try{for(const key of [profilesKey,backupKey,impactKey])localStorage.removeItem(key)}catch{}
  impactData=null;
 }else if(c){
  if(name==='demoMember'&&circleProfiles(c).length<circleConfig.maxMembers)demoMember(circleProfiles(c).length);
  else if(name==='demoFace'&&member)member.hero=1-member.hero;
  else if(name==='demoPlay'&&member)demoSession(member);
  else if(name==='demoAdd'&&member)demoPoints(c,member,25);
  else if(name==='demoAll')circleProfiles(c).forEach(demoSession);
  else if(name==='demoFill')demoFill(c);
  else if(name==='demoGoalSave'){const n=impactNumber(ivalue('demoGoal'));if(Number.isInteger(n)&&n>=10){c.goal=n;iclear('demoGoal');circleUnlock(c)}}
  else if(name==='demoVote'&&open)castVote(c,open,id,extra);
  else if(name==='demoLead'&&open)leaderChoose(c,open,id,extra);
  else if(name==='demoVotes'&&open){const picks=ballot();open.voters.forEach((v,i)=>castVote(c,open,v,picks[[0,1,0,2,0][i%5]%picks.length].id))}
  else if(name==='demoTie'&&open)demoTie(c,open);
  else if(name==='demoSkip'&&open){open.closes=new Date(Date.now()-1).toISOString();settleHarvest(c,open)}
  else if(name==='demoStep'){const h=c.harvests.findLast(x=>x.project);if(h){advanceHarvest(h);dashOpen=h.id}}
  else if((name==='demoView'&&member)||name==='demoOpen'){
   if(member)switchPlayer(id);
   return dashShow(name==='demoOpen'?id:'dashHome');
  }
  save();
  if(c.harvests.length>before){reward();notice(dT('Impact Goal reached. A Harvest is unlocked.','بلغتم هدف الأثر وفُتح الحصاد.'))}
 }
 const place=name==='demo'?0:ui.scrollTop;
 show('demo');ui.scrollTo?.({top:place,behavior:'instant'});
 return true;
}
if(demoMode&&typeof document!=='undefined')document.addEventListener('change',event=>{
 const id=event.target?.dataset?.demo;
 if(!id)return;
 const p=journey.profiles.find(x=>x.id===id),problem=p?renamePlayer(p,event.target.value):'';
 if(problem){event.target.value=p.name;$('problem').textContent=t(problem)}else{$('problem').textContent='';save()}
});
// Adding or removing #demo changes which saves are used, so the page starts fresh.
if(typeof window!=='undefined')window.addEventListener('hashchange',()=>{if(/[#&]demo\b/.test(location.hash)!==demoMode)location.reload()});

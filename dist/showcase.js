'use strict';
// "Load demo": one click fills the app with a campaign in progress. The data has its own
// storage keys (see showcaseMode in progress.js), so real journeys, Circles and campaigns
// are neither read nor changed, and nothing here is ever sent to a server.
const showcaseKeys=['rawiya.showcase.profiles.v1','rawiya.showcase.profiles.v1.backup','rawiya.showcase.impact.v1','rawiya.showcase.session.v1'];
function showcaseLoad(on){
 if(demoMode)return;
 try{
  for(const key of showcaseKeys)localStorage.removeItem(key);
  if(on)localStorage.setItem(showcaseFlag,JSON.stringify({showcase:true,fresh:true,lang:state.lang}));else localStorage.removeItem(showcaseFlag);
 }catch{notice(t('offline'));return}
 location.reload();
}
// The banner that stays on screen while the demo data is loaded.
const showcaseBanner=()=>showcaseMode?'<div class="demo-banner" role="note"><span><b>'+dT('DEMO DATA','بيانات تجريبية')+'</b> '+dT('These people and results are invented.','هؤلاء الأشخاص والنتائج من نسج الخيال.')+'</span><button data-act="sessionClear">'+dT('Leave the demo','اخرج من العرض')+'</button></div>':'';
// Runs once, on the first page load after the click.
function showcaseStart(){
 if(!showcaseMode){
  if(!demoMode&&typeof location!=='undefined'&&/[#&]showcase\b/.test(location.hash+location.search)){location.hash='';showcaseLoad(true)}
  return;
 }
 let flag={};
 try{flag=JSON.parse(localStorage.getItem(showcaseFlag))||{}}catch{}
 if(!flag.fresh)return;
 showcaseBuild(flag.lang===0?0:1);
 save();
 if(!impactSave()){
  // A nearly full browser still gets the demo, without its pictures.
  for(const row of impactDb().submissions)if(row.report)row.report.photo='';
  for(const entry of impactDb().ledger)if(entry.receipt)entry.receipt.photo='';
  impactSave();
 }
 try{localStorage.setItem(showcaseFlag,JSON.stringify({showcase:true,lang:flag.lang}))}catch{}
}
function showcaseBuild(lang){
 const club='NUR CIRCLE',monday=back=>weekKey(new Date(Date.now()-back*604800000)),day=86400000,stamp=ms=>new Date(Math.min(ms,Date.now())).toISOString();
 Object.assign(journey,{profiles:[],active:0,circles:{}});
 // The Circle the presenter plays. Huda is a member and also an organiser.
 const people=[bi('Amal','أمل'),bi('Badr','بدر'),bi('Sara','سارة'),bi('Huda','هدى')].map((name,i)=>{
  const p=player(i===1?0:1,lang,true,club,name[lang]);
  Object.assign(p,{stage:12,xp:140,done:mainJobs.slice(0,3).map(job=>job.id),unlockedWorlds:worlds.map(w=>w.id),intros:Object.fromEntries(worlds.map(w=>[w.id,true]))});
  for(const id of ['jar-harira','jar-hammer'])(p.tales??={})[id]={i:taleById(id).steps.length,found:[],right:0,picked:-1,done:monday(1)+'T10:00:00.000Z'};
  defaults(p);journey.profiles.push(p);memberKey(p);
  return p;
 });
 state=people[0];
 // One Harvest has already been voted on and delivered, by the ordinary rules.
 const circle=circleOf(state);
 people.forEach((p,i)=>Object.assign(circleOf(p).members[p.id],{points:[190,170,150,110][i],missions:[9,8,7,5][i],last:impactNow()}));
 for(const h of circleUnlock(circle)){
  h.voters.forEach((id,i)=>castVote(circle,h,id,i===1?'water':'food'));
  advanceHarvest(h);advanceHarvest(h);people.forEach(p=>p.seen.push(h.id));
 }
 people.forEach(p=>unlockBadges(p));

 const db=impactData={version:1,submissions:[],verifications:[],ledger:[],campaigns:[impactTouch({
  id:'demo-knowledge',name:'Knowledge for Good',title:bi('Knowledge for Good','المعرفة من أجل الخير'),sponsor:'Nusantara Telco (demo)',
  goal:dT('Encourage 500 young people to learn, then act for their neighbours','تشجيع 500 شاب وشابة على التعلّم ثم العمل من أجل جيرانهم'),
  seats:500,themes:impactThemes.map(x=>x.id),cap:5000,rateLearn:5,rateShare:40,rateActivity:120,milestones:[{at:50,bonus:250},{at:100,bonus:500}],
  charity:'kitchen',season:'general',from:monday(3)+'T00:00:00.000Z',closedAt:''})]};
 const mine=people.map(impactMemberKey),others=n=>Array.from({length:n},(_,i)=>'m:'+i);
 const circles=[
  {club,group:'youth',keys:mine,by:'campus',weeks:[3,2,1]},
  {club:'CAMPUS LIGHTS',group:'student',keys:others(5),by:'mosque',weeks:[3,2,1,0]},
  {club:'KAMPUNG HARMONI',group:'family',keys:others(4),by:'mosque',weeks:[3,2,1]}
 ];
 const notes=[
  dT('Cooked and shared a warm dinner on our street.','طبخنا عشاءً دافئًا وتقاسمناه في حيّنا.'),
  dT('Ran a free reading evening for children.','أقمنا أمسية قراءة مجانية للأطفال.'),
  dT('Cleaned the lane and planted herbs by the mosque.','نظّفنا الدرب وزرعنا أعشابًا بجانب المسجد.'),
  dT('Packed food boxes for older neighbours.','جهّزنا صناديق طعام لكبار السن من الجيران.')];
 const events=[];
 circles.forEach((c,n)=>{
  db.submissions.push(impactTouch({id:'circle:'+c.club,type:'circle',circle:c.club,group:c.group,organiser:''}));
  for(const back of c.weeks){
   const week=monday(back),theme=impactThemeFor(week),keys=c.keys.slice(0,c.keys.length-(back===3?1:0)),note=notes[(n+back)%notes.length],at=Date.parse(week)+(4*24+n*2)*3600000;
   const row=impactTouch({id:'weekly:'+c.club+':'+week,type:'weekly',circle:c.club,week,theme:theme.id,size:c.keys.length,returned:false,chosen:'i1',
    members:Object.fromEntries(keys.map(key=>[key,{challenges:theme.learn.map(x=>x.job.id)}])),votes:Object.fromEntries(keys.map(key=>[key,'i1'])),
    ideas:[{id:'i1',by:keys[0],name:c.club===club?people[0].name:'',text:note,at:stamp(at-2*day)}],
    report:{what:note,helpers:keys.length+n,beneficiaries:[18,32,24][n]+back*3,photo:impactSampleBoard(n+back),note,forSponsor:true,at:stamp(at-day/2)}});
   db.submissions.push(row);events.push({row,by:c.by,at:stamp(back?at:Date.now()),back});
  }
 });
 // Confirm in date order, exactly as the organisers would have done. The newest pledge
 // still waits for its receipt, so the charity has something to do in the demo.
 const charity=impactPartners[0];
 for(const {row,by,at,back} of events.sort((a,b)=>a.at.localeCompare(b.at)))for(const entry of impactConfirm(row,by,at)){
  if(!back)continue;
  const when=stamp(Date.parse(at)+day),date=when.slice(0,10);
  Object.assign(entry,{deliveredAt:when,deliveredBy:charity.id,receipt:{amount:entry.amount,date,photo:impactSampleReceipt(entry.amount,date,charity.label[0])}});
 }
 // This week is under way: Badr has finished his part, and Amal has not started.
 const week=weekKey(),now=impactSubmission(week,true,club),badr=mine[1],learned=impactThemeFor(week).learn.map(x=>x.job.id),idea=dT('Cook one extra pot and share it with our street.','نطبخ قدرًا إضافيًا ونتقاسمه مع أهل شارعنا.');
 now.members[badr]={challenges:learned};now.votes[badr]='i1';now.ideas.push({id:'i1',by:badr,name:people[1].name,text:idea,at:impactNow()});
 impactPersonal(week,people[1]).learn.push(...learned);
 people[1].impact.ideas.push({week,theme:impactThemeFor(week).id,text:idea});people[1].impact.votes[week]='i1';
}

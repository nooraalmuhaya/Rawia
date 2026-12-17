'use strict';
// Circle rules: lasting points, Impact Goals, Harvests, votes and simulated funding.
// Records live inside the journey save (journey.circles), so a player's XP and the
// Circle's points are always written together. The rules here run local Circles, whose
// members share one browser. An online Circle is a copy of the server's (see online.js):
// it is read here but never changed. Nothing here moves real money.

// ---------------------------------------------------------------- Settings
const circleConfig={
 maxMembers:5,
 // Circle points needed for each Harvest, by Circle size (1 to 5 members).
 goals:[120,220,320,420,500],
 voteHours:48,
 // Simulated sponsor money released by one Harvest, by Circle size, in RM.
 sponsor:bi('Nusantara Telco (demo)','نوسانتارا تيلكو (تجريبي)'),
 perHarvest:[60,90,120,150,180],
 fundCap:5000
};
// cost is the simulated price of one unit, used to estimate what an amount could cover.
const impactProjects=[
 {id:'water',icon:'drop',tone:'teal',goal:900,cost:15,
  title:bi('Clean water wells','آبار الماء النظيف'),
  text:bi('Repair a village well and bring clean water closer to homes.','إصلاح بئر القرية وتقريب الماء النظيف من البيوت.'),
  unit:bi('household water supplies','حصة ماء منزلية'),partner:bi('Clear Spring Water Trust (demo)','وقف النبع الصافي (تجريبي)')},
 {id:'food',icon:'basket',tone:'gold',goal:500,cost:5,
  title:bi('Food packs','سلال الغذاء'),
  text:bi('Pack staple food for families who are short this month.','تجهيز المؤن الأساسية لعائلات تحتاج إليها هذا الشهر.'),
  unit:bi('food packs','سلة غذاء'),partner:bi('Al-Jar Community Kitchen (demo)','مطبخ الحيّ المجتمعي (تجريبي)')},
 {id:'flood',icon:'shield',tone:'coral',goal:800,cost:40,
  title:bi('Flood relief','إغاثة الفيضانات'),
  text:bi('Prepare dry clothes, blankets and cleaning kits before the rain season.','تجهيز الملابس الجافة والأغطية وأدوات التنظيف قبل موسم الأمطار.'),
  unit:bi('relief kits','حقيبة إغاثة'),partner:bi('Safe Homes Flood Relief (demo)','بيوت آمنة لإغاثة الفيضانات (تجريبي)')},
 {id:'community',icon:'book',tone:'plum',goal:600,cost:30,
  title:bi('Community support','دعم المجتمع'),
  text:bi('Run study evenings and visits for older neighbours.','تنظيم أمسيات للدراسة وزيارات لكبار السن.'),
  unit:bi('support sessions','جلسة دعم'),partner:bi('Open Pages Learning Fund (demo)','صندوق صفحات مفتوحة للتعلّم (تجريبي)')},
 {id:'green',icon:'leaf',tone:'sage',goal:400,cost:10,
  title:bi('Green spaces','المساحات الخضراء'),
  text:bi('Plant shade trees and care for a shared garden.','غرس أشجار الظل والعناية بحديقة مشتركة.'),
  unit:bi('trees planted and watered','شجرة تُغرس وتُسقى'),partner:bi('Canal Garden Group (demo)','مجموعة حديقة القناة (تجريبي)')}
];
const impactProject=id=>impactProjects.find(p=>p.id===id)||impactProjects[0];
// The order is fixed: READY TO VOTE, COMMITTED, SENT, CONFIRMED.
const harvestSteps=[
 {id:'ready',icon:'clock',tone:'gold',label:bi('Ready to vote','جاهز للتصويت')},
 {id:'committed',icon:'hands',tone:'coral',label:bi('Committed','تم الالتزام')},
 {id:'sent',icon:'arrow',tone:'plum',label:bi('Sent','أُرسل')},
 {id:'confirmed',icon:'check',tone:'teal',label:bi('Confirmed','تم التأكيد')}
];
const harvestStep=h=>harvestSteps.findIndex(s=>s.id===h.status);

// ------------------------------------------------------------ Player identity
// A picture is only a picture. Any number of members may choose the same one,
// and the display name is always chosen separately.
const avatars=[
 {hero:0,label:bi('Cream jacket','السترة العاجية')},
 {hero:1,label:bi('Burgundy coat','المعطف العنّابي')}
];
const playerName=p=>p.name||[bi('Traveller','مسافر'),bi('Traveller','مسافرة')][p.hero?1:0][state.lang];
const cleanName=text=>String(text??'').replace(/[\u0000-\u001f‎‏‪-‮<>]/g,'').replace(/\s+/g,' ').trim().slice(0,22);
function nameProblem(p,name){
 if(!name)return 'nameEmpty';
 if(p.club&&journey.profiles.some(m=>m!==p&&m.club===p.club&&m.name.toLowerCase()===name.toLowerCase()))return 'duplicate';
 return '';
}
// Weekly Impact records people by key. The key stays the same when a name changes.
function memberKey(p){
 if(!p.key){
  const base=String(p.name||'').toLowerCase();
  p.key=p.club&&journey.profiles.some(m=>m!==p&&m.club===p.club&&(m.key||'')===base)?base+'#'+p.id:base;
 }
 return p.key;
}
function renamePlayer(p,text){
 const name=cleanName(text),problem=nameProblem(p,name);
 if(problem)return problem;
 const key='m:'+memberKey(p);
 p.name=name;
 if(p.club)for(const row of impactDb().submissions)if(row.circle===p.club)for(const idea of row.ideas||[])if(idea.by===key)idea.name=name;
 return '';
}

// ------------------------------------------------------------- Circle records
const circleId=p=>p.online?'online:'+p.online.id:p.club||'solo:'+p.id;
// Other online members are light records, not journeys stored in this browser.
const circleEveryone=c=>c.online?c.people.map(m=>journey.profiles.find(p=>p.id===m.id)||m):journey.profiles;
const circleProfiles=c=>c.online?circleEveryone(c).filter((_,i)=>!c.people[i].gone):journey.profiles.filter(p=>circleId(p)===c.id);
const circlePerson=(c,id)=>circleEveryone(c).find(p=>p.id===id);
const circleSize=c=>Math.max(1,Math.min(circleConfig.maxMembers,circleProfiles(c).length));
const circleTotal=c=>Object.values(c.members).reduce((sum,m)=>sum+m.points,0);
const circleSpent=c=>c.harvests.reduce((sum,h)=>sum+h.goal,0);
const circleGoal=c=>c.goal||circleConfig.goals[circleSize(c)-1];
function circleOf(p=state){
 journey.circles??={};
 const id=circleId(p);
 if(p.online)return journey.circles[id]??={id,online:true,name:'',code:'',leader:'',goal:0,people:[{id:p.id}],members:{[p.id]:{points:0,missions:0,last:''}},harvests:[]};
 const c=journey.circles[id]??={id,created:new Date().toISOString(),leader:p.id,goal:0,members:{},harvests:[]};
 if(!c.members[p.id]){
  // A journey from before lasting totals starts with everything it can prove it earned.
  const earned=p.seeded?0:Math.max(p.contribution||0,p.carried||0,p.done.reduce((sum,key)=>{
   const job=bank[key]||bookJobs.find(j=>j.id===key);
   return sum+(job?balance.rewards[job.difficulty].contribution:0);
  },0));
  c.members[p.id]={points:earned,missions:p.seeded?0:p.done.length,last:''};
  p.seeded=true;delete p.carried;
 }
 return c;
}
function circleProgress(c){
 const total=circleTotal(c),goal=circleGoal(c),into=Math.max(0,total-circleSpent(c));
 return {total,goal,into,left:Math.max(0,goal-into),pct:Math.min(100,into/goal*100)};
}
function circleCredit(p,points){
 const c=circleOf(p),m=c.members[p.id];
 m.points+=points;m.missions++;m.last=new Date().toISOString();
 return circleUnlock(c,p.id);
}
// Each Harvest uses exactly one goal's worth of points. Anything above stays for the next.
function circleUnlock(c,lastId='',now=Date.now()){
 const opened=[];
 while(opened.length<12){
  const goal=circleGoal(c);
  if(circleProgress(c).into<goal)break;
  const given=id=>c.harvests.reduce((sum,h)=>sum+(h.shares[id]||0),0),shares={};
  let need=goal;
  // The newest points are the ones carried forward, so the last earner is counted last.
  for(const id of Object.keys(c.members).sort((a,b)=>(a===lastId)-(b===lastId))){
   const part=Math.min(need,Math.max(0,c.members[id].points-given(id)));
   if(part)shares[id]=part;
   need-=part;
  }
  const no=c.harvests.length+1,people=circleProfiles(c);
  const code=c.id.startsWith('solo:')?'SOLO-'+c.id.slice(-4).toUpperCase():c.id.replace(/[^\p{L}\p{N}]+/gu,'-');
  const h={id:'HV-'+code+'-'+String(no).padStart(3,'0'),no,goal,size:circleSize(c),shares,voters:people.map(p=>p.id),votes:{},
   status:'ready',at:new Date(now).toISOString(),closes:new Date(now+circleConfig.voteHours*3600000).toISOString(),
   leaderMustChoose:false,tied:[],tieBroken:false,project:'',amount:0,decided:'',sent:'',confirmed:'',ref:'',evidence:''};
  c.harvests.push(h);opened.push(h);
  for(const p of people)jot(p,'harvest',h.id);
 }
 return opened;
}

// -------------------------------------------------------------------- Voting
// Local Circles share one simulated fund. Each online Circle has its own, kept by the server.
const fundCircles=c=>c?.online?[c]:Object.values(journey.circles||{}).filter(x=>!x.online);
const projectFunded=(id,c)=>fundCircles(c).reduce((sum,c)=>sum+c.harvests.reduce((s,h)=>s+(h.project===id?h.amount:0),0),0);
const fundUsed=()=>impactProjects.reduce((sum,p)=>sum+projectFunded(p.id),0);
// A fully funded project leaves the ballot unless every project is full.
function ballot(c){
 const open=impactProjects.filter(p=>projectFunded(p.id,c)<p.goal);
 return open.length?open:impactProjects;
}
function tally48(h){
 const counts={};
 for(const id of Object.values(h.votes))counts[id]=(counts[id]||0)+1;
 return counts;
}
function castVote(c,h,pid,project,now=Date.now()){
 settleHarvest(c,h,now);
 if(h.status!=='ready'||h.leaderMustChoose||h.votes[pid]||!h.voters.includes(pid)||!ballot().some(p=>p.id===project))return false;
 h.votes[pid]=project;
 const p=journey.profiles.find(x=>x.id===pid);
 if(p)jot(p,'vote',h.id);
 settleHarvest(c,h,now);
 return true;
}
// Closes when everyone has voted or the time is up. The Leader settles a tie, and a
// vote nobody took part in. Nothing expires: the Harvest waits until it is decided.
function settleHarvest(c,h,now=Date.now()){
 if(h.status!=='ready'||h.leaderMustChoose)return false;
 if(Object.keys(h.votes).length<h.voters.length&&now<Date.parse(h.closes))return false;
 const counts=tally48(h),top=Math.max(0,...Object.values(counts));
 const tied=top?Object.keys(counts).filter(id=>counts[id]===top):ballot().map(p=>p.id);
 if(tied.length===1){fundHarvest(h,tied[0],now);return true}
 h.tied=tied;
 const lead=h.votes[c.leader];
 if(tied.includes(lead)){h.tieBroken=true;fundHarvest(h,lead,now);return true}
 h.leaderMustChoose=true;
 return true;
}
function leaderChoose(c,h,pid,project,now=Date.now()){
 if(!h.leaderMustChoose||pid!==c.leader||!h.tied.includes(project))return false;
 h.leaderMustChoose=false;h.tieBroken=true;
 fundHarvest(h,project,now);
 return true;
}
function fundHarvest(h,project,now){
 h.amount=Math.min(circleConfig.perHarvest[h.size-1],Math.max(0,circleConfig.fundCap-fundUsed()));
 h.project=project;h.status='committed';h.decided=new Date(now).toISOString();
 h.ref='SIM-'+project.toUpperCase()+'-'+h.id.slice(3);
}
// The partner's steps. In this build they are always simulated.
function advanceHarvest(h,now=Date.now()){
 const at=new Date(now).toISOString();
 if(h.status==='committed'){h.status='sent';h.sent=at;return true}
 if(h.status==='sent'){h.status='confirmed';h.confirmed=at;h.evidence='SIM-NOTE-'+h.id.slice(3);return true}
 return false;
}
function settleAll(now=Date.now()){
 let changed=false;
 for(const c of Object.values(journey.circles||{}))if(!c.online)for(const h of c.harvests)if(settleHarvest(c,h,now))changed=true;
 return changed;
}

// ------------------------------------------------------------- What needs you
const openHarvests=c=>c.harvests.filter(h=>h.status==='ready');
function circleAlerts(p=state){
 const c=circleOf(p),list=[];
 for(const h of openHarvests(c)){
  if(h.leaderMustChoose){if(c.leader===p.id)list.push({type:'tie',h})}
  else if(h.voters.includes(p.id)&&!h.votes[p.id])list.push({type:'vote',h});
 }
 for(const h of c.harvests)if(h.project&&h.voters.includes(p.id)&&!p.seen.includes(h.id))list.push({type:'result',h});
 return list;
}
function impactTotals(c){
 const decided=c.harvests.filter(h=>h.project);
 return {milestones:c.harvests.length,projects:new Set(decided.map(h=>h.project)).size,points:circleTotal(c),
  funding:decided.reduce((sum,h)=>sum+h.amount,0),pending:c.harvests.filter(h=>h.status!=='confirmed').length,
  confirmed:c.harvests.filter(h=>h.status==='confirmed').length};
}
// A solo traveller can open their own Circle to others and keep every point.
function nameCircle(p,text,name){
 const club=cleanName(text).toUpperCase(),who=cleanName(name);
 if(p.club||p.online)return 'taken';
 if(!club||!who)return 'needName';
 if(club.startsWith('SOLO:')||journey.profiles.some(m=>m.club===club)||journey.circles?.[club])return 'taken';
 const c=circleOf(p),old=c.id;
 p.club=club;p.name=who;p.key='';memberKey(p);
 c.id=club;journey.circles[club]=c;delete journey.circles[old];
 return '';
}
// Another tab of this browser saved. Take its copy, so neither tab overwrites the other.
if(typeof window!=='undefined')window.addEventListener('storage',event=>{
 if(event.key!==profilesKey||!event.newValue)return;
 const fresh=readJourney(profilesKey);
 const mine=fresh?.profiles.findIndex(p=>p.id===state.id)??-1;
 if(!fresh||(state.hero!==null&&mine<0))return;
 const stage=state.stage;
 Object.assign(journey,fresh);
 if(mine>=0){journey.active=mine;state=journey.profiles[mine];defaults(state)}
 if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
 if(screen==='dashboard'||screen==='home'||screen==='demo'||(screen==='play'&&stage!==state.stage))show(screen);
});

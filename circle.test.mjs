// Circles, Harvests, votes, saves, identity, missions and the demo route.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {scripts} from './sources.mjs';
const read=n=>readFileSync(new URL('dist/'+n+'.js',import.meta.url),'utf8');
const src=scripts.map(read).join('\n');
const el=()=>({dataset:{},classList:{add(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []}});
function run(code,stored={},hash=''){
 const nodes={},timers=[];
 const env={assert,stored,timers,console,URL,Blob,location:{hash,search:'',reload(){}},window:el(),document:{documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??=el()}},Image:class{decode(){return new Promise(()=>{})}},
  localStorage:{getItem(k){return stored[k]??null},setItem(k,v){stored[k]=String(v)},removeItem(k){delete stored[k]}},setTimeout(fn){timers.push(fn)},clearTimeout(){}};
 vm.runInNewContext(src+'\n;{'+helpers+code+'\n}',env);
 return stored;
}
const helpers=`
const clean=()=>assert(!/undefined|\\[object|NaN|null/.test(ui.innerHTML),screen+' '+dashTab+' '+(ui.innerHTML.match(/.{80}(undefined|\\[object|NaN|null).{40}/)||[''])[0]);
const join=(club,name,hero=0)=>{const p=player(hero,0,false,club,name);journey.profiles.push(p);defaults(p);memberKey(p);circleOf(p);state=p;journey.active=journey.profiles.length-1;return p};
const make=n=>{journey.profiles=[];journey.circles={};for(let i=0;i<n;i++)join('NOOR','P'+i,i%2);state=journey.profiles[0];journey.active=0;return circleOf()};
const credit=(p,n)=>pay(p,{xp:1,contribution:n},'mission','house');
const HOUR=3600000;
const everyPage=()=>{for(const lang of [0,1]){state.lang=lang;for(const a of ['dashHome','dashJourney','dashView:missions','dashWorld:ilm','dashWorld:ard','dashWorld:jar','dashView:journal','dashView:badges','dashCircle','circleView:members','circleView:shared','circleView:vote','circleView:history','dashMyImpact','actView:overview','actView:projects','actView:history','dashProfile','dashImpact']){action(a);assert.equal(screen,'dashboard',a);clean()}}state.lang=0};
`;
// Points, goals and carry-over for every Circle size.
run(`
for(const n of [1,2,3,4,5]){
 const c=make(n),goal=circleConfig.goals[n-1],people=journey.profiles;
 assert.equal(circleSize(c),n);assert.equal(circleGoal(c),goal);assert.equal(c.leader,people[0].id);
 credit(people[0],goal-1);assert.equal(c.harvests.length,0);assert.equal(circleProgress(c).left,1);
 const xp=people[n-1].xp;
 credit(people[n-1],8);
 assert.equal(c.harvests.length,1);assert.equal(circleProgress(c).into,7,'extra points carry over');
 assert.equal(people[n-1].xp,xp+1,'XP is separate from Circle points');
 const h=c.harvests[0];
 assert.equal(Object.values(h.shares).reduce((a,b)=>a+b),goal);assert.equal(h.status,'ready');assert.equal(h.voters.length,n);
 everyPage();
 // Everybody votes for the same project.
 people.forEach((p,i)=>{
  assert.equal(h.status,'ready');
  assert(castVote(c,h,p.id,'water'));assert(i===n-1||!castVote(c,h,p.id,'food'),'one vote each');
 });
 assert.equal(h.status,'committed');assert.equal(h.project,'water');assert.equal(h.amount,circleConfig.perHarvest[n-1]);
 assert.equal(impactTotals(c).funding,h.amount);assert.equal(impactTotals(c).pending,1);
 assert(advanceHarvest(h));assert.equal(h.status,'sent');assert(advanceHarvest(h));assert.equal(h.status,'confirmed');assert(h.evidence.startsWith('SIM'));assert(!advanceHarvest(h));
 assert.equal(impactTotals(c).confirmed,1);everyPage();
 // Weeks away, and a new week, take nothing from the Circle.
 const total=circleTotal(c);people.forEach(p=>rollover(p,'2099-01-01'));assert.equal(circleTotal(c),total);
 // Several goals at once open several Harvests.
 credit(people[0],goal*3);assert.equal(c.harvests.length,4);assert.equal(circleProgress(c).into,7);
 assert.equal(new Set(c.harvests.map(x=>x.id)).size,4);
}
`);
// Ties, silence, time limits and the Leader.
run(`
let c=make(4),[a,b,d,e]=journey.profiles;
const fresh=()=>{c=make(4);[a,b,d,e]=journey.profiles;credit(a,420);return c.harvests[0]};
let h=fresh();
castVote(c,h,a.id,'flood');castVote(c,h,b.id,'food');castVote(c,h,d.id,'food');castVote(c,h,e.id,'water');
assert.equal(h.project,'food');assert(!h.tieBroken);
h=fresh();castVote(c,h,b.id,'food');castVote(c,h,d.id,'water');castVote(c,h,e.id,'food');castVote(c,h,a.id,'water');
assert.equal(h.project,'water');assert(h.tieBroken,'the Leader’s own vote settles a tie');
// Nothing closes early. After 48 hours the cast votes decide.
h=fresh();castVote(c,h,b.id,'green');settleHarvest(c,h,Date.now()+47*HOUR);assert.equal(h.status,'ready');
settleHarvest(c,h,Date.now()+49*HOUR);assert.equal(h.project,'green');
// Late tie without the Leader's vote: only the Leader may choose, and only a tied project.
h=fresh();castVote(c,h,b.id,'green');castVote(c,h,d.id,'food');settleHarvest(c,h,Date.now()+49*HOUR);
assert(h.leaderMustChoose);assert.equal(h.status,'ready');everyPage();
assert(!leaderChoose(c,h,b.id,'food'));assert(!leaderChoose(c,h,a.id,'water'));assert(!castVote(c,h,e.id,'food'));
assert(leaderChoose(c,h,a.id,'food'));assert.equal(h.project,'food');
// Nobody voted: the Harvest waits for the Leader, however long that takes.
h=fresh();settleHarvest(c,h,Date.now()+9000*HOUR);assert.equal(h.status,'ready');assert(h.leaderMustChoose);assert.equal(h.tied.length,5);
assert.equal(circleProgress(c).total,420);
// A member who joins later cannot vote on an earlier Harvest.
h=fresh();const late=join('NOOR','Late');assert(!castVote(c,h,late.id,'food'));everyPage();
assert.equal(canJoin(journey.profiles,'NOOR','Six',false),'fullCircle');
// Funding never passes the cap.
c=make(5);for(let i=0;i<60;i++){credit(journey.profiles[0],500);const x=c.harvests.at(-1);journey.profiles.forEach(p=>castVote(c,x,p.id,ballot()[0].id))}
assert.equal(fundUsed(),Math.min(circleConfig.fundCap,180*60));assert(impactTotals(c).funding<=circleConfig.fundCap);
// A custom goal applies to new Harvests only.
c=make(2);c.goal=50;credit(journey.profiles[0],60);assert.equal(c.harvests[0].goal,50);c.goal=200;assert.equal(circleProgress(c).into,10);
`);
// Voting and identity through the real screens.
run(`
const c=make(3),[a,b,d]=journey.profiles;
credit(a,320);action('dashboard');assert(ui.innerHTML.includes('home-alert'));clean();
action('dashVote');const h=c.harvests[0];
action('voteCast:'+h.id);assert.equal(Object.keys(h.votes).length,0,'a project must be chosen first');
action('votePick:food');action('voteCast:'+h.id);assert.equal(h.votes[a.id],'food');clean();
action('dashSwitch:'+b.id);assert.equal(state,b);action('votePick:food');action('voteCast:'+h.id);
action('dashSwitch:'+d.id);action('votePick:water');action('voteCast:'+h.id);
assert.equal(h.project,'food');assert(ui.innerHTML.includes('vote-result'));clean();
assert(!circleAlerts(d).length);assert.equal(circleAlerts(a)[0].type,'result');
assert.equal(JSON.parse(stored[profilesKey]).circles.NOOR.harvests[0].project,'food');
// Same picture for everyone, different names, safe text.
for(const p of journey.profiles){state=p;action('dashHero1')}
assert(journey.profiles.every(p=>p.hero===1));
const key=memberKey(d);
action('dashProfile');$('travellerName').value='<b>"Nūr & Co"</b>';action('dashNameSave');
assert.equal(memberKey(d),key,'renaming keeps the member’s record');assert(!/[<>]/.test(d.name));everyPage();
$('travellerName').value='p0';action('dashNameSave');assert.equal($('problem').textContent,t('duplicate'));
$('travellerName').value='   ';action('dashNameSave');assert.equal($('problem').textContent,t('nameEmpty'));
state=a;action('circleLead:'+b.id);assert.equal(c.leader,b.id);action('circleLead:'+a.id);assert.equal(c.leader,b.id,'only the Leader hands over');
// A solo player opens their Circle without losing points.
const solo=join('','');credit(solo,30);action('dashCircle');$('circleName').value='New Moon';$('circleNick').value='Sol';action('circleOpen');
assert.equal(solo.club,'NEW MOON');assert.equal(circleTotal(circleOf(solo)),30);assert.equal(circleOf(solo).leader,solo.id);everyPage();
`);
// Every mission can be finished in both languages, and it resumes after a reload.
const text=/[\u0600-\u06ff]/;
run(`
const pairs=[];const walk=x=>{if(Array.isArray(x)&&x.length===2&&x.every(v=>typeof v==='string'))pairs.push(x);else if(x&&typeof x==='object')Object.values(x).forEach(walk)};
[tales,worlds,taleKinds,taleCast,impactProjects,harvestSteps,avatars,dashBadges,dashNav,impactChain,demoNames].forEach(walk);
assert(pairs.length>400);
for(const [en,ar] of pairs){assert(en.trim()&&ar.trim());assert(/[\\u0600-\\u06ff]/.test(ar),en);assert(!/[\\u0600-\\u06ff]/.test(en.replaceAll('ﷺ','')),en)}
 assert.equal(tales.length,19);assert.equal(new Set(tales.map(x=>x.id)).size,19);
 for(const w of worlds)for(const k of taleKinds)assert(tales.some(x=>x.world===w.id&&x.type===k.id),w.id+' '+k.id);
 const letters=[0,0,0,0];
 for(const tale of tales){
  const asks=tale.steps.filter(s=>s.kind==='ask');
  if(tale.type==='interactive')assert.equal(asks.length,0,tale.id);
  else assert(asks.length>=4,tale.id);
  if(asks.length)assert(tale.source,tale.id);
  for(const q of asks){
   assert(q.level&&q.format,tale.id+' ask metadata');
   if(q.open)assert.equal(q.options.length,0,tale.id+' open ask');
   else{assert(q.options.length>=2&&q.options.length<=4,tale.id+' options');assert(q.answer>=0&&q.answer<q.options.length,tale.id+' answer');letters[q.answer]++}
  }
  for(const s of tale.steps){if(s.kind==='say')assert(taleCast[s.who]);if(s.kind==='go')assert(talePlaces[s.place]);if(s.kind==='collect')assert.equal(s.places.length,s.items.length)}
 }
 assert(letters.every(n=>n>=10),'answers are spread over A, B, C and D: '+letters);
 for(const id of ['jar-grocery-bag','jar-garden-for-all','jar-new-neighbour','jar-water-running','jar-helping-hands','jar-lost-puppy']){
  const asks=taleById(id).steps.filter(s=>s.kind==='ask');
  assert(asks.filter(q=>q.open).length>=2,id+' has open reflection');
  assert.equal(new Set(asks.map(q=>q.level)).size,3,id+' levels');
  assert(new Set(asks.map(q=>q.format)).size>=4,id+' formats');
 }
function solveTask(){
 const j=challenge,pick=i=>action('pick'+i);assert(j.tale);
 const health=state.health;$('quantity').value='';action('check');assert.equal(screen,'bank');assert.equal(state.health,health,'stories cost no hearts');clean();
 if(j.kind==='memory')action('hide');
 if(j.kind==='math')$('quantity').value=String(j.answer[0]);
 else if(j.kind==='match')j.answer.forEach((v,i)=>{pick(i);pick(v)});
 else if(j.kind==='allocate')j.answer.forEach((v,i)=>{for(let k=0;k<v;k++)pick(i*2+1)});
 else if(j.kind==='rotate'||j.kind==='pipes')j.answer.forEach((v,i)=>{for(let k=0;k<v;k++)pick(i)});
 else j.answer.forEach(pick);
 action('check');
}
for(const lang of [0,1])for(const stage of [0,4,9,24]){
 const p=join('','Reader');p.lang=lang;p.stage=stage;p.unlockedWorlds=['jar','ilm','ard'];
 for(const tale of tales){
  if(!worldOpen(worldById(tale.world))){action('tale:'+tale.id);assert.equal(state.tale,'');continue}
  const before=circleOf().members[p.id].points,xp=p.xp;
  world=createMotion(interact);show('play',true);
  action('tale:'+tale.id);let guard=0;
  while(taleStep()&&guard++<60){
   const kind=taleStep().kind;clean();
   assert.equal(JSON.parse(stored[profilesKey]).profiles[journey.active].tales[tale.id].i,taleRun().i,'saved at every step');
   if(taleWalking()){assert.equal(screen,'play');assert(ui.innerHTML.includes('id="marker"'));action('travel');for(let n=0;n<1600&&screen==='play'&&taleStep()?.kind===kind&&world.state.path.length;n++)world.tick(16);assert(world.state.p[1]>0)}
   else if(kind==='task'){assert.equal(screen,'bank');solveTask()}
   else if(kind==='ask'){assert.equal(screen,'tale');const s=taleStep();
    if(s.open){$('taleOpen').value='';action('taleOpenSubmit');assert.equal(taleRun().picked,-1,'an empty open answer is not accepted');$('taleOpen').value='My thoughtful answer, with a reason.';action('taleOpenSubmit');assert.equal(taleRun().picked,0);clean();action('taleNext')}
    else{action('taleNext');assert.equal(taleStep(),s,'an answer is needed');action('taleAnswer'+s.answer);action('taleAnswer'+((s.answer+1)%s.options.length));assert.equal(taleRun().picked,s.answer);clean();action('taleNext')}}
   else action('taleNext');
  }
  assert(guard<60,tale.id);assert.equal(screen,'tale');clean();assert(taleDone(p,tale.id));
  assert(p.xp>xp);const gain=circleOf().members[p.id].points-before;assert(gain>=10&&gain<=20,tale.id+' '+gain);
  if(tale===tales[0]){
   // Replays pay nothing.
   const points=circleTotal(circleOf());action('tale:'+tale.id);state.tales[tale.id].i=tale.steps.length;finishTale();assert.equal(circleTotal(circleOf()),points);
  }
  action('taleJourney');assert.equal(state.tale,'');assert.equal(screen,'play');
 }
 assert.equal(p.stage,stage,'stories never move the main journey');everyPage();
}
// The Book of Ihsan opens its own puzzle, not a main mission.
const p=join('','Book');p.stage=24;world=createMotion(interact);show('play',true);
action('bookJob1');assert.equal(screen,'bank');assert.equal(challenge.id,'ihsan-amanah');
challenge.answer.forEach((v,i)=>{for(let k=0;k<v;k++)action('pick'+(i*2+1))});action('check');
assert(p.book.pages.includes('ihsan-amanah'));assert.equal(p.stage,24);
`);
// Leave for days and come back: same save, same step, same Circle.
{
 const stored=run(`
 action('mode');action('circleMode');action('create');$('code').value='Noor';$('nickname').value='Amal';action('register');
 $('heroName').value='Amal';action('hero1');action('heroGo');
 state.stage=4;state.unlockedWorlds=['jar','ilm'];world=createMotion(interact);show('play',true);
 action('tale:ilm-timeline');action('taleNext');
 for(const i of challenge.answer)action('pick'+i);action('check');
 action('taleAnswer2');credit(state,30);save();
 `);
 const raw=stored['rawiya.al-jar.profiles.v2'];
 run(`
 assert.equal(stored[profilesKey],${JSON.stringify(raw)},'loading alone writes nothing');
 assert.equal(state.name,'Amal');assert.equal(state.hero,1);assert.equal(state.club,'NOOR');
 assert.equal(circleTotal(circleOf()),30);assert.equal(state.tale,'ilm-timeline');assert.equal(taleRun().picked,2);
 assert(ui.innerHTML.includes('Resume Journey')||ui.innerHTML.includes('متابعة الرحلة'));
 action('begin');assert.equal(screen,'tale');assert(ui.innerHTML.includes('tale-why'));
 action('taleLeave');assert.equal(state.tale,'');action('tale:ilm-timeline');assert.equal(taleRun().picked,2);
 `,stored);
 // A damaged save falls back to the spare copy.
 run(`assert.equal(state.name,'Amal');`,{'rawiya.al-jar.profiles.v2':'{broken','rawiya.al-jar.profiles.v2.backup':raw});
}
// A save from before this update keeps its progress and is credited fairly.
run(`
assert.equal(journey.profiles.length,2);const [a,b]=journey.profiles;
assert(a.id&&b.id&&a.id!==b.id);assert.equal(a.stage,24);assert.equal(a.xp,170);
const c=circleOf(a);assert(c.members[a.id].points>=100);assert.equal(c.leader,a.id);
assert.equal(a.journal.filter(e=>e.type==='mission').length,2);everyPage();
`,{'rawiya.al-jar.profiles.v2':JSON.stringify({active:0,profiles:[
 {hero:0,lang:0,sound:false,club:'OLD',name:'Badr',stage:24,coins:9,diamonds:1,xp:170,done:['house','lantern'],week:'2026-11-02',contribution:100,rounds:0,weekly:false,history:[{date:'2026-11-02',place:1}],found:[0,1]},
 {hero:1,lang:1,sound:false,club:'OLD',name:'Sara',stage:2,coins:0,diamonds:0,xp:0,done:[],week:'2026-11-02',contribution:0,rounds:0,weekly:false}]})});
// The demo route: whole flow for 1 to 5 members, in its own storage.
{
 const real=JSON.stringify({active:0,profiles:[{hero:0,lang:0,sound:false,club:'',name:'Real',stage:5,coins:0,diamonds:0,xp:12,done:['house'],week:'2026-12-14',contribution:0,rounds:0,weekly:false}]});
 const stored=run(`
 assert(demoMode);assert.equal(screen,'demo');assert(!journey.profiles.length);clean();
 for(const n of [1,2,3,4,5])for(const lang of [0,1]){
  if(state.lang!==lang)action('language');
  action('demoSize:'+n);action('demoCreate');clean();
  const c=demoCircle(),people=circleProfiles(c);
  assert.equal(people.length,n);assert(people.every(p=>p.sim));assert.equal(new Set(people.map(p=>p.name)).size,n);
  const face=people[0].hero;action('demoFace:'+people[0].id);assert.equal(people[0].hero,1-face);
  action('demoPlay:'+people[0].id);assert(c.members[people[0].id].points>=10);
  action('demoAdd:'+people[0].id);action('demoAll');clean();
  action('demoFill');const h=openHarvests(c)[0];assert(h,'goal unlocks a Harvest');assert.equal(circleProgress(c).total,circleConfig.goals[n-1]);clean();
  if(n===3||n===5){action('demoTie');assert(h.leaderMustChoose);clean();action('demoLead:'+c.leader+':'+h.tied[0])}
  else if(n===4){action('demoTie');assert(h.tieBroken)}
  else if(n===2){action('demoVote:'+people[0].id+':food');action('demoSkip')}
  else action('demoVotes');
  assert.equal(h.status,'committed');clean();action('demoStep');action('demoStep');assert.equal(h.status,'confirmed');clean();
  action('demoView:'+people.at(-1).id);assert.equal(state,people.at(-1));assert(ui.innerHTML.includes('demo-banner'));everyPage();
  state.lang=lang;action('demo');
  action('demoOpen:dashMyImpact');assert.equal(dashTab,'dashMyImpact');back();assert.equal(screen,'demo');
 }
 action('demoReset');assert(journey.profiles.length);action('demoResetYes');assert(!journey.profiles.length);clean();
 `,{'rawiya.al-jar.profiles.v2':real},'#demo');
 assert.equal(stored['rawiya.al-jar.profiles.v2'],real,'the demo never touches a real save');
 run(`assert(!demoMode);assert(!demoBanner());assert(!action('demoCreate'));assert.equal(journey.profiles[0].name,'Real');`,stored);
}
// Progressive world unlocking, player choice, persistence and contextual learning.
run(`
 const p=join('','Scout');
 assert.deepEqual(Array.from(p.unlockedWorlds),['jar']);
 assert(!worldOpen(worldById('ilm')));assert(!worldOpen(worldById('ard')));
 action('dashJourney');action('dashWorld:ilm');
 assert.equal(state.activeWorld,'jar');assert.equal(dashWorld,'ilm');
 assert(ui.innerHTML.includes('world-status')&&ui.innerHTML.includes('world-requirements'));clean();
 p.stage=8;p.xp=60;assert(!worldOpen(worldById('ilm')),'chapters and points alone are not enough');
 p.tales['jar-hammer']={i:taleById('jar-hammer').steps.length,found:[],right:0,picked:-1,done:new Date().toISOString()};
 assert(worldOpen(worldById('ilm')));
 assert(!worldOpen(worldById('ard')),'Al-Ard needs its own configured requirements');
 assert.equal(state.activeWorld,'jar','unlocking must not move the player');
 save();
 assert(state.unlockedWorlds.includes('ilm'));assert(state.unlockedWorlds.includes('jar')&&!state.unlockedWorlds.includes('ard'));
 assert(state.worldNews.includes('ilm'));assert.equal(state.journal.filter(e=>e.type==='world').length,1);
 save();assert.equal(state.journal.filter(e=>e.type==='world').length,1,'unlock is announced only once');
 action('dashHome');assert(ui.innerHTML.includes('world-unlock-banner'));clean();
 action('dashWorld:ilm');assert(state.activeWorld==='ilm');assert(!state.worldNews.includes('ilm'));assert(ui.innerHTML.includes('world-status'));clean();
 p.stage=12;p.xp=100;save();
 assert(state.unlockedWorlds.includes('ard'));assert(state.worldNews.includes('ard'));assert.equal(state.worldNews.filter(id=>id==='ilm').length,0);
 assert.equal(state.activeWorld,'ilm','the second unlock does not switch the active world');
 action('dashJourney');action('dashWorld:ard');assert(state.activeWorld==='ard');clean();
`);
run(`
 const p=join('','Learner');p.unlockedWorlds=['jar','ilm','ard'];p.stage=12;p.intros={ilm:true,jar:true,ard:true};
 const withAsks=tales.filter(t=>t.steps.some(s=>s.kind==='ask'));
 assert.equal(withAsks.length,15);assert(withAsks.every(t=>taleContexts[t.id]),'every knowledge mission has context');
 state.lang=0;assert.equal(taleSafeText(bi('Sahih al-Bukhari 6014','صحيح البخاري 6014')),'Sahih al-Bukhari 6014','references are shown, not stripped');
 state.lang=1;assert.equal(taleSafeText(bi('Sahih al-Bukhari 6014','صحيح البخاري 6014')),'صحيح البخاري 6014','Arabic references are shown');state.lang=0;
 const refAsk=tales.flatMap(t=>t.steps).filter(s=>s.kind==='ask'&&s.ref);
 const refs=refAsk.map(s=>tr(s.ref)).join(' | ');
 for(const needle of ['Sahih al-Bukhari 6014','Sahih Muslim 2624','Sahih al-Bukhari 6018','Sahih Muslim 47','Qur’an 4:36','Sahih al-Bukhari 2320','Sahih Muslim 1553','Sahih al-Bukhari 2363'])assert(refs.includes(needle),'exact reference '+needle);
 const quotes=refAsk.map(s=>s.quote||'').join(' ');
 for(const needle of ['مَا زَالَ جِبْرِيلُ','فَلَا يُؤْذِ جَارَهُ','وَالْجَارِ ذِي الْقُرْبَىٰ','فِي كُلِّ كَبِدٍ رَطْبَةٍ أَجْرٌ'])assert(quotes.includes(needle),'quoted text '+needle);
 for(const t of withAsks)for(const s of t.steps.filter(x=>x.kind==='ask')){
  assert(s.why&&s.why[0]&&s.why[1],t.id+' explanation');
 }
 state.lang=0;
 const tale=taleById('ilm-page'),askIndex=tale.steps.findIndex(s=>s.kind==='ask');
 state.tales[tale.id]={i:askIndex,found:[],right:0,picked:-1,done:''};state.tale=tale.id;show('tale');
 assert(ui.innerHTML.includes('tale-context'));assert(ui.innerHTML.includes(tr(taleContexts[tale.id])));
 assert(ui.innerHTML.includes('tale-badges'));
 clean();
 const garden=taleById('jar-garden-for-all'),qIndex=garden.steps.findIndex(s=>s.kind==='ask'&&s.ref),q=garden.steps[qIndex];
 state.tales[garden.id]={i:qIndex,found:[],right:0,picked:-1,done:''};state.tale=garden.id;show('tale');
 assert(!ui.innerHTML.includes('tale-quote'),'the quoted text appears with the answer');
 action('taleAnswer'+q.answer);assert(ui.innerHTML.includes(escapeText(q.ref[0]))&&ui.innerHTML.includes('tale-ref'));
 assert(ui.innerHTML.includes('tale-quote')&&ui.innerHTML.includes(escapeText(q.quote.slice(0,12))));
 clean();state.tale='';
 state.stage=4;show('finish');assert(ui.innerHTML.includes('finish-chapter'));assert(ui.innerHTML.includes(tr(mainJobs[1].title)));clean();
`);
run(`
 const p=join('','Traveller');p.unlockedWorlds=['jar','ilm','ard'];p.stage=12;p.intros={ard:true,jar:true};
 action('dashWorld:ard');action('taleGo:ard-pipes');assert.equal(screen,'brief');clean();action('briefGo');
 assert.equal(state.tale,'ard-pipes');assert.equal(state.activeWorld,'ard');
 const tale=taleById('ard-pipes'),r=state.tales['ard-pipes'];r.i=tale.steps.length;r.done='';
 const before=state.xp,points=circleTotal(circleOf());finishTale();
 assert(state.xp>before);assert(circleTotal(circleOf())>points);
 const stat=state.worldProgress.ard;assert(stat&&stat.missions===1&&stat.xp>0&&stat.last==='ard-pipes');
 const afterXp=state.xp,afterPoints=circleTotal(circleOf());finishTale();
 assert.equal(state.xp,afterXp,'replay pays no XP twice');assert.equal(circleTotal(circleOf()),afterPoints,'replay pays no Circle points twice');
 save();
 const saved=JSON.parse(stored[profilesKey]),sp=saved.profiles[saved.active];
 assert.equal(saved.profiles.length,1);assert(sp.tales['ard-pipes'].done);assert.equal(sp.worldProgress.ard.missions,1);assert(sp.unlockedWorlds.includes('ard'));
 action('dashWorld:jar');assert.equal(state.activeWorld,'jar');assert.equal(state.worldProgress.ard.missions,1,'world progress survives switching');
 action('dashWorld:ard');assert.equal(state.activeWorld,'ard');assert.equal(state.worldProgress.ard.xp,stat.xp);
`);
// Arabic exists for every interface text, and numbers look the same on every screen.
for(const file of ['circle','missions','dashboard','demo','game','neighbourhood','sponsor']){
 const code=read(file);
 for(const [,en,ar] of code.matchAll(/dT\('((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'\)/g)){
  assert(/[a-z+]/i.test(en)&&!text.test(en)||en===', ',file+': '+en);assert(text.test(ar),file+': '+en);
 }
}
// Nothing in the game says that simulated money came from the player.
for(const file of ['dashboard','demo','circle','tales'])assert(!/real money|you donated|your donation\b/i.test(read(file).replace(/^\s*\/\/.*$/gm,'')),file);
console.log('Circles of 1 to 5, carry-over, ties, 48 hours, votes, names, 19 missions (EN + AR), save and resume, old saves and the demo route passed.');

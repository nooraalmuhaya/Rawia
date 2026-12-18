'use strict';
// The player's journal: Home, Journey, Circle, My Impact and Profile.
// Home answers four questions only: where am I, what is next, how is my Circle
// doing, and what did we help create. Details live in the other sections.
// Every number shown here comes from the save. Nothing is seeded or invented.
Object.assign(STORY,{dashboard:bi('My journal','دفتر رحلتي')});

const dashNav=[
 {id:'dashHome',icon:'home',label:bi('Home','الرئيسية')},
 {id:'dashJourney',icon:'map',label:bi('Journey','الرحلة')},
 {id:'dashCircle',icon:'circle',label:bi('Circle','الحلقة')},
 {id:'dashMyImpact',icon:'hands',label:bi('My Impact','أثري')},
 {id:'dashProfile',icon:'profile',label:bi('Profile','ملفي')}
];
// Order matters: unlockBadges in aljar.js sets these by position.
const dashBadges=[
 {icon:'shield',title:medals[0],how:bi('Mend Lalla Zahra’s doorstep','أصلح عتبة لالة زهرة')},
 {icon:'lantern',title:medals[1],how:bi('Light the nine canal lanterns','أضئ قناديل القناة التسعة')},
 {icon:'heart',title:medals[2],how:bi('Finish all six chapters of Al-Jar','أكمل فصول الجار الستة')},
 {icon:'map',title:medals[3],how:bi('Visit all seven places','زُر الأماكن السبعة')},
 {icon:'hands',title:medals[4],how:bi('Finish a daily errand','أكمل مشوارًا يوميًا')},
 {icon:'puzzle',title:medals[5],how:bi('Solve all twelve side challenges','حُلّ التحديات الجانبية كلها')},
 {icon:'star',title:bi('First steps','الخطوات الأولى'),how:bi('Meet your first neighbour','قابل أول جيرانك')},
 {icon:'basket',title:bi('Market helper','مساعد السوق'),how:bi('Match the orders at the market','طابق طلبات السوق')},
 {icon:'leaf',title:bi('Green thumb','يد خضراء'),how:bi('Restore the community garden','أعد الحياة إلى حديقة الحيّ')},
 {icon:'circle',title:bi('Circle companion','رفيق الحلقة'),how:bi('Finish a Circle pantry delivery','أكمل توصيلة لمخزن الحلقة')},
 {icon:'book',title:bi('Knowledge seeker','طالب معرفة'),how:bi('Finish two knowledge missions','أكمل مهمتين من مهام المعرفة')},
 {icon:'moon',title:bi('Night walker','رفيق القناديل'),how:bi('Finish the lantern walk','أكمل درب الفوانيس')},
 {icon:'spark',title:bi('Story keeper','حافظ الحكايات'),how:bi('Finish three story missions','أكمل ثلاث مهام من مهام القصة')},
 {icon:'compass',title:bi('Three worlds','ثلاثة عوالم'),how:bi('Finish a mission in each world','أكمل مهمة في كل عالم')},
 {icon:'gift',title:bi('First Harvest','الحصاد الأول'),how:bi('Reach an Impact Goal with your Circle','ابلغ هدف الأثر مع حلقتك')},
 {icon:'check',title:bi('Every voice counts','لكل صوت أثر'),how:bi('Vote for an impact project','صوّت لمشروع أثر')}
];
let dashTab='dashHome',dashReturn='home',dashJourneyView='missions',dashWorld='jar',dashCircleView='members',dashImpactView='overview',dashPick='',dashLong=false,dashOpen='';

const dashIcons={
 home:'<path d="M3 11.6 12 4l9 7.6"/><path d="M5.6 10.4V20h12.8v-9.6M9.6 20v-5.6h4.8V20"/>',
 journey:'<path d="M4 18.5c3.2 1.8 5.2-2.6 8-1s4.8-.4 8-2.5"/><path d="M6.5 5.5 4 9l3.8 1.6M17.5 14.5 20 16l-3 2.8"/><circle cx="8" cy="6.5" r="2.2"/><path d="M15.5 17.5h.1"/>',
 book:'<path d="M12 6.5C9.5 4.5 6 4.3 3 5.7V19c3-1.4 6.5-1.2 9 .8 2.5-2 6-2.2 9-.8V5.7c-3-1.4-6.5-1.2-9 .8Z"/><path d="M12 6.5v13.3"/>',
 heart:'<path d="M12 20.2S4 15.6 4 9.6A4.1 4.1 0 0 1 12 7.7a4.1 4.1 0 0 1 8 1.9c0 6-8 10.6-8 10.6Z"/>',
 circle:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19v-1.8A4.2 4.2 0 0 1 7.7 13h2.6a4.2 4.2 0 0 1 4.2 4.2V19"/><circle cx="17" cy="9" r="2.4"/><path d="M15.6 13.5h1a3.9 3.9 0 0 1 3.9 3.9V19"/>',
 medal:'<circle cx="12" cy="14" r="5"/><path d="m8.5 5-1.7 4M15.5 5l1.7 4M9 4h6"/><path d="m12 11.4.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3Z"/>',
 profile:'<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.2v-1.4a5.4 5.4 0 0 1 5.4-5.4h3.6a5.4 5.4 0 0 1 5.4 5.4v1.4"/>',
 exit:'<path d="M10 4H5v16h5M9 12h11M16.5 8 20.5 12l-4 4"/>',
 spark:'<path d="M12 2.5 14 9l6.5 2-6.5 2-2 6.5-2-6.5L3.5 11 10 9Z"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 4.5v15l13-7.5Z"/>',
 compass:'<circle cx="12" cy="12" r="8.6"/><path d="m15.6 8.4-2 5.2-5.2 2 2-5.2Z"/>',
 shield:'<path d="M12 2.8 19 5.7v5.4c0 4.5-2.8 7.8-7 10.1-4.2-2.3-7-5.6-7-10.1V5.7Z"/><path d="m8.6 11.7 2.3 2.3 4.5-4.6"/>',
 lantern:'<path d="M12 2.5v2.2M8.4 6.2h7.2l1.4 3.2v7.2l-1.4 3.2H8.4l-1.4-3.2V9.4Z"/><path d="M12 9.2c1.7 1.6 2.5 3 1 4.6-1.5-.3-2.4-1.2-2.4-2.5 0-.8.5-1.4 1.4-2.1ZM9.7 20.3h4.6"/>',
 map:'<path d="m3 6 6-2.2 6 2.2 6-2.2v14.2l-6 2.2-6-2.2L3 20.2Z"/><path d="M9 3.8v14.2M15 6v14.2"/><circle cx="12" cy="10.4" r="1.5"/>',
 hands:'<path d="M12 20.6 4.4 13.3a3.1 3.1 0 0 1 4.3-4.5L12 12l3.3-3.2a3.1 3.1 0 0 1 4.3 4.5Z"/><path d="M8.5 5.5v3M15.5 5.5v3"/>',
 puzzle:'<path d="M9.5 4.5H5v4.8a2 2 0 1 1 0 3.7v4.5h4.6a2 2 0 1 1 3.8 0H18v-4.7a2 2 0 1 0 0-3.7V4.5h-4.5a2 2 0 1 0-4 0Z"/>',
 star:'<path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.3 6.5 20.2l1.1-6.2L3 9.6l6.3-.9Z"/>',
 basket:'<path d="M4 9h16l-1.5 9.5h-13Z"/><path d="M8 9a4 4 0 0 1 8 0M9 13v2.5M12 13v2.5M15 13v2.5"/>',
 leaf:'<path d="M19.5 4.5C11 4.5 5 8.5 5 15c0 2 1.4 3.6 3.2 4 5.6 1 10.4-3.4 11.3-14.5Z"/><path d="M5 20c2.8-5 5.8-7.8 9.5-9.7"/>',
 moon:'<path d="M20 15.2A8.4 8.4 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z"/><path d="M16 3v2M21 7h-2"/>',
 coins:'<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
 drop:'<path d="M12 3.2C9.5 7 6 10.6 6 14.3A6 6 0 0 0 18 14.3C18 10.6 14.5 7 12 3.2Z"/><path d="M9.2 15.2a2.9 2.9 0 0 0 2.8 2.1"/>',
 flame:'<path d="M12 21c3.8 0 6.5-2.6 6.5-6.2 0-3.8-3.4-6-4.4-10.8-1.7 2.1-4.2 4-4.2 6.6 0 1.3.6 2.1 1.4 2.8-.4-2.1.4-3.6 1.4-4.6.4 3.1 3.4 4.3 3.4 7.1 0 1.6-1.3 2.9-3 2.9-1.7 0-2.9-1-3.2-2.5-.8.8-1.4 2-1.4 3.3C8.5 20 10 21 12 21Z"/>',
 check:'<path d="m5 12.5 4.4 4.4L19 6.8"/>',
 lock:'<rect x="5" y="10.3" width="14" height="10" rx="2.4"/><path d="M8.2 10.3V7.8a3.8 3.8 0 0 1 7.6 0v2.5M12 14.4v2.2"/>',
 arrow:'<path d="M4.5 12h14M13.5 7l5 5-5 5"/>',
 globe:'<circle cx="12" cy="12" r="8.7"/><ellipse cx="12" cy="12" rx="3.7" ry="8.7"/><path d="M3.5 12h17"/>',
 sound:'<path d="M4 9.5h3.4L12 5.6v12.8L7.4 14.5H4Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.3a8 8 0 0 1 0 11.4"/>',
 mute:'<path d="M4 9.5h3.4L12 5.6v12.8L7.4 14.5H4Z"/><path d="m16 9.5 5 5m0-5-5 5"/>',
 bell:'<path d="M6.5 17.5V11a5.5 5.5 0 0 1 11 0v6.5M4.5 17.5h15M10 20.5h4"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>',
 pin:'<path d="M12 21s6.2-5.3 6.2-10.6A6.2 6.2 0 0 0 5.8 10.4C5.8 15.7 12 21 12 21Z"/><circle cx="12" cy="10.3" r="2.2"/>',
 scale:'<path d="M12 4v16M7 7h10M5 7l-2.5 5h5ZM19 7l-2.5 5h5ZM8 20h8"/><path d="M2.5 12a2.5 2.5 0 0 0 5 0M16.5 12a2.5 2.5 0 0 0 5 0"/>',
 target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 gift:'<rect x="4" y="9" width="16" height="11" rx="1.8"/><path d="M12 9v11M3.5 9h17M12 9c-1-4-6-4.5-6-1.5C6 9 9 9 12 9Zm0 0c1-4 6-4.5 6-1.5C18 9 15 9 12 9Z"/>'
};
const dashIcon=(name,cls='')=>'<svg class="d-ico '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(dashIcons[name]||dashIcons.spark)+'</svg>';

const dTr=pair=>westernDigits(pair[state.lang?1:0]);
const dT=(en,ar)=>westernDigits(state.lang?ar:en);
const dashName=p=>playerName(p);

function dashBar(pct,tone='',label=''){
 const n=Math.max(0,Math.min(100,Math.round(pct)));
 return '<div class="dash-bar '+tone+'" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+n+'"'+(label?' aria-label="'+label+'"':'')+'><i style="width:'+n+'%"></i></div>';
}
function dashRing(pct,label='',tone=''){
 const n=Math.max(0,Math.min(100,Math.round(pct)));
 return '<div class="dash-ring '+tone+'" style="--p:'+n+'" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+n+'"><span>'+label+'</span></div>';
}
const dashAvatar=(n,extra='')=>'<span class="dash-avatar '+extra+'">'+portrait(n)+'</span>';
const dashFace=(p,extra='')=>dashAvatar((p.hero?1:0)*4,extra+(p===state?' you':''));
const dashPill=(text,iconName='',tone='')=>'<span class="dash-pill '+tone+'">'+(iconName?dashIcon(iconName):'')+'<span>'+text+'</span></span>';
const dashNum=value=>'<span class="dash-num">'+value+'</span>';
const dashSimulated=()=>dashPill(dT('SIMULATED','محاكاة'),'','plum sim');
const dashWho=p=>'<bdi>'+escapeText(playerName(p))+'</bdi>';
const dashDate=iso=>iso?dashNumText(new Date(iso)):dT('Earlier','سابقًا');
const dashNumText=date=>date.toLocaleDateString(state.lang?'ar-EG-u-nu-latn':'en-GB',{day:'numeric',month:'short',year:'numeric'});
function dashAgo(iso){
 if(!iso)return dT('Not yet active','لم يبدأ بعد');
 const days=Math.floor((Date.parse(today())-Date.parse(iso.slice(0,10)))/86400000);
 return days<=0?dT('Active today','نشط اليوم'):days===1?dT('Active yesterday','نشط أمس'):dT('Last active ','آخر نشاط ')+dashDate(iso);
}
const dashHead=(iconName,kicker,heading,sub,extra='')=>'<div class="dash-page-head"><div><p class="dash-kicker">'+dashIcon(iconName)+'<span>'+kicker+'</span></p><h1>'+heading+'</h1>'+(sub?'<p class="dash-sub">'+sub+'</p>':'')+'</div>'+extra+'</div>';
const dashTabs=(act,list,current,label)=>'<div class="dash-filter-pills book-tabs" role="group" aria-label="'+label+'">'+list.map(([id,text,count])=>'<button data-act="'+act+':'+id+'" class="'+(id===current?'on':'')+'" aria-pressed="'+(id===current)+'">'+text+(count?'<b>'+count+'</b>':'')+'</button>').join('')+'</div>';

// ---------------------------------------------------------------- Journey data
const chapterCount=mainJobs.length;
const chaptersDone=p=>Math.min(chapterCount,Math.floor(p.stage/4));
const dashLevel=p=>1+Math.floor(p.xp/100);
// What Continue Journey will open, in words the player can act on.
function dashNext(){
 const tale=activeTale();
 if(tale){
  const step=taleStep();
  return {place:tr(worldById(tale.world).name)+' · '+tr(tale.title),goal:taleWalking()?taleObjective():step?.kind==='task'?tr(step.job.title):step?.kind==='ask'?dT('Answer a question about the story','أجب عن سؤال حول القصة'):tr(tale.title)};
 }
 if(reading())return {place:tr(worlds[0].name)+' · '+tr(bookTitle),goal:bookObjective()};
 if(state.run)return {place:tr(worlds[0].name)+' · '+t('daily'),goal:dailyObjective()};
 const item=currentQuest();
 if(item?.kind==='chapter'){
  return {place:tr(worlds[0].name)+' · '+dT('Chapter ','الفصل ')+(item.chapter+1)+dT(' of ',' من ')+chapterCount,goal:objective()};
 }
 if(item?.kind==='tale'){
  const next=taleById(item.id);
  return {place:tr(worldById(next.world).name)+' · '+dT('Main story','القصة الرئيسية'),goal:tr(next.title)};
 }
 if(state.stage<endStage)return {place:tr(worlds[0].name)+' · '+dT('Chapter ','الفصل ')+(chaptersDone(state)+1)+dT(' of ',' من ')+chapterCount,goal:objective()};
 const next=nextSideTales()[0];
 return {place:tr(worlds[0].name)+' · '+dT('All six chapters complete','اكتملت الفصول الستة'),goal:next?dT('Next story: ','القصة التالية: ')+tr(next.title):dT('Al-Jar is thriving. Walk around and help a neighbour.','ازدهر الحيّ. تجوّل وساعد أحد الجيران.')};
}
function journalLine(e){
 const job=bank[e.id]||bookJobs.find(j=>j.id===e.id),tale=taleById(e.id);
 const code='<bdi>'+escapeText(String(e.id))+'</bdi>';
 return ({
  mission:()=>({icon:'check',what:dT('Mission complete','اكتملت مهمة'),title:job?tr(job.title):code}),
  tale:()=>({icon:'book',what:tale?tr(taleKind(tale).label)+' · '+tr(worldById(tale.world).name):'',title:tale?tr(tale.title):code}),
  weekly:()=>({icon:'basket',what:dT('Circle mission','مهمة الحلقة'),title:dT('Pantry delivery','توصيلة المخزن')}),
  errand:()=>({icon:'hands',what:t('daily'),title:tr(parcels[e.id]||parcels[0])+' · '+tr(residentNames[e.id]||residentNames[0])}),
  place:()=>({icon:'pin',what:dT('Place discovered','مكان جديد'),title:tr(siteNames[e.id]||siteNames[0])}),
  badge:()=>({icon:'medal',what:dT('Achievement','إنجاز'),title:dTr(dashBadges[e.id]?.title||dashBadges[0].title)}),
  harvest:()=>({icon:'gift',what:dT('Circle milestone','محطة في مسيرة الحلقة'),title:dT('Harvest unlocked ','فُتح الحصاد ')+code}),
  world:()=>({icon:'map',what:dT('World unlocked','فُتح عالم'),title:worlds.some(w=>w.id===e.id)?tr(worldById(e.id).name):code}),
 vote:()=>({icon:'heart',what:dT('Your vote was counted','سُجّل صوتك'),title:dT('Vote on a Circle project','تصويت على مشروع الحلقة')})
 }[e.type]||(()=>({icon:'spark',what:'',title:code})))();
}

// ----------------------------------------------------------------------- Home
function dashAlert(){
 const alert=circleAlerts()[0];
 if(!alert)return '';
 const project=alert.h.project?dTr(impactProject(alert.h.project).title):'';
 const text={
  vote:[dT('Your Circle unlocked a Harvest','فتحت حلقتك حصادًا جديدًا'),dT('Choose the project you want to support.','اختر المشروع الذي تريد دعمه.'),dT('Vote now','صوّت الآن')],
  tie:[dT('The vote ended in a tie','انتهى التصويت بالتعادل'),dT('As Leader, you make the final choice.','بصفتك قائد الحلقة، لك الاختيار الأخير.'),dT('Decide','اختر')],
  result:[dT('Your Circle chose: ','اختارت حلقتك: ')+project,dT('See the result and the impact record.','اطّلع على النتيجة وسجل الأثر.'),dT('See the result','اعرض النتيجة')]
 }[alert.type];
 return '<button class="home-alert" data-act="dashVote">'+dashIcon('gift')+'<span><strong>'+text[0]+'</strong><small>'+text[1]+'</small></span><b>'+text[2]+dashIcon('arrow')+'</b></button>';
}
function worldUnlockNotice(){
 const news=(state.worldNews||[]).filter(id=>worlds.some(w=>w.id===id));
 if(!news.length)return '';
 return '<section class="world-unlock-banner" role="status" aria-label="'+dT('World unlocked','فُتح عالم')+'">'+news.map(id=>{
  const w=worldById(id);
  return '<div class="world-unlock-card"><span class="world-pic '+w.id+'"></span><div><strong>'+dT('New world unlocked: ','فُتح عالم جديد: ')+tr(w.name)+'</strong><small>'+tr(w.sub)+' · '+tr(w.theme)+'</small></div><button class="dash-btn gold" data-act="dashWorld:'+w.id+'">'+dashIcon('map')+'<span>'+dT('View world','اعرض العالم')+'</span></button></div>';
 }).join('')+'</section>';
}
function dashHome(){
 const next=dashNext(),c=circleOf(),goal=circleProgress(c),people=circleProfiles(c),totals=impactTotals(c);
 const last=[...state.journal].reverse().find(e=>e.at&&e.type!=='badge'),done=chaptersDone(state);
 const latest=c.harvests.findLast(h=>h.project),chain=currentQuest();
 const go=activeTale()||reading()||state.run||side>=0?'dashResume':chain?'questNext':'dashResume';
 const goLabel=activeTale()?dT('Continue mission','تابع المهمة'):chain?dT('Continue main quest','تابع المهمة الرئيسية'):dT('Continue Journey','تابع الرحلة');
 return '<section class="home-hero"><div class="home-hero-art" aria-hidden="true"></div><div class="home-hero-body">'+
  '<p class="dash-kicker">'+dashIcon('pin')+'<span>'+next.place+'</span></p>'+
  '<p class="home-hello">'+dT('Welcome back, ','أهلًا بعودتك، ')+dashWho(state)+'</p>'+
  '<h1>'+next.goal+'</h1>'+
  '<div class="home-lamps" role="img" aria-label="'+dT('Chapters complete: ','الفصول المكتملة: ')+done+' / '+chapterCount+'">'+mainJobs.map((_,i)=>'<span class="'+(i<done?'lit':i===done?'now':'')+'">'+dashIcon('lantern')+'</span>').join('')+'</div>'+
  (last?'<p class="home-last">'+dT('Last time: ','آخر ما أنجزته: ')+journalLine(last).title+'</p>':'')+
  '<div class="dash-actions"><button class="dash-btn gold home-go" data-act="'+go+'">'+dashIcon('play')+'<span>'+goLabel+'</span></button>'+ibtn('dashMissions',dT('Choose a mission','اختر مهمة'),'ghost','map')+'</div></div></section>'+
  worldUnlockNotice()+
  dashAlert()+'<button class="home-live" data-act="dashImpact" aria-label="'+dT('Open Weekly Impact','افتح أثر الأسبوع')+'">'+dashThemeLine()+impactLive()+'</button>'+
  '<div class="home-strips"><button class="home-strip" data-act="dashCircle"><span class="home-strip-head">'+dashIcon('circle')+'<strong>'+circleTitle(c)+'</strong></span>'+
   '<span class="dash-avatar-stack">'+people.map(p=>dashFace(p,'sm')).join('')+'</span>'+dashBar(goal.pct,'teal',dT('Progress to the next Harvest','التقدّم نحو الحصاد التالي'))+
   '<span class="home-strip-foot"><span>'+dT('Points to the next Harvest','النقاط المتبقية للحصاد التالي')+'</span><strong>'+dashNum(goal.left)+'</strong></span></button>'+
  '<button class="home-strip" data-act="dashMyImpact"><span class="home-strip-head">'+dashIcon('hands')+'<strong>'+dT('What we helped create','ما ساهمنا في صنعه')+'</strong></span>'+
   (latest?'<span class="home-impact">'+dashIcon(impactProject(latest.project).icon)+'<span><strong>'+dTr(impactProject(latest.project).title)+'</strong><small>'+dT('Harvests completed: ','الحصاد المكتمل: ')+totals.milestones+'</small></span>'+harvestPill(latest)+'</span>':
    '<span class="home-impact empty">'+dashIcon('gift')+'<span><small>'+dT('Missions earn Circle points. Enough points unlock a Harvest, and your Circle chooses a project to support.','تمنحك المهام نقاطًا للحلقة، والنقاط تفتح الحصاد، ثم تختار حلقتك مشروعًا تدعمه.')+'</small></span></span>')+
   '<span class="home-strip-foot"><span>'+dT('Sponsor funding unlocked','تمويل الراعي الذي فُتح')+' '+dashSimulated()+'</span><strong>'+impactRm(totals.funding)+'</strong></span></button></div>'+moneyNote();
}

// -------------------------------------------------------------------- Journey
function dashMission(act,symbol,title,note,status,tone=''){
 const inner='<span class="row-ico">'+dashIcon(symbol)+'</span><span class="row-text"><strong>'+title+'</strong><small>'+note+'</small></span><span class="row-state '+tone+'">'+status+'</span>';
 return act?'<button class="book-row" data-act="'+act+'">'+inner+'</button>':'<div class="book-row still">'+inner+'</div>';
}
function dashWorldPage(){
 const w=worldById(dashWorld),open=worldOpen(w),mine=tales.filter(x=>x.world===w.id),done=mine.filter(x=>taleDone(state,x.id)).length,stat=worldProgress(w);
 const pick='<div class="world-picks" role="group" aria-label="'+dT('Choose a world','اختر عالمًا')+'">'+worlds.map(x=>{
  const unlocked=worldOpen(x);
  return '<button data-act="dashWorld:'+x.id+'" class="'+(x===w?'on':'')+' '+(unlocked?'open':'locked')+'" aria-pressed="'+(x===w)+'"><span class="world-pic '+x.id+'"></span><span><strong>'+tr(x.name)+'</strong><small>'+(unlocked?tr(x.sub):worldRequirementText(x))+'</small></span>'+(unlocked?'':dashIcon('lock'))+'</button>';
 }).join('')+'</div>';
 let main='';
 if(w.id==='jar'){
  const step=chaptersDone(state);
  main='<section class="book-part"><h2>'+dT('Main story','القصة الرئيسية')+'</h2><p class="chapter-note">'+dT('Chapter ','الفصل ')+dashNum(Math.min(step+1,chapterCount)+' / '+chapterCount)+' · '+dT('Finish a chapter to unlock the next part of the story.','أكمل الفصل لفتح الجزء التالي من القصة.')+'</p><ol class="chapters">'+mainJobs.map((job,i)=>'<li class="'+(i<step?'done':i===step?'now':'')+'"><span>'+(i<step?dashIcon('check'):i+1)+'</span><strong>'+tr(job.title)+'</strong></li>').join('')+'</ol>'+
   (currentQuest()?iactions(ibtn('questNext',dT('Continue main quest','تابع المهمة الرئيسية'),'teal','play')):'')+'</section>';
 }
 const groups=taleKinds.map(kind=>{
  const rows=mine.filter(x=>x.type===kind.id).map(x=>{
   const finished=taleDone(state,x.id),begun=state.tales[x.id]&&!finished;
   return dashMission(open?(activeTale()?.id===x.id?'dashResume':'taleGo:'+x.id):'',finished?'check':kind.icon,tr(x.title),tr(x.value),!open?dT('Locked','مغلقة'):finished?dT('Done · replay','مكتملة · أعدها'):begun?dT('Resume','تابع'):dT('Start','ابدأ'),finished?'done':begun?'on':'');
  });
  if(w.id==='jar'&&kind.id==='interactive')rows.push(
   dashMission('dashWalk','puzzle',t('extras'),dT('Puzzles around the neighbourhood','ألغاز في أنحاء الحيّ'),dashNum(sideJobs.filter(j=>state.done.includes(j.id)).length+' / '+sideJobs.length)),
   dashMission('dashWalk','book',tr(bookTitle),dT('Four pages of everyday kindness','أربع صفحات من اللطف اليومي'),dashNum(bookPageCount()+' / '+bookJobs.length)),
   dashMission('dashWalk','basket',tr(weeklyJob().title),dT('Cooperative mission, new every Monday','مهمة تعاونية تتجدد كل اثنين'),dashNum(state.rounds+' / '+balance.rounds)));
  return '<section class="book-part"><h2>'+tr(kind.label)+'</h2>'+rows.join('')+'</section>';
 }).join('');
 const resume=open?(mine.find(x=>state.tales?.[x.id]&&!taleDone(state,x.id))||mine.find(x=>!taleDone(state,x.id))):null;
 const status='<div class="world-status '+(open?'open':'locked')+'"><div class="world-status-head"><strong>'+tr(w.name)+'</strong><span class="dash-pill '+(open?'teal':'coral')+'">'+dashIcon(open?'check':'lock')+(open?dT('Unlocked','مفتوح'):dT('Locked','مغلق'))+'</span></div><div class="world-status-progress">'+
  (w.id==='jar'?dT('Chapters: ','الفصول: ')+dashNum(stat.chapters+' / '+stat.totalChapters)+' · ':'')+
  dT('Missions: ','المهام: ')+dashNum(stat.missions+' / '+stat.totalMissions)+
  (stat.xp?' · '+dT('Progress points earned here: ','نقاط التقدّم هنا: ')+dashNum(stat.xp):'')+'</div>'+
  (open?'<p class="world-preview-note">'+dT('This world saves its own mission progress and XP. Continue a mission below or switch worlds whenever you choose.','يحفظ هذا العالم تقدّم مهامه ونقاط خبرته. تابع مهمة أدناه أو بدّل العوالم متى شئت.')+'</p>':'<p class="world-requirements">'+dT('To unlock: ','للفتح: ')+worldRequirementText(w)+'</p><p class="world-preview-note">'+dT('Preview only. Browsing a locked world does not enter it or move your journey.','معاينة فقط. تصفّح العالم المغلق لا يدخله ولا ينقل رحلتك.')+'</p>')+
  (open&&resume?'<button class="dash-btn teal" data-act="taleGo:'+resume.id+'">'+dashIcon('play')+'<span>'+dT('Continue mission: ','تابع المهمة: ')+tr(resume.title)+'</span></button>':'')+
  '</div>';
 return pick+status+'<div class="world-intro"><p>'+tr(w.theme)+'</p><small>'+tr(worldIntros[w.id])+'</small>'+dashPill(dT('Missions: ','المهام: ')+dashNum(done+' / '+mine.length),'check','teal')+'</div>'+
  (open?'':inote(dT('Locked. ','مغلقة. ')+worldRequirementText(w)+' '+dT('Complete the requirements to enter this world.','أكمل الشروط لدخول هذا العالم.'),'lock'))+'<div class="book-cols">'+main+groups+'</div>';
}
function dashJournal(){
 const all=[...state.journal].reverse(),list=all.slice(0,dashLong?240:20);
 let day=null;
 return '<section class="book-part wide"><h2>'+dT('Journey Journal','يوميات الرحلة')+'</h2>'+(list.length?'<ol class="journal">'+list.map(e=>{
  const line=journalLine(e),date=dashDate(e.at),head=date===day?'':'<li class="journal-day">'+date+'</li>';day=date;
  return head+'<li><span class="row-ico">'+dashIcon(line.icon)+'</span><span class="row-text"><strong>'+line.title+'</strong><small>'+line.what+'</small></span>'+
   (e.xp||e.points?'<span class="journal-gain">'+(e.xp?'<span>'+dashNum('+'+e.xp)+' '+dT('XP','خبرة')+'</span>':'')+(e.points?'<span>'+dashNum('+'+e.points)+' '+dT('Circle points','نقاط الحلقة')+'</span>':'')+'</span>':'')+'</li>';
 }).join('')+'</ol>':'<p>'+dT('Your first mission will be written here.','ستُكتب مهمتك الأولى هنا.')+'</p>')+
 (all.length>20&&!dashLong?iactions(ibtn('dashMore',dT('Show older entries','اعرض الأقدم'))):'')+'</section>';
}
function dashAchievements(){
 return '<section class="book-part wide"><h2>'+dT('Achievements','الإنجازات')+' · '+dashNum(state.badges.length+' / '+dashBadges.length)+'</h2><ul class="badges">'+dashBadges.map((b,i)=>{
  const on=state.badges.includes(i);
  return '<li class="'+(on?'on':'')+'"><span class="badge-ico">'+dashIcon(on?b.icon:'lock')+'</span><span class="row-text"><strong>'+dTr(b.title)+'</strong><small>'+dTr(b.how)+'</small></span></li>';
 }).join('')+'</ul></section>';
}
function dashJourneyPage(){
 return dashHead('map',dT('JOURNEY','الرحلة'),dT('Where will you go next?','إلى أين تذهب بعد ذلك؟'),'')+
  dashTabs('dashView',[['missions',dT('Worlds and missions','العوالم والمهام')],['journal',dT('Journal','اليوميات')],['badges',dT('Achievements','الإنجازات')]],dashJourneyView,dT('Journey sections','أقسام الرحلة'))+
  ({journal:dashJournal,badges:dashAchievements}[dashJourneyView]||dashWorldPage)();
}

// --------------------------------------------------------------------- Circle
const dashThemeLine=()=>'<span class="theme-line">'+dashIcon(impactThemeFor().icon)+'<span>'+dT('This week’s theme: ','موضوع هذا الأسبوع: ')+'<strong>'+tr(impactThemeFor().title)+'</strong> · '+tr(impactSteps[0].label)+' '+dashNum(Math.min(impactMyLearn(weekKey()).length,impactThemeFor().learn.length)+' / '+impactThemeFor().learn.length)+'</span></span>';
// The same missions that move the Impact Goal also move the weekly theme.
function circleThemeView(){
 const sub=impactSubmission(weekKey()),done=impactStepsDone(weekKey()).filter(Boolean).length;
 const played=Object.values(sub?.members||{}).reduce((sum,m)=>sum+m.challenges.length,0);
 return '<section class="book-part wide"><h2>'+dT('This week’s theme','موضوع هذا الأسبوع')+' · '+tr(impactThemeFor().title)+'</h2><dl class="facts"><div><dt>'+dT('Missions and challenges counted','المهام والتحديات المحتسبة')+'</dt><dd>'+dashNum(state.club?played:impactMyLearn(weekKey()).length)+'</dd></div><div><dt>'+dT('Steps to documented impact','الخطوات نحو أثر موثّق')+'</dt><dd>'+dashNum(done+' / 5')+'</dd></div></dl>'+dashBar(done/5*100,'gold')+impactLive()+iactions(ibtn('dashImpact',dT('Open Weekly Impact','افتح أثر الأسبوع'),'teal','hands'))+'</section>';
}
const circleTitle=c=>c.online?'<bdi>'+escapeText(c.name)+'</bdi>':c.id.startsWith('solo:')?dT('My Circle (solo)','حلقتي (فردية)'):'<bdi>'+escapeText(c.id)+'</bdi>';
const harvestPill=h=>{const s=harvestSteps[harvestStep(h)];return dashPill(dTr(s.label),s.icon,s.tone)};
const dashSimTag=p=>p.sim?dashPill(dT('Simulated member','عضو محاكاة'),'','plum sim'):'';
function circleMembersView(c){
 const people=circleProfiles(c),solo=c.id.startsWith('solo:'),lead=c.leader===state.id;
 return '<section class="book-part wide"><h2>'+dT('Members','الأعضاء')+' · '+dashNum(people.length+' / '+circleConfig.maxMembers)+(people.length>=circleConfig.maxMembers?' '+dashPill(dT('Circle full','الحلقة مكتملة'),'check','teal'):'')+'</h2>'+(c.online?onlineStatus(c):'')+'<ul class="members">'+people.map(p=>{
  const m=c.members[p.id]||{points:0,missions:0,last:''};
  return '<li>'+dashFace(p,'md')+'<div class="row-text"><strong>'+dashWho(p)+(p===state?' <em>('+dT('you','أنت')+')</em>':'')+'</strong><div class="impact-pills">'+(p.id===c.leader?dashPill(dT('Leader','القائد'),'star','gold'):'')+(c.online?dashPill(onlineHere(p)?dT('Online','متصل'):dT('Offline','غير متصل'),'',onlineHere(p)?'teal':''):'')+dashSimTag(p)+'</div><small>'+dashAgo(m.last)+'</small></div>'+
   '<dl><div><dt>'+dT('Circle points','نقاط الحلقة')+'</dt><dd>'+dashNum(m.points)+'</dd></div><div><dt>'+dT('Missions','المهام')+'</dt><dd>'+dashNum(m.missions)+'</dd></div></dl>'+
   (p===state?'':'<div class="dash-actions">'+(c.online?'':ibtn('dashSwitch:'+p.id,dT('Switch to this player','انتقل إلى هذا اللاعب'),'ghost small'))+(lead?ibtn('circleLead:'+p.id,dT('Make Leader','عيّنه قائدًا'),'ghost small'):'')+'</div>')+'</li>';
 }).join('')+'</ul>'+(c.online?onlineLeaving()+inote(dT('Each member plays on their own device. Points, votes and Harvests update for everyone.','يلعب كل عضو على جهازه، وتتحدّث النقاط والأصوات والحصاد لدى الجميع.'),'shield')+'</section>':onlineInvite()+(solo?'<div class="open-circle"><h3>'+dT('Invite others','ادعُ آخرين')+'</h3><p>'+dT('Name your Circle so up to four more players can join. You keep every point you have earned.','سمِّ حلقتك لينضم إليها حتى أربعة لاعبين آخرين، وتحتفظ بكل نقاطك.')+'</p><div class="impact-pair">'+ifield('circleName',t('code'),{max:22})+ifield('circleNick',t('nickname'),{max:22,value:state.name})+'</div><p id="problem" role="alert"></p>'+iactions(ibtn('circleOpen',dT('Open my Circle','افتح حلقتي'),'gold','circle'))+'</div>':
  people.length<circleConfig.maxMembers&&!demoMode?iactions(ibtn('join',dT('Add a player on this device','أضف لاعبًا على هذا الجهاز'),'ghost','plus')):'')+
  inote(dT('Members of this Circle share this browser and take turns.','يتشارك أعضاء هذه الحلقة هذا المتصفح ويتناوبون على اللعب.'),'shield')+'</section>');
}
function circleSharedView(c){
 const g=circleProgress(c),count=c.harvests.length,missions=Object.values(c.members).reduce((s,m)=>s+m.missions,0),week=tally(),rounds=week.members.reduce((s,m)=>s+m.rounds,0);
 const amount=circleConfig.perHarvest[circleSize(c)-1];
 return (c.online?'':circleThemeView())+'<section class="book-part wide"><h2>'+dT('On the way to Harvest ','في الطريق إلى الحصاد ')+dashNum(count+1)+'</h2><div class="goal-line"><strong>'+dashNum(g.into)+'</strong><span>'+dT('of ','من ')+dashNum(g.goal)+' '+dT('points for the Impact Goal','نقطة لبلوغ هدف الأثر')+'</span></div>'+dashBar(g.pct,'teal big',dT('Impact Goal','هدف الأثر'))+
  '<p class="goal-left">'+dT('Points still needed: ','النقاط المتبقية: ')+dashNum(g.left)+'</p>'+inote(dT('Points never expire. Extra points carry over to the next Harvest.','النقاط لا تنتهي صلاحيتها، وما يزيد منها ينتقل إلى الحصاد التالي.'),'shield')+
  '<dl class="facts"><div><dt>'+dT('Total Circle points','مجموع نقاط الحلقة')+'</dt><dd>'+dashNum(g.total)+'</dd></div><div><dt>'+dT('Missions completed','المهام المكتملة')+'</dt><dd>'+dashNum(missions)+'</dd></div><div><dt>'+dT('Pantry deliveries this week','توصيلات المخزن هذا الأسبوع')+'</dt><dd>'+dashNum(rounds+' / '+week.members.length*balance.rounds)+'</dd></div></dl></section>'+
  '<section class="book-part wide"><h2>'+dT('Upcoming milestones','المحطات القادمة')+'</h2><ol class="milestones">'+[1,2,3].map(i=>'<li><span class="row-ico">'+dashIcon('gift')+'</span><span class="row-text"><strong>'+dT('Harvest ','الحصاد ')+dashNum(count+i)+'</strong><small>'+dT('Sponsor funding to direct: ','تمويل الراعي الذي ستوجّهونه: ')+impactRm(amount)+' '+dashSimulated()+'</small></span><span class="row-state">'+dT('Total points: ','مجموع النقاط: ')+dashNum(circleSpent(c)+g.goal*i)+'</span></li>').join('')+'</ol></section>'+(c.online?onlineAchievements(c):'');
}
const projectPicks=(list,act)=>'<div class="vote-grid" role="group" aria-label="'+dT('Impact projects','مشاريع الأثر')+'">'+list.map(p=>'<button class="vote-card '+p.tone+(dashPick===p.id?' on':'')+'" data-act="'+act+':'+p.id+'" aria-pressed="'+(dashPick===p.id)+'"><span class="row-ico">'+dashIcon(p.icon)+'</span><strong>'+dTr(p.title)+'</strong><small>'+dTr(p.text)+'</small></button>').join('')+'</div>';
function voteTime(h){
 const left=Date.parse(h.closes)-Date.now(),hours=Math.ceil(left/3600000);
 return left<=0?dT('Voting time is over','انتهى وقت التصويت'):dT('Hours left: ','الساعات المتبقية: ')+dashNum(hours);
}
function voteBallots(c,h){
 return '<ul class="voters">'+h.voters.map(id=>{
  const p=circlePerson(c,id),voted=h.votes[id];
  if(!p)return '';
  return '<li>'+dashFace(p,'sm')+'<span>'+dashWho(p)+'</span>'+(voted?dashPill(h.project||h.leaderMustChoose?dTr(impactProject(voted).title):dT('Voted','صوّت'),'check','teal'):h.status==='ready'&&!h.leaderMustChoose?dashPill(dT('Waiting','بالانتظار'),'clock',''):dashPill(dT('Did not vote','لم يصوّت'),'',''))+(!c.online&&p!==state&&!voted&&h.status==='ready'&&!h.leaderMustChoose?ibtn('dashSwitch:'+p.id,dT('Switch','انتقل'),'ghost small'):'')+'</li>';
 }).join('')+'</ul>';
}
function voteResult(h){
 const counts=tally48(h),project=impactProject(h.project);
 return '<div class="vote-result '+project.tone+'"><span class="tale-seal">'+dashIcon(project.icon)+'</span><div><small>'+dT('Your Circle chose','اختارت حلقتك')+'</small><h2>'+dTr(project.title)+'</h2><p>'+dT('Simulated sponsor funding committed: ','تمويل الراعي الملتزَم به (محاكاة): ')+impactRm(h.amount)+'</p></div></div><div class="vote-count">'+Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([id,n])=>'<div class="dash-progress-row"><span>'+dTr(impactProject(id).title)+'</span><strong>'+dashNum(n+' / '+h.voters.length)+'</strong></div>'+dashBar(n/h.voters.length*100,id===h.project?'gold':'')).join('')+'</div>'+(h.tieBroken?inote(dT('The vote was tied, and the Circle Leader made the final choice.','تعادلت الأصوات فحسم قائد الحلقة الاختيار.'),'star'):'');
}
function circleVotingView(c){
 const h=openHarvests(c)[0],lead=circlePerson(c,c.leader);
 const fresh=c.harvests.filter(x=>x.project&&x.voters.includes(state.id)&&!dashSeen.includes(x.id)).at(-1);
 const shown=fresh?'<section class="book-part wide">'+voteResult(fresh)+iactions(ibtn('dashRecord:'+fresh.id,dT('Open the impact record','افتح سجل الأثر'),'teal','book'))+'</section>':'';
 if(!h){
  const g=circleProgress(c);
  return shown+'<section class="book-part wide"><h2>'+dT('No vote is open','لا يوجد تصويت مفتوح')+'</h2><p>'+dT('Voting opens when your Circle reaches its Impact Goal. Points still needed: ','يُفتح التصويت عندما تبلغ حلقتك هدف الأثر. النقاط المتبقية: ')+dashNum(g.left)+'</p>'+dashBar(g.pct,'teal')+iactions(ibtn('dashMissions',dT('Choose a mission','اختر مهمة'),'gold','map'))+'</section>';
 }
 const count=Object.keys(h.votes).length,more=openHarvests(c).length-1;
 let body;
 if(h.leaderMustChoose){
  const tied=h.tied.map(impactProject);
  body='<p>'+(count?dT('The vote is tied between these projects.','تعادلت الأصوات بين هذه المشاريع.'):dT('Nobody voted in time, so the Leader chooses.','لم يصوّت أحد في الوقت المحدد، لذلك يختار القائد.'))+'</p>'+(c.leader===state.id?projectPicks(tied,'votePick')+iactions(ibtn('voteLead:'+h.id,dT('Confirm the final choice','أكّد الاختيار الأخير'),'gold','star')):'<p>'+dT('Waiting for the Leader: ','بانتظار القائد: ')+(lead?dashWho(lead):'')+'</p>'+(c.online?'':iactions(ibtn('dashSwitch:'+c.leader,dT('Switch to the Leader','انتقل إلى القائد'),'ghost'))));
 }else if(h.votes[state.id]){
  body='<div class="vote-mine">'+dashIcon('check')+'<span>'+dT('Your vote: ','صوتك: ')+'<strong>'+dTr(impactProject(h.votes[state.id]).title)+'</strong></span></div>';
 }else if(h.voters.includes(state.id)){
  body='<p>'+dT('Choose one project. Each member has one vote, and it cannot be changed.','اختر مشروعًا واحدًا. لكل عضو صوت واحد لا يمكن تغييره.')+'</p>'+projectPicks(ballot(c),'votePick')+iactions(ibtn('voteCast:'+h.id,dashPick?dT('Confirm my vote: ','أكّد صوتي: ')+dTr(impactProject(dashPick).title):dT('Choose a project first','اختر مشروعًا أولًا'),dashPick?'gold':'ghost','heart'));
 }else body='<p>'+dT('You joined after this Harvest was unlocked. You can vote in the next one.','انضممت بعد فتح هذا الحصاد. يمكنك التصويت في الحصاد القادم.')+'</p>';
 return shown+'<section class="book-part wide"><div class="vote-head"><div><small><bdi>'+escapeText(h.id)+'</bdi></small><h2>'+dT('Where should this Harvest go?','إلى أين يذهب هذا الحصاد؟')+'</h2></div>'+dashSimulated()+'</div>'+body+
  '<div class="dash-progress-row"><span>'+dT('Votes','الأصوات')+' · '+voteTime(h)+'</span><strong>'+dashNum(count+' / '+h.voters.length)+'</strong></div>'+dashBar(count/h.voters.length*100,'gold',dT('Voting progress','تقدّم التصويت'))+voteBallots(c,h)+
  (more?inote(dT('More Harvests waiting after this one: ','حصاد آخر بانتظاركم بعد هذا: ')+more,'gift'):'')+inote(dT('Nothing is lost if someone is away. After 48 hours the votes cast decide the result.','لا يضيع شيء إذا غاب أحد. بعد 48 ساعة تُحسم النتيجة بالأصوات المسجّلة.'),'clock')+'</section>';
}
// One Harvest, with everything recorded about it.
function harvestRecord(c,h){
 const p=h.project?impactProject(h.project):null,open=dashOpen===h.id,now=harvestStep(h);
 const people=Object.entries(h.shares).map(([id,n])=>{const x=circlePerson(c,id);return '<span>'+(x?dashWho(x):dT('Former member','عضو سابق'))+' '+dashNum(n)+'</span>'}).join('');
 const row=(label,value)=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>',none=dT('Not yet','ليس بعد');
 const votes=Object.entries(tally48(h)).map(([id,n])=>dTr(impactProject(id).title)+' '+dashNum(n)).join(dT(', ','، '));
 return '<article class="record-card"><button class="record-head" data-act="dashRecord:'+h.id+'" aria-expanded="'+open+'"><span class="row-ico">'+dashIcon(p?.icon||'gift')+'</span><span class="row-text"><strong>'+(p?dTr(p.title):dT('Project not chosen yet','لم يُختر المشروع بعد'))+'</strong><small><bdi>'+escapeText(h.id)+'</bdi> · '+dashDate(h.at)+'</small></span>'+harvestPill(h)+'</button>'+
 '<ol class="status-track">'+harvestSteps.map((s,i)=>'<li class="'+(i<now||h.status==='confirmed'?'done':i===now?'now':'')+'"'+(i===now?' aria-current="step"':'')+'>'+dTr(s.label)+'</li>').join('')+'</ol>'+
 (open?'<dl class="record-facts">'+row(dT('Harvest ID','رقم الحصاد'),'<bdi>'+escapeText(h.id)+'</bdi>')+row(dT('Date unlocked','تاريخ الفتح'),dashDate(h.at))+row(dT('Selected project','المشروع المختار'),p?dTr(p.title):none)+
  row(dT('Circle contribution','مساهمة الحلقة'),dashNum(h.goal)+' '+dT('points','نقطة')+'<div class="shares">'+people+'</div>')+row(dT('Sponsor funding','تمويل الراعي'),p?impactRm(h.amount)+' '+dashSimulated()+'<br><small>'+dTr(circleConfig.sponsor)+'</small>':none)+
  row(dT('Voting result','نتيجة التصويت'),(votes||dT('No votes','لا أصوات'))+' · '+dashNum(Object.keys(h.votes).length+' / '+h.voters.length)+(h.tieBroken?'<br><small>'+dT('Tie settled by the Leader','حسم القائد التعادل')+'</small>':''))+
  row(dT('Project partner','الشريك المنفّذ'),p?dTr(p.partner):none)+row(dT('Expected impact','الأثر المتوقع'),p?dashNum(Math.floor(h.amount/p.cost))+' '+dTr(p.unit):none)+row(dT('Current status','الحالة الحالية'),dTr(harvestSteps[now].label)+(h.sent?'<br><small>'+dT('Sent: ','أُرسل: ')+dashDate(h.sent)+'</small>':''))+
  row(dT('Evidence','الإثبات'),h.evidence?'<bdi>'+escapeText(h.evidence)+'</bdi><br><small>'+dT('Simulated confirmation note from the partner, ','إشعار تأكيد من الشريك (محاكاة)، ')+dashDate(h.confirmed)+'</small>':h.ref?dT('Pledge reference ','مرجع التعهّد ')+'<bdi>'+escapeText(h.ref)+'</bdi>':none)+'</dl>'+
  (h.status==='ready'?iactions(ibtn('dashVote',dT('Go to the vote','اذهب إلى التصويت'),'gold','heart')):''):'')+'</article>';
}
function harvestHistory(c){
 return '<section class="book-part wide"><h2>'+dT('Impact history','سجل الأثر')+'</h2>'+(c.harvests.length?[...c.harvests].reverse().map(h=>harvestRecord(c,h)).join(''):'<p>'+dT('Your first Harvest will be recorded here with its project, funding and status.','سيُسجّل حصادكم الأول هنا مع مشروعه وتمويله وحالته.')+'</p>')+inote(dT('All funding, partners and confirmations in this build are SIMULATED. No payment is made.','كل التمويل والشركاء والتأكيدات في هذه النسخة محاكاة، ولا تُجرى أي مدفوعات.'),'shield')+'</section>';
}
let dashSeen=[];
function dashCirclePage(){
 const c=circleOf(),waiting=circleAlerts().length;
 const body={members:circleMembersView,shared:circleSharedView,vote:circleVotingView,history:harvestHistory}[dashCircleView](c);
 return dashHead('circle',dT('CIRCLE','الحلقة'),circleTitle(c),dT('Everyone plays in their own time. Every mission adds to the same goal.','يلعب كل عضو في وقته، وكل مهمة تضيف إلى الهدف نفسه.'))+
  dashTabs('circleView',[['members',dT('Members','الأعضاء')],['shared',dT('Shared progress','التقدّم المشترك')],['vote',dT('Voting','التصويت'),waiting],['history',dT('Impact history','سجل الأثر')]],dashCircleView,dT('Circle sections','أقسام الحلقة'))+body;
}

// ------------------------------------------------------------------ My Impact
const impactChain=[['map',bi('Complete missions','أكمل المهام')],['spark',bi('Earn Circle points','اكسب نقاطًا للحلقة')],['target',bi('Reach the Impact Goal','ابلغوا هدف الأثر')],['gift',bi('Unlock a Harvest','افتحوا الحصاد')],['heart',bi('Vote together','صوّتوا معًا')],['leaf',bi('A project is chosen','يُختار المشروع')],['coins',bi('Sponsor funding is allocated','يُخصَّص تمويل الراعي')],['book',bi('The record is updated','يُحدَّث السجل')]];
function impactOverview(c){
 const n=impactTotals(c),mine=c.members[state.id]?.points||0;
 const facts=[[dT('Impact milestones completed','محطات الأثر المكتملة'),dashNum(n.milestones)],[dT('Projects supported','المشاريع المدعومة'),dashNum(n.projects)],[dT('Total Circle points','مجموع نقاط الحلقة'),dashNum(n.points)],[dT('Sponsor funding unlocked','تمويل الراعي الذي فُتح')+' '+dashSimulated(),impactRm(n.funding)],[dT('Harvests pending','حصاد قيد التنفيذ'),dashNum(n.pending)],[dT('Harvests confirmed','حصاد مؤكَّد'),dashNum(n.confirmed)]];
 return '<section class="book-part wide"><h2>'+dT('What our Circle has helped create','ما ساهمت حلقتنا في صنعه')+'</h2><dl class="facts six">'+facts.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl></section>'+
 '<section class="book-part wide"><h2>'+dT('Who gives what?','من يقدّم ماذا؟')+'</h2><ul class="gives"><li><span class="row-ico">'+dashIcon('spark')+'</span><span class="row-text"><strong>'+dT('You give effort','أنت تقدّم الجهد')+'</strong><small>'+dT('Your missions added these points to your Circle: ','أضافت مهامك إلى حلقتك هذه النقاط: ')+dashNum(mine)+'. '+dT('Points are not money.','النقاط ليست مالًا.')+'</small></span></li>'+
  '<li><span class="row-ico">'+dashIcon('coins')+'</span><span class="row-text"><strong>'+dT('The sponsor gives the funding','الراعي يقدّم التمويل')+' '+dashSimulated()+'</strong><small>'+dT('Your Circle decides where it goes. It is not your own donation.','حلقتك تقرر وجهته، وهو ليس تبرعًا منك.')+'</small></span></li>'+
  '<li><span class="row-ico">'+dashIcon('heart')+'</span><span class="row-text"><strong>'+dT('Personal donations','التبرعات الشخصية')+'</strong><small>'+dT('Not available in this build. Rawiya never asks you to pay.','غير متاحة في هذه النسخة. لا تطلب منك راوية أي دفع.')+'</small></span></li></ul></section>'+
 '<section class="book-part wide"><h2>'+dT('How play becomes impact','كيف يتحوّل اللعب إلى أثر')+'</h2><ol class="chain">'+impactChain.map(([symbol,text])=>'<li>'+dashIcon(symbol)+'<span>'+dTr(text)+'</span></li>').join('')+'</ol>'+iactions(ibtn('dashImpact',dT('Weekly Impact activity','نشاط أثر الأسبوع'),'ghost','clock'))+'</section>';
}
function projectStatus(c,p){
 const last=c.harvests.findLast(h=>h.project===p.id);
 return last?harvestPill(last):projectFunded(p.id,c)>=p.goal?dashPill(dT('Fully funded','اكتمل تمويله'),'check','teal'):dashPill(dT('Open for votes','متاح للتصويت'),'heart','gold');
}
function impactProjectsView(c){
 return '<div class="projects">'+impactProjects.map(p=>{
  const funded=projectFunded(p.id,c);
  return '<article class="project '+p.tone+'"><div class="project-head"><span class="row-ico">'+dashIcon(p.icon)+'</span><h2>'+dTr(p.title)+'</h2>'+projectStatus(c,p)+'</div><p>'+dTr(p.text)+'</p><div class="dash-progress-row"><span>'+dT('Funding progress','تقدّم التمويل')+' '+dashSimulated()+'</span><strong>'+impactRm(funded)+' '+dT('of','من')+' '+impactRm(p.goal)+'</strong></div>'+dashBar(funded/p.goal*100,p.tone)+
   '<dl class="record-facts"><div><dt>'+dT('Expected impact','الأثر المتوقع')+'</dt><dd>'+dashNum(Math.floor(p.goal/p.cost))+' '+dTr(p.unit)+'</dd></div><div><dt>'+dT('Partner','الشريك')+'</dt><dd>'+dTr(p.partner)+'</dd></div></dl></article>';
 }).join('')+'</div>'+inote(dT('Goals, partners and amounts are fictional and SIMULATED for this build.','الأهداف والشركاء والمبالغ خيالية، وهي محاكاة في هذه النسخة.'),'shield');
}
function dashImpactPage(){
 const c=circleOf();
 return dashHead('hands',dT('MY IMPACT','أثري'),dT('From missions to impact','من المهام إلى الأثر'),dT('Follow what your Circle earned, chose and helped create.','تابع ما كسبته حلقتك وما اختارته وما ساهمت في صنعه.'))+
  dashTabs('actView',[['overview',dT('Overview','نظرة عامة')],['projects',dT('Projects','المشاريع')],['history',dT('Impact history','سجل الأثر')]],dashImpactView,dT('My Impact sections','أقسام أثري'))+
  {overview:impactOverview,projects:impactProjectsView,history:harvestHistory}[dashImpactView](c);
}

// -------------------------------------------------------------------- Profile
const avatarPicker=(current,act)=>'<div class="avatar-pick" role="group" aria-label="'+dT('Choose a picture','اختر صورة')+'">'+avatars.map(a=>'<button data-act="'+act+a.hero+'" class="'+(current===a.hero?'on':'')+'" aria-pressed="'+(current===a.hero)+'">'+portrait(a.hero*4)+'<span>'+dTr(a.label)+'</span></button>').join('')+'</div>';
function dashProfilePage(){
 const into=state.xp%100,c=circleOf();
 const facts=[[dT('Personal XP','الخبرة الشخصية'),state.xp],[dT('Chapters','الفصول'),chaptersDone(state)+' / '+chapterCount],[dT('Story and knowledge missions','مهام القصة والمعرفة'),taleCount(state)+' / '+tales.length],[dT('Puzzles and main missions','الألغاز والمهام الرئيسية'),state.done.length],[dT('Places found','الأماكن المكتشفة'),state.found.length+' / '+siteNames.length],[dT('Circle points earned','نقاط الحلقة المكتسبة'),c.members[state.id]?.points||0],[t('contribution'),state.contribution],[t('gems'),state.diamonds]];
 return dashHead('profile',dT('PROFILE','الملف الشخصي'),dashWho(state),dT('Level ','المستوى ')+dashNum(dashLevel(state))+(state.club||state.online?' · '+circleTitle(c):''))+
 '<div class="book-cols"><section class="book-part"><h2>'+dT('Your traveller','مسافرك')+'</h2><p>'+dT('Choose any picture and any name. They do not depend on each other.','اختر أي صورة وأي اسم. لا علاقة بينهما.')+'</p>'+avatarPicker(state.hero,'dashHero')+'<div class="name-edit">'+ifield('travellerName',dT('Display name','الاسم الظاهر'),{max:22,value:state.name})+ibtn('dashNameSave',dT('Save name','احفظ الاسم'),'gold','check')+'</div><p id="problem" role="alert"></p></section>'+
 '<section class="book-part"><h2>'+dT('Progress','التقدّم')+'</h2><div class="dash-progress-row"><span>'+dT('To level ','إلى المستوى ')+dashNum(dashLevel(state)+1)+'</span><strong>'+dashNum(into+' / 100')+'</strong></div>'+dashBar(into,'gold')+'<dl class="record-facts">'+facts.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+dashNum(b)+'</dd></div>').join('')+'</dl></section>'+
 '<section class="book-part"><h2>'+dT('Saving','الحفظ')+'</h2><p>'+(storage?dT('Your progress saves automatically after every step, in this browser on this device. You can leave for days and continue later.','يُحفظ تقدّمك تلقائيًا بعد كل خطوة، في هذا المتصفح وعلى هذا الجهاز. يمكنك الغياب أيامًا ثم المتابعة.'):t('offline'))+'</p>'+inote(state.online?dT('Only your online Circle is kept on the server. Your own journey stays in this browser, and clearing its data removes it.','تُحفظ حلقتك عبر الإنترنت وحدها على الخادم. أما رحلتك فتبقى في هذا المتصفح، ويؤدي مسح بياناته إلى حذفها.'):dT('It does not sync to the cloud or to other devices. Clearing browser data removes it.','لا تتم المزامنة مع السحابة أو الأجهزة الأخرى. ويؤدي مسح بيانات المتصفح إلى حذفه.'),'shield')+'</section>'+
 '<section class="book-part"><h2>'+dT('Settings','الإعدادات')+'</h2><div class="dash-actions">'+ibtn('settings',dT('Voices, subtitles and volume','الأصوات والنص ومستوى الصوت'),'gold','sound')+ibtn('guide',t('guide'),'ghost','gift')+ibtn('language',state.lang?'English':'العربية','ghost','globe')+ibtn('audio',state.sound?dT('Sound on','الصوت مفعّل'):dT('Sound off','الصوت مغلق'),'ghost',state.sound?'sound':'mute')+ibtn('dashNotify',state.notifications?dT('Notifications on','الإشعارات مفعّلة'):dT('Notifications off','الإشعارات مغلقة'),'ghost','bell')+(journey.profiles.length>1?ibtn('profiles',t('switchUser'),'ghost','profile'):'')+'</div></section></div>';
}

// ----------------------------------------------------------------------- Page
function dashboardPage(){
 const back='<button class="dash-link back" data-act="dashMyImpact">'+dashIcon('arrow')+'<span>'+dT('My Impact','أثري')+'</span></button>';
 const views={dashHome,dashJourney:dashJourneyPage,dashCircle:dashCirclePage,dashMyImpact:dashImpactPage,dashProfile:dashProfilePage,dashImpact:()=>back+impactTab()};
 const content=(views[dashTab]||dashHome)(),here=dashTab==='dashImpact'?'dashMyImpact':dashTab,alerts=circleAlerts().length;
 const logo=state.lang?'art/rawiya-ar.svg':'art/rawiya-en.svg';
 const nav=dashNav.map(n=>'<button data-act="'+n.id+'"'+(here===n.id?' aria-current="page" class="active"':'')+'>'+dashIcon(n.icon)+'<span>'+dTr(n.label)+'</span>'+(n.id==='dashCircle'&&alerts?'<b aria-label="'+dT('Needs your attention','يحتاج إلى انتباهك')+'">'+alerts+'</b>':'')+'</button>').join('');
 return '<section class="dashboard book" aria-label="'+t('dashboard')+'"><div class="dash-bg" aria-hidden="true"></div>'+demoBanner()+
  '<header class="dash-top"><button class="dash-brand" data-act="dashHome" aria-label="'+dTr(dashNav[0].label)+'"><span class="dash-brand-mark"><img src="'+logo+'" alt="Rawiya"></span></button>'+
  '<nav class="book-nav" aria-label="'+dT('Journal sections','أقسام الدفتر')+'">'+nav+'</nav><div class="dash-top-actions">'+
  '<button class="dash-iconbtn" data-act="audio" aria-label="'+t('audio')+'" aria-pressed="'+state.sound+'">'+dashIcon(state.sound?'sound':'mute')+'</button>'+
  '<button class="dash-chipbtn" data-act="language">'+dashIcon('globe')+'<span>'+(state.lang?'English':'العربية')+'</span></button>'+
  '<button class="dash-exitbtn" data-act="home" aria-label="'+t('menu')+'">'+dashIcon('exit')+'<span>'+dT('Main menu','القائمة الرئيسية')+'</span></button></div></header>'+
  '<main class="dash-main book-main '+dashTab+'" id="dash-main">'+(['dashCircle','dashMyImpact','dashImpact'].includes(dashTab)?moneyNote():'')+content+'</main></section>';
}
function dashShow(tab,top=true){
 const from=dashReturn,inside=screen==='dashboard',place=ui.scrollTop;
 dashTab=tab;
 // Results count as seen once their page has been opened. Keep them for this visit.
 dashSeen=tab==='dashCircle'&&dashCircleView==='vote'?dashSeen:[...state.seen];
 show('dashboard');
 if(inside)dashReturn=from;
 ui.scrollTo?.({top:top?0:place,behavior:'instant'});
 if(tab==='dashCircle'&&dashCircleView==='vote'){
  const done=circleOf().harvests.filter(h=>h.project&&h.voters.includes(state.id)&&!state.seen.includes(h.id));
  if(done.length){state.seen.push(...done.map(h=>h.id));save()}
 }
 return true;
}
function switchPlayer(id){
 const index=journey.profiles.findIndex(p=>p.id===id);
 if(index<0)return false;
 const lang=state.lang;
 if(screen==='play'&&world?.state?.p)state.position=[...world.state.p];
 journey.active=index;state=journey.profiles[index];state.lang=lang;openJob=null;dashPick='';dashReturn='home';restoreSide();
 save();
 return true;
}
function dashAction(act){
 const [name,raw='']=act.split(':'),id=act.slice(name.length+1);
 const tabs=['dashHome','dashJourney','dashCircle','dashMyImpact','dashProfile'];
 if(act==='dashboard'||act==='resumeExit'){
  if(state.hero===null){show(act==='dashboard'?'mode':'home');return true}
  save();return dashShow('dashHome');
 }
 if(state.hero===null)return false;
 if(tabs.includes(act)){tone(392);dashLong=false;return dashShow(act)}
 if(act==='dashMissions'){dashJourneyView='missions';return dashShow('dashJourney')}
 if(act==='dashJournal'){dashJourneyView='journal';return dashShow('dashJourney')}
 if(act==='dashVote'){dashCircleView='vote';dashPick='';dashSeen=[...state.seen];return dashShow('dashCircle')}
 if(act==='dashResume'){
  clearFinishedTale();save();
  if(activeTale()){openTale();return true}
  if(world&&['pause','play'].includes(dashReturn))show('play');else enter();
  return true;
 }
 if(act==='dashMain'){setSide(-1);state.tale='';state.run=null;if(state.book)state.book.active=false;save();enter();return true}
 if(act==='dashWalk'){setSide(-1);state.tale='';save();enter().then(()=>{if(screen==='play')show('missions')});return true}
 if(name==='dashView'){dashJourneyView=id;return dashShow('dashJourney',false)}
 if(name==='dashWorld'){
  const w=worldById(id);dashWorld=w.id;
  if(worldOpen(w)){
   state.activeWorld=w.id;
   if(state.worldNews?.includes(w.id)){state.worldNews=state.worldNews.filter(x=>x!==w.id);save()}
  }
  return dashShow('dashJourney',false);
 }
 if(act==='dashMore'){dashLong=true;return dashShow('dashJourney',false)}
 if(name==='circleView'&&['members','shared','vote','history'].includes(id)){dashCircleView=id;dashPick='';dashSeen=[...state.seen];return dashShow('dashCircle',false)}
 if(name==='actView'&&['overview','projects','history'].includes(id)){dashImpactView=id;return dashShow('dashMyImpact',false)}
 if(name==='dashRecord'){
  const listed=dashTab==='dashMyImpact'?dashImpactView==='history':dashCircleView==='history';
  dashOpen=listed&&dashOpen===id?'':id;
  if(dashTab==='dashCircle'){dashCircleView='history';return dashShow('dashCircle',false)}
  dashImpactView='history';return dashShow('dashMyImpact',false);
 }
 if(name==='dashSwitch'){if(switchPlayer(id)){dashSeen=[...state.seen];dashShow(dashTab,false);notice(dT('Now playing: ','يلعب الآن: ')+playerName(state))}return true}
 if(name==='circleLead'){
  const c=circleOf();
  if(c.leader===state.id&&circleProfiles(c).some(p=>p.id===id)){c.leader=id;save();dashShow('dashCircle',false)}
  return true;
 }
 if(act==='circleOpen'){
  const problem=nameCircle(state,ivalue('circleName'),ivalue('circleNick'));
  if(problem){$('problem').textContent=t(problem);return true}
  iclear('circleName','circleNick');save();reward();return dashShow('dashCircle');
 }
 if(name==='votePick'){dashPick=impactProject(id).id;dashShow('dashCircle',false);ui.querySelector?.('.vote-card.on')?.focus({preventScroll:true});return true}
 if(name==='voteCast'||name==='voteLead'){
  const c=circleOf(),h=c.harvests.find(x=>x.id===id);
  if(!h||!dashPick)return true;
  const ok=name==='voteCast'?castVote(c,h,state.id,dashPick):leaderChoose(c,h,state.id,dashPick);
  dashPick='';
  if(ok){save();reward();notice(h.project?dT('The vote is complete.','اكتمل التصويت.'):dT('Your vote is saved.','حُفظ صوتك.'))}
  return dashShow('dashCircle',!h.project);
 }
 if(/^dashHero[01]$/.test(act)){state.hero=+act.at(-1);save();onlineProfile(state);return dashShow('dashProfile',false)}
 if(act==='dashNameSave'){
  const problem=renamePlayer(state,ivalue('travellerName'));
  if(problem){$('problem').textContent=t(problem);return true}
  iclear('travellerName');save();impactSave();onlineProfile(state);dashShow('dashProfile',false);notice(dT('Name saved.','حُفظ الاسم.'));return true;
 }
 if(act==='dashNotify'){state.notifications=!state.notifications;save();return dashShow('dashProfile',false)}
 return false;
}

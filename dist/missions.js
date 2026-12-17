'use strict';
// Plays the missions written in tales.js: dialogue, walking, collecting, puzzles
// and questions. Every step is saved, so a mission resumes exactly where it stopped.
Object.assign(STORY,{
 nameEmpty:bi('Enter a name first.','اكتب اسمًا أولًا.'),
 taleNext:bi('Continue','متابعة'),
 taleAside:bi('Put this mission aside','أجّل هذه المهمة'),
 taleSaved:bi('Mission saved. Pick it up again from Missions.','حُفظت المهمة. يمكنك متابعتها من قائمة المهام.'),
 worldIntroKicker:bi('A new world','عالم جديد'),
 enterWorld:bi('Enter the world','ادخل العالم'),
 questComplete:bi('All main quests complete','اكتملت المهام الرئيسية'),
 questUnlocked:bi('New main quest unlocked: ','فُتحت مهمة رئيسية جديدة: '),
 questMain:bi('Main quest','المهمة الرئيسية'),
 questSide:bi('Side quests','المهام الجانبية'),
 questCurrent:bi('Current','الحالية'),
 questChapter:bi('Chapter','الفصل'),
 questStory:bi('Story mission','مهمة قصة')
});
const worldArt={jar:'art/world-jar.png',ilm:'art/world-ilm.png',ard:'art/world-ard.png'};
const worldById=id=>worlds.find(w=>w.id===id)||worlds[0];
const worldRequirements=w=>w.unlock||{chapters:0,points:0,mainMission:''};
function worldRequirementState(w,p=state){
 const r=worldRequirements(w),chapters=Math.min(mainJobs.length,Math.floor((p.stage||0)/4));
 const mission=r.mainMission?taleById(r.mainMission):null;
 return {
  chapters:{have:chapters,need:r.chapters||0,done:chapters>=(r.chapters||0)},
  points:{have:p.xp||0,need:r.points||0,done:(p.xp||0)>=(r.points||0)},
  mainMission:{id:r.mainMission||'',title:mission?tr(mission.title):(r.mainMission||''),done:!r.mainMission||taleDone(p,r.mainMission)}
 };
}
function worldRequirementsMet(w,p=state){
 const need=worldRequirementState(w,p);
 return need.chapters.done&&need.points.done&&need.mainMission.done;
}
const worldOpen=(w,p=state)=>Boolean(p?.unlockedWorlds?.includes(w.id))||worldRequirementsMet(w,p);
function worldProgress(w,p=state){
 const id=typeof w==='string'?w:w.id,mine=tales.filter(x=>x.world===id),stat=p.worldProgress?.[id]||{};
 const chapters=id==='jar'?Math.min(mainJobs.length,Math.floor((p.stage||0)/4)):0;
 return {chapters,totalChapters:id==='jar'?mainJobs.length:0,missions:mine.filter(x=>taleDone(p,x.id)).length,totalMissions:mine.length,xp:stat.xp||0,last:stat.last||''};
}
function worldRequirementText(w,p=state){
 const s=worldRequirementState(w,p),parts=[];
 if(s.chapters.need)parts.push(dT('Chapters ','الفصول ')+Math.min(s.chapters.have,s.chapters.need)+' / '+s.chapters.need);
 if(s.points.need)parts.push(dT('Progress points ','نقاط التقدّم ')+Math.min(s.points.have,s.points.need)+' / '+s.points.need);
 if(s.mainMission.id)parts.push(dT('Main mission: ','المهمة الرئيسية: ')+(s.mainMission.done?'✓ ':'')+escapeText(s.mainMission.title));
 return parts.join(' · ');
}
function checkWorldUnlocks(p=state,{announce=true}={}){
 p.unlockedWorlds??=['jar'];if(!p.unlockedWorlds.includes('jar'))p.unlockedWorlds.unshift('jar');
 p.worldNews??=[];
 const fresh=worlds.filter(w=>!p.unlockedWorlds.includes(w.id)&&worldRequirementsMet(w,p)).map(w=>w.id);
 if(fresh.length){
  p.unlockedWorlds.push(...fresh);
  if(announce){
   p.worldNews.push(...fresh.filter(id=>!p.worldNews.includes(id)));
   if(typeof jot==='function')fresh.forEach(id=>jot(p,'world',id));
  }
 }
 return fresh;
}
const taleKind=tale=>taleKinds.find(k=>k.id===tale.type);
const worldIntros={
 jar:bi('Al-Jar is home. Lalla Zahra needs a hand at her door, and every neighbour has a story to share. Step into the courtyard and begin your journey.','الجار هو بيتك. تحتاج لالة زهرة إلى يد تساعدها، ولكل جار حكاية يشاركها. ادخل الساحة وابدأ رحلتك.'),
 ilm:bi('Here, stories and questions help you think carefully about knowledge, history and good character. Every page asks you to look a little closer.','هنا تساعدك الحكايات والأسئلة على التفكير في المعرفة والتاريخ وحسن الخلق. كل صفحة تدعوك إلى نظرة أعمق.'),
 ard:bi('Gardens, wells and water channels need patient care. The people of Al-Ard share what they have, and every choice asks you to use only what you need.','الحدائق والآبار وقنوات الماء تحتاج إلى عناية صابرة. أهل الأرض يتقاسمون ما لديهم، وكل اختيار يدعوك إلى استعمال ما تحتاجه فقط.')
};
// Short teaching context shown before every knowledge question. These are
// paraphrased summaries, not quotations, and carry no bare references.
const taleContexts={
 'jar-harira':bi('A new family has moved in and their pots are still in boxes. The neighbour\'s question is about sharing what you have, even when it feels small.','انتقلت عائلة جديدة وما زالت قدورها في الصناديق. سؤال الجار هنا عن مشاركة ما تملك ولو بدا قليلًا.'),
 'jar-hammer':bi('A disagreement can be answered with words or force. The story asks what strength is for, and how anger changes when we pause.','يمكن الرد على الخلاف بالكلام أو بالقوة. تسأل القصة عمّا تُستخدم له القوة، وكيف يتغيّر الغضب حين نتأنّى.'),
 'jar-small-acts':bi('Small daily choices, like a smile, removing harm or speaking kindly, shape a neighbourhood. Consider how a small act can still count.','الاختيارات اليومية الصغيرة، مثل الابتسامة وإماطة الأذى والكلام الطيب، تصنع الحيّ. فكّر كيف يُحسب الفعل الصغير.'),
 'jar-letters':bi('Keeping a trust means returning what belongs to others and handling it carefully until it reaches them.','أداء الأمانة يعني إعادة ما يملكه الآخرون والتعامل معه بعناية حتى يصل إليهم.'),
 'ilm-page':bi('News spreads quickly. Before repeating a report, a careful person asks who said it and what evidence there is.','تنتشر الأخبار بسرعة. قبل نقل الخبر يسأل المتأنّي: من قاله؟ وما الدليل عليه؟'),
 'ilm-market':bi('A newcomer needs help without losing dignity. The example joins generosity with the freedom to work and contribute.','يحتاج القادم الجديد إلى عون يحفظ كرامته. يجمع المثال بين الكرم وحرية العمل والمشاركة.'),
 'ilm-timeline':bi('Putting events in order helps us see how patience and migration led to change. Historians compare sources instead of guessing.','ترتيب الأحداث يعيننا على رؤية كيف أدّى الصبر والهجرة إلى التغيير. يقارن المؤرخون المصادر بدل التخمين.'),
 'ilm-scholars':bi('Scholars studied algebra, vision and travel. Their work reminds us that learning begins with a question.','درس العلماء الجبر والإبصار والرحلات. ويذكّرنا عملهم بأن التعلّم يبدأ بسؤال.'),
 'ard-channel':bi('Three gardens share one channel. A choice upstream affects everyone downstream, even when nobody intends harm.','ثلاث حدائق تتقاسم قناة واحدة. اختيار من في الأعلى يؤثر فيمن في الأسفل، ولو لم يقصد أحد الأذى.'),
 'ard-well':bi('A traveller showed mercy to a thirsty animal. The story asks us to notice need and help without waiting for thanks.','أظهر مسافر الرحمة لحيوان عطشان. تدعونا القصة إلى ملاحظة الحاجة والمساعدة من غير انتظار شكر.'),
 'ard-measure':bi('Water is a blessing to use with care. The example mentions a small measure for wudu, and the Quran warns against waste.','الماء نعمة تُستعمل بعناية. يذكر المثال مكيالًا صغيرًا للوضوء، ويحذّر القرآن من الإسراف.'),
 'ard-pipes':bi('Water must reach the basin. Turning one pipe changes the path; attention to a small part helps the whole.','يجب أن يصل الماء إلى الحوض. تغيير أنبوب واحد يغيّر المسار؛ والعناية بالجزء الصغير تعين الجميع.'),
 'ard-rain':bi('Preparing before a storm is a shared task. Planning, matching skills and following official warnings keep neighbours safe.','الاستعداد قبل العاصفة مهمة مشتركة. التخطيط ومواءمة المهارات واتباع التحذيرات الرسمية تحفظ الجيران.')
};
// The main quest connects the six chapters with six story missions.
// Optional knowledge, interactive, neighbourhood, daily and Circle missions stay beside it.
const mainChain=[
 {kind:'chapter',chapter:0},{kind:'tale',id:'jar-harira'},
 {kind:'chapter',chapter:1},{kind:'tale',id:'ilm-page'},{kind:'tale',id:'jar-hammer'},
 {kind:'chapter',chapter:2},{kind:'tale',id:'ilm-market'},{kind:'tale',id:'ard-channel'},
 {kind:'chapter',chapter:3},{kind:'tale',id:'ard-well'},
 {kind:'chapter',chapter:4},{kind:'chapter',chapter:5}
];
const mainTaleIds=new Set(mainChain.filter(item=>item.kind==='tale').map(item=>item.id));
const questDone=(item,p=state)=>item.kind==='chapter'?p.stage>=(item.chapter+1)*4:taleDone(p,item.id);
const currentQuest=(p=state)=>mainChain.find(item=>!questDone(item,p))||null;
function questName(item){
 if(!item)return tr(STORY.questComplete);
 return item.kind==='chapter'?tr(mainJobs[item.chapter].title):tr(taleById(item.id).title);
}
function nextTaleInWorld(worldId,p=state){
 const list=tales.filter(tale=>tale.world===worldId&&worldOpen(worldById(tale.world),p));
 return list.find(tale=>p.tales?.[tale.id]&&!taleDone(p,tale.id))||list.find(tale=>!taleDone(p,tale.id))||list[0]||null;
}
const nextSideTales=(p=state)=>{
 const open=tales.filter(tale=>!mainTaleIds.has(tale.id)&&worldOpen(worldById(tale.world),p)&&!taleDone(p,tale.id));
 const last=tales.findLast(tale=>taleDone(p,tale.id)&&!mainTaleIds.has(tale.id))?.type;
 return open.sort((a,b)=>(p.tales[b.id]?1:0)-(p.tales[a.id]?1:0)||(a.type===last)-(b.type===last));
};

// One movable stop, like the storybook's.
const taleStage=targets.length;
targets.push([...stops.fountain[0]]);approach.push([...stops.fountain[1]]);spawn.push([...stops.fountain[1]]);
// Each place is [what the player walks towards, where they stand].
const talePlaces={...stops,zahra:stops.neighbour,rawiya:[[611,692],bookStops[0]],salim:[[995,497],bookStops[1]]};

const activeTale=(p=state)=>p.tale?taleById(p.tale):null;
const taleRun=(p=state)=>p.tales?.[p.tale]||null;
const taleStep=(p=state)=>activeTale(p)?.steps[taleRun(p)?.i]||null;
// A finished tale keeps state.tale during its end screen, then clears on leave/reload.
function clearFinishedTale(p=state){
 if(p?.tale&&!taleStep(p)){p.tale='';return true}
 return false;
}
const taleWalking=()=>['go','collect'].includes(taleStep()?.kind);
const talePercent=()=>{const tale=activeTale(),run=taleRun();return tale&&run?Math.round(run.i/tale.steps.length*100):0};
const taleLeft=()=>taleStep()?.places?.filter((_,i)=>!taleRun().found.includes(i))||[];
let taleAim='';
const taleNow=()=>taleStep().kind==='go'?taleStep().place:taleLeft().includes(taleAim)?taleAim:taleLeft()[0];
function syncTale(){
 if(!taleWalking())return;
 const [target,stop]=talePlaces[taleNow()];
 targets[taleStage]=[...target];approach[taleStage]=[...stop];spawn[taleStage]=[...stop];
}
function taleObjective(){
 const step=taleStep();
 return tr(step.text)+(step.kind==='collect'?' · '+taleRun().found.length+' / '+step.places.length:'');
}
function startTale(id){
 const tale=taleById(id);
 if(!tale||!worldOpen(worldById(tale.world)))return false;
 setSide(-1);state.run=null;state.activeWorld=tale.world;
 const old=state.tales[id];
 // A finished mission can be replayed for the story. It pays its reward once.
 if(!old||old.i>=tale.steps.length)state.tales[id]={i:0,found:[],right:0,picked:-1,done:old?.done||''};
 state.tale=id;save();openTale();
 return true;
}
function openTale(){
 const step=taleStep();
 if(!state.tale)return;
 if(taleWalking()){syncTale();if(world&&!['dashboard','home'].includes(screen))show('play');else enter()}
 else if(step?.kind==='task'){openJob=step.job;show('bank')}
 else show('tale');
}
function taleForward(){
 const run=taleRun();
 run.i++;run.found=[];run.picked=-1;
 if(run.i>=activeTale().steps.length)finishTale();
 save();openTale();
}
// Called when the traveller reaches the marker.
function taleArrive(){
 const step=taleStep(),run=taleRun();
 if(step.kind==='collect'){
  const index=step.places.indexOf(taleNow());
  run.found.push(index);tone(620);
  const text=tr(step.items[index]);
  if(run.found.length<step.places.length){
   const here=world.state.p;
   taleAim=taleLeft().sort((a,b)=>distance(here,talePlaces[a][1])-distance(here,talePlaces[b][1]))[0];
   save();syncTale();show('play');notice('+ '+text);return}
  notice('+ '+text);
 }
 taleForward();
}
function finishTale(){
 const tale=activeTale(),run=taleRun();
 payout=null;
 if(run.done)return;
 run.done=new Date().toISOString();
 const base=balance.rewards.story,each=balance.rewards.storyAnswer;
 payout=Object.fromEntries(Object.keys(base).map(k=>[k,base[k]+each[k]*run.right]));
 pay(state,payout,'tale',tale.id);reward();
}
function taleSolved(){
 if(!taleRun().done)taleRun().right++;
 openJob=null;reward();taleForward();
}
// Missions still open to this player, unfinished ones first.
function nextTales(p=state){
 const open=tales.filter(x=>worldOpen(worldById(x.world),p)&&!taleDone(p,x.id));
 const last=tales.findLast(x=>taleDone(p,x.id))?.type;
 return open.sort((a,b)=>(p.tales[b.id]?1:0)-(p.tales[a.id]?1:0)||(a.type===last)-(b.type===last));
}
const taleReview=tale=>tale.source?dashPill(dT('Teaching summary · not a direct quotation','ملخّص تعليمي · بلا اقتباس مباشر'),'book','teal')+dashPill(dT('Source references hidden pending verification','المراجع مخفية لحين التحقق'),'clock','coral'):dashPill(dT('Fictional story','قصة خيالية'),'book','teal');

let introWorld='jar',introTale='',introReturn='home';
const worldSeen=(id,p=state)=>Boolean(p?.intros?.[id]);
function showWorldIntro(id,{tale='',returnTo=''}={}){
 introWorld=worldById(id).id;introTale=tale||'';
 introReturn=returnTo||(screen==='dashboard'?'dashboard':['play','pause','missions','bank'].includes(screen)?'play':'home');
 show('worldIntro');
}
function worldIntroPage(){
 const w=worldById(introWorld),target=introTale?taleById(introTale):null,item=currentQuest();
 const upcoming=target||(item?.kind==='tale'?taleById(item.id):null);
 const next=target?dT('First mission: ','أول مهمة: ')+tr(target.title):item?dT('Next main quest: ','المهمة الرئيسية التالية: ')+questName(item):'';
 return '<section class="panel world-intro-panel">'+tool('back','close','close')+
  '<p class="world-intro-kicker">'+dT('A NEW WORLD','عالم جديد')+'</p>'+
  '<div class="world-intro-art"><img src="'+worldArt[w.id]+'" alt=""></div>'+
  '<h2>'+tr(w.name)+'</h2>'+
  '<p class="world-intro-sub">'+tr(w.sub)+' · '+tr(w.theme)+'</p>'+
  '<p class="world-intro-copy">'+tr(worldIntros[w.id])+'</p>'+
  (next?'<p class="world-intro-next"><strong>'+escapeText(next)+'</strong>'+(upcoming&&!target?' · '+escapeText(tr(upcoming.title)):'')+'</p>':'')+
  '<div class="world-intro-actions">'+labelButton('worldIntroGo',t('enterWorld'),'gold','play')+labelButton('back',dT('Back','رجوع'),'','close')+'</div>'+
  '</section>';
}
// Legacy action tale:id still starts directly for saved tests; guided entries go through here.
function guideTale(id){
 const tale=taleById(id);
 if(!tale||!worldOpen(worldById(tale.world)))return false;
 if(!worldSeen(tale.world)){showWorldIntro(tale.world,{tale:id});return true}
 return startTale(id);
}
function startQuest(){
 const item=currentQuest();
 if(!item)return false;
 if(item.kind==='chapter'){
  setSide(-1);state.tale='';state.run=null;state.activeWorld='jar';if(state.book)state.book.active=false;
  if(!worldSeen('jar')){showWorldIntro('jar',{returnTo:screen==='dashboard'?'dashboard':'home'});return true}
  save();enter();return true;
 }
 return guideTale(item.id);
}
function worldIntroGo(){
 const world=introWorld,taleId=introTale;
 state.intros??={};state.intros[world]=true;state.activeWorld=world;introTale='';save();
 if(taleId&&taleById(taleId)){startTale(taleId);return}
 if(world==='jar'){
  const item=currentQuest();
  if(item?.kind==='tale'){startTale(item.id);return}
  enter();return;
 }
 const next=nextTaleInWorld(world);
 if(next)startTale(next.id);else enter();
}
function questAction(act){
 if(act==='questNext'){tone(392);if(startQuest())return true;show('play');return true}
 if(act==='worldIntroGo'){tone(494);worldIntroGo();return true}
 if(act.startsWith('taleGo:')){tone(392);const tale=taleById(act.slice(7));if(tale)guideTale(tale.id);return true}
 if(act.startsWith('worldGo:')){
  tone(392);const w=worldById(act.slice(8));
  if(!worldOpen(w))return true;
  if(w.id==='jar')return startQuest();
  const next=nextTaleInWorld(w.id);
  if(next)guideTale(next.id);
  return true;
 }
 return false;
}
const questCta=(item=currentQuest())=>item?labelButton('questNext',dT('Next main quest: ','المهمة الرئيسية التالية: ')+questName(item),'gold','play'):'';
function taleSafeText(value){
 return tr(value)
  .replace(/Sahih al-Bukhari\s+\d[\d,\s–-]*/gi,'this mission’s teaching')
  .replace(/Sahih Muslim\s+\d[\d,\s–-]*/gi,'this mission’s teaching')
  .replace(/Quran\s+\d+:\d+/gi,'the verse mentioned in this mission')
  .replace(/the hadith in this mission’s teaching/gi,'this mission’s teaching')
  .replace(/The same hadith/gi,'This mission’s teaching')
  .replace(/The hadith/g,'This mission’s teaching')
  .replace(/the hadith/gi,'this mission’s teaching')
  .replace(/The verse/g,'This mission’s teaching')
  .replace(/\bthe verse\b/gi,'this mission’s teaching')
  .replace(/(?:حديث\s+)?صحيح البخاري\s*\d[\d،,\s–-]*/g,'تعليم هذه المهمة')
  .replace(/صحيح مسلم\s*\d[\d،,\s–-]*/g,'تعليم هذه المهمة')
  .replace(/الآية\s+\d+\s+من\s+سورة\s+[^\s،,.؟?]+/g,'النص المذكور في هذه المهمة')
  .replace(/الحديث نفسه/g,'تعليم هذه المهمة')
  .replace(/الآية/g,'هذه المهمة')
  .replace(/^this mission’s teaching/,'This mission’s teaching');
}

function taleLetter(i){return state.lang?['أ','ب','ج'][i]:'ABC'[i]}
function talePage(){
 const tale=activeTale();
 if(!tale)return panel(t('missions'),btn('play','back','gold'),'play');
 const run=taleRun(),step=taleStep(),place=worldById(tale.world),kind=taleKind(tale);
 const top='<div class="tale-top"><img src="'+worldArt[tale.world]+'" alt=""><div><small>'+tr(place.name)+' · '+tr(tale.value)+'</small><h2>'+tr(tale.title)+'</h2></div></div>'+
  '<span class="meter" role="progressbar" aria-label="'+dT('Mission progress','تقدّم المهمة')+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+talePercent()+'"><i style="width:'+talePercent()+'%"></i></span>';
 const wrap=(body,extra='')=>'<section class="panel tale-panel '+extra+'">'+tool('taleLeave','close','close')+top+body+'</section>';
 if(!step){
  const next=nextTales().find(x=>x.id!==tale.id&&(!currentQuest()||currentQuest().kind!=='tale'||x.id!==currentQuest().id)),chain=currentQuest(),goal=circleProgress(circleOf());
  return wrap('<div class="tale-end"><span class="tale-seal">'+dashIcon(place.icon)+'</span><p class="tale-lesson">'+tr(tale.lesson)+'</p></div>'+
   (payout?receipt():'<p>'+dT('You already received the reward for this mission.','حصلت على مكافأة هذه المهمة من قبل.')+'</p>')+
   (payout?'<p class="tale-circle">'+(goal.left?dT('Your points also move your Circle closer to its next Harvest: ','ونقاطك تقرّب حلقتك من حصادها التالي: ')+dashNum(goal.into+' / '+goal.goal):dT('Your Circle has reached its Impact Goal.','بلغت حلقتك هدف الأثر.'))+'</p>':'')+
   '<div class="impact-pills">'+taleReview(tale)+'</div><div class="tale-actions">'+
   (chain?questCta(chain):'<span class="quest-all-done">'+escapeText(t('questComplete'))+'</span>')+
   (next?labelButton('taleGo:'+next.id,dT('Another story: ','قصة أخرى: ')+tr(next.title),chain?'plain':'gold','book'):'')+
   labelButton('taleJourney',dT('Return to the main journey','العودة إلى الرحلة الرئيسية'),chain||next?'plain':'gold','atlasMap')+'</div>');
 }
 if(step.kind==='ask'){
  const asks=tale.steps.filter(s=>s.kind==='ask'),no=asks.indexOf(step)+1,done=run.picked>=0,context=taleContexts[tale.id];
  const contextCard=context?'<aside class="tale-context" aria-label="'+dT('Learning context','سياق التعلّم')+'"><span class="tale-context-icon">'+dashIcon('book')+'</span><div><strong>'+dT('Before you answer','قبل أن تجيب')+'</strong><p>'+tr(context)+'</p><small>'+dT('Mission summary, not a direct quotation. Source references stay hidden until they are verified.','ملخّص المهمة، وليس اقتباسًا مباشرًا. تبقى المراجع مخفية حتى التحقق منها.')+'</small></div></aside>':'';
  return wrap('<small class="tale-count">'+dT('Question ','السؤال ')+no+dT(' of ',' من ')+asks.length+'</small>'+contextCard+'<h3 class="tale-question" id="tale-question">'+taleSafeText(step.question)+'</h3><div class="tale-options" role="group" aria-labelledby="tale-question">'+
   step.options.map((o,i)=>{
    const mark=!done?'':i===step.answer?'right':i===run.picked?'wrong':'rest';
    return '<button class="tale-option '+mark+'" data-act="taleAnswer'+i+'"'+(done?' disabled':'')+'><b>'+taleLetter(i)+'</b><span>'+taleSafeText(o)+'</span>'+(mark==='right'?dashIcon('check'):'')+'</button>';
   }).join('')+'</div>'+
   (done?'<div class="tale-why" role="status"><strong>'+(run.picked===step.answer?dT('Yes, that is right.','نعم، هذا صحيح.'):dT('Not quite. The answer is ','ليس تمامًا. الإجابة هي ')+taleLetter(step.answer)+'.')+'</strong><p>'+taleSafeText(step.why)+'</p></div>'+btn('taleNext','taleNext','gold','play'):''),'asking');
 }
 const who=taleCast[step.who];
 return wrap('<div class="tale-speech"><div class="tale-face">'+portrait(who.face)+'</div><div><strong>'+tr(who.name)+'</strong><p>'+tr(step.text)+'</p></div></div>'+btn('taleNext','taleNext','gold','play'));
}
function taleAction(act){
 if(act.startsWith('tale:')){tone(392);startTale(act.slice(5));return true}
 if(act==='taleResume'){openTale();return true}
 if(act==='taleLeave'||act==='taleJourney'){
  const finished=!taleStep();
  state.tale='';openJob=null;save();
  if(act==='taleJourney'){if(world)show('play');else enter()}
  else{
   if(world&&dashReturn!=='home')show('play');else{dashTab='dashJourney';show('dashboard')}
   if(!finished)notice(t('taleSaved'));
  }
  return true;
 }
 if(screen!=='tale'||!activeTale())return false;
 const step=taleStep(),run=taleRun();
 if(act==='taleNext'){
  if(step&&(step.kind==='say'||run.picked>=0)){tone(494);taleForward();focusTale()}
  return true;
 }
 if(/^taleAnswer[0-2]$/.test(act)){
  if(step?.kind!=='ask'||run.picked>=0)return true;
  run.picked=+act.at(-1);
  const right=run.picked===step.answer;
  if(right&&!run.done)run.right++;
  tone(right?660:262);save();show('tale');focusTale();
  return true;
 }
 return false;
}
// Tapping a glowing item walks to that one first, in any order.
function taleTap(q){
 if(taleStep()?.kind!=='collect')return false;
 const hit=taleLeft().find(place=>distance(q,[talePlaces[place][1][0],talePlaces[place][1][1]-18])<52);
 if(!hit)return false;
 taleAim=hit;syncTale();world.travel();
 return true;
}
const focusTale=()=>{if(screen==='tale')(ui.querySelector('.gold')||ui.querySelector('.tale-option'))?.focus({preventScroll:true})};
// Things to collect glow on the paving until they are picked up.
function paintTale(ctx,time){
 if(taleStep()?.kind!=='collect')return;
 for(const place of taleLeft()){
  const [x,y]=talePlaces[place][1],lift=Math.sin(time*.003+x)*4;
  halo(ctx,x,y-14,44,.5);
  ctx.save();ctx.translate(x,y-20+lift);ctx.fillStyle='#fff0b8';ctx.strokeStyle='#a5552c';ctx.lineWidth=2;ctx.beginPath();
  for(let i=0;i<16;i++){const r=i%2?6:12;ctx.lineTo(r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8))}
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }
}
// Optional stories shown inside the Missions panel while walking around Al-Jar.
function taleListing(){
 const active=activeTale(),side=active&&!mainTaleIds.has(active.id)?active:null,list=nextSideTales().filter(x=>x!==active).slice(0,3);
 return '<h3>'+dT('Stories and knowledge','القصص والمعرفة')+'</h3>'+
  (side?labelButton('taleResume',dT('Resume: ','تابع: ')+tr(side.title),'gold','book')+btn('taleLeave','taleAside'):'')+
  (list.length?list.map(x=>labelButton('taleGo:'+x.id,tr(x.title)+' · '+tr(worldById(x.world).name),'','book')).join(''):'<p class="side-empty">'+dT('More stories open as you explore the worlds.','تُفتح المزيد من القصص كلما استكشفت العوالم.')+'</p>')+
  labelButton('dashMissions',dT('See all missions','اعرض كل المهام'),'plain','missions');
}

// ------------------------------------------------------------- Water pipes
// Sides of a pipe: north 1, east 2, south 4, west 8. A turn moves each one clockwise.
const pipeTurn=(mask,n)=>{for(n=(n%4+4)%4;n>0;n--)mask=(mask<<1&15)|(mask>>3);return mask};
const pipeMask=i=>pipeTurn(challenge.grid[i],values[i]-challenge.answer[i]);
// Follow the water from the spring at the top left.
function pipeFlow(){
 const wet=new Set(),queue=pipeMask(0)&8?[0]:[];
 for(const i of queue){
  if(wet.has(i))continue;
  wet.add(i);
  const x=i%3,y=Math.floor(i/3),mask=pipeMask(i);
  for(const [side,dx,dy,back] of [[1,0,-1,4],[2,1,0,8],[4,0,1,1],[8,-1,0,2]]){
   const u=x+dx,v=y+dy;
   if(mask&side&&u>=0&&v>=0&&u<3&&v<3&&pipeMask(v*3+u)&back)queue.push(v*3+u);
  }
 }
 return wet;
}
const pipesDone=()=>pipeFlow().has(8)&&Boolean(pipeMask(8)&2);
function pipeBoard(){
 const wet=pipeFlow();
 return '<div class="canal" dir="ltr">'+values.map((_,i)=>{
  const mask=pipeMask(i),path=[[1,'M50 50V0'],[2,'M50 50H100'],[4,'M50 50V100'],[8,'M50 50H0']].filter(([s])=>mask&s).map(([,d])=>d).join('');
  return '<button class="cell pipe" data-act="pick'+i+'" aria-label="'+dT('Turn pipe ','أدر الأنبوب ')+(i+1)+(wet.has(i)?dT(', water is running',' (يجري فيه الماء)'):'')+'"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+path+'" fill="none" stroke="#6d3a2c" stroke-width="44"/><path d="'+path+'" fill="none" stroke="#c9825a" stroke-width="34"/><path d="'+path+'" fill="none" stroke="'+(wet.has(i)?'#62e6ee':'#4a2b2b')+'" stroke-width="16"/></svg></button>';
 }).join('')+'</div>';
}
const challengeSolved=()=>challenge.kind==='pipes'?pipesDone():values.length===challenge.answer.length&&challenge.answer.every((v,i)=>v===values[i]);

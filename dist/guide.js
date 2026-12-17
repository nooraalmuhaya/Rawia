'use strict';
// What a challenge pays, shown before it starts; what each reward is for; and settings.
// Every amount is read from the same table that pays it, so a preview cannot be wrong.
Object.assign(STORY,{
 briefStart:bi('Start challenge','ابدأ التحدي'),briefRewards:bi('Available rewards','المكافآت المتاحة'),
 guide:bi('Your rewards','مكافآتك'),settings:bi('Settings','الإعدادات'),upTo:bi('up to ','حتى '),
 briefDone:bi('You already have this reward. You can play again for the story.','حصلت على هذه المكافأة من قبل. يمكنك اللعب مجددًا من أجل الحكاية.')
});
// item is a job from bank.js, a story from tales.js, or {difficulty}.
function rewardFor(item,p=state){
 if(item.steps){
  const n=item.steps.filter(s=>s.kind==='ask'||s.kind==='task').length,base=balance.rewards.story,each=balance.rewards.storyAnswer;
  return {...Object.fromEntries(Object.keys(base).map(k=>[k,base[k]+each[k]*n])),least:base,done:taleDone(p,item.id)};
 }
 if(item.difficulty==='weekly'){
  const {target,members}=group(p,journey.profiles),last=p.rounds+1>=balance.rounds;
  return {...balance.rewards[last?'weekly':'delivery'],contribution:Math.ceil(target/(members.length*balance.rounds)),done:p.weekly};
 }
 return {...balance.rewards[item.difficulty],done:Boolean(item.id&&p.done.includes(item.id))};
}
const rewardKinds=[['contribution','team'],['xp','star'],['diamonds','gem']];
// Amount and name together, because both languages change the word with the number.
const rewardWords={xp:[['XP','XP'],['نقطة خبرة','نقاط خبرة']],diamonds:[['diamond','diamonds'],['ألماسة','ألماسات']],contribution:[['Circle point','Circle points'],['نقطة للحلقة','نقاط للحلقة']]};
function rewardText(kind,n){
 const [one,many]=rewardWords[kind][state.lang?1:0],last=n%100;
 return dashNum(n)+' '+(state.lang?last>=3&&last<=10?many:one:n===1?one:many);
}
function rewardChips(item){
 const r=rewardFor(item);
 if(r.done)return '<p class="reward-done">'+t('briefDone')+'</p>';
 return '<ul class="reward-chips" aria-label="'+t('briefRewards')+'">'+rewardKinds.filter(([k])=>r[k]).map(([k,symbol])=>'<li class="'+k+'">'+icon(symbol)+'<span>'+(r.least&&r.least[k]!==r[k]?t('upTo'):'')+rewardText(k,r[k])+'</span></li>').join('')+'</ul>';
}
// The same amounts on one line, for lists.
function rewardLine(item){
 const r=rewardFor(item);
 return r.done?'':'<span class="reward-line">'+rewardKinds.filter(([k])=>r[k]).map(([k])=>(r.least&&r.least[k]!==r[k]?t('upTo'):'')+rewardText(k,r[k])).join(' · ')+'</span>';
}

// ------------------------------------------------------ Before a challenge
let brief=null;
const inProgress=id=>{const run=state.tales?.[id];return Boolean(run&&run.i>0&&run.i<taleById(id).steps.length)};
function offerTale(id){
 const tale=taleById(id);
 if(!tale||!worldOpen(worldById(tale.world)))return false;
 // A story already under way continues without asking again.
 if(inProgress(id))return guideTale(id);
 brief={type:'tale',id,from:['dashboard','home'].includes(screen)?screen:'play'};
 show('brief');return true;
}
function briefPage(){
 const tale=brief.type==='tale'?taleById(brief.id):null,weekly=brief.id===sideJobs.length,job=tale?null:weekly?weeklyJob(state.rounds,tally().members.indexOf(state)):sideJobs[brief.id];
 let about;
 if(tale){
  const asks=tale.steps.filter(s=>s.kind==='ask').length,tasks=tale.steps.filter(s=>s.kind==='task').length;
  const parts=[asks&&dT('Questions: ','الأسئلة: ')+dashNum(asks),tasks&&dT('Puzzles: ','الألغاز: ')+dashNum(tasks)].filter(Boolean).join(' · ');
  about=tr(tale.value)+' · '+tr(worldById(tale.world).name)+(parts?'<br>'+parts:'')+(rewardFor(tale).done||!asks&&!tasks?'':'<br>'+dT('Right answers earn the full reward.','الإجابات الصحيحة تمنحك المكافأة كاملة.'));
 }else about=escapeText(tr(job.prompt))+(weekly?'<br>'+t('round')+' · '+dashNum(state.rounds+' / '+balance.rounds):'');
 // Hearts are not a prize here. A correct answer gives one back, a wrong one costs one.
 const hearts=tale?'':'<p class="brief-hearts">'+icon('heart')+'<span>'+dT('A wrong answer costs one heart. Solving it gives one back.','الإجابة الخاطئة تكلّفك قلبًا، وحلّ التحدي يعيد إليك قلبًا.')+'</span></p>';
 return panel(escapeText(tr(tale?tale.title:job.title)),'<p>'+about+'</p><h3>'+t('briefRewards')+'</h3>'+rewardChips(tale||job)+hearts+btn('briefGo',tale&&rewardFor(tale).done?'taleNext':'briefStart','gold','play')+btn('briefLeave','back','plain'),'briefLeave','brief');
}
function briefLeave(){
 const from=brief?.from;brief=null;
 if(from==='dashboard')dashShow(dashTab,false);else show(from||'play');
}
function guideAction(act){
 if(/^side\d+$/.test(act)&&screen!=='brief'){
  const id=+act.slice(4);rollover(state);
  if(id===sideJobs.length?state.weekly:state.done.includes(sideJobs[id]?.id))return true;
  tone(392);brief={type:'side',id,from:'missions'};show('brief');return true;
 }
 if(act==='briefLeave'){briefLeave();return true}
 if(act==='briefGo'&&brief){
  const b=brief;brief=null;
  if(b.type==='side')return jobAction('side'+b.id);
  if(b.from==='dashboard')dashTab='dashJourney';
  tone(494);screen=b.from;guideTale(b.id);return true;
 }
 if(act==='guide'||act==='settings'){tone(392);if(!['guide','settings'].includes(screen))guideFrom=screen;show(act);return true}
 if(act==='guideBack'){if(guideFrom==='dashboard')dashShow(dashTab,false);else show(guideFrom==='guide'?'play':guideFrom);return true}
 if(act==='setEn'||act==='setAr'){if(state.lang!==+(act==='setAr')){state.lang=1-state.lang;save()}show('settings');return true}
 if(act==='setVoice'){state.voice=state.voice===false;save();show('settings');return true}
 if(act==='setAir'){state.ambience=state.ambience===false;save();show('settings');return true}
 if(act==='setSubs'){state.subs=state.subs===false;save();show('settings');return true}
 if(act==='setSound'){state.sound=!state.sound;save();show('settings');tone();return true}
 if(act==='setTry'){voicePlay(line('c1-open','',STORY_TRY[0],STORY_TRY[1]),true);return true}
 return false;
}
const STORY_TRY=chapterTalks[0].open.text;
let guideFrom='play';

// -------------------------------------------------- What each reward is for
function guidePage(){
 const c=circleOf(),mine=dT('Yours','لك'),shared=dT('Shared with your Circle','مشتركة مع حلقتك');
 const next=worlds.find(w=>!worldOpen(w)),row=(symbol,name,amount,owner,text)=>'<li><span class="guide-ico">'+symbol+'</span><div><strong>'+name+' · '+dashNum(amount)+'</strong><small>'+owner+'</small><p>'+text+'</p></div></li>';
 return panel(t('guide'),'<ul class="guide-list">'+
  row(icon('heart'),dT('Hearts','القلوب'),state.health+' / 4',mine,dT('Hearts are your energy. A wrong answer in a neighbourhood challenge costs one. Solve a challenge, rest in the courtyard or share a snack to get them back.','القلوب هي طاقتك. تكلّفك الإجابة الخاطئة في تحديات الحيّ قلبًا. ولاستعادتها حُلّ تحديًا أو استرح في الساحة أو تناول وجبة خفيفة.'))+
  row(icon('team'),t('contribution'),state.contribution,mine,dT('Every mission adds to your contribution. It also counts toward this week’s theme. When your Circle finishes a community activity and an organiser confirms it, the sponsor’s funding is unlocked.','كل مهمة تزيد مساهمتك، وتُحتسب أيضًا ضمن موضوع هذا الأسبوع. وحين تُكمل حلقتك نشاطًا مجتمعيًا وتؤكده جهة منظمة، يُفتح تمويل الراعي.')+impactLive())+
  row(icon('gem'),dT('Diamonds','الألماس'),state.diamonds,mine,dT('Diamonds come from hard challenges and from finishing the week’s four pantry deliveries. They are a record of your best work. There is nothing to buy with them yet.','تأتي الألماسات من التحديات الصعبة ومن إتمام توصيلات المخزن الأربع كل أسبوع. وهي سجلّ لأفضل أعمالك، ولا يوجد ما يُشترى بها حتى الآن.'))+
  row(icon('star'),t('personal'),state.xp,mine,dT('You earn XP from every mission. Each 100 XP is a new level, and XP helps open new worlds.','تكسب الخبرة من كل مهمة. كل 100 نقطة خبرة تعني مستوى جديدًا، كما تساعد على فتح عوالم جديدة.')+(next?' '+dT('Next world: ','العالم التالي: ')+tr(next.name)+' · '+dashNum(Math.min(state.xp,next.unlock.points)+' / '+next.unlock.points):''))+
  row(icon('team'),t('circlePoints'),circleTotal(c),shared,dT('Missions also give points to your Circle. Enough points open a Harvest, and the Circle votes on a project to support. Your XP is never spent.','تمنح المهام حلقتك نقاطًا أيضًا. حين تكفي النقاط يُفتح الحصاد، وتصوّت الحلقة على مشروع تدعمه. ولا تُنفَق خبرتك أبدًا.')+' '+dT('Your part: ','مساهمتك: ')+dashNum(c.members[state.id]?.points||0))+
  '</ul>'+btn('guideBack','back','gold'),'guideBack','guide');
}
function settingsPage(){
 const on=value=>value?dT('On','مفعّل'):dT('Off','مغلق'),set=(act,label,value,off)=>'<button class="set-row" data-act="'+act+'" role="switch" aria-checked="'+value+'"'+(off?' disabled':'')+'><span>'+label+'</span><b>'+on(value)+'</b></button>';
 const test=line('c1-open','',...STORY_TRY),recorded=voiceRecorded(test,state.lang),can=voiceAvailable(test);
 return panel(t('settings'),'<h3>'+dT('Language','اللغة')+'</h3><div class="set-lang" dir="ltr">'+['English','العربية'].map((name,i)=>'<button data-act="'+(i?'setAr':'setEn')+'" lang="'+(i?'ar':'en')+'" aria-pressed="'+(state.lang===i)+'">'+name+'</button>').join('')+'</div>'+
  '<h3>'+dT('Sound and voices','الصوت والأصوات')+'</h3>'+set('setSound',t('audio'),Boolean(state.sound))+set('setAir',dT('Water and birds','الماء والطيور'),state.ambience!==false,!state.sound)+set('setVoice',dT('Character voices','أصوات الشخصيات'),state.voice!==false,!state.sound)+set('setSubs',t('sayWords'),state.subs!==false)+
  '<label class="set-volume"><span>'+dT('Volume','مستوى الصوت')+'</span><input type="range" id="volume" min="0" max="100" step="5" value="'+(state.volume??80)+'"></label>'+
  '<p class="set-note">'+(can?(recorded?'':dT('Voices come from this device, so they sound different on other devices.','تأتي الأصوات من هذا الجهاز، لذلك تختلف من جهاز إلى آخر.')):t('sayNoVoice'))+'</p>'+
  (can&&state.sound?btn('setTry','sayPlay','','play'):'')+btn('guideBack','back','gold'),'guideBack','settings');
}
if(typeof window!=='undefined')window.addEventListener('input',e=>{
 if(e.target?.id!=='volume')return;
 state.volume=Math.max(0,Math.min(100,+e.target.value||0));
 if(voice.audio)voice.audio.volume=voiceVolume();
 soundBalance();
 save();
});

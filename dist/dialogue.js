'use strict';
// Conversations inside the game world. A conversation is a list of lines and the choices
// that follow them. Every line has an id, a speaker and its text in both languages, so the
// language can change in the middle of a sentence without touching the story's progress.
// The stories in tales.js and the six chapters all speak through here.
Object.assign(STORY,{
 sayMore:bi('Continue','متابعة'),saySkip:bi('Skip to the end','تخطَّ إلى النهاية'),sayReplay:bi('Say it again','أعد القول'),
 sayPlay:bi('Play voice','شغّل الصوت'),sayPause:bi('Pause voice','أوقف الصوت مؤقتًا'),sayWords:bi('Subtitles','النص المكتوب'),
 sayLater:bi('Look around first','سأتجوّل أولًا'),sayNoVoice:bi('No voice for this language on this device. The words are always shown.','لا يوجد صوت لهذه اللغة على هذا الجهاز. النص ظاهر دائمًا.'),
 talkTo:bi('Talk to ','تحدّث مع '),lookHere:bi('Take a look','ألقِ نظرة')
});
const line=(id,who,en,ar,mood='')=>({id,who,text:bi(en,ar),mood});
const asLine=(id,who,text,mood='')=>({id,who,text,mood});

// The six chapters: how each scene opens, and one question the player may ask.
const chapterTalks=[
 {who:'zahra',open:line('c1-open','','Morning light spills across the square. By the blue door, Lalla Zahra is frowning at her broken step.','ينساب ضوء الصباح على الساحة. وعند الباب الأزرق تنظر لالة زهرة إلى عتبتها المكسورة بقلق.'),
  ask:bi('What happened to the step?','ماذا حدث للعتبة؟'),answer:line('c1-answer','zahra','Years of rain loosened the tiles. I kept saying “tomorrow”. Today my cane decided for me.','أرخت أمطار السنين البلاط، وكنت أقول دائمًا: «غدًا». أما اليوم فقد قرّرت عصاي عني.','sad')},
 {who:'zahra',open:line('c2-open','','Evening settles over the canal. The windows glow one by one, but the path below them stays dark.','يحلّ المساء على القناة. تضيء النوافذ واحدة بعد أخرى، ويبقى الدرب تحتها مظلمًا.'),
  ask:bi('Why did the lamps go out?','لماذا انطفأت الفوانيس؟'),answer:line('c2-answer','zahra','It must be the switches. Touch one, and its neighbours change too. Streets are like that, and so are people.','لا بد أنها المفاتيح. تلمس واحدًا فيتغيّر جيرانه معه. هكذا هي الدروب، وهكذا هم الناس.','happy')},
 {who:'omar',open:line('c3-open','','The upper streets smell of warm bread. Si Omar is counting homes on his fingers, and losing count.','تفوح من الدروب العليا رائحة الخبز الساخن. يعدّ السي عمر البيوت على أصابعه، ثم ينسى العدد.'),
  ask:bi('Who is the bread for?','لمن هذا الخبز؟'),answer:line('c3-answer','omar','For three homes that will not ask. So we do not wait for them to ask.','لثلاثة بيوت لن تطلب شيئًا. لذلك لا ننتظر حتى تطلب.')},
 {who:'amina',open:line('c4-open','','Water whispers along the canal. Amina kneels beside a row of empty pots.','يهمس الماء على طول القناة. وتجثو أمينة بجانب صفّ من الأصص الفارغة.'),
  ask:bi('Why plant trees here?','لماذا نزرع الأشجار هنا؟'),answer:line('c4-answer','amina','Someone will walk this path in ten years and look for shade. I would like us to be ready for them.','سيمرّ أحدهم من هنا بعد عشر سنوات باحثًا عن الظل. أودّ أن نكون قد أعددناه له.','happy')},
 {who:'naima',open:line('c5-open','','The market is loud today. Orders cover Naima’s stall, and not one of them has a label.','السوق صاخب اليوم. تغطي الطلبات بسطة نعيمة، وليس على أي منها بطاقة.'),
  ask:bi('How did the labels get lost?','كيف ضاعت البطاقات؟'),answer:line('c5-answer','naima','One open window and one strong wind! Luckily, Youssef keeps a copy of the prices. He never trusts the wind.','نافذة مفتوحة وريح قوية! من حسن الحظ أن يوسف يحتفظ بنسخة من الأسعار، فهو لا يثق بالريح أبدًا.','surprised')},
 {who:'hiba',open:line('c6-open','','Steam clouds the windows of the community centre. Hiba has three meals ready and only one pair of hands.','يغطي البخار نوافذ مركز الحيّ. أعدّت هبة ثلاث وجبات، وليس لها إلا يدان.'),
  ask:bi('Who is waiting for a meal?','من ينتظر الوجبات؟'),answer:line('c6-answer','hiba','Neighbours who would rather go hungry than trouble anyone. So we knock, and we smile, and we say we cooked too much.','جيران يفضّلون الجوع على أن يتعبوا أحدًا. لذلك نطرق الباب ونبتسم ونقول إننا طبخنا أكثر من حاجتنا.')}
];
// A little more from each neighbour, for players who stop to talk.
const smallTalks=[
 line('chat-omar','omar','I walk to the gate and back every morning. It takes ten minutes, or an hour if I meet people. I usually meet people.','أمشي كل صباح إلى الباب وأعود. يستغرق ذلك عشر دقائق، أو ساعة إن قابلت الناس. وأنا أقابل الناس عادة.','happy'),
 line('chat-naima','naima','A child paid me with a button today. I gave him an orange and kept the button. It was a fair price.','دفع لي طفل اليوم زرًّا. أعطيته برتقالة واحتفظت بالزر. كان سعرًا عادلًا.','happy'),
 line('chat-ilyas','ilyas','My kite got as high as the arch! Then it got as low as the canal. We are both still drying.','وصلت طائرتي إلى علو القوس! ثم وصلت إلى القناة. ما زلنا نجفّ نحن الاثنين.','surprised'),
 line('chat-amina','amina','I talk to the seedlings. They are good listeners, and they never interrupt.','أتحدث مع الشتلات. إنها تحسن الاستماع، ولا تقاطعني أبدًا.','happy'),
 line('chat-youssef','youssef','Every tile has one small mistake. I leave it there. It reminds me that hands made it.','في كل بلاطة خطأ صغير، وأنا أتركه. يذكّرني بأن يدين صنعتاها.'),
 line('chat-hiba','hiba','Some people come to the centre for a meal. Some come for the talking. We make enough of both.','يأتي بعض الناس إلى المركز من أجل الطعام، ويأتي بعضهم من أجل الحديث. نُعدّ ما يكفي من الاثنين.')
];
const residentIds=['omar','naima','ilyas','amina','youssef','hiba'];
const bookGreetings=[
 line('book-rawiya','rawiya','You came! I am keeping Lalla Zahra’s book. Its pages stay blank until someone turns kindness into action.','لقد جئت! أنا أحفظ كتاب لالة زهرة. تبقى صفحاته فارغة حتى يحوّل أحدهم اللطف إلى فعل.','happy'),
 line('book-salim','salim','Mind the ribbons! Every one of them is a promise to somebody. Rawiya says they belong in the book.','انتبه للأشرطة! كل واحد منها وعد لشخص ما. وتقول راوية إن مكانها في الكتاب.')
];
// How a story line is felt. Lines that are not listed are simply spoken.
const taleMoods={
 'jar-harira-1':'happy','jar-harira-2':'sad','jar-harira-5':'happy','jar-hammer-2':'sad','jar-hammer-4':'surprised','jar-letters-1':'surprised','jar-letters-4':'happy',
 'ilm-page-1':'surprised','ilm-page-3':'happy','ilm-timeline-0':'surprised','ard-channel-0':'sad','ard-channel-3':'happy','ard-well-2':'happy','ard-pipes-0':'sad','ard-pipes-2':'happy'
};
const taleLine=(tale,i)=>{const id=tale.id+'-'+i,step=tale.steps[i];return asLine(id,step.who,step.text,taleMoods[id]||'')};

// Every spoken line in the game, for recording.
function allLines(){
 const lines=[asLine('c1-offer','zahra',STORY.request),asLine('c1-find','',STORY.crate),asLine('c1-thanks','zahra',STORY.thanks),asLine('c2-offer','zahra',STORY.favour),asLine('c2-find','',STORY.keyFound),asLine('c2-thanks','',STORY.lightStory)];
 for(const c of chapterTalks)lines.push(c.open,c.answer);
 errandsText.forEach((text,i)=>lines.push(asLine('c'+(i+3)+'-offer',chapterTalks[i+2].who,text[0]),asLine('c'+(i+3)+'-find','',text[4])));
 greetings.forEach((text,i)=>lines.push(asLine('errand-'+residentIds[i],residentIds[i],text),asLine('errand-'+residentIds[i]+'-done',residentIds[i],STORY.dailyEnd),smallTalks[i]));
 lines.push(...bookGreetings);
 bookChapters.forEach((c,i)=>lines.push(asLine('page'+(i+1)+'-open','',c.narration),asLine('page'+(i+1)+'-say',c.npc===18?'rawiya':'salim',c.say)));
 for(const tale of tales)tale.steps.forEach((step,i)=>{if(step.kind==='say')lines.push(taleLine(tale,i))});
 return lines;
}

// ---------------------------------------------------- Building a conversation
const choice=(act,label,style='',symbol='')=>({act,label,style,symbol});
let bookWho=0;
function conversation(on=screen){
 if(on==='dialog'){
  const n=Math.floor(state.stage/4),c=chapterTalks[n],old=n>=2?errandsText[n-2]:null,id='c'+(n+1);
  if(state.stage%4===1)return {lines:[asLine(id+'-find','',old?old[4]:n?STORY.keyFound:STORY.crate)],
   choices:[choice('confirm',STORY[old?['packBread','takeSeeds','takeList','takeNotes'][n-2]:n?'getKey':'take'],'gold','bag')]};
  return {lines:[c.open,asLine(id+'-offer',c.who,old?old[0]:n?STORY.favour:STORY.request)],ask:c.ask,answer:c.answer,reward:activeJob(),
   choices:[choice('confirm',STORY[old?'agree':n?'yesLight':'accept'],'gold','play'),choice('play',STORY.sayLater)]};
 }
 if(on==='reward'){
  const night=state.stage>=4;
  return {lines:[night?asLine('c2-thanks','',STORY.lightStory):asLine('c1-thanks','zahra',STORY.thanks,'happy')],title:t(night?'restored':'reward'),extra:receipt(),choices:[choice('confirm',STORY.next,'gold')]};
 }
 if(on==='talk'){
  const who=residentIds[talking],done=state.daily[talking]===today();
  return {lines:[asLine('errand-'+who+(done?'-done':''),who,done?STORY.dailyEnd:greetings[talking],done?'happy':'')],ask:bi('How is your day?','كيف يومك؟'),answer:smallTalks[talking],
   reward:done?null:{difficulty:'errand'},choices:done?[choice('play',STORY.back,'gold')]:[choice('dailyAccept',STORY.agree,'gold','missions'),choice('play',STORY.sayLater)]};
 }
 if(on==='bookTalk'){
  if(!state.book||state.book.finished)return {lines:[bookGreetings[bookWho]],choices:[choice(state.book?'bookOpen':'bookStart',STORY[state.book?'bookReview':'bookStart'],'gold','book'),choice('play',STORY.sayLater)]};
  const i=bookCurrentIndex(),c=bookChapters[i],open=bookPageOpen(i)&&!bookPages().includes(c.job.id);
  if(!open)return {lines:[bookGreetings[bookWho]],choices:[choice('bookOpen',STORY.bookOpen,'gold','book'),choice('play',STORY.sayLater)]};
  return {lines:[asLine('page'+(i+1)+'-open','',c.narration),asLine('page'+(i+1)+'-say',c.npc===18?'rawiya':'salim',c.say)],reward:c.job,
   choices:[choice('bookJob'+i,STORY.bookBeginChapter,'gold','play'),choice('bookOpen',STORY.bookOpen,'','book'),choice('play',STORY.sayLater)]};
 }
 if(on==='tale'&&taleStep()?.kind==='say'){
  const tale=activeTale();
  return {lines:[taleLine(tale,taleRun().i)],tale,choices:[choice('taleNext',STORY.taleNext,'gold','play')]};
 }
 return null;
}

// ------------------------------------------------------------------- The box
// i: the line on screen. shown: how many characters have appeared. asked: the question was used.
const speech={key:'',i:0,shown:0,asked:false,at:0,token:0,began:0,now:null,lines:[]};
const speaking=()=>Boolean(speech.now);
const speechLine=()=>speech.lines[speech.i]||null;
const speechDone=()=>speech.shown>=tr(speechLine().text).length;
const calm=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const speakerName=l=>l.who?tr(taleCast[l.who].name):'';
function dialoguePage(talk,changed){
 const key=screen+':'+talk.lines.map(l=>l.id).join();
 if(changed||key!==speech.key){Object.assign(speech,{key,i:0,asked:false});changed=true}
 speech.now=talk;speech.lines=speech.asked?[...talk.lines,talk.answer]:talk.lines;
 const l=speechLine(),again=!changed&&voice.line?.id===l.id&&voice.lang===state.lang;
 if(!again){speech.shown=calm()?1e9:0;speech.began=Date.now();voicePlay(l)}
 const far=talk.tale&&talk.tale.world!=='jar'||!world;
 return (far?'<div class="speech-scene '+(talk.tale?.world||'jar')+'" aria-hidden="true">'+(l.who?'<div class="speech-figure '+(l.mood||'calm')+'">'+portrait(taleCast[l.who].face)+'</div>':'')+'</div>':'')+
  '<section class="speech'+(l.who?'':' narrator')+'" data-act="sayNext" aria-label="'+(escapeText(speakerName(l))||dT('Story','الحكاية'))+'">'+
  (l.who?'<div class="speech-face">'+portrait(taleCast[l.who].face)+'</div>':'')+
  '<div class="speech-body"><div class="speech-top"><strong>'+(l.who?escapeText(speakerName(l)):talk.title?escapeText(talk.title):icon('book'))+'</strong>'+(talk.tale?'<small>'+tr(talk.tale.title)+'</small>':'')+'<div class="speech-tools" id="speechTools">'+speechToolbar()+'</div></div>'+
  '<p class="speech-text'+(speechHides()?' off':'')+'"><span class="sr">'+escapeText(tr(l.text))+'</span><span aria-hidden="true" id="speechText">'+speechHtml()+'</span></p>'+
  (talk.extra||'')+'<div class="speech-foot" id="speechFoot">'+speechFoot()+'</div></div></section>';
}
// The whole line is laid out from the start, so the box never jumps while words appear.
function speechHtml(){
 const text=tr(speechLine().text),n=Math.min(text.length,speech.shown);
 return escapeText(text.slice(0,n))+'<span class="unsaid">'+escapeText(text.slice(n))+'</span>';
}
// Words are only hidden while a voice is really speaking them.
const speechHides=()=>state.subs===false&&['playing','paused'].includes(voice.status);
function speechToolbar(){
 const b=(act,label,symbol,on)=>'<button class="speech-tool" data-act="'+act+'" title="'+t(label)+'" aria-label="'+t(label)+'"'+(on===undefined?'':' aria-pressed="'+on+'"')+'>'+(icons[symbol]?icon(symbol):'<b aria-hidden="true">'+symbol+'</b>')+'</button>';
 const l=speechLine(),can=l&&state.sound&&voiceAvailable(l),more=speech.i<speech.lines.length-1||taleStep()?.kind==='say'&&activeTale().steps[taleRun().i+1]?.kind==='say';
 return (can?b('sayVoice',voice.status==='playing'?'sayPause':'sayPlay',voice.status==='playing'?'paused':'play')+b('sayReplay','sayReplay','↻')+b('saySubs','sayWords','Aa',state.subs!==false):'')+
  b('language','language',state.lang?'EN':'ع')+(more?b('saySkip','saySkip','»'):'')+(speech.now.tale?b('taleLeave','taleAside','close'):'');
}
function speechFoot(){
 const last=speech.i===speech.lines.length-1;
 if(!speechDone())return '<span class="speech-wait" aria-hidden="true"></span>';
 if(!last)return '<button class="speech-more" data-act="sayNext">'+t('sayMore')+'<i aria-hidden="true"></i></button>';
 const talk=speech.now,single=talk.tale&&talk.choices.length===1;
 if(single)return '<button class="speech-more" data-act="'+talk.choices[0].act+'">'+tr(talk.choices[0].label)+'<i aria-hidden="true"></i></button>';
 return (talk.reward?rewardChips(talk.reward):'')+'<div class="speech-choices">'+talk.choices.map(c=>labelButton(c.act,tr(c.label),c.style,c.symbol)).join('')+
  (talk.ask&&!speech.asked?labelButton('sayAsk',tr(talk.ask)):'')+'</div>';
}
function speechTools(){
 const bar=$('speechTools');
 if(!speech.now||!bar?.isConnected)return;
 bar.innerHTML=speechToolbar();
 bar.closest('.speech')?.querySelector('.speech-text')?.classList.toggle('off',speechHides());
}
// Arabic letters join, so Arabic appears a word at a time and is never cut inside one.
function speechStep(text,n){
 if(n>=text.length)return text.length;
 if(!state.lang)return n;
 const next=text.indexOf(' ',n);
 return next<0?text.length:next;
}
function speechRun(){
 const token=++speech.token;
 let last=Date.now(),exact=speech.shown;
 const tick=()=>{
  if(token!==speech.token||!speech.now)return;
  const now=Date.now(),text=tr(speechLine().text);
  // With a voice the words follow it. On its own, text runs at a comfortable reading pace.
  if(voice.status!=='paused'){
   if(voice.progress!==null)exact=Math.max(exact+(now-last)*.004,voice.progress*text.length+6);
   else exact+=(now-last)*(voice.status==='playing'?.016:.045);
  }
  last=now;
  const shown=speechStep(text,Math.floor(exact));
  if(shown!==speech.shown){speech.shown=shown;const node=$('speechText');if(node)node.innerHTML=speechHtml()}
  if(speechDone()){speechReady();return}
  setTimeout(tick,33);
 };
 if(speech.now&&!speechDone())setTimeout(tick,33);
}
function speechReady(){
 const foot=$('speechFoot');
 if(foot)foot.innerHTML=speechFoot();
 ui.querySelector('.speech .gold,.speech-more')?.focus({preventScroll:true});
}
function speechEnd(){
 speech.now=null;speech.key='';speech.token++;game.dataset.talking='';voiceStop();voice.line=null;
}
function speechFinish(){speech.shown=tr(speechLine().text).length;speech.token++;const node=$('speechText');if(node)node.innerHTML=speechHtml();speechReady()}

function dialogueAction(act){
 if(!speech.now||!act.startsWith('say'))return false;
 const last=speech.i===speech.lines.length-1;
 if(act==='sayNext'){
  if(!speechDone())speechFinish();
  else if(!last){speech.i++;show(screen)}
  else if(speech.now.choices.length===1)action(speech.now.choices[0].act);
  return true;
 }
 if(act==='sayAsk'){if(!speech.now.ask)return true;speech.asked=true;speech.i=speech.lines.length;show(screen);return true}
 if(act==='sayVoice'){voiceToggle();return true}
 if(act==='sayReplay'){voicePlay(speechLine(),true);return true}
 if(act==='saySubs'){state.subs=state.subs===false;save();speechTools();return true}
 if(act==='saySkip'){
  if(speech.now.tale){
   const run=taleRun(),steps=activeTale().steps;
   while(steps[run.i+1]?.kind==='say')run.i++;
   if(run.i===steps.length-1){save();show('tale')}else taleForward();
  }else{speech.i=speech.lines.length-1;speech.shown=1e9;show(screen);if(speech.now)speechFinish()}
  return true;
 }
 return false;
}
function dialogueKey(e){
 if(!speech.now)return false;
 const onButton=e.target?.tagName==='BUTTON';
 if([' ','Enter'].includes(e.key)||e.code==='Space'){
  // A focused button already answers to these keys.
  if(onButton)return true;
  e.preventDefault?.();dialogueAction('sayNext');return true;
 }
 if(e.code==='KeyE'||e.key?.toLowerCase()==='e'){
  if(!speechDone())speechFinish();
  else if(speech.i<speech.lines.length-1)dialogueAction('sayNext');
  else action(speech.now.choices[0].act);
  return true;
 }
 if(/^(Digit|Numpad)[1-4]$/.test(e.code)&&speechDone()){ui.querySelectorAll('.speech-choices .btn')[+e.code.at(-1)-1]?.click();return true}
 return false;
}

// -------------------------------------------------------- People in the scene
// Everyone has a home on the map. When a story brings someone elsewhere, they are drawn
// as a guest beside the traveller, so nobody ever speaks from off screen.
const castHomes={zahra:[489,565],rawiya:[611,692],salim:[995,497]};
residentIds.forEach((id,i)=>{castHomes[id]=[neighbours[i][0],neighbours[i][1]-rise]});
const castHeight=who=>({zahra:107,rawiya:91,salim:119})[who]||neighbours[residentIds.indexOf(who)][3];
const sameRoom=(a,b)=>(a[1]<gateY)===(b[1]<gateY);
let guestKey='',guestNow=null;
function storyGuest(p){
 const tale=activeTale(),run=taleRun();
 if(!tale||tale.world!=='jar'||!run||!['play','tale'].includes(screen)&&!speech.now)return null;
 const steps=tale.steps,step=steps[run.i];
 const who=step?.kind==='say'?step.who:step?.kind==='go'&&steps[run.i+1]?.kind==='say'?steps[run.i+1].who:'';
 if(!who)return null;
 const key=tale.id+run.i;
 if(key===guestKey)return guestNow;
 let k=run.i;while(k>=0&&!['go','collect'].includes(steps[k].kind))k--;
 const spot=k>=0&&steps[k].kind==='go'?talePlaces[steps[k].place][1]:[...p],home=castHomes[who];
 guestKey=key;guestNow=null;
 if(sameRoom(home,spot)&&(distance(home,spot)<190||castHomes[who]===castHomes.zahra||who==='rawiya'||who==='salim'))return null;
 // Stand on paving, clear of the traveller and of the people who live here.
 const free=[[74,4],[-74,4],[62,-26],[-62,-26],[62,30],[-62,30]].map(([a,b])=>[spot[0]+a,spot[1]+b]).find(q=>safe(q,viewStage()))||[spot[0]+70,spot[1]];
 return guestNow=[free[0],free[1],taleCast[who].face,castHeight(who)];
}
function speakerSpot(p){
 const l=speechLine();
 if(!speech.now||!l?.who)return null;
 const guest=storyGuest(p);
 if(guest&&guest[2]===taleCast[l.who].face)return [guest[0],guest[1]];
 const home=castHomes[l.who];
 return sameRoom(home,p)?home:null;
}
// The camera frames both people, or only the speaker when they are far apart.
function dialogueFocus(p){
 const spot=speakerSpot(p);
 if(!spot)return p;
 return distance(spot,p)>430?spot:[(spot[0]+p[0])/2,(spot[1]+p[1])/2];
}
// How much of the screen the box covers, so the camera can keep people above it.
const speechShare=()=>{const box=ui.querySelector('.speech');return box&&ui.clientHeight?Math.min(.7,(box.offsetHeight+16)/ui.clientHeight):0};
const still={lift:0,tall:1,tilt:0};
// One small movement for each feeling. n is the picture number on the character sheets.
function actorPose(n,time){
 const l=speechLine();
 if(!speech.now||!l||calm())return still;
 if(n<8)return l.who?{lift:0,tall:1,tilt:Math.sin(time*.0016)*.012}:still;
 if(!l.who||taleCast[l.who].face!==n)return still;
 const age=Date.now()-speech.began,busy=!speechDone()||voice.status==='playing';
 if(l.mood==='surprised'&&age<420)return {lift:Math.sin(age/420*Math.PI)*13,tall:1.03,tilt:0};
 if(l.mood==='happy'&&age<1500)return {lift:Math.abs(Math.sin(age/250))*6,tall:1,tilt:Math.sin(age/250)*.025};
 const talk=busy?Math.sin(time*.013)*.011+Math.sin(time*.029)*.006:0;
 return l.mood==='sad'?{lift:0,tall:.975+talk*.5,tilt:.035}:{lift:0,tall:1+talk,tilt:busy?Math.sin(time*.004)*.012:0};
}
const moodMarks={happy:'♥',surprised:'!',sad:'…'};
function paintMood(ctx,p,time){
 const l=speechLine(),spot=l?.mood&&speakerSpot(p);
 if(!spot)return;
 const age=Math.min(1,(Date.now()-speech.began)/220),y=spot[1]-castHeight(l.who)-20+(calm()?0:Math.sin(time*.004)*2);
 ctx.save();ctx.translate(spot[0]+20,y);ctx.scale(age,age);
 ctx.fillStyle='#fff3d8';ctx.strokeStyle='#8a4829';ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle=l.mood==='sad'?'#3a4c78':'#a62f4c';ctx.font='bold 17px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(moodMarks[l.mood],0,1);
 ctx.restore();
}

// --------------------------------------------------------- Interaction prompt
// Shows who can be spoken to from here. E, a tap or a click starts it.
let prompting='';
function nearbyPrompt(p){
 if(world.ready()){
  let who='';
  if(taleWalking()){const run=taleRun(),next=activeTale().steps[run.i+1];if(taleStep().kind==='go'&&next?.kind==='say')who=next.who}
  else if(!reading()&&!state.run&&side<0&&state.stage%4===0&&state.stage<endStage)who=chapterTalks[state.stage/4].who;
  else if(state.run?.carry)who=residentIds[state.run.who];
  return {act:'travel',text:who?t('talkTo')+tr(taleCast[who].name):t('lookHere')};
 }
 if(!taleWalking()&&(state.stage>=4||state.book)){
  const npc=storyNpcs.find(x=>distance(p,x.stop)<70);
  if(npc)return {act:'meet:book:'+npc.index,text:t('talkTo')+tr(taleCast[npc.index?'salim':'rawiya'].name)};
 }
 if(state.stage>=8){
  const i=neighbours.findIndex((_,k)=>distance(p,approach[residentSpots[k]])<70&&state.stage>=(k===3?12:k===5?20:8));
  if(i>=0)return {act:'meet:home:'+i,text:t('talkTo')+tr(taleCast[residentIds[i]].name)};
 }
 return null;
}
function promptTrack(p){
 const found=nearbyPrompt(p),node=$('prompt'),text=found?found.act+'|'+found.text:'';
 if(text===prompting||!node)return;
 prompting=text;node.hidden=!found;
 if(found){node.dataset.act=found.act;node.innerHTML='<kbd>E</kbd><span>'+escapeText(found.text)+'</span>'}
}
function meetBook(index){
 bookWho=index;
 if(reading()){
  const next=bookJobs.findIndex((job,i)=>i%2===index&&bookPageOpen(i)&&!bookPages().includes(job.id));
  if(next>=0){state.book.step=next;syncBookTarget()}
 }
 bookFlash=null;show('bookTalk');
}
function meetAction(act){
 const [name,kind,i]=act.split(':');
 if(name!=='meet'||screen!=='play')return false;
 tone(494);
 if(kind==='book')meetBook(+i);
 else{talking=+i;show('talk')}
 return true;
}

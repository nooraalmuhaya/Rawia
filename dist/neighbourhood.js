'use strict';
Object.assign(STORY,{
 agree:bi('I’ll help','سأساعدك'),myShare:bi('My deliveries','توصيلاتي'),startPrompt:bi('Talk to Lalla Zahra','تحدّث مع لالة زهرة'),
 packBread:bi('Pack the bread','احمل الخبز'),takeSeeds:bi('Collect seeds','اجمع البذور'),takeList:bi('Take the price list','خذ قائمة الأسعار'),takeNotes:bi('Take the requests','خذ الطلبات'),
 matchHint:bi('Choose a label, then its partner in the other column.','اختر بطاقة ثم ما يناسبها في العمود الآخر.'),
 weekChanged:bi('A new week has begun. Open Circle for fresh deliveries.','بدأ أسبوع جديد. افتح الحلقة للاطلاع على التوصيلات الجديدة.'),
 gardenLabel:bi('Seedling','شتلة'),mode:bi('Choose your journey','اختر رحلتك'),solo:bi('Solo','فردي'),circleMode:bi('Circle','حلقة'),
 create:bi('Create Circle','إنشاء حلقة'),join:bi('Join Circle','الانضمام إلى حلقة'),local:bi('Local play on this browser. Up to five players can take turns using their own profiles.','لعب محلي على هذا المتصفح. يتناوب حتى خمسة لاعبين بملفات مستقلة.'),
 code:bi('Circle name','اسم الحلقة'),nickname:bi('Player name','اسم اللاعب'),needName:bi('Enter both names.','أدخل الاسمين.'),taken:bi('This Circle exists. Choose Join.','هذه الحلقة موجودة. اختر الانضمام.'),
 unknown:bi('No Circle with this name on this browser.','لا توجد حلقة بهذا الاسم في هذا المتصفح.'),duplicate:bi('Choose another player name.','اختر اسم لاعب آخر.'),fullCircle:bi('All five spots are taken.','اكتمل عدد اللاعبين الخمسة.'),
 switchUser:bi('Switch player','تبديل اللاعب'),contribution:bi('My contribution this week','مساهمتي هذا الأسبوع'),gems:bi('Rare diamonds','الألماس النادر'),
 personal:bi('Personal XP','الخبرة الشخصية'),contributed:bi('My contribution','مساهمتي'),weeklyGoal:bi('Weekly Circle goal','هدف الحلقة الأسبوعي'),
 weekNote:bi('Resets Monday at 00:00 UTC','يتجدد يوم الاثنين عند منتصف الليل بالتوقيت العالمي'),
 extras:bi('Side challenges','التحديات الجانبية'),main:bi('Main missions','المهمات الرئيسية'),more:bi('Neighbourhood missions','مهمات الحيّ'),
 hintBtn:bi('Hint','تلميح'),check:bi('Check','تحقق'),undo:bi('Reset','إعادة'),again:bi('Try another arrangement.','جرّب ترتيبًا آخر.'),hide:bi('Hide and repeat','أخفِ وكرّر'),doneJob:bi('Job complete','اكتملت المهمة'),
 goalDone:bi('Weekly goal reached','تحقّق الهدف الأسبوعي'),finishedJar:bi('Al-Jar is thriving. Open Missions to find side challenges.','ازدهر الحيّ. افتح المهمات لاستكشاف التحديات الجانبية.'),
 sideBack:bi('Return to the story','العودة للقصة'),weekly:bi('Weekly Circle mission','مهمة الحلقة الأسبوعية'),goHere:bi('Walk to the marked spot','اذهب إلى العلامة'),
 resumeJourney:bi('Resume Journey','متابعة الرحلة'),start:bi('Begin Journey','ابدأ الرحلة'),saveHero:bi('Save','حفظ'),circlePoints:bi('Circle points','نقاط الحلقة'),nextHarvest:bi('Next Harvest','الحصاد التالي'),earned:bi('Rewards','المكافآت'),newGoal:bi('Next objective','الهدف التالي'),round:bi('Pantry deliveries','توصيلات المخزن'),
 reward:bi('Step restored','أُصلحت العتبة'),restored:bi('Lanterns lit','أُضيئت الفوانيس'),
 noJobs:bi('No completed jobs yet.','لم تنجز أي مهمة بعد.'),weeklyDone:bi('The pantry is stocked for this week.','المخزن ممتلئ لهذا الأسبوع.'),
 fresh:bi('New Journey','رحلة جديدة'),claim:bi('Collect','استلام'),continueJob:bi('Continue','متابعة'),
});
const errandsText=[
 [bi('Three homes need bread tonight. Will you collect the loaves and pack the right shares?','تحتاج ثلاثة بيوت إلى الخبز الليلة. هل تجمع الأرغفة وتوزع الحصص؟'),
 bi('Pick up bread at the market','خذ الخبز من السوق'),bi('Pack the loaves on the mosaic','وزّع الأرغفة عند الزليج'),bi('Deliver the parcels to the blue door','أوصل الطرود إلى الباب الأزرق'),bi('Nine loaves','تسعة أرغفة'),bi('Three labelled parcels','ثلاثة طرود معنونة'),bi('All three households have fresh bread.','وصل الخبز الطازج إلى البيوت الثلاثة.')],
 [bi('The canal garden has bare pots. Bring seeds from the orange tree and plant them by the water.','أصص الحديقة فارغة. أحضر البذور من شجرة البرتقال وازرعها قرب القناة.'),
 bi('Collect seeds at the eastern tree','اجمع البذور عند الشجرة الشرقية'),bi('Plant in the community garden','ازرع في حديقة الحيّ'),bi('Report back to Amina','عد إلى أمينة'),bi('Orange seeds','بذور برتقال'),bi('Empty seed pouch','كيس بذور فارغ'),bi('Two new trees shade the canal path.','شجرتان جديدتان تظللان درب القناة.')],
 [bi('The market orders have lost their tags. Collect the price list from Youssef and match the orders.','ضاعت بطاقات طلبات السوق. أحضر قائمة الأسعار من يوسف وطابق الطلبات.'),
 bi('Meet Youssef by the arch','قابل يوسف قرب القوس'),bi('Match orders at the market','طابق طلبات السوق'),bi('Give Naima the receipts','سلّم الإيصالات لنعيمة'),bi('Fruit price list','قائمة الأسعار'),bi('Three receipts','ثلاثة إيصالات'),bi('The stall is ready for its customers.','الدكان جاهز لاستقبال الزبائن.')],
 [bi('The community kitchen has three meals and one courier. Get the requests from Ilyas and organise delivery.','أعد مطبخ الحي ثلاث وجبات ولدينا موصّل واحد. اجمع الطلبات عند القوس ونظّم التوصيل.'),
 bi('Get the requests from Ilyas','خذ الطلبات من إلياس'),bi('Plan deliveries on the mosaic','خطّط للتوصيل عند الزليج'),bi('Return to the community centre','عد إلى مركز الحيّ'),bi('Three meal requests','ثلاثة طلبات'),bi('Courier instructions','تعليمات الموصّل'),bi('Everyone has a meal and the courier is on the way.','حُجزت وجبة للجميع وانطلق الموصّل.')]
];
// Western digits in both languages, so every number on a screen looks the same.
const westernDigits=text=>String(text).replace(/[٠-٩]/g,c=>String.fromCharCode(c.charCodeAt(0)-1584));
const tr=a=>westernDigits(a[state.lang]);
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const labelButton=(act,text,style='',symbol='')=>'<button class="btn '+style+'" data-act="'+act+'">'+(symbol?icon(symbol):'')+'<span>'+escapeText(text)+'</span></button>';
let draft=null,side=-1,payout=null,challenge=null,values=[],chosen=-1,hidden=false,clue=false;
function setSide(value){side=value;if(state)state.side=value}
function restoreSide(){
 let value=Number.isInteger(state?.side)?state.side:-1;
 if(value<-1||value>sideJobs.length)value=-1;
 if(value===sideJobs.length?state.weekly:value>=0&&state.done.includes(sideJobs[value].id))value=-1;
 side=value;if(state)state.side=value;
}
const viewStage=()=>taleWalking()?taleStage:reading()?bookStage:state.run?dailyStage:side<0?state.stage:endStage+1+side;
const activeJob=()=>side===sideJobs.length?weeklyJob(state.rounds,tally().members.indexOf(state)):side>=0?sideJobs[side]:mainJobs[Math.floor(state.stage/4)];
const storyText=()=>errandsText[Math.floor(state.stage/4)-2];
function objective(){
  if(taleWalking())return taleObjective();
  if(reading())return bookObjective();
  if(state.run)return dailyObjective();
  if(side>=0)return tr(activeJob().title);
  if(state.stage===endStage)return t('finishedJar');
  if(state.stage<8)return t(goals[state.stage]);
  return state.stage%4===0?tr(residentNames[residentMission[Math.floor(state.stage/4)-2]]):tr(storyText()[state.stage%4]);
}
const currency=()=>'<button type="button" class="score" data-act="guide" title="'+t('guide')+'">'+lifeBar()+'<span class="coin" title="'+t('contribution')+'" aria-label="'+t('contribution')+'">'+icon('team')+'</span>'+state.contribution+'<span class="gem" title="'+t('gems')+'" aria-label="'+t('gems')+'">'+icon('gem')+'</span>'+state.diamonds+'</button>';
const tally=()=>group(state,journey.profiles);
function summary(){
  const g=circleProgress(circleOf());
  return '<p>'+t('personal')+' · '+state.xp+'</p><strong>'+t('nextHarvest')+' · '+g.into+' / '+g.goal+'</strong><progress max="'+g.goal+'" value="'+g.into+'" aria-label="'+t('nextHarvest')+'"></progress>';
}
function receipt(){
  return payout?'<div class="receipt">'+[[payout.contribution,'circlePoints'],[payout.xp,'personal'],[payout.diamonds,'gems']].filter(([v])=>v).map(([v,k])=>'<span>+'+v+' '+t(k)+'</span>').join('')+'</div>'+impactCreditLine():'';
}
const groupName=p=>p.online?circleOf(p).name||t('circleMode'):p.club||t('solo');
const profileName=p=>playerName(p)+' · '+groupName(p);
function setupPage(page){
  if(page==='profiles')return panel(t('switchUser'),'<div class="who-list">'+journey.profiles.map((p,i)=>'<button class="book-row'+(i===journey.active?' on':'')+'" data-act="user'+i+'">'+dashAvatar((p.hero?1:0)*4,'sm')+'<span class="row-text"><strong>'+escapeText(playerName(p))+'</strong><small>'+escapeText(groupName(p))+' · '+dT('Level ','المستوى ')+dashLevel(p)+'</small></span></button>').join('')+'</div>','home');
  if(page==='mode')return panel(t('mode'),btn('solo','solo','gold','play')+btn('circleMode','circleMode','','team'),'home');
  if(page==='circleMode')return panel(t('circleMode'),onlineChoices()+'<p>'+t('local')+'</p>'+btn('create','create',onlineReady()?'':'gold','team')+btn('join','join','','team'),'mode');
  return panel(t(page),'<p>'+t('local')+'</p>'+['code','nickname'].map(id=>'<label class="entry">'+t(id)+'<input id="'+id+'" maxlength="22" dir="auto" autocomplete="off"></label>').join('')+'<p role="alert" id="problem"></p>'+btn('register',page,'gold','team'),'circleMode');
}
function setupAction(act){
  if(act==='solo'){draft={club:'',name:'',hero:0};show('choose');return true}
  if(act==='register'){
    const club=cleanName($('code').value).toUpperCase(),name=cleanName($('nickname').value);
    const message=canJoin(journey.profiles,club,name,screen==='create');
    if(message){$('problem').textContent=t(message);return true}
    draft={club,name,hero:0,create:screen==='create'};show('choose');return true;
  }
  if(/^user\d+$/.test(act)){
    switchPlayer(journey.profiles[Number(act.slice(4))]?.id);enter();return true;
  }
  return false;
}
function questChainList(){
 const now=currentQuest();
 return '<ol class="quest-chain">'+mainChain.map(item=>{
  const done=questDone(item),current=item===now,tale=item.kind==='tale'?taleById(item.id):null;
  const label=item.kind==='chapter'?dT('Chapter ','الفصل ')+(item.chapter+1):dT('Story mission','مهمة قصة');
  const canOpen=Boolean(tale&&!done&&!current&&worldOpen(worldById(tale.world)));
  const inner='<span class="quest-step-mark" aria-hidden="true">'+(done?'✓':current?'◆':item.kind==='chapter'?item.chapter+1:'★')+'</span><span class="row-text"><strong>'+escapeText(questName(item))+'</strong><small>'+escapeText(label)+'</small></span>'+(current?'<span class="row-state on">'+escapeText(t('questCurrent'))+'</span>':'');
  return '<li class="'+(done?'done':current?'now':'')+'">'+(canOpen?'<button class="quest-step" data-act="taleGo:'+tale.id+'">'+inner+'</button>':'<div class="quest-step">'+inner+'</div>')+'</li>';
 }).join('')+'</ol>';
}
function sideJobList(){
 return '<div class="side-jobs">'+sideJobs.map((job,i)=>{
  const done=state.done.includes(job.id);
  const inner='<span class="row-ico">'+dashIcon(done?'check':'compass')+'</span><span class="row-text"><strong>'+escapeText(tr(job.title))+'</strong><small>'+escapeText(dT('Side challenge','تحدٍّ جانبي'))+'</small>'+rewardLine(job)+'</span>'+(done?'<span class="row-state done">✓</span>':'');
  return done?'<div class="side-job done">'+inner+'</div>':'<button class="side-job" data-act="side'+i+'">'+inner+'</button>';
 }).join('')+'</div>';
}
function jobList(){
  const item=currentQuest();
  const cta=taleWalking()?btn('travel','goHere','gold','atlasMap'):reading()?btn('bookPause','cancelJob','','book'):state.run?btn('cancelJob','cancelJob','gold'):side>=0?btn('returnStory','sideBack','gold'):item?.kind==='chapter'&&state.stage!==endStage?btn('pursue','goHere','gold','atlasMap'):item?.kind==='tale'?labelButton('questNext',dT('Continue main quest','تابع المهمة الرئيسية'),'gold','play'):'';
  const line=item?.kind==='tale'&&!activeTale()?tr(taleById(item.id).value):objective();
  const focus='<div class="quest-focus"><small>'+escapeText(dT('MAIN QUEST','المهمة الرئيسية'))+'</small><strong>'+escapeText(item?questName(item):t('questComplete'))+'</strong><p>'+escapeText(line)+'</p>'+(cta||'')+'</div>';
  return focus+'<h3>'+t('main')+'</h3>'+questChainList()+'<h3>'+t('questSide')+'</h3>'+sideJobList()+taleListing()+bookListing()+challengeGroups()+listResidents()+pantry();
}
function pantry(){
  const members=tally().members;
  const combined=members.reduce((count,m)=>count+m.rounds,0);
  return '<h3>'+t('weekly')+'</h3><p>'+t('team')+' · '+combined+' / '+members.length*balance.rounds+'</p><h3>'+t('myShare')+'</h3><p>'+t('round')+' · '+state.rounds+' / '+balance.rounds+'</p>'+(state.weekly?t('weeklyDone'):labelButton('side'+sideJobs.length,tr(weeklyJob().title),'gold','bag'));
}
function info(id){
  let body='';
  if(id==='atlasMap'){
    body=areaMap();
  }else if(id==='missions')body=jobList();
  else if(id==='team'){
    const g=tally();
    const c=circleOf();
    body='<h3>'+escapeText(groupName(state))+'</h3>'+summary()+'<div class="who-list">'+
      g.members.map(m=>'<div class="book-row still">'+dashAvatar((m.hero?1:0)*4,'sm')+'<span class="row-text"><strong>'+escapeText(playerName(m))+'</strong><small>'+t('circlePoints')+' · '+(c.members[m.id]?.points||0)+'</small></span></div>').join('')+'</div>'+labelButton('dashCircle',dT('Open Circle','افتح الحلقة'),circleAlerts().length?'gold':'','team')+pantry()+'<p>'+t('weekNote')+'</p>'+btn('profiles','switchUser','','team')+'<small>'+t(state.online?'onlineAbout':'local')+'</small>';
  }else if(id==='bag'){
    const s=state.stage;
    body='<h3>'+t('contribution')+' · '+state.contribution+'<br>'+t('gems')+' · '+state.diamonds+'</h3>'+impactLive()+(s===2?portrait(11):'')+'<p>'+(state.run?.carry?tr(parcels[state.run.who]):s>=8&&s<endStage&&s%4>=2?tr(storyText()[s%4+2]):t(s===2?'tilesHeld':s===6?'brass':'emptyBag'))+'</p>';
  }else body='<p>'+objective()+'</p><div class="who-list">'+[...state.journal].reverse().slice(0,8).map(e=>{const line=journalLine(e);return '<div class="book-row still"><span class="row-ico">'+dashIcon(line.icon)+'</span><span class="row-text"><strong>'+line.title+'</strong><small>'+line.what+' · '+dashDate(e.at)+'</small></span></div>'}).join('')+'</div>'+(state.journal.length?'':t('noJobs'))+labelButton('dashJournal',dT('Open the full journal','افتح اليوميات كاملة'),'','log');
  if(id==='bag'&&state.book?.pages)body+='<p>'+tr(bookTitle)+' · '+bookInventory()+'</p>';
  if(id==='log')body+='<h3>'+t('explored')+'</h3>'+state.found.map(i=>'<p>'+tr(siteNames[i])+'</p>').join('');
  return panel(t(id),body+btn('play','back','','play'),'play','record');
}
function resetChallenge(record){
  challenge=record;chosen=-1;clue=false;hidden=false;
  values=['rotate','allocate','match','pipes'].includes(record.kind)?record.answer.map(()=>record.kind==='match'?-1:0):[];
}
function bankPanel(){
  const {kind,title,prompt,items,answer,hint}=challenge;
  const cell=(i,text,active=false)=>'<button class="cell" data-act="pick'+i+'" aria-pressed="'+active+'">'+escapeText(text)+'</button>';
  const row=seq=>seq.map(i=>tr(items[i])).join(' · ');
  let area='';
  if(kind==='allocate'){
    area=items.map((v,i)=>'<div class="share"><span>'+tr(v)+'</span>'+cell(i*2,'−')+'<b>'+values[i]+'</b>'+cell(i*2+1,'+')+'</div>').join('');
  }else if(kind==='math'){
    area='<input class="amount" type="text" maxlength="6" aria-label="'+tr(title)+'" id="quantity" inputmode="numeric">';
  }else if(kind==='pipes'){
    area=pipeBoard();
  }else if(kind==='rotate'){
    const arrows=answer.length===4?'↗↘↙↖':'↑→↓←';
    area='<div dir="ltr" class="rotors r'+answer.length+'">'+values.map((v,i)=>cell(i,arrows[v])).join('')+'</div>';
  }else if(kind==='match'){
    area='<p>'+t('matchHint')+'</p><div class="pairs">'+values.map((v,i)=>cell(i,tr(items[i])+(v<0?'':' · '+tr(items[v])),chosen===i)+cell(i+values.length,tr(items[i+values.length]),values.includes(i+values.length))).join('')+'</div>';
  }else if(kind==='memory'&&!hidden){
    area='<p class="pattern">'+row(answer)+'</p>'+btn('hide','hide','gold');
  }else{
    if(kind==='sequence'||kind==='memory')area='<p class="pattern">'+row(values)+' · '+values.length+'/'+answer.length+'</p>';
    area+='<div class="pieces">'+items.map((v,i)=>cell(i,tr(v),kind!=='memory'&&values.includes(i))).join('')+'</div>';
  }
  return panel(tr(title),'<p>'+tr(prompt)+'</p>'+area+'<p id="response" role="status"></p>'+
    (kind==='memory'&&!hidden?'':btn('check','check','gold'))+
    '<div class="pairs">'+btn('hintJob','hintBtn')+btn('undo','undo')+'</div><p id="clue">'+(clue?tr(hint):'')+'</p>',challenge.book?'bookBack':challenge.tale?'taleLeave':'play','bank'+(challenge.book?' book-challenge':''));
}
function changePiece(i){
  const {kind,answer,items}=challenge;
  if(kind==='allocate'){
    const j=Math.floor(i/2);
    values[j]=clamp(values[j]+(i%2?1:-1),0,answer.reduce((a,b)=>a+b));
  }else if(kind==='match'){
    if(i<values.length)chosen=i;
    else if(chosen>=0){
      const old=values.indexOf(i);
      if(old>=0)values[old]=-1;
      values[chosen]=i;chosen=-1;
    }
  }else if(kind==='rotate'||kind==='pipes')values[i]=(values[i]+1)%4;
  else if(kind==='sequence'){if(!values.includes(i))values.push(i)}
  else if(kind==='memory'){if(hidden&&values.length<answer.length)values.push(i)}
  else if(i<items.length)values=[i];
}
function bankAction(act){
  if(act==='hintJob'){
    $('clue').textContent=tr(challenge.hint);clue=true;return true;
  }
  if(act==='hide')hidden=true;
  else if(act==='undo')resetChallenge(challenge);
  else if(/^pick\d+$/.test(act)){
    const i=Number(act.slice(4));changePiece(i);tone(330+i*66);
  }else if(act==='check'){
    if(challenge.kind==='math'){
      const raw=$('quantity').value.trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));
      values=[/^\d+$/.test(raw)?Number(raw):NaN];
    }
    if(!challengeSolved()){
      if(challenge.book||challenge.tale){$('response').innerHTML=t('again');tone(175);return true}
      state.health=Math.max(0,state.health-1);save();
      if(!state.health)show('rest');else $('response').innerHTML=t('again')+lifeBar();
      tone(175);return true;
    }
    state.health=Math.min(4,state.health+1);
    if(challenge.tale){taleSolved();return true}
    if(challenge.book){
      const job=challenge,finished=bookSolve(job);
      payout=grant(state,job,journey.profiles);
      openJob=null;save();bookFlash={title:job.title,payout,finished};
      reward();show('ihsan');return true;
    }
    if(challenge.id==='garden'&&side<0){watered=0;show('water');return true}
    if(side>=0){
      payout=grant(state,challenge,journey.profiles);setSide(-1);save();
      if(!payout){show('team');notice(t('weekChanged'));return true}
      reward();show('receipt');
    }else{state.stage++;save();show('play')}
    return true;
  }else return false;
  ui.innerHTML=bankPanel();ui.querySelector('[data-act="'+act+'"]')?.focus({preventScroll:true});return true;
}
function jobAction(act){
  if(screen==='bank'&&bankAction(act))return true;
  if(setupAction(act))return true;
  if(act==='hintPuzzle'){
    $('clue').textContent=tr(activeJob().hint);return true;
  }
  if(act==='returnStory'){setSide(-1);state.tale='';save();show('play');return true}
  if(act==='pursue'||/^side\d+$/.test(act)){
    if(act!=='pursue'){
      state.run=null;state.tale='';if(state.book)state.book.active=false;setSide(Number(act.slice(4)));
      rollover(state);
      if(side===sideJobs.length?state.weekly:state.done.includes(sideJobs[side].id)){setSide(-1);return true}
    }else setSide(-1);
    save();show('play');world.travel();return true;
  }
  return false;
}

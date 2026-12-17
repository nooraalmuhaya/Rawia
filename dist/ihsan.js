'use strict';
// Ihsan ila al-Jar: an optional storybook of everyday kindness, told with
// Lalla Zahra, Rawiya and Uncle Salim. It sits beside the main journey and
// never changes the original 24-stage route or its saved progress.
Object.assign(STORY,{
 bookInvite:bi('Read the Book of Ihsan','اقرأ كتاب الإحسان'),
 bookStart:bi('Open the Book of Ihsan','افتح كتاب الإحسان'),
 bookOpen:bi('Open the book','افتح الكتاب'),
 bookReview:bi('Review the Book of Ihsan','راجع كتاب الإحسان'),
 bookIntro:bi('Lalla Zahra keeps a small book in the courtyard. Its pages stay blank until someone turns kindness into action. Rawiya carries the book, and Uncle Salim the tailor has a ribbon story to tell. Will you help them fill all four pages?','تحتفظ لالة زهرة بكتاب صغير في الساحة. تبقى صفحاته فارغة حتى يحوّل أحدهم اللطف إلى فعل. تحمل راوية الكتاب، وللعم سالم الخيّاط حكاية عن الأشرطة. هل تساعدهم في ملء الصفحات الأربع؟'),
 bookIntroHint:bi('Four short challenges: compassion, trust, generosity and responsibility.','أربعة تحديات قصيرة: الرحمة والأمانة والكرم والمسؤولية.'),
 bookDone:bi('The Book of Ihsan is complete','اكتمل كتاب الإحسان'),
 bookDoneText:bi('All four pages are alive with small acts of care. Lalla Zahra closes the book and smiles: the neighbourhood is a little brighter because you noticed, shared and followed through.','اكتملت الصفحات الأربع بأفعال صغيرة من العناية. تغلق لالة زهرة الكتاب وتبتسم: صار الحيّ أجمل قليلًا لأنك لاحظت وشاركت وأتممت ما بدأت.'),
 bookPageCount:bi('%d of 4 pages','%d من 4 صفحات'),
 bookPageAdded:bi('A new page has been written.','كُتبت صفحة جديدة.'),
 bookAlready:bi('This page is already complete.','هذه الصفحة مكتملة بالفعل.'),
 bookBeginChapter:bi('Begin this challenge','ابدأ هذا التحدي'),
 bookCompleted:bi('Page complete','اكتملت الصفحة'),
 bookBack:bi('Back to the book','العودة إلى الكتاب'),
 bookReturn:bi('Return to the neighbourhood','عد إلى الحيّ'),
 bookImpact:bi('View community impact','اعرض الأثر المجتمعي'),
 bookChallenges:bi('Four paths of Ihsan','مسارات الإحسان الأربعة'),
 bookUnfinishedHint:bi('Choose a page, live it in Al-Jar and return to Lalla Zahra’s book.','اختر صفحة، عشها في الحيّ، ثم عُد إلى كتاب لالة زهرة.'),
 bookListingHint:bi('Four short challenges: compassion, trust, generosity and responsibility.','أربعة تحديات قصيرة: الرحمة والأمانة والكرم والمسؤولية.'),
 bookLockedNext:bi('The next page opens after chapter %d.','تُفتح الصفحة التالية بعد الفصل %d.'),
 bookPageLocked:bi('This page opens after chapter %d.','تُفتح هذه الصفحة بعد الفصل %d.'),
 bookReward:bi('Page reward','مكافأة الصفحة'),
 bookContribution:bi('contribution points','نقطة إسهام'),
 bookXp:bi('XP','خبرة'),
 bookNpcRawiya:bi('Rawiya · Keeper of the book','راوية · حافظة الكتاب'),
 bookNpcSalim:bi('Uncle Salim · Tailor','العم سالم · الخيّاط'),
 bookNpcLalla:bi('Lalla Zahra','لالة زهرة')
});

const bookTitle=bi('The Book of Ihsan','كتاب الإحسان');
const bookIcons=['heart','star','bag','plant'];
const bookChapters=[
 {
  category:bi('Compassion','الرحمة'),
  title:bi('The Shutter That Would Not Open','الأغلاق التي لم تُفتح'),
  npc:18,
  speaker:bi('Rawiya · Keeper of the book','راوية · حافظة الكتاب'),
  narration:bi('Rain has swollen the wooden shutters at Lalla Zahra’s door. She can wait for a carpenter tomorrow, but today her room is dark. Rawiya opens the book to the page marked Compassion.','أدى المطر إلى انتفاخ الأغلاق الخشبية عند باب لالة زهرة. يمكنها انتظار النجّار حتى الغد، لكن غرفتها مظلمة اليوم. تفتح راوية الكتاب عند صفحة الرحمة.'),
  say:bi('A kind hand notices the need that is right in front of it.','اليد الطيبة تلاحظ الحاجة التي أمامها مباشرة.'),
  job:{
   id:'ihsan-rahma',kind:'decision',difficulty:'easy',book:true,
   category:bi('Compassion','الرحمة'),
   title:bi('A lamp for the shutters','مصباح أمام الأغلاق'),
   prompt:bi('Uncle Salim can mend the shutters tomorrow, but Lalla Zahra needs light today. What is the most helpful first step?','يستطيع العم سالم إصلاح الأغلاق غدًا، لكن لالة زهرة تحتاج إلى الضوء اليوم. ما أفضل خطوة أولى؟'),
   hint:bi('Ihsan begins by meeting the need that cannot wait.','يبدأ الإحسان بتلبية الحاجة التي لا تحتمل الانتظار.'),
   items:words('Wait until tomorrow and say nothing|Loan her a small lamp and mend the shutters tomorrow|Ask her to keep the shutters closed','انتظر حتى الغد ولا تقل شيئًا|أعِرها مصباحًا صغيرًا وأصلح الأغلاق غدًا|اطلب منها إبقاء الأغلاق مغلقة'),
   answer:[1]
  }
 },
 {
  category:bi('Trust','الأمانة'),
  title:bi('The Ribbon Order','طلب الأشرطة'),
  npc:19,
  speaker:bi('Uncle Salim · Tailor','العم سالم · الخيّاط'),
  narration:bi('Uncle Salim spreads a roll of red ribbon across his workbench. Three promises are written in his order book, and every metre must reach the right place.','يفرد العم سالم لفة شريط أحمر على طاولة عمله. ثلاثة وعود مكتوبة في دفتر طلباته، ويجب أن يصل كل متر إلى مكانه الصحيح.'),
  say:bi('A trust kept in small measures is a trust kept whole.','الأمانة التي تُحفظ في المقادير الصغيرة تبقى كاملة.'),
  job:{
   id:'ihsan-amanah',kind:'allocate',difficulty:'medium',book:true,
   category:bi('Trust','الأمانة'),
   title:bi('Uncle Salim’s ribbon order','طلب الأشرطة عند العم سالم'),
   prompt:bi('Uncle Salim has 10 metres of red ribbon. He promised 4 metres to the market stall. The kite club gets half as much as the stall. The rest is for Lalla Zahra’s curtain. Set each share.','لدى العم سالم ١٠ أمتار من الشريط الأحمر. وعد بسطة السوق بأربعة أمتار. ويأخذ نادي الطائرات الورقية نصف ما يأخذه السوق. والباقي لستارة لالة زهرة. حدّد كل حصة.'),
   hint:bi('Find the promised share first, then halve it, then subtract both from ten.','اعرف الحصة الموعودة أولًا ثم أنصِفها ثم اطرح الاثنتين من العشرة.'),
   items:words('Market stall|Kite club|Lalla Zahra’s curtain','بسطة السوق|نادي الطائرات الورقية|ستارة لالة زهرة'),
   answer:[4,2,4]
  }
 },
 {
  category:bi('Generosity','الكرم'),
  title:bi('Gifts That Answer a Need','هدايا تجيب حاجة'),
  npc:18,
  speaker:bi('Rawiya · Keeper of the book','راوية · حافظة الكتاب'),
  narration:bi('The courtyard table is full of small gifts, but a gift only helps when it answers a real need. Rawiya reads the list of neighbours aloud.','طاولة الساحة مليئة بالهدايا الصغيرة، لكن الهدية لا تنفع إلا حين تجيب حاجة حقيقية. تقرأ راوية أسماء الجيران بصوت عالٍ.'),
  say:bi('Generosity asks what will help, not what is easiest to give.','الكرم يسأل عمّا ينفع، لا عمّا يسهل تقديمه.'),
  job:{
   id:'ihsan-karam',kind:'match',difficulty:'medium',book:true,
   category:bi('Generosity','الكرم'),
   title:bi('Gifts that answer a need','هدايا تجيب حاجة'),
   prompt:bi('Pair each neighbour with the gift that truly helps them today.','صِل كل جار بالهدية التي تساعده فعلًا اليوم.'),
   hint:bi('Match the need to the tool that answers it.','صِل الحاجة بالأداة التي تلبيها.'),
   items:words('Lalla Zahra · sticky shutters|Uncle Salim · torn awning|Amina · thirsty seedlings|A spare hinge and a steady hand|A needle and strong thread|A watering can before noon','لالة زهرة · أغلاق عالقة|العم سالم · مظلة ممزقة|أمينة · شتلات عطشى|مفصلة احتياطية ويد ثابتة|إبرة وخيط متين|مرشّة ماء قبل الظهر'),
   answer:[3,4,5]
  }
 },
 {
  category:bi('Responsibility','المسؤولية'),
  title:bi('The Courtyard at Sunset','الساحة عند الغروب'),
  npc:19,
  speaker:bi('Uncle Salim · Tailor','العم سالم · الخيّاط'),
  narration:bi('The day is ending and the courtyard belongs to everyone. Tools are scattered, the mosaic is dusty, and the gate stands open to the evening wind.','ينتهي النهار والساحة ملك للجميع. الأدوات مبعثرة، والزليج مغبر، والباب مفتوح أمام ريح المساء.'),
  say:bi('Responsibility is the quiet care that leaves a place better than we found it.','المسؤولية عناية هادئة تترك المكان أفضل مما وجدناه.'),
  job:{
   id:'ihsan-mas2uliyya',kind:'sequence',difficulty:'hard',book:true,
   category:bi('Responsibility','المسؤولية'),
   title:bi('The courtyard at sunset','الساحة عند الغروب'),
   prompt:bi('Put the shared courtyard jobs in a sensible order so everyone can rest.','رتّب مهام الساحة المشتركة ترتيبًا معقولًا ليرتاح الجميع.'),
   hint:bi('Ask first, tidy next, return tools, and close the gate last.','اسأل أولًا ثم رتّب ثم أعد الأدوات وأغلق الباب أخيرًا.'),
   items:words('Return the shared tools|Ask Lalla Zahra what the courtyard needs|Close the gate quietly|Sweep the mosaic path','أعد الأدوات المشتركة|اسأل لالة زهرة ما تحتاجه الساحة|أغلق الباب بهدوء|اكنس درب الزليج'),
   answer:[1,3,0,2]
  }
 }
];
const bookJobs=bookChapters.map(chapter=>chapter.job);

// The story has one movable stop. Characters stay in the lower courtyard,
// where the original atlas already renders indices 18 and 19.
const bookStage=targets.length;
const bookStops=[[650,700],[960,500]];
targets.push([...bookStops[0]]);
approach.push([...bookStops[0]]);
spawn.push([...bookStops[0]]);
const storyNpcs=[
 {index:0,npc:18,x:611,y:692,w:54,h:112,stop:bookStops[0]},
 {index:1,npc:19,x:995,y:497,w:58,h:144,stop:bookStops[1]}
];
let bookFlash=null;

const bookPages=(p=state)=>Array.isArray(p.book?.pages)?p.book.pages:[];
const bookPageCount=()=>Math.min(bookJobs.length,bookPages().length);
const bookUnlockStage=[4,8,12,16];
const bookPageOpen=(index,p=state)=>p.stage>=bookUnlockStage[index];
const bookLockedText=index=>tr(STORY.bookPageLocked).replace('%d',String((bookUnlockStage[index]||4)/4));
const bookNextLocked=(p=state)=>bookJobs.findIndex((_,i)=>!bookPageOpen(i,p));
const reading=()=>Boolean(state.book?.active&&!state.book.finished);
const searching=()=>reading();
const bookPercent=()=>Math.round(bookPageCount()/bookJobs.length*100);
function bookCurrentIndex(){
 return clamp(Number(state.book?.step)||0,0,bookJobs.length-1);
}
function syncBookTarget(){
 const index=reading()?bookCurrentIndex():0;
 const stop=bookStops[index%2];
 targets[bookStage]=[...stop];
 approach[bookStage]=[...stop];
 spawn[bookStage]=[...stop];
}
function bookStop(){}
function bookObjective(p=state){
 if(!p.book||!p.book.active)return tr(STORY.bookInvite);
 if(p.book.finished)return tr(STORY.bookDone);
 if(!bookPageOpen(bookCurrentIndex(),p)){
  const locked=bookNextLocked(p);
  return locked>=0?tr(STORY.bookLockedNext).replace('%d',String(bookUnlockStage[locked]/4)):tr(STORY.bookDone);
 }
 const job=bookJobs[bookCurrentIndex()];
 return tr(job.category)+' · '+tr(job.title);
}
function bookInventory(){
 return tr(STORY.bookPageCount).replace('%d',String(bookPageCount()));
}
function bookInvite(){
 if(state.stage<4||state.book)return '';
 return btn('bookStart','bookInvite','','book');
}
function bookListing(){
 if(!state.book)return '';
 const pages=bookPages();
 const done=pages.length>=bookJobs.length||state.book.finished;
 const cells=bookJobs.map(job=>`<span class="ihsan-dot ${pages.includes(job.id)?'done':''}" title="${escapeText(tr(job.category))}">${escapeText(tr(job.category))}</span>`).join('');
 return `<div class="ihsan-listing"><p class="ihsan-listing-kicker">${icon('book')}<span>${escapeText(tr(bookTitle))}</span></p><strong>${escapeText(bookObjective())}</strong><div class="ihsan-listing-dots">${cells}</div><div class="ihsan-meter" role="progressbar" aria-label="${escapeText(tr(bookTitle))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${bookPercent()}"><i style="width:${bookPercent()}%"></i></div><p class="ihsan-listing-meta">${escapeText(bookInventory())}</p>${done?`<span class="ihsan-chip done">${icon('star')}${escapeText(t('bookCompleted'))}</span>`:`<button class="btn book-open-btn" data-act="bookOpen">${icon('book')}<span>${escapeText(t('bookOpen'))}</span></button>`}</div>`;
}
function challengeGroups(){
 if(state.stage<4&&!state.book)return '';
 const pages=bookPages();
 const doneAll=pages.length>=bookJobs.length||state.book?.finished,lockedNext=bookNextLocked();
 const note=doneAll?t('bookDoneText'):state.book?t('bookUnfinishedHint'):t('bookListingHint');
 const cards=bookJobs.map((job,i)=>{
  const done=pages.includes(job.id),open=bookPageOpen(i);
  const inner=`<span class="ihsan-group-ico">${icon(done?'star':open?bookIcons[i]:'lock')}</span><span class="ihsan-group-copy"><strong>${escapeText(tr(job.category))}</strong><small>${escapeText(open?tr(job.title):bookLockedText(i))}</small></span><span class="ihsan-group-state">${done?icon('star'):open?'<span aria-hidden="true">›</span>':icon('lock')}</span>`;
  return done
   ? `<div class="ihsan-group done">${inner}</div>`
   : open
    ? `<button class="ihsan-group" data-act="bookJob${i}" aria-label="${escapeText(tr(job.category)+' · '+tr(job.title))}">${inner}</button>`
    : `<div class="ihsan-group locked" aria-disabled="true">${inner}</div>`;
 }).join('');
 const action=doneAll
  ? `<button class="btn" data-act="bookOpen">${icon('book')}<span>${escapeText(t('bookReview'))}</span></button>`
  : state.book
   ? `<button class="btn" data-act="bookOpen">${icon('book')}<span>${escapeText(t('bookContinue'))}</span></button>`
   : `<button class="btn gold" data-act="bookStart">${icon('book')}<span>${escapeText(t('bookStart'))}</span></button>`;
 return `<div class="ihsan-groups"><div class="ihsan-groups-head"><h3>${escapeText(t('bookChallenges'))}</h3><span class="ihsan-page-count">${escapeText(bookInventory())}</span></div><p>${escapeText(note)}</p>${!doneAll&&lockedNext>=0?`<p class="ihsan-lock-note">${icon('lock')}${escapeText(tr(STORY.bookLockedNext).replace('%d',String(bookUnlockStage[lockedNext]/4)))}</p>`:''}<div class="ihsan-group-grid">${cards}</div><div class="ihsan-groups-foot">${action}</div></div>`;
}
function bookPayoutText(payout){
 if(!payout)return '';
 const bits=[];
 if(payout.coins)bits.push('+'+payout.coins+' '+t('coins'));
 if(payout.diamonds)bits.push('+'+payout.diamonds+' '+t('gems'));
 if(payout.xp)bits.push('+'+payout.xp+' '+t('bookXp'));
 if(payout.contribution)bits.push('+'+payout.contribution+' '+t('bookContribution'));
 return bits.join(' · ');
}
function bookPagesRow(current=-1){
 const pages=bookPages();
 return `<div class="ihsan-pages" role="tablist" aria-label="${escapeText(t('bookChallenges'))}">`+bookJobs.map((job,i)=>{
  const done=pages.includes(job.id),open=bookPageOpen(i);
  return `<button class="ihsan-page ${done?'done':''} ${i===current?'current':''} ${open?'':'locked'}" role="tab" aria-selected="${i===current}" aria-pressed="${i===current}" ${open?'':'disabled'} title="${open?'':escapeText(bookLockedText(i))}" data-act="bookStep${i}"><span class="ihsan-page-mark">${done?icon('star'):open?String(i+1):icon('lock')}</span><strong>${escapeText(tr(job.category))}</strong></button>`;
 }).join('')+'</div>';
}
function bookFlashMarkup(flash){
 if(!flash)return '';
 const reward=bookPayoutText(flash.payout);
 return `<p class="ihsan-flash" role="status">${icon('star')}<span>${escapeText(t('bookPageAdded'))} ${escapeText(tr(flash.title))}${reward?' · '+escapeText(reward):''}</span></p>`;
}
function bookPanel(){
 const flash=bookFlash;bookFlash=null;
 if(!state.book||(!state.book.active&&!state.book.finished)){
  const lockedNext=bookNextLocked();
  return panel(tr(bookTitle),`<div class="ihsan-cover"><div class="ihsan-cover-figure">${portrait(18)}</div><div class="ihsan-cover-figure secondary">${portrait(19)}</div></div><p>${escapeText(t('bookIntro'))}</p><p class="ihsan-hint">${icon('book')}${escapeText(t('bookIntroHint'))}</p>`+(lockedNext>=0?`<p class="ihsan-lock-note">${icon('lock')}${escapeText(tr(STORY.bookLockedNext).replace('%d',String(bookUnlockStage[lockedNext]/4)))}</p>`:'')+`<div class="ihsan-actions">${btn('bookStart','bookStart','gold','book')}</div>`,'play','ihsan-panel');
 }
 const pages=bookPages();
 if(state.book.finished){
  return panel(tr(bookTitle),`<div class="ihsan-finish"><div class="ihsan-cover"><div class="ihsan-cover-figure">${portrait(18)}</div><div class="ihsan-cover-figure secondary">${portrait(19)}</div></div><p>${escapeText(t('bookDoneText'))}</p></div><div class="ihsan-pages completed">${bookJobs.map(job=>`<span class="ihsan-page done"><span class="ihsan-page-mark">${icon('star')}</span><strong>${escapeText(tr(job.category))}</strong></span>`).join('')}</div><p class="ihsan-listing-meta">${escapeText(bookInventory())}</p><div class="ihsan-actions">${btn('dashMyImpact','bookImpact','','star')}${btn('play','bookReturn','gold','play')}</div>`,'play','ihsan-panel');
 }
 let index=bookCurrentIndex();
 if(!bookPageOpen(index)){
  const fallback=bookJobs.findIndex((job,i)=>bookPageOpen(i)&&!pages.includes(job.id));
  index=fallback>=0?fallback:0;state.book.step=index;syncBookTarget();
 }
 const chapter=bookChapters[index];
 const job=chapter.job;
 const done=pages.includes(job.id);
 const scene=`<div class="ihsan-scene"><div class="ihsan-person">${portrait(chapter.npc)}</div><div class="ihsan-speech"><small>${escapeText(tr(chapter.speaker))}</small><p>“${escapeText(tr(chapter.say))}”</p></div></div>`;
 const task=done
  ? `<div class="ihsan-task done"><span class="ihsan-chip done">${icon('star')}${escapeText(t('bookCompleted'))}</span><h3>${escapeText(tr(job.title))}</h3><p>${escapeText(tr(job.hint))}</p></div>`
  : `<div class="ihsan-task"><span class="ihsan-task-label">${icon('book')}${escapeText(tr(job.category))}</span><h3>${escapeText(tr(job.title))}</h3><p>${escapeText(tr(job.prompt))}</p><p class="ihsan-task-hint">${icon('star')}${escapeText(tr(job.hint))}</p></div>`;
 const actions=done
  ? btn('play','bookReturn','gold','play')
  : btn('bookJob'+index,'bookBeginChapter','gold','play');
 return panel(tr(bookTitle),`${bookPagesRow(index)}${bookFlashMarkup(flash)}${scene}<h3 class="ihsan-chapter-title">${escapeText(tr(chapter.title))}</h3><p>${escapeText(tr(chapter.narration))}</p>${task}<div class="ihsan-actions">${actions}</div>`,'play','ihsan-panel');
}
function bookSolve(record){
 const book=state.book;
 if(!book||!bookJobs.some(job=>job.id===record.id))return false;
 if(!Array.isArray(book.pages))book.pages=[];
 if(!book.pages.includes(record.id))book.pages.push(record.id);
 const wasCurrent=bookJobs.findIndex(job=>job.id===record.id);
 if(book.pages.length>=bookJobs.length){
  book.finished=true;book.active=false;
 }else{
  const nextOpen=bookJobs.findIndex((job,i)=>bookPageOpen(i)&&!book.pages.includes(job.id));
  if(nextOpen>=0){book.step=nextOpen;book.active=true}
  else{book.active=false;const locked=bookNextLocked();if(locked>=0)book.step=locked}
 }
 syncBookTarget();
 return book.finished;
}
function bookAction(act){
 if(act==='bookStart'){
  state.tale='';
  if(!state.book)state.book={active:true,step:0,pages:[],finished:false};
  else if(state.book.finished){state.book.step=0;bookFlash=null;show('ihsan');return true}
  else{state.book.active=true;state.book.finished=false;bookFlash=null}
  syncBookTarget();show('ihsan');return true;
 }
 if(act==='bookOpen'||act==='bookReview'){bookFlash=null;syncBookTarget();show('ihsan');return true}
 if(act==='bookPause'||act==='bookClose'||act==='bookReturn'){show('play');return true}
 if(act==='bookBack'){bookFlash=null;syncBookTarget();show('ihsan');return true}
 if(/^bookStep\d+$/.test(act)){
  const index=clamp(Number(act.slice(8)),0,bookJobs.length-1);
  if(!bookPageOpen(index)){notice(bookLockedText(index));return true}
  if(state.book&&!state.book.finished){
   state.book.step=index;
   bookFlash=null;syncBookTarget();show('ihsan');
  }
  return true;
 }
 if(/^bookJob\d+$/.test(act)){
  const index=clamp(Number(act.slice(7)),0,bookJobs.length-1);
  const job=bookJobs[index];
  if(!bookPageOpen(index)){notice(bookLockedText(index));return true}
  if(!state.book)state.book={active:true,step:index,pages:[],finished:false};
  if(state.book.finished){notice(t('bookDone'));return true}
  if(bookPages().includes(job.id)){notice(t('bookAlready'));return true}
  state.tale='';state.book.active=true;state.book.step=index;bookFlash=null;syncBookTarget();
  openJob=job;show('bank');return true;
 }
 return false;
}
function storyTap(q,walkTo){
 // While a story asks the player to walk somewhere, its own stop comes first.
 if(taleWalking())return taleTap(q);
 if(screen!=='play'||state.hero===null)return false;
 if(state.stage<4&&!state.book)return false;
 const hit=storyNpcs.find(npc=>q[0]>npc.x-npc.w&&q[0]<npc.x+npc.w&&q[1]>npc.y-npc.h&&q[1]<npc.y+22);
 if(!hit)return false;
 tone(494);
 walkTo(hit.stop,()=>{
  if(distance(world.state.p,hit.stop)>74)return;
  if(reading()){
   const next=bookJobs.findIndex((job,i)=>i%2===hit.index&&!bookPages().includes(job.id));
   if(next>=0){state.book.step=next;syncBookTarget()}
  }
  bookFlash=null;show('ihsan');
 });
 return true;
}
function paintStory(ctx,time){
 if(typeof state==='undefined'||state.hero===null)return;
 paintTale(ctx,time);
 if(state.stage<4)return;
 const openPulse=.11+.045*Math.sin(time*.0026);
 halo(ctx,611,692,58,openPulse);
 halo(ctx,995,497,64,.1+.045*Math.sin(time*.0022+1.3));
 for(const [i,[x,y]] of [[0,[611,600]],[1,[995,378]]]){
  const bob=Math.sin(time*.003+i*2)*4;
  ctx.save();ctx.translate(x,y+bob);ctx.fillStyle='#ffe097';
  ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(2,-2);ctx.lineTo(6,0);ctx.lineTo(2,2);ctx.lineTo(0,6);ctx.lineTo(-2,2);ctx.lineTo(-6,0);ctx.lineTo(-2,-2);ctx.closePath();ctx.fill();
  ctx.restore();
 }
}

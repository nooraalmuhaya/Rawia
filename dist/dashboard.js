'use strict';
// Player dashboard: personal journal, progress, contributions, Circle and achievements.
Object.assign(STORY,{dashboard:bi('Player dashboard','لوحة اللاعب')});

const dashNav=[
 {id:'dashHome',icon:'home',label:bi('Home','الرئيسية'),short:bi('Home','الرئيسية')},
 {id:'dashProfile',icon:'profile',label:bi('Profile','الملف الشخصي'),short:bi('Profile','ملفي')},
 {id:'dashJourney',icon:'journey',label:bi('My Journey','رحلتي'),short:bi('Journey','رحلتي')},
 {id:'dashKnowledge',icon:'book',label:bi('My Knowledge','معرفتي'),short:bi('Learn','المعرفة')},
 {id:'dashContrib',icon:'heart',label:bi('My Contributions','إسهاماتي'),short:bi('Give','إسهاماتي')},
 {id:'dashCircle',icon:'circle',label:bi('My Circle','حلقتي'),short:bi('Circle','حلقتي')},
 {id:'dashAchieve',icon:'medal',label:bi('Achievements','الإنجازات'),short:bi('Badges','الأوسمة')}
];

const dashNames=[bi('Sami','سامي'),bi('Salma','سلمى')];

const dashSeed=[
 {
  title:bi('Courtyard Explorer','مستكشف الساحة'),xp:320,streak:5,missions:3,lessons:7,locations:5,knowledge:10,
  virtual:145,money:18,circle:355,memberPts:125,companionPts:95,badges:[0,1,3,4],milestones:3,
  lessonsDone:['change','market','support','tools','baskets','chimes','mosaic']
 },
 {
  title:bi('Lantern Keeper','حارسة النور'),xp:420,streak:8,missions:4,lessons:9,locations:6,knowledge:13,
  virtual:210,money:26,circle:430,memberPts:165,companionPts:130,badges:[0,1,2,3,4,5],milestones:4,
  lessonsDone:['change','market','support','tools','baskets','chimes','mosaic','weights','shade']
 }
];

const dashBadges=[
 {icon:'shield',title:medals[0],desc:bi('Mended Lalla Zahra’s doorstep with the four gold tiles.','أصلحت عتبة لالة زهرة بالبلاطات الذهبية الأربع.'),how:bi('Mend the doorstep','أصلح العتبة'),rarity:bi('Story','القصة')},
 {icon:'lantern',title:medals[1],desc:bi('Brought all nine canal lanterns back to life.','أعدت النور إلى قناديل القناة التسعة.'),how:bi('Light the lanterns','أضئ القناديل'),rarity:bi('Story','القصة')},
 {icon:'heart',title:medals[2],desc:bi('Earned a place in the neighbourhood’s daily life.','نلت مكانة في حياة الحيّ اليومية.'),how:bi('Complete neighbourhood missions','أكمل مهام الحيّ'),rarity:bi('Rare','نادر')},
 {icon:'map',title:medals[3],desc:bi('Explored every corner of Al-Jar.','استكشفت كل زوايا الحيّ.'),how:bi('Explore all 7 locations','استكشف المواقع السبعة'),rarity:bi('Rare','نادر')},
 {icon:'hands',title:medals[4],desc:bi('Lent a hand to a neighbour in need.','مددت يد العون لجار محتاج.'),how:bi('Finish a daily errand','أكمل مشوار اليوم'),rarity:bi('Common','شائع')},
 {icon:'puzzle',title:medals[5],desc:bi('Solved every puzzle the market could offer.','حللت كل ألغاز السوق.'),how:bi('Solve all side challenges','حل جميع التحديات الجانبية'),rarity:bi('Epic','ملحمي')},
 {icon:'star',title:bi('First steps','الخطوات الأولى'),desc:bi('Began a journey in Al-Jar.','بدأت رحلتك في الحيّ.'),how:bi('Begin your journey','ابدأ رحلتك'),rarity:bi('Common','شائع')},
 {icon:'basket',title:bi('Market helper','مساعد السوق'),desc:bi('Helped Naima keep the market stall running.','ساعدت نعيمة في إدارة دكّة السوق.'),how:bi('Complete a market challenge','أكمل تحدي السوق'),rarity:bi('Common','شائع')},
 {icon:'leaf',title:bi('Green thumb','أصابع خضراء'),desc:bi('Planted and watered the community garden.','زرعت وسقيت حديقة الحيّ.'),how:bi('Restore the garden','أعد إحياء الحديقة'),rarity:bi('Rare','نادر')},
 {icon:'circle',title:bi('Circle companion','رفيق الحلقة'),desc:bi('Completed a weekly delivery with your Circle.','أكملت توصيلة أسبوعية مع حلقتك.'),how:bi('Finish a pantry delivery','أكمل توصيلة مخزن'),rarity:bi('Rare','نادر')},
 {icon:'book',title:bi('Knowledge seeker','طالب معرفة'),desc:bi('Collected lessons from everyday life in Al-Jar.','جمعت دروسًا من الحياة اليومية في الحيّ.'),how:bi('Collect 12 lessons','اجمع 12 درسًا'),rarity:bi('Epic','ملحمي')},
 {icon:'moon',title:bi('Night walker','ساهر القناديل'),desc:bi('Followed the lantern path to the market arch.','تبعت درب القناديل إلى قنطرة السوق.'),how:bi('Cross the bridge at night','اعبر الجسر ليلًا'),rarity:bi('Epic','ملحمي')}
];

const dashCompanions=[
 {name:bi('Amina','أمينة'),role:bi('Gardener','بستانية'),portrait:15,level:4,pts:110,tone:'leaf'},
 {name:bi('Youssef','يوسف'),role:bi('Tile maker','صانع الزليج'),portrait:16,level:3,pts:90,tone:'gold'},
 {name:bi('Hiba','هبة'),role:bi('Volunteer','متطوّعة'),portrait:17,level:3,pts:75,tone:'coral'}
];

const dashCampaigns=[
 {id:'well',icon:'drop',tone:'teal',title:bi('Clean water for the well','ماء نقي للبئر'),desc:bi('Repair the village well and add a hand pump for 40 households.','إصلاح بئر القرية وإضافة مضخة يدوية لأربعين أسرة.'),raised:312,goal:500,days:12,tag:bi('Water & health','الماء والصحة')},
 {id:'school',icon:'book',tone:'gold',title:bi('School kits for 20 children','حقائب مدرسية لعشرين طفلًا'),desc:bi('Notebooks, pencils and a sturdy bag for the new school term.','دفاتر وأقلام وحقيبة متينة للفصل الدراسي الجديد.'),raised:240,goal:300,days:8,tag:bi('Education','التعليم')},
 {id:'meals',icon:'heart',tone:'coral',title:bi('Hot meals for the kitchen','وجبات ساخنة للمطبخ'),desc:bi('Warm meals shared at the community kitchen this month.','وجبات دافئة تُشارَك في مطبخ الحيّ هذا الشهر.'),raised:145,goal:200,days:5,tag:bi('Food','الغذاء')}
];

const dashDomains=[
 {icon:'compass',tone:'teal',title:bi('Numbers in the souk','الأرقام في السوق'),blurb:bi('Everyday maths for fair weights and prices.','حساب يومي للأوزان والأسعار العادلة.'),ids:['change','weights','market']},
 {icon:'heart',tone:'coral',title:bi('Community & kindness','المجتمع واللطف'),blurb:bi('Small choices that make a neighbourhood stronger.','خيارات صغيرة تقوّي الحيّ.'),ids:['support','shade','tools']},
 {icon:'puzzle',tone:'gold',title:bi('Logic & planning','المنطق والتخطيط'),blurb:bi('Tidy thinking for orders, boats and signs.','تفكير منظم للطلبات والقوارب واللافتات.'),ids:['baskets','boats','compass']},
 {icon:'star',tone:'plum',title:bi('Heritage & craft','التراث والحرفة'),blurb:bi('Patterns, sounds and zellige from Al-Jar.','أنماط وأصوات وزليج من الحيّ.'),ids:['chimes','colours','mosaic']}
];
const dashLessonIds=dashDomains.flatMap(d=>d.ids);

const dashMilestones=[
 {stage:0,title:bi('Arrive in Al-Jar','الوصول إلى الحيّ'),desc:bi('Step through the northern gate.','اعبر الباب الشمالي.')},
 {stage:1,title:bi('Meet Lalla Zahra','لقاء لالة زهرة'),desc:bi('Hear about the broken doorstep.','استمع إلى حكاية العتبة المكسورة.')},
 {stage:3,title:bi('Mend the doorstep','إصلاح العتبة'),desc:bi('Fit the four gold corners together.','اجمع الزوايا الذهبية الأربع.')},
 {stage:8,title:bi('Light the canal lanterns','إضاءة قناديل القناة'),desc:bi('Guide everyone home from the market.','أرشد الجميع إلى بيوتهم من السوق.')},
 {stage:20,title:bi('Neighbourhood missions','مهام الحيّ'),desc:bi('Share bread, seeds and kindness.','شارك الخبز والبذور واللطف.')},
 {stage:24,title:bi('Reach the market arch','الوصول إلى قنطرة السوق'),desc:bi('Complete chapter one of Al-Jar.','أكمل الفصل الأول من الحيّ.')}
];

const dashVirtualHistory=[
 {date:bi('Today','اليوم'),title:bi('Community pantry delivery','توصيلة مخزن الحيّ'),detail:bi('Packed shares for three homes','جهزت حصصًا لثلاثة بيوت'),pts:18,icon:'basket'},
 {date:bi('This week','هذا الأسبوع'),title:bi('Mended Lalla Zahra’s doorstep','إصلاح عتبة لالة زهرة'),detail:bi('Four gold zellige tiles','أربع بلاطات زليج ذهبية'),pts:20,icon:'shield'},
 {date:bi('This week','هذا الأسبوع'),title:bi('Watered the garden seedlings','سقاية شتلات الحديقة'),detail:bi('Community garden shift','ورشة حديقة الحيّ'),pts:15,icon:'leaf'},
 {date:bi('Last week','الأسبوع الماضي'),title:bi('Lit the canal path','إضاءة درب القناة'),detail:bi('Nine lanterns restored','إصلاح تسعة قناديل'),pts:30,icon:'lantern'},
 {date:bi('Last week','الأسبوع الماضي'),title:bi('Helped at the market stall','مساعدة في دكّة السوق'),detail:bi('Matched orders and receipts','مطابقة الطلبات والفواتير'),pts:22,icon:'coins'}
];

const dashRealHistory=[
 {date:bi('This month','هذا الشهر'),title:bi('Clean water well','بئر الماء النقي'),detail:bi('One-time donation','تبرع لمرة واحدة'),amount:12,icon:'drop'},
 {date:bi('Last month','الشهر الماضي'),title:bi('School kit drive','حملة الحقائب المدرسية'),detail:bi('Four kits for children','أربع حقائب لأطفال'),amount:8,icon:'book'},
 {date:bi('Last month','الشهر الماضي'),title:bi('Community kitchen','مطبخ الحيّ'),detail:bi('Warm meal fund','صندوق الوجبات الدافئة'),amount:6,icon:'heart'}
];

const dashInitiatives=[
 {icon:'drop',title:bi('Clean water well','بئر الماء النقي'),status:bi('Supported','مدعوم'),tone:'teal'},
 {icon:'book',title:bi('School kit drive','حملة الحقائب المدرسية'),status:bi('Supported','مدعوم'),tone:'gold'},
 {icon:'heart',title:bi('Community kitchen','مطبخ الحيّ'),status:bi('Supported','مدعوم'),tone:'coral'},
 {icon:'leaf',title:bi('Canal garden','حديقة القناة'),status:bi('In progress','قيد الدعم'),tone:'leaf'},
 {icon:'lantern',title:bi('Lantern fund','صندوق القناديل'),status:bi('Supported','مدعوم'),tone:'plum'}
];

const dashInsights=[
 {icon:'scale',title:bi('Fair shares','حصص عادلة'),text:bi('Set aside the share that cannot be changed before dividing the rest.','اعزل الحصة الثابتة قبل تقسيم الباقي.')},
 {icon:'heart',title:bi('Plan for every neighbour','خطّط لكل جار'),text:bi('A good plan starts with the person who cannot reach the door.','الخطة الجيدة تبدأ بمن لا يستطيع الوصول إلى الباب.')},
 {icon:'star',title:bi('Patterns have a centre','للزخارف مركز'),text:bi('Find the centre first, then every corner knows where it belongs.','اعرف المركز أولًا، فتعرف كل زاوية مكانها.')}
];

const dashCircleBadges=[
 {icon:'lantern',title:bi('Lantern Keepers','حماة القناديل'),desc:bi('Lit the whole canal path together.','أضأتم درب القناة معًا.')},
 {icon:'leaf',title:bi('Garden Guardians','حماة الحديقة'),desc:bi('Planted 12 seedlings as a Circle.','زرعتم 12 شتلة كحلقة.')},
 {icon:'basket',title:bi('Pantry Pals','أصدقاء المخزن'),desc:bi('Four weekly deliveries completed.','أربع توصيلات أسبوعية مكتملة.')}
];

let dashTab='dashHome',dashMoneyView='all',dashBadgeView='all',dashReturn='home',dashExtraDonation=0;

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

const dTr=pair=>pair[state.lang?1:0];
const dT=(en,ar)=>state.lang?ar:en;
const dashName=p=>p.name||dTr(dashNames[p.hero?1:0]);

function dashBar(pct,tone=''){
 const n=Math.max(0,Math.min(100,Math.round(pct)));
 return '<div class="dash-bar '+(tone||'')+'" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+n+'"><i style="width:'+n+'%"></i></div>';
}
function dashRing(pct,label='',tone=''){
 const n=Math.max(0,Math.min(100,Math.round(pct)));
 return '<div class="dash-ring '+(tone||'')+'" style="--p:'+n+'" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+n+'"><span>'+label+'</span></div>';
}
function dashAvatar(n,extra=''){
 return '<span class="dash-avatar '+(extra||'')+'">'+portrait(n)+'</span>';
}
function dashPill(text,iconName='',tone=''){
 return '<span class="dash-pill '+(tone||'')+'">'+(iconName?dashIcon(iconName):'')+'<span>'+text+'</span></span>';
}
const dashNum=value=>'<span class="dash-num">'+value+'</span>';

function dashData(){
 const hero=[0,1].includes(state.hero)?state.hero:0;
 const seed=dashSeed[hero];
 const done=state.done||[];
 const mainDone=mainJobs.filter(j=>done.includes(j.id)).length;
 const doneCount=done.length;
 const lessonSet=new Set([...seed.lessonsDone,...done]);
 const lessonsDone=dashLessonIds.filter(id=>lessonSet.has(id)).length;
 const missionsDone=Math.min(6,seed.missions+mainDone);
 const locationsDone=Math.min(7,Math.max(seed.locations,(state.found||[]).length));
 const knowledgeDone=Math.min(18,seed.knowledge+doneCount);
 const overall=Math.round((missionsDone/6*.32+lessonsDone/12*.22+locationsDone/7*.20+knowledgeDone/18*.26)*100);
 const ongoing=Math.min(4,(state.stage<endStage?1:0)+(state.run?1:0)+1);
 const totalXp=seed.xp+(state.xp||0)+Math.max(0,state.stage||0)*4;
 const level=Math.max(1,Math.floor(totalXp/100));
 const xpIn=totalXp%100;
 const badgesUnlocked=new Set([...seed.badges,...(state.badges||[])]);
 const virtual=seed.virtual+(state.contribution||0);
 const money=seed.money+dashExtraDonation;
 return {
  hero,seed,name:dashName(state),title:dTr(seed.title),totalXp,level,xpIn,xpNext:100,
  streak:seed.streak+(state.stage>=4?1:0),missionsDone,ongoing,lessonsDone,locationsDone,knowledgeDone,
  overall,lessonSet,badgesUnlocked,virtual,money,doneCount,
  missionsPct:missionsDone/6*100,lessonsPct:lessonsDone/12*100,locationsPct:locationsDone/7*100,knowledgePct:knowledgeDone/18*100
 };
}

function dashCircleData(d){
 const g=state.club?group(state,journey.profiles):{members:[state],target:balance.targets[4],total:0};
 const target=state.club?g.target:balance.targets[4];
 const others=g.members.reduce((sum,m)=>sum+(m===state?0:(m.contribution||0)),0);
 const total=Math.min(target,d.seed.circle+(state.contribution||0)+others);
 const members=[];
 const add=m=>{if(members.length<5&&!members.some(x=>x.name===m.name))members.push(m)};
 add({name:d.name,portrait:d.hero*4,role:dT('You · Traveller','أنت · مسافر'),level:d.level,pts:d.seed.memberPts+(state.contribution||0),you:true,tone:'teal'});
 const other=1-d.hero;
 add({name:dTr(dashNames[other]),portrait:other*4,role:dT('Journey companion','رفيق الرحلة'),level:other?4:3,pts:d.seed.companionPts,you:false,tone:other?'coral':'teal'});
 for(const m of g.members){
  if(m===state)continue;
  add({name:dashName(m),portrait:(m.hero||0)*4,role:dT('Circle member','عضو الحلقة'),level:3+Math.floor(((m.xp||0)+200)/100),pts:120+Math.round(m.contribution||0),you:false,tone:'gold'});
 }
 for(const c of dashCompanions)add({name:dTr(c.name),portrait:c.portrait,role:dTr(c.role),level:c.level,pts:c.pts,you:false,tone:c.tone});
 while(members.length<5)members.push({name:dT('Open seat','مقعد شاغر'),portrait:null,role:dT('Invite a friend','ادعُ صديقًا'),level:0,pts:0,you:false,tone:'empty',empty:true});
 return {
  name:state.club||dT('Al-Jar Lanterns','فوانيس الحيّ'),
  code:state.club||'JAR-01',target,total,pct:total/target*100,members,
  rounds:state.rounds||0,totalRounds:balance.rounds,
  challenge:tr(weeklyJob(state.rounds).title)
 };
}

function dashNextInfo(d){
 let title,desc,step,pct;
 const stage=state.stage||0;
 if(stage>=endStage){
  title=dT('Explore Al-Jar and help your Circle','استكشف الحيّ وساعد حلقتك');
  desc=dT('The chapter is complete. Pick a side challenge or join this week’s Circle delivery.','اكتمل الفصل. اختر تحدّيًا جانبيًا أو انضم لتوصيلة الحلقة هذا الأسبوع.');
  step=dT('Free exploration','استكشاف حر');pct=100;
 }else if(state.run){
  title=dailyObjective();
  desc=dT('A neighbour is waiting for your help. Follow the gold marker to finish the errand.','جار بانتظار مساعدتك. اتبع العلامة الذهبية لإتمام المشوار.');
  step=dT('Daily errand','مشوار اليوم');pct=state.run.carry?75:35;
 }else{
  title=stage<8?t(goals[stage]):tr(activeJob().title);
  desc=tr(activeJob().prompt);
  if(desc.length>150)desc=desc.slice(0,147).trimEnd()+'…';
  step=dT('Chapter One · Al-Jar','الفصل الأول · الحيّ');pct=Math.round(((stage%4)+1)/4*100);
 }
 return {title,desc,step,pct};
}

function dashHome(d){
 const next=dashNextInfo(d);
 const circle=dashCircleData(d);
 const nextLessons=dashDomains.flatMap(dom=>dom.ids.map(id=>({dom,id}))).filter(x=>!d.lessonSet.has(x.id));
 const nextLesson=nextLessons[0]?tr(bank[nextLessons[0].id].title):tr(bank.sideJobs[0].title);
 const nextSiteIndex=Math.min(6,Math.max(d.locationsDone,0));
 const nextSite=tr(siteNames[Math.min(6,nextSiteIndex)]);
 const unlocked=[...d.badgesUnlocked].sort((a,b)=>a-b).slice(0,4);
 const miniBadges=unlocked.length?unlocked:[0,6,8];
 const profileBadges=[...d.badgesUnlocked].sort((a,b)=>a-b).slice(0,5);
 const recs=[
   {act:'dashJourney',icon:'map',tone:'teal',tag:dT('Explore','استكشف'),title:dT('Visit ','زُر ')+nextSite,text:dT('A new corner of Al-Jar is waiting for you.','زاوية جديدة من الحيّ بانتظارك.'),meta:dashNum(d.locationsDone+' / 7')+' '+dT('locations','مواقع')},
   {act:'dashKnowledge',icon:'book',tone:'gold',tag:dT('Knowledge','المعرفة'),title:nextLesson,text:dT('A quick challenge to sharpen your everyday wisdom.','تحدٍّ سريع لصقل حكمتك اليومية.'),meta:dashNum(d.lessonsDone+' / 12')+' '+dT('lessons','دروس')},
   {act:'dashCircle',icon:'circle',tone:'coral',tag:dT('Circle','الحلقة'),title:circle.challenge,text:dT('Help your Circle finish this week’s pantry deliveries.','ساعد حلقتك على إتمام توصيلات المخزن هذا الأسبوع.'),meta:dT('Weekly goal','هدف الأسبوع')+' '+dashNum(circle.total+' / '+circle.target)}
 ];
 return `
 <div class="dash-greeting">
  <div>
   <p class="dash-kicker">${dashIcon('spark')}<span>${dT('AL-JAR · CHAPTER ONE','الحيّ · الفصل الأول')}</span></p>
   <h1>${dT('Welcome back, ','أهلًا بعودتك يا ')}${escapeText(d.name)}</h1>
   <p class="dash-sub">${dT('Your personal journal of discovery, kindness and progress.','دفترك الشخصي للاكتشاف واللطف والتقدّم.')}</p>
  </div>
  <div class="dash-greet-chips">
   ${dashPill(dashNum(d.streak)+' '+dT('day streak','يوم متتابع'),'flame','coral')}
   ${dashPill(dT('Level ','المستوى ')+dashNum(d.level),'star','gold')}
  </div>
 </div>
 <div class="dash-grid">
  <article class="dash-card dash-next">
   <div class="dash-next-pattern" aria-hidden="true"><span></span><span></span><span></span></div>
   <div class="dash-next-body">
    <span class="dash-eyebrow">${dashIcon('spark')}${dT('RECOMMENDED NEXT STEP','الخطوة التالية المقترحة')}</span>
    <h2>${escapeText(next.title)}</h2>
    <p>${escapeText(next.desc)}</p>
    <div class="dash-progress-row"><span>${escapeText(next.step)}</span><strong>${dashNum(next.pct+'%')}</strong></div>
    ${dashBar(next.pct,'gold')}
    <div class="dash-actions">
     <button class="dash-btn gold" data-act="dashResume">${dashIcon('play')}<span>${dT('Continue journey','تابع الرحلة')}</span></button>
     <button class="dash-btn ghost" data-act="dashJourney">${dashIcon('map')}<span>${dT('View journey','اعرض الرحلة')}</span></button>
    </div>
   </div>
  </article>

  <article class="dash-card dash-profile-card">
   <div class="dash-profile-top">
    ${dashAvatar(d.hero*4,'xl')}
    <div class="dash-profile-id">
     <span class="dash-eyebrow">${dT('PLAYER PROFILE','ملف اللاعب')}</span>
     <h2>${escapeText(d.name)}</h2>
     <p>${escapeText(d.title)}</p>
     ${dashPill(dT('Al-Jar · Chapter One','الحيّ · الفصل الأول'),'pin','teal')}
    </div>
    <span class="dash-level-badge"><small>${dT('Level','المستوى')}</small><strong>${dashNum(d.level)}</strong></span>
   </div>
   <div class="dash-xp-row"><span>${dashIcon('star')}<span>${dashNum(d.totalXp)} XP</span></span><span>${dashNum(d.xpIn+' / '+d.xpNext)} ${dT('to next level','للمستوى التالي')}</span></div>
   ${dashBar(d.xpIn,'gold')}
   <div class="dash-mini-badges" aria-label="${dT('Achievement badges','أوسمة الإنجاز')}">
    ${profileBadges.map(i=>'<span class="dash-mini-badge">'+dashIcon(dashBadges[i].icon)+'</span>').join('')}
    <span class="dash-mini-count">${dashNum(d.badgesUnlocked.size+' / '+dashBadges.length)}</span>
   </div>
   <button class="dash-link" data-act="dashProfile"><span>${dT('Open profile','افتح الملف')}</span>${dashIcon('arrow')}</button>
  </article>

  <article class="dash-card dash-journey-snap">
   <div class="dash-card-head">
    <div><span class="dash-eyebrow">${dT('MY JOURNEY','رحلتي')}</span><h2>${dT('A story in motion','حكاية تتقدّم')}</h2></div>
    <button class="dash-link" data-act="dashJourney"><span>${dT('View all','عرض الكل')}</span>${dashIcon('arrow')}</button>
   </div>
   <div class="dash-journey-top">
    ${dashRing(d.overall,dashNum(d.overall+'%'))}
    <div class="dash-journey-copy">
     <strong>${dT('Overall journey progress','تقدّم الرحلة الكلي')}</strong>
     <p>${dT('You have completed ','أكملت ')}<b>${dashNum(d.missionsDone)} ${dT('of','من')} ${dashNum(6)}</b> ${dT('main missions and discovered ','مهام رئيسية واكتشفت ')}<b>${dashNum(d.locationsDone)} ${dT('of','من')} ${dashNum(7)}</b> ${dT('locations.','مواقع.')}</p>
    </div>
   </div>
   <div class="dash-stats">
    ${[
     ['missions',d.missionsDone+'/6',dT('Missions','المهام')],
     ['clock',d.ongoing,dT('Ongoing','جارية')],
     ['book',d.lessonsDone+'/12',dT('Lessons','الدروس')],
     ['pin',d.locationsDone+'/7',dT('Places','المواقع')],
     ['spark',d.knowledgeDone+'/18',dT('Knowledge','المعرفة')]
     ].map(([ic,v,l])=>'<div class="dash-stat">'+dashIcon(ic)+'<strong>'+dashNum(v)+'</strong><small>'+l+'</small></div>').join('')}
   </div>
  </article>

  <article class="dash-card dash-circle-snap">
   <div class="dash-card-head">
    <div><span class="dash-eyebrow">${dT('MY CIRCLE','حلقتي')}</span><h2>${escapeText(circle.name)}</h2></div>
    <button class="dash-link" data-act="dashCircle"><span>${dT('Open Circle','افتح الحلقة')}</span>${dashIcon('arrow')}</button>
   </div>
   <div class="dash-avatar-stack">
    ${circle.members.map(m=>m.portrait!==null?dashAvatar(m.portrait,'sm '+(m.you?'you':'')):'<span class="dash-avatar sm empty">'+dashIcon('plus')+'</span>').join('')}
    <span class="dash-member-count">${dashNum(circle.members.length+' / 5')}</span>
   </div>
   <div class="dash-progress-row"><span>${dT('Weekly Circle goal','هدف الحلقة الأسبوعي')}</span><strong>${dashNum(circle.total+' / '+circle.target)}</strong></div>
   ${dashBar(circle.pct,'teal')}
   <p class="dash-note">${dT('Five seats, one shared story. Complete deliveries together before Monday.','خمسة مقاعد وحكاية واحدة. أكملوا التوصيلات معًا قبل يوم الاثنين.')}</p>
  </article>

  <article class="dash-card dash-contrib-snap">
   <div class="dash-card-head">
    <div><span class="dash-eyebrow">${dT('MY CONTRIBUTIONS','إسهاماتي')}</span><h2>${dT('Kindness that adds up','لطف يتراكم')}</h2></div>
    <button class="dash-link" data-act="dashContrib"><span>${dT('View all','عرض الكل')}</span>${dashIcon('arrow')}</button>
   </div>
   <div class="dash-contrib-duo">
    <div class="dash-contrib-tile teal">
     <div class="dash-tile-head"><span class="dash-tile-icon">${dashIcon('star')}</span>${dashPill(dT('Virtual','افتراضي'),'','teal')}</div>
     <strong>${dashNum(d.virtual)}<small> ${dT('pts','نقطة')}</small></strong>
     <span>${dT('In-game contribution points','نقاط الإسهام في اللعبة')}</span>
     <small>${dT('Earned by helping neighbours. Not money.','تُكتسب بمساعدة الجيران. ليست نقودًا.')}</small>
    </div>
    <div class="dash-contrib-tile coral">
     <div class="dash-tile-head"><span class="dash-tile-icon">${dashIcon('heart')}</span>${dashPill(dT('Real money','أموال حقيقية'),'','coral')}</div>
     <strong>${dashNum('$'+d.money)}<small> ${dT('given','تبرّع')}</small></strong>
     <span>${dT('Real-money donations','تبرعات مالية حقيقية')}</span>
     <small>${dT('Separate receipts · demo data','إيصالات منفصلة · بيانات تجريبية')}</small>
    </div>
   </div>
   <div class="dash-impact-line">${dashIcon('hands')}<span>${dT('Supported 3 community initiatives and shared 12 warm meals.','دعمت 3 مبادرات مجتمعية وشاركت 12 وجبة دافئة.')}</span></div>
  </article>

  <article class="dash-card dash-ach-snap">
   <div class="dash-card-head">
    <div><span class="dash-eyebrow">${dT('ACHIEVEMENTS','الإنجازات')}</span><h2>${dashNum(d.badgesUnlocked.size)} ${dT('of','من')} ${dashNum(dashBadges.length)} ${dT('earned','مكتسب')}</h2></div>
    <button class="dash-link" data-act="dashAchieve"><span>${dT('See badges','اعرض الأوسمة')}</span>${dashIcon('arrow')}</button>
   </div>
   <div class="dash-badge-row">
    ${miniBadges.map(i=>'<div class="dash-badge-mini'+(d.badgesUnlocked.has(i)?' on':'')+'"><span>'+dashIcon(dashBadges[i].icon)+'</span><small>'+escapeText(dTr(dashBadges[i].title))+'</small></div>').join('')}
   </div>
   ${dashBar(d.badgesUnlocked.size/dashBadges.length*100,'gold')}
   <p class="dash-note">${dT('Next badge: ','الوسم التالي: ')}${escapeText(dTr(dashBadges[(miniBadges[miniBadges.length-1]+1)%dashBadges.length].how))}</p>
  </article>
 </div>
 <div class="dash-recs">
  <div class="dash-section-title"><h2>${dT('What should I do next?','ماذا أفعل بعد ذلك؟')}</h2><span>${dT('Picked for your progress','مقترح حسب تقدّمك')}</span></div>
  <div class="dash-rec-grid">
   ${recs.map(r=>`<button class="dash-rec ${r.tone}" data-act="${r.act}">
     <span class="dash-rec-icon">${dashIcon(r.icon)}</span>
     <span class="dash-rec-body"><span class="dash-rec-tag">${r.tag}</span><strong>${escapeText(r.title)}</strong><small>${escapeText(r.text)}</small><span class="dash-rec-meta">${r.meta}${dashIcon('arrow')}</span></span>
   </button>`).join('')}
  </div>
 </div>`;
}

function dashJourneyPage(d){
 const next=dashNextInfo(d);
 const milestoneState=dashMilestones.map((m,i)=>{
  const done=state.stage>=m.stage||i<d.seed.milestones;
  const current=!done&&dashMilestones.findIndex((x,j)=>!(state.stage>=x.stage||j<d.seed.milestones))===i;
  return {...m,done,current};
 });
 const mainList=mainJobs.map((j,i)=>({j,done:state.done.includes(j.id)||i<d.seed.missions,current:!state.done.includes(j.id)&&i===Math.min(5,d.seed.missions)}));
 const sites=siteNames.map((name,i)=>({name,i,found:(state.found||[]).includes(i)||i<d.seed.locations}));
 const activities=[
  {icon:'shield',tone:'gold',title:dT('Mended Lalla Zahra’s doorstep','إصلاح عتبة لالة زهرة'),when:dT('Chapter one','الفصل الأول'),detail:dT('Step restored with four zellige tiles','أُعيدت العتبة بأربع بلاطات زليج')},
  {icon:'lantern',tone:'plum',title:dT('Lit the canal lantern path','إضاءة درب قناديل القناة'),when:dT('Evening','المساء'),detail:dT('All nine lanterns shining again','القناديل التسعة تضيء من جديد')},
  {icon:'basket',tone:'teal',title:dT('Packed pantry shares','تجهيز حصص المخزن'),when:dT('This week','هذا الأسبوع'),detail:dT('Circle delivery in progress','توصيلة الحلقة قيد الإنجاز')},
  ...((state.history||[]).slice(-2).reverse().map(h=>({icon:'pin',tone:'coral',title:h.errand!=null?tr(residentNames[h.errand]):tr(siteNames[h.place??0]),when:h.date||dT('Recent','حديثًا'),detail:dT('Recorded in your journal','مسجّل في دفترك')})))
 ].slice(0,4);
 return `
 <div class="dash-page-head">
  <div><p class="dash-kicker">${dashIcon('journey')}<span>${dT('MY JOURNEY','رحلتي')}</span></p><h1>${dT('Every step tells a story','كل خطوة تحكي حكاية')}</h1><p class="dash-sub">${dT('Follow your missions, discoveries and the moments that shaped your journey.','تابع مهامك واكتشافاتك واللحظات التي شكّلت رحلتك.')}</p></div>
  <button class="dash-btn gold" data-act="dashResume">${dashIcon('play')}<span>${dT('Continue journey','تابع الرحلة')}</span></button>
 </div>
 <div class="dash-page-grid">
  <article class="dash-card dash-journey-hero">
   <div class="dash-journey-hero-top">
    ${dashRing(d.overall,dashNum(d.overall+'%'))}
    <div><span class="dash-eyebrow">${dT('OVERALL JOURNEY','الرحلة الكلية')}</span><h2>${dT('Al-Jar · Chapter One','الحيّ · الفصل الأول')}</h2><p>${escapeText(next.title)}</p>${dashBar(next.pct,'gold')}<div class="dash-progress-row"><span>${escapeText(next.step)}</span><strong>${dashNum(next.pct+'%')}</strong></div></div>
   </div>
   <div class="dash-stat-cards">
    ${[
     ['missions',d.missionsDone+'/6',dT('Completed missions','مهام مكتملة'),d.missionsPct,'gold'],
     ['clock',d.ongoing,dT('Ongoing activities','أنشطة جارية'),Math.min(100,d.ongoing/4*100),'teal'],
     ['book',d.lessonsDone+'/12',dT('Lessons completed','دروس مكتملة'),d.lessonsPct,'coral'],
     ['pin',d.locationsDone+'/7',dT('Locations explored','مواقع مستكشفة'),d.locationsPct,'teal'],
     ['spark',d.knowledgeDone+'/18',dT('Knowledge collected','معرفة مجموعة'),d.knowledgePct,'gold']
     ].map(([ic,v,l,p,tone])=>`<div class="dash-stat-card"><span class="dash-stat-ico ${tone}">${dashIcon(ic)}</span><strong>${dashNum(v)}</strong><small>${l}</small>${dashBar(p,tone)}</div>`).join('')}
   </div>
  </article>

  <article class="dash-card dash-milestones-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('MILESTONES','المحطات')}</span><h2>${dT('Your path through Al-Jar','طريقك في الحيّ')}</h2></div></div>
   <ol class="dash-milestones">
    ${milestoneState.map((m,i)=>`<li class="${m.done?'done':m.current?'current':''}">
      <span class="dash-milestone-dot">${m.done?dashIcon('check'):dashIcon(m.current?'play':'lock')}</span>
      <div><strong>${escapeText(dTr(m.title))}</strong><small>${escapeText(dTr(m.desc))}</small></div>
      <span class="dash-milestone-tag">${m.done?dT('Done','تم'):m.current?dT('Now','الآن'):dT('Next','لاحقًا')}</span>
    </li>`).join('')}
   </ol>
  </article>

  <article class="dash-card dash-missions-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('MAIN MISSIONS','المهام الرئيسية')}</span><h2>${dT('Helping Al-Jar thrive','نساعد الحيّ على الازدهار')}</h2></div><span class="dash-pill gold">${dashNum(d.missionsDone+' / 6')}</span></div>
   <div class="dash-mission-list">
    ${mainList.map(({j,done,current},i)=>`<div class="dash-mission ${done?'done':current?'current':''}">
      <span class="dash-mission-mark">${done?dashIcon('check'):current?dashIcon('play'):dashIcon('lock')}</span>
      <div><strong>${escapeText(tr(j.title))}</strong><small>${done?dT('Completed','مكتملة'):current?dT('In progress','قيد التنفيذ'):dT('Upcoming','قادمة')}</small></div>
      ${done?dashIcon('star','gold'):''}
    </div>`).join('')}
   </div>
  </article>

  <article class="dash-card dash-places-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('LOCATIONS EXPLORED','المواقع المستكشفة')}</span><h2>${dashNum(d.locationsDone+' / 7')} ${dT('places','مواقع')}</h2></div>${dashIcon('compass','gold')}</div>
   ${dashBar(d.locationsPct,'teal')}
   <div class="dash-place-grid">
    ${sites.map(s=>`<div class="dash-place ${s.found?'found':''}"><span>${dashIcon(s.found?'pin':'lock')}</span><small>${escapeText(tr(s.name))}</small></div>`).join('')}
   </div>
  </article>

  <article class="dash-card dash-activity-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('RECENT ACTIVITY','النشاط الأخير')}</span><h2>${dT('Small acts, real change','أفعال صغيرة، أثر حقيقي')}</h2></div>${dashIcon('clock','gold')}</div>
   <div class="dash-activity-list">
    ${activities.map(a=>`<div class="dash-activity"><span class="dash-act-ico ${a.tone}">${dashIcon(a.icon)}</span><div><strong>${escapeText(a.title)}</strong><small>${escapeText(a.detail)}</small></div><span class="dash-when">${escapeText(a.when)}</span></div>`).join('')}
   </div>
  </article>
 </div>`;
}

function dashKnowledgePage(d){
 const flat=dashDomains.flatMap(dom=>dom.ids.map(id=>({dom,id})));
 const nextLesson=flat.find(x=>!d.lessonSet.has(x.id))||flat[0];
 const mastery=Math.round((d.lessonsDone/12*80+d.knowledgeDone/18*20));
 return `
 <div class="dash-page-head">
  <div><p class="dash-kicker">${dashIcon('book')}<span>${dT('MY KNOWLEDGE','معرفتي')}</span></p><h1>${dT('Wisdom gathered on the way','حكمة نجمعها في الطريق')}</h1><p class="dash-sub">${dT('Every puzzle and conversation adds a practical lesson to your journal.','كل لغز وحوار يضيف درسًا عمليًا إلى دفترك.')}</p></div>
  ${dashPill(dT('Mastery ','الإتقان ')+dashNum(mastery+'%'),'spark','gold')}
 </div>
 <div class="dash-page-grid">
  <article class="dash-card dash-knowledge-hero">
   <div class="dash-knowledge-top">
    <div class="dash-knowledge-stats">
     ${[
      ['book',d.lessonsDone+'/12',dT('Lessons completed','دروس مكتملة'),d.lessonsPct,'gold'],
      ['spark',d.knowledgeDone+'/18',dT('Knowledge collected','معرفة مجموعة'),d.knowledgePct,'teal'],
      ['star',mastery+'%',dT('Practical mastery','إتقان عملي'),mastery,'coral']
     ].map(([ic,v,l,p,tone])=>`<div class="dash-mini-stat"><span class="dash-stat-ico ${tone}">${dashIcon(ic)}</span><div><strong>${dashNum(v)}</strong><small>${l}</small>${dashBar(p,tone)}</div></div>`).join('')}
    </div>
    <div class="dash-knowledge-next">
     <span class="dash-eyebrow">${dashIcon('spark')}${dT('NEXT KNOWLEDGE CHALLENGE','تحدي المعرفة التالي')}</span>
     <h2>${escapeText(tr(bank[nextLesson.id].title))}</h2>
     <p>${escapeText(tr(bank[nextLesson.id].hint))}</p>
     <button class="dash-btn gold" data-act="dashResume">${dashIcon('play')}<span>${dT('Try this challenge','جرّب هذا التحدي')}</span></button>
    </div>
   </div>
  </article>

  <div class="dash-domain-grid">
   ${dashDomains.map(dom=>{
    const doneCount=dom.ids.filter(id=>d.lessonSet.has(id)).length;
    const firstOpen=dom.ids.find(id=>!d.lessonSet.has(id));
    return `<article class="dash-card dash-domain ${dom.tone}">
     <div class="dash-domain-head"><span class="dash-domain-ico">${dashIcon(dom.icon)}</span><div><h2>${escapeText(dTr(dom.title))}</h2><p>${escapeText(dTr(dom.blurb))}</p></div><span class="dash-pill ${dom.tone}">${dashNum(doneCount+' / '+dom.ids.length)}</span></div>
     ${dashBar(doneCount/dom.ids.length*100,dom.tone)}
     <div class="dash-lesson-list">
      ${dom.ids.map(id=>{
       const done=d.lessonSet.has(id),next=!done&&id===firstOpen;
       return `<div class="dash-lesson ${done?'done':next?'next':'locked'}">
        <span class="dash-lesson-mark">${done?dashIcon('check'):next?dashIcon('play'):dashIcon('lock')}</span>
        <div><strong>${escapeText(tr(bank[id].title))}</strong><small>${done?dT('Lesson collected','درس مُجمع'):next?dT('Ready to try','جاهز للتجربة'):dT('Complete the previous lesson','أكمل الدرس السابق')}</small></div>
        <span class="dash-lesson-tag">${done?dT('Done','تم'):next?dT('Next','التالي'):dT('Locked','مغلق')}</span>
       </div>`;
      }).join('')}
     </div>
    </article>`;
   }).join('')}
  </div>

  <article class="dash-card dash-insights-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('COLLECTED WISDOM','حكمة مجموعة')}</span><h2>${dT('Field notes from Al-Jar','ملاحظات من الحيّ')}</h2></div>${dashIcon('book','gold')}</div>
   <div class="dash-insight-grid">
    ${dashInsights.map(n=>`<div class="dash-insight"><span class="dash-insight-ico">${dashIcon(n.icon)}</span><div><strong>${escapeText(dTr(n.title))}</strong><p>${escapeText(dTr(n.text))}</p></div></div>`).join('')}
   </div>
  </article>
 </div>`;
}

function dashContribPage(d){
 const campaigns=dashCampaigns.map((c,i)=>({...c,raised:c.raised+(i===0?dashExtraDonation:0)}));
 const actualVirtual=(state.history||[]).slice(-2).reverse().map(h=>({
  date:h.date||dT('Recent','حديثًا'),
  title:h.errand!=null?residentNames[h.errand]:siteNames[h.place??0],
  detail:bi('Recorded while exploring','مسجّل أثناء الاستكشاف'),
  pts:4,icon:'pin',actual:true
 }));
 const virtualHistory=[...actualVirtual,...dashVirtualHistory].slice(0,5);
 const realHistory=dashExtraDonation>0?[{date:bi('Today','اليوم'),title:bi('Clean water well','بئر الماء النقي'),detail:bi('Demo gift','تبرّع تجريبي'),amount:dashExtraDonation,icon:'drop'},...dashRealHistory]:dashRealHistory;
 const showVirtual=dashMoneyView==='all'||dashMoneyView==='virtual';
 const showReal=dashMoneyView==='all'||dashMoneyView==='real';
 return `
 <div class="dash-page-head">
  <div><p class="dash-kicker">${dashIcon('heart')}<span>${dT('MY CONTRIBUTIONS','إسهاماتي')}</span></p><h1>${dT('Kindness, clearly counted','لطف يُحسب بوضوح')}</h1><p class="dash-sub">${dT('Two separate ledgers: virtual points earned in the game, and real-money donations for community campaigns.','سجلّان منفصلان: نقاط افتراضية تُكتسب في اللعبة، وتبرعات مالية حقيقية لحملات المجتمع.')}</p></div>
  <div class="dash-filter-pills" role="group" aria-label="${dT('Filter contributions','تصفية الإسهامات')}">
   <button class="${dashMoneyView==='all'?'on':''}" data-act="dashMoneyAll" aria-pressed="${dashMoneyView==='all'}">${dT('All','الكل')}</button>
   <button class="${dashMoneyView==='virtual'?'on':''}" data-act="dashMoneyVirtual" aria-pressed="${dashMoneyView==='virtual'}">${dT('Virtual points','النقاط الافتراضية')}</button>
   <button class="${dashMoneyView==='real'?'on':''}" data-act="dashMoneyReal" aria-pressed="${dashMoneyView==='real'}">${dT('Real money','الأموال الحقيقية')}</button>
  </div>
 </div>
 <div class="dash-distinction">
  <div class="dash-dist-item virtual">
   <span class="dash-dist-ico">${dashIcon('star')}</span>
   <div><strong>${dT('Virtual contribution points','نقاط الإسهام الافتراضية')} · ${dashPill(dT('Not money','ليست أموالًا'),'','teal')}</strong><p>${dT('Earned by helping neighbours and completing Circle deliveries. They track kindness inside Rawiya and cannot be exchanged for cash.','تُكتسب بمساعدة الجيران وإتمام توصيلات الحلقة. تقيس اللطف داخل اللعبة ولا تُحوّل إلى نقود.')}</p></div>
  </div>
  <div class="dash-dist-item real">
   <span class="dash-dist-ico">${dashIcon('heart')}</span>
   <div><strong>${dT('Real-money donations','التبرعات المالية الحقيقية')} · ${dashPill(dT('Separate receipts','إيصالات منفصلة'),'','coral')}</strong><p>${dT('Optional support for community campaigns, recorded separately from game progress. The amounts shown below are realistic demo data.','دعم اختياري لحملات المجتمع، يُسجّل بشكل منفصل عن تقدّم اللعبة. المبالغ أدناه بيانات تجريبية واقعية.')}</p></div>
  </div>
 </div>
 <div class="dash-summary-tiles">
  <div class="dash-summary-tile teal"><span class="dash-stat-ico teal">${dashIcon('star')}</span><div><small>${dT('Virtual points · lifetime','النقاط الافتراضية · الإجمالي')}</small><strong>${dashNum(d.virtual)}</strong><span>${dT('In-game only · not cash','داخل اللعبة فقط · ليست نقدًا')}</span></div></div>
   <div class="dash-summary-tile coral"><span class="dash-stat-ico coral">${dashIcon('heart')}</span><div><small>${dT('Real-money donations','التبرعات المالية الحقيقية')}</small><strong>${dashNum('$'+d.money)}</strong><span>${dT('Across 3 supported initiatives','لثلاث مبادرات مدعومة')}</span></div></div>
   <div class="dash-summary-tile gold"><span class="dash-stat-ico gold">${dashIcon('hands')}</span><div><small>${dT('Community impact','الأثر المجتمعي')}</small><strong>${dashNum(12)}</strong><span>${dT('Meals shared · 2 kits funded','وجبة مُشاركة · حقيبتان')}</span></div></div>
 </div>
 <div class="dash-page-grid">
  ${showVirtual?`<article class="dash-card dash-ledger virtual">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('VIRTUAL LEDGER','السجل الافتراضي')}</span><h2>${dT('Contribution points history','سجل نقاط الإسهام')}</h2></div>${dashPill(dT('In-game','داخل اللعبة'),'star','teal')}</div>
   <div class="dash-ledger-list">
    ${virtualHistory.map(h=>`<div class="dash-ledger-row"><span class="dash-ledger-ico teal">${dashIcon(h.icon)}</span><div class="dash-ledger-copy"><strong>${escapeText(dTr(h.title))}</strong><small>${escapeText(dTr(h.detail))} · ${escapeText(typeof h.date==='string'?h.date:dTr(h.date))}</small></div><span class="dash-points">${dashNum('+'+h.pts)}<small>${dT('pts','نقطة')}</small></span></div>`).join('')}
    </div>
    <div class="dash-impact-box"><strong>${dT('Virtual impact','الأثر الافتراضي')}</strong><div class="dash-impact-chips"><span>${dashNum(18)} ${dT('helpful acts','عملًا نافعًا')}</span><span>${dashNum(6)} ${dT('neighbours helped','جيران')}</span><span>${dashNum(4)} ${dT('Circle goals','أهداف للحلقة')}</span></div></div>
   <p class="dash-note">${dashIcon('lock')}${dT('These points live only inside Rawiya. They have no cash value.','هذه النقاط داخل اللعبة فقط وليست لها قيمة نقدية.')}</p>
  </article>`:''}

  ${showReal?`<article class="dash-card dash-ledger real">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('REAL-MONEY LEDGER','سجل الأموال الحقيقية')}</span><h2>${dT('Donation history','سجل التبرعات')}</h2></div>${dashPill(dT('Real money · demo receipts','أموال حقيقية · إيصالات تجريبية'),'heart','coral')}</div>
   <div class="dash-ledger-list">
    ${realHistory.map(h=>`<div class="dash-ledger-row"><span class="dash-ledger-ico coral">${dashIcon(h.icon)}</span><div class="dash-ledger-copy"><strong>${escapeText(dTr(h.title))}</strong><small>${escapeText(dTr(h.detail))} · ${escapeText(typeof h.date==='string'?h.date:dTr(h.date))}</small></div><span class="dash-amount">${dashNum('$'+h.amount)}</span></div>`).join('')}
   </div>
   <div class="dash-receipt-note">${dashIcon('heart')}<span>${dT('Real-money donations are optional, processed separately from the game, and never affect XP or Circle points.','التبرعات المالية اختيارية وتُعالَج بشكل منفصل عن اللعبة ولا تؤثر على الخبرة أو نقاط الحلقة.')}</span></div>
  </article>`:''}
 </div>
 ${showReal?`<div class="dash-section-title"><h2>${dT('Active campaigns','الحملات النشطة')}</h2><span>${dT('Real-money contributions','تبرعات مالية حقيقية')}</span></div>
 <div class="dash-campaign-grid">
  ${campaigns.map(c=>{const pct=Math.min(100,c.raised/c.goal*100);return `<article class="dash-card dash-campaign ${c.tone}">
   <div class="dash-campaign-top"><span class="dash-campaign-ico">${dashIcon(c.icon)}</span><span class="dash-pill ${c.tone}">${escapeText(dTr(c.tag))}</span></div>
   <h2>${escapeText(dTr(c.title))}</h2>
   <p>${escapeText(dTr(c.desc))}</p>
    <div class="dash-progress-row"><span>${dashNum('$'+c.raised)} ${dT('raised','تم جمعها')}</span><strong>${dashNum('$'+c.goal)}</strong></div>
    ${dashBar(pct,c.tone)}
    <div class="dash-campaign-foot"><span>${dashIcon('clock')}${dashNum(c.days)} ${dT('days left','يومًا متبقيًا')}</span><button class="dash-btn small ${c.tone}" data-act="dashGive">${dashIcon('gift')}<span>${dT('Give $5','تبرع بـ 5$')}</span></button></div>
  </article>`;}).join('')}
 </div>
 <div class="dash-page-grid">
  <article class="dash-card dash-initiatives-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('COMMUNITY INITIATIVES','المبادرات المجتمعية')}</span><h2>${dT('Causes you support','قضايا تدعمها')}</h2></div></div>
   <div class="dash-initiative-list">${dashInitiatives.map(i=>`<span class="dash-initiative ${i.tone}">${dashIcon(i.icon)}<span><strong>${escapeText(dTr(i.title))}</strong><small>${escapeText(dTr(i.status))}</small></span></span>`).join('')}</div>
  </article>
  <article class="dash-card dash-impact-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('IMPACT OF CONTRIBUTIONS','أثر الإسهامات')}</span><h2>${dT('What your support makes possible','ما يجسّده دعمك')}</h2></div></div>
   <div class="dash-impact-tiles">
    <div><strong>${dashNum(40)}</strong><span>${dT('households clean water','أسرة تحصل على ماء نقي')}</span></div>
     <div><strong>${dashNum(20)}</strong><span>${dT('children school kits','طفلًا يحصل على حقيبة')}</span></div>
     <div><strong>${dashNum(12)}</strong><span>${dT('warm meals shared','وجبة دافئة مشتركة')}</span></div>
   </div>
  </article>
 </div>`:''}`;
}

function dashCirclePage(d){
 const c=dashCircleData(d);
 const collective=dashCircleBadges.map((b,i)=>({...b,done:i<2}));
 return `
 <div class="dash-page-head">
  <div><p class="dash-kicker">${dashIcon('circle')}<span>${dT('MY CIRCLE','حلقتي')}</span></p><h1>${escapeText(c.name)}</h1><p class="dash-sub">${dT('A Circle of up to five players sharing goals, deliveries and community impact.','حلقة من خمسة لاعبين كحد أقصى يتشاركون الأهداف والتوصيلات والأثر المجتمعي.')}</p></div>
  <div class="dash-page-chips">${dashPill(dT('Code ','الرمز ')+c.code,'circle','gold')}${dashPill(dashNum(c.members.length+' / 5')+' '+dT('members','أعضاء'),'profile','teal')}</div>
 </div>
 <div class="dash-page-grid">
  <article class="dash-card dash-circle-hero">
   <div class="dash-circle-hero-top">
    <div class="dash-circle-emblem">${dashIcon('circle')}<span>${dashNum(d.missionsDone)}</span></div>
    <div><span class="dash-eyebrow">${dT('SHARED PROGRESS','التقدّم المشترك')}</span><h2>${dT('Weekly Circle goal','هدف الحلقة الأسبوعي')}</h2><p>${escapeText(dT('Complete pantry deliveries together before Monday at 00:00 UTC.','أكملوا توصيلات المخزن معًا قبل الاثنين 00:00 بتوقيت UTC.'))}</p>
    <div class="dash-progress-row"><span>${dashIcon('basket')}${dT('Pantry deliveries','توصيلات المخزن')}</span><strong>${dashNum(c.total+' / '+c.target)}</strong></div>${dashBar(c.pct,'teal')}
    <div class="dash-progress-row"><span>${dT('Your share','حصتك')}</span><strong>${dashNum(c.rounds+' / '+c.totalRounds)} ${dT('deliveries','توصيلات')}</strong></div>${dashBar(c.rounds/c.totalRounds*100,'gold')}
    </div>
   </div>
   <div class="dash-circle-stats">
    <div><strong>${dashNum(Math.round(c.pct)+'%')}</strong><span>${dT('of weekly goal','من هدف الأسبوع')}</span></div>
     <div><strong>${dashNum(c.members.length+' / 5')}</strong><span>${dT('Circle seats filled','مقاعد مشغولة')}</span></div>
     <div><strong>${dashNum(3)}</strong><span>${dT('collective badges','أوسمة جماعية')}</span></div>
     <div><strong>${dashNum(d.virtual)}</strong><span>${dT('your points this season','نقاطك هذا الموسم')}</span></div>
   </div>
  </article>

  <article class="dash-card dash-group-challenge">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dashIcon('flame')}${dT('ACTIVE GROUP CHALLENGE','تحدي جماعي نشط')}</span><h2>${escapeText(c.challenge)}</h2></div>${dashPill(dT('This week','هذا الأسبوع'),'clock','gold')}</div>
   <p>${escapeText(tr(weeklyJob(state.rounds).prompt))}</p>
    <div class="dash-challenge-foot"><span>${dashIcon('circle')}${dT('Team deliveries','توصيلات الفريق')}: <b>${dashNum((c.rounds + 3)+' / '+(c.totalRounds*2))}</b></span><button class="dash-btn gold" data-act="team">${dashIcon('play')}<span>${dT('Open Circle missions','افتح مهام الحلقة')}</span></button></div>
  </article>

  <article class="dash-card dash-members-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('CIRCLE MEMBERS','أعضاء الحلقة')}</span><h2>${dT('The people beside you','من يقفون بجانبك')}</h2></div><span class="dash-pill">${dashNum(c.members.length+' / 5')}</span></div>
   <div class="dash-member-grid">
    ${c.members.map(m=>m.empty?`<div class="dash-member empty"><span class="dash-avatar empty">${dashIcon('plus')}</span><strong>${escapeText(m.name)}</strong><small>${escapeText(m.role)}</small></div>`:`<div class="dash-member ${m.you?'you':''} ${m.tone}">
      <div class="dash-member-top">${dashAvatar(m.portrait,'md')}${m.you?dashPill(dT('You','أنت'),'','teal'):''}</div>
      <strong>${escapeText(m.name)}</strong><small>${escapeText(m.role)}</small>
      <div class="dash-member-meta"><span>${dT('Level','المستوى')} ${dashNum(m.level)}</span><span>${dashNum(m.pts)} ${dT('pts','نقطة')}</span></div>
      ${dashBar(Math.min(100,m.pts/220*100),m.tone)}
    </div>`).join('')}
   </div>
  </article>

  <article class="dash-card dash-collective-card">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('COLLECTIVE ACHIEVEMENTS','الإنجازات الجماعية')}</span><h2>${dT('Earned together','نلناها معًا')}</h2></div></div>
   <div class="dash-collective-list">
    ${collective.map(b=>`<div class="dash-collective ${b.done?'on':''}"><span class="dash-collective-ico">${dashIcon(b.done?b.icon:'lock')}</span><div><strong>${escapeText(dTr(b.title))}</strong><small>${escapeText(dTr(b.desc))}</small></div>${b.done?dashPill(dT('Earned','مكتسب'),'check','gold'):dashPill(dT('In progress','قيد التقدّم'),'clock','')}</div>`).join('')}
   </div>
    <div class="dash-community-progress"><div class="dash-progress-row"><span>${dT('Community contribution progress','تقدّم الإسهام المجتمعي')}</span><strong>${dashNum(d.virtual+' / 300')} ${dT('pts','نقطة')}</strong></div>${dashBar(d.virtual/300*100,'coral')}</div>
  </article>
 </div>`;
}

function dashAchievementsPage(d){
 const badges=dashBadges.map((b,i)=>({...b,i,done:d.badgesUnlocked.has(i)}));
 const filtered=badges.filter(b=>dashBadgeView==='all'||(dashBadgeView==='unlocked'?b.done:!b.done));
 const countDone=badges.filter(b=>b.done).length;
 return `
 <div class="dash-page-head">
  <div><p class="dash-kicker">${dashIcon('medal')}<span>${dT('ACHIEVEMENTS','الإنجازات')}</span></p><h1>${dT('Moments worth remembering','لحظات تستحق أن تُروى')}</h1><p class="dash-sub">${dT('Badges mark the kindness, curiosity and craft you have practised in Rawiya.','تخلّد الأوسمة اللطف والفضول والمهارة التي مارستها في راوية.')}</p></div>
  <div class="dash-filter-pills" role="group" aria-label="${dT('Filter achievements','تصفية الإنجازات')}">
   <button class="${dashBadgeView==='all'?'on':''}" data-act="dashBadgeAll" aria-pressed="${dashBadgeView==='all'}">${dT('All','الكل')}</button>
   <button class="${dashBadgeView==='unlocked'?'on':''}" data-act="dashBadgeUnlocked" aria-pressed="${dashBadgeView==='unlocked'}">${dT('Unlocked','مفتوحة')}</button>
   <button class="${dashBadgeView==='locked'?'on':''}" data-act="dashBadgeLocked" aria-pressed="${dashBadgeView==='locked'}">${dT('In progress','قيد التقدّم')}</button>
  </div>
 </div>
 <article class="dash-card dash-badge-summary">
  <div class="dash-badge-summary-main"><span class="dash-medallion big">${dashIcon('medal')}</span><div><span class="dash-eyebrow">${dT('YOUR COLLECTION','مجموعتك')}</span><h2>${dashNum(countDone)} ${dT('of','من')} ${dashNum(dashBadges.length)} ${dT('badges unlocked','وسامًا مفتوحًا')}</h2>${dashBar(countDone/dashBadges.length*100,'gold')}</div></div>
   <div class="dash-badge-summary-stats"><div><strong>${dashNum(Math.round(countDone/dashBadges.length*100)+'%')}</strong><span>${dT('complete','مكتمل')}</span></div><div><strong>${dashNum(dashBadges.length-countDone)}</strong><span>${dT('to discover','للاكتشاف')}</span></div><div><strong>${dashNum(d.badgesUnlocked.has(5)?1:0)}</strong><span>${dT('epic badge','وسام ملحمي')}</span></div></div>
 </article>
 <div class="dash-badge-grid">
  ${filtered.map(b=>{
   const prog=b.done?100:Math.min(92,25+((b.i*17+d.overall*3)%62));
   return `<article class="dash-card dash-badge-card ${b.done?'unlocked':'locked'}">
    <div class="dash-badge-top"><span class="dash-medallion">${dashIcon(b.done?b.icon:'lock')}</span>${dashPill(escapeText(dTr(b.rarity)),'','teal')}</div>
    <h2>${escapeText(dTr(b.title))}</h2>
    <p>${escapeText(dTr(b.desc))}</p>
    <div class="dash-badge-foot">${b.done?`<span class="dash-badge-earned">${dashIcon('check')}${dT('Unlocked','مفتوح')}</span>`:`<span class="dash-badge-earned locked">${dashIcon('lock')}${escapeText(dTr(b.how))}</span>`}</div>
    ${b.done?'':dashBar(prog,'gold')}
   </article>`;
  }).join('')}
 </div>`;
}

function dashProfilePage(d){
 const c=dashCircleData(d);
 const unlocked=[...d.badgesUnlocked].sort((a,b)=>a-b);
 return `
 <div class="dash-page-head">
  <div><p class="dash-kicker">${dashIcon('profile')}<span>${dT('PROFILE','الملف الشخصي')}</span></p><h1>${dT('This is your traveller','هذا مسافرُك')}</h1><p class="dash-sub">${dT('Your identity, saved progress and personal settings in Rawiya.','هويتك وتقدّمك المحفوظ وإعداداتك الشخصية في راوية.')}</p></div>
  <button class="dash-btn gold" data-act="dashResume">${dashIcon('play')}<span>${dT('Continue journey','تابع الرحلة')}</span></button>
 </div>
 <div class="dash-page-grid">
  <article class="dash-card dash-profile-hero">
   <div class="dash-profile-hero-top">
    ${dashAvatar(d.hero*4,'hero')}
    <div class="dash-profile-hero-copy">
     <span class="dash-eyebrow">${dT('TRAVELLER','المسافر')}</span>
     <h2>${escapeText(d.name)}</h2>
     <p>${escapeText(d.title)} · ${dT('Level','المستوى')} ${dashNum(d.level)}</p>
     <div class="dash-xp-row"><span>${dashIcon('star')}<span>${dashNum(d.totalXp)} XP</span></span><span>${dashNum(d.xpIn+' / '+d.xpNext)} ${dT('to next level','للمستوى التالي')}</span></div>
     ${dashBar(d.xpIn,'gold')}
     <div class="dash-profile-pills">${dashPill(dT('Al-Jar · Chapter One','الحيّ · الفصل الأول'),'pin','teal')}${dashPill(dashNum(d.streak)+' '+dT('day streak','يوم متتابع'),'flame','coral')}${dashPill(escapeText(c.name),'circle','gold')}</div>
    </div>
   </div>
   <div class="dash-stat-cards four">
    ${[
     ['missions',d.missionsDone+'/6',dT('Missions','المهام'),'gold'],
     ['book',d.lessonsDone+'/12',dT('Lessons','الدروس'),'teal'],
     ['pin',d.locationsDone+'/7',dT('Places','المواقع'),'coral'],
     ['star',d.virtual,dT('Contribution points','نقاط الإسهام'),'gold']
     ].map(([ic,v,l,tone])=>`<div class="dash-stat-card"><span class="dash-stat-ico ${tone}">${dashIcon(ic)}</span><strong>${dashNum(v)}</strong><small>${l}</small></div>`).join('')}
   </div>
  </article>

  <article class="dash-card dash-profile-details">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('JOURNEY STATUS','حالة الرحلة')}</span><h2>${dT('Saved on this device','محفوظ على هذا الجهاز')}</h2></div>${dashIcon('shield','gold')}</div>
   <dl class="dash-detail-list">
    <div><dt>${dT('Traveller','المسافر')}</dt><dd>${d.hero?'Salma · سلمى':'Sami · سامي'}</dd></div>
    <div><dt>${dT('Current chapter','الفصل الحالي')}</dt><dd>${dT('Al-Jar · Chapter One','الحيّ · الفصل الأول')}</dd></div>
    <div><dt>${dT('Journey stage','مرحلة الرحلة')}</dt><dd>${dashNum(Math.min(state.stage||0,endStage)+' / '+endStage)} ${dT('steps','خطوة')}</dd></div>
    <div><dt>${dT('Circle','الحلقة')}</dt><dd>${escapeText(c.name)}</dd></div>
    <div><dt>${dT('Language','اللغة')}</dt><dd>${state.lang?'العربية':'English'}</dd></div>
    <div><dt>${dT('Progress saved','حفظ التقدّم')}</dt><dd>${dT('Local browser save','حفظ محلي في المتصفح')}</dd></div>
   </dl>
   <div class="dash-profile-actions">
    <button class="dash-btn ghost" data-act="language">${dashIcon('globe')}<span>${dT('العربية / English','العربية / English')}</span></button>
    <button class="dash-btn ghost" data-act="audio">${dashIcon(state.sound?'sound':'mute')}<span>${state.sound?dT('Sound on','الصوت مفعّل'):dT('Sound off','الصوت مغلق')}</span></button>
    <button class="dash-btn ghost" data-act="dashNotify">${dashIcon(state.notifications?'bell':'mute')}<span>${state.notifications?dT('Notifications on','الإشعارات مفعّلة'):dT('Notifications off','الإشعارات مغلقة')}</span></button>
   </div>
  </article>

  <article class="dash-card dash-profile-badges">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('ACHIEVEMENT BADGES','أوسمة الإنجاز')}</span><h2>${dashNum(d.badgesUnlocked.size+' / '+dashBadges.length)} ${dT('earned','مكتسب')}</h2></div><button class="dash-link" data-act="dashAchieve"><span>${dT('All badges','كل الأوسمة')}</span>${dashIcon('arrow')}</button></div>
   <div class="dash-profile-badge-row">
    ${unlocked.slice(0,7).map(i=>`<div class="dash-badge-mini on"><span>${dashIcon(dashBadges[i].icon)}</span><small>${escapeText(dTr(dashBadges[i].title))}</small></div>`).join('')}
   </div>
  </article>

  <article class="dash-card dash-profile-circlesnap">
   <div class="dash-card-head"><div><span class="dash-eyebrow">${dT('MY CIRCLE','حلقتي')}</span><h2>${escapeText(c.name)}</h2></div><button class="dash-link" data-act="dashCircle"><span>${dT('Open','افتح')}</span>${dashIcon('arrow')}</button></div>
   <div class="dash-avatar-stack">${c.members.map(m=>m.portrait!==null?dashAvatar(m.portrait,'sm'):'<span class="dash-avatar sm empty">'+dashIcon('plus')+'</span>').join('')}</div>
    <div class="dash-progress-row"><span>${dT('Weekly Circle goal','هدف الحلقة الأسبوعي')}</span><strong>${dashNum(c.total+' / '+c.target)}</strong></div>
   ${dashBar(c.pct,'teal')}
  </article>
 </div>`;
}

function dashboardPage(){
 const d=dashData();
 const views={dashHome:()=>dashHome(d),dashJourney:()=>dashJourneyPage(d),dashKnowledge:()=>dashKnowledgePage(d),dashContrib:()=>dashContribPage(d),dashCircle:()=>dashCirclePage(d),dashAchieve:()=>dashAchievementsPage(d),dashProfile:()=>dashProfilePage(d)};
 const content=(views[dashTab]||views.dashHome)();
 const logo=state.lang?'art/rawiya-ar.svg':'art/rawiya-en.svg';
 const isRtl=Boolean(state.lang);
 return `<section class="dashboard" aria-label="${dT('Rawiya player dashboard','لوحة لاعب راوية')}">
  <div class="dash-bg" aria-hidden="true"></div>
  <header class="dash-top">
   <button class="dash-brand" data-act="dashHome" aria-label="${dT('Dashboard home','الرئيسية')}">
    <span class="dash-brand-mark"><img src="${logo}" alt="Rawiya"></span>
    <span class="dash-brand-text"><strong>${dT('Player Journal','دفتر الرحلة')}</strong><small>${dT('Rawiya · Al-Jar','راوية · الحيّ')}</small></span>
   </button>
   <div class="dash-top-mid">
    ${dashPill(dT('Al-Jar · Chapter One','الحيّ · الفصل الأول'),'pin','teal')}
    ${dashPill(dashNum(d.streak)+' '+dT('day streak','يوم متتابع'),'flame','coral')}
   </div>
   <div class="dash-top-actions">
    <button class="dash-iconbtn" data-act="audio" aria-label="${state.sound?dT('Turn sound off','أوقف الصوت'):dT('Turn sound on','شغّل الصوت')}" aria-pressed="${state.sound}">${dashIcon(state.sound?'sound':'mute')}</button>
    <button class="dash-chipbtn" data-act="language">${dashIcon('globe')}<span>${isRtl?'English':'العربية'}</span></button>
    <button class="dash-exitbtn" data-act="home">${dashIcon('exit')}<span>${dT('Main menu','القائمة الرئيسية')}</span></button>
   </div>
  </header>
  <div class="dash-shell">
   <aside class="dash-side">
    <div class="dash-side-profile">
     ${dashAvatar(d.hero*4,'md')}
     <div class="dash-side-id"><strong>${escapeText(d.name)}</strong><small>${dT('Level','المستوى')} ${dashNum(d.level)} · ${escapeText(d.title)}</small>${dashBar(d.xpIn,'gold')}<small>${dashNum(d.totalXp)} XP</small></div>
    </div>
    <nav class="dash-nav" aria-label="${dT('Dashboard navigation','تنقّل اللوحة')}">
      ${dashNav.map(n=>`<button data-act="${n.id}" ${dashTab===n.id?'aria-current="page" class="active"':''}>${dashIcon(n.icon)}<span>${escapeText(dTr(n.label))}</span>${n.id==='dashAchieve'?`<b>${dashNum(d.badgesUnlocked.size)}</b>`:n.id==='dashKnowledge'?`<b class="soft">${dashNum(d.lessonsDone)}</b>`:''}</button>`).join('')}
    </nav>
    <div class="dash-side-goal">
     <div class="dash-side-goal-head"><span class="dash-stat-ico teal">${dashIcon('circle')}</span><div><small>${dT('Weekly Circle','حلقة الأسبوع')}</small><strong>${dashNum(dashCircleData(d).total+' / '+dashCircleData(d).target)}</strong></div></div>
     ${dashBar(dashCircleData(d).pct,'teal')}
     <button class="dash-side-continue" data-act="dashResume">${dashIcon('play')}<span>${dT('Return to Al-Jar','عد إلى الحيّ')}</span></button>
    </div>
   </aside>
   <main class="dash-main" id="dash-main">${content}</main>
  </div>
  <nav class="dash-mobile-nav" aria-label="${dT('Dashboard navigation','تنقّل اللوحة')}">
   ${dashNav.map(n=>`<button data-act="${n.id}" ${dashTab===n.id?'aria-current="page" class="active"':''}>${dashIcon(n.icon)}<span>${escapeText(dTr(n.short))}</span></button>`).join('')}
  </nav>
 </section>`;
}

function dashAction(act){
 if(act==='resumeExit'){
  if(state.hero===null){show('home');return true}
  save();dashTab='dashHome';show('dashboard');return true;
 }
 if(act==='dashboard'){
  if(state.hero===null){show('mode');return true}
  save();dashTab='dashHome';show('dashboard');return true;
 }
 const tabs={dashHome:'dashHome',dashJourney:'dashJourney',dashKnowledge:'dashKnowledge',dashContrib:'dashContrib',dashContributions:'dashContrib',dashCircle:'dashCircle',dashAchieve:'dashAchieve',dashAchievements:'dashAchieve',dashProfile:'dashProfile'};
 if(tabs[act]){
  dashTab=tabs[act];
  if(screen==='dashboard')show('dashboard');else{show('dashboard');}
  ui.scrollTop=0;return true;
 }
 if(act==='dashResume'){
  if(state.hero===null){show('mode');return true}
  save();
  if(dashReturn==='pause'||dashReturn==='play')show('play');else enter();
  return true;
 }
 if(act==='dashMoneyAll'||act==='dashMoneyVirtual'||act==='dashMoneyReal'){
  dashMoneyView=act==='dashMoneyAll'?'all':act==='dashMoneyVirtual'?'virtual':'real';
  show('dashboard');return true;
 }
 if(act==='dashBadgeAll'||act==='dashBadgeUnlocked'||act==='dashBadgeLocked'){
  dashBadgeView=act==='dashBadgeAll'?'all':act==='dashBadgeUnlocked'?'unlocked':'locked';
  show('dashboard');return true;
 }
 if(act==='dashGive'){
  dashExtraDonation+=5;
  show('dashboard');
  notice(dT('Thank you! A $5 demo donation was added to the real-money ledger.','شكرًا! أُضيف تبرع تجريبي بقيمة 5$ إلى سجل الأموال الحقيقية.'));
  return true;
 }
 if(act==='dashNotify'){
  state.notifications=!state.notifications;save();show('dashboard');
  notice(state.notifications?dT('Notifications on','الإشعارات مفعّلة'):dT('Notifications off','الإشعارات مغلقة'));
  return true;
 }
 return false;
}

'use strict';
// Weekly Impact: Learn, Apply, Share, Collaborate, Documented impact.
// Adventure missions feed this layer: each finished mission counts as one learning
// challenge for the active theme (see impactAdventure). Nothing flows back. This layer
// never changes the 24-stage route, the virtual points, or the rewards in progress.js.
// Impact challenge ids must never reach grant(): the journal looks up every id in state.done.
Object.assign(STORY,{
 sponsorConsole:bi('Sponsor console','بوابة الرعاة'),
 simulatedMoney:bi('Simulated, no real money','محاكاة، لا أموال حقيقية')
});
// ihsan.js uses this label but never defined it, which broke the Missions page.
STORY.bookContinue??=bi('Continue the Book of Ihsan','تابع كتاب الإحسان');

// ---------------------------------------------------------------- Themes
// To add a theme, append an entry with the next slot number. Weeks rotate
// through the slots, starting with slot 0 in the week of impactFirstWeek.
// reviewStatus stays 'needs-review' until a qualified reviewer approves a card.
const impactFirstWeek='2026-12-14';
const fictional='fictional story';
const impactJob=(id,kind,title,prompt,hint,items,answer)=>({id,kind,difficulty:'easy',title,prompt,hint,items,answer});
const impactThemes=[
 {
  id:'neighbour',week:0,icon:'heart',
  title:bi('Ihsan to the neighbour','الإحسان إلى الجار'),
  learn:[
   {id:'neighbour-door',title:bi('The quiet door','الباب الهادئ'),
    body:bi('Uncle Salim has not opened his shop for two days. Everyone in the lane has noticed, and everyone assumes somebody else has asked. Rawiya stops at his door with a bowl of soup.','لم يفتح العم سالم دكانه منذ يومين. لاحظ أهل الدرب جميعًا ذلك، وظنّ كل واحد أن غيره قد سأل عنه. توقفت راوية عند بابه ومعها طبق من الحساء.'),
    source:fictional,reviewStatus:'needs-review',
    job:impactJob('impact-neighbour-door','decision',bi('A first knock','الطَّرقة الأولى'),bi('Uncle Salim answers. He is tired and has a cold. What helps him most right now?','فتح العم سالم الباب وهو متعب ومصاب بالزكام. ما أكثر ما ينفعه الآن؟'),bi('Ask about the need before choosing the help.','اسأل عن الحاجة قبل أن تختار المساعدة.'),words('Tell the whole lane that he is ill|Ask what he needs today and come back tomorrow|Leave quickly and wait for him to ask','أخبر الدرب كله أنه مريض|اسأله عما يحتاجه اليوم وعُد إليه غدًا|انصرف سريعًا وانتظر أن يطلب هو'),[1])},
   {id:'neighbour-ref',title:bi('Near and far neighbours','الجار القريب والجار البعيد'),
    body:bi('This verse joins the worship of Allah with good treatment of parents, relatives, orphans, people in need, and neighbours both near and far.','تقرن هذه الآية عبادة الله بالإحسان إلى الوالدين والأقارب واليتامى والمحتاجين، وإلى الجار القريب والجار البعيد.'),
    source:'Quran 4:36',reviewStatus:'needs-review',
    job:impactJob('impact-neighbour-meals','allocate',bi('Meals for the whole street','وجبات للشارع كله'),bi('Your Circle cooked 14 meals. The large family needs 5. The homes at the far end need twice as many as the student room. Share them all.','أعدّت حلقتك 14 وجبة. تحتاج العائلة الكبيرة إلى 5. وتحتاج بيوت آخر الشارع إلى ضعف ما تحتاجه غرفة الطلاب. وزّعها كلها.'),bi('Set aside the family’s 5, then split the rest into three equal parts.','اعزل وجبات العائلة الخمس، ثم اقسم الباقي إلى ثلاثة أجزاء متساوية.'),words('Large family|Far end of the street|Student room','العائلة الكبيرة|آخر الشارع|غرفة الطلاب'),[5,6,3])}
  ],
  apply:{prompt:bi('Suggest one way your Circle could help its neighbours this week.','اقترح طريقة واحدة تساعد بها حلقتك جيرانها هذا الأسبوع.'),example:bi('Example: carry groceries for two elderly neighbours on Saturday.','مثال: نحمل المشتريات لاثنين من الجيران المسنين يوم السبت.')},
  legacy:{
   story:{title:bi('The recipe book on our street','دفتر الوصفات في شارعنا'),body:bi('Every home on one street wrote down a dish and the reason they cook it for guests. New families read the book first, and soon they knew every door.','كتب كل بيت في أحد الشوارع طبقًا وسبب إعداده للضيوف. صارت العائلات الجديدة تقرأ الدفتر أولًا، وسرعان ما عرفت كل الأبواب.'),source:fictional,reviewStatus:'needs-review'},
   job:impactJob('impact-neighbour-legacy','match',bi('Who can help?','من يستطيع المساعدة؟'),bi('Pair each neighbour with a way to welcome them.','صِل كل جار بالطريقة المناسبة للترحيب به.'),bi('Think about what each person is missing today.','فكّر فيما ينقص كل واحد منهم اليوم.'),words('New family|Night-shift nurse|Student living alone|A shared weekend meal|A map of local shops|A quiet stairwell by day','عائلة جديدة|ممرضة تعمل ليلًا|طالب يسكن وحده|وجبة مشتركة في العطلة|خريطة لمتاجر الحي|هدوء على الدرج نهارًا'),[4,5,3])
  }
 },
 {
  id:'amanah',week:1,icon:'scale',
  title:bi('Honesty in trade (Amanah)','الأمانة في التجارة'),
  learn:[
   {id:'amanah-scale',title:bi('The scale at the stall','ميزان الدكان'),
    body:bi('Naima finds that her scale has been reading heavy all morning. No customer has complained. She still has the names of the people who bought from her.','اكتشفت نعيمة أن ميزانها كان يزيد في الوزن طوال الصباح. لم يشتكِ أي زبون، وما زالت لديها أسماء من اشتروا منها.'),
    source:fictional,reviewStatus:'needs-review',
    job:impactJob('impact-amanah-scale','decision',bi('Putting it right','إصلاح الخطأ'),bi('What should Naima do first?','ما أول ما ينبغي أن تفعله نعيمة؟'),bi('Being honest includes fixing a mistake nobody saw.','من الأمانة أن تصلح خطأً لم يره أحد.'),words('Fix the scale and repay the customers|Fix the scale and say nothing|Wait for someone to complain','تصلح الميزان وتردّ الفرق للزبائن|تصلح الميزان ولا تقول شيئًا|تنتظر حتى يشتكي أحد'),[0])},
   {id:'amanah-ref',title:bi('A full measure','الكيل الوافي'),
    body:bi('These verses warn people who demand a full measure for themselves but give less when they measure for others.','تحذّر هذه الآيات من يأخذ حقه كاملًا حين يكتال لنفسه، ثم يُنقص حين يكيل لغيره.'),
    source:'Quran 83:1-3',reviewStatus:'needs-review',
    job:impactJob('impact-amanah-weight','math',bi('The true weight','الوزن الصحيح'),bi('The scale adds 50 grams to every bag. It shows 750 grams. What does the bag really weigh, in grams?','يضيف الميزان 50 غرامًا إلى كل كيس، ويُظهر الآن 750 غرامًا. كم غرامًا يزن الكيس حقًا؟'),bi('Take away what the scale adds.','اطرح ما يضيفه الميزان.'),[],[700])}
  ],
  apply:{prompt:bi('Suggest one way to make buying, selling or sharing fairer around you.','اقترح طريقة واحدة تجعل البيع أو الشراء أو المشاركة أكثر عدلًا من حولك.'),example:bi('Example: run a student book swap with clear prices and conditions.','مثال: نقيم سوقًا لتبادل كتب الطلاب بأسعار وشروط واضحة.')},
  legacy:{
   story:{title:bi('The lost purse','المحفظة المفقودة'),body:bi('A young seller kept a lost purse safe for a month, with a note of the day and place he found it. When its owner came, he asked her to describe it before handing it over.','حفظ بائع شاب محفظة ضائعة شهرًا كاملًا، وكتب اليوم والمكان اللذين وجدها فيهما. ولما جاءت صاحبتها طلب منها أن تصفها قبل أن يسلّمها.'),source:fictional,reviewStatus:'needs-review'},
   job:impactJob('impact-amanah-legacy','logic',bi('Whose order?','لمن هذا الطلب؟'),bi('Three orders are ready. Hiba ordered before Omar. Youssef ordered last. Who should be served second?','ثلاثة طلبات جاهزة. طلبت هبة قبل عمر، وكان يوسف آخر من طلب. من يُخدم ثانيًا؟'),bi('Place the last person first.','حدّد مكان الأخير أولًا.'),words('Hiba|Omar|Youssef','هبة|عمر|يوسف'),[1])
  }
 },
 {
  id:'malaysia',week:2,icon:'map',
  title:bi('The history of Islam in Malaysia','تاريخ الإسلام في ماليزيا'),
  learn:[
   {id:'malaysia-stone',title:bi('The Terengganu Inscription Stone','حجر ترنغانو المنقوش'),
    body:bi('This stone was found in Kuala Berang, Terengganu. It carries a text in Malay written in Jawi, a script based on Arabic letters, and it mentions Islamic laws. Part of the date is lost, so researchers still discuss its exact year. It is often given as 702 AH, about 1303 CE.','عُثر على هذا الحجر في كوالا برانغ بولاية ترنغانو. عليه نص بالملايوية مكتوب بالخط الجاوي المبني على الحروف العربية، ويذكر أحكامًا إسلامية. ضاع جزء من التاريخ المنقوش، ولذلك ما زال الباحثون يناقشون سنته الدقيقة، وكثيرًا ما تُذكر سنة 702 هـ، أي نحو 1303 م.'),
    source:'UNESCO Memory of the World Register: Batu Bersurat, Terengganu',reviewStatus:'needs-review',
    job:impactJob('impact-malaysia-stone','decision',bi('Reading the stone','قراءة الحجر'),bi('A visitor asks for the exact year of the stone. What is the most accurate answer?','يسأل زائر عن السنة الدقيقة للحجر. ما الجواب الأدق؟'),bi('Part of the date is missing.','جزء من التاريخ مفقود.'),words('Nobody knows anything about its age|It is certainly from 1303|It is often dated to about 1303, but researchers still discuss it','لا أحد يعرف شيئًا عن عمره|هو من عام 1303 قطعًا|يُؤرَّخ غالبًا بنحو 1303، وما زال الباحثون يناقشون ذلك'),[2])},
   {id:'malaysia-melaka',title:bi('The laws of Melaka','قوانين ملقا'),
    body:bi('Melaka was a major trading port in the 15th century. The text known as Undang-Undang Melaka records laws that bring together Malay custom and Islamic law.','كانت ملقا ميناءً تجاريًا كبيرًا في القرن الخامس عشر. ويسجّل النص المعروف باسم «أوندانغ أوندانغ ملاكا» قوانين تجمع بين العرف الملايوي والشريعة الإسلامية.'),
    source:'Liaw Yock Fang, Undang-Undang Melaka (1976)',reviewStatus:'needs-review',
    job:impactJob('impact-malaysia-check','sequence',bi('Check before you share','تحقّق قبل أن تنشر'),bi('You find a historical claim online. Put the steps in order before you share it.','وجدت معلومة تاريخية على الإنترنت. رتّب الخطوات قبل أن تنشرها.'),bi('Find where it came from before you compare it.','اعرف مصدرها قبل أن تقارنها بغيرها.'),words('Share it with its source|Find the original source|Compare it with a second source','انشرها مع مصدرها|ابحث عن المصدر الأصلي|قارنها بمصدر ثانٍ'),[1,2,0])}
  ],
  apply:{prompt:bi('Suggest one way to share a piece of local Islamic heritage with others.','اقترح طريقة واحدة لتعريف الآخرين بجانب من التراث الإسلامي المحلي.'),example:bi('Example: record an elder’s memories of the local mosque, with permission.','مثال: نسجّل ذكريات أحد كبار السن عن مسجد الحي بعد استئذانه.')},
  legacy:{
   story:{title:bi('Kampung Laut Mosque','مسجد كامبونغ لاوت'),body:bi('Kampung Laut Mosque in Kelantan is a timber mosque often described as one of the oldest in Malaysia. It was moved from its riverside site because of flooding. Its exact age is not settled.','مسجد كامبونغ لاوت في كلنتن مسجد خشبي يوصف كثيرًا بأنه من أقدم مساجد ماليزيا. نُقل من موقعه عند النهر بسبب الفيضانات، ولم يُحسم عمره الدقيق.'),source:'Source to be confirmed by a historian',reviewStatus:'needs-review'},
   job:impactJob('impact-malaysia-legacy','decision',bi('A label for the exhibition','بطاقة للمعرض'),bi('Your Circle is writing a label about this mosque. Which sentence is the most careful?','تكتب حلقتك بطاقة تعريف بهذا المسجد. أي جملة أدق؟'),bi('Say only what the story supports.','لا تقل إلا ما تؤيده القصة.'),words('It is the oldest mosque in the world|It is often described as one of Malaysia’s oldest mosques|It has never been moved','هو أقدم مسجد في العالم|يوصف كثيرًا بأنه من أقدم مساجد ماليزيا|لم يُنقل من مكانه قط'),[1])
  }
 },
 {
  id:'environment',week:3,icon:'leaf',
  title:bi('Caring for the environment','العناية بالبيئة'),
  learn:[
   {id:'environment-drain',title:bi('The blocked drain','المصرف المسدود'),
    body:bi('After the rain, water fills the lane. Amina finds the drain full of plastic bags. Cleaning it takes one morning. Keeping it clean takes everyone.','بعد المطر امتلأ الدرب بالماء. وجدت أمينة المصرف مسدودًا بأكياس البلاستيك. تنظيفه يحتاج إلى صباح واحد، أما بقاؤه نظيفًا فيحتاج إلى الجميع.'),
    source:fictional,reviewStatus:'needs-review',
    job:impactJob('impact-environment-drain','sequence',bi('A safe clean-up','تنظيف آمن'),bi('Put the clean-up steps in order.','رتّب خطوات التنظيف.'),bi('Stay safe first. Stop the problem from returning last.','السلامة أولًا، ومنع تكرار المشكلة أخيرًا.'),words('Sort what can be recycled|Put on gloves and ask an adult to join|Place a bin nearby|Collect the rubbish','افرز ما يمكن تدويره|البس القفازات واطلب مشاركة شخص بالغ|ضع سلة قريبة|اجمع النفايات'),[1,3,0,2])},
   {id:'environment-ref',title:bi('Enjoy without waste','استمتع دون إسراف'),
    body:bi('This verse invites people to eat and drink, and tells them not to be wasteful.','تدعو هذه الآية الناس إلى الأكل والشرب، وتنهاهم عن الإسراف.'),
    source:'Quran 7:31',reviewStatus:'needs-review',
    job:impactJob('impact-environment-tap','math',bi('Turn off the tap','أغلق الصنبور'),bi('A tap runs 6 litres a minute. Five people each turn it off 2 minutes sooner. How many litres do they save together?','يتدفق من الصنبور 6 لترات في الدقيقة. أغلقه خمسة أشخاص أبكر بدقيقتين لكل منهم. كم لترًا وفّروا معًا؟'),bi('Find the total minutes first.','احسب مجموع الدقائق أولًا.'),[],[60])}
  ],
  apply:{prompt:bi('Suggest one way your Circle could care for a shared place.','اقترح طريقة واحدة تعتني بها حلقتك بمكان مشترك.'),example:bi('Example: plant and water a small herb bed beside the mosque.','مثال: نزرع حوضًا صغيرًا من الأعشاب بجانب المسجد ونسقيه.')},
  legacy:{
   story:{title:bi('The tree with a name list','الشجرة وقائمة الأسماء'),body:bi('A Circle planted one tree and wrote a watering rota beside it. Each family passed the list to the next. Five years later, the tree shades a bench that none of them had planned.','غرست حلقة شجرة واحدة وعلّقت بجانبها جدولًا للسقي، وكانت كل عائلة تسلّم القائمة لمن بعدها. وبعد خمس سنوات صارت الشجرة تظلل مقعدًا لم يخطط له أحد منهم.'),source:fictional,reviewStatus:'needs-review'},
   job:impactJob('impact-environment-legacy','allocate',bi('The watering rota','جدول السقي'),bi('Share 10 watering days. The school takes 4. The mosque and the youth club take equal shares of the rest.','وزّع 10 أيام للسقي. تأخذ المدرسة 4، ويتقاسم المسجد ونادي الشباب الباقي بالتساوي.'),bi('Take away the school’s days, then halve what is left.','اطرح أيام المدرسة، ثم اقسم الباقي نصفين.'),words('School|Mosque|Youth club','المدرسة|المسجد|نادي الشباب'),[4,3,3])
  }
 }
];
const impactSteps=[
 {icon:'book',label:bi('Learn','تعلّم')},
 {icon:'spark',label:bi('Apply','طبّق')},
 {icon:'circle',label:bi('Share','شارك')},
 {icon:'hands',label:bi('Collaborate','تعاون')},
 {icon:'shield',label:bi('Documented impact','أثر موثّق')}
];
const impactGroups=[
 {id:'family',label:bi('Families','عائلات')},
 {id:'youth',label:bi('Youth','شباب')},
 {id:'student',label:bi('University students','طلاب جامعات')},
 {id:'community',label:bi('Community groups','مجموعات مجتمعية')}
];
const impactPartners=[
 {id:'kitchen',label:bi('Al-Jar Community Kitchen (demo)','مطبخ الحيّ المجتمعي (تجريبي)')},
 {id:'books',label:bi('Open Pages Learning Fund (demo)','صندوق صفحات مفتوحة للتعلّم (تجريبي)')},
 {id:'relief',label:bi('Safe Homes Flood Relief (demo)','بيوت آمنة لإغاثة الفيضانات (تجريبي)')}
];
const impactOrganisers=[
 {id:'mosque',label:bi('Al-Jar Mosque Committee (demo)','لجنة مسجد الحيّ (تجريبي)')},
 {id:'campus',label:bi('Campus Community Club (demo)','نادي المجتمع الجامعي (تجريبي)')}
];
const impactTheme=id=>impactThemes.find(theme=>theme.id===id)||impactThemes[0];
const impactNamed=(list,id)=>tr((list.find(x=>x.id===id)||list[0]).label);
function impactThemeFor(week=weekKey()){
 const gap=Math.round((Date.parse(week)-Date.parse(impactFirstWeek))/604800000),n=impactThemes.length;
 return impactThemes.find(theme=>theme.week===((gap%n)+n)%n)||impactThemes[0];
}

// ---------------------------------------------------------- Shared store
// Campaigns, Circle work, confirmations and pledges live apart from profiles.
// The store is written only after an Impact action, never while loading.
const impactKey=demoMode?'rawiya.demo.impact.v1':showcaseMode?'rawiya.showcase.impact.v1':'rawiya.impact.v1';
const impactTables=['campaigns','submissions','verifications','ledger'];
let impactData=null;
const impactSeed=()=>({version:1,submissions:[],verifications:[],ledger:[],campaigns:[{
 id:'demo-knowledge',name:'Knowledge for Good',sponsor:'Nusantara Telco (demo)',
 goal:'Encourage 500 young people to complete a series of challenges on knowledge, the Seerah and Islamic heritage',
 seats:500,themes:impactThemes.map(theme=>theme.id),cap:5000,rateLearn:2,rateShare:10,rateActivity:20,
 charity:'kitchen',season:'general',from:'2026-12-01T00:00:00.000Z',closedAt:'',updated:'2026-12-01T00:00:00.000Z'
}]});
function impactDb(){
 if(impactData)return impactData;
 let saved=null;
 try{saved=JSON.parse(localStorage.getItem(impactKey))}catch{saved=null}
 const usable=saved&&impactTables.every(name=>Array.isArray(saved[name]));
 return impactData=usable?saved:impactSeed();
}
function impactSave(){
 let ok=true;
 try{localStorage.setItem(impactKey,JSON.stringify(impactDb()))}
 catch{ok=false;notice(t('offline'))}
 impactPush();
 return ok;
}
// Another tab may have changed the shared store.
window.addEventListener('storage',event=>{if(event.key===impactKey)impactData=null});
const impactNow=()=>new Date().toISOString();
const impactTouch=row=>{row.updated=impactNow();return row};
const impactEsc=text=>escapeText(text).replaceAll('"','&quot;');
const impactRow=id=>impactDb().submissions.find(row=>row.id===id);
const impactVerification=id=>impactDb().verifications.find(v=>v.id===id);
const impactMemberKey=(p=state)=>'m:'+memberKey(p);
const impactMembers=(club=state.club)=>club?journey.profiles.filter(p=>p.club===club):[];
function impactNumber(value){
 const raw=String(value??'').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[,٬\s]/g,'').replace('٫','.');
 return /^\d+(\.\d{1,2})?$/.test(raw)?Number(raw):NaN;
}
const impactRm=value=>dashNum('RM '+Number(value).toLocaleString('en-US',{maximumFractionDigits:2}));
function impactCircleRow(club,create=false){
 const id='circle:'+club;
 let row=impactRow(id);
 if(!row&&create){row=impactTouch({id,type:'circle',circle:club,group:'',organiser:''});impactDb().submissions.push(row)}
 return row||{id,type:'circle',circle:club,group:'',organiser:''};
}
function impactSubmission(week,create=false,club=state.club){
 if(!club)return null;
 const id='weekly:'+club+':'+week;
 let row=impactRow(id);
 if(!row&&create){
  row={id,type:'weekly',circle:club,week,theme:impactThemeFor(week).id,size:1,members:{},ideas:[],votes:{},chosen:'',report:null,returned:false};
  impactDb().submissions.push(row);
 }
 if(row&&create){row.size=Math.max(1,impactMembers(club).length);impactTouch(row)}
 return row||null;
}
function impactPersonal(week,p=state){
 const mine=p.impact;
 mine.steps[week]??={theme:impactThemeFor(week).id,learn:[]};
 return mine.steps[week];
}
const impactMyLearn=week=>state.impact.steps[week]?.learn||[];
// Theme challenges and adventure missions both count, in any mix.
const impactLearnDone=week=>impactMyLearn(week).length>=impactThemeFor(week).learn.length;
const impactAdventures=week=>impactMyLearn(week).filter(id=>id.startsWith('adventure:')).length;
// Called by pay() for every chapter, side challenge and story in Al-Jar, Al-Ilm and Al-Ard.
// A mission pays once, so it can only ever count once.
let impactCredit=null;
function impactAdventure(p,type,id,payout){
 if(type!=='tale'&&type!=='mission')return;
 defaults(p);
 const week=weekKey(),key='adventure:'+id,mine=impactPersonal(week,p),before=impactEarned(p.club).pending;
 if(mine.learn.includes(key))return;
 mine.learn.push(key);p.impact.themeWeek=week;
 const sub=impactSubmission(week,true,p.club);
 if(sub){
  const member=sub.members[impactMemberKey(p)]??={challenges:[]};
  if(!member.challenges.includes(key))member.challenges.push(key);
  impactSave();
 }
 impactCredit={payout,theme:impactThemeFor(week).id,learned:mine.learn.length,added:impactEarned(p.club).pending-before};
}
const impactMyIdea=week=>state.club
 ?impactSubmission(week)?.ideas.find(idea=>idea.by===impactMemberKey())
 :state.impact.ideas.find(idea=>idea.week===week);

// A step belongs to the Circle once at least half of its members have done it.
function impactProgress(sub){
 if(!sub)return {need:1,learners:0,votes:0,done:[false,false,false,false,false],ready:false};
 const need=Math.ceil(sub.size/2),lessons=impactTheme(sub.theme).learn.length;
 const learners=Object.values(sub.members).filter(m=>m.challenges.length>=lessons).length;
 const votes=Object.keys(sub.votes).length,chosen=Boolean(sub.chosen);
 const learn=chosen||learners>=need,apply=chosen||(learn&&sub.ideas.length>=need);
 const reported=Boolean(sub.report&&!sub.returned);
 return {need,learners,votes,ready:apply&&votes>=need,done:[learn,apply,chosen,chosen&&reported,Boolean(impactVerification(sub.id))]};
}
// Most votes wins. Equal votes go to the idea that was submitted first.
function impactWinner(sub){
 const votes=Object.values(sub.votes);
 let best=null,top=-1;
 for(const idea of sub.ideas){
  const count=votes.filter(id=>id===idea.id).length;
  if(count>top){best=idea;top=count}
 }
 return best;
}
function impactCanReach(step,week=weekKey()){
 const sub=impactSubmission(week);
 if(step===0)return true;
 if(step===1)return impactLearnDone(week);
 if(!state.club)return false;
 if(step===2)return Boolean(impactMyIdea(week)||sub?.chosen);
 if(step===3)return Boolean(sub?.chosen);
 return Boolean(sub?.report&&!sub.returned);
}

// --------------------------------------------------------------- Funding
// One record per Circle activity. Confirmed records are frozen at the moment
// of confirmation, so later play cannot change an amount already released.
function impactRecords(db=impactDb()){
 return db.submissions.filter(row=>row.type==='weekly'||row.type==='legacy').map(row=>{
  const sure=db.verifications.find(v=>v.id===row.id);
  const people=Object.entries(row.members);
  const base={id:row.id,type:row.type,circle:row.circle,theme:row.theme,week:row.week,sample:row.sample||'',
   people:people.flatMap(([key,m])=>(m.weeks||[row.week]).map(week=>({key:row.circle+'/'+key,week}))),
   group:(db.submissions.find(x=>x.type==='circle'&&x.circle===row.circle)||{}).group||''};
  if(sure)return {...base,confirmed:sure.people,challenges:sure.challenges,shared:sure.shared,activity:sure.activity,beneficiaries:sure.beneficiaries,verified:true,verifiedAt:sure.at};
  if(row.type==='weekly'){
   const done=impactProgress(row).done;
   return {...base,challenges:people.reduce((sum,[,m])=>sum+m.challenges.length,0),shared:done[2],activity:done[3],beneficiaries:0,verified:false,verifiedAt:''};
  }
  return {...base,challenges:people.length,shared:db.submissions.some(x=>x.type==='legacy-item'&&x.circle===row.circle&&x.theme===row.theme&&x.status==='approved'),
   activity:Boolean(row.session),beneficiaries:0,verified:false,verifiedAt:''};
 });
}
function impactCounts(campaign,record){
 if((record.sample||'')!==(campaign.sample?campaign.id:''))return false;
 if(!campaign.themes.includes(record.theme))return false;
 if(record.verified)return !(campaign.from&&record.verifiedAt<campaign.from)&&!(campaign.closedAt&&record.verifiedAt>campaign.closedAt);
 return !campaign.closedAt;
}
// Pure. Amounts are added in whole sen so that sums stay exact. Each tier
// needs the one before it. Nothing is unlocked until an organiser confirms;
// until then the same amount is reported as pending. Milestones add a bonus once
// enough of the target number of people took part. The cap always holds.
function campaignUnlock(campaign,records){
 const sen=value=>Math.max(0,Math.round((Number(value)||0)*100));
 const cap=sen(campaign.cap),byTier=[0,0,0],pendingByTier=[0,0,0],byRecord={};
 let left=cap,next=0,bonus=0,pendingBonus=0;
 const people=new Set(),goals=(campaign.milestones||[]).filter(m=>sen(m.bonus)>0).sort((a,b)=>a.at-b.at);
 const counted=records.filter(record=>impactCounts(campaign,record));
 const order=(a,b)=>a.verifiedAt.localeCompare(b.verifiedAt)||a.id.localeCompare(b.id);
 const run=(list,totals,field)=>{
  for(const record of list){
   const learn=record.challenges>0,shared=learn&&record.shared,activity=shared&&record.activity;
   const tiers=[learn?record.challenges*sen(campaign.rateLearn):0,shared?sen(campaign.rateShare):0,activity?sen(campaign.rateActivity):0];
   const paid=tiers.map((amount,i)=>{const part=Math.min(amount,left);left-=part;totals[i]+=part;return part/100});
   if(learn)for(const key of record.confirmed||(record.people||[]).map(p=>p.key))people.add(key);
   let extra=0;
   while(next<goals.length&&campaign.seats>0&&people.size*100>=goals[next].at*campaign.seats){
    const part=Math.min(sen(goals[next].bonus),left);
    left-=part;extra+=part;next++;
   }
   if(field==='unlocked')bonus+=extra;else pendingBonus+=extra;
   byRecord[record.id]={unlocked:0,pending:0,tiers:paid,bonus:extra/100,[field]:(paid.reduce((a,b)=>a+Math.round(b*100),0)+extra)/100};
  }
 };
 run(counted.filter(r=>r.verified).sort(order),byTier,'unlocked');
 const unlocked=cap-left,remaining=left/100,reached=people.size,milestones=next;
 run(counted.filter(r=>!r.verified).sort(order),pendingByTier,'pending');
 const tiers=list=>({1:list[0]/100,2:list[1]/100,3:list[2]/100});
 return {unlocked:unlocked/100,remaining,byTier:tiers(byTier),bonus:bonus/100,reached,milestones,pending:(pendingByTier.reduce((a,b)=>a+b)+pendingBonus)/100,pendingByTier:tiers(pendingByTier),byRecord};
}
// An organiser's confirmation freezes the record and writes the pledges.
function impactConfirm(row,organiser,at=impactNow()){
 const db=impactDb();
 if(impactVerification(row.id))return [];
 const record=impactRecords(db).find(r=>r.id===row.id);
 if(!record||!record.challenges||!record.shared||!record.activity)return [];
 db.verifications.push({id:row.id,type:row.type,circle:row.circle,theme:row.theme,week:row.week,sample:row.sample||'',
  challenges:record.challenges,shared:true,activity:true,participants:Object.keys(row.members).length,people:[...new Set(record.people.map(p=>p.key))],group:record.group,
  beneficiaries:row.report?.beneficiaries||0,by:organiser,at});
 const records=impactRecords(db),entries=[];
 for(const campaign of db.campaigns){
  const result=campaignUnlock(campaign,records);
  const already=db.ledger.filter(e=>e.campaign===campaign.id).reduce((sum,e)=>sum+Math.round(e.amount*100),0);
  const amount=(Math.round(result.unlocked*100)-already)/100;
  if(amount<=0)continue;
  entries.push({id:campaign.id+'|'+row.id,campaign:campaign.id,record:row.id,circle:row.circle,amount,tiers:result.byRecord[row.id]?.tiers||[],bonus:result.byRecord[row.id]?.bonus||0,
   sponsor:campaign.sponsor,charity:campaign.charity,at,verifiedBy:organiser,deliveredAt:'',deliveredBy:''});
 }
 db.ledger.push(...entries);
 return entries;
}
// What one Circle has unlocked so far, and what still waits for an organiser.
function impactEarned(club=state.club){
 if(!club)return {unlocked:0,pending:0};
 const db=impactDb(),records=impactRecords(db),sum=list=>list.reduce((total,x)=>total+Math.round((x||0)*100),0)/100;
 const mine=records.filter(r=>r.circle===club&&!r.verified);
 return {unlocked:sum(db.ledger.filter(e=>e.circle===club).map(e=>e.amount)),
  pending:sum(impactActiveCampaigns().flatMap(c=>{const {byRecord}=campaignUnlock(c,records);return mine.map(r=>byRecord[r.id]?.pending)}))};
}
const impactActiveCampaigns=theme=>impactDb().campaigns.filter(c=>!c.sample&&!c.closedAt&&(!theme||c.themes.includes(theme)));

// ---------------------------------------------------------------- Legacy
const impactLegacyId=(theme,club=state.club)=>'legacy:'+club+':'+theme;
const impactItems=theme=>impactDb().submissions.filter(row=>row.type==='legacy-item'&&(!theme||row.theme===theme));
// Pending or returned questions stay with the Circle that wrote them.
const legacyPlayable=(item,club)=>item.status==='approved'&&item.circle!==club;
const legacyReviewable=(item,club)=>item.status==='pending'&&Boolean(club)&&item.circle!==club;
function impactLegacyProject(theme,create=false){
 if(!state.club)return null;
 const id=impactLegacyId(theme);
 let row=impactRow(id);
 if(!row&&create){row={id,type:'legacy',circle:state.club,theme,week:weekKey(),members:{},session:null};impactDb().submissions.push(row)}
 if(row&&create)impactTouch(row);
 return row||null;
}
function legacyScore(club){
 const items=impactItems().filter(item=>item.circle===club);
 const approved=items.filter(item=>item.status==='approved').length;
 const reached=new Set(items.flatMap(item=>item.playedBy)).size;
 const sessions=impactDb().verifications.filter(v=>v.type==='legacy'&&v.circle===club).length;
 return {approved,reached,sessions,total:approved+reached+sessions};
}

// ------------------------------------------------------------- Interface
const impactScreens=['impactQuiz','sponsor','login'];
let impactMode='week',impactStep=null,impactWeekOpen='',impactLegacyOpen='',impactQuiz=null,impactOwner=null,impactPhoto='',impactDrafts={};
const impactWeek=()=>impactWeekOpen||weekKey();
const ibtn=(act,text,style='ghost',symbol='')=>'<button class="dash-btn '+style+'" data-act="'+act+'">'+(symbol?dashIcon(symbol):'')+'<span>'+text+'</span></button>';
const icard=(eyebrow,heading,body,extra='')=>'<article class="dash-card impact-card '+extra+'"><div class="dash-card-head"><div><span class="dash-eyebrow">'+eyebrow+'</span><h2>'+heading+'</h2></div></div>'+body+'</article>';
const iactions=(...buttons)=>'<div class="dash-actions">'+buttons.join('')+'</div>';
const inote=(text,symbol='spark')=>'<p class="dash-note">'+dashIcon(symbol)+'<span>'+text+'</span></p>';
function ifield(id,label,options={}){
 const value=impactDrafts[id]??options.value??'';
 const attrs='id="'+id+'" class="impact-input" dir="auto"'+(options.max?' maxlength="'+options.max+'"':'');
 const control=options.choices
  ?'<select '+attrs+'>'+options.choices.map(([key,text])=>'<option value="'+impactEsc(key)+'"'+(String(value)===String(key)?' selected':'')+'>'+impactEsc(text)+'</option>').join('')+'</select>'
  :options.long?'<textarea '+attrs+' rows="3">'+impactEsc(value)+'</textarea>'
  :'<input '+attrs+' type="'+(options.type||'text')+'"'+(options.number?' inputmode="decimal"':'')+' autocomplete="off" value="'+impactEsc(value)+'">';
 return '<label class="impact-field"><span>'+label+'</span>'+control+'</label>';
}
const ivalue=id=>String($(id)?.value??impactDrafts[id]??'').trim();
const iclear=(...ids)=>ids.forEach(id=>{delete impactDrafts[id];const node=$(id);if(node&&'value' in node)node.value=''});
// Typed text survives a redraw, such as a language change.
for(const kind of ['input','change'])window.addEventListener(kind,event=>{
 const node=event.target;
 if(node?.id==='impactPhoto'||node?.id==='receiptPhoto'){if(kind==='change')impactReadPhoto(node.files?.[0]);return}
 if(node?.classList?.contains('impact-input'))impactDrafts[node.id]=node.value;
});
const impactReview=item=>item.reviewStatus==='reviewed'?'':dashPill(dT('Content under review','محتوى قيد المراجعة'),'clock','coral');
function impactStory(item){
 const made=item.source===fictional;
 return '<h3>'+impactEsc(tr(item.title))+'</h3><p>'+impactEsc(tr(item.body))+'</p><div class="impact-pills">'+
  dashPill(made?dT('Fictional story','قصة خيالية'):'<bdi>'+impactEsc(item.source)+'</bdi>','book','teal')+impactReview(item)+'</div>';
}
function impactJoinPrompt(){
 if(state.online)return inote(dT('Weekly Impact sharing works in Circles that share one device. Your online Circle has its own weekly mission, the pantry.','مشاركة أثر الأسبوع متاحة في الحلقات التي تتشارك جهازًا واحدًا. لحلقتك عبر الإنترنت مهمتها الأسبوعية، وهي المخزن.'),'circle');
 return '<p>'+dT('This step is for a Circle. Create one or join one to share ideas, choose together and make a real difference.','هذه الخطوة للحلقات. أنشئ حلقة أو انضم إلى واحدة لتتبادلوا الأفكار وتختاروا معًا وتصنعوا أثرًا حقيقيًا.')+'</p>'+
  iactions(ibtn('create',t('create'),'gold','circle'),ibtn('join',t('join')),ibtn('circleMode',dT('How Circles work','كيف تعمل الحلقات')))+
  inote(dT('A Circle uses its own player profile. Your solo journey stays safe under Switch player.','للحلقة ملف لاعب مستقل. تبقى رحلتك الفردية محفوظة ضمن «تبديل اللاعب».'));
}
// A sponsor may give the campaign its own theme title. The lessons stay the reviewed ones.
const campaignTitle=c=>c?.title?.some(Boolean)?impactEsc(tr([c.title[0]||c.title[1],c.title[1]||c.title[0]])):'';
// How far the campaign is from each bonus, counted in people with a confirmed activity.
function campaignMilestones(c,result){
 const goals=(c.milestones||[]).filter(m=>m.bonus>0).sort((a,b)=>a.at-b.at);
 return goals.length?'<h3>'+dT('Milestone bonuses','مكافآت المحطات')+'</h3>'+goals.map((m,i)=>{
  const need=Math.max(1,Math.ceil(m.at*c.seats/100)),on=i<result.milestones;
  return '<div class="dash-progress-row"><span>'+dashNum(m.at+'%')+' · '+dashNum(Math.min(result.reached,need)+' / '+need)+' '+dT('people','شخص')+'</span><strong>'+(on?'✓ ':'')+'+'+impactRm(m.bonus)+'</strong></div>'+dashBar(result.reached/need*100,on?'teal':'gold');
 }).join(''):'';
}
// The label every screen that shows sponsor funding must carry.
const moneyPill=()=>dashPill(t('simulatedMoney'),'shield','plum sim');
const moneyNote=()=>'<p class="money-note" role="note">'+dashIcon('shield')+'<span>'+t('simulatedMoney')+'</span></p>';
// The live line: what taking part has done so far.
function impactLive(){
 if(state.online)return '';
 if(!state.club)return '<div class="impact-live"><span>'+dT('Your missions count toward this week’s theme. Join a Circle and they also unlock sponsor funding.','تُحتسب مهامك ضمن موضوع هذا الأسبوع. انضم إلى حلقة لتفتح أيضًا تمويل الراعي.')+'</span></div>';
 const {unlocked,pending}=impactEarned();
 return '<div class="impact-live"><strong>'+dT('Your participation unlocked ','مشاركتكم فتحت ')+impactRm(unlocked)+'</strong>'+
  (pending?'<span>'+impactRm(pending)+' '+dT('more is waiting for an organiser to confirm your Circle’s activity.','إضافية بانتظار أن تؤكد جهة منظمة نشاط حلقتكم.')+'</span>':'')+moneyPill()+'</div>';
}
// Shown with a mission's rewards, for the mission that was just paid.
function impactCreditLine(){
 const c=impactCredit;
 if(!c||!payout||c.payout!==payout)return '';
 const theme=impactTheme(c.theme),need=theme.learn.length;
 return '<div class="impact-credit"><p>'+dT('This mission counts toward this week’s theme: ','تُحتسب هذه المهمة ضمن موضوع هذا الأسبوع: ')+'<strong>'+impactEsc(tr(theme.title))+'</strong> · '+tr(impactSteps[0].label)+' '+dashNum(Math.min(c.learned,need)+' / '+need)+'</p>'+
  (c.added>0?'<p>'+dT('Sponsor funding added: ','تمويل الراعي المضاف: ')+'<strong>'+impactRm(c.added)+'</strong></p>':'')+impactLive()+labelButton('dashImpact',dT('See this week’s theme','اعرض موضوع هذا الأسبوع'),'','team')+'</div>';
}
function impactTracker(current,done){
 return '<div class="impact-steps" role="group" aria-label="'+dT('Five steps to documented impact','خمس خطوات نحو أثر موثّق')+'">'+impactSteps.map((step,i)=>
  '<button class="impact-step '+(done[i]?'done ':'')+(i===current?'current':'')+'" data-act="impactStep'+i+'"'+(i===current?' aria-current="step"':'')+'><span class="impact-step-mark">'+(done[i]?dashIcon('check'):i+1)+'</span><strong>'+tr(step.label)+'</strong>'+(done[i]?'<span class="impact-hidden">'+dT('Done','تم')+'</span>':'')+'</button>').join('')+'</div>';
}
function impactStepsDone(week){
 return state.club?impactProgress(impactSubmission(week)).done:[impactLearnDone(week),Boolean(impactMyIdea(week)),false,false,false];
}
function impactSuggestedStep(week){
 const sub=impactSubmission(week);
 if(!impactLearnDone(week)&&!sub?.chosen)return 0;
 if(!impactMyIdea(week)&&!sub?.chosen)return 1;
 if(!sub?.chosen)return 2;
 return sub.report&&!sub.returned?4:3;
}
function impactLearnView(week,theme){
 const mine=impactMyLearn(week),need=theme.learn.length,played=impactAdventures(week);
 return '<div class="dash-progress-row"><span>'+dT('Learning challenges','تحديات التعلّم')+'</span><strong>'+dashNum(Math.min(mine.length,need)+' / '+need)+'</strong></div>'+dashBar(mine.length/need*100,'teal')+
 '<div class="impact-item impact-adventure"><h3>'+dT('Adventure missions','مهام المغامرة')+' · '+dashNum(played)+'</h3><p>'+dT('Every mission you finish in Al-Jar, Al-Ilm or Al-Ard this week counts as one learning challenge.','كل مهمة تكملها هذا الأسبوع في الجار أو العلم أو الأرض تُحتسب تحدي تعلّم واحدًا.')+'</p>'+(week===weekKey()?iactions(ibtn('dashMissions',dT('Choose a mission','اختر مهمة'),'teal','map')):'')+'</div><div class="impact-stack">'+theme.learn.map((item,i)=>{
  const done=mine.includes(item.job.id);
  return '<div class="impact-item">'+impactStory(item)+'<div class="dash-progress-row"><span>'+dashIcon('puzzle')+impactEsc(tr(item.job.title))+'</span>'+
   (done?dashPill(dT('Solved','تم الحل'),'check','teal'):'')+'</div>'+(done?'':iactions(ibtn('impactLearn'+i,dT('Answer the challenge','أجب عن التحدي'),'gold','play')))+'</div>';
 }).join('')+'</div>'+(impactLearnDone(week)?iactions(ibtn('impactStep1',dT('Next: Apply','التالي: طبّق'),'gold','arrow')):'');
}
function impactApplyView(week,theme){
 if(!impactLearnDone(week))return '<p>'+dT('Finish Learn first, with the challenges there or with adventure missions. Then you can suggest an idea.','أكمل «تعلّم» أولًا بتحدياتها أو بمهام المغامرة، ثم يمكنك اقتراح فكرة.')+'</p>'+iactions(ibtn('impactStep0',dT('Go to Learn','اذهب إلى تعلّم'),'gold','book'));
 const idea=impactMyIdea(week),sub=impactSubmission(week);
 let html='<p>'+impactEsc(tr(theme.apply.prompt))+'</p>';
 if(idea)html+='<blockquote class="impact-quote" dir="auto">'+impactEsc(idea.text)+'</blockquote>'+iactions(ibtn('impactStep2',dT('Next: Share','التالي: شارك'),'gold','arrow'));
 else if(sub?.chosen)html+='<p>'+dT('Your Circle has already chosen its idea for this theme.','اختارت حلقتك فكرتها لهذا الموضوع.')+'</p>';
 else html+=inote(impactEsc(tr(theme.apply.example)))+ifield('impactIdea',dT('Your idea (up to 140 characters)','فكرتك (حتى 140 حرفًا)'),{max:140,long:true})+iactions(ibtn('impactIdeaSave',dT('Share my idea','شارك فكرتي'),'gold','check'));
 return html;
}
function impactShareView(week){
 if(!state.club)return impactJoinPrompt();
 const sub=impactSubmission(week);
 if(!impactCanReach(2,week))return '<p>'+dT('Add your own idea first. Then you can see and vote on every idea.','أضف فكرتك أولًا، ثم يمكنك رؤية كل الأفكار والتصويت عليها.')+'</p>'+iactions(ibtn('impactStep1',dT('Go to Apply','اذهب إلى طبّق'),'gold','spark'));
 const p=impactProgress(sub),mine=sub.votes[impactMemberKey()];
 const rows=sub.ideas.map((idea,i)=>{
  const count=Object.values(sub.votes).filter(id=>id===idea.id).length,picked=sub.chosen===idea.id;
  return '<button class="impact-idea'+((picked||(!sub.chosen&&mine===idea.id))?' on':'')+'" data-act="impactVote'+i+'" aria-pressed="'+(mine===idea.id)+'"'+(sub.chosen?' disabled':'')+'><span dir="auto">'+impactEsc(idea.text)+'</span><small><bdi>'+impactEsc(idea.name)+'</bdi> · '+dashNum(count)+' '+dT('votes','أصوات')+(picked?' · '+dT('Chosen','الفكرة المختارة'):'')+'</small></button>';
 }).join('');
 if(sub.chosen)return rows+iactions(ibtn('impactStep3',dT('Next: Collaborate','التالي: تعاون'),'gold','arrow'));
 const waiting=!p.done[0]?dT('Waiting for more members to finish Learn.','ننتظر أن يُكمل أعضاء آخرون خطوة «تعلّم».'):!p.done[1]?dT('Waiting for more ideas.','ننتظر مزيدًا من الأفكار.'):dT('Waiting for more votes.','ننتظر مزيدًا من الأصوات.');
 return '<p>'+dT('Choose the idea your Circle should carry out. You can change your vote until the Circle starts.','اختر الفكرة التي ستنفذها حلقتك. يمكنك تغيير صوتك حتى تبدأ الحلقة.')+'</p>'+rows+
  '<div class="dash-progress-row"><span>'+dT('Votes needed','الأصوات المطلوبة')+'</span><strong>'+dashNum(p.votes+' / '+p.need)+'</strong></div>'+dashBar(p.votes/p.need*100,'teal')+
  (p.ready?iactions(ibtn('impactStart',dT('Start the top idea','ابدأ الفكرة الأعلى تصويتًا'),'gold','play')):inote(waiting,'clock'))+
  (impactMembers().length>1?iactions(ibtn('profiles',dT('Pass to another player','مرّر الدور إلى لاعب آخر'),'ghost','circle')):'')+
  inote(dT('If votes are equal, the idea submitted first is chosen.','عند تساوي الأصوات تُختار الفكرة التي قُدّمت أولًا.'));
}
function impactCollaborateView(week){
 if(!state.club)return impactJoinPrompt();
 const sub=impactSubmission(week);
 if(!sub?.chosen)return '<p>'+dT('Your Circle needs to choose an idea first.','على حلقتك أن تختار فكرة أولًا.')+'</p>'+iactions(ibtn('impactStep2',dT('Go to Share','اذهب إلى شارك'),'gold','circle'));
 const idea=sub.ideas.find(x=>x.id===sub.chosen);
 let html='<span class="dash-eyebrow">'+dT('OUR INITIATIVE','مبادرتنا')+'</span><blockquote class="impact-quote" dir="auto">'+impactEsc(idea.text)+'</blockquote>';
 if(sub.report&&!sub.returned)return html+impactReportView(sub)+iactions(ibtn('impactStep4',dT('See confirmation','اعرض التوثيق'),'gold','arrow'));
 if(sub.returned)html+=inote(dT('The organiser asked for more detail. Please update the report and send it again.','طلبت الجهة المنظمة مزيدًا من التفاصيل. حدّثوا التقرير وأرسلوه من جديد.'),'bell');
 const old=sub.report||{};
 return html+'<p>'+dT('Carry out the idea, then tell the organiser what happened.','نفّذوا الفكرة، ثم أخبروا الجهة المنظمة بما حدث.')+'</p>'+
  ifield('impactWhat',dT('What did you do?','ماذا فعلتم؟'),{max:240,long:true,value:old.what})+
  '<div class="impact-pair">'+ifield('impactHelpers',dT('How many people helped?','كم شخصًا ساعد؟'),{max:5,number:true,value:old.helpers})+ifield('impactBenefit',dT('How many people benefited?','كم شخصًا استفاد؟'),{max:5,number:true,value:old.beneficiaries})+'</div>'+
  '<h3>'+dT('Evidence for the sponsor','دليل للراعي')+'</h3>'+impactPhotoField('impactPhoto',dT('Photo (optional)','صورة (اختيارية)'),impactPhoto||old.photo)+
  ifield('impactNote',dT('Short note the sponsor will read (optional)','ملاحظة قصيرة سيقرؤها الراعي (اختيارية)'),{max:160,long:true,value:old.note})+
  inote(dT('The sponsor sees this photo and note after an organiser confirms. Do not write names. Do not photograph children’s faces, and ask before you photograph anyone.','يرى الراعي هذه الصورة والملاحظة بعد تأكيد جهة منظمة. لا تكتبوا أسماء، ولا تصوّروا وجوه الأطفال، واستأذنوا قبل تصوير أي شخص.'),'shield')+
  iactions(ibtn('impactReport',dT('Mark as done and send','أكملنا المبادرة، أرسل التقرير'),'gold','check'));
}
const impactPhotoOk=data=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data||'');
const impactPhotoView=(data,alt=dT('Photo of the activity','صورة النشاط'))=>impactPhotoOk(data)?'<img class="impact-photo" src="'+data+'" alt="'+impactEsc(alt)+'">':'';
// A chosen file, or a drawn sample so that a presenter never has to look for one.
const impactPhotoField=(id,label,data)=>'<label class="impact-field"><span>'+label+'</span><input id="'+id+'" type="file" accept="image/*"></label>'+iactions(ibtn(id==='receiptPhoto'?'charitySample':'impactSample',dT('Use a sample picture','استخدم صورة نموذجية'),'ghost small','spark'))+'<div id="impactPreview">'+impactPhotoView(data,label)+'</div>';
function impactReportView(sub){
 const r=sub.report;
 return '<p dir="auto">'+impactEsc(r.what)+'</p><div class="impact-pills">'+dashPill(dashNum(r.helpers)+' '+dT('helped','ساعدوا'),'hands','teal')+dashPill(dashNum(r.beneficiaries)+' '+dT('benefited','استفادوا'),'heart','coral')+'</div>'+impactPhotoView(r.photo)+(r.note?'<p class="impact-small" dir="auto">'+impactEsc(r.note)+'</p>':'');
}
function impactVerifiedView(week){
 if(!state.club)return impactJoinPrompt();
 const sub=impactSubmission(week),sure=sub&&impactVerification(sub.id);
 if(!sure)return '<p>'+(impactCanReach(4,week)
  ?dT('Your report is with the organiser. The sponsor’s pledge unlocks only after they confirm the activity.','تقريركم لدى الجهة المنظمة. لا يُفتح تعهّد الراعي إلا بعد تأكيدها للنشاط.')
  :dT('A mosque or university organiser confirms your activity here, after your Circle sends its report.','هنا تؤكد جهة منظمة من مسجد أو جامعة نشاطكم بعد أن ترسل حلقتكم التقرير.'))+'</p>'+(showcaseMode?iactions(ibtn('sessionOpen',dT('Switch user','بدّل المستخدم'),'ghost','profile'))+inote(dT('In this demo, sign in as an organiser who is not in your Circle.','في هذه النسخة التجريبية، سجّل الدخول بصفة جهة منظمة ليست من حلقتكم.')):'');
 const entries=impactDb().ledger.filter(e=>e.record===sub.id);
 return '<div class="impact-pills">'+dashPill(dT('Verified','موثّق'),'shield','teal')+dashPill(dashNum(sure.at.slice(0,10)),'clock','gold')+'</div><p>'+dT('Confirmed by ','أكّدته ')+impactEsc(impactNamed(impactOrganisers,sure.by))+'</p>'+impactReportView(sub)+entries.map(impactUnlockLine).join('')+
  (entries.length?'':inote(dT('Your impact is documented. No sponsor budget was available for it.','أثركم موثّق، ولم تكن هناك ميزانية متاحة من راعٍ لدعمه.')));
}
const impactUnlockLine=entry=>'<div class="dash-impact-line">'+dashIcon('hands')+'<span>'+dT('Your Circle’s activity unlocked ','فتح نشاط حلقتكم ')+impactRm(entry.amount)+dT(' from ',' من ')+'<bdi>'+impactEsc(entry.sponsor)+'</bdi>'+dT(' for ',' لصالح ')+impactEsc(impactNamed(impactPartners,entry.charity))+'.</span></div>';
function impactTierBar(record){
 const level=!record||!record.challenges?0:!record.shared?1:!record.verified?2:3;
 const labels=[dT('Learn','تعلّم'),dT('Apply + Share','طبّق وشارك'),dT('Verified activity','نشاط موثّق')];
 return '<div class="impact-tiers">'+dashBar(level/3*100,'gold')+'<div class="impact-marks">'+labels.map((label,i)=>'<span class="'+(level>i?'on':'')+'"><b>'+(i+1)+'</b>'+label+'</span>').join('')+'</div></div>';
}
function impactSupport(theme,recordId){
 const campaigns=impactActiveCampaigns(theme),records=impactRecords(),record=records.find(r=>r.id===recordId);
 if(!campaigns.length)return icard(dT('SPONSOR SUPPORT','دعم الرعاة'),dT('No campaign this week','لا توجد حملة هذا الأسبوع'),'<p>'+dT('You can still learn, take part and document your impact.','ما زال بإمكانكم التعلّم والمشاركة وتوثيق أثركم.')+'</p>');
 return campaigns.map(c=>{
  const result=campaignUnlock(c,records),mine=result.byRecord[recordId];
  return icard(dT('THIS WEEK IS SUPPORTED BY','هذا الأسبوع بدعم من'),'<bdi>'+impactEsc(c.sponsor)+'</bdi>',
   (campaignTitle(c)?'<div class="impact-pills">'+dashPill(dT('Campaign theme: ','موضوع الحملة: ')+'<bdi>'+campaignTitle(c)+'</bdi>','spark','gold')+'</div>':'')+'<p><strong dir="auto">'+impactEsc(c.name)+'</strong></p><p dir="auto">'+impactEsc(c.goal)+'</p><div class="dash-progress-row"><span>'+dT('Unlocked by verified activities','فتحته الأنشطة الموثّقة')+'</span><strong>'+impactRm(result.unlocked)+' '+dT('of','من')+' '+impactRm(c.cap)+'</strong></div>'+dashBar(c.cap?result.unlocked/c.cap*100:0,'teal')+campaignMilestones(c,result)+
   (state.club?'<h3>'+dT('Your Circle','حلقتكم')+'</h3>'+impactTierBar(record)+(mine?.pending?'<p>'+impactRm(mine.pending)+' '+dT('is waiting for an organiser to confirm your activity.','بانتظار أن تؤكد الجهة المنظمة نشاطكم.')+'</p>':''):'')+
   '<div class="impact-pills">'+dashPill(dT('Sponsor’s pledge','تعهّد الراعي'),'coins','gold')+dashSimulated()+'</div>'+
   inote(dT('This is the sponsor’s pledge, kept in its own ledger. It is not your virtual points, and it is not money you donated.','هذا تعهّد من الراعي، ومسجّل في سجل خاص به. ليس من نقاطك الافتراضية ولا من مالٍ تبرعت به.')));
 }).join('');
}
function impactWeekPage(){
 const week=impactWeek(),theme=impactThemeFor(week),step=impactStep??impactSuggestedStep(week);
 const views=[()=>impactLearnView(week,theme),()=>impactApplyView(week,theme),()=>impactShareView(week),()=>impactCollaborateView(week),()=>impactVerifiedView(week)];
 const group=state.club?impactCircleRow(state.club).group:'x',custom=campaignTitle(impactActiveCampaigns(theme.id).findLast(c=>campaignTitle(c)));
 const choose=group?'':icard(dT('ABOUT YOUR CIRCLE','عن حلقتكم'),dT('Who is in your Circle?','من هم أعضاء حلقتكم؟'),'<p>'+dT('Sponsors see only the number of people in each group, never names.','لا يرى الرعاة إلا عدد الأشخاص في كل فئة، ولا تظهر لهم الأسماء أبدًا.')+'</p>'+iactions(...impactGroups.map((g,i)=>ibtn('impactGroup'+i,tr(g.label),'ghost small'))),'wide');
 return '<div class="impact-wide">'+impactLive()+'</div>'+choose+'<article class="dash-card impact-card main"><div class="dash-card-head"><div><span class="dash-eyebrow">'+(impactWeekOpen?dT('WEEK OF ','أسبوع ')+dashNum(week):dT('THIS WEEK’S THEME','موضوع هذا الأسبوع'))+'</span><h2>'+(custom?'<bdi>'+custom+'</bdi>':tr(theme.title))+'</h2>'+(custom?'<p>'+dT('Lessons: ','الدروس: ')+tr(theme.title)+'</p>':'')+'</div>'+dashIcon(theme.icon)+'</div>'+
  impactTracker(step,impactStepsDone(week))+'<div class="impact-body"><h3>'+dashNum(step+1)+' · '+tr(impactSteps[step].label)+'</h3>'+views[step]()+'</div>'+
  (impactWeekOpen?iactions(ibtn('impactThisWeek',dT('Back to this week','عد إلى هذا الأسبوع'))):'')+'</article><div class="impact-side">'+impactSupport(theme.id,'weekly:'+state.club+':'+week)+'</div>';
}
function impactRecordPage(){
 if(!state.club)return icard(dT('OUR RECORD','سجل حلقتنا'),dT('Impact is built together','الأثر نصنعه معًا'),impactJoinPrompt(),'wide');
 const db=impactDb(),rows=db.submissions.filter(r=>r.type==='weekly'&&r.circle===state.club).sort((a,b)=>b.week.localeCompare(a.week));
 const entries=db.ledger.filter(e=>e.circle===state.club);
 return icard(dT('OUR RECORD','سجل حلقتنا'),dT('Weekly initiatives','المبادرات الأسبوعية'),rows.length?rows.map(row=>{
  const done=impactProgress(row).done.filter(Boolean).length;
  return '<div class="impact-line"><div><strong>'+tr(impactTheme(row.theme).title)+'</strong><small>'+dashNum(row.week)+' · '+dashNum(done+' / 5')+' '+dT('steps','خطوات')+'</small></div>'+ibtn('impactOpen:'+row.week,dT('Open','افتح'),'ghost small')+'</div>';
 }).join(''):'<p>'+dT('Your first initiative will appear here.','ستظهر مبادرتكم الأولى هنا.')+'</p>','main')+
 icard(dT('SPONSOR PLEDGES','تعهّدات الرعاة'),dT('What your Circle unlocked','ما فتحته حلقتكم'),entries.length?entries.map(e=>impactUnlockLine(e)+'<p class="impact-small">'+(e.deliveredAt?dashPill(dT('Delivered','سُلّم'),'check','teal')+' '+dashNum(e.deliveredAt.slice(0,10)):dashPill(dT('Pledged','متعهَّد به'),'clock','gold'))+'</p>').join(''):'<p>'+dT('Nothing unlocked yet. Pledges open after an organiser confirms an activity.','لم يُفتح شيء بعد. تُفتح التعهّدات بعد أن تؤكد جهة منظمة نشاطكم.')+'</p>');
}
function impactLegacyPage(){
 const theme=impactTheme(impactLegacyOpen||impactThemeFor().id),project=impactLegacyProject(theme.id),legacy=theme.legacy;
 const pills='<div class="dash-filter-pills impact-choices impact-wide" role="group" aria-label="'+dT('Choose a theme','اختر موضوعًا')+'">'+impactThemes.map((x,i)=>'<button data-act="impactLegacyTheme'+i+'" class="'+(x===theme?'on':'')+'" aria-pressed="'+(x===theme)+'">'+tr(x.title)+'</button>').join('')+'</div>';
 const solved=state.club?Boolean(project?.members[impactMemberKey()]):state.impact.legacy.includes(legacy.job.id);
 const learn=icard(dT('1 · LEARN TOGETHER','١ · تعلّموا معًا'),impactEsc(tr(theme.title)),impactStory(legacy.story)+(solved?'<div class="impact-pills">'+dashPill(dT('Group challenge solved','حُلّ تحدي المجموعة'),'check','teal')+'</div>':iactions(ibtn('impactLegacyPlay',dT('Solve the group challenge','حلّ تحدي المجموعة'),'gold','play'))),'main');
 let teach='';
 const items=impactItems(theme.id),own=items.filter(x=>x.circle===state.club);
 if(!state.club)teach=icard(dT('2 · TEACH OTHERS','٢ · علّموا غيركم'),dT('Join a Circle to teach','انضم إلى حلقة لتعلّم غيرك'),impactJoinPrompt());
 else if(!solved)teach=icard(dT('2 · TEACH OTHERS','٢ · علّموا غيركم'),dT('Write a question for another Circle','اكتب سؤالًا لحلقة أخرى'),'<p>'+dT('Solve the group challenge first.','حلّ تحدي المجموعة أولًا.')+'</p>');
 else teach=icard(dT('2 · TEACH OTHERS','٢ · علّموا غيركم'),dT('Write a question for another Circle','اكتب سؤالًا لحلقة أخرى'),
  ifield('impactStoryText',dT('A short story (optional)','قصة قصيرة (اختيارية)'),{max:300,long:true})+ifield('impactQuestion',dT('Your question','سؤالك'),{max:140})+
  [0,1,2].map(i=>ifield('impactOption'+i,dT('Answer ','الإجابة ')+dashNum(i+1),{max:80})).join('')+
  ifield('impactCorrect',dT('Correct answer','الإجابة الصحيحة'),{choices:[0,1,2].map(i=>[i,String(i+1)]),value:'0'})+ifield('impactHint',dT('A helpful hint','تلميح مفيد'),{max:120})+
  iactions(ibtn('impactItemSave',dT('Send for review','أرسل للمراجعة'),'gold','check'))+inote(dT('Do not invent verses, hadith or historical facts. Give a source in the hint when you use one.','لا تختلق آيات أو أحاديث أو حقائق تاريخية. اذكر المصدر في التلميح إن استخدمت واحدًا.'),'shield')+
  own.map(x=>'<div class="impact-line"><div><strong dir="auto">'+impactEsc(x.title[0])+'</strong></div>'+impactStatus(x)+'</div>').join(''));
 const review=items.filter(x=>legacyReviewable(x,state.club)),play=items.filter(x=>legacyPlayable(x,state.club));
 const exchange=icard(dT('3 · EXCHANGE','٣ · تبادلوا'),dT('From other Circles','من حلقات أخرى'),
  (review.length?'<h3>'+dT('Please review','بانتظار مراجعتكم')+'</h3>'+review.map(item=>impactItemReview(item)).join(''):'')+
  (play.length?'<h3>'+dT('Ready to play','جاهزة للعب')+'</h3>'+play.map(x=>'<div class="impact-line"><div><strong dir="auto">'+impactEsc(x.title[0])+'</strong><small><bdi>'+impactEsc(x.circle)+'</bdi></small></div>'+ibtn('impactItemPlay:'+encodeURIComponent(x.id),dT('Play','العب'),'ghost small','play')+'</div>').join(''):'')+
  (review.length||play.length?'':'<p>'+dT('Approved questions from other Circles will appear here.','ستظهر هنا الأسئلة المعتمدة من الحلقات الأخرى.')+'</p>'),'main');
 const clubs=[...new Set(impactDb().submissions.filter(x=>!x.sample&&x.type!=='weekly'&&x.type!=='circle').map(x=>x.circle))].map(club=>({club,...legacyScore(club)})).sort((a,b)=>b.total-a.total);
 const board=icard(dT('LEGACY SCORE','نقاط الأثر الممتد'),dT('Knowledge passed on','معرفة انتقلت إلى غيرنا'),(clubs.length?clubs.map(x=>'<div class="impact-line"><div><strong><bdi>'+impactEsc(x.club)+'</bdi></strong><small>'+dashNum(x.approved)+' '+dT('approved questions','أسئلة معتمدة')+' · '+dashNum(x.reached)+' '+dT('Circles reached','حلقات وصلتم إليها')+' · '+dashNum(x.sessions)+' '+dT('sessions held','جلسات أُقيمت')+'</small></div>'+dashPill(dashNum(x.total),'star','gold')+'</div>').join(''):'<p>'+dT('No Circle has started a Legacy Challenge yet.','لم تبدأ أي حلقة تحدي الأثر الممتد بعد.')+'</p>')+inote(dT('One point for each approved question, Circle reached and session held.','نقطة لكل سؤال معتمد، ولكل حلقة وصلتم إليها، ولكل جلسة أُقيمت.')));
 return pills+learn+teach+exchange+(state.club?impactSession(project,own):'')+board+'<div class="impact-side">'+impactSupport(theme.id,impactLegacyId(theme.id))+'</div>';
}
const impactStatus=item=>item.status==='approved'?dashPill(dT('Approved','معتمد'),'check','teal'):item.status==='pending'?dashPill(dT('Waiting for review','بانتظار المراجعة'),'clock','gold'):dashPill(dT('Not approved','لم يُعتمد'),'','coral');
function impactItemReview(item,who='impact'){
 const id=encodeURIComponent(item.id);
 return '<div class="impact-item"><small><bdi>'+impactEsc(item.circle)+'</bdi></small><p dir="auto">'+impactEsc(item.prompt[0])+'</p><ol>'+item.items.map((option,i)=>'<li dir="auto">'+impactEsc(option[0])+(item.answer[0]===i?' ✓':'')+'</li>').join('')+'</ol>'+iactions(ibtn(who+'ItemApprove:'+id,dT('Approve','اعتمد'),'teal small','check'),ibtn(who+'ItemReject:'+id,dT('Do not approve','لا تعتمد'),'ghost small'))+'</div>';
}
function impactSession(project,own){
 const heading=dT('4 · SHARING SESSION','٤ · جلسة المشاركة');
 if(!own.some(x=>x.status==='approved'))return icard(heading,dT('Meet and pass it on','التقوا وانقلوا المعرفة'),'<p>'+dT('When one of your questions is approved, you can plan a session at a university or mosque.','عند اعتماد أحد أسئلتكم يمكنكم التخطيط لجلسة في جامعة أو مسجد.')+'</p>');
 const s=project?.session,sure=project&&impactVerification(project.id);
 if(s)return icard(heading,'<span dir="auto">'+impactEsc(s.place)+'</span>','<div class="impact-pills">'+dashPill(dashNum(s.date),'clock','gold')+dashPill(dashNum(s.expected)+' '+dT('expected','متوقعون'),'circle','teal')+(sure?dashPill(dT('Held and confirmed','أُقيمت وأُكّدت'),'shield','teal'):dashPill(dT('Waiting for the organiser','بانتظار الجهة المنظمة'),'clock','coral'))+'</div>'+impactDb().ledger.filter(e=>e.record===project.id).map(impactUnlockLine).join('')+(sure?'':iactions(ibtn('impactSessionEdit',dT('Change the plan','عدّل الموعد')))));
 return icard(heading,dT('Plan your session','خططوا لجلستكم'),ifield('impactDate',dT('Date','التاريخ'),{type:'date'})+ifield('impactPlace',dT('University or mosque','الجامعة أو المسجد'),{max:80})+ifield('impactExpected',dT('Expected attendees','عدد الحضور المتوقع'),{max:5,number:true})+iactions(ibtn('impactSessionSave',dT('Schedule session','حدد موعد الجلسة'),'gold','check')));
}
function impactTab(){
 if(impactOwner!==state){impactOwner=state;impactStep=null;impactWeekOpen='';impactDrafts={};impactPhoto=''}
 const modes=[['week',dT('This week','هذا الأسبوع')],['record',dT('Our record','سجلنا')],['support',dT('Sponsor support','دعم الرعاة')],['legacy',dT('Legacy Challenge','تحدي الأثر الممتد')]];
 const pages={week:impactWeekPage,record:impactRecordPage,legacy:impactLegacyPage,support:()=>impactSupport('','weekly:'+state.club+':'+weekKey())};
 return '<div class="dash-page-head"><div><p class="dash-kicker">'+dashIcon('hands')+'<span>'+dT('WEEKLY IMPACT','أثر الأسبوع')+'</span></p><h1>'+dT('From knowledge to real impact','من المعرفة إلى أثر حقيقي')+'</h1><p class="dash-sub">'+dT('Learn, act together, and document the good you do.','تعلّموا، واعملوا معًا، ووثّقوا ما تصنعونه من خير.')+'</p></div>'+
  '<div class="dash-filter-pills impact-choices" role="group" aria-label="'+dT('Weekly Impact sections','أقسام أثر الأسبوع')+'">'+modes.map(([id,label])=>'<button data-act="impactMode:'+id+'" class="'+(impactMode===id?'on':'')+'" aria-pressed="'+(impactMode===id)+'">'+label+'</button>').join('')+'</div></div><div class="impact-grid">'+pages[impactMode]()+'</div>';
}
function impactPage(next){
 if(next==='sponsor'||next==='login'){ui.className='dashScreen';return next==='login'?loginPage():sponsorPage()}
 return bankPanel();
}

// --------------------------------------------------------------- Actions
// Redraws keep the player's way back and their place on the page.
function impactRedraw(top=false,target=screen){
 const back=dashReturn,place=ui.scrollTop;
 if(target==='sponsor')show('sponsor');
 else{dashTab='dashImpact';show('dashboard');dashReturn=back}
 // Jump, do not glide: the dashboard scrolls smoothly by default.
 ui.scrollTo?.({top:top?0:place,behavior:'instant'});
 impactFocus();
}
const impactFocus=()=>(ui.querySelector('.impact-grid .dash-btn.gold')||ui.querySelector('.dash-filter-pills .on'))?.focus({preventScroll:true});
function impactBack(){
 if(screen==='impactQuiz'){impactQuiz=null;impactRedraw(true)}
 else show('home');
}
function impactPlay(job,context){
 impactQuiz=context;
 resetChallenge(job);show('impactQuiz');
}
// Player-written text is escaped here because bankPanel prints it as HTML.
const impactSafeJob=item=>({...item,title:item.title.map(impactEsc),prompt:item.prompt.map(impactEsc),hint:item.hint.map(impactEsc)});
function impactSolved(){
 const context=impactQuiz,key=impactMemberKey();
 impactQuiz=null;
 if(context.type==='learn'){
  const mine=impactPersonal(context.week);
  state.impact.themeWeek=context.week;
  if(!mine.learn.includes(challenge.id))mine.learn.push(challenge.id);
  const sub=impactSubmission(context.week,true);
  if(sub){
   sub.members[key]??={challenges:[]};
   if(!sub.members[key].challenges.includes(challenge.id))sub.members[key].challenges.push(challenge.id);
  }
  impactStep=0;
 }else if(context.type==='legacy'){
  const project=impactLegacyProject(context.theme,true);
  if(project)project.members[key]??={weeks:[weekKey()]};
  if(!state.impact.legacy.includes(challenge.id))state.impact.legacy.push(challenge.id);
 }else{
  const item=impactRow(context.id);
  if(item&&state.club&&!item.playedBy.includes(state.club)){item.playedBy.push(state.club);impactTouch(item)}
 }
 save();impactSave();reward();impactRedraw(true);
 notice(dT('Well done. Your progress is saved.','أحسنت. حُفظ تقدّمك.'));
}
function impactQuizAction(act){
 if(act==='play'){impactBack();return true}
 if(act==='hintJob'){clue=true;$('clue').innerHTML=tr(challenge.hint);return true}
 if(act==='check'){
  if(challenge.kind==='math')values=[impactNumber($('quantity').value)];
  if(values.length!==challenge.answer.length||!challenge.answer.every((v,i)=>v===values[i])){$('response').textContent=t('again');tone(175);return true}
  impactSolved();return true;
 }
 return /^(pick\d+|undo|hide)$/.test(act)&&bankAction(act);
}
const impactNeed=()=>{notice(dT('Please fill in every field correctly.','يرجى ملء كل الحقول بشكل صحيح.'));tone(175);return true};
function impactAction(act){
 if(screen==='impactQuiz'&&impactQuizAction(act))return true;
 if(sessionAction(act))return true;
 if(/^(sponsor|org|charity)/.test(act))return sponsorAction(act);
 if(act==='dashImpact'){
  if(state.hero===null){show('mode');return true}
  if(clearFinishedTale())save();
  impactStep=null;impactWeekOpen='';impactMode='week';tone(392);impactRedraw(true,'dashboard');impactPull();return true;
 }
 if(!act.startsWith('impact'))return false;
 tone(392);
 const week=impactWeek(),theme=impactThemeFor(week),key=impactMemberKey();
 const [name,raw='']=act.split(':'),id=decodeURIComponent(raw);
 const digit=Number(name.match(/\d+$/)?.[0]??-1);
 if(name==='impactMode'){impactMode=['week','record','support','legacy'].includes(id)?id:'week';impactRedraw(true);return true}
 if(name==='impactThisWeek'){impactWeekOpen='';impactStep=null;impactRedraw(true);return true}
 if(name==='impactOpen'){impactWeekOpen=id===weekKey()?'':id;impactMode='week';impactStep=null;impactRedraw(true);return true}
 if(/^impactStep\d$/.test(name)){impactStep=clamp(digit,0,4);impactRedraw();return true}
 if(/^impactLegacyTheme\d+$/.test(name)){impactLegacyOpen=impactThemes[digit]?.id||'';impactRedraw();return true}
 if(/^impactLearn\d+$/.test(name)){
  const item=theme.learn[digit];
  if(item)impactPlay(item.job,{type:'learn',week});
  return true;
 }
 if(/^impactGroup\d$/.test(name)&&state.club){
  const row=impactCircleRow(state.club,true);row.group=impactGroups[digit]?.id||'';impactTouch(row);impactSave();impactRedraw();return true;
 }
 if(name==='impactIdeaSave'){
  const text=ivalue('impactIdea').slice(0,140);
  if(!text)return impactNeed();
  if(!impactCanReach(1,week)||impactMyIdea(week)||impactSubmission(week)?.chosen)return true;
  const sub=impactSubmission(week,true);
  state.impact.ideas.push({week,theme:theme.id,text});
  if(sub)sub.ideas.push({id:'i'+(sub.ideas.length+1),by:key,name:state.name,text,at:impactNow()});
  iclear('impactIdea');save();impactSave();impactStep=2;tone(620);impactRedraw();return true;
 }
 if(/^impactVote\d+$/.test(name)){
  if(!impactCanReach(2,week))return true;
  const sub=impactSubmission(week,true),idea=sub.ideas[digit];
  if(!idea||sub.chosen)return true;
  sub.votes[key]=idea.id;state.impact.votes[week]=idea.id;
  save();impactSave();impactStep=2;impactRedraw();return true;
 }
 if(name==='impactStart'){
  if(!state.club||!impactProgress(impactSubmission(week)).ready)return true;
  const sub=impactSubmission(week,true);
  if(!sub.chosen)sub.chosen=impactWinner(sub).id;
  impactSave();impactStep=3;reward();impactRedraw();return true;
 }
 if(name==='impactReport'){
  const sub=impactSubmission(week);
  if(!sub?.chosen||(sub.report&&!sub.returned))return true;
  const what=ivalue('impactWhat').slice(0,240),helpers=impactNumber(ivalue('impactHelpers')),beneficiaries=impactNumber(ivalue('impactBenefit'));
  if(!what||!Number.isInteger(helpers)||helpers<1||!Number.isInteger(beneficiaries))return impactNeed();
  const photo=impactPhoto||sub.report?.photo||'';
  // forSponsor marks reports written after the form said that the sponsor sees photo and note.
  sub.report={what,helpers,beneficiaries,photo,note:ivalue('impactNote').slice(0,160),forSponsor:true,at:impactNow()};sub.returned=false;impactTouch(sub);
  // A full browser store must not lose the report: try again without the photo.
  if(!impactSave()&&photo){sub.report.photo='';impactSave();notice(dT('The report was saved without the photo because storage is full.','حُفظ التقرير دون الصورة لأن مساحة التخزين ممتلئة.'))}
  impactPhoto='';iclear('impactWhat','impactHelpers','impactBenefit','impactNote');impactStep=4;reward();impactRedraw();return true;
 }
 if(name==='impactSample'){impactShowPhoto(impactSampleBoard());return true}
 const open=impactTheme(impactLegacyOpen||impactThemeFor().id);
 if(name==='impactLegacyPlay'){impactPlay(open.legacy.job,{type:'legacy',theme:open.id});return true}
 if(name==='impactItemSave'){
  if(!impactLegacyProject(open.id)?.members[key])return true;
  const story=ivalue('impactStoryText').slice(0,300),question=ivalue('impactQuestion').slice(0,140),hint=ivalue('impactHint').slice(0,120);
  const options=[0,1,2].map(i=>ivalue('impactOption'+i).slice(0,80)),correct=Number(ivalue('impactCorrect')||0);
  if(!question||!hint||options.some(x=>!x)||new Set(options).size<3||![0,1,2].includes(correct))return impactNeed();
  const item=impactTouch({id:'item:'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),type:'legacy-item',kind:'decision',difficulty:'easy',
   title:bi(question,question),prompt:bi((story?story+' ':'')+question,(story?story+' ':'')+question),hint:bi(hint,hint),items:options.map(x=>bi(x,x)),answer:[correct],
   createdBy:state.name,circle:state.club,theme:open.id,status:'pending',reviewedBy:'',playedBy:[]});
  impactDb().submissions.push(item);state.impact.legacy.push(item.id);
  iclear('impactStoryText','impactQuestion','impactHint','impactOption0','impactOption1','impactOption2','impactCorrect');
  save();impactSave();impactRedraw();notice(dT('Sent for review.','أُرسل للمراجعة.'));return true;
 }
 if(name==='impactItemPlay'){
  const item=impactRow(id);
  if(item&&legacyPlayable(item,state.club))impactPlay(impactSafeJob(item),{type:'item',id});
  return true;
 }
 if(name==='impactItemApprove'||name==='impactItemReject'){
  const item=impactRow(id);
  if(item&&legacyReviewable(item,state.club)){item.status=name==='impactItemApprove'?'approved':'rejected';item.reviewedBy=state.club;impactTouch(item);impactSave();impactRedraw()}
  return true;
 }
 if(name==='impactSessionSave'){
  const date=ivalue('impactDate'),place=ivalue('impactPlace').slice(0,80),expected=impactNumber(ivalue('impactExpected'));
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!place||!Number.isInteger(expected)||expected<1)return impactNeed();
  if(!impactItems(open.id).some(x=>x.circle===state.club&&x.status==='approved'))return true;
  impactLegacyProject(open.id,true).session={date,place,expected};
  iclear('impactDate','impactPlace','impactExpected');impactSave();impactRedraw();return true;
 }
 if(name==='impactSessionEdit'){
  const project=impactLegacyProject(open.id);
  if(project?.session&&!impactVerification(project.id)){
   impactDrafts.impactDate=project.session.date;impactDrafts.impactPlace=project.session.place;impactDrafts.impactExpected=String(project.session.expected);
   project.session=null;impactTouch(project);impactSave();impactRedraw();
  }
  return true;
 }
 return true;
}
function impactShowPhoto(data){
 impactPhoto=data;
 if($('impactPreview'))$('impactPreview').innerHTML=impactPhotoView(data);
}
// Sample pictures are drawn here, and say on their face that they are samples.
function impactDraw(paint){
 const paper=document.createElement?.('canvas');
 if(!paper?.getContext)return '';
 paper.width=480;paper.height=320;
 const ctx=paper.getContext('2d');
 paint(ctx);
 ctx.fillStyle='#7b2747';ctx.fillRect(0,286,480,34);ctx.fillStyle='#fff';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.direction='ltr';
 ctx.fillText('SAMPLE · نموذج',240,309);
 return paper.toDataURL('image/jpeg',.72);
}
// Four scenes: a meal, a reading evening, planting, and food boxes.
const impactSampleBoard=(tone=0)=>impactDraw(ctx=>{
 const scene=tone%4;
 ctx.fillStyle=['#f2c98a','#a9d3c4','#e9b7a0'][tone%3];ctx.fillRect(0,0,480,320);
 ctx.fillStyle='#8a4b30';ctx.fillRect(30,190,420,22);ctx.fillRect(60,212,18,74);ctx.fillRect(402,212,18,74);
 [80,160,240,320,400].forEach((x,i)=>{
  const colour=['#1f6f70','#c4703f','#6b3b5c'][(i+tone)%3];ctx.fillStyle=colour;
  if(scene===0){
   ctx.beginPath();ctx.arc(x,168,27,0,Math.PI);ctx.fill();ctx.fillRect(x-27,160,54,9);
   ctx.fillStyle='#fff8e6';ctx.beginPath();ctx.ellipse(x,160,27,7,0,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#fff8e6';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,140);ctx.quadraticCurveTo(x+12,124,x,108);ctx.stroke();
  }else if(scene===1){
   ctx.fillRect(x-24,112,48,78);ctx.fillStyle='#fff8e6';ctx.fillRect(x-14,126,28,6);ctx.fillRect(x-14,138,28,6);ctx.fillRect(x+18,116,4,70);
  }else if(scene===2){
   ctx.fillRect(x-20,158,40,32);ctx.fillStyle='#2f7a45';
   for(const [dx,dy] of [[-14,-10],[14,-10],[0,-28]]){ctx.beginPath();ctx.ellipse(x+dx,150+dy,13,18,0,0,Math.PI*2);ctx.fill()}
  }else{
   ctx.fillStyle='#c79a5f';ctx.fillRect(x-30,136,60,54);ctx.fillStyle=colour;ctx.fillRect(x-5,136,10,54);ctx.fillRect(x-30,136,60,6);
  }
 });
 ctx.fillStyle='#1b2440';ctx.font='bold 26px sans-serif';ctx.textAlign='center';ctx.direction='ltr';ctx.fillText(['Community meal','Reading evening','Planting day','Food boxes'][scene],240,58);
});
const impactSampleReceipt=(amount,date,from)=>impactDraw(ctx=>{
 ctx.fillStyle='#cdb994';ctx.fillRect(0,0,480,320);ctx.fillStyle='#fffdf6';ctx.fillRect(96,14,288,266);
 ctx.fillStyle='#2a211d';ctx.textAlign='center';ctx.direction='ltr';ctx.font='bold 25px monospace';ctx.fillText('RECEIPT',240,52);
 ctx.font='13px monospace';ctx.fillText(from,240,78,270);ctx.fillText(date,240,100);
 ctx.fillRect(116,114,248,2);ctx.textAlign='left';ctx.font='15px monospace';
 ['Staple food','Cooking supplies','Delivery'].forEach((x,i)=>ctx.fillText(x,120,142+i*26));
 ctx.fillRect(116,212,248,2);ctx.font='bold 22px monospace';ctx.fillText('TOTAL',120,246);ctx.textAlign='right';ctx.fillText('RM '+amount,360,246);
});
// Photos are shrunk in the browser until the stored text is under 120 KB, so that a
// browser's small store has room for a whole campaign of evidence.
async function impactReadPhoto(file){
 if(!file||!file.type.startsWith('image/'))return;
 try{
  const image=await createImageBitmap(file);
  let size=800,data='';
  do{
   const scale=Math.min(1,size/Math.max(image.width,image.height)),paper=document.createElement('canvas');
   paper.width=Math.max(1,Math.round(image.width*scale));paper.height=Math.max(1,Math.round(image.height*scale));
   paper.getContext('2d').drawImage(image,0,0,paper.width,paper.height);
   data=paper.toDataURL('image/jpeg',.72);size*=.75;
  }while(data.length>120*1024&&size>120);
  impactShowPhoto(data);
 }catch{notice(dT('This photo could not be opened.','تعذّر فتح هذه الصورة.'))}
}

// ------------------------------------------------------------ Cloud sync
// Optional. Without Supabase, a signed-in user and a row in impact_roles,
// everything stays in this browser. Photos and sample data are never sent.
const impactSent={};
let impactPulled=false;
async function impactAccount(){
 const cloud=window.rawiyaCloud;
 if(!cloud)return null;
 const {data}=await cloud.auth.getSession();
 // Guests of an online Circle have no impact role.
 if(!data?.session||data.session.user.is_anonymous)return null;
 const {data:roles,error}=await cloud.from('impact_roles').select('role,circle').eq('user_id',data.session.user.id);
 if(error)throw error;
 return roles?.length?{cloud,...roles[0]}:null;
}
async function impactPush(){
 if(!window.rawiyaCloud||showcaseMode)return;
 try{
  const account=await impactAccount();
  if(!account)return;
  const {cloud,role,circle}=account,db=impactDb();
  const send=async(table,rows,stamp,write)=>{
   for(const row of rows){
    const mark=table+row.id,version=stamp(row);
    if(impactSent[mark]===version)continue;
    const {error}=await write(row);
    if(error)console.warn('Impact sync',table,error.message);else impactSent[mark]=version;
   }
  };
  const plain=row=>row.report?.photo?{...row,report:{...row.report,photo:''}}:row;
  if(role==='sponsor')await send('impact_campaigns',db.campaigns.filter(c=>!c.sample),c=>c.updated,c=>cloud.from('impact_campaigns').upsert({id:c.id,cap:c.cap,data:c}));
  if(role==='member'||role==='organiser')await send('impact_submissions',db.submissions.filter(r=>!r.sample&&(role==='organiser'||r.circle===circle||r.type==='legacy-item')),r=>r.updated,r=>cloud.from('impact_submissions').upsert({id:r.id,type:r.type,circle:r.circle,data:plain(r)}));
  if(role==='organiser'){
   await send('impact_verifications',db.verifications.filter(v=>!v.sample),v=>v.at,v=>cloud.from('impact_verifications').upsert({id:v.id,circle:v.circle,data:v},{onConflict:'id',ignoreDuplicates:true}));
   const samples=db.campaigns.filter(c=>c.sample).map(c=>c.id);
   await send('impact_ledger',db.ledger.filter(e=>!samples.includes(e.campaign)),e=>e.at,e=>cloud.from('impact_ledger').upsert({id:e.id,campaign_id:e.campaign,verification_id:e.record,amount:e.amount,data:e.receipt?{...e,receipt:{...e.receipt,photo:''}}:e},{onConflict:'id',ignoreDuplicates:true}));
  }
  if(role==='charity')await send('impact_ledger',db.ledger.filter(e=>e.deliveredAt),e=>e.deliveredAt,e=>cloud.from('impact_ledger').update({delivered_at:e.deliveredAt,delivered_by:e.deliveredBy}).eq('id',e.id));
 }catch(error){console.warn('Impact sync is offline',error)}
}
async function impactPull(){
 if(impactPulled||!window.rawiyaCloud||showcaseMode)return;
 impactPulled=true;
 try{
  const account=await impactAccount();
  if(!account){impactPulled=false;return}
  const db=impactDb();
  for(const name of impactTables){
   const {data,error}=await account.cloud.from('impact_'+name).select(name==='ledger'?'data,delivered_at,delivered_by':'data');
   if(error){console.warn('Impact sync',name,error.message);continue}
   for(const {data:row,delivered_at,delivered_by} of data){
    if(!row?.id)continue;
    if(name==='ledger'&&delivered_at){row.deliveredAt=delivered_at;row.deliveredBy=delivered_by||''}
    const at=db[name].findIndex(x=>x.id===row.id),local=db[name][at];
    if(at<0)db[name].push(row);
    else if(name==='ledger'?row.deliveredAt&&!local.deliveredAt:(row.updated||'')>(local.updated||'')){
     if(local.report?.photo&&row.report&&!row.report.photo)row.report.photo=local.report.photo;
     db[name][at]=row;
    }
   }
  }
  try{localStorage.setItem(impactKey,JSON.stringify(db))}catch{notice(t('offline'))}
  const typing=document.activeElement?.classList?.contains('impact-input');
  if(!typing&&(screen==='sponsor'||(screen==='dashboard'&&dashTab==='dashImpact')))impactRedraw();
 }catch(error){impactPulled=false;console.warn('Impact sync is offline',error)}
}

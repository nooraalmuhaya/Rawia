'use strict';
// Demo sign-in: pick a named person, and the interface keeps to that person's role.
// It lives in localStorage and has no password. It shows how the roles are separated
// in a presentation. It is not security: anyone at this browser can pick anyone.
Object.assign(STORY,{
 signIn:bi('Demo sign-in','دخول تجريبي'),
 myConsole:bi('Open my console','افتح لوحتي')
});
const sessionRoles=[
 {id:'player',icon:'circle',label:bi('Player','لاعب'),does:bi('Learns, plays missions and acts with a Circle.','يتعلّم ويلعب المهام ويعمل مع حلقته.')},
 {id:'organiser',icon:'shield',label:bi('Organiser','جهة منظمة'),does:bi('Confirms community activities, but never for their own Circle.','تؤكد الأنشطة المجتمعية، لكن ليس لحلقتها أبدًا.')},
 {id:'charity',icon:'heart',label:bi('Charity','جهة خيرية'),does:bi('Records deliveries and attaches the receipt.','تسجّل التسليم وترفق الإيصال.')},
 {id:'sponsor',icon:'star',label:bi('Sponsor','راعٍ'),does:bi('Creates campaigns and reads the impact report.','ينشئ الحملات ويطّلع على تقرير الأثر.')}
];
// org is the organisation the person speaks for: an organiser or a charity partner id.
const sessionPeople=[
 {id:'huda',role:'organiser',org:'mosque',name:bi('Huda','هدى')},
 {id:'faris',role:'organiser',org:'campus',name:bi('Faris','فارس')},
 {id:'mariam',role:'charity',org:'kitchen',name:bi('Mariam','مريم')},
 {id:'idris',role:'charity',org:'books',name:bi('Idris','إدريس')},
 {id:'salma',role:'charity',org:'relief',name:bi('Salma','سلمى')},
 {id:'daniel',role:'sponsor',org:'',name:bi('Daniel','دانيال')}
];
const sessionKey=demoMode?'rawiya.demo.session.v1':showcaseMode?'rawiya.showcase.session.v1':'rawiya.session.v1';
// Read every time, so a change of user in another tab takes effect here at once.
function sessionUser(){
 let id='';
 try{id=JSON.parse(localStorage.getItem(sessionKey))?.user||''}catch{}
 if(id==='player')return {id,role:'player',org:'',name:[playerName(state),playerName(state)]};
 return sessionPeople.find(p=>p.id===id)||null;
}
function sessionSet(id){
 try{if(id)localStorage.setItem(sessionKey,JSON.stringify({user:id}));else localStorage.removeItem(sessionKey);return true}
 catch{notice(t('offline'));return false}
}
const sessionStaff=()=>{const user=sessionUser();return user&&user.role!=='player'?user:null};
const sessionRole=user=>sessionRoles.find(r=>r.id===user.role);
const sessionOrg=user=>user.role==='organiser'?impactNamed(impactOrganisers,user.org):user.role==='charity'?impactNamed(impactPartners,user.org):user.role==='sponsor'?dTr(circleConfig.sponsor):'';
// An organiser belongs to a Circle when they said so, or when a member carries their name.
function sessionOwnCircle(club,user=sessionUser()){
 if(user?.role!=='organiser')return false;
 const same=name=>user.name.some(x=>x.toLowerCase()===String(name).trim().toLowerCase());
 return (impactCircleRow(club).staff||[]).includes(user.id)||impactMembers(club).some(p=>same(p.name));
}
function loginPage(){
 const now=sessionUser(),card=(act,symbol,name,note,on)=>'<button class="login-card'+(on?' on':'')+'" data-act="'+act+'" aria-pressed="'+Boolean(on)+'"><span class="row-ico">'+symbol+'</span><span class="row-text"><strong>'+name+'</strong><small>'+note+'</small></span></button>';
 const players=journey.profiles.filter(p=>p.hero!==null&&!sessionPeople.some(x=>x.name.includes(p.name))).slice(0,5);
 const group=role=>{
  const cards=role.id==='player'
   ?(players.length?players.map(p=>card('session:player:'+p.id,dashAvatar((p.hero?1:0)*4,'sm'),dashWho(p),'<bdi>'+escapeText(groupName(p))+'</bdi>',now?.role==='player'&&p===state)).join(''):card('session:player',dashIcon(role.icon),dT('New player','لاعب جديد'),dT('Create a journey','أنشئ رحلة'),false))
   :sessionPeople.filter(p=>p.role===role.id).map(p=>card('session:'+p.id,dashIcon(role.icon),tr(p.name),sessionOrg(p),now?.id===p.id)).join('');
  return '<section class="dash-card impact-card login-role"><h2>'+dashIcon(role.icon)+tr(role.label)+'</h2><p>'+tr(role.does)+'</p><div class="login-cards">'+cards+'</div></section>';
 };
 return consoleShell(t('signIn'),dT('DEMO SIGN-IN','دخول تجريبي'),dT('Who is using Rawiya?','من يستخدم راوية؟'),dT('Pick a person. You will see only what their role allows.','اختر شخصًا، وسترى ما يسمح به دوره فقط.'),
  (demoMode?'':icard(dT('PRESENTING?','هل تقدّم عرضًا؟'),showcaseMode?dT('The demo is loaded','حُمّل العرض'):dT('Fill the app with one click','املأ التطبيق بنقرة واحدة'),'<p>'+dT('A campaign called Knowledge for Good with RM 5,000 and 500 seats, three Circles, confirmed activities and delivery receipts. Your own saves stay as they are.','حملة «المعرفة من أجل الخير» بميزانية RM 5,000 و500 مقعد، وثلاث حلقات، وأنشطة موثّقة وإيصالات تسليم. يبقى حفظك الخاص كما هو.')+'</p><div class="impact-pills">'+moneyPill()+'</div>'+iactions(ibtn('sessionLoad',showcaseMode?dT('Start the demo again','ابدأ العرض من جديد'):dT('Load demo','حمّل العرض'),showcaseMode?'ghost':'gold','play')),'wide'))+sessionRoles.map(group).join('')+'<div class="impact-wide">'+inote(dT('This is a demo without passwords. The choice is kept in this browser.','هذا عرض تجريبي بلا كلمات مرور، ويُحفظ الاختيار في هذا المتصفح.'),'shield')+(now?iactions(ibtn('sessionOut',dT('Sign out','تسجيل الخروج'))):'')+'</div>');
}
function sessionAction(act){
 if(!act.startsWith('session'))return false;
 tone(392);
 if(act==='sessionOpen'){show('login');ui.scrollTop=0;return true}
 if(act==='sessionOut'){sessionSet('');show('home');return true}
 if(act==='sessionLoad'||act==='sessionClear'){showcaseLoad(act==='sessionLoad');return true}
 const [,who='',profile='']=act.split(':');
 if(who==='player'){
  if(!sessionSet('player'))return true;
  receiptFor='';impactPhoto='';
  if(profile)switchPlayer(profile);
  return state.hero===null?(show('mode'),true):dashShow('dashHome');
 }
 if(sessionPeople.some(p=>p.id===who)&&sessionSet(who)){sponsorForm=false;receiptFor='';impactPhoto='';show('sponsor');ui.scrollTop=0;impactPull()}
 return true;
}

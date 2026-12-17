const siteNames=words('Central Courtyard|Residential Streets|Old Market|Community Garden|Riverside Bridge|Elder’s House|Community Centre','الساحة المركزية|الدروب السكنية|السوق القديم|حديقة الحيّ|جسر النهر|بيت الجار المسنّ|مركز الحيّ');
const residentNames=words('Si Omar · Neighbour|Naima · Shopkeeper|Ilyas · Kite flyer|Amina · Gardener|Youssef · Tile maker|Hiba · Volunteer','السي عمر · جارنا|نعيمة · بائعة الفاكهة|إلياس · صاحب الطائرة|أمينة · بستانية|يوسف · صانع الزليج|هبة · متطوّعة');
const greetings=words('My neighbours leave letters at the stalls. Could you bring today’s post?|We weigh every order by hand. Will you collect the brass weights?|The wind took my kite ribbon. Can you bring it back?|I need another pouch of seeds for the canal beds.|A tile for my next mosaic is ready for collection.|Could you fetch a meal basket for our volunteers?','يترك جيراني الرسائل عند الباعة. هل تحضر بريد اليوم؟|نزن كل طلب بأيدينا. هل تحضر أثقال الميزان؟|أطارت الريح شريط طائرتي. هل تعيده لي؟|أحتاج كيس بذور آخر لأحواض القناة.|هناك بلاطة جاهزة للوحتي المقبلة. هل تحضرها؟|هل تحضر سلة طعام لمتطوّعينا؟');
const parcels=words('Letters|Brass weights|Kite ribbon|Seeds|Zellige tile|Meal basket','رسائل|أثقال نحاسية|شريط الطائرة|بذور|بلاطة زليج|سلة طعام');
const medals=words('A safe doorstep|Keeper of the light|Friend of the neighbourhood|Seven landmarks|Helping hand|Puzzle artisan','عتبة آمنة|حارس النور|صديق الحيّ|سبعة معالم|يد العون|صانع الحلول');
Object.assign(STORY,{
 daily:bi('Daily errands','مشاوير اليوم'),dailyEnd:bi('Thank you. Come back tomorrow for another errand.','شكرًا لك. عد غدًا لمشوار جديد.'),
 fetch:bi('Collect','اجمع'),deliver:bi('Return to','عد إلى'),cancelJob:bi('Resume main mission','تابع المهمة الرئيسية'),
 explored:bi('Explored','مكتشف'),unknownPlace:bi('Unexplored','غير مكتشف'),lockedArea:bi('Locked','مغلق'),
 unlockedAt:bi('Complete mission','أكمل المهمة'),find:bi('Visit','زُر'),residents:bi('Neighbours','الجيران'),location:bi('Location','المكان'),
 hearts:bi('Health','الصحة'),rest:bi('Rest in the courtyard','استرح في الساحة'),food:bi('Share a snack · 3 coins','تناول وجبة · ٣ عملات'),restText:bi('Take a break to restore your hearts. Your progress is safe.','خذ استراحة لتستعيد قلوبك. تقدّمك محفوظ.'),
 seedsPlanted:bi('Tap all three seedlings to water them.','اضغط على الشتلات الثلاث لسقيها.'),waterHint:bi('Look for dry soil under each leaf.','ابحث عن التربة الجافة تحت الأوراق.'),
 discovery:bi('Discovered','اكتشفت'),reminder:bi('Talk to a neighbour for today’s errand.','تحدث مع أحد الجيران لمشوار اليوم.'),
 districtExit:bi('Northern gate','الباب الشمالي'),safeHome:bi('Back to the courtyard','العودة إلى الساحة')
});
const residentMission=[0,3,1,5];
const residentSpots=[8,16,21,12,17,20];
const dailyTargets=[0,1,2,5,4];
const deliveryStops=[[813,652],[759,304-rise],[1112,370-rise],[335,712-rise],[1360,815],[303,377-rise],[1195,855-rise]];
const today=()=>new Date().toISOString().slice(0,10);
const dailyStage=targets.length;
addStop('fountain');
let talking=0,watered=0,lastWrite=0,latestPosition='';
function defaults(p){
  p.health??=4;p.found??=[0];p.daily??={};p.history??=[];p.badges??=[];
  p.id??=newId();p.tales??={};p.tale??='';p.seen??=[];
  if(!p.journal){
    // Older saves kept only ids, so their first entries carry no date.
    p.journal=p.done.map(id=>({at:'',type:'mission',id}));
    for(const h of p.history)p.journal.push(h.errand!=null?{at:h.date,type:'errand',id:h.errand}:{at:h.date,type:'place',id:h.place});
  }
  p.impact??={themeWeek:'',steps:{},ideas:[],votes:{},legacy:[]};
  p.side??=-1;p.intros??={};
  p.unlockedWorlds??=['jar'];p.worldNews??=[];p.worldProgress??={};p.activeWorld??='jar';
  p.notifications??=true;p.world='al-jar';p.area??=0;
  if(p.run&&p.run.date!==today())p.run=null;
  return p;
}
function unlockBadges(p){
  const unlocked=[p.done.includes('house'),p.done.includes('lantern'),mainJobs.every(j=>p.done.includes(j.id)),p.found.length===7,Object.keys(p.daily).length>0,sideJobs.every(j=>p.done.includes(j.id)),
    p.stage>0,p.done.includes('market'),p.done.includes('garden'),p.journal.some(e=>e.type==='weekly'),
    taleCount(p,'knowledge')>=2,p.stage>=8,taleCount(p,'story')>=3,['jar','ilm','ard'].every(w=>taleCount(p,'',w)>0),
    p.journal.some(e=>e.type==='harvest'),p.journal.some(e=>e.type==='vote')];
  unlocked.forEach((on,i)=>{if(on&&!p.badges.includes(i)){p.badges.push(i);jot(p,'badge',i)}});
}
function restoreFeet(stage){
  const p=state.position;
  return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&safe(p,stage)?p:spawn[stage];
}
function trackJourney(pos){
  if(screen!=='play'||!state||state.hero===null)return;
  state.position=[...pos];
  let closest=Infinity,index=0;
  districtSites.forEach(([x,y,needed],i)=>{
    const d=distance(pos,[x,y]);
    if(d<closest&&state.stage>=needed){closest=d;index=i}
  });
  state.area=index;
  if(closest<123&&!state.found.includes(index)){
    state.found.push(index);state.history.push({date:today(),place:index});jot(state,'place',index);
    if(state.notifications)notice(t('discovery')+' · '+tr(siteNames[index]));
    save();
  }
  const stamp=pos.join(',');
  if(stamp!==latestPosition&&Date.now()-lastWrite>1250){
    lastWrite=Date.now();latestPosition=stamp;save();
  }
}
function lifeBar(){
  return '<span class="hearts" aria-label="'+t('hearts')+' '+state.health+'/4">'+[0,1,2,3].map(i=>'<span class="'+(i>=state.health?'empty':'')+'">'+icon('heart')+'</span>').join('')+'</span>';
}
function missionMeter(){
  const amount=taleWalking()?talePercent():reading()?bookPercent():state.run?(state.run.carry?50:0):side>=0?0:state.stage===endStage?100:(state.stage%4)*25;
  return '<span class="meter" role="progressbar" aria-label="'+t('missions')+'" aria-valuenow="'+amount+'"><i style="width:'+amount+'%"></i></span>';
}
function dayStop(){
  const run=state.run;
  if(!run)return;
  const s=residentSpots[run.who];
  const goal=run.carry?approach[s]:deliveryStops[run.place];
  targets[dailyStage]=run.carry?targets[s]:goal;
  approach[dailyStage]=goal;
  spawn[dailyStage]=goal;
}
function meetResident(q,p,walk){
  if(state.stage<8)return false;
  if(p[1]<gateY&&q[1]>gateY-80&&Math.abs(q[0]-770)<110){walk([775,393]);return true}
  if(p[1]>=gateY&&q[1]<350&&Math.abs(q[0]-770)<85){walk([769,697-rise]);return true}
  const who=neighbours.findIndex(([x,y,n,h])=>Math.abs(q[0]-x)<39&&q[1]>y-rise-h&&q[1]<y-rise+22);
  if(who<0)return false;
  visitResident(who,walk);return true;
}
function visitResident(who,walk=world.walkTo){
  const index=residentSpots[who],required=who===3?12:who===5?20:8;
  if(state.stage<required){notice(t('lockedArea')+' · '+t('unlockedAt')+' '+required/4);return}
  if(distance(targets[viewStage()],targets[index])<8){world.travel();return}
  walk(approach[index],()=>{
    if(distance(world.state.p,approach[index])<30){talking=who;show('talk')}
  });
}
function dailyObjective(){
  const r=state.run;
  return r.carry?t('deliver')+' '+tr(residentNames[r.who]):t('fetch')+' '+tr(parcels[r.who])+' · '+tr(siteNames[r.place]);
}
function resolveDaily(){
  const r=state.run;
  if(!r.carry){r.carry=true;dayStop();save();tone(620);show('play');notice(tr(parcels[r.who]));return}
  if(state.daily[r.who]!==today()){
    state.daily[r.who]=today();
    payout={...balance.rewards.errand};pay(state,payout,'errand',r.who);
    state.history.push({date:today(),errand:r.who});reward();
  }
  challenge={title:parcels[r.who]};state.run=null;save();show('receipt');
}
function areaPanel(next){
  if(next==='talk'){
    const done=state.daily[talking]===today();
    return panel(tr(residentNames[talking]),portrait(12+talking)+'<p>'+ (done?t('dailyEnd'):tr(greetings[talking]))+'</p>'+
      (done?btn('play','back','','play'):btn('dailyAccept','agree','gold','missions')),'play','conversation');
  }
  if(next==='water')return panel(tr(bank.garden.title),'<p>'+t('seedsPlanted')+'</p><div class="beds">'+[0,1,2].map(i=>'<button class="cell" aria-pressed="'+Boolean(watered&(1<<i))+'" aria-label="'+t('gardenLabel')+' '+(i+1)+'" data-act="water'+i+'">'+icon('plant')+'</button>').join('')+'</div>'+btn('waterHint','hintBtn')+'<p id="clue"></p>','play');
  if(next==='rest')return panel(t('hearts'),lifeBar()+'<p>'+t('restText')+'</p>'+btn('restWalk','rest','gold','atlasMap')+(state.coins>=3?btn('snack','food','','bag'):'') ,'play');
}
function areaAction(act){
  if(act==='dailyAccept'&&screen==='talk'){
    const places=dailyTargets.filter(i=>i!==[5,2,1,3,1,6][talking]);
    const place=places[(Math.floor(Date.now()/86400000)+talking)%places.length];
    setSide(-1);state.tale='';state.run={who:talking,date:today(),place,carry:false};dayStop();save();show('play');return true;
  }
  if(act==='cancelJob'){state.run=null;state.tale='';setSide(-1);save();show('play');return true}
  if(/^talk\d$/.test(act)){show('play');visitResident(+act.at(-1));return true}
  if(/^site\d$/.test(act)){
    const i=+act.at(-1);
    if(state.stage>=districtSites[i][2]){show('play');world.walkTo(deliveryStops[i])}
    return true;
  }
  if(act==='waterHint'){ $('clue').textContent=t('waterHint');return true }
  if(screen==='water'&&/^water[0-2]$/.test(act)){
    watered|=1<<Number(act.at(-1));tone(420+watered*46);
    if(watered===7){state.stage++;save();show('play')}else show('water');
    return true;
  }
  if(act==='snack'&&state.coins>=3){state.coins-=3;state.health=4;save();show('play');return true}
  if(act==='restWalk'){
    show('play');world.walkTo(deliveryStops[0],()=>{state.health=4;save();show('play');tone(662)});return true;
  }
  return false;
}
function listResidents(){
  if(state.stage<8)return '';
  return '<h3>'+t('daily')+'</h3><p>'+t('reminder')+'</p>'+residentNames.map((name,i)=>{
    if(state.stage<(i===3?12:i===5?20:8))return '';
    return labelButton('talk'+i,(state.daily[i]===today()?'✓ ':'')+tr(name),'','team');
  }).join('');
}
function areaMap(){
  const onTop=state.position?.[1]<gateY;
  const here=state.position||spawn[state.stage];
  const target=targets[viewStage()];
  const markers=(upper)=>{
    const mark=(a,sym,color)=>((a[1]<gateY)===upper?'<g transform="translate('+a[0]+' '+(a[1]+(upper?rise:0))+')"><circle r="54" fill="'+color+'" stroke="#ffdea2" stroke-width="9"/><text y="24" text-anchor="middle" font-size="74" fill="white">'+sym+'</text></g>':'');
    return '<svg class="chart '+(upper?'north':'south')+'" viewBox="0 0 1536 1024"><path d="'+(upper?'M768 975V360H335V690M768 360H1195M768 745L870 836H1230':'M770 310V580L360 561M770 580L1160 472M770 580L1210 700L1400 851')+'" fill="none" stroke="#ffe3a0" stroke-width="15" stroke-dasharray="23 13"/>'+
      districtSites.map(([x,y,need],i)=>mark([x,y],state.stage<need?'×':state.found.includes(i)?String(i+1):'?',state.stage<need?'#27273a':'#14676a')).join('')+
      (state.stage>=8?neighbours.map(([x,y])=>mark([x,y-rise],'•','#613850')).join(''):'')+
      props.slice(storyCast,castStart).map(([x,y])=>mark([x,y],'•','#613850')).join('')+mark([489,565],'•','#613850')+mark(here,'◆','#194077')+(viewStage()===endStage?'':mark(target,'!','#ae3641'))+'</svg>';
  };
  return markers(onTop)+markers(!onTop)+'<p>◆ '+t('location')+'　• '+t('residents')+'　! '+t('missions')+'</p>'+
    (searching()?labelButton('travel',bookObjective(),'gold','book'):viewStage()===endStage?'':btn('pursue','goHere','gold','missions'))+
    siteNames.map((site,i)=>{
      const locked=state.stage<districtSites[i][2];
      return '<button class="landmark" '+(locked?'disabled':'data-act="site'+i+'"')+'><span>'+ (i+1)+' · '+tr(site)+'</span><small>'+(locked?t('lockedArea')+' · '+t('unlockedAt')+' '+districtSites[i][2]/4:t(state.found.includes(i)?'explored':'unknownPlace'))+'</small></button>';
    }).join('')+listResidents();
}

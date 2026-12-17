'use strict';
const $=id=>document.getElementById(id);
const ui=$('ui'), tools=$('tools'), canvas=$('world'), game=$('game');
const names=['elder','market','door','bridge','elder','market','lamp','arch'];
const goals=['meet','collect','repair','cross','returnHome','keyGoal','lightGoal','archGoal'];
let storage=true;
const journey=loadJourney();
let state=journey.profiles[journey.active]||player(null,1,true);
let screen='home',turns=[],world,context,timer,locked=false;
const t=(name,n=12)=>westernDigits(STORY[name][state.lang]).replace('%d',n);
// The puzzle to open next when it belongs to a story or the Book of Ihsan.
let openJob=null,lastBackup=0;
const icons={
  heart:'<path d="M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z"/>',
  plant:'<path fill="#75a562" d="M12 20v-8C5 13 2 9 2 4c7 0 10 3 10 8 0-6 4-8 10-8 0 5-3 9-10 8M4 20h16"/>',
  gear:'<path d="M10 2h4l1 3 3 1 3 1-1 4 2 3-3 3-1 3-4-1-2 3-3-3-4 1-1-4-2-2 2-4-1-3 4-1z"/><circle cx="12" cy="12" r="3"/>',
  atlasMap:'<path d="M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3zM8 2v17M16 5v17"/><path stroke="#a54d34" d="m10 9 4 4m0-4-4 4"/>',
  missions:'<rect x="4" y="4" width="16" height="18" rx="3"/><rect x="9" y="2" width="6" height="4" rx="1" fill="#ffdb8c"/><path d="m8 13 3 3 5-6"/>',
  team:'<circle cx="12" cy="7" r="4"/><path d="M5 21v-3a7 7 0 0 1 14 0v3zM4 5a4 4 0 0 0 0 7l-3 5M20 5a4 4 0 0 1 0 7l3 5"/>',
  bag:'<path d="M9 6V4a3 2 0 0 1 6 0v2M4 20v-9a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v9q0 2-2 2H6q-2 0-2-2Z" fill="#cf8d55"/><path d="M7 21v-7h10v7M8 10h8M12 14v2"/>',
  log:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 2v20M11 7h6m-6 4h5m-5 4h3"/>',
  gem:'<path fill="#60deea" stroke="#d9ffff" d="M2 9l5-6h10l5 6-10 12z"/><path stroke="#187ea2" d="M3 9h18M12 4 8 9l4 11 4-11z"/>',
  play:'<path fill="currentColor" stroke="none" d="M5 3Q5 1 7 2L21 11Q22 12 21 13L7 22Q5 23 5 21Z"/>',
  book:'<path d="M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21"/>',
  sound:'<path d="M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16M19 4Q26 12 19 20"/>',
  mute:'<path d="M3 9H7L12 5V19L7 15H3Z M16 9L22 15M22 9L16 15"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12H21"/>',
  full:'<path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/>',
  paused:'<path stroke-width="4" d="M8 5V19M16 5V19"/>',
  close:'<path d="M5 5L19 19M19 5L5 19"/>',
  star:'<path d="M12 1L15.2 4.4H19.6V8.8L23 12L19.6 15.2V19.6H15.2L12 23L8.8 19.6H4.4V15.2L1 12L4.4 8.8V4.4H8.8Z"/><circle cx="12" cy="12" r="4"/>',
  lock:'<rect x="5" y="10" width="14" height="10" rx="2.2"/><path d="M8 10V7.8a4 4 0 0 1 8 0V10"/>'
};
const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
const btn=(act,label,kind='',symbol='')=>'<button class="btn '+kind+'" data-act="'+act+'">'+(symbol?icon(symbol):'')+'<span>'+t(label)+'</span></button>';
const tool=(id,sym,label=id)=>'<button class="tool" data-act="'+id+'" title="'+t(label)+'" aria-label="'+t(label)+'">'+icon(sym)+'</button>';
function save(){
  defaults(state);checkWorldUnlocks(state);unlockBadges(state);
  try{
    // Every ten minutes the previous good save is kept as a spare copy.
    if(Date.now()-lastBackup>600000){
      if(readJourney(profilesKey))localStorage.setItem(backupKey,localStorage.getItem(profilesKey));
      lastBackup=Date.now();
    }
    localStorage.setItem(profilesKey,JSON.stringify(journey));storage=true;
  }
  catch{storage=false;notice(t('offline'))}
}
function notice(msg){
  clearTimeout(timer);$('notice').textContent=msg;
  timer=setTimeout(()=>$('notice').textContent='',3800);
}
function tone(freq=440,delay=0){
  if(!state.sound||!window.AudioContext)return;
  context??=new AudioContext();
  if(context.state==='suspended')context.resume();
  const osc=context.createOscillator(),gain=context.createGain(),start=context.currentTime+delay;
  osc.frequency.value=freq;osc.connect(gain);gain.connect(context.destination);
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.085,start+.015);
  gain.gain.exponentialRampToValueAtTime(.0001,start+.61);osc.start(start);osc.stop(start+.63);
}
// A soft scuff of filtered noise, far quieter than the interface tones.
let scuff;
function footstep(run){
  if(!state.sound||!context||context.state!=='running')return;
  if(!scuff){
    scuff=context.createBuffer(1,Math.floor(context.sampleRate*.07),context.sampleRate);
    const data=scuff.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**3;
  }
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=scuff;source.playbackRate.value=.85+Math.random()*.3;
  filter.type='lowpass';filter.frequency.value=run?1050:760;gain.gain.value=run?.075:.045;
  source.connect(filter);filter.connect(gain);gain.connect(context.destination);source.start();
}
function reward(){
  [392,494,587,784].forEach((f,i)=>tone(f,.105*i));
  world?.celebrate?.();
}
const map=new Image(),atlas=new Image(),upperMap=new Image(),residents=new Image();
upperMap.src='art/upper.png';residents.src='art/residents.png';
map.src='art/al_jar.png';atlas.src='art/atlas.png';
const storyfolk=new Image();storyfolk.src='art/storyfolk.png';
const ready=Promise.all([storyfolk.decode(),map.decode(),atlas.decode(),upperMap.decode(),residents.decode()]).then(async()=>{world=await makeWorld(canvas,map,atlas,interact);return true}).catch(error=>{console.error(error);return false});
function portrait(n){
  const [x,y,w,h]=bounds[n];
  return '<svg class="portrait" viewBox="'+[x,y,w,h].join(' ')+'" aria-hidden="true"><defs><clipPath id="crop'+n+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath></defs><image clip-path="url(#crop'+n+')" width="'+(n>=18?1254:1536)+'" height="'+(n>=18?1254:1024)+'" href="'+(n>=18?storyfolk.src:n>=12?'art/residents.png':'art/atlas.png')+'"/></svg>';
}
function title(){
  const mark=state.lang
    ? '<span class="arabic-logo"><img class="wordmark" src="art/rawiya-ar.svg" alt="راوية"></span>'
    : '<span class="arabic-logo english-mark"><img class="wordmark" src="art/rawiya-en.svg" alt="Rawiya"></span>';
  return '<div class="brand"><h1>'+mark+'</h1><p>'+t('subtitle')+'</p></div>';
}
const panel=(heading,body,close='back',extra='')=>'<section class="panel '+extra+'">'+(close?tool(close,'close','close'):'')+'<h2>'+heading+'</h2>'+body+'</section>';

const tabs=['atlasMap','missions','team','bag','log'];
function dock(){
  return '<nav class="dock">'+tabs.map(id=>'<button data-act="'+id+'">'+icon(id)+'<span>'+t(id)+'</span>'+((id==='missions'&&state.stage<endStage)||(id==='team'&&circleAlerts().length)?'<b aria-hidden="true">!</b>':'')+'</button>').join('')+'</nav>';
}
function toolbar(){
  const lang='<button class="tool locale" data-act="language">'+icon('globe')+t('language')+'</button>';
  tools.innerHTML=(screen==='home'?lang:'')+tool('audio',state.sound?'sound':'mute')+
    (screen==='play'?tool('pause','paused','paused'):screen==='home'&&document.fullscreenEnabled?tool('full','full'):'');
  if(!['play','home'].includes(screen))tools.innerHTML='';
  tools.querySelector('[data-act=audio]')?.setAttribute('aria-pressed',state.sound);
}
function show(next,reset=false){
  const prev=screen;
  defaults(state);rollover(state);currentProgress=state.stage;dayStop();bookStop();syncTale();
  if(next!=='bank')openJob=null;
  if(settleAll())save();
  if(harvestNews){harvestNews=false;notice(dT('Impact Goal reached! Your Circle unlocked a Harvest.','بلغتم هدف الأثر! فتحت حلقتك حصادًا جديدًا.'))}
  if(prev==='play'&&next!=='play'&&world?.state?.p){state.position=[...world.state.p];save()}
  if(next==='change'&&prev!=='change')draft={hero:state.hero,name:state.name,club:''};
  if(next==='dashboard'&&prev!=='dashboard')dashReturn=prev;
  screen=next;document.documentElement.lang=state.lang?'ar':'en';
  document.documentElement.dir=state.lang?'rtl':'ltr';
  game.dataset.screen=next;
  const scene=tabs.includes(next)||['play','pause','dialog','reward','finish','puzzle','lights','bank','receipt','talk','water','rest','ihsan'].includes(next)||
    (next==='tale'&&Boolean(world)&&activeTale()?.world==='jar');
  canvas.hidden=!scene;$('dusk').hidden=scene;
  canvas.setAttribute('aria-label',t('district'));ui.className=['dashboard','demo'].includes(next)?'dashScreen':next;toolbar();
  if(next!=='play'){world?.stop();if(scene)world?.still(viewStage())}
  let html='';
  if(next==='worldIntro')html=worldIntroPage();
  else if(next==='ihsan')html=bookPanel();
  else if(next==='tale')html=talePage();
  else if(next==='demo')html=demoPage();
  else if(impactScreens.includes(next))html=impactPage(next);
  else if(['talk','water','rest'].includes(next))html=areaPanel(next);
  else if(next==='onlineCreate'||next==='onlineJoin')html=onlinePage(next);
  else if(['profiles','mode','circleMode','create','join'].includes(next)){
    html=setupPage(next);
  }else if(next==='home'){
    html='<section class="menu">'+title()+'<div class="actions">'+(state.hero===null?'':btn('begin','resumeJourney','gold','play')+'<p class="menu-where">'+escapeText(playerName(state))+' · '+dashNext().place+'</p>')+
      (state.hero===null?'':btn('dashboard','dashboard','','star'))+
      btn('mode','fresh',state.hero===null?'gold':'','play')+(journey.profiles.length>1?btn('profiles','switchUser','','team'):'')+btn('help','help','plain','book')+btn('sponsorOpen','sponsorConsole','plain','team')+'</div></section>'+demoBanner();
  }else if(next==='help'){
    html=panel(t('help'),[['move','explore'],['act','tap'],['solve','hint']].map(([a,b])=>'<h3>'+t(a)+'</h3><p>'+t(b)+'</p>').join('')+btn('back','back','gold','close'));
  }else if(next==='choose'||next==='change'){
    const who=draft||{hero:0,name:''};
    html=panel(t('choose'),avatarPicker(who.hero??0,'hero')+'<label class="entry">'+dT('Display name','الاسم الظاهر')+'<input id="heroName" maxlength="22" dir="auto" autocomplete="off" placeholder="'+dT('Type a name','اكتب اسمًا')+'" value="'+impactEsc(who.name||'')+'"></label><p role="alert" id="problem"></p>'+btn('heroGo',next==='choose'?'start':'saveHero','gold','play'),'back','who-panel');
  }else if(next==='pause'){
    html=panel(t('pause'),summary()+btn('play','resume','gold','play')+btn('resumeExit','dashboard','','star')+btn('change','change','','team')+btn('language','language','','globe')+btn('home','menu','','book'),'play');
  }else if(next==='dashboard'){
    html=dashboardPage();
  }else if(next==='play'){
    const s=state.stage;
    const hasGoal=viewStage()!==endStage;
    const questTag=hasGoal?'<button type="button" class="quest" data-act="travel" title="'+t('go')+'">':'<div class="quest">';
    html=questTag+'<div class="avatar" aria-hidden="true">'+portrait(state.hero*4)+'</div><small>'+t('district')+' · '+(taleWalking()?tr(activeTale().title):reading()?tr(bookTitle):state.run?t('daily'):side>=0?t(side===sideJobs.length?'weekly':'extras'):s===endStage?t('finished'):tr(activeJob().title))+'</small><strong>'+objective()+'</strong>'+missionMeter()+(hasGoal?'</button>':'</div>')+currency();
    if(hasGoal&&!searching())html+='<button id="marker" data-act="travel" aria-label="'+objective()+'" title="'+objective()+'"><span>!</span></button>';
    html+=dock();
    world.start(viewStage(),state.hero,reset,false);
  }else if(tabs.includes(next)){
    html=info(next);
  }else if(next==='dialog'||next==='reward'){
    const win=next==='reward',night=state.stage>=4,market=!win&&state.stage%4===1;
    if(state.stage>=8){
      const line=storyText(),step=state.stage%4;
      html=panel(tr(activeJob().title),(step===0?portrait(12+residentMission[Math.floor(state.stage/4)-2]):'')+'<p>'+tr(line[step===0?0:4])+'</p>'+btn('confirm',step===0?'agree':['packBread','takeSeeds','takeList','takeNotes'][Math.floor(state.stage/4)-2],'gold',step===0?'play':'bag'),'play','conversation');
    }else if(night){
      const image=market?'<div class="key-art" aria-hidden="true"><svg viewBox="0 0 100 100" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"><circle cx="68" cy="31" r="21"/><path d="M53 46L15 84M25 74L36 85M36 63L43 70"/></svg></div>':portrait(win?9:8);
      html=panel(t(win?'restored':market?'market':'elder'),image+(win?receipt():'')+'<p>'+t(win?'lightStory':market?'keyFound':'favour')+'</p>'+btn('confirm',win?'next':market?'getKey':'yesLight','gold'),win?'':'play','conversation');
    }else
    html=panel(t(win?'reward':market?'market':'elder'),portrait(market?11:8)+(win?receipt():'')+'<p>'+t(win?'thanks':market?'crate':'request')+'</p>'+btn('confirm',win?'next':market?'take':'accept','gold')+(!market&&!win&&!state.book?.finished?bookInvite():'') ,win?'':'play','conversation');
  }else if(next==='bank'){
    resetChallenge(openJob||activeJob());html=bankPanel();
  }else if(next==='receipt'){
    html=panel(t('doneJob'),'<p>'+tr(challenge.title)+'</p>'+receipt()+summary()+btn('play','continueJob','gold','play')+(circleAlerts().length?labelButton('dashVote',dT('Open the Circle vote','افتح تصويت الحلقة'),'','team'):''),'play');
  }else if(next==='lights'){
    html=lightPanel();
  }else if(next==='puzzle'){
    turns=STORY.turns.slice();locked=false;
    html=panel(t('title'),'<p>'+t('puzzle')+'</p><div class="tiles" dir="ltr">'+turns.map((_,i)=>'<button data-act="tile'+i+'" aria-label="'+t('tile')+' '+(i+1)+'"><img alt="" src="art/tile.svg"><span>'+(i+1)+'</span></button>').join('')+'</div><small>'+t('tip')+'</small>'+btn('hintPuzzle','hintBtn')+'<p id="clue"></p>','play','puzzlebox');
  }else if(next==='finish'){
    const s=state.stage,chain=currentQuest(),doneChapters=s>0&&s%4===0?Math.min(chapterCount,s/4):0,nextChapter=doneChapters&&doneChapters<chapterCount?mainJobs[doneChapters]:null;
    html=panel(t('finished'),'<p>'+(s===4?t('done'):s===8?t('lit'):tr(errandsText[s/4-3][6]))+'</p>'+(s>8?receipt():'')+summary()+'<p>'+t(storage?'saved':'offline')+'</p>'+
      (doneChapters?'<p class="finish-chapter">'+dT('Chapter ','الفصل ')+doneChapters+dT(' complete.',' مكتمل.')+(nextChapter?' '+dT('Next chapter: ','الفصل التالي: ')+escapeText(tr(nextChapter.title))+' — '+dT('A new part of the story is ready.','جزء جديد من القصة جاهز.'):'')+'</p>':'')+
      worldUnlockNotice()+
      (s===endStage?'<p class="finish-complete">'+dT('All six chapters are complete. Keep exploring the side quests, or finish any main story missions you left.','اكتملت الفصول الستة. واصل استكشاف المهام الجانبية، أو أكمل مهام القصة الرئيسية التي تركتها.')+'</p>':'')+
      (chain?'<div class="finish-next">'+labelButton('questNext',dT('Next main quest: ','المهمة الرئيسية التالية: ')+questName(chain),'gold','play')+'</div>':'')+
      btn('play',s===4?'onward':s===endStage?'walk':'continueJob',chain?'':'gold','play')+btn('home','menu','','book'),'');
  }else if(next==='loading')html=panel(t('loading'),'','');
  else html=panel(t('loadError'),btn('retry','retry','gold'),'');
  ui.innerHTML=html;
  if(next==='dashboard'&&prev!=='dashboard')ui.scrollTop=0;
  if(next==='bank'&&challenge.id==='chimes')challenge.answer.forEach((note,i)=>tone(330+note*66,i*.4));
  if(next==='puzzle')paintTiles();
  if(next==='lights')drawLights();
  if(next!=='play'&&prev!==next)ui.querySelector('.cell,.amount,.entry input,.gold,.hero')?.focus({preventScroll:true});
}
function paintTiles(){
  ui.querySelectorAll('.tiles img').forEach((el,i)=>el.style.transform='rotate('+90*([0,1,3,2][i]+turns[i])+'deg)');
}
function turn(i){
  if(screen!=='puzzle'||locked)return;
  turns[i]++;paintTiles();tone(440+40*i);
  if(turns.every(v=>v%4===0)){
    locked=true;payout=grant(state,bank.house,journey.profiles);state.stage=3;save();reward();ui.querySelector('.tiles').classList.add('solved');
    setTimeout(()=>{locked=false;show('reward')},720);
  }
}
function interact(){
  if(screen!=='play'||!world.ready())return;
  tone(494);
  if(taleWalking()){taleArrive();return}
  if(reading()){show('ihsan');return}
  if(state.run){resolveDaily();return}
  if(side>=0){show(state.health?'bank':'rest');return}
  if(!state.health&&state.stage>=8&&state.stage%4===2){show('rest');return}
  if(state.stage===endStage)return;
  if(state.stage%4===3){
    if(state.stage>=8)payout=grant(state,activeJob(),journey.profiles);
    state.stage++;save();show('finish');reward();
  }else if(state.stage>=8&&state.stage%4===2)show('bank');
  else show(state.stage===6?'lights':state.stage===2?'puzzle':'dialog');
}
async function enter(){
  restoreSide();clearFinishedTale(state);syncTale();show('loading');show(await ready?'play':'error',true);
}
function heroDraft(){
  const name=cleanName($('heroName')?.value);
  if(draft)draft.name=name;
  return name;
}
function back(){
  if(locked)return;
  if(screen==='play')show('pause');
  else if(impactScreens.includes(screen))impactBack();
  else if(screen==='tale'||(screen==='bank'&&openJob?.tale))taleAction('taleLeave');
  else if(screen==='worldIntro')show(introReturn);
  else if(screen==='dashboard')show(demoMode?'demo':dashReturn==='pause'?'pause':'home');
  else if(screen==='change')show('pause');
  else if(screen==='onlineCreate'||screen==='onlineJoin')onlineAction('onlineBack');
  else if(screen==='bank'&&challenge?.book)show('ihsan');
  else if(tabs.includes(screen)||['dialog','pause','reward','finish','puzzle','lights','bank','receipt','talk','water','rest','ihsan'].includes(screen))show('play');
  else if(['mode','circleMode','profiles','create','join','choose','help'].includes(screen))show('home');
}
function action(act){
  if(locked)return;
  if(onlineAction(act)||taleAction(act)||demoAction(act)||impactAction(act)||questAction(act))return;
  if(bookAction(act)||areaAction(act)||jobAction(act))return;
  if(dashAction(act))return;
  if(screen==='lights'){
    if(/^switch[0-8]$/.test(act)){toggleLight(+act.at(-1));return}
    if(act==='resetLight'){litMask=initialLights;drawLights();return}
    
  }
  if(act.startsWith('tile')){turn(+act.at(-1));return}
  if(act==='audio'){state.sound=!state.sound;save();if(screen==='dashboard')show('dashboard');else toolbar();tone();return}
  if(act==='full'){
    const promise=document.fullscreenElement?document.exitFullscreen():game.requestFullscreen();
    promise.catch(()=>tools.querySelector('[data-act=full]')?.remove());return;
  }
  if(act==='travel'){world.travel();return}
  tone(392);
  if(act==='language'){if(['choose','change'].includes(screen))heroDraft();state.lang=1-state.lang;save();show(screen)}
  else if(act==='begin'){if(state.hero===null)show('mode');else if(activeTale())openTale();else if(!worldSeen('jar'))showWorldIntro('jar',{returnTo:'home'});else enter()}
  else if(act==='hero0'||act==='hero1'){
    // Choosing a picture never changes the name that was typed.
    heroDraft();
    if(!draft||!['choose','change'].includes(screen))return;
    draft.hero=+act.at(-1);
    show(screen);
  }else if(act==='heroGo'){
    const name=heroDraft(),problem=screen==='change'?(name?renamePlayer(state,name):''):draft?.club?canJoin(journey.profiles,draft.club,name,draft.create):'';
    if(problem){$('problem').textContent=t(problem);return}
    if(screen==='choose'){
      if(!draft)return;
      state=player(draft.hero??0,state.lang,state.sound,draft.club,name);
      journey.active=journey.profiles.push(state)-1;
      defaults(state);restoreSide();memberKey(state);circleOf(state);
      draft=null;save();
      if(!worldSeen('jar'))showWorldIntro('jar',{returnTo:'home'});else enter();
    }else{state.hero=draft.hero;draft=null;save();onlineProfile(state);show('play')}
  }else if(act==='back')back();
  else if(act==='retry')location.reload();
  else if(act==='confirm'){
    if(screen==='dialog'){state.stage++;save()}
    show('play');
  }else show(act);
}
game.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-act]');if(b)action(b.dataset.act);
});
const bindings={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',ShiftLeft:'run',ShiftRight:'run'};
window.addEventListener('keydown',e=>{
  if(['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)&&e.key!=='Escape')return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(screen==='play'&&bindings[e.code]){e.preventDefault();world.keys.add(bindings[e.code]);return}
  if(e.repeat)return;
  if(e.key==='Escape')back();
  if(e.code==='KeyE'||e.key.toLowerCase()==='e'){
    if(screen==='play')action('travel');
    else if(screen==='finish')action('play');
    else if(['dialog','reward'].includes(screen))action('confirm');
  }
  if(screen==='tale'&&/^(Digit|Numpad)[1-3]$/.test(e.code))action('taleAnswer'+(+e.code.at(-1)-1));
  if(screen==='lights'&&/^(Digit|Numpad)[1-9]$/.test(e.code))toggleLight(+e.code.at(-1)-1);
  if(screen==='puzzle'){
    const digit=/^(Digit|Numpad)[1-4]$/.test(e.code)?e.code.slice(-1):e.key;
    if(/^[1-4]$/.test(digit))turn(+digit-1);
  }
});
window.addEventListener('keyup',e=>world?.keys.delete(bindings[e.code]));
window.addEventListener('pagehide',()=>{if(screen==='play'&&world?.state){state.position=[...world.state.p];save()}});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  if(screen==='play')show('pause');
  if(state.hero!==null)save();
});
// Older saves gain an id, a journal and their Circle's lasting points here. Nothing is
// written until the player does something.
journeyLive=true;
for(const p of journey.profiles){defaults(p);clearFinishedTale(p)}
{
  const older=new Set(journey.profiles.filter(p=>!p.seeded).map(circleId));
  for(const p of journey.profiles){memberKey(p);circleOf(p)}
  for(const id of older)circleUnlock(journey.circles[id]);
}
restoreSide();
show(demoMode?'demo':'home');
onlineRefresh();

// A move toggles the selected lamp and its orthogonal neighbours.
// Toggling twice cancels, so every solution is a subset of nine moves.
const switches=Array.from({length:9},(_,i)=>{
  let mask=0;
  for(let j=0;j<9;j++)
    if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1)mask|=1<<j;
  return mask;
});
const allLit=511;
const initialLights=allLit^switches[0]^switches[4]^switches[7];
let litMask=initialLights;
function bestMove(mask){
  let best=10,choice=-1;
  for(let set=1;set<=511;set++){
    let trial=mask,count=0,first=-1;
    for(let i=0;i<9;i++)if(set&(1<<i)){
      if(first<0)first=i;
      trial^=switches[i];count++;
    }
    if(trial===allLit&&count<best){choice=first;best=count}
  }
  return choice;
}
function lightPanel(){
  litMask=initialLights;
  const lantern='<svg viewBox="0 0 64 80" aria-hidden="true"><g stroke="currentColor" stroke-width="3" stroke-linejoin="round"><circle cx="32" cy="8" r="5" fill="none"/><path d="M9 28L32 12L55 28L49 31V59L55 62L32 75L9 62L15 59V31Z" fill="#854329"/><path d="M15 30H49V60H15Z" class="glass"/><path d="M24 30V60M40 30V60M10 28H54M10 62H54" fill="none"/></g><path class="flame" d="M32 32Q35 42 38 46Q41 57 32 58Q21 55 28 44Z"/></svg>';
  const cells=switches.map((_,i)=>'<button aria-label="'+t('lamp')+' '+(i+1)+'" data-act="switch'+i+'">'+lantern+'<small>'+(i+1)+'</small></button>').join('');
  return panel(t('night'),'<p>'+t('switches')+'</p><div class="lamps" dir="ltr">'+cells+'</div><strong id="lit-count" role="status"></strong><div class="lamp-actions">'+btn('hintPuzzle','hintBtn')+btn('resetLight','resetLight')+'</div><p id="clue"></p>','play','lamp-panel');
}
function drawLights(hint=-1){
  const cells=ui.querySelectorAll('.lamps button');
  cells.forEach((el,i)=>{
    el.setAttribute('aria-pressed',String(Boolean(litMask&(1<<i))));
    el.classList.toggle('suggest',i===hint);
  });
  $('lit-count').textContent=t('lightCount',litMask.toString(2).split('1').length-1);
  if(hint>=0)cells[hint]?.focus();
}
function toggleLight(i){
  if(locked||screen!=='lights'||i<0||i>=9)return;
  litMask^=switches[i];drawLights();tone(370+35*i);
  if(litMask===allLit){
    locked=true;payout=grant(state,bank.lantern,journey.profiles);state.stage=7;save();reward();
    setTimeout(()=>{locked=false;show('reward')},820);
  }
}


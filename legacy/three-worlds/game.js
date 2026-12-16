'use strict';
const $=id=>document.getElementById(id);
const ui=$('ui'), tools=$('tools'), canvas=$('world'), game=$('game');
const names=['elder','market','door','bridge','elder','market','lamp','arch','scribe','pages','desk','gate','farmer','pipes','well','gate'], goals=['meet','collect','repair','cross','returnHome','keyGoal','lightGoal','archGoal','findScribe','findPages','sortPages','leaveCity','findFarmer','findPipes','waterTrees','visitGate','complete'];
const key='rawiya.al-jar.web.v1';
let state={hero:null,stage:0,lang:1,sound:true},storage=true;
try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&[0,1,null].includes(data.hero)&&Number.isInteger(data.stage)&&data.stage>=0&&data.stage<=targets.length&&[0,1].includes(data.lang))
    state={hero:data.hero,stage:data.stage,lang:data.lang,sound:data.sound!==false};
}catch{storage=false}
let screen='home',turns=[],world,context,timer,locked=false;
const t=(name,n=12)=>STORY[name][state.lang].replace('%d',n);
const icons={
  play:'<path fill="currentColor" stroke="none" d="M5 3Q5 1 7 2L21 11Q22 12 21 13L7 22Q5 23 5 21Z"/>',
  book:'<path d="M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21"/>',
  sound:'<path d="M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16M19 4Q26 12 19 20"/>',
  mute:'<path d="M3 9H7L12 5V19L7 15H3Z M16 9L22 15M22 9L16 15"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12H21"/>',
  full:'<path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/>',
  paused:'<path stroke-width="4" d="M8 5V19M16 5V19"/>',
  close:'<path d="M5 5L19 19M19 5L5 19"/>',
  star:'<path d="M12 1L15.2 4.4H19.6V8.8L23 12L19.6 15.2V19.6H15.2L12 23L8.8 19.6H4.4V15.2L1 12L4.4 8.8V4.4H8.8Z"/><circle cx="12" cy="12" r="4"/>'
};
const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
const btn=(act,label,kind='',symbol='')=>'<button class="btn '+kind+'" data-act="'+act+'">'+(symbol?icon(symbol):'')+'<span>'+t(label)+'</span></button>';
const tool=(id,sym,label=id)=>'<button class="tool" data-act="'+id+'" title="'+t(label)+'" aria-label="'+t(label)+'">'+icon(sym)+'</button>';
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));storage=true}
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
const reward=()=>[392,494,587,784].forEach((f,i)=>tone(f,.105*i));
const map=new Image(),atlas=new Image();
map.src='art/al_jar.png';atlas.src='art/atlas.png';
const ready=Promise.all([map.decode(),atlas.decode()]).then(async()=>{world=await makeWorld(canvas,map,atlas,interact);return true}).catch(error=>{console.error(error);return false});
function portrait(n){
  const [x,y,w,h]=bounds[n];
  return '<svg class="portrait" viewBox="'+[x,y,w,h].join(' ')+'" aria-hidden="true"><defs><clipPath id="crop'+n+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath></defs><image clip-path="url(#crop'+n+')" width="1536" height="1024" href="art/atlas.png"/></svg>';
}
function title(){
  const mark=state.lang
    ? '<span class="arabic-logo"><img class="wordmark" src="art/rawiya-ar.svg" alt="راوية"></span>'
    : '<span class="board-logo" role="img" aria-label="Rawiya"></span>';
  return '<div class="brand"><h1>'+mark+'</h1><p>'+t('subtitle')+'</p></div>';
}
const panel=(heading,body,close='back',extra='')=>'<section class="panel '+extra+'">'+(close?tool(close,'close','close'):'')+'<h2>'+heading+'</h2>'+body+'</section>';

const tabs=['atlasMap','missions','team','bag','log'];
function dock(){
  return '<nav class="dock">'+tabs.map((id,i)=>{
    const x=[805,884,963,1041,1121][i];
    const pos=(x-20)/(1536-40)*100;
    return '<button data-act="'+id+'"><i aria-hidden="true" style="background-position:'+pos+'% 82.454%"></i>'+t(id)+(i===1&&state.stage<targets.length?'<b aria-hidden="true">!</b>':'')+'</button>';
  }).join('')+'</nav>';
}
let visiting=null;
const viewStage=()=>visiting??state.stage;
const regionName=s=>s>=12?'earth':s>=8?'knowledge':'district';
function info(id){
  const s=state.stage;
  let body='';
  if(id==='atlasMap'){
    const pin=visiting===null&&s<targets.length?'<i style="left:'+targets[s][0]/15.36+'%;top:'+targets[s][1]/10.24+'%">!</i>':'';
    body='<div class="mini">'+pin+'</div><p>'+t(visiting!==null?regionName(visiting):s<targets.length?names[s]:'complete')+'</p>';
    if(s>=8){
      for(const target of [7,11,16]){
        if(target===16&&s<12)continue;
        if(terrain(target)===terrain(viewStage()))continue;
        body+=btn('visit'+target,regionName(target));
      }
    }
  }else if(id==='missions'){
    body='<h3>'+t(s>=8?regionName(s):'title')+'</h3><p>'+t(goals[s])+'</p>';
  }else if(id==='team'){
    body='<h3>'+t(state.hero?'girl':'boy')+'</h3><p>'+t('points',points())+'</p><progress max="60" value="'+points()+'"></progress><p>'+t('circle',points())+'</p>';
  }else if(id==='bag'){
    body=(s===2?portrait(11):'')+'<p>'+t(s>=8?(s===10?'pages':s===14?'pipes':'emptyBag'):s>=7?'stored':s===6?'brass':s<2?'emptyBag':s===2?'tilesHeld':'usedTiles')+'</p>';
  }else{
    body='<ol>'+['arrived','promised','picked','fixed','crossed','spoke','gotKey','litPath','walked','findPages','sortPages','bound','leaveCity','findPipes','waterTrees','bloom','complete'].slice(0,s+1).map(k=>'<li>'+t(k)+'</li>').join('')+'</ol>';
  }
  return panel(t(id),body+btn('play','back','gold'),'play','record');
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
  screen=next;document.documentElement.lang=state.lang?'ar':'en';
  document.documentElement.dir=state.lang?'rtl':'ltr';
  game.dataset.screen=next;
  const scene=tabs.includes(next)||['play','pause','dialog','reward','finish','puzzle','lights','workshop'].includes(next);
  canvas.hidden=!scene;$('dusk').hidden=scene;
  canvas.setAttribute('aria-label',t(regionName(viewStage())));ui.className=next;toolbar();
  if(next!=='play'){world?.stop();if(scene)world?.still(viewStage())}
  let html='';
  if(next==='home'){
    html='<section class="menu">'+title()+'<div class="actions">'+btn('begin',state.hero===null?'start':'resume','gold','play')+btn('help','help','','book')+(state.hero===null?'':btn('new','restart','plain'))+'</div></section>';
  }else if(next==='help'){
    html=panel(t('help'),[['move','explore'],['act','tap'],['solve','hint']].map(([a,b])=>'<h3>'+t(a)+'</h3><p>'+t(b)+'</p>').join('')+btn('back','back','gold'));
  }else if(next==='new'){
    html=panel(t('reset'),'<p>'+t('warn')+'</p>'+btn('choose','restart','gold')+btn('back','cancel'));
  }else if(next==='choose'||next==='change'){
    html=panel(t('choose'),'<div class="choices">'+[0,1].map(i=>'<button class="hero" data-act="hero'+i+'">'+portrait(i*4)+'<strong>'+t(i?'girl':'boy')+'</strong></button>').join('')+'</div>');
  }else if(next==='pause'){
    html=panel(t('pause'),'<p>'+t('points',points())+' &nbsp; · &nbsp; '+t('circle',points())+'</p>'+btn('play','resume','gold','play')+btn('change','change')+btn('language','language','','globe')+btn('home','menu','plain'),'play');
  }else if(next==='play'){
    const s=state.stage;
    const hasGoal=visiting===null&&s<targets.length;
    const questTag=hasGoal?'<button type="button" class="quest" data-act="travel" title="'+t('go')+'">':'<div class="quest">';
    html=questTag+'<div class="avatar" aria-hidden="true">'+portrait(state.hero*4)+'</div><small>'+t(visiting!==null?regionName(visiting):s>=8?regionName(s):s>=4?'second':'intro')+'</small><strong>'+t(visiting!==null?'roam':goals[s])+'</strong>'+(hasGoal?'</button>':'</div>')+
      '<div class="score" aria-label="'+t('points',points())+'"><span class="coin">'+icon('star')+'</span>'+points()+'</div>';
    if(hasGoal)html+='<button id="marker" data-act="travel" aria-label="'+t(names[s])+'" title="'+t(names[s])+'"><span>!</span></button>';
    if(s===0&&prev!=='pause')html+='<div class="cue">'+t('go')+'</div>';
    html+=dock();
    world.start(viewStage(),state.hero,reset,visiting!==null);
  }else if(tabs.includes(next)){
    html=info(next);
  }else if(next==='dialog'||next==='reward'){
    const win=next==='reward',night=state.stage>=4,market=!win&&state.stage%4===1;
    if(state.stage>=8){
      const s=state.stage;
      html=panel(t(win?'newReward':names[s]),(s%4===0?portrait(8):'')+'<p>'+t(win?(s===11?'bound':'bloom'):['scribeTalk','collectPages','','','farmerTalk','collectPipes'][s-8])+'</p>'+btn('confirm',win?'next':s%4?'take':'accept','gold'),win?'':'play','conversation');
    }else if(night){
      const image=market?'<div class="key-art" aria-hidden="true"><svg viewBox="0 0 100 100" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"><circle cx="68" cy="31" r="21"/><path d="M53 46L15 84M25 74L36 85M36 63L43 70"/></svg></div>':portrait(win?9:8);
      html=panel(t(win?'restored':market?'market':'elder'),image+'<p>'+t(win?'lightStory':market?'keyFound':'favour')+'</p>'+btn('confirm',win?'next':market?'getKey':'yesLight','gold'),win?'':'play','conversation');
    }else
    html=panel(t(win?'reward':market?'market':'elder'),portrait(market?11:8)+'<p>'+t(win?'thanks':market?'crate':'request')+'</p>'+btn('confirm',win?'next':market?'take':'accept','gold'),win?'':'play','conversation');
  }else if(next==='workshop'){
    resetWorkshop();html=workshopPanel();
  }else if(next==='lights'){
    html=lightPanel();
  }else if(next==='puzzle'){
    turns=STORY.turns.slice();locked=false;
    html=panel(t('title'),'<p>'+t('puzzle')+'</p><div class="tiles" dir="ltr">'+turns.map((_,i)=>'<button data-act="tile'+i+'" aria-label="'+t('tile')+' '+(i+1)+'"><img alt="" src="art/tile.svg"><span>'+(i+1)+'</span></button>').join('')+'</div><small>'+t('tip')+'</small>','play','puzzlebox');
  }else if(next==='finish'){
    if(state.stage>=8){
      const s=state.stage;
      html=panel(t('finished'),'<p>'+t(s===8?'lit':s===12?'bound':'complete')+'</p><h3>'+t('circle',points())+'</h3><small>'+t(storage?'saved':'offline')+'</small>'+btn('play',s===16?'walk':regionName(s),'gold')+btn('home','menu'),'');
    }else html=panel(t('finished'),'<p>'+t(state.stage===4?'done':'lit')+'</p><h3>'+t(state.stage===4?'reward':'restored')+'</h3><p>'+t('circle',points())+'</p><small>'+t(storage?'saved':'offline')+'</small>'+btn('play',state.stage===4?'onward':'walk','gold')+btn('home','menu'),'');
  }else if(next==='loading')html=panel(t('loading'),'','');
  else html=panel(t('loadError'),btn('retry','retry','gold'),'');
  ui.innerHTML=html;
  if(next==='atlasMap'&&viewStage()>=8){
    const mini=ui.querySelector('.mini');
    if(mini){const preview=document.createElement('canvas');preview.width=384;preview.height=256;
    preview.getContext('2d').drawImage(landscape(viewStage()),0,0,384,256);mini.prepend(preview)}
  }
  if(next==='puzzle')paintTiles();
  if(next==='lights')drawLights();
  if(next!=='play'&&prev!==next)ui.querySelector('.gold,.hero')?.focus({preventScroll:true});
}
function points(){return (state.stage>=3?Math.min(30,10+2*STORY.reward_successes):0)+(state.stage>=7?12:0)+(state.stage>=11?18:0)+(state.stage>=15?18:0)}
function paintTiles(){
  ui.querySelectorAll('.tiles img').forEach((el,i)=>el.style.transform='rotate('+90*([0,1,3,2][i]+turns[i])+'deg)');
}
function turn(i){
  if(screen!=='puzzle'||locked)return;
  turns[i]++;paintTiles();tone(440+40*i);
  if(turns.every(v=>v%4===0)){
    locked=true;state.stage=3;save();reward();ui.querySelector('.tiles').classList.add('solved');
    setTimeout(()=>{locked=false;show('reward')},720);
  }
}
function interact(){
  if(screen!=='play'||!world.ready())return;
  tone(494);
  if(state.stage===10||state.stage===14)show('workshop');else if(state.stage%4===3){state.stage++;save();show('finish');reward()}
  else show(state.stage===6?'lights':state.stage===2?'puzzle':'dialog');
}
async function enter(){
  visiting=null;show('loading');show(await ready?'play':'error',true);
}
function back(){
  if(locked)return;
  if(screen==='play')show('pause');
  else if(screen==='change')show('pause');
  else if(tabs.includes(screen)||['dialog','pause','reward','finish','puzzle','lights','workshop'].includes(screen))show('play');
  else if(['new','choose','help'].includes(screen))show('home');
}
function action(act){
  if(locked)return;
  if(screen==='workshop'&&act.startsWith('piece')){adjustPiece(+act.slice(5));return}
  if(screen==='lights'){
    if(/^switch[0-8]$/.test(act)){toggleLight(+act.at(-1));return}
    if(act==='resetLight'){litMask=initialLights;drawLights();return}
    if(act==='hintLight'){drawLights(bestMove(litMask));return}
  }
  if(act.startsWith('tile')){turn(+act.at(-1));return}
  if(act==='audio'){state.sound=!state.sound;save();toolbar();tone();return}
  if(act==='full'){
    const promise=document.fullscreenElement?document.exitFullscreen():game.requestFullscreen();
    promise.catch(()=>tools.querySelector('[data-act=full]')?.remove());return;
  }
  if(screen==='atlasMap'&&['visit7','visit11','visit16'].includes(act)){
    const dest=Number(act.slice(5));
    if(state.stage<8||dest===16&&state.stage<12)return;
    visiting=terrain(dest)===terrain(state.stage)?null:dest;
    show('play',true);return;
  }
  if(act==='travel'){world.travel();return}
  tone(392);
  if(act==='language'){state.lang=1-state.lang;save();show(screen)}
  else if(act==='begin'){if(state.hero===null)show('choose');else enter()}
  else if(act==='hero0'||act==='hero1'){
    state.hero=+act.at(-1);
    if(screen==='choose'){state.stage=0;save();enter()}else{save();show('play')}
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
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(screen==='play'&&bindings[e.code]){e.preventDefault();world.keys.add(bindings[e.code]);return}
  if(e.repeat)return;
  if(e.key==='Escape')back();
  if(e.code==='KeyE'||e.key.toLowerCase()==='e'){
    if(screen==='play')world.travel();
    else if(screen==='finish')action('play');
    else if(['dialog','reward'].includes(screen))action('confirm');
  }
  if(screen==='lights'&&/^(Digit|Numpad)[1-9]$/.test(e.code))toggleLight(+e.code.at(-1)-1);
  if(screen==='puzzle'){
    const digit=/^(Digit|Numpad)[1-4]$/.test(e.code)?e.code.slice(-1):e.key;
    if(/^[1-4]$/.test(digit))turn(+digit-1);
  }
});
window.addEventListener('keyup',e=>world?.keys.delete(bindings[e.code]));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='play')show('pause')});
show('home');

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
  return panel(t('night'),'<p>'+t('switches')+'</p><div class="lamps" dir="ltr">'+cells+'</div><strong id="lit-count" role="status"></strong><div class="lamp-actions">'+btn('hintLight','hintLight')+btn('resetLight','resetLight')+'</div>','play','lamp-panel');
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
    locked=true;state.stage=7;save();reward();
    setTimeout(()=>{locked=false;show('reward')},820);
  }
}

const leaves=[[1120,'founding'],[1134,'writing'],[1141,'opening'],[1162,'expansion']];
const pipes=[10,10,12,6,10,9,3,10,10];
const rotatePipe=n=>((n<<1)&15)|(n>>3);
let pieces=[],selected=-1;
function resetWorkshop(){
  selected=-1;
  pieces=state.stage===10?[2,0,3,1]:pipes.map((n,i)=>i%3===0?n:rotatePipe(n));
}
function waterFlow(){
  const wet=new Set();
  let index=0,entry=8;
  while(index>=0&&index<9&&!wet.has(index)&&pieces[index]&entry){
    wet.add(index);
    const exit=pieces[index]^entry;
    if(exit===2&&index%3===2||exit===8&&index%3===0)break;
    index+=({1:-3,2:1,4:3,8:-1})[exit];
    entry=({1:4,2:8,4:1,8:2})[exit];
  }
  return wet;
}
function workshopPanel(){
  const book=state.stage===10,wet=book?null:waterFlow();
  const rows=pieces.map((v,i)=>{
    if(book)return '<button class="leaf" aria-pressed="'+(i===selected)+'" data-act="piece'+i+'"><b>'+leaves[v][0]+'</b> '+t(leaves[v][1])+'</button>';
    const lines=['50 0','100 50','50 100','0 50'].map((end,n)=>v&(1<<n)?'M50 50L'+end:'').join('');
    return '<button class="pipe" aria-label="'+t('pipes')+' '+(i+1)+'" data-act="piece'+i+'"><svg viewBox="0 0 100 100"><path d="'+lines+'" stroke="#643b33" stroke-width="36"/><path d="'+lines+'" stroke="'+(wet.has(i)?'#61efed':'#ffc37b')+'" stroke-width="21"/></svg></button>';
  }).join('');
  return panel(t(book?'desk':'well'),'<p>'+t(book?'pageHint':'pipeHint')+'</p><div '+(book?'class="leaves"':'class="canal" dir="ltr"')+'>'+rows+'</div>','play');
}
function adjustPiece(i){
  if(i<0||i>=pieces.length||!Number.isInteger(i))return;
  const book=state.stage===10;
  if(!book)pieces[i]=rotatePipe(pieces[i]);
  else if(selected<0)selected=i;
  else{
    [pieces[selected],pieces[i]]=[pieces[i],pieces[selected]];
    selected=-1;
  }
  tone(340+i*42);
  ui.innerHTML=workshopPanel();
  ui.querySelector('[data-act=piece'+i+']')?.focus({preventScroll:true});
  if(book?pieces.every((v,j)=>v===j):waterFlow().size===9&&(pieces[8]&2)){
    state.stage++;save();reward();locked=true;
    setTimeout(()=>{locked=false;show('reward')},650);
  }
}

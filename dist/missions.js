'use strict';
// Plays the missions written in tales.js: dialogue, walking, collecting, puzzles
// and questions. Every step is saved, so a mission resumes exactly where it stopped.
Object.assign(STORY,{
 nameEmpty:bi('Enter a name first.','اكتب اسمًا أولًا.'),
 taleNext:bi('Continue','متابعة'),
 taleAside:bi('Put this mission aside','أجّل هذه المهمة'),
 taleSaved:bi('Mission saved. Pick it up again from Missions.','حُفظت المهمة. يمكنك متابعتها من قائمة المهام.')
});
const worldArt={jar:'art/world-jar.png',ilm:'art/world-ilm.png',ard:'art/world-ard.png'};
const worldById=id=>worlds.find(w=>w.id===id)||worlds[0];
const worldOpen=(w,p=state)=>p.stage>=w.needs;
const taleKind=tale=>taleKinds.find(k=>k.id===tale.type);

// One movable stop, like the storybook's.
const taleStage=targets.length;
targets.push([...stops.fountain[0]]);approach.push([...stops.fountain[1]]);spawn.push([...stops.fountain[1]]);
// Each place is [what the player walks towards, where they stand].
const talePlaces={...stops,zahra:stops.neighbour,rawiya:[[611,692],bookStops[0]],salim:[[995,497],bookStops[1]]};

const activeTale=(p=state)=>p.tale?taleById(p.tale):null;
const taleRun=(p=state)=>p.tales?.[p.tale]||null;
const taleStep=(p=state)=>activeTale(p)?.steps[taleRun(p)?.i]||null;
const taleWalking=()=>['go','collect'].includes(taleStep()?.kind);
const talePercent=()=>{const tale=activeTale(),run=taleRun();return tale&&run?Math.round(run.i/tale.steps.length*100):0};
const taleLeft=()=>taleStep()?.places?.filter((_,i)=>!taleRun().found.includes(i))||[];
let taleAim='';
const taleNow=()=>taleStep().kind==='go'?taleStep().place:taleLeft().includes(taleAim)?taleAim:taleLeft()[0];
function syncTale(){
 if(!taleWalking())return;
 const [target,stop]=talePlaces[taleNow()];
 targets[taleStage]=[...target];approach[taleStage]=[...stop];spawn[taleStage]=[...stop];
}
function taleObjective(){
 const step=taleStep();
 return tr(step.text)+(step.kind==='collect'?' · '+taleRun().found.length+' / '+step.places.length:'');
}
function startTale(id){
 const tale=taleById(id);
 if(!tale||!worldOpen(worldById(tale.world)))return false;
 side=-1;state.run=null;
 const old=state.tales[id];
 // A finished mission can be replayed for the story. It pays its reward once.
 if(!old||old.i>=tale.steps.length)state.tales[id]={i:0,found:[],right:0,picked:-1,done:old?.done||''};
 state.tale=id;save();openTale();
 return true;
}
function openTale(){
 const step=taleStep();
 if(!state.tale)return;
 if(taleWalking()){syncTale();if(world&&!['dashboard','home'].includes(screen))show('play');else enter()}
 else if(step?.kind==='task'){openJob=step.job;show('bank')}
 else show('tale');
}
function taleForward(){
 const run=taleRun();
 run.i++;run.found=[];run.picked=-1;
 if(run.i>=activeTale().steps.length)finishTale();
 save();openTale();
}
// Called when the traveller reaches the marker.
function taleArrive(){
 const step=taleStep(),run=taleRun();
 if(step.kind==='collect'){
  const index=step.places.indexOf(taleNow());
  run.found.push(index);tone(620);
  const text=tr(step.items[index]);
  if(run.found.length<step.places.length){
   const here=world.state.p;
   taleAim=taleLeft().sort((a,b)=>distance(here,talePlaces[a][1])-distance(here,talePlaces[b][1]))[0];
   save();syncTale();show('play');notice('+ '+text);return}
  notice('+ '+text);
 }
 taleForward();
}
function finishTale(){
 const tale=activeTale(),run=taleRun();
 payout=null;
 if(run.done)return;
 run.done=new Date().toISOString();
 const base=balance.rewards.story,each=balance.rewards.storyAnswer;
 payout=Object.fromEntries(Object.keys(base).map(k=>[k,base[k]+each[k]*run.right]));
 pay(state,payout,'tale',tale.id);reward();
}
function taleSolved(){
 if(!taleRun().done)taleRun().right++;
 openJob=null;reward();taleForward();
}
// Missions still open to this player, unfinished ones first.
function nextTales(p=state){
 const open=tales.filter(x=>worldOpen(worldById(x.world),p)&&!taleDone(p,x.id));
 const last=tales.findLast(x=>taleDone(p,x.id))?.type;
 return open.sort((a,b)=>(p.tales[b.id]?1:0)-(p.tales[a.id]?1:0)||(a.type===last)-(b.type===last));
}
const taleReview=tale=>tale.source?dashPill('<bdi>'+escapeText(tr(tale.source))+'</bdi>','book','teal')+dashPill(dT('Content under review','محتوى قيد المراجعة'),'clock','coral'):dashPill(dT('Fictional story','قصة خيالية'),'book','teal');

function taleLetter(i){return state.lang?['أ','ب','ج'][i]:'ABC'[i]}
function talePage(){
 const tale=activeTale();
 if(!tale)return panel(t('missions'),btn('play','back','gold'),'play');
 const run=taleRun(),step=taleStep(),place=worldById(tale.world),kind=taleKind(tale);
 const top='<div class="tale-top"><img src="'+worldArt[tale.world]+'" alt=""><div><small>'+tr(place.name)+' · '+tr(tale.value)+'</small><h2>'+tr(tale.title)+'</h2></div></div>'+
  '<span class="meter" role="progressbar" aria-label="'+dT('Mission progress','تقدّم المهمة')+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+talePercent()+'"><i style="width:'+talePercent()+'%"></i></span>';
 const wrap=(body,extra='')=>'<section class="panel tale-panel '+extra+'">'+tool('taleLeave','close','close')+top+body+'</section>';
 if(!step){
  const next=nextTales()[0],goal=circleProgress(circleOf());
  return wrap('<div class="tale-end"><span class="tale-seal">'+dashIcon(place.icon)+'</span><p class="tale-lesson">'+tr(tale.lesson)+'</p></div>'+
   (payout?receipt():'<p>'+dT('You already received the reward for this mission.','حصلت على مكافأة هذه المهمة من قبل.')+'</p>')+
   (payout?'<p class="tale-circle">'+(goal.left?dT('Your points also move your Circle closer to its next Harvest: ','ونقاطك تقرّب حلقتك من حصادها التالي: ')+dashNum(goal.into+' / '+goal.goal):dT('Your Circle has reached its Impact Goal.','بلغت حلقتك هدف الأثر.'))+'</p>':'')+
   '<div class="impact-pills">'+taleReview(tale)+'</div><div class="tale-actions">'+(next?labelButton('tale:'+next.id,dT('Next: ','التالي: ')+tr(next.title),'gold','play'):'')+labelButton('taleJourney',dT('Return to the main journey','العودة إلى الرحلة الرئيسية'),next?'':'gold','atlasMap')+'</div>');
 }
 if(step.kind==='ask'){
  const asks=tale.steps.filter(s=>s.kind==='ask'),no=asks.indexOf(step)+1,done=run.picked>=0;
  return wrap('<small class="tale-count">'+dT('Question ','السؤال ')+no+dT(' of ',' من ')+asks.length+'</small><h3 class="tale-question" id="tale-question">'+tr(step.question)+'</h3><div class="tale-options" role="group" aria-labelledby="tale-question">'+
   step.options.map((o,i)=>{
    const mark=!done?'':i===step.answer?'right':i===run.picked?'wrong':'rest';
    return '<button class="tale-option '+mark+'" data-act="taleAnswer'+i+'"'+(done?' disabled':'')+'><b>'+taleLetter(i)+'</b><span>'+tr(o)+'</span>'+(mark==='right'?dashIcon('check'):'')+'</button>';
   }).join('')+'</div>'+
   (done?'<div class="tale-why" role="status"><strong>'+(run.picked===step.answer?dT('Yes, that is right.','نعم، هذا صحيح.'):dT('Not quite. The answer is ','ليس تمامًا. الإجابة هي ')+taleLetter(step.answer)+'.')+'</strong><p>'+tr(step.why)+'</p></div>'+btn('taleNext','taleNext','gold','play'):''),'asking');
 }
 const who=taleCast[step.who];
 return wrap('<div class="tale-speech"><div class="tale-face">'+portrait(who.face)+'</div><div><strong>'+tr(who.name)+'</strong><p>'+tr(step.text)+'</p></div></div>'+btn('taleNext','taleNext','gold','play'));
}
function taleAction(act){
 if(act.startsWith('tale:')){tone(392);startTale(act.slice(5));return true}
 if(act==='taleResume'){openTale();return true}
 if(act==='taleLeave'||act==='taleJourney'){
  const finished=!taleStep();
  state.tale='';openJob=null;save();
  if(act==='taleJourney'){if(world)show('play');else enter()}
  else{
   if(world&&dashReturn!=='home')show('play');else{dashTab='dashJourney';show('dashboard')}
   if(!finished)notice(t('taleSaved'));
  }
  return true;
 }
 if(screen!=='tale'||!activeTale())return false;
 const step=taleStep(),run=taleRun();
 if(act==='taleNext'){
  if(step&&(step.kind==='say'||run.picked>=0)){tone(494);taleForward();focusTale()}
  return true;
 }
 if(/^taleAnswer[0-2]$/.test(act)){
  if(step?.kind!=='ask'||run.picked>=0)return true;
  run.picked=+act.at(-1);
  const right=run.picked===step.answer;
  if(right&&!run.done)run.right++;
  tone(right?660:262);save();show('tale');focusTale();
  return true;
 }
 return false;
}
// Tapping a glowing item walks to that one first, in any order.
function taleTap(q){
 if(taleStep()?.kind!=='collect')return false;
 const hit=taleLeft().find(place=>distance(q,[talePlaces[place][1][0],talePlaces[place][1][1]-18])<52);
 if(!hit)return false;
 taleAim=hit;syncTale();world.travel();
 return true;
}
const focusTale=()=>{if(screen==='tale')(ui.querySelector('.gold')||ui.querySelector('.tale-option'))?.focus({preventScroll:true})};
// Things to collect glow on the paving until they are picked up.
function paintTale(ctx,time){
 if(taleStep()?.kind!=='collect')return;
 for(const place of taleLeft()){
  const [x,y]=talePlaces[place][1],lift=Math.sin(time*.003+x)*4;
  halo(ctx,x,y-14,44,.5);
  ctx.save();ctx.translate(x,y-20+lift);ctx.fillStyle='#fff0b8';ctx.strokeStyle='#a5552c';ctx.lineWidth=2;ctx.beginPath();
  for(let i=0;i<16;i++){const r=i%2?6:12;ctx.lineTo(r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8))}
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }
}
// Stories shown inside the Missions panel while walking around Al-Jar.
function taleListing(){
 const active=activeTale(),list=nextTales().filter(x=>x!==active).slice(0,3);
 return '<h3>'+dT('Stories and knowledge','القصص والمعرفة')+'</h3>'+
  (active?labelButton('taleResume',dT('Resume: ','تابع: ')+tr(active.title),'gold','book')+btn('taleLeave','taleAside'):'')+
  list.map(x=>labelButton('tale:'+x.id,tr(x.title)+' · '+tr(worldById(x.world).name),'','book')).join('')+
  labelButton('dashMissions',dT('See all missions','اعرض كل المهام'),'plain','missions');
}

// ------------------------------------------------------------- Water pipes
// Sides of a pipe: north 1, east 2, south 4, west 8. A turn moves each one clockwise.
const pipeTurn=(mask,n)=>{for(n=(n%4+4)%4;n>0;n--)mask=(mask<<1&15)|(mask>>3);return mask};
const pipeMask=i=>pipeTurn(challenge.grid[i],values[i]-challenge.answer[i]);
// Follow the water from the spring at the top left.
function pipeFlow(){
 const wet=new Set(),queue=pipeMask(0)&8?[0]:[];
 for(const i of queue){
  if(wet.has(i))continue;
  wet.add(i);
  const x=i%3,y=Math.floor(i/3),mask=pipeMask(i);
  for(const [side,dx,dy,back] of [[1,0,-1,4],[2,1,0,8],[4,0,1,1],[8,-1,0,2]]){
   const u=x+dx,v=y+dy;
   if(mask&side&&u>=0&&v>=0&&u<3&&v<3&&pipeMask(v*3+u)&back)queue.push(v*3+u);
  }
 }
 return wet;
}
const pipesDone=()=>pipeFlow().has(8)&&Boolean(pipeMask(8)&2);
function pipeBoard(){
 const wet=pipeFlow();
 return '<div class="canal" dir="ltr">'+values.map((_,i)=>{
  const mask=pipeMask(i),path=[[1,'M50 50V0'],[2,'M50 50H100'],[4,'M50 50V100'],[8,'M50 50H0']].filter(([s])=>mask&s).map(([,d])=>d).join('');
  return '<button class="cell pipe" data-act="pick'+i+'" aria-label="'+dT('Turn pipe ','أدر الأنبوب ')+(i+1)+(wet.has(i)?dT(', water is running',' (يجري فيه الماء)'):'')+'"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+path+'" fill="none" stroke="#6d3a2c" stroke-width="44"/><path d="'+path+'" fill="none" stroke="#c9825a" stroke-width="34"/><path d="'+path+'" fill="none" stroke="'+(wet.has(i)?'#62e6ee':'#4a2b2b')+'" stroke-width="16"/></svg></button>';
 }).join('')+'</div>';
}
const challengeSolved=()=>challenge.kind==='pipes'?pipesDone():values.length===challenge.answer.length&&challenge.answer.every((v,i)=>v===values[i]);

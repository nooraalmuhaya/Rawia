// Every conversation, its Arabic, its rewards, and every place on the map.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../Rawiya-Phaser.html',import.meta.url),'utf8');
const script=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
let saved=null;const nodes={};
const el=()=>({dataset:{},style:{},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []}});
const context={assert,console,localStorage:{getItem:()=>saved,setItem:(k,v)=>{saved=v}},window:el(),document:{documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??=el()}},Image:class{decode(){return new Promise(()=>{})}},setTimeout(){},clearTimeout(){}};
vm.runInNewContext(script+`
state=journey.profiles[0]||state;show('home');action('mode');action('solo');action('hero0');action('heroGo');
world=createMotion(interact);show('play',true);

// ---- Lines: one id each, both languages, a known speaker, no leftovers.
{
 const lines=allLines(),ids=new Set();
 assert(lines.length>60);
 for(const l of lines){
  assert(l.id&&!ids.has(l.id),'repeated id '+l.id);ids.add(l.id);
  assert(/^[a-z0-9-]+$/i.test(l.id),'file-safe id '+l.id);
  assert(!l.who||taleCast[l.who],'speaker '+l.who);
  assert(/[A-Za-z]/.test(l.text[0])&&!/[\\u0600-\\u06ff]/.test(l.text[0].replace(/\\ufdfa/g,'')),'English '+l.id);
  assert(/[\\u0600-\\u06ff]/.test(l.text[1])&&!/[A-Za-z]/.test(l.text[1]),'Arabic '+l.id);
 }
 for(const who of Object.keys(taleCast))assert(voiceCast[who],'a voice for '+who);
}

// ---- Language: switching at every line keeps the place and the progress.
for(const tale of tales){
 state.tales={};state.tale=tale.id;state.tales[tale.id]={i:0,found:[],right:0,picked:-1,done:''};
 const run=state.tales[tale.id],said=[];
 for(;run.i<tale.steps.length;run.i++){
  const step=tale.steps[run.i];if(step.kind!=='say')continue;
  for(const lang of [0,1]){
   state.lang=lang;show('tale');
   assert(speech.now&&game.dataset.talking,'conversation '+tale.id);
   assert(ui.innerHTML.includes(escapeText(tr(step.text))),tale.id+run.i+lang);
   assert(!/undefined|NaN|\\[object/.test(ui.innerHTML.replace(/href="[^"]*"/g,'')),tale.id+run.i);
  }
  const at=[run.i,speech.i,state.xp].join();action('language');assert.equal([run.i,speech.i,state.xp].join(),at);assert.equal(state.lang,0);assert.equal(screen,'tale');
  said.push(step);
 }
 assert(said.length,'someone speaks in '+tale.id);
}
state.tale='';state.lang=0;

// ---- Sound: nothing here needs a browser's audio, and the canal fades with distance.
{
 tone();footstep(true);soundAir([500,600]);soundScene(true);soundBalance();assert.equal(mix,null);
 assert(waterHeard([560,780]).loud>waterHeard([794,360]).loud*2);
 assert(soundLevel.air<soundLevel.steps&&soundLevel.steps<soundLevel.ui&&Object.values(soundDip).every(x=>x<1));
}

// ---- Rewards: the preview is what is paid, once.
for(const tale of tales){
 const tasks=tale.steps.filter(s=>s.kind==='ask'||s.kind==='task').length;
 for(const right of [0,tasks]){
  state.tales={[tale.id]:{i:tale.steps.length,found:[],right,picked:-1,done:''}};state.tale=tale.id;
  const promised=rewardFor(tale),xp=state.xp,coins=state.coins,gems=state.diamonds;
  finishTale();
  const want=right?promised:promised.least;
  for(const k of ['coins','diamonds','xp','contribution'])assert.equal(payout[k],want[k],tale.id+' '+k);
  assert.deepEqual([state.xp-xp,state.coins-coins,state.diamonds-gems],[want.xp,want.coins,want.diamonds]);
  finishTale();assert.equal(payout,null);assert.equal(state.xp-xp,want.xp,'paid once');
  assert(rewardFor(tale).done);assert(rewardChips(tale).includes('reward-done'));
 }
}
state.tale='';state.tales={};state.done=[];
for(const job of [...mainJobs,...bookJobs]){
 const promised=rewardFor(job),paid=grant(state,job,journey.profiles);
 for(const k of ['coins','diamonds','xp','contribution'])assert.equal(paid[k],promised[k],job.id+' '+k);
 assert(rewardFor(job).done);assert.equal(grant(state,job,journey.profiles),null);
}
for(const [lang,kind,n,text] of [[0,'diamonds',1,'1 diamond'],[0,'contribution',12,'12 Circle points'],[1,'contribution',10,'10 نقاط للحلقة'],[1,'xp',12,'12 نقطة خبرة'],[1,'xp',8,'8 نقاط خبرة'],[1,'contribution',18,'18 نقطة للحلقة']]){state.lang=lang;assert.equal(rewardText(kind,n).replace(/<[^>]+>/g,''),text)}
state.lang=0;

// ---- Map: one connected area at every stage, and every stop reachable from every other.
for(const stage of [0,4,8,12,20,endStage]){
 const S=6,open=new Set(),key=(x,y)=>x+','+y;
 for(let x=0;x<1536;x+=S)for(let y=-rise;y<1024;y+=S)if(safe([x,y],stage))open.add(key(x,y));
 const first=open.values().next().value,seen=new Set([first]),queue=[first.split(',').map(Number)];
 for(const [x,y] of queue)for(const [a,b] of [[S,0],[-S,0],[0,S],[0,-S]]){const k=key(x+a,y+b);if(open.has(k)&&!seen.has(k)){seen.add(k);queue.push([x+a,y+b])}}
 assert(open.size-seen.size<6,'cut-off paving at stage '+stage+': '+(open.size-seen.size));
}
{
 const all=[...approach.filter(Boolean),...Object.values(talePlaces).map(x=>x[1]),...storyNpcs.map(x=>x.stop)];
 for(const a of all){
  assert(safe(a,endStage),'stop on paving '+a);
  // Each stop to and from the garden and the far centre joins every pair.
  for(const hub of [approach[9],approach[20]])for(const [from,to] of [[a,hub],[hub,a]]){const end=distance(from,to)<1?to:route(from,to,endStage).at(-1);assert(end&&distance(end,to)<1,'walk '+from+' to '+to)}
 }
}
// Doors to later areas stay shut until their chapter.
assert(!safe([340,600-rise],8)&&safe([340,600-rise],12));
assert(!safe([1200,850-rise],12)&&safe([1200,860-rise],20));
assert(!safe([770,200],4)&&safe([770,300],8));
`,context);
console.log('Dialogue lines, language switching, reward previews and the whole map passed');

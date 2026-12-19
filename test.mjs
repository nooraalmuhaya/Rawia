import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {scripts} from './sources.mjs';
const read=n=>readFileSync(new URL('dist/'+n+'.js',import.meta.url),'utf8');
const src=scripts.map(read).join('\n');
const nodes={},timers=[],stored={};
const el=()=>({dataset:{},setAttribute(){},addEventListener(){},querySelector(q){return q==='.tiles'?{classList:{add(){}}}:null},querySelectorAll(){return []}});
const env={assert,window:el(),document:{documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??=el()}},Image:class{decode(){return new Promise(()=>{})}},localStorage:{getItem(k){return stored[k]},setItem(k,v){stored[k]=v}},timers,setTimeout(fn){timers.push(fn)},clearTimeout(){}};
vm.runInNewContext(src+`
assert.equal(sideJobs.length,12);
assert.equal(new Set(sideJobs.map(j=>j.kind)).size,8);
for(const lang of [0,1]){
 for(const j of Object.values(bank))assert(j.title[lang]&&j.hint[lang]&&j.prompt[lang]);
}
assert.equal(canJoin([], 'JAR','test',false),'unknown');
assert.equal(canJoin([{club:'JAR',name:'one'}],'JAR','ONE',false),'duplicate');
assert.equal(canJoin([{club:'JAR',name:'one'}],'JAR','two',true),'taken');
assert.equal(canJoin([], '', '',true),'needName');
assert.equal(mainJobs.length,6);
assert.equal(new Set(Object.values(bank).map(j=>j.prompt[0])).size,18);
for(const j of [...Object.values(bank),...Array.from({length:4},(_,i)=>weeklyJob(i))]){
  for(const pair of [j.title,j.hint,j.prompt,...j.items]){
    assert(pair[0]&&pair[1]&&!pair[1].includes('??'),j.id);
  }
}
assert(ui.innerHTML.includes('rawiya-ar.svg'));
action('language');assert(ui.innerHTML.includes('rawiya-en.svg'));
assert(!dock().includes('undefined'));assert.equal(dock().split('<svg').length-1,4);
function travelUntilPanel(){
  for(let n=0;n<1500&&screen==='play';n++)world.tick(16);
  assert.notEqual(screen,'play','unreachable stop '+viewStage()+' at '+world.state.p);
}
function solve(expected){
  assert.equal(screen,'bank');assert.equal(challenge.id,expected);
  const j=challenge;
  action('hintJob');assert.equal($('clue').textContent,tr(j.hint));
  if(j.kind==='memory')action('hide');
  if(j.kind==='math')$('quantity').value='';
  action('check');assert.equal(screen,'bank','premature success '+j.id);
  const pick=i=>action('pick'+i);
  if(j.kind==='math')$('quantity').value=String(j.answer[0]);
  else if(j.kind==='match')j.answer.forEach((v,i)=>{pick(i);pick(v)});
  else if(j.kind==='allocate'||j.kind==='rotate')j.answer.forEach((v,i)=>{for(let k=0;k<v;k++)pick(j.kind==='allocate'?i*2+1:i)});
  else j.answer.forEach(pick);
  action('check');assert.notEqual(screen,'bank',j.id);
}
for(const lang of [0,1]){
  state.lang=lang;show('home');action('mode');action('solo');assert.equal(screen,'choose');
  action('hero'+lang);$('heroName').value='';action('heroGo');assert.equal(state.hero,lang);
  world=createMotion(interact);show('play',true);
  for(let s=0;s<24;s++){
    assert.equal(state.stage,s);assert.equal(screen,'play');assert(ui.innerHTML.includes('id="marker"'));
    for(const tab of tabs){action(tab);assert(!ui.innerHTML.includes('undefined'),tab);back()}
    action('travel');travelUntilPanel();
    if(s%4<2){assert.equal(screen,'dialog');if(s>=8){assert(!ui.innerHTML.includes(t('take')));assert(!ui.innerHTML.includes(t('accept')))}action('confirm')}
    else if(s%4===2){
      if(s===2||s===6){
        action('hintPuzzle');assert.equal($('clue').textContent,tr(activeJob().hint));
        if(s===2)for(const i of [0,0,0,1,2,2,3,3,3])action('tile'+i);
        else{action('switch1');action('resetLight');for(const i of [0,4,7])action('switch'+i)}
        assert(locked);while(locked)timers.shift()();assert.equal(screen,'reward');action('confirm');
      }else {
        solve(['supplies','garden','market','support'][(s-10)/4]);
        if(s===14){assert.equal(screen,'water');for(const i of [2,1,0])action('water'+i)}
      }
    }else{assert.equal(screen,'finish');action('play')}
    assert.equal(loadJourney().profiles[journey.active].stage,s+1);
  }
  assert.equal(state.done.length,6);
  action('missions');assert(!ui.innerHTML.includes('data-act="pursue"'));back();
  action('pause');action('change');back();back();assert.equal(screen,'play');
  for(const [i,j] of sideJobs.entries()){
    action('missions');action('side'+i);assert.equal(screen,'brief');const promised=rewardFor(j);assert(!ui.innerHTML.includes('undefined'));action('briefGo');travelUntilPanel();solve(j.id);
    assert.equal(screen,'receipt');assert(state.done.includes(j.id));for(const k of ['coins','diamonds','xp','contribution'])assert.equal(payout[k],promised[k],j.id+' '+k);
    assert.equal(grant(state,j,journey.profiles),null);action('play');
  }
  assert.equal(state.done.length,18);
  for(let i=0;i<balance.rounds;i++){
    action('team');action('side12');const promised=rewardFor(weeklyJob());action('briefGo');travelUntilPanel();solve('weekly');for(const k of ['coins','diamonds','xp','contribution'])assert.equal(payout[k],promised[k],'weekly '+k);
    assert.equal(screen,'receipt');action('play');assert.equal(state.rounds,i+1);
  }
  assert(state.weekly);assert(state.xp>state.coins&&state.diamonds<state.coins);
  assert(state.contribution>60);assert.equal(state.stage,24);
  const xp=state.xp;rollover(state,'2099-01-01');assert.equal(state.contribution,0);assert.equal(state.rounds,0);assert.equal(state.xp,xp);
}
assert.equal(weekKey('2026-12-20T23:59:59Z'),'2026-12-14');
assert.equal(weekKey('2026-12-21T00:00:00Z'),'2026-12-21');
for(let i=0;i<6;i++){
  show('home');action('mode');action('circleMode');action(i?'join':'create');
  $('code').value='JAR';$('nickname').value='Player '+i;action('register');
  if(i===5){assert.equal($('problem').textContent,t('fullCircle'));break}
  assert.equal(screen,'choose');$('heroName').value=draft.name;action('hero0');action('heroGo');assert.equal(tally().members.length,i+1);assert.equal(tally().target,balance.targets[i]);
}
for(const p of tally().members)for(let r=0;r<4;r++)grant(p,weeklyJob(r),journey.profiles);
assert(tally().total>=tally().target);assert.equal(tally().members.length,5);
for(let m=0;m<511;m++){
 let v=m;
 for(let j=0;j<9&&v!==allLit;j++){const bit=bestMove(v);assert(bit>=0);v^=switches[bit]}
 assert.equal(v,allLit);
}
`,env);
console.log('EN + AR: 6 missions, 12 side jobs, 4 weekly deliveries, 24 checkpoints, hints, wallets, local Circles, weekly rollover and all lamp states passed.');

import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=['story','world','game'].map(n=>readFileSync(new URL('dist/'+n+'.js',import.meta.url),'utf8')).join('\n');
const nodes={};
const el=()=>({dataset:{},setAttribute(){},addEventListener(){},querySelector(q){return q==='.tiles'?{classList:{add(){}}}:null},querySelectorAll(){return []}});
const env={assert,window:el(),document:{documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??=el()}},Image:class{decode(){return new Promise(()=>{})}},localStorage:{getItem(){return null},setItem(){}},setTimeout(){},clearTimeout(){}};
vm.runInNewContext(src+`
assert.equal(document.documentElement.dir,'rtl');
assert(ui.innerHTML.includes('rawiya-ar.svg'));
action('language');assert(ui.innerHTML.includes('board-logo'));
action('begin');assert(ui.innerHTML.includes('Sami'));
world={start(){},stop(){},still(){},ready(){return true}};
for(let lang of [0,1]){
 state.lang=lang;state.hero=lang;state.stage=0;show('play');
 assert(ui.innerHTML.includes('avatar'));
 for(let s=0;s<4;s++){
  const a=s===0?spawn[0]:approach[s-1];
  let prev=a;
  for(const q of route(a,approach[s],s)){assert(clearPath(prev,q,s));prev=q}
  assert(near(prev,s));
  for(const tab of tabs){action(tab);assert(ui.innerHTML.includes(t(tab)));back();assert.equal(screen,"play")}
  interact();
  if(s<2)action('confirm');
  if(s===2){
   for(const i of [0,0,0,1,2,2,3,3,3])turn(i);
   assert.equal(points(),12);locked=false;show('reward');action('confirm');
  }
 }
 assert.equal(screen,'finish');assert.equal(state.stage,4);
 assert(ui.innerHTML.includes(t('onward')));
 action('play');
 for(let s=4;s<8;s++){
   assert.equal(state.stage,s);
   for(const start of [spawn[s],approach[s-1]]){
     assert(safe(start,s));let prev=start;
     for(const q of route(start,approach[s],s)){assert(clearPath(prev,q,s));prev=q}
     assert(near(prev,s),'unreachable '+s);
   }
   for(const tab of tabs){action(tab);assert(ui.innerHTML.includes(t(tab)));back();assert.equal(screen,'play')}
   interact();
   if(s<6)action('confirm');
   if(s===6){
     assert.equal(screen,'lights');action('switch1');action('resetLight');
     assert.equal(litMask,initialLights);action('hintLight');
     for(const i of [0,4,7])action('switch'+i);
     assert(locked);assert.equal(points(),24);
     locked=false;show('reward');action('confirm');
   }
 }
 assert.equal(state.stage,8);assert.equal(screen,'finish');
 action('play');assert.equal(points(),24);
 for(let s=8;s<16;s++){
   assert.equal(s,state.stage);
   assert(ui.innerHTML.includes('id="marker"'));
   for(const tab of tabs){action(tab);back()}
   interact();
   if(s%4<2)action('confirm');
   else if(s%4===2){
     assert.equal(screen,'workshop');
     if(s===10)for(const i of [0,1,1,3,2,3])action('piece'+i);
     else for(let i=0;i<9;i++)for(let j=0;j<3&&pieces[i]!==pipes[i];j++)action('piece'+i);
     assert(locked);locked=false;
     show('reward');action('confirm');
   }else{assert.equal(screen,'finish');action('play')}
 }
 assert.equal(state.stage,16);assert(!ui.innerHTML.includes('id="marker"'));assert.equal(points(),60);
 for(const dest of [7,11,16]){
   action('atlasMap');action('visit'+dest);
   assert.equal(viewStage(),dest);assert.equal(state.stage,16);
   assert.equal(points(),60);assert.equal(screen,'play');
 }
}
for(let m=0;m<511;m++){
 let v=m;
 for(let j=0;j<9&&v!==allLit;j++){
   const bit=bestMove(v);assert(bit>=0);v^=switches[bit]
 }
 assert.equal(v,allLit);
}
`,env);
console.log('All three worlds, EN/AR, all paths and HUD panels, four checkpoints and all 512 lamp states passed');

for(const stage of Array.from({length:17},(_,i)=>i)){
 const saved=JSON.stringify({hero:1,lang:0,stage,sound:false});
 const storage={getItem:()=>saved,setItem(){}};
 vm.runInNewContext(src+'\nassert.equal(state.stage,expected);assert.equal(state.hero,1);assert.equal(points(),expected>=15?60:expected>=11?42:expected>=7?24:expected>=3?12:0);assert(ui.innerHTML.includes("Continue"));',{...env,localStorage:storage,expected:stage});
}
console.log('Save restoration passed for all 17 stages');

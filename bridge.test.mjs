import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../Rawiya-Phaser.html',import.meta.url),'utf8');
const script=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
for(const lang of [0,1]){
 let saved=JSON.stringify({hero:lang,stage:3,lang,sound:false});
 const localStorage={getItem:()=>saved,setItem:(key,value)=>{saved=value}};
 function boot(){
   const nodes={},events={};
   const el=()=>({dataset:{},setAttribute(){},addEventListener(k,f){events[k]=f},querySelector(){return null},querySelectorAll(){return []}});
   const context={assert,localStorage,window:el(),document:{documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??=el()}},Image:class{decode(){return new Promise(()=>{})}},setTimeout(){},clearTimeout(){},events};
   return vm.createContext(context);
 }
 vm.runInContext(script+`
 world=createMotion(interact);show('play',true);
 assert(ui.innerHTML.includes('class="quest" data-act="travel"'));
 assert(safe([1374,846],3)&&safe([1415,926],3));
 // A tap beyond the lantern is ordinary walking, not a quest-marker tap.
 world.tap([1415,926]);
 for(let i=0;i<600&&screen==='play';i++)world.tick(16);
 assert.equal(screen,'finish');
 assert.equal(state.stage,4);
 assert(ui.innerHTML.includes(t('onward')));
 events.keydown({key:'e',code:'KeyE'});
 assert.equal(screen,'play');
 assert(ui.innerHTML.includes(t('returnHome')));
 action('travel');
 for(let i=0;i<600&&screen==='play';i++)world.tick(16);
 assert.equal(screen,'dialog');
 `,boot());
 assert.equal(JSON.parse(saved).profiles[0].stage,4);
 vm.runInContext(script+`
 assert.equal(state.stage,4);
 world=createMotion(interact);show('play',true);
 events.keydown({key:'e',code:'KeyE'});
 for(let i=0;i<600&&screen==='play';i++)world.tick(16);
 assert.equal(screen,'dialog');
 `,boot());
}
console.log('Bridge stairs, crossing, chapter two, save reload and return to Zahra passed in EN/AR');

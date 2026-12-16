import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../Rawiya-Phaser.html',import.meta.url),'utf8');
const source=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
new vm.Script(source);
let frame,draws=0;
const noop=()=>{};
const gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createRadialGradient:gradient,createLinearGradient:gradient,drawImage(){draws++}},{get:(o,k)=>o[k]??noop});
const canvas={getContext:()=>ctx,addEventListener:noop};
const env={upperMap:{},residents:{},canvas,innerWidth:390,innerHeight:844,window:{addEventListener:noop},document:{createElement:()=>canvas,getElementById:()=>null},requestAnimationFrame:fn=>frame=fn,assert};
const read=n=>readFileSync(new URL('dist/'+n+'.js',import.meta.url),'utf8');
vm.runInNewContext(read('world')+read('engine')+`
const world=offlineWorld(canvas,{},{},()=>{});
globalThis.world=world;
`,env);
for(let s=0;s<=37;s++){
  env.world.start(s,0,true);
  const before=draws;
  frame(s*16);
  assert(draws>=before+3);
  env.world.stop();
}
env.world.start(7,1,true,true);
env.world.travel();
assert(!env.world.ready());
console.log('Standalone script parses. Offline drawing calls passed for all stages with a simulated canvas.');

import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
vm.runInNewContext(read('dist/world.js')+stripTypeScriptTypes(read('src/motion.ts'))+`
for(let hero=0;hero<2;hero++){
 let arrivals=0;
 const m=createMotion(()=>{arrivals++;m.stop()});
 for(let s=0;s<targets.length;s++){
   if(s===endStage)continue;
   m.start(s,hero,true);
   assert(safe(m.state.p,s));
   m.travel();
   for(let i=0;i<900&&m.state.active;i++){
     m.tick(16);
     assert(safe(m.state.p,s));
   }
   assert.equal(arrivals,s<endStage?s+1:s);
   assert(m.ready());
 }
 m.start(endStage,hero,true);
 m.travel();assert.equal(m.state.path.length,0);
 m.tap([800,590]);assert(m.state.path.length>0);
 m.stop();
 m.start(0,hero,true);
 m.tap([0,0]);
 for(let i=0;i<500;i++){m.tick(16);assert(safe(m.state.p,0))}
 m.keys.add('down');
 for(let i=0;i<300;i++){m.tick(80);assert(safe(m.state.p,0))}
 m.stop();
 const p=m.state.p;
 m.tick(10);
 assert.equal(m.state.p,p);
}
// Crop order must follow the art sheets: atlas, residents, then storyfolk.
assert.equal(bounds.length,20);
assert.deepEqual(bounds.slice(12,18).map(b=>b[1]<512),[true,true,true,false,false,false]);
assert(bounds.slice(0,18).every(([x,y,w,h])=>x+w<=1536&&y+h<=1024));
assert(bounds.slice(18).every(([x,y,w,h])=>h>1000&&x+w<=1254&&y+h<=1254));
// Walking eases in and out, and letting go stops within a few paces.
{
 const m=createMotion(()=>{});m.start(0,0,true);m.keys.add('right');m.tick(16);
 const first=m.state.speed;for(let i=0;i<30;i++)m.tick(16);
 assert(first>0&&first<100);assert(m.state.speed>210);assert(m.state.steps>0);
 m.keys.clear();const x=m.state.p[0];for(let i=0;i<10;i++)m.tick(16);
 assert.equal(m.state.speed,0);assert(!m.state.moving&&m.state.p[0]-x<14);
}
`,{assert});
console.log('Movement, collision, tap routing and mission arrivals passed');


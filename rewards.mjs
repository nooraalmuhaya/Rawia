// The points table the server trusts. It is read from the game's own content, so the
// preview, the reward and the database always agree. `node rewards.mjs` prints the SQL rows.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {pathToFileURL} from 'node:url';
import {scripts} from './sources.mjs';
const el=()=>({dataset:{},classList:{add(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []}});
export function circleRewards(){
 const nodes={},src=scripts.map(n=>readFileSync(new URL('dist/'+n+'.js',import.meta.url),'utf8')).join('\n');
 const env={rows:[],location:{hash:'',search:''},window:el(),document:{documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??=el()}},Image:class{decode(){return new Promise(()=>{})}},
  localStorage:{getItem(){return null},setItem(){}},setTimeout(){},clearTimeout(){}};
 vm.runInNewContext(src+`
 const points=d=>balance.rewards[d].contribution;
 for(const job of [...Object.values(bank),...bookJobs])rows.push(['mission:'+job.id,'once',points(job.difficulty),0,0]);
 for(const tale of tales)rows.push(['tale:'+tale.id,'once',points('story'),points('storyAnswer'),tale.steps.filter(s=>s.kind==='ask'||s.kind==='task').length]);
 residentNames.forEach((_,i)=>rows.push(['errand:'+i,'daily',points('errand'),0,0]));
 rows.push(['weekly','weekly',0,0,0]);`,env);
 return env.rows.map(r=>[...r]);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)console.log(circleRewards().map(([a,b,...n])=>` ('${a}', '${b}', ${n.join(', ')})`).join(',\n'));

// Five real browser sessions play in one Circle through the production build.
// Set CHROME_CHANNEL=chrome (or msedge) to use an installed browser.
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {execSync} from 'node:child_process';
import {createServer} from 'node:net';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {startServer} from './server.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url)),shots=root+'test-results/';
const {chromium}=createRequire(root+'package.json')('playwright');
mkdirSync(shots,{recursive:true});
const port=await new Promise(done=>{const s=createServer().listen(0,'127.0.0.1',()=>{const {port}=s.address();s.close(()=>done(port))})});
const site=root+'node_modules/.circle-test-build';
execSync('npx vite build --outDir "'+site+'"',{cwd:root,stdio:'pipe',env:{...process.env,VITE_SUPABASE_URL:'http://127.0.0.1:'+port,VITE_SUPABASE_PUBLISHABLE_KEY:'test-key',RAWIYA_OUT:site}});
const server=await startServer({port,site});
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||undefined,args:['--mute-audio']});
const errors=[];
async function person(i,size=[1280,720]){
 const context=await browser.newContext({viewport:{width:size[0],height:size[1]},reducedMotion:'reduce'}),page=await context.newPage();
 page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(i+': '+e.message));
 const act=id=>page.locator('[data-act="'+id+'"]:visible').first().click();
 await page.goto(server.url);await page.locator('.menu').waitFor();if(i%2===0)await act('language');
 return {i,context,page,act,say:()=>page.locator('#problem').textContent()};
}
async function fill(p,id,values){
 await p.act('mode');await p.act('circleMode');await p.act(id);
 for(const [k,v] of Object.entries(values))await p.page.fill('#'+k,v);
 await p.act('onlineHero'+p.i%2);await p.act('onlineGo');
}
const points=p=>p.page.locator('.goal-line strong').textContent();
const until=(fn,what)=>new Promise((done,fail)=>{const end=Date.now()+20000;(async function again(){let ok;try{ok=await fn()}catch{}if(ok)done(ok);else if(Date.now()>end)fail(Error('Timed out: '+what));else setTimeout(again,150)})()});
try{
 const lead=await person(0);
 await fill(lead,'onlineCreate',{onlineName:'Noor',onlineNick:'Sara'});
 await lead.page.locator('.online-code strong').waitFor();
 const code=await lead.page.locator('.online-code strong').textContent();assert.match(code,/^[A-Z2-9]{6}$/);
 const people=[lead];
 for(let i=1;i<5;i++){
  const p=await person(i,i===3?[390,844]:[1280,720]);people.push(p);
  if(i===1){
   await fill(p,'onlineJoin',{onlineCode:'ZZZZZZ',onlineNick:'Ali'});await until(async()=>/رمز|code/.test(await p.say())&&!/…/.test(await p.say()),'unknown code message');
   await p.page.fill('#onlineCode','12');await p.act('onlineGo');await until(async()=>/K7M2QX/.test(await p.say()),'bad code message');
   await p.page.fill('#onlineCode',code);await p.page.fill('#onlineNick','sara');await p.act('onlineGo');await until(async()=>/الاسم|name/.test(await p.say()),'name taken message');
   await p.page.screenshot({path:shots+'online-join-ar.png'});
   await p.page.fill('#onlineNick','علي');await p.act('onlineGo');
  }else await fill(p,'onlineJoin',{onlineCode:code.toLowerCase(),onlineNick:'Player '+i});
  await p.page.locator('.members li').nth(i).waitFor();
  // Everyone already inside sees the newcomer without doing anything.
  for(const q of people)await until(async()=>await q.page.locator('.members li').count()===i+1,'member list for '+q.i);
 }
 const ids=await Promise.all(people.map(p=>p.page.evaluate(()=>JSON.parse(Object.entries(localStorage).find(([k])=>k.startsWith('sb-'))[1]).user.id)));
 assert.equal(new Set(ids).size,5,'five identities');
 for(const p of people)await until(async()=>await p.page.locator('.members .dash-pill.teal').count()>=5,'all online for '+p.i);
 await lead.page.screenshot({path:shots+'online-members.png'});await people[1].page.screenshot({path:shots+'online-members-ar.png'});await people[3].page.screenshot({path:shots+'online-members-phone.png'});

 const sixth=await person(6);await fill(sixth,'onlineJoin',{onlineCode:code,onlineNick:'Six'});await until(async()=>/full/.test(await sixth.say()),'full message');
 await sixth.page.screenshot({path:shots+'online-full.png'});await sixth.context.close();

 // One member plays a side challenge for real. The other four see the points arrive.
 for(const p of people.slice(0,4))await p.act('circleView:shared');
 const five=people[4];
 await five.act('home');await five.act('begin');await five.act('worldIntroGo');await five.page.locator('#marker').waitFor();
 await five.act('missions');await five.act('side1');await five.act('briefGo');await five.page.locator('.panel.bank').waitFor({timeout:30000});
 await five.page.fill('#quantity','8');await five.act('check');await five.page.locator('.panel .receipt').waitFor();
 for(const p of people.slice(0,4))await until(async()=>Number(await points(p))===10,'shared points for '+p.i);

 // Straight to the goal, then a vote that everybody takes part in.
 await server.db.pool.query('update public.circle_members set individual_points=individual_points+480 where user_id=$1',[ids[0]]);
 await five.act('play');await five.act('team');const before=await five.page.locator('.record strong').first().textContent();
 await server.db.rpc(ids[4],'circle_earn',{p_activity:'weekly',p_answers:0,p_request:crypto.randomUUID()});
 for(const p of people.slice(0,4))await until(async()=>await p.page.locator('.book-nav b').count(),'vote alert for '+p.i);
 await until(async()=>await five.page.locator('.record strong').first().textContent()!==before,'the in-game Circle panel updates');
 await five.act('dashCircle');
 for(const [i,p] of people.entries()){
  await p.act('circleView:vote');await p.act('votePick:'+(i<3?'water':'food'));await p.page.locator('[data-act^="voteCast"]').click();
  if(i<4)await p.page.locator('.vote-mine').waitFor();
  if(i===1){await until(async()=>/2 \/ 5/.test(await lead.page.locator('.vote-head~.dash-progress-row strong').textContent()),'vote count');assert(!(await lead.page.locator('.voters').textContent()).includes('hidden'));await lead.page.screenshot({path:shots+'online-vote.png'})}
 }
 for(const p of people)await p.page.locator('.vote-result').waitFor();
 await lead.page.screenshot({path:shots+'online-result.png'});

 // The connection drops and returns. Work done meanwhile is neither lost nor counted twice.
 const two=people[1];await two.act('circleView:members');
 await two.context.setOffline(true);server.dropSockets();
 await two.page.locator('[data-act=onlineRetry]').waitFor();
 await lead.act('circleView:members');
 await until(async()=>await lead.page.locator('.members .dash-pill.teal').count()===4,'the lost member shows as offline');
 await server.db.rpc(ids[0],'circle_earn',{p_activity:'errand:1',p_answers:0,p_request:crypto.randomUUID()});
 await two.context.setOffline(false);
 await until(async()=>!await two.page.locator('[data-act=onlineRetry]').count(),'reconnected');
 const led=await lead.page.locator('.members li dd').first().textContent();
 await until(async()=>await two.page.locator('.members li dd').first().textContent()===led,'missed change arrives');

 // Same guest after a refresh, then leaving.
 await two.page.reload();await two.act('dashboard');await two.act('dashCircle');await two.act('circleView:members');
 assert.equal(await two.page.evaluate(()=>JSON.parse(Object.entries(localStorage).find(([k])=>k.startsWith('sb-'))[1]).user.id),ids[1]);
 await until(async()=>await two.page.locator('.members li').count()===5,'still a member');
 await lead.act('onlineLeave');await lead.act('onlineLeaveYes');
 for(const p of people.slice(1,4)){if(p!==two)await p.act('circleView:members');await until(async()=>await p.page.locator('.members li').count()===4,'member left for '+p.i)}
 assert.equal((await server.db.rpc(ids[1],'circle_snapshot')).leader,ids[1],'the longest member leads');
 assert.deepEqual(errors,[]);
 console.log('Five browsers: create, join errors, 5/5, sixth refused, presence, live points, Harvest, vote, reconnect, refresh and leaving passed.');
}catch(error){
 for(const [i,c] of browser.contexts().entries())for(const p of c.pages())await p.screenshot({path:shots+'online-failed-'+i+'.png'}).catch(()=>{});
 console.error(errors);throw error;
}finally{await browser.close();await server.stop()}

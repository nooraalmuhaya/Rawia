// Runs the real migration on a real Postgres, with real simultaneous connections.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {startDatabase} from './postgres.mjs';
import {circleRewards} from '../../rewards.mjs';
const db=await startDatabase();
const {rpc,as,guest,pool}=db;
const fails=async(promise,code)=>assert.rejects(promise,e=>{assert.equal(e.message.includes(code),true,'expected '+code+', got '+e.message);return true});
const earn=(uid,activity,answers=0,request=randomUUID())=>rpc(uid,'circle_earn',{p_activity:activity,p_answers:answers,p_request:request});
const join=(uid,code,name,avatar=0)=>rpc(uid,'circle_join',{p_code:code,p_display:name,p_avatar:avatar});
const create=(uid,name='Noor',who='Leader')=>rpc(uid,'circle_create',{p_name:name,p_display:who,p_avatar:1});
const total=s=>s.members.reduce((n,m)=>n+m.points,0);
// Gives points without playing, so goals can be reached quickly.
const boost=(uid,n)=>pool.query('update public.circle_members set individual_points=individual_points+$2 where user_id=$1 and left_at is null',[uid,n]);
async function circle(size){
 const people=[];for(let i=0;i<size;i++)people.push(await guest());
 let s=await create(people[0]);
 for(let i=1;i<size;i++)await join(people[i],s.code,'P'+i);
 return {people,code:s.code,id:s.id};
}
try{
 // The points list is the game's own.
 const stored=(await pool.query('select activity,repeat,points,per_answer,max_answers from public.circle_rewards order by 1')).rows.map(r=>Object.values(r));
 assert.deepEqual(stored,circleRewards().sort((a,b)=>a[0]<b[0]?-1:1));

 // Create and join.
 const lead=await guest(),s=await create(lead,'  N<oor>‮ ','Sara');
 assert.equal(s.name,'Noor');assert.match(s.code,/^[A-HJ-NP-Z2-9]{6}$/);assert.equal(s.leader,lead);assert.equal(s.members.length,1);assert.equal(s.max,5);
 await fails(create(lead),'in_circle');await fails(join(lead,s.code,'X'),'already_member');
 const bea=await guest();
 await fails(join(bea,'??','B'),'bad_code');await fails(join(bea,'ZZZZZZ','B'),'not_found');await fails(join(bea,s.code,' '),'need_name');await fails(join(bea,s.code,'SARA'),'name_taken');
 assert.equal((await join(bea,' '+s.code.toLowerCase().slice(0,3)+'-'+s.code.slice(3),'Bea')).members.length,2);
 await fails(rpc(null,'circle_create',{p_name:'a',p_display:'b',p_avatar:0}),'permission denied');

 // Twelve people press Join at the same moment. Exactly three places are left.
 const crowd=await Promise.all(Array.from({length:12},guest));
 const results=await Promise.allSettled(crowd.map((u,i)=>join(u,s.code,'C'+i)));
 assert.equal(results.filter(r=>r.status==='fulfilled').length,3);
 for(const r of results)if(r.status==='rejected')assert.match(r.reason.message,/circle_full/);
 let now=await rpc(lead,'circle_snapshot');
 assert.equal(now.members.length,5);assert(now.achievements['full-circle']);
 await fails(join(await guest(),s.code,'Sixth'),'circle_full');

 // One guest pressing Create many times, or joining two Circles at once, ends in one Circle.
 const eager=await guest();
 assert.equal((await Promise.allSettled([1,2,3,4].map(()=>create(eager)))).filter(r=>r.status==='fulfilled').length,1);
 const other=await create(await guest(),'Two'),third=await create(await guest(),'Three'),torn=await guest();
 assert.equal((await Promise.allSettled([join(torn,other.code,'T'),join(torn,third.code,'T')])).filter(r=>r.status==='fulfilled').length,1);

 // Points come from the server's list, once.
 now=await earn(lead,'mission:house');assert.equal(total(now),18);
 assert.equal(total(await earn(lead,'mission:house')),18,'no second payment');
 assert.equal(total(await earn(lead,'tale:jar-harira',999)),36,'answers are limited to the questions in the story');
 await fails(earn(lead,'mission:invented'),'unknown_activity');
 const same=randomUUID();await Promise.all([1,2,3].map(()=>earn(bea,'weekly',0,same)));
 now=await rpc(bea,'circle_snapshot');assert.equal(now.members.find(m=>m.id===bea).rounds,1,'a repeated request counts once');
 assert.equal(now.members.find(m=>m.id===bea).points,37);
 for(let i=0;i<6;i++)await earn(bea,'weekly');
 now=await rpc(bea,'circle_snapshot');assert.equal(now.members.find(m=>m.id===bea).rounds,4);assert.equal(now.members.find(m=>m.id===bea).points,148);
 await earn(bea,'errand:1');now=await earn(bea,'errand:1');assert.equal(now.members.find(m=>m.id===bea).points,166,'one errand each day');

 // Nobody can write to a table, read another Circle, or call an internal function.
 for(const sql of ["update public.circle_members set individual_points=9999","insert into public.circle_votes values ('x',auth.uid(),'water')","delete from public.circles","update public.circles set max_members=1","insert into public.circle_activities (circle_id,user_id,activity,points,request_id) values (gen_random_uuid(),auth.uid(),'weekly',5,gen_random_uuid())"])await fails(as(bea,sql),'permission denied');
 for(const call of ["public.circle__fund('a','water',true)","public.circle__state('"+other.id+"')","public.circle__achieve('"+s.id+"','x')","public.circle__unlock('"+s.id+"',auth.uid())","public.circle__changed('"+s.id+"')"])await fails(as(bea,'select '+call),'permission denied');
 const outsider=await guest();
 for(const table of ['circles','circle_members','circle_activities','circle_harvests','circle_votes','circle_achievements']){
  assert.equal((await as(outsider,'select * from public.'+table)).length,0,table+' is private');
  await fails(as(null,'select * from public.'+table),'permission denied');
 }
 assert.equal((await as(bea,'select * from public.circles')).length,1);assert.equal(await rpc(outsider,'circle_snapshot'),null);
 for(const [uid,topic,extension,ok] of [[bea,s.id,'presence',true],[bea,s.id,'broadcast',false],[bea,other.id,'presence',false],[outsider,s.id,'presence',false]]){
  const put=as(uid,"insert into realtime.messages (topic,extension) values ($1,$2)",['circle:'+topic,extension],'circle:'+topic);
  if(ok)await put;else await fails(put,'row-level security');
 }
 assert.equal((await as(bea,'select * from realtime.messages',[],'circle:'+s.id)).length,1);
 assert.equal((await as(outsider,'select * from realtime.messages',[],'circle:'+s.id)).length,0);

 // Goals, carry-over and shares for each size.
 for(const [i,goal] of [120,220,320,420,500].entries()){
  const c=await circle(i+1),last=c.people.at(-1);
  await boost(c.people[0],goal-1);
  const t=await earn(last,'mission:change');
  assert.equal(t.harvests.length,1);const h=t.harvests[0];
  assert.equal(h.goal,goal);assert.equal(Object.values(h.shares).reduce((a,b)=>a+b),goal);assert.equal(total(t)-goal,9,'extra points carry over');
  assert.equal(h.voters.length,i+1);if(i)assert.equal(h.shares[last],1);
  // Everybody votes at once for the same project.
  await Promise.all(c.people.map(p=>rpc(p,'circle_vote',{p_harvest:h.id,p_project:'water'})));
  const done=(await rpc(last,'circle_snapshot')).harvests[0];
  assert.equal(done.status,'committed');assert.equal(done.project,'water');assert.equal(done.amount,[60,90,120,150,180][i]);assert.equal(done.tie_broken,false);
 }

 // Votes are private while open, cannot be changed, and late members do not vote.
 const v=await circle(3),[a,b,d]=v.people;
 await boost(a,320);let h=(await earn(a,'mission:change')).harvests[0];const vote=(u,p)=>rpc(u,'circle_vote',{p_harvest:h.id,p_project:p});
 const late=await guest();await join(late,v.code,'Late');
 await fails(vote(late,'food'),'not_a_voter');await fails(vote(a,'gold'),'bad_project');await fails(vote(outsider,'food'),'no_circle');
 await vote(a,'food');await fails(vote(a,'water'),'already_voted');
 assert.equal((await rpc(b,'circle_snapshot')).harvests[0].votes[a],'hidden');assert.equal((await as(b,'select * from public.circle_votes')).length,0);
 await vote(b,'water');now=await vote(d,'food');assert.equal(now.harvests[0].project,'food');assert.equal(now.harvests[0].votes[a],'food');
 await fails(vote(b,'food'),'vote_closed');
 // The Leader moves the simulated delivery forward, nobody else.
 await fails(rpc(b,'circle_advance',{p_harvest:h.id}),'leader_only');
 for(const status of ['sent','confirmed'])assert.equal((await rpc(a,'circle_advance',{p_harvest:h.id})).harvests[0].status,status);
 await fails(rpc(a,'circle_advance',{p_harvest:h.id}),'not_found');

 // A tie without the Leader's vote waits for the Leader. Silence for 48 hours does too.
 const tie=await circle(3);await boost(tie.people[0],320);h=(await earn(tie.people[0],'mission:change')).harvests[0];
 await vote(tie.people[1],'food');await vote(tie.people[2],'water');
 await pool.query("update public.circle_harvests set closes_at=now()-interval '1 minute' where id=$1",[h.id]);
 now=await rpc(tie.people[1],'circle_snapshot');assert.equal(now.harvests[0].leader_must_choose,true);assert.deepEqual(now.harvests[0].tied,['food','water']);
 const decide=(u,p)=>rpc(u,'circle_decide',{p_harvest:h.id,p_project:p});
 await fails(decide(tie.people[1],'food'),'leader_only');await fails(decide(tie.people[0],'green'),'bad_project');
 now=await decide(tie.people[0],'water');assert.equal(now.harvests[0].project,'water');assert.equal(now.harvests[0].tie_broken,true);
 const pair=await circle(2);await boost(pair.people[0],220);h=(await earn(pair.people[0],'mission:change')).harvests[0];
 await vote(pair.people[0],'flood');now=await vote(pair.people[1],'green');assert.equal(now.harvests[0].project,'flood','the Leader\'s vote settles a tie');

 // The weekly pantry is stocked when every member has made four deliveries.
 for(const p of pair.people)for(let i=0;i<4;i++)now=await earn(p,'weekly');
 assert(Object.keys(now.achievements).some(k=>k.startsWith('pantry:')));

 // Leader, names, leaving and returning.
 await fails(rpc(pair.people[1],'circle_set_leader',{p_user:pair.people[1]}),'leader_only');
 assert.equal((await rpc(pair.people[0],'circle_set_leader',{p_user:pair.people[1]})).leader,pair.people[1]);
 await fails(rpc(pair.people[0],'circle_profile',{p_display:'p1',p_avatar:0}),'name_taken');
 assert.equal((await rpc(pair.people[0],'circle_profile',{p_display:'نور',p_avatar:0})).members[0].name,'نور');
 const before=total(await rpc(pair.people[0],'circle_snapshot'));
 await rpc(pair.people[1],'circle_leave');now=await rpc(pair.people[0],'circle_snapshot');
 assert.equal(now.leader,pair.people[0]);assert.equal(total(now),before,'points stay with the Circle');
 await fails(earn(pair.people[1],'mission:boats'),'no_circle');assert.equal((await as(pair.people[1],'select * from public.circles')).length,0);
 now=await join(pair.people[1],pair.code,'P1');assert.equal(total(now),before);
 assert.equal(total(await earn(pair.people[1],'weekly')),before,'leaving does not reset the weekly limit');
 await rpc(pair.people[1],'circle_leave');await rpc(pair.people[0],'circle_leave');await fails(join(await guest(),pair.code,'X'),'not_found');
 console.log('Circle database: create, join, race for the last places, sixth player, points, weekly pantry, Harvests, votes, ties, Leader, leaving, privacy and Realtime rules passed.');
}finally{await db.stop()}

// The demo flow: adventure missions feed the weekly theme, roles are locked, evidence is
// recorded, campaigns have themes and milestones, and "Load demo" keeps real saves apart.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {scripts} from './sources.mjs';
const read=n=>readFileSync(new URL('dist/'+n+'.js',import.meta.url),'utf8');
const src=scripts.map(read).join('\n');
const el=()=>({dataset:{},classList:{add(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []}});
function run(code,stored={}){
 const nodes={},env={assert,stored,reloads:0,console,URL,Blob,location:{hash:'',search:'',reload(){env.reloads++}},window:el(),document:{documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??=el()}},Image:class{decode(){return new Promise(()=>{})}},
  localStorage:{getItem(k){return stored[k]??null},setItem(k,v){stored[k]=String(v)},removeItem(k){delete stored[k]}},setTimeout(){},clearTimeout(){}};
 vm.runInNewContext(src+'\n;{'+helpers+code+'\n}',env);
 return stored;
}
const helpers=`
const put=(id,value)=>{$(id).value=value};
const clean=()=>assert(!/undefined|\\[object|NaN|null/.test(ui.innerHTML),screen+' '+(ui.innerHTML.match(/.{80}(undefined|\\[object|NaN|null).{40}/)||[''])[0]);
const join=(club,name)=>{const p=player(0,0,false,club,name);journey.profiles.push(p);defaults(p);memberKey(p);circleOf(p);state=p;journey.active=journey.profiles.length-1;return p};
const finish=(p,id)=>{state=p;const tale=taleById(id);p.tales[id]={i:tale.steps.length,found:[],right:1,picked:-1,done:''};p.tale=id;finishTale();show('tale')};
`;

// 1. One mission from each world counts toward the theme, the Circle and the funding.
run(`
const a=join('NOOR','Amal'),b=join('NOOR','Badr'),week=weekKey();
finish(a,'jar-harira');
let sub=impactSubmission(week);
assert.equal(sub.theme,impactThemeFor().id);assert.equal(sub.members['m:amal'].challenges.length,1);
assert.equal(impactEarned().pending,2);assert.equal(impactEarned().unlocked,0,'nothing unlocks before confirmation');
assert(ui.innerHTML.includes('impact-credit')&&ui.innerHTML.includes('RM 2')&&ui.innerHTML.includes(t('simulatedMoney')));clean();
assert(!impactLearnDone(week));finish(a,'ilm-page');assert(impactLearnDone(week),'two missions finish Learn');
assert.equal(impactCanReach(1),true);assert(circleOf().members[a.id].points>0,'the same missions move the Circle');
finish(b,'ard-well');assert.equal(impactProgress(sub).learners,1);
grant(b,bank.house,journey.profiles);assert.equal(impactProgress(sub).learners,2,'chapters in Al-Jar count too');
assert.equal(impactEarned().pending,8);
// Nothing counts twice, and errands and pantry deliveries are not missions.
const before=JSON.stringify(sub.members);
finish(a,'jar-harira');a.tales['jar-harira'].done='x';finishTale();grant(b,bank.house,journey.profiles);
pay(b,{...balance.rewards.errand},'errand',0);grant(b,weeklyJob(0),journey.profiles);
assert.equal(JSON.stringify(sub.members),before);
// A solo player makes progress on the theme, but no Circle record is written.
const solo=join('','Solo');finish(solo,'ard-well');
assert.equal(impactMyLearn(week).length,1);assert.equal(impactDb().submissions.length,1);assert.equal(impactEarned().pending,0);clean();
// No screen or reward speaks of coins.
for(const lang of [0,1]){
 state=a;a.lang=lang;payout={coins:6,xp:1,diamonds:0,contribution:10};
 for(const html of [currency(),receipt(),bookPayoutText(payout),guidePage(),info('bag'),dashProfilePage(),rewardChips({difficulty:'easy'}),dashHome(),circleSharedView(circleOf())]){assert(!/coins?\\b(?!")|عملات|عملة/i.test(html.replace(/class="[^"]*"/g,'')),html.slice(0,200));assert(!/undefined|NaN/.test(html))}
}
`);

// 2. Roles come from the signed-in person, and nobody approves their own Circle.
run(`
const org=sub=>'orgConfirm:'+encodeURIComponent(sub.id);
const report=(club,names)=>{const people=names.map(n=>join(club,n)),sub=impactSubmission(weekKey(),true,club);people.forEach(p=>{sub.members[impactMemberKey(p)]={challenges:['x','y']};sub.votes[impactMemberKey(p)]='i1'});sub.ideas.push({id:'i1',by:'m:a',name:'',text:'Idea'});sub.chosen='i1';sub.report={what:'Done',helpers:2,beneficiaries:3,photo:''};return sub};
const hers=report('NOOR',['Amal','huda']),other=report('SOUQ',['Celine']);
// Signed out, or as a player, every console leads to the sign-in page.
action('sponsorOpen');assert.equal(screen,'login');clean();action(org(other));assert.equal(impactDb().verifications.length,0);
action('session:player:'+journey.profiles[2].id);assert.equal(screen,'dashboard');assert.equal(state.name,'Celine');
action('sponsorOpen');assert.equal(screen,'login');screen='sponsor';action(org(other));action('sponsorLaunch');assert.equal(impactDb().verifications.length,0);assert.equal(impactDb().campaigns.length,1);
// The wrong role is refused even when the action is sent directly.
for(const who of ['mariam','daniel']){action('session:'+who);assert.equal(screen,'sponsor');clean();action(org(other));assert.equal(impactDb().verifications.length,0,who);assert(!ui.innerHTML.includes('orgConfirm'))}
action('session:daniel');action('sponsorRole:organiser');assert(!ui.innerHTML.includes('orgConfirm'),'there is no role switch');
// Huda is in NOOR, so she sees the report without buttons and cannot decide in any way.
action('session:huda');clean();assert(ui.innerHTML.includes(org(other)));assert(!ui.innerHTML.includes(org(hers)));
for(const act of [org(hers),'orgReturn:'+encodeURIComponent(hers.id),'orgAdopt:NOOR'])action(act);
assert.equal(impactDb().verifications.length,0);assert(!hers.returned);assert(!impactCircleRow('NOOR').organiser);
action('session:faris');action(org(hers));assert.equal(impactDb().verifications.length,1,'another organiser may confirm');
// Membership can also be declared, and it releases an earlier adoption.
action('orgAdopt:SOUQ');action('orgMine:SOUQ');action(org(other));assert.equal(impactDb().verifications.length,1);assert.equal(impactCircleRow('SOUQ').organiser,'');
action('session:huda');action(org(other));assert.equal(impactDb().verifications.length,2);
// Staff see their console on the main menu, not the player's buttons. The choice survives a reload.
action('home');assert(ui.innerHTML.includes('data-act="sponsorOpen"')&&!ui.innerHTML.includes('data-act="begin"'));
for(const lang of [0,1]){state.lang=lang;for(const who of ['huda','mariam','daniel']){action('session:'+who);clean();action('sessionOpen');clean()}}
assert.equal(JSON.parse(stored['rawiya.session.v1']).user,'daniel');
action('sessionOut');assert.equal(screen,'home');assert(ui.innerHTML.includes('data-act="begin"'));
`);

// 3. Evidence and receipts reach the dashboard and the report, and nothing private does.
run(`
const jpeg='data:image/jpeg;base64,QUJD',slip='data:image/jpeg;base64,UkVD';
const a=join('NOOR','Amal'),sub=impactSubmission(weekKey(),true,'NOOR'),key=impactMemberKey(a);
sub.members[key]={challenges:['x','y']};sub.ideas.push({id:'i1',by:key,name:'Amal',text:'Private idea'});sub.votes[key]='i1';sub.chosen='i1';
action('dashImpact');action('impactStep3');clean();
put('impactWhat','Private report');put('impactHelpers','4');put('impactBenefit','9');put('impactNote','<b>Meals</b> for nine homes');impactPhoto=jpeg;action('impactReport');
assert.equal(sub.report.note,'<b>Meals</b> for nine homes');
const c=impactDb().campaigns[0],seen=()=>{action('session:daniel');clean();return ui.innerHTML};
assert(!seen().includes(jpeg),'evidence waits for the organiser');
action('session:faris');action('orgConfirm:'+encodeURIComponent(sub.id));
action('session:mariam');const id=encodeURIComponent(impactDb().ledger[0].id);
action('charityReceipt:'+id);impactPhoto=slip;put('receiptAmount','20');put('receiptDate',today());
// A full store records nothing, so there is never a delivery without its receipt.
const keep=localStorage.setItem;localStorage.setItem=()=>{throw Error('full')};action('charityDeliver:'+id);assert.equal(impactDb().ledger[0].deliveredAt,'');assert(!impactDb().ledger[0].receipt);
localStorage.setItem=keep;action('charityDeliver:'+id);assert.equal(impactDb().ledger[0].receipt.amount,20);clean();
for(const lang of [0,1]){
 state.lang=lang;
 for(const html of [seen(),sponsorReportHtml(c)]){
  assert(html.includes(jpeg)&&html.includes(slip));assert(html.includes('&lt;b&gt;Meals'));assert(!html.includes('<b>Meals'));
  assert(html.includes('RM 20')||html.includes('RM 20'));
 }
 const csv=sponsorCsv(c);assert(csv.includes('Meals')&&csv.includes('"20"')&&!csv.includes('base64'));
 for(const report of [seen(),sponsorReportHtml(c),csv])for(const secret of ['Amal','NOOR','Private'])assert(!report.includes(secret),secret);
}
// A photo sent before the form promised the sponsor would see it stays with the organiser.
delete sub.report.forSponsor;assert.equal(sponsorEvidence(c).length,0);
`);
console.log('Demo flow: missions feed the weekly theme and funding, role locks, evidence and receipts passed.');

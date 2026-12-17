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

// 4. Custom themes and milestone bonuses, always under the cap.
run(`
const base={id:'c',themes:['a'],seats:4,cap:1000,rateLearn:1,rateShare:0,rateActivity:0,from:'',closedAt:'',milestones:[{at:100,bonus:50},{at:50,bonus:20}]};
const rec=(id,people,extra={})=>({id:'r'+id,theme:'a',sample:'',challenges:1,shared:true,activity:true,verified:true,verifiedAt:'2026-12-1'+id,confirmed:people,people:[],...extra});
let r=campaignUnlock(base,[rec(1,['a'])]);assert.equal(r.unlocked,1);assert.equal(r.bonus,0);assert.equal(r.reached,1);
r=campaignUnlock(base,[rec(1,['a']),rec(2,['a','b'])]);assert.equal(r.unlocked,22);assert.equal(r.byRecord.r2.bonus,20);assert.equal(r.milestones,1);
r=campaignUnlock(base,[rec(1,['a','b','c','d'])]);assert.equal(r.unlocked,71,'one activity may pass both points');
// Waiting activities show the bonus as pending only.
r=campaignUnlock(base,[rec(1,['a']),rec(2,['b'],{verified:false,verifiedAt:'',confirmed:undefined,people:[{key:'b'}]})]);assert.equal(r.unlocked,1);assert.equal(r.pending,21);assert.equal(r.reached,1);
for(const cap of [0,.5,1,10,21,22,60,71,500]){r=campaignUnlock({...base,cap},[rec(1,['a','b']),rec(2,['c','d']),rec(3,['e'],{verified:false})]);assert(r.unlocked+r.pending<=cap+1e-9&&r.remaining>=0);assert.equal(Math.round((r.unlocked+r.remaining)*100),cap*100)}
// Through the form: validation, the player's view and the live line.
state.lang=0;action('session:daniel');action('sponsorNew');clean();
const form=v=>Object.entries(v).forEach(([k,x])=>put('sponsor'+k,x));
form({Name:'Local',Company:'Acme',Goal:'Goal',Seats:'2',Cap:'60',Learn:'5',Share:'10',Activity:'20',TitleEn:'<i>Kind</i> streets',TitleAr:'شوارع لطيفة',At1:'50',Bonus1:'15',At2:'50',Bonus2:'30'});
const count=impactDb().campaigns.length;action('sponsorLaunch');assert.equal(impactDb().campaigns.length,count,'two bonuses at one point');
put('sponsorAt2','101');action('sponsorLaunch');assert.equal(impactDb().campaigns.length,count);
put('sponsorAt2','100');action('sponsorLaunch');assert.equal(impactDb().campaigns.length,count+1);
const c=impactDb().campaigns.at(-1);impactDb().campaigns=[c];clean();assert(ui.innerHTML.includes('&lt;i&gt;Kind'));
action('sponsorDuplicate');assert.equal(impactDrafts.sponsorBonus2,'30');assert.equal(impactDrafts.sponsorTitleAr,'شوارع لطيفة');action('sponsorCancel');
const a=join('NOOR','Amal');finish(a,'jar-harira');finish(a,'ilm-page');
action('session:player:'+a.id);action('dashImpact');clean();assert(ui.innerHTML.includes('&lt;i&gt;Kind')&&!ui.innerHTML.includes('<i>Kind'));
state.lang=1;action('dashImpact');assert(ui.innerHTML.includes('شوارع لطيفة'));state.lang=0;
assert.equal(impactEarned().pending,25,'two missions and the 50% bonus');
const sub=impactSubmission(weekKey());sub.ideas.push({id:'i1',by:'m:amal',name:'',text:'x'});sub.votes['m:amal']='i1';sub.chosen='i1';sub.report={what:'x',helpers:1,beneficiaries:1,photo:'',forSponsor:true};
action('session:faris');action('orgConfirm:'+encodeURIComponent(sub.id));
assert.equal(impactDb().ledger[0].amount,55);assert.equal(impactDb().ledger[0].bonus,15);
// Someone who joins the week later cannot move a milestone or a released amount.
sub.members['m:late']={challenges:['x']};assert.equal(campaignUnlock(c,impactRecords()).unlocked,55);
// A second Circle passes 100%, but only what is left under the cap is released.
const b=join('SOUQ','Badr');finish(b,'jar-harira');const two=impactSubmission(weekKey());Object.assign(two,{chosen:'i1',ideas:[{id:'i1',by:'m:badr',name:'',text:'x'}],votes:{'m:badr':'i1'},report:{what:'x',helpers:1,beneficiaries:1,photo:''}});
action('session:faris');action('orgConfirm:'+encodeURIComponent(two.id));assert.equal(impactDb().ledger[1].amount,5);assert.equal(campaignUnlock(c,impactRecords()).unlocked,60);
state=a;action('session:player:'+a.id);assert(ui.innerHTML.includes('Your participation unlocked')&&ui.innerHTML.includes('RM 55'));
for(const lang of [0,1]){state.lang=lang;action('session:daniel');clean();assert(!/undefined|NaN/.test(sponsorReportHtml(c)+sponsorCsv(c)))}
`);

// 5. "Load demo" fills its own storage, plays through, and leaves real saves untouched.
for(const lang of [0,1]){
 const stored=run(`const p=join('HOME','Real');state.lang=${lang};save();impactSave();action('sessionOpen');assert(ui.innerHTML.includes('sessionLoad'));clean();action('sessionLoad')`);
 const real=()=>JSON.stringify(Object.entries(stored).filter(([k])=>!k.includes('showcase')).sort()),before=real();
 run(`
 assert(showcaseMode);assert.equal(screen,'login');assert.equal(state.lang,${lang});clean();assert(ui.innerHTML.includes('demo-banner'));
 assert.equal(journey.profiles.length,4);const c=impactDb().campaigns[0];
 assert.equal(impactDb().campaigns.length,1);assert.equal(c.name,'Knowledge for Good');assert.equal(c.cap,5000);assert.equal(c.seats,500);
 const m=sponsorMetrics(c),r=campaignUnlock(c,impactRecords());
 assert.equal(new Set(impactDb().submissions.map(x=>x.circle)).size,3);assert.equal(m.verifiedActivities,10);assert.equal(m.used,r.unlocked);assert(r.unlocked>1500&&r.unlocked<4000);
 assert.equal(m.participants,13);assert(m.retention>90);assert.equal(m.organisations,1);assert.equal(impactDb().ledger.filter(e=>e.receipt).length,9);assert.equal(impactDb().ledger.filter(e=>!e.deliveredAt).length,1);
 for(const e of impactDb().ledger){assert.equal(e.amount,r.byRecord[e.record].unlocked);assert(e.at>=c.from&&e.at<=impactNow());if(e.receipt)assert(e.receipt.date<=today()&&e.receipt.amount<=e.amount)}
 for(const who of ['daniel','mariam','faris','huda']){action('session:'+who);clean();assert(ui.innerHTML.includes('demo-banner')&&ui.innerHTML.includes(t('simulatedMoney')))}
 assert(sponsorReportHtml(c).includes(t('simulatedMoney')));for(const name of ['NUR','CAMPUS LIGHTS','KAMPUNG'])assert(!(sponsorReportHtml(c)+sponsorCsv(c)).includes(name));
 // The three-minute story, with the real actions.
 const amal=journey.profiles[0],solve=()=>{const j=challenge;if(j.kind==='math')$('quantity').value=String(j.answer[0]);else if(j.kind==='match')j.answer.forEach((v,i)=>{action('pick'+i);action('pick'+v)});else if(j.kind==='allocate')j.answer.forEach((v,i)=>{for(let k=0;k<v;k++)action('pick'+(i*2+1))});else j.answer.forEach(v=>action('pick'+v));action('check')};
 action('session:player:'+amal.id);assert.equal(state,amal);clean();
 action('dashWorld:ard');action('taleGo:ard-pipes');assert.equal(screen,'brief');
 finish(amal,'ard-pipes');action('dashImpact');assert.equal(impactStep??impactSuggestedStep(weekKey()),0);
 action('impactLearn0');solve();assert(impactLearnDone(weekKey()));
 action('impactStep1');put('impactIdea','Soup for the street');action('impactIdeaSave');action('impactVote1');action('impactStart');
 const sub=impactSubmission(weekKey());assert(sub.chosen);
 action('impactStep3');put('impactWhat','Cooked');put('impactHelpers','4');put('impactBenefit','12');put('impactNote','Twelve bowls');action('impactReport');clean();
 const was=impactEarned();assert(was.pending>0);
 action('session:huda');action('orgConfirm:'+encodeURIComponent(sub.id));assert(!impactVerification(sub.id),'her own Circle');
 action('session:faris');action('orgConfirm:'+encodeURIComponent(sub.id));assert(impactVerification(sub.id));
 assert.equal(impactEarned('NUR CIRCLE').unlocked,was.unlocked+was.pending);
 const pledge=impactDb().ledger.at(-1);action('session:mariam');action('charityReceipt:'+encodeURIComponent(pledge.id));impactPhoto='data:image/jpeg;base64,QUJD';put('receiptAmount',String(pledge.amount));put('receiptDate',today());action('charityDeliver:'+encodeURIComponent(pledge.id));assert(pledge.receipt);
 action('session:daniel');assert(ui.innerHTML.includes('Twelve bowls'));clean();
 `,stored);
 assert.equal(real(),before,'real saves are untouched');
 // A reload keeps the demo where it was. Starting again resets it, and leaving restores the real app.
 run(`assert(showcaseMode);assert.equal(sessionUser().id,'daniel');assert.equal(impactDb().ledger.length,11);action('sessionLoad')`,stored);
 run(`assert.equal(impactDb().ledger.length,10);assert.equal(screen,'login');action('sessionClear')`,stored);
 assert(!Object.keys(stored).some(k=>k.includes('showcase')));assert.equal(real(),before);
 run(`assert(!showcaseMode);assert.equal(state.name,'Real');assert.equal(impactDb().submissions.length,0);assert(!demoBanner())`,stored);
}
// 6. Every screen that shows sponsor funding carries the label, in both languages.
run(`
const p=join('NOOR','Amal');
for(const lang of [0,1]){
 state.lang=lang;
 for(const act of ['dashHome','dashCircle','circleView:members','circleView:shared','circleView:vote','circleView:history','dashMyImpact','actView:overview','actView:projects','actView:history','dashImpact','impactMode:week','impactMode:record','impactMode:support','impactMode:legacy','guide','session:daniel','sponsorNew','session:huda','session:mariam']){action(act);assert(ui.innerHTML.includes(t('simulatedMoney')),act);clean()}
 const solo=join('','Solo'+lang);solo.lang=lang;for(const act of ['dashHome','dashCircle','dashMyImpact','dashImpact']){action(act);assert(ui.innerHTML.includes(t('simulatedMoney')),'solo '+act)}state=p;
}
`);
console.log('Demo flow: missions feed the weekly theme, role locks, evidence, receipts, milestones, Load demo and money labels passed.');

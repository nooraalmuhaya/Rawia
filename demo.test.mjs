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
console.log('Demo flow: missions feed the weekly theme and funding passed.');

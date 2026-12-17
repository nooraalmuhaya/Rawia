import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {scripts} from './sources.mjs';
const read=n=>readFileSync(new URL('dist/'+n+'.js',import.meta.url),'utf8');
const src=scripts.map(read).join('\n');
const el=()=>({dataset:{},classList:{add(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []}});
function run(code,stored={},extra={}){
 const nodes={};
 const env={assert,stored,console,URL,Blob,window:{...el(),...extra},document:{documentElement:{},addEventListener(){},getElementById(id){return nodes[id]??=el()}},Image:class{decode(){return new Promise(()=>{})}},
  localStorage:{getItem(k){return stored[k]??null},setItem(k,v){stored[k]=String(v)}},setTimeout(){},clearTimeout(){}};
 return vm.runInNewContext(src+'\n;(async()=>{'+code+'\n})()',env);
}
const helpers=`
const put=(id,value)=>{$(id).value=value};
const clean=()=>{assert(!/undefined|\\[object|NaN/.test(ui.innerHTML),screen+' '+(ui.innerHTML.match(/.{60}(undefined|\\[object|NaN).{40}/)||[''])[0])};
const member=(club,name)=>{const p=player(0,0,false,club,name);journey.profiles.push(p);return p};
const be=p=>{state=p;journey.active=journey.profiles.indexOf(p);defaults(p);action('dashImpact')};
function solveNow(){
 assert.equal(screen,'impactQuiz');const j=challenge;
 action('hintJob');assert.equal($('clue').innerHTML,tr(j.hint));
 const before=JSON.stringify([state.health,state.stage,state.coins,state.xp,state.diamonds,state.contribution,state.done]);
 $('quantity').value='';action('check');assert.equal(screen,'impactQuiz','premature '+j.id);
 const pick=i=>action('pick'+i);
 if(j.kind==='math')$('quantity').value=String(j.answer[0]);
 else if(j.kind==='match')j.answer.forEach((v,i)=>{pick(i);pick(v)});
 else if(j.kind==='allocate')j.answer.forEach((v,i)=>{for(let k=0;k<v;k++)pick(i*2+1)});
 else j.answer.forEach(pick);
 action('check');assert.equal(screen,'dashboard',j.id);
 assert.equal(JSON.stringify([state.health,state.stage,state.coins,state.xp,state.diamonds,state.contribution,state.done]),before,'Impact must not change the main journey');
}
const learn=()=>{for(const i of [0,1]){action('impactLearn'+i);solveNow()}};
`;

// Funding: caps, tier order and confirmation.
await run(`
const campaign={id:'c',themes:['a'],cap:100,rateLearn:2,rateShare:10,rateActivity:20,from:'2026-01-01',closedAt:''};
const rec=(id,extra={})=>({id,theme:'a',sample:'',challenges:5,shared:true,activity:true,verified:true,verifiedAt:'2026-12-1'+id,...extra});
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
let r=campaignUnlock(campaign,[rec(1)]);
assert.equal(r.unlocked,40);assert.equal(r.remaining,60);same(r.byTier,{1:10,2:10,3:20});
// The third record only gets what is left, and the fourth gets nothing.
r=campaignUnlock(campaign,[rec(4),rec(3),rec(2),rec(1)]);
assert.equal(r.unlocked,100);assert.equal(r.remaining,0);
assert.equal(r.byRecord[1].unlocked,40);assert.equal(r.byRecord[3].unlocked,20);assert.equal(r.byRecord[4].unlocked,0);
for(const cap of [0,-5,.01,.1,39.99,40,40.01,1e9,'abc',NaN])for(let n=0;n<9;n++){
 const result=campaignUnlock({...campaign,cap,rateLearn:.1,rateShare:.2},Array.from({length:n},(_,i)=>rec(i,{challenges:i})));
 const top=Math.max(0,Number(cap)||0);
 assert(result.unlocked<=top&&result.remaining>=0&&result.unlocked+result.pending<=top+1e-9);
 assert.equal(Math.round((result.unlocked+result.remaining)*100),Math.round(top*100));
}
// Tiers open in order. A later tier never opens without the one before it.
same(campaignUnlock(campaign,[rec(1,{shared:false,activity:false})]).byTier,{1:10,2:0,3:0});
same(campaignUnlock(campaign,[rec(1,{activity:false})]).byTier,{1:10,2:10,3:0});
same(campaignUnlock(campaign,[rec(1,{shared:false})]).byTier,{1:10,2:0,3:0});
same(campaignUnlock(campaign,[rec(1,{challenges:0})]).byTier,{1:0,2:0,3:0});
// Without confirmation everything is pending.
r=campaignUnlock(campaign,[rec(1,{verified:false,verifiedAt:''})]);assert.equal(r.unlocked,0);assert.equal(r.pending,40);assert.equal(r.remaining,100);
assert.equal(campaignUnlock(campaign,[rec(1,{theme:'b'})]).unlocked,0);
assert.equal(campaignUnlock({...campaign,from:'2027-01-01'},[rec(1)]).unlocked,0);
assert.equal(campaignUnlock({...campaign,closedAt:'2026-12-10'},[rec(1)]).unlocked,0);
assert.equal(campaignUnlock(campaign,[rec(1,{sample:'x'})]).unlocked,0);
const frozen=Object.freeze([Object.freeze(rec(2)),Object.freeze(rec(1))]);campaignUnlock(Object.freeze(campaign),frozen);
// Arabic digits and unsafe numbers.
assert.equal(impactNumber('٧٠٠'),700);assert.equal(impactNumber('1,000.50'),1000.5);
for(const bad of ['','-1','1e9','abc','1.234'])assert(Number.isNaN(impactNumber(bad)));
// Themes rotate weekly from the first week.
assert.equal(impactThemeFor('2026-12-14').id,'neighbour');assert.equal(impactThemeFor('2026-12-21').id,'amanah');
assert.equal(impactThemeFor('2026-12-07').id,'environment');assert.equal(impactThemeFor('2027-01-11').id,'neighbour');
`);

// Every new text has both languages, and every card says where it comes from.
await run(`
const pairs=[];
const walk=x=>{if(Array.isArray(x)&&x.length===2&&x.every(v=>typeof v==='string'))pairs.push(x);else if(x&&typeof x==='object')Object.values(x).forEach(walk)};
[impactThemes,impactSteps,impactGroups,impactPartners,impactOrganisers,sponsorSeasons,STORY.sponsorConsole,STORY.bookContinue].forEach(walk);
assert(pairs.length>100);
for(const [en,ar] of pairs){assert(en.trim()&&ar.trim());assert(/^\\d+$/.test(en)||/[\\u0600-\\u06ff]/.test(ar),en);assert(!/[\\u0600-\\u06ff]/.test(en),en)}
assert.equal(impactThemes.length,4);
for(const theme of impactThemes){
 const cards=[...theme.learn,theme.legacy.story],jobs=[...theme.learn.map(x=>x.job),theme.legacy.job];
 for(const c of cards){assert(c.source&&c.reviewStatus);if(c.source!==fictional)assert.equal(c.reviewStatus,'needs-review')}
 for(const j of jobs){assert(!bank[j.id]);assert(j.answer.length);if(j.kind==='allocate')assert.equal(j.items.length,j.answer.length);if(j.kind==='match')assert.equal(j.items.length,6)}
}
`);
for(const file of ['impact','sponsor','session','showcase']){
 const text=read(file);
 assert(!/d[T]\('[^']*'\)/.test(text),'missing Arabic in '+file);
 for(const [,en,ar] of text.matchAll(/dT\('((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'\)/g)){
  assert(en.trim()&&ar.trim(),en);assert(/[؀-ۿ]/.test(ar),'Arabic text expected for '+en);assert(!/[؀-ۿ]/.test(en),en);
 }
}

// An old v2 save loads with nothing lost, and nothing is written on load.
{
 const old={profiles:[{hero:1,lang:0,sound:false,club:'JAR',name:'Old',stage:14,coins:61,diamonds:2,xp:88,done:['house','lantern'],week:'2026-01-05',contribution:40,rounds:2,weekly:false,book:{active:true,step:1,pages:['ihsan-rahma'],finished:false}}],active:0};
 const stored={'rawiya.al-jar.profiles.v2':JSON.stringify(old)};
 await run(`
 assert.equal(stored['rawiya.impact.v1'],undefined);
 for(const [k,v] of Object.entries({hero:1,stage:14,coins:61,diamonds:2,xp:88,name:'Old',club:'JAR'}))assert.equal(state[k],v);
 assert.equal(JSON.stringify(state.impact),'{"themeWeek":"","steps":{},"ideas":[],"votes":{},"legacy":[]}');
 state.impact.themeWeek='kept';defaults(state);assert.equal(state.impact.themeWeek,'kept');
 action('missions');assert(ui.innerHTML.includes(STORY.bookContinue[0]));
 `,stored);
 const broken={'rawiya.impact.v1':'{"campaigns":5}'};
 await run(`assert.equal(impactDb().campaigns.length,1)`,broken);
 await run(`assert.equal(impactDb().campaigns.length,1)`,{'rawiya.impact.v1':'not json'});
}

// A solo player can learn and apply, but not reach Share.
await run(helpers+`
const solo=member('','');be(solo);clean();
assert.equal(impactCanReach(0),true);assert.equal(impactCanReach(1),false);assert.equal(impactCanReach(2),false);
action('impactStep1');put('impactIdea','Too early');action('impactIdeaSave');assert.equal(solo.impact.ideas.length,0);
action('impactStep0');learn();assert.equal(impactCanReach(1),true);
action('impactStep1');put('impactIdea','  ');action('impactIdeaSave');assert.equal(solo.impact.ideas.length,0);
put('impactIdea','Carry shopping');action('impactIdeaSave');assert.equal(solo.impact.ideas.length,1);
for(const step of [2,3,4]){assert.equal(impactCanReach(step),false);action('impactStep'+step);assert(ui.innerHTML.includes('data-act="create"'));assert(!ui.innerHTML.includes('impactVote'))}
action('impactVote0');action('impactStart');action('impactReport');
assert.equal(impactDb().submissions.length,0);
assert.equal(loadJourney().profiles[0].impact.ideas.length,1);
`);

// The whole loop: two Circles, a tie, a returned report, pledges and Legacy.
await run(helpers+`
const a=member('JAR','Amal'),b=member('JAR','Badr'),c=member('SOUQ','Celine');
be(a);action('impactGroup0');learn();
action('impactStep1');put('impactIdea','<img src=x onerror=alert(1)>" help');action('impactIdeaSave');
assert(!ui.innerHTML.includes('<img src=x'));
action('impactVote0');
be(b);learn();action('impactStep1');put('impactIdea','Second idea '+'x'.repeat(300));action('impactIdeaSave');
const sub=impactSubmission(weekKey());assert.equal(sub.ideas[1].text.length,140);
action('impactVote1');action('impactStart');
assert.equal(sub.chosen,'i1','a tie goes to the first idea');
action('impactVote1');assert.equal(sub.votes['m:badr'],'i2');
action('impactStep3');clean();put('impactWhat','Cooked');put('impactHelpers','0');put('impactBenefit','٩');action('impactReport');assert.equal(sub.report,null);
put('impactHelpers','4');action('impactReport');assert.equal(sub.report.beneficiaries,9);assert.equal(impactStep,4);clean();
assert.equal(impactDb().ledger.length,0);
let demo=campaignUnlock(impactDb().campaigns[0],impactRecords());assert.equal(demo.unlocked,0);assert.equal(demo.pending,38);
action('home');action('sponsorOpen');assert.equal(screen,'login');clean();
action('session:huda');clean();assert(!ui.innerHTML.includes('<img src=x'));
action('orgAdopt:JAR');action('session:faris');action('orgConfirm:'+encodeURIComponent(sub.id));assert.equal(impactDb().verifications.length,0,'only the adopting organiser may confirm');
action('session:huda');action('orgReturn:'+encodeURIComponent(sub.id));assert(sub.returned);
be(b);assert(ui.innerHTML.includes('impactReport'));put('impactWhat','Cooked and delivered');put('impactHelpers','4');put('impactBenefit','9');action('impactReport');
action('home');action('sponsorOpen');action('session:huda');
action('orgConfirm:'+encodeURIComponent(sub.id));action('orgConfirm:'+encodeURIComponent(sub.id));
assert.equal(impactDb().verifications.length,1);assert.equal(impactDb().ledger.length,1);assert.equal(impactDb().ledger[0].amount,38);
action('session:idris');clean();action('charityDeliver:'+encodeURIComponent(impactDb().ledger[0].id));assert.equal(impactDb().ledger[0].deliveredAt,'');
action('session:mariam');const pledge=impactDb().ledger[0],deliver=()=>action('charityDeliver:'+encodeURIComponent(pledge.id));
action('charityReceipt:'+encodeURIComponent(pledge.id));assert(ui.innerHTML.includes('receiptPhoto'));clean();
// A receipt needs a picture, an amount inside the pledge, and a date that has come.
const receipt=(photo,amount,date)=>{impactPhoto=photo;put('receiptAmount',amount);put('receiptDate',date);deliver()},jpeg='data:image/jpeg;base64,AAAA';
for(const bad of [['','38','2026-12-01'],[jpeg,'0','2026-12-01'],[jpeg,'38.01','2026-12-01'],[jpeg,'38','2099-01-01'],[jpeg,'38',''],['data:text/html;base64,AAAA','38','2026-12-01']]){receipt(...bad);assert.equal(pledge.deliveredAt,'',bad.join())}
receipt(jpeg,'30','2026-12-01');assert(pledge.deliveredAt);assert.equal(JSON.stringify(pledge.receipt),JSON.stringify({photo:jpeg,amount:30,date:'2026-12-01'}));clean();
be(a);assert(ui.innerHTML.includes('RM 38'));clean();
// Later play never changes a confirmed amount.
sub.members['m:late']={challenges:['x','y']};assert.equal(campaignUnlock(impactDb().campaigns[0],impactRecords()).unlocked,38);delete sub.members['m:late'];

// Legacy: pending questions stay private, and a Circle cannot approve its own.
action('impactMode:legacy');action('impactLegacyTheme2');clean();
const fill=()=>{put('impactStoryText','');put('impactQuestion','Is <b>this</b> safe?');put('impactHint','A & B');['One','Two','Three'].forEach((x,i)=>put('impactOption'+i,x));put('impactCorrect','1')};
fill();action('impactItemSave');assert.equal(impactItems().length,0);
action('impactLegacyPlay');solveNow();fill();action('impactItemSave');
const item=impactItems()[0];assert.equal(item.kind,'decision');assert.equal(item.items.length,3);assert.equal(item.createdBy,'Amal');assert.equal(item.status,'pending');
assert.equal(legacyPlayable(item,'SOUQ'),false);assert.equal(legacyReviewable(item,'JAR'),false);
action('impactItemApprove:'+encodeURIComponent(item.id));assert.equal(item.status,'pending');
be(c);impactLegacyOpen='malaysia';action('impactMode:legacy');
action('impactItemPlay:'+encodeURIComponent(item.id));assert.equal(screen,'dashboard','pending question must not open');
action('impactItemApprove:'+encodeURIComponent(item.id));assert.equal(item.status,'approved');
action('impactItemPlay:'+encodeURIComponent(item.id));assert(!ui.innerHTML.includes('<b>this</b>'));solveNow();
assert.equal(JSON.stringify(legacyScore('JAR')),'{"approved":1,"reached":1,"sessions":0,"total":2}');
be(a);impactLegacyOpen='malaysia';action('impactMode:legacy');
put('impactDate','2099-01-01');put('impactPlace','Campus mosque');put('impactExpected','30');action('impactSessionSave');
const project=impactLegacyProject('malaysia');assert(project.session);clean();
action('home');action('sponsorOpen');action('session:huda');action('orgConfirm:'+encodeURIComponent(project.id));assert.equal(legacyScore('JAR').sessions,0,'a future session cannot be confirmed');
project.session.date='2026-01-01';action('orgConfirm:'+encodeURIComponent(project.id));assert.equal(legacyScore('JAR').sessions,1);assert.equal(impactDb().ledger.length,2);

// Campaign form, duplicate, end, sample data and reports.
action('session:daniel');action('sponsorNew');clean();
const form=(values)=>Object.entries(values).forEach(([k,v])=>put('sponsor'+k,v));
form({Name:'=HYPERLINK("x")',Company:'Invented Co',Goal:'A goal',Seats:'10',Cap:'0',Learn:'1',Share:'1',Activity:'1',Charity:'books',Season:'ramadan'});
action('sponsorLaunch');assert.equal(impactDb().campaigns.length,1);
put('sponsorCap','25');action('sponsorLaunch');assert.equal(impactDb().campaigns.length,2);
const fresh=impactDb().campaigns[1];assert.equal(fresh.sponsor,'Invented Co (demo)');assert.equal(campaignUnlock(fresh,impactRecords()).unlocked,0,'old results never count twice');
assert(sponsorCsv(fresh).includes('"\\'=HYPERLINK(""x"")"'));
action('sponsorDuplicate');assert(sponsorForm);assert.equal(impactDrafts.sponsorSeason,'ramadan');action('sponsorCancel');
action('sponsorEnd');assert(fresh.closedAt);
const real=impactDb().campaigns[0],before=JSON.stringify(sponsorMetrics(real));
action('sponsorSample');clean();const sample=impactDb().campaigns.find(x=>x.sample),m=sponsorMetrics(sample);
assert(m.participants>0&&m.retention>0&&m.retention<=100&&m.used<=sample.cap);assert.equal(m.used,campaignUnlock(sample,impactRecords()).unlocked);
assert.equal(JSON.stringify(sponsorMetrics(real)),before,'sample data must stay separate');
assert(sponsorCsv(sample).includes('SAMPLE DATA'));assert(sponsorReportHtml(sample).includes('SAMPLE DATA'));
for(const report of [sponsorCsv(real),sponsorReportHtml(real)])for(const secret of ['Amal','Badr','JAR','SOUQ','Cooked'])assert(!report.includes(secret),secret);
action('sponsorSampleOff');assert(!impactDb().submissions.some(r=>r.sample));assert.equal(JSON.stringify(sponsorMetrics(real)),before);
// The ledger always matches the calculation.
for(const x of impactDb().campaigns)assert.equal(impactDb().ledger.filter(e=>e.campaign===x.id).reduce((s,e)=>s+e.amount,0),campaignUnlock(x,impactRecords()).unlocked);

// Every page, both languages. Escape always leads back.
for(const lang of [0,1])for(const p of [a,c]){
 p.lang=lang;be(p);
 for(const mode of ['week','record','support','legacy']){action('impactMode:'+mode);clean()}
 action('impactMode:week');for(let i=0;i<5;i++){action('impactStep'+i);clean()}
 action('impactStep0');action('impactLegacyPlay');clean();back();assert.equal(screen,'dashboard');back();assert.equal(screen,'home');
 action('sponsorOpen');for(const who of ['daniel','huda','mariam']){action('session:'+who);clean()}
 back();assert.equal(screen,'home');
 action('dashboard');action('dashHome');clean();back();
}
const keep=JSON.parse(stored['rawiya.impact.v1']);assert.equal(keep.ledger.length,2);assert(!stored['rawiya.al-jar.profiles.v2'].includes('rawiya.impact'));
for(const p of [a,b,c]){assert.equal(p.coins+p.xp+p.diamonds+p.contribution+p.done.length+p.stage,0)}
// A full or blocked browser store must not stop play.
localStorage.setItem=()=>{throw Error('full')};be(a);action('impactMode:record');clean();
`);

// Cloud sync: silent without a session, and photos or samples are never sent.
{
 const sent=[];
 const cloud=session=>({auth:{getSession:async()=>({data:{session}})},from:table=>({
  select:()=>({eq:async()=>({data:[{role:'organiser',circle:''}],error:null}),then:(ok)=>ok({data:[],error:null})}),
  upsert:async row=>{sent.push([table,row]);return {error:null}}})});
 const code=helpers+`
 const p=member('JAR','Amal');be(p);learn();const s=impactSubmission(weekKey());s.report={photo:'data:image/jpeg;base64,AAAA',what:'x'};impactTouch(s);sponsorLoadSample();await impactPush();`;
 await run(code,{},{rawiyaCloud:cloud(null)});assert.equal(sent.length,0);
 await run(code,{},{rawiyaCloud:cloud({user:{id:'u'}})});
 assert(sent.some(([table])=>table==='impact_submissions'));
 assert(!JSON.stringify(sent).includes('base64'));assert(!JSON.stringify(sent).includes('sample'));
}
console.log('Impact: caps, tiers, full Circle loop, Legacy review, sponsor reports, old saves, EN + AR pages and sync rules passed.');

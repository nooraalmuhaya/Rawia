'use strict';
// Numeric fields in rewards are independent. Week keys are Mondays in UTC.
// The demo route (#demo) keeps its own saves, so a presentation can never touch a real journey.
const demoMode=typeof location!=='undefined'&&/[#?&]demo\b/.test(location.hash+location.search);
// "Load demo" (showcase.js) also has its own saves. The flag is read once, when the page opens.
const showcaseFlag='rawiya.showcase.v1';
const showcaseMode=!demoMode&&(()=>{try{return JSON.parse(localStorage.getItem(showcaseFlag))?.showcase===true}catch{return false}})();
const uiLangKey='rawiya.lang.v1';
const savedUiLang=()=>{try{return typeof localStorage!=='undefined'&&localStorage.getItem(uiLangKey)==='0'?0:1}catch{return 1}};
const saveUiLang=lang=>{try{if(typeof localStorage!=='undefined')localStorage.setItem(uiLangKey,String(lang))}catch{}};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
// Turns on once saved journeys are loaded. Until then nothing is credited to a Circle.
let journeyLive=false,harvestNews=false;
const balance={
  rounds:4,targets:[180,330,465,600,725],
  rewards:{
    easy:{coins:6,diamonds:0,xp:8,contribution:10},
    medium:{coins:12,diamonds:0,xp:15,contribution:18},
    hard:{coins:20,diamonds:1,xp:25,contribution:30},
    story:{coins:6,diamonds:0,xp:10,contribution:10},
    storyAnswer:{coins:1,diamonds:0,xp:3,contribution:2},
    errand:{coins:12,diamonds:0,xp:15,contribution:18},
    delivery:{coins:8,diamonds:0,xp:10,contribution:0},
    weekly:{coins:35,diamonds:1,xp:40,contribution:0}
  }
};
function weekKey(now=new Date()){
  const day=new Date(now);
  day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);
  return day.toISOString().slice(0,10);
}
function player(hero,lang,sound,club='',name=''){
  return {id:newId(),seeded:true,hero,lang,sound,club,name,stage:0,coins:0,diamonds:0,xp:0,done:[],week:weekKey(),contribution:0,rounds:0,weekly:false,voice:true,subs:true,volume:80,ambience:true};
}
function rollover(p,week=weekKey()){
  if(p.week!==week){p.week=week;p.contribution=0;p.rounds=0;p.weekly=false}
}
function group(p,profiles){
  const members=p.online?circleProfiles(circleOf(p)):p.club?profiles.filter(m=>m.club===p.club):[p];
  const week=weekKey();
  members.forEach(m=>rollover(m,week));
  return {members,target:balance.targets[members.length-1],total:members.reduce((sum,m)=>sum+m.contribution,0)};
}
function grant(p,record,profiles){
  const weekly=record.difficulty==='weekly';
  const {target,members}=group(p,profiles);
  if(weekly?p.weekly:p.done.includes(record.id))return null;
  const payout={...balance.rewards[record.difficulty]};
  if(weekly){
    if(record.round!==p.rounds||record.week!==p.week)return null;
    p.rounds++;p.weekly=p.rounds>=balance.rounds;
    if(!p.weekly)Object.assign(payout,balance.rewards.delivery);
    payout.contribution=Math.ceil(target/(members.length*balance.rounds));
  }else p.done.push(record.id);
  pay(p,payout,weekly?'weekly':'mission',record.id);
  return payout;
}
// Every reward passes through here. The weekly figure resets on Mondays, but the
// same points are also credited to the Circle's lasting total, which never resets.
function pay(p,payout,type,id){
  for(const field of ['coins','diamonds','xp','contribution'])p[field]+=payout[field]||0;
  noteWorldProgress(p,type,id,payout);
  jot(p,type,id,payout);
  if(journeyLive)impactAdventure(p,type,id,payout);
  // An online Circle's points are decided and added by the server.
  if(journeyLive&&p.online)onlineEarn(p,type,id);
  else if(journeyLive&&circleCredit(p,payout.contribution||0).length)harvestNews=true;
}
function noteWorldProgress(p,type,id,payout){
  if(type!=='tale'||typeof taleById!=='function')return;
  const tale=taleById(id);
  if(!tale)return;
  p.worldProgress??={};
  const stat=p.worldProgress[tale.world]??={xp:0,missions:0,last:''};
  stat.xp=(stat.xp||0)+(payout.xp||0);
  stat.missions=(stat.missions||0)+1;
  stat.last=id;
}
// Journey Journal. Titles are looked up when shown, so entries follow the language.
function jot(p,type,id,reward){
  p.journal??=[];
  const entry={at:new Date().toISOString(),type,id};
  if(reward){if(reward.xp)entry.xp=reward.xp;if(reward.contribution)entry.points=reward.contribution}
  p.journal.push(entry);
  if(p.journal.length>240)p.journal.splice(0,p.journal.length-240);
}
const profilesKey=demoMode?'rawiya.demo.profiles.v1':showcaseMode?'rawiya.showcase.profiles.v1':'rawiya.al-jar.profiles.v2';
const backupKey=profilesKey+'.backup';
function readJourney(key){
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(data?.profiles)&&data.profiles[data.active]?.done)return data;
  }catch{}
  return null;
}
function loadJourney(){
  try{
    // A damaged save falls back to the last good copy instead of starting over.
    const data=readJourney(profilesKey)||readJourney(backupKey);
    if(data){
      // Points from an older save are remembered before a new week clears the weekly figure.
      data.profiles.forEach(p=>{if(!p.seeded)p.carried=p.contribution||0;rollover(p)});
      return data;
    }
    if(demoMode||showcaseMode)return {profiles:[],active:-1};
    const old=JSON.parse(localStorage.getItem('rawiya.al-jar.web.v1'));
    if(old&&[0,1].includes(old.hero)&&Number.isInteger(old.stage)){
      const p=player(old.hero,old.lang===0?0:1,old.sound!==false);
      p.stage=Math.max(0,Math.min(8,old.stage));
      if(p.stage>=3)grant(p,bank.house,[p]);
      if(p.stage>=7)grant(p,bank.lantern,[p]);
      p.contribution=0;p.seeded=false;
      return {profiles:[p],active:0};
    }
  }catch{storage=false}
  return {profiles:[],active:-1};
}
function canJoin(profiles,code,name,create){
  const members=profiles.filter(m=>m.club===code);
  if(!code||!name)return 'needName';
  if(create&&members.length)return 'taken';
  if(!create&&!members.length)return 'unknown';
  if(members.length>=5)return 'fullCircle';
  if(members.some(m=>m.name.toLowerCase()===name.toLowerCase()))return 'duplicate';
  return '';
}

'use strict';
// Numeric fields in rewards are independent. Week keys are Mondays in UTC.
const balance={
  rounds:4,targets:[180,330,465,600,725],
  rewards:{
    easy:{coins:6,diamonds:0,xp:8,contribution:10},
    medium:{coins:12,diamonds:0,xp:15,contribution:18},
    hard:{coins:20,diamonds:1,xp:25,contribution:30},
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
  return {hero,lang,sound,club,name,stage:0,coins:0,diamonds:0,xp:0,done:[],week:weekKey(),contribution:0,rounds:0,weekly:false};
}
function rollover(p,week=weekKey()){
  if(p.week!==week){p.week=week;p.contribution=0;p.rounds=0;p.weekly=false}
}
function group(p,profiles){
  const members=p.club?profiles.filter(m=>m.club===p.club):[p];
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
  for(const field of Object.keys(payout))p[field]+=payout[field];
  return payout;
}
const profilesKey='rawiya.al-jar.profiles.v2';
function loadJourney(){
  let data;
  try{
    data=JSON.parse(localStorage.getItem(profilesKey));
    if(Array.isArray(data?.profiles)&&data.profiles[data.active]?.done){
      data.profiles.forEach(p=>rollover(p));
      return data;
    }
    const old=JSON.parse(localStorage.getItem('rawiya.al-jar.web.v1'));
    if(old&&[0,1].includes(old.hero)&&Number.isInteger(old.stage)){
      const p=player(old.hero,old.lang===0?0:1,old.sound!==false);
      p.stage=Math.max(0,Math.min(8,old.stage));
      if(p.stage>=3)grant(p,bank.house,[p]);
      if(p.stage>=7)grant(p,bank.lantern,[p]);
      p.contribution=0;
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

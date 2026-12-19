// Plays the new screens in a real browser: naming, missions, voting, records, demo.
// Set CHROME_CHANNEL=msedge (or chrome) to use an installed browser.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
mkdirSync('test-results',{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||undefined});
const url=pathToFileURL(resolve('../Rawiya-Phaser.html')).href;
try{
 for(const [width,height,lang] of [[1366,768,0],[1366,768,1],[390,844,0],[390,844,1],[320,650,1],[844,390,0]]){
  const tag=width+(lang?'ar':'en'),context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage();
  page.setDefaultTimeout(14000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  const act=id=>page.locator('[data-act="'+id+'"]:visible').first().click();
  // Nothing may spill past the side of the screen, and every control needs a fair touch size.
  const fits=async name=>{
   const bad=await page.evaluate(()=>{const view=document.documentElement.clientWidth;return [...document.querySelectorAll('#ui *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.closest('svg,.home-hero-art,.dash-bg')&&(r.right>view+1||r.left<-1)}).map(e=>e.tagName+'.'+e.className).slice(0,5)});
   assert.deepEqual(bad,[],name+' '+tag);
  };
  const shot=async name=>{await fits(name);await page.screenshot({path:'test-results/j-'+name+'-'+tag+'.png'})};
  const full=async name=>{await fits(name);const h=await page.evaluate(()=>ui.scrollHeight);await page.setViewportSize({width,height:Math.max(height,h+40)});await page.waitForTimeout(250);await page.screenshot({path:'test-results/j-'+name+'-'+tag+'.png'});await page.setViewportSize({width,height})};
  await page.goto(url);if(!lang)await act('language');
  await act('help');await page.locator('.help-panel').waitFor();await shot('help1');
  await act('helpNext');await shot('help2');await act('helpNext');await shot('help3');
  await act('helpPrev');assert(await page.locator('.help-dots button.on').count());await act('helpNext');await act('helpNext');await shot('help4');await act('helpNext');await shot('help5');
  await act('helpClose');await page.locator('.menu').waitFor();
  await act('mode');await act('solo');await act('hero1');await page.fill('#heroName',lang?'نور الهدى':'Noor');await shot('choose');await act('heroGo');
  await page.locator('.world-intro-panel').waitFor();await shot('world-intro');await act('worldIntroGo');
  await page.locator('#marker').waitFor();
  const fonts=await page.evaluate(async()=>{await document.fonts.ready;return [getComputedStyle(document.querySelector('.quest strong')).fontFamily,document.fonts.check('16px Cairo','ج'),document.fonts.check('16px "Noto Sans Arabic"','ج')]});
  if(lang)assert(/^"?Cairo/.test(fonts[0])&&fonts[1],fonts.join());
  // Walk a story with real time passing.
  await act('missions');await shot('missions');await act('taleGo:jar-harira');await page.locator('.panel.brief').waitFor();await shot('brief');await act('briefGo');await page.locator('#marker').waitFor();await act('travel');
  await page.locator('.speech').waitFor();await shot('say');
  await act('taleNext');await act('taleNext');
  for(let i=0;i<3;i++){await page.waitForFunction(n=>taleStep()?.kind==='collect'&&taleRun().found.length===n,i);if(!i)await shot('collect');await act('travel');await page.waitForFunction(n=>taleStep()?.kind!=='collect'||taleRun().found.length>n,i)}
  await page.locator('#marker').waitFor();await act('travel');await page.locator('.speech').waitFor();await act('taleNext');
  await act('taleAnswer0');await shot('ask');
  await page.reload();await shot('resume');await act('begin');await page.locator('.tale-why').waitFor();await act('taleNext');
  for(const a of [0,2,0]){await act('taleAnswer'+a);await act('taleNext')}
  await page.locator('.tale-end').waitFor();await shot('end');await act('taleJourney');await page.locator('#marker').waitFor();
  // Open the other worlds, then a puzzle from each.
  await page.evaluate(()=>{state.stage=12;state.xp=Math.max(state.xp,100);state.tales['jar-hammer']={i:taleById('jar-hammer').steps.length,found:[],right:0,picked:-1,done:new Date().toISOString()};save()});
  await act('pause');await act('resumeExit');await full('home');
  await act('dashJourney');await full('worlds');await act('dashWorld:ard');await full('ard');await act('taleGo:ard-pipes');await act('briefGo');await page.locator('.world-intro-panel').waitFor();await shot('world-intro-ard');await act('worldIntroGo');await act('taleNext');await shot('pipes');
  for(const [i,n] of [1,3,0,2,1,1,3,1,1].entries())for(let k=0;k<n;k++)await act('pick'+i);
  await act('check');await page.locator('.speech').waitFor();await act('taleLeave');
  await page.locator('#marker,.dashboard').first().waitFor();
  if(await page.locator('#marker').count()){await act('pause');await act('resumeExit')}
  await act('dashJourney');await act('dashView:journal');await full('journal');await act('dashView:badges');await full('badges');
  // Open the Circle, reach the goal and vote.
  await act('dashCircle');await full('members');
  await page.fill('#circleName','Noor');await act('circleOpen');
  await page.evaluate(()=>{circleOf().goal=0;pay(state,{xp:5,contribution:140},'tale','jar-harira');save()});
  await act('circleView:shared');await full('shared');await act('dashHome');await full('alert');await act('dashVote');
  await act('votePick:water');await full('vote');await page.locator('[data-act^="voteCast"]').click();await page.locator('.vote-result').waitFor();await full('result');
  await act('dashMyImpact');await full('impact');await act('actView:projects');await full('projects');await act('actView:history');await page.locator('[data-act^="dashRecord"]').first().click();await full('history');
  await act('dashProfile');await page.fill('#travellerName',lang?'سارة':'Sara');await act('dashNameSave');await act('dashHero0');await full('profile');
  await page.reload();
  assert.deepEqual(await page.evaluate(()=>[state.hero,playerName(state),circleOf().harvests[0].project,circleOf().harvests.length]),[0,lang?'سارة':'Sara','water',1]);
  // A second tab of the same browser sees the same Circle.
  const other=await context.newPage();await other.goto(url);await act('dashboard');
  await page.evaluate(()=>{circleCredit(state,7);save()});
  await other.waitForFunction(n=>circleTotal(circleOf())===n,await page.evaluate(()=>circleTotal(circleOf())));await other.close();
  // Demo route.
  await page.goto(url+'#demo');await page.locator('.demo-banner').waitFor();
  if(!lang&&await page.evaluate(()=>state.lang))await act('language');
  await shot('demo0');await act('demoSize:5');await act('demoCreate');await act('demoAll');await full('demo1');
  await act('demoFill');await act('demoTie');await full('demo2');await page.locator('[data-act^="demoLead"]').first().click();await act('demoStep');await act('demoStep');await full('demo3');
  await act('demoOpen:dashCircle');await act('circleView:members');await full('demo-members');
  await page.goto(url);await page.locator('.menu').waitFor();assert.equal(await page.evaluate(()=>playerName(state)),lang?'سارة':'Sara','the demo leaves the real save alone');
  assert.deepEqual(errors,[]);console.log(width,height,lang?'ar':'en','journey passed');await context.close();
 }
}finally{await browser.close()}

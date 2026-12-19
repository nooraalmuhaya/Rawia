// Opens the Weekly Impact tab and the Sponsor console in a real browser.
// Set CHROME_CHANNEL=msedge (or chrome) to use an installed browser.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
mkdirSync('test-results',{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||undefined});
// The standalone edition only: the steps read game state that the Vite bundle keeps private.
const url=pathToFileURL(resolve('../Rawiya-Phaser.html')).href;
try{
 for(const [width,height,lang] of [[1366,768,0],[390,844,1],[320,650,0],[844,390,1],[1280,720,1]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',acceptDownloads:true}),page=await context.newPage();
  page.setDefaultTimeout(40000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  const act=id=>page.locator('[data-act="'+id+'"]:visible').first().click();
  const fits=async name=>{
   const wide=await page.evaluate(()=>{const view=document.documentElement.clientWidth;return [...document.querySelectorAll('#ui .impact-grid *,#ui .dash-page-head *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.impact-scroll')&&!e.ownerSVGElement&&(r.right>view+1||r.left<-1)}).map(e=>e.tagName+'.'+e.className).slice(0,4)});
   assert.deepEqual(wide,[],name+' is wider than '+width);
  };
  const shot=async name=>{await fits(name);await page.screenshot({path:'test-results/impact-'+name+width+'.png'})};
  const full=async name=>{await fits(name);await page.evaluate(()=>{ui.style.cssText='position:static;height:auto;overflow:visible';document.body.style.cssText='position:static;height:auto;overflow:visible';document.documentElement.style.cssText='height:auto;overflow:visible';game.style.cssText='position:static;height:auto;overflow:visible'});await page.screenshot({path:'test-results/impact-'+name+width+'.png',fullPage:true});await page.evaluate(()=>{for(const e of [ui,game,document.body,document.documentElement])e.style.cssText=''})};
  const solve=async()=>{
   const job=await page.evaluate(()=>({kind:challenge.kind,answer:challenge.answer}));
   if(job.kind==='math')await page.fill('#quantity',String(job.answer[0]));
   else if(job.kind==='match')for(const [i,v] of job.answer.entries()){await act('pick'+i);await act('pick'+v)}
   else if(job.kind==='allocate')for(const [i,v] of job.answer.entries())for(let n=0;n<v;n++)await act('pick'+(i*2+1));
   else for(const v of job.answer)await act('pick'+v);
   await act('check');
  };
  await page.goto(url);
  if(!lang)await act('language');
  await shot('home');
  // Start a Circle through the ordinary screens.
  await act('mode');await act('circleMode');await act('create');
  await page.fill('#code','Noor');await page.fill('#nickname','Amal');await act('register');await act('hero0');await act('heroGo');await act('worldIntroGo');
  await page.locator('#marker').waitFor();await act('pause');await act('resumeExit');await act('dashMyImpact');await act('dashImpact');
  await shot('week');await act('impactGroup1');
  for(const i of [0,1]){await act('impactLearn'+i);if(!i)await page.screenshot({path:'test-results/impact-quiz'+width+'.png'});await solve()}
  await act('impactStep1');
  await page.fill('#impactIdea','Cook for two neighbours');
  await act('language');assert.equal(await page.inputValue('#impactIdea'),'Cook for two neighbours');await act('language');
  await act('impactIdeaSave');await act('impactVote0');await shot('share');await act('impactStart');
  await page.setInputFiles('#impactPhoto','dist/art/dusk.png');await page.locator('#impactPreview img').waitFor();
  await page.fill('#impactNote','Nine warm meals delivered.');await act('language');assert.equal(await page.locator('#impactPreview img').count(),1,'the photo survives a language change');await act('language');
  await page.fill('#impactWhat','We cooked and delivered dinner.');await page.fill('#impactHelpers','4');await page.fill('#impactBenefit','6');await act('impactReport');
  const size=await page.evaluate(()=>impactSubmission(weekKey()).report.photo.length);assert(size>1000&&size<=300*1024);
  // A reload keeps everything, and Escape leads back.
  await page.goto(url+'#session');await page.reload();await shot('login');await act('session:huda');await shot('organiser');
  await act('orgConfirm:'+encodeURIComponent(await page.evaluate(()=>impactSubmission(weekKey()).id)));
  await act('sessionOpen');await act('session:mariam');await shot('charity');
  await page.locator('[data-act^="charityReceipt:"]').click();await act('charitySample');await page.locator('#impactPreview img').waitFor();await shot('receipt');
  await page.locator('[data-act^="charityDeliver:"]').click();assert.equal(await page.locator('[data-act^="charityReceipt:"]').count(),0);
  await act('sessionOpen');await act('session:daniel');assert.equal(await page.locator('.proof img').count(),2,'one activity photo and one receipt');await full('evidence');await act('sponsorNew');await full('form');await page.fill('#sponsorTitleEn','Kind streets');await page.fill('#sponsorGoal','Warm meals for neighbours');await page.fill('#sponsorSeats','4');await act('sponsorLaunch');
  assert((await page.locator('.impact-grid').textContent()).includes('Kind streets'));await full('campaign');
  await act('sponsorSample');await full('sponsor');
  const [download,popup]=await Promise.all([page.waitForEvent('download'),context.waitForEvent('page'),act('sponsorReport')]);
  await popup.waitForLoadState();assert((await popup.textContent('h1')).includes('Knowledge for Good'));assert((await popup.textContent('body')).includes(lang?'إيصالات التسليم':'Delivery receipts'));
  const csv=readFileSync(await download.path(),'utf8');assert(csv.includes('%')&&!csv.includes('Amal')&&!csv.includes('NOOR'));
  if(width===1366)await popup.screenshot({path:'test-results/impact-report.png',fullPage:true});
  await popup.close();await act('sponsorSampleOff');
  await page.keyboard.press('Escape');await page.locator('.menu').waitFor();
  assert.equal(await page.locator('[data-act=dashboard]').count(),0,'a sponsor has no player menu');
  await act('sessionOpen');await page.locator('[data-act^="session:player"]').first().click();await act('dashMyImpact');await act('dashImpact');await full('verified');
  await act('impactMode:record');await shot('record');await act('impactMode:legacy');await full('legacy');
  await act('impactLegacyPlay');await page.keyboard.press('Escape');await page.locator('.impact-grid').waitFor();
  await page.keyboard.press('Escape');await page.locator('.menu').waitFor();
  assert.deepEqual(errors,[]);console.log(width,height,lang?'ar':'en','impact passed');await context.close();
 }
}finally{await browser.close()}

// Walks the three-minute demo from the README in a real browser, with clicks only.
// Set CHROME_CHANNEL=msedge (or chrome) to use an installed browser.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
mkdirSync('test-results',{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||undefined});
const url=pathToFileURL(resolve('../Rawiya-Phaser.html')).href;
try{
 for(const [width,height,lang] of [[1366,768,0],[1366,768,1],[390,844,1],[320,650,0]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',acceptDownloads:true}),page=await context.newPage();
  page.setDefaultTimeout(40000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  const act=id=>page.locator('[data-act="'+id+'"]:visible').first().click();
  const starts=id=>page.locator('[data-act^="'+id+'"]:visible').first().click();
  const shot=async name=>{
   const state=await page.evaluate(()=>{const view=document.documentElement.clientWidth;return {dir:document.documentElement.dir,wide:[...document.querySelectorAll('#ui *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('.impact-scroll,.book-nav,.dash-bg,.home-hero-art')&&!e.ownerSVGElement&&(r.right>view+1||r.left<-1)}).map(e=>e.tagName+'.'+e.className).slice(0,4)}});
   assert.equal(state.dir,lang?'rtl':'ltr',name);assert.deepEqual(state.wide,[],name+' is wider than '+width);
   await page.screenshot({path:'test-results/demo-'+name+'-'+width+(lang?'ar':'en')+'.png'});
  };
  const solve=async()=>{
   const job=await page.evaluate(()=>({kind:challenge.kind,answer:challenge.answer}));
   if(job.kind==='math')await page.fill('#quantity',String(job.answer[0]));
   else if(job.kind==='match')for(const [i,v] of job.answer.entries()){await act('pick'+i);await act('pick'+v)}
   else if(job.kind==='allocate')for(const [i,v] of job.answer.entries())for(let n=0;n<v;n++)await act('pick'+(i*2+1));
   else if(job.kind==='pipes')for(const [i,v] of job.answer.entries()){for(let guard=0;guard<4&&await page.evaluate(([i,v])=>screen==='bank'&&(values[i]-v)%4!==0,[i,v]);guard++)await act('pick'+i)}
   else for(const v of job.answer)await act('pick'+v);
   if(await page.locator('[data-act=check]:visible').count())await act('check');
  };
  await page.goto(url);if(!lang)await act('language');
  await act('sessionOpen');await act('sessionLoad');
  await page.locator('.demo-banner').waitFor();await shot('login');
  // Learn: one adventure mission and one theme challenge.
  await page.locator('[data-act^="session:player:"]').first().click();await shot('home');
  await act('dashMyImpact');await act('dashImpact');await shot('week');
  await act('dashMissions');await act('dashWorld:ard');await act('taleGo:ard-pipes');await act('briefGo');
  for(let guard=0;guard<40&&!await page.locator('.impact-credit').count();guard++){
   if(await page.evaluate(()=>screen==='bank'))await solve();else{await page.keyboard.press('e');if(!guard)await page.keyboard.press('Enter')}
   await page.waitForTimeout(150);
  }
  assert((await page.locator('.impact-credit').textContent()).includes('RM 5'));await shot('credit');
  await act('dashImpact');
  await act('impactLearn0');await solve();
  // Apply, share and collaborate.
  await act('impactStep1');await page.fill('#impactIdea',lang?'نطبخ حساءً للجيران':'Cook soup for the street');await act('impactIdeaSave');
  await act('impactVote0');await act('impactStart');
  await act('impactSample');await page.fill('#impactWhat',lang?'طبخنا ووزعنا':'We cooked and shared soup.');await page.fill('#impactHelpers','4');await page.fill('#impactBenefit','12');
  await page.fill('#impactNote',lang?'اثنا عشر طبقًا ساخنًا':'Twelve hot bowls shared.');await page.locator('#impactPreview').scrollIntoViewIfNeeded();await shot('evidence');await act('impactReport');await shot('reported');
  // Documented impact: Huda may not confirm her own Circle. Faris may.
  await act('sessionOpen');await act('session:huda');assert.equal(await page.locator('[data-act^="orgConfirm:"]').count(),0);await shot('own-circle');
  await act('sessionOpen');await act('session:faris');await starts('orgConfirm:');
  await act('sessionOpen');await act('session:mariam');await starts('charityReceipt:');await act('charitySample');await shot('receipt');await starts('charityDeliver:');
  // Sponsor report.
  await act('sessionOpen');await act('session:daniel');await shot('sponsor');
  assert.equal(await page.locator('.proof img').count(),21,'eleven activities and ten receipts');
  await page.locator('.proofs').first().scrollIntoViewIfNeeded();await shot('gallery');
  const [download,popup]=await Promise.all([page.waitForEvent('download'),context.waitForEvent('page'),act('sponsorReport')]);
  await popup.waitForLoadState();assert.equal(await popup.locator('.proof img').count(),21);
  assert((await popup.locator('.banner').textContent()).includes(lang?'لا أموال حقيقية':'no real money'));
  await popup.screenshot({path:'test-results/demo-report-'+width+(lang?'ar':'en')+'.png',fullPage:true});
  assert(!/NUR CIRCLE|Amal|أمل/.test(readFileSync(await download.path(),'utf8')));await popup.close();
  const used=await page.evaluate(()=>Object.values(localStorage).reduce((n,v)=>n+v.length,0));assert(used<2e6,'demo data is small: '+used);
  // The player sees what they unlocked. Leaving the demo brings the real app back.
  await act('sessionOpen');await page.locator('[data-act^="session:player:"]').first().click();assert(!/RM 0(?!\d)/.test(await page.locator('.home-live').textContent()));await page.locator('.home-live').scrollIntoViewIfNeeded();await shot('unlocked');
  await act('home');assert.equal(await page.evaluate(()=>document.querySelector('#ui').scrollTop),0,'the menu opens at its top, with the logo in view');await shot('menu');
  const clear=await page.evaluate(()=>{const last=[...document.querySelectorAll('.menu button')].at(-1);last.scrollIntoView({block:'end'});document.querySelector('#ui').scrollTop=1e5;return last.getBoundingClientRect().bottom<=document.querySelector('.demo-banner').getBoundingClientRect().top});
  assert(clear,'the banner leaves the whole menu reachable');await shot('menu-end');
  await act('sessionClear');await page.locator('.menu').waitFor();assert.equal(await page.locator('.demo-banner').count(),0);
  assert.deepEqual(errors,[]);console.log(width,height,lang?'ar':'en','demo passed, stored characters:',used);await context.close();
 }
}finally{await browser.close()}

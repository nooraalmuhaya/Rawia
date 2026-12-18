import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
mkdirSync('test-results',{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||undefined});
try{
 for(const [width,height,lang] of [[1366,768,0],[390,844,1],[320,650,0],[844,390,1]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<900});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  if(!process.env.GAME_URL)await page.route(/^https?:/,r=>r.abort());
  const act=async id=>{const b=page.locator('[data-act="'+id+'"]').first();if(width<900)await b.tap();else await b.click()};
  page.setDefaultTimeout(14000);page.setDefaultNavigationTimeout(60000);
  await page.goto(process.env.GAME_URL||pathToFileURL(resolve('../Rawiya-Phaser.html')).href);
  if(!lang)await act('language');
  await page.screenshot({path:'test-results/home'+width+'.png'});
  await act('mode');await act('solo');await act('hero'+lang);await page.fill('#heroName','Noor');await act('heroGo');
  await act('worldIntroGo');
  await page.locator('#marker').waitFor();
  const engine=await page.locator('#world').getAttribute('data-renderer');
  if(process.env.GAME_URL)assert.equal(engine,'phaser');
  await page.screenshot({path:'test-results/play'+width+'.png'});
  for(const tab of ['atlasMap','bag','missions','log','team']){
   await act(tab);await page.locator('.panel').waitFor();await act('play');
  }
  await act('travel');await page.locator('.dialog .speech').waitFor();
  for(let k=0;k<20&&!await page.locator('[data-act=confirm]').count();k++){if(width<900)await page.locator('.speech-text').tap();else await page.keyboard.press('e');await page.waitForTimeout(80)}
  await act('confirm');
  await act('pause');await act('resumeExit');await page.locator('.dashboard').waitFor();
  await page.screenshot({path:'test-results/dashboard'+width+'.png'});
  await act('home');await page.reload();await act('begin');await page.locator('#marker').waitFor();
  assert.deepEqual(errors,[]);console.log(width,height,engine,'passed');await page.close();
 }
}finally{await browser.close()}

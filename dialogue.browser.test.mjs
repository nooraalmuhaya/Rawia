// Conversations, voices, subtitles, language switching and reward previews in a real browser.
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
 for(const [width,height,lang,voices] of [[1366,768,0,'all'],[390,844,1,'all'],[844,390,0,'none'],[1366,768,1,'none']]){
  const tag=width+(lang?'ar':'en'),context=await browser.newContext({viewport:{width,height}}),page=await context.newPage();
  page.setDefaultTimeout(14000);page.setDefaultNavigationTimeout(60000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  // Stand in for the device's voices, so the test hears what would be spoken.
  await page.addInitScript(kind=>{
   window.spoken=[];let now=null;
   const list=kind==='all'?[{name:'Test English',lang:'en-GB',localService:true},{name:'Test Arabic',lang:'ar-SA',localService:true}]:[];
   const synth={speaking:false,paused:false,getVoices:()=>list,addEventListener(){},removeEventListener(){},
    speak(u){spoken.push({text:u.text,lang:u.voice?.lang||u.lang,volume:u.volume,pitch:u.pitch});now=u;synth.speaking=true;setTimeout(()=>u.onstart?.({}),5)},
    cancel(){const u=now;now=null;synth.speaking=false;synth.paused=false;if(u)setTimeout(()=>u.onerror?.({error:'canceled'}),0)},
    pause(){synth.paused=true;now?.onpause?.({})},resume(){synth.paused=false;now?.onresume?.({})}};
   window.finishVoice=()=>{const u=now;now=null;synth.speaking=false;u?.onend?.({})};
   Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});
   window.SpeechSynthesisUtterance=function(text){this.text=text};
  },voices);
  const act=id=>page.locator('[data-act="'+id+'"]:visible').first().click();
  const shot=async name=>{
   await page.waitForTimeout(350);
   const bad=await page.evaluate(()=>{const view=document.documentElement.clientWidth;return [...document.querySelectorAll('#ui *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.closest('svg,.speech-scene,.sr,.portrait')&&(r.right>view+1||r.left<-1)}).map(e=>e.tagName+'.'+e.className).slice(0,5)});
   assert.deepEqual(bad,[],name+' '+tag);
   await page.screenshot({path:'test-results/d-'+name+'-'+tag+'.png'});
  };
  const where=()=>page.evaluate(()=>({i:speech.i,id:speech.lines[speech.i]?.id,screen,tale:state.tale,step:taleRun()?.i,stage:state.stage,pos:[...state.position],xp:state.xp}));
  const words=()=>page.locator('.speech .sr').textContent();
  await page.goto(url);if(await page.evaluate(()=>state.lang)!==lang)await act('language');
  await act('mode');await act('solo');await act('hero0');await page.fill('#heroName','Noor');await act('heroGo');await act('worldIntroGo');
  await page.locator('#marker').waitFor();

  // Walk to Zahra; the prompt names her, and E starts the conversation.
  await act('travel');await page.locator('.speech').waitFor();
  assert.equal(await page.evaluate(()=>screen),'dialog');
  assert.equal(await page.locator('.panel').count(),0,'no card covers an ordinary conversation');
  await page.waitForTimeout(700);
  const box=await page.locator('.speech').boundingBox();
  assert(box.y+box.height<=height+1&&box.y>height*.3,'the box leaves the world in view '+tag+JSON.stringify(box));
  await shot('zahra');
  // The text types itself, and one press completes it.
  const wait=page.locator('.speech-wait');
  if(await wait.count())await page.keyboard.press('Space');
  assert.equal(await page.locator('.unsaid').textContent(),'');
  await shot('zahra-done');

  // Changing language keeps the place and progress, and turns the page around.
  const before=await where(),first=await words();
  await act('language');const other=await words();
  assert.deepEqual(await where(),before,'language switch keeps the place');assert.notEqual(other,first);
  assert.equal(await page.evaluate(()=>document.documentElement.dir||game.dir),lang?'ltr':'rtl');
  if(voices==='all')assert((await page.evaluate(()=>spoken.at(-1))).lang.startsWith(lang?'en':'ar'),'the voice follows the language');
  await act('language');assert.equal(await words(),first);
  assert.deepEqual(await where(),before);

  if(voices==='all'){
   // Pause, resume, replay; subtitles are separate from sound.
   await page.evaluate(()=>action('sayReplay'));await page.waitForFunction(()=>voice.status==='playing');
   await act('sayVoice');assert.equal(await page.evaluate(()=>voice.status),'paused');
   await act('sayVoice');assert.equal(await page.evaluate(()=>voice.status),'playing');
   await act('saySubs');assert.equal(await page.locator('.speech-text.off').count(),1);
   await page.evaluate(()=>finishVoice());assert.equal(await page.locator('.speech-text.off').count(),0,'words return when the voice stops');
   await act('saySubs');
   const n=await page.evaluate(()=>spoken.length);await act('sayReplay');assert.equal(await page.evaluate(()=>spoken.length),n+1);
  }else{
   assert.equal(await page.locator('[data-act=sayVoice]').count(),0,'no voice button without a voice');
   assert.equal(await page.evaluate(()=>spoken.length),0);
  }
  // Ask a question, hear a different answer, then accept.
  for(let k=0;k<12&&!await page.locator('[data-act=sayAsk]').count();k++){await page.keyboard.press('Space');await page.waitForTimeout(60)}
  await shot('choice');await act('sayAsk');
  for(let k=0;k<6&&!await page.locator('.speech-choices').count();k++){await page.locator('.speech-text').click();await page.waitForTimeout(60)}
  await shot('answer');
  assert.equal(await page.locator('[data-act=sayAsk]').count(),0);
  const choice=page.locator('.speech-choices .btn').first();assert.equal(await choice.getAttribute('data-act'),'confirm');await choice.click();
  assert.equal(await page.evaluate(()=>[state.stage,screen,game.dataset.talking].join()),'1,play,');

  // The mix: water is heard in the world, steps sit above it, and a voice pushes both down.
  await page.evaluate(()=>{
   window.meter=context.createAnalyser();meter.fftSize=32768;mix.master.connect(meter);
   window.loud=()=>{const d=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((a,b)=>a+b*b,0)/d.length)};
  });
  await page.waitForTimeout(2600);const air=await page.evaluate(()=>loud());assert(air>.0008&&air<.05,'water and air '+air);
  await page.evaluate(()=>voiceMark('playing'));await page.waitForTimeout(1600);const dipped=await page.evaluate(()=>loud());
  assert(dipped<air*.75,'quieter under a voice: '+air+' to '+dipped);
  await page.evaluate(()=>voiceMark('idle'));await page.waitForTimeout(400);
  await page.evaluate(()=>{state.ambience=false;save()});await page.waitForTimeout(1500);assert(await page.evaluate(()=>loud())<air*.2,'the water can be turned off');
  await page.evaluate(()=>{for(let i=0;i<4;i++)setTimeout(()=>footstep(true),i*120)});await page.waitForTimeout(550);const steps=await page.evaluate(()=>loud());
  assert(steps>air*1.3,'steps stand out from the water: '+steps+' over '+air);
  await page.evaluate(()=>{state.ambience=true;state.sound=false;save()});await page.waitForTimeout(1000);assert(await page.evaluate(()=>loud())<.0002,'mute silences everything');
  await page.evaluate(()=>{state.sound=true;save()});console.log('  levels: air',air.toFixed(4),'under a voice',dipped.toFixed(4),'steps',steps.toFixed(4));

  // A story previews its reward, then pays exactly that.
  await act('missions');await shot('missions');await act('taleGo:jar-harira');await shot('brief');
  const promised=await page.evaluate(()=>rewardFor(taleById('jar-harira')));
  for(const n of [promised.xp,promised.contribution])assert((await page.locator('.reward-chips').textContent()).includes(String(n)));
  await act('briefLeave');assert.equal(await page.evaluate(()=>screen+state.tale),'play','Later does not start it');
  await act('missions');await act('taleGo:jar-harira');await act('briefGo');
  await page.locator('#marker').waitFor();await act('travel');await page.locator('.speech').waitFor();await page.waitForTimeout(900);await shot('guest');
  // Switch language in the middle of a mission, then leave and return.
  const mid=await where();await act('language');assert.deepEqual(await where(),mid);await act('language');
  await page.reload();await act('begin');await page.locator('.speech').waitFor();
  assert.equal((await where()).step,mid.step,'the mission resumes at the same line');
  const totals=()=>page.evaluate(()=>[state.xp,state.coins,circleOf().members[state.id]?.points||0]);
  const start=await totals();
  await page.evaluate(()=>{const tale=activeTale(),run=taleRun();let guard=0;while(run.i<tale.steps.length&&!run.done&&guard++<60){const s=tale.steps[run.i];if(s.kind==='ask'){show('tale');action('taleAnswer'+s.answer);action('taleNext')}else if(s.kind==='say'){show('tale');action('saySkip')}else if(s.kind==='go'||s.kind==='collect')taleArrive();else break}});
  const end=await totals();
  assert.deepEqual(end.map((x,i)=>x-start[i]),[promised.xp,promised.coins,promised.contribution],'a perfect story pays the previewed reward');
  await page.evaluate(()=>{action('taleJourney');show('play')});

  // The rewards guide, and settings.
  await act('guide');await shot('guide');await act('guideBack');
  await act('pause');await act('settings');await shot('settings');
  await page.locator('#volume').fill('35');assert.equal(await page.evaluate(()=>state.volume),35);
  await act('setVoice');assert.equal(await page.evaluate(()=>state.voice),false);
  await act(lang?'setEn':'setAr');assert.equal(await page.evaluate(()=>state.lang),1-lang);await shot('settings-switched');
  await page.reload();assert.deepEqual(await page.evaluate(()=>[state.lang,state.voice,state.volume]),[1-lang,false,35],'settings are kept');
  assert.deepEqual(errors,[]);console.log(width,height,lang?'ar':'en',voices,'dialogue passed');await context.close();
 }
}finally{await browser.close()}

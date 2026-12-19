'use strict';
// Voices for dialogue and narration, in both languages.
//   1. A recorded file, when one exists: voice/<lang>/<line>.ogg or .mp3
//   2. Otherwise a voice already on the player's device that speaks the language
//   3. Otherwise silence: the words are always on screen
// Nothing here can stop the game. `node voice.mjs` records the files (see that script).

// Lines that have a recording. voice.mjs or tools/make_voice.py rewrites the next line.
const voiceFiles={"en":["ard-channel-0","ard-channel-1","ard-channel-3","ard-measure-0","ard-pipes-0","ard-pipes-2","ard-rain-0","ard-rain-3","ard-well-0","ard-well-1","ard-well-2","book-rawiya","book-salim","c1-answer","c1-find","c1-offer","c1-open","c1-thanks","c2-answer","c2-find","c2-offer","c2-open","c2-thanks","c3-answer","c3-find","c3-offer","c3-open","c4-answer","c4-find","c4-offer","c4-open","c5-answer","c5-find","c5-offer","c5-open","c6-answer","c6-find","c6-offer","c6-open","chat-amina","chat-hiba","chat-ilyas","chat-naima","chat-omar","chat-youssef","errand-amina","errand-amina-done","errand-hiba","errand-hiba-done","errand-ilyas","errand-ilyas-done","errand-naima","errand-naima-done","errand-omar","errand-omar-done","errand-youssef","errand-youssef-done","ilm-market-0","ilm-market-1","ilm-market-2","ilm-page-0","ilm-page-1","ilm-page-3","ilm-scholars-0","ilm-scholars-2","ilm-timeline-0","jar-hammer-1","jar-hammer-2","jar-hammer-4","jar-harira-1","jar-harira-2","jar-harira-5","jar-letters-1","jar-letters-4","jar-small-acts-0","page1-open","page1-say","page2-open","page2-say","page3-open","page3-say","page4-open","page4-say"],"ar":["ard-channel-0","ard-channel-1","ard-channel-3","ard-measure-0","ard-pipes-0","ard-pipes-2","ard-rain-0","ard-rain-3","ard-well-0","ard-well-1","ard-well-2","book-rawiya","book-salim","c1-answer","c1-find","c1-offer","c1-open","c1-thanks","c2-answer","c2-find","c2-offer","c2-open","c2-thanks","c3-answer","c3-find","c3-offer","c3-open","c4-answer","c4-find","c4-offer","c4-open","c5-answer","c5-find","c5-offer","c5-open","c6-answer","c6-find","c6-offer","c6-open","chat-amina","chat-hiba","chat-ilyas","chat-naima","chat-omar","chat-youssef","errand-amina","errand-amina-done","errand-hiba","errand-hiba-done","errand-ilyas","errand-ilyas-done","errand-naima","errand-naima-done","errand-omar","errand-omar-done","errand-youssef","errand-youssef-done","ilm-market-0","ilm-market-1","ilm-market-2","ilm-page-0","ilm-page-1","ilm-page-3","ilm-scholars-0","ilm-scholars-2","ilm-timeline-0","jar-hammer-1","jar-hammer-2","jar-hammer-4","jar-harira-1","jar-harira-2","jar-harira-5","jar-letters-1","jar-letters-4","jar-small-acts-0","page1-open","page1-say","page2-open","page2-say","page3-open","page3-say","page4-open","page4-say"]};

// Each character keeps one voice everywhere. en and ar name the voices voice.mjs records
// with; female, pitch and rate pick and shape the device voice.
const voiceCast={
 narrator:{en:'en-US-JennyNeural',ar:'ar-SA-ZariyahNeural',female:true,pitch:1,rate:.95},
 zahra:{en:'en-GB-SoniaNeural',ar:'ar-MA-MounaNeural',female:true,pitch:.85,rate:.86},
 omar:{en:'en-GB-ThomasNeural',ar:'ar-SA-HamedNeural',female:false,pitch:.85,rate:.9},
 naima:{en:'en-US-AriaNeural',ar:'ar-EG-SalmaNeural',female:true,pitch:1.05,rate:1.04},
 ilyas:{en:'en-GB-RyanNeural',ar:'ar-AE-HamdanNeural',female:false,pitch:1.35,rate:1.06},
 amina:{en:'en-US-MichelleNeural',ar:'ar-AE-FatimaNeural',female:true,pitch:1.1,rate:.96},
 youssef:{en:'en-US-GuyNeural',ar:'ar-MA-JamalNeural',female:false,pitch:1,rate:.98},
 hiba:{en:'en-GB-LibbyNeural',ar:'ar-JO-SanaNeural',female:true,pitch:1.2,rate:1},
 rawiya:{en:'en-US-AnaNeural',ar:'ar-KW-NouraNeural',female:true,pitch:1.3,rate:1},
 salim:{en:'en-US-DavisNeural',ar:'ar-EG-ShakirNeural',female:false,pitch:.75,rate:.9}
};
const voice={status:'idle',audio:null,line:null,lang:0,run:0,progress:null};
const voiceWanted=()=>Boolean(state.sound&&state.voice!==false);
// What the voice says. Symbols that a voice cannot read are written out.
const voiceText=(line,lang)=>String(line.text[lang]).replaceAll('ﷺ',lang?'صلى الله عليه وسلم':'peace be upon him').replace(/[«»“”]/g,'').replace(/·/g,'،');

const voiceMen=/hamed|shakir|jamal|hamdan|naayf|maged|majed|tarik|male\b|david|mark|guy|davis|ryan|thomas|daniel|alex|fred|george|james|christopher|eric|roger|steffan|brian|andrew/i;
const voiceWomen=/zariyah|salma|mouna|fatima|noura|sana|hoda|laila|mariam|amina|female|zira|jenny|aria|sonia|libby|michelle|ana\b|samantha|karen|moira|tessa|susan|hazel|emma|ava|google us english/i;
function voicePick(who,lang){
 const all=window.speechSynthesis?.getVoices?.()||[],code=lang?'ar':'en';
 const fits=all.filter(v=>v.lang?.toLowerCase().startsWith(code));
 if(!fits.length)return null;
 const cast=voiceCast[who]||voiceCast.narrator,isWoman=v=>voiceWomen.test(v.name)&&!/\bmale\b/i.test(v.name);
 // Natural voices first, then a voice that suits the character. The order never changes.
 const score=v=>(/natural|neural|premium|enhanced/i.test(v.name)?4:0)+(/google|siri/i.test(v.name)?2:0)+(cast.female?isWoman(v):voiceMen.test(v.name)&&!/female/i.test(v.name)?1:0)*8;
 const best=Math.max(...fits.map(score)),same=fits.filter(v=>score(v)===best).sort((a,b)=>a.name<b.name?-1:1);
 const alike=Object.keys(voiceCast).filter(k=>voiceCast[k].female===cast.female);
 return same[Math.max(0,alike.indexOf(who))%same.length];
}
const voiceRecorded=(line,lang)=>voiceFiles[lang?'ar':'en'].includes(line.id);
const voiceAvailable=(line,lang=state.lang)=>voiceRecorded(line,lang)||Boolean(voicePick(line.who||'narrator',lang));
function voiceMark(status){
 voice.status=status;
 soundBalance();
 if(typeof speechTools==='function')speechTools();
}
function voiceStop(){
 voice.run++;
 if(voice.audio){voice.audio.onended=voice.audio.onerror=null;voice.audio.pause();voice.audio=null}
 window.speechSynthesis?.cancel?.();
 voice.progress=null;
 if(voice.status!=='idle')voiceMark('idle');
}
function voicePlay(line,force=false){
 voiceStop();
 voice.line=line;voice.lang=state.lang;
 if(!line||(!force&&!voiceWanted()))return;
 const run=voice.run,lang=voice.lang,over=()=>{if(run===voice.run){voice.progress=null;voiceMark('idle')}};
 const device=()=>{
  const pick=voicePick(line.who||'narrator',lang);
  if(run!==voice.run)return;
  if(!pick||typeof SpeechSynthesisUtterance==='undefined'){over();return}
  const cast=voiceCast[line.who]||voiceCast.narrator,said=voiceText(line,lang),speech=new SpeechSynthesisUtterance(said);
  speech.voice=pick;speech.lang=pick.lang;speech.pitch=cast.pitch;speech.rate=cast.rate;speech.volume=voiceVolume();
  speech.onstart=()=>{if(run===voice.run)voiceMark('playing')};
  // The words on screen keep up with the words being spoken.
  speech.onboundary=e=>{if(run===voice.run)voice.progress=e.charIndex/said.length};
  speech.onend=speech.onerror=over;
  // Keep a reference. Chrome forgets long utterances that nothing holds.
  voice.speech=speech;window.speechSynthesis.speak(speech);
 };
 if(!voiceRecorded(line,lang)||typeof Audio==='undefined'){device();return}
 // New recordings are .ogg; older Azure recordings are .mp3. Try both, then the device voice.
 const base='voice/'+(lang?'ar':'en')+'/'+line.id,exts=['.ogg','.mp3'];
 const tryFile=i=>{
  if(run!==voice.run)return;
  if(i>=exts.length){voice.audio=null;device();return}
  const audio=voice.audio=new Audio(base+exts[i]);
  audio.volume=voiceVolume();
  audio.ontimeupdate=()=>{if(run===voice.run&&audio.duration)voice.progress=audio.currentTime/audio.duration};
  audio.onended=over;
  const missing=()=>{if(run===voice.run&&voice.audio===audio){audio.onended=audio.onerror=null;voice.audio=null;tryFile(i+1)}};
  audio.onerror=missing;
  audio.play().then(()=>{if(run===voice.run)voiceMark('playing')},missing);
 };
 tryFile(0);
}
function voiceToggle(){
 if(voice.status==='playing'){
  if(voice.audio)voice.audio.pause();else window.speechSynthesis?.pause?.();
  voiceMark('paused');
 }else if(voice.status==='paused'){
  if(voice.audio)voice.audio.play().catch(voiceStop);else window.speechSynthesis?.resume?.();
  voiceMark('playing');
 }else voicePlay(voice.line,true);
}
const voiceVolume=()=>Math.max(0,Math.min(1,(state.volume??80)/100));
// Browsers load the list of device voices a little later than the page.
if(typeof window!=='undefined')window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if(typeof speechTools==='function')speechTools()});
if(typeof window!=='undefined')window.addEventListener('pagehide',voiceStop);

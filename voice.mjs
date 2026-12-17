// Records every line of dialogue, in English and Arabic, with Azure Speech.
//
//   node voice.mjs --list       shows what would be recorded; needs no key
//   node voice.mjs              records new or changed lines
//   node voice.mjs --lang=ar    one language only
//
// Put SPEECH_KEY and SPEECH_REGION in the environment, or in .env (which Git ignores).
// The key is used on this computer only. It is never written to a file or sent to players.
// The files go to dist/voice/<en|ar>/<line>.mp3 and are served with the game.
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {scripts} from './sources.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const list=process.argv.includes('--list'),only=process.argv.find(a=>a.startsWith('--lang='))?.slice(7);
if(existsSync('.env'))process.loadEnvFile('.env');

// The game itself says which lines exist, who speaks them and how they are read aloud.
const el=()=>({dataset:{},style:{},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []}});
const nodes={},out={};
vm.runInNewContext(scripts.map(n=>readFileSync('dist/'+n+'.js','utf8')).join('\n')+`
out.lines=allLines().map(l=>({id:l.id,who:l.who||'narrator',said:[voiceText(l,0),voiceText(l,1)]}));out.cast=voiceCast;`,
 {out,window:el(),document:{documentElement:{},addEventListener(){},getElementById:id=>nodes[id]??=el()},Image:class{decode(){return new Promise(()=>{})}},localStorage:{getItem:()=>null,setItem(){}},setTimeout(){},clearTimeout(){}});
const langs=['en','ar'].filter(l=>!only||l===only),xml=s=>s.replace(/[<>&'"]/g,c=>'&#'+c.charCodeAt(0)+';');
const jobs=langs.flatMap(lang=>out.lines.map(l=>{
 const cast=out.cast[l.who],voice=cast[lang],said=l.said[lang==='ar'?1:0],rate=Math.round((cast.rate-1)*100);
 const ssml='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="'+voice.slice(0,5)+'"><voice name="'+voice+'"><prosody rate="'+(rate<0?'':'+')+rate+'%">'+xml(said)+'</prosody></voice></speak>';
 return {lang,id:l.id,voice,said,ssml,mark:createHash('sha1').update(ssml).digest('hex').slice(0,12)};
}));
const marksFile='dist/voice/recorded.json',marks=existsSync(marksFile)?JSON.parse(readFileSync(marksFile,'utf8')):{};
const file=j=>'dist/voice/'+j.lang+'/'+j.id+'.mp3';
const todo=jobs.filter(j=>marks[j.lang+'/'+j.id]!==j.mark||!existsSync(file(j)));
console.log(out.lines.length+' lines, '+langs.join(' + ')+': '+(jobs.length-todo.length)+' recorded, '+todo.length+' to record, '+todo.reduce((n,j)=>n+j.said.length,0)+' characters');
if(list){for(const j of todo)console.log(j.lang+'/'+j.id+'  '+j.voice);process.exit()}

if(todo.length){
 const key=process.env.SPEECH_KEY,region=process.env.SPEECH_REGION;
 if(!key||!region){console.error('SPEECH_KEY and SPEECH_REGION are not set, so nothing was recorded. The game uses the device voice until recordings exist.');process.exit(1)}
 const base=process.env.SPEECH_ENDPOINT||'https://'+region+'.tts.speech.microsoft.com',auth={'Ocp-Apim-Subscription-Key':key};
 const voices=await fetch(base+'/cognitiveservices/voices/list',{headers:auth});
 if(!voices.ok){console.error('The speech service refused the request ('+voices.status+'). Check the key and the region.');process.exit(1)}
 const known=new Set((await voices.json()).map(v=>v.ShortName)),missing=[...new Set(todo.map(j=>j.voice))].filter(v=>!known.has(v));
 if(missing.length){console.error('These voices are not offered in '+region+': '+missing.join(', ')+'. Change them in dist/voice.js (voiceCast).');process.exit(1)}
 for(const l of langs)mkdirSync('dist/voice/'+l,{recursive:true});
 let failed=0;
 for(const [n,j] of todo.entries()){
  let res;
  for(let tries=0;tries<4;tries++){
   res=await fetch(base+'/cognitiveservices/v1',{method:'POST',headers:{...auth,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'game-voice-recorder'},body:j.ssml});
   if(res.status!==429&&res.status<500)break;
   await new Promise(r=>setTimeout(r,(+res.headers.get('retry-after')||2**tries*2)*1000));
  }
  const sound=res.ok?Buffer.from(await res.arrayBuffer()):null;
  if(!sound?.length){failed++;console.error('Not recorded: '+j.lang+'/'+j.id+' ('+res.status+')');continue}
  writeFileSync(file(j),sound);marks[j.lang+'/'+j.id]=j.mark;writeFileSync(marksFile,JSON.stringify(marks,null,1));
  if(n%20===19)console.log((n+1)+' / '+todo.length);
 }
 if(failed){process.exitCode=1;console.error(failed+' lines failed. Run the command again to try only those.')}
}
// Recordings of lines that no longer exist are removed, and the game is told what it has.
const have=Object.fromEntries(['en','ar'].map(l=>{
 const dir='dist/voice/'+l,wanted=new Set(out.lines.map(x=>x.id));
 return [l,existsSync(dir)?readdirSync(dir).filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4)).filter(id=>wanted.has(id)||(rmSync(dir+'/'+id+'.mp3'),delete marks[l+'/'+id],false)).sort():[]];
}));
if(existsSync(marksFile))writeFileSync(marksFile,JSON.stringify(marks,null,1));
const game=readFileSync('dist/voice.js','utf8'),next=game.replace(/^const voiceFiles=.*;/m,'const voiceFiles='+JSON.stringify(have)+';');
if(next!==game)writeFileSync('dist/voice.js',next);
console.log('The game now has '+have.en.length+' English and '+have.ar.length+' Arabic recordings.');

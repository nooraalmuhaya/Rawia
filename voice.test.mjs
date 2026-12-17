// The recorder, against a stand-in speech service, in a throwaway copy of the game.
import {cpSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const here=fileURLToPath(new URL('.',import.meta.url)),copy=mkdtempSync(join(tmpdir(),'rawiya-voice-')),key='test-key-123';
for(const f of ['voice.mjs','sources.mjs','package.json'])cpSync(join(here,f),join(copy,f));
for(const f of readdirSync(join(here,'dist')).filter(f=>f.endsWith('.js')))cpSync(join(here,'dist',f),join(copy,'dist',f));
const cast=[...readFileSync(join(copy,'dist/voice.js'),'utf8').matchAll(/'([a-z]{2}-[A-Z]{2}-\w+Neural)'/g)].map(m=>m[1]);
let spoken=[],busy=1,offered=cast;
const server=createServer((req,res)=>{
 assert.equal(req.headers['ocp-apim-subscription-key'],key);
 if(req.url.endsWith('/voices/list')){res.end(JSON.stringify(offered.map(ShortName=>({ShortName}))));return}
 let body='';req.on('data',d=>body+=d).on('end',()=>{
  if(busy-->0){res.writeHead(429,{'retry-after':'0.1'});res.end();return}
  spoken.push(body);res.end(Buffer.from('ID3'+body.length));
 });
}).listen(0,'127.0.0.1');
await new Promise(r=>server.on('listening',r));
const run=(...args)=>new Promise(done=>{
 const env={...process.env,SPEECH_KEY:key,SPEECH_REGION:'test',SPEECH_ENDPOINT:'http://127.0.0.1:'+server.address().port};
 const p=spawn(process.execPath,['voice.mjs',...args],{cwd:copy,env});let out='';
 p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('close',code=>done({code,out}));
});
try{
 offered=cast.slice(1);let r=await run();assert.equal(r.code,1);assert(r.out.includes(cast[0]));assert.equal(spoken.length,0);
 offered=cast;r=await run();assert.equal(r.code,0,r.out);
 const en=readdirSync(join(copy,'dist/voice/en')),ar=readdirSync(join(copy,'dist/voice/ar'));
 assert(en.length>60);assert.deepEqual(en,ar);assert.equal(spoken.length,en.length*2);
 assert(spoken.every(s=>!s.includes('ﷺ')&&/^<speak [^]+<\/speak>$/.test(s)));
 const game=readFileSync(join(copy,'dist/voice.js'),'utf8');
 const files=JSON.parse(game.match(/^const voiceFiles=(.*);/m)[1]);assert.equal(files.ar.length,ar.length);
 for(const f of ['dist/voice.js','dist/voice/recorded.json'])assert(!readFileSync(join(copy,f),'utf8').includes(key),'the key stays out of '+f);
 spoken=[];r=await run();assert.equal(spoken.length,0,'nothing is recorded twice');
 writeFileSync(join(copy,'dist/voice/en/old-line.mp3'),'x');rmSync(join(copy,'dist/voice/ar',ar[0]));
 r=await run();assert.equal(spoken.length,1,'only the missing line is recorded again');assert(!readdirSync(join(copy,'dist/voice/en')).includes('old-line.mp3'));
 console.log('Voice recorder passed with a stand-in speech service: '+en.length+' lines in each language');
}finally{server.close();rmSync(copy,{recursive:true,force:true})}

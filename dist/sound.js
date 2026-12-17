'use strict';
// The sound mix. Every sound belongs to one group, so levels stay balanced:
//   voices  full level, always clearest (played by voice.js)
//   ui      taps and reward notes
//   steps   the traveller's footsteps
//   air     water, evening air and birds, far below the rest
// Steps and air dip while somebody speaks, then come back.
// Everything here is made in code; there are no sound files to load.
const soundLevel={ui:1,steps:.7,air:.07};
const soundDip={ui:.7,steps:.4,air:.38};
let mix=null;
function soundMix(){
 if(typeof window==='undefined'||!window.AudioContext)return null;
 context??=new AudioContext();
 if(!mix){
  const group=to=>{const g=context.createGain();g.gain.value=0;g.connect(to);return g};
  const master=group(context.destination);
  mix={master,ui:group(master),steps:group(master),air:group(master),scene:0,water:null,bird:0,step:-1};
  soundBalance(true);
 }
 return mix;
}
// Called whenever a setting changes or a voice starts or stops.
function soundBalance(now=false){
 if(!mix)return;
 const at=context.currentTime,speaking=voice.status==='playing';
 const set=(node,value,ease)=>now?node.gain.setValueAtTime(value,at):node.gain.setTargetAtTime(value,at,ease);
 set(mix.master,state.sound?voiceVolume():0,.04);
 for(const name of ['ui','steps','air']){
  const open=name!=='air'||state.ambience!==false&&mix.scene;
  set(mix[name],open?soundLevel[name]*(speaking?soundDip[name]:1):0,name==='air'&&!speaking?.6:.12);
 }
}
function soundNoise(seconds,shape){
 const buffer=context.createBuffer(1,Math.floor(context.sampleRate*seconds),context.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*shape(i/data.length);
 return buffer;
}

// ---------------------------------------------------------------- Footsteps
// Five different scuffs, and never the same one twice in a row.
const scuffs=[[.06,3,900],[.07,3.4,760],[.055,2.6,1020],[.075,3.8,700],[.065,3.1,840]];
let scuffSounds=null;
function footstep(run){
 if(!state.sound||!context||context.state!=='running'||!soundMix())return;
 scuffSounds??=scuffs.map(([seconds,fall])=>soundNoise(seconds,at=>(1-at)**fall));
 mix.step=(mix.step+1+Math.floor(Math.random()*(scuffs.length-1)))%scuffs.length;
 const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
 source.buffer=scuffSounds[mix.step];source.playbackRate.value=.92+Math.random()*.16;
 filter.type='lowpass';filter.frequency.value=scuffs[mix.step][2]*(run?1.3:1);
 gain.gain.value=(run?.36:.24)*(.88+Math.random()*.24);
 source.connect(filter);filter.connect(gain);gain.connect(mix.steps);source.start();
}

// ------------------------------------------------------------------ The air
// The canals are heard from nearby, on the side where they lie.
const waterPlaces=[[260,845],[560,880],[900,905],[1130,880],[180,500-rise],[550,500-rise],[980,500-rise],[1380,500-rise]];
function waterHeard(p){
 const here=waterPlaces.filter(q=>(q[1]<gateY)===(p[1]<gateY)).map(q=>[distance(p,q),q[0]-p[0]]).sort((a,b)=>a[0]-b[0])[0];
 return {loud:1/(1+(here[0]/210)**2),side:clamp(here[1]/600,-.7,.7)};
}
function airStart(){
 const loop=(type,frequency,level)=>{
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=airStart.noise??=soundNoise(5,()=>1);source.loop=true;
  filter.type=type;filter.frequency.value=frequency;gain.gain.value=level;
  source.connect(filter);filter.connect(gain);source.start(0,Math.random()*4);
  return {filter,gain};
 };
 const wind=loop('lowpass',230,.5),water=loop('bandpass',780,0);
 water.filter.Q.value=.7;
 // A slow swell, so the water never sounds like a flat hiss.
 const swell=context.createOscillator(),depth=context.createGain();
 swell.frequency.value=.23;depth.gain.value=190;swell.connect(depth);depth.connect(water.filter.frequency);swell.start();
 const pan=context.createStereoPanner();
 wind.gain.connect(mix.air);water.gain.connect(pan);pan.connect(mix.air);
 mix.water={gain:water.gain,pan};
}
function birdCall(){
 const at=context.currentTime+.05,pan=context.createStereoPanner(),base=2100+Math.random()*700;
 pan.pan.value=Math.random()*1.4-.7;pan.connect(mix.air);
 for(let i=0,n=2+Math.floor(Math.random()*3);i<n;i++){
  const osc=context.createOscillator(),gain=context.createGain(),start=at+i*(.13+Math.random()*.05);
  osc.frequency.setValueAtTime(base,start);osc.frequency.exponentialRampToValueAtTime(base*(i%2?.82:1.24),start+.09);
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.16,start+.02);gain.gain.exponentialRampToValueAtTime(.0001,start+.11);
  osc.connect(gain);gain.connect(pan);osc.start(start);osc.stop(start+.13);
 }
}
// Follows the traveller. It is called on every step of the world, so it works four times a second.
let airAt=0;
function soundAir(p){
 const now=Date.now();
 if(now-airAt<250||!mix||context.state!=='running'||!state.sound||state.ambience===false)return;
 airAt=now;
 if(!mix.water){airStart();mix.bird=now+5000}
 const {loud,side}=waterHeard(p);
 mix.water.gain.gain.setTargetAtTime(loud*1.1,context.currentTime,.4);mix.water.pan.pan.setTargetAtTime(side,context.currentTime,.4);
 if(now>mix.bird){if(voice.status!=='playing')birdCall();mix.bird=now+9000+Math.random()*14000}
}
// The air belongs to the world; pages such as the dashboard are quiet.
function soundScene(open){
 if(!mix||mix.scene===+open)return;
 mix.scene=+open;soundBalance();
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 if(!context)return;
 if(document.hidden)context.suspend();else if(state.sound)context.resume();
});

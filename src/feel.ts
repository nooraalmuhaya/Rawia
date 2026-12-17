// Presentation shared by both renderers: camera, footsteps, light and small particles.
// Nothing here changes collision, missions or saves.
type Bit={kind:'dust'|'ring'|'spark',x:number,y:number,vx:number,vy:number,age:number,life:number,size:number};

// Painted lantern centres, in world coordinates for each camera room.
const courtyardLamps:Point[]=[[263,347],[426,316],[655,216],[797,124],[1092,261],[1449,271],[314,48],[1309,62],[57,700],[1044,690],[1284,627],[1286,818],[1486,726]];
const townLamps:Point[]=[[341,180],[671,133],[775,88],[883,129],[1118,173],[1386,196],[281,425],[410,425],[701,425],[835,425],[1128,425],[1257,425],[267,509],[399,506],[701,512],[836,512],[1135,510],[1270,508],[637,764],[897,761],[681,880],[853,880],[1200,697],[1349,706],[43,632]].map(([x,y])=>[x,y-rise]);
const courtyardBlooms:Point[]=[[190,205],[430,135],[480,250],[640,95],[150,470],[880,800],[250,300],[1080,180]];
const townBlooms:Point[]=[[590,125],[300,115],[550,410],[975,410],[590,560],[950,550],[1060,650],[540,870],[1010,860],[1380,410]].map(([x,y])=>[x,y-rise]);
const townCanals=[[60,478,190,50],[425,478,262,50],[862,478,252,50]];

function createFeel(){
  const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const bits:Bit[]=[];
  let x=0,y=0,push=1,lookX=0,lookY=0,room=-1,fade=0,steps=0,shown='',party=false,glow:HTMLCanvasElement|null=null;

  function add(bit:Bit){if(bits.length<90)bits.push(bit)}
  function ripple([a,b]:Point){add({kind:'ring',x:a,y:b,vx:0,vy:0,age:0,life:.5,size:26})}
  const screenName=()=>document.getElementById('game')?.dataset?.screen||'play';
  // A conversation keeps the world alive behind it.
  const speaking=()=>Boolean(document.getElementById('game')?.dataset?.talking);
  const open=(name:string)=>name==='play'||speaking();
  // Other panels blur the scene, so one still frame behind them is enough.
  function resting(w:number,h:number,stage:number){
    const name=screenName(),key=[name,w,h,stage].join();
    if(open(name)){shown='';return false}
    if(key===shown)return true;
    shown=key;return false;
  }
  function burst([a,b]:Point){
    for(let i=0;i<34;i++){
      const angle=i*2.4,speed=90+i%7*26;
      add({kind:'spark',x:a,y:b-58,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed*.7-120,age:0,life:1+i%5*.16,size:4+i%4*1.6});
    }
  }

  // Ease towards the traveller, leading slightly in the walking direction.
  function follow(ms:number,m:any,w:number,h:number){
    const dt=Math.min(.05,Math.max(0,ms/1000)),[px,py]=m.p;
    const upper=py<gateY,offset=upper?-rise:0,here=+upper;
    const name=screenName(),talking=speaking();
    if(party&&open(name)){party=false;burst(m.p)}
    const cut=room!==here;
    if(cut){if(room>=0&&!calm)fade=1;room=here}
    const ease=(rate:number)=>cut||calm?1:1-Math.exp(-dt*rate);
    push+=((talking&&!calm?1.06:1)-push)*ease(3.2);
    const zoom=Math.max(w/1536,h/1024,Math.min(w/1040,h/605))*push;
    lookX+=((calm||cut?0:m.vx*.24)-lookX)*ease(3);
    lookY+=((calm||cut?0:m.vy*.16)-lookY)*ease(3);
    const jump=cut||Math.hypot(px-x,py-y)>900;
    const k=jump?1:ease(talking?3.4:7.5);
    const halfW=w/zoom/2,halfH=h/zoom/2;
    // Frame the speaker and the traveller together, above the dialogue box.
    const [fx,fy]=talking&&typeof dialogueFocus==='function'?dialogueFocus(m.p):[px,py];
    const hidden=talking&&typeof speechShare==='function'?speechShare()*h/zoom:0;
    const goalX=clamp(fx+lookX,halfW,Math.max(halfW,1536-halfW));
    // The box covers the bottom of the screen, so the view may slide past the map's edge behind it.
    const low=Math.max(halfH,1024-halfH)+hidden;
    const goalY=offset+clamp(fy-offset+lookY+(talking?hidden/2-50:-h/zoom*.08),halfH,low);
    x+=(goalX-x)*k;y+=(goalY-y)*k;
    x=clamp(x,halfW,Math.max(halfW,1536-halfW));
    y=offset+clamp(y-offset,halfH,Math.max(low,talking?0:Math.min(y-offset,1024)));

    if(m.steps!==steps){
      const walked=m.steps>steps;steps=m.steps;
      if(walked&&m.moving){
        const run=m.speed>260;
        if(typeof footstep==='function')footstep(run);
        if(!calm)for(let i=0;i<(run?4:2);i++)add({kind:'dust',x:px-m.vx*.03+(i-1)*5,y:py-1,vx:-m.vx*.1+(i-1.5)*9,vy:-9-i*4,age:0,life:.42+i*.05,size:run?6:4});
      }
    }
    fade=Math.max(0,fade-dt/.42);
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i];b.age+=dt;
      if(b.age>=b.life){bits.splice(i,1);continue}
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.kind==='spark'){b.vy+=250*dt;b.vx*=1-dt*1.2}
    }
    return {x:x-halfW,y:y-halfH,zoom,upper,offset};
  }

  // Drawn on the paving, under every character.
  function ground(ctx:CanvasRenderingContext2D,time:number,upper:boolean){
    if(upper)for(const [cx,cy,cw,ch] of townCanals)for(let i=0;i<16;i++){
      const pulse=.5+.5*Math.sin(time*.0024+i*41+cx);
      ctx.fillStyle='rgba(255,223,138,'+pulse*.5+')';
      ctx.fillRect(cx+(i*67)%cw,cy-rise+(i*29)%ch,16*pulse,1.4);
    }
    for(const b of bits){
      const f=b.age/b.life;
      if(b.kind==='ring'){
        ctx.strokeStyle='rgba(255,232,167,'+(1-f)*.9+')';ctx.lineWidth=2.5;
        ctx.beginPath();ctx.ellipse(b.x,b.y,5+b.size*f,(5+b.size*f)*.5,0,0,7);ctx.stroke();
      }else if(b.kind==='dust'){
        ctx.fillStyle='rgba(255,226,190,'+(1-f)*.34+')';
        ctx.beginPath();ctx.ellipse(b.x,b.y,b.size*(.7+f),b.size*(.45+f*.5),0,0,7);ctx.fill();
      }
    }
  }

  function lampGlow(){
    if(glow)return glow;
    glow=document.createElement('canvas');glow.width=glow.height=128;
    const g=glow.getContext('2d')!,light=g.createRadialGradient(64,64,0,64,64,64);
    light.addColorStop(0,'rgba(255,205,112,1)');light.addColorStop(.35,'rgba(255,160,62,.42)');light.addColorStop(1,'rgba(255,120,40,0)');
    g.fillStyle=light;g.fillRect(0,0,128,128);
    return glow;
  }

  // Drawn over the characters, so lanterns warm whoever walks past them.
  function air(ctx:CanvasRenderingContext2D,time:number,stage:number,upper:boolean,p:Point){
    if(speaking()&&typeof paintMood==='function')paintMood(ctx,p,time);
    const night=progressAt(stage)>=4&&progressAt(stage)<=7&&!upper;
    const t=calm?0:time/1000,lamp=lampGlow();
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(const [i,[a,b]] of (upper?townLamps:courtyardLamps).entries()){
      const flicker=Math.sin(t*2.1+i*1.7)*.5+Math.sin(t*5.3+i*4.1)*.3+Math.sin(t*11+i)*.2;
      const r=(night?98:76)+flicker*4;
      ctx.globalAlpha=(night?.46:.27)+flicker*.05;
      ctx.drawImage(lamp,a-r,b-r,r*2,r*2);
    }
    if(!calm){
      const count=night?34:18,top=upper?-rise:0;
      for(let i=0;i<count;i++){
        const a=(i*397+t*(5+i%4*2))%1536,b=top+260+(i*211)%640;
        const r=4.5+i%3*1.5;
        ctx.globalAlpha=Math.max(0,Math.sin(t*(.7+i%5*.13)+i*2.3))*(night?.95:.6);
        const u=a+Math.sin(t*.6+i)*22,v=b+Math.cos(t*.45+i*1.9)*18;
        ctx.drawImage(lamp,u-r,v-r,r*2,r*2);
        ctx.fillStyle='#fff0b8';ctx.fillRect(u-.9,v-.9,1.8,1.8);
      }
    }
    ctx.restore();
    if(!calm){
      ctx.save();
      const blooms=upper?townBlooms:courtyardBlooms;
      for(let i=0;i<blooms.length*2;i++){
        const [a,b]=blooms[i%blooms.length],span=10+i%5*1.3;
        const f=(t/span+i*.377)%1;
        ctx.save();ctx.translate(a+f*(90+i%4*28)+Math.sin(t*1.3+i)*13,b+f*(170+i%3*45));
        ctx.rotate(t*.9+i);ctx.scale(1,.45+.5*Math.abs(Math.sin(t*1.7+i)));
        ctx.globalAlpha=Math.min(1,f*7,(1-f)*5)*.85;
        ctx.fillStyle=i%3?'#e0418f':'#f78fbd';
        ctx.beginPath();ctx.ellipse(0,0,4.4,2.7,0,0,7);ctx.fill();ctx.restore();
      }
      ctx.restore();
    }
    for(const b of bits){
      if(b.kind!=='spark')continue;
      const f=b.age/b.life;
      ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.age*3+b.size);ctx.globalAlpha=Math.min(1,(1-f)*2);
      ctx.fillStyle=b.size>6?'#fff3c4':'#ffcf63';ctx.beginPath();
      for(let j=0;j<8;j++){const r=j%2?b.size*.38:b.size;ctx.lineTo(r*Math.cos(j*Math.PI/4),r*Math.sin(j*Math.PI/4))}
      ctx.fill();ctx.restore();
    }
    // A short dusk dissolve hides the cut between the courtyard and the upper streets.
    if(fade>0){ctx.globalAlpha=fade;ctx.fillStyle='#101732';ctx.fillRect(-40,(upper?-rise:0)-40,1616,1104);ctx.globalAlpha=1}
  }

  return {follow,ground,air,ripple,resting,celebrate(){party=!calm},snap(){room=-1}};
}

// Walking frames advance with distance covered, so feet match the ground at any speed.
const walkFrame=(m:any)=>m.hero*4+(m.away?3:m.moving?[1,0,2,0][Math.floor(m.cycle+.5)%4]:0);
// Residents breathe gently, each at their own pace.
const breathe=(n:number,time:number)=>n===8||n>=12?1+Math.sin(time*.0021+n*1.9)*.009:1;

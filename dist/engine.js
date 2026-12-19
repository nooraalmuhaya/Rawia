                      
function createMotion(arrive            ){
  const keys = new Set        ();
  let p      =spawn[0],path        =[],quest=false,stage=0,hero=0,active=false;
  let touring=false,moving=false,flip=true,away=false,cycle=0;
  // Velocity is kept in paving units: screen y is foreshortened by 0.55.
  let vx=0,vy=0,steps=0,slide=1,heading='';
  let afterWalk                =null;
  // Turn towards whoever is waiting before the conversation opens.
  function greet(){
    const side=targets[stage][0]-p[0];
    if(Math.abs(side)>8)flip=side<0;
    away=false;arrive();
  }
  function walkTo(q      ,finish                =null){
    if(!active)return;
    quest=false;path=route(p,q,stage);
    afterWalk=finish;
    if(!path.length){afterWalk=null;finish?.()}
  }
  function travel(){
    afterWalk=null;
    if(!active||touring||stage===endStage||stage>=targets.length)return;
    if(near(p,stage)){greet();return}
    path=route(p,approach[stage],stage);quest=true;
  }
  function move(dt       ){
    let dx=+keys.has('right')-keys.has('left'),dy=+keys.has('down')-keys.has('up');
    const manual=dx||dy;
    if(manual){path=[];quest=false;afterWalk=null}
    if(path.length){dx=path[0][0]-p[0];dy=(path[0][1]-p[1])/0.55}
    const len=Math.hypot(dx,dy),top=keys.has('run')||path.length?338:218;
    let step=0;
    if(path.length&&len){
      // Build up speed, then settle into the last few paces.
      let left=len;
      for(let i=1;i<path.length;i++)left+=Math.hypot(path[i][0]-path[i-1][0],(path[i][1]-path[i-1][1])/0.55);
      const pace=Math.min(top,Math.hypot(vx,vy)+1900*dt,Math.max(95,Math.sqrt(2400*left)));
      vx=dx/len*pace;vy=dy/len*pace;step=Math.min(pace*dt,len);
    }else{
      const u=len?dx/len*top-vx:-vx,v=len?dy/len*top-vy:-vy,gap=Math.hypot(u,v);
      const k=gap?Math.min(1,(len?2300:2900)*dt/gap):0;
      vx+=u*k;vy+=v*k;step=Math.hypot(vx,vy)*dt;
    }
    moving=false;
    const pace=Math.hypot(vx,vy);
    if(step>0.01&&pace){
      const ux=vx/pace*step,uy=vy/pace*step;
      const a=p[0]+ux,b=p[1]+uy*0.55;
      const tries=[[a,b],[a,p[1]],[p[0],b]];
      if(manual){
        // Glide along diagonal walls. Keep one side per heading to avoid jitter in corners.
        const now=dx+','+dy;
        const turned=(side       )=>[.7,1.2].map(r=>{
          const c=Math.cos(r*side),s=Math.sin(r*side),slow=Math.cos(r);
          return [p[0]+(ux*c-uy*s)*slow,p[1]+(ux*s+uy*c)*slow*0.55];
        });
        if(now!==heading){heading=now;slide=turned(1).some(q=>safe(q,stage))?1:-1}
        tries.push(...turned(slide));
      }
      const next=tries.find(q=>distance(p,q)>0.04&&safe(q,stage));
      if(next){
        const went=Math.hypot(next[0]-p[0],(next[1]-p[1])/0.55);
        p=next;moving=pace>30;
        const before=Math.floor(cycle/2);
        cycle+=went/36;
        if(Math.floor(cycle/2)!==before)steps++;
        if(len){if(Math.abs(dx)>.01)flip=dx<0;away=dy<0&&-dy>Math.abs(dx)*.45}
      }else vx=vy=0;
    }
    if(!moving)cycle=Math.floor(cycle/2)*2+.6;
    if(path.length&&distance(path[0],p)<0.05)path.shift();
    if(afterWalk&&!path.length){const callback=afterWalk;afterWalk=null;callback();return}
    // Walking across the bridge counts even when the player never tapped the marker.
    if(stage===3&&!touring&&near(p,stage)){greet();return}
    if(quest&&!path.length){quest=false;if(near(p,stage))greet()}
  }

  return {
    keys, travel, walkTo, ready:()=>!touring&&near(p,stage),
    get state(){return {p,path,stage,hero,moving,flip,away,cycle,active,vx,vy,steps,speed:Math.hypot(vx,vy)}},
    tick(ms       ){
      if(active){move(Math.min(.035,ms/1000));if(typeof trackJourney==='function')trackJourney(p)}
    },
    tap(q      ){
      if(!active)return;
      if(!touring&&typeof storyTap==='function'&&storyTap(q,walkTo))return;
      if(!touring&&stage!==endStage&&stage<targets.length && distance(q,[targets[stage][0],targets[stage][1]-33])<86){travel();return}
      if(typeof meetResident==='function'&&meetResident(q,p,walkTo))return;
      walkTo(q);
    },
    still(s       ){stage=s},
    face(x       ){if(Math.abs(x-p[0])>8)flip=x<p[0];away=false},
    start(s       ,n       ,reset        ,visit=false){
      touring=visit;vx=vy=0;
      stage=s;hero=n;
      if(reset){p=typeof restoreFeet==="function"?restoreFeet(s):spawn[s];flip=true;away=false;cycle=0}
      active=true;
    },
    stop(){afterWalk=null;keys.clear();path=[];active=false;quest=false;moving=false;vx=vy=0}
  };
}

// Presentation shared by both renderers: camera, footsteps, light and small particles.
// Nothing here changes collision, missions or saves.
                                                                                                               

// Painted lantern centres, in world coordinates for each camera room.
const courtyardLamps        =[[263,347],[426,316],[655,216],[797,124],[1092,261],[1449,271],[314,48],[1309,62],[57,700],[1044,690],[1284,627],[1286,818],[1486,726]];
const townLamps        =[[341,180],[671,133],[775,88],[883,129],[1118,173],[1386,196],[281,425],[410,425],[701,425],[835,425],[1128,425],[1257,425],[267,509],[399,506],[701,512],[836,512],[1135,510],[1270,508],[637,764],[897,761],[681,880],[853,880],[1200,697],[1349,706],[43,632]].map(([x,y])=>[x,y-rise]);
const courtyardBlooms        =[[190,205],[430,135],[480,250],[640,95],[150,470],[880,800],[250,300],[1080,180]];
const townBlooms        =[[590,125],[300,115],[550,410],[975,410],[590,560],[950,550],[1060,650],[540,870],[1010,860],[1380,410]].map(([x,y])=>[x,y-rise]);
const townCanals=[[60,478,190,50],[425,478,262,50],[862,478,252,50]];

function createFeel(){
  const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const bits      =[];
  let x=0,y=0,push=1,lookX=0,lookY=0,room=-1,fade=0,steps=0,shown='',party=false,glow                       =null;

  function add(bit    ){if(bits.length<90)bits.push(bit)}
  function ripple([a,b]      ){add({kind:'ring',x:a,y:b,vx:0,vy:0,age:0,life:.5,size:26})}
  const screenName=()=>document.getElementById('game')?.dataset?.screen||'play';
  // A conversation keeps the world alive behind it.
  const speaking=()=>Boolean(document.getElementById('game')?.dataset?.talking);
  const open=(name       )=>name==='play'||speaking();
  // Other panels blur the scene, so one still frame behind them is enough.
  function resting(w       ,h       ,stage       ){
    const name=screenName(),key=[name,w,h,stage].join();
    if(open(name)){shown='';return false}
    if(key===shown)return true;
    shown=key;return false;
  }
  function burst([a,b]      ){
    for(let i=0;i<34;i++){
      const angle=i*2.4,speed=90+i%7*26;
      add({kind:'spark',x:a,y:b-58,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed*.7-120,age:0,life:1+i%5*.16,size:4+i%4*1.6});
    }
  }

  // Ease towards the traveller, leading slightly in the walking direction.
  function follow(ms       ,m    ,w       ,h       ){
    const dt=Math.min(.05,Math.max(0,ms/1000)),[px,py]=m.p;
    const upper=py<gateY,offset=upper?-rise:0,here=+upper;
    const name=screenName(),talking=speaking();
    if(party&&open(name)){party=false;burst(m.p)}
    const cut=room!==here;
    if(cut){if(room>=0&&!calm)fade=1;room=here}
    const ease=(rate       )=>cut||calm?1:1-Math.exp(-dt*rate);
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
  function ground(ctx                         ,time       ,upper        ){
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
    const g=glow.getContext('2d') ,light=g.createRadialGradient(64,64,0,64,64,64);
    light.addColorStop(0,'rgba(255,205,112,1)');light.addColorStop(.35,'rgba(255,160,62,.42)');light.addColorStop(1,'rgba(255,120,40,0)');
    g.fillStyle=light;g.fillRect(0,0,128,128);
    return glow;
  }

  // Drawn over the characters, so lanterns warm whoever walks past them.
  function air(ctx                         ,time       ,stage       ,upper        ,p      ){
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
const walkFrame=(m    )=>m.hero*4+(m.away?3:m.moving?[1,0,2,0][Math.floor(m.cycle+.5)%4]:0);
// Residents breathe gently, each at their own pace.
const breathe=(n       ,time       )=>n===8||n>=12?1+Math.sin(time*.0021+n*1.9)*.009:1;


function positionMarker(stage       ,p      ,w       ,h       ,x       ,y       ,zoom       ){
        const marker=document.getElementById('marker');
        if(marker&&stage<targets.length){
          const [a,b]=targets[stage];
          marker.style.left=clamp((a-x)*zoom,34,w-34)+'px';
          marker.style.top=clamp((b-(typeof bookStage!=='undefined'&&stage===bookStage?146:[144,99,68,58,144,86,178,72][stage]??[140,69,78,118][stage%4])-y)*zoom,Math.min(145,h*.34),h-(h<560?94:141))+'px';
          marker.classList.toggle('near',near(p,stage));
        }
}

function offlineWorld(canvas                  ,map                 ,sprites                 ,arrive         ){
  const motion=createMotion(arrive);
  const ctx=canvas.getContext('2d') ;
  const feel=createFeel();
  let x=0,y=0,zoom=1,last=0;
  function actor([a,b,n,height,net]      ,time       ){
    const {flip,moving,cycle,vx}=net?{flip:!!net.flip,moving:!!net.moving,cycle:+net.rc||0,vx:0}:motion.state;
    const player=n<8,box=bounds[n],width=height*box[2]/box[3];
    const pose=typeof actorPose==='function'?actorPose(n,time):null;
    ctx.save();ctx.translate(a,b);
    ctx.fillStyle='#24132e61';ctx.beginPath();ctx.ellipse(0,0,width*.39,7,0,0,7);ctx.fill();
    if(player){
      ctx.scale(flip?-1:1,1);
      ctx.translate(0,moving?-Math.abs(Math.sin(cycle*Math.PI/2))*4:-Math.sin(time/410)*1.1);
      if(moving)ctx.rotate(Math.sin(cycle*Math.PI/2)*.03+(flip?-vx:vx)*.00014);
    }else ctx.scale(1,breathe(n,time));
    if(pose){ctx.translate(0,-pose.lift);ctx.rotate(pose.tilt);ctx.scale(1,pose.tall)}
    ctx.drawImage(n>=18?(typeof storyfolk!=='undefined'?storyfolk:residents):n>=12?residents:sprites,box[0],box[1],box[2],box[3],-width/2,-height,width,height);
    ctx.restore();
    if(net?.name){ctx.save();ctx.translate(a,b-height-7);ctx.font='600 11px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(16,23,50,.85)';ctx.strokeText(net.name,0,0);ctx.fillStyle='#fff3d6';ctx.fillText(net.name,0,0);ctx.restore()}
  }

  let raf    =0,rafTimer=false;
  function schedule(delay=0){
    if(raf)return;
    if(delay&&typeof setTimeout==='function'){
      rafTimer=true;
      raf=setTimeout(()=>{raf=0;requestAnimationFrame(frame)},delay);
    }else{
      rafTimer=false;
      raf=requestAnimationFrame(frame);
    }
  }
  function resume(){
    if(raf){
      if(rafTimer){if(typeof clearTimeout==='function')clearTimeout(raf)}
      else if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(raf);
      raf=0;
    }
    schedule(0);
  }
  function frame(time       ){
    raf=0;
    if((typeof document!=='undefined'&&document.hidden)||canvas.hidden){last=time;schedule(500);return}
    if(feel.resting(innerWidth,innerHeight,motion.state.stage)){last=time;schedule(120);return}
    const delta=time-last;last=time;
    motion.tick(delta);
    if(typeof worldNetTick==='function')worldNetTick(delta);
    const m=motion.state,{p,path,stage}=m;
    const w=innerWidth,h=innerHeight;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const view=feel.follow(delta,m,w,h),{upper}=view;
    ({x,y,zoom}=view);
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#101932';ctx.fillRect(0,0,w,h);
    ctx.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);
    paintDistrict(ctx,map,time,stage,path,upper);
    feel.ground(ctx,time,upper);
    const n=walkFrame(m);
    const cast=props.filter((_,i)=>propVisible(i,stage)&&upper===(i>=castStart));
    const guest=typeof storyGuest==='function'?storyGuest(p):null;
    if(guest&&upper===guest[1]<gateY)cast.push(guest);
    const net=typeof worldNetGhosts==='function'?worldNetGhosts():[];
    for(const g of net)if(upper===(g.ry<gateY)){
      const frame=(+g.hero||0)*4+(g.away?3:g.moving?[1,0,2,0][Math.floor(g.rc+.5)%4]:0);
      cast.push([g.rx,g.ry,frame,116,g]);
    }
    cast.concat([[...p,n,116]]).sort((a,b)=>a[1]-b[1]).forEach(q=>actor(q,time));
    feel.air(ctx,time,stage,upper,p);
    positionMarker(stage,p,w,h,x,y,zoom);
    schedule(0);
  }
  if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()});
  window.addEventListener('blur',()=>motion.keys.clear());
  canvas.addEventListener('pointerdown',e=>{
    const q=[x+e.clientX/zoom,y+e.clientY/zoom];
    if(motion.state.active)feel.ripple(q);
    motion.tap(q);
  });
  schedule(0);
  return {...motion,get state(){return motion.state},celebrate(){feel.celebrate()},
    start(s       ,n       ,reset        ,visit=false){if(reset)feel.snap();motion.start(s,n,reset,visit);resume()}};
}

async function loadEngine(){
  if(typeof Phaser !== 'undefined')return;
  for(const src of ['https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js',
                    'https://unpkg.com/phaser@3.90.0/dist/phaser.min.js']){
    await new Promise      (resolve=>{
      const script=document.createElement('script');
      script.src=src;
      script.onload=script.onerror=()=>resolve();
      document.head.append(script);
    });
    if(typeof Phaser !== 'undefined')return;
  }
  throw Error('Phaser could not load');
}

async function makeWorld(canvas                  ,map                 ,atlas                 ,arrive         ){
  try{
    await Promise.race([loadEngine(),new Promise((_,fail)=>setTimeout(()=>fail(Error('Engine timeout')),8500))]);
  }catch(error){
    console.warn(error);
    canvas.dataset.renderer='offline';
    return offlineWorld(canvas,map,atlas,arrive);
  }
  canvas.dataset.renderer='phaser';
  return new Promise                                 ((resolve,reject)=>{
    class District extends Phaser.Scene {
      motion=createMotion(()=>this.events.emit('arrived'));
      ground                               ;
      floor                          ;
      actor                           ;
      shadow                            ;
      objects                                                                               =[];
      feel=createFeel();
      guest                          ;
      guestShadow                            ;
      netGhosts=new Map                                                                                                          ();
      view                                                         =null;
      create(){
        try{
          this.events.on('arrived',arrive);
          const sheet=this.textures.addImage('cast',atlas) ;
          const people=this.textures.addImage('people',residents) ;
          const books=this.textures.addImage('books',typeof storyfolk!=='undefined'?storyfolk:residents) ;
          bounds.forEach(([x,y,w,h],i)=>(i>=18?books:i>=12?people:sheet).add(String(i),0,x,y,w,h));
          this.ground=this.textures.createCanvas('district',1536,1024) ;
          this.floor=this.add.image(0,0,'district').setOrigin(0).setDepth(-2000);
          for(const [x,y,n,h] of props){
            const width=h*bounds[n][2]/bounds[n][3];
            const shadow=this.add.ellipse(x,y,width*.78,14,0x24132e,.38).setDepth(y-.1);
            const sprite=this.add.image(x,y,n>=18?'books':n>=12?'people':'cast',String(n)).setOrigin(.5,1).setDisplaySize(width,h).setDepth(y);
            this.objects.push({shadow,sprite,n});
          }
          this.shadow=this.add.ellipse(0,0,38,14,0x24132e,.38);
          this.guestShadow=this.add.ellipse(0,0,50,14,0x24132e,.38).setVisible(false);
          this.guest=this.add.image(0,0,'people','12').setOrigin(.5,1).setVisible(false);
          this.actor=this.add.sprite(0,0,'cast','0').setOrigin(.5,1);
          this.input.on('pointerdown',(pointer                     )=>{
            const q=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
            if(this.motion.state.active)this.feel.ripple([q.x,q.y]);
            this.motion.tap([q.x,q.y]);
          });
          this.game.events.on('blur',()=>this.motion.keys.clear());
          const m=this.motion;
          // Scene RENDER fires after the characters, which lets lantern light fall on them.
          this.events.on('render',(renderer                                      )=>{
            if(canvas.hidden||!this.view)return;
            const {x,y,zoom,upper}=this.view,ctx=renderer.gameContext;
            ctx.save();ctx.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);
            this.feel.air(ctx,this.time.now,m.state.stage,upper,m.state.p);ctx.restore();
          });
          resolve({...m,get state(){return m.state},celebrate:()=>this.feel.celebrate(),
            start:(s       ,n       ,reset        ,visit=false)=>{
              this.scale.updateBounds();
              if(reset)this.feel.snap();
              m.start(s,n,reset,visit);
            }});
        }catch(error){reject(error)}
      }

      update(time       ,delta       ){
        if(canvas.hidden||this.feel.resting(this.scale.width,this.scale.height,this.motion.state.stage))return;
        this.motion.tick(delta);
        if(typeof worldNetTick==='function')worldNetTick(delta);
        const m=this.motion.state,{p,path,stage,moving,flip,cycle}=m;
        const [px,py]=p;
        const {width:w,height:h}=this.scale;
        this.view=this.feel.follow(delta,m,w,h);
        const {x,y,zoom,upper,offset}=this.view;
        this.cameras.main.setZoom(zoom).centerOn(x+w/zoom/2,y+h/zoom/2);
        const ctx=this.ground.context;
        this.floor.setY(offset);
        ctx.save();ctx.translate(0,-offset);
        paintDistrict(ctx,map,time,stage,path,upper);this.feel.ground(ctx,time,upper);ctx.restore();
        if(stage===7)halo(ctx,740,666,95,.55);
        for(const [index,{sprite,shadow,n}] of this.objects.entries()){
          const visible=propVisible(index,stage)&&upper===(index>=castStart);
          const [a,b]=props[index];
          const pose=typeof actorPose==='function'?actorPose(n,time):{lift:0,tall:1,tilt:0};
          sprite.setVisible(visible).setPosition(a,b-pose.lift).setDepth(b).setRotation(pose.tilt);
          if(visible)sprite.setDisplaySize(sprite.displayWidth,props[index][3]*breathe(n,time)*pose.tall);
          shadow.setVisible(visible).setPosition(a,b).setDepth(b-.1);
        }
        // Someone a story has brought here, beside the traveller.
        const guest=typeof storyGuest==='function'?storyGuest(p):null,shown=Boolean(guest&&upper===guest[1]<gateY);
        this.guest.setVisible(shown);this.guestShadow.setVisible(shown);
        if(guest&&shown){
          const [a,b,n,tall]=guest,pose=actorPose(n,time),box=bounds[n];
          this.guest.setTexture(n>=18?'books':n>=12?'people':'cast',String(n)).setDisplaySize(tall*box[2]/box[3],tall*breathe(n,time)*pose.tall)
            .setPosition(a,b-pose.lift).setRotation(pose.tilt).setDepth(b);
          this.guestShadow.setPosition(a,b).setDepth(b-.1);
        }
        this.actor.setFrame(String(walkFrame(m)));
        const stride=Math.sin(cycle*Math.PI/2);
        const bob=moving?Math.abs(stride)*4:Math.sin(time/410)*1.1;
        this.actor.setPosition(px,py-bob).setDepth(py).setFlipX(flip)
          .setRotation(moving?stride*.03+m.vx*.00014:typeof actorPose==='function'?actorPose(0,time).tilt:0).setScale(116/this.actor.frame.height);
        this.shadow.setPosition(px,py).setScale(1-bob*.025).setDepth(py-.1);
        // Other members of an online Circle, when they walk the same world.
        const ghosts=typeof worldNetGhosts==='function'?worldNetGhosts():[],alive=new Set        ();
        for(const g of ghosts){
          alive.add(g.uid);
          const n=(+g.hero||0)*4+(g.away?3:g.moving?[1,0,2,0][Math.floor(g.rc+.5)%4]:0);
          let item=this.netGhosts.get(g.uid);
          if(!item){
            const shadow=this.add.ellipse(0,0,38,14,0x24132e,.38).setVisible(false);
            const sprite=this.add.image(0,0,'cast',String(n)).setOrigin(.5,1).setVisible(false);
            const label=this.add.text(0,0,g.name||'',{fontFamily:'sans-serif',fontSize:'11px',fontStyle:'600',color:'#fff3d6',stroke:'#101732',strokeThickness:3}).setOrigin(.5,1).setVisible(false);
            item={sprite,shadow,label};this.netGhosts.set(g.uid,item);
          }
          const shown=upper===(g.ry<gateY),height=116;
          item.sprite.setVisible(shown).setFrame(String(n)).setPosition(g.rx,g.ry).setDepth(g.ry).setFlipX(!!g.flip).setScale(height/item.sprite.frame.height);
          item.shadow.setVisible(shown).setPosition(g.rx,g.ry).setDepth(g.ry-.1);
          item.label.setVisible(shown).setText(g.name||'').setPosition(g.rx,g.ry-height-5).setDepth(g.ry+.1);
        }
        for(const [uid,item] of this.netGhosts)if(!alive.has(uid)){item.sprite.destroy();item.shadow.destroy();item.label.destroy();this.netGhosts.delete(uid)}
        positionMarker(stage,p,w,h,x,y,zoom);
      }
    }
    new Phaser.Game({type:Phaser.CANVAS,canvas,parent:'game',banner:false,
      scale:{mode:Phaser.Scale.RESIZE,width:innerWidth,height:innerHeight},
      input:{keyboard:false},audio:{noAudio:true},scene:District});
  });
}

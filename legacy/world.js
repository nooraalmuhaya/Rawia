'use strict';
const bounds = [[122,5,136,326],[470,6,211,320],[847,6,215,320],[1254,5,173,326],[123,349,141,325],[469,350,211,320],[842,350,222,320],[1259,351,169,323],[99,694,181,326],[501,684,152,336],[816,695,275,320],[1198,728,292,277]];
const targets = [[489,565],[1159,467],[365,529],[1412,856],[489,565],[1159,467],[740,780],[794,335]];
const approach = [[548,588],[1097,491],[374,582],[1360,815],[548,588],[1097,491],[804,736],[794,360]];
const spawn = [[813,652],[571,604],[1050,504],[420,620],[1360,815],[548,588],[1097,491],[804,736],[794,360]];
const props = [[489,565,8,107,16],[235,667,10,124,25],[1275,583,10,113,22],[740,780,9,145,15],[1159,467,11,55,28]];
const shore = [[70,660],[185,594],[277,564],[341,551],[460,512],[542,479],[619,452],[647,402],[731,343],[735,315],[839,268],[853,335],[869,393],[953,421],[1022,407],[1115,440],[1243,470],[1330,483],[1390,512],[1331,552],[1361,622],[1291,647],[1256,669],[1212,687],[1293,706],[1434,790],[1461,821],[1333,886],[1297,825],[1192,754],[1085,727],[1051,737],[988,743],[855,784],[764,802],[620,807],[437,790],[309,765],[186,723]];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function safe([x,y],stage) {
  let inside=false;
  for(let i=0;i<shore.length;i++){
    const [a,b]=shore[i], [c,d]=shore[(i+1)%shore.length], u=c-a,v=d-b;
    if((b>y)!==(d>y) && x<a+u*(y-b)/v) inside=!inside;
    const t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v),0,1);
    if((x-a-t*u)**2+(y-b-t*v)**2<144) return false;
  }
  return inside && props.every(([a,b,n,h,r])=>(stage>=2 && n===11)||(x-a)**2+(y-b)**2>(r+12)**2);
}
function clearPath(a,b,s){
  const steps=Math.ceil(distance(a,b)/4);
  for(let i=1;i<=steps;i++){
    const f=i/steps;
    if(!safe([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],s))return false;
  }
  return true;
}
// Walk to the nearest reachable paving stone, even when tapping beyond the shore.
function route(a,b,s){
  if(clearPath(a,b,s))return [b];
  const queue=[a], seen=new Map([[a.join(),null]]);
  let best=a, gap=distance(a,b);
  for(const p of queue){
    const d=distance(p,b);
    if(d<gap){best=p;gap=d}
    if(gap<10)break;
    for(const [u,v] of [[16,0],[-16,0],[0,16],[0,-16]]){
      const q=[p[0]+u,p[1]+v],key=q.join();
      if(!seen.has(key)&&safe(q,s)&&clearPath(p,q,s)){
        seen.set(key,p); queue.push(q);
      }
    }
  }
  const path=[];
  for(let q=best;q!==a;q=seen.get(q.join()))path.unshift(q);
  if(clearPath(best,b,s))path.push(b);
  const out=[];
  while(path.length){
    let i=path.length-1;
    while(i>0&&!clearPath(out.at(-1)||a,path[i],s))i--;
    out.push(path[i]);path.splice(0,i+1);
  }
  return out;
}
function near(p,s){
  return s<targets.length && Math.hypot(p[0]-targets[s][0],1.4*(p[1]-targets[s][1]))<108;
}
function makeWorld(canvas,map,sprites,arrive){
  const ctx=canvas.getContext('2d'),keys=new Set();
  let p=spawn[0],path=[],quest=false,stage=0,hero=0,active=false;
  let raf=0,moving=false,flip=true,away=false,cycle=0,last=0,w,h,scale,x,y;
  function resize(){
    const dpr=Math.min(2,window.devicePixelRatio||1);
    w=innerWidth;h=innerHeight;
    canvas.width=w*dpr;canvas.height=h*dpr;
    scale=Math.max(w/1536,h/1024,Math.min(w/1040,h/605));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.imageSmoothingQuality='high';
    camera();
    if(!active&&!canvas.hidden)paint(performance.now());
  }
  function camera(){
    x=clamp(p[0]-w/scale/2,0,1536-w/scale);
    y=clamp(p[1]-h/scale*0.58,0,1024-h/scale);
  }
  function travel(){
    if(!active||stage>=targets.length)return;
    if(near(p,stage)){arrive();return}
    path=route(p,approach[stage],stage);quest=true;
  }
  function move(dt){
    let dx=+keys.has('right')-keys.has('left'),dy=+keys.has('down')-keys.has('up');
    const manual=dx||dy;
    if(manual){path=[];quest=false}
    if(path.length){dx=path[0][0]-p[0];dy=(path[0][1]-p[1])/0.55}
    const len=Math.hypot(dx,dy),step=dt*(keys.has('run')||path.length?338:211);
    moving=false;
    if(len){
      const k=(manual?step:Math.min(step,len))/len;
      const a=p[0]+dx*k,b=p[1]+dy*k*0.55;
      const next=[[a,b],[a,p[1]],[p[0],b]].find(q=>distance(p,q)>0.001&&safe(q,stage));
      if(next){p=next;moving=true;cycle+=step/36;if(dx)flip=dx<0;away=dy<0}
    }
    if(path.length&&distance(path[0],p)<0.05)path.shift();
    if(quest&&!path.length){quest=false;if(near(p,stage))arrive()}
  }
  function actor([a,b,n,height],time){
    const player=n<8,box=bounds[n],width=height*box[2]/box[3];
    ctx.save();ctx.translate(a,b);
    ctx.fillStyle='#24132e61';ctx.beginPath();ctx.ellipse(0,0,width*.39,7,0,0,7);ctx.fill();
    if(player){
      ctx.scale(flip?-1:1,1);
      ctx.translate(0,moving?-Math.abs(Math.sin(cycle*Math.PI/2))*4:-Math.sin(time/410)*1.1);
      if(moving)ctx.rotate(Math.sin(cycle*Math.PI/2)*.039);
    }
    ctx.drawImage(sprites,...box,-width/2,-height,width,height);
    ctx.restore();
  }
  function frame(time){
    if(!active)return;
    move(Math.min(.035,(time-last)/1000));last=time;camera();
    paint(time);
    if(active)raf=requestAnimationFrame(frame);
  }
  function paint(time){
    ctx.save();ctx.scale(scale,scale);ctx.translate(-x,-y);
    ctx.drawImage(map,0,0);
    for(const [lx,ly] of [[263,356],[425,327],[1090,272],[1282,628],[1044,690],[1487,738]]){
      const r=70+6*Math.sin(time*.003+lx),g=ctx.createRadialGradient(lx,ly,0,lx,ly,r);
      g.addColorStop(0,'#ffdd773d');g.addColorStop(1,'#ffb43000');ctx.fillStyle=g;ctx.fillRect(lx-r,ly-r,r*2,r*2);
    }
    for(let i=0;i<55;i++){
      const pulse=.5+.5*Math.sin(time*.003+i*56);
      ctx.fillStyle='rgba(255,223,138,'+pulse*.61+')';
      ctx.fillRect(719+(i*53)%454,895+31*Math.sin(i*3.8),15*pulse,1.4);
    }
    ctx.save();ctx.transform(1,-.31,.7,.55,317,532);
    for(let i=0;i<4;i++){
      const u=i*22;
      ctx.fillStyle=stage>=3?'#197581':'#885348';ctx.fillRect(u,0,22,22);
      ctx.strokeStyle=stage>=3?'#fff2bf':'#583143';ctx.strokeRect(u,0,22,22);
      ctx.beginPath();
      if(stage>=3){
        for(let j=0;j<16;j++){const r=j%2?5:10;ctx.lineTo(u+11+r*Math.cos(j*Math.PI/8),11+r*Math.sin(j*Math.PI/8))}
        ctx.fillStyle='#ffe097';ctx.fill();
      }else{ctx.moveTo(u+8,0);ctx.lineTo(u+13,9);ctx.lineTo(u+5,14);ctx.lineTo(u+9,22);ctx.stroke()}
    }
    ctx.restore();
    if(stage>=4)nightScene(ctx,time,stage);
    if(path.length){
      ctx.beginPath();ctx.ellipse(...path.at(-1),18,9,0,0,7);ctx.strokeStyle='#ffe8a7';ctx.lineWidth=2.4;ctx.stroke();
    }
    const n=hero*4+(away?3:moving?[1,0,2,0][Math.floor(cycle)%4]:0);
    props.filter(q=>stage<2||q[2]!==11).concat([[...p,n,116]]).sort((a,b)=>a[1]-b[1]).forEach(q=>actor(q,time));
    if(stage>=7)halo(ctx,740,666,95,.55);
    ctx.restore();
    const marker=document.getElementById('marker');
    if(marker&&stage<targets.length){
      const [a,b]=targets[stage];
      marker.style.left=clamp((a-x)*scale,34,w-34)+'px';
      marker.style.top=clamp((b-[144,99,68,58,144,86,178,72][stage]-y)*scale,Math.min(145,h*.34),h-(h<560?94:141))+'px';
      marker.classList.toggle('near',near(p,stage));
    }

  }
  canvas.addEventListener('pointerdown',ev=>{
    if(!active)return;
    const q=[x+ev.clientX/scale,y+ev.clientY/scale];
    if(stage<targets.length && distance(q,[targets[stage][0],targets[stage][1]-33])<86){travel();return}
    path=route(p,q,stage);quest=false;
  });
  window.addEventListener('resize',resize);
  window.addEventListener('blur',()=>keys.clear());
  resize();
  return {keys,travel,ready:()=>near(p,stage),
    still(s){stage=s;paint(performance.now())},
    start(s,n,reset){
      stage=s;hero=n;if(reset){p=spawn[s];flip=true;away=false}
      if(!active){active=true;last=performance.now();raf=requestAnimationFrame(frame)}
    },
    stop(){cancelAnimationFrame(raf);keys.clear();path=[];active=false;quest=false;moving=false}
  };
}

function halo(ctx,x,y,r,alpha){
  const glow=ctx.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,'rgba(255,228,135,'+alpha+')');
  glow.addColorStop(1,'rgba(255,155,44,0)');
  ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);
}

function nightScene(ctx,time,stage){
  ctx.save();
  ctx.fillStyle='#10154259';ctx.fillRect(0,0,1536,1024);
  const lights=[[740,675],[665,629],[625,580],[616,520],[646,463],[694,405],[741,368],[788,334],[802,277]];
  if(stage===5){
    ctx.save();ctx.translate(1159,448);ctx.rotate(-.55);
    ctx.shadowBlur=8;ctx.shadowColor='#ffbd48';ctx.strokeStyle='#ffdf89';ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(-14,0,8,0,2*Math.PI);ctx.moveTo(-6,0);ctx.lineTo(21,0);
    ctx.moveTo(18,0);ctx.lineTo(18,9);ctx.moveTo(10,0);ctx.lineTo(10,6);ctx.stroke();ctx.restore();
  }
  if(stage>=7){
    for(const [i,[a,b]] of lights.entries()){
      halo(ctx,a,b,70,.48+.09*Math.sin(time*.003+i));
      if(!i)continue;
      ctx.save();ctx.translate(a,b);ctx.scale(1,.52);ctx.beginPath();
      for(let j=0;j<16;j++){
        const radius=j%2?6:12;
        ctx.lineTo(radius*Math.cos(j*Math.PI/8),radius*Math.sin(j*Math.PI/8));
      }
      ctx.fillStyle='#fff1af';ctx.fill();ctx.restore();
      ctx.fillStyle='#ffde84';
      for(let k=0;k<3;k++){
        const drift=(time*.023+i*7+k*23)%70;
        ctx.fillRect(a+13*Math.sin(drift*.08+i),b-drift,2.4,2.4);
      }
    }
  }
  ctx.restore();
}

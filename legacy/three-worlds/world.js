'use strict';
const bounds = [[122,5,136,326],[470,6,211,320],[847,6,215,320],[1254,5,173,326],[123,349,141,325],[469,350,211,320],[842,350,222,320],[1259,351,169,323],[99,694,181,326],[501,684,152,336],[816,695,275,320],[1198,728,292,277]];
const targets = [[489,565],[1159,467],[365,529],[1412,856],[489,565],[1159,467],[740,780],[794,335]];
const approach = [[548,588],[1097,491],[374,582],[1360,815],[548,588],[1097,491],[804,736],[794,360]];
const spawn = [[813,652],[571,604],[1050,504],[420,620],[1360,815],[548,588],[1097,491],[804,736],[794,360]];
const props = [[489,565,8,107,16],[235,667,10,124,25],[1275,583,10,113,22],[740,780,9,145,15],[1159,467,11,55,28]];
const shore = [[70,660],[185,594],[277,564],[341,551],[460,512],[542,479],[619,452],[647,402],[731,343],[735,315],[839,268],[853,335],[869,393],[953,421],[1022,407],[1115,440],[1243,470],[1330,483],[1390,512],[1331,552],[1361,622],[1291,647],[1256,669],[1212,687],[1293,706],[1434,790],[1461,821],[1518,879],[1518,987],[1386,989],[1333,886],[1297,825],[1192,754],[1085,727],[1051,737],[988,743],[855,784],[764,802],[620,807],[437,790],[309,765],[186,723]];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function safe([x,y],stage) {
  if(stage>=8)return walkTile([x,y],stage);  let inside=false;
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
  if(s===3&&p[0]>=1340&&p[1]>=832)return true;
  return s<targets.length && Math.hypot(p[0]-targets[s][0],1.4*(p[1]-targets[s][1]))<108;
}
function paintDistrict(ctx,map,time,stage,path){
    if(stage>=8)return paintRegion(ctx,time,stage,path);ctx.drawImage(map,0,0);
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
const iso=(i,j)=>[768+64*(i-j),550+32*(i+j-10)];
const regions=[
  {tiles:[[2,6],[7,2],[3,2],[9,5]],blocks:[[3,4],[4,4],[6,6],[6,7],[7,7]],start:[6,8]},
  {tiles:[[7,6],[2,4],[6,2],[4,9]],blocks:[[4,3],[4,4],[4,6],[4,7],[4,8],[7,3],[8,3]],start:[2,8]}
];
for(const region of regions){
  const from=iso(...region.start);
  spawn.splice(spawn.length-1,1,from);
  for(const [i,j] of region.tiles){
    targets.push(iso(i,j));
    const stop=iso(i,j+1);
    approach.push(stop);
    spawn.push(stop);
  }
}
function terrain(s){return s<8?null:regions[s<12?0:1]}
function walkTile([x,y],s){
  const r=terrain(s),u=(x-768)/128,v=(y-550)/64;
  const i=5+v+u,j=5+v-u;
  if(Math.min(i,j)<.68||Math.max(i,j)>10.28)return false;
  return !r.blocks.some(([a,b])=>Math.abs(i-a)<.61&&Math.abs(j-b)<.61)
    &&r.tiles.every(([a,b],n)=>n===1&&s>=(r===regions[0]?10:14)||distance([x,y],iso(a,b))>32);
}
const backdrops=new Map();
function landscape(s){
  const oasis=s>=12,restored=s>=(oasis?15:11),r=terrain(s);
  const key=[oasis,restored,s===(oasis?12:8)||s===(oasis?13:9)].join();
  if(backdrops.has(key))return backdrops.get(key);
  const sheet=document.createElement('canvas');sheet.width=1536;sheet.height=1024;
  const c=sheet.getContext('2d');
  const poly=(fill,...pts)=>{
    c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=fill;c.fill();
  };
  function oval(color,x,y,w,h){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function slab(x,y,w,h,top,left,right){
    const d=w/2;
    poly(left,[x-w,y],[x,y+d],[x,y+d-h],[x-w,y-h]);
    poly(right,[x+w,y],[x,y+d],[x,y+d-h],[x+w,y-h]);
    poly(top,[x-w,y-h],[x,y-d-h],[x+w,y-h],[x,y+d-h]);
  }
  function tree(x,y,live){
    oval('#37213746',x,y,40,14);
    slab(x,y,7,49,'#efa963','#a95739','#633a36');
    for(let k=0;k<9;k++){
      const a=k*Math.PI*2/9,u=Math.cos(a),v=Math.sin(a);
      poly(live?['#13736a','#55a94c','#acd453'][k%3]:['#af6741','#cd9149','#e8b455'][k%3],
       [x,y-45],[x+32*u-12*v,y-80+18*v],[x+56*u,y-48+26*v],[x+28*u+11*v,y-66+18*v]);
    }
    if(live)for(let k=0;k<3;k++)oval('#ffb744',x+8*k-9,y-47+k%2*6,5,7);
  }
  function tower(x,y,h,w){
    slab(x,y,w,h,'#ffdda2',oasis?'#e9995f':'#ca8780',oasis?'#a45245':'#704b72');
    for(const side of [-1,1]){
      c.save();c.translate(x,y+w/2);c.transform(side,-.5,0,1,0,0);
      for(let k=1;k<4;k++){
        const a=k*w/4;
        c.fillStyle='#4b3559';c.fillRect(a-6,-h+28,12,23);
        oval('#4b3559',a,-h+28,6,9);c.fillStyle='#ffd784';c.fillRect(a-3,-h+30,6,17);
      }
      c.restore();
    }
    slab(x,y-h,w+4,9,'#ffe1a1','#d98e58','#994961');
    if(!oasis){
      oval('#103f64',x,y-h-9,w*.66,w*.3);
      c.fillStyle='#137983';c.beginPath();c.arc(x,y-h-10,w*.66,Math.PI,Math.PI*2);c.fill();
      oval('#4ab7aa',x-w*.22,y-h-w*.48,w*.18,w*.21);
      c.fillStyle='#fbd487';c.fillRect(x-2,y-h-w*.94,4,w*.35);
      oval('#f9d185',x,y-h-w*.98,5,5);
    }
  }
  const g=c.createLinearGradient(0,0,0,1024);
  (oasis?['#fdad72','#429f9c','#104a65']:['#241f56','#8d597e','#13345d']).forEach((color,i)=>g.addColorStop(i/2,color));
  c.fillStyle=g;c.fillRect(0,0,1536,1024);
  for(let k=0;k<320;k++){
    const x=k*937%1536,y=k*307%1024;
    oval('#fff4c654',x,y,y>420?12:1.6,1.3);
  }
  for(let k=0;k<25;k++)tower(k*68,210+Math.sin(k*2)*32,58+k*57%95,44);
  slab(768,614,705,64,'#fab776','#915064','#492e51');
  for(let d=0;d<=20;d++)for(let i=0;i<=10;i++){
    const j=d-i;if(j<0||j>10)continue;
    const [x,y]=iso(i,j),block=r.blocks.some(([a,b])=>a===i&&b===j);
    const canal=oasis&&i===4;
    const garden=oasis&&i>=6&&j>=4&&j!==7;
    const tiles=garden&&restored?['#aace6c','#8fbd61']:oasis?['#f2c176','#f8cd87']:['#d69e88','#efbb93'];
    slab(x,y,63,0,canal?(restored?'#28bbb6':'#995a44'):tiles[(i+j)%2],'','');
    if(canal&&[5,9,10].includes(j))for(let k=-2;k<=2;k++)slab(x+k*18,y+k*9,28,5,'#bb7749','#965643','#643e40');
    if(!i||!j){
      if((i+j)%3===0)tower(x,y,90+(i+j)%4*17,60);
      else if(oasis)tree(x,y,true);
      else tower(x,y,62,47);
    }else if(block&&!canal){
      if(oasis)tree(x,y,restored);
      else {slab(x,y,46,15,'#f3cb94','#995b58','#693c53');slab(x,y-16,39,1,'#248e9a','#fff','#fff');oval('#ffe39e',x,y-18,10,6)}
    }else if(garden&&restored){
      for(let k=0;k<8;k++)oval(k%2?'#fff197':'#f87a5b',x+26*Math.cos(k),y+13*Math.sin(k),4,3);
    }
  }
  const [,item,desk,gate]=r.tiles.map(t=>iso(...t));
  const [x,y]=desk;
  slab(x,y,45,30,'#ffdc93','#af6048','#69334b');
  if(oasis){
    oval('#633849',x,y-30,30,14);oval(restored?'#47ded2':'#231f40',x,y-30,24,10);
  }else{
    slab(x,y-32,31,6,restored?'#fff6c9':'#873d49','#df9d5e','#673452');
    if(restored)halo(c,x,y-52,110,.85);
  }
  if(s<(oasis?14:10)){
    const [a,b]=item;
    slab(a,b,30,19,'#ffdfad','#b05b3f','#693441');
    slab(a,b-20,25,10,oasis?'#31a797':'#a7404b','#fcd276','#69415d');
    halo(c,a,b-44,70,.6);
  }
  for(const sign of [-1,1])slab(gate[0]+sign*31,gate[1],12,84,'#ffea94','#c87a45','#643652');
  oval('#ffdc83',gate[0],gate[1]-86,46,11);
  halo(c,gate[0],gate[1]-48,77,.62);
  backdrops.set(key,sheet);return sheet;
}
function paintRegion(ctx,time,s,path){
  ctx.drawImage(landscape(s),0,0);
  const [x,y]=targets[s]||targets[15];
  halo(ctx,x,y-38,63+7*Math.sin(time*.004),.44);
  if(path.length){
    ctx.beginPath();ctx.ellipse(...path.at(-1),18,9,0,0,7);ctx.strokeStyle='#fff3ad';ctx.lineWidth=3;ctx.stroke();
  }
}


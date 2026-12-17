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
  const progress=progressAt(stage);
  if(y<gateY)return progress>=8&&upperSafe(x,y+rise,progress);
  if(progress>=8&&x>=739&&x<=802&&y<=380)return true;
  let inside=false;
  for(let i=0;i<shore.length;i++){
    const p=shore[i],q=shore[i+1<shore.length?i+1:0],a=p[0],b=p[1],d=q[1],u=q[0]-a,v=d-b;
    if((b>y)!==(d>y) && x<a+u*(y-b)/v) inside=!inside;
    const t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v),0,1);
    if((x-a-t*u)**2+(y-b-t*v)**2<144) return false;
  }
  return inside && props.every(([a,b,n,h,r],i)=>!propVisible(i,stage)||(x-a)**2+(y-b)**2>(r+12)**2);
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
function route(a,b,s,grid=16){
  if(clearPath(a,b,s))return [b];
  const queue=[a], seen=new Map([[a.join(),null]]);
  let best=a, gap=distance(a,b);
  for(const p of queue){
    const d=distance(p,b);
    if(d<gap){best=p;gap=d}
    if(gap<10)break;
    for(const [u,v] of [[grid,0],[-grid,0],[0,grid],[0,-grid]]){
      const q=[p[0]+u,p[1]+v],key=q.join();
      if(!seen.has(key)&&safe(q,s)&&safe([p[0]+u/2,p[1]+v/2],s)){
        seen.set(key,p); queue.push(q);
      }
    }
  }
  // A wide grid can step past a narrow gap, so look again more closely before giving up.
  if(gap>=10&&grid>8&&safe(b,s))return route(a,b,s,8);
  const path=[];
  for(let q=best;q!==a;q=seen.get(q.join()))path.unshift(q);
  if(clearPath(best,b,s))path.push(b);
  const out=[];
  // Straighten the walk: keep going while the way ahead is clear, then turn.
  for(let from=a,i=0;i<path.length;i++){
    if(i+1<path.length&&clearPath(from,path[i+1],s))continue;
    out.push(from=path[i]);
  }
  return out;
}
function near(p,s){
  if(s===endStage)return false;
  if(s===3&&p[0]>=1340&&p[1]>=832)return true;
  return s<targets.length && Math.hypot(p[0]-targets[s][0],1.4*(p[1]-targets[s][1]))<108;
}
function paintDistrict(ctx,map,time,stage,path,upper=false){
    if(upper){
      ctx.drawImage(upperMap,0,-rise,1536,1024);
      paintTown(ctx,time,progressAt(stage));
      if(path.length){ctx.beginPath();ctx.ellipse(...path.at(-1),18+3*Math.sin(time*.008),9+1.5*Math.sin(time*.008),0,0,7);ctx.strokeStyle='#ffeda3';ctx.lineWidth=3;ctx.stroke()}
      return;
    }
    stage=progressAt(stage);ctx.drawImage(map,0,0);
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
    if(stage>=4&&stage<=7)nightScene(ctx,time,stage);
    if(typeof paintStory==='function')paintStory(ctx,time);
    if(path.length){
      ctx.beginPath();ctx.ellipse(...path.at(-1),18+3*Math.sin(time*.008),9+1.5*Math.sin(time*.008),0,0,7);ctx.strokeStyle='#ffe8a7';ctx.lineWidth=2.4;ctx.stroke();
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

// Extra jobs use existing paving, collision boundaries and the same atlas.
const stops={
 neighbour:[[489,565],[548,588]], stall:[[1159,467],[1097,491]],
 home:[[365,529],[374,582]],garden:[[235,667],[308,680]],
 fountain:[[762,559],[814,591]],arch:[[794,335],[794,360]],
 quay:[[740,780],[804,736]],tree:[[1275,583],[1210,579]]
};
const errands=[
 ['neighbour','stall','fountain','home'],
 ['neighbour','tree','garden','neighbour'],
 ['neighbour','tree','stall','neighbour'],
 ['neighbour','arch','fountain','quay']
];
const sideStops=['stall','stall','home','arch','tree','garden','home','arch','stall','tree','quay','fountain','neighbour'];
function addStop(place){
  const [target,stop]=stops[place];
  targets.push(target);approach.push(stop);spawn.push(stop);
}
errands.flat().forEach(addStop);
const endStage=targets.length;
targets.push([-999,-999]);approach.push(spawn[endStage]);
sideStops.forEach(addStop);
let currentProgress=0;
const progressAt=s=>s>endStage?currentProgress:s;
props.push([176,662,10,88,15],[285,633,10,82,15],[1078,456,11,42,14],[418,549,11,39,12]);
function propVisible(i,s){
  if(i>=castStart)return progressAt(s)>=8;
  const a=progressAt(s);
  return i===4?a<2:i===5||i===6?a>=15:i===7?a>=19:i===8?a>=11:true;
}

// The arch joins two camera rooms. Pathfinding and foot collisions share world coordinates.
const rise=730,gateY=1024-rise;
const storyCast=props.length;
// Sprite numbers: 0-11 atlas, 12-17 residents, 18-19 storyfolk. Keep this order.
bounds.push([171,22,197,477],[648,26,257,471],[1151,5,280,494],[164,529,285,492],[662,529,207,491],[1155,535,243,485]);
bounds.push([110,168,370,1086],[684,0,510,1254]);
props.push([611,692,18,91,15],[995,497,19,119,18]);
const castStart=props.length;
const neighbours=[
  [418,367,12,116,18],[1253,367,13,108,19],[808,278,14,89,14],
  [279,709,15,111,19],[661,374,16,113,18],[1250,844,17,111,18]
];
for(const [x,y,...rest] of neighbours)props.push([x,y-rise,...rest]);
const townStops=[
  [418,367,369,385],[1145,336,1112,370],[761,357,763,390],[286,324,303,377],
  [279,709,335,712],null,[398,702,356,728],[279,709,335,712],
  [1253,367,1195,377],[661,374,719,390],[1145,336,1112,370],[1253,367,1195,377],
  [1250,844,1195,855],[808,278,759,304],[765,684,721,711],[1250,844,1195,855]
];
townStops.forEach((v,i)=>{
  if(!v)return;
  const [x,y,u,w]=v;
  targets[i+8]=[x,y-rise];approach[i+8]=[u,w-rise];spawn[i+9]=[u,w-rise];
});
const districtSites=[
 [799,596,0],[768,345-rise,8],[1180,355-rise,8],[340,693-rise,12],[1270,771,0],[314,358-rise,8],[1190,851-rise,20]
];
// The upper town's paving, traced from the painting. A player can walk wherever it looks open.
const terraces=[
 // Three plazas, the lane under the far arch, and the middle and right bridges.
 [0,[[722,212],[832,212],[846,244],[872,284],[910,322],[1042,322],[1086,296],[1176,308],[1296,326],[1352,342],[1392,360],[1366,394],[1312,424],[1238,430],[1232,540],[1156,540],[1152,430],[1100,426],[1046,404],[1002,384],[930,384],[884,408],[822,430],[814,560],[836,568],[892,612],[918,668],[922,766],[802,772],[802,1030],[739,1030],[739,772],[612,766],[614,668],[646,612],[700,566],[722,556],[718,430],[646,408],[604,384],[482,384],[446,414],[386,426],[288,426],[232,412],[188,390],[176,354],[204,328],[256,318],[348,308],[420,292],[474,300],[514,324],[612,324],[664,288],[704,256]]],
 // The left bridge and the garden.
 [12,[[312,400],[376,400],[380,562],[398,606],[424,644],[458,668],[452,708],[430,744],[392,772],[364,788],[324,788],[292,766],[236,734],[212,704],[220,676],[256,642],[286,600],[298,556]]],
 // The walkway over the flowers, and the courtyard of the centre.
 [20,[[804,732],[901,732],[901,788],[885,808],[1076,808],[1080,794],[1166,812],[1192,830],[1344,832],[1384,850],[1360,876],[1290,888],[1130,886],[1080,866],[857,866],[857,845],[840,845],[840,788],[804,788]]]
];
function within(x,y,shape){
  let inside=false;
  for(let i=0,j=shape.length-1;i<shape.length;j=i++){
    const p=shape[i],q=shape[j];
    if((p[1]>y)!==(q[1]>y)&&x<p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]))inside=!inside;
  }
  return inside;
}
function upperSafe(x,y,progress){
  return terraces.some(([from,shape])=>progress>=from&&within(x,y,shape))&&neighbours.every(([a,b,n,h,r])=>(a-x)**2+(b-y)**2>(r+12)**2);
}
function paintTown(ctx,time,progress){
  ctx.save();ctx.translate(0,-rise);
  // Timber walkway over the flower bank to the centre.
  if(progress>=20){
    ctx.fillStyle='#442641';ctx.fillRect(850,791,259,86);
    for(let x=854;x<1108;x+=15){
      ctx.fillStyle=x%2?'#b76942':'#d18552';ctx.fillRect(x,795,14,75);
      ctx.fillStyle='#f8b866';ctx.fillRect(x,799,2,68);
    }
    for(const y of [792,869]){
      ctx.fillStyle='#74373a';ctx.fillRect(845,y,269,6);
      for(const x of [854,972,1092]){
        ctx.fillStyle='#873f36';ctx.fillRect(x,y-18,13,23);
        ctx.fillStyle='#ffdf82';ctx.fillRect(x-1,y-20,15,6);halo(ctx,x,y-18,33,.4);
      }
    }
  }
  for(const [x,y,needed] of [[340,438,12],[864,790,20]]){
    if(progress>=needed)continue;
    ctx.fillStyle='#56273a';ctx.fillRect(x-45,y-8,90,13);
    ctx.strokeStyle='#ffbc66';ctx.lineWidth=3;ctx.strokeRect(x-45,y-8,90,13);
    ctx.fillStyle='#ffdda3';ctx.fillRect(x-10,y-19,20,22);
    ctx.beginPath();ctx.arc(x,y-20,7,Math.PI,2*Math.PI);ctx.stroke();
  }
  if(progress>=15){
    for(let j=0;j<10;j++){
      const x=398+j%5*10,y=717+Math.floor(j/5)*10;
      ctx.fillStyle='#205945';ctx.fillRect(x,y-11,3,12);
      ctx.fillStyle=j%2?'#ffe078':'#d52e57';ctx.beginPath();ctx.arc(x,y-11,5,0,7);ctx.fill();
    }
  }
  for(const x of [340,768,1183])halo(ctx,x,353,60+6*Math.sin(time*.003),.22);
  ctx.restore();
}

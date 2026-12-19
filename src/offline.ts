
function positionMarker(stage:number,p:Point,w:number,h:number,x:number,y:number,zoom:number){
        const marker=document.getElementById('marker');
        if(marker&&stage<targets.length){
          const [a,b]=targets[stage];
          marker.style.left=clamp((a-x)*zoom,34,w-34)+'px';
          marker.style.top=clamp((b-(typeof bookStage!=='undefined'&&stage===bookStage?146:[144,99,68,58,144,86,178,72][stage]??[140,69,78,118][stage%4])-y)*zoom,Math.min(145,h*.34),h-(h<560?94:141))+'px';
          marker.classList.toggle('near',near(p,stage));
        }
}

function offlineWorld(canvas:HTMLCanvasElement,map:HTMLImageElement,sprites:HTMLImageElement,arrive:()=>void){
  const motion=createMotion(arrive);
  const ctx=canvas.getContext('2d')!;
  const feel=createFeel();
  let x=0,y=0,zoom=1,last=0;
  function actor([a,b,n,height,net]:any[],time:number){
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

  let raf:any=0,rafTimer=false;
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
  function frame(time:number){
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
    start(s:number,n:number,reset:boolean,visit=false){if(reset)feel.snap();motion.start(s,n,reset,visit);resume()}};
}

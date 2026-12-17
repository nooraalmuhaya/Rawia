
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
  function actor([a,b,n,height]:number[],time:number){
    const {flip,moving,cycle,vx}=motion.state;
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
  }

  function frame(time:number){
    requestAnimationFrame(frame);
    const delta=time-last;last=time;
    if(canvas.hidden||feel.resting(innerWidth,innerHeight,motion.state.stage))return;
    motion.tick(delta);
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
    cast.concat([[...p,n,116]]).sort((a,b)=>a[1]-b[1]).forEach(q=>actor(q,time));
    feel.air(ctx,time,stage,upper,p);
    positionMarker(stage,p,w,h,x,y,zoom);
  }
  window.addEventListener('blur',()=>motion.keys.clear());
  canvas.addEventListener('pointerdown',e=>{
    const q=[x+e.clientX/zoom,y+e.clientY/zoom];
    if(motion.state.active)feel.ripple(q);
    motion.tap(q);
  });
  requestAnimationFrame(frame);
  return {...motion,get state(){return motion.state},celebrate(){feel.celebrate()},
    start(s:number,n:number,reset:boolean,visit=false){if(reset)feel.snap();motion.start(s,n,reset,visit)}};
}

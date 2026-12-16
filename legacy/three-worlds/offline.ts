
function positionMarker(stage:number,p:Point,w:number,h:number,x:number,y:number,zoom:number){
        const marker=document.getElementById('marker');
        if(marker&&stage<targets.length){
          const [a,b]=targets[stage];
          marker.style.left=clamp((a-x)*zoom,34,w-34)+'px';
          marker.style.top=clamp((b-([144,99,68,58,144,86,178,72][stage]??[140,69,78,118][stage%4])-y)*zoom,Math.min(145,h*.34),h-(h<560?94:141))+'px';
          marker.classList.toggle('near',near(p,stage));
        }
}

function offlineWorld(canvas:HTMLCanvasElement,map:HTMLImageElement,sprites:HTMLImageElement,arrive:()=>void){
  const motion=createMotion(arrive);
  const ctx=canvas.getContext('2d')!;
  let x=0,y=0,zoom=1,last=0,dirty=true;
  function actor([a,b,n,height]:number[],time:number){
    const {flip,moving,cycle}=motion.state;
    const player=n<8,box=bounds[n],width=height*box[2]/box[3];
    ctx.save();ctx.translate(a,b);
    ctx.fillStyle='#24132e61';ctx.beginPath();ctx.ellipse(0,0,width*.39,7,0,0,7);ctx.fill();
    if(player){
      ctx.scale(flip?-1:1,1);
      ctx.translate(0,moving?-Math.abs(Math.sin(cycle*Math.PI/2))*4:-Math.sin(time/410)*1.1);
      if(moving)ctx.rotate(Math.sin(cycle*Math.PI/2)*.039);
    }
    ctx.drawImage(sprites,box[0],box[1],box[2],box[3],-width/2,-height,width,height);
    ctx.restore();
  }

  function frame(time:number){
    requestAnimationFrame(frame);
    const delta=time-last;last=time;
    if(canvas.hidden||(!dirty&&!motion.state.active))return;
    dirty=false;
    motion.tick(delta);
    const {p,path,stage,hero,moving,away,cycle}=motion.state;
    const w=innerWidth,h=innerHeight;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    zoom=Math.max(w/1536,h/1024,Math.min(w/1040,h/605));
    x=clamp(p[0]-w/zoom/2,0,1536-w/zoom);
    y=clamp(p[1]-h/zoom*.58,0,1024-h/zoom);
    ctx.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);
    paintDistrict(ctx,map,time,stage,path);
    const n=hero*4+(away?3:moving?[1,0,2,0][Math.floor(cycle)%4]:0);
    const cast=stage>=8?[[...targets[stage>=12?12:8],8,107]]:props.filter(q=>stage<2||q[2]!==11);
    cast.concat([[...p,n,116]]).sort((a,b)=>a[1]-b[1]).forEach(q=>actor(q,time));
    positionMarker(stage,p,w,h,x,y,zoom);
  }
  window.addEventListener('resize',()=>{dirty=true});
  window.addEventListener('blur',()=>motion.keys.clear());
  canvas.addEventListener('pointerdown',e=>motion.tap([x+e.clientX/zoom,y+e.clientY/zoom]));
  requestAnimationFrame(frame);
  return {...motion,still(s:number){motion.still(s);dirty=true}};
}

type Point = number[];
function createMotion(arrive: () => void){
  const keys = new Set<string>();
  let p:Point=spawn[0],path:Point[]=[],quest=false,stage=0,hero=0,active=false;
  let touring=false,moving=false,flip=true,away=false,cycle=0;
  // Velocity is kept in paving units: screen y is foreshortened by 0.55.
  let vx=0,vy=0,steps=0,slide=1,heading='';
  let afterWalk:(()=>void)|null=null;
  // Turn towards whoever is waiting before the conversation opens.
  function greet(){
    const side=targets[stage][0]-p[0];
    if(Math.abs(side)>8)flip=side<0;
    away=false;arrive();
  }
  function walkTo(q:Point,finish:(()=>void)|null=null){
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
  function move(dt:number){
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
        const turned=(side:number)=>[.7,1.2].map(r=>{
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
    tick(ms:number){
      if(active){move(Math.min(.035,ms/1000));if(typeof trackJourney==='function')trackJourney(p)}
    },
    tap(q:Point){
      if(!active)return;
      if(!touring&&typeof storyTap==='function'&&storyTap(q,walkTo))return;
      if(!touring&&stage!==endStage&&stage<targets.length && distance(q,[targets[stage][0],targets[stage][1]-33])<86){travel();return}
      if(typeof meetResident==='function'&&meetResident(q,p,walkTo))return;
      walkTo(q);
    },
    still(s:number){stage=s},
    face(x:number){if(Math.abs(x-p[0])>8)flip=x<p[0];away=false},
    start(s:number,n:number,reset:boolean,visit=false){
      touring=visit;vx=vy=0;
      stage=s;hero=n;
      if(reset){p=typeof restoreFeet==="function"?restoreFeet(s):spawn[s];flip=true;away=false;cycle=0}
      active=true;
    },
    stop(){afterWalk=null;keys.clear();path=[];active=false;quest=false;moving=false;vx=vy=0}
  };
}

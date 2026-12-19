async function loadEngine(){
  if(typeof Phaser !== 'undefined')return;
  for(const src of ['https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js',
                    'https://unpkg.com/phaser@3.90.0/dist/phaser.min.js']){
    await new Promise<void>(resolve=>{
      const script=document.createElement('script');
      script.src=src;
      script.onload=script.onerror=()=>resolve();
      document.head.append(script);
    });
    if(typeof Phaser !== 'undefined')return;
  }
  throw Error('Phaser could not load');
}

async function makeWorld(canvas:HTMLCanvasElement,map:HTMLImageElement,atlas:HTMLImageElement,arrive:()=>void){
  try{
    await Promise.race([loadEngine(),new Promise((_,fail)=>setTimeout(()=>fail(Error('Engine timeout')),8500))]);
  }catch(error){
    console.warn(error);
    canvas.dataset.renderer='offline';
    return offlineWorld(canvas,map,atlas,arrive);
  }
  canvas.dataset.renderer='phaser';
  return new Promise<ReturnType<typeof createMotion>>((resolve,reject)=>{
    class District extends Phaser.Scene {
      motion=createMotion(()=>this.events.emit('arrived'));
      ground!:Phaser.Textures.CanvasTexture;
      floor!:Phaser.GameObjects.Image;
      actor!:Phaser.GameObjects.Sprite;
      shadow!:Phaser.GameObjects.Ellipse;
      objects:{sprite:Phaser.GameObjects.Image,shadow:Phaser.GameObjects.Ellipse,n:number}[]=[];
      feel=createFeel();
      guest!:Phaser.GameObjects.Image;
      guestShadow!:Phaser.GameObjects.Ellipse;
      netGhosts=new Map<string,{sprite:Phaser.GameObjects.Image,shadow:Phaser.GameObjects.Ellipse,label:Phaser.GameObjects.Text}>();
      view:ReturnType<ReturnType<typeof createFeel>['follow']>|null=null;
      create(){
        try{
          this.events.on('arrived',arrive);
          const sheet=this.textures.addImage('cast',atlas)!;
          const people=this.textures.addImage('people',residents)!;
          const books=this.textures.addImage('books',typeof storyfolk!=='undefined'?storyfolk:residents)!;
          bounds.forEach(([x,y,w,h],i)=>(i>=18?books:i>=12?people:sheet).add(String(i),0,x,y,w,h));
          this.ground=this.textures.createCanvas('district',1536,1024)!;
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
          this.input.on('pointerdown',(pointer:Phaser.Input.Pointer)=>{
            const q=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
            if(this.motion.state.active)this.feel.ripple([q.x,q.y]);
            this.motion.tap([q.x,q.y]);
          });
          this.game.events.on('blur',()=>this.motion.keys.clear());
          const m=this.motion;
          // Scene RENDER fires after the characters, which lets lantern light fall on them.
          this.events.on('render',(renderer:Phaser.Renderer.Canvas.CanvasRenderer)=>{
            if(canvas.hidden||!this.view)return;
            const {x,y,zoom,upper}=this.view,ctx=renderer.gameContext;
            ctx.save();ctx.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);
            this.feel.air(ctx,this.time.now,m.state.stage,upper,m.state.p);ctx.restore();
          });
          resolve({...m,get state(){return m.state},celebrate:()=>this.feel.celebrate(),
            start:(s:number,n:number,reset:boolean,visit=false)=>{
              this.scale.updateBounds();
              if(reset)this.feel.snap();
              m.start(s,n,reset,visit);
            }});
        }catch(error){reject(error)}
      }

      update(time:number,delta:number){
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
        const ghosts=typeof worldNetGhosts==='function'?worldNetGhosts():[],alive=new Set<string>();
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

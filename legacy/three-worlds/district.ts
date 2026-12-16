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
      actor!:Phaser.GameObjects.Sprite;
      shadow!:Phaser.GameObjects.Ellipse;
      objects:{sprite:Phaser.GameObjects.Image,shadow:Phaser.GameObjects.Ellipse,n:number}[]=[];
      dirty=true;
      create(){
        try{
          this.events.on('arrived',arrive);
          const sheet=this.textures.addImage('cast',atlas)!;
          bounds.forEach(([x,y,w,h],i)=>sheet.add(String(i),0,x,y,w,h));
          this.ground=this.textures.createCanvas('district',1536,1024)!;
          this.add.image(0,0,'district').setOrigin(0);
          for(const [x,y,n,h] of props){
            const width=h*bounds[n][2]/bounds[n][3];
            const shadow=this.add.ellipse(x,y,width*.78,14,0x24132e,.38).setDepth(y-.1);
            const sprite=this.add.image(x,y,'cast',String(n)).setOrigin(.5,1).setDisplaySize(width,h).setDepth(y);
            this.objects.push({shadow,sprite,n});
          }
          this.shadow=this.add.ellipse(0,0,38,14,0x24132e,.38);
          this.actor=this.add.sprite(0,0,'cast','0').setOrigin(.5,1);
          for(const hero of [0,1]){
            for(const speed of [8,12]){
              this.anims.create({key:hero+'-'+speed,frameRate:speed,repeat:-1,
                frames:[1,0,2,0].map(i=>({key:'cast',frame:String(hero*4+i)}))});
            }
          }
          this.input.on('pointerdown',(pointer:Phaser.Input.Pointer)=>{
            const q=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
            this.motion.tap([q.x,q.y]);
          });
          this.game.events.on('blur',()=>this.motion.keys.clear());
          this.scale.on('resize',()=>{this.dirty=true});
          const m=this.motion;
          resolve({...m,still:(s:number)=>{m.still(s);this.dirty=true},
            start:(s:number,n:number,reset:boolean,visit=false)=>{
              this.scale.updateBounds();
              m.start(s,n,reset,visit);
            }});
        }catch(error){reject(error)}
      }

      update(time:number,delta:number){
        if(canvas.hidden || (!this.motion.state.active && !this.dirty))return;
        this.dirty=false;
        this.motion.tick(delta);
        const {p,path,stage,hero,moving,flip,away,cycle}=this.motion.state;
        const [px,py]=p;
        const {width:w,height:h}=this.scale;
        const zoom=Math.max(w/1536,h/1024,Math.min(w/1040,h/605));
        const x=clamp(px-w/zoom/2,0,Math.max(0,1536-w/zoom));
        const y=clamp(py-h/zoom*.58,0,Math.max(0,1024-h/zoom));
        this.cameras.main.setZoom(zoom).centerOn(x+w/zoom/2,y+h/zoom/2);
        const ctx=this.ground.context;
        paintDistrict(ctx,map,time,stage,path);
        if(stage===7)halo(ctx,740,666,95,.55);
        for(const [index,{sprite,shadow,n}] of this.objects.entries()){
          const visible=stage>=8?n===8:n!==11||stage<2;
          const [a,b]=stage>=8?targets[stage>=12?12:8]:props[index];
          sprite.setVisible(visible).setPosition(a,b).setDepth(b);
          shadow.setVisible(visible).setPosition(a,b).setDepth(b-.1);
        }
        const run=path.length || this.motion.keys.has('run');
        if(moving&&!away)this.actor.play(hero+'-'+(run?12:8),true);
        else this.actor.stop().setFrame(String(hero*4+(away?3:0)));
        const stride=Math.sin(cycle*Math.PI/2);
        const bob=moving?Math.abs(stride)*4:Math.sin(time/410)*1.1;
        this.actor.setPosition(px,py-bob).setDepth(py).setFlipX(flip)
          .setRotation(moving?stride*.039:0).setScale(116/this.actor.frame.height);
        this.shadow.setPosition(px,py).setDepth(py-.1);
        positionMarker(stage,p,w,h,x,y,zoom);
      }
    }
    new Phaser.Game({type:Phaser.CANVAS,canvas,parent:'game',banner:false,
      scale:{mode:Phaser.Scale.RESIZE,width:innerWidth,height:innerHeight},
      input:{keyboard:false},audio:{noAudio:true},scene:District});
  });
}

'use strict';
(()=>{
 const scene=document.querySelector('.intro-sticky'),hero=document.querySelector('#intro'),opening=document.querySelector('.intro-journey'),canvas=scene?.querySelector('.hero-people'),button=scene?.querySelector('.hero-life-toggle');
 if(!canvas||!button||!window.PortfolioCrowd)return;
 const heroContext=canvas.getContext('2d');if(!heroContext){button.hidden=true;return;}
 const work=document.querySelector('#work'),workCanvas=document.createElement('canvas');
 workCanvas.className='hero-people hero-people-work';workCanvas.setAttribute('aria-hidden','true');workCanvas.hidden=true;work.append(workCanvas);
 const workContext=workCanvas.getContext('2d');let ctx=heroContext;
 hero.append(canvas);
 let heroVisible=true,workVisible=false,heroMasks=[],workMasks=[];
 const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)'),{CrowdWorld}=PortfolioCrowd;
 let world=null,width=0,height=0,ratio=1,frame=0,last=0,visible=true,paused=false,fontsReady=false,reportAt=0,pointer=null,shadow,worldSpan=0;
 const mobile=matchMedia('(max-width: 700px), (max-width: 900px) and (pointer: coarse)');
 const motionOff=()=>paused||reduced.matches||root.dataset.reducedMotion==='true'||root.dataset.input==='keyboard';
 const inScene=()=>root.dataset.heroMotionActive!=='false';
 const progress=()=>Math.max(0,Math.min(1,Number(root.dataset.heroSceneProgress||0)));
 const horizontal=()=>opening.classList.contains('is-horizontal');
 // The two surfaces live behind their own panel's DOM content. The walking world
 // remains continuous across the panel boundary; only the viewport moves.
 function placeCanvas(){
  const parent=horizontal()?scene:hero;
  if(button.parentElement!==parent)parent.append(button);
  workCanvas.hidden=!horizontal();
 }
 function camera(){
  if(!world)return;
  world.cameraX=opening.classList.contains('is-horizontal')?Math.max(0,Number(root.dataset.heroCameraX||0)):0;
  // People move independently; nearby walkers may glance towards the pointer.
  if(pointer&&!motionOff()&&progress()<.18)world.pointer={x:pointer.x+world.cameraX,y:pointer.y};else world.pointer=null;
 }
 function prepareSurface(surface,context,w,h){
  if(!context)return;
  surface.style.width=w+'px';surface.style.height=h+'px';
  const bw=Math.round(w*ratio),bh=Math.round(h*ratio);
  if(surface.width!==bw||surface.height!==bh){surface.width=bw;surface.height=bh;}
  context.setTransform(ratio,0,0,ratio,0,0);
 }
 function textMasks(panel,selector){
  const base=panel.getBoundingClientRect();
  return [...panel.querySelectorAll(selector)].map(el=>{
   const r=el.getBoundingClientRect();
   return {x:r.left-base.left-panel.clientLeft-3,y:r.top-base.top-panel.clientTop-3,w:r.width+6,h:r.height+6,role:!!el.closest('.hero-role'),cta:!!el.closest('.hero-cta')};
  }).filter(r=>r.w>6&&r.h>6);
 }
 function resize(){
  if(!fontsReady)return;
  placeCanvas();
  const span=horizontal()?2:1;
  const w=Math.max(1,hero.clientWidth),h=Math.max(1,hero.clientHeight),changed=!world||w!==width||h!==height||span!==worldSpan;
  width=w;height=h;worldSpan=span;ratio=Math.min(devicePixelRatio||1,mobile.matches?1.35:2);
  prepareSurface(canvas,heroContext,w,h);
  if(horizontal())prepareSurface(workCanvas,workContext,Math.max(1,work.clientWidth),Math.max(1,work.clientHeight));
  heroMasks=textMasks(hero,'.hero-kicker,.hero-description,.hero-proof strong,.hero-proof span,.hero-reel-note strong,.hero-reel-note p,.hero-editing,.hero-cta .quiet-arrow,.hero-footer span');
  workMasks=textMasks(work,'.board-head>p,.board-head h2');
  if(changed)world=new CrowdWorld(width,height,{span,obstacles:[]});
  camera();draw();sync();
 }
 function line(points,color,size){ctx.strokeStyle=color;ctx.lineWidth=size;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
 function foot(cycle,strength){
  const t=((cycle%1)+1)%1;
  if(t<.62)return {offset:(5-10*t/.62)*strength,lift:0};
  const u=(t-.62)/.38,s=u*u*(3-2*u);return {offset:(-5+10*s)*strength,lift:Math.sin(Math.PI*u)*2.5*strength};
 }
 function person(p,q){
  const sit=p.sitBlend||0,easeSit=sit*sit*(3-2*sit),strength=reduced.matches||root.dataset.reducedMotion==='true'?0:p.gait,dx=Math.cos(q.angle),dy=Math.sin(q.angle),breath=motionOff()?0:Math.sin(world.clock*1.7+p.id)*.18*easeSit,bob=(1-Math.cos(q.cycle*Math.PI*4))*.23*strength-15*easeSit+breath;
  const a=foot(q.cycle,strength),b=foot(q.cycle+.5,strength),shoulder=2.5+Math.abs(dy)*.9;
  ctx.save();ctx.translate(q.x,q.y);ctx.scale(p.scale,p.scale);
  ctx.fillStyle=shadow;ctx.beginPath();ctx.ellipse(-3,1,15,3.5,0,0,Math.PI*2);ctx.fill();
  const feet=[{hip:-1.7,x:-1.7+a.offset*dx,y:a.offset*dy-a.lift,step:a},{hip:1.7,x:1.7+b.offset*dx,y:b.offset*dy-b.lift,step:b}].sort((a,b)=>a.y-b.y);
  for(const f of feet){const side=f.hip<0?-1:1,blend=(a,b)=>a+(b-a)*easeSit,fx=blend(f.x,-side*3.5),fy=blend(f.y,1),kx=blend((f.hip+f.x)*.5+dx*.7,side*8),ky=blend((-16+f.y)*.5-f.step.lift*.2,-2.5);line([[f.hip,-16-bob],[kx,ky],[fx,fy]],p.pants,2.6);line([[fx,fy],[fx+blend(dx*2.1,side*2),fy+dy*.8*(1-easeSit)]],'#202721',1.8);}
  const farSwing=-a.offset*.37,phone=p.phoneBlend;
  const mix=(a,b,c)=>{const v=a+(b-a)*phone;return c===undefined?v:v+(c-v)*easeSit;};
  const phoneY=-24-bob,phoneX=3.7;
  const thumb=Math.sin(world.clock*9+p.id)*.35*phone;
  line([[-shoulder,-27-bob],[mix(-shoulder-1+farSwing*dx,-4,-5),-22-bob],[mix(-shoulder-.2+farSwing*dx,phoneX-1,-7),mix(-17+farSwing*dy,phoneY+1,-2)]],p.shirt,2.2);
  line([[mix(-shoulder-.2+farSwing*dx,phoneX-1,-7),mix(-17+farSwing*dy,phoneY+1,-2)],[mix(-shoulder+farSwing*dx,phoneX-.3,-8),mix(-15.7+farSwing*dy,phoneY+.7,-1)]],p.skin,1.5);
  const lean=dx*p.actualSpeed*.008+easeSit*(.8+(motionOff()?0:Math.sin(world.clock*.65+p.id)*.35));
  ctx.fillStyle=p.shirt;ctx.beginPath();ctx.moveTo(-shoulder+lean,-28-bob);ctx.quadraticCurveTo(lean,-30-bob,shoulder+lean,-28-bob);ctx.lineTo(3,-17-bob);ctx.quadraticCurveTo(0,-15.5-bob,-3,-17-bob);ctx.closePath();ctx.fill();
  line([[2+lean,-26-bob],[2.7,-19-bob]],'#18251b16',.8);
  const wave=phone<.1&&easeSit<.1&&!reduced.matches&&root.dataset.reducedMotion!=='true'&&p.waveUntil>world.clock,nearSwing=-b.offset*.37;
  if(wave){const t=world.clock*10+p.id;line([[shoulder,-27-bob],[shoulder+4,-30-bob],[shoulder+5+Math.sin(t)*1.2,-35-bob]],p.shirt,2.2);line([[shoulder+5+Math.sin(t)*1.2,-35-bob],[shoulder+5.4+Math.sin(t)*1.2,-36.3-bob]],p.skin,1.7);}
  else{line([[shoulder,-27-bob],[mix(shoulder+1+nearSwing*dx,6,5),-22-bob],[mix(shoulder+.2+nearSwing*dx,phoneX+1,7),mix(-17+nearSwing*dy,phoneY+1,-2)]],p.shirt,2.3);line([[mix(shoulder+.2+nearSwing*dx,phoneX+1,7),mix(-17+nearSwing*dy,phoneY+1,-2)],[mix(shoulder+nearSwing*dx,phoneX+.5,8),mix(-15.6+nearSwing*dy,phoneY+thumb,-1)]],p.skin,1.6);}
  if(phone>.02){ctx.save();ctx.globalAlpha=phone;ctx.translate(phoneX,phoneY-.8);ctx.rotate(.15);ctx.fillStyle='#242b2b';ctx.fillRect(-1.8,-2.6,3.6,5.2);ctx.fillStyle='#c1d8cf';ctx.fillRect(-1.2,-2,2.4,3.5);ctx.restore();line([[phoneX+1,phoneY+1],[phoneX+.4,phoneY+thumb]],p.skin,1.1*phone);}
  line([[lean,-31-bob],[lean,-28.5-bob]],p.skin,1.9);
  ctx.fillStyle=p.skin;ctx.beginPath();ctx.ellipse(lean+dx*.45+phone*.9,-33-bob+phone*.8,2.1,2.7,dx*.1,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#252a24';ctx.beginPath();ctx.ellipse(lean-dx*.25+phone*.7,-34.3-bob+phone*.5,2.2,dy<0?2.45:1.85,0,0,Math.PI*2);ctx.fill();
  if(p.hair===3){ctx.beginPath();ctx.ellipse(lean-dx*2,-33-bob,1.1,1.7,0,0,Math.PI*2);ctx.fill();}
  ctx.restore();
 }
 function paintPanel(surface,context,offset,visiblePeople,masks){
  if(!context)return;
  ctx=context;const w=surface.width/ratio,h=surface.height/ratio;
  ctx.clearRect(0,0,w,h);
  shadow=ctx.createRadialGradient(-3,1,0,-3,1,15);
  shadow.addColorStop(0,'#40372b22');shadow.addColorStop(1,'#40372b00');
  // Convert the shared camera-relative sample to panel-local coordinates.
  // No obstacles or all-or-nothing filtering: real DOM glyphs and opaque
  // elements cover just the pixels they occupy.
  for(const {p,q} of visiblePeople){
   const x=q.x+world.cameraX-offset;
   if(x>-32&&x<w+32)person(p,{...q,x});
  }
  // Smaller copy needs a clear reading surface. Clip the actual pixels
  // underneath each text block (never hide the entire walker by its centre).
  ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';
  for(const m of masks){
   ctx.globalAlpha=m.role?Number(hero.style.getPropertyValue('--role-visibility')||1):m.cta?Number(hero.style.getPropertyValue('--cta-visibility')||1):1;
   ctx.fillRect(m.x,m.y,m.w,m.h);
  }
  ctx.restore();
 }
 function draw(){
  if(!world)return;camera();
  const walkers=world.visible(),visiblePeople=walkers.map(p=>({p,q:world.sample(p)})).sort((a,b)=>a.q.y-b.q.y);
  paintPanel(canvas,heroContext,0,visiblePeople,heroMasks);
  if(horizontal())paintPanel(workCanvas,workContext,width+work.clientLeft,visiblePeople,workMasks);
  canvas.dataset.sittingPeople=String(walkers.filter(p=>p.sitBlend>.5).length);canvas.dataset.textingPeople=String(walkers.filter(p=>p.phoneBlend>.5).length);canvas.dataset.visiblePeople=String(walkers.length);canvas.dataset.cameraX=world.cameraX.toFixed(1);canvas.dataset.followingPeople=String(world.pointer?world.people.filter(p=>p.followingPointer&&!p.held).length:0);canvas.dataset.walkerCount=String(world.people.length);
 }
 function report(){
  canvas.dataset.hitTargets=JSON.stringify(world.visible().map(p=>{const q=world.sample(p);return {id:p.id,x:+q.x.toFixed(1),y:+q.y.toFixed(1)};}));
  canvas.dataset.walkSeconds=world.clock.toFixed(1);canvas.dataset.uniqueSeen=String(world.seen.size);canvas.dataset.exits=String(world.exits.size);
  canvas.dataset.sample=JSON.stringify(world.visible().slice(0,4).map(p=>({id:p.id,x:+p.x.toFixed(2),y:+p.y.toFixed(2),cycle:+p.cycle.toFixed(3)})));
 }
 function tick(stamp){
  frame=0;if(!world||motionOff()||!visible||document.hidden||!inScene()){last=0;draw();return;}
  if(mobile.matches&&last&&stamp-last<29){frame=requestAnimationFrame(tick);return;}
  camera();const dt=last?Math.min((stamp-last)/1000,.1):0;last=stamp;
  world.advance(dt);draw();if(stamp-reportAt>350){report();reportAt=stamp;}frame=requestAnimationFrame(tick);
 }
 function sync(){
  placeCanvas();if(fontsReady&&world&&worldSpan!==(horizontal()?2:1)){resize();return;}visible=heroVisible||(horizontal()&&workVisible);cancelAnimationFrame(frame);frame=0;last=0;const off=motionOff();button.disabled=reduced.matches||root.dataset.reducedMotion==='true';button.textContent=button.disabled?'Reduced motion':paused?'Let people walk':'Pause people';button.setAttribute('aria-pressed',String(off));
  canvas.dataset.motionState=off?'paused':visible&&!document.hidden&&inScene()?'walking':'idle';
  draw();if(world&&!off&&visible&&!document.hidden&&inScene())frame=requestAnimationFrame(tick);
 }
 button.addEventListener('click',()=>{paused=!paused;sync();});
 scene.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.target.closest('a,button,input,select,textarea')){pointer=null;return;}const r=(horizontal()?scene:hero).getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};},{passive:true});scene.addEventListener('pointerleave',()=>{pointer=null;});
 // The walking loop already paints the latest camera each frame. Paused scenes still follow scroll.
 addEventListener('blur',()=>{pointer=null;});
 document.addEventListener('heroscenechange',()=>{if(world&&worldSpan!==(horizontal()?2:1)){resize();return;}if(world)camera();if(!frame)draw();});document.addEventListener('herovisibility',sync);
 document.addEventListener('motionpreference',sync);document.addEventListener('visibilitychange',sync);document.addEventListener('keydown',sync);document.addEventListener('pointerdown',sync);reduced.addEventListener('change',sync);
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.target===hero)heroVisible=entry.isIntersecting;else if(entry.target===work)workVisible=entry.isIntersecting;}sync();},{threshold:.01});observer.observe(hero);observer.observe(work);
 const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(scene);resizeObserver.observe(hero);mobile.addEventListener('change',resize);document.fonts.ready.then(()=>{fontsReady=true;resize();});addEventListener('pagehide',()=>cancelAnimationFrame(frame));addEventListener('pageshow',sync);
})();

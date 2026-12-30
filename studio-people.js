'use strict';
(()=>{const art=document.querySelector('.name-art'),canvas=art.querySelector('canvas'),ctx=canvas.getContext('2d'),toggle=document.querySelector('.people-toggle'),stage=document.querySelector('#boards'),root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');let world,w,h,ratio,shadow,frame=0,last=0,paused=false;
const motionOff=()=>paused||reduced.matches;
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

function draw(){if(!world)return;ctx.clearRect(0,0,w,h);for(const p of world.visible().sort((a,b)=>a.y-b.y))person(p,world.sample(p));}
function tick(now){frame=0;if(motionOff()||stage.dataset.board!=='1'||document.hidden){last=0;draw();return;}world.advance(last?Math.min(.05,(now-last)/1000):0);last=now;draw();frame=requestAnimationFrame(tick);}
function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;toggle.disabled=reduced.matches;toggle.textContent=reduced.matches?'Motion reduced':paused?'Resume people':'Pause people';toggle.setAttribute('aria-pressed',String(motionOff()));if(!motionOff()&&stage.dataset.board==='1'&&!document.hidden)frame=requestAnimationFrame(tick);else draw();}
function resize(){const r=art.getBoundingClientRect();if(r.width<20||r.height<20)return;w=art.clientWidth;h=art.clientHeight;ratio=Math.min(devicePixelRatio||1,1.75);canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);shadow=ctx.createRadialGradient(-3,1,0,-3,1,15);shadow.addColorStop(0,'#40372b22');shadow.addColorStop(1,'#40372b00');world=new PortfolioCrowd.CrowdWorld(w,h,{span:1});world.people=world.people.slice(0,w<500?7:12);draw();sync();}
function fit(){art.style.setProperty('--name-size',(art.clientHeight*.645)+'px');document.querySelectorAll('.name-row').forEach(row=>{const group=row.firstElementChild;group.style.transform='none';group.style.transform='scaleX('+row.clientWidth/Math.max(1,group.scrollWidth)+')';});}
new ResizeObserver(()=>{fit();resize()}).observe(art);document.fonts.ready.then(()=>{fit();resize()});toggle.addEventListener('click',()=>{paused=!paused;sync()});reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-settled']});art.addEventListener('pointermove',e=>{if(world){const r=art.getBoundingClientRect();world.pointer={x:e.clientX-r.left,y:e.clientY-r.top};}});art.addEventListener('pointerleave',()=>{if(world)world.pointer=null;});
})();

'use strict';
(()=>{
 const root=document.documentElement,hero=document.querySelector('#intro'),name=hero?.querySelector('.massive-name'),canvas=hero?.querySelector('.name-debris'),button=hero?.querySelector('.rebuild-button'),status=hero?.querySelector('.repair-status');
 if(!hero||!name||!canvas||!button)return;
 const context=canvas.getContext('2d',{alpha:true}),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 if(!context)return;
 const ctx=context,mask=document.createElement('canvas'),mctx=mask.getContext('2d',{willReadFrequently:true});
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),easeOut=t=>1-Math.pow(1-t,3);
 let W=0,H=0,dpr=1,tiles=[],groups=[],workers=[],jobs=[],frame=0,state='intact',progress=0,explosionStart=0,buildElapsed=0,buildLast=0,buildDuration=0,ready=false,floor=0,shadow,world={clock:0},lastReport=-1,seed=147,resetTimer=0,signElapsed=0,signLast=0,signInstalled=false,signCrew=[],initialBuild=false;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const motionOff=()=>reduced.matches;
 const setState=s=>{state=s;hero.dataset.repairState=s;};
 setState('intact');canvas.hidden=true;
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
  if(phone>.02){line([[phoneX+1,phoneY+1],[phoneX+.4,phoneY+thumb]],p.skin,1.1*phone);}
  line([[lean,-31-bob],[lean,-28.5-bob]],p.skin,1.9);
  ctx.fillStyle=p.skin;ctx.beginPath();ctx.ellipse(lean+dx*.45+phone*.9,-33-bob+phone*.8,2.1,2.7,dx*.1,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#252a24';ctx.beginPath();ctx.ellipse(lean-dx*.25+phone*.7,-34.3-bob+phone*.5,2.2,dy<0?2.45:1.85,0,0,Math.PI*2);ctx.fill();
  if(p.hair===3){ctx.beginPath();ctx.ellipse(lean-dx*2,-33-bob,1.1,1.7,0,0,Math.PI*2);ctx.fill();}
  ctx.restore();
 }
 // Rasterise the actual local display font at exactly the DOM letter positions.
 // Fragmentation uses alpha-masked image tiles, not generic unrelated particles.
 function sample(){
  if(reduced.matches)return false;
  const rect=hero.getBoundingClientRect();W=Math.max(1,Math.round(rect.width));H=Math.max(1,Math.round(rect.height));dpr=Math.min(devicePixelRatio||1,innerWidth<701?1.4:1.8);
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  mask.width=W;mask.height=H;mctx.clearRect(0,0,W,H);
  const previousX=hero.style.getPropertyValue('--squash-x'),previousY=hero.style.getPropertyValue('--squash-y'),previousState=hero.dataset.repairState,wasSquash=hero.classList.contains('is-squashing');
  hero.dataset.repairState='intact';hero.classList.remove('is-squashing');hero.style.setProperty('--squash-x','1');hero.style.setProperty('--squash-y','1');
  // Both construction and demolition use precisely the same fitted glyph geometry.
  if(window.NameGeometry){window.NameGeometry.paint(mctx,rect);floor=Math.min(H-10,name.getBoundingClientRect().bottom-rect.top);}
  else{const st=getComputedStyle(name);mctx.font=`700 ${st.fontSize} ${st.fontFamily}`;mctx.textBaseline='alphabetic';mctx.fillStyle=st.color;for(const letter of name.querySelectorAll('.letter')){const r=letter.getBoundingClientRect(),line=parseFloat(getComputedStyle(letter).lineHeight),mx=mctx.measureText(letter.textContent);mctx.fillText(letter.textContent,r.left-rect.left,r.top-rect.top+(line-mx.fontBoundingBoxAscent-mx.fontBoundingBoxDescent)/2+mx.fontBoundingBoxAscent)}floor=H*.97;}
  hero.dataset.repairState=previousState||state;hero.style.setProperty('--squash-x',previousX||'1');hero.style.setProperty('--squash-y',previousY||'1');hero.classList.toggle('is-squashing',wasSquash);
  // Sample grid tracks viewport area. Alpha in each tile gives curved outer edges.
  const data=mctx.getImageData(0,0,W,H).data;
  const step=innerWidth<701?Math.max(16,Math.round(Math.min(W/35,H/34))):Math.max(18,Math.round(Math.min(W/51,H/33)));
  const bucket=step*4,groupMap=new Map();tiles=[];groups=[];seed=147;
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){
   const tw=Math.min(step,W-x),th=Math.min(step,H-y);let ink=0;
   for(let yy=y;yy<y+th;yy+=2){for(let xx=x;xx<x+tw;xx+=2){if(data[(yy*W+xx)*4+3]>35){ink++;if(ink>=2)break}}if(ink>=2)break}
   if(!ink)continue;
   const key=`${Math.floor(x/bucket)}:${Math.floor(y/bucket)}`;
   if(!groupMap.has(key))groupMap.set(key,{key,tiles:[],tx:0,ty:0});
   const g=groupMap.get(key),tile={x,y,w:tw,h:th,cx:x+tw/2,cy:y+th/2,g,angle:(random()-.5)*5,spin:(random()-.5)*3,arc:.22+random()*.46,scatterX:(random()-.5)*step*.8,scatterY:(random()-.5)*step*.85};
   g.tiles.push(tile);g.tx+=tile.cx;g.ty+=tile.cy;tiles.push(tile);
  }
  groups=[...groupMap.values()];groups.forEach(g=>{g.tx/=g.tiles.length;g.ty/=g.tiles.length});
  // Pack each fragment against the floor or a previously placed fragment.
  // Use a coarse heightfield and alpha bounds so even an edge sliver has a real
  // support point; no randomly elevated rubble. Paper settles at a slight angle.
  groups.sort((a,b)=>a.tx-b.tx||a.ty-b.ty);
  const colWidth=Math.max(4,step*.30),cols=Math.ceil(W/colWidth),top=Array(cols).fill(H-1);
  let occupiedCells=0;
  for(const [gi,g] of groups.entries()){
   const anchor=clamp((gi+.5)*W/groups.length+(random()-.5)*step*2,step,W-step);
   let px=0,py=0;
   for(const t of g.tiles){
    let minX=t.w,maxX=0,minY=t.h,maxY=0;
    for(let yy=0;yy<t.h;yy++)for(let xx=0;xx<t.w;xx++)if(data[((t.y+yy)*W+t.x+xx)*4+3]>35){minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);minY=Math.min(minY,yy);maxY=Math.max(maxY,yy);}
    const cx=clamp(anchor+(t.cx-g.tx)*.40+(random()-.5)*step*2,5,W-5);
    // Paper lies flat on the floor plane. Calculate projected rotated alpha
    // bounds and pack them onto a uniformly supported shallow pile.
    const angle=(random()-.5)*2.8,scale=.38+random()*.12,flat=.59,cs=Math.cos(angle),sn=Math.sin(angle);
    const pts=[[minX,maxY],[maxX,maxY],[minX,minY],[maxX,minY]].map(([x,y])=>{x-=t.w/2;y-=t.h/2;return [(x*cs-y*sn)*scale,(x*sn+y*cs)*scale*flat];});
    const rx0=Math.min(...pts.map(p=>p[0])),rx1=Math.max(...pts.map(p=>p[0])),ry0=Math.min(...pts.map(p=>p[1])),ry1=Math.max(...pts.map(p=>p[1]));
    const c0=clamp(Math.floor(cx/colWidth),1,cols-2),span=Math.max(1,Math.ceil((rx1-rx0+1)/colWidth));
    let best=c0,bestFloor=-1,bestScore=-Infinity;
    for(let c=0;c<=cols-span;c++){
      const f=Math.min(...top.slice(c,c+span)),score=f-Math.abs(c-c0)*.028+(random()-.5)*.55;
      if(score>bestScore){bestScore=score;bestFloor=f;best=c;}
    }
    const x=(best+span/2)*colWidth-(rx0+rx1)/2+(random()-.5)*colWidth*.65,y=bestFloor-ry1;
    const height=Math.max(.65,(ry1-ry0)*.67);
    for(let c=best;c<best+span&&c<cols;c++){top[c]=bestFloor-height;occupiedCells++;}
    t.angle=angle;t.restScale=scale;t.restFlat=flat;t.spin=(random()-.5)*2;t.lx=clamp(x,3,W-3);t.ly=y;
    t.sx=W/2+(t.cx-W/2)*1.06;t.sy=floor+(t.cy-floor)*.145;t.flight=.72+random()*.18;
    px+=t.lx;py+=t.ly;
   }
   g.px=px/g.tiles.length;g.py=py/g.tiles.length;
  }
  hero.dataset.groundedPieces=String(tiles.length);hero.dataset.supportedColumns=String(occupiedCells);hero.dataset.pileDepth=String(Math.round(H-Math.min(...top)));
  hero.dataset.particleCount=String(tiles.length);hero.dataset.groupCount=String(groups.length);
  return tiles.length>0;
 }
 function tileAt(t,x,y,scale,angle=0,flatten=1){
  if(x<-40||y<-40||x>W+40||y>H+40)return;
  ctx.save();ctx.translate(x,y);ctx.scale(1,flatten);if(angle)ctx.rotate(angle);ctx.scale(scale,scale);
  ctx.drawImage(mask,t.x,t.y,t.w,t.h,-t.w/2,-t.h/2,t.w,t.h);ctx.restore();
 }
 function clear(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);}
 function paintRubble(t=1){
  clear();
  const done=t>=1;
  for(const piece of tiles){
   if(done){tileAt(piece,piece.lx,piece.ly,piece.restScale,piece.angle,piece.restFlat);continue}
   const f=clamp(t/piece.flight),after=clamp((t-piece.flight)/(1-piece.flight)),x=mix(piece.sx,piece.lx,easeOut(f)),bounce=f>=1?Math.sin(after*Math.PI*2)**2*(1-after)*6:0;
   const y=f<1?Math.min(piece.ly,mix(piece.sy,piece.ly,f*f)-Math.sin(f*Math.PI)*H*piece.arc*.19):piece.ly-bounce;
   tileAt(piece,x,y,mix(1,piece.restScale,ease(f)),piece.angle*f+Math.sin(f*Math.PI)*piece.spin,mix(1,piece.restFlat,ease(f)));
  }
  // A few bold motion streaks illustrate the impact; no strobe/flash.
  if(t<.58){
   ctx.save();ctx.globalAlpha=(1-t/.58)*.8;ctx.strokeStyle='#fff0cc';ctx.lineWidth=3.5;ctx.lineCap='round';
   const radial=25+160*t;
   for(let i=0;i<11;i++){const a=Math.PI*(i/10+1),x=W/2+Math.cos(a)*radial,y=floor+Math.sin(a)*radial;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*25*(1-t),y+Math.sin(a)*25*(1-t));ctx.stroke()}
   ctx.restore();
  }
 }
 // A short physical entrance: two crew members pull a wooden sign in,
 // then hammer its feet into the floor. The actual button travels with it.
 const signDuration=2.45;
 function resetSign(){
  signElapsed=0;signLast=0;signInstalled=false;signCrew=[];
  button.disabled=true;button.style.setProperty('--sign-shift','-110vw');button.style.setProperty('--sign-tilt','-7deg');button.dataset.installed='false';
 }
 function rebuildButton(){
  const visible=state==='shattered'&&!reduced.matches&&(signInstalled||progress<.29);
  button.hidden=!visible;
  if(visible){canvas.hidden=false;if(!signInstalled)requestDraw();}
  else if(!signInstalled)signLast=0;
 }
 function signPeople(){
  if(signCrew.length)return signCrew;
  const palette=['#f3e5ad','#74c0b2','#f4af70'];
  signCrew=palette.map((shirt,i)=>({id:40+i,scale:W<701?1.12:1.65,shirt,skin:['#bc8d70','#e2b694','#946b53'][i],pants:'#252b28',hair:i,queue:[],gait:0,phoneBlend:0,sitBlend:0,actualSpeed:0,waveUntil:0}));
  return signCrew;
 }
 function paintSign(t){
  const pullEnd=1.27,hammerEnd=2.02;
  const f=ease(clamp(t/pullEnd)),slide=-W*.9*(1-f);
  const tap=t>=pullEnd&&t<hammerEnd?Math.sin((t-pullEnd)*Math.PI*8)**2:0;
  const tilt=mix(-7,-2,f)+Math.sin(f*Math.PI*5)*(1-f)*1.8+tap*.85;
  button.style.setProperty('--sign-shift',slide+'px');
  button.style.setProperty('--sign-tilt',tilt+'deg');
  button.style.setProperty('--sign-thump',(tap*2)+'px');
  shadow=ctx.createRadialGradient(-3,1,0,-3,1,15);shadow.addColorStop(0,'#40372b33');shadow.addColorStop(1,'#40372b00');
  world.clock=t;
  const signWidth=button.offsetWidth;
  const cx=W*(W<801?.5:.59)+slide,base=H-39,edge=cx+signWidth/2;
  const crew=signPeople(),mobile=W<701;
  if(t<pullEnd){
   // The two forward workers physically pull the sign along the ground.
   for(let i=0;i<2;i++){
    const p=crew[i],x=edge+(mobile?13:22)+i*(mobile?20:29),y=base-i*6;
    p.gait=1;p.phoneBlend=.88;p.actualSpeed=50;
    if(i===0)line([[edge-6,H-70],[x+4,y-24*p.scale]],'#5c3a22',2);
    person(p,{x,y,angle:0,cycle:t*3.6+i*.5});
   }
   const p=crew[2];p.gait=1;p.phoneBlend=1;p.actualSpeed=50;
   person(p,{x:cx-signWidth/2-12,y:base,angle:0,cycle:t*3.6});
  }else if(t<hammerEnd){
   const phase=(t-pullEnd)/(hammerEnd-pullEnd);
   for(let i=0;i<2;i++){
    const p=crew[i],x=cx+(i?1:-1)*(signWidth/2+10),y=base;
    p.gait=0;p.phoneBlend=.75;p.actualSpeed=0;
    person(p,{x,y,angle:i?Math.PI:0,cycle:0});
    // Swing an actual hammer around the worker's hand, with impact at the nail.
    const a=-1.2+Math.sin(phase*Math.PI*6)*1.02,handX=x+(i?-8:8),handY=y-25*p.scale;
    ctx.save();ctx.translate(handX,handY);ctx.rotate(a*(i?-1:1));
    line([[0,0],[0,-18*p.scale]],'#82532c',3*p.scale);line([[-6*p.scale,-18*p.scale],[6*p.scale,-18*p.scale]],'#443f39',6*p.scale);line([[-5*p.scale,-20*p.scale],[5*p.scale,-20*p.scale]],'#e0c9ab',1.6*p.scale);ctx.restore();
    if(tap>.85){ctx.save();ctx.globalAlpha=.8;for(let k=0;k<3;k++){const dx=(i?-1:1)*(5+k*4);line([[handX+dx,handY-12-k*3],[handX+dx*1.5,handY-17-k*4]],'#ffe9b0',2)}ctx.restore();}
   }
   const p=crew[2];p.gait=0;p.phoneBlend=0;p.actualSpeed=0;person(p,{x:cx-signWidth/2-35,y:base-6,angle:0,cycle:0});
  }else{
   const out=ease(clamp((t-hammerEnd)/(signDuration-hammerEnd)));
   for(let i=0;i<3;i++){
    const p=crew[i],side=i===1?1:-1,x=cx+side*(signWidth/2+12+i*13)+side*out*(W*.33+50),y=base+out*35;
    p.gait=1;p.phoneBlend=0;p.actualSpeed=45;person(p,{x,y,angle:side>0?0:Math.PI,cycle:t*3.6+i*.3});
   }
  }
 }
 function fracture(){
  if(!ready||state!=='intact'||reduced.matches)return;
  if(!tiles.length&&!sample())return;
  clearTimeout(resetTimer);canvas.classList.remove('is-finishing');canvas.style.opacity='1';hero.classList.remove('name-just-restored');setState('shattered');hero.classList.remove('is-squashing');hero.style.setProperty('--squash-x','1');hero.style.setProperty('--squash-y','1');canvas.hidden=false;explosionStart=performance.now();
  hero.dataset.rebuildProgress='0';hero.dataset.crewCount='0';resetSign();rebuildButton();requestDraw();
 }
 // Work orders: reuse the original little people's appearance and articulated
 // walking cycle. Each crew member travels to a genuine cluster of rubble,
 // crouches, carries that bundle and places its tiles at the original coordinates.
 function prepareJobs(first=false){
  seed=891;workers=[];jobs=[];lastReport=-1;
  // On the initial visit most of the name is already legible, while the
  // original crew pins the remaining paper sections in place.
  groups.forEach((g,i)=>{g.job=null;g.preplaced=first&&(i%4!==0);});
  const work=groups.filter(g=>!g.preplaced).sort((a,b)=>b.ty-a.ty||a.tx-b.tx);
  const count=Math.min(work.length,innerWidth<701?(first?9:14):(first?18:28));
  for(let i=0;i<count;i++){
   workers.push({id:i,x:22+(W-52)*(i+.5)/count,y:H+25+(i%3)*8,scale:(W<701?.88:1.12)+random()*.18,shirt:['#242e2a','#d36137','#9ca982','#e5dfce','#71864f','#25302f'][i%6],skin:['#bc8d70','#e2b694','#946b53'][i%3],pants:i%5===0?'#414638':'#252b28',hair:i%4,queue:[],clock:i*.032,gait:0,phoneBlend:0,sitBlend:0,actualSpeed:0,waveUntil:0});
  }
  for(let i=0;i<work.length;i++){
   const g=work[i],worker=workers[i%count],prior=worker.queue.at(-1);
   const from=prior?prior.dest:{x:worker.x,y:worker.y},pick={x:g.px-4,y:clamp(g.py+22,36,H+5)},dest={x:g.tx-4,y:clamp(g.ty+24,35,H-6)};
   const go=clamp(Math.hypot(from.x-pick.x,from.y-pick.y)/Math.max(400,W*.78),.32,.68),carry=clamp(Math.hypot(dest.x-pick.x,dest.y-pick.y)/Math.max(390,W*.76),.4,.82);
   const start=worker.clock,pickAt=start+go,liftAt=pickAt+.18,placeAt=liftAt+carry,end=placeAt+.29;
   const job={g,worker,from,pick,dest,start,pickAt,liftAt,placeAt,end};worker.queue.push(job);worker.clock=end+.055;jobs.push(job);g.job=job;
  }
  buildDuration=Math.max(...jobs.map(j=>j.end),1)+.92;
  hero.dataset.crewCount=String(count);hero.dataset.rebuildDuration=buildDuration.toFixed(2);
 }
 function workerPoint(j,t){
  if(t<j.start)return{x:j.from.x,y:j.from.y,gait:0,phone:0,sit:0,angle:0};
  if(t<j.pickAt){const f=ease(clamp((t-j.start)/(j.pickAt-j.start)));return{x:mix(j.from.x,j.pick.x,f),y:mix(j.from.y,j.pick.y,f),gait:1,phone:0,sit:0,angle:Math.atan2(j.pick.y-j.from.y,j.pick.x-j.from.x)};}
  if(t<j.liftAt){const f=clamp((t-j.pickAt)/(j.liftAt-j.pickAt));return{x:j.pick.x,y:j.pick.y,gait:0,phone:f,sit:Math.sin(f*Math.PI)*.4,angle:0};}
  if(t<j.placeAt){const f=easeOut(clamp((t-j.liftAt)/(j.placeAt-j.liftAt)));return{x:mix(j.pick.x,j.dest.x,f),y:mix(j.pick.y,j.dest.y,f),gait:.9,phone:1,sit:0,angle:Math.atan2(j.dest.y-j.pick.y,j.dest.x-j.pick.x)};}
  const tPlace=clamp((t-j.placeAt)/(j.end-j.placeAt));return{x:j.dest.x,y:j.dest.y,gait:0,phone:1-tPlace,sit:.2*Math.sin(tPlace*Math.PI),angle:0};
 }
 function pileAt(piece,t){
  const j=piece.g.job;if(piece.g.preplaced){tileAt(piece,piece.cx,piece.cy,1,0);return;}if(!j||t<j.pickAt){tileAt(piece,piece.lx,piece.ly,piece.restScale,piece.angle,piece.restFlat);return;}
  if(t>=j.end){tileAt(piece,piece.cx,piece.cy,1,0);return;}
  const point=workerPoint(j,t),sc=j.worker.scale,bx=point.x+4*sc+(piece.cx-piece.g.tx)*.16,by=point.y-24*sc+(piece.cy-piece.g.ty)*.16;
  if(t<j.liftAt){
   const k=easeOut(clamp((t-j.pickAt)/(j.liftAt-j.pickAt)));
   tileAt(piece,mix(piece.lx,bx,k),mix(piece.ly,by,k),mix(piece.restScale,.34,k),mix(piece.angle,0,k),mix(piece.restFlat,1,k));return;
  }
  if(t<j.placeAt){tileAt(piece,bx,by,.34,0);return;}
  const k=easeOut(clamp((t-j.placeAt)/(j.end-j.placeAt)));
  tileAt(piece,mix(bx,piece.cx,k),mix(by,piece.cy,k),mix(.34,1,k),0);
 }
 function paintWorker(worker,t){
  const j=worker.queue.find(j=>t<j.end),last=worker.queue.at(-1);let p;
  if(j)p=workerPoint(j,t);
  else if(last){
   const pause=Math.min(.20,Math.max(0,t-last.end));
   if(pause<.20)worker.waveUntil=t+.04;else worker.waveUntil=0;
   const f=clamp((t-last.end-.20)/.65),tx=last.dest.x+(last.dest.x<W/2?-100:100),ty=H+45;
   p={x:mix(last.dest.x,tx,ease(f)),y:mix(last.dest.y,ty,ease(f)),gait:f>0&&f<1?1:0,phone:0,sit:0,angle:Math.atan2(ty-last.dest.y,tx-last.dest.x)};
   if(f>=1)return;
  }else return;
  worker.gait=p.gait;worker.phoneBlend=p.phone;worker.sitBlend=p.sit;worker.actualSpeed=p.gait*25;
  // Precisely the old body palette and jointed walk, with lifted arms for carrying.
  person(worker,{x:p.x,y:p.y,angle:p.angle,cycle:t*(p.gait>0?3.3:1.7)+worker.id*.17});
 }
 function paintBuild(t){
  clear();world.clock=t;
  shadow=ctx.createRadialGradient(-3,1,0,-3,1,15);shadow.addColorStop(0,'#40372b33');shadow.addColorStop(1,'#40372b00');
  // Render stationary and placed pieces first, people on top, then the actual
  // lifted bundles in front of their hands. Every pixel tile belongs to the name.
  for(const piece of tiles){const j=piece.g.job;if(!j||t<j.pickAt||t>=j.end)pileAt(piece,t)}
  for(const worker of workers)paintWorker(worker,t);
  for(const piece of tiles){const j=piece.g.job;if(j&&t>=j.pickAt&&t<j.end)pileAt(piece,t)}
  // A tiny paper-dust puff marks each successful placement.
  for(const j of jobs){const a=(t-j.end)/.18;if(a>=0&&a<1){ctx.save();ctx.globalAlpha=(1-a)*.65;ctx.fillStyle='#ffe9b0';for(let k=0;k<3;k++){const angle=k*Math.PI*2/3;ctx.beginPath();ctx.arc(j.g.tx+Math.cos(angle)*(8+14*a),j.g.ty+Math.sin(angle)*(8+14*a),1.7*(1-a)+.7,0,Math.PI*2);ctx.fill()}ctx.restore()}}
  const completed=groups.filter(g=>g.preplaced).reduce((n,g)=>n+g.tiles.length,0)+jobs.filter(j=>t>=j.end).reduce((n,j)=>n+j.g.tiles.length,0),percent=Math.floor(completed/Math.max(1,tiles.length)*100);
  hero.dataset.rebuildProgress=String(percent);
  const report=Math.floor(percent/5);
  if(report!==lastReport){status.textContent=percent>=100?'FRAGMENTS RESTORED!':`REBUILDING… ${percent}%`;lastReport=report;}
 }
 function finish(){
  initialBuild=false;paintBuild(buildDuration);setState('intact');hero.dataset.crewCount='0';hero.dataset.rebuildProgress='100';
  hero.style.setProperty('--squash-x','1');hero.style.setProperty('--squash-y','1');hero.classList.remove('is-squashing');
  clearTimeout(resetTimer);canvas.classList.add('is-finishing');hero.classList.add('name-just-restored');requestAnimationFrame(()=>{if(state==='intact')canvas.style.opacity='0';});resetTimer=setTimeout(()=>{if(state==='intact'){canvas.hidden=true;canvas.classList.remove('is-finishing');canvas.style.opacity='1';hero.classList.remove('name-just-restored');}},420);status.hidden=true;button.hidden=true;explosionStart=0;buildElapsed=0;buildLast=0;
 }
 function draw(now){
  frame=0;
  if(reduced.matches||document.hidden)return;
  // Away from the hero, freeze the repair timeline and avoid wasted rAF work.
  if(progress>.57&&!(state==='shattered'&&explosionStart)){buildLast=0;return;}
  if(state==='shattered'){
   const t=explosionStart?clamp((now-explosionStart)/1250):1;
   paintRubble(t);
   if(t<1){requestDraw();return;}explosionStart=0;
   if(progress<.29&&!signInstalled){
    if(!signLast)signLast=now;signElapsed+=Math.min(.06,(now-signLast)/1000);signLast=now;
    paintSign(signElapsed);
    if(signElapsed>=signDuration){signInstalled=true;button.disabled=false;button.dataset.installed='true';button.style.setProperty('--sign-shift','0px');button.style.setProperty('--sign-tilt','-2deg');button.style.setProperty('--sign-thump','0px');paintRubble(1);}
    else requestDraw();
   }else signLast=0;
  }else if(state==='building'){
   if(!buildLast)buildLast=now;buildElapsed+=Math.min(.05,(now-buildLast)/1000);buildLast=now;
   paintBuild(buildElapsed);
   if(buildElapsed>=buildDuration)finish();else requestDraw();
  }
 }
 function requestDraw(){if(!frame)frame=requestAnimationFrame(draw);}
 function onScroll(p){
  progress=clamp(p);
  if(reduced.matches)return;
  if(!ready)return;
  if(state==='building'&&initialBuild&&progress>.018){finish();}
  if(state==='intact'){
   const t=clamp(progress/.31);
   const s=ease(t);
   hero.style.setProperty('--squash-y',String(mix(1,.145,s)));hero.style.setProperty('--squash-x',String(mix(1,1.06,s)));hero.classList.toggle('is-squashing',progress>.008);
   if(progress>=.31)fracture();
  }else if(state==='shattered'){rebuildButton();if(progress<=.57){canvas.hidden=false;requestDraw();}}
  else if(state==='building'){if(progress<=.57)requestDraw();else buildLast=0;}
 }
 function build(){
  if(state!=='shattered'||progress>.29||reduced.matches||!signInstalled)return;
  if(!tiles.length&&!sample())return;
  clearTimeout(resetTimer);canvas.classList.remove('is-finishing');canvas.style.opacity='1';explosionStart=0;clear();paintRubble(1);prepareJobs();button.hidden=true;status.hidden=false;status.textContent='REBUILDING… 0%';setState('building');buildElapsed=0;buildLast=0;lastReport=-1;hero.dataset.rebuildProgress='0';requestDraw();
 }
 button.addEventListener('click',build);
 addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;buildLast=0;signLast=0;}else requestDraw()});
 let resizeTimer=0;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
  if(!ready||reduced.matches)return;
  const wasBuilding=state==='building';if(!sample())return;
  if(wasBuilding){prepareJobs(initialBuild);buildElapsed=0;buildLast=0;lastReport=-1;requestDraw();}
  else if(state==='shattered'){explosionStart=0;requestDraw();}
 },120)},{passive:true});
 reduced.addEventListener('change',()=>{if(reduced.matches){if(frame)cancelAnimationFrame(frame);frame=0;setState('intact');canvas.hidden=true;button.hidden=true;status.hidden=true;hero.classList.remove('is-squashing');hero.style.setProperty('--squash-x','1');hero.style.setProperty('--squash-y','1');}else{ready=sample();onScroll(Number(document.querySelector('.studio-stage').dataset.workProgress||0));}});
 window.NameRepair={scroll:onScroll};
 document.fonts.ready.then(()=>{
  window.NameGeometry?.fit();ready=sample();const p=Number(document.querySelector('.studio-stage').dataset.workProgress||0);onScroll(p);
  if(ready&&!reduced.matches&&p<.015&&!location.hash){initialBuild=true;canvas.hidden=false;prepareJobs(true);setState('building');buildElapsed=0;buildLast=0;status.hidden=true;button.hidden=true;requestDraw();}
 });
})();

'use strict';
(()=>{
 const b=document.body,root=document.documentElement,hero=document.querySelector('.intro-v2'),nav=document.querySelector('.site-nav'),name=document.querySelector('.hero-name'),dock=document.querySelector('.dock-name'),journey=document.querySelector('.lateral-journey'),track=document.querySelector('.lateral-track'),opening=document.querySelector('.intro-journey'),introTrack=document.querySelector('.intro-track');
 if(!hero||!nav||!name||!dock||!opening||!introTrack)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),horiz=matchMedia('(min-width:1050px) and (min-height:650px) and (prefers-reduced-motion:no-preference)'),introHorizontal=matchMedia('(min-width:1100px) and (min-height:760px) and (prefers-reduced-motion:no-preference)');
 const original=[...name.children],destination=[...dock.children];
 const ghosts=original.map(s=>{const el=document.createElement('span');el.textContent=s.textContent;el.className='name-ghost';el.setAttribute('aria-hidden','true');b.append(el);return el;});
 let scheduled=false,baselines=[],keyboard=false,trackProgress=null,lastFrame=0,lastIntro=-1,lastVisible=null;
 const noMotion=()=>motion.matches||root.dataset.reducedMotion==='true'||keyboard;
 const shortTouch=matchMedia('(max-height:649px) and (pointer:coarse)');
 const animateName=()=>!noMotion()&&!shortTouch.matches&&innerWidth>=900;
 const visibleHeight=()=>opening.querySelector('.intro-sticky')?.clientHeight||innerHeight-nav.offsetHeight;
 const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
 const ease=x=>x*x*(3-2*x);
 const mix=(a,z,t)=>a+(z-a)*t;
 const openingLead=()=>Math.min(175,Math.max(104,innerWidth*.115));
 const fontMetrics=(el)=>{const st=getComputedStyle(el);return {size:parseFloat(st.fontSize),letter:parseFloat(st.letterSpacing)||0,line:parseFloat(st.lineHeight)||parseFloat(st.fontSize)};};
 function dimensions(){
  root.style.setProperty('--nav-height',nav.offsetHeight+'px');
  opening.classList.toggle('is-horizontal',introHorizontal.matches&&!noMotion());
  const h=hero.getBoundingClientRect(),p=opening.getBoundingClientRect(),horizontal=opening.classList.contains('is-horizontal');
  baselines=original.map((el,i)=>{const r=el.getBoundingClientRect(),d=destination[i].getBoundingClientRect();return {x:horizontal?r.left-h.left+p.left:r.left,y:horizontal?r.top-h.top+nav.offsetHeight:r.top+scrollY,w:r.width,h:r.height,dx:d.left,dy:d.top,dw:d.width,dh:d.height,from:fontMetrics(el),to:fontMetrics(destination[i])};});
 }
 function draw(now){
  scheduled=false;
  const y=scrollY,reduce=noMotion(),fly=animateName(),end=introHorizontal.matches&&!reduce?openingLead():Math.min(510,hero.offsetHeight*.67),start=4,p=clamp((y-start)/Math.max(1,end-start)),flying=fly&&p>0&&p<1;
  b.classList.toggle('name-flight-active',flying);
  b.classList.toggle('name-hero-hidden',fly&&p>0);
  hero.style.setProperty('--role-visibility',!fly?'1':String(1-ease(clamp((y-8)/92))));
  hero.style.setProperty('--cta-visibility',!fly?'1':String(1-ease(clamp((y-35)/100))));
  b.classList.toggle('hero-cta-faded',fly&&y>=135);
  b.classList.toggle('name-docking',fly&&p<1);
  if(flying&&baselines.length===2){
   // First shrink each intact word into its own staging lane below the masthead.
   // Then, only when both words fit side by side, raise them together into their inline positions.
   const turn=.74,a=ease(clamp(p/turn)),z=ease(clamp((p-turn)/(1-turn))),stageY=nav.getBoundingClientRect().bottom+9;
   const [first]=baselines;
   let previousBottom=-Infinity;
   baselines.forEach((m,i)=>{
    const g=ghosts[i],stage=stageY+(i?first.to.line+9:0),line=mix(m.from.line,m.to.line,a);
    const x=mix(m.x,m.dx,a),natural=m.y-y;
    let yy=mix(natural,stage,a);
    if(p<turn)yy=Math.max(stageY,previousBottom+3,yy);
    else yy=mix(stage,m.dy,z);
    g.style.fontSize=mix(m.from.size,m.to.size,a)+'px';
    g.style.letterSpacing=mix(m.from.letter,m.to.letter,a)+'px';
    g.style.lineHeight=line+'px';
    g.style.transform=`translate3d(${x}px,${yy}px,0)`;
    previousBottom=yy+line;
   });
  }
  const openingHorizontal=introHorizontal.matches&&!reduce;
  opening.classList.toggle('is-horizontal',openingHorizontal);
  const or=opening.getBoundingClientRect(),travel=opening.offsetHeight-visibleHeight(),ip=openingHorizontal?clamp((nav.offsetHeight-or.top-openingLead())/Math.max(1,travel-openingLead())):0;
  if(openingHorizontal)opening.querySelector('.intro-sticky').scrollLeft=0;
  introTrack.style.transform=openingHorizontal?`translate3d(${-ip*50}%,0,0)`:'';
  root.dataset.heroSceneProgress=String(ip);
  root.dataset.heroCameraX=String(ip*opening.clientWidth);
  const visible=or.bottom>nav.offsetHeight&&or.top<innerHeight;
  root.dataset.heroMotionActive=String(visible);
  if(ip!==lastIntro){lastIntro=ip;document.dispatchEvent(new Event('heroscenechange'));}
  if(visible!==lastVisible){lastVisible=visible;document.dispatchEvent(new Event('herovisibility'));}
  const horizontal=false; // The about section no longer has an empty title slide.
  journey.classList.toggle('is-horizontal',horizontal);
  if(horizontal){
   const rect=journey.getBoundingClientRect(),height=journey.offsetHeight-(innerHeight-nav.offsetHeight),target=clamp((nav.offsetHeight-rect.top)/Math.max(1,height));
   // A short time-based catch-up makes the lateral track glide without intercepting wheel/touch input.
   const elapsed=Math.min(48,Math.max(1,now-(lastFrame||now-16)));
   if(trackProgress===null||rect.top>innerHeight||rect.bottom<nav.offsetHeight)trackProgress=target;
   else trackProgress+=(target-trackProgress)*(1-Math.exp(-elapsed/48));
   if(Math.abs(target-trackProgress)<.0005)trackProgress=target;
   track.style.transform=`translate3d(${-trackProgress*50}%,0,0)`;
   journey.dataset.panel=trackProgress>.62?'play':'about';
   if(trackProgress!==target)tick();
  }else{trackProgress=null;track.style.transform='';delete journey.dataset.panel;}
  lastFrame=now;
  document.dispatchEvent(new Event("portfolio:frame"));
  const viewport=innerHeight*.42;let active='intro';for(const id of ['work','project-list-section','about','play']){const el=document.getElementById(id);const r=el.getBoundingClientRect();if(r.top<=viewport&&r.bottom>nav.offsetHeight&&r.left<innerWidth*.55&&r.right>innerWidth*.45)active=id==='project-list-section'?'work':id;}
  nav.querySelectorAll('nav a[href^="#"]').forEach(a=>{if(a.hash==='#'+active||(active==='work'&&a.hash==='#project-list-section'))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 }
 function tick(){if(!scheduled){scheduled=true;requestAnimationFrame(draw);}}
 function reset(){trackProgress=null;dimensions();tick();}
 // Native scroll, one animation frame per scroll; no competing smoothing engine.
 addEventListener('scroll',tick,{passive:true});addEventListener('resize',reset,{passive:true});motion.addEventListener('change',reset);horiz.addEventListener('change',reset);introHorizontal.addEventListener('change',reset);
 document.addEventListener('motionpreference',reset);
 document.addEventListener('keydown',e=>{if(e.key==='Tab'&&!keyboard){keyboard=true;reset();}},true);
 document.addEventListener('pointerdown',()=>{if(keyboard){keyboard=false;reset();}},true);
 document.fonts.ready.then(reset);shortTouch.addEventListener('change',reset);reset();
 // A keyboard focus or direct CV anchor cannot land outside the horizontal viewport.
 document.addEventListener('focusin',e=>{if(e.target.closest('.lateral-panel')&&keyboard){journey.classList.remove('is-horizontal');track.style.transform='';}});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;const el=document.getElementById(a.hash.slice(1));if(!el)return;e.preventDefault();history.pushState(null,'',a.hash);
  let y;if(el.id==='intro')y=0;
  else if(el.closest('#work')&&opening.classList.contains('is-horizontal'))y=opening.getBoundingClientRect().top+scrollY-nav.offsetHeight+opening.offsetHeight-visibleHeight();
  else if((el.id==='cv'||el.id==='about')&&journey.classList.contains('is-horizontal'))y=journey.getBoundingClientRect().top+scrollY-nav.offsetHeight;
  else y=el.getBoundingClientRect().top+scrollY-nav.offsetHeight-(matchMedia('(max-width:720px)').matches?(['play','work','about','project-list-section','study-lab','crft-lab','afterlight-lab','camera-mirror','little-interactions'].includes(el.id)?0:14):24);
  if(window.portfolioScrollTo)window.portfolioScrollTo(y,noMotion());else window.scrollTo({top:Math.max(0,y),behavior:noMotion()?'instant':'smooth'});});
 function restoreWorkAnchor(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target?.closest('#work')||!opening.classList.contains('is-horizontal'))return;
  requestAnimationFrame(()=>{const y=opening.getBoundingClientRect().top+scrollY-nav.offsetHeight+opening.offsetHeight-visibleHeight();window.portfolioScrollTo?window.portfolioScrollTo(y,true):window.scrollTo(0,y);});
 }
 addEventListener('pageshow',()=>{reset();restoreWorkAnchor();});
 document.fonts.ready.then(restoreWorkAnchor);
 addEventListener('hashchange',restoreWorkAnchor);
})();

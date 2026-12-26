'use strict';
(()=>{
 const b=document.body,root=document.documentElement,hero=document.querySelector('.intro-v2'),nav=document.querySelector('.site-nav'),name=document.querySelector('.hero-name'),dock=document.querySelector('.dock-name'),journey=document.querySelector('.lateral-journey'),track=document.querySelector('.lateral-track');
 if(!hero||!nav||!name||!dock)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),horiz=matchMedia('(min-width:1050px) and (min-height:650px) and (prefers-reduced-motion:no-preference)');
 const original=[...name.children],destination=[...dock.children];
 const ghosts=original.map(s=>{const el=document.createElement('span');el.textContent=s.textContent;el.className='name-ghost';el.setAttribute('aria-hidden','true');b.append(el);return el;});
 let scheduled=false,baselines=[],keyboard=false,scrolling=false;
 const noMotion=()=>motion.matches||root.dataset.reducedMotion==='true'||keyboard;
 const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
 const ease=x=>x*x*(3-2*x);
 function dimensions(){
  root.style.setProperty('--nav-height',nav.offsetHeight+'px');
  baselines=original.map((el,i)=>{const r=el.getBoundingClientRect(),style=getComputedStyle(el),d=destination[i].getBoundingClientRect();const g=ghosts[i];g.style.fontSize=style.fontSize;g.style.letterSpacing=style.letterSpacing;g.style.lineHeight=style.lineHeight;return {x:r.left,y:r.top+scrollY,w:r.width,h:r.height,dx:d.left,dy:d.top,dw:d.width,dh:d.height};});
 }
 function draw(){
  scheduled=false;
  const y=scrollY,reduce=noMotion(),end=Math.min(420,hero.offsetHeight*.64),start=12,p=clamp((y-start)/Math.max(1,end-start)),q=ease(p),flying=!reduce&&p>0&&p<1;
  b.classList.toggle('name-flight-active',flying);
  hero.style.setProperty('--role-visibility',reduce?'1':String(1-ease(clamp((y-8)/92))));
  b.classList.toggle('name-docking',!reduce&&p<1);
  if(flying)baselines.forEach((m,i)=>{const s=m.dw/m.w;const x=m.x+(m.dx-m.x)*q;const startY=m.y-y;const yy=startY+(m.dy-startY)*q;ghosts[i].style.transform=`translate3d(${x}px,${yy}px,0) scale(${1+(s-1)*q})`;});
  const horizontal=horiz.matches&&!reduce;
  journey.classList.toggle('is-horizontal',horizontal);
  if(horizontal){const rect=journey.getBoundingClientRect(),height=journey.offsetHeight-(innerHeight-nav.offsetHeight),v=clamp((nav.offsetHeight-rect.top)/Math.max(1,height));track.style.transform=`translate3d(${-v*50}%,0,0)`;if(v>.62)journey.dataset.panel='play';else journey.dataset.panel='about';}
  else{track.style.transform='';delete journey.dataset.panel;}
  const viewport=innerHeight*.42;let active='intro';for(const id of ['work','about','play']){const el=document.getElementById(id);const r=el.getBoundingClientRect();if(r.top<=viewport&&r.bottom>nav.offsetHeight)active=id;}
  nav.querySelectorAll('nav a[href^="#"]').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 }
 function tick(){if(!scheduled){scheduled=true;requestAnimationFrame(draw);}}
 function reset(){dimensions();tick();}
 // Native scroll, one animation frame per scroll; no competing smoothing engine.
 addEventListener('scroll',tick,{passive:true});addEventListener('resize',reset,{passive:true});motion.addEventListener('change',reset);horiz.addEventListener('change',reset);
 document.addEventListener('motionpreference',reset);
 document.addEventListener('keydown',e=>{if(e.key==='Tab'&&!keyboard){keyboard=true;reset();}},true);
 document.addEventListener('pointerdown',()=>{if(keyboard){keyboard=false;reset();}},true);
 document.fonts.ready.then(reset);reset();
 // A keyboard focus or direct CV anchor cannot land outside the horizontal viewport.
 document.addEventListener('focusin',e=>{if(e.target.closest('.lateral-panel')&&keyboard){journey.classList.remove('is-horizontal');track.style.transform='';}});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;const el=document.getElementById(a.hash.slice(1));if(!el)return;if(el.id==='cv'||el.id==='about'){e.preventDefault();history.pushState(null,'',a.hash);const y=journey.getBoundingClientRect().top+scrollY-nav.offsetHeight;window.scrollTo({top:Math.max(0,y),behavior:noMotion()?'instant':'smooth'});}else {e.preventDefault();history.pushState(null,'',a.hash);el.scrollIntoView({behavior:noMotion()?'instant':'smooth',block:'start'});}});
 addEventListener('pageshow',reset);
})();

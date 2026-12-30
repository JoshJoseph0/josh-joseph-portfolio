'use strict';
(()=>{
 const root=document.documentElement,main=document.querySelector('.studio-scroll'),stage=document.querySelector('.studio-stage');
 const scenes={intro:document.querySelector('#intro'),work:document.querySelector('#work'),play:document.querySelector('#play')};
 if(!main||!stage||!scenes.work)return;
 const mq=matchMedia('(prefers-reduced-motion:no-preference)');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 let cinematic=false,queued=false,activePull=null,geometry={distance:1,hold:1,start2:1,end:2};
 let lastMode=null,scrollAnim=0,userInteracted=false;
 for(const event of ["pointerdown","wheel","keydown","touchstart"])addEventListener(event,()=>{userInteracted=true;},{passive:true,capture:true});
 const stopScroll=()=>{if(scrollAnim){cancelAnimationFrame(scrollAnim);scrollAnim=0;}};
 addEventListener("wheel",stopScroll,{passive:true});addEventListener("touchstart",stopScroll,{passive:true});
 function dimensions(){
  cinematic=mq.matches;
  // The scene stays fixed during the two drops. Between drops the first
  // board has its own reading distance; no extra title-only chapter.
  const h=innerHeight,d=Math.max(440,h*.78),hold=Math.max(150,h*.27);
  geometry={distance:d,hold,start2:d+hold,end:d+hold+d};
  root.classList.toggle('cinematic',cinematic);
  main.style.setProperty('--scroll-travel',geometry.end+'px');
  if(cinematic!==lastMode){for(const item of document.querySelectorAll('[data-pin]'))resetItem(item);lastMode=cinematic;}
  if(!cinematic){Object.values(scenes).forEach(el=>{el.inert=false;el.removeAttribute('aria-hidden');});stage.style.removeProperty('--work-y');stage.style.removeProperty('--play-y');}
  render();
 }
 function render(){
  queued=false;
  if(!cinematic)return;
  const y=Math.max(0,scrollY-main.offsetTop);
  const p=clamp(y/geometry.distance),q=clamp((y-geometry.start2)/geometry.distance);
  stage.style.setProperty('--work-y',((p-1)*105).toFixed(4)+'%');
  stage.style.setProperty('--play-y',((q-1)*105).toFixed(4)+'%');
  const chapter=q>=.985?'play':p>=.985?'work':'intro';
  stage.dataset.scene=chapter;stage.dataset.boardVisible=String(p>.015);
  if(!activePull&&((chapter==='work'&&q<.015&&scenes.intro.contains(document.activeElement))||(chapter==='play'&&(scenes.intro.contains(document.activeElement)||scenes.work.contains(document.activeElement)))||(chapter==='intro'&&p<.015&&(scenes.work.contains(document.activeElement)||scenes.play.contains(document.activeElement))))){
   const heading=scenes[chapter].querySelector('h1,h2');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});
  }
  stage.dataset.workProgress=p.toFixed(3);stage.dataset.playProgress=q.toFixed(3);
  function state(el,disabled){
   // Do not cancel a pointer capture on the cord while the board moves.
   const protectedPull=activePull&&el.contains(activePull.button);
   const hide=disabled&&!protectedPull&&!el.contains(document.activeElement);
   el.inert=!!hide;
   if(hide)el.setAttribute('aria-hidden','true');else el.removeAttribute('aria-hidden');
  }
  state(scenes.intro,p>.72);state(scenes.work,p<.985||q>.72);state(scenes.play,q<.985);
 }
 function tick(){if(!queued){queued=true;requestAnimationFrame(render);}}
 function stageFor(el){return el?.closest('#play')?'play':el?.closest('#work')?'work':'intro';}
 function target(id,el){
  if(cinematic)return main.offsetTop+(id==='work'?geometry.distance:id==='play'?geometry.end:0);
  const section=el||scenes[id];return Math.max(0,section.getBoundingClientRect().top+scrollY-(el&&el!==section?12:0));
 }
 function reveal(id,{immediate=false,el=null,focus=false}={}){
  const y=target(id,el);
  stopScroll();
  if(immediate||reduce.matches||!cinematic)window.scrollTo({top:y,behavior:immediate||reduce.matches?'instant':'smooth'});
  else{
   const from=scrollY,delta=y-from,start=performance.now(),duration=620;
   function slide(now){const t=clamp((now-start)/duration),ease=t*t*(3-2*t);window.scrollTo({top:from+delta*ease,behavior:'instant'});render();if(t<1)scrollAnim=requestAnimationFrame(slide);else scrollAnim=0;}
   scrollAnim=requestAnimationFrame(slide);
  }
  if(cinematic&&id!=='intro'){
   const frame=scenes[id].querySelector('.cork-frame');
   if(el&&el!==scenes[id]&&frame.contains(el)){
    requestAnimationFrame(()=>{render();const r=el.getBoundingClientRect(),f=frame.getBoundingClientRect();if(r.top<f.top||r.bottom>f.bottom)frame.scrollTop+=r.top-f.top-35;});
   }else if(frame)frame.scrollTop=0;
  }
  if(focus){
   const heading=scenes[id].querySelector('h1,h2');
   let attempts=0;
   function focusWhenReady(){if(!cinematic||Math.abs(scrollY-y)<5||attempts++>45){heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});render();}else requestAnimationFrame(focusWhenReady);}
   requestAnimationFrame(focusWhenReady);
  }
 }
 function hashTarget(){
  if(!location.hash)return;
  let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return}
  const el=document.getElementById(id);
  if(!el)return;
  reveal(stageFor(el),{immediate:true,el});
 }
 addEventListener('scroll',tick,{passive:true});addEventListener('resize',dimensions,{passive:true});mq.addEventListener('change',dimensions);
 // Buttons can be clicked, dragged, or activated with Enter/Space.
 for(const button of document.querySelectorAll('[data-pull]')){
  let ignoreClick=false;
  button.addEventListener('pointerdown',e=>{
   if(e.button!==0||activePull)return;
   stopScroll();activePull={button,id:e.pointerId,y:e.clientY,start:scrollY,moved:false,chapter:button.dataset.pull};
   button.setPointerCapture(e.pointerId);button.classList.add('is-tugging');
  });
  button.addEventListener('pointermove',e=>{
   const p=activePull;if(!p||p.id!==e.pointerId||p.button!==button)return;
   const dy=clamp(e.clientY-p.y,0,210);
   if(dy>4)p.moved=true;
   button.style.setProperty('--tug',Math.min(dy*.48,54)+'px');
   if(p.moved){
    const dest=target(p.chapter),travel=dest-p.start;
    window.scrollTo({top:p.start+travel*clamp(dy/135),behavior:'instant'});render();
   }
  });
  function end(e,cancelled=false){
   const p=activePull;if(!p||p.button!==button||p.id!==e.pointerId)return;
   activePull=null;button.classList.remove('is-tugging');button.style.setProperty('--tug','0px');
   if(button.hasPointerCapture(e.pointerId))button.releasePointerCapture(e.pointerId);
   if(p.moved){button.blur();ignoreClick=true;setTimeout(()=>ignoreClick=false,400);if(cancelled)window.scrollTo({top:p.start,behavior:'instant'});else reveal(p.chapter);}
   render();
  }
  button.addEventListener('pointerup',e=>end(e));button.addEventListener('pointercancel',e=>end(e,true));
  button.addEventListener('lostpointercapture',e=>{if(activePull?.button===button)end(e,true);});
  button.addEventListener('click',e=>{if(ignoreClick){e.preventDefault();return;}if(e.detail!==0)button.blur();reveal(button.dataset.pull,{focus:e.detail===0});});
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const el=document.getElementById(a.hash.slice(1));if(!el)return;
  e.preventDefault();history.pushState(null,'',a.hash);reveal(stageFor(el),{el,focus:e.detail===0});
 });
 addEventListener('hashchange',hashTarget);
 const settleTransition=e=>{const t=e.viewTransition;if(t){t.ready?.catch(()=>{});t.finished?.catch(()=>{});t.updateCallbackDone?.catch(()=>{});}};
 addEventListener('pagereveal',settleTransition);addEventListener('pageswap',settleTransition);
 addEventListener('pageshow',e=>{dimensions();if(location.hash)requestAnimationFrame(hashTarget);else if(!e.persisted&&!userInteracted){window.scrollTo({top:0,behavior:'instant'});render();}});
 // Touch users can tap a letter for the same squash-and-spring response.
 // No touch-action override on the title: vertical swipes stay native.
 for(const letter of document.querySelectorAll('.letter')){
  let tap=null;
  letter.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')tap={id:e.pointerId,x:e.clientX,y:e.clientY};});
  letter.addEventListener('pointercancel',()=>tap=null);
  letter.addEventListener('pointerup',e=>{
   if(!tap||tap.id!==e.pointerId||Math.hypot(tap.x-e.clientX,tap.y-e.clientY)>10||reduce.matches){tap=null;return;}
   tap=null;const face=letter.querySelector('.letter-face');const stretch=innerWidth<=500?1.44:1;
   face.getAnimations().forEach(a=>a.cancel());
   face.animate([{transform:`scaleY(${stretch})`},{transform:`translateY(.13em) scale(1.035,${stretch*.86})`,offset:.25},{transform:`translateY(-.04em) scale(.98,${stretch*1.06})`,offset:.56},{transform:`translateY(.012em) scaleY(${stretch*.98})`,offset:.78},{transform:`scaleY(${stretch})`}],{duration:580,easing:'cubic-bezier(.24,.72,.3,1)'});
  });
 }
 // Paper movement: pointer capture begins only after a drag threshold.
 // Links remain ordinary links on click. Touch scrolling remains native except on a pin.
 let stack=10,drag=null,suppressClickUntil=0;
 function getOffset(item){return {x:Number(item.dataset.x||0),y:Number(item.dataset.y||0)};}
 function position(item,x,y){
  item.dataset.x=String(x);item.dataset.y=String(y);
  item.style.setProperty('--dx',x+'px');item.style.setProperty('--dy',y+'px');
 }
 function bounds(item,x,y){
  const board=item.closest('[data-board]'),r=board.getBoundingClientRect(),b=item.getBoundingClientRect(),o=getOffset(item);
  // Current transformed rect minus current translation is the rotated base rect.
  return {x:clamp(x,r.left+6-(b.left-o.x),r.right-6-(b.right-o.x)),y:clamp(y,r.top+6-(b.top-o.y),r.bottom-6-(b.bottom-o.y))};
 }
 function lift(item){item.style.zIndex=String(++stack);}
 function resetItem(item){position(item,0,0);item.style.removeProperty('z-index');item.classList.remove('is-dragging','is-repinning');}
 const items=[...document.querySelectorAll('[data-pin]')];
 for(const item of items){
  item.addEventListener('dragstart',e=>e.preventDefault());
  item.addEventListener('pointerdown',e=>{
   if(e.button!==0||drag||e.target.closest('input,select,textarea,[data-reset]'))return;
   const pin=e.target.closest('.pushpin');
   if(e.pointerType==='touch'&&!pin)return;
   const o=getOffset(item);
   drag={id:e.pointerId,item,x:e.clientX,y:e.clientY,ox:o.x,oy:o.y,active:false,pin:!!pin};
   if(pin){e.preventDefault();pin.focus({preventScroll:true});item.setPointerCapture(e.pointerId);}
  });
  const pin=item.querySelector('.pushpin');
  pin?.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
   e.preventDefault();lift(item);if(e.key==='Home'){resetItem(item);return;}
   const n=e.shiftKey?28:12,o=getOffset(item),x=o.x+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0),y=o.y+(e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0);
   const b=bounds(item,x,y);position(item,b.x,b.y);
  });
 }
 addEventListener('pointermove',e=>{
  const d=drag;if(!d||d.id!==e.pointerId)return;
  let dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.active&&Math.hypot(dx,dy)<6)return;
  if(!d.active){d.active=true;lift(d.item);d.item.classList.remove('is-repinning');d.item.classList.add('is-dragging');d.item.setPointerCapture(e.pointerId);}
  const b=bounds(d.item,d.ox+dx,d.oy+dy);position(d.item,b.x,b.y);
  if(e.cancelable)e.preventDefault();
 },{passive:false});
 function endMove(e){
  const d=drag;if(!d||d.id!==e.pointerId)return;
  drag=null;if(d.active){d.item.classList.remove('is-dragging');d.item.classList.add('is-repinning');setTimeout(()=>d.item.classList.remove('is-repinning'),420);suppressClickUntil=performance.now()+300;}
  if(d.item.hasPointerCapture(e.pointerId))d.item.releasePointerCapture(e.pointerId);
 }
 addEventListener('pointerup',endMove);addEventListener('pointercancel',endMove);
 document.addEventListener('click',e=>{if(performance.now()<suppressClickUntil&&e.target.closest('[data-pin]')){e.preventDefault();e.stopImmediatePropagation();}},true);
 for(const button of document.querySelectorAll('[data-reset]'))button.addEventListener('click',()=>button.closest('[data-board]').querySelectorAll('[data-pin]').forEach(resetItem));
 dimensions();if(!location.hash)window.scrollTo({top:0,behavior:'instant'});document.fonts.ready.then(()=>{dimensions();if(location.hash)hashTarget();else if(!userInteracted){window.scrollTo({top:0,behavior:'instant'});render();}});
})();

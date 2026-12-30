'use strict';
(()=>{
 const stage=document.querySelector('#boards'),slots=[...stage.querySelectorAll('.slot')],status=document.querySelector('#board-status'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 let position=0,target=0,velocity=0,step=innerWidth,raf=0,last=0,sway=0,started=0,drag=null,pinDrag=null,wheelTimer=0,wheelState=null,clickGuard=0,stack=20;
 const surfaces=[...stage.querySelectorAll('.cork-surface')],nav=[...document.querySelectorAll('[data-go]')];
 // Heavy board spring; paper follows its velocity with a small, damped flex.
 function draw(){
  step=stage.clientWidth||innerWidth;
  slots.forEach((slot,i)=>{slot.style.transform=`translate3d(${((i-position)*step).toFixed(3)}px,0,0)`;});
  stage.style.setProperty('--board-sway',reduce.matches?'0deg':sway.toFixed(3)+'deg');
  stage.dataset.position=position.toFixed(4);
  const board=String(clamp(Math.round(position),0,2)+1);
  if(stage.dataset.board!==board)stage.dataset.board=board;
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function indicate(i){nav.forEach((button,n)=>n===i?button.setAttribute('aria-current','page'):button.removeAttribute('aria-current'));}
 function settled(){
  position=target=clamp(Math.round(target),0,2);velocity=0;sway=0;last=0;draw();
  slots.forEach((s,i)=>{s.setAttribute('aria-hidden',String(i!==target));s.inert=i!==target});
  status.textContent=`Board ${target+1} of 3`;indicate(target);stage.dataset.settled='true';
 }
 function animate(now){
  raf=0;if(drag?.active||wheelState)return;
  const dt=last?clamp((now-last)/1000,0,.04):1/120;last=now;
  const count=Math.max(1,Math.ceil(dt*120)),h=dt/count;
  for(let i=0;i<count;i++){
   velocity+=(-270*(position-target)-27*velocity)*h;
   position+=velocity*h;
   const wanted=clamp(-velocity*.34,-1.9,1.9);
   sway+=(wanted-sway)*(1-Math.exp(-13*h));
  }
  draw();
  if((Math.abs(position-target)<.0007&&Math.abs(velocity)<.018&&Math.abs(sway)<.07)||now-started>1250){settled();return;}
  raf=requestAnimationFrame(animate);
 }
 function snap(where,speed){
  const wasMoving=Boolean(raf);stop();clearTimeout(wheelTimer);wheelState=null;
  target=clamp(Math.round(where),0,2);stage.dataset.settled='false';indicate(target);
  velocity=Number.isFinite(speed)?clamp(speed,-4.2,4.2):(wasMoving?velocity:0);
  if(reduce.matches||(Math.abs(target-position)<.0007&&Math.abs(velocity)<.018)){settled();return}
  started=performance.now();raf=requestAnimationFrame(animate);
 }
 function resistance(p){if(p<0)return Math.max(-.095,p*.12);if(p>2)return Math.min(2.095,2+(p-2)*.12);return p}
 function moveBy(n){snap((raf?target:Math.round(position))+n)}
 function startDrag(e){
  if(e.button!==0||drag||pinDrag||e.target.closest('[data-pin],.pushpin,[data-reset],button,input,textarea,select'))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:position,lastX:e.clientX,lastT:performance.now(),speed:0,active:false};
 }
 function moveDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active){if(Math.abs(dx)<7)return;if(Math.abs(dy)>Math.abs(dx)*1.2){drag=null;return}drag.active=true;clearTimeout(wheelTimer);wheelState=null;stop();drag.from=position;stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);stage.dataset.dragging='true';stage.dataset.settled='false';}
  if(e.cancelable)e.preventDefault();
  const now=performance.now(),dt=Math.max(6,now-drag.lastT),sample=-(e.clientX-drag.lastX)/step*1000/dt;
  drag.speed=drag.speed*.58+sample*.42;drag.lastX=e.clientX;drag.lastT=now;
  position=resistance(drag.from-dx/step);velocity=drag.speed;sway=reduce.matches?0:clamp(-drag.speed*.24,-1.6,1.6);draw();
 }
 function endDrag(e){
  if(e.type==="lostpointercapture"&&e.target!==stage)return;
  if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;stage.dataset.dragging='false';
  if(!d.active)return;
  clickGuard=performance.now()+350;try{stage.releasePointerCapture(e.pointerId)}catch{}
  const speed=performance.now()-d.lastT>100?0:d.speed,dist=position-d.from;
  let end=Math.round(position+clamp(speed*.14,-.65,.65));if(Math.abs(dist)>.14&&end===Math.round(d.from))end+=Math.sign(dist);
  snap(end,speed*.75);
 }
 stage.addEventListener('pointerdown',startDrag);stage.addEventListener('pointermove',moveDrag,{passive:false});stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);stage.addEventListener('lostpointercapture',endDrag);
 stage.addEventListener('pointerdown',e=>{if(e.isPrimary)clickGuard=0},true);
 stage.addEventListener('click',e=>{if(performance.now()<clickGuard){e.preventDefault();e.stopImmediatePropagation()}},true);
 stage.addEventListener('dragstart',e=>e.preventDefault());
 // Restore the old draggable pushpins, separately from dragging the entire board.
 function offsets(item){return {x:Number(item.dataset.x||0),y:Number(item.dataset.y||0)}}
 function set(item,x,y){item.dataset.x=x;item.dataset.y=y;item.style.setProperty('--dx',x+'px');item.style.setProperty('--dy',y+'px')}
 function limit(item,x,y){const surface=item.closest('.cork-surface'),r=surface.getBoundingClientRect(),b=item.getBoundingClientRect(),o=offsets(item),top=r.top-surface.scrollTop,bottom=top+surface.scrollHeight;return {x:clamp(x,r.left+5-(b.left-o.x),r.right-5-(b.right-o.x)),y:clamp(y,top+5-(b.top-o.y),bottom-5-(b.bottom-o.y))}}
 function movePaper(item,x,y,animate=true){const o=offsets(item);item._motionMove?.cancel();set(item,x,y);if(animate&&!reduce.matches&&(x!==o.x||y!==o.y)){item._motionMove=item.animate([{translate:(o.x-x)+'px '+(o.y-y)+'px'},{translate:'0px 0px'}],{duration:310,easing:'cubic-bezier(.2,.8,.25,1)',fill:'none'})}}
 function reset(item,animate=false){movePaper(item,0,0,animate);item.style.removeProperty('z-index');item.classList.remove('is-dragging','is-repinning')}
 const items=[...stage.querySelectorAll('[data-pin]')];
 for(const [index,item] of items.entries()){
  item.style.setProperty('--paper-flex',String([.65,1,.82,1.07][index%4]));
  const pin=item.querySelector('.pushpin');if(!pin)continue;
  // A press is a click until it exceeds the movement threshold. Capture
  // only after then, so actual links and buttons still activate normally.
  item.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||pinDrag||drag||e.target.closest('[data-pin]')!==item)return;
   if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
   if(stage.dataset.settled!=='true')return;
   e.stopPropagation();
   const o=offsets(item);
   pinDrag={id:e.pointerId,item,pin,x:e.clientX,y:e.clientY,ox:o.x,oy:o.y,active:false,threshold:e.pointerType==='touch'?9:6};
  });
  pin.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.stopPropagation();e.preventDefault();if(e.key==='Home'){reset(item,true);return}const o=offsets(item),n=e.shiftKey?28:12,b=limit(item,o.x+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0),o.y+(e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0));item.style.zIndex=String(++stack);movePaper(item,b.x,b.y)});
 }
 // Use window listeners while a press is pending; a fast drag can leave
 // the source before capture begins. The actual object is the drag handle.
 function movePinned(e){
  const d=pinDrag;if(!d||e.pointerId!==d.id)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.active){
   if(Math.hypot(dx,dy)<d.threshold)return;
   if(stage.dataset.settled!=='true'){pinDrag=null;return}
   d.active=true;d.item._motionMove?.cancel();clearTimeout(d.item._repinTimer);
   d.item.classList.remove('is-repinning');d.item.style.zIndex=String(++stack);
   d.item.classList.add('is-dragging');stage.dataset.objectDragging='true';
   try{d.item.setPointerCapture(e.pointerId)}catch{}
  }
  if(e.cancelable)e.preventDefault();e.stopPropagation();
  const p=limit(d.item,d.ox+dx,d.oy+dy);set(d.item,p.x,p.y);
 }
 function releasePinned(e){
  const d=pinDrag;if(!d||e.pointerId!==d.id)return;
  if(e.type==='lostpointercapture'&&e.target!==d.item)return;
  pinDrag=null;
  if(!d.active)return; // Keep the browser's original click and link target.
  e.stopPropagation();if(e.cancelable)e.preventDefault();
  clickGuard=performance.now()+400;stage.dataset.objectDragging='false';
  d.item.classList.remove('is-dragging');d.item.classList.add('is-repinning');
  d.item._repinTimer=setTimeout(()=>d.item.classList.remove('is-repinning'),470);
  try{if(d.item.hasPointerCapture(e.pointerId))d.item.releasePointerCapture(e.pointerId)}catch{}
 }
 window.addEventListener('pointermove',movePinned,{passive:false,capture:true});
 window.addEventListener('pointerup',releasePinned,true);
 window.addEventListener('pointercancel',releasePinned,true);
 stage.addEventListener('lostpointercapture',releasePinned);
 surfaces.forEach(surface=>surface.querySelector('[data-reset]')?.addEventListener('click',()=>surface.querySelectorAll('[data-pin]').forEach(item=>reset(item,true))));nav.forEach(b=>b.addEventListener('click',()=>{snap(Number(b.dataset.go));stage.focus({preventScroll:true})}));
 addEventListener('keydown',e=>{if(e.defaultPrevented||e.target.closest('a,button,input,select,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();moveBy(1)}else if(e.key==='ArrowLeft'){e.preventDefault();moveBy(-1)}});
 stage.addEventListener('wheel',e=>{
  if(drag||pinDrag)return;
  const surface=e.target.closest('.cork-surface');if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&surface&&surface.scrollHeight>surface.clientHeight+3)return;
  e.preventDefault();const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY,pixels=delta*(e.deltaMode===1?24:e.deltaMode===2?step:1);
  if(!wheelState){stop();wheelState={from:position};stage.dataset.settled='false'}position=resistance(position+pixels/step);sway=reduce.matches?0:clamp(-pixels/step*3,-1.6,1.6);draw();clearTimeout(wheelTimer);
  wheelTimer=setTimeout(()=>{const d=position-wheelState.from,from=wheelState.from;wheelState=null;let end=Math.round(position);if(Math.abs(d)>.14&&end===Math.round(from))end+=Math.sign(d);snap(end,0)},100);
 },{passive:false});
 function hashIndex(){const id=location.hash.slice(1);const el=id&&document.getElementById(id);return el?Number(el.closest('.slot')?.dataset.boardNumber||1)-1:(id==='work'||id.startsWith('project-')?1:id==='play'?2:0)} function hash(){snap(hashIndex())}
 addEventListener('hashchange',hash);addEventListener('resize',()=>{draw();items.forEach(item=>reset(item,false))},{passive:true});reduce.addEventListener('change',()=>{if(!drag&&!wheelState){stop();settled()}});
 // First entry from outside the portfolio always presents the ME board.
 // Deliberate internal deep links (e.g. Back to work) still work.
 let internalEntry=false;
 try{const from=new URL(document.referrer);internalEntry=from.origin===location.origin&&from.pathname.startsWith(location.pathname.replace(/index\.html$/,''))}catch{}
 target=internalEntry?hashIndex():0;
 if(!internalEntry&&location.hash){history.replaceState(null,'',location.pathname+location.search)}
 settled();
})();

'use strict';
(()=>{
 const stage=document.querySelector('#boards'),slots=[...stage.querySelectorAll('.slot')],status=document.querySelector('#board-status'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 let position=0,target=0,velocity=0,step=innerWidth,raf=0,last=0,animStart=0,animFrom=0,animDuration=420,drag=null,pinDrag=null,wheelTimer=0,wheelState=null,clickGuard=0,stack=20;
 const surfaces=[...stage.querySelectorAll('.cork-surface')],nav=[...document.querySelectorAll('[data-go]')];
 function draw(){
  step=stage.clientWidth||innerWidth;
  slots.forEach((slot,i)=>{slot.style.transform=`translate3d(${((i-position)*step).toFixed(3)}px,0,0)`;});
  stage.dataset.position=position.toFixed(4);stage.dataset.board=String(clamp(Math.round(position),0,2)+1);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function settled(){
  position=target=clamp(Math.round(target),0,2);velocity=0;last=0;draw();
  slots.forEach((s,i)=>{s.setAttribute('aria-hidden',String(i!==target));s.inert=i!==target});
  status.textContent=`Board ${target+1} of 3`;nav.forEach((b,i)=>i===target?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));stage.dataset.settled='true';
 }
 function animate(now){
  raf=0;if(drag||wheelState)return;
  const t=clamp((now-animStart)/animDuration,0,1),q=t-1,back=.68/Math.max(1,Math.abs(target-animFrom)),e=1+(back+1)*q*q*q+back*q*q;
  position=animFrom+(target-animFrom)*e;draw();
  if(t>=1){settled();return;}raf=requestAnimationFrame(animate);
 }
 function snap(where,speed=0){
  stop();target=clamp(Math.round(where),0,2);stage.dataset.settled='false';
  if(reduce.matches||Math.abs(target-position)<.0015){settled();return}
  animFrom=position;animStart=performance.now();animDuration=clamp(340+Math.abs(target-position)*145,340,650);
  raf=requestAnimationFrame(animate);
 }
 function resistance(p){if(p<0)return Math.max(-.12,p*.16);if(p>2)return Math.min(2.12,2+(p-2)*.16);return p}
 function moveBy(n){snap((raf?target:Math.round(position))+n)}
 function startDrag(e){
  if(e.button!==0||drag||pinDrag||e.target.closest('.pushpin,[data-reset],button,input,textarea,select'))return;
  clearTimeout(wheelTimer);wheelState=null;stop();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:position,lastX:e.clientX,lastT:performance.now(),speed:0,active:false};
 }
 function moveDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active){if(Math.abs(dx)<7)return;if(Math.abs(dy)>Math.abs(dx)*1.2){drag=null;return}drag.active=true;stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);stage.dataset.dragging='true';stage.dataset.settled='false';}
  if(e.cancelable)e.preventDefault();
  const now=performance.now(),dt=Math.max(6,now-drag.lastT),sample=-(e.clientX-drag.lastX)/step*1000/dt;
  drag.speed=drag.speed*.58+sample*.42;drag.lastX=e.clientX;drag.lastT=now;
  position=resistance(drag.from-dx/step);draw();
 }
 function endDrag(e){
  if(e.type==="lostpointercapture"&&e.target!==stage)return;
  if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;stage.dataset.dragging='false';
  if(!d.active)return;
  clickGuard=performance.now()+350;try{stage.releasePointerCapture(e.pointerId)}catch{}
  const speed=performance.now()-d.lastT>100?0:d.speed,dist=position-d.from;
  let end=Math.round(position+clamp(speed*.14,-.65,.65));if(Math.abs(dist)>.14&&end===Math.round(d.from))end+=Math.sign(dist);
  snap(end,speed*.42);
 }
 stage.addEventListener('pointerdown',startDrag);stage.addEventListener('pointermove',moveDrag,{passive:false});stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);stage.addEventListener('lostpointercapture',endDrag);
 stage.addEventListener('click',e=>{if(performance.now()<clickGuard){e.preventDefault();e.stopImmediatePropagation()}},true);
 stage.addEventListener('dragstart',e=>e.preventDefault());
 // Restore the old draggable pushpins, separately from dragging the entire board.
 function offsets(item){return {x:Number(item.dataset.x||0),y:Number(item.dataset.y||0)}}
 function set(item,x,y){item.dataset.x=x;item.dataset.y=y;item.style.setProperty('--dx',x+'px');item.style.setProperty('--dy',y+'px')}
 function limit(item,x,y){const surface=item.closest('.cork-surface'),r=surface.getBoundingClientRect(),b=item.getBoundingClientRect(),o=offsets(item),top=r.top-surface.scrollTop,bottom=top+surface.scrollHeight;return {x:clamp(x,r.left+5-(b.left-o.x),r.right-5-(b.right-o.x)),y:clamp(y,top+5-(b.top-o.y),bottom-5-(b.bottom-o.y))}}
 function reset(item){set(item,0,0);item.style.removeProperty('z-index');item.classList.remove('is-dragging','is-repinning')}
 const items=[...stage.querySelectorAll('[data-pin]')];
 for(const item of items){
  const pin=item.querySelector('.pushpin');if(!pin)continue;
  pin.addEventListener('pointerdown',e=>{if(e.button!==0||pinDrag)return;e.preventDefault();e.stopPropagation();const o=offsets(item);pinDrag={id:e.pointerId,item,pin,x:e.clientX,y:e.clientY,ox:o.x,oy:o.y};item.style.zIndex=String(++stack);item.classList.add('is-dragging');pin.setPointerCapture(e.pointerId)});
  pin.addEventListener('pointermove',e=>{if(!pinDrag||e.pointerId!==pinDrag.id)return;e.preventDefault();e.stopPropagation();const d=pinDrag,b=limit(item,d.ox+e.clientX-d.x,d.oy+e.clientY-d.y);set(item,b.x,b.y)});
  const release=e=>{if(e.type==="lostpointercapture"&&e.target!==pin)return;if(!pinDrag||e.pointerId!==pinDrag.id)return;e.stopPropagation();pinDrag=null;item.classList.remove('is-dragging');item.classList.add('is-repinning');setTimeout(()=>item.classList.remove('is-repinning'),420);try{pin.releasePointerCapture(e.pointerId)}catch{}};
  pin.addEventListener('pointerup',release);pin.addEventListener('pointercancel',release);pin.addEventListener('lostpointercapture',release);
  pin.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.stopPropagation();e.preventDefault();if(e.key==='Home'){reset(item);return}const o=offsets(item),n=e.shiftKey?28:12,b=limit(item,o.x+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0),o.y+(e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0));item.style.zIndex=String(++stack);set(item,b.x,b.y)});
 }
 surfaces.forEach(surface=>surface.querySelector('[data-reset]')?.addEventListener('click',()=>surface.querySelectorAll('[data-pin]').forEach(reset)));nav.forEach(b=>b.addEventListener('click',()=>{snap(Number(b.dataset.go));stage.focus({preventScroll:true})}));
 addEventListener('keydown',e=>{if(e.defaultPrevented||e.target.closest('a,button,input,select,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();moveBy(1)}else if(e.key==='ArrowLeft'){e.preventDefault();moveBy(-1)}});
 stage.addEventListener('wheel',e=>{
  if(drag||pinDrag)return;
  const surface=e.target.closest('.cork-surface');if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&surface&&surface.scrollHeight>surface.clientHeight+3)return;
  e.preventDefault();const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY,pixels=delta*(e.deltaMode===1?24:e.deltaMode===2?step:1);
  if(!wheelState){stop();wheelState={from:position};stage.dataset.settled='false'}position=resistance(position+pixels/step);draw();clearTimeout(wheelTimer);
  wheelTimer=setTimeout(()=>{const d=position-wheelState.from,from=wheelState.from;wheelState=null;let end=Math.round(position);if(Math.abs(d)>.14&&end===Math.round(from))end+=Math.sign(d);snap(end)},125);
 },{passive:false});
 function hashIndex(){const id=location.hash.slice(1);const el=id&&document.getElementById(id);return el?Number(el.closest('.slot')?.dataset.boardNumber||1)-1:(id==='work'||id.startsWith('project-')?1:id==='play'?2:0)} function hash(){snap(hashIndex())}
 addEventListener('hashchange',hash);addEventListener('resize',()=>{draw();items.forEach(reset)},{passive:true});reduce.addEventListener('change',()=>{if(!drag&&!wheelState){stop();settled()}});
 target=hashIndex();settled();
})();

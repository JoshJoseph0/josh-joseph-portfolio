'use strict';
(()=>{
 const head=document.querySelector('#about .portrait-head'),svg=head?.querySelector('.portrait-live-eyes'),slot=head?.closest('.slot');
 if(!svg||!slot)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),stage=document.querySelector('#boards');
 const pupils=[...svg.querySelectorAll('.portrait-pupil')],rest={x:29,y:18};
 const eyes=pupils.map((el,i)=>({el,angle:(i?20:21)*Math.PI/180,x:rest.x,y:rest.y,tx:rest.x,ty:rest.y}));
 let frame=0,last=0,blinkTimer=0,blinkEnd=0,pointer=null,tilt=0,targetTilt=0;
 const active=()=>!reduce.matches&&!document.hidden&&slot.getAttribute('aria-hidden')!=='true'&&stage?.dataset.settled==='true';
 function paint(){eyes.forEach(e=>e.el.setAttribute('transform','translate('+e.x.toFixed(2)+' '+e.y.toFixed(2)+')'));head.style.setProperty('--head-tilt',tilt.toFixed(2)+'deg')}
 function tick(now){
  frame=0;if(!active())return;
  const delta=last?Math.min(40,now-last):16;last=now;
  const k=1-Math.exp(-delta/64);
  let moving=false;
  for(const e of eyes){e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;if(Math.abs(e.tx-e.x)+Math.abs(e.ty-e.y)>.15)moving=true;else{e.x=e.tx;e.y=e.ty}}
  tilt+=(targetTilt-tilt)*(1-Math.exp(-delta/135));
  if(Math.abs(targetTilt-tilt)>.025)moving=true;else tilt=targetTilt;
  paint();if(moving)frame=requestAnimationFrame(tick);else last=0;
 }
 function wake(){if(active()&&!frame)frame=requestAnimationFrame(tick)}
 function aim(){
  if(!active()||!pointer)return;
  // Measure the un-tilted article so the head doesn't chase its own geometry.
  const b=head.parentElement.getBoundingClientRect(),dx=pointer.x-(b.left+b.width*.5),dy=pointer.y-(b.top+b.height*.45);
  targetTilt=-Math.max(-1,Math.min(1,dx/Math.max(100,b.width*1.18)))*12;
  const d=Math.hypot(dx,dy),m=Math.min(1,d/Math.max(35,b.width*.58));
  const gx=d>1?dx/d*m*39:0,gy=d>1?dy/d*m*34:0;
  for(const e of eyes){e.tx=gx*Math.cos(e.angle)+gy*Math.sin(e.angle);e.ty=-gx*Math.sin(e.angle)+gy*Math.cos(e.angle)}
  wake();
 }
 function reset(){targetTilt=0;for(const e of eyes){e.tx=rest.x;e.ty=rest.y}wake()}
 function stop(){clearTimeout(blinkTimer);clearTimeout(blinkEnd);blinkTimer=blinkEnd=0;svg.classList.remove('is-blinking');if(frame)cancelAnimationFrame(frame);frame=last=0;tilt=targetTilt=0;for(const e of eyes){e.x=e.tx=rest.x;e.y=e.ty=rest.y}paint()}
 function schedule(){clearTimeout(blinkTimer);if(!active())return;blinkTimer=setTimeout(blink,2600+Math.random()*3300)}
 function blink(){
  if(!active())return;
  svg.classList.add('is-blinking');svg.dataset.blinks=String(Number(svg.dataset.blinks||0)+1);
  clearTimeout(blinkEnd);blinkEnd=setTimeout(()=>{svg.classList.remove('is-blinking');schedule()},330)
 }
 function sync(){if(!active()){stop();return}if(pointer)aim();else reset();if(!blinkTimer&&!blinkEnd)schedule()}
 window.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;pointer={x:e.clientX,y:e.clientY};aim()},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{pointer=null;reset()});
 window.addEventListener('blur',()=>{pointer=null;reset()});
 document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
 new MutationObserver(sync).observe(slot,{attributes:true,attributeFilter:['aria-hidden']});
 if(stage)new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-settled']});
 // The existing nearby sticker is still draggable; the eyes themselves are decorative.
 paint();sync();
})();

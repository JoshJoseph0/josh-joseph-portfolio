'use strict';
(()=>{
 const nav=document.querySelector('.site-nav,.case-header,body.lab-page>.header');
 if(!nav)return;
 let queued=false;
 const coloured='.intro-v2,.work-cover,.lab-panel,.world-collection,.site-contact,.case-footer';
 function update(){
  queued=false;
  const r=nav.getBoundingClientRect();
  if(r.bottom<=0||r.top>=innerHeight)return;
  const hit=document.elementFromPoint(innerWidth*.5, Math.min(innerHeight-1,Math.max(0,r.bottom+8)));
  const tone=hit?.closest('.pinboard,.board-continuation,.home-lab')?'rose':hit?.closest(coloured)?'cream':'orange';
  if(nav.dataset.tone!==tone)nav.dataset.tone=tone;
 }
 function tick(){if(!queued){queued=true;requestAnimationFrame(update);}}
 addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick,{passive:true});
 addEventListener('pageshow',tick);
 document.addEventListener('portfolio:frame',update);
 document.fonts.ready.then(tick);tick();
})();

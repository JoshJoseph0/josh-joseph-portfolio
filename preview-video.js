'use strict';
// One silent preview when visible. Never play on reduced motion or data saving;
// controls work for everyone, and playback stops when it leaves the screen.
(()=>{
  const videos=[...document.querySelectorAll('video.in-view-demo')];
  if(!videos.length||!('IntersectionObserver'in window))return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const played=new WeakSet();
  const reduced=()=>motion.matches||document.documentElement.dataset.reducedMotion==='true'||document.querySelector('.world-motion[aria-pressed="true"]')!==null;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const v=entry.target;
      if(!entry.isIntersecting||entry.intersectionRatio<.6){v.pause();continue;}
      if(!reduced()&&!navigator.connection?.saveData&&!played.has(v)){
        played.add(v);v.muted=true;v.play().catch(()=>{});
      }
    }
  },{threshold:.6});
  videos.forEach(v=>observer.observe(v));
  motion.addEventListener('change',()=>{if(reduced())videos.forEach(v=>v.pause())});
  document.addEventListener('motionpreference',()=>{if(reduced())videos.forEach(v=>v.pause())});
  document.querySelectorAll('.world-motion').forEach(button=>button.addEventListener('click',()=>requestAnimationFrame(()=>{if(reduced())videos.forEach(v=>v.pause())})));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)videos.forEach(v=>v.pause())});
})();

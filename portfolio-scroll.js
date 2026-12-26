'use strict';
(()=>{
 const root=document.documentElement,motion=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
 let lenis=null,keyboard=false;
 const off=()=>motion.matches||root.dataset.reducedMotion==='true'||keyboard||!fine.matches||!window.Lenis;
 function sync(){
  if(off()){if(lenis){lenis.destroy();lenis=null;}root.dataset.scrollEngine='native';return;}
  if(!lenis){
   lenis=new Lenis({autoRaf:true,lerp:.19,smoothWheel:true,syncTouch:false,wheelMultiplier:1.18,anchors:false,stopInertiaOnNavigate:true,prevent:node=>node instanceof Element&&!!node.closest('dialog,input,textarea,select,[data-lenis-prevent]')});
   root.dataset.scrollEngine='lenis';
  }
 }
 window.portfolioScrollTo=(top,immediate=false)=>{
  if(lenis)lenis.scrollTo(Math.max(0,top),{immediate:immediate||off(),force:true});
  else window.scrollTo({top:Math.max(0,top),behavior:immediate||off()?'instant':'smooth'});
 };
 motion.addEventListener('change',sync);fine.addEventListener('change',sync);document.addEventListener('motionpreference',sync);
 document.addEventListener('keydown',e=>{if(['Tab','PageDown','PageUp','Home','End','ArrowDown','ArrowUp',' '].includes(e.key)&&!keyboard&&!e.target.closest('input,textarea,select,button')){keyboard=true;sync();}},true);
 document.addEventListener('pointerdown',()=>{if(keyboard){keyboard=false;sync();}},true);
 addEventListener('wheel',()=>{if(keyboard){keyboard=false;sync();}},{passive:true,capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)lenis?.stop();else lenis?.start();});
 addEventListener('pageshow',()=>{sync();lenis?.resize();lenis?.start();});
 addEventListener('pagehide',()=>lenis?.stop());
 sync();
})();

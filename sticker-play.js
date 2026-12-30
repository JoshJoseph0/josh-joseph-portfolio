'use strict';
(()=>{
 const art=document.querySelector('.name-art'),name=art?.querySelector('.studio-name'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const fit=()=>{
  if(!art||!name||art.clientHeight<20)return;
  art.style.setProperty('--name-size',Math.floor(art.clientHeight*.61)+'px');
  const groups=[...name.querySelectorAll('.letter-group')];
  for(const g of groups)g.style.transform='none';
  const longest=Math.max(1,...groups.map(g=>g.scrollWidth));
  const scale=Math.min(1.08,art.clientWidth/longest);
  groups.forEach(g=>g.style.transform=`scaleX(${scale})`);
 };
 if(art){new ResizeObserver(fit).observe(art);document.fonts.ready.then(fit);fit();}
 const pulseLetter=el=>{if(reduce.matches)return;el.classList.add('is-pressed');clearTimeout(el._bounce);el._bounce=setTimeout(()=>el.classList.remove('is-pressed'),170)};
 document.querySelectorAll('.name-letter').forEach(el=>{
  el.addEventListener('click',()=>pulseLetter(el));
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pulseLetter(el)}});
 });
 const easing='cubic-bezier(.22,1,.36,1)';
 const anim=(el,keyframes,duration=520,ease=easing)=>{
  if(!el||reduce.matches)return;
  el.getAnimations().forEach(a=>a.cancel());
  el.animate(keyframes,{duration,easing:ease,fill:'none'});
 };
 const tr=(...values)=>values.map(transform=>({transform}));
 const opacity=(...values)=>values.map(opacity=>({opacity}));
 const effects={
  sun:(r,a,s)=>anim(r,tr('rotate(0)','rotate(220deg)','rotate(360deg)'),850),
  moon:(r,a,s)=>anim(r,[{transform:'scale(1)',opacity:1},{transform:'scale(1.6) rotate(45deg)',opacity:.2},{transform:'scale(.75) rotate(90deg)',opacity:1},{transform:'scale(1)'}],760),
  saturn:(r,a,s)=>anim(r,tr('rotate(0) scaleY(1)','rotate(-28deg) scaleY(.72)','rotate(18deg) scaleY(1.1)','rotate(0) scaleY(1)'),700),
  vinyl:(r,a,s)=>anim(r,tr('rotate(0)','rotate(720deg)'),1050,'cubic-bezier(.13,.55,.3,1)'),
  bolt:(r,a,s)=>{anim(r,tr('translateX(0)','translateX(-7px) skewX(-14deg)','translateX(8px) skewX(14deg)','translateX(-4px)','translateX(0)'),350,'linear');anim(a,opacity(1,0,1,0,1),420,'steps(4,end)')},
  code:(r,a,s)=>{anim(r,tr('scaleX(1)','scaleX(1.4)','scaleX(.85)','scaleX(1)'),520);anim(a,tr('rotate(0)','rotate(30deg)','rotate(-15deg)','rotate(0)'),520)},
  flower:(r,a,s)=>anim(r,tr('rotate(0) scale(1)','rotate(90deg) scale(1.1)','rotate(190deg) scale(.95)','rotate(360deg) scale(1)'),850),
  wink:(r,a,s)=>anim(r,tr('scaleY(1)','scaleY(.08)','scaleY(.08)','scaleY(1)'),470),
  eyes:(r,a,s)=>anim(r,tr('translate(0,0)','translate(-8px,-5px)','translate(7px,4px)','translate(0,0)'),600),
  butterfly:(r,a,s)=>{anim(r,tr('scaleX(1)','scaleX(.28)','scaleX(1)','scaleX(.35)','scaleX(1)'),640,'ease-in-out');anim(a,tr('scaleX(1)','scaleX(.28)','scaleX(1)','scaleX(.35)','scaleX(1)'),640,'ease-in-out')},
  coffee:(r,a,s)=>anim(r,[{transform:'translateY(0)',opacity:1},{transform:'translateY(-14px) scaleX(1.15)',opacity:0},{transform:'translateY(5px)',opacity:0},{transform:'translateY(0)',opacity:1}],900),
  rocket:(r,a,s)=>{anim(r,tr('translate(0,0)','translate(-3px,4px) rotate(-6deg)','translate(7px,-35px) rotate(10deg)','translate(0,0)'),800);anim(a,[{transform:'scaleY(1)',opacity:1},{transform:'scaleY(1.8)',opacity:1},{transform:'scaleY(.3)',opacity:0},{transform:'scaleY(1)',opacity:1}],800)},
  floppy:(r,a,s)=>anim(r,tr('translateX(0)','translateX(14px)','translateX(14px)','translateX(0)'),720),
  cassette:(r,a,s)=>{anim(r,tr('rotate(0)','rotate(540deg)'),850,'linear');anim(a,tr('rotate(0)','rotate(-540deg)'),850,'linear')},
  camera:(r,a,s)=>{anim(r,tr('scale(1)','scale(.62)','scale(1.12)','scale(1)'),400);anim(a,[{transform:'scale(1)',opacity:1},{transform:'scale(1.9)',opacity:1},{transform:'scale(.4)',opacity:0},{transform:'scale(1)',opacity:1}],550)},
  brush:(r,a,s)=>{anim(r,tr('translate(0,0)','translate(-10px,9px) rotate(-12deg)','translate(14px,-3px) rotate(13deg)','translate(0,0)'),750);anim(a,[{opacity:0,transform:'scaleX(.05)'},{opacity:1,transform:'scaleX(1.1)'},{opacity:1,transform:'scaleX(1)'},{opacity:1,transform:'scaleX(1)'}],750)},
  star:(r,a,s)=>anim(r,tr('rotate(0) scale(1)','rotate(-28deg) scale(1.18)','rotate(370deg) scale(.93)','rotate(360deg) scale(1)'),750),
  plane:(r,a,s)=>{anim(r,tr('translate(0,0)','translate(-8px,4px) rotate(-7deg)','translate(25px,-24px) rotate(-12deg)','translate(0,0)'),800);anim(a,opacity(1,.1,1),700)},
  cherry:(r,a,s)=>anim(r,tr('rotate(0)','rotate(-22deg)','rotate(22deg)','rotate(-10deg)','rotate(0)'),700,'ease-in-out'),
  checker:(r,a,s)=>anim(r,tr('perspective(150px) rotateY(0)','perspective(150px) rotateY(180deg)','perspective(150px) rotateY(360deg)'),650),
  heart:(r,a,s)=>anim(r,tr('scale(1)','scale(1.22)','scale(.94)','scale(1.14)','scale(1)'),560,'ease-in-out'),
  ufo:(r,a,s)=>{anim(r,tr('translateY(0)','translateY(-10px) rotate(-5deg)','translateY(-6px) rotate(5deg)','translateY(0)'),750);anim(a,[{opacity:.1,transform:'scaleX(.2)'},{opacity:1,transform:'scaleX(1.25)'},{opacity:.4,transform:'scaleX(1)'},{opacity:1,transform:'scaleX(1)'}],750)},
  sparkle:(r,a,s)=>anim(r,[{transform:'scale(1) rotate(0)',opacity:1},{transform:'scale(.25) rotate(40deg)',opacity:.4},{transform:'scale(1.6) rotate(90deg)',opacity:1},{transform:'scale(1) rotate(0)',opacity:1}],650),
  make:(r,a,s)=>{anim(r,tr('scale(1)','scaleX(1.12) scaleY(.8)','scaleX(.9) scaleY(1.18)','scale(1)'),550);anim(a,tr('rotate(0)','rotate(180deg) scale(1.4)','rotate(360deg)'),550)},
  whatif:(r,a,s)=>anim(r,tr('rotate(0)','rotate(-14deg) translateY(-8px)','rotate(16deg) translateY(-14px)','rotate(0) translateY(0)'),720),
  keyboard:(r,a,s)=>{if(!r)return;[...r.children].forEach((key,i)=>{if(reduce.matches)return;key.getAnimations().forEach(q=>q.cancel());key.animate([{transform:'translateY(0)',filter:'brightness(1)'},{transform:'translateY(3px) scaleY(.7)',filter:'brightness(1.6)'},{transform:'translateY(0)',filter:'brightness(1)'}],{duration:250,delay:i*28,easing:'ease-in-out'})})}
 };
 function run(button){
  const svg=button.querySelector('svg'),r=svg.querySelector('.react')||svg,a=svg.querySelector('.aux');
  button.dataset.activated='true';clearTimeout(button._effectTimer);button._effectTimer=setTimeout(()=>delete button.dataset.activated,1100);
  if(reduce.matches)return;
  button._squash?.cancel();
  button._squash=button.animate([{scale:'1'},{scale:'1.14 .86'},{scale:'.93 1.09'},{scale:'1.035 .97'},{scale:'1'}],{duration:520,easing:'cubic-bezier(.22,.8,.35,1)',fill:'none'});
  const effect=effects[button.dataset.effect];if(effect)effect(r,a,svg);
  button.dataset.playCount=String(Number(button.dataset.playCount||0)+1);
 }
 document.querySelectorAll('.studio-sticker').forEach(button=>{
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')run(button)});
  button.addEventListener('click',()=>run(button));
 });
})();

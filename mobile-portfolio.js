'use strict';
// Show a representative set before asking a phone visitor to scroll through all 121.
(()=> {
 const media=matchMedia('(max-width:720px)');
 const groups=[];
 const create=(grid,cardSelector,limit,label)=>{
  if(!grid)return;
  const cards=[...grid.querySelectorAll(':scope > '+cardSelector)];
  if(cards.length<=limit)return;
  let expanded=false;
  const button=document.createElement('button');
  button.className='mobile-collection-more';button.type='button';
  if(!grid.id)grid.id='mobile-collection-'+groups.length;
  button.setAttribute('aria-controls',grid.id);
  grid.after(button);
  const isEarly=grid.classList.contains('lab-grid');
  const filterOn=()=>isEarly&&(!!document.querySelector('#experiment-search')?.value.trim()||document.querySelector('[data-filter][aria-pressed=true]')?.dataset.filter!=='All');
  const refresh=()=>{
   const showAll=!media.matches||expanded||filterOn();
   cards.forEach((card,i)=>card.classList.toggle('mobile-preview-hidden',!showAll&&i>=limit));
   button.hidden=!media.matches||filterOn();
   button.setAttribute('aria-expanded',String(showAll));
   button.innerHTML=expanded?'Show fewer '+label+' <span aria-hidden="true">↑</span>':'See all '+cards.length+' '+label+' <span aria-hidden="true">↓</span>';
  };
  button.addEventListener('click',()=>{
   expanded=!expanded;refresh();
   if(expanded){cards[limit].scrollIntoView({block:'start',behavior:'instant'});cards[limit].setAttribute('tabindex','-1');cards[limit].focus({preventScroll:true});}
   else{button.scrollIntoView({block:'nearest',behavior:'instant'});}
  });
  groups.push({grid,cards,refresh,expand:()=>{expanded=true;refresh();}});
  refresh();
  if(isEarly){
   document.querySelector('#experiment-search')?.addEventListener('input',refresh);
   document.querySelectorAll('[data-filter],.clear-experiments,.reset-experiments').forEach(b=>b.addEventListener('click',refresh));
  }
 };
 function reveal(hash,scroll=false){
  try{const t=document.getElementById(decodeURIComponent(hash.slice(1)));if(!t)return;
   const group=groups.find(g=>g.cards.some(c=>c===t||c.contains(t)));
   if(group){if(group.cards.some(c=>(c===t||c.contains(t))&&c.classList.contains('mobile-preview-hidden')))group.expand();if(scroll)requestAnimationFrame(()=>t.scrollIntoView({block:'start',behavior:'instant'}));}
  }catch{}
 }
 function init(){
  document.querySelectorAll('.study-grid').forEach(g=>create(g,'.study-card',3,'studies'));
  document.querySelectorAll('.world-grid').forEach(g=>create(g,'.world-card',4,'sketches'));
  document.querySelectorAll('.lab-grid').forEach(g=>create(g,'.lab-card',6,'early interactions'));
  media.addEventListener('change',()=>groups.forEach(g=>g.refresh()));
  addEventListener('hashchange',()=>reveal(location.hash,true));
  // Capture before the portfolio's anchor handling calculates the target's position.
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)reveal(a.hash);},true);
  reveal(location.hash,true);
 }
 if(document.readyState==='complete')init();else addEventListener('DOMContentLoaded',init,{once:true});
})();

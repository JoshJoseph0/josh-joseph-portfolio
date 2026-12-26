'use strict';
(()=>{
 const root=document.documentElement,home=!!document.querySelector('.project-list'),motion=matchMedia('(prefers-reduced-motion: reduce)'),key='jj-project-transition';
 const stored=()=>{try{return sessionStorage.getItem(key)}catch{return null}};
 const set=id=>{try{sessionStorage.setItem(key,id)}catch{}};
 const mark=id=>{
  if(!home)return;
  document.querySelectorAll('.project-name').forEach(n=>n.style.viewTransitionName='');
  if(!id)return;
  const row=document.getElementById('project-'+id);
  if(row){const h=row.querySelector('.project-name');if(h)h.style.viewTransitionName='selected-project';}
 };
 mark(stored());
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[data-project],a[data-return-project]');
  if(!link||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
  const id=link.dataset.project||link.dataset.returnProject;set(id);mark(id);
  if(motion.matches||root.dataset.reducedMotion==='true')return;
  if('onpageswap' in window&&!matchMedia('(max-width:700px)').matches)return;
  // Fallback for browsers without cross-document view transitions: fast fade with a reliable native link.
  e.preventDefault();document.body.classList.add('page-leaving');setTimeout(()=>location.assign(link.href),150);
 });
 // Cross-document animation is optional: a browser may reject it after a resize or state change.
 const settle=e=>{const t=e.viewTransition;if(t){t.ready?.catch(()=>{});t.finished?.catch(()=>{});t.updateCallbackDone?.catch(()=>{});}};
 addEventListener('pageswap',e=>{settle(e);
  const u=e.activation?.entry?.url;if(!u||!home)return;
  const path=new URL(u).pathname.replace(/\/$/,'');
  const link=[...document.querySelectorAll('a[data-project]')].find(a=>new URL(a.href).pathname.replace(/\/$/,'')===path);
  mark(link?.dataset.project||stored());
 });
 addEventListener('pagereveal',e=>{settle(e);mark(stored());});
 addEventListener('pageshow',()=>{document.body.classList.remove('page-leaving');mark(stored());});
})();

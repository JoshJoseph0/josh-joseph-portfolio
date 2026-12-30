'use strict';
(()=>{
 const hero=document.querySelector('#intro'),name=hero.querySelector('.massive-name'),stage=document.querySelector('.studio-stage'),letters=[...name.querySelectorAll('.letter')],reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const measure=document.createElement('canvas').getContext('2d'),paper=hero.querySelector('.paper-surface');
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 function fit(){
  const board=stage.querySelector('.title-cork').getBoundingClientRect(),row=name.querySelector('.name-row');
  if(board.width<10||board.height<10)return;
  const family=getComputedStyle(name).fontFamily;measure.font=`700 100px ${family}`;
  const widest=Math.max(...[...name.querySelectorAll('.name-row')].map(row=>[...row.querySelectorAll('.letter-face')].reduce((n,e)=>n+measure.measureText(e.textContent).width+.5,0)));
  const fs=Math.min((board.width-(innerWidth<600?28:Math.max(38,board.width*.07)))*100/widest,board.height*.9);
  hero.style.setProperty('--fit-size',fs+'px');
  const rh=row.getBoundingClientRect().height;measure.font=`700 ${fs}px ${family}`;
  const ms=letters.map(e=>measure.measureText(e.textContent)),asc=Math.max(...ms.map(m=>m.actualBoundingBoxAscent)),desc=Math.max(...ms.map(m=>m.actualBoundingBoxDescent)),fa=ms[0].fontBoundingBoxAscent,fd=ms[0].fontBoundingBoxDescent;
  const baseline=(rh-fa-fd)/2+fa,center=baseline+(desc-asc)/2,stretch=Math.min(4.0,(rh-4)/Math.max(1,asc+desc));
  hero.style.setProperty('--glyph-stretch',stretch);
  hero.style.setProperty('--glyph-offset',(-(center-rh/2)*stretch)+'px');
 }
 function paint(target,r=hero.getBoundingClientRect()){
  const fs=parseFloat(getComputedStyle(name).fontSize);target.font=`700 ${fs}px ${getComputedStyle(name).fontFamily}`;target.textBaseline='alphabetic';
  for(const el of letters){
   const face=el.querySelector('.letter-face'),s=getComputedStyle(face),rr=el.getBoundingClientRect(),x=rr.left-r.left,y=rr.top-r.top,m=target.measureText(face.textContent),ln=parseFloat(s.lineHeight),base=(ln-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent;
   const tr=new DOMMatrixReadOnly(s.transform==='none'?undefined:s.transform),[ox,oy]=s.transformOrigin.split(' ').map(parseFloat);
   target.save();target.translate(x+ox,y+oy);target.transform(tr.a,tr.b,tr.c,tr.d,tr.e,tr.f);target.translate(-ox,-oy);target.fillStyle=s.getPropertyValue('--letter-paper').trim()||'#f8edce';target.fillText(face.textContent,0,base);target.restore();
  }
  // Thin paper-overlap seams and a few tiny fibres clipped to the actual
  // cut-out shapes. Same texture is sampled for the floor fragments.
  target.save();target.globalCompositeOperation='source-atop';target.strokeStyle='#6b48311b';target.lineWidth=.7;
  for(let y=19;y<r.height;y+=29){target.beginPath();target.moveTo(0,y);target.lineTo(r.width,y+.35);target.stroke();}
  target.strokeStyle='#fffef068';target.lineWidth=.7;
  for(let y=20;y<r.height;y+=29){target.beginPath();target.moveTo(0,y);target.lineTo(r.width,y+.3);target.stroke();}
  target.strokeStyle='#745f3e11';for(let x=27;x<r.width;x+=63){target.beginPath();target.moveTo(x,0);target.lineTo(x+.5,r.height);target.stroke();}
  target.restore();
 }
 function refreshPaper(){
  const was=hero.classList.contains('is-squashing'),x=hero.style.getPropertyValue('--squash-x'),y=hero.style.getPropertyValue('--squash-y'),state=hero.dataset.repairState;
  hero.classList.remove('is-squashing');hero.style.setProperty('--squash-x','1');hero.style.setProperty('--squash-y','1');hero.dataset.repairState='intact';
  fit();if(!paper)return;const rect=hero.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.6);
  // Resize the backing store, then draw at CSS-pixel coordinates.
  paper.width=Math.round(rect.width*d);paper.height=Math.round(rect.height*d);const c=paper.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,rect.width,rect.height);paint(c,rect);hero.dataset.paperReady='true';hero.dataset.repairState=state||'intact';hero.style.setProperty('--squash-x',x||'1');hero.style.setProperty('--squash-y',y||'1');hero.classList.toggle('is-squashing',was);
 }
 window.NameGeometry={fit,paint};
 document.fonts.ready.then(refreshPaper);let sizeTimer=0;addEventListener('resize',()=>{clearTimeout(sizeTimer);sizeTimer=setTimeout(refreshPaper,60)},{passive:true});
 function visibleRepair(){stage.dataset.repairOverlay=String(hero.dataset.repairState==='shattered'&&Number(stage.dataset.workProgress||0)<.29);}
 new MutationObserver(visibleRepair).observe(hero,{attributes:true,attributeFilter:['data-repair-state']});new MutationObserver(visibleRepair).observe(stage,{attributes:true,attributeFilter:['data-work-progress']});

 // The laptop is a genuine project preview, not a decorative mock monitor.
 // The same preview is used at the beginning of the camera zoom, then the
 // existing project page is loaded unchanged in the full-size reading view.
 const screen=document.querySelector('.laptop-screen'),preview=screen.querySelector('.laptop-preview'),caption=screen.querySelector('.laptop-preview-caption'),viewer=document.querySelector('.laptop-viewer'),win=viewer.querySelector('.laptop-viewer-window'),iframe=viewer.querySelector('iframe'),close=viewer.querySelector('.laptop-close'),openTab=viewer.querySelector('.laptop-open-tab'),viewerTitle=viewer.querySelector('.laptop-viewer-title');
 const selector='.project-link,.experiment-link,.archive-links a,.archive-ticket>a,.collection-shortcuts a';
 const projectImages={
  'afterlight/':'assets/process/afterlight-desktop.webp','everyone-seems-to-be-fine/':'assets/process/story-cover.webp','jarvis/':'assets/midnight.png','plant-swap/':'assets/mockups/plant-source.webp','six-million-memorial/':'assets/mockups/memorial-source.webp','home-start/':'assets/home-start-site.png','ardia/':'assets/mockups/ardia.webp','ai-behaviour/':'assets/mockups/behaviour.webp','playground/':'assets/studio/previews/study-type-maker.webp'
 };
 let selected=null,returnFocus=null,scrollBefore=0,opening=false,closing=false,ownsHistory=false;
 function evidence(a){
  const card=a.closest('[data-pin]'),url=new URL(a.href,location.href),title=(a.querySelector('h3')?.textContent||card?.querySelector('h3')?.textContent||a.textContent).replace('↗','').replace(/\s+/g,' ').trim();
  const imgs=a.querySelectorAll('img'),img=imgs.length?(url.pathname.endsWith('/crft/')?imgs[imgs.length-1]:imgs[0]).getAttribute('src'):projectImages[a.getAttribute('href').split('#')[0]];
  return {title,url:url.href,img:img||null};
 }
 function showPreview(a){if(!a)return;selected=evidence(a);if(selected.img){preview.src=selected.img;preview.alt=selected.title+' preview';preview.hidden=false;}else{preview.hidden=true;}caption.textContent=selected.title;caption.hidden=false;stage.dataset.laptopPreview=String(!!selected.img);screen.dataset.project=selected.title;}
 document.querySelectorAll(selector).forEach(a=>{a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showPreview(a)});a.addEventListener('focus',()=>showPreview(a));a.addEventListener('pointerdown',()=>showPreview(a),{passive:true});});
 function initialTransform(){const r=screen.getBoundingClientRect(),w=win.offsetWidth||innerWidth,h=win.offsetHeight||innerHeight;return `translate(${r.x}px,${r.y}px) scale(${r.width/w},${r.height/h})`;}
 function zoom(opening){const start=initialTransform(),end='translate(0px,0px) scale(1,1)';if(reduce.matches)return Promise.resolve();return win.animate(opening?[{transform:start,borderRadius:'3px',opacity:.85},{transform:end,borderRadius:'12px',opacity:1}]:[{transform:end,borderRadius:'12px',opacity:1},{transform:start,borderRadius:'3px',opacity:.85}],{duration:opening?620:470,easing:'cubic-bezier(.22,.82,.25,1)',fill:'both'}).finished.catch(()=>{});}
 function openProject(a){
  if(opening||viewer.open)return;showPreview(a);if(!selected)return;
  opening=true;returnFocus=a;scrollBefore=scrollY;ownsHistory=true;
  viewerTitle.textContent=selected.title;openTab.href=selected.url;iframe.title=selected.title+' case study';iframe.src=selected.url;
  // Maintain existing routes for direct visits and support browser Back.
  const p=new URL(location.href);p.searchParams.set('project',new URL(selected.url).pathname.split('/').filter(Boolean).at(-1));history.pushState({classroomLaptop:true},'',p);
  viewer.showModal();viewer.dataset.state='zooming-in';document.documentElement.classList.add('classroom-viewing');
  zoom(true).then(()=>{opening=false;if(viewer.open){viewer.dataset.state='open';win.getAnimations().forEach(a=>a.cancel());close.focus({preventScroll:true});}});
 }
 function closeViewer({pop=false}={}){
  if(!viewer.open||closing)return;closing=true;opening=false;viewer.dataset.state='zooming-out';win.getAnimations().forEach(a=>a.cancel());zoom(false).then(()=>{
   viewer.close();win.getAnimations().forEach(a=>a.cancel());iframe.src='about:blank';document.documentElement.classList.remove('classroom-viewing');closing=false;viewer.dataset.state='closed';
   if(ownsHistory&&!pop){ownsHistory=false;history.back();}else ownsHistory=false;
   scrollTo({top:scrollBefore,behavior:'instant'});returnFocus?.focus({preventScroll:true});returnFocus=null;
  });
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest(selector);if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.startsWith(new URL('.',location.href).pathname))return;
  e.preventDefault();openProject(a);
 });
 close.addEventListener('click',()=>closeViewer());viewer.addEventListener('cancel',e=>{e.preventDefault();closeViewer()});
 addEventListener('popstate',()=>{if(viewer.open)closeViewer({pop:true})});
 iframe.addEventListener('load',()=>{
  try{const doc=iframe.contentDocument;if(!doc)return;doc.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(a.href,iframe.contentWindow.location.href),base=new URL('.',location.href);if(u.origin===base.origin&&(u.pathname===base.pathname||u.pathname===base.pathname+'index.html')){e.preventDefault();closeViewer();}},{capture:true});doc.addEventListener('keydown',e=>{if(e.key==='Escape')closeViewer()});}catch{}
 });

 // An actual responsive cord: pull continuously to scrub the document and
 // swing laterally as a damped pendulum. Releasing gives a short elastic
 // downward overshoot, then the cord returns to the exact scroll position.
 const range=document.querySelector('#rope-range'),rope=document.querySelector('.rope-scroll'),track=document.querySelector('.rope-track'),handle=document.querySelector('.old-pull');
 let dragging=null,angle=0,angleV=0,extra=0,extraV=0,targetAngle=0,targetExtra=0,last=0,raf=0;
 function drawSpring(now){
  raf=0;if(reduce.matches){rope.style.setProperty('--rope-angle','0deg');rope.style.setProperty('--rope-extra','0px');return}
  const dt=Math.min(.035,last?(now-last)/1000:.016);last=now;
  const rest=dragging?targetAngle:0,stretch=dragging?targetExtra:0;
  angleV+=( (rest-angle)*50-angleV*9)*dt;angle+=angleV*dt;
  extraV+=( (stretch-extra)*94-extraV*11)*dt;extra+=extraV*dt;
  if(Math.abs(angle)+Math.abs(angleV)+Math.abs(extra)+Math.abs(extraV)<.12&&!dragging){angle=extra=0;last=0;}else requestSpring();
  rope.style.setProperty('--rope-angle',angle.toFixed(2)+'deg');rope.style.setProperty('--rope-extra',extra.toFixed(2)+'px');
 }
 function requestSpring(){if(!raf)raf=requestAnimationFrame(drawSpring);}
 function scrub(y){
  const r=range.getBoundingClientRect(),p=clamp((y-r.top-28)/(r.height-56));range.value=String(Math.round(p*1000));range.dispatchEvent(new Event('input',{bubbles:true}));
 }
 function down(e){
  if(e.button!==0||dragging||reduce.matches)return;
  e.preventDefault();const r=range.getBoundingClientRect(),center=r.top+28+(r.height-56)*(Number(range.value)/1000);
  dragging={id:e.pointerId,x:e.clientX,y:e.clientY,lastY:e.clientY,lastT:performance.now(),offset:Math.abs(e.clientY-center)<37?e.clientY-center:0};targetAngle=0;targetExtra=0;range.setPointerCapture(e.pointerId);scrub(e.clientY-dragging.offset);requestSpring();
 }
 range.addEventListener('pointerdown',down);handle.addEventListener('pointerdown',down);
 range.addEventListener('pointermove',e=>{
  if(!dragging||e.pointerId!==dragging.id)return;e.preventDefault();const now=performance.now(),velocity=(e.clientY-dragging.lastY)/Math.max(9,now-dragging.lastT);
  const length=Math.max(80,e.clientY+50);targetAngle=clamp(-(e.clientX-dragging.x)/length*62,-23,23);targetExtra=clamp(Math.abs(velocity)*8+(e.clientY-dragging.y)*.018,-5,17);
  dragging.lastY=e.clientY;dragging.lastT=now;scrub(e.clientY-dragging.offset);requestSpring();
 },{passive:false});
 function release(e){if(!dragging||e.pointerId!==dragging.id)return;dragging=null;targetAngle=0;targetExtra=0;extraV+=136;angleV+=angle*.8;try{range.releasePointerCapture(e.pointerId)}catch{}requestSpring();}
 range.addEventListener('pointerup',release);range.addEventListener('pointercancel',release);range.addEventListener('lostpointercapture',release);
 // Idle movement is tiny, so the cord feels suspended without drifting out of its hit area.
 if(!reduce.matches){setInterval(()=>{if(!dragging&&!raf&&!viewer.open&&!document.hidden){angleV=(Math.random()-.5)*3;requestSpring()}},2200)}
})();

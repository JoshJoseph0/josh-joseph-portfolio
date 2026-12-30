(function buildLab(){
"use strict";
const afterlight=[
["Planetary Orbit","Change the orbital paths around a shared world.","orbit"],["Debt Ledger","Recalculate a fictional planet's outstanding balance.","debt"],["Deep-Space Receiver","Tune an imagined transmission from a distant settlement.","signal"],["Evidence Constellation","Reorganise clues into different relationships.","evidence"],["Orbital Weather","Explore simulated pressure readings around the planet.","climate"],["Archive Terminal","Decode fragments in a fictional corporate archive.","terminal"],["Sector Census","Reallocate population blocks across a scanned sector.","city"],["Signal Interference","Bring a garbled transmission into focus.","distortion"],["The Last Ping","Trace a missing communication through time.","chronicle"],["Surface Scanner","Reveal an evolving scan of a planet's grid.","scan"],["Discovery Registry","Reorder catalogued findings into a different index.","register"],["Taxation Model","Compare competing fictional planetary balances.","telemetry"],["Witness Graph","Arrange testimony around a central anomaly.","topology"],["Atmosphere Readout","Change simulated readings in a sensor panel.","sampler"],["Restricted Area","Move a scanning window across an unmapped sector.","locator"],["Data Corruption","Resequence damaged blocks of archival data.","matrix"],["Planetary Rings","Explore layers of the globe from above.","radar"],["Black-Box Playback","Scrub through the shape of an unknown signal.","waveform"],["Ethics Compass","Rotate an unresolved decision between competing claims.","ethics"],["Archive Decay","Watch order gradually give way to noise.","archive"],["Starlight Atlas","Remap a tiny astronomical index.","index"],["Node Relay","Reroute a packet across a fictional comms network.","relay"],["Surface Heat Map","Transform a square-grid thermal trace.","heat"],["Extraction Zones","Compare resource extraction across the surface.","map"],["Incident Flags","Shift warning thresholds in a monitoring dashboard.","alert"],["Decoding Glyphs","Translate fictional symbols into structured labels.","glyph"],["Quantum Checksum","See how small changes alter a checksum visualisation.","checksum"],["Planet Coordinates","Move a locator over a gridded world.","flag"],["Sensor Timeline","Replay a series of intermittent sensor spikes.","phases"],["Disputed Ownership","Recompose a divided map of corporate control.","ownership"]
];
const crft=[
["Half-Vinyl","Move the needle around a graphic record.","vinyl"],["Acid-Type Poster","Rearrange monumental lettering into a fresh poster.","poster"],["Bassline Blocks","Push rectangular stacks into a rhythm.","blocks"],["Brutalist Wave","Stretch a waveform across a rigid grid.","wave"],["Stokes Croft Ticker","Recompose a striking typographic marquee.","marquee"],["Type Compression","Make oversized type refuse to fit its frame.","typography"],["Hard-Cut Columns","Carve an unforgiving geometric page layout.","stripes"],["Soundcheck Grid","Reorder a graphic equaliser as modular blocks.","eql"],["Xerox Dots","Move the density of a print-style halftone.","halftone"],["Torn Poster","Stack overlapping graphic cuts and type.","slice"],["Entry Ticket","Rebuild a high-contrast gig ticket.","ticket"],["Record Grooves","Explore concentric black vinyl geometry.","grooves"],["Acid Barcodes","Regenerate a striped visual identity.","barcode"],["Off-Register Print","Shift two typographic layers out of alignment.","offset"],["Venue Stamp","Reposition a gigantic CRFT identity stamp.","stamp"],["Modular Stage","Shuffle a floor plan into different event layouts.","modular"],["Crowd Counter","Regroup abstract dots around an invisible stage.","dots"],["Poster Wall","Compose editorial tiles and a huge headline.","grid"],["Speaker Stack","Arrange heavy rectangular speaker forms.","deck"],["Afterparty Repeat","Build a typographic wall from repetition.","repeat"]
];
const all=[...afterlight.map((x,i)=>({id:"al-"+(i+1),theme:"afterlight",label:x[0],desc:x[1],type:x[2],order:i+1})),...crft.map((x,i)=>({id:"crft-"+(i+1),theme:"crft",label:x[0],desc:x[1],type:x[2],order:i+1}))];
const featuredIds=new Set(["crft-1","crft-2","al-4","al-10"]);
const labActions={"crft-1":{label:"Groove density",button:"Reset",reset:true,title:"Vinyl grooves",description:"Change how tightly the rings are spaced."},"crft-2":{label:"Type scale",button:"Reset",reset:true,title:"Acid-type poster",description:"Change the size and angle of one line of type."},"al-4":{label:"Link offset",button:"New layout",description:"Explore how the same fictional clues can connect differently."},"al-10":{label:"Scan threshold",button:"New scan",description:"Move your pointer across the grid and change the simulated detection threshold."}};
const decks=document.querySelectorAll("[data-world-grid]");
if(!decks.length)return;
const themePal={
afterlight:{bg:"#0f1a17",fg:"#c1f6ce",sub:"#669a82",accent:"#e0c67d",shadow:"#385c4e"},
crft:{bg:"#eaff36",fg:"#111111",sub:"#474a18",accent:"#f15b2b",shadow:"#a7ac31"}
};
const states=[],reduced=window.matchMedia("(prefers-reduced-motion: reduce)"),mobile=window.matchMedia("(max-width: 900px) and (pointer: coarse), (max-width: 560px)"),byId=new Map();
let globalPaused=false;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const mk=(tag,klass,text)=>{const e=document.createElement(tag);if(klass)e.className=klass;if(text!==undefined)e.textContent=text;return e};
const fmt=n=>String(Math.floor(n)).padStart(2,"0");
function initCard(ex){
 const ctl=labActions[ex.id]||{label:"Influence",button:"Regenerate ↻"};
 const card=mk("article","world-card "+ex.theme);
 card.id=ex.id;
 card.setAttribute("aria-label",(ctl.title||ex.label)+" interactive sketch");
 const canvas=document.createElement("canvas");canvas.className="world-canvas";
 canvas.setAttribute("role","img");canvas.setAttribute("aria-label",(ctl.description||ex.desc)+" Use the "+ctl.label+" control to change the image.");
 const actions=mk("div","world-actions");
 const label=document.createElement("label");label.textContent=ctl.label;label.htmlFor=ex.id+"-range";
 const range=document.createElement("input");range.type="range";range.id=ex.id+"-range";range.min="0";range.max="100";range.value="52";range.setAttribute("aria-label",(ctl.title||ex.label)+": "+ctl.label);
 const staticStudy=ctl.reset||["grooves","typography","offset","stamp"].includes(ex.type);
 const shuffle=staticStudy?null:mk("button","world-shuffle",ctl.button);
 actions.append(label,range);if(shuffle){shuffle.type="button";shuffle.setAttribute("aria-label",ctl.button+" "+(ctl.title||ex.label));actions.append(shuffle);}
 const title=mk("h3","world-title",ctl.title||ex.label),desc=mk("p","world-desc",ctl.description||ex.desc);
 const status=mk("output","world-state",ctl.label+" "+range.value+"%");
 status.setAttribute("aria-live","polite");
 card.append(canvas,title,desc,actions,status);
 const state={ex,card,canvas,ctx:canvas.getContext("2d"),range,shuffle,status,seed:ex.order*13,phase:0,active:false,hoverX:.5,hoverY:.5,w:400,h:245,ratio:1};
 states.push(state);byId.set(ex.id,state);
 range.addEventListener("input",()=>{state.status.textContent=ctl.label+" "+range.value+"%";draw(state)});
 shuffle?.addEventListener("click",()=>{if(ctl.reset){range.value="52";state.status.textContent=ctl.label+" 52%";}else{state.seed=(state.seed+37)%997;state.phase+=1.7;state.status.textContent=ctl.button+" applied";}draw(state)});
 const move=e=>{const rect=canvas.getBoundingClientRect();state.hoverX=clamp((e.clientX-rect.left)/rect.width,0,1);state.hoverY=clamp((e.clientY-rect.top)/rect.height,0,1);if(!state.active||globalPaused||reduced.matches||e.pointerType==="touch")draw(state)};
 canvas.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"||e.pointerType==="pen")move(e)},{passive:true});
 canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")move(e)},{passive:true});
 canvas.addEventListener("pointerleave",e=>{if(e.pointerType==="touch")return;state.hoverX=.5;state.hoverY=.5;if(!state.active||globalPaused||reduced.matches)draw(state)});
 if(!state.ctx){canvas.setAttribute("aria-label","Canvas unavailable in this browser. "+ex.desc);return card}
 const resize=()=>{const w=canvas.getBoundingClientRect().width;if(!w)return;state.w=w;state.h=clamp(w*.62,190,300);state.ratio=Math.min(window.devicePixelRatio||1,mobile.matches?1.5:2);canvas.style.height=state.h+"px";if(mobile.matches&&!state.active)return;const bw=Math.round(state.w*state.ratio),bh=Math.round(state.h*state.ratio);if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}state.ctx.setTransform(state.ratio,0,0,state.ratio,0,0);draw(state)};
 state.resize=resize;if(typeof ResizeObserver!=="undefined")new ResizeObserver(resize).observe(canvas);else window.addEventListener("resize",resize,{passive:true});
 requestAnimationFrame(resize);
 return card;
}
for(const deck of decks){const theme=deck.dataset.worldGrid,entries=all.filter(x=>x.theme===theme&&(deck.dataset.selected?deck.dataset.selected.split(',').includes(x.id):!deck.hasAttribute("data-featured-only")||featuredIds.has(x.id))),frag=document.createDocumentFragment();for(const ex of entries)frag.append(initCard(ex));deck.append(frag);}
const observer="IntersectionObserver" in window?new IntersectionObserver(entries=>{for(const e of entries){const s=byId.get(e.target.id);if(s){s.active=e.isIntersecting&&e.intersectionRatio>.02;if(s.active){s.resize?.();}else if(mobile.matches){s.canvas.width=1;s.canvas.height=1;}}}wake();},{rootMargin:"200px",threshold:[0,.04]}):null;
for(const s of states){if(observer)observer.observe(s.card);else s.active=true}
const pause=document.querySelector(".world-motion"),archiveOnly=document.body.classList.contains("lab-page")&&!document.body.classList.contains("portfolio-v2");
if(pause){
 if(archiveOnly&&document.documentElement.dataset.reducedMotion==="true"&&!reduced.matches)globalPaused=true;
 const renderPause=()=>{pause.setAttribute("aria-pressed",String(globalPaused));pause.textContent=globalPaused?"Resume motion":"Pause motion";};
 renderPause();
 pause.addEventListener("click",()=>{globalPaused=!globalPaused;renderPause();if(archiveOnly){
  try{if(localStorage.getItem("portfolio-motion-paused")==="true")localStorage.setItem("portfolio-motion-paused","false");}catch{}
  document.dispatchEvent(new CustomEvent("portfolio-motion-change",{detail:{paused:globalPaused}}));
 }for(const s of states)if(s.active)draw(s);wake()});
}
function draw(s){
 const c=s.ctx;if(!c||!s.w||!s.h)return;
 const w=s.w,h=s.h,p=themePal[s.ex.theme],t=s.phase,u=Number(s.range.value)/100,seed=s.seed,px=s.hoverX*w,py=s.hoverY*h;
 const rnd=(i)=>{const k=Math.sin((i+1)*89.21+seed*13.121)*49289.41;return k-Math.floor(k)};
 c.save();c.clearRect(0,0,w,h);c.fillStyle=p.bg;c.fillRect(0,0,w,h);
 c.lineWidth=1;
 const rect=(x,y,a,b,col)=>{c.fillStyle=col||p.fg;c.fillRect(x,y,a,b)};
 const line=(x,y,a,b,col,width)=>{c.strokeStyle=col||p.sub;c.lineWidth=width||1;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
 const text=(val,x,y,size,col,align="left",font="monospace")=>{c.font=`${size}px ${font}`;c.fillStyle=col||p.fg;c.textAlign=align;c.fillText(val,x,y)};
 const circle=(x,y,r,col,fill=false)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2);c.strokeStyle=col||p.fg;c.fillStyle=col||p.fg;if(fill)c.fill();else c.stroke()};
 const grid=(step=26)=>{for(let x=0;x<=w;x+=step)line(x,0,x,h,p.shadow);for(let y=0;y<=h;y+=step)line(0,y,w,y,p.shadow)};
 const degree=(i)=>Math.sin(i*.7+t*.8+seed);
 const tick=(x,y)=>{line(x-5,y,x+5,y,p.accent);line(x,y-5,x,y+5,p.accent)};

 if(s.ex.theme==="afterlight"){grid(28);line(10,h-21,w-10,h-21,p.sub);}
 else {rect(10,10,w-20,2,p.fg);rect(10,h-12,w-20,2,p.fg)}
 const left=24,right=w-24,top=24,bottom=h-33,cx=w*.5,cy=h*.53,n=Math.round(6+u*18);
 const type=s.ex.type;
 if(type==="orbit"||type==="radar"||type==="grooves"||type==="vinyl"){
  const isCrft=s.ex.theme==="crft",max=Math.min(w*.40,h*.39);
  const ox=isCrft?cx:cx+px*.18-w*.09,oy=cy;
  for(let j=n;j>=1;j--){let r=j*max/n;c.strokeStyle=isCrft?(j%2?"#151515":"#4b4b25"):(j%3?p.shadow:p.sub);c.lineWidth=isCrft?3:1;c.beginPath();c.arc(ox,oy,r,0,Math.PI*2);c.stroke();}
  circle(ox,oy,isCrft?max*.18:6,p.accent,true);
  if(isCrft){circle(ox,oy,max*.04,p.fg,true);line(ox+max*.19,oy-max*.75,ox+max*.65,oy-max*.93,p.fg,4);text("33 / 45",w-15,h-27,14,p.fg,"right")}
  else {const a=(t*.4+u*5);circle(ox+Math.cos(a)*max*.83,oy+Math.sin(a)*max*.83,5,p.accent,true);tick(ox,oy);text("ORBITAL INDEX  /  "+fmt(n),left,h-38,10,p.fg)}
 }else if(type==="debt"||type==="telemetry"||type==="sampler"||type==="climate"||type==="eql"||type==="blocks"||type==="deck"){
  for(let i=0;i<12;i++){const bw=(w-55)/13,x=24+i*(bw+4),z=Math.abs(Math.sin(i*.44+t*.72+seed*.4))*(.2+u*.8),hh=z*(h-105);
   rect(x,bottom-hh,bw,hh,s.ex.theme==="crft"?(i%4===0?p.accent:p.fg):(i%3===0?p.accent:p.fg));
   if(s.ex.theme==="afterlight")text(fmt(i+1),x,bottom+14,9,p.sub);
  }
  if(type==="debt"||type==="telemetry")text("¢ "+(4182+Math.round(u*seed*17)).toLocaleString("en-GB"),left,top+13,23,p.accent);
  if(type==="sampler"||type==="climate")text("SENSOR / "+Math.round(u*100)+"%",left,top+14,16,p.accent);
  if(type==="deck")line(16,bottom,w-16,bottom,p.fg,4);
 }else if(type==="signal"||type==="distortion"||type==="waveform"||type==="wave"||type==="phases"){
  const segments=180,mid=cy;line(left,mid,right,mid,p.sub);
  for(let i=0;i<segments;i++){const x=left+i*(w-48)/(segments-1),wave=Math.sin(i*.2+t*2+seed)*Math.cos(i*.07+seed)*(.15+u),height=wave*(h*.32)+(rnd(i)-.5)*u*13;
    if(type==="signal"||type==="distortion"||type==="waveform")line(x,mid-height,x,mid+height,p.fg);
    else if(i)line(x-1,mid+height,x,mid+height,p.fg,2);
  }
  tick(px,mid);text(type.toUpperCase()+" / "+Math.round(u*100)+"%",left,top+8,11,p.accent);
 }else if(type==="evidence"||type==="topology"||type==="relay"||type==="ownership"){
  const nodes=11;const pos=Array.from({length:nodes},(_,i)=>({x:30+rnd(i*2)* (w-60),y:top+18+rnd(i*2+1)*(h-105)}));
  for(let i=0;i<nodes;i++){const j=(i+2+Math.floor(u*4))%nodes;line(pos[i].x,pos[i].y,pos[j].x,pos[j].y,p.sub,1);if(i%3===0)line(pos[i].x,pos[i].y,px,py,p.shadow)}
  for(let i=0;i<nodes;i++){rect(pos[i].x-3,pos[i].y-3,6,6,i%3===0?p.accent:p.fg);text("E"+fmt(i+1),pos[i].x+6,pos[i].y-5,8,p.sub)}
  tick(px,py);
 }else if(type==="city"||type==="map"||type==="heat"||type==="scan"||type==="locator"||type==="flag"||type==="modular"||type==="grid"){
  const cols=12,rows=7,cell=Math.min((w-45)/cols,(h-85)/rows),x0=(w-cols*cell)/2,y0=top+8;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const value=rnd(y*cols+x),hot=value<(u*.65+.15),mx=x0+x*cell,my=y0+y*cell;
   if(s.ex.theme==="afterlight"){rect(mx+1,my+1,cell-2,cell-2,hot?p.fg:(value>.8?p.accent:p.shadow));}
   else{rect(mx+1,my+1,cell-2,cell-2,hot?p.fg:p.bg);if((x+y)%5===0)rect(mx+cell*.25,my+cell*.25,cell*.5,cell*.5,p.accent)}
  }
  if(s.ex.theme==="afterlight"){line(x0,py,x0+cols*cell,py,p.accent);line(px,y0,px,y0+rows*cell,p.accent);}
  else text(type.toUpperCase(),w-24,h-27,16,p.fg,"right");
 }else if(type==="terminal"||type==="archive"||type==="matrix"||type==="register"||type==="checksum"||type==="glyph"||type==="index"){
  const symbols="01AB/:▓░◇◼↗",rows=8,cols=Math.floor((w-40)/15);
  for(let y=0;y<rows;y++){let txt="";for(let x=0;x<cols;x++)txt+=symbols[Math.floor(rnd(x*9+y*31+Math.floor(t*2)+u*60)*symbols.length)];text(txt,left,top+16+y*23,13,y===Math.floor(u*rows)?p.accent:p.fg)}
  rect(left,bottom-8,w*.2,2,p.accent);
 }else if(type==="chronicle"||type==="alert"||type==="ethics"||type==="flag"||type==="queue"||type==="ticket"){
  const blocks=6,bb=(w-60)/blocks;
  for(let i=0;i<blocks;i++){const x=left+i*bb,y=cy+Math.sin(i*.8+t+seed)*u*40;line(x,top,x,bottom,p.sub);circle(x,y,4,i%3?p.fg:p.accent,true)}
  if(type==="ethics")text("WHO OWNS WHAT IS FOUND?",left,top+17,15,p.accent);
  else if(type==="ticket"){rect(left,top+8,w-48,h*.22,p.fg);text("ENTRY  /  CRFT",left+10,top+39,24,p.bg);text("NO. "+fmt(seed),left,bottom-17,16,p.fg)}
  else text("EVENTS / "+fmt(seed),left,top+18,14,p.accent);
 }else if(type==="poster"||type==="typography"||type==="marquee"||type==="offset"||type==="stamp"||type==="repeat"){
  const words=type==="marquee"?"STOKES CROFT ★ ALL NIGHT":type==="stamp"?"CRFT / LIVE":type==="repeat"?"CRFT CRFT CRFT":type==="typography"?"SOUND. SPACE.":"WE ARE CRFT";
  c.save();c.beginPath();c.rect(12,36,w-24,h-52);c.clip();
  if(type==="repeat"){for(let i=0;i<7;i++)text(words,-w*.19+Math.sin(t+i)*u*45,top+i*36,35,i%2?p.fg:p.accent,"left","Impact, sans-serif")}
  else if(type==="marquee"){for(let i=0;i<4;i++)text(words,(-w*.8+i*w*.65+(t*20+u*w*.55)%w),cy+(i-1)*32,25,p.fg,"left","Impact, sans-serif")}
  else {c.translate(cx,cy);c.rotate((u-.5)*.25);c.scale(.9+u*.5,.8+u*.4);text(words,0,4,Math.min(82,w*.118),type==="offset"?p.accent:p.fg,"center","Anton, Impact, sans-serif");if(type==="offset")text(words,4+u*18,7,Math.min(82,w*.145),p.fg,"center","Impact, sans-serif")}
  c.restore();
 }else if(type==="stripes"||type==="barcode"||type==="slice"||type==="grid"){
  const count=15+Math.floor(u*45);for(let i=0;i<count;i++){const x=left+i*(w-48)/count;rect(x,top,Math.max(2,(w-48)/count*(rnd(i)*.9+.1)),bottom-top,i%7===0?p.accent:p.fg)}
  if(type==="slice"){rect(18,cy-22,w-36,52,p.bg);text("CRFT //",24,cy+15,47,p.fg,"left","Impact, sans-serif")}
 }else if(type==="halftone"||type==="dots"||type==="sampler"){
  const step=15;for(let y=top;y<bottom;y+=step)for(let x=left;x<right;x+=step){const delta=Math.hypot(x-px,y-py),radius=clamp((1-delta/(w*.6))*u*9+rnd(x*13+y)*1.5,.7,7);circle(x,y,radius,p.fg,true)}
 }else if(type==="grooves"||type==="vinyl"){}else{
  const count=8;for(let i=0;i<count;i++){const x=left+i*(w-48)/count,cx2=x+Math.sin(i*.8+t)*u*20;rect(cx2,cy-40,12,80,i%2?p.fg:p.accent)}
 }
 c.restore();
}
let last=0,raf=0;
function canRun(){return !globalPaused&&!reduced.matches&&document.documentElement.dataset.reducedMotion!=="true"&&!document.hidden&&states.some(s=>s.active&&s.ctx)}
function wake(){if(canRun()){if(!raf){last=0;raf=requestAnimationFrame(frame)}}else if(raf){cancelAnimationFrame(raf);raf=0;last=0}}
function frame(now){raf=0;if(!canRun())return;const interval=mobile.matches?34:55;if(!last||now-last>=interval-2){const dt=last?Math.min((now-last)/1000,.1):0;last=now;for(const s of states){if(!s.active||!s.ctx)continue;s.phase+=dt*(.4+Number(s.range.value)/110);draw(s)}}raf=requestAnimationFrame(frame)}
wake();
document.addEventListener("visibilitychange",wake);
document.addEventListener("motionpreference",wake);
reduced.addEventListener("change",wake);
mobile.addEventListener("change",()=>{states.forEach(s=>s.resize?.());wake()});
window.addEventListener("pageshow",wake);
window.addEventListener("pagehide",()=>{cancelAnimationFrame(raf);raf=0;last=0});
})();
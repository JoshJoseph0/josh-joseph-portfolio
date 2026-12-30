'use strict';
(()=>{
 const hero=document.querySelector('.name-scene'),letters=[...hero.querySelectorAll('.letter')],zones=[hero.querySelector('.sketch-left'),hero.querySelector('.sketch-right')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!zones[0]||!zones[1])return;
 const ink='#161612',yellow='#ffe24e',pink='#f3b9d8',white='#fffdf1',mint='#6affaf';
 const c=(x,y,r,f=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const path=(d,f='none',stroke=ink,w=4)=>`<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 // Each glyph calls a different little drawing. All animations are original
 // DOM/SVG, independently choreographed and limited to the negative space.
 const art=[
  // J: spring-loaded dot rolls along a hand-drawn coil
  `<g class="coil">${path('M38 148C35 130 57 133 62 146C67 160 89 163 95 149C101 134 122 133 128 148C134 163 153 160 158 144C163 130 182 131 187 148','none',ink,5)}</g><g class="drop-ball">${c(112,94,29,yellow)}${path('M103 87l9 -8 9 8M101 104q11 10 22 0','none',ink,4)}</g>`,
  // O: planetary orbits of coloured paper spots
  `<g class="orbit-rings"><ellipse cx="120" cy="120" rx="88" ry="38" transform="rotate(-25 120 120)" stroke="${ink}" stroke-width="3" fill="none"/><ellipse cx="120" cy="120" rx="88" ry="38" transform="rotate(50 120 120)" stroke="${ink}" stroke-width="3" fill="none"/>${c(120,120,26,pink)}${c(45,140,11,ink)}${c(180,71,15,yellow)}${c(153,190,8,white)}</g>`,
  // S: three wavy ink strokes drawn in succession
  `<g class="ink-waves">${[0,1,2].map(i=>`<path class="wave" style="--delay:${i*.10}s" d="M20 ${83+i*36}C55 ${35+i*36} 69 ${125+i*36} 112 ${83+i*36}S173 ${39+i*36} 220 ${81+i*36}" fill="none" stroke="${i===1?pink:ink}" stroke-width="${i===1?17:8}" stroke-linecap="round" pathLength="1"/>`).join('')}</g>`,
  // H: a modular grid splinters then clicks together
  `<g>${Array.from({length:9},(_,i)=>`<rect class="tile" style="--delay:${i*.035}s;--tx:${(i%3-1)*35}px;--ty:${(Math.floor(i/3)-1)*35}px" x="${35+i%3*58}" y="${35+Math.floor(i/3)*58}" width="52" height="52" rx="2" fill="${[ink,pink,yellow,white][i%4]}" stroke="${ink}" stroke-width="2"/>`).join('')}</g>`,
  // J number two: slinky paper ribbon falls and folds
  `<g class="ribbon"><path fill="${yellow}" stroke="${ink}" stroke-width="3" d="M36 52H202L166 90H75L45 126H185L145 164H66L36 204H185L210 163H120L153 126H210L175 90H112L146 52Z"/><path d="M75 90L45 126M166 90l-13 36M66 164l-30 40M145 164l40 40" fill="none" stroke="${ink}" stroke-width="2"/></g>`,
  // O: spinning record, echo of CRFT's vinyl motif
  `<g class="record-spin">${c(120,120,85,ink)}${[76,65,54,43].map(r=>`<circle cx="120" cy="120" r="${r}" fill="none" stroke="${mint}" stroke-width="2"/>`).join('')}${c(120,120,35,yellow)}${path('M120 86v25l26 -10','none',ink,4)}${c(120,120,5,ink)}<path d="M157 52l38 20" stroke="${pink}" stroke-width="8" stroke-linecap="round"/></g>`,
  // S: ripple of printed halftone dots
  `<g>${Array.from({length:49},(_,i)=>{let x=i%7,y=Math.floor(i/7),r=2+(1-Math.min(1,Math.hypot(x-3,y-3)/4.3))*10;return `<circle class="dot-ripple" style="--delay:${Math.hypot(x-3,y-3)*.065}s" cx="${40+x*26}" cy="${40+y*26}" r="${r}" fill="${i%5===0?pink:ink}"/>`}).join('')}</g>`,
  // E: three expanding editorial bars
  `<g class="editorial-bars">${[0,1,2].map((i)=>`<rect class="type-bar" style="--delay:${i*.11}s" x="34" y="${49+i*52}" width="${[163,118,181][i]}" height="38" fill="${[ink,pink,yellow][i]}" stroke="${ink}" stroke-width="3"/>`).join('')}<path d="M32 39v174M21 49h12M21 101h12M21 153h12M21 191h12" stroke="${ink}" stroke-width="2" /></g>`,
  // P: pop-up paper arrow opens like a folded poster
  `<g class="paper-fold"><path d="M48 53H180V187H48z" fill="${white}" stroke="${ink}" stroke-width="3"/><path d="M180 53v42h-42z" fill="${pink}" stroke="${ink}" stroke-width="3"/><path class="fold-arrow" d="M73 155l68 -68m-43 0h43v43" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="square"/></g>`,
  // H: mechanical hinge/lever rocking into place
  `<g class="hinge-rock">${path('M38 174L120 64l81 110','none',ink,7)}${c(120,64,18,yellow)}${c(38,174,16,pink)}${c(201,174,16,pink)}${path('M62 176h115','none',ink,5)}</g>`,
  // punctuation: the dot becomes a stamp with small radiating lines
  `<g class="stamp-spin"><path d="M120 28l12 40 39-18-13 41 43 7-34 28 31 29-43 5 11 42-39-19-13 40-14-40-38 19 10-42-43-5 31-29-34-28 43-7-13-41 39 18z" fill="${yellow}" stroke="${ink}" stroke-width="4"/>${c(120,123,34,ink)}${c(120,123,21,pink)}${c(120,123,9,ink)}</g>`
 ];
 const styles=`
  .coil{transform-origin:center;animation:coil 650ms ease-out both}.drop-ball{transform-origin:112px 120px;animation:drop 950ms cubic-bezier(.25,.72,.2,1) both}
  @keyframes coil{0%{transform:scaleY(.2);opacity:0}42%{transform:scaleY(1.5)}75%{transform:scaleY(.8)}100%{transform:scaleY(1);opacity:1}}
  @keyframes drop{0%{transform:translateY(-65px) scale(.86,1.14);opacity:0}36%{transform:translateY(35px) scale(1.22,.7);opacity:1}59%{transform:translateY(-21px) scale(.9,1.1)}78%{transform:translateY(7px)}100%{transform:none;opacity:1}}
  .orbit-rings{transform-origin:120px 120px;animation:orbit 1100ms cubic-bezier(.2,.8,.2,1) both}@keyframes orbit{0%{transform:rotate(-85deg) scale(.1);opacity:0}65%{transform:rotate(16deg) scale(1.09);opacity:1}100%{transform:none;opacity:1}}
  .wave{stroke-dasharray:1;stroke-dashoffset:1;animation:draw 650ms var(--delay) cubic-bezier(.15,.7,.3,1) forwards}@keyframes draw{to{stroke-dashoffset:0}}
  .tile{transform-box:fill-box;transform-origin:center;animation:tiles 760ms var(--delay) cubic-bezier(.2,1.35,.3,1) both}@keyframes tiles{0%{transform:translate(var(--tx),var(--ty)) rotate(25deg) scale(.35);opacity:0}100%{transform:none;opacity:1}}
  .ribbon{transform-origin:120px 120px;animation:ribbon 940ms cubic-bezier(.25,.7,.15,1.1) both}@keyframes ribbon{0%{transform:scaleX(.15) scaleY(.08) rotate(-20deg);opacity:0}45%{transform:scaleX(1.04) scaleY(.6) rotate(6deg);opacity:1}100%{transform:none;opacity:1}}
  .record-spin{transform-origin:120px 120px;animation:vinyl 1250ms cubic-bezier(.15,.82,.3,1) both}@keyframes vinyl{0%{transform:rotate(-240deg) scale(.25);opacity:0}100%{transform:none;opacity:1}}
  .dot-ripple{transform-box:fill-box;transform-origin:center;animation:dot 680ms var(--delay) cubic-bezier(.2,1.7,.3,1) both}@keyframes dot{0%{transform:scale(0)}100%{transform:scale(1)}}
  .type-bar{transform-origin:34px 0;animation:bar 650ms var(--delay) cubic-bezier(.2,1.3,.25,1) both}@keyframes bar{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
  .paper-fold{transform-origin:120px 120px;animation:paper 950ms cubic-bezier(.2,.8,.3,1) both}.fold-arrow{stroke-dasharray:200;stroke-dashoffset:200;animation:arrow 480ms .23s ease-out forwards}@keyframes paper{0%{transform:rotate(-35deg) scaleX(.05);opacity:0}100%{transform:none;opacity:1}}@keyframes arrow{to{stroke-dashoffset:0}}
  .hinge-rock{transform-origin:120px 64px;animation:hinge 1s cubic-bezier(.2,.7,.2,1) both}@keyframes hinge{0%{transform:rotate(-55deg) scale(.3);opacity:0}42%{transform:rotate(19deg) scale(1.1);opacity:1}70%{transform:rotate(-8deg)}100%{transform:none;opacity:1}}
  .stamp-spin{transform-origin:120px 120px;animation:stamp 800ms cubic-bezier(.2,.8,.3,1) both}@keyframes stamp{0%{transform:rotate(-55deg) scale(1.7);opacity:0}45%{transform:rotate(8deg) scale(.78);opacity:1}70%{transform:rotate(-4deg) scale(1.07)}100%{transform:none;opacity:1}}`;
 let active=null,clearTimer;
 function hide(){zones.forEach(z=>z.classList.remove('is-visible'));active=null;}
 function show(i){
  if(reduced.matches)return;
  clearTimeout(clearTimer);hide();
  const zone=zones[i%2];zone.innerHTML=`<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg"><style>${styles}</style>${art[i]}</svg>`;
  zone.classList.add('is-visible');hero.dataset.letterArt=String(i);active=i;
 }
 letters.forEach((el,i)=>{
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(i)});
  el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&active===i){clearTimer=setTimeout(hide,280)}});
  let t;
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')t=[e.clientX,e.clientY,e.pointerId]});
  el.addEventListener('pointerup',e=>{if(t&&e.pointerId===t[2]&&Math.hypot(e.clientX-t[0],e.clientY-t[1])<10){show(i);clearTimer=setTimeout(hide,1800)}t=null});
  el.addEventListener('pointercancel',()=>t=null);
 });
 reduced.addEventListener('change',hide);
})();

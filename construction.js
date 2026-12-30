'use strict';
(()=>{
 const hero=document.querySelector('#intro'),name=hero.querySelector('.massive-name'),canvas=hero.querySelector('.construction-canvas'),status=hero.querySelector('.construction-status'),letters=[...name.querySelectorAll('.letter')],ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),stage=document.querySelector('.studio-stage');
 const mask=document.createElement('canvas'),mctx=mask.getContext('2d',{willReadFrequently:true}),measure=document.createElement('canvas').getContext('2d');
 const ink='#1a1914',cream='#fff6d9',orange='#ff5c1b',yellow='#ffde45',pink='#ff9bcb',mint='#79dfc8',purple='#b1a1fa',blue='#a3d9ff',red='#c54735';
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
 const modes=['Heatwave','Night shift','Rain shower','Gale force','Snow day','Dance break','Zero gravity','Tea break','Paint party','Blueprint check','Celebration'];
 const descriptions=['Sunshine arrives, the crew fans themselves and drinks water.','Night falls and the workers switch on their headlamps.','Rain pours and the crew opens umbrellas.','Wind gusts blow hats and swing the crane load.','Snow falls and the crew shovels.','The crew dances with a spinning disco sticker.','Gravity drops and the crew floats on tethers.','The crew takes a tea break and sits with cups.','The crew rolls colourful paint along the edges.','Workers check the blueprint with measuring tape and clipboards.','The crew celebrates with confetti and waves.'];
 let W=0,H=0,D=1,sceneTime=0,workTime=0,last=0,frame=0,ready=false,crew=[],blocks=[],chips=[],edgeData=null,active=-1,hoverUntil=0,touchActive=-1,modeStart=0,alpha=0,visualMode=-1,seed=1024,finished=false,resizeTimer=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const font=()=>getComputedStyle(name).fontFamily;
 const line=(pts,color=ink,width=1.5)=>{ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()};
 const ellipse=(x,y,rx,ry,c,stroke='',sw=1)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.stroke()}};
 const poly=(points,fill,stroke='',sw=1)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=sw;ctx.strokeStyle=stroke;ctx.lineJoin='round';ctx.stroke()}};
 const rect=(x,y,w,h,c,stroke='',sw=1)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.strokeRect(x,y,w,h)}};
 function fit(){
  const r=hero.getBoundingClientRect(),w=r.width,h=r.height; if(w<10||h<10)return;
  measure.font=`700 100px ${font()}`;const wider=[...name.querySelectorAll('.name-row')].map(row=>[...row.querySelectorAll('.letter-face')].reduce((n,x)=>n+measure.measureText(x.textContent).width+.5,0)).sort((a,b)=>b-a)[0];
  const edge=parseFloat(getComputedStyle(hero).getPropertyValue('--name-edge'))||h*.018;
  // Canvas glyph advance matches each flexible DOM span. Width is constrained,
  // while independent vertical scaling makes the type genuinely monumental.
  const fs=Math.min((w-(w<600?34:Math.max(55,w*.085)))*100/wider,h*.9);
  hero.style.setProperty('--fit-size',fs+'px');
  const row=name.querySelector('.name-row'),rh=row.getBoundingClientRect().height;
  measure.font=`700 ${fs}px ${font()}`;
  const ms=letters.map(el=>measure.measureText(el.textContent));
  const asc=Math.max(...ms.map(m=>m.actualBoundingBoxAscent)),desc=Math.max(...ms.map(m=>m.actualBoundingBoxDescent)),fa=ms[0].fontBoundingBoxAscent,fd=ms[0].fontBoundingBoxDescent;
  const base=(rh-fa-fd)/2+fa,inkCenter=base+(desc-asc)/2;
  const stretch=Math.min(5,(rh-4)/Math.max(1,asc+desc));
  hero.style.setProperty('--glyph-stretch',stretch);
  hero.style.setProperty('--glyph-offset',(-(inkCenter-rh/2)*stretch)+'px');
  hero.dataset.glyphStretch=stretch.toFixed(2);
 }
 function paint(target,r=hero.getBoundingClientRect()){
  const fs=parseFloat(getComputedStyle(name).fontSize);target.font=`700 ${fs}px ${font()}`;target.textBaseline='alphabetic';target.fillStyle=getComputedStyle(name).color;
  for(const el of letters){
   const face=el.querySelector('.letter-face'),s=getComputedStyle(face),rr=el.getBoundingClientRect(),x=rr.left-r.left,y=rr.top-r.top,m=target.measureText(face.textContent),ln=parseFloat(s.lineHeight),base=(ln-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent;
   const tr=new DOMMatrixReadOnly(s.transform==='none'?undefined:s.transform),[ox,oy]=s.transformOrigin.split(' ').map(parseFloat);
   target.save();target.translate(x+ox,y+oy);target.transform(tr.a,tr.b,tr.c,tr.d,tr.e,tr.f);target.translate(-ox,-oy);target.fillText(face.textContent,0,base);target.restore();
  }
 }
 window.NameGeometry={fit,paint};
 const occupied=(x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<W&&y<H&&edgeData[(y*W+x)*4+3]>80};
 function boundary(el,i){
  const r=el.getBoundingClientRect(),hr=hero.getBoundingClientRect(),x0=r.left-hr.left,x1=r.right-hr.left,y0=r.top-hr.top,y1=r.bottom-hr.top;
  let result=[];
  // Find actual left/right contours along the glyph, not its rectangular box.
  for(const fraction of [.25,.48,.70,.86]){
   const y=clamp(y0+(y1-y0)*fraction,30,H-30);
   const side=(i+(fraction>.5?1:0))%2?-1:1;
   let x=side<0?Math.ceil(x0):Math.floor(x1),end=side<0?Math.floor(x1):Math.ceil(x0);
   for(;side<0?x<=end:x>=end;x-=side){if(occupied(x,y)){result.push({x,y,side});break;}}
  }
  if(!result.length)result=[{x:(x0+x1)/2,y:y0+(y1-y0)*.65,side:1}];return result;
 }
 function setup(){
  fit();const r=hero.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);if(W<10||H<10)return;
  D=Math.min(devicePixelRatio||1,W<700?1.4:1.7);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0);
  mask.width=W;mask.height=H;mctx.clearRect(0,0,W,H);paint(mctx,r);edgeData=mctx.getImageData(0,0,W,H).data;
  seed=1024;blocks=[];crew=[];chips=[];
  const small=W<700,scale=small?.72:Math.min(1.13,H/730),perLetter=small?1:2;
  letters.forEach((el,i)=>{
   const points=boundary(el,i);
   for(let j=0;j<(i===10?1:perLetter);j++){
    const b=points[(i+j*2)%points.length],s=b.side;
    const w={i:crew.length,x:clamp(b.x+s*18*scale,14,W-17),y:clamp(b.y+19*scale,43,H-10),tx:b.x,ty:b.y,side:s,scale,phase:rand()*Math.PI*2,shirt:[yellow,mint,pink,cream,purple][(i+j)%5],skin:['#dfb38f','#bb876a','#91684e'][i%3],letter:i,blocks:[],kind:'chisel',lastHit:-99};
    crew.push(w);
    // Jagged extra stone is connected to the actual contour, and each piece
    // belongs to the corresponding worker. Their chisels peel it away.
    for(let k=0;k<4;k++){
     const yy=clamp(b.y+(k-1.5)*(small?7:13),22,H-27),side=b.side;
     // Track the nearby edge to keep rough stone attached to the letter.
     let bx=b.x,found=false;for(let d=0;d<Math.max(12,W*.025);d++){for(const q of [b.x+d,b.x-d]){if(occupied(q,yy)&&!occupied(q+side*3,yy)){bx=q;found=true;break}}if(found)break}
     const th=(small?6:12)+rand()*(small?5:13),reach=th*(small?1.2+rand()*.9:1.75+rand()*1.05);
     const item={x:bx,y:yy,side,th,reach,delay:1.1+i*.21+j*.5+k*1.38+rand()*.43,worker:w,spin:rand()*5};
     blocks.push(item);w.blocks.push(item);
    }
   }
  });
  // Two ground crew members carry off material; their route stays within the
  // clear foreground. Additional worker motions remain after the rough cut.
  for(let j=0;j<(small?2:4);j++)crew.push({i:crew.length,x:W*(.17+j*.22),y:H-9,scale:scale*.9,phase:rand()*6,shirt:[cream,mint,pink,yellow][j],skin:['#bc8d70','#e2b694','#946b53'][j%3],letter:-1,blocks:[],kind:'ground',side:j%2?1:-1,lastHit:-99});
  hero.dataset.constructionCrew=String(crew.length);hero.dataset.roughBlocks=String(blocks.length);hero.dataset.carved='false';
  ready=true;finished=false;sceneTime=0;workTime=0;last=0;request();
 }
 function star(x,y,r,c=yellow,white=true,points=5){
  const a=[];for(let i=0;i<points*2;i++){const ang=-Math.PI/2+i*Math.PI/points,rad=i%2?r*.45:r;a.push([x+Math.cos(ang)*rad,y+Math.sin(ang)*rad]);}
  poly(a,c,white?cream:ink,white?3:1.5);
 }
 function sticker(mode,t){
  const small=W<700,r=small?38:64,baseX=small?W*.84:W*.83,x=clamp(baseX,r+8,W-r-50*(small?.4:1)),y=clamp(H*.19,r+7,H-r-15),bob=Math.sin(t*3)*3;
  ctx.save();ctx.translate(x,y+bob);const enter=clamp((sceneTime-modeStart)/.38),scale=(small?.68:1)*(.72+.28*ease(enter)+Math.sin(enter*Math.PI)*.16);ctx.scale(scale,scale);ctx.rotate(-.10+Math.sin(t*2)*.04);ctx.globalAlpha=alpha;
  // Die-cut stickers echo the hand-drawn paper board and remain distinct
  // from the realistically shaded little working scene.
  if(mode===0){
   const pts=[];for(let i=0;i<32;i++){const a=i*Math.PI/16,rr=i%2?49:61;pts.push([Math.cos(a)*rr,Math.sin(a)*rr]);}poly(pts,yellow,cream,5);
   ellipse(0,0,39,39,'#ffae35',ink,3);ellipse(-12,-8,4,9,ink);ellipse(12,-8,4,9,ink);line([[-17,14],[-5,24],[7,24],[19,13]],ink,4);
  }else if(mode===1){
   ctx.beginPath();ctx.arc(0,0,56,.12,Math.PI*1.8);ctx.quadraticCurveTo(-41,-5,55,8);ctx.fillStyle=purple;ctx.fill();ctx.strokeStyle=cream;ctx.lineWidth=5;ctx.stroke();star(31,-28,19,yellow);line([[-25,25],[-14,31],[-4,25]],ink,3);ellipse(-22,14,3,3,ink);
  }else if(mode===2){
   ellipse(-27,-10,30,24,blue,cream,4);ellipse(4,-22,35,35,blue,cream,4);ellipse(35,-8,25,21,blue,cream,4);rect(-42,-6,84,17,blue);for(let i=0;i<4;i++)line([[-31+i*22,23],[-41+i*22,42]],cream,5);
  }else if(mode===3){
   ellipse(0,0,55,43,mint,cream,5);for(let j=0;j<3;j++){const y=-22+j*19;line([[-40,y],[17,y],[32,y-8],[25,y-14]],ink,4);}
  }else if(mode===4){
   ellipse(0,0,52,52,blue,cream,5);for(let j=0;j<6;j++){const a=j*Math.PI/3;line([[0,0],[Math.cos(a)*39,Math.sin(a)*39]],cream,5);const x=Math.cos(a)*25,y=Math.sin(a)*25;line([[x+Math.cos(a+.8)*12,y+Math.sin(a+.8)*12],[x,y],[x+Math.cos(a-.8)*12,y+Math.sin(a-.8)*12]],cream,4);}
  }else if(mode===5){
   ellipse(0,0,53,53,pink,cream,5);ctx.save();ctx.rotate(t*1.2);for(let y=-35;y<=35;y+=17)for(let x=-35;x<=35;x+=17)if(x*x+y*y<1600)rect(x-6,y-6,12,12,[purple,mint,yellow,cream][Math.abs(x+y)%4]);ctx.restore();star(45,-44,16,yellow);
  }else if(mode===6){
   ellipse(0,0,56,23,yellow,cream,5);ellipse(0,-4,36,36,purple,cream,5);line([[-52,4],[-21,18],[19,17],[53,-8]],mint,8);star(44,-47,15,yellow);
  }else if(mode===7){
   ellipse(3,40,54,17,pink,cream,5);ellipse(32,-6,17,19,orange,cream,5);poly([[-38,-35],[28,-35],[21,32],[-29,32]],cream,ink,3);ellipse(-5,-35,33,10,'#885637',cream,3);for(let j=0;j<3;j++)line([[-24+j*17,-47],[-29+j*17,-58],[-21+j*17,-68]],cream,3);
  }else if(mode===8){
   const pts=[];for(let j=0;j<22;j++){const ang=j*Math.PI/11,rad=j%2?38:58;pts.push([Math.cos(ang)*rad,Math.sin(ang)*rad])}poly(pts,pink,cream,5);ellipse(-9,-5,30,25,mint,ink,3);star(24,-23,19,yellow);
  }else if(mode===9){
   rect(-46,-49,92,98,blue,cream,5);for(let i=-33;i<45;i+=14){line([[i,-43],[i,43]],'#477194',1);line([[-40,i],[40,i]],'#477194',1)}line([[-33,20],[25,20],[25,-27],[-33,-27],[-33,20]],cream,4);line([[-29,31],[31,31]],ink,2);
  }else{
   star(0,0,60,yellow,true,7);ellipse(0,0,29,29,pink,ink,3);ellipse(-10,-5,3,7,ink);ellipse(10,-5,3,7,ink);line([[-12,12],[0,20],[12,12]],ink,3);
  }
  ctx.font='700 14px Hand, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const tw=ctx.measureText(modes[mode]).width+18;
  rect(-tw/2,59,tw,21,cream,ink,1.5);ctx.fillStyle=ink;ctx.fillText(modes[mode],0,69);ctx.restore();
 }
 function scaffold(w,x,y){
  if(w.kind!=='chisel')return;let sc=w.scale;ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
  rect(-18,1,36,4,'#bd773a',ink,1);line([[-14,6],[-14,27],[10,27],[10,6],[-14,27],[10,6]],'#e0bd87',2);
  line([[-19,6],[19,6]],cream,1);ctx.restore();
 }
 function drawWorker(w,x,y,mode,t,working=true){
  const s=w.scale,dir=w.side===1?-1:1,phase=t*6+w.phase;
  let action=working?'chisel':'sweep',jump=0,lean=0;
  if(mode===0)action='hot';if(mode===1)action='torch';if(mode===2)action='umbrella';if(mode===3){action='wind';lean=3*Math.sin(phase);}
  if(mode===4)action='shovel';if(mode===5){action='dance';jump=-4-Math.abs(Math.sin(phase))*9;}
  if(mode===6){action='float';jump=-13-9*Math.sin(t*2+w.phase);lean=4*Math.sin(t*2);}
  if(mode===7)action='tea';if(mode===8)action='paint';if(mode===9)action='measure';if(mode===10){action='wave';jump=-4*Math.abs(Math.sin(phase));}
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,2,13,3,'#38251a55');
  if(mode===6){line([[0,0],[lean,jump+8]],cream,1.3);}
  ctx.translate(0,jump);ctx.rotate(lean*.045);
  const sit=action==='tea'?8:0,walk=action==='walk'||action==='sweep'||action==='dance'||action==='wind',f=walk?Math.sin(phase)*5:0;
  const torso=-20+sit,head=-34+sit;
  line([[-2,-15+sit],[-4+f,-8+sit*.5],[-5+f,0]],ink,3);
  line([[2,-15+sit],[4-f,-8+sit*.5],[5-f,0]],ink,3);
  line([[-5+f,0],[-2+f,0]],'#493e2b',3);line([[5-f,0],[8-f,0]],'#493e2b',3);
  poly([[-7,torso-7],[7,torso-7],[5,torso+6],[-5,torso+6]],w.shirt,ink,1.2);
  line([[-5,torso-1],[5,torso-1]],cream,2);line([[-3,torso-6],[-3,torso+3]],cream,1.3);
  ellipse(0,head+3,5,6,w.skin,ink,.8);ellipse(0,head-2,7,4,yellow,ink,1.1);rect(-8,head-2,16,2,yellow,ink,.8);
  // Arms and tools are jointed; the hover condition changes the physical action.
  line([[-6,torso-5],[-9,torso+1],[-6,torso+6]],w.shirt,3);
  const sh=[6*dir,torso-5],hand=[dir*13,torso+4];
  if(action==='chisel'){const strike=Math.sin(phase)*5;line([sh,[dir*10,torso-8-strike],[dir*16,torso-2]],w.shirt,3);line([[dir*15,torso-2],[dir*18,torso-6]],'#d2b08b',2);line([[dir*17,torso-8],[dir*22,torso-9]],'#dce4df',4);line([[-dir*6,torso-5],[dir*7,torso+3],[dir*20,torso+4]],w.shirt,2.5);line([[dir*19,torso+4],[dir*25,torso+4]],'#d8d3c7',2);if(Math.sin(phase)>.83){for(let k=0;k<3;k++)line([[dir*26,torso+4],[dir*(30+k*3),torso+1-k*3]],yellow,1.6);}
  }else if(action==='sweep'){line([sh,[dir*11,torso+4],hand],w.shirt,3);line([[dir*10,torso+1],[dir*23,0]],'#bd8751',2.1);line([[dir*19,0],[dir*32,0]],yellow,4);if(Math.sin(phase)>.5)ellipse(dir*34,-3,2,1.5,cream);}
  else if(action==='hot'){line([sh,[dir*10,torso-15],[dir*8,head+1]],w.shirt,3);rect(dir*9-2,head-8,7,12,cream,ink,.7);ellipse(-8,head+4,1.5,3,blue);rect(-12,torso+2,5,9,blue,ink,.8);}
  else if(action==='torch'){line([sh,[dir*8,torso-1],hand],w.shirt,3);ellipse(dir*9,head-2,3,2,cream);poly([[dir*12,head-1],[dir*69,head-22],[dir*70,head+18]],'#fff6a950');rect(dir*12-2,torso,7,4,cream,ink,1);}
  else if(action==='umbrella'){line([sh,[dir*10,torso-3],[dir*8,head+3]],w.shirt,3);line([[dir*8,head+8],[dir*8,head-14]],cream,2);ctx.beginPath();ctx.arc(dir*8,head-14,23,Math.PI,Math.PI*2);ctx.closePath();ctx.fillStyle=[purple,pink,mint][w.i%3];ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.4;ctx.stroke();}
  else if(action==='wind'){line([sh,[dir*8,torso-15],[dir*3,head-2]],w.shirt,3);line([[-4,head-3],[-19,head-8],[-26,head-6]],cream,2);}
  else if(action==='shovel'){line([sh,[dir*12,torso+3],hand],w.shirt,3);line([[dir*9,torso],[dir*24,0]],'#c19258',2.4);poly([[dir*22,-4],[dir*33,-2],[dir*29,3],[dir*21,2]],blue,ink,1);ellipse(dir*25,0,5,2,cream);}
  else if(action==='dance'||action==='wave'||action==='float'){line([sh,[dir*15,torso-14],[dir*17,torso-20+Math.sin(phase)*4]],w.shirt,3);line([[-dir*5,torso-5],[-dir*13,torso-13],[-dir*17,torso-18+Math.cos(phase)*4]],w.shirt,3);}
  else if(action==='tea'){line([sh,[dir*10,torso-5],[dir*7,head+7]],w.shirt,3);rect(dir*8-3,head+1,6,7,cream,ink,1);ellipse(dir*8+3,head+4,2,2,'#ad7650',cream,1);}
  else if(action==='paint'){line([sh,[dir*11,torso+1],hand],w.shirt,3);line([[dir*13,torso+4],[dir*22,torso-3]],ink,2);rect(dir*23-5,torso-7,10,6,[pink,mint,purple][w.i%3],ink,1);}
  else if(action==='measure'){line([sh,[dir*11,torso+2],hand],w.shirt,3);rect(dir*9-4,torso-5,10,12,cream,ink,1);line([[dir*9-2,torso-1],[dir*9+3,torso-1]],ink,1);}
  else{line([sh,[dir*9,torso+1+f*.3],[dir*6,torso+7]],w.shirt,3);}
  ctx.restore();
 }
 function roughStone(b,t){
  const age=t-b.delay;
  if(age>1.1)return;
  const k=age<0?0:clamp(age/1.1),x=b.x+(age<0?0:b.side*(10+38*k)),y=b.y+(age<0?0:135*k*k),m=1-k*.35;
  ctx.save();ctx.translate(x,y);ctx.rotate(age<0?0:b.spin*k);ctx.scale(m,m);
  const s=b.side,w=b.reach,h=b.th;
  poly([[0,-h],[s*w*.65,-h*.91],[s*w,-h*.28],[s*w*.8,h*.8],[s*w*.31,h*1.1],[0,h*.7]],ink);
  if(age>=0){line([[s*w*.4,-h*.3],[s*w*.68,h*.2]],'#63513b',.8);}
  ctx.restore();
  if(age>=0&&age<.4){ctx.save();ctx.globalAlpha=1-age/.4;for(let j=0;j<3;j++)ellipse(x+b.side*(7+j*7),y-6-j*4,2+.5*j,2,cream);ctx.restore();}
 }
 function wheel(x,y,r,t){ellipse(x,y,r,r,ink,cream,.8);ellipse(x,y,r*.45,r*.45,'#858778');line([[x,y],[x+Math.cos(t)*r*.5,y+Math.sin(t)*r*.5]],cream,1);}
 function truck(x,y,sc,t,mode,flip=1){
  ctx.save();ctx.translate(x,y);ctx.scale(sc*flip,sc);
  const parked=mode===7||mode===2||mode===9;
  ellipse(0,4,42,5,'#34261c55');rect(-38,-14,68,10,'#626250',ink,1.5);
  poly([[11,-14],[11,-40],[30,-40],[43,-26],[43,-14]],yellow,ink,1.7);poly([[16,-36],[29,-36],[38,-27],[16,-27]],blue,ink,1);
  rect(33,-19,9,5,cream,ink,1);rect(15,-20,4,8,ink);
  ctx.save();ctx.translate(-35,-18);ctx.rotate(parked?-.10:Math.sin(t*.8)*.03);
  poly([[0,0],[-4,-26],[44,-26],[41,0]],'#dc9b3c',ink,1.8);
  for(let j=0;j<3;j++){poly([[4+j*12,-26],[7+j*12,-36],[13+j*12,-33],[16+j*12,-26]],ink);}
  line([[2,-19],[41,-19]],cream,2);line([[5,-24],[5,-3],[38,-3]],'#97682b',1.5);ctx.restore();
  wheel(-24,0,10,t*8);wheel(4,0,10,t*8);wheel(32,0,10,t*8);ctx.restore();
 }
 function excavator(x,y,t,mode){
  // Mini tracked digger works the right-hand site, scooping rubble beside H.
  const sc=Math.min(1.05,H/800),dig=mode===7||mode===2?0:Math.sin(t*1.6),lift=mode===6?-9:0;
  ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
  ellipse(0,3,46,5,'#36271955');rect(-38,-12,76,14,'#393b34',ink,2);
  for(let j=0;j<6;j++)ellipse(-29+j*12,-5,5,5,'#7a7d70',ink,.7);
  rect(-29,-20,56,9,'#b97b2d',ink,1.5);
  poly([[-22,-20],[-22,-49],[0,-49],[13,-32],[13,-20]],yellow,ink,1.7);
  poly([[-17,-44],[-1,-44],[7,-33],[-17,-33]],blue,ink,1);
  rect(14,-35,16,14,yellow,ink,1.4);line([[18,-31],[26,-31]],ink,1.3);
  const shoulder=[-19,-27],elbow=[-42,-48-dig*12+lift],hand=[-67,-21-dig*13+lift];
  line([shoulder,elbow,hand],ink,12);line([shoulder,elbow,hand],yellow,9);
  line([[-12,-26],[-36,-38-dig*9]],cream,2.5);
  ellipse(...elbow,3,3,ink);ellipse(...hand,3,3,ink);
  const angle=.3+dig*.5;
  ctx.save();ctx.translate(hand[0],hand[1]);ctx.rotate(angle);poly([[-4,-3],[-20,0],[-19,12],[-8,17],[1,11]],'#cc8d39',ink,1.6);line([[-20,1],[-24,5],[-24,9]],ink,2);ctx.restore();
  if(dig>.10)poly([[hand[0]-13,hand[1]+3],[hand[0]-5,hand[1]-4],[hand[0]+2,hand[1]+5]],ink);
  ctx.restore();
 }
 function crane(t,mode){
  const small=W<700,sc=small?.63:1,x=small?W*.055:W*.095,base=H*.493,height=Math.min(H*.38,330)*sc,top=base-height,tower=small?12:19,boom=Math.min(W*.23,320);
  ctx.save();ctx.globalAlpha=.98;
  rect(x-tower,top,tower*2,height,'#fdd44c',ink,2);
  for(let y=top;y<base-15;y+=22*sc){line([[x-tower,y],[x+tower,Math.min(base,y+22*sc)],[x-tower,Math.min(base,y+44*sc)]],ink,1.5);}
  rect(x-tower*1.5,base,tower*3,7*sc,'#6b6250',ink,2);rect(x-tower*.72,top+7,tower*1.44,21*sc,orange,ink,1.5);rect(x-7*sc,top+11,13*sc,9*sc,blue,ink,.8);
  // Lattice jib and trolley extend rightward, with a counterweight.
  rect(x-boom*.27,top-8*sc,boom*1.27,12*sc,yellow,ink,1.7);
  for(let i=0;i<9;i++){const xx=x-boom*.27+i*boom*1.27/9;line([[xx,top-7*sc],[xx+boom*1.27/9,top+3*sc]],ink,1);}
  line([[x,top-8*sc],[x,top-28*sc],[x+boom*.96,top-8*sc]],ink,1.7);rect(x-boom*.27,top+5*sc,boom*.16,13*sc,'#5c5b4f',ink,1);
  // A repeatable pick, lift, travel and lower sequence; the carried stone
  // swings differently in the wind and floats on the zero-gravity scene.
  const cycle=((t*.105)%1);
  // Descend empty, grab a rough stone, hoist, trolley towards the loading
  // area, descend to the waiting truck, release and return empty.
  let travel=0,depth=.29,carrying=false;
  if(cycle<.19){depth=mix(.29,.72,ease(cycle/.19));}
  else if(cycle<.34){carrying=true;depth=mix(.72,.29,ease((cycle-.19)/.15));}
  else if(cycle<.61){carrying=true;travel=ease((cycle-.34)/.27);}
  else if(cycle<.78){carrying=true;travel=1;depth=mix(.29,.88,ease((cycle-.61)/.17));}
  else if(cycle<.87){travel=1;depth=mix(.88,.29,ease((cycle-.78)/.09));}
  else travel=1-ease((cycle-.87)/.13);
  const sx=x+boom*mix(.86,.22,travel),len=height*depth+(mode===3?Math.sin(t*7)*5:0);
  const swing=(mode===3?16:3)*Math.sin(t*(mode===3?5:1.8)),hy=top+len-(mode===6?22:0),hx=sx+swing;
  rect(sx-6*sc,top-4*sc,12*sc,10*sc,ink);line([[sx,top+5*sc],[hx,hy]],cream,1.5);line([[hx,hy],[hx,hy+6*sc],[hx+4*sc,hy+7*sc]],ink,2);
  const r=small?9:15;if(carrying){poly([[hx-r,hy+11],[hx-r*.4,hy+4],[hx+r*.8,hy+6],[hx+r,hy+19],[hx-r*.5,hy+24]],ink,cream,.8);
  line([[hx,hy+4],[hx-r,hy+11],[hx+r,hy+19]],'#e7c68e',1);}ctx.restore();
 }
 function weather(mode,t){
  if(mode<0||alpha<.02)return;
  ctx.save();ctx.globalAlpha=alpha;
  if(mode===1){rect(0,0,W,H,'#14203a72');}
  if(mode===0){for(let i=0;i<7;i++){const x=W*(i+.5)/7,y=H*.14+Math.sin(t*2+i)*H*.055;line([[x-8,y],[x,y-8],[x-4,y-15]],'#ffdb57',2.5)}}
  if(mode===2||mode===3||mode===4||mode===10){const count=W<700?48:90;
   for(let i=0;i<count;i++){let x=((i*73.49+t*(mode===3?220:mode===2?-80:27))%W+W)%W,y=(i*113.81+t*(mode===2?280:mode===4?62:100))%H;
    if(mode===2)line([[x,y],[x-6,y+14]],'#d2edff',1.6);
    else if(mode===3)line([[x,y],[x+16,y+Math.sin(x)*4]],'#fff0ca',1.9);
    else if(mode===4)ellipse(x,y,2+i%3,2+i%3,cream);
    else{ctx.save();ctx.translate(x,y);ctx.rotate(i+t*4);rect(-4,-3,8,6,[yellow,pink,mint,purple,cream][i%5]);ctx.restore();}
   }
  }
  if(mode===5){for(let i=0;i<17;i++)star(W*(.08+(i%7)*.14),H*(.10+(i%5)*.19),3+3*Math.sin(t*4+i),[pink,blue,yellow][i%3],false);}
  if(mode===9){ctx.globalAlpha*=.42;for(let x=0;x<W;x+=30)line([[x,0],[x,H]],blue,.8);for(let y=0;y<H;y+=30)line([[0,y],[W,y]],blue,.8);}
  ctx.restore();
 }
 function paintFrame(t){
  ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);
  let target=active>=0?1:0;alpha=mix(alpha,target,.13);if(active>=0)visualMode=active;
  let mode=alpha>.12?visualMode:-1;
  // Conditions are visual reveals from the selected letter; title stays legible.
  if(mode===1||mode===9)weather(mode,t);
  const carveTime=workTime;
  const remaining=blocks.filter(b=>carveTime<b.delay+1.1).length;
  hero.dataset.roughBlocks=String(remaining);if(!remaining&&!finished){finished=true;hero.dataset.carved='true';}
  for(const block of blocks)roughStone(block,carveTime);
  crane(t,mode);if(W>900)excavator(W*.92,H*.49,t,mode);
  const truckSc=W<700?.53:Math.min(1.12,H/750),speed=mode===3?110:mode===7||mode===9?0:74;
  const p=((t*speed)%(W+170)+W+170)%(W+170)-85;
  truck(p,H-13,truckSc,t,mode);
  if(W>850){const c=(t*.105)%1,loadingX=W*.095+Math.min(W*.23,320)*.22;let hx;if(c<.33)hx=mix(-95,loadingX,ease(c/.33));else if(c<.79)hx=loadingX;else hx=mix(loadingX,W+100,ease((c-.79)/.21));truck(hx,H*.505,truckSc*.85,t,mode,1);}
  for(const w of crew){
   let x=w.x,y=w.y;
   if(w.kind==='chisel'){
    const live=w.blocks.find(b=>carveTime<b.delay+.15);if(live){x=clamp(live.x+live.side*18*w.scale,13,W-14);y=clamp(live.y+19*w.scale,43,H-10);w.side=live.side;}else{x=w.x;y=w.y;}w.drawX=mix(w.drawX??x,x,.095);w.drawY=mix(w.drawY??y,y,.095);x=w.drawX;y=w.drawY;
    if(mode===3)x+=Math.sin(t*5+w.phase)*4;if(mode===6)y-=4;
    scaffold(w,x,y);drawWorker(w,x,y,mode,t,true);
    if(mode===8){ctx.save();ctx.globalAlpha=alpha;line([[x-w.side*16*w.scale,y-17*w.scale],[x-w.side*17*w.scale,y-27*w.scale]],[pink,mint,purple][w.i%3],4);ctx.restore();}
   }else{
    x=clamp(w.x+Math.sin(t*.65+w.phase)*Math.min(95,W*.12),12,W-15);drawWorker(w,x,y,mode,t,false);
   }
  }
  if(mode!==1&&mode!==9)weather(mode,t);
  if(mode>=0)sticker(mode,t);
  // On startup an original tiny striped site sign anchors the story in the
  // first-name margin without laying instructions over the typography.
  if(W>=700&&sceneTime<9){const a=clamp((9-sceneTime)/1.1);ctx.save();ctx.globalAlpha=a;ctx.translate(W*.095,H*.535);ctx.rotate(-.06);rect(-53,-9,106,24,yellow,ink,2);ctx.font='700 13px Hand, sans-serif';ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('WORK IN PROGRESS',0,3);ctx.restore();}
 }
 function visible(){return ready&&!reduced.matches&&!document.hidden&&hero.dataset.repairState==='intact'&&Number(stage.dataset.workProgress||0)<.009&&!hero.classList.contains('is-squashing');}
 function request(){if(!frame&&visible())frame=requestAnimationFrame(loop);}
 function loop(now){frame=0;if(!visible()){last=0;canvas.hidden=true;return;}canvas.hidden=false;if(!last)last=now;const dt=Math.min(.05,(now-last)/1000);last=now;sceneTime+=dt;if(active<0||active===1||active===9)workTime+=dt*(active===1?.66:1);paintFrame(sceneTime);request();}
 function activate(i){if(reduced.matches||!visible())return;active=i;modeStart=sceneTime;hero.dataset.letterArt=String(i);hero.dataset.siteCondition=modes[i];status.textContent=descriptions[i];letters.forEach((el,j)=>el.dataset.conditionActive=String(j===i));request();}
 function clearMode(){active=-1;touchActive=-1;hero.dataset.siteCondition='Normal shift';letters.forEach(el=>el.dataset.conditionActive='false');}
 letters.forEach((el,i)=>{
  el.removeAttribute('aria-hidden');el.setAttribute('role','button');el.setAttribute('aria-label',el.textContent+', '+modes[i]);el.tabIndex=reduced.matches?-1:0;
  let tap=null;
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(hoverUntil);activate(i);}});
  el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&active===i){clearTimeout(hoverUntil);hoverUntil=setTimeout(clearMode,180);}});
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')tap=[e.clientX,e.clientY];});
  el.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'||!tap)return;const d=Math.hypot(e.clientX-tap[0],e.clientY-tap[1]);tap=null;if(d>14)return;if(touchActive===i)clearMode();else{touchActive=i;activate(i);}});
  el.addEventListener('pointercancel',()=>tap=null);
  el.addEventListener('focus',()=>activate(i));el.addEventListener('blur',()=>{if(active===i&&touchActive!==i)clearMode()});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(active===i)clearMode();else activate(i)}else if(e.key==='Escape')clearMode()});
 });
 function sync(){
  const v=visible();canvas.hidden=!v;letters.forEach(el=>el.tabIndex=v?0:-1);
  if(!v){if(frame)cancelAnimationFrame(frame);frame=0;last=0;clearMode();}
  else request();
 }
 new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['data-repair-state','class']});
 new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-work-progress']});
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',()=>{fit();sync()});
 addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{const current=sceneTime,currentWork=workTime;setup();sceneTime=current;workTime=currentWork;sync()},80)},{passive:true});
 document.fonts.ready.then(()=>{setup();sync()});
})();

'use strict';
(()=>{
 const root=document.querySelector('[data-halftone-mirror]');if(!root)return;
 const stage=root.querySelector('.camera-stage'),preview=root.querySelector('.camera-preview'),start=root.querySelector('.camera-start'),status=root.querySelector('.camera-status'),density=root.querySelector('.camera-density'),value=root.querySelector('.camera-density-value');
 let instance=null,stream=null,video=null,loading=false,p5Promise=null,activation=0;
 const W=640,H=420;
 let spacing=14;
 function show(s){status.textContent=s}
 function samplePattern(){
  const c=preview.getContext('2d');if(!c)return;c.fillStyle='#f5f5f1';c.fillRect(0,0,W,H);c.fillStyle='#181916';
  for(let x=spacing/2;x<W;x+=spacing)for(let y=spacing/2;y<H;y+=spacing){
   const a=Math.exp(-((x-W*.48)**2/(W*.24)**2+(y-H*.39)**2/(H*.33)**2)*2.2),b=Math.exp(-((x-W*.48)**2/(W*.37)**2+(y-H*.93)**2/(H*.38)**2)*2.8);
   const darkness=Math.min(1,a*.88+b*.82),size=Math.max(1,darkness*spacing*1.13);
   c.beginPath();c.arc(x,y,size/2,0,Math.PI*2);c.fill();
  }
 }
 function loadP5(){
  if(window.p5)return Promise.resolve(window.p5);
  if(!p5Promise)p5Promise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=root.dataset.p5;script.onload=()=>window.p5?resolve(window.p5):reject(new Error('p5 unavailable'));script.onerror=()=>reject(new Error('Could not load p5'));document.head.append(script);}).catch(e=>{p5Promise=null;throw e;});
  return p5Promise;
 }
 function stop(message='Camera off. The preview is an abstract sample, not a live image.'){
  activation++;loading=false;
  if(stream)stream.getTracks().forEach(track=>track.stop());stream=null;
  if(video){video.pause();video.srcObject=null;video=null;}
  if(instance){instance.remove();instance=null;}
  preview.hidden=false;root.classList.remove('camera-active');start.disabled=false;start.textContent='Enable camera ↗';start.setAttribute('aria-pressed','false');show(message);samplePattern();
 }
 async function launch(){
  if(instance||stream){stop();return;}
  if(loading)return;
  if(!navigator.mediaDevices?.getUserMedia){show('Camera access is not available in this browser. Open the HTTPS portfolio on a supported device.');return;}
  loading=true;const run=++activation;start.disabled=true;show('Waiting for camera permission…');
  let local=null;
  try{
   const P5=await loadP5();if(run!==activation)return;
   local=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false});
   if(run!==activation){local.getTracks().forEach(t=>t.stop());return;}
   stream=local;video=document.createElement('video');video.muted=true;video.playsInline=true;video.autoplay=true;video.srcObject=stream;await video.play();
   if(run!==activation){local.getTracks().forEach(t=>t.stop());return;}
   instance=new P5(p=>{
    let sample;
    p.setup=()=>{p.pixelDensity(1);const canvas=p.createCanvas(W,H);canvas.parent(stage);canvas.elt.setAttribute('aria-label','Live camera converted into a black dot halftone mirror');p.noStroke();p.frameRate(24);sample=p.createGraphics(640,480);sample.pixelDensity(1);};
    p.draw=()=>{
     p.background(245);
     if(!sample||!video||video.readyState<2)return;
     // Josh's original p5 webcam grid: mirror the image and map darker regions to larger black dots.
     // The sample canvas stays local, and the original video is never displayed or uploaded.
     sample.drawingContext.drawImage(video,0,0,640,480);sample.loadPixels();
     p.push();p.translate(W,0);p.scale(-1,1);p.fill(20);
     const scaleX=640/W,scaleY=480/H;
     for(let x=spacing/2;x<W;x+=spacing)for(let y=spacing/2;y<H;y+=spacing){
      const ix=Math.floor(x*scaleX),iy=Math.floor(y*scaleY),i=(ix+iy*640)*4;
      const brightness=(sample.pixels[i]+sample.pixels[i+1]+sample.pixels[i+2])/3;
      const dot=p.map(brightness,0,255,spacing*16/14,1);
      p.circle(x,y,dot);
     }
     p.pop();
    };
   });
   preview.hidden=true;root.classList.add('camera-active');start.textContent='Stop camera ×';start.setAttribute('aria-pressed','true');start.disabled=false;loading=false;show('Camera on. The image is processed locally on your device.');
   stream.getVideoTracks().forEach(t=>t.addEventListener('ended',()=>{if(stream)stop('Camera connection ended. Enable it again to continue.');},{once:true}));
  }catch(e){
   local?.getTracks().forEach(t=>t.stop());if(run!==activation)return;
   stop(e?.name==='NotAllowedError'?'Camera permission was declined. The abstract preview is still available.':'Could not start the camera. Check your device and browser permissions.');
  }
 }
 start.addEventListener('click',launch);
 density.addEventListener('input',()=>{spacing=Number(density.value);value.textContent=spacing+'px';if(!instance)samplePattern()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(stream||loading))stop('Camera paused when you left the page. Enable it again when ready.');});
 addEventListener('pagehide',()=>stop());
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&(stream||loading))stop('Camera stopped when you scrolled away. Enable it again when ready.');},{threshold:.01}).observe(root);
 samplePattern();
})();

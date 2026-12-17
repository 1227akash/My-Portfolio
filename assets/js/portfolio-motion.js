/* Portfolio enhancement: preserve the existing editorial design and interactions. */
(() => {
  'use strict';
  const doc=document.documentElement;
  const motionButton=document.getElementById('v7Motion');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const desktop=matchMedia('(hover: hover) and (pointer: fine) and (min-width: 821px)');
  const enabled=()=> !reduce.matches && !doc.classList.contains('v7-paused') && !document.hidden;
  const canvas=document.createElement('canvas');
  canvas.id='portfolio-motion-canvas';
  canvas.setAttribute('aria-hidden','true');
  canvas.hidden=true;
  const webgl=document.createElement('div');
  webgl.id='portfolio-snow-webgl';
  webgl.setAttribute('aria-hidden','true');
  webgl.hidden=true;
  document.body.append(webgl,canvas);
  const ctx=canvas.getContext('2d');
  let width=0,height=0,dpr=1,flakes=[],bursts=[],frame=0,last=0;
  let gpu=null,gpuRunning=false,gpuLoading=false,gpuFailed=false;
  const random=(lo,hi)=>lo+Math.random()*(hi-lo);
  const flake=()=>({x:random(0,width),y:random(0,height),r:random(.7,2.2),speed:random(14,42),drift:random(4,13),phase:random(0,Math.PI*2),alpha:random(.24,.64)});
  function resize(){
    const nextDpr=Math.min(devicePixelRatio||1,desktop.matches?1.35:1.15);
    const nextHeight=desktop.matches?innerHeight:Math.ceil(innerHeight/160)*160;
    if(width===innerWidth && height===nextHeight && dpr===nextDpr)return;
    width=innerWidth;height=nextHeight;dpr=nextDpr;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(desktop.matches?100:44,Math.max(20,Math.round(width*height/14000)));
    flakes=Array.from({length:count},flake);
    last=0;
  }
  resize();

  // A single lightweight Canvas2D fallback + feedback layer. It is inert to
  // clicks and scroll, and stops requesting frames whenever it is idle.
  function draw(now){
    frame=0;
    if(!enabled() || !ctx) return;
    if(gpuRunning && !bursts.length){ctx.clearRect(0,0,width,height);last=0;return;}
    // Keep input feedback at display speed. Snow alone needs fewer repaints.
    if(!bursts.length && last && now-last < 1000/45-1){schedule();return;}
    const dt=last?Math.min((now-last)/1000,.05):0;
    last=now;
    ctx.clearRect(0,0,width,height);
    if(!gpuRunning){
      ctx.fillStyle='#fffaf0';
      for(const f of flakes){
        f.y+=f.speed*dt;f.phase+=dt*.55;f.x+=Math.sin(f.phase)*f.drift*dt;
        if(f.y>height+5){f.y=-5;f.x=random(0,width);}
        if(f.x< -5)f.x=width+5;if(f.x>width+5)f.x=-5;
        ctx.globalAlpha=f.alpha;
        ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
      }
    }
    // ClickSpark-inspired radial feedback, implemented for the static site
    // (no React dependency). Only actual successful/meaningful controls use it.
    bursts=bursts.filter(b=>now-b.start<380);
    ctx.lineCap='round';ctx.lineWidth=1.5;
    for(const b of bursts){
      const p=Math.max(0,(now-b.start)/380),ease=1-Math.pow(1-p,3);
      ctx.globalAlpha=(1-p)*.82;
      ctx.strokeStyle=b.color;
      for(let n=0;n<8;n++){
        const a=n*Math.PI/4+b.rotation,r=7+26*ease,len=7*Math.pow(1-p,1.6);
        ctx.beginPath();
        ctx.moveTo(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r);
        ctx.lineTo(b.x+Math.cos(a)*(r+len),b.y+Math.sin(a)*(r+len));
        ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
    if(!gpuRunning||bursts.length) frame=requestAnimationFrame(draw);
  }
  function schedule(){if(ctx&&enabled()&&!frame&&(!gpuRunning||bursts.length))frame=requestAnimationFrame(draw);}
  function stopCanvas(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;bursts=[];if(ctx)ctx.clearRect(0,0,width,height);}
  function spark(el,color='#eacba0'){
    if(!enabled()||!ctx)return;
    const r=el.getBoundingClientRect();
    if(r.bottom<0||r.top>height||r.right<0||r.left>width)return;
    if(bursts.length>=6)bursts.shift();
    bursts.push({x:r.left+r.width/2,y:r.top+r.height/2,start:performance.now(),rotation:Math.random()*Math.PI/4,color});
    schedule();
  }

  // GPU enhancement is loaded only after the page is ready, on capable
  // desktop devices. Small/touch devices and WebGL failures use Canvas2D.
  function loadScript(src){
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
    });
  }
  async function tryGPU(){
    if(gpu||gpuLoading||gpuFailed||!enabled()||!desktop.matches||navigator.connection?.saveData||
       (navigator.deviceMemory&&navigator.deviceMemory<4))return;
    // Avoid fetching hundreds of KB if WebGL is unavailable.
    const probe=document.createElement('canvas');
    let gl;
    try{gl=probe.getContext('webgl2')||probe.getContext('webgl');}catch{}
    if(!gl){gpuFailed=true;return;}
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    gpuLoading=true;
    try{
      if(!window.THREE) await loadScript('assets/vendor/three-0.134.0.min.js');
      const {createSnow}=await import('./vanta-snow.js?v=2');
      if(!enabled()||!desktop.matches)return;
      webgl.hidden=false;
      gpu=createSnow(webgl,window.THREE);
      gpuRunning=true;
      gpu.renderer.domElement.addEventListener('webglcontextlost',()=>{
        gpuFailed=true;stopGPU();webgl.hidden=true;
        const failed=gpu;gpu=null;gpuRunning=false;
        try{const renderer=failed.renderer;failed.destroy();renderer?.dispose();}catch{}
        webgl.replaceChildren();schedule();
      },{once:true});
      stopCanvas();schedule();
    }catch{
      gpuFailed=true;gpuRunning=false;
      webgl.replaceChildren();webgl.hidden=true;
      schedule();
    }finally{gpuLoading=false;}
  }
  function stopGPU(){
    if(gpu&&gpuRunning){cancelAnimationFrame(gpu.req);gpuRunning=false;gpu.prevNow=0;}
    webgl.hidden=true;
  }
  function resumeGPU(){
    if(!gpu||gpuRunning||!desktop.matches)return;
    webgl.hidden=false;gpu.resize();gpu.prevNow=0;gpu.animationLoop();gpuRunning=true;
    stopCanvas();
  }

  // Lenis operates only on traditional mouse/trackpad desktop scrolling.
  // Native touch, keyboard and nested diary/slider interactions remain intact.
  let lenis=null;
  function syncScroll(){
    if(enabled()&&desktop.matches&&window.Lenis){
      if(!lenis){
        lenis=new Lenis({autoRaf:true,lerp:.105,smoothWheel:true,syncTouch:false,anchors:true,
          prevent:node=>node instanceof Element&&!!node.closest('.memory-book,.poetry-book,input,textarea,select,dialog,.v21-books,[data-lenis-prevent]')});
      }
    }else if(lenis){lenis.destroy();lenis=null;}
  }

  // GSAP / ScrollTrigger: modest entrance feedback on the existing card
  // titles, with no transforms on the sticky journey or its scroll scheduler.
  const gsap=window.gsap,trigger=window.ScrollTrigger;
  if(gsap&&trigger)gsap.registerPlugin(trigger);
  const titleTargets=[...document.querySelectorAll('.show-card .card-top h3')];
  let entranceContext;
  function syncEntrances(){
    if(!gsap||!trigger)return;
    if(!enabled()){entranceContext?.revert();entranceContext=null;return;}
    if(entranceContext)return;
    entranceContext=gsap.context(()=>{
      titleTargets.forEach(el=>{
        if(el.dataset.portfolioEntered)return;
        el.classList.add('portfolio-entry');
        gsap.fromTo(el,{'--portfolio-entry-y':'5px','--portfolio-entry-opacity':.87},{
          '--portfolio-entry-y':'0px','--portfolio-entry-opacity':1,duration:.42,ease:'power2.out',
          scrollTrigger:{trigger:el,start:'top 92%',once:true},
          onComplete:()=>{el.dataset.portfolioEntered='true';}
        });
      });
    });
  }
  function press(el){
    if(!enabled()||!gsap)return;
    el.classList.add('portfolio-press');
    gsap.fromTo(el,{'--portfolio-press-scale':.96},{'--portfolio-press-scale':1,
      duration:.32,ease:'back.out(1.7)',overwrite:true});
  }
  const controls='#v17Play,#v17Prev,#v17Next,.v17-track,.v25-see-more,#memoryPrev,#memoryNext,.poetry-choice,#poetryPrev,#poetryNext,#poetryClose,#plugCableBtn,#gadgetDial';
  document.addEventListener('click',event=>{
    const el=event.target instanceof Element?event.target.closest(controls):null;
    if(!el||el.disabled)return;
    press(el);
    if(el.matches('.poetry-choice'))spark(el,'#ead3a2');
    if(el.matches('#plugCableBtn,#gadgetDial')&&document.getElementById('contactGadget')?.classList.contains('is-on'))spark(el,'#eacba0');
  });

  // Feedback and skeleton states are driven by real data/loading events.
  const audio=document.getElementById('v17Audio'),deck=document.getElementById('v17Deck');
  const seek=document.getElementById('v17Seek'),volume=document.getElementById('v17Volume');
  const notice=document.getElementById('v17AudioNotice');
  if(notice){notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');}
  if(audio&&deck){
    const loading=()=>{if(audio.getAttribute('src'))deck.setAttribute('aria-busy','true');};
    const done=()=>deck.setAttribute('aria-busy','false');
    ['loadstart','waiting','stalled','seeking'].forEach(name=>audio.addEventListener(name,loading));
    ['canplay','playing','pause','error','emptied','seeked','ended'].forEach(name=>audio.addEventListener(name,done));
    audio.addEventListener('playing',()=>spark(document.getElementById('v17Play'),'#e13a2e'));
  }
  function rangeFeedback(){
    if(volume)volume.setAttribute('aria-valuetext',volume.value+' percent');
    if(seek&&audio){const seconds=Math.round(audio.currentTime||0);seek.setAttribute('aria-valuetext',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'));}
  }
  volume?.addEventListener('input',rangeFeedback);seek?.addEventListener('input',rangeFeedback);
  audio?.addEventListener('timeupdate',rangeFeedback);rangeFeedback();

  const photo=document.getElementById('memoryImage');
  if(photo){
    const holder=photo.closest('.memory-photo');
    const photoState=()=>holder?.classList.toggle('portfolio-photo-loading',!photo.complete&&!!photo.getAttribute('src'));
    photo.addEventListener('load',photoState);photo.addEventListener('error',photoState);
    new MutationObserver(photoState).observe(photo,{attributes:true,attributeFilter:['src']});photoState();
  }
  const gadget=document.getElementById('contactGadget'),plug=document.getElementById('plugCableBtn'),dial=document.getElementById('gadgetDial');
  if(gadget&&plug){
    dial?.setAttribute('role','button');dial?.setAttribute('tabindex','0');dial?.setAttribute('aria-label','Toggle contact gadget power');
    const update=()=>{const state=String(gadget.classList.contains('is-on'));plug.setAttribute('aria-pressed',state);dial?.setAttribute('aria-pressed',state);};
    new MutationObserver(update).observe(gadget,{attributes:true,attributeFilter:['class']});
    dial?.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();dial.click();}});update();
  }
  function sync(){
    const active=enabled();
    canvas.hidden=!active;
    if(!active){
      stopGPU();stopCanvas();gsap?.killTweensOf('.portfolio-press');
      document.querySelectorAll('.portfolio-press').forEach(el=>el.style.removeProperty('--portfolio-press-scale'));
    }
    else {
      if(desktop.matches&&gpu)resumeGPU();else if(!desktop.matches)stopGPU();
      schedule();
      if(document.readyState==='complete')tryGPU();
    }
    syncScroll();syncEntrances();
  }
  let resizeFrame=0;
  addEventListener('resize',()=>{
    if(resizeFrame)return;
    resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize();schedule();});
  },{passive:true});
  document.addEventListener('visibilitychange',sync);
  motionButton?.addEventListener('click',sync);
  reduce.addEventListener('change',sync);
  desktop.addEventListener('change',sync);
  addEventListener('pagehide',()=>{stopGPU();stopCanvas();lenis?.destroy();lenis=null;});
  addEventListener('pageshow',sync);
  addEventListener('load',()=>{if(window.requestIdleCallback)requestIdleCallback(tryGPU,{timeout:1800});else setTimeout(tryGPU,700);},{once:true});
  sync();
})();

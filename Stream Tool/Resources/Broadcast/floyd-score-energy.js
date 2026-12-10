/* Floyd scorebug texture: fractured pixel bands with independently drifting light. */
(() => {
 if (document.body.classList.contains('versus-screen')) return;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const panels = [...document.querySelectorAll('.scorebug .side')].map((side, sideIndex) => {
  const canvas=document.createElement('canvas');canvas.className='floyd-reference-energy';canvas.setAttribute('aria-hidden','true');side.prepend(canvas);
  const texture=document.createElement('canvas'),ctx=canvas.getContext('2d'),tx=texture.getContext('2d');
  let width=0,height=0,primary='',secondary='',pieces=[],rays=[],seed=4301+sideIndex*683;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function rebuild(){
   const w=side.clientWidth,h=side.clientHeight,style=getComputedStyle(side),p=style.getPropertyValue('--primary').trim(),s=style.getPropertyValue('--secondary').trim();
   if(!w||!h)return;
   if(w===width&&h===height&&p===primary&&s===secondary)return;
   width=canvas.width=texture.width=w;height=canvas.height=texture.height=h;primary=p;secondary=s;seed=4301+sideIndex*683;
   tx.clearRect(0,0,w,h);tx.fillStyle='#030916';tx.fillRect(0,0,w,h);
   // Angled ribbons in the same direction, interrupted by triangular fragments.
   for(let i=0;i<36;i++){const x=random()*(w+220)-120,band=3+random()*25;tx.globalAlpha=.08+random()*.22;tx.fillStyle=i%7===0?secondary:primary;tx.beginPath();tx.moveTo(x,h);tx.lineTo(x+band,h);tx.lineTo(x+band+h*1.1,0);tx.lineTo(x+h*1.1,0);tx.closePath();tx.fill();}
   for(let i=0;i<400;i++){const x=random()*w,y=random()*h,size=2+Math.floor(random()*9),band=Math.sin((x+y*1.1)/33);if(band<-.45&&random()<.78)continue;tx.globalAlpha=.07+random()*.48;tx.fillStyle=random()<.10?secondary:primary;
    if(random()<.4){tx.beginPath();tx.moveTo(x,y);tx.lineTo(x+size,y);tx.lineTo(x+size,y-size);tx.closePath();tx.fill()}else tx.fillRect(x,y,size,size);
    if(size>7&&random()<.35){tx.globalAlpha=.14;tx.strokeStyle='#e3f4ff';tx.strokeRect(x+.5,y+.5,size-1,size-1)}
   }
   tx.globalAlpha=1;
   pieces=Array.from({length:65},()=>({x:random()*w,y:random()*h,size:2+random()*5,speed:3+random()*9,phase:random()*6,accent:random()<.12}));
   rays=Array.from({length:9},()=>({x:random()*(w+250)-120,y:random()*h,speed:12+random()*24,length:45+random()*105,phase:random()*12,accent:random()<.2}));
  }
  function render(t){
   rebuild();if(!width||!height)return;ctx.clearRect(0,0,width,height);ctx.drawImage(texture,0,0);
   if(reduced.matches)return;
   for(const p of pieces){const direction=sideIndex===0?1:-1;const x=((p.x+direction*t*p.speed)%(width+20)+(width+20))%(width+20)-10,y=p.y;ctx.fillStyle=p.accent?secondary:primary;ctx.globalAlpha=.10+.38*Math.pow(Math.max(0,Math.sin(t*.7+p.phase)),3);ctx.fillRect(x,y,p.size,p.size)}
   ctx.lineCap='butt';for(const r of rays){const direction=sideIndex===0?1:-1;const span=width+250;const x=((r.x+direction*t*r.speed)%span+span)%span-120,y=r.y,glow=.12+.28*Math.pow(Math.max(0,Math.sin(t*.55+r.phase)),4);ctx.globalAlpha=glow;ctx.strokeStyle=r.accent?secondary:primary;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=9;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r.length,y-r.length);ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=glow*.65;ctx.lineWidth=.7;ctx.strokeStyle='#e6f6ff';ctx.stroke()}
   ctx.globalAlpha=1;
  }
  return {render};
 });
 let frame,last=0,phase=0;
 function tick(now){frame=requestAnimationFrame(tick);if(now-last<1000/30||document.hidden)return;const delta=last?Math.min((now-last)/1000,.1):0;last=now;if(document.body.dataset.theme!=='floyd')return;if(!reduced.matches)phase+=delta;for(const p of panels)p.render(phase)}
 document.addEventListener('visibilitychange',()=>{last=performance.now()});
 addEventListener('pagehide',()=>cancelAnimationFrame(frame));frame=requestAnimationFrame(tick);
})();

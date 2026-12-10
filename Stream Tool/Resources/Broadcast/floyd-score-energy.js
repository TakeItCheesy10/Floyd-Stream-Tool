/* Horizontal Floyd energy, drawn once in outside-to-center coordinates and mirrored for the away side. */
(() => {
 if (document.body.classList.contains('versus-screen')) return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const panels=[...document.querySelectorAll('.scorebug .side')].map((side,index)=>{
  const canvas=document.createElement('canvas');canvas.className='floyd-reference-energy';canvas.setAttribute('aria-hidden','true');side.prepend(canvas);
  const texture=document.createElement('canvas'),ctx=canvas.getContext('2d'),tx=texture.getContext('2d');
  let width=0,height=0,primary='',secondary='',seed=4301,particles=[],streaks=[];
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function rebuild(){
   const w=side.clientWidth,h=side.clientHeight,style=getComputedStyle(side),p=style.getPropertyValue('--primary').trim(),s=style.getPropertyValue('--secondary').trim();
   if(!w||!h)return;if(w===width&&h===height&&p===primary&&s===secondary)return;
   width=canvas.width=texture.width=w;height=canvas.height=texture.height=h;primary=p;secondary=s;seed=4301;
   tx.fillStyle='#030916';tx.fillRect(0,0,w,h);
   // Lift the primary color under the existing texture without changing its motion.
   tx.globalAlpha=.30;tx.fillStyle=primary;tx.fillRect(0,0,w,h);tx.globalAlpha=1;
   for(let i=0;i<28;i++){const y=random()*h,bar=2+random()*10;tx.globalAlpha=.06+random()*.18;tx.fillStyle=i%8===0?s:p;tx.fillRect(0,y,w,bar)}
   for(let i=0;i<270;i++){const x=random()*w,y=random()*h,size=2+Math.floor(random()*9);tx.globalAlpha=.08+random()*.42;tx.fillStyle=random()<.1?s:p;tx.fillRect(x,y,size,size);if(random()<.22)tx.fillRect(x+size,y,size*2,Math.max(1,size/3))}
   tx.globalAlpha=1;
   particles=Array.from({length:45},()=>({x:random()*w,y:random()*h,size:2+random()*5,speed:24+random()*30,accent:random()<.12}));
   streaks=Array.from({length:8},()=>({offset:random()*(w+250),y:8+random()*(h-16),speed:70+random()*70,length:45+random()*110,accent:random()<.2}));
  }
  function render(t){
   rebuild();if(!width||!height)return;
   ctx.clearRect(0,0,width,height);ctx.save();
   if(index===1){ctx.translate(width,0);ctx.scale(-1,1)}
   ctx.drawImage(texture,0,0);
   if(!reduced.matches){
    for(const p of particles){const x=(p.x+t*p.speed)%(width+20)-10;ctx.fillStyle=p.accent?secondary:primary;ctx.globalAlpha=.26;ctx.fillRect(x,p.y,p.size,p.size)}
    for(const r of streaks){const x=(r.offset+t*r.speed)%(width+r.length+100)-r.length-50;
     const grad=ctx.createLinearGradient(x-r.length,r.y,x,r.y);grad.addColorStop(0,'transparent');grad.addColorStop(.8,r.accent?secondary:primary);grad.addColorStop(1,'#ffffff');
     ctx.globalAlpha=.8;ctx.fillStyle=grad;ctx.fillRect(x-r.length,r.y,r.length,2);ctx.fillRect(x-5,r.y-1,5,4);
    }
   }
   ctx.restore();ctx.globalAlpha=1;
  }
  return {render};
 });
 let frame,last=0,phase=0;
 function tick(now){frame=requestAnimationFrame(tick);if(now-last<1000/30||document.hidden)return;const delta=last?Math.min((now-last)/1000,.1):0;last=now;if(document.body.dataset.theme!=='floyd')return;if(!reduced.matches)phase+=delta;for(const p of panels)p.render(phase)}
 document.addEventListener('visibilitychange',()=>{last=performance.now()});
 addEventListener('pagehide',()=>cancelAnimationFrame(frame));frame=requestAnimationFrame(tick);
})();

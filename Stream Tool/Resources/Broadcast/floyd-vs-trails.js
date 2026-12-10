/* Moving highlights follow the edges of the Floyd VS portrait cards. */
(() => {
 if(!document.body.classList.contains('versus-screen'))return;
 const arena=document.querySelector('.arena');if(!arena)return;
 const canvas=document.createElement('canvas');canvas.className='floyd-vs-trails';canvas.width=1920;canvas.height=1080;canvas.setAttribute('aria-hidden','true');arena.append(canvas);
 const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const paths=[
  [[96,232],[140,196],[810,196],[854,240],[854,734]],
  [[1064,734],[1064,240],[1108,196],[1780,196],[1824,232]],
  [[76,870],[896,870]],[[1024,870],[1844,870]],
  [[68,930],[350,930],[404,900],[700,900]],[[1220,900],[1516,900],[1570,930],[1852,930]]
 ].map((points,i)=>{let length=0;const segments=points.slice(1).map((b,n)=>{const a=points[n],start=length;length+=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,b,start,end:length}});return {segments,length,side:i%2,phase:i*.213}});
 let frame,last=0,clock=0;
 function render(now){
  frame=requestAnimationFrame(render);if(document.hidden||now-last<33)return;const delta=last?Math.min((now-last)/1000,.1):0;last=now;if(document.body.dataset.theme!=='floyd'){ctx.clearRect(0,0,1920,1080);return}if(!motion.matches)clock+=delta;
  const t=motion.matches ? .26:(clock%8)/8,styles=getComputedStyle(document.body),colors=[styles.getPropertyValue('--p1-primary').trim()||'#2374ff',styles.getPropertyValue('--p2-primary').trim()||'#ed182e'];
  ctx.clearRect(0,0,1920,1080);
  for(const path of paths){const head=((t*2+path.phase)%1)*(path.length+200)-20;
   for(let i=0;i<12;i++){const alpha=(1-i/12)**1.6;
    for(const {a,b,start,end} of path.segments){const lo=Math.max(start,head-(i+1)*14),hi=Math.min(end,head-i*14);if(lo>=hi)continue;const p=(lo-start)/(end-start),q=(hi-start)/(end-start);ctx.beginPath();ctx.moveTo(a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p);ctx.lineTo(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q);ctx.globalAlpha=alpha*.42;ctx.strokeStyle=colors[path.side];ctx.lineWidth=10;ctx.stroke();ctx.globalAlpha=alpha*.9;ctx.strokeStyle='#e1f1ff';ctx.lineWidth=2;ctx.stroke()}
   }
  }
  ctx.globalAlpha=1;
 }
 document.addEventListener('visibilitychange',()=>{last=performance.now()});addEventListener('pagehide',()=>cancelAnimationFrame(frame));frame=requestAnimationFrame(render);
})();

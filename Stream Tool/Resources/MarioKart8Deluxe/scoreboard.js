(() => {
 const $=id=>document.getElementById(id);let previous='';
 function show(id,value){const el=$(id),next=String(value);if(el.textContent===next)return;el.textContent=next;if(previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.4,filter:'brightness(2)'},{opacity:1,filter:'brightness(1)'}],{duration:350,easing:'ease-out'})}}
 async function refresh(){try{const response=await fetch('/api/state',{cache:'no-store'});if(!response.ok)throw Error('Match unavailable');const state=await response.json();if(state.gameId!=='mario-kart-8-deluxe'){document.body.hidden=true;previous='';return}document.body.hidden=false;const key=JSON.stringify(state.match);if(key===previous)return;const m=state.match;for(const p of ['p1','p2']){show(p+'Team',m[p+'Team']||(p==='p1'?'HOME TEAM':'AWAY TEAM'));show(p+'Score',m[p+'NScore']??0);document.body.style.setProperty('--'+p+'-primary',m[p+'PrimaryColor']||(p==='p1'?'#203cff':'#ff3126'));document.body.style.setProperty('--'+p+'-secondary',m[p+'SecondaryColor']||'#ffffff')}previous=key}catch(error){console.warn(error.message)}finally{setTimeout(refresh,500)}}
 refresh();
})();

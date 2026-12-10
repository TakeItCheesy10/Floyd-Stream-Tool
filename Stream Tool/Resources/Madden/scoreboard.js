(() => {
 const $=id=>document.getElementById(id);let previous='';
 function ink(hex){const v=hex.replace('#','');const [r,g,b]=[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return (.2126*r+.7152*g+.0722*b)>.36?'color-mix(in srgb, '+hex+' 65%, black)':hex}
 function fit(el){el.style.fontSize='26px';for(let size=26;size>14&&el.scrollWidth>el.clientWidth;size--)el.style.fontSize=(size-1)+'px'}
 async function refresh(){try{const r=await fetch('/api/state',{cache:'no-store'});if(!r.ok)throw Error('Match unavailable');const s=await r.json();if(s.gameId!=='madden'){document.body.hidden=true;previous='';return}document.body.hidden=false;const key=JSON.stringify(s.match);if(key===previous)return;for(const p of ['p1','p2']){const side=document.querySelector(p==='p1'?'.home':'.away'),team=window.NFL_TEAMS.find(t=>t.name===s.match[p+'NflTeam']),primary=team?.primary||'#26323c';side.style.setProperty('--ink',ink(primary));const label=$(p+'Name');label.textContent=s.match[p+'Name']||(p==='p1'?'HOME PLAYER':'AWAY PLAYER');fit(label)}previous=key}catch(e){console.warn(e.message)}finally{setTimeout(refresh,500)}}refresh();
})();

// Claude OS · js/window-switcher.js · System: window-switcher.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- window switcher ----------
const SW={on:false,i:0,list:[]};
function swOpen(dir){const ws=[...WM.wins.values()].filter(w=>w.desk===WM.desk).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);if(!ws.length)return;
 if(!SW.on){SW.on=true;SW.list=ws;SW.i=ws.length>1?1:0}else SW.i=(SW.i+dir+SW.list.length)%SW.list.length;let o=$('#sw');if(!o){o=el('div');o.id='sw';o.setAttribute('role','listbox');o.setAttribute('aria-label','Windows');document.body.append(o)}
 o.innerHTML=SW.list.map((w,i)=>`<div class="${i===SW.i?'on':''}" role="option" aria-selected="${i===SW.i}">${tile(w.app)}<span>${esc(w.el.querySelector('header h2')?.textContent||w.app.name)}</span></div>`).join('');o.classList.add('on')}
function swClose(go){const o=$('#sw');o?.classList.remove('on');if(SW.on&&go){const w=SW.list[SW.i];if(w&&WM.wins.has(w.key)){w.el.classList.remove('min');focus(w)}}SW.on=false}
function tileAll(){const ws=[...WM.wins.values()].filter(w=>w.desk===WM.desk&&!w.el.classList.contains('min'));if(!ws.length)return;const n=ws.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),WA=workArea(),H=WA.h,Wd=WA.w-8;
 ws.forEach((w,i)=>{const c=i%cols,r=Math.floor(i/cols);w.el.classList.remove('max');Object.assign(w.el.style,{left:WA.x+4+c*Wd/cols+'px',top:4+r*(H-4)/rows+'px',width:Wd/cols-6+'px',height:(H-4)/rows-6+'px'})})}

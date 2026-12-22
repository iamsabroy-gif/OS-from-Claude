// Claude OS · js/window-switcher.js · System: window-switcher.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- window switcher ----------
// Alt+` lists the windows on this desktop. Alt+Shift+` lists only the front app's windows, on every desktop.
const SW={on:false,i:0,list:[],app:null};
const byZ=ws=>ws.sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);
// A hidden window may be waiting to redraw, and its title with it.
const winTitle=w=>{freshWin(w);return w.el.querySelector('header h2')?.textContent||w.app.name};
const winTag=w=>w.desk!==WM.desk?'Desktop '+(w.desk+1)+(w.el.classList.contains('min')?', minimized':''):w.el.classList.contains('min')?'Minimized':'';
// An app's windows (as the dock groups them), most recently in front first.
const appWins=id=>byZ([...WM.wins.values()].filter(w=>dockKeyOf(w)===id));
function swOpen(dir,appOnly){
 if(!SW.on){let ws;
  if(appOnly){const id=WM.top&&dockKeyOf(WM.top);if(!id)return;ws=appWins(id);SW.app=id}
  else{ws=byZ([...WM.wins.values()].filter(w=>w.desk===WM.desk));SW.app=null}
  if(!ws.length)return;SW.on=true;SW.list=ws;SW.i=ws.length>1?(dir>0?1:ws.length-1):0}
 else SW.i=(SW.i+dir+SW.list.length)%SW.list.length;
 let o=$('#sw');if(!o){o=el('div');o.id='sw';o.setAttribute('role','listbox');document.body.append(o)}
 o.setAttribute('aria-label',SW.app?appOf(SW.app).name+' windows':'Windows');
 o.innerHTML=(SW.app?`<p class="swt">${esc(appOf(SW.app).name)} · ${SW.list.length} window${SW.list.length>1?'s':''}</p>`:'')+SW.list.map((w,i)=>{const t=winTag(w);return `<div class="${i===SW.i?'on':''}" role="option" aria-selected="${i===SW.i}">${tile(w.app)}<span>${esc(winTitle(w))}</span>${t?`<small>${esc(t)}</small>`:''}</div>`}).join('');
 o.classList.add('on');announce(winTitle(SW.list[SW.i]))}
function swClose(go){const o=$('#sw');o?.classList.remove('on');if(SW.on&&go){const w=SW.list[SW.i];if(w&&WM.wins.has(w.key)){if(w.desk!==WM.desk)switchDesk(w.desk);w.el.classList.remove('min');focus(w);renderDock()}}SW.on=false;SW.app=null}
// Lay windows out in a grid over the work area. tileAll does every visible window on this desktop.
function tileWins(ws){if(!ws.length)return;const n=ws.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),WA=workArea(),H=WA.h,Wd=WA.w-8;
 ws.forEach((w,i)=>{const c=i%cols,r=Math.floor(i/cols);glide(w,()=>{w.el.classList.remove('max');Object.assign(w.el.style,{left:WA.x+4+c*Wd/cols+'px',top:4+r*(H-4)/rows+'px',width:Wd/cols-6+'px',height:(H-4)/rows-6+'px'})})})}
function tileAll(){tileWins([...WM.wins.values()].filter(w=>w.desk===WM.desk&&!w.el.classList.contains('min')))}

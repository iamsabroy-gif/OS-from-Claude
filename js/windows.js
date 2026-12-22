// Claude OS · js/windows.js · System: an app's windows from the dock, per-app window actions, and the Show all windows overview.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.

// Bring a window forward, from wherever it is: minimized or on another desktop.
function showWin(w){if(!WM.wins.has(w.key))return;if(w.desk!==WM.desk)switchDesk(w.desk);w.el.classList.remove('min');focus(w);renderDock()}

// ---------- one app's windows ----------
// Tile the app's windows on this desktop (or, if it has none here, on the desktop of its latest window).
function appTile(id){const ws=appWins(id);if(!ws.length)return;const d=ws.some(w=>w.desk===WM.desk)?WM.desk:ws[0].desk;if(d!==WM.desk)switchDesk(d);
 const l=ws.filter(w=>w.desk===d);l.forEach(w=>w.el.classList.remove('min'));tileWins(l);[...l].reverse().forEach(w=>focus(w));renderDock()}
function appMinAll(id){appWins(id).forEach(w=>w.el.classList.add('min'));pickTop();renderDock()}
// Keep the window that was most recently in front; close the rest.
function appCloseOthers(id){appWins(id).slice(1).forEach(w=>closeWin(w))}
// The dock click with several windows, when Settings says to step through them: the next one each click.
function appCycle(id){const ws=[...WM.wins.values()].filter(w=>dockKeyOf(w)===id);if(!ws.length)return;
 const i=ws.indexOf(WM.top);showWin(i<0||WM.top.el.classList.contains('min')?appWins(id)[0]:ws[(i+1)%ws.length])}

// ---------- the dock's window list ----------
// Lists every window of the app by title (minimized ones and other desktops marked), each with a close button.
// full: the right-click menu, which adds the app's actions and `extra` (pin, move, dock settings).
const DM={id:null,rect:null,opts:{}};
function dockMenu(id,anchor,opts={}){DM.id=id;DM.rect=anchor.getBoundingClientRect();DM.opts=opts;closeMenus();drawDockMenu();$('#ctx').classList.add('on');placeDockMenu()}
function placeDockMenu(){const m=$('#ctx'),r=DM.rect,p=innerWidth<=700?'bottom':settings.dockPos||'bottom',w=m.offsetWidth,h=m.offsetHeight;let x,y;
 if(p==='left'){x=r.right+8;y=r.top}else if(p==='right'){x=r.left-w-8;y=r.top}else{x=r.left+r.width/2-w/2;y=r.top-h-8}
 m.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';m.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px'}
function drawDockMenu(focusAt){
 const id=DM.id,a=appOf(id),m=$('#ctx'),ws=appWins(id),{full,extra=[]}=DM.opts;m.innerHTML='';m.dataset.for=id;
 const item=(label,fn)=>{if(!label)return m.append(el('hr'));const b=el('button',null,label);b.setAttribute('role','menuitem');b.onclick=()=>{closeMenus();fn()};m.append(b)};
 if(ws.length){
  m.append(el('div','wlh',a.name+(ws.length>1?' · '+ws.length+' windows':'')));
  ws.forEach(w=>{const r=el('div','wl'),t=winTitle(w),tag=winTag(w),cur=w===WM.top&&!w.el.classList.contains('min');
   const b=el('button','wgo');b.setAttribute('role','menuitem');if(cur)b.classList.add('cur');
   b.innerHTML=`<span>${esc(t)}</span>${tag?`<small>${esc(tag)}</small>`:''}`;b.setAttribute('aria-label',t+(tag?', '+tag:'')+(cur?', in front':''));b.title=t+'. Press Delete to close it.';
   const x=el('button','wx','✕');x.tabIndex=-1;x.setAttribute('aria-label','Close '+t);x.title='Close this window';
   b.onclick=()=>{closeMenus();showWin(w)};
   b.onkeydown=e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopPropagation();x.click()}};
   x.onclick=e=>{e.stopPropagation();const i=appWins(id).indexOf(w);closeWin(w);if(!appWins(id).length&&!full){closeMenus();return}drawDockMenu(i);placeDockMenu()};
   r.append(b,x);m.append(r)});
  m.append(el('hr'))}
 if(APPS[id]?.multi||!ws.length)item(ws.length?'New window':'Open '+a.name,()=>openApp(id));
 if(full&&ws.length){
  if(ws.length>1)item('Tile these windows',()=>appTile(id));
  if(ws.some(w=>!w.el.classList.contains('min')))item(ws.length>1?'Minimize all':'Minimize',()=>appMinAll(id));
  if(ws.length>1)item('Close other windows',()=>appCloseOthers(id));
  item(ws.length>1?'Close all '+ws.length+' windows':'Close '+a.name,()=>ws.forEach(w=>closeWin(w)))}
 if(full&&extra.length){m.append(el('hr'));extra.forEach(c=>item(c&&c[0],c&&c[1]))}
 while(m.lastChild?.tagName==='HR')m.lastChild.remove();
 if(focusAt!=null){const rows=[...m.querySelectorAll('.wgo')];(rows[Math.min(focusAt,rows.length-1)]||m.querySelector('[role=menuitem]'))?.focus()}
}

// ---------- Show all windows ----------
// A full-screen grid of every window, grouped by app, minimized ones and other desktops included.
const OV={from:null,shots:new Map()};
// A still copy of a window for its card. Frames are left out (a copied frame would start its page again), and names and ids are
// dropped so a copied radio button or label cannot affect the real one.
function winShot(W){
 if(OV.shots.has(W.key))return OV.shots.get(W.key);
 freshWin(W);const n=W.el.cloneNode(true),src=W.el;n.className='win shot';n.removeAttribute('aria-label');n.setAttribute('aria-hidden','true');n.inert=true;
 const pic=[...src.querySelectorAll('canvas')];n.querySelectorAll('canvas').forEach((c,i)=>{try{c.getContext('2d')?.drawImage(pic[i],0,0)}catch(e){}});
 const sel=[...src.querySelectorAll('select')];n.querySelectorAll('select').forEach((s,i)=>{s.selectedIndex=sel[i].selectedIndex});
 n.querySelectorAll('iframe,video,audio').forEach(f=>{const d=el('div','shotf');d.innerHTML=tile(appOf(dockKeyOf(W))||W.app);f.replaceWith(d)});
 n.querySelectorAll('.rz').forEach(x=>x.remove());n.querySelectorAll('[id],[name]').forEach(x=>{x.removeAttribute('id');x.removeAttribute('name')});
 OV.shots.set(W.key,n);return n}
function winSize(W){const WA=workArea();return innerWidth<=700?{w:innerWidth,h:innerHeight-114}:W.el.classList.contains('max')?{w:WA.w,h:WA.h}:{w:parseFloat(W.el.style.width)||640,h:parseFloat(W.el.style.height)||460}}
function drawShots(){$$('#ov .ovp').forEach(p=>{const W=WM.wins.get(p.closest('.ovc').dataset.k);if(!W)return;const {w,h}=winSize(W),n=winShot(W),s=Math.min(p.clientWidth/w,p.clientHeight/h);
 n.style.cssText=`width:${w}px!important;height:${h}px!important;transform:translate(${(p.clientWidth-w*s)/2}px,${(p.clientHeight-h*s)/2}px) scale(${s})`;p.append(n)})}
function overviewOn(){return !!$('#ov')?.classList.contains('on')}
function toggleOverview(){overviewOn()?closeOverview():openOverview()}
function openOverview(){
 if(overviewOn()||LOCK.on)return;let o=$('#ov');
 if(!o){o=el('div');o.id='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','All windows');document.body.append(o);
  o.innerHTML=`<div class="ovhd"><h2>All windows</h2><span class="mut ovn"></span><input class="inp ovq" placeholder="Filter windows" aria-label="Filter windows"><button class="ib ovclose" aria-label="Close">✕</button></div><div class="ovg"></div><p class="mut ovtip">Click a window to go to it. Arrow keys move, Enter opens, Delete closes. Ctrl+Alt+O or Esc to leave.</p>`;
  o.addEventListener('click',e=>{
   if(e.target===o||e.target.matches('.ovg,.ovg section,.ovl')||e.target.closest('.ovclose'))return closeOverview();
   const x=e.target.closest('[data-x]');if(x){const w=WM.wins.get(x.dataset.x);if(w){const cs=[...$$('#ov .ovc')],i=cs.findIndex(c=>c.dataset.k===w.key);closeWin(w);drawOverview(i)}return}
   const c=e.target.closest('.ovc');if(c){const w=WM.wins.get(c.dataset.k);closeOverview(true);if(w)showWin(w)}});
  o.addEventListener('input',e=>{if(e.target.matches('.ovq'))drawOverview()});
  o.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeOverview();return}
   const q=$('.ovq',o),cs=[...$$('#ov .ovc')];
   if(e.target===q){if(e.key==='Enter'&&cs[0]){e.preventDefault();cs[0].click()}else if(e.key==='ArrowDown'&&cs[0]){e.preventDefault();cs[0].focus()}return}
   if(e.target.matches('.ovc')){
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.target.parentNode.querySelector('[data-x]').click();return}
    const r=arrowNav(e,cs,{grid:true});if(r==='above'){q.focus();return}
    if(!r&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/\S/.test(e.key)){e.preventDefault();q.focus();q.value+=e.key;drawOverview()}}
   if(e.key==='Tab'){const f=focusables(o);if(!f.length)return;const i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}})}
 OV.from=document.activeElement;closeMenus();closeSpot();if(SW.on)swClose(false);
 $('.ovq',o).value='';o.classList.add('on');drawOverview();$('#ovb')?.classList.add('on');$('.ovq',o).focus();
}
function drawOverview(focusAt){
 const o=$('#ov');if(!o)return;const q=$('.ovq',o).value.trim().toLowerCase(),all=byZ([...WM.wins.values()]);
 const groups=new Map();all.forEach(w=>{const k=dockKeyOf(w);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(w)});
 const desks=new Set(all.map(w=>w.desk)).size;
 $('.ovn',o).textContent=all.length?all.length+' window'+(all.length>1?'s':'')+(desks>1?' on '+desks+' desktops':''):'';
 const card=w=>{const t=winTitle(w),tag=winTag(w),cur=w===WM.top&&!w.el.classList.contains('min'),
   {w:sw,h:sh}=winSize(w);
  return `<div class="ovw"><button class="ovc${cur?' cur':''}${w.el.classList.contains('min')?' min':''}" data-k="${esc(w.key)}" aria-label="${esc(t+(tag?', '+tag:'')+(cur?', in front':''))}"><span class="ovp" style="aspect-ratio:${Math.max(.6,Math.min(2.2,sw/sh)).toFixed(2)}"></span><b>${esc(t)}</b><small>${esc(tag||(cur?'In front':WM.ndesk>1?'Desktop '+(w.desk+1):'\u00a0'))}</small></button><button class="ib ovx" data-x="${esc(w.key)}" tabindex="-1" aria-label="Close ${esc(t)}" title="Close window">✕</button></div>`};
 const html=[...groups].map(([k,ws])=>{const a=appOf(k)||ws[0].app,l=ws.filter(w=>!q||(winTitle(w)+' '+a.name+' '+winTag(w)).toLowerCase().includes(q));
  return l.length?`<section><h3>${tile(a)}<span>${esc(a.name)}</span><small class="mut">${l.length}</small></h3><div class="ovl">${l.map(card).join('')}</div></section>`:''}).join('');
 $('.ovg',o).innerHTML=html||`<div class="empty">${all.length?'No window matches.':'No windows are open.'}</div>`;drawShots();
 if(focusAt!=null){const cs=[...$$('#ov .ovc')];(cs[Math.min(focusAt,cs.length-1)]||$('.ovq',o)).focus()}
}
function closeOverview(chose){const o=$('#ov');if(!o?.classList.contains('on'))return;o.classList.remove('on');$('#ovb')?.classList.remove('on');
 const b=OV.from;OV.from=null;OV.shots.clear();$('.ovg',o).innerHTML='';if(!chose&&b?.isConnected&&b!==document.body)b.focus()}
$('#ovb').onclick=toggleOverview;
// While the switcher is up, Left and Right step through it either way.
addEventListener('keydown',e=>{if(SW.on&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();e.stopPropagation();swOpen(e.key==='ArrowRight'?1:-1)}},true);

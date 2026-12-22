// Claude OS · js/keyboard.js · System: keyboard navigation (launcher, dock, menus, panels) and the shortcuts sheet.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.

// Move focus among `items` for an arrow, Home or End key. Returns true when it moved focus.
// grid: Up/Down go to the nearest item in the row above or below. Returns 'above' when Up is pressed on the top row.
function arrowNav(e,items,{grid=false,axis='both',wrap=true}={}){
 const i=items.indexOf(document.activeElement);if(i<0||e.altKey||e.ctrlKey||e.metaKey)return false;
 const k=e.key,h=axis!=='vertical',v=axis!=='horizontal';let j=null;
 if(k==='Home')j=0;else if(k==='End')j=items.length-1;
 else if(k==='ArrowRight'&&h)j=i+1;else if(k==='ArrowLeft'&&h)j=i-1;
 else if(v&&(k==='ArrowDown'||k==='ArrowUp')){
  if(!grid)j=i+(k==='ArrowDown'?1:-1);
  else{const r=items[i].getBoundingClientRect(),cx=r.left+r.width/2,dn=k==='ArrowDown';
   const rest=items.map((x,n)=>[n,x.getBoundingClientRect()]).filter(([,b])=>dn?b.top>r.top+2:b.top<r.top-2);
   if(!rest.length){if(!dn){e.preventDefault();return 'above'}return false}
   const row=dn?Math.min(...rest.map(([,b])=>b.top)):Math.max(...rest.map(([,b])=>b.top));
   j=rest.filter(([,b])=>Math.abs(b.top-row)<2).sort((a,b)=>Math.abs(a[1].left+a[1].width/2-cx)-Math.abs(b[1].left+b[1].width/2-cx))[0][0]}}
 else return false;
 if(j<0)j=wrap?items.length-1:0;if(j>=items.length)j=wrap?0:items.length-1;
 e.preventDefault();items[j].focus();items[j].scrollIntoView?.({block:'nearest'});return true}
const focusables=root=>[...root.querySelectorAll('button,[href],input,select,textarea,[tabindex]')].filter(x=>x.tabIndex>=0&&!x.disabled&&!x.hidden&&x.offsetParent!==null);

// Launcher: arrows move through the app grid; Up from the top row, or typing, goes back to the search box.
$('#spotg').addEventListener('keydown',e=>{
 const r=arrowNav(e,[...$$('#spotg [data-app]')],{grid:true});
 if(r==='above'){$('#spotq').focus();return}
 if(!r&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/\S/.test(e.key)){e.preventDefault();const q=$('#spotq');q.focus();q.value+=e.key;q.dispatchEvent(new Event('input'))}
});

// Dock: one tab stop; arrows, Home and End move along it.
let dockAt=0;
const dockRove=()=>{const bs=[...$$('#dock>:is(button,a)')];if(!bs.length)return;dockAt=Math.min(dockAt,bs.length-1);bs.forEach((b,n)=>b.tabIndex=n===dockAt?0:-1)};
$('#dock').addEventListener('keydown',e=>{arrowNav(e,[...$$('#dock>:is(button,a)')],{axis:'horizontal'})});
$('#dock').addEventListener('focusin',e=>{const bs=[...$$('#dock>:is(button,a)')],n=bs.indexOf(e.target);if(n>=0){dockAt=n;dockRove()}});
new MutationObserver(dockRove).observe($('#dock'),{childList:true});dockRove();

// Menus and panels: focus moves in when they open and goes back to where it was when they close.
const menuFrom=new Map();
const watchOpen=(node,first)=>new MutationObserver(()=>{const on=node.classList.contains('on');
 if(on&&!menuFrom.has(node)){menuFrom.set(node,document.activeElement);requestAnimationFrame(()=>first()?.focus())}
 else if(!on&&menuFrom.has(node)){const back=menuFrom.get(node);menuFrom.delete(node);
  if((node.contains(document.activeElement)||document.activeElement===document.body)&&back?.isConnected&&back!==document.body)back.focus()}
}).observe(node,{attributes:true,attributeFilter:['class']});
watchOpen($('#ctx'),()=>$('#ctx [role=menuitem]'));
watchOpen($('#cc'),()=>focusables($('#cc'))[0]);
watchOpen($('#np'),()=>focusables($('#np'))[0]);
$('#ctx').addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();closeMenus();return}arrowNav(e,[...$$('#ctx [role=menuitem]')],{axis:'vertical'})});
['#cc','#np'].forEach(s=>$(s).addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp')arrowNav(e,focusables($(s)),{axis:'vertical'})}));

// Shift+F10 or the Menu key opens the right-click menu of whatever has focus.
addEventListener('keydown',e=>{
 if(LOCK.on||!(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)))return;
 const a=document.activeElement,t=a&&a!==document.body?a:$('#wall'),r=t.getBoundingClientRect();
 e.preventDefault();t.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.left+Math.min(r.width/2,40),clientY:r.top+Math.min(r.height/2,30)}));
});

// F6 (move between window, dock and top bar) lives in js/accessibility.js.

// ---------- shortcuts sheet ----------
const KEYS={from:null};
addEventListener('contextmenu',e=>{if(e.defaultPrevented)return;const w=e.target.closest?.('section.win');if(!w)return;
 if(e.target.closest('input,textarea,select,[contenteditable=""],[contenteditable=true],a[href],img,video,audio')||String(getSelection()).trim())return;
 const W=[...WM.wins.values()].find(x=>x.el===w);if(!W)return;e.preventDefault();showCtx(e,winMenu(W))});
function openKeys(){
 if($('#keys')?.classList.contains('on'))return;
 let o=$('#keys');
 if(!o){o=el('div');o.id='keys';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','keysh');document.body.append(o);
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.kx'))closeKeys()});
  o.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeKeys();return}
   if(e.key==='Tab'){const f=focusables(o);if(!f.length)return;const i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
  o.addEventListener('input',e=>{if(e.target.matches('.kq'))drawKeys(e.target.value)})}
 o.innerHTML=`<div class="kbox"><div class="khd"><h2 id="keysh">Keyboard shortcuts</h2><input class="inp kq" placeholder="Filter" aria-label="Filter shortcuts"><button class="ib kx" aria-label="Close">✕</button></div><div class="klist"></div><p class="mut ktip">${SHORTCUT_TIPS.map(esc).join(' ')}</p></div>`;
 KEYS.from=document.activeElement;closeMenus();closeSpot();drawKeys('');o.classList.add('on');$('.kq',o).focus();
}
function drawKeys(q){
 q=q.trim().toLowerCase();const box=$('#keys .klist');if(!box)return;
 const groups=SHORTCUTS.map(([g,l])=>[g,l.filter(([k,d])=>!q||(k+' '+d+' '+g).toLowerCase().includes(q))]).filter(([,l])=>l.length);
 box.innerHTML=groups.length?groups.map(([g,l])=>`<section><h3>${esc(g)}</h3><dl>${l.map(([k,d])=>`<div><dt>${k.split(/ \+ /).map(x=>`<kbd>${esc(x)}</kbd>`).join('<span>+</span>')}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></section>`).join(''):'<div class="empty">No shortcut matches.</div>';
}
function closeKeys(){const o=$('#keys');if(!o?.classList.contains('on'))return;o.classList.remove('on');const b=KEYS.from;KEYS.from=null;if(b?.isConnected&&b!==document.body)b.focus()}
addEventListener('keydown',e=>{
 if(LOCK.on||e.isComposing||document.querySelector('#tour.on'))return;
 const slash=(e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='/'||e.code==='Slash');
 const q=e.key==='?'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!isTextField(document.activeElement);
 if(!slash&&!q)return;
 e.preventDefault();$('#keys')?.classList.contains('on')?closeKeys():openKeys();
},true);

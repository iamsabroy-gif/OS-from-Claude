// Claude OS · js/desktop.js · System: desktop.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const DOCK=['claude','files','notes','browser','set'];
const dockIds=()=>{const d=Array.isArray(settings.dock)?settings.dock.filter(k=>appOf(k)):[];return d.length?[...new Set(d)]:DOCK.filter(k=>APPS[k])};
const SRCH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
function dockKeyOf(w){return w.kid||w.app.id}
// The name of the app in a window: an installed app's own name, not the frame it runs in.
const winName=W=>appOf(dockKeyOf(W))?.name||W.app.name;
function pinApp(id,on){const x=[...dockIds()];const j=x.indexOf(id);if(on&&j<0)x.push(id);if(!on&&j>=0)x.splice(j,1);settings.dock=x;saveSettings()}
function renderDock(){
 const d=$('#dock');if(!d)return;d.innerHTML='';const ids=dockIds();
 const sb=el('button','dall');sb.innerHTML=`<span class="ico" style="background-color:#6b7280">${SRCH}</span>`;sb.dataset.dock='';sb.dataset.tip='Search apps';sb.setAttribute('aria-label','Search apps');
 sb.onclick=()=>openSpot();sb.oncontextmenu=e=>{e.preventDefault();showCtx(e,[['Search apps',()=>openSpot()],['Dock settings',()=>openApp('set',{page:'appearance'})]])};
 d.append(sb,el('span','sep'));
 const runKeys=[...new Set([...WM.wins.values()].map(dockKeyOf))].filter(k=>appOf(k)&&!ids.includes(k));
 const mk=(id,pinned)=>{
  const a=appOf(id);
  const b=el('button');b.innerHTML=tile(a);if(!pinned)b.classList.add('unp');
  const ws=appWins(id),n=ws.length;if(n)b.classList.add('run');
  const lbl=a.name+(n>1?', '+n+' windows':n?', open':'');b.setAttribute('aria-label',lbl);b.dataset.dock=id;b.dataset.tip=a.name;if(n&&ws.every(w=>w.el.classList.contains('min')))b.classList.add('allmin');
  if(n>1){b.insertAdjacentHTML('beforeend',`<i class="wn" aria-hidden="true">${n>9?'9+':n}</i>`);if(settings.dockMulti!=='cycle')b.setAttribute('aria-haspopup','menu')}
  // A click that lands while this app's list is open just closes it (the pointerdown already did).
  b.onpointerdown=()=>{b._open=$('#ctx').classList.contains('on')&&$('#ctx').dataset.for===id};
  b.onclick=()=>{
   if(b._open){b._open=false;return}
   if(!n)return openApp(id);
   if(n>1)return settings.dockMulti==='cycle'?appCycle(id):dockMenu(id,b);
   const w=ws.sort((x,y)=>y.el.style.zIndex-x.el.style.zIndex)[0];
   if(w.desk!==WM.desk){switchDesk(w.desk);w.el.classList.remove('min');focus(w);return}
   if(id==='editor'&&WM.top===w)return openApp('editor');
   if(WM.top===w&&!w.el.classList.contains('min')){w.el.classList.add('min');pickTop()}
   else{w.el.classList.remove('min');focus(w)}
  };
  b.oncontextmenu=e=>{e.preventDefault();const mv=k=>{const x=[...dockIds()],j=x.indexOf(id);const t=j+k;if(j<0||t<0||t>=x.length)return;[x[j],x[t]]=[x[t],x[j]];settings.dock=x;saveSettings()};
   dockMenu(id,b,{full:true,extra:[...(pinned?[['Move left',()=>mv(-1)],['Move right',()=>mv(1)],['Unpin from dock',()=>pinApp(id,false)]]:[['Pin to dock',()=>pinApp(id,true)]]),null,deskHasApp(id)?['Remove from desktop',()=>deskApp(id,false)]:['Add to desktop',()=>deskApp(id,true)],['Dock settings',()=>openApp('set',{page:'appearance'})]]})};
  d.append(b);
 };
 ids.forEach(id=>mk(id,true));
 if(runKeys.length){d.append(el('span','sep'));runKeys.forEach(id=>mk(id,false))}
 dockFit();
 document.documentElement.classList.toggle('dock-empty',![...WM.wins.values()].some(w=>w.desk===WM.desk&&!w.el.classList.contains('min')));
}
function workArea(){
 const ph=innerWidth<=700,pos=ph?'bottom':settings.dockPos||'bottom',sz=ph?'m':settings.dockSize||'m',hide=!ph&&settings.dockHide;
 const side=pos!=='bottom',th=hide?8:((side?{s:78,m:90,l:104}:{s:68,m:82,l:98})[sz]||82),H=innerHeight-34;
 if(pos==='left')return {x:th,w:innerWidth-th,h:H,pos,th};
 if(pos==='right')return {x:0,w:innerWidth-th,h:H,pos,th};
 return {x:0,w:innerWidth,h:H-th,pos,th};
}
function applyDockLayout(){
 const h=document.documentElement,c=h.classList,wa=workArea();
 ['left','right','bottom'].forEach(p=>c.toggle('dock-'+p,(settings.dockPos||'bottom')===p));
 c.toggle('dock-s',settings.dockSize==='s');c.toggle('dock-l',settings.dockSize==='l');c.toggle('dock-hide',!!settings.dockHide);
 h.style.setProperty('--wa-l',(wa.pos==='left'?wa.th:0)+'px');h.style.setProperty('--wa-r',(wa.pos==='right'?wa.th:0)+'px');h.style.setProperty('--wa-b',(wa.pos==='bottom'?wa.th:0)+'px');
}
(()=>{let pk=false;addEventListener('pointermove',e=>{if(!settings.dockHide||innerWidth<=700)return;const p=settings.dockPos||'bottom',dist=p==='left'?e.clientX:p==='right'?innerWidth-e.clientX:innerHeight-e.clientY;
 const want=dist<6||(pk&&dist<({s:80,m:96,l:112}[settings.dockSize]||96));if(want!==pk){pk=want;$('#dock')?.classList.toggle('peek',pk)}},{passive:true});
 addEventListener('resize',()=>applyDockLayout())})();
addEventListener('keydown',e=>{
 if(LOCK.on||settings.typeSearch===false||e.ctrlKey||e.metaKey||e.altKey||e.key==='?'||e.key.length!==1||e.isComposing||!/\S/.test(e.key))return;
 const a=document.activeElement;if(a&&a!==document.body&&!(a.closest&&a.closest('#wall,#icons,#dock,#widgets')))return;
 if($('#spot').classList.contains('on')||document.querySelector('#tour.on'))return;
 e.preventDefault();openSpot();const q=$('#spotq');q.value=e.key;q.dispatchEvent(new Event('input'));
});

// Right-click menu for a file, on the desktop and in Files. extra: items the caller adds (Files adds Move to Trash with undo).
function fileMenu(f,extra=[]){return [['Open',()=>openFile(f.id)],['Open with…',()=>openWithDialog(f)],...(f.bin?[]:[['Open in Code',()=>openApp('code',{fileId:f.id})]]),...(!f.bin&&/\.html?$/i.test(f.name)?[['Install as an app…',()=>{try{reviewApp(readApp(f.content,f.name))}catch(e){toast(e.message,APPS.store)}}]]:[]),['Show in Files',()=>openApp('files',{folder:f.folder||''})],null,
 ['Duplicate',()=>{const c=put({...f,id:newId(),name:uniqueName(f.name),system:false,updated:Date.now()});toast('Made '+(c?.name||'a copy')+'.',APPS.files)}],
 ...(f.system?[]:[pocketMenu([f.id])]),['Version history',()=>openApp('history',{id:f.id})],...(typeof shareCopy==='function'?[['Copy to the Shared folder',()=>shareCopy(f)]]:[]),
 ['Ask Claude about it',()=>openApp('claude',{prompt:'Look at my file "'+f.name+'" and tell me what is in it in a few lines.'})],...(extra.length?[null,...extra]:f.system?[]:[null,['Move to Trash',()=>{remove(f.id);toast('Moved '+f.name+' to Trash.',APPS.files,null,{label:'Undo',fn:()=>restore(f.id)})}]])]}
function renderWidgets(){
 const t0=today();
 const evs=all('event').filter(e=>e.date>=t0).sort(evSort).slice(0,4);
 $('#wgev').innerHTML=evs.map(e=>`<li><i></i><span>${esc(e.title)}</span><small>${esc(e.date===t0?(e.time||'Today'):parseYmd(e.date).toLocaleDateString([], {weekday:'short',day:'numeric'}))}</small></li>`).join('')||'<li class="mut">Nothing scheduled.</li>';
 const ts=all('task').filter(t=>!t.done&&!t.parent).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).slice(0,4);
 {const u=driveUsage();$('#wgbar').innerHTML=diskBar(u);$('#wgdt').textContent=`${fmtBytes(u.used)} of ${fmtBytes(u.cap)} used · ${fmtBytes(u.free)} free`}
 try{renderWidgets2()}catch(e){}
 $('#wgtk').innerHTML=ts.map(t=>`<li><i style="background:transparent;border:2px solid var(--acc)"></i><span>${esc(t.title)}</span></li>`).join('')||'<li class="mut">No open tasks.</li>';
}
$('#wgdisk').onclick=$('#wgbar').onclick=()=>openApp('set',{page:'storage'});
$('#wgcal').onclick=()=>openApp('cal');$('#wgwxb').onclick=()=>openApp('weather');$('#wgmc').onclick=()=>openApp('mail');$('#wgtask').onclick=()=>openApp('tasks');
$('#wgask').onsubmit=e=>{e.preventDefault();const i=$('input',e.target),v=i.value.trim();if(!v)return;i.value='';const w=openApp('claude');w.send?.(v)};
const ctx=$('#ctx');
const CTX=[['New file',()=>newFile('')],['New task',()=>openApp('tasks')],['Open Terminal',()=>openApp('term')],null,['Next wallpaper',()=>{const ks=Object.keys(WALLS);settings.wall=ks[(ks.indexOf(settings.wall)+1)%ks.length];saveSettings()}],['Show or hide widgets',()=>{settings.widgets=!settings.widgets;saveSettings()}],['Tile windows (Ctrl+Alt+T)',tileAll],['Tidy up windows',()=>{[...WM.wins.values()].forEach((w,i)=>{w.el.classList.remove('max','min');Object.assign(w.el.style,{left:(40+i*30)+'px',top:(30+i*26)+'px'})})}],null,['New folder',()=>openApp('files')],['New note',()=>openApp('notes')],null,['Change wallpaper',()=>openApp('set',{page:'appearance'})],['Storage',()=>openApp('set',{page:'storage'})],['Settings',()=>openApp('set')]];
// Each item: [label, action, shortcut to show]. An action of null shows the item greyed out.
function showCtx(e,list){closeMenus();ctx.innerHTML='';ctx.dataset.for='';list.forEach(c=>{if(!c)return ctx.append(el('hr'));const b=el('button',null,c[0]);b.setAttribute('role','menuitem');if(c[2]){const k=el('kbd',null,c[2]);k.setAttribute('aria-hidden','true');b.append(k)}
  if(c[1])b.onclick=()=>{closeMenus();c[1]()};else b.setAttribute('aria-disabled','true');ctx.append(b)});
 ctx.classList.add('on');ctx.style.left=Math.max(8,Math.min(e.clientX,innerWidth-ctx.offsetWidth-8))+'px';ctx.style.top=Math.max(8,Math.min(e.clientY,innerHeight-ctx.offsetHeight-8))+'px'}
$('#wall').oncontextmenu=$('#icons').oncontextmenu=e=>{e.preventDefault();showCtx(e,CTX)};
setTimeout(()=>{$('#spotg').oncontextmenu=e=>{const b=e.target.closest('[data-app]');if(!b)return;e.preventDefault();const id=b.dataset.app,inD=dockIds().includes(id);showCtx(e,[[inD?'Unpin from dock':'Pin to dock',()=>{const x=[...dockIds()];inD?x.splice(x.indexOf(id),1):x.push(id);settings.dock=x;saveSettings()}],deskHasApp(id)?['Remove from desktop',()=>deskApp(id,false)]:['Add to desktop',()=>deskApp(id,true)]])}});

const spot=$('#spot'),sq=$('#spotq'),sl=$('#spotl'),sg=$('#spotg');let sel=0,items=[];
let spotFrom=null;
function openSpot(){closeMenus();if(!spot.classList.contains('on'))spotFrom=document.activeElement;spot.classList.add('on');sq.value='';sel=0;drawSpot();sq.focus()}
function closeSpot(launched){if(!spot.classList.contains('on'))return;spot.classList.remove('on');const b=spotFrom;spotFrom=null;
 // After launching, focus goes into the window that opened; otherwise back to where it was. Never take focus from something that grabbed it.
 requestAnimationFrame(()=>{const a=document.activeElement;if(a&&a!==document.body&&!spot.contains(a))return;
  const W=launched&&WM.top,body=W&&W.el.querySelector('.body');
  if(body){const f=body.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');if(f)return f.focus();body.tabIndex=-1;return body.focus()}
  if(b?.isConnected&&b!==document.body)b.focus()})}
function drawSpot(){
 const q=sq.value.trim().toLowerCase();
 sg.style.display=q?'none':'grid';
 const launch=[...Object.values(APPS).filter(a=>a.id!=='mini'),...all('miniapp').map(miniApp)];
 sq.setAttribute('aria-expanded',String(!!q));if(!q)sq.removeAttribute('aria-activedescendant');
 if(!q){sg.innerHTML=launch.map(a=>`<button data-app="${esc(a.id)}">${tile(a)}<span>${esc(a.name)}</span></button>`).join('');sl.innerHTML='';items=[];return}
 const snip=t=>{t=String(t||'').replace(/\s+/g,' ');const i=t.toLowerCase().indexOf(q);return i<0?'':(i>30?'…':'')+t.slice(Math.max(0,i-30),i+70)};
 items=[...launch.filter(a=>a.name.toLowerCase().includes(q)).map(a=>({label:a.name,kind:'App',ico:tile(a),go:()=>openApp(a.id)})),
  ...chat.msgs.filter(m=>m.content&&m.content!=='Thinking…'&&String(m.content).toLowerCase().includes(q)).slice(-3).map(m=>({label:m.role==='user'?'You asked Claude':'Claude said',sub:snip(m.content),kind:'Chat',ico:tile(APPS.claude),go:()=>openApp('claude')})),
  ...all('note').filter(n=>String(n.body||'').toLowerCase().includes(q)).slice(0,4).map(n=>({label:noteTitle(n),sub:snip(n.body),kind:'Note',ico:tile(APPS.notes),go:()=>openApp('notes',{noteId:n.id})})),
  ...folders().filter(f=>f.name.toLowerCase().includes(q)).map(f=>({label:f.name,kind:'Folder',ico:tile(APPS.files),go:()=>openApp('files',{folder:f.id})})),
  ...visibleFiles().filter(f=>f.name.toLowerCase().includes(q)||String(f.content).toLowerCase().includes(q)).slice(0,6).map(f=>({label:f.name,sub:f.name.toLowerCase().includes(q)?'':snip(f.content),kind:'File',ico:`<span class="ico" style="background:var(--win2);color:var(--acc)">${SVG.doc}</span>`,go:()=>openFile(f.id)})),
  ...all('photo').filter(p=>[p.name,p.caption,...(p.tags||[])].join(' ').toLowerCase().includes(q)).slice(0,4).map(p=>({label:p.caption||p.name,sub:(p.tags||[]).join(', '),kind:'Photo',ico:tile(APPS.photos),go:()=>openApp('photos')})),
  ...(isUrl(q)?[{label:'Open '+sq.value.trim(),kind:'Web',ico:tile(APPS.browser),go:()=>openApp('browser',{url:sq.value.trim()})}]:[{label:'Search the web for '+sq.value.trim(),kind:'Web',ico:tile(APPS.browser),go:()=>openApp('browser',{q:sq.value.trim()})}]),
  ...all('task').filter(t=>t.title.toLowerCase().includes(q)).slice(0,4).map(t=>({label:t.title,kind:'Task',ico:tile(APPS.tasks),go:()=>openApp('tasks')})),
  ...all('event').filter(t=>t.title.toLowerCase().includes(q)).slice(0,4).map(t=>({label:t.title+' · '+t.date,kind:'Event',ico:tile(APPS.cal),go:()=>openApp('cal')}))];
 items.push({label:'Ask Claude: '+sq.value.trim(),kind:'Enter',ico:tile(APPS.claude),go:()=>{const v=sq.value.trim();const w=openApp('claude');w.send?.(v)}});
 if(sel>=items.length)sel=0;
 if(!items.slice(0,-1).some(i=>i.label.toLowerCase().startsWith(q))&&sel===0)sel=items.length-1;
 sl.innerHTML=items.map((it,i)=>`<li role="presentation"><button data-i="${i}" id="spot-opt-${i}" role="option" tabindex="-1" aria-selected="${i===sel}" class="${i===sel?'sel':''}">${it.ico}<span style="min-width:0">${esc(it.label)}${it.sub?`<span class="sub">${esc(it.sub)}</span>`:''}</span><small>${it.kind}</small></button></li>`).join('');
 sq.setAttribute('aria-activedescendant','spot-opt-'+sel);$('#spot-opt-'+sel)?.scrollIntoView({block:'nearest'});
}
sq.oninput=()=>{sel=0;drawSpot()};
sq.onkeydown=e=>{
 if(!sq.value.trim()){if(e.key==='ArrowDown'){e.preventDefault();$('#spotg [data-app]')?.focus()}return}
 if(e.key==='ArrowDown'){sel=Math.min(items.length-1,sel+1);drawSpot();e.preventDefault()}
 if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);drawSpot();e.preventDefault()}
 if(e.key==='Enter'&&items[sel]){const it=items[sel];closeSpot(true);it.go()}
};
sl.onclick=e=>{const b=e.target.closest('button');if(b){const it=items[b.dataset.i];closeSpot(true);it.go()}};
sg.onclick=e=>{const b=e.target.closest('[data-app]');if(b){closeSpot(true);openApp(b.dataset.app)}};
spot.onclick=e=>{if(e.target===spot)closeSpot()};
$('#diskb').onclick=()=>openApp('set',{page:'storage'});$('#store').onclick=()=>openApp('set',{page:'sync'});$('#store').setAttribute('role','button');$('#store').tabIndex=0;$('#setb').onclick=()=>openApp('set');
$('#logo').onclick=openSpot;$('#search').onclick=openSpot;$('#clock').onclick=()=>openApp('cal');
addEventListener('keyup',e=>{if(SW.on&&(e.key==='Alt'||!e.altKey))swClose(true)});
addEventListener('blur',()=>{if(SW.on)swClose(false)});
addEventListener('keydown',e=>{
 if(LOCK.on||!(e.ctrlKey||e.metaKey)||e.altKey||e.isComposing)return;
 const k=e.key.toLowerCase(),redo=(k==='z'&&e.shiftKey)||(k==='y'&&!e.shiftKey&&!e.metaKey);if(k!=='z'&&!redo)return;
 const W=WM.top,a=document.activeElement;if(!W||(a&&a!==document.body&&!W.el.contains(a)))return;
 const f=redo?W.redo:W.undo;if(f&&f(a)===true)e.preventDefault();
});
addEventListener('keydown',e=>{
 if(LOCK.on)return;
 if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='Backquote'){e.preventDefault();if(!SW.on)swOpen(1,e.shiftKey);else swOpen(e.shiftKey&&!SW.app?-1:1);return}
 if(SW.on&&e.key==='Escape'){swClose(false);return}
 if(e.ctrlKey&&e.altKey&&!e.metaKey){const W=WM.top,c=e.code;let hit=true;
  if(c==='ArrowLeft'&&W)snapWin(W,'l');else if(c==='ArrowRight'&&W)snapWin(W,'r');else if(c==='ArrowUp'&&W)snapWin(W,'t');
  else if(c==='ArrowDown'&&W){if(W.el.classList.contains('max'))W.el.classList.remove('max');else{W.el.classList.add('min');pickTop()}}
  else if(c==='KeyW'&&W)closeWin(W);else if(c==='KeyM'&&W){W.el.classList.add('min');pickTop()}
  else if(c==='KeyN')cycleWin(e.shiftKey?-1:1);
  else if(c==='KeyT')tileAll();
  else if(c==='KeyO')toggleOverview();
  else if(c==='KeyP')togglePocket();
  else if(c==='KeyU'&&W)snapWin(W,'tl');else if(c==='KeyI'&&W)snapWin(W,'tr');else if(c==='KeyJ'&&W)snapWin(W,'bl');else if(c==='KeyK'&&W)snapWin(W,'br');
  else if(c==='Space'){closeSpot();openApp('claude')}
  else if(c==='KeyV'){closeSpot();const w=openApp('claude');if(w?.voice)startVoice(w.voice)}
  else if(c==='KeyL')lockNow();
  else if(c==='KeyD')addDesk();
  else if(c==='BracketRight'||c==='BracketLeft'){const n=WM.desk+(c==='BracketRight'?1:-1);if(e.shiftKey&&W){if(n>=0)moveToDesk(W,n)}else if(n>=0&&n<WM.ndesk)switchDesk(n)}
  else if(/^Digit[1-9]$/.test(c)){const id=dockIds()[+c.slice(5)-1];if(id)openApp(id);else hit=false}
  else hit=false;
  if(hit){e.preventDefault();renderDock();return}}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();spot.classList.contains('on')?closeSpot():openSpot()}
 if(e.key==='Escape'){closeSpot();closeMenus()}
});

// The PIN is stored as PBKDF2-SHA256 with a random salt: "pbkdf2$<iterations>$<salt hex>$<hash hex>".
// PINs set before this were one SHA-256 with a fixed salt. They still unlock, and are re-hashed the first time they do.
const PIN_ITER=310000;
const toHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const fromHex=h=>new Uint8Array((h.match(/../g)||[]).map(x=>parseInt(x,16)));
async function pinHash(pin,salt=crypto.getRandomValues(new Uint8Array(16)),iter=PIN_ITER){
 const k=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
 return 'pbkdf2$'+iter+'$'+toHex(salt)+'$'+toHex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},k,256))}
async function pinCheck(pin,stored){stored=String(stored||'');
 const m=stored.match(/^pbkdf2\$(\d+)\$([0-9a-f]+)\$[0-9a-f]+$/);
 if(m)return await pinHash(pin,fromHex(m[2]),+m[1])===stored;
 return toHex(await crypto.subtle.digest('SHA-256',enc.encode('claude-os-pin:'+pin)))===stored}
function drawLock(){if(!LOCK.on)return;const L=$('#lock'),d=new Date(),nm=(settings.name||'').trim()||'You';
 $('.lt',L).textContent=d.toLocaleTimeString([], tOpt({hour:'numeric',minute:'2-digit'}));$('.ld',L).textContent=d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});
 $('.av',L).textContent=nm[0].toUpperCase();$('.av',L).style.background=/^#[0-9a-f]{6}$/i.test(settings.avatar)?settings.avatar:'var(--acc)';$('.ln',L).textContent=nm}
function lockNow(){if(LOCK.on)return;LOCK.on=true;$$('dialog.osd').forEach(d=>d.close());closeSpot();closeMenus();const L=$('#lock'),has=!!settings.pin;L.classList.add('on');drawLock();
 $('.lf',L).hidden=!has;$('.lu',L).hidden=has;$('.lm',L).textContent=has?'':'No PIN set. You can add one in Settings, Profile and lock.';
 voice.state==='listening'&&dict?.stop?.().catch(()=>{});setTimeout(()=>(has?$('input',L):$('.lu',L)).focus(),60)}
function unlock(){LOCK.on=false;$('#lock').classList.remove('on');lastAct=Date.now()}
$('#lock .lu').onclick=unlock;
$('#lock .lf').onsubmit=async e=>{e.preventDefault();const i=$('#lock input');const pin=i.value,ok=await pinCheck(pin,settings.pin);i.value='';
 if(ok){if(!settings.pin.startsWith('pbkdf2$')){settings.pin=await pinHash(pin);saveSettings()}unlock()}else{const k=$('#lock .lk');k.classList.remove('bad');void k.offsetWidth;k.classList.add('bad');$('#lock .lm').textContent='That PIN is not right.'}};
let lastAct=Date.now();['pointerdown','keydown','wheel'].forEach(t=>addEventListener(t,()=>{if(!LOCK.on)lastAct=Date.now()},{passive:true,capture:true}));
setInterval(()=>{if(!LOCK.on&&+settings.autolock>0&&Date.now()-lastAct>settings.autolock*60000)lockNow();if(!document.hidden)drawLock()},15000);
const greet=()=>{const h=new Date().getHours(),n=(settings.name||'').trim();return n?`Good ${h<5?'evening':h<12?'morning':h<17?'afternoon':'evening'}, ${n}`:''};
const tick=()=>{const d=new Date();$('#clock').textContent=d.toLocaleString([], tOpt(settings.clockDate===false||innerWidth<=700?{hour:'numeric',minute:'2-digit'}:{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}));
 $('#wgt').textContent=d.toLocaleTimeString([], tOpt({hour:'numeric',minute:'2-digit',second:undefined}));$('#wgd').textContent=(greet()?greet()+' · ':'')+d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});drawLock()};
let tickN=0;tick();setInterval(()=>{if(!document.hidden&&(settings.clockSecs||++tickN%10===0))tick()},1000);
drawDesks();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();changed()}});



// ===== v2.7: languages, accessibility, automations, docs, sheets, games, sharing, recorder, developer kit =====
Object.assign(SVG,{
 auto:P('<path d="M13 2.5L4.5 13.5h6.5l-1 8 8.5-11h-6.5z" fill="currentColor" fill-opacity=".25"/>'),
 docs:P('<path d="M6 3h9l4 4v14H6z" fill="currentColor" fill-opacity=".2"/><path d="M9 9h4M9 13h7M9 17h7"/>'),
 sheets:P('<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M3.5 14.8h17M9.5 4v16M15 4v16"/>'),
 games:P('<path d="M7 8.5h10a4.5 4.5 0 014.4 5.4l-.4 1.9a2.6 2.6 0 01-4.6 1L15 15H9l-1.4 1.8a2.6 2.6 0 01-4.6-1l-.4-1.9A4.5 4.5 0 017 8.5z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="15.5" cy="11.5" r=".9" fill="currentColor"/><circle cx="17.3" cy="13.5" r=".9" fill="currentColor"/>'),
 shared:P('<circle cx="8.5" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3 19.5c.7-3 2.8-4.8 5.5-4.8s4.8 1.8 5.5 4.8M14.6 15.2c.6-.3 1.2-.4 1.9-.4 2 0 3.5 1.4 4 3.9"/>'),
 rec:P('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3"/><circle cx="9.5" cy="12" r="2.2" fill="currentColor"/>'),
 dev:P('<path d="M8 7.5L3.5 12 8 16.5M16 7.5l4.5 4.5-4.5 4.5"/><path d="M10 19l4-14"/>','stroke-width="2.3"'),
 access:P('<circle cx="12" cy="4.5" r="1.8" fill="currentColor"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5l-3 6M12 14.5l3 6"/>'),
 mouse:P('<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 3v6"/>'),
 sun:P('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
 globe:P('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 3.8 5.4 3.8 8.5s-1.2 5.9-3.8 8.5c-2.6-2.6-3.8-5.4-3.8-8.5S9.4 6.1 12 3.5z"/>')
});

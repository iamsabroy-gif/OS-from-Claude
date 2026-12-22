// Claude OS · js/pocket.js · System: the Pocket, a holding place at the top of the screen for files on their way to other folders.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// The Pocket only remembers which files it holds (settings.pocket, a list of ids). A file stays in its folder until it is moved on,
// so clearing the Pocket never loses anything.
const PK={sel:new Set(),drag:null,hot:0,naming:false};
const pocketFiles=()=>(settings.pocket||[]).map(i=>S.items.get(i)).filter(f=>f?.type==='file'&&!f.trashed);
const inPocket=id=>(settings.pocket||[]).includes(id);
const pocketWhere=f=>f.folder?folderName(f.folder)||'All files':'All files';
const nFiles=n=>n+' file'+(n===1?'':'s');
function pocketSet(ids){settings.pocket=[...new Set(ids)];saveSettings();drawPocket()}
function pocketAdd(ids){
 const all=ids.map(i=>S.items.get(i)).filter(Boolean),ok=all.filter(f=>f.type==='file'&&!f.system&&!f.trashed),fresh=ok.filter(f=>!inPocket(f.id));
 if(!ok.length){if(all.length)toast(all.some(f=>f.system)?'Files that come with Claude OS cannot be moved, so the Pocket does not take them.':'The Pocket holds files, not folders.',APPS.files,'Pocket');return 0}
 if(fresh.length){pocketSet([...pocketFiles().map(f=>f.id),...fresh.map(f=>f.id)]);const b=$('#pkb');b.classList.remove('got');void b.offsetWidth;b.classList.add('got')}
 announce(fresh.length?nFiles(fresh.length)+' added to the Pocket':'Already in the Pocket');return fresh.length}
function pocketTake(ids){const s=new Set(ids);ids.forEach(i=>PK.sel.delete(i));pocketSet((settings.pocket||[]).filter(i=>!s.has(i)))}
// Move files on to a folder ('' is All files) and out of the Pocket. Undo puts both back.
function pocketMove(ids,to){
 const fs=ids.map(i=>S.items.get(i)).filter(f=>f?.type==='file'&&!f.trashed);if(!fs.length)return;
 const before=fs.map(f=>[f.id,f.folder||'']),held=[...(settings.pocket||[])];
 fs.forEach(f=>{if((f.folder||'')!==to)put({...f,folder:to})});pocketTake(ids);
 toast(`Moved ${fs.length===1?fs[0].name:nFiles(fs.length)} to ${to?folderName(to):'All files'}.`,APPS.files,'Pocket',{label:'Undo',fn:()=>{
  before.forEach(([i,o])=>{const f=S.items.get(i);if(f&&(f.folder||'')!==o)put({...f,folder:o&&S.items.has(o)?o:''})});pocketSet([...held,...(settings.pocket||[])])}})}
// Used by every place a file can be dropped: true when the files came from the Pocket, which then moves them itself.
function pocketDrop(ids,to){if(!PK.drag)return false;pocketMove(ids,to);return true}
const pocketMenu=ids=>{const all=ids.length&&ids.every(inPocket);return [all?'Take out of the Pocket':'Add to the Pocket',()=>all?pocketTake(ids):pocketAdd(ids)]};

// ---------- the panel ----------
const pocketPicked=()=>{const f=pocketFiles().map(x=>x.id),s=f.filter(i=>PK.sel.has(i));return s.length?s:f};
function drawPocket(){
 const fs=pocketFiles(),n=fs.length,b=$('#pkb'),p=$('#pk');
 $('.pkn',b).textContent=n||'';b.classList.toggle('has',!!n);b.setAttribute('aria-label',n?'Pocket, '+nFiles(n):'Pocket, empty');
 if(!p.classList.contains('on'))return;
 const a=document.activeElement,at=p.contains(a)?[a.dataset.k||'',[...p.querySelectorAll('.pkx')].indexOf(a)]:null;
 PK.sel.forEach(i=>{if(!fs.some(f=>f.id===i))PK.sel.delete(i)});const k=pocketPicked().length,some=PK.sel.size>0;
 p.innerHTML=`<div class="pkh"><b>Pocket</b><span class="mut">${n?(some?k+' of '+n+' selected':nFiles(n)):''}</span>${n?'<button class="ib" data-k="clear">Empty the Pocket</button>':''}</div>`+(n?
  `<ul class="pkl">${fs.map(f=>`<li draggable="true" data-id="${esc(f.id)}" class="${PK.sel.has(f.id)?'on':''}"><button class="pkf" data-k="f:${esc(f.id)}" aria-pressed="${PK.sel.has(f.id)}">${SVG.doc}<span><b>${esc(f.name)}</b><small class="mut">in ${esc(pocketWhere(f))}</small></span></button><button class="ib pkx" aria-label="Take ${esc(f.name)} out of the Pocket" title="Take out. The file stays in its folder.">✕</button></li>`).join('')}</ul>`+
  (PK.naming?`<form class="pkm"><input class="inp" data-k="name" maxlength="60" placeholder="Name of the new folder" aria-label="Name of the new folder"><button class="btn pri">Move ${k===1?'it':'them'} there</button><button type="button" class="btn" data-k="cancel">Cancel</button></form>`
  :`<div class="pkm"><select class="btn pri" data-k="to" aria-label="Move ${nFiles(k)} to a folder"><option value="">Move ${n>1&&!some?'all '+n:nFiles(k)} to…</option><option value="/">All files (the desktop)</option>${folders().map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}<option value="+">New folder…</option></select></div>`)+
  `<p class="mut pkt">Or drag files out onto a folder. Click to pick a few, double-click to open.</p>`
  :`<div class="pke"><span class="pki">${POCKET_SVG}</span><b>Gather files here, then move them on together</b><p class="mut">Drag files to the top of the screen, or right-click one and choose Add to the Pocket. They stay in their folders until you move them.</p></div>`);
 if(PK.naming)$('[data-k=name]',p).focus();
 else if(at)([...p.querySelectorAll('[data-k]')].find(x=>at[0]&&x.dataset.k===at[0])||p.querySelectorAll('.pkx')[Math.min(Math.max(at[1],0),n-1)]||$('#pkb')).focus()}
const POCKET_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v7a8 8 0 01-16 0z"/><path d="M8.5 10.5l3.5 3.2 3.5-3.2"/></svg>';
function togglePocket(){const p=$('#pk'),o=p.classList.contains('on');closeMenus();if(o)return;PK.sel.clear();PK.naming=false;p.classList.add('on');$('#pkb').classList.add('on');$('#pkb').setAttribute('aria-expanded','true');drawPocket()}
$('#pkb').insertAdjacentHTML('afterbegin',POCKET_SVG);
$('#pkb').addEventListener('pointerdown',e=>e.stopPropagation());
$('#pkb').onclick=togglePocket;
new MutationObserver(()=>{if(!$('#pk').classList.contains('on')){$('#pkb').classList.remove('on');$('#pkb').setAttribute('aria-expanded','false')}}).observe($('#pk'),{attributes:true,attributeFilter:['class']});
watchOpen($('#pk'),()=>focusables($('#pk'))[0]);
$('#pk').addEventListener('click',e=>{const li=e.target.closest('li'),k=e.target.closest('[data-k]')?.dataset.k;
 if(e.target.closest('.pkx'))return pocketTake([li.dataset.id]);
 if(e.target.closest('.pkf')){const id=li.dataset.id;if(e.detail===2){closeMenus();openApp('editor',{fileId:id});return}PK.sel.has(id)?PK.sel.delete(id):PK.sel.add(id);drawPocket();return}
 if(k==='clear'){const held=[...(settings.pocket||[])];pocketSet([]);toast('The Pocket is empty. The files are still in their folders.',APPS.files,'Pocket',{label:'Undo',fn:()=>pocketSet([...held,...(settings.pocket||[])])});return}
 if(k==='cancel'){PK.naming=false;drawPocket();$('[data-k=to]',$('#pk'))?.focus()}});
$('#pk').addEventListener('change',e=>{if(e.target.dataset.k!=='to')return;const v=e.target.value;if(!v)return;
 if(v==='+'){PK.naming=true;drawPocket();return}pocketMove(pocketPicked(),v==='/'?'':v)});
$('#pk').addEventListener('submit',e=>{e.preventDefault();const v=$('[data-k=name]',$('#pk')).value.trim();if(!v)return;PK.naming=false;pocketMove(pocketPicked(),ensureFolder(v))});
$('#pk').addEventListener('keydown',e=>{const f=e.target.closest('.pkf');if(!f||(e.key!=='Delete'&&e.key!=='Backspace'))return;e.preventDefault();pocketTake([f.closest('li').dataset.id])});

// ---------- dragging ----------
const DND_FILES='application/x-claudeos-files';
const dragHas=(e,t)=>[...(e.dataTransfer?.types||[])].includes(t);
// Out of the Pocket: the picked files if this is one of them, otherwise just this one.
$('#pk').addEventListener('dragstart',e=>{const li=e.target.closest?.('li[data-id]');if(!li)return;const id=li.dataset.id,ids=PK.sel.has(id)?pocketPicked():[id];PK.drag=ids;
 e.dataTransfer.setData('text/plain',ids.map(i=>S.items.get(i)?.name||'').join('\n'));e.dataTransfer.setData(DND_FILES,JSON.stringify(ids));e.dataTransfer.effectAllowed='move';
 setTimeout(()=>$('#pk').classList.add('away'),0)}); // see through to what is underneath
// Moving a file redraws the list, and a row that is gone gets no dragend, so a drop or the next press ends the drag too.
const pocketDragEnd=()=>{PK.drag=null;$('#pk').classList.remove('away');document.documentElement.classList.remove('dnd')};
addEventListener('drop',()=>setTimeout(pocketDragEnd,0),true);
['dragend','pointerdown'].forEach(t=>addEventListener(t,pocketDragEnd,true));
// Into the Pocket: while files are being dragged, a place to drop them hangs from the top of the screen.
const pkZone=el('div','pkz');pkZone.id='pkdrop';pkZone.innerHTML=`${POCKET_SVG}<span>Drop here to hold in the Pocket</span>`;document.body.append(pkZone);
const pocketHot=on=>{clearTimeout(PK.hot);pkZone.classList.toggle('on',on);if(!on)pkZone.classList.remove('over')};
addEventListener('dragover',e=>{if(LOCK.on||PK.drag||!(dragHas(e,DND_FILES)||dragHas(e,'Files')))return;pocketHot(true);PK.hot=setTimeout(()=>pocketHot(false),700)},true);
['dragend','drop'].forEach(t=>addEventListener(t,()=>setTimeout(()=>pocketHot(false),0),true));
// Notifications let a drag through to the folder they cover.
addEventListener('dragstart',()=>setTimeout(()=>document.documentElement.classList.add('dnd'),0),true);
[pkZone,$('#pkb'),$('#pk')].forEach(z=>{
 z.addEventListener('dragover',e=>{if(PK.drag||!(dragHas(e,DND_FILES)||dragHas(e,'Files')))return;e.preventDefault();e.dataTransfer.dropEffect=dragHas(e,DND_FILES)?'move':'copy';pkZone.classList.add('over')});
 z.addEventListener('dragleave',()=>pkZone.classList.remove('over'));
 z.addEventListener('drop',async e=>{e.preventDefault();if(PK.drag)return;
  if(dragHas(e,DND_FILES)){try{pocketAdd(JSON.parse(e.dataTransfer.getData(DND_FILES)))}catch(x){}return}
  // From the computer: add them to All files first, then hold them.
  const l=await entriesFrom(e.dataTransfer);if(l.length){const r=await importEntries(l,'');if(r.ids.length)pocketAdd(r.ids)}})});
const pocketWatch=()=>drawPocket();pocketWatch.types=['file','folder'];S.listeners.add(pocketWatch);drawPocket();

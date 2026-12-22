// Claude OS · js/desktop-icons.js · System: desktop icons.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Desktop: files and folders from All files, app shortcuts, and the Trash ----------
// Icons sit on a grid counted from the top-right corner, so they stay put when the window resizes.
// Drag one to move it (the spot is saved), onto a folder or the Trash to file it, or into a Files window.
const DESK_CELL={w:96,h:100},DESK_MAX=60;
// Websites are on the desktop until removed; apps are not until added.
const deskHasApp=id=>siteOf(id)?!(settings.sitesOff||[]).includes(id):(settings.deskApps||[]).includes(id);
function deskApp(id,on){if(siteOf(id)){const l=(settings.sitesOff||[]).filter(x=>x!==id);if(!on)l.push(id);settings.sitesOff=l;saveSettings();renderIcons();return}
 const l=(settings.deskApps||[]).filter(x=>x!==id);if(on)l.push(id);settings.deskApps=l;saveSettings();renderIcons()}
function deskItems(){const out=[];
 (settings.deskApps||[]).forEach(id=>{const a=APPS[id];if(a)out.push({key:'app:'+id,kind:'app',app:a,name:a.name})});
 foldersIn('').forEach(d=>out.push({key:'folder:'+d.id,kind:'folder',item:d,name:d.name}));
 visibleFiles().filter(f=>!f.folder).forEach(f=>out.push({key:'file:'+f.id,kind:'file',item:f,name:f.name}));
 // Websites come last, so they fill free places and no icon already there moves.
 return [...out.slice(0,DESK_MAX),...sites().filter(a=>deskHasApp(a.id)).map(a=>({key:'app:'+a.id,kind:'app',app:a,name:a.name}))]}
let deskDrag=null,deskPend=false;
function deskGrid(){const box=$('#icons');return {cols:Math.max(1,Math.floor(box.clientWidth/DESK_CELL.w)),rows:Math.max(1,Math.floor(box.clientHeight/DESK_CELL.h))}}
const deskPlace=(b,c,r)=>{b.style.right=(c*DESK_CELL.w)+'px';b.style.top=(r*DESK_CELL.h)+'px'};
// While something is dragged over the page (files from the computer, rows from Files) the icons stay as they are: a drop on an
// icon that was just replaced reaches nothing, and is lost. It runs out by itself, as a drag that leaves the page may not say so.
let dragSeen=-1e9,dragWait=0;const DRAG_HOLD=600;
['dragenter','dragover'].forEach(t=>addEventListener(t,()=>{dragSeen=performance.now()},true));
['drop','dragend'].forEach(t=>addEventListener(t,()=>{dragSeen=-1e9},true));
function renderIcons(){
 if(deskDrag){deskPend=true;return}
 clearTimeout(dragWait);const hold=dragSeen+DRAG_HOLD-performance.now();if(hold>0){dragWait=setTimeout(renderIcons,hold);return}
 const box=$('#icons'),{cols,rows}=deskGrid(),pos=settings.deskPos||{},taken=new Set(),items=deskItems(),tr=trashed().length;
 // Redraw only when something on the desktop changed, so hover and focus are not lost on every save.
 const sig=JSON.stringify([cols,rows,pos,tr,settings.clickOpen,items.map(it=>[it.key,it.name,it.item?.bin?binLabel(it.item):''])]);if(sig===box._sig&&box.childElementCount)return;box._sig=sig;
 const had=document.activeElement?.closest?.('#icons')?document.activeElement.dataset.key:null;box.innerHTML='';
 const cellKey=(c,r)=>c+','+r;
 // The Trash keeps the bottom-right cell; saved spots next; the rest fill columns from the right.
 const trashCell=[0,rows-1];taken.add(cellKey(...trashCell));
 const place=[];items.forEach(it=>{const p=pos[it.key];if(p&&p[0]<cols&&p[1]<rows&&!taken.has(cellKey(p[0],p[1]))){taken.add(cellKey(p[0],p[1]));place.push([it,p[0],p[1]])}else place.push([it,null,null])});
 let fc=0,fr=0;const nextFree=()=>{while(taken.has(cellKey(fc,fr))){fr++;if(fr>=rows){fr=0;fc++}if(fc>cols+4)break}taken.add(cellKey(fc,fr));return [fc,fr]};
 place.forEach(p=>{if(p[1]==null){const [c,r]=nextFree();p[1]=c;p[2]=r}});
 const make=(it,c,r)=>{const b=iconEl(it.app,'dicon');if(it.app?.site)b.setAttribute('aria-label',siteTip(it.app));b.dataset.key=it.key;b.dataset.kind=it.kind;
  const ic=it.kind==='app'?tile(it.app):it.kind==='folder'?`<span class="ico" style="background:#5b8fd9;color:#fff">${SVG.folder}</span>`:it.kind==='trash'?`<span class="ico" style="background:rgba(255,255,255,.92);color:#6b675f">${SVG.trash}</span>`:`<span class="ico" style="background:rgba(255,255,255,.92);color:var(--acc)">${SVG.doc}</span>`;
  b.innerHTML=ic;b.append(el('span',null,it.name));b.title=it.name+(it.kind==='file'&&it.item.bin?' · '+binLabel(it.item):'');deskPlace(b,c,r);
  if(it.kind==='app'&&b.firstElementChild)b.firstElementChild.classList.add('ico');
  b.onclick=e=>{const go=!b._moved&&(e.detail===0||innerWidth<900||settings.clickOpen==='single'||e.detail>=2);b._moved=false;
   // A website's icon is a link: let it through, or stop it.
   if(it.app?.site){if(!go)e.preventDefault()}else if(go)deskOpen(it)};
  b.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();showCtx(e,deskIconMenu(it))};
  box.append(b);return b};
 place.forEach(([it,c,r])=>make(it,c,r));
 make({key:'trash',kind:'trash',name:tr?`Trash (${tr})`:'Trash'},...trashCell);
 if(had){const b=box.querySelector(`[data-key="${CSS.escape(had)}"]`);b?.focus()}
}
// Spots for things dropped at a point: that cell, or the next free ones below it.
function deskSpots(x,y){const box=$('#icons').getBoundingClientRect(),{cols,rows}=deskGrid(),used=new Set(['0,'+(rows-1)]);
 $$('#icons .dicon').forEach(b=>used.add(Math.round(parseFloat(b.style.right)/DESK_CELL.w)+','+Math.round(parseFloat(b.style.top)/DESK_CELL.h)));
 let c=Math.max(0,Math.min(cols-1,Math.floor((box.right-x)/DESK_CELL.w))),r=Math.max(0,Math.min(rows-1,Math.floor((y-box.top)/DESK_CELL.h)));
 return key=>{for(let i=0;i<cols*rows;i++){const k=c+','+r,at=[c,r];if(++r>=rows){r=0;c=(c+1)%cols}if(!used.has(k)){used.add(k);settings.deskPos={...(settings.deskPos||{}),[key]:at};return}}}}
function deskOpen(it){if(it.kind==='app')openApp(it.app.id);else if(it.kind==='folder')openApp('files',{folder:it.item.id});else if(it.kind==='trash')openApp('files',{folder:'trash'});else openFile(it.item.id)}
function deskTrash(it){if(it.kind==='app')return deskApp(it.app.id,false);if(it.kind!=='file'&&it.kind!=='folder')return;const x=it.item;if(x.system){settings.hidden=[...settings.hidden,x.id];saveSettings();toast('Hid '+x.name+'.',APPS.files,null,{label:'Undo',fn:()=>{settings.hidden=settings.hidden.filter(i=>i!==x.id);saveSettings()}});return}
 const ids=[x.id,...(x.type==='folder'?folderAll(x.id):[])],before=ids.map(i=>({...S.items.get(i)}));remove(x.id);
 toast(`Moved ${x.name} to Trash.`,APPS.files,null,{label:'Undo',fn:()=>before.forEach(b=>put(b))})}
function deskMoveTo(ids,to){ids=ids.filter(i=>S.items.get(i)?.type==='file'&&!S.items.get(i).system&&(S.items.get(i).folder||'')!==to);if(!ids.length)return;const before=ids.map(i=>({...S.items.get(i)}));
 ids.forEach(i=>{const x=S.items.get(i);if(x)put({...x,folder:to})});
 toast(`Moved ${ids.length===1?before[0].name:ids.length+' files'} to ${to?folderName(to):'the desktop'}.`,APPS.files,null,{label:'Undo',fn:()=>before.forEach(b=>put(b))})}
function deskIconMenu(it){
 if(it.kind==='trash')return [['Open Trash',()=>deskOpen(it)]];
 if(it.kind==='app')return [['Open '+it.name,()=>deskOpen(it)],null,['Remove from desktop',()=>deskApp(it.app.id,false)],...siteMenu(it.app.id)];
 if(it.kind==='folder')return [['Open',()=>deskOpen(it)],null,['Move to Trash',()=>deskTrash(it)]];
 return fileMenu(it.item,[[it.item.system?'Hide':'Move to Trash',()=>deskTrash(it)]])}
// Dragging with the mouse (or a finger): move, file into a folder, or throw away.
addEventListener('pointerdown',e=>{const b=e.target.closest?.('#icons .dicon');if(!b||e.button!==0||innerWidth<=700)return;
 const r0=b.getBoundingClientRect(),dx=e.clientX-r0.left,dy=e.clientY-r0.top,x0=e.clientX,y0=e.clientY;let on=false,over=null;
 const key=b.dataset.key;
 const mv=m=>{if(!on&&Math.hypot(m.clientX-x0,m.clientY-y0)<5)return;
  if(!on){on=true;deskDrag=key;if(key.startsWith('file:'))pocketHot(true);b.classList.add('dragging');b.style.position='fixed';b.style.right='auto'}
  b.style.left=(m.clientX-dx)+'px';b.style.top=(m.clientY-dy)+'px';
  b.style.pointerEvents='none';const t=document.elementFromPoint(m.clientX,m.clientY);b.style.pointerEvents='';
  const tgt=t?.closest?.('#icons .dicon[data-kind=folder],#icons .dicon[data-kind=trash],section.win tr[data-fold],section.win nav button[data-k],#pkdrop,#pkb');
  if(over!==tgt){over?.classList.remove('drop');over=tgt;over?.classList.add('drop')}};
 const up=m=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!on)return;
  b._moved=true;setTimeout(()=>{b._moved=false},0);over?.classList.remove('drop');deskDrag=null;pocketHot(false);
  const it=deskItems().find(x=>x.key===key)||(key==='trash'?{key,kind:'trash'}:null);
  const fileId=it?.kind==='file'?it.item.id:null;
  if(over?.matches('#pkdrop,#pkb')){deskPend=false;if(fileId)pocketAdd([fileId]);$('#icons')._sig='';renderIcons();return}
  if(over&&it){const k=over.dataset.kind,fold=over.dataset.fold||over.dataset.key?.replace(/^folder:/,''),nk=over.dataset.k;
   if(k==='trash'||nk==='trash'){deskTrash(it);renderIcons();return}
   if(fileId&&(k==='folder'||over.matches('tr[data-fold]')))return deskMoveTo([fileId],fold),renderIcons();
   if(fileId&&nk)return deskMoveTo([fileId],nk==='root'?'':nk),renderIcons()}
  // A new spot on the desktop: the nearest cell, swapping with whatever is there.
  const box=$('#icons').getBoundingClientRect(),{cols,rows}=deskGrid();
  const c=Math.max(0,Math.min(cols-1,Math.round((box.right-(m.clientX-dx+r0.width/2)-DESK_CELL.w/2)/DESK_CELL.w))),r=Math.max(0,Math.min(rows-1,Math.round((m.clientY-dy+r0.height/2-box.top-DESK_CELL.h/2)/DESK_CELL.h)));
  if(key!=='trash'&&!(c===0&&r===rows-1)){const pos={...(settings.deskPos||{})},other=[...$$('#icons .dicon')].find(x=>x!==b&&x.style.right===c*DESK_CELL.w+'px'&&x.style.top===r*DESK_CELL.h+'px');
   if(other&&other.dataset.key!=='trash'){const old=pos[key];if(old)pos[other.dataset.key]=old;else delete pos[other.dataset.key]}
   pos[key]=[c,r];settings.deskPos=pos;saveSettings()}
  deskPend=false;renderIcons()};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
// Files rows dragged out of a Files window land on the desktop (All files).
{const isOurs=e=>[...(e.dataTransfer?.types||[])].includes('application/x-claudeos-files')&&!e.target.closest?.('#dock,#bar,#widgets,.panel,.toast');
 addEventListener('dragover',e=>{if(isOurs(e)&&!e.target.closest?.('section.win')){e.preventDefault();e.dataTransfer.dropEffect='move'}});
 addEventListener('drop',e=>{if(!isOurs(e)||e.defaultPrevented||e.target.closest?.('section.win'))return;e.preventDefault();let ids=[];try{ids=JSON.parse(e.dataTransfer.getData('application/x-claudeos-files'))}catch(x){}
  const t=e.target.closest?.('#icons .dicon');if(t?.dataset.kind==='trash'){ids.forEach(i=>{const f=S.items.get(i);if(f)deskTrash({kind:'file',item:f})});return}
  const to=t?.dataset.kind==='folder'?t.dataset.key.slice(7):'';if(!pocketDrop(ids,to))deskMoveTo(ids,to)})}
// Keyboard: Delete moves a focused desktop item to the Trash, Enter opens it.
addEventListener('keydown',e=>{const b=e.target.closest?.('#icons .dicon');if(!b)return;const it=deskItems().find(x=>x.key===b.dataset.key);if(!it)return;
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();deskTrash(it)}});
addEventListener('resize',()=>{clearTimeout(renderIcons._t);renderIcons._t=setTimeout(renderIcons,150)});
CTX.push(null,['Clean up icons',()=>{settings.deskPos={};saveSettings();renderIcons()}]);

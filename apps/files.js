// Claude OS · apps/files.js · App: files.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
APPS.files={id:'files',name:'Files',icon:'files',bg:'#2f7ae5',w:760,h:500,render(W,args){
 let cur=args.folder||'',view='files',armed=null,adding=false,drag=null,sel=new Set(),anchor=null,renaming=null;
 // Long lists are drawn in parts: `keys` is every row in order, `lim` how many are drawn so far.
 const PART=100;let keys=[],lim=PART,rowHtml=()=>'';
 W.body.innerHTML=`<div class="setw" style="grid-template-columns:170px minmax(0,1fr)"><nav></nav><div class="fmain"><div class="tb"><button class="btn pri nf">New file</button><button class="btn nd">New folder</button><label class="btn up" style="display:inline-flex;align-items:center">Add files<input type="file" multiple hidden class="fi"></label><label class="btn up upd" style="display:inline-flex;align-items:center">Add folder<input type="file" multiple webkitdirectory hidden class="fdi"></label><input class="inp q" placeholder="Search" aria-label="Search files" style="flex:1;min-width:100px"></div><div class="tb crumb"></div><div class="flist scroll"></div></div></div>`;
 const nav=$('nav',W.body),box=$('.flist',W.body),q=$('.q',W.body),crumb=$('.crumb',W.body),main=$('.fmain',W.body);
 const fmt=t=>t?new Date(t).toLocaleString([], tOpt({month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:undefined})):'System';
 const fico=`<span class="ico" style="background-color:#2f7ae5">${SVG.folder}</span>`;
 const navBtn=(k,label,ic,bg)=>`<button data-k="${esc(k)}" class="${(view==='trash'?'trash':topOf(cur)||'root')===k?'on':''}"><span class="ico" style="width:24px;height:24px;border-radius:7px;background-color:${bg}">${ic}</span>${esc(label)}</button>`;
 const topOf=id=>{let d=S.items.get(id);while(folderUp(d))d=folderUp(d);return d?.id||''};
 const crumbs=id=>{const l=[];for(let d=folderUp(S.items.get(id));d;d=folderUp(d))l.unshift(`<button class="ib" data-go="${esc(d.id)}">${esc(folderLeaf(d))}</button><span class="mut">›</span>`);return l.join('')};
 const draw=()=>{
  if(document.activeElement?.matches?.('tbody tr')&&box.contains(document.activeElement))box.dataset.kb=1; // keep keyboard focus on the list across redraws
  if(cur&&!S.items.has(cur))cur='';keys=[];
  const tr=trashed();
  nav.innerHTML=navBtn('root','All files',SVG.files,'#2f7ae5')+foldersIn('').map(f=>navBtn(f.id,f.name,SVG.folder,'#5b8fd9')).join('')+navBtn('trash',`Trash${tr.length?' ('+tr.length+')':''}`,SVG.trash,'#8d877d');
  const ql=q.value.trim().toLowerCase();
  $('.nf',W.body).hidden=$('.nd',W.body).hidden=$('.up',W.body).hidden=view==='trash';
  if(adding){crumb.innerHTML=`<form class="nfold" style="display:flex;gap:6px;flex:1"><input class="inp" placeholder="Folder name" aria-label="Folder name" style="flex:1" maxlength="60"><button class="btn pri">Create</button><button type="button" class="btn cx">Cancel</button></form>`;setTimeout(()=>$('input',crumb)?.focus(),20)}
  else if(view==='trash')crumb.innerHTML=`<b style="flex:1">Trash</b><span class="mut" style="font-size:13px">Kept for 30 days</span>${tr.length?`<button class="btn empt">${armed==='empty'?'Delete all forever?':'Empty Trash'}</button>`:''}`;
  else crumb.innerHTML=cur?`<button class="ib home">All files</button><span class="mut">›</span>${crumbs(cur)}<b>${esc(folderLeaf(S.items.get(cur)))}</b>`:'';
  if(view==='trash'){
   if(!tr.length){box.innerHTML='<div class="empty">The Trash is empty.</div>';return}
   keys=tr.map(f=>f.id);rowHtml=k=>{const f=S.items.get(k);return `<tr tabindex="-1" data-id="${esc(f.id)}"><td><span class="fn">${SVG.doc}${esc(f.name)}</span></td><td class="mut">${esc(fmt(f.trashed))}</td><td style="text-align:right;white-space:nowrap"><button class="btn rs">Restore</button> <button class="btn kill">${armed===f.id?'Delete forever?':'Delete'}</button></td></tr>`};drawRows('Deleted');rove();return}
  const fs=visibleFiles().filter(f=>ql?f.name.toLowerCase().includes(ql):(f.folder||'')===cur);
  const ds=!ql?foldersIn(cur):[];
  if(!fs.length&&!ds.length){box.innerHTML=`<div class="empty">${ql?'Nothing matches.':cur?'This folder is empty. Drag files here, upload some, or make a new one.':'No files yet. Make one, upload one, or ask Claude to.'}</div>`;return}
  const opts=`<option value="">Move…</option><option value="/">All files</option>`+folders().map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('');
  const dir=d=>{const n=folderAll(d.id).filter(i=>{const f=S.items.get(i);return f.type==='file'&&!f.trashed}).length;return `<tr class="f fold" tabindex="-1" data-fold="${esc(d.id)}"><td>${renaming===d.id?rnInput(folderLeaf(d)):`<span class="fn">${fico}${esc(folderLeaf(d))}</span>`}</td><td class="mut">${n} file${n===1?'':'s'}</td><td style="text-align:right"><button class="btn deld">${armed===d.id?(n?'Trash folder and files?':'Delete?'):'Delete'}</button></td></tr>`};
  const file=f=>`<tr class="f" tabindex="-1" draggable="${f.system?'false':'true'}" data-id="${esc(f.id)}"><td>${renaming===f.id?rnInput(f.name):`<span class="fn">${SVG.doc}${esc(f.name)}</span>`}${f.bin?`<small class="mut ftype">${esc(binLabel(f))}</small>`:''}${ql&&f.folder?`<small class="mut">in ${esc(folderName(f.folder))}</small>`:''}</td><td class="mut">${esc(fmt(f.updated))}</td><td style="text-align:right;white-space:nowrap">${f.system?'':`<select class="btn mv" aria-label="Move ${esc(f.name)}">${opts}</select> `}<button class="btn del">${armed===f.id?'Delete?':'Delete'}</button></td></tr>`;
  keys=[...ds,...fs].map(x=>x.id);rowHtml=k=>{const x=S.items.get(k);return x.type==='folder'?dir(x):file(x)};
  drawRows('Modified');rove();markSel();
  const rn=$('input.rn',box);if(rn){rn.focus();const dot=rn.value.lastIndexOf('.');rn.setSelectionRange(0,dot>0?dot:rn.value.length)}
 };
 const moreHtml=()=>keys.length>lim?`<button class="btn more">Show more (${keys.length-lim} left)</button>`:'';
 const drawRows=col=>{const need=Math.max(renaming?keys.indexOf(renaming):-1,fk?keys.indexOf(fk):-1)+1;if(need>lim)lim=Math.ceil(need/PART)*PART;
  box.innerHTML=`<table><thead><tr><th>Name</th><th>${col}</th><th></th></tr></thead><tbody>${keys.slice(0,lim).map(rowHtml).join('')}</tbody></table>${moreHtml()}`};
 const grow=(to=lim+PART)=>{if(lim>=keys.length)return;const from=lim;lim=Math.max(lim,to);$('.more',box)?.remove();
  $('tbody',box).insertAdjacentHTML('beforeend',keys.slice(from,lim).filter(k=>S.items.has(k)).map(rowHtml).join(''));box.insertAdjacentHTML('beforeend',moreHtml());if(view!=='trash')markSel()};
 box.addEventListener('scroll',()=>{if(lim<keys.length&&box.scrollTop+box.clientHeight>box.scrollHeight-600)grow()},{passive:true});
 const U=[],R=[],nm=id=>S.items.get(id)?.name||'item';
 // Run a change and remember the items it touches so it can be undone. System files are only hidden, so undo un-hides them.
 const act=(label,ids,fn)=>{const before=ids.map(i=>S.items.get(i)).filter(x=>x&&!x.system).map(x=>({...x})),hid=ids.filter(i=>S.items.get(i)?.system);
  fn();U.push({label,before,hid,fn});if(U.length>50)U.shift();R.length=0;toast(label,APPS.files,null,{label:'Undo',fn:()=>undoF()})};
 const undoF=()=>{const o=U.pop();if(!o)return false;if(o.hid.length){settings.hidden=settings.hidden.filter(i=>!o.hid.includes(i));saveSettings()}
  o.before.forEach(x=>put({...x}));R.push(o);changed();return true};
 const redoF=()=>{const o=R.pop();if(!o)return false;o.fn();U.push(o);return true};
 const del=k=>{const d=S.items.get(k);if(d?.type==='folder'){const ids=folderAll(k);act(`Deleted folder ${d.name}`,[k,...ids],()=>remove(k))}else act(`Moved ${nm(k)} to Trash`,[k],()=>remove(k))};
 const move=(f,to)=>{if((f.folder||'')===to)return;act(`Moved ${f.name} to ${to?folderName(to):'All files'}`,[f.id],()=>{const x=S.items.get(f.id);if(x)put({...x,folder:to})})};
 // Several items at once: Ctrl/Cmd-click adds one, Shift-click a run, Ctrl+A all.
 const delMany=keys=>{keys=keys.filter(k=>S.items.has(k));if(keys.length<2)return keys[0]&&del(keys[0]);const ids=[];keys.forEach(k=>{ids.push(k);if(S.items.get(k)?.type==='folder')ids.push(...folderAll(k))});
  sel.clear();act(`Moved ${keys.length} items to Trash`,ids,()=>keys.forEach(k=>remove(k)))};
 const moveMany=(ids,to)=>{ids=ids.filter(i=>S.items.get(i)?.type==='file'&&!S.items.get(i).system&&(S.items.get(i).folder||'')!==to);if(!ids.length)return;if(ids.length===1)return move(S.items.get(ids[0]),to);
  act(`Moved ${ids.length} files to ${to?folderName(to):'All files'}`,ids,()=>ids.forEach(i=>{const x=S.items.get(i);if(x)put({...x,folder:to})}))};
 const markSel=()=>rows().forEach(r=>{const on=sel.has(rowKey(r));r.classList.toggle('sel',on);r.setAttribute('aria-selected',on)});
 const pick=(r,e)=>{const k=rowKey(r);if(!k)return;
  if(e&&(e.ctrlKey||e.metaKey)){sel.has(k)?sel.delete(k):sel.add(k);anchor=k}
  else if(e?.shiftKey&&anchor){const rs=rows(),a=rs.findIndex(x=>rowKey(x)===anchor),b=rs.indexOf(r);if(a<0){sel=new Set([k]);anchor=k}else{sel=new Set(rs.slice(Math.min(a,b),Math.max(a,b)+1).map(rowKey))}}
  else{sel=new Set([k]);anchor=k}markSel()};
 // Rename in place: F2, the right-click menu, or a slow second click on a selected name.
 const rnInput=n=>`<input class="inp rn" value="${esc(n)}" aria-label="New name" maxlength="120" style="width:min(320px,100%)">`;
 const startRename=k=>{const x=S.items.get(k);if(!x||x.system||view==='trash')return;renaming=k;draw()};
 const endRename=ok=>{const k=renaming,i=$('input.rn',box);if(!k)return;renaming=null;const x=S.items.get(k),typed=(i?.value||'').trim().replace(/[\\/]/g,' ').slice(0,120),v=typed&&folderUp(x)?folderUp(x).name+' › '+typed:typed;box.dataset.kb=1;fk=k;
  if(!ok||!x||!v||v===x.name){draw();return}
  const clash=x.type==='folder'?folders().some(f=>f.id!==k&&f.name.toLowerCase()===v.toLowerCase()):visibleFiles().some(f=>f.id!==k&&(f.folder||'')===(x.folder||'')&&f.name.toLowerCase()===v.toLowerCase());
  if(clash){toast(`There is already ${x.type==='folder'?'a folder':'a file'} called ${typed}.`,APPS.files);draw();return}
  // The full names of the folders inside start with this one's name.
  const inner=x.type==='folder'?folderAll(k).filter(i=>S.items.get(i).type==='folder'&&S.items.get(i).name.startsWith(x.name+' › ')):[];
  act(`Renamed ${x.type==='folder'?folderLeaf(x):x.name} to ${typed}`,[k,...inner],()=>[k,...inner].forEach(i=>{const y=S.items.get(i);if(y)put({...y,name:v+y.name.slice(x.name.length)})}));draw()};
 box.addEventListener('keydown',e=>{if(!e.target.matches('input.rn'))return;e.stopPropagation();if(e.key==='Enter'){e.preventDefault();endRename(true)}else if(e.key==='Escape'){e.preventDefault();endRename(false)}},true);
 box.addEventListener('focusout',e=>{if(e.target.matches?.('input.rn')&&renaming)setTimeout(()=>{if(renaming&&!$('input.rn',box)?.matches(':focus'))endRename(true)},0)});
 W.undo=a=>isTextField(a)?false:undoF();W.redo=a=>isTextField(a)?false:redoF();
 // Keyboard: one tab stop in the list; arrows/Home/End move, Enter opens, Delete moves to Trash (undoable).
 let fk=null,fi=0;
 const rows=()=>[...box.querySelectorAll('tbody tr')];
 const rowKey=r=>r?.dataset.id||r?.dataset.fold||null;
 const rove=()=>{const rs=rows();if(!rs.length)return;let r=fk&&rs.find(x=>rowKey(x)===fk);if(!r)r=rs[Math.min(fi,rs.length-1)];
  rs.forEach(x=>x.tabIndex=x===r?0:-1);if(box.dataset.kb){delete box.dataset.kb;r.focus()}};
 box.addEventListener('focusin',e=>{const r=e.target.closest('tbody tr');if(!r)return;fk=rowKey(r);fi=rows().indexOf(r);rows().forEach(x=>x.tabIndex=x===r?0:-1)});
 box.addEventListener('keydown',e=>{const r=e.target.closest('tbody tr');if(!r||e.target!==r)return;
  if(e.key==='End')grow(keys.length);else if(e.key==='ArrowDown'&&r===rows().at(-1))grow();
  if(arrowNav(e,rows(),{axis:'vertical',wrap:false})){const n=document.activeElement?.closest?.('tbody tr');if(n)pick(n,e.shiftKey?{shiftKey:true}:null);return}
  const k=rowKey(r);
  if(e.key==='F2'){e.preventDefault();startRename(k);return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'){e.preventDefault();sel=new Set(keys);markSel();return}
  if(e.key==='Escape'&&sel.size>1){e.preventDefault();sel=new Set([k]);markSel();return}
  if((e.key==='Delete'||e.key==='Backspace')&&view!=='trash'&&sel.size&&(sel.size>1||!sel.has(k))){e.preventDefault();const last=keys.findLastIndex(x=>sel.has(x));fk=keys[last+1]||null;box.dataset.kb=1;delMany([...sel]);return}
  if(e.key==='Enter'){e.preventDefault();if(view==='trash')return;if(r.dataset.fold){box.dataset.kb=1;fk=null;fi=0;go(r.dataset.fold)}else openApp('editor',{fileId:k})}
  else if((e.key==='Delete'||e.key==='Backspace')&&view!=='trash'){e.preventDefault();fi=rows().indexOf(r);fk=keys[fi+1]||keys[fi-1]||null;box.dataset.kb=1;del(k)}});
 const go=k=>{lim=PART;fk=null;box.scrollTop=0;armed=null;adding=false;sel.clear();renaming=null;q.value='';if(k==='trash')view='trash';else{view='files';cur=k==='root'?'':k}draw()};
 nav.onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.k)};
 crumb.onclick=e=>{const up=e.target.closest('[data-go]');if(up)go(up.dataset.go);if(e.target.closest('.home'))go('root');if(e.target.closest('.cx')){adding=false;draw()}
  if(e.target.closest('.empt')){if(armed!=='empty'){armed='empty';draw();return}armed=null;trashed().forEach(f=>{binForget(f);remove(f.id,true)})}};
 crumb.onsubmit=e=>{e.preventDefault();const v=$('input',crumb).value.trim();if(!v)return;adding=false;cur=ensureFolder(v);view='files';draw()};
 box.onclick=e=>{
  if(e.target.closest('.more')){const n=lim;grow();rows()[n]?.focus();return}
  const r=e.target.closest('tr');if(!r||e.target.closest('select'))return;
  const id=r.dataset.id,fd=r.dataset.fold;
  if(e.target.closest('.rs')){act(`Restored ${nm(id)}`,[id],()=>restore(id));return}
  if(e.target.closest('.kill')){if(armed!==id){armed=id;draw();return}armed=null;binForget(S.items.get(id));remove(id,true);return}
  if(e.target.closest('.del,.deld')){const k=id||fd;if(armed!==k){armed=k;draw();return}armed=null;del(k);return}
  if(e.target.closest('input.rn,select'))return;
  const was=sel.size===1&&sel.has(id||fd);pick(r,e);if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.detail>=2||settings.clickOpen==='single'||innerWidth<900){if(fd)return go(fd);if(id&&view!=='trash')openApp('editor',{fileId:id});return}
  // A second, slower click on the name of the selected item renames it.
  if(was&&e.target.closest('.fn')&&view!=='trash'){clearTimeout(box._rn);box._rn=setTimeout(()=>{if(sel.size===1&&sel.has(id||fd))startRename(id||fd)},550)}
 };
 box.addEventListener('dblclick',()=>clearTimeout(box._rn));
 // Right-click: a menu for the row under the pointer, or for the folder itself on empty space.
 W.body.addEventListener('contextmenu',e=>{if(e.target.closest('input,textarea,select'))return;const r=e.target.closest('tbody tr');e.preventDefault();e.stopPropagation();
  const id=r?.dataset.id,fd=r?.dataset.fold;if(r){if(!sel.has(rowKey(r)))pick(r);r.focus()}
  if(r&&sel.size>1&&view!=='trash'){const ks=[...sel],fids=ks.filter(k=>S.items.get(k)?.type==='file');
   return showCtx(e,[[`Open ${fids.length} file${fids.length===1?'':'s'}`,()=>fids.slice(0,8).forEach(i=>openApp('editor',{fileId:i}))],...(fids.length?[pocketMenu(fids)]:[]),null,['Move to All files',()=>moveMany(fids,'')],...folders().slice(0,8).map(d=>['Move to '+d.name,()=>moveMany(fids,d.id)]),null,[`Move ${ks.length} items to Trash`,()=>delMany(ks)]])}
  if(r&&sel.size>1&&view==='trash'){const ks=[...sel];return showCtx(e,[[`Restore ${ks.length} items`,()=>act(`Restored ${ks.length} items`,ks,()=>ks.forEach(k=>restore(k)))],null,[`Delete ${ks.length} forever`,()=>ks.forEach(k=>{binForget(S.items.get(k));remove(k,true)})]])}
  if(id&&view==='trash')return showCtx(e,[['Restore',()=>act(`Restored ${nm(id)}`,[id],()=>restore(id))],null,['Delete forever',()=>{binForget(S.items.get(id));remove(id,true)}]]);
  if(id){const f=S.items.get(id);if(f)showCtx(e,fileMenu(f,[...(f.system?[]:[['Rename (F2)',()=>startRename(id)]]),[f.system?'Hide (Delete)':'Move to Trash (Delete)',()=>del(id)]]));return}
  if(fd)return showCtx(e,[['Open',()=>go(fd)],['Rename (F2)',()=>startRename(fd)],null,['Delete folder',()=>del(fd)]]);
  showCtx(e,view==='trash'?[['Back to all files',()=>go('root')]]:[['New file',()=>newFile(cur)],['New folder',()=>{adding=true;draw()}],['Upload files…',()=>$('.fi',W.body).click()],null,['Open Trash',()=>go('trash')],...(U.length?[null,['Undo: '+U[U.length-1].label,()=>undoF()]]:[])])});
 box.onchange=e=>{const m=e.target.closest('.mv');if(!m||!m.value)return;const f=S.items.get(m.closest('tr').dataset.id);if(f)move(f,m.value==='/'?'':m.value)};
 $('.nf',W.body).onclick=()=>newFile(cur);
 $('.nd',W.body).onclick=()=>{adding=true;draw()};
 const importFiles=async list=>{let n=0;for(const file of list){
   if(file.size>2*1024*1024){toast(file.name+' is over 2 MB, so it was skipped.',APPS.files);continue}
   const textish=/^text\//.test(file.type)||/\.(txt|md|markdown|csv|tsv|json|js|ts|jsx|tsx|html|css|xml|yml|yaml|py|rb|go|rs|java|c|cpp|h|sh|sql|log|ini|toml)$/i.test(file.name)||(!file.type&&file.size<200000);
   if(!textish){toast(file.name+' is not a text file. Only text files can be uploaded for now.',APPS.files);continue}
   const content=await file.text();put({id:newId(),type:'file',name:uniqueName(file.name),content,folder:view==='trash'?'':cur});n++}
  if(n)toast(`Uploaded ${n} file${n===1?'':'s'}.`,APPS.files)};
 $('.fi',W.body).onchange=e=>{importEntries(filesFromInput(e.target.files).map(x=>({...x,path:''})),view==='trash'?'':cur);e.target.value=''};
 $('.fdi',W.body).onchange=e=>{importEntries(filesFromInput(e.target.files),view==='trash'?'':cur);e.target.value=''};
 box.ondragstart=e=>{const r=e.target.closest('tr[data-id]');if(!r)return;if(!sel.has(r.dataset.id))pick(r);drag=[...sel].filter(k=>S.items.get(k)?.type==='file'&&!S.items.get(k).system);if(!drag.length)drag=[r.dataset.id];e.dataTransfer.setData('text/plain',drag.map(k=>S.items.get(k)?.name||'').join('\n'));e.dataTransfer.setData('application/x-claudeos-files',JSON.stringify(drag));e.dataTransfer.effectAllowed='move'};
 box.ondragend=()=>{drag=null;$$('.drop',W.body).forEach(x=>x.classList.remove('drop'))};
 const target=e=>e.target.closest?.('tr[data-fold],nav button[data-k]');
 W.body.addEventListener('dragover',e=>{const t=target(e);$$('.drop',W.body).forEach(x=>x!==t&&x.classList.remove('drop'));
  if(drag&&t&&t.dataset.k!=='trash'){e.preventDefault();t.classList.add('drop')}else if(drag&&t?.dataset.k==='trash'){e.preventDefault();t.classList.add('drop')}
  else if(!drag&&dragHas(e,DND_FILES)){e.preventDefault();e.dataTransfer.dropEffect='move';if(t)t.classList.add('drop');else main.classList.add('drag')}
  else if(!drag&&e.dataTransfer.types.includes('Files')){e.preventDefault();if(t&&t.dataset.k!=='trash'){t.classList.add('drop');main.classList.remove('drag')}else main.classList.add('drag')}});
 W.body.addEventListener('dragleave',e=>{if(!W.body.contains(e.relatedTarget))main.classList.remove('drag')});
 W.body.addEventListener('drop',e=>{main.classList.remove('drag');const t=target(e);
  if(drag){e.preventDefault();if(t){if(t.dataset.k==='trash')delMany(drag);else moveMany(drag,t.dataset.fold||(t.dataset.k==='root'?'':t.dataset.k))}drag=null;return}
  // Files from the Pocket, onto a folder or into the one that is open.
  if(dragHas(e,DND_FILES)){e.preventDefault();$$('.drop',W.body).forEach(x=>x.classList.remove('drop'));let ids=[];try{ids=JSON.parse(e.dataTransfer.getData(DND_FILES))}catch(x){}
   const to=t?t.dataset.fold||t.dataset.k:view==='trash'?'trash':cur;if(to==='trash')delMany(ids);else pocketDrop(ids,to==='root'?'':to);return}
  if(dragHas(e,'Files')){e.preventDefault();$$('.drop',W.body).forEach(x=>x.classList.remove('drop'));const to=t&&(t.dataset.fold||t.dataset.k),dest=to==='root'||to==='trash'?'':to||(view==='trash'?'':cur);entriesFrom(e.dataTransfer).then(l=>importEntries(l,dest))}});
 W.onArgs=a=>{if(a?.folder)go(a.folder)};if(args.folder==='trash'){cur='';view='trash'}
 q.oninput=()=>{lim=PART;fk=null;box.scrollTop=0;draw()};on(W,draw,['file','folder']);draw();
}};
function newFile(folder){const n=uniqueName('Untitled.txt');const f=put({id:newId(),type:'file',name:n,content:'',folder:typeof folder==='string'?folder:''});openApp('editor',{fileId:f.id})}

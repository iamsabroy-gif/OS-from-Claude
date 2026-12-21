// Claude OS · apps/files.js · App: files.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
APPS.files={id:'files',name:'Files',icon:'files',bg:'#2f7ae5',w:760,h:500,render(W,args){
 let cur=args.folder||'',view='files',armed=null,adding=false,drag=null;
 W.body.innerHTML=`<div class="setw" style="grid-template-columns:170px minmax(0,1fr)"><nav></nav><div class="fmain"><div class="tb"><button class="btn pri nf">New file</button><button class="btn nd">New folder</button><label class="btn up" style="display:inline-flex;align-items:center">Add files<input type="file" multiple hidden class="fi"></label><label class="btn up upd" style="display:inline-flex;align-items:center">Add folder<input type="file" multiple webkitdirectory hidden class="fdi"></label><input class="inp q" placeholder="Search" aria-label="Search files" style="flex:1;min-width:100px"></div><div class="tb crumb"></div><div class="flist scroll"></div></div></div>`;
 const nav=$('nav',W.body),box=$('.flist',W.body),q=$('.q',W.body),crumb=$('.crumb',W.body),main=$('.fmain',W.body);
 const fmt=t=>t?new Date(t).toLocaleString([], tOpt({month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:undefined})):'System';
 const fico=`<span class="ico" style="background-color:#2f7ae5">${SVG.folder}</span>`;
 const navBtn=(k,label,ic,bg)=>`<button data-k="${esc(k)}" class="${(view==='trash'?'trash':cur||'root')===k?'on':''}"><span class="ico" style="width:24px;height:24px;border-radius:7px;background-color:${bg}">${ic}</span>${esc(label)}</button>`;
 const draw=()=>{
  if(document.activeElement?.matches?.('tbody tr')&&box.contains(document.activeElement))box.dataset.kb=1; // keep keyboard focus on the list across redraws
  if(cur&&!S.items.has(cur))cur='';
  const tr=trashed();
  nav.innerHTML=navBtn('root','All files',SVG.files,'#2f7ae5')+folders().map(f=>navBtn(f.id,f.name,SVG.folder,'#5b8fd9')).join('')+navBtn('trash',`Trash${tr.length?' ('+tr.length+')':''}`,SVG.trash,'#8d877d');
  const ql=q.value.trim().toLowerCase();
  $('.nf',W.body).hidden=$('.nd',W.body).hidden=$('.up',W.body).hidden=view==='trash';
  if(adding){crumb.innerHTML=`<form class="nfold" style="display:flex;gap:6px;flex:1"><input class="inp" placeholder="Folder name" aria-label="Folder name" style="flex:1" maxlength="60"><button class="btn pri">Create</button><button type="button" class="btn cx">Cancel</button></form>`;setTimeout(()=>$('input',crumb)?.focus(),20)}
  else if(view==='trash')crumb.innerHTML=`<b style="flex:1">Trash</b><span class="mut" style="font-size:13px">Kept for 30 days</span>${tr.length?`<button class="btn empt">${armed==='empty'?'Delete all forever?':'Empty Trash'}</button>`:''}`;
  else crumb.innerHTML=cur?`<button class="ib home">All files</button><span class="mut">›</span><b>${esc(folderName(cur))}</b>`:'';
  if(view==='trash'){
   if(!tr.length){box.innerHTML='<div class="empty">The Trash is empty.</div>';return}
   box.innerHTML='<table><thead><tr><th>Name</th><th>Deleted</th><th></th></tr></thead><tbody>'+tr.map(f=>`<tr tabindex="-1" data-id="${esc(f.id)}"><td><span class="fn">${SVG.doc}${esc(f.name)}</span></td><td class="mut">${esc(fmt(f.trashed))}</td><td style="text-align:right;white-space:nowrap"><button class="btn rs">Restore</button> <button class="btn kill">${armed===f.id?'Delete forever?':'Delete'}</button></td></tr>`).join('')+'</tbody></table>';rove();return}
  const fs=visibleFiles().filter(f=>ql?f.name.toLowerCase().includes(ql):(f.folder||'')===cur);
  const ds=!ql&&!cur?folders():[];
  if(!fs.length&&!ds.length){box.innerHTML=`<div class="empty">${ql?'Nothing matches.':cur?'This folder is empty. Drag files here, upload some, or make a new one.':'No files yet. Make one, upload one, or ask Claude to.'}</div>`;return}
  const opts=`<option value="">Move…</option><option value="/">All files</option>`+folders().map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('');
  box.innerHTML='<table><thead><tr><th>Name</th><th>Modified</th><th></th></tr></thead><tbody>'+
   ds.map(d=>{const n=all('file').filter(f=>f.folder===d.id&&!f.trashed).length;return `<tr class="f fold" tabindex="-1" data-fold="${esc(d.id)}"><td><span class="fn">${fico}${esc(d.name)}</span></td><td class="mut">${n} file${n===1?'':'s'}</td><td style="text-align:right"><button class="btn deld">${armed===d.id?(n?'Trash folder and files?':'Delete?'):'Delete'}</button></td></tr>`}).join('')+
   fs.map(f=>`<tr class="f" tabindex="-1" draggable="${f.system?'false':'true'}" data-id="${esc(f.id)}"><td><span class="fn">${SVG.doc}${esc(f.name)}</span>${ql&&f.folder?`<small class="mut">in ${esc(folderName(f.folder))}</small>`:''}</td><td class="mut">${esc(fmt(f.updated))}</td><td style="text-align:right;white-space:nowrap">${f.system?'':`<select class="btn mv" aria-label="Move ${esc(f.name)}">${opts}</select> `}<button class="btn del">${armed===f.id?'Delete?':'Delete'}</button></td></tr>`).join('')+'</tbody></table>';rove();
 };
 const U=[],R=[],nm=id=>S.items.get(id)?.name||'item';
 // Run a change and remember the items it touches so it can be undone. System files are only hidden, so undo un-hides them.
 const act=(label,ids,fn)=>{const before=ids.map(i=>S.items.get(i)).filter(x=>x&&!x.system).map(x=>({...x})),hid=ids.filter(i=>S.items.get(i)?.system);
  fn();U.push({label,before,hid,fn});if(U.length>50)U.shift();R.length=0;toast(label,APPS.files,null,{label:'Undo',fn:()=>undoF()})};
 const undoF=()=>{const o=U.pop();if(!o)return false;if(o.hid.length){settings.hidden=settings.hidden.filter(i=>!o.hid.includes(i));saveSettings()}
  o.before.forEach(x=>put({...x}));R.push(o);changed();return true};
 const redoF=()=>{const o=R.pop();if(!o)return false;o.fn();U.push(o);return true};
 const del=k=>{const d=S.items.get(k);if(d?.type==='folder'){const ids=all('file').filter(f=>f.folder===k).map(f=>f.id);act(`Deleted folder ${d.name}`,[k,...ids],()=>remove(k))}else act(`Moved ${nm(k)} to Trash`,[k],()=>remove(k))};
 const move=(f,to)=>{if((f.folder||'')===to)return;act(`Moved ${f.name} to ${to?folderName(to):'All files'}`,[f.id],()=>{const x=S.items.get(f.id);if(x)put({...x,folder:to})})};
 W.undo=a=>isTextField(a)?false:undoF();W.redo=a=>isTextField(a)?false:redoF();
 // Keyboard: one tab stop in the list; arrows/Home/End move, Enter opens, Delete moves to Trash (undoable).
 let fk=null,fi=0;
 const rows=()=>[...box.querySelectorAll('tbody tr')];
 const rowKey=r=>r?.dataset.id||r?.dataset.fold||null;
 const rove=()=>{const rs=rows();if(!rs.length)return;let r=fk&&rs.find(x=>rowKey(x)===fk);if(!r)r=rs[Math.min(fi,rs.length-1)];
  rs.forEach(x=>x.tabIndex=x===r?0:-1);if(box.dataset.kb){delete box.dataset.kb;r.focus()}};
 box.addEventListener('focusin',e=>{const r=e.target.closest('tbody tr');if(!r)return;fk=rowKey(r);fi=rows().indexOf(r);rows().forEach(x=>x.tabIndex=x===r?0:-1)});
 box.addEventListener('keydown',e=>{const r=e.target.closest('tbody tr');if(!r||e.target!==r)return;
  if(arrowNav(e,rows(),{axis:'vertical',wrap:false}))return;
  const k=rowKey(r);
  if(e.key==='Enter'){e.preventDefault();if(view==='trash')return;if(r.dataset.fold){box.dataset.kb=1;fk=null;fi=0;go(r.dataset.fold)}else openApp('editor',{fileId:k})}
  else if((e.key==='Delete'||e.key==='Backspace')&&view!=='trash'){e.preventDefault();fi=rows().indexOf(r);fk=rowKey(rows()[fi+1]||rows()[fi-1]);box.dataset.kb=1;del(k)}});
 const go=k=>{armed=null;adding=false;q.value='';if(k==='trash')view='trash';else{view='files';cur=k==='root'?'':k}draw()};
 nav.onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.k)};
 crumb.onclick=e=>{if(e.target.closest('.home'))go('root');if(e.target.closest('.cx')){adding=false;draw()}
  if(e.target.closest('.empt')){if(armed!=='empty'){armed='empty';draw();return}armed=null;trashed().forEach(f=>remove(f.id,true))}};
 crumb.onsubmit=e=>{e.preventDefault();const v=$('input',crumb).value.trim();if(!v)return;adding=false;cur=ensureFolder(v);view='files';draw()};
 box.onclick=e=>{
  const r=e.target.closest('tr');if(!r||e.target.closest('select'))return;
  const id=r.dataset.id,fd=r.dataset.fold;
  if(e.target.closest('.rs')){act(`Restored ${nm(id)}`,[id],()=>restore(id));return}
  if(e.target.closest('.kill')){if(armed!==id){armed=id;draw();return}armed=null;remove(id,true);return}
  if(e.target.closest('.del,.deld')){const k=id||fd;if(armed!==k){armed=k;draw();return}armed=null;del(k);return}
  if(fd)return go(fd);
  if(id&&view!=='trash')openApp('editor',{fileId:id});
 };
 // Right-click: a menu for the row under the pointer, or for the folder itself on empty space.
 W.body.addEventListener('contextmenu',e=>{if(e.target.closest('input,textarea,select'))return;const r=e.target.closest('tbody tr');e.preventDefault();e.stopPropagation();
  const id=r?.dataset.id,fd=r?.dataset.fold;if(r)r.focus();
  if(id&&view==='trash')return showCtx(e,[['Restore',()=>act(`Restored ${nm(id)}`,[id],()=>restore(id))],null,['Delete forever',()=>remove(id,true)]]);
  if(id){const f=S.items.get(id);if(f)showCtx(e,fileMenu(f,[[f.system?'Hide (Delete)':'Move to Trash (Delete)',()=>del(id)]]));return}
  if(fd)return showCtx(e,[['Open',()=>go(fd)],null,['Delete folder',()=>del(fd)]]);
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
 box.ondragstart=e=>{const r=e.target.closest('tr[data-id]');if(!r)return;drag=r.dataset.id;e.dataTransfer.setData('text/plain',S.items.get(drag)?.name||'');e.dataTransfer.effectAllowed='move'};
 box.ondragend=()=>{drag=null;$$('.drop',W.body).forEach(x=>x.classList.remove('drop'))};
 const target=e=>e.target.closest?.('tr[data-fold],nav button[data-k]');
 W.body.addEventListener('dragover',e=>{const t=target(e);$$('.drop',W.body).forEach(x=>x!==t&&x.classList.remove('drop'));
  if(drag&&t&&t.dataset.k!=='trash'){e.preventDefault();t.classList.add('drop')}else if(drag&&t?.dataset.k==='trash'){e.preventDefault();t.classList.add('drop')}
  else if(!drag&&e.dataTransfer.types.includes('Files')){e.preventDefault();main.classList.add('drag')}});
 W.body.addEventListener('dragleave',e=>{if(!W.body.contains(e.relatedTarget))main.classList.remove('drag')});
 W.body.addEventListener('drop',e=>{main.classList.remove('drag');const t=target(e);
  if(drag){e.preventDefault();const f=S.items.get(drag);if(f&&t){if(t.dataset.k==='trash')del(f.id);else move(f,t.dataset.fold||(t.dataset.k==='root'?'':t.dataset.k))}drag=null;return}
  if(e.dataTransfer.files?.length){e.preventDefault();const dest=view==='trash'?'':cur;entriesFrom(e.dataTransfer).then(l=>importEntries(l,dest))}});
 W.onArgs=a=>{if(a?.folder)go(a.folder)};
 q.oninput=draw;on(W,draw);draw();
}};
function newFile(folder){const n=uniqueName('Untitled.txt');const f=put({id:newId(),type:'file',name:n,content:'',folder:typeof folder==='string'?folder:''});openApp('editor',{fileId:f.id})}

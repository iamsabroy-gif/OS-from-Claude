// Claude OS · js/import.js · System: import.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Import from outside: drag and drop, picker, folders ----------
const TEXT_EXT=/\.(txt|md|markdown|csv|tsv|json|js|mjs|ts|jsx|tsx|html?|css|xml|svg|yml|yaml|py|rb|go|rs|java|kt|c|cc|cpp|h|hpp|cs|php|swift|sh|bat|ps1|sql|log|ini|toml|cfg|conf|env|tex|rtf|srt|vtt)$/i;
const isTextFile=f=>/^text\//.test(f.type)||/json|xml|javascript/.test(f.type)||TEXT_EXT.test(f.name)||(!f.type&&f.size<200000&&!/\.\w{2,5}$/.test(f.name));
// Hidden folders, and the ones other systems leave behind, are not brought in.
const skipDir=n=>/^(\.|__MACOSX$)/.test(n);
const IMPORT_MAX=400;
async function entriesFrom(dt){
 // The files are taken now: the browser empties the list once this first step is over.
 const out=[],plain=new Map(),items=[...(dt.items||[])].map(i=>{const en=i.webkitGetAsEntry?.();if(en?.isFile)plain.set(en,i.getAsFile());return en}).filter(Boolean);
 if(!items.length)return [...(dt.files||[])].map(f=>({file:f,path:''}));
 const walk=async(en,path)=>{if(out.length>IMPORT_MAX)return;
  if(en.isFile){if(en.name.startsWith('.'))return;const f=plain.get(en)||await new Promise(r=>en.file(r,()=>r(null)));out.push(f?{file:f,path}:{bad:en.name});return}
  if(en.isDirectory){if(skipDir(en.name))return;const rd=en.createReader();const p=path?path+' › '+en.name:en.name;
   for(let first=true;;first=false){const batch=await new Promise(r=>rd.readEntries(r,()=>r(null)));if(!batch){out.push({bad:en.name,dir:p});break}if(first)out.push({dir:p});if(!batch.length)break;for(const c of batch)await walk(c,p)}}};
 for(const en of items)await walk(en,'');return out}
const filesFromInput=list=>[...list].map(f=>({file:f,dirs:(f.webkitRelativePath||'').split('/').slice(0,-1)})).filter(x=>!x.dirs.some(skipDir)).map(x=>({file:x.file,path:x.dirs.join(' › ')}));
// A picture kept as a file. Without file storage everything sits in the browser's few megabytes, so a big one is made smaller first.
async function storePicture(f,folder){
 const small=async()=>{const d=await shrink(f,1400,360000);if(!PHOTO_RE.test(d))throw new Error(f.name+' could not be read.');const b=dataBlob(d),ext=(b.type.split('/')[1]||'jpg').replace('jpeg','jpg');
  return {...await storeBinary(new File([b],f.name.replace(/\.\w+$/,'')+'.'+ext,{type:b.type}),folder),smaller:true}};
 if(S.mode!=='db'&&f.size>360000)return small();
 try{return await storeBinary(f,folder)}catch(e){return small()}}
// Loose pictures go to Photos and workbooks to Sheets. What arrives inside a folder, or is dropped on one, stays together in that folder.
// `at` is where on the desktop it was dropped.
async function importEntries(list,baseFolder='',at=null){
 let files=0,photos=0,ids=[],skipped=[],big=0,sheetsN=0,smaller=0,apps=[],lastNote='',why='';const made=new Map(),tops=[];
 const spot=at&&!baseFolder?deskSpots(at.x,at.y):null;
 // Each dropped folder becomes a new one, so it never mixes with a folder that has the same name.
 const fo=path=>{if(!path)return baseFolder;if(made.has(path))return made.get(path);
  const i=path.lastIndexOf(' › '),up=i<0?baseFolder:fo(path.slice(0,i)),leaf=path.slice(i<0?0:i+3).trim().replace(/[\\/]/g,'-').slice(0,60)||'Folder';
  const nm=(up?folderName(up)+' › ':'')+leaf;let n=nm,k=2;while(folderByName(n))n=nm+' '+k++;
  const id=newId('d');if(i<0){tops.push(id);spot?.('folder:'+id)}put({id,type:'folder',name:n,...(up?{parent:up}:{})});made.set(path,id);return id};
 const got=f=>{ids.push(f.id);files++;if(!f.folder&&spot){spot('file:'+f.id);renderIcons()}};
 const shown=toastProgress('Adding '+list.filter(x=>x.file).length+' items…');
 for(const it of list.slice(0,IMPORT_MAX)){
  if(it.bad){skipped.push(it.bad);if(it.dir)why='your browser did not let Claude OS read this folder. Try "Add folder" in Files instead';continue}
  if(it.dir){fo(it.dir);continue}const f=it.file;if(!f||f.name.startsWith('.'))continue;const keep=!!(it.path||baseFolder);
  try{
   if(/^image\//.test(f.type)&&!/svg/.test(f.type)){
    if(keep){const p=await storePicture(f,fo(it.path));if(p.smaller)smaller++;got(p);continue}
    const d=await shrink(f,1400,360000);if(PHOTO_RE.test(d)){const p=put({id:newId('p'),type:'photo',name:String(f.name).slice(0,80),data:d,tags:[],caption:'',created:Date.now()});photos++;if(photos<=12)tagPhoto(p.id).catch(()=>{})}else skipped.push(f.name);continue}
   if(!keep&&/\.xlsx$/i.test(f.name)&&typeof xlsxOpen==='function'){if(f.size>10e6){big++;skipped.push(f.name);continue}const r=await xlsxOpen(f);sheetsN++;lastNote=r.note;continue}
   if(isTextFile(f)){if(f.size>2*1024*1024){big++;skipped.push(f.name);continue}const content=await f.text();if(!keep&&apps.length<5&&/\.html?$/i.test(f.name)&&isAppFile(content)){apps.push([content,f.name]);continue}got(put({id:newId(),type:'file',name:uniqueName(String(f.name).slice(0,120)),content,folder:fo(it.path)}));continue}
   try{got(await storeBinary(f,fo(it.path)))}catch(x){skipped.push(f.name);why=x.message}
  }catch(e){skipped.push(f.name);if(keep)why=e.message||''}
 }
 if(spot)saveSettings();
 shown();
 // App files: ask about each one, once everything else is in.
 for(const [html,name] of apps){let r=null;try{r=await reviewApp(readApp(html,name),{asFile:true})}catch(e){skipped.push(name);why=e.message}
  if(r==='file'){got(put({id:newId(),type:'file',name:uniqueName(name.slice(0,120)),content:html,folder:''}));if(spot)saveSettings()}}
 if(apps.length&&!files&&!photos&&!sheetsN&&!made.size&&!skipped.length)return {ids,files,photos,folders:0,skipped:0};
 const one=tops.length===1&&S.items.get(tops[0]),inside=made.size-1,cnt=(n,w)=>n&&`${n} ${w}${n===1?'':'s'}`;
 const parts=[cnt(files,'file'),cnt(photos,'photo'),sheetsN&&cnt(sheetsN,'workbook')+' to Sheets',!one&&cnt(made.size,'folder')].filter(Boolean);
 const what=one?`the folder ${folderLeaf(one)}${inside?` (${cnt(inside,'folder')} inside)`:''}${parts.length?' with '+parts.join(', '):''}`:parts.join(', ');
 const msg=(what?`Added ${what}${baseFolder?' to '+folderName(baseFolder):''}.`:'Nothing was added.')+(smaller?` ${cnt(smaller,'large picture')} ${smaller===1?'was':'were'} made smaller to fit.`:'')+(skipped.length?` Skipped ${skipped.length} (${skipped.slice(0,3).join(', ')}${skipped.length>3?'…':''})${why?': '+why:big?': text files over 2 MB and workbooks over 10 MB are too big.':'.'}`:'')+(sheetsN===1&&lastNote&&!files&&!photos?' '+lastNote:'')+(list.length>IMPORT_MAX?` Only the first ${IMPORT_MAX} items were added.`:'');
 toast(msg,photos&&!files?APPS.photos:APPS.files,'Import',sheetsN&&!files&&!photos?{label:'Open Sheets',go:'sheets',fn:()=>openApp('sheets')}:photos&&!files&&!one?{label:'Open Photos',go:'photos',fn:()=>openApp('photos')}:{label:one?'Open folder':'Open Files',go:'files',fn:()=>openApp('files',{folder:one?one.id:baseFolder})});announce(msg);return {ids,files,photos,folders:made.size,skipped:skipped.length}}
function toastProgress(t){const d=el('div','toast prog');d.innerHTML=tile(APPS.files);const s=el('div');s.append(el('b',null,'Import'),el('span',null,t));d.append(s);$('#toasts').append(d);return()=>d.remove()}
function pickImport(folder,dirs){const i=document.createElement('input');i.type='file';i.multiple=true;if(dirs){i.webkitdirectory=true}i.style.display='none';document.body.append(i);
 i.onchange=()=>{const l=filesFromInput(i.files);i.remove();if(l.length)importEntries(l,folder||'')};i.addEventListener('cancel',()=>i.remove());i.click()}
// Dragging from the computer: onto the desktop, or onto a folder there.
{let depth=0,over=null;const ov=el('div','dropov');ov.innerHTML='<div><b></b><span></span></div>';document.body.append(ov);
 const hasFiles=e=>[...(e.dataTransfer?.types||[])].includes('Files'),fold=e=>e.target.closest?.('#icons .dicon[data-kind=folder]')||null;
 const say=t=>{over?.classList.remove('drop');over=t;t?.classList.add('drop');const d=t&&S.items.get(t.dataset.key.slice(7));
  $('b',ov).textContent=d?'Drop to put in '+d.name:'Drop files or folders here';$('span',ov).textContent=d?'Everything you drop stays together in this folder.':'A folder keeps everything inside it. Loose pictures go to Photos, Excel workbooks to Sheets, and app files can be installed.'};
 const off=()=>{depth=0;ov.classList.remove('on');say(null);document.documentElement.classList.remove('dnd')};
 say(null);
 // Accepted here as well as in dragover: if what is under the pointer changes right before the drop, the browser asks only here, and a no loses the drop.
 addEventListener('dragenter',e=>{if(!hasFiles(e)||LOCK.on)return;e.preventDefault();e.dataTransfer.dropEffect='copy';depth++;document.documentElement.classList.add('dnd');if(!e.target.closest?.('section.win'))ov.classList.add('on')});
 addEventListener('dragleave',e=>{if(!hasFiles(e))return;depth=Math.max(0,depth-1);if(!depth)off()});
 addEventListener('dragover',e=>{if(!hasFiles(e)||LOCK.on)return;const inWin=e.target.closest?.('section.win'),t=fold(e);ov.classList.toggle('on',!inWin);if(t!==over)say(t);if(!e.defaultPrevented){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
 addEventListener('drop',async e=>{const t=fold(e);off();if(e.defaultPrevented||!hasFiles(e)||LOCK.on)return;e.preventDefault();
  const at=innerWidth>700&&!e.target.closest?.('section.win,#dock,#bar,#widgets,.panel')?{x:e.clientX,y:e.clientY}:null,l=await entriesFrom(e.dataTransfer);if(l.length)importEntries(l,t?t.dataset.key.slice(7):'',at)});}
CTX.unshift(['Add files from your device…',()=>pickImport('')],['Add a folder from your device…',()=>pickImport('',true)],null);

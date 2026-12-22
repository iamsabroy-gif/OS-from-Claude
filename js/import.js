// Claude OS · js/import.js · System: import.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Import from outside: drag and drop, picker, folders ----------
const TEXT_EXT=/\.(txt|md|markdown|csv|tsv|json|js|mjs|ts|jsx|tsx|html?|css|xml|svg|yml|yaml|py|rb|go|rs|java|kt|c|cc|cpp|h|hpp|cs|php|swift|sh|bat|ps1|sql|log|ini|toml|cfg|conf|env|tex|rtf|srt|vtt)$/i;
const isTextFile=f=>/^text\//.test(f.type)||/json|xml|javascript/.test(f.type)||TEXT_EXT.test(f.name)||(!f.type&&f.size<200000&&!/\.\w{2,5}$/.test(f.name));
async function entriesFrom(dt){
 const out=[],items=[...(dt.items||[])].map(i=>i.webkitGetAsEntry?.()).filter(Boolean);
 if(!items.length)return [...(dt.files||[])].map(f=>({file:f,path:''}));
 const walk=async(en,path)=>{if(out.length>=400)return;
  if(en.isFile){const f=await new Promise((r)=>en.file(r,()=>r(null)));if(f)out.push({file:f,path});return}
  if(en.isDirectory){const rd=en.createReader();const p=path?path+' › '+en.name:en.name;out.push({dir:p});
   for(;;){const batch=await new Promise(r=>rd.readEntries(r,()=>r([])));if(!batch.length)break;for(const c of batch)await walk(c,p)}}};
 for(const en of items)await walk(en,'');return out}
const filesFromInput=list=>[...list].map(f=>{const rp=f.webkitRelativePath||'';const parts=rp.split('/').slice(0,-1);return {file:f,path:parts.join(' › ')}});
async function importEntries(list,baseFolder=''){
 const base=baseFolder?folderName(baseFolder):'';let files=0,photos=0,ids=[],skipped=[],big=0,sheetsN=0,lastNote='',why='';const dirs=new Set();
 const fo=path=>{const n=[base,path].filter(Boolean).join(' › ');if(!n)return '';dirs.add(n);return ensureFolder(n.slice(-60))};
 const shown=toastProgress('Adding '+list.filter(x=>x.file).length+' items…');
 for(const it of list.slice(0,400)){
  if(it.dir){fo(it.dir);continue}const f=it.file;if(!f||f.name.startsWith('.'))continue;
  try{
   if(/^image\//.test(f.type)&&!/svg/.test(f.type)){const d=await shrink(f,1400,360000);if(PHOTO_RE.test(d)){const p=put({id:newId('p'),type:'photo',name:String(f.name).slice(0,80),data:d,tags:it.path?[it.path.split(' › ').pop().toLowerCase().slice(0,24)]:[],caption:'',created:Date.now()});photos++;if(photos<=12)tagPhoto(p.id).catch(()=>{})}else skipped.push(f.name);continue}
   if(/\.xlsx$/i.test(f.name)&&typeof xlsxOpen==='function'){if(f.size>10e6){big++;skipped.push(f.name);continue}const r=await xlsxOpen(f);sheetsN++;lastNote=r.note;continue}
   if(isTextFile(f)){if(f.size>2*1024*1024){big++;skipped.push(f.name);continue}const content=await f.text();const folder=fo(it.path);ids.push(put({id:newId(),type:'file',name:uniqueName(String(f.name).slice(0,120)),content,folder}).id);files++;continue}
   try{const b=await storeBinary(f,fo(it.path));if(b?.id)ids.push(b.id);files++}catch(x){skipped.push(f.name);why=x.message}
  }catch(e){skipped.push(f.name)}
 }
 shown();
 const parts=[files&&`${files} file${files===1?'':'s'}`,photos&&`${photos} photo${photos===1?'':'s'}`,sheetsN&&`${sheetsN} workbook${sheetsN===1?'':'s'} to Sheets`,dirs.size&&`${dirs.size} folder${dirs.size===1?'':'s'}`].filter(Boolean);
 const msg=(parts.length?'Added '+parts.join(', ')+'.':'Nothing was added.')+(skipped.length?` Skipped ${skipped.length} (${skipped.slice(0,3).join(', ')}${skipped.length>3?'…':''})${why?': '+why:big?': text files over 2 MB and workbooks over 10 MB are too big.':'.'}`:'')+(sheetsN===1&&lastNote&&!files&&!photos?' '+lastNote:'')+(list.length>400?' Only the first 400 items were added.':'');
 toast(msg,photos&&!files?APPS.photos:APPS.files,'Import',sheetsN&&!files&&!photos?{label:'Open Sheets',go:'sheets',fn:()=>openApp('sheets')}:photos&&!files?{label:'Open Photos',go:'photos',fn:()=>openApp('photos')}:{label:'Open Files',go:'files',fn:()=>openApp('files',{folder:dirs.size===1?ensureFolder([...dirs][0].slice(-60)):baseFolder})});announce(msg);return {ids,files,photos,folders:dirs.size,skipped:skipped.length}}
function toastProgress(t){const d=el('div','toast prog');d.innerHTML=tile(APPS.files);const s=el('div');s.append(el('b',null,'Import'),el('span',null,t));d.append(s);$('#toasts').append(d);return()=>d.remove()}
function pickImport(folder,dirs){const i=document.createElement('input');i.type='file';i.multiple=true;if(dirs){i.webkitdirectory=true}i.style.display='none';document.body.append(i);
 i.onchange=()=>{const l=filesFromInput(i.files);i.remove();if(l.length)importEntries(l,folder||'')};i.addEventListener('cancel',()=>i.remove());i.click()}
{let depth=0;const ov=el('div','dropov');ov.innerHTML='<div><b>Drop to add to Claude OS</b><span>Files and folders go to Files, pictures to Photos, Excel workbooks to Sheets.</span></div>';document.body.append(ov);
 const hasFiles=e=>[...(e.dataTransfer?.types||[])].includes('Files');
 addEventListener('dragenter',e=>{if(!hasFiles(e)||LOCK.on)return;depth++;if(!e.target.closest?.('section.win'))ov.classList.add('on')});
 addEventListener('dragleave',()=>{depth=Math.max(0,depth-1);if(!depth)ov.classList.remove('on')});
 addEventListener('dragover',e=>{if(!hasFiles(e)||LOCK.on)return;const inWin=e.target.closest?.('section.win');ov.classList.toggle('on',!inWin);if(!e.defaultPrevented){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
 addEventListener('drop',async e=>{depth=0;ov.classList.remove('on');if(e.defaultPrevented||!hasFiles(e)||LOCK.on)return;e.preventDefault();const l=await entriesFrom(e.dataTransfer);if(l.length)importEntries(l,'')});}
CTX.unshift(['Add files from your device…',()=>pickImport('')],['Add a folder from your device…',()=>pickImport('',true)],null);

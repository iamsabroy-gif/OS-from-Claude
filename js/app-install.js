// Claude OS · js/app-install.js · System: installing apps from a file or a share code, and choosing which files an app may read.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// An app file is one HTML page. It can describe itself in a tag that Claude OS looks for:
// <script type="application/json" id="claude-os-app">{"name":"…","description":"…","author":"…","version":"1.0","color":"#2f7ae5"}</script>
const APP_TAG=/<script\b[^>]*\bid=["']?claude-os-app["']?[^>]*>([\s\S]*?)<\/script>/i;
// The stand-in for OS that downloaded apps carry so they also open in a plain browser. It is taken out again on install.
const APP_SHIM=/<script>window\.OS=(?:window\.OS\|\|)?\{load\(\)\{try\{return JSON\.parse\(localStorage[\s\S]*?<\/script>/i;
const APP_MAX=400000;
// Names come from strangers: no control characters, and none that reorder text.
const plainText=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
const isAppFile=t=>APP_TAG.test(t)||APP_SHIM.test(t);
function readApp(html,fname=''){
 html=String(html||'');if(!/<[a-z!]/i.test(html))throw {message:'There is no app in that file. An app is a web page (.html).'};
 let m={};try{const j=JSON.parse((html.match(APP_TAG)||[])[1]||'{}');if(j&&typeof j==='object')m=j}catch(e){}
 html=html.replace(APP_TAG,'').replace(APP_SHIM,'');if(html.length>APP_MAX)throw {message:'That app is too big. Apps can be up to 400 KB.'};
 const title=(html.match(/<title[^>]*>([^<]{1,80})/i)||[])[1];
 return {name:plainText(m.name||title||fname.replace(/\.html?$/i,'')||'App',24)||'App',color:/^#[0-9a-f]{6}$/i.test(m.color||'')?m.color:'#0f8a8a',desc:plainText(m.description,400),author:plainText(m.author,60),version:plainText(m.version,20),html}}
// What the code mentions. Only a hint for the person: nothing is given until the app asks and they allow it.
const APP_WANTS=[[/\bask\s*\(/,'Ask Claude questions'],[/\bfiles\s*\.\s*(list|read|pick)/,'Read files that you choose'],[/\bfiles\s*\.\s*write/,'Save files in a folder of its own'],[/\btasks\s*\.\s*list/,'See your tasks'],[/\btasks\s*\.\s*add/,'Add tasks'],[/\bgmail\s*\./,'Read your Gmail'],[/\bcalendar\s*\.\s*list/,'See your Google Calendar'],[/\bdrive\s*\.\s*save/,'Save files to your Google Drive']];
const appWants=html=>/\bOS\b/.test(html)?APP_WANTS.filter(w=>w[0].test(html)).map(w=>w[1]):[];

function osDialog(label,html){const d=el('dialog','osd');d.setAttribute('aria-label',label);d.innerHTML=html;document.body.append(d);
 // Typing here must not reach the desktop's shortcuts.
 d.addEventListener('keydown',e=>e.stopPropagation());d.addEventListener('close',()=>d.remove());d.showModal();return d}
// Show what an app is and let the person decide. Gives the installed app, 'file' to keep it as a plain file, or null.
function reviewApp(a,{asFile=false}={}){return new Promise(res=>{
 const same=all('miniapp').find(x=>x.name.toLowerCase()===a.name.toLowerCase()),wants=appWants(a.html),by=[a.author&&'By '+a.author,a.version&&'version '+a.version,fmtSize(a.html.length)].filter(Boolean).join(' · ');let out=null;
 const d=osDialog('Install '+a.name,`<div class="osh">${tile(miniApp({...a,id:'new'}))}<div><h2>${esc(a.name)}</h2><span class="mut">${esc(by)}</span></div></div>${a.desc?`<p>${esc(a.desc)}</p>`:''}
  <div class="osw"><b>${wants.length?'This app may ask to:':'This app does not seem to need any special access.'}</b>${wants.length?`<ul>${wants.map(w=>`<li>${w}</li>`).join('')}</ul><span class="mut">Nothing is allowed yet. You decide when it asks.</span>`:''}</div>
  <p class="mut">It runs in its own box, without the internet. Claude OS does not check apps or who made them, so install ones you trust.</p>
  ${same?`<p class="osn">You already have an app called ${esc(same.name)}. Updating it keeps its saved data, which the new version can read, and takes back the access you gave it.</p>`:''}
  <div class="osb"><button class="btn" data-a="no">Cancel</button>${asFile?'<button class="btn" data-a="file">Keep as a file</button>':''}<span class="sp"></span>${same?'<button class="btn" data-a="new">Install separately</button><button class="btn pri" data-a="up">Update</button>':'<button class="btn pri" data-a="new">Install</button>'}</div>`);
 d.onclick=e=>{const k=e.target.closest('[data-a]')?.dataset.a;if(!k)return;const cur=same&&S.items.get(same.id);
  if(k==='file')out='file';
  if(k==='new'||(k==='up'&&!cur))out=put({id:newId('a'),type:'miniapp',data:null,created:Date.now(),...a,desc:a.desc||'Installed from a file'});
  else if(k==='up')out=put({...cur,...a,desc:a.desc||cur.desc,perms:{},files:[]});
  d.close()};
 d.addEventListener('close',()=>{if(out?.id){toast(`Installed ${out.name}.`,miniApp(out));openApp('mini:'+out.id)}res(out)})})}
const installFile=async(f,opt)=>{if(f.size>APP_MAX*2)throw {message:'That app is too big. Apps can be up to 400 KB.'};return reviewApp(readApp(await f.text(),f.name),opt)};
function pickApp(){const i=document.createElement('input');i.type='file';i.accept='.html,.htm,text/html';i.style.display='none';document.body.append(i);
 i.onchange=()=>{const f=i.files[0];i.remove();if(f)installFile(f).catch(e=>toast(e.message||'That file could not be read.',APPS.store))};i.addEventListener('cancel',()=>i.remove());i.click()}

// ---------- which files an app may read ----------
// Its own folder, and the files the person picked for it (`files`, a list of ids). Folders are matched by id, never by name.
function appHome(id,make){const m=S.items.get(id);if(!m)return '';if(S.items.get(m.home)?.type==='folder')return m.home;
 // Before apps had a folder of their own they saved into one with their name; `true` is how that permission was stored then.
 const old=m.perms?.write===true&&folderByName(m.name);if(old){put({...m,home:old.id});return old.id}
 if(!make)return '';let n=m.name.replace(/[\\/]/g,'-'),k=2;const base=n;while(folderByName(n))n=base+' '+k++;
 const f=put({id:newId('d'),type:'folder',name:n});put({...S.items.get(id),home:f.id});return f.id}
const appShareable=()=>visibleFiles().filter(f=>!f.system&&!f.bin);
function appFiles(id){const home=appHome(id),own=new Set(S.items.get(id)?.files||[]);
 // Its own files come first, so they win when two files have the same name.
 return appShareable().filter(f=>(home&&f.folder===home)||own.has(f.id)).sort((a,b)=>(b.folder===home)-(a.folder===home))}
const appFileInfo=f=>({id:f.id,name:f.name,folder:folderName(f.folder)||''});
const appFind=(id,q)=>{const l=appFiles(id),n=String(q||'').trim().toLowerCase();return l.find(f=>f.id===q)||l.find(f=>f.name.toLowerCase()===n)};
function filePicker(m,{many=true,hint=''}={}){return new Promise(res=>{const sel=new Set();let out=null;
 const d=osDialog('Share files with '+m.name,`<div class="osh">${tile(miniApp(m))}<div><h2>Share files with ${esc(m.name)}</h2><span class="mut">It can read only ${many?'the files':'the file'} you pick, and cannot change ${many?'them':'it'}.</span></div></div>
  <input class="inp osq" placeholder="Search your files" aria-label="Search your files"><div class="osl"></div>
  <p class="mut">It can read them until you take that back in Settings › Privacy.</p>
  <div class="osb"><button class="btn" data-a="no">Don't share</button><span class="sp"></span><button class="btn pri" data-a="ok" disabled>Share</button></div>`);
 const q=$('.osq',d),l=$('.osl',d),ok=$('[data-a=ok]',d);q.value=hint;
 const draw=()=>{const t=q.value.trim().toLowerCase(),fs=appShareable().filter(f=>f.name.toLowerCase().includes(t)).sort((a,b)=>(b.updated||0)-(a.updated||0));
  l.innerHTML=fs.slice(0,200).map(f=>`<label><input type="${many?'checkbox':'radio'}" name="osf" value="${esc(f.id)}"${sel.has(f.id)?' checked':''}>${SVG.doc}<span><b>${esc(f.name)}</b><small class="mut">in ${esc(folderName(f.folder)||'All files')}</small></span></label>`).join('')||`<div class="empty">${t?'No text file has that in its name.':'You have no text files yet.'}</div>`;
  if(fs.length>200)l.append(el('p','mut','Showing the 200 newest. Search to find others.'))};
 q.oninput=draw;draw();
 l.onchange=e=>{const v=e.target.value;if(!many)sel.clear();e.target.checked?sel.add(v):sel.delete(v);ok.disabled=!sel.size;ok.textContent=sel.size>1?`Share ${sel.size} files`:'Share'};
 d.onclick=e=>{const k=e.target.closest('[data-a]')?.dataset.a;if(!k)return;if(k==='ok')out=[...sel];d.close()};
 d.addEventListener('close',()=>res(out))})}
// Ask for files on behalf of an app. The window opens straight away only for the app in front, and not again right after a no:
// then a notification asks, so an app cannot keep interrupting.
const fileAsks=new Set(),fileNo=new Set();
function askFiles(m,fr,opt){if(fileAsks.has(m.id))return Promise.reject(new Error('This app is already asking for files.'));fileAsks.add(m.id);
 return new Promise(res=>{let done=false,t=0;const fin=ids=>{if(done)return;done=true;clearTimeout(t);fileAsks.delete(m.id);const c=S.items.get(m.id);
   if(ids?.length&&c){fileNo.delete(m.id);put({...c,files:[...new Set([...(c.files||[]).filter(i=>S.items.has(i)),...ids])]})}else fileNo.add(m.id);res(ids||[])};
  const open=()=>{if(done)return;clearTimeout(t);filePicker(m,opt).then(fin)};
  if(WM.top?.el.contains(fr)&&!LOCK.on&&!$('dialog.osd')&&!fileNo.has(m.id))return open();
  toast(`${m.name} wants to read a file.`,miniApp(m),m.name,{label:'Choose files',fn:open});t=setTimeout(()=>fin(null),60000)})}
async function appFileOp(m,op,a,fr){const id=m.id;
 if(op==='files.pick'){const ids=await askFiles(m,fr,{many:a.multiple===true});return appFiles(id).filter(f=>ids.includes(f.id)).map(appFileInfo)}
 if(op==='files.list'){if(!S.items.get(id)?.files?.length&&!appHome(id)&&!fileNo.has(id))await askFiles(m,fr,{many:true});return appFiles(id).map(appFileInfo)}
 // The same question whether or not such a file exists, so asking does not reveal it.
 let f=appFind(id,a.name);if(!f){await askFiles(m,fr,{many:false,hint:plainText(a.name,80)});f=appFind(id,a.name)}
 if(!f)throw new Error('You did not share that file with this app.');return f.content}
function appWrite(id,a){const t=String(a.text||'');if(t.length>200000)throw new Error('Files from apps can be up to 200 KB.');
 const name=plainText(String(a.name||'').replace(/[\\/]/g,'-'),120)||'Untitled.txt',home=appHome(id,true),ex=visibleFiles().find(f=>f.folder===home&&!f.bin&&f.name.toLowerCase()===name.toLowerCase());
 put(ex?{...ex,content:t}:{id:newId(),type:'file',name,content:t,folder:home});return true}
// Outside Claude, nothing else stops a frame from going to another site, so this page refuses to show one.
if(!window.claude){const c=el('meta');c.httpEquiv='Content-Security-Policy';c.content="frame-src 'self'";document.head.append(c)}

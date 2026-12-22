// Claude OS · apps/computer.js · App: computer.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- desktop app ----------
var DESK={api:null,ok:false,perm:{},tray:false,keys:false};
const deskP=window.claude?.use?.('desktop')??Promise.resolve(null);
const STAR='M12 1.5l2.2 7.1 7.3-.8-6 4.3 3.1 6.7L12 14.4l-6.6 4.4 3.1-6.7-6-4.3 7.3.8z';
function drawIcon(size,tray){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');
 if(!tray){const g=x.createLinearGradient(0,0,size,size);g.addColorStop(0,'#f2a65a');g.addColorStop(1,'#d6416b');x.fillStyle=g;const r=size*.22;x.beginPath();x.roundRect?x.roundRect(size*.04,size*.04,size*.92,size*.92,r):x.rect(size*.04,size*.04,size*.92,size*.92);x.fill()}
 const s=tray?size/24:size*.62/24;x.save();x.translate(tray?0:size*.19,tray?0:size*.19);x.scale(s,s);x.fillStyle=tray?'#000':'#fff';x.fill(new Path2D(STAR));x.restore();return c.toDataURL('image/png')}
const deskShow=()=>DESK.api?.window?.show?.().catch(()=>{});
function deskBadge(){if(DESK.ok)DESK.api.app.dock.setBadge(MAIL.unread?String(MAIL.unread):'').catch(()=>{})}
async function deskTray(){if(!DESK.ok)return false;try{await DESK.api.tray.set({icon:drawIcon(44,true),toolTip:'Claude OS',menu:[
 {label:'Ask Claude',click:()=>{deskShow();openApp('claude')}},{label:'Today',click:()=>{deskShow();openApp('brief')}},{label:'Mail',click:()=>{deskShow();openApp('mail')}},{label:'Launcher',click:()=>{deskShow();openSpot()}},{type:'separator'},
 {label:'New note',click:()=>{deskShow();const n=put({id:newId('n'),type:'note',body:''});openApp('notes',{noteId:n.id})}},{label:'Lock screen',click:()=>{deskShow();lockNow()}}]});DESK.tray=true;return true}catch(e){return false}}
async function deskKeys(){if(!DESK.ok)return false;try{const a=await DESK.api.globalShortcut.register('Alt+Shift+Space',()=>{deskShow();openApp('claude')});const b=await DESK.api.globalShortcut.register('Alt+Shift+K',()=>{deskShow();openSpot()});DESK.keys=a||b;return DESK.keys}catch(e){return false}}
function deskMenu(){if(!DESK.ok)return;const go=id=>({label:APPS[id].name,click:()=>openApp(id)});DESK.api.Menu.setApplicationMenu([
 {label:'File',submenu:[{label:'New note',accelerator:'CmdOrCtrl+Shift+N',click:()=>{const n=put({id:newId('n'),type:'note',body:''});openApp('notes',{noteId:n.id})}},{label:'New file',accelerator:'CmdOrCtrl+Shift+F',click:()=>newFile('')},{type:'separator'},{label:'Back up everything…',click:()=>openApp('set',{page:'backup'})}]},
 {role:'editMenu'},
 {label:'Go',submenu:[go('claude'),go('brief'),go('mail'),go('cal'),go('files'),go('computer'),go('term'),go('set')]},
 {label:'Window',submenu:[{label:'Launcher',accelerator:'CmdOrCtrl+K',click:openSpot},{label:'Lock screen',accelerator:'CmdOrCtrl+Shift+L',click:lockNow}]}]).catch(()=>{})}
deskP.then(async d=>{DESK.api=d;if(!d?.fs){changed();return}DESK.ok=true;d.app.dock.setIcon(drawIcon(256)).catch(()=>{});deskMenu();
 try{DESK.perm=await d.permissions.state()}catch(e){}if(DESK.perm['menu-bar']==='granted')deskTray();if(DESK.perm.shortcuts==='granted')deskKeys();deskBadge();changed()}).catch(()=>{});
async function deskAsk(names){try{DESK.perm=await DESK.api.permissions.request(names)}catch(e){toast(String(e.message||e).replace(/^\w+:\s*/,''),APPS.set)}
 if(names.includes('menu-bar')&&DESK.perm['menu-bar']==='granted')await deskTray();if(names.includes('shortcuts')&&DESK.perm.shortcuts==='granted')await deskKeys();changed()}
function deskNotify(text){if(DESK.ok&&DESK.perm.notifications==='granted'&&(document.hidden||!document.hasFocus()))DESK.api.notification.show({body:String(text).slice(0,300)}).catch(()=>{})}
function installBox(){const st=DESK.api?.install?'checking':'none';return `<div class="card inst"><b>Install Claude OS as an app</b><p class="mut" style="margin:0;font-size:14px">On a Mac, Windows or Linux computer with the Claude desktop app, Claude OS gets its own window and icon, a menu bar item, global hotkeys, desktop notifications and access to the files on your computer.</p><div class="row"><span class="mut ist" style="font-size:13px">${st==='none'?'Open Claude OS in the Claude desktop app to install it.':'Checking…'}</span><button class="btn pri ib2" hidden>Install as app</button></div></div>`}
function wireInstall(box){const b=$('.ib2',box),s=$('.ist',box),i=DESK.api?.install;if(!b||!i)return;
 i.state().then(st=>{if(st==='available'){b.hidden=false;b.textContent='Install as app';s.textContent='Ready to install on this computer.'}else if(st==='installed'&&i.open){b.hidden=false;b.textContent='Open the app';s.textContent='Installed on this computer.'}else if(st==='installed'){s.textContent='Installed. Open Claude OS from your apps.'}else s.textContent='Open Claude OS in the Claude desktop app on a computer to install it.'}).catch(()=>{s.textContent='Install is not available here.'});
 b.onclick=async()=>{const st=await i.state().catch(()=>'unavailable');const r=await (st==='installed'&&i.open?i.open():i.request()).catch(()=>'failed');s.textContent={installed:'Installing. Claude will say when it is ready.',opened:'Opened.',cancelled:'Not installed.',failed:'That did not work. Try again from the artifact menu.',unavailable:'Not available here.'}[r]||''}}

APPS.computer={id:'computer',name:'Computer',icon:'computer',bg:'#4a5568',w:780,h:560,render(W,args){
 let path='~',entries=null,err='',dots=false,file=null,armed=false,note='';
 W.body.innerHTML=`<div class="comp"></div>`;const box=$('.comp',W.body);
 const join=(a,b)=>a.replace(/\/+$/,'')+'/'+b;const up=p=>p==='~'?'~':p.replace(/\/[^/]+\/?$/,'')||'/';
 const load=async()=>{entries=null;err='';draw();try{const l=await DESK.api.fs.readdir(path);entries=l.sort((a,b)=>(b.isDirectory-a.isDirectory)||a.name.localeCompare(b.name))}catch(e){err=String(e.message||e)}draw()};
 const draw=()=>{if(box.contains(document.activeElement)&&document.activeElement.tagName==='TEXTAREA')return;
  if(!DESK.ok){box.innerHTML=`<div style="padding:16px;display:grid;gap:12px">${installBox()}<p class="mut" style="margin:0">Computer shows the files on your Mac or PC. It works in the installed app.</p></div>`;wireInstall(box);return}
  if(DESK.perm['full-access']!=='granted'){box.innerHTML=`<div class="empty"><p>Claude OS needs your permission to see the files on this computer.</p><button class="btn pri" data-a="perm">Allow file access</button>${DESK.perm['full-access']==='denied'?'<p><button class="btn" data-a="manage">Open permissions</button></p>':''}</div>`;return}
  if(file){box.innerHTML=`<div class="tb"><button class="btn" data-a="close">‹ ${esc(path)}</button><b style="flex:1">${esc(file.name)}</b><button class="btn" data-a="import">Copy to Claude Drive</button><button class="btn" data-a="reveal">Show in folder</button><button class="btn pri" data-a="save">${armed?'Replace the file?':'Save'}</button></div><textarea class="inp" aria-label="${esc(file.name)}" spellcheck="false"></textarea><div class="mut" style="padding:0 14px 10px;font-size:13px">${esc(note)}</div>`;$('textarea',box).value=file.text;return}
  const crumbs=['~','~/Desktop','~/Documents','~/Downloads'];
  box.innerHTML=`<div class="tb"><button class="btn" data-a="up" aria-label="Up" ${path==='~'?'disabled':''}>↑</button>${crumbs.map(c=>`<button class="btn ${c===path?'pri':''}" data-go="${c}">${c==='~'?'Home':c.slice(2)}</button>`).join('')}<span class="mut" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(path)}</span><button class="btn" data-a="dots">${dots?'Hide':'Show'} hidden</button><button class="btn" data-a="export">Save Claude Drive here</button></div><div class="lst">${err?`<div class="empty">${esc(err)}</div>`:!entries?'<div class="empty">Loading…</div>':entries.filter(e=>dots||!e.name.startsWith('.')).map(e=>`<button data-n="${esc(e.name)}" data-d="${e.isDirectory?1:0}"><span>${e.isDirectory?'📁':'📄'}</span>${esc(e.name)}<small>${e.isDirectory?'Folder':''}</small></button>`).join('')||'<div class="empty">This folder is empty.</div>'}</div><div class="mut" style="padding:6px 14px;font-size:13px">${esc(note)}</div>`};
 box.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
  if(a==='perm'){await deskAsk(['full-access']);if(DESK.perm['full-access']==='granted')load();else draw();return}
  if(a==='manage'){DESK.api.permissions.manage().then(async()=>{DESK.perm=await DESK.api.permissions.state();draw();if(DESK.perm['full-access']==='granted')load()}).catch(()=>{});return}
  if(b.dataset.go){path=b.dataset.go;note='';load();return}
  if(a==='up'){path=up(path);load();return}
  if(a==='dots'){dots=!dots;draw();return}
  if(a==='close'){file=null;armed=false;note='';draw();return}
  if(a==='reveal'){DESK.api.shell.showItemInFolder(file.path).catch(x=>{note=String(x.message);draw()});return}
  if(a==='import'){const f=writeFile(uniqueName(file.name),$('textarea',box).value);note='Copied to Claude Drive as '+f.name+'.';draw();return}
  if(a==='save'){if(!armed){armed=true;file.text=$('textarea',box).value;draw();return}armed=false;try{await DESK.api.fs.writeFile(file.path,$('textarea',box).value,'utf8');file.text=$('textarea',box).value;note='Saved.'}catch(x){note=String(x.message)}draw();return}
  if(a==='export'){const dir=join(path,'Claude Drive');try{await DESK.api.fs.mkdir(dir,{recursive:true});let n=0;const E=await exportEntries();for(const en of E){const p=join(dir,en.name);await DESK.api.fs.mkdir(p.replace(/\/[^/]+$/,''),{recursive:true});await DESK.api.fs.writeFile(p,en.data);n++}note=`Saved ${n} files to ${dir}.`+missedText(E.missed);load()}catch(x){note=String(x.message);draw()}return}
  if(b.dataset.n!=null){const p=join(path,b.dataset.n);if(b.dataset.d==='1'){path=p;load();return}
   try{const st=await DESK.api.fs.stat(p);if(st.size<1048576&&/\.(txt|md|markdown|json|csv|tsv|js|ts|jsx|tsx|py|rb|go|rs|java|c|h|cpp|css|html|xml|yml|yaml|toml|ini|sh|zsh|log|env\.example|gitignore|svg)$/i.test(b.dataset.n)||st.size<65536&&!/\.\w+$/.test(b.dataset.n)){file={name:b.dataset.n,path:p,text:await DESK.api.fs.readFile(p,'utf8')};armed=false;note='';draw()}
   else{await DESK.api.shell.openPath(p);note='Opened '+b.dataset.n+' in its app.';draw()}}catch(x){note=String(x.message);draw()}}};
 W.ctx=()=>file?`Viewing the computer file ${file.path}`:`Browsing ${path} on the user's computer.`;
 on(W,()=>{});draw();if(DESK.ok&&DESK.perm['full-access']==='granted')load();
 deskP.then(()=>{draw();if(DESK.ok&&DESK.perm['full-access']==='granted'&&!entries)load()});
}};

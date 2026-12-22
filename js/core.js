// Claude OS · js/core.js · Shared helpers, icons, settings, storage, notifications and the window manager.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseYmd=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const today=()=>ymd(new Date());

{const g=$('#stars');let h='';for(let i=0;i<90;i++){const x=(i*397)%1600,y=(i*211)%520,r=((i*7)%3)/2+.6;h+=`<circle cx="${x}" cy="${y}" r="${r}" opacity="${.4+((i*13)%6)/10}"/>`}g.innerHTML=h}

const P=(d,extra='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const SVG={
 claude:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5l2.2 7.1 7.3-.8-6 4.3 3.1 6.7L12 14.4l-6.6 4.4 3.1-6.7-6-4.3 7.3.8z"/></svg>',
 term:P('<path d="M5 7l5 5-5 5M12 18h7"/>','stroke-width="2.6"'),
 files:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6.5A2.5 2.5 0 015.5 4H10l2 2.5h6.5A2.5 2.5 0 0121 9v8.5a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 17.5z"/></svg>',
 edit:P('<path d="M6 3h9l4 4v14H6z" fill="currentColor" fill-opacity=".25"/><path d="M9 11h7M9 15h7M9 19h4"/>'),
 tasks:P('<path d="M4 5l2 2 3-3M4 12l2 2 3-3M4 19l2 2 3-3"/><path d="M13 6h7M13 13h7M13 20h7"/>'),
 cal:P('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.4" fill="currentColor"/>'),
 clock:P('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
 paint:P('<path d="M12 3a9 9 0 100 18c1.2 0 1.8-.9 1.4-2-.4-1.2.4-2.3 1.7-2.3H17a4 4 0 004-4c0-5-4-9.7-9-9.7z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8" r="1.2" fill="currentColor"/>'),
 code:P('<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/>'),
 sounds:P('<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
 mines:P('<circle cx="12" cy="13" r="6"/><path d="M12 3v3M3 13h2M19 13h2M5.6 6.6l1.5 1.5M18.4 6.6l-1.5 1.5"/><circle cx="10" cy="11" r="1.3" fill="currentColor"/>'),
 calc:P('<path d="M7 7h4M9 5v4M14 7h4M6.5 15.5l3 3M9.5 15.5l-3 3M14 15.5h4M14 18.5h4"/>','stroke-width="2.4"'),
 set:P('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
 notes:P('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
 folder:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6.5A2.5 2.5 0 015.5 4H10l2 2.5h6.5A2.5 2.5 0 0121 9v8.5a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 17.5z"/></svg>',
 trash:P('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>'),
 store:P('<path d="M4.5 8h15l-1.3 11.2a2 2 0 01-2 1.8H7.8a2 2 0 01-2-1.8z"/><path d="M8.5 8V6.5a3.5 3.5 0 017 0V8"/>'),
 user:P('<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-4 4.2-6 7.5-6s6.3 2 7.5 6"/>'),
 mic:P('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>'),
 music:P('<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="16" r="2.6"/>'),
 weather:P('<circle cx="9" cy="9" r="3.2"/><path d="M9 2.5v1.5M2.5 9H4M4.4 4.4l1 1M13.6 4.4l-1 1"/><path d="M8 19.5h9.5a3.5 3.5 0 000-7 5 5 0 00-9.6 1.4A2.8 2.8 0 008 19.5z"/>'),
 photos:P('<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17.5l5-4.5 4 3.5 3-2.5 4 3.5"/>'),
 browser:P('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>'),
 about:P('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>','stroke-width="2.4"'),
 mail:P('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.8 7l8.2 6 8.2-6"/>'),
 computer:P('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16v4"/>'),
 brief:P('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'),
 doc:'<svg viewBox="0 0 18 22" fill="currentColor"><path d="M2 0h9l7 7v13a2 2 0 01-2 2H2a2 2 0 01-2-2V2a2 2 0 012-2z" opacity=".25"/><path d="M11 0l7 7h-5a2 2 0 01-2-2z"/></svg>'
};
const tile=app=>`<span class="ico" style="background-color:${app.bg}">${app.letter?`<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="19" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">${esc(app.letter)}</text></svg>`:SVG[app.icon]}</span>`;

const WALLS={
 Dusk:{sky1:'#f6c37a',sky2:'#e98a5c',sun:'#fff1cf',h1:'#c45a3c',h2:'#8f3f33',h3:'#4f2a2c',stars:0},
 Meadow:{sky1:'#bfe3f2',sky2:'#e6f1d8',sun:'#fffbe6',h1:'#8cbf6a',h2:'#4f8f4a',h3:'#2c5a34',stars:0},
 Tide:{sky1:'#9fd0d6',sky2:'#f2d7b6',sun:'#fff6e3',h1:'#3e8f9a',h2:'#24636e',h3:'#153c45',stars:0},
 Night:{sky1:'#0e1328',sky2:'#3a2b4d',sun:'#f3e9c6',h1:'#3b3156',h2:'#272140',h3:'#15122a',stars:1},
 Desert:{sky1:'#f9e3c0',sky2:'#f1b98a',sun:'#fff8ea',h1:'#d99a5b',h2:'#b4713e',h3:'#7a4524',stars:0},
 Aurora:{sky1:'#06202a',sky2:'#1e6b5c',sun:'#d8fff0',h1:'#1d4a4a',h2:'#123236',h3:'#081a1e',stars:1}
};
const ACCENTS=['#e0673a','#d6416b','#2f7ae5','#1f9d6e','#8a5cf6','#c88a12'];
const settings={wall:'Dusk',acc:'#e0673a',theme:'auto',tier:'default',hidden:[],widgets:true,dnd:false,lite:'auto',remember:true,dock:null,dockMulti:'list',dockMag:true,pocket:[],name:'',avatar:'',pin:'',autolock:0,lockStart:false,speak:false,city:'',units:'C',anim:false,brief:'ask',briefDay:'',remind:10,gcal:false,toured:false,taskDay:'',memory:true,quiet:'',mailNotify:true,wg:{},lang:'en',hc:false,textSize:100,motion:'auto',focusRing:false,sr:false,autos:true,ctxShare:true,conn:{},dockPos:'bottom',dockSize:'m',dockHide:false,typeSearch:true,clickOpen:'double',snapDrag:true,cursor:'normal',bright:100,night:false,clock24:'auto',clockSecs:false,clockDate:true,deskPos:{},deskApps:[],autoBackup:false,lastBackup:0,backupTry:0};
const LOCK={on:false,checked:false,after:[]};
const lowPower=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4||(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<760);
const WALL_RE=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const wallData=()=>{const im=S.items.get('wallpaper');return im&&WALL_RE.test(im.data||'')?im.data:''};
let wallKey='';
function applyWall(){const im=S.items.get('wallpaper'),k=settings.wall+':'+(im?.updated||0);if(k===wallKey)return;wallKey=k;const d=settings.wall==='Custom'?wallData():'';$('#wall').classList.toggle('img',!!d);$('#wall').style.backgroundImage=d?`url("${d}")`:''}
// Clock options from Settings › Date and time: 12/24-hour and seconds.
function tOpt(o={}){const r={...o};const c=String(settings.clock24);if(c==='24')r.hour12=false;else if(c==='12')r.hour12=true;if(settings.clockSecs&&r.minute&&!('second' in r))r.second='2-digit';return r}
function applySettings(){
 const w=WALLS[settings.wall]||WALLS.Dusk,r=document.documentElement.style;
 for(const k in w)r.setProperty('--'+k,w[k]);
 r.setProperty('--acc',settings.acc);
 if(settings.theme==='auto')document.documentElement.removeAttribute('data-theme');
 else document.documentElement.dataset.theme=settings.theme;
 $('#widgets').style.visibility=settings.widgets?'':'hidden';
 document.documentElement.classList.toggle('lite',settings.lite==='on'||(settings.lite==='auto'&&lowPower));
 try{applyA11y();applyLang()}catch(e){}
 applyWall();applyAnim();applyDockLayout();renderDock();
 if(LOCK.checked)loginMark();
 tick();
 changed();
}

// Every keyboard shortcut, in one place: the shortcuts sheet (? key) and Shortcuts.txt are both made from this.
const SHORTCUTS=[
 ['Anywhere',[
  ['?','Show this list of shortcuts (Ctrl + / also works)'],
  ['Ctrl/Cmd + K','Open the launcher, or just start typing on the desktop'],
  ['Ctrl + Alt + Space','Open Claude'],
  ['Ctrl + Alt + V','Talk to Claude'],
  ['Ctrl + Alt + L','Lock the screen'],
  ['F6','Move between the front window, the dock and the top bar (add Shift to go back)'],
  ['F1','Help for the app you are in'],
  ['Shift + F10','Open the menu for what is focused (or the Menu key)'],
  ['Esc','Close the launcher, a menu or a panel']]],
 ['Windows',[
  ['Alt + `','Switch windows on this desktop (Left and Right arrows move either way)'],
  ['Alt + Shift + `','Switch between the windows of the app you are in, on every desktop'],
  ['Ctrl + Alt + P','Open the Pocket, which holds files on their way to other folders'],
  ['Ctrl + Alt + O','Show all windows, grouped by app (type to filter, Delete closes one)'],
  ['Ctrl + Alt + N','Next window (add Shift for previous)'],
  ['Ctrl + Alt + Left/Right','Snap the window to half the screen'],
  ['Ctrl + Alt + U, I, J, K','Snap the window to a quarter of the screen'],
  ['Ctrl + Alt + Up','Maximize the window'],
  ['Ctrl + Alt + Down','Restore, then minimize'],
  ['Ctrl + Alt + T','Tile all windows'],
  ['Ctrl + Alt + W','Close the window'],
  ['Ctrl + Alt + M','Minimize the window'],
  ['Ctrl + Alt + 1 to 9','Open the app at that place in the dock']]],
 ['Desktops',[
  ['Ctrl + Alt + D','New desktop'],
  ['Ctrl + Alt + [ or ]','Previous or next desktop (add Shift to take the window)']]],
 ['Lists, menus and the dock',[
  ['Arrow keys','Move through the launcher, dock, menus and Files'],
  ['Home / End','Jump to the first or last item'],
  ['Enter','Open the selected item'],
  ['Delete','Move the selected files to the Trash (in Files and on the desktop)'],
  ['F2','Rename the selected file or folder (in Files)'],
  ['Ctrl/Cmd + A','Select every file in the folder (in Files)'],
  ['Shift + arrows','Select several files (in Files) or cells (in Sheets)']]],
 ['Editing',[
  ['Ctrl/Cmd + Z','Undo in Paint, Sheets, Files, Docs and text boxes'],
  ['Ctrl/Cmd + Shift + Z','Redo (Ctrl + Y also works)'],
  ['Ctrl/Cmd + B / I','Bold or italic in Sheets'],
  ['Ctrl/Cmd + D / R','Fill down or right in Sheets'],
  ['Enter','Send to Claude (Shift + Enter for a new line)'],
  ['Ctrl/Cmd + Enter','Run code in Code'],
  ['Up / Down','Command history in Terminal']]]];
const SHORTCUT_TIPS=['On a Mac, Alt is the Option key.','Drag a title bar to an edge to snap. Double-click it to maximize. Drag any edge or corner to resize.','Right-click the desktop or a dock icon for a menu. A dock icon\'s menu lists each of its windows.'];
function shortcutsText(){const w=Math.max(...SHORTCUTS.flatMap(([,l])=>l.map(([k])=>k.length)))+2;
 return 'Keyboard shortcuts\n'+SHORTCUTS.map(([g,l])=>'\n'+g+'\n'+l.map(([k,d])=>k.padEnd(w)+d).join('\n')).join('\n')+'\n\n'+SHORTCUT_TIPS.join('\n')}
const SYSFILES=[
 {id:'sys-welcome',type:'file',name:'Welcome.txt',system:true,updated:0,content:`Welcome to Claude OS.

This is a desktop that lives in your browser, with Claude built into every part of it.

Things to try:
- Ask Claude to "plan my week": it can add tasks, put events on your calendar and set timers.
- Open Terminal and type help. Anything that is not a command goes to Claude.
- Press Ctrl+K (or Cmd+K) for the launcher, or right-click the desktop.
- Drag a window to the left or right edge to snap it to half the screen, or to the top to fill it.
- Draw something in Paint and ask Claude what it is.
- Ask Code to write and run a small program for you.
- Put on rain or waves in Sounds while you work.

Your files, tasks and events are saved privately to your account.`},
 {id:'sys-shortcuts',type:'file',name:'Shortcuts.txt',system:true,updated:0,content:shortcutsText()}
];
const S={items:new Map(),db:null,col:null,mode:'local',timers:{},listeners:new Set()};
SYSFILES.forEach(f=>S.items.set(f.id,{...f}));
const LSK='claude-os-v1';
const all=t=>[...S.items.values()].filter(x=>x.type===t);
// d.files is the format the first versions of Claude OS saved; keep reading it so old local data still loads.
function lsLoad(){try{const d=JSON.parse(localStorage.getItem(LSK)||'null');if(d){(d.files||[]).forEach(f=>S.items.set(f.id,{type:'file',...f}));(d.items||[]).forEach(x=>S.items.set(x.id,x));Object.assign(settings,d.settings||{})}}catch(e){}}
let lsT;function lsSave(){if(S.mode!=='local')return;clearTimeout(lsT);lsT=setTimeout(lsWrite,400)}
function lsWrite(){clearTimeout(lsT);if(S.mode!=='local')return;try{localStorage.setItem(LSK,JSON.stringify({items:[...S.items.values()].filter(x=>!x.system),settings}))}catch(e){toast('This browser is out of space for Claude OS.',APPS.set)}}
addEventListener('pagehide',lsWrite);
const userFiles=()=>all('file').filter(f=>!f.system);
const visibleFiles=()=>all('file').filter(f=>!f.trashed&&!(f.system&&settings.hidden.includes(f.id))).sort((a,b)=>String(a.name).localeCompare(b.name));
const trashed=()=>all('file').filter(f=>f.trashed).sort((a,b)=>b.trashed-a.trashed);
const folders=()=>all('folder').sort((a,b)=>String(a.name).localeCompare(b.name));
// A folder brought in with folders inside keeps them: each inner one has the id of the folder it is in as `parent`, and a full name like "Trip › Photos".
const folderUp=d=>{const p=d?.parent&&S.items.get(d.parent);return p?.type==='folder'?p:null};
const foldersIn=id=>folders().filter(d=>(folderUp(d)?.id||'')===(id||''));
const folderLeaf=d=>folderUp(d)?d.name.split(' › ').pop():d.name;
// Everything inside a folder: ids of its inner folders and all their files.
const folderAll=id=>[...foldersIn(id).flatMap(d=>[d.id,...folderAll(d.id)]),...all('file').filter(f=>f.folder===id).map(f=>f.id)];
const folderName=id=>id&&S.items.get(id)?.name||'';
const folderByName=n=>{n=String(n||'').trim().toLowerCase();return folders().find(f=>f.name.toLowerCase()===n)};
function ensureFolder(n){n=String(n||'').trim().replace(/[\/]/g,'-');if(!n)return '';return (folderByName(n)||folderByName(n.slice(0,60))||put({id:newId('d'),type:'folder',name:n.slice(0,60)})).id}
function uniqueName(n){n=String(n||'Untitled.txt').trim().slice(0,120)||'Untitled.txt';const m=n.match(/^(.*?)(\.[^.]*)?$/);let out=n,i=2;while(visibleFiles().some(f=>f.name.toLowerCase()===out.toLowerCase()))out=`${m[1]} ${i++}${m[2]||''}`;return out}
function findFile(name){const n=String(name||'').trim().toLowerCase();return visibleFiles().find(f=>f.name.toLowerCase()===n)||visibleFiles().find(f=>f.name.toLowerCase()===n+'.txt')}
const newId=p=>(p||'f')+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
// The drive holds 100 MB once it syncs to the account. Until then everything sits in this browser's local storage,
// which browsers cap at about 5 MB for a page, so that is the honest limit while saving locally.
const DRIVE_CAP=100*1024*1024,LOCAL_CAP=5*1024*1024;
const driveCap=()=>S.mode==='db'?DRIVE_CAP:LOCAL_CAP;
const enc=new TextEncoder();
const fmtBytes=b=>b<1024?b+' B':b<1048576?(b/1024).toFixed(b<10240?1:0)+' KB':b<1073741824?(b/1048576).toFixed(1)+' MB':(b/1073741824).toFixed(2)+' GB';
const KINDS=[['file','Files','#2f7ae5'],['note','Notes','#c88a12'],['task','Tasks','#d6416b'],['event','Events','#e0a020'],['chat','Claude chats','#e0673a'],['chatlog','Past chats','#b4713e'],['memory','Claude memory','#8a5cf6'],['doc','Docs','#2f7ae5'],['sheet','Sheets','#1f9d6e'],['rule','Automations','#e0a020'],['site','Websites','#2f6fb5'],['gamestats','Games','#3b3156'],['ver','Version history','#6b675f'],['photo','Photos','#e04a3a'],['wallpaper','Wallpaper','#1f9d6e'],['settings','Settings','#8a5cf6'],['system','System','#8d877d']];
let usage=null;
// Each item's size is kept until that item is saved again, so one edit does not re-measure the whole drive.
const itemSizes=new WeakMap();
function itemSize(x){let b=itemSizes.get(x);if(b==null){b=x.type==='wallpaper'||x.type==='photo'?(x.data||'').length+300:enc.encode(JSON.stringify(x)).length;itemSizes.set(x,b)}return b}
function driveUsage(){if(usage)return usage;const by={},n={};KINDS.forEach(([k])=>{by[k]=0;n[k]=0});n.settings=1;
 for(const x of S.items.values()){const b=itemSize(x),k=x.system?'system':x.type==='folder'?'file':(by[x.type]!=null&&x.type!=='settings'?x.type:'file');by[k]+=b;n[k]++}
 by.settings=enc.encode(JSON.stringify(settings)).length;
 const used=Object.values(by).reduce((a,b)=>a+b,0);const cap=driveCap();return usage={by,n,used,cap,free:Math.max(0,cap-used)}}
// Uploads sit in the artifact's file storage: 1 GB, apart from the drive. Two items can share one upload.
const FILE_CAP=1024*1024*1024;
function fileStore(){const m=new Map();for(const x of S.items.values())if(x.asset)m.set(x.asset,x.size||0);return {n:m.size,used:[...m.values()].reduce((a,b)=>a+b,0)}}
const diskBar=u=>KINDS.map(([k,,c])=>u.by[k]?`<i style="width:${(u.by[k]/u.cap*100).toFixed(4)}%;background:${c}"></i>`:'').join('');
// ---------- redraw on change ----------
// changed('note') redraws what shows notes; changed() with no type redraws everything. A listener's `types` lists the item types it shows.
let rq,dirty=new Set();
function changed(type='*'){usage=null;dirty.add(type);cancelAnimationFrame(rq);rq=requestAnimationFrame(()=>{const d=dirty;dirty=new Set();
 S.listeners.forEach(fn=>{if(!fn.types||d.has('*')||fn.types.some(t=>d.has(t)))try{fn()}catch(e){console.error(e)}})})}
// Redraw an app's window when its items change. types: the item types it shows (left out: all of them; []: only changed() with no type).
// A minimized window, or one on another desktop, waits and catches up in freshWin. always: run even then, for windows that close with their item.
const winHidden=W=>W.el.classList.contains('min')||W.el.classList.contains('off');
const on=(W,fn,types,always)=>{const run=()=>{if(!always&&winHidden(W))(W.stale=W.stale||new Set()).add(fn);else{W.stale?.delete(fn);fn()}};run.types=types;
 S.listeners.add(run);const prev=W.onClose;W.onClose=()=>{S.listeners.delete(run);W.stale=null;prev?.()}};
function freshWin(W){const s=W.stale;if(!s)return;W.stale=null;s.forEach(fn=>{try{fn()}catch(e){console.error(e)}})}
// Windows come back in several ways (dock, switcher, desktops, tiling), so watch for it in one place.
// The same watch drives the animations: js/motion.js is told once per window what its classes were before.
const winSeen=new MutationObserver(l=>{const was=new Map();l.forEach(m=>{const W=m.target._W;if(W&&!was.has(W))was.set(W,new Set((m.oldValue||'').split(/\s+/)))});
 was.forEach((c,W)=>{if(W.stale&&!winHidden(W))freshWin(W);winMoved(W,c)})});
function persist(x){
 itemSizes.delete(x);
 if(S.mode==='db'){if(x.system)return;clearTimeout(S.timers[x.id]);SYNC.pend.set(x.id,'set');S.timers[x.id]=setTimeout(()=>dbWrite(x.id),500);syncUI()}else lsSave();
}
function put(x){try{verHook(x)}catch(e){}x.updated=Date.now();S.items.set(x.id,x);persist(x);changed(x.type);return x}
async function remove(id,hard){
 const x=S.items.get(id);if(!x)return;
 if(x.type==='file'&&!x.system&&!x.trashed&&!hard){put({...x,trashed:Date.now()});return}
 if(x.type==='folder')foldersIn(id).forEach(d=>remove(d.id));
 if(x.type==='folder')all('file').filter(f=>f.folder===id).forEach(f=>put({...f,folder:'',trashed:f.trashed||Date.now()}));
 if(x.system){settings.hidden.push(id);saveSettings()}
 else{S.items.delete(id);if(S.mode==='db'){clearTimeout(S.timers[id]);delete S.timers[id];SYNC.pend.set(id,'del');dbWrite(id)}else lsSave()}
 changed(x.type);
}
function restore(id){const x=S.items.get(id);if(!x)return;const {trashed,...r}=x;if(r.folder&&!S.items.has(r.folder))r.folder='';put(r)}
function writeFile(name,content,id,folder){
 name=String(name||'Untitled.txt').trim().slice(0,120)||'Untitled.txt';
 let f=id?S.items.get(id):findFile(name);
 if(f&&f.system){settings.hidden.push(f.id);saveSettings();f={...f,id:newId(),system:false}}
 if(!f)f={id:newId(),type:'file',name,content:'',folder:folder||''};
 return put({...f,name,content:String(content??'')});
}
let setTimer;
function saveSettings(){
 applySettings();
 if(S.mode==='db'){clearTimeout(setTimer);setTimer=setTimeout(()=>S.col.doc('settings').set({type:'settings',...settings}).catch(()=>{}),500)}else lsSave();
}
async function initStorage(){
 lsLoad();applySettings();
 $('#store').textContent='Saved in this browser';
 try{
  const [db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);
  const uid=await user?.id?.();
  if(!db||!uid)return loginReady();
  S.db=db;S.col=db.collection('data/users/'+uid);
  $('#store').textContent='Syncing…';
  const t=setTimeout(()=>{if(!S.synced)$('#store').textContent=navigator.onLine?'Sync is slow…':'Offline · saved'},10000);
  let first=true;
  S.col.onSnapshot(snap=>{
   const seen=new Set();if(first){first=false;seen.add('*')}
   if(!snap.metadata.fromCache)clearTimeout(t);if(S.mode!=='db')S.mode='db';
   for(const ch of snap.docChanges()){
    const d=ch.doc.data()||{},id=ch.doc.id;
    if(id==='settings'){if(ch.type!=='removed'){const s={...d};delete s.type;Object.assign(settings,s);applySettings();seen.add('*')}continue}
    const local=S.items.get(id);if(local)seen.add(local.type);
    if(ch.type==='removed'){S.items.delete(id);continue}
    const busy=S.timers[id]||SYNC.pend.has(id);
    if(local&&busy&&(local.updated||0)>=(d.updated||0))continue;
    if(local&&busy&&ch.type==='modified'&&conflictCopy(local,d)){SYNC.conflicts++;toast((local.name||'A note')+' changed on two devices. Kept both copies.',APPS.files,'Sync')}
    if(local&&busy){clearTimeout(S.timers[id]);delete S.timers[id];SYNC.pend.delete(id)}
    S.items.set(id,{type:'file',...d,id});seen.add(d.type||'file');
   }
   loadChat();
   if(!snap.metadata.fromCache&&!S.synced){S.synced=true;seen.add('*');
    for(const x of S.items.values())if(!x.system&&!snap.docs.some(d=>d.id===x.id))persist(x);
    try{localStorage.removeItem(LSK)}catch(e){}deviceSeen();syncFlush()}
   // Settings from the account's own copy, or a full answer from the server: now it is known whether to ask for a password.
   if(!snap.metadata.fromCache||snap.docs.some(d=>d.id==='settings'))loginReady();
   syncUI();seen.forEach(t=>changed(t));
  },()=>{loginReady();clearTimeout(t);S.mode='local';$('#store').textContent='Saved in this browser';changed()});
 }catch(e){loginReady()}
}

const notes=[];
// Undo/redo: each app keeps its own history. Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z or Ctrl+Y redoes, in the focused window.
function undoStack(limit=50){const u=[],r=[];return {
 push(x){u.push(x);if(u.length>limit)u.shift();r.length=0},
 undo(cur){if(!u.length)return null;r.push(cur);return u.pop()},
 redo(cur){if(!r.length)return null;u.push(cur);return r.pop()},
 clear(){u.length=r.length=0},
 get canUndo(){return u.length>0},get canRedo(){return r.length>0}}}
const isTextField=n=>!!n&&(n.isContentEditable||n.tagName==='TEXTAREA'||(n.tagName==='INPUT'&&!/^(range|checkbox|radio|button|submit|file|color)$/.test(n.type)));
function toast(text,app=APPS.claude,title,act){
 notes.unshift({text,app,title:title||app.name,at:new Date(),act,go:act?.go||''});if(notes.length>40)notes.pop();
 if(!$('#np').classList.contains('on')){unseen++;bellUI()}drawNotes();notesSave();
 if(muted())return;
 deskNotify((title||app.name)+': '+text);
 const t=el('div','toast');t.innerHTML=tile(app);const s=el('div');s.append(el('b',null,title||app.name),el('span',null,text));t.append(s);
 if(act&&act.fn){const b=el('button','btn ta',act.label);b.onclick=e=>{e.stopPropagation();t.remove();act.fn()};s.append(b)}
 t.onclick=()=>t.remove();
 $('#toasts').append(t);setTimeout(()=>t.remove(),act?12000:6000);
}
function drawNotes(){
 const p=$('#np');p.innerHTML='';const hd=el('div','nhd');hd.append(el('h4',null,'Notifications'));
 const dn=el('button','btn',muted()?(settings.dnd?'Do not disturb: on':'Quiet hours'):'Do not disturb');dn.setAttribute('aria-pressed',String(!!settings.dnd));dn.onclick=()=>{settings.dnd=!settings.dnd;saveSettings();drawNotes()};hd.append(dn);p.append(hd);
 if(!notes.length){p.append(el('div','empty','Nothing new.'));return}
 const l=el('div','nlist'),groups=new Map();notes.forEach(n=>{const k=n.app?.id||'claude';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)});
 groups.forEach((ns,k)=>{const g=el('div','ngrp'),h=el('h5');h.append(el('span',null,(ns[0].app?.name||'Claude')+(ns.length>1?' · '+ns.length:'')));const c=el('button','ib','Clear');c.onclick=()=>{ns.forEach(n=>notes.splice(notes.indexOf(n),1));notesSave();drawNotes()};h.append(c);g.append(h);
  ns.slice(0,6).forEach(n=>{const run=n.act?.fn||(n.go?()=>openApp(n.go):null);const i=el('div','nitem'+(run?' go':''));i.innerHTML=tile(n.app);const d=el('div');d.append(el('b',null,n.title),el('div',null,n.text),el('small',null,n.at.toLocaleString([], {weekday:'short',hour:'numeric',minute:'2-digit'})));i.append(d);
   const x=el('button','ib x','✕');x.setAttribute('aria-label','Dismiss');x.onclick=e=>{e.stopPropagation();notes.splice(notes.indexOf(n),1);notesSave();drawNotes()};i.append(x);
   if(run){i.tabIndex=0;i.onclick=()=>{closeMenus();run()};i.onkeydown=e=>{if(e.key==='Enter')i.click()}}g.append(i)});l.append(g)});
 const c=el('button','btn','Clear all');c.style.marginTop='10px';c.onclick=()=>{notes.length=0;notesSave();drawNotes()};
 p.append(l,c);
}
function beep(){try{const a=audio();const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,a.currentTime);[0,.25,.5].forEach(t=>{g.gain.exponentialRampToValueAtTime(.2,a.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t+.2)});o.start();o.stop(a.currentTime+.8)}catch(e){}}

function drawCC(){
 const p=$('#cc');
 p.innerHTML=`<div class="cc">
  <button class="tile ${settings.theme==='dark'?'on':''}" data-k="dark"><b>Dark mode</b><span>${settings.theme==='dark'?'On':settings.theme==='light'?'Off':'Follows system'}</span></button>
  <button class="tile ${settings.dnd?'on':''}" data-k="dnd"><b>Do not disturb</b><span>${settings.dnd?'Banners hidden':'Off'}</span></button>
  <button class="tile ${settings.widgets?'on':''}" data-k="widgets"><b>Widgets</b><span>${settings.widgets?'Shown':'Hidden'}</span></button>
  <button class="tile ${SND.on?'on':''}" data-k="snd"><b>Focus sounds</b><span>${SND.on?'Playing':'Silent'}</span></button>
  <button class="tile" data-k="lock"><b>Lock screen</b><span>Ctrl + Alt + L</span></button>
  <button class="tile" data-k="logout"><b>Log out</b><span>Closes your windows</span></button>
  <button class="tile" data-k="restart"><b>Restart</b><span>Loads Claude OS again</span></button>
  <button class="tile" data-k="desk"><b>New desktop</b><span>${WM.ndesk} of 4 in use</span></button>
  <button class="tile wide" data-k="wall"><b>Wallpaper</b><span>${esc(settings.wall)}, tap for the next one</span></button>
  <label class="tile wide"><b>Volume</b><input type="range" min="0" max="100" value="${Math.round(SND.master*100)}" aria-label="Volume"></label>
 </div>`;
 p.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
  if(k==='dark')settings.theme=settings.theme==='dark'?'light':'dark';
  if(k==='dnd')settings.dnd=!settings.dnd;
  if(k==='widgets')settings.widgets=!settings.widgets;
  if(k==='wall'){const ks=Object.keys(WALLS);settings.wall=ks[(ks.indexOf(settings.wall)+1)%ks.length]}
  if(k==='snd'){SND.on?stopSounds():playMix('focus')}
  if(k==='lock'){lockNow();return}
  if(k==='logout'){closeMenus();logOut();return}
  if(k==='restart'){restartOS();return}
  if(k==='desk'){closeMenus();addDesk();return}
  saveSettings();drawCC();};
 $('input',p).oninput=e=>setMaster(e.target.value/100);
}
function togglePanel(id){const p=$('#'+id),o=p.classList.contains('on');closeMenus();if(!o){if(id==='np'){unseen=0;bellUI()}p.classList.add('on');$(id==='cc'?'#ccb':'#nb').classList.add('on');id==='cc'?drawCC():drawNotes()}}
function closeMenus(){$$('.panel').forEach(p=>p.classList.remove('on'));$('#ccb').classList.remove('on');$('#nb').classList.remove('on');$('#ctx').classList.remove('on')}
$('#ccb').onclick=e=>{e.stopPropagation();togglePanel('cc')};
$('#nb').onclick=e=>{e.stopPropagation();togglePanel('np')};
$$('.panel,#ccb,#nb').forEach(p=>p.addEventListener('pointerdown',e=>e.stopPropagation()));
addEventListener('pointerdown',e=>{if(!e.target.closest('#ctx'))closeMenus()});

const WM={z:20,wins:new Map(),n:0,top:null};
const snapEl=$('#snap');
function openApp(id,args={}){
 if(siteOf(id)){openSite(id);return null}
 const kid=id;if(String(id).startsWith('mini:')){args={...args,appId:id.slice(5)};id='mini'}
 if((id==='editor'||id==='code')&&args.fileId&&S.items.get(args.fileId)?.bin)id='preview';
 const app=APPS[id];if(!app)return null;
 const key=!app.multi?id:id==='mini'?id+':'+args.appId+(args.fileId?':'+args.fileId:''):id+':'+(args.fileId||'new'+(++WM.n));
 if(WM.wins.has(key)){const w=WM.wins.get(key);if(w.desk!==WM.desk)switchDesk(w.desk);w.el.classList.remove('min');focus(w);w.onArgs?.(args);return w}
 const win=el('section','win');win.setAttribute('aria-label',app.name);
 win.innerHTML=`<header><div class="lights"><button class="c" aria-label="Close"></button><button class="m" aria-label="Minimize"></button><button class="x" aria-label="Maximize"></button></div><h2></h2></header><div class="body"></div>`;
 const WA=workArea(),vw=WA.w,vh=WA.h-8,cnt=WM.wins.size%6;
 const w=Math.min(app.w||640,vw-24),h=Math.min(app.h||460,vh-10);
 win.style.width=w+'px';win.style.height=h+'px';
 // Open clear of the widgets when there is room beside them.
 const wg=$('#widgets'),x0=wg&&settings.widgets&&wg.offsetWidth?wg.offsetLeft+wg.offsetWidth+8-WA.x:0,room=vw-x0-100>=w?x0:0,rw=vw-room-(room?100:0);
 win.style.left=WA.x+Math.max(8,Math.min(room+Math.max(room?8:0,(rw-w)/2-(room?0:60))+cnt*30,vw-w-8))+'px';
 win.style.top=Math.max(8,Math.min((vh-h)/2+cnt*26-40,vh-h))+'px';
 const W={key,app,kid,desk:WM.desk,el:win,body:$('.body',win),title:t=>{$('h2',win).textContent=t}};
 W.title(app.name);win._W=W;winSeen.observe(win,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
 WM.wins.set(key,W);$('#wins').append(win);
 win.addEventListener('pointerdown',()=>focus(W),true);
 $('.c',win).onclick=e=>{e.stopPropagation();closeWin(W)};
 $('.m',win).onclick=e=>{e.stopPropagation();win.classList.add('min');pickTop()};
 $('.x',win).onclick=e=>{e.stopPropagation();win.classList.toggle('max')};
 const hd=$('header',win);
 hd.ondblclick=e=>{if(!e.target.closest('button'))win.classList.toggle('max')};
 hd.oncontextmenu=e=>{e.preventDefault();showCtx(e,winMenu(W))};
 hd.onpointerdown=e=>{
  if(e.target.closest('button')||innerWidth<=700)return;
  if(win.classList.contains('max')){W.dragging=true;const r=e.clientX/innerWidth;win.classList.remove('max');win.style.left=(e.clientX-win.offsetWidth*r)+'px';win.style.top='0px'}
  W.anim?.cancel();W.dragging=true;const sx=e.clientX-win.offsetLeft,sy=e.clientY-win.offsetTop;hd.setPointerCapture(e.pointerId);let zone=null;
  hd.onpointermove=m=>{
   win.style.left=Math.max(-win.offsetWidth+80,Math.min(m.clientX-sx,innerWidth-80))+'px';win.style.top=Math.max(0,Math.min(m.clientY-sy,innerHeight-120))+'px';
   const ed=settings.snapDrag===false?'':m.clientX<10?'l':m.clientX>innerWidth-10?'r':'';zone=ed?(m.clientY<innerHeight*.22?'t'+ed:m.clientY>innerHeight*.72?'b'+ed:ed):m.clientY<40&&settings.snapDrag!==false?'t':null;
   if(zone){const b=snapRect(zone);Object.assign(snapEl.style,{display:'block',top:b.top+2+'px',height:b.height-4+'px',left:b.left+2+'px',width:b.width-4+'px'})}else snapEl.style.display='none';
  };
  hd.onpointerup=hd.onpointercancel=()=>{W.dragging=false;hd.onpointermove=null;snapEl.style.display='none';if(zone)snapWin(W,zone)};
 };
 // A window opened over another steps down and right of it, so both title bars show.
 const under=WM.top?.el;if(under&&!winHidden(WM.top)&&!under.classList.contains('max')){const l=under.offsetLeft+30,t=under.offsetTop+32;if(l+w<=WA.x+vw-4&&t+h<=vh){win.style.left=l+'px';win.style.top=t+'px'}}
 addResize(W);
 app.render(W,args);
 focus(W);renderDock();dockBounce(dockKeyOf(W));
 return W;
}
// The window menu: right-click a title bar, or an empty part of a window.
function winMenu(W){const win=W.el,l=[];for(let i=0;i<WM.ndesk;i++)if(i!==W.desk)l.push(['Move to desktop '+(i+1),()=>moveToDesk(W,i)]);if(WM.ndesk<4)l.push(['Move to a new desktop',()=>moveToDesk(W,WM.ndesk)]);
 const mx=win.classList.contains('max');
 return [['Minimize',()=>{win.classList.add('min');pickTop()}],[mx?'Restore size':'Maximize',()=>mx?win.classList.remove('max'):snapWin(W,'t')],['Snap left',()=>snapWin(W,'l')],['Snap right',()=>snapWin(W,'r')],null,...l,...(l.length?[null]:[]),['Help for '+W.app.name+' (F1)',()=>openApp('help',{topic:W.app.id})],null,['Close',()=>closeWin(W)]]}
// Resize from any edge or corner, like a desktop OS. Handles sit inside the window's edge.
function addResize(W){const win=W.el;
 for(const d of ['n','s','e','w','ne','nw','se','sw']){const h=el('div','rz rz-'+d);h.setAttribute('aria-hidden','true');win.append(h);
  h.onpointerdown=e=>{if(e.button||innerWidth<=700||win.classList.contains('max'))return;e.preventDefault();e.stopPropagation();focus(W);h.setPointerCapture(e.pointerId);
   const cs=getComputedStyle(win),mw=parseFloat(cs.minWidth)||300,mh=parseFloat(cs.minHeight)||200,WA=workArea();
   const x0=e.clientX,y0=e.clientY,l0=win.offsetLeft,t0=win.offsetTop,w0=win.offsetWidth,h0=win.offsetHeight;win.classList.add('rzing');
   h.onpointermove=m=>{const dx=m.clientX-x0,dy=m.clientY-y0;let l=l0,t=t0,w=w0,hh=h0;
    if(d.includes('e'))w=Math.max(mw,Math.min(w0+dx,innerWidth-l0));
    if(d.includes('s'))hh=Math.max(mh,Math.min(h0+dy,WA.h-t0));
    if(d.includes('w')){w=Math.max(mw,w0-dx);l=l0+w0-w;if(l<0){w+=l;l=0}}
    if(d.includes('n')){hh=Math.max(mh,h0-dy);t=t0+h0-hh;if(t<0){hh+=t;t=0}}
    Object.assign(win.style,{left:l+'px',top:t+'px',width:w+'px',height:hh+'px'})};
   h.onpointerup=h.onpointercancel=()=>{h.onpointermove=null;win.classList.remove('rzing');dispatchEvent(new Event('resize'))}}}}
function snapRect(z){const WA=workArea(),H=WA.h,X=WA.x,half=WA.w/2,hh=(H-4)/2;if(z==='t')return {top:4,left:X+4,width:WA.w-8,height:H-8};
 const r=z.endsWith('r'),q=z.length===2;return {top:q&&z[0]==='b'?4+hh:4,left:X+(r?half+2:4),width:half-6,height:q?hh-4:H-8}}
function snapWin(W,zone){glide(W,()=>snapTo(W,zone))}
function snapTo(W,zone){const win=W.el;win.classList.remove('min');if(zone==='t'){win.classList.add('max');focus(W);return}
 win.classList.remove('max');const b=snapRect(zone);Object.assign(win.style,{top:b.top+'px',height:b.height+'px',left:b.left+'px',width:b.width+'px'});focus(W)}
function cycleWin(dir){const ws=[...WM.wins.values()].filter(w=>w.desk===WM.desk).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);if(!ws.length)return;const w=ws.length===1?ws[0]:dir>0?ws[ws.length-1]:ws[1];
 w.el.classList.remove('min');focus(w)}
function focus(W){
 if(!winHidden(W))freshWin(W);
 if(WM.top===W&&W.el.classList.contains('top'))return;
 WM.wins.forEach(o=>o.el.classList.remove('top'));
 W.el.style.zIndex=++WM.z;W.el.classList.add('top');WM.top=W;
 $('#appname').textContent=winName(W);announce(winName(W)+' window');
}
WM.desk=0;WM.ndesk=1;
function drawDesks(){const d=$('#desks');d.innerHTML='';
 if(WM.ndesk>1)for(let i=0;i<WM.ndesk;i++){const b=el('button',i===WM.desk?'cur':'',String(i+1));b.title='Desktop '+(i+1)+' (right-click to remove)';b.setAttribute('aria-label','Desktop '+(i+1));b.onclick=()=>switchDesk(i);b.oncontextmenu=e=>{e.preventDefault();showCtx(e,[['Remove desktop '+(i+1),()=>removeDesk(i)]])};d.append(b)}
 if(WM.ndesk<4){const b=el('button',null,'+');b.title='New desktop (Ctrl+Alt+D)';b.setAttribute('aria-label','New desktop');b.onclick=addDesk;d.append(b)}}
function switchDesk(n){n=Math.max(0,Math.min(WM.ndesk-1,n));WM.dir=n<WM.desk?-1:1;WM.desk=n;WM.wins.forEach(w=>w.el.classList.toggle('off',w.desk!==n));pickTop();drawDesks();renderDock()}
function addDesk(){if(WM.ndesk>=4)return;WM.ndesk++;switchDesk(WM.ndesk-1);toast('Desktop '+WM.ndesk+'. Switch with Ctrl+Alt+[ and ].',APPS.set,'Desktops')}
function removeDesk(n){if(WM.ndesk<2)return;WM.wins.forEach(w=>{if(w.desk===n)w.desk=0;else if(w.desk>n)w.desk--});WM.ndesk--;switchDesk(WM.desk>n?WM.desk-1:Math.min(WM.desk,WM.ndesk-1))}
function moveToDesk(W,n){if(n>=WM.ndesk){if(WM.ndesk>=4)return;WM.ndesk++;n=WM.ndesk-1}W.desk=n;switchDesk(n);W.el.classList.remove('min');focus(W)}
function pickTop(){
 const vis=[...WM.wins.values()].filter(w=>!w.el.classList.contains('min')&&w.desk===WM.desk).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);
 WM.top=null;WM.wins.forEach(o=>o.el.classList.remove('top'));
 if(vis[0])focus(vis[0]);else $('#appname').textContent='Desktop';
}
function closeWin(W){W.onClose?.();WM.wins.delete(W.key);W.el.classList.add('closing');setTimeout(()=>W.el.remove(),140);pickTop();renderDock()}

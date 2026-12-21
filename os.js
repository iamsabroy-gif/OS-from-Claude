{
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
const tile=app=>`<span class="ico" style="background-color:${app.bg}">${SVG[app.icon]}</span>`;

const WALLS={
 Dusk:{sky1:'#f6c37a',sky2:'#e98a5c',sun:'#fff1cf',h1:'#c45a3c',h2:'#8f3f33',h3:'#4f2a2c',stars:0},
 Meadow:{sky1:'#bfe3f2',sky2:'#e6f1d8',sun:'#fffbe6',h1:'#8cbf6a',h2:'#4f8f4a',h3:'#2c5a34',stars:0},
 Tide:{sky1:'#9fd0d6',sky2:'#f2d7b6',sun:'#fff6e3',h1:'#3e8f9a',h2:'#24636e',h3:'#153c45',stars:0},
 Night:{sky1:'#0e1328',sky2:'#3a2b4d',sun:'#f3e9c6',h1:'#3b3156',h2:'#272140',h3:'#15122a',stars:1},
 Desert:{sky1:'#f9e3c0',sky2:'#f1b98a',sun:'#fff8ea',h1:'#d99a5b',h2:'#b4713e',h3:'#7a4524',stars:0},
 Aurora:{sky1:'#06202a',sky2:'#1e6b5c',sun:'#d8fff0',h1:'#1d4a4a',h2:'#123236',h3:'#081a1e',stars:1}
};
const ACCENTS=['#e0673a','#d6416b','#2f7ae5','#1f9d6e','#8a5cf6','#c88a12'];
const settings={wall:'Dusk',acc:'#e0673a',theme:'auto',tier:'default',hidden:[],widgets:true,dnd:false,lite:'auto',remember:true,dock:null,name:'',avatar:'',pin:'',autolock:0,lockStart:false,speak:false,city:'',units:'C',anim:false,brief:'ask',briefDay:'',remind:10,gcal:false,toured:false,taskDay:'',memory:true,quiet:'',mailNotify:true,wg:{},lang:'en',hc:false,textSize:100,motion:'auto',focusRing:false,sr:false,autos:true,ctxShare:true,conn:{},dockPos:'bottom',dockSize:'m',dockHide:false,typeSearch:true};
const LOCK={on:false,checked:false};
const lowPower=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4||(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<760);
const WALL_RE=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const wallData=()=>{const im=S.items.get('wallpaper');return im&&WALL_RE.test(im.data||'')?im.data:''};
let wallKey='';
function applyWall(){const im=S.items.get('wallpaper'),k=settings.wall+':'+(im?.updated||0);if(k===wallKey)return;wallKey=k;const d=settings.wall==='Custom'?wallData():'';$('#wall').classList.toggle('img',!!d);$('#wall').style.backgroundImage=d?`url("${d}")`:''}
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
 if(!LOCK.checked&&settings.pin&&settings.lockStart){LOCK.checked=true;lockNow()}
 tick();
 changed();
}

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
 {id:'sys-shortcuts',type:'file',name:'Shortcuts.txt',system:true,updated:0,content:`Keyboard shortcuts

Ctrl/Cmd + K             Launcher
Ctrl + Alt + Space       Open Claude
Ctrl + Alt + Left/Right  Snap the window to half the screen
Ctrl + Alt + Up          Maximize the window
Ctrl + Alt + Down        Restore, then minimize
Ctrl + Alt + N           Next window (add Shift for previous)
Ctrl + Alt + W           Close the window
Ctrl + Alt + M           Minimize the window
Ctrl + Alt + 1 to 9      Open the app at that place in the dock
Ctrl + Alt + V           Talk to Claude
Ctrl + Alt + L           Lock the screen
Ctrl + Alt + D           New desktop
Ctrl + Alt + [ or ]      Previous or next desktop (add Shift to take the window)
Esc                      Close the launcher or a menu
Enter                    Send to Claude (Shift+Enter for a new line)
Up / Down                Command history in Terminal
Ctrl/Cmd + Enter         Run code in Code
Ctrl/Cmd + Z             Undo in Paint, Sheets, Files, Docs and text boxes
Ctrl/Cmd + Shift + Z     Redo (Ctrl + Y also works)

On a Mac, Alt is the Option key.
Drag a title bar to an edge to snap. Double-click it to maximize.
Right-click the desktop or a dock icon for a menu.`}
];
const S={items:new Map(),db:null,col:null,mode:'local',timers:{},listeners:new Set()};
SYSFILES.forEach(f=>S.items.set(f.id,{...f}));
const LSK='claude-os-v1';
const all=t=>[...S.items.values()].filter(x=>x.type===t);
function lsLoad(){try{const d=JSON.parse(localStorage.getItem(LSK)||'null');if(d){(d.files||[]).forEach(f=>S.items.set(f.id,{type:'file',...f}));(d.items||[]).forEach(x=>S.items.set(x.id,x));Object.assign(settings,d.settings||{})}}catch(e){}}
let lsT;function lsSave(){if(S.mode!=='local')return;clearTimeout(lsT);lsT=setTimeout(lsWrite,400)}
function lsWrite(){clearTimeout(lsT);if(S.mode!=='local')return;try{localStorage.setItem(LSK,JSON.stringify({items:[...S.items.values()].filter(x=>!x.system),settings}))}catch(e){toast('This browser is out of space for Claude OS.',APPS.set)}}
addEventListener('pagehide',lsWrite);
const userFiles=()=>all('file').filter(f=>!f.system);
const visibleFiles=()=>all('file').filter(f=>!f.trashed&&!(f.system&&settings.hidden.includes(f.id))).sort((a,b)=>String(a.name).localeCompare(b.name));
const trashed=()=>all('file').filter(f=>f.trashed).sort((a,b)=>b.trashed-a.trashed);
const folders=()=>all('folder').sort((a,b)=>String(a.name).localeCompare(b.name));
const folderName=id=>id&&S.items.get(id)?.name||'';
const folderByName=n=>{n=String(n||'').trim().toLowerCase();return folders().find(f=>f.name.toLowerCase()===n)};
function ensureFolder(n){n=String(n||'').trim().replace(/[\/]/g,'-').slice(0,60);if(!n)return '';return (folderByName(n)||put({id:newId('d'),type:'folder',name:n})).id}
function uniqueName(n){n=String(n||'Untitled.txt').trim().slice(0,120)||'Untitled.txt';const m=n.match(/^(.*?)(\.[^.]*)?$/);let out=n,i=2;while(visibleFiles().some(f=>f.name.toLowerCase()===out.toLowerCase()))out=`${m[1]} ${i++}${m[2]||''}`;return out}
function findFile(name){const n=String(name||'').trim().toLowerCase();return visibleFiles().find(f=>f.name.toLowerCase()===n)||visibleFiles().find(f=>f.name.toLowerCase()===n+'.txt')}
const newId=p=>(p||'f')+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const DRIVE_CAP=100*1024*1024;
const enc=new TextEncoder();
const fmtBytes=b=>b<1024?b+' B':b<1048576?(b/1024).toFixed(b<10240?1:0)+' KB':b<1073741824?(b/1048576).toFixed(1)+' MB':(b/1073741824).toFixed(2)+' GB';
const KINDS=[['file','Files','#2f7ae5'],['note','Notes','#c88a12'],['task','Tasks','#d6416b'],['event','Events','#e0a020'],['chat','Claude chats','#e0673a'],['chatlog','Past chats','#b4713e'],['memory','Claude memory','#8a5cf6'],['doc','Docs','#2f7ae5'],['sheet','Sheets','#1f9d6e'],['rule','Automations','#e0a020'],['gamestats','Games','#3b3156'],['ver','Version history','#6b675f'],['photo','Photos','#e04a3a'],['wallpaper','Wallpaper','#1f9d6e'],['settings','Settings','#8a5cf6'],['system','System','#8d877d']];
let usage=null;
function driveUsage(){if(usage)return usage;const by={},n={};KINDS.forEach(([k])=>{by[k]=0;n[k]=0});n.settings=1;
 for(const x of S.items.values()){const b=x.type==='wallpaper'||x.type==='photo'?(x.data||'').length+300:enc.encode(JSON.stringify(x)).length;const k=x.system?'system':x.type==='folder'?'file':(by[x.type]!=null&&x.type!=='settings'?x.type:'file');by[k]+=b;n[k]++}
 by.settings=enc.encode(JSON.stringify(settings)).length;
 const used=Object.values(by).reduce((a,b)=>a+b,0);return usage={by,n,used,cap:DRIVE_CAP,free:DRIVE_CAP-used}}
const diskBar=u=>KINDS.map(([k,,c])=>u.by[k]?`<i style="width:${(u.by[k]/u.cap*100).toFixed(4)}%;background:${c}"></i>`:'').join('');
let rq;function changed(){usage=null;cancelAnimationFrame(rq);rq=requestAnimationFrame(()=>S.listeners.forEach(fn=>{try{fn()}catch(e){console.error(e)}}))}
const on=(W,fn)=>{S.listeners.add(fn);const prev=W.onClose;W.onClose=()=>{S.listeners.delete(fn);prev?.()}};
function persist(x){
 if(S.mode==='db'){if(x.system)return;clearTimeout(S.timers[x.id]);SYNC.pend.set(x.id,'set');S.timers[x.id]=setTimeout(()=>dbWrite(x.id),500);syncUI()}else lsSave();
}
function put(x){try{verHook(x)}catch(e){}x.updated=Date.now();S.items.set(x.id,x);persist(x);changed();return x}
async function remove(id,hard){
 const x=S.items.get(id);if(!x)return;
 if(x.type==='file'&&!x.system&&!x.trashed&&!hard){put({...x,trashed:Date.now()});return}
 if(x.type==='folder')all('file').filter(f=>f.folder===id).forEach(f=>put({...f,folder:'',trashed:f.trashed||Date.now()}));
 if(x.system){settings.hidden.push(id);saveSettings()}
 else{S.items.delete(id);if(S.mode==='db'){clearTimeout(S.timers[id]);delete S.timers[id];SYNC.pend.set(id,'del');dbWrite(id)}else lsSave()}
 changed();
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
  if(!db||!uid)return;
  S.db=db;S.col=db.collection('data/users/'+uid);
  $('#store').textContent='Syncing…';
  const t=setTimeout(()=>{if(!S.synced)$('#store').textContent=navigator.onLine?'Sync is slow…':'Offline · saved'},10000);
  S.col.onSnapshot(snap=>{
   if(!snap.metadata.fromCache)clearTimeout(t);if(S.mode!=='db')S.mode='db';
   for(const ch of snap.docChanges()){
    const d=ch.doc.data()||{},id=ch.doc.id;
    if(id==='settings'){if(ch.type!=='removed'){const s={...d};delete s.type;Object.assign(settings,s);applySettings()}continue}
    if(ch.type==='removed'){S.items.delete(id);continue}
    const local=S.items.get(id);const busy=S.timers[id]||SYNC.pend.has(id);
    if(local&&busy&&(local.updated||0)>=(d.updated||0))continue;
    if(local&&busy&&ch.type==='modified'&&conflictCopy(local,d)){SYNC.conflicts++;toast((local.name||'A note')+' changed on two devices. Kept both copies.',APPS.files,'Sync')}
    if(local&&busy){clearTimeout(S.timers[id]);delete S.timers[id];SYNC.pend.delete(id)}
    S.items.set(id,{type:'file',...d,id});
   }
   loadChat();
   if(!snap.metadata.fromCache&&!S.synced){S.synced=true;
    for(const x of S.items.values())if(!x.system&&!snap.docs.some(d=>d.id===x.id))persist(x);
    try{localStorage.removeItem(LSK)}catch(e){}deviceSeen();syncFlush()}
   syncUI();changed();
  },()=>{clearTimeout(t);S.mode='local';$('#store').textContent='Saved in this browser'});
 }catch(e){}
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
 const kid=id;if(String(id).startsWith('mini:')){args={...args,appId:id.slice(5)};id='mini'}
 const app=APPS[id];if(!app)return null;
 const key=app.multi?id+':'+(args.fileId||args.appId||'new'+(++WM.n)):id;
 if(WM.wins.has(key)){const w=WM.wins.get(key);if(w.desk!==WM.desk)switchDesk(w.desk);w.el.classList.remove('min');focus(w);w.onArgs?.(args);return w}
 const win=el('section','win');win.setAttribute('aria-label',app.name);
 win.innerHTML=`<header><div class="lights"><button class="c" aria-label="Close"></button><button class="m" aria-label="Minimize"></button><button class="x" aria-label="Maximize"></button></div><h2></h2></header><div class="body"></div>`;
 const WA=workArea(),vw=WA.w,vh=WA.h-8,cnt=WM.wins.size%6;
 const w=Math.min(app.w||640,vw-24),h=Math.min(app.h||460,vh-10);
 win.style.width=w+'px';win.style.height=h+'px';
 win.style.left=WA.x+Math.max(8,Math.min((vw-w)/2+cnt*30-60,vw-w-8))+'px';
 win.style.top=Math.max(8,Math.min((vh-h)/2+cnt*26-40,vh-h))+'px';
 const W={key,app,kid,desk:WM.desk,el:win,body:$('.body',win),title:t=>{$('h2',win).textContent=t}};
 W.title(app.name);
 WM.wins.set(key,W);$('#wins').append(win);
 win.addEventListener('pointerdown',()=>focus(W),true);
 $('.c',win).onclick=e=>{e.stopPropagation();closeWin(W)};
 $('.m',win).onclick=e=>{e.stopPropagation();win.classList.add('min');pickTop()};
 $('.x',win).onclick=e=>{e.stopPropagation();win.classList.toggle('max')};
 const hd=$('header',win);
 hd.ondblclick=e=>{if(!e.target.closest('button'))win.classList.toggle('max')};
 hd.oncontextmenu=e=>{e.preventDefault();const l=[];for(let i=0;i<WM.ndesk;i++)if(i!==W.desk)l.push(['Move to desktop '+(i+1),()=>moveToDesk(W,i)]);if(WM.ndesk<4)l.push(['Move to a new desktop',()=>moveToDesk(W,WM.ndesk)]);
  showCtx(e,[...l,null,['Help for '+W.app.name+' (F1)',()=>openApp('help',{topic:W.app.id})],null,['Snap left',()=>snapWin(W,'l')],['Snap right',()=>snapWin(W,'r')],['Maximize',()=>snapWin(W,'t')],null,['Close',()=>closeWin(W)]])};
 hd.onpointerdown=e=>{
  if(e.target.closest('button')||innerWidth<=700)return;
  if(win.classList.contains('max')){const r=e.clientX/innerWidth;win.classList.remove('max');win.style.left=(e.clientX-win.offsetWidth*r)+'px';win.style.top='0px'}
  const sx=e.clientX-win.offsetLeft,sy=e.clientY-win.offsetTop;hd.setPointerCapture(e.pointerId);let zone=null;
  hd.onpointermove=m=>{
   win.style.left=Math.max(-win.offsetWidth+80,Math.min(m.clientX-sx,innerWidth-80))+'px';win.style.top=Math.max(0,Math.min(m.clientY-sy,innerHeight-120))+'px';
   const ed=m.clientX<10?'l':m.clientX>innerWidth-10?'r':'';zone=ed?(m.clientY<innerHeight*.22?'t'+ed:m.clientY>innerHeight*.72?'b'+ed:ed):m.clientY<40?'t':null;
   if(zone){const b=snapRect(zone);Object.assign(snapEl.style,{display:'block',top:b.top+2+'px',height:b.height-4+'px',left:b.left+2+'px',width:b.width-4+'px'})}else snapEl.style.display='none';
  };
  hd.onpointerup=()=>{hd.onpointermove=null;snapEl.style.display='none';if(zone)snapWin(W,zone)};
 };
 app.render(W,args);
 focus(W);renderDock();
 return W;
}
function snapRect(z){const WA=workArea(),H=WA.h,X=WA.x,half=WA.w/2,hh=(H-4)/2;if(z==='t')return {top:4,left:X+4,width:WA.w-8,height:H-8};
 const r=z.endsWith('r'),q=z.length===2;return {top:q&&z[0]==='b'?4+hh:4,left:X+(r?half+2:4),width:half-6,height:q?hh-4:H-8}}
function snapWin(W,zone){const win=W.el;win.classList.remove('min');if(zone==='t'){win.classList.add('max');focus(W);return}
 win.classList.remove('max');const b=snapRect(zone);Object.assign(win.style,{top:b.top+'px',height:b.height+'px',left:b.left+'px',width:b.width+'px'});focus(W)}
function cycleWin(dir){const ws=[...WM.wins.values()].filter(w=>w.desk===WM.desk).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);if(!ws.length)return;const w=ws.length===1?ws[0]:dir>0?ws[ws.length-1]:ws[1];
 w.el.classList.remove('min');focus(w)}
function focus(W){
 if(WM.top===W&&W.el.classList.contains('top'))return;
 WM.wins.forEach(o=>o.el.classList.remove('top'));
 W.el.style.zIndex=++WM.z;W.el.classList.add('top');WM.top=W;
 $('#appname').textContent=W.app.name;announce(W.app.name+' window');
}
WM.desk=0;WM.ndesk=1;
function drawDesks(){const d=$('#desks');d.innerHTML='';
 if(WM.ndesk>1)for(let i=0;i<WM.ndesk;i++){const b=el('button',i===WM.desk?'cur':'',String(i+1));b.title='Desktop '+(i+1)+' (right-click to remove)';b.setAttribute('aria-label','Desktop '+(i+1));b.onclick=()=>switchDesk(i);b.oncontextmenu=e=>{e.preventDefault();showCtx(e,[['Remove desktop '+(i+1),()=>removeDesk(i)]])};d.append(b)}
 if(WM.ndesk<4){const b=el('button',null,'+');b.title='New desktop (Ctrl+Alt+D)';b.setAttribute('aria-label','New desktop');b.onclick=addDesk;d.append(b)}}
function switchDesk(n){n=Math.max(0,Math.min(WM.ndesk-1,n));WM.desk=n;WM.wins.forEach(w=>w.el.classList.toggle('off',w.desk!==n));pickTop();drawDesks();renderDock()}
function addDesk(){if(WM.ndesk>=4)return;WM.ndesk++;switchDesk(WM.ndesk-1);toast('Desktop '+WM.ndesk+'. Switch with Ctrl+Alt+[ and ].',APPS.set,'Desktops')}
function removeDesk(n){if(WM.ndesk<2)return;WM.wins.forEach(w=>{if(w.desk===n)w.desk=0;else if(w.desk>n)w.desk--});WM.ndesk--;switchDesk(WM.desk>n?WM.desk-1:Math.min(WM.desk,WM.ndesk-1))}
function moveToDesk(W,n){if(n>=WM.ndesk){if(WM.ndesk>=4)return;WM.ndesk++;n=WM.ndesk-1}W.desk=n;switchDesk(n);W.el.classList.remove('min');focus(W)}
function pickTop(){
 const vis=[...WM.wins.values()].filter(w=>!w.el.classList.contains('min')&&w.desk===WM.desk).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);
 WM.top=null;WM.wins.forEach(o=>o.el.classList.remove('top'));
 if(vis[0])focus(vis[0]);else $('#appname').textContent='Desktop';
}
function closeWin(W){W.onClose?.();WM.wins.delete(W.key);W.el.classList.add('closing');setTimeout(()=>W.el.remove(),140);pickTop();renderDock()}

const APPS={};
const ask=window.claude?.use?.('sample')??Promise.resolve(null);
let sampleFn=null;ask.then(s=>{sampleFn=s}).catch(()=>{});
const stats={calls:0,tools:0};
async function getSample(){if(!navigator.onLine)throw {code:'offline'};const s=sampleFn||await ask;if(!s)throw {code:'not_granted'};stats.calls++;return s}
const errText=e=>e?.code==='offline'?'You are offline. Claude needs the internet; everything else keeps working.':e?.code==='rate_limited'?'Claude is busy right now. Try again in a minute.':e?.code==='not_granted'?'Claude needs permission to run here. Try again and allow it when asked.':(e?.message||'Something went wrong.');
async function askJSON(prompt){const s=await getSample();if(typeof s.json==='function')return s.json(prompt,{modelTier:settings.tier});const r=await s(prompt+'\nAnswer with JSON only.',{modelTier:settings.tier});return JSON.parse(r.text.replace(/^[^\[{]*/,'').replace(/[^\]}]*$/,''))}

function claudeTools(log,plan){
 const T=(name,description,props,req,fn)=>({name,description,inputSchema:{type:'object',properties:props,required:req},execute:async i=>{stats.tools++;const r=await fn(i||{});if(r.note!==false)log?.(r.note||name);delete r.note;return r}});
 const appIds=Object.keys(APPS).filter(k=>k!=='editor'&&k!=='mini');
 const findTask=t=>{const q=String(t||'').toLowerCase();const ts=all('task');return ts.find(x=>x.title.toLowerCase()===q)||ts.find(x=>x.title.toLowerCase().includes(q))};
 return [
  T('list_files','List the user\'s files and folders.',{},[],()=>({files:visibleFiles().map(f=>({name:f.name,folder:folderName(f.folder)||null,chars:f.content.length})),folders:folders().map(f=>f.name),inTrash:trashed().map(f=>f.name),note:'Looked at your files'})),
  T('create_folder','Create a folder in Files.',{name:{type:'string'}},['name'],({name})=>{ensureFolder(name);return {ok:true,note:'Made folder '+name}}),
  T('move_file','Move a file into a folder (empty folder name for the top level).',{name:{type:'string'},folder:{type:'string'}},['name','folder'],({name,folder})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);put({...f,folder:ensureFolder(folder)});return {ok:true,note:`Moved ${f.name}${folder?' to '+folder:''}`}}),
  T('restore_file','Bring a file back from the Trash.',{name:{type:'string'}},['name'],({name})=>{const f=trashed().find(x=>x.name.toLowerCase()===String(name).toLowerCase());if(!f)throw new Error('Nothing called '+name+' in the Trash');restore(f.id);return {ok:true,note:'Restored '+f.name}}),
  T('write_note','Create a Markdown note in the Notes app.',{title:{type:'string'},body:{type:'string',description:'Markdown'}},['title','body'],({title,body})=>{const n=put({id:newId('n'),type:'note',body:'# '+String(title).slice(0,120)+'\n\n'+String(body||'')});openApp('notes',{noteId:n.id});return {ok:true,note:'Wrote note '+title}}),
  T('list_notes','List the user\'s notes with a short preview.',{},[],()=>({notes:all('note').map(n=>({title:noteTitle(n),preview:String(n.body||'').slice(0,300)})),note:'Looked at your notes'})),
  T('read_file','Read a file by name.',{name:{type:'string'}},['name'],({name})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);return {name:f.name,content:f.content.slice(0,20000),note:'Read '+f.name}}),
  T('write_file','Create or overwrite a text file. Use a short name ending in .txt or .md.',{name:{type:'string'},content:{type:'string'},folder:{type:'string',description:'Optional folder name, created if missing'},open:{type:'boolean',description:'Open it in the Text Editor afterwards (default true)'}},['name','content'],({name,content,folder,open})=>{const f=writeFile(name,content,null,folder?ensureFolder(folder):'');if(open!==false)openApp('editor',{fileId:f.id});return {ok:true,name:f.name,note:'Saved '+f.name}}),
  T('append_to_file','Append text to the end of an existing file.',{name:{type:'string'},text:{type:'string'}},['name','text'],({name,text})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);writeFile(f.name,f.content+(f.content.endsWith('\n')||!f.content?'':'\n')+text,f.id);return {ok:true,note:'Added to '+f.name}}),
  T('delete_file','Move a file to the Trash by name. Only when the user clearly asked.',{name:{type:'string'}},['name'],({name})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);remove(f.id);return {ok:true,note:'Moved '+f.name+' to the Trash'}}),
  T('list_tasks','List the user\'s tasks.',{},[],()=>({tasks:all('task').map(t=>({title:t.title,done:!!t.done,due:t.due||null,parent:t.parent?S.items.get(t.parent)?.title:null})),note:'Looked at your tasks'})),
  T('add_tasks','Add one or more tasks to the Tasks app.',{tasks:{type:'array',items:{type:'object',properties:{title:{type:'string'},due:{type:'string',description:'YYYY-MM-DD, optional'}},required:['title']}}},['tasks'],({tasks})=>{tasks=(tasks||[]).slice(0,30);tasks.forEach((t,i)=>put({id:newId('t'),type:'task',title:String(t.title).slice(0,200),due:/^\d{4}-\d\d-\d\d$/.test(t.due||'')?t.due:'',done:false,created:Date.now()+i}));return {ok:true,note:`Added ${tasks.length} task${tasks.length===1?'':'s'}`}}),
  T('complete_task','Mark a task done, found by its title.',{title:{type:'string'}},['title'],({title})=>{const t=findTask(title);if(!t)throw new Error('No task like '+title);put({...t,done:true});return {ok:true,note:'Ticked off '+t.title}}),
  T('delete_task','Delete a task, found by its title. Only when asked.',{title:{type:'string'}},['title'],({title})=>{const t=findTask(title);if(!t)throw new Error('No task like '+title);remove(t.id);return {ok:true,note:'Removed '+t.title}}),
  T('list_events','List calendar events between two dates.',{from:{type:'string',description:'YYYY-MM-DD'},to:{type:'string',description:'YYYY-MM-DD'}},[],({from,to})=>({events:all('event').filter(e=>(!from||e.date>=from)&&(!to||e.date<=to)).sort(evSort).map(e=>({date:e.date,time:e.time||'',title:e.title})),note:'Checked your calendar'})),
  T('add_event','Add an event to the calendar.',{date:{type:'string',description:'YYYY-MM-DD'},time:{type:'string',description:'HH:MM 24h, optional'},title:{type:'string'}},['date','title'],({date,time,title})=>{if(!/^\d{4}-\d\d-\d\d$/.test(date))throw new Error('date must be YYYY-MM-DD');put({id:newId('e'),type:'event',date,time:/^\d\d:\d\d$/.test(time||'')?time:'',title:String(title).slice(0,200)});return {ok:true,note:'Added '+title+' on '+date}}),
  T('delete_event','Delete a calendar event by title and date. Only when asked.',{title:{type:'string'},date:{type:'string'}},['title'],({title,date})=>{const e=all('event').find(e=>e.title.toLowerCase().includes(String(title).toLowerCase())&&(!date||e.date===date));if(!e)throw new Error('No such event');remove(e.id);return {ok:true,note:'Removed '+e.title}}),
  T('set_timer','Start a countdown timer that rings and notifies when done.',{minutes:{type:'number'},label:{type:'string'}},['minutes'],({minutes,label})=>{const t=startTimer(minutes*60,label||'Timer');return {ok:true,ends:new Date(t.end).toLocaleTimeString(),note:`Timer for ${minutes} min`}}),
  T('play_sounds','Play an ambient sound mix, or stop it.',{mix:{type:'string',enum:['rain','waves','focus','night','stop']}},['mix'],({mix})=>{mix==='stop'?stopSounds():playMix(mix);return {ok:true,note:mix==='stop'?'Stopped sounds':'Playing '+mix}}),
  T('run_javascript','Run JavaScript in a sandbox and get what it console.logs. Use for data crunching or anything a program does better. No network or page access.',{code:{type:'string'}},['code'],async({code})=>{const r=await runJS(code,4000);return {output:r.out.slice(0,4000),error:r.err||null,note:'Ran some code'}}),
  T('open_app','Open an app window.',{app:{type:'string',enum:appIds}},['app'],({app})=>{openApp(app);return {ok:true,note:'Opened '+APPS[app].name}}),
  T('open_file','Open a file in the Text Editor.',{name:{type:'string'}},['name'],({name})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);openApp('editor',{fileId:f.id});return {ok:true,note:'Opened '+f.name}}),
  T('close_all_windows','Close every open window except Claude.',{},[],()=>{[...WM.wins.values()].filter(w=>w.app.id!=='claude').forEach(closeWin);return {ok:true,note:'Closed windows'}}),
  T('change_appearance','Change the wallpaper, accent colour or light/dark theme.',{wallpaper:{type:'string',enum:Object.keys(WALLS)},accent:{type:'string',description:'Hex colour like #2f7ae5'},theme:{type:'string',enum:['auto','light','dark']},animated:{type:'boolean',description:'Animated wallpaper on or off'}},[],({wallpaper,accent,theme,animated})=>{if(typeof animated==='boolean')settings.anim=animated;if(wallpaper&&WALLS[wallpaper])settings.wall=wallpaper;if(accent&&/^#[0-9a-f]{6}$/i.test(accent))settings.acc=accent;if(theme)settings.theme=theme;saveSettings();return {ok:true,note:'Changed the look'}}),
  T('storage_info','How much of the Claude Drive is used, by kind.',{},[],()=>{const u=driveUsage();return {capacity:fmtBytes(u.cap),used:fmtBytes(u.used),free:fmtBytes(u.free),byKind:Object.fromEntries(KINDS.map(([k,l])=>[l,fmtBytes(u.by[k])])),note:'Checked storage'}}),
  T('update_plan','Show or update your step-by-step plan for a multi-step goal. Send the whole list each time, marking finished steps done.',{steps:{type:'array',items:{type:'object',properties:{text:{type:'string'},done:{type:'boolean'}},required:['text']}}},['steps'],({steps})=>{plan?.((steps||[]).slice(0,12).map(x=>({text:String(x.text).slice(0,160),done:!!x.done})));return {ok:true,note:false}}),
  T('build_app','Build a new mini-app for the user with the App Store and open it. Use when they ask for a small tool, game or tracker that the OS does not have.',{description:{type:'string',description:'What the app should do and look like'}},['description'],async({description})=>{const a=await buildApp(description);openApp('mini:'+a.id);return {ok:true,name:a.name,note:'Built '+a.name}}),
  T('list_apps','List the mini-apps the user has installed from the App Store.',{},[],()=>({apps:all('miniapp').map(a=>({name:a.name,about:a.desc})),note:'Looked at your apps'})),
  T('open_mini_app','Open an installed mini-app by name.',{name:{type:'string'}},['name'],({name})=>{const a=all('miniapp').find(x=>x.name.toLowerCase()===String(name).toLowerCase())||all('miniapp').find(x=>x.name.toLowerCase().includes(String(name).toLowerCase()));if(!a)throw new Error('No app called '+name);openApp('mini:'+a.id);return {ok:true,note:'Opened '+a.name}}),
  T('web_search','Search the web. Returns titles, links and snippets.',{query:{type:'string'}},['query'],async({query})=>({results:await webSearch(query),note:'Searched the web for '+query})),
  T('read_webpage','Read a web page as text. Use after web_search to get details.',{url:{type:'string'}},['url'],async({url})=>{const p=await readPage(url);return {title:p.title,url:p.url,text:p.md.slice(0,12000),note:'Read '+p.title}}),
  T('open_in_browser','Open a web page or a web search in the Browser app for the user.',{url_or_query:{type:'string'}},['url_or_query'],({url_or_query})=>{const v=String(url_or_query);openApp('browser',isUrl(v)?{url:v}:{q:v});return {ok:true,note:'Opened the Browser'}}),
  T('get_weather','Get current weather and a 3-day forecast for a city (defaults to the user\'s saved city).',{city:{type:'string'}},[],async({city})=>{const w=await getWeather(city||settings.city);return {place:w.place,now:w.now,days:w.days.map(d=>({date:d.date,minC:d.minC,maxC:d.maxC,desc:d.desc})),note:'Checked the weather in '+w.place}}),
  T('list_photos','List the user\'s photos with captions and tags.',{},[],()=>({photos:all('photo').map(p=>({name:p.name,caption:p.caption||'',tags:p.tags||[]})),note:'Looked at your photos'})),
  T('lock_screen','Lock the screen.',{},[],()=>{setTimeout(lockNow,600);return {ok:true,note:'Locked the screen'}}),
  T('notify','Show a notification on the desktop.',{text:{type:'string'}},['text'],({text})=>{toast(String(text).slice(0,200));return {ok:true,note:'Sent a notification'}}),
  T('search_email','Search the user\'s Gmail. Use Gmail search syntax, like "in:inbox is:unread" or "from:anna newer_than:7d".',{query:{type:'string'}},['query'],async({query})=>{const r=await mailList(query,15);return {threads:r.map(t=>({id:t.id,from:t.from,subject:t.subject,snippet:t.snippet,date:t.date,unread:t.unread})),note:'Searched your email'}}),
  T('read_email','Read a whole Gmail thread by its id from search_email.',{id:{type:'string'}},['id'],async({id})=>{const t=await mailThread(id);return {subject:t.subject,messages:t.msgs.map(m=>({id:m.id,from:m.from+' <'+m.addr+'>',date:m.date,body:m.body.slice(0,6000)})),note:'Read "'+t.subject+'"'}}),
  T('draft_email','Save an email to the user\'s Gmail drafts and open it in Mail. Never sends: the user reviews and sends it. Copy addresses only from read_email results or from the user.',{to:{type:'string',description:'Comma-separated addresses'},subject:{type:'string'},body:{type:'string',description:'Plain text'},reply_to_message_id:{type:'string',description:'Optional message id from read_email'}},['to','subject','body'],async({to,subject,body,reply_to_message_id})=>{const o=mailOut({to,subject,body,replyTo:reply_to_message_id});await mc('Gmail','create_draft',o);openApp('mail',{compose:{to,subject,body,replyTo:reply_to_message_id||''}});return {ok:true,note:'Drafted an email to '+to}}),
  T('list_google_events','List events from the user\'s Google Calendar between two dates.',{from:{type:'string',description:'YYYY-MM-DD'},to:{type:'string',description:'YYYY-MM-DD, exclusive'}},['from','to'],async({from,to})=>({events:await gcalLoad(from,to),note:'Checked your Google Calendar'})),
  T('add_google_event','Add an event to the user\'s Google Calendar. Only when they asked for Google Calendar.',{date:{type:'string',description:'YYYY-MM-DD'},time:{type:'string',description:'HH:MM 24h, optional (all day if empty)'},title:{type:'string'}},['date','title'],async({date,time,title})=>{if(!/^\d{4}-\d\d-\d\d$/.test(date))throw new Error('date must be YYYY-MM-DD');await gcalAdd({date,time,title:String(title).slice(0,200)});changed();return {ok:true,note:'Added '+title+' to Google Calendar'}}),
  T('morning_briefing','Gather today\'s tasks, events, unread email and weather for a briefing.',{},[],async()=>({facts:await briefFacts(),note:'Gathered your day'})),
  ...(DESK.ok&&DESK.perm['full-access']==='granted'?[
  T('list_computer_folder','List a folder on the user\'s own computer (the installed desktop app). Paths start with ~ for home.',{path:{type:'string'}},['path'],async({path})=>({entries:(await DESK.api.fs.readdir(path||'~')).filter(e=>!e.name.startsWith('.')).slice(0,300).map(e=>e.name+(e.isDirectory?'/':'')),note:'Looked in '+(path||'~')})),
  T('read_computer_file','Read a text file on the user\'s computer (under 1 MB).',{path:{type:'string'}},['path'],async({path})=>{const st=await DESK.api.fs.stat(path);if(st.size>1048576)throw new Error('File is over 1 MB');return {text:(await DESK.api.fs.readFile(path,'utf8')).slice(0,20000),note:'Read '+path}})]:[]),
  ...(settings.memory!==false?[
  T('remember','Remember a lasting fact or preference about the user for future sessions. One short sentence.',{fact:{type:'string'}},['fact'],({fact})=>{const m=remember(fact);return {ok:!!m,note:'Remembered: '+String(fact).slice(0,60)}}),
  T('forget','Forget remembered facts that match some words.',{about:{type:'string'}},['about'],({about})=>{const q=String(about).toLowerCase();const hit=memories().filter(m=>m.text.toLowerCase().includes(q));hit.forEach(m=>remove(m.id));return {forgot:hit.map(m=>m.text),note:hit.length?'Forgot '+hit.length+' thing'+(hit.length>1?'s':''):'Nothing to forget'}}),
  T('recall_past_chats','Search the user\'s past conversations with you. Returns matching excerpts.',{query:{type:'string'}},['query'],({query})=>{const w=String(query).toLowerCase().split(/\s+/).filter(x=>x.length>2);const r=[];chatlogs().forEach(c=>{(c.msgs||[]).forEach(m=>{const t=m.content.toLowerCase();if(w.some(x=>t.includes(x)))r.push({chat:c.title,date:new Date(c.at).toLocaleDateString(),role:m.role,text:m.content.slice(0,400)})})});return {matches:r.slice(0,12),note:'Looked through past chats'}})]:[]),
  T('run_python','Run Python 3 (Pyodide, with numpy/pandas available on import) and get what it prints. Use for data work or when the user asks for Python. No network or files.',{code:{type:'string'}},['code'],async({code})=>{const r=await runPy(code);return {output:String(r.out||'').slice(0,4000),error:r.err||null,note:'Ran Python'}}),
  ...tools27(T),...tools28(T),
  T('calculate','Evaluate an arithmetic expression exactly.',{expression:{type:'string'}},['expression'],({expression})=>({result:calc(expression),note:'Calculated '+expression}))
 ];
}
const SYS=()=>{const d=new Date();return `You are Claude, the assistant built into Claude OS, a desktop operating system that runs in the user's browser. Act on the OS with your tools: files, tasks, calendar events, timers, ambient sounds, running JavaScript, opening apps (${Object.keys(APPS).filter(k=>k!=='editor'&&k!=='mini').join(', ')}), building new mini-apps with the App Store (build_app), appearance and notifications. Deleting a file moves it to the Trash. You can search and read the web (web_search, read_webpage) and check the weather; use them when the user asks about anything current. When the user asks you to make, save, plan, schedule, remind or organise something, do it with the tools instead of only describing it. Keep replies short and friendly, plain text, no markdown headings or tables; simple dashes for lists are fine. Today is ${d.toDateString()} (${ymd(d)}), local time ${pad(d.getHours())}:${pad(d.getMinutes())}. Open windows: ${[...WM.wins.values()].map(w=>w.app.name).join(', ')||'none'}. Files: ${visibleFiles().slice(0,60).map(f=>f.name+(f.folder?' (in '+folderName(f.folder)+')':'')).join(', ')||'none'}. Notes: ${all('note').length}. Open tasks: ${all('task').filter(t=>!t.done&&!t.parent).slice(0,15).map(t=>t.title+(t.due?' (due '+t.due+')':'')).join('; ')||'none'}. Today's events: ${all('event').filter(e=>e.date===ymd(d)).sort(evSort).map(e=>(e.time||'all day')+' '+e.title).join('; ')||'none'}. Folders: ${folders().map(f=>f.name).join(', ')||'none'}. Installed mini-apps: ${all('miniapp').map(a=>a.name).join(', ')||'none'}. Desktop ${WM.desk+1} of ${WM.ndesk}.${settings.name?' The user\'s name is '+settings.name+'.':''}${memorySys()}${sys27()}${WM.top?.ctx&&settings.ctxShare!==false?'\n\nOn screen now, in '+WM.top.app.name+':\n'+WM.top.ctx().slice(0,3000):''}`};
async function askClaude(messages,{onText,log,signal,plan}={}){
 const s=await getSample();
 const msgs=messages.map((m,i)=>i===0?{role:'user',content:SYS()+'\n\n---\n\n'+m.content}:m);
 const r=await s(msgs,{tools:claudeTools(log,plan),onText,signal,modelTier:settings.tier,cache:false});
 return r.text||'';
}

const chat={msgs:[],busy:false,loaded:false,mode:'chat'};
let dict=null,tts=null;
window.claude?.use?.('dictation').then(d=>{dict=d;$$('.mic').forEach(b=>b.hidden=!d)}).catch(()=>{});
window.claude?.use?.('tts').then(t=>{tts=t;$$('.spk').forEach(b=>b.hidden=!t)}).catch(()=>{});
const voice={target:null,state:'idle',base:'',hooked:false};
function startVoice(target){
 if(!dict){toast('Talking to Claude works in Chrome and in the Claude desktop app.');return}
 if(voice.state==='listening'){dict.stop().catch(()=>{});return}
 voice.target=target;voice.base=target.ta.value.trim()?target.ta.value.trim()+' ':'';
 if(!voice.hooked){voice.hooked=true;
  dict.onPartial(({text})=>{const t=voice.target;if(t)t.ta.value=voice.base+text});
  dict.onFinal(({text})=>{const t=voice.target;if(t){voice.base+=text+' ';t.ta.value=voice.base}});
  dict.onState(({state,reason})=>{const was=voice.state;voice.state=state;$$('.mic').forEach(b=>b.classList.toggle('on',state==='listening'));
   const t=voice.target;if(was==='listening'&&state==='idle'&&t&&reason!=='hidden'&&t.ta.value.trim())t.send(t.ta.value)})}
 if(tts)tts.stop?.();
 dict.start().catch(e=>{if(e?.code==='not_granted')toast('Microphone access was turned down, so voice input is off.')});
}
function speak(text){if(!settings.speak||!tts||!text)return;tts.speak(String(text).slice(0,2000)).catch(()=>{})}
function saveChat(){if(settings.remember===false)return;put({id:'chat',type:'chat',msgs:chat.msgs.filter(m=>m.content!=='Thinking…').slice(-60).map(m=>m.t?{t:String(m.t).slice(0,200)}:m.plan?{plan:m.plan}:{role:m.role,content:String(m.content||'').slice(0,8000),...(m.agent?{agent:1,prompt:String(m.prompt||'').slice(0,1500)}:{})})})}
function loadChat(){if(chat.loaded||chat.busy||chat.msgs.length)return;const c=S.items.get('chat');if(!c||!Array.isArray(c.msgs))return;chat.loaded=true;chat.msgs=c.msgs.filter(m=>m&&(m.t||Array.isArray(m.plan)||m.role==='user'||m.role==='assistant'));WM.wins.get('claude')?.redraw?.()}
APPS.claude={id:'claude',name:'Claude',icon:'claude',bg:'var(--acc)',w:460,h:600,render(W,args){
 W.body.innerHTML=`<div class="chat"></div><form class="composer"><button type="button" class="btn mic" aria-label="Talk to Claude" title="Talk (Ctrl+Alt+V)" ${dict?'':'hidden'}>${SVG.mic}</button><textarea rows="1" placeholder="Ask Claude, or tell it what to do" aria-label="Message"></textarea><button class="btn pri snd" aria-label="Send">Send</button></form><div class="tb" style="border:0;border-top:1px solid var(--line);padding:4px 10px;justify-content:space-between"><div class="seg mode"><button type="button" data-m="chat">Chat</button><button type="button" data-m="agent" title="Give Claude a goal and it works through the steps on its own">Agent</button></div><span style="display:flex;gap:2px"><button class="ib spk" type="button" ${tts?'':'hidden'}></button><button class="ib hi" type="button">History</button><button class="ib nc" type="button">New chat</button></span></div>`;
 const list=$('.chat',W.body),ta=$('textarea',W.body),form=$('form',W.body),btn=$('.snd',form);
 const modeUI=()=>{$$('.mode button',W.body).forEach(b=>b.classList.toggle('on',b.dataset.m===chat.mode));ta.placeholder=chat.mode==='agent'?'Give Claude a goal, like "plan a trip to Goa and put it on my calendar"':'Ask Claude, or tell it what to do';$('.spk',W.body).textContent='Read aloud: '+(settings.speak?'on':'off')};
 const draw=()=>{
  list.innerHTML='';
  if(!chat.msgs.length){
   const h=el('div','hello');h.innerHTML=tile(APPS.claude)+'<h3>What should we do?</h3><p class="mut">I can plan your day, keep your tasks and calendar, write files, set timers, run code and change how your desktop looks.</p><div class="chips"></div>';
   smartSuggest().forEach(q=>{const b=el('button',null,q);b.type='button';b.onclick=()=>send(q);$('.chips',h).append(b)});
   list.append(h);return;
  }
  chat.msgs.forEach(m=>{if(m.plan){const d=el('div','msg pl');d.append(el('b',null,'Plan'));m.plan.forEach(x=>{const r=el('div',x.done?'d':'');r.append(el('span',null,x.done?'☑':'☐'),el('span',null,x.text));d.append(r)});list.append(d);return}
   list.append(el('div','msg '+(m.t?'t':m.role==='user'?'u':'a'),(m.agent?'Goal: ':'')+(m.t||m.content||'…')))});
  list.scrollTop=list.scrollHeight;
 };
 async function send(text){
  text=String(text||'').trim();if(!text||chat.busy)return;
  chat.busy=true;btn.disabled=true;ta.value='';
  const agent=chat.mode==='agent';
  chat.msgs.push(agent?{role:'user',content:text,agent:1,prompt:`AGENT MODE. Goal: ${text}\n\nWork towards this goal on your own across the apps. First call update_plan with 3 to 8 concrete steps. Then carry out every step with your tools, calling update_plan again as steps are done. Only stop to ask if a step would delete something or the goal is truly unclear. End with a short report of what you did.`}:{role:'user',content:text});
  const live={role:'assistant',content:agent?'Working on it…':'Thinking…'};chat.msgs.push(live);draw();let pm=null;
  chat.loaded=true;
  let hist=chat.msgs.filter(m=>!m.t&&!m.plan&&m!==live&&m.content).map(m=>({role:m.role,content:m.prompt||m.content})).slice(-24);
  while(hist.length&&hist[0].role!=='user')hist.shift();
  try{live.content=(await askClaude(hist,{onText:({text})=>{live.content=text;draw()},log:n=>{chat.msgs.splice(chat.msgs.indexOf(live),0,{t:n});draw()},plan:st=>{if(!pm){pm={plan:st};chat.msgs.splice(chat.msgs.indexOf(live),0,pm)}else pm.plan=st;draw()}}))||'Done.';speak(live.content)}
  catch(e){live.content=errText(e)}
  chat.busy=false;btn.disabled=false;draw();ta.focus();saveChat();
  if(agent&&(WM.top!==W||document.hidden))toast(String(live.content).slice(0,160),APPS.claude,'Agent finished',{label:'Open',fn:()=>openApp('claude'),go:'claude'});
 }
 W.send=send;W.redraw=draw;W.voice={ta,send:v=>send(v)};
 $('.mic',W.body).onclick=()=>startVoice(W.voice);
 $('.mode',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;chat.mode=b.dataset.m;modeUI();ta.focus()};
 $('.spk',W.body).onclick=()=>{settings.speak=!settings.speak;if(!settings.speak)tts?.stop?.();saveSettings();modeUI()};
 modeUI();
 form.onsubmit=e=>{e.preventDefault();send(ta.value)};
 ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(ta.value)}};
 ta.oninput=()=>{ta.style.height='44px';ta.style.height=Math.min(ta.scrollHeight,140)+'px'};
 $('.nc',W.body).onclick=()=>{if(!chat.busy){archiveChat();chat.logId=null;chat.msgs=[];chat.loaded=true;saveChat();draw()}};
 const hist=()=>{let h=$('.hist',W.body);if(h){h.remove();return}h=el('div','hist');W.body.style.position='relative';W.body.append(h);
  const dr=()=>{const ls=chatlogs();h.innerHTML=`<div class="tb"><b style="flex:1">Past chats</b><button class="btn" data-h="close">Done</button></div><div class="lst">${ls.map(c=>`<div><button class="o" data-o="${esc(c.id)}"><b style="font-weight:500">${esc(c.title)}</b><div class="mut" style="font-size:12px">${esc(new Date(c.last||c.at).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}))} · ${c.msgs?.length||0} messages</div></button><button class="ib" data-d="${esc(c.id)}" aria-label="Delete">✕</button></div>`).join('')||'<div class="empty">No past chats yet. Press New chat to keep one here.</div>'}</div>`};
  h.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.h){h.remove();return}if(b.dataset.d){remove(b.dataset.d);dr();return}
   if(b.dataset.o&&!chat.busy){const c=S.items.get(b.dataset.o);if(!c)return;archiveChat();chat.logId=c.id;chat.msgs=(c.msgs||[]).map(m=>({...m}));chat.loaded=true;saveChat();h.remove();draw()}};dr()};
 $('.hi',W.body).onclick=hist;
 W.onArgs=a=>{if(a?.prompt)send(a.prompt)};
 draw();setTimeout(()=>ta.focus(),50);W.onArgs(args);
}};

APPS.term={id:'term',name:'Terminal',icon:'term',bg:'#2b2926',w:660,h:420,render(W){
 W.body.innerHTML=`<div class="term"><div class="out"></div><form><span class="pr">~ $</span><input aria-label="Command" autocomplete="off" spellcheck="false"></form></div>`;
 const out=$('.out',W.body),inp=$('input',W.body),box=$('.term',W.body);
 const hist=[];let hi=0,busy=false;
 const p=(t,c)=>{out.append(el('div','ln '+(c||''),t));box.scrollTop=box.scrollHeight};
 p('Claude OS terminal. Type help for commands. Anything else goes to Claude.','mut');
 const cmds={
  help:()=>p(`ls [folder]          list files and folders
cat <file>           show a file
write <file> <text>  create or overwrite a file
rm <file>            move a file to the Trash
mkdir <name>         make a folder
mv <file> <folder>   move a file (mv <file> / for the top)
trash                list the Trash
open <app|file>      open an app or file
apps                 list apps
todo [text]          list tasks, or add one
cal                  upcoming events
timer <min> [label]  start a timer
js <code>            run JavaScript
calc <expr>          maths
play <mix> | stop    rain, waves, focus, night
wall <name>          ${Object.keys(WALLS).join(', ')}
theme auto|light|dark
sh <command>         run a real command (desktop app)
py <code>            run Python (first run downloads it)
df, neofetch, date, uptime, clear
claude <request>     ask Claude (or just type in plain words)`),
  ls:a=>{const d=a?folderByName(a.replace(/\/$/,'')):null;if(a&&!d)return p('ls: no folder '+a,'er');if(!a)folders().forEach(f=>p((f.name+'/').padEnd(28)+String(all('file').filter(x=>x.folder===f.id&&!x.trashed).length).padStart(6)+' files'));visibleFiles().filter(f=>(f.folder||'')===(d?d.id:'')).forEach(f=>p(f.name.padEnd(28)+String(f.content.length).padStart(6)+' chars'))},
  mkdir:a=>{if(!a)return p('usage: mkdir <name>','er');ensureFolder(a);p('made '+a+'/')},
  mv:a=>{const m=a.match(/^(.+)\s+(\S+)$/);if(!m)return p('usage: mv <file> <folder>','er');const f=findFile(m[1]);if(!f)return p('mv: '+m[1]+': no such file','er');const to=m[2]==='/'?'':ensureFolder(m[2].replace(/\/$/,''));put({...f,folder:to});p('moved '+f.name+(to?' to '+folderName(to)+'/':' to the top'))},
  trash:()=>{const t=trashed();t.length?t.forEach(f=>p(f.name)):p('the Trash is empty')},
  cat:a=>{const f=findFile(a);f?p(f.content):p('cat: '+a+': no such file','er')},
  write:a=>{const m=a.match(/^(\S+)\s+([\s\S]*)$/);if(!m)return p('usage: write <file> <text>','er');writeFile(m[1],m[2]);p('saved '+m[1])},
  rm:a=>{const f=findFile(a);if(!f)return p('rm: '+a+': no such file','er');remove(f.id);p('moved '+f.name+' to the Trash')},
  open:a=>{const id=Object.keys(APPS).find(k=>k===a.toLowerCase()||(APPS[k].name.toLowerCase()===a.toLowerCase()||APPS[k].en?.toLowerCase()===a.toLowerCase()));if(id)return openApp(id);const f=findFile(a);f?openApp('editor',{fileId:f.id}):p('open: nothing called '+a,'er')},
  apps:()=>Object.values(APPS).forEach(x=>p(x.id.padEnd(10)+x.name)),
  todo:a=>{if(a){put({id:newId('t'),type:'task',title:a,done:false,due:'',created:Date.now()});return p('added: '+a)}const ts=all('task').filter(t=>!t.done);ts.length?ts.forEach(t=>p('[ ] '+t.title+(t.due?'  ('+t.due+')':''))):p('no open tasks')},
  cal:()=>{const es=all('event').filter(e=>e.date>=today()).sort(evSort).slice(0,10);es.length?es.forEach(e=>p(e.date+' '+(e.time||'     ')+'  '+e.title)):p('nothing coming up')},
  timer:a=>{const m=a.match(/^([\d.]+)\s*(.*)$/);if(!m)return p('usage: timer <minutes> [label]','er');startTimer(+m[1]*60,m[2]||'Timer');p(`timer set for ${m[1]} min`)},
  js:async a=>{const r=await runJS(a,3000);if(r.out)p(r.out);if(r.err)p(r.err,'er')},
  calc:a=>{try{p(String(calc(a)))}catch(e){p('calc: '+e.message,'er')}},
  play:a=>{if(!MIXES[a])return p('play: rain, waves, focus or night','er');playMix(a);p('playing '+a)},
  stop:()=>{stopSounds();p('sounds stopped')},
  wall:a=>{const k=Object.keys(WALLS).find(k=>k.toLowerCase()===a.toLowerCase());if(!k)return p('wall: choose '+Object.keys(WALLS).join(', '),'er');settings.wall=k;saveSettings();p('wallpaper set to '+k)},
  theme:a=>{if(!['auto','light','dark'].includes(a))return p('theme: auto, light or dark','er');settings.theme=a;saveSettings();p('theme '+a)},
  neofetch:()=>p(`      ✦        you@claude-os
    ✦✦✦✦✦      -------------
      ✦        OS: Claude OS 2.9
     ✦ ✦       Shell: csh (Claude shell)
               Apps: ${Object.keys(APPS).length}
               Files: ${visibleFiles().length}  Tasks: ${all('task').length}  Events: ${all('event').length}
               Disk: ${fmtBytes(driveUsage().used)} / ${fmtBytes(DRIVE_CAP)}
               Wallpaper: ${settings.wall}
               Uptime: ${Math.round(performance.now()/60000)} min`,'ai'),
  df:()=>{const u=driveUsage();p('Drive         Size      Used     Free   Use%');p('claude-drive  '+fmtBytes(u.cap).padEnd(10)+fmtBytes(u.used).padEnd(9)+fmtBytes(u.free).padEnd(9)+(u.used/u.cap*100).toFixed(3)+'%');KINDS.forEach(([k,l])=>p('  '+l.padEnd(12)+fmtBytes(u.by[k]).padStart(9)+'  '+u.n[k]+' items'))},
  date:()=>p(new Date().toString()),
  whoami:()=>p('you, on Claude OS'),
  uptime:()=>p(`up ${Math.round(performance.now()/60000)} min, ${WM.wins.size} windows, ${stats.calls} Claude requests, ${stats.tools} actions`),
  clear:()=>{out.innerHTML=''},
  py:async a=>{if(!a)return p('usage: py <code>, like py print(2**100)','er');busy=true;inp.disabled=true;const live=el('div','ln mut',PY.w?'Running…':'Starting Python (first time takes a few seconds)…');out.append(live);const r=await runPy(a.replace(/\\n/g,'\n'));live.remove();if(r.out)p(r.out);if(r.err)p(r.err,'er');if(!r.out&&!r.err)p('(no output)','mut');busy=false;inp.disabled=false;inp.focus()},
  python:a=>cmds.py(a),
  sh:async a=>{if(!a)return p('usage: sh <command>','er');if(!DESK.ok)return p('sh runs commands on your computer in the installed desktop app. Install it from Settings › Desktop app.','er');if(DESK.perm['full-access']!=='granted'){await deskAsk(['full-access']);if(DESK.perm['full-access']!=='granted')return p('sh needs file and command access. Allow it in Settings › Desktop app.','er')}
   busy=true;inp.disabled=true;try{const r=await DESK.api.childProcess.exec(a,{timeout:30000});if(r.stdout)p(r.stdout.replace(/\n$/,''));if(r.stderr)p(r.stderr.replace(/\n$/,''),'er');if(r.code)p('exit '+r.code,'mut');if(r.truncated)p('(output cut short)','mut')}catch(e){p(String(e.message||e),'er')}busy=false;inp.disabled=false;inp.focus()}
 };
 async function run(line){
  p('~ $ '+line,'pr');
  const c=line.trim().split(/\s+/)[0],a=line.trim().slice(c.length).trim();
  if(Object.hasOwn(cmds,c))return cmds[c](a);
  const q=c==='claude'?a:line;
  busy=true;inp.disabled=true;const live=el('div','ln ai','Claude is thinking…');out.append(live);
  try{const t=await askClaude([{role:'user',content:'(Sent from the Terminal app. Reply in a few plain lines.)\n'+q}],{onText:({text})=>{live.textContent=text;box.scrollTop=box.scrollHeight},log:n=>out.insertBefore(el('div','ln mut','  ↳ '+n),live)});live.textContent=t||'Done.'}
  catch(e){live.className='ln er';live.textContent=errText(e)}
  busy=false;inp.disabled=false;inp.focus();box.scrollTop=box.scrollHeight;
 }
 $('form',W.body).onsubmit=e=>{e.preventDefault();const v=inp.value;if(!v.trim()||busy)return;hist.push(v);hi=hist.length;inp.value='';run(v)};
 inp.onkeydown=e=>{if(e.key==='ArrowUp'&&hi>0){inp.value=hist[--hi];e.preventDefault()}if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||''}};
 box.onclick=()=>{if(!getSelection().toString())inp.focus()};
 setTimeout(()=>inp.focus(),50);
}};

APPS.files={id:'files',name:'Files',icon:'files',bg:'#2f7ae5',w:760,h:500,render(W,args){
 let cur=args.folder||'',view='files',armed=null,adding=false,drag=null;
 W.body.innerHTML=`<div class="setw" style="grid-template-columns:170px minmax(0,1fr)"><nav></nav><div class="fmain"><div class="tb"><button class="btn pri nf">New file</button><button class="btn nd">New folder</button><label class="btn up" style="display:inline-flex;align-items:center">Add files<input type="file" multiple hidden class="fi"></label><label class="btn up upd" style="display:inline-flex;align-items:center">Add folder<input type="file" multiple webkitdirectory hidden class="fdi"></label><input class="inp q" placeholder="Search" aria-label="Search files" style="flex:1;min-width:100px"></div><div class="tb crumb"></div><div class="flist scroll"></div></div></div>`;
 const nav=$('nav',W.body),box=$('.flist',W.body),q=$('.q',W.body),crumb=$('.crumb',W.body),main=$('.fmain',W.body);
 const fmt=t=>t?new Date(t).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'System';
 const fico=`<span class="ico" style="background-color:#2f7ae5">${SVG.folder}</span>`;
 const navBtn=(k,label,ic,bg)=>`<button data-k="${esc(k)}" class="${(view==='trash'?'trash':cur||'root')===k?'on':''}"><span class="ico" style="width:24px;height:24px;border-radius:7px;background-color:${bg}">${ic}</span>${esc(label)}</button>`;
 const draw=()=>{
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
   box.innerHTML='<table><thead><tr><th>Name</th><th>Deleted</th><th></th></tr></thead><tbody>'+tr.map(f=>`<tr data-id="${esc(f.id)}"><td><span class="fn">${SVG.doc}${esc(f.name)}</span></td><td class="mut">${esc(fmt(f.trashed))}</td><td style="text-align:right;white-space:nowrap"><button class="btn rs">Restore</button> <button class="btn kill">${armed===f.id?'Delete forever?':'Delete'}</button></td></tr>`).join('')+'</tbody></table>';return}
  const fs=visibleFiles().filter(f=>ql?f.name.toLowerCase().includes(ql):(f.folder||'')===cur);
  const ds=!ql&&!cur?folders():[];
  if(!fs.length&&!ds.length){box.innerHTML=`<div class="empty">${ql?'Nothing matches.':cur?'This folder is empty. Drag files here, upload some, or make a new one.':'No files yet. Make one, upload one, or ask Claude to.'}</div>`;return}
  const opts=`<option value="">Move…</option><option value="/">All files</option>`+folders().map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('');
  box.innerHTML='<table><thead><tr><th>Name</th><th>Modified</th><th></th></tr></thead><tbody>'+
   ds.map(d=>{const n=all('file').filter(f=>f.folder===d.id&&!f.trashed).length;return `<tr class="f fold" data-fold="${esc(d.id)}"><td><span class="fn">${fico}${esc(d.name)}</span></td><td class="mut">${n} file${n===1?'':'s'}</td><td style="text-align:right"><button class="btn deld">${armed===d.id?(n?'Trash folder and files?':'Delete?'):'Delete'}</button></td></tr>`}).join('')+
   fs.map(f=>`<tr class="f" draggable="${f.system?'false':'true'}" data-id="${esc(f.id)}"><td><span class="fn">${SVG.doc}${esc(f.name)}</span>${ql&&f.folder?`<small class="mut">in ${esc(folderName(f.folder))}</small>`:''}</td><td class="mut">${esc(fmt(f.updated))}</td><td style="text-align:right;white-space:nowrap">${f.system?'':`<select class="btn mv" aria-label="Move ${esc(f.name)}">${opts}</select> `}<button class="btn del">${armed===f.id?'Delete?':'Delete'}</button></td></tr>`).join('')+'</tbody></table>';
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

APPS.editor={id:'editor',name:'Text Editor',icon:'edit',bg:'#1f9d6e',w:620,h:480,multi:true,render(W,args){
 let f=args.fileId&&S.items.get(args.fileId);
 if(!f){f=put({id:newId(),type:'file',name:uniqueName('Untitled.txt'),content:'',folder:''})}
 let id=f.id;
 W.body.innerHTML=`<div class="tb"><input class="ed-name" aria-label="File name"><select class="btn ai" aria-label="Ask Claude"><option value="">✦ Claude</option><option>Summarize</option><option>Fix spelling and grammar</option><option>Continue writing</option><option>Make it shorter</option><option>Make it more formal</option><option>Turn into a checklist</option><option>Turn into tasks</option></select><button class="btn erun" hidden>Run ▶</button><button class="btn histb">History</button><span class="ed-st"></span></div><textarea class="ed" spellcheck="true" aria-label="Text"></textarea><pre class="ed-out" aria-live="polite" hidden></pre><div class="tb mut wc" style="border:0;border-top:1px solid var(--line);font-size:12px;padding:4px 14px"></div>`;
 const name=$('.ed-name',W.body),ta=$('.ed',W.body),st=$('.ed-st',W.body),ai=$('.ai',W.body),wc=$('.wc',W.body);
 const count=()=>{const w=(ta.value.match(/\S+/g)||[]).length;wc.textContent=`${w} words · ${ta.value.length} characters`};
 const erun=$('.erun',W.body),eout=$('.ed-out',W.body);const lng=()=>/\.py$/i.test(name.value)?'py':/\.(js|mjs)$/i.test(name.value)?'js':'';
 erun.onclick=async()=>{const l=lng();if(!l)return;eout.hidden=false;eout.textContent=l==='py'&&!PY.w?'Starting Python…':'Running…';const r=l==='py'?await runPy(ta.value):await runJS(ta.value,5000);eout.textContent=r.out||'';if(r.err)eout.append(el('span','er',(r.out?'\n':'')+r.err));if(!r.out&&!r.err)eout.textContent='(no output)'};
 const load=()=>{const c=S.items.get(id);if(!c)return;if(document.activeElement!==name)name.value=c.name;erun.hidden=!lng();if(document.activeElement!==ta&&ta.value!==c.content)ta.value=c.content;W.title(c.name);count()};
 load();
 const save=()=>{const nf=writeFile(name.value||S.items.get(id)?.name,ta.value,id);if(nf.id!==id){WM.wins.delete(W.key);id=nf.id;W.key='editor:'+id;WM.wins.set(W.key,W)}st.textContent='Saved';W.title(nf.name)};
 let t;const later=()=>{st.textContent='Editing…';count();clearTimeout(t);t=setTimeout(save,500)};
 ta.oninput=later;name.oninput=()=>{later();erun.hidden=!lng()};
 ta.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&lng()){e.preventDefault();erun.click()}});
 on(W,()=>{const c=S.items.get(id);if(!c||c.trashed){closeWin(W);return}load()});
 W.ctx=()=>`File "${name.value}":\n${ta.value}`;W.histId=()=>id;
 const pc=W.onClose;W.onClose=()=>{if(st.textContent==='Editing…'){clearTimeout(t);save()}pc?.()};
 ai.onchange=async()=>{
  const act=ai.value;ai.value='';if(!act)return;
  const sel=ta.selectionStart!==ta.selectionEnd,src=sel?ta.value.slice(ta.selectionStart,ta.selectionEnd):ta.value;
  if(!src.trim()&&act!=='Continue writing'){st.textContent='Nothing to work on yet';return}
  ai.disabled=true;st.textContent='Claude is working…';
  try{
   if(act==='Turn into tasks'){
    const v=await askJSON(`Extract the concrete to-do items from this text. Answer with a JSON array of short task titles, at most 15.\n\nText:\n${src}`);
    const arr=(Array.isArray(v)?v:[]).filter(x=>typeof x==='string').slice(0,15);
    arr.forEach((x,i)=>put({id:newId('t'),type:'task',title:x.slice(0,200),done:false,due:'',created:Date.now()+i}));
    st.textContent=`Added ${arr.length} tasks`;openApp('tasks');
   }else{
    const s=await getSample();
    const r=await s(`Task: ${act}.\nReturn only the resulting text, with no preamble or quotes.${act==='Summarize'?' Write a short summary of a few lines.':''}${act==='Turn into a checklist'?' Use lines starting with "[ ] ".':''}\n\nText:\n${src}`,{modelTier:settings.tier});
    const out=r.text.trim();
    if(act==='Summarize')ta.value=ta.value+(ta.value.endsWith('\n')?'':'\n')+'\nSummary:\n'+out;
    else if(act==='Continue writing')ta.value=ta.value+(ta.value&&!/\s$/.test(ta.value)?' ':'')+out;
    else if(sel){const a=ta.selectionStart,b=ta.selectionEnd;ta.value=ta.value.slice(0,a)+out+ta.value.slice(b)}
    else ta.value=out;
    save();count();
   }
  }catch(e){st.textContent=errText(e)}
  ai.disabled=false;
 };
 setTimeout(()=>ta.focus(),50);
}};

APPS.tasks={id:'tasks',name:'Tasks',icon:'tasks',bg:'#d6416b',w:480,h:540,render(W){
 W.body.innerHTML=`<form class="tb"><input class="inp nt" placeholder="Add a task" aria-label="New task" style="flex:1"><input type="date" class="inp nd" aria-label="Due date"><button class="btn pri">Add</button></form><div class="tb" style="justify-content:space-between"><div class="seg">${['Open','Today','Done','All'].map((x,i)=>`<button type="button" data-f="${x}" class="${i?'':'on'}">${x}</button>`).join('')}</div><button class="btn plan" type="button">✦ Plan my day</button></div><div class="scroll"><ul class="tasks"></ul></div>`;
 let filt='Open';const ul=$('.tasks',W.body);
 const draw=()=>{
  const t0=today();
  const ts=all('task');
  const kids=p=>ts.filter(x=>x.parent===p).sort((a,b)=>(a.created||0)-(b.created||0));
  const keep=x=>filt==='All'||(filt==='Open'&&!x.done)||(filt==='Done'&&x.done)||(filt==='Today'&&!x.done&&x.due&&x.due<=t0);
  const roots=ts.filter(x=>!x.parent||!S.items.has(x.parent)).sort((a,b)=>(a.done-b.done)||(a.due||'9').localeCompare(b.due||'9')||(a.created||0)-(b.created||0));
  const rows=[];roots.forEach(r=>{const ks=kids(r.id).filter(keep);if(keep(r)||ks.length){rows.push([r,0]);ks.forEach(k=>rows.push([k,1]))}});
  if(!rows.length){ul.innerHTML=`<li class="empty" style="display:block">${filt==='Done'?'Nothing ticked off yet.':'All clear. Add a task, or ask Claude to plan something.'}</li>`;return}
  ul.innerHTML=rows.map(([x,sub])=>`<li class="${x.done?'done':''} ${sub?'sub':''}" data-id="${esc(x.id)}"><input type="checkbox" ${x.done?'checked':''} aria-label="Done"><span class="tt">${esc(x.title)}</span>${x.due?`<span class="due ${!x.done&&x.due<t0?'late':''}">${esc(parseYmd(x.due).toLocaleDateString([], {month:'short',day:'numeric'}))}</span>`:''}${sub?'':'<button class="ib br" title="Break into steps with Claude">✦</button>'}<button class="ib dl" aria-label="Delete">✕</button></li>`).join('');
 };
 $('form',W.body).onsubmit=e=>{e.preventDefault();const v=$('.nt',W.body).value.trim();if(!v)return;put({id:newId('t'),type:'task',title:v,due:$('.nd',W.body).value,done:false,created:Date.now()});$('.nt',W.body).value='';$('.nd',W.body).value=''};
 $('.seg',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;filt=b.dataset.f;$$('.seg button',W.body).forEach(x=>x.classList.toggle('on',x===b));draw()};
 ul.onclick=async e=>{const li=e.target.closest('li[data-id]');if(!li)return;const x=S.items.get(li.dataset.id);if(!x)return;
  if(e.target.type==='checkbox')put({...x,done:e.target.checked});
  if(e.target.closest('.dl')){all('task').filter(k=>k.parent===x.id).forEach(k=>remove(k.id));remove(x.id)}
  if(e.target.closest('.br')){const b=e.target.closest('.br');b.textContent='…';b.disabled=true;
   try{const v=await askJSON(`Break this task into 3 to 6 small, concrete next steps. Answer with a JSON array of short strings.\n\nTask: ${x.title}`);
    (Array.isArray(v)?v:[]).filter(y=>typeof y==='string').slice(0,8).forEach((y,i)=>put({id:newId('t'),type:'task',title:y.slice(0,200),parent:x.id,done:false,due:'',created:Date.now()+i}))}
   catch(err){toast(errText(err),APPS.tasks);b.textContent='✦';b.disabled=false}}
 };
 $('.plan',W.body).onclick=()=>openApp('claude',{prompt:'Look at my tasks and calendar and suggest a simple plan for today. Add any tasks that are missing.'});
 on(W,draw);draw();
}};

const evSort=(a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99'));
APPS.cal={id:'cal',name:'Calendar',icon:'cal',bg:'#e04a3a',w:640,h:600,render(W){
 let view=new Date();view.setDate(1);let sel=today();
 W.body.innerHTML=`<div class="tb" style="justify-content:space-between"><button class="btn pv" aria-label="Previous month">‹</button><strong class="ttl" style="font-size:18px"></strong><div style="display:flex;gap:6px"><button class="btn gc" aria-pressed="false">Google</button><button class="btn td">Today</button><button class="btn nx" aria-label="Next month">›</button></div></div><div class="scroll"><div class="cal"></div><div class="day"></div></div>`;
 const grid=$('.cal',W.body),day=$('.day',W.body);
 const draw=()=>{
  $('.ttl',W.body).textContent=view.toLocaleDateString([], {month:'long',year:'numeric'});
  const start=new Date(view);start.setDate(1-((view.getDay()+6)%7));
  const gs=new Date(view);gs.setDate(1-((view.getDay()+6)%7));const ge=new Date(gs);ge.setDate(gs.getDate()+42);if(settings.gcal)gcalRange(ymd(gs),ymd(ge));
  const gb=$('.gc',W.body);gb.classList.toggle('pri',!!settings.gcal);gb.setAttribute('aria-pressed',String(!!settings.gcal));gb.textContent=settings.gcal?(GCAL.busy?'Google…':'Google ✓'):'Google';gb.title=GCAL.err||'Show your Google Calendar';
  const evs=calEvents();let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="dh">${d}</div>`).join('');
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=ymd(d);const de=evs.filter(e=>e.date===k).sort(evSort);
   h+=`<button data-d="${k}" class="${d.getMonth()!==view.getMonth()?'out':''} ${k===today()?'today':''} ${k===sel?'sel':''}"><b>${d.getDate()}</b>${de.slice(0,2).map(e=>`<i>${esc(e.title)}</i>`).join('')}${de.length>2?`<i>+${de.length-2}</i>`:''}</button>`}
  grid.innerHTML=h;
  const de=evs.filter(e=>e.date===sel).sort(evSort);
  day.innerHTML=`<h4>${esc(parseYmd(sel).toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'}))}</h4><ul>${de.map(e=>`<li><span>${esc(e.time||'All day')}</span><b style="flex:1;font-weight:500">${e.g?'<span title="Google Calendar" style="color:#2f7ae5">●</span> ':''}${esc(e.title)}${e.where?` <span class="mut" style="font-weight:400">· ${esc(e.where)}</span>`:''}</b>${e.g?(e.link?`<a class="ib" href="${esc(e.link)}" target="_blank" rel="noopener">Open</a>`:''):`<button class="ib" data-del="${esc(e.id)}" aria-label="Delete">✕</button>`}</li>`).join('')||'<li class="mut">Nothing planned.</li>'}</ul>${settings.gcal&&GCAL.err?`<p class="mut" style="font-size:13px">${esc(GCAL.err)}</p>`:''}<form><input class="inp et" placeholder="New event" aria-label="Event title" style="flex:1;min-width:140px"><input class="inp em" type="time" aria-label="Time">${settings.gcal?'<select class="inp eg" aria-label="Save to"><option value="os">Claude OS</option><option value="g">Google Calendar</option></select>':''}<button class="btn pri">Add</button></form><div class="mut est" style="font-size:13px"></div>`;
 };
 grid.onclick=e=>{const b=e.target.closest('button');if(!b)return;sel=b.dataset.d;const d=parseYmd(sel);if(d.getMonth()!==view.getMonth())view=new Date(d.getFullYear(),d.getMonth(),1);draw()};
 day.onclick=e=>{const b=e.target.closest('[data-del]');if(b)remove(b.dataset.del)};
 day.onsubmit=async e=>{e.preventDefault();const t=$('.et',day).value.trim();if(!t)return;const tm=$('.em',day).value;
  if($('.eg',day)?.value==='g'){const s=$('.est',day);s.textContent='Adding to Google Calendar…';try{await gcalAdd({date:sel,time:tm,title:t});document.activeElement?.blur?.();draw();toast('Added to Google Calendar: '+t,APPS.cal)}catch(x){s.textContent=x.message}return}
  put({id:newId('e'),type:'event',date:sel,time:tm,title:t});document.activeElement?.blur?.();draw()};
 $('.gc',W.body).onclick=()=>{settings.gcal=!settings.gcal;GCAL.range='';GCAL.err='';saveSettings();draw()};
 $('.pv',W.body).onclick=()=>{view.setMonth(view.getMonth()-1);draw()};
 $('.nx',W.body).onclick=()=>{view.setMonth(view.getMonth()+1);draw()};
 $('.td',W.body).onclick=()=>{view=new Date();view.setDate(1);sel=today();draw()};
 on(W,()=>{if(!day.contains(document.activeElement))draw()});draw();
}};

const TIMERS=[];
const fmtDur=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+pad(m):m)+':'+pad(s%60)};
function startTimer(sec,label){const t={id:newId('tm'),label:String(label).slice(0,60),end:Date.now()+sec*1000,left:0,paused:false};TIMERS.push(t);toast(`${t.label} set for ${fmtDur(sec*1000)}.`,APPS.clock,'Timer');changed();return t}
setInterval(()=>{const n=Date.now();TIMERS.forEach(t=>{if(!t.paused&&!t.done&&n>=t.end){t.done=true;beep();toast(t.label+' is done.',APPS.clock,'Timer');changed()}});
 if(!document.hidden)$$('[data-live]').forEach(e=>e._tick?.());},500);
APPS.clock={id:'clock',name:'Clock',icon:'clock',bg:'#2b2926',w:440,h:580,render(W){
 W.body.innerHTML=`<div class="scroll" data-live><div class="clk"><div class="big"></div><div class="mut dt"></div></div>
 <div class="tb" style="border-top:1px solid var(--line)"><strong style="flex:1">Timers</strong>${[5,15,25].map(m=>`<button class="btn q" data-m="${m}">${m} min</button>`).join('')}</div>
 <form class="tb" style="border:0"><input class="inp tm" type="number" min="1" max="600" value="10" aria-label="Minutes" style="width:80px"><input class="inp tl" placeholder="Label" aria-label="Label" style="flex:1"><button class="btn pri">Start</button></form>
 <div class="timers"></div>
 <div class="tb" style="border-top:1px solid var(--line)"><strong style="flex:1">Stopwatch</strong><b class="swt" style="font-size:22px;font-variant-numeric:tabular-nums">0:00.0</b><button class="btn ss">Start</button><button class="btn sr">Reset</button></div></div>`;
 const live=$('[data-live]',W.body),tl=$('.timers',W.body);let sw={run:false,acc:0,t0:0};
 const drawT=()=>{tl.innerHTML=TIMERS.map(t=>`<div class="timer" data-id="${t.id}"><b>${t.done?'Done':fmtDur(t.paused?t.left:t.end-Date.now())}</b><span>${esc(t.label)}</span>${t.done?'':`<button class="ib pz">${t.paused?'Resume':'Pause'}</button>`}<button class="ib x" aria-label="Remove">✕</button></div>`).join('')||'<div class="mut" style="padding:4px 2px">No timers running.</div>'};
 live._tick=()=>{const d=new Date();$('.big',W.body).textContent=d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit',second:'2-digit'});$('.dt',W.body).textContent=d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});
  $$('.timer',tl).forEach(r=>{const t=TIMERS.find(x=>x.id===r.dataset.id);if(t&&!t.done&&!t.paused)$('b',r).textContent=fmtDur(t.end-Date.now())})};
 const swTick=()=>{const ms=sw.acc+(sw.run?performance.now()-sw.t0:0);$('.swt',W.body).textContent=Math.floor(ms/60000)+':'+pad(Math.floor(ms/1000)%60)+'.'+Math.floor(ms/100)%10;if(sw.run)requestAnimationFrame(swTick)};
 $('.ss',W.body).onclick=e=>{if(sw.run){sw.acc+=performance.now()-sw.t0;sw.run=false;e.currentTarget.textContent='Start'}else{sw.t0=performance.now();sw.run=true;e.currentTarget.textContent='Pause';swTick()}};
 $('.sr',W.body).onclick=()=>{sw={run:false,acc:0,t0:0};$('.ss',W.body).textContent='Start';swTick()};
 $('form',W.body).onsubmit=e=>{e.preventDefault();const m=+$('.tm',W.body).value;if(m>0)startTimer(m*60,$('.tl',W.body).value||'Timer')};
 W.body.addEventListener('click',e=>{const q=e.target.closest('.q');if(q)startTimer(q.dataset.m*60,q.dataset.m+' minute timer');
  const r=e.target.closest('.timer');if(!r)return;const i=TIMERS.findIndex(x=>x.id===r.dataset.id);if(i<0)return;const t=TIMERS[i];
  if(e.target.closest('.x')){TIMERS.splice(i,1);drawT()}
  if(e.target.closest('.pz')){if(t.paused){t.end=Date.now()+t.left;t.paused=false}else{t.left=t.end-Date.now();t.paused=true}drawT()}});
 on(W,drawT);drawT();live._tick();
}};

let paintState=null;
APPS.paint={id:'paint',name:'Paint',icon:'paint',bg:'#8a5cf6',w:720,h:540,render(W){
 const COLS=['#1c1b19','#e04a3a','#e0673a','#f5bd3f','#1f9d6e','#2f7ae5','#8a5cf6','#d6416b','#ffffff'];
 W.body.innerHTML=`<div class="tb"><div class="cols" style="display:flex;gap:6px;flex-wrap:wrap">${COLS.map((c,i)=>`<button class="sw ${i?'':'on'}" data-c="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('')}</div><input type="range" min="2" max="40" value="6" class="sz" aria-label="Brush size" style="width:90px;accent-color:var(--acc)"><button class="btn un" title="Undo (Ctrl+Z)" disabled>Undo</button><button class="btn rd" title="Redo (Ctrl+Shift+Z)" disabled>Redo</button><button class="btn cl">Clear</button><button class="btn pri ak">✦ What is it?</button></div><div class="paint"><canvas></canvas></div><div class="tb mut ans" style="border:0;border-top:1px solid var(--line);font-size:14px;min-height:40px">Draw something, then ask Claude what it is.</div>`;
 const wrap=$('.paint',W.body),cv=$('canvas',W.body),cx=cv.getContext('2d');let col=COLS[0],sized=false;const hist=undoStack(25);
 const fit=()=>{const r=wrap.getBoundingClientRect();if(!r.width||!r.height)return;const prev=sized?cv.toDataURL():paintState;const d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;cx.setTransform(d,0,0,d,0,0);cx.fillStyle='#fff';cx.fillRect(0,0,r.width,r.height);sized=true;hist.clear();btns();if(prev){const i=new Image();i.onload=()=>cx.drawImage(i,0,0,i.width/d,i.height/d);i.src=prev}};
 const ro=new ResizeObserver(fit);ro.observe(wrap);
 const grab=()=>cx.getImageData(0,0,cv.width,cv.height);
 const btns=()=>{$('.un',W.body).disabled=!hist.canUndo;$('.rd',W.body).disabled=!hist.canRedo};
 const snap=()=>{hist.push(grab());btns()};
 const keep=()=>{try{paintState=cv.toDataURL('image/png')}catch(e){}};
 let last=null;
 const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 const line=e=>{const p=pos(e);cx.strokeStyle=col;cx.lineWidth=+$('.sz',W.body).value;cx.lineCap=cx.lineJoin='round';cx.beginPath();cx.moveTo(...last);cx.lineTo(...p);cx.stroke();last=p};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);snap();last=pos(e);line(e)};
 cv.onpointermove=e=>{if(last)line(e)};
 cv.onpointerup=cv.onpointercancel=()=>{if(last){last=null;keep()}};
 $('.cols',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;col=b.dataset.c;$$('.sw',W.body).forEach(x=>x.classList.toggle('on',x===b))};
 const step=redo=>{const x=redo?hist.redo(grab()):hist.undo(grab());if(x){cx.putImageData(x,0,0);keep()}btns();return !!x};
 $('.un',W.body).onclick=()=>step(false);$('.rd',W.body).onclick=()=>step(true);
 W.undo=a=>isTextField(a)?false:(step(false),true);W.redo=a=>isTextField(a)?false:(step(true),true);
 $('.cl',W.body).onclick=()=>{snap();cx.save();cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.restore();paintState=null};
 $('.ak',W.body).onclick=async e=>{const b=e.currentTarget,ans=$('.ans',W.body);b.disabled=true;ans.textContent='Claude is looking…';
  try{const s=await getSample();const lim=await s.limits?.();if(lim&&!lim.images)throw {message:'Claude cannot look at pictures in this view.'};
   const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
   const r=await s('This is a drawing the user just made in a paint app. Guess what it is in one friendly sentence, then give one short, fun tip to improve it.',{images:[blob],modelTier:settings.tier});
   ans.textContent=r.text.trim()}
  catch(err){ans.textContent=errText(err)}b.disabled=false};
 W.onClose=()=>{ro.disconnect();keep()};
}};

function runJS(code,ms=3000){
 return new Promise(res=>{
  const src=`const __o=[];const __f=v=>{try{return typeof v==='string'?v:JSON.stringify(v,null,2)??String(v)}catch(e){return String(v)}};console.log=console.info=console.warn=(...a)=>__o.push(a.map(__f).join(' '));console.error=(...a)=>__o.push('Error: '+a.map(__f).join(' '));self.onmessage=async e=>{try{const r=await (0,eval)('(async()=>{'+e.data+'\\n})()');if(r!==undefined)__o.push('→ '+__f(r));postMessage({out:__o.join('\\n')})}catch(err){postMessage({out:__o.join('\\n'),err:String(err)})}}`;
  let w;try{w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){return res({out:'',err:'Code cannot run in this view.'})}
  const t=setTimeout(()=>{w.terminate();res({out:'',err:`Stopped after ${ms/1000}s.`})},ms);
  w.onmessage=e=>{clearTimeout(t);w.terminate();res(e.data)};
  w.onerror=e=>{clearTimeout(t);w.terminate();res({out:'',err:e.message||'Error'});e.preventDefault()};
  w.postMessage(String(code));
 });
}
APPS.code={id:'code',name:'Code',icon:'code',bg:'#1a1917',w:720,h:540,render(W){
 W.body.innerHTML=`<form class="tb"><input class="inp q" placeholder="Describe a program and Claude writes it…" aria-label="Describe a program" style="flex:1"><button class="btn gen">✦ Write</button><div class="seg lang"><button type="button" data-l="js">JavaScript</button><button type="button" data-l="py">Python</button></div><button class="btn pri run" type="button">Run ▶</button></form><div class="code"><textarea spellcheck="false" aria-label="JavaScript code">// JavaScript runs in a sandbox. console.log to print.
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
for (const d of days) console.log(d, '█'.repeat(3 + d.charCodeAt(0) % 12));
return 'done';</textarea><pre aria-live="polite">Press Run, or Ctrl/Cmd+Enter.</pre></div>`;
 const ta=$('textarea',W.body),out=$('pre',W.body);let lang='js';const SAMPLE={js:ta.value,py:`# Python runs in your browser with Pyodide. print() to show output.\nimport statistics\ntemps = [31, 29, 33, 35, 30, 28, 32]\nfor d, t in zip(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], temps):\n    print(d, '█' * (t - 25), t)\nprint('average', round(statistics.mean(temps), 1))`};
 const langUI=()=>{$$('.lang button',W.body).forEach(b=>b.classList.toggle('on',b.dataset.l===lang));ta.setAttribute('aria-label',lang==='py'?'Python code':'JavaScript code')};langUI();
 $('.lang',W.body).onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.l===lang)return;SAMPLE[lang]=ta.value;lang=b.dataset.l;ta.value=SAMPLE[lang];out.textContent=lang==='py'?'Press Run. Python downloads once (about 10 MB), then runs offline in this session.':'Press Run, or Ctrl/Cmd+Enter.';langUI()};
 W.ctx=()=>`${lang==='py'?'Python':'JavaScript'} code in the Code app:\n${ta.value.slice(0,3000)}`;
 const run=async()=>{out.textContent=lang==='py'&&!PY.w?'Starting Python…':'Running…';const r=lang==='py'?await runPy(ta.value):await runJS(ta.value,5000);out.textContent=r.out||'';if(r.err)out.append(el('span','er',(r.out?'\n':'')+r.err));if(!r.out&&!r.err)out.textContent='(no output)'};
 $('.run',W.body).onclick=run;
 ta.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();run()}if(e.key==='Tab'){e.preventDefault();(document.execCommand('insertText',false,'  ')||ta.setRangeText('  ',ta.selectionStart,ta.selectionEnd,'end'))}};
 $('form',W.body).onsubmit=async e=>{e.preventDefault();const q=$('.q',W.body).value.trim();if(!q)return;const b=$('.gen',W.body);b.disabled=true;out.textContent='Claude is writing…';
  try{const s=await getSample();const r=await s(lang==='py'?`Write Python 3 for this request: ${q}\nIt runs in Pyodide with no network and no files; numpy and pandas can be imported. Print with print().`:`Write JavaScript for this request: ${q}\nIt runs inside an async function body in a Web Worker with no DOM and no network. Print with console.log; you may return a value. Answer with only the code, no fences, no explanation.\n\nCurrent code for context:\n${ta.value.slice(0,4000)}`,{modelTier:settings.tier});
   ta.value=r.text.replace(/^```\w*\n?|```\s*$/g,'').trim();await run()}
  catch(err){out.textContent=errText(err)}b.disabled=false};
}};

let AC=null;const audio=()=>{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC};
const SND={on:false,master:.7,ch:{},gain:null};
const CHANNELS=[{id:'rain',name:'Rain',desc:'Soft, steady rainfall',bg:'#2f7ae5'},{id:'waves',name:'Waves',desc:'Slow surf on a beach',bg:'#1f9d6e'},{id:'hum',name:'Warm hum',desc:'A low, calm chord',bg:'#c88a12'},{id:'crickets',name:'Crickets',desc:'A summer night outside',bg:'#3b3156'}];
const MIXES={rain:{rain:.8},waves:{waves:.8},focus:{rain:.45,hum:.35},night:{crickets:.5,waves:.3,hum:.15}};
function noiseBuf(a){const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=w*.5+l*2}return b}
function makeCh(id){
 const a=audio();if(!SND.gain){SND.gain=a.createGain();SND.gain.gain.value=SND.master;SND.an=a.createAnalyser();SND.an.fftSize=64;SND.gain.connect(SND.an);SND.an.connect(a.destination)}
 const g=a.createGain();g.gain.value=0;g.connect(SND.gain);
 if(id==='rain'||id==='waves'){const s=a.createBufferSource();s.buffer=noiseBuf(a);s.loop=true;const f=a.createBiquadFilter();f.type=id==='rain'?'highpass':'lowpass';f.frequency.value=id==='rain'?900:500;s.connect(f);
  if(id==='waves'){const lfo=a.createOscillator(),lg=a.createGain(),wg=a.createGain();lfo.frequency.value=.09;lg.gain.value=.45;wg.gain.value=.55;lfo.connect(lg);lg.connect(wg.gain);f.connect(wg);wg.connect(g);lfo.start()}else f.connect(g);
  s.start()}
 if(id==='hum'){[110,164.8,220,277.2].forEach((fq,i)=>{const o=a.createOscillator(),og=a.createGain();o.type=i%2?'sine':'triangle';o.frequency.value=fq;o.detune.value=(i-1.5)*4;og.gain.value=.12;o.connect(og);og.connect(g);o.start()})}
 if(id==='crickets'){const o=a.createOscillator(),og=a.createGain(),l=a.createOscillator(),lg=a.createGain();o.frequency.value=4400;l.type='square';l.frequency.value=14;lg.gain.value=.5;og.gain.value=.5;l.connect(lg);lg.connect(og.gain);o.connect(og);
  const l2=a.createOscillator(),lg2=a.createGain(),og2=a.createGain();l2.frequency.value=.7;lg2.gain.value=.5;og2.gain.value=.5;l2.connect(lg2);lg2.connect(og2.gain);og.connect(og2);og2.connect(g);[o,l,l2].forEach(x=>x.start())}
 return {g,vol:0};
}
function setCh(id,v){const a=audio();let c=SND.ch[id];if(!c&&v>0)c=SND.ch[id]=makeCh(id);if(!c)return;c.vol=v;c.g.gain.setTargetAtTime(v*(id==='crickets'?.12:id==='hum'?.6:.5),a.currentTime,.4);SND.on=Object.values(SND.ch).some(x=>x.vol>0);refreshSounds()}
function setMaster(v){SND.master=v;if(SND.gain)SND.gain.gain.setTargetAtTime(v,audio().currentTime,.1)}
function playMix(m){const mix=MIXES[m]||{};CHANNELS.forEach(c=>setCh(c.id,mix[c.id]||0))}
function stopSounds(){CHANNELS.forEach(c=>{if(SND.ch[c.id])setCh(c.id,0)})}
const refreshSounds=()=>$$('[data-snd]').forEach(e=>e._sync?.());
APPS.sounds={id:'sounds',name:'Sounds',icon:'sounds',bg:'#1f9d6e',w:440,h:580,render(W){
 W.body.innerHTML=`<div class="snd" data-snd><div class="viz">${'<i></i>'.repeat(20)}</div><div class="chips" style="justify-content:flex-start">${Object.keys(MIXES).map(m=>`<button data-mix="${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}<button data-mix="stop">Stop</button></div>${CHANNELS.map(c=>`<label class="ch"><span class="ico" style="background-color:${c.bg}">${SVG.sounds}</span><span><b>${c.name}</b><span class="mut" style="font-size:13px">${c.desc}</span><input type="range" min="0" max="100" value="0" data-ch="${c.id}" aria-label="${c.name} volume"></span></label>`).join('')}<p class="mut" style="margin:0;font-size:13px">Every sound is generated live in your browser.</p></div>`;
 const box=$('[data-snd]',W.body);
 box._sync=()=>$$('[data-ch]',box).forEach(i=>{if(document.activeElement!==i)i.value=Math.round((SND.ch[i.dataset.ch]?.vol||0)*100)});
 box.oninput=e=>{const i=e.target.closest('[data-ch]');if(i)setCh(i.dataset.ch,i.value/100)};
 box.onclick=e=>{const b=e.target.closest('[data-mix]');if(!b)return;b.dataset.mix==='stop'?stopSounds():playMix(b.dataset.mix)};
 const bars=$$('.viz i',box);let raf,idle;const anim=()=>{if(SND.an&&SND.on){const d=new Uint8Array(SND.an.frequencyBinCount);SND.an.getByteFrequencyData(d);bars.forEach((b,i)=>b.style.height=(4+d[i+2]/255*44)+'px');raf=requestAnimationFrame(anim)}else{bars.forEach(b=>b.style.height='4px');idle=setTimeout(anim,400)}};
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)anim();
 W.onClose=()=>{cancelAnimationFrame(raf);clearTimeout(idle)};box._sync();
}};

APPS.mines={id:'mines',name:'Mines',icon:'mines',bg:'#3b3156',w:420,h:540,render(W){
 const LV={Easy:[9,9,10],Medium:[12,12,24],Hard:[14,14,40]};let lv='Easy',g,over,flagMode=false,first,t0,tick;
 W.body.innerHTML=`<div class="tb" style="justify-content:space-between"><div class="seg">${Object.keys(LV).map((k,i)=>`<button data-l="${k}" class="${i?'':'on'}">${k}</button>`).join('')}</div><button class="btn fm">⚑ Flag: off</button></div><div class="tb mut" style="justify-content:space-between;border:0"><span class="left"></span><span class="time">0s</span></div><div class="mines"><div class="grid"></div></div>`;
 const grid=$('.grid',W.body),NC=['','#2f7ae5','#1f9d6e','#e04a3a','#8a5cf6','#8f3f33','#1d7a7a','#6b675f','#6b675f'];
 const reset=()=>{const [w,h,m]=LV[lv];g={w,h,m,c:Array.from({length:w*h},()=>({m:false,o:false,f:false,n:0}))};over=false;first=true;clearInterval(tick);$('.time',W.body).textContent='0s';draw()};
 const nb=i=>{const x=i%g.w,y=(i/g.w)|0,r=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&Y>=0&&X<g.w&&Y<g.h)r.push(Y*g.w+X)}return r};
 const lay=safe=>{const ban=new Set([safe,...nb(safe)]);let k=0;while(k<g.m){const i=Math.random()*g.c.length|0;if(!g.c[i].m&&!ban.has(i)){g.c[i].m=true;k++}}g.c.forEach((c,i)=>c.n=nb(i).filter(j=>g.c[j].m).length)};
 const open=i=>{const st=[i];while(st.length){const j=st.pop(),c=g.c[j];if(c.o||c.f)continue;c.o=true;if(!c.n&&!c.m)st.push(...nb(j))}};
 const draw=()=>{grid.style.gridTemplateColumns=`repeat(${g.w},34px)`;
  grid.innerHTML=g.c.map((c,i)=>`<button data-i="${i}" class="${c.o?'o':''} ${c.o&&c.m?'b':''} ${c.f&&!c.o?'f':''}" aria-label="Cell ${i%g.w+1},${(i/g.w|0)+1}" style="color:${NC[c.n]||'inherit'}">${c.f&&!c.o?'⚑':c.o?(c.m?'✸':c.n||''):''}</button>`).join('');
  const fl=g.c.filter(c=>c.f).length;$('.left',W.body).textContent=over?(over==='win'?'You cleared it!':'Boom. Pick a level to play again.'):`${g.m-fl} mines left`};
 const act=(i,flag)=>{if(over)return;const c=g.c[i];
  if(flag){if(!c.o){c.f=!c.f;draw()}return}
  if(c.f||c.o)return;
  if(first){first=false;lay(i);t0=Date.now();tick=setInterval(()=>{$('.time',W.body).textContent=Math.floor((Date.now()-t0)/1000)+'s'},1000)}
  if(c.m){over='lose';clearInterval(tick);g.c.forEach(x=>{if(x.m)x.o=true});draw();return}
  open(i);if(g.c.every(x=>x.m||x.o)){over='win';clearInterval(tick);toast(`Cleared ${lv} in ${Math.floor((Date.now()-t0)/1000)}s.`,APPS.mines)}draw()};
 grid.onclick=e=>{const b=e.target.closest('button');if(b)act(+b.dataset.i,flagMode)};
 grid.oncontextmenu=e=>{const b=e.target.closest('button');if(b){e.preventDefault();act(+b.dataset.i,true)}};
 $('.seg',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;lv=b.dataset.l;$$('.seg button',W.body).forEach(x=>x.classList.toggle('on',x===b));reset()};
 $('.fm',W.body).onclick=e=>{flagMode=!flagMode;e.currentTarget.textContent='⚑ Flag: '+(flagMode?'on':'off')};
 W.onClose=()=>clearInterval(tick);reset();
}};

const mcpP=window.claude?.use?.('mcp')??Promise.resolve(null);
async function fc(tool,input){if(settings.conn?.Firecrawl===false)throw {message:'The web is turned off in Settings › Privacy.'};if(!navigator.onLine)throw {message:'You are offline. The web needs the internet.'};const m=await mcpP.catch(()=>null);if(!m)throw {message:'The web is not reachable here. It uses your Firecrawl connector, which needs the Claude app or claude.ai.'};
 try{return await m.callTool('Firecrawl',tool,{objective:'Show web content inside the Claude OS desktop for the user',...input})}
 catch(e){const c=e?.code;throw {message:c==='server_not_connected'||c==='server_not_found'?'Connect the Firecrawl connector in Claude settings to use the web here.':c==='needs_reauth'?'Sign in to Firecrawl again in Claude settings, then try again.':['not_granted','consent_required','approval_required'].includes(c)?'Allow the Firecrawl connector when Claude OS asks, then try again.':c==='rate_limited'?'Too many web requests just now. Try again in a minute.':(e?.message||'The web request failed.')}}}
function fcParts(r){const out=[];const push=v=>{if(v==null)return;if(typeof v==='string'){const t=v.trim();if(/^[\[{]/.test(t)){try{out.push(JSON.parse(t));return}catch(e){}}out.push(v)}else out.push(v)};
 push(r?.structuredContent);push(r?.payload);(r?.content||r?.result?.content||[]).forEach(c=>push(c?.text??c?.resource?.text));return out}
function fcMarkdown(r){for(const v of fcParts(r)){if(typeof v==='string'&&v.trim())return v;const md=v?.markdown??v?.data?.markdown??(Array.isArray(v?.data)?v.data[0]?.markdown:null);if(typeof md==='string'&&md.trim())return md}return ''}
function fcTitle(r){for(const v of fcParts(r)){const t=v?.metadata?.title??v?.data?.metadata?.title;if(t)return String(t)}return ''}
function fcResults(r){const found=[];const walk=(v,d)=>{if(!v||d>6)return;if(Array.isArray(v))v.forEach(x=>{if(x&&typeof x==='object'&&typeof x.url==='string'&&/^https:\/\//.test(x.url))found.push({title:String(x.title||x.url).slice(0,160),url:x.url,desc:String(x.description||x.snippet||'').slice(0,260)});else walk(x,d+1)});else if(typeof v==='object')Object.values(v).forEach(x=>walk(x,d+1))};
 fcParts(r).forEach(v=>walk(v,0));const seen=new Set();return found.filter(x=>!seen.has(x.url)&&seen.add(x.url)).slice(0,10)}
const isUrl=v=>/^https?:\/\/\S+$/i.test(v)||/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v);
async function readPage(url){url=/^https?:\/\//i.test(url)?url:'https://'+url;const r=await fc('firecrawl_scrape',{url,formats:['markdown'],onlyMainContent:true,maxAge:3600000});const md=fcMarkdown(r);if(!md)throw {message:'That page came back empty.'};return {url,title:fcTitle(r)||url,md}}
async function webSearch(q){const r=await fc('firecrawl_search',{query:String(q).slice(0,300),limit:8,sources:['web'],lane:'instant'});return fcResults(r)}
const WXE=d=>{d=String(d||'').toLowerCase();return /thunder/.test(d)?'⛈️':/snow|sleet|ice/.test(d)?'❄️':/rain|drizzle|shower/.test(d)?'🌧️':/fog|mist|haze/.test(d)?'🌫️':/overcast|cloud/.test(d)?(/partly/.test(d)?'⛅':'☁️'):/sun|clear/.test(d)?'☀️':'🌤️'};
async function getWeather(city){city=String(city||'').trim();if(!city)throw {message:'Type a city first.'};
 const r=await fc('firecrawl_scrape',{url:'https://wttr.in/'+encodeURIComponent(city)+'?format=j1',formats:['markdown'],maxAge:1800000});
 let t=fcMarkdown(r).replace(/^```\w*\s*|```\s*$/g,'').trim();let j=null;for(const v of fcParts(r))if(v?.current_condition){j=v;break}
 if(!j){try{j=JSON.parse(t)}catch(e){}}if(!j?.current_condition)throw {message:'No weather found for '+city+'.'};
 const c=j.current_condition[0],a=j.nearest_area?.[0];
 const w={city,place:[a?.areaName?.[0]?.value,a?.country?.[0]?.value].filter(Boolean).join(', ')||city,at:Date.now(),
  now:{c:+c.temp_C,f:+c.temp_F,fc:+c.FeelsLikeC,ff:+c.FeelsLikeF,desc:c.weatherDesc?.[0]?.value||'',hum:+c.humidity,wind:+c.windspeedKmph},
  days:(j.weather||[]).slice(0,3).map(d=>({date:d.date,maxC:+d.maxtempC,minC:+d.mintempC,maxF:+d.maxtempF,minF:+d.mintempF,desc:d.hourly?.[4]?.weatherDesc?.[0]?.value||'',hours:(d.hourly||[]).map(h=>({t:+h.time/100,c:+h.tempC,f:+h.tempF,desc:h.weatherDesc?.[0]?.value||'',rain:+h.chanceofrain||0}))}))};
 put({id:'weather',type:'weather',...w});return w}
APPS.weather={id:'weather',name:'Weather',icon:'weather',bg:'#2f8fd9',w:560,h:600,render(W){
 W.body.innerHTML=`<form class="tb"><input class="inp cy" placeholder="City, like Kolkata" aria-label="City" style="flex:1" value="${esc(settings.city)}"><button class="btn pri">Show</button><div class="seg un"><button type="button" data-u="C">°C</button><button type="button" data-u="F">°F</button></div></form><div class="wx"></div>`;
 const box=$('.wx',W.body),cy=$('.cy',W.body);let busy=false,err='';
 const T=(c,f)=>Math.round(settings.units==='F'?f:c)+'°';
 const draw=()=>{$$('.un button',W.body).forEach(b=>b.classList.toggle('on',b.dataset.u===settings.units));
  const w=S.items.get('weather');
  if(err){box.innerHTML=`<div class="empty">${esc(err)}</div>`;return}
  if(!w||!w.now){box.innerHTML=`<div class="empty">${busy?'Checking the sky…':'Type a city to see the weather.'}</div>`;return}
  const n=w.now,h=new Date().getHours(),hrs=(w.days[0]?.hours||[]).filter(x=>x.t>=h-2).concat(w.days[1]?.hours||[]).slice(0,8);
  box.innerHTML=`<div class="now"><div class="em" style="font-size:64px">${WXE(n.desc)}</div><div><div class="deg">${T(n.c,n.f)}</div><div><b>${esc(n.desc)}</b> · feels like ${T(n.fc,n.ff)}</div></div><div></div><div class="mut" style="font-size:14px">${esc(w.place)} · humidity ${n.hum}% · wind ${n.wind} km/h</div></div>
   <div class="hrs">${hrs.map(x=>`<div><div class="mut">${pad(x.t)}:00</div><div style="font-size:22px">${WXE(x.desc)}</div><b>${T(x.c,x.f)}</b><div class="mut">${x.rain}% rain</div></div>`).join('')}</div>
   <div class="days">${w.days.map((d,i)=>`<div class="day1"><b>${i?esc(parseYmd(d.date).toLocaleDateString([], {weekday:'long'})):'Today'}</b><div class="em">${WXE(d.desc)}</div><div>${T(d.maxC,d.maxF)} <span class="mut">${T(d.minC,d.minF)}</span></div><small class="mut">${esc(d.desc)}</small></div>`).join('')}</div>
   <div class="row"><small class="mut">${busy?'Updating…':'Updated '+esc(new Date(w.at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}))+' from wttr.in through your Firecrawl connector.'}</small><button class="btn" data-ask type="button">✦ What should I wear?</button></div>`};
 const load=async()=>{const c=cy.value.trim();if(!c||busy)return;busy=true;err='';draw();try{settings.city=c;saveSettings();await getWeather(c)}catch(e){err=errText(e)}busy=false;draw()};
 $('form',W.body).onsubmit=e=>{e.preventDefault();load()};
 $('.un',W.body).onclick=e=>{const b=e.target.closest('button');if(b){settings.units=b.dataset.u;saveSettings();draw()}};
 box.onclick=e=>{if(e.target.closest('[data-ask]'))openApp('claude',{prompt:'Look at the weather in the Weather app and tell me briefly what to wear and whether to take an umbrella today.'})};
 W.ctx=()=>{const w=S.items.get('weather');return w?.now?`Weather in ${w.place}: ${w.now.c}°C, ${w.now.desc}, feels like ${w.now.fc}°C. Next days: ${w.days.map(d=>d.date+' '+d.minC+'–'+d.maxC+'°C '+d.desc).join('; ')}`:'No weather loaded'};
 on(W,draw);draw();const w=S.items.get('weather');if(settings.city&&(!w||Date.now()-w.at>1800000))load();
}};
APPS.browser={id:'browser',name:'Browser',icon:'browser',bg:'#1d7a7a',w:860,h:620,render(W,args){
 let hist=[],hi=-1,cur=null,busy=false;
 W.body.innerHTML=`<form class="tb"><button type="button" class="btn bk" aria-label="Back">‹</button><button type="button" class="btn fw" aria-label="Forward">›</button><input class="inp ad" placeholder="Search the web or type an address" aria-label="Address" style="flex:1"><button class="btn pri">Go</button><button type="button" class="btn sm">✦ Summarize</button></form><div class="brw"><div class="res"><div class="empty">Search the web or open a page. Pages open in a clean reading view.<br><small>This uses your Firecrawl connector, and each page or search uses its credits.</small></div></div></div>`;
 const ad=$('.ad',W.body),view=$('.brw',W.body);
 const show=html=>{view.innerHTML=html;view.firstElementChild&&(view.firstElementChild.scrollTop=0)};
 const render=()=>{$('.bk',W.body).disabled=hi<=0;$('.fw',W.body).disabled=hi>=hist.length-1;$('.sm',W.body).disabled=!cur||cur.kind!=='page';
  if(!cur)return;ad.value=cur.kind==='page'?cur.url:cur.q;W.title(cur.kind==='page'?cur.title:'Search: '+cur.q);
  if(cur.kind==='search')show(`<div class="res">${cur.items.length?cur.items.map(x=>`<a href="${esc(x.url)}" data-go="${esc(x.url)}"><b>${esc(x.title)}</b><small>${esc(x.url)}</small><span>${esc(x.desc)}</span></a>`).join(''):'<div class="empty">No results.</div>'}</div>`);
  else show(`<div class="md"><p class="mut" style="font-size:13px"><a href="${esc(cur.url)}" target="_blank" rel="noopener">${esc(cur.url)}</a> · open in your own browser</p>${mdRender(cur.md.replace(/!\[[^\]]*\]\([^)]*\)/g,'').slice(0,120000))}</div>`)};
 const go=async(v,push=true)=>{v=String(v||'').trim();if(!v||busy)return;busy=true;show(`<div class="empty">${isUrl(v)?'Opening '+esc(v)+'…':'Searching for '+esc(v)+'…'}</div>`);
  try{const page=isUrl(v)?{kind:'page',...await readPage(v)}:{kind:'search',q:v,items:await webSearch(v)};cur=page;if(push){hist=hist.slice(0,hi+1);hist.push(page);hi=hist.length-1}render()}
  catch(e){show(`<div class="empty">${esc(errText(e))}</div>`)}busy=false};
 $('form',W.body).onsubmit=e=>{e.preventDefault();go(ad.value)};
 $('.bk',W.body).onclick=()=>{if(hi>0){cur=hist[--hi];render()}};
 $('.fw',W.body).onclick=()=>{if(hi<hist.length-1){cur=hist[++hi];render()}};
 view.onclick=e=>{const a=e.target.closest('a');if(!a||a.closest('p.mut'))return;const u=a.dataset.go||a.getAttribute('href');if(/^https:\/\//.test(u||'')){e.preventDefault();go(u)}};
 $('.sm',W.body).onclick=()=>{if(cur?.kind==='page')openApp('claude',{prompt:'Summarize the page open in my Browser in a few short points.'})};
 W.ctx=()=>cur?.kind==='page'?`Web page "${cur.title}" (${cur.url}):\n${cur.md}`:cur?`Search results for "${cur.q}": ${cur.items.map(x=>x.title+' '+x.url).join('; ')}`:'Empty browser';
 W.onArgs=a=>{if(a?.url)go(a.url);else if(a?.q)go(a.q)};
 render();W.onArgs(args);setTimeout(()=>ad.focus(),50);
}};
const MUSIC={tracks:[],i:-1,el:null,an:null};
function musicEl(){if(MUSIC.el)return MUSIC.el;const a=new Audio();a.preload='metadata';MUSIC.el=a;
 a.onended=()=>{if(MUSIC.i<MUSIC.tracks.length-1)playTrack(MUSIC.i+1);else changed()};a.onplay=a.onpause=()=>changed();
 try{const c=audio(),src=c.createMediaElementSource(a);MUSIC.an=c.createAnalyser();MUSIC.an.fftSize=64;src.connect(MUSIC.an);MUSIC.an.connect(c.destination)}catch(e){}
 return a}
function playTrack(i){const t=MUSIC.tracks[i];if(!t)return;const a=musicEl();MUSIC.i=i;a.src=t.url;a.play().catch(()=>{});changed()}
APPS.music={id:'music',name:'Music',icon:'music',bg:'#d6416b',w:520,h:600,render(W){
 W.body.innerHTML=`<div class="mus"><div class="np"><div class="art">${SVG.music}</div><b class="tn" style="font-size:18px">Nothing playing</b><div class="ctl"><button class="btn pv" aria-label="Previous">⏮</button><button class="btn pri pp" aria-label="Play or pause">▶</button><button class="btn nx" aria-label="Next">⏭</button></div><input type="range" class="sk" min="0" max="1000" value="0" aria-label="Position"><div class="mut tm" style="font-size:13px;font-variant-numeric:tabular-nums">0:00 / 0:00</div><div class="viz">${'<i></i>'.repeat(20)}</div></div><ol></ol><div class="tb" style="border-top:1px solid var(--line);border-bottom:0;justify-content:space-between"><label class="btn" style="display:inline-flex;align-items:center">Add music<input type="file" accept="audio/*" multiple hidden class="fi"></label><span class="mut" style="font-size:12px">Songs play from your computer and aren't saved, so add them again next time.</span></div></div>`;
 const ol=$('ol',W.body),a=musicEl(),sk=$('.sk',W.body);let raf,seeking=false;
 const fm=x=>isFinite(x)?Math.floor(x/60)+':'+pad(Math.floor(x%60)):'0:00';
 const draw=()=>{const t=MUSIC.tracks[MUSIC.i];$('.tn',W.body).textContent=t?t.name:'Nothing playing';$('.pp',W.body).textContent=a.paused?'▶':'⏸';
  ol.innerHTML=MUSIC.tracks.map((x,i)=>`<li><button data-i="${i}" class="${i===MUSIC.i?'on':''}"><span class="mut">${i+1}</span>${esc(x.name)}</button></li>`).join('')||'<li class="empty">Add songs from your computer, or drop them here.</li>'};
 const add=fs=>{let n=0;[...fs].forEach(f=>{if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|aac|wav|ogg|flac|opus)$/i.test(f.name))return;MUSIC.tracks.push({name:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)});n++});if(n&&MUSIC.i<0)playTrack(0);changed()};
 $('.fi',W.body).onchange=e=>{add(e.target.files);e.target.value=''};
 W.body.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});W.body.addEventListener('drop',e=>{if(e.dataTransfer.files?.length){e.preventDefault();add(e.dataTransfer.files)}});
 ol.onclick=e=>{const b=e.target.closest('button');if(b)playTrack(+b.dataset.i)};
 $('.pp',W.body).onclick=()=>{if(MUSIC.i<0){if(MUSIC.tracks.length)playTrack(0);return}audio();a.paused?a.play().catch(()=>{}):a.pause()};
 $('.pv',W.body).onclick=()=>{if(a.currentTime>3)a.currentTime=0;else if(MUSIC.i>0)playTrack(MUSIC.i-1)};
 $('.nx',W.body).onclick=()=>{if(MUSIC.i<MUSIC.tracks.length-1)playTrack(MUSIC.i+1)};
 sk.oninput=()=>{seeking=true};sk.onchange=()=>{if(isFinite(a.duration))a.currentTime=sk.value/1000*a.duration;seeking=false};
 const bars=$$('.viz i',W.body);
 const loop=()=>{if(!seeking&&isFinite(a.duration))sk.value=a.currentTime/a.duration*1000;$('.tm',W.body).textContent=fm(a.currentTime)+' / '+fm(a.duration);
  if(MUSIC.an&&!a.paused){const d=new Uint8Array(MUSIC.an.frequencyBinCount);MUSIC.an.getByteFrequencyData(d);bars.forEach((b,i)=>b.style.height=(4+d[i+1]/255*44)+'px')}else bars.forEach(b=>b.style.height='4px');
  raf=a.paused?setTimeout(()=>requestAnimationFrame(loop),400):requestAnimationFrame(loop)};
 loop();const pc=W.onClose;W.onClose=()=>{cancelAnimationFrame(raf);clearTimeout(raf);pc?.()};
 W.ctx=()=>`Music: ${MUSIC.tracks.length} songs added${MUSIC.tracks[MUSIC.i]?', now playing '+MUSIC.tracks[MUSIC.i].name+(a.paused?' (paused)':''):''}`;
 on(W,draw);draw();
}};
const PHOTO_RE=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function dataBlob(d){const [h,b]=d.split(',');const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:h.slice(5,h.indexOf(';'))})}
async function shrink(file,max,limit){const bm=await createImageBitmap(file);const sc=Math.min(1,max/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close?.();
 let q=.82,d=c.toDataURL('image/jpeg',q);while(d.length>limit&&q>.35){q-=.12;d=c.toDataURL('image/jpeg',q)}return d}
async function tagPhoto(id){const p=S.items.get(id);if(!p)return;const s=await getSample();const lim=await s.limits?.();if(lim&&!lim.images)throw {message:'Claude cannot look at pictures in this view.'};
 const r=await s('Look at this photo. Answer with JSON only: {"caption": one short friendly sentence, "tags": 3 to 8 lowercase single-word tags}.',{images:[dataBlob(p.data)],modelTier:settings.tier});
 let j={};try{j=JSON.parse(String(r.text).replace(/^[^{]*/,'').replace(/[^}]*$/,''))}catch(e){}
 const c=S.items.get(id);if(c)put({...c,caption:String(j.caption||'').slice(0,200),tags:(Array.isArray(j.tags)?j.tags:[]).map(x=>String(x).toLowerCase().slice(0,24)).slice(0,8)})}
APPS.photos={id:'photos',name:'Photos',icon:'photos',bg:'#e04a3a',w:780,h:580,render(W){
 let open=null,armed=false,busy=false;
 W.body.innerHTML=`<div class="tb"><label class="btn pri" style="display:inline-flex;align-items:center">Add photos<input type="file" accept="image/*" multiple hidden class="fi"></label><input class="inp q" placeholder="Search by tag or caption" aria-label="Search photos" style="flex:1;min-width:120px"><span class="mut cnt" style="font-size:13px"></span></div><div style="flex:1;position:relative;display:flex;overflow:hidden"><div class="pho"></div></div>`;
 const grid=$('.pho',W.body),q=$('.q',W.body),host=grid.parentNode;
 const list=()=>all('photo').filter(p=>PHOTO_RE.test(p.data||'')).sort((a,b)=>(b.created||0)-(a.created||0));
 const draw=()=>{const ql=q.value.trim().toLowerCase();const ps=list().filter(p=>!ql||[p.name,p.caption,...(p.tags||[])].join(' ').toLowerCase().includes(ql));
  $('.cnt',W.body).textContent=list().length?list().length+' photos':'';
  grid.innerHTML=ps.map(p=>`<button data-id="${esc(p.id)}" aria-label="${esc(p.caption||p.name)}"><img alt="" src="${p.data}"></button>`).join('')||`<div class="empty" style="grid-column:1/-1">${ql?'No photos match.':'Add photos from your computer or drop them here. Claude can describe and tag them.'}</div>`;
  $('.pv1',host)?.remove();const p=open&&S.items.get(open);if(!p){open=null;return}
  const v=el('div','pv1');v.innerHTML=`<div class="tb"><button class="btn bk">‹ All photos</button><span style="flex:1"></span><button class="btn ai" ${busy?'disabled':''}>${busy?'Claude is looking…':'✦ Describe and tag'}</button><button class="btn wp">Use as wallpaper</button><button class="btn dl">${armed?'Delete?':'Delete'}</button></div><div class="im"><img alt="${esc(p.caption||p.name)}" src="${p.data}"></div><div style="padding:10px 14px;display:grid;gap:6px"><b>${esc(p.caption||p.name)}</b><div class="tags">${(p.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div></div>`;host.append(v)};
 const add=async fs=>{let n=0;for(const f of fs){if(!/^image\//.test(f.type))continue;try{const d=await shrink(f,1400,420000);if(PHOTO_RE.test(d)){const p=put({id:newId('p'),type:'photo',name:String(f.name).slice(0,80),data:d,tags:[],caption:'',created:Date.now()});n++;tagPhoto(p.id).catch(()=>{})}}catch(e){toast(f.name+' could not be read.',APPS.photos)}}if(n)toast(`Added ${n} photo${n===1?'':'s'}. Claude is tagging them.`,APPS.photos)};
 $('.fi',W.body).onchange=e=>{add([...e.target.files]);e.target.value=''};
 W.body.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});W.body.addEventListener('drop',e=>{if(e.dataTransfer.files?.length){e.preventDefault();add([...e.dataTransfer.files])}});
 grid.onclick=e=>{const b=e.target.closest('button[data-id]');if(b){open=b.dataset.id;armed=false;draw()}};
 host.addEventListener('click',async e=>{const p=open&&S.items.get(open);if(!p||!e.target.closest('.pv1'))return;
  if(e.target.closest('.bk')){open=null;draw()}
  if(e.target.closest('.wp')){put({id:'wallpaper',type:'wallpaper',data:p.data,name:p.name});settings.wall='Custom';saveSettings();toast('Wallpaper changed.',APPS.photos)}
  if(e.target.closest('.dl')){if(!armed){armed=true;draw();return}armed=false;open=null;remove(p.id)}
  if(e.target.closest('.ai')&&!busy){busy=true;draw();try{await tagPhoto(p.id)}catch(err){toast(errText(err),APPS.photos)}busy=false;draw()}});
 q.oninput=draw;
 W.ctx=()=>{const p=open&&S.items.get(open);return p?`Photo "${p.name}": ${p.caption} [${(p.tags||[]).join(', ')}]`:`Photos: ${list().length}`};
 on(W,draw);draw();
}};
const BUILD_RULES=`Rules: one self-contained HTML document with inline <style> and <script>. No external URLs, CDNs, web fonts, remote images, fetch or other network use. Never use alert(), confirm() or prompt(). It must fill any window size (use 100% width and height, no fixed page widths, it may be as small as 320px wide) and look polished: system-ui font, generous spacing, rounded corners, and good light and dark colours via prefers-color-scheme. To keep data between visits call OS.load() (returns the saved value or null) and OS.save(value) (JSON, under 50 KB); save after every change. OS.notify(text) shows a desktop notification. If the app needs AI, use await OS.ask(prompt) which returns Claude's answer as text (the user is asked to allow it once). Other async helpers: OS.files.list(), OS.files.read(name), OS.files.write(name,text), OS.tasks.list(), OS.tasks.add(title), OS.open(appId), and OS.theme() returns {dark, accent}. Keep the code compact.`;
async function buildApp(desc,prev){
 const s=await getSample();
 const r=await s(`${prev?`Here is an existing mini-app called "${prev.name}":\n${String(prev.html).slice(0,60000)}\n\nChange it as follows: ${desc}`:`Build a small app for Claude OS: ${desc}`}\n\n${BUILD_RULES}\n\nAnswer in exactly this format, with nothing else:\nNAME: <short app name, at most 24 characters>\nCOLOR: <a hex colour for its icon, like #2f7ae5>\n\`\`\`html\n<the whole document>\n\`\`\``,{modelTier:'complex'});
 const t=String(r.text||'');
 const html=((t.match(/```html\s*([\s\S]*?)```/i)||t.match(/```html\s*([\s\S]*)$/i)||t.match(/```\s*([\s\S]*?)```/)||[])[1]||(/<(html|body|div|script)/i.test(t)?t:'')).trim();
 if(!html)throw new Error('Claude did not send back an app. Try describing it a little differently.');
 const name=((t.match(/NAME:\s*(.+)/)||[])[1]||prev?.name||'My app').replace(/[*`]/g,'').trim().slice(0,24);
 const color=(t.match(/COLOR:\s*(#[0-9a-f]{6})\b/i)||[])[1]||prev?.color||ACCENTS[Math.random()*ACCENTS.length|0];
 return put({...(prev||{id:newId('a'),type:'miniapp',data:null,created:Date.now()}),name,color,desc:(prev?prev.desc+' · ':'')+String(desc).slice(0,400),html});
}
const miniApp=m=>({id:'mini:'+m.id,name:m.name,icon:'store',bg:/^#[0-9a-f]{6}$/i.test(m.color||'')?m.color:'#0f8a8a'});
const appOf=k=>APPS[k]&&k!=='mini'?APPS[k]:String(k).startsWith('mini:')&&S.items.get(String(k).slice(5))?.type==='miniapp'?miniApp(S.items.get(String(k).slice(5))):null;
const SUGGEST=['A habit tracker with streaks and a weekly grid','A flashcard deck for learning Spanish words','A split-the-bill calculator for friends','A pomodoro timer with daily stats','A dice roller and coin flipper','A packing list for trips with categories','A simple drum machine','A typing speed test'];
APPS.store={id:'store',name:'App Store',icon:'store',bg:'#0f8a8a',w:780,h:600,render(W){
 let busy=false,editing=null,armed=null,sharing=null;
 W.body.innerHTML=`<div class="store"><div class="card"><b style="font-size:20px">Make an app</b><div class="mut" style="font-size:14px">Describe what you want. Claude builds it and installs it here, and it keeps its own data.</div><textarea class="ds" aria-label="Describe your app" placeholder="A habit tracker with a streak counter and a weekly grid…"></textarea><div class="row"><div class="chips sug" style="justify-content:flex-start;flex:1"></div><button class="btn pri go">✦ Build it</button></div><div class="mut st" aria-live="polite" style="font-size:14px"></div></div><details class="card"><summary><b>Install a shared app</b></summary><div class="mut" style="font-size:14px">Paste a code that a friend shared from their Claude OS.</div><textarea class="inp sc" aria-label="Share code" placeholder="CLAUDEOS-APP:…" style="min-height:70px"></textarea><div class="row"><span class="mut sst" style="font-size:13px"></span><button class="btn pri sinst">Install</button></div></details><div class="row"><b>Your apps</b><span class="mut cnt" style="font-size:13px"></span></div><div class="apps"></div></div>`;
 const ds=$('.ds',W.body),st=$('.st',W.body),box=$('.apps',W.body),go=$('.go',W.body);
 SUGGEST.sort(()=>Math.random()-.5).slice(0,4).forEach(x=>{const b=el('button',null,x);b.type='button';b.onclick=()=>{ds.value=x;ds.focus()};$('.sug',W.body).append(b)});
 const draw=()=>{if(box.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  const as=all('miniapp').sort((a,b)=>(b.created||0)-(a.created||0));$('.cnt',W.body).textContent=as.length?as.length+' installed':'';
  box.innerHTML=as.map(a=>{const inD=dockIds().includes('mini:'+a.id);return `<div class="appc" data-id="${esc(a.id)}"><div class="h">${tile(miniApp(a))}<b>${esc(a.name)}</b></div><p>${esc(a.desc||'')}</p>${editing===a.id?`<form><input class="inp" placeholder="What should change?" aria-label="Change to make" style="flex:1"><button class="btn pri">Apply</button></form>`:''}${sharing===a.id?`<div class="share"><span class="mut" style="font-size:13px">Anyone with Claude OS can paste this code under Install a shared app. It runs in its own sandbox there.</span><textarea class="inp" readonly aria-label="Share code">${esc(shareCode(a))}</textarea><div class="b"><button class="btn cp">Copy code</button><button class="btn dl">Download .html</button><button class="btn em">Email it</button></div></div>`:''}<div class="b"><button class="btn pri op">Open</button><button class="btn ed">Change</button><button class="btn dk">${inD?'Unpin':'Pin to dock'}</button><button class="btn sh">${sharing===a.id?'Hide share':'Share'}</button><button class="btn rm">${armed===a.id?'Remove?':'Remove'}</button></div></div>`}).join('')||'<div class="mut" style="padding:8px 2px">No apps yet. Describe one above, or ask Claude in chat to build one.</div>';
  if(editing)setTimeout(()=>$('.appc form input',box)?.focus(),20)};
 const build=async(desc,prev)=>{if(busy)return;busy=true;go.disabled=true;st.textContent=prev?'Claude is changing '+prev.name+'…':'Claude is building your app. This can take a minute…';
  try{const a=await buildApp(desc,prev);st.textContent=(prev?'Updated ':'Installed ')+a.name+'.';if(!prev)ds.value='';editing=null;openApp('mini:'+a.id)}catch(e){st.textContent=errText(e)}
  busy=false;go.disabled=false;draw()};
 go.onclick=()=>{const v=ds.value.trim();if(v)build(v)};
 $('.sinst',W.body).onclick=()=>{try{const a=installCode($('.sc',W.body).value);$('.sc',W.body).value='';$('.sst',W.body).textContent='Installed '+a.name+'.';draw();openApp('mini:'+a.id)}catch(e){$('.sst',W.body).textContent=e.message}};
 ds.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();go.click()}};
 box.onclick=e=>{const c=e.target.closest('.appc');if(!c)return;const a=S.items.get(c.dataset.id);if(!a)return;
  if(e.target.closest('.op'))openApp('mini:'+a.id);
  if(e.target.closest('.ed')){editing=editing===a.id?null:a.id;draw()}
  if(e.target.closest('.sh')){sharing=sharing===a.id?null:a.id;draw()}
  if(e.target.closest('.cp')){const ta=$('.share textarea',c);ta.select();(navigator.clipboard?.writeText(ta.value)||Promise.reject()).then(()=>toast('Share code copied.',APPS.store)).catch(()=>{try{document.execCommand('copy');toast('Share code copied.',APPS.store)}catch(x){toast('Select the code and copy it.',APPS.store)}})}
  if(e.target.closest('.dl'))saveDownload(safeName(a.name)+'.html',standaloneApp(a)).catch(x=>toast(x.message,APPS.store));
  if(e.target.closest('.em'))openApp('mail',{compose:{subject:'Try my app: '+a.name,body:`I made an app called ${a.name} in Claude OS. Open the attached file in a browser, or paste this code into Claude OS › App Store › Install a shared app:\n\n${shareCode(a)}\n`,att:{filename:safeName(a.name)+'.html',mimeType:'text/html',content:b64u(standaloneApp(a))}}});
  if(e.target.closest('.dk')){const x=[...dockIds()],k='mini:'+a.id,i=x.indexOf(k);i<0?x.push(k):x.splice(i,1);settings.dock=x;saveSettings()}
  if(e.target.closest('.rm')){if(armed!==a.id){armed=a.id;draw();return}armed=null;const k='mini:'+a.id;if(dockIds().includes(k)){settings.dock=dockIds().filter(x=>x!==k);saveSettings()}remove(a.id)}};
 box.onsubmit=e=>{e.preventDefault();const c=e.target.closest('.appc'),v=$('input',e.target).value.trim();const a=c&&S.items.get(c.dataset.id);if(a&&v)build(v,a)};
 on(W,draw);draw();
}};
APPS.mini={id:'mini',name:'App',icon:'store',bg:'#0f8a8a',w:640,h:540,multi:true,render(W,args){
 const id=args.appId;let html=null,t;
 const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts allow-forms');fr.title='App';
 const wrap=el('div','mini');wrap.append(fr);W.body.append(wrap);
 const load=()=>{const m=S.items.get(id);if(!m||m.type!=='miniapp'){closeWin(W);return}W.title(m.name);if(m.html===html)return;html=m.html;
  const boot=miniBoot(m);
  fr.srcdoc=/<head[^>]*>/i.test(html)?html.replace(/<head[^>]*>/i,x=>x+boot):boot+html};
 const onMsg=e=>{if(e.source!==fr.contentWindow||!e.data||e.data.__cos!==1)return;const m=S.items.get(id);if(!m)return;
  if(e.data.req){miniReq(m,e.data,fr);return}
  if('save' in e.data){const j=JSON.stringify(e.data.save)||'';if(j.length>60000){toast(m.name+' tried to save more than 50 KB, so it was not saved.',APPS.store);return}clearTimeout(t);t=setTimeout(()=>{const c=S.items.get(id);if(c)put({...c,data:e.data.save})},400)}
  if(e.data.notify)toast(e.data.notify,miniApp(m),m.name)};
 addEventListener('message',onMsg);
 W.ctx=()=>{const m=S.items.get(id);return `Mini-app "${m?.name}", built from: ${m?.desc}`};
 const pc=W.onClose;W.onClose=()=>{removeEventListener('message',onMsg);pc?.()};
 on(W,load);load();
}};
const noteTitle=n=>(String(n.body||'').split('\n').find(l=>l.trim())||'New note').replace(/^#+\s*/,'').trim().slice(0,80)||'New note';
function mdRender(src){
 const inl=t=>t.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>').replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\[ \]/g,'☐').replace(/\[x\]/gi,'☑');
 let h='',list=null,code=false;const close=()=>{if(list){h+=`</${list}>`;list=null}};
 for(const raw of esc(src).split('\n')){
  if(/^```/.test(raw)){close();h+=code?'</code></pre>':'<pre><code>';code=!code;continue}
  if(code){h+=raw+'\n';continue}
  let m;
  if(m=raw.match(/^(#{1,3})\s+(.*)/)){close();h+=`<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`}
  else if(m=raw.match(/^\s*[-*]\s+(.*)/)){if(list!=='ul'){close();h+='<ul>';list='ul'}h+=`<li>${inl(m[1])}</li>`}
  else if(m=raw.match(/^\s*\d+[.)]\s+(.*)/)){if(list!=='ol'){close();h+='<ol>';list='ol'}h+=`<li>${inl(m[1])}</li>`}
  else if(m=raw.match(/^&gt;\s?(.*)/)){close();h+=`<blockquote>${inl(m[1])}</blockquote>`}
  else if(!raw.trim())close();
  else{close();h+=`<p>${inl(raw)}</p>`}
 }
 close();if(code)h+='</code></pre>';return h||'<p class="mut">Nothing here yet.</p>';
}
APPS.notes={id:'notes',name:'Notes',icon:'notes',bg:'#e0a020',w:780,h:540,render(W,args){
 let cur=args.noteId||null,mode='edit',armed=false,t;
 W.body.innerHTML=`<div class="notes"><nav><input class="inp nq" placeholder="Search notes" aria-label="Search notes"><button class="btn pri nn">New note</button><div class="nl"></div></nav><div class="nmain"><div class="tb"><div class="seg"><button data-m="edit" class="on">Write</button><button data-m="view">Preview</button></div><select class="btn ai" aria-label="Ask Claude"><option value="">✦ Claude</option><option>Tidy up formatting</option><option>Summarize</option><option>Continue writing</option><option>Turn into tasks</option></select><span class="ed-st" style="flex:1"></span><button class="btn histb">History</button><button class="ib dl">Delete</button></div><textarea class="ed" placeholder="# Title&#10;&#10;Write in Markdown: # headings, - lists, **bold**, [ ] checkboxes" aria-label="Note"></textarea><div class="md" hidden></div></div></div>`;
 const nl=$('.nl',W.body),ta=$('.ed',W.body),md=$('.md',W.body),st=$('.ed-st',W.body),nq=$('.nq',W.body),ai=$('.ai',W.body);
 const list=()=>all('note').sort((a,b)=>(b.updated||0)-(a.updated||0));
 const save=()=>{const n=S.items.get(cur);if(n&&n.body!==ta.value)put({...n,body:ta.value});st.textContent='Saved'};
 const show=()=>{const n=cur&&S.items.get(cur);const has=!!n;ta.hidden=!has||mode!=='edit';md.hidden=!has||mode!=='view';$('.dl',W.body).hidden=ai.hidden=!has;
  if(!has){st.textContent=list().length?'Pick a note':'No notes yet. Make one, or ask Claude to.';st.dataset.empty=1;return}
  if(st.dataset.empty){st.textContent='';delete st.dataset.empty}
  if(document.activeElement!==ta&&ta.value!==n.body)ta.value=n.body||'';if(mode==='view')md.innerHTML=mdRender(ta.value);W.title('Notes · '+noteTitle({body:ta.value}))};
 const draw=()=>{const q=nq.value.trim().toLowerCase();const ns=list().filter(n=>!q||String(n.body||'').toLowerCase().includes(q));
  if(!cur||!S.items.has(cur))cur=ns[0]?.id||null;
  nl.innerHTML=ns.map(n=>`<button data-id="${esc(n.id)}" class="${n.id===cur?'on':''}">${esc(noteTitle(n))}<small>${esc(new Date(n.updated||0).toLocaleDateString([], {month:'short',day:'numeric'}))} · ${esc(String(n.body||'').split('\n').filter(l=>l.trim()).slice(1).join(' ').slice(0,60)||'No more text')}</small></button>`).join('')||'<div class="mut" style="padding:8px;font-size:13px">No notes.</div>';
  show()};
 const pick=id=>{if(t){clearTimeout(t);t=null;save()}cur=id;armed=false;$('.dl',W.body).textContent='Delete';ta.value=S.items.get(id)?.body||'';draw()};
 nl.onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.id)};
 $('.nn',W.body).onclick=()=>{const n=put({id:newId('n'),type:'note',body:'# New note\n\n'});mode='edit';$$('.seg button',W.body).forEach(x=>x.classList.toggle('on',x.dataset.m==='edit'));pick(n.id);ta.focus();ta.setSelectionRange(2,10)};
 ta.oninput=()=>{st.textContent='Editing…';clearTimeout(t);t=setTimeout(()=>{t=null;save()},500)};
 $('.seg',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;$$('.seg button',W.body).forEach(x=>x.classList.toggle('on',x===b));show()};
 $('.dl',W.body).onclick=e=>{if(!armed){armed=true;e.currentTarget.textContent='Delete note?';return}armed=false;e.currentTarget.textContent='Delete';const id=cur;cur=null;remove(id)};
 nq.oninput=draw;
 ai.onchange=async()=>{const act=ai.value;ai.value='';if(!act||!cur)return;const src=ta.value;if(!src.trim()&&act!=='Continue writing')return;ai.disabled=true;st.textContent='Claude is working…';
  try{if(act==='Turn into tasks'){const v=await askJSON(`Extract the concrete to-do items from this note. Answer with a JSON array of short task titles, at most 15.\n\nNote:\n${src}`);const arr=(Array.isArray(v)?v:[]).filter(x=>typeof x==='string').slice(0,15);arr.forEach((x,i)=>put({id:newId('t'),type:'task',title:x.slice(0,200),done:false,due:'',created:Date.now()+i}));st.textContent=`Added ${arr.length} tasks`}
   else{const s=await getSample();const r=await s(`Task: ${act}.${act==='Tidy up formatting'?' Keep every fact, improve the Markdown structure (headings, lists).':''}${act==='Summarize'?' Write a short summary of a few Markdown bullet points.':''}\nReturn only the resulting Markdown, with no preamble or code fences.\n\nNote:\n${src}`,{modelTier:settings.tier});const out=r.text.trim();
    ta.value=act==='Summarize'?src.replace(/\s*$/,'')+'\n\n## Summary\n'+out:act==='Continue writing'?src+(src&&!/\s$/.test(src)?' ':'')+out:out;save();show()}}
  catch(e){st.textContent=errText(e)}ai.disabled=false};
 W.ctx=()=>`Note "${noteTitle({body:ta.value})}":\n${ta.value}`;W.histId=()=>cur;
 W.onArgs=a=>{if(a?.noteId)pick(a.noteId)};
 W.onClose=()=>{if(t){clearTimeout(t);save()}};
 on(W,draw);draw();if(cur)ta.value=S.items.get(cur)?.body||'',show();
}};

function calc(expr){
 const s=String(expr).replace(/×/g,'*').replace(/÷/g,'/').replace(/\^/g,'**').replace(/,/g,'');
 if(!/^[\d+\-*/().%\s*e]*$/i.test(s))throw new Error('only numbers and + - * / ^ ( ) %');
 const v=Function('"use strict";return ('+s.replace(/(\d+(?:\.\d+)?)%/g,'($1/100)')+')')();
 if(typeof v!=='number'||!isFinite(v))throw new Error('not a number');
 return +v.toPrecision(12);
}
APPS.calc={id:'calc',name:'Calculator',icon:'calc',bg:'#c88a12',w:300,h:460,render(W){
 W.body.innerHTML=`<div style="padding:14px;display:grid;gap:10px;flex:1"><input class="inp cd" style="font-size:30px;text-align:right;padding:10px;font-weight:600" aria-label="Expression" value=""><div class="cr mut" style="text-align:right;min-height:22px"></div><div class="keys" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"></div></div>`;
 const d=$('.cd',W.body),r=$('.cr',W.body),k=$('.keys',W.body);
 const ev=()=>{try{const v=calc(d.value);r.textContent=d.value+' =';d.value=String(v)}catch(e){r.textContent=e.message}};
 'C ( ) ÷ 7 8 9 × 4 5 6 - 1 2 3 + 0 . % ='.split(' ').forEach(x=>{const b=el('button','btn'+(x==='='?' pri':''),x);b.style.minHeight='48px';b.style.fontSize='18px';b.onclick=()=>{if(x==='C'){d.value='';r.textContent=''}else if(x==='=')ev();else d.value+=x};k.append(b)});
 d.onkeydown=e=>{if(e.key==='Enter')ev()};
}};

const PAGES=[['general','General','about','#6b675f'],['profile','Profile and lock','user','#1f9d6e'],['appearance','Appearance','paint','#8a5cf6'],['storage','Storage','files','#2f7ae5'],['claude','Claude','claude','var(--acc)'],['notifications','Notifications','about','#e04a3a'],['sound','Sound','sounds','#1f9d6e'],['keys','Keyboard','term','#2b2926'],['sync','Sync and devices','browser','#2f7ae5'],['desktop','Desktop app','computer','#4a5568'],['backup','Backup and export','files','#0f8a8a']];
APPS.set={id:'set',name:'Settings',icon:'set',bg:'#6b675f',w:780,h:600,render(W,args){
 let page=args.page||'general',armed=false,est=null,bk='',pend=null;
 W.body.innerHTML=`<div class="setw"><nav>${PAGES.map(([k,l,ic,bg])=>`<button data-p="${k}">${tile({bg,icon:ic})}${l}</button>`).join('')}</nav><div class="set"></div></div>`;
 const box=$('.set',W.body),nav=$('nav',W.body);
 navigator.storage?.estimate?.().then(e=>{est=e;draw()}).catch(()=>{});
 const seg=(key,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button data-set="${key}" data-v="${v}" class="${String(settings[key])===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
 const P={...setPages27(seg),privacy:privacyPage,
  profile:()=>`<h2>Profile and lock</h2>
   <div class="card"><div class="row"><b>Your name</b><input class="inp" data-name value="${esc(settings.name)}" placeholder="Shown on the lock screen and in greetings" aria-label="Your name" maxlength="40" style="flex:1;max-width:330px"></div>
    <div class="row"><b>Avatar colour</b><div class="accs">${ACCENTS.map(a=>`<button data-av="${a}" aria-label="Avatar colour ${a}" class="${(settings.avatar||ACCENTS[0])===a?'on':''}" style="background:${a}"></button>`).join('')}</div></div></div>
   <div class="card"><div class="row"><div><b>PIN</b><div class="mut" style="font-size:13px">${settings.pin?'A PIN is set.':'No PIN yet.'} Use 4 to 8 digits.</div></div><form class="pinf" style="display:flex;gap:6px;flex-wrap:wrap"><input class="inp" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" placeholder="New PIN" aria-label="New PIN" style="width:130px" required><button class="btn pri">${settings.pin?'Change':'Set PIN'}</button>${settings.pin?'<button type="button" class="btn" data-act="rmpin">Remove</button>':''}</form></div>
    <div class="row"><b>Lock when idle</b>${seg('autolock',[[0,'Never'],[5,'5 min'],[15,'15 min'],[30,'30 min']])}</div>
    <div class="row"><b>Lock when Claude OS opens</b>${seg('lockStart',[[false,'Off'],[true,'On']])}</div>
    <div class="row"><span>Lock now (Ctrl + Alt + L)</span><button class="btn" data-act="lock">Lock</button></div>
    <p class="mut" style="margin:0;font-size:13px">The lock screen keeps your desktop private from people who can see your screen. Each person who opens Claude OS with their own Claude account already gets their own private desktop, files and chats.</p></div>`,
  general:()=>{const u=driveUsage();return `<h2>General</h2>
   <div class="card" style="grid-template-columns:auto 1fr;align-items:center;gap:16px">${tile(APPS.claude).replace('class="ico"','class="ico" style="width:64px;height:64px;border-radius:18px;background-color:var(--acc)"')}<div><b style="font-size:20px">Claude OS 2.9</b><div class="mut">A desktop where the assistant can actually do things.</div></div></div>
   <div class="card"><div class="row"><div><b>Take the tour</b><div class="mut" style="font-size:13px">A one-minute walk through the desktop.</div></div><button class="btn" data-act="tour">Start tour</button></div></div>
   <div class="card"><dl style="display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:0">
    <dt class="mut">Assistant</dt><dd style="margin:0">${sampleFn?'Claude, connected':'Claude, connects on first use'}</dd>
    <dt class="mut">Apps</dt><dd style="margin:0">${Object.keys(APPS).length}</dd>
    <dt class="mut">Drive</dt><dd style="margin:0">${fmtBytes(u.used)} used of ${fmtBytes(u.cap)}</dd>
    <dt class="mut">Sync</dt><dd style="margin:0">${esc($('#store').textContent)}</dd>
    <dt class="mut">Screen</dt><dd style="margin:0">${innerWidth} × ${innerHeight}</dd>
    <dt class="mut">Uptime</dt><dd style="margin:0">${Math.round(performance.now()/60000)} min</dd>
    <dt class="mut">Claude requests</dt><dd style="margin:0">${stats.calls} this session, ${stats.tools} actions</dd></dl></div>`},
  appearance:()=>`<h2>Appearance</h2>
   <div class="card"><b>Themes</b><div class="presets">${PRESETS.map(([n,w,a,t],i)=>{const W2=WALLS[w];return `<button data-preset="${i}" class="${settings.wall===w&&settings.acc===a&&settings.theme===t?'on':''}"><i style="background:linear-gradient(180deg,${W2.sky1},${W2.sky2} 58%,${W2.h1} 59%,${W2.h3});--pa:${a}"></i>${n}</button>`}).join('')}</div></div>
   <div class="card"><div class="row"><b>Wallpaper</b><span style="display:flex;gap:6px">${wallData()?'<button class="btn" data-act="rmwall">Remove my picture</button>':''}<label class="btn" style="display:inline-flex;align-items:center">Use my own picture<input type="file" accept="image/*" data-wallup hidden></label></span></div><div class="walls">${wallData()?`<button data-w="Custom" class="${settings.wall==='Custom'?'on':''}"><div class="pv" style="background:center/cover url(&quot;${wallData()}&quot;)"></div><span>My picture</span></button>`:''}${Object.entries(WALLS).map(([n,w])=>`<button data-w="${n}" class="${settings.wall===n?'on':''}"><div class="pv" style="background:linear-gradient(180deg,${w.sky1},${w.sky2} 55%,${w.h1} 56%,${w.h2} 78%,${w.h3})"></div><span>${n}</span></button>`).join('')}</div></div>
   <div class="card"><b>Accent colour</b><div class="accs" style="align-items:center">${ACCENTS.map(a=>`<button data-a="${a}" aria-label="Accent ${a}" class="${settings.acc===a?'on':''}" style="background:${a}"></button>`).join('')}<label class="mut" style="display:flex;align-items:center;gap:8px;font-size:14px;margin-left:6px">Custom <input type="color" data-acc value="${esc(/^#[0-9a-f]{6}$/i.test(settings.acc)?settings.acc:'#e0673a')}" style="width:40px;height:34px;border:0;background:none;padding:0"></label></div></div>
   <div class="card"><div class="row"><div><b>Reduce transparency</b><div class="mut" style="font-size:13px">Solid panels instead of blur. Faster and easier on battery.${lowPower?' Auto turns it on for this device.':''}</div></div>${seg('lite',[['auto','Auto'],['on','On'],['off','Off']])}</div></div>
   <div class="card"><b>Dock</b><div class="mut" style="font-size:13px">The dock shows your pinned apps and anything that is open. Find every other app with the search button, Ctrl+K, or by typing on the desktop.</div>
    <div class="row"><b>Position</b>${seg('dockPos',[['bottom','Bottom'],['left','Left'],['right','Right']])}</div>
    <div class="row"><b>Size</b>${seg('dockSize',[['s','Small'],['m','Medium'],['l','Large']])}</div>
    <div class="row"><div><b>Auto-hide</b><div class="mut" style="font-size:13px">Windows get the whole screen. Move the pointer to the edge to show the dock.</div></div>${seg('dockHide',[[false,'Off'],[true,'On']])}</div>
    <div class="row"><b>Type on the desktop to search</b>${seg('typeSearch',[[false,'Off'],[true,'On']])}</div>
    <b style="margin-top:6px">Pinned apps</b><div style="display:grid;gap:2px;max-height:340px;overflow:auto">${[...dockIds(),...Object.keys(APPS).filter(k=>k!=='mini'&&!dockIds().includes(k))].map(k=>{const a=appOf(k),ids=dockIds(),i=ids.indexOf(k);return `<div class="row" style="flex-wrap:nowrap;min-height:38px"><span style="display:flex;align-items:center;gap:10px;${i<0?'opacity:.55':''}"><span class="ico" style="width:26px;height:26px;border-radius:7px;background-color:${a.bg}">${SVG[a.icon]}</span>${esc(a.name)}</span><span style="display:flex;gap:2px">${i>=0?`<button class="ib" data-dk="up" data-id="${k}" aria-label="Move ${esc(a.name)} left" ${i===0?'disabled':''}>↑</button><button class="ib" data-dk="down" data-id="${k}" aria-label="Move ${esc(a.name)} right" ${i===ids.length-1?'disabled':''}>↓</button><button class="ib" data-dk="rm" data-id="${k}">Unpin</button>`:`<button class="ib" data-dk="add" data-id="${k}">Pin</button>`}</span></div>`}).join('')}</div><div><button class="btn" data-act="dockreset">Reset pinned apps</button></div></div>
   <div class="card"><div class="row"><b>Theme</b>${seg('theme',[['auto','Auto'],['light','Light'],['dark','Dark']])}</div><div class="row"><div><b>Animated wallpaper</b><div class="mut" style="font-size:13px">Drifting light, twinkling stars and a slow sun. Off when your system asks for less motion.</div></div>${seg('anim',[[false,'Off'],[true,'On']])}</div><div class="row"><b>Desktop widgets</b>${seg('widgets',[[true,'Show'],[false,'Hide']])}</div><div class="chips" style="justify-content:flex-start">${WIDGETS.map(([k,l])=>`<button data-wgt="${k}" aria-pressed="${settings.wg?.[k]!==false}" class="${settings.wg?.[k]!==false?'on':''}" style="${settings.wg?.[k]!==false?'border-color:var(--acc);background:color-mix(in srgb,var(--acc) 15%,transparent)':''}">${settings.wg?.[k]!==false?'✓ ':''}${l}</button>`).join('')}</div></div>`,
  storage:()=>{const u=driveUsage(),pc=u.used/u.cap*100;return `<h2>Storage</h2>
   <div class="card"><div class="row"><div><div class="mut" style="font-size:13px">Claude Drive</div><div class="dbig">${fmtBytes(u.used)} <span class="mut" style="font-size:16px;font-weight:500">of ${fmtBytes(u.cap)} used</span></div></div><div style="text-align:right"><b style="font-size:20px">${fmtBytes(u.free)}</b><div class="mut" style="font-size:13px">free · ${pc<0.01?'under 0.01':pc.toFixed(2)}% full</div></div></div>
    <div class="disk" title="Used space">${diskBar(u)}</div>
    <div class="leg">${KINDS.map(([k,l,c])=>`<div><i style="background:${c}"></i>${l}<span>${u.n[k]} item${u.n[k]===1?'':'s'} · ${fmtBytes(u.by[k])}</span></div>`).join('')}</div>
    <p class="mut" style="margin:0;font-size:13px">${S.mode==='db'?'Synced privately to your account.':'Saved in this browser until your account connects.'} The drive is the 100 MB that this artifact's database can hold, shared by everyone who uses this page.</p></div>
   ${est?`<div class="card"><div class="row"><b>This browser's storage</b><span class="mut">${fmtBytes(est.usage||0)} of ${fmtBytes(est.quota||0)}</span></div><div class="disk"><i style="width:${Math.max(.3,(est.usage||0)/(est.quota||1)*100).toFixed(3)}%;background:var(--mut)"></i></div><p class="mut" style="margin:0;font-size:13px">What your browser lets this page keep on your computer, as your browser reports it.</p></div>`:''}
   <div class="card"><b>Clean up</b><div class="row"><span>Delete finished tasks (${all('task').filter(t=>t.done).length})</span><button class="btn" data-act="clean">${armed?'Delete them?':'Clean up'}</button></div><div class="row"><span>Bring back Welcome and Shortcuts</span><button class="btn" data-act="restore" ${settings.hidden.length?'':'disabled'}>Restore</button></div><div class="row"><span>Let Claude review your files</span><button class="btn" data-act="tidy">✦ Ask Claude</button></div></div>`},
  claude:()=>`<h2>Claude</h2>
   <div class="card"><div class="row"><div><b>Thinking</b><div class="mut" style="font-size:13px">Deeper is slower but more careful.</div></div>${seg('tier',[['default','Balanced'],['complex','Deeper']])}</div><div class="row"><div><b>Remember chats</b><div class="mut" style="font-size:13px">Keep your conversation with Claude between visits.</div></div>${seg('remember',[[true,'On'],[false,'Off']])}</div><div class="row"><span>Chat history (${chat.msgs.filter(m=>m.role==='user').length} messages)</span><button class="btn" data-act="clearchat">Clear chat</button></div><p class="mut" style="margin:0;font-size:13px">Claude also sees the window you're working in, your open tasks and today's events, so you don't have to paste them.</p></div>
   <div class="card"><div class="row"><div><b>Memory</b><div class="mut" style="font-size:13px">Claude remembers what you tell it about yourself, across sessions and devices. You can see and delete everything here.</div></div>${seg('memory',[[true,'On'],[false,'Off']])}</div>
    <form class="memf" style="display:flex;gap:6px"><input class="inp" data-mem placeholder="Add something for Claude to remember" aria-label="New memory" style="flex:1" maxlength="300"><button class="btn">Add</button></form>
    <div class="mems">${memories().slice().reverse().map(m=>`<div><span>${esc(m.text)}</span><button class="ib" data-rmmem="${esc(m.id)}" aria-label="Forget">✕</button></div>`).join('')||'<span class="mut" style="font-size:14px">Nothing remembered yet.</span>'}</div>
    <div class="row"><span>${chatlogs().length} past chats kept · ${memories().length} memories</span><button class="btn" data-act="clearmem">${armed==='mem'?'Forget everything?':'Clear memory'}</button></div></div>
   <div class="card"><b>What Claude can do here</b><div class="chips" style="justify-content:flex-start">${claudeTools().map(t=>`<button disabled style="opacity:1;cursor:default">${t.name.replace(/_/g,' ')}</button>`).join('')}</div></div>`,
  notifications:()=>`<h2>Notifications</h2>
   <div class="card"><div class="row"><div><b>Do not disturb</b><div class="mut" style="font-size:13px">Hide banners. They still collect in the notification centre.</div></div>${seg('dnd',[[false,'Off'],[true,'On']])}</div><div class="row"><span>${notes.length} notifications</span><button class="btn" data-act="clearnotes">Clear all</button></div><div class="row"><span>Try a banner</span><button class="btn" data-act="test">Send test</button></div></div>
   <div class="card"><div class="row"><div><b>Quiet hours</b><div class="mut" style="font-size:13px">No banners at night. Notifications still collect.</div></div>${seg('quiet',[['','Off'],['22-7','10 pm – 7 am'],['23-8','11 pm – 8 am'],['21-6','9 pm – 6 am']])}</div>
    <div class="row"><div><b>New email alerts</b><div class="mut" style="font-size:13px">Checks Gmail every few minutes once Mail is open.</div></div>${seg('mailNotify',[[true,'On'],[false,'Off']])}</div>
    <div class="row"><div><b>Event reminders</b><div class="mut" style="font-size:13px">Before events in Calendar.</div></div>${seg('remind',[[0,'Off'],[5,'5 min'],[10,'10 min'],[30,'30 min']])}</div></div>`,
  sound:()=>`<h2>Sound</h2>
   <div class="card"><div class="row"><b>Volume</b><input type="range" min="0" max="100" value="${Math.round(SND.master*100)}" data-vol aria-label="Volume" style="flex:1;max-width:280px;accent-color:var(--acc)"></div><div class="row"><span>Ambient mix ${SND.on?'(playing)':''}</span><div class="chips">${Object.keys(MIXES).map(m=>`<button data-mix="${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}<button data-mix="stop">Stop</button></div></div><div class="row"><span>Timer chime</span><button class="btn" data-act="beep">Play</button></div></div>`,
  sync:()=>{const devs=all('device').sort((a,b)=>(b.seen||0)-(a.seen||0)),me='dev-'+DEV_ID.replace(/[^\w-]/g,'');const n=SYNC.pend.size;
   return `<h2>Sync and devices</h2><div class="card"><div class="row"><div><b style="font-size:18px">${S.mode==='db'?(navigator.onLine?(n?'Syncing '+n+' change'+(n>1?'s':''):'Everything is synced'):'Offline'):'Not syncing yet'}</b><div class="mut" style="font-size:13px">${S.mode==='db'?`Your files, notes, tasks, events, apps, memory and settings follow your Claude account to every device where you open Claude OS.${SYNC.last?' Last saved '+new Date(SYNC.last).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'.':''}`:'Claude OS saves in this browser until your Claude account connects. Open it in the Claude app or on claude.ai to sync.'}</div></div>${n?'<button class="btn" data-act="syncnow">Sync now</button>':''}</div>
    ${!navigator.onLine?'<p class="mut" style="margin:0;font-size:13px">While offline, everything you do is kept on this device and synced when the connection returns. Claude, Mail, Calendar from Google and the web wait for the internet.</p>':''}${SYNC.conflicts?`<p class="mut" style="margin:0;font-size:13px">${SYNC.conflicts} item${SYNC.conflicts>1?'s were':' was'} changed on two devices at once. Both copies were kept, marked "conflict copy".</p>`:''}</div>
    <div class="card"><b>Your devices</b><div class="devs">${devs.map(d=>`<div><span><b style="font-weight:500">${esc(d.name)}</b>${d.id===me?' <span class="mut">(this device)</span>':''}<div class="mut" style="font-size:12px">Last seen ${esc(new Date(d.seen||0).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}))}</div></span>${d.id===me?'':`<button class="ib" data-rmdev="${esc(d.id)}">Remove</button>`}</div>`).join('')||'<div class="mut">Devices show here once sync is on.</div>'}</div>
    ${devs.some(d=>d.id===me)?`<div class="row"><span>Name this device</span><form class="devf" style="display:flex;gap:6px"><input class="inp" data-devname value="${esc(S.items.get(me)?.name||'')}" aria-label="Device name" maxlength="40"><button class="btn">Save</button></form></div>`:''}</div>`},
  desktop:()=>{if(!DESK.ok)return `<h2>Desktop app</h2>${installBox()}<div class="card"><b>What you get</b><ul style="margin:0;padding-left:20px;line-height:1.7"><li>Its own window and icon, with an unread-mail badge</li><li>A menu bar item (system tray on Windows) for Claude, Today, Mail and Lock</li><li>Hotkeys from anywhere: Alt + Shift + Space opens Claude, Alt + Shift + K the launcher</li><li>Desktop notifications for reminders and timers</li><li>The Computer app and Terminal <code>sh</code> for files and commands on your computer</li></ul></div>`;
   const pr=(k,l,d)=>{const v=DESK.perm[k]||'unavailable';return `<div class="row"><div><b>${l}</b><div class="mut" style="font-size:13px">${d}</div></div>${v==='granted'?'<span class="mut">On</span>':v==='unavailable'?'<span class="mut">Not available</span>':`<button class="btn" data-perm="${k}">${v==='denied'?'Turned off':'Turn on'}</button>`}</div>`};
   return `<h2>Desktop app</h2><div class="card">${pr('menu-bar','Menu bar item','Quick access to Claude, Today, Mail and Lock.')}${pr('shortcuts','Global hotkeys','Alt + Shift + Space for Claude, Alt + Shift + K for the launcher.')}${pr('notifications','Desktop notifications','Reminders and timers reach you when the window is in the background.')}${pr('full-access','Files and commands','Lets the Computer app and Terminal sh read and change files and run commands. Claude can only read files.')}<div class="row"><span>Change what Claude OS may do</span><button class="btn" data-act="manage">Permissions</button></div></div>`},
  backup:()=>`<h2>Backup and export</h2>
   <div class="card"><div class="row"><div><b>Download everything</b><div class="mut" style="font-size:13px">A .zip with your files, notes, tasks, calendar (.ics), photos, apps and a full backup.</div></div><button class="btn pri" data-act="zip">Download .zip</button></div>
    <div class="row"><div><b>Backup file</b><div class="mut" style="font-size:13px">One .json file you can restore from later.</div></div><button class="btn" data-act="json">Download .json</button></div>
    <div class="row"><div><b>Back up to Google Drive</b><div class="mut" style="font-size:13px">Saves the backup file in your Drive with the Google Drive connector.</div></div><button class="btn" data-act="drive">Back up</button></div>
    ${DESK.ok?`<div class="row"><div><b>Save to this computer</b><div class="mut" style="font-size:13px">Writes everything to Documents › Claude OS Backup.</div></div><button class="btn" data-act="local">Save</button></div>`:''}</div>
   <div class="card"><div class="row"><div><b>Restore</b><div class="mut" style="font-size:13px">Adds the items from a backup file. Items with the same name are replaced.</div></div><label class="btn" style="display:inline-flex;align-items:center">Choose backup…<input type="file" accept=".json,application/json" data-restore hidden></label></div>${pend?`<div class="row"><span>${pend.n} items in that backup.</span><button class="btn pri" data-act="restore2">Restore them</button></div>`:''}</div>
   <p class="mut bkst" aria-live="polite" style="margin:0;font-size:14px">${bk}</p>`,
  keys:()=>`<h2>Keyboard</h2><div class="card"><dl style="display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin:0">${[['Ctrl/Cmd + K','Launcher'],['Ctrl + Alt + Space','Open Claude'],['Ctrl + Alt + ← / →','Snap window to a half'],['Ctrl + Alt + ↑','Maximize window'],['Ctrl + Alt + ↓','Restore, then minimize'],['Ctrl + Alt + N','Next window (Shift for previous)'],['Alt + `','Window switcher (hold Alt, press ` again to move)'],['Ctrl + Alt + U / I / J / K','Snap to a quarter: top left, top right, bottom left, bottom right'],['Ctrl + Alt + T','Tile all windows'],['Ctrl + Alt + W','Close window'],['Ctrl + Alt + M','Minimize window'],['Ctrl + Alt + 1–9','Open dock app 1 to 9'],['Ctrl + Alt + V','Talk to Claude'],['Ctrl + Alt + L','Lock the screen'],['Ctrl + Alt + D','New desktop'],['Ctrl + Alt + [ / ]','Previous or next desktop'],['Ctrl + Alt + Shift + [ / ]','Take the window along'],['Esc','Close launcher or menus'],['Enter','Send to Claude'],['Shift + Enter','New line in Claude'],['Up / Down','Terminal history'],['Ctrl/Cmd + Enter','Run code'],['Right-click desktop','Desktop menu'],['Drag title to edge','Snap a window'],['Double-click title','Maximize'],['Right-click a dock icon','Move or remove it']].map(([k,v])=>`<dt><b>${k}</b></dt><dd style="margin:0" class="mut">${v}</dd>`).join('')}</dl><p class="mut" style="margin:0;font-size:13px">On a Mac, Alt is the Option key.</p></div>`
 };
 const draw=()=>{if(box.contains(document.activeElement)&&document.activeElement.matches('input:not([type=file]),textarea'))return;$$('button',nav).forEach(b=>b.classList.toggle('on',b.dataset.p===page));box.innerHTML=P[page]();if(page==='desktop')wireInstall(box);W.title('Settings · '+PAGES.find(x=>x[0]===page)[1])};
 nav.onclick=e=>{const b=e.target.closest('button');if(b){page=b.dataset.p;armed=false;draw()}};
 box.oninput=e=>{if(e.target.dataset.vol!=null)setMaster(e.target.value/100);if(e.target.dataset.acc!=null)document.documentElement.style.setProperty('--acc',e.target.value)};
 box.onsubmit=async e=>{e.preventDefault();const i=$('input',e.target);
  if(e.target.matches('.memf')){if(i.value.trim()){remember(i.value,'you');i.value=''}i.blur();setTimeout(draw,30);return}
  if(e.target.matches('.devf')){const me='dev-'+DEV_ID.replace(/[^\w-]/g,''),d=S.items.get(me);if(d&&i.value.trim()){put({...d,name:i.value.trim().slice(0,40),custom:true});toast('Device renamed.',APPS.set)}i.blur();setTimeout(draw,30);return}if(!i||!/^\d{4,8}$/.test(i.value)){toast('Use 4 to 8 digits for the PIN.',APPS.set);return}settings.pin=await pinHash(i.value);i.value='';i.blur();saveSettings();toast('PIN saved. Lock with Ctrl + Alt + L.',APPS.set)};
 box.onchange=e=>{if(e.target.dataset.name!=null){settings.name=e.target.value.trim().slice(0,40);saveSettings();tick()}if(e.target.dataset.acc!=null){settings.acc=e.target.value;saveSettings();e.target.blur()}if(e.target.dataset.wallup!=null){setWallpaperFile(e.target.files[0]);e.target.value=''}
  if(e.target.dataset.restore!=null){const f=e.target.files[0];e.target.value='';if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);if(d?.app!=='Claude OS'||!Array.isArray(d.items))throw 0;pend={t,n:d.items.length};bk=''}catch(x){pend=null;bk='That file is not a Claude OS backup.'}draw()})}};
 box.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.w)settings.wall=b.dataset.w;if(b.dataset.a)settings.acc=b.dataset.a;
  if(b.dataset.set){const v=b.dataset.v;settings[b.dataset.set]=v==='true'?true:v==='false'?false:/^\d+$/.test(v)?+v:v}
  if(b.dataset.av)settings.avatar=b.dataset.av;
  if(b.dataset.mix){b.dataset.mix==='stop'?stopSounds():playMix(b.dataset.mix);setTimeout(draw,50);return}
  const a=b.dataset.act;
  if(b.dataset.wgt){settings.wg={...(settings.wg||{}),[b.dataset.wgt]:settings.wg?.[b.dataset.wgt]===false};saveSettings();renderWidgets();return}
  if(b.dataset.rmmem){remove(b.dataset.rmmem);setTimeout(draw,30);return}
  if(a==='clearmem'){if(armed!=='mem'){armed='mem';draw();return}armed=false;memories().forEach(m=>remove(m.id));chatlogs().forEach(c=>remove(c.id));setTimeout(draw,30);return}
  if(b.dataset.rmdev){remove(b.dataset.rmdev);setTimeout(draw,30);return}
  if(a==='syncnow'){syncFlush();setTimeout(draw,300);return}
  if(b.dataset.preset){const [,w,ac,t]=PRESETS[+b.dataset.preset];settings.wall=w;settings.acc=ac;settings.theme=t;saveSettings();return}
  if(a==='tour'){startTour();return}
  if(b.dataset.perm){deskAsk([b.dataset.perm]).then(draw);return}
  if(a==='manage'){DESK.api.permissions.manage().then(async()=>{DESK.perm=await DESK.api.permissions.state();if(DESK.perm['menu-bar']==='granted'&&!DESK.tray)deskTray();if(DESK.perm.shortcuts==='granted'&&!DESK.keys)deskKeys();draw()}).catch(()=>{});return}
  const say=t=>{bk=t;const x=$('.bkst',box);if(x)x.textContent=t};const stamp=today();
  if(a==='zip'){say('Packing your files…');saveDownload('Claude OS '+stamp+'.zip',makeZip(exportEntries())).then(ok=>say(ok?'Downloaded.':'Not downloaded.')).catch(x=>say(x.message));return}
  if(a==='json'){saveDownload('Claude OS backup '+stamp+'.json',backupJSON()).then(ok=>say(ok?'Downloaded.':'Not downloaded.')).catch(x=>say(x.message));return}
  if(a==='drive'){say('Saving to Google Drive…');mc('Google Drive','create_file',{title:'Claude OS backup '+stamp+'.json',textContent:backupJSON(),contentMimeType:'application/json',disableConversionToGoogleType:true}).then(r=>{const d=mcData(r);const u=okUrl(d.webViewLink||d.file?.webViewLink||d.alternateLink);say('Saved to Google Drive'+(d.title||d.name?' as '+(d.title||d.name):'')+'.');if(u){const l=el('a',null,' Open it');l.href=u;l.target='_blank';l.rel='noopener';$('.bkst',box)?.append(l)}}).catch(x=>say(x.message));return}
  if(a==='local'){(async()=>{if(DESK.perm['full-access']!=='granted')await deskAsk(['full-access']);if(DESK.perm['full-access']!=='granted'){say('Saving to this computer needs file access.');return}const dir='~/Documents/Claude OS Backup/'+stamp;say('Saving…');try{let n=0;for(const en of exportEntries()){const p2=dir+'/'+en.name;await DESK.api.fs.mkdir(p2.replace(/\/[^/]+$/,''),{recursive:true});await DESK.api.fs.writeFile(p2,en.data);n++}say(`Saved ${n} files to ${dir}.`);DESK.api.shell.showItemInFolder(dir).catch(()=>{})}catch(x){say(String(x.message||x))}})();return}
  if(a==='restore2'&&pend){try{const n=restoreBackup(pend.t);pend=null;bk='Restored '+n+' items.'}catch(x){bk=x.message}draw();return}
  if(a==='lock'){lockNow();return}
  if(a==='rmpin'){settings.pin='';settings.lockStart=false;saveSettings();toast('PIN removed.',APPS.set);return}
  if(a==='clean'){if(!armed){armed=true;draw();return}armed=false;all('task').filter(t=>t.done).forEach(t=>remove(t.id))}
  if(a==='restore')settings.hidden=[];
  if(b.dataset.dk){const ids=[...dockIds()],k=b.dataset.id,i=ids.indexOf(k),d=b.dataset.dk;if(d==='add')ids.push(k);if(d==='rm'&&i>=0)ids.splice(i,1);if(d==='up'&&i>0)[ids[i-1],ids[i]]=[ids[i],ids[i-1]];if(d==='down'&&i>=0&&i<ids.length-1)[ids[i+1],ids[i]]=[ids[i],ids[i+1]];settings.dock=ids;saveSettings();return}
  if(a==='dockreset'){settings.dock=null;saveSettings();return}
  if(a==='rmwall'){remove('wallpaper');if(settings.wall==='Custom')settings.wall='Dusk';saveSettings();return}
  if(b.dataset.set==='remember'&&settings.remember===false)remove('chat');
  if(b.dataset.set==='lang'){saveSettings();setTimeout(()=>{closeWin(W);openApp('set',{page:'lang'})},60);return}
  if(a==='tidy'){openApp('claude',{prompt:'Look through my files and suggest how to tidy them up. Ask before deleting anything.'});return}
  if(a==='clearchat'){if(!chat.busy){chat.msgs=[];WM.wins.get('claude')&&closeWin(WM.wins.get('claude'))}draw();return}
  if(a==='clearnotes'){notes.length=0;drawNotes();draw();return}
  if(a==='test'){toast('Notifications are working.',APPS.set);setTimeout(draw,50);return}
  if(a==='beep'){beep();return}
  if(b.dataset.w||b.dataset.a||b.dataset.av||b.dataset.set||a)saveSettings();
 };
 W.onArgs=a=>{if(a?.page){page=a.page;draw()}};
 on(W,draw);draw();
}};

async function setWallpaperFile(file){
 if(!file||!/^image\//.test(file.type)){toast('Pick a picture file for the wallpaper.',APPS.set);return}
 try{
  const bm=await createImageBitmap(file);const sc=Math.min(1,1600/Math.max(bm.width,bm.height));
  const c=document.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close?.();
  let q=.82,d=c.toDataURL('image/jpeg',q);while(d.length>650000&&q>.35){q-=.12;d=c.toDataURL('image/jpeg',q)}
  put({id:'wallpaper',type:'wallpaper',data:d,name:String(file.name).slice(0,80)});settings.wall='Custom';saveSettings();toast('Your picture is now the wallpaper.',APPS.set);
 }catch(e){toast('That picture could not be read.',APPS.set)}
}
const DOCK=['claude','files','notes','browser','set'];
const dockIds=()=>{const d=Array.isArray(settings.dock)?settings.dock.filter(k=>appOf(k)):[];return d.length?[...new Set(d)]:DOCK.filter(k=>APPS[k])};
const SRCH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
function dockKeyOf(w){return w.kid||w.app.id}
function pinApp(id,on){const x=[...dockIds()];const j=x.indexOf(id);if(on&&j<0)x.push(id);if(!on&&j>=0)x.splice(j,1);settings.dock=x;saveSettings()}
function renderDock(){
 const d=$('#dock');if(!d)return;d.innerHTML='';const ids=dockIds();
 const sb=el('button','dall');sb.innerHTML=`<span class="ico" style="background:var(--acc);color:#fff">${SRCH}</span>`;sb.setAttribute('aria-label','Search apps');sb.title='Search apps (Ctrl+K, or just start typing)';
 sb.onclick=()=>openSpot();sb.oncontextmenu=e=>{e.preventDefault();showCtx(e,[['Search apps',()=>openSpot()],['Dock settings',()=>openApp('set',{page:'appearance'})]])};
 d.append(sb,el('span','sep'));
 const runKeys=[...new Set([...WM.wins.values()].map(dockKeyOf))].filter(k=>appOf(k)&&!ids.includes(k));
 const mk=(id,pinned)=>{
  const a=appOf(id);
  const b=el('button');b.innerHTML=tile(a);b.setAttribute('aria-label',a.name);b.title=a.name;if(!pinned)b.classList.add('unp');
  const ws=[...WM.wins.values()].filter(w=>w.kid===id||(w.app.id===id&&!w.kid));if(ws.length)b.classList.add('run');
  b.onclick=()=>{
   if(!ws.length)return openApp(id);
   const w=ws.sort((x,y)=>y.el.style.zIndex-x.el.style.zIndex)[0];
   if(w.desk!==WM.desk){switchDesk(w.desk);w.el.classList.remove('min');focus(w);return}
   if(id==='editor'&&WM.top===w)return openApp('editor');
   if(WM.top===w&&!w.el.classList.contains('min')){w.el.classList.add('min');pickTop()}
   else{w.el.classList.remove('min');focus(w)}
  };
  b.oncontextmenu=e=>{e.preventDefault();const mv=k=>{const x=[...dockIds()],j=x.indexOf(id);const t=j+k;if(j<0||t<0||t>=x.length)return;[x[j],x[t]]=[x[t],x[j]];settings.dock=x;saveSettings()};
   showCtx(e,[['Open '+a.name,()=>openApp(id)],ws.length?['Close '+a.name,()=>ws.forEach(w=>closeWin(w))]:0,null,...(pinned?[['Move left',()=>mv(-1)],['Move right',()=>mv(1)],['Unpin from dock',()=>pinApp(id,false)]]:[['Pin to dock',()=>pinApp(id,true)]]),null,['Dock settings',()=>openApp('set',{page:'appearance'})]].filter(x=>x!==0))};
  d.append(b);
 };
 ids.forEach(id=>mk(id,true));
 if(runKeys.length){d.append(el('span','sep'));runKeys.forEach(id=>mk(id,false))}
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
 if(LOCK.on||settings.typeSearch===false||e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1||e.isComposing||!/\S/.test(e.key))return;
 const a=document.activeElement;if(a&&a!==document.body&&!(a.closest&&a.closest('#wall,#icons,#dock,#widgets')))return;
 if($('#spot').classList.contains('on')||document.querySelector('#tour.on'))return;
 e.preventDefault();openSpot();const q=$('#spotq');q.value=e.key;q.dispatchEvent(new Event('input'));
});

function renderIcons(){
 const box=$('#icons');box.innerHTML='';
 visibleFiles().filter(f=>!f.folder).slice(0,7).forEach(f=>{const b=el('button','dicon');b.innerHTML=`<span class="ico" style="background:rgba(255,255,255,.92);color:var(--acc)">${SVG.doc}</span>`;b.append(el('span',null,f.name));b.title=f.name;
  b.onclick=e=>{if(e.detail===0||innerWidth<900||e.detail>=2)openApp('editor',{fileId:f.id})};box.append(b)});
}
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
function showCtx(e,list){closeMenus();ctx.innerHTML='';list.forEach(c=>{if(!c)return ctx.append(el('hr'));const b=el('button',null,c[0]);b.setAttribute('role','menuitem');b.onclick=()=>{closeMenus();c[1]()};ctx.append(b)});
 ctx.classList.add('on');ctx.style.left=Math.max(8,Math.min(e.clientX,innerWidth-ctx.offsetWidth-8))+'px';ctx.style.top=Math.max(8,Math.min(e.clientY,innerHeight-ctx.offsetHeight-8))+'px'}
$('#wall').oncontextmenu=$('#icons').oncontextmenu=e=>{e.preventDefault();showCtx(e,CTX)};
setTimeout(()=>{$('#spotg').oncontextmenu=e=>{const b=e.target.closest('[data-app]');if(!b)return;e.preventDefault();const id=b.dataset.app,inD=dockIds().includes(id);showCtx(e,[[inD?'Unpin from dock':'Pin to dock',()=>{const x=[...dockIds()];inD?x.splice(x.indexOf(id),1):x.push(id);settings.dock=x;saveSettings()}]])}});

const spot=$('#spot'),sq=$('#spotq'),sl=$('#spotl'),sg=$('#spotg');let sel=0,items=[];
function openSpot(){closeMenus();spot.classList.add('on');sq.value='';drawSpot();sq.focus()}
function closeSpot(){spot.classList.remove('on')}
function drawSpot(){
 const q=sq.value.trim().toLowerCase();
 sg.style.display=q?'none':'grid';
 const launch=[...Object.values(APPS).filter(a=>a.id!=='mini'),...all('miniapp').map(miniApp)];
 if(!q){sg.innerHTML=launch.map(a=>`<button data-app="${esc(a.id)}">${tile(a)}<span>${esc(a.name)}</span></button>`).join('');sl.innerHTML='';items=[];return}
 const snip=t=>{t=String(t||'').replace(/\s+/g,' ');const i=t.toLowerCase().indexOf(q);return i<0?'':(i>30?'…':'')+t.slice(Math.max(0,i-30),i+70)};
 items=[...launch.filter(a=>a.name.toLowerCase().includes(q)).map(a=>({label:a.name,kind:'App',ico:tile(a),go:()=>openApp(a.id)})),
  ...chat.msgs.filter(m=>m.content&&m.content!=='Thinking…'&&String(m.content).toLowerCase().includes(q)).slice(-3).map(m=>({label:m.role==='user'?'You asked Claude':'Claude said',sub:snip(m.content),kind:'Chat',ico:tile(APPS.claude),go:()=>openApp('claude')})),
  ...all('note').filter(n=>String(n.body||'').toLowerCase().includes(q)).slice(0,4).map(n=>({label:noteTitle(n),sub:snip(n.body),kind:'Note',ico:tile(APPS.notes),go:()=>openApp('notes',{noteId:n.id})})),
  ...folders().filter(f=>f.name.toLowerCase().includes(q)).map(f=>({label:f.name,kind:'Folder',ico:tile(APPS.files),go:()=>openApp('files',{folder:f.id})})),
  ...visibleFiles().filter(f=>f.name.toLowerCase().includes(q)||String(f.content).toLowerCase().includes(q)).slice(0,6).map(f=>({label:f.name,sub:f.name.toLowerCase().includes(q)?'':snip(f.content),kind:'File',ico:`<span class="ico" style="background:var(--win2);color:var(--acc)">${SVG.doc}</span>`,go:()=>openApp('editor',{fileId:f.id})})),
  ...all('photo').filter(p=>[p.name,p.caption,...(p.tags||[])].join(' ').toLowerCase().includes(q)).slice(0,4).map(p=>({label:p.caption||p.name,sub:(p.tags||[]).join(', '),kind:'Photo',ico:tile(APPS.photos),go:()=>openApp('photos')})),
  ...(isUrl(q)?[{label:'Open '+sq.value.trim(),kind:'Web',ico:tile(APPS.browser),go:()=>openApp('browser',{url:sq.value.trim()})}]:[{label:'Search the web for '+sq.value.trim(),kind:'Web',ico:tile(APPS.browser),go:()=>openApp('browser',{q:sq.value.trim()})}]),
  ...all('task').filter(t=>t.title.toLowerCase().includes(q)).slice(0,4).map(t=>({label:t.title,kind:'Task',ico:tile(APPS.tasks),go:()=>openApp('tasks')})),
  ...all('event').filter(t=>t.title.toLowerCase().includes(q)).slice(0,4).map(t=>({label:t.title+' · '+t.date,kind:'Event',ico:tile(APPS.cal),go:()=>openApp('cal')}))];
 items.push({label:'Ask Claude: '+sq.value.trim(),kind:'Enter',ico:tile(APPS.claude),go:()=>{const v=sq.value.trim();const w=openApp('claude');w.send?.(v)}});
 if(sel>=items.length)sel=0;
 if(!items.slice(0,-1).some(i=>i.label.toLowerCase().startsWith(q))&&sel===0)sel=items.length-1;
 sl.innerHTML=items.map((it,i)=>`<li><button data-i="${i}" class="${i===sel?'sel':''}">${it.ico}<span style="min-width:0">${esc(it.label)}${it.sub?`<span class="sub">${esc(it.sub)}</span>`:''}</span><small>${it.kind}</small></button></li>`).join('');
}
sq.oninput=()=>{sel=0;drawSpot()};
sq.onkeydown=e=>{
 if(e.key==='ArrowDown'){sel=Math.min(items.length-1,sel+1);drawSpot();e.preventDefault()}
 if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);drawSpot();e.preventDefault()}
 if(e.key==='Enter'&&items[sel]){const it=items[sel];closeSpot();it.go()}
};
sl.onclick=e=>{const b=e.target.closest('button');if(b){const it=items[b.dataset.i];closeSpot();it.go()}};
sg.onclick=e=>{const b=e.target.closest('[data-app]');if(b){closeSpot();openApp(b.dataset.app)}};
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
 if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='Backquote'){e.preventDefault();swOpen(e.shiftKey?-1:1);return}
 if(SW.on&&e.key==='Escape'){swClose(false);return}
 if(e.ctrlKey&&e.altKey&&!e.metaKey){const W=WM.top,c=e.code;let hit=true;
  if(c==='ArrowLeft'&&W)snapWin(W,'l');else if(c==='ArrowRight'&&W)snapWin(W,'r');else if(c==='ArrowUp'&&W)snapWin(W,'t');
  else if(c==='ArrowDown'&&W){if(W.el.classList.contains('max'))W.el.classList.remove('max');else{W.el.classList.add('min');pickTop()}}
  else if(c==='KeyW'&&W)closeWin(W);else if(c==='KeyM'&&W){W.el.classList.add('min');pickTop()}
  else if(c==='KeyN')cycleWin(e.shiftKey?-1:1);
  else if(c==='KeyT')tileAll();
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

async function pinHash(pin){const b=await crypto.subtle.digest('SHA-256',enc.encode('claude-os-pin:'+pin));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function drawLock(){if(!LOCK.on)return;const L=$('#lock'),d=new Date(),nm=(settings.name||'').trim()||'You';
 $('.lt',L).textContent=d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});$('.ld',L).textContent=d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});
 $('.av',L).textContent=nm[0].toUpperCase();$('.av',L).style.background=/^#[0-9a-f]{6}$/i.test(settings.avatar)?settings.avatar:'var(--acc)';$('.ln',L).textContent=nm}
function lockNow(){if(LOCK.on)return;LOCK.on=true;closeSpot();closeMenus();const L=$('#lock'),has=!!settings.pin;L.classList.add('on');drawLock();
 $('.lf',L).hidden=!has;$('.lu',L).hidden=has;$('.lm',L).textContent=has?'':'No PIN set. You can add one in Settings, Profile and lock.';
 voice.state==='listening'&&dict?.stop?.().catch(()=>{});setTimeout(()=>(has?$('input',L):$('.lu',L)).focus(),60)}
function unlock(){LOCK.on=false;$('#lock').classList.remove('on');lastAct=Date.now()}
$('#lock .lu').onclick=unlock;
$('#lock .lf').onsubmit=async e=>{e.preventDefault();const i=$('#lock input');const ok=await pinHash(i.value)===settings.pin;i.value='';
 if(ok)unlock();else{const k=$('#lock .lk');k.classList.remove('bad');void k.offsetWidth;k.classList.add('bad');$('#lock .lm').textContent='That PIN is not right.'}};
let lastAct=Date.now();['pointerdown','keydown','wheel'].forEach(t=>addEventListener(t,()=>{if(!LOCK.on)lastAct=Date.now()},{passive:true,capture:true}));
setInterval(()=>{if(!LOCK.on&&+settings.autolock>0&&Date.now()-lastAct>settings.autolock*60000)lockNow();if(!document.hidden)drawLock()},15000);
const greet=()=>{const h=new Date().getHours(),n=(settings.name||'').trim();return n?`Good ${h<5?'evening':h<12?'morning':h<17?'afternoon':'evening'}, ${n}`:''};
const tick=()=>{const d=new Date();$('#clock').textContent=d.toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 $('#wgt').textContent=d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});$('#wgd').textContent=(greet()?greet()+' · ':'')+d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});drawLock()};
tick();setInterval(()=>{if(!document.hidden)tick()},10000);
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
 globe:P('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 3.8 5.4 3.8 8.5s-1.2 5.9-3.8 8.5c-2.6-2.6-3.8-5.4-3.8-8.5S9.4 6.1 12 3.5z"/>')
});

// ---------- Languages ----------
const LANGS={en:'English',hi:'हिन्दी (Hindi)',bn:'বাংলা (Bengali)',ta:'தமிழ் (Tamil)',es:'Español (Spanish)',fr:'Français (French)'};
const LANG_NAME={en:'English',hi:'Hindi',bn:'Bengali',ta:'Tamil',es:'Spanish',fr:'French'};
const TR_KEYS=['Today','Mail','App Store','Browser','Files','Terminal','Tasks','Calendar','Notes','Photos','Music','Weather','Code','Paint','Sounds','Clock','Settings','Text Editor','Mines','Calculator','Computer','Automations','Docs','Sheets','Games','Shared','Recorder','Developer','General','Profile and lock','Appearance','Storage','Notifications','Sound','Keyboard','Sync and devices','Desktop app','Backup and export','Accessibility','Language','Up next','Claude Drive','Ask Claude','SEARCH','Desktop'];
const TR={
 hi:['आज','मेल','ऐप स्टोर','ब्राउज़र','फ़ाइलें','टर्मिनल','कार्य','कैलेंडर','नोट्स','फ़ोटो','संगीत','मौसम','कोड','पेंट','ध्वनियाँ','घड़ी','सेटिंग्स','टेक्स्ट एडिटर','माइंस','कैलकुलेटर','कंप्यूटर','ऑटोमेशन','दस्तावेज़','शीट्स','खेल','साझा','रिकॉर्डर','डेवलपर','सामान्य','प्रोफ़ाइल और लॉक','रूप-रंग','स्टोरेज','सूचनाएँ','ध्वनि','कीबोर्ड','सिंक और डिवाइस','डेस्कटॉप ऐप','बैकअप और एक्सपोर्ट','सुगम्यता','भाषा','आगे क्या है','Claude ड्राइव','Claude से पूछें','ऐप, फ़ाइलें, नोट्स और कार्य खोजें, या Claude से पूछें','डेस्कटॉप'],
 bn:['আজ','মেল','অ্যাপ স্টোর','ব্রাউজার','ফাইল','টার্মিনাল','কাজ','ক্যালেন্ডার','নোট','ছবি','গান','আবহাওয়া','কোড','পেইন্ট','শব্দ','ঘড়ি','সেটিংস','টেক্সট এডিটর','মাইনস','ক্যালকুলেটর','কম্পিউটার','অটোমেশন','ডকস','শিট','খেলা','শেয়ার করা','রেকর্ডার','ডেভেলপার','সাধারণ','প্রোফাইল ও লক','চেহারা','স্টোরেজ','বিজ্ঞপ্তি','শব্দ','কীবোর্ড','সিঙ্ক ও ডিভাইস','ডেস্কটপ অ্যাপ','ব্যাকআপ ও এক্সপোর্ট','অ্যাক্সেসিবিলিটি','ভাষা','এরপর','Claude ড্রাইভ','Claude-কে জিজ্ঞেস করুন','অ্যাপ, ফাইল, নোট ও কাজ খুঁজুন, অথবা Claude-কে জিজ্ঞেস করুন','ডেস্কটপ'],
 ta:['இன்று','அஞ்சல்','ஆப் ஸ்டோர்','உலாவி','கோப்புகள்','டெர்மினல்','பணிகள்','நாட்காட்டி','குறிப்புகள்','புகைப்படங்கள்','இசை','வானிலை','குறியீடு','பெயிண்ட்','ஒலிகள்','கடிகாரம்','அமைப்புகள்','உரை திருத்தி','மைன்ஸ்','கால்குலேட்டர்','கணினி','தானியங்கல்கள்','ஆவணங்கள்','தாள்கள்','விளையாட்டுகள்','பகிர்ந்தவை','ரெக்கார்டர்','டெவலப்பர்','பொது','சுயவிவரம் மற்றும் பூட்டு','தோற்றம்','சேமிப்பகம்','அறிவிப்புகள்','ஒலி','விசைப்பலகை','ஒத்திசைவு மற்றும் சாதனங்கள்','டெஸ்க்டாப் ஆப்','காப்புப்பிரதி மற்றும் ஏற்றுமதி','அணுகல்தன்மை','மொழி','அடுத்து','Claude டிரைவ்','Claude-இடம் கேளுங்கள்','ஆப்ஸ், கோப்புகள், குறிப்புகள், பணிகளைத் தேடுங்கள் அல்லது Claude-இடம் கேளுங்கள்','டெஸ்க்டாப்'],
 es:['Hoy','Correo','Tienda de apps','Navegador','Archivos','Terminal','Tareas','Calendario','Notas','Fotos','Música','Tiempo','Código','Pintura','Sonidos','Reloj','Ajustes','Editor de texto','Minas','Calculadora','Equipo','Automatizaciones','Documentos','Hojas','Juegos','Compartido','Grabadora','Desarrollador','General','Perfil y bloqueo','Apariencia','Almacenamiento','Notificaciones','Sonido','Teclado','Sincronización y dispositivos','App de escritorio','Copia de seguridad y exportación','Accesibilidad','Idioma','A continuación','Claude Drive','Pregunta a Claude','Busca apps, archivos, notas y tareas, o pregunta a Claude','Escritorio'],
 fr:['Aujourd\u2019hui','Mail','App Store','Navigateur','Fichiers','Terminal','Tâches','Calendrier','Notes','Photos','Musique','Météo','Code','Dessin','Sons','Horloge','Réglages','Éditeur de texte','Mines','Calculatrice','Ordinateur','Automatisations','Documents','Tableurs','Jeux','Partagé','Enregistreur','Développeur','Général','Profil et verrouillage','Apparence','Stockage','Notifications','Son','Clavier','Synchronisation et appareils','App de bureau','Sauvegarde et export','Accessibilité','Langue','À venir','Claude Drive','Demander à Claude','Cherchez des apps, fichiers, notes et tâches, ou demandez à Claude','Bureau']
};
function tr(s){const l=TR[settings.lang];if(!l)return s;const i=TR_KEYS.indexOf(s);return i<0?s:l[i]||s}
let langNow=null;
function applyLang(){
 const L=LANGS[settings.lang]?settings.lang:'en';if(L===langNow)return;langNow=L;
 document.documentElement.lang=L;
 for(const k in APPS){const a=APPS[k];if(!a.en)a.en=a.name;a.name=tr(a.en)}
 PAGES.forEach(p=>{if(!p[4])p[4]=p[1];p[1]=tr(p[4])});
 $$('#widgets .wg h4>span:first-child').forEach(s=>{if(!s.dataset.en)s.dataset.en=s.textContent;s.textContent=tr(s.dataset.en)});
 const q=$('#spotq');if(q){if(!q.dataset.en)q.dataset.en=q.placeholder;q.placeholder=L==='en'?q.dataset.en:tr('SEARCH')}
 WM.wins.forEach(w=>{if(w.app.id!=='mini'&&$('h2',w.el).textContent===w.app.en)w.title(w.app.name)});
 if(WM.top)$('#appname').textContent=WM.top.app.name;
 renderDock();
}
const langSys=()=>settings.lang&&settings.lang!=='en'&&LANG_NAME[settings.lang]?`\nThe user chose ${LANG_NAME[settings.lang]} as their language: always reply in ${LANG_NAME[settings.lang]}, unless they write to you in another language.`:'';

// ---------- Accessibility ----------
function applyA11y(){
 const h=document.documentElement,c=h.classList;
 c.toggle('hc',!!settings.hc);c.toggle('fr',!!settings.focusRing);
 c.toggle('rm',settings.motion==='reduce'||(settings.motion!=='full'&&matchMedia('(prefers-reduced-motion: reduce)').matches));
 const z=[100,115,130,150].includes(+settings.textSize)?+settings.textSize:100;h.style.setProperty('--tz',z/100);c.toggle('tz',z!==100);
 if(settings.hc)c.add('lite');
 if(!$('#sr')){const s=el('div',null);s.id='sr';s.setAttribute('aria-live','polite');s.setAttribute('role','status');s.className='sr';document.body.append(s)}
}
let srT;function announce(t){if(!settings.sr)return;const s=$('#sr');if(!s)return;s.textContent='';clearTimeout(srT);srT=setTimeout(()=>{s.textContent=String(t).slice(0,300)},60)}
addEventListener('keydown',e=>{
 if(e.key!=='F6'||LOCK.on)return;e.preventDefault();
 const zones=[WM.top?.el.querySelector('.body'),$('#dock'),$('#bar')].filter(Boolean);
 const cur=zones.findIndex(z=>z.contains(document.activeElement));const next=zones[(cur+(e.shiftKey?zones.length-1:1))%zones.length];
 const f=next.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');(f||next).focus?.();
 announce(next.id==='dock'?'Dock':next.id==='bar'?'Menu bar':(WM.top?.app.name||'Window'));
});

// ---------- Automations ----------
const RULE_ON={time:'At a time every day',start:'When Claude OS opens',mail:'When a new email arrives',file:'When a file is added',task:'When a task is ticked off'};
const RULE_DO={notify:'Show a notification',claude:'Ask Claude to do something',savemail:'Save the email as a file',move:'Move the file to a folder',task:'Add a task',note:'Write a note'};
const RULE_VARS={mail:['subject','from','snippet','date'],file:['name','folder'],task:['title'],time:['date','time'],start:['date','time']};
const rules=()=>all('rule').sort((a,b)=>(a.created||0)-(b.created||0));
const AUTO={log:[],depth:0,fileIds:null,taskDone:null,started:false,mailBusy:false,lastMail:0};
try{AUTO.log=JSON.parse(localStorage.getItem('claude-os-autolog')||'[]').slice(0,60)}catch(e){}
const autoLogSave=()=>{try{localStorage.setItem('claude-os-autolog',JSON.stringify(AUTO.log.slice(0,60)))}catch(e){}};
function normRule(x,base={}){
 const r={...base,type:'rule'};x=x||{};
 r.name=String(x.name??base.name??'').trim().slice(0,80)||'New automation';
 r.on=RULE_ON[x.on]?x.on:RULE_ON[base.on]?base.on:'time';
 r.act=RULE_DO[x.act]?x.act:RULE_DO[base.act]?base.act:'notify';
 if(r.act==='savemail'&&r.on!=='mail')r.act='notify';if(r.act==='move'&&r.on!=='file')r.act='notify';
 r.at=/^\d\d:\d\d$/.test(x.at||'')?x.at:(base.at||'08:00');
 r.days=Array.isArray(x.days)?x.days.map(Number).filter(d=>d>=0&&d<7):(base.days||[]);
 r.q=String(x.q??base.q??'').slice(0,300);r.match=String(x.match??base.match??'').slice(0,80);
 r.text=String(x.text??base.text??'').slice(0,2000);r.folder=String(x.folder??base.folder??'').replace(/[\/]/g,'-').slice(0,60);
 r.enabled=x.enabled??base.enabled??true;if(!r.id)r.id=newId('r');if(!r.created)r.created=Date.now();
 return r;
}
const fillT=(t,ctx)=>String(t||'').replace(/\{(\w+)\}/g,(m,k)=>ctx[k]!=null?String(ctx[k]).slice(0,300):m);
function ruleSummary(r){const w=r.on==='time'?`Every ${r.days?.length&&r.days.length<7?r.days.map(d=>'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[d]).join(', '):'day'} at ${r.at}`:r.on==='mail'?`When an email arrives${r.q?' matching "'+r.q+'"':''}`:r.on==='file'?`When a file${r.match?' named like "'+r.match+'"':''} is added`:r.on==='task'?'When you tick off a task':'When Claude OS opens';
 const d=r.act==='notify'?'show "'+(r.text||r.name)+'"':r.act==='claude'?'Claude: '+(r.text||'…'):r.act==='savemail'?'save it to '+(r.folder||'Mail'):r.act==='move'?'move it to '+(r.folder||'Sorted'):r.act==='task'?'add task "'+(r.text||'…')+'"':'write note "'+(r.text||'…').slice(0,60)+'"';
 return w+', '+d}
async function runRule(r,ctx={},manual){
 r=S.items.get(r.id)||r;if(!manual&&(r.enabled===false||settings.autos===false))return;
 const now=new Date();ctx={date:ymd(now),time:pad(now.getHours())+':'+pad(now.getMinutes()),...ctx};
 const done=(msg,ok=true)=>{AUTO.log.unshift({rule:r.id,name:r.name,at:Date.now(),msg:String(msg).slice(0,300),ok});AUTO.log.length=Math.min(AUTO.log.length,60);autoLogSave();
  const c=S.items.get(r.id);if(c)put({...c,runs:(c.runs||0)+1,lastRun:Date.now(),lastMsg:String(msg).slice(0,200),lastOk:ok});if(!ok)toast(r.name+': '+msg,APPS.auto,'Automation failed',{label:'Open',go:'auto',fn:()=>openApp('auto')})};
 AUTO.depth++;
 try{
  if(r.act==='notify'){toast(fillT(r.text||r.name,ctx),APPS.auto,r.name,{label:'Open',go:'auto',fn:()=>openApp('auto')});done('Showed a notification')}
  else if(r.act==='task'){const t=fillT(r.text||'Follow up: {subject}{name}{title}',ctx).replace(/\{\w+\}/g,'').trim().slice(0,200)||r.name;put({id:newId('t'),type:'task',title:t,done:false,due:'',created:Date.now()});done('Added task "'+t+'"')}
  else if(r.act==='note'){const body=fillT(r.text,ctx);put({id:newId('n'),type:'note',body:'# '+r.name+' · '+ctx.date+'\n\n'+body});done('Wrote a note')}
  else if(r.act==='move'){const f=S.items.get(ctx.fileId);if(!f)throw new Error('The file is gone.');const fo=r.folder||'Sorted';put({...f,folder:ensureFolder(fo)});done('Moved '+f.name+' to '+fo)}
  else if(r.act==='savemail'){if(!ctx.threadId)throw new Error('Run this from a new email.');const t=await mailThread(ctx.threadId);const m=t.msgs[t.msgs.length-1]||{from:'',addr:'',date:'',body:'',files:[]};
   const name=(String(t.subject).replace(/[\\/:*?"<>|#]/g,' ').replace(/\s+/g,' ').trim().slice(0,70)||'Email')+'.md';const fo=r.folder||'Mail';
   writeFile(name,`# ${t.subject}\n\nFrom: ${m.from}${m.addr?' <'+m.addr+'>':''}\nDate: ${m.date}\n${m.files.length?'Attachments (in Gmail): '+m.files.join(', ')+'\n':''}${t.url?'Open in Gmail: '+t.url+'\n':''}\n${String(m.body).slice(0,30000)}`,null,ensureFolder(fo));done('Saved "'+t.subject+'" to '+fo)}
  else if(r.act==='claude'){const why=r.on==='mail'?`A new email arrived: from ${ctx.from}, subject "${ctx.subject}", preview "${ctx.snippet}". Its thread id for read_email is ${ctx.threadId}.`:r.on==='file'?`A file was just added: "${ctx.name}"${ctx.folder?' in folder '+ctx.folder:''}.`:r.on==='task'?`The user just ticked off the task "${ctx.title}".`:`It is ${ctx.date} ${ctx.time}.`;
   const reply=await askClaude([{role:'user',content:`You are running the user's automation "${r.name}" by yourself, in the background; the user is not watching. ${why}\n\nWhat to do: ${fillT(r.text,ctx)}\n\nAct with your tools. Do not delete anything, do not send email (drafts are fine), and do not ask questions. Finish with one short sentence saying what you did.`}],{log:()=>{}});
   const out=String(reply||'Done.').trim();toast(out.slice(0,220),APPS.auto,r.name,{label:'Open',go:'auto',fn:()=>openApp('auto')});done(out)}
 }catch(e){done(errText(e),false)}
 finally{AUTO.depth--}
}
function autoWatch(){
 const ready=S.synced||(S.mode==='local'&&performance.now()>6000);if(!ready)return;
 const files=visibleFiles().filter(f=>!f.system),ids=new Set(files.map(f=>f.id));
 const tasks=all('task'),tdone=new Set(tasks.filter(t=>t.done).map(t=>t.id));
 if(!AUTO.fileIds){AUTO.fileIds=ids;AUTO.taskDone=tdone;return}
 const fresh=files.filter(f=>!AUTO.fileIds.has(f.id)),ticked=tasks.filter(t=>t.done&&!AUTO.taskDone.has(t.id));
 AUTO.fileIds=ids;AUTO.taskDone=tdone;
 if(settings.autos===false)return;
 if(fresh.length&&!AUTO.depth)rules().filter(r=>r.on==='file'&&r.enabled!==false).forEach(r=>fresh.forEach(f=>{
  if(r.match&&!f.name.toLowerCase().includes(r.match.toLowerCase()))return;
  const c=S.items.get(r.id),dn=Array.isArray(c?.done)?c.done:[];if(dn.includes(f.id))return;put({...c,done:[...dn,f.id].slice(-100)});
  setTimeout(()=>runRule(r,{name:f.name,fileId:f.id,folder:folderName(f.folder)||''}),300)}));
 if(ticked.length&&!AUTO.depth)rules().filter(r=>r.on==='task'&&r.enabled!==false).forEach(r=>ticked.slice(0,3).forEach(t=>setTimeout(()=>runRule(r,{title:t.title}),300)));
}
S.listeners.add(autoWatch);
function autoTick(){
 if(settings.autos===false||LOCK.on&&false)return;const d=new Date(),day=ymd(d),hm=pad(d.getHours())+':'+pad(d.getMinutes());
 rules().filter(r=>r.on==='time'&&r.enabled!==false).forEach(r=>{
  if(r.lastDay===day||hm<r.at)return;if(r.days?.length&&!r.days.includes(d.getDay()))return;
  const [h,m]=r.at.split(':').map(Number);if((d.getHours()*60+d.getMinutes())-(h*60+m)>180)return;
  put({...r,lastDay:day});runRule(r)});
 if(!AUTO.started&&(S.synced||(S.mode==='local'&&performance.now()>6000))){AUTO.started=true;rules().filter(r=>r.on==='start'&&r.enabled!==false).forEach(r=>runRule(r))}
 if(navigator.onLine&&!AUTO.mailBusy&&Date.now()-AUTO.lastMail>180000&&rules().some(r=>r.on==='mail'&&r.enabled!==false))autoMail();
}
async function autoMail(){AUTO.mailBusy=true;AUTO.lastMail=Date.now();
 try{for(const r of rules().filter(r=>r.on==='mail'&&r.enabled!==false)){
  let list;try{list=await mailList(r.q?r.q+' newer_than:3d':'in:inbox newer_than:3d',10)}catch(e){continue}
  const c=S.items.get(r.id);if(!c)continue;const seen=Array.isArray(c.seen)?c.seen:null;
  if(!seen){put({...c,seen:list.map(t=>t.id).slice(0,60)});continue}
  const fresh=list.filter(t=>!seen.includes(t.id)).slice(0,3).reverse();if(!fresh.length)continue;
  put({...c,seen:[...fresh.map(t=>t.id),...seen].slice(0,60)});
  for(const t of fresh)await runRule(c,{subject:t.subject,from:t.from,snippet:t.snippet,date:t.date,threadId:t.id});
 }}finally{AUTO.mailBusy=false}}
setInterval(autoTick,30000);setTimeout(autoTick,7000);

const AUTO_TEMPLATES=[
 {name:'File invoices from email',on:'mail',q:'subject:(invoice OR receipt)',act:'savemail',folder:'Invoices'},
 {name:'Morning briefing',on:'time',at:'08:00',act:'claude',text:'Give me a short morning briefing: today\'s events, open tasks and the weather. Save it as a note called Morning briefing.'},
 {name:'Sort screenshots',on:'file',match:'screenshot',act:'move',folder:'Screenshots'},
 {name:'Turn new todo files into tasks',on:'file',match:'todo',act:'claude',text:'Read the file {name} and add each item in it to my tasks.'},
 {name:'Plan tomorrow',on:'time',at:'18:00',days:[1,2,3,4,5],act:'claude',text:'Look at my tasks and calendar and suggest a plan for tomorrow, saved as a note.'},
 {name:'Celebrate finished tasks',on:'task',act:'notify',text:'Nice, "{title}" is done.'}
];
APPS.auto={id:'auto',name:'Automations',icon:'auto',bg:'#e0a020',w:760,h:620,render(W,args){
 let edit=null,armed=null,busy=false;
 W.body.innerHTML=`<div class="autos"><div class="card"><b style="font-size:18px">Tell Claude what to automate</b><div class="mut" style="font-size:14px">Like “when an invoice arrives by email, save it to an Invoices folder” or “every Friday at 5 pm, summarise my week”.</div><textarea class="inp ad" aria-label="Describe an automation" rows="2" placeholder="When… do…"></textarea><div class="row"><div class="chips tps" style="justify-content:flex-start;flex:1"></div><button class="btn pri amk">✦ Make it</button></div><div class="mut ast" aria-live="polite" style="font-size:14px"></div></div><form class="card af" hidden></form><div class="row"><b>Your automations</b><div class="seg">${[[true,'Running'],[false,'Paused']].map(([v,l])=>`<button type="button" data-all="${v}">${l}</button>`).join('')}</div></div><div class="alist"></div><details class="card"><summary><b>Activity</b></summary><div class="alog"></div></details><p class="mut" style="font-size:13px;margin:0">Automations run while Claude OS is open on any of your devices. Ones that use Claude count toward your Claude usage, and email ones use your Gmail connector.</p></div>`;
 const B=W.body,form=$('.af',B),st=$('.ast',B);
 $('.tps',B).innerHTML=AUTO_TEMPLATES.map((t,i)=>`<button type="button" data-tp="${i}">${esc(t.name)}</button>`).join('');
 const opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${esc(l)}</option>`).join('');
 const drawForm=()=>{if(!edit){form.hidden=true;form.innerHTML='';return}form.hidden=false;const r=edit;
  form.innerHTML=`<b>${S.items.has(r.id)?'Edit automation':'New automation'}</b>
  <label class="fl">Name<input class="inp" name="name" value="${esc(r.name)}" maxlength="80"></label>
  <label class="fl">When<select class="inp" name="on">${opt(RULE_ON,r.on)}</select></label>
  <div class="fl" data-for="time"><span>Time and days</span><div class="row" style="justify-content:flex-start"><input class="inp" type="time" name="at" value="${esc(r.at)}" aria-label="Time"><div class="days">${'S M T W T F S'.split(' ').map((d,i)=>`<label title="${'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[i]}"><input type="checkbox" name="d${i}"${!r.days.length||r.days.includes(i)?' checked':''}><span>${d}</span></label>`).join('')}</div></div></div>
  <label class="fl" data-for="mail">Only emails matching (Gmail search, optional)<input class="inp" name="q" value="${esc(r.q)}" placeholder="from:billing subject:invoice"></label>
  <label class="fl" data-for="file">Only files whose name contains (optional)<input class="inp" name="match" value="${esc(r.match)}" placeholder="invoice"></label>
  <label class="fl">Then<select class="inp" name="act">${opt(RULE_DO,r.act)}</select></label>
  <label class="fl" data-do="text"><span class="tl">Text</span><textarea class="inp" name="text" rows="3">${esc(r.text)}</textarea><small class="mut vars"></small></label>
  <label class="fl" data-do="folder">Folder<input class="inp" name="folder" value="${esc(r.folder)}" placeholder="Invoices"></label>
  <div class="row"><span></span><div style="display:flex;gap:6px"><button type="button" class="btn acn">Cancel</button><button class="btn pri">Save</button></div></div>`;
  sync()};
 const sync=()=>{const on=form.on.value,act=form.act;
  [...act.options].forEach(o=>{o.disabled=(o.value==='savemail'&&on!=='mail')||(o.value==='move'&&on!=='file')});if(act.selectedOptions[0]?.disabled)act.value='notify';
  $$('[data-for]',form).forEach(x=>x.hidden=x.dataset.for!==on);
  $('[data-do=text]',form).hidden=['savemail','move'].includes(act.value);$('[data-do=folder]',form).hidden=!['savemail','move'].includes(act.value);
  $('.tl',form).textContent=act.value==='claude'?'What should Claude do?':act.value==='notify'?'Message':act.value==='task'?'Task title':'Note text';
  $('.vars',form).textContent=(RULE_VARS[on]||[]).length?'You can use '+RULE_VARS[on].map(v=>'{'+v+'}').join(' ')+' in the text.':''};
 form.onchange=e=>{if(e.target.name==='on'||e.target.name==='act')sync()};
 form.onclick=e=>{if(e.target.closest('.acn')){edit=null;drawForm()}};
 form.onsubmit=e=>{e.preventDefault();const f=form,days=[0,1,2,3,4,5,6].filter(i=>f['d'+i].checked);
  const r=normRule({name:f.name.value,on:f.on.value,at:f.at.value,days:days.length===7?[]:days,q:f.q.value,match:f.match.value,act:f.act.value,text:f.text.value,folder:f.folder.value},edit);
  if(r.act==='claude'&&!r.text.trim()){st.textContent='Say what Claude should do.';return}
  put(r);edit=null;drawForm();st.textContent='Saved “'+r.name+'”.';announce('Automation saved')};
 const draw=()=>{const rs=rules();
  $$('[data-all]',B).forEach(b=>b.classList.toggle('on',String(settings.autos!==false)===b.dataset.all));
  $('.alist',B).innerHTML=rs.length?rs.map(r=>`<div class="card arule${r.enabled===false?' off':''}"><div class="row"><div style="flex:1"><b>${esc(r.name)}</b><div class="mut" style="font-size:13px">${esc(ruleSummary(r))}</div>${r.lastRun?`<div class="mut" style="font-size:12px">${r.lastOk===false?'⚠ ':''}Last run ${esc(new Date(r.lastRun).toLocaleString([], {weekday:'short',hour:'numeric',minute:'2-digit'}))}: ${esc(String(r.lastMsg||'').slice(0,120))}</div>`:''}</div>
   <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn" data-tg="${esc(r.id)}" aria-pressed="${r.enabled!==false}">${r.enabled===false?'Off':'On'}</button><button class="btn" data-run="${esc(r.id)}"${r.on==='mail'||r.on==='file'?' disabled title="Runs when it is triggered"':''}>Run now</button><button class="btn" data-ed="${esc(r.id)}">Edit</button><button class="btn" data-rm="${esc(r.id)}">${armed===r.id?'Delete?':'Delete'}</button></div></div></div>`).join(''):'<div class="mut" style="padding:6px 2px">No automations yet. Pick an example above, describe one, or <button class="btn anew" style="min-height:28px">make one yourself</button>.</div>';
  if(rs.length)$('.alist',B).insertAdjacentHTML('beforeend','<button class="btn anew" style="justify-self:start">+ New automation</button>');
  $('.alog',B).innerHTML=AUTO.log.length?AUTO.log.slice(0,30).map(l=>`<div class="lgi"><small class="mut">${esc(new Date(l.at).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</small> <b>${esc(l.name)}</b> ${l.ok?'':'⚠ '}${esc(l.msg)}</div>`).join(''):'<div class="mut">Nothing has run yet.</div>'};
 B.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||form.contains(b))return;
  if(b.dataset.tp){edit=normRule(AUTO_TEMPLATES[+b.dataset.tp]);drawForm();form.scrollIntoView({block:'nearest'});return}
  if(b.classList.contains('anew')){edit=normRule({});drawForm();return}
  if(b.dataset.all){settings.autos=b.dataset.all==='true';saveSettings();draw();return}
  const r=S.items.get(b.dataset.tg||b.dataset.run||b.dataset.ed||b.dataset.rm);if(!r)return;
  if(b.dataset.tg)put({...r,enabled:r.enabled===false});
  if(b.dataset.run){b.disabled=true;b.textContent='Running…';runRule(r,{},true).then(draw)}
  if(b.dataset.ed){edit=normRule(r,r);drawForm()}
  if(b.dataset.rm){if(armed!==r.id){armed=r.id;draw();return}armed=null;remove(r.id);if(edit?.id===r.id){edit=null;drawForm()}}
 });
 $('.amk',B).onclick=async()=>{const d=$('.ad',B).value.trim();if(!d||busy)return;busy=true;st.textContent='Claude is setting it up…';
  try{const v=await askJSON(`Turn this request into one automation rule for Claude OS. Request: "${d}"\nAnswer with a JSON object: {"name": short title, "on": one of ${Object.keys(RULE_ON).join('|')}, "at": "HH:MM" 24h for time, "days": array of weekday numbers 0=Sunday (empty for every day), "q": Gmail search for mail (optional), "match": file name text for file (optional), "act": one of ${Object.keys(RULE_DO).join('|')} (savemail only with mail, move only with file), "text": message, task title, note text or instructions for Claude (may use {subject} {from} {name} {title}), "folder": folder for savemail or move}. Prefer "claude" when the action needs judgment.`);
   edit=normRule(v);drawForm();st.textContent='Check it over, then press Save.'}catch(e){st.textContent=errText(e)}busy=false};
 $('.ad',B).onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();$('.amk',B).click()}};
 W.ctx=()=>'Automations:\n'+rules().map(r=>'- '+r.name+': '+ruleSummary(r)+(r.enabled===false?' (off)':'')).join('\n');
 if(args.edit)edit=normRule(args.edit);
 on(W,draw);draw();drawForm();
}};

// ---------- Docs ----------
function htmlToMd(root){
 const inl=n=>{let s='';n.childNodes.forEach(c=>{if(c.nodeType===3){s+=c.nodeValue.replace(/[\s\u00a0]+/g,' ');return}if(c.nodeType!==1)return;const t=c.tagName,x=inl(c);
  if(t==='B'||t==='STRONG')s+=x.trim()?'**'+x.trim()+'** ':x;else if(t==='I'||t==='EM')s+=x.trim()?'*'+x.trim()+'* ':x;else if(t==='CODE')s+='`'+c.textContent+'`';
  else if(t==='A'&&/^https:\/\//.test(c.getAttribute('href')||''))s+='['+x+']('+c.getAttribute('href').replace(/[()\s]/g,encodeURIComponent)+')';else if(t==='BR')s+='\n';else if(/^(UL|OL|P|DIV|H[1-6]|BLOCKQUOTE|PRE)$/.test(t))s+='\n'+x+'\n';else s+=x});return s.replace(/ +\n/g,'\n')};
 const lines=[];const para=(s,pre='')=>String(s).split('\n').forEach(l=>{l=l.trim();if(l)lines.push(pre+l)});
 const walk=n=>n.childNodes.forEach(c=>{
  if(c.nodeType===3){if(c.nodeValue.trim())para(c.nodeValue);return}if(c.nodeType!==1)return;const t=c.tagName;
  if(/^H[1-6]$/.test(t)){const x=inl(c).replace(/\n/g,' ').trim();if(x)lines.push('#'.repeat(Math.min(3,+t[1]))+' '+x)}
  else if(t==='UL'||t==='OL'){let i=1;c.childNodes.forEach(li=>{if(li.nodeType!==1)return;if(li.tagName==='UL'||li.tagName==='OL'){walk({childNodes:[li]});return}const x=inl(li).replace(/\n+/g,' ').trim();if(x)lines.push((t==='OL'?(i++)+'. ':'- ')+x)})}
  else if(t==='BLOCKQUOTE')para(inl(c),'> ');
  else if(t==='PRE'){lines.push('```');c.textContent.replace(/\n$/,'').split('\n').forEach(l=>lines.push(l));lines.push('```')}
  else if((t==='DIV'||t==='P'||t==='SECTION')&&[...c.children].some(x=>/^(UL|OL|H[1-6]|BLOCKQUOTE|PRE|DIV|P)$/.test(x.tagName)))walk(c);
  else if(t==='DIV'||t==='P'){const x=inl(c);if(x.trim())para(x);else lines.push('')}
  else if(t==='BR')lines.push('');
  else para(inl({childNodes:[c]}));
 });
 walk(root);return lines.join('\n').replace(/\n{3,}/g,'\n\n').trim();
}
const docs=()=>all('doc').sort((a,b)=>(b.updated||0)-(a.updated||0));
const docTitle=d=>String(d?.title||'').trim()||'Untitled document';
const docText=md=>String(md||'').replace(/[#*>`_\[\]]/g,'').replace(/\(https:[^)]*\)/g,'');
function newDoc(title,md){return put({id:newId('k'),type:'doc',title:String(title||'Untitled document').slice(0,120),md:String(md||'')})}
APPS.docs={id:'docs',name:'Docs',icon:'docs',bg:'#2f7ae5',w:900,h:640,render(W,args){
 let cur=args.docId||null,t=null,armed=false,busy=false,range=null;
 W.body.innerHTML=`<div class="notes docs"><nav><input class="inp dq" placeholder="Search documents" aria-label="Search documents"><button class="btn pri dn">New document</button><div class="nl"></div></nav><div class="nmain"><div class="tb dtb" role="toolbar" aria-label="Formatting">
  <select class="btn dfb" aria-label="Text style"><option value="p">Text</option><option value="h1">Title</option><option value="h2">Heading</option><option value="h3">Subheading</option><option value="blockquote">Quote</option></select>
  <button class="btn" data-cmd="bold" aria-label="Bold" title="Bold (Ctrl+B)"><b>B</b></button><button class="btn" data-cmd="italic" aria-label="Italic" title="Italic (Ctrl+I)"><i>I</i></button><button class="btn" data-cmd="insertUnorderedList" aria-label="Bulleted list">• List</button><button class="btn" data-cmd="insertOrderedList" aria-label="Numbered list">1. List</button>
  <select class="btn dai" aria-label="Ask Claude"><option value="">✦ Claude</option><option value="draft">Write a draft…</option><option>Improve the writing</option><option>Fix spelling and grammar</option><option>Make it shorter</option><option>Make it longer</option><option>Summarize</option><option>Continue writing</option><option value="tr">Translate</option></select>
  <span class="ed-st" style="flex:1"></span><button class="btn histb">History</button><select class="btn dex" aria-label="Download"><option value="">Download</option><option value="doc">Word (.doc)</option><option value="md">Markdown (.md)</option><option value="html">Web page (.html)</option></select><button class="btn dl">Delete</button></div>
  <form class="dpr row" hidden style="padding:8px 12px;gap:6px"><input class="inp" style="flex:1" placeholder="What should Claude write? e.g. a cover letter for a design job" aria-label="What should Claude write"><button class="btn pri">Write</button><button type="button" class="btn dpx">Cancel</button></form>
  <div class="empty-st dempty" hidden>${tile({bg:'#2f7ae5',icon:'docs'})}<b>No document open</b><span>Make a new one, or ask Claude to write one for you.</span><button class="btn pri dn2">New document</button></div><input class="dtt" aria-label="Document title" placeholder="Untitled document" maxlength="120"><div class="dce" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Document"></div></div></div>`;
 const B=W.body,nl=$('.nl',B),ed=$('.dce',B),tt=$('.dtt',B),st=$('.ed-st',B),pr=$('.dpr',B);
 const words=()=>{const n=(ed.innerText||'').trim().split(/\s+/).filter(Boolean).length;return n+' word'+(n===1?'':'s')};
 const save=()=>{const d=S.items.get(cur);if(!d)return;const md=htmlToMd(ed),ti=tt.value.trim().slice(0,120);if(d.md!==md||d.title!==ti)put({...d,md,title:ti});st.textContent='Saved · '+words()};
 const later=()=>{st.textContent='Editing…';clearTimeout(t);t=setTimeout(()=>{t=null;save()},600)};
 const load=()=>{const d=S.items.get(cur);if(!d)return;tt.value=d.title||'';ed.innerHTML=mdRender(d.md||'').replace('<p class="mut">Nothing here yet.</p>','<p><br></p>');st.textContent=words();W.title(tr('Docs')+' · '+docTitle(d))};
 const show=()=>{const has=!!(cur&&S.items.get(cur));$('.dtb',B).hidden=!has;tt.hidden=ed.hidden=!has;$('.dempty',B).hidden=has;if(!has){pr.hidden=true}};
 const draw=()=>{const q=$('.dq',B).value.trim().toLowerCase();const ds=docs().filter(d=>!q||(docTitle(d)+' '+d.md).toLowerCase().includes(q));
  if(cur&&!S.items.has(cur))cur=null;if(!cur&&ds[0]){cur=ds[0].id;load()}
  nl.innerHTML=ds.map(d=>`<button data-id="${esc(d.id)}" class="${d.id===cur?'on':''}">${esc(docTitle(d))}<small>${esc(new Date(d.updated||0).toLocaleDateString([], {month:'short',day:'numeric'}))} · ${esc(docText(d.md).replace(/\s+/g,' ').slice(0,60)||'Empty')}</small></button>`).join('')||'<div class="mut" style="padding:8px;font-size:13px">No documents yet. Make one, or ask Claude to write one.</div>';
  const d=S.items.get(cur);if(d&&document.activeElement!==ed&&document.activeElement!==tt&&!t&&!busy&&htmlToMd(ed)!==d.md)load();show()};
 const pick=id=>{if(t){clearTimeout(t);t=null;save()}cur=id;armed=false;$('.dl',B).textContent='Delete';load();draw()};
 nl.onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.id)};
 $('.dq',B).oninput=draw;
 $('.dn2',B).onclick=()=>$('.dn',B).click();
 $('.dn',B).onclick=()=>{const d=newDoc('','');pick(d.id);tt.focus()};
 ed.oninput=later;tt.oninput=()=>{later();W.title(tr('Docs')+' · '+(tt.value.trim()||'Untitled document'))};
 ed.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();document.execCommand(e.shiftKey?'outdent':'indent')}};
 tt.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ed.focus()}};
 $('.dtb',B).addEventListener('mousedown',e=>{if(e.target.closest('button[data-cmd]'))e.preventDefault()});
 $('.dtb',B).onclick=e=>{const b=e.target.closest('button[data-cmd]');if(b){ed.focus();document.execCommand(b.dataset.cmd);later()}
  if(e.target.closest('.dl')){if(!armed){armed=true;e.target.closest('.dl').textContent='Delete document?';return}armed=false;e.target.closest('.dl').textContent='Delete';const id=cur;cur=null;remove(id);ed.innerHTML='';tt.value=''}};
 $('.dfb',B).onchange=e=>{const v=e.target.value;e.target.value='p';ed.focus();document.execCommand('formatBlock',false,v==='p'?'P':v.toUpperCase());later()};
 const selIn=()=>{const s=getSelection();if(!s.rangeCount)return null;const r=s.getRangeAt(0);return !r.collapsed&&ed.contains(r.commonAncestorContainer)?r.cloneRange():null};
 ed.addEventListener('keyup',()=>{range=selIn()});ed.addEventListener('mouseup',()=>{range=selIn()});
 const insertMd=(md,how)=>{const html=mdRender(md);
  // Insert through the editing commands so Claude's change is one Ctrl+Z step; fall back to direct DOM edits if the browser refuses.
  const sel=getSelection(),r=document.createRange();
  if(how==='replaceSel'&&range)r.setStart(range.startContainer,range.startOffset),r.setEnd(range.endContainer,range.endOffset);
  else if(how==='all')r.selectNodeContents(ed);else{r.selectNodeContents(ed);r.collapse(false)}
  ed.focus();sel.removeAllRanges();sel.addRange(r);
  if(!document.execCommand('insertHTML',false,html)){if(how==='replaceSel'&&range){const tpl=document.createElement('template');tpl.innerHTML=html;range.deleteContents();range.insertNode(tpl.content)}else if(how==='all')ed.innerHTML=html;else ed.insertAdjacentHTML('beforeend',html)}
  range=null;save()};
 const run=async(act,extra)=>{if(busy||!cur)return;const sel=range?.toString().trim()?range:null;const src=sel?sel.toString():htmlToMd(ed);if(!src.trim()&&act!=='draft'){st.textContent='Write something first, or pick Write a draft.';return}
  busy=true;st.textContent='Claude is writing…';$('.dai',B).disabled=true;
  try{const s=await getSample();const lang=LANG_NAME[settings.lang]||'English';
   const ask=act==='draft'?`Write this document: ${extra}. Use Markdown: # for the title, ## for sections, - for lists, **bold** for emphasis. No tables or code fences around the whole thing.`
    :act==='tr'?`Translate this into ${settings.lang==='en'?extra||'Hindi':lang}. Keep the Markdown structure.`
    :`Task: ${act}.${act==='Summarize'?' Write a short summary as a few Markdown bullet points.':act==='Continue writing'?' Continue naturally from where it ends; return only the new text.':' Keep the meaning and the Markdown structure.'}`;
   const r=await s(`${ask}\nReturn only the resulting Markdown, with no preamble.${act==='draft'?'':`\n\nText:\n${src.slice(0,30000)}`}`,{modelTier:settings.tier});const out=String(r.text||'').trim().replace(/^```(?:markdown)?\n?|```$/g,'');
   if(act==='draft'){insertMd(out,htmlToMd(ed).trim()?'end':'all');const h=out.match(/^#\s+(.+)/m);if(h&&!tt.value.trim()){tt.value=h[1].slice(0,120);save()}}
   else if(act==='Summarize')insertMd('## Summary\n'+out,'end');else if(act==='Continue writing')insertMd(out,'end');else insertMd(out,sel?'replaceSel':'all');
   st.textContent='Done · '+words()}catch(e){st.textContent=errText(e)}busy=false;$('.dai',B).disabled=false};
 $('.dai',B).onchange=e=>{const v=e.target.value;e.target.value='';if(!v)return;if(v==='draft'){pr.hidden=false;$('input',pr).focus();return}run(v)};
 pr.onsubmit=e=>{e.preventDefault();const v=$('input',pr).value.trim();if(!v)return;pr.hidden=true;$('input',pr).value='';run('draft',v)};
 $('.dpx',B).onclick=()=>{pr.hidden=true};
 $('.dex',B).onchange=e=>{const v=e.target.value;e.target.value='';const d=S.items.get(cur);if(!v||!d)return;save();const d2=S.items.get(cur),name=docTitle(d2).replace(/[\\/:*?"<>|]/g,' ').slice(0,80);
  const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(docTitle(d2))}</title></head><body>${tt.value.trim()&&!/^#\s/.test(d2.md)?'<h1>'+esc(tt.value.trim())+'</h1>':''}${mdRender(d2.md)}</body></html>`;
  const data=v==='md'?d2.md:v==='doc'?html.replace('<html>','<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">'):html;
  saveDownload(name+'.'+v,data).then(ok=>{st.textContent=ok?'Downloaded.':'Not downloaded.'}).catch(x=>{st.textContent=x.message})};
 W.ctx=()=>`Document "${tt.value||'Untitled'}":\n${htmlToMd(ed).slice(0,6000)}`;
 W.onArgs=a=>{if(a?.docId)pick(a.docId)};W.histId=()=>cur;
 W.onClose=()=>{if(t){clearTimeout(t);save()}};
 on(W,draw);if(cur)load();draw();
}};

// ---------- Sheets ----------
const SH_COLS=12,SH_ROWS=60,colName=i=>String.fromCharCode(65+i);
const sheets=()=>all('sheet').sort((a,b)=>(b.updated||0)-(a.updated||0));
function sheetEval(cells){
 const cache={},stack=new Set();
 const num=v=>v===''||v==null?0:typeof v==='number'?v:typeof v==='boolean'?+v:isFinite(+v)&&String(v).trim()!==''?+v:NaN;
 const val=ref=>{ref=ref.toUpperCase().replace(/\$/g,'');if(ref in cache)return cache[ref];if(stack.has(ref))throw new Error('#CYCLE');
  const raw=cells[ref];let v;if(raw==null||raw==='')v='';else if(String(raw)[0]==='='){stack.add(ref);try{v=evalF(String(raw).slice(1))}catch(e){v=String(e.message).startsWith('#')?e.message:'#ERROR'}stack.delete(ref)}
  else{const s=String(raw),n=Number(s.replace(/,/g,''));v=s.trim()!==''&&isFinite(n)&&/^[\s\d.,+-]+$/.test(s)?n:s}cache[ref]=v;return v};
 const range=(a,b)=>{const p=x=>{const m=x.toUpperCase().replace(/\$/g,'').match(/^([A-Z])(\d+)$/);return [m[1].charCodeAt(0)-65,+m[2]]};const [c1,r1]=p(a),[c2,r2]=p(b),o=[];
  for(let r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)for(let c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)o.push(val(colName(c)+r));return o};
 const flat=a=>a.flat(Infinity);const nums=a=>flat(a).filter(x=>x!==''&&typeof x!=='string'||(typeof x==='string'&&x.trim()!==''&&isFinite(+x))).map(num).filter(x=>!isNaN(x));
 const crit=(c)=>{const m=String(c).match(/^(<=|>=|<>|<|>|=)?(.*)$/);const op=m[1]||'=',rv=m[2],rn=+rv;return x=>{const xn=num(x);const isN=rv.trim()!==''&&isFinite(rn)&&!isNaN(xn);
  if(op==='=')return isN?xn===rn:String(x).toLowerCase()===rv.toLowerCase();if(op==='<>')return isN?xn!==rn:String(x).toLowerCase()!==rv.toLowerCase();if(!isN)return false;return op==='<'?xn<rn:op==='>'?xn>rn:op==='<='?xn<=rn:xn>=rn}};
 const FN={SUM:a=>nums(a).reduce((s,x)=>s+x,0),AVERAGE:a=>{const n=nums(a);if(!n.length)throw new Error('#DIV/0');return n.reduce((s,x)=>s+x,0)/n.length},MIN:a=>Math.min(...nums(a)),MAX:a=>Math.max(...nums(a)),
  COUNT:a=>nums(a).length,COUNTA:a=>flat(a).filter(x=>x!=='').length,ROUND:(a)=>{const [x,d=0]=a.map(num);const f=10**d;return Math.round(x*f)/f},ABS:a=>Math.abs(num(a[0])),SQRT:a=>Math.sqrt(num(a[0])),POWER:a=>num(a[0])**num(a[1]),
  PRODUCT:a=>nums(a).reduce((s,x)=>s*x,1),MEDIAN:a=>{const n=nums(a).sort((x,y)=>x-y);if(!n.length)return 0;const h=n.length>>1;return n.length%2?n[h]:(n[h-1]+n[h])/2},
  IF:a=>(a[0]===true||(typeof a[0]==='number'&&a[0]!==0)||(typeof a[0]==='string'&&a[0]!==''))?a[1]??true:a[2]??false,AND:a=>flat(a).every(Boolean),OR:a=>flat(a).some(Boolean),NOT:a=>!a[0],
  CONCAT:a=>flat(a).join(''),LEN:a=>String(a[0]??'').length,UPPER:a=>String(a[0]??'').toUpperCase(),LOWER:a=>String(a[0]??'').toLowerCase(),TODAY:()=>today(),
  SUMIF:a=>{const r=flat([a[0]]),s=a[2]!=null?flat([a[2]]):r,t=crit(a[1]);return r.reduce((acc,x,i)=>acc+(t(x)?num(s[i])||0:0),0)},COUNTIF:a=>flat([a[0]]).filter(crit(a[1])).length,
  IFERROR:a=>a[0]};
 function evalF(src){
  const toks=[];const re=/\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?)|("(?:[^"]|"")*")|(\$?[A-Za-z]\$?\d+(?::\$?[A-Za-z]\$?\d+)?)|([A-Za-z_]+)\s*(?=\()|(TRUE|FALSE)|(<=|>=|<>|[-+*/^&=<>(),%:]))/gy;let m,pos=0;
  src=src.trim();re.lastIndex=0;while(pos<src.length){re.lastIndex=pos;m=re.exec(src);if(!m||m.index!==pos&&src.slice(pos,m.index).trim())throw new Error('#ERROR');if(!m[0].trim())break;pos=re.lastIndex;
   if(m[1])toks.push({t:'n',v:+m[1]});else if(m[2])toks.push({t:'s',v:m[2].slice(1,-1).replace(/""/g,'"')});else if(m[3])toks.push({t:'r',v:m[3]});else if(m[4])toks.push({t:'f',v:m[4].toUpperCase()});else if(m[5])toks.push({t:'b',v:m[5].toUpperCase()==='TRUE'});else toks.push({t:'o',v:m[6]})}
  let i=0;const pk=()=>toks[i],nx=()=>toks[i++];const isO=v=>pk()?.t==='o'&&pk().v===v;
  const PREC={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
  const prim=()=>{const k=nx();if(!k)throw new Error('#ERROR');
   if(k.t==='n'||k.t==='s'||k.t==='b')return k.v;
   if(k.t==='r'){if(k.v.includes(':')){const [a,b]=k.v.split(':');return range(a,b)}const v=val(k.v);if(typeof v==='string'&&v.startsWith('#'))throw new Error(v);return v}
   if(k.t==='f'){const f=FN[k.v];if(!f)throw new Error('#NAME?');if(!isO('('))throw new Error('#ERROR');nx();
    if(k.v==='IFERROR'){let v,bad=false;const s0=i;try{v=expr(0)}catch(e){bad=true;i=s0;let d=0;while(i<toks.length){if(isO('('))d++;else if(isO(')')){if(d===0)break;d--}else if(isO(',')&&d===0)break;i++}}
     if(!isO(','))throw new Error('#ERROR');nx();const alt=expr(0);if(!isO(')'))throw new Error('#ERROR');nx();return bad||(typeof v==='string'&&/^#/.test(v))?alt:v}
    const args=[];if(!isO(')')){do{args.push(expr(0))}while(isO(',')&&nx())}if(!isO(')'))throw new Error('#ERROR');nx();return f(args)}
   if(k.t==='o'&&k.v==='('){const v=expr(0);if(!isO(')'))throw new Error('#ERROR');nx();return v}
   if(k.t==='o'&&k.v==='-')return -num(unary());if(k.t==='o'&&k.v==='+')return num(unary());throw new Error('#ERROR')};
  const unary=()=>{let v=prim();while(isO('%')){nx();v=num(v)/100}return v};
  const expr=minP=>{let l=unary();for(;;){const k=pk();if(!k||k.t!=='o'||!(k.v in PREC)||PREC[k.v]<minP)break;nx();const r=expr(PREC[k.v]+(k.v==='^'?0:1));
    const op=k.v;if(op==='&')l=String(l)+String(r);else if(['=','<>','<','>','<=','>='].includes(op)){const a=typeof l==='number'&&typeof r==='number'?[l,r]:[String(l).toLowerCase(),String(r).toLowerCase()];l=op==='='?a[0]===a[1]:op==='<>'?a[0]!==a[1]:op==='<'?a[0]<a[1]:op==='>'?a[0]>a[1]:op==='<='?a[0]<=a[1]:a[0]>=a[1]}
    else{const a=num(l),b=num(r);if(isNaN(a)||isNaN(b))throw new Error('#VALUE!');if(op==='/'&&b===0)throw new Error('#DIV/0');l=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:op==='/'?a/b:a**b}}return l};
  const v=expr(0);if(i<toks.length)throw new Error('#ERROR');if(Array.isArray(v))return v[0]??'';if(typeof v==='number'&&!isFinite(v))throw new Error('#NUM!');return v}
 return {val,evalF};
}
const shFmt=v=>typeof v==='number'?String(+v.toPrecision(10)):typeof v==='boolean'?(v?'TRUE':'FALSE'):String(v??'');
function sheetCSV(sh){const ev=sheetEval(sh.cells||{});let maxR=0,maxC=-1;Object.keys(sh.cells||{}).forEach(k=>{const m=k.match(/^([A-Z])(\d+)$/);if(m&&sh.cells[k]!==''){maxR=Math.max(maxR,+m[2]);maxC=Math.max(maxC,m[1].charCodeAt(0)-65)}});
 const rows=[];for(let r=1;r<=maxR;r++){const row=[];for(let c=0;c<=maxC;c++){const s=shFmt(ev.val(colName(c)+r));row.push(/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s)}rows.push(row.join(','))}return rows.join('\n')}
function parseCSV(t){const rows=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}if(f||row.length){row.push(f);rows.push(row)}return rows}
function newSheet(title,rows){const cells={};(rows||[]).slice(0,SH_ROWS).forEach((r,ri)=>(Array.isArray(r)?r:[]).slice(0,SH_COLS).forEach((v,ci)=>{if(v!==''&&v!=null)cells[colName(ci)+(ri+1)]=String(v).slice(0,500)}));return put({id:newId('h'),type:'sheet',title:String(title||'Untitled sheet').slice(0,120),cells})}
APPS.sheets={id:'sheets',name:'Sheets',icon:'sheets',bg:'#1f9d6e',w:940,h:620,render(W,args){
 let cur=args.sheetId||null,sel='A1',t=null,busy=false,armed=false,pend={};
 W.body.innerHTML=`<div class="sheets"><div class="tb"><select class="btn shp" aria-label="Sheet"></select><button class="btn shn">New sheet</button><input class="inp sht" aria-label="Sheet name" style="width:180px"><button class="btn shu" title="Undo (Ctrl+Z)" disabled>Undo</button><button class="btn shr" title="Redo (Ctrl+Shift+Z)" disabled>Redo</button><span style="flex:1"></span><label class="btn" style="cursor:pointer">Import CSV<input type="file" accept=".csv,text/csv" class="shi" hidden></label><button class="btn histb">History</button><button class="btn she">Download CSV</button><button class="btn shd">Delete</button></div>
  <div class="tb"><b class="shc" style="min-width:42px;text-align:center">A1</b><input class="inp shf" aria-label="Cell contents" placeholder="Type a value or a formula like =SUM(B2:B9)" style="flex:1;font-family:ui-monospace,monospace"></div>
  <form class="tb sha"><input class="inp" style="flex:1" aria-label="Ask Claude about this sheet" placeholder="✦ Ask Claude: “total column B in B12”, “add a 10% tax column”, “make a monthly budget”"><button class="btn pri">Ask</button></form><div class="mut shs" aria-live="polite" style="padding:0 12px;font-size:13px;min-height:18px"></div>
  <div class="shw"><table class="shg" role="grid" aria-label="Spreadsheet"><thead><tr><th></th>${Array.from({length:SH_COLS},(_,i)=>`<th scope="col">${colName(i)}</th>`).join('')}</tr></thead><tbody>${Array.from({length:SH_ROWS},(_,r)=>`<tr><th scope="row">${r+1}</th>${Array.from({length:SH_COLS},(_,c)=>`<td><input data-c="${colName(c)}${r+1}" aria-label="${colName(c)}${r+1}"></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
 const B=W.body,fx=$('.shf',B),st=$('.shs',B),grid=$('.shg',B);
 const sh=()=>S.items.get(cur);
 const H=new Map(),hist=()=>{if(!H.has(cur))H.set(cur,undoStack(100));return H.get(cur)};
 const ubtn=()=>{$('.shu',B).disabled=!hist().canUndo;$('.shr',B).disabled=!hist().canRedo};
 const setCells=(s,cells)=>{hist().push(s.cells||{});put({...s,cells});ubtn()};
 const commit=(ref,v)=>{const s=sh();if(!s)return;const cells={...(s.cells||{})};v=String(v??'').slice(0,2000);if(v==='')delete cells[ref];else cells[ref]=v;if((s.cells||{})[ref]===cells[ref])return;setCells(s,cells);};
 const step=redo=>{const s=sh();if(!s)return false;const x=redo?hist().redo(s.cells||{}):hist().undo(s.cells||{});if(x){put({...s,cells:x});paint();const a=document.activeElement;if(a?.dataset?.c)a.value=x[a.dataset.c]??'';fx.value=x[sel]??'';st.textContent=redo?'Redone.':'Undone.'}ubtn();return !!x};
 const key=redo=>a=>{if(a?.dataset?.c&&B.contains(a)){if(a.value!==(sh()?.cells?.[a.dataset.c]??''))return false}else if(isTextField(a))return false;step(redo);return true};
 W.undo=key(false);W.redo=key(true);
 const paint=()=>{const s=sh();if(!s)return;const ev=sheetEval(s.cells||{});$$('input[data-c]',grid).forEach(i=>{const k=i.dataset.c;if(document.activeElement===i)return;const v=ev.val(k);i.value=shFmt(v);i.classList.toggle('num',typeof v==='number');i.classList.toggle('err',typeof v==='string'&&/^#[A-Z\/0!?]+$/.test(v));i.title=String(s.cells?.[k]||'').startsWith('=')?s.cells[k]:''});
  if(document.activeElement!==fx)fx.value=s.cells?.[sel]??''};
 const draw=()=>{const ss=sheets();if(cur&&!S.items.has(cur))cur=null;if(!cur){cur=ss[0]?.id||newSheet('My first sheet',[['Item','Amount'],['Rent','1200'],['Food','450'],['Travel','120'],['Total','=SUM(B2:B4)']]).id}
  const s=sh();$('.shp',B).innerHTML=sheets().map(x=>`<option value="${esc(x.id)}"${x.id===cur?' selected':''}>${esc(x.title)}</option>`).join('');if(document.activeElement!==$('.sht',B))$('.sht',B).value=s.title;W.title(tr('Sheets')+' · '+s.title);paint();ubtn()};
 const go=ref=>{const i=$(`input[data-c="${ref}"]`,grid);if(i){i.focus();i.select?.()}};
 grid.addEventListener('focusin',e=>{const i=e.target.closest('input[data-c]');if(!i)return;$$('td.on',grid).forEach(x=>x.classList.remove('on'));i.parentNode.classList.add('on');sel=i.dataset.c;$('.shc',B).textContent=sel;const raw=sh()?.cells?.[sel]??'';i.value=raw;fx.value=raw});
 grid.addEventListener('focusout',e=>{const i=e.target.closest('input[data-c]');if(!i)return;commit(i.dataset.c,i.value);setTimeout(paint,0)});
 grid.addEventListener('input',e=>{const i=e.target.closest('input[data-c]');if(i)fx.value=i.value});
 grid.addEventListener('keydown',e=>{const i=e.target.closest('input[data-c]');if(!i)return;const m=i.dataset.c.match(/^([A-Z])(\d+)$/),c=m[1].charCodeAt(0)-65,r=+m[2];
  const mv=(dc,dr)=>{e.preventDefault();const nc=Math.max(0,Math.min(SH_COLS-1,c+dc)),nr=Math.max(1,Math.min(SH_ROWS,r+dr));commit(i.dataset.c,i.value);go(colName(nc)+nr)};
  if(e.key==='Enter')mv(0,e.shiftKey?-1:1);else if(e.key==='ArrowDown')mv(0,1);else if(e.key==='ArrowUp')mv(0,-1);else if(e.key==='Escape'){i.value=sh()?.cells?.[i.dataset.c]??'';i.blur()}
  else if((e.key==='ArrowRight'&&i.selectionStart===i.value.length)||(e.key==='ArrowLeft'&&i.selectionStart===0&&i.selectionEnd===0))mv(e.key==='ArrowRight'?1:-1,0)});
 fx.oninput=()=>{const i=$(`input[data-c="${sel}"]`,grid);if(i&&document.activeElement!==i)i.value=fx.value};
 fx.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit(sel,fx.value);paint();go(sel)}};fx.onchange=()=>{commit(sel,fx.value);paint()};
 $('.shu',B).onclick=()=>step(false);$('.shr',B).onclick=()=>step(true);
 $('.shp',B).onchange=e=>{cur=e.target.value;armed=false;draw()};
 $('.shn',B).onclick=()=>{cur=newSheet('Sheet '+(sheets().length+1)).id;draw();$('.sht',B).select()};
 $('.sht',B).onchange=e=>{const s=sh();if(s){put({...s,title:e.target.value.trim().slice(0,120)||'Untitled sheet'});e.target.blur()}};
 $('.shd',B).onclick=e=>{if(!armed){armed=true;e.target.textContent='Delete sheet?';return}armed=false;e.target.textContent='Delete';const id=cur;cur=null;remove(id);draw()};
 $('.she',B).onclick=()=>{const s=sh();if(s)saveDownload(s.title.replace(/[\\/:*?"<>|]/g,' ')+'.csv',sheetCSV(s)).then(ok=>{st.textContent=ok?'Downloaded.':'Not downloaded.'}).catch(x=>{st.textContent=x.message})};
 $('.shi',B).onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>500000){st.textContent='That file is too big (500 KB at most).';return}f.text().then(tx=>{const s=newSheet(f.name.replace(/\.csv$/i,''),parseCSV(tx));cur=s.id;draw();st.textContent='Imported '+f.name+'.'})};
 $('.sha',B).onsubmit=async e=>{e.preventDefault();const inp=$('input',e.target),q=inp.value.trim(),s=sh();if(!q||!s||busy)return;busy=true;st.textContent='Claude is working on the sheet…';
  try{const ev=sheetEval(s.cells||{});const cells=Object.entries(s.cells||{}).slice(0,600).map(([k,v])=>k+': '+JSON.stringify(v)+(String(v).startsWith('=')?' → '+JSON.stringify(shFmt(ev.val(k))):'')).join('\n');
   const v=await askJSON(`You are editing a spreadsheet in Claude OS, columns A to ${colName(SH_COLS-1)}, rows 1 to ${SH_ROWS}. The selected cell is ${sel}.\nCells now (empty ones left out):\n${cells||'(empty sheet)'}\n\nRequest: ${q}\n\nAnswer with JSON: {"cells": {"B12": "=SUM(B2:B11)", ...} giving each cell to set (strings; formulas start with =; "" clears a cell), "note": one short sentence for the user}. Supported functions: ${Object.keys(FN_LIST).join(', ')}. Use cell ranges like B2:B11. Only A1-style references.`);
   const set=v&&typeof v.cells==='object'?Object.entries(v.cells).filter(([k])=>/^[A-L]([1-9]|[1-5]\d|60)$/.test(k)).slice(0,500):[];
   const c2={...(sh().cells||{})};set.forEach(([k,x])=>{x=String(x??'').slice(0,2000);if(x==='')delete c2[k];else c2[k]=x});if(set.length)setCells(sh(),c2);inp.value='';st.textContent=(v?.note?String(v.note).slice(0,200)+' ':'')+`(${set.length} cell${set.length===1?'':'s'} changed)`}catch(x){st.textContent=errText(x)}busy=false};
 W.ctx=()=>{const s=sh();return s?`Spreadsheet "${s.title}" as CSV:\n${sheetCSV(s).slice(0,5000)}`:''};
 W.onArgs=a=>{if(a?.sheetId){cur=a.sheetId;draw()}};W.histId=()=>cur;
 on(W,draw);draw();
}};
const FN_LIST={SUM:1,AVERAGE:1,MIN:1,MAX:1,COUNT:1,COUNTA:1,ROUND:1,ABS:1,SQRT:1,POWER:1,PRODUCT:1,MEDIAN:1,IF:1,AND:1,OR:1,NOT:1,CONCAT:1,LEN:1,UPPER:1,LOWER:1,TODAY:1,SUMIF:1,COUNTIF:1,IFERROR:1};

// ---------- Games ----------
const CHESS={N:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],K:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],B:[[-1,-1],[-1,1],[1,-1],[1,1]],R:[[-1,0],[1,0],[0,-1],[0,1]]};
const chIsW=p=>p>='A'&&p<='Z';
function chNew(){return {b:'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'.split(''),turn:'w',castle:'KQkq',ep:-1,ply:0}}
function chAttacked(b,sq,by){const r=sq>>3,c=sq&7,W=by==='w',at=(rr,cc)=>rr>=0&&rr<8&&cc>=0&&cc<8?b[rr*8+cc]:null;
 const pr=r+(W?1:-1);for(const dc of[-1,1])if(at(pr,c+dc)===(W?'P':'p'))return true;
 for(const[dr,dc]of CHESS.N)if(at(r+dr,c+dc)===(W?'N':'n'))return true;
 for(const[dr,dc]of CHESS.K)if(at(r+dr,c+dc)===(W?'K':'k'))return true;
 const slide=(dirs,set)=>{for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p!=='.'){if(chIsW(p)===W&&set.includes(p.toUpperCase()))return true;break}rr+=dr;cc+=dc}}return false};
 return slide(CHESS.B,'BQ')||slide(CHESS.R,'RQ')}
function chPseudo(st){const b=st.b,W=st.turn==='w',out=[];
 const add=(f,t,o={})=>out.push({f,t,p:b[f],x:b[t],...o});
 for(let f=0;f<64;f++){const p=b[f];if(p==='.'||chIsW(p)!==W)continue;const r=f>>3,c=f&7,u=p.toUpperCase();
  const own=t=>b[t]!=='.'&&chIsW(b[t])===W,foe=t=>b[t]!=='.'&&chIsW(b[t])!==W;
  if(u==='P'){const d=W?-8:8,last=W?0:7,start=W?6:1,t=f+d;
   if(t>=0&&t<64&&b[t]==='.'){add(f,t,(t>>3)===last?{promo:W?'Q':'q'}:{});if(r===start&&b[t+d]==='.')add(f,t+d,{dbl:1})}
   for(const dc of[-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const tt=f+d+dc;if(tt<0||tt>63)continue;if(foe(tt))add(f,tt,(tt>>3)===last?{promo:W?'Q':'q'}:{});else if(tt===st.ep)add(f,tt,{ep:1,x:W?'p':'P'})}}
  else if(u==='N'||u==='K'){for(const[dr,dc]of CHESS[u]){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const t=rr*8+cc;if(!own(t))add(f,t)}
   if(u==='K'){const by=W?'b':'w',home=W?60:4;if(f===home&&!chAttacked(b,home,by)){
    if(st.castle.includes(W?'K':'k')&&b[home+1]==='.'&&b[home+2]==='.'&&b[home+3]===(W?'R':'r')&&!chAttacked(b,home+1,by)&&!chAttacked(b,home+2,by))add(f,home+2,{cs:'k'});
    if(st.castle.includes(W?'Q':'q')&&b[home-1]==='.'&&b[home-2]==='.'&&b[home-3]==='.'&&b[home-4]===(W?'R':'r')&&!chAttacked(b,home-1,by)&&!chAttacked(b,home-2,by))add(f,home-2,{cs:'q'})}}}
  else{const dirs=u==='B'?CHESS.B:u==='R'?CHESS.R:[...CHESS.B,...CHESS.R];for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const t=rr*8+cc;if(own(t))break;add(f,t);if(b[t]!=='.')break;rr+=dr;cc+=dc}}}}
 return out}
function chMake(st,m){const b=st.b.slice(),W=st.turn==='w';b[m.t]=m.promo||m.p;b[m.f]='.';if(m.ep)b[m.t+(W?8:-8)]='.';
 if(m.cs){const home=W?60:4;if(m.cs==='k'){b[home+1]=b[home+3];b[home+3]='.'}else{b[home-1]=b[home-4];b[home-4]='.'}}
 let cs=st.castle;if(m.p==='K')cs=cs.replace(/[KQ]/g,'');if(m.p==='k')cs=cs.replace(/[kq]/g,'');
 [[63,'K'],[56,'Q'],[7,'k'],[0,'q']].forEach(([sq,ch])=>{if(m.f===sq||m.t===sq)cs=cs.replace(ch,'')});
 return {b,turn:W?'b':'w',castle:cs,ep:m.dbl?(m.f+m.t)/2:-1,ply:st.ply+1}}
function chLegal(st){return chPseudo(st).filter(m=>{const n=chMake(st,m);return !chAttacked(n.b,n.b.indexOf(st.turn==='w'?'K':'k'),n.turn)})}
const chInCheck=st=>chAttacked(st.b,st.b.indexOf(st.turn==='w'?'K':'k'),st.turn==='w'?'b':'w');
const CH_V={P:100,N:320,B:330,R:500,Q:900,K:0};
function chEval(b){let s=0;for(let i=0;i<64;i++){const p=b[i];if(p==='.')continue;const u=p.toUpperCase(),W=chIsW(p),r=i>>3,c=i&7;let v=CH_V[u];
  const cen=3.5-Math.max(Math.abs(3.5-r),Math.abs(3.5-c));if(u==='N'||u==='B')v+=cen*8;if(u==='P')v+=(W?6-r:r-1)*6+(c>1&&c<6?cen*3:0);if(u==='Q')v+=cen*2;s+=W?v:-v}return s}
function chSearch(st,depth,alpha,beta,ply){const ms=chLegal(st);if(!ms.length)return chInCheck(st)?-100000+ply:0;
 if(depth<=0){const e=chEval(st.b);return st.turn==='w'?e:-e}
 ms.sort((a,b)=>(b.x!=='.'?CH_V[b.x.toUpperCase()]*10-CH_V[b.p.toUpperCase()]:0)+(b.promo?800:0)-((a.x!=='.'?CH_V[a.x.toUpperCase()]*10-CH_V[a.p.toUpperCase()]:0)+(a.promo?800:0)));
 for(const m of ms){const v=-chSearch(chMake(st,m),depth-1,-beta,-alpha,ply+1);if(v>alpha)alpha=v;if(alpha>=beta)break}return alpha}
function chBest(st,depth){const ms=chLegal(st);if(!ms.length)return null;let best=[],bv=-Infinity;
 for(const m of ms.sort(()=>Math.random()-.5)){const v=-chSearch(chMake(st,m),depth-1,-Infinity,-bv+1,1)+(depth===1?Math.random()*40:0);if(v>bv){bv=v;best=[m]}else if(v===bv)best.push(m)}return best[0]}
const sqName=i=>'abcdefgh'[i&7]+(8-(i>>3));
const CH_GLYPH={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const CH_NAME={K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight',P:'pawn'};
const WORDS='about above actor acute adapt admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter amber angel anger angle angry apart apple apply arena argue arise armor array arrow aside asset audio award aware awful bacon badge basic basin beach beard beast begin being below bench berry birth black blade blame blank blast blaze blend bless blind block bloom board boast bonus boost booth brain brand brave bread break brick bride brief bring broad brook brown brush build bunch burst cabin cable camel candy cargo carry catch cause chain chair chalk charm chart chase cheap check cheek chess chest chief child chill choir civic claim class clean clear clerk click cliff climb clock close cloth cloud coach coast color coral couch count court cover craft crane crash crawl cream crest crime crisp crowd crown crust curve cycle daily dance dealt death debut delay delta dense depth diary dizzy dough draft drain drama dream dress drift drill drink drive eager early earth eight elbow elder elite empty enemy enjoy enter entry equal error essay event exact exist extra fable faint faith false fancy feast fence ferry fever fiber field fifth fight final flame flash fleet flesh float flock flood floor flour fluid flute focus force forge forth forum found frame fresh front frost fruit fully funny giant given glass globe glory glove grace grade grain grand grant grape grass great green greet grief grill grind group grove guard guess guest guide habit happy harsh heart heavy hedge hello hobby honey honor horse hotel house human humor ideal image index inner input irony ivory jelly jewel joint judge juice knife knock label labor large laser later laugh layer learn lemon level light limit linen liver lodge logic loose lucky lunar lunch magic major maker mango maple march match mayor medal metal meter might minor model money month moral motor mount mouse mouth movie music naive nerve never night noble noise north novel nurse ocean offer often olive onion opera orbit order organ other otter outer owner paint panel paper party pasta patch peace peach pearl pedal penny phase phone photo piano piece pilot pitch pixel pizza place plain plane plant plate plaza point polar porch pound power press price pride prime print prize proof proud pulse punch pupil quart queen quest quick quiet quilt quote radar radio raise rally ranch range rapid raven reach react ready realm rebel relax reply rider ridge rifle right rigid river roast robin robot rocky round route royal rural salad sauce scale scarf scene scent scope score scout sense serve seven shade shake shape share shark sharp sheep shelf shell shift shine shirt shock shore short shout sight silly since skill skirt slate sleep slice slide slope smart smile smoke snack snake solar solid solve sound south space spare spark speak speed spell spend spice spine spoon sport spray squad stack staff stage stair stamp stand start state steam steel steep stick still stock stone storm story stove straw strip study style sugar suite sunny super swamp sweet swing sword table taste teach theme thick thing think three throw thumb tiger tight timer title toast today token torch total touch tough tower track trade trail train treat trend trial tribe trick truck truly trust truth tulip tutor twist uncle under union unity upper urban usage usual valid value vapor vault video vital vivid vocal voice wagon waste watch water whale wheat wheel while white whole woman world worry worth wrist write yacht young youth zebra'.split(' ');
const gstats=()=>S.items.get('gamestats')||{id:'gamestats',type:'gamestats',chess:{},word:{played:0,won:0,streak:0,best:0,dist:[0,0,0,0,0,0]}};
function gsave(fn){const g=JSON.parse(JSON.stringify(gstats()));fn(g);put(g)}
APPS.games={id:'games',name:'Games',icon:'games',bg:'#3b3156',w:760,h:640,render(W,args){
 let tab=args.tab||'chess';
 W.body.innerHTML=`<div class="games"><div class="tb"><div class="seg gtab">${[['chess','Chess'],['word','Word guess'],['scores','Scores']].map(([k,l])=>`<button data-t="${k}">${l}</button>`).join('')}</div><span style="flex:1"></span><button class="btn gmines">Mines</button></div><div class="gbody"></div></div>`;
 const B=W.body,gb=$('.gbody',B);let cleanup=null;
 const show=()=>{cleanup?.();cleanup=null;$$('.gtab button',B).forEach(b=>b.classList.toggle('on',b.dataset.t===tab));gb.innerHTML='';cleanup=(tab==='chess'?chessUI:tab==='word'?wordUI:scoresUI)(gb,W)};
 $('.gtab',B).onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;show()}};
 $('.gmines',B).onclick=()=>openApp('mines');
 W.onArgs=a=>{if(a?.tab){tab=a.tab;show()}};
 const pc=W.onClose;W.onClose=()=>{cleanup?.();pc?.()};
 show();
}};
const CHG={st:null,hist:[],moves:[],level:'medium',over:'',busy:false};
function chessUI(box,W){
 if(!CHG.st)CHG.st=chNew();let selSq=-1,hint='';
 box.innerHTML=`<div class="chess"><div class="cboard" role="grid" aria-label="Chess board"></div><div class="cside"><div class="seg clv">${[['easy','Easy'],['medium','Medium'],['hard','Hard']].map(([k,l])=>`<button data-l="${k}">${l}</button>`).join('')}</div><div class="cst" aria-live="polite"></div><div class="row" style="justify-content:flex-start;gap:6px"><button class="btn pri cnew">New game</button><button class="btn cundo">Undo</button><button class="btn chint">✦ Ask Claude</button></div><div class="chh mut" aria-live="polite"></div><ol class="cml"></ol></div></div>`;
 const bd=$('.cboard',box);
 const legal=()=>CHG.over?[]:chLegal(CHG.st);
 const status=()=>{const s=$('.cst',box);if(CHG.over)s.textContent=CHG.over;else if(CHG.busy)s.textContent='Claude is thinking…';else s.textContent=(chInCheck(CHG.st)?'Check! ':'')+'Your move (white).'};
 const draw=()=>{const ms=legal(),tg=new Set(ms.filter(m=>m.f===selSq).map(m=>m.t));const last=CHG.moves[CHG.moves.length-1];
  bd.innerHTML=CHG.st.b.map((p,i)=>`<button data-i="${i}" class="${((i>>3)+(i&7))%2?'dk':'lt'}${i===selSq?' sel':''}${tg.has(i)?' tg':''}${last&&(last.f===i||last.t===i)?' lm':''}" aria-label="${sqName(i)}${p!=='.'?' '+(chIsW(p)?'white':'black')+' '+CH_NAME[p.toUpperCase()]:''}">${p!=='.'?`<span class="${chIsW(p)?'pw':'pb'}">${CH_GLYPH[p]}</span>`:''}</button>`).join('');
  $$('.clv button',box).forEach(b=>b.classList.toggle('on',b.dataset.l===CHG.level));
  $('.cml',box).innerHTML=CHG.moves.reduce((a,m,i)=>{if(i%2===0)a.push([m]);else a[a.length-1].push(m);return a},[]).map(p=>`<li>${p.map(m=>esc(m.san)).join(' ')}</li>`).join('');$('.cml',box).scrollTop=1e6;
  $('.chh',box).textContent=hint;status()};
 const san=(st,m)=>(m.cs==='k'?'O-O':m.cs==='q'?'O-O-O':(m.p.toUpperCase()==='P'?'':m.p.toUpperCase())+sqName(m.f)+(m.x!=='.'?'x':'-')+sqName(m.t)+(m.promo?'=Q':''));
 const finish=()=>{const ms=chLegal(CHG.st);let res=null;
  if(!ms.length){if(chInCheck(CHG.st)){res=CHG.st.turn==='w'?'l':'w';CHG.over=res==='w'?'Checkmate. You win! 🎉':'Checkmate. Claude wins this one.'}else{res='d';CHG.over='Stalemate. It\'s a draw.'}}
  else if(CHG.st.ply>=300){res='d';CHG.over='Draw by move limit.'}
  else if(CHG.st.b.every(p=>p==='.'||p.toUpperCase()==='K')){res='d';CHG.over='Only kings left. Draw.'}
  if(res){gsave(g=>{const k=CHG.level;g.chess[k]=g.chess[k]||{w:0,l:0,d:0};g.chess[k][res]++});announce(CHG.over)}};
 const play=m=>{CHG.hist.push(CHG.st);m.san=san(CHG.st,m);CHG.moves.push(m);CHG.st=chMake(CHG.st,m);finish()};
 const reply=()=>{if(CHG.over||CHG.st.turn!=='b')return;CHG.busy=true;draw();
  setTimeout(()=>{const m=chBest(CHG.st,CHG.level==='easy'?1:CHG.level==='medium'?3:4);CHG.busy=false;if(m){play(m);announce('Claude played '+CH_NAME[m.p.toUpperCase()]+' to '+sqName(m.t))}draw()},60)};
 bd.onclick=e=>{const b=e.target.closest('button');if(!b||CHG.busy||CHG.over||CHG.st.turn!=='w')return;const i=+b.dataset.i,p=CHG.st.b[i];
  const m=legal().find(x=>x.f===selSq&&x.t===i);if(m){selSq=-1;hint='';play(m);draw();reply();return}
  selSq=p!=='.'&&chIsW(p)&&selSq!==i?i:-1;draw()};
 $('.clv',box).onclick=e=>{const b=e.target.closest('button');if(b){CHG.level=b.dataset.l;draw()}};
 $('.cnew',box).onclick=()=>{CHG.st=chNew();CHG.hist=[];CHG.moves=[];CHG.over='';selSq=-1;hint='';draw()};
 $('.cundo',box).onclick=()=>{if(CHG.busy||!CHG.hist.length)return;let n=CHG.st.turn==='w'?2:1;if(CHG.over&&CHG.st.turn==='b')n=1;while(n--&&CHG.hist.length){CHG.st=CHG.hist.pop();CHG.moves.pop()}CHG.over='';selSq=-1;draw()};
 $('.chint',box).onclick=async()=>{if(CHG.over||CHG.busy)return;hint='Claude is looking at the board…';draw();
  try{const s=await getSample();const rows=[];for(let r=0;r<8;r++)rows.push((8-r)+' '+CHG.st.b.slice(r*8,r*8+8).join(' '));
   const r=await s(`We are playing chess. I am white (uppercase), you are black (lowercase); dots are empty squares.\n${rows.join('\n')}\n  a b c d e f g h\nMoves so far: ${CHG.moves.map(m=>m.san).join(' ')||'none'}.\nMy legal moves: ${chLegal(CHG.st).map(m=>sqName(m.f)+sqName(m.t)).join(', ')}.\nIn two or three short sentences, suggest a good move for me from that list and say why, like a friendly coach.`,{modelTier:settings.tier});hint=String(r.text||'').trim()}
  catch(e){hint=errText(e)}draw()};
 W.ctx=()=>`Chess game, Claude OS engine on ${CHG.level}. Moves: ${CHG.moves.map(m=>m.san).join(' ')||'none'}. ${CHG.over||''}`;
 draw();if(CHG.st.turn==='b'&&!CHG.over)reply();
 return null;
}
const WG={word:'',rows:[],cur:'',over:false,clue:''};
function wordUI(box,W){
 if(!WG.word)WG.word=WORDS[Math.floor(Math.random()*WORDS.length)];
 box.innerHTML=`<div class="wordg"><div class="wgrid" role="grid" aria-label="Guesses"></div><div class="wst" aria-live="polite"></div><div class="kbd"></div><div class="row" style="justify-content:center;gap:6px"><button class="btn wnew">New word</button><button class="btn wclue">✦ Ask Claude for a clue</button></div><div class="mut wcl" aria-live="polite" style="text-align:center;font-size:14px"></div></div>`;
 const score=g=>{const r=Array(5).fill('x'),w=WG.word.split('');g.split('').forEach((c,i)=>{if(c===w[i]){r[i]='g';w[i]=null}});g.split('').forEach((c,i)=>{if(r[i]==='g')return;const k=w.indexOf(c);if(k>=0){r[i]='y';w[k]=null}});return r};
 const draw=()=>{const rows=[...WG.rows.map(g=>({g,s:score(g)})),...(WG.over?[]:[{g:WG.cur,s:null}])];while(rows.length<6)rows.push({g:'',s:null});
  $('.wgrid',box).innerHTML=rows.slice(0,6).map(r=>`<div class="wrow">${[0,1,2,3,4].map(i=>`<span class="${r.s?r.s[i]:''}">${esc((r.g[i]||'').toUpperCase())}</span>`).join('')}</div>`).join('');
  const known={};WG.rows.forEach(g=>score(g).forEach((s,i)=>{const c=g[i];if(known[c]!=='g')known[c]=s==='g'?'g':known[c]==='y'?'y':s}));
  $('.kbd',box).innerHTML=['qwertyuiop','asdfghjkl','⏎zxcvbnm⌫'].map(r=>`<div>${[...r].map(c=>`<button data-k="${c}" class="${known[c]||''}" aria-label="${c==='⏎'?'Enter':c==='⌫'?'Delete':c}">${c==='⏎'?'Enter':c==='⌫'?'⌫':c.toUpperCase()}</button>`).join('')}</div>`).join('');
  $('.wcl',box).textContent=WG.clue};
 const say=t=>{$('.wst',box).textContent=t};
 const key=k=>{if(WG.over)return;if(k==='⌫'||k==='Backspace'){WG.cur=WG.cur.slice(0,-1)}else if(k==='⏎'||k==='Enter'){if(WG.cur.length<5){say('Five letters, please.');return}
   WG.rows.push(WG.cur);const g=WG.cur;WG.cur='';
   if(g===WG.word){WG.over=true;say('You got it in '+WG.rows.length+'! 🎉');gsave(s=>{s.word.played++;s.word.won++;s.word.streak++;s.word.best=Math.max(s.word.best,s.word.streak);s.word.dist[WG.rows.length-1]++});announce('Correct')}
   else if(WG.rows.length>=6){WG.over=true;say('The word was '+WG.word.toUpperCase()+'.');gsave(s=>{s.word.played++;s.word.streak=0})}
   else{say('');announce(score(g).map((s,i)=>g[i]+' '+(s==='g'?'right place':s==='y'?'wrong place':'not in word')).join(', '))}}
  else if(/^[a-z]$/i.test(k)&&WG.cur.length<5)WG.cur+=k.toLowerCase();draw()};
 $('.kbd',box).onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.k)};
 const kd=e=>{if(WM.top!==W||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea'))return;if(/^[a-z]$/i.test(e.key)||e.key==='Enter'||e.key==='Backspace'){e.preventDefault();key(e.key)}};
 addEventListener('keydown',kd);
 $('.wnew',box).onclick=()=>{if(!WG.over&&WG.rows.length)gsave(s=>{s.word.played++;s.word.streak=0});Object.assign(WG,{word:WORDS[Math.floor(Math.random()*WORDS.length)],rows:[],cur:'',over:false,clue:''});say('');draw()};
 $('.wclue',box).onclick=async()=>{if(WG.over)return;WG.clue='Claude is thinking of a clue…';draw();try{const s=await getSample();const r=await s(`Give a short cryptic but fair one-sentence clue for the English word "${WG.word}" in a word-guessing game. Never say the word or any word containing it, and do not spell it out. Reply with the clue only.`,{modelTier:'default'});WG.clue='Clue: '+String(r.text||'').trim().replace(new RegExp(WG.word,'ig'),'•••••')}catch(e){WG.clue=errText(e)}draw()};
 W.ctx=()=>`Word guess game. Guesses so far: ${WG.rows.join(', ')||'none'}. (Do not reveal the answer.)`;
 draw();return()=>removeEventListener('keydown',kd);
}
function scoresUI(box){const g=gstats(),w=g.word,max=Math.max(1,...w.dist);
 box.innerHTML=`<div class="scores"><div class="card"><b>Chess against Claude</b><table class="sct"><tr><th>Level</th><th>Won</th><th>Lost</th><th>Drawn</th></tr>${['easy','medium','hard'].map(k=>{const s=g.chess[k]||{w:0,l:0,d:0};return `<tr><td>${k[0].toUpperCase()+k.slice(1)}</td><td>${s.w}</td><td>${s.l}</td><td>${s.d}</td></tr>`}).join('')}</table></div>
 <div class="card"><b>Word guess</b><div class="row" style="justify-content:flex-start;gap:22px">${[['Played',w.played],['Won',w.won],['Win rate',w.played?Math.round(w.won/w.played*100)+'%':'–'],['Streak',w.streak],['Best streak',w.best]].map(([l,v])=>`<div><div style="font-size:22px;font-weight:700">${v}</div><small class="mut">${l}</small></div>`).join('')}</div>${w.dist.map((n,i)=>`<div class="dbar"><span>${i+1}</span><i style="width:${Math.max(4,n/max*100)}%">${n}</i></div>`).join('')}</div>
 <p class="mut" style="font-size:13px">Scores sync with your Claude account.</p></div>`;return null}

// ---------- Shared space: shared folder, live whiteboard ----------
const SHR={user:null,room:null,files:new Map(),strokes:new Map(),subs:0,unsub:[],peers:[],names:{},me:null,err:''};
const roomP=window.claude?.use?.('room')??Promise.resolve(null);roomP.then(r=>{SHR.room=r}).catch(()=>{});
const userP=window.claude?.use?.('user')??Promise.resolve(null);userP.then(async u=>{SHR.user=u;try{SHR.me=await u?.id?.()}catch(e){}}).catch(()=>{});
async function shrNames(ids){ids=[...new Set(ids.filter(x=>x&&!(x in SHR.names)))];if(!ids.length||!SHR.user?.profiles)return;try{const ps=await SHR.user.profiles(ids);ids.forEach(id=>{SHR.names[id]=ps?.[id]?.name||'Someone'});changed()}catch(e){}}
const whoName=id=>id&&id===SHR.me?'You':SHR.names[id]||'Someone';
function shrStart(){if(SHR.subs++||!S.db)return;
 const sub=(col,map)=>S.db.collection(col).onSnapshot(snap=>{for(const ch of snap.docChanges()){if(ch.type==='removed')map.delete(ch.doc.id);else map.set(ch.doc.id,{...ch.doc.data(),id:ch.doc.id})}shrNames([...map.values()].map(x=>x.by));changed()},e=>{SHR.err=e?.code==='not_granted'||e?.code==='revoked'?'You can\'t open the shared space here.':'The shared space could not load.';changed()});
 SHR.unsub.push(sub('shared',SHR.files),sub('board',SHR.strokes));
 if(SHR.room){SHR.unsub.push(SHR.room.onPeers(c=>{SHR.peers=c.peers;shrNames(c.peers.map(p=>p.by));changed()},()=>{}))}}
function shrStop(){if(--SHR.subs>0)return;SHR.subs=0;SHR.unsub.forEach(f=>{try{f()}catch(e){}});SHR.unsub=[];SHR.room?.presence?.({x:null,y:null,ink:null}).catch(()=>{})}
const INK=['#1c1b19','#e0673a','#2f7ae5','#1f9d6e','#d6416b','#e0a020','#8a5cf6','#ffffff'];
const okStroke=s=>s&&INK.includes(s.c)&&s.w>=1&&s.w<=40&&Array.isArray(s.pts)&&s.pts.length>=2&&s.pts.length<=1200&&s.pts.every(n=>Number.isFinite(n)&&n>=0&&n<=1600);
APPS.shared={id:'shared',name:'Shared',icon:'shared',bg:'#0f8a8a',w:960,h:660,render(W,args){
 let tab=args.tab||'board',ink=INK[1],wd=4,cur=null,armed=false,openId=null,last=0;
 W.body.innerHTML=`<div class="shared"><div class="tb"><div class="seg stab">${[['board','Whiteboard'],['files','Shared folder']].map(([k,l])=>`<button data-t="${k}">${l}</button>`).join('')}</div><span class="sppl mut" style="flex:1;font-size:13px"></span></div><div class="sbody"></div></div>`;
 const B=W.body,sb=$('.sbody',B);shrStart();
 const nodb=()=>{if(S.db&&!SHR.err)return false;sb.innerHTML=`<div class="empty" style="padding:30px;text-align:center"><b>${esc(SHR.err||'The shared space works when Claude OS is open in Claude and you are signed in.')}</b><p class="mut">Everyone you share Claude OS with can see and add to the shared folder and the whiteboard. Your own files, notes and chats stay private.</p></div>`;return true};
 const people=()=>{const ps=SHR.peers.filter(p=>p.kind==='viewer');const seen=new Set();const ns=ps.filter(p=>{const k=p.by||p.peer;if(seen.has(k))return false;seen.add(k);return true}).map(p=>p.isMe?'You':whoName(p.by));$('.sppl',B).textContent=SHR.room?(ns.length>1?'Here now: '+ns.join(', '):'Only you are here right now.'):''};
 const board=()=>{if(nodb())return;
  sb.innerHTML=`<div class="wb"><div class="tb wbt"><div class="inks">${INK.map(c=>`<button data-c="${c}" style="background:${c}" aria-label="Colour ${c}" class="${c===ink?'on':''}"></button>`).join('')}</div><div class="seg wbw">${[[2,'Fine'],[4,'Pen'],[10,'Marker']].map(([v,l])=>`<button data-w="${v}" class="${v===wd?'on':''}">${l}</button>`).join('')}</div><span style="flex:1"></span><button class="btn wbu">Undo mine</button><button class="btn wbc">Clear board</button></div><div class="wbc2"><canvas width="1600" height="1000" aria-label="Shared whiteboard"></canvas><div class="curs"></div></div><p class="mut" style="font-size:12px;margin:6px 12px">Everyone with access to Claude OS sees this board live. Strokes are saved for people who come later.</p></div>`;
  const cv=$('canvas',sb),cx=cv.getContext('2d'),curs=$('.curs',sb);
  const line=s=>{if(s.pts.length<2)return;cx.strokeStyle=s.c;cx.lineWidth=s.w*2;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();cx.moveTo(s.pts[0],s.pts[1]);for(let i=2;i<s.pts.length;i+=2)cx.lineTo(s.pts[i],s.pts[i+1]);if(s.pts.length===2)cx.lineTo(s.pts[0]+.1,s.pts[1]);cx.stroke()};
  const paint=()=>{cx.fillStyle=getComputedStyle(cv).getPropertyValue('--bg')||'#fff';cx.clearRect(0,0,1600,1000);[...SHR.strokes.values()].filter(okStroke).sort((a,b)=>(a.at||0)-(b.at||0)).forEach(line);
   SHR.peers.forEach(p=>{if(p.sameTab)return;const k=p.presence?.ink;if(k&&okStroke({...k,pts:k.pts}))line(k)});if(cur)line(cur);
   curs.innerHTML=SHR.peers.filter(p=>!p.isMe&&Number.isFinite(p.presence?.x)&&Number.isFinite(p.presence?.y)).map(p=>`<span style="left:${p.presence.x/16}%;top:${p.presence.y/10}%;--c:${INK.includes(p.presence.c)?p.presence.c:'#2f7ae5'}">${esc(whoName(p.by))}</span>`).join('')};
  const pt=e=>{const r=cv.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(1600,(e.clientX-r.left)/r.width*1600))),Math.round(Math.max(0,Math.min(1000,(e.clientY-r.top)/r.height*1000)))]};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);cur={c:ink,w:wd,pts:pt(e)};paint()};
  cv.onpointermove=e=>{const [x,y]=pt(e);if(cur){const n=cur.pts.length;if(Math.hypot(x-cur.pts[n-2],y-cur.pts[n-1])>=3&&n<1200)cur.pts.push(x,y);paint()}
   if(SHR.room&&Date.now()-last>40){last=Date.now();SHR.room.presence({x,y,c:ink,ink:cur?{c:cur.c,w:cur.w,pts:cur.pts.slice(-300)}:null}).catch(()=>{})}};
  cv.onpointerup=cv.onpointercancel=()=>{if(!cur)return;const s={...cur,by:SHR.me||null,at:Date.now()};cur=null;const id=newId('s');SHR.strokes.set(id,{...s,id});paint();
   S.db.collection('board').doc(id).set(s).catch(()=>{SHR.strokes.delete(id);paint();toast('That stroke could not be saved. You may only have view access.',APPS.shared)});SHR.room?.presence({ink:null}).catch(()=>{});
   const all=[...SHR.strokes.values()].sort((a,b)=>(a.at||0)-(b.at||0));if(all.length>800)all.slice(0,all.length-800).forEach(x=>S.db.collection('board').doc(x.id).delete().catch(()=>{}))};
  cv.onpointerleave=()=>{SHR.room?.presence({x:null,y:null}).catch(()=>{})};
  $('.wbt',sb).onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){ink=b.dataset.c;$$('.inks button',sb).forEach(x=>x.classList.toggle('on',x===b))}if(b.dataset.w){wd=+b.dataset.w;$$('.wbw button',sb).forEach(x=>x.classList.toggle('on',x===b))}
   if(b.classList.contains('wbu')){const mine=[...SHR.strokes.values()].filter(s=>s.by&&s.by===SHR.me).sort((a,b)=>(b.at||0)-(a.at||0))[0];if(mine)S.db.collection('board').doc(mine.id).delete().catch(()=>{})}
   if(b.classList.contains('wbc')){if(!armed){armed=true;b.textContent='Clear for everyone?';return}armed=false;b.textContent='Clear board';[...SHR.strokes.keys()].forEach(id=>S.db.collection('board').doc(id).delete().catch(()=>{}))}};
  sb._paint=paint;paint()};
 const files=()=>{if(nodb())return;const fs=[...SHR.files.values()].filter(f=>f&&typeof f.name==='string').sort((a,b)=>(b.at||0)-(a.at||0));const o=openId&&SHR.files.get(openId);
  sb.innerHTML=`<div class="sf"><div class="card"><div class="row"><b>Add to the shared folder</b><div style="display:flex;gap:6px;flex-wrap:wrap"><select class="inp sfp" aria-label="Pick one of your files"><option value="">Share one of my files…</option>${visibleFiles().filter(f=>!f.system).map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')}</select><button class="btn sfn">New shared note</button></div></div><div class="mut" style="font-size:13px">Anyone you share Claude OS with can read, change and delete what is here. Your own Files stay private.</div></div>
   ${o?`<div class="card"><div class="row"><input class="inp sfo" value="${esc(o.name)}" aria-label="File name" style="flex:1"><small class="mut">${esc(whoName(o.by))} · ${esc(new Date(o.at||0).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</small></div><textarea class="inp sft" rows="12" aria-label="Contents">${esc(o.content||'')}</textarea><div class="row"><span class="mut sfs" style="font-size:13px"></span><div style="display:flex;gap:6px"><button class="btn sfx">Close</button><button class="btn sfc">Save a copy to my files</button><button class="btn pri sfv">Save for everyone</button></div></div></div>`:''}
   <div class="sfl">${fs.map(f=>`<div class="row sfi"><button class="lk" data-o="${esc(f.id)}">${tile({bg:'#0f8a8a',icon:'files'})}<span><b>${esc(f.name)}</b><small class="mut">${esc(whoName(f.by))} · ${esc(new Date(f.at||0).toLocaleDateString([], {month:'short',day:'numeric'}))} · ${Math.ceil(String(f.content||'').length/1024)} KB</small></span></button><button class="btn" data-rm="${esc(f.id)}">${armed===f.id?'Delete for everyone?':'Delete'}</button></div>`).join('')||'<div class="mut" style="padding:8px">Nothing shared yet.</div>'}</div></div>`;
  const add=(name,content)=>{content=String(content||'');if(content.length>200000){toast('Shared files can be up to 200 KB.',APPS.shared);return}const id=newId('x');S.db.collection('shared').doc(id).set({kind:'file',name:String(name).slice(0,120),content,by:SHR.me||null,at:Date.now()}).then(()=>{openId=id;files()}).catch(()=>toast('Could not add it. You may only have view access.',APPS.shared))};
  $('.sfp',sb).onchange=e=>{const f=S.items.get(e.target.value);e.target.value='';if(f)add(f.name,f.content)};
  $('.sfn',sb).onclick=()=>add('Shared note '+today()+'.md','');
  sb.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.o){openId=b.dataset.o;files();return}
   if(b.dataset.rm){if(armed!==b.dataset.rm){armed=b.dataset.rm;files();return}armed=false;S.db.collection('shared').doc(b.dataset.rm).delete().catch(()=>toast('Could not delete it.',APPS.shared));if(openId===b.dataset.rm)openId=null;return}
   const o=SHR.files.get(openId);if(!o)return;const say=t=>{const x=$('.sfs',sb);if(x)x.textContent=t};
   if(b.classList.contains('sfx')){openId=null;files()}
   if(b.classList.contains('sfc')){writeFile($('.sfo',sb).value.trim()||o.name,$('.sft',sb).value);say('Saved to your Files.')}
   if(b.classList.contains('sfv')){const content=$('.sft',sb).value;if(content.length>200000){say('Shared files can be up to 200 KB.');return}S.db.collection('shared').doc(openId).set({kind:'file',name:($('.sfo',sb).value.trim()||o.name).slice(0,120),content,by:SHR.me||o.by||null,at:Date.now()}).then(()=>say('Saved for everyone.')).catch(()=>say('Could not save. You may only have view access.'))}}};
 const draw=()=>{people();if(tab==='board'){if(sb._paint&&$('canvas',sb))sb._paint();else board()}else{const ae=document.activeElement;if(sb.contains(ae)&&ae.matches('textarea,input,select'))return;files()}};
 $('.stab',B).onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;$$('.stab button',B).forEach(x=>x.classList.toggle('on',x===b));sb._paint=null;sb.onclick=null;tab==='board'?board():files()};
 $$('.stab button',B).forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
 W.ctx=()=>`Shared space. ${SHR.files.size} shared files: ${[...SHR.files.values()].map(f=>f.name).slice(0,30).join(', ')}. Whiteboard has ${SHR.strokes.size} strokes.`;
 const pc=W.onClose;W.onClose=()=>{shrStop();pc?.()};
 on(W,draw);tab==='board'?board():files();people();
}};

// ---------- Recorder ----------
const REC={mr:null,stream:null,chunks:[],kind:'',start:0,clips:[]};
APPS.rec={id:'rec',name:'Recorder',icon:'rec',bg:'#d44638',w:760,h:620,render(W){
 W.body.innerHTML=`<div class="recw"><div class="card"><div class="row"><b style="font-size:18px">Record your screen or camera</b><span class="rtm mut"></span></div><div class="row" style="justify-content:flex-start;gap:6px"><button class="btn pri" data-r="screen">● Record screen</button><button class="btn" data-r="cam">● Record camera</button><label class="btn" style="cursor:pointer">Upload a video<input type="file" accept="video/*" class="rup" hidden></label><button class="btn rstop" hidden>■ Stop</button></div><div class="mut rst" aria-live="polite" style="font-size:14px"></div><video class="rlive" muted playsinline hidden></video></div><div class="rclips"></div><p class="mut" style="font-size:13px;margin:0">Recordings stay on this device until you download them. Claude watches a few still frames to write a summary.</p></div>`;
 const B=W.body,st=$('.rst',B);let tm=null;
 const drawClips=()=>{$('.rclips',B).innerHTML=REC.clips.map((c,i)=>`<div class="card"><div class="row"><b>${esc(c.name)}</b><small class="mut">${esc(c.len)}</small></div><video src="${c.url}" controls playsinline preload="metadata"></video><div class="row" style="justify-content:flex-start;gap:6px"><button class="btn pri" data-sum="${i}">✦ Summarize with Claude</button><button class="btn" data-dl="${i}">Download</button><button class="btn" data-rm="${i}">Remove</button></div>${c.sum?`<div class="md rsum">${mdRender(c.sum)}</div>`:''}<div class="mut" data-s="${i}" style="font-size:13px"></div></div>`).join('')};
 const stop=()=>{try{REC.mr?.state==='recording'&&REC.mr.stop()}catch(e){}REC.stream?.getTracks().forEach(t=>t.stop());REC.stream=null;clearInterval(tm);$('.rstop',B).hidden=true;$('.rlive',B).hidden=true;$('.rtm',B).textContent=''};
 const startRec=async kind=>{if(REC.mr?.state==='recording')return;st.textContent='Asking for permission…';
  try{const s=kind==='screen'?await navigator.mediaDevices.getDisplayMedia({video:true,audio:true}):await navigator.mediaDevices.getUserMedia({video:true,audio:true}).catch(()=>navigator.mediaDevices.getUserMedia({video:true}));
   REC.stream=s;REC.kind=kind;REC.chunks=[];const type=['video/webm;codecs=vp9,opus','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported?.(t))||'';
   const mr=new MediaRecorder(s,type?{mimeType:type}:{});REC.mr=mr;mr.ondataavailable=e=>{if(e.data.size)REC.chunks.push(e.data)};
   mr.onstop=()=>{const blob=new Blob(REC.chunks,{type:mr.mimeType||'video/webm'});const secs=Math.round((Date.now()-REC.start)/1000);REC.clips.unshift({name:(kind==='screen'?'Screen':'Camera')+' recording '+new Date().toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),blob,url:URL.createObjectURL(blob),len:Math.floor(secs/60)+':'+pad(secs%60),ext:/mp4/.test(blob.type)?'mp4':'webm'});st.textContent='Saved. Summarize it with Claude, or download it.';drawClips()};
   s.getVideoTracks()[0]?.addEventListener('ended',stop);mr.start(1000);REC.start=Date.now();
   const lv=$('.rlive',B);lv.srcObject=s;lv.hidden=false;lv.play().catch(()=>{});$('.rstop',B).hidden=false;st.textContent='Recording…';announce('Recording started');
   tm=setInterval(()=>{const x=Math.round((Date.now()-REC.start)/1000);$('.rtm',B).textContent='● '+Math.floor(x/60)+':'+pad(x%60)},500)}
  catch(e){st.textContent=e?.name==='NotAllowedError'||e?.name==='SecurityError'?(kind==='screen'?'Screen recording was blocked. Inside Claude, the browser may not allow it; you can record with your computer\'s own recorder and use Upload a video.':'The camera was blocked or turned down. Check the browser\'s camera permission, or use Upload a video.'):e?.name==='NotFoundError'?'No camera was found.':'Recording is not available here. Try Upload a video.'}};
 const frames=async(c,n=6)=>{const v=document.createElement('video');v.muted=true;v.src=c.url;v.preload='auto';await new Promise((r,j)=>{v.onloadedmetadata=r;v.onerror=()=>j(new Error('That video could not be read.'))});
  let d=v.duration;if(!isFinite(d)){v.currentTime=1e9;await new Promise(r=>{v.ontimeupdate=r;setTimeout(r,1500)});d=v.duration;v.currentTime=0}if(!isFinite(d)||d<=0)d=1;
  const cvs=document.createElement('canvas'),out=[];for(let i=0;i<n;i++){v.currentTime=Math.min(d-.05,d*(i+.5)/n);await new Promise(r=>{v.onseeked=r;setTimeout(r,2000)});const sc=Math.min(1,768/Math.max(v.videoWidth||768,v.videoHeight||432));cvs.width=Math.round((v.videoWidth||768)*sc);cvs.height=Math.round((v.videoHeight||432)*sc);cvs.getContext('2d').drawImage(v,0,0,cvs.width,cvs.height);out.push(dataBlob(cvs.toDataURL('image/jpeg',.7)))}return {imgs:out,secs:Math.round(d)}};
 B.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r){startRec(b.dataset.r);return}if(b.classList.contains('rstop')){stop();return}
  const i=+(b.dataset.sum??b.dataset.dl??b.dataset.rm),c=REC.clips[i];if(!c)return;
  if(b.dataset.rm!=null){URL.revokeObjectURL(c.url);REC.clips.splice(i,1);drawClips();return}
  if(b.dataset.dl!=null){saveDownload(c.name.replace(/[\\/:*?"<>|,]/g,' ')+'.'+c.ext,c.blob).then(ok=>{st.textContent=ok?'Downloaded.':'Not downloaded.'}).catch(x=>{st.textContent=x.message});return}
  if(b.dataset.sum!=null){const say=t=>{const x=$(`[data-s="${i}"]`,B);if(x)x.textContent=t};b.disabled=true;say('Claude is watching…');
   try{const s=await getSample();const lim=await s.limits?.();if(lim&&!lim.images)throw {message:'Claude cannot look at pictures in this view.'};const f=await frames(c);
    const r=await s(`These are ${f.imgs.length} still frames, in order, from a ${f.secs}-second ${c.name.startsWith('Camera')?'camera':'screen'} recording called "${c.name}". Write a short summary in Markdown: one sentence on what it shows, then a few bullet points of the main steps or moments, then any to-dos it suggests. Say it is based on still frames.`,{images:f.imgs,modelTier:settings.tier});
    c.sum=String(r.text||'').trim();put({id:newId('n'),type:'note',body:'# Summary: '+c.name+'\n\n'+c.sum});drawClips();say('Also saved to Notes.')}catch(x){say(errText(x));b.disabled=false}}};
 $('.rup',B).onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!/^video\//.test(f.type)){st.textContent='Pick a video file.';return}REC.clips.unshift({name:f.name.replace(/\.[^.]+$/,'').slice(0,80),blob:f,url:URL.createObjectURL(f),len:Math.round(f.size/1048576)+' MB',ext:(f.name.match(/\.(\w+)$/)||[,'mp4'])[1]});st.textContent='Added '+f.name+'.';drawClips()};
 const pc=W.onClose;W.onClose=()=>{stop();pc?.()};
 W.ctx=()=>`Recorder with ${REC.clips.length} clips${REC.clips[0]?.sum?'. Latest summary:\n'+REC.clips[0].sum:''}`;
 drawClips();
}};

// ---------- Developer kit: mini-app API ----------
const OS_API_MD=`# Claude OS app API (version 2.9)

Apps for Claude OS are single HTML files. They run in a locked-down frame with no network access, and talk to the OS through the \`OS\` object.

## Data
- \`OS.load()\` returns the app's saved data (any JSON), or \`null\`.
- \`OS.save(value)\` saves up to 50 KB of JSON. It syncs to the user's other devices.

## Talking to the user
- \`OS.notify(text)\` shows a notification.
- \`OS.theme()\` returns \`{dark, accent}\` so the app can match the desktop.
- \`OS.open(appId)\` opens a built-in app, like \`"notes"\` or \`"cal"\`.

## Asking Claude (asks the user once)
- \`await OS.ask(prompt)\` sends a prompt to Claude and returns its answer as text.

## Files and tasks (asks the user once)
- \`await OS.files.list()\` returns \`[{name, folder}]\`.
- \`await OS.files.read(name)\` returns the text of a file.
- \`await OS.files.write(name, text)\` saves a text file into a folder named after the app.
- \`await OS.tasks.list()\` and \`await OS.tasks.add(title)\`.

## Google connectors (asks the user once each)
- \`await OS.gmail.search(query, max)\` returns \`[{id, from, subject, snippet, date, unread}]\` using Gmail search syntax.
- \`await OS.gmail.read(id)\` returns \`{subject, messages:[{from, date, body}]}\`.
- \`await OS.calendar.list(from, to)\` returns \`[{date, time, title}]\` from Google Calendar (dates as YYYY-MM-DD).
- \`await OS.drive.save(name, text)\` saves a text file to Google Drive and returns \`{saved, link}\`.

These use the user's own Claude connectors, and the user can turn any of them off in Settings › Privacy.

Calls that need permission show the user an Allow button the first time. If they don't allow it, the promise rejects.

## Sharing
Install your app from the Developer app, then use **Share** in the App Store to get a \`CLAUDEOS-APP:\` code anyone can paste into their own Claude OS.

## Example
\`\`\`html
<!doctype html><title>Quote of the day</title>
<button id="go">Get a quote</button><p id="out"></p>
<script>
go.onclick = async () => {
  out.textContent = 'Asking Claude…';
  out.textContent = await OS.ask('Give me one short, uplifting quote with its author.');
  OS.save({ last: out.textContent });
};
const d = OS.load(); if (d) out.textContent = d.last;
</script>
\`\`\``;
const DEV_TEMPLATE=`<!doctype html>
<html><head><title>My app</title>
<style>
  body{font:15px system-ui;margin:20px;color:#222}
  @media (prefers-color-scheme: dark){body{background:#1e1d1b;color:#eee}}
  button{font:inherit;padding:8px 14px;border-radius:9px;border:0;background:var(--acc,#e0673a);color:#fff}
</style></head>
<body>
<h2>Hello from my app</h2>
<p>You've clicked <b id="n">0</b> times.</p>
<button id="b">Click me</button> <button id="ask">Ask Claude for a fun fact</button>
<p id="out"></p>
<script>
  document.body.style.setProperty('--acc', OS.theme().accent);
  let d = OS.load() || { clicks: 0 };
  n.textContent = d.clicks;
  b.onclick = () => { d.clicks++; n.textContent = d.clicks; OS.save(d); };
  ask.onclick = async () => {
    out.textContent = 'Thinking…';
    try { out.textContent = await OS.ask('Tell me one short fun fact.'); }
    catch (e) { out.textContent = e.message; }
  };
</script>
</body></html>`;
function miniBoot(m){const dark=settings.theme==='dark'||(settings.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
 return `<script>(()=>{let d=${JSON.stringify(m.data??null).replace(/</g,'\\u003c')};let n=0;const w=new Map();const p=x=>parent.postMessage(Object.assign({__cos:1},x),'*');
addEventListener('message',e=>{if(e.source!==parent)return;const x=e.data;if(!x||x.__cosr!==1)return;const k=w.get(x.req);if(!k)return;w.delete(x.req);x.ok?k[0](x.value):k[1](new Error(String(x.error||'That did not work.')))});
const rq=(op,args)=>new Promise((res,rej)=>{const id=++n;w.set(id,[res,rej]);p({req:id,op,args:args||{}})});
window.OS=Object.freeze({version:'2.9',load:()=>d==null?null:JSON.parse(JSON.stringify(d)),save:v=>{d=v==null?null:JSON.parse(JSON.stringify(v));p({save:d})},notify:x=>p({notify:String(x).slice(0,200)}),
theme:()=>({dark:${dark},accent:${JSON.stringify(settings.acc)}}),open:a=>rq('open',{app:String(a)}),ask:t=>rq('ask',{prompt:String(t)}),
files:Object.freeze({list:()=>rq('files.list'),read:name=>rq('files.read',{name:String(name)}),write:(name,text)=>rq('files.write',{name:String(name),text:String(text)})}),
tasks:Object.freeze({list:()=>rq('tasks.list'),add:title=>rq('tasks.add',{title:String(title)})}),
gmail:Object.freeze({search:(query,max)=>rq('gmail.search',{query:String(query||''),max}),read:id=>rq('gmail.read',{id:String(id)})}),calendar:Object.freeze({list:(from,to)=>rq('calendar.list',{from,to})}),drive:Object.freeze({save:(name,text)=>rq('drive.save',{name:String(name),text:String(text)})})})})()<\/script>`}
const MINI_PERM={ask:'claude','files.list':'read','files.read':'read','tasks.list':'read','files.write':'write','tasks.add':'write'};
const MINI_PERM_TXT={claude:'ask Claude questions',read:'read your files and tasks',write:'save files and add tasks'};
const permAsks=new Map();
function miniPerm(m,perm){const cur=S.items.get(m.id);if(cur?.perms?.[perm])return Promise.resolve(true);const k=m.id+':'+perm;if(permAsks.has(k))return permAsks.get(k);
 const pr=new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;permAsks.delete(k);res(v)};
  toast(`${m.name} wants to ${MINI_PERM_TXT[perm]}.`,miniApp(m),m.name,{label:'Allow',fn:()=>{const c=S.items.get(m.id);if(c)put({...c,perms:{...(c.perms||{}),[perm]:true}});fin(true)}});setTimeout(()=>fin(false),60000)});
 permAsks.set(k,pr);return pr}
const miniBusy=new Set();
async function miniReq(m,x,fr){const reply=(ok,v)=>{try{fr.contentWindow?.postMessage(ok?{__cosr:1,req:x.req,ok:true,value:v}:{__cosr:1,req:x.req,ok:false,error:String(v)},'*')}catch(e){}};
 try{const op=String(x.op||''),a=x.args&&typeof x.args==='object'?x.args:{};
  if(op==='open'){const id=String(a.app||'');if(!APPS[id]||id==='mini'||id==='editor')throw new Error('No app called '+id);openApp(id);return reply(true,true)}
  const perm=MINI_PERM[op];if(!perm)throw new Error('Unknown request '+op);
  if(!await miniPerm(m,perm))throw new Error('The user did not allow this.');
  if(['gmail','calendar','drive'].includes(perm))return reply(true,await miniConn(op,a));
  if(op==='ask'){if(miniBusy.has(m.id))throw new Error('Claude is still answering the last question.');miniBusy.add(m.id);try{const s=await getSample();const r=await s(String(a.prompt||'').slice(0,8000),{modelTier:settings.tier});return reply(true,String(r.text||''))}finally{miniBusy.delete(m.id)}}
  if(op==='files.list')return reply(true,visibleFiles().filter(f=>!f.system).map(f=>({name:f.name,folder:folderName(f.folder)||''})));
  if(op==='files.read'){const f=findFile(a.name);if(!f)throw new Error('No file called '+a.name);return reply(true,f.content)}
  if(op==='files.write'){const t=String(a.text||'');if(t.length>200000)throw new Error('Files from apps can be up to 200 KB.');const name=String(a.name||'').replace(/[\/]/g,'-').trim().slice(0,120)||'Untitled.txt';const fo=ensureFolder(m.name);const ex=visibleFiles().find(f=>f.name===name&&f.folder===fo);writeFile(name,t,ex?.id||null,fo);return reply(true,true)}
  if(op==='tasks.list')return reply(true,all('task').map(t=>({title:t.title,done:!!t.done,due:t.due||''})));
  if(op==='tasks.add'){const t=String(a.title||'').trim().slice(0,200);if(!t)throw new Error('A task needs a title.');put({id:newId('t'),type:'task',title:t,done:false,due:'',created:Date.now()});return reply(true,true)}
 }catch(e){reply(false,errText(e))}}
APPS.dev={id:'dev',name:'Developer',icon:'dev',bg:'#1a1917',w:960,h:660,render(W){
 let tab='docs',code=localStorage.getItem('claude-os-devcode')||DEV_TEMPLATE,t;
 W.body.innerHTML=`<div class="devw"><div class="tb"><div class="seg dvt">${[['docs','API guide'],['play','Playground']].map(([k,l])=>`<button data-t="${k}">${l}</button>`).join('')}</div><span style="flex:1"></span><button class="btn dvg">Download the guide</button></div><div class="dvb"></div></div>`;
 const B=W.body,b=$('.dvb',B);
 const show=()=>{$$('.dvt button',B).forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
  if(tab==='docs'){b.innerHTML=`<div class="md dvdoc">${mdRender(OS_API_MD)}</div>`;return}
  b.innerHTML=`<div class="dvp"><div class="dvl"><textarea class="ed dvc" spellcheck="false" aria-label="App code"></textarea><div class="tb"><button class="btn pri dvi">Install and open</button><button class="btn dvs">Copy share code</button><button class="btn dvr">Start over</button><span class="mut dvm" aria-live="polite" style="font-size:13px"></span></div></div><div class="dvr2"><div class="mut" style="font-size:12px;padding:4px 8px">Preview (no OS access)</div><iframe sandbox="allow-scripts" title="Preview"></iframe></div></div>`;
  const ta=$('.dvc',b),fr=$('iframe',b),msg=t=>{$('.dvm',b).textContent=t};ta.value=code;
  const stub=`<script>window.OS=Object.freeze({version:'2.9',load:()=>null,save:()=>{},notify:t=>console.log(t),theme:()=>({dark:false,accent:${JSON.stringify(settings.acc)}}),open:()=>Promise.resolve(),ask:()=>Promise.reject(new Error('Install the app to ask Claude.')),files:{list:()=>Promise.resolve([]),read:()=>Promise.reject(new Error('Install the app first.')),write:()=>Promise.reject(new Error('Install the app first.'))},tasks:{list:()=>Promise.resolve([]),add:()=>Promise.reject(new Error('Install the app first.'))}})<\/script>`;
  const prev=()=>{fr.srcdoc=/<head[^>]*>/i.test(code)?code.replace(/<head[^>]*>/i,x=>x+stub):stub+code};prev();
  ta.oninput=()=>{code=ta.value;try{localStorage.setItem('claude-os-devcode',code)}catch(e){}clearTimeout(t);t=setTimeout(prev,500)};
  ta.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();(document.execCommand('insertText',false,'  ')||ta.setRangeText('  ',ta.selectionStart,ta.selectionEnd,'end'));ta.oninput()}};
  const inst=()=>{const name=((code.match(/<title>([^<]{1,40})<\/title>/i)||[])[1]||'My app').trim().slice(0,24);const prevA=all('miniapp').find(a=>a.name===name&&a.dev);
   return put({...(prevA||{id:newId('a'),type:'miniapp',data:null,created:Date.now(),color:'#1a1917'}),dev:true,name,desc:'Made in the Developer app',html:code.slice(0,400000)})};
  $('.dvi',b).onclick=()=>{const a=inst();openApp('mini:'+a.id);msg('Installed as '+a.name+'.')};
  $('.dvs',b).onclick=()=>{const a=inst();const c=shareCode(a);navigator.clipboard?.writeText(c).then(()=>msg('Share code copied.'),()=>{ta.value=c;msg('Copy the code from the box, then press Start over.')})};
  $('.dvr',b).onclick=e=>{if(e.target.dataset.armed!=='1'){e.target.dataset.armed='1';e.target.textContent='Replace your code?';return}code=DEV_TEMPLATE;try{localStorage.removeItem('claude-os-devcode')}catch(x){}show()}};
 $('.dvt',B).onclick=e=>{const x=e.target.closest('button');if(x){tab=x.dataset.t;show()}};
 $('.dvg',B).onclick=()=>saveDownload('Claude OS app guide.md',OS_API_MD).catch(x=>toast(x.message,APPS.dev));
 W.ctx=()=>tab==='play'?'App code in the Developer playground:\n'+code.slice(0,6000):'Claude OS app API guide:\n'+OS_API_MD;
 show();
}};

// ---------- Settings pages, Claude tools, context ----------
PAGES.push(['access','Accessibility','access','#2f7ae5'],['lang','Language','globe','#1f9d6e']);
function setPages27(seg){return {
 access:()=>`<h2>${tr('Accessibility')}</h2>
  <div class="card"><div class="row"><div><b>Text size</b><div class="mut" style="font-size:13px">Makes the text in windows, widgets and menus bigger.</div></div>${seg('textSize',[[100,'100%'],[115,'115%'],[130,'130%'],[150,'150%']])}</div>
  <div class="row"><div><b>High contrast</b><div class="mut" style="font-size:13px">Solid backgrounds, stronger borders and text.</div></div>${seg('hc',[[false,'Off'],[true,'On']])}</div>
  <div class="row"><div><b>Motion</b><div class="mut" style="font-size:13px">Reduce turns off animations and the moving wallpaper.</div></div>${seg('motion',[['auto','Follow system'],['reduce','Reduce'],['full','Full']])}</div>
  <div class="row"><div><b>Always show keyboard focus</b><div class="mut" style="font-size:13px">A thick outline around whatever has focus.</div></div>${seg('focusRing',[[false,'Off'],[true,'On']])}</div></div>
  <div class="card"><div class="row"><div><b>Screen reader announcements</b><div class="mut" style="font-size:13px">Reads out window changes, game moves and other events with VoiceOver, NVDA or JAWS.</div></div>${seg('sr',[[false,'Off'],[true,'On']])}</div>
  <div class="row"><div><b>Claude reads replies aloud</b></div>${seg('speak',[[false,'Off'],[true,'On']])}</div>
  <p class="mut" style="margin:0;font-size:13px">Keyboard: F6 moves between the window, the dock and the menu bar. Ctrl+K opens search, Alt+\` switches windows, Esc closes menus. Every button has a label for screen readers.</p></div>`,
 lang:()=>`<h2>${tr('Language')}</h2>
  <div class="card"><div class="langs">${Object.entries(LANGS).map(([k,l])=>`<button data-set="lang" data-v="${k}" class="${(settings.lang||'en')===k?'on':''}" lang="${k}">${esc(l)}</button>`).join('')}</div>
  <p class="mut" style="margin:0;font-size:13px">App names, menus and settings sections change to your language, and Claude answers in it. Some longer text inside apps is still in English for now.</p></div>`
}}
function tools27(T){return [
 T('create_automation','Create an automation rule that runs by itself while Claude OS is open. on: time (daily at "at"), start (when Claude OS opens), mail (new email matching q), file (a file whose name contains match is added), task (a task is ticked off). act: notify, claude (you run "text" as instructions), savemail (mail only: save the email as a file into folder), move (file only: move to folder), task (add a task titled text), note (write a note). text may use {subject} {from} {name} {title}.',{name:{type:'string'},on:{type:'string',enum:Object.keys(RULE_ON)},at:{type:'string',description:'HH:MM 24h, for time'},days:{type:'array',items:{type:'number'},description:'0=Sunday; empty for every day'},q:{type:'string'},match:{type:'string'},act:{type:'string',enum:Object.keys(RULE_DO)},text:{type:'string'},folder:{type:'string'}},['name','on','act'],i=>{const r=normRule(i);put(r);return {ok:true,summary:ruleSummary(r),note:'Made automation '+r.name}}),
 T('list_automations','List the user\'s automations.',{},[],()=>({automations:rules().map(r=>({name:r.name,summary:ruleSummary(r),on:r.enabled!==false,lastRun:r.lastRun?new Date(r.lastRun).toISOString():null,lastResult:r.lastMsg||null})),note:'Looked at your automations'})),
 T('delete_automation','Delete an automation by name. Only when asked.',{name:{type:'string'}},['name'],({name})=>{const r=rules().find(x=>x.name.toLowerCase().includes(String(name).toLowerCase()));if(!r)throw new Error('No automation like '+name);remove(r.id);return {ok:true,note:'Deleted automation '+r.name}}),
 T('write_document','Create a document in the Docs app (a word processor) and open it. Use Markdown: # title, ## headings, - lists, **bold**.',{title:{type:'string'},markdown:{type:'string'}},['title','markdown'],({title,markdown})=>{const d=newDoc(title,markdown);openApp('docs',{docId:d.id});return {ok:true,note:'Wrote document '+title}}),
 T('list_documents','List the user\'s Docs documents with a preview.',{},[],()=>({documents:docs().map(d=>({title:docTitle(d),preview:docText(d.md).slice(0,200)})),note:'Looked at your documents'})),
 T('read_document','Read a document from Docs by title.',{title:{type:'string'}},['title'],({title})=>{const q=String(title).toLowerCase();const d=docs().find(x=>docTitle(x).toLowerCase()===q)||docs().find(x=>docTitle(x).toLowerCase().includes(q));if(!d)throw new Error('No document like '+title);return {title:docTitle(d),markdown:String(d.md||'').slice(0,20000),note:'Read '+docTitle(d)}}),
 T('create_spreadsheet','Create a spreadsheet in Sheets and open it. rows is a 2D array of cell strings, first row usually headers; cells may hold formulas like "=SUM(B2:B9)" (A1 references, columns A-L, up to 60 rows).',{title:{type:'string'},rows:{type:'array',items:{type:'array',items:{type:'string'}}}},['title','rows'],({title,rows})=>{const s=newSheet(title,rows);openApp('sheets',{sheetId:s.id});return {ok:true,note:'Made spreadsheet '+title}}),
 T('read_spreadsheet','Read a spreadsheet from Sheets as CSV of computed values.',{title:{type:'string'}},['title'],({title})=>{const q=String(title).toLowerCase();const s=sheets().find(x=>x.title.toLowerCase()===q)||sheets().find(x=>x.title.toLowerCase().includes(q));if(!s)throw new Error('No sheet like '+title);return {title:s.title,csv:sheetCSV(s).slice(0,15000),note:'Read '+s.title}}),
 T('game_scores','Get the user\'s game scores (chess against you, word guess).',{},[],()=>({...gstats(),note:'Checked your scores'}))
]}
const sys27=()=>{const rs=rules();return `${rs.length?'\nAutomations: '+rs.slice(0,15).map(r=>r.name+' ('+ruleSummary(r)+(r.enabled===false?', off':'')+')').join('; ')+'.':''}${docs().length?' Documents: '+docs().slice(0,15).map(docTitle).join(', ')+'.':''}${sheets().length?' Spreadsheets: '+sheets().slice(0,10).map(s=>s.title).join(', ')+'.':''}\nYou can also make automations (create_automation) so things happen by themselves, write documents in Docs and spreadsheets in Sheets.${langSys()}`};
setTimeout(()=>{try{if(localStorage.getItem('claude-os-new29')||!settings.toured)return;localStorage.setItem('claude-os-new29','1');localStorage.setItem('claude-os-new27','1');toast('New in 2.9: a tidier dock. It keeps a few pinned apps plus whatever is open. Tap the search button, press Ctrl+K, or just start typing to open any app. Move, resize or auto-hide the dock in Settings.',APPS.set,'Claude OS 2.9',{label:'Dock settings',fn:()=>openApp('set',{page:'appearance'})})}catch(e){}},8500);
setTimeout(()=>{try{if(localStorage.getItem('claude-os-new27')||!settings.toured)return;localStorage.setItem('claude-os-new27','1');toast('New in 2.7: Automations, Docs, Sheets, Games, a shared whiteboard, Recorder, a Developer kit, plus languages and accessibility settings. Find them all in the launcher.',APPS.auto,'Claude OS 2.7',{label:'Try Automations',fn:()=>openApp('auto')})}catch(e){}},9000);

// ===== v2.8: import, help, privacy, version history, connectors for apps, polish =====
Object.assign(SVG,{
 help:P('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.3a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.8"/><circle cx="12" cy="17" r="1" fill="currentColor"/>'),
 history:P('<path d="M4 12a8 8 0 102.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7M12 8v4.3l3 1.8"/>'),
 shield:P('<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>')
});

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
 const base=baseFolder?folderName(baseFolder):'';let files=0,photos=0,skipped=[],big=0;const dirs=new Set();
 const fo=path=>{const n=[base,path].filter(Boolean).join(' › ');if(!n)return '';dirs.add(n);return ensureFolder(n.slice(-60))};
 const shown=toastProgress('Adding '+list.filter(x=>x.file).length+' items…');
 for(const it of list.slice(0,400)){
  if(it.dir){fo(it.dir);continue}const f=it.file;if(!f||f.name.startsWith('.'))continue;
  try{
   if(/^image\//.test(f.type)&&!/svg/.test(f.type)){const d=await shrink(f,1400,360000);if(PHOTO_RE.test(d)){const p=put({id:newId('p'),type:'photo',name:String(f.name).slice(0,80),data:d,tags:it.path?[it.path.split(' › ').pop().toLowerCase().slice(0,24)]:[],caption:'',created:Date.now()});photos++;if(photos<=12)tagPhoto(p.id).catch(()=>{})}else skipped.push(f.name);continue}
   if(isTextFile(f)){if(f.size>2*1024*1024){big++;skipped.push(f.name);continue}const content=await f.text();const folder=fo(it.path);put({id:newId(),type:'file',name:uniqueName(String(f.name).slice(0,120)),content,folder});files++;continue}
   skipped.push(f.name);
  }catch(e){skipped.push(f.name)}
 }
 shown();
 const parts=[files&&`${files} file${files===1?'':'s'}`,photos&&`${photos} photo${photos===1?'':'s'}`,dirs.size&&`${dirs.size} folder${dirs.size===1?'':'s'}`].filter(Boolean);
 const msg=(parts.length?'Added '+parts.join(', ')+'.':'Nothing was added.')+(skipped.length?` Skipped ${skipped.length} (${skipped.slice(0,3).join(', ')}${skipped.length>3?'…':''}): ${big?'text files over 2 MB, or ':''}only text files and pictures can be stored here.`:'')+(list.length>400?' Only the first 400 items were added.':'');
 toast(msg,photos&&!files?APPS.photos:APPS.files,'Import',photos&&!files?{label:'Open Photos',go:'photos',fn:()=>openApp('photos')}:{label:'Open Files',go:'files',fn:()=>openApp('files',{folder:dirs.size===1?ensureFolder([...dirs][0].slice(-60)):baseFolder})});announce(msg);return {files,photos,folders:dirs.size,skipped:skipped.length}}
function toastProgress(t){const d=el('div','toast prog');d.innerHTML=tile(APPS.files);const s=el('div');s.append(el('b',null,'Import'),el('span',null,t));d.append(s);$('#toasts').append(d);return()=>d.remove()}
function pickImport(folder,dirs){const i=document.createElement('input');i.type='file';i.multiple=true;if(dirs){i.webkitdirectory=true}i.style.display='none';document.body.append(i);
 i.onchange=()=>{const l=filesFromInput(i.files);i.remove();if(l.length)importEntries(l,folder||'')};i.addEventListener('cancel',()=>i.remove());i.click()}
{let depth=0;const ov=el('div','dropov');ov.innerHTML='<div><b>Drop to add to Claude OS</b><span>Text files and folders go to Files, pictures go to Photos.</span></div>';document.body.append(ov);
 const hasFiles=e=>[...(e.dataTransfer?.types||[])].includes('Files');
 addEventListener('dragenter',e=>{if(!hasFiles(e)||LOCK.on)return;depth++;if(!e.target.closest?.('section.win'))ov.classList.add('on')});
 addEventListener('dragleave',()=>{depth=Math.max(0,depth-1);if(!depth)ov.classList.remove('on')});
 addEventListener('dragover',e=>{if(!hasFiles(e)||LOCK.on)return;const inWin=e.target.closest?.('section.win');ov.classList.toggle('on',!inWin);if(!e.defaultPrevented){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
 addEventListener('drop',async e=>{depth=0;ov.classList.remove('on');if(e.defaultPrevented||!hasFiles(e)||LOCK.on)return;e.preventDefault();const l=await entriesFrom(e.dataTransfer);if(l.length)importEntries(l,'')});}
CTX.unshift(['Add files from your device…',()=>pickImport('')],['Add a folder from your device…',()=>pickImport('',true)],null);

// ---------- Version history ----------
const VERF={file:['name','content'],note:['body'],doc:['title','md'],sheet:['title','cells']};
const versionsOf=id=>all('ver').filter(v=>v.of===id).sort((a,b)=>b.at-a.at);
function verHook(x){const f=VERF[x.type];if(!f||!x.id||x.system)return;const prev=S.items.get(x.id);if(!prev||prev.type!==x.type||prev===x)return;
 const same=f.every(k=>JSON.stringify(prev[k]??null)===JSON.stringify(x[k]??null));if(same)return;
 const data={};f.forEach(k=>data[k]=prev[k]);const size=JSON.stringify(data).length;if(size>300000||size<3)return;
 const vs=versionsOf(x.id);if(vs[0]&&Date.now()-vs[0].made<4*60000)return;
 const v={id:newId('v'),type:'ver',of:x.id,kind:x.type,at:prev.updated||Date.now(),made:Date.now(),data,updated:Date.now()};S.items.set(v.id,v);persist(v);
 vs.slice(14).forEach(o=>remove(o.id))}
const verTitle=v=>v.kind==='file'?v.data.name:v.kind==='note'?noteTitle({body:v.data.body}):docTitle({title:v.data.title})||'Untitled';
const verText=(kind,d)=>kind==='file'?String(d.content||''):kind==='note'?String(d.body||''):kind==='doc'?String(d.md||''):Object.entries(d.cells||{}).sort().map(([k,x])=>k+': '+x).join('\n');
function itemTitle(it){return !it?'':it.type==='file'?it.name:it.type==='note'?noteTitle(it):it.type==='doc'?docTitle(it):it.title||'Untitled'}
document.addEventListener('click',e=>{const b=e.target.closest('.histb');if(!b)return;const W=[...WM.wins.values()].find(w=>w.el.contains(b));const id=W?.histId?.();id?openApp('history',{id}):toast('Open something first.',APPS.history)});
APPS.history={id:'history',name:'Version history',icon:'history',bg:'#6b675f',w:820,h:580,render(W,args){
 let cur=args.id||null,sel=null,armed=false;
 W.body.innerHTML=`<div class="notes hist"><nav><input class="inp hq" placeholder="Search" aria-label="Search items with history"><div class="nl"></div></nav><div class="nmain"><div class="tb"><b class="hti" style="flex:1"></b><button class="btn pri hrs" disabled>Restore this version</button></div><div class="hvl"></div><pre class="hpv"></pre></div></div>`;
 const B=W.body;
 const items=()=>{const m=new Map();all('ver').forEach(v=>{if(S.items.has(v.of))m.set(v.of,Math.max(m.get(v.of)||0,v.at))});return [...m.entries()].sort((a,b)=>b[1]-a[1]).map(([id])=>S.items.get(id))};
 const draw=()=>{const q=$('.hq',B).value.trim().toLowerCase();const its=items().filter(i=>!q||itemTitle(i).toLowerCase().includes(q));
  $('.nl',B).innerHTML=its.map(i=>`<button data-id="${esc(i.id)}" class="${i.id===cur?'on':''}">${esc(itemTitle(i))}<small>${esc({file:'File',note:'Note',doc:'Document',sheet:'Sheet'}[i.type])} · ${versionsOf(i.id).length} versions</small></button>`).join('')||'<div class="mut" style="padding:8px;font-size:13px">No older versions yet. Claude OS keeps one every few minutes while you edit files, notes, documents and sheets.</div>';
  const it=S.items.get(cur);if(!it){$('.hti',B).textContent='Pick something on the left';$('.hvl',B).innerHTML='';$('.hpv',B).textContent='';$('.hrs',B).disabled=true;return}
  const vs=versionsOf(cur);if(sel&&!vs.some(v=>v.id===sel))sel=null;
  $('.hti',B).textContent=itemTitle(it);W.title(tr('Version history')+' · '+itemTitle(it));
  $('.hvl',B).innerHTML=`<button data-v="" class="${!sel?'on':''}">Now<small>${esc(new Date(it.updated||0).toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</small></button>`+vs.map(v=>`<button data-v="${esc(v.id)}" class="${sel===v.id?'on':''}">${esc(new Date(v.at).toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}<small>${esc(verTitle(v))} · ${verText(v.kind,v.data).length} characters</small></button>`).join('');
  const v=vs.find(x=>x.id===sel);$('.hpv',B).textContent=v?verText(v.kind,v.data).slice(0,20000):verText(it.type,it).slice(0,20000);
  const rb=$('.hrs',B);rb.disabled=!v;rb.textContent=armed?'Replace the current version?':'Restore this version'};
 $('.nl',B).onclick=e=>{const b=e.target.closest('button');if(b){cur=b.dataset.id;sel=null;armed=false;draw()}};
 $('.hvl',B).onclick=e=>{const b=e.target.closest('button');if(b){sel=b.dataset.v||null;armed=false;draw()}};
 $('.hq',B).oninput=draw;
 $('.hrs',B).onclick=()=>{const it=S.items.get(cur),v=versionsOf(cur).find(x=>x.id===sel);if(!it||!v)return;if(!armed){armed=true;draw();return}armed=false;
  const vs=versionsOf(cur);if(vs[0])vs[0].made=0;put({...it,...v.data});sel=null;toast('Restored the version from '+new Date(v.at).toLocaleString([], {weekday:'short',hour:'numeric',minute:'2-digit'})+'. The one before is kept in history.',APPS.history);draw()};
 W.onArgs=a=>{if(a?.id){cur=a.id;sel=null;draw()}};
 W.ctx=()=>{const it=S.items.get(cur);return it?`Version history of "${itemTitle(it)}": ${versionsOf(cur).length} older versions.`:'Version history'};
 on(W,draw);draw();
}};
setTimeout(()=>{all('ver').forEach(v=>{if(!S.items.has(v.of)&&Date.now()-(v.made||0)>30*864e5)remove(v.id,true)})},20000);

// ---------- Connectors for mini-apps ----------
Object.assign(MINI_PERM,{'gmail.search':'gmail','gmail.read':'gmail','calendar.list':'calendar','drive.save':'drive'});
Object.assign(MINI_PERM_TXT,{gmail:'read your Gmail',calendar:'see your Google Calendar',drive:'save files to your Google Drive'});
async function miniConn(op,a){
 if(op==='gmail.search')return (await mailList(String(a.query||'in:inbox'),Math.min(20,Math.max(1,+a.max||10)))).map(t=>({id:t.id,from:t.from,subject:t.subject,snippet:t.snippet,date:t.date,unread:t.unread}));
 if(op==='gmail.read'){const t=await mailThread(String(a.id||''));return {subject:t.subject,messages:t.msgs.map(m=>({from:m.from,date:m.date,body:String(m.body).slice(0,8000)}))}}
 if(op==='calendar.list'){const f=/^\d{4}-\d\d-\d\d$/.test(a.from||'')?a.from:today();const t=/^\d{4}-\d\d-\d\d$/.test(a.to||'')?a.to:ymd(new Date(parseYmd(f).getTime()+7*864e5));return (await gcalLoad(f,t)).map(e=>({date:e.date,time:e.time||'',title:e.title}))}
 if(op==='drive.save'){const d=mcData(await mc('Google Drive','create_file',{title:String(a.name||'From Claude OS.txt').slice(0,120),textContent:String(a.text||'').slice(0,500000),contentMimeType:'text/plain',disableConversionToGoogleType:true}));return {saved:true,link:okUrl(d.webViewLink||d.file?.webViewLink||d.alternateLink)}}
 throw new Error('Unknown request '+op)}

// ---------- Help ----------
const HELP=[
 ['start','Getting started','claude',`Claude OS is a desktop that runs in Claude. Open apps from the **dock** at the bottom or the **launcher** (Ctrl+K, or the ✦ button at the top left). Drag windows by their title bar, and drag them to an edge or corner to snap them.\n\n- Ask Claude anything in the **Claude** app, or type in the launcher and press Enter.\n- Everything you make is saved to your Claude account and syncs to your other devices.\n- Right-click the desktop for quick actions, like adding files from your device.\n- Press F1 in any app for its guide.`],
 ['keys','Keyboard shortcuts','term',`- **Ctrl+K**: launcher and search\n- **Alt+\`**: switch windows (hold Alt, press \` again)\n- **Ctrl+Alt+← / →**: snap left or right; **Ctrl+Alt+U I J K**: corners; **Ctrl+Alt+T**: tile\n- **Ctrl+Alt+W**: close window; **Ctrl+Alt+L**: lock\n- **Ctrl+Alt+D**: new desktop; **Ctrl+Alt+[ / ]**: switch desktops\n- **F1**: help for the app you're in; **F6**: move between window, dock and menu bar`],
 ['import','Adding your files','files',`- **Drag and drop** files, pictures or whole folders onto the desktop or into Files. Folders keep their names.\n- On a **phone**, right-click is a long press: use **Add files** or **Add folder** in Files, or the desktop menu.\n- Text files (notes, code, CSV and so on) go to **Files**, pictures go to **Photos**. Other kinds, like PDFs or videos, can't be stored yet.\n- Each text file can be up to 2 MB, and your Claude Drive holds 100 MB in all.`],
 ['claude','Claude','claude',`Claude can act on the OS: make files, notes, documents, sheets, tasks and events, set timers, build apps, search the web and more.\n\n- **Agent** mode works through a bigger goal step by step.\n- Claude remembers facts you tell it, if Memory is on (Settings › Claude).\n- Claude sees the window you're using, unless you turn that off in Settings › Privacy.`],
 ['auto','Automations','auto',`Rules that run by themselves while Claude OS is open on any of your devices.\n\n- **When**: at a time every day, when Claude OS opens, when an email arrives, when a file is added, or when you tick off a task.\n- **Then**: show a notification, add a task, write a note, move or save a file, or ask Claude to do something.\n- Describe one in plain words and Claude fills in the form for you to check.`],
 ['docs','Docs','docs',`A word processor. Use the toolbar for headings, bold, italic and lists. **✦ Claude** can write a draft, improve, shorten, translate or summarise. Select some text first to change only that part. Download as Word, Markdown or a web page. **History** shows older versions.`],
 ['sheets','Sheets','sheets',`A spreadsheet with formulas. Start a cell with **=**, like \`=SUM(B2:B9)\`, \`=AVERAGE(...)\`, \`=IF(A1>10,"big","small")\`, \`=SUMIF\`, \`=COUNTIF\`, \`=ROUND\` and more. Ask Claude in plain words to write formulas or fill in a table. Import and export CSV.`],
 ['files','Files','files',`Make files and folders, upload from your device, drag files between folders, and restore deleted files from the Trash within 30 days. Right-click a file for more options, including its version history.`],
 ['notes','Notes','notes',`Markdown notes with a live preview. Claude can tidy, summarise, continue or turn a note into tasks.`],
 ['mail','Mail','mail',`Reads your Gmail through your Gmail connector. Claude can summarise your inbox and draft replies. Sending always needs a second click from you.`],
 ['cal','Calendar and Today','cal',`Add events, see Google Calendar too, and get reminders before events. **Today** gathers your tasks, events, unread mail and weather into a briefing.`],
 ['games','Games','games',`Play chess against the built-in engine at three levels (Claude can give you a hint), or the five-letter word guess game, where green means right letter and place, and yellow means right letter, wrong place. Scores sync.`],
 ['shared','Shared space','shared',`A live whiteboard and a shared folder for everyone you share Claude OS with. Everyone sees strokes and cursors live. Your own files stay private.`],
 ['rec','Recorder','rec',`Record your screen or camera, or upload a video, then let Claude summarise it from still frames. Recordings stay on your device until you download them.`],
 ['store','App Store and Developer','store',`Describe an app and Claude builds it. Share apps with a code. The **Developer** app has the full app API, including asking Claude and, with your permission, files, tasks, Gmail, Calendar and Drive.`],
 ['history','Version history','history',`Claude OS keeps an older version of a file, note, document or sheet every few minutes while you edit it (the last 15). Open **Version history** from an app's History button, or right-click a file. Restoring keeps the current version in the history too.`],
 ['privacy','Privacy and permissions','shield',`Settings › **Privacy** shows what Claude and each app can reach: turn connectors like Gmail or the web off for the whole OS, stop Claude seeing your open window, and take back permissions you gave to mini-apps.\n\nYour files, notes and chats are private to your Claude account. Only the Shared space is visible to people you share Claude OS with.`],
 ['sync','Sync and offline','browser',`With your Claude account, everything syncs live between devices. If you go offline, keep working; changes upload when you're back. If two devices change the same thing, both copies are kept.`],
 ['access','Accessibility and language','access',`Settings › **Accessibility**: bigger text, high contrast, reduced motion, focus outlines and screen reader announcements. Settings › **Language**: English, Hindi, Bengali, Tamil, Spanish or French.`],
 ['term','Terminal and Code','term',`The Terminal has commands like \`ls\`, \`cat\`, \`write\`, \`todo\`, \`calc\`, \`js\` and \`py\`. Type \`help\` for all of them. Anything else goes to Claude. **Code** runs JavaScript or Python.`]
];
const HELP_FOR={claude:'claude',auto:'auto',docs:'docs',sheets:'sheets',files:'files',editor:'files',notes:'notes',mail:'mail',cal:'cal',brief:'cal',games:'games',mines:'games',shared:'shared',rec:'rec',store:'store',dev:'store',mini:'store',history:'history',set:'privacy',term:'term',code:'term'};
APPS.help={id:'help',name:'Help',icon:'help',bg:'#2f7ae5',w:820,h:600,render(W,args){
 let cur=args.topic&&HELP.some(h=>h[0]===args.topic)?args.topic:HELP_FOR[args.topic]||'start';
 W.body.innerHTML=`<div class="notes help"><nav><input class="inp hq" placeholder="Search help" aria-label="Search help"><div class="nl"></div></nav><div class="nmain"><div class="md hmd"></div><form class="tb hask" style="border-top:1px solid var(--line);border-bottom:0"><input class="inp" style="flex:1" placeholder="✦ Ask Claude how to do something…" aria-label="Ask Claude how to do something"><button class="btn pri">Ask</button></form></div></div>`;
 const B=W.body;
 const draw=()=>{const q=$('.hq',B).value.trim().toLowerCase();const hs=HELP.filter(h=>!q||(h[1]+' '+h[3]).toLowerCase().includes(q));
  $('.nl',B).innerHTML=hs.map(h=>`<button data-h="${h[0]}" class="${h[0]===cur?'on':''}">${esc(h[1])}</button>`).join('')||'<div class="mut" style="padding:8px">No guide matches. Ask Claude below.</div>';
  const h=HELP.find(x=>x[0]===cur)||HELP[0];$('.hmd',B).innerHTML=`<div class="row" style="justify-content:flex-start;gap:12px">${tile({bg:'var(--acc)',icon:h[2]})}<h2 style="margin:0">${esc(h[1])}</h2></div>${mdRender(h[3])}<p><button class="btn hex" type="button">✦ Ask Claude to explain more</button></p>`;W.title(tr('Help')+' · '+h[1])};
 $('.nl',B).onclick=e=>{const b=e.target.closest('button');if(b){cur=b.dataset.h;draw()}};
 $('.hq',B).oninput=draw;
 B.addEventListener('click',e=>{if(e.target.closest('.hex')){const h=HELP.find(x=>x[0]===cur);openApp('claude',{prompt:`Explain how to use "${h[1]}" in Claude OS, with a short example. Use get_help if you need details.`})}});
 $('.hask',B).onsubmit=e=>{e.preventDefault();const v=$('input',e.target).value.trim();if(!v)return;$('input',e.target).value='';openApp('claude',{prompt:'How do I do this in Claude OS: '+v})};
 W.onArgs=a=>{if(a?.topic){cur=HELP.some(h=>h[0]===a.topic)?a.topic:HELP_FOR[a.topic]||'start';draw()}};
 draw();
}};
addEventListener('keydown',e=>{if(e.key==='F1'&&!LOCK.on){e.preventDefault();openApp('help',{topic:WM.top?.app.id||'start'})}});

// ---------- Privacy settings page ----------
PAGES.push(['privacy','Privacy','shield','#1f9d6e']);
const CONNS=[['Gmail','Mail, email automations and Claude reading your email'],['Google Calendar','Google events in Calendar and Today'],['Google Drive','Backups and apps saving to Drive'],['Firecrawl','Web search, Browser and Weather']];
const connOn=s=>settings.conn?.[s]!==false;
function privacyPage(){const apps=all('miniapp');const pk=['claude','read','write','gmail','calendar','drive'];
 return `<h2>${tr('Privacy')}</h2>
 <div class="card"><b>Claude</b><div class="row"><div><b>Claude sees the window you're using</b><div class="mut" style="font-size:13px">So you don't have to paste things. Turn off to share only what you type.</div></div>${['true','false'].map(v=>'').join('')}<div class="seg">${[[true,'On'],[false,'Off']].map(([v,l])=>`<button data-set="ctxShare" data-v="${v}" class="${String(settings.ctxShare!==false)===String(v)?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="row"><span>Memory: ${settings.memory===false?'off':memories().length+' facts remembered'} · Past chats: ${chatlogs().length}</span><button class="btn" data-goto="claude">Manage</button></div></div>
 <div class="card"><b>Connectors</b><div class="mut" style="font-size:13px">These use your own Claude connectors. Turning one off here stops every part of Claude OS from using it.</div>${CONNS.map(([s,d])=>`<div class="row"><div><b>${esc(s==='Firecrawl'?'The web (Firecrawl)':s)}</b><div class="mut" style="font-size:13px">${esc(d)}</div></div><div class="seg">${[[true,'Allowed'],[false,'Off']].map(([v,l])=>`<button data-conn="${esc(s)}" data-v="${v}" class="${connOn(s)===v?'on':''}">${l}</button>`).join('')}</div></div>`).join('')}</div>
 <div class="card"><b>App permissions</b>${apps.length?apps.map(a=>{const g=pk.filter(p=>a.perms?.[p]);return `<div class="row"><div><b>${esc(a.name)}</b><div class="mut" style="font-size:13px">${g.length?'Can '+g.map(p=>MINI_PERM_TXT[p]).join(', '):'No special access'}</div></div>${g.length?`<button class="btn" data-revoke="${esc(a.id)}">Take back access</button>`:''}</div>`}).join(''):'<div class="mut" style="font-size:14px">No mini-apps installed.</div>'}</div>
 <div class="card"><b>Running by themselves</b><div class="row"><span>${rules().filter(r=>r.enabled!==false).length} automations on${settings.autos===false?' (all paused)':''}</span><button class="btn" data-goto="auto">Open Automations</button></div></div>
 <div class="card"><b>Your data</b><p class="mut" style="margin:0;font-size:14px">Files, notes, chats and settings are stored in your Claude account, private to you, and sync to your devices. Only the Shared space is visible to people you share Claude OS with. Version history keeps up to 15 older copies of each item.</p><div class="row"><span>Download everything</span><button class="btn" data-goto="backup">Backup and export</button></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('.set [data-conn],.set [data-revoke],.set [data-goto]');if(!b)return;const W=[...WM.wins.values()].find(w=>w.el.contains(b));
 if(b.dataset.conn){settings.conn={...(settings.conn||{}),[b.dataset.conn]:b.dataset.v==='true'};saveSettings()}
 if(b.dataset.revoke){const a=S.items.get(b.dataset.revoke);if(a)put({...a,perms:{}});toast('Took back access from '+(a?.name||'the app')+'.',APPS.set)}
 if(b.dataset.goto){b.dataset.goto==='auto'?openApp('auto'):W?.onArgs?.({page:b.dataset.goto});return}
 setTimeout(()=>W?.onArgs?.({page:'privacy'}),30)});
function tools28(T){return [
 T('get_help','Read Claude OS\'s built-in guide about a feature, to explain it accurately.',{topic:{type:'string',enum:HELP.map(h=>h[0])}},['topic'],({topic})=>{const h=HELP.find(x=>x[0]===topic)||HELP[0];return {title:h[1],guide:h[3],note:'Read the guide on '+h[1]}}),
 T('open_help','Open the Help app on a topic for the user.',{topic:{type:'string',enum:HELP.map(h=>h[0])}},['topic'],({topic})=>{openApp('help',{topic});return {ok:true,note:'Opened help'}}),
 T('list_versions','List older versions of a file, note, document or sheet by its name or title.',{name:{type:'string'}},['name'],({name})=>{const q=String(name).toLowerCase();const it=[...S.items.values()].find(i=>VERF[i.type]&&itemTitle(i).toLowerCase()===q)||[...S.items.values()].find(i=>VERF[i.type]&&itemTitle(i).toLowerCase().includes(q));if(!it)throw new Error('Nothing called '+name);return {item:itemTitle(it),versions:versionsOf(it.id).map(v=>({when:new Date(v.at).toISOString(),preview:verText(v.kind,v.data).slice(0,200)})),note:'Looked at the history of '+itemTitle(it)}}),
 T('open_version_history','Open Version history for a file, note, document or sheet so the user can restore an older version.',{name:{type:'string'}},['name'],({name})=>{const q=String(name).toLowerCase();const it=[...S.items.values()].find(i=>VERF[i.type]&&itemTitle(i).toLowerCase().includes(q));openApp('history',it?{id:it.id}:{});return {ok:true,note:'Opened version history'}})
]}
document.addEventListener('contextmenu',e=>{const r=e.target.closest?.('section.win tr.f[data-id]');if(!r)return;const f=S.items.get(r.dataset.id);if(!f||f.system)return;e.preventDefault();
 showCtx(e,[['Open',()=>openApp('editor',{fileId:f.id})],['Version history',()=>openApp('history',{id:f.id})],['Copy to the Shared folder',()=>{if(!S.db){toast('The shared folder works when you are signed in to Claude.',APPS.shared);return}S.db.collection('shared').doc(newId('x')).set({kind:'file',name:f.name,content:String(f.content).slice(0,200000),by:SHR.me||null,at:Date.now()}).then(()=>toast('Copied '+f.name+' to the Shared folder.',APPS.shared)).catch(()=>toast('Could not share it.',APPS.shared))}],null,['Ask Claude about it',()=>openApp('claude',{prompt:'Look at my file "'+f.name+'" and tell me what is in it in a few lines.'})]])});

// ===== v2.6: sync, offline, memory, notifications, switcher, widgets, Python =====
// ---------- sync engine ----------
var SYNC={pend:new Map(),inflight:new Set(),last:0,err:'',retry:0,conflicts:0};
function syncUI(){const st=$('#store');if(!st)return;const n=SYNC.pend.size,off=!navigator.onLine;
 st.textContent=S.mode!=='db'?(S.col?'Connecting…':'Saved in this browser'):off?(n?`Offline · ${n} waiting`:'Offline · saved'):n?`Syncing ${n}…`:'Synced';
 document.documentElement.classList.toggle('offline',off)}
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),ms))]);
async function dbWrite(id){if(!S.col)return;if(SYNC.inflight.has(id)){clearTimeout(S.timers[id]);S.timers[id]=setTimeout(()=>dbWrite(id),700);return}delete S.timers[id];const cur=S.items.get(id);
 if(cur?.system){SYNC.pend.delete(id);return}
 SYNC.inflight.add(id);const op=cur?(()=>{const {id:_i,system,...body}=cur;return S.col.doc(id).set(body)})():S.col.doc(id).delete();
 op.then(()=>{if(!S.timers[id])SYNC.pend.delete(id);SYNC.last=Date.now();SYNC.err='';SYNC.inflight.delete(id);syncUI()},
  e=>{SYNC.inflight.delete(id);SYNC.err=e?.code||'error';if(e?.code==='quota_exceeded'||e?.code==='invalid_argument'){SYNC.pend.delete(id);toast('Could not save: '+(e.message||e.code),APPS.set)}else syncRetry();syncUI()});
 withTimeout(op,15000).catch(e=>{if(e?.code==='timeout')syncRetry()});syncUI()}
function syncRetry(){clearTimeout(SYNC.retry);SYNC.retry=setTimeout(syncFlush,navigator.onLine?15000:60000)}
function syncFlush(){if(S.mode!=='db')return;for(const id of SYNC.pend.keys())if(!S.timers[id]&&!SYNC.inflight.has(id))dbWrite(id);syncUI()}
function conflictCopy(local,remote){if(local.type==='file'&&local.content!==remote.content){put({...local,id:newId(),name:uniqueName(String(local.name).replace(/(\.[^.]*)?$/,m=>' (conflict copy)'+m))});return true}
 if(local.type==='note'&&local.body!==remote.body){put({...local,id:newId('n'),body:'(Conflict copy from this device)\n\n'+local.body});return true}return false}
const DEV_ID=(()=>{try{let d=localStorage.getItem('claude-os-device');if(!d){d=newId('dev');localStorage.setItem('claude-os-device',d)}return d}catch(e){return 'dev-session'}})();
function deviceName(){const u=navigator.userAgent;const os=/iPhone/.test(u)?'iPhone':/iPad/.test(u)?'iPad':/Android/.test(u)?'Android':/Mac OS X/.test(u)?'Mac':/Windows/.test(u)?'Windows PC':/Linux|CrOS/.test(u)?'Linux':'Computer';
 const br=/Edg\//.test(u)?'Edge':/Chrome\//.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'browser';return /Claude\//i.test(u)?os+' · Claude app':os+' · '+br}
function deviceSeen(){if(S.mode!=='db')return;const k='dev-'+DEV_ID.replace(/[^\w-]/g,''),cur=S.items.get(k);if(cur&&Date.now()-(cur.seen||0)<30*60000)return;put({id:k,type:'device',name:cur?.custom?cur.name:deviceName(),custom:!!cur?.custom,seen:Date.now(),dev:DEV_ID})}
addEventListener('online',()=>{syncUI();toast(SYNC.pend.size?`Back online. Syncing ${SYNC.pend.size} change${SYNC.pend.size>1?'s':''}.`:'Back online.',APPS.set,'Connection');syncFlush();if(MAIL.loaded)refreshMail()});
addEventListener('offline',()=>{syncUI();toast('You are offline. Everything keeps working, and your changes sync when you are back. Claude, Mail and the web need the internet.',APPS.set,'Connection')});
setInterval(()=>{if(!document.hidden){deviceSeen();if(SYNC.pend.size)syncFlush()}},5*60000);

// ---------- Claude memory ----------
const memories=()=>all('memory').sort((a,b)=>(a.at||0)-(b.at||0));
const chatlogs=()=>all('chatlog').sort((a,b)=>(b.at||0)-(a.at||0));
function remember(text,source){text=String(text||'').trim().slice(0,300);if(!text)return null;const dup=memories().find(m=>m.text.toLowerCase()===text.toLowerCase());if(dup)return dup;
 const ms=memories();if(ms.length>=120)remove(ms[0].id);return put({id:newId('m'),type:'memory',text,at:Date.now(),source:source||'claude'})}
function archiveChat(){const msgs=chat.msgs.filter(m=>!m.t&&!m.plan&&m.content&&m.content!=='Thinking…'&&m.content!=='Working on it…');if(!msgs.some(m=>m.role==='user'))return null;
 const first=msgs.find(m=>m.role==='user');const id=chat.logId||newId('c');const prev=S.items.get(id);
 const x=put({id,type:'chatlog',title:String(first.content).replace(/\s+/g,' ').slice(0,70),at:prev?.at||Date.now(),last:Date.now(),msgs:msgs.slice(-40).map(m=>({role:m.role,content:String(m.content).slice(0,2000),...(m.agent?{agent:1}:{})}))});
 const logs=chatlogs();logs.slice(40).forEach(l=>remove(l.id));return x}
function memorySys(){if(settings.memory===false)return '';const ms=memories().slice(-40),cl=chatlogs().slice(0,6);let s='';
 if(ms.length)s+='\n\nWhat you remember about the user from earlier sessions (use it naturally; never mention this list unless asked):\n'+ms.map(m=>'- '+m.text).join('\n');
 if(cl.length)s+='\n\nRecent past conversations (search them with recall_past_chats): '+cl.map(c=>`"${c.title}" (${new Date(c.at).toLocaleDateString()})`).join('; ')+'.';
 return s+'\n\nMemory: when the user shares a lasting preference or fact about themselves, their work, people or routines, call remember with one short sentence. Do not store passwords, money details, health details or one-off requests. If they ask you to forget something, call forget.'}

// ---------- notifications ----------
const NOTE_K='claude-os-notes';
const inQuiet=()=>{const q=settings.quiet;if(!q)return false;const [a,b]=q.split('-').map(Number),h=new Date().getHours();return a>b?(h>=a||h<b):(h>=a&&h<b)};
const muted=()=>settings.dnd||inQuiet();
function notesSave(){try{localStorage.setItem(NOTE_K,JSON.stringify(notes.slice(0,40).map(n=>({text:n.text,app:n.app?.id||'',title:n.title,at:+n.at,go:n.go||''}))))}catch(e){}}
function notesLoad(){try{const d=JSON.parse(localStorage.getItem(NOTE_K)||'[]');d.forEach(n=>notes.push({text:String(n.text),app:appOf(n.app)||APPS.claude,title:String(n.title||''),at:new Date(n.at),go:n.go||'',old:true}))}catch(e){}}
var unseen=0;
function bellUI(){const b=$('#nb');if(!b)return;b.dataset.n=unseen>9?'9+':unseen?String(unseen):'';b.setAttribute('aria-label',unseen?`Notifications, ${unseen} new`:'Notifications')}

// ---------- mail watch ----------
const MAILSEEN=new Set();let mailSeeded=false;
async function mailWatch(){if(!MAIL.loaded||!navigator.onLine||document.hidden||settings.mailNotify===false)return;
 try{const l=await mailList('in:inbox is:unread newer_than:2d',15);const fresh=l.filter(t=>!MAILSEEN.has(t.id));l.forEach(t=>MAILSEEN.add(t.id));
  if(mailSeeded)fresh.slice(0,3).forEach(t=>toast(`${t.from}: ${t.subject}`,APPS.mail,'New email',{label:'Read',fn:()=>openApp('mail'),go:'mail'}));mailSeeded=true;
  if(MAIL.q==='in:inbox'&&fresh.length)refreshMail()}catch(e){}}
setInterval(mailWatch,4*60000);

// ---------- window switcher ----------
const SW={on:false,i:0,list:[]};
function swOpen(dir){const ws=[...WM.wins.values()].filter(w=>w.desk===WM.desk).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);if(!ws.length)return;
 if(!SW.on){SW.on=true;SW.list=ws;SW.i=ws.length>1?1:0}else SW.i=(SW.i+dir+SW.list.length)%SW.list.length;let o=$('#sw');if(!o){o=el('div');o.id='sw';o.setAttribute('role','listbox');o.setAttribute('aria-label','Windows');document.body.append(o)}
 o.innerHTML=SW.list.map((w,i)=>`<div class="${i===SW.i?'on':''}" role="option" aria-selected="${i===SW.i}">${tile(w.app)}<span>${esc(w.el.querySelector('header h2')?.textContent||w.app.name)}</span></div>`).join('');o.classList.add('on')}
function swClose(go){const o=$('#sw');o?.classList.remove('on');if(SW.on&&go){const w=SW.list[SW.i];if(w&&WM.wins.has(w.key)){w.el.classList.remove('min');focus(w)}}SW.on=false}
function tileAll(){const ws=[...WM.wins.values()].filter(w=>w.desk===WM.desk&&!w.el.classList.contains('min'));if(!ws.length)return;const n=ws.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),WA=workArea(),H=WA.h,Wd=WA.w-8;
 ws.forEach((w,i)=>{const c=i%cols,r=Math.floor(i/cols);w.el.classList.remove('max');Object.assign(w.el.style,{left:WA.x+4+c*Wd/cols+'px',top:4+r*(H-4)/rows+'px',width:Wd/cols-6+'px',height:(H-4)/rows-6+'px'})})}

// ---------- widgets ----------
const WIDGETS=[['clock','Clock'],['next','Up next'],['tasks','Tasks'],['weather','Weather'],['mail','Mail'],['drive','Claude Drive'],['ask','Ask Claude']];
function renderWidgets2(){const w=settings.wg||{};$$('#widgets [data-wg]').forEach(d=>{d.hidden=w[d.dataset.wg]===false});
 const wx=S.items.get('weather'),wb=$('#wgwx');if(wb){if(wx?.now){wb.innerHTML=`<div style="display:flex;align-items:center;gap:12px"><span style="font-size:34px">${WXE(wx.now.desc)}</span><div><b style="font-size:26px">${Math.round(settings.units==='F'?wx.now.f:wx.now.c)}°</b><div class="mut" style="font-size:13px">${esc(wx.now.desc)} · ${esc(wx.place)}</div></div></div>`}else wb.innerHTML='<div class="mut" style="font-size:13px">Open Weather and pick a city.</div>'}
 const mb=$('#wgml');if(mb){mb.innerHTML=MAIL.loaded?(MAIL.threads.filter(t=>t.unread).slice(0,3).map(t=>`<li><i></i><span>${esc(t.from)}: ${esc(t.subject)}</span></li>`).join('')||'<li class="mut">Inbox zero.</li>'):'<li class="mut">Open Mail to connect Gmail.</li>';$('#wgmc').textContent=MAIL.loaded&&MAIL.unread?MAIL.unread+' unread':'Open'}}

// ---------- Python ----------
const PYV='314.0.8',PYURL=`https://cdn.jsdelivr.net/pyodide/v${PYV}/full/`;
const PY={w:null,ready:null,n:0,cb:new Map()};
function pyWorker(){if(PY.w)return PY.ready;const src=`let py=null,out=[];const load=(async()=>{importScripts(${JSON.stringify(PYURL+'pyodide.js')});py=await loadPyodide({indexURL:${JSON.stringify(PYURL)}});py.setStdout({batched:s=>out.push(s)});py.setStderr({batched:s=>out.push(s)});return true})();load.catch(()=>{});
self.onmessage=async e=>{const {id,code}=e.data;try{await load}catch(err){postMessage({id,err:'Python could not load. It downloads about 10 MB the first time and needs the internet.'});return}out=[];try{await py.loadPackagesFromImports(code).catch(()=>{});const r=await py.runPythonAsync(code);let v=r;try{if(r!==undefined&&r!==null&&r.toString)v=String(r);if(r?.destroy)r.destroy()}catch(x){}postMessage({id,out:out.join('\\n')+(v!==undefined&&v!==null&&v!=='None'?(out.length?'\\n':'')+'→ '+v:'')})}catch(err){postMessage({id,out:out.join('\\n'),err:String(err.message||err).split('\\n').filter(Boolean).slice(-3).join('\\n')})}};postMessage({ready:1})`;
 try{PY.w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){PY.w=null;return Promise.reject(e)}
 PY.ready=new Promise(r=>{PY.w.onmessage=e=>{if(e.data.ready){r(true);return}const f=PY.cb.get(e.data.id);if(f){PY.cb.delete(e.data.id);f(e.data)}}});
 PY.w.onerror=e=>{e.preventDefault();PY.cb.forEach(f=>f({out:'',err:'Python could not start here.'}));PY.cb.clear();PY.w?.terminate();PY.w=null};return PY.ready}
async function runPy(code,ms=60000){if(!navigator.onLine&&!PY.w)return {out:'',err:'Python needs the internet the first time it loads.'};
 try{await pyWorker()}catch(e){return {out:'',err:'Python cannot run in this view.'}}
 return new Promise(res=>{const id=++PY.n;const t=setTimeout(()=>{PY.cb.delete(id);PY.w?.terminate();PY.w=null;res({out:'',err:`Stopped after ${ms/1000}s. Python restarts on the next run.`})},ms);
  PY.cb.set(id,d=>{clearTimeout(t);res(d)});PY.w.postMessage({id,code:String(code)})})}

// ===== v2.5: connectors, desktop app, proactive Claude, sharing, backup, themes, tour =====
const deEnt=s=>{const t=document.createElement('textarea');t.innerHTML=String(s??'');return t.value};
const okUrl=u=>/^https:\/\//.test(String(u||''))?String(u):'';
const EMAIL_RE=/^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]+$/;
const fmtLocal=d=>`${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
function mcpErr(e,label){const c=e?.code;return {code:c||'error',message:c==='server_not_connected'||c==='server_not_found'?`Connect ${label} under Connectors in Claude's settings to use it here.`:c==='needs_reauth'?`Sign in to ${label} again in Claude's settings, then try again.`:['not_granted','consent_required','approval_required'].includes(c)?`Allow ${label} when Claude OS asks, then try again.`:c==='rate_limited'?`${label} is busy. Try again in a minute.`:(e?.message||label+' did not answer.')}}
async function mc(server,tool,input){if(settings.conn?.[server]===false)throw {code:'off',message:(server==='Firecrawl'?'The web':server)+' is turned off in Settings › Privacy.'};if(!navigator.onLine)throw {code:'offline',message:'You are offline. '+server+' needs the internet.'};const m=await mcpP.catch(()=>null);if(!m)throw {code:'unavailable',message:`${server} works when Claude OS is open in the Claude app or on claude.ai, with your ${server} connector.`};
 try{return await m.callTool(server,tool,input)}catch(e){throw mcpErr(e,server)}}
function mcData(r){if(r?.payload&&typeof r.payload==='object')return r.payload;if(r?.structuredContent&&typeof r.structuredContent==='object')return r.structuredContent;
 for(const c of r?.content||[]){const t=c?.text;if(typeof t==='string'&&/^\s*[\[{]/.test(t)){try{return JSON.parse(t)}catch(e){}}}return {}}
const dlP=window.claude?.use?.('downloads')??Promise.resolve(null);
async function saveDownload(filename,data){const d=await dlP.catch(()=>null);if(!d)throw {message:'Downloads work when Claude OS is open in the Claude app or on claude.ai.'};
 try{await d.save({filename,data});return true}catch(e){if(e?.code==='declined')return false;throw {message:e?.code==='rate_limited'?'A save is already waiting for you. Finish it first.':e?.message||'The download did not work.'}}}
const b64u=s=>{const b=enc.encode(s);let x='';for(let i=0;i<b.length;i+=0x8000)x+=String.fromCharCode(...b.subarray(i,i+0x8000));return btoa(x)};
const unb64u=s=>{const bin=atob(s);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new TextDecoder().decode(u)};

// ---------- Gmail ----------
var MAIL={threads:[],q:'in:inbox',unread:0,loaded:false,busy:false,err:'',at:0};
const mailFrom=m=>{const a=(m?.addressDisplayNames||[]).find(x=>x?.emailAddress===m?.sender);return String(a?.displayName||m?.sender||'')};
const mailDate=s=>{const d=new Date(s);if(isNaN(d))return '';return ymd(d)===today()?d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):d.toLocaleDateString([], {month:'short',day:'numeric'})};
async function mailList(q,n=25){const d=mcData(await mc('Gmail','search_threads',{query:q||'in:inbox',pageSize:n,view:'THREAD_VIEW_SUMMARY'}));
 return (Array.isArray(d.threads)?d.threads:[]).map(t=>{const ms=Array.isArray(t.messages)?t.messages:[];const m=ms[ms.length-1]||{};return {id:String(t.id),count:t.messageCount||ms.length||1,subject:deEnt(m.subject||'(no subject)'),from:mailFrom(m),snippet:deEnt(m.snippet||''),date:m.date||'',unread:(m.labelIds||[]).includes('UNREAD'),url:okUrl(t.viewUrl)}})}
async function mailThread(id){const d=mcData(await mc('Gmail','get_thread',{threadId:id,messageFormat:'PLAIN_TEXT'}));const th=d.thread||d;
 const msgs=(Array.isArray(th.messages)?th.messages:[]).map(m=>({id:String(m.id||''),from:mailFrom(m),addr:String(m.sender||''),to:m.toRecipients||[],date:m.date||'',subject:deEnt(m.subject||''),body:String(m.plaintextBody||deEnt(m.snippet||'')),files:(m.attachments||[]).map(a=>String(a?.filename||'')).filter(Boolean),url:okUrl(m.viewUrl)}));
 return {id,subject:msgs.find(m=>m.subject)?.subject||'(no subject)',msgs,url:okUrl(th.viewUrl)}}
async function refreshMail(q){if(q!=null)MAIL.q=q;MAIL.busy=true;MAIL.err='';changed();
 try{MAIL.threads=await mailList(MAIL.q);MAIL.loaded=true;MAIL.at=Date.now();if(MAIL.q==='in:inbox')MAIL.unread=MAIL.threads.filter(t=>t.unread).length;deskBadge()}
 catch(e){MAIL.err=e.message||'Mail did not load.'}MAIL.busy=false;changed()}
async function claudeText(prompt){const s=await getSample();const r=await s(prompt,{modelTier:settings.tier});return String(r?.text||'').trim()}
function mailOut(c){const to=String(c.to||'').split(/[,;\s]+/).map(x=>x.trim()).filter(Boolean);if(!to.length)throw {message:'Add who it goes to.'};const bad=to.find(x=>!EMAIL_RE.test(x));if(bad)throw {message:bad+' does not look like an email address.'};
 const o={to,subject:String(c.subject||'').slice(0,300),body:String(c.body||'')};if(c.replyTo)o.replyToMessageId=c.replyTo;if(c.att)o.attachments=[c.att];return o}

APPS.mail={id:'mail',name:'Mail',icon:'mail',bg:'#d44638',w:920,h:620,render(W,args){
 let cur=null,thread=null,cmp=null,armed=false,note='',ai='',aiBusy=false,tBusy=false;
 W.body.innerHTML=`<div class="mail"><aside><form class="tb ms"><input class="inp mq" type="search" placeholder="Search mail" aria-label="Search mail" style="flex:1"><button class="btn">Search</button></form><div class="seg mf"><button type="button" data-q="in:inbox">Inbox</button><button type="button" data-q="in:inbox is:unread">Unread</button><button type="button" data-q="is:starred">Starred</button><button type="button" data-q="in:sent">Sent</button></div><div class="ml" role="list" aria-label="Messages"></div><div class="mrow"><button class="btn pri mnew">New email</button><button class="btn msum">✦ Summarize</button><button class="btn mref" aria-label="Refresh">↻</button></div></aside><section class="mv" aria-live="polite"></section></div>`;
 const root=$('.mail',W.body),list=$('.ml',W.body),view=$('.mv',W.body),mq=$('.mq',W.body);
 const drawList=()=>{$$('.mf button',W.body).forEach(b=>b.classList.toggle('on',b.dataset.q===MAIL.q));
  if(MAIL.err&&!MAIL.threads.length){list.innerHTML=`<div class="empty">${esc(MAIL.err)}</div>`;return}
  if(!MAIL.loaded){list.innerHTML=`<div class="empty">${MAIL.busy?'Loading your mail…':'Your Gmail shows here.'}</div>`;return}
  list.innerHTML=MAIL.threads.map(t=>`<button data-id="${esc(t.id)}" class="${t.unread?'u':''} ${t.id===cur?'on':''}"><div class="f"><b>${esc(t.from)}</b><span class="mut">${esc(mailDate(t.date))}</span></div><div class="s">${esc(t.subject)}${t.count>1?` <span class="mut">(${t.count})</span>`:''}</div><div class="p">${esc(t.snippet)}</div></button>`).join('')||`<div class="empty">${MAIL.busy?'Loading…':'Nothing here.'}</div>`};
 const drawView=()=>{root.classList.toggle('reading',!!(cmp||cur||ai));
  if(view.contains(document.activeElement)&&document.activeElement.matches('input,textarea'))return;
  if(cmp){view.innerHTML=`<button class="btn back" data-a="back">‹ Back</button><h3 style="margin:0">${cmp.replyTo?'Reply':'New email'}</h3><form class="cmp"><input class="inp ct" placeholder="To (name@example.com)" aria-label="To" value="${esc(cmp.to)}"><input class="inp cs" placeholder="Subject" aria-label="Subject" value="${esc(cmp.subject)}"><textarea class="inp cb" aria-label="Message" placeholder="Write your message">${esc(cmp.body)}</textarea>${cmp.att?`<div class="mut" style="font-size:13px">📎 ${esc(cmp.att.filename)}</div>`:''}<div class="acts"><input class="inp ci" placeholder="Tell Claude what to write" aria-label="Instructions for Claude" style="flex:1;min-width:160px"><button type="button" class="btn" data-a="write">${aiBusy?'Writing…':'✦ Write with Claude'}</button></div><div class="acts"><button type="button" class="btn" data-a="draft">Save to Gmail drafts</button><button type="button" class="btn pri" data-a="send">${armed?'Send now':'Send'}</button><button type="button" class="btn" data-a="cancel">Discard</button><span class="mut cn" style="font-size:13px">${esc(note)}</span></div></form>`;return}
  if(ai){view.innerHTML=`<button class="btn back" data-a="back">‹ Back</button><h3 style="margin:0">Inbox summary</h3><div class="txt ai">${aiBusy?'<p class="mut">Claude is reading your inbox…</p>':mdRender(ai)}</div><div class="acts"><button class="btn" data-a="closeai">Close</button></div>`;return}
  if(!cur){view.innerHTML=`<div class="empty">${MAIL.loaded?'Pick an email to read it.':'Mail uses your Gmail connector. It loads when you open this app.'}</div>`;return}
  if(!thread||thread.id!==cur){view.innerHTML=`<div class="empty">${tBusy?'Opening…':esc(note||'')}</div>`;return}
  view.innerHTML=`<button class="btn back" data-a="back">‹ Back</button><div class="row"><h3 style="margin:0">${esc(thread.subject)}</h3>${thread.url?`<a class="btn" href="${esc(thread.url)}" target="_blank" rel="noopener">Open in Gmail</a>`:''}</div>${thread.msgs.map(m=>`<div class="msg"><div class="hd"><span><b>${esc(m.from)}</b> <span class="mut">${esc(m.addr)}</span></span><span class="mut">${esc(m.date?new Date(m.date).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}):'')}</span></div><div class="bd"></div>${m.files.length?`<div class="mut" style="font-size:13px;margin-top:6px">📎 ${m.files.map(esc).join(', ')}</div>`:''}</div>`).join('')}<div class="acts"><button class="btn pri" data-a="reply">Reply</button><button class="btn" data-a="aireply">${aiBusy?'Writing…':'✦ Draft a reply with Claude'}</button><button class="btn" data-a="task">Make it a task</button></div>`;
  $$('.msg .bd',view).forEach((b,i)=>{b.textContent=thread.msgs[i].body})};
 const draw=()=>{drawList();drawView()};
 const open=async id=>{cur=id;cmp=null;ai='';thread=null;tBusy=true;note='';draw();try{const t=await mailThread(id);if(cur===id)thread=t;const x=MAIL.threads.find(x=>x.id===id);if(x&&x.unread){x.unread=false}}catch(e){note=e.message}tBusy=false;draw()};
 const readCmp=()=>{if(!cmp)return;const g=c=>$(c,view)?.value;if($('.ct',view)){cmp.to=g('.ct');cmp.subject=g('.cs');cmp.body=g('.cb')}};
 const reply=async withAI=>{const last=thread.msgs[thread.msgs.length-1];if(!last)return;cmp={to:last.addr,subject:/^re:/i.test(thread.subject)?thread.subject:'Re: '+thread.subject,body:'',replyTo:last.id};armed=false;note='';
  if(withAI){aiBusy=true;draw();try{cmp.body=await claudeText(`Write a reply to the last message in this email thread, as ${settings.name||'the user'}. Plain text only, no subject line, no markdown, ready to send. Keep it short and natural. Do not invent facts or commitments; leave [brackets] where the user must fill something in.\n\nThread "${thread.subject}":\n`+thread.msgs.slice(-6).map(m=>`From ${m.from} <${m.addr}> on ${m.date}:\n${m.body.slice(0,4000)}`).join('\n\n---\n\n'))}catch(e){note=errText(e)}aiBusy=false}draw()};
 list.onclick=e=>{const b=e.target.closest('button[data-id]');if(b)open(b.dataset.id)};
 $('.mf',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;cur=null;thread=null;mq.value='';refreshMail(b.dataset.q)};
 $('.ms',W.body).onsubmit=e=>{e.preventDefault();const v=mq.value.trim();cur=null;refreshMail(v||'in:inbox')};
 $('.mref',W.body).onclick=()=>refreshMail();
 $('.mnew',W.body).onclick=()=>{cmp={to:'',subject:'',body:''};armed=false;note='';draw()};
 $('.msum',W.body).onclick=async()=>{if(!MAIL.threads.length){toast('Load your mail first.',APPS.mail);return}cmp=null;cur=null;ai=' ';aiBusy=true;draw();
  try{ai=await claudeText(`Summarize these emails for ${settings.name||'me'} in a few short Markdown bullet points, grouped by what needs action, what is FYI, and what can be ignored. Mention senders by name.\n\n`+MAIL.threads.slice(0,25).map(t=>`- ${t.unread?'[unread] ':''}${t.from}: ${t.subject} — ${t.snippet}`).join('\n'))}catch(e){ai=errText(e)}aiBusy=false;draw()};
 view.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;readCmp();
  if(a==='back'){cmp=null;cur=null;ai='';draw();return}
  if(a==='closeai'){ai='';draw();return}
  if(a==='reply'||a==='aireply'){reply(a==='aireply');return}
  if(a==='task'){put({id:newId('t'),type:'task',title:('Email: '+thread.subject).slice(0,200),due:'',done:false,created:Date.now()});toast('Added a task for this email.',APPS.tasks);return}
  if(a==='cancel'){cmp=null;armed=false;draw();return}
  if(a==='write'){if(aiBusy)return;const ins=$('.ci',view).value.trim();aiBusy=true;draw();try{cmp.body=await claudeText(`Write an email${cmp.to?' to '+cmp.to:''}${cmp.subject?' with the subject "'+cmp.subject+'"':''} for ${settings.name||'the user'}. ${ins||'Improve and finish this draft.'}\nPlain text only, no subject line, no markdown.${cmp.body?'\n\nCurrent draft:\n'+cmp.body:''}`);if(!cmp.subject&&ins)cmp.subject=ins.slice(0,80)}catch(e){note=errText(e)}aiBusy=false;draw();return}
  if(a==='draft'||a==='send'){let o;try{o=mailOut(cmp)}catch(err){note=err.message;draw();return}
   if(a==='send'&&!armed){armed=true;note='Press Send now to send it to '+o.to.join(', ')+'.';draw();return}
   note=a==='send'?'Sending…':'Saving…';draw();
   try{const r=mcData(await mc('Gmail',a==='send'?'send_message':'create_draft',o));cmp=null;armed=false;note='';toast(a==='send'?'Sent to '+o.to.join(', ')+'.':'Saved to your Gmail drafts.',APPS.mail);if(a==='send')setTimeout(()=>refreshMail(),1500)}
   catch(err){armed=false;note=err.message}draw()}};
 view.oninput=e=>{if(e.target.matches('.ct,.cs,.cb')&&armed){armed=false;const s=$('[data-a=send]',view);if(s)s.textContent='Send';const n=$('.cn',view);if(n)n.textContent=''}};
 W.onArgs=a=>{if(a?.compose){cmp={to:'',subject:'',body:'',...a.compose};armed=false;note='';draw()}};
 W.ctx=()=>thread&&cur?`Reading the email "${thread.subject}" from ${thread.msgs[0]?.from}.`:cmp?'Writing an email.':'Looking at the Gmail inbox.';
 on(W,draw);W.onArgs(args);if(!MAIL.loaded&&!MAIL.busy)refreshMail();else draw();
}};

// ---------- Google Calendar ----------
var GCAL={ev:[],range:'',err:'',busy:false};
async function gcalLoad(from,to){const d=mcData(await mc('Google Calendar','list_events',{startTime:from+'T00:00:00',endTime:to+'T00:00:00',pageSize:250,orderBy:'startTime'}));
 return (Array.isArray(d.events)?d.events:[]).filter(e=>e&&e.status!=='cancelled').map(e=>{const s=String(e.start?.dateTime||e.start?.date||'');const allDay=!e.start?.dateTime;const dt=new Date(s);
  return {id:'g:'+e.id,g:true,date:allDay?s.slice(0,10):ymd(dt),time:allDay||isNaN(dt)?'':pad(dt.getHours())+':'+pad(dt.getMinutes()),title:String(e.summary||'(busy)').slice(0,200),where:String(e.location||'').slice(0,200),link:okUrl(e.htmlLink)}}).filter(e=>/^\d{4}-\d\d-\d\d$/.test(e.date))}
async function gcalRange(from,to,force){const k=from+'/'+to;if(!force&&(GCAL.range===k||GCAL.busy))return;GCAL.busy=true;GCAL.range=k;GCAL.err='';
 try{GCAL.ev=await gcalLoad(from,to)}catch(e){GCAL.err=e.message;GCAL.ev=[]}GCAL.busy=false;changed()}
async function gcalAdd({date,time,title}){let o;if(/^\d\d:\d\d$/.test(time||'')){const s=new Date(date+'T'+time+':00'),e=new Date(s.getTime()+3600e3);o={summary:title,startTime:fmtLocal(s),endTime:fmtLocal(e)}}
 else{const n=parseYmd(date);n.setDate(n.getDate()+1);o={summary:title,startTime:date+'T00:00:00',endTime:ymd(n)+'T00:00:00',allDay:true}}
 const r=mcData(await mc('Google Calendar','create_event',o));GCAL.range='';return r}
const calEvents=()=>all('event').concat(settings.gcal?GCAL.ev:[]);

// ---------- Google Drive backup ----------
const BACKUP_TYPES=['file','folder','task','event','note','chat','miniapp','photo','wallpaper','weather','memory','chatlog','doc','sheet','rule','gamestats'];
function backupJSON(){return JSON.stringify({app:'Claude OS',version:'2.9',at:new Date().toISOString(),settings:{...settings,pin:''},items:[...S.items.values()].filter(x=>!x.system&&BACKUP_TYPES.includes(x.type))})}
function restoreBackup(text){let d;try{d=JSON.parse(text)}catch(e){throw {message:'That file is not a Claude OS backup.'}}
 if(d?.app!=='Claude OS'||!Array.isArray(d.items))throw {message:'That file is not a Claude OS backup.'};let n=0;
 d.items.forEach(x=>{if(x&&typeof x.id==='string'&&BACKUP_TYPES.includes(x.type)&&x.id.length<80){put(x);n++}});
 if(d.settings&&typeof d.settings==='object')['wall','acc','theme','tier','widgets','lite','remember','dock','name','avatar','speak','city','units','anim','brief','remind','gcal','lang','hc','textSize','motion','focusRing','sr','autos','ctxShare','conn','dockPos','dockSize','dockHide','typeSearch'].forEach(k=>{if(k in d.settings)settings[k]=d.settings[k]});saveSettings();return n}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function makeZip(entries){const parts=[],cen=[];let off=0;const d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
 const seen=new Set();for(const e of entries){let name=e.name;let i=2;while(seen.has(name)){name=e.name.replace(/(\.[^./]*)?$/,m=>` (${i})`+m);i++}seen.add(name);
  const nb=enc.encode(name),data=typeof e.data==='string'?enc.encode(e.data):e.data,crc=crc32(data);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nb.length,true);h.setUint16(28,0,true);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
  parts.push(new Uint8Array(h.buffer),nb,data);cen.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+data.length}
 const csize=cen.reduce((a,b)=>a+b.length,0);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);end.setUint32(12,csize,true);end.setUint32(16,off,true);
 return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:'application/zip'})}
const safeName=s=>String(s||'untitled').replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').trim().slice(0,100)||'untitled';
function exportEntries(){const E=[];
 visibleFiles().filter(f=>!f.system).forEach(f=>E.push({name:'Files/'+(f.folder?safeName(folderName(f.folder))+'/':'')+safeName(f.name),data:String(f.content||'')}));
 all('note').forEach(n=>E.push({name:'Notes/'+safeName(noteTitle(n))+'.md',data:String(n.body||'')}));
 const ts=all('task');if(ts.length)E.push({name:'Tasks.md',data:'# Tasks\n\n'+ts.map(t=>`- [${t.done?'x':' '}] ${t.title}${t.due?' (due '+t.due+')':''}`).join('\n')+'\n'});
 const evs=all('event');if(evs.length){const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Claude OS//EN'];evs.forEach(e=>{const d=e.date.replace(/-/g,'');ics.push('BEGIN:VEVENT','UID:'+e.id+'@claude-os',e.time?'DTSTART:'+d+'T'+e.time.replace(':','')+'00':'DTSTART;VALUE=DATE:'+d,'SUMMARY:'+String(e.title).replace(/[\\,;]/g,m=>'\\'+m).replace(/\n/g,' '),'END:VEVENT')});ics.push('END:VCALENDAR');E.push({name:'Calendar.ics',data:ics.join('\r\n')})}
 all('photo').forEach(p=>{if(PHOTO_RE.test(p.data||''))E.push({name:'Photos/'+safeName((p.name||'photo').replace(/\.\w+$/,''))+'.jpg',data:dataBlobBytes(p.data)})});
 all('miniapp').forEach(a=>E.push({name:'Apps/'+safeName(a.name)+'.html',data:standaloneApp(a)}));
 E.push({name:'claude-os-backup.json',data:backupJSON()});return E}
function dataBlobBytes(d){const bin=atob(d.split(',')[1]||'');const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}

// ---------- sharing mini-apps ----------
const shareCode=a=>'CLAUDEOS-APP:'+b64u(JSON.stringify({n:a.name,c:a.color,d:a.desc,h:a.html}));
function installCode(code){const m=String(code||'').trim().match(/CLAUDEOS-APP:([A-Za-z0-9+/=\s]+)/);if(!m)throw {message:'Paste a code that starts with CLAUDEOS-APP:'};let d;
 try{d=JSON.parse(unb64u(m[1].replace(/\s+/g,'')))}catch(e){throw {message:'That code is damaged. Ask for it again.'}}
 if(typeof d?.h!=='string'||d.h.length>400000)throw {message:'That code has no app in it.'};
 return put({id:newId('a'),type:'miniapp',data:null,created:Date.now(),name:String(d.n||'Shared app').slice(0,24),color:/^#[0-9a-f]{6}$/i.test(d.c||'')?d.c:'#0f8a8a',desc:String(d.d||'Shared with you').slice(0,400),html:d.h})}
function standaloneApp(a){const key=JSON.stringify('claude-os-app:'+a.name).replace(/</g,'\\u003c');
 const shim=`<script>window.OS={load(){try{return JSON.parse(localStorage.getItem(${key}))}catch(e){return null}},save(v){try{localStorage.setItem(${key},JSON.stringify(v))}catch(e){}},notify(t){try{new Notification(String(t))}catch(e){console.log(t)}}}<\/script>`;
 const h=String(a.html||'');return /<head[^>]*>/i.test(h)?h.replace(/<head[^>]*>/i,x=>x+shim):shim+h}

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
  if(a==='export'){const dir=join(path,'Claude Drive');try{await DESK.api.fs.mkdir(dir,{recursive:true});let n=0;for(const en of exportEntries()){const p=join(dir,en.name);await DESK.api.fs.mkdir(p.replace(/\/[^/]+$/,''),{recursive:true});await DESK.api.fs.writeFile(p,en.data);n++}note=`Saved ${n} files to ${dir}.`;load()}catch(x){note=String(x.message);draw()}return}
  if(b.dataset.n!=null){const p=join(path,b.dataset.n);if(b.dataset.d==='1'){path=p;load();return}
   try{const st=await DESK.api.fs.stat(p);if(st.size<1048576&&/\.(txt|md|markdown|json|csv|tsv|js|ts|jsx|tsx|py|rb|go|rs|java|c|h|cpp|css|html|xml|yml|yaml|toml|ini|sh|zsh|log|env\.example|gitignore|svg)$/i.test(b.dataset.n)||st.size<65536&&!/\.\w+$/.test(b.dataset.n)){file={name:b.dataset.n,path:p,text:await DESK.api.fs.readFile(p,'utf8')};armed=false;note='';draw()}
   else{await DESK.api.shell.openPath(p);note='Opened '+b.dataset.n+' in its app.';draw()}}catch(x){note=String(x.message);draw()}}};
 W.ctx=()=>file?`Viewing the computer file ${file.path}`:`Browsing ${path} on the user's computer.`;
 on(W,()=>{});draw();if(DESK.ok&&DESK.perm['full-access']==='granted')load();
 deskP.then(()=>{draw();if(DESK.ok&&DESK.perm['full-access']==='granted'&&!entries)load()});
}};

// ---------- proactive Claude ----------
const REMINDED=new Set();
function remindTick(){if(LOCK.on)return;const now=new Date(),t=today(),m=+settings.remind||0;
 if(m>0)calEvents().forEach(e=>{if(e.date!==t||!e.time)return;const at=new Date(e.date+'T'+e.time+':00');const left=(at-now)/60000;const k=e.id+'@'+e.date+e.time;if(left<=m&&left>-1&&!REMINDED.has(k)){REMINDED.add(k);const txt=left<1?`${e.title} is starting now.`:`${e.title} starts in ${Math.round(left)} min.`;toast(txt,APPS.cal,'Coming up',{label:'Open Calendar',fn:()=>openApp('cal')})}});
 if(settings.taskDay!==t&&now.getHours()>=8){const open=all('task').filter(x=>!x.done&&x.due);const due=open.filter(x=>x.due===t).length,late=open.filter(x=>x.due<t).length;settings.taskDay=t;saveSettings();
  if(due||late)toast(`${due?due+' task'+(due>1?'s':'')+' due today':''}${due&&late?' and ':''}${late?late+' overdue':''}.`,APPS.tasks,'Tasks',{label:'Open Tasks',fn:()=>openApp('tasks')})}}
setInterval(remindTick,30000);
async function briefFacts(){const t=today(),f={date:new Date().toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'}),name:settings.name||''};
 const ts=all('task').filter(x=>!x.done);f.tasks={open:ts.length,dueToday:ts.filter(x=>x.due===t).map(x=>x.title),overdue:ts.filter(x=>x.due&&x.due<t).map(x=>x.title+' (due '+x.due+')'),other:ts.filter(x=>!x.due).slice(0,8).map(x=>x.title)};
 f.events=all('event').filter(e=>e.date===t).sort(evSort).map(e=>(e.time||'All day')+' '+e.title);
 if(settings.gcal){try{const n=parseYmd(t);n.setDate(n.getDate()+1);f.googleCalendar=(await gcalLoad(t,ymd(n))).map(e=>(e.time||'All day')+' '+e.title+(e.where?' @ '+e.where:''))}catch(e){f.googleCalendar='not available: '+e.message}}
 try{const m=await mailList('in:inbox is:unread newer_than:2d',12);f.unreadEmail=m.map(x=>x.from+': '+x.subject);MAIL.unread=Math.max(MAIL.unread,m.length);deskBadge()}catch(e){f.unreadEmail='not available'}
 const w=S.items.get('weather');if(settings.city){try{const x=w&&Date.now()-w.at<3*3600e3?w:await getWeather(settings.city);f.weather={place:x.place,now:x.now.c+'°C '+x.now.desc,today:x.days[0]?x.days[0].minC+'–'+x.days[0].maxC+'°C '+x.days[0].desc:''}}catch(e){}}
 return f}
APPS.brief={id:'brief',name:'Today',icon:'brief',bg:'#e0a020',w:620,h:620,render(W,args){
 let busy=false,facts=null,err='';
 W.body.innerHTML=`<div class="brief"><div class="row"><div><div class="mut hd2" style="font-size:13px"></div><h2 style="margin:2px 0 0" class="gr"></h2></div><button class="btn pri go">✦ Make my briefing</button></div><div class="stat"></div><div class="card txt" aria-live="polite"></div><div class="card"><b>Proactive Claude</b><div class="row"><span>Morning briefing</span>${'<div class="seg bs"></div>'}</div><div class="row"><span>Remind me before events</span><div class="seg rs"></div></div></div></div>`;
 const st=$('.stat',W.body),tx=$('.txt',W.body),go=$('.go',W.body);
 const drawSeg=()=>{$('.bs',W.body).innerHTML=[['off','Off'],['ask','Ask me'],['auto','Automatic']].map(([v,l])=>`<button data-b="${v}" class="${settings.brief===v?'on':''}">${l}</button>`).join('');$('.rs',W.body).innerHTML=[[0,'Off'],[5,'5 min'],[10,'10 min'],[30,'30 min']].map(([v,l])=>`<button data-r="${v}" class="${+settings.remind===v?'on':''}">${l}</button>`).join('')};
 const draw=()=>{const t=today(),ts=all('task').filter(x=>!x.done),ev=calEvents().filter(e=>e.date===t),w=S.items.get('weather');
  $('.hd2',W.body).textContent=new Date().toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});$('.gr',W.body).textContent=greet()||'Your day';
  st.innerHTML=`<button data-o="tasks"><span class="mut">Tasks due</span><b>${ts.filter(x=>x.due&&x.due<=t).length}</b><span class="mut" style="font-size:13px">${ts.length} open</span></button><button data-o="cal"><span class="mut">Events today</span><b>${ev.length}</b><span class="mut" style="font-size:13px">${esc(ev.sort(evSort)[0]?(ev[0].time||'All day')+' '+ev[0].title:'Nothing planned')}</span></button><button data-o="mail"><span class="mut">Unread mail</span><b>${MAIL.loaded?MAIL.unread:'–'}</b><span class="mut" style="font-size:13px">${MAIL.loaded?'in your inbox':'open Mail to check'}</span></button><button data-o="weather"><span class="mut">Weather</span><b>${w?.now?Math.round(settings.units==='F'?w.now.f:w.now.c)+'°':'–'}</b><span class="mut" style="font-size:13px">${esc(w?.place||'set a city in Weather')}</span></button>`;
  const b=S.items.get('brief');go.disabled=busy;go.textContent=busy?'Working…':b?.day===t?'↻ Refresh':'✦ Make my briefing';
  tx.innerHTML=err?`<p>${esc(err)}</p>`:busy?'<p class="mut">Claude is looking at your tasks, calendar, mail and weather…</p>':b?.day===t?mdRender(b.text):'<p class="mut">Your briefing pulls together today\'s tasks, events, unread email and weather, then suggests where to start.</p>';drawSeg()};
 const make=async()=>{if(busy)return;busy=true;err='';draw();
  try{facts=await briefFacts();const text=await claudeText(`Write ${facts.name?facts.name+"'s":'my'} morning briefing for ${facts.date} from these facts. Markdown, under 180 words: a one-line greeting, a "Today" list (events and what is due), "Inbox" (only if there is unread email worth a look), "Weather" (if known), and end with "Start with:" naming the single best first thing to do and why. Be specific, no filler.\n\nFacts (JSON):\n`+JSON.stringify(facts).slice(0,12000));
   put({id:'brief',type:'brief',day:today(),text})}catch(e){err=errText(e)}busy=false;draw()};
 go.onclick=make;
 st.onclick=e=>{const b=e.target.closest('[data-o]');if(b)openApp(b.dataset.o)};
 W.body.onclick=e=>{const b=e.target.closest('[data-b],[data-r]');if(!b)return;if(b.dataset.b)settings.brief=b.dataset.b;if(b.dataset.r)settings.remind=+b.dataset.r;saveSettings();draw()};
 W.ctx=()=>'Looking at the Today briefing.';W.onArgs=a=>{if(a?.auto&&S.items.get('brief')?.day!==today())make()};
 on(W,()=>{if(!busy)draw()});draw();W.onArgs(args);
}};
function smartSuggest(){const t=today(),out=[],h=new Date().getHours();const late=all('task').filter(x=>!x.done&&x.due&&x.due<t);
 if(h<12)out.push('Give me my morning briefing');if(late[0])out.push(`Help me finish "${late[0].title.slice(0,40)}"`);if(MAIL.unread)out.push(`Summarize my ${MAIL.unread} unread emails`);
 if(calEvents().some(e=>e.date===t))out.push('Plan my day around my calendar');if(all('task').filter(x=>!x.done).length>5)out.push('Which 3 tasks should I do first?');
 return out.concat(['Plan my week with 3 tasks and a Friday review','Set a 25 minute focus timer and play rain','Make it night with the Aurora wallpaper','Write a short poem and save it']).slice(0,4)}
function morningCheck(){if(settings.brief==='off'||settings.briefDay===today()||new Date().getHours()<4||LOCK.on)return;settings.briefDay=today();saveSettings();
 if(settings.brief==='auto')openApp('brief',{auto:true});else toast('Want a quick look at your day?',APPS.brief,greet()||'Good day',{label:'Make my briefing',fn:()=>openApp('brief',{auto:true})})}

// ---------- themes ----------
const PRESETS=[['Sunset','Dusk','#e0673a','light'],['Midnight','Night','#8a5cf6','dark'],['Meadow','Meadow','#1f9d6e','light'],['Ocean','Tide','#2f7ae5','auto'],['Dune','Desert','#c88a12','light'],['Northern lights','Aurora','#1f9d6e','dark'],['Rose','Dusk','#d6416b','dark'],['Slate','Night','#2f7ae5','dark']];
function applyAnim(){document.documentElement.classList.toggle('anim',!!settings.anim&&!document.documentElement.classList.contains('rm'))}

// ---------- onboarding tour ----------
const TOUR=[
 {sel:null,title:'Welcome to Claude OS',text:'A desktop where Claude can actually do things: your files, tasks, calendar, email and more. This takes a minute.'},
 {sel:'#dock',title:'The dock',text:'Your apps live here. Right-click the desktop for more, and rearrange the dock in Settings › Appearance.'},
 {sel:'#dock button[aria-label="Claude"]',title:'Ask Claude anything',text:'Claude can plan your day, write files, reply to email, build apps and change settings. Try Agent mode for bigger goals.'},
 {sel:'#dock button[aria-label="Mail"]',title:'Mail and Calendar',text:'Connect Gmail and Google Calendar in Claude\'s settings, and they show up in Mail and Calendar. Claude can draft replies for you.'},
 {sel:'#logo',title:'Launcher',text:'Press Ctrl or Cmd + K to find any app, file, note or setting, or to ask Claude.'},
 {sel:'#ccb',title:'Control centre',text:'Quick switches for theme, sounds, do not disturb and more.'},
 {sel:'#store',title:'Everywhere you go',text:'Claude OS syncs to your Claude account, keeps working offline, and Claude remembers what matters to you. Click here to see sync and your devices.'},
 {sel:'#setb',title:'Make it yours',text:'Themes, animated wallpapers, backups, installing as a desktop app, and your lock screen PIN are all in Settings.'}];
let tourI=0;
function startTour(){closeMenus();closeSpot();let t=$('#tour');if(!t){t=el('div');t.id='tour';t.setAttribute('role','dialog');t.setAttribute('aria-label','Tour');t.innerHTML='<div class="hole"></div><div class="tc"><h3></h3><p></p><div class="row"><span></span><button class="btn" data-t="skip">Skip</button><button class="btn" data-t="back">Back</button><button class="btn pri" data-t="next">Next</button></div></div>';document.body.append(t);
 t.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;if(a==='skip'||(a==='next'&&tourI>=TOUR.length-1)){endTour();return}tourI+=a==='next'?1:-1;drawTour()};t.onkeydown=e=>{if(e.key==='Escape')endTour()}}
 tourI=0;t.classList.add('on');drawTour();setTimeout(()=>$('[data-t=next]',t).focus(),50)}
function drawTour(){const t=$('#tour');if(!t)return;const s=TOUR[Math.max(0,Math.min(tourI,TOUR.length-1))],h=$('.hole',t),c=$('.tc',t);const tg=s.sel&&$(s.sel);
 $('h3',c).textContent=s.title;$('p',c).textContent=s.text;$('.row span',c).textContent=(tourI+1)+' of '+TOUR.length;$('[data-t=back]',c).hidden=tourI===0;$('[data-t=next]',c).textContent=tourI>=TOUR.length-1?'Get started':'Next';
 if(tg&&tg.getBoundingClientRect().width){const r=tg.getBoundingClientRect(),p=6;Object.assign(h.style,{left:r.left-p+'px',top:r.top-p+'px',width:r.width+p*2+'px',height:r.height+p*2+'px',display:''});
  const cw=Math.min(340,innerWidth-24),below=r.bottom+16+170<innerHeight;c.style.left=Math.max(12,Math.min(innerWidth-cw-12,r.left+r.width/2-cw/2))+'px';c.style.top=(below?r.bottom+16:Math.max(12,r.top-16-c.offsetHeight))+'px'}
 else{Object.assign(h.style,{left:'50%',top:'50%',width:'1px',height:'1px'});c.style.left=Math.max(12,innerWidth/2-170)+'px';c.style.top=Math.max(12,innerHeight/2-c.offsetHeight/2)+'px'}}
function endTour(){$('#tour')?.classList.remove('on');if(!settings.toured){settings.toured=true;saveSettings();setTimeout(morningCheck,1500)}}
addEventListener('resize',()=>{if($('#tour.on'))drawTour()});

S.listeners.add(()=>{const u=driveUsage();$('#disktxt').textContent=fmtBytes(u.free)+' free'});
S.listeners.add(renderIcons);S.listeners.add(renderWidgets);S.listeners.add(applyWall);
notesLoad();bellUI();initStorage();loadChat();syncUI();
setTimeout(()=>{LOCK.checked=true},15000);
const boot=()=>{setTimeout(()=>{$('#boot').classList.add('off');setTimeout(()=>$('#boot').remove(),600)},matchMedia('(prefers-reduced-motion: reduce)').matches?0:250);setTimeout(()=>trashed().filter(f=>Date.now()-f.trashed>30*864e5).forEach(f=>remove(f.id,true)),8000);if(!WM.wins.size)openApp('claude');setTimeout(()=>{if(!settings.toured)startTour();else morningCheck()},3000);setTimeout(remindTick,20000)};
// Test hook: only with ?test in the address, so automated tests can reach app internals.
if(new URLSearchParams(location.search).has('test'))window.__os={APPS,WM,S};
const hot=window.claude?.hot;
if(hot){hot.snapshot(()=>({chat:chat.msgs.filter(m=>m.content!=='Thinking…')}));hot.ready?hot.ready(d=>{if(d?.chat?.length){chat.msgs=d.chat;chat.loaded=true}boot()}):boot()}else boot();
}

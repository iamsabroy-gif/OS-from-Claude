// Claude OS · js/menubar.js · System: the front app's menus in the top bar (App, File, Edit, Window, Help).
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const MB={last:null,was:false};
const mbTitles=()=>[...$$('#bar .mb')].filter(b=>b.offsetParent);
// Edit acts on the field you were in, not on the menu.
$('#wins').addEventListener('focusin',e=>{MB.last=e.target});
const mbField=()=>{const a=MB.last;return a?.isConnected&&WM.top?.el.contains(a)?a:null};
function mbEdit(kind){const W=WM.top,a=mbField();a?.focus();if(!W?.[kind]||W[kind](a||document.body)!==true)document.execCommand(kind)}
// Each item: [label, action (null = not available now), shortcut]. null is a divider.
const MENUS={
 app(W,id,a){if(!W)return CTX;const n=a.name,others=[...WM.wins.values()].filter(w=>dockKeyOf(w)!==id&&!w.el.classList.contains('min')&&w.desk===WM.desk),hid=[...WM.wins.values()].filter(w=>w.el.classList.contains('min')&&w.desk===WM.desk);
  return [['About '+n,()=>openApp('help',{topic:W.app.id})],null,['Settings…',()=>openApp('set')],null,
   ['Hide '+n,()=>appMinAll(id)],['Hide others',others.length?()=>{others.forEach(w=>w.el.classList.add('min'));pickTop()}:null],['Show all',hid.length?()=>{hid.forEach(w=>w.el.classList.remove('min'));focus(W)}:null],null,
   ['Quit '+n,()=>appWins(id).forEach(w=>closeWin(w))]]},
 file(W,id,a){return [...(a&&APPS[id]?.multi?[['New '+a.name+' window',()=>openApp(id)]]:[]),['New file',()=>newFile('')],['New note',()=>put({id:newId('n'),type:'note',body:'# New note\n\n'})&&openApp('notes')],null,
  ['Open…',()=>openSpot(),'Ctrl K'],['Show files',()=>openApp('files')],null,['Close window',W?()=>closeWin(W):null,'Ctrl Alt W']]},
 edit(W){const f=mbField(),t=f&&isTextField(f),u=k=>t||W?.[k]?()=>mbEdit(k):null;
  return [['Undo',u('undo'),'Ctrl Z'],['Redo',u('redo'),'Ctrl Shift Z'],null,['Select all',t?()=>{f.focus();f.select?f.select():document.execCommand('selectAll')}:null,'Ctrl A']]},
 window(W){const g=f=>W?f:null,ws=[...WM.wins.values()].sort((a,b)=>a.desk-b.desk);
  return [['Minimize',g(()=>{W.el.classList.add('min');pickTop()}),'Ctrl Alt M'],[W?.el.classList.contains('max')?'Restore size':'Zoom',g(()=>W.el.classList.toggle('max')),'Ctrl Alt ↑'],null,
   ['Left half',g(()=>snapWin(W,'l')),'Ctrl Alt ←'],['Right half',g(()=>snapWin(W,'r')),'Ctrl Alt →'],['Tile all windows',g(tileAll),'Ctrl Alt T'],null,
   ['Show all windows',ws.length?()=>openOverview():null,'Ctrl Alt O'],['New desktop',WM.ndesk<4?addDesk:null,'Ctrl Alt D'],
   ...(ws.length?[null,...ws.slice(0,12).map(w=>[(w===W?'✓ ':'')+winTitle(w)+(winTag(w)?' ('+winTag(w)+')':''),()=>showWin(w)])]:[])]},
 help(W){return [...(W?[[winName(W)+' help',()=>openApp('help',{topic:W.app.id}),'F1']]:[]),['Claude OS help',()=>openApp('help',{topic:'start'})],['Keyboard shortcuts',()=>openKeys(),'?'],['Take the tour',()=>startTour()],null,['Ask Claude',()=>openApp('claude'),'Ctrl Alt Space']]}
};
const mbOpen=()=>$('#ctx').classList.contains('on')&&String($('#ctx').dataset.for).startsWith('bar:')?$('#ctx').dataset.for.slice(4):'';
function openMenu(b,focusIn){
 const k=b.dataset.m,W=WM.top,id=W&&dockKeyOf(W),m=$('#ctx'),sw=!!mbOpen();
 showCtx({clientX:b.getBoundingClientRect().left,clientY:38},(MENUS[k](W,id,id&&(appOf(id)||W.app))));m.dataset.for='bar:'+k;
 mbTitles().forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-expanded',String(x===b))});
 // The menu was already open, so nothing else moves focus into the new list.
 if(sw||focusIn)$('#ctx [role=menuitem]')?.focus()}
$$('#bar .mb').forEach(b=>{b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');
 b.addEventListener('pointerdown',()=>{MB.was=mbOpen()===b.dataset.m});
 b.addEventListener('click',()=>{if(MB.was){MB.was=false;return}openMenu(b)});
 b.addEventListener('pointerenter',e=>{const o=mbOpen();if(e.pointerType==='mouse'&&o&&o!==b.dataset.m)openMenu(b)})});
$('#ctx').addEventListener('keydown',e=>{const o=mbOpen();if(!o||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;
 const l=mbTitles(),i=l.findIndex(b=>b.dataset.m===o);e.preventDefault();openMenu(l[(i+(e.key==='ArrowRight'?1:-1)+l.length)%l.length],true)});
new MutationObserver(()=>{if(!mbOpen())$$('#bar .mb.on').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-expanded','false')})}).observe($('#ctx'),{attributes:true,attributeFilter:['class','data-for']});

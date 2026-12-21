// Claude OS · js/settings-pages.js · System: settings-pages.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Settings pages, Claude tools, context ----------
PAGES.push(['access','Accessibility','access','#2f7ae5'],['lang','Language','globe','#1f9d6e']);
// Display, Mouse and Date and time sit next to the other device pages, before Keyboard.
PAGES.splice(PAGES.findIndex(p=>p[0]==='keys'),0,['display','Display','sun','#e0a63a'],['mouse','Mouse and trackpad','mouse','#4a5568'],['datetime','Date and time','clock','#2f7ae5']);
const setRow=(t,d,ctl)=>`<div class="row"><div><b>${t}</b>${d?`<div class="mut" style="font-size:13px">${d}</div>`:''}</div>${ctl}</div>`;
function setPages27(seg){return {
 display:()=>{const dpr=devicePixelRatio||1,dark=matchMedia('(prefers-color-scheme: dark)').matches;
  return `<h2>${tr('Display')}</h2>
  <div class="card">${setRow('Appearance','Light, dark, or follow your device.',seg('theme',[['auto','Auto'],['light','Light'],['dark','Dark']]))}
   ${setRow('Brightness','Dims the whole screen. Your device\'s own brightness is not changed.',seg('bright',[[100,'100%'],[90,'90%'],[80,'80%'],[70,'70%'],[60,'60%']]))}
   ${setRow('Night light','Warmer colours that are easier on the eyes at night.',seg('night',[[false,'Off'],[true,'On']]))}
   ${setRow('Text size','The same setting as in Accessibility.',seg('textSize',[[100,'100%'],[115,'115%'],[130,'130%'],[150,'150%']]))}
   ${setRow('Battery saver look','Turns off blur and moving effects.',seg('lite',[['auto','Auto'],['on','On'],['off','Off']]))}</div>
  <div class="card"><b>This screen</b><dl class="kv">
   <dt>Window size</dt><dd>${innerWidth} × ${innerHeight}</dd>
   <dt>Screen</dt><dd>${screen.width} × ${screen.height} at ${Math.round(dpr*100)}% scale (${Math.round(screen.width*dpr)} × ${Math.round(screen.height*dpr)} pixels)</dd>
   <dt>Colour depth</dt><dd>${screen.colorDepth}-bit</dd>
   <dt>Device setting</dt><dd>${dark?'Dark':'Light'} mode${matchMedia('(prefers-reduced-motion: reduce)').matches?', reduced motion':''}</dd></dl>
   <p class="mut" style="margin:0;font-size:13px">To change resolution or scaling, use your browser zoom (Ctrl + plus or minus) or your device's display settings.</p></div>`},
 mouse:()=>`<h2>${tr('Mouse and trackpad')}</h2>
  <div class="card">${setRow('Open desktop items with','How a click on a desktop file opens it. On small screens one tap always opens.',seg('clickOpen',[['double','Double-click'],['single','Single click']]))}
   ${setRow('Pointer size','A larger arrow that is easier to see.',seg('cursor',[['normal','Normal'],['large','Large']]))}
   ${setRow('Snap windows when dragging','Drag a window to a screen edge to fill half, a corner for a quarter, or the top to maximize.',seg('snapDrag',[[true,'On'],[false,'Off']]))}</div>
  <div class="card"><b>Left click</b><dl class="kv">
   <dt>Click</dt><dd>Select, press a button, put the cursor in text, pick a cell.</dd>
   <dt>Double-click</dt><dd>Open a desktop file (or one click, set above). Maximize a window from its title bar. Select a word in text.</dd>
   <dt>Drag</dt><dd>Move a window by its title bar, resize it from any edge or corner, arrange desktop icons or drop them on a folder or the Trash, move files between Files and the desktop, select a range of cells, resize a Sheets column, draw in Paint.</dd>
   <dt>Shift + click</dt><dd>Extend a selection of cells, files or text.</dd><dt>Ctrl + click</dt><dd>Add or remove one file from the selection in Files (Cmd + click on a Mac).</dd></dl></div>
  <div class="card"><b>Right click</b><dl class="kv">
   <dt>Desktop</dt><dd>New file, folder, note or task, tile or tidy windows, wallpaper, widgets, settings.</dd>
   <dt>Desktop file</dt><dd>Open, open in Code, show in Files, duplicate, history, ask Claude, move to Trash.</dd>
   <dt>Desktop folder, app or Trash</dt><dd>Open, remove from the desktop, move to Trash.</dd>
   <dt>Dock icon</dt><dd>Every window of the app by title (go to one, or close it), new window, tile these windows, minimize all, close other windows, close all, pin or unpin, move left or right, dock settings.</dd>
   <dt>Window title or empty space</dt><dd>Minimize, maximize, snap left or right, move to another desktop, help, close.</dd>
   <dt>Files</dt><dd>On a file: open, rename, duplicate, history, share, move to Trash. On several: move them all to a folder or the Trash. On empty space: new file, new folder, upload.</dd>
   <dt>Sheets cells</dt><dd>Cut, copy, paste, fill down or right, clear, sort.</dd>
   <dt>Text</dt><dd>Your browser's menu: cut, copy, paste and spelling.</dd></dl>
   <p class="mut" style="margin:0;font-size:13px">No right button? Use a two-finger tap, Ctrl + click on a Mac, or Shift + F10 on the keyboard. Pointer speed, scroll direction and swapping the left and right buttons are set on your device and apply here too.</p></div>`,
 datetime:()=>{const d=new Date(),tz=Intl.DateTimeFormat().resolvedOptions().timeZone,off=-d.getTimezoneOffset(),os=(off<0?'-':'+')+String(Math.floor(Math.abs(off)/60)).padStart(2,'0')+':'+String(Math.abs(off)%60).padStart(2,'0');
  return `<h2>${tr('Date and time')}</h2>
  <div class="card"><div class="row"><div><b style="font-size:26px" class="dtnow">${esc(d.toLocaleTimeString([],tOpt({hour:'numeric',minute:'2-digit'})))}</b><div class="mut">${esc(d.toLocaleDateString([],{weekday:'long',year:'numeric',month:'long',day:'numeric'}))}</div></div></div>
   ${setRow('Clock format','',seg('clock24',[['auto','Automatic'],['12','12-hour'],['24','24-hour']]))}
   ${setRow('Show seconds','In the menu bar and lock screen.',seg('clockSecs',[[false,'Off'],[true,'On']]))}
   ${setRow('Show the date in the menu bar','',seg('clockDate',[[true,'On'],[false,'Off']]))}</div>
  <div class="card"><dl class="kv"><dt>Time zone</dt><dd>${esc(tz)} (UTC${os})</dd><dt>Region format</dt><dd>${esc(Intl.DateTimeFormat().resolvedOptions().locale)}</dd></dl>
   <p class="mut" style="margin:0;font-size:13px">The time and time zone come from your device, so they stay right when you travel.</p></div>`},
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
 T('create_spreadsheet','Create a spreadsheet in Sheets and open it. rows is a 2D array of cell strings, first row usually headers; cells may hold formulas like "=SUM(B2:B9)" (A1 references, columns A-Z, up to 200 rows).',{title:{type:'string'},rows:{type:'array',items:{type:'array',items:{type:'string'}}}},['title','rows'],({title,rows})=>{const s=newSheet(title,rows);openApp('sheets',{sheetId:s.id});return {ok:true,note:'Made spreadsheet '+title}}),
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

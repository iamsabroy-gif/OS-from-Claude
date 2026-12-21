// Claude OS · js/privacy.js · System: privacy.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Privacy settings page ----------
PAGES.push(['privacy','Privacy','shield','#1f9d6e']);
const CONNS=[['Gmail','Mail, email automations and Claude reading your email'],['Google Calendar','Google events in Calendar and Today'],['Google Drive','Backups and apps saving to Drive'],['Firecrawl','Web search, Browser and Weather']];
const connOn=s=>settings.conn?.[s]!==false;
function privacyPage(){const apps=all('miniapp');const pk=['claude','read','write','gmail','calendar','drive'];
 return `<h2>${tr('Privacy')}</h2>
 <div class="card"><b>Claude</b><div class="row"><div><b>Claude sees the window you're using</b><div class="mut" style="font-size:13px">So you don't have to paste things. Turn off to share only what you type.</div></div><div class="seg">${[[true,'On'],[false,'Off']].map(([v,l])=>`<button data-set="ctxShare" data-v="${v}" class="${String(settings.ctxShare!==false)===String(v)?'on':''}">${l}</button>`).join('')}</div></div>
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
function shareCopy(f){if(!S.db){toast('The shared folder works when you are signed in to Claude.',APPS.shared);return}S.db.collection('shared').doc(newId('x')).set({kind:'file',name:f.name,content:String(f.content).slice(0,200000),by:SHR.me||null,at:Date.now()}).then(()=>toast('Copied '+f.name+' to the Shared folder.',APPS.shared)).catch(()=>toast('Could not share it.',APPS.shared))}

// ===== v2.6: sync, offline, memory, notifications, switcher, widgets, Python =====

// Claude OS · js/sites.js · System: website shortcuts, which open the real site in the person's own browser.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// Most sites refuse to be shown inside another page, so these are links and never windows. SITES are the built-in ones;
// the person's own are items of type 'site' and sync like everything else.
// The icons are plain <a> elements: inside Claude a real link is the dependable way out of the page, window.open is not.
Object.assign(SVG,{play:P('<path d="M8.5 5.8v12.4L18.5 12z" fill="currentColor"/>'),bubble:P('<path d="M4 20l1.3-4.1A8 8 0 1 1 8.2 18.8z"/><path d="M9 10.5h6M9 13.5h4"/>'),
 cloudup:P('<path d="M7 18.5a4.2 4.2 0 0 1-.6-8.4 5.8 5.8 0 0 1 11.2 1.2A3.7 3.7 0 0 1 17.3 18.5"/><path d="M12 20v-7.5M9.2 15l2.8-2.8 2.8 2.8"/>'),
 gcal:P('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5M9 15l2.2 2.2 4-4"/>'),
 gdocs:P('<path d="M5 19l1-4L15.8 5.2a1.9 1.9 0 0 1 2.7 0l.3.3a1.9 1.9 0 0 1 0 2.7L9 18zM13 20h7"/>'),
 gsheets:P('<path d="M4 20h16M6.5 16.5v-5M12 16.5V5M17.5 16.5V9"/>'),
 at:P('<circle cx="12" cy="12" r="3.6"/><path d="M15.6 8.4v4.9a2.4 2.4 0 0 0 4.8 0V12a8.4 8.4 0 1 0-3.4 6.75"/>')});
const SITES=Object.fromEntries([
 ['youtube','YouTube','https://www.youtube.com/','play','#d93025'],
 ['whatsapp','WhatsApp','https://web.whatsapp.com/','bubble','#1a8f4c'],
 ['gmail','Gmail','https://mail.google.com/','at','#3b6fd4'],
 ['drive','Google Drive','https://drive.google.com/','cloudup','#b7791f'],
 ['gcal','Google Calendar','https://calendar.google.com/','gcal','#1b6fb8'],
 ['gdocs','Google Docs','https://docs.google.com/document/','gdocs','#6a4fc4'],
 ['gsheets','Google Sheets','https://docs.google.com/spreadsheets/','gsheets','#0f7b6c']
].map(([k,name,url,icon,bg])=>['web:'+k,{id:'web:'+k,name,url,icon,bg,site:true}]));
const siteTip=a=>a.name+', opens in your browser';
// The element for an app's icon: a link for a website, a button for everything else.
function iconEl(a,cls){if(!a?.site)return el('button',cls);const n=el('a',cls);n.href=a.url;n.target='_blank';n.rel='noopener noreferrer';n.draggable=false;return n}
// For menus, search and the keyboard, where the thing pressed is not itself the link.
function openSite(id){const n=iconEl(siteOf(id));n.style.display='none';document.body.append(n);n.click();n.remove()}
const SITE_COLORS=['#b4552d','#7b4bb7','#2f6fb5','#1f7f6a','#a8456b','#5d6472'];
// A web address, or '' if it is not one. Only http and https: a saved shortcut must never run anything.
function siteUrl(s){s=String(s||'').trim();if(!s)return '';if(!/^[a-z][\w+.-]*:\/\//i.test(s)){if(/^(javascript|data|file|blob|mailto|tel|about):/i.test(s))return '';s='https://'+s}
 try{const u=new URL(s);return /^https?:$/.test(u.protocol)&&/\.[^.]+$/.test(u.hostname)&&!u.username&&!u.password?u.href:''}catch(e){return ''}}
function ownSite(x){const url=siteUrl(x.url);if(!url)return null;const name=String(x.name||new URL(url).hostname).slice(0,40);let h=0;for(const c of url)h=(h*31+c.charCodeAt(0))>>>0;
 return {id:'web:'+x.id,name,url,letter:([...name.trim()][0]||'?').toUpperCase(),bg:SITE_COLORS[h%SITE_COLORS.length],site:true,own:x.id}}
const siteOf=k=>{if(SITES[k])return SITES[k];k=String(k);if(!k.startsWith('web:'))return null;const x=S.items.get(k.slice(4));return x?.type==='site'?ownSite(x):null};
const sites=()=>[...Object.values(SITES),...all('site').sort((a,b)=>(a.created||0)-(b.created||0)).map(ownSite).filter(Boolean)];
function siteDialog(id){const x=id&&S.items.get(id),d=osDialog(x?'Edit website':'Add a website',`<form class="lform" novalidate><h2>${x?'Edit website':'Add a website'}</h2><p>It gets an icon on the desktop and in the launcher, and opens in your own browser.</p>
  <label>Address<input class="inp" data-u inputmode="url" autocapitalize="off" spellcheck="false" placeholder="example.com" value="${esc(x?.url||'')}"></label><label>Name<input class="inp" data-n maxlength="40" placeholder="Example" value="${esc(x?.name||'')}"></label><p class="lerr" role="alert"></p>
  <div class="osb"><button type="button" class="btn" data-a="no">Cancel</button><span class="sp"></span><button class="btn pri">${x?'Save':'Add'}</button></div></form>`);
 $('[data-a=no]',d).onclick=()=>d.close();
 $('form',d).onsubmit=e=>{e.preventDefault();const url=siteUrl($('[data-u]',d).value);if(!url){$('.lerr',d).textContent='Type a web address, such as example.com.';$('[data-u]',d).focus();return}
  const host=new URL(url).hostname.replace(/^www\./,''),name=$('[data-n]',d).value.trim().slice(0,40)||host[0].toUpperCase()+host.slice(1);
  put({...(x||{id:newId('w'),type:'site',created:Date.now()}),name,url});d.close();if(!x)toast(name+' is on your desktop and in the launcher.',APPS.set,'Website added')}}
// Extra right-click choices for the person's own websites.
function siteMenu(id){const a=siteOf(id);if(!a?.own)return [];const x=S.items.get(a.own);return [null,['Edit website…',()=>siteDialog(a.own)],['Remove website',()=>{remove(a.own);toast(a.name+' was removed.',APPS.set,'Website',{label:'Undo',fn:()=>put({...x})})}]]}
{const f=()=>{renderDock();renderIcons()};f.types=['site'];S.listeners.add(f)}

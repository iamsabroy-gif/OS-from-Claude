// Claude OS · js/sites.js · System: website shortcuts, which open the real site in the person's own browser.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// Most sites refuse to be shown inside another page, so these are links and never windows. To add one, add a line here.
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
function openSite(id){const n=iconEl(SITES[id]);n.style.display='none';document.body.append(n);n.click();n.remove()}

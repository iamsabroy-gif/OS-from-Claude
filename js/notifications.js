// Claude OS · js/notifications.js · System: notifications.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- notifications ----------
const NOTE_K='claude-os-notes';
const inQuiet=()=>{const q=settings.quiet;if(!q)return false;const [a,b]=q.split('-').map(Number),h=new Date().getHours();return a>b?(h>=a||h<b):(h>=a&&h<b)};
const muted=()=>settings.dnd||inQuiet();
function notesSave(){try{localStorage.setItem(NOTE_K,JSON.stringify(notes.slice(0,40).map(n=>({text:n.text,app:n.app?.id||'',title:n.title,at:+n.at,go:n.go||''}))))}catch(e){}}
function notesLoad(){try{const d=JSON.parse(localStorage.getItem(NOTE_K)||'[]');d.forEach(n=>notes.push({text:String(n.text),app:appOf(n.app)||APPS.claude,title:String(n.title||''),at:new Date(n.at),go:n.go||'',old:true}))}catch(e){}}
var unseen=0;
function bellUI(){const b=$('#nb');if(!b)return;b.dataset.n=unseen>9?'9+':unseen?String(unseen):'';b.setAttribute('aria-label',unseen?`Notifications, ${unseen} new`:'Notifications')}

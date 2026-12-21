// Claude OS · js/app-sharing.js · System: app-sharing.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- sharing mini-apps ----------
const shareCode=a=>'CLAUDEOS-APP:'+b64u(JSON.stringify({n:a.name,c:a.color,d:a.desc,h:a.html}));
function installCode(code){const m=String(code||'').trim().match(/CLAUDEOS-APP:([A-Za-z0-9+/=\s]+)/);if(!m)throw {message:'Paste a code that starts with CLAUDEOS-APP:'};let d;
 try{d=JSON.parse(unb64u(m[1].replace(/\s+/g,'')))}catch(e){throw {message:'That code is damaged. Ask for it again.'}}
 if(typeof d?.h!=='string'||d.h.length>400000)throw {message:'That code has no app in it.'};
 return put({id:newId('a'),type:'miniapp',data:null,created:Date.now(),name:String(d.n||'Shared app').slice(0,24),color:/^#[0-9a-f]{6}$/i.test(d.c||'')?d.c:'#0f8a8a',desc:String(d.d||'Shared with you').slice(0,400),html:d.h})}
function standaloneApp(a){const key=JSON.stringify('claude-os-app:'+a.name).replace(/</g,'\\u003c');
 const shim=`<script>window.OS={load(){try{return JSON.parse(localStorage.getItem(${key}))}catch(e){return null}},save(v){try{localStorage.setItem(${key},JSON.stringify(v))}catch(e){}},notify(t){try{new Notification(String(t))}catch(e){console.log(t)}}}<\/script>`;
 const h=String(a.html||'');return /<head[^>]*>/i.test(h)?h.replace(/<head[^>]*>/i,x=>x+shim):shim+h}

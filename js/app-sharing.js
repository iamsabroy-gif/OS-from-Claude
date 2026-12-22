// Claude OS · js/app-sharing.js · System: app-sharing.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- sharing mini-apps ----------
const shareCode=a=>'CLAUDEOS-APP:'+b64u(JSON.stringify({n:a.name,c:a.color,d:a.desc,h:a.html,a:a.author,v:a.version,o:a.opens}));
// A share code, read but not installed: reviewApp shows it first.
function readCode(code){const m=String(code||'').trim().match(/CLAUDEOS-APP:([A-Za-z0-9+/=\s]+)/);if(!m)throw {message:'Paste a code that starts with CLAUDEOS-APP:'};let d;
 try{d=JSON.parse(unb64u(m[1].replace(/\s+/g,'')))}catch(e){throw {message:'That code is damaged. Ask for it again.'}}
 if(typeof d?.h!=='string')throw {message:'That code has no app in it.'};
 return readApp(standaloneApp({name:d.n||'Shared app',color:d.c,desc:d.d,author:d.a,version:d.v,opens:d.o,html:d.h}))}
// The app as a file: opens in any browser, and installs again in Claude OS.
function standaloneApp(a){const key=JSON.stringify('claude-os-app:'+a.name).replace(/</g,'\\u003c');
 const info=JSON.stringify({name:a.name,description:a.desc||undefined,author:a.author||undefined,version:a.version||undefined,color:a.color||undefined,opens:a.opens?.length?a.opens:undefined}).replace(/</g,'\\u003c');
 const shim=`<script type="application/json" id="claude-os-app">${info}<\/script><script>window.OS=window.OS||{load(){try{return JSON.parse(localStorage.getItem(${key}))}catch(e){return null}},save(v){try{localStorage.setItem(${key},JSON.stringify(v))}catch(e){}},onOpen(){},notify(t){try{new Notification(String(t))}catch(e){console.log(t)}}}<\/script>`;
 const h=String(a.html||'');return /<head[^>]*>/i.test(h)?h.replace(/<head[^>]*>/i,x=>x+shim):shim+h}

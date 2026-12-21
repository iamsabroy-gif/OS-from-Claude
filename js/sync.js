// Claude OS · js/sync.js · System: sync.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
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

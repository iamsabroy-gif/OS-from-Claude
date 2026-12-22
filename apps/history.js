// Claude OS · apps/history.js · App: history.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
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
 on(W,draw,['file','note','doc','sheet','ver']);draw();
}};
setTimeout(()=>{all('ver').forEach(v=>{if(!S.items.has(v.of)&&Date.now()-(v.made||0)>30*864e5)remove(v.id,true)})},20000);

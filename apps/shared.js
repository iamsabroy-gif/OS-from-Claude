// Claude OS · apps/shared.js · App: shared.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Shared space: shared folder, live whiteboard ----------
const SHR={user:null,room:null,files:new Map(),strokes:new Map(),subs:0,unsub:[],peers:[],names:{},me:null,err:''};
const roomP=window.claude?.use?.('room')??Promise.resolve(null);roomP.then(r=>{SHR.room=r}).catch(()=>{});
const userP=window.claude?.use?.('user')??Promise.resolve(null);userP.then(async u=>{SHR.user=u;try{SHR.me=await u?.id?.()}catch(e){}}).catch(()=>{});
async function shrNames(ids){ids=[...new Set(ids.filter(x=>x&&!(x in SHR.names)))];if(!ids.length||!SHR.user?.profiles)return;try{const ps=await SHR.user.profiles(ids);ids.forEach(id=>{SHR.names[id]=ps?.[id]?.name||'Someone'});changed()}catch(e){}}
const whoName=id=>id&&id===SHR.me?'You':SHR.names[id]||'Someone';
function shrStart(){if(SHR.subs++||!S.db)return;
 const sub=(col,map)=>S.db.collection(col).onSnapshot(snap=>{for(const ch of snap.docChanges()){if(ch.type==='removed')map.delete(ch.doc.id);else map.set(ch.doc.id,{...ch.doc.data(),id:ch.doc.id})}shrNames([...map.values()].map(x=>x.by));changed()},e=>{SHR.err=e?.code==='not_granted'||e?.code==='revoked'?'You can\'t open the shared space here.':'The shared space could not load.';changed()});
 SHR.unsub.push(sub('shared',SHR.files),sub('board',SHR.strokes));
 if(SHR.room){SHR.unsub.push(SHR.room.onPeers(c=>{SHR.peers=c.peers;shrNames(c.peers.map(p=>p.by));changed()},()=>{}))}}
function shrStop(){if(--SHR.subs>0)return;SHR.subs=0;SHR.unsub.forEach(f=>{try{f()}catch(e){}});SHR.unsub=[];SHR.room?.presence?.({x:null,y:null,ink:null}).catch(()=>{})}
const INK=['#1c1b19','#e0673a','#2f7ae5','#1f9d6e','#d6416b','#e0a020','#8a5cf6','#ffffff'];
const okStroke=s=>s&&INK.includes(s.c)&&s.w>=1&&s.w<=40&&Array.isArray(s.pts)&&s.pts.length>=2&&s.pts.length<=1200&&s.pts.every(n=>Number.isFinite(n)&&n>=0&&n<=1600);
APPS.shared={id:'shared',name:'Shared',icon:'shared',bg:'#0f8a8a',w:960,h:660,render(W,args){
 let tab=args.tab||'board',ink=INK[1],wd=4,cur=null,armed=false,openId=null,last=0;
 W.body.innerHTML=`<div class="shared"><div class="tb"><div class="seg stab">${[['board','Whiteboard'],['files','Shared folder']].map(([k,l])=>`<button data-t="${k}">${l}</button>`).join('')}</div><span class="sppl mut" style="flex:1;font-size:13px"></span></div><div class="sbody"></div></div>`;
 const B=W.body,sb=$('.sbody',B);shrStart();
 const nodb=()=>{if(S.db&&!SHR.err)return false;sb.innerHTML=`<div class="empty" style="padding:30px;text-align:center"><b>${esc(SHR.err||'The shared space works when Claude OS is open in Claude and you are signed in.')}</b><p class="mut">Everyone you share Claude OS with can see and add to the shared folder and the whiteboard. Your own files, notes and chats stay private.</p></div>`;return true};
 const people=()=>{const ps=SHR.peers.filter(p=>p.kind==='viewer');const seen=new Set();const ns=ps.filter(p=>{const k=p.by||p.peer;if(seen.has(k))return false;seen.add(k);return true}).map(p=>p.isMe?'You':whoName(p.by));$('.sppl',B).textContent=SHR.room?(ns.length>1?'Here now: '+ns.join(', '):'Only you are here right now.'):''};
 const board=()=>{if(nodb())return;
  sb.innerHTML=`<div class="wb"><div class="tb wbt"><div class="inks">${INK.map(c=>`<button data-c="${c}" style="background:${c}" aria-label="Colour ${c}" class="${c===ink?'on':''}"></button>`).join('')}</div><div class="seg wbw">${[[2,'Fine'],[4,'Pen'],[10,'Marker']].map(([v,l])=>`<button data-w="${v}" class="${v===wd?'on':''}">${l}</button>`).join('')}</div><span style="flex:1"></span><button class="btn wbu">Undo mine</button><button class="btn wbc">Clear board</button></div><div class="wbc2"><canvas width="1600" height="1000" aria-label="Shared whiteboard"></canvas><div class="curs"></div></div><p class="mut" style="font-size:12px;margin:6px 12px">Everyone with access to Claude OS sees this board live. Strokes are saved for people who come later.</p></div>`;
  const cv=$('canvas',sb),cx=cv.getContext('2d'),curs=$('.curs',sb);
  const line=s=>{if(s.pts.length<2)return;cx.strokeStyle=s.c;cx.lineWidth=s.w*2;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();cx.moveTo(s.pts[0],s.pts[1]);for(let i=2;i<s.pts.length;i+=2)cx.lineTo(s.pts[i],s.pts[i+1]);if(s.pts.length===2)cx.lineTo(s.pts[0]+.1,s.pts[1]);cx.stroke()};
  const paint=()=>{cx.fillStyle=getComputedStyle(cv).getPropertyValue('--bg')||'#fff';cx.clearRect(0,0,1600,1000);[...SHR.strokes.values()].filter(okStroke).sort((a,b)=>(a.at||0)-(b.at||0)).forEach(line);
   SHR.peers.forEach(p=>{if(p.sameTab)return;const k=p.presence?.ink;if(k&&okStroke({...k,pts:k.pts}))line(k)});if(cur)line(cur);
   curs.innerHTML=SHR.peers.filter(p=>!p.isMe&&Number.isFinite(p.presence?.x)&&Number.isFinite(p.presence?.y)).map(p=>`<span style="left:${p.presence.x/16}%;top:${p.presence.y/10}%;--c:${INK.includes(p.presence.c)?p.presence.c:'#2f7ae5'}">${esc(whoName(p.by))}</span>`).join('')};
  const pt=e=>{const r=cv.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(1600,(e.clientX-r.left)/r.width*1600))),Math.round(Math.max(0,Math.min(1000,(e.clientY-r.top)/r.height*1000)))]};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);cur={c:ink,w:wd,pts:pt(e)};paint()};
  cv.onpointermove=e=>{const [x,y]=pt(e);if(cur){const n=cur.pts.length;if(Math.hypot(x-cur.pts[n-2],y-cur.pts[n-1])>=3&&n<1200)cur.pts.push(x,y);paint()}
   if(SHR.room&&Date.now()-last>40){last=Date.now();SHR.room.presence({x,y,c:ink,ink:cur?{c:cur.c,w:cur.w,pts:cur.pts.slice(-300)}:null}).catch(()=>{})}};
  cv.onpointerup=cv.onpointercancel=()=>{if(!cur)return;const s={...cur,by:SHR.me||null,at:Date.now()};cur=null;const id=newId('s');SHR.strokes.set(id,{...s,id});paint();
   S.db.collection('board').doc(id).set(s).catch(()=>{SHR.strokes.delete(id);paint();toast('That stroke could not be saved. You may only have view access.',APPS.shared)});SHR.room?.presence({ink:null}).catch(()=>{});
   const all=[...SHR.strokes.values()].sort((a,b)=>(a.at||0)-(b.at||0));if(all.length>800)all.slice(0,all.length-800).forEach(x=>S.db.collection('board').doc(x.id).delete().catch(()=>{}))};
  cv.onpointerleave=()=>{SHR.room?.presence({x:null,y:null}).catch(()=>{})};
  $('.wbt',sb).onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){ink=b.dataset.c;$$('.inks button',sb).forEach(x=>x.classList.toggle('on',x===b))}if(b.dataset.w){wd=+b.dataset.w;$$('.wbw button',sb).forEach(x=>x.classList.toggle('on',x===b))}
   if(b.classList.contains('wbu')){const mine=[...SHR.strokes.values()].filter(s=>s.by&&s.by===SHR.me).sort((a,b)=>(b.at||0)-(a.at||0))[0];if(mine)S.db.collection('board').doc(mine.id).delete().catch(()=>{})}
   if(b.classList.contains('wbc')){if(!armed){armed=true;b.textContent='Clear for everyone?';return}armed=false;b.textContent='Clear board';[...SHR.strokes.keys()].forEach(id=>S.db.collection('board').doc(id).delete().catch(()=>{}))}};
  sb._paint=paint;paint()};
 const files=()=>{if(nodb())return;const fs=[...SHR.files.values()].filter(f=>f&&typeof f.name==='string').sort((a,b)=>(b.at||0)-(a.at||0));const o=openId&&SHR.files.get(openId);
  sb.innerHTML=`<div class="sf"><div class="card"><div class="row"><b>Add to the shared folder</b><div style="display:flex;gap:6px;flex-wrap:wrap"><select class="inp sfp" aria-label="Pick one of your files"><option value="">Share one of my files…</option>${visibleFiles().filter(f=>!f.system).map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')}</select><button class="btn sfn">New shared note</button></div></div><div class="mut" style="font-size:13px">Anyone you share Claude OS with can read, change and delete what is here. Your own Files stay private.</div></div>
   ${o?`<div class="card"><div class="row"><input class="inp sfo" value="${esc(o.name)}" aria-label="File name" style="flex:1"><small class="mut">${esc(whoName(o.by))} · ${esc(new Date(o.at||0).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</small></div><textarea class="inp sft" rows="12" aria-label="Contents">${esc(o.content||'')}</textarea><div class="row"><span class="mut sfs" style="font-size:13px"></span><div style="display:flex;gap:6px"><button class="btn sfx">Close</button><button class="btn sfc">Save a copy to my files</button><button class="btn pri sfv">Save for everyone</button></div></div></div>`:''}
   <div class="sfl">${fs.map(f=>`<div class="row sfi"><button class="lk" data-o="${esc(f.id)}">${tile({bg:'#0f8a8a',icon:'files'})}<span><b>${esc(f.name)}</b><small class="mut">${esc(whoName(f.by))} · ${esc(new Date(f.at||0).toLocaleDateString([], {month:'short',day:'numeric'}))} · ${Math.ceil(String(f.content||'').length/1024)} KB</small></span></button><button class="btn" data-rm="${esc(f.id)}">${armed===f.id?'Delete for everyone?':'Delete'}</button></div>`).join('')||'<div class="mut" style="padding:8px">Nothing shared yet.</div>'}</div></div>`;
  const add=(name,content)=>{content=String(content||'');if(content.length>200000){toast('Shared files can be up to 200 KB.',APPS.shared);return}const id=newId('x');S.db.collection('shared').doc(id).set({kind:'file',name:String(name).slice(0,120),content,by:SHR.me||null,at:Date.now()}).then(()=>{openId=id;files()}).catch(()=>toast('Could not add it. You may only have view access.',APPS.shared))};
  $('.sfp',sb).onchange=e=>{const f=S.items.get(e.target.value);e.target.value='';if(f)add(f.name,f.content)};
  $('.sfn',sb).onclick=()=>add('Shared note '+today()+'.md','');
  sb.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.o){openId=b.dataset.o;files();return}
   if(b.dataset.rm){if(armed!==b.dataset.rm){armed=b.dataset.rm;files();return}armed=false;S.db.collection('shared').doc(b.dataset.rm).delete().catch(()=>toast('Could not delete it.',APPS.shared));if(openId===b.dataset.rm)openId=null;return}
   const o=SHR.files.get(openId);if(!o)return;const say=t=>{const x=$('.sfs',sb);if(x)x.textContent=t};
   if(b.classList.contains('sfx')){openId=null;files()}
   if(b.classList.contains('sfc')){writeFile($('.sfo',sb).value.trim()||o.name,$('.sft',sb).value);say('Saved to your Files.')}
   if(b.classList.contains('sfv')){const content=$('.sft',sb).value;if(content.length>200000){say('Shared files can be up to 200 KB.');return}S.db.collection('shared').doc(openId).set({kind:'file',name:($('.sfo',sb).value.trim()||o.name).slice(0,120),content,by:SHR.me||o.by||null,at:Date.now()}).then(()=>say('Saved for everyone.')).catch(()=>say('Could not save. You may only have view access.'))}}};
 const draw=()=>{people();if(tab==='board'){if(sb._paint&&$('canvas',sb))sb._paint();else board()}else{const ae=document.activeElement;if(sb.contains(ae)&&ae.matches('textarea,input,select'))return;files()}};
 $('.stab',B).onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;$$('.stab button',B).forEach(x=>x.classList.toggle('on',x===b));sb._paint=null;sb.onclick=null;tab==='board'?board():files()};
 $$('.stab button',B).forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
 W.ctx=()=>`Shared space. ${SHR.files.size} shared files: ${[...SHR.files.values()].map(f=>f.name).slice(0,30).join(', ')}. Whiteboard has ${SHR.strokes.size} strokes.`;
 const pc=W.onClose;W.onClose=()=>{shrStop();pc?.()};
 on(W,draw,['file']);tab==='board'?board():files();people();
}};

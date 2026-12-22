// Claude OS · apps/notes.js · App: notes.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const noteTitle=n=>(String(n.body||'').split('\n').find(l=>l.trim())||'New note').replace(/^#+\s*/,'').trim().slice(0,80)||'New note';
function mdRender(src){
 const inl=t=>t.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>').replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\[ \]/g,'☐').replace(/\[x\]/gi,'☑');
 let h='',list=null,code=false;const close=()=>{if(list){h+=`</${list}>`;list=null}};
 for(const raw of esc(src).split('\n')){
  if(/^```/.test(raw)){close();h+=code?'</code></pre>':'<pre><code>';code=!code;continue}
  if(code){h+=raw+'\n';continue}
  let m;
  if(m=raw.match(/^(#{1,3})\s+(.*)/)){close();h+=`<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`}
  else if(m=raw.match(/^\s*[-*]\s+(.*)/)){if(list!=='ul'){close();h+='<ul>';list='ul'}h+=`<li>${inl(m[1])}</li>`}
  else if(m=raw.match(/^\s*\d+[.)]\s+(.*)/)){if(list!=='ol'){close();h+='<ol>';list='ol'}h+=`<li>${inl(m[1])}</li>`}
  else if(m=raw.match(/^&gt;\s?(.*)/)){close();h+=`<blockquote>${inl(m[1])}</blockquote>`}
  else if(!raw.trim())close();
  else{close();h+=`<p>${inl(raw)}</p>`}
 }
 close();if(code)h+='</code></pre>';return h||'<p class="mut">Nothing here yet.</p>';
}
APPS.notes={id:'notes',name:'Notes',icon:'notes',bg:'#e0a020',w:780,h:540,render(W,args){
 let cur=args.noteId||null,mode='edit',armed=false,t;
 W.body.innerHTML=`<div class="notes"><nav><input class="inp nq" placeholder="Search notes" aria-label="Search notes"><button class="btn pri nn">New note</button><div class="nl"></div></nav><div class="nmain"><div class="tb"><div class="seg"><button data-m="edit" class="on">Write</button><button data-m="view">Preview</button></div><select class="btn ai" aria-label="Ask Claude"><option value="">✦ Claude</option><option>Tidy up formatting</option><option>Summarize</option><option>Continue writing</option><option>Turn into tasks</option></select><span class="ed-st" style="flex:1"></span><button class="btn histb">History</button><button class="ib dl">Delete</button></div><textarea class="ed" placeholder="# Title&#10;&#10;Write in Markdown: # headings, - lists, **bold**, [ ] checkboxes" aria-label="Note"></textarea><div class="md" hidden></div></div></div>`;
 const nl=$('.nl',W.body),ta=$('.ed',W.body),md=$('.md',W.body),st=$('.ed-st',W.body),nq=$('.nq',W.body),ai=$('.ai',W.body);
 const list=()=>all('note').sort((a,b)=>(b.updated||0)-(a.updated||0));
 const save=()=>{const n=S.items.get(cur);if(n&&n.body!==ta.value)put({...n,body:ta.value});st.textContent='Saved'};
 const show=()=>{const n=cur&&S.items.get(cur);const has=!!n;ta.hidden=!has||mode!=='edit';md.hidden=!has||mode!=='view';$('.dl',W.body).hidden=ai.hidden=!has;
  if(!has){st.textContent=list().length?'Pick a note':'No notes yet. Make one, or ask Claude to.';st.dataset.empty=1;return}
  if(st.dataset.empty){st.textContent='';delete st.dataset.empty}
  if(document.activeElement!==ta&&ta.value!==n.body)ta.value=n.body||'';if(mode==='view')md.innerHTML=mdRender(ta.value);W.title('Notes · '+noteTitle({body:ta.value}))};
 const draw=()=>{const q=nq.value.trim().toLowerCase();const ns=list().filter(n=>!q||String(n.body||'').toLowerCase().includes(q));
  if(!cur||!S.items.has(cur))cur=ns[0]?.id||null;
  nl.innerHTML=ns.map(n=>`<button data-id="${esc(n.id)}" class="${n.id===cur?'on':''}">${esc(noteTitle(n))}<small>${esc(new Date(n.updated||0).toLocaleDateString([], {month:'short',day:'numeric'}))} · ${esc(String(n.body||'').split('\n').filter(l=>l.trim()).slice(1).join(' ').slice(0,60)||'No more text')}</small></button>`).join('')||'<div class="mut" style="padding:8px;font-size:13px">No notes.</div>';
  show()};
 const pick=id=>{if(t){clearTimeout(t);t=null;save()}cur=id;armed=false;$('.dl',W.body).textContent='Delete';ta.value=S.items.get(id)?.body||'';draw()};
 nl.onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.id)};
 $('.nn',W.body).onclick=()=>{const n=put({id:newId('n'),type:'note',body:'# New note\n\n'});mode='edit';$$('.seg button',W.body).forEach(x=>x.classList.toggle('on',x.dataset.m==='edit'));pick(n.id);ta.focus();ta.setSelectionRange(2,10)};
 ta.oninput=()=>{st.textContent='Editing…';clearTimeout(t);t=setTimeout(()=>{t=null;save()},500)};
 $('.seg',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;$$('.seg button',W.body).forEach(x=>x.classList.toggle('on',x===b));show()};
 $('.dl',W.body).onclick=e=>{if(!armed){armed=true;e.currentTarget.textContent='Delete note?';return}armed=false;e.currentTarget.textContent='Delete';const id=cur;cur=null;remove(id)};
 nq.oninput=draw;
 ai.onchange=async()=>{const act=ai.value;ai.value='';if(!act||!cur)return;const src=ta.value;if(!src.trim()&&act!=='Continue writing')return;ai.disabled=true;st.textContent='Claude is working…';
  try{if(act==='Turn into tasks'){const v=await askJSON(`Extract the concrete to-do items from this note. Answer with a JSON array of short task titles, at most 15.\n\nNote:\n${src}`);const arr=(Array.isArray(v)?v:[]).filter(x=>typeof x==='string').slice(0,15);arr.forEach((x,i)=>put({id:newId('t'),type:'task',title:x.slice(0,200),done:false,due:'',created:Date.now()+i}));st.textContent=`Added ${arr.length} tasks`}
   else{const s=await getSample();const r=await s(`Task: ${act}.${act==='Tidy up formatting'?' Keep every fact, improve the Markdown structure (headings, lists).':''}${act==='Summarize'?' Write a short summary of a few Markdown bullet points.':''}\nReturn only the resulting Markdown, with no preamble or code fences.\n\nNote:\n${src}`,{modelTier:settings.tier});const out=r.text.trim();
    ta.value=act==='Summarize'?src.replace(/\s*$/,'')+'\n\n## Summary\n'+out:act==='Continue writing'?src+(src&&!/\s$/.test(src)?' ':'')+out:out;save();show()}}
  catch(e){st.textContent=errText(e)}ai.disabled=false};
 W.ctx=()=>`Note "${noteTitle({body:ta.value})}":\n${ta.value}`;W.histId=()=>cur;
 W.onArgs=a=>{if(a?.noteId)pick(a.noteId)};
 W.onClose=()=>{if(t){clearTimeout(t);save()}};
 on(W,draw,['note']);draw();if(cur)ta.value=S.items.get(cur)?.body||'',show();
}};

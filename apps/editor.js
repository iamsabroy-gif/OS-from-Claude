// Claude OS · apps/editor.js · App: editor.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
APPS.editor={id:'editor',name:'Text Editor',icon:'edit',bg:'#1f9d6e',w:620,h:480,multi:true,render(W,args){
 let f=args.fileId&&S.items.get(args.fileId);
 if(!f){f=put({id:newId(),type:'file',name:uniqueName('Untitled.txt'),content:'',folder:''})}
 let id=f.id;
 W.body.innerHTML=`<div class="tb"><input class="ed-name" aria-label="File name"><select class="btn ai" aria-label="Ask Claude"><option value="">✦ Claude</option><option>Summarize</option><option>Fix spelling and grammar</option><option>Continue writing</option><option>Make it shorter</option><option>Make it more formal</option><option>Turn into a checklist</option><option>Turn into tasks</option></select><button class="btn erun" hidden>Run ▶</button><button class="btn histb">History</button><span class="ed-st"></span></div><textarea class="ed" spellcheck="true" aria-label="Text"></textarea><pre class="ed-out" aria-live="polite" hidden></pre><div class="tb mut wc" style="border:0;border-top:1px solid var(--line);font-size:12px;padding:4px 14px"></div>`;
 const name=$('.ed-name',W.body),ta=$('.ed',W.body),st=$('.ed-st',W.body),ai=$('.ai',W.body),wc=$('.wc',W.body);
 const count=()=>{const w=(ta.value.match(/\S+/g)||[]).length;wc.textContent=`${w} words · ${ta.value.length} characters`};
 const erun=$('.erun',W.body),eout=$('.ed-out',W.body);const lng=()=>/\.py$/i.test(name.value)?'py':/\.(js|mjs)$/i.test(name.value)?'js':'';
 erun.onclick=async()=>{const l=lng();if(!l)return;eout.hidden=false;eout.textContent=l==='py'&&!PY.w?'Starting Python…':'Running…';const r=l==='py'?await runPy(ta.value):await runJS(ta.value,5000);eout.textContent=r.out||'';if(r.err)eout.append(el('span','er',(r.out?'\n':'')+r.err));if(!r.out&&!r.err)eout.textContent='(no output)'};
 const load=()=>{const c=S.items.get(id);if(!c)return;if(document.activeElement!==name)name.value=c.name;erun.hidden=!lng();if(document.activeElement!==ta&&ta.value!==c.content)ta.value=c.content;W.title(c.name);count()};
 load();
 const save=()=>{const nf=writeFile(name.value||S.items.get(id)?.name,ta.value,id);if(nf.id!==id){WM.wins.delete(W.key);id=nf.id;W.key='editor:'+id;WM.wins.set(W.key,W)}st.textContent='Saved';W.title(nf.name)};
 let t;const later=()=>{st.textContent='Editing…';count();clearTimeout(t);t=setTimeout(save,500)};
 ta.oninput=later;name.oninput=()=>{later();erun.hidden=!lng()};
 ta.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&lng()){e.preventDefault();erun.click()}});
 on(W,()=>{const c=S.items.get(id);if(!c||c.trashed){closeWin(W);return}load()},['file'],true);
 W.ctx=()=>`File "${name.value}":\n${ta.value}`;W.histId=()=>id;
 const pc=W.onClose;W.onClose=()=>{if(st.textContent==='Editing…'){clearTimeout(t);save()}pc?.()};
 ai.onchange=async()=>{
  const act=ai.value;ai.value='';if(!act)return;
  const sel=ta.selectionStart!==ta.selectionEnd,src=sel?ta.value.slice(ta.selectionStart,ta.selectionEnd):ta.value;
  if(!src.trim()&&act!=='Continue writing'){st.textContent='Nothing to work on yet';return}
  ai.disabled=true;st.textContent='Claude is working…';
  try{
   if(act==='Turn into tasks'){
    const v=await askJSON(`Extract the concrete to-do items from this text. Answer with a JSON array of short task titles, at most 15.\n\nText:\n${src}`);
    const arr=(Array.isArray(v)?v:[]).filter(x=>typeof x==='string').slice(0,15);
    arr.forEach((x,i)=>put({id:newId('t'),type:'task',title:x.slice(0,200),done:false,due:'',created:Date.now()+i}));
    st.textContent=`Added ${arr.length} tasks`;openApp('tasks');
   }else{
    const s=await getSample();
    const r=await s(`Task: ${act}.\nReturn only the resulting text, with no preamble or quotes.${act==='Summarize'?' Write a short summary of a few lines.':''}${act==='Turn into a checklist'?' Use lines starting with "[ ] ".':''}\n\nText:\n${src}`,{modelTier:settings.tier});
    const out=r.text.trim();
    if(act==='Summarize')ta.value=ta.value+(ta.value.endsWith('\n')?'':'\n')+'\nSummary:\n'+out;
    else if(act==='Continue writing')ta.value=ta.value+(ta.value&&!/\s$/.test(ta.value)?' ':'')+out;
    else if(sel){const a=ta.selectionStart,b=ta.selectionEnd;ta.value=ta.value.slice(0,a)+out+ta.value.slice(b)}
    else ta.value=out;
    save();count();
   }
  }catch(e){st.textContent=errText(e)}
  ai.disabled=false;
 };
 setTimeout(()=>ta.focus(),50);
}};

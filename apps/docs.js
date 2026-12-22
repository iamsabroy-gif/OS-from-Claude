// Claude OS · apps/docs.js · App: docs.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Docs ----------
function htmlToMd(root){
 const inl=n=>{let s='';n.childNodes.forEach(c=>{if(c.nodeType===3){s+=c.nodeValue.replace(/[\s\u00a0]+/g,' ');return}if(c.nodeType!==1)return;const t=c.tagName,x=inl(c);
  if(t==='B'||t==='STRONG')s+=x.trim()?'**'+x.trim()+'** ':x;else if(t==='I'||t==='EM')s+=x.trim()?'*'+x.trim()+'* ':x;else if(t==='CODE')s+='`'+c.textContent+'`';
  else if(t==='A'&&/^https:\/\//.test(c.getAttribute('href')||''))s+='['+x+']('+c.getAttribute('href').replace(/[()\s]/g,encodeURIComponent)+')';else if(t==='BR')s+='\n';else if(/^(UL|OL|P|DIV|H[1-6]|BLOCKQUOTE|PRE)$/.test(t))s+='\n'+x+'\n';else s+=x});return s.replace(/ +\n/g,'\n')};
 const lines=[];const para=(s,pre='')=>String(s).split('\n').forEach(l=>{l=l.trim();if(l)lines.push(pre+l)});
 const walk=n=>n.childNodes.forEach(c=>{
  if(c.nodeType===3){if(c.nodeValue.trim())para(c.nodeValue);return}if(c.nodeType!==1)return;const t=c.tagName;
  if(/^H[1-6]$/.test(t)){const x=inl(c).replace(/\n/g,' ').trim();if(x)lines.push('#'.repeat(Math.min(3,+t[1]))+' '+x)}
  else if(t==='UL'||t==='OL'){let i=1;c.childNodes.forEach(li=>{if(li.nodeType!==1)return;if(li.tagName==='UL'||li.tagName==='OL'){walk({childNodes:[li]});return}const x=inl(li).replace(/\n+/g,' ').trim();if(x)lines.push((t==='OL'?(i++)+'. ':'- ')+x)})}
  else if(t==='BLOCKQUOTE')para(inl(c),'> ');
  else if(t==='PRE'){lines.push('```');c.textContent.replace(/\n$/,'').split('\n').forEach(l=>lines.push(l));lines.push('```')}
  else if((t==='DIV'||t==='P'||t==='SECTION')&&[...c.children].some(x=>/^(UL|OL|H[1-6]|BLOCKQUOTE|PRE|DIV|P)$/.test(x.tagName)))walk(c);
  else if(t==='DIV'||t==='P'){const x=inl(c);if(x.trim())para(x);else lines.push('')}
  else if(t==='BR')lines.push('');
  else para(inl({childNodes:[c]}));
 });
 walk(root);return lines.join('\n').replace(/\n{3,}/g,'\n\n').trim();
}
const docs=()=>all('doc').sort((a,b)=>(b.updated||0)-(a.updated||0));
const docTitle=d=>String(d?.title||'').trim()||'Untitled document';
const docText=md=>String(md||'').replace(/[#*>`_\[\]]/g,'').replace(/\(https:[^)]*\)/g,'');
function newDoc(title,md){return put({id:newId('k'),type:'doc',title:String(title||'Untitled document').slice(0,120),md:String(md||'')})}
APPS.docs={id:'docs',name:'Docs',icon:'docs',bg:'#2f7ae5',w:900,h:640,render(W,args){
 let cur=args.docId||null,t=null,armed=false,busy=false,range=null;
 W.body.innerHTML=`<div class="notes docs"><nav><input class="inp dq" placeholder="Search documents" aria-label="Search documents"><button class="btn pri dn">New document</button><div class="nl"></div></nav><div class="nmain"><div class="tb dtb" role="toolbar" aria-label="Formatting">
  <select class="btn dfb" aria-label="Text style"><option value="p">Text</option><option value="h1">Title</option><option value="h2">Heading</option><option value="h3">Subheading</option><option value="blockquote">Quote</option></select>
  <button class="btn" data-cmd="bold" aria-label="Bold" title="Bold (Ctrl+B)"><b>B</b></button><button class="btn" data-cmd="italic" aria-label="Italic" title="Italic (Ctrl+I)"><i>I</i></button><button class="btn" data-cmd="insertUnorderedList" aria-label="Bulleted list">• List</button><button class="btn" data-cmd="insertOrderedList" aria-label="Numbered list">1. List</button>
  <select class="btn dai" aria-label="Ask Claude"><option value="">✦ Claude</option><option value="draft">Write a draft…</option><option>Improve the writing</option><option>Fix spelling and grammar</option><option>Make it shorter</option><option>Make it longer</option><option>Summarize</option><option>Continue writing</option><option value="tr">Translate</option></select>
  <span class="ed-st" style="flex:1"></span><button class="btn histb">History</button><select class="btn dex" aria-label="Download"><option value="">Download</option><option value="doc">Word (.doc)</option><option value="md">Markdown (.md)</option><option value="html">Web page (.html)</option></select><button class="btn dl">Delete</button></div>
  <form class="dpr row" hidden style="padding:8px 12px;gap:6px"><input class="inp" style="flex:1" placeholder="What should Claude write? e.g. a cover letter for a design job" aria-label="What should Claude write"><button class="btn pri">Write</button><button type="button" class="btn dpx">Cancel</button></form>
  <div class="empty-st dempty" hidden>${tile({bg:'#2f7ae5',icon:'docs'})}<b>No document open</b><span>Make a new one, or ask Claude to write one for you.</span><button class="btn pri dn2">New document</button></div><input class="dtt" aria-label="Document title" placeholder="Untitled document" maxlength="120"><div class="dce" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Document"></div></div></div>`;
 const B=W.body,nl=$('.nl',B),ed=$('.dce',B),tt=$('.dtt',B),st=$('.ed-st',B),pr=$('.dpr',B);
 const words=()=>{const n=(ed.innerText||'').trim().split(/\s+/).filter(Boolean).length;return n+' word'+(n===1?'':'s')};
 const save=()=>{const d=S.items.get(cur);if(!d)return;const md=htmlToMd(ed),ti=tt.value.trim().slice(0,120);if(d.md!==md||d.title!==ti)put({...d,md,title:ti});st.textContent='Saved · '+words()};
 const later=()=>{st.textContent='Editing…';clearTimeout(t);t=setTimeout(()=>{t=null;save()},600)};
 const load=()=>{const d=S.items.get(cur);if(!d)return;tt.value=d.title||'';ed.innerHTML=mdRender(d.md||'').replace('<p class="mut">Nothing here yet.</p>','<p><br></p>');st.textContent=words();W.title(tr('Docs')+' · '+docTitle(d))};
 const show=()=>{const has=!!(cur&&S.items.get(cur));$('.dtb',B).hidden=!has;tt.hidden=ed.hidden=!has;$('.dempty',B).hidden=has;if(!has){pr.hidden=true}};
 const draw=()=>{const q=$('.dq',B).value.trim().toLowerCase();const ds=docs().filter(d=>!q||(docTitle(d)+' '+d.md).toLowerCase().includes(q));
  if(cur&&!S.items.has(cur))cur=null;if(!cur&&ds[0]){cur=ds[0].id;load()}
  nl.innerHTML=ds.map(d=>`<button data-id="${esc(d.id)}" class="${d.id===cur?'on':''}">${esc(docTitle(d))}<small>${esc(new Date(d.updated||0).toLocaleDateString([], {month:'short',day:'numeric'}))} · ${esc(docText(d.md).replace(/\s+/g,' ').slice(0,60)||'Empty')}</small></button>`).join('')||'<div class="mut" style="padding:8px;font-size:13px">No documents yet. Make one, or ask Claude to write one.</div>';
  const d=S.items.get(cur);if(d&&document.activeElement!==ed&&document.activeElement!==tt&&!t&&!busy&&htmlToMd(ed)!==d.md)load();show()};
 const pick=id=>{if(t){clearTimeout(t);t=null;save()}cur=id;armed=false;$('.dl',B).textContent='Delete';load();draw()};
 nl.onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.id)};
 $('.dq',B).oninput=draw;
 $('.dn2',B).onclick=()=>$('.dn',B).click();
 $('.dn',B).onclick=()=>{const d=newDoc('','');pick(d.id);tt.focus()};
 ed.oninput=later;tt.oninput=()=>{later();W.title(tr('Docs')+' · '+(tt.value.trim()||'Untitled document'))};
 ed.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();document.execCommand(e.shiftKey?'outdent':'indent')}};
 tt.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ed.focus()}};
 $('.dtb',B).addEventListener('mousedown',e=>{if(e.target.closest('button[data-cmd]'))e.preventDefault()});
 $('.dtb',B).onclick=e=>{const b=e.target.closest('button[data-cmd]');if(b){ed.focus();document.execCommand(b.dataset.cmd);later()}
  if(e.target.closest('.dl')){if(!armed){armed=true;e.target.closest('.dl').textContent='Delete document?';return}armed=false;e.target.closest('.dl').textContent='Delete';const id=cur;cur=null;remove(id);ed.innerHTML='';tt.value=''}};
 $('.dfb',B).onchange=e=>{const v=e.target.value;e.target.value='p';ed.focus();document.execCommand('formatBlock',false,v==='p'?'P':v.toUpperCase());later()};
 const selIn=()=>{const s=getSelection();if(!s.rangeCount)return null;const r=s.getRangeAt(0);return !r.collapsed&&ed.contains(r.commonAncestorContainer)?r.cloneRange():null};
 ed.addEventListener('keyup',()=>{range=selIn()});ed.addEventListener('mouseup',()=>{range=selIn()});
 const insertMd=(md,how)=>{const html=mdRender(md);
  // Insert through the editing commands so Claude's change is one Ctrl+Z step; fall back to direct DOM edits if the browser refuses.
  const sel=getSelection(),r=document.createRange();
  if(how==='replaceSel'&&range)r.setStart(range.startContainer,range.startOffset),r.setEnd(range.endContainer,range.endOffset);
  else if(how==='all')r.selectNodeContents(ed);else{r.selectNodeContents(ed);r.collapse(false)}
  ed.focus();sel.removeAllRanges();sel.addRange(r);
  if(!document.execCommand('insertHTML',false,html)){if(how==='replaceSel'&&range){const tpl=document.createElement('template');tpl.innerHTML=html;range.deleteContents();range.insertNode(tpl.content)}else if(how==='all')ed.innerHTML=html;else ed.insertAdjacentHTML('beforeend',html)}
  range=null;save()};
 const run=async(act,extra)=>{if(busy||!cur)return;const sel=range?.toString().trim()?range:null;const src=sel?sel.toString():htmlToMd(ed);if(!src.trim()&&act!=='draft'){st.textContent='Write something first, or pick Write a draft.';return}
  busy=true;st.textContent='Claude is writing…';$('.dai',B).disabled=true;
  try{const s=await getSample();const lang=LANG_NAME[settings.lang]||'English';
   const ask=act==='draft'?`Write this document: ${extra}. Use Markdown: # for the title, ## for sections, - for lists, **bold** for emphasis. No tables or code fences around the whole thing.`
    :act==='tr'?`Translate this into ${settings.lang==='en'?extra||'Hindi':lang}. Keep the Markdown structure.`
    :`Task: ${act}.${act==='Summarize'?' Write a short summary as a few Markdown bullet points.':act==='Continue writing'?' Continue naturally from where it ends; return only the new text.':' Keep the meaning and the Markdown structure.'}`;
   const r=await s(`${ask}\nReturn only the resulting Markdown, with no preamble.${act==='draft'?'':`\n\nText:\n${src.slice(0,30000)}`}`,{modelTier:settings.tier});const out=String(r.text||'').trim().replace(/^```(?:markdown)?\n?|```$/g,'');
   if(act==='draft'){insertMd(out,htmlToMd(ed).trim()?'end':'all');const h=out.match(/^#\s+(.+)/m);if(h&&!tt.value.trim()){tt.value=h[1].slice(0,120);save()}}
   else if(act==='Summarize')insertMd('## Summary\n'+out,'end');else if(act==='Continue writing')insertMd(out,'end');else insertMd(out,sel?'replaceSel':'all');
   st.textContent='Done · '+words()}catch(e){st.textContent=errText(e)}busy=false;$('.dai',B).disabled=false};
 $('.dai',B).onchange=e=>{const v=e.target.value;e.target.value='';if(!v)return;if(v==='draft'){pr.hidden=false;$('input',pr).focus();return}run(v)};
 pr.onsubmit=e=>{e.preventDefault();const v=$('input',pr).value.trim();if(!v)return;pr.hidden=true;$('input',pr).value='';run('draft',v)};
 $('.dpx',B).onclick=()=>{pr.hidden=true};
 $('.dex',B).onchange=e=>{const v=e.target.value;e.target.value='';const d=S.items.get(cur);if(!v||!d)return;save();const d2=S.items.get(cur),name=docTitle(d2).replace(/[\\/:*?"<>|]/g,' ').slice(0,80);
  const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(docTitle(d2))}</title></head><body>${tt.value.trim()&&!/^#\s/.test(d2.md)?'<h1>'+esc(tt.value.trim())+'</h1>':''}${mdRender(d2.md)}</body></html>`;
  const data=v==='md'?d2.md:v==='doc'?html.replace('<html>','<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">'):html;
  saveDownload(name+'.'+v,data).then(ok=>{st.textContent=ok?'Downloaded.':'Not downloaded.'}).catch(x=>{st.textContent=x.message})};
 W.ctx=()=>`Document "${tt.value||'Untitled'}":\n${htmlToMd(ed).slice(0,6000)}`;
 W.onArgs=a=>{if(a?.docId)pick(a.docId)};W.histId=()=>cur;
 W.onClose=()=>{if(t){clearTimeout(t);save()}};
 on(W,draw,['doc']);if(cur)load();draw();
}};

// Claude OS · apps/mail.js · App: mail.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Gmail ----------
var MAIL={threads:[],q:'in:inbox',unread:0,loaded:false,busy:false,err:'',at:0};
const mailFrom=m=>{const a=(m?.addressDisplayNames||[]).find(x=>x?.emailAddress===m?.sender);return String(a?.displayName||m?.sender||'')};
const mailDate=s=>{const d=new Date(s);if(isNaN(d))return '';return ymd(d)===today()?d.toLocaleTimeString([], tOpt({hour:'numeric',minute:'2-digit',second:undefined})):d.toLocaleDateString([], {month:'short',day:'numeric'})};
async function mailList(q,n=25){const d=mcData(await mc('Gmail','search_threads',{query:q||'in:inbox',pageSize:n,view:'THREAD_VIEW_SUMMARY'}));
 return (Array.isArray(d.threads)?d.threads:[]).map(t=>{const ms=Array.isArray(t.messages)?t.messages:[];const m=ms[ms.length-1]||{};return {id:String(t.id),count:t.messageCount||ms.length||1,subject:deEnt(m.subject||'(no subject)'),from:mailFrom(m),snippet:deEnt(m.snippet||''),date:m.date||'',unread:(m.labelIds||[]).includes('UNREAD'),url:okUrl(t.viewUrl)}})}
async function mailThread(id){const d=mcData(await mc('Gmail','get_thread',{threadId:id,messageFormat:'PLAIN_TEXT'}));const th=d.thread||d;
 const msgs=(Array.isArray(th.messages)?th.messages:[]).map(m=>({id:String(m.id||''),from:mailFrom(m),addr:String(m.sender||''),to:m.toRecipients||[],date:m.date||'',subject:deEnt(m.subject||''),body:String(m.plaintextBody||deEnt(m.snippet||'')),files:(m.attachments||[]).map(a=>String(a?.filename||'')).filter(Boolean),url:okUrl(m.viewUrl)}));
 return {id,subject:msgs.find(m=>m.subject)?.subject||'(no subject)',msgs,url:okUrl(th.viewUrl)}}
async function refreshMail(q){if(q!=null)MAIL.q=q;MAIL.busy=true;MAIL.err='';changed();
 try{MAIL.threads=await mailList(MAIL.q);MAIL.loaded=true;MAIL.at=Date.now();if(MAIL.q==='in:inbox')MAIL.unread=MAIL.threads.filter(t=>t.unread).length;deskBadge()}
 catch(e){MAIL.err=e.message||'Mail did not load.'}MAIL.busy=false;changed()}
async function claudeText(prompt){const s=await getSample();const r=await s(prompt,{modelTier:settings.tier});return String(r?.text||'').trim()}
function mailOut(c){const to=String(c.to||'').split(/[,;\s]+/).map(x=>x.trim()).filter(Boolean);if(!to.length)throw {message:'Add who it goes to.'};const bad=to.find(x=>!EMAIL_RE.test(x));if(bad)throw {message:bad+' does not look like an email address.'};
 const o={to,subject:String(c.subject||'').slice(0,300),body:String(c.body||'')};if(c.replyTo)o.replyToMessageId=c.replyTo;if(c.att)o.attachments=[c.att];return o}

APPS.mail={id:'mail',name:'Mail',icon:'mail',bg:'#d44638',w:920,h:620,render(W,args){
 let cur=null,thread=null,cmp=null,armed=false,note='',ai='',aiBusy=false,tBusy=false;
 W.body.innerHTML=`<div class="mail"><aside><form class="tb ms"><input class="inp mq" type="search" placeholder="Search mail" aria-label="Search mail" style="flex:1"><button class="btn">Search</button></form><div class="seg mf"><button type="button" data-q="in:inbox">Inbox</button><button type="button" data-q="in:inbox is:unread">Unread</button><button type="button" data-q="is:starred">Starred</button><button type="button" data-q="in:sent">Sent</button></div><div class="ml" role="list" aria-label="Messages"></div><div class="mrow"><button class="btn pri mnew">New email</button><button class="btn msum">✦ Summarize</button><button class="btn mref" aria-label="Refresh">↻</button></div></aside><section class="mv" aria-live="polite"></section></div>`;
 const root=$('.mail',W.body),list=$('.ml',W.body),view=$('.mv',W.body),mq=$('.mq',W.body);
 const drawList=()=>{$$('.mf button',W.body).forEach(b=>b.classList.toggle('on',b.dataset.q===MAIL.q));
  if(MAIL.err&&!MAIL.threads.length){list.innerHTML=`<div class="empty">${esc(MAIL.err)}</div>`;return}
  if(!MAIL.loaded){list.innerHTML=`<div class="empty">${MAIL.busy?'Loading your mail…':'Your Gmail shows here.'}</div>`;return}
  list.innerHTML=MAIL.threads.map(t=>`<button data-id="${esc(t.id)}" class="${t.unread?'u':''} ${t.id===cur?'on':''}"><div class="f"><b>${esc(t.from)}</b><span class="mut">${esc(mailDate(t.date))}</span></div><div class="s">${esc(t.subject)}${t.count>1?` <span class="mut">(${t.count})</span>`:''}</div><div class="p">${esc(t.snippet)}</div></button>`).join('')||`<div class="empty">${MAIL.busy?'Loading…':'Nothing here.'}</div>`};
 const drawView=()=>{root.classList.toggle('reading',!!(cmp||cur||ai));
  if(view.contains(document.activeElement)&&document.activeElement.matches('input,textarea'))return;
  if(cmp){view.innerHTML=`<button class="btn back" data-a="back">‹ Back</button><h3 style="margin:0">${cmp.replyTo?'Reply':'New email'}</h3><form class="cmp"><input class="inp ct" placeholder="To (name@example.com)" aria-label="To" value="${esc(cmp.to)}"><input class="inp cs" placeholder="Subject" aria-label="Subject" value="${esc(cmp.subject)}"><textarea class="inp cb" aria-label="Message" placeholder="Write your message">${esc(cmp.body)}</textarea>${cmp.att?`<div class="mut" style="font-size:13px">📎 ${esc(cmp.att.filename)}</div>`:''}<div class="acts"><input class="inp ci" placeholder="Tell Claude what to write" aria-label="Instructions for Claude" style="flex:1;min-width:160px"><button type="button" class="btn" data-a="write">${aiBusy?'Writing…':'✦ Write with Claude'}</button></div><div class="acts"><button type="button" class="btn" data-a="draft">Save to Gmail drafts</button><button type="button" class="btn pri" data-a="send">${armed?'Send now':'Send'}</button><button type="button" class="btn" data-a="cancel">Discard</button><span class="mut cn" style="font-size:13px">${esc(note)}</span></div></form>`;return}
  if(ai){view.innerHTML=`<button class="btn back" data-a="back">‹ Back</button><h3 style="margin:0">Inbox summary</h3><div class="txt ai">${aiBusy?'<p class="mut">Claude is reading your inbox…</p>':mdRender(ai)}</div><div class="acts"><button class="btn" data-a="closeai">Close</button></div>`;return}
  if(!cur){view.innerHTML=`<div class="empty">${MAIL.loaded?'Pick an email to read it.':'Mail uses your Gmail connector. It loads when you open this app.'}</div>`;return}
  if(!thread||thread.id!==cur){view.innerHTML=`<div class="empty">${tBusy?'Opening…':esc(note||'')}</div>`;return}
  view.innerHTML=`<button class="btn back" data-a="back">‹ Back</button><div class="row"><h3 style="margin:0">${esc(thread.subject)}</h3>${thread.url?`<a class="btn" href="${esc(thread.url)}" target="_blank" rel="noopener">Open in Gmail</a>`:''}</div>${thread.msgs.map(m=>`<div class="msg"><div class="hd"><span><b>${esc(m.from)}</b> <span class="mut">${esc(m.addr)}</span></span><span class="mut">${esc(m.date?new Date(m.date).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}):'')}</span></div><div class="bd"></div>${m.files.length?`<div class="mut" style="font-size:13px;margin-top:6px">📎 ${m.files.map(esc).join(', ')}</div>`:''}</div>`).join('')}<div class="acts"><button class="btn pri" data-a="reply">Reply</button><button class="btn" data-a="aireply">${aiBusy?'Writing…':'✦ Draft a reply with Claude'}</button><button class="btn" data-a="task">Make it a task</button></div>`;
  $$('.msg .bd',view).forEach((b,i)=>{b.textContent=thread.msgs[i].body})};
 const draw=()=>{drawList();drawView()};
 const open=async id=>{cur=id;cmp=null;ai='';thread=null;tBusy=true;note='';draw();try{const t=await mailThread(id);if(cur===id)thread=t;const x=MAIL.threads.find(x=>x.id===id);if(x&&x.unread){x.unread=false}}catch(e){note=e.message}tBusy=false;draw()};
 const readCmp=()=>{if(!cmp)return;const g=c=>$(c,view)?.value;if($('.ct',view)){cmp.to=g('.ct');cmp.subject=g('.cs');cmp.body=g('.cb')}};
 const reply=async withAI=>{const last=thread.msgs[thread.msgs.length-1];if(!last)return;cmp={to:last.addr,subject:/^re:/i.test(thread.subject)?thread.subject:'Re: '+thread.subject,body:'',replyTo:last.id};armed=false;note='';
  if(withAI){aiBusy=true;draw();try{cmp.body=await claudeText(`Write a reply to the last message in this email thread, as ${settings.name||'the user'}. Plain text only, no subject line, no markdown, ready to send. Keep it short and natural. Do not invent facts or commitments; leave [brackets] where the user must fill something in.\n\nThread "${thread.subject}":\n`+thread.msgs.slice(-6).map(m=>`From ${m.from} <${m.addr}> on ${m.date}:\n${m.body.slice(0,4000)}`).join('\n\n---\n\n'))}catch(e){note=errText(e)}aiBusy=false}draw()};
 list.onclick=e=>{const b=e.target.closest('button[data-id]');if(b)open(b.dataset.id)};
 $('.mf',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;cur=null;thread=null;mq.value='';refreshMail(b.dataset.q)};
 $('.ms',W.body).onsubmit=e=>{e.preventDefault();const v=mq.value.trim();cur=null;refreshMail(v||'in:inbox')};
 $('.mref',W.body).onclick=()=>refreshMail();
 $('.mnew',W.body).onclick=()=>{cmp={to:'',subject:'',body:''};armed=false;note='';draw()};
 $('.msum',W.body).onclick=async()=>{if(!MAIL.threads.length){toast('Load your mail first.',APPS.mail);return}cmp=null;cur=null;ai=' ';aiBusy=true;draw();
  try{ai=await claudeText(`Summarize these emails for ${settings.name||'me'} in a few short Markdown bullet points, grouped by what needs action, what is FYI, and what can be ignored. Mention senders by name.\n\n`+MAIL.threads.slice(0,25).map(t=>`- ${t.unread?'[unread] ':''}${t.from}: ${t.subject} — ${t.snippet}`).join('\n'))}catch(e){ai=errText(e)}aiBusy=false;draw()};
 view.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;readCmp();
  if(a==='back'){cmp=null;cur=null;ai='';draw();return}
  if(a==='closeai'){ai='';draw();return}
  if(a==='reply'||a==='aireply'){reply(a==='aireply');return}
  if(a==='task'){put({id:newId('t'),type:'task',title:('Email: '+thread.subject).slice(0,200),due:'',done:false,created:Date.now()});toast('Added a task for this email.',APPS.tasks);return}
  if(a==='cancel'){cmp=null;armed=false;draw();return}
  if(a==='write'){if(aiBusy)return;const ins=$('.ci',view).value.trim();aiBusy=true;draw();try{cmp.body=await claudeText(`Write an email${cmp.to?' to '+cmp.to:''}${cmp.subject?' with the subject "'+cmp.subject+'"':''} for ${settings.name||'the user'}. ${ins||'Improve and finish this draft.'}\nPlain text only, no subject line, no markdown.${cmp.body?'\n\nCurrent draft:\n'+cmp.body:''}`);if(!cmp.subject&&ins)cmp.subject=ins.slice(0,80)}catch(e){note=errText(e)}aiBusy=false;draw();return}
  if(a==='draft'||a==='send'){let o;try{o=mailOut(cmp)}catch(err){note=err.message;draw();return}
   if(a==='send'&&!armed){armed=true;note='Press Send now to send it to '+o.to.join(', ')+'.';draw();return}
   note=a==='send'?'Sending…':'Saving…';draw();
   try{const r=mcData(await mc('Gmail',a==='send'?'send_message':'create_draft',o));cmp=null;armed=false;note='';toast(a==='send'?'Sent to '+o.to.join(', ')+'.':'Saved to your Gmail drafts.',APPS.mail);if(a==='send')setTimeout(()=>refreshMail(),1500)}
   catch(err){armed=false;note=err.message}draw()}};
 view.oninput=e=>{if(e.target.matches('.ct,.cs,.cb')&&armed){armed=false;const s=$('[data-a=send]',view);if(s)s.textContent='Send';const n=$('.cn',view);if(n)n.textContent=''}};
 W.onArgs=a=>{if(a?.compose){cmp={to:'',subject:'',body:'',...a.compose};armed=false;note='';draw()}};
 W.ctx=()=>thread&&cur?`Reading the email "${thread.subject}" from ${thread.msgs[0]?.from}.`:cmp?'Writing an email.':'Looking at the Gmail inbox.';
 on(W,draw,[]);W.onArgs(args);if(!MAIL.loaded&&!MAIL.busy)refreshMail();else draw();
}};

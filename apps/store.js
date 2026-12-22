// Claude OS · apps/store.js · App: store.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const BUILD_RULES=`Rules: one self-contained HTML document with inline <style> and <script>. No external URLs, CDNs, web fonts, remote images, fetch or other network use. Never use alert(), confirm() or prompt(). It must fill any window size (use 100% width and height, no fixed page widths, it may be as small as 320px wide) and look polished: system-ui font, generous spacing, rounded corners, and good light and dark colours via prefers-color-scheme. To keep data between visits call OS.load() (returns the saved value or null) and OS.save(value) (JSON, under 50 KB); save after every change. OS.notify(text) shows a desktop notification. If the app needs AI, use await OS.ask(prompt) which returns Claude's answer as text (the user is asked to allow it once). Other async helpers: OS.files.pick({multiple:true}) lets the user choose text files and returns [{id,name,folder}] (call it from a button), OS.files.read(id) returns the text of a file they chose, OS.files.write(name,text) saves in the app's own folder, OS.onOpen(file=>…) runs when the user opens a file with the app (read it with OS.files.read(file.id): text, or an ArrayBuffer when file.type is not text/plain) and OS.files.save(id,text) saves changes back to it, OS.tasks.list(), OS.tasks.add(title), OS.open(appId), and OS.theme() returns {dark, accent}. If the app is for viewing or editing a type of file, use OS.onOpen and put <script type="application/json" id="claude-os-app">{"opens":["csv"]}</script> in the head, with the right extensions. Keep the code compact.`;
async function buildApp(desc,prev){
 const s=await getSample();
 const r=await s(`${prev?`Here is an existing mini-app called "${prev.name}":\n${String(prev.html).slice(0,60000)}\n\nChange it as follows: ${desc}`:`Build a small app for Claude OS: ${desc}`}\n\n${BUILD_RULES}\n\nAnswer in exactly this format, with nothing else:\nNAME: <short app name, at most 24 characters>\nCOLOR: <a hex colour for its icon, like #2f7ae5>\n\`\`\`html\n<the whole document>\n\`\`\``,{modelTier:'complex'});
 const t=String(r.text||'');
 const html=((t.match(/```html\s*([\s\S]*?)```/i)||t.match(/```html\s*([\s\S]*)$/i)||t.match(/```\s*([\s\S]*?)```/)||[])[1]||(/<(html|body|div|script)/i.test(t)?t:'')).trim();
 if(!html)throw new Error('Claude did not send back an app. Try describing it a little differently.');
 const name=((t.match(/NAME:\s*(.+)/)||[])[1]||prev?.name||'My app').replace(/[*`]/g,'').trim().slice(0,24);
 const color=(t.match(/COLOR:\s*(#[0-9a-f]{6})\b/i)||[])[1]||prev?.color||ACCENTS[Math.random()*ACCENTS.length|0];
 let opens=[],page=html;try{const x=readApp(html);opens=x.opens;page=x.html}catch(e){}
 return put({...(prev||{id:newId('a'),type:'miniapp',data:null,created:Date.now()}),name,color,desc:(prev?prev.desc+' · ':'')+String(desc).slice(0,400),opens:opens.length?opens:prev?.opens||[],html:page});
}
const miniApp=m=>({id:'mini:'+m.id,name:m.name,icon:'store',bg:/^#[0-9a-f]{6}$/i.test(m.color||'')?m.color:'#0f8a8a'});
const appOf=k=>siteOf(k)?siteOf(k):APPS[k]&&k!=='mini'?APPS[k]:String(k).startsWith('mini:')&&S.items.get(String(k).slice(5))?.type==='miniapp'?miniApp(S.items.get(String(k).slice(5))):null;
const SUGGEST=['A habit tracker with streaks and a weekly grid','A flashcard deck for learning Spanish words','A split-the-bill calculator for friends','A pomodoro timer with daily stats','A dice roller and coin flipper','A packing list for trips with categories','A simple drum machine','A typing speed test'];
APPS.store={id:'store',name:'App Store',icon:'store',bg:'#0f8a8a',w:780,h:600,render(W){
 let busy=false,editing=null,armed=null,sharing=null;
 W.body.innerHTML=`<div class="store"><div class="card"><b style="font-size:20px">Make an app</b><div class="mut" style="font-size:14px">Describe what you want. Claude builds it and installs it here, and it keeps its own data.</div><textarea class="ds" aria-label="Describe your app" placeholder="A habit tracker with a streak counter and a weekly grid…"></textarea><div class="row"><div class="chips sug" style="justify-content:flex-start;flex:1"></div><button class="btn pri go">✦ Build it</button></div><div class="mut st" aria-live="polite" style="font-size:14px"></div></div><details class="card"><summary><b>Install a shared app</b></summary><div class="row"><span class="mut" style="font-size:14px">Choose an app file (.html), or drop it on the desktop.</span><button class="btn pri sfile">Choose a file…</button></div><div class="mut" style="font-size:14px">Or paste a code that a friend shared from their Claude OS.</div><textarea class="inp sc" aria-label="Share code" placeholder="CLAUDEOS-APP:…" style="min-height:70px"></textarea><div class="row"><span class="mut sst" style="font-size:13px"></span><button class="btn pri sinst">Install</button></div></details><div class="row"><b>Your apps</b><span class="mut cnt" style="font-size:13px"></span></div><div class="apps"></div></div>`;
 const ds=$('.ds',W.body),st=$('.st',W.body),box=$('.apps',W.body),go=$('.go',W.body);
 SUGGEST.sort(()=>Math.random()-.5).slice(0,4).forEach(x=>{const b=el('button',null,x);b.type='button';b.onclick=()=>{ds.value=x;ds.focus()};$('.sug',W.body).append(b)});
 const draw=()=>{if(box.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  const as=all('miniapp').sort((a,b)=>(b.created||0)-(a.created||0));$('.cnt',W.body).textContent=as.length?as.length+' installed':'';
  box.innerHTML=as.map(a=>{const inD=dockIds().includes('mini:'+a.id);return `<div class="appc" data-id="${esc(a.id)}"><div class="h">${tile(miniApp(a))}<b>${esc(a.name)}</b></div><p>${esc(a.desc||'')}${a.author?` <span class="mut">By ${esc(a.author)}</span>`:''}</p>${editing===a.id?`<form><input class="inp" placeholder="What should change?" aria-label="Change to make" style="flex:1"><button class="btn pri">Apply</button></form>`:''}${sharing===a.id?`<div class="share"><span class="mut" style="font-size:13px">Anyone with Claude OS can paste this code under Install a shared app. It runs in its own sandbox there.</span><textarea class="inp" readonly aria-label="Share code">${esc(shareCode(a))}</textarea><div class="b"><button class="btn cp">Copy code</button><button class="btn dl">Download .html</button><button class="btn em">Email it</button></div></div>`:''}<div class="b"><button class="btn pri op">Open</button><button class="btn ed">Change</button><button class="btn dk">${inD?'Unpin':'Pin to dock'}</button><button class="btn sh">${sharing===a.id?'Hide share':'Share'}</button><button class="btn rm">${armed===a.id?'Remove?':'Remove'}</button></div></div>`}).join('')||'<div class="mut" style="padding:8px 2px">No apps yet. Describe one above, or ask Claude in chat to build one.</div>';
  if(editing)setTimeout(()=>$('.appc form input',box)?.focus(),20)};
 const build=async(desc,prev)=>{if(busy)return;busy=true;go.disabled=true;st.textContent=prev?'Claude is changing '+prev.name+'…':'Claude is building your app. This can take a minute…';
  try{const a=await buildApp(desc,prev);st.textContent=(prev?'Updated ':'Installed ')+a.name+'.';if(!prev)ds.value='';editing=null;openApp('mini:'+a.id)}catch(e){st.textContent=errText(e)}
  busy=false;go.disabled=false;draw()};
 go.onclick=()=>{const v=ds.value.trim();if(v)build(v)};
 $('.sinst',W.body).onclick=()=>{const say=t=>{$('.sst',W.body).textContent=t};say('');try{reviewApp(readCode($('.sc',W.body).value)).then(a=>{if(!a)return;$('.sc',W.body).value='';say('Installed '+a.name+'.');draw()})}catch(e){say(e.message)}};
 $('.sfile',W.body).onclick=pickApp;
 ds.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();go.click()}};
 box.onclick=e=>{const c=e.target.closest('.appc');if(!c)return;const a=S.items.get(c.dataset.id);if(!a)return;
  if(e.target.closest('.op'))openApp('mini:'+a.id);
  if(e.target.closest('.ed')){editing=editing===a.id?null:a.id;draw()}
  if(e.target.closest('.sh')){sharing=sharing===a.id?null:a.id;draw()}
  if(e.target.closest('.cp')){const ta=$('.share textarea',c);ta.select();(navigator.clipboard?.writeText(ta.value)||Promise.reject()).then(()=>toast('Share code copied.',APPS.store)).catch(()=>{try{document.execCommand('copy');toast('Share code copied.',APPS.store)}catch(x){toast('Select the code and copy it.',APPS.store)}})}
  if(e.target.closest('.dl'))saveDownload(safeName(a.name)+'.html',standaloneApp(a)).catch(x=>toast(x.message,APPS.store));
  if(e.target.closest('.em'))openApp('mail',{compose:{subject:'Try my app: '+a.name,body:`I made an app called ${a.name} in Claude OS. Open the attached file in a browser, or paste this code into Claude OS › App Store › Install a shared app:\n\n${shareCode(a)}\n`,att:{filename:safeName(a.name)+'.html',mimeType:'text/html',content:b64u(standaloneApp(a))}}});
  if(e.target.closest('.dk')){const x=[...dockIds()],k='mini:'+a.id,i=x.indexOf(k);i<0?x.push(k):x.splice(i,1);settings.dock=x;saveSettings()}
  if(e.target.closest('.rm')){if(armed!==a.id){armed=a.id;draw();return}armed=null;const k='mini:'+a.id;if(dockIds().includes(k)){settings.dock=dockIds().filter(x=>x!==k);saveSettings()}remove(a.id)}};
 box.onsubmit=e=>{e.preventDefault();const c=e.target.closest('.appc'),v=$('input',e.target).value.trim();const a=c&&S.items.get(c.dataset.id);if(a&&v)build(v,a)};
 on(W,draw,['miniapp']);draw();
}};
APPS.mini={id:'mini',name:'App',icon:'store',bg:'#0f8a8a',w:640,h:540,multi:true,render(W,args){
 const id=args.appId,fid=args.fileId;let html=null,t=0,ready=false,data;
 const post=x=>{try{fr.contentWindow?.postMessage({__cosr:2,...x},'*')}catch(e){}};
 // The file this window was opened for is handed over once the app has loaded.
 const give=()=>{const f=fid&&appFiles(id).find(f=>f.id===fid);if(f)post({open:appFileInfo(f)})};
 const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts allow-forms');fr.title='App';fr.onload=()=>{ready=true;give()};
 const wrap=el('div','mini');wrap.append(fr);W.body.append(wrap);
 const load=()=>{const m=S.items.get(id);if(!m||m.type!=='miniapp'){closeWin(W);return}W.title(m.name+(fid&&S.items.get(fid)?' · '+S.items.get(fid).name:''));
  // Saved data can change in another window of the same app; pass it on unless this one is about to save.
  if(ready&&!t&&m.data!==data)post({data:m.data??null});data=m.data;
  if(m.html===html)return;html=m.html;
  const boot=miniBoot(m);
  ready=false;fr.srcdoc='<!doctype html>'+boot+html};
 // Only this app's own frame: it is sandboxed without allow-same-origin, so its origin is always "null".
 const onMsg=e=>{if(e.source!==fr.contentWindow||e.origin!=='null'||!e.data||e.data.__cos!==1)return;const m=S.items.get(id);if(!m)return;
  if(e.data.req){miniReq(m,e.data,fr);return}
  if('save' in e.data){const j=JSON.stringify(e.data.save)||'';if(j.length>60000){toast(m.name+' tried to save more than 50 KB, so it was not saved.',APPS.store);return}clearTimeout(t);t=setTimeout(()=>{t=0;const c=S.items.get(id);if(c)put({...c,data:e.data.save})},400)}
  if(e.data.notify)toast(e.data.notify,miniApp(m),m.name)};
 addEventListener('message',onMsg);
 W.ctx=()=>{const m=S.items.get(id);return `Mini-app "${m?.name}", built from: ${m?.desc}`};
 const pc=W.onClose;W.onClose=()=>{removeEventListener('message',onMsg);pc?.()};
 on(W,load,['miniapp'],true);load();
}};

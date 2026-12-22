// Claude OS · apps/developer.js · App: developer.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Developer kit: mini-app API ----------
const OS_API_MD=`# Claude OS app API (version 3.0)

Apps for Claude OS are single HTML files. They run in a locked-down frame with no network access, and talk to the OS through the \`OS\` object.

## Data
- \`OS.load()\` returns the app's saved data (any JSON), or \`null\`.
- \`OS.save(value)\` saves up to 50 KB of JSON. It syncs to the user's other devices.

## Talking to the user
- \`OS.notify(text)\` shows a notification.
- \`OS.theme()\` returns \`{dark, accent}\` so the app can match the desktop.
- \`OS.open(appId)\` opens a built-in app, like \`"notes"\` or \`"cal"\`.

## Asking Claude (asks the user once)
- \`await OS.ask(prompt)\` sends a prompt to Claude and returns its answer as text.

## Files
An app sees its own folder and the files the user picked for it, and nothing else.
- \`await OS.files.pick({multiple: true})\` lets the user choose text files, and returns \`[{id, name, folder}]\`. It is empty if they chose none. Call it from a button.
- \`await OS.files.read(idOrName)\` returns the text of a file the app can see. For any other name, the user is asked to share it.
- \`await OS.files.list()\` returns the files the app can see.
- \`await OS.files.write(name, text)\` saves a text file in the app's own folder (asks the user once). It cannot change files outside that folder.

## Opening files
Say which file types the app opens in its description tag (see Sharing), and it shows up under **Open with…** for those files. The user can also make it the app that always opens them.
- \`OS.onOpen(file => …)\` runs when a file is opened with the app. \`file\` is \`{id, name, folder, type}\`, and the app may read it straight away with \`OS.files.read(file.id)\`. Each file gets its own window.
- \`OS.files.read\` returns text when \`type\` is \`text/plain\`, and an \`ArrayBuffer\` for anything else, like a PDF or a picture.
- \`await OS.files.save(id, text)\` saves changes to a text file the app can read. The user is asked once for each file.

## Tasks (asks the user once each)
- \`await OS.tasks.list()\` and \`await OS.tasks.add(title)\`.

## Google connectors (asks the user once each)
- \`await OS.gmail.search(query, max)\` returns \`[{id, from, subject, snippet, date, unread}]\` using Gmail search syntax.
- \`await OS.gmail.read(id)\` returns \`{subject, messages:[{from, date, body}]}\`.
- \`await OS.calendar.list(from, to)\` returns \`[{date, time, title}]\` from Google Calendar (dates as YYYY-MM-DD).
- \`await OS.drive.save(name, text)\` saves a text file to Google Drive and returns \`{saved, link}\`.

These use the user's own Claude connectors, and the user can turn any of them off in Settings › Privacy.

Calls that need permission show the user an Allow button the first time. If they don't allow it, the promise rejects.

## Sharing
**Save as an app file** in the Playground makes an \`.html\` file. Anyone can drop it on their Claude OS desktop to install it. **Share** in the App Store also gives a \`CLAUDEOS-APP:\` code to paste.

To make an app file by hand, describe the app in a tag that Claude OS looks for:

\`opens\` is optional: list file types, or \`"*"\` for any file.

\`\`\`html
<script type="application/json" id="claude-os-app">
{"name": "Quote of the day", "description": "One quote every morning", "author": "Your name", "version": "1.0", "color": "#2f7ae5", "opens": ["csv", "tsv"]}
</script>
\`\`\`

## Example
\`\`\`html
<!doctype html><title>Quote of the day</title>
<button id="go">Get a quote</button><p id="out"></p>
<script>
go.onclick = async () => {
  out.textContent = 'Asking Claude…';
  out.textContent = await OS.ask('Give me one short, uplifting quote with its author.');
  OS.save({ last: out.textContent });
};
const d = OS.load(); if (d) out.textContent = d.last;
</script>
\`\`\``;
const DEV_TEMPLATE=`<!doctype html>
<html><head><title>My app</title>
<style>
  body{font:15px system-ui;margin:20px;color:#222}
  @media (prefers-color-scheme: dark){body{background:#1e1d1b;color:#eee}}
  button{font:inherit;padding:8px 14px;border-radius:9px;border:0;background:var(--acc,#e0673a);color:#fff}
</style></head>
<body>
<h2>Hello from my app</h2>
<p>You've clicked <b id="n">0</b> times.</p>
<button id="b">Click me</button> <button id="ask">Ask Claude for a fun fact</button>
<p id="out"></p>
<script>
  document.body.style.setProperty('--acc', OS.theme().accent);
  let d = OS.load() || { clicks: 0 };
  n.textContent = d.clicks;
  b.onclick = () => { d.clicks++; n.textContent = d.clicks; OS.save(d); };
  ask.onclick = async () => {
    out.textContent = 'Thinking…';
    try { out.textContent = await OS.ask('Tell me one short fun fact.'); }
    catch (e) { out.textContent = e.message; }
  };
</script>
</body></html>`;
function miniBoot(m){const dark=settings.theme==='dark'||(settings.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
 // The app's own rules come first, before anything it contains: no network, and no sending forms anywhere.
 return `<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline' 'unsafe-eval' blob:;style-src 'unsafe-inline';img-src data: blob:;media-src data: blob:;font-src data:;connect-src data: blob:;worker-src blob:;form-action 'none';base-uri 'none'"><script>(()=>{let d=${JSON.stringify(m.data??null).replace(/</g,'\\u003c')};let n=0,of=null,oh=null;const w=new Map();const p=x=>parent.postMessage(Object.assign({__cos:1},x),'*');
addEventListener('message',e=>{if(e.source!==parent)return;const x=e.data;if(x&&x.__cosr===2){if('data' in x)d=x.data;if(x.open){of=x.open;if(oh)oh(of)}return}if(!x||x.__cosr!==1)return;const k=w.get(x.req);if(!k)return;w.delete(x.req);x.ok?k[0](x.value):k[1](new Error(String(x.error||'That did not work.')))});
const rq=(op,args)=>new Promise((res,rej)=>{const id=++n;w.set(id,[res,rej]);p({req:id,op,args:args||{}})});
window.OS=Object.freeze({version:'3.0',load:()=>d==null?null:JSON.parse(JSON.stringify(d)),save:v=>{d=v==null?null:JSON.parse(JSON.stringify(v));p({save:d})},notify:x=>p({notify:String(x).slice(0,200)}),onOpen:f=>{oh=f;if(of)setTimeout(()=>oh(of),0)},
theme:()=>({dark:${dark},accent:${JSON.stringify(settings.acc)}}),open:a=>rq('open',{app:String(a)}),ask:t=>rq('ask',{prompt:String(t)}),
files:Object.freeze({pick:o=>rq('files.pick',{multiple:!!(o&&o.multiple)}),list:()=>rq('files.list'),read:name=>rq('files.read',{name:String(name)}),write:(name,text)=>rq('files.write',{name:String(name),text:String(text)}),save:(id,text)=>rq('files.save',{name:String(id),text:String(text)})}),
tasks:Object.freeze({list:()=>rq('tasks.list'),add:title=>rq('tasks.add',{title:String(title)})}),
gmail:Object.freeze({search:(query,max)=>rq('gmail.search',{query:String(query||''),max}),read:id=>rq('gmail.read',{id:String(id)})}),calendar:Object.freeze({list:(from,to)=>rq('calendar.list',{from,to})}),drive:Object.freeze({save:(name,text)=>rq('drive.save',{name:String(name),text:String(text)})})})})()<\/script>`}
const MINI_PERM={ask:'claude','files.write':'write','tasks.list':'tasks','tasks.add':'addtask'};
const MINI_PERM_TXT={claude:'ask Claude questions',write:'save files in its own folder',tasks:'see your tasks',addtask:'add tasks'};
const permAsks=new Map();
function miniPerm(m,perm){const cur=S.items.get(m.id);if(cur?.perms?.[perm])return Promise.resolve(true);const k=m.id+':'+perm;if(permAsks.has(k))return permAsks.get(k);
 const pr=new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;permAsks.delete(k);res(v)};
  toast(`${m.name} wants to ${MINI_PERM_TXT[perm]}.`,miniApp(m),m.name,{label:'Allow',fn:()=>{const c=S.items.get(m.id);if(c)put({...c,perms:{...(c.perms||{}),[perm]:2}});fin(true)}});setTimeout(()=>fin(false),60000)});
 permAsks.set(k,pr);return pr}
const miniBusy=new Set();
async function miniReq(m,x,fr){const reply=(ok,v)=>{try{fr.contentWindow?.postMessage(ok?{__cosr:1,req:x.req,ok:true,value:v}:{__cosr:1,req:x.req,ok:false,error:String(v)},'*')}catch(e){}};
 try{const op=String(x.op||''),a=x.args&&typeof x.args==='object'?x.args:{};
  if(op==='open'){const id=String(a.app||'');if(!APPS[id]||id==='mini'||id==='editor')throw new Error('No app called '+id);openApp(id);return reply(true,true)}
  if(op==='files.pick'||op==='files.list'||op==='files.read'||op==='files.save')return reply(true,await appFileOp(m,op,a,fr));
  const perm=MINI_PERM[op];if(!perm)throw new Error('Unknown request '+op);
  if(!await miniPerm(m,perm))throw new Error('The user did not allow this.');
  if(['gmail','calendar','drive'].includes(perm))return reply(true,await miniConn(op,a));
  if(op==='ask'){if(miniBusy.has(m.id))throw new Error('Claude is still answering the last question.');miniBusy.add(m.id);try{const s=await getSample();const r=await s(String(a.prompt||'').slice(0,8000),{modelTier:settings.tier});return reply(true,String(r.text||''))}finally{miniBusy.delete(m.id)}}
  if(op==='files.write')return reply(true,appWrite(m.id,a));
  if(op==='tasks.list')return reply(true,all('task').map(t=>({title:t.title,done:!!t.done,due:t.due||''})));
  if(op==='tasks.add'){const t=String(a.title||'').trim().slice(0,200);if(!t)throw new Error('A task needs a title.');put({id:newId('t'),type:'task',title:t,done:false,due:'',created:Date.now()});return reply(true,true)}
 }catch(e){reply(false,errText(e))}}
APPS.dev={id:'dev',name:'Developer',icon:'dev',bg:'#1a1917',w:960,h:660,render(W){
 let tab='docs',code=localStorage.getItem('claude-os-devcode')||DEV_TEMPLATE,t;
 W.body.innerHTML=`<div class="devw"><div class="tb"><div class="seg dvt">${[['docs','API guide'],['play','Playground']].map(([k,l])=>`<button data-t="${k}">${l}</button>`).join('')}</div><span style="flex:1"></span><button class="btn dvg">Download the guide</button></div><div class="dvb"></div></div>`;
 const B=W.body,b=$('.dvb',B);
 const show=()=>{$$('.dvt button',B).forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
  if(tab==='docs'){b.innerHTML=`<div class="md dvdoc">${mdRender(OS_API_MD)}</div>`;return}
  b.innerHTML=`<div class="dvp"><div class="dvl"><textarea class="ed dvc" spellcheck="false" aria-label="App code"></textarea><div class="tb"><button class="btn pri dvi">Install and open</button><button class="btn dvs">Copy share code</button><button class="btn dvf">Save as an app file</button><button class="btn dvr">Start over</button><span class="mut dvm" aria-live="polite" style="font-size:13px"></span></div></div><div class="dvr2"><div class="mut" style="font-size:12px;padding:4px 8px">Preview (no OS access)</div><iframe sandbox="allow-scripts" title="Preview"></iframe></div></div>`;
  const ta=$('.dvc',b),fr=$('iframe',b),msg=t=>{$('.dvm',b).textContent=t};ta.value=code;
  const stub=`<script>window.OS=Object.freeze({version:'3.0',load:()=>null,save:()=>{},notify:t=>console.log(t),onOpen:()=>{},theme:()=>({dark:false,accent:${JSON.stringify(settings.acc)}}),open:()=>Promise.resolve(),ask:()=>Promise.reject(new Error('Install the app to ask Claude.')),files:{pick:()=>Promise.resolve([]),list:()=>Promise.resolve([]),read:()=>Promise.reject(new Error('Install the app first.')),write:()=>Promise.reject(new Error('Install the app first.')),save:()=>Promise.reject(new Error('Install the app first.'))},tasks:{list:()=>Promise.resolve([]),add:()=>Promise.reject(new Error('Install the app first.'))}})<\/script>`;
  const prev=()=>{fr.srcdoc=/<head[^>]*>/i.test(code)?code.replace(/<head[^>]*>/i,x=>x+stub):stub+code};prev();
  ta.oninput=()=>{code=ta.value;try{localStorage.setItem('claude-os-devcode',code)}catch(e){}clearTimeout(t);t=setTimeout(prev,500)};
  ta.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();(document.execCommand('insertText',false,'  ')||ta.setRangeText('  ',ta.selectionStart,ta.selectionEnd,'end'));ta.oninput()}};
  const inst=()=>{let info={};try{const x=readApp(code);info={...(x.author&&{author:x.author}),...(x.version&&{version:x.version}),opens:x.opens}}catch(e){}const name=((code.match(/<title>([^<]{1,40})<\/title>/i)||[])[1]||'My app').trim().slice(0,24);const prevA=all('miniapp').find(a=>a.name===name&&a.dev);
   return put({...(prevA||{id:newId('a'),type:'miniapp',data:null,created:Date.now(),color:'#1a1917'}),...info,dev:true,name,desc:'Made in the Developer app',html:code.replace(APP_TAG,'').slice(0,APP_MAX)})};
  $('.dvi',b).onclick=()=>{const a=inst();openApp('mini:'+a.id);msg('Installed as '+a.name+'.')};
  $('.dvs',b).onclick=()=>{const a=inst();const c=shareCode(a);navigator.clipboard?.writeText(c).then(()=>msg('Share code copied.'),()=>{ta.value=c;msg('Copy the code from the box, then press Start over.')})};
  $('.dvf',b).onclick=()=>{const a=inst();saveDownload(safeName(a.name)+'.html',standaloneApp(a)).then(ok=>ok&&msg('Saved. Drop the file on any Claude OS desktop to install it.')).catch(x=>msg(x.message))};
  $('.dvr',b).onclick=e=>{if(e.target.dataset.armed!=='1'){e.target.dataset.armed='1';e.target.textContent='Replace your code?';return}code=DEV_TEMPLATE;try{localStorage.removeItem('claude-os-devcode')}catch(x){}show()}};
 $('.dvt',B).onclick=e=>{const x=e.target.closest('button');if(x){tab=x.dataset.t;show()}};
 $('.dvg',B).onclick=()=>saveDownload('Claude OS app guide.md',OS_API_MD).catch(x=>toast(x.message,APPS.dev));
 W.ctx=()=>tab==='play'?'App code in the Developer playground:\n'+code.slice(0,6000):'Claude OS app API guide:\n'+OS_API_MD;
 show();
}};

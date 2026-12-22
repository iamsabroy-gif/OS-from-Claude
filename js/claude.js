// Claude OS · js/claude.js · Talking to Claude: tools Claude can use, chat state, voice, and the Claude app.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const APPS={};
const ask=window.claude?.use?.('sample')??Promise.resolve(null);
let sampleFn=null;ask.then(s=>{sampleFn=s}).catch(()=>{});
const stats={calls:0,tools:0};
async function getSample(){if(!navigator.onLine)throw {code:'offline'};const s=sampleFn||await ask;if(!s)throw {code:'not_granted'};stats.calls++;return s}
const errText=e=>e?.code==='offline'?'You are offline. Claude needs the internet; everything else keeps working.':e?.code==='rate_limited'?'Claude is busy right now. Try again in a minute.':e?.code==='not_granted'?'Claude needs permission to run here. Try again and allow it when asked.':(e?.message||'Something went wrong.');
async function askJSON(prompt){const s=await getSample();if(typeof s.json==='function')return s.json(prompt,{modelTier:settings.tier});const r=await s(prompt+'\nAnswer with JSON only.',{modelTier:settings.tier});return JSON.parse(r.text.replace(/^[^\[{]*/,'').replace(/[^\]}]*$/,''))}

function claudeTools(log,plan){
 const T=(name,description,props,req,fn)=>({name,description,inputSchema:{type:'object',properties:props,required:req},execute:async i=>{stats.tools++;const r=await fn(i||{});if(r.note!==false)log?.(r.note||name);delete r.note;return r}});
 const appIds=Object.keys(APPS).filter(k=>k!=='editor'&&k!=='mini');
 const findTask=t=>{const q=String(t||'').toLowerCase();const ts=all('task');return ts.find(x=>x.title.toLowerCase()===q)||ts.find(x=>x.title.toLowerCase().includes(q))};
 return [
  T('list_files','List the user\'s files and folders.',{},[],()=>({files:visibleFiles().map(f=>({name:f.name,folder:folderName(f.folder)||null,chars:f.content.length})),folders:folders().map(f=>f.name),inTrash:trashed().map(f=>f.name),note:'Looked at your files'})),
  T('create_folder','Create a folder in Files.',{name:{type:'string'}},['name'],({name})=>{ensureFolder(name);return {ok:true,note:'Made folder '+name}}),
  T('move_file','Move a file into a folder (empty folder name for the top level).',{name:{type:'string'},folder:{type:'string'}},['name','folder'],({name,folder})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);put({...f,folder:ensureFolder(folder)});return {ok:true,note:`Moved ${f.name}${folder?' to '+folder:''}`}}),
  T('restore_file','Bring a file back from the Trash.',{name:{type:'string'}},['name'],({name})=>{const f=trashed().find(x=>x.name.toLowerCase()===String(name).toLowerCase());if(!f)throw new Error('Nothing called '+name+' in the Trash');restore(f.id);return {ok:true,note:'Restored '+f.name}}),
  T('write_note','Create a Markdown note in the Notes app.',{title:{type:'string'},body:{type:'string',description:'Markdown'}},['title','body'],({title,body})=>{const n=put({id:newId('n'),type:'note',body:'# '+String(title).slice(0,120)+'\n\n'+String(body||'')});openApp('notes',{noteId:n.id});return {ok:true,note:'Wrote note '+title}}),
  T('list_notes','List the user\'s notes with a short preview.',{},[],()=>({notes:all('note').map(n=>({title:noteTitle(n),preview:String(n.body||'').slice(0,300)})),note:'Looked at your notes'})),
  T('read_file','Read a file by name.',{name:{type:'string'}},['name'],({name})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);return {name:f.name,content:f.content.slice(0,20000),note:'Read '+f.name}}),
  T('write_file','Create or overwrite a text file. Use a short name ending in .txt or .md.',{name:{type:'string'},content:{type:'string'},folder:{type:'string',description:'Optional folder name, created if missing'},open:{type:'boolean',description:'Open it in the Text Editor afterwards (default true)'}},['name','content'],({name,content,folder,open})=>{const f=writeFile(name,content,null,folder?ensureFolder(folder):'');if(open!==false)openApp('editor',{fileId:f.id});return {ok:true,name:f.name,note:'Saved '+f.name}}),
  T('append_to_file','Append text to the end of an existing file.',{name:{type:'string'},text:{type:'string'}},['name','text'],({name,text})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);writeFile(f.name,f.content+(f.content.endsWith('\n')||!f.content?'':'\n')+text,f.id);return {ok:true,note:'Added to '+f.name}}),
  T('delete_file','Move a file to the Trash by name. Only when the user clearly asked.',{name:{type:'string'}},['name'],({name})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);remove(f.id);return {ok:true,note:'Moved '+f.name+' to the Trash'}}),
  T('list_tasks','List the user\'s tasks.',{},[],()=>({tasks:all('task').map(t=>({title:t.title,done:!!t.done,due:t.due||null,parent:t.parent?S.items.get(t.parent)?.title:null})),note:'Looked at your tasks'})),
  T('add_tasks','Add one or more tasks to the Tasks app.',{tasks:{type:'array',items:{type:'object',properties:{title:{type:'string'},due:{type:'string',description:'YYYY-MM-DD, optional'}},required:['title']}}},['tasks'],({tasks})=>{tasks=(tasks||[]).slice(0,30);tasks.forEach((t,i)=>put({id:newId('t'),type:'task',title:String(t.title).slice(0,200),due:/^\d{4}-\d\d-\d\d$/.test(t.due||'')?t.due:'',done:false,created:Date.now()+i}));return {ok:true,note:`Added ${tasks.length} task${tasks.length===1?'':'s'}`}}),
  T('complete_task','Mark a task done, found by its title.',{title:{type:'string'}},['title'],({title})=>{const t=findTask(title);if(!t)throw new Error('No task like '+title);put({...t,done:true});return {ok:true,note:'Ticked off '+t.title}}),
  T('delete_task','Delete a task, found by its title. Only when asked.',{title:{type:'string'}},['title'],({title})=>{const t=findTask(title);if(!t)throw new Error('No task like '+title);remove(t.id);return {ok:true,note:'Removed '+t.title}}),
  T('list_events','List calendar events between two dates.',{from:{type:'string',description:'YYYY-MM-DD'},to:{type:'string',description:'YYYY-MM-DD'}},[],({from,to})=>({events:all('event').filter(e=>(!from||e.date>=from)&&(!to||e.date<=to)).sort(evSort).map(e=>({date:e.date,time:e.time||'',title:e.title})),note:'Checked your calendar'})),
  T('add_event','Add an event to the calendar.',{date:{type:'string',description:'YYYY-MM-DD'},time:{type:'string',description:'HH:MM 24h, optional'},title:{type:'string'}},['date','title'],({date,time,title})=>{if(!/^\d{4}-\d\d-\d\d$/.test(date))throw new Error('date must be YYYY-MM-DD');put({id:newId('e'),type:'event',date,time:/^\d\d:\d\d$/.test(time||'')?time:'',title:String(title).slice(0,200)});return {ok:true,note:'Added '+title+' on '+date}}),
  T('delete_event','Delete a calendar event by title and date. Only when asked.',{title:{type:'string'},date:{type:'string'}},['title'],({title,date})=>{const e=all('event').find(e=>e.title.toLowerCase().includes(String(title).toLowerCase())&&(!date||e.date===date));if(!e)throw new Error('No such event');remove(e.id);return {ok:true,note:'Removed '+e.title}}),
  T('set_timer','Start a countdown timer that rings and notifies when done.',{minutes:{type:'number'},label:{type:'string'}},['minutes'],({minutes,label})=>{const t=startTimer(minutes*60,label||'Timer');return {ok:true,ends:new Date(t.end).toLocaleTimeString(),note:`Timer for ${minutes} min`}}),
  T('play_sounds','Play an ambient sound mix, or stop it.',{mix:{type:'string',enum:['rain','waves','focus','night','stop']}},['mix'],({mix})=>{mix==='stop'?stopSounds():playMix(mix);return {ok:true,note:mix==='stop'?'Stopped sounds':'Playing '+mix}}),
  T('run_javascript','Run JavaScript in a sandbox and get what it console.logs. Use for data crunching or anything a program does better. No network or page access.',{code:{type:'string'}},['code'],async({code})=>{const r=await runJS(code,4000);return {output:r.out.slice(0,4000),error:r.err||null,note:'Ran some code'}}),
  T('open_app','Open an app window.',{app:{type:'string',enum:appIds}},['app'],({app})=>{openApp(app);return {ok:true,note:'Opened '+APPS[app].name}}),
  T('open_file','Open a file in the Text Editor.',{name:{type:'string'}},['name'],({name})=>{const f=findFile(name);if(!f)throw new Error('No file named '+name);openApp('editor',{fileId:f.id});return {ok:true,note:'Opened '+f.name}}),
  T('close_all_windows','Close every open window except Claude.',{},[],()=>{[...WM.wins.values()].filter(w=>w.app.id!=='claude').forEach(closeWin);return {ok:true,note:'Closed windows'}}),
  T('change_appearance','Change the wallpaper, accent colour or light/dark theme.',{wallpaper:{type:'string',enum:Object.keys(WALLS)},accent:{type:'string',description:'Hex colour like #2f7ae5'},theme:{type:'string',enum:['auto','light','dark']},animated:{type:'boolean',description:'Animated wallpaper on or off'}},[],({wallpaper,accent,theme,animated})=>{if(typeof animated==='boolean')settings.anim=animated;if(wallpaper&&WALLS[wallpaper])settings.wall=wallpaper;if(accent&&/^#[0-9a-f]{6}$/i.test(accent))settings.acc=accent;if(theme)settings.theme=theme;saveSettings();return {ok:true,note:'Changed the look'}}),
  T('storage_info','How much of the Claude Drive is used, by kind.',{},[],()=>{const u=driveUsage();return {capacity:fmtBytes(u.cap),used:fmtBytes(u.used),free:fmtBytes(u.free),byKind:Object.fromEntries(KINDS.map(([k,l])=>[l,fmtBytes(u.by[k])])),note:'Checked storage'}}),
  T('update_plan','Show or update your step-by-step plan for a multi-step goal. Send the whole list each time, marking finished steps done.',{steps:{type:'array',items:{type:'object',properties:{text:{type:'string'},done:{type:'boolean'}},required:['text']}}},['steps'],({steps})=>{plan?.((steps||[]).slice(0,12).map(x=>({text:String(x.text).slice(0,160),done:!!x.done})));return {ok:true,note:false}}),
  T('build_app','Build a new mini-app for the user with the App Store and open it. Use when they ask for a small tool, game or tracker that the OS does not have.',{description:{type:'string',description:'What the app should do and look like'}},['description'],async({description})=>{const a=await buildApp(description);openApp('mini:'+a.id);return {ok:true,name:a.name,note:'Built '+a.name}}),
  T('list_apps','List the mini-apps the user has installed from the App Store.',{},[],()=>({apps:all('miniapp').map(a=>({name:a.name,about:a.desc})),note:'Looked at your apps'})),
  T('open_mini_app','Open an installed mini-app by name.',{name:{type:'string'}},['name'],({name})=>{const a=all('miniapp').find(x=>x.name.toLowerCase()===String(name).toLowerCase())||all('miniapp').find(x=>x.name.toLowerCase().includes(String(name).toLowerCase()));if(!a)throw new Error('No app called '+name);openApp('mini:'+a.id);return {ok:true,note:'Opened '+a.name}}),
  T('web_search','Search the web. Returns titles, links and snippets.',{query:{type:'string'}},['query'],async({query})=>({results:await webSearch(query),note:'Searched the web for '+query})),
  T('read_webpage','Read a web page as text. Use after web_search to get details.',{url:{type:'string'}},['url'],async({url})=>{const p=await readPage(url);return {title:p.title,url:p.url,text:p.md.slice(0,12000),note:'Read '+p.title}}),
  T('open_in_browser','Open a web page or a web search in the Browser app for the user.',{url_or_query:{type:'string'}},['url_or_query'],({url_or_query})=>{const v=String(url_or_query);openApp('browser',isUrl(v)?{url:v}:{q:v});return {ok:true,note:'Opened the Browser'}}),
  T('get_weather','Get current weather and a 3-day forecast for a city (defaults to the user\'s saved city).',{city:{type:'string'}},[],async({city})=>{const w=await getWeather(city||settings.city);return {place:w.place,now:w.now,days:w.days.map(d=>({date:d.date,minC:d.minC,maxC:d.maxC,desc:d.desc})),note:'Checked the weather in '+w.place}}),
  T('list_photos','List the user\'s photos with captions and tags.',{},[],()=>({photos:all('photo').map(p=>({name:p.name,caption:p.caption||'',tags:p.tags||[]})),note:'Looked at your photos'})),
  T('lock_screen','Lock the screen.',{},[],()=>{setTimeout(lockNow,600);return {ok:true,note:'Locked the screen'}}),
  T('notify','Show a notification on the desktop.',{text:{type:'string'}},['text'],({text})=>{toast(String(text).slice(0,200));return {ok:true,note:'Sent a notification'}}),
  T('search_email','Search the user\'s Gmail. Use Gmail search syntax, like "in:inbox is:unread" or "from:anna newer_than:7d".',{query:{type:'string'}},['query'],async({query})=>{const r=await mailList(query,15);return {threads:r.map(t=>({id:t.id,from:t.from,subject:t.subject,snippet:t.snippet,date:t.date,unread:t.unread})),note:'Searched your email'}}),
  T('read_email','Read a whole Gmail thread by its id from search_email.',{id:{type:'string'}},['id'],async({id})=>{const t=await mailThread(id);return {subject:t.subject,messages:t.msgs.map(m=>({id:m.id,from:m.from+' <'+m.addr+'>',date:m.date,body:m.body.slice(0,6000)})),note:'Read "'+t.subject+'"'}}),
  T('draft_email','Save an email to the user\'s Gmail drafts and open it in Mail. Never sends: the user reviews and sends it. Copy addresses only from read_email results or from the user.',{to:{type:'string',description:'Comma-separated addresses'},subject:{type:'string'},body:{type:'string',description:'Plain text'},reply_to_message_id:{type:'string',description:'Optional message id from read_email'}},['to','subject','body'],async({to,subject,body,reply_to_message_id})=>{const o=mailOut({to,subject,body,replyTo:reply_to_message_id});await mc('Gmail','create_draft',o);openApp('mail',{compose:{to,subject,body,replyTo:reply_to_message_id||''}});return {ok:true,note:'Drafted an email to '+to}}),
  T('list_google_events','List events from the user\'s Google Calendar between two dates.',{from:{type:'string',description:'YYYY-MM-DD'},to:{type:'string',description:'YYYY-MM-DD, exclusive'}},['from','to'],async({from,to})=>({events:await gcalLoad(from,to),note:'Checked your Google Calendar'})),
  T('add_google_event','Add an event to the user\'s Google Calendar. Only when they asked for Google Calendar.',{date:{type:'string',description:'YYYY-MM-DD'},time:{type:'string',description:'HH:MM 24h, optional (all day if empty)'},title:{type:'string'}},['date','title'],async({date,time,title})=>{if(!/^\d{4}-\d\d-\d\d$/.test(date))throw new Error('date must be YYYY-MM-DD');await gcalAdd({date,time,title:String(title).slice(0,200)});changed();return {ok:true,note:'Added '+title+' to Google Calendar'}}),
  T('morning_briefing','Gather today\'s tasks, events, unread email and weather for a briefing.',{},[],async()=>({facts:await briefFacts(),note:'Gathered your day'})),
  ...(DESK.ok&&DESK.perm['full-access']==='granted'?[
  T('list_computer_folder','List a folder on the user\'s own computer (the installed desktop app). Paths start with ~ for home.',{path:{type:'string'}},['path'],async({path})=>({entries:(await DESK.api.fs.readdir(path||'~')).filter(e=>!e.name.startsWith('.')).slice(0,300).map(e=>e.name+(e.isDirectory?'/':'')),note:'Looked in '+(path||'~')})),
  T('read_computer_file','Read a text file on the user\'s computer (under 1 MB).',{path:{type:'string'}},['path'],async({path})=>{const st=await DESK.api.fs.stat(path);if(st.size>1048576)throw new Error('File is over 1 MB');return {text:(await DESK.api.fs.readFile(path,'utf8')).slice(0,20000),note:'Read '+path}})]:[]),
  ...(settings.memory!==false?[
  T('remember','Remember a lasting fact or preference about the user for future sessions. One short sentence.',{fact:{type:'string'}},['fact'],({fact})=>{const m=remember(fact);return {ok:!!m,note:'Remembered: '+String(fact).slice(0,60)}}),
  T('forget','Forget remembered facts that match some words.',{about:{type:'string'}},['about'],({about})=>{const q=String(about).toLowerCase();const hit=memories().filter(m=>m.text.toLowerCase().includes(q));hit.forEach(m=>remove(m.id));return {forgot:hit.map(m=>m.text),note:hit.length?'Forgot '+hit.length+' thing'+(hit.length>1?'s':''):'Nothing to forget'}}),
  T('recall_past_chats','Search the user\'s past conversations with you. Returns matching excerpts.',{query:{type:'string'}},['query'],({query})=>{const w=String(query).toLowerCase().split(/\s+/).filter(x=>x.length>2);const r=[];chatlogs().forEach(c=>{(c.msgs||[]).forEach(m=>{const t=m.content.toLowerCase();if(w.some(x=>t.includes(x)))r.push({chat:c.title,date:new Date(c.at).toLocaleDateString(),role:m.role,text:m.content.slice(0,400)})})});return {matches:r.slice(0,12),note:'Looked through past chats'}})]:[]),
  T('run_python','Run Python 3 (Pyodide, with numpy/pandas available on import) and get what it prints. Use for data work or when the user asks for Python. No network or files.',{code:{type:'string'}},['code'],async({code})=>{const r=await runPy(code);return {output:String(r.out||'').slice(0,4000),error:r.err||null,note:'Ran Python'}}),
  ...tools27(T),...tools28(T),
  T('calculate','Evaluate an arithmetic expression exactly.',{expression:{type:'string'}},['expression'],({expression})=>({result:calc(expression),note:'Calculated '+expression}))
 ];
}
const SYS=()=>{const d=new Date();return `You are Claude, the assistant built into Claude OS, a desktop operating system that runs in the user's browser. Act on the OS with your tools: files, tasks, calendar events, timers, ambient sounds, running JavaScript, opening apps (${Object.keys(APPS).filter(k=>k!=='editor'&&k!=='mini').join(', ')}), building new mini-apps with the App Store (build_app), appearance and notifications. Deleting a file moves it to the Trash. Website shortcuts (${Object.values(SITES).map(s=>s.name).join(', ')}) are on the desktop and in the launcher; only the user can open those, by clicking them. You can search and read the web (web_search, read_webpage) and check the weather; use them when the user asks about anything current. When the user asks you to make, save, plan, schedule, remind or organise something, do it with the tools instead of only describing it. Keep replies short and friendly, plain text, no markdown headings or tables; simple dashes for lists are fine. Today is ${d.toDateString()} (${ymd(d)}), local time ${pad(d.getHours())}:${pad(d.getMinutes())}. Open windows: ${[...WM.wins.values()].map(w=>w.app.name).join(', ')||'none'}. Files: ${visibleFiles().slice(0,60).map(f=>f.name+(f.folder?' (in '+folderName(f.folder)+')':'')).join(', ')||'none'}. Notes: ${all('note').length}. Open tasks: ${all('task').filter(t=>!t.done&&!t.parent).slice(0,15).map(t=>t.title+(t.due?' (due '+t.due+')':'')).join('; ')||'none'}. Today's events: ${all('event').filter(e=>e.date===ymd(d)).sort(evSort).map(e=>(e.time||'all day')+' '+e.title).join('; ')||'none'}. Folders: ${folders().map(f=>f.name).join(', ')||'none'}. Installed mini-apps: ${all('miniapp').map(a=>a.name).join(', ')||'none'}. Desktop ${WM.desk+1} of ${WM.ndesk}.${settings.name?' The user\'s name is '+settings.name+'.':''}${memorySys()}${sys27()}${WM.top?.ctx&&settings.ctxShare!==false?'\n\nOn screen now, in '+WM.top.app.name+':\n'+WM.top.ctx().slice(0,3000):''}`};
async function askClaude(messages,{onText,log,signal,plan,run=guardNew()}={}){
 const s=await getSample();
 run.no=false;run.said=messages.filter(m=>m.role==='user').map(m=>m.content).join('\n');
 // What is on screen goes along with the question, so it counts as read.
 if(WM.top?.ctx&&settings.ctxShare!==false)run.seen=true;
 const msgs=messages.map((m,i)=>i===0?{role:'user',content:SYS()+guardSys(run)+'\n\n---\n\n'+m.content}:m);
 const r=await s(msgs,{tools:guardTools(claudeTools(log,plan),run),onText,signal,modelTier:settings.tier,cache:false});
 return r.text||'';
}

const chat={msgs:[],busy:false,loaded:false,mode:'chat',run:guardNew()};
let dict=null,tts=null;
window.claude?.use?.('dictation').then(d=>{dict=d;$$('.mic').forEach(b=>b.hidden=!d)}).catch(()=>{});
window.claude?.use?.('tts').then(t=>{tts=t;$$('.spk').forEach(b=>b.hidden=!t)}).catch(()=>{});
const voice={target:null,state:'idle',base:'',hooked:false};
function startVoice(target){
 if(!dict){toast('Talking to Claude works in Chrome and in the Claude desktop app.');return}
 if(voice.state==='listening'){dict.stop().catch(()=>{});return}
 voice.target=target;voice.base=target.ta.value.trim()?target.ta.value.trim()+' ':'';
 if(!voice.hooked){voice.hooked=true;
  dict.onPartial(({text})=>{const t=voice.target;if(t)t.ta.value=voice.base+text});
  dict.onFinal(({text})=>{const t=voice.target;if(t){voice.base+=text+' ';t.ta.value=voice.base}});
  dict.onState(({state,reason})=>{const was=voice.state;voice.state=state;$$('.mic').forEach(b=>b.classList.toggle('on',state==='listening'));
   const t=voice.target;if(was==='listening'&&state==='idle'&&t&&reason!=='hidden'&&t.ta.value.trim())t.send(t.ta.value)})}
 if(tts)tts.stop?.();
 dict.start().catch(e=>{if(e?.code==='not_granted')toast('Microphone access was turned down, so voice input is off.')});
}
function speak(text){if(!settings.speak||!tts||!text)return;tts.speak(String(text).slice(0,2000)).catch(()=>{})}
function saveChat(){if(settings.remember===false)return;put({id:'chat',type:'chat',seen:chat.run.seen,msgs:chat.msgs.filter(m=>m.content!=='Thinking…').slice(-60).map(m=>m.t?{t:String(m.t).slice(0,200)}:m.plan?{plan:m.plan}:{role:m.role,content:String(m.content||'').slice(0,8000),...(m.agent?{agent:1,prompt:String(m.prompt||'').slice(0,1500)}:{})})})}
function loadChat(){if(chat.loaded||chat.busy||chat.msgs.length)return;const c=S.items.get('chat');if(!c||!Array.isArray(c.msgs))return;chat.loaded=true;chat.run=guardNew({seen:c.seen!==false});chat.msgs=c.msgs.filter(m=>m&&(m.t||Array.isArray(m.plan)||m.role==='user'||m.role==='assistant'));WM.wins.get('claude')?.redraw?.()}
APPS.claude={id:'claude',name:'Claude',icon:'claude',bg:'var(--acc)',w:460,h:600,render(W,args){
 W.body.innerHTML=`<div class="chat"></div><form class="composer"><button type="button" class="btn mic" aria-label="Talk to Claude" title="Talk (Ctrl+Alt+V)" ${dict?'':'hidden'}>${SVG.mic}</button><textarea rows="1" placeholder="Ask Claude, or tell it what to do" aria-label="Message"></textarea><button class="btn pri snd" aria-label="Send">Send</button></form><div class="tb" style="border:0;border-top:1px solid var(--line);padding:4px 10px;justify-content:space-between"><div class="seg mode"><button type="button" data-m="chat">Chat</button><button type="button" data-m="agent" title="Give Claude a goal and it works through the steps on its own">Agent</button></div><span style="display:flex;gap:2px"><button class="ib spk" type="button" ${tts?'':'hidden'}></button><button class="ib hi" type="button">History</button><button class="ib nc" type="button">New chat</button></span></div>`;
 const list=$('.chat',W.body),ta=$('textarea',W.body),form=$('form',W.body),btn=$('.snd',form);
 const modeUI=()=>{$$('.mode button',W.body).forEach(b=>b.classList.toggle('on',b.dataset.m===chat.mode));ta.placeholder=chat.mode==='agent'?'Give Claude a goal, like "plan a trip to Goa and put it on my calendar"':'Ask Claude, or tell it what to do';$('.spk',W.body).textContent='Read aloud: '+(settings.speak?'on':'off')};
 const draw=()=>{
  list.innerHTML='';
  if(!chat.msgs.length){
   const h=el('div','hello');h.innerHTML=tile(APPS.claude)+'<h3>What should we do?</h3><p class="mut">I can plan your day, keep your tasks and calendar, write files, set timers, run code and change how your desktop looks.</p><div class="chips"></div>';
   smartSuggest().forEach(q=>{const b=el('button',null,q);b.type='button';b.onclick=()=>send(q);$('.chips',h).append(b)});
   list.append(h);return;
  }
  chat.msgs.forEach(m=>{if(m.plan){const d=el('div','msg pl');d.append(el('b',null,'Plan'));m.plan.forEach(x=>{const r=el('div',x.done?'d':'');r.append(el('span',null,x.done?'☑':'☐'),el('span',null,x.text));d.append(r)});list.append(d);return}
   list.append(el('div','msg '+(m.t?'t':m.role==='user'?'u':'a'),(m.agent?'Goal: ':'')+(m.t||m.content||'…')))});
  list.scrollTop=list.scrollHeight;
 };
 async function send(text){
  text=String(text||'').trim();if(!text||chat.busy)return;
  chat.busy=true;btn.disabled=true;ta.value='';
  const agent=chat.mode==='agent';
  chat.msgs.push(agent?{role:'user',content:text,agent:1,prompt:`AGENT MODE. Goal: ${text}\n\nWork towards this goal on your own across the apps. First call update_plan with 3 to 8 concrete steps. Then carry out every step with your tools, calling update_plan again as steps are done. Only stop to ask if a step would delete something or the goal is truly unclear. End with a short report of what you did.`}:{role:'user',content:text});
  const live={role:'assistant',content:agent?'Working on it…':'Thinking…'};chat.msgs.push(live);draw();let pm=null;
  chat.loaded=true;
  let hist=chat.msgs.filter(m=>!m.t&&!m.plan&&m!==live&&m.content).map(m=>({role:m.role,content:m.prompt||m.content})).slice(-24);
  while(hist.length&&hist[0].role!=='user')hist.shift();
  try{live.content=(await askClaude(hist,{run:chat.run,onText:({text})=>{live.content=text;draw()},log:n=>{chat.msgs.splice(chat.msgs.indexOf(live),0,{t:n});draw()},plan:st=>{if(!pm){pm={plan:st};chat.msgs.splice(chat.msgs.indexOf(live),0,pm)}else pm.plan=st;draw()}}))||'Done.';speak(live.content)}
  catch(e){live.content=errText(e)}
  chat.busy=false;btn.disabled=false;draw();ta.focus();saveChat();
  if(agent&&(WM.top!==W||document.hidden))toast(String(live.content).slice(0,160),APPS.claude,'Agent finished',{label:'Open',fn:()=>openApp('claude'),go:'claude'});
 }
 W.send=send;W.redraw=draw;W.voice={ta,send:v=>send(v)};
 $('.mic',W.body).onclick=()=>startVoice(W.voice);
 $('.mode',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;chat.mode=b.dataset.m;modeUI();ta.focus()};
 $('.spk',W.body).onclick=()=>{settings.speak=!settings.speak;if(!settings.speak)tts?.stop?.();saveSettings();modeUI()};
 modeUI();
 form.onsubmit=e=>{e.preventDefault();send(ta.value)};
 ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(ta.value)}};
 ta.oninput=()=>{ta.style.height='44px';ta.style.height=Math.min(ta.scrollHeight,140)+'px'};
 $('.nc',W.body).onclick=()=>{if(!chat.busy){archiveChat();chat.logId=null;chat.run=guardNew();chat.msgs=[];chat.loaded=true;saveChat();draw()}};
 const hist=()=>{let h=$('.hist',W.body);if(h){h.remove();return}h=el('div','hist');W.body.style.position='relative';W.body.append(h);
  const dr=()=>{const ls=chatlogs();h.innerHTML=`<div class="tb"><b style="flex:1">Past chats</b><button class="btn" data-h="close">Done</button></div><div class="lst">${ls.map(c=>`<div><button class="o" data-o="${esc(c.id)}"><b style="font-weight:500">${esc(c.title)}</b><div class="mut" style="font-size:12px">${esc(new Date(c.last||c.at).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}))} · ${c.msgs?.length||0} messages</div></button><button class="ib" data-d="${esc(c.id)}" aria-label="Delete">✕</button></div>`).join('')||'<div class="empty">No past chats yet. Press New chat to keep one here.</div>'}</div>`};
  h.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.h){h.remove();return}if(b.dataset.d){remove(b.dataset.d);dr();return}
   if(b.dataset.o&&!chat.busy){const c=S.items.get(b.dataset.o);if(!c)return;archiveChat();chat.logId=c.id;chat.run=guardNew({seen:c.seen!==false});chat.msgs=(c.msgs||[]).map(m=>({...m}));chat.loaded=true;saveChat();h.remove();draw()}};dr()};
 $('.hi',W.body).onclick=hist;
 W.onArgs=a=>{if(a?.prompt)send(a.prompt)};
 draw();setTimeout(()=>ta.focus(),50);W.onArgs(args);
}};

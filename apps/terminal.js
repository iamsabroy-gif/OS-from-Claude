// Claude OS · apps/terminal.js · App: terminal.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
APPS.term={id:'term',name:'Terminal',icon:'term',bg:'#2b2926',w:660,h:420,render(W){
 W.body.innerHTML=`<div class="term"><div class="out"></div><form><span class="pr">~ $</span><input aria-label="Command" autocomplete="off" spellcheck="false"></form></div>`;
 const out=$('.out',W.body),inp=$('input',W.body),box=$('.term',W.body);
 const hist=[];let hi=0,busy=false;
 const p=(t,c)=>{out.append(el('div','ln '+(c||''),t));box.scrollTop=box.scrollHeight};
 p('Claude OS terminal. Type help for commands. Anything else goes to Claude.','mut');
 const cmds={
  help:()=>p(`ls [folder]          list files and folders
cat <file>           show a file
write <file> <text>  create or overwrite a file
rm <file>            move a file to the Trash
mkdir <name>         make a folder
mv <file> <folder>   move a file (mv <file> / for the top)
trash                list the Trash
open <app|file>      open an app or file
apps                 list apps
todo [text]          list tasks, or add one
cal                  upcoming events
timer <min> [label]  start a timer
js <code>            run JavaScript
calc <expr>          maths
play <mix> | stop    rain, waves, focus, night
wall <name>          ${Object.keys(WALLS).join(', ')}
theme auto|light|dark
install <repo>       install a web app from GitHub, like install gabrielecirulli/2048
installed            apps from GitHub
update [app]         get newer versions of them
uninstall <app>      remove an app you installed
sh <command>         run a real command (desktop app)
py <code>            run Python (first run downloads it)
df, neofetch, date, uptime, clear
claude <request>     ask Claude (or just type in plain words)`),
  ls:a=>{const d=a?folderByName(a.replace(/\/$/,'')):null;if(a&&!d)return p('ls: no folder '+a,'er');if(!a)folders().forEach(f=>p((f.name+'/').padEnd(28)+String(all('file').filter(x=>x.folder===f.id&&!x.trashed).length).padStart(6)+' files'));visibleFiles().filter(f=>(f.folder||'')===(d?d.id:'')).forEach(f=>p(f.name.padEnd(28)+String(f.content.length).padStart(6)+' chars'))},
  mkdir:a=>{if(!a)return p('usage: mkdir <name>','er');ensureFolder(a);p('made '+a+'/')},
  mv:a=>{const m=a.match(/^(.+)\s+(\S+)$/);if(!m)return p('usage: mv <file> <folder>','er');const f=findFile(m[1]);if(!f)return p('mv: '+m[1]+': no such file','er');const to=m[2]==='/'?'':ensureFolder(m[2].replace(/\/$/,''));put({...f,folder:to});p('moved '+f.name+(to?' to '+folderName(to)+'/':' to the top'))},
  trash:()=>{const t=trashed();t.length?t.forEach(f=>p(f.name)):p('the Trash is empty')},
  cat:a=>{const f=findFile(a);f?p(f.content):p('cat: '+a+': no such file','er')},
  write:a=>{const m=a.match(/^(\S+)\s+([\s\S]*)$/);if(!m)return p('usage: write <file> <text>','er');writeFile(m[1],m[2]);p('saved '+m[1])},
  rm:a=>{const f=findFile(a);if(!f)return p('rm: '+a+': no such file','er');remove(f.id);p('moved '+f.name+' to the Trash')},
  open:a=>{const id=Object.keys(APPS).find(k=>k===a.toLowerCase()||(APPS[k].name.toLowerCase()===a.toLowerCase()||APPS[k].en?.toLowerCase()===a.toLowerCase()));if(id)return openApp(id);const w=sites().find(s=>s.name.toLowerCase()===a.toLowerCase());if(w)return openSite(w.id);const f=findFile(a);f?openFile(f.id):p('open: nothing called '+a,'er')},
  apps:()=>Object.values(APPS).forEach(x=>p(x.id.padEnd(10)+x.name)),
  todo:a=>{if(a){put({id:newId('t'),type:'task',title:a,done:false,due:'',created:Date.now()});return p('added: '+a)}const ts=all('task').filter(t=>!t.done);ts.length?ts.forEach(t=>p('[ ] '+t.title+(t.due?'  ('+t.due+')':''))):p('no open tasks')},
  cal:()=>{const es=all('event').filter(e=>e.date>=today()).sort(evSort).slice(0,10);es.length?es.forEach(e=>p(e.date+' '+(e.time||'     ')+'  '+e.title)):p('nothing coming up')},
  timer:a=>{const m=a.match(/^([\d.]+)\s*(.*)$/);if(!m)return p('usage: timer <minutes> [label]','er');startTimer(+m[1]*60,m[2]||'Timer');p(`timer set for ${m[1]} min`)},
  js:async a=>{const r=await runJS(a,3000);if(r.out)p(r.out);if(r.err)p(r.err,'er')},
  calc:a=>{try{p(String(calc(a)))}catch(e){p('calc: '+e.message,'er')}},
  play:a=>{if(!MIXES[a])return p('play: rain, waves, focus or night','er');playMix(a);p('playing '+a)},
  stop:()=>{stopSounds();p('sounds stopped')},
  wall:a=>{const k=Object.keys(WALLS).find(k=>k.toLowerCase()===a.toLowerCase());if(!k)return p('wall: choose '+Object.keys(WALLS).join(', '),'er');settings.wall=k;saveSettings();p('wallpaper set to '+k)},
  theme:a=>{if(!['auto','light','dark'].includes(a))return p('theme: auto, light or dark','er');settings.theme=a;saveSettings();p('theme '+a)},
  neofetch:()=>p(`      ✦        you@claude-os
    ✦✦✦✦✦      -------------
      ✦        OS: Claude OS 2.9
     ✦ ✦       Shell: csh (Claude shell)
               Apps: ${Object.keys(APPS).length}
               Files: ${visibleFiles().length}  Tasks: ${all('task').length}  Events: ${all('event').length}
               Disk: ${fmtBytes(driveUsage().used)} / ${fmtBytes(driveCap())}
               Wallpaper: ${settings.wall}
               Uptime: ${Math.round(performance.now()/60000)} min`,'ai'),
  df:()=>{const u=driveUsage();p('Drive         Size      Used     Free   Use%');p('claude-drive  '+fmtBytes(u.cap).padEnd(10)+fmtBytes(u.used).padEnd(9)+fmtBytes(u.free).padEnd(9)+(u.used/u.cap*100).toFixed(3)+'%');KINDS.forEach(([k,l])=>p('  '+l.padEnd(12)+fmtBytes(u.by[k]).padStart(9)+'  '+u.n[k]+' items'))},
  date:()=>p(new Date().toString()),
  whoami:()=>p('you, on Claude OS'),
  uptime:()=>p(`up ${Math.round(performance.now()/60000)} min, ${WM.wins.size} windows, ${stats.calls} Claude requests, ${stats.tools} actions`),
  clear:()=>{out.innerHTML=''},
  py:async a=>{if(!a)return p('usage: py <code>, like py print(2**100)','er');busy=true;inp.disabled=true;const live=el('div','ln mut',PY.w?'Running…':'Starting Python (first time takes a few seconds)…');out.append(live);const r=await runPy(a.replace(/\\n/g,'\n'));live.remove();if(r.out)p(r.out);if(r.err)p(r.err,'er');if(!r.out&&!r.err)p('(no output)','mut');busy=false;inp.disabled=false;inp.focus()},
  python:a=>cmds.py(a),
  install:a=>a?work(async()=>{const r=await gitInstall(a,t=>p(t,'mut'));p(r?'installed '+r.name+'. Open it any time from the launcher.':'not installed')}):p('usage: install <owner/name or github.com address>','er'),
  git:a=>{const m=a.match(/^(?:clone|install)\s+(\S+)/);if(m)return cmds.install(m[1]);p('Only git clone <repo> works here: it installs a web app from GitHub. In the desktop app, sh git … runs the real git.','er')},
  installed:()=>{const l=gitApps();l.length?l.forEach(x=>p(x.name.padEnd(26)+x.repo)):p('nothing from GitHub yet. Try install gabrielecirulli/2048')},
  update:a=>{const l=gitApps().filter(x=>!a||x.name.toLowerCase()===a.toLowerCase()||x.repo.toLowerCase()===a.toLowerCase());if(!l.length)return p(a?'update: no GitHub app called '+a:'nothing from GitHub to update','er');
   return work(async()=>{for(const x of l){p('checking '+x.name+'…','mut');try{const r=await gitInstall(x.repo,()=>{},x);p(r==='same'?x.name+' is up to date':r?'updated '+r.name:x.name+' was left as it is')}catch(e){p(x.name+': '+(e?.message||e),'er')}}})},
  uninstall:a=>{const x=all('miniapp').find(m=>m.name.toLowerCase()===a.toLowerCase());if(!x)return p(a?'uninstall: no installed app called '+a:'usage: uninstall <app>','er');const old={...x};remove(x.id);p('removed '+x.name);toast(x.name+' was removed.',APPS.store,'App',{label:'Undo',fn:()=>put(old)})},
  ...Object.fromEntries(['npm','pip','brew','apt'].map(k=>[k,()=>p(k+' installs programs on a real computer, so it cannot run here. For a web app from GitHub, use install <owner/name>. In the desktop app, sh '+k+' … runs it on your computer.','er')])),
  sh:async a=>{if(!a)return p('usage: sh <command>','er');if(!DESK.ok)return p('sh runs commands on your computer in the installed desktop app. Install it from Settings › Desktop app.','er');if(DESK.perm['full-access']!=='granted'){await deskAsk(['full-access']);if(DESK.perm['full-access']!=='granted')return p('sh needs file and command access. Allow it in Settings › Desktop app.','er')}
   busy=true;inp.disabled=true;try{const r=await DESK.api.childProcess.exec(a,{timeout:30000});if(r.stdout)p(r.stdout.replace(/\n$/,''));if(r.stderr)p(r.stderr.replace(/\n$/,''),'er');if(r.code)p('exit '+r.code,'mut');if(r.truncated)p('(output cut short)','mut')}catch(e){p(String(e.message||e),'er')}busy=false;inp.disabled=false;inp.focus()}
 };
 // Runs a slow command with the prompt off, and shows what went wrong if it fails.
 async function work(f){busy=true;inp.disabled=true;try{await f()}catch(e){p(e?.message||String(e),'er')}busy=false;inp.disabled=false;inp.focus()}
 async function run(line){
  p('~ $ '+line,'pr');
  const c=line.trim().split(/\s+/)[0],a=line.trim().slice(c.length).trim();
  if(Object.hasOwn(cmds,c))return cmds[c](a);
  const q=c==='claude'?a:line;
  busy=true;inp.disabled=true;const live=el('div','ln ai','Claude is thinking…');out.append(live);
  try{const t=await askClaude([{role:'user',content:'(Sent from the Terminal app. Reply in a few plain lines.)\n'+q}],{onText:({text})=>{live.textContent=text;box.scrollTop=box.scrollHeight},log:n=>out.insertBefore(el('div','ln mut','  ↳ '+n),live)});live.textContent=t||'Done.'}
  catch(e){live.className='ln er';live.textContent=errText(e)}
  busy=false;inp.disabled=false;inp.focus();box.scrollTop=box.scrollHeight;
 }
 $('form',W.body).onsubmit=e=>{e.preventDefault();const v=inp.value;if(!v.trim()||busy)return;hist.push(v);hi=hist.length;inp.value='';run(v)};
 inp.onkeydown=e=>{if(e.key==='ArrowUp'&&hi>0){inp.value=hist[--hi];e.preventDefault()}if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||''}};
 box.onclick=()=>{if(!getSelection().toString())inp.focus()};
 setTimeout(()=>inp.focus(),50);
}};

// Claude OS · apps/today.js · App: today.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- proactive Claude ----------
const REMINDED=new Set();
function remindTick(){if(LOCK.on)return;const now=new Date(),t=today(),m=+settings.remind||0;
 if(m>0)calEvents().forEach(e=>{if(e.date!==t||!e.time)return;const at=new Date(e.date+'T'+e.time+':00');const left=(at-now)/60000;const k=e.id+'@'+e.date+e.time;if(left<=m&&left>-1&&!REMINDED.has(k)){REMINDED.add(k);const txt=left<1?`${e.title} is starting now.`:`${e.title} starts in ${Math.round(left)} min.`;toast(txt,APPS.cal,'Coming up',{label:'Open Calendar',fn:()=>openApp('cal')})}});
 if(settings.taskDay!==t&&now.getHours()>=8){const open=all('task').filter(x=>!x.done&&x.due);const due=open.filter(x=>x.due===t).length,late=open.filter(x=>x.due<t).length;settings.taskDay=t;saveSettings();
  if(due||late)toast(`${due?due+' task'+(due>1?'s':'')+' due today':''}${due&&late?' and ':''}${late?late+' overdue':''}.`,APPS.tasks,'Tasks',{label:'Open Tasks',fn:()=>openApp('tasks')})}}
setInterval(remindTick,30000);
async function briefFacts(){const t=today(),f={date:new Date().toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'}),name:settings.name||''};
 const ts=all('task').filter(x=>!x.done);f.tasks={open:ts.length,dueToday:ts.filter(x=>x.due===t).map(x=>x.title),overdue:ts.filter(x=>x.due&&x.due<t).map(x=>x.title+' (due '+x.due+')'),other:ts.filter(x=>!x.due).slice(0,8).map(x=>x.title)};
 f.events=all('event').filter(e=>e.date===t).sort(evSort).map(e=>(e.time||'All day')+' '+e.title);
 if(settings.gcal){try{const n=parseYmd(t);n.setDate(n.getDate()+1);f.googleCalendar=(await gcalLoad(t,ymd(n))).map(e=>(e.time||'All day')+' '+e.title+(e.where?' @ '+e.where:''))}catch(e){f.googleCalendar='not available: '+e.message}}
 try{const m=await mailList('in:inbox is:unread newer_than:2d',12);f.unreadEmail=m.map(x=>x.from+': '+x.subject);MAIL.unread=Math.max(MAIL.unread,m.length);deskBadge()}catch(e){f.unreadEmail='not available'}
 const w=S.items.get('weather');if(settings.city){try{const x=w&&Date.now()-w.at<3*3600e3?w:await getWeather(settings.city);f.weather={place:x.place,now:x.now.c+'°C '+x.now.desc,today:x.days[0]?x.days[0].minC+'–'+x.days[0].maxC+'°C '+x.days[0].desc:''}}catch(e){}}
 return f}
APPS.brief={id:'brief',name:'Today',icon:'brief',bg:'#e0a020',w:620,h:620,render(W,args){
 let busy=false,facts=null,err='';
 W.body.innerHTML=`<div class="brief"><div class="row"><div><div class="mut hd2" style="font-size:13px"></div><h2 style="margin:2px 0 0" class="gr"></h2></div><button class="btn pri go">✦ Make my briefing</button></div><div class="stat"></div><div class="card txt" aria-live="polite"></div><div class="card"><b>Proactive Claude</b><div class="row"><span>Morning briefing</span>${'<div class="seg bs"></div>'}</div><div class="row"><span>Remind me before events</span><div class="seg rs"></div></div></div></div>`;
 const st=$('.stat',W.body),tx=$('.txt',W.body),go=$('.go',W.body);
 const drawSeg=()=>{$('.bs',W.body).innerHTML=[['off','Off'],['ask','Ask me'],['auto','Automatic']].map(([v,l])=>`<button data-b="${v}" class="${settings.brief===v?'on':''}">${l}</button>`).join('');$('.rs',W.body).innerHTML=[[0,'Off'],[5,'5 min'],[10,'10 min'],[30,'30 min']].map(([v,l])=>`<button data-r="${v}" class="${+settings.remind===v?'on':''}">${l}</button>`).join('')};
 const draw=()=>{const t=today(),ts=all('task').filter(x=>!x.done),ev=calEvents().filter(e=>e.date===t),w=S.items.get('weather');
  $('.hd2',W.body).textContent=new Date().toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});$('.gr',W.body).textContent=greet()||'Your day';
  st.innerHTML=`<button data-o="tasks"><span class="mut">Tasks due</span><b>${ts.filter(x=>x.due&&x.due<=t).length}</b><span class="mut" style="font-size:13px">${ts.length} open</span></button><button data-o="cal"><span class="mut">Events today</span><b>${ev.length}</b><span class="mut" style="font-size:13px">${esc(ev.sort(evSort)[0]?(ev[0].time||'All day')+' '+ev[0].title:'Nothing planned')}</span></button><button data-o="mail"><span class="mut">Unread mail</span><b>${MAIL.loaded?MAIL.unread:'–'}</b><span class="mut" style="font-size:13px">${MAIL.loaded?'in your inbox':'open Mail to check'}</span></button><button data-o="weather"><span class="mut">Weather</span><b>${w?.now?Math.round(settings.units==='F'?w.now.f:w.now.c)+'°':'–'}</b><span class="mut" style="font-size:13px">${esc(w?.place||'set a city in Weather')}</span></button>`;
  const b=S.items.get('brief');go.disabled=busy;go.textContent=busy?'Working…':b?.day===t?'↻ Refresh':'✦ Make my briefing';
  tx.innerHTML=err?`<p>${esc(err)}</p>`:busy?'<p class="mut">Claude is looking at your tasks, calendar, mail and weather…</p>':b?.day===t?mdRender(b.text):'<p class="mut">Your briefing pulls together today\'s tasks, events, unread email and weather, then suggests where to start.</p>';drawSeg()};
 const make=async()=>{if(busy)return;busy=true;err='';draw();
  try{facts=await briefFacts();const text=await claudeText(`Write ${facts.name?facts.name+"'s":'my'} morning briefing for ${facts.date} from these facts. Markdown, under 180 words: a one-line greeting, a "Today" list (events and what is due), "Inbox" (only if there is unread email worth a look), "Weather" (if known), and end with "Start with:" naming the single best first thing to do and why. Be specific, no filler.\n\nFacts (JSON):\n`+JSON.stringify(facts).slice(0,12000));
   put({id:'brief',type:'brief',day:today(),text})}catch(e){err=errText(e)}busy=false;draw()};
 go.onclick=make;
 st.onclick=e=>{const b=e.target.closest('[data-o]');if(b)openApp(b.dataset.o)};
 W.body.onclick=e=>{const b=e.target.closest('[data-b],[data-r]');if(!b)return;if(b.dataset.b)settings.brief=b.dataset.b;if(b.dataset.r)settings.remind=+b.dataset.r;saveSettings();draw()};
 W.ctx=()=>'Looking at the Today briefing.';W.onArgs=a=>{if(a?.auto&&S.items.get('brief')?.day!==today())make()};
 on(W,()=>{if(!busy)draw()},['task','event','weather','brief']);draw();W.onArgs(args);
}};
function smartSuggest(){const t=today(),out=[],h=new Date().getHours();const late=all('task').filter(x=>!x.done&&x.due&&x.due<t);
 if(h<12)out.push('Give me my morning briefing');if(late[0])out.push(`Help me finish "${late[0].title.slice(0,40)}"`);if(MAIL.unread)out.push(`Summarize my ${MAIL.unread} unread emails`);
 if(calEvents().some(e=>e.date===t))out.push('Plan my day around my calendar');if(all('task').filter(x=>!x.done).length>5)out.push('Which 3 tasks should I do first?');
 return out.concat(['Plan my week with 3 tasks and a Friday review','Set a 25 minute focus timer and play rain','Make it night with the Aurora wallpaper','Write a short poem and save it']).slice(0,4)}
function morningCheck(){if(settings.brief==='off'||settings.briefDay===today()||new Date().getHours()<4||LOCK.on)return;settings.briefDay=today();saveSettings();
 if(settings.brief==='auto')openApp('brief',{auto:true});else toast('Want a quick look at your day?',APPS.brief,greet()||'Good day',{label:'Make my briefing',fn:()=>openApp('brief',{auto:true})})}

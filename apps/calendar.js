// Claude OS · apps/calendar.js · App: calendar.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const evSort=(a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99'));
APPS.cal={id:'cal',name:'Calendar',icon:'cal',bg:'#e04a3a',w:640,h:600,render(W){
 let view=new Date();view.setDate(1);let sel=today();
 W.body.innerHTML=`<div class="tb" style="justify-content:space-between"><button class="btn pv" aria-label="Previous month">‹</button><strong class="ttl" style="font-size:18px"></strong><div style="display:flex;gap:6px"><button class="btn gc" aria-pressed="false">Google</button><button class="btn td">Today</button><button class="btn nx" aria-label="Next month">›</button></div></div><div class="scroll"><div class="cal"></div><div class="day"></div></div>`;
 const grid=$('.cal',W.body),day=$('.day',W.body);
 const draw=()=>{
  $('.ttl',W.body).textContent=view.toLocaleDateString([], {month:'long',year:'numeric'});
  const start=new Date(view);start.setDate(1-((view.getDay()+6)%7));
  const gs=new Date(view);gs.setDate(1-((view.getDay()+6)%7));const ge=new Date(gs);ge.setDate(gs.getDate()+42);if(settings.gcal)gcalRange(ymd(gs),ymd(ge));
  const gb=$('.gc',W.body);gb.classList.toggle('pri',!!settings.gcal);gb.setAttribute('aria-pressed',String(!!settings.gcal));gb.textContent=settings.gcal?(GCAL.busy?'Google…':'Google ✓'):'Google';gb.title=GCAL.err||'Show your Google Calendar';
  const evs=calEvents();let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="dh">${d}</div>`).join('');
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=ymd(d);const de=evs.filter(e=>e.date===k).sort(evSort);
   h+=`<button data-d="${k}" class="${d.getMonth()!==view.getMonth()?'out':''} ${k===today()?'today':''} ${k===sel?'sel':''}"><b>${d.getDate()}</b>${de.slice(0,2).map(e=>`<i>${esc(e.title)}</i>`).join('')}${de.length>2?`<i>+${de.length-2}</i>`:''}</button>`}
  grid.innerHTML=h;
  const de=evs.filter(e=>e.date===sel).sort(evSort);
  day.innerHTML=`<h4>${esc(parseYmd(sel).toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'}))}</h4><ul>${de.map(e=>`<li><span>${esc(e.time||'All day')}</span><b style="flex:1;font-weight:500">${e.g?'<span title="Google Calendar" style="color:#2f7ae5">●</span> ':''}${esc(e.title)}${e.where?` <span class="mut" style="font-weight:400">· ${esc(e.where)}</span>`:''}</b>${e.g?(e.link?`<a class="ib" href="${esc(e.link)}" target="_blank" rel="noopener">Open</a>`:''):`<button class="ib" data-del="${esc(e.id)}" aria-label="Delete">✕</button>`}</li>`).join('')||'<li class="mut">Nothing planned.</li>'}</ul>${settings.gcal&&GCAL.err?`<p class="mut" style="font-size:13px">${esc(GCAL.err)}</p>`:''}<form><input class="inp et" placeholder="New event" aria-label="Event title" style="flex:1;min-width:140px"><input class="inp em" type="time" aria-label="Time">${settings.gcal?'<select class="inp eg" aria-label="Save to"><option value="os">Claude OS</option><option value="g">Google Calendar</option></select>':''}<button class="btn pri">Add</button></form><div class="mut est" style="font-size:13px"></div>`;
 };
 grid.onclick=e=>{const b=e.target.closest('button');if(!b)return;sel=b.dataset.d;const d=parseYmd(sel);if(d.getMonth()!==view.getMonth())view=new Date(d.getFullYear(),d.getMonth(),1);draw()};
 day.onclick=e=>{const b=e.target.closest('[data-del]');if(b)remove(b.dataset.del)};
 day.onsubmit=async e=>{e.preventDefault();const t=$('.et',day).value.trim();if(!t)return;const tm=$('.em',day).value;
  if($('.eg',day)?.value==='g'){const s=$('.est',day);s.textContent='Adding to Google Calendar…';try{await gcalAdd({date:sel,time:tm,title:t});document.activeElement?.blur?.();draw();toast('Added to Google Calendar: '+t,APPS.cal)}catch(x){s.textContent=x.message}return}
  put({id:newId('e'),type:'event',date:sel,time:tm,title:t});document.activeElement?.blur?.();draw()};
 $('.gc',W.body).onclick=()=>{settings.gcal=!settings.gcal;GCAL.range='';GCAL.err='';saveSettings();draw()};
 $('.pv',W.body).onclick=()=>{view.setMonth(view.getMonth()-1);draw()};
 $('.nx',W.body).onclick=()=>{view.setMonth(view.getMonth()+1);draw()};
 $('.td',W.body).onclick=()=>{view=new Date();view.setDate(1);sel=today();draw()};
 on(W,()=>{if(!day.contains(document.activeElement))draw()},['event']);draw();
}};

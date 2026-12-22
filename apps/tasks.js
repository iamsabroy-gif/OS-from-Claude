// Claude OS · apps/tasks.js · App: tasks.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
APPS.tasks={id:'tasks',name:'Tasks',icon:'tasks',bg:'#d6416b',w:480,h:540,render(W){
 W.body.innerHTML=`<form class="tb"><input class="inp nt" placeholder="Add a task" aria-label="New task" style="flex:1"><input type="date" class="inp nd" aria-label="Due date"><button class="btn pri">Add</button></form><div class="tb" style="justify-content:space-between"><div class="seg">${['Open','Today','Done','All'].map((x,i)=>`<button type="button" data-f="${x}" class="${i?'':'on'}">${x}</button>`).join('')}</div><button class="btn plan" type="button">✦ Plan my day</button></div><div class="scroll"><ul class="tasks"></ul></div>`;
 let filt='Open';const ul=$('.tasks',W.body);
 const draw=()=>{
  const t0=today();
  const ts=all('task');
  const kids=p=>ts.filter(x=>x.parent===p).sort((a,b)=>(a.created||0)-(b.created||0));
  const keep=x=>filt==='All'||(filt==='Open'&&!x.done)||(filt==='Done'&&x.done)||(filt==='Today'&&!x.done&&x.due&&x.due<=t0);
  const roots=ts.filter(x=>!x.parent||!S.items.has(x.parent)).sort((a,b)=>(a.done-b.done)||(a.due||'9').localeCompare(b.due||'9')||(a.created||0)-(b.created||0));
  const rows=[];roots.forEach(r=>{const ks=kids(r.id).filter(keep);if(keep(r)||ks.length){rows.push([r,0]);ks.forEach(k=>rows.push([k,1]))}});
  if(!rows.length){ul.innerHTML=`<li class="empty" style="display:block">${filt==='Done'?'Nothing ticked off yet.':'All clear. Add a task, or ask Claude to plan something.'}</li>`;return}
  ul.innerHTML=rows.map(([x,sub])=>`<li class="${x.done?'done':''} ${sub?'sub':''}" data-id="${esc(x.id)}"><input type="checkbox" ${x.done?'checked':''} aria-label="Done"><span class="tt">${esc(x.title)}</span>${x.due?`<span class="due ${!x.done&&x.due<t0?'late':''}">${esc(parseYmd(x.due).toLocaleDateString([], {month:'short',day:'numeric'}))}</span>`:''}${sub?'':'<button class="ib br" title="Break into steps with Claude">✦</button>'}<button class="ib dl" aria-label="Delete">✕</button></li>`).join('');
 };
 $('form',W.body).onsubmit=e=>{e.preventDefault();const v=$('.nt',W.body).value.trim();if(!v)return;put({id:newId('t'),type:'task',title:v,due:$('.nd',W.body).value,done:false,created:Date.now()});$('.nt',W.body).value='';$('.nd',W.body).value=''};
 $('.seg',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;filt=b.dataset.f;$$('.seg button',W.body).forEach(x=>x.classList.toggle('on',x===b));draw()};
 ul.onclick=async e=>{const li=e.target.closest('li[data-id]');if(!li)return;const x=S.items.get(li.dataset.id);if(!x)return;
  if(e.target.type==='checkbox')put({...x,done:e.target.checked});
  if(e.target.closest('.dl')){all('task').filter(k=>k.parent===x.id).forEach(k=>remove(k.id));remove(x.id)}
  if(e.target.closest('.br')){const b=e.target.closest('.br');b.textContent='…';b.disabled=true;
   try{const v=await askJSON(`Break this task into 3 to 6 small, concrete next steps. Answer with a JSON array of short strings.\n\nTask: ${x.title}`);
    (Array.isArray(v)?v:[]).filter(y=>typeof y==='string').slice(0,8).forEach((y,i)=>put({id:newId('t'),type:'task',title:y.slice(0,200),parent:x.id,done:false,due:'',created:Date.now()+i}))}
   catch(err){toast(errText(err),APPS.tasks);b.textContent='✦';b.disabled=false}}
 };
 $('.plan',W.body).onclick=()=>openApp('claude',{prompt:'Look at my tasks and calendar and suggest a simple plan for today. Add any tasks that are missing.'});
 on(W,draw,['task']);draw();
}};

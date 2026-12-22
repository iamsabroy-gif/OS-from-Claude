// Claude OS · apps/clock.js · App: clock.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const TIMERS=[];
const fmtDur=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+pad(m):m)+':'+pad(s%60)};
function startTimer(sec,label){const t={id:newId('tm'),label:String(label).slice(0,60),end:Date.now()+sec*1000,left:0,paused:false};TIMERS.push(t);toast(`${t.label} set for ${fmtDur(sec*1000)}.`,APPS.clock,'Timer');changed();return t}
setInterval(()=>{const n=Date.now();TIMERS.forEach(t=>{if(!t.paused&&!t.done&&n>=t.end){t.done=true;beep();toast(t.label+' is done.',APPS.clock,'Timer');changed()}});
 if(!document.hidden)$$('[data-live]').forEach(e=>e._tick?.());},500);
APPS.clock={id:'clock',name:'Clock',icon:'clock',bg:'#2b2926',w:440,h:580,render(W){
 W.body.innerHTML=`<div class="scroll" data-live><div class="clk"><div class="big"></div><div class="mut dt"></div></div>
 <div class="tb" style="border-top:1px solid var(--line)"><strong style="flex:1">Timers</strong>${[5,15,25].map(m=>`<button class="btn q" data-m="${m}">${m} min</button>`).join('')}</div>
 <form class="tb" style="border:0"><input class="inp tm" type="number" min="1" max="600" value="10" aria-label="Minutes" style="width:80px"><input class="inp tl" placeholder="Label" aria-label="Label" style="flex:1"><button class="btn pri">Start</button></form>
 <div class="timers"></div>
 <div class="tb" style="border-top:1px solid var(--line)"><strong style="flex:1">Stopwatch</strong><b class="swt" style="font-size:22px;font-variant-numeric:tabular-nums">0:00.0</b><button class="btn ss">Start</button><button class="btn sr">Reset</button></div></div>`;
 const live=$('[data-live]',W.body),tl=$('.timers',W.body);let sw={run:false,acc:0,t0:0};
 const drawT=()=>{tl.innerHTML=TIMERS.map(t=>`<div class="timer" data-id="${t.id}"><b>${t.done?'Done':fmtDur(t.paused?t.left:t.end-Date.now())}</b><span>${esc(t.label)}</span>${t.done?'':`<button class="ib pz">${t.paused?'Resume':'Pause'}</button>`}<button class="ib x" aria-label="Remove">✕</button></div>`).join('')||'<div class="mut" style="padding:4px 2px">No timers running.</div>'};
 live._tick=()=>{const d=new Date();$('.big',W.body).textContent=d.toLocaleTimeString([], tOpt({hour:'numeric',minute:'2-digit',second:'2-digit'}));$('.dt',W.body).textContent=d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});
  $$('.timer',tl).forEach(r=>{const t=TIMERS.find(x=>x.id===r.dataset.id);if(t&&!t.done&&!t.paused)$('b',r).textContent=fmtDur(t.end-Date.now())})};
 const swTick=()=>{const ms=sw.acc+(sw.run?performance.now()-sw.t0:0);$('.swt',W.body).textContent=Math.floor(ms/60000)+':'+pad(Math.floor(ms/1000)%60)+'.'+Math.floor(ms/100)%10;if(sw.run)requestAnimationFrame(swTick)};
 $('.ss',W.body).onclick=e=>{if(sw.run){sw.acc+=performance.now()-sw.t0;sw.run=false;e.currentTarget.textContent='Start'}else{sw.t0=performance.now();sw.run=true;e.currentTarget.textContent='Pause';swTick()}};
 $('.sr',W.body).onclick=()=>{sw={run:false,acc:0,t0:0};$('.ss',W.body).textContent='Start';swTick()};
 $('form',W.body).onsubmit=e=>{e.preventDefault();const m=+$('.tm',W.body).value;if(m>0)startTimer(m*60,$('.tl',W.body).value||'Timer')};
 W.body.addEventListener('click',e=>{const q=e.target.closest('.q');if(q)startTimer(q.dataset.m*60,q.dataset.m+' minute timer');
  const r=e.target.closest('.timer');if(!r)return;const i=TIMERS.findIndex(x=>x.id===r.dataset.id);if(i<0)return;const t=TIMERS[i];
  if(e.target.closest('.x')){TIMERS.splice(i,1);drawT()}
  if(e.target.closest('.pz')){if(t.paused){t.end=Date.now()+t.left;t.paused=false}else{t.left=t.end-Date.now();t.paused=true}drawT()}});
 on(W,drawT,[]);drawT();live._tick();
}};

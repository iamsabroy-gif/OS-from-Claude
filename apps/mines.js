// Claude OS · apps/mines.js · App: mines.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
APPS.mines={id:'mines',name:'Mines',icon:'mines',bg:'#3b3156',w:420,h:540,render(W){
 const LV={Easy:[9,9,10],Medium:[12,12,24],Hard:[14,14,40]};let lv='Easy',g,over,flagMode=false,first,t0,tick;
 W.body.innerHTML=`<div class="tb" style="justify-content:space-between"><div class="seg">${Object.keys(LV).map((k,i)=>`<button data-l="${k}" class="${i?'':'on'}">${k}</button>`).join('')}</div><button class="btn fm">⚑ Flag: off</button></div><div class="tb mut" style="justify-content:space-between;border:0"><span class="left"></span><span class="time">0s</span></div><div class="mines"><div class="grid"></div></div>`;
 const grid=$('.grid',W.body),NC=['','#2f7ae5','#1f9d6e','#e04a3a','#8a5cf6','#8f3f33','#1d7a7a','#6b675f','#6b675f'];
 const reset=()=>{const [w,h,m]=LV[lv];g={w,h,m,c:Array.from({length:w*h},()=>({m:false,o:false,f:false,n:0}))};over=false;first=true;clearInterval(tick);$('.time',W.body).textContent='0s';draw()};
 const nb=i=>{const x=i%g.w,y=(i/g.w)|0,r=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&Y>=0&&X<g.w&&Y<g.h)r.push(Y*g.w+X)}return r};
 const lay=safe=>{const ban=new Set([safe,...nb(safe)]);let k=0;while(k<g.m){const i=Math.random()*g.c.length|0;if(!g.c[i].m&&!ban.has(i)){g.c[i].m=true;k++}}g.c.forEach((c,i)=>c.n=nb(i).filter(j=>g.c[j].m).length)};
 const open=i=>{const st=[i];while(st.length){const j=st.pop(),c=g.c[j];if(c.o||c.f)continue;c.o=true;if(!c.n&&!c.m)st.push(...nb(j))}};
 const draw=()=>{grid.style.gridTemplateColumns=`repeat(${g.w},34px)`;
  grid.innerHTML=g.c.map((c,i)=>`<button data-i="${i}" class="${c.o?'o':''} ${c.o&&c.m?'b':''} ${c.f&&!c.o?'f':''}" aria-label="Cell ${i%g.w+1},${(i/g.w|0)+1}" style="color:${NC[c.n]||'inherit'}">${c.f&&!c.o?'⚑':c.o?(c.m?'✸':c.n||''):''}</button>`).join('');
  const fl=g.c.filter(c=>c.f).length;$('.left',W.body).textContent=over?(over==='win'?'You cleared it!':'Boom. Pick a level to play again.'):`${g.m-fl} mines left`};
 const act=(i,flag)=>{if(over)return;const c=g.c[i];
  if(flag){if(!c.o){c.f=!c.f;draw()}return}
  if(c.f||c.o)return;
  if(first){first=false;lay(i);t0=Date.now();tick=setInterval(()=>{$('.time',W.body).textContent=Math.floor((Date.now()-t0)/1000)+'s'},1000)}
  if(c.m){over='lose';clearInterval(tick);g.c.forEach(x=>{if(x.m)x.o=true});draw();return}
  open(i);if(g.c.every(x=>x.m||x.o)){over='win';clearInterval(tick);toast(`Cleared ${lv} in ${Math.floor((Date.now()-t0)/1000)}s.`,APPS.mines)}draw()};
 grid.onclick=e=>{const b=e.target.closest('button');if(b)act(+b.dataset.i,flagMode)};
 grid.oncontextmenu=e=>{const b=e.target.closest('button');if(b){e.preventDefault();act(+b.dataset.i,true)}};
 $('.seg',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;lv=b.dataset.l;$$('.seg button',W.body).forEach(x=>x.classList.toggle('on',x===b));reset()};
 $('.fm',W.body).onclick=e=>{flagMode=!flagMode;e.currentTarget.textContent='⚑ Flag: '+(flagMode?'on':'off')};
 W.onClose=()=>clearInterval(tick);reset();
}};

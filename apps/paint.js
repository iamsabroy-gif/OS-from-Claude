// Claude OS · apps/paint.js · App: paint.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
let paintState=null;
APPS.paint={id:'paint',name:'Paint',icon:'paint',bg:'#8a5cf6',w:720,h:540,render(W){
 const COLS=['#1c1b19','#e04a3a','#e0673a','#f5bd3f','#1f9d6e','#2f7ae5','#8a5cf6','#d6416b','#ffffff'];
 W.body.innerHTML=`<div class="tb"><div class="cols" style="display:flex;gap:6px;flex-wrap:wrap">${COLS.map((c,i)=>`<button class="sw ${i?'':'on'}" data-c="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('')}</div><input type="range" min="2" max="40" value="6" class="sz" aria-label="Brush size" style="width:90px;accent-color:var(--acc)"><button class="btn un" title="Undo (Ctrl+Z)" disabled>Undo</button><button class="btn rd" title="Redo (Ctrl+Shift+Z)" disabled>Redo</button><button class="btn cl">Clear</button><button class="btn pri ak">✦ What is it?</button></div><div class="paint"><canvas></canvas></div><div class="tb mut ans" style="border:0;border-top:1px solid var(--line);font-size:14px;min-height:40px">Draw something, then ask Claude what it is.</div>`;
 const wrap=$('.paint',W.body),cv=$('canvas',W.body),cx=cv.getContext('2d');let col=COLS[0],sized=false;const hist=undoStack(25);
 const fit=()=>{const r=wrap.getBoundingClientRect();if(!r.width||!r.height)return;const prev=sized?cv.toDataURL():paintState;const d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;cx.setTransform(d,0,0,d,0,0);cx.fillStyle='#fff';cx.fillRect(0,0,r.width,r.height);sized=true;hist.clear();btns();if(prev){const i=new Image();i.onload=()=>cx.drawImage(i,0,0,i.width/d,i.height/d);i.src=prev}};
 const ro=new ResizeObserver(fit);ro.observe(wrap);
 const grab=()=>cx.getImageData(0,0,cv.width,cv.height);
 const btns=()=>{$('.un',W.body).disabled=!hist.canUndo;$('.rd',W.body).disabled=!hist.canRedo};
 const snap=()=>{hist.push(grab());btns()};
 const keep=()=>{try{paintState=cv.toDataURL('image/png')}catch(e){}};
 let last=null;
 const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 const line=e=>{const p=pos(e);cx.strokeStyle=col;cx.lineWidth=+$('.sz',W.body).value;cx.lineCap=cx.lineJoin='round';cx.beginPath();cx.moveTo(...last);cx.lineTo(...p);cx.stroke();last=p};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);snap();last=pos(e);line(e)};
 cv.onpointermove=e=>{if(last)line(e)};
 cv.onpointerup=cv.onpointercancel=()=>{if(last){last=null;keep()}};
 $('.cols',W.body).onclick=e=>{const b=e.target.closest('button');if(!b)return;col=b.dataset.c;$$('.sw',W.body).forEach(x=>x.classList.toggle('on',x===b))};
 const step=redo=>{const x=redo?hist.redo(grab()):hist.undo(grab());if(x){cx.putImageData(x,0,0);keep()}btns();return !!x};
 $('.un',W.body).onclick=()=>step(false);$('.rd',W.body).onclick=()=>step(true);
 W.undo=a=>isTextField(a)?false:(step(false),true);W.redo=a=>isTextField(a)?false:(step(true),true);
 $('.cl',W.body).onclick=()=>{snap();cx.save();cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.restore();paintState=null};
 $('.ak',W.body).onclick=async e=>{const b=e.currentTarget,ans=$('.ans',W.body);b.disabled=true;ans.textContent='Claude is looking…';
  try{const s=await getSample();const lim=await s.limits?.();if(lim&&!lim.images)throw {message:'Claude cannot look at pictures in this view.'};
   const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
   const r=await s('This is a drawing the user just made in a paint app. Guess what it is in one friendly sentence, then give one short, fun tip to improve it.',{images:[blob],modelTier:settings.tier});
   ans.textContent=r.text.trim()}
  catch(err){ans.textContent=errText(err)}b.disabled=false};
 W.onClose=()=>{ro.disconnect();keep()};
}};

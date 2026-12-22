// Claude OS · js/motion.js · System: how windows and the dock move. Minimize to the dock, zoom, sliding desktops, dock magnification.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// Classes decide where a window is; everything here only animates between those states, so nothing waits for an animation.
const calm=()=>document.documentElement.classList.contains('rm')||document.hidden||LOCK.on;
const sideDock=()=>innerWidth>700&&(settings.dockPos==='left'||settings.dockPos==='right');
const dockBtn=id=>[...$$('#dock>:is(button,a)')].find(b=>b.dataset.dock===id);
const MOVE_EASE='cubic-bezier(.3,.7,.2,1)';

// ---------- windows ----------
function winAnim(W,frames,ms,hold){
 W.anim?.cancel();if(hold)W.el.classList.add(hold);
 const a=W.anim=W.el.animate(frames,{duration:ms,easing:MOVE_EASE});
 a.onfinish=a.oncancel=()=>{if(W.anim===a||!W.anim)W.anim=null;if(hold)W.el.classList.remove(hold)};return a}
// Shrink into the app's dock icon, or grow back out of it.
function winDock(W,out){
 if(out)W.el.classList.add('leaving');
 const r=W.el.getBoundingClientRect(),d=(dockBtn(dockKeyOf(W))?.querySelector('.ico')||$('#dock')).getBoundingClientRect();
 if(!r.width||!r.height){W.el.classList.remove('leaving');return}
 const x=d.left+d.width/2-r.left-r.width/2,y=d.top+d.height/2-r.top-r.height/2,s=Math.min(1,46/r.width),t=Math.min(1,46/r.height);
 const small={transform:`translate(${x}px,${y}px) scale(${s},${t})`,opacity:.15},full={transform:'none',opacity:1};
 const mid={transform:`translate(${x*.55}px,${y*.5}px) scale(${(1+s)*.42},${(1+t)*.5})`,opacity:1,offset:.5};
 winAnim(W,out?[full,mid,small]:[small,{...mid,offset:.4},full],out?380:320,out?'leaving':'')}
// Glide from an earlier position and size to the present one.
function winGlide(W,a){const b=W.el.getBoundingClientRect();if(calm()||innerWidth<=700||!a?.width||!b.width)return;
 if(Math.abs(a.left-b.left)+Math.abs(a.top-b.top)+Math.abs(a.width-b.width)+Math.abs(a.height-b.height)<4)return;
 winAnim(W,[{transformOrigin:'0 0',transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`},{transformOrigin:'0 0',transform:'none'}],240)}
function glide(W,fn){const a=winHidden(W)?null:W.el.getBoundingClientRect();fn();W.glided=performance.now();if(a)winGlide(W,a)}
// Called once per change of a window's classes (js/core.js watches them): was = the classes before.
function winMoved(W,was){
 const c=W.el.classList,had=k=>was.has(k),now=k=>c.contains(k);
 if(!WM.wins.has(W.key)||now('closing'))return;
 if(had('min')!==now('min')){
  if(now('min')&&W.el.contains(document.activeElement))document.activeElement.blur();
  renderDock();if(!calm()&&!now('off'))winDock(W,now('min'));return}
 if(now('min')||calm())return;
 if(had('off')!==now('off')){const w=innerWidth*(WM.dir||1),out=now('off');
  winAnim(W,out?[{transform:'none'},{transform:`translateX(${-w}px)`}]:[{transform:`translateX(${w}px)`},{transform:'none'}],320,out?'leaving':'');return}
 if(had('max')!==now('max')&&!W.dragging&&!(performance.now()-W.glided<60)){const s=W.el.style,WA=workArea();
  winGlide(W,now('max')?{left:parseFloat(s.left),top:parseFloat(s.top)+34,width:parseFloat(s.width),height:parseFloat(s.height)}:{left:WA.x,top:34,width:WA.w,height:WA.h})}
}

// ---------- dock ----------
// One hop when an app starts.
function dockBounce(id){if(calm())return;const i=dockBtn(id)?.querySelector('.ico');if(!i)return;
 const p=sideDock()?settings.dockPos:'bottom',t=n=>`translate(${p==='left'?n+'px,0':p==='right'?-n+'px,0':'0,'+-n+'px'})`;
 i.animate([{transform:t(0)},{transform:t(20),offset:.3,easing:'ease-in'},{transform:t(0),offset:.6},{transform:t(6),offset:.78,easing:'ease-in'},{transform:t(0)}],{duration:620,easing:'ease-out',composite:'add'})}
// Magnification. An icon stays under the pointer while its neighbours are pushed aside: shift(d) is the running sum of the extra size out to distance d.
const MAG={k:0,to:0,p:0,raf:0};
const MAG_R=135,MAG_A=.42;
const magScale=d=>Math.abs(d)>=MAG_R?0:MAG_A*Math.cos(Math.PI*d/2/MAG_R)**2;
const magShift=d=>{const x=Math.min(Math.abs(d),MAG_R);return Math.sign(d)*MAG_A*(x/2+MAG_R/(2*Math.PI)*Math.sin(Math.PI*x/MAG_R))};
const magOn=()=>settings.dockMag!==false&&innerWidth>700&&!calm()&&$('#dock').classList.contains('fit');
function magDraw(){const d=$('#dock'),v=sideDock(),k=MAG.k;if(!k){d.classList.remove('mag');d.style.removeProperty('--m1');d.style.removeProperty('--m2');
  for(const c of d.children){c.style.transform='';const i=c.querySelector('.ico');if(i)i.style.transform=''}return}
 d.classList.add('mag');const len=v?d.clientHeight:d.clientWidth;let near=1e9;
 for(const c of d.children){const x=(v?c.offsetTop+c.offsetHeight/2:c.offsetLeft+c.offsetWidth/2)-MAG.p,s=magShift(x)*k;
  c.style.transform=v?`translateY(${s}px)`:`translateX(${s}px)`;// Name the icon whose place the pointer is in; the one it entered may have been pushed aside since.
  if(MAG.to&&!TIP.hush&&c.tagName==='BUTTON'&&Math.abs(x)<near){near=Math.abs(x);TIP.btn=c}
  const i=c.querySelector('.ico');if(i)i.style.transform=`scale(${1+magScale(x)*k})`}
 d.style.setProperty('--m1',magShift(MAG.p)*k+'px');d.style.setProperty('--m2',magShift(len-MAG.p)*k+'px');dockTip()}
function magStep(){MAG.raf=0;const g=MAG.to-MAG.k;MAG.k=Math.abs(g)<.02?MAG.to:MAG.k+g*.32;magDraw();if(MAG.k!==MAG.to)MAG.raf=requestAnimationFrame(magStep)}
function magTo(k){MAG.to=k;if(!MAG.raf)MAG.raf=requestAnimationFrame(magStep)}
$('#dock').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;TIP.hush=false;TIP.btn=e.target.closest('#dock>:is(button,a)');
 if(!magOn()){if(MAG.k)magTo(0);dockTip();return}
 const r=$('#dock').getBoundingClientRect();MAG.p=sideDock()?e.clientY-r.top:e.clientX-r.left;magTo(1)});
$('#dock').addEventListener('pointerleave',()=>{TIP.btn=null;dockTip();magTo(0)});
// The app's name above the icon you point at, or reach with the keyboard.
const TIP={btn:null,hush:false};
function dockTip(){let t=$('#dtip');const b=TIP.btn;
 if(!b?.isConnected||$('#ctx').classList.contains('on')){t?.classList.remove('on');return}
 if(!t){t=el('div');t.id='dtip';t.setAttribute('aria-hidden','true');document.body.append(t)}
 t.textContent=b.dataset.tip||b.getAttribute('aria-label');t.classList.add('on');
 const r=(b.querySelector('.ico')||b).getBoundingClientRect(),p=sideDock()?settings.dockPos:'bottom',w=t.offsetWidth,h=t.offsetHeight;
 const x=p==='left'?r.right+12:p==='right'?r.left-w-12:r.left+r.width/2-w/2,y=p==='bottom'?r.top-h-10:r.top+r.height/2-h/2;
 t.style.transform=`translate(${Math.round(Math.max(6,Math.min(x,innerWidth-w-6)))}px,${Math.round(y)}px)`}
$('#dock').addEventListener('focusin',e=>{const b=e.target.closest('#dock>:is(button,a)');if(b?.matches(':focus-visible')){TIP.btn=b;dockTip()}});
$('#dock').addEventListener('focusout',()=>{TIP.btn=null;dockTip()});
$('#dock').addEventListener('pointerdown',()=>{TIP.btn=null;TIP.hush=true;dockTip()});
// Icons may only grow past the dock's edge when everything fits; otherwise the dock scrolls.
function dockFit(){const d=$('#dock'),l=d.lastElementChild;if(!l)return;const v=sideDock();
 d.classList.toggle('fit',v?l.offsetTop+l.offsetHeight<=innerHeight-76:l.offsetLeft+l.offsetWidth<=innerWidth-28);if(MAG.k)magDraw();else dockTip()}
addEventListener('resize',dockFit);

// Claude OS · js/accessibility.js · System: accessibility.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Accessibility ----------
function applyA11y(){
 const h=document.documentElement,c=h.classList;
 c.toggle('hc',!!settings.hc);c.toggle('fr',!!settings.focusRing);
 c.toggle('rm',settings.motion==='reduce'||(settings.motion!=='full'&&matchMedia('(prefers-reduced-motion: reduce)').matches));
 const z=[100,115,130,150].includes(+settings.textSize)?+settings.textSize:100;h.style.setProperty('--tz',z/100);c.toggle('tz',z!==100);
 if(settings.hc)c.add('lite');
 if(!$('#sr')){const s=el('div',null);s.id='sr';s.setAttribute('aria-live','polite');s.setAttribute('role','status');s.className='sr';document.body.append(s)}
}
let srT;function announce(t){if(!settings.sr)return;const s=$('#sr');if(!s)return;s.textContent='';clearTimeout(srT);srT=setTimeout(()=>{s.textContent=String(t).slice(0,300)},60)}
addEventListener('keydown',e=>{
 if(e.key!=='F6'||LOCK.on)return;e.preventDefault();
 const zones=[WM.top?.el.querySelector('.body'),$('#dock'),$('#bar')].filter(Boolean);
 const cur=zones.findIndex(z=>z.contains(document.activeElement));const next=zones[(cur+(e.shiftKey?zones.length-1:1))%zones.length];
 const f=next.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');(f||next).focus?.();
 announce(next.id==='dock'?'Dock':next.id==='bar'?'Menu bar':(WM.top?.app.name||'Window'));
});

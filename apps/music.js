// Claude OS · apps/music.js · App: music.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const MUSIC={tracks:[],i:-1,el:null,an:null};
function musicEl(){if(MUSIC.el)return MUSIC.el;const a=new Audio();a.preload='metadata';MUSIC.el=a;
 a.onended=()=>{if(MUSIC.i<MUSIC.tracks.length-1)playTrack(MUSIC.i+1);else changed()};a.onplay=a.onpause=()=>changed();
 try{const c=audio(),src=c.createMediaElementSource(a);MUSIC.an=c.createAnalyser();MUSIC.an.fftSize=64;src.connect(MUSIC.an);MUSIC.an.connect(c.destination)}catch(e){}
 return a}
function playTrack(i){const t=MUSIC.tracks[i];if(!t)return;const a=musicEl();MUSIC.i=i;a.src=t.url;a.play().catch(()=>{});changed()}
APPS.music={id:'music',name:'Music',icon:'music',bg:'#d6416b',w:520,h:600,render(W){
 W.body.innerHTML=`<div class="mus"><div class="np"><div class="art">${SVG.music}</div><b class="tn" style="font-size:18px">Nothing playing</b><div class="ctl"><button class="btn pv" aria-label="Previous">⏮</button><button class="btn pri pp" aria-label="Play or pause">▶</button><button class="btn nx" aria-label="Next">⏭</button></div><input type="range" class="sk" min="0" max="1000" value="0" aria-label="Position"><div class="mut tm" style="font-size:13px;font-variant-numeric:tabular-nums">0:00 / 0:00</div><div class="viz">${'<i></i>'.repeat(20)}</div></div><ol></ol><div class="tb" style="border-top:1px solid var(--line);border-bottom:0;justify-content:space-between"><label class="btn" style="display:inline-flex;align-items:center">Add music<input type="file" accept="audio/*" multiple hidden class="fi"></label><span class="mut" style="font-size:12px">Songs play from your computer and aren't saved, so add them again next time.</span></div></div>`;
 const ol=$('ol',W.body),a=musicEl(),sk=$('.sk',W.body);let raf,seeking=false;
 const fm=x=>isFinite(x)?Math.floor(x/60)+':'+pad(Math.floor(x%60)):'0:00';
 const draw=()=>{const t=MUSIC.tracks[MUSIC.i];$('.tn',W.body).textContent=t?t.name:'Nothing playing';$('.pp',W.body).textContent=a.paused?'▶':'⏸';
  ol.innerHTML=MUSIC.tracks.map((x,i)=>`<li><button data-i="${i}" class="${i===MUSIC.i?'on':''}"><span class="mut">${i+1}</span>${esc(x.name)}</button></li>`).join('')||'<li class="empty">Add songs from your computer, or drop them here.</li>'};
 const add=fs=>{let n=0;[...fs].forEach(f=>{if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|aac|wav|ogg|flac|opus)$/i.test(f.name))return;MUSIC.tracks.push({name:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)});n++});if(n&&MUSIC.i<0)playTrack(0);changed()};
 $('.fi',W.body).onchange=e=>{add(e.target.files);e.target.value=''};
 W.body.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});W.body.addEventListener('drop',e=>{if(e.dataTransfer.files?.length){e.preventDefault();add(e.dataTransfer.files)}});
 ol.onclick=e=>{const b=e.target.closest('button');if(b)playTrack(+b.dataset.i)};
 $('.pp',W.body).onclick=()=>{if(MUSIC.i<0){if(MUSIC.tracks.length)playTrack(0);return}audio();a.paused?a.play().catch(()=>{}):a.pause()};
 $('.pv',W.body).onclick=()=>{if(a.currentTime>3)a.currentTime=0;else if(MUSIC.i>0)playTrack(MUSIC.i-1)};
 $('.nx',W.body).onclick=()=>{if(MUSIC.i<MUSIC.tracks.length-1)playTrack(MUSIC.i+1)};
 sk.oninput=()=>{seeking=true};sk.onchange=()=>{if(isFinite(a.duration))a.currentTime=sk.value/1000*a.duration;seeking=false};
 const bars=$$('.viz i',W.body);
 const loop=()=>{if(!seeking&&isFinite(a.duration))sk.value=a.currentTime/a.duration*1000;$('.tm',W.body).textContent=fm(a.currentTime)+' / '+fm(a.duration);
  if(MUSIC.an&&!a.paused){const d=new Uint8Array(MUSIC.an.frequencyBinCount);MUSIC.an.getByteFrequencyData(d);bars.forEach((b,i)=>b.style.height=(4+d[i+1]/255*44)+'px')}else bars.forEach(b=>b.style.height='4px');
  raf=a.paused?setTimeout(()=>requestAnimationFrame(loop),400):requestAnimationFrame(loop)};
 loop();const pc=W.onClose;W.onClose=()=>{cancelAnimationFrame(raf);clearTimeout(raf);pc?.()};
 W.ctx=()=>`Music: ${MUSIC.tracks.length} songs added${MUSIC.tracks[MUSIC.i]?', now playing '+MUSIC.tracks[MUSIC.i].name+(a.paused?' (paused)':''):''}`;
 on(W,draw,[]);draw();
}};

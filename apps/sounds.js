// Claude OS · apps/sounds.js · App: sounds.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
let AC=null;const audio=()=>{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC};
const SND={on:false,master:.7,ch:{},gain:null};
const CHANNELS=[{id:'rain',name:'Rain',desc:'Soft, steady rainfall',bg:'#2f7ae5'},{id:'waves',name:'Waves',desc:'Slow surf on a beach',bg:'#1f9d6e'},{id:'hum',name:'Warm hum',desc:'A low, calm chord',bg:'#c88a12'},{id:'crickets',name:'Crickets',desc:'A summer night outside',bg:'#3b3156'}];
const MIXES={rain:{rain:.8},waves:{waves:.8},focus:{rain:.45,hum:.35},night:{crickets:.5,waves:.3,hum:.15}};
function noiseBuf(a){const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=w*.5+l*2}return b}
function makeCh(id){
 const a=audio();if(!SND.gain){SND.gain=a.createGain();SND.gain.gain.value=SND.master;SND.an=a.createAnalyser();SND.an.fftSize=64;SND.gain.connect(SND.an);SND.an.connect(a.destination)}
 const g=a.createGain();g.gain.value=0;g.connect(SND.gain);
 if(id==='rain'||id==='waves'){const s=a.createBufferSource();s.buffer=noiseBuf(a);s.loop=true;const f=a.createBiquadFilter();f.type=id==='rain'?'highpass':'lowpass';f.frequency.value=id==='rain'?900:500;s.connect(f);
  if(id==='waves'){const lfo=a.createOscillator(),lg=a.createGain(),wg=a.createGain();lfo.frequency.value=.09;lg.gain.value=.45;wg.gain.value=.55;lfo.connect(lg);lg.connect(wg.gain);f.connect(wg);wg.connect(g);lfo.start()}else f.connect(g);
  s.start()}
 if(id==='hum'){[110,164.8,220,277.2].forEach((fq,i)=>{const o=a.createOscillator(),og=a.createGain();o.type=i%2?'sine':'triangle';o.frequency.value=fq;o.detune.value=(i-1.5)*4;og.gain.value=.12;o.connect(og);og.connect(g);o.start()})}
 if(id==='crickets'){const o=a.createOscillator(),og=a.createGain(),l=a.createOscillator(),lg=a.createGain();o.frequency.value=4400;l.type='square';l.frequency.value=14;lg.gain.value=.5;og.gain.value=.5;l.connect(lg);lg.connect(og.gain);o.connect(og);
  const l2=a.createOscillator(),lg2=a.createGain(),og2=a.createGain();l2.frequency.value=.7;lg2.gain.value=.5;og2.gain.value=.5;l2.connect(lg2);lg2.connect(og2.gain);og.connect(og2);og2.connect(g);[o,l,l2].forEach(x=>x.start())}
 return {g,vol:0};
}
function setCh(id,v){const a=audio();let c=SND.ch[id];if(!c&&v>0)c=SND.ch[id]=makeCh(id);if(!c)return;c.vol=v;c.g.gain.setTargetAtTime(v*(id==='crickets'?.12:id==='hum'?.6:.5),a.currentTime,.4);SND.on=Object.values(SND.ch).some(x=>x.vol>0);refreshSounds()}
function setMaster(v){SND.master=v;if(SND.gain)SND.gain.gain.setTargetAtTime(v,audio().currentTime,.1)}
function playMix(m){const mix=MIXES[m]||{};CHANNELS.forEach(c=>setCh(c.id,mix[c.id]||0))}
function stopSounds(){CHANNELS.forEach(c=>{if(SND.ch[c.id])setCh(c.id,0)})}
const refreshSounds=()=>$$('[data-snd]').forEach(e=>e._sync?.());
APPS.sounds={id:'sounds',name:'Sounds',icon:'sounds',bg:'#1f9d6e',w:440,h:580,render(W){
 W.body.innerHTML=`<div class="snd" data-snd><div class="viz">${'<i></i>'.repeat(20)}</div><div class="chips" style="justify-content:flex-start">${Object.keys(MIXES).map(m=>`<button data-mix="${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}<button data-mix="stop">Stop</button></div>${CHANNELS.map(c=>`<label class="ch"><span class="ico" style="background-color:${c.bg}">${SVG.sounds}</span><span><b>${c.name}</b><span class="mut" style="font-size:13px">${c.desc}</span><input type="range" min="0" max="100" value="0" data-ch="${c.id}" aria-label="${c.name} volume"></span></label>`).join('')}<p class="mut" style="margin:0;font-size:13px">Every sound is generated live in your browser.</p></div>`;
 const box=$('[data-snd]',W.body);
 box._sync=()=>$$('[data-ch]',box).forEach(i=>{if(document.activeElement!==i)i.value=Math.round((SND.ch[i.dataset.ch]?.vol||0)*100)});
 box.oninput=e=>{const i=e.target.closest('[data-ch]');if(i)setCh(i.dataset.ch,i.value/100)};
 box.onclick=e=>{const b=e.target.closest('[data-mix]');if(!b)return;b.dataset.mix==='stop'?stopSounds():playMix(b.dataset.mix)};
 const bars=$$('.viz i',box);let raf,idle;const anim=()=>{if(SND.an&&SND.on){const d=new Uint8Array(SND.an.frequencyBinCount);SND.an.getByteFrequencyData(d);bars.forEach((b,i)=>b.style.height=(4+d[i+2]/255*44)+'px');raf=requestAnimationFrame(anim)}else{bars.forEach(b=>b.style.height='4px');idle=setTimeout(anim,400)}};
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)anim();
 W.onClose=()=>{cancelAnimationFrame(raf);clearTimeout(idle)};box._sync();
}};

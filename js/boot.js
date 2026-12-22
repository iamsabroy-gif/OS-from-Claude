// Claude OS · js/boot.js · Onboarding tour and start-up. Loaded last: it starts the OS.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- onboarding tour ----------
const TOUR=[
 {sel:null,title:'Welcome to Claude OS',text:'A desktop where Claude can actually do things: your files, tasks, calendar, email and more. This takes a minute.'},
 {sel:'#dock',title:'The dock',text:'Your apps live here. Right-click the desktop for more, and rearrange the dock in Settings › Appearance.'},
 {sel:'#dock button[aria-label="Claude"]',title:'Ask Claude anything',text:'Claude can plan your day, write files, reply to email, build apps and change settings. Try Agent mode for bigger goals.'},
 {sel:'#dock button[aria-label="Mail"]',title:'Mail and Calendar',text:'Connect Gmail and Google Calendar in Claude\'s settings, and they show up in Mail and Calendar. Claude can draft replies for you.'},
 {sel:'#logo',title:'Launcher',text:'Press Ctrl or Cmd + K to find any app, file, note or setting, or to ask Claude.'},
 {sel:'#ccb',title:'Control centre',text:'Quick switches for theme, sounds, do not disturb and more.'},
 {sel:'#store',title:'Everywhere you go',text:'Claude OS syncs to your Claude account, keeps working offline, and Claude remembers what matters to you. Click here to see sync and your devices.'},
 {sel:'#setb',title:'Make it yours',text:'Themes, animated wallpapers, backups, installing as a desktop app, and your login are all in Settings.'}];
let tourI=0;
function startTour(){closeMenus();closeSpot();let t=$('#tour');if(!t){t=el('div');t.id='tour';t.setAttribute('role','dialog');t.setAttribute('aria-label','Tour');t.innerHTML='<div class="hole"></div><div class="tc"><h3></h3><p></p><div class="row"><span></span><button class="btn" data-t="skip">Skip</button><button class="btn" data-t="back">Back</button><button class="btn pri" data-t="next">Next</button></div></div>';document.body.append(t);
 t.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;if(a==='skip'||(a==='next'&&tourI>=TOUR.length-1)){endTour();return}tourI+=a==='next'?1:-1;drawTour()};t.onkeydown=e=>{if(e.key==='Escape')endTour()}}
 tourI=0;t.classList.add('on');drawTour();setTimeout(()=>$('[data-t=next]',t).focus(),50)}
function drawTour(){const t=$('#tour');if(!t)return;const s=TOUR[Math.max(0,Math.min(tourI,TOUR.length-1))],h=$('.hole',t),c=$('.tc',t);const tg=s.sel&&$(s.sel);
 $('h3',c).textContent=s.title;$('p',c).textContent=s.text;$('.row span',c).textContent=(tourI+1)+' of '+TOUR.length;$('[data-t=back]',c).hidden=tourI===0;$('[data-t=next]',c).textContent=tourI>=TOUR.length-1?'Get started':'Next';
 if(tg&&tg.getBoundingClientRect().width){const r=tg.getBoundingClientRect(),p=6;Object.assign(h.style,{left:r.left-p+'px',top:r.top-p+'px',width:r.width+p*2+'px',height:r.height+p*2+'px',display:''});
  const cw=Math.min(340,innerWidth-24),below=r.bottom+16+170<innerHeight;c.style.left=Math.max(12,Math.min(innerWidth-cw-12,r.left+r.width/2-cw/2))+'px';c.style.top=(below?r.bottom+16:Math.max(12,r.top-16-c.offsetHeight))+'px'}
 else{Object.assign(h.style,{left:'50%',top:'50%',width:'1px',height:'1px'});c.style.left=Math.max(12,innerWidth/2-170)+'px';c.style.top=Math.max(12,innerHeight/2-c.offsetHeight/2)+'px'}}
function endTour(){$('#tour')?.classList.remove('on');if(!settings.toured){settings.toured=true;saveSettings();setTimeout(morningCheck,1500)}}
addEventListener('resize',()=>{if($('#tour.on'))drawTour()});

S.listeners.add(()=>{const u=driveUsage();$('#disktxt').textContent=fmtBytes(u.free)+' free'});
renderIcons.types=['file','folder'];S.listeners.add(renderIcons);S.listeners.add(renderWidgets);S.listeners.add(applyWall);
notesLoad();bellUI();initStorage();loadChat();syncUI();
// Keep the start-up picture until it is known whether to ask for a password, so the desktop is never shown first.
const boot=async()=>{const known=await Promise.race([loginLoaded,new Promise(r=>setTimeout(r,loginExpected()?20000:4000))]);
 if(known&&!settings.loginAsked&&!settings.pin)loginSetup();
 setTimeout(()=>{const b=$('#boot');b.classList.add('off');setTimeout(()=>b.remove(),600)},matchMedia('(prefers-reduced-motion: reduce)').matches?0:250);
 setTimeout(()=>trashed().filter(f=>Date.now()-f.trashed>30*864e5).forEach(f=>remove(f.id,true)),8000);
 afterLogin(()=>{if(!WM.wins.size)openApp('claude');setTimeout(()=>afterLogin(()=>{if(!settings.toured)startTour();else morningCheck()}),3000);setTimeout(remindTick,20000)})};
// Test hook: only with ?test in the address, so automated tests can reach app internals.
if(new URLSearchParams(location.search).has('test'))window.__os={APPS,WM,S};
const hot=window.claude?.hot;
if(hot){hot.snapshot(()=>({seen:chat.run.seen,chat:chat.msgs.filter(m=>m.content!=='Thinking…')}));hot.ready?hot.ready(d=>{if(d?.chat?.length){chat.msgs=d.chat;chat.run=guardNew({seen:d.seen!==false});chat.loaded=true}boot()}):boot()}else boot();

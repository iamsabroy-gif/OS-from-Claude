// Claude OS · js/login.js · System: login screen, lock screen, first-time setup, log out and restart.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// The login keeps people off the screen. It does not encrypt anything: files stay in the person's own Claude account.

// The password (or PIN) is stored as PBKDF2-SHA256 with a random salt: "pbkdf2$<iterations>$<salt hex>$<hash hex>".
// PINs set before this were one SHA-256 with a fixed salt. They still unlock, and are re-hashed the first time they do.
const PIN_ITER=310000;
const toHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const fromHex=h=>new Uint8Array((h.match(/../g)||[]).map(x=>parseInt(x,16)));
async function pinHash(pin,salt=crypto.getRandomValues(new Uint8Array(16)),iter=PIN_ITER){
 const k=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
 return 'pbkdf2$'+iter+'$'+toHex(salt)+'$'+toHex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},k,256))}
async function pinCheck(pin,stored){stored=String(stored||'');
 const m=stored.match(/^pbkdf2\$(\d+)\$([0-9a-f]+)\$[0-9a-f]+$/);
 if(m)return await pinHash(pin,fromHex(m[2]),+m[1])===stored;
 return toHex(await crypto.subtle.digest('SHA-256',enc.encode('claude-os-pin:'+pin)))===stored}

// A recovery code is shown once, when a password is set. Only its hash is kept.
const recNorm=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,'');
const recCode=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b&31]).join('').replace(/(.{4})(?=.)/g,'$1-');
async function setPassword(pw,hint){const code=recCode(),had=!!settings.pin,[pin,pinRec]=await Promise.all([pinHash(pw),pinHash(recNorm(code))]);
 Object.assign(settings,{pin,pinRec,pinHint:hint,pinKind:/^\d+$/.test(pw)?'num':'text',loginAsked:true});if(!had)settings.lockStart=true;triesClear();saveSettings();return code}
function clearPassword(){Object.assign(settings,{pin:'',pinRec:'',pinHint:'',pinKind:'',lockStart:false});saveSettings()}

// Wrong tries: after five, each one adds a longer wait. Kept in this browser so that reloading does not reset it.
const TRY_K='claude-os-tries';let tries={n:0,until:0};
try{const t=JSON.parse(localStorage.getItem(TRY_K));if(t)tries={n:+t.n||0,until:+t.until||0}}catch(e){}
const triesSave=()=>{try{localStorage.setItem(TRY_K,JSON.stringify(tries))}catch(e){}};
function triesClear(){tries={n:0,until:0};triesSave()}
function triesAdd(){tries.n++;if(tries.n>=5)tries.until=Date.now()+Math.min(900,30*2**(tries.n-5))*1000;triesSave()}
const triesWait=()=>Math.max(0,Math.min(900,Math.ceil((tries.until-Date.now())/1000)));

// The person's picture, or the first letter of their name on their colour.
function drawFace(n){const nm=(settings.name||'').trim()||'You',ph=WALL_RE.test(settings.photo||'')?settings.photo:'';
 n.textContent=ph?'':nm[0].toUpperCase();n.style.background=ph?`center/cover url("${ph}")`:/^#[0-9a-f]{6}$/i.test(settings.avatar)?settings.avatar:'var(--acc)'}
async function setPhoto(file){if(!file||!/^image\//.test(file.type)){toast('Pick a picture file.',APPS.set);return}
 try{const bm=await createImageBitmap(file),s=Math.min(bm.width,bm.height),c=document.createElement('canvas');c.width=c.height=192;
  c.getContext('2d').drawImage(bm,(bm.width-s)/2,(bm.height-s)/2,s,s,0,0,192,192);bm.close?.();settings.photo=c.toDataURL('image/jpeg',.85);saveSettings()}
 catch(e){toast('That picture could not be read.',APPS.set)}}

// ---------- the screen ----------
const lockEl=$('#lock');
const lockSay=t=>{$('.lm',lockEl).textContent=t};
function drawLock(){$$('.face').forEach(drawFace);if(!LOCK.on)return;const d=new Date();
 $('.lt',lockEl).textContent=d.toLocaleTimeString([], tOpt({hour:'numeric',minute:'2-digit'}));$('.ld',lockEl).textContent=d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});
 $('.ln',lockEl).textContent=(settings.name||'').trim()||'You'}
const lockFocus=()=>($$('input,button',lockEl).find(n=>n.type!=='file'&&n.offsetParent)||lockEl).focus();
// While it is up, nothing behind it can be seen, clicked or reached with the keyboard.
function lockGuard(on){document.documentElement.classList.toggle('locked',on);
 for(const n of document.body.children){if(n===lockEl||n.tagName==='SCRIPT')continue;if(on&&!n.inert){n.inert=true;n._lk=true}else if(!on&&n._lk){n.inert=false;n._lk=false}}}
document.addEventListener('focusin',e=>{if(LOCK.on&&!lockEl.contains(e.target))lockFocus()});
function lockNow(){if(LOCK.on)return;LOCK.on=true;$$('dialog[open]').forEach(d=>d.close());closeSpot();closeMenus();document.activeElement?.blur?.();
 lockEl.classList.add('on');lockGuard(true);lockMode('');voice.state==='listening'&&dict?.stop?.().catch(()=>{})}
// '' asks for the password, 'rec' for the recovery code.
function lockMode(m){const L=lockEl,has=!!settings.pin,rec=m==='rec',i=$('.lp',L);LOCK.mode=m;$('.lk',L).hidden=false;$('.ls',L).hidden=true;
 $('.lf',L).hidden=!has;$('.lu',L).hidden=has;i.value='';i.type=rec?'text':'password';i.inputMode=rec||settings.pinKind==='text'?'text':'numeric';i.placeholder=rec?'Recovery code':settings.pinKind==='text'?'Enter password':'Enter PIN';i.setAttribute('aria-label',i.placeholder);
 $('[data-l=hint]',L).hidden=!has||rec||!settings.pinHint;const f=$('[data-l=forgot]',L);f.hidden=!has;f.textContent=rec?'Use your password':'Forgot password?';
 lockSay(rec?'Type the code you saved when you set your password.':'');drawLock();setTimeout(()=>LOCK.on&&lockFocus(),60)}
function unlock(){LOCK.on=false;lockGuard(false);lockEl.classList.remove('on');lastAct=Date.now();const q=LOCK.after;LOCK.after=[];q.forEach(f=>f())}
// Runs now, or once the person is in.
const afterLogin=f=>{LOCK.on?LOCK.after.push(f):f()};
$('.lu',lockEl).onclick=()=>{if(!settings.pin)unlock()};
let lockBusy=false;
$('.lf',lockEl).onsubmit=async e=>{e.preventDefault();const i=$('.lp',lockEl),v=i.value,rec=LOCK.mode==='rec';if(lockBusy||!v)return;
 const waitText=()=>`Too many tries. Wait ${triesWait()>90?Math.ceil(triesWait()/60)+' minutes':triesWait()+' seconds'}.`;
 if(triesWait()){lockSay(waitText());return}
 if(rec&&!settings.pinRec){lockSay('This PIN was set before recovery codes, so it has none.');return}
 lockBusy=true;let ok=false;try{ok=await pinCheck(rec?recNorm(v):v,rec?settings.pinRec:settings.pin)}catch(x){}finally{lockBusy=false}
 if(!LOCK.on)return;i.value='';
 if(ok){triesClear();if(rec){clearPassword();LOCK.after.push(()=>passwordDialog('Your old password is gone. Choose a new one.'))}
  else if(!settings.pin.startsWith('pbkdf2$')){settings.pin=await pinHash(v);saveSettings()}
  return unlock()}
 triesAdd();const k=$('.lme',lockEl);k.classList.remove('bad');void k.offsetWidth;k.classList.add('bad');
 lockSay(triesWait()?waitText():rec?'That code is not right.':settings.pinKind==='text'?'That password is not right.':'That PIN is not right.');i.focus()};
$('.lp',lockEl).onkeyup=e=>{if(LOCK.mode==='rec')return;const c=e.getModifierState?.('CapsLock'),m=$('.lm',lockEl);if(c&&!m.textContent)lockSay('Caps Lock is on.');else if(!c&&m.textContent==='Caps Lock is on.')lockSay('')};
lockEl.addEventListener('click',e=>{const k=e.target.closest('[data-l]')?.dataset.l;if(k==='hint'){lockSay('Hint: '+settings.pinHint);$('.lp',lockEl).focus()}if(k==='forgot')lockMode(LOCK.mode==='rec'?'':'rec');if(k==='restart')restartOS()});
let lastAct=Date.now();['pointerdown','keydown','wheel'].forEach(t=>addEventListener(t,()=>{if(!LOCK.on)lastAct=Date.now()},{passive:true,capture:true}));
setInterval(()=>{if(!LOCK.on&&+settings.autolock>0&&Date.now()-lastAct>settings.autolock*60000)lockNow();if(!document.hidden)drawLock()},15000);

// ---------- choosing a password ----------
const PW_FIELDS=`<label>Password<input class="inp" type="password" data-pw autocomplete="new-password" maxlength="64"></label><label>Type it again<input class="inp" type="password" data-pw2 autocomplete="new-password" maxlength="64"></label><label>Hint <small class="mut">optional, anyone at the login screen can see it</small><input class="inp" data-hint maxlength="80" autocomplete="off"></label>`;
function pwRead(d){const pw=$('[data-pw]',d).value,hint=$('[data-hint]',d).value.trim();
 if(pw.length<4)return {err:'Use at least 4 characters.'};if(pw!==$('[data-pw2]',d).value)return {err:'The two passwords do not match.'};
 if(hint.toLowerCase().includes(pw.toLowerCase()))return {err:'The hint gives the password away. Choose another.'};return {pw,hint}}
// Shows the recovery code, the only time it is ever seen.
function showRecovery(box,code,done){box.innerHTML=`<h2>Save your recovery code</h2><p class="mut">If you forget your password, this code lets you in. It is shown only this once, so keep it somewhere outside Claude OS.</p><output class="lrc">${code}</output>
  <div class="osb"><button type="button" class="btn" data-r="copy">Copy</button><button type="button" class="btn" data-r="save">Download</button><span class="sp"></span><button type="button" class="btn pri" data-r="ok">I saved it</button></div><p class="lerr" role="status"></p>`;
 box.onclick=async e=>{const k=e.target.closest('[data-r]')?.dataset.r,say=t=>{$('.lerr',box).textContent=t};
  if(k==='copy')try{await navigator.clipboard.writeText(code);say('Copied.')}catch(x){getSelection().selectAllChildren($('.lrc',box));say('Copying is blocked here. The code is selected, so copy it by hand.')}
  if(k==='save')try{say(await saveDownload('Claude OS recovery code.txt','Claude OS recovery code: '+code+'\n')?'Saved to your downloads.':'Not saved.')}catch(x){say(x.message)}
  if(k==='ok')done()};$('[data-r=ok]',box).focus()}
// Asks for the current password in a dialog. The same limit on wrong tries applies.
async function pwCurrent(d){if(!settings.pin)return '';if(triesWait())return `Too many tries. Wait ${triesWait()} seconds.`;
 if(await pinCheck($('[data-cur]',d).value,settings.pin)){triesClear();return ''}triesAdd();return 'Your current password is not right.'}
const PW_CUR='<label>Current password or PIN<input class="inp" type="password" data-cur autocomplete="current-password" maxlength="64"></label>';
function passwordDialog(note=''){const has=!!settings.pin,d=osDialog(has?'Change password':'Set a password',`<form class="lform"><h2>${has?'Change password':'Set a password'}</h2>${note?`<p>${esc(note)}</p>`:''}${has?PW_CUR:''}${PW_FIELDS}<p class="lerr" role="alert"></p>
  <div class="osb"><button type="button" class="btn" data-a="no">Cancel</button><span class="sp"></span><button class="btn pri">Save</button></div></form>`),f=$('form',d);let busy=false;
 $('[data-a=no]',d).onclick=()=>d.close();$('input',d).focus();
 f.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const r=pwRead(d),err=r.err||await pwCurrent(d);if(err){$('.lerr',d).textContent=err;busy=false;return}
  const code=await setPassword(r.pw,r.hint),box=el('div','lform');f.replaceWith(box);showRecovery(box,code,()=>{d.close();toast('Password saved.',APPS.set)})}}
function removePassword(){const d=osDialog('Remove password',`<form class="lform"><h2>Remove password</h2><p>Anyone who opens Claude OS on this account's devices will get straight in.</p>${PW_CUR}<p class="lerr" role="alert"></p><div class="osb"><button type="button" class="btn" data-a="no">Cancel</button><span class="sp"></span><button class="btn pri">Remove</button></div></form>`);let busy=false;
 $('[data-a=no]',d).onclick=()=>d.close();$('input',d).focus();
 $('form',d).onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const err=await pwCurrent(d);busy=false;if(err){$('.lerr',d).textContent=err;return}clearPassword();d.close();toast('Password removed.',APPS.set)}}

// ---------- first-time setup ----------
function loginSetup(){lockNow();const s=$('.ls',lockEl);$('.lk',lockEl).hidden=true;s.hidden=false;
 s.innerHTML=`<form class="lform"><h2>Set up your login</h2><p class="mut">You will see your name and picture, and type your password, each time Claude OS opens.</p>
  <div class="lwho"><span class="face" aria-hidden="true"></span><label class="btn">Choose a picture…<input type="file" accept="image/*" data-photo hidden></label></div>
  <label>Your name<input class="inp" data-nm maxlength="40" autocomplete="off" value="${esc(settings.name)}"></label>${PW_FIELDS}
  <p class="mut">This keeps people off your screen. It does not encrypt your files.</p><p class="lerr" role="alert"></p>
  <div class="osb"><button type="button" class="btn" data-a="skip">Skip for now</button><span class="sp"></span><button class="btn pri">Create login</button></div></form>`;
 const f=$('form',s),name=()=>{settings.name=$('[data-nm]',s).value.trim().slice(0,40)},end=()=>{s.innerHTML='';s.onclick=null;s.hidden=true;$('.lk',lockEl).hidden=false;unlock()};let busy=false;
 drawLock();setTimeout(()=>$('[data-nm]',s)?.focus(),80);
 $('[data-nm]',s).oninput=()=>{name();drawLock()};$('[data-photo]',s).onchange=async e=>{await setPhoto(e.target.files[0]);drawLock()};
 $('[data-a=skip]',s).onclick=()=>{if(busy)return;name();settings.loginAsked=true;saveSettings();end()};
 f.onsubmit=async e=>{e.preventDefault();if(busy)return;const r=pwRead(s);if(r.err){$('.lerr',s).textContent=r.err;return}busy=true;name();showRecovery(s,await setPassword(r.pw,r.hint),end)}}

// ---------- start, log out, restart ----------
const hasLogin=()=>!!(settings.pin&&settings.lockStart);
// Remembers, in this browser, that a login is in use, so start-up waits for the account to load instead of showing the desktop.
const LOGIN_K='claude-os-login';
const loginMark=()=>{try{hasLogin()?localStorage.setItem(LOGIN_K,'1'):localStorage.removeItem(LOGIN_K)}catch(e){}};
const loginExpected=()=>{try{return !!localStorage.getItem(LOGIN_K)}catch(e){return false}};
let loginGo;const loginLoaded=new Promise(r=>{loginGo=r});
// Called once, as soon as the settings are really known (from this browser or from the account).
function loginReady(){if(LOCK.checked)return;LOCK.checked=true;loginMark();if(hasLogin())lockNow();loginGo(true)}
function logOut(){const d=osDialog('Log out',`<h2 class="ost">Log out of Claude OS?</h2><p>Open windows will close. Your files are saved.</p><div class="osb"><button class="btn" data-a="no">Cancel</button><span class="sp"></span><button class="btn pri" data-a="ok">Log out</button></div>`);
 d.onclick=e=>{const k=e.target.closest('[data-a]')?.dataset.a;if(!k)return;d.close();if(k==='ok'){[...WM.wins.values()].forEach(closeWin);if(SND.on)stopSounds();lockNow()}};$('[data-a=ok]',d).focus()}
function restartOS(){closeMenus();const b=el('div');b.id='boot';b.innerHTML='<div><strong>Restarting…</strong><i></i></div>';document.body.append(b);
 // Saves are delayed by up to half a second, so give them time to go out.
 setTimeout(()=>location.reload(),1200)}
function userMenu(e){showCtx(e,[[(settings.name||'').trim()||'Your profile',()=>openApp('set',{page:'profile'})],null,['Lock screen',lockNow,'Ctrl Alt L'],['Log out…',logOut],['Restart',restartOS]])}
$('#ub').onclick=e=>{const r=$('#ub').getBoundingClientRect();userMenu({clientX:r.left,clientY:38})};

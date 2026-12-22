// Claude OS · js/backup.js · System: backup.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Google Drive backup ----------
const BACKUP_TYPES=['file','folder','task','event','note','chat','miniapp','photo','wallpaper','weather','memory','chatlog','doc','sheet','rule','gamestats','site'];
function backupJSON(){return JSON.stringify({app:'Claude OS',version:'2.9',at:new Date().toISOString(),settings:{...settings,pin:'',pinRec:'',pinHint:''},items:[...S.items.values()].filter(x=>!x.system&&BACKUP_TYPES.includes(x.type))})}
// The backup people keep: photos in file storage are put into it, so it can be restored anywhere.
// PDFs, videos and other big files are only in the .zip. `missed` names the photos that could not be read.
async function backupFull(){const b=JSON.parse(backupJSON()),missed=[];
 for(const x of b.items)if(x.type==='photo'&&x.asset&&!x.data)try{x.data=await photoData(x)}catch(e){missed.push(x.name||'photo')}
 return {text:JSON.stringify(b),missed}}
async function driveBackup(){const b=await backupFull(),r=await mc('Google Drive','create_file',{title:'Claude OS backup '+today()+'.json',textContent:b.text,contentMimeType:'application/json',disableConversionToGoogleType:true});
 if(r?.isError)throw {message:'Google Drive did not accept the backup.'};
 const d=mcData(r);settings.lastBackup=Date.now();saveSettings();return {name:d.title||d.name||'',url:okUrl(d.webViewLink||d.file?.webViewLink||d.alternateLink),missed:b.missed}}
// Once a week, if it was turned on in Settings. Only while Claude OS is open, as nothing runs when it is closed.
// The last try is a setting, so it syncs: another device does not repeat it, and a failed one waits a day.
const BACKUP_EVERY=7*864e5;let backingUp=false;
async function weeklyBackup(){const now=Date.now();if(!settings.autoBackup||backingUp||S.mode!=='db'||!S.synced||LOCK.on||!navigator.onLine||now-(settings.lastBackup||0)<BACKUP_EVERY||now-(settings.backupTry||0)<864e5)return;
 backingUp=true;settings.backupTry=now;saveSettings();const act={label:'Open',fn:()=>openApp('set',{page:'backup'})};
 try{const r=await driveBackup();toast('Saved to Google Drive.'+missedText(r.missed),APPS.set,'Weekly backup',act)}catch(e){toast('It did not work: '+(e?.message||'unknown problem')+' It tries again tomorrow.',APPS.set,'Weekly backup',act)}finally{backingUp=false}}
setInterval(weeklyBackup,60000);
// A photo comes back with its picture inside, unless this drive still has the stored one.
function restoredItem(x){if(x.type!=='photo'||!x.asset||!x.data)return x;const {data,asset,...r}=x;return S.items.get(x.id)?.asset===asset?{...r,asset}:{...r,data}}
function restoreBackup(text){let d;try{d=JSON.parse(text)}catch(e){throw {message:'That file is not a Claude OS backup.'}}
 if(d?.app!=='Claude OS'||!Array.isArray(d.items))throw {message:'That file is not a Claude OS backup.'};let n=0;
 d.items.forEach(x=>{if(x&&typeof x.id==='string'&&BACKUP_TYPES.includes(x.type)&&x.id.length<80){put(restoredItem(x));n++}});
 if(d.settings&&typeof d.settings==='object')['wall','acc','theme','tier','widgets','lite','remember','dock','name','avatar','speak','city','units','anim','brief','remind','gcal','lang','hc','textSize','motion','focusRing','sr','autos','ctxShare','conn','dockPos','dockSize','dockHide','dockMag','openWith','photo','dockMulti','typeSearch','clickOpen','snapDrag','cursor','bright','night','clock24','clockSecs','clockDate','deskPos','deskApps','sitesOff'].forEach(k=>{if(k in d.settings)settings[k]=d.settings[k]});saveSettings();return n}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function makeZip(entries){const parts=[],cen=[];let off=0;const d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
 const seen=new Set();for(const e of entries){let name=e.name;let i=2;while(seen.has(name)){name=e.name.replace(/(\.[^./]*)?$/,m=>` (${i})`+m);i++}seen.add(name);
  const nb=enc.encode(name),data=typeof e.data==='string'?enc.encode(e.data):e.data,crc=crc32(data);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nb.length,true);h.setUint16(28,0,true);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
  parts.push(new Uint8Array(h.buffer),nb,data);cen.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+data.length}
 const csize=cen.reduce((a,b)=>a+b.length,0);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);end.setUint32(12,csize,true);end.setUint32(16,off,true);
 return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:'application/zip'})}
const safeName=s=>String(s||'untitled').replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').trim().slice(0,100)||'untitled';
async function exportEntries(){const E=[],missed=[],bytes=async f=>new Uint8Array(await (await binBlob(f)).arrayBuffer());
 for(const f of visibleFiles().filter(f=>!f.system))try{E.push({name:'Files/'+(f.folder?safeName(folderName(f.folder))+'/':'')+safeName(f.name),data:f.bin?await bytes(f):String(f.content||'')})}catch(e){missed.push(f.name)}
 all('note').forEach(n=>E.push({name:'Notes/'+safeName(noteTitle(n))+'.md',data:String(n.body||'')}));
 const ts=all('task');if(ts.length)E.push({name:'Tasks.md',data:'# Tasks\n\n'+ts.map(t=>`- [${t.done?'x':' '}] ${t.title}${t.due?' (due '+t.due+')':''}`).join('\n')+'\n'});
 const evs=all('event');if(evs.length){const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Claude OS//EN'];evs.forEach(e=>{const d=e.date.replace(/-/g,'');ics.push('BEGIN:VEVENT','UID:'+e.id+'@claude-os',e.time?'DTSTART:'+d+'T'+e.time.replace(':','')+'00':'DTSTART;VALUE=DATE:'+d,'SUMMARY:'+String(e.title).replace(/[\\,;]/g,m=>'\\'+m).replace(/\n/g,' '),'END:VEVENT')});ics.push('END:VCALENDAR');E.push({name:'Calendar.ics',data:ics.join('\r\n')})}
 for(const p of all('photo').filter(photoSrc))try{E.push({name:'Photos/'+safeName((p.name||'photo').replace(/\.\w+$/,''))+'.jpg',data:await bytes(p)})}catch(e){missed.push(p.name)}
 all('miniapp').forEach(a=>E.push({name:'Apps/'+safeName(a.name)+'.html',data:standaloneApp(a)}));
 E.push({name:'claude-os-backup.json',data:(await backupFull()).text});E.missed=missed;return E}
const missedText=m=>m?.length?` ${m.length} could not be read and ${m.length===1?'is':'are'} missing: ${m.slice(0,3).join(', ')}${m.length>3?'…':''}.`:'';

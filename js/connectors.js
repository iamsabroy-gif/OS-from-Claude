// Claude OS · js/connectors.js · System: connectors.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Connectors for mini-apps ----------
Object.assign(MINI_PERM,{'gmail.search':'gmail','gmail.read':'gmail','calendar.list':'calendar','drive.save':'drive'});
Object.assign(MINI_PERM_TXT,{gmail:'read your Gmail',calendar:'see your Google Calendar',drive:'save files to your Google Drive'});
async function miniConn(op,a){
 if(op==='gmail.search')return (await mailList(String(a.query||'in:inbox'),Math.min(20,Math.max(1,+a.max||10)))).map(t=>({id:t.id,from:t.from,subject:t.subject,snippet:t.snippet,date:t.date,unread:t.unread}));
 if(op==='gmail.read'){const t=await mailThread(String(a.id||''));return {subject:t.subject,messages:t.msgs.map(m=>({from:m.from,date:m.date,body:String(m.body).slice(0,8000)}))}}
 if(op==='calendar.list'){const f=/^\d{4}-\d\d-\d\d$/.test(a.from||'')?a.from:today();const t=/^\d{4}-\d\d-\d\d$/.test(a.to||'')?a.to:ymd(new Date(parseYmd(f).getTime()+7*864e5));return (await gcalLoad(f,t)).map(e=>({date:e.date,time:e.time||'',title:e.title}))}
 if(op==='drive.save'){const d=mcData(await mc('Google Drive','create_file',{title:String(a.name||'From Claude OS.txt').slice(0,120),textContent:String(a.text||'').slice(0,500000),contentMimeType:'text/plain',disableConversionToGoogleType:true}));return {saved:true,link:okUrl(d.webViewLink||d.file?.webViewLink||d.alternateLink)}}
 throw new Error('Unknown request '+op)}

// Claude OS · js/mail-watch.js · System: mail-watch.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- mail watch ----------
const MAILSEEN=new Set();let mailSeeded=false;
async function mailWatch(){if(!MAIL.loaded||!navigator.onLine||document.hidden||settings.mailNotify===false)return;
 try{const l=await mailList('in:inbox is:unread newer_than:2d',15);const fresh=l.filter(t=>!MAILSEEN.has(t.id));l.forEach(t=>MAILSEEN.add(t.id));
  if(mailSeeded)fresh.slice(0,3).forEach(t=>toast(`${t.from}: ${t.subject}`,APPS.mail,'New email',{label:'Read',fn:()=>openApp('mail'),go:'mail'}));mailSeeded=true;
  if(MAIL.q==='in:inbox'&&fresh.length)refreshMail()}catch(e){}}
setInterval(mailWatch,4*60000);

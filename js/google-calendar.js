// Claude OS · js/google-calendar.js · System: google-calendar.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Google Calendar ----------
var GCAL={ev:[],range:'',err:'',busy:false};
async function gcalLoad(from,to){const d=mcData(await mc('Google Calendar','list_events',{startTime:from+'T00:00:00',endTime:to+'T00:00:00',pageSize:250,orderBy:'startTime'}));
 return (Array.isArray(d.events)?d.events:[]).filter(e=>e&&e.status!=='cancelled').map(e=>{const s=String(e.start?.dateTime||e.start?.date||'');const allDay=!e.start?.dateTime;const dt=new Date(s);
  return {id:'g:'+e.id,g:true,date:allDay?s.slice(0,10):ymd(dt),time:allDay||isNaN(dt)?'':pad(dt.getHours())+':'+pad(dt.getMinutes()),title:String(e.summary||'(busy)').slice(0,200),where:String(e.location||'').slice(0,200),link:okUrl(e.htmlLink)}}).filter(e=>/^\d{4}-\d\d-\d\d$/.test(e.date))}
async function gcalRange(from,to,force){const k=from+'/'+to;if(!force&&(GCAL.range===k||GCAL.busy))return;GCAL.busy=true;GCAL.range=k;GCAL.err='';
 try{GCAL.ev=await gcalLoad(from,to)}catch(e){GCAL.err=e.message;GCAL.ev=[]}GCAL.busy=false;changed()}
async function gcalAdd({date,time,title}){let o;if(/^\d\d:\d\d$/.test(time||'')){const s=new Date(date+'T'+time+':00'),e=new Date(s.getTime()+3600e3);o={summary:title,startTime:fmtLocal(s),endTime:fmtLocal(e)}}
 else{const n=parseYmd(date);n.setDate(n.getDate()+1);o={summary:title,startTime:date+'T00:00:00',endTime:ymd(n)+'T00:00:00',allDay:true}}
 const r=mcData(await mc('Google Calendar','create_event',o));GCAL.range='';return r}
const calEvents=()=>all('event').concat(settings.gcal?GCAL.ev:[]);

// Claude OS · js/helpers.js · System: helpers.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const deEnt=s=>{const t=document.createElement('textarea');t.innerHTML=String(s??'');return t.value};
const okUrl=u=>/^https:\/\//.test(String(u||''))?String(u):'';
const EMAIL_RE=/^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]+$/;
const fmtLocal=d=>`${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
function mcpErr(e,label){const c=e?.code;return {code:c||'error',message:c==='server_not_connected'||c==='server_not_found'?`Connect ${label} under Connectors in Claude's settings to use it here.`:c==='needs_reauth'?`Sign in to ${label} again in Claude's settings, then try again.`:['not_granted','consent_required','approval_required'].includes(c)?`Allow ${label} when Claude OS asks, then try again.`:c==='rate_limited'?`${label} is busy. Try again in a minute.`:(e?.message||label+' did not answer.')}}
async function mc(server,tool,input){if(settings.conn?.[server]===false)throw {code:'off',message:(server==='Firecrawl'?'The web':server)+' is turned off in Settings › Privacy.'};if(!navigator.onLine)throw {code:'offline',message:'You are offline. '+server+' needs the internet.'};const m=await mcpP.catch(()=>null);if(!m)throw {code:'unavailable',message:`${server} works when Claude OS is open in the Claude app or on claude.ai, with your ${server} connector.`};
 try{return await m.callTool(server,tool,input)}catch(e){throw mcpErr(e,server)}}
function mcData(r){if(r?.payload&&typeof r.payload==='object')return r.payload;if(r?.structuredContent&&typeof r.structuredContent==='object')return r.structuredContent;
 for(const c of r?.content||[]){const t=c?.text;if(typeof t==='string'&&/^\s*[\[{]/.test(t)){try{return JSON.parse(t)}catch(e){}}}return {}}
const dlP=window.claude?.use?.('downloads')??Promise.resolve(null);
async function saveDownload(filename,data){const d=await dlP.catch(()=>null);if(!d)throw {message:'Downloads work when Claude OS is open in the Claude app or on claude.ai.'};
 try{await d.save({filename,data});return true}catch(e){if(e?.code==='declined')return false;throw {message:e?.code==='rate_limited'?'A save is already waiting for you. Finish it first.':e?.message||'The download did not work.'}}}
const b64u=s=>{const b=enc.encode(s);let x='';for(let i=0;i<b.length;i+=0x8000)x+=String.fromCharCode(...b.subarray(i,i+0x8000));return btoa(x)};
const unb64u=s=>{const bin=atob(s);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new TextDecoder().decode(u)};

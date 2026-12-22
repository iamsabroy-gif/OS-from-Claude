// Claude OS · js/memory.js · System: memory.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Claude memory ----------
const memories=()=>all('memory').sort((a,b)=>(a.at||0)-(b.at||0));
const chatlogs=()=>all('chatlog').sort((a,b)=>(b.at||0)-(a.at||0));
function remember(text,source){text=String(text||'').trim().slice(0,300);if(!text)return null;const dup=memories().find(m=>m.text.toLowerCase()===text.toLowerCase());if(dup)return dup;
 const ms=memories();if(ms.length>=120)remove(ms[0].id);return put({id:newId('m'),type:'memory',text,at:Date.now(),source:source||'claude'})}
function archiveChat(){const msgs=chat.msgs.filter(m=>!m.t&&!m.plan&&m.content&&m.content!=='Thinking…'&&m.content!=='Working on it…');if(!msgs.some(m=>m.role==='user'))return null;
 const first=msgs.find(m=>m.role==='user');const id=chat.logId||newId('c');const prev=S.items.get(id);
 const x=put({id,type:'chatlog',title:String(first.content).replace(/\s+/g,' ').slice(0,70),at:prev?.at||Date.now(),last:Date.now(),seen:chat.run.seen,msgs:msgs.slice(-40).map(m=>({role:m.role,content:String(m.content).slice(0,2000),...(m.agent?{agent:1}:{})}))});
 const logs=chatlogs();logs.slice(40).forEach(l=>remove(l.id));return x}
function memorySys(){if(settings.memory===false)return '';const ms=memories().slice(-40),cl=chatlogs().slice(0,6);let s='';
 if(ms.length)s+='\n\nWhat you remember about the user from earlier sessions (use it naturally; never mention this list unless asked):\n'+ms.map(m=>'- '+m.text).join('\n');
 if(cl.length)s+='\n\nRecent past conversations (search them with recall_past_chats): '+cl.map(c=>`"${c.title}" (${new Date(c.at).toLocaleDateString()})`).join('; ')+'.';
 return s+'\n\nMemory: when the user shares a lasting preference or fact about themselves, their work, people or routines, call remember with one short sentence. Do not store passwords, money details, health details or one-off requests. If they ask you to forget something, call forget.'}

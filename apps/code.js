// Claude OS · apps/code.js · App: code.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
function runJS(code,ms=3000){
 return new Promise(res=>{
  const src=`const __o=[];const __f=v=>{try{return typeof v==='string'?v:JSON.stringify(v,null,2)??String(v)}catch(e){return String(v)}};console.log=console.info=console.warn=(...a)=>__o.push(a.map(__f).join(' '));console.error=(...a)=>__o.push('Error: '+a.map(__f).join(' '));self.onmessage=async e=>{try{const r=await (0,eval)('(async()=>{'+e.data+'\\n})()');if(r!==undefined)__o.push('→ '+__f(r));postMessage({out:__o.join('\\n')})}catch(err){postMessage({out:__o.join('\\n'),err:String(err)})}}`;
  let w;try{w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){return res({out:'',err:'Code cannot run in this view.'})}
  const t=setTimeout(()=>{w.terminate();res({out:'',err:`Stopped after ${ms/1000}s.`})},ms);
  w.onmessage=e=>{clearTimeout(t);w.terminate();res(e.data)};
  w.onerror=e=>{clearTimeout(t);w.terminate();res({out:'',err:e.message||'Error'});e.preventDefault()};
  w.postMessage(String(code));
 });
}
APPS.code={id:'code',name:'Code',icon:'code',bg:'#1a1917',w:720,h:540,render(W){
 W.body.innerHTML=`<form class="tb"><input class="inp q" placeholder="Describe a program and Claude writes it…" aria-label="Describe a program" style="flex:1"><button class="btn gen">✦ Write</button><div class="seg lang"><button type="button" data-l="js">JavaScript</button><button type="button" data-l="py">Python</button></div><button class="btn pri run" type="button">Run ▶</button></form><div class="code"><textarea spellcheck="false" aria-label="JavaScript code">// JavaScript runs in a sandbox. console.log to print.
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
for (const d of days) console.log(d, '█'.repeat(3 + d.charCodeAt(0) % 12));
return 'done';</textarea><pre aria-live="polite">Press Run, or Ctrl/Cmd+Enter.</pre></div>`;
 const ta=$('textarea',W.body),out=$('pre',W.body);let lang='js';const SAMPLE={js:ta.value,py:`# Python runs in your browser with Pyodide. print() to show output.\nimport statistics\ntemps = [31, 29, 33, 35, 30, 28, 32]\nfor d, t in zip(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], temps):\n    print(d, '█' * (t - 25), t)\nprint('average', round(statistics.mean(temps), 1))`};
 const langUI=()=>{$$('.lang button',W.body).forEach(b=>b.classList.toggle('on',b.dataset.l===lang));ta.setAttribute('aria-label',lang==='py'?'Python code':'JavaScript code')};langUI();
 $('.lang',W.body).onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.l===lang)return;SAMPLE[lang]=ta.value;lang=b.dataset.l;ta.value=SAMPLE[lang];out.textContent=lang==='py'?'Press Run. Python downloads once (about 10 MB), then runs offline in this session.':'Press Run, or Ctrl/Cmd+Enter.';langUI()};
 W.ctx=()=>`${lang==='py'?'Python':'JavaScript'} code in the Code app:\n${ta.value.slice(0,3000)}`;
 const run=async()=>{out.textContent=lang==='py'&&!PY.w?'Starting Python…':'Running…';const r=lang==='py'?await runPy(ta.value):await runJS(ta.value,5000);out.textContent=r.out||'';if(r.err)out.append(el('span','er',(r.out?'\n':'')+r.err));if(!r.out&&!r.err)out.textContent='(no output)'};
 $('.run',W.body).onclick=run;
 ta.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();run()}if(e.key==='Tab'){e.preventDefault();(document.execCommand('insertText',false,'  ')||ta.setRangeText('  ',ta.selectionStart,ta.selectionEnd,'end'))}};
 $('form',W.body).onsubmit=async e=>{e.preventDefault();const q=$('.q',W.body).value.trim();if(!q)return;const b=$('.gen',W.body);b.disabled=true;out.textContent='Claude is writing…';
  try{const s=await getSample();const r=await s(lang==='py'?`Write Python 3 for this request: ${q}\nIt runs in Pyodide with no network and no files; numpy and pandas can be imported. Print with print().`:`Write JavaScript for this request: ${q}\nIt runs inside an async function body in a Web Worker with no DOM and no network. Print with console.log; you may return a value. Answer with only the code, no fences, no explanation.\n\nCurrent code for context:\n${ta.value.slice(0,4000)}`,{modelTier:settings.tier});
   ta.value=r.text.replace(/^```\w*\n?|```\s*$/g,'').trim();await run()}
  catch(err){out.textContent=errText(err)}b.disabled=false};
}};

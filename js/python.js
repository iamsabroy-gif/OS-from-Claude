// Claude OS · js/python.js · System: python.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Python ----------
const PYV='314.0.8',PYURL=`https://cdn.jsdelivr.net/pyodide/v${PYV}/full/`;
const PY={w:null,ready:null,n:0,cb:new Map()};
function pyWorker(){if(PY.w)return PY.ready;const src=`let py=null,out=[];const load=(async()=>{importScripts(${JSON.stringify(PYURL+'pyodide.js')});py=await loadPyodide({indexURL:${JSON.stringify(PYURL)}});py.setStdout({batched:s=>out.push(s)});py.setStderr({batched:s=>out.push(s)});return true})();load.catch(()=>{});
self.onmessage=async e=>{const {id,code}=e.data;try{await load}catch(err){postMessage({id,err:'Python could not load. It downloads about 10 MB the first time and needs the internet.'});return}out=[];try{await py.loadPackagesFromImports(code).catch(()=>{});const r=await py.runPythonAsync(code);let v=r;try{if(r!==undefined&&r!==null&&r.toString)v=String(r);if(r?.destroy)r.destroy()}catch(x){}postMessage({id,out:out.join('\\n')+(v!==undefined&&v!==null&&v!=='None'?(out.length?'\\n':'')+'→ '+v:'')})}catch(err){postMessage({id,out:out.join('\\n'),err:String(err.message||err).split('\\n').filter(Boolean).slice(-3).join('\\n')})}};postMessage({ready:1})`;
 try{PY.w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){PY.w=null;return Promise.reject(e)}
 PY.ready=new Promise(r=>{PY.w.onmessage=e=>{if(e.data.ready){r(true);return}const f=PY.cb.get(e.data.id);if(f){PY.cb.delete(e.data.id);f(e.data)}}});
 PY.w.onerror=e=>{e.preventDefault();PY.cb.forEach(f=>f({out:'',err:'Python could not start here.'}));PY.cb.clear();PY.w?.terminate();PY.w=null};return PY.ready}
async function runPy(code,ms=60000){if(!navigator.onLine&&!PY.w)return {out:'',err:'Python needs the internet the first time it loads.'};
 try{await pyWorker()}catch(e){return {out:'',err:'Python cannot run in this view.'}}
 return new Promise(res=>{const id=++PY.n;const t=setTimeout(()=>{PY.cb.delete(id);PY.w?.terminate();PY.w=null;res({out:'',err:`Stopped after ${ms/1000}s. Python restarts on the next run.`})},ms);
  PY.cb.set(id,d=>{clearTimeout(t);res(d)});PY.w.postMessage({id,code:String(code)})})}

// ===== v2.5: connectors, desktop app, proactive Claude, sharing, backup, themes, tour =====

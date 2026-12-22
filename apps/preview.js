// Claude OS · apps/preview.js · App: preview.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Files that are not text: PDFs, video, audio and anything else ----------
// They go to the artifact's file storage (assets) when it is there, and are kept in the item itself
// as a data: URL when it is not (small files only, since they then live in the browser or the database).
const assetsP=window.claude?.use?.('assets')??Promise.resolve(null);
const BIN_MAX=30e6,binLocalMax=()=>S.mode==='db'?7e5:15e5;
const fmtSize=n=>!n&&n!==0?'':n<1024?n+' B':n<1048576?(n/1024).toFixed(n<10240?1:0)+' KB':(n/1048576).toFixed(1)+' MB';
function binKind(f){const m=f.mime||'',n=f.name||'';return /pdf/.test(m)||/\.pdf$/i.test(n)?'pdf':/^video\//.test(m)?'video':/^audio\//.test(m)?'audio':/^image\//.test(m)?'image':'other'}
function binLabel(f){const k=binKind(f),ext=(String(f.name).match(/\.(\w{1,6})$/)||[])[1];return [{pdf:'PDF',video:'Video',audio:'Audio',image:'Image'}[k]||(ext?ext.toUpperCase():'File'),fmtSize(f.size)].filter(Boolean).join(' · ')}
// A Blob from a data: URL. Photos uses it too.
function dataBlob(d,type){const s=String(d),c=s.indexOf(','),bin=atob(s.slice(c+1)),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
 return new Blob([u],{type:type||(s.slice(0,c).match(/data:([^;,]+)/)||[])[1]||'application/octet-stream'})}
const readDataURL=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f)});
async function storeBinary(file,folder=''){
 if(file.size>BIN_MAX)throw new Error(file.name+' is over 30 MB.');
 const base={id:newId(),type:'file',name:uniqueName(String(file.name).slice(0,120)),content:'',folder:folder||'',bin:true,mime:file.type||'application/octet-stream',size:file.size};
 const A=await Promise.race([assetsP,new Promise(r=>setTimeout(()=>r(null),3000))]).catch(()=>null);
 if(A){try{const a=await A.upload(file);return put({...base,asset:a.id,mime:a.contentType||base.mime})}
  catch(e){if(file.size>binLocalMax())throw new Error(e?.code==='unsupported_type'?(e.message||'That kind of file cannot be stored here.'):file.name+' could not be uploaded.')}}
 if(file.size>binLocalMax())throw new Error(`${file.name} is too big to keep here (${fmtSize(binLocalMax())} at most without file storage).`);
 return put({...base,data:await readDataURL(file)})}
async function binBlob(f){if(f.data)return dataBlob(f.data,f.mime);
 if(f.asset){const r=await fetch('/_blob/'+encodeURIComponent(f.asset));if(!r.ok)throw new Error('Could not load '+f.name+'.');return r.blob()}
 throw new Error('This file has no content.')}
// Deleting forever also frees the stored upload, unless a duplicate still points at it.
function binForget(f){if(!f?.asset)return;if([...all('file'),...all('photo')].some(x=>x.id!==f.id&&x.asset===f.asset))return;assetsP.then(A=>A?.delete(f.asset)).catch(()=>{})}

// pdf.js 4.10 (past the 2024 font-eval hole; eval is off anyway), loaded the first time a PDF is opened.
const PDFJS_URL='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';let pdfjsP=null;
const pdfjs=()=>pdfjsP||(pdfjsP=import(PDFJS_URL+'pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=PDFJS_URL+'pdf.worker.min.mjs';return m}).catch(e=>{pdfjsP=null;throw e}));

APPS.preview={id:'preview',name:'Preview',icon:'doc',bg:'#c2410c',w:760,h:600,multi:true,render(W,args){
 const B=W.body;let url=null,alive=true,obs=null;
 {const pc=W.onClose;W.onClose=()=>{alive=false;obs?.disconnect();if(url)URL.revokeObjectURL(url);pc?.()}}
 const f0=args.fileId&&S.items.get(args.fileId);
 if(!f0||!f0.bin){B.innerHTML=`<div class="empty pvempty"><p>Preview opens PDFs, videos, audio and other files you keep in Files.</p><label class="btn pri" style="display:inline-flex;align-items:center">Choose a file…<input type="file" hidden class="pvi"></label></div>`;
  $('.pvi',B).onchange=async e=>{const x=e.target.files[0];e.target.value='';if(!x)return;try{const it=await storeBinary(x,'');closeWin(W);openApp('preview',{fileId:it.id})}catch(err){toast(err.message,APPS.preview)}};return}
 const f=f0,k=binKind(f);W.title(f.name);
 B.innerHTML=`<div class="tb pvtb"><b class="pvn"></b><span class="mut pvs" style="font-size:13px"></span><span style="flex:1"></span>${k==='pdf'?`<button class="btn pvp" aria-label="Previous page">‹</button><span class="mut pvpg" aria-live="polite" style="font-size:13px;min-width:70px;text-align:center"></span><button class="btn pvx" aria-label="Next page">›</button><button class="btn pvz" data-z="-1" aria-label="Zoom out">−</button><button class="btn pvz" data-z="1" aria-label="Zoom in">+</button>`:''}<button class="btn pvd">Download</button></div><div class="pvb scroll"><div class="empty">Loading…</div></div>`;
 $('.pvn',B).textContent=f.name;$('.pvs',B).textContent=binLabel(f);
 const body=$('.pvb',B),say=t=>{body.innerHTML='';body.append(el('div','empty',t))};
 $('.pvd',B).onclick=()=>binBlob(f).then(b=>saveDownload(f.name,b)).then(ok=>ok&&toast('Downloaded '+f.name+'.',APPS.preview)).catch(x=>toast(x.message||'Not downloaded.',APPS.preview));
 binBlob(f).then(async blob=>{if(!alive)return;
  if(k==='video'||k==='audio'||k==='image'){url=URL.createObjectURL(blob);const m=el(k==='image'?'img':k);m.src=url;if(k!=='image')m.controls=true;else m.alt=f.name;m.className='pvmedia';body.innerHTML='';body.append(m);return}
  if(k!=='pdf'){body.innerHTML='';const d=el('div','empty');if(/\.xlsx$/i.test(f.name)){const b=el('button','btn pri','Open in Sheets');b.onclick=async()=>{try{const r=await xlsxOpen(new File([blob],f.name));toast(r.note,APPS.sheets);openApp('sheets',{sheetId:r.first})}catch(x){toast(x.message||'This workbook could not be opened.',APPS.sheets)}};d.append(el('p',null,'This is an Excel workbook.'),b);body.append(d);return}
   d.append(el('p',null,'Claude OS cannot show this kind of file.'),el('p','mut','Download it to open it with an app on your device.'));if(openersFor(f).length){const b=el('button','btn pri','Open with…');b.onclick=()=>openWithDialog(f);d.append(b)}body.append(d);return}
  let lib;try{lib=await pdfjs()}catch(e){say('The PDF viewer could not load. Check your connection, or download the file.');return}
  let doc;try{doc=await lib.getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false}).promise}catch(e){say('This PDF could not be opened. It may be damaged or protected with a password.');return}
  if(!alive){doc.destroy();return}
  const n=Math.min(doc.numPages,500);let zoom=1,pages=[];const pg=$('.pvpg',B);
  const layout=async()=>{obs?.disconnect();body.innerHTML='';pages=[];const p1=await doc.getPage(1),v1=p1.getViewport({scale:1});
   const fit=Math.max(.2,(body.clientWidth-32)/v1.width)*zoom;
   obs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&!en.target.dataset.done){en.target.dataset.done=1;draw(+en.target.dataset.p,en.target)}}),{root:body,rootMargin:'400px 0px'});
   for(let i=1;i<=n;i++){const w=el('div','pvpage');w.dataset.p=i;w.style.width=Math.floor(v1.width*fit)+'px';w.style.height=Math.floor(v1.height*fit)+'px';w.setAttribute('aria-label','Page '+i);body.append(w);pages.push(w);obs.observe(w)}
   body._fit=fit;mark()};
  const draw=async(i,w)=>{try{const p=await doc.getPage(i),vp=p.getViewport({scale:body._fit}),dpr=Math.min(devicePixelRatio||1,2),c=el('canvas');
   c.width=Math.floor(vp.width*dpr);c.height=Math.floor(vp.height*dpr);c.style.width=Math.floor(vp.width)+'px';c.style.height=Math.floor(vp.height)+'px';w.style.width=c.style.width;w.style.height=c.style.height;
   await p.render({canvasContext:c.getContext('2d'),viewport:vp,transform:dpr!==1?[dpr,0,0,dpr,0,0]:null}).promise;if(alive){w.innerHTML='';w.append(c)}}catch(e){}};
  const cur=()=>{const t=body.scrollTop+body.clientHeight/3;let i=0;while(i<pages.length-1&&pages[i+1].offsetTop<=t)i++;return i};
  const mark=()=>{pg.textContent=`${cur()+1} of ${doc.numPages}`};
  body.addEventListener('scroll',mark,{passive:true});
  const goPage=i=>{const p=pages[Math.max(0,Math.min(pages.length-1,i))];if(p)body.scrollTop=p.offsetTop-8};
  $('.pvp',B).onclick=()=>goPage(cur()-1);$('.pvx',B).onclick=()=>goPage(cur()+1);
  $$('.pvz',B).forEach(b=>b.onclick=async()=>{const i=cur();zoom=Math.max(.5,Math.min(3,zoom*(b.dataset.z>0?1.25:.8)));await layout();goPage(i)});
  B.addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();goPage(cur()+1)}else if(e.key==='ArrowLeft'){e.preventDefault();goPage(cur()-1)}});
  await layout();
  if(doc.numPages>n)body.append(el('div','empty','Showing the first 500 pages. Download the file to see the rest.'));
 }).catch(e=>say(e.message||'This file could not be opened.'));
}};

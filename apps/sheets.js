// Claude OS · apps/sheets.js · App: sheets.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Sheets ----------
const SH_COLS=26,SH_ROWS=200,colName=i=>String.fromCharCode(65+i);
// "B7" -> [1,7]; null if it is not a single-letter A1 reference.
const refRC=ref=>{const m=String(ref).toUpperCase().replace(/\$/g,'').match(/^([A-Z])(\d+)$/);return m?[m[1].charCodeAt(0)-65,+m[2]]:null};
const okRef=ref=>{const p=refRC(ref);return !!p&&p[1]>=1&&p[1]<=SH_ROWS};
// Move the relative references in a formula by dc columns and dr rows, as Excel does when copying or filling. $ keeps a part fixed; quoted text is left alone.
function shiftRefs(f,dc,dr){f=String(f);if(!f.startsWith('=')||(!dc&&!dr))return f;
 return f.split(/("(?:[^"]|"")*")/).map((p,i)=>i%2?p:p.replace(/(^|[^A-Za-z0-9_.$])(\$?)([A-Za-z])(\$?)(\d+)(?![A-Za-z0-9_(])/g,(m,pre,d1,c,d2,r)=>{
  const nc=c.toUpperCase().charCodeAt(0)-65+(d1?0:dc),nr=+r+(d2?0:dr);return pre+(nc<0||nc>=SH_COLS||nr<1?'#REF!':d1+colName(nc)+d2+nr)})).join('')}
const toTSV=rows=>rows.map(r=>r.map(v=>/[\t\n\r"]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v).join('\t')).join('\n');
const sheets=()=>all('sheet').sort((a,b)=>(b.updated||0)-(a.updated||0));
function sheetEval(cells){
 const cache={},stack=new Set();
 const num=v=>v===''||v==null?0:typeof v==='number'?v:typeof v==='boolean'?+v:isFinite(+v)&&String(v).trim()!==''?+v:NaN;
 const val=ref=>{ref=ref.toUpperCase().replace(/\$/g,'');if(ref in cache)return cache[ref];if(stack.has(ref))throw new Error('#CYCLE');
  const raw=cells[ref];let v;if(raw==null||raw==='')v='';else if(String(raw)[0]==='='){stack.add(ref);try{v=evalF(String(raw).slice(1))}catch(e){v=String(e.message).startsWith('#')?e.message:'#ERROR'}stack.delete(ref)}
  else{const s=String(raw),n=Number(s.replace(/,/g,''));v=s.trim()!==''&&isFinite(n)&&/^[\s\d.,+-]+$/.test(s)?n:s}cache[ref]=v;return v};
 const range=(a,b)=>{const p=x=>{const m=x.toUpperCase().replace(/\$/g,'').match(/^([A-Z])(\d+)$/);return [m[1].charCodeAt(0)-65,+m[2]]};const [c1,r1]=p(a),[c2,r2]=p(b),o=[];
  for(let r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)for(let c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)o.push(val(colName(c)+r));return o};
 const flat=a=>a.flat(Infinity);const nums=a=>flat(a).filter(x=>x!==''&&typeof x!=='string'||(typeof x==='string'&&x.trim()!==''&&isFinite(+x))).map(num).filter(x=>!isNaN(x));
 const crit=(c)=>{const m=String(c).match(/^(<=|>=|<>|<|>|=)?(.*)$/);const op=m[1]||'=',rv=m[2],rn=+rv;return x=>{const xn=num(x);const isN=rv.trim()!==''&&isFinite(rn)&&!isNaN(xn);
  if(op==='=')return isN?xn===rn:String(x).toLowerCase()===rv.toLowerCase();if(op==='<>')return isN?xn!==rn:String(x).toLowerCase()!==rv.toLowerCase();if(!isN)return false;return op==='<'?xn<rn:op==='>'?xn>rn:op==='<='?xn<=rn:xn>=rn}};
 const FN={SUM:a=>nums(a).reduce((s,x)=>s+x,0),AVERAGE:a=>{const n=nums(a);if(!n.length)throw new Error('#DIV/0');return n.reduce((s,x)=>s+x,0)/n.length},MIN:a=>Math.min(...nums(a)),MAX:a=>Math.max(...nums(a)),
  COUNT:a=>nums(a).length,COUNTA:a=>flat(a).filter(x=>x!=='').length,ROUND:(a)=>{const [x,d=0]=a.map(num);const f=10**d;return Math.round(x*f)/f},ABS:a=>Math.abs(num(a[0])),SQRT:a=>Math.sqrt(num(a[0])),POWER:a=>num(a[0])**num(a[1]),
  PRODUCT:a=>nums(a).reduce((s,x)=>s*x,1),MEDIAN:a=>{const n=nums(a).sort((x,y)=>x-y);if(!n.length)return 0;const h=n.length>>1;return n.length%2?n[h]:(n[h-1]+n[h])/2},
  IF:a=>(a[0]===true||(typeof a[0]==='number'&&a[0]!==0)||(typeof a[0]==='string'&&a[0]!==''))?a[1]??true:a[2]??false,AND:a=>flat(a).every(Boolean),OR:a=>flat(a).some(Boolean),NOT:a=>!a[0],
  CONCAT:a=>flat(a).join(''),LEN:a=>String(a[0]??'').length,UPPER:a=>String(a[0]??'').toUpperCase(),LOWER:a=>String(a[0]??'').toLowerCase(),TODAY:()=>today(),
  SUMIF:a=>{const r=flat([a[0]]),s=a[2]!=null?flat([a[2]]):r,t=crit(a[1]);return r.reduce((acc,x,i)=>acc+(t(x)?num(s[i])||0:0),0)},COUNTIF:a=>flat([a[0]]).filter(crit(a[1])).length,
  IFERROR:a=>a[0]};
 function evalF(src){
  const toks=[];const re=/\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?)|("(?:[^"]|"")*")|(\$?[A-Za-z]\$?\d+(?::\$?[A-Za-z]\$?\d+)?)|([A-Za-z_]+)\s*(?=\()|(TRUE|FALSE)|(<=|>=|<>|[-+*/^&=<>(),%:]))/gy;let m,pos=0;
  src=src.trim();re.lastIndex=0;while(pos<src.length){re.lastIndex=pos;m=re.exec(src);if(!m||m.index!==pos&&src.slice(pos,m.index).trim())throw new Error('#ERROR');if(!m[0].trim())break;pos=re.lastIndex;
   if(m[1])toks.push({t:'n',v:+m[1]});else if(m[2])toks.push({t:'s',v:m[2].slice(1,-1).replace(/""/g,'"')});else if(m[3])toks.push({t:'r',v:m[3]});else if(m[4])toks.push({t:'f',v:m[4].toUpperCase()});else if(m[5])toks.push({t:'b',v:m[5].toUpperCase()==='TRUE'});else toks.push({t:'o',v:m[6]})}
  let i=0;const pk=()=>toks[i],nx=()=>toks[i++];const isO=v=>pk()?.t==='o'&&pk().v===v;
  const PREC={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
  const prim=()=>{const k=nx();if(!k)throw new Error('#ERROR');
   if(k.t==='n'||k.t==='s'||k.t==='b')return k.v;
   if(k.t==='r'){if(k.v.includes(':')){const [a,b]=k.v.split(':');return range(a,b)}const v=val(k.v);if(typeof v==='string'&&v.startsWith('#'))throw new Error(v);return v}
   if(k.t==='f'){const f=FN[k.v];if(!f)throw new Error('#NAME?');if(!isO('('))throw new Error('#ERROR');nx();
    if(k.v==='IFERROR'){let v,bad=false;const s0=i;try{v=expr(0)}catch(e){bad=true;i=s0;let d=0;while(i<toks.length){if(isO('('))d++;else if(isO(')')){if(d===0)break;d--}else if(isO(',')&&d===0)break;i++}}
     if(!isO(','))throw new Error('#ERROR');nx();const alt=expr(0);if(!isO(')'))throw new Error('#ERROR');nx();return bad||(typeof v==='string'&&/^#/.test(v))?alt:v}
    const args=[];if(!isO(')')){do{args.push(expr(0))}while(isO(',')&&nx())}if(!isO(')'))throw new Error('#ERROR');nx();return f(args)}
   if(k.t==='o'&&k.v==='('){const v=expr(0);if(!isO(')'))throw new Error('#ERROR');nx();return v}
   if(k.t==='o'&&k.v==='-')return -num(unary());if(k.t==='o'&&k.v==='+')return num(unary());throw new Error('#ERROR')};
  const unary=()=>{let v=prim();while(isO('%')){nx();v=num(v)/100}return v};
  const expr=minP=>{let l=unary();for(;;){const k=pk();if(!k||k.t!=='o'||!(k.v in PREC)||PREC[k.v]<minP)break;nx();const r=expr(PREC[k.v]+(k.v==='^'?0:1));
    const op=k.v;if(op==='&')l=String(l)+String(r);else if(['=','<>','<','>','<=','>='].includes(op)){const a=typeof l==='number'&&typeof r==='number'?[l,r]:[String(l).toLowerCase(),String(r).toLowerCase()];l=op==='='?a[0]===a[1]:op==='<>'?a[0]!==a[1]:op==='<'?a[0]<a[1]:op==='>'?a[0]>a[1]:op==='<='?a[0]<=a[1]:a[0]>=a[1]}
    else{const a=num(l),b=num(r);if(isNaN(a)||isNaN(b))throw new Error('#VALUE!');if(op==='/'&&b===0)throw new Error('#DIV/0');l=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:op==='/'?a/b:a**b}}return l};
  const v=expr(0);if(i<toks.length)throw new Error('#ERROR');if(Array.isArray(v))return v[0]??'';if(typeof v==='number'&&!isFinite(v))throw new Error('#NUM!');return v}
 return {val,evalF};
}
const shFmt=v=>typeof v==='number'?String(+v.toPrecision(10)):typeof v==='boolean'?(v?'TRUE':'FALSE'):String(v??'');
function sheetCSV(sh){const ev=sheetEval(sh.cells||{});let maxR=0,maxC=-1;Object.keys(sh.cells||{}).forEach(k=>{const m=k.match(/^([A-Z])(\d+)$/);if(m&&sh.cells[k]!==''){maxR=Math.max(maxR,+m[2]);maxC=Math.max(maxC,m[1].charCodeAt(0)-65)}});
 const rows=[];for(let r=1;r<=maxR;r++){const row=[];for(let c=0;c<=maxC;c++){const s=shFmt(ev.val(colName(c)+r));row.push(/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s)}rows.push(row.join(','))}return rows.join('\n')}
function parseCSV(t,sep=','){const rows=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"'&&f==='')q=true;else if(c===sep){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}if(f||row.length){row.push(f);rows.push(row)}return rows}
function newSheet(title,rows){const cells={};(rows||[]).slice(0,SH_ROWS).forEach((r,ri)=>(Array.isArray(r)?r:[]).slice(0,SH_COLS).forEach((v,ci)=>{if(v!==''&&v!=null)cells[colName(ci)+(ri+1)]=String(v).slice(0,500)}));return put({id:newId('h'),type:'sheet',title:String(title||'Untitled sheet').slice(0,120),cells})}
APPS.sheets={id:'sheets',name:'Sheets',icon:'sheets',bg:'#1f9d6e',w:940,h:620,render(W,args){
 let cur=args.sheetId||null,sel='A1',t=null,busy=false,armed=false,pend={};
 let selA='A1',selB='A1',drag=false,clip=null,lit=[]; // selA: active cell (where typing goes); selB: other corner of the selected range
 W.body.innerHTML=`<div class="sheets"><div class="tb"><select class="btn shp" aria-label="Sheet"></select><button class="btn shn">New sheet</button><input class="inp sht" aria-label="Sheet name" style="width:180px"><button class="btn shu" title="Undo (Ctrl+Z)" disabled>Undo</button><button class="btn shr" title="Redo (Ctrl+Shift+Z)" disabled>Redo</button><span style="flex:1"></span><label class="btn" style="cursor:pointer" title="Open an Excel (.xlsx) or CSV file">Open file<input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" class="shi" hidden></label><button class="btn histb">History</button><button class="btn she" aria-haspopup="menu">Download</button><button class="btn shd">Delete</button></div>
  <div class="tb shft" role="toolbar" aria-label="Format"><select class="btn shnf" aria-label="Number format" title="Number format">${SH_NFMT.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select><button class="btn shbb" aria-pressed="false" title="Bold (Ctrl+B)"><b>B</b></button><button class="btn shii" aria-pressed="false" title="Italic (Ctrl+I)"><i>I</i></button><select class="btn shal" aria-label="Align" title="Align"><option value="">Align: auto</option><option value="l">Left</option><option value="c">Centre</option><option value="r">Right</option></select><select class="btn shbg" aria-label="Fill colour" title="Fill colour"><option value="">No fill</option><option value="y">Yellow</option><option value="g">Green</option><option value="b">Blue</option><option value="r">Red</option><option value="n">Grey</option></select><button class="btn shcl" title="Clear formatting">Clear format</button><span style="flex:1"></span><button class="btn shfz" aria-pressed="false" title="Keep row 1 in view while scrolling">Freeze top row</button><button class="btn pri shch" aria-haspopup="menu" title="Chart the selected cells">Chart</button></div>
  <div class="tb"><b class="shc" style="min-width:42px;text-align:center">A1</b><input class="inp shf" aria-label="Cell contents" placeholder="Type a value or a formula like =SUM(B2:B9). Drag or Shift+click to select a range." style="flex:1;font-family:ui-monospace,monospace"></div>
  <form class="tb sha"><input class="inp" style="flex:1" aria-label="Ask Claude about this sheet" placeholder="✦ Ask Claude: “total column B in B12”, “add a 10% tax column”, “make a monthly budget”"><button class="btn pri">Ask</button></form><div class="mut shs" aria-live="polite" style="padding:0 12px;font-size:13px;min-height:18px"></div>
  <div class="shbody"><div class="shw"><style class="shcw"></style><table class="shg" role="grid" aria-label="Spreadsheet"><thead><tr><th></th>${Array.from({length:SH_COLS},(_,i)=>`<th scope="col">${colName(i)}<span class="shrz" data-col="${colName(i)}" title="Drag to change the width. Double-click to reset." aria-hidden="true"></span></th>`).join('')}</tr></thead><tbody>${Array.from({length:SH_ROWS},(_,r)=>`<tr><th scope="row">${r+1}</th>${Array.from({length:SH_COLS},(_,c)=>`<td><input data-c="${colName(c)}${r+1}" aria-label="${colName(c)}${r+1}"></td>`).join('')}</tr>`).join('')}</tbody></table></div><aside class="shcharts" aria-label="Charts" hidden></aside></div><div class="chtip" role="tooltip" hidden></div></div>`;
 const B=W.body,fx=$('.shf',B),st=$('.shs',B),grid=$('.shg',B);
 const sh=()=>S.items.get(cur);
 const H=new Map(),hist=()=>{if(!H.has(cur))H.set(cur,undoStack(100));return H.get(cur)};
 const ubtn=()=>{$('.shu',B).disabled=!hist().canUndo;$('.shr',B).disabled=!hist().canRedo};
 const snap=s=>({cells:s.cells||{},fmt:s.fmt||{},colW:s.colW||{},charts:s.charts||[],freeze:s.freeze||0});
 const setCells=(s,cells,fmt)=>{hist().push(snap(s));put({...s,cells,...(fmt?{fmt}:{})});ubtn()};
 const setMeta=(patch,msg)=>{const s=sh();if(!s)return;hist().push(snap(s));put({...s,...patch});ubtn();paint();if(msg)st.textContent=msg};
 const commit=(ref,v)=>{const s=sh();if(!s)return;const cells={...(s.cells||{})};v=String(v??'').slice(0,2000);if(v==='')delete cells[ref];else cells[ref]=v;if((s.cells||{})[ref]===cells[ref])return;setCells(s,cells);};
 const step=redo=>{const s=sh();if(!s)return false;const x=redo?hist().redo(snap(s)):hist().undo(snap(s));if(x){put({...s,...x});paint();const a=document.activeElement;if(a?.dataset?.c)a.value=x.cells[a.dataset.c]??'';fx.value=x.cells[sel]??'';st.textContent=redo?'Redone.':'Undone.'}ubtn();return !!x};
 const key=redo=>a=>{if(a?.dataset?.c&&B.contains(a)){if(a.value!==(sh()?.cells?.[a.dataset.c]??''))return false}else if(isTextField(a))return false;step(redo);return true};
 W.undo=key(false);W.redo=key(true);
 const BGS={y:'#fff2b3',g:'#d3f2dd',b:'#d6e6fb',r:'#fbd9d6',n:'#e7e4de'};
 const paint=()=>{const s=sh();if(!s)return;const ev=sheetEval(s.cells||{}),F=s.fmt||{};$$('input[data-c]',grid).forEach(i=>{const k=i.dataset.c,f=F[k];
   i.style.fontWeight=f?.b?'700':'';i.style.fontStyle=f?.i?'italic':'';i.style.textAlign=f?.al?{l:'left',c:'center',r:'right'}[f.al]:'';i.parentNode.style.background=f?.bg&&BGS[f.bg]?`light-dark(${BGS[f.bg]},color-mix(in srgb,${BGS[f.bg]} 22%,transparent))`:'';
   if(document.activeElement===i)return;const v=ev.val(k);i.value=f?.n==='text'?String(s.cells?.[k]??''):shNum(v,f?.n)??shFmt(v);i.classList.toggle('num',typeof v==='number'&&f?.n!=='text');i.classList.toggle('err',typeof v==='string'&&/^#[A-Z\/0!?]+$/.test(v));i.title=String(s.cells?.[k]||'').startsWith('=')?s.cells[k]:''});
  if(document.activeElement!==fx)fx.value=s.cells?.[sel]??'';
  $('.shcw',B).textContent=Object.entries(s.colW||{}).map(([c,w])=>{const i=c.charCodeAt(0)-63;return `.shg td:nth-child(${i}) input{width:${Math.max(40,Math.min(600,+w||104))}px}`}).join('\n');
  grid.classList.toggle('frz',!!s.freeze);grid.style.setProperty('--hh',grid.tHead.offsetHeight+'px');$('.shfz',B).setAttribute('aria-pressed',!!s.freeze);
  fmtUI();drawCharts()};
 // ---------- ranges: select, copy, paste, fill, clear, sort ----------
 const cellIn=ref=>$(`input[data-c="${ref}"]`,grid);
 const rect=()=>{const [c1,r1]=refRC(selA),[c2,r2]=refRC(selB);return {c1:Math.min(c1,c2),c2:Math.max(c1,c2),r1:Math.min(r1,r2),r2:Math.max(r1,r2)}};
 const multi=()=>selA!==selB;
 const eachRef=(R,fn)=>{for(let r=R.r1;r<=R.r2;r++)for(let c=R.c1;c<=R.c2;c++)fn(colName(c)+r,c,r)};
 const rangeName=R=>colName(R.c1)+R.r1+(multi()?':'+colName(R.c2)+R.r2:'');
 const stats=()=>{if(!multi()){if(/^(Sum|Count) /.test(st.textContent))st.textContent='';return}
  const ev=sheetEval(sh()?.cells||{});let n=0,sum=0,cnt=0;eachRef(rect(),k=>{const v=ev.val(k);if(v!=='')cnt++;if(typeof v==='number'){n++;sum+=v}});
  st.textContent=n?`Sum ${shFmt(sum)} · Average ${shFmt(+(sum/n).toPrecision(10))} · Count ${cnt}`:`Count ${cnt}`};
 const hl=()=>{lit.forEach(td=>td.classList.remove('rg'));lit=[];if(multi())eachRef(rect(),k=>{const td=cellIn(k)?.parentNode;if(td){td.classList.add('rg');lit.push(td)}});$('.shc',B).textContent=rangeName(rect());stats()};
 const clamp=(c,r)=>colName(Math.max(0,Math.min(SH_COLS-1,c)))+Math.max(1,Math.min(SH_ROWS,r));
 const applyCells=(fn,msg,ff)=>{const s=sh();if(!s)return;const cells={...(s.cells||{})};fn(cells);let fm=null;if(ff){fm={...(s.fmt||{})};ff(fm)}setCells(s,cells,fm);paint();const a=document.activeElement;if(a?.dataset?.c&&B.contains(a))a.value=cells[a.dataset.c]??'';fx.value=cells[sel]??'';if(msg)st.textContent=msg};
 const clearRange=()=>{const R=rect();applyCells(c=>eachRef(R,k=>{delete c[k]}),multi()?'Cleared '+rangeName(R)+'.':'')};
 const copyText=()=>{const s=sh(),ev=sheetEval(s?.cells||{}),R=rect(),vals=[],raws=[];
  for(let r=R.r1;r<=R.r2;r++){const v=[],w=[];for(let c=R.c1;c<=R.c2;c++){const k=colName(c)+r;v.push(shFmt(ev.val(k)));w.push(s?.cells?.[k]??'')}vals.push(v);raws.push(w)}
  const text=toTSV(vals),F=s?.fmt||{},fm=[];for(let r=R.r1;r<=R.r2;r++){const w=[];for(let c=R.c1;c<=R.c2;c++)w.push(F[colName(c)+r]||null);fm.push(w)}clip={text,raws,fm,c:R.c1,r:R.r1};return text};
 const pasteText=t=>{t=t.replace(/\r\n?/g,'\n').replace(/\n$/,'');const R=rect();
  // Copied from this sheet: paste the formulas, moved to the new place. From elsewhere (Excel, a web page): paste the text.
  let rows=clip&&clip.text===t?clip.raws.map((row,i)=>row.map((v,j)=>shiftRefs(v,R.c1-clip.c+0,R.r1-clip.r+0))):parseCSV(t,'\t');
  if(rows.length===1&&rows[0].length===1&&multi())rows=Array.from({length:R.r2-R.r1+1},(_,i)=>Array.from({length:R.c2-R.c1+1},(_,j)=>shiftRefs(rows[0][0],j,i)));
  const own=clip&&clip.text===t&&clip.fm;let cut=0;applyCells(c=>rows.forEach((row,i)=>row.forEach((v,j)=>{const cc=R.c1+j,rr=R.r1+i;if(cc>=SH_COLS||rr>SH_ROWS){cut++;return}const k=colName(cc)+rr;v=String(v??'').slice(0,2000);if(v==='')delete c[k];else c[k]=v})),'',own?fm=>clip.fm.forEach((row,i)=>row.forEach((f,j)=>{const cc=R.c1+j,rr=R.r1+i;if(cc>=SH_COLS||rr>SH_ROWS)return;const k=colName(cc)+rr;if(f)fm[k]=f;else delete fm[k]})):null);
  const h=Math.min(rows.length,SH_ROWS-R.r1+1),w=Math.min(Math.max(...rows.map(r=>r.length)),SH_COLS-R.c1);
  selA=colName(R.c1)+R.r1;selB=clamp(R.c1+w-1,R.r1+h-1);hl();st.textContent=`Pasted ${h*w} cell${h*w===1?'':'s'}.`+(cut?` ${cut} did not fit in the grid (${colName(SH_COLS-1)}${SH_ROWS} is the last cell).`:'')};
 const fill=dir=>{const R=rect();
  // One row (or column) selected: copy from the one above (or to the left), like Excel.
  if(dir==='down'&&R.r1===R.r2){if(R.r1>1)R.r1--;else return}if(dir==='right'&&R.c1===R.c2){if(R.c1>0)R.c1--;else return}
  applyCells(c=>eachRef(R,(k,cc,rr)=>{const src=dir==='down'?colName(cc)+R.r1:colName(R.c1)+rr;if(src===k)return;const v=c[src];if(v==null)delete c[k];else c[k]=shiftRefs(v,dir==='right'?cc-R.c1:0,dir==='down'?rr-R.r1:0)}),dir==='down'?'Filled down.':'Filled right.')};
 const sortRange=desc=>{const R=rect();if(R.r2===R.r1){st.textContent='Select two or more rows to sort.';return}
  const s=sh(),ev=sheetEval(s.cells||{}),rows=[];for(let r=R.r1;r<=R.r2;r++)rows.push({r,key:ev.val(colName(R.c1)+r)});
  const cmp=(a,b)=>{const x=a.key,y=b.key;if(x===''&&y!=='')return 1;if(y===''&&x!=='')return -1;const d=typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true,sensitivity:'base'});return desc?-d:d};
  rows.sort(cmp);applyCells(c=>{const old={...c};rows.forEach((o,i)=>{const to=R.r1+i;for(let cc=R.c1;cc<=R.c2;cc++){const k=colName(cc)+to,v=old[colName(cc)+o.r];if(v==null)delete c[k];else c[k]=shiftRefs(v,0,to-o.r)}})},`Sorted ${rangeName(R)} by column ${colName(R.c1)}, ${desc?'Z to A':'A to Z'}.`,fm=>{const old={...fm};rows.forEach((o,i)=>{const to=R.r1+i;for(let cc=R.c1;cc<=R.c2;cc++){const k=colName(cc)+to,f=old[colName(cc)+o.r];if(f)fm[k]=f;else delete fm[k]}})})};
 // ---------- formats ----------
 const fmtUI=()=>{const f=sh()?.fmt?.[selA]||{};$('.shnf',B).value=f.n||'';$('.shbb',B).setAttribute('aria-pressed',!!f.b);$('.shii',B).setAttribute('aria-pressed',!!f.i);$('.shal',B).value=f.al||'';$('.shbg',B).value=f.bg||''};
 const setFmt=(key,val,msg)=>{const s=sh();if(!s)return;const R=rect(),fm={...(s.fmt||{})};
  if(key==='b'||key==='i'){const on=!(fm[selA]?.[key]);val=on?1:0}
  eachRef(R,k=>{const f={...(fm[k]||{})};if(key==='*'){delete fm[k];return}if(val)f[key]=val;else delete f[key];if(Object.keys(f).length)fm[k]=f;else delete fm[k]});
  setMeta({fmt:fm},msg||'')};
 const back=()=>{keepSel=true;go(selA)};
 $('.shnf',B).onchange=e=>{setFmt('n',e.target.value);back()};$('.shal',B).onchange=e=>{setFmt('al',e.target.value);back()};$('.shbg',B).onchange=e=>{setFmt('bg',e.target.value);back()};
 $('.shbb',B).onclick=()=>{setFmt('b');back()};$('.shii',B).onclick=()=>{setFmt('i');back()};$('.shcl',B).onclick=()=>{setFmt('*',null,'Cleared formatting in '+rangeName(rect())+'.');back()};
 grid.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;const k=e.key.toLowerCase();if(k==='b'||k==='i'){e.preventDefault();setFmt(k)}},true);
 $('.shfz',B).onclick=()=>{const s=sh();if(s)setMeta({freeze:s.freeze?0:1},s.freeze?'Row 1 scrolls again.':'Row 1 stays in view.')};
 // Column width: drag the edge of a column letter.
 grid.addEventListener('pointerdown',e=>{const h=e.target.closest('.shrz');if(!h)return;e.preventDefault();e.stopPropagation();const c=h.dataset.col,x0=e.clientX,w0=sh()?.colW?.[c]||104,css=$('.shcw',B),base=css.textContent;h.setPointerCapture(e.pointerId);let w=w0;
  h.onpointermove=m=>{w=Math.round(Math.max(40,Math.min(600,w0+m.clientX-x0)));css.textContent=base+`\n.shg td:nth-child(${c.charCodeAt(0)-63}) input{width:${w}px}`};
  h.onpointerup=()=>{h.onpointermove=null;const s=sh();if(s&&w!==w0)setMeta({colW:{...(s.colW||{}),[c]:w}},`Column ${c} is ${w} pixels wide.`)}},true);
 grid.addEventListener('dblclick',e=>{const h=e.target.closest('.shrz');if(!h)return;const s=sh();if(!s?.colW?.[h.dataset.col])return;const cw={...s.colW};delete cw[h.dataset.col];setMeta({colW:cw},'Column '+h.dataset.col+' is back to its normal width.')});
 // ---------- charts ----------
 const side=$('.shcharts',B),tip=$('.chtip',B);
 const okRange=r=>/^[A-Z]\d{1,3}:[A-Z]\d{1,3}$/.test(r);
 const rngRC=r=>{const [a,b]=r.split(':'),[c1,r1]=refRC(a),[c2,r2]=refRC(b);return {c1:Math.min(c1,c2),c2:Math.max(c1,c2),r1:Math.min(r1,r2),r2:Math.max(r1,r2)}};
 const drawCharts=()=>{if(side.contains(document.activeElement)&&document.activeElement.matches('input'))return;const s=sh(),cs=(s?.charts||[]).filter(c=>okRange(c.range));side.hidden=!cs.length;if(!cs.length){side.innerHTML='';return}
  const ev=sheetEval(s.cells||{}),F=s.fmt||{};
  side.innerHTML=cs.map(c=>`<figure class="chcard" data-ch="${esc(c.id)}"><figcaption><input class="inp cht" value="${esc(c.title||'')}" placeholder="Chart title" aria-label="Chart title"><select class="btn chty" aria-label="Chart type"><option value="bar"${c.type==='bar'?' selected':''}>Bar</option><option value="line"${c.type==='line'?' selected':''}>Line</option><option value="pie"${c.type==='pie'?' selected':''}>Pie</option></select><button class="ib chx" aria-label="Remove chart" title="Remove chart">×</button></figcaption><div class="chsvg"></div><small class="mut">Data: ${esc(c.range)} <button class="ib chsel">Select</button></small></figure>`).join('');
  cs.forEach(c=>{const R=rngRC(c.range),d=chartData(s.cells||{},R,ev),fc=R.c1+(d.labels.length&&R.c2>R.c1?1:0),nf=F[colName(fc)+(R.r1+1)]?.n||F[colName(fc)+R.r2]?.n;
   $(`[data-ch="${CSS.escape(c.id)}"] .chsvg`,side).innerHTML=chartSVG(c.type,d,320,200,v=>shNum(v,nf))+(d.dropped?`<small class="mut">Showing the first ${CH_MAX} series.</small>`:'')})};
 const addChart=type=>{const s=sh();if(!s)return;const R=rect();if(!multi()){st.textContent='Select the cells to chart first: labels in the first column, numbers next to them.';return}
  const d=chartData(s.cells||{},R,sheetEval(s.cells||{}));if(!d.series.length){st.textContent='There are no numbers in '+rangeName(R)+' to chart.';return}
  const c={id:newId('c'),type,range:colName(R.c1)+R.r1+':'+colName(R.c2)+R.r2,title:d.series.length===1?d.series[0].name:''};setMeta({charts:[...(s.charts||[]),c].slice(-6)},`Added a ${type} chart of ${c.range}.`)};
 $('.shch',B).onclick=e=>{const r=e.currentTarget.getBoundingClientRect();showCtx({clientX:r.left,clientY:r.bottom+4},[['Bar chart',()=>addChart('bar')],['Line chart',()=>addChart('line')],['Pie chart',()=>addChart('pie')]])};
 const chOf=e=>{const id=e.target.closest('[data-ch]')?.dataset.ch,s=sh();return {s,id,c:s?.charts?.find(x=>x.id===id)}};
 const chSet=(e,patch,msg)=>{const {s,id}=chOf(e);if(s)setMeta({charts:s.charts.map(x=>x.id===id?{...x,...patch}:x)},msg)};
 side.addEventListener('change',e=>{if(e.target.matches('.chty'))chSet(e,{type:e.target.value});if(e.target.matches('.cht'))chSet(e,{title:e.target.value.trim().slice(0,80)})});
 side.addEventListener('click',e=>{const {s,id,c}=chOf(e);if(!c)return;if(e.target.closest('.chx'))setMeta({charts:s.charts.filter(x=>x.id!==id)},'Removed the chart. Undo brings it back.');
  if(e.target.closest('.chsel')){const R=rngRC(c.range);go(colName(R.c1)+R.r1);selB=colName(R.c2)+R.r2;hl()}});
 side.addEventListener('pointermove',e=>{const m=e.target.closest?.('[data-tip]');if(!m){tip.hidden=true;return}const r=B.getBoundingClientRect();tip.textContent=m.dataset.tip;tip.hidden=false;
  tip.style.left=Math.min(e.clientX-r.left+12,r.width-tip.offsetWidth-6)+'px';tip.style.top=Math.max(4,e.clientY-r.top-tip.offsetHeight-10)+'px'});
 side.addEventListener('pointerleave',()=>{tip.hidden=true});
 const draw=()=>{const ss=sheets();if(cur&&!S.items.has(cur))cur=null;if(!cur){cur=ss[0]?.id||newSheet('My first sheet',[['Item','Amount'],['Rent','1200'],['Food','450'],['Travel','120'],['Total','=SUM(B2:B4)']]).id}
  const s=sh();$('.shp',B).innerHTML=sheets().map(x=>`<option value="${esc(x.id)}"${x.id===cur?' selected':''}>${esc(x.title)}</option>`).join('');if(document.activeElement!==$('.sht',B))$('.sht',B).value=s.title;W.title(tr('Sheets')+' · '+s.title);paint();ubtn()};
 const go=ref=>{const i=$(`input[data-c="${ref}"]`,grid);if(i){i.focus();i.select?.()}};
 grid.addEventListener('focusin',e=>{const i=e.target.closest('input[data-c]');if(!i)return;$$('td.on',grid).forEach(x=>x.classList.remove('on'));i.parentNode.classList.add('on');sel=i.dataset.c;if(keepSel&&multi()&&cellInRect(sel))keepSel=false;else{keepSel=false;selA=selB=sel}hl();fmtUI();const raw=sh()?.cells?.[sel]??'';i.value=raw;fx.value=raw});
 grid.addEventListener('focusout',e=>{const i=e.target.closest('input[data-c]');if(!i)return;commit(i.dataset.c,i.value);setTimeout(paint,0)});
 grid.addEventListener('input',e=>{const i=e.target.closest('input[data-c]');if(i)fx.value=i.value});
 grid.addEventListener('keydown',e=>{const i0=e.target.closest('input[data-c]');if(!i0)return;
  const editing=i0.value!==(sh()?.cells?.[i0.dataset.c]??''),mod=(e.ctrlKey||e.metaKey)&&!e.altKey;
  if(e.shiftKey&&!mod&&!editing&&/^Arrow(Up|Down|Left|Right)$/.test(e.key)){e.preventDefault();const [c,r]=refRC(selB),d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];selB=clamp(c+d[0],r+d[1]);hl();cellIn(selB)?.parentNode.scrollIntoView({block:'nearest',inline:'nearest'});return}
  if(mod&&!e.shiftKey&&(e.key==='d'||e.key==='r')){e.preventDefault();commit(i0.dataset.c,i0.value);fill(e.key==='d'?'down':'right');return}
  if(e.key==='Delete'&&(multi()||!editing)){e.preventDefault();clearRange();return}
  if(e.key==='Backspace'&&multi()){e.preventDefault();clearRange();return}
  const i=i0;const m=i.dataset.c.match(/^([A-Z])(\d+)$/),c=m[1].charCodeAt(0)-65,r=+m[2];
  const mv=(dc,dr)=>{e.preventDefault();const nc=Math.max(0,Math.min(SH_COLS-1,c+dc)),nr=Math.max(1,Math.min(SH_ROWS,r+dr));commit(i.dataset.c,i.value);go(colName(nc)+nr)};
  if(e.key==='Enter')mv(0,e.shiftKey?-1:1);else if(e.key==='ArrowDown')mv(0,1);else if(e.key==='ArrowUp')mv(0,-1);else if(e.key==='Escape'){i.value=sh()?.cells?.[i.dataset.c]??'';i.blur()}
  else if((e.key==='ArrowRight'&&i.selectionStart===i.value.length)||(e.key==='ArrowLeft'&&i.selectionStart===0&&i.selectionEnd===0))mv(e.key==='ArrowRight'?1:-1,0)});
 // A right-click inside the selected range keeps the range for the menu.
 let keepSel=false;const cellInRect=k=>{const R=rect(),[c,r]=refRC(k);return c>=R.c1&&c<=R.c2&&r>=R.r1&&r<=R.r2};
 grid.addEventListener('pointerdown',e=>{if(e.button===2){const i=e.target.closest('input[data-c]');keepSel=!!i&&multi()&&cellInRect(i.dataset.c);return}if(e.button!==0)return;const th=e.target.closest('th');
  if(th){e.preventDefault();const r=th.parentNode.rowIndex,c=th.cellIndex-1;
   if(th.scope==='col'){go(colName(c)+1);selB=colName(c)+SH_ROWS}else if(th.scope==='row'){go('A'+r);selB=colName(SH_COLS-1)+r}else{go('A1');selB=colName(SH_COLS-1)+SH_ROWS}hl();return}
  const i=e.target.closest('input[data-c]');if(!i)return;
  if(e.shiftKey){e.preventDefault();selB=i.dataset.c;hl();return}
  drag=true});
 grid.addEventListener('pointerover',e=>{if(!drag)return;if(!(e.buttons&1)){drag=false;return}const i=e.target.closest('input[data-c]');if(i&&i.dataset.c!==selB){selB=i.dataset.c;hl();if(document.activeElement?.dataset?.c)document.activeElement.setSelectionRange?.(0,0)}});
 const up=()=>{drag=false};addEventListener('pointerup',up);{const pc=W.onClose;W.onClose=()=>{removeEventListener('pointerup',up);pc?.()}}
 // Copy and cut take the whole cell or range unless you have selected part of a cell's text.
 const partText=i=>i&&i.selectionStart!==i.selectionEnd&&!(i.selectionStart===0&&i.selectionEnd===i.value.length);
 const clipOp=cut=>e=>{const i=e.target.closest?.('input[data-c]');if(!i||(!multi()&&partText(i)))return;
  if(!multi())commit(i.dataset.c,i.value);e.clipboardData.setData('text/plain',copyText());e.preventDefault();
  if(cut)clearRange();st.textContent=(cut?'Cut ':'Copied ')+rangeName(rect())+'. Paste with Ctrl+V, here or in another app.'};
 grid.addEventListener('copy',clipOp(false));grid.addEventListener('cut',clipOp(true));
 grid.addEventListener('paste',e=>{const i=e.target.closest?.('input[data-c]');if(!i)return;const t=e.clipboardData.getData('text/plain');if(!t)return;
  const editing=i.value!==(sh()?.cells?.[i.dataset.c]??'');if(editing&&!multi()&&!/[\t\n]/.test(t.replace(/\r?\n$/,'')))return; // typing into a cell: a plain paste goes in the text
  e.preventDefault();pasteText(t)});
 grid.addEventListener('contextmenu',e=>{const i=e.target.closest('input[data-c]');if(!i)return;e.preventDefault();
  const R=rect(),p=refRC(i.dataset.c);if(p[0]<R.c1||p[0]>R.c2||p[1]<R.r1||p[1]>R.r2)go(i.dataset.c);
  const cp=cut=>()=>{const t=copyText();navigator.clipboard?.writeText(t).then(()=>{if(cut)clearRange();st.textContent=(cut?'Cut ':'Copied ')+rangeName(rect())+'.'}).catch(()=>{st.textContent='Copying from the menu is blocked here. Use Ctrl+C.'})};
  showCtx(e,[['Cut',cp(true)],['Copy',cp(false)],['Paste (Ctrl+V)',()=>{st.textContent='Press Ctrl+V (Cmd+V on a Mac) to paste.'}],null,['Fill down (Ctrl+D)',()=>fill('down')],['Fill right (Ctrl+R)',()=>fill('right')],['Clear (Delete)',clearRange],null,['Sort A to Z',()=>sortRange(false)],['Sort Z to A',()=>sortRange(true)]])});
 fx.oninput=()=>{const i=$(`input[data-c="${sel}"]`,grid);if(i&&document.activeElement!==i)i.value=fx.value};
 fx.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit(sel,fx.value);paint();go(sel)}};fx.onchange=()=>{commit(sel,fx.value);paint()};
 $('.shu',B).onclick=()=>step(false);$('.shr',B).onclick=()=>step(true);
 $('.shp',B).onchange=e=>{cur=e.target.value;armed=false;draw()};
 $('.shn',B).onclick=()=>{cur=newSheet('Sheet '+(sheets().length+1)).id;draw();$('.sht',B).select()};
 $('.sht',B).onchange=e=>{const s=sh();if(s){put({...s,title:e.target.value.trim().slice(0,120)||'Untitled sheet'});e.target.blur()}};
 $('.shd',B).onclick=e=>{if(!armed){armed=true;e.target.textContent='Delete sheet?';return}armed=false;e.target.textContent='Delete';const id=cur;cur=null;remove(id);draw()};
 const dl=(name,data)=>saveDownload(name,data).then(ok=>{st.textContent=ok?'Downloaded '+name+'.':'Not downloaded.'}).catch(x=>{st.textContent=x.message});
 const fname=s=>s.title.replace(/[\\/:*?"<>|]/g,' ').trim()||'Sheet';
 $('.she',B).onclick=e=>{const s=sh();if(!s)return;const r=e.currentTarget.getBoundingClientRect();
  showCtx({clientX:r.left,clientY:r.bottom+4},[['Excel workbook (.xlsx)',()=>dl(fname(s)+'.xlsx',xlsxWrite([s]))],...(sheets().length>1?[['Excel, all '+sheets().length+' sheets (.xlsx)',()=>dl('Sheets.xlsx',xlsxWrite(sheets().slice().reverse()))]]:[]),['CSV, values only (.csv)',()=>dl(fname(s)+'.csv',sheetCSV(s))]])};
 $('.shi',B).onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  if(/\.xlsx$/i.test(f.name)||f.type.includes('spreadsheetml')){if(f.size>10e6){st.textContent='That workbook is too big (10 MB at most).';return}
   st.textContent='Opening '+f.name+'…';try{const r=await xlsxOpen(f);cur=r.first;draw();st.textContent=r.note}catch(x){st.textContent=x.message||'That file could not be opened.'}return}
  if(f.size>500000){st.textContent='That file is too big (500 KB at most).';return}f.text().then(tx=>{const s=newSheet(f.name.replace(/\.csv$/i,''),parseCSV(tx));cur=s.id;draw();st.textContent='Opened '+f.name+'.'})};
 $('.sha',B).onsubmit=async e=>{e.preventDefault();const inp=$('input',e.target),q=inp.value.trim(),s=sh();if(!q||!s||busy)return;busy=true;st.textContent='Claude is working on the sheet…';
  try{const ev=sheetEval(s.cells||{});const cells=Object.entries(s.cells||{}).slice(0,600).map(([k,v])=>k+': '+JSON.stringify(v)+(String(v).startsWith('=')?' → '+JSON.stringify(shFmt(ev.val(k))):'')).join('\n');
   const v=await askJSON(`You are editing a spreadsheet in Claude OS, columns A to ${colName(SH_COLS-1)}, rows 1 to ${SH_ROWS}. The selected ${multi()?'range is '+rangeName(rect()):'cell is '+sel}.\nCells now (empty ones left out):\n${cells||'(empty sheet)'}\n\nRequest: ${q}\n\nAnswer with JSON: {"cells": {"B12": "=SUM(B2:B11)", ...} giving each cell to set (strings; formulas start with =; "" clears a cell), "note": one short sentence for the user}. Supported functions: ${Object.keys(FN_LIST).join(', ')}. Use cell ranges like B2:B11. Only A1-style references.`);
   const set=v&&typeof v.cells==='object'?Object.entries(v.cells).filter(([k])=>okRef(k)).slice(0,500):[];
   const c2={...(sh().cells||{})};set.forEach(([k,x])=>{x=String(x??'').slice(0,2000);if(x==='')delete c2[k];else c2[k]=x});if(set.length)setCells(sh(),c2);inp.value='';st.textContent=(v?.note?String(v.note).slice(0,200)+' ':'')+`(${set.length} cell${set.length===1?'':'s'} changed)`}catch(x){st.textContent=errText(x)}busy=false};
 W.ctx=()=>{const s=sh();return s?`Spreadsheet "${s.title}" as CSV:\n${sheetCSV(s).slice(0,5000)}`:''};
 W.onArgs=a=>{if(a?.sheetId){cur=a.sheetId;draw()}};W.histId=()=>cur;
 on(W,draw,['sheet']);draw();
}};
const FN_LIST={SUM:1,AVERAGE:1,MIN:1,MAX:1,COUNT:1,COUNTA:1,ROUND:1,ABS:1,SQRT:1,POWER:1,PRODUCT:1,MEDIAN:1,IF:1,AND:1,OR:1,NOT:1,CONCAT:1,LEN:1,UPPER:1,LOWER:1,TODAY:1,SUMIF:1,COUNTIF:1,IFERROR:1};

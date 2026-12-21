// Claude OS · apps/sheets.js · App: sheets.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Sheets ----------
const SH_COLS=12,SH_ROWS=60,colName=i=>String.fromCharCode(65+i);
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
function parseCSV(t){const rows=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}if(f||row.length){row.push(f);rows.push(row)}return rows}
function newSheet(title,rows){const cells={};(rows||[]).slice(0,SH_ROWS).forEach((r,ri)=>(Array.isArray(r)?r:[]).slice(0,SH_COLS).forEach((v,ci)=>{if(v!==''&&v!=null)cells[colName(ci)+(ri+1)]=String(v).slice(0,500)}));return put({id:newId('h'),type:'sheet',title:String(title||'Untitled sheet').slice(0,120),cells})}
APPS.sheets={id:'sheets',name:'Sheets',icon:'sheets',bg:'#1f9d6e',w:940,h:620,render(W,args){
 let cur=args.sheetId||null,sel='A1',t=null,busy=false,armed=false,pend={};
 W.body.innerHTML=`<div class="sheets"><div class="tb"><select class="btn shp" aria-label="Sheet"></select><button class="btn shn">New sheet</button><input class="inp sht" aria-label="Sheet name" style="width:180px"><button class="btn shu" title="Undo (Ctrl+Z)" disabled>Undo</button><button class="btn shr" title="Redo (Ctrl+Shift+Z)" disabled>Redo</button><span style="flex:1"></span><label class="btn" style="cursor:pointer">Import CSV<input type="file" accept=".csv,text/csv" class="shi" hidden></label><button class="btn histb">History</button><button class="btn she">Download CSV</button><button class="btn shd">Delete</button></div>
  <div class="tb"><b class="shc" style="min-width:42px;text-align:center">A1</b><input class="inp shf" aria-label="Cell contents" placeholder="Type a value or a formula like =SUM(B2:B9)" style="flex:1;font-family:ui-monospace,monospace"></div>
  <form class="tb sha"><input class="inp" style="flex:1" aria-label="Ask Claude about this sheet" placeholder="✦ Ask Claude: “total column B in B12”, “add a 10% tax column”, “make a monthly budget”"><button class="btn pri">Ask</button></form><div class="mut shs" aria-live="polite" style="padding:0 12px;font-size:13px;min-height:18px"></div>
  <div class="shw"><table class="shg" role="grid" aria-label="Spreadsheet"><thead><tr><th></th>${Array.from({length:SH_COLS},(_,i)=>`<th scope="col">${colName(i)}</th>`).join('')}</tr></thead><tbody>${Array.from({length:SH_ROWS},(_,r)=>`<tr><th scope="row">${r+1}</th>${Array.from({length:SH_COLS},(_,c)=>`<td><input data-c="${colName(c)}${r+1}" aria-label="${colName(c)}${r+1}"></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
 const B=W.body,fx=$('.shf',B),st=$('.shs',B),grid=$('.shg',B);
 const sh=()=>S.items.get(cur);
 const H=new Map(),hist=()=>{if(!H.has(cur))H.set(cur,undoStack(100));return H.get(cur)};
 const ubtn=()=>{$('.shu',B).disabled=!hist().canUndo;$('.shr',B).disabled=!hist().canRedo};
 const setCells=(s,cells)=>{hist().push(s.cells||{});put({...s,cells});ubtn()};
 const commit=(ref,v)=>{const s=sh();if(!s)return;const cells={...(s.cells||{})};v=String(v??'').slice(0,2000);if(v==='')delete cells[ref];else cells[ref]=v;if((s.cells||{})[ref]===cells[ref])return;setCells(s,cells);};
 const step=redo=>{const s=sh();if(!s)return false;const x=redo?hist().redo(s.cells||{}):hist().undo(s.cells||{});if(x){put({...s,cells:x});paint();const a=document.activeElement;if(a?.dataset?.c)a.value=x[a.dataset.c]??'';fx.value=x[sel]??'';st.textContent=redo?'Redone.':'Undone.'}ubtn();return !!x};
 const key=redo=>a=>{if(a?.dataset?.c&&B.contains(a)){if(a.value!==(sh()?.cells?.[a.dataset.c]??''))return false}else if(isTextField(a))return false;step(redo);return true};
 W.undo=key(false);W.redo=key(true);
 const paint=()=>{const s=sh();if(!s)return;const ev=sheetEval(s.cells||{});$$('input[data-c]',grid).forEach(i=>{const k=i.dataset.c;if(document.activeElement===i)return;const v=ev.val(k);i.value=shFmt(v);i.classList.toggle('num',typeof v==='number');i.classList.toggle('err',typeof v==='string'&&/^#[A-Z\/0!?]+$/.test(v));i.title=String(s.cells?.[k]||'').startsWith('=')?s.cells[k]:''});
  if(document.activeElement!==fx)fx.value=s.cells?.[sel]??''};
 const draw=()=>{const ss=sheets();if(cur&&!S.items.has(cur))cur=null;if(!cur){cur=ss[0]?.id||newSheet('My first sheet',[['Item','Amount'],['Rent','1200'],['Food','450'],['Travel','120'],['Total','=SUM(B2:B4)']]).id}
  const s=sh();$('.shp',B).innerHTML=sheets().map(x=>`<option value="${esc(x.id)}"${x.id===cur?' selected':''}>${esc(x.title)}</option>`).join('');if(document.activeElement!==$('.sht',B))$('.sht',B).value=s.title;W.title(tr('Sheets')+' · '+s.title);paint();ubtn()};
 const go=ref=>{const i=$(`input[data-c="${ref}"]`,grid);if(i){i.focus();i.select?.()}};
 grid.addEventListener('focusin',e=>{const i=e.target.closest('input[data-c]');if(!i)return;$$('td.on',grid).forEach(x=>x.classList.remove('on'));i.parentNode.classList.add('on');sel=i.dataset.c;$('.shc',B).textContent=sel;const raw=sh()?.cells?.[sel]??'';i.value=raw;fx.value=raw});
 grid.addEventListener('focusout',e=>{const i=e.target.closest('input[data-c]');if(!i)return;commit(i.dataset.c,i.value);setTimeout(paint,0)});
 grid.addEventListener('input',e=>{const i=e.target.closest('input[data-c]');if(i)fx.value=i.value});
 grid.addEventListener('keydown',e=>{const i=e.target.closest('input[data-c]');if(!i)return;const m=i.dataset.c.match(/^([A-Z])(\d+)$/),c=m[1].charCodeAt(0)-65,r=+m[2];
  const mv=(dc,dr)=>{e.preventDefault();const nc=Math.max(0,Math.min(SH_COLS-1,c+dc)),nr=Math.max(1,Math.min(SH_ROWS,r+dr));commit(i.dataset.c,i.value);go(colName(nc)+nr)};
  if(e.key==='Enter')mv(0,e.shiftKey?-1:1);else if(e.key==='ArrowDown')mv(0,1);else if(e.key==='ArrowUp')mv(0,-1);else if(e.key==='Escape'){i.value=sh()?.cells?.[i.dataset.c]??'';i.blur()}
  else if((e.key==='ArrowRight'&&i.selectionStart===i.value.length)||(e.key==='ArrowLeft'&&i.selectionStart===0&&i.selectionEnd===0))mv(e.key==='ArrowRight'?1:-1,0)});
 fx.oninput=()=>{const i=$(`input[data-c="${sel}"]`,grid);if(i&&document.activeElement!==i)i.value=fx.value};
 fx.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit(sel,fx.value);paint();go(sel)}};fx.onchange=()=>{commit(sel,fx.value);paint()};
 $('.shu',B).onclick=()=>step(false);$('.shr',B).onclick=()=>step(true);
 $('.shp',B).onchange=e=>{cur=e.target.value;armed=false;draw()};
 $('.shn',B).onclick=()=>{cur=newSheet('Sheet '+(sheets().length+1)).id;draw();$('.sht',B).select()};
 $('.sht',B).onchange=e=>{const s=sh();if(s){put({...s,title:e.target.value.trim().slice(0,120)||'Untitled sheet'});e.target.blur()}};
 $('.shd',B).onclick=e=>{if(!armed){armed=true;e.target.textContent='Delete sheet?';return}armed=false;e.target.textContent='Delete';const id=cur;cur=null;remove(id);draw()};
 $('.she',B).onclick=()=>{const s=sh();if(s)saveDownload(s.title.replace(/[\\/:*?"<>|]/g,' ')+'.csv',sheetCSV(s)).then(ok=>{st.textContent=ok?'Downloaded.':'Not downloaded.'}).catch(x=>{st.textContent=x.message})};
 $('.shi',B).onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>500000){st.textContent='That file is too big (500 KB at most).';return}f.text().then(tx=>{const s=newSheet(f.name.replace(/\.csv$/i,''),parseCSV(tx));cur=s.id;draw();st.textContent='Imported '+f.name+'.'})};
 $('.sha',B).onsubmit=async e=>{e.preventDefault();const inp=$('input',e.target),q=inp.value.trim(),s=sh();if(!q||!s||busy)return;busy=true;st.textContent='Claude is working on the sheet…';
  try{const ev=sheetEval(s.cells||{});const cells=Object.entries(s.cells||{}).slice(0,600).map(([k,v])=>k+': '+JSON.stringify(v)+(String(v).startsWith('=')?' → '+JSON.stringify(shFmt(ev.val(k))):'')).join('\n');
   const v=await askJSON(`You are editing a spreadsheet in Claude OS, columns A to ${colName(SH_COLS-1)}, rows 1 to ${SH_ROWS}. The selected cell is ${sel}.\nCells now (empty ones left out):\n${cells||'(empty sheet)'}\n\nRequest: ${q}\n\nAnswer with JSON: {"cells": {"B12": "=SUM(B2:B11)", ...} giving each cell to set (strings; formulas start with =; "" clears a cell), "note": one short sentence for the user}. Supported functions: ${Object.keys(FN_LIST).join(', ')}. Use cell ranges like B2:B11. Only A1-style references.`);
   const set=v&&typeof v.cells==='object'?Object.entries(v.cells).filter(([k])=>/^[A-L]([1-9]|[1-5]\d|60)$/.test(k)).slice(0,500):[];
   const c2={...(sh().cells||{})};set.forEach(([k,x])=>{x=String(x??'').slice(0,2000);if(x==='')delete c2[k];else c2[k]=x});if(set.length)setCells(sh(),c2);inp.value='';st.textContent=(v?.note?String(v.note).slice(0,200)+' ':'')+`(${set.length} cell${set.length===1?'':'s'} changed)`}catch(x){st.textContent=errText(x)}busy=false};
 W.ctx=()=>{const s=sh();return s?`Spreadsheet "${s.title}" as CSV:\n${sheetCSV(s).slice(0,5000)}`:''};
 W.onArgs=a=>{if(a?.sheetId){cur=a.sheetId;draw()}};W.histId=()=>cur;
 on(W,draw);draw();
}};
const FN_LIST={SUM:1,AVERAGE:1,MIN:1,MAX:1,COUNT:1,COUNTA:1,ROUND:1,ABS:1,SQRT:1,POWER:1,PRODUCT:1,MEDIAN:1,IF:1,AND:1,OR:1,NOT:1,CONCAT:1,LEN:1,UPPER:1,LOWER:1,TODAY:1,SUMIF:1,COUNTIF:1,IFERROR:1};

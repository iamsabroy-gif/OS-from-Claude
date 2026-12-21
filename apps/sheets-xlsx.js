// Claude OS · apps/sheets-xlsx.js · App: Sheets, opening and saving Excel workbooks (.xlsx).
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// No library: an .xlsx file is a zip of XML files. Reading uses the browser's DecompressionStream and DOMParser;
// writing uses makeZip (js/backup.js). Only the functions below run later, so the load order of those files does not matter.

// Read the zip's central directory. Returns Map(path -> async () => text).
async function unzipText(buf){
 const u8=new Uint8Array(buf),dv=new DataView(buf),dec=new TextDecoder();let e=-1;
 for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('This is not an Excel workbook (.xlsx).');
 const n=dv.getUint16(e+10,true),out=new Map();let p=dv.getUint32(e+16,true);
 for(let k=0;k<n&&p+46<=u8.length&&dv.getUint32(p,true)===0x02014b50;k++){
  const method=dv.getUint16(p+10,true),size=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),at=dv.getUint32(p+42,true);
  const name=dec.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  out.set(name,async()=>{const start=at+30+dv.getUint16(at+26,true)+dv.getUint16(at+28,true),data=u8.subarray(start,start+size);
   if(method===0)return dec.decode(data);
   if(method!==8||typeof DecompressionStream==='undefined')throw new Error('This browser cannot open compressed workbooks. Save it as CSV and open that.');
   return dec.decode(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())});
 }
 return out}

// Excel stores dates as days since 1899-12-30.
const xlDate=v=>{const d=new Date(Date.UTC(1899,11,30)+Math.round(v*864e5)),p=n=>String(n).padStart(2,'0');
 const date=`${d.getUTCFullYear()}-${p(d.getUTCMonth()+1)}-${p(d.getUTCDate())}`,time=`${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
 return v<1?time:Number.isInteger(v)?date:date+' '+time};

// A formula is kept only if Sheets can calculate it: single-letter columns, no other sheets, functions Sheets knows.
const xlFormulaOk=f=>{const bare=f.replace(/"(?:[^"]|"")*"/g,'""');
 if(/[!\[\]{}]|[A-Z]{2,}\$?\d|\b[A-Z]+:[A-Z]+\b|\b\d+:\d+\b/i.test(bare.replace(/[A-Z][A-Z0-9._]*(?=\()/gi,'')))return false;
 return [...bare.matchAll(/([A-Z][A-Z0-9._]*)\(/gi)].every(m=>m[1].toUpperCase() in FN_LIST)};

// Workbook bytes -> [{name, cells, dropped, asValues}]
async function xlsxRead(buf){
 const z=await unzipText(buf),get=async p=>z.has(p)?z.get(p)():null,X=t=>new DOMParser().parseFromString(t,'application/xml'),tags=(n,t)=>[...n.getElementsByTagNameNS('*',t)];
 const wbx=await get('xl/workbook.xml');if(!wbx)throw new Error('This is not an Excel workbook (.xlsx).');
 const target={};tags(X(await get('xl/_rels/workbook.xml.rels')||'<x/>'),'Relationship').forEach(r=>{target[r.getAttribute('Id')]=r.getAttribute('Target')});
 const ssx=await get('xl/sharedStrings.xml');
 const strs=ssx?tags(X(ssx),'si').map(si=>tags(si,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('')):[];
 let dateStyle=[];const stx=await get('xl/styles.xml');
 if(stx){const d=X(stx),custom={};tags(d,'numFmt').forEach(f=>{custom[f.getAttribute('numFmtId')]=f.getAttribute('formatCode')||''});
  const xfs=tags(d,'cellXfs')[0];dateStyle=xfs?[...xfs.children].map(x=>{const id=+x.getAttribute('numFmtId');return (id>=14&&id<=22)||(id>=45&&id<=47)||(id>=164&&/[dmyhs]/i.test((custom[id]||'').replace(/"[^"]*"|\[[^\]]*\]|\\./g,'')))}):[]}
 const out=[];
 for(const sh of tags(X(wbx),'sheet')){
  const rid=sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||sh.getAttribute('r:id');let p=target[rid];if(!p)continue;
  p=p.startsWith('/')?p.slice(1):'xl/'+p.replace(/^\.\//,'');const xml=await get(p);if(!xml)continue;
  const cells={},shared={};let dropped=0,asValues=0;
  for(const c of tags(X(xml),'c')){
   const ref=c.getAttribute('r'),pos=ref&&refRC(ref);if(!pos||pos[1]>SH_ROWS){dropped++;continue}
   const t=c.getAttribute('t'),f=tags(c,'f')[0],v=tags(c,'v')[0]?.textContent;let val=null;
   if(f){const si=f.getAttribute('si'),txt=f.textContent.trim();
    if(f.getAttribute('t')==='shared'&&txt)shared[si]={f:'='+txt,c:pos[0],r:pos[1]};
    const form=txt?'='+txt:shared[si]?shiftRefs(shared[si].f,pos[0]-shared[si].c,pos[1]-shared[si].r):null;
    if(form&&xlFormulaOk(form.slice(1)))val=form;else asValues++}
   if(val==null){
    if(t==='s')val=strs[+v]??'';else if(t==='inlineStr')val=tags(c,'t').map(x=>x.textContent).join('');
    else if(t==='b')val=v==='1'?'TRUE':'FALSE';else if(t==='str'||t==='e')val=v??'';
    else if(v!=null){const n=+v;val=dateStyle[+c.getAttribute('s')||0]&&isFinite(n)?xlDate(n):v}}
   if(val!=null&&val!=='')cells[ref.toUpperCase()]=String(val).slice(0,2000)}
  out.push({name:sh.getAttribute('name')||'Sheet',cells,dropped,asValues})}
 if(!out.length)throw new Error('There are no worksheets in that workbook.');
 return out}

// Open a .xlsx File as one sheet per worksheet. Returns {first: id of the first new sheet, note: what happened}.
async function xlsxOpen(file){
 const book=await xlsxRead(await file.arrayBuffer()),base=file.name.replace(/\.xlsx$/i,'');let first=null;
 book.forEach((w,i)=>{const s=put({id:newId('h'),type:'sheet',title:(book.length>1?base+' – '+w.name:base).slice(0,120),cells:w.cells});if(!i)first=s.id});
 const dropped=book.reduce((a,w)=>a+w.dropped,0),vals=book.reduce((a,w)=>a+w.asValues,0);
 return {first,note:`Opened ${file.name}`+(book.length>1?` as ${book.length} sheets`:'')+'.'
  +(dropped?` ${dropped} cell${dropped===1?' was':'s were'} beyond ${colName(SH_COLS-1)}${SH_ROWS} and left out.`:'')
  +(vals?` ${vals} formula${vals===1?'':'s'} Sheets cannot calculate ${vals===1?'was':'were'} kept as ${vals===1?'its value':'their values'}.`:'')}}

// [{title, cells}] -> .xlsx Blob. Formulas are written with their current values, and Excel recalculates on open.
function xlsxWrite(list){
 const x=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
 const NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',RNS='xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"',HEAD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
 const isNum=s=>s.trim()!==''&&isFinite(Number(s.replace(/,/g,'')))&&/^[\s\d.,+-]+$/.test(s); // same rule sheetEval uses
 const sheetXml=sh=>{const cells=sh.cells||{},ev=sheetEval(cells),rows={};
  Object.keys(cells).forEach(k=>{const p=refRC(k);if(p&&cells[k]!=='')(rows[p[1]]=rows[p[1]]||[]).push([p[0],k])});
  const body=Object.keys(rows).map(Number).sort((a,b)=>a-b).map(r=>`<row r="${r}">`+rows[r].sort((a,b)=>a[0]-b[0]).map(([,k])=>{const raw=String(cells[k]);
   if(raw.startsWith('=')){const v=ev.val(k),f=`<f>${x(raw.slice(1))}</f>`;
    return typeof v==='number'&&isFinite(v)?`<c r="${k}">${f}<v>${v}</v></c>`:typeof v==='boolean'?`<c r="${k}" t="b">${f}<v>${+v}</v></c>`:`<c r="${k}" t="str">${f}<v>${x(v)}</v></c>`}
   if(isNum(raw))return `<c r="${k}"><v>${Number(raw.replace(/,/g,''))}</v></c>`;
   return `<c r="${k}" t="inlineStr"><is><t xml:space="preserve">${x(raw)}</t></is></c>`}).join('')+'</row>').join('');
  return `${HEAD}<worksheet ${NS}><sheetData>${body}</sheetData></worksheet>`};
 const used=new Set(),names=list.map(s=>{let n=String(s.title||'Sheet').replace(/[\[\]:*?/\\]/g,' ').trim().slice(0,31)||'Sheet',b=n,i=2;while(used.has(n.toLowerCase()))n=b.slice(0,27)+' ('+i+++')';used.add(n.toLowerCase());return n});
 const entries=[
  {name:'[Content_Types].xml',data:`${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${list.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`},
  {name:'_rels/.rels',data:`${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
  {name:'xl/workbook.xml',data:`${HEAD}<workbook ${NS} ${RNS}><sheets>${names.map((n,i)=>`<sheet name="${x(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><calcPr fullCalcOnLoad="1"/></workbook>`},
  {name:'xl/_rels/workbook.xml.rels',data:`${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${list.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
  {name:'xl/styles.xml',data:`${HEAD}<styleSheet ${NS}><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`},
  ...list.map((s,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:sheetXml(s)}))];
 return new Blob([makeZip(entries)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}

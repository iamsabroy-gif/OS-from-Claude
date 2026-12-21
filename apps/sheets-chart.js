// Claude OS · apps/sheets-chart.js · App: sheets (charts and number formats).
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Number formats ----------
const SH_NFMT=[['','Automatic'],['int','Number, 1,234'],['num2','Number, 1,234.56'],['cur:USD','Currency, $'],['cur:EUR','Currency, €'],['cur:GBP','Currency, £'],['cur:INR','Currency, ₹'],['pct','Percent'],['date','Date'],['text','Plain text']];
function shNum(v,n){if(!n||typeof v!=='number'||!isFinite(v)){
  if(n==='date'&&typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)){const d=new Date(v+'T00:00');if(!isNaN(d))return d.toLocaleDateString([],{year:'numeric',month:'short',day:'numeric'})}
  return null}
 try{if(n==='int')return v.toLocaleString(undefined,{maximumFractionDigits:0});
  if(n==='num2')return v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  if(n.startsWith('cur:'))return v.toLocaleString(undefined,{style:'currency',currency:n.slice(4)});
  if(n==='pct')return (v*100).toLocaleString(undefined,{maximumFractionDigits:2})+'%';
  if(n==='date'){const d=new Date(Math.round((v-25569)*864e5));if(v>0&&v<2958466&&!isNaN(d))return d.toLocaleDateString([],{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'})}}catch(e){}
 return null}

// ---------- Charts ----------
// Series colours: a fixed order, never cycled; light and dark steps come from the CSS (--ch1…--ch8).
const CH_MAX=8;
// Turn a range into labels and series. The first column holds labels when it is text; the first row holds series names when it is text over number columns.
function chartData(cells,R,ev){const val=k=>ev.val(k),isNum=v=>typeof v==='number';
 const cols=[];for(let c=R.c1;c<=R.c2;c++)cols.push(c);
 const textCol=c=>{let t=0,n=0;for(let r=R.r1;r<=R.r2;r++){const v=val(colName(c)+r);if(isNum(v))n++;else if(v!=='')t++}return t>n};
 const labCol=cols.length>1&&textCol(R.c1)?R.c1:null,dataCols=cols.filter(c=>c!==labCol);
 const head=dataCols.some(c=>{const v=val(colName(c)+R.r1);return v!==''&&!isNum(v)});
 const r0=head?R.r1+1:R.r1,labels=[],series=dataCols.map(c=>({name:head?String(val(colName(c)+R.r1)):colName(c),values:[]}));
 for(let r=r0;r<=R.r2;r++){const vs=dataCols.map(c=>val(colName(c)+r));if(vs.every(v=>v===''))continue;
  labels.push(labCol!=null?shFmt(val(colName(labCol)+r)):String(r));vs.forEach((v,i)=>series[i].values.push(isNum(v)?v:null))}
 const keep=series.filter(s=>s.values.some(v=>v!=null));return {labels,series:keep.slice(0,CH_MAX),dropped:Math.max(0,keep.length-CH_MAX)}}
const chNice=(lo,hi)=>{if(lo===hi){hi=lo+1}const span=hi-lo,step0=Math.pow(10,Math.floor(Math.log10(span/4))),step=[1,2,2.5,5,10].map(m=>m*step0).find(s=>span/s<=5)||step0*10;
 const a=Math.floor(lo/step)*step,b=Math.ceil(hi/step)*step,t=[];for(let x=a;x<=b+step/2;x+=step)t.push(+x.toPrecision(12));return t};
const chShort=v=>{const a=Math.abs(v);return a>=1e9?+(v/1e9).toPrecision(3)+'B':a>=1e6?+(v/1e6).toPrecision(3)+'M':a>=1e4?+(v/1e3).toPrecision(3)+'K':String(+v.toPrecision(6))};
const chEsc=s=>esc(String(s)).slice(0,200);
const chFit=(s,n)=>{s=String(s);return s.length>n?s.slice(0,Math.max(1,n-1))+'…':s};
// Returns SVG markup. Every mark carries data-tip for the hover tooltip.
function chartSVG(type,d,w,h,fmt){const f=v=>fmt?.(v)??shFmt(v);
 if(!d.series.length||!d.labels.length)return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Empty chart"><text x="${w/2}" y="${h/2}" text-anchor="middle" class="chm">No numbers in this range</text></svg>`;
 if(type==='pie'){const s=d.series[0];let items=d.labels.map((l,i)=>({l,v:s.values[i]})).filter(x=>x.v>0);
  if(!items.length)return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Empty chart"><text x="${w/2}" y="${h/2}" text-anchor="middle" class="chm">A pie needs positive numbers</text></svg>`;
  if(items.length>CH_MAX){items.sort((a,b)=>b.v-a.v);const rest=items.slice(CH_MAX-1).reduce((a,x)=>a+x.v,0);items=[...items.slice(0,CH_MAX-1),{l:'Other',v:rest}]}
  const tot=items.reduce((a,x)=>a+x.v,0),cx=Math.min(w*.36,h/2),cy=h/2,r=Math.min(cx,cy)-10;let a0=-Math.PI/2,out='';
  items.forEach((x,i)=>{const a1=a0+x.v/tot*Math.PI*2,big=a1-a0>Math.PI?1:0,p=(a)=>`${(cx+r*Math.cos(a)).toFixed(2)} ${(cy+r*Math.sin(a)).toFixed(2)}`;
   const path=items.length===1?`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`:`M${cx} ${cy}L${p(a0)}A${r} ${r} 0 ${big} 1 ${p(a1)}Z`;
   out+=`<path d="${path}" fill="var(--ch${i+1})" class="chmark" data-tip="${chEsc(x.l)}: ${chEsc(f(x.v))} (${Math.round(x.v/tot*100)}%)"/>`;a0=a1});
  const lx=cx*2+14;let leg='';items.forEach((x,i)=>{const y=cy-items.length*11+i*22+11;leg+=`<rect x="${lx}" y="${y-6}" width="12" height="12" rx="3" fill="var(--ch${i+1})"/><text x="${lx+18}" y="${y+4}" class="chl">${chEsc(chFit(x.l,Math.max(6,Math.floor((w-lx-60)/7))))}</text><text x="${w-4}" y="${y+4}" text-anchor="end" class="chm">${Math.round(x.v/tot*100)}%</text>`});
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Pie chart of ${chEsc(s.name)}">${out}${leg}</svg>`}
 const all=d.series.flatMap(s=>s.values).filter(v=>v!=null),lo=Math.min(0,...all),hi=Math.max(0,...all),ticks=chNice(lo,hi),y0=ticks[0],y1=ticks[ticks.length-1];
 const leg=d.series.length>1?22:0,L=Math.max(...ticks.map(t=>chShort(t).length))*7+14,T=8+leg,Bm=26,Rm=10,pw=w-L-Rm,ph=h-T-Bm,Y=v=>T+ph-(v-y0)/(y1-y0)*ph,n=d.labels.length,bw=pw/n;
 let g='';ticks.forEach(t=>{g+=`<line x1="${L}" x2="${w-Rm}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" class="${t===0?'chz':'chg'}"/><text x="${L-6}" y="${(Y(t)+4).toFixed(1)}" text-anchor="end" class="chm">${chShort(t)}</text>`});
 const every=Math.max(1,Math.ceil(n*44/pw)),maxc=Math.max(3,Math.floor(bw*every/7));
 d.labels.forEach((l,i)=>{if(i%every)return;g+=`<text x="${(L+bw*(i+.5)).toFixed(1)}" y="${h-8}" text-anchor="middle" class="chm">${chEsc(chFit(l,maxc))}</text>`});
 let m='';
 if(type==='line'){d.series.forEach((s,si)=>{let p='',on=false;s.values.forEach((v,i)=>{if(v==null){on=false;return}const x=L+bw*(i+.5),y=Y(v);p+=(on?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);on=true});
   m+=`<path d="${p}" fill="none" stroke="var(--ch${si+1})" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
   if(n<=40)s.values.forEach((v,i)=>{if(v!=null)m+=`<circle cx="${(L+bw*(i+.5)).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4" fill="var(--ch${si+1})" stroke="var(--chs)" stroke-width="2" class="chmark" data-tip="${chEsc(d.labels[i])} · ${chEsc(s.name)}: ${chEsc(f(v))}"/>`})});
  // Wide invisible columns so hovering anywhere over a point's x shows its values.
  d.labels.forEach((l,i)=>{m+=`<rect x="${(L+bw*i).toFixed(1)}" y="${T}" width="${bw.toFixed(1)}" height="${ph}" fill="transparent" class="chmark" data-tip="${chEsc(l)}${d.series.map(s=>' · '+chEsc(s.name)+': '+(s.values[i]==null?'–':chEsc(f(s.values[i])))).join('')}"/>`})}
 else{const k=d.series.length,gap=2,inner=Math.max(2,bw*.72),one=Math.max(1,(inner-gap*(k-1))/k),rad=Math.min(4,one/2);
  d.series.forEach((s,si)=>s.values.forEach((v,i)=>{if(v==null||v===0)return;const x=L+bw*i+(bw-inner)/2+si*(one+gap),ya=Y(0),yb=Y(v),top=Math.min(ya,yb),hh=Math.abs(ya-yb),up=v>0,r=Math.min(rad,hh);
   const path=up?`M${x} ${ya}V${top+r}Q${x} ${top} ${x+r} ${top}H${x+one-r}Q${x+one} ${top} ${x+one} ${top+r}V${ya}Z`:`M${x} ${ya}V${top+hh-r}Q${x} ${top+hh} ${x+r} ${top+hh}H${x+one-r}Q${x+one} ${top+hh} ${x+one} ${top+hh-r}V${ya}Z`;
   m+=`<path d="${path}" fill="var(--ch${si+1})" class="chmark" data-tip="${chEsc(d.labels[i])} · ${chEsc(s.name)}: ${chEsc(f(v))}"/>`}))}
 let lg='';if(leg){let x=L;d.series.forEach((s,i)=>{const t=chFit(s.name,18);lg+=`<rect x="${x}" y="4" width="12" height="12" rx="3" fill="var(--ch${i+1})"/><text x="${x+17}" y="14" class="chl">${chEsc(t)}</text>`;x+=30+t.length*7})}
 return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${type==='line'?'Line':'Bar'} chart of ${chEsc(d.series.map(s=>s.name).join(', '))}">${g}${m}${lg}</svg>`}

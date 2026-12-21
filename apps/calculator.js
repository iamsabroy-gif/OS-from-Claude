// Claude OS · apps/calculator.js · App: calculator.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
function calc(expr){
 const s=String(expr).replace(/×/g,'*').replace(/÷/g,'/').replace(/\^/g,'**').replace(/,/g,'');
 if(!/^[\d+\-*/().%\s*e]*$/i.test(s))throw new Error('only numbers and + - * / ^ ( ) %');
 const v=Function('"use strict";return ('+s.replace(/(\d+(?:\.\d+)?)%/g,'($1/100)')+')')();
 if(typeof v!=='number'||!isFinite(v))throw new Error('not a number');
 return +v.toPrecision(12);
}
APPS.calc={id:'calc',name:'Calculator',icon:'calc',bg:'#c88a12',w:300,h:460,render(W){
 W.body.innerHTML=`<div style="padding:14px;display:grid;gap:10px;flex:1"><input class="inp cd" style="font-size:30px;text-align:right;padding:10px;font-weight:600" aria-label="Expression" value=""><div class="cr mut" style="text-align:right;min-height:22px"></div><div class="keys" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"></div></div>`;
 const d=$('.cd',W.body),r=$('.cr',W.body),k=$('.keys',W.body);
 const ev=()=>{try{const v=calc(d.value);r.textContent=d.value+' =';d.value=String(v)}catch(e){r.textContent=e.message}};
 'C ( ) ÷ 7 8 9 × 4 5 6 - 1 2 3 + 0 . % ='.split(' ').forEach(x=>{const b=el('button','btn'+(x==='='?' pri':''),x);b.style.minHeight='48px';b.style.fontSize='18px';b.onclick=()=>{if(x==='C'){d.value='';r.textContent=''}else if(x==='=')ev();else d.value+=x};k.append(b)});
 d.onkeydown=e=>{if(e.key==='Enter')ev()};
}};

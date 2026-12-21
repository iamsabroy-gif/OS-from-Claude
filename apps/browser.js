// Claude OS · apps/browser.js · App: browser.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
APPS.browser={id:'browser',name:'Browser',icon:'browser',bg:'#1d7a7a',w:860,h:620,render(W,args){
 let hist=[],hi=-1,cur=null,busy=false;
 W.body.innerHTML=`<form class="tb"><button type="button" class="btn bk" aria-label="Back">‹</button><button type="button" class="btn fw" aria-label="Forward">›</button><input class="inp ad" placeholder="Search the web or type an address" aria-label="Address" style="flex:1"><button class="btn pri">Go</button><button type="button" class="btn sm">✦ Summarize</button></form><div class="brw"><div class="res"><div class="empty">Search the web or open a page. Pages open in a clean reading view.<br><small>This uses your Firecrawl connector, and each page or search uses its credits.</small></div></div></div>`;
 const ad=$('.ad',W.body),view=$('.brw',W.body);
 const show=html=>{view.innerHTML=html;view.firstElementChild&&(view.firstElementChild.scrollTop=0)};
 const render=()=>{$('.bk',W.body).disabled=hi<=0;$('.fw',W.body).disabled=hi>=hist.length-1;$('.sm',W.body).disabled=!cur||cur.kind!=='page';
  if(!cur)return;ad.value=cur.kind==='page'?cur.url:cur.q;W.title(cur.kind==='page'?cur.title:'Search: '+cur.q);
  if(cur.kind==='search')show(`<div class="res">${cur.items.length?cur.items.map(x=>`<a href="${esc(x.url)}" data-go="${esc(x.url)}"><b>${esc(x.title)}</b><small>${esc(x.url)}</small><span>${esc(x.desc)}</span></a>`).join(''):'<div class="empty">No results.</div>'}</div>`);
  else show(`<div class="md"><p class="mut" style="font-size:13px"><a href="${esc(cur.url)}" target="_blank" rel="noopener">${esc(cur.url)}</a> · open in your own browser</p>${mdRender(cur.md.replace(/!\[[^\]]*\]\([^)]*\)/g,'').slice(0,120000))}</div>`)};
 const go=async(v,push=true)=>{v=String(v||'').trim();if(!v||busy)return;busy=true;show(`<div class="empty">${isUrl(v)?'Opening '+esc(v)+'…':'Searching for '+esc(v)+'…'}</div>`);
  try{const page=isUrl(v)?{kind:'page',...await readPage(v)}:{kind:'search',q:v,items:await webSearch(v)};cur=page;if(push){hist=hist.slice(0,hi+1);hist.push(page);hi=hist.length-1}render()}
  catch(e){show(`<div class="empty">${esc(errText(e))}</div>`)}busy=false};
 $('form',W.body).onsubmit=e=>{e.preventDefault();go(ad.value)};
 $('.bk',W.body).onclick=()=>{if(hi>0){cur=hist[--hi];render()}};
 $('.fw',W.body).onclick=()=>{if(hi<hist.length-1){cur=hist[++hi];render()}};
 view.onclick=e=>{const a=e.target.closest('a');if(!a||a.closest('p.mut'))return;const u=a.dataset.go||a.getAttribute('href');if(/^https:\/\//.test(u||'')){e.preventDefault();go(u)}};
 $('.sm',W.body).onclick=()=>{if(cur?.kind==='page')openApp('claude',{prompt:'Summarize the page open in my Browser in a few short points.'})};
 W.ctx=()=>cur?.kind==='page'?`Web page "${cur.title}" (${cur.url}):\n${cur.md}`:cur?`Search results for "${cur.q}": ${cur.items.map(x=>x.title+' '+x.url).join('; ')}`:'Empty browser';
 W.onArgs=a=>{if(a?.url)go(a.url);else if(a?.q)go(a.q)};
 render();W.onArgs(args);setTimeout(()=>ad.focus(),50);
}};

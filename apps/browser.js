// Claude OS · apps/browser.js · App: browser.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
//
// The artifact cannot frame other sites or load their files, so the Browser fetches a page through the Firecrawl
// connector and draws the page's own HTML in a sandboxed frame. The site's scripts are taken out (they could not
// reach their servers anyway), its stylesheets are fetched and built in (up to BRW_CSS_MAX files, a credit each),
// and links and forms come back to the Browser. Remote images cannot load in an artifact. Text view shows the
// page as plain text instead.

// Search sites: a results address (google.com/search?q=…) becomes the Browser's own search, which reads far better
// than a results page without its scripts. Returns null (not a search site), '' (no search words), or the words.
const SEARCH_SITES=/^(www\.)?(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com|yahoo\.com|ecosia\.org|search\.brave\.com|startpage\.com)$/i;
function searchSiteQuery(v){let u;try{u=new URL(/^https?:\/\//i.test(v)?v:'https://'+v)}catch(e){return null}
 if(!SEARCH_SITES.test(u.hostname)||!/^\/(search|webhp|html\/?)?$/.test(u.pathname))return null;
 return (u.searchParams.get('q')||u.searchParams.get('p')||u.searchParams.get('query')||'').trim()}
// How much readable text a page has once links, images and markdown marks are taken out.
const readableLength=md=>md.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[#>*_`|~-]/g,' ').replace(/\s+/g,' ').trim().length;

const BRW_CSS_MAX=4;
// Runs inside the page's frame: sends links and GET forms back to the Browser, which opens them.
const BRW_FRAME_JS=`(()=>{const send=m=>parent.postMessage(Object.assign({__brw:1},m),'*');
addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;e.preventDefault();
 const raw=a.getAttribute('href')||'';if(raw[0]==='#'){const t=document.getElementById(decodeURIComponent(raw.slice(1)))||document.getElementsByName(raw.slice(1))[0];if(t)t.scrollIntoView();return}
 if(/^https?:/i.test(a.href))send({go:a.href})},true);
addEventListener('submit',e=>{e.preventDefault();const f=e.target,s=e.submitter;
 const method=((s&&s.getAttribute('formmethod'))||f.getAttribute('method')||'get').toLowerCase();
 if(method!=='get'){send({note:'post'});return}
 let u;try{u=new URL((s&&s.getAttribute('formaction'))||f.getAttribute('action')||location.href,document.baseURI)}catch(x){return}
 u.search='';new FormData(f,s||undefined).forEach((v,k)=>{if(typeof v==='string')u.searchParams.append(k,v)});send({go:u.href})},true);
addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'&&!e.shiftKey&&t&&t.tagName==='TEXTAREA'&&t.form){e.preventDefault();t.form.requestSubmit()}},true);
})();`;

// Make a page's HTML safe to draw: no scripts, frames, plugins, event handlers, javascript: links or redirects.
// Stylesheets are replaced by their text. The frame also gets a strict policy, so nothing but our helper can run.
// File pickers are hidden: nothing can be uploaded from here, and sites usually hide them with the scripts we remove.
async function brwDoc(html,url){
 const d=new DOMParser().parseFromString(html,'text/html');
 d.querySelectorAll('script,noscript,iframe,frame,frameset,object,embed,applet,portal,base,meta[http-equiv],template').forEach(e=>e.remove());
 for(const e of d.querySelectorAll('*'))for(const a of [...e.attributes]){const n=a.name.toLowerCase();
  if(n.startsWith('on')||n==='srcdoc'||(/^(href|src|action|formaction|xlink:href|data|poster)$/.test(n)&&/^\s*(javascript|vbscript|data:text\/html)/i.test(a.value)))e.removeAttribute(a.name)}
 // Remote pictures cannot load in an artifact: drop their addresses so there is no broken icon, only the alt text.
 const local=v=>/^\s*(data|blob):/i.test(v||'');
 d.querySelectorAll('img,source,video,audio,track,input[type=image i]').forEach(e=>{for(const a of ['src','srcset','poster'])if(e.hasAttribute(a)&&!local(e.getAttribute(a)))e.removeAttribute(a)});
 d.querySelectorAll('image,use').forEach(e=>{for(const a of ['href','xlink:href']){const v=e.getAttribute(a);if(v&&v[0]!=='#'&&!local(v))e.removeAttribute(a)}});
 const abs=h=>{try{return new URL(h,url).href}catch(e){return ''}};
 const sheets=[...d.querySelectorAll('link[rel~="stylesheet" i]')];
 await Promise.all(sheets.map(async(l,i)=>{const href=abs(l.getAttribute('href')||''),media=l.getAttribute('media')||'';
  const css=i<BRW_CSS_MAX&&/^https:/.test(href)&&!/^\s*print\s*$/i.test(media)?await readCss(href):'';
  if(!css){l.remove();return}
  const st=d.createElement('style');if(media)st.media=media;st.textContent=css.replace(/<\/style/gi,'<\\/style');l.replaceWith(st)}));
 d.querySelectorAll('link').forEach(l=>{if(!/stylesheet/i.test(l.rel))l.remove()});
 const nonce=Math.random().toString(36).slice(2);
 const head=d.head||d.documentElement.insertBefore(d.createElement('head'),d.body);
 head.insertAdjacentHTML('afterbegin',`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src data: https://fonts.gstatic.com; img-src data: blob:; script-src 'nonce-${nonce}'"><base href="${esc(url)}"><style>input[type=file]{display:none!important}</style>`);
 const sc=d.createElement('script');sc.setAttribute('nonce',nonce);sc.textContent=BRW_FRAME_JS;(d.body||d.documentElement).append(sc);
 return '<!DOCTYPE html>'+d.documentElement.outerHTML}

// Back goes this many pages: each one keeps its whole document in memory.
const BRW_HIST=10;
APPS.browser={id:'browser',name:'Browser',icon:'browser',bg:'#1d7a7a',w:900,h:640,render(W,args){
 let hist=[],hi=-1,cur=null,busy=false,frame=null;
 const textView=()=>settings.browserView==='text';
 W.body.innerHTML=`<form class="tb"><button type="button" class="btn bk" aria-label="Back">‹</button><button type="button" class="btn fw" aria-label="Forward">›</button><input class="inp ad" placeholder="Search the web or type an address" aria-label="Address" style="flex:1"><button class="btn pri">Go</button><button type="button" class="btn vw" aria-pressed="false" title="Show the page as plain text">Text</button><button type="button" class="btn sm" aria-label="Summarize with Claude" title="Summarize with Claude">✦<span class="hide-s"> Summarize</span></button></form><div class="brw"><div class="res"><div class="empty">Search the web or open a page.<br><small>Pages come through your Firecrawl connector: a page uses a credit, and each of its style files (up to ${BRW_CSS_MAX}) another. Pictures from websites cannot show inside Claude OS.</small></div></div></div>`;
 const ad=$('.ad',W.body),view=$('.brw',W.body);
 const show=html=>{frame=null;view.innerHTML=html;view.firstElementChild&&(view.firstElementChild.scrollTop=0)};
 const textHtml=p=>`<div class="md"><p class="mut" style="font-size:13px"><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.url)}</a> · open in your own browser</p>${readableLength(p.md||'')<280?`<div class="card thin"><b>There is little to read on this page as text.</b><span class="mut">Pages made of buttons, boxes and pictures come out almost empty in Text view.${p.doc?' Turn Text off to see the page itself.':''}</span><a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">Open in your own browser</a></div>`:''}${mdRender((p.md||'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').slice(0,120000))}</div>`;
 const render=()=>{$('.bk',W.body).disabled=hi<=0;$('.fw',W.body).disabled=hi>=hist.length-1;$('.sm',W.body).disabled=!cur||cur.kind!=='page';
  const vw=$('.vw',W.body);vw.setAttribute('aria-pressed',String(textView()));vw.classList.toggle('on',textView());vw.hidden=cur?.kind!=='page';
  if(!cur)return;ad.value=cur.kind==='page'?cur.url:cur.q;W.title(cur.kind==='page'?cur.title:'Search: '+cur.q);
  if(cur.kind==='search')return show(`<div class="res">${cur.items.length?cur.items.map(x=>`<a href="${esc(x.url)}" data-go="${esc(x.url)}"><b>${esc(x.title)}</b><small>${esc(x.url)}</small><span>${esc(x.desc)}</span></a>`).join(''):'<div class="empty">No results.</div>'}</div>`);
  if(textView()||!cur.doc)return show(textHtml(cur));
  show('');frame=document.createElement('iframe');frame.className='pg';frame.setAttribute('sandbox','allow-scripts allow-forms');frame.title=cur.title;
  frame.srcdoc=cur.doc;view.append(frame)};
 const go=async(v,push=true)=>{v=String(v||'').trim();if(!v||busy)return;
  const sq=isUrl(v)?searchSiteQuery(v):null;if(sq)v=sq;
  busy=true;show(`<div class="empty">${isUrl(v)?'Opening '+esc(v)+'…':'Searching for '+esc(v)+'…'}</div>`);
  try{let page;
   if(!isUrl(v))page={kind:'search',q:v,items:await webSearch(v)};
   else{const p=await readHtmlPage(v);page={kind:'page',...p,doc:p.html?await brwDoc(p.html,p.final):''};delete page.html}
   cur=page;if(push){hist=hist.slice(0,hi+1);hist.push(page);if(hist.length>BRW_HIST)hist.shift();hi=hist.length-1}render()}
  catch(e){show(`<div class="empty">${esc(errText(e))}</div>`)}busy=false};
 $('form',W.body).onsubmit=e=>{e.preventDefault();go(ad.value)};
 $('.bk',W.body).onclick=()=>{if(hi>0){cur=hist[--hi];render()}};
 $('.fw',W.body).onclick=()=>{if(hi<hist.length-1){cur=hist[++hi];render()}};
 $('.vw',W.body).onclick=()=>{settings.browserView=textView()?'page':'text';saveSettings();render()};
 view.onclick=e=>{const a=e.target.closest('a');if(!a||a.closest('p.mut,.thin'))return;const u=a.dataset.go||a.getAttribute('href');if(/^https:\/\//.test(u||'')){e.preventDefault();go(u)}};
 // Links and forms from the page's frame. Only that frame: it is sandboxed, so its origin is "null".
 const onMsg=e=>{if(!frame||e.source!==frame.contentWindow||e.origin!=='null'||e.data?.__brw!==1)return;
  if(typeof e.data.go==='string'&&/^https?:\/\//i.test(e.data.go))go(e.data.go);
  else if(e.data.note==='post')toast('This form sends information to the website, which the Browser cannot do. Open the page in your own browser for it.',APPS.browser)};
 addEventListener('message',onMsg);
 const pc=W.onClose;W.onClose=()=>{removeEventListener('message',onMsg);pc?.()};
 $('.sm',W.body).onclick=()=>{if(cur?.kind==='page')openApp('claude',{prompt:'Summarize the page open in my Browser in a few short points.'})};
 W.ctx=()=>cur?.kind==='page'?`Web page "${cur.title}" (${cur.url}):\n${cur.md}`:cur?`Search results for "${cur.q}": ${cur.items.map(x=>x.title+' '+x.url).join('; ')}`:'Empty browser';
 W.onArgs=a=>{if(a?.url)go(a.url);else if(a?.q)go(a.q)};
 render();W.onArgs(args);setTimeout(()=>ad.focus(),50);
}};

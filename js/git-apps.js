// Claude OS · js/git-apps.js · System: installing apps from public GitHub repositories.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// There is no git here, and nothing can be built or run on a server. What works is a project that is a web page: its
// scripts and styles are fetched with the Firecrawl connector and packed into one page, which then goes through the
// same review as an app file and runs in the same box, without the internet.
const GIT_FILES=40,GIT_CDN=['cdnjs.cloudflare.com','cdn.jsdelivr.net','unpkg.com','code.jquery.com'];
// owner/repo, owner/repo/folder, owner/repo@branch, or a github.com address (a branch, folder or file in it is used).
function gitSpec(s){s=String(s||'').trim();let ref='HEAD',m=s.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/(.+)$/i)||s.match(/^git@github\.com:(.+)$/i);const url=!!m;
 let p=(m?m[1]:s).replace(/[?#].*$/,'').replace(/\/+$/,'');if(!url&&/:\/\//.test(p))return null;
 if(!url){m=p.match(/^(.*)@([\w.\-]+)$/);if(m){p=m[1];ref=m[2]}}
 let [owner,repo,...rest]=p.split('/');repo=(repo||'').replace(/\.git$/i,'');
 if(!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(owner||'')||!/^[\w.\-]{1,100}$/.test(repo)||/^\.+$/.test(repo))return null;
 if(url&&rest.length){if(!['tree','blob'].includes(rest[0])||!rest[1])return null;ref=rest[1];rest=rest.slice(2)}
 if(rest.some(x=>!x||/^\.+$/.test(x))||!/^[\w.\-]+$/.test(ref)||/^\.+$/.test(ref))return null;
 const path=rest.join('/');return {owner,repo,ref,path,id:owner+'/'+repo+(path?'/'+path:'')+(ref==='HEAD'?'':'@'+ref)}}
const gitRoot=g=>`https://raw.githubusercontent.com/${g.owner}/${g.repo}/${g.ref}/`;
// One file's text, or null when it does not exist.
async function gitText(url){const r=await fc('firecrawl_scrape',{url,formats:['rawHtml'],onlyMainContent:false,maxAge:0,objective:'Install an open-source web app the user chose'});
 for(const v of fcParts(r)){const d=v?.data&&!Array.isArray(v.data)?v.data:v,code=d?.metadata?.statusCode;if(code===404)return null;if(code>=400)throw {message:'GitHub answered with error '+code+'.'};if(typeof d?.rawHtml==='string')return d.rawHtml}
 if(r?.isError)throw {message:'The download did not work. Try again in a minute.'};return null}
// Browser storage is off in an app's box, and touching it is an error. This stands in for it and keeps things with OS.save.
const GIT_STORE=`(()=>{const mk=(o,sv)=>{const m={getItem:k=>k in o?o[k]:null,setItem:(k,v)=>{o[k]=String(v);sv()},removeItem:k=>{delete o[k];sv()},clear:()=>{for(const k in o)delete o[k];sv()},key:i=>Object.keys(o)[i]??null};return new Proxy(o,{get:(t,k)=>k==='length'?Object.keys(t).length:Object.hasOwn(m,k)?m[k]:t[k],set:(t,k,v)=>{m.setItem(k,v);return true},deleteProperty:(t,k)=>{m.removeItem(k);return true}})};const l=Object.assign(Object.create(null),(OS.load()||{}).ls);for(const [n,v] of [['localStorage',mk(l,()=>OS.save({ls:{...l}}))],['sessionStorage',mk(Object.create(null),()=>{})]])Object.defineProperty(window,n,{value:v,configurable:true})})()`;
const GIT_IMPORT=/(?:^|[;\n}])\s*(?:import\s*(?:[\w*{$][^'";]*?from\s*)?['"]|export\s*[\w*{][^'";]*?from\s*['"])|\bimport\s*\(/;
// Pack a page and what it loads into one document. `say` gets short progress lines.
async function gitPack(g,html,pageUrl,say=()=>{}){
 const doc=new DOMParser().parseFromString(html,'text/html'),root=gitRoot(g),missing=[];let n=0;
 const full=s=>{try{const u=/^\/(?!\/)/.test(s)?new URL('.'+s,root):new URL(s,pageUrl);return u.protocol==='https:'&&(u.href.startsWith(root)||GIT_CDN.includes(u.hostname))?u.href:''}catch(e){return ''}};
 const get=async s=>{const u=full(s);if(!u){missing.push(s);return null}if(++n>GIT_FILES)throw {message:`That project loads more than ${GIT_FILES} files, which is too many to pack into an app.`};
  say('  '+(u.startsWith(root)?u.slice(root.length):u));const t=await gitText(u);if(t==null)missing.push(s);return t};
 $$('base,link[rel~=icon],link[rel*=apple-],link[rel=manifest],link[rel*=preload],link[rel*=preconnect],link[rel=dns-prefetch],meta[http-equiv]',doc).forEach(x=>x.remove());
 const jobs=[];
 $$('script',doc).forEach(s=>{const type=(s.getAttribute('type')||'').toLowerCase(),mod=type==='module';if(type&&!mod&&!/javascript|ecmascript/.test(type))return;
  if(s.hasAttribute('nomodule')){s.remove();return}
  jobs.push(async()=>{const src=s.getAttribute('src');let t=s.textContent;
   if(src!=null){t=await get(src);if(t==null){s.remove();return}
    // Without src these no longer wait for the page, so they move to its end, in the same order.
    if(mod||s.hasAttribute('defer'))s.dataset.late='';['src','defer','async','integrity','crossorigin'].forEach(a=>s.removeAttribute(a))}
   if(mod&&GIT_IMPORT.test(t))throw {message:'That project is split into JavaScript modules, which cannot be packed here. If it has a built version (often a dist or docs folder, or a gh-pages branch), install that instead.'};
   s.textContent=t.replace(/<(\/script|!--)/gi,(m,x)=>x[0]==='/'?'<\\'+x:'\\x3C!--')})});
 $$('link[rel~=stylesheet]',doc).forEach(l=>jobs.push(async()=>{const h=l.getAttribute('href')||'';const t=/^https:\/\/fonts\.googleapis\.com\//.test(h)?null:await get(h);if(t==null){l.remove();return}
  const st=doc.createElement('style');if(l.media)st.media=l.media;st.textContent=t.replace(/<\/style/gi,'<\\/style');l.replaceWith(st);
  for(const m of t.matchAll(/(?:@import\s+|url\()\s*['"]?([^'")\s;]+)/g))if(!/^(data:|#)/.test(m[1]))missing.push(m[1])}));
 $$('img[src]',doc).forEach(i=>{const s=i.getAttribute('src');if(/^data:/.test(s))return;jobs.push(async()=>{if(!/\.svg$/i.test(s)){missing.push(s);return}const t=await get(s);if(t!=null)i.src='data:image/svg+xml,'+encodeURIComponent(t)})});
 let next=0;await Promise.all([1,2,3,4].map(async()=>{while(next<jobs.length)await jobs[next++]()}));
 $$('script[data-late]',doc).forEach(s=>{delete s.dataset.late;doc.body.append(s)});
 const code=$$('script',doc).map(s=>s.textContent).join('\n');
 if(/\b(local|session)Storage\b/.test(code)&&!/\bOS\s*\.\s*(save|load)\b/.test(code)){const s=doc.createElement('script');s.textContent=GIT_STORE;doc.head.prepend(s)}
 return {html:'<!DOCTYPE html>\n'+doc.documentElement.outerHTML,missing:[...new Set(missing)],online:/\bfetch\s*\(|XMLHttpRequest|WebSocket|\bnew\s+Worker\s*\(/.test(code)}}
async function gitFetch(g,say){const root=gitRoot(g),at=/\.html?$/i.test(g.path)?[g.path]:g.path?[g.path+'/index.html']:['index.html','docs/index.html','dist/index.html'];
 for(const p of at){const url=root+p.split('/').map(encodeURIComponent).join('/');say('Looking for '+p+'…');const t=await gitText(url);if(t==null)continue;
  const r=await gitPack(g,t,url,say),a=readApp(r.html,g.repo+'.html');
  return {app:{...a,author:g.owner+' (GitHub)',desc:a.desc||'From github.com/'+g.owner+'/'+g.repo,repo:g.id},missing:r.missing,online:r.online}}
 const known=!g.path&&(await gitText(root+'package.json')!=null||await gitText(root+'README.md')!=null);
 throw {message:known?`${g.owner}/${g.repo} is not a ready-made web page, so it cannot run inside Claude OS. Projects like this are built or run on a computer. In the installed desktop app you can fetch it with: sh git clone https://github.com/${g.owner}/${g.repo}`:`Nothing to install at ${g.id}. Check the name. Private repositories cannot be reached.`}}
// Download, then let the person decide. `over` is the installed app an update replaces.
async function gitInstall(text,say,over){const g=gitSpec(text);if(!g)throw {message:'That is not a GitHub repository. Use owner/name, such as gabrielecirulli/2048, or its github.com address.'};
 const r=await gitFetch(g,say);if(over&&r.app.html===over.html)return 'same';
 const l=r.missing,note=[l.length&&`${l.length} file${l.length===1?'':'s'} could not be included (${l.slice(0,4).join(', ')}${l.length>4?'…':''}), so pictures, fonts or parts of it may be missing.`,r.online&&'It has code that loads things from the internet, which will not work here.'].filter(Boolean).join(' ');
 return reviewApp(r.app,{note,over})}
const gitApps=()=>all('miniapp').filter(a=>a.repo);

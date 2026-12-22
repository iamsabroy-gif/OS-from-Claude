// Claude OS · js/web.js · System: web.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const mcpP=window.claude?.use?.('mcp')??Promise.resolve(null);
async function fc(tool,input){if(settings.conn?.Firecrawl===false)throw {message:'The web is turned off in Settings › Privacy.'};if(!navigator.onLine)throw {message:'You are offline. The web needs the internet.'};const m=await mcpP.catch(()=>null);if(!m)throw {message:'The web is not reachable here. It uses your Firecrawl connector, which needs the Claude app or claude.ai.'};
 try{return await m.callTool('Firecrawl',tool,{objective:'Show web content inside the Claude OS desktop for the user',...input})}
 catch(e){const c=e?.code;throw {message:c==='server_not_connected'||c==='server_not_found'?'Connect the Firecrawl connector in Claude settings to use the web here.':c==='needs_reauth'?'Sign in to Firecrawl again in Claude settings, then try again.':['not_granted','consent_required','approval_required'].includes(c)?'Allow the Firecrawl connector when Claude OS asks, then try again.':c==='rate_limited'?'Too many web requests just now. Try again in a minute.':(e?.message||'The web request failed.')}}}
function fcParts(r){const out=[];const push=v=>{if(v==null)return;if(typeof v==='string'){const t=v.trim();if(/^[\[{]/.test(t)){try{out.push(JSON.parse(t));return}catch(e){}}out.push(v)}else out.push(v)};
 push(r?.structuredContent);push(r?.payload);(r?.content||r?.result?.content||[]).forEach(c=>push(c?.text??c?.resource?.text??b64Text(c?.resource?.blob)));return out}
// A large result (a whole page's HTML) can come back as a resource holding base64 bytes instead of text.
function b64Text(b){if(typeof b!=='string'||!b)return null;try{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new TextDecoder().decode(u)}catch(e){return null}}
function fcMarkdown(r){for(const v of fcParts(r)){if(typeof v==='string'&&v.trim())return v;const md=v?.markdown??v?.data?.markdown??(Array.isArray(v?.data)?v.data[0]?.markdown:null);if(typeof md==='string'&&md.trim())return md}return ''}
function fcTitle(r){for(const v of fcParts(r)){const t=v?.metadata?.title??v?.data?.metadata?.title;if(t)return String(t)}return ''}
function fcResults(r){const found=[];const walk=(v,d)=>{if(!v||d>6)return;if(Array.isArray(v))v.forEach(x=>{if(x&&typeof x==='object'&&typeof x.url==='string'&&/^https:\/\//.test(x.url))found.push({title:String(x.title||x.url).slice(0,160),url:x.url,desc:String(x.description||x.snippet||'').slice(0,260)});else walk(x,d+1)});else if(typeof v==='object')Object.values(v).forEach(x=>walk(x,d+1))};
 fcParts(r).forEach(v=>walk(v,0));const seen=new Set();return found.filter(x=>!seen.has(x.url)&&seen.add(x.url)).slice(0,10)}
const isUrl=v=>/^https?:\/\/\S+$/i.test(v)||/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v);
async function readPage(url){url=/^https?:\/\//i.test(url)?url:'https://'+url;const r=await fc('firecrawl_scrape',{url,formats:['markdown'],onlyMainContent:true,maxAge:3600000});const md=fcMarkdown(r);if(!md)throw {message:'That page came back empty.'};return {url,title:fcTitle(r)||url,md}}
// A page's own HTML and its text, from one scrape. The HTML is drawn in the Browser's sandboxed frame; the text is
// what Claude reads (Summarize, the open-window context) and the Browser's Text view.
async function readHtmlPage(url){url=/^https?:\/\//i.test(url)?url:'https://'+url;
 const r=await fc('firecrawl_scrape',{url,formats:['rawHtml','markdown'],onlyMainContent:false,maxAge:3600000});
 let html='',final=url;for(const v of fcParts(r)){const h=v?.rawHtml??v?.data?.rawHtml;if(typeof h==='string'&&h.trim()){html=h;final=v?.metadata?.url??v?.data?.metadata?.url??url;break}}
 const md=fcMarkdown(r);if(!html&&!md)throw {message:'That page came back empty.'};
 return {url,final:/^https:\/\//.test(final)?final:url,title:fcTitle(r)||url,html,md:html&&md===html?'':md}}
// A stylesheet's text, so a page's CSS files can be built into it: the artifact cannot load them from the site.
const cssCache=new Map();
function readCss(url){if(!cssCache.has(url)&&cssCache.size>=40)cssCache.delete(cssCache.keys().next().value);if(!cssCache.has(url))cssCache.set(url,fc('firecrawl_scrape',{url,formats:['rawHtml'],maxAge:86400000}).then(r=>{
 for(const v of fcParts(r)){const t=v?.rawHtml??v?.data?.rawHtml;const ct=v?.metadata?.contentType??v?.data?.metadata?.contentType??'';if(typeof t==='string'&&(/css/i.test(ct)||!/^\s*</.test(t)))return t}return ''}).catch(e=>{cssCache.delete(url);return ''}));
 return cssCache.get(url)}
async function webSearch(q){const r=await fc('firecrawl_search',{query:String(q).slice(0,300),limit:8,sources:['web'],lane:'instant'});return fcResults(r)}

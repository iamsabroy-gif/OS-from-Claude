// Claude OS · apps/photos.js · App: photos.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const PHOTO_RE=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
async function shrink(file,max,limit){const bm=await createImageBitmap(file);const sc=Math.min(1,max/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close?.();
 let q=.82,d=c.toDataURL('image/jpeg',q);while(d.length>limit&&q>.35){q-=.12;d=c.toDataURL('image/jpeg',q)}return d}
// Pictures go to the file storage, like PDFs and videos, so they do not fill the 100 MB drive.
// Where there is no file storage they stay in the item as a data: URL.
async function storePhoto(name,d){const p={id:newId('p'),type:'photo',name:String(name).slice(0,80),tags:[],caption:'',created:Date.now()};
 const A=await Promise.race([assetsP,new Promise(r=>setTimeout(()=>r(null),3000))]).catch(()=>null);
 if(A)try{const b=dataBlob(d),a=await A.upload(b);return put({...p,asset:a.id,mime:a.contentType||b.type,size:b.size})}catch(e){}
 return put({...p,data:d})}
const photoSrc=p=>PHOTO_RE.test(p.data||'')?p.data:p.asset?'/_blob/'+encodeURIComponent(p.asset):'';
const photoData=async p=>PHOTO_RE.test(p.data||'')?p.data:readDataURL(await binBlob(p));
async function tagPhoto(id){const p=S.items.get(id);if(!p)return;const s=await getSample();const lim=await s.limits?.();if(lim&&!lim.images)throw {message:'Claude cannot look at pictures in this view.'};
 const r=await s('Look at this photo. Answer with JSON only: {"caption": one short friendly sentence, "tags": 3 to 8 lowercase single-word tags}.',{images:[await binBlob(p)],modelTier:settings.tier});
 let j={};try{j=JSON.parse(String(r.text).replace(/^[^{]*/,'').replace(/[^}]*$/,''))}catch(e){}
 const c=S.items.get(id);if(c)put({...c,caption:String(j.caption||'').slice(0,200),tags:(Array.isArray(j.tags)?j.tags:[]).map(x=>String(x).toLowerCase().slice(0,24)).slice(0,8)})}
APPS.photos={id:'photos',name:'Photos',icon:'photos',bg:'#e04a3a',w:780,h:580,render(W){
 let open=null,armed=false,busy=false;
 W.body.innerHTML=`<div class="tb"><label class="btn pri" style="display:inline-flex;align-items:center">Add photos<input type="file" accept="image/*" multiple hidden class="fi"></label><input class="inp q" placeholder="Search by tag or caption" aria-label="Search photos" style="flex:1;min-width:120px"><span class="mut cnt" style="font-size:13px"></span></div><div style="flex:1;position:relative;display:flex;overflow:hidden"><div class="pho"></div></div>`;
 const grid=$('.pho',W.body),q=$('.q',W.body),host=grid.parentNode;
 const list=()=>all('photo').filter(photoSrc).sort((a,b)=>(b.created||0)-(a.created||0));
 const draw=()=>{const ql=q.value.trim().toLowerCase();const ps=list().filter(p=>!ql||[p.name,p.caption,...(p.tags||[])].join(' ').toLowerCase().includes(ql));
  $('.cnt',W.body).textContent=list().length?list().length+' photos':'';
  grid.innerHTML=ps.map(p=>`<button data-id="${esc(p.id)}" aria-label="${esc(p.caption||p.name)}"><img alt="" loading="lazy" src="${esc(photoSrc(p))}"></button>`).join('')||`<div class="empty" style="grid-column:1/-1">${ql?'No photos match.':'Add photos from your computer or drop them here. Claude can describe and tag them.'}</div>`;
  $('.pv1',host)?.remove();const p=open&&S.items.get(open);if(!p){open=null;return}
  const v=el('div','pv1');v.innerHTML=`<div class="tb"><button class="btn bk">‹ All photos</button><span style="flex:1"></span><button class="btn ai" ${busy?'disabled':''}>${busy?'Claude is looking…':'✦ Describe and tag'}</button><button class="btn wp">Use as wallpaper</button><button class="btn dl">${armed?'Delete?':'Delete'}</button></div><div class="im"><img alt="${esc(p.caption||p.name)}" src="${esc(photoSrc(p))}"></div><div style="padding:10px 14px;display:grid;gap:6px"><b>${esc(p.caption||p.name)}</b><div class="tags">${(p.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div></div>`;host.append(v)};
 const add=async fs=>{let n=0;for(const f of fs){if(!/^image\//.test(f.type))continue;try{const d=await shrink(f,1400,420000);if(PHOTO_RE.test(d)){const p=await storePhoto(f.name,d);n++;tagPhoto(p.id).catch(()=>{})}}catch(e){toast(f.name+' could not be read.',APPS.photos)}}if(n)toast(`Added ${n} photo${n===1?'':'s'}. Claude is tagging them.`,APPS.photos)};
 $('.fi',W.body).onchange=e=>{add([...e.target.files]);e.target.value=''};
 W.body.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});W.body.addEventListener('drop',e=>{if(e.dataTransfer.files?.length){e.preventDefault();add([...e.dataTransfer.files])}});
 grid.onclick=e=>{const b=e.target.closest('button[data-id]');if(b){open=b.dataset.id;armed=false;draw()}};
 host.addEventListener('click',async e=>{const p=open&&S.items.get(open);if(!p||!e.target.closest('.pv1'))return;
  if(e.target.closest('.bk')){open=null;draw()}
  if(e.target.closest('.wp')){try{put({id:'wallpaper',type:'wallpaper',data:await photoData(p),name:p.name});settings.wall='Custom';saveSettings();toast('Wallpaper changed.',APPS.photos)}catch(x){toast(x.message,APPS.photos)}}
  if(e.target.closest('.dl')){if(!armed){armed=true;draw();return}armed=false;open=null;binForget(p);remove(p.id)}
  if(e.target.closest('.ai')&&!busy){busy=true;draw();try{await tagPhoto(p.id)}catch(err){toast(errText(err),APPS.photos)}busy=false;draw()}});
 q.oninput=draw;
 W.ctx=()=>{const p=open&&S.items.get(open);return p?`Photo "${p.name}": ${p.caption} [${(p.tags||[]).join(', ')}]`:`Photos: ${list().length}`};
 on(W,draw,['photo']);draw();
}};

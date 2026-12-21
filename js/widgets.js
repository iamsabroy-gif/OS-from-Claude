// Claude OS · js/widgets.js · System: widgets.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- widgets ----------
const WIDGETS=[['clock','Clock'],['next','Up next'],['tasks','Tasks'],['weather','Weather'],['mail','Mail'],['drive','Claude Drive'],['ask','Ask Claude']];
function renderWidgets2(){const w=settings.wg||{};$$('#widgets [data-wg]').forEach(d=>{d.hidden=w[d.dataset.wg]===false});
 const wx=S.items.get('weather'),wb=$('#wgwx');if(wb){if(wx?.now){wb.innerHTML=`<div style="display:flex;align-items:center;gap:12px"><span style="font-size:34px">${WXE(wx.now.desc)}</span><div><b style="font-size:26px">${Math.round(settings.units==='F'?wx.now.f:wx.now.c)}°</b><div class="mut" style="font-size:13px">${esc(wx.now.desc)} · ${esc(wx.place)}</div></div></div>`}else wb.innerHTML='<div class="mut" style="font-size:13px">Open Weather and pick a city.</div>'}
 const mb=$('#wgml');if(mb){mb.innerHTML=MAIL.loaded?(MAIL.threads.filter(t=>t.unread).slice(0,3).map(t=>`<li><i></i><span>${esc(t.from)}: ${esc(t.subject)}</span></li>`).join('')||'<li class="mut">Inbox zero.</li>'):'<li class="mut">Open Mail to connect Gmail.</li>';$('#wgmc').textContent=MAIL.loaded&&MAIL.unread?MAIL.unread+' unread':'Open'}}

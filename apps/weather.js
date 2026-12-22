// Claude OS · apps/weather.js · App: weather.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
const WXE=d=>{d=String(d||'').toLowerCase();return /thunder/.test(d)?'⛈️':/snow|sleet|ice/.test(d)?'❄️':/rain|drizzle|shower/.test(d)?'🌧️':/fog|mist|haze/.test(d)?'🌫️':/overcast|cloud/.test(d)?(/partly/.test(d)?'⛅':'☁️'):/sun|clear/.test(d)?'☀️':'🌤️'};
async function getWeather(city){city=String(city||'').trim();if(!city)throw {message:'Type a city first.'};
 const r=await fc('firecrawl_scrape',{url:'https://wttr.in/'+encodeURIComponent(city)+'?format=j1',formats:['markdown'],maxAge:1800000});
 let t=fcMarkdown(r).replace(/^```\w*\s*|```\s*$/g,'').trim();let j=null;for(const v of fcParts(r))if(v?.current_condition){j=v;break}
 if(!j){try{j=JSON.parse(t)}catch(e){}}if(!j?.current_condition)throw {message:'No weather found for '+city+'.'};
 const c=j.current_condition[0],a=j.nearest_area?.[0];
 const w={city,place:[a?.areaName?.[0]?.value,a?.country?.[0]?.value].filter(Boolean).join(', ')||city,at:Date.now(),
  now:{c:+c.temp_C,f:+c.temp_F,fc:+c.FeelsLikeC,ff:+c.FeelsLikeF,desc:c.weatherDesc?.[0]?.value||'',hum:+c.humidity,wind:+c.windspeedKmph},
  days:(j.weather||[]).slice(0,3).map(d=>({date:d.date,maxC:+d.maxtempC,minC:+d.mintempC,maxF:+d.maxtempF,minF:+d.mintempF,desc:d.hourly?.[4]?.weatherDesc?.[0]?.value||'',hours:(d.hourly||[]).map(h=>({t:+h.time/100,c:+h.tempC,f:+h.tempF,desc:h.weatherDesc?.[0]?.value||'',rain:+h.chanceofrain||0}))}))};
 put({id:'weather',type:'weather',...w});return w}
APPS.weather={id:'weather',name:'Weather',icon:'weather',bg:'#2f8fd9',w:560,h:600,render(W){
 W.body.innerHTML=`<form class="tb"><input class="inp cy" placeholder="City, like Kolkata" aria-label="City" style="flex:1" value="${esc(settings.city)}"><button class="btn pri">Show</button><div class="seg un"><button type="button" data-u="C">°C</button><button type="button" data-u="F">°F</button></div></form><div class="wx"></div>`;
 const box=$('.wx',W.body),cy=$('.cy',W.body);let busy=false,err='';
 const T=(c,f)=>Math.round(settings.units==='F'?f:c)+'°';
 const draw=()=>{$$('.un button',W.body).forEach(b=>b.classList.toggle('on',b.dataset.u===settings.units));
  const w=S.items.get('weather');
  if(err){box.innerHTML=`<div class="empty">${esc(err)}</div>`;return}
  if(!w||!w.now){box.innerHTML=`<div class="empty">${busy?'Checking the sky…':'Type a city to see the weather.'}</div>`;return}
  const n=w.now,h=new Date().getHours(),hrs=(w.days[0]?.hours||[]).filter(x=>x.t>=h-2).concat(w.days[1]?.hours||[]).slice(0,8);
  box.innerHTML=`<div class="now"><div class="em" style="font-size:64px">${WXE(n.desc)}</div><div><div class="deg">${T(n.c,n.f)}</div><div><b>${esc(n.desc)}</b> · feels like ${T(n.fc,n.ff)}</div></div><div></div><div class="mut" style="font-size:14px">${esc(w.place)} · humidity ${n.hum}% · wind ${n.wind} km/h</div></div>
   <div class="hrs">${hrs.map(x=>`<div><div class="mut">${pad(x.t)}:00</div><div style="font-size:22px">${WXE(x.desc)}</div><b>${T(x.c,x.f)}</b><div class="mut">${x.rain}% rain</div></div>`).join('')}</div>
   <div class="days">${w.days.map((d,i)=>`<div class="day1"><b>${i?esc(parseYmd(d.date).toLocaleDateString([], {weekday:'long'})):'Today'}</b><div class="em">${WXE(d.desc)}</div><div>${T(d.maxC,d.maxF)} <span class="mut">${T(d.minC,d.minF)}</span></div><small class="mut">${esc(d.desc)}</small></div>`).join('')}</div>
   <div class="row"><small class="mut">${busy?'Updating…':'Updated '+esc(new Date(w.at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}))+' from wttr.in through your Firecrawl connector.'}</small><button class="btn" data-ask type="button">✦ What should I wear?</button></div>`};
 const load=async()=>{const c=cy.value.trim();if(!c||busy)return;busy=true;err='';draw();try{settings.city=c;saveSettings();await getWeather(c)}catch(e){err=errText(e)}busy=false;draw()};
 $('form',W.body).onsubmit=e=>{e.preventDefault();load()};
 $('.un',W.body).onclick=e=>{const b=e.target.closest('button');if(b){settings.units=b.dataset.u;saveSettings();draw()}};
 box.onclick=e=>{if(e.target.closest('[data-ask]'))openApp('claude',{prompt:'Look at the weather in the Weather app and tell me briefly what to wear and whether to take an umbrella today.'})};
 W.ctx=()=>{const w=S.items.get('weather');return w?.now?`Weather in ${w.place}: ${w.now.c}°C, ${w.now.desc}, feels like ${w.now.fc}°C. Next days: ${w.days.map(d=>d.date+' '+d.minC+'–'+d.maxC+'°C '+d.desc).join('; ')}`:'No weather loaded'};
 on(W,draw,['weather']);draw();const w=S.items.get('weather');if(settings.city&&(!w||Date.now()-w.at>1800000))load();
}};

// Claude OS · apps/games.js · App: games.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Games ----------
const CHESS={N:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],K:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],B:[[-1,-1],[-1,1],[1,-1],[1,1]],R:[[-1,0],[1,0],[0,-1],[0,1]]};
const chIsW=p=>p>='A'&&p<='Z';
function chNew(){return {b:'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'.split(''),turn:'w',castle:'KQkq',ep:-1,ply:0}}
function chAttacked(b,sq,by){const r=sq>>3,c=sq&7,W=by==='w',at=(rr,cc)=>rr>=0&&rr<8&&cc>=0&&cc<8?b[rr*8+cc]:null;
 const pr=r+(W?1:-1);for(const dc of[-1,1])if(at(pr,c+dc)===(W?'P':'p'))return true;
 for(const[dr,dc]of CHESS.N)if(at(r+dr,c+dc)===(W?'N':'n'))return true;
 for(const[dr,dc]of CHESS.K)if(at(r+dr,c+dc)===(W?'K':'k'))return true;
 const slide=(dirs,set)=>{for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p!=='.'){if(chIsW(p)===W&&set.includes(p.toUpperCase()))return true;break}rr+=dr;cc+=dc}}return false};
 return slide(CHESS.B,'BQ')||slide(CHESS.R,'RQ')}
function chPseudo(st){const b=st.b,W=st.turn==='w',out=[];
 const add=(f,t,o={})=>out.push({f,t,p:b[f],x:b[t],...o});
 for(let f=0;f<64;f++){const p=b[f];if(p==='.'||chIsW(p)!==W)continue;const r=f>>3,c=f&7,u=p.toUpperCase();
  const own=t=>b[t]!=='.'&&chIsW(b[t])===W,foe=t=>b[t]!=='.'&&chIsW(b[t])!==W;
  if(u==='P'){const d=W?-8:8,last=W?0:7,start=W?6:1,t=f+d;
   if(t>=0&&t<64&&b[t]==='.'){add(f,t,(t>>3)===last?{promo:W?'Q':'q'}:{});if(r===start&&b[t+d]==='.')add(f,t+d,{dbl:1})}
   for(const dc of[-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const tt=f+d+dc;if(tt<0||tt>63)continue;if(foe(tt))add(f,tt,(tt>>3)===last?{promo:W?'Q':'q'}:{});else if(tt===st.ep)add(f,tt,{ep:1,x:W?'p':'P'})}}
  else if(u==='N'||u==='K'){for(const[dr,dc]of CHESS[u]){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const t=rr*8+cc;if(!own(t))add(f,t)}
   if(u==='K'){const by=W?'b':'w',home=W?60:4;if(f===home&&!chAttacked(b,home,by)){
    if(st.castle.includes(W?'K':'k')&&b[home+1]==='.'&&b[home+2]==='.'&&b[home+3]===(W?'R':'r')&&!chAttacked(b,home+1,by)&&!chAttacked(b,home+2,by))add(f,home+2,{cs:'k'});
    if(st.castle.includes(W?'Q':'q')&&b[home-1]==='.'&&b[home-2]==='.'&&b[home-3]==='.'&&b[home-4]===(W?'R':'r')&&!chAttacked(b,home-1,by)&&!chAttacked(b,home-2,by))add(f,home-2,{cs:'q'})}}}
  else{const dirs=u==='B'?CHESS.B:u==='R'?CHESS.R:[...CHESS.B,...CHESS.R];for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const t=rr*8+cc;if(own(t))break;add(f,t);if(b[t]!=='.')break;rr+=dr;cc+=dc}}}}
 return out}
function chMake(st,m){const b=st.b.slice(),W=st.turn==='w';b[m.t]=m.promo||m.p;b[m.f]='.';if(m.ep)b[m.t+(W?8:-8)]='.';
 if(m.cs){const home=W?60:4;if(m.cs==='k'){b[home+1]=b[home+3];b[home+3]='.'}else{b[home-1]=b[home-4];b[home-4]='.'}}
 let cs=st.castle;if(m.p==='K')cs=cs.replace(/[KQ]/g,'');if(m.p==='k')cs=cs.replace(/[kq]/g,'');
 [[63,'K'],[56,'Q'],[7,'k'],[0,'q']].forEach(([sq,ch])=>{if(m.f===sq||m.t===sq)cs=cs.replace(ch,'')});
 return {b,turn:W?'b':'w',castle:cs,ep:m.dbl?(m.f+m.t)/2:-1,ply:st.ply+1}}
function chLegal(st){return chPseudo(st).filter(m=>{const n=chMake(st,m);return !chAttacked(n.b,n.b.indexOf(st.turn==='w'?'K':'k'),n.turn)})}
const chInCheck=st=>chAttacked(st.b,st.b.indexOf(st.turn==='w'?'K':'k'),st.turn==='w'?'b':'w');
const CH_V={P:100,N:320,B:330,R:500,Q:900,K:0};
function chEval(b){let s=0;for(let i=0;i<64;i++){const p=b[i];if(p==='.')continue;const u=p.toUpperCase(),W=chIsW(p),r=i>>3,c=i&7;let v=CH_V[u];
  const cen=3.5-Math.max(Math.abs(3.5-r),Math.abs(3.5-c));if(u==='N'||u==='B')v+=cen*8;if(u==='P')v+=(W?6-r:r-1)*6+(c>1&&c<6?cen*3:0);if(u==='Q')v+=cen*2;s+=W?v:-v}return s}
function chSearch(st,depth,alpha,beta,ply){const ms=chLegal(st);if(!ms.length)return chInCheck(st)?-100000+ply:0;
 if(depth<=0){const e=chEval(st.b);return st.turn==='w'?e:-e}
 ms.sort((a,b)=>(b.x!=='.'?CH_V[b.x.toUpperCase()]*10-CH_V[b.p.toUpperCase()]:0)+(b.promo?800:0)-((a.x!=='.'?CH_V[a.x.toUpperCase()]*10-CH_V[a.p.toUpperCase()]:0)+(a.promo?800:0)));
 for(const m of ms){const v=-chSearch(chMake(st,m),depth-1,-beta,-alpha,ply+1);if(v>alpha)alpha=v;if(alpha>=beta)break}return alpha}
function chBest(st,depth){const ms=chLegal(st);if(!ms.length)return null;let best=[],bv=-Infinity;
 for(const m of ms.sort(()=>Math.random()-.5)){const v=-chSearch(chMake(st,m),depth-1,-Infinity,-bv+1,1)+(depth===1?Math.random()*40:0);if(v>bv){bv=v;best=[m]}else if(v===bv)best.push(m)}return best[0]}
const sqName=i=>'abcdefgh'[i&7]+(8-(i>>3));
const CH_GLYPH={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const CH_NAME={K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight',P:'pawn'};
const WORDS='about above actor acute adapt admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter amber angel anger angle angry apart apple apply arena argue arise armor array arrow aside asset audio award aware awful bacon badge basic basin beach beard beast begin being below bench berry birth black blade blame blank blast blaze blend bless blind block bloom board boast bonus boost booth brain brand brave bread break brick bride brief bring broad brook brown brush build bunch burst cabin cable camel candy cargo carry catch cause chain chair chalk charm chart chase cheap check cheek chess chest chief child chill choir civic claim class clean clear clerk click cliff climb clock close cloth cloud coach coast color coral couch count court cover craft crane crash crawl cream crest crime crisp crowd crown crust curve cycle daily dance dealt death debut delay delta dense depth diary dizzy dough draft drain drama dream dress drift drill drink drive eager early earth eight elbow elder elite empty enemy enjoy enter entry equal error essay event exact exist extra fable faint faith false fancy feast fence ferry fever fiber field fifth fight final flame flash fleet flesh float flock flood floor flour fluid flute focus force forge forth forum found frame fresh front frost fruit fully funny giant given glass globe glory glove grace grade grain grand grant grape grass great green greet grief grill grind group grove guard guess guest guide habit happy harsh heart heavy hedge hello hobby honey honor horse hotel house human humor ideal image index inner input irony ivory jelly jewel joint judge juice knife knock label labor large laser later laugh layer learn lemon level light limit linen liver lodge logic loose lucky lunar lunch magic major maker mango maple march match mayor medal metal meter might minor model money month moral motor mount mouse mouth movie music naive nerve never night noble noise north novel nurse ocean offer often olive onion opera orbit order organ other otter outer owner paint panel paper party pasta patch peace peach pearl pedal penny phase phone photo piano piece pilot pitch pixel pizza place plain plane plant plate plaza point polar porch pound power press price pride prime print prize proof proud pulse punch pupil quart queen quest quick quiet quilt quote radar radio raise rally ranch range rapid raven reach react ready realm rebel relax reply rider ridge rifle right rigid river roast robin robot rocky round route royal rural salad sauce scale scarf scene scent scope score scout sense serve seven shade shake shape share shark sharp sheep shelf shell shift shine shirt shock shore short shout sight silly since skill skirt slate sleep slice slide slope smart smile smoke snack snake solar solid solve sound south space spare spark speak speed spell spend spice spine spoon sport spray squad stack staff stage stair stamp stand start state steam steel steep stick still stock stone storm story stove straw strip study style sugar suite sunny super swamp sweet swing sword table taste teach theme thick thing think three throw thumb tiger tight timer title toast today token torch total touch tough tower track trade trail train treat trend trial tribe trick truck truly trust truth tulip tutor twist uncle under union unity upper urban usage usual valid value vapor vault video vital vivid vocal voice wagon waste watch water whale wheat wheel while white whole woman world worry worth wrist write yacht young youth zebra'.split(' ');
const gstats=()=>S.items.get('gamestats')||{id:'gamestats',type:'gamestats',chess:{},word:{played:0,won:0,streak:0,best:0,dist:[0,0,0,0,0,0]}};
function gsave(fn){const g=JSON.parse(JSON.stringify(gstats()));fn(g);put(g)}
APPS.games={id:'games',name:'Games',icon:'games',bg:'#3b3156',w:760,h:640,render(W,args){
 let tab=args.tab||'chess';
 W.body.innerHTML=`<div class="games"><div class="tb"><div class="seg gtab">${[['chess','Chess'],['word','Word guess'],['scores','Scores']].map(([k,l])=>`<button data-t="${k}">${l}</button>`).join('')}</div><span style="flex:1"></span><button class="btn gmines">Mines</button></div><div class="gbody"></div></div>`;
 const B=W.body,gb=$('.gbody',B);let cleanup=null;
 const show=()=>{cleanup?.();cleanup=null;$$('.gtab button',B).forEach(b=>b.classList.toggle('on',b.dataset.t===tab));gb.innerHTML='';cleanup=(tab==='chess'?chessUI:tab==='word'?wordUI:scoresUI)(gb,W)};
 $('.gtab',B).onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;show()}};
 $('.gmines',B).onclick=()=>openApp('mines');
 W.onArgs=a=>{if(a?.tab){tab=a.tab;show()}};
 const pc=W.onClose;W.onClose=()=>{cleanup?.();pc?.()};
 show();
}};
const CHG={st:null,hist:[],moves:[],level:'medium',over:'',busy:false};
function chessUI(box,W){
 if(!CHG.st)CHG.st=chNew();let selSq=-1,hint='';
 box.innerHTML=`<div class="chess"><div class="cboard" role="grid" aria-label="Chess board"></div><div class="cside"><div class="seg clv">${[['easy','Easy'],['medium','Medium'],['hard','Hard']].map(([k,l])=>`<button data-l="${k}">${l}</button>`).join('')}</div><div class="cst" aria-live="polite"></div><div class="row" style="justify-content:flex-start;gap:6px"><button class="btn pri cnew">New game</button><button class="btn cundo">Undo</button><button class="btn chint">✦ Ask Claude</button></div><div class="chh mut" aria-live="polite"></div><ol class="cml"></ol></div></div>`;
 const bd=$('.cboard',box);
 const legal=()=>CHG.over?[]:chLegal(CHG.st);
 const status=()=>{const s=$('.cst',box);if(CHG.over)s.textContent=CHG.over;else if(CHG.busy)s.textContent='Claude is thinking…';else s.textContent=(chInCheck(CHG.st)?'Check! ':'')+'Your move (white).'};
 const draw=()=>{const ms=legal(),tg=new Set(ms.filter(m=>m.f===selSq).map(m=>m.t));const last=CHG.moves[CHG.moves.length-1];
  bd.innerHTML=CHG.st.b.map((p,i)=>`<button data-i="${i}" class="${((i>>3)+(i&7))%2?'dk':'lt'}${i===selSq?' sel':''}${tg.has(i)?' tg':''}${last&&(last.f===i||last.t===i)?' lm':''}" aria-label="${sqName(i)}${p!=='.'?' '+(chIsW(p)?'white':'black')+' '+CH_NAME[p.toUpperCase()]:''}">${p!=='.'?`<span class="${chIsW(p)?'pw':'pb'}">${CH_GLYPH[p]}</span>`:''}</button>`).join('');
  $$('.clv button',box).forEach(b=>b.classList.toggle('on',b.dataset.l===CHG.level));
  $('.cml',box).innerHTML=CHG.moves.reduce((a,m,i)=>{if(i%2===0)a.push([m]);else a[a.length-1].push(m);return a},[]).map(p=>`<li>${p.map(m=>esc(m.san)).join(' ')}</li>`).join('');$('.cml',box).scrollTop=1e6;
  $('.chh',box).textContent=hint;status()};
 const san=(st,m)=>(m.cs==='k'?'O-O':m.cs==='q'?'O-O-O':(m.p.toUpperCase()==='P'?'':m.p.toUpperCase())+sqName(m.f)+(m.x!=='.'?'x':'-')+sqName(m.t)+(m.promo?'=Q':''));
 const finish=()=>{const ms=chLegal(CHG.st);let res=null;
  if(!ms.length){if(chInCheck(CHG.st)){res=CHG.st.turn==='w'?'l':'w';CHG.over=res==='w'?'Checkmate. You win! 🎉':'Checkmate. Claude wins this one.'}else{res='d';CHG.over='Stalemate. It\'s a draw.'}}
  else if(CHG.st.ply>=300){res='d';CHG.over='Draw by move limit.'}
  else if(CHG.st.b.every(p=>p==='.'||p.toUpperCase()==='K')){res='d';CHG.over='Only kings left. Draw.'}
  if(res){gsave(g=>{const k=CHG.level;g.chess[k]=g.chess[k]||{w:0,l:0,d:0};g.chess[k][res]++});announce(CHG.over)}};
 const play=m=>{CHG.hist.push(CHG.st);m.san=san(CHG.st,m);CHG.moves.push(m);CHG.st=chMake(CHG.st,m);finish()};
 const reply=()=>{if(CHG.over||CHG.st.turn!=='b')return;CHG.busy=true;draw();
  setTimeout(()=>{const m=chBest(CHG.st,CHG.level==='easy'?1:CHG.level==='medium'?3:4);CHG.busy=false;if(m){play(m);announce('Claude played '+CH_NAME[m.p.toUpperCase()]+' to '+sqName(m.t))}draw()},60)};
 bd.onclick=e=>{const b=e.target.closest('button');if(!b||CHG.busy||CHG.over||CHG.st.turn!=='w')return;const i=+b.dataset.i,p=CHG.st.b[i];
  const m=legal().find(x=>x.f===selSq&&x.t===i);if(m){selSq=-1;hint='';play(m);draw();reply();return}
  selSq=p!=='.'&&chIsW(p)&&selSq!==i?i:-1;draw()};
 $('.clv',box).onclick=e=>{const b=e.target.closest('button');if(b){CHG.level=b.dataset.l;draw()}};
 $('.cnew',box).onclick=()=>{CHG.st=chNew();CHG.hist=[];CHG.moves=[];CHG.over='';selSq=-1;hint='';draw()};
 $('.cundo',box).onclick=()=>{if(CHG.busy||!CHG.hist.length)return;let n=CHG.st.turn==='w'?2:1;if(CHG.over&&CHG.st.turn==='b')n=1;while(n--&&CHG.hist.length){CHG.st=CHG.hist.pop();CHG.moves.pop()}CHG.over='';selSq=-1;draw()};
 $('.chint',box).onclick=async()=>{if(CHG.over||CHG.busy)return;hint='Claude is looking at the board…';draw();
  try{const s=await getSample();const rows=[];for(let r=0;r<8;r++)rows.push((8-r)+' '+CHG.st.b.slice(r*8,r*8+8).join(' '));
   const r=await s(`We are playing chess. I am white (uppercase), you are black (lowercase); dots are empty squares.\n${rows.join('\n')}\n  a b c d e f g h\nMoves so far: ${CHG.moves.map(m=>m.san).join(' ')||'none'}.\nMy legal moves: ${chLegal(CHG.st).map(m=>sqName(m.f)+sqName(m.t)).join(', ')}.\nIn two or three short sentences, suggest a good move for me from that list and say why, like a friendly coach.`,{modelTier:settings.tier});hint=String(r.text||'').trim()}
  catch(e){hint=errText(e)}draw()};
 W.ctx=()=>`Chess game, Claude OS engine on ${CHG.level}. Moves: ${CHG.moves.map(m=>m.san).join(' ')||'none'}. ${CHG.over||''}`;
 draw();if(CHG.st.turn==='b'&&!CHG.over)reply();
 return null;
}
const WG={word:'',rows:[],cur:'',over:false,clue:''};
function wordUI(box,W){
 if(!WG.word)WG.word=WORDS[Math.floor(Math.random()*WORDS.length)];
 box.innerHTML=`<div class="wordg"><div class="wgrid" role="grid" aria-label="Guesses"></div><div class="wst" aria-live="polite"></div><div class="kbd"></div><div class="row" style="justify-content:center;gap:6px"><button class="btn wnew">New word</button><button class="btn wclue">✦ Ask Claude for a clue</button></div><div class="mut wcl" aria-live="polite" style="text-align:center;font-size:14px"></div></div>`;
 const score=g=>{const r=Array(5).fill('x'),w=WG.word.split('');g.split('').forEach((c,i)=>{if(c===w[i]){r[i]='g';w[i]=null}});g.split('').forEach((c,i)=>{if(r[i]==='g')return;const k=w.indexOf(c);if(k>=0){r[i]='y';w[k]=null}});return r};
 const draw=()=>{const rows=[...WG.rows.map(g=>({g,s:score(g)})),...(WG.over?[]:[{g:WG.cur,s:null}])];while(rows.length<6)rows.push({g:'',s:null});
  $('.wgrid',box).innerHTML=rows.slice(0,6).map(r=>`<div class="wrow">${[0,1,2,3,4].map(i=>`<span class="${r.s?r.s[i]:''}">${esc((r.g[i]||'').toUpperCase())}</span>`).join('')}</div>`).join('');
  const known={};WG.rows.forEach(g=>score(g).forEach((s,i)=>{const c=g[i];if(known[c]!=='g')known[c]=s==='g'?'g':known[c]==='y'?'y':s}));
  $('.kbd',box).innerHTML=['qwertyuiop','asdfghjkl','⏎zxcvbnm⌫'].map(r=>`<div>${[...r].map(c=>`<button data-k="${c}" class="${known[c]||''}" aria-label="${c==='⏎'?'Enter':c==='⌫'?'Delete':c}">${c==='⏎'?'Enter':c==='⌫'?'⌫':c.toUpperCase()}</button>`).join('')}</div>`).join('');
  $('.wcl',box).textContent=WG.clue};
 const say=t=>{$('.wst',box).textContent=t};
 const key=k=>{if(WG.over)return;if(k==='⌫'||k==='Backspace'){WG.cur=WG.cur.slice(0,-1)}else if(k==='⏎'||k==='Enter'){if(WG.cur.length<5){say('Five letters, please.');return}
   WG.rows.push(WG.cur);const g=WG.cur;WG.cur='';
   if(g===WG.word){WG.over=true;say('You got it in '+WG.rows.length+'! 🎉');gsave(s=>{s.word.played++;s.word.won++;s.word.streak++;s.word.best=Math.max(s.word.best,s.word.streak);s.word.dist[WG.rows.length-1]++});announce('Correct')}
   else if(WG.rows.length>=6){WG.over=true;say('The word was '+WG.word.toUpperCase()+'.');gsave(s=>{s.word.played++;s.word.streak=0})}
   else{say('');announce(score(g).map((s,i)=>g[i]+' '+(s==='g'?'right place':s==='y'?'wrong place':'not in word')).join(', '))}}
  else if(/^[a-z]$/i.test(k)&&WG.cur.length<5)WG.cur+=k.toLowerCase();draw()};
 $('.kbd',box).onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.k)};
 const kd=e=>{if(WM.top!==W||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea'))return;if(/^[a-z]$/i.test(e.key)||e.key==='Enter'||e.key==='Backspace'){e.preventDefault();key(e.key)}};
 addEventListener('keydown',kd);
 $('.wnew',box).onclick=()=>{if(!WG.over&&WG.rows.length)gsave(s=>{s.word.played++;s.word.streak=0});Object.assign(WG,{word:WORDS[Math.floor(Math.random()*WORDS.length)],rows:[],cur:'',over:false,clue:''});say('');draw()};
 $('.wclue',box).onclick=async()=>{if(WG.over)return;WG.clue='Claude is thinking of a clue…';draw();try{const s=await getSample();const r=await s(`Give a short cryptic but fair one-sentence clue for the English word "${WG.word}" in a word-guessing game. Never say the word or any word containing it, and do not spell it out. Reply with the clue only.`,{modelTier:'default'});WG.clue='Clue: '+String(r.text||'').trim().replace(new RegExp(WG.word,'ig'),'•••••')}catch(e){WG.clue=errText(e)}draw()};
 W.ctx=()=>`Word guess game. Guesses so far: ${WG.rows.join(', ')||'none'}. (Do not reveal the answer.)`;
 draw();return()=>removeEventListener('keydown',kd);
}
function scoresUI(box){const g=gstats(),w=g.word,max=Math.max(1,...w.dist);
 box.innerHTML=`<div class="scores"><div class="card"><b>Chess against Claude</b><table class="sct"><tr><th>Level</th><th>Won</th><th>Lost</th><th>Drawn</th></tr>${['easy','medium','hard'].map(k=>{const s=g.chess[k]||{w:0,l:0,d:0};return `<tr><td>${k[0].toUpperCase()+k.slice(1)}</td><td>${s.w}</td><td>${s.l}</td><td>${s.d}</td></tr>`}).join('')}</table></div>
 <div class="card"><b>Word guess</b><div class="row" style="justify-content:flex-start;gap:22px">${[['Played',w.played],['Won',w.won],['Win rate',w.played?Math.round(w.won/w.played*100)+'%':'–'],['Streak',w.streak],['Best streak',w.best]].map(([l,v])=>`<div><div style="font-size:22px;font-weight:700">${v}</div><small class="mut">${l}</small></div>`).join('')}</div>${w.dist.map((n,i)=>`<div class="dbar"><span>${i+1}</span><i style="width:${Math.max(4,n/max*100)}%">${n}</i></div>`).join('')}</div>
 <p class="mut" style="font-size:13px">Scores sync with your Claude account.</p></div>`;return null}

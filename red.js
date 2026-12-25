/* La Jarana en red: el celular del anfitrión manda y cada jugador recibe solo su pantalla. */
const BROKERS=window.JARANA_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const uid=()=>Math.random().toString(36).slice(2,10);
const me={id:load('pid',null)||uid(),name:load('pname','')};save('pid',me.id);
let cli=null,isHost=false,code='',R=null,lastView='',viewObj=null,deadline=0,strokes=[],strokeRound='',watchdog;
const base=()=>'lajarana/v1/'+code;
const pub=(t,o,retain=false)=>cli?.publish(base()+t,JSON.stringify(o),{retain,qos:t==='/d'?0:1});

function connect(onUp){
 cli?.end(true);
 const url=BROKERS[+code[0]%BROKERS.length];
 cli=mqtt.connect(url,{clientId:'lj_'+uid(),reconnectPeriod:2000,connectTimeout:8000,
  will:isHost?undefined:{topic:base()+'/a',payload:JSON.stringify({id:me.id,a:'off'}),qos:1,retain:false}});
 cli.on('connect',()=>{cli.subscribe(isHost?[base()+'/a',base()+'/d']:[base()+'/v/'+me.id,base()+'/d',base()+'/e'],{qos:1},()=>onUp());net(true)});
 cli.on('close',()=>net(false));
 cli.on('message',(t,m)=>{let o;try{o=JSON.parse(m)}catch{return}
  if(t.endsWith('/d')){if(isHost&&o.r===strokeRound&&o.from!==me.id)keep(o);return stroke(o)}
  if(t.endsWith('/e')){lastRx=Date.now();return o.to===me.id||o.to==='*'?onEvent(o):null}
  lastRx=Date.now();net(true);
  if(isHost)hostMsg(o);else{clearTimeout(watchdog);render(o)}});
}
function net(ok){let e=$('#net');if(!e){e=document.createElement('div');e.id='net';e.setAttribute('role','status');document.body.append(e)}e.textContent=ok?'':'Reconectando…';e.hidden=ok}
const send=(a,v)=>{if(isHost)hostMsg({id:me.id,a,v});else pub('/a',{id:me.id,name:me.name,a,v})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cli&&code){awake();isHost?sync():send('join')}});

/* ---------- entrada ---------- */
function online(pre){stop();
 show(head('Cada uno en su celular')+`<div class="card"><h3>Tu nombre</h3><input class="field" id="nm" maxlength="14" autocomplete="off" value="${esc(me.name)}" placeholder="¿Cómo te llamas?"><p class="mut" id="er" role="status" style="margin-top:8px"></p></div>
 <div class="card"><h3>Entrar a una sala</h3><input class="field" id="cd" inputmode="numeric" maxlength="5" placeholder="Código de 5 números" value="${esc(pre||'')}"><button class="btn g" data-a="join">Unirme</button></div>
 <button class="btn y" data-a="host">${I('people')} Crear sala nueva</button>`,{home,join,host});
 const name=()=>{const n=$('#nm').value.trim();if(!n){$('#er').textContent='Primero escribe tu nombre.';$('#nm').focus();return false}me.name=n;save('pname',n);return true};
 function join(){if(!name())return;const c=$('#cd').value.trim();if(!/^\d{5}$/.test(c))return $('#er').textContent='El código tiene 5 números.';
  code=c;isHost=false;lastView='';awake();waiting('Buscando la sala…');
  connect(()=>{startBeat();send('join');clearTimeout(watchdog);watchdog=setTimeout(()=>{if(!viewObj)waiting('No responde la sala. Revisa el código y que el anfitrión tenga la app abierta.')},7000)})}
 function host(){if(!name())return;const old=load('room',null);
  R=old&&Date.now()-old.at<43200000?old:{code:String(10000+Math.random()*90000|0),players:[],at:Date.now()};
  code=R.code;isHost=true;G=null;awake();R.players=R.players.filter(p=>p.id!==me.id);R.players.unshift({id:me.id,name:me.name,score:0,on:true});
  waiting('Abriendo la sala…');connect(()=>{startBeat();sync()})}
}
function waiting(t){viewObj=null;show(`<div class="stage big-c"><span class="spin">${I('star')}</span><p style="margin-top:16px">${esc(t)}</p></div><button class="btn o" data-a="x">Salir</button>`,{x:leave})}
function leave(){stop();if(cli){if(!isHost)send('off');else{R.players.forEach(p=>p.id!==me.id&&pub('/v/'+p.id,{icon:'clock',big:'La sala se cerró',end:1},true));save('room',null)}cli.end();cli=null}
 code='';R=null;G=null;viewObj=null;lastView='';clearTimeout(hostT);stopBeat();music(null);danger(false);net(true);history.replaceState(null,'',location.pathname);home()}

/* ---------- pantalla de cada jugador ---------- */
function render(v){
 if(aiOpen())return;
 viewObj=v;music(v.music||null);danger(v.danger);if(v.left!=null)deadline=Date.now()+v.left*1000;
 const key=JSON.stringify({...v,left:0});if(key===lastView&&document.querySelector('#net-root'))return;lastView=key;
 const old=$('#gs'),keep=old&&{v:old.value,f:document.activeElement===old,q:old.dataset.q};
 if(v.round!==strokeRound){strokeRound=v.round;strokes=[]}
 const btn=(b)=>`<button class="btn ${b.s||'o'}" data-a="act" data-v="${esc(JSON.stringify([b.a,b.v??null]))}" ${b.off?'disabled':''}>${esc(b.t)}</button>`;
 show(`<div id="net-root"></div><div class="top"><button class="back" data-a="x" aria-label="Salir de la sala">${I('back')}</button><h2>${esc(v.title||'La Jarana')}</h2><span class="chip">${esc(code)}</span></div>
 ${v.left!=null?'<div class="timer" id="t"></div>':''}
 ${v.how?howHTML(v.how):''}${v.count?'<div class="count" id="cnt">3</div>':''}${v.ready?`<div class="players">${v.ready.map(([n,y])=>`<span class="${y?'y':''}">${esc(n)} ${y?'✓':'…'}</span>`).join('')}</div>`:''}
 <div class="big-c">${v.icon&&ART[v.icon]?EMO(v.icon):''}${v.small?`<p>${esc(v.small)}</p>`:''}${v.big?`<div class="word">${esc(v.big)}</div>`:''}${v.text?`<p>${esc(v.text)}</p>`:''}</div>
 ${v.qr?`<div class="card big-c"><div id="qr"></div><p>Escanea o entra con el código</p><div class="word">${esc(code)}</div><button class="chip" data-a="copy">Copiar enlace</button></div>`:''}
 ${v.canvas?`<canvas id="pad" width="600" height="600" aria-label="Pizarra"></canvas>${v.canvas==='draw'?`<div class="chips" style="justify-content:center;margin:10px 0">${['#190f33','#d3124f','#0b8566','#1d8fe0','#ffb81c','#8a5a2b'].map((c,i)=>`<button class="chip swatch" data-a="ink" data-v="${c}" style="background:${c}" aria-label="Color ${i+1}" aria-pressed="false"></button>`).join('')}<button class="chip" data-a="clear">Borrar todo</button></div>`:''}`:''}
 ${v.input?`<form class="card row" id="f"><input class="field" id="gs" data-q="${esc(v.input.a+v.round)}" maxlength="80" autocomplete="off" placeholder="${esc(v.input.ph)}"><button class="btn g" style="flex:0 0 96px;margin:0">Enviar</button></form>`:''}
 ${v.cats?`<div class="card" style="margin-top:14px"><h3>Categoría (Mentiroso, Dibuja y Mímica)</h3>${chips('cat',v.cats.map(c=>[c,c]),v.cat)}<button class="chip" data-a="ai" style="margin-top:8px">${I('star')} Crear con IA</button></div>`:''}
 ${v.card?roleCard(v.card.imp,v.card.word,v.card.hint):''}
 ${v.games?`<div class="games" style="margin-top:8px">${v.games.map(g=>`<button class="game" style="--a:${g.c};${g.off?'opacity:.5':''}" data-a="act" data-v="${esc(JSON.stringify(['_start',g.k]))}" ${g.off?'disabled':''}>${I(HOW[g.k][0])}<b>${HOW[g.k][1]}</b><small>${g.off?'Mínimo '+g.min:''}</small></button>`).join('')}</div>`:''}
 ${v.play==='gifts'?'<div id="area"></div><h2 style="text-align:center;margin:8px" id="mine"></h2><div id="board"></div>':''}
 ${v.play==='reflex'?`<div class="orb" id="orb" style="background:${v.go?'#12a457':'#c8102e'}">${v.done?'Listo':v.go?'¡TOCA!':'Espera…'}</div>`:''}
 ${v.play==='bells'?`<button class="orb" id="bell" data-a="bell" style="background:${v.color}">${I('party')}</button>`:''}
 ${(v.buttons||[]).map(btn).join('')}
 ${v.list?.length?`<div class="card" style="margin-top:14px">${v.list.map(([a,b])=>`<div class="score"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join('')}</div>`:''}
 ${(v.host||[]).map(btn).join('')}`,
 {x:(_,b)=>{if(b.dataset.sure)leave();else{b.dataset.sure=1;b.textContent='¿Salir?';setTimeout(()=>{delete b.dataset.sure;b.innerHTML=I('back')},2500)}},
  act:(j,b)=>{const[a,val]=JSON.parse(j);tone(700,.06);buzz(20);send(a,val)},
  cat:c=>send('_cat',c),ai:()=>aiScreen('words',()=>{pick.cat=liarCfg.cat;lastView='';sync()}),
  ink:c=>{ink=c},clear:()=>{strokes=[];if(isHost&&G)G.strokes=[];paint();pub('/d',{r:strokeRound,clear:1})},
  bell:()=>{ringBell(viewObj.note);send('tap')},
  copy:(_,b)=>navigator.clipboard?.writeText(link()).then(()=>b.textContent='¡Copiado!').catch(()=>b.textContent=link())});
 if(v.qr&&window.qrcode){const q=qrcode(0,'M');q.addData(link());q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}
 if(v.input){const i=$('#gs');if(keep&&keep.q===i.dataset.q){i.value=keep.v;if(keep.f)i.focus()}
  $('#f').onsubmit=e=>{e.preventDefault();const t=i.value.trim();if(t){send(v.input.a,t);i.value=''}}}
 if(v.canvas)pad(v.canvas==='draw');
 if(v.fx==='win'){confetti();fanfare()}else if(v.fx==='boom'){boom();confetti()}else if(v.fx==='ding')ding();
 clockTick();holdCard();if(v.drum)drumroll();
 if(v.count){let n=3;const step=()=>{const e=$('#cnt');if(!e)return;e.textContent=n||'¡YA!';tone(n?520:1040,.2);e.style.animation='none';e.offsetWidth;e.style.animation='';if(n--)setTimeout(step,850)};step()}
 if(v.play==='gifts')gifts();else clearInterval(giftT);
 if(v.play==='reflex')reflex(v);
}
const aiOpen=()=>isHost&&!!$('#q')&&!!$('#gen');
const link=()=>location.origin+location.pathname+'?s='+code;
let clockOn;
function clockTick(){clearTimeout(clockOn);const e=$('#t');if(!e)return;const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));e.textContent=s;e.classList.toggle('low',s<=10);if(s)clockOn=setTimeout(clockTick,250)}

/* ---------- pizarra ---------- */
let ink='#190f33';
const keep=o=>{if(!G)return;if(o.clear)G.strokes=[];else if(Array.isArray(o.s)&&!o.all)(G.strokes=G.strokes||[]).push(...o.s)};
function line(c,s){c.strokeStyle=s[4];c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3]);c.stroke()}
function paint(){const c=$('#pad')?.getContext('2d');if(!c)return;c.clearRect(0,0,600,600);strokes.forEach(s=>line(c,s))}
function stroke(o){if(o.r!==strokeRound||o.from===me.id||o.for&&o.for!==me.id)return;if(o.all)strokes=[];if(o.clear){strokes=[];return paint()}if(!Array.isArray(o.s))return;const c=$('#pad')?.getContext('2d');o.s.forEach(s=>{strokes.push(s);c&&line(c,s)})}
function pad(canDraw){const el=$('#pad');paint();if(!canDraw)return;let p=null,buf=[],last=0;
 const at=e=>{const r=el.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*600),Math.round((e.clientY-r.top)/r.height*600)]};
 const flush=()=>{if(buf.length){const o={r:strokeRound,from:me.id,s:buf};pub('/d',o);if(isHost)keep(o);buf=[]}last=Date.now()};
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);p=at(e)};
 el.onpointermove=e=>{if(!p)return;const q=at(e),s=[...p,...q,ink];strokes.push(s);buf.push(s);line(el.getContext('2d'),s);p=q;if(Date.now()-last>90)flush()};
 el.onpointerup=el.onpointercancel=()=>{p=null;flush()};
}

/* ---------- eventos, latidos y juegos táctiles ---------- */
let lastRx=Date.now(),beatT,evilT,seen={},standings=[];
const ev=(to,o)=>{const m={...o,to};if(to==='*'){pub('/e',m);onEvent(m)}else if(to===me.id)onEvent(m);else pub('/e',m)};
function onEvent(o){if(o.fx==='ring')ringBell(o.note);else if(o.fx==='board')drawBoard(o.list);else if(o.fx==='buzz'){nope();buzz([200,80,200])}}
function startBeat(){stopBeat();lastRx=Date.now();
 beatT=setInterval(()=>{if(isHost){const now=Date.now();let ch=false;R.players.forEach(p=>{if(p.id!==me.id&&p.on&&now-(seen[p.id]||now)>15000){p.on=false;ch=true}seen[p.id]=seen[p.id]||now});if(ch&&G?.stage==='intro')checkReady();sync()}
   else{pub('/a',{id:me.id,a:'ping'});if(Date.now()-lastRx>12000){net(false);send('join')}}},4000);
}
function stopBeat(){clearInterval(beatT);clearTimeout(evilT);clearInterval(giftT);seen={};G?.stopT?.()}
function ringBell(f){f=+f||880;tone(f,1,'sine',0,.3);tone(f*2.01,.6,'sine',0,.12);tone(f*3,.3,'sine',0,.06);buzz(60);const b=$('#bell');if(b){b.classList.remove('ring');b.offsetWidth;b.classList.add('ring')}}
let giftT,giftN=0,giftRound='';
function gifts(){const area=$('#area');if(!area)return;clearInterval(giftT);if(giftRound!==strokeRound){giftRound=strokeRound;giftN=0;standings=[]}let sent=-1;const show_=()=>$('#mine')&&($('#mine').textContent='Atrapados: '+giftN);show_();drawBoard(standings);
 let k=0;giftT=setInterval(()=>{if(!area.isConnected)return clearInterval(giftT);if(++k%3===0&&sent!==giftN){sent=giftN;send('score',giftN)}
  const coal=Math.random()<.2,b=document.createElement('button');b.setAttribute('aria-label',coal?'carbón':'regalo');b.innerHTML=coal?'<svg viewBox="0 0 64 64"><path fill="#222" stroke="#777" stroke-width="3" d="M14 20l18-12 20 10 6 22-18 18-26-8L6 34z"/></svg>':I('vr');
  b.style.left=Math.random()*80+2+'%';b.style.animationDuration=2+Math.random()*1.4+'s';b.onpointerdown=()=>{giftN=Math.max(0,giftN+(coal?-3:1));coal?nope():tone(700+Math.random()*600,.09);show_();b.remove()};b.onanimationend=()=>b.remove();area.append(b)},330)}
function drawBoard(list){standings=list||[];const e=$('#board');if(!e)return;const max=Math.max(10,...standings.map(x=>x[1]));e.innerHTML=standings.map(([n,p])=>`<div class="bar"><u style="width:${p/max*100}%"></u><span>${esc(n)}</span><span>${+p}</span></div>`).join('')}
let goAt={},tapped='';
function reflex(v){const o=$('#orb');if(!o||v.done)return;if(v.go){if(!goAt[v.round]){goAt[v.round]=performance.now();tone(1200,.2,'square');buzz(100)}}
 o.onpointerdown=()=>{if(tapped===v.round)return;tapped=v.round;const ms=v.go?Math.round(performance.now()-goAt[v.round]):-1;o.textContent=ms<0?'¡Muy pronto!':ms+' ms';ms<0?nope():ding();send('hit',{r:v.round,ms})}}

/* ---------- anfitrión ---------- */
let G=null,hostT,pick={cat:'Navidad'};
const P=id=>R.players.find(p=>p.id===id), name=id=>P(id)?.name||'?';
const online_=()=>R.players.filter(p=>p.on);
const after=(secs,f)=>{clearTimeout(hostT);G.end=Date.now()+secs*1000;const g=G;hostT=setTimeout(()=>{if(G===g){f();sync()}},secs*1000)};
const noTimer=()=>{clearTimeout(hostT);if(G)G.end=0};
const ranking=()=>[...R.players].sort((a,b)=>b.score-a.score).map((p,i)=>[`${i+1}. ${p.name}`,p.score+' pts']);
const choose=(a,ids,s='o')=>ids.map(id=>({a,v:id,t:name(id),s}));
const HOSTBTN={lobby:{a:'_lobby',t:'Terminar juego y volver a la sala',s:'o'}};
function sync(){if(!R)return;R.at=Date.now();save('room',R);
 for(const p of R.players){const v=!G?lobby(p):G.stage==='play'?NET[G.k].view(p):preview(p);v.round=v.round||(G?G.k+G.n:'lobby');
  if(G){if(G.end&&!v.noClock)v.left=Math.max(0,Math.round((G.end-Date.now())/1000));if(p.id===me.id)v.host=[...(v.host||[]),HOSTBTN.lobby]}
  if(p.id===me.id)render(v);else pub('/v/'+p.id,v,true)}}
function hostMsg(m){if(!R||typeof m?.id!=='string'||typeof m.a!=='string')return;let p=P(m.id);
 if(m.a==='ping'){if(!p)return;seen[p.id]=Date.now();if(!p.on){p.on=true;sync()}return}
 if(m.a==='join'){seen[m.id]=Date.now();if(G?.strokes?.length&&m.id!==me.id)setTimeout(()=>pub('/d',{r:strokeRound,for:m.id,all:1,s:G?.strokes?.slice(-1500)||[]}),500);const nm=String(m.name??me.name).trim().slice(0,14)||'Invitado';
  if(!p){if(R.players.length>=20||!/^[a-z0-9]{4,12}$/.test(m.id))return;let n=nm,i=2;while(R.players.some(x=>x.name===n))n=nm+' '+i++;R.players.push({id:m.id,name:n,score:0,on:true});tone(900,.1)}else p.on=true;return sync()}
 if(!p)return;if(m.a==='off'){p.on=false;return sync()}
 if(m.a[0]==='_'){if(m.id!==me.id)return;
  if(m.a==='_lobby'){noTimer();G?.stopT?.();G=null}else if(m.a==='_cat')pick.cat=m.v;
  else if(m.a==='_start'){const g=NET[m.v];if(!g||online_().length<g.min)return;noTimer();G={k:m.v,n:1,end:0,stage:'intro',ready:{}}}
  else if(m.a==='_cfg'){if(m.v==='hint')pick.hint=pick.hint===false;else pick.imp=(pick.imp||1)%3+1}
  else if(m.a==='_go'){if(G?.stage==='intro')countdown()}
  else if(m.a==='_kick')R.players=R.players.filter(x=>x.id!==m.v);
  else G&&NET[G.k].act(p,m.a,m.v);return sync()}
 if(!G)return;if(G.stage!=='play'){if(m.a==='ready'&&G.stage==='intro'){G.ready[p.id]=1;checkReady();sync()}return}
 if(NET[G.k].act(p,m.a,m.v)!==false)sync()}
function checkReady(){if(G?.stage==='intro'&&all(R.players.map(p=>p.id),G.ready))countdown()}
function countdown(){G.stage='count';G.n++;const g=G;hostT=setTimeout(()=>{if(G!==g)return;g.stage='play';g.end=0;NET[g.k].start();sync()},3600)}
function preview(p){if(G.stage==='count')return{title:HOW[G.k][1],count:1,round:'count'+G.n,noClock:1};
 return{title:'Cómo se juega',how:G.k,music:'jingle',ready:R.players.filter(x=>x.on).map(x=>[x.name,!!G.ready[x.id]]),buttons:G.ready[p.id]?[]:[{a:'ready',t:'¡Estoy listo!',s:'g'}],host:p.id===me.id?[...(G.k==='liar'?[{a:'_cfg',v:'imp',t:'Impostores: '+(pick.imp||1)+' (toca para cambiar)'},{a:'_cfg',v:'hint',t:'Pista al impostor: '+(pick.hint===false?'No':'Sí')}]:[]),{a:'_go',t:'Empezar ya'}]:[]}}
function lobby(p){const h=p.id===me.id,n=online_().length,list=R.players.map(x=>[x.name+(x.on?'':' (desconectado)'),x.score+' pts']);
 if(!h)return{title:'Sala de juego',icon:'party',big:'¡Ya estás dentro!',text:'Espera a que el anfitrión elija el juego.',list};
 const cats=Object.keys(wordCats());if(!cats.includes(pick.cat))pick.cat='Navidad';
 return{title:'Tu sala',qr:1,music:'jingle',small:`${n} en la sala`,list,cats,cat:pick.cat,
  games:Object.entries(NET).map(([k,g])=>({k,min:g.min,off:n<g.min,c:COLORS[k]}))}}
const COLORS={liar:'#c8102e',thief:'#5b1a78',draw:'#0d7a48',mime:'#1668c7',trivia:'#b8860b',who:'#a3167c',bomb:'#e2620e',gifts:'#12766e',reflex:'#8a1c1c',bells:'#2b4fb0'};

/* ---------- juegos en red ---------- */
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(el|la|los|las|un|una) /,'').replace(/[^a-z0-9ñ]/g,'');
const all=(ids,obj)=>ids.filter(id=>P(id)?.on).every(id=>id in obj);
const tally=votes=>{const c={};Object.values(votes).forEach(v=>c[v]=(c[v]||0)+1);const max=Math.max(0,...Object.values(c));return{c,top:Object.keys(c).filter(k=>c[k]===max)}};

const NET={
/* El Mentiroso */
liar:{name:'El Mentiroso',min:3,
 start(){const ids=shuffle(online_().map(p=>p.id)),cat=pick.cat,word=draw('nl'+cat,wordCats()[cat]);
  const max=ids.length>=7?3:ids.length>=5?2:1;
  Object.assign(G,{ph:'role',ids,cat,word,imps:shuffle(ids).slice(0,Math.min(pick.imp||1,max)),alive:[...ids],hint:pick.hint!==false,seen:{},votes:{},out:null,round:1,first:rnd(ids),town:false})},
 view(p){const h=p.id===me.id,inG=G.ids.includes(p.id),imp=G.imps.includes(p.id),live=G.alive.includes(p.id);
  const card=inG?{imp,word:imp?'':G.word,hint:imp&&G.hint?hintFor(G.word,G.cat):''}:null;
  const v={title:'El Mentiroso',card,round:'liar'+G.n+G.ph+G.round};
  if(G.ph==='role')return{...v,small:`${G.ids.filter(i=>G.seen[i]).length} de ${G.ids.length} listos`,buttons:inG&&!G.seen[p.id]?[{a:'seen',t:'Ya vi mi rol',s:'g'}]:[],host:h?[{a:'_skip',t:'Empezar a hablar'}]:[]};
  if(G.ph==='talk')return{...v,small:`Ronda ${G.round} · empieza`,big:name(G.first),text:live?'Una palabra cada uno, en voz alta. Luego debatan.':'Quedaste fuera. ¡No des pistas!',host:h?[{a:'_skip',t:'Abrir votación',s:'y'}]:[]};
  if(G.ph==='vote')return{...v,card:null,icon:'mas',big:'¿Quién es el impostor?',text:`Votaron ${Object.keys(G.votes).length} de ${G.alive.length}`,buttons:live&&!G.votes[p.id]?choose('vote',G.alive.filter(i=>i!==p.id)):[],host:h?[{a:'_skip',t:'Cerrar votación'}]:[]};
  if(G.ph==='drum')return{...v,card:null,icon:'drum',drum:1,big:G.out?`${name(G.out)} es…`:'Contando votos…'};
  if(G.ph==='result'){const hit=G.imps.includes(G.out);return{...v,card:null,icon:!G.out?'clock':hit?'target':'devil',fx:!G.out?'':hit?'win':'boom',big:!G.out?'¡Empate!':hit?'¡Era impostor!':'Era inocente',text:!G.out?'Nadie sale. Debatan un poco más.':`${name(G.out)} queda fuera.`,host:h?[{a:'_skip',t:'Siguiente ronda',s:'g'}]:[]}}
  if(G.ph==='guess')return{...v,card:imp?card:null,icon:'target',fx:'win',big:`¡Atraparon a ${name(G.out)}!`,text:p.id===G.out?'Última oportunidad: di en voz alta la palabra secreta.':'El impostor puede salvarse si dice la palabra.',host:h?[{a:'_no',t:'No adivinó',s:'g'},{a:'_yes',t:'¡Sí adivinó!',s:''}]:[]};
  return{...v,card:null,icon:G.town?'party':'devil',fx:'win',big:G.town?'¡Ganan los inocentes!':'¡Gana el impostor!',text:`Impostor: ${G.imps.map(name).join(', ')}. La palabra era ${G.word}.`,list:ranking(),host:h?[{a:'_again',t:'Otra ronda',s:'g'}]:[]}},
 act(p,a,v){
  if(a==='seen'&&G.ph==='role'){G.seen[p.id]=1;if(G.ids.every(i=>G.seen[i]||!P(i)?.on))G.ph='talk'}
  else if(a==='vote'&&G.ph==='vote'&&G.alive.includes(p.id)&&G.alive.includes(v)){G.votes[p.id]=v;if(all(G.alive,G.votes))this.count()}
  else if(a==='_skip'){if(G.ph==='role')G.ph='talk';else if(G.ph==='talk'){G.ph='vote';G.votes={}}else if(G.ph==='vote')this.count();else if(G.ph==='result'){G.round++;G.ph='talk';G.first=rnd(G.alive)}}
  else if((a==='_no'||a==='_yes')&&G.ph==='guess')this.finish(a==='_no')
  else if(a==='_again'&&G.ph==='end'){G.n++;this.start()}},
 count(){const t=tally(G.votes);G.out=t.top.length===1?t.top[0]:null;G.ph='drum';const g=G,n=G.n,r=G.round;
  setTimeout(()=>{if(G!==g||g.n!==n||g.round!==r||g.ph!=='drum')return;this.reveal();sync()},2600)},
 reveal(){if(!G.out){G.ph='result';return}G.alive=G.alive.filter(i=>i!==G.out);
  const left=G.alive.filter(i=>G.imps.includes(i)).length;
  if(G.imps.includes(G.out)&&!left)G.ph='guess';else if(left&&left>=G.alive.length-left)this.finish(false);else G.ph='result'},
 finish(town){G.ph='end';G.town=town;G.ids.forEach(i=>{const p=P(i);if(p&&town!==G.imps.includes(i))p.score+=town?2:4})}},

/* Roles secretos */
thief:{name:'El ladrón de regalos (roles secretos)',min:4,s:'g',
 start(){const ids=shuffle(online_().map(p=>p.id)),role={};const n=ids.length>=8?2:1;
  ids.forEach((id,i)=>role[id]=i<n?'ladron':i===n?'duende':i===n+1&&ids.length>=5?'angel':'vecino');
  Object.assign(G,{ids,role,alive:new Set(ids),ph:'night',pk:{},news:'Cae la noche…',seen:{},win:''})},
 view(p){const r=G.role[p.id],live=G.alive.has(p.id),alive=[...G.alive],others=alive.filter(i=>i!==p.id);
  const label={ladron:'Eres el LADRÓN',duende:'Eres el DUENDE detective',angel:'Eres el ÁNGEL guardián',vecino:'Eres VECINO'}[r]||'Miras esta partida';
  const icon={ladron:'devil',duende:'star',angel:'party',vecino:'people'}[r]||'people';
  if(G.ph==='end')return{title:'Fin de la historia',icon:G.win==='ladron'?'devil':'party',fx:'win',big:G.win==='ladron'?'¡El ladrón se llevó la Navidad!':'¡La Navidad está a salvo!',list:G.ids.map(i=>[name(i),{ladron:'Ladrón',duende:'Duende',angel:'Ángel',vecino:'Vecino'}[G.role[i]]]),host:p.id===me.id?[{a:'_again',t:'Otra partida',s:'g'}]:[]};
  const v={title:G.ph==='night'?'Noche':'Día',music:G.ph==='night'?'suspense':null,icon,small:G.news,big:live?label:'Te dejaron fuera',list:G.seen[p.id]||[]};
  if(p.id===me.id)v.host=[{a:'_skip',t:G.ph==='night'?'Forzar el amanecer':'Cerrar votación'}];
  if(!live||!r){v.text='Silencio: mira sin dar pistas.';return v}
  if(p.id in G.pk){v.text='Listo. Esperando a los demás…';return v}
  if(G.ph==='night'){v.text={ladron:'¿A quién le robas el regalo?',duende:'¿A quién investigas?',angel:'¿A quién proteges?',vecino:'Finge que eliges: ¿quién te parece sospechoso?'}[r];v.buttons=choose('pk',r==='angel'?alive:others.filter(i=>r!=='ladron'||G.role[i]!=='ladron'))}
  else{v.text='Debatan en voz alta y voten a quién expulsar.';v.buttons=[...choose('pk',others),{a:'pk',v:'-',t:'No sé, paso'}]}
  return v},
 act(p,a,v){if(a==='_again'&&G.ph==='end'){G.n++;return this.start()}
  if(a==='pk'&&G.ph!=='end'&&G.alive.has(p.id)&&!(p.id in G.pk)&&(v==='-'||G.alive.has(v))){G.pk[p.id]=v;
   if(G.ph==='night'&&G.role[p.id]==='duende')(G.seen[p.id]=G.seen[p.id]||[]).push([name(v),G.role[v]==='ladron'?'¡Es ladrón!':'Inocente'])}
  if(a==='_skip'||(a==='pk'&&all([...G.alive],G.pk)))this.resolve()},
 resolve(){if(G.ph==='end')return;const by=r=>Object.entries(G.pk).filter(([i])=>G.role[i]===r).map(x=>x[1]);
  if(G.ph==='night'){const victim=rnd(by('ladron')),saved=by('angel')[0];
   if(victim&&victim!==saved){G.alive.delete(victim);G.news=`Amanece: a ${name(victim)} le robaron el regalo y queda fuera.`}else G.news='Amanece: nadie perdió su regalo esta noche.';G.ph='day'}
  else{const votes=Object.fromEntries(Object.entries(G.pk).filter(x=>x[1]!=='-')),t=tally(votes);
   if(t.top.length===1){const o=t.top[0];G.alive.delete(o);G.news=`Expulsaron a ${name(o)}: ${G.role[o]==='ladron'?'¡era ladrón!':'era inocente.'}`}else G.news='Empate: nadie sale.';G.ph='night'}
  G.pk={};const bad=[...G.alive].filter(i=>G.role[i]==='ladron').length;
  if(!bad||bad>=G.alive.size-bad){G.win=bad?'ladron':'vecinos';G.ph='end';G.ids.forEach(i=>{if(P(i)&&(G.role[i]==='ladron')===!!bad)P(i).score+=3})}}},

draw:guessGame('Dibuja y adivina',true,'y'),
mime:guessGame('Mímica en red',false,''),

/* Trivia relámpago */
trivia:{name:'Trivia relámpago',min:2,s:'g',
 start(){G.qs=shuffle(pool('trivia',TRIVIA)).slice(0,8);G.i=0;this.ask()},
 ask(){const q=G.qs[G.i];Object.assign(G,{ph:'q',opts:shuffle(q.slice(1,5)),ans:{},n:G.n+1});after(20,()=>G.ph='show')},
 view(p){const q=G.qs[G.i],mine=G.ans[p.id];
  if(G.ph==='q')return{title:`Pregunta ${G.i+1} de ${G.qs.length}`,music:'suspense',big:q[0],text:mine?'Respuesta enviada. ¡No cambies de cara!':'Más rápido, más puntos.',buttons:mine?[]:G.opts.map(o=>({a:'ans',v:o,t:o}))};
  const last=G.i===G.qs.length-1;
  return{title:last?'Podio final':'Respuesta',icon:last?'cup':mine?.ok?'party':'clock',fx:last?'win':mine?.ok?'ding':'',noClock:1,small:q[0],big:q[1],text:last?'':mine?.ok?`¡Correcto! +${mine.pts}`:'Esta vez no.',list:ranking(),host:p.id===me.id?[{a:'_next',t:last?'Jugar otra vez':'Siguiente',s:'g'}]:[]}},
 act(p,a,v){if(a==='ans'&&G.ph==='q'&&!G.ans[p.id]){const ok=v===G.qs[G.i][1],pts=ok?5+Math.round(Math.max(0,G.end-Date.now())/4000):0;G.ans[p.id]={ok,pts};p.score+=pts;
   if(all(R.players.map(x=>x.id),G.ans)){noTimer();G.ph='show'}}
  else if(a==='_next'&&G.ph==='show'){if(++G.i>=G.qs.length)this.start();else this.ask()}}},

/* ¿Quién lo escribió? */
who:{name:'¿Quién lo escribió?',min:3,s:'',
 start(){Object.assign(G,{ph:'write',q:draw('who',PROMPTS),text:{},order:[],i:0,g:{},ids:online_().map(p=>p.id)})},
 view(p){const h=p.id===me.id;
  if(G.ph==='write')return{title:'Escribe en secreto',icon:'talk',big:G.q,text:p.id in G.text?'Guardado. Esperando a los demás…':'Nadie sabrá que fuiste tú… todavía.',input:p.id in G.text?null:{a:'txt',ph:'Tu respuesta'},host:h?[{a:'_skip',t:'Cerrar respuestas'}]:[]};
  if(G.ph==='end')return{title:'Resultado',icon:'cup',fx:'win',big:'¡Se acabaron los secretos!',list:ranking(),host:h?[{a:'_again',t:'Otra pregunta',s:'g'}]:[]};
  const a=G.order[G.i],open=G.ph==='reveal',mine=a===p.id;
  return{title:`Respuesta ${G.i+1} de ${G.order.length}`,small:G.q,big:`«${G.text[a]}»`,icon:open?'target':'secret',fx:open?'ding':'',
   text:open?`La escribió ${name(a)}`:mine?'Es la tuya. ¡Disimula!':p.id in G.g?'Anotado…':'¿Quién la escribió?',
   buttons:!open&&!mine&&!(p.id in G.g)&&G.ids.includes(p.id)?choose('g',G.order.filter(i=>i!==p.id)):[],
   list:open?Object.entries(G.g).map(([i,v])=>[name(i),v===a?'Acertó +2':'Dijo '+name(v)]):[],
   host:h?[open?{a:'_next',t:'Siguiente',s:'g'}:{a:'_skip',t:'Revelar'}]:[]}},
 act(p,a,v){const vote=()=>{G.ph='vote';G.g={}},reveal=()=>{const au=G.order[G.i];Object.entries(G.g).forEach(([i,x])=>{if(x===au){if(P(i))P(i).score+=2}else if(P(au))P(au).score++});G.ph='reveal'};
  const close=()=>{G.order=shuffle(Object.keys(G.text));if(G.order.length<2)return;G.i=0;vote()};
  if(a==='txt'&&G.ph==='write'&&G.ids.includes(p.id)){G.text[p.id]=String(v).slice(0,80);if(all(G.ids,G.text))close()}
  else if(a==='g'&&G.ph==='vote'&&p.id!==G.order[G.i]&&G.ids.includes(p.id)&&!(p.id in G.g)){G.g[p.id]=v;if(all(G.ids.filter(i=>i!==G.order[G.i]),G.g))reveal()}
  else if(a==='_skip'){if(G.ph==='write')close();else if(G.ph==='vote')reveal()}
  else if(a==='_next'&&G.ph==='reveal'){if(++G.i>=G.order.length)G.ph='end';else vote()}
  else if(a==='_again'&&G.ph==='end'){G.n++;this.start()}}},

/* La bomba en red */
bomb:{name:'La bomba en red',min:2,s:'y',
 start(){const ids=online_().map(p=>p.id);Object.assign(G,{ph:'on',ids,holder:rnd(ids),topic:draw('bomb',pool('bomb',BOMB))});
  after(20+Math.random()*35,()=>{G.ph='boom';const p=P(G.holder);if(p)p.score--})},
 view(p){const has=p.id===G.holder;
  if(G.ph==='boom')return{title:'¡BOOM!',icon:'boom',fx:has?'boom':'',noClock:1,big:has?'¡Te explotó!':`Explotó ${name(G.holder)}`,text:'Menos un punto.',list:ranking(),host:p.id===me.id?[{a:'_again',t:'Otra bomba',s:'g'}]:[]};
  return{title:'La bomba',noClock:1,music:has?'alarm':'tick',danger:has,icon:has?'bomb':'clock',fx:has?'ding':'',small:'Tema: '+G.topic,big:has?'¡LA TIENES TÚ!':`La tiene ${name(G.holder)}`,text:has?'Di una respuesta en voz alta y lánzala.':'Prepara tu respuesta…',buttons:has?choose('pass',G.ids.filter(i=>i!==p.id&&P(i)?.on),'g'):[]}},
 act(p,a,v){if(a==='pass'&&G.ph==='on'&&p.id===G.holder&&G.ids.includes(v))G.holder=v;else if(a==='_again'&&G.ph==='boom'){G.n++;this.start()}}},

/* Lluvia de regalos */
gifts:{name:'Lluvia de regalos',min:2,
 start(){Object.assign(G,{ph:'play',sc:{}});after(26,()=>this.finish())},
 list(){return online_().map(p=>[p.name,G.sc[p.id]||0]).sort((a,b)=>b[1]-a[1])},
 finish(){G.ph='end';G.res=this.list();Object.entries(G.sc).sort((a,b)=>b[1]-a[1]).slice(0,3).forEach(([i,n],k)=>{if(P(i)&&n>0)P(i).score+=[6,4,2][k]})},
 view(p){if(G.ph==='play')return{title:'¡Atrapa!',play:'gifts',music:'race'};
  return{title:'Resultado',icon:'cup',fx:'win',noClock:1,big:`¡${G.res[0]?.[0]||'Nadie'} gana!`,list:G.res.map(([n,c])=>[n,c+' regalos']),host:p.id===me.id?[{a:'_again',t:'Otra lluvia',s:'g'}]:[]}},
 act(p,a,v){if(a==='score'&&G.ph==='play'){G.sc[p.id]=Math.min(150,Math.max(0,v|0));ev('*',{fx:'board',list:this.list()});return false}if(a==='_again'&&G.ph==='end'){G.n++;this.start()}}},

/* Reflejos */
reflex:{name:'Reflejos de Papá Noel',min:2,
 start(){G.i=0;this.next()},
 next(){G.n++;Object.assign(G,{ph:'wait',t:{}});noTimer();const g=G,n=G.n;g.stopT=()=>clearTimeout(g.rt);clearTimeout(g.rt);
  g.rt=setTimeout(()=>{if(G!==g||g.n!==n)return;g.ph='go';sync();g.rt=setTimeout(()=>{if(G===g&&g.n===n&&g.ph==='go'){this.end();sync()}},5000)},2500+Math.random()*4000)},
 end(){clearTimeout(G.rt);G.ph='res';const ok=Object.entries(G.t).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1]);ok.slice(0,2).forEach(([i],k)=>{if(P(i))P(i).score+=[3,1][k]});G.win=ok[0]?.[0]},
 view(p){if(G.ph!=='res')return{title:`Ronda ${G.i+1} de 5`,play:'reflex',noClock:1,go:G.ph==='go',done:p.id in G.t,music:G.ph==='wait'?'suspense':null};
  const last=G.i>=4;return{title:last?'Podio':'Resultado',icon:last?'cup':'boom',fx:last||G.win===p.id?'win':'',big:G.win?`¡${name(G.win)}!`:'Nadie llegó',text:'fue el más rápido',list:last?ranking():Object.entries(G.t).sort((a,b)=>(a[1]<0)-(b[1]<0)||a[1]-b[1]).map(([i,m])=>[name(i),m<0?'Se adelantó':m+' ms']),host:p.id===me.id?[{a:'_next',t:last?'Jugar otra vez':'Siguiente ronda',s:'g'}]:[]}},
 act(p,a,v){if(a==='hit'&&G.ph!=='res'&&v?.r==='reflex'+G.n&&!(p.id in G.t)){G.t[p.id]=Number.isFinite(v.ms)?v.ms:-1;if(all(R.players.map(x=>x.id),G.t))this.end()}
  else if(a==='_next'&&G.ph==='res'){G.i=G.i>=4?0:G.i+1;this.next()}else return false}},

/* Coro de campanas */
bells:{name:'Coro de campanas',min:2,
 start(){const ids=shuffle(online_().map(p=>p.id)).slice(0,8),len=3;Object.assign(G,{ids,seq:[],best:0});for(let i=0;i<len;i++)this.add();this.play()},
 add(){let x;do x=rnd(G.ids);while(G.ids.length>1&&x===G.seq[G.seq.length-1]);G.seq.push(x)},
 note(id){return[523,587,659,784,880,988,1047,1175][G.ids.indexOf(id)]},
 play(){G.n++;Object.assign(G,{ph:'show',i:0});const g=G,n=G.n;g.stopT=()=>clearTimeout(g.rt);let k=0;
  const step=()=>{if(G!==g||g.n!==n)return;if(k>=g.seq.length){g.ph='repeat';return sync()}const id=g.seq[k++];ev(id,{fx:'ring',note:this.note(id)});g.rt=setTimeout(step,900)};clearTimeout(g.rt);g.rt=setTimeout(step,1800)},
 view(p){const i=G.ids.indexOf(p.id),h=p.id===me.id;
  if(G.ph==='fail'||G.ph==='win')return{title:'Coro de campanas',icon:G.ph==='win'?'party':'devil',fx:G.ph==='win'?'win':'boom',noClock:1,big:G.ph==='win'?'¡Perfecto!':'¡Desafinaron!',text:`Récord: ${G.best} campanadas. Nivel actual: ${G.seq.length}.`,list:ranking(),host:h?[G.ph==='win'?{a:'_next',t:'Subir de nivel',s:'g'}:{a:'_again',t:'Intentar de nuevo',s:'g'}]:[]};
  if(i<0)return{title:'Coro de campanas',icon:'party',text:'Entras en la próxima partida.'};
  return{title:G.ph==='show'?'¡Escuchen!':'¡Ahora ustedes!',play:'bells',color:['#c8102e','#0d7a48','#1668c7','#b8860b','#a3167c','#e2620e','#5b1a78','#12766e'][i],note:this.note(p.id),noClock:1,round:'bells'+G.n,small:`Nivel ${G.seq.length}. ${G.ph==='show'?'No toquen todavía.':'Toquen en el mismo orden.'}`}},
 act(p,a){if(a==='tap'&&G.ph==='repeat'&&G.ids.includes(p.id)){if(p.id!==G.seq[G.i]){G.ph='fail';ev('*',{fx:'buzz'});return}if(++G.i>=G.seq.length){G.ph='win';G.best=Math.max(G.best,G.seq.length);G.ids.forEach(i=>{if(P(i))P(i).score++})}else return false}
  else if(a==='_next'&&G.ph==='win'){this.add();this.play()}else if(a==='_again'&&G.ph==='fail'){this.start()}else return false}}
};
function guessGame(title,canvas,s){return{name:title,min:2,s,
 start(){G.order=shuffle(online_().map(p=>p.id));G.i=0;G.cat=pick.cat;this.turn()},
 turn(){G.strokes=[];Object.assign(G,{ph:'play',word:draw('ng'+G.cat,wordCats()[G.cat]||WORDS.Navidad),ok:{},feed:[],n:G.n+1});after(75,()=>G.ph='show')},
 view(p){const d=G.order[G.i],mine=p.id===d,h=p.id===me.id,last=G.i===G.order.length-1;
  if(G.ph==='show')return{title:last?'Podio':'La respuesta',icon:last?'cup':'party',fx:'win',noClock:1,big:G.word,list:ranking(),host:h?[{a:'_next',t:last?'Otra vuelta':'Siguiente turno',s:'g'}]:[]};
  return{title,music:mine&&canvas?null:'race',canvas:canvas?(mine?'draw':'watch'):null,icon:canvas?null:'charades',
   small:mine?(canvas?'Dibuja (sin letras ni números)':'Actúa sin hablar'):`${name(d)} está ${canvas?'dibujando':'actuando'} · ${G.cat}`,
   big:mine?G.word:G.ok[p.id]?'¡Adivinaste!':'',input:!mine&&!G.ok[p.id]?{a:'try',ph:'¿Qué es?'}:null,list:G.feed.slice(-5).reverse(),host:h?[{a:'_skip',t:'Terminar turno'}]:[]}},
 act(p,a,v){const d=G.order[G.i];
  if(a==='try'&&G.ph==='play'&&p.id!==d&&!G.ok[p.id]){if(norm(v)===norm(G.word)){G.ok[p.id]=1;const n=Object.keys(G.ok).length;p.score+=Math.max(1,4-n)+1;if(P(d))P(d).score+=2;G.feed.push([p.name,'¡Adivinó!'])}else G.feed.push([p.name,String(v).slice(0,40)]);
   if(all(R.players.map(x=>x.id).filter(i=>i!==d),G.ok)){noTimer();G.ph='show'}}
  else if(a==='_skip'&&G.ph==='play'){noTimer();G.ph='show'}
  else if(a==='_next'&&G.ph==='show'){G.i=(G.i+1)%G.order.length;this.turn()}}}}

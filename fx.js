/* ---------- Navidad: sonido, música y animaciones ---------- */
document.addEventListener('pointerdown',()=>{if(muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}},{capture:true});
let song=null,songT,step=0;
/* Cascabeles (melodía tradicional de 1857) y bases de tensión */
const E=659,F=698,Gn=784,C=523,D=587;
const SONGS={
 jingle:{ms:230,n:[E,E,E,0,E,E,E,0,E,Gn,C,D,E,0,0,0,F,F,F,F,F,E,E,E,E,D,D,E,D,0,Gn,0],play:(f,i)=>{if(f){tone(f*2,.2,'sine',0,.05);tone(f,.25,'triangle',0,.04)}if(i%2===0)tone(6500,.03,'square',0,.008)}},
 suspense:{ms:420,n:[110,0,117,0,110,0,104,0],play:(f,i)=>{if(f)tone(f,.38,'sawtooth',0,.07);if(i%8===6)tone(880,.8,'sine',0,.03);tone(55,.1,'sine',.21,.12)}},
 alarm:{ms:150,n:[1,2,1,2,1,2,1,2],play:(f,i)=>{tone(f===1?988:740,.14,'square',0,.09);tone(f===1?494:370,.14,'sawtooth',0,.07);if(i%2===0)tone(70,.12,'sine',0,.35);if(i%8===0)buzz([180,60,180])}},
 tick:{ms:600,n:[1,2],play:f=>tone(f===1?1100:850,.04,'square',0,.05)},
 race:{ms:180,n:[C,0,E,0,Gn,0,E,0,D,0,F,0,880,0,F,0],play:(f,i)=>{if(f)tone(f,.16,'triangle',0,.06);if(i%4===0)tone(90,.1,'sine',0,.2)}}
};
function music(name){name=name||null;if(name===song)return;song=name;step=0;clearInterval(songT);if(!name)return;const s=SONGS[name];songT=setInterval(()=>{if(document.hidden||muted)return;const i=step++%s.n.length;s.play(s.n[i],i)},s.ms)}
function overlay(cls,html,ms){const d=document.createElement('div');d.className='ov '+cls;d.innerHTML=html;document.body.append(d);setTimeout(()=>d.remove(),ms)}
const danger=on=>document.body.classList.toggle('danger',!!on);

flakes.length=18;
/* escena navideña de portada */
function scene(){let lights='';for(let i=0;i<22;i++){const row=i%4,y=88+row*30,w=18+row*20,x=200-w+((i*37)%(w*2));lights+=`<circle class="bulb" cx="${x}" cy="${y+(i%3)*5}" r="4.5" fill="${['#ffd23f','#ff4d5e','#4cc3ff','#fff'][i%4]}" style="animation-delay:${(i%7)*.2}s"/>`}
 return `<svg class="scene" viewBox="0 0 400 230" aria-hidden="true">
 <circle cx="330" cy="50" r="30" fill="#fff4c9"/><circle cx="342" cy="42" r="26" fill="#0d2447"/>
 <g class="sleigh"><path fill="#190f33" d="M0 40q20 8 44 0l-4-14-10 6-6-12-10 2-2 10-14-2z"/><g fill="#190f33"><path d="M62 30q10-6 24-2l6-10 5 2-4 11 3 12h-4l-4-9H72l-5 11h-4l2-12z"/><path d="M106 24q10-6 24-2l6-10 5 2-4 11 3 12h-4l-4-9h-16l-5 11h-4l2-12z"/></g><path stroke="#190f33" d="M42 30h100" fill="none"/><circle cx="139" cy="17" r="3" fill="#ff4d5e"/></g>
 <path fill="#dcebff" d="M0 190q90-40 190-8t210-10v58H0z"/><path fill="#fff" d="M0 208q110-30 220-6t180-6v34H0z"/>
 <path fill="#7a3b1d" d="M188 188h24v26h-24z"/><g fill="#12764a" stroke="#06452a" stroke-width="3" stroke-linejoin="round"><path d="M200 112l90 88H110z"/><path d="M200 80l72 78H128z"/><path d="M200 48l52 66H148z"/></g>${lights}
 <path class="star" fill="#ffd23f" stroke="#190f33" stroke-width="2" d="M200 16l8 18 20 2-15 13 5 20-18-10-18 10 5-20-15-13 20-2z"/>
 <g transform="translate(62 172)"><circle cy="22" r="23" fill="#fff" stroke="#9db6dd" stroke-width="2"/><circle cy="-9" r="15" fill="#fff" stroke="#9db6dd" stroke-width="2"/><path fill="#d3124f" d="M-15 2h30v8h-30zM6 8h9v18H6zM-14-21h28v5h-28zM-8-36h16v16H-8z"/><circle cx="-5" cy="-11" r="2"/><circle cx="5" cy="-11" r="2"/><path fill="#ff8a1c" d="M0-7l15 3-15 3z"/></g>
 <g stroke="#190f33" stroke-width="3"><path fill="#d3124f" d="M300 182h40v34h-40z"/><path fill="#ffd23f" d="M316 182h9v34h-9z"/><path fill="#0b8566" d="M338 194h30v26h-30z"/><path fill="#fff" d="M350 194h7v26h-7z"/></g></svg>`}
/* guirnalda con esferas */
$('#lights').innerHTML=`<svg viewBox="0 0 420 62" preserveAspectRatio="xMidYMin slice">${[0,1,2,3].map(i=>`<path d="M${i*105} 0q52 34 105 0" fill="none" stroke="#176b41" stroke-width="13" stroke-linecap="round"/><path d="M${i*105} 0q52 34 105 0" fill="none" stroke="#2a9a5f" stroke-width="5" stroke-dasharray="2 7"/>`).join('')}${[...Array(12)].map((_,i)=>{const x=18+i*35,p=(x%105)/105,y=68*p*(1-p);return `<g class="ball" style="animation-delay:${-i*.37}s;transform-origin:${x}px ${y}px"><path d="M${x} ${y}v12" stroke="#e8c46a" stroke-width="2"/><circle cx="${x}" cy="${y+20}" r="9" fill="${['#e5283f','#ffd23f','#4cc3ff','#fff'][i%4]}"/><circle cx="${x-3}" cy="${y+17}" r="2.5" fill="#fff" opacity=".8"/></g>`}).join('')}</svg>`;
/* ---------- explicación previa de cada juego ---------- */
const HOW={
 liar:['liar','El Mentiroso',['Todos reciben la misma palabra secreta, menos el impostor.','Mantén presionada tu carta para verla sin que nadie mire.','Por turnos, cada uno dice en voz alta UNA palabra relacionada.','Debatan y voten: el más votado queda fuera.','Los inocentes ganan si sacan al impostor. El impostor gana si sobrevive o adivina la palabra.']],
 charades:['charades','Charadas',['Un equipo juega contra el reloj.','Actúa sin hablar, o ponte el celular en la frente.','Toquen «Acertó» o «Pasar». Gana quien junte más puntos.']],
 tabu:['tabu','Palabra prohibida',['Haz que tu equipo adivine la palabra.','No puedes decir ninguna de las palabras en rojo.','Alguien del otro equipo vigila.']],
 bomb:['bomb','La bomba',['Sale un tema. Di una respuesta y pasa la bomba.','No se vale repetir.','La mecha es secreta: quien la tenga al explotar, pierde.']],
 mas:['mas','¿Quién es más probable?',['Lean la pregunta.','A la cuenta de tres, todos señalan.','El más señalado se lleva el punto.']],
 vr:['vr','Verdad o reto',['En tu turno elige verdad o reto.','Si cumples, ganas un punto.']],
 thief:['thief','El ladrón de regalos',['Cada uno recibe un papel secreto: ladrón, duende, ángel o vecino.','De noche, todos eligen a alguien en su pantalla.','De día, debatan y voten a quién expulsar.','Los vecinos ganan si atrapan al ladrón.']],
 draw:['draw','Dibuja y adivina',['Uno dibuja en su celular y todos lo ven en vivo.','Escribe lo que creas que es.','Mientras antes aciertes, más puntos.']],
 mime:['mime','Mímica en red',['A uno le sale la palabra y la actúa sin hablar.','Los demás escriben su respuesta.']],
 trivia:['trivia','Trivia relámpago',['Todos responden la misma pregunta a la vez.','Acertar rápido da más puntos.']],
 who:['who','¿Quién lo escribió?',['Todos escriben una respuesta secreta.','Adivinen quién escribió cada una.','Ganas por acertar y por despistar.']],
 gifts:['gifts','Lluvia de regalos',['Caen regalos en tu pantalla: ¡tócalos!','El carbón resta puntos.','La carrera se ve en vivo. Tienes 25 segundos.']],
 reflex:['reflex','Reflejos de Papá Noel',['Espera con la pantalla en rojo.','Cuando se ponga verde, toca lo más rápido que puedas.','Si te adelantas, pierdes la ronda. Son 5 rondas.']],
 bells:['bells','Coro de campanas',['Juego en equipo: cada celular es una campana.','Miren y escuchen el orden en que suenan.','Luego toquen sus campanas en el mismo orden.']]
};
const howHTML=k=>`<div class="big-c">${EMO(HOW[k][0])}<h2 style="font-size:32px">${HOW[k][1]}</h2></div><ol class="card how">${HOW[k][2].map((t,i)=>`<li style="animation-delay:${.15+i*.18}s"><i class="medal">${i+1}</i><span>${t}</span></li>`).join('')}</ol>`;
function intro(k,go){stop();music(null);show(head('Cómo se juega')+howHTML(k)+`<button class="btn g pulse" data-a="ok">${I('ok')} ¡Estamos listos!</button>`,{home,ok:()=>{fanfare();go()}})}

/* ---------- íconos navideños ---------- */
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
 [['R','#ff5a6b','#b3001f'],['G','#38c172','#0a6b3d'],['Y','#ffe680','#e8a200'],['W','#ffffff','#cfe2ff'],['B','#6fd0ff','#1565c0'],['N','#e0a062','#9a5a26']].map(([k,a,b])=>`<radialGradient id="g${k}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')+'</defs></svg>');
{const O='stroke="#3a0d16" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const f=c=>`${O} fill="url(#g${c})"`,l=(c='#3a0d16',w=2.4)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const spark=(x,y,s=1,c='#fff')=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${s})" d="M0-6Q1-1 6 0 1 1 0 6-1 1-6 0-1-1 0-6z"/>`;
const holly=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path ${f('G')} d="M0 0q-4-9-14-7 3 3 1 6 5 0 5 4 4-2 8-3zM0 0q4-9 14-7-3 3-1 6-5 0-5 4-4-2-8-3z"/><g ${f('R')}><circle cx="-2" cy="1" r="3"/><circle cx="3" cy="2" r="3"/><circle cx="0" cy="-3" r="3"/></g></g>`;
const hat=(x,y,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path ${f('R')} d="M-18 0Q-12-22 4-21q14 1 18 17l-8-4q2 5 2 8z"/><rect ${f('W')} x="-21" y="-3" width="39" height="9" rx="4.5"/><circle ${f('W')} cx="22" cy="-3" r="5.5"/></g>`;
const eyes=(y,a=24,b=40)=>dot(a,y,2.8,'#3a0d16')+dot(b,y,2.8,'#3a0d16')+dot(a+1,y-1,1,'#fff')+dot(b+1,y-1,1,'#fff');
const gift=(x,y,w,h,c,rib='Y')=>`<rect ${f(c)} x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/><rect ${f(rib)} x="${x+w/2-3}" y="${y}" width="6" height="${h}"/><path ${f(rib)} d="M${x+w/2} ${y}q-11 1-9-6 6-4 9 6 3-10 9-6 2 7-9 6z"/>`;
const bell=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path ${f('Y')} d="M-14 20q5-5 4-17Q-9-11 0-11T10 3q-1 12 4 17z"/><circle ${f('Y')} cy="23" r="4"/><path ${l('#fff',2)} d="M-5 2q0-7 4-8"/></g>`;
Object.assign(ART,{
liar:`<circle ${f('W')} cx="30" cy="37" r="21" style="fill:#ffd9b3"/>${hat(29,20,1,-6)}<path ${l()} d="M17 29l9 3M43 28l-9 4"/>${eyes(36,23,37)}<path ${f('N')} d="M28 39q18 0 33 4 2 5-3 6-18 0-30-4z" style="fill:#ffb08a"/><path ${l()} d="M19 49q8 7 18 1"/>${dot(17,44,3.5,'#ff7f8c88')}`,
charades:`<path ${f('N')} d="M32 3c8 0 13 6 12 13l-2 5 13-4c8-1 10 10 2 13l-12 4-1 6 9 14c3 8-8 12-12 6l-9-13-9 13c-4 6-15 2-12-6l9-14-1-6-12-4C1 27 3 16 11 17l13 4-2-5C19 9 24 3 32 3z"/>${eyes(14,27,37)}<path ${l('#fff')} d="M27 19q5 5 10 0M8 22l5 7M56 22l-5 7M16 52l8 4M48 52l-8 4"/>${dot(32,31,2.8,'#d3124f')}${dot(32,39,2.8,'#0d7a48')}`,
tabu:`<circle ${f('W')} cx="32" cy="29" r="22"/>${hat(32,12,.8,8)}${eyes(27)}<path fill="#ff8a1c" ${O} d="M32 31l17 5-17 4z"/><path ${f('R')} d="M9 40q23 13 46 0l2 10q-24 14-50 0z"/><path ${f('G')} d="M42 50l11-3 4 16-11 1z"/><path ${l('#fff',2)} d="M20 46l-2 9M31 49v9"/>`,
bomb:`<path ${l('#e8c46a',3)} d="M34 16q2-13 16-10"/><rect ${f('Y')} x="24" y="14" width="18" height="9" rx="2" transform="rotate(8 33 18)"/><circle ${f('R')} cx="31" cy="42" r="21"/><path ${l('#ffe680',3)} d="M11 40l7-5 7 7 7-7 7 7 7-7 6 4"/><path ${l('#fff',3)} d="M18 33q4-8 12-9"/>${spark(52,7,1.5,'#ffd23f')}${spark(60,19,.8,'#ff8a1c')}`,
mas:`<path ${f('R')} d="M20 24h20V9q1-7 7-6t5 8v18q9 2 9 12v5q-1 12-16 12H20z"/><rect ${f('W')} x="6" y="20" width="16" height="37" rx="7"/>${holly(38,42,.8)}${spark(14,9,1,'#ffd23f')}`,
vr:`${gift(9,28,46,31,'G','R')}<rect ${f('G')} x="5" y="21" width="54" height="11" rx="3"/><path ${f('R')} d="M28 21h8v11h-8zM32 21Q12 22 14 9q11-9 18 12zM32 21q20 1 18-12-11-9-18 12z"/><circle ${f('R')} cx="32" cy="20" r="5"/>${spark(56,9,1,'#ffd23f')}`,
gifts:`${gift(5,37,25,22,'R')}${gift(34,29,24,21,'B','W')}${gift(18,10,21,18,'G','R')}${spark(51,11,1.2,'#ffd23f')}${spark(9,22,.9)}${spark(47,58,.9)}`,
thief:`<path ${f('N')} d="M22 18q-20 14-18 30 2 15 28 15t28-15q2-16-18-30l7-11q-8 5-17 0-9 5-17 0z"/><path ${l('#ffd23f',4)} d="M21 18q11 5 22 0"/><path ${f('W')} d="M12 33q20-9 40 0-2 13-13 8-7-6-14 0-11 5-13-8z" style="fill:#2a0d14"/>${eyes(35,23,41).replace(/#3a0d16/g,'#fff')}<path ${l()} d="M24 52q8 5 17-2"/>`,
draw:`<g transform="rotate(42 32 32)"><path ${f('W')} d="M25 12q0-8 7-8t7 8v34l-7 15-7-15z"/><path fill="#d3124f" d="M25 14l14-7v8l-14 7zM25 28l14-7v8l-14 7zM25 42l14-7v8l-14 7z"/><path ${l()} d="M25 12q0-8 7-8t7 8v34l-7 15-7-15z"/><path fill="#3a0d16" d="M29 55h6l-3 6z"/></g>${holly(48,49,.8)}${spark(12,14,1.2,'#ffd23f')}`,
mime:`<circle ${f('W')} cx="32" cy="36" r="22" style="fill:#ffd9b3"/>${hat(32,18,1.05)}${eyes(34)}<path ${f('W')} d="M11 38q10 1 21 5 11-4 21-5 2 24-21 24T11 38z"/><path ${l()} d="M27 49q5 5 10 0"/>${dot(32,41,4,'#ff7f8c')}`,
trivia:`<path ${f('N')} d="M13 49h38l4 13H9z"/><circle ${f('B')} cx="32" cy="29" r="26"/><path fill="#fff" d="M9 40q11-9 23-2t23-2q-6 15-23 15T9 40z"/><path ${l('#fff',5)} d="M24 21q1-9 9-9t8 8q0 5-8 9v4"/>${dot(33,39,3.3,'#d3124f')}${dot(15,22,1.6,'#fff')}${dot(49,28,2,'#fff')}${dot(46,13,1.4,'#fff')}`,
who:`<rect ${f('W')} x="4" y="14" width="56" height="39" rx="4"/><path ${l()} d="M5 17l27 22 27-22M5 51l19-19M59 51L40 32"/><circle ${f('R')} cx="32" cy="40" r="9"/>${spark(32,40,1,'#ffd23f')}${holly(50,13,.8)}`,
reflex:`<path ${f('R')} d="M20 14h24v27q0 7 8 9 9 8-1 12-18 5-28-7-5-6-3-14z"/><path ${f('G')} d="M50 50q9 8-1 12-7 2-12 1 0-11 13-13z"/><rect ${f('W')} x="16" y="4" width="32" height="13" rx="6"/>${spark(31,31,1.6,'#ffd23f')}${spark(9,30,1,'#fff')}${spark(56,27,1.2,'#ffd23f')}`,
bells:`${bell(20,24,18)}${bell(44,24,-18)}<path ${f('R')} d="M32 16Q14 2 13 15q4 9 19 1 15 8 19-1Q50 2 32 16zM32 16l-7 15 6-2 2 6 3-19z"/><circle ${f('R')} cx="32" cy="16" r="5"/>`,
phone:`<rect ${f('R')} x="15" y="3" width="34" height="58" rx="8"/><rect ${f('W')} x="20" y="11" width="24" height="40" rx="2"/><path ${f('G')} d="M32 17l9 11h-5l7 10H21l7-10h-5z"/>${spark(32,17,1,'#ffd23f')}${dot(32,56,2.5,'#fff')}`,
secret:`<circle ${f('W')} cx="31" cy="35" r="23" style="fill:#ffd9b3"/>${hat(30,16,1,-7)}<path ${l()} d="M19 33q5 4 10 0M35 33q5 4 10 0M26 48h11"/><rect ${f('W')} x="28" y="39" width="9" height="24" rx="4.5" style="fill:#ffc49a"/>`,
talk:`<path ${f('W')} d="M4 9q0-5 6-5h32q6 0 6 5v20q0 6-6 6H27L14 47V35h-4q-6 0-6-6z"/><path ${f('R')} d="M28 31q0-4 5-4h23q4 0 4 4v17q0 5-4 5h-4v9l-10-9h-9q-5 0-5-5z"/>${holly(24,19,.9)}${spark(44,40,1.2,'#ffd23f')}`,
target:`<circle ${f('R')} cx="30" cy="35" r="26"/><circle ${f('W')} cx="30" cy="35" r="18"/><circle ${f('G')} cx="30" cy="35" r="10"/>${spark(30,35,1.1,'#ffd23f')}<path ${l('#3a0d16',4)} d="M30 35L54 11"/><path ${f('Y')} d="M48 8l2-7 6 7 7 6-7 2-9 0z"/>`,
drum:`<path ${f('R')} d="M8 27v23c0 14 48 14 48 0V27z"/><ellipse ${f('W')} cx="32" cy="27" rx="24" ry="9"/><path ${l('#ffd23f',2.5)} d="M8 33l12 25 12-22 12 22 12-25"/><path ${l('#e0a062',4)} d="M18 22L5 5M46 22L59 5"/>${dot(5,5,4,'#fff')}${dot(59,5,4,'#fff')}`,
devil:`<path ${f('G')} d="M10 26L3 10l16 8q13-7 26 0l16-8-7 16q5 34-22 36Q5 60 10 26z"/>${hat(32,16,.9,9)}<path fill="#ffd23f" ${O} d="M17 30l12 5q-6 7-12-5zM47 30l-12 5q6 7 12-5z"/><path ${f('W')} d="M17 44q15 9 30 0-4 15-15 14T17 44z"/>`,
party:`<circle cx="32" cy="34" r="21" ${l('#0d7a48',13)}/><circle cx="32" cy="34" r="21" fill="none" stroke="#38c172" stroke-width="6" stroke-dasharray="3 6"/>${[[14,23],[50,23],[13,45],[51,45],[32,56]].map(([x,y])=>`<circle ${f('R')} cx="${x}" cy="${y}" r="3.6"/>`).join('')}<path ${f('R')} d="M32 14Q18 2 16 13q5 8 16 1 11 7 16-1Q46 2 32 14zM32 14l-9 14 7-2 2 5 2-5 7 2z"/>${spark(32,36,1.6,'#ffd23f')}`,
clock:`<rect ${f('Y')} x="25" y="2" width="14" height="10" rx="2"/><circle ${f('R')} cx="32" cy="36" r="26"/><circle ${f('W')} cx="32" cy="36" r="19"/><path ${l('#3a0d16',3)} d="M32 24v12l10 6"/>${holly(32,12,.8)}`,
boom:`<path ${f('R')} d="M32 1l8 14 16-8-4 17 12 8-13 8 7 17-17-4-9 11-8-13-18 6 8-17L1 32l15-7L9 8l16 8z"/><path ${f('Y')} d="M32 15l5 10 12 1-9 8 4 13-12-7-12 7 4-13-9-8 12-1z"/>${spark(32,33,1.4)}`,
cup:`<path ${l('#e8a200',5)} d="M18 12H7q0 17 14 17M46 12h11q0 17-14 17"/><path ${f('Y')} d="M17 7h30v17q-2 16-15 17-13-1-15-17zM28 40h8v10h-8z"/><rect ${f('R')} x="16" y="49" width="32" height="13" rx="3"/>${spark(32,21,1.5)}${holly(32,53,.7)}`,
star:`<path ${f('Y')} d="M32 3l8 19 21 2-16 14 5 21-18-11-18 11 5-21L3 24l21-2z"/><path ${l('#fff',2.5)} d="M24 29l6-14"/>${spark(54,10,1.2)}${spark(10,52,1)}`,
people:`<circle ${f('W')} cx="44" cy="30" r="12" style="fill:#ffd9b3"/><path ${f('G')} d="M27 61q0-19 17-19t18 19z"/><path ${f('G')} d="M32 24l12-21 12 21q-12-6-24 0z"/><circle ${f('W')} cx="21" cy="28" r="13" style="fill:#ffd9b3"/><path ${f('R')} d="M2 61q0-19 19-19t19 19z"/>${hat(20,18,.65,-5)}${eyes(29,17,26)}${eyes(31,40,49)}`
});}

/* carta secreta: solo se ve mientras la mantienes presionada */
let holding=false;
const roleCard=(imp,word,hint)=>`<div class="secret${holding?' open':''}" id="secret" role="button" tabindex="0" aria-label="Mantén presionado para ver tu rol">
 <div class="face cf">${I('secret')}<b>Mantén presionado</b><small>para ver tu rol</small></div>
 <div class="face cb${imp?' imp':''}">${I(imp?'devil':'star')}${imp?`<b>IMPOSTOR</b><small>${hint?'Pista: '+esc(hint):'Disimula y descubre la palabra'}</small>`:`<small>La palabra es</small><b>${esc(word)}</b><small>Eres inocente</small>`}</div></div>`;
function holdCard(){const c=$('#secret');if(!c)return;const on=()=>{holding=true;c.classList.add('open');buzz(30)};
 c.onpointerdown=e=>{e.preventDefault();on()};c.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();on()}};c.onkeyup=()=>release();c.oncontextmenu=e=>e.preventDefault()}
const release=()=>{holding=false;$('#secret')?.classList.remove('open')};
addEventListener('pointerup',release);addEventListener('pointercancel',release);addEventListener('blur',release);
function drumroll(){for(let i=0;i<18;i++)tone(130+i*3,.07,'square',i*(.11-i*.002),.08)}

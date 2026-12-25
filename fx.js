/* ---------- Navidad: sonido, música, risas y animaciones ---------- */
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
/* risa malvada sintetizada: «¡ja, ja, ja!» */
function laugh(){if(!muted)try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 [0,.24,.46,.66,.85,1.03,1.22].forEach((t,i)=>{const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+t,long=i===6?.7:.17,f=190-i*13;
  o.type='sawtooth';o.frequency.setValueAtTime(f*1.25,a);o.frequency.exponentialRampToValueAtTime(f*.75,a+long);
  g.gain.setValueAtTime(.001,a);g.gain.exponentialRampToValueAtTime(.9,a+.035);g.gain.exponentialRampToValueAtTime(.001,a+long);
  [700,1150,2500].forEach(hz=>{const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=hz;b.Q.value=7;o.connect(b).connect(g)});
  g.connect(ac.destination);o.start(a);o.stop(a+long)})}catch{}
 buzz([80,60,80,60,200]);spook()}
function overlay(cls,html,ms){const d=document.createElement('div');d.className='ov '+cls;d.innerHTML=html;document.body.append(d);setTimeout(()=>d.remove(),ms)}
const spook=()=>overlay('spook',I('devil')+'<b>¡JA, JA, JA!</b>',1900);
const danger=on=>document.body.classList.toggle('danger',!!on);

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
/* copos con forma */
const flakeEl=document.createElement('div');flakeEl.className='flakes';flakeEl.setAttribute('aria-hidden','true');
flakeEl.innerHTML=[...Array(12)].map((_,i)=>`<i style="left:${(i*29+7)%97}%;font-size:${12+i%4*5}px;animation-duration:${9+i%5*2}s;animation-delay:${-i*1.3}s">❄︎</i>`).join('');
document.body.append(flakeEl);

/* ---------- explicación previa de cada juego ---------- */
const HOW={
 liar:['liar','El Mentiroso',['Cada uno ve en secreto la palabra. Uno solo no la sabe: es el mentiroso.','Por turnos, den una pista sin decir la palabra.','Voten quién miente. Si lo atrapan, aún puede salvarse adivinando.','Cuidado: a ratos suena una risa malvada en un celular cualquiera. No delata a nadie… ¿o sí?']],
 charades:['charades','Charadas',['Un equipo juega contra el reloj.','Actúa sin hablar, o ponte el celular en la frente.','Toquen «Acertó» o «Pasar». Gana quien junte más puntos.']],
 tabu:['tabu','Palabra prohibida',['Haz que tu equipo adivine la palabra.','No puedes decir ninguna de las palabras en rojo.','Alguien del otro equipo vigila.']],
 bomb:['bomb','La bomba',['Sale un tema. Di una respuesta y pasa la bomba.','No se vale repetir.','La mecha es secreta: quien la tenga al explotar, pierde.']],
 mas:['mas','¿Quién es más probable?',['Lean la pregunta.','A la cuenta de tres, todos señalan.','El más señalado se lleva el punto.']],
 vr:['vr','Verdad o reto',['En tu turno elige verdad o reto.','Si cumples, ganas un punto.']],
 thief:['devil','El ladrón de regalos',['Cada uno recibe un papel secreto: ladrón, duende, ángel o vecino.','De noche, todos eligen a alguien en su pantalla.','De día, debatan y voten a quién expulsar.','Los vecinos ganan si atrapan al ladrón.']],
 draw:['star','Dibuja y adivina',['Uno dibuja en su celular y todos lo ven en vivo.','Escribe lo que creas que es.','Mientras antes aciertes, más puntos.']],
 mime:['charades','Mímica en red',['A uno le sale la palabra y la actúa sin hablar.','Los demás escriben su respuesta.']],
 trivia:['cup','Trivia relámpago',['Todos responden la misma pregunta a la vez.','Acertar rápido da más puntos.']],
 who:['talk','¿Quién lo escribió?',['Todos escriben una respuesta secreta.','Adivinen quién escribió cada una.','Ganas por acertar y por despistar.']],
 gifts:['vr','Lluvia de regalos',['Caen regalos en tu pantalla: ¡tócalos!','El carbón resta puntos.','La carrera se ve en vivo. Tienes 25 segundos.']],
 reflex:['boom','Reflejos de Papá Noel',['Espera con la pantalla en rojo.','Cuando se ponga verde, toca lo más rápido que puedas.','Si te adelantas, pierdes la ronda. Son 5 rondas.']],
 bells:['party','Coro de campanas',['Juego en equipo: cada celular es una campana.','Miren y escuchen el orden en que suenan.','Luego toquen sus campanas en el mismo orden.']]
};
const howHTML=k=>`<div class="big-c">${EMO(HOW[k][0])}<h2 style="font-size:32px">${HOW[k][1]}</h2></div><ol class="card how">${HOW[k][2].map((t,i)=>`<li style="animation-delay:${.15+i*.18}s"><i class="medal">${i+1}</i><span>${t}</span></li>`).join('')}</ol>`;
function intro(k,go){stop();music(null);show(head('Cómo se juega')+howHTML(k)+`<button class="btn g pulse" data-a="ok">${I('ok')} ¡Estamos listos!</button>`,{home,ok:()=>{fanfare();go()}})}

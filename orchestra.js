// Use the same drawings on the pads and in the cat's paws.
const use = (id, transform = '') => `<use href="#${id}" transform="${transform}"/>`;
const pawAt = (x,y,angle=0) => use('mitten',`translate(${x} ${y}) rotate(${angle}) scale(.88)`);
function arms(x,y,u,v) {
  return [[286,x,y],[474,u,v]].map(([shoulder,hand,tip])=>{
    const segment = `M${shoulder} 357Q${hand} ${Math.max(tip,367)+33} ${hand} ${tip}`;
    return `<path d="${segment}" fill="none" stroke-width="77"/>
      <path d="${segment}" fill="none" stroke="var(--coat)" stroke-width="65"/>
      <path d="M${hand-27} ${tip+26}q27 13 54 0" fill="none" stroke="#ffbc2d" stroke-width="10"/>`;
  }).join('');
}
const around = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
const gongFace = `
  <circle r="110" fill="#cd6721"/>
  <circle r="98" fill="#ffbe2e" stroke-width="5"/>
  <circle r="81" fill="#ffdf65" stroke-width="4"/>
  <path d="M-88 -24A91 91 0 0 1 -14 -90M87 26A91 91 0 0 1 22 89" fill="none" stroke="#fff3ab" stroke-width="8"/>
  ${around(8,i => `<path d="M-14 -76L0 -45L14 -76Z" transform="rotate(${45*i})" stroke="none" fill="#ffb226"/>`)}
  <circle r="39" fill="#f99522" stroke-width="5"/>
  <circle cy="-5" r="30" fill="#ffcb39" stroke="none"/>
  <path d="M-22 -10Q-18 -22 -5 -22" stroke="#fffacf" fill="none" stroke-width="8"/>`;

const festival = `
  <defs>
    <g id="dagu">
      <path d="M-142 0Q-165 66 -135 115C-103 154 103 154 135 115Q165 66 142 0Z" fill="#d82b23"/>
      <path d="M-139 24Q-148 68 -130 105Q-34 138 88 116Q-6 105 -8 45Z" stroke="none" fill="#f94a2d"/>
      <path d="M-142 93C-104 135 104 135 142 93L136 114C105 155 -105 155 -136 114Z" fill="#ffad25" stroke-width="5"/>
      <path d="M-143 0V23C-105 69 105 69 143 23V0" fill="#ffa726" stroke-width="5"/>
      <ellipse rx="143" ry="36" fill="#ffdeb0"/>
      <ellipse rx="119" ry="26" fill="#fff2c9" stroke="#e89340" stroke-width="3"/>
      <path d="M-134 17Q-11 73 134 17" stroke-width="7" stroke-dasharray="1 17" fill="none"/>
      <path d="M-138 61Q-121 110 -66 86Q-42 74 -36 94M138 61Q121 110 66 86Q42 74 36 94" fill="none" stroke="#ffcf38" stroke-width="7"/>
      <circle cy="87" r="30" fill="#ffca36" stroke-width="4"/>
      <circle cy="87" r="20" fill="#129886" stroke-width="4"/>
      ${use('motif','translate(0 87) scale(1.7)')}
      ${around(2,i=>`<g transform="translate(${i?109:-109} 64)" stroke-width="4"><circle r="11" fill="#ffcf47"/><ellipse cy="16" rx="13" ry="17" fill="none"/></g>`)}
    </g>
    <g id="pipa">
      <path d="M-27 -113L-18 -246Q-37 -276 -22 -298Q0 -307 22 -298Q37 -276 18 -246L27 -113Z" fill="#99491e"/>
      ${around(4,i=>`<path transform="translate(0 ${-281+11*i}) scale(${i%2?-1:1} 1)" d="M20 -4L49 -9Q58 -1 49 9L20 4Z" fill="#ffb434" stroke-width="5"/>`)}
      <path d="M-19 -224H19L25 -108C40 -53 110 -38 100 39C89 125 -89 125 -100 39C-110 -38 -40 -53 -25 -108Z" fill="#b25725"/>
      <path d="M-18 -178H18C24 -34 99 -46 91 34C82 108 -82 108 -91 34C-99 -46 -24 -34 -18 -178Z" fill="#ffbe4c" stroke-width="5"/>
      <path d="M-74 45Q0 110 74 45Q3 93 -74 45M-46 -24Q-81 -19 -68 13Q-65 -9 -46 -24M46 -24Q81 -19 68 13Q65 -9 46 -24" stroke-width="3" fill="#993d1f"/>
      ${around(12,i=>`<path d="M-${19+i} ${-222+i*17}h${38+i*2}" stroke-width="5" stroke="#683a22"/>`)}
      <rect x="-41" y="33" width="82" height="15" rx="6" fill="#86371c" stroke-width="4"/>
      ${around(4,i=>`<path d="M${-12+i*8} -260L${-22.5+i*15} 39" stroke="#fff8bd" stroke-width="3"/>`)}
      <circle cy="-283" r="12" fill="#28bca6" stroke-width="4"/>
    </g>
    <g id="gong">${gongFace}</g>
    <g id="dizi">
      <rect x="-104" y="-16" width="378" height="32" rx="10" fill="#ffad37" stroke-width="5"/>
      <path d="M-95 -9H265" stroke="#ffe285" stroke-width="4"/>
      ${[-95,-76,-46,20,197,234,252].map((x,i)=>`<rect x="${x}" y="-17" width="${i%2?7:13}" height="34" rx="2" fill="${i%2?'#16a598':'#ed442e'}" stroke-width="3"/>`).join('')}
      ${around(6,i=>`<circle cx="${50+i*25}" r="6" fill="#5a2f11" stroke="none"/>`)}
      <ellipse cx="273" rx="5" ry="13" fill="#7b3917" stroke-width="4"/>
      <g transform="translate(240 23)" color="#ee2f2b">
        <path d="M0 -4V24" stroke-width="4"/>
        <path d="M0 8L14 22L0 36L-14 22Z" fill="#24c5ac" stroke-width="4"/>
        ${use('tassel','translate(0 42) scale(1.3)')}
      </g>
    </g>
    <g id="brass">
      <path d="M6 -97Q-16 -79 -21 -37Q-75 0 -21 37Q-16 79 6 97Z" fill="#ffbb25"/>
      <ellipse cx="6" rx="24" ry="97" fill="#ffe068"/>
      <ellipse cx="8" rx="16" ry="69" fill="#efa329" stroke-width="4"/>
      <path d="M-17 -28Q-56 0 -17 28" stroke="#ffed90" stroke-width="7" fill="none"/>
      <path d="M-44 -6Q-123 -52 -112 5Q-117 27 -133 39L-115 37L-110 52Q-91 30 -93 4Q-84 -11 -44 13Z" fill="#f33533" stroke-width="5"/>
    </g>
  </defs>
  <g class="pose" id="pose0">
    ${arms(204,349,556,349)}
    <g id="bigDrum">${use('dagu','translate(380 366)')}</g>
    ${around(2,i=>`<g id="drumstick${i}"><g transform="${i?'translate(760 0) scale(-1 1)':''}">
      <path d="M209 371L159 257" stroke-width="20"/><path d="M209 371L159 257" stroke="#ffb647" stroke-width="10"/>
      <ellipse cx="158" cy="257" rx="22" ry="18" transform="rotate(64 158 257)" fill="#e63529" stroke-width="5"/>
      <path d="M147 251L155 245" stroke="#ff9971" stroke-width="5"/>
      ${pawAt(200,350,15)}
    </g></g>`)}
  </g>
  <g class="pose" id="pose2">
    ${arms(268,401,480,351)}
    ${use('pipa','translate(305 418) rotate(68) scale(.98)')}
    <g id="pickPipa">${pawAt(254,387,-18)}</g>
    <g id="holdPipa">${pawAt(475,352,42)}</g>
  </g>
  <g class="pose" id="pose3">
    ${arms(235,367,489,330)}
    <g id="swingGong">
      <path d="M368 344L489 308L501 375" fill="none" stroke="#a62b25" stroke-width="10"/>
      ${use('gong','translate(417 419) scale(.92)')}
    </g>
    ${pawAt(486,312,14)}
    <g id="gongStick">
      <path d="M213 379L317 343" stroke-width="23"/><path d="M213 379L317 343" stroke="#ffb030" stroke-width="12"/>
      <circle cx="323" cy="340" r="28" fill="#f04137"/><path d="M308 336Q310 329 318 327" stroke="#ffa074"/>
      ${pawAt(236,369,-17)}
    </g>
  </g>
  <g class="pose" id="pose4">
    ${arms(325,327,530,322)}
    <g id="bamboo">
      ${use('dizi','translate(380 294) rotate(5)')}
      <g id="finger0">${pawAt(317,306,-10)}</g>
      <g id="finger1">${pawAt(527,326,16)}</g>
    </g>
  </g>
  <g class="pose" id="pose5">
    ${arms(231,386,529,386)}
    ${around(2,i=>`<g id="clash${i}"><g transform="${i?'translate(760 0) scale(-1 1)':''}">
      ${use('brass','translate(300 391) rotate(-11)')}
      ${pawAt(229,391,-17)}
    </g></g>`)}
  </g>`;

function strings(bass) {
  const front = bass ? '#e58937' : '#ffbf4a';
  const side = bass ? '#74371f' : '#c15724';
  const body = 'M-39 -63C-94 -94 -169 -87 -169 0C-169 87 -90 94 -39 63C-15 49 4 74 35 69C91 63 91 -63 35 -69C4 -74 -15 -49 -39 -63Z';
  return `
    <path d="${body}" transform="translate(-5 13)" fill="${side}"/>
    <path d="${body}" fill="${front}"/>
    <path d="${body}" transform="translate(-3 0) scale(.93 .88)" fill="none" stroke="#fff0a6" stroke-width="5"/>
    <path d="M42 -17H229V17H42Z" fill="#733e2c" stroke-width="5"/>
    ${around(10,i=>`<path d="M${78+14*i} -14v28" stroke="#ffc956" stroke-width="3"/>`)}
    <path d="M216 -17L275 -29L291 -14V14L275 29L216 17Z" fill="${side}"/>
    ${around(bass?6:5,i=>`<path transform="translate(${232+Math.floor(i/2)*19} 0) scale(1 ${i%2?-1:1})" d="M-3 17V32H-7V41H7V32H3V17" fill="#fff2cf" stroke-width="4"/>`)}
    <circle r="43" fill="#008c86" stroke-width="4"/><circle r="36" fill="none" stroke="#ffe273" stroke-dasharray="2 8" stroke-width="6"/>
    <circle r="28" fill="#47261d" stroke-width="5"/>
    <rect x="-108" y="-34" width="18" height="68" rx="6" fill="#673119" stroke-width="5"/>
    ${around(bass?6:5,i=>`<path d="M-99 ${i*7-16}L270 ${i*4-9}" stroke="#fff3c1" stroke-width="2.7"/>`)}
    ${around(2,i=>`<path d="M-81 39Q-51 24 -44 55Q-62 42 -65 53Z" transform="scale(1 ${i?1:-1})" fill="#b7412c" stroke="none"/>`)}
  `;
}

const fiddleBody = `
    <g id="fiddle">
      <path d="M-31 -69Q-3 -49 21 -68C58 -113 129 -72 105 -16V16C129 72 58 113 21 68Q-3 49 -31 69C-102 133 -181 79 -173 0C-181 -79 -102 -133 -31 -69Z" fill="#ba4f22"/>
      <path d="M-36 -73Q-1 -44 24 -72C60 -115 118 -75 104 -21V21C118 75 60 115 24 72Q-1 44 -36 73C-98 126 -166 69 -166 0C-166 -69 -98 -126 -36 -73Z" transform="scale(.94 .87)" fill="#f7912e" stroke="#ffda65" stroke-width="6"/>
      <path d="M23 -22L218 -10L236 -19L254 1L236 19L218 10L23 22ZM-161 -6L-90 -22V22L-161 6Z" fill="#553020"/>
      <circle cx="246" r="22" fill="#d46327"/>
      <path d="M186 -22V22M211 -22V22" stroke-width="12"/>
      <path d="M-36 -38V38" stroke="#ffe8a5" stroke-width="12"/>
      <path d="M-90 -9H210M-90 1H210M-90 11H210" stroke="#fff1b1" stroke-width="3"/>
      ${around(2,i=>`<path transform="scale(1 ${i?1:-1})" d="M-60 40C-61 27 -50 28 -40 35S-6 54 -9 31" stroke-width="7" fill="none"/>`)}
    </g>
`;
const fiddlePlayer = `
    ${arms(267,446,525,384)}
    ${use('fiddle','translate(390 392) rotate(-10) scale(.91 .81)')}
    ${pawAt(526,385,9)}
    <g id="drawBow">
      <path d="M225 494L552 252L539 279L249 506Z" fill="#fff5cd" stroke-width="4"/>
      <path d="M224 493L552 252" stroke-width="13"/><path d="M224 493L552 252" stroke="#bb5d23" stroke-width="5"/>
      ${pawAt(272,453,-30)}
    </g>
`;

const mariachi = `
  <defs>
    <g id="vihuela">${strings(false)}</g>
    <g id="bassGuitar">${strings(true)}</g>
    <g id="horn">
      <path d="M18 0H171C245 -1 243 79 202 79H93Q44 79 47 50Q50 31 96 31H171" fill="none" stroke-width="23"/>
      <path d="M18 0H171C245 -1 243 79 202 79H93Q44 79 47 50Q50 31 96 31H171" fill="none" stroke="#ffbf2a" stroke-width="13"/>
      <path d="M-2 -12H12L27 -7V7L12 12H-2Z" fill="#eee5cc" stroke-width="5"/>
      <path d="M92 21H169Q247 21 271 -53V107Q211 39 167 41H92Z" fill="#ffbc21"/>
      <path d="M161 28Q227 32 266 -27" stroke="#fff897" fill="none" stroke-width="8"/>
      <ellipse cx="273" cy="26" rx="29" ry="80" fill="#ffe35c"/>
      <ellipse cx="275" cy="26" rx="18" ry="64" fill="#ad4d1c" stroke-width="4"/>
      <path d="M268 -19Q293 -25 285 71Q269 53 268 -19Z" fill="#f48319" stroke="none"/>
      ${around(3,i=>`<g transform="translate(${84+i*33} 0)" stroke-width="5">
        <path d="M-11 -9V98H11V-9ZM0 -9V-30" fill="#ffcf4e"/>
        <path d="M-3 0V90" stroke="#fff39d" stroke-width="4"/>
        <rect x="-12" y="-34" width="24" height="10" rx="4" fill="#fffae0"/>
      </g>`)}
    </g>
    <g id="maraca">
      <path d="M-16 -77Q-5 -25 -15 20Q-20 42 0 42Q20 42 15 20Q5 -25 16 -77Z" fill="#ffa139"/>
      <path d="M-13 -61C-92 -93 -45 -184 0 -181C45 -184 92 -93 13 -61Z" fill="#fc4941"/>
      <path d="M-47 -145Q0 -129 47 -145Q54 -122 50 -106Q0 -87 -50 -106Q-54 -122 -47 -145Z" fill="#ffca34" stroke-width="5"/>
      <path d="M-47 -128L-31 -111L-14 -125L0 -108L14 -125L31 -111L47 -128" fill="none" stroke="#965012" stroke-width="5"/>
      <path d="M-47 -104Q0 -89 47 -104Q33 -64 13 -61H-13Q-33 -64 -47 -104" fill="#10ae99" stroke-width="5"/>
      <path d="M-23 -154Q-20 -160 -10 -163" fill="none" stroke="#fff0cb" stroke-width="9"/>
      <rect x="-20" y="-69" width="40" height="19" rx="5" fill="#ffd644" stroke-width="5"/>
    </g>
    ${fiddleBody}
  </defs>
  ${[0,5].map(id=>`<g class="pose" id="pose${id}">
    ${arms(265,416,501,356)}
    <g id="guitar${id}">
      ${use(id?'bassGuitar':'vihuela',id?'translate(352 411) rotate(-21) scale(1.12 1.23)':'translate(359 408) rotate(-17) scale(.88)')}
      ${pawAt(508,371,18)}
      <g id="strum${id}">${pawAt(id?284:302,id?408:395,-17)}</g>
    </g>
  </g>`).join('')}
  <g class="pose" id="pose2">
    ${arms(363,383,496,365)}
    <g id="raiseHorn">
      ${use('horn','translate(380 289) rotate(4) scale(.94)')}
      ${pawAt(388,370,-17)}
      <g id="pressValve">${pawAt(490,350,25)}</g>
    </g>
  </g>
  <g class="pose" id="pose3">
    ${arms(217,390,543,390)}
    ${around(2,i=>`<g id="shake${i}">
      ${use('maraca',i?'translate(543 390) rotate(30)':'translate(217 390) rotate(-30)')}
      ${pawAt(i?543:217,390,i?24:-24)}
    </g>`)}
  </g>
  <g class="pose" id="pose4">
    ${fiddlePlayer}
  </g>`;

function playPose(id,degree) {
  const note = degree ?? streak % 10;
  const move = (part, motion, duration = 245) => animate(part,[[0,'none'],[.24,motion],[.42,motion],[1,'none']],duration);
  if (worlds[country].play) return worlds[country].play(id,note,move);
  if (country === 'china') {
    if (id < 2) {
      move('drumstick'+id,id ? 'rotate(-111deg)' : 'rotate(128deg)');
      move('bigDrum','translateY(7px)',185);
    } else if (id === 2) {
      move('pickPipa','translate(16px,32px)');
      byId('holdPipa').setAttribute('transform',`translate(${(5-note)*5} ${(note-5)*2})`);
    } else if (id === 3) {
      move('gongStick','rotate(24deg) translateX(79px)');
      move('swingGong','rotate(-11deg)',490);
    } else if (id === 4) {
      move('finger'+note%2,'translateY(-14px)');
      move('bamboo','rotate(-4deg)',325);
    } else {
      move('clash0','translateX(47px) rotate(11deg)');
      move('clash1','translateX(-47px) rotate(-11deg)');
    }
  } else if (id < 2 || id === 5) {
    const part = id === 5 ? 5 : 0;
    move('strum'+part,id === 1 ? 'translate(17px,-32px)' : 'translate(19px,43px)');
    move('guitar'+part,id === 1 ? 'rotate(-3deg)' : 'rotate(3deg)');
  } else if (id === 2) {
    move('pressValve',`translate(${(note%3-1)*18}px,-22px)`);
    move('raiseHorn',`rotate(${-2-note*.55}deg)`,325);
  } else if (id === 3) {
    for (const side of [0,1]) {
      const sign = side ? -1 : 1;
      animate('shake'+side,[[0,'none'],[.16,'rotate(' + sign*22 + 'deg)'],
        [.55,'rotate(' + (-sign*17) + 'deg)'],[.83,'rotate(' + sign*5 + 'deg)'],[1,'none']],345);
    }
  } else {
    move('drawBow',note%2?'translate(-42px,31px)':'translate(60px,-45px)',315);
  }
}

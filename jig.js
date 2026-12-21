const ceilidh = `
  <defs>
    ${fiddleBody}
    <g id="bodhran">
      <path d="M-16 -111H26C168 -116 166 112 26 111H-16Z" fill="#994215"/>
      <ellipse cx="19" rx="107" ry="111" fill="#be5d2e" stroke-width="5"/>
      <ellipse cx="9" rx="106" ry="111" fill="#ffb02e" stroke-width="5"/>
      <ellipse cx="-10" rx="106" ry="111" fill="#874218"/>
      <ellipse cx="-10" rx="95" ry="100" fill="#ffdb95" stroke-width="4"/>
      <ellipse cx="-14" cy="-4" rx="87" ry="92" fill="#fff1c3" stroke="none"/>
      <ellipse cx="-10" rx="77" ry="82" stroke="#b7753f" stroke-width="4" stroke-dasharray="2 10" fill="none"/>
      <g transform="translate(-9 0)" fill="none" stroke-width="9">
        ${around(3,i=>`<path transform="rotate(${i*120})" d="M0 -60Q-44 -22 0 31Q44 -22 0 -60Z" stroke="#258252"/>`)}
        <circle r="35" stroke="#dd8c2e" stroke-width="6"/>
      </g>
    </g>
    <g id="tipper">
      <path d="M-84 -12Q-99 0 -84 12L-34 7H34L84 12Q99 0 84 -12L32 -7H-32Z" fill="#975024" stroke-width="5"/>
      <path d="M-64 -8V8M64 -8V8" stroke="#ffc548" stroke-width="8"/>
    </g>
    <g id="bones">
      ${[-1,1].map(i=>`<g transform="translate(${i*14} 0) rotate(${i*13})">
        <path d="M-14 23Q-30 -76 -11 -145Q-2 -166 13 -148Q0 -70 15 24Q8 38 -14 23Z" fill="#d68842" stroke-width="5"/>
        <path d="M-7 -27Q-15 -89 1 -140" fill="none" stroke-width="5" stroke="#ffda83"/>
      </g>`).join('')}
    </g>
    <g id="whistle">
      <rect x="-16" y="23" width="32" height="201" rx="6" fill="#ffbc24" stroke-width="5"/>
      <path d="M-9 40V215" stroke="#fff7be" stroke-width="5"/>
      <path d="M-11 -6H11L20 28V53H-20V28Z" fill="#03935e" stroke-width="5"/>
      <path d="M-5 16H5" stroke-width="8"/>
      ${around(6,i=>`<circle cx="2" cy="${71+i*22}" r="6" fill="#472910" stroke="none"/>`)}
      <path d="M-15 205H15" stroke-width="6"/>
    </g>
    <g id="harp">
      <path d="M-85 -6Q-18 31 38 -21L69 63L-21 92Z" fill="#193f32" stroke="none"/>
      ${around(10,i=>`<path d="M${-84+i*18} ${-63-((i-2)**2)*.76}V${-36+i*16}" stroke="${i%4===1?'#fa6356':'#fff8ca'}" stroke-width="4"/>`)}
      <path d="M-107 -69Q-18 -30 29 -88Q68 -145 118 -112L103 -75Q65 -100 38 -62Q-7 -4 -105 -34Z" fill="#ffb832"/>
      <path d="M80 -89Q127 -23 89 113H52Q96 -16 56 -87Z" fill="#ec922b"/>
      <path d="M-128 -51L-96 -68L88 81L90 115L23 120Z" fill="#ffbf2f"/>
      <path d="M-93 -40L41 95M-80 -49Q-8 -25 42 -87M84 -68Q104 -21 81 72" fill="none" stroke="#fff1a4" stroke-width="7"/>
      <circle cx="83" cy="-93" r="25" fill="#fcda42" stroke-width="5"/>
      <g transform="translate(83 -93) scale(.61)">${shamrock}</g>
      <path d="M23 101H110L120 122H4Z" fill="#a64d23" stroke-width="5"/>
    </g>
  </defs>
  <g class="pose" id="pose0">
    ${arms(254,393,507,394)}
    <g id="frameBody">${use('bodhran','translate(395 425) rotate(-8) scale(.89)')}</g>
    ${pawAt(499,413,24)}
    <g id="rollTipper">
      ${use('tipper','translate(265 388) rotate(50)')}
      ${pawAt(262,385,-16)}
    </g>
  </g>
  <g class="pose" id="pose2">${fiddlePlayer}</g>
  <g class="pose" id="pose3">
    ${arms(222,407,538,407)}
    ${around(2,i=>`<g id="bonePair${i}">
      ${use('bones',i?'translate(547 401) rotate(34) scale(.94)':'translate(213 401) rotate(-34) scale(.94)')}
      ${pawAt(i?545:215,393,i?22:-22)}
    </g>`)}
  </g>
  <g class="pose" id="pose4">
    ${arms(341,359,443,410)}
    <g id="tinPipe">
      ${use('whistle','translate(380 284) rotate(-10)')}
      <g id="pipeHand0">${pawAt(370,360,-26)}</g>
      <g id="pipeHand1">${pawAt(424,421,24)}</g>
    </g>
  </g>
  <g class="pose" id="pose5">
    ${arms(275,392,481,422)}
    <g id="harpBody">${use('harp','translate(384 414) rotate(5) scale(.92)')}</g>
    ${pawAt(478,411,29)}
    <g id="gliss">${pawAt(311,371,-34)}</g>
  </g>`;

function playJig(id,note,move) {
  if (id < 2) {
    move('rollTipper',id?'rotate(101deg) translateY(-18px)':'rotate(-36deg) translateX(22px)',225);
    move('frameBody',id?'rotate(-4deg)':'translateX(9px)');
  } else if (id === 2) move('drawBow',note%2?'translate(-45px,34px)':'translate(53px,-40px)');
  else if (id === 3) {
    move('bonePair0','rotate(23deg)',170);
    move('bonePair1','rotate(-23deg)',245);
  } else if (id === 4) {
    move('pipeHand'+note%2,'translateY(-12px)');
    move('tinPipe',`rotate(${note-4}deg)`);
  } else {
    move('harpBody','rotate(-4deg)',480);
    animate('gliss',[[0,'none'],[.63,'translate(105px,34px)'],[1,'none']],460);
  }
}

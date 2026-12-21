// The Lagos stage and the pop stage share the electric guitar rig.
function electric(bass) {
  const finish=bass?'#ac74ff':'#f5492e';
  return `<g id="electric">
    <path d="M-18 -53C15 -57 47 -97 82 -74C107 -54 50 -56 56 -11L55 19Q62 44 82 46C97 66 60 87 18 59C-23 37 -31 83 -106 81C-197 79 -187 -78 -122 -84Q-76 -93 -18 -53Z" fill="${finish}"/>
    <path d="M-146 -48Q-128 -80 -83 -64" fill="none" stroke="#fff0c9" stroke-width="9"/>
    <path d="M-111 26Q-121 -40 -75 -46Q-10 -24 45 -52Q27 -9 44 28Q-8 21 -36 39Q-109 94 -111 26Z" fill="#fffae6" stroke-width="4"/>
    <path d="M11 -21L236 -13V13L11 21Z" fill="#743821" stroke-width="5"/>
    ${around(13,i=>`<path d="M${20+i*17} -14v28" stroke="#ffc68c" stroke-width="2.5"/>`)}
    <path d="M231 -15Q251 -13 268 -27Q309 -44 307 -14Q303 17 240 14L231 14Z" fill="#f4b250" stroke-width="5"/>
    ${around(4,i=>`<path d="M${246+16*i} ${-13-i*4}v-11m-4 0h8" fill="none" stroke-width="7"/>`)}
    ${[-93,-49,-14].map(x=>`<rect x="${x}" y="-30" width="16" height="60" rx="4" fill="#454151" stroke-width="4"/>`).join('')}
    ${around(bass?4:6,i=>`<path d="M-89 ${-14+i*(bass?9:5.6)}L269 ${-9+i*(bass?6:3.5)}" stroke="#fff5b2" stroke-width="2.6"/>`)}
    <circle cx="-83" cy="43" r="7" fill="#ffb531" stroke-width="4"/><circle cx="-58" cy="44" r="7" fill="#ffb531" stroke-width="4"/>
  </g>`;
}
const electricPlayer=`
  ${arms(267,408,500,358)}
  <g id="electricBody">
    ${use('electric','translate(356 417) rotate(-16) scale(.94)')}
    <g id="fretHand">${pawAt(508,365,23)}</g>
    <g id="strumHand">${pawAt(302,400,-24)}</g>
  </g>`;

function hitStrings(note,move) {
  move('strumHand','translate(12px,38px)');
  move('electricBody','rotate(-3deg)');
  const shift=(4-note)*6;
  byId('fretHand').setAttribute('transform',`translate(${shift} ${-shift*.26})`);
}

const lagos = `
  <defs>
    ${electric(false)}
    <g id="talking">
      <path d="M-82 -90Q10 -26 110 -89Q159 -30 127 75Q119 92 106 94Q18 29 -82 91Z" fill="#b84d25"/>
      <path d="M-75 -64Q17 -5 109 -70L118 49Q4 17 -77 56Z" fill="#ff9b33" stroke-width="4"/>
      <path d="M-85 -77Q15 -14 117 -78L118 78Q16 14 -85 82Z" fill="#6b2a1c"/>
      <ellipse cx="109" rx="30" ry="91" fill="#ffc059"/>
      ${around(9,i=>`<path d="M-81 ${-79+i*20}Q32 ${-35+i*9} ${102+23*Math.sin(i*Math.PI/8)} ${-80+i*20}" stroke="#ffe48b" stroke-width="6" fill="none"/>`)}
      <path d="M-5 -50Q24 -42 44 -46L48 46Q24 43 -5 49Z" fill="#00ae8d" stroke-width="4"/>
      <path d="M20 -41V41" stroke="#ffb821" stroke-width="12"/>
      <ellipse cx="-75" rx="75" ry="100" fill="#e85328"/>
      <ellipse cx="-85" rx="64" ry="94" fill="#ffc356"/>
      <ellipse cx="-89" rx="54" ry="82" fill="#ffeec9" stroke-width="4"/>
      <ellipse cx="-89" rx="34" ry="49" fill="#edb87f" stroke="none"/>
      <ellipse cx="-89" rx="24" ry="35" fill="#683726" stroke-width="4"/>
    </g>
    <g id="gourd">
      <path d="M-23 -127Q-19 -85 -58 -61C-125 -15 -99 95 0 91C99 95 125 -15 58 -61Q19 -85 23 -127Z" fill="#f5a630"/>
      <path d="M-88 36Q-6 105 87 29Q69 93 0 94Q-61 92 -88 36Z" fill="#be5029" stroke="none"/>
      <path d="M-75 -44Q0 -13 75 -44M-91 -5Q0 36 91 -5M-79 47Q0 71 79 47M-54 -68L0 87L54 -68" fill="none" stroke-width="4"/>
      ${[4,6,7,6,4].map((n,j)=>around(n,i=>`<circle cx="${(i-(n-1)/2)*26}" cy="${-60+j*34-(i-(n-1)/2)**2*1.6}" r="11" fill="${['#f54439','#ffed85','#14c7ab'][(i+j)%3]}" stroke-width="4"/>`)).join('')}
      <rect x="-32" y="-130" width="64" height="22" rx="10" fill="#ffdb63"/>
      <path d="M-28 -96Q0 -88 28 -96" fill="none" stroke="#127c71" stroke-width="10"/>
    </g>
    <g id="sax">
      <path d="M-20 -98Q-60 -122 -64 -74L-87 56C-110 155 65 147 80 54L93 6L48 -9L32 60C23 89 -39 100 -42 55L-30 -65Q-30 -80 -10 -79Z" fill="#ffbc2d"/>
      <path d="M-45 -66L-65 54Q-67 102 -16 105" stroke="#fff4a0" stroke-width="10" fill="none"/>
      <path d="M-21 -101L8 -94L5 -74L-28 -80Z" fill="#44334b" stroke-width="5"/>
      <path d="M37 40Q47 -4 28 -36L131 -4Q84 20 79 62" fill="#ffca33"/>
      <ellipse cx="80" cy="-21" rx="63" ry="28" transform="rotate(18 80 -21)" fill="#ffdf66"/>
      <ellipse cx="80" cy="-21" rx="48" ry="17" transform="rotate(18 80 -21)" fill="#ab4821" stroke-width="5"/>
      ${around(6,i=>`<circle cx="${-34-i*3}" cy="${-49+21*i}" r="9" fill="#fff1aa" stroke-width="4"/>`)}
      <path d="M52 48L63 16M12 103Q34 96 46 74" stroke="#fff39b" fill="none" stroke-width="8"/>
    </g>
    <g id="bells">
      <path d="M-60 12V75Q0 139 60 75V10" stroke-width="15" fill="none"/>
      ${around(2,i=>`<g transform="translate(${i?55:-55} 0) scale(${i?1:.81})">
        <path d="M-22 45L-48 -79H48L22 45Q0 60 -22 45Z" fill="#697382"/>
        <path d="M-15 27L-30 -79L-5 -75L1 29Z" stroke="none" fill="#afcae3"/>
        <ellipse cy="-77" rx="49" ry="18" fill="#3b3141"/>
        <path d="M-27 12H27" stroke="#ffc43a" stroke-width="10"/>
      </g>`)}
    </g>
  </defs>
  <g id="pose0" class="pose">
    ${arms(201,359,493,369)}
    <g id="talkingBody">${use('talking','translate(398 413) rotate(5)')}</g>
    <g id="squeezeHand">${pawAt(487,384,28)}</g>
    <g id="talkStick">
      <path d="M211 383L142 271Q118 232 160 218" stroke-width="23" fill="none"/>
      <path d="M211 383L142 271Q118 232 160 218" stroke="#db7a34" stroke-width="11" fill="none"/>
      <ellipse cx="160" cy="218" rx="16" ry="12" fill="#ffbc41" stroke-width="5"/>
      ${pawAt(197,354,-14)}
    </g>
  </g>
  <g id="pose2" class="pose">${electricPlayer}</g>
  <g id="pose3" class="pose">
    ${arms(267,353,482,431)}
    <g id="shakeGourd">
      ${use('gourd','translate(397 424) rotate(-45)')}
      ${pawAt(320,349,-24)}${pawAt(482,445,33)}
    </g>
  </g>
  <g id="pose4" class="pose">
    ${arms(277,385,442,431)}
    <g id="saxBody">
      ${use('sax','translate(379 376) rotate(3)')}
      <g id="saxKeys">${pawAt(303,371,-9)}</g>
      ${pawAt(417,430,32)}
    </g>
  </g>
  <g id="pose5" class="pose">
    ${arms(264,405,470,447)}
    ${use('bells','translate(456 398) rotate(12) scale(.9)')}
    ${pawAt(425,467,33)}
    <g id="bellStick"><path d="M237 436L343 299" stroke-width="21"/><path d="M237 436L343 299" stroke="#ffaa46" stroke-width="10"/>${pawAt(260,407,-24)}</g>
  </g>`;

function playLagos(id,note,move) {
  if (id < 2) {
    move('talkStick','rotate(128deg)',210);
    move('talkingBody',id?'scaleY(.92)':'translateY(7px)');
    move('squeezeHand',id?'translate(-24px,18px)':'translate(-6px,4px)');
  } else if (id === 2) hitStrings(note,move);
  else if (id === 3) {
    animate('shakeGourd',[[0,'none'],[.2,'rotate(13deg)'],[.62,'rotate(-14deg)'],[1,'none']],280);
  } else if (id === 4) {
    move('saxBody',`rotate(${-3-note*.6}deg)`,305);
    move('saxKeys',note%2?'translateY(-13px)':'translateY(11px)');
  } else move('bellStick','rotate(42deg)');
}

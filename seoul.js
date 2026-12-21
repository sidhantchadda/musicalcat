const seoulStage = `
  <defs>
    ${electric(true)}
    ${['#ff68ab','#64eeef'].map((color,i)=>`<g id="popPad${i}">
      <path d="M-91 -2L-87 47C-82 92 84 92 87 47L91 -2Z" fill="#4f4288"/>
      <path d="M-87 22C-84 66 84 66 87 22L87 45C78 88 -78 88 -87 45Z" fill="#9078e7" stroke-width="4"/>
      <ellipse rx="92" ry="47" fill="${color}"/>
      <ellipse rx="76" ry="36" fill="#433770" stroke-width="4"/>
      <path d="${i?popStar:heart}" transform="scale(1.5 1)" fill="${color}" stroke="none"/>
      ${around(5,j=>`<rect x="${j*28-61}" y="${43+j*(4-j)*3}" width="12" height="8" rx="3" fill="${color}" stroke="none"/>`)}
    </g>`).join('')}
    <g id="keytar">
      <path d="M-159 -62H110L154 -33H216Q240 -33 233 9L142 28L113 66H-199L-184 10Z" fill="#8e66e3"/>
      <path d="M-159 -62H110L154 -33H216Q236 -34 235 -9L141 14L109 51H-195L-176 0Z" fill="#ff74bf" stroke-width="5"/>
      <rect x="-133" y="-27" width="243" height="68" rx="6" fill="#fffdee" stroke-width="4"/>
      ${around(9,i=>`<path d="M${-109+i*24} -26V39" stroke-width="3.5"/>${[2,6].includes(i)?'':`<rect x="${-116+i*24}" y="-26" width="14" height="37" rx="2" fill="#493251" stroke-width="3"/>`}`)}
      ${around(5,i=>`<circle cx="${-116+i*25}" cy="-44" r="7" fill="${i%2?'#fff58e':'#6cfafa'}" stroke-width="3.5"/>`)}
      <rect x="50" y="-50" width="50" height="13" rx="4" fill="#91faff" stroke-width="4"/>
      <path d="${popStar}" transform="translate(-159 12) scale(.77)" fill="#ffe24a" stroke-width="4"/>
      <path d="M154 -21H208" stroke="#9644b4" stroke-width="7"/>
    </g>
    <g id="microphone">
      <path d="M-28 -8L-15 134Q0 141 15 134L28 -8Z" fill="#9353dd"/>
      <path d="M-19 26H19M-13 112H13" stroke="#a1ffff" stroke-width="8"/>
      <path d="M-10 44L-6 89" stroke="#e3c0ff" stroke-width="6"/>
      <circle cy="-40" r="51" fill="#ff6eac"/>
      <path d="M-44 -20H44M-44 -58H44M-19 -81V0M19 -81V0" stroke-width="5" stroke="#bc307e"/>
      <path d="M-32 -62Q-27 -72 -12 -74" stroke="#fff2f6" stroke-width="9" fill="none"/>
      <rect x="-55" y="-46" width="110" height="15" rx="6" fill="#ffd846" stroke-width="4"/>
    </g>
    <g id="highHats">
      <path d="M-7 -88H7V94H-7Z" fill="#cbd6ff" stroke-width="5"/>
      ${[10,-38].map(y=>`<g transform="translate(0 ${y})">
        <ellipse cy="18" rx="107" ry="24" fill="#ba5b28"/>
        <path d="M-107 18Q-105 9 -36 -11Q-17 -48 0 -41Q17 -48 36 -11Q105 9 107 18Q6 51 -107 18Z" fill="#ffbc30" stroke-width="5"/>
        <path d="M-68 14Q4 27 68 14M-32 -1L-16 -11" stroke="#fff4a4" stroke-width="7" fill="none"/>
      </g>`).join('')}
      <rect x="-17" y="-96" width="34" height="18" rx="6" fill="#8d79ea" stroke-width="4"/>
    </g>
  </defs>
  <g id="pose0" class="pose">
    ${arms(241,340,519,340)}
    <path d="M310 426H450V459H310Z" fill="#524584"/>
    ${around(2,i=>`<g>
      <g id="tapPad${i}">${use('popPad'+i,`translate(${i?482:278} 412) rotate(${i?6:-6})`)}</g>
      <g id="padHand${i}">${pawAt(i?521:239,342,i?20:-20)}</g>
    </g>`)}
  </g>
  <g id="pose2" class="pose">
    ${arms(246,371,530,356)}
    <g id="playKeys">
      ${use('keytar','translate(374 411) rotate(-13)')}
      <g transform="translate(374 411) rotate(-13)">
        <g id="popLeft" transform="translate(-120 0)"><g id="keyDown0">${pawAt(0,-38,-22)}</g></g>
        <g id="popRight" transform="translate(96 0)"><g id="keyDown1">${pawAt(0,-38,22)}</g></g>
      </g>
    </g>
  </g>
  <g id="pose3" class="pose">${electricPlayer}</g>
  <g id="pose4" class="pose">
    ${arms(238,338,461,405)}
    <g id="sing">
      ${use('microphone','translate(422 346) rotate(-37) scale(.82)')}
      ${pawAt(450,397,26)}
    </g>
    <g id="waveHand">${pawAt(219,320,-25)}<path d="${heart}" transform="translate(215 324) scale(.74)" stroke="none" fill="#ff62a9"/></g>
  </g>
  <g id="pose5" class="pose">
    ${arms(226,379,473,461)}
    <g id="shimmer">${use('highHats','translate(455 411) rotate(7) scale(.92)')}</g>
    ${pawAt(431,462,9)}
    <g id="hatStick">
      <path d="M247 414L145 287" stroke-width="20"/><path d="M247 414L145 287" stroke-width="10" stroke="#fa72ba"/>
      ${pawAt(226,384,-12)}
    </g>
  </g>`;

function playSeoul(id,note,move) {
  if (id<2) {
    move('padHand'+id,`translate(${id?-34:34}px,58px)`,185);
    move('tapPad'+id,'translateY(9px)',180);
    if (!reduced.matches) {
      byId('tapPad'+id).animate({filter:['brightness(1.8)','brightness(1)']},{duration:230});
    }
  } else if (id===2) {
    const keyX = note * 24 - 120;
    byId('popLeft').setAttribute('transform',`translate(${note<5 ? keyX : -120} 0)`);
    byId('popRight').setAttribute('transform',`translate(${note<5 ? 96 : keyX} 0)`);
    move(note<5 ? 'keyDown0' : 'keyDown1','translateY(32px)',185);
    move('playKeys','rotate(3deg)');
  } else if (id===3) hitStrings(note,move);
  else if (id===4) {
    move('waveHand',`translate(-20px,${-23-note*4}px) rotate(-18deg)`,320);
    move('sing','translate(-8px,-9px)');
  } else {
    move('hatStick','rotate(130deg)',190);
    move('shimmer','rotate(11deg)',190);
  }
}

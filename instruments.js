// The same shoulders, tunic and paws can be posed around each instrument.
byId('head').insertAdjacentHTML('beforebegin', `
  <g class="costume">
    <path d="M280 332Q310 310 380 310T479 330L491 412L510 477Q431 504 251 474L269 396Z" fill="#fff8dc"/>
    <path d="M264 338L284 315H348L369 417L323 457L259 433Z M418 313H469L492 339L498 432L437 457L394 415Z" fill="#009f9c"/>
    <path d="M278 340L272 422L321 441L356 412L340 323M426 323L406 412L441 442L486 422L480 343" stroke="#ffbc21" stroke-width="9" fill="none"/>
    <path d="M275 409L320 430L346 408L334 335M437 320L420 409L443 430L484 414" stroke="#fff485" stroke-width="4" stroke-dasharray="2 10" fill="none"/>
    <path d="M263 447Q383 473 496 448L504 472Q375 496 255 467Z" fill="#f52668" stroke-width="4"/>
    <path d="M278 457Q368 478 493 461" stroke="#ffd530" stroke-width="6" stroke-dasharray="8 9" fill="none"/>
    <use href="#motif" transform="translate(311 355) scale(1.4)"/>
    <use href="#motif" transform="translate(445 357) scale(1.4)"/>
    <use href="#motif" transform="translate(319 391)"/>
    <use href="#motif" transform="translate(442 392)"/>
    <circle cx="381" cy="354" r="5" fill="#f8c040" stroke-width="3"/>
    <circle cx="381" cy="382" r="5" fill="#f8c040" stroke-width="3"/>
  </g>`);

const makeFlute = (angle, length, band, side) => `
  <g transform="translate(${side === 0 ? 372 : 388} 296) rotate(${angle})">
    <path d="M-9 0H9L14 ${length-22}L19 ${length-6}Q0 ${length+5} -19 ${length-6}L-14 ${length-22}Z" fill="#ffbd44" stroke-width="5"/>
    <path d="M-3 9L-7 ${length-14}" stroke="#ffe58d" stroke-width="5"/>
    ${[26,52,length-58,length-29].map((y,i) => `<rect x="${i<2?-11:-14}" y="${y}" width="${i<2?22:28}" height="${i%2?7:14}" rx="2" fill="${i%2?'#ff6840':band}" stroke-width="3.5"/>`).join('')}
    ${[68,88,108,128,148].map((y,i) => `<ellipse class="hole" data-hole="${side*5+i}" cx="3" cy="${y}" rx="4.5" ry="6" fill="#422018" stroke="none"/>`).join('')}
    <ellipse cy="${length-5}" rx="17" ry="5.5" fill="#9b4623" stroke-width="4"/>
  </g>`;

const metal = (side) => `
  <g transform="rotate(${side*8})">
    <path d="M-7 0L-12 -238Q0 -250 12 -238L7 0" fill="#bed1d2" stroke-width="5"/>
    <path d="M-5 -231L-3 -29" fill="none" stroke="#fffcec" stroke-width="5"/>
    ${[-58,-107,-156,-205].map((y,i)=>`<g transform="translate(0 ${y}) rotate(${side*15})" stroke-width="4">
      <path d="M-20 0H20" stroke-width="6"/>
      <ellipse cx="-13" rx="7" ry="15" fill="#ffbf26"/>
      <ellipse cx="13" rx="7" ry="15" fill="#ffda48"/>
      <path d="M-2 -3L1 2" stroke-width="3.5"/>
    </g>`).join('')}
    <path d="M-9 -232H10" stroke="#f43c62" stroke-width="7"/>
  </g>`;

byId('torso').insertAdjacentHTML('beforeend', `
  <defs>
    <g id="mitten">
      <path d="M-39 10C-50 -9 -34 -31 -18 -30C-5 -45 14 -42 23 -29C43 -27 49 -6 39 12C32 30 15 40 -9 36C-25 35 -37 25 -39 10Z" fill="#fff7e3" stroke-width="6"/>
      <path d="M-18 -30Q-25 -21 -20 -13M22 -29Q12 -26 13 -14" stroke-width="4.5" fill="none"/>
      <path d="M32 19Q10 27 -8 19Q-24 16 -34 14Q-25 31 -5 33Q19 35 32 19Z" fill="#f7d2a9" stroke="none"/>
    </g>
    <g id="clapper">
      <path d="M279 328Q222 336 220 399Q231 469 340 438L330 369Q297 367 279 328Z" fill="#fffaf0"/>
      <path d="M238 420Q260 435 303 400L316 441Q265 450 238 420Z" stroke="none" fill="#efce9d"/>
      <path d="M279 373Q309 393 300 441L326 441L337 369Z" fill="#ffd031" stroke-width="5"/>
      <path d="M299 376Q319 402 311 437" fill="none" stroke="#fd426c" stroke-width="6"/>
      <path d="M311 392Q277 323 304 317Q313 311 321 323Q316 301 332 299Q348 294 353 314Q372 298 377 319L381 382Q382 430 340 428Q312 425 311 392Z" fill="#fff6df" stroke-width="6"/>
      <path d="M321 323L327 344M353 313L355 337M369 404Q356 375 376 361" stroke-width="4.5" fill="none"/>
      <path d="M319 367Q306 368 307 385" stroke="#feaf53" stroke-width="8"/>
    </g>
    <g id="rolledSleeve">
      <path d="M280 329C240 317 194 376 203 414Q211 454 287 444L318 363Q292 358 280 329Z" fill="#fffdf1"/>
      <path d="M215 421Q243 439 278 415L280 442Q227 444 215 421Z" fill="#edd2a5" stroke="none"/>
      <path d="M247 371Q278 383 281 439L313 432L311 375L267 355Z" fill="#ffc431" stroke-width="5"/>
      <path d="M261 369Q285 389 290 428" stroke="#ff3568" stroke-width="7" fill="none"/>
    </g>
    <g id="chime">
      <path d="M0 4V24"/>
      <circle cy="34" r="20" fill="none" stroke-width="8"/>
      ${metal(-1)}<g id="tongue">${metal(1)}</g>
      <path d="M-13 4Q0 15 13 4V-19H-13Z" fill="#f3356a" stroke-width="5"/>
      <circle r="6" cy="-6" fill="#ffd333" stroke-width="3"/>
    </g>
  </defs>
  <g id="tumbi" class="instrument">
    <use href="#rolledSleeve" transform="translate(-16 -8)"/>
    <path d="M476 329Q512 368 538 340L568 385Q521 441 477 406Q494 370 484 327Z" fill="#fff7dc"/>
    <path d="M506 355L519 338Q549 358 560 393L538 408Z" fill="#ffbd21" stroke-width="5"/>
    <path d="M515 349Q536 369 548 398" stroke="#fa3867" stroke-width="7"/>
    <g id="lute">
      <g transform="translate(292 430) rotate(-22)">
        <path d="M16 -24L344 -17Q366 -4 344 17L13 24Z" fill="#bb5227"/>
        <path d="M36 -19L344 -13L344 -2H60Z" stroke="none" fill="#f59437"/>
        <path d="M38 11H346" stroke-width="5" stroke="#762e1b"/>
        <path d="M278 -18V18M307 -17V17" stroke="#f5b329" stroke-width="12"/>
        <path d="M300 -37V28M327 -29V36" stroke-width="8"/>
        <g fill="#f68920" stroke-width="5"><rect x="288" y="-45" width="24" height="14" rx="6"/><rect x="314" y="30" width="26" height="14" rx="6"/></g>
        <path d="M335 -15Q376 -47 374 -16Q377 14 344 16L334 13Z" fill="#feaa27" stroke-width="5"/>
        <use href="#tassel" transform="translate(365 -2) rotate(27)" color="#f73269"/>
        <use href="#tassel" transform="translate(337 34) rotate(18) scale(.8)" color="#00bfaa"/>
        <path d="M-88 1Q-94 67 -21 84Q61 92 75 29Q85 -25 40 -59Z" fill="#bb3d1f"/>
        <path d="M-57 63Q12 104 61 49" stroke="#fc8826" fill="none" stroke-width="8"/>
        <ellipse rx="87" ry="77" cy="-3" fill="#e56022"/>
        <ellipse rx="77" ry="69" cy="-5" fill="#ffbc28" stroke-width="5"/>
        <ellipse rx="66" ry="58" cy="-6" fill="#fff1bb" stroke-width="4"/>
        <ellipse rx="60" ry="52" cy="-6" stroke="#e4a52b" stroke-width="3" fill="none" stroke-dasharray="1 8"/>
        <path d="M-71 -10L-27 -16L-27 11L-71 7Z" fill="#b64421" stroke-width="5"/>
        <path d="M-21 -19V14" stroke-width="9"/>
        <path id="wire" d="M-45 -4L329 -4" stroke="#fffae6" stroke-width="4" fill="none"/>
        <circle cx="329" cy="-4" r="6" fill="#ffc831" stroke-width="3"/>
      </g>
      <use href="#tassel" transform="translate(257 506) rotate(21) scale(.91)" color="#07b6a5"/>
      <use href="#tassel" transform="translate(287 511) rotate(11) scale(.76)" color="#f92167"/>
    </g>
    <g id="fretting"><use href="#mitten" transform="translate(520 338) rotate(-15)"/><path d="M487 343Q489 323 512 333" stroke-width="5" fill="#fff8dc"/></g>
    <g id="pluck"><use href="#mitten" transform="translate(246 391) rotate(81)"/><path d="M254 404Q262 391 276 401Q301 428 265 423" fill="#fff9de" stroke-width="5"/></g>
  </g>
  <g id="algoza" class="instrument">
    <use href="#rolledSleeve" transform="translate(3 4)"/>
    <use href="#rolledSleeve" transform="translate(771 0) scale(-1 1)"/>
    <path d="M281 417Q296 383 350 375L380 440Q309 470 281 417Z" fill="#fff7df"/>
    <path d="M318 384Q349 395 351 446" fill="none" stroke="#ffae21" stroke-width="15"/>
    <g id="pipes">
      ${makeFlute(-12,218,'#06b0a1',0)}
      ${makeFlute(-34,230,'#f73461',1)}
      <use href="#tassel" transform="translate(518 462) rotate(-24) scale(.87)" color="#ef3572"/>
      <use href="#tassel" transform="translate(495 447) rotate(-9) scale(.8)" color="#00ad9d"/>
    </g>
    <g id="fingers-l"><use href="#mitten" transform="translate(369 407) rotate(77)"/></g>
    <g id="fingers-r"><use href="#mitten" transform="translate(478 385) rotate(-96)"/></g>
  </g>
  <g id="chimta" class="instrument">
    <use href="#rolledSleeve" transform="translate(26 0)"/>
    <use href="#rolledSleeve" transform="translate(797 -12) scale(-1 1)"/>
    <path d="M273 386L354 392L365 460L268 431Z" fill="#fff4d6"/>
    <path d="M291 395L285 436" fill="none" stroke="#fb416b" stroke-width="11"/>
    <g id="tongs" transform="translate(349 440) rotate(59)">
      <use href="#chime"/>
    </g>
    <use href="#tassel" transform="translate(316 466) rotate(16)" color="#08b2a1"/>
    <use href="#tassel" transform="translate(332 468) rotate(-9)" color="#ff3161"/>
    <g id="squeeze"><use href="#mitten" transform="translate(487 370) rotate(-24)"/></g>
    <use href="#mitten" transform="translate(342 430) rotate(32)"/>
  </g>
  <g id="clap" class="instrument">
    <path d="M287 332Q235 325 226 393L289 418L303 359Z M473 332Q525 325 534 393L471 418L457 359Z" fill="#fff4d9"/>
    <g id="clap-l"><use href="#clapper"/></g>
    <g id="clap-r"><use href="#clapper" transform="translate(760 0) scale(-1 1)"/></g>
  </g>
`);

let current = 0, returnTimer;
const dancer = document.querySelector('.dancer');
const keyTimers = new Map();
const names = ['dhol','dhol','tumbi','chimta','algoza','clap'];
function switchTo(id,force = false) {
  if (id === 6) return;
  const local = country === 'india';
  const labels = worlds[country].labels;
  if (!force && (id === current || (id < 2 && current < 2))) return;

  current = id;
  const playable = id === 2 || id === 4;
  scene.classList.toggle('playable', playable);
  scene.setAttribute('aria-label',playable ? 'Slide to play '+labels[id] : id < 2 ? worlds[country].intro : 'Tap the cat to play '+labels[id]);
  if (!pedal.recording) hint.textContent = 'Press a key or tap to play';
  dancer.dataset.instrument = local ? names[id] : 'world';
  dancer.dataset.pose = id < 2 ? 0 : id;
  document.querySelectorAll('.hit-l,.hit-r').forEach((button,i) => {
    button.dataset.hit = current < 2 ? i : current;
    button.setAttribute('aria-label','Play '+labels[button.dataset.hit]);
  });
  const target = local ? names[id] : 'ensemble';
  animate(target,[[0,'translateY(23px) scale(.91)'],[.62,'translateY(-5px) scale(1.03)'],[1,'none']],185);
}

function perform(id, degree) {
  clearTimeout(returnTimer);
  switchTo(id);
  if (jamClock !== null) returnTimer = setTimeout(() => switchTo(0),1500);
  if (degree !== undefined) {
    const badge = buttons[id].querySelector('kbd');
    const keys = pads[id][0];
    badge.textContent = keys[degree];
    clearTimeout(keyTimers.get(id));
    keyTimers.set(id,setTimeout(() => {
      badge.textContent = keys[0] + '–' + keys.at(-1);
    },260));
  }
  if (country !== 'india') {
    if (id >= 2 && id < 6) playPose(id,degree);
    return;
  }
  if (id === 2) {
    animate('pluck',[[0,'translateY(-10px)'],[.32,'translate(8px,31px) rotate(12deg)'],[1,'none']],240);
    animate('wire',[[0,'translateY(4px)'],[.15,'translateY(-4px)'],[.35,'translateY(3px)'],[1,'none']],200);
    const x = ((degree ?? streak%10)-4)*5;
    byId('fretting').setAttribute('transform',`translate(${x} ${-.4*x})`);
  } else if (id === 3) {
    animate('tongs',[[0,'translate(349px,440px) rotate(59deg)'],[.28,'translate(349px,440px) rotate(53deg) scaleX(.56)'],[1,'translate(349px,440px) rotate(59deg)']],260);
    animate('squeeze',[[0,'none'],[.25,'translate(-9px,-21px)'],[1,'none']],260);
  } else if (id === 4) {
    const hole = degree ?? streak % 10;
    document.querySelectorAll('.hole').forEach(el => el.setAttribute('fill',Number(el.dataset.hole) === hole ? '#fffbe3' : '#422018'));
    animate('pipes',[[0,'rotate(0)'],[.4,'rotate(-3deg)'],[1,'none']],330);
    animate((degree ?? streak)%2 ? 'fingers-l' : 'fingers-r',[[0,'none'],[.5,'translateY(-15px)'],[1,'none']],250);
  } else if (id === 5) {
    for (const sign of [-1,1]) {
      const apart = 'translateX('+sign*52+'px) rotate('+sign*14+'deg)';
      animate(sign < 0 ? 'clap-l' : 'clap-r',[[0,apart],[.14,'none'],[.4,'none'],[1,apart]],290);
    }
  }
}

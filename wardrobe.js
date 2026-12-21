// All three costumes follow the original cat's ears, head and dancing torso.
const heart = 'M0 16C-43 -8 -14 -30 0 -12C14 -30 43 -8 0 16Z';
const shamrock = `
  <path d="M0 0Q8 14 5 30" fill="none" stroke-width="6"/>
  ${[-95,0,95].map(angle=>`<path d="${heart}" transform="rotate(${angle}) translate(0 -15) scale(.82 1)" fill="#8fe02c" stroke-width="4"/>`).join('')}
  <circle r="5" fill="#ffdc58" stroke-width="3"/>`;
const popStar = 'M0 -23L8 -8L24 -6L12 6L15 23L0 15L-15 23L-12 6L-24 -6L-8 -8Z';
const jacket = `<path d="M267 333Q380 273 493 333L508 468Q385 510 252 468Z" fill="var(--coat)"/>`;

costumes.nigeria = {
  hat: `
    <g transform="rotate(-5 380 158)">
      <path d="M247 171L251 90Q307 9 486 20Q551 26 563 75L484 160Z" fill="#008c80"/>
      <path d="M263 83Q368 42 506 89Q544 81 553 65Q533 29 497 29Q330 23 263 83Z" fill="#16bc97" stroke="none"/>
      <path d="M316 51Q411 11 499 42" fill="none" stroke="#94e37c" stroke-width="8"/>
      <path d="M430 57Q491 53 550 96Q571 111 554 140L493 191L475 119Z" fill="#04726a"/>
      <path d="M250 101Q350 55 494 98L517 184Q383 161 239 196Z" fill="#ffb51f"/>
      <path d="M247 119Q363 76 500 118L509 157Q384 125 244 169Z" fill="#eb4f32" stroke-width="4"/>
      <path d="M252 152L271 121L295 140L317 111L340 132L367 105L390 129L415 106L437 133L467 117L500 146" fill="none" stroke="#fff090" stroke-width="8"/>
      ${around(5,i=>`<circle cx="${271+i*49}" cy="${147-(i*(4-i))*4}" r="6" fill="#12565a" stroke="none"/>`)}
      <path d="M241 176Q371 126 514 168L519 192Q383 161 238 199Z" fill="#008e7b" stroke-width="5"/>
      <path d="M250 185Q378 144 507 179" fill="none" stroke="#ffda3e" stroke-width="5" stroke-dasharray="2 13"/>
      <path d="M470 104L486 174L469 182L453 100Z" fill="#ffda43" stroke-width="4"/>
    </g>
    <path d="M348 234Q380 217 412 234M230 220L247 227M530 220L513 227" fill="none" stroke-width="8"/>
    ${pair(`<path d="M244 219Q287 200 353 216C366 258 331 283 294 281Q241 275 244 219Z" fill="#ff862a" fill-opacity=".27" stroke-width="8"/>
      <path d="M260 225L273 220M262 241L281 221" stroke="#ffffdf" stroke-width="6"/>
      <circle cx="251" cy="292" r="9" fill="#ffce32" stroke-width="4"/>`)}
  `,
  coat: jacket + `
    <path d="M306 305L326 380L380 429L434 380L454 305" fill="#ffd335" stroke-width="4"/>
    <path d="M320 315L340 374L380 407L420 374L440 315" fill="#ef583b" stroke="#056661" stroke-width="7"/>
    <path d="M258 442L500 442L505 467Q382 505 256 466Z" fill="#ffb31b" stroke-width="4"/>
    ${around(5,i=>`<path transform="translate(${282+49*i} ${455+i*(4-i)*2})" d="M-17 0L0 -14L17 0L0 14Z" fill="#e34631" stroke-width="3"/>`)}
  `,
  bow: around(11,i=>`<circle cx="${303+15.4*i}" cy="${319+i*(10-i)*1.67}" r="9" fill="#ff6038" stroke-width="3.7"/>`)+
    `<circle cx="380" cy="374" r="17" fill="#ffc321" stroke-width="4"/><path d="M372 374L380 365L388 374L380 383Z" fill="#009779" stroke-width="3"/>`
};

costumes.ireland = {
  hat: `
    <defs>
      <pattern id="tweed" patternUnits="userSpaceOnUse" width="49" height="49" patternTransform="rotate(34)">
        <rect width="49" height="49" fill="#1b9556"/>
        <path d="M12 0V49M0 12H49" stroke="#005b3b" stroke-width="15" opacity=".42" stroke-linecap="butt"/>
        <path d="M34 0V49M0 34H49" stroke="#bde058" stroke-width="3.5" opacity=".67" stroke-linecap="butt"/>
      </pattern>
    </defs>
    <g transform="rotate(5 380 150)">
      <ellipse cx="355" cy="40" rx="25" ry="14" fill="#0f663f"/>
      <path d="M231 167Q185 152 214 101C244 47 318 26 376 38Q480 39 535 109Q560 143 519 168L300 186Z" fill="url(#tweed)"/>
      <path d="M354 39Q289 65 284 139M362 39Q439 60 452 147" fill="none" stroke="#114e32" stroke-width="5"/>
      <path d="M344 51Q281 84 296 132M371 50Q430 70 440 139" fill="none" stroke="#e1ed97" stroke-dasharray="4 9" stroke-width="3"/>
      <path d="M239 149Q359 117 517 146L513 185Q369 163 244 193Z" fill="#085b3e"/>
      <path d="M262 151Q387 117 526 150Q566 158 567 177Q565 206 489 198Q374 164 279 187Q250 186 262 151Z" fill="#128051"/>
      <path d="M283 170Q400 141 516 169Q549 175 554 182" stroke="#94df56" stroke-width="6" fill="none"/>
      <circle cx="272" cy="142" r="36" fill="#ffbd27" stroke-width="5"/>
      <g transform="translate(272 144) rotate(-19)">${shamrock}</g>
    </g>
    ${pair(`<g fill="#cb642f" stroke="none"><circle cx="261" cy="263" r="3.6"/><circle cx="277" cy="253" r="3.4"/><circle cx="293" cy="262" r="3.7"/></g>`)}
  `,
  coat: jacket+`
    <path d="M326 308L380 413L434 308" fill="#fff6cd" stroke-width="5"/>
    <path d="M314 317L380 433L446 317M380 433V486" fill="none" stroke="#12452c" stroke-width="15"/>
    <path d="M314 317L380 433L446 317" fill="none" stroke="#ffc134" stroke-width="6"/>
    ${pair(`<path d="M303 383Q330 409 303 430T303 469M319 383Q292 409 319 430T319 469" fill="none" stroke="#74c952" stroke-width="7"/>`)}
    <circle cx="380" cy="449" r="10" fill="#ffbd24" stroke-width="4"/>`,
  bow: `
    ${pair(`<path d="M380 346C336 320 310 315 309 346Q301 397 372 359Z" fill="#fc7430" stroke-width="5"/>
      <path d="M327 343L362 352L335 361" fill="none" stroke="#c3411f" stroke-width="5"/>`)}
    <rect x="363" y="331" width="34" height="36" rx="11" fill="#ffa138" stroke-width="5"/>`
};

costumes.korea = {
  hat: `
    <defs><linearGradient id="popDye" x2=".65" y2="1"><stop stop-color="#6e6bff"/><stop offset=".52" stop-color="#bf88ff"/><stop offset="1" stop-color="#ff98dd"/></linearGradient></defs>
    <path d="M216 214C188 104 285 27 380 27S570 104 544 214" fill="none" stroke-width="37"/>
    <path d="M216 214C188 104 285 27 380 27S570 104 544 214" fill="none" stroke="#835bea" stroke-width="24"/>
    <path d="M223 140Q281 2 434 42" stroke="#61f5fc" stroke-width="7" fill="none"/>
    ${pair(`<path d="M215 172Q188 62 216 44Q236 28 311 109L308 164Z" fill="#946eff"/>
      <path d="M230 132Q213 53 232 73L275 113Z" fill="#ff7bb4" stroke-width="5"/>`)}
    <path d="M213 201C227 107 281 73 359 76Q330 60 289 69Q340 30 399 64Q434 33 469 59L441 76Q531 83 550 198Q509 206 470 166Q474 186 491 204Q410 210 384 163Q367 206 300 211Q330 188 332 161Q284 210 213 201Z" fill="url(#popDye)"/>
    <path d="M277 135Q299 109 338 106M358 103L370 103M408 94Q460 82 486 116" fill="none" stroke="#ffe1ff" stroke-width="11"/>
    ${pair(`<g transform="translate(212 205) rotate(-9)">
      <rect x="-36" y="-56" width="61" height="114" rx="29" fill="#463564"/>
      <rect x="-48" y="-47" width="55" height="96" rx="22" fill="#f45da8"/>
      <rect x="-49" y="-31" width="44" height="64" rx="19" stroke-width="4" fill="#84f9fc"/>
      <path d="${heart}" transform="translate(-28 1) scale(.79)" stroke-width="4" fill="#ff5aab"/>
    </g>`)}
    <path d="${popStar}" transform="translate(458 143) rotate(16) scale(1.12)" fill="#ffdd36" stroke-width="4"/>
    <path d="${popStar}" transform="translate(500 127) rotate(-15) scale(.72)" fill="#65f6ff"/>
  `,
  coat: jacket+`
    <path d="M317 311L350 482L410 482L443 311Z" fill="#fffcf1" stroke-width="5"/>
    <path d="M273 338L321 327L342 414L278 371ZM487 338L439 327L418 414L482 371Z" fill="#6ae6fa" stroke-width="4"/>
    <path d="M253 447Q392 482 505 447L508 473Q373 507 252 473Z" fill="#452d82" stroke-width="5"/>
    <path d="M264 463Q381 490 496 463" stroke-width="7" fill="none" stroke="#ff8cc7"/>`,
  bow: `<path d="M324 328Q380 395 436 328" stroke="#f9a215" stroke-width="10" fill="none"/>
    <path d="${heart}" transform="translate(380 361)" stroke-width="4" fill="#ff4ba3"/>`
};


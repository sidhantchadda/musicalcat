// Draw paired details once and mirror them around the center of the cat.
function pair(art) {
  return art + `<g transform="translate(760 0) scale(-1 1)">${art}</g>`;
}

const costumes = {
  china: {
    hat: `
      ${pair(`<path d="M258 129C219 133 180 77 205 48C230 16 288 58 298 90Z" fill="#ff5441"/>
        <path d="M264 113C234 108 206 65 226 59Q246 52 276 87Z" fill="#ffbd28" stroke-width="5"/>`)}
      <path d="M219 184C194 121 253 66 335 49Q380 19 425 49C507 66 566 121 541 184Q454 208 380 191Q306 208 219 184Z" fill="#e93526"/>
      <path d="M227 164Q230 66 326 57Q380 20 434 57Q530 66 533 164" stroke="#ffc438" stroke-width="13" fill="none"/>
      <path d="M221 156Q207 170 216 187Q191 197 211 217Q230 232 248 209Q268 218 284 198Q307 210 326 193Q353 205 380 189Q407 205 434 193Q453 210 476 198Q492 218 512 209Q530 232 549 217Q569 197 544 187Q553 170 539 156Q444 127 380 149Q316 127 221 156Z" fill="#fff8e0"/>
      ${pair(`<g transform="translate(289 116) rotate(14)">
        <path d="M-57 -15C-79 -63 -40 -78 -8 -65Q44 -77 59 -24L51 32Q21 80 -32 59Q-77 29 -57 -15Z" fill="#fff6db"/>
        <circle r="53" fill="#ffb622"/><circle r="43" fill="#16ab9c" stroke-width="5"/>
        <circle r="33" fill="#fff9d5" stroke-width="4"/><circle cx="4" cy="2" r="26" fill="#332433" stroke="none"/>
        <circle cx="-5" cy="-8" r="11" fill="white" stroke="none"/><circle cx="15" cy="10" r="5" fill="white" stroke="none"/>
        <path d="M-59 -14Q-72 -23 -64 -39Q-61 -51 -47 -49Q-44 -67 -21 -63Q-7 -81 12 -65Q39 -66 47 -41Q16 -62 -13 -47Q-39 -34 -59 -14Z" fill="#fff8e0" stroke-width="5"/>
      </g>`)}
      <path d="M380 12Q399 27 392 43L380 64L368 43Q361 27 380 12Z" fill="#ffca43" stroke-width="5"/>
      <circle cx="380" cy="73" r="29" fill="#ffc133" stroke-width="5"/>
      <circle cx="380" cy="73" r="16" fill="#15ad9f" stroke-width="4"/>
      <ellipse cx="375" cy="68" rx="6" ry="5" fill="white" stroke="none"/>
      <path d="M365 101L380 122L395 101" fill="none" stroke="#ffce32" stroke-width="6"/>
      <path d="M315 161C320 125 348 125 380 140C412 125 440 125 445 161C466 192 405 207 380 182C355 207 294 192 315 161Z" fill="#ffb727"/>
      <path d="M380 148C342 115 321 148 339 162Q359 177 380 164Q401 177 421 162C439 148 418 115 380 148Z" fill="#ef4032" stroke-width="5"/>
      <path d="M346 149Q355 145 363 155M414 149Q405 145 397 155" fill="none"/>
    `,
    coat: `
      <path d="M268 330Q380 279 492 330L508 470Q380 513 252 470Z" fill="#ef392e"/>
      <path d="M263 454Q380 490 497 454M380 319V470" stroke="#ffbd29" stroke-width="11" fill="none"/>
      ${[352,390,428].map(y => `<g transform="translate(380 ${y})" stroke-width="4" fill="#ffc838">
        <path d="M-25 -5H25V5H-25Z"/><circle cx="-27" r="8"/><circle cx="27" r="8"/><circle r="7" fill="#32c9a1"/></g>`).join('')}
      ${pair(`<path d="M271 448L296 454L317 433L338 462" stroke="#ff9733" stroke-width="7" fill="none"/>
        <use href="#motif" transform="translate(317 404) scale(1.35)"/>`)}
    `
  },
  mexico: {
    hat: `
      <path d="M260 131Q280 42 327 22Q355 13 380 32Q405 13 433 22Q480 42 500 131L489 165H271Z" fill="#283048"/>
      <path d="M285 114Q323 11 375 51Q309 56 311 122Z" fill="#494e66" stroke="none"/>
      <path d="M276 96Q380 133 484 96L501 141Q380 195 259 141Z" fill="#f84a40"/>
      <path d="M276 102Q380 139 484 102" stroke="#ffbf32" stroke-width="7" fill="none"/>
      ${[0,1,2,3,4,5,6].map(i=> `<use href="#motif" transform="translate(${290+i*30} ${136-2*(i-3)**2}) rotate(${(i-3)*-5}) scale(1.4)"/>`).join('')}
      <path d="M150 96Q380 213 610 96C622 91 631 102 624 118Q581 218 380 194Q179 218 136 118C129 102 138 91 150 96Z" fill="#273047"/>
      <path d="M144 105Q380 222 616 105C612 148 517 208 380 183C243 208 148 148 144 105Z" fill="#41445b" stroke="none"/>
      <path d="M148 117Q173 184 313 185M612 117Q587 184 447 185" stroke="#ffad2e" stroke-width="6" stroke-dasharray="2 13" fill="none"/>
      <path d="M148 89Q380 189 612 89Q630 86 625 106Q611 138 532 164Q380 213 228 164Q149 138 135 106Q130 86 148 89Z" fill="#ffbf39"/>
      <path d="M149 101Q380 203 611 101Q572 159 380 177Q188 159 149 101Z" stroke="none" fill="#ffdc6d"/>
      <path d="M159 104L176 132L196 120L219 151L238 134L262 164L286 145L309 172L332 152L356 178L380 154L404 178L428 152L451 172L474 145L498 164L522 134L541 151L564 120L584 132L601 104" stroke="#96451f" stroke-width="5" fill="none"/>
      <path d="M354 150L380 138L406 150L380 178Z" fill="#11b8a3" stroke-width="4"/>
      <use href="#motif" transform="translate(380 157) scale(1.15)"/>
    `,
    coat: `
      <path d="M274 326Q380 284 486 326L506 472Q380 508 254 472Z" fill="#262940"/>
      <path d="M326 313L380 442L434 313Z" fill="#fff5dd"/>
      ${pair(`<path d="M303 319L288 371L322 375L315 394L374 446L338 330" fill="#41435b" stroke="#ffbc3e" stroke-width="6"/>
        <path d="M309 342L303 364L337 366L328 390L354 418" stroke="#fff5d5" stroke-dasharray="1 10" stroke-width="5" fill="none"/>`)}
      <path d="M259 451Q380 480 501 451L506 470Q380 504 254 470Z" fill="#ea3b38" stroke-width="5"/>
    `,
    bow: `
      ${pair(`<path d="M370 338Q340 367 339 386L360 381L371 395L380 349Z" fill="#d52b34" stroke-width="4"/>
        <path d="M376 334C336 315 316 316 311 331Q301 354 316 367Q334 379 371 349Z" fill="#f5443b" stroke-width="5"/>
        <path d="M330 343L356 344L344 354" stroke="#a82832" stroke-width="5" fill="none"/>`)}
      <rect x="362" y="325" width="36" height="32" rx="12" stroke-width="5" fill="#ff5d42"/>
      <use href="#motif" transform="translate(380 341)"/>
    `
  }
};

// Use the stage costumes with bolder facial features for the small portraits.
function catPortrait(key, prefix = 'mini', pagri) {
  const {fur = '#ff9b30', stripe = '#d65e20'} = worlds[key];
  const hat = costumes[key]?.hat ?? pagri ?? byId('pagri').innerHTML;
  // The same SVG patterns and gradients may be on stage at the same time.
  const miniature = hat.replace(/(id="|url\(#)/g,'$1'+prefix+'-'+key+'-');
  return `<svg class="portrait" aria-hidden="true" viewBox="170 0 420 360" fill="${fur}"
      stroke="#382015" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
    ${pair(`<path d="M223 214Q190 148 213 87Q223 60 312 147L282 215Z"/>
      <path d="M235 178L230 113L275 155Z" fill="#ff928b" stroke-width="6"/>`)}
    <path d="M230 182Q203 206 204 249Q208 340 380 340Q552 340 556 249Q557 206 530 182L380 106Z"/>
    <path d="M234 289Q275 248 319 277Q352 287 365 256Q380 230 395 256Q408 287 441 277Q485 248 526 289Q483 334 380 334Q277 334 234 289Z" fill="#fff7df" stroke="none"/>
    ${pair(`<path d="M211 227L262 238Q237 248 211 244M285 168L313 217Q271 210 266 177" fill="${stripe}" stroke="none"/>
      <ellipse cx="272" cy="268" rx="24" ry="14" fill="#ff897d" stroke="none"/>
      <path d="M274 246Q300 211 328 246" stroke-width="16" fill="none"/>
      <path d="M236 259L187 249M242 278L196 293" fill="none" stroke-width="9"/>`)}
    <path d="M352 274Q380 262 408 274Q401 312 380 312Q359 312 352 274Z" fill="#ff7477" stroke-width="9"/>
    <path d="M336 261Q355 284 380 261Q405 284 424 261" fill="#fff7df"/>
    <path d="M367 251H393L380 263Z" fill="#382015" stroke-width="7"/>
    ${miniature}
  </svg>`;
}

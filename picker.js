// Use the stage costumes with bolder facial features for the small portraits.
function catPortrait(key, prefix = 'mini') {
  const {fur = '#ff9b30', stripe = '#d65e20'} = worlds[key];
  const hat = costumes[key]?.hat ?? byId('pagri').innerHTML;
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

const catButton = byId('choose-cat');
const catOptions = [...picker.children];

function openPicker() {
  picker.hidden = false;
  catButton.setAttribute('aria-expanded','true');
  picker.querySelector('[aria-selected="true"]').focus();
}

function closePicker() {
  picker.hidden = true;
  catButton.setAttribute('aria-expanded','false');
}

catButton.onclick = e => {
  if (picker.hidden) return openPicker();
  closePicker();
  if (e.detail) catButton.blur();
};
catButton.onkeydown = e => {
  // Space activates the picker when tabbing to it, otherwise it plays Meow.
  if (e.key === ' ') e.stopPropagation();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    openPicker();
  }
};

for (const option of catOptions) {
  option.insertAdjacentHTML('afterbegin',catPortrait(option.dataset.kit));
  option.onclick = e => {
    // Keep standard link actions like opening another cat in a new tab.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    e.preventDefault();
    closePicker();
    changeCat(option.dataset.kit);
    if (e.detail === 0) catButton.focus();
  };
}

picker.onkeydown = e => {
  // Keep menu navigation out of the instrument and loop shortcuts.
  e.stopPropagation();
  if (e.key === 'Escape' || e.key === 'Tab') {
    closePicker();
    catButton.focus();
    return;
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const index = catOptions.indexOf(e.target);
  if (e.key === ' ' && index >= 0) {
    e.preventDefault();
    if (!e.repeat) catOptions[index].click();
    return;
  }
  const count = catOptions.length;
  const next = {
    ArrowDown:(index+1)%count, ArrowUp:(index+count-1)%count,
    Home:0, End:count-1
  }[e.key];
  if (next !== undefined) {
    e.preventDefault();
    catOptions[next].focus();
  } else if (/^[a-z]$/i.test(e.key)) {
    const ordered = catOptions.slice(index+1).concat(catOptions.slice(0,index+1));
    ordered.find(option=>option.dataset.kit.startsWith(e.key.toLowerCase()) ||
      option.querySelector('span').textContent.toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
  }
};

document.addEventListener('pointerdown',e => {
  if (!picker.hidden && !catButton.parentElement.contains(e.target)) closePicker();
});
window.addEventListener('blur',closePicker);

const catButton = byId('choose-cat');
const catOptions = [...byId('country-options').children];
const dailyQuiz = byId('daily-quiz');

function openPicker() {
  if (typeof savedBeats!=='undefined') savedBeats.updateMenu();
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
dailyQuiz.onclick = e => {
  closePicker();
  if (e.detail === 0) catButton.focus();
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
    selectKit(option.dataset.kit);
    if (e.detail === 0) catButton.focus();
  };
}

picker.onkeydown = e => {
  // Keep menu navigation out of the instrument and loop shortcuts.
  e.stopPropagation();
  if (e.key === 'Escape') {
    closePicker();
    catButton.focus();
    return;
  }
  // The optional saved-beats button follows the quiz in natural tab order.
  if (e.target.id==='my-beats') return;
  if (e.key === 'Tab') {
    if (!e.shiftKey) return;
    e.preventDefault();
    if (e.target===dailyQuiz) picker.querySelector('[aria-selected="true"]').focus();
    else {
      closePicker();
      catButton.focus();
    }
    return;
  }
  if (e.target===dailyQuiz) return;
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

for (const type of ['pointerdown','focusin']) {
  document.addEventListener(type,e=>{
    if (!picker.hidden && !catButton.parentElement.contains(e.target)) closePicker();
  });
}
window.addEventListener('blur',closePicker);

const picker = byId('countries');
const deck = byId('stage');
const entryKit = deck.dataset.country;
const entryTitle = document.title;
let country = entryKit;
let loadingKit;
music.choose(country);

function setPads(theme) {
  buttons.forEach((button,i)=>{
    clearTimeout(keyTimers.get(i));
    clearTimeout(release[i]);
    button.classList.remove('down');
    const {range, name, label, drawing} = padDisplay(country,theme,i);
    button.querySelector('kbd').textContent = range;
    button.querySelector('span').textContent = name;
    button.setAttribute('aria-label',label);
    button.querySelector('svg').innerHTML = drawing;
  });
}

function changeCat(next) {
  if (next === country) return;
  const restart = jamClock !== null && !sequencer?.playing;
  if (restart) stopJam();
  clearTimeout(returnTimer);
  clearTimeout(meowTimer);
  clearTimeout(shoutTimer);
  fingers.clear();
  streak = 0;
  byId('cat').classList.remove('meow');
  byId('shout').classList.remove('shown');
  byId('bursts').replaceChildren();
  country = next;
  const theme = worlds[next], costume = costumes[next];
  music.choose(next);
  showDrink(next);
  deck.dataset.country = next;
  const option = picker.querySelector('[data-kit="'+next+'"]');
  picker.querySelector('[aria-selected="true"]').setAttribute('aria-selected','false');
  option.setAttribute('aria-selected','true');
  const place = option.querySelector('span').textContent;
  const catName = option.querySelector('small').textContent;
  byId('country-name').textContent = place;
  byId('choose-cat').setAttribute('aria-label','Choose a cat, '+place);
  document.querySelector('h1').firstChild.nodeValue = catName.replace(/Cat$/, '');
  document.title = next === entryKit ? entryTitle : catName + ' · Musical Cat';
  byId('headdress').innerHTML = costume?.hat ?? '';
  byId('outfit').innerHTML = costume?.coat ?? '';
  byId('ensemble').innerHTML = (costume?.bow ?? '')+(theme.art ?? '');
  setPads(theme);
  sequencer?.refresh();
  switchTo(0,true);
  if (restart) jam.click();
}

// Keep a playing cat available until the next one is ready. A request that
// finishes late must never replace a newer choice or restore an old pattern.
async function selectKit(next, restore) {
  const trigger = byId('choose-cat');
  const commit = () => {
    changeCat(next);
    restore?.();
  };
  waitingForSound = undefined;
  if (kitSounds.ready(next)) {
    loadingKit = undefined;
    trigger.setAttribute('aria-busy','false');
    commit();
    return;
  }
  const request = loadingKit = Symbol(next);
  trigger.setAttribute('aria-busy','true');
  const playing = jamClock !== null;
  if (!playing) commit();
  try {
    await kitSounds.load(next);
  } catch {
    if (loadingKit !== request) return;
    loadingKit = waitingForSound = undefined;
    trigger.setAttribute('aria-busy','false');
    sequencer.notify(playing ? 'Couldn’t load that cat. Please choose it again.' : 'Couldn’t load sounds. Tap to retry.');
    return;
  }
  if (loadingKit !== request) return;
  loadingKit = undefined;
  trigger.setAttribute('aria-busy','false');
  if (playing) commit();
  const play = waitingForSound;
  waitingForSound = undefined;
  play?.();
}

// Read incoming links without rewriting them. Only Share encodes a new beat.
function fromHash(fragment = location.hash) {
  const hash = fragment.slice(1).toLowerCase();
  if (/^[0-9]/.test(hash) || hash.includes('/')) {
    const beat = readBeat(fragment,worlds);
    if (!beat) {
      selectKit(country);
      sequencer.notify('This beat link is incomplete or invalid.');
      return;
    }
    return selectKit(beat.country,()=>{
      if (jamClock !== null) stopJam();
      sequencer.restore(beat);
    });
  }
  const name = Object.keys(worlds).find(key=>worlds[key].name===hash) || hash;
  return selectKit(Object.hasOwn(worlds,name) ? name : entryKit);
}
window.addEventListener('hashchange',() => fromHash());

const picker = byId('countries');
const deck = byId('stage');
const worlds = {
  india: {
    name:'bhangra', intro:scene.getAttribute('aria-label'),
    labels:pads.map(p=>p[1]), cheer:'Balle\nBalle!', meow:'Meow!'
  },
  china: {
    name:'lantern', intro:'Tap the left or right side for the drum or rim',
    labels:['Dagu','Drum Rim','Pipa','Gong','Dizi','Cymbals','Meow'],
    cheer:'Hǎo!', meow:'Miāo!', art:festival, fur:'#ffdfaf', stripe:'#ee8937',
    icons:[
      use('dagu','translate(44 20) scale(.246)')+'<path d="M26 3L44 21M63 4L49 21" fill="none" stroke-width="4"/>',
      use('dagu','translate(44 20) scale(.246)')+'<path d="M82 6L70 28M64 6L66 12M83 30L78 32" fill="none" stroke-width="4"/>',
      use('pipa','translate(24 45) rotate(50) scale(.198)'),
      use('gong','translate(48 34) scale(.28)')+'<path d="M5 62L34 35"/><circle cx="32" cy="36" r="8" fill="#ed4030"/>',
      use('dizi','translate(28 44) rotate(-37) scale(.23 .36)'),
      use('brass','translate(34 32) rotate(-15) scale(.26 .29)')+use('brass','translate(54 36) rotate(15) scale(-.26 .29)')
    ]
  },
  mexico: {
    name:'mariachi', intro:'Tap the left or right side to strum the vihuela down or up',
    labels:['Strum ↓','Strum ↑','Trumpet','Maracas','Violin','Guitarrón','Meow'],
    cheer:'¡Bravo!', meow:'¡Miau!', art:mariachi, fur:'#acafc0', stripe:'#656679',
    icons:[
      use('vihuela','translate(36 38) rotate(-30) scale(.18 .22)')+'<path d="M70 35V58M61 49L70 58L79 49" stroke-width="4" fill="none"/>',
      use('vihuela','translate(36 38) rotate(-30) scale(.18 .22)')+'<path d="M70 58V35M61 44L70 35L79 44" stroke-width="4" fill="none"/>',
      use('horn','translate(5 45) rotate(-26) scale(.24 .29)'),
      use('maraca','translate(42 52) rotate(-35) scale(.26)')+use('maraca','translate(46 52) rotate(35) scale(.26)'),
      use('fiddle','translate(40 36) rotate(-39) scale(.18 .215)')+'<path d="M22 9L66 58" stroke-width="4"/>',
      use('bassGuitar','translate(41 36) rotate(-34) scale(.18 .29)')
    ]
  },
  nigeria: {
    name:'afrobeat', intro:'Tap the talking drum on the left for a low note or on the right for a high note',
    labels:['Low Drum','High Drum','Guitar','Shekere','Sax','Agogo','Meow'],
    cheer:'Oya!', meow:'Meow!', art:lagos, play:playLagos, fur:'#d38a52', stripe:'#89432b',
    icons:[
      use('talking','translate(42 37) rotate(12) scale(.25)')+'<path d="M6 17Q4 5 12 9L25 35" fill="none" stroke-width="4"/>',
      use('talking','translate(47 37) rotate(-9) scale(-.25 .23)')+'<path d="M80 15Q84 2 75 8L64 34" fill="none" stroke-width="4"/>',
      use('electric','translate(33 41) rotate(-30) scale(.175 .225)'),
      use('gourd','translate(45 39) rotate(29) scale(.28)'),
      use('sax','translate(39 30) rotate(16) scale(.28)'),
      use('bells','translate(46 31) rotate(19) scale(.29)')+'<path d="M5 46L31 19" stroke-width="4"/>'
    ]
  },
  ireland: {
    name:'celtic', intro:'Tap the left or right side of the bodhrán for a deep or muted beat',
    labels:['Bodhrán','Rim Tap','Fiddle','Bones','Whistle','Harp','Meow'],
    cheer:'Sláinte!', meow:'Meow!', art:ceilidh, play:playJig, fur:'#ffb069', stripe:'#c75b27',
    icons:[
      use('bodhran','translate(46 34) scale(.277)')+use('tipper','translate(22 40) rotate(56) scale(.26)'),
      use('bodhran','translate(45 34) scale(-.277 .277)')+use('tipper','translate(66 23) rotate(-45) scale(.26)'),
      use('fiddle','translate(40 36) rotate(-39) scale(.18 .215)')+'<path d="M22 9L66 58" stroke-width="4"/>',
      use('bones','translate(42 54) rotate(-21) scale(.33)')+use('bones','translate(55 53) rotate(23) scale(.31)'),
      use('whistle','translate(67 10) rotate(43) scale(.39 .30)'),
      use('harp','translate(44 32) scale(.26)')
    ]
  },
  korea: {
    name:'k-pop', intro:'Tap the pink pad for kick or the blue pad for snare',
    labels:['Kick','Snare','Synth','Bass','Vocal','Hi-hat','Meow'],
    cheer:'Encore!', meow:'Yaong!', art:seoulStage, play:playSeoul, fur:'#ffedfc', stripe:'#b184da',
    icons:[
      use('popPad0','translate(46 29) rotate(-9) scale(.36 .43)'),
      use('popPad1','translate(46 29) rotate(9) scale(.36 .43)'),
      use('keytar','translate(41 36) rotate(-25) scale(.2 .27)'),
      use('electric','translate(32 41) rotate(-29) scale(.17 .22)'),
      use('microphone','translate(49 30) rotate(42) scale(.32)'),
      use('highHats','translate(45 34) rotate(11) scale(.31)')
    ]
  }

};
let country = 'india';
showDrink(country);
byId('torso').insertAdjacentHTML('beforeend','<g id="ensemble"></g>');

function setPads(theme) {
  buttons.forEach((button,i)=>{
    clearTimeout(keyTimers.get(i));
    clearTimeout(release[i]);
    button.classList.remove('down');
    const [binding,,,original] = pads[i];
    const range = binding.length === 10 ? binding[0]+'–'+binding.at(-1) : binding;
    button.querySelector('kbd').textContent = range;
    button.querySelector('span').textContent = theme.labels[i];
    const label = country==='mexico' && i<2 ? 'Vihuela '+(i?'upstroke':'downstroke') : theme.labels[i];
    button.setAttribute('aria-label',label+' ('+range+')');
    const icon = theme.icons?.[i];
    button.querySelector('svg').innerHTML = icon ? '<g stroke-width="10">'+icon+'</g>' :
      (theme.fur ? original.replace('#ff9f35',theme.fur).replace('#bd5620',theme.stripe) : original);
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
  const option = picker.querySelector('[value="'+next+'"]');
  picker.querySelector('[aria-selected="true"]').setAttribute('aria-selected','false');
  option.setAttribute('aria-selected','true');
  const place = option.querySelector('span').textContent;
  const catName = option.querySelector('small').textContent;
  byId('country-name').textContent = place;
  byId('choose-cat').setAttribute('aria-label','Choose a cat, '+place);
  document.querySelector('h1').firstChild.nodeValue = catName.replace(/Cat$/, '');
  document.title = catName + ' · Musical Cat';
  byId('headdress').innerHTML = costume?.hat ?? '';
  byId('outfit').innerHTML = costume?.coat ?? '';
  byId('ensemble').innerHTML = (costume?.bow ?? '')+(theme.art ?? '');
  setPads(theme);
  sequencer?.refresh();
  switchTo(0,true);
  if (restart) jam.click();
}

function chooseCat(next) {
  changeCat(next);
  updateAddress();
}
function updateAddress() {
  const hash = sequencer?.open ? sequencer.hash() : country === 'india' ? '' : '#'+country;
  const url = new URL(location.href);
  if (url.hash === hash && !url.searchParams.has('beat')) return;
  if (url.searchParams.has('beat')) url.searchParams.delete('beat');
  url.hash = hash;
  try {
    history.replaceState(null,'',url);
  } catch {
    // Some embedded previews restrict history. Share still builds a fresh link.
  }
}
function fromHash(fragment = location.hash) {
  const hash = fragment.slice(1).toLowerCase();
  if (/^[0-9]/.test(hash) || hash.includes('/')) {
    const beat = readBeat(fragment,worlds);
    if (!beat) {
      sequencer.notify('This beat link is incomplete or invalid.');
      return;
    }
    if (jamClock !== null) stopJam();
    changeCat(beat.country);
    sequencer.restore(beat);
    updateAddress();
    return;
  }
  const name = Object.keys(worlds).find(key=>worlds[key].name===hash) || hash;
  changeCat(Object.hasOwn(worlds,name) ? name : 'india');
}
window.addEventListener('hashchange',() => fromHash());

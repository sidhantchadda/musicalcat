// A round is just a number. The UTC date gives a class the same round across
// devices, and a short round link works on another day without saving answers.
function roundNumber(hash,now = Date.now()) {
  return /^#r[0-9a-z]{1,6}$/.test(hash) ? parseInt(hash.slice(2),36) : Math.floor(now/86400000);
}

function roundLink(page,round) {
  const base = page.protocol==='file:' ? 'https://musicalcat.com/guess-the-instrument/' : page.href;
  const url = new URL('.',base);
  url.hash = 'r'+round.toString(36);
  return url.href;
}

function questions(kits,round) {
  // Spread consecutive days out before shuffling. Otherwise the last
  // question gets the same answer position for weeks at a time.
  let state = Math.imul(round+1,round+31);
  function shuffle(items) {
    const result = items.slice();
    for (let i=result.length-1;i>0;i--) {
      state = (Math.imul(1664525,state)+1013904223) >>> 0;
      const j = Math.floor((state/4294967296)*(i+1));
      [result[i],result[j]] = [result[j],result[i]];
    }
    return result;
  }
  const positions = shuffle([0,1,2,0,1,2]);
  return shuffle(kits).map((kit,i)=>{
    // Every instrument is the mystery sound once every four rounds.
    const answer = kit.sounds[(round + kits.indexOf(kit)) % kit.sounds.length];
    const choices = shuffle(kit.sounds.filter(sound=>sound!==answer)).slice(0,2);
    choices.splice(positions[i],0,answer);
    return {kit,answer,choices};
  });
}

function mountListening() {
  const find = id=>document.getElementById(id);
  const hear = find('hear'), next = find('next'), response = find('response');
  const collection = find('collection');
  const instruction = find('how').textContent;
  const kits = [...document.querySelectorAll('.library [data-kit]')].map(section=>({
    key:section.dataset.kit, name:section.querySelector('a').textContent,
    link:section.querySelector('a').href, place:section.getAttribute('aria-label'),
    landscape:section.dataset.landscape, preview:section.querySelector('.preview'),
    face:document.querySelector('[data-face="'+section.dataset.kit+'"]'),
    sounds:[...section.querySelectorAll('button')].map(button=>({
      button, pad:Number(button.dataset.pad), name:button.querySelector('span').textContent, tip:button.dataset.tip
    }))
  }));
  let round, list, index, heard, picked, marks;
  let current, soundTimer;

  function stop() {
    clearTimeout(soundTimer);
    if (current) {
      current.button.removeAttribute('aria-busy');
      current.button.classList.remove('sounding');
    }
    current = undefined;
    music.cancel('solo',true);
    find('view').classList.remove('sing');
  }

  async function play(kit,sound,button,onStart) {
    stop();
    const action = current = {button};
    button.setAttribute('aria-busy','true');
    try {
      music.unlock();
      if (!kitSounds.ready(kit.key)) await kitSounds.load(kit.key);
      if (action!==current || document.hidden) return;
      const sample = kitSounds.kits[kit.key].samples[sound.pad];
      music.play({id:sound.pad,sample,at:music.now,speed:1,gain:.8},'solo');
      button.removeAttribute('aria-busy');
      button.classList.add('sounding');
      if (!collection.contains(button)) find('view').classList.add('sing');
      soundTimer = setTimeout(stop,kitSounds.pcm[sample].length/32+40);
      onStart();
    } catch {
      if (action!==current) return;
      stop();
      const status = collection.contains(button) ? kit.preview : response;
      status.textContent = 'Couldn’t play that sound. Tap to try again.';
    }
  }

  for (const event of ['pointerup','touchend','click']) {
    document.addEventListener(event,music.resume,{capture:true,passive:true});
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      stop();
      music.releaseSession();
    }
  });
  for (const kit of kits) {
    for (const sound of kit.sounds) {
      sound.button.onclick = ()=>play(kit,sound,sound.button,()=>{
        kit.preview.textContent = sound.name+' · '+sound.tip;
      });
    }
  }
  collection.addEventListener('toggle',()=>{
    if (!collection.open && current && collection.contains(current.button)) stop();
  });

  function message(title,detail) {
    const strong = document.createElement('strong');
    strong.textContent = title;
    response.replaceChildren(strong,document.createTextNode(' '+detail));
  }

  function progress() {
    const row = find('progress');
    row.setAttribute('aria-label','Sound '+(index+1)+' of '+list.length);
    row.replaceChildren(...list.map((_,i)=>{
      const dot = document.createElement('i');
      dot.className = marks[i]===true ? 'right' : marks[i]===false ? 'miss' : i===index ? 'now' : '';
      return dot;
    }));
  }

  function listen() {
    const {kit,answer} = list[index];
    play(kit,answer,hear,()=>{
      heard = true;
      hear.querySelector('span').textContent = 'Play again';
      if (picked) reveal();
      else response.textContent = 'Which instrument did '+kit.name+' play?';
    });
  }
  hear.onclick = listen;

  function reveal() {
    const {answer} = list[index];
    const voice = answer.name==='Cat vocals';
    let title = voice ? 'That’s K-Pop Cat singing.' : 'It’s the '+answer.name.toLowerCase()+'.';
    if (picked===answer) title = voice ? 'Yes, that’s K-Pop Cat singing!' : 'Yes, the '+answer.name.toLowerCase()+'!';
    message(title,answer.tip);
  }

  function choose(sound,button) {
    const {kit,answer,choices} = list[index];
    if (!heard) return listen();
    if (picked) {
      play(kit,sound,button,()=>message(sound.name+'.',sound.tip));
      return;
    }
    stop();
    picked = sound;
    marks.push(answer===sound);
    progress();
    [...find('choices').children].forEach((choice,i)=>{
      const option = choices[i];
      const state = option===answer ? 'right' : option===sound ? 'miss' : '';
      if (state) choice.classList.add(state);
      const label = state==='right' ? 'Correct answer. ' : state==='miss' ? 'Your guess. ' : '';
      choice.setAttribute('aria-label',label+'Hear '+option.name);
    });
    reveal();
    find('how').textContent = 'Now tap any picture to compare the sounds.';
    next.textContent = index===list.length-1 ? 'See results' : 'Next sound';
    next.hidden = false;
    find('challenge').scrollIntoView({block:'nearest'});
  }

  function showQuestion() {
    heard = false;
    picked = undefined;
    find('how').textContent = instruction;
    const {kit,choices} = list[index];
    progress();
    for (const item of kits) item.face.hidden = item!==kit;
    find('landscape').src = kit.landscape;
    find('place').textContent = kit.place;
    hear.querySelector('span').textContent = 'Play sound';
    find('choices').replaceChildren(...choices.map((sound,i)=>{
      const button = document.createElement('button');
      const key = document.createElement('kbd');
      button.setAttribute('aria-keyshortcuts',String(i+1));
      key.setAttribute('aria-hidden','true');
      key.textContent = i+1;
      button.append(key,...[...sound.button.children].map(node=>node.cloneNode(true)));
      button.onclick = ()=>choose(sound,button);
      return button;
    }));
    next.hidden = true;
    response.textContent = 'Sound '+(index+1)+' of '+list.length+' · '+kit.name;
    kitSounds.load(kit.key).catch(()=>{}); // A tap retries if preloading failed.
  }

  function finish() {
    find('challenge').hidden = true;
    find('complete').hidden = false;
    find('how').textContent = 'You’ve heard all six cats. Which was your favorite?';
    const correct = marks.filter(Boolean).length;
    find('score').textContent = correct+' out of '+list.length+(correct===list.length?'!':'');
    find('results').replaceChildren(...list.map(({kit,answer},i)=>{
      const link = document.createElement('a');
      link.href = kit.link;
      link.className = marks[i] ? 'right' : 'miss';
      link.setAttribute('aria-label',(marks[i]?'Correct. ':'Missed. ')+answer.name+'. Play '+kit.name);
      // Move the portrait instead of duplicating its SVG gradient IDs.
      kit.face.hidden = false;
      link.append(kit.face,document.createTextNode(answer.name));
      return link;
    }));
    find('manual-copy').hidden = true;
    find('invite').textContent = 'Share these six sounds or come back tomorrow for a new set.';
    find('score').focus();
  }

  function start(number) {
    stop();
    round = number;
    list = questions(kits,round);
    index = 0;
    marks = [];
    for (const kit of kits) document.querySelector('.listener').append(kit.face);
    find('complete').hidden = true;
    find('challenge').hidden = false;
    showQuestion();
  }
  next.onclick = ()=>{
    stop();
    if (++index===list.length) return finish();
    showQuestion();
    hear.focus({preventScroll:true});
    find('challenge').scrollIntoView({block:'nearest'});
    listen();
  };
  find('another').onclick = ()=>{
    // Bonus rounds use a separate range from calendar days.
    start(1000000+Math.floor(Math.random()*1000000000));
    hear.focus();
  };
  find('copy').onclick = async ()=>{
    const address = roundLink(location,round);
    try {
      await navigator.clipboard.writeText(address);
      find('invite').textContent = 'Round link copied. Your answers stay here.';
    } catch {
      const field = find('manual-copy');
      field.hidden = false;
      field.value = address;
      field.select();
      find('invite').textContent = 'Copy this link to share the round.';
    }
  };
  document.addEventListener('keydown',e=>{
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey || find('challenge').hidden ||
        e.target.closest('details,input,textarea,a')) return;
    const digit = ['1','2','3'].indexOf(e.key);
    if (digit!==-1) {
      e.preventDefault();
      if (!e.repeat) find('choices').children[digit].click();
    } else if (e.key===' ' && !e.target.closest('button')) {
      e.preventDefault();
      if (!e.repeat) listen();
    }
  });
  window.addEventListener('hashchange',()=>start(roundNumber(location.hash)));
  start(roundNumber(location.hash));
}

document.addEventListener('DOMContentLoaded',mountListening);

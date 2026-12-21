// Keep the instrument deck live while the pedal is playing or overdubbing.
const transport = byId('looper');
const loopButton = byId('loop');
const undoButton = byId('undo');
const clearButton = byId('clear');
const wave = byId('wave');
const bars = Array.from({length:56},()=>byId('bars').appendChild(document.createElement('i')));
let pedalClock, clearTimer, lastSecond = -1, lastBar = -1;

function drawRhythm() {
  // Bin onsets instead of re-rendering all the PCM on every pass.
  const peaks = new Float32Array(bars.length);
  for (const hit of pedal.events()) {
    const bin = Math.floor(hit.at/pedal.duration * bars.length);
    for (let i=0;i<4;i++) {
      const index = (bin+i)%bars.length;
      peaks[index] += hit.gain * (.46**i);
    }
  }
  bars.forEach((bar,i)=>bar.style.height = Math.min(100,peaks[i]*110)+'%');
}

function tickPedal() {
  if (pedal.playing) {
    pedal.schedule();
    const progress = pedal.position;
    wave.style.setProperty('--progress',progress*100+'%');
    const index = Math.floor(progress*bars.length);
    if (index !== lastBar) {
      bars.forEach((bar,i)=>bar.classList.toggle('played',i<=index));
      if (pedal.recording) drawRhythm();
      lastBar = index;
    }
  } else if (pedal.recording) {
    const elapsed = pedal.elapsed;
    if (elapsed >= pedal.limit) return finishTake();
    const sec = Math.floor(elapsed);
    if (elapsed > 0 && sec !== lastSecond) {
      lastSecond = sec;
      setRecordButton('Loop','Loop recording');
      hint.textContent = 'Recording 0:'+String(sec).padStart(2,'0')+' · Tap Loop to repeat';
    }
  }
}

function setRecordButton(text, action = text) {
  record.querySelector('span').textContent = text;
  record.setAttribute('aria-label',action);
  record.title = action+' (L or K)';
}

function renderPedal() {
  clearTimeout(noticeTimer);
  byId('notice').textContent = '';
  resetClear();
  const ready = !!pedal.duration;
  const recording = pedal.recording;
  transport.hidden = !ready;
  hint.parentElement.hidden = ready;
  byId('stage').classList.toggle('has-loop',ready);
  record.classList.toggle('layer',ready);
  record.setAttribute('aria-pressed',String(recording));
  transport.classList.toggle('dubbing',recording);
  if (ready) {
    setRecordButton(recording ? 'Done' : 'Add layer', recording ? 'Done recording layer' : 'Add layer');
    const action = pedal.playing ? 'Stop' : 'Play';
    loopButton.querySelector('span').textContent = action;
    loopButton.setAttribute('aria-label',action+' loop');
    loopButton.title = action+' loop (X)';
    loopButton.classList.toggle('playing',pedal.playing);
    undoButton.disabled = !recording && pedal.count === 1;
    const undoLabel = recording ? 'Discard current layer' : 'Undo last layer';
    undoButton.title = undoLabel+' (Z)';
    undoButton.setAttribute('aria-label',undoLabel);
    byId('duration').textContent = pedal.duration.toFixed(1)+' s';
    byId('layers').textContent = recording ? 'Rec '+(pedal.count+1) :
      pedal.count+(pedal.count===1 ? ' layer' : ' layers');
    drawRhythm();
    if (!pedal.playing) {
      wave.style.setProperty('--progress','0%');
      bars.forEach(bar=>bar.classList.remove('played'));
      lastBar = -1;
    }
  } else {
    lastSecond = -1;
    setRecordButton(recording ? 'Cancel' : 'Record',recording ? 'Cancel recording' : 'Record a beat');
    hint.textContent = recording ? 'Play a sound to start recording' : 'Press a key or tap to play';
  }
  clearInterval(pedalClock);
  if (recording || pedal.playing) {
    pedalClock = setInterval(tickPedal,25);
    tickPedal();
  }
}

function finishTake() {
  const wasFirst = !pedal.duration;
  if (jamClock !== null) stopJam();
  pedal.finish();
  renderPedal();
  if (wasFirst && pedal.duration) notice('Looping · Play along or add a layer');
}

record.onclick = () => {
  music.unlock();
  if (pedal.recording) return finishTake();
  pedal.begin();
  renderPedal();
  if (pedal.duration) notice('Tap Done to keep this layer');
};

loopButton.onclick = () => {
  if (pedal.playing) {
    if (pedal.recording && jamClock !== null) stopJam();
    pedal.stop();
  } else {
    music.unlock();
    pedal.play();
  }
  renderPedal();
};

undoButton.onclick = () => {
  const discard = pedal.recording;
  pedal.undo();
  renderPedal();
  notice(discard ? 'Layer discarded' : 'Last layer removed');
};

function resetClear() {
  clearTimeout(clearTimer);
  clearButton.classList.remove('confirm');
  clearButton.querySelector('span').textContent = 'Clear';
  clearButton.setAttribute('aria-label','Clear loop');
}

clearButton.onclick = () => {
  if (!clearButton.classList.contains('confirm')) {
    clearButton.classList.add('confirm');
    clearButton.querySelector('span').textContent = 'Sure?';
    clearButton.setAttribute('aria-label','Confirm clear loop');
    notice('Tap again to clear the loop');
    clearTimer = setTimeout(resetClear,2200);
    return;
  }
  resetClear();
  pedal.clear();
  renderPedal();
  notice('Loop cleared');
};

byId('save').onclick = () => {
  const clip = music.mix(pedal.events(), pedal.duration);
  const link = document.createElement('a');
  link.download = worlds[country].name+'-cat.wav';
  link.href = URL.createObjectURL(music.wav(clip));
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
};

document.addEventListener('visibilitychange',() => {
  if (!document.hidden) return;
  if (jamClock !== null) stopJam();
  if (pedal.recording || pedal.playing) {
    pedal.stop();
    renderPedal();
  }
  music.releaseSession();
});

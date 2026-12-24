// The sequencer shares Auto Jam's transport and the existing instrument pads.
sequencer = (() => {
  const pattern = createPattern(music);
  const grid = byId('steps');
  const toggle = byId('sequencer');
  const controls = byId('sequence-controls');
  const play = byId('beat-play');
  const clear = byId('beat-clear');
  const share = byId('share');
  const status = byId('share-status');
  const makeBeat = byId('make-beat');
  let original, suggestionTimer, freeHits = 0, discovered = false;
  let statusTimer;
  const slower = byId('slower'), faster = byId('faster');
  let playing = false, previous;
  const cells = pattern.rows.map((row,i) => {
    const line = document.createElement('div');
    line.className = 'step-row';
    line.style.setProperty('--color',pads[i][2]);
    grid.append(line);
    return row.map((_,col) => {
      const cell = document.createElement('button');
      cell.className = 'step';
      cell.tabIndex = i || col ? -1 : 0;
      line.append(cell);
      cell.onclick = e => {
        if (e.detail) cell.blur();
        waitingForSound = undefined;
        const degree = pattern.toggle(i,col);
        refresh();
        if (pattern.empty && playing) stopJam();
        if (degree === null || jamClock !== null) return;
        withSound(()=>{
          music.play(music.stepNote(i,degree,music.now),'live');
          perform(i, pads[i][0].length === 10 ? degree : undefined);
          dance(i,true);
        });
      };
      cell.onkeydown = e => {
        if (e.key === ' ') e.stopPropagation();
        const next = {
          ArrowLeft:[i,(col+7)%8], ArrowRight:[i,(col+1)%8],
          ArrowUp:[(i+6)%7,col], ArrowDown:[(i+1)%7,col], Home:[i,0], End:[i,7]
        }[e.key];
        if (!next) return;
        e.preventDefault();
        cells[next[0]][next[1]].focus();
      };
      cell.onfocus = () => {
        grid.querySelector('[tabindex="0"]').tabIndex = -1;
        cell.tabIndex = 0;
      };
      return cell;
    });
  });

  function refresh(onlyRow) {
    cells.forEach((row,i) => {
      if (onlyRow !== undefined && i !== onlyRow) return;
      const label = worlds[country].labels[i];
      const keys = pads[i][0];
      const melodic = keys.length === 10;
      if (melodic) buttons[i].querySelector('kbd').dataset.note = keys[pattern.pitches[i]];
      row.forEach((cell,col) => {
        const value = pattern.rows[i][col];
        const key = melodic && value !== null ? keys[value] : '';
        cell.textContent = key;
        cell.setAttribute('aria-pressed',String(value !== null));
        cell.setAttribute('aria-label',label+', step '+(col+1)+(key ? ', key '+key : ''));
        cell.title = label+' · Step '+(col+1)+(melodic ? ' · Key '+(key || keys[pattern.pitches[i]]) : '');
      });
    });
    const empty = pattern.empty;
    play.disabled = empty;
    clear.disabled = share.disabled = empty;
  }

  function setOpen(open) {
    waitingForSound = undefined;
    if (!open && playing) stopJam();
    if (open) {
      discovered = true;
      clearTimeout(suggestionTimer);
      makeBeat.hidden = true;
      hint.hidden = false;
    }
    deck.classList.toggle('sequencing',open);
    toggle.setAttribute('aria-expanded',String(open));
    grid.hidden = controls.hidden = !open;
    buttons.forEach((button,row) => {
      const hint = pads[row][0].length === 10 ? 'Tap to cycle notes or play a key to record' : 'Tap or play a key to record';
      button.title = open ? hint : '';
    });
  }
  toggle.onclick = () => setOpen(grid.hidden);
  makeBeat.onclick = () => {
    setOpen(true);
    (play.disabled ? cells[0][0] : play).focus({preventScroll:true});
  };

  function highlight(col) {
    if (col === previous) return;
    for (const row of cells) {
      if (previous !== undefined) row[previous].classList.remove('now');
      if (col !== undefined) row[col].classList.add('now');
    }
    previous = col;
  }

  function setPlaying(value) {
    playing = value;
    play.setAttribute('aria-pressed',String(value));
    play.querySelector('span').textContent = value ? 'Stop' : 'Play';
    play.setAttribute('aria-label',value ? 'Stop pattern' : 'Play pattern');
  }
  function start(at) {
    if (jamClock !== null) stopJam();
    pattern.start(at);
    setPlaying(true);
    jamClock = setInterval(schedule,25);
  }
  play.onclick = () => {
    if (playing) return stopJam();
    withSound(()=>{
      switchTo(0);
      start();
      schedule();
    });
  };

  function showTempo() {
    byId('bpm').textContent = pattern.bpm+' BPM';
    slower.disabled = pattern.bpm === 60;
    faster.disabled = pattern.bpm === 180;
  }
  for (const [button,delta] of [[slower,-5],[faster,5]]) {
    button.onclick = () => {
      pattern.bpm += delta;
      showTempo();
    };
  }
  clear.onclick = () => {
    waitingForSound = undefined;
    if (playing) stopJam();
    pattern.clear();
    refresh();
  };

  function notify(message) {
    clearTimeout(statusTimer);
    status.textContent = message;
    statusTimer = setTimeout(() => status.textContent = '',2400);
  }
  share.onclick = () => showShareSheet(country,pattern,original);

  // Keep Space available for Meow after clicking a transport control.
  for (const button of [toggle,makeBeat,play,slower,faster,share,clear]) {
    button.addEventListener('click',e => { if (e.detail) button.blur(); });
    button.addEventListener('keydown',e => { if (e.key === ' ') e.stopPropagation(); });
  }
  const initialGrid = new URLSearchParams(location.search).get('sequencer');
  if (initialGrid === 'blank') pattern.clear();
  refresh();
  setOpen(initialGrid !== null);

  return {
    refresh, notify,
    // Reuse the existing hint after a pause in free play. No overlay or auto-open.
    suggest() {
      if (discovered) return;
      freeHits++;
      if (freeHits < 4) return;
      clearTimeout(suggestionTimer);
      const melodic = scene.classList.contains('playable');
      if (melodic) {
        hint.hidden = false;
        makeBeat.hidden = true;
      }
      suggestionTimer = setTimeout(() => {
        hint.hidden = true;
        makeBeat.hidden = false;
      },melodic ? 4000 : 1400);
    },
    restore(beat) {
      original = beat;
      pattern.restore(beat);
      showTempo();
      refresh();
      setOpen(true);
    },
    get open() { return !grid.hidden; },
    get playing() { return playing; },
    record(row,degree) {
      // The player's first hit is the downbeat, with no count-in.
      if (!playing) start(music.now);
      // A tap cycles notes. A keyboard key or slide picks a specific one.
      if (pads[row][0].length === 10) degree ??= (pattern.pitches[row]+1) % 10;
      const col = pattern.record(row,degree);
      schedule();
      refresh(row);
      if (!reduced.matches) {
        cells[row][col].animate([
          {outline:'3px solid var(--color)',outlineOffset:'0px'},
          {outline:'0px solid transparent',outlineOffset:'5px'}
        ],220);
      }
      return degree;
    },
    schedule() {
      pattern.schedule((col,at,events) => {
        events.forEach(event => trigger(event,true));
        const timer = setTimeout(() => {
          visuals.delete(timer);
          highlight(col);
        }, Math.max(0,(at - music.now)*1000));
        visuals.add(timer);
      });
    },
    stop() {
      if (!playing) return;
      highlight();
      setPlaying(false);
    }
  };
})();
// The initial URL may contain a complete grid as well as the cat.
fromHash(incomingBeatHash(location));

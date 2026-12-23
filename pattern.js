// One four-beat bar. Each cell stores a key index, so the same pattern
// can play with any of the six kits. A rest is distinct from the first key.
function createPattern(audio) {
  const rows = Array.from({length:7}, () => Array(8).fill(null));
  const pitches = [0,0,4,0,7,0,0];
  const starter = [[0,0],[0,4],[0,7],[1,2],[1,6],[2,1,4],[2,3,7],[2,5,4],[3,1],[3,5],[5,6]];
  for (const [row,col,pitch=0] of starter) rows[row][col] = pitch;

  let bpm = 110;
  let lastAt, nextAt, nextStep;
  const liveSteps = [];
  const interval = () => 30 / bpm;

  function notes(col, at) {
    const hits = [];
    rows.forEach((row,i) => {
      if (row[col] !== null) hits.push(audio.stepNote(i,row[col],at));
    });
    return hits;
  }

  function schedule(enqueue) {
    const now = audio.now;
    const dt = interval();
    // Advance from the audio clock, even if a backgrounded tab skipped a tick.
    const skipped = Math.max(0, Math.ceil((now - .03 - nextAt) / dt));
    nextAt += skipped * dt;
    nextStep += skipped;
    if (skipped) lastAt = nextAt - dt;
    // Queue at most half a step ahead so the last queued step and the next
    // one bracket the nearest note, even at the fastest tempo.
    while (nextAt < now + Math.min(.085,dt/2)) {
      const col = nextStep % 8;
      const hits = notes(col,nextAt).filter(hit => liveSteps[hit.id] !== nextStep);
      enqueue(col, nextAt, hits);
      lastAt = nextAt;
      nextAt += dt;
      nextStep++;
    }
  }

  return {
    rows, pitches, schedule,
    start(at=audio.now + .022) {
      lastAt = -Infinity;
      nextAt = at;
      nextStep = 0;
      liveSteps.length = 0;
    },
    record(row,degree=0) {
      const now = audio.now;
      // Use the actual gap across a tempo change. A late timer may leave
      // the audio clock several steps ahead of the scheduler.
      const offset = now < (lastAt + nextAt)/2 ? -1 :
        Math.max(0,Math.round((now - nextAt)/interval()));
      const step = nextStep + offset;
      const col = step % 8;
      // The player hears this hit live. Skip only this pass, including
      // any old note on the same instrument already queued for that step.
      if (offset === -1 && lastAt > now) audio.cancelStep(row,lastAt);
      liveSteps[row] = step;
      rows[row][col] = pitches[row] = degree;
      return col;
    },
    toggle(row,col) {
      const value = rows[row][col] === null ? pitches[row] : null;
      rows[row][col] = value;
      return value;
    },
    clear() { rows.forEach(row=>row.fill(null)); },
    restore(beat) {
      this.bpm = beat.bpm;
      [pitches[2],pitches[4]] = beat.selected;
      beat.rows.forEach((row,i) => rows[i] = row.slice());
    },
    get empty() { return rows.every(row=>row.every(cell=>cell === null)); },
    get bpm() { return bpm; },
    set bpm(value) { bpm = Math.max(60,Math.min(180,value)); },
    get duration() { return 8 * interval(); },
    bar() { return Array.from({length:8},(_,col)=>notes(col,col * interval())).flat(); }
  };
}

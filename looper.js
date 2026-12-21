// Keep played notes and their original samples. The audio clock sets the length
// of one pass. The timer only queues notes ahead of their actual start times.
function createLoopPedal(audio) {
  const layers = [];
  const limit = 30;
  let take = null, origin = 0, length = 0, playing = false;

  function capture(event) {
    if (!take) return;
    // A new hit is already audible live. Its first repeat is one full lap later.
    const offset = length ? (event.at - origin) % length : 0;
    take.push({event, offset:offset < 0 ? offset+length : offset, next:event.at + length});
  }

  function begin() {
    if (take) return;
    if (length && !playing) play();
    take = [];
    audio.pending().forEach(capture);
  }

  function firstHit(now) {
    let first = Infinity;
    for (const {event} of take) {
      if (!event.cancelled && event.at <= now) first = Math.min(first,event.at);
    }
    return first;
  }

  function finish() {
    if (!take) return;
    const now = audio.now;
    const first = firstHit(now);
    const layer = take;
    take = null;
    if (!Number.isFinite(first)) return;

    const base = !length;
    if (base) {
      origin = first;
      length = Math.min(limit,Math.max(.4,now-first));
      playing = true;
    }
    // Retain the layer's identity for undo, including any repeats already queued.
    let count = 0;
    for (const hit of layer) {
      const event = hit.event;
      if (event.cancelled || event.at > now) continue;
      if (base) {
        hit.offset = event.at - first;
        if (hit.offset >= length) continue;
        hit.next = event.at + length;
      }
      // Later live retriggers must not change a completed take's release.
      hit.event = {...event};
      layer[count++] = hit;
    }
    layer.length = count;
    if (count) layers.push(layer);
    schedule();
  }

  function schedule() {
    if (!playing) return;
    const now = audio.now;
    const queue = layer => {
      for (const hit of layer) {
        if (hit.event.cancelled) continue;
        // Skip missed laps after a stall without moving the downbeat.
        if (hit.next < now - .05) hit.next += Math.ceil((now-.05-hit.next)/length)*length;
        if (hit.next <= now + .12) {
          audio.play({...hit.event, at:hit.next},layer);
          hit.next += length;
        }
      }
    };
    layers.forEach(queue);
    if (take) queue(take);
  }

  function play() {
    if (!length || playing) return;
    origin = audio.now;
    for (const layer of layers) {
      for (const hit of layer) hit.next = origin + hit.offset;
    }
    playing = true;
    schedule();
  }

  function stop() {
    if (take) finish();
    playing = false;
    for (const layer of layers) audio.cancel(layer);
  }

  function undo() {
    if (take) {
      audio.cancel(take);
      take = null;
    } else if (layers.length > 1) {
      audio.cancel(layers.pop());
    }
  }

  function clear() {
    if (take) undo();
    stop();
    layers.length = 0;
    length = 0;
  }

  function events() {
    const now = audio.now;
    const notes = [];
    for (const layer of take ? [...layers,take] : layers) {
      for (const {event,offset} of layer) {
        if (!event.cancelled && event.at <= now) notes.push({...event, at:offset});
      }
    }
    return notes;
  }

  return {
    begin, capture, finish, schedule, play, stop, undo, clear, events, limit,
    get recording() { return take !== null; },
    get playing() { return playing; },
    get duration() { return length; },
    get elapsed() {
      const now = audio.now;
      return take && !length ? Math.max(0,now-firstHit(now)) : 0;
    },
    get position() { return playing ? ((audio.now-origin) % length) / length : 0; },
    get count() { return layers.length; }
  };
}

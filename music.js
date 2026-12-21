// Audio is bundled so that a first tap works offline with no fetch or decode delay.
const music = (() => {
  const rate = 32000;
  const samples = bank.map(data => {
    const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
    const pcm = new DataView(bytes.buffer);
    return Float32Array.from({length: bytes.length / 2}, (_, i) => pcm.getInt16(i * 2, true) / 32768);
  });
  // Pad numbers stay fixed. Each event retains its sound so a recording can span themes.
  const major = [0,2,4,5,7,9,11,12,14,16];
  const kits = {
    nigeria: {samples:[23,24,25,26,27,28,6,29,37], scale:[0,2,3,5,7,9,10,12,14,15], tuning:[7,7], step:60/104/4, groove:lagos,
      melody:[[7,12,10,7,10,12,10,7,3,5,3,0,7,10,7,5],[7,10,9,7,5,3,0,7,10,12,10,9,7,5,3,0]]},
    ireland: {samples:[30,31,32,33,34,35,6,36], scale:major, tuning:[7,7], step:60/111/3, groove:jig,
      melody:[[0,4,7,9,7,4,2,5,9,12,11,9,7,4,2,0],[7,9,11,12,11,9,7,4,2,0,2,4,5,4,2,0]]},
    korea: {samples:[37,38,39,40,41,42,6], scale:major, tuning:[7,7], step:60/124/4, groove:seoul,
      melody:[[4,7,9,9,7,4,2,4,7,9,7,4,2,4,2,0],[7,9,9,12,9,7,4,2,4,7,4,7,9,12,11,9]]},
    india: {samples:[0,1,2,3,4,5,6,7], scale:major, tuning:[7,12], step:60/111/3},
    china: {groove:festival, samples:[8,9,10,11,12,13,6,14], scale:[0,2,4,7,9,12,14,16,19,21], tuning:[7,12], step:60/112/4,
      melody:[[0,4,7,9,7,4,2,4,7,12,14,12,9,7,4,2],[12,14,16,19,16,14,12,9,7,9,12,9,7,4,2,0]]},
    mexico: {groove:plaza, shakes:[21,22], samples:[15,16,17,18,19,20,6,20], scale:major, tuning:[7,7], step:60/126/3,
      melody:[[7,7,9,11,12,7,4,0,5,5,4,2,4,0,2,0],[4,7,12,14,16,14,12,11,9,7,5,4,2,4,2,0]]}
  };
  let kit = kits.india;
  const levels = [.86, .82, .78, .76, .79, .78, .94, .72, .78];
  const calls = [7, 7, 12, 11, 7, 5, 4, 2, 0, 4, 7, 5, 4, 2, 0, 0];
  const answers = [12, 11, 9, 7, 9, 11, 12, 14, 12, 7, 5, 4, 2, 4, 2, 0];
  const positions = new Map();
  const pitch = semitones => 2 ** (semitones / 12);
  let context, master, buffers, loopBus;
  let playbackSession;
  const active = new Set();
  // Fade the previous performance of the same sustained sound on another tap.
  const retriggerFade = new Map([
    [kits.india.samples[6], .035], [kits.china.samples[3], .115], [kits.korea.samples[4], .045]
  ]);

  function buffer(data) {
    const b = context.createBuffer(1, data.length, rate);
    b.copyToChannel(data, 0);
    return b;
  }

  function releaseSession() {
    if (!playbackSession) return;
    try {
      playbackSession.type = 'auto';
    } catch {
      // Embedded browsers can revoke access as the page goes into the background.
    }
    playbackSession = undefined;
  }

  function resume() {
    if (!context || context.state === 'running' || context.state === 'closed') return;
    // A touch may still be awaiting user activation. Retry on release using
    // the same context, which already has the first note queued.
    context.resume().catch(() => {});
  }

  function unlock() {
    // iOS can mute ambient Web Audio with the ringer switch. Request the
    // music playback category only when the player starts using sound.
    if (!playbackSession && window.navigator?.maxTouchPoints) {
      try {
        const session = window.navigator.audioSession;
        if (session) {
          session.type = 'playback';
          playbackSession = session;
        }
      } catch {
        // Audio Session is optional. Keep the normal Web Audio path available.
      }
    }
    if (!context || context.state === 'closed') {
      context = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'});
      active.clear();
      loopBus = undefined;
      buffers = samples.map(buffer);
      master = context.createGain();
      master.gain.value = .76;
      master.connect(context.destination);
    }
    resume();
  }

  // Apply the WAV mixer's soft clipping once to all the layers together.
  function loopOutput() {
    if (!loopBus) {
      loopBus = context.createGain();
      loopBus.gain.value = 1/8;
      const limiter = context.createWaveShaper();
      limiter.curve = Float32Array.from({length:4097},(_,i)=>Math.tanh(i/256-8));
      loopBus.connect(limiter).connect(master);
    }
    return loopBus;
  }

  function fadeVoice(voice, at, fade) {
    voice.gain.gain.setValueAtTime(voice.event.gain, at);
    voice.gain.gain.linearRampToValueAtTime(0, at + fade);
    voice.src.stop(at + fade);
  }

  function play(event, group) {
    const src = context.createBufferSource();
    const gain = context.createGain();
    src.buffer = buffers[event.sample];
    src.playbackRate.value = event.speed;
    gain.gain.value = event.gain;
    const isLayer = group !== 'live' && group !== 'jam';
    src.connect(gain).connect(isLayer ? loopOutput() : master);
    const fade = retriggerFade.get(event.sample);
    if (fade && group === 'live') {
      for (const prior of active) {
        if (prior.group !== 'live' && prior.group !== 'jam') continue;
        if (prior.event.sample !== event.sample || prior.event.at > event.at || prior.event.release !== undefined) continue;
        prior.event.release = event.at - prior.event.at;
        fadeVoice(prior,event.at,fade);
      }
    }
    const voice = {src, event, group, gain};
    active.add(voice);
    src.onended = () => active.delete(voice);
    src.start(event.at);
    if (fade && event.release !== undefined) fadeVoice(voice,event.at+event.release,fade);
  }

  function cancel(group) {
    for (const voice of active) {
      if (voice.group !== group) continue;
      const now = context.currentTime;
      if (voice.event.at > now) {
        voice.src.stop();
        voice.event.cancelled = true;
      } else if (group !== 'jam') {
        // Stop or undo a ringing layer without a pop.
        voice.gain.gain.cancelScheduledValues(now);
        voice.gain.gain.setTargetAtTime(0,now,.004);
        voice.src.stop(now+.025);
      } else continue;
      active.delete(voice);
    }
  }

  function note(id, at, power = 1, offset = 0) {
    return {id, sample:kit.samples[id], at, speed:pitch(offset), gain:power * levels[id]};
  }

  function live(id, degree) {
    const now = context.currentTime;
    if (degree !== undefined) {
      return note(id, now, 1, kit.scale[degree] - kit.tuning[id === 2 ? 0 : 1]);
    }
    let offset = (Math.random() - .5) * (id === 6 ? .85 : .55);
    if (id === 2 || id === 4) {
      const last = positions.get(id);
      const step = last && now - last.time < 1.6 ? (last.step + 1) % 16 : 0;
      positions.set(id, {step, time: now});
      const line = id === 2 ? 0 : 1;
      const phrase = kit.melody ? kit.melody[line] : (line === 0 ? calls : answers);
      offset = phrase[step] - kit.tuning[line];
    }
    return note(id, now, 1, offset);
  }

  // One triplet grid per bar. The second stroke of each beat falls late.
  const beat = 60 / 111;

  const plucks = [
    [7,,7,,12,11,7,,5,4,,2], [0,,,4,,7,5,,4,2,,0],
    [7,,7,12,,14,16,,14,12,,11], [7,,,9,,7,5,,4,2,,0]
  ];
  const pipes = [[12,,,11,,9,7,,,9,,11],[12,,14,12,,,7,,5,4,,2],
    [4,,,7,,9,12,,,11,,9],[7,,5,4,,2,0]];
  const festivalPhrases = [
    [0,,4,,7,,9,7,4,,,2,0], [4,,7,9,12,,,9,7,,4,,2,,4,2],
    [7,,,9,,12,14,,16,,,14,12,,9], [7,,4,2,4,,7,,2,,4,2,0],
    [12,,,14,16,,,19,16,,,14,12,,9], [7,,,9,12,,,14,12,,,9,7],
    [9,,,12,14,,16,,19,,,16,14,,12], [9,,7,,4,,,7,2,,4,,0]
  ];
  function festival(step,at) {
    const tick = step % 16, bar = Math.floor(step / 16) % 8;
    const out = [];
    const add = (id,level,tone=0,delay=0) => out.push(note(id,at+delay,level,tone));
    if (tick === 0 || tick === 8 || tick === 11) add(0,tick===0 ? .94 : .63);
    if ([3,4,7,10,12,14].includes(tick)) add(1,tick % 4 ? .52 : .83,tick%2);
    if (tick === 0 && bar%4 === 0) add(3,.76);
    if (tick === 4 || tick === 12) add(5,.42);
    if (tick % 8 === 0) add(7,.6,tick===0 ? 0 : -5);
    const melody = festivalPhrases[bar][tick];
    if (melody !== undefined) {
      if (bar < 4) add(2,.69,melody-7);
      else add(4,.68,melody-12);
    }
    if (bar >= 4 && tick % 4 === 2) add(2,.44,(tick===6 ? 0 : -7));
    if (bar%4===3 && tick>=13) add(0,.39,2);
    return out;
  }

  const plazaPhrases = [
    [7,,7,9,,11],[12,,,7,,4],[5,,5,4,,2],[4,,,2,,0],
    [7,,4,7,,12],[16,,14,12,,9],[11,,9,7,,5],[4,2,4,0]
  ];
  function plaza(step,at) {
    const tick = step % 6, bar = Math.floor(step / 6) % 8;
    const chord = [0,0,-5,0,0,5,-5,0][bar];
    const out = [];
    const add = (id,level,tone=0) => out.push(note(id,at,level,tone));
    if (tick===0 || tick===3) add(5,.83,chord+(tick === 3 ? 7 : 0));
    if (tick===0 || tick===3 || tick===4) add(0,tick===4 ? .32 : .58,chord);
    if (tick===2 || tick===5) add(1,.54,chord);
    const shake = note(3,at,tick % 3 === 0 ? 1.12 : .79,tick % 2 ? .6 : -.6);
    shake.sample = kit.shakes[tick % 2];
    out.push(shake);
    const melody = plazaPhrases[bar][tick];
    if (melody !== undefined) add(bar<4 ? 2 : 4,bar<4 ? .7 : .99,melody-7);
    if (bar===7 && tick===3) add(2,.7,5);
    return out;
  }
  // The new arrangements use independent grids. Keep all scheduled offsets
  // relative to the current step, so changing stages never changes a saved take.
  const lagosLines = [
    [,,,7,,,10,9,,,7], [,,,,,,5,,3,,0], [,,,7,,,10,,12,,,10,,9], [7,,,,,5,,,3],
    [0,,,3,,,,5,,,,,,7], [,,9,,10,,9,,7,,,5], [,,,,,7,9,10,,14,,12], [10,,9,7,,,5,,3,,0]
  ];
  function lagos(step,at) {
    const tick=step%16, bar=Math.floor(step/16)%8, hits=[];
    const add=(id,gain,key=0,delay=0)=>hits.push(note(id,at+delay,gain,key));
    const root=[0,0,-2,-2,0,0,-5,-2][bar];
    if ([0,7,10].includes(tick)) add(8,.57);
    if (tick%2===0) add(3,tick%4===2 ? .62 : .32, tick%4 ? .6 : -1,.008);
    if ([0,3,6,10,12].includes(tick)) add(5,tick%3 ? .36 : .51,tick===6?6:0,.004);
    if (tick===0 || tick===9 || (tick===14 && bar%2)) add(0,.72,tick===0?0:2);
    if (tick===4 || tick===12 || tick===15 && bar%2) add(1,tick===15 ? .41 : .65);
    const bass=[0,,,7,,,12,,10,,,7,,,3][tick];
    if (bass!==undefined) add(7,.98,root+bass);
    const chop=[,7,,,12,,10,,,7,,,10,,12,10][tick];
    if (chop!==undefined) add(2,tick%4===0 ? .73 : .56,root+chop-7,.015);
    const horn=lagosLines[bar][tick];
    if (horn!==undefined) add(4,.61,horn-7,.006);
    return hits;
  }

  const jigLines = [
    [0,4,7,9,7,4], [2,5,9,12,11,9], [7,4,7,14,12,9], [7,,4,2,4,5],
    [7,9,11,12,11,9], [7,4,2,0,2,4], [5,4,2,7,5,2], [0,,7,0]
  ];
  function jig(step,at) {
    const tick=step%6, bar=Math.floor(step/6)%8, hits=[];
    const add=(id,gain,key=0,delay=0)=>hits.push(note(id,at+delay,gain,key));
    const chord=[0,-5,0,-5,5,0,-5,0][bar];
    if (tick%3===0) add(0,tick ? .61 : .86,tick?2:0);
    if (tick%3===2 || tick===4 && bar%2) add(1,tick===4 ? .42 : .8,tick===2?0:3);
    if (tick===1 || tick===4) add(3,tick===1 ? .37 : .57,2,.012);
    if (tick===0 || tick===3) add(7,.72,chord+(tick?7:0)-12);
    if (tick===0 && (bar===0 || bar===7)) add(5,.72);
    const melody=jigLines[bar][tick];
    if (melody!==undefined) {
      const lead=bar<4?2:4;
      add(lead,(tick%3 ? .69 : .94)*(lead===4 ? .73 : 1),melody-7);
      if (tick%3===0) add(lead===4?2:4,lead===4 ? .56 : .21,melody-7,.008);
    }
    return hits;
  }

  const hooks = [
    [4,,,7,,9,,9,,,7,,4], [2,,4,,7,,,,,,9,,7,,4],
    [4,,,7,,9,,12,,,11,,9], [7,,,,2,,,,,,4,,2],
    [,,,7,,9,,9,,,12,,9], [7,,,4,,2,,4,,,7,,4],
    [,,7,,9,,12,,14,,12,,11,,9], [7,,,4,,2,,0]
  ];
  function seoul(step,at) {
    const tick=step%16, bar=Math.floor(step/16)%8, hits=[];
    const add=(id,gain,key=0,delay=0)=>hits.push(note(id,at+delay,gain,key));
    const root=[-3,5,0,-5][bar%4];
    if (tick%4===0 || (bar%2 && tick===11)) add(0,.61);
    if (tick%8===4 || (bar===7 && tick>12)) add(1,tick%8===4 ? .88 : .54,tick%8===4?0:tick-13);
    if (tick%2===0 || (bar%2 && tick>=13)) add(5,tick%4===2 ? .97 : .55,tick%4===2?-3:2);
    if ([0,3,6,10,14].includes(tick)) add(3,.53,root+(tick===6?12:0));
    if (tick===2 || tick===6 || tick===10 || tick===14) {
      for (const interval of [0,bar%4===0?3:4,7]) add(2,.31,root+interval-7,.008);
    }
    const key=hooks[bar][tick];
    if (key!==undefined) {
      add(bar<4?2:4,bar<4?1.02:.94,key-7);
      if (bar>=4) add(2,.4,key-7,.014);
    }
    return hits;
  }

  function groove(step, at) {
    if (kit.groove) return kit.groove(step,at);
    const bar = Math.floor(step / 12) % 8;
    const tick = step % 12;
    const endFill = bar === 7 && tick >= 6;
    if (tick % 3 === 2) at -= .048 * beat;
    const events = [];
    const put = (id, volume, semi = 0, late = 0) => events.push(note(id, at + late, volume, semi));
    const eighth = [0,2,3,5,6,8,9,11].indexOf(tick);
    if (eighth !== -1) {
      const treble = [.83,.58,.77,.55,.73,.59,.86,.54][eighth];
      put(1,treble, [.12,0,-.4,.37,.25,-.26,0,.15][eighth]);
      if ([0,5,6].includes(eighth)) put(0, .97, eighth === 5 ? 1.3 : 0, .004);
      if (eighth % 2 === 1) put(3, .54, -1 + bar % 3, .009);
    }
    if (tick === 3 || tick === 9) put(5, .66, -1, .008);
    if (endFill || (bar % 4 === 3 && tick === 10)) {
      if (tick % 3 === 1) put(1, .66, 1.5);
      if (tick === 6 || tick === 11) put(0, .68, -1.6);
    }
    if (tick === 0 || tick === 6 || tick === 9) {
      put(7, .76, tick === 0 ? 0 : tick === 6 ? -5 : bar % 2 === 1 ? -2 : 0);
    }
    if (bar < 4) {
      const key = plucks[bar][tick];
      if (key !== undefined) put(2, .78, key - 7, .008);
    } else {
      const key = pipes[bar - 4][tick];
      if (key !== undefined) put(4, .72, key - 12, .007);
      if ((tick === 2 || tick === 8) && !endFill) put(2, .52, 0);
    }
    return events;
  }

  // Bake exactly the played hits, including their pitch and timing, into one seamless loop.
  function mix(events, seconds) {
    const data = new Float32Array(Math.max(1,Math.round(seconds * rate)));
    for (const {at, speed, gain, id, sample: sampleId = id, release = Infinity} of events) {
      const src = samples[sampleId];
      const start = Math.round(at * rate);
      const fadeAt = release * rate;
      const fadeFrames = rate * (retriggerFade.get(sampleId) ?? 0);
      for (let i = 0, j = 0; j < src.length - 1; i++, j += speed) {
        const k = Math.floor(j);
        const sample = src[k] + (src[k + 1] - src[k]) * (j - k);
        const volume = i <= fadeAt ? 1 : 1 - (i - fadeAt) / fadeFrames;
        if (volume <= 0) break;
        data[(start + i) % data.length] += gain * volume * sample;
      }
    }
    for (let i = 0; i < data.length; i++) data[i] = Math.tanh(data[i]);
    return data;
  }

  function wav(data) {
    const output = new ArrayBuffer(44 + data.length * 2);
    const view = new DataView(output);
    const label = (i, string) => [...string].forEach((c,j) => view.setUint8(i + j,c.charCodeAt(0)));
    const u32 = (i, n) => view.setUint32(i,n,true);
    const u16 = (i, n) => view.setUint16(i,n,true);
    label(0,'RIFF'); u32(4,output.byteLength - 8); label(8,'WAVEfmt ');
    u32(16,16); u16(20,1); u16(22,1); u32(24,rate);
    u32(28,rate * 2); u16(32,2); u16(34,16);
    label(36,'data'); u32(40,data.length * 2);
    data.forEach((n,i) => view.setInt16(44 + i * 2,Math.round(n * 32767),true));
    return new Blob([output],{type:'audio/wav'});
  }

  return {unlock, resume, releaseSession, play, live, cancel, groove, mix, wav,
    choose(country) { kit = kits[country]; positions.clear(); },
    get stepTime() { return kit.step; },
    get now() { return context?.currentTime || 0; },
    pending: () => [...active].filter(v => v.group === 'jam' && v.event.at >= context.currentTime).map(v => v.event)
  };
})();

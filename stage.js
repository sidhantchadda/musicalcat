const byId = id => document.getElementById(id);
const buttons = [...document.querySelectorAll('.pad')];
const jam = byId('jam'), record = byId('record');
const take = byId('take');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = document.querySelector('.scene');
let recording = null, jamClock = null, nextStep, origin;
let noticeTimer, meowTimer, shoutTimer;
let streak = 0, lastTap = 0;
const release = [];
const visuals = new Set();

function notice(message) {
  byId('notice').textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => byId('notice').textContent = '', 2200);
}

function animate(id, frames, duration) {
  if (reduced.matches) return;
  const el = byId(id);
  el.getAnimations().forEach(a => a.cancel());
  el.animate(frames.map(([offset, transform]) => ({offset, transform})),{duration,easing:'ease-out'});
}

function strike(left) {
  const arm = left ? 'left-arm' : 'right-arm';
  const sign = left ? -1 : 1;
  const rest = 'translateX(' + sign * 12 + 'px)';
  const down = rest + ' rotate(' + sign * (left ? 25 : 33) + 'deg)';
  animate(arm,[[0, rest],[.12,down],[.4,down],[.85,rest + ' rotate('+(-sign*4)+'deg)'],[1,rest]],246);
  const stick = 'rotate(' + sign * (left ? 180 : 173) + 'deg) scale(.78)';
  animate(left ? 'bass-stick' : 'high-stick',[[0,'none'],[.13,stick],[.35,stick],[1,'none']],235);
  animate('dhol',[[0,'none'],[.24,'translateY(6px) rotate(' + sign*2 + 'deg)'],[1,'none']],180);
}

function dance(id,auto=false) {
  if (!buttons[id]) return;
  const el = buttons[id];
  el.classList.add('down');
  clearTimeout(release[id]);
  release[id] = setTimeout(() => el.classList.remove('down'),auto ? 105 : 145);
  if (id < 2 && current < 2) {
    if (country === 'india') strike(id === 0);
    else playPose(id);
  }
  if (!auto || id === 0 || id === 5) {
    const jump = id === 6 ? 39 : id === 5 ? 30 : 15;
    const turn = (id % 2 ? 1 : -1) * (auto ? 1.4 : 2.5);
    animate('hop',[[0,'none'],[.12,'translateY(4px)'],[.45,'translateY(-'+jump+'px) rotate('+turn+'deg)'],[1,'none']],270);
    animate('shadow',[[0,'none'],[.45,'scaleX(.8)'],[1,'none']],270);
  }
  if (id === 6) {
    byId('cat').classList.add('meow');
    clearTimeout(meowTimer);
    meowTimer = setTimeout(() => byId('cat').classList.remove('meow'),670);
  }
  if (!auto) celebrate(id);
}

function celebrate(id) {
  const now = performance.now();
  streak = now - lastTap < 750 ? streak + 1 : 1;
  lastTap = now;
  const big = streak % 8 === 0;
  if (big || id === 6) {
    const bubble = byId('shout');
    bubble.textContent = big ? worlds[country].cheer : worlds[country].meow;
    bubble.classList.add('shown');
    clearTimeout(shoutTimer);
    shoutTimer = setTimeout(() => bubble.classList.remove('shown'),big ? 940 : 620);
  }
  if (reduced.matches) return;
  for (let n = 0; n < (big ? 24 : 4); n++) {
    const spark = document.createElement('span');
    const side = id === 0 ? -1 : id === 1 ? 1 : n%2 ? -1 : 1;
    const x = big ? Math.random() * 84 + 8 : 50 + side * (24 + Math.random()*10);
    spark.textContent = ['✦','♪','♫','✧'][n % 4];
    spark.className = 'fly';
    spark.style.cssText = `left:${x}%;top:${big ? 35+Math.random()*47 : id===6?43:65}%;color:${['#ec2561','#008b82','#f66820','#482519'][n%4]};font-size:${14+Math.random()*19}px;--dx:${side*(20+Math.random()*70)}px;--dy:-${50+Math.random()*126}px;--rot:${side*45}deg`;
    byId('bursts').append(spark);
    setTimeout(() => spark.remove(),760);
  }
}

function trigger(event,auto) {
  music.play(event, auto ? 'jam' : 'live');
  if (recording) recording.events.push(event);
  if (!auto) return dance(event.id);
  const timer = setTimeout(() => {
    visuals.delete(timer);
    if (!event.cancelled) dance(event.id,true);
  },Math.max(0,(event.at - music.now)*1000));
  visuals.add(timer);
}

function hit(id, degree) {
  music.unlock();
  perform(id,degree);
  trigger(music.live(id, degree),false);
}

function schedule() {
  while (origin + nextStep * music.stepTime < music.now + .135) {
    const at = origin + nextStep * music.stepTime;
    if (at >= music.now - .03) music.groove(nextStep,at).forEach(e => trigger(e,true));
    nextStep++;
  }
}

function stopJam() {
  clearTimeout(returnTimer);
  clearInterval(jamClock);
  jamClock = null;
  music.cancel('jam');
  visuals.forEach(clearTimeout);
  visuals.clear();
  jam.setAttribute('aria-pressed','false');
  jam.querySelector('span').textContent = 'Auto Jam';
}

jam.onclick = () => {
  if (jamClock !== null) return stopJam();
  music.unlock();
  switchTo(0);
  origin = music.now + .022;
  nextStep = 0;
  schedule();
  jamClock = setInterval(schedule,25);
  jam.setAttribute('aria-pressed','true');
  jam.querySelector('span').textContent = 'Stop Jam';
};

document.querySelectorAll('[data-hit]').forEach(button => {
  button.addEventListener('pointerdown', e => {
    if (e.button !== 0 || (scene.classList.contains('playable') && button.matches('.hit-l,.hit-r'))) return;
    e.preventDefault();
    hit(Number(button.dataset.hit));
    if (!recording && scene.classList.contains('playable')) {
      hint.textContent = 'Slide across the scene to play notes';
    }
  });
  button.addEventListener('click', e => {
    if (e.detail === 0) hit(Number(button.dataset.hit));
  });
});

// The illustration doubles as a ten-note touch surface while a melody is selected.
const fingers = new Map();
function playPosition(e) {
  const rect = scene.getBoundingClientRect();
  const degree = Math.min(9,Math.max(0,Math.floor(10 * (e.clientX - rect.left) / rect.width)));
  if (degree === fingers.get(e.pointerId)) return;
  fingers.set(e.pointerId,degree);
  hit(current,degree);
}
scene.addEventListener('pointerdown', e => {
  if (!scene.classList.contains('playable') || e.button !== 0 || e.target.closest('.hit-head')) return;
  e.preventDefault();
  scene.setPointerCapture(e.pointerId);
  playPosition(e);
});
scene.addEventListener('pointermove',e => {
  if (fingers.has(e.pointerId) && scene.classList.contains('playable')) playPosition(e);
});
scene.addEventListener('lostpointercapture', e => fingers.delete(e.pointerId));

document.addEventListener('keydown',e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
  if (take.open || e.target instanceof HTMLSelectElement) return;
  const code = e.code || (e.key === ' ' ? 'Space' : e.key.toUpperCase());
  const key = code.replace(/^(Key|Digit|Numpad)/,'');
  const binding = shortcuts.get(key);
  const tool = {J:jam, K:record}[key];
  if (!binding && !tool) return;
  e.preventDefault();
  if (e.repeat) return;
  if (tool) tool.click();
  else hit(binding.id,binding.degree);
});

take.querySelector('.close').onclick = () => take.close();
take.onclick = e => {
  if (e.target !== take) return;
  const box = take.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) take.close();
};

let clip, loopSource, progressFrame, recordClock;
const loop = byId('loop');
const hint = document.querySelector('.hint span');
function captureStatus() {
  const first = recording.events.find(e => !e.cancelled && e.at <= music.now);
  if (!first) return;
  const elapsed = Math.max(0, music.now - first.at);
  if (elapsed >= 30) return finishRecording();
  record.querySelector('span').textContent = '0:' + String(Math.floor(elapsed)).padStart(2,'0');
  hint.textContent = 'Recording · Tap the timer to stop';
}

function finishRecording() {
  clearInterval(recordClock);
  record.setAttribute('aria-pressed','false');
  record.setAttribute('aria-label','Record a beat');
  record.querySelector('span').textContent = 'Record';
  hint.textContent = 'Press a key or tap to play';
  const events = recording.events.filter(e => !e.cancelled && e.at <= music.now).sort((a,b) => a.at-b.at);
  recording = null;
  if (!events.length) return notice('Play a sound to record a beat');
  const start = events[0].at;
  const seconds = Math.min(30,Math.max(.6,music.now - start));
  stopJam();
  clip = music.mix(events.map(e => ({...e,at:e.at - start})).filter(e => e.at < seconds),seconds);
  byId('duration').textContent = seconds.toFixed(1) + ' s';
  const wave = byId('wave');
  wave.replaceChildren();
  for (let i=0; i<64; i++) {
    const bar = document.createElement('i');
    const segment = clip.subarray(i*clip.length/64, (i+1)*clip.length/64);
    const rms = Math.sqrt(segment.reduce((total,n) => total + n*n,0)/segment.length);
    bar.style.height = Math.min(100,rms*260)+'%';
    wave.append(bar);
  }
  take.showModal();
}

record.onclick = () => {
  if (recording) return finishRecording();
  music.unlock();
  recording = {events:music.pending()};
  record.setAttribute('aria-pressed','true');
  record.setAttribute('aria-label','Stop recording');
  record.querySelector('span').textContent = '0:00';
  hint.textContent = 'Play a sound to start recording';
  recordClock = setInterval(captureStatus,60);
};

function stopLoop() {
  loopSource?.stop();
  loopSource = null;
  cancelAnimationFrame(progressFrame);
  loop.classList.remove('playing');
  loop.querySelector('span').textContent = 'Loop';
  byId('clip-status').textContent = 'Ready to loop';
  document.querySelectorAll('#wave i').forEach(bar => bar.classList.remove('played'));
}
loop.onclick = () => {
  if (loopSource) return stopLoop();
  music.unlock();

  loopSource = music.loop(clip);
  loop.classList.add('playing');
  loop.querySelector('span').textContent = 'Stop';
  byId('clip-status').textContent = 'Looping';
  const start = music.now;
  const bars = [...document.querySelectorAll('#wave i')];
  function progress() {
    const fraction = ((music.now - start) / loopSource.buffer.duration) % 1;
    bars.forEach((bar,i) => bar.classList.toggle('played', i < fraction*bars.length));
    progressFrame = requestAnimationFrame(progress);
  }
  progress();
};
take.onclose = stopLoop;
byId('save').onclick = () => {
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
  if (recording) finishRecording();
  if (jamClock !== null) stopJam();
  if (loopSource) stopLoop();
});

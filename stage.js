const byId = id => document.getElementById(id);
const buttons = [...document.querySelectorAll('.pad')];
const jam = byId('jam');
const hint = document.querySelector('.hint span');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = document.querySelector('.scene');
let jamClock = null, nextStep, origin, sequencer;
let waitingForSound;
let meowTimer, shoutTimer;
let streak = 0, lastTap = 0;
const release = [];
const visuals = new Set();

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
  if (!auto) return dance(event.id);
  const timer = setTimeout(() => {
    visuals.delete(timer);
    if (!event.cancelled) dance(event.id,true);
  },Math.max(0,(event.at - music.now)*1000));
  visuals.add(timer);
}

function withSound(action) {
  // Unlock synchronously in the touch event, even on a slow connection.
  music.unlock();
  if (!sequencer) {
    // Later game scripts may still be arriving. Let the entry link choose
    // the correct cat and pattern before interpreting this first gesture.
    document.addEventListener('DOMContentLoaded',()=>{
      if (sequencer && !document.hidden) withSound(action);
    },{once:true});
    return;
  }
  if (kitSounds.ready(country)) return action();
  // A first visit to a cat can get here. Keep one gesture instead of playing
  // a burst of stale notes together. A new tap can retry a failed download.
  if (!loadingKit) selectKit(country);
  waitingForSound = action;
}

function hit(id, degree) {
  withSound(()=>{
    if (sequencer?.open) degree = sequencer.record(id,degree);
    perform(id,degree);
    trigger(music.live(id, degree),false);
    if (sequencer && !sequencer.open) sequencer.suggest();
  });
}

function schedule() {
  if (sequencer?.playing) return sequencer.schedule();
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
  music.cancel('jam',sequencer?.playing);
  sequencer?.stop();
  visuals.forEach(clearTimeout);
  visuals.clear();
  jam.setAttribute('aria-pressed','false');
  jam.querySelector('span').textContent = 'Auto Jam';
}

jam.onclick = () => {
  if (sequencer?.playing) stopJam();
  if (jamClock !== null) return stopJam();
  withSound(()=>{
    switchTo(0);
    origin = music.now + .022;
    nextStep = 0;
    schedule();
    jamClock = setInterval(schedule,25);
    jam.setAttribute('aria-pressed','true');
    jam.querySelector('span').textContent = 'Stop Jam';
  });
};

// Non-mouse pointerdown may precede the browser's first user activation.
// Retry audio on release without playing a second hit.
for (const type of ['pointerup','touchend','click']) {
  document.addEventListener(type,music.resume,{capture:true,passive:true});
}

document.querySelectorAll('[data-hit]').forEach(button => {
  button.addEventListener('pointerdown', e => {
    if (e.button !== 0 || (scene.classList.contains('playable') && button.matches('.hit-l,.hit-r'))) return;
    e.preventDefault();
    hit(Number(button.dataset.hit));
    if (scene.classList.contains('playable')) {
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

// The first shortcut is the visible keycap. Keep alternate keys playable too.
const toolKeys = new Map();
for (const button of document.querySelectorAll('.tools [aria-keyshortcuts]')) {
  const keys = button.getAttribute('aria-keyshortcuts').split(' ');
  for (const key of keys) toolKeys.set(key,button);
  const cap = document.createElement('kbd');
  cap.setAttribute('aria-hidden','true');
  cap.textContent = keys[0];
  button.append(cap);
}

document.addEventListener('keydown',e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
  const code = e.code || (e.key === ' ' ? 'Space' : e.key.toUpperCase());
  const key = code.replace(/^(Key|Digit|Numpad)/,'');
  const binding = shortcuts.get(key);
  const tool = toolKeys.get(key);
  if (!binding && (!tool || tool.disabled || tool.closest('[hidden]'))) return;
  e.preventDefault();
  if (e.repeat) return;
  // After keyboard selection, the first musical shortcut returns Space to Meow.
  if (e.target?.id === 'choose-cat') e.target.blur();
  if (tool) tool.click();
  else hit(binding.id,binding.degree);
});

document.addEventListener('visibilitychange',() => {
  if (!document.hidden) return;
  waitingForSound = undefined;
  if (jamClock !== null) stopJam();
  music.releaseSession();
});

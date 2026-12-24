// Only an explicit heart press writes a code. Opening a kit, editing a beat
// and receiving a friend's link never create a history of what was played.
function localBeatList(storage,themes) {
  const key = 'musicalcat.saved.v1';
  function decode(code) {
    if (typeof code!=='string' || !/^#[0-5][0-9a-zA-Z]{4,20}$/.test(code)) return null;
    const beat = readBeat(code,themes);
    return beat?.rows.some(row=>row.some(value=>value!==null)) ? beat : null;
  }
  function read() {
    try {
      const codes = JSON.parse(storage().getItem(key) || '[]');
      if (!Array.isArray(codes)) return null;
      const beats = new Map();
      for (const code of codes) {
        const beat = decode(code);
        if (beat) beats.set(code,beat);
      }
      return beats;
    } catch {
      return null;
    }
  }
  function set(code,keep) {
    if (!decode(code)) return false;
    const beats = read();
    if (!beats) return false;
    if (beats.has(code)===keep) return true;
    const codes = [...beats.keys()].filter(item=>item!==code);
    if (keep) codes.unshift(code);
    try {
      if (codes.length) storage().setItem(key,JSON.stringify(codes));
      else storage().removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
  return {key,read,set};
}

function beatPreview(rows) {
  let svg = '<svg class="thumbnail" viewBox="0 0 80 63" aria-hidden="true">';
  rows.forEach((row,i)=>row.forEach((value,j)=>{
    const x = j*10+1, y = i*9+1;
    if (value===null) svg+='<circle cx="'+(x+4)+'" cy="'+(y+3.5)+'" r="1.5" fill="#d8c4a4"/>';
    else svg+='<rect x="'+x+'" y="'+y+'" width="8" height="7" rx="2" fill="'+pads[i][2]+'" stroke="#76412a"/>';
  }));
  return svg+'</svg>';
}

function mountSavedBeats() {
  const list = localBeatList(()=>window.localStorage,worlds);
  const menu = byId('my-beats'), area = byId('save-actions');
  const heart = byId('keep-beat'), view = byId('view-beats');
  const modal = byId('saved-dialog'), rows = byId('saved-list');
  const status = byId('saved-status');
  const shareStatus = byId('share-feedback');
  let current;

  function updateMenu() {
    menu.hidden = !list.read()?.size;
  }
  function showSave(code) {
    current = code;
    const beats = code && list.read();
    area.hidden = !beats;
    if (!beats) return;
    const saved = beats.has(code);
    heart.setAttribute('aria-pressed',String(saved));
    heart.querySelector('span').textContent = saved ? 'Saved here' : 'Save in this browser';
    heart.title = saved ? 'Remove from saved beats' : 'Only in this browser';
    view.hidden = !beats.size;
  }
  heart.onclick = ()=>{
    const keep = heart.getAttribute('aria-pressed')!=='true';
    const ok = list.set(current,keep);
    showSave(current);
    shareStatus.textContent = ok ?
      (keep ? 'Find saved beats in the cat menu.' : 'Removed from saved beats.') :
      'Couldn’t change saved beats. Use Copy link to keep this one.';
  };

  function item(code,beat,index) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.target = '_blank';
    link.rel = 'noopener';
    link.href = beatLink(location,code);
    const name = picker.querySelector('[data-kit="'+beat.country+'"] small').textContent;
    const count = beat.rows.flat().filter(value=>value!==null).length;
    const summary = beat.bpm+' BPM · '+count+(count===1?' note':' notes');
    link.innerHTML = catPortrait(beat.country,'saved'+index)+
      '<span>'+name+'<small>'+summary+'</small></span>'+beatPreview(beat.rows);
    const button = document.createElement('button');
    button.innerHTML = heart.querySelector('svg').outerHTML;
    function update(saved) {
      button.setAttribute('aria-pressed',String(saved));
      button.title = saved ? 'Remove from saved beats' : 'Undo removal';
      button.setAttribute('aria-label',button.title+', '+name+', '+summary);
      li.classList.toggle('removed',!saved);
    }
    update(true);
    button.onclick = ()=>{
      const keep = button.getAttribute('aria-pressed')!=='true';
      if (!list.set(code,keep)) {
        status.textContent = 'Couldn’t change saved beats in this browser.';
        return;
      }
      // Keep the row and keyboard focus until dismissal, so removal is reversible.
      update(keep);
      status.textContent = keep ? 'Beat saved again.' : 'Removed. Tap the heart again to undo.';
      li.scrollIntoView({block:'nearest'});
    };
    li.append(link,button);
    return li;
  }
  function open() {
    const beats = list.read();
    status.textContent = beats?.size ? '' : 'No beats saved in this browser.';
    rows.replaceChildren(...Array.from(beats||[],([code,beat],i)=>item(code,beat,i)));
    modal.showModal();
    modal.scrollTop = 0;
  }
  menu.onclick = ()=>{
    closePicker();
    catButton.focus();
    open();
  };
  view.onclick = ()=>{
    shareStatus.textContent = '';
    open();
  };
  modal.onkeydown = event=>event.stopPropagation();
  modal.onclick = event=>{ if (event.target===modal) modal.close(); };
  byId('saved-close').onclick = ()=>modal.close();
  modal.onclose = ()=>{
    rows.replaceChildren();
    if (byId('share-dialog').open) {
      showSave(current);
      if (view.hidden) heart.focus();
    }
  };
  window.addEventListener('storage',event=>{
    if (event.key && event.key!==list.key) return;
    if (!picker.hidden) updateMenu();
    if (byId('share-dialog').open) showSave(current);
  });
  return {showSave,updateMenu};
}

// Keep private beat libraries out of third-party embeds.
if ((location.protocol==='https:' || location.protocol==='http:') && window.self===window.top) {
  savedBeats = mountSavedBeats();
}

// Version 1 stores each percussion row as one byte and each melody step
// as a single hex digit (0 for a rest, 1–a for the ten playable pitches).
const rhythmRows = [0,1,3,5,6];
const melodyRows = [2,4];

function beatHash(country, pattern) {
  const drums = rhythmRows.map(i => {
    const mask = pattern.rows[i].reduce((bits,value,col) =>
      value === null ? bits : bits | (1 << col), 0);
    return mask.toString(16).padStart(2,'0');
  }).join('');
  const notes = melodyRows.flatMap(i => pattern.rows[i])
    .map(pitch => pitch === null ? '0' : (pitch+1).toString(16)).join('');
  const selected = melodyRows.map(i => pattern.pitches[i]).join('');
  return '#'+country+'/1-'+pattern.bpm+'-'+drums+notes+selected;
}

function readBeat(hash, themes) {
  const parts = /^#([a-z]+)\/1-([1-9]\d{1,2})-([0-9a-f]{10})([0-9a]{16})(\d{2})$/.exec(hash);
  if (!parts) return null;
  const [,country,tempo,drums,notes,selected] = parts;
  const bpm = Number(tempo);
  if (!Object.hasOwn(themes,country) || bpm < 60 || bpm > 180 || bpm % 5) return null;
  const rows = [];
  rhythmRows.forEach((row,i) => {
    const mask = parseInt(drums.slice(2*i,2*i+2),16);
    rows[row] = Array.from({length:8},(_,col) => mask & (1 << col) ? 0 : null);
  });
  melodyRows.forEach((row,i) => {
    rows[row] = Array.from(notes.slice(8*i,8*i+8), key => key === '0' ? null : parseInt(key,16)-1);
  });
  return {country,bpm,rows,selected:Array.from(selected,Number)};
}

function beatLink(page, hash) {
  // Never pass a local file path or unrelated query parameters to a share target.
  if (page.protocol === 'file:') return hash;
  return page.origin + page.pathname + hash;
}

// Facebook can drop fragments when it rewrites links. Only its composer
// needs a query parameter. On arrival the normal hash takes over again.
function incomingBeatHash(page) {
  const beat = new URLSearchParams(page.search).get('beat');
  return page.hash || (beat ? '#'+beat : '');
}

function shareLinks({text,url},device) {
  const ios = /iPhone|iPad|iPod/.test(device.userAgent) ||
    (device.platform === 'MacIntel' && device.maxTouchPoints > 1);
  const android = /Android/.test(device.userAgent);
  const messages = ios || android || /Mac/.test(device.platform);
  const message = encodeURIComponent(text+'\n'+url);
  const facebook = new URL(url);
  facebook.searchParams.set('beat',facebook.hash.slice(1));
  facebook.hash = '';
  return {
    mobile:ios || android,
    messagesLabel:android ? 'Messages' : 'iMessage',
    links:{
      whatsapp:'https://wa.me/?text='+message,
      messages:messages ? 'sms:'+(ios ? '&' : '?')+'body='+message : url,
      facebook:'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(facebook.href),
      x:'https://x.com/intent/tweet?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(url),
      discord:'https://discord.com/channels/@me'
    }
  };
}

function hasNativeShare(device,data) {
  if (!device.share || data.url.startsWith('#')) return false;
  try {
    return !device.canShare || device.canShare(data);
  } catch {
    return false;
  }
}

async function copyBeat(device,url) {
  try {
    await device.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'manual';
  }
}

async function shareBeat(device, data) {
  if (hasNativeShare(device,data)) {
    try {
      await device.share(data);
      return 'shared';
    } catch (error) {
      // Dismissing the native sheet shouldn't change the user's clipboard.
      if (error.name === 'AbortError') return 'cancelled';
    }
  }
  return copyBeat(device,data.url);
}

function showShareSheet(country,pattern) {
  const dialog = byId('share-dialog');
  const field = byId('beat-link');
  const copy = byId('copy-beat');
  const native = byId('share-native');
  const feedback = byId('share-feedback');
  const cat = document.querySelector('h1').textContent.trim();
  const url = beatLink(location,beatHash(country,pattern));
  const offline = url.startsWith('#');
  const data = {title:document.title,text:'Play my '+cat+' beat at '+pattern.bpm+' BPM 🐾',url};
  const preview = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const label = offline ? 'Copy beat code' : 'Copy link';
  const hint = preview ? 'This preview link only works on this device.' : '';
  const apps = dialog.querySelector('.share-apps');
  const copyText = copy.querySelector('span');
  let timer;

  function reset() {
    clearTimeout(timer);
    copyText.textContent = label;
    copy.classList.remove('copied');
    feedback.textContent = hint;
    field.hidden = true;
  }

  async function finish(action, destination) {
    const result = await action;
    if (!dialog.open || result === 'cancelled') return;
    if (result === 'shared') return dialog.close();
    reset();
    if (result === 'manual') {
      feedback.textContent = offline ? 'Select and copy your beat code.' : 'Select and copy your beat link.';
      field.hidden = false;
      field.focus();
      field.select();
      return;
    }
    copyText.textContent = 'Copied!';
    copy.classList.add('copied');
    if (destination) feedback.textContent = 'Link copied. Paste it in '+destination+'.';
    timer = setTimeout(reset,2600);
  }

  byId('share-art').innerHTML = catPortrait(country,'share');
  byId('share-summary').textContent = cat+' · '+pattern.bpm+' BPM';
  field.value = url;
  field.onclick = () => field.select();
  copy.onclick = () => finish(copyBeat(navigator,url));
  native.hidden = !hasNativeShare(navigator,data);
  native.onclick = () => finish(shareBeat(navigator,data));
  apps.hidden = offline;
  if (!offline) {
    const {mobile,messagesLabel,links} = shareLinks(data,navigator);
    for (const [app,href] of Object.entries(links)) byId('share-'+app).href = href;
    byId('messages-label').textContent = messagesLabel;
    const messages = byId('share-messages');
    const openMessages = links.messages.startsWith('sms:');
    messages.title = openMessages ? 'Open Messages' : 'Copy link for iMessage';
    messages.onclick = event => {
      // Desktop browsers outside macOS may have no Messages handler.
      if (openMessages) return;
      event.preventDefault();
      return finish(copyBeat(navigator,url),'iMessage');
    };
    const discord = byId('share-discord');
    const useSheet = mobile && !native.hidden;
    discord.title = useSheet ? 'Choose Discord in the share sheet' : 'Copy link and open Discord';
    discord.onclick = event => {
      if (useSheet) {
        event.preventDefault();
        return finish(shareBeat(navigator,data));
      }
      // Begin copying during the click, before Discord opens in another tab.
      if (!navigator.clipboard?.writeText) event.preventDefault();
      return finish(copyBeat(navigator,url),'Discord');
    };
  }
  reset();
  dialog.onkeydown = event => event.stopPropagation();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  dialog.onclose = () => clearTimeout(timer);
  byId('share-close').onclick = () => dialog.close();
  dialog.showModal();
}

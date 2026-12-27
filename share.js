// The first digit identifies the kit. Keep this order stable even if the
// cat picker changes. Use only letters and numbers for chat auto-linking.
const beatKits = ['india','china','mexico','nigeria','ireland','korea'];
// Crawlers only see the part before #. These paths serve the same player
// with a different cat's artwork in the initial HTML, in beatKits order.
const beatPaths = ['in','cn','mx','ng','ie','kr'];
const beatDigits = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const rhythmRows = [0,1,3,5,6];
const melodyRows = [2,4];
const beatRows = [...rhythmRows,...melodyRows];

function beatCode(value) {
  let code = '';
  while (value) {
    code = beatDigits[Number(value % 62n)] + code;
    value /= 62n;
  }
  return code;
}

function beatValue(code) {
  let value = 0n;
  for (const digit of code) value = value*62n + BigInt(beatDigits.indexOf(digit));
  return value;
}

// A full grid has 2^40 × 11^16 possibilities, at most 17 base-62 digits.
// Also try a list of just the played cells so even a lone note on the
// last step is short. Cell numbers are 1–56, with 0 reserved as invalid.
function beatHash(country, pattern) {
  let grid = 0n, hits = 0n;
  for (let cell=55;cell>=0;cell--) {
    const row = beatRows[Math.floor(cell/8)];
    const key = pattern.rows[row][cell%8];
    const melodic = melodyRows.includes(row);
    grid *= melodic ? 11n : 2n;
    if (key === null) continue;
    grid += BigInt(key+1);
    if (melodic) hits = hits*10n + BigInt(key);
    hits = hits*57n + BigInt(cell+1);
  }

  const sparse = hits < grid;
  const body = beatCode(sparse ? hits : grid);
  const tempo = (pattern.bpm - 60)/5;
  const pitches = pattern.pitches[2]*10 + pattern.pitches[4];
  // Three digits carry the tempo, pitch pair, payload length and layout.
  const header = ((tempo*100 + pitches)*18 + body.length)*2 + Number(sparse);
  return '#'+beatKits.indexOf(country)+beatCode(BigInt(header)).padStart(3,'0')+body;
}

function readBeat(hash, themes) {
  if (!/^#[0-5][a-zA-Z0-9]{3,20}$/.test(hash)) return readOriginalBeat(hash,themes);
  const country = beatKits[Number(hash[1])];
  const header = Number(beatValue(hash.slice(2,5)));
  const body = hash.slice(5);
  if (!Object.hasOwn(themes,country) || header >= 25*100*18*2 ||
      body.length !== Math.floor(header/2)%18 || body.startsWith('0')) return null;

  const settings = Math.floor(header/36);
  const bpm = 60 + Math.floor(settings/100)*5;
  const selected = [Math.floor(settings/10)%10, settings%10];
  let value = beatValue(body);
  const rows = Array.from({length:7},()=>Array(8).fill(null));
  if (header%2) {
    if (!value) return null;
    let previous = -1;
    while (value) {
      const cell = Number(value%57n)-1;
      if (cell <= previous) return null;
      previous = cell;
      value /= 57n;
      const row = beatRows[Math.floor(cell/8)];
      const melodic = melodyRows.includes(row);
      rows[row][cell%8] = melodic ? Number(value%10n) : 0;
      if (melodic) value /= 10n;
    }
  } else {
    for (const row of beatRows) {
      const radix = melodyRows.includes(row) ? 11n : 2n;
      for (let col=0;col<8;col++) {
        const key = Number(value%radix);
        rows[row][col] = key === 0 ? null : key-1;
        value /= radix;
      }
    }
    if (value) return null;
  }
  return {country,bpm,rows,selected};
}

function readOriginalBeat(hash, themes) {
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

function routeIndex(page) {
  return beatPaths.indexOf(page.pathname.split('/').at(-2));
}

function beatLink(page, hash) {
  // Never pass a local file path or unrelated query parameters to a share target.
  if (page.protocol === 'file:') return hash;
  const folder = new URL(routeIndex(page) < 0 ? '.' : '..',page).pathname;
  return page.origin + folder + beatPaths[hash[1]] + '/' + hash;
}

// Facebook can drop fragments when it rewrites links. Read its query
// parameter when the incoming link has no fragment.
function incomingBeatHash(page) {
  const beat = new URLSearchParams(page.search).get('beat');
  if (page.hash || beat) return page.hash || '#'+beat;
  const kit = beatKits[routeIndex(page)];
  return kit ? '#'+kit : '';
}

function shareLinks({text,url},device,post=text) {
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
      x:'https://x.com/intent/tweet?text='+encodeURIComponent(post)+'&url='+encodeURIComponent(url),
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

// Generate the code on demand and on this device. No beat is sent to a QR service.
async function beatQR(url) {
  const {renderSVG} = await import('./vendor/uqr-0.1.3.js');
  const svg = renderSVG(url,{border:4,ecc:'M',pixelSize:8,blackColor:'#261811'});
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

let savedBeats;
function showShareSheet(country,pattern,original) {
  const dialog = byId('share-dialog');
  const field = byId('beat-link');
  const copy = byId('copy-beat');
  const native = byId('share-native');
  const feedback = byId('share-feedback');
  const cat = document.querySelector('h1').textContent.trim();
  const hash = beatHash(country,pattern);
  const url = beatLink(location,hash);
  const offline = url.startsWith('#');
  const remix = original && (original.country !== country || original.bpm !== pattern.bpm ||
    original.rows.some((row,i)=>row.some((value,j)=>value !== pattern.rows[i][j])));
  let text = '🐱 I made you a song with '+cat+'! Remix it and send it back.';
  if (original) text = remix ? '🐱 Here’s my '+cat+' remix. Your turn!' :
    '🐱 Listen to this '+cat+' beat! Send me your remix.';
  const post = '🐱 Who can remix this '+cat+' beat?';
  const data = {title:document.title,text,url};
  const message = text+'\n'+url;
  const preview = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const label = offline ? 'Copy beat code' : 'Copy link';
  const hint = preview ? 'This preview link only works on this device.' : '';
  const apps = dialog.querySelector('.share-apps');
  const actions = dialog.querySelector('.share-actions');
  const qr = byId('show-qr');
  const qrPanel = byId('qr-panel');
  const back = byId('qr-back');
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
    if (destination) feedback.textContent = 'Message copied. Paste it in '+destination+'.';
    timer = setTimeout(reset,2600);
  }

  byId('share-heading').querySelector('span').textContent = remix ? 'remix' : 'beat';
  byId('share-art').innerHTML = catPortrait(country,'share');
  byId('share-summary').textContent = cat+' · '+pattern.bpm+' BPM';
  field.value = url;
  field.onclick = () => field.select();
  copy.onclick = () => finish(copyBeat(navigator,url));
  native.hidden = !hasNativeShare(navigator,data);
  native.onclick = () => finish(shareBeat(navigator,data));
  function showCode(visible) {
    apps.hidden = offline || visible;
    actions.hidden = visible;
    qrPanel.hidden = !visible;
    // Keep the same copy action and feedback next to the scannable code.
    if (visible) byId('qr-actions').append(copy);
    else actions.prepend(copy);
    savedBeats?.showSave(visible || offline ? null : hash);
  }
  async function openCode() {
    try {
      const src = await beatQR(url);
      if (!dialog.open || qr.onclick !== openCode) return;
      reset();
      byId('beat-qr').src = src;
      showCode(true);
      back.focus({preventScroll:true});
    } catch {
      if (dialog.open && qr.onclick === openCode) feedback.textContent = 'QR code unavailable. Try Copy link.';
    }
  }
  qr.hidden = offline;
  qr.onclick = openCode;
  back.onclick = () => {
    reset();
    showCode(false);
    qr.focus({preventScroll:true});
  };
  showCode(false);
  if (!offline) {
    const {mobile,messagesLabel,links} = shareLinks(data,navigator,post);
    for (const [app,href] of Object.entries(links)) byId('share-'+app).href = href;
    byId('messages-label').textContent = messagesLabel;
    const messages = byId('share-messages');
    const openMessages = links.messages.startsWith('sms:');
    messages.title = openMessages ? 'Open Messages' : 'Copy message for iMessage';
    messages.onclick = event => {
      // Desktop browsers outside macOS may have no Messages handler.
      if (openMessages) return;
      event.preventDefault();
      return finish(copyBeat(navigator,message),'iMessage');
    };
    const discord = byId('share-discord');
    const useSheet = mobile && !native.hidden;
    discord.title = useSheet ? 'Choose Discord in the share sheet' : 'Copy message and open Discord';
    discord.onclick = event => {
      if (useSheet) {
        event.preventDefault();
        return finish(shareBeat(navigator,data));
      }
      // Begin copying during the click, before Discord opens in another tab.
      if (!navigator.clipboard?.writeText) event.preventDefault();
      return finish(copyBeat(navigator,message),'Discord');
    };
  }
  reset();
  dialog.onkeydown = event => event.stopPropagation();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  dialog.onclose = () => clearTimeout(timer);
  byId('share-close').onclick = () => dialog.close();
  dialog.showModal();
}

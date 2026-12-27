// Keep a silent working copy. Only the player makes sound, and all QR data
// stays here in the browser.
function worksheet(page,kits,keys) {
  const incoming = readBeat(page.hash,kits);
  const pattern = createPattern();
  const starter = createPattern();
  const history = [];
  let filled = !!incoming, pastLimit = false;
  const kit = incoming?.country ?? beatKits[0];
  const root = page.protocol === 'file:' ? 'https://musicalcat.com/' : new URL('../',page).href;

  function reset(useExample = filled) {
    filled = useExample;
    pastLimit = false;
    history.length = 0;
    pattern.restore(filled && incoming ? incoming : {
      bpm:starter.bpm,rows:starter.rows,selected:melodyRows.map(row=>starter.pitches[row])
    });
    if (!filled) pattern.clear();
  }
  reset();
  return {
    kit, custom:!!incoming, reset,
    mark(row,col,key) {
      const value = pattern.rows[row][col];
      const pitch = pattern.pitches[row];
      if (key !== undefined && (key.length!==1 || keys[row].length!==10 || !keys[row].includes(key))) return;
      if (key !== undefined && keys[row].indexOf(key)===value && pitch===value) return;
      history.push({row,col,value,pitch});
      if (history.length>256) {
        history.shift();
        pastLimit = true;
      }
      if (key === undefined) pattern.toggle(row,col);
      else pattern.rows[row][col] = pattern.pitches[row] = keys[row].indexOf(key);
    },
    undo() {
      const last = history.pop();
      if (!last) return;
      pattern.rows[last.row][last.col] = last.value;
      pattern.pitches[last.row] = last.pitch;
    },
    view(country) {
      const index = beatKits.indexOf(country);
      const url = new URL(beatPaths[index]+'/',root);
      const edited = pastLimit || history.length>0;
      if (edited || (incoming && filled)) url.hash = beatHash(country,pattern);
      else url.search = filled ? '?sequencer' : '?sequencer=blank';
      const cells = pattern.rows.map((row,i)=>row.map(note=>{
        if (note === null) return '';
        return keys[i].length===10 ? keys[i][note] : '●';
      }));
      return {...kits[country],bpm:pattern.bpm,cells,url,edited,filled,empty:pattern.empty,canUndo:history.length>0};
    }
  };
}

// Build a portable link from the worksheet's generated kit and beat only.
// Even a teacher preparing a sheet offline can paste this into a website.
function lessonEmbed({name,url}) {
  const href = 'https://musicalcat.com/'+beatPaths[routeIndex(url)]+'/'+url.search+url.hash;
  return `<iframe title="${name} sequencer" src="${href}" loading="lazy" height="600" style="display:block;width:100%;border:0"></iframe>
<a href="${href}" target="_blank" rel="noopener nofollow">Open the original ${name} grid in a new tab</a>`;
}

// A pasted link supplies notes only. Never navigate to the pasted host or
// carry any extra parameters into a worksheet or its QR code.
function sheetBeatHash(input, page, kits) {
  const value = input.trim();
  let hash = value.startsWith('#') ? value : '#'+value;
  if (/^https?:\/\//i.test(value)) {
    let link;
    try { link = new URL(value); } catch { return ''; }
    if (link.username || link.password || (link.origin!==page.origin &&
      !['musicalcat.com','www.musicalcat.com'].includes(link.hostname))) return '';
    hash = incomingBeatHash(link);
  }
  return readBeat(hash,kits) ? hash : '';
}

function mountWorksheet() {
  const element = id => document.getElementById(id);
  const {kits,keys} = JSON.parse(element('kit-data').textContent);
  const sheet = worksheet(location,kits,keys);
  const buttons = [...element('cats').children];
  const rows = [...element('grid').rows];
  const blank = element('blank'), example = element('example');
  const qr = element('sheet-qr'), print = element('print-sheet');
  const undo = element('undo'), reset = element('reset');
  const embedCode = element('embed-code'), embedStatus = element('embed-status');
  const source = element('beat-source'), imported = element('import-beat');
  let country = sheet.kit, revision = 0;
  if (sheet.custom) example.textContent = 'Your beat';
  if (location.hash==='#teachers') element('teachers').open = true;
  source.oninput = () => {
    const hash = sheetBeatHash(source.value,location,kits);
    imported.hidden = !hash;
    if (hash) imported.href = hash;
    else imported.removeAttribute('href');
    element('import-status').textContent = !hash && source.value.trim()
      ? 'Use the complete link from Share → Copy link.' : '';
  };
  print.onclick = () => window.print();
  element('copy-embed').onclick = async () => {
    const version = revision;
    const code = lessonEmbed(sheet.view(country));
    const copied = await copyBeat(navigator,code);
    if (version!==revision) return;
    embedCode.hidden = copied==='copied';
    if (embedCode.hidden) {
      embedStatus.textContent = 'Copied! Paste it into an HTML block.';
    } else {
      embedStatus.textContent = 'Select and copy the code below.';
      embedCode.value = code;
      embedCode.focus();
      embedCode.select();
    }
  };
  buttons.forEach(button => button.onclick = () => {
    country = button.dataset.kit;
    display();
  });
  blank.onclick = () => { sheet.reset(false); display(); };
  example.onclick = () => { sheet.reset(true); display(); };
  undo.onclick = () => { sheet.undo(); display(); };
  reset.onclick = () => { sheet.reset(); display(); };
  const marks = rows.map(row=>[...row.querySelectorAll('button')]);
  let active = marks[0][0];
  marks.forEach((line,row)=>line.forEach((button,col)=>{
    button.onclick = () => { sheet.mark(row,col); display(); };
    button.onfocus = () => {
      active.tabIndex = -1;
      active = button;
      active.tabIndex = 0;
    };
    button.onkeydown = event => {
      if (event.metaKey || event.altKey || event.ctrlKey || event.isComposing) return;
      const next = {
        ArrowUp:[(row+6)%7,col], ArrowDown:[(row+1)%7,col],
        ArrowLeft:[row,(col+7)%8], ArrowRight:[row,(col+1)%8],
        Home:[row,0], End:[row,7]
      }[event.key];
      if (next) {
        event.preventDefault();
        marks[next[0]][next[1]].focus();
      } else if (event.key.length===1 && keys[row].length===10 && keys[row].includes(event.key.toUpperCase())) {
        event.preventDefault();
        if (event.repeat) return;
        sheet.mark(row,col,event.key.toUpperCase());
        display();
      }
    };
  }));

  async function display() {
    const version = ++revision;
    embedStatus.textContent = embedCode.value = '';
    embedCode.hidden = true;
    const view = sheet.view(country);
    for (const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.kit===country));
    const refocus = document.activeElement === undo || document.activeElement === reset;
    blank.hidden = example.hidden = view.edited;
    reset.hidden = undo.hidden = !view.edited;
    undo.disabled = !view.canUndo;
    blank.setAttribute('aria-pressed',String(!view.filled));
    example.setAttribute('aria-pressed',String(view.filled));
    if (refocus && !view.edited) (view.filled ? example : blank).focus();
    element('sheet-cat').textContent = view.name;
    element('kit-info').textContent = view.place+' · '+view.bpm+' BPM';
    rows.forEach((row,i)=>{
      row.querySelector('span').textContent = view.labels[i];
      view.cells[i].forEach((note,j)=>{
        const button = marks[i][j];
        button.textContent = note;
        button.setAttribute('aria-pressed',String(!!note));
        button.setAttribute('aria-label',view.labels[i]+', step '+(j+1)+(note && note!=='●' ? ', key '+note : ''));
        button.title = keys[i].length===10 ? 'Tap to toggle or type a key from '+keys[i] : 'Tap to toggle';
      });
    });
    element('play-sheet').href = view.url.href;
    element('short-path').textContent = view.url.host+view.url.pathname+'\n'+view.url.search+view.url.hash;
    element('scan-caption').textContent = !view.empty ? 'Opens this beat. Press Play to hear it.' :
      'Opens a blank grid. Tap the squares to enter your marks.';
    // A slow code from a previous selection must never appear on the printout.
    qr.hidden = print.disabled = true;
    try {
      const src = await beatQR(view.url.href);
      if (revision!==version) return;
      qr.src = src;
      if (qr.decode) await qr.decode();
      if (revision!==version) return;
      qr.hidden = false;
      element('scan-title').textContent = 'Scan to play';
    } catch {
      if (revision!==version) return;
      element('scan-title').textContent = 'Play online';
      element('scan-caption').textContent = 'Visit musicalcat.com and open the sequencer.';
    } finally {
      if (revision===version) print.disabled = false;
    }
  }
  display();
}

document.addEventListener('DOMContentLoaded',mountWorksheet);

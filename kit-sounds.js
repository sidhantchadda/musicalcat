// One lossless pack per cat. Shared samples keep the same ID across packs.
const kitSounds = (() => {
  const kits = {
    india:   {samples:[0,1,2,3,4,5,6,7]},
    china:   {samples:[8,9,10,11,12,13,6,14]},
    mexico:  {samples:[15,16,17,18,19,20,6,20], shakes:[21,22]},
    nigeria: {samples:[23,24,25,26,27,28,6,29,37]},
    ireland: {samples:[30,31,32,33,34,35,6,36]},
    korea:   {samples:[37,38,39,40,41,42,6]}
  };
  const pcm = [];
  const loaded = new Set();
  const pending = new Map();
  function ids(key) {
    const {samples, shakes = []} = kits[key];
    return [...new Set([...samples,...shakes])];
  }

  function decode(encoded) {
    if (typeof encoded !== 'string') throw Error('Missing sample');
    const bytes = atob(encoded);
    if (!bytes.length || bytes.length % 2) throw Error('Incomplete sample');
    const channel = new Float32Array(bytes.length / 2);
    // Undo the two differences in 16-bit arithmetic. Integer samples / 32768
    // are exact in Float32, including the most negative possible value.
    let change = 0, value = 0;
    for (let i = 0; i < channel.length; i++) {
      const delta = bytes.charCodeAt(i) + 256 * bytes.charCodeAt(i+channel.length);
      change = (change + delta) & 65535;
      value = (value + change) & 65535;
      channel[i] = (value < 32768 ? value : value - 65536) / 32768;
    }
    return channel;
  }
  function register(key, data) {
    const fresh = ids(key).filter(id=>!pcm[id]);
    const channels = fresh.map(id=>decode(data[id]));
    fresh.forEach((id,i)=>pcm[id] = channels[i]);
    loaded.add(key);
  }
  function load(key) {
    if (loaded.has(key)) return Promise.resolve();
    if (pending.has(key)) return pending.get(key);
    // Classic scripts work both over HTTPS and in a local offline copy.
    const task = new Promise((resolve,reject)=>{
      const script = document.createElement('script');
      script.src = document.querySelector('[data-kit="'+key+'"]').dataset.sound;
      script.onload = script.onerror = () => {
        script.remove();
        if (loaded.has(key)) resolve();
        else reject(Error('Unable to load '+key+' sounds'));
      };
      document.head.append(script);
    }).finally(()=>pending.delete(key));
    pending.set(key,task);
    return task;
  }
  return {kits, pcm, ids, register, load, ready:key=>loaded.has(key)};
})();

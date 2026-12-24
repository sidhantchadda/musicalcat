// Original miniatures drawn in a shared 88 × 68 coordinate system.
const drum = `
  <g transform="rotate(-19 44 36)">
    <path fill="#c96424" d="M23 13H66Q84 37 66 58H23Z"/>
    <path fill="#fd9844" d="M27 13H66Q73 22 74 31H30Z" stroke="none"/>
    <path fill="#f1455b" d="M57 13H66Q84 36 66 58H57Q74 35 57 13Z"/>
    <path d="M27 13L43 57L41 13L58 57L56 13" fill="none" stroke-width="4"/>
    <path d="M27 13L43 57L41 13L58 57L56 13" fill="none" stroke="#fff3c6" stroke-width="1.8"/>
    <ellipse cx="23" cy="35.5" rx="15" ry="22.5" fill="#ffc645"/>
    <ellipse cx="21" cy="35.5" rx="11.5" ry="19.5" fill="#fff0c7" stroke-width="2"/>
    <path d="M16 27Q16 24 20 22" fill="none" stroke="#ebab56" stroke-width="3"/>
    <path d="M66 17L76 29 82 23Z" fill="#0ab7ad" stroke-width="2"/>
    <circle cx="67" cy="18" r="3.5" fill="#ffcb33" stroke-width="2"/>
  </g>`;
const pads = [
  ['A','Dhol Bass','#ffbd56',drum],
  ['D','Dhol Treble','#ff946a',`<g transform="translate(88 0) scale(-1 1)">${drum.replace('#f1455b','#069a9c').replace('#c96424','#bf4d21')}</g>`],
  ['1234567890','Tumbi','#ff98b6',`
    <path d="M25 44L61 6 68 13 32 51Z" fill="#bf5825"/>
    <path d="M57 6L70 20M50 13L62 26" stroke-width="4"/>
    <path d="M31 36Q51 48 32 62Q14 70 11 51Q9 34 31 36Z" fill="#ee5625"/>
    <ellipse cx="29" cy="46" rx="14" ry="12" transform="rotate(-39 29 46)" fill="#ffd054"/>
    <path d="M24 49L64 10" stroke="#ffebaa" stroke-width="2"/>
    <path d="M22 45L31 54"/>
    <path d="M66 13Q80 12 76 26L82 29 72 33 70 25Q76 16 65 16" stroke-width="2" fill="#0ab7a9"/>
    <circle cx="67" cy="11" r="4" fill="#ee3a6a"/>
    <path d="M18 25L12 22M22 19L20 14" stroke-width="3.5"/>`],
  ['F','Chimta','#7edcd0',`
    <g transform="rotate(39 44 33)">
      <path d="M40 49L26 2H33L44 41L55 2H62L48 49Q44 59 40 49Z" fill="#afc8c3"/>
      <circle cx="44" cy="56" r="7" fill="none"/><path d="M25 19L37 14M54 14L65 19M30 31L43 27M49 27L60 31"/>
      <g fill="#ffe16c" stroke-width="2.3"><ellipse cx="27" cy="17" rx="4" ry="5"/><ellipse cx="31" cy="30" rx="4" ry="5"/><ellipse cx="62" cy="17" rx="4" ry="5"/><ellipse cx="58" cy="30" rx="4" ry="5"/>
      <circle cx="44" cy="48" r="4.5" fill="#f64366"/></g>
    </g>
    <path d="M78 41L83 45M71 49L73 55M35 10L33 4M27 15L21 13"/>`],
  ['QWERTYUIOP','Algoza','#b7b1fb',`
    <g transform="rotate(45 42 34)">
      ${[-1,1].map(side=>`<g transform="translate(${42+side*10},34) rotate(${-side*8})">
        <path d="M-5-30H5L6 25L9 30H-9L-6 25Z" fill="#f9b23f"/>
        <path d="M-6-24H6V-18H-6ZM-6 18H6V24H-6Z" fill="${side===1?'#0cb6a0':'#ef4d49'}" stroke-width="2"/>
        <path d="M0-12V12" stroke-dasharray=".3 7" stroke-width="3.7"/>
        </g>`).join('')}
    </g>
    <path d="M21 19L16 17M27 12L24 6M69 46L75 49"/>`],
  ['H','Clap','#fdc749',`
    <path d="M11 40L14 17Q15 11 20 15L20 26L31 6Q37 3 37 10L33 22L41 11Q47 9 47 15L35 43L25 56Q12 52 11 40Z" fill="#ffa131"/>
    <path d="M26 52Q20 47 23 36L29 20Q32 14 36 19L33 32L49 9Q54 6 55 12L45 30L61 11Q67 9 67 15L52 36L68 20Q74 18 74 24L57 43L71 34Q78 33 76 40L58 56Q42 69 26 52Z" fill="#ffe079"/>
    <path d="M40 39Q49 44 43 51M8 29L3 25M13 10L9 5M65 57L71 61M77 49L83 51" fill="none"/>`],
  ['Space','Meow','#ff93b1',`
    <path d="M12 36Q10 20 16 10Q21 7 32 18Q44 15 56 18Q69 7 73 11Q78 20 76 36Q83 60 44 61Q5 60 12 36Z" fill="#ff9f35"/>
    <path d="M15 29L18 15L27 22ZM62 22L70 15L72 29Z" fill="#fb7d75" stroke-width="1.7"/>
    <path d="M34 19L37 26M44 18V26M54 19L51 26" stroke="#bd5620" stroke-width="4"/>
    <ellipse cx="44" cy="49" rx="21" ry="10" stroke="none" fill="#fff6d7"/>
    <path d="M23 37Q28 31 33 37M55 37Q60 31 65 37M36 44Q38 50 44 44Q50 50 52 44M6 40L16 42M7 49L16 47M72 42L82 40M72 47L81 50" fill="none"/>
    <path d="M40 41L44 45 48 41Z"/><path d="M36 48Q44 62 52 48L44 46Z" fill="#f4465a" stroke-width="2"/>`]
];
const shortcuts = new Map();
pads.forEach(([binding],id) => {
  const melodic = binding.length === 10;
  const keys = melodic ? [...binding] : [binding];
  keys.forEach((key, index) => shortcuts.set(key, {id, degree: melodic ? index : undefined}));
});

function padDisplay(kit, theme, i) {
  const [binding,,,original] = pads[i];
  const range = binding.length === 10 ? binding[0]+'–'+binding.at(-1) : binding;
  const name = theme.labels[i];
  const spoken = kit==='mexico' && i<2 ? 'Vihuela '+(i?'upstroke':'downstroke') : name;
  const icon = theme.icons?.[i];
  const drawing = icon ? '<g stroke-width="10">'+icon+'</g>' :
    (theme.fur ? original.replace('#ff9f35',theme.fur).replace('#bd5620',theme.stripe) : original);
  return {range, name, spoken, label:spoken+' ('+range+')', drawing};
}

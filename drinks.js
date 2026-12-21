// The support link is shared. Swap its illustrated drink with the stage.
const drinks = {
  india: {
    label: 'Buy me a chai',
    icon: `<path d="M15 11Q11 8 15 4M24 10C19 6 26 5 24 2M33 11Q29 8 33 4"/>
      <path d="M7 19Q8 32 15 43Q24 46 33 43Q40 32 41 19Z" fill="#ed7c41"/>
      <path d="M32 23Q31 33 25 43L32 42Q37 34 39 22Z" stroke="none" fill="#bf5029"/>
      <path d="M10 28Q24 33 38 28L36 34Q24 39 12 34Z" fill="#ffdf8c" stroke-width="2"/>
      <ellipse cx="24" cy="19" rx="19" ry="5" fill="#ffbd76"/>
      <ellipse cx="24" cy="20" rx="14" ry="2.8" fill="#a64f20" stroke="none"/>
      <path d="M14 19l6-1" stroke="#ffdf9b" stroke-width="2"/>`
  },
  china: {
    label: 'Buy me a jasmine tea',
    icon: `<path d="M13 11q-4-3 0-8m21 9q-4-3 0-8" fill="none"/>
      <path d="M5 38h38l-8 5H13Z" fill="#64cbba"/>
      <path d="M4 18h40Q39 33 32 35v3H16v-3Q9 32 4 18Z" fill="#fffbed"/>
      <path d="M5 18q4-7 16-7l-2-5h10l-2 5q12 0 16 7Z" fill="#7ee0c5"/>
      <path d="M9 23q15 3 30 0" fill="none" stroke="#02958c"/>
      <path d="M24 22c5-6 10 1 5 5 1 6-7 7-8 3-7 0-6-10 3-8Z" fill="#ff8d9e" stroke-width="1.8"/>
      <circle cx="24" cy="26" r="2" fill="#ffe091" stroke="none"/>`
  },
  mexico: {
    label: 'Buy me a horchata',
    icon: `<path d="m9 15 3 28h23l4-28Z" fill="#ffebc8"/>
      <path d="M31 18l-3 23h6l3-23Z" fill="#edbf89" stroke="none"/>
      <ellipse cx="24" cy="15" rx="15" ry="5" fill="#d8975b"/>
      <path d="m23 16 9-14 5 3-9 12Z" fill="#dc7733"/>
      <path d="m11 14 4-8 9 5-3 7Z" fill="#fff9f0" stroke-width="2"/>
      <path d="m15 25 6 4-3 6m12-11-3 5 4 3" fill="none" stroke="#d39457" stroke-width="2"/>
      <path d="M16 24l1 12" stroke="#fff"/>`
  },
  nigeria: {
    label: 'Buy me a zobo',
    icon: `<path d="m28 18 5-14h9" fill="none" stroke-width="5"/>
      <path d="m28 18 5-14h9" fill="none" stroke="#9ef5b1" stroke-width="2"/>
      <path d="M8 15h31l-3 26q-11 6-25 0Z" fill="#b62552"/>
      <path d="M10 17q12 6 27 0L35 30Q17 34 11 38Z" fill="#f34468" stroke="none"/>
      <circle cx="12" cy="13" r="9" fill="#ffb223"/>
      <path d="m12 7 1 11m-6-7 10 4M9 17l7-8" stroke="#fff4a3" stroke-width="2"/>
      <path d="m20 13 8-4 4 8-8 4Zm4 14 6-3 3 6-6 3Z" fill="#ffadc2" stroke-width="2"/>
      <path d="m15 26 1 9" stroke="#fff"/>`
  },
  ireland: {
    label: 'Buy me a pint of stout',
    icon: `<path d="M8 9H40C40 22 34 26 35 43Q24 47 13 43C14 26 8 22 8 9Z" fill="#352027"/>
      <path d="M12 15Q14 20 16 33" stroke="#9e5837" stroke-width="3"/>
      <path d="M8 14Q6 13 7 9Q6 4 13 5Q18 0 25 4Q31 1 35 5Q43 4 40 14Q24 18 8 14Z" fill="#fff8db"/>
      <path d="M24 27C14 20 29 15 26 25C35 18 36 33 26 29Q27 33 31 35L28 37Q24 34 24 30C16 40 11 24 24 27Z" fill="#7be084" stroke="none"/>
      <path d="M14 40Q24 43 34 40" stroke="#fff4c2" stroke-width="2.5"/>`
  },
  korea: {
    label: 'Buy me banana milk',
    icon: `<path d="M13 8h22v6l6 13-5 15q-12 4-24 0L7 27l6-13Z" fill="#ffe478"/>
      <path d="M34 13l5 14-4 14-7 1 5-16-4-13Z" stroke="none" fill="#fcb62e"/>
      <rect x="10" y="4" width="28" height="7" rx="3" fill="#6bde92"/>
      <path d="M8 27h32M10 36h27" stroke-width="2"/>
      <path d="M25 18q3-5 7 0 2 14-14 16l-3-4q12-3 10-12Z" fill="#fff5b6" stroke-width="2"/>
      <path d="m25 18-2-3" fill="none" stroke-width="2"/>`
  }
};

function showDrink(country) {
  const {label, icon} = drinks[country];
  byId('drink-icon').innerHTML = icon;
  byId('drink-label').textContent = label;
}

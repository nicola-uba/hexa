// "act" è ciò che apre l'edificio; exits: [x, y, mappa, x di arrivo, y di arrivo]; spots: dove si fermano i rivali, uno a testa
function grid(w, h, base, border, rects) {
  const m = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x === 0 || y === 0 || x === w - 1 || y === h - 1 ? border : base));
  for (const [c, x, y, a, b] of rects) for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) m[j][i] = c;
  return m;
}
const house = (x, y, w, h, roof, dark, name, act) => ({ x, y, w, h, roof, dark, name, act });
export const MAPS = {
  vesperia: {
    name: 'Vesperia', fill: 'T', path: ',',
    cells: grid(24, 23, '.', 'T', [
      [',', 2, 7, 22, 2], [',', 11, 7, 2, 11], [',', 7, 17, 10, 3], ['=', 6, 17, 1, 4], ['=', 17, 17, 1, 4], ['=', 7, 20, 10, 1], ['T', 1, 17, 4, 5], ['T', 19, 18, 4, 4], ['f', 18, 17, 4, 1], [',', 3, 13, 18, 1], ['w', 17, 14, 5, 3], ['f', 2, 9, 3, 1], ['f', 15, 10, 5, 1], ['f', 7, 15, 3, 1],
      ['T', 1, 1, 1, 5], ['T', 7, 2, 1, 3], ['T', 15, 2, 1, 3], ['T', 9, 11, 1, 1], ['T', 1, 15, 3, 2], ['o', 13, 9, 1, 1], ['T', 22, 10, 1, 3],
    ]),
    houses: [
      house(2, 3, 5, 4, '#4a86c5', '#33629a', 'Negozio', 'shop'), house(9, 3, 5, 4, '#d9583f', '#a93c30', 'Mercato', 'market'),
      house(17, 3, 5, 4, '#e0a93a', '#b07c22', 'Arena', 'arena'), house(3, 10, 5, 3, '#8a63bd', '#664493', 'Informazioni', 'info'),
    ],
    npcs: [{ who: 'Ada', x: 9, y: 9, dir: 'down' }, { who: 'Teo', x: 20, y: 9, dir: 'right' }, { who: 'Berta', x: 14, y: 18, dir: 'left' }, { who: 'Manichino', x: 9, y: 18, dir: 'down' }],
    spots: [[15, 9], [18, 11], [11, 15], [6, 14], [15, 15]], exits: [[23, 7, 'rossa', 1, 8], [23, 8, 'rossa', 1, 9]],
  },
  rossa: {
    name: 'Zona Rossa', fill: '#', path: 's', mobs: [0, 1, 2],
    cells: grid(26, 18, 's', '#', [
      ['r', 4, 2, 7, 5], ['r', 5, 11, 6, 5], ['r', 14, 4, 5, 4], ['r', 15, 11, 6, 4],
      ['#', 12, 1, 1, 6], ['#', 12, 11, 1, 6], ['#', 7, 9, 2, 1], ['#', 20, 2, 1, 5], ['#', 20, 7, 3, 1], ['#', 17, 9, 2, 1], ['#', 2, 13, 2, 1],
    ]),
    houses: [], npcs: [{ who: 'Rocco', x: 13, y: 9, dir: 'left' }],
    boss: [22, 3, 'Ruggigante'], chest: [11, 15], spots: [[3, 15], [13, 3], [22, 14], [9, 8], [19, 10]],
    exits: [[0, 8, 'vesperia', 22, 7], [0, 9, 'vesperia', 22, 8], [25, 8, 'runara', 1, 7], [25, 9, 'runara', 1, 8]],
  },
  runara: {
    name: 'Runara', fill: 'T', path: ',',
    cells: grid(22, 16, '.', 'T', [
      [',', 1, 7, 20, 2], [',', 10, 7, 2, 8], ['w', 15, 11, 4, 2], ['f', 3, 11, 5, 1], ['f', 13, 13, 3, 1], ['f', 1, 6, 2, 1], ['o', 13, 10, 1, 1],
      ['T', 1, 1, 1, 4], ['T', 11, 1, 1, 3], ['T', 20, 2, 1, 3], ['T', 2, 13, 1, 2], ['T', 8, 12, 1, 2],
    ]),
    houses: [house(3, 2, 6, 5, '#7d58b5', '#573a87', 'Bottega delle Magie', 'magic'), house(13, 3, 5, 4, '#3f9a6d', '#2c7350', 'Erboristeria', 'shop')],
    npcs: [{ who: 'Olmo', x: 7, y: 10, dir: 'right' }, { who: 'Sibilla', x: 11, y: 5, dir: 'down' }],
    spots: [[4, 10], [18, 9], [13, 12], [5, 13], [19, 13]],
    exits: [[0, 7, 'rossa', 24, 8], [0, 8, 'rossa', 24, 9], [10, 15, 'bosco', 10, 1], [11, 15, 'bosco', 11, 1], [21, 7, 'valfioca', 1, 7], [21, 8, 'valfioca', 1, 8]],
  },
  bosco: {
    name: 'Bosco Sussurro', fill: 'T', path: ',', mobs: [3, 4, 5],
    cells: grid(24, 20, '.', 'T', [
      [',', 10, 1, 2, 13], [',', 10, 12, 13, 2], ['e', 2, 3, 6, 6], ['e', 14, 3, 7, 6], ['e', 3, 12, 5, 6], ['e', 13, 15, 8, 3],
      ['T', 8, 2, 1, 5], ['T', 13, 1, 1, 6], ['T', 4, 10, 4, 1], ['T', 14, 10, 6, 1], ['T', 9, 16, 2, 3], ['T', 21, 3, 1, 4], ['f', 12, 9, 2, 2], ['w', 4, 5, 2, 2],
    ]),
    houses: [], npcs: [{ who: 'Erica', x: 9, y: 14, dir: 'right' }], chest: [2, 17],
    spots: [[9, 8], [16, 11], [2, 10], [21, 14], [12, 17]],
    exits: [[10, 0, 'runara', 10, 14], [11, 0, 'runara', 11, 14], [23, 12, 'porto', 1, 8], [23, 13, 'porto', 1, 9], [0, 10, 'grotta', 24, 14], [0, 11, 'grotta', 24, 15]],
  },
  porto: {
    name: 'Portobruma', fill: 'w', path: ',',
    cells: grid(22, 16, ',', 'w', [
      ['T', 0, 0, 1, 16], ['T', 0, 0, 20, 1], ['.', 1, 1, 18, 6], ['w', 19, 1, 2, 9], ['w', 19, 12, 2, 3], ['w', 1, 13, 20, 2], [',', 9, 13, 2, 2], ['T', 16, 2, 1, 3], ['f', 2, 1, 6, 1], ['o', 9, 10, 1, 1],
    ]),
    houses: [house(3, 3, 5, 4, '#d9583f', '#a93c30', 'Sala dei Dadi', 'dice'), house(10, 3, 5, 4, '#4a86c5', '#33629a', 'Emporio', 'shop')],
    npcs: [{ who: 'Nina', x: 7, y: 9, dir: 'down' }, { who: 'Gaspare', x: 14, y: 9, dir: 'left' }],
    boss: [20, 10, 'Capitan Mareggia'], chest: [18, 1], spots: [[3, 11], [6, 11], [12, 11], [16, 7], [17, 11]],
    exits: [[0, 8, 'bosco', 22, 12], [0, 9, 'bosco', 22, 13]],
  },
  grotta: {
    name: 'Grotta Risonante', fill: '#', path: 's', mobs: [6, 7, 8],
    cells: grid(26, 18, 's', '#', [
      ['r', 14, 11, 6, 5], ['r', 14, 2, 6, 5], ['r', 2, 11, 7, 5], ['w', 4, 4, 6, 4],
      ['#', 21, 10, 1, 4], ['#', 17, 8, 7, 1], ['#', 11, 9, 1, 8], ['#', 12, 1, 1, 5], ['#', 1, 1, 2, 2], ['#', 5, 9, 3, 1], ['#', 23, 1, 2, 2], ['#', 9, 14, 2, 1],
    ]),
    houses: [], npcs: [{ who: 'Selce', x: 22, y: 12, dir: 'down' }, { who: 'Fosco', x: 7, y: 3, dir: 'down' }], chest: [10, 15],
    spots: [[13, 15], [15, 9], [10, 2], [2, 8], [21, 4]],
    exits: [[25, 14, 'bosco', 1, 10], [25, 15, 'bosco', 1, 11]],
  },
  valfioca: {
    name: 'Valfioca', fill: 'T', path: ',',
    cells: grid(21, 16, '.', 'T', [
      [',', 1, 7, 18, 2], [',', 9, 3, 2, 11], [',', 4, 11, 14, 1], ['f', 2, 13, 5, 1], ['f', 12, 13, 6, 1], ['f', 11, 9, 2, 1],
      ['T', 1, 12, 1, 1], ['T', 1, 1, 1, 4], ['T', 8, 1, 1, 2], ['T', 19, 1, 1, 5], ['T', 18, 9, 2, 1],
    ]),
    houses: [house(2, 2, 5, 4, '#6f8fae', '#506d8a', 'Casa', 'home'), house(12, 2, 5, 4, '#a98bb0', '#80658a', 'Casa', 'home'), house(3, 8, 5, 3, '#7fa39a', '#5c7d75', 'Casa', 'home')],
    npcs: [{ who: 'Tilde', x: 8, y: 6, dir: 'down' }, { who: 'Pino', x: 14, y: 9, dir: 'left' }, { who: 'Bea', x: 11, y: 5, dir: 'left' }, { who: 'Elia', x: 6, y: 12, dir: 'right' }, { who: 'Ivo', x: 16, y: 12, dir: 'left' }],
    spots: [[18, 6], [8, 13], [11, 12], [2, 9], [17, 9]], exits: [[0, 7, 'runara', 20, 7], [0, 8, 'runara', 20, 8]],
  },
  isola: {
    name: 'Isola Tascabile', fill: 'w', path: ',', mobs: [0, 1, 2, 3, 4, 5],
    cells: grid(16, 13, ',', 'w', [
      ['w', 1, 1, 2, 2], ['w', 13, 1, 2, 2], ['w', 1, 10, 3, 2], ['w', 12, 10, 3, 2], ['.', 3, 2, 10, 7], ['e', 3, 3, 4, 3], ['f', 8, 7, 4, 1], ['f', 3, 7, 2, 1], ['T', 12, 2, 1, 4], ['T', 7, 2, 1, 2], [',', 8, 0, 2, 2],
    ]),
    houses: [], npcs: [{ who: 'Lia', x: 9, y: 5, dir: 'down' }], chest: [11, 2], spots: [], exits: [[8, 0, 'porto', 9, 14], [9, 0, 'porto', 10, 14]],
  },
};
// L'isola segreta si raggiunge dal molo sud di Portobruma, ma solo dopo averla scoperta.
const LAND_EXITS = MAPS.porto.exits;
export const openIsle = on => { MAPS.porto.exits = on ? [...LAND_EXITS, [9, 15, 'isola', 8, 1], [10, 15, 'isola', 9, 1]] : LAND_EXITS; };

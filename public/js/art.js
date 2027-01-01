// Mondo, case e personaggi. Le misure sono in unità di mappa (una casella = 16), i fogli si disegnano K volte più grandi.
import { INK, pen } from './pen.js';
import { MOB_ART } from './mobs.js';
export const T = 16, K = 6;
const W = '#ffffff', SHADE = '#1d244033';
const sheets = new Map();
// Disegna una volta sola e riusa il foglio.
function sheet(key, w, h, k, fn, ink = .75) {
  if (!sheets.has(key)) { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); fn(pen(g, ink)); sheets.set(key, c); }
  return sheets.get(key);
}
const noise = (x, y, n = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };

/* ---------- personaggi, foglio 20x28 con i piedi a y=26 ---------- */
const who = (hair, style, skin, top, bottom, accent, more = {}) => ({ hair, style, skin, top, bottom, accent, ...more });
export const PEOPLE = {
  me: who('#d4502f', 'spiky', '#f8cfa6', '#1f9a8f', '#3b4676', '#ffd766', { pack: '#a8693f' }),
  me2: who('#d4502f', 'spiky', '#f8cfa6', '#f2b632', '#4a3585', '#e4493f', { pack: '#7a5bc4' }),
  Lia: who('#8fd0ef', 'long', '#f3d3bb', '#f7fbff', '#4a90d9', '#f2b632', { robe: true, hat: 'hood', hatColor: '#2f9f98' }),
  Zero: who('#eef1f8', 'spiky', '#f3d3bb', '#30365f', '#22274a', '#e4493f'),
  Kira: who('#7a4bb0', 'long', '#f8d2b4', '#f08a4b', '#7a3a5c', '#ffe9b0', { robe: true }),
  Volt: who('#ffd23f', 'up', '#d99a68', '#3f7fd6', '#2b3358', '#ffffff'),
  Mira: who('#2f9f98', 'bob', '#f8d2b4', '#7a5bc4', '#4a3585', '#f7a8bd', { robe: true, hat: 'witch', hatColor: '#5a3f9e' }),
  Brando: who('#3a2f3d', 'short', '#e0a87c', '#b8392f', '#3a3548', '#c3ccdf', { beard: '#3a2f3d', hat: 'band', hatColor: '#f2b632' }),
  'Capitan Mareggia': who('#22305e', 'long', '#d99a68', '#c93a35', '#2b3358', '#f2b632', { beard: '#22305e', hat: 'captain', hatColor: '#2b3a70', robe: true }),
  Rocco: who('#6b4630', 'short', '#e8b48c', '#8a6a4a', '#4a4055', '#e4493f', { hat: 'helmet', hatColor: '#f2b632', beard: '#6b4630' }),
  Olmo: who('#f1f3f8', 'long', '#f3d3bb', '#4aa35c', '#35804a', '#a8693f', { beard: '#f1f3f8', robe: true }),
  Sibilla: who('#c9b6f0', 'long', '#9a6242', '#3f3a78', '#2c2858', '#8fd0ef', { robe: true, hat: 'hood', hatColor: '#4a4490' }),
  Erica: who('#e88aa6', 'braids', '#f8d2b4', '#f0a04b', '#a85a3a', '#ffffff', { robe: true }),
  Nina: who('#f08a3a', 'tail', '#f8cfa6', '#f7fbff', '#33519c', '#33519c'),
  Gaspare: who('#6d7390', 'short', '#9a6242', '#5aa7e0', '#33519c', '#f2b632', { beard: '#6d7390', hat: 'band', hatColor: '#e4493f' }),
  Ada: who('#c9cde0', 'bun', '#f3d3bb', '#b04a78', '#6d2f55', '#f1dcc0', { robe: true }),
  Berta: who('#a8482f', 'tail', '#c98f68', '#d9443f', '#30365f', '#f7fbff', { hat: 'band', hatColor: '#f7fbff' }),
  Selce: who('#e4593f', 'braids', '#d99a68', '#7a5bc4', '#3a3548', '#7fe0d0', { hat: 'helmet', hatColor: '#7fe0d0', pack: '#8a6a4a' }),
  Fosco: who('#d8dcec', 'long', '#c98f68', '#3a3548', '#22274a', '#9af0d8', { beard: '#d8dcec', robe: true, hat: 'hood', hatColor: '#4a4270' }),
  Tilde: who('#c9785a', 'bun', '#f6dcd2', '#d98a9a', '#8a5a78', '#ffe9b0', { robe: true }),
  Pino: who('#5a4632', 'spiky', '#e8ddc4', '#7fa36c', '#4a4a5a', '#e4c04a'),
  Bea: who('#30365f', 'tail', '#e6d6d0', '#5a8fc0', '#3a4a78', '#f7a8bd', { hat: 'band', hatColor: '#f7fbff' }),
  Elia: who('#a8693f', 'short', '#e8dcc8', '#c9a24a', '#5a4632', '#ffffff'),
  Ivo: who('#f1f3f8', 'short', '#e2d2c4', '#8a7fae', '#4a4660', '#c3ccdf', { beard: '#f1f3f8' }),
  Teo: who('#7a4a32', 'bob', '#b97a50', '#6cb06a', '#5a4632', '#ffe9b0', { hat: 'beret', hatColor: '#e4493f' }),
};
// Il guardaroba: ogni voce è [campo, nome, scelte], ogni scelta [nome, valore].
const FABRIC = [['Verde acqua', '#1f9a8f'], ['Rosso', '#d9443f'], ['Arancio', '#f08a3a'], ['Oro', '#f2b632'], ['Verde', '#4aa35c'], ['Blu', '#3f7fd6'], ['Viola', '#7a5bc4'], ['Rosa', '#ee93a6'], ['Bianco', '#f7fbff'], ['Notte', '#30365f']];
export const WARDROBE = [
  ['style', 'Capelli', [['Spettinati', 'spiky'], ['A punta', 'up'], ['Corti', 'short'], ['Lunghi', 'long'], ['Caschetto', 'bob'], ['Trecce', 'braids'], ['Coda', 'tail'], ['Chignon', 'bun']]],
  ['hair', 'Colore', [['Ramati', '#d4502f'], ['Neri', '#2a2a3d'], ['Castani', '#7a4a32'], ['Biondi', '#ffd23f'], ['Argento', '#eef1f8'], ['Blu', '#3f6fd6'], ['Verdi', '#2f9f78'], ['Viola', '#7a4bb0'], ['Rosa', '#e88aa6']]],
  ['skin', 'Pelle', [['Chiara', '#f8cfa6'], ['Rosata', '#f3d3bb'], ['Ambrata', '#e0a87c'], ['Bruna', '#b97a50'], ['Scura', '#8a5538'], ['Molto scura', '#5e3a2a']]],
  ['robe', 'Abito', [['Corto', false], ['Lungo', true]]],
  ['top', 'Maglia', FABRIC], ['bottom', 'Pantaloni', [['Indaco', '#3b4676'], ['Prugna', '#4a3585'], ['Marrone', '#5a4632'], ['Grigio', '#4a4a5a'], ['Bosco', '#35804a'], ['Mattone', '#a85a3a']]],
  ['hat', 'Cappello', [['Nessuno', undefined], ['Berretto', 'beret'], ['Fascia', 'band'], ['Cappuccio', 'hood'], ['Da strega', 'witch'], ['Elmetto', 'helmet'], ['Da capitano', 'captain']]], ['hatColor', 'Colore cappello', FABRIC],
];
const MINE = { ...PEOPLE.me }, GOLD = { ...PEOPLE.me2 }; delete PEOPLE.me2;
// Veste il personaggio di chi gioca: gold è l'abito regalato da Teo, look le scelte fatte allo specchio (indici del guardaroba).
export function dress(look, gold) {
  PEOPLE.me = { ...MINE, ...gold && GOLD, hatColor: FABRIC[0][1], ...Object.fromEntries(WARDROBE.flatMap(([k, , L]) => L[look[k]] ? [[k, L[look[k]][1]]] : [])) };
  for (const k of sheets.keys()) if (k.startsWith('me')) sheets.delete(k);
}
const FRINGE = {
  spiky: 'M4 10.5 2.2 7.2 4.2 7 3.4 3.6 6.2 4.4 7-.2 9.8 2.4 12.6-.6 13.4 3 16.6 2.6 15.8 5.8 18 7 16 10.5 14.8 8.2 13.3 9.3 12.2 7 10 9.6 8.6 7.4 6.7 9.6 5.4 8.2Z',
  up: 'M4.2 10.5 3 6 4.8 6.2 4 .6 7.2 2.6 8.6-2.6 11.2 1.2 14.6-2 14.6 2.8 17.4 1.6 15.6 6.4 17 6.6 15.8 10.5 14.6 7.6 10 6.4 5.6 7.8Z',
  cap: 'M4 10.8Q2.8 2.8 10 2.8t6 8Q15.2 7.8 13 7 9.8 9.3 6 8 4.6 8.8 4 10.8Z',
};
const BACK = { spiky: 'M4 12 1.8 8.6 3.8 8 2.6 4.2 5.8 4.6 6.6 0 9.8 2.4 12.8-.4 13.8 3.2 17 3 16.2 6.6 18.4 8 16 12 13.6 14.6 12.6 13.2 10 15.2 7.6 13.2 6.4 14.6Z', up: 'M4 12 3 6 4.8 6.2 4 .6 7.2 2.6 8.6-2.6 11.2 1.2 14.6-2 14.6 2.8 17.4 1.6 15.6 6.4 17 6.6 16 12q-6 4-12 0Z', cap: 'M4 11Q3 2.8 10 2.8t6 8.2q0 3.6-6 3.6T4 11Z' };
const LEFT = { spiky: 'M4.6 8.6 3.6 5.4 5.8 5.6 6-.2 9 2.2 12.4-.8 13 2.6 16.8 2 15.8 5 18.4 6.8 16 8.8 17.2 12.4 14 12 13 14 11.2 11.4 10.8 8.8 9 9.6 7.6 7.4Z', up: 'M4.6 8.6 5 5.4 4.6.4 8 2.2 10.4-2.6 12 1.4 16-.8 15 3.6 17.6 4.4 15.8 7 16.4 11.6 13.6 13.4 11.2 11.2 10.8 8.4 7.6 7Z', cap: 'M4.6 8.8Q4.6 2.8 10.4 2.8t5.8 7.4q0 4.4-3.4 4.4-1.6-1.4-1.8-5Q8.4 9.6 7.4 7.4 6 8.6 4.6 8.8Z' };
function person(d, p, dir, f) {
  const front = dir === 'down', back = dir === 'up', side = !front && !back, step = f ? (f === 1 ? 1 : -1) : 0, H = p.hair, cut = FRINGE[p.style] ? p.style : 'cap', shoe = '#4a3142';
  // capelli dietro la testa
  if (!back) {
    if (p.style === 'long') d.p(side ? 'M9 4q8 0 7.5 8 .5 6-1 7.5-4 1-5-1.5Z' : 'M3.6 9q0-6.5 6.4-6.5T16.4 9q.6 7 0 10.5-2 1-3.4 0H7q-1.4 1-3.4 0-.6-4 0-10.5Z', H);
    if (p.style === 'bob') d.p(side ? 'M9 4q8 0 7.4 7 0 4-1 4.6H10Z' : 'M3.4 9.5q0-7 6.6-7t6.6 7v5q-1.6 1.3-3.4.6H6.8q-1.8.7-3.4-.6Z', H);
    if (p.style === 'braids') side ? d.blob([[14.8, 12.5, 1.8], [15.2, 15.5, 1.6], [15.2, 18, 1.2]], H) : [3.6, 16.4].forEach(x => d.blob([[x, 12.5, 1.8], [x, 15.5, 1.6], [x, 18, 1.2]], H));
    if (p.style === 'tail') side ? d.p('M14 5q6-2 5.5 4T17 15q.5-5-3-6Z', H) : d.p('M13 3q6-2 6 3.5T17.5 14q-.5-6-4.5-8Z', H);
  }
  // gambe
  const leg = (x, up) => { d.r(x, 20 - up, 2.9, 5, 1, p.bottom); d.r(x - (side ? 1 : .3), 23.4 - up, side ? 4 : 3.5, 2.6, 1.2, shoe); };
  if (p.robe && !side) { d.r(6.5, 23.2 - (step > 0 ? .9 : 0), 3.3, 2.7, 1.2, shoe); d.r(10.3, 23.2 - (step < 0 ? .9 : 0), 3.3, 2.7, 1.2, shoe); }
  else if (side) { leg(10.2 + step * 1.6, step > 0 ? .6 : 0); leg(7.8 - step * 1.6, step < 0 ? .6 : 0); }
  else { leg(6.6, step > 0 ? 1.5 : 0); leg(10.5, step < 0 ? 1.5 : 0); }
  // braccia e corpo
  const arm = (x1, x2, y) => { d.t(`M${x1} 16.4Q${(x1 + x2) / 2} 18 ${x2} ${y}`, p.top, 2.1); d.c(x2, y + .5, 1.2, p.skin, .6); };
  if (side) arm(10.8, 11.6 + step * 1.8, 20);
  else { arm(6.8, 4.9, 20 - step * .9); arm(13.2, 15.1, 20 + step * .9); }
  const body = side ? (p.robe ? 'M7.4 15Q10 13.8 12.8 15L14 24Q10 25.2 6.2 24Z' : 'M7.4 15Q10 13.8 12.8 15L13 21.5Q10 22.6 7 21.5Z') : p.robe ? 'M6.4 15.2Q10 13.6 13.6 15.2L15.6 24Q10 25.6 4.4 24Z' : 'M6.4 15.2Q10 13.6 13.6 15.2L14 21.6Q10 23 6 21.6Z';
  d.p(body, p.top); if (!side) d.p(p.robe ? 'M13.6 15.2 15.6 24q-2 .6-4 .8.8-5-.2-10Z' : 'M13.6 15.2 14 21.6q-1.2.5-2.6.7.5-4 0-8Z', SHADE, 0);
  if (p.robe) d.l(side ? 'M6.7 21.6q3.3.9 7 0' : 'M5.2 21.6q4.8 1.2 9.6 0', p.accent, 1.1); else if (!back) d.r(side ? 7.2 : 6.2, 20, side ? 5.8 : 7.6, 1.3, .4, p.accent, .4);
  d.p(body, null);
  if (side) arm(9.8, 8.8 - step * 1.8, 20);
  if (p.pack && back) { d.r(6.8, 15, 6.4, 6.4, 1.8, p.pack); d.l('M7.4 17.6h5.2', INK, .6); d.c(10, 17.8, .7, p.accent, .4); }
  if (p.pack && side) d.r(12, 15, 3.8, 6, 1.5, p.pack);
  d.r(side ? 7 : 6.4, 13.5, side ? 6 : 7.2, 2.5, 1.2, p.accent);
  // testa
  if (!back) {
    if (!side) { d.c(4.3, 10.3, 1.2, p.skin); d.c(15.7, 10.3, 1.2, p.skin); }
    d.e(side ? 9.7 : 10, 9.2, side ? 5.4 : 5.7, 5.3, p.skin);
    if (p.beard) d.p(side ? 'M12.4 9.3Q11 11.8 9 12.3 7 11.7 5 12.7 5 15.9 8.7 15.9 13.2 15 12.4 9.3Z' : 'M4.5 9.8Q5.6 12.1 7.6 12.5 10 11.5 12.4 12.5 14.4 12.1 15.5 9.8 16 16.4 10 16.4T4.5 9.8Z', p.beard);
    (side ? [6.7] : [7.6, 12.4]).forEach(x => { d.e(x, 9.7, 1.05, 1.55, INK, 0); d.e(x, 10.4, .65, .7, '#5a7fd0', 0); d.c(x + .35, 9, .42, W, 0); });
    if (side) d.l('M5.7 12.4q.7.5 1.5.2', INK, .5); else { p.beard ? d.p('M8.7 13.3q1.3 1.5 2.6 0Z', '#8a2f3a', .4) : d.l('M9 12.5q1 .8 2 0', INK, .55); d.e(5.9, 11.7, .9, .55, '#f07f7a88', 0); d.e(14.1, 11.7, .9, .55, '#f07f7a88', 0); }
    d.p(side ? LEFT[cut] : FRINGE[cut], H);
  } else {
    if (p.style === 'long') d.p('M4 9h12q.8 7 .4 10.5-3 1.5-6.4 1.5t-6.4-1.5Q3.2 16 4 9Z', H);
    if (p.style === 'braids') [4.4, 15.6].forEach(x => d.blob([[x, 13, 1.8], [x, 16, 1.6], [x, 18.5, 1.2]], H));
    d.p(BACK[cut], H); if (p.style === 'tail') d.p('M8 5q2-2 4 0 2 5 0 11-2 2-3 0Q7 10 8 5Z', H);
    d.l('M7.5 10q.5 2 1.5 3M12.5 10q-.5 2-1.5 3', SHADE, .8);
  }
  if (p.style === 'bun') d.c(side ? 13 : 10, 2, 2.5, H);
  if (cut === 'cap' && !p.hat) d.l(side ? 'M8.5 4.8q2-1 4-.4' : 'M6.5 5.6q1.5-1.5 3.5-1.5', '#ffffff66', .8);
  const c = p.hatColor;
  if (p.hat === 'witch') { d.e(10, 5.8, 9.4, 2.2, c); d.p('M5 5.4Q8-1 14.5-5q-.5 4 .5 10.4-5 1.6-10 0Z', c); d.l('M5.2 4.4q4.8 1.6 9.6 0', p.accent, 1.3); }
  if (p.hat === 'captain') { d.p('M1.5 6.5Q3-1.5 10-2.5q7 1 8.5 9Q14 3.5 10 3.6 6 3.5 1.5 6.5Z', c); d.l('M3 5.2Q6 2.3 10 2.3t7 2.9', p.accent, .9); if (!back) d.star(10, .2, 1.7, .8, W, .4); }
  if (p.hat === 'helmet') { d.p('M3.8 7Q3.8.5 10 .5T16.2 7Z', c); d.r(2.8, 6, 14.4, 1.8, .9, c); if (!back) d.c(side ? 5 : 10, 3.6, 1.7, W); }
  if (p.hat === 'hood') { d.p(back ? 'M3 15Q2 1 10 1t7 14q-7 3-14 0Z' : side ? 'M5 7Q5 1 11 1t6 14q-3 2-5.5.5Q13 8 5 7Z' : 'M3 15Q2 1 10 1t7 14q-2 1-3 0 2-9-4-9T6 15q-1 1-3 0Z', c); }
  if (p.hat === 'beret') { d.e(11, 3.4, 6.6, 2.8, c, undefined, .12); d.c(11.5, .6, .7, c); }
  if (p.hat === 'band') { if (cut === 'cap') d.p('M4.2 6.4Q4.6.4 10 .4t5.8 6Q10 3.4 4.2 6.4Z', H); d.p('M4 7.4Q10 4.6 16 7.4L16.2 5.2Q10 2 3.8 5.2Z', c); if (back || side) d.p(side ? 'M16 6l3 1.5-2.6 1Z' : 'M10 6l3.5 3-2.5.5L10 7 8 9.5 6.5 9Z', c); }
}
const FLIP = fn => d => { d.g.translate(20, 0); d.g.scale(-1, 1); fn(d); };
export function personSheet(name, dir, f = 0, k = K) {
  const p = PEOPLE[name], draw = d => { d.g.translate(0, 5); person(d, p, dir === 'right' ? 'left' : dir, f); };
  return sheet(`${name} ${dir}${f}${k}`, 20, 33, k, dir === 'right' ? FLIP(draw) : draw);
}
export const mobSheet = (name, k) => sheet(name + k, 72, 72, k, d => { d.g.translate(4, 6); MOB_ART[name](d); }, 1.9);

/* ---------- oggetti ---------- */
// Il segno sopra la testa di chi è malato.
export const ailing = () => sheet('ailing', 10, 10, K, d => { d.c(5, 5, 4, W, .8); d.l('M5 2.8v4.4M2.8 5h4.4', '#e4493f', 1.6); });
const tree = (d, v) => {
  d.e(14, 30.5, 9, 2.6, SHADE, 0); d.p('M11.8 31q1-4 .4-9h3.6q-.6 5 .4 9Z', '#8a5a3c');
  d.blob([[14, 10, 7.5], [7.5, 16, 6], [20.5, 16, 6], [14, 18.5, 7]], v ? '#3f9a5f' : '#4bae62');
  d.g.save(); d.g.globalAlpha = .55; [[17, 21, 4.5], [22.5, 18.5, 3], [10, 21.5, 3]].forEach(([x, y, r]) => d.c(x, y, r, '#2f7d55', 0)); d.g.restore();
  [[11.5, 7.5, 3.6], [6, 14, 2.4], [18, 12, 2]].forEach(([x, y, r]) => d.c(x, y, r, v ? '#6cc27c' : '#86d57c', 0)); d.l('M10 16q1.5 1.5 3 0M17 17q1.5 1.5 3 0M13 11q1.5 1.5 3 0', '#2a6b4a', .7);
};
const pine = d => {
  d.e(14, 30.5, 8, 2.4, SHADE, 0); d.r(12.2, 25, 3.6, 6, 1, '#7a4e36');
  [['M14 9 24.5 26q-10.5 4-21 0Z', '#2f8259'], ['M14 3 22.5 18.5q-8.5 3.5-17 0Z', '#3b9667'], ['M14-3 20 10.5q-6 3-12 0Z', '#4bae74']].forEach(([p, c]) => { d.p(p, c); }); d.l('M12 1 9.5 7M11.5 10l-3 5M10.5 18l-3.5 5', '#9be0a8', 1);
};
const rock = (d, v, [base, dark, lit, crack] = ['#d9794f', '#ad5140', '#f5b07f', '#8a3f38']) => {
  d.e(14, 30, 11, 2.6, SHADE, 0); const s = v ? 'M3 30 4.5 19 10 11 18 9 24 17 25 30Q14 33 3 30Z' : 'M3 30 3.5 21 8 15 15 12 22 16 25 23 25 30Q14 33 3 30Z';
  d.p(s, base); d.p(v ? 'M18 9 24 17 25 30q-5 1.5-9 1.6Q20 20 18 9Z' : 'M22 16 25 23 25 30q-5 1.5-9 1.6 5-7 6-15.6Z', dark, 0); d.p(v ? 'M4.5 19 10 11 18 9 13 17Z' : 'M3.5 21 8 15 15 12 14 18Z', lit, 0); d.p(s, null); d.l(v ? 'M10 20l2 4-1 3M19 18l1 4' : 'M9 22l2 3M18 21l-1 4', crack, .8);
};
const CAVE = ['#6d6296', '#4c4374', '#9488bd', '#372f5c'];
const crystal = d => {
  d.e(14, 30, 11, 2.6, SHADE, 0); d.p('M4 30l1-6 5-3h9l4 4 1 5q-10 3-20 0Z', CAVE[0]);
  [['M8 27 4 15 7 11 11 14 12 27Z', '#5fc7d6', 'M7 11 11 14 12 27 9 27Z'], ['M17 27 19 13 23 11 24.5 16 21 27Z', '#8f7be0', 'M23 11 24.5 16 21 27 19.5 27Z'], ['M10 28 9 9 13.5 2 18 9 18 28Z', '#7fe0d0', 'M13.5 2 18 9 18 28 14 28Z']].forEach(([p, c, q]) => { d.p(p, c); d.p(q, '#1d24402e', 0); d.p(p, null); }); d.l('M11.5 10v9M6.5 15l1.5 6', '#ffffffb0', 1.1);
};
// Una fila di foglie (0 dietro, 1 davanti a chi ci cammina), senza contorno alla base così le caselle vicine si fondono.
const LEAF = { r: ['#b93a4b', '#dc5650', '#f58f6c', '#7d2740'], e: ['#348f58', '#4bb064', '#86d67c', '#22674a'], cave: ['#2f6f8c', '#3f9aa6', '#a6f5dc', '#1f4766'] };
const grass = (d, v, kind, row) => {
  const [back, mid, tip, line] = LEAF[kind];
  const [y, col, off] = [[9.5, back, 0], [17, mid, 1.9]][row];
  for (let i = 0; i < 5; i++) { const n = noise(i, v, row), x = 1 + off + i * 3.6, h = 7.5 + n * 3.5, l = (noise(i, v, row + 4) - .5) * 4, leaf = `M${x - 2.1} ${y}Q${x - 2} ${y - h * .6} ${x + l} ${y - h}Q${x + 2.4} ${y - h * .5} ${x + 2.1} ${y}`; d.p(leaf, col, 0); d.l(leaf, line, .55); if (row) d.l(`M${x + l * .5} ${y - h * .35}L${x + l * .85} ${y - h * .75}`, tip, .8); }
};
const fence = (d, l, r) => { d.e(8, 17.5, 7, 1.6, SHADE, 0); if (l || r) [6, 11].forEach(y => d.r(l ? -1 : 6, y, (r ? 17 : 10) - (l ? -1 : 6), 2.6, .8, '#c98f5a')); d.r(5.6, 2.5, 4.8, 15, 1.4, '#a8693f'); d.l('M7 5v9', '#c98f5a', .9); };
const fountain = d => { d.e(12, 21, 11, 4, SHADE, 0); d.p('M1.5 14V18q10.5 7 21 0V14Z', '#b7c2d8'); d.e(12, 14, 10.5, 4.2, '#e2e8f2'); d.e(12, 14, 8.3, 2.9, '#58b7e6'); d.r(10.3, 6, 3.4, 8.5, 1, '#cdd6e6'); d.e(12, 6, 5, 1.9, '#e2e8f2'); d.l('M12 5.5V1M12 1.5Q8 1 7.2 8M12 1.5q4-.5 4.8 6.5', '#ffffff', 1.3); d.l('M6 14.6q1.5.8 3 0M15 15q1.5.8 3 0', W, .7); };
export const chest = () => sheet('chest', 20, 20, K, d => { d.e(10, 17.5, 8, 2, SHADE, 0); d.r(2.5, 9, 15, 8.5, 1.2, '#b06a3c'); d.p('M2.5 10V7.5Q2.5 3 7 3h6q4.5 0 4.5 4.5V10Z', '#d08a4e'); d.l('M5.5 3.5V17M14.5 3.5V17', '#ffd766', 1.6); d.l('M2.5 10h15'); d.r(8.2, 8, 3.6, 4.4, .9, '#ffd766'); d.c(10, 10, .6, INK, 0); });

/* ---------- case ---------- */
const GLYPH = {
  shop: d => { d.p('M3 5H11L12 13H2Z', '#5aa7e0'); d.l('M4.8 6V3.6a2.2 2.2 0 0 1 4.4 0V6', INK, 1.2); }, market: d => { d.c(5, 5.5, 3.5, '#f2b632'); d.c(9, 9, 3.5, '#ffd766'); },
  arena: d => { d.t('M3.5 3.5Q1 7 4.5 8M10.5 3.5Q13 7 9.5 8', '#f2b632', .8); d.p('M3.5 2H10.5Q10.5 8.5 7 9 3.5 8.5 3.5 2Z', '#ffd766'); d.r(5, 10.5, 4, 2, .5, '#d09a35'); d.l('M7 9v1.5'); }, info: d => { d.l('M4.5 5Q4.8 2 7.2 2.2T9.3 5.5Q7 7 7 8.8', '#7a5bc4', 2.2); d.c(7, 12, 1.3, '#7a5bc4', 0); },
  home: d => { d.r(5.4, 2.5, 3.2, 9, 1, '#e4493f'); d.r(2.5, 5.4, 9, 3.2, 1, '#e4493f'); d.r(5.9, 5.9, 2.2, 2.2, 0, '#e4493f', 0); },
  dice: d => { d.turn(.25, () => { d.r(2.5, 2.5, 9, 9, 2, W); [[5, 5], [9, 9], [7, 7]].forEach(([x, y]) => d.c(x, y, .9, '#e4493f', 0)); }, 7, 7); }, magic: d => d.star(7, 7.5, 6, 2.8, '#ffd766'),
};
function house(d, h) {
  const w = h.w * T, H = h.h * T, R = Math.round(H * .56), door = Math.floor(h.w / 2) * T, tall = h.act === 'magic';
  d.g.translate(4, 18); d.p(`M2 ${H - 2}H${w + 6}V${H + 1}Q${w / 2} ${H + 4} -1 ${H + 1}Z`, SHADE, 0);
  if (tall) { d.r(w - 26, -2, 20, R, 1, '#efe6f7'); d.p(`M${w - 30} 2Q${w - 17} -10 ${w - 14} -17 ${w - 13} -9 ${w - 2} 2 ${w - 16} 6 ${w - 30} 2Z`, h.dark); d.star(w - 14, -13, 3, 1.3, '#ffd766', .5); d.e(w - 16, 9, 2.6, 3.4, '#ffd766'); }
  else if (h.act === 'arena') [8, w - 8].forEach(x => { d.l(`M${x} 6V-14`, INK, 1.3); d.p(`M${x} -14l9 3-9 4Z`, '#e4493f'); }); else { d.r(w - 18, -7, 7, 14, 1, '#c98a6a'); d.r(w - 19.5, -9, 10, 3.5, 1, '#e0a886'); }
  // muri
  d.r(3, R - 4, w - 6, H - R + 4, 1, '#fff6e2'); d.p(`M${w - 14} ${R}H${w - 3}V${H}H${w - 10}Z`, '#e9d5b4', 0); d.r(3, H - 5, w - 6, 5, 1, '#a9b2c9'); for (let x = 9; x < w - 6; x += 8) d.l(`M${x} ${H - 5}v5`, INK, .5);
  d.l(`M3 ${R + 3}H${w - 3}`, '#a8693f', 1.8); [4.2, w - 4.2].forEach(x => d.l(`M${x} ${R}V${H - 5}`, '#a8693f', 2)); d.r(3, R - 4, w - 6, H - R + 4, 1, null);
  // tetto con le tegole
  const roof = `M-3 ${R}Q${w * .05} ${R * .62} ${w * .11} 2H${w * .89}Q${w * .95} ${R * .62} ${w + 3} ${R}Q${w / 2} ${R + 5} -3 ${R}Z`; d.p(roof, h.roof); d.g.save(); d.g.clip(new Path2D(roof));
  for (let y = 7, n = 0; y < R + 4; y += 6, n++) for (let x = -6 + (n % 2) * 4; x < w + 8; x += 8) { d.p(`M${x} ${y}q0 5 4 5t4-5`, n % 3 === 1 ? '#ffffff1c' : null, 0); d.l(`M${x} ${y}q0 5 4 5t4-5`, h.dark, 1); }
  d.p(`M${w * .7} 0H${w + 4}V${R + 6}H${w * .82}Z`, SHADE, 0); d.g.restore(); d.p(roof, null); d.r(w * .09, -1, w * .82, 4.5, 2.2, h.dark);
  if (h.act === 'market') for (let i = 0, n = Math.round((w - 6) / 7), s = (w - 6) / n; i < n; i++) d.p(`M${3 + i * s} ${R + 1}h${s}v5q0 ${s / 2} -${s / 2} ${s / 2}t-${s / 2} -${s / 2}Z`, i % 2 ? W : '#ffc24a', .6);
  // porta, finestre, insegna
  d.p(`M${door + 2} ${H}V${H - 11}q0-6 6-6t6 6V${H}Z`, '#8a5233'); d.p(`M${door + 4} ${H - 1}V${H - 10.5}q0-4 4-4t4 4V${H - 1}Z`, '#b8743f', .5); d.c(door + 10.5, H - 6.5, .9, '#ffd766', .4); d.r(door, H - 1.2, 16, 2.4, 1, '#cfd6e4');
  [9, w - 21].forEach(x => { d.r(x, H - 17, 12, 9.5, 1.5, '#ffe9a8'); d.p(`M${x + .4} ${H - 9}l8-7.6h3.4V${H - 13}l-4 5Z`, '#ffffffa0', 0); d.l(`M${x + 6} ${H - 17}v9.5M${x} ${H - 12.5}h12`, INK, .7); d.r(x - 1, H - 8, 14, 2.6, .8, '#4aa35c', .6); [2, 6, 10].forEach((k, i) => d.c(x + k, H - 8.2, 1.3, ['#e4493f', '#ffd766', '#ee93a6'][i], .4)); });
  d.c(w / 2, R * .56, 9, '#fff6e2'); d.g.translate(w / 2 - 7, R * .56 - 7); GLYPH[h.act](d);
}

/* ---------- terreno: un unico foglio per mappa, poi gli oggetti da ordinare in profondità ---------- */
// Colori delle zone di roccia: fondo, chiazze, erba, crepe e sassolini.
const STONE = { 'Zona Rossa': ['#efb27c', '#f6c390', '#e6a26c', '#d58458', '#cf8a58'], 'Grotta Risonante': ['#5a5085', '#645a92', '#504779', '#3f4f7d', '#463d6c'] };
export function paintMap(m) {
  const rows = m.cells.length, cols = m.cells[0].length, c = document.createElement('canvas'); c.width = cols * T * K; c.height = rows * T * K;
  const g = c.getContext('2d'); g.scale(K, K); const d = pen(g, .8), red = STONE[m.name], cave = m.name === 'Grotta Risonante', things = [];
  const kind = (x, y) => { if (m.exits.some(e => e[0] === x && e[1] === y)) return m.path; const k = m.cells[Math.max(0, Math.min(rows - 1, y))][Math.max(0, Math.min(cols - 1, x))]; return red ? (k === 'w' ? k : 's') : 'o='.includes(k) ? (m.cells[y + 1]?.[x] ?? '.') : k; };
  // unisce le caselle uguali: si allarga (o si stringe) solo sui lati liberi e arrotonda solo gli angoli liberi
  const region = (k, grow, fill) => {
    g.fillStyle = fill;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (kind(x, y) === k) {
      const s = (a, b) => kind(x + a, y + b) === k, r = (a, b) => s(a, 0) || s(0, b) ? 0 : 7, [l, u, e, w] = [[-1, 0], [0, -1], [1, 0], [0, 1]].map(([a, b]) => s(a, b) ? .3 : grow);
      g.beginPath(); g.roundRect(x * T - l, y * T - u, T + l + e, T + u + w, [r(-1, -1), r(1, -1), r(1, 1), r(-1, 1)]); g.fill();
    }
  };
  g.fillStyle = red ? red[0] : '#93d67c'; g.fillRect(0, 0, cols * T, rows * T);
  for (let i = 0; i < rows * cols / 5; i++) d.e(noise(i, 1) * cols * T, noise(i, 2) * rows * T, 12 + noise(i, 3) * 22, 6 + noise(i, 4) * 9, red ? red[1 + i % 2] : ['#a5e088', '#86ca72'][i % 2], 0);
  region('e', 1, '#5aa95e'); if (red) { m.cells.forEach((r, y) => r.forEach((k, x) => k === 'r' && d.e(x * T + 8, y * T + 9, 12, 10, red[3], 0))); }
  if (!red) { region(',', 1.8, '#6fae5f'); region(',', .6, '#d9bd84'); region(',', -.6, '#f3e2b3'); }
  region('w', 3.4, cave ? '#7d72a8' : '#e9d9a6'); region('w', 1, INK); region('w', .2, cave ? '#1f5f8f' : '#3f9fdc'); region('w', -2.5, cave ? '#2f8fae' : '#5cb8ea');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const k = m.exits.some(e => e[0] === x && e[1] === y) ? m.path : m.cells[y][x], X = x * T, Y = y * T, n = noise(x, y), v = n > .5 ? 1 : 0, put = (img, w, h, dx, dy, base = 16) => things.push({ img, x: X + dx, y: Y + dy, w, h, base: Y + base });
    if (k === '.' && n > .35) { const a = X + 3 + n * 8, b = Y + 5 + noise(x, y, 3) * 8; d.l(`M${a} ${b}l-1.4-2.8M${a + 1} ${b}l.2-3.4M${a + 2} ${b}l1.5-2.5`, '#5aa85a', .9); }
    if (k === ',' && n > .5) { d.e(X + 3 + n * 9, Y + 4 + noise(x, y, 4) * 9, 1.3, .8, '#dcc48e', 0); d.e(X + 12 - n * 8, Y + 11, .8, .5, '#dcc48e', 0); }
    if (red && k === 's' && n > .8) { const a = X + noise(x, y, 5) * 9, b = Y + 3 + noise(x, y, 6) * 9; noise(x, y, 8) > .5 ? d.l(`M${a} ${b}l3 1.4 2.4-.8 3 1.6`, red[4], .8) : [[0, 0, 1.5], [3.4, 1.2, .9]].forEach(([p, q, r]) => d.e(a + p, b + q, r, r * .7, red[4], 0)); }
    if (k === 'f') for (let i = 0; i < 4; i++) { const a = X + 2.5 + (i % 2) * 7.5 + noise(x, y, i) * 3, b = Y + 3 + (i >> 1) * 7 + noise(y, x, i) * 3, col = ['#ff8fa8', '#ffffff', '#ffd23f', '#b79bf0'][Math.floor(noise(x, y, i + 9) * 4)]; d.l(`M${a} ${b}v3.5`, '#4c9a55', .8); for (let p = 0; p < 5; p++) { const t = p * 1.257; d.c(a + 1.5 * Math.sin(t), b - 1.5 * Math.cos(t), 1.15, col, .25); } d.c(a, b, .9, '#f2a02c', 0); }
    if (k === 'T') m.name === 'Bosco Sussurro' && n > .35 ? put(sheet('pine', 28, 40, K, e => { e.g.translate(0, 6); pine(e); }), 28, 40, -6, -21) : put(sheet('tree' + v, 28, 34, K, e => tree(e, v)), 28, 34, -6, -16.5);
    if (k === '#') put(cave && (n > .84 || x === 20 && y === 8) ? sheet('crystal', 28, 34, K, crystal) : sheet('rock' + v + cave, 28, 34, K, e => rock(e, v, cave ? CAVE : undefined)), 28, 34, -6, -16);
    if (k === '=') { const [l, r] = [-1, 1].map(a => m.cells[y][x + a] === '='); put(sheet(`fence${l}${r}`, 20, 22, K, e => { e.g.translate(2, 2); fence(e, l, r); }), 20, 22, -2, -4); }
    if (k === 'o') put(sheet('fountain', 24, 26, K, fountain), 24, 26, -4, -8);
    if (k === 'r' || k === 'e') { const q = Math.floor(n * 4); for (const row of [0, 1]) put(sheet(`grass${cave ? 'cave' : k}${q}${row}`, 22, 20, K, e => { e.g.translate(2, 2); grass(e, q, cave ? 'cave' : k, row); }), 22, 20, -3, -3, 8 + row * 8); }
  }
  for (const h of m.houses) things.push({ img: sheet(m.name + h.x + h.act, h.w * T + 8, h.h * T + 24, K, d => house(d, h)), x: h.x * T - 4, y: h.y * T - 18, w: h.w * T + 8, h: h.h * T + 24, base: (h.y + h.h) * T });
  const water = []; m.cells.forEach((r, y) => r.forEach((_, x) => kind(x, y) === 'w' && noise(x, y) > .45 && water.push([x * T + 2, y * T + 4 + noise(y, x) * 8, noise(x, y, 7) * 6])));
  return { ground: c, things, water };
}

/* ---------- fondali degli scontri, 240x160 ---------- */
export const backdrop = (map, k) => sheet('scena' + map + k, 240, 160, k, d => {
  const g = d.g, sky = (a, b) => { const q = g.createLinearGradient(0, 0, 0, 80); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 240, 160); }, clouds = c => [[30, 22, 1.3], [120, 14, 1], [200, 30, 1.2]].forEach(([x, y, s]) => d.at(x, y, s, () => [[0, 0, 6], [9, -4, 8], [18, 0, 6], [9, 3, 7]].forEach(([a, b, r]) => d.c(a, b, r, c, 0))));
  if (map === 'rossa') {
    sky('#ff9a6b', '#ffe0a0'); d.c(66, 44, 18, '#fff1c0', 0); clouds('#ffc79a'); d.p('M-4 80V46l12-6h26l6 10 8 30Z', '#d0705a'); d.p('M92 80l8-34 8-6h34l10 8 6 32Z', '#c05e52'); d.p('M182 80l6-42 10-8h50v50Z', '#d0705a'); d.l('M4 56h28M102 52h42M190 46h50M100 62h48M188 60h52', '#9a4147', 1.4);
    d.p('M-4 72q60-8 124-2t124-2V164H-4Z', '#e79a66'); d.p('M-4 100q80-10 248 6V164H-4Z', '#d98252', 0); d.l('M20 92l12 5 4 9M150 96l-10 6M206 118l12-4', '#a8573f', 1.3);
  } else if (map === 'grotta') {
    sky('#2b2450', '#5a5085'); [[24, 40, 30], [96, 30, 38], [170, 36, 34], [226, 44, 28]].forEach(([x, y, r]) => d.c(x, y, r, '#3a3168', 0)); [[10, 26], [40, 14], [74, 30], [112, 12], [146, 26], [184, 16], [222, 32]].forEach(([x, h]) => d.p(`M${x - 10}-4h20L${x} ${h}Z`, '#4c4374', 1.2));
    [[22, 74, 1.1], [120, 70, .8], [226, 76, 1.2]].forEach(([x, y, k]) => d.at(x - 14 * k, y - 28 * k, k, () => crystal(d))); d.p('M-4 76q60-8 124-2t124-2V164H-4Z', '#6d6296'); d.p('M-4 104q80-10 248 6V164H-4Z', '#5a5085', 0); d.l('M24 94l12 4 3 8M150 98l-10 6M208 120l12-4', '#372f5c', 1.3);
  } else if (map === 'bosco') {
    sky('#2f7f6a', '#a8e0a0'); [10, 44, 84, 124, 160, 200, 232].forEach((x, i) => { d.p(`M${x - 6} 84q3-40 0-90h12q-3 50 1 90Z`, i % 2 ? '#3a6a55' : '#4a7a5c', 1.2); }); [[20, 0, 34], [80, -8, 40], [150, -6, 38], [220, 0, 34]].forEach(([x, y, r]) => d.c(x, y, r, '#246a55', 1.4)); ['M60-4 96-4 60 90 14 90Z', 'M150-4 176-4 170 90 132 90Z'].forEach(p => d.p(p, '#f4ffc026', 0));
    d.p('M-4 76q60-8 124-2t124-2V164H-4Z', '#6cbf68'); d.p('M-4 104q80-10 248 6V164H-4Z', '#58ab5e', 0);
  } else {
    sky('#58b6ea', '#d8f3fb'); clouds('#ffffff'); if (map === 'porto') { d.p('M-4 58H244V90H-4Z', '#3f9fdc'); d.l('M20 66h16M90 70h22M180 65h20', W, 1.6); d.p('M196 58h32l-6 8h-20Z', '#8a5233', 1.2); d.p('M212 56V32q14 10 0 20Z', W, 1.2); } else { d.p('M-4 82Q30 40 74 66 110 34 150 64 200 38 244 70V90H-4Z', '#7ccf9a'); }
    d.p('M-4 74q60-8 124-2t124-2V164H-4Z', '#93d67c'); d.p('M-4 104q80-10 248 6V164H-4Z', '#7fc76e', 0);
  }
  [[178, 82, 46, 9], [58, 130, 52, 10]].forEach(([x, y, a, b]) => d.e(x, y, a, b, '#1d244026', 0));
}, 1.2);

/* ---------- il finale ---------- */
// Fili di lanterne sopra la piazza, tesi tra case e alberi, in caselle: [x, y, x, y].
const WIRES = [[4, 6.4, 19, 6.4], [7.6, 10.6, 22.5, 10.6], [4.5, 16.4, 19.5, 17]], BULBS = 13, LAMPS = ['#ffd766', '#ff9a6b', '#f7a8bd', '#8fe0d0'];
const glow = () => sheet('glow', 64, 64, 1, d => { const q = d.g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ff9c3c66'); q.addColorStop(1, '#ffc46a00'); d.g.fillStyle = q; d.g.fillRect(0, 0, 64, 64); });
const SPARKS = ['#ffd766', '#ff7a6b', '#8fe0ff', '#b6f09a', '#f7a8ff', '#ffffff'];
export function feastLights(g, t, cx, cy, still) {
  const bulbs = WIRES.flatMap(([a, b, c, d]) => Array.from({ length: BULBS }, (_, i) => { const k = i / (BULBS - 1); return [(a + (c - a) * k) * T - cx, (b + (d - b) * k) * T - cy + 56 * k * (1 - k)]; }));
  g.fillStyle = '#0b1150a8'; g.fillRect(0, 0, 240, 160);
  g.globalCompositeOperation = 'lighter'; for (const [x, y] of bulbs) g.drawImage(glow(), x - 21, y - 17, 42, 42); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = INK; g.lineWidth = .7; for (let i = 0; i < bulbs.length; i += BULBS) { g.beginPath(); bulbs.slice(i, i + BULBS).forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); }
  bulbs.forEach(([x, y], i) => { g.fillStyle = LAMPS[i % 4]; g.beginPath(); g.ellipse(x, y + 2.4, 1.9, 2.5, 0, 0, 7); g.fill(); g.stroke(); });
  // Tre fuochi alla volta, sfasati; con le animazioni ridotte restano fermi e aperti.
  for (let j = 0; j < 3; j++) {
    const at = still ? 1100 : t + j * 1000, n = Math.floor(at / 3000), k = at % 3000 / 3000, x = 30 + 180 * noise(n, j), y = 22 + 30 * noise(j, n), col = SPARKS[Math.floor(noise(n, j, 3) * 6)];
    if (k < .25) { g.strokeStyle = '#ffe9b0'; g.lineWidth = 1; const h = y + (150 - y) * (1 - k / .25) ** 1.5; g.beginPath(); g.moveTo(x, h); g.lineTo(x, h + 7); g.stroke(); continue; }
    const u = (k - .25) / .75, r = 36 * (1 - (1 - u) ** 3); g.globalAlpha = Math.min(1, 1.8 * (1 - u));
    for (let i = 0; i < 32; i++) { const a = i < 20 ? i * Math.PI / 10 : i * Math.PI / 6, q = i < 20 ? r : r * .5, drop = y + 12 * u * u; g.strokeStyle = i < 20 ? col : '#fff8d0'; g.lineWidth = 2.2 * (1 - u * .6); g.beginPath(); g.moveTo(x + q * (.55 + .4 * u) * Math.cos(a), drop + q * (.55 + .4 * u) * Math.sin(a)); g.lineTo(x + q * Math.cos(a), drop + q * Math.sin(a)); g.stroke(); }
    g.globalAlpha = 1;
  }
}
// La stanza di casa. Fuori dalla finestra il tempo passa a ogni storia: notte, alba, giorno, tramonto.
export const homeRoom = n => sheet('casa' + n, 240, 160, K, d => {
  const g = d.g, [a, b] = [['#1b2250', '#5a5a9a'], ['#ff9a6b', '#ffe0a0'], ['#58b6ea', '#d8f3fb'], ['#6a4fb0', '#ffb27a']][n], sky = g.createLinearGradient(0, 14, 0, 58); sky.addColorStop(0, a); sky.addColorStop(1, b);
  g.fillStyle = '#e9c9a0'; g.fillRect(0, 0, 240, 104); for (let x = 6; x < 240; x += 16) d.l(`M${x} 0V104`, '#dfb88a', 3);
  d.p('M-4 104H244V164H-4Z', '#a8693f'); d.l('M0 118H240M0 136H240M40 104v14M130 104v14M210 104v14M84 118v18M176 118v18', '#8a5233', 1.2); d.e(125, 124, 52, 11, '#3f7f9a'); d.e(125, 124, 43, 8, '#e9dcc0', 0); d.e(125, 124, 37, 6, '#5aa0b8', 0);
  d.r(6, 66, 76, 44, 4, '#8a5233'); d.r(10, 74, 72, 30, 5, '#3f7fd6'); d.r(12, 68, 26, 18, 6, W); d.l('M44 76v27M58 75v28M72 75v28', '#7fb0ee', 2); d.r(2, 56, 9, 56, 3, '#a8693f');
  g.fillStyle = sky; g.fillRect(94, 12, 46, 42); if (n === 0 || n === 3) [[101, 20], [112, 28], [128, 18], [134, 34], [104, 38]].forEach(([x, y]) => d.star(x, y, 2, .7, '#fff8d0', 0, 4)); if (n === 0) d.c(126, 30, 5, '#fff1c0', 0); if (n === 1) d.c(124, 42, 7, '#fff1c0', 0); if (n === 2) d.c(128, 23, 5, '#fff1a0', 0);
  d.p('M94 54V46l8-3 7 4 9-7 8 6 7-3 7 4V54Z', n === 2 ? '#7fb890' : '#3a3f72', 0); d.r(94, 12, 46, 42, 1, null, 3); d.l('M117 12V54M94 33H140', INK, 3); d.l('M94 12h46v42H94ZM117 12V54M94 33H140', '#f7fbff', 1.4); d.p('M90 8h54v5H90Z', '#a8693f'); d.p('M90 13q9 20-2 44l10-2q4-22 2-42Z', '#e4593f'); d.p('M144 13q-9 20 2 44l-10-2q-4-22-2-42Z', '#e4593f');
  d.r(158, 74, 78, 6, 2, '#b8784a'); d.r(162, 80, 6, 34, 1, '#8a5233'); d.r(226, 80, 6, 34, 1, '#8a5233'); d.r(176, 63, 30, 11, 2, '#17614f'); d.l('M180 71h23', W, 2); d.star(191, 66.5, 2.6, 1.1, '#f2b632', 0);
  d.l('M220 73V58', INK, 2); d.p('M212 58l4-12h8l4 12Z', '#ffd766'); d.e(220, 73.5, 6, 1.8, '#c3ccdf'); if (n === 0 || n === 3) d.c(220, 58, 22, '#ffd76633', 0);
}, 1.1);

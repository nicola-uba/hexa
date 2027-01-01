import assert from 'node:assert/strict';
import * as R from './public/js/rules.js';
import * as B from './public/js/battle.js';
import { MAPS, openIsle } from './public/js/maps.js';
import { CARD_ART } from './public/js/cards.js';
import { MOB_ART } from './public/js/mobs.js';
import { PEOPLE, WARDROBE, dress } from './public/js/art.js';
import { START, GUESTS, LINES, EPILOGUE, title } from './public/js/ending.js';
const all = [...Array(R.SLOTS).keys()], rate = (n, f) => Array.from({ length: n }, f);

// ogni carta, mostro e persona ha il suo disegno; nomi unici, una sola origine per ogni casella
const CARDS = R.CARDS.filter(c => c.kind !== 'gone'); for (const c of CARDS) assert(CARD_ART[c.name], c.name);
for (const m of [...R.MOBS, ...Object.values(R.BOSSES)]) assert(MOB_ART[m.name] || PEOPLE[m.name], m.name);
for (const n of [...Object.values(MAPS).flatMap(m => m.npcs.map(n => n.who)), ...R.RIVALS.map(r => r.name)]) assert(PEOPLE[n] || MOB_ART[n], n);
assert.equal(new Set(CARDS.map(c => c.name)).size, CARDS.length); assert.equal(R.CARDS.filter(c => c.kind === 'num').length, R.SLOTS);
const from = [...Object.values(R.SHOPS).flat(), ...R.CONTEST, ...R.CASINO, ...Object.values(R.CHESTS), ...R.QUESTS.map(q => q.gives), ...[...R.MOBS, ...Object.values(R.BOSSES)].map(m => R.id(m.drop))].filter(i => i < R.SLOTS);
assert.deepEqual([...from].sort((a, b) => a - b), all); all.forEach(i => assert(R.howTo(i).length > 10));

// finale: una storia per ogni casella, una battuta per chiunque sia in piazza, e tutti raggiungibili anche se gli invitati arrivano al completo
{
  assert.deepEqual(Object.keys(EPILOGUE).sort(), all.map(i => R.CARDS[i].name).sort()); assert(CARD_ART['Benedizione di Vesperia']);
  const m = MAPS.vesperia, s = R.newGame(), W = m.cells[0].length, at = (x, y) => x + y * W, here = [...m.npcs.map(n => [n.x, n.y]), ...m.spots, ...GUESTS.map(n => [n.x, n.y])], block = new Set(here.map(p => at(...p)));
  assert.equal(block.size, here.length, 'due persone nello stesso posto');
  const wall = (x, y) => !m.cells[y]?.[x] || 'T#wo='.includes(m.cells[y][x]) || m.houses.some(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h), seen = new Set([at(...START)]), todo = [START];
  assert(!block.has(at(...START)) && !wall(...START)); while (todo.length) { const [x, y] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [x + a, y + b], k = at(...p); if (seen.has(k) || block.has(k) || wall(...p)) continue; seen.add(k); todo.push(p); } }
  for (const [x, y] of here) { assert(!wall(x, y), `festa: ${x},${y} nel muro`); assert([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has(at(x + a, y + b))), `festa: ${x},${y} irraggiungibile`); }
  for (const n of GUESTS) { assert(PEOPLE[n.who] || MOB_ART[n.who], n.who); assert(n.line(s)); }
  for (const who of [...m.npcs.map(n => n.who).filter(w => w !== 'Ada'), ...R.RIVALS.map(r => r.name)]) assert(LINES[who]?.(s), who);
  assert.equal(GUESTS.filter(n => n.comes(s)).length, GUESTS.length - R.CURES.length - 1); s.cured = R.CURES.map(q => q.who); s.secrets = ['isola']; assert(GUESTS.every(n => n.comes(s)));
  const plain = title(R.newGame()); assert.notEqual(title(s), plain); s.secrets = R.SECRETS.map(q => q.key); assert.notEqual(title(s), plain);
}

// l'isola segreta è irraggiungibile finché non la si scopre; poi vale come ogni altra mappa
assert(!MAPS.porto.exits.some(e => e[2] === 'isola')); openIsle(true);
// mappe: porte, persone, forzieri, boss, uscite e posti dei rivali sono tutti raggiungibili, e le uscite tornano indietro
for (const [key, m] of Object.entries(MAPS)) {
  const W = m.cells[0].length, H = m.cells.length, exit = (x, y) => m.exits.some(e => e[0] === x && e[1] === y);
  const things = [...m.npcs.map(n => [n.x, n.y]), ...m.spots, ...(m.chest ? [m.chest] : []), ...(m.boss ? [m.boss] : [])], at = (x, y) => x + y * W, block = new Set(things.map(([x, y]) => at(x, y)));
  const wall = (x, y) => (!exit(x, y) && (!m.cells[y]?.[x] || 'T#wo='.includes(m.cells[y][x]))) || m.houses.some(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
  things.forEach(([x, y]) => assert(!wall(x, y), `${key}: qualcosa nel muro a ${x},${y}`)); things.forEach(([x, y]) => assert(!'T#'.includes(m.cells[y + 1]?.[x]), `${key}: ${x},${y} nascosto da un albero o una roccia`)); assert.equal(block.size, things.length, `${key}: due cose nello stesso posto`);
  const [, , , sx, sy] = Object.values(MAPS).flatMap(o => o.exits).find(e => e[2] === key), seen = new Set([at(sx, sy)]), todo = [[sx, sy]];
  while (todo.length) { const [x, y] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [x + a, y + b], k = at(...p); if (p[0] < 0 || p[1] < 0 || p[0] >= W || p[1] >= H || seen.has(k) || block.has(k) || wall(...p)) continue; seen.add(k); todo.push(p); } }
  const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has(at(x + a, y + b)));
  things.forEach(([x, y]) => assert(near(x, y), `${key}: ${x},${y} irraggiungibile`)); m.houses.forEach(h => assert(seen.has(at(h.x + Math.floor(h.w / 2), h.y + h.h)), `${key}: porta di ${h.name} bloccata`));
  R.SECRETS.filter(q => q.at?.[0] === key).forEach(({ at: [, x, y], key: k }) => assert(wall(x, y) && near(x, y), `${k}: nascondiglio irraggiungibile`));
  for (const [x, y, to, ax, ay] of m.exits) { assert(seen.has(at(x, y)), `${key}: uscita ${x},${y} bloccata`); assert(!'T#wo='.includes(MAPS[to].cells[ay][ax])); assert(MAPS[to].exits.some(e => e[2] === key));
    // si arriva dal bordo opposto: chi continua a camminare nella stessa direzione non deve tornare subito indietro
    const dx = x === 0 ? -1 : x === W - 1 ? 1 : 0, dy = y === 0 ? -1 : y === H - 1 ? 1 : 0; assert(!MAPS[to].exits.some(e => e[0] === ax + dx && e[1] === ay + dy), `${key} → ${to}: si rimbalza fuori`); }
  R.QUESTS.filter(q => q.where === m.name).forEach(q => assert(m.npcs.some(n => n.who === q.who), q.who));
}
assert(R.QUESTS.every(q => Object.values(MAPS).some(m => m.name === q.where)));

// comprare e rivendere al negozio non rende mai
{ const s = R.newGame(); s.me.gold = 1e6; for (const i of all) { const g = s.me.gold; if (R.buyCard(s, i)) { R.sell(s, i); assert(s.me.gold < g, R.CARDS[i].name); } } }
// vendere n copie insieme rende quanto venderle una alla volta, e non se ne vendono più di quante se ne hanno
for (const i of [0, 12, R.id('Tizzolo')]) { const [a, b] = [0, 0].map(() => { const s = R.newGame(); s.rivals.forEach(r => { r.cards = {}; }); s.me.cards = { [i]: 2 }; return s; }), p = R.sellPrice(a, i, 2); R.sell(b, i); R.sell(b, i); assert.equal(R.sell(a, i, 2), p); assert.equal(a.me.gold, b.me.gold); assert(!a.me.cards[i]); assert.equal(R.sell(a, i), 0); }
// i salvataggi usano il numero della carta: quelle vecchie non si spostano
assert.deepEqual([R.id('Scippo'), R.COPIA, R.POTION, R.id('Linfante'), R.SIGILLO, R.id('Lumicino')], [40, 52, 53, 59, 65, 68]);
// una partita con le vecchie magie da duello (60-64) si carica: spariscono ovunque, e diventano fiorini una volta sola
{ const s = R.newGame(), g = s.me.gold; Object.assign(s.me.cards, { 60: 3, 64: 1 }); s.rivals[1].cards[63] = 2; s.lock = { k: 1, i: 63, turn: 0 }; assert.equal(R.refund(s), 240); assert.equal(s.me.gold, g + 240); assert.equal(s.lock, null); assert([s.me, ...s.rivals].every(a => R.owned(a).every(i => R.CARDS[i].name))); assert(s.me.cards[R.MURO]); assert.equal(R.refund(s), 0); }
for (let i = 0; i < 300; i++) { const s = R.newGame(); assert(R.buyPack(s).every(i => R.CARDS[i].kind === 'spell')); }
// magie: Muro ferma, Rimbalzo restituisce, Aureola e Cassaforte proteggono
{
  const set = (a, ...c) => { a.cards = Object.fromEntries(c.map(i => [i, 1])); }, fresh = () => { const s = R.newGame(); return [s, s.me, s.rivals[0]]; };
  let [s, me, r] = fresh(); set(me, 3, R.MURO); set(r, R.SCIPPO); R.cast(s, r, me, R.SCIPPO, undefined, R.MURO); assert(me.cards[3] && !me.cards[R.MURO] && !r.cards[R.SCIPPO]);
  [s, me, r] = fresh(); set(me, 3, R.RIMBALZO); set(r, 5, R.SCIPPO); assert.equal(R.cast(s, r, me, R.SCIPPO, undefined, R.RIMBALZO).got, 5); assert(me.cards[3] && me.cards[5] && !r.cards[5]);
  [s, me, r] = fresh(); set(me, 3); set(r, R.COLPO); s.seals = [0]; R.cast(s, r, me, R.COLPO, 3); assert(me.cards[3]);
  [s, me, r] = fresh(); set(me, 3); set(r, R.COLPO); s.halo = 5; R.cast(s, r, me, R.COLPO, 3); assert(me.cards[3] && s.halo === 4);
  [s, me, r] = fresh(); set(me, R.COLPO); set(r, 7, 9); assert.equal(R.cast(s, me, r, R.COLPO, 9).got, 9);
  [s, me, r] = fresh(); set(me, 1, R.CAMBIO); set(r, 2); R.cast(s, me, r, R.CAMBIO); assert(me.cards[2] && r.cards[1] && !me.cards[1]);
  [s, me] = fresh(); set(me, R.GABELLA); s.rivals.forEach((x, k) => set(x, 10 + k)); R.levy(s, s.rivals.slice(0, 3)).forEach(f => R.settle(f)); assert.deepEqual(R.owned(me), [10, 11, 12]);
  // Rimbalzo contro Rimbalzo: la magia va avanti e indietro finché qualcuno la ferma o la subisce
  const duel = (mine, his, defs) => { [s, me, r] = fresh(); set(me, 3, R.COLPO); set(r, 5, 6); Object.assign(me.cards, mine); Object.assign(r.cards, his); const f = R.flight(s, me, r, R.COLPO, 6); let x = f.next(), asked = 0; while (!x.done) { asked++; assert(x.value.G.length && x.value.text); x = f.next(defs.shift()); } return [asked, x.value.got, me.cards[3] ?? 0, R.guards(me).length + R.guards(r).length]; };
  assert.deepEqual(duel({}, { [R.RIMBALZO]: 1 }, []), [0, undefined, 0, 0]); assert.deepEqual(duel({ [R.MURO]: 1 }, { [R.RIMBALZO]: 1 }, [R.MURO]), [1, undefined, 1, 0]);
  assert.deepEqual(duel({ [R.RIMBALZO]: 2 }, { [R.RIMBALZO]: 2 }, [R.RIMBALZO, R.RIMBALZO]), [2, 6, 1, 0], 'chi resta con una difesa in più prende la carta che voleva'); assert.deepEqual(duel({ [R.RIMBALZO]: 1 }, { [R.RIMBALZO]: 3 }, [R.RIMBALZO]), [1, undefined, 0, 1]);
  assert.deepEqual(duel({ [R.MURO]: 1 }, { [R.RIMBALZO]: 1 }, [undefined]), [1, undefined, 0, 1], 'si può anche subire');
  // Sigillo: la difesa bloccata non parte, vale per una magia sola, e non se ne usano due di fila
  [s, me, r] = fresh(); me.cards = { [R.SIGILLO]: 2, [R.SCIPPO]: 2 }; r.cards = { 5: 2, [R.MURO]: 1 }; assert(R.seal(s, 0, R.MURO) && !R.seal(s, 0, R.MURO) && me.cards[R.SIGILLO] === 1); assert.equal(R.cast(s, me, r, R.SCIPPO).got, 5); assert(r.cards[R.MURO] && !s.lock); R.cast(s, me, r, R.SCIPPO); assert(!r.cards[R.MURO] && r.cards[5]); assert(!R.seal(s, 0, R.MURO), 'non ha più niente da bloccare');
  [s, me] = fresh(); me.cards = { 0: 1, 1: 3, [R.POTION]: 4 }; assert.equal(R.freeUsed(me), 2); assert.equal(R.faint(s), 3); assert(me.cards[0] && me.cards[1]);
  me.cards = { 1: 6, 2: 7, [R.POTION]: 12 }; assert.deepEqual(R.stacks(me), [[1, 5], [2, 5], [2, 1], [R.POTION, 5], [R.POTION, 5], [R.POTION, 2]]);
}
// acquisto dal mercato: soldi e carta cambiano mano una sola volta
{ const m = R.newGame(); m.me.cards = { 16: 1 }; R.list(m, -1, 16, 50); const l = m.market[0], g0 = m.rivals[0].gold; assert(R.buyListing(m, l, m.rivals[0]) && !R.buyListing(m, l, m.rivals[1])); assert.equal(m.me.gold, 250); assert.equal(m.rivals[0].gold, g0 - 50); }
// segreti: scattano solo nel posto giusto, una volta sola, e senza superare le tirature
{
  const none = { map: 'vesperia', here: ',', cell: '.', hour: 10 }, right = {
    fontana: { cell: 'o' }, isola: { map: 'porto', cell: 'w' }, nave: { map: 'porto', cell: 'w' }, ghiaccio: { map: 'bosco', cell: 'w' }, dado: { door: 'dice' }, fischio: { here: 'e' }, ritratto: { who: 'Teo' }, calzino: { who: 'Gaspare' }, violino: { who: 'Ada' },
    posta: { door: 'market' }, cronaca: {}, domani: { who: 'Sibilla' }, pesca: { map: 'porto', cell: 'w', hour: 23 }, tuono: { map: 'grotta', cell: 'w' }, germoglio: { map: 'valfioca', cell: 'f' }, sole: { map: 'isola' },
    stella: { who: 'Sibilla', wish: 3 }, lama: { who: 'Volt', k: 2 }, luna: { map: 'bosco', hour: 23 }, orologio: { hour: 15 }, pozzo: {}, specchio: {}, corona: {},
  }, setup = { cronaca: s => { s.duels = 3; }, pozzo: s => { s.me.cards[R.POTION] = 40; }, specchio: s => { s.rivals[1].cards[7] = 1; s.stolen = { k: 1, i: 7, turn: s.turn }; }, corona: s => { s.rivals.forEach(r => { r.cards = {}; }); } };
  assert.equal(new Set(R.SECRETS.map(q => q.key)).size, R.SECRETS.length); assert.deepEqual(R.SECRETS.filter(q => q.card !== undefined).map(q => q.key).sort(), Object.keys(right).sort());
  for (const q of R.SECRETS) {
    const s = R.newGame(); s.rivals.forEach(r => all.forEach(i => { if (r.cards[i] === undefined && i % 5 === 0 && R.free(s, i)) r.cards[i] = 1; })); s.me.cards = q.card === undefined ? {} : { [q.card]: 1 }; const c = { ...none, ...right[q.key] };
    if (q.card !== undefined) { assert.equal(R.secretFor(s, q.card, none), undefined, `${q.key} scatta ovunque`); setup[q.key]?.(s); assert.equal(R.secretFor(s, q.card, c), q, `${q.key} non scatta`); }
    const { text, got } = R.discover(s, q, c); assert(text.length > 20 && Array.isArray(got)); if (q.card !== undefined) { assert(!s.me.cards[q.card]); assert.equal(R.secretFor(s, q.card, c), undefined, `${q.key} si ripete`); }
    got.forEach(i => assert(s.me.cards[i], `${q.key}: carta promessa e non data`)); R.CARDS.forEach((k, i) => assert(R.copies(s, i) <= Math.max(k.limit ?? 0, i === R.POTION ? 99 : 0), `${q.key}: tiratura di ${k.name}`));
  }
  const s = R.newGame(); s.secrets = ['pozzo']; assert.equal(R.room(s), R.FREE + 12); s.sleep = 2; const g = s.rivals.map(r => r.gold); R.rivalTurn(s); R.rivalTurn(s); assert.deepEqual(s.rivals.map(r => r.gold), g); assert.equal(s.sleep, 0);
}
// Valfioca: guarisce solo la carta giusta davanti alla persona giusta, una volta sola, e il premio rispetta la tiratura
{
  const s = R.newGame(); assert.deepEqual(R.CURES.map(q => q.who).sort(), MAPS.valfioca.npcs.map(n => n.who).sort()); s.rivals.forEach(r => { r.cards = {}; });
  for (const q of R.CURES) { s.me.cards[q.card] = 1; assert(q.card < R.SLOTS && q.gives < R.SLOTS && !R.cureFor(s, q.card, { who: 'Ada' }) && !R.CURES.some(x => x !== q && R.cureFor(s, q.card, { who: x.who }))); assert.equal(R.cureFor(s, q.card, { who: q.who }), q); assert.equal(R.heal(s, q), q.gives); assert(s.me.cards[q.gives] && !s.me.cards[q.card]); assert(!R.cureFor(s, q.card, { who: q.who })); assert(R.howTo(q.gives).includes(q.who)); }
  const z = R.newGame(), q = R.CURES[0]; z.rivals.forEach((r, k) => { r.cards = { [q.gives]: k ? 0 : R.CARDS[q.gives].limit }; }); z.me.cards = { [q.card]: 1 }; const g = z.me.gold; assert.equal(R.heal(z, q), null); assert.equal(z.me.gold, g + 800);
}
// livelli e albero: le vecchie partite non perdono PV, i punti bastano per tre rami su sei, l'Enigma si apre dopo un ramo intero
{
  for (let w = 0; w < 80; w++) { const s = R.newGame(); s.wins = w; R.wake(s); assert(R.maxHp(s) >= 20 + Math.min(20, w), `${w} vittorie`); assert(s.moves.length <= B.SLOTS && s.moves.every(k => B.MOVES[k])); }
  assert.equal(B.level(0).lv, 1); assert.equal(B.level(1e9).lv, B.MAX_LV); assert.equal(Object.keys(B.MOVES).length, B.BASE.length + 18);
  const S = [], M = B.MOVES; assert(B.lacks(1, S, M.Macigno) && !B.lacks(2, S, M.Macigno) && B.lacks(20, S, M.Recupero) && B.lacks(20, S, M.Furto)); S.push('Macigno', 'Recupero', 'Meteora'); assert(!B.lacks(20, S, M.Furto) && B.lacks(7, S, M.Furto)); assert.equal(B.nature(S), 0); assert.equal(B.points(20, S), 13);
  for (let a = 0; a < 6; a++) { assert.equal(B.versus(a, (a + 1) % 6), 1.5); assert.equal(B.versus(B.foeOf(a), a), 1.5); assert.equal(B.versus(a, a), 1); }
  const s = R.newGame(); s.me.gold = R.FORGET; s.xp = 300; s.skills = [...S]; s.moves = ['Macigno', 'Meteora']; assert(R.forget(s) && !R.forget(s)); assert.deepEqual([s.skills, s.me.gold], [[], 0]); assert(s.moves.length && s.moves.every(k => B.BASE.some(m => m.key === k)));
  const lost = R.gainXp({ ...R.newGame(), xp: 0 }, { lv: 1 }, false); assert.equal(lost, null); const up = R.newGame(); up.xp = 30; up.hp = 1; const got = R.gainXp(up, { lv: 5 }, true); assert.equal(up.hp, R.maxHp(up)); assert(got.lv === 3 && got.moves.includes('Quiete'));
}
// regole dei turni: caso fissato, un effetto alla volta
{
  const M = B.MOVES, rnd = Math.random, go = (a, b, set = () => {}) => { const A = B.fighter('A', 5, 100, null, [M.Colpo, a]), F = B.fighter('B', 5, 100, null, [M.Colpo, b]); A.pe = A.maxPe = F.pe = F.maxPe = 20; set(A, F); const beats = B.round(A, F, a, b); return { A, F, beats, log: beats.flatMap(x => x.log), me: A.hit, foe: F.hit }; }; Math.random = () => .5;
  const hit = go(M.Colpo, R.WAIT).foe; assert(hit > 3); assert(go(M.Colpo, M.Velo).foe < hit / 2);
  // chi è più veloce fa saltare la mossa subito, chi è più lento quella dopo; e non si resta paralizzati a ripetizione
  let x = go(M.Ordine, M.Colpo); assert(x.foe > 0 && x.me === 0 && !x.F.st.stun); B.round(x.A, x.F, M.Ordine, M.Colpo); assert(x.A.hit > 0);
  x = go(M.Ordine, M.Colpo, (A, F) => { F.lv = 9; }); assert(x.me > 0 && x.F.st.stun); B.round(x.A, x.F, R.WAIT, null); assert(x.A.hit === 0 && !x.F.st.stun);
  x = go(M.Balzo, M.Colpo); assert(x.me === 0 && x.foe > 0); x = go(M.Gomma, M.Colpo); assert(x.foe > go(M.Gomma, R.WAIT).foe); x = go(M.Egida, M.Colpo); assert.equal(x.me, 0); x = go(M.Burattino, M.Colpo); assert(x.foe > 0 && x.me === 0); x = go(M.Recupero, null, A => { A.hp = 10; }); assert.equal(x.A.hp, 44); for (const m of Object.values(M)) { x.A.pe = m.cost; assert(!B.blocked(x.A, m), `${m.name}: con l'Aura che basta si ripete`); x.A.pe--; assert(!m.cost || B.blocked(x.A, m)); }
  assert(go(M.Colpo, M.Colpo, A => { A.me = true; }).me < go(M.Colpo, M.Colpo).me, 'chi gioca subisce meno danno');
  const charge = { name: 'Carica', type: null, cost: 0, power: 8, fx: 'charge' }; x = go(M.Colpo, charge); assert(x.me === 0 && x.F.load === charge); assert.equal(B.think(x.F, x.A), charge); B.round(x.A, x.F, M.Velo, charge); assert(x.A.hit > 0 && !x.F.load);
  x = go(M.Catena, M.Colpo); assert(B.blocked(x.F, charge) && B.blocked(x.F, M.Sfera) && !B.blocked(x.F, M.Colpo)); x = go(M.Furto, M.Sfera, (A, F) => { F.shown = M.Sfera; }); assert(x.foe > 0 && x.log.some(l => l.includes(M.Sfera.name))); assert.equal(go(M.Verdetto, null, (A, F) => { F.st.bind = 2; }).foe > 1.8 * go(M.Verdetto, null).foe, true);
  // ogni azione dell'avversario ha un nome e una spiegazione, gli effetti si dicono, e i danni delle singole azioni fanno il totale
  const wildMoves = [...R.MOBS, ...Object.values(R.BOSSES)].flatMap(m => m.moves), effect = { weak: 'più deboli', bind: 'legato', stun: 'paralizzato' };
  for (const m of [...Object.values(M), ...wildMoves]) for (const set of [() => {}, (A, F) => { F.load = m; A.shown = M.Sfera; A.me = true; }, (A, F) => { F.me = true; A.st.ward = 99; F.st.stun = 1; }]) {
    const x = go(M.Colpo, m, set), mine = x.beats.filter(b => b.x === x.F); assert(mine.length === 1 && mine[0].name && mine[0].log.length, m.name);
    assert(!/undefined|NaN|null|true/.test(JSON.stringify([mine[0].name, x.log])), m.name); for (const i of [0, 1]) assert.equal(x.beats.reduce((n, b) => n + b.hits[i], 0), [x.me, x.foe][i]);
    if (effect[m.fx] && x.A.me) assert(mine[0].log.some(l => l.includes(effect[m.fx])), m.name);
  }
  assert.equal(go(M.Velo, M.Colpo, (A, F) => { F.lv = 9; }).beats[0].name, M.Velo.name, 'prima la difesa, poi il colpo');
  x = go(M.Colpo, charge, A => { A.me = true; }); assert(x.log.some(l => l.includes('Difenditi')) && !JSON.stringify([x.beats[1].name, x.beats[1].log]).includes('Carica'), 'il nome si scopre solo quando arriva'); x = go(M.Catena, null, (A, F) => { F.load = charge; }); assert(!x.F.load && x.log.some(l => l.includes('perde il colpo')));
  // il segnale dice il tipo di azione, e chi comincia a preparare un colpo non attacca ancora
  x = B.fighter('B', 5, 100, null, []); assert.deepEqual([M.Colpo, M.Balzo, M.Velo, M.Piena, charge, R.WAIT, null].map(m => B.intent(x, m)), ['attack', 'attack', 'calm', 'calm', 'calm', 'calm', 'calm']); x.load = charge; assert.equal(B.intent(x, charge), 'heavy');
  Math.random = rnd;
}
// bilanciamento: ragionando si vince quasi sempre, con qualsiasi ramo; anche a caso ci si difende, ma il solo Colpo non basta
{
  // Le chiavi delle mosse stanno nei salvataggi: queste non si toccano. I nomi invece sono liberi, ma tutti diversi, anche da quelli delle carte.
  assert.deepEqual(Object.keys(B.MOVES), ['Colpo', 'Velo', 'Quiete', 'Piena', 'Occhio', 'Azzardo', 'Macigno', 'Recupero', 'Meteora', 'Sfera', 'Raffica', 'Balzo', 'Spillo', 'Burattino', 'Ordine', 'Furto', 'Presagio', 'Ora d\'Oro', 'Catena', 'Egida', 'Verdetto', 'Gomma', 'Fulmine', 'Lampo']);
  const names = [...Object.values(B.MOVES), ...CARDS].map(x => x.name); assert.equal(new Set(names).size, names.length); assert(Object.values(B.MOVES).every(m => m.brief.length <= 30 && m.desc));
  const M = B.MOVES, paths = [[0, 1], [1, 0], [2, 1], [4, 5], [5, 4]].map(p => p.flatMap(t => B.TREE[t].map(m => m.key))), val = (x, y) => m => m.power * (m.fx === 'multi' ? 3 : 1) * B.versus(m.type, y.type) * B.affinity(x.type, m.type);
  const usable = x => x.moves.filter(m => !B.blocked(x, m)), plan = { caso: x => R.pick(usable(x)) ?? M.Colpo, 'solo Colpo': () => M.Colpo, ragionato: (x, y) => { const u = usable(x), has = k => u.includes(M[k]) && M[k]; return (y.load && (has('Balzo') || has('Velo'))) || (x.hp < x.max * .4 && has('Recupero')) || (x.pe < 3 && has('Quiete')) || (u.sort((a, b) => val(x, y)(b) - val(x, y)(a))[0] ?? M.Colpo); },
    // come ragionato, ma sfrutta il segnale: difese speciali solo contro un attacco, cure e preparazione quando l'altro non attacca
    segnale: (x, y, sign) => { const u = usable(x), has = k => u.includes(M[k]) && M[k], hot = sign === 'attack' || sign === 'heavy'; return (hot && (has('Balzo') || has('Burattino') || has('Gomma'))) || (sign === 'heavy' && has('Velo')) || (!hot && ((x.hp < x.max * .6 && has('Recupero')) || (x.pe < 5 && has('Quiete')))) || plan.ragionato(x, y); } };
  const hero = (lv, p) => { const s = R.newGame(); while (R.lv(s) < lv) s.xp += 5; for (const k of paths[p]) if (!B.lacks(lv, s.skills, M[k])) s.skills.push(k); const own = { type: B.nature(s.skills) }, best = [...s.skills].sort((a, b) => val(own, {})(M[b]) - val(own, {})(M[a])); s.moves = [...new Set([...best.slice(0, 2), 'Velo', lv < 8 ? 'Colpo' : best[2]])]; s.hp = R.maxHp(s); return s; };
  const bout = (s, F, play) => { const A = R.you(s); let n = 0; for (; A.hp && F.hp; n++) { assert(n < 400, 'scontro infinito'); const foe = F.st.stun ? null : B.think(F, A); B.round(A, F, A.st.stun ? null : plan[play](A, F, B.intent(F, foe)), foe); assert(A.hp >= 0 && F.hp >= 0 && A.pe >= 0 && F.pe >= 0 && A.pe <= A.maxPe && Number.isInteger(A.hp + F.hp)); } return { win: !F.hp, n, left: A.hp / A.max }; };
  const N = 300, pct = (L, f = x => x.win) => Math.round(100 * L.filter(f).length / L.length), T = {};
  for (const play in plan) T[play] = Object.fromEntries([[2, 'duelli lv 2'], [8, 'lv 8'], [15, 'lv 15']].map(([lv, name]) => [name, pct(rate(N * 2, (_, i) => { const s = hero(lv, i % 5); return bout(s, R.rival(s, s.rivals[Math.floor(i / 5) % 5]), play); }))]));
  for (const [i, m] of [...R.MOBS, ...Object.values(R.BOSSES)].entries()) for (const play in plan) T[play][m.name] = pct(rate(N, (_, k) => bout(hero(Math.max(1, m.lv[i > 8 ? 1 : 0]), k % 5), R.wild(m), play)));
  console.table(T); const branches = paths.map((_, p) => [3, 8, 14, 20].map(lv => pct(rate(N * 2, (_, i) => { const s = hero(lv, p); return bout(s, R.rival(s, s.rivals[i % 5]), 'ragionato'); })))); console.log('rami ai livelli 3, 8, 14, 20:', branches.map((b, p) => `${B.TYPES[M[paths[p][0]].type]} ${b.join('/')}`).join(' · '));
  for (const k in T.ragionato) { assert(T.ragionato[k] > 80, `${k}: troppo difficile`); if (k.includes('lv')) { assert(T.caso[k] > 50, `${k}: chi gioca senza pensarci non ha speranze`); assert(T.ragionato[k] - T['solo Colpo'][k] > 25, `${k}: basta un pugno`); assert(T.segnale[k] - T.ragionato[k] < 12, `${k}: il segnale regala la vittoria`); } } for (const L of branches[0].map((_, i) => branches.map(b => b[i]))) assert(Math.min(...L) > 75 && Math.max(...L) - Math.min(...L) < 22, 'un ramo è troppo debole o troppo forte');
}
// guardaroba: ogni scelta ha un valore, e tornare all'inizio ridà l'aspetto di prima
{ const was = { ...PEOPLE.me }; for (const [k, , C] of WARDROBE) C.forEach(([, v], i) => { dress({ [k]: i }, false); assert.equal(PEOPLE.me[k], v); }); dress({}, true); assert.notEqual(PEOPLE.me.top, was.top); dress({}, false); for (const k in was) assert.equal(PEOPLE.me[k], was[k]); }
// quiz: la risposta giusta c'è sempre ed è una sola
for (const { q, opts, ok } of rate(200, R.quiz).flat()) { assert(opts[ok], q); assert.equal(new Set(opts).size, opts.length); }

// partite simulate con un giocatore discreto: un turno = uno scontro o circa 40 passi. play è il ritmo: agisce un turno ogni play, mai se è 0
function game(play) {
  const s = R.newGame(), me = s.me, log = { lost: 0 };
  const defend = (r, { sp, want }) => { const n = R.nums(me).length; R.cast(s, r, me, sp, want, ...R.guards(me)); if (R.nums(me).length < n) log.lost++; };
  for (let t = 1; t <= 3000; t++) {
    s.map = R.pick(R.PLACES);
    if (play && t % play === 0) {
      if (s.map === 'rossa' || s.map === 'bosco') { for (let k = 0; k < 2; k++) if (Math.random() < .8) R.capture(s, R.MOBS[(s.map === 'bosco' ? 3 : 0) + Math.floor(Math.random() * 3)]); else if (Math.random() < .15) R.faint(s); }
      const b = { rossa: 'Ruggigante', porto: 'Capitan Mareggia' }[s.map]; if (b && s.wins > 10 && s.turn >= (s.boss[s.map] || 0) && Math.random() < .5) { R.capture(s, R.BOSSES[b]); s.boss[s.map] = s.turn + 15; }
      if (R.CHESTS[s.map] !== undefined && s.turn >= (s.chests[s.map] || 0)) { s.chests[s.map] = s.turn + 30; R.give(s, me, R.CHESTS[s.map]); }
      if (s.map === 'vesperia' && s.contest !== R.contestNow(s)) { s.contest = R.contestNow(s); if (Math.random() < .45) R.give(s, me, R.contestPrize(s)); }
      if (s.map === 'porto' && me.gold > 500) { me.gold -= 100; if (Math.random() < .3) { const p = R.casinoPrize(s); if (p !== null) R.give(s, me, p); } }
      if (s.map === 'runara' && me.gold > 400 && R.freeUsed(me) < 18) R.buyPack(s);
      for (const i of R.SHOPS[s.map] || []) if (!me.cards[i] || (me.cards[i] < 2 && me.gold > 600)) R.buyCard(s, i);
      for (const q of R.QUESTS) if (!me.cards[q.gives] && MAPS[s.map].name === q.where) R.payQuest(s, q);
      s.rivals.forEach((r, k) => { if (r.map !== s.map) return; if (!s.met.includes(k)) s.met.push(k); for (const sp of [R.COLPO, R.SCIPPO]) if (me.cards[sp]) R.cast(s, me, r, sp, R.nums(r).filter(i => !me.cards[i]).sort((a, b) => R.CARDS[b].base - R.CARDS[a].base)[0]); });
      s.rivals.forEach(r => { const i = R.nums(r).filter(i => !me.cards[i]).sort((a, b) => R.CARDS[b].base - R.CARDS[a].base)[0]; if (r.map !== s.map || !R.rested(s, r) || i === undefined || s.wins < 8) return; r.rest = s.turn + R.REST; if (Math.random() < .75) R.move(r, me, i); else R.move(me, r, R.pick(R.stealable(s, me))); });
      while (me.cards[R.AUREOLA]) { R.take(me, R.AUREOLA); s.halo += 5; }
      if (me.cards[R.CASSAFORTE] && s.seals.length < 4) { R.take(me, R.CASSAFORTE); s.seals.push([0, 1, 2, 3].filter(p => !s.seals.includes(p)).sort((a, b) => R.nums(me).filter(i => Math.floor(i / 10) === b).length - R.nums(me).filter(i => Math.floor(i / 10) === a).length)[0]); }
      for (const l of [...s.market]) if (l.seller >= 0 && !me.cards[l.id] && s.map === 'vesperia') R.buyListing(s, l);
      while (R.freeUsed(me) > R.FREE - 4) { const i = R.owned(me).filter(i => R.spare(me, i) > 0 && R.CARDS[i].kind !== 'spell').sort((a, b) => me.cards[b] - me.cards[a])[0]; if (i === undefined) break; R.sell(s, i); }
      if (R.winner(s) === me) return { ...log, t, me: true };
    }
    const { attack, duel } = R.rivalTurn(s); s.rivals.forEach(r => assert(!(r.cards[R.MURO] > 3 || r.cards[R.RIMBALZO] > 3), 'troppe difese')); if (attack) defend(s.rivals[attack.k], attack);
    if (duel !== undefined) { const r = s.rivals[duel], can = R.stealable(s, me); r.rest = s.turn + R.REST; if (Math.random() < .25 && can.length) R.move(me, r, R.pick(can)); }
    for (const i of all) assert(R.copies(s, i) <= R.CARDS[i].limit, 'tiratura superata');
    for (const a of [me, ...s.rivals]) { assert(a.gold >= 0 && Number.isInteger(a.gold)); assert(Object.values(a.cards).every(n => n > 0)); }
    if (R.winner(s)) return { ...log, t, me: R.winner(s) === me };
  }
  return { ...log, t: 3000, me: false, best: R.nums(me).length };
}
const mid = (a, q = .5) => a.map(x => x.t).sort((x, y) => x - y)[Math.floor(a.length * q)];
const alone = rate(60, () => game(0)), real = rate(120, () => game(1)), won = real.filter(x => x.me), slow = rate(100, () => game(3)).filter(x => x.me).length;
console.log(`rivali da soli: 5% ${mid(alone, .05)}, mediana ${mid(alone)} · giocatore: vince ${Math.round(won.length / 1.2)}%, mediana ${won.length ? mid(won) : '-'}, carte perse ${(real.reduce((n, x) => n + x.lost, 0) / 120).toFixed(1)} · giocatore lento: vince ${slow}%`);
assert(mid(alone, .05) > 350, 'i rivali vincono troppo in fretta'); assert(mid(alone) < 1000, 'i rivali non fanno paura'); assert(won.length > 96 && slow > 60, 'partita troppo difficile'); assert(slow < 97, 'l\'alleanza non fa paura');
// alleanza: nasce solo se stacchi tutti, chi ha appena duellato ne resta fuori, tra alleati ci si passano le carte e non ci si deruba, e finisce quando ti superano
{
  const start = (n, more = {}) => { const s = R.newGame(); s.rivals.forEach((r, k) => { r.cards = { [30 + k]: 1, [R.SCIPPO]: 2 }; r.gold = 0; }); [20, 21, 22].forEach(i => { s.rivals[2].cards[i] = 1; }); s.me.cards = Object.fromEntries(all.slice(0, n).map(i => [i, 1])); return Object.assign(s, more); };
  let s = start(R.HUNT - 1); R.rivalTurn(s); assert(!s.hunt, 'troppo presto'); s = start(20, { ghost: 99 }); R.rivalTurn(s); assert(!s.hunt, 'con la Corona non ti vede nessuno');
  s = start(20); assert.equal(R.rivalTurn(s).pact, 'Volt'); assert(s.hunt && R.chief(s) === s.rivals[2]); s.rivals[1].rest = 50; assert(!R.allied(s, s.rivals[1]) && R.allied(s, s.rivals[0])); s.ghost = 99; assert(!s.rivals.some(r => R.allied(s, r)));
  s = start(20); s.rivals.forEach((r, k) => { for (let i = 0; i < 4; i++) r.cards[21 + k * 3 + i % 3] = 1; }); let passed = 0, found = 0, stolen = 0, twice = 0;
  for (let t = 0; t < 400; t++) { s.me.cards = Object.fromEntries(all.map(i => [i, 1])); const { news, pact } = R.rivalTurn(s); twice += !!pact; passed += news.some(n => n.includes(' passa ')); found += news.some(n => n.includes('ti ha trovato')); stolen += news.some(n => / usa (Scippo|Colpo|Cambio)/.test(n)); for (const i of all) assert(s.rivals.every(r => r.cards[i] === undefined || r.cards[i] > 0)); if (R.winner(s) !== s.me) break; }
  assert(twice === 1 && passed > 3 && found > 0 && stolen === 0, `${[twice, passed, found, stolen]}`);
  // chi ti trova non attacca nello stesso turno, ma il turno dopo tocca a lui
  for (let i = 0; i < 200; i++) { s = start(20, { hunt: true, met: [0, 1, 2, 3, 4] }); s.rivals.forEach(r => { r.map = 'porto'; }); const { news, attack, duel } = R.rivalTurn(s); if (!news.some(n => n.includes('ti ha trovato'))) continue; assert(!attack && duel === undefined && s.next === 0 && s.rivals[0].map === s.map); const x = R.rivalTurn(s); assert(s.next === null && (x.attack?.k ?? x.duel ?? 0) === 0); }
  s = start(20, { hunt: true }); s.rivals[0].cards = Object.fromEntries(all.slice(0, 21).map(i => [i, 1])); assert(R.rivalTurn(s).news.some(n => n.includes('si scioglie')) && !s.hunt);
}
// a un rivale può non mancare nulla: il suo turno deve reggere lo stesso
{ const s = R.newGame(); s.rivals.forEach(r => all.forEach(i => { r.cards[i] = 1; })); for (let i = 0; i < 300; i++) R.rivalTurn(s); }
console.log('ok');

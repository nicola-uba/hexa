import assert from 'node:assert/strict';
import * as R from './public/js/rules.js';
import { MAPS, openIsle } from './public/js/maps.js';
import { CARD_ART } from './public/js/cards.js';
import { MOB_ART } from './public/js/mobs.js';
import { PEOPLE } from './public/js/art.js';
const all = [...Array(R.SLOTS).keys()], rate = (n, f) => Array.from({ length: n }, f);

// ogni carta, mostro e persona ha il suo disegno; nomi unici, una sola origine per ogni casella
for (const c of R.CARDS) assert(CARD_ART[c.name], c.name);
for (const m of [...R.MOBS, ...Object.values(R.BOSSES)]) assert(MOB_ART[m.name] || PEOPLE[m.name], m.name);
for (const n of [...Object.values(MAPS).flatMap(m => m.npcs.map(n => n.who)), ...R.RIVALS.map(r => r.name)]) assert(PEOPLE[n], n);
assert.equal(new Set(R.CARDS.map(c => c.name)).size, R.CARDS.length); assert.equal(R.CARDS.filter(c => c.kind === 'num').length, R.SLOTS);
const from = [...Object.values(R.SHOPS).flat(), ...R.CONTEST, ...R.CASINO, ...Object.values(R.CHESTS), ...R.QUESTS.map(q => q.gives), ...[...R.MOBS, ...Object.values(R.BOSSES)].map(m => R.id(m.drop))];
assert.deepEqual([...from].sort((a, b) => a - b), all); all.forEach(i => assert(R.howTo(i).length > 10));

// l'isola segreta è irraggiungibile finché non la si scopre; poi vale come ogni altra mappa
assert(!MAPS.porto.exits.some(e => e[2] === 'isola')); openIsle(true);
// mappe: porte, persone, forzieri, boss, uscite e posti dei rivali sono tutti raggiungibili, e le uscite tornano indietro
for (const [key, m] of Object.entries(MAPS)) {
  const W = m.cells[0].length, H = m.cells.length, exit = (x, y) => m.exits.some(e => e[0] === x && e[1] === y);
  const things = [...m.npcs.map(n => [n.x, n.y]), ...m.spots, ...(m.chest ? [m.chest] : []), ...(m.boss ? [m.boss] : [])], at = (x, y) => x + y * W, block = new Set(things.map(([x, y]) => at(x, y)));
  const wall = (x, y) => (!exit(x, y) && (!m.cells[y]?.[x] || 'T#wo'.includes(m.cells[y][x]))) || m.houses.some(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
  things.forEach(([x, y]) => assert(!wall(x, y), `${key}: qualcosa nel muro a ${x},${y}`)); things.forEach(([x, y]) => assert(!'T#'.includes(m.cells[y + 1]?.[x]), `${key}: ${x},${y} nascosto da un albero o una roccia`)); assert.equal(block.size, things.length, `${key}: due cose nello stesso posto`);
  const [, , , sx, sy] = Object.values(MAPS).flatMap(o => o.exits).find(e => e[2] === key), seen = new Set([at(sx, sy)]), todo = [[sx, sy]];
  while (todo.length) { const [x, y] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [x + a, y + b], k = at(...p); if (p[0] < 0 || p[1] < 0 || p[0] >= W || p[1] >= H || seen.has(k) || block.has(k) || wall(...p)) continue; seen.add(k); todo.push(p); } }
  const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has(at(x + a, y + b)));
  things.forEach(([x, y]) => assert(near(x, y), `${key}: ${x},${y} irraggiungibile`)); m.houses.forEach(h => assert(seen.has(at(h.x + Math.floor(h.w / 2), h.y + h.h)), `${key}: porta di ${h.name} bloccata`));
  R.SECRETS.filter(q => q.at?.[0] === key).forEach(({ at: [, x, y], key: k }) => assert(wall(x, y) && near(x, y), `${k}: nascondiglio irraggiungibile`));
  for (const [x, y, to, ax, ay] of m.exits) { assert(seen.has(at(x, y)), `${key}: uscita ${x},${y} bloccata`); assert(!'T#wo'.includes(MAPS[to].cells[ay][ax])); assert(MAPS[to].exits.some(e => e[2] === key));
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
assert.deepEqual([R.id('Scippo'), R.COPIA, R.POTION, R.id('Linfante'), R.id('Saetta')], [40, 52, 53, 59, 60]);
// magie: Muro ferma, Rimbalzo restituisce, Aureola e Cassaforte proteggono
{
  const set = (a, ...c) => { a.cards = Object.fromEntries(c.map(i => [i, 1])); }, fresh = () => { const s = R.newGame(); return [s, s.me, s.rivals[0]]; };
  let [s, me, r] = fresh(); set(me, 3, R.MURO); set(r, R.SCIPPO); R.cast(s, r, me, R.SCIPPO, undefined, R.MURO); assert(me.cards[3] && !me.cards[R.MURO] && !r.cards[R.SCIPPO]);
  [s, me, r] = fresh(); set(me, 3, R.RIMBALZO); set(r, 5, R.SCIPPO); assert.equal(R.cast(s, r, me, R.SCIPPO, undefined, R.RIMBALZO).got, 5); assert(me.cards[3] && me.cards[5] && !r.cards[5]);
  [s, me, r] = fresh(); set(me, 3); set(r, R.COLPO); s.seals = [0]; R.cast(s, r, me, R.COLPO, 3); assert(me.cards[3]);
  [s, me, r] = fresh(); set(me, 3); set(r, R.COLPO); s.halo = 5; R.cast(s, r, me, R.COLPO, 3); assert(me.cards[3] && s.halo === 4);
  [s, me, r] = fresh(); set(me, R.COLPO); set(r, 7, 9); assert.equal(R.cast(s, me, r, R.COLPO, 9).got, 9);
  [s, me, r] = fresh(); set(me, 1, R.CAMBIO); set(r, 2); R.cast(s, me, r, R.CAMBIO); assert(me.cards[2] && r.cards[1] && !me.cards[1]);
  [s, me] = fresh(); set(me, R.GABELLA); s.rivals.forEach((x, k) => set(x, 10 + k)); R.levy(s, s.rivals.slice(0, 3)); assert.deepEqual(R.owned(me), [10, 11, 12]);
  [s, me] = fresh(); me.cards = { 0: 1, 1: 3, [R.POTION]: 4 }; assert.equal(R.freeUsed(me), 2); assert.equal(R.faint(s), 3); assert(me.cards[0] && me.cards[1]);
  me.cards = { 1: 6, 2: 7, [R.POTION]: 12 }; assert.deepEqual(R.stacks(me), [[1, 5], [2, 5], [2, 1], [R.POTION, 5], [R.POTION, 5], [R.POTION, 2]]);
}
// acquisto dal mercato: soldi e carta cambiano mano una sola volta
{ const m = R.newGame(); m.me.cards = { 16: 1 }; R.list(m, -1, 16, 50); const l = m.market[0], g0 = m.rivals[0].gold; assert(R.buyListing(m, l, m.rivals[0]) && !R.buyListing(m, l, m.rivals[1])); assert.equal(m.me.gold, 250); assert.equal(m.rivals[0].gold, g0 - 50); }
// segreti: scattano solo nel posto giusto, una volta sola, e senza superare le tirature
{
  const none = { map: 'vesperia', here: ',', cell: '.', hour: 10 }, right = {
    fontana: { cell: 'o' }, isola: { map: 'porto', cell: 'w' }, nave: { map: 'porto', cell: 'w' }, ghiaccio: { map: 'bosco', cell: 'w' }, dado: { door: 'dice' }, fischio: { here: 'e' }, ritratto: { who: 'Teo' }, calzino: { who: 'Gaspare' }, violino: { who: 'Ada' },
    stella: { who: 'Sibilla', wish: 3 }, lama: { who: 'Volt', k: 2 }, luna: { map: 'bosco', hour: 23 }, orologio: { hour: 15 }, pozzo: {}, specchio: {}, corona: {},
  }, setup = { pozzo: s => { s.me.cards[R.POTION] = 40; }, specchio: s => { s.rivals[1].cards[7] = 1; s.stolen = { k: 1, i: 7, turn: s.turn }; }, corona: s => { s.rivals.forEach(r => { r.cards = {}; }); } };
  assert.equal(new Set(R.SECRETS.map(q => q.key)).size, R.SECRETS.length); assert.deepEqual(R.SECRETS.filter(q => q.card !== undefined).map(q => q.key).sort(), Object.keys(right).sort());
  for (const q of R.SECRETS) {
    const s = R.newGame(); s.rivals.forEach(r => all.forEach(i => { if (r.cards[i] === undefined && i % 5 === 0 && R.free(s, i)) r.cards[i] = 1; })); s.me.cards = q.card === undefined ? {} : { [q.card]: 1 }; const c = { ...none, ...right[q.key] };
    if (q.card !== undefined) { assert.equal(R.secretFor(s, q.card, none), undefined, `${q.key} scatta ovunque`); setup[q.key]?.(s); assert.equal(R.secretFor(s, q.card, c), q, `${q.key} non scatta`); }
    const { text, got } = R.discover(s, q, c); assert(text.length > 20 && Array.isArray(got)); if (q.card !== undefined) { assert(!s.me.cards[q.card]); assert.equal(R.secretFor(s, q.card, c), undefined, `${q.key} si ripete`); }
    got.forEach(i => assert(s.me.cards[i], `${q.key}: carta promessa e non data`)); R.CARDS.forEach((k, i) => assert(R.copies(s, i) <= Math.max(k.limit, i === R.POTION ? 99 : 0), `${q.key}: tiratura di ${k.name}`));
  }
  const s = R.newGame(); s.secrets = ['pozzo']; assert.equal(R.room(s), R.FREE + 12); s.sleep = 2; const g = s.rivals.map(r => r.gold); R.rivalTurn(s); R.rivalTurn(s); assert.deepEqual(s.rivals.map(r => r.gold), g); assert.equal(s.sleep, 0);
}
// duelli: ogni mossa ne batte una, lo Scudo ferma tutto, il Riflesso rimanda solo le magie, il Gelo fa saltare un turno
{
  const S = R.id('Saetta'), V = R.id('Vampata'), go = (a, b) => { const s = R.newGame(), r = s.rivals[0]; s.me.cards = {}; r.cards = {}; if (a > 2) s.me.cards[a] = 1; if (b > 2) r.cards[b] = 1; const c = R.clash(s, r, a, b); assert(!s.me.cards[a] && !r.cards[b]); return [c.deal, c.lose, !!c.ices, !!c.iced]; };
  assert.deepEqual(go(0, 2), [5, 0, false, false]); assert.deepEqual(go(1, 0), [4, 0, false, false]); assert.deepEqual(go(2, 1), [5, 0, false, false]); assert.deepEqual(go(0, 1), [0, 4, false, false]); assert.deepEqual(go(0, 0), [2, 2, false, false]); assert.deepEqual(go(1, 1), [0, 0, false, false]);
  assert.deepEqual(go(S, 0), [7, 5, false, false]); assert.deepEqual(go(S, 1), [4, 0, false, false]); assert.deepEqual(go(V, R.SCUDO), [0, 0, false, false]); assert.deepEqual(go(0, R.SCUDO), [0, 0, false, false]); assert.deepEqual(go(S, R.RIFLESSO), [0, 7, false, false]); assert.deepEqual(go(0, R.RIFLESSO), [5, 0, false, false]);
  assert.deepEqual(go(R.GELO, 0), [3, 5, true, false]); assert.deepEqual(go(R.GELO, null), [3, 0, false, false]); assert.deepEqual(go(R.GELO, R.RIFLESSO), [0, 3, false, true]); assert.deepEqual(go(null, 0), [0, 5, false, false]);
  // Quattro modi di giocare contro ogni rivale: chi segue i gesti è in vantaggio, ma nessuno ne esce sempre illeso.
  const counter = sign => sign === 3 ? 1 : (sign + 1) % 3, styles = { 'a caso': () => R.pick([0, 1, 2]), 'sempre Colpisci': () => 0, 'segue i gesti': f => counter(f.sign), 'gesti e magie': (f, H) => f.sign === 3 ? (H.includes(R.SCUDO) ? R.SCUDO : 1) : H.includes(S) && Math.random() < .3 ? S : counter(f.sign) };
  const fight = (k, play, pv) => { const s = R.newGame(), r = s.rivals[k], seen = []; s.hp = pv; s.wins = pv - 20; s.me.cards = { [S]: 2, [R.SCUDO]: 2 }; let left = R.duelPv(s, r), last = {}, n = 0; for (; left > 0 && s.hp > 0; n++) { assert(n < 400, 'duello infinito'); const f = last.ices ? { move: null, sign: 0 } : R.foeTurn(r, seen), me = last.iced ? null : play(f, R.hand(s.me)); if (me !== null && me < 3) seen.push(me); last = R.clash(s, r, me, f.move); left -= last.deal; s.hp -= last.lose; } return { win: left <= 0, clean: s.hp === pv, n }; };
  const N = 1500, row = (name, pv) => R.RIVALS.map((_, k) => rate(N, () => fight(k, styles[name], pv))), pct = (L, f) => Math.round(100 * L.filter(f).length / L.length), T = {};
  for (const name in styles) { const A = row(name, 20), B = row(name, 40); T[name] = { 'vinti a 20 PV': A.map(L => pct(L, x => x.win)).join(' '), 'a 40 PV': B.map(L => pct(L, x => x.win)).join(' '), 'illeso': pct(A.flat(), x => x.win && x.clean), mosse: (A.flat().reduce((n, x) => n + x.n, 0) / N / 5).toFixed(1), all: pct(A.flat(), x => x.win) }; }
  console.table(T);
  assert(T['segue i gesti'].all > T['a caso'].all + 10, 'leggere i gesti deve servire'); assert(T['sempre Colpisci'].all < 40, 'ripetere una mossa non deve bastare'); for (const n in T) assert(T[n].illeso < 15, `${n}: troppo facile uscirne illesi`);
}
// quiz: la risposta giusta c'è sempre ed è una sola
for (const { q, opts, ok } of rate(200, R.quiz).flat()) { assert(opts[ok], q); assert.equal(new Set(opts).size, opts.length); }

// partite simulate con un giocatore discreto: un turno = uno scontro o circa 40 passi
function game(play) {
  const s = R.newGame(), me = s.me, log = { lost: 0 };
  const defend = (r, { sp, want }) => { const n = R.nums(me).length; R.cast(s, r, me, sp, want, R.guards(me)[0]); if (R.nums(me).length < n) log.lost++; };
  for (let t = 1; t <= 3000; t++) {
    s.map = R.pick(R.PLACES);
    if (play) {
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
const alone = rate(60, () => game(false)), real = rate(120, () => game(true)), won = real.filter(x => x.me);
console.log(`rivali da soli: 5% ${mid(alone, .05)}, mediana ${mid(alone)} · giocatore: vince ${Math.round(won.length / 1.2)}%, mediana ${won.length ? mid(won) : '-'}, carte perse ${(real.reduce((n, x) => n + x.lost, 0) / 120).toFixed(1)}`);
assert(mid(alone, .05) > 350, 'i rivali vincono troppo in fretta'); assert(mid(alone) < 1000, 'i rivali non fanno paura'); assert(won.length > 72, 'partita troppo difficile');
// a un rivale può non mancare nulla: il suo turno deve reggere lo stesso
{ const s = R.newGame(); s.rivals.forEach(r => all.forEach(i => { r.cards[i] = 1; })); for (let i = 0; i < 300; i++) R.rivalTurn(s); }
console.log('ok');

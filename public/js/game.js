import * as R from './rules.js';
import * as B from './battle.js';
import { T, K, PEOPLE, WARDROBE, dress, ailing, personSheet, mobSheet, chest, paintMap, backdrop, feastLights, homeRoom } from './art.js';
import { MOB_ART } from './mobs.js';
import { paintCard } from './cards.js';
import { MAPS, openIsle } from './maps.js';
import { START, GUESTS, LINES, EPILOGUE, title } from './ending.js';

const $ = id => document.getElementById(id), g = $('c').getContext('2d'), KEY = 'hexa-2';
const DIR = { ArrowUp: ['up', 0, -1], ArrowDown: ['down', 0, 1], ArrowLeft: ['left', -1, 0], ArrowRight: ['right', 1, 0] };
let s = R.newGame(), saved = false, dir = 'down', walk = null, steps = 0, busy = false, battle = null, ui = null, home = null, refunded = 0;
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && MAPS[d.map]) { s = { ...s, ...d }; if (d.xp === undefined) R.wake(s); s.rivals.forEach(R.capGuards); refunded = R.refund(s); saved = true; } } catch { }
// real: la partita vera, mentre in palestra si gioca su una copia.
let real = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(real ?? s)); } catch { } };
const map = () => MAPS[s.map], fl = n => `${n} fiorini`, card = i => R.CARDS[i], have = i => s.me.cards[i] || 0;
const rank = i => i < R.SLOTS ? `${card(i).rank}-${card(i).limit}` : { spell: 'Magia', item: 'Oggetto', mob: 'Mostro' }[card(i).kind];
const el = (tag, text, cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
const ZERO = 'Benedizione di Vesperia', BLESSING = 'Quaranta caselle piene, e una piazza anche.';
const pic = (i, scale = 3) => { const e = document.createElement('canvas'); e.width = 80 * scale; e.height = 60 * scale; paintCard(e.getContext('2d'), card(i)?.name ?? i, scale); return e; };

// Chi parla ha il nome su una linguetta e, se è una persona, il ritratto.
const PLACE_NAMES = ['Negozio', 'Arena', 'Mercato', 'Informazioni', 'Bottega delle Magie', 'Sala dei Dadi'];
function speak(text, tag) {
  const m = !tag && text.match(/^([^:]+): ([^]*)$/); if (m && (PEOPLE[m[1]] || PLACE_NAMES.includes(m[1]))) [, tag, text] = m;
  const box = $('say'), body = el('span', '', 'text'), kids = [body], [before, title, after = ''] = text.split(/^# (.*)\n/m); body.append(before, ...(title ? [el('b', title)] : []), after); if (tag) kids.unshift(el('b', tag, 'tag'));
  if (PEOPLE[tag] && !battle) { const c = document.createElement('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(personSheet(tag, 'down', 0, 14), 20, 66, 240, 240, 0, 0, 240, 240); kids.unshift(c); }
  box.replaceChildren(...kids); box.hidden = false;
}

/* ---------- finestre: say() aspetta conferma, ask() restituisce l'indice o -1 ---------- */
// Un testo al posto del numero mostra la carta 000, con quel testo sotto.
function show(i) {
  $('card').hidden = i === undefined; if (i === undefined) return;
  if (i instanceof Node) { $('card').className = 'card'; return $('card').replaceChildren(i); }
  const zero = typeof i === 'string', c = zero ? { name: ZERO, rank: 'S', desc: i } : card(i), top = el('header', ''), type = c.kind === 'mob' && R.MOBS.find(m => m.name === c.name).type;
  if (zero || i < R.SLOTS) top.append(el('b', zero ? '000' : R.code(i))); top.append(el('span', c.name), el('b', zero ? 'SS-1' : rank(i)));
  $('card').className = `card ${c.rank ?? c.kind}`; $('card').replaceChildren(top, pic(zero ? ZERO : i, 6), el('p', c.desc + (type !== false ? `\nRamo: ${B.TYPES[type]}. Teme: ${B.TYPES[B.foeOf(type)]}.` : '')));
}
// Si salva prima di mostrare ogni messaggio: ricaricare la pagina non annulla furti e sconfitte.
const say = (text, tag, i) => new Promise(done => {
  save(); show(i); speak(text, tag); $('say').className = 'box wait'; $('say').focus();
  const end = () => { ui = null; $('say').hidden = $('card').hidden = true; hud(); done(); };
  ui = { ok: end, back: end };
});
// tabs: pagine del Libro { names, now }. Cambiare pagina restituisce 100 + il suo numero.
// before: in una scelta, i titoli da mettere prima, che non si possono scegliere.
const ask = (text, opts, { cols = 1, start = 0, cardId, tabs, look } = {}) => new Promise(done => {
  show(cardId); speak(text); $('say').className = 'box';
  const m = $('menu'), end = i => { ui = null; m.hidden = $('say').hidden = $('card').hidden = $('tabs').hidden = true; hud(); done(i); };
  m.className = `box ${look ?? { 1: '', 2: 'pair', 5: 'grid' }[cols]}`; $('tabs').hidden = !tabs;
  if (tabs) $('tabs').replaceChildren(...tabs.names.map((n, i) => { const b = el('button', n, i === tabs.now ? 'now' : ''); b.tabIndex = -1; b.onclick = () => end(100 + i); return b; }));
  m.replaceChildren(...opts.flatMap((o, i) => {
    const b = document.createElement('button'), { label, brief, sub, id, cls, tint, before = [] } = typeof o === 'string' ? { label: o } : o;
    if (id !== undefined) b.append(pic(id)); const name = el('span', label); if (brief) name.append(el('i', brief)); b.append(name); if (sub) b.append(el('small', sub));
    if (cls) b.className = cls; if (tint) { b.classList.add('tint'); b.style.setProperty('--t', tint); } b.onclick = () => end(i); return [...before, b];
  }));
  m.hidden = false; m.scrollTop = 0;
  const kids = [...m.querySelectorAll('button')]; let at = Math.max(0, Math.min(start, kids.length - 1));
  const mark = i => { if (!kids[i]) return; at = i; if (opts[i].info) speak(opts[i].info); };
  // Se c'è un testo, resta finché non ci si sposta tra le scelte.
  m.onfocusin = e => { const i = kids.indexOf(e.target.closest('button')); if (i !== at) mark(i); };
  if (!text) mark(at); kids[at]?.focus();
  ui = {
    ok: () => end(at), back: () => end(-1),
    move: k => {
      if (tabs && (k === 'ArrowLeft' && at % cols === 0 || k === 'ArrowRight' && at % cols === cols - 1)) return end(100 + (tabs.now + (k === 'ArrowLeft' ? tabs.names.length - 1 : 1)) % tabs.names.length);
      const d = { ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -1, ArrowRight: 1 }[k]; if (kids[at + d]) { mark(at + d); kids[at].focus(); }
    },
  };
});
const cardOpt = (i, sub) => ({ label: card(i).name, sub, id: i, info: `${card(i).name} · ${rank(i)}\n${card(i).desc}` });
async function pickCard(text, list, sub = rank, start = 0) {
  if (!list.length) { await say('Non ci sono carte da scegliere.'); return -1; }
  const i = await ask(text, list.map(k => ({ ...cardOpt(k, sub(k)), info: '' })), { start }); return i < 0 ? -1 : list[i];
}
// Quante copie? Con una sola non chiede niente. 0 se si torna indietro.
async function howMany(text, k, sub) {
  const n = have(k); if (n < 2) return n;
  const N = [...new Set([1, 2, 3, 5, 10, 20].filter(x => x < n - 1).concat(n - 1, n))];
  return N[await ask(text, N.map(x => ({ label: x === n ? `Tutte (${n})` : x === n - 1 && x > 1 ? `Tutte tranne una (${x})` : `${x}`, sub: sub(x) })), { cardId: k })] ?? 0;
}
const yes = async (text, cardId) => await ask(text, ['Sì', 'No'], { cardId }) === 0;
function toast(t) { const p = el('p', t); $('toast').append(p); while ($('toast').children.length > 3) $('toast').firstChild.remove(); setTimeout(() => p.remove(), 5000); }
function hud() {
  $('hud').replaceChildren(el('b', map().name), ...[`Lv ${R.lv(s)}`, fl(s.me.gold), `Libro ${R.nums(s.me).length}/${R.SLOTS}`, `PV ${s.hp}/${R.maxHp(s)}`].map(x => el('span', x)));
  $('hud').hidden = !!(battle || home);
}
async function run(fn) { if (busy) return; busy = true; try { await fn(); if (s.party === 1) await feast(); } finally { busy = false; hud(); save(); } }

/* ---------- turno dei rivali e fine partita ---------- */
async function turn() {
  if (s.party) return;
  const { news, pact, attack, duel } = R.rivalTurn(s); news.forEach(toast);
  if (pact) await say(`Sei in testa, e gli altri se ne sono accorti: si alleano contro di te. Ti cercheranno, e passeranno le loro carte a ${pact}, che è il più avanti. Chi affronti in duello ti lascia in pace per ${R.REST} turni, e se qualcuno ti supera l'alleanza si scioglie.`, 'Alleanza');
  if (attack) await defend(attack);
  if (duel !== undefined) { const r = s.rivals[duel]; await say('Hai belle carte. Me ne basta una.', r.name); await duelWith(r); }
  await checkEnd();
}
// Segue una magia in volo: ogni volta che arriva a te puoi rispondere, finché qualcuno non si difende più.
async function follow(f) {
  let x = f.next();
  while (!x.done) { const { text, G, sp } = x.value, i = await ask(`${text}\nCome rispondi?`, [...G.map(i => ({ ...cardOpt(i, `x${have(i)}`), info: '' })), 'Subisci'], { cardId: sp }); x = f.next(G[i]); }
  if (x.value) await say(x.value.text, '', x.value.got); return x.value;
}
async function defend({ k, sp, want }) { await follow(R.flight(s, s.rivals[k], s.me, sp, want)); await fit(); }
async function checkEnd() {
  const w = R.winner(s); if (!w || s.party) return;
  if (w !== s.me) { await say(`${w.name} ha riempito tutte le ${R.SLOTS} caselle prima di te. La partita è sua.`); return restart(); }
  if (s.turn < s.quizTurn) return;
  await say(`Il Libro trema: tutte le ${R.SLOTS} caselle sono piene! Una voce annuncia il quiz finale. Servono ${R.QUIZ_OK} risposte giuste su 10.`);
  let good = 0; for (const [n, { q, opts, ok }] of R.quiz().entries()) if (await ask(`${n + 1}/10 · Giuste: ${good}\n${q}`, opts) === ok) good++;
  if (good < R.QUIZ_OK) { s.quizTurn = s.turn + 5; return say(`${good} su 10: non basta. Ripassa il Libro e difendi le tue carte, il quiz tornerà presto.`); }
  s.party = 1; await say(`${good} su 10! Hai vinto Hexa. La voce si abbassa, come se sorridesse: «Torna a Vesperia. Ti stanno aspettando».`);
}
// La festa: arrivano tutti in piazza e si gira liberamente, finché non si parla con Ada.
async function feast() {
  s.party = 2; s.map = 'vesperia'; [s.x, s.y] = START; dir = 'down'; walk = pet = null; s.rivals.forEach(r => r.map = s.map); world(); hud();
  await say('È scesa la sera. In piazza hanno acceso le lanterne, e sono venuti tutti. Per te.', 'Vesperia');
  await say('Fai un giro e saluta chi vuoi. Ada, al suo solito posto, ha in mano la carta 000: parla con lei quando ti va di tornare a casa.');
}
async function farewell() {
  await say('Ada: Eccola, la Benedizione di Vesperia. Ne esiste una sola copia, e da stasera è tua.', '', BLESSING);
  if (!await yes('Ada: Puoi portare nel mondo reale tre carte. Appena le scegli, la festa finisce e torni a casa. Hai salutato tutti?')) return;
  const prize = [];
  while (prize.length < 3) {
    const i = await pickCard(`Quale carta porti a casa? La numero ${prize.length + 1} di 3.`, R.ALL.filter(i => !prize.includes(i)), i => s.homes.includes(i) ? 'storia già vissuta' : rank(i));
    if (i >= 0) prize.push(i); else if (!prize.length) return; else prize.pop();
  }
  await say('Ada: Scelte bellissime. Adesso chiudi gli occhi, e non voltarti: noi ti salutiamo fino all\'ultimo.');
  home = []; hud(); await say('Quando li riapri, sei nella tua stanza. Il Libro è sul tavolo. Le tre carte sono ancora calde.');
  for (const i of prize) { home.push(pic(i)); await say(EPILOGUE[card(i).name], 'A casa', i); }
  const n = new Set([...s.homes, ...prize]).size;
  await say(`# ${title(s)}\nTurni ${s.turn} · Duelli vinti ${s.duels}\nSegreti ${s.secrets.length}/${R.SECRETS.length} · Storie di casa ${n}/${R.SLOTS}`, '', BLESSING);
  await say('Il Libro resta chiuso sul tavolo. Certe notti, però, una casella si illumina: sull\'isola qualcuno sta raccontando la tua storia.', 'Fine');
  await restart(prize);
}
// Le storie già vissute restano per sempre; le tre carte appena scelte si ritrovano nel Libro nuovo.
async function restart(prize = []) {
  s = { ...R.newGame(), look: s.look, homes: [...new Set([...s.homes, ...prize])] }; home = null; dir = 'down'; world(); await intro(prize.filter(i => R.give(s, s.me, i)));
}
async function intro(gifts = []) {
  await say(`Vesperia ti dà il benvenuto! Hai al dito un anello e in mano un Libro ${gifts.length ? 'quasi ' : ''}vuoto. Per aprirlo premi X e di\' «Libro!».`);
  if (gifts.length) await say(`Dentro c'è un biglietto: «Ho tenuto da parte una copia delle tue carte: ${gifts.map(i => card(i).name).join(', ')}. Sapevo di rivederti. Ada».`);
  await say(`Il Libro ha ${R.SLOTS} caselle numerate. Vince chi le riempie tutte per primo, ma ogni carta esiste in poche copie: «B-5» vuol dire rango B, cinque copie in tutto.`);
  if (await yes('Prima di partire: vuoi scegliere il tuo aspetto? Potrai cambiarlo quando vuoi dal Libro.')) await mirror();
  await say('Ada, vicino alla piazza, ti spiega come muoverti. Berta, nel campo di allenamento a sud, ti insegna a combattere e a difendere le tue carte.');
}
async function gain(i, how = 'Hai ottenuto') { await say(`${how} ${card(i).name}!`, '', i); await fit(); await checkEnd(); }
async function fit() {
  for (let L; (L = R.stacks(s.me)).length > R.room(s);) {
    const i = await ask(`Le ${R.room(s)} caselle libere sono piene: quale svuoti? Le sue carte vanno perse.`, L.map(([k, n]) => ({ ...cardOpt(k, `x${n}`), info: '' })));
    if (i >= 0) while (L[i][1]--) R.take(s.me, L[i][0]);
  }
}

/* ---------- luoghi ---------- */
// Si resta nella lista, allo stesso punto, finché non si torna indietro.
async function sellAll() {
  for (let at = 0, note = 'Cosa vendi?'; R.owned(s.me).length;) {
    const L = R.owned(s.me), k = await pickCard(`${note}\nHai ${fl(s.me.gold)}.`, L, k => `x${have(k)} · ${R.sellPrice(s, k)}`, at); if (k < 0) return;
    at = L.indexOf(k); const n = await howMany(`Quante copie di ${card(k).name} vendi?`, k, n => fl(R.sellPrice(s, k, n)));
    if (!n || (k < R.SLOTS && n === have(k) && !await yes(`Non ti resterà nessuna copia di ${card(k).name}: la casella si svuota. Vendi?`, k))) continue;
    note = `${card(k).name} x${n}: ${fl(R.sell(s, k, n))}. Altro?`; save(); hud();
  }
}
const poor = () => say('Non hai abbastanza fiorini.');
const PLACES = {
  async shop() {
    for (let i = 0; ;) {
      const stock = R.SHOPS[s.map];
      i = await ask(`Negozio: "Compro qualsiasi carta, a metà del valore."\nHai ${fl(s.me.gold)}.`, ['Vendi carte', { label: 'Pozione', sub: `${card(R.POTION).base}` }, ...stock.map(k => cardOpt(k, R.free(s, k) ? `${R.value(s, k)}` : 'esaurita')), 'Esci'].map(o => o.info ? { ...o, info: '' } : o), { start: i });
      if (i < 0 || i === stock.length + 2) return;
      if (i === 0) await sellAll();
      else { const k = i === 1 ? R.POTION : stock[i - 2]; if (!R.free(s, k)) await say('Tiratura esaurita.'); else if (R.buyCard(s, k)) await gain(k); else await poor(); }
    }
  },
  async magic() {
    for (; ;) {
      const i = await ask(`Bottega delle Magie: "Le carte magia si vendono solo qui."\nHai ${fl(s.me.gold)}.`, [{ label: 'Bustina di 3 magie', sub: `${R.PACK}` }, 'Esci']); if (i) return;
      const p = R.buyPack(s); if (!p) { await poor(); continue; }
      for (const i of p) await say(`Nella bustina c'è ${card(i).name}!`, '', i); await fit();
    }
  },
  async info() {
    const L = R.CARDS.map((_, i) => i).filter(i => i < R.SLOTS && !s.known.includes(i) && !have(i));
    const i = await pickCard(`Informazioni: "So dove si trova ogni carta. ${R.TIP} fiorini l'una."\nHai ${fl(s.me.gold)}.`, L, k => `${R.code(k)} · ${rank(k)}`); if (i < 0) return;
    if (s.me.gold < R.TIP) return poor(); s.me.gold -= R.TIP; s.known.push(i); await say(R.howTo(i), card(i).name);
  },
  async market() {
    for (; ;) {
      const L = s.market, i = await ask(`Mercato: qui i prezzi li fanno i giocatori.\nHai ${fl(s.me.gold)}.`, [{ label: 'Metti in vendita', sub: 'scegli il prezzo' }, ...L.map(m => ({ ...cardOpt(m.id, `${m.seller < 0 ? 'Tua' : s.rivals[m.seller].name} · ${m.price}`), info: '' })), 'Esci']);
      if (i < 0 || i > L.length) return;
      if (i === 0) {
        for (let at = 0, note = 'Cosa metti in vendita?'; R.nums(s.me).length;) {
          const N = R.nums(s.me), k = await pickCard(note, N, k => `x${have(k)}`, at); if (k < 0) break; at = N.indexOf(k);
          const v = R.value(s, k), P = [.8, 1, 1.3, 1.7].map(x => Math.round(v * x)), p = P[await ask(`Vale circa ${fl(v)}. Più chiedi, più tempo ci vorrà.`, P.map((p, x) => ({ label: ['Svendita', 'Prezzo giusto', 'Caro', 'Carissimo'][x], sub: fl(p) })), { cardId: k })]; if (!p) continue;
          const n = await howMany(`Quante copie di ${card(k).name} metti in vendita a ${fl(p)} l'una?`, k, n => fl(p * n)); if (!n) continue;
          for (let j = 0; j < n; j++) R.list(s, -1, k, p); note = `${card(k).name} x${n} in vendita a ${fl(p)}. Altro?`; save();
        }
      } else {
        const m = L[i - 1], mine = m.seller < 0;
        if (!await yes(mine ? `Ritiri ${card(m.id).name} dal mercato?` : `Compri ${card(m.id).name} per ${fl(m.price)}?`, m.id)) continue;
        if (!R.buyListing(s, m)) await poor(); else await gain(m.id, mine ? 'Hai ripreso' : 'Hai comprato');
      }
    }
  },
  async home() { await say(s.cured.length < R.CURES.length ? 'Bussi. Da dietro la porta si sente solo tossire.' : 'Dalla finestra aperta arriva profumo di pane e musica di fisarmonica.'); },
  // Morra cinese: il gesto tradisce l'avversario tre volte su quattro.
  async arena() {
    const prize = R.contestPrize(s), HAND = ['Sasso', 'Carta', 'Forbici'], TELL = ['stringe forte le nocche', 'tiene il palmo ben disteso', 'muove due dita di continuo'];
    if (s.contest === R.contestNow(s)) return say(`Hai già partecipato. Il prossimo concorso comincia tra ${8 - s.turn % 8} turni.`, 'Arena');
    if (!await yes(`Concorso di morra cinese! Batti tre avversari di fila e vinci ${card(prize).name}${R.free(s, prize) ? '' : ' (esaurita: 300 fiorini)'}. Partecipi?`, prize)) return;
    s.contest = R.contestNow(s);
    for (let n = 0, note = ''; n < 3;) {
      const foe = Math.floor(Math.random() * 3), hint = Math.random() < .75 ? foe : Math.floor(Math.random() * 3), i = await ask(`${note}Avversario ${n + 1} di 3: ${TELL[hint]}.`, HAND);
      if (i < 0) continue;
      if (i === foe) note = `Pari, ${HAND[foe]} per entrambi. `; else if (i === (foe + 1) % 3) { n++; note = `${HAND[i]} batte ${HAND[foe]}! `; } else return say(`${HAND[foe]} batte ${HAND[i]}. Sei fuori dal concorso.`, 'Arena');
    }
    if (R.give(s, s.me, prize)) await gain(prize, 'Hai vinto'); else { s.me.gold += 300; await say('Hai vinto 300 fiorini!', 'Arena'); }
  },
  async dice() {
    const roll = () => 2 + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6);
    while (await ask(`Sala dei Dadi: "Indovina quattro volte se il prossimo tiro è più alto o più basso e vinci una carta."\nHai ${fl(s.me.gold)}.`, [{ label: 'Gioca', sub: '100' }, 'Esci']) === 0) {
      if (s.me.gold < 100) { await poor(); continue; } s.me.gold -= 100; save();
      let now = roll(), n = 0, note = '';
      while (n < 4) {
        const i = await ask(`${note}Sul tavolo c'è ${now}. (${n}/4)`, ['Più alto', 'Più basso']); if (i < 0) continue;
        let next = roll(); while (next === now) next = roll();
        if (next > now !== (i === 0)) { await say(`Esce ${next}. Hai perso.`); break; } n++; note = `Esce ${next}, giusto! `; now = next;
      }
      if (n === 4) { const p = R.casinoPrize(s); if (p !== null) { R.give(s, s.me, p); await gain(p, 'Hai vinto'); } else { s.me.gold += 400; await say('I premi sono finiti: ecco 400 fiorini.'); } }
    }
  },
};
async function rivalTalk(k) {
  const r = s.rivals[k];
  if (!s.met.includes(k)) { s.met.push(k); await say(`Ora il tuo Libro conosce ${r.name}, e il suo conosce te. D'ora in poi potete usare magie l'uno sull'altro.`); }
  const i = await ask(`${r.name}: "${R.RIVALS[k].hi}"\nLibro ${R.nums(r).length}/${R.SLOTS}`, ['Scambia', 'Usa una magia', 'Sfida a duello', 'Saluta']);
  if (i === 0) {
    const mine = await pickCard('Cosa offri?', R.nums(s.me), k => `${rank(k)} · x${have(k)}`); if (mine < 0) return;
    const theirs = await pickCard(`Cosa chiedi a ${r.name}?`, R.nums(r).filter(k => k !== mine), k => `${rank(k)} · ${have(k) ? 'già tua' : 'ti manca'}`); if (theirs < 0) return;
    if (!R.tradeOk(r, mine, theirs)) return say(r.cards[mine] ? 'Quella ce l\'ho già.' : 'La mia è più rara. Non se ne parla.', r.name);
    R.move(s.me, r, mine); R.move(r, s.me, theirs); await say('Affare fatto!', r.name); await gain(theirs);
  } else if (i === 1) {
    const k = await pickCard(`Quale magia usi su ${r.name}?`, R.owned(s.me).filter(R.isAttack), k => `x${have(k)}`); if (k >= 0) await attack(k, r);
  } else if (i === 2 && !R.rested(s, r)) await say(`Ho ancora i lividi dell'ultima volta. Riprova tra ${r.rest - s.turn} turni.`, r.name);
  else if (i === 2 && await yes(`Chi perde il duello cede una carta numerata. Sfidi ${r.name}?`)) { await duelWith(r); await turn(); }
}
async function duelWith(r) {
  r.rest = s.turn + R.REST;
  const won = await combat(R.rival(s, r), { r }); if (won) s.duels++; if (won && s.hp >= R.maxHp(s) * .75) await reveal('perfetto');
  const can = R.stealable(s, won ? r : s.me); if (!can.length) return say('Non c\'è nessuna carta in palio.');
  if (!won) { const i = R.pick(can); R.move(s.me, r, i); s.hp = Math.ceil(R.maxHp(s) / 2); return say(`${r.name} si prende ${card(i).name}.`, '', i); }
  let i = -1; while (i < 0) i = await pickCard(`Hai vinto! Quale carta prendi a ${r.name}?`, can, k => `${rank(k)} · ${have(k) ? 'già tua' : 'ti manca'}`);
  R.move(r, s.me, i); await gain(i);
}
async function talk(n) {
  if (s.party) return n.who === 'Ada' ? farewell() : say((n.line ?? LINES[n.who])(s), n.who);
  if (n.k !== undefined) return rivalTalk(n.k);
  if (n.who === 'Ada') return ada();
  if (n.who === 'Lia') return lia();
  if (n.who === 'Fosco') return fosco();
  if (n.who === 'Berta') return berta();
  if (n.who === 'Manichino') return dummy();
  if (R.CURES.some(q => q.who === n.who)) return patient(n.who);
  const Q = R.QUESTS.filter(q => q.who === n.who), i = await ask(`${n.who}: "Mi serve una mano. In cambio ho carte rare."`, [...Q.map(q => ({ label: card(q.gives).name, sub: rank(q.gives), id: q.gives })), 'Saluta']); if (!Q[i]) return;
  const q = Q[i]; if (!s.known.includes(q.gives)) s.known.push(q.gives);
  const text = `${n.who}: "${q.text}"\nVuole: ${R.wants(q)}.`;
  if (!R.free(s, q.gives)) return say(`${text}\nTiratura esaurita: per ora non può darti niente.`);
  if (!R.canPay(s, q)) return say(`${text}\nTi manca ancora qualcosa.`, '', q.gives);
  if (await yes(`${text} Accetti?`, q.gives) && R.payQuest(s, q)) await gain(q.gives);
}
async function ada() {
  const tips = [
    ['Come trovo le carte?', 'Ogni carta numerata ha una sola origine: negozi, concorsi, mostri, forzieri o persone che la cambiano con altre carte. Le informazioni si comprano qui a Vesperia, oppure usa la magia Guida.'],
    ['Come si combatte?', `Con quattro mosse alla volta. I colpi semplici sono gratis, gli altri consumano Aura (PA), che torna un po' a ogni turno. Accanto al suo nome leggi se l'avversario sta per attaccare, mai con quale mossa. Se sta per colpire forte, difenditi con ${B.MOVES.Velo.name} o fallo saltare. Un mostro sconfitto diventa una carta, che ti dice anche quale ramo teme.`],
    ['Come imparo mosse nuove?', `Apri il Libro, poi Mosse. A ogni livello ricevi un punto da spendere nella pagina Impara: ogni riga è un ramo, e si va da sinistra a destra. Nella pagina In uso scegli le ${B.SLOTS} mosse da portare in battaglia, e puoi cambiarle quando vuoi.`],
    ['Cos\'è l\'Aura?', 'È l\'energia che spendi per usare le mosse: i PA, la barra blu sotto i tuoi PV. All\'inizio di ogni scontro è piena, e torna un po\' a ogni turno.'],
    ['A cosa servono i rami?', `Sono in cerchio: ${B.TYPES.map((x, i) => `${x} batte ${B.TYPES[(i + 1) % 6]}`).join(', ')}. Quello in cui spendi più punti diventa il tuo, segnato con una stella: le sue mosse fanno più danno, quelle dei rami lontani di meno.`],
    ['E i duelli?', 'Chi perde cede una carta numerata. Si combatte con le mosse, come contro i mostri, ma non si può fuggire e si beve una pozione sola. Durante il duello nessuno può usare magie o rubare carte.'],
    ['Gli altri possono allearsi?', `Sì, contro chi è in testa. Se hai almeno ${R.HUNT} caselle piene e stacchi tutti di ${R.LEAD}, ti cercano, e quando uno ti trova hai poco tempo per prepararti o cambiare zona. Intanto danno le loro carte al più avanti tra loro: è lui quello da sfidare o derubare. Dopo un duello, vinto o perso, un giocatore resta fuori dall'alleanza per ${R.REST} turni. Nel Libro, alla voce Giocatori, vedi chi ti dà la caccia.`],
    ['E le magie?', 'Si comprano solo a Runara, oltre la Zona Rossa. Per attaccare un giocatore devi averlo incontrato ed essere nella sua zona. Tieni sempre un Muro nel Libro: gli altri faranno lo stesso. Se non vuoi che lo usino, bloccalo prima con un Sigillo.'],
    ['Cosa vuol dire materializzare?', 'Trasformi una carta nell\'oggetto vero. Una pozione ti cura, ma una carta numerata materializzata non torna più nel Libro. Alcune, però, nel posto giusto, davanti alla persona giusta o al momento giusto, fanno succedere qualcosa. Se la carta vibra, ci sei.'],
    ['Ci sono segreti?', `Ce ne sono ${R.SECRETS.length}. Nel Libro trovi un indizio per ognuno, e le descrizioni delle carte non mentono quasi mai. Guarda bene anche rocce e alberi: qualcuno luccica.`],
    ['Cosa succede alla fine?', `Con ${R.SLOTS} caselle piene comincia un quiz sulle carte. Leggile bene, non limitarti a collezionarle.`],
  ];
  for (let i = 0; ;) { i = await ask('Ada: "Chiedi pure, sono qui per questo."', [...tips.map(t => t[0]), 'Saluta'], { start: i }); if (!tips[i]) return; await say(tips[i][1], 'Ada'); }
}

async function lia() {
  const L = R.SECRETS.filter(q => !s.secrets.includes(q.key) && !s.told.includes(q.key)); if (!L.length) return say('Non ho più niente da insegnarti. Il resto è nel tuo Libro.', 'Lia');
  const q = L[await ask(`Lia: "Custodisco i segreti di quest'isola e di tutte le altre. Te ne spiego uno per ${fl(R.HINT)}."\nHai ${fl(s.me.gold)}.`, [...L.map(q => ({ label: q.name, sub: `${R.HINT}` })), 'Saluta'])]; if (!q) return;
  if (s.me.gold < R.HINT) return poor(); s.me.gold -= R.HINT; s.told.push(q.key); await say(q.how, 'Lia');
}

// Chi ha sbagliato ramo può ricominciare, a pagamento.
async function fosco() {
  for (let i = 0; ;) {
    i = await ask(`Fosco: "Qui sotto l'Aura rimbomba. Se la tua ha preso la strada sbagliata, posso farglielo dimenticare."\nHai ${fl(s.me.gold)}.`, [{ label: 'Azzera l\'albero', sub: `${R.FORGET}` }, 'Come si sceglie un ramo?', 'Saluta'], { start: i });
    if (i === 1) await say('Guarda chi vuoi battere. Forza e Forgia reggono a lungo, Lancio e Muta colpiscono in fretta, Comando toglie le mosse agli altri. E chi completa un ramo può studiare l\'Enigma.', 'Fosco');
    else if (i !== 0) return;
    else if (!s.skills.length) await say('Il tuo albero è ancora vuoto. Che cosa dovrei cancellare?', 'Fosco');
    else if (await yes(`Dimentichi ${s.skills.length} mosse e riprendi tutti i punti. Costa ${fl(R.FORGET)}. Procedi?`)) { if (R.forget(s)) await say('Ascolta l\'eco... ecco. Silenzio. Adesso puoi ricominciare.', 'Fosco'); else await poor(); }
  }
}

/* ---------- campo di allenamento ---------- */
// Tutto succede su una copia della partita: carte, PV ed esperienza alla fine tornano com'erano.
async function gym(fn) { real = s; s = structuredClone(s); Object.assign(s, { hp: R.maxHp(s), halo: 0, seals: [], lock: null }); try { await fn(); } finally { s = real; real = null; } }
const sparring = (name, type, moves, hp, more) => { const lv = R.lv(s); return B.fighter(name, lv, Math.round(hp * (1 + .07 * (lv - 1))), type, moves, more); };
async function dummy() {
  for (let i = 0; ;) {
    i = await ask('Un manichino di paglia. Sembra che ti stia aspettando.', [{ label: 'Prova le tue mosse', sub: 'sta fermo' }, { label: 'Prova una mossa nuova', sub: 'dall\'albero' }, { label: 'Allenati sul serio', sub: 'risponde' }, 'Lascia stare'], { start: i }); if (i < 0 || i > 2) return;
    let k; if (i === 1) { k = B.TREE.flat()[await ask('', treeOpts(() => ({})), { cols: 3, look: 'tree' })]; if (!k) continue; }
    await gym(async () => { if (k) { s.moves = [k.key, ...s.moves.filter(x => x !== k.key).slice(0, 3)]; if (!s.skills.includes(k.key)) s.skills = [...s.skills, k.key]; } await combat(sparring('Manichino', null, [B.MOVES.Colpo, B.MOVES.Velo, STRAW], 60, { still: i < 2 })); });
  }
}
const STRAW = { name: 'Testata di paglia', type: null, cost: 0, power: 8, fx: 'charge' };
async function berta() {
  for (let i = 0; ;) {
    i = await ask('Berta: "Qui si impara senza perdere niente: le carte te le presto io. Da dove cominciamo?"', ['Come si combatte', 'Rubare e difendersi', { label: 'Duello di prova', sub: 'le tue mosse' }, 'Saluta'], { start: i }); if (i < 0 || i > 2) return;
    await gym([fightLesson, theftLesson, async () => { const won = await combat(sparring('Berta', 2, ['Colpo', 'Velo', 'Spillo', 'Raffica'].map(k => B.MOVES[k]), 22), { r: {} }); if (won !== null) await say(won ? 'Bel colpo! Là fuori adesso mi preoccuperei per gli altri.' : 'Ci sei quasi. Riprova quando vuoi, qui non costa niente.', 'Berta'); }][i]);
  }
}
async function fightLesson() {
  const W = R.WAIT, [colpo, velo, sfera] = ['Colpo', 'Velo', 'Sfera'].map(k => B.MOVES[k].name);
  Object.assign(s, { moves: ['Colpo', 'Velo', 'Sfera'], skills: ['Sfera'] }); s.me.cards = { [R.POTION]: 1 };
  const won = await combat(sparring('Berta', 2, [B.MOVES.Colpo, B.MOVES.Spillo], 42), { r: {}, coach: [
    [`A ogni turno scegliamo una mossa a testa. ${colpo} è la più semplice e non costa niente. Colpiscimi, non mi offendo.`, W, colpo],
    [`Le altre mosse consumano Aura, i PA sotto la tua barra: un po' torna a ogni turno. ${sfera} appartiene al ramo Lancio, che batte il mio, Comando. Farà molto più male.`, { name: 'Pugno pesante', type: 2, cost: 0, power: 9, fx: 'charge' }, sfera],
    [`Prima di scegliere guarda accanto al mio nome: vedi se sto per attaccare o no, ma mai con quale mossa. Adesso arriva un colpo forte. Usa ${velo}: subisci un terzo del danno e recuperi Aura.`, null, velo],
    ['Adesso fai da te. Se ti serve, hai anche una pozione.', B.MOVES.Colpo],
  ] });
  if (won !== null) await say(`${won ? 'Hai capito tutto.' : 'Non importa chi vince, importa aver capito.'} Nei duelli veri chi perde cede una carta numerata, quindi arrivaci con tutti i PV: la fontana qui sopra è gratis.`, 'Berta');
}
async function theftLesson() {
  const r = { name: 'Berta', cards: { 0: 1, 4: 1, 12: 1 } }; s.me.cards = { [R.COLPO]: 1, 7: 1, 9: 1 };
  await say('Con le magie d\'attacco puoi prendere le carte agli altri. Serve essere nella stessa zona: parli con un giocatore e scegli «Usa una magia». Provale su di me.', 'Berta');
  const want = await pickCard('Colpo Grosso prende la carta che vuoi. Quale scegli?', R.nums(r)); await follow(R.flight(s, s.me, r, R.COLPO, want < 0 ? undefined : want));
  await say('Ecco, l\'hai fatta tua. Però anche gli altri possono farlo a te. Ti do un Muro, che annulla una magia: adesso ti attacco io.', 'Berta');
  s.me.cards[R.MURO] = 1; r.cards[R.SCIPPO] = 1; const n = R.nums(s.me).length; await follow(R.flight(s, r, s.me, R.SCIPPO));
  await say(`${R.nums(s.me).length === n ? 'Perfetto, non ho preso niente.' : 'Visto? Se subisci, la carta se ne va.'} Rimbalzo invece rimanda la magia a chi l'ha lanciata. E chi se la vede tornare può rispondere ancora, con un Muro o un altro Rimbalzo, finché uno dei due non ha più difese.`, 'Berta');
  Object.assign(s.me.cards, { [R.SCIPPO]: 1, [R.MURO]: 1, [R.RIMBALZO]: 2 }); r.cards[R.RIMBALZO] = 2; delete r.cards[R.MURO];
  await say('Proviamo. Lanciami questo Scippo: io ho due Rimbalzi, tu due Rimbalzi e un Muro.', 'Berta', R.SCIPPO); await follow(R.flight(s, s.me, r, R.SCIPPO));
  await say('Tutto qui. Tieni sempre una difesa nel Libro. Con un Sigillo puoi bloccare quella di un altro prima di attaccarlo, e Aureola e Cassaforte ti proteggono anche quando sei distratto.', 'Berta');
}

/* ---------- Valfioca ---------- */
async function beg(text, who) {
  const G = [50, 200, 500], n = G[await ask(`${text}\nHai ${fl(s.me.gold)}.`, [...G.map(n => ({ label: 'Dai', sub: fl(n) })), 'Non ora'])]; if (!n) return;
  if (s.me.gold < n) return poor(); s.me.gold -= n; s.alms += n; hud();
  if (s.alms < R.ALMS) return say(R.pick(['Grazie, grazie! Corriamo a comprare lo sciroppo.', 'Che cuore grande! Con questi arriviamo a domani.', 'Grazie! Il dottore dice che con altri soldi, forse...']), who);
  await say(`Hai dato ${fl(s.alms)}, e a Valfioca tossiscono tutti come prima. Un silenzio imbarazzato, poi qualcuno parla.`);
  await say('Sei stato troppo buono con noi per non dirti la verità. Le medicine non servono: è il denaro che non ci guarisce. Ma da quando siamo malati ognuno di noi fa sempre lo stesso sogno, dove qualcuno apre un Libro e una carta diventa vera, proprio davanti a noi. Vieni a chiederci che cosa sogniamo.', 'Tilde');
}
async function patient(who) {
  const q = R.CURES.find(q => q.who === who);
  if (s.cured.includes(who)) return say(q.thanks, who);
  if (s.alms >= R.ALMS) return say(`${q.sick}\n${q.hint}`, who);
  await beg(`${who}: ${q.sick}\n${who === 'Pino' ? '(Ti mostra il cappello vuoto.)' : 'Mi aiuti con le medicine?'}`, who);
}
async function treat(k, q) {
  const got = R.heal(s, q); await say(`${card(k).name} diventa vera davanti a ${q.who}. Il male se ne va, piano, come neve al sole.`, '', k); await say(q.thanks, q.who);
  if (got !== null) await gain(got, `${q.who} ti regala`); else await say(`La carta che voleva darti è esaurita: ricevi 800 fiorini.`);
  if (s.cured.length === R.CURES.length) await reveal('valfioca');
}

/* ---------- segreti ---------- */
const front = () => { const [, dx, dy] = Object.values(DIR).find(d => d[0] === dir); return [s.x + dx, s.y + dy]; };
const personAt = (x, y) => people().find(n => n.x === x && n.y === y);
const around = () => { const [x, y] = front(), n = personAt(x, y); return { map: s.map, here: map().cells[s.y][s.x], cell: map().cells[y]?.[x], door: doorAt(x, y)?.act, who: n?.who, k: n?.k, hour: new Date().getHours() }; };
async function reveal(q, c) {
  if (typeof q === 'string') q = R.SECRETS.find(x => x.key === q); if (s.secrets.includes(q.key)) return;
  const { text, got, horde } = R.discover(s, q, c); world(); await say(text, 'Segreto'); toast(`Segreto ${s.secrets.length} di ${R.SECRETS.length}: ${q.name}`);
  for (const i of got) await gain(i);
  if (!horde) return;
  let m; for (let n = 0; n < 3; n++) if (!await hunt(m = R.MOBS[R.pick(map().mobs)])) return;
  const i = R.id(m.drop); if (R.give(s, s.me, i)) await gain(i, 'Scappando, il branco ha perso'); else { s.me.gold += 400; await say('Scappando, il branco ha perso 400 fiorini.'); }
}
async function secrets() {
  for (let i = 0; i >= 0;) i = await ask('', R.SECRETS.map(q => { const ok = s.secrets.includes(q.key); return { label: ok ? q.name : '???', sub: ok ? 'scoperto' : s.told.includes(q.key) ? 'spiegato' : '', info: ok || s.told.includes(q.key) ? `${q.name}\n${q.how}` : `Indizio\n${q.clue}` }; }), { start: i });
}

async function stories() {
  for (let i = 0; i >= 0;) i = await ask('', R.ALL.map(i => { const ok = s.homes.includes(i), { name } = card(i); return { label: name, sub: ok ? 'vissuta' : '', cls: ok ? 'got' : 'off', info: ok ? EPILOGUE[name] : 'Che cosa succede se la porti a casa? Lo scopri scegliendola alla fine della partita.' }; }), { start: i, look: 'stories' });
}

/* ---------- Libro ---------- */
async function book() {
  for (let i = 0; ;) {
    const who = s.met.map(k => s.rivals[k]), hunters = s.rivals.filter(r => R.allied(s, r));
    i = await ask(`Libro!\nCaselle piene ${R.nums(s.me).length}/${R.SLOTS}${s.halo ? ` · Aureola ${s.halo}` : ''}`, [{ label: 'Caselle numerate', sub: `${R.nums(s.me).length}/${R.SLOTS}` }, { label: 'Caselle libere', sub: `${R.freeUsed(s.me)}/${R.room(s)}` }, { label: 'Giocatori', sub: `${who.length}/${s.rivals.length}` }, { label: 'Mosse', sub: spare() ? `${pts(spare())} da usare` : `Lv ${R.lv(s)}` }, { label: 'Segreti', sub: `${s.secrets.length}/${R.SECRETS.length}` }, 'Aspetto', { label: 'Storie di casa', sub: `${s.homes.length}/${R.SLOTS}` }, 'Nuova partita', 'Chiudi'], { start: i });
    if (i === 0) { if (await pages()) return; }
    else if (i === 1) { if (await loosePage()) return; }
    else if (i === 2) await say(`${R.ranking(s).map(a => a === s.me || who.includes(a) ? `${a.name} ${R.nums(a).length}${a === s.me ? '' : ` (${MAPS[a.map].name})`}` : `??? ${R.nums(a).length}`).join(' · ')}${hunters.length ? `\nAlleati contro di te: ${hunters.map(r => r.name).join(', ')}. Le carte vanno a ${R.chief(s).name}.` : ''}`, 'Classifica');
    else if (i === 3) { if (await moves()) return; }
    else if (i === 4) await secrets();
    else if (i === 5) await mirror();
    else if (i === 6) await stories();
    else if (i === 7) { if (await ask('Vuoi cancellare questa partita e ricominciare?', ['No', 'Sì']) === 1) return restart(); }
    else return;
  }
}
const spare = () => B.points(R.lv(s), s.skills);
const TINT = ['#e4593f', '#f2a02c', '#4aa35c', '#7a5bc4', '#3f7fd6', '#e0609a'];
const about = (m, note = '') => `# ${m.name}\n${m.type === null ? 'Mossa di base' : `Ramo ${B.TYPES[m.type]}`} · ${m.cost ? `costa ${m.cost} PA` : 'gratis'}${m.power ? ` · potenza ${m.power}${m.fx === 'multi' ? ' a colpo' : ''}` : ''}\n${note}${m.desc}`;
const pts = n => n === 1 ? '1 punto' : `${n} punti`;
// L'albero come si vede: una riga per ramo, con il nome davanti, e le mosse in fila da sinistra a destra. f aggiunge a ogni mossa quello che serve.
const treeOpts = (f, corner = el('div')) => B.TREE.flatMap((L, t) => L.map((m, i) => {
  const row = el('div', `${B.TYPES[t]}${B.nature(s.skills) === t ? ' ★' : ''}`, 'branch tint'); row.style.setProperty('--t', TINT[t]); row.append(el('i', `batte ${B.TYPES[(t + 1) % 6]}`));
  return { label: m.name, brief: m.brief, tint: TINT[t], info: about(m), before: i ? [] : [...(t ? [] : [corner, ...[1, 2, 3].map(n => el('div', pts(n), 'step'))]), row], ...f(m) };
}));
const NEAR = { 1.2: ' È il tuo ramo: +20% di danno.', .85: ' È lontano dal tuo ramo: -15% di danno.', .7: ' È opposto al tuo ramo: -30% di danno.' };
// Due pagine: le quattro mosse da portare in battaglia, e l'albero dove se ne imparano altre. Restituisce true se si è scoperto un segreto.
async function moves() {
  if (!s.skills.length) await say('Nella pagina Impara ogni riga è un ramo: si parte da sinistra e si va avanti. Ogni livello ti dà un punto da spendere. Nella pagina In uso scegli le quattro mosse da portare in battaglia.');
  for (let at = 0, now = spare() ? 1 : 0; ;) {
    const { lv, xp, next } = B.level(s.xp), tabs = { names: ['In uso', 'Impara'], now }, got = m => s.skills.includes(m.key), full = s.moves.length === B.SLOTS; let L, opts;
    if (now) {
      const corner = el('div', `Hai ${pts(spare())}`, 'have'); if (next) corner.append(el('i', `altro tra ${next - xp} esp.`));
      L = B.TREE.flat(); opts = treeOpts(m => {
        const no = !got(m) && B.lacks(lv, s.skills, m), own = B.nature(s.skills);
        return { sub: got(m) ? '✓' : no ? '' : '+', cls: got(m) ? 'got' : no ? 'off' : 'can', info: `${about(m)}${m.power && own !== null ? NEAR[B.affinity(own, m.type)] ?? '' : ''}\n${got(m) ? `Imparata${s.moves.includes(m.key) ? ', ed è in uso.' : '. Per usarla in battaglia, sceglila nella pagina In uso.'}` : no ? `Bloccata. ${no}` : `Premi per impararla: costa ${pts(m.tier + 1)}, ne hai ${spare()}.`}` };
      }, corner);
    } else {
      // I posti sono sempre quattro, anche vuoti: le righe restano allineate a quelle sotto.
      const rest = B.knows(lv, s.skills).filter(k => !s.moves.includes(k)); L = [...Array.from({ length: B.SLOTS }, (_, i) => B.MOVES[s.moves[i]]), ...rest.map(k => B.MOVES[k])];
      opts = L.map((m, i) => ({ before: i ? i === B.SLOTS ? [el('div', 'Le altre che conosci', 'step')] : [] : [el('div', `In battaglia ${s.moves.length}/${B.SLOTS}`, 'step')],
        ...(m ? { label: m.name, brief: m.brief, sub: m.cost ? `${m.cost} PA` : 'gratis', tint: TINT[m.type], cls: i < B.SLOTS ? 'got' : '', info: `${about(m)}\n${i < B.SLOTS ? 'Premi per toglierla dalla battaglia.' : full ? 'Premi per scambiarla con una delle quattro in battaglia.' : 'Premi per portarla in battaglia.'}` } : { label: 'Posto libero', cls: 'off', info: 'Posto libero\nScegli qui sotto una mossa da portare in battaglia.' }) }));
    }
    at = await ask('', opts, { cols: now ? 3 : 2, look: now ? 'tree' : 'tree use', start: at, tabs });
    if (at < 0) return false; if (at >= 100) { now = at - 100; at = 0; continue; }
    const m = L[at]; if (!m) continue;
    if (!now) {
      if (at >= B.SLOTS) await equip(m.key); else if (s.moves.length > 1) s.moves.splice(at, 1); else await say('Almeno una mossa ti serve.');
      save();
    } else if (!got(m)) {
      const no = B.lacks(lv, s.skills, m); if (no) { await say(no); continue; }
      if (!await yes(`${about(m)}\nLa impari per ${pts(m.tier + 1)}? Ne hai ${spare()}.`)) continue;
      s.skills.push(m.key); await learned(m.key); if (B.TREE[m.type].every(got) && !s.secrets.includes('ramo')) { await reveal('ramo'); return true; }
    }
  }
}
async function learned(k) {
  if (s.moves.length < B.SLOTS) await say(`Hai imparato ${B.MOVES[k].name}! È già tra le mosse in uso.`);
  await equip(k, `Hai imparato ${B.MOVES[k].name}! In battaglia ne porti ${B.SLOTS}. `);
}
async function equip(k, note = '') {
  if (s.moves.length < B.SLOTS) return s.moves.push(k);
  const j = await ask(`${note}Quale lasci per ${B.MOVES[k].name}?`, [...s.moves.map(k => ({ label: B.MOVES[k].name, brief: B.MOVES[k].brief, info: about(B.MOVES[k]) })), 'Tengo queste'], { start: B.SLOTS }); if (s.moves[j]) s.moves[j] = k;
}
// Lo specchio: ogni pressione passa alla scelta successiva.
async function mirror() {
  for (let at = 0; ;) {
    const L = WARDROBE.filter(([k]) => k !== 'hatColor' || PEOPLE.me.hat), now = ([k, , C]) => Math.max(0, C.findIndex(c => c[1] === PEOPLE.me[k])), c = document.createElement('canvas'), q = c.getContext('2d');
    c.width = 300; c.height = 430; q.fillStyle = '#bfe6f3'; q.fillRect(0, 0, 300, 430); q.drawImage(personSheet('me', 'down', 0, 14), 30, -28, 240, 396); ['left', 'up', 'right'].forEach((d, i) => q.drawImage(personSheet('me', d, 0, 8), 22 + i * 90, 318, 76, 125));
    at = await ask('Lo specchio ti guarda. Tocca una voce per cambiarla.', [...L.map(w => ({ label: w[1], sub: w[2][now(w)][0] })), 'Torna come all\'inizio', 'Fatto'], { start: at, cardId: c });
    if (at < 0 || at > L.length) return save();
    if (at === L.length) s.look = {}; else s.look[L[at][0]] = (now(L[at]) + 1) % L[at][2].length;
    world();
  }
}
async function pages() {
  const names = [0, 1, 2, 3].map(p => R.code(p * 10));
  for (let i = 0, now = 0; ;) {
    const L = R.CARDS.slice(now * 10, now * 10 + 10).map((c, k) => now * 10 + k), hint = k => s.known.includes(k) ? R.howTo(k) : 'Non sai ancora come si ottiene.';
    i = await ask('', L.map(k => have(k) ? { ...cardOpt(k, R.code(k)), cls: card(k).rank } : { label: R.code(k), sub: rank(k), cls: 'empty', info: `Casella ${R.code(k)} · ${s.known.includes(k) ? `${card(k).name} · ` : ''}${rank(k)}, ${R.copies(s, k)} in circolazione\n${hint(k)}` }), { cols: 5, start: i, tabs: { names, now } });
    if (i < 0) return false; if (i >= 100) { now = i - 100; i = 0; continue; } const k = L[i]; if (!have(k)) continue;
    const seal = s.seals.includes(Math.floor(k / 10)) ? ' Al sicuro in Cassaforte.' : '';
    if (await ask(`Ne hai ${have(k)}. In circolazione ${R.copies(s, k)} su ${card(k).limit}.${seal}\nVale circa ${fl(R.value(s, k))}.`, ['Indietro', 'Materializza'], { cardId: k }) === 1 && await useItem(k)) return true;
  }
}
// Restituisce true se si è scoperto un segreto: il Libro si chiude per mostrare cosa è cambiato.
async function useItem(k) {
  const c = around(), sick = R.cureFor(s, k, c), q = !sick && R.secretFor(s, k, c), left = have(k) - 1;
  if (k < R.SLOTS && !await yes(`${q || sick ? 'La carta vibra tra le tue dita. ' : ''}${left ? `Ne materializzi una? Te ne ${left > 1 ? `resteranno ${left}` : 'resterà una'}.` : `Materializzata, ${card(k).name} lascia il Libro per sempre. Continui?`}`, k)) return false;
  if (sick) { await treat(k, sick); return true; }
  if (!q) { await say(R.materialize(s, k)); return false; }
  if (q.key === 'stella') { c.wish = await pickCard('La stella ti ascolta. Quale carta desideri?', R.CARDS.map((_, i) => i).filter(i => i < R.SLOTS && i !== k && R.free(s, i)), i => `${rank(i)} · ${have(i) ? 'già tua' : 'ti manca'}`); if (c.wish < 0) return false; }
  await reveal(q, c); return true;
}
// Restituisce true se il Libro si deve chiudere: la magia ti ha spostato o hai scoperto un segreto.
async function loosePage() {
  for (let i = 0; ;) {
    const L = R.stacks(s.me); if (!L.length) { await say('Le caselle libere sono vuote.'); return false; }
    i = await ask('', L.map(([k, n]) => ({ ...cardOpt(k, `x${n}`), cls: card(k).rank ?? card(k).kind })), { cols: 5, start: i }); if (i < 0) return false;
    const [k] = L[i], kind = card(k).kind, verb = { spell: 'Usa', item: 'Materializza', num: 'Materializza' }[kind];
    if (await ask(`Ne hai ${have(k)}.`, ['Indietro', ...(verb ? [verb] : [])], { cardId: k }) !== 1) continue;
    if (kind === 'spell' ? await castFromBook(k) : await useItem(k)) return true;
  }
}
async function castFromBook(k) {
  const spend = () => R.take(s.me, k), met = s.met.map(i => s.rivals[i]);
  const who = async (text, L, none) => { if (!L.length) { await say(none); return null; } return L[await ask(text, L.map(r => ({ label: r.name, sub: `${R.nums(r).length}/${R.SLOTS}` })))] ?? null; };
  const go = (m, x, y) => { spend(); Object.assign(s, { map: m, x, y }); };
  if (R.isAttack(k)) {
    const here = met.filter(r => r.map === s.map), none = 'Qui non c\'è nessun giocatore che conosci.';
    if (k === R.GABELLA) { if (!here.length) await say(none); else { for (const f of R.levy(s, here)) await follow(f); await fit(); await checkEnd(); } return false; }
    const r = await who('Su chi?', here, none); if (r) await attack(k, r); return false;
  }
  if (k === R.MURO || k === R.RIMBALZO) { await say('Tienila nel Libro: potrai usarla quando qualcuno ti attacca.'); return false; }
  if (k === R.SIGILLO) {
    if (s.lock) { await say(`Hai già bloccato ${card(s.lock.i).name} di ${s.rivals[s.lock.k].name}. Prima di un altro Sigillo usa una magia su quel giocatore.`); return false; }
    const r = await who('A chi blocchi una carta?', met.filter(r => r.map === s.map), 'Qui non c\'è nessun giocatore che conosci.'); if (!r) return false;
    const i = await pickCard(`Quale carta di ${r.name} blocchi?`, R.guards(r), i => `x${r.cards[i]}`);
    if (i >= 0 && R.seal(s, s.rivals.indexOf(r), i)) await say(`La carta ${card(i).name} di ${r.name} è bloccata: non potrà usarla contro la tua prossima magia.`, '', i);
    return false;
  }
  if (k === R.AUREOLA) { spend(); s.halo += 5; await say(`L'Aureola ti protegge dalle prossime ${s.halo} magie.`); }
  if (k === R.CASSAFORTE) {
    const P = [0, 1, 2, 3].filter(p => !s.seals.includes(p)), i = await ask('Quali caselle chiudi in Cassaforte?', P.map(p => `${R.code(p * 10)}–${R.code(p * 10 + 9)}`));
    if (P[i] !== undefined) { spend(); s.seals.push(P[i]); await say('Quelle caselle sono al sicuro dai furti, per sempre.'); }
  }
  if (k === R.SPIATA) { const r = await who('Quale Libro vuoi aprire?', met, 'Non hai ancora incontrato nessuno.'); if (r) { spend(); await ask(`Libro di ${r.name}: ${fl(r.gold)}, si trova a ${MAPS[r.map].name}.`, R.owned(r).map(i => ({ ...cardOpt(i, i < R.SLOTS && !have(i) ? 'ti manca' : `x${r.cards[i]}`), cls: card(i).rank ?? card(i).kind })), { cols: 5 }); } }
  if (k === R.GUIDA) { const i = await pickCard('Di quale carta vuoi sapere l\'origine?', R.CARDS.map((_, i) => i).filter(i => i < R.SLOTS && !s.known.includes(i)), i => `${R.code(i)} · ${rank(i)}`); if (i >= 0) { spend(); s.known.push(i); await say(R.howTo(i), card(i).name); } }
  if (k === R.BIGLIETTO) { const i = await ask('Dove vuoi andare?', s.visited.map(m => MAPS[m].name)); if (i >= 0) { const m = s.visited[i], [x, y] = LAND[m]; go(m, x, y); await say(`Eccoti a ${MAPS[m].name}!`); return true; } }
  if (k === R.MAGNETE) { const r = await who('Chi vuoi raggiungere?', met, 'Non hai ancora incontrato nessuno.'); if (r) { const [x, y] = MAPS[r.map].spots[s.rivals.indexOf(r)], [, dx, dy] = Object.values(DIR).find(([, a, b]) => !solid(x + a, y + b, r.map)); go(r.map, x + dx, y + dy); await say(`Atterri accanto a ${r.name}!`); return true; } }
  if (k === R.COPIA) { const i = await pickCard('Quale carta copi?', R.nums(s.me).filter(i => R.free(s, i))); if (i >= 0) { spend(); R.give(s, s.me, i); await gain(i, 'Hai copiato'); } }
  return false;
}
const LAND = { vesperia: [11, 9], runara: [10, 9], porto: [9, 9], valfioca: [9, 7] };
async function attack(k, r) {
  if (k === R.GABELLA) { for (const f of R.levy(s, [r])) await follow(f); }
  else {
    let want; if (k === R.COLPO) { want = await pickCard(`Quale carta vuoi da ${r.name}?`, R.nums(r), i => `${rank(i)} · ${have(i) ? 'già tua' : 'ti manca'}`); if (want < 0) return; }
    await follow(R.flight(s, s.me, r, k, want));
  }
  await fit(); await checkEnd();
}

/* ---------- scontri: le regole sono in battle.js ---------- */
const PLAN = { attack: 'Sta per attaccare', heavy: 'Sta per colpire forte', calm: 'Per ora non attacca' };
function bars() {
  const { A, F } = battle, line = (n, max, cls) => { const i = el('i', '', n / max < .3 ? 'low' : ''), d = el('div', '', `bar ${cls}`); i.style.width = `${n / max * 100}%`; d.append(i); return d; };
  const box = (e, x, name, more = []) => { e.replaceChildren(el('span', name), line(x.hp, x.max, ''), ...more, el('small', B.status(x))); e.hidden = false; };
  box($('foe'), F, `${F.name} Lv ${F.lv}${F.type === null ? '' : ` · ${B.TYPES[F.type]}`}`, battle.plan ? [el('b', battle.sure ?? PLAN[battle.plan], `plan ${battle.plan}`)] : []); box($('hero'), A, `Lv ${A.lv} · PV ${A.hp}/${A.max} · PA ${A.pe}`, [line(A.pe, A.maxPe, 'pe')]);
}
const leave = () => { battle = null; $('foe').hidden = $('hero').hidden = true; $('screen').classList.remove('battle'); };
// Un'azione dello scontro: resta il tempo di leggerla, oppure Z per andare avanti.
const beat = (text, tag) => new Promise(done => {
  speak(text, tag); $('say').className = 'box wait'; $('say').focus();
  const end = () => { clearTimeout(timer); ui = null; $('say').hidden = true; done(); }, timer = setTimeout(end, 900 + text.length * 22);
  ui = { ok: end, back: end };
});
// true vinto, false perso, null fuga. r è l'altro giocatore, se è un duello: da lì non si scappa.
// coach: una lezione, turno per turno [spiegazione, mossa dell'avversario, mossa richiesta].
async function combat(F, { boss, r, coach = [] } = {}) {
  const A = R.you(s); battle = { A, F, t: -9999 }; $('screen').classList.add('battle'); hud();
  let at = 0, drunk = false, note = F.still ? 'Non si muove. Colpiscilo quanto vuoi.' : r || real ? `${F.name} si mette in guardia.` : `${F.name} ti sbarra la strada!`;
  try {
    for (let n = 0; ; n++) {
      const [teach, plan, must] = coach[n] ?? [], foe = F.st.stun || F.still ? null : F.load ?? plan ?? B.think(F, A); let me = null, first = '';
      // L'avversario ha già scelto: se ne vede il tipo, e il nome solo con il Terzo Occhio o contro chi non può mentire.
      battle.plan = B.intent(F, foe); battle.sure = foe && (r?.sincere || A.st.eye) ? `Sta per ${foe.fx === 'charge' && foe !== F.load ? 'preparare' : 'usare'} ${foe.name}` : undefined; bars();
      if (teach) { if (!n) await say(note); await say(teach, 'Berta'); note = must ? `Scegli ${must}.` : 'Tocca a te.'; }
      while (!me && !A.st.stun) {
        // Senza un attacco che si possa usare adesso, Colpo c'è sempre.
        const M = A.moves.some(m => m.power && !B.blocked(A, m)) ? A.moves : [...A.moves, B.MOVES.Colpo];
        const more = [['Pozione', `x${have(R.POTION)}`, `Recuperi PV, ma usi il turno.${r ? ' Una sola per duello.' : ''}`], ...(real ? [['Basta così', '', 'Finisci l\'allenamento.']] : r ? [] : [['Fuggi', '', 'Di solito funziona. Di solito.']])];
        at = await ask(note, [...M.map(m => { const v = B.versus(m.type, F.type); return { label: m.name, brief: m.brief, sub: m.cost ? `${m.cost} PA` : '', tint: TINT[m.type], cls: B.blocked(A, m) ? 'off' : '', info: about(m, m.power && v !== 1 ? `${v > 1 ? 'Efficace' : 'Poco efficace'} contro ${B.TYPES[F.type]}.\n` : '') }; }), ...more.map(([label, sub, info]) => ({ label, sub, info }))], { cols: 2, start: at });
        if (at < 0) { at = 0; continue; } const what = more[at - M.length]?.[0];
        if (!what) { const no = B.blocked(A, M[at]); if (no) note = no; else me = M[at]; }
        else if (what === 'Pozione') { if (!have(R.POTION) || (r && drunk)) note = r && drunk ? 'Una sola pozione per duello.' : 'Non hai pozioni.'; else { drunk = true; first = `# Pozione\n${R.materialize(s, R.POTION)}`; A.hp = s.hp; me = R.WAIT; } }
        else { if (real) return null; if (!boss && Math.random() < .7) { await say('Sei fuggito.'); return null; } first = 'Non riesci a fuggire!'; me = R.WAIT; }
        if (me && must && me.name !== must) { me = null; note = `Per ora prova con ${must}.`; }
      }
      battle.plan = null; const beats = B.round(A, F, me, foe); s.hp = Math.max(F.hp ? 0 : 1, A.hp);
      // Il turno è già deciso: qui si guarda, un'azione alla volta.
      if (first) { bars(); await beat(first, 'Tu'); }
      for (const b of beats) {
        const i = b.x === A ? 0 : 1; Object.assign(battle, { A: b.after[0], F: b.after[1], hits: b.hits, lunge: b.hit ? i : null, t: performance.now() }); bars();
        await beat(`# ${b.name}\n${b.log.join('\n')}`, i ? F.name : 'Tu');
      }
      note = 'Tocca a te.'; Object.assign(battle, { A, F }); bars();
      if (!F.hp) { await say(F.name === 'Manichino' ? 'Il manichino va in pezzi, poi si rimette in piedi da solo.' : `${F.name} ${r ? 'si arrende!' : 'è sconfitto!'}`); if (!real) await grow(F, !!r); return true; }
      if (!A.hp) { const n = r || real ? 0 : R.faint(s); await say(real ? 'Sei a terra. Per fortuna era solo un allenamento.' : r ? 'Hai perso il duello.' : `Sei a terra. Ti risvegli a Vesperia${n ? `: hai perso ${n} carte dalle caselle libere` : ''}.`); return false; }
    }
  } finally { leave(); }
}
async function grow(F, duel) {
  const was = s.xp, up = R.gainXp(s, F, duel); toast(`+${s.xp - was} esperienza`); if (!up) return;
  await say(`Livello ${up.lv}! Hai di nuovo tutti i PV, e un punto per imparare una mossa: apri il Libro, poi Mosse.`); for (const k of up.moves) await learned(k);
}
async function hunt(m, boss) {
  if (!await combat(R.wild(m), { boss })) return false;
  const got = R.capture(s, m); if (boss && !got.length) await say('La sua carta è esaurita: trovi 800 fiorini.');
  for (const i of got) await gain(i, i < R.SLOTS ? 'Ha lasciato' : 'Il mostro diventa una carta:'); return true;
}

/* ---------- mappa ---------- */
// I rivali sono personaggi come gli altri, fermi al loro posto nella zona in cui si trovano.
const people = (m = s.map) => [...MAPS[m].npcs, ...(s.party === 2 ? GUESTS.filter(n => n.comes(s)) : []), ...s.rivals.flatMap((r, k) => { if (r.map !== m) return []; const [x, y] = MAPS[m].spots[k]; return (x === s.x && y === s.y && m === s.map) ? [] : [RIVAL_NPC[k] = { ...RIVAL_NPC[k], who: r.name, k, x, y }]; })];
const RIVAL_NPC = R.RIVALS.map(() => ({ dir: 'down' }));
const doorAt = (x, y) => map().houses.find(h => y === h.y + h.h - 1 && x === h.x + Math.floor(h.w / 2));
const chestAt = (x, y, m = s.map) => { const c = MAPS[m].chest; return !!c && c[0] === x && c[1] === y && s.turn >= (s.chests[m] || 0); };
const bossAt = (x, y, m = s.map) => { const b = MAPS[m].boss; return !!b && b[0] === x && b[1] === y && s.turn >= (s.boss[m] || 0); };
const solid = (x, y, m = s.map) => { const M = MAPS[m], c = M.cells[y]?.[x], exit = M.exits.some(e => e[0] === x && e[1] === y); return (!exit && (!c || 'T#wo='.includes(c))) || M.houses.some(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) || people(m).some(n => n.x === x && n.y === y) || chestAt(x, y, m) || bossAt(x, y, m); };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
function act() {
  const [x, y] = front(), n = personAt(x, y), h = doorAt(x, y), q = R.glints(s).find(q => q.at[1] === x && q.at[2] === y);
  if (q && !s.party) return run(() => reveal(q));
  if (n) { (n.k === undefined ? n : RIVAL_NPC[n.k]).dir = OPP[dir]; return run(() => talk(n)); }
  if (s.party) return h && run(() => say('È chiuso: sono tutti in piazza.', h.name));
  if (h) return run(PLACES[h.act]);
  if (bossAt(x, y)) return run(async () => {
    const m = s.map, b = R.BOSSES[map().boss[2]]; if (!await yes(m === 'porto' ? 'Capitan Mareggia: "Palla prigioniera, tu contro la mia ciurma. Se vinci, il Faro è tuo."' : 'Un gigante di ruggine blocca il passaggio. Lo sfidi?')) return;
    const game = s; if (await hunt(b, true) && game === s) s.boss[m] = s.turn + 15; await turn();
  });
  if (chestAt(x, y)) return run(async () => { const i = R.CHESTS[s.map]; s.chests[s.map] = s.turn + 30; if (i !== undefined && R.give(s, s.me, i)) await gain(i, 'Nel forziere c\'è'); else { const n = i === undefined ? 600 : 150; s.me.gold += n; await say(`Nel forziere ci sono ${fl(n)}!`); } });
  if (map().cells[y]?.[x] === 'o') return run(async () => { s.hp = R.maxHp(s); await say('L\'acqua della fontana ti rimette in forze.'); if (!s.fonts.includes(s.map)) s.fonts.push(s.map); if (s.fonts.length === 3) await reveal('fonti'); });
}
function arrive() {
  if (s.party) return;
  const e = map().exits.find(e => e[0] === s.x && e[1] === s.y);
  if (e) { [, , s.map, s.x, s.y] = e; pet = null; if (LAND[s.map] && !s.visited.includes(s.map)) s.visited.push(s.map); hud(); save(); toast(map().name); if (s.map === 'valfioca' && s.alms < R.ALMS && s.cured.length < R.CURES.length) run(() => beg('Appena entri ti circondano, pallidi e infreddoliti. «Siamo tutti malati! Ci servono soldi per le medicine. Qualche fiorino, per favore...»')); return; }
  const due = ++steps % 40 === 0;
  if ('re'.includes(map().cells[s.y][s.x]) && Math.random() < .12) run(async () => { await hunt(R.MOBS[R.pick(map().mobs)]); await turn(); });
  else if (due) run(turn);
}
const held = [];
function update(t) {
  if (walk) { if (t - walk.t < 170) return; walk = null; arrive(); }
  if (busy || !held.length) return;
  const [d, dx, dy] = DIR[held.at(-1)]; dir = d;
  if (doorAt(s.x + dx, s.y + dy) && d === 'up') { held.length = 0; return act(); }
  if (!solid(s.x + dx, s.y + dy)) { pet = { fx: pet?.x ?? s.x, fy: pet?.y ?? s.y, x: s.x, y: s.y }; walk = { t, fx: s.x, fy: s.y }; s.x += dx; s.y += dy; }
}
let scene = null, pet = null;
// Rimette il mondo d'accordo con la partita: passerella dell'isola e aspetto di chi gioca.
const world = () => { openIsle(s.secrets.includes('isola')); dress(s.look, s.secrets.includes('ritratto')); scene = null; };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function drawMap(t) {
  const m = map(), W = m.cells[0].length * T, H = m.cells.length * T, k = walk ? Math.min(1, (t - walk.t) / 170) : 1;
  if (scene?.m !== m) scene = { m, ...paintMap(m) };
  const px = (walk ? walk.fx + (s.x - walk.fx) * k : s.x) * T, py = (walk ? walk.fy + (s.y - walk.fy) * k : s.y) * T;
  const snap = v => Math.round(v * K) / K, cx = snap(Math.max(0, Math.min(W - 240, px - 112))), cy = snap(Math.max(0, Math.min(H - 160, py - 72)));
  g.drawImage(scene.ground, cx * K, cy * K, 240 * K, 160 * K, 0, 0, 240, 160);
  g.strokeStyle = '#ffffffb0'; g.lineWidth = 1; g.lineCap = 'round';
  for (const [x, y, p] of scene.water) { const a = still ? 1 : .5 + .5 * Math.sin(t / 900 + p), l = 3 + 4 * a; g.beginPath(); g.moveTo(x - cx, y - cy); g.quadraticCurveTo(x - cx + l / 2, y - cy - 1.6, x - cx + l, y - cy); g.stroke(); }
  const man = (name, d, f, x, y) => ({ img: personSheet(name, d, f), x: x - 2, y: y - 17, w: 20, h: 33, base: y + 15, man: true }), list = scene.things.filter(o => o.x < cx + 240 && o.x + o.w > cx && o.y < cy + 160 && o.y + o.h > cy);
  const figure = (who, d, x, y, z) => MOB_ART[who] ? { img: mobSheet(who, 4), x: x * T + 8 - z / 2, y: y * T + 15 - z, w: z, h: z, base: y * T + 15 } : man(who, d, 0, x * T, y * T);
  if (m.chest && chestAt(...m.chest)) { const [x, y] = m.chest; list.push({ img: chest(), x: x * T - 2, y: y * T - 3, w: 20, h: 20, base: y * T + 15 }); }
  if (m.boss && bossAt(m.boss[0], m.boss[1])) { const [x, y, who] = m.boss; list.push(figure(who, 'left', x, y, 34)); }
  people().forEach(n => list.push(figure(n.who, n.dir, n.x, n.y, 26)));
  list.push(man('me', dir, walk ? 1 + (s.x + s.y & 1) : 0, px, py));
  if (pet && s.secrets.includes('luna')) list.push({ img: mobSheet('Gufolo', 4), x: (pet.fx + (pet.x - pet.fx) * k) * T, y: (pet.fy + (pet.y - pet.fy) * k) * T - 2 - (still ? 0 : Math.abs(Math.sin(t / 200))), w: 16, h: 16, base: (pet.fy + (pet.y - pet.fy) * k) * T + 14 });
  for (const o of list.sort((a, b) => a.base - b.base)) {
    if (o.man) { g.fillStyle = '#1d244040'; g.beginPath(); g.ellipse(o.x - cx + 10, o.y - cy + 31, 5.5, 1.9, 0, 0, 7); g.fill(); }
    g.drawImage(o.img, o.x - cx, o.y - cy, o.w, o.h);
  }
  if (s.map === 'valfioca') for (const { who, x, y } of m.npcs) if (!s.cured.includes(who)) g.drawImage(ailing(), x * T + 9 - cx, y * T - 17 - cy + (still ? 0 : Math.sin(t / 500 + x)), 10, 10);
  if (s.map === 'grotta') { const q = g.createRadialGradient(px + 8 - cx, py - cy, 34, px + 8 - cx, py - cy, 130); q.addColorStop(0, '#14102e00'); q.addColorStop(1, '#14102eb0'); g.fillStyle = q; g.fillRect(0, 0, 240, 160); }
  if (s.party) return feastLights(g, t, cx, cy, still);
  // Un luccichio breve ogni quattro secondi, sopra i nascondigli non ancora trovati.
  for (const { at: [, x, y] } of R.glints(s)) { const a = still ? .7 : Math.sin(Math.min(1, t % 4000 / 700) * Math.PI) * 3.5; if (a < .1) continue; g.fillStyle = '#fff8d0'; g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(x * T + 10 - cx + (i % 2 ? .25 : 1) * a * Math.cos(i * Math.PI / 4), y * T + 2 - cy + (i % 2 ? .25 : 1) * a * Math.sin(i * Math.PI / 4)); g.fill(); }
}
function drawBattle(t) {
  g.drawImage(backdrop(s.map === 'isola' ? 'porto' : ['rossa', 'bosco', 'porto', 'grotta'].includes(s.map) ? s.map : 'prato', K), 0, 0, 240, 160);
  const { A, F, hits = [0, 0] } = battle, { name } = F, dt = t - battle.t, blink = i => hits[i] && dt < 300 && Math.floor(t / 60) % 2, bob = still ? 0 : Math.sin(t / 400), go = i => battle.lunge === i && dt < 320 && !still ? Math.sin(dt / 320 * Math.PI) * 16 : 0;
  // Chi prepara un colpo forte si accende di rosso.
  if (F.load && F.hp) { const q = g.createRadialGradient(179, 45, 12, 179, 45, 56); q.addColorStop(0, `rgba(228,73,63,${still ? .7 : .6 + .25 * Math.sin(t / 160)})`); q.addColorStop(1, 'rgba(228,73,63,0)'); g.fillStyle = q; g.fillRect(120, 0, 120, 105); }
  if (!blink(1) && F.hp) MOB_ART[name] ? g.drawImage(mobSheet(name, 8), 138 - go(1), 4 + bob + go(1) / 2, 82, 82) : g.drawImage(personSheet(name, 'down', 0, 20), 151 - go(1), -3 + bob + go(1) / 2, 54, 89);
  if (!blink(0)) g.drawImage(personSheet('me', 'up', 0, 20), 21 + go(0), 28 - go(0) / 2, 74, 122);
  // Il danno sale dal bersaglio, con il colore del ramo che l'ha colpito.
  if (dt < 1000) [[A, 58, 58], [F, 179, 40]].forEach(([x, a, b], i) => {
    if (!hits[i]) return; const col = TINT[x.mark] ?? '#ffffff';
    if (dt < 350 && !still) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 8; k++) { const u = k * Math.PI / 4, r = 10 + dt / 14; g.moveTo(a + r * .55 * Math.cos(u), b + r * .55 * Math.sin(u)); g.lineTo(a + r * Math.cos(u), b + r * Math.sin(u)); } g.stroke(); }
    g.font = "15px 'RocknRoll One',sans-serif"; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#1d2440'; const y = b - 12 - (still ? 0 : dt / 70); g.strokeText(`-${hits[i]}`, a, y); g.fillStyle = col; g.fillText(`-${hits[i]}`, a, y);
  });
}
function drawHome() {
  g.drawImage(homeRoom(home.length), 0, 0, 240, 160); g.drawImage(personSheet('me', 'down', 0, 20), 100, 40, 50, 82);
  home.forEach((c, n) => { g.fillStyle = '#1d2440'; g.fillRect(155 + n * 28, 15, 26, 20.5); g.fillStyle = '#f2b632'; g.fillRect(156 + n * 28, 16, 24, 18.5); g.drawImage(c, 157.5 + n * 28, 17.5, 21, 15.5); });
}
function frame(t) { if (!battle) update(t); battle ? drawBattle(t) : home ? drawHome() : drawMap(t); requestAnimationFrame(frame); }

/* ---------- comandi ---------- */
const ALIAS = { w: 'ArrowUp', a: 'ArrowLeft', s: 'ArrowDown', d: 'ArrowRight', Enter: 'z', ' ': 'z', Escape: 'x' };
const norm = e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; return ALIAS[k] ?? k; };
function press(k, repeat) {
  if (DIR[k]) { if (ui) ui.move?.(k); else { if (!busy && !walk) dir = DIR[k][0]; if (!held.includes(k)) held.push(k); } return true; }
  if (k !== 'z' && k !== 'x') return false;
  if (repeat) return true;
  if (ui) k === 'z' ? ui.ok() : ui.back(); else if (!busy && !walk) k === 'z' ? act() : run(s.party ? () => say('Il Libro è pieno, e per stasera può restare chiuso. Quando vuoi tornare a casa, parla con Ada.') : book);
  return true;
}
const release = k => { const i = held.indexOf(k); if (i >= 0) held.splice(i, 1); };
addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey && press(norm(e), e.repeat)) e.preventDefault(); });
addEventListener('keyup', e => release(norm(e)));
addEventListener('blur', () => held.length = 0);
$('say').onclick = () => { if ($('menu').hidden) ui?.ok(); };
document.querySelectorAll('#pad button').forEach(b => {
  b.onpointerdown = e => { e.preventDefault(); press(b.dataset.k); };
  b.onpointerup = b.onpointercancel = b.onpointerleave = () => release(b.dataset.k);
});

$('c').width = 240 * K; $('c').height = 160 * K; g.scale(K, K); g.imageSmoothingQuality = 'high';
world(); hud(); requestAnimationFrame(frame);
if (refunded) toast(`Nei duelli non si usano più le magie: per le tue ricevi ${fl(refunded)}.`);
if (!saved) run(intro); else if (s.party === 1) run(() => {});

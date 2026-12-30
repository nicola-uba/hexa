import * as R from './rules.js';
import { T, K, PEOPLE, personSheet, mobSheet, chest, paintMap, backdrop } from './art.js';
import { MOB_ART } from './mobs.js';
import { paintCard } from './cards.js';
import { MAPS, openIsle } from './maps.js';

const $ = id => document.getElementById(id), g = $('c').getContext('2d'), KEY = 'hexa-2';
const DIR = { ArrowUp: ['up', 0, -1], ArrowDown: ['down', 0, 1], ArrowLeft: ['left', -1, 0], ArrowRight: ['right', 1, 0] };
let s = R.newGame(), saved = false, dir = 'down', walk = null, steps = 0, busy = false, battle = null, ui = null;
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && MAPS[d.map]) { s = { ...s, ...d }; s.rivals.forEach(R.capGuards); saved = true; } } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { } };
const map = () => MAPS[s.map], fl = n => `${n} fiorini`, card = i => R.CARDS[i], have = i => s.me.cards[i] || 0;
const rank = i => i < R.SLOTS ? `${card(i).rank}-${card(i).limit}` : card(i).type === 'duel' ? 'Duello' : { spell: 'Magia', item: 'Oggetto', mob: 'Mostro' }[card(i).kind];
const el = (tag, text, cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
const pic = (i, scale = 3) => { const e = document.createElement('canvas'); e.width = 80 * scale; e.height = 60 * scale; paintCard(e.getContext('2d'), card(i).name, scale); return e; };

// Chi parla ha il nome su una linguetta e, se è una persona, il ritratto.
const PLACE_NAMES = ['Negozio', 'Arena', 'Mercato', 'Informazioni', 'Bottega delle Magie', 'Sala dei Dadi'];
function speak(text, tag) {
  const m = !tag && text.match(/^([^:]+): ([^]*)$/); if (m && (PEOPLE[m[1]] || PLACE_NAMES.includes(m[1]))) [, tag, text] = m;
  const box = $('say'), kids = [el('span', text, 'text')]; if (tag) kids.unshift(el('b', tag, 'tag'));
  if (PEOPLE[tag] && !battle) { const c = document.createElement('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(personSheet(tag, 'down', 0, 14), 20, 66, 240, 240, 0, 0, 240, 240); kids.unshift(c); }
  box.replaceChildren(...kids); box.hidden = false;
}

/* ---------- finestre: say() aspetta conferma, ask() restituisce l'indice o -1 ---------- */
function show(i) {
  $('card').hidden = i === undefined; if (i === undefined) return;
  const c = card(i), top = el('header', ''), tells = c.kind === 'mob' ? R.MOBS.find(m => m.name === c.name).tells.map(([t, k]) => `${t} → ${R.MOVES[k]}`).join('\n') : '';
  if (i < R.SLOTS) top.append(el('b', R.code(i))); top.append(el('span', c.name), el('b', rank(i)));
  $('card').className = `card ${c.rank ?? c.kind}`; $('card').replaceChildren(top, pic(i, 6), el('p', c.desc + (tells && `\n${tells}`)));
}
// Si salva prima di mostrare ogni messaggio: ricaricare la pagina non annulla furti e sconfitte.
const say = (text, tag, i) => new Promise(done => {
  save(); show(i); speak(text, tag); $('say').className = 'box wait'; $('say').focus();
  const end = () => { ui = null; $('say').hidden = $('card').hidden = true; hud(); done(); };
  ui = { ok: end, back: end };
});
// tabs: pagine del Libro { names, now }. Cambiare pagina restituisce 100 + il suo numero.
const ask = (text, opts, { cols = 1, start = 0, cardId, tabs } = {}) => new Promise(done => {
  show(cardId); speak(text); $('say').className = 'box';
  const m = $('menu'), end = i => { ui = null; m.hidden = $('say').hidden = $('card').hidden = $('tabs').hidden = true; hud(); done(i); };
  m.className = `box ${{ 1: '', 2: 'pair', 5: 'grid' }[cols]}`; $('tabs').hidden = !tabs;
  if (tabs) $('tabs').replaceChildren(...tabs.names.map((n, i) => { const b = el('button', n, i === tabs.now ? 'now' : ''); b.tabIndex = -1; b.onclick = () => end(100 + i); return b; }));
  m.replaceChildren(...opts.map((o, i) => {
    const b = document.createElement('button'), { label, sub, id, cls } = typeof o === 'string' ? { label: o } : o;
    if (id !== undefined) b.append(pic(id)); b.append(el('span', label)); if (sub) b.append(el('small', sub));
    if (cls) b.className = cls; b.onclick = () => end(i); return b;
  }));
  m.hidden = false; m.scrollTop = 0;
  const kids = [...m.children]; let at = Math.max(0, Math.min(start, kids.length - 1));
  const mark = i => { if (!kids[i]) return; at = i; if (opts[i].info) speak(opts[i].info); };
  m.onfocusin = e => mark(kids.indexOf(e.target.closest('button')));
  mark(at); kids[at]?.focus();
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
  $('hud').replaceChildren(el('b', map().name), ...[fl(s.me.gold), `Libro ${R.nums(s.me).length}/${R.SLOTS}`, `PV ${s.hp}/${R.maxHp(s)}`].map(x => el('span', x)));
  $('hud').hidden = !!battle;
}
async function run(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; hud(); save(); } }

/* ---------- turno dei rivali e fine partita ---------- */
async function turn() {
  const { news, attack, duel } = R.rivalTurn(s); news.forEach(toast);
  if (attack) await defend(attack);
  if (duel !== undefined) { const r = s.rivals[duel]; await say('Hai belle carte. Me ne basta una.', r.name); await duelWith(r); }
  await checkEnd();
}
async function defend({ k, sp, want }) {
  const r = s.rivals[k], G = s.halo ? [] : R.guards(s.me); let def;
  if (G.length) { const i = await ask(`${r.name}: «Libro! ${card(sp).name}!»\nCome rispondi?`, [...G.map(i => cardOpt(i, `x${have(i)}`)), 'Subisci'].map(o => o.info ? { ...o, info: '' } : o), { cardId: sp }); def = G[i]; }
  else await say(`«Libro! ${card(sp).name}!»`, r.name, sp);
  const res = R.cast(s, r, s.me, sp, want, def); await say(res.text, '', res.got); await fit();
}
async function checkEnd() {
  const w = R.winner(s); if (!w) return;
  if (w !== s.me) { await say(`${w.name} ha riempito tutte le ${R.SLOTS} caselle prima di te. La partita è sua.`); return restart(); }
  if (s.turn < s.quizTurn) return;
  await say(`Il Libro trema: tutte le ${R.SLOTS} caselle sono piene! Una voce annuncia il quiz finale. Servono ${R.QUIZ_OK} risposte giuste su 10.`);
  let good = 0; for (const [n, { q, opts, ok }] of R.quiz().entries()) if (await ask(`${n + 1}/10 · Giuste: ${good}\n${q}`, opts) === ok) good++;
  if (good < R.QUIZ_OK) { s.quizTurn = s.turn + 5; return say(`${good} su 10: non basta. Ripassa il Libro e difendi le tue carte, il quiz tornerà presto.`); }
  await say(`${good} su 10! Ricevi la carta 000, la Benedizione di Vesperia. Hai vinto Hexa!`);
  const prize = []; while (prize.length < 3) { const i = await pickCard(`Puoi portare tre carte nel mondo reale. Scegli la numero ${prize.length + 1}.`, R.nums(s.me).filter(i => !prize.includes(i))); if (i >= 0) prize.push(i); }
  await say(`Torni a casa con ${prize.map(i => card(i).name).join(', ')}. Grazie per aver giocato!`); return restart();
}
async function restart() { s = R.newGame(); isle(); await intro(); }
async function intro() {
  await say('Vesperia ti dà il benvenuto! Hai al dito un anello e in mano un Libro vuoto. Per aprirlo premi X e di\' «Libro!».');
  await say(`Il Libro ha ${R.SLOTS} caselle numerate. Vince chi le riempie tutte per primo, ma ogni carta esiste in poche copie: «B-5» vuol dire rango B, cinque copie in tutto.`);
  await say('Ada, vicino alla piazza, ti spiega come muoverti.');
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
      const i = await ask(`Bottega delle Magie: "Le carte magia si vendono solo qui."\nHai ${fl(s.me.gold)}.`, [{ label: 'Bustina di 3 magie', sub: `${R.PACK}` }, { label: '3 magie da duello', sub: `${R.DUEL_PACK}` }, 'Esci']); if (i < 0 || i > 1) return;
      const p = R.buyPack(s, s.me, i === 1); if (!p) { await poor(); continue; }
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
  // Morca cinese: il gesto tradisce l'avversario tre volte su quattro.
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
  const { won, clean } = await duel(r); if (won && clean) await reveal('perfetto');
  const can = R.stealable(s, won ? r : s.me); if (!can.length) return say('Non c\'è nessuna carta in palio.');
  if (!won) { const i = R.pick(can); R.move(s.me, r, i); s.hp = Math.ceil(R.maxHp(s) / 2); return say(`${r.name} si prende ${card(i).name}.`, '', i); }
  let i = -1; while (i < 0) i = await pickCard(`Hai vinto! Quale carta prendi a ${r.name}?`, can, k => `${rank(k)} · ${have(k) ? 'già tua' : 'ti manca'}`);
  R.move(r, s.me, i); await gain(i);
}
async function talk(n) {
  if (n.k !== undefined) return rivalTalk(n.k);
  if (n.who === 'Ada') return ada();
  if (n.who === 'Lia') return lia();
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
    ['Come si combatte?', 'Ogni mostro ha atteggiamenti che si ripetono, e per ognuno c\'è una sola mossa giusta. Catturato, diventa una carta: rileggila nel Libro per ricordare i suoi punti deboli.'],
    ['E i duelli?', 'Contro un altro giocatore scegliete insieme: Colpisci batte Afferra, Afferra batte Para, Para batte Colpisci. I suoi gesti aiutano, ma a volte finge, e se ripeti sempre la stessa mossa se ne accorge. Le magie da duello, in vendita a Runara, fanno danni o li parano, ma chi le usa resta scoperto. Durante il duello nessuno può rubare carte.'],
    ['E le magie?', 'Si comprano solo a Runara, oltre la Zona Rossa. Per attaccare un giocatore devi averlo incontrato ed essere nella sua zona. Tieni sempre un Muro nel Libro: gli altri faranno lo stesso con te.'],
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

/* ---------- segreti ---------- */
const front = () => { const [, dx, dy] = Object.values(DIR).find(d => d[0] === dir); return [s.x + dx, s.y + dy]; };
const personAt = (x, y) => people().find(n => n.x === x && n.y === y);
const around = () => { const [x, y] = front(), n = personAt(x, y); return { map: s.map, here: map().cells[s.y][s.x], cell: map().cells[y]?.[x], door: doorAt(x, y)?.act, who: n?.who, k: n?.k, hour: new Date().getHours() }; };
async function reveal(q, c) {
  if (typeof q === 'string') q = R.SECRETS.find(x => x.key === q); if (s.secrets.includes(q.key)) return;
  const { text, got, horde } = R.discover(s, q, c); isle(); await say(text, 'Segreto'); toast(`Segreto ${s.secrets.length} di ${R.SECRETS.length}: ${q.name}`);
  for (const i of got) await gain(i);
  if (!horde) return;
  let m; for (let n = 0; n < 3; n++) if (!await hunt(m = R.MOBS[R.pick(map().mobs)])) return;
  const i = R.id(m.drop); if (R.give(s, s.me, i)) await gain(i, 'Scappando, il branco ha perso'); else { s.me.gold += 400; await say('Scappando, il branco ha perso 400 fiorini.'); }
}
async function secrets() {
  for (let i = 0; i >= 0;) i = await ask('', R.SECRETS.map(q => { const ok = s.secrets.includes(q.key); return { label: ok ? q.name : '???', sub: ok ? 'scoperto' : s.told.includes(q.key) ? 'spiegato' : '', info: ok || s.told.includes(q.key) ? `${q.name}\n${q.how}` : `Indizio\n${q.clue}` }; }), { start: i });
}

/* ---------- Libro ---------- */
async function book() {
  for (let i = 0; ;) {
    const who = s.met.map(k => s.rivals[k]);
    i = await ask(`Libro!\nCaselle piene ${R.nums(s.me).length}/${R.SLOTS}${s.halo ? ` · Aureola ${s.halo}` : ''}`, [{ label: 'Caselle numerate', sub: `${R.nums(s.me).length}/${R.SLOTS}` }, { label: 'Caselle libere', sub: `${R.freeUsed(s.me)}/${R.room(s)}` }, { label: 'Giocatori', sub: `${who.length}/${s.rivals.length}` }, { label: 'Segreti', sub: `${s.secrets.length}/${R.SECRETS.length}` }, 'Nuova partita', 'Chiudi'], { start: i });
    if (i === 0) { if (await pages()) return; }
    else if (i === 1) { if (await loosePage()) return; }
    else if (i === 2) await say(`${R.ranking(s).map(a => a === s.me || who.includes(a) ? `${a.name} ${R.nums(a).length}${a === s.me ? '' : ` (${MAPS[a.map].name})`}` : `??? ${R.nums(a).length}`).join(' · ')}`, 'Classifica');
    else if (i === 3) await secrets();
    else if (i === 4) { if (await ask('Vuoi cancellare questa partita e ricominciare?', ['No', 'Sì']) === 1) return restart(); }
    else return;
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
  const c = around(), q = R.secretFor(s, k, c), left = have(k) - 1;
  if (k < R.SLOTS && !await yes(`${q ? 'La carta vibra tra le tue dita. ' : ''}${left ? `Ne materializzi una? Te ne ${left > 1 ? `resteranno ${left}` : 'resterà una'}.` : `Materializzata, ${card(k).name} lascia il Libro per sempre. Continui?`}`, k)) return false;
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
    if (k === R.GABELLA) { if (!here.length) await say(none); else { for (const r of R.levy(s, here)) await say(r.text, '', r.got); await fit(); await checkEnd(); } return false; }
    const r = await who('Su chi?', here, none); if (r) await attack(k, r); return false;
  }
  if (k === R.MURO || k === R.RIMBALZO) { await say('Tienila nel Libro: potrai usarla quando qualcuno ti attacca.'); return false; }
  if (card(k).type === 'duel') { await say('Si usa durante i duelli con gli altri giocatori.'); return false; }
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
const LAND = { vesperia: [11, 9], runara: [10, 9], porto: [9, 9] };
async function attack(k, r) {
  if (k === R.GABELLA) { for (const x of R.levy(s, [r])) await say(x.text, '', x.got); }
  else {
    let want; if (k === R.COLPO) { want = await pickCard(`Quale carta vuoi da ${r.name}?`, R.nums(r), i => `${rank(i)} · ${have(i) ? 'già tua' : 'ti manca'}`); if (want < 0) return; }
    const res = R.cast(s, s.me, r, k, want); await say(res.text, '', res.got);
  }
  await fit(); await checkEnd();
}

/* ---------- scontro: true vinto, false perso, null fuga ---------- */
function bars() {
  const box = (e, name, n, max) => { const i = el('i', '', n / max < .3 ? 'low' : ''), d = el('div', '', 'bar'); i.style.width = `${n / max * 100}%`; d.append(i); e.replaceChildren(name, d); e.hidden = false; };
  box($('foe'), battle.m.name, battle.left, battle.m.hits); box($('hero'), `Tu  ${s.hp}/${R.maxHp(s)}`, s.hp, R.maxHp(s));
}
const enter = m => { battle = { m, left: m.hits, hit: 0, hurt: 0 }; $('screen').classList.add('battle'); hud(); bars(); };
const leave = () => { battle = null; $('foe').hidden = $('hero').hidden = true; $('screen').classList.remove('battle'); };
async function fight(m, boss) {
  enter(m);
  let i = 0, note = `${m.name} ti sbarra la strada!`, last;
  try {
    while (battle.left) {
      const now = R.pick(m.tells.filter(t => t !== last || m.tells.length < 2)); last = now;
      for (; ;) {
        i = await ask(`${note}\n${now[0]}`, [...R.MOVES, { label: 'Pozione', sub: `x${have(R.POTION)}` }, 'Fuggi'], { cols: 2, start: i });
        if (i < 0) i = 0; else if (i !== 4) break; else note = have(R.POTION) ? R.materialize(s, R.POTION) : 'Non hai pozioni.'; bars();
      }
      if (i === 5 && !boss && Math.random() < .7) { await say('Sei fuggito.'); return null; }
      if (i === now[1]) { battle.left--; battle.hit = performance.now(); note = 'Mossa giusta!'; }
      else { const d = m.atk + Math.floor(Math.random() * 3); s.hp = Math.max(0, s.hp - d); battle.hurt = performance.now(); note = `${i === 5 ? 'Non riesci a fuggire' : 'Mossa sbagliata'}: perdi ${d} PV.`; }
      bars();
      if (!s.hp) {
        const n = R.faint(s); await say(`${note} Ti risvegli a Vesperia${n ? `: hai perso ${n} carte dalle caselle libere` : ''}.`); return false;
      }
    }
    await say(`${m.name} è sconfitto!`); return true;
  } finally { leave(); }
}
// Duello con un altro giocatore. clean: non si è perso nemmeno un PV. Le regole sono in rules.js.
async function duel(r) {
  const seen = []; enter({ name: r.name, hits: R.duelPv(s, r) });
  let i = 0, note = `${r.name} alza la guardia. Occhio: a volte finge.`, last = {}, drunk = false, clean = true;
  try {
    for (; ;) {
      const foe = last.ices ? { move: null, tell: `${r.name} non può muoversi!` } : R.foeTurn(r, seen); let me = null;
      if (last.iced) await say(`${note}\nSalti una mossa.`);
      else while (me === null) {
        const H = R.hand(s.me); i = await ask(`${note}\n${foe.tell}`, [...R.STANCE.map((x, k) => ({ label: x, sub: `batte ${R.STANCE[(k + 2) % 3]}` })), { label: 'Magia', sub: `x${H.reduce((n, k) => n + have(k), 0)}` }, { label: 'Pozione', sub: `x${have(R.POTION)}` }], { start: i });
        if (i < 0) i = 0; else if (i < 3) seen.push(me = i);
        else if (i === 3) { if (!H.length) note = 'Non hai magie da duello: si comprano a Runara.'; else me = H[await ask('', H.map(k => cardOpt(k, `x${have(k)}`)))] ?? null; }
        else if (drunk || !have(R.POTION)) note = drunk ? 'Una sola pozione per duello.' : 'Non hai pozioni.'; else { drunk = true; me = R.POTION; }
      }
      last = R.clash(s, r, me, foe.move); note = last.text; const t = performance.now();
      s.hp = Math.max(0, s.hp - last.lose); battle.left = Math.max(0, battle.left - last.deal); if (last.deal) battle.hit = t; if (last.lose) { battle.hurt = t; clean = false; }
      battle.cast = [me, foe.move].map(k => k > 2 ? k : null); battle.t = t; bars();
      if (!battle.left) { s.hp = Math.max(1, s.hp); await say(`${note}\n${r.name} si arrende!`); return { won: true, clean }; }
      if (!s.hp) { await say(`${note}\nHai perso il duello.`); return { won: false }; }
    }
  } finally { leave(); }
}
async function hunt(m, boss) {
  if (!await fight(m, boss)) return false;
  const got = R.capture(s, m); if (boss && !got.length) await say('La sua carta è esaurita: trovi 800 fiorini.');
  for (const i of got) await gain(i, i < R.SLOTS ? 'Ha lasciato' : 'Il mostro diventa una carta:'); return true;
}

/* ---------- mappa ---------- */
// I rivali sono personaggi come gli altri, fermi al loro posto nella zona in cui si trovano.
const people = (m = s.map) => [...MAPS[m].npcs, ...s.rivals.flatMap((r, k) => { if (r.map !== m) return []; const [x, y] = MAPS[m].spots[k]; return (x === s.x && y === s.y && m === s.map) ? [] : [RIVAL_NPC[k] = { ...RIVAL_NPC[k], who: r.name, k, x, y }]; })];
const RIVAL_NPC = R.RIVALS.map(() => ({ dir: 'down' }));
const doorAt = (x, y) => map().houses.find(h => y === h.y + h.h - 1 && x === h.x + Math.floor(h.w / 2));
const chestAt = (x, y, m = s.map) => { const c = MAPS[m].chest; return !!c && c[0] === x && c[1] === y && s.turn >= (s.chests[m] || 0); };
const bossAt = (x, y, m = s.map) => { const b = MAPS[m].boss; return !!b && b[0] === x && b[1] === y && s.turn >= (s.boss[m] || 0); };
const solid = (x, y, m = s.map) => { const M = MAPS[m], c = M.cells[y]?.[x], exit = M.exits.some(e => e[0] === x && e[1] === y); return (!exit && (!c || 'T#wo'.includes(c))) || M.houses.some(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) || people(m).some(n => n.x === x && n.y === y) || chestAt(x, y, m) || bossAt(x, y, m); };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
function act() {
  const [x, y] = front(), n = personAt(x, y), h = doorAt(x, y), q = R.glints(s).find(q => q.at[1] === x && q.at[2] === y);
  if (q) return run(() => reveal(q));
  if (n) { (n.k === undefined ? n : RIVAL_NPC[n.k]).dir = OPP[dir]; return run(() => talk(n)); }
  if (h) return run(PLACES[h.act]);
  if (bossAt(x, y)) return run(async () => {
    const m = s.map, b = R.BOSSES[map().boss[2]]; if (!await yes(m === 'porto' ? 'Capitan Mareggia: "Palla prigioniera, tu contro la mia ciurma. Se vinci, il Faro è tuo."' : 'Un gigante di ruggine blocca il passaggio. Lo sfidi?')) return;
    const game = s; if (await hunt(b, true) && game === s) s.boss[m] = s.turn + 15; await turn();
  });
  if (chestAt(x, y)) return run(async () => { const i = R.CHESTS[s.map]; s.chests[s.map] = s.turn + 30; if (i !== undefined && R.give(s, s.me, i)) await gain(i, 'Nel forziere c\'è'); else { const n = i === undefined ? 600 : 150; s.me.gold += n; await say(`Nel forziere ci sono ${fl(n)}!`); } });
  if (map().cells[y]?.[x] === 'o') return run(async () => { s.hp = R.maxHp(s); await say('L\'acqua della fontana ti rimette in forze.'); if (!s.fonts.includes(s.map)) s.fonts.push(s.map); if (s.fonts.length === 3) await reveal('fonti'); });
}
function arrive() {
  const e = map().exits.find(e => e[0] === s.x && e[1] === s.y);
  if (e) { [, , s.map, s.x, s.y] = e; pet = null; if (LAND[s.map] && !s.visited.includes(s.map)) s.visited.push(s.map); hud(); save(); toast(map().name); return; }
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
const isle = () => { openIsle(s.secrets.includes('isola')); scene = null; }, look = () => s.secrets.includes('ritratto') ? 'me2' : 'me';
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
  if (m.chest && chestAt(...m.chest)) { const [x, y] = m.chest; list.push({ img: chest(), x: x * T - 2, y: y * T - 3, w: 20, h: 20, base: y * T + 15 }); }
  if (m.boss && bossAt(m.boss[0], m.boss[1])) { const [x, y, who] = m.boss; list.push(MOB_ART[who] ? { img: mobSheet(who, 4), x: x * T - 9, y: y * T - 19, w: 34, h: 34, base: y * T + 15 } : man(who, 'left', 0, x * T, y * T)); }
  people().forEach(n => list.push(man(n.who, n.dir, 0, n.x * T, n.y * T)));
  list.push(man(look(), dir, walk ? 1 + (s.x + s.y & 1) : 0, px, py));
  if (pet && s.secrets.includes('luna')) list.push({ img: mobSheet('Gufolo', 4), x: (pet.fx + (pet.x - pet.fx) * k) * T, y: (pet.fy + (pet.y - pet.fy) * k) * T - 2 - (still ? 0 : Math.abs(Math.sin(t / 200))), w: 16, h: 16, base: (pet.fy + (pet.y - pet.fy) * k) * T + 14 });
  for (const o of list.sort((a, b) => a.base - b.base)) {
    if (o.man) { g.fillStyle = '#1d244040'; g.beginPath(); g.ellipse(o.x - cx + 10, o.y - cy + 31, 5.5, 1.9, 0, 0, 7); g.fill(); }
    g.drawImage(o.img, o.x - cx, o.y - cy, o.w, o.h);
  }
  // Un luccichio breve ogni quattro secondi, sopra i nascondigli non ancora trovati.
  for (const { at: [, x, y] } of R.glints(s)) { const a = still ? .7 : Math.sin(Math.min(1, t % 4000 / 700) * Math.PI) * 3.5; if (a < .1) continue; g.fillStyle = '#fff8d0'; g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(x * T + 10 - cx + (i % 2 ? .25 : 1) * a * Math.cos(i * Math.PI / 4), y * T + 2 - cy + (i % 2 ? .25 : 1) * a * Math.sin(i * Math.PI / 4)); g.fill(); }
}
const art = {};
function drawBattle(t) {
  g.drawImage(backdrop(s.map === 'isola' ? 'porto' : ['rossa', 'bosco', 'porto'].includes(s.map) ? s.map : 'prato', K), 0, 0, 240, 160);
  const blink = at => t - at < 300 && Math.floor(t / 60) % 2, bob = still ? 0 : Math.sin(t / 400), { name } = battle.m;
  if (!blink(battle.hit) && battle.left) MOB_ART[name] ? g.drawImage(mobSheet(name, 8), 138, 4 + bob, 82, 82) : g.drawImage(personSheet(name, 'down', 0, 20), 151, -3 + bob, 54, 89);
  if (!blink(battle.hurt)) g.drawImage(personSheet(look(), 'up', 0, 20), 21, 28, 74, 122);
  // La magia usata resta visibile per poco davanti a chi l'ha lanciata.
  if (battle.cast && t - battle.t < 1100) battle.cast.forEach((k, i) => { if (k === null) return; const [x, y] = [[70, 52], [112, 34]][i]; art[k] ??= pic(k, 6); g.fillStyle = '#1d2440'; g.beginPath(); g.roundRect(x - 2, y - 2, 52, 40, 3); g.fill(); g.drawImage(art[k], x, y, 48, 36); });
}
function frame(t) { if (!battle) update(t); battle ? drawBattle(t) : drawMap(t); requestAnimationFrame(frame); }

/* ---------- comandi ---------- */
const ALIAS = { w: 'ArrowUp', a: 'ArrowLeft', s: 'ArrowDown', d: 'ArrowRight', Enter: 'z', ' ': 'z', Escape: 'x' };
const norm = e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; return ALIAS[k] ?? k; };
function press(k, repeat) {
  if (DIR[k]) { if (ui) ui.move?.(k); else { if (!busy && !walk) dir = DIR[k][0]; if (!held.includes(k)) held.push(k); } return true; }
  if (k !== 'z' && k !== 'x') return false;
  if (repeat) return true;
  if (ui) k === 'z' ? ui.ok() : ui.back(); else if (!busy && !walk) k === 'z' ? act() : run(book);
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
isle(); hud(); requestAnimationFrame(frame);
if (!saved) run(intro);

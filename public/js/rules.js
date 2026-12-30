// Regole pure: nessun accesso a DOM o canvas, così si provano con node.
const rnd = n => Math.floor(Math.random() * n);
export const pick = a => a[rnd(a.length)];
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

/* ---------- carte: 0-39 numerate (le caselle del Libro), poi magie, pozione, mostri e magie da duello ----------
   I salvataggi usano il numero della carta: quelle nuove si aggiungono solo in fondo. */
export const RANKS = { S: { limit: 2, base: 2500, odds: .09 }, A: { limit: 3, base: 1000, odds: .18 }, B: { limit: 5, base: 400, odds: .35 }, C: { limit: 8, base: 160, odds: .5 }, D: { limit: 12, base: 80, odds: .8 } };
const num = (rank, name, desc) => ({ kind: 'num', rank, name, desc, limit: RANKS[rank].limit, base: RANKS[rank].base });
const spell = (name, type, weight, limit, desc) => ({ kind: 'spell', type, weight, name, desc, limit, base: 100 });
const duel = (name, power, weight, limit, desc) => ({ ...spell(name, 'duel', weight, limit, desc), base: 60, power });

// Mostri: ogni atteggiamento ha una sola mossa giusta. Capire quale è tutto lo scontro.
export const MOVES = ['Colpisci', 'Schiva', 'Aggira', 'Afferra'];
const mob = (name, hits, atk, base, drop, desc, tells) => ({ name, hits, atk, base, drop, desc, tells });
export const MOBS = [
  mob('Tizzolo', 3, 3, 90, 'Barattolo di Tuoni', 'Una fiammella permalosa.', [['La fiamma divampa e si gonfia.', 1], ['La fiamma si fa piccola e azzurra.', 0], ['Rotola in tondo e non ti guarda.', 3]]),
  mob('Ferragno', 3, 4, 120, 'Chiodo del Silenzio', 'Tesse fili di ferro tra le rocce.', [['Alza le zampe di ferro davanti a sé.', 2], ['Ti lancia contro un filo teso.', 1], ['Resta in bilico su tre zampe.', 0]]),
  mob('Fumello', 3, 5, 140, 'Mantello di Nebbia', 'Metà fumo, metà dispetto.', [['Si addensa in una palla compatta.', 3], ['Ti soffia addosso una nube nera.', 1], ['Un nucleo gli brilla dietro la schiena.', 2]]),
  mob('Fungotto', 3, 4, 110, 'Seme Gigante', 'Dorme in piedi e morde nel sonno.', [['Il cappello trema e sparge polvere.', 1], ['Pianta i piedi e chiude gli occhi.', 3], ['Ti carica a testa bassa.', 2]]),
  mob('Gufolo', 4, 5, 160, 'Violino dei Sogni', 'Ti ha visto molto prima di te.', [['Ti fissa senza battere ciglio.', 2], ['Plana verso di te ad artigli aperti.', 1], ['Si posa su un ramo basso.', 3]]),
  mob('Linfante', 4, 6, 180, 'Uovo di Luna', 'Un elefantino di resina, molto appiccicoso.', [['Barrisce e scopre la pancia.', 0], ['Spruzza resina dalla proboscide.', 1], ['Gira la testa per annusare.', 2]]),
];
export const BOSSES = {
  Ruggigante: mob('Ruggigante', 7, 6, 0, 'Cuore di Drago', '', [['Alza entrambi i pugni sopra di te.', 1], ['Una placca gli si stacca dal petto.', 0], ['Un bullone gli sporge dalla schiena.', 2], ['Inciampa e abbassa la testa.', 3]]),
  'Capitan Mareggia': mob('Capitan Mareggia', 9, 6, 0, 'Faro Sommerso', '', [['Carica il tiro fin dietro la schiena.', 1], ['Lancia piano, guardando altrove.', 3], ['Due pirati fanno muro davanti a lui.', 2], ['Resta un attimo senza palla.', 0]]),
};

export const CARDS = [
  num('D', 'Dado Truccato', 'Esce sempre il numero che non ti serve.'),
  num('B', 'Lente del Domani', 'Mostra le cose come saranno, un po\' sfocate.'),
  num('C', 'Bussola Testarda', 'Indica dove vuole andare lei.'),
  num('S', 'Isola Tascabile', 'Basta aggiungere acqua. Abitanti esclusi.'),
  num('D', 'Pane Eterno', 'Ne resta sempre una fetta.'),
  num('C', 'Guanto del Vento', 'Chi lo indossa saluta anche senza volerlo.'),
  num('B', 'Scala senza Fine', 'Si sale benissimo. Scendere è un\'altra storia.'),
  num('A', 'Lama Onesta', 'Taglia soltanto le bugie.'),
  num('D', 'Fischietto Muto', 'Lo sentono soltanto i mostri, e si offendono.'),
  num('C', 'Teiera Infinita', 'Versa tè finché qualcuno dice basta.'),
  num('B', 'Moneta a Tre Facce', 'Testa, croce e un\'opinione personale.'),
  num('D', 'Penna Testimone', 'Scrive solo cose accadute davvero.'),
  num('S', 'Stella Caduta', 'Vorrebbe tornare su, prima o poi.'),
  num('C', 'Orologio Pigro', 'Fa una pausa ogni pomeriggio.'),
  num('B', 'Maschera Sincera', 'Nasconde il viso, non i pensieri.'),
  num('A', 'Chiave Universale', 'Apre ogni porta, comprese quelle dipinte.'),
  num('D', 'Calzino Fortunato', 'L\'altro è finito a qualcuno di molto sfortunato.'),
  num('C', 'Seme Gigante', 'Nessuno ha un vaso abbastanza grande.'),
  num('B', 'Uovo di Luna', 'Si schiude solo a mezzanotte, ma non dice di quando.'),
  num('S', 'Faro Sommerso', 'Guida a casa le navi che sono già affondate.'),
  num('D', 'Ombrello Bugiardo', 'Si apre solo quando c\'è il sole.'),
  num('C', 'Barattolo di Tuoni', 'Non agitare. Davvero.'),
  num('A', 'Corona di Nessuno', 'Chi la porta viene ignorato con grande rispetto.'),
  num('B', 'Violino dei Sogni', 'Suona da solo le canzoni che hai dimenticato.'),
  num('D', 'Candela Fredda', 'La sua fiamma congela la cera.'),
  num('C', 'Lumaca Postina', 'Consegna tutto, ma con i suoi tempi.'),
  num('A', 'Nave in Bottiglia', 'L\'equipaggio chiede quando si riparte.'),
  num('B', 'Ombra in Affitto', 'Si paga a fine mese.'),
  num('S', 'Sospiro di Gigante', 'Guarisce chiunque, e lo spettina.'),
  num('C', 'Quadro Vivo', 'Il paesaggio cambia quando ti annoi.'),
  num('D', 'Bottone Parlante', 'Attacca bottone con chiunque.'),
  num('B', 'Mantello di Nebbia', 'Caldo, leggero e quasi impossibile da ritrovare.'),
  num('A', 'Libro delle Risposte', 'Le domande sono vendute a parte.'),
  num('C', 'Specchio in Ritardo', 'Riflette quello che c\'era un\'ora fa.'),
  num('B', 'Pozzo Tascabile', 'Profondo quanto la tasca che lo contiene.'),
  num('A', 'Cuore di Drago', 'È ancora tiepido.'),
  num('C', 'Chiodo del Silenzio', 'Dove lo pianti, nessuno fa più rumore.'),
  num('S', 'Campana dell\'Alba', 'Quando suona, il sole si affretta.'),
  num('B', 'Rete per Stelle', 'Maglie strette, manico lunghissimo.'),
  num('A', 'Albero dei Fiorini', 'In autunno conviene passare col rastrello.'),
  spell('Scippo', 'att', 6, 16, 'Prendi una carta numerata a caso a un giocatore nella tua zona.'),
  spell('Colpo Grosso', 'att', 3, 8, 'Prendi la carta numerata che scegli a un giocatore nella tua zona.'),
  spell('Cambio Cieco', 'att', 4, 10, 'Scambia a caso una carta numerata con un giocatore nella tua zona.'),
  spell('Gabella', 'att', 1, 3, 'Prendi una carta numerata a caso a ogni giocatore nella tua zona.'),
  spell('Muro', 'def', 7, 24, 'Annulla una magia d\'attacco. Si usa quando ti colpiscono.'),
  spell('Rimbalzo', 'def', 3, 8, 'Rimanda una magia d\'attacco a chi l\'ha lanciata.'),
  spell('Aureola', 'def', 2, 6, 'Annulla da sola le prossime 5 magie d\'attacco.'),
  spell('Cassaforte', 'def', 1, 4, 'Protegge per sempre dai furti dieci caselle del Libro.'),
  spell('Spiata', 'info', 5, 16, 'Apre il Libro di un giocatore che hai incontrato.'),
  spell('Guida', 'info', 6, 20, 'Rivela come si ottiene una carta numerata.'),
  spell('Biglietto', 'via', 6, 20, 'Ti porta in una città che hai già visitato.'),
  spell('Magnete', 'via', 5, 16, 'Ti porta accanto a un giocatore che hai incontrato.'),
  spell('Copia', 'via', 1, 4, 'Crea un\'altra copia di una tua carta numerata, se la tiratura lo permette.'),
  { kind: 'item', name: 'Pozione', desc: 'Materializzala per recuperare 15 PV.', limit: 99, base: 50 },
  ...MOBS.map(m => ({ kind: 'mob', name: m.name, desc: m.desc, limit: 99, base: m.base })),
  duel('Saetta', 7, 6, 40, 'In duello toglie 7 PV. Chi para ne perde la metà.'),
  duel('Vampata', 12, 2, 14, 'In duello toglie 12 PV. Chi para ne perde la metà.'),
  duel('Gelo', 3, 3, 20, 'In duello toglie 3 PV e fa saltare la mossa successiva.'),
  duel('Scudo', 0, 5, 40, 'In duello annulla tutto il danno di una mossa, magie comprese.'),
  duel('Riflesso', 0, 3, 20, 'In duello rimanda una magia a chi l\'ha lanciata. Non ferma i pugni.'),
];
export const id = name => { const i = CARDS.findIndex(c => c.name === name); if (i < 0) throw Error(`carta sconosciuta: ${name}`); return i; };
const ids = (...names) => names.map(id);
export const SLOTS = 40, FREE = 30, STACK = 5, PACK = 200, DUEL_PACK = 120, TIP = 80, HINT = 300, POTION = id('Pozione');
export const code = i => String(i + 1).padStart(3, '0');
const ALL = [...Array(SLOTS).keys()], SPELLS = CARDS.map((_, i) => i).filter(i => CARDS[i].kind === 'spell');
export const [SCIPPO, COLPO, CAMBIO, GABELLA, MURO, RIMBALZO, AUREOLA, CASSAFORTE, SPIATA, GUIDA, BIGLIETTO, MAGNETE, COPIA, , , GELO, SCUDO, RIFLESSO] = SPELLS;
const DUELS = SPELLS.filter(i => CARDS[i].type === 'duel');
export const hand = a => DUELS.filter(i => a.cards[i]);

/* ---------- da dove viene ogni carta numerata: una sola origine ciascuna ---------- */
export const SHOPS = { vesperia: ids('Dado Truccato', 'Ombrello Bugiardo', 'Calzino Fortunato', 'Pane Eterno'), runara: ids('Candela Fredda', 'Teiera Infinita'), porto: [] };
export const CONTEST = ids('Fischietto Muto', 'Orologio Pigro', 'Moneta a Tre Facce', 'Guanto del Vento', 'Maschera Sincera', 'Corona di Nessuno');
export const CASINO = ids('Bottone Parlante', 'Bussola Testarda', 'Ombra in Affitto', 'Albero dei Fiorini');
export const CHESTS = { rossa: id('Penna Testimone'), bosco: id('Lumaca Postina'), porto: id('Pozzo Tascabile') };
const quest = (who, where, gives, wants, text, gold = 0) => ({ who, where, gives: id(gives), wants: wants.map(([n, name]) => [id(name), n]), text, gold });
export const QUESTS = [
  quest('Teo', 'Vesperia', 'Quadro Vivo', [[3, 'Tizzolo']], 'Mi serve luce per dipingere.'),
  quest('Teo', 'Vesperia', 'Specchio in Ritardo', [[2, 'Fumello'], [1, 'Candela Fredda']], 'Con del fumo e un po\' di freddo si appanna qualsiasi cosa.'),
  quest('Rocco', 'Zona Rossa', 'Lente del Domani', [[3, 'Ferragno'], [1, 'Dado Truccato']], 'Il filo di ferro serve a me, il dado per decidere chi scava.'),
  quest('Rocco', 'Zona Rossa', 'Lama Onesta', [[4, 'Ferragno'], [1, 'Chiodo del Silenzio'], [1, 'Maschera Sincera']], 'Per forgiarla ci vuole ferro. E un po\' di sincerità.'),
  quest('Olmo', 'Runara', 'Rete per Stelle', [[3, 'Gufolo']], 'I gufoli sanno dove cadono le stelle.'),
  quest('Olmo', 'Runara', 'Libro delle Risposte', [[1, 'Penna Testimone'], [1, 'Specchio in Ritardo'], [1, 'Lente del Domani']], 'Ieri, oggi e domani: portameli e lo finisco di scrivere.'),
  quest('Sibilla', 'Runara', 'Scala senza Fine', [[2, 'Linfante'], [2, 'Fungotto']], 'Resina e legno tenero. Al resto penso io.'),
  quest('Sibilla', 'Runara', 'Stella Caduta', [[1, 'Rete per Stelle'], [1, 'Scala senza Fine']], 'Per prendere una stella bisogna salire e avere una rete.'),
  quest('Erica', 'Bosco Sussurro', 'Campana dell\'Alba', [[1, 'Orologio Pigro'], [1, 'Violino dei Sogni'], [1, 'Fischietto Muto']], 'Tre cose che suonano male, insieme, svegliano il sole.'),
  quest('Erica', 'Bosco Sussurro', 'Sospiro di Gigante', [[1, 'Seme Gigante'], [1, 'Guanto del Vento'], [1, 'Barattolo di Tuoni']], 'Il gigante dorme. Fallo sospirare, ma non svegliarlo.'),
  quest('Nina', 'Portobruma', 'Nave in Bottiglia', [[1, 'Bussola Testarda'], [1, 'Pozzo Tascabile']], 'Mi mancano la rotta e il mare.'),
  quest('Nina', 'Portobruma', 'Isola Tascabile', [[1, 'Nave in Bottiglia'], [1, 'Lumaca Postina'], [1, 'Ombrello Bugiardo']], 'Una nave per arrivarci, una lumaca per scrivere a casa, un ombrello per la spiaggia.'),
  quest('Gaspare', 'Portobruma', 'Chiave Universale', [[1, 'Bottone Parlante']], 'Soldi, e qualcuno con cui parlare. Non chiedo altro.', 1500),
];
export function howTo(i) {
  const q = QUESTS.find(q => q.gives === i), m = [...MOBS, ...Object.values(BOSSES)].find(m => m.drop === CARDS[i].name);
  if (q) return `${q.who}, ${q.where}, la cambia con: ${wants(q)}.`;
  if (m) return BOSSES[m.name] ? `La custodisce ${m.name}.` : `Ogni tanto la lascia ${m.name}.`;
  if (CONTEST.includes(i)) return 'È uno dei premi dell\'Arena di Vesperia.';
  if (CASINO.includes(i)) return 'È uno dei premi della Sala dei Dadi di Portobruma.';
  if (SHOPS.vesperia.includes(i)) return 'Si compra al negozio di Vesperia.';
  if (SHOPS.runara.includes(i)) return 'Si compra all\'erboristeria di Runara.';
  return `È in un forziere: ${{ rossa: 'Zona Rossa', bosco: 'Bosco Sussurro', porto: 'Portobruma' }[Object.keys(CHESTS).find(k => CHESTS[k] === i)]}.`;
}
export const wants = q => [...q.wants.map(([i, n]) => `${n} ${CARDS[i].name}`), ...(q.gold ? [`${q.gold} fiorini`] : [])].join(', ');
export const canPay = (s, q) => s.me.gold >= q.gold && q.wants.every(([i, n]) => (s.me.cards[i] || 0) >= n);
export function payQuest(s, q) {
  if (!canPay(s, q) || !free(s, q.gives)) return false;
  s.me.gold -= q.gold; q.wants.forEach(([i, n]) => { while (n--) take(s.me, i); });
  return give(s, s.me, q.gives);
}

/* ---------- giocatori ---------- */
// duel: PV, quanto spesso Colpisce/Para/Afferra, quanto usa le magie e quanto i suoi gesti dicono la verità.
export const RIVALS = [
  { name: 'Zero', hi: 'Tieni stretto il Libro quando passo io.', acts: { find: 4, spell: 5, trade: 1 }, ranks: 'DCB', duel: { pv: 22, moves: [3, 2, 4], magic: .3, honest: .2 } },
  { name: 'Kira', hi: 'Tutto ha un prezzo. Anche le tue carte.', acts: { find: 4, spell: 1, trade: 5 }, ranks: 'DCBA', duel: { pv: 22, moves: [2, 5, 2], magic: .3, honest: .35 } },
  { name: 'Volt', hi: 'Cerco solo le più rare. Il resto è polvere.', acts: { find: 9, spell: 1 }, ranks: 'BAS', duel: { pv: 22, moves: [5, 2, 3], magic: .35, honest: .4 } },
  { name: 'Mira', hi: 'Conosco ogni magia di Runara. Vuoi una dimostrazione?', acts: { find: 5, spell: 5 }, ranks: 'DCBAS', duel: { pv: 22, moves: [2, 3, 2], magic: .6, honest: .35 } },
  { name: 'Brando', hi: 'Non mi servono magie per prendermi quello che voglio.', acts: { find: 5, duel: 4, spell: 1 }, ranks: 'DCBA', duel: { pv: 28, moves: [4, 2, 5], magic: .15, honest: .4 } },
];
// Dopo un duello un rivale rifiuta gli altri per un po': senza pausa sarebbe la via più facile per ogni carta.
export const REST = 20, rested = (s, r) => s.turn >= (r.rest || 0);
export const PLACES = ['vesperia', 'rossa', 'runara', 'bosco', 'porto'];
export function newGame() {
  const s = {
    me: { name: 'Tu', gold: 200, cards: { [MURO]: 1, [BIGLIETTO]: 1, [POTION]: 2, [id('Saetta')]: 1, [SCUDO]: 1 } }, hp: 20, wins: 0, turn: 0,
    met: [], known: [], seals: [], halo: 0, market: [], chests: {}, boss: {}, visited: ['vesperia'], contest: -1, quizTurn: 0,
    secrets: [], told: [], fonts: [], bonus: 0, sleep: 0, ghost: 0, stolen: null,
    rivals: RIVALS.map((r, k) => ({ name: r.name, gold: 300, cards: {}, map: PLACES[k] })), map: 'vesperia', x: 11, y: 9,
  };
  s.rivals.forEach((r, k) => { while (nums(r).length < 4) give(s, r, pick(ALL.filter(i => RIVALS[k].ranks.slice(0, 2).includes(CARDS[i].rank)))); give(s, r, pick(DUELS)); give(s, r, pick(DUELS)); });
  return s;
}
export const owned = a => Object.keys(a.cards).map(Number);
export const nums = a => owned(a).filter(i => i < SLOTS);
export const copies = (s, i) => [s.me, ...s.rivals].reduce((n, a) => n + (a.cards[i] || 0), 0) + s.market.filter(m => m.id === i).length;
export const free = (s, i) => copies(s, i) < CARDS[i].limit;
// Una copia per casella numerata: doppioni, magie, mostri e pozioni vanno nelle caselle libere, in pile da 5 uguali.
export const room = s => FREE + (s.secrets.includes('pozzo') ? 12 : 0);
export const spare = (a, i) => a.cards[i] - (i < SLOTS ? 1 : 0);
export const stacks = a => owned(a).flatMap(i => Array.from({ length: Math.ceil(spare(a, i) / STACK) }, (_, j) => [i, Math.min(STACK, spare(a, i) - j * STACK)]));
export const freeUsed = a => stacks(a).length;
// Il fattore resta sotto 2: rivendere al negozio a metà prezzo non deve mai rendere.
export const value = (s, i, less = 0) => Math.round(CARDS[i].base * (i < SLOTS ? 1 + .8 * (copies(s, i) - less) / CARDS[i].limit : 1));
export const maxHp = s => 20 + Math.min(20, s.wins) + s.bonus;
export const winner = s => [s.me, ...s.rivals].find(a => nums(a).length === SLOTS);
export const ranking = s => [s.me, ...s.rivals].sort((a, b) => nums(b).length - nums(a).length);

const add = (a, i) => { a.cards[i] = (a.cards[i] || 0) + 1; };
export function give(s, a, i) { if (!free(s, i)) return false; add(a, i); return true; }
export function take(a, i) { if (!a.cards[i]) return false; if (!--a.cards[i]) delete a.cards[i]; return true; }
export function move(from, to, i) { if (!take(from, i)) return false; add(to, i); return true; }

/* ---------- compravendita ---------- */
// Ogni copia venduta torna in circolazione e abbassa un po' il prezzo della successiva.
export const sellPrice = (s, i, n = 1) => Array.from({ length: n }, (_, k) => Math.floor(value(s, i, k) / 2)).reduce((a, b) => a + b, 0);
export function sell(s, i, n = 1) { if (!(s.me.cards[i] >= n)) return 0; const p = sellPrice(s, i, n); s.me.gold += p; while (n--) take(s.me, i); return p; }
export function buyCard(s, i) { const p = value(s, i); if (s.me.gold < p || !give(s, s.me, i)) return false; s.me.gold -= p; return true; }
export function buyPack(s, a = s.me, forDuel = false) {
  const cost = forDuel ? DUEL_PACK : PACK; if (a.gold < cost) return null;
  a.gold -= cost;
  return [0, 0, 0].map(() => { const bag = SPELLS.filter(i => DUELS.includes(i) === forDuel && free(s, i)).flatMap(i => Array(CARDS[i].weight).fill(i)), i = pick(bag); add(a, i); return i; });
}
export function list(s, seller, i, price) { const a = seller < 0 ? s.me : s.rivals[seller]; if (!take(a, i)) return false; s.market.push({ seller, id: i, price }); return true; }
export function buyListing(s, m, buyer = s.me) {
  const i = s.market.indexOf(m), seller = m.seller < 0 ? s.me : s.rivals[m.seller];
  if (i < 0 || (seller !== buyer && buyer.gold < m.price)) return false;
  s.market.splice(i, 1);
  if (seller !== buyer) { buyer.gold -= m.price; seller.gold += m.price; }
  add(buyer, m.id); return true;
}
// Un rivale accetta se gli manca la tua carta e non ci perde di rango.
export const tradeOk = (r, mine, theirs) => !r.cards[mine] && CARDS[mine].base >= CARDS[theirs].base;

/* ---------- mostri e premi ---------- */
export function capture(s, m) {
  s.wins++;
  const got = [], drop = m.drop && id(m.drop), boss = !!BOSSES[m.name];
  if (!boss && give(s, s.me, id(m.name))) got.push(id(m.name));
  if (drop && (boss || Math.random() < .15) && give(s, s.me, drop)) got.push(drop);
  if (boss && !got.length) s.me.gold += 800;
  return got;
}
// Alla sconfitta metà delle carte libere va persa; le caselle numerate no.
export function faint(s) {
  const loose = shuffle(owned(s.me).flatMap(i => Array(spare(s.me, i)).fill(i))), lost = loose.slice(0, Math.ceil(loose.length / 2));
  lost.forEach(i => take(s.me, i)); s.hp = maxHp(s); Object.assign(s, { map: 'vesperia', x: 11, y: 9 }); return lost.length;
}
export const contestNow = s => Math.floor(s.turn / 8);
export const contestPrize = s => CONTEST[contestNow(s) % CONTEST.length];
export function casinoPrize(s) { const bag = CASINO.filter(i => free(s, i)).flatMap(i => Array({ D: 4, C: 3, B: 2, A: 1 }[CARDS[i].rank]).fill(i)); return bag.length ? pick(bag) : null; }
// Materializzare una carta la consuma e libera un posto nella tiratura.
export function materialize(s, i) {
  if (!take(s.me, i)) return '';
  const { name } = CARDS[i], heal = n => { const h = Math.min(n, maxHp(s) - s.hp); s.hp += h; return `Recuperi ${h} PV.`; }, coins = n => { s.me.gold += n; return `Ottieni ${n} fiorini.`; };
  if (i === POTION) return heal(15);
  if (name === 'Pane Eterno' || name === 'Sospiro di Gigante') return heal(99);
  if (name === 'Moneta a Tre Facce') return coins(400);
  if (name === 'Albero dei Fiorini') return coins(900);
  if (name === 'Libro delle Risposte') { s.known = [...ALL]; return 'Ora sai come si ottiene ogni carta numerata.'; }
  return `${name} è tra le tue mani. Bello, ma non tornerà mai più una carta.`;
}

/* ---------- magie ---------- */
export const isAttack = i => CARDS[i].type === 'att';
export const stealable = (s, a) => nums(a).filter(i => a !== s.me || !s.seals.includes(Math.floor(i / 10)));
export const guards = a => [MURO, RIMBALZO].filter(i => a.cards[i]);
// Con più di 3 difese per tipo un rivale diventa impossibile da derubare.
export const capGuards = r => [MURO, RIMBALZO].forEach(i => { while (r.cards[i] > 3) take(r, i); });
// def: la carta con cui il bersaglio risponde. I rivali rispondono da soli, tu scegli.
export function cast(s, from, to, sp, want, def = to === s.me ? undefined : guards(to)[0]) {
  if (!take(from, sp)) return null;
  const name = CARDS[sp].name;
  if (to === s.me && s.halo) { s.halo--; return { text: `La tua Aureola annulla ${name}. (Ne restano ${s.halo})` }; }
  if (def !== undefined) take(to, def);
  if (def === MURO) return { text: to === s.me ? `Il tuo Muro annulla ${name}!` : `${to.name} usa Muro: ${name} svanisce.` };
  const back = def === RIMBALZO, [win, lose] = back ? [to, from] : [from, to], can = stealable(s, lose), pre = back ? 'Rimbalzo! ' : '';
  const i = !back && can.includes(want) ? want : pick(can), other = sp === CAMBIO ? pick(stealable(s, win)) : undefined;
  if (i === undefined || (sp === CAMBIO && other === undefined)) return { text: `${pre}Non c'è nessuna carta da prendere.` };
  move(lose, win, i); if (other !== undefined) move(win, lose, other);
  if (lose === s.me) s.stolen = { k: s.rivals.indexOf(win), i, turn: s.turn };
  const swap = other === undefined ? '' : ` in cambio di ${CARDS[other].name}`;
  return { text: pre + (win === s.me ? `Prendi ${CARDS[i].name} a ${lose.name}${swap}!` : lose === s.me ? `${win.name} ti prende ${CARDS[i].name}${swap}!` : `${win.name} prende ${CARDS[i].name} a ${lose.name}${swap}.`), got: win === s.me ? i : other !== undefined && lose === s.me ? other : undefined };
}

// Una sola Gabella colpisce tutti i presenti, uno alla volta.
export function levy(s, targets) {
  const out = targets.map(r => { add(s.me, GABELLA); return cast(s, s.me, r, GABELLA); });
  take(s.me, GABELLA); return out;
}

/* ---------- turno di un rivale ----------
   news passa in sovrimpressione; attack e duel riguardano te e li risolve chi chiama. */
export function rivalTurn(s) {
  const k = s.turn++ % s.rivals.length, r = s.rivals[k], style = RIVALS[k], out = { news: [] };
  if (s.secrets.includes('luna') && Math.random() < .3) { const n = 20 + rnd(50); s.me.gold += n; out.news.push(`Il piccolo Gufolo ha trovato ${n} fiorini.`); }
  if (s.sleep) { s.sleep--; return out; }
  r.gold += 40 + rnd(60);
  if (hand(r).length < 3 && r.gold >= 60 && Math.random() < .4) { r.gold -= 60; give(s, r, pick(DUELS)); }
  if (Math.random() < .3) r.map = pick(PLACES);
  if (!s.met.includes(k) && r.map === s.map && Math.random() < .5) { s.met.push(k); out.news.push(`${r.name} ti ha incrociato: ora i vostri Libri si conoscono.`); }
  const target = s.met.includes(k) && s.map !== 'isola' && s.turn >= s.ghost && stealable(s, s.me).length >= 5;
  const buy = s.market.find(m => m.seller !== k && !r.cards[m.id] && r.gold >= m.price && Math.random() < Math.min(.9, .6 * value(s, m.id) / m.price));
  if (buy) { buyListing(s, buy, r); out.news.push(`${r.name} ha comprato ${CARDS[buy.id].name}${buy.seller < 0 ? ' da te' : ''} per ${buy.price} fiorini.`); }
  let act = pick(Object.entries(style.acts).flatMap(([a, n]) => Array(n).fill(a)));
  if (act === 'duel') { if (target && r.map === s.map && rested(s, r) && s.hp * 2 >= maxHp(s)) return { ...out, duel: k }; act = 'find'; }
  if (act === 'spell') {
    if (owned(r).filter(i => CARDS[i].kind === 'spell' && !DUELS.includes(i)).length < 4 && r.gold >= PACK) { buyPack(s, r).filter(i => !isAttack(i) && i !== MURO && i !== RIMBALZO || i === GABELLA).forEach(i => take(r, i)); capGuards(r); }
    const best = v => stealable(s, v).filter(i => !r.cards[i]).sort((a, b) => CARDS[b].base - CARDS[a].base)[0];
    const sp = [COLPO, SCIPPO, CAMBIO].find(i => r.cards[i]);
    if (sp !== undefined && target && Math.random() < .3) {
      r.map = s.map;
      return { ...out, attack: { k, sp, want: best(s.me) } };
    }
    const v = pick(s.rivals.filter(x => x !== r && nums(x).length));
    if (sp !== undefined && v) { out.news.push(`${r.name} usa ${CARDS[sp].name}. ${cast(s, r, v, sp, best(v)).text}`); return out; }
    act = 'find';
  }
  const dup = nums(r).find(i => r.cards[i] > 1);
  if (act === 'trade' && dup !== undefined) { const p = Math.round(value(s, dup) * (.9 + Math.random() * .4)); list(s, k, dup, p); out.news.push(`${r.name} vende ${CARDS[dup].name} al mercato.`); return out; }
  // Di solito cerca i ranghi che preferisce tra le carte che gli mancano, ogni tanto qualsiasi cosa.
  const lack = ALL.filter(i => !r.cards[i]), fav = lack.filter(i => style.ranks.includes(CARDS[i].rank)), i = pick(Math.random() < .7 && fav.length ? fav : Math.random() < .7 ? lack : ALL) ?? pick(ALL);
  if (Math.random() < RANKS[CARDS[i].rank].odds && give(s, r, i)) out.news.push(`${r.name} ha ottenuto ${CARDS[i].name}.`);
  return out;
}

/* ---------- duelli tra giocatori ----------
   Si sceglie nello stesso istante: 0-2 è una mossa, un numero più alto è una carta, null è chi non può muoversi.
   Ogni mossa batte la precedente (Para batte Colpisci, Afferra batte Para, Colpisci batte Afferra); chi usa una carta resta scoperto. */
// I rivali crescono insieme a te: stessi PV in più, e un punto di danno alle mosse ogni 10.
const grown = s => maxHp(s) - 20;
export const duelPv = (s, r) => RIVALS.find(x => x.name === r.name).duel.pv + grown(s);
export const STANCE = ['Colpisci', 'Para', 'Afferra'], POWER = [5, 4, 5];
const TELLS = [
  ['Carica il braccio all\'indietro.', 'Ti punta e scatta in avanti.', 'Stringe i pugni.'],
  ['Pianta i piedi e alza la guardia.', 'Arretra di mezzo passo e aspetta.', 'Tiene i gomiti stretti.'],
  ['Apre le mani e si abbassa.', 'Ti gira intorno cercando una presa.', 'Allunga le dita verso di te.'],
  ['Sfoglia il Libro con il pollice.', 'Sussurra qualcosa a una carta.', 'Una pagina del suo Libro si illumina.'],
];
// Quanto perde chi ha scelto y contro x.
const damage = (x, y) => {
  if (x === null || y === SCUDO) return 0;
  if (x === RIFLESSO) return y > 2 ? CARDS[y].power || 0 : 0;
  if (x > 2) return y === RIFLESSO ? 0 : Math.ceil((CARDS[x].power || 0) / (y === 1 ? 2 : 1));
  if (y === null || y > 2) return x === 1 ? 0 : POWER[x];
  return (x - y + 3) % 3 === 1 ? POWER[x] : x + y === 0 ? 2 : 0;
};
const freezes = (x, y) => y !== null && ((x === GELO && y !== SCUDO && y !== RIFLESSO) || (y === GELO && x === RIFLESSO));
export function clash(s, r, a, b) {
  const heal = a === POTION ? ` ${materialize(s, a)}` : ''; if (a > 2 && a !== POTION) take(s.me, a); if (b > 2) take(r, b);
  const hurt = damage(b, a), lose = hurt && hurt + (b < 3 ? Math.floor(grown(s) / 10) : 0), deal = damage(a, b), iced = freezes(b, a), ices = freezes(a, b), name = x => x === null ? 'nessuna mossa' : x > 2 ? CARDS[x].name : STANCE[x];
  const text = `Tu: ${name(a)}. ${r.name}: ${name(b)}.${heal}\n${[deal && `Togli ${deal} PV.`, lose && `Perdi ${lose} PV.`, ices && `Il ghiaccio blocca ${r.name}!`, iced && 'Il ghiaccio ti blocca!'].filter(Boolean).join(' ') || 'Nessuno si fa male.'}`;
  return { lose, deal, iced, ices, text };
}
// Il rivale segue il suo carattere, si adatta alle mosse che ripeti e a volte finge: nessuno schema funziona sempre.
export function foeTurn(r, seen) {
  const { moves, magic, honest } = RIVALS.find(x => x.name === r.name).duel, H = hand(r), last = seen.slice(-5), times = k => last.filter(x => x === k).length, most = [0, 1, 2].sort((a, b) => times(b) - times(a))[0];
  const move = H.length && Math.random() < magic ? pick(H) : times(most) > 1 && Math.random() < .35 ? (most + 1) % 3 : pick(moves.flatMap((n, k) => Array(n).fill(k)));
  const sign = Math.random() < (r.sincere ? .9 : honest) ? Math.min(move, 3) : rnd(4);
  return { move, sign, tell: pick(TELLS[sign]) };
}

/* ---------- segreti: ognuno si scopre una volta sola ----------
   card: si scopre materializzando quella carta quando ok(c, s) è vero. at: [mappa, x, y] da esaminare. Gli altri li fa scattare game.js.
   c, ciò che hai intorno: { map, here (sotto i piedi), cell e door (davanti), who e k (persona o rivale davanti), hour (ora vera) }.
   fx restituisce { text, got: carte ricevute, horde: arrivano tre mostri }. */
const mat = (card, key, name, clue, where, ok, fx) => ({ card: id(card), key, name, clue, how: `Materializza ${card} ${where}.`, ok, fx });
// Una carta esaurita diventa 100 fiorini.
const gift = (s, ...names) => ids(...names).filter(i => give(s, s.me, i) || !(s.me.gold += 100));
const sea = c => c.map === 'porto' && c.cell === 'w';
export const SECRETS = [
  mat('Moneta a Tre Facce', 'fontana', 'Il desiderio', 'Una moneta indecisa, e dell\'acqua che ascolta.', 'davanti a una fontana', c => c.cell === 'o', s => { s.bonus += 5; return { text: 'La moneta resta in piedi sull\'acqua, poi affonda. Ti senti più forte: +5 PV massimi.' }; }),
  mat('Isola Tascabile', 'isola', 'Basta aggiungere acqua', 'La carta lo dice: manca solo l\'acqua. Quella di un porto andrà bene.', 'davanti al mare di Portobruma', sea, () => ({ text: 'L\'isola tocca l\'acqua e cresce, cresce, cresce... In fondo al molo a sud ora parte una passerella.' })),
  mat('Nave in Bottiglia', 'nave', 'Si riparte', 'Un equipaggio impaziente cerca il mare aperto.', 'davanti al mare di Portobruma', sea, s => { s.me.gold += 2000; return { text: 'Il tappo salta e la nave prende il largo. Un attimo dopo è già di ritorno, con la stiva piena: 2000 fiorini!' }; }),
  mat('Candela Fredda', 'ghiaccio', 'Sotto il ghiaccio', 'Tra gli alberi c\'è uno stagno che non gela mai. Quasi mai.', 'davanti allo stagno del Bosco Sussurro', c => c.map === 'bosco' && c.cell === 'w', s => { s.me.gold += 500; return { text: 'La fiamma sfiora lo stagno, che gela di colpo. Sul fondo, immobile, brilla un sacchetto: 500 fiorini e due carte.', got: gift(s, 'Gelo', 'Gelo') }; }),
  mat('Dado Truccato', 'dado', 'Il dado del croupier', 'A Portobruma qualcuno ha perso un dado che non doveva esistere.', 'davanti alla porta della Sala dei Dadi', c => c.door === 'dice', s => { const i = casinoPrize(s), ok = i !== null && give(s, s.me, i); if (!ok) s.me.gold += 500; return { text: `Il croupier riconosce il dado, impallidisce e ti paga per tacere${ok ? '.' : ': 500 fiorini.'}`, got: ok ? [i] : [] }; }),
  mat('Fischietto Muto', 'fischio', 'Il richiamo', 'Nell\'erba alta c\'è chi sente quello che tu non senti.', 'mentre sei nell\'erba alta', c => 're'.includes(c.here), () => ({ text: 'Non senti niente. Poi l\'erba si muove tutta insieme: arrivano in tre, offesissimi!', horde: true })),
  mat('Quadro Vivo', 'ritratto', 'Il ritratto', 'Il quadro vorrebbe rivedere chi l\'ha dipinto.', 'davanti a Teo', c => c.who === 'Teo', () => ({ text: 'Teo guarda il quadro, poi te. Prende i pennelli e ti ridipinge da capo a piedi: hai un abito nuovo!' })),
  mat('Calzino Fortunato', 'calzino', 'Il paio', 'Qualcuno di molto sfortunato ha un piede al freddo.', 'davanti a Gaspare', c => c.who === 'Gaspare', s => ({ text: 'Gaspare si sfila uno stivale: l\'altro calzino ce l\'ha lui! Per ringraziarti ti regala le sue magie da duello.', got: gift(s, 'Vampata', 'Riflesso', 'Scudo') })),
  mat('Violino dei Sogni', 'violino', 'La canzone dimenticata', 'Chi vive a Vesperia da più tempo ha scordato una canzone.', 'davanti ad Ada', c => c.who === 'Ada', s => ({ text: 'Il violino attacca da solo. Ada chiude gli occhi: «La suonavano quando giocavo io». Dal suo vecchio Libro stacca due carte per te.', got: gift(s, 'Cassaforte', 'Copia') })),
  // c.wish: la carta scelta prima di consumare la stella
  mat('Stella Caduta', 'stella', 'Di nuovo in cielo', 'Vorrebbe tornare su. Chi ha saputo prenderla può anche lasciarla andare.', 'davanti a Sibilla', c => c.who === 'Sibilla', (s, c) => ({ text: 'La stella risale piano, e prima di sparire esaudisce il tuo desiderio.', got: give(s, s.me, c.wish) ? [c.wish] : [] })),
  mat('Lama Onesta', 'lama', 'Basta bugie', 'Taglia soltanto le bugie. Chi ti mente, quando combatte?', 'davanti a un altro giocatore', c => c.k !== undefined, (s, c) => { s.rivals[c.k].sincere = true; return { text: `La lama attraversa ${c.who} senza lasciare un segno. Da oggi, in duello, i suoi gesti saranno quasi sempre sinceri.` }; }),
  mat('Uovo di Luna', 'luna', 'Mezzanotte vera', 'Si schiude tra gli alberi, di notte. La notte è quella fuori dalla tua finestra.', 'nel Bosco Sussurro, tra le 21 e le 6 del tuo orologio', c => c.map === 'bosco' && (c.hour >= 21 || c.hour < 6), () => ({ text: 'Il guscio si apre: ne esce un piccolo Gufolo, che decide di seguirti. Ogni tanto troverà qualche fiorino.' })),
  mat('Orologio Pigro', 'orologio', 'La pausa', 'Fa una pausa ogni pomeriggio. Il pomeriggio vero, il tuo.', 'tra le 13 e le 18 del tuo orologio', c => c.hour >= 13 && c.hour < 18, s => { s.sleep = 15; return { text: 'L\'orologio si ferma, e con lui tutti gli altri: per 15 turni i tuoi avversari non faranno niente.' }; }),
  mat('Pozzo Tascabile', 'pozzo', 'Senza fondo', 'Profondo quanto la tasca che lo contiene. E se la tasca pesasse parecchio?', `quando hai almeno ${FREE} carte nelle caselle libere`, (c, s) => stacks(s.me).reduce((n, p) => n + p[1], 0) >= FREE, () => ({ text: 'Il pozzo si apre in fondo al Libro: hai 12 caselle libere in più, per sempre.' })),
  mat('Specchio in Ritardo', 'specchio', 'Un\'ora fa', 'Mostra com\'erano le cose poco fa. Comodo, se poco fa avevi una carta in più.', 'entro 10 turni da un furto subìto', (c, s) => !!s.stolen && s.turn - s.stolen.turn <= 10 && !!s.rivals[s.stolen.k].cards[s.stolen.i], s => { const { k, i } = s.stolen; move(s.rivals[k], s.me, i); s.stolen = null; return { text: `Nello specchio hai ancora la carta che ti ha preso ${s.rivals[k].name}. Allunghi la mano, e la riprendi.`, got: [i] }; }),
  mat('Corona di Nessuno', 'corona', 'Nessuno in testa', 'Chi è primo ha tutti gli occhi addosso. A meno che non sia nessuno.', 'mentre sei in testa alla classifica', (c, s) => ranking(s)[0] === s.me, s => { s.ghost = s.turn + 60; return { text: 'Ti ignorano tutti, con grande rispetto: per 60 turni nessuno ti attaccherà.' }; }),
  { key: 'fonti', name: 'Tre sorsi', clue: 'Tre città, tre fontane, la stessa acqua.', how: 'Bevi alle fontane di Vesperia, Runara e Portobruma.', fx: s => { s.bonus += 3; return { text: 'Hai bevuto a tutte e tre le fontane. L\'acqua si ricorda di te: +3 PV massimi.' }; } },
  { key: 'perfetto', name: 'Senza un graffio', clue: 'C\'è chi vince i duelli, e chi li vince bene.', how: 'Vinci un duello senza perdere nemmeno un PV.', fx: s => ({ text: 'Nemmeno un graffio! Dal Libro dell\'avversario scivolano via due magie.', got: gift(s, 'Vampata', 'Vampata') }) },
  { key: 'crepa', at: ['rossa', 2, 13], name: 'La crepa', clue: 'Nella Zona Rossa una roccia luccica appena.', how: 'Esamina la roccia che luccica, in basso a sinistra nella Zona Rossa.', fx: s => { s.me.gold += 600; return { text: 'Nella roccia c\'è una crepa, e nella crepa 600 fiorini.' }; } },
  { key: 'nido', at: ['bosco', 21, 6], name: 'Il nido', clue: 'Nel bosco un albero custodisce qualcosa che brilla.', how: 'Esamina l\'albero che luccica, a destra nel Bosco Sussurro.', fx: s => ({ text: 'Un Gufolo ha fatto il nido qui, e ruba le carte a chi passa. Ne riprendi due.', got: gift(s, 'Vampata', 'Gelo') }) },
  { key: 'cavo', at: ['runara', 20, 4], name: 'L\'albero cavo', clue: 'A Runara anche gli alberi nascondono magie.', how: 'Esamina l\'albero che luccica, in alto a destra a Runara.', fx: s => ({ text: 'Nel tronco cavo qualcuno ha dimenticato delle carte.', got: gift(s, 'Riflesso', 'Scudo', 'Scudo') }) },
];
const hidden = (s, q) => !s.secrets.includes(q.key);
export const glints = s => SECRETS.filter(q => q.at && q.at[0] === s.map && hidden(s, q));
export const secretFor = (s, i, c) => SECRETS.find(q => q.card === i && hidden(s, q) && q.ok(c, s));
export function discover(s, q, c = {}) { if (q.card !== undefined) take(s.me, q.card); s.secrets.push(q.key); return { got: [], ...q.fx(s, c) }; }

/* ---------- quiz finale: solo domande sulle carte del Libro ---------- */
export const QUIZ_OK = 7;
export const quiz = () => shuffle(ALL).slice(0, 10).map((i, k) => {
  const c = CARDS[i], near = shuffle([i, ...shuffle(ALL.filter(j => j !== i)).slice(0, 3)]);
  if (k % 3 === 0) return { q: `Quale carta è descritta così?\n«${c.desc}»`, opts: near.map(j => CARDS[j].name), ok: near.indexOf(i) };
  if (k % 3 === 1) return { q: `Che numero ha ${c.name}?`, opts: near.map(code), ok: near.indexOf(i) };
  const opts = Object.keys(RANKS); return { q: `Di che rango è ${c.name}?`, opts, ok: opts.indexOf(c.rank) };
});

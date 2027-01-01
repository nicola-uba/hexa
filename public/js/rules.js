// Regole pure: nessun accesso a DOM o canvas, così si provano con node.
import * as B from './battle.js';
const rnd = n => Math.floor(Math.random() * n);
export const pick = a => a[rnd(a.length)];
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

/* ---------- carte: 0-39 numerate (le caselle del Libro), poi magie, pozione e mostri ----------
   I salvataggi usano il numero della carta: quelle nuove si aggiungono solo in fondo. */
export const RANKS = { S: { limit: 2, base: 2500, odds: .09 }, A: { limit: 3, base: 1000, odds: .18 }, B: { limit: 5, base: 400, odds: .35 }, C: { limit: 8, base: 160, odds: .5 }, D: { limit: 12, base: 80, odds: .8 } };
const num = (rank, name, desc) => ({ kind: 'num', rank, name, desc, limit: RANKS[rank].limit, base: RANKS[rank].base });
const spell = (name, type, weight, limit, desc) => ({ kind: 'spell', type, weight, name, desc, limit, base: 100 });

// Mostri: ramo dell'Aura, livelli, resistenza e mosse [nome, potenza, effetto]. La prima è la più semplice, 'charge' si prepara per un turno.
const mob = (name, type, lv, hp, base, drop, desc, ...moves) => ({ name, type, lv, hp, base, drop, desc, moves: moves.map(([name, power, fx = '']) => ({ name, type, cost: 0, power, fx })) });
export const MOBS = [
  mob('Tizzolo', 1, [1, 3], 1, 90, 'Barattolo di Tuoni', 'Una fiammella permalosa.', ['Scintilla', 2.6], ['Vampa', 7, 'charge']),
  mob('Ferragno', 4, [2, 4], 1, 120, 'Chiodo del Silenzio', 'Tesse fili di ferro tra le rocce.', ['Morso', 2.8], ['Filo teso', 2, 'weak'], ['Zampata', 7, 'charge']),
  mob('Fumello', 5, [3, 5], 1, 140, 'Mantello di Nebbia', 'Metà fumo, metà dispetto.', ['Sbuffo', 3], ['Cortina', 0, 'omen'], ['Nube nera', 7, 'charge']),
  mob('Fungotto', 2, [5, 8], 1.1, 110, 'Seme Gigante', 'Dorme in piedi e morde nel sonno.', ['Testata', 3], ['Spore', 1.5, 'shock'], ['Salto molle', 7, 'charge']),
  mob('Gufolo', 3, [6, 9], 1, 160, 'Violino dei Sogni', 'Ti ha visto molto prima di te.', ['Beccata', 3.2], ['Sguardo', 0, 'eye'], ['Picchiata', 8, 'charge']),
  mob('Linfante', 0, [7, 10], 1.3, 180, 'Uovo di Luna', 'Un elefantino di resina, molto appiccicoso.', ['Proboscidata', 3.2], ['Resina', 2, 'bind'], ['Carica', 8, 'charge']),
  // I mostri della grotta stanno in fondo anche tra le carte: vedi CARDS.
  mob('Pipistrambo', 2, [9, 12], 1, 190, 'Spiata', 'Vola a testa in su e si offende se glielo dici.', ['Morsetto', 3.2], ['Ultrasuono', 2, 'shock'], ['Stormo', 1.6, 'multi'], ['Urlo', 8, 'charge']),
  mob('Geodillo', 4, [11, 14], 1.4, 220, 'Sigillo', 'Si appallottola e fa finta di essere un sasso prezioso.', ['Codata', 3.2], ['Corazza', 0, 'ward'], ['Valanga', 9, 'charge']),
  mob('Lumicino', 3, [12, 15], 1.1, 240, 'Guida', 'La lanterna è vera. Il resto forse no.', ['Barlume', 3.4], ['Abbaglio', 2, 'weak'], ['Buio pesto', 0, 'omen'], ['Lampo nero', 9, 'charge']),
];
export const BOSSES = {
  Ruggigante: mob('Ruggigante', 0, [8, 8], 1.7, 0, 'Cuore di Drago', '', ['Pugno di ferro', 3.2], ['Bullonata', 2, 'weak'], ['Maglio', 8, 'charge']),
  'Capitan Mareggia': mob('Capitan Mareggia', 1, [13, 13], 1.8, 0, 'Faro Sommerso', '', ['Palla bassa', 3.2], ['Tiro a effetto', 1.5, 'multi'], ['Muro di pirati', 0, 'ward'], ['Cannonata', 9, 'charge']),
};

const mobCard = m => ({ kind: 'mob', name: m.name, desc: m.desc, limit: 99, base: m.base });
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
  spell('Muro', 'def', 7, 24, 'Annulla una magia d\'attacco, anche una tua che torna indietro.'),
  spell('Rimbalzo', 'def', 3, 8, 'Rimanda una magia d\'attacco a chi l\'ha lanciata, che può rispondere a sua volta.'),
  spell('Aureola', 'def', 2, 6, 'Annulla da sola le prossime 5 magie d\'attacco.'),
  spell('Cassaforte', 'def', 1, 4, 'Protegge per sempre dai furti dieci caselle del Libro.'),
  spell('Spiata', 'info', 5, 16, 'Apre il Libro di un giocatore che hai incontrato.'),
  spell('Guida', 'info', 6, 20, 'Rivela come si ottiene una carta numerata.'),
  spell('Biglietto', 'via', 6, 20, 'Ti porta in una città che hai già visitato.'),
  spell('Magnete', 'via', 5, 16, 'Ti porta accanto a un giocatore che hai incontrato.'),
  spell('Copia', 'via', 1, 4, 'Crea un\'altra copia di una tua carta numerata, se la tiratura lo permette.'),
  { kind: 'item', name: 'Pozione', desc: 'Materializzala per recuperare 15 PV, o di più se ne hai tanti.', limit: 99, base: 50 },
  ...MOBS.slice(0, 6).map(mobCard),
  // Cinque numeri liberi: erano le magie da duello. Chi le aveva riceve dei fiorini, vedi refund.
  ...Array(5).fill({ kind: 'gone', base: 60 }),
  spell('Sigillo', 'seal', 4, 16, 'Blocca il Muro o il Rimbalzo di un avversario contro la tua prossima magia. Mai due di fila.'),
  ...MOBS.slice(6).map(mobCard),
];
export const id = name => { const i = CARDS.findIndex(c => c.name === name); if (i < 0) throw Error(`carta sconosciuta: ${name}`); return i; };
const ids = (...names) => names.map(id);
export const SLOTS = 40, FREE = 30, STACK = 5, PACK = 200, TIP = 80, HINT = 300, POTION = id('Pozione');
export const code = i => String(i + 1).padStart(3, '0');
export const ALL = [...Array(SLOTS).keys()]; const SPELLS = CARDS.map((_, i) => i).filter(i => CARDS[i].kind === 'spell');
export const [SCIPPO, COLPO, CAMBIO, GABELLA, MURO, RIMBALZO, AUREOLA, CASSAFORTE, SPIATA, GUIDA, BIGLIETTO, MAGNETE, COPIA, SIGILLO] = SPELLS;
// Bere o tentare la fuga: il turno passa senza far niente.
export const WAIT = { name: 'Attesa', type: null, cost: 0, power: 0, fx: 'done' };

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
  quest('Selce', 'Grotta Risonante', 'Sigillo', [[2, 'Pipistrambo']], 'Le loro ali fanno la ceralacca migliore che ci sia.'),
  quest('Selce', 'Grotta Risonante', 'Rimbalzo', [[2, 'Geodillo']], 'Su quei gusci rimbalza tutto. Con due, rimbalza anche la magia.'),
  quest('Selce', 'Grotta Risonante', 'Cassaforte', [[2, 'Lumicino'], [1, 'Geodillo']], 'Una luce che inganna e una corazza: è così che si costruisce una serratura.'),
];
// Valfioca: ogni malato guarisce solo se la sua carta diventa vera davanti a lui, e una volta sola. Il denaro non serve, ma chi ne dà ALMS scopre perché.
export const ALMS = 1000;
const cure = (who, card, gives, sick, hint, thanks) => ({ who, card: id(card), gives: id(gives), sick, hint, thanks });
export const CURES = [
  cure('Tilde', 'Candela Fredda', 'Moneta a Tre Facce', 'Brucio di febbre da un mese, e niente la fa scendere.', 'Ogni notte sogno una fiamma gelata, che congela perfino la cera.', 'Sono di nuovo fresca come una rosa. Non lo dimenticherò.'),
  cure('Pino', 'Bottone Parlante', 'Maschera Sincera', '(Apre la bocca, ma non esce neanche un suono. Su un foglio scrive: «Ho perso la voce».)', '(Scrive: «Sogno qualcosa di piccolo, da cucire, che attacchi discorso al posto mio».)', 'Parlo! Parlo di nuovo! E adesso chi mi ferma più?'),
  cure('Bea', 'Chiodo del Silenzio', 'Albero dei Fiorini', 'Ho un fischio nelle orecchie, giorno e notte. Non dormo da settimane.', 'Sogno il silenzio. Sogno di piantarlo nel muro, con un martello.', 'Senti? Niente. Che meraviglia, il niente.'),
  cure('Elia', 'Pane Eterno', 'Ombra in Affitto', 'Mangio, e ho fame. Mangio ancora, e ho più fame di prima.', 'Sogno una pagnotta che ha sempre un\'ultima fetta.', 'Sono sazio. Sazio! Era da tre inverni che non lo dicevo.'),
  cure('Ivo', 'Specchio in Ritardo', 'Corona di Nessuno', 'Ci conosciamo? Dimentico tutto dopo un\'ora. Ci conosciamo?', 'Sogno di guardarmi com\'ero un\'ora fa, e di ricordarmi chi sono.', 'Mi ricordo di te! E mi ricordo anche di me, che è la cosa più bella.'),
];
export const cureFor = (s, i, c) => CURES.find(q => q.card === i && q.who === c.who && !s.cured.includes(q.who));
export function heal(s, q) { take(s.me, q.card); s.cured.push(q.who); if (give(s, s.me, q.gives)) return q.gives; s.me.gold += 800; return null; }
export const howTo = i => { const q = CURES.find(q => q.gives === i); return source(i) + (q ? ` La regala anche ${q.who}, a Valfioca, a chi riesce a curare il suo male.` : ''); };
function source(i) {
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
// duel: ramo, quanti livelli ha più di te, PV in più e le mosse, dalla prima che impara all'ultima.
export const RIVAL_LV = [1, 1, 2, 5, 9, 13];
export const RIVALS = [
  { name: 'Zero', hi: 'Tieni stretto il Libro quando passo io.', acts: { find: 4, spell: 5, trade: 1 }, ranks: 'DCB', duel: { type: 2, up: 0, hp: 0, moves: ['Colpo', 'Velo', 'Spillo', 'Raffica', 'Burattino', 'Ordine'] } },
  { name: 'Kira', hi: 'Tutto ha un prezzo. Anche le tue carte.', acts: { find: 4, spell: 1, trade: 5 }, ranks: 'DCBA', duel: { type: 4, up: 0, hp: 0, moves: ['Colpo', 'Velo', 'Catena', 'Egida', 'Recupero', 'Verdetto'] } },
  { name: 'Volt', hi: 'Cerco solo le più rare. Il resto è polvere.', acts: { find: 9, spell: 1 }, ranks: 'BAS', duel: { type: 5, up: 0, hp: 0, moves: ['Colpo', 'Gomma', 'Macigno', 'Fulmine', 'Balzo', 'Lampo'] } },
  { name: 'Mira', hi: 'Conosco ogni magia di Runara. Vuoi una dimostrazione?', acts: { find: 5, spell: 5 }, ranks: 'DCBAS', duel: { type: 3, up: 0, hp: 0, moves: ['Colpo', 'Velo', 'Furto', 'Presagio', 'Fulmine', 'Ora d\'Oro'] } },
  { name: 'Brando', hi: 'Non mi servono magie per prendermi quello che voglio.', acts: { find: 5, duel: 4, spell: 1 }, ranks: 'DCBA', duel: { type: 0, up: 0, hp: 5, moves: ['Colpo', 'Macigno', 'Velo', 'Piena', 'Recupero', 'Meteora'] } },
];
// Dopo un duello un rivale rifiuta gli altri per un po': senza pausa sarebbe la via più facile per ogni carta.
export const REST = 20, rested = (s, r) => s.turn >= (r.rest || 0);
export const PLACES = ['vesperia', 'rossa', 'runara', 'bosco', 'porto'];
export function newGame() {
  const s = {
    me: { name: 'Tu', gold: 200, cards: { [MURO]: 1, [BIGLIETTO]: 1, [POTION]: 2 } }, hp: 20, wins: 0, turn: 0,
    met: [], known: [], seals: [], halo: 0, market: [], chests: {}, boss: {}, visited: ['vesperia'], contest: -1, quizTurn: 0,
    secrets: [], told: [], fonts: [], bonus: 0, sleep: 0, ghost: 0, stolen: null, hunt: false, next: null,
    // party: 1 quiz superato, 2 alla festa. homes: le carte portate a casa in tutte le partite.
    party: 0, homes: [],
    xp: 0, skills: [], moves: ['Colpo', 'Velo'], duels: 0, alms: 0, cured: [], lock: null, look: {},
    rivals: RIVALS.map((r, k) => ({ name: r.name, gold: 300, cards: {}, map: PLACES[k] })), map: 'vesperia', x: 11, y: 9,
  };
  s.rivals.forEach((r, k) => { while (nums(r).length < 4) give(s, r, pick(ALL.filter(i => RIVALS[k].ranks.slice(0, 2).includes(CARDS[i].rank)))); });
  return s;
}
// Una partita di quando in duello si giocavano le magie: spariscono, e ogni copia torna fiorini. Restituisce quanti ne ricevi tu.
export function refund(s) {
  const was = s.me.gold; for (const a of [s.me, ...s.rivals]) for (const i of owned(a)) if (CARDS[i].kind === 'gone') { a.gold += CARDS[i].base * a.cards[i]; delete a.cards[i]; }
  if (s.lock && !guards(s.rivals[s.lock.k]).includes(s.lock.i)) s.lock = null; return s.me.gold - was;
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
export const lv = s => B.level(s.xp).lv;
export const maxHp = s => 18 + 2 * lv(s) + s.bonus;
// Una partita di prima dei livelli: le vittorie diventano esperienza, senza perdere PV.
export function wake(s) { s.xp = s.wins * 23; s.moves = B.knows(lv(s), []).slice(0, B.SLOTS); }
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
export function buyPack(s, a = s.me) {
  if (a.gold < PACK) return null;
  a.gold -= PACK;
  return [0, 0, 0].map(() => { const bag = SPELLS.filter(i => free(s, i)).flatMap(i => Array(CARDS[i].weight).fill(i)), i = pick(bag); add(a, i); return i; });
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
  if (drop && (boss || Math.random() < (drop < SLOTS ? .15 : .3)) && give(s, s.me, drop)) got.push(drop);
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
  if (i === POTION) return heal(Math.max(15, Math.round(maxHp(s) * .4)));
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
// s.lock: la carta { k, i } che un tuo Sigillo impedisce di giocare a quel rivale contro la tua prossima magia.
export const locked = (s, r) => s.lock && s.rivals[s.lock.k] === r ? s.lock.i : undefined;
export function seal(s, k, i) { if (s.lock || !s.rivals[k].cards[i] || !take(s.me, SIGILLO)) return false; s.lock = { k, i, turn: s.turn }; return true; }
// Una magia in volo. Il bersaglio può rispondere: Muro la ferma, Rimbalzo la rimanda all'altro, che può rispondere a sua volta, finché qualcuno non si difende più.
// I rivali rispondono da soli. Quando tocca a te si ferma e aspetta la tua difesa: { text, G (le difese che hai), sp }.
export function* flight(s, from, to, sp, want, paid) {
  if (!paid && !take(from, sp)) return null;
  const { name } = CARDS[sp], lock = from === s.me ? locked(s, to) : undefined; if (lock !== undefined) s.lock = null;
  let win = from, lose = to, pre = to === s.me ? `${from.name}: «Libro! ${name}!»\n` : '';
  for (; ;) {
    if (lose === s.me && s.halo) { s.halo--; return { text: `${pre}La tua Aureola annulla ${name}. (Ne restano ${s.halo})` }; }
    const G = guards(lose).filter(i => lose !== to || i !== lock); let def = G[0];
    if (lose === s.me && G.length) { def = yield { text: pre.trim(), G, sp }; pre = ''; }
    if (def === undefined) break;
    take(lose, def);
    if (def === MURO) return { text: pre + (lose === s.me ? `Il tuo Muro annulla ${name}!` : `${lose.name} usa Muro: ${name} svanisce.`) };
    pre += lose === s.me ? `Il tuo Rimbalzo rimanda ${name} a ${win.name}!\n` : `${lose.name} usa Rimbalzo: ${name} torna indietro!\n`; [win, lose] = [lose, win];
  }
  const can = stealable(s, lose), i = win === from && can.includes(want) ? want : pick(can), other = sp === CAMBIO ? pick(stealable(s, win)) : undefined;
  if (i === undefined || (sp === CAMBIO && other === undefined)) return { text: `${pre}Non c'è nessuna carta da prendere.` };
  move(lose, win, i); if (other !== undefined) move(win, lose, other);
  if (lose === s.me) s.stolen = { k: s.rivals.indexOf(win), i, turn: s.turn };
  const swap = other === undefined ? '' : ` in cambio di ${CARDS[other].name}`;
  return { text: pre + (win === s.me ? `Prendi ${CARDS[i].name} a ${lose.name}${swap}!` : lose === s.me ? `${win.name} ti prende ${CARDS[i].name}${swap}!` : `${win.name} prende ${CARDS[i].name} a ${lose.name}${swap}.`), got: win === s.me ? i : other !== undefined && lose === s.me ? other : undefined };
}
// Porta a termine un volo senza chiedere niente: defs sono le tue difese, nell'ordine.
export function settle(f, defs = []) { let x = f.next(); while (!x.done) x = f.next(defs.shift()); return x.value; }
export const cast = (s, from, to, sp, want, ...defs) => settle(flight(s, from, to, sp, want), defs);
// Una sola Gabella colpisce tutti i presenti, uno alla volta.
export const levy = (s, targets) => take(s.me, GABELLA) ? targets.map(r => flight(s, s.me, r, GABELLA, undefined, true)) : [];

/* ---------- alleanza ----------
   s.hunt: sei in testa di almeno LEAD caselle, e i rivali si alleano finché qualcuno non ti supera. Ti cercano, non si derubano tra loro
   e passano le carte a chi è più avanti. Ne resta fuori chi si sta riposando dopo un duello. */
export const HUNT = 15, LEAD = 3;
export const chief = s => s.rivals.reduce((a, b) => nums(b).length > nums(a).length ? b : a);
export const allied = (s, r) => s.hunt && s.turn >= s.ghost && rested(s, r);
const CHASE = .6, PACT = { find: 3, spell: 4, duel: 1, trade: 2 };

/* ---------- turno di un rivale ----------
   news passa in sovrimpressione; pact (chi guida l'alleanza appena nata), attack e duel riguardano te e li risolve chi chiama. */
export function rivalTurn(s) {
  const k = s.next ?? s.turn % s.rivals.length, r = s.rivals[k], style = RIVALS[k], out = { news: [] }; s.turn++; s.next = null;
  if (s.secrets.includes('luna') && Math.random() < .3) { const n = 20 + rnd(50); s.me.gold += n; out.news.push(`Il piccolo Gufolo ha trovato ${n} fiorini.`); }
  if (s.lock && s.turn - s.lock.turn > 20) { s.lock = null; out.news.push('Il tuo Sigillo si è consumato.'); }
  if (s.sleep) { s.sleep--; return out; }
  r.gold += 40 + rnd(60);
  const top = chief(s), mine = nums(s.me).length, gap = mine - nums(top).length;
  if (!s.hunt && mine >= HUNT && gap >= LEAD && s.turn >= s.ghost) { s.hunt = true; return { ...out, pact: top.name }; }
  else if (s.hunt && gap < 0) { s.hunt = false; out.news.push(`${top.name} ti ha superato: l'alleanza contro di te si scioglie.`); }
  // Un alleato che ti raggiunge non ti attacca subito, ma tocca di nuovo a lui: c'è un turno per prepararsi, o per andarsene.
  const ally = allied(s, r);
  if (!ally || s.map === 'isola') { if (Math.random() < .3) r.map = pick(PLACES); }
  else if (r.map !== s.map && Math.random() < CHASE) { r.map = s.map; out.news.push(`${r.name} ti ha trovato.`); if (!s.met.includes(k)) s.met.push(k); s.next = k; }
  if (!s.met.includes(k) && r.map === s.map && Math.random() < .5) { s.met.push(k); out.news.push(`${r.name} ti ha incrociato: ora i vostri Libri si conoscono.`); }
  const target = s.next === null && s.met.includes(k) && s.map !== 'isola' && s.turn >= s.ghost && stealable(s, s.me).length >= 5;
  const buy = s.market.find(m => m.seller !== k && !r.cards[m.id] && r.gold >= m.price && Math.random() < Math.min(.9, .6 * value(s, m.id) / m.price));
  if (buy) { buyListing(s, buy, r); out.news.push(`${r.name} ha comprato ${CARDS[buy.id].name}${buy.seller < 0 ? ' da te' : ''} per ${buy.price} fiorini.`); }
  let act = pick(Object.entries(ally ? PACT : style.acts).flatMap(([a, n]) => Array(n).fill(a)));
  if (act === 'duel') { if (target && r.map === s.map && rested(s, r) && s.hp * 2 >= maxHp(s)) return { ...out, duel: k }; act = 'find'; }
  if (act === 'spell') {
    if (owned(r).filter(i => CARDS[i].kind === 'spell').length < 4 && r.gold >= PACK) { buyPack(s, r).filter(i => !isAttack(i) && i !== MURO && i !== RIMBALZO || i === GABELLA).forEach(i => take(r, i)); capGuards(r); }
    const best = v => stealable(s, v).filter(i => !r.cards[i]).sort((a, b) => CARDS[b].base - CARDS[a].base)[0];
    const sp = [COLPO, SCIPPO, CAMBIO].find(i => r.cards[i]);
    if (sp !== undefined && target && ((ally && r.map === s.map) || Math.random() < .3)) {
      r.map = s.map;
      return { ...out, attack: { k, sp, want: best(s.me) } };
    }
    const v = pick(s.rivals.filter(x => x !== r && nums(x).length));
    if (sp !== undefined && v && !ally) { out.news.push(`${r.name} usa ${CARDS[sp].name}. ${cast(s, r, v, sp, best(v)).text}`); return out; }
    act = 'find';
  }
  const extra = ally && act === 'trade' ? nums(r).filter(i => !top.cards[i]).sort((a, b) => CARDS[b].base - CARDS[a].base)[0] : undefined;
  if (extra !== undefined) { move(r, top, extra); out.news.push(`${r.name} passa ${CARDS[extra].name} a ${top.name}, che arriva a ${nums(top).length}.`); return out; }
  const dup = nums(r).find(i => r.cards[i] > 1);
  if (act === 'trade' && dup !== undefined) { const p = Math.round(value(s, dup) * (.9 + Math.random() * .4)); list(s, k, dup, p); out.news.push(`${r.name} vende ${CARDS[dup].name} al mercato.`); return out; }
  // Di solito cerca i ranghi che preferisce tra le carte che gli mancano, ogni tanto qualsiasi cosa. Un alleato cerca quelle che mancano a te.
  const lack = ALL.filter(i => !r.cards[i]), fav = lack.filter(i => ally ? !s.me.cards[i] : style.ranks.includes(CARDS[i].rank)), i = pick(Math.random() < .7 && fav.length ? fav : Math.random() < .7 ? lack : ALL) ?? pick(ALL);
  if (Math.random() < RANKS[CARDS[i].rank].odds && give(s, r, i)) out.news.push(`${r.name} ha ottenuto ${CARDS[i].name}.${nums(r).length >= SLOTS - 5 ? ` È a ${nums(r).length} caselle su ${SLOTS}!` : ''}`);
  return out;
}

/* ---------- combattenti: le regole dello scontro sono in battle.js ---------- */
export const you = s => B.fighter('Tu', lv(s), maxHp(s), B.nature(s.skills), s.moves.map(k => B.MOVES[k]), { hp: s.hp, me: true });
export function wild(m) { const l = m.lv[0] + rnd(m.lv[1] - m.lv[0] + 1); return B.fighter(m.name, l, Math.round((7 + 3 * l) * m.hp), m.type, m.moves); }
// I rivali crescono insieme a te. Ricordano quattro mosse, le ultime imparate.
export function rival(s, r) {
  const { type, up, hp, moves } = RIVALS.find(x => x.name === r.name).duel, l = Math.min(B.MAX_LV, lv(s) + up);
  return B.fighter(r.name, l, 18 + 2 * l + hp, type, moves.filter((_, j) => l >= RIVAL_LV[j]).slice(-B.SLOTS).map(k => B.MOVES[k]));
}
// Fosco: si restituiscono tutti i punti dell'albero. Restano le mosse di base.
export const FORGET = 500;
export function forget(s) { if (s.me.gold < FORGET) return false; s.me.gold -= FORGET; s.skills = []; s.moves = B.knows(lv(s), []).slice(0, B.SLOTS); return true; }
// Esperienza dopo una vittoria. Salendo di livello si recuperano i PV; restituisce le mosse di base appena imparate.
export function gainXp(s, foe, duel) {
  const from = lv(s); s.xp += B.xpFor(foe.lv, from, duel); const to = lv(s); if (to === from) return null;
  s.hp = maxHp(s); return { lv: to, moves: B.BASE.filter(m => m.lv > from && m.lv <= to).map(m => m.key) };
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
  mat('Candela Fredda', 'ghiaccio', 'Sotto il ghiaccio', 'Tra gli alberi c\'è uno stagno che non gela mai. Quasi mai.', 'davanti allo stagno del Bosco Sussurro', c => c.map === 'bosco' && c.cell === 'w', s => { s.me.gold += 500; return { text: 'La fiamma sfiora lo stagno, che gela di colpo. Sul fondo, immobile, brilla un sacchetto: 500 fiorini e due carte.', got: gift(s, 'Muro', 'Muro') }; }),
  mat('Dado Truccato', 'dado', 'Il dado del croupier', 'A Portobruma qualcuno ha perso un dado che non doveva esistere.', 'davanti alla porta della Sala dei Dadi', c => c.door === 'dice', s => { const i = casinoPrize(s), ok = i !== null && give(s, s.me, i); if (!ok) s.me.gold += 500; return { text: `Il croupier riconosce il dado, impallidisce e ti paga per tacere${ok ? '.' : ': 500 fiorini.'}`, got: ok ? [i] : [] }; }),
  mat('Fischietto Muto', 'fischio', 'Il richiamo', 'Nell\'erba alta c\'è chi sente quello che tu non senti.', 'mentre sei nell\'erba alta', c => 're'.includes(c.here), () => ({ text: 'Non senti niente. Poi l\'erba si muove tutta insieme: arrivano in tre, offesissimi!', horde: true })),
  mat('Quadro Vivo', 'ritratto', 'Il ritratto', 'Il quadro vorrebbe rivedere chi l\'ha dipinto.', 'davanti a Teo', c => c.who === 'Teo', () => ({ text: 'Teo guarda il quadro, poi te. Prende i pennelli e ti ridipinge da capo a piedi: hai un abito nuovo!' })),
  mat('Calzino Fortunato', 'calzino', 'Il paio', 'Qualcuno di molto sfortunato ha un piede al freddo.', 'davanti a Gaspare', c => c.who === 'Gaspare', s => ({ text: 'Gaspare si sfila uno stivale: l\'altro calzino ce l\'ha lui! Per ringraziarti ti regala le sue magie migliori.', got: gift(s, 'Colpo Grosso', 'Magnete', 'Muro') })),
  mat('Violino dei Sogni', 'violino', 'La canzone dimenticata', 'Chi vive a Vesperia da più tempo ha scordato una canzone.', 'davanti ad Ada', c => c.who === 'Ada', s => ({ text: 'Il violino attacca da solo. Ada chiude gli occhi: «La suonavano quando giocavo io». Dal suo vecchio Libro stacca due carte per te.', got: gift(s, 'Cassaforte', 'Copia') })),
  // c.wish: la carta scelta prima di consumare la stella
  mat('Stella Caduta', 'stella', 'Di nuovo in cielo', 'Vorrebbe tornare su. Chi ha saputo prenderla può anche lasciarla andare.', 'davanti a Sibilla', c => c.who === 'Sibilla', (s, c) => ({ text: 'La stella risale piano, e prima di sparire esaudisce il tuo desiderio.', got: give(s, s.me, c.wish) ? [c.wish] : [] })),
  mat('Lama Onesta', 'lama', 'Basta bugie', 'Taglia soltanto le bugie. Chi ti mente, quando combatte?', 'davanti a un altro giocatore', c => c.k !== undefined, (s, c) => { s.rivals[c.k].sincere = true; return { text: `La lama attraversa ${c.who} senza lasciare un segno. Da oggi, in duello, ti dirà sempre che mossa sta per fare.` }; }),
  mat('Uovo di Luna', 'luna', 'Mezzanotte vera', 'Si schiude tra gli alberi, di notte. La notte è quella fuori dalla tua finestra.', 'nel Bosco Sussurro, tra le 21 e le 6 del tuo orologio', c => c.map === 'bosco' && (c.hour >= 21 || c.hour < 6), () => ({ text: 'Il guscio si apre: ne esce un piccolo Gufolo, che decide di seguirti. Ogni tanto troverà qualche fiorino.' })),
  mat('Orologio Pigro', 'orologio', 'La pausa', 'Fa una pausa ogni pomeriggio. Il pomeriggio vero, il tuo.', 'tra le 13 e le 18 del tuo orologio', c => c.hour >= 13 && c.hour < 18, s => { s.sleep = 15; return { text: 'L\'orologio si ferma, e con lui tutti gli altri: per 15 turni i tuoi avversari non faranno niente.' }; }),
  mat('Pozzo Tascabile', 'pozzo', 'Senza fondo', 'Profondo quanto la tasca che lo contiene. E se la tasca pesasse parecchio?', `quando hai almeno ${FREE} carte nelle caselle libere`, (c, s) => stacks(s.me).reduce((n, p) => n + p[1], 0) >= FREE, () => ({ text: 'Il pozzo si apre in fondo al Libro: hai 12 caselle libere in più, per sempre.' })),
  mat('Specchio in Ritardo', 'specchio', 'Un\'ora fa', 'Mostra com\'erano le cose poco fa. Comodo, se poco fa avevi una carta in più.', 'entro 10 turni da un furto subìto', (c, s) => !!s.stolen && s.turn - s.stolen.turn <= 10 && !!s.rivals[s.stolen.k].cards[s.stolen.i], s => { const { k, i } = s.stolen; move(s.rivals[k], s.me, i); s.stolen = null; return { text: `Nello specchio hai ancora la carta che ti ha preso ${s.rivals[k].name}. Allunghi la mano, e la riprendi.`, got: [i] }; }),
  mat('Corona di Nessuno', 'corona', 'Nessuno in testa', 'Chi è primo ha tutti gli occhi addosso. A meno che non sia nessuno.', 'mentre sei in testa alla classifica', (c, s) => ranking(s)[0] === s.me, s => { s.ghost = s.turn + 60; return { text: 'Ti ignorano tutti, con grande rispetto: per 60 turni nessuno ti attaccherà.' }; }),
  mat('Lumaca Postina', 'posta', 'Pacco in giacenza', 'Consegna tutto, con i suoi tempi. Al mercato c\'è un pacco che aspetta da anni.', 'davanti alla porta del Mercato di Vesperia', c => c.door === 'market', s => ({ text: 'La lumaca entra, timbra tre moduli e torna trascinando un pacco: era per te, da sempre.', got: gift(s, 'Colpo Grosso', 'Scippo', 'Sigillo') })),
  mat('Penna Testimone', 'cronaca', 'Cronaca di un duellante', 'Scrive solo cose accadute davvero. Falle avere qualcosa da scrivere.', 'dopo aver vinto almeno 3 duelli', (c, s) => s.duels >= 3, s => ({ text: 'La penna si alza da sola e racconta i tuoi duelli, colpo per colpo. L\'inchiostro diventa carta.', got: gift(s, 'Copia', 'Guida', 'Spiata') })),
  mat('Lente del Domani', 'domani', 'Quello che verrà', 'Chi legge il futuro si è stancato di vederlo sfocato.', 'davanti a Sibilla', c => c.who === 'Sibilla', s => ({ text: 'Sibilla guarda nella lente e scoppia a ridere: «Allora vinci tu!». Poi si ricompone e ti regala due magie.', got: gift(s, 'Gabella', 'Copia') })),
  mat('Rete per Stelle', 'pesca', 'Pesca notturna', 'Maglie strette, manico lungo. Di notte il mare è pieno di stelle, basta non guardare in alto.', 'davanti al mare di Portobruma, tra le 21 e le 6 del tuo orologio', c => sea(c) && (c.hour >= 21 || c.hour < 6), s => ({ text: 'Le stelle riflesse nell\'acqua si impigliano nella rete. Quando la tiri su, luccica di magie.', got: gift(s, 'Aureola', 'Cassaforte', 'Rimbalzo') })),
  mat('Barattolo di Tuoni', 'tuono', 'L\'eco del tuono', 'Non agitare. A meno che non ci sia abbastanza eco.', 'davanti al lago della Grotta Risonante', c => c.map === 'grotta' && c.cell === 'w', s => ({ text: 'Il barattolo cade nel lago. Il tuono rimbalza da una parete all\'altra e ti si infila tra le pagine.', got: gift(s, 'Rimbalzo', 'Rimbalzo', 'Sigillo') })),
  mat('Seme Gigante', 'germoglio', 'Un vaso abbastanza grande', 'Nessuno ha un vaso adatto. Ma un paese intero, triste e senza ombra...', 'davanti ai fiori di Valfioca', c => c.map === 'valfioca' && c.cell === 'f', s => { s.bonus += 2; return { text: 'Il seme affonda, trema, e un albero enorme copre d\'ombra tutta Valfioca. Tra i rami pendono delle carte. +2 PV massimi.', got: gift(s, 'Copia', 'Sigillo') }; }),
  mat('Ombrello Bugiardo', 'sole', 'Finalmente il sole', 'Si apre solo quando c\'è il sole. C\'è un posto dove c\'è sempre.', 'sull\'Isola Tascabile', c => c.map === 'isola', s => ({ text: 'L\'ombrello si apre di scatto, felicissimo. Dentro qualcuno aveva nascosto le sue magie.', got: gift(s, 'Aureola', 'Muro', 'Muro') })),
  { key: 'fonti', name: 'Tre sorsi', clue: 'Tre città, tre fontane, la stessa acqua.', how: 'Bevi alle fontane di Vesperia, Runara e Portobruma.', fx: s => { s.bonus += 3; return { text: 'Hai bevuto a tutte e tre le fontane. L\'acqua si ricorda di te: +3 PV massimi.' }; } },
  { key: 'perfetto', name: 'Senza un graffio', clue: 'C\'è chi vince i duelli, e chi li vince bene.', how: 'Vinci un duello restando con almeno tre quarti dei PV.', fx: s => ({ text: 'Quasi nemmeno un graffio! Dal Libro dell\'avversario scivolano via due magie.', got: gift(s, 'Colpo Grosso', 'Scippo') }) },
  { key: 'crepa', at: ['rossa', 2, 13], name: 'La crepa', clue: 'Nella Zona Rossa una roccia luccica appena.', how: 'Esamina la roccia che luccica, in basso a sinistra nella Zona Rossa.', fx: s => { s.me.gold += 600; return { text: 'Nella roccia c\'è una crepa, e nella crepa 600 fiorini.' }; } },
  { key: 'nido', at: ['bosco', 21, 6], name: 'Il nido', clue: 'Nel bosco un albero custodisce qualcosa che brilla.', how: 'Esamina l\'albero che luccica, a destra nel Bosco Sussurro.', fx: s => ({ text: 'Un Gufolo ha fatto il nido qui, e ruba le carte a chi passa. Ne riprendi due.', got: gift(s, 'Scippo', 'Cambio Cieco') }) },
  { key: 'cavo', at: ['runara', 20, 4], name: 'L\'albero cavo', clue: 'A Runara anche gli alberi nascondono magie.', how: 'Esamina l\'albero che luccica, in alto a destra a Runara.', fx: s => ({ text: 'Nel tronco cavo qualcuno ha dimenticato delle carte.', got: gift(s, 'Biglietto', 'Magnete', 'Muro') }) },
  { key: 'geode', at: ['grotta', 20, 8], name: 'Il geode', clue: 'Nella grotta un cristallo batte come un cuore.', how: 'Esamina il cristallo che luccica, a destra nella Grotta Risonante.', fx: s => ({ text: 'Il cristallo si apre in due come una noce. Dentro ci sono delle magie, ancora calde.', got: gift(s, 'Sigillo', 'Colpo Grosso') }) },
  { key: 'tronco', at: ['valfioca', 1, 12], name: 'Il nascondiglio', clue: 'A Valfioca qualcuno, prima di ammalarsi, ha messo da parte qualcosa.', how: 'Esamina l\'albero che luccica, in basso a sinistra a Valfioca.', fx: s => ({ text: 'Dietro la corteccia c\'è un involto: «Per chi arriva dopo».', got: gift(s, 'Muro', 'Rimbalzo', 'Guida') }) },
  { key: 'valfioca', name: 'Nessuno tossisce più', clue: 'C\'è un paese dove il denaro non guarisce nessuno.', how: 'Cura tutti i malati di Valfioca.', fx: s => { s.bonus += 3; return { text: 'Valfioca è guarita! Le finestre si aprono, qualcuno tira fuori una fisarmonica. Ti mettono in mano tutto quello che hanno. +3 PV massimi.', got: gift(s, 'Aureola', 'Cassaforte', 'Copia') }; } },
  { key: 'ramo', name: 'Fino in cima', clue: 'Chi arriva in cima a un ramo vede l\'albero intero.', how: 'Impara tutte e tre le mosse di un ramo dell\'Aura.', fx: s => ({ text: 'Hai completato un ramo dell\'Aura. Il Libro lo sente, e si apre da solo su due pagine nuove.', got: gift(s, 'Sigillo', 'Rimbalzo') }) },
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

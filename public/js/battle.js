// Regole dei combattimenti, senza interfaccia: mosse, livelli e un turno alla volta.
// L'Aura ha sei rami in cerchio: ognuno è efficace contro il successivo, e rende meglio quanto è vicino al proprio.
export const TYPES = ['Forza', 'Lancio', 'Comando', 'Enigma', 'Forgia', 'Muta'];
// key è la chiave che finisce nei salvataggi e non cambia mai; name si può cambiare quando si vuole. brief sta sotto il nome, desc è la spiegazione intera.
const mv = (key, name, type, cost, power, fx, brief, desc, more) => ({ key, name, type, cost, power, fx, brief, desc, ...more });
// Mosse di base: si imparano salendo di livello (lv).
export const BASE = [
  mv('Colpo', 'Pugno', null, 0, 4, '', 'Colpo semplice, gratis', 'Semplice e diretto. Non costa Aura.', { lv: 1 }),
  mv('Velo', 'Guscio d\'Aura', null, 0, 0, 'veil', 'Un terzo dei danni, +2 PA', 'Ti avvolgi nell\'Aura: in questo turno subisci un terzo del danno e recuperi 2 PA in più.', { lv: 1 }),
  mv('Quiete', 'Respiro Zero', null, 0, 0, 'rest', '+6 PA, ma resti scoperto', 'Spegni l\'Aura: recuperi 6 PA e qualche PV, ma in questo turno sei scoperto.', { lv: 3 }),
  mv('Piena', 'Marea Alta', null, 3, 0, 'up', 'Attacchi più forti, 3 turni', 'L\'Aura trabocca: per 3 turni i tuoi attacchi fanno molto più danno.', { lv: 5 }),
  mv('Occhio', 'Terzo Occhio', null, 2, 0, 'eye', 'Vedi la mossa esatta, 5 turni', 'Per 5 turni vedi in anticipo quale mossa userà l\'avversario e colpisci spesso i punti deboli.', { lv: 8 }),
  mv('Azzardo', 'Tutto o Niente', null, 5, 12, 'open', 'Fa malissimo, resti scoperto', 'Tutta l\'Aura in un pugno solo. Fa malissimo, ma resti scoperto.', { lv: 12 }),
];
// L'albero: un ramo per tipo, tre mosse in fila. Costano 1, 2 e 3 punti.
const branch = (type, ...L) => L.map(([key, name, cost, power, fx, brief, desc, more], tier) => mv(key, name, type, cost, power, fx, brief, desc, { tier, ...more }));
export const TREE = [
  branch(0, ['Macigno', 'Pugno Roccia', 3, 7, '', 'Un colpo pesante', 'Un pugno pesante come una roccia.'], ['Recupero', 'Pelle Nuova', 5, 0, 'heal', 'Recuperi un terzo dei PV', 'Il corpo si ripara da solo: recuperi un terzo dei PV.'], ['Meteora', 'Ultimo Cratere', 8, 17, '', 'Danno enorme, a volte manca', 'Un solo pugno, e resta un cratere. A volte manca.', { acc: .85 }]),
  branch(1, ['Sfera', 'Cometa Fedele', 3, 6, 'sure', 'Non manca mai', 'Una palla d\'Aura lanciata a distanza. Non manca mai.'], ['Raffica', 'Dieci Dita', 5, 3, 'multi', 'Colpisce da 2 a 5 volte', 'Spari dalle dita: colpisce da 2 a 5 volte.'], ['Balzo', 'Passo Fantasma', 8, 11, 'step', 'Schivi e colpisci', 'Sparisci e ricompari alle sue spalle: eviti il suo attacco e colpisci.']),
  branch(2, ['Spillo', 'Ago Gentile', 3, 5, 'weak', 'Indebolisce i suoi attacchi', 'Un ago nel punto giusto: per 3 turni i suoi attacchi sono più deboli.'], ['Burattino', 'Fili Invisibili', 5, 0, 'puppet', 'Il suo attacco colpisce lui', 'Tiri i suoi fili: quasi sempre il suo attacco colpisce lui.'], ['Ordine', 'Parola di Re', 7, 8, 'stun', 'Colpisce e gli toglie un turno', '«Fermo.» Colpisce e gli fa perdere una mossa.']),
  branch(3, ['Furto', 'Ladro di Colpi', 3, 5, 'steal', 'Copi il suo ultimo attacco', 'Copi l\'ultimo attacco dell\'avversario e glielo restituisci più forte.'], ['Presagio', 'Già Visto', 5, 0, 'omen', 'Eviti quasi metà dei colpi', 'Questo colpo lo conosci già: per 4 turni eviti quasi metà degli attacchi.'], ['Ora d\'Oro', 'Febbre d\'Oro', 8, 0, 'gold', 'Danni quasi doppi, perdi PV', 'Fino alla fine dello scontro i tuoi attacchi raddoppiano quasi, ma a ogni turno perdi qualche PV.']),
  branch(4, ['Catena', 'Patto di Ferro', 3, 5, 'bind', 'Niente Aura per 2 turni', 'Una catena lo lega: per 2 turni non può usare Aura né preparare colpi forti.'], ['Egida', 'Bastione', 5, 0, 'ward', 'Uno scudo che assorbe danni', 'Dal nulla crei uno scudo, che assorbe danni finché non si rompe.'], ['Verdetto', 'Cuore in Pegno', 7, 9, 'judge', 'Danno doppio a chi è legato', 'Una lama appesa al cuore. Contro chi è legato fa il doppio.']),
  branch(5, ['Gomma', 'Amore Elastico', 3, 5, 'gum', 'Metà del danno torna indietro', 'L\'Aura si fa elastica e appiccicosa: metà del danno che subisci in questo turno torna indietro.'], ['Fulmine', 'Palmo Elettrico', 5, 9, 'shock', 'Forte, a volte paralizza', 'L\'Aura diventa elettricità. A volte paralizza.'], ['Lampo', 'Prima del Tuono', 6, 0, 'haste', 'Più veloce e forte, 3 turni', 'Per 3 turni ti muovi per primo e i tuoi attacchi fanno molto più danno.']),
];
export const MOVES = Object.fromEntries([...BASE, ...TREE.flat()].map(m => [m.key, m]));
export const SLOTS = 4, ENIGMA = 3;

/* ---------- livelli e albero ---------- */
export const MAX_LV = 20, need = lv => 10 + 6 * lv;
export function level(xp) { let lv = 1; while (lv < MAX_LV && xp >= need(lv)) xp -= need(lv++); return { lv, xp, next: lv < MAX_LV ? need(lv) : 0 }; }
export const maxPe = lv => 8 + Math.floor(lv / 2);
export const points = (lv, skills) => lv - 1 - skills.reduce((n, k) => n + MOVES[k].tier + 1, 0);
export const knows = (lv, skills) => [...BASE.filter(m => m.lv <= lv).map(m => m.key), ...skills];
const full = skills => TREE.some((b, t) => t !== ENIGMA && b.every(m => skills.includes(m.key)));
// Perché non si può ancora imparare una mossa dell'albero; '' se si può.
export function lacks(lv, skills, { name, type, tier }) {
  if (type === ENIGMA && !full(skills)) return 'Enigma si apre solo a chi ha completato un altro ramo.';
  if (tier && !skills.includes(TREE[type][tier - 1].key)) return `Prima serve ${TREE[type][tier - 1].name}.`;
  return points(lv, skills) > tier ? '' : `${tier ? `Servono ${tier + 1} punti` : 'Serve 1 punto'}: ne guadagni uno a ogni livello.`;
}
// Il ramo di chi gioca è quello in cui ha investito di più; a parità, il primo scelto.
export const nature = skills => { const n = t => skills.reduce((a, k) => a + (MOVES[k].type === t ? MOVES[k].tier + 1 : 0), 0); return skills.map(k => MOVES[k].type).reduce((a, t) => a === null || n(t) > n(a) ? t : a, null); };
export const versus = (a, b) => a === null || b === null ? 1 : (a + 1) % 6 === b ? 1.5 : (b + 1) % 6 === a ? .67 : 1;
export const affinity = (own, t) => { if (own === null || t === null) return 1; const d = Math.abs(own - t); return [1.2, 1, .85, .7][Math.min(d, 6 - d)]; };
export const foeOf = type => (type + 5) % 6;

/* ---------- combattenti ---------- */
export const fighter = (name, lv, max, type, moves, more = {}) => ({ name, lv, max, hp: max, type, moves, pe: maxPe(lv), maxPe: maxPe(lv), st: {}, now: {}, ...more });
// Perché una mossa adesso non si può usare; '' se si può.
export function blocked(x, m) {
  if (m.cost > x.pe) return 'Non hai abbastanza Aura.';
  return x.st.bind && (m.cost || m.fx === 'charge') ? 'Sei legato: solo mosse senza Aura.' : '';
}
// Le difese valgono per tutto il turno, chiunque si muova per primo.
const FIRST = ['veil', 'step', 'puppet', 'wall', 'mirror', 'gum', 'rest', 'open'], LAST = { up: 4, down: 4, eye: 6, omen: 5, bind: 3, haste: 4 };
const did = (x, you, other) => x.me ? you : `${x.name} ${other}`;
function hurt(x, n, log) {
  if (x.st.ward) { const a = Math.min(x.st.ward, n); x.st.ward -= a; n -= a; if (!x.st.ward) log.push(did(x, 'Il tuo scudo va in pezzi.', 'resta senza scudo.')); }
  x.hp = Math.max(0, x.hp - n); x.hit = (x.hit || 0) + n; return n;
}
const lose = (x, n) => did(x, `Perdi ${n} PV`, `perde ${n} PV`);
// beat raccoglie che cosa succede: il nome della mossa e le righe che la spiegano, dal punto di vista di chi gioca.
function act(x, y, m, beat) {
  const { log } = beat;
  if (x.st.stun) { x.st.stun = 0; x.load = null; beat.name = 'Paralisi'; log.push(did(x, 'Non riesci a muoverti: salti il turno.', 'non riesce a muoversi: salta il turno.')); return; }
  if (!m) return;
  beat.name = m.name; if (m.card !== undefined && x.lock === m.card) { log.push('La carta è sigillata: non succede niente.'); return; }
  x.last = m; x.pe -= m.cost; let use = m;
  if (m.fx === 'charge') { if (x.load !== m) { x.load = m; beat.name = 'Colpo in arrivo'; log.push(did(x, 'Ti prepari: al prossimo turno colpirai forte.', 'si prepara: al prossimo turno colpirà forte. Difenditi!')); return; } x.load = null; }
  if (m.fx === 'steal' && y.shown) { use = { ...y.shown, power: y.shown.power * 1.25, cost: 0, fx: y.shown.fx === 'multi' ? 'multi' : '' }; log.push(did(x, `Copi ${use.name}.`, `copia ${use.name}.`)); }
  if (!use.power) return quiet(x, y, m, log);
  x.shown = use; beat.hit = true; const magic = m.card !== undefined, { step, wall, mirror, puppet, veil, gum } = y.now;
  if (step) { log.push(did(y, `Eviti il colpo con ${step.name}!`, `evita il colpo con ${step.name}!`)); return; }
  if (wall) { log.push(did(y, 'Il tuo Scudo ferma tutto.', 'ferma tutto con lo Scudo.')); return; }
  if (!magic && use.fx !== 'sure' && Math.random() > (use.acc ?? .95)) { log.push('Mancato!'); return; }
  if (y.st.omen && Math.random() < .45) { log.push(did(y, 'Lo avevi previsto, e lo eviti!', 'è sfuggente, e lo evita!')); return; }
  const sent = mirror && (magic || use.type !== null), back = sent || (puppet && !magic && Math.random() < .75), to = back ? x : y;
  if (back) log.push(sent ? did(y, 'Il tuo Riflesso rimanda indietro il colpo!', 'rimanda indietro il colpo con il Riflesso!') : did(y, `Con ${puppet.name} gli giri il colpo contro!`, `ti gira il colpo contro con ${puppet.name}!`));
  const eff = versus(use.type, to.type), crit = !magic && Math.random() < (x.st.eye ? .35 : .06), times = use.fx === 'multi' ? 2 + Math.floor(Math.random() * 4) : 1;
  // Contro chi gioca il danno è più basso e cresce più piano: un colpo toglie circa un sesto dei PV a ogni livello.
  let p = use.power * (to.me ? .7 + .03 * (x.lv - 1) : 1 + .07 * (x.lv - 1)) * affinity(x.type, use.type) * eff * (crit ? 1.5 : 1);
  if (!magic) p *= (x.st.up || x.st.haste ? 1.4 : 1) * (x.st.down ? .65 : 1) * (x.st.gold ? 1.7 : 1);
  if (m.fx === 'judge' && to.st.bind) p *= 2; if (to.now.veil) p *= .34; if (to.now.open || to.now.rest) p *= 1.35;
  let n = 0; for (let i = 0; i < times; i++) n += Math.max(1, Math.round(p * (.9 + Math.random() * .2)));
  const broken = [], real = hurt(to, n, broken); to.mark = use.type;
  log.push(real ? `${lose(to, real)}${times > 1 ? ` in ${times} colpi` : ''}${eff > 1 ? ': efficace!' : eff < 1 ? ': poco efficace.' : crit ? ': punto debole!' : '.'}` : did(to, 'Il tuo scudo assorbe tutto.', 'non sente niente: lo scudo assorbe tutto.'), ...broken);
  if (veil && !back) log.push(did(y, `${veil.name} ne ferma gran parte.`, `ne ferma gran parte con ${veil.name}.`)); if (to.now.open || to.now.rest) log.push(did(to, 'Eri scoperto: fa più male.', 'era scoperto: fa più male.'));
  if (gum && real > 1 && !back) { const g = hurt(x, Math.floor(real / 2), log); log.push(did(y, `Con ${gum.name} ne rimandi metà.`, `ne rimanda metà con ${gum.name}.`), `${lose(x, g)}.`); }
  if (back || !to.hp) return;
  const cut = () => { if (to.load) log.push(did(to, 'Il colpo che preparavi salta!', 'perde il colpo che preparava!')); to.load = null; };
  if (m.fx === 'weak') { to.st.down = LAST.down; log.push(did(to, 'Per 3 turni i tuoi attacchi sono più deboli.', 'per 3 turni attacca più piano.')); }
  if (m.fx === 'bind') { to.st.bind = LAST.bind; log.push(did(to, 'Sei legato: per 2 turni niente Aura.', 'è legato: per 2 turni niente Aura né colpi caricati.')); cut(); }
  if (m.fx === 'stun' || (m.fx === 'shock' && Math.random() < .3)) { if (to.st.safe) log.push(did(to, 'Resisti alla paralisi.', 'resiste alla paralisi.')); else { to.st.stun = 1; to.st.safe = 4; log.push(did(to, 'Sei paralizzato: salterai una mossa.', 'è paralizzato: salterà una mossa.')); cut(); } }
}
// Mosse che non fanno danno, spiegate a chi gioca: quando le usa lui, e quando le usa l'altro.
const QUIET = {
  veil: ['In questo turno subisci un terzo dei danni.', 'si copre: in questo turno subisce un terzo dei danni.'],
  wall: ['In questo turno niente ti colpisce.', 'si ripara: in questo turno niente lo colpisce.'],
  mirror: ['In questo turno rimandi indietro magie e mosse di Aura.', 'in questo turno rimanda indietro magie e mosse di Aura.'],
  puppet: ['In questo turno il suo attacco può colpire lui.', 'in questo turno può girarti contro il tuo attacco.'],
  up: ['Per 3 turni i tuoi attacchi sono più forti.', 'per 3 turni colpisce più forte.'],
  haste: ['Per 3 turni agisci per primo e colpisci più forte.', 'per 3 turni agisce per primo e colpisce più forte.'],
  eye: ['Per 5 turni sai quale mossa userà e trovi i suoi punti deboli.', 'ti studia: per 5 turni trova più spesso i tuoi punti deboli.'],
  omen: ['Per 4 turni eviti quasi metà dei colpi.', 'per 4 turni evita quasi metà dei colpi.'],
  gold: ['I tuoi attacchi quasi raddoppiano, ma perdi PV a ogni turno.', 'colpisce quasi il doppio, ma perde PV a ogni turno.'],
  steal: ['Non c\'è ancora niente da copiare.', 'non trova ancora niente da copiare.'],
};
function quiet(x, y, m, log) {
  const heal = n => { n = Math.min(Math.round(n), x.max - x.hp); x.hp += n; return n; }, pe = n => { x.pe = Math.min(x.maxPe, x.pe + n); };
  if (m.fx === 'veil') pe(2); if (LAST[m.fx]) x.st[m.fx] = LAST[m.fx]; if (m.fx === 'gold') x.st.gold = 1;
  if (QUIET[m.fx]) log.push(did(x, ...QUIET[m.fx]));
  else if (m.fx === 'ward') { x.st.ward = 8 + x.lv; log.push(did(x, `Lo scudo assorbe i prossimi ${x.st.ward} danni.`, `alza uno scudo: assorbe i prossimi ${x.st.ward} danni.`)); }
  else if (m.fx === 'rest') { pe(6); const n = heal(x.max * .1); log.push(did(x, `Recuperi Aura e ${n} PV, ma sei scoperto.`, `recupera Aura e ${n} PV, ma è scoperto.`)); }
  else if (m.fx === 'heal') { const n = heal(x.max * .34); log.push(did(x, `Recuperi ${n} PV.`, `recupera ${n} PV.`)); }
  else if (m.fx === 'seal') { y.lock = m.lock; log.push(`La carta ${m.what} è bloccata.`); }
}
// Un turno: A e B hanno già scelto. Restituisce le azioni nell'ordine in cui avvengono: chi (x), nome della mossa, righe da mostrare,
// danni fatti a ciascuno e com'erano i due subito dopo. x.hit è il danno subìto in tutto il turno.
export function round(A, B, a, b) {
  const beats = [], both = [[A, B, a], [B, A, b]], view = x => ({ ...x, st: { ...x.st } });
  for (const [x, y, m] of both) { x.now = {}; x.hit = 0; if (m?.fx === 'seal' && !x.st.stun) y.lock = m.lock; }
  for (const [x, , m] of both) if (m && !x.st.stun && FIRST.includes(m.fx) && (m.card === undefined || m.card !== x.lock)) x.now[m.fx] = m;
  // Il Sigillo e le difese passano davanti a tutto: si vedono prima del colpo che fermano.
  const speed = ([x, , m]) => (m?.fx === 'seal' ? 1000 : m && !m.power && FIRST.includes(m.fx) ? 500 : 0) + (x.st.haste ? 100 : 0) + x.lv; if (speed(both[1]) > speed(both[0])) both.reverse();
  for (const [x, y, m] of both) if (x.hp && y.hp) {
    const beat = { x, log: [] }, was = [A.hit, B.hit]; act(x, y, m, beat);
    if (beat.log.length) beats.push({ ...beat, hits: [A.hit - was[0], B.hit - was[1]], after: [view(A), view(B)] });
  }
  for (const x of [A, B]) {
    if (x.st.gold && x.hp) x.hp = Math.max(1, x.hp - 1 - Math.floor(x.lv / 6));
    for (const k of ['up', 'down', 'eye', 'omen', 'bind', 'haste', 'safe']) if (x.st[k]) x.st[k]--;
    x.pe = Math.min(x.maxPe, x.pe + 2);
  }
  return beats;
}
// Come sceglie un avversario: cards sono le magie che ha in mano, magic quanto le usa.
export function think(x, y, cards = [], magic = 0) {
  if (x.load) return x.load;
  const hand = cards.filter(c => c.card !== x.lock); if (hand.length && Math.random() < magic) return hand[Math.floor(Math.random() * hand.length)];
  const can = x.moves.filter(m => !blocked(x, m)), weight = m => {
    if (m.power) return m.power * versus(m.type, y.type) * (m.fx === 'judge' && y.st.bind ? 2 : 1) * (m.fx === 'steal' && !y.shown ? 0 : 1) * (m.fx === 'multi' ? 3 : 1);
    if (m.fx === 'heal') return x.hp < x.max * .45 ? 25 : 0; if (m.fx === 'veil') return y.load ? 30 : 1.5; if (m.fx === 'rest') return x.pe < 4 ? 5 : 0;
    if (m.fx === 'up' || m.fx === 'haste') return x.st.up || x.st.haste ? 0 : 5; if (m.fx === 'ward' || m.fx === 'omen' || m.fx === 'gold' || m.fx === 'eye') return x.st[m.fx] ? 0 : 5; return 4;
  };
  let r = Math.random() * can.reduce((n, m) => n + weight(m), 0); return can.find(m => (r -= weight(m)) < 0) ?? MOVES.Colpo;
}
// Che cosa si intuisce di un avversario prima di scegliere: il tipo di azione, mai quale. Chi comincia a preparare un colpo non attacca ancora.
export const intent = (x, m) => m?.card !== undefined ? 'spell' : m && m === x.load ? 'heavy' : m?.power && m.fx !== 'charge' ? 'attack' : 'calm';
export const xpFor = (lv, mine, duel) => Math.max(2, Math.round((duel ? 14 + 3 * lv : 6 + 2 * lv) * Math.max(.2, Math.min(1.2, 1 + (lv - mine) * .12))));
// Gli effetti in corso, in breve, da mostrare accanto ai PV.
const WORDS = { up: 'più forte', haste: 'veloce', down: 'indebolito', bind: 'legato', stun: 'paralizzato', omen: 'sfuggente', eye: 'occhio', gold: 'febbre' };
export const status = x => [...Object.keys(WORDS).filter(k => x.st[k]).map(k => WORDS[k]), ...(x.st.ward ? [`scudo ${x.st.ward}`] : [])].join(' · ');

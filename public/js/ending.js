// I testi del finale: chi viene alla festa e che cosa dice, e che cosa fa ogni carta nel mondo reale. Nessun accesso al DOM.
import { CURES, SECRETS } from './rules.js';

// Dove ti ritrovi quando comincia la festa.
export const START = [11, 12];
// Gli invitati alla festa di Vesperia: [chi, x, y, che cosa dice, se viene]. Gli abitanti e i rivali hanno già il loro posto.
const guest = (who, x, y, line, comes = () => true) => ({ who, x, y, dir: 'down', line, comes }), well = who => s => s.cured.includes(who);
export const GUESTS = [
  guest('Erica', 7, 9, () => 'Nel bosco stanotte non dorme nessuno. Senti? Fanno festa anche i Gufoli.'),
  guest('Nina', 8, 10, () => 'Domani salpo. Questa storia la racconto in ogni porto, e ogni volta la faccio un po\' più lunga.'),
  guest('Gaspare', 10, 11, () => 'Avevo scommesso tutto su di te. È la prima volta che vinco, e non so dove mettere le mani.'),
  guest('Olmo', 13, 11, () => 'Dovrò riscrivere l\'ultimo capitolo. Avevo previsto un finale più triste.'),
  guest('Sibilla', 14, 12, () => 'Lo sapevo. No, non è vero: lo speravo. Viste da lontano, si somigliano.'),
  guest('Rocco', 10, 14, () => 'Trent\'anni che scavo cercando qualcosa che brilli così. Bastava alzare la testa.'),
  guest('Selce', 13, 14, () => 'In grotta un botto del genere farebbe venire giù tutto. Qui è bellissimo.'),
  guest('Fosco', 14, 15, () => 'Ascolta bene. Tra un botto e l\'altro c\'è un silenzio perfetto.'),
  guest('Lia', 13, 10, s => s.secrets.length === SECRETS.length ? 'Tutti i segreti, dal primo all\'ultimo. Adesso li custodisci tu.' : `Ti mancano ancora ${SECRETS.length - s.secrets.length} segreti. Quindi tornerai, vero?`, s => s.secrets.includes('isola')),
  guest('Tilde', 16, 11, () => 'Ballo da tre ore, e non mi scotta neanche la fronte.', well('Tilde')),
  guest('Pino', 17, 9, () => 'Ho cantato tutta la sera! Mi hanno chiesto di smettere, e non ho smesso!', well('Pino')),
  guest('Bea', 16, 8, () => 'I botti li sento, e poi non li sento più. Che meraviglia, il silenzio dopo.', well('Bea')),
  guest('Elia', 16, 13, () => 'Ho mangiato una fetta di torta. Una sola. E mi è bastata!', well('Elia')),
  guest('Ivo', 8, 12, () => 'Questa sera me la ricordo tutta. Domani me la racconto di nuovo, per sicurezza.', well('Ivo')),
  guest('Ruggigante', 18, 13, () => '(Regge un palloncino tra due dita enormi, con una delicatezza incredibile.)'),
  guest('Capitan Mareggia', 20, 11, () => 'Ti ho visto sbarcare con un Libro mezzo vuoto sotto il braccio. Dovevo preoccuparmi già allora.'),
];
export const LINES = {
  Berta: s => s.duels >= 10 ? `${s.duels} duelli vinti. E il primo pugno te l'ho insegnato io: diciamolo a tutti.` : 'Quaranta carte, e quasi nessun livido. Allora mi ascoltavi, quando parlavo di difesa.',
  Manichino: () => '(È di paglia, ma giureresti che stia sorridendo. Qualcuno gli ha messo un cappellino.)',
  Teo: () => 'Ti dipingo mentre guardi in su. Resta così. No, così era meglio prima.',
  Zero: () => 'Ho provato a prenderti anche la vittoria. L\'hai tenuta stretta.',
  Kira: () => 'Tutto ha un prezzo. Stasera però offro io, e non dirlo a nessuno.',
  Volt: () => 'Cercavo la carta più rara. Era il tuo Libro intero.',
  Mira: () => 'Belli, i fuochi? Li faccio io. Questa magia non si vende a Runara.',
  Brando: () => 'Hai vinto tu. Domani voglio la rivincita. Stasera voglio la torta.',
};

// Che cosa succede a casa: una storia per ogni carta che si può portare via.
export const EPILOGUE = {
  'Dado Truccato': 'Giochi con i tuoi, la domenica. Esce sempre il numero che serve a qualcun altro, e per la prima volta finite una partita senza litigare.',
  'Lente del Domani': 'La usi una volta sola. Vedi una colazione un po\' sfocata, con tante tazze sul tavolo. La rimetti nel cassetto: va bene così.',
  'Bussola Testarda': 'Ti porta dove vuole lei: un sentiero, una libreria, una porta blu. Dietro la porta blu c\'è una persona che diventerà importante.',
  'Isola Tascabile': 'Aspetti l\'estate, vai al mare e aggiungi acqua. I tuoi amici non hanno mai più chiesto dove si va in vacanza.',
  'Pane Eterno': 'Ne resta sempre una fetta. Da quel giorno, a casa tua, nessuno bussa per niente all\'ora di cena.',
  'Guanto del Vento': 'Saluti chiunque, anche senza volerlo. In un mese conosci tutto il quartiere, cani compresi.',
  'Scala senza Fine': 'La appoggi al muro del cortile e sali. Da lassù la tua città sta in una mano. A scendere ci metti tre giorni, ma ne valeva la pena.',
  'Lama Onesta': 'La appendi in cucina, sopra il tavolo. Da allora nessuno dice più che la minestra è buona, se non lo è.',
  'Fischietto Muto': 'Una sera lo soffi dal balcone, per gioco. In fondo alla strada, molto piano, qualcosa risponde.',
  'Teiera Infinita': 'Versi il tè. Poi arriva un\'altra persona, e un\'altra ancora. Nessuno dice basta fino a notte.',
  'Moneta a Tre Facce': 'Quando non sai decidere, la lanci. Di solito esce la terza faccia: «Lo sai già». Ha sempre ragione.',
  'Penna Testimone': 'Scrive solo cose accadute davvero. Comincia da sola: «C\'era un\'isola con quaranta carte, e qualcuno le trovò tutte».',
  'Stella Caduta': 'La tieni sul davanzale, e ogni notte guarda in su. Finché una sera apri la finestra. Da allora, lassù, ce n\'è una che ti fa l\'occhiolino.',
  'Orologio Pigro': 'Ogni pomeriggio si ferma, e tu con lui. Nessun altro era mai riuscito a insegnarti a riposare.',
  'Maschera Sincera': 'La metti a Carnevale. Ti riconoscono tutti lo stesso, e ti fa più piacere del previsto.',
  'Chiave Universale': 'Apri una porta dipinta su un muro della metropolitana. Di là c\'è profumo di mare, e una voce: «Era ora!».',
  'Calzino Fortunato': 'Trovi il posto vicino al finestrino, dieci euro in una tasca, il semaforo sempre verde. A Gaspare mandi una cartolina.',
  'Seme Gigante': 'Lo pianti nel parco, di notte. Un anno dopo il quartiere ha l\'ombra più bella della città, e nessuno sa spiegarla.',
  'Uovo di Luna': 'Si schiude a mezzanotte, un martedì qualsiasi. Il piccolo Gufolo ti guarda e decide che la sua famiglia sei tu.',
  'Faro Sommerso': 'Lo lasci scivolare in mare. Quella notte, sulla spiaggia, tornano barche che nessuno aspettava più.',
  'Ombrello Bugiardo': 'Dalla pioggia non ti ha mai riparato. In compenso, ogni volta che si apre, sai che è ora di uscire.',
  'Barattolo di Tuoni': 'Lo tieni in alto, dove non arriva nessuno. Però l\'ultimo dell\'anno i botti migliori sono i tuoi.',
  'Corona di Nessuno': 'La porti nelle giornate storte. Nessuno ti chiede niente, e si spostano tutti con grande rispetto. Poi la togli, e va già meglio.',
  'Violino dei Sogni': 'Suona da solo una canzone che avevi dimenticato. In cucina qualcuno si ferma, e comincia a cantarla.',
  'Candela Fredda': 'Ad agosto la accendi in camera. Dormi benissimo, con due coperte.',
  'Lumaca Postina': 'Le affidi una lettera per Ada. Arriverà tra dodici anni. La risposta è già in viaggio.',
  'Nave in Bottiglia': 'La appoggi vicino alla finestra. Ogni mattina l\'equipaggio chiede quando si riparte. Una mattina rispondi: «Oggi».',
  'Ombra in Affitto': 'Paghi puntuale a fine mese. In cambio, nei giorni di sole, hai sempre qualcuno che ti cammina accanto.',
  'Sospiro di Gigante': 'Lo apri in una corsia d\'ospedale. Il giorno dopo tornano tutti a casa, in gran forma e spettinatissimi.',
  'Quadro Vivo': 'Lo appendi in corridoio. Certe sere, nel paesaggio, si vede una piazza con una fontana. E qualcuno che ti saluta.',
  'Bottone Parlante': 'Lo cuci al cappotto. Alla fermata dell\'autobus, adesso, non si annoia più nessuno.',
  'Mantello di Nebbia': 'È caldo, leggero e introvabile. Lo hai già perso quattro volte, e tre ce l\'avevi addosso.',
  'Libro delle Risposte': 'Lo apri a caso. C\'è scritto soltanto «Sì». Ci metti una settimana a trovare la domanda, e poi la fai.',
  'Specchio in Ritardo': 'Ogni mattina ti mostra com\'eri un\'ora fa: sotto le coperte, con un sorriso. Chissà che cosa sognavi.',
  'Pozzo Tascabile': 'Ci finiscono le chiavi, gli spiccioli, i pensieri del lunedì. Ogni tanto ci butti una moneta, e lui ringrazia.',
  'Cuore di Drago': 'È ancora tiepido. D\'inverno lo tieni in tasca, e le tue mani sono le più richieste della città.',
  'Chiodo del Silenzio': 'Lo pianti nel muro della tua stanza. Fuori c\'è il traffico. Dentro, da quel giorno, nevica.',
  'Campana dell\'Alba': 'La suoni una volta sola, alla fine di una notte difficile. Il sole si affretta.',
  'Rete per Stelle': 'La porti sul tetto, con la persona che preferisci. Non prendete niente, e restate lì fino al mattino.',
  'Albero dei Fiorini': 'In autunno passano tutti col rastrello. Nessun negozio accetta i fiorini, ma i bambini del cortile hanno aperto un mercato.',
};
// Come ti ricorderanno: conta la cosa più rara che hai fatto.
export const title = s => s.secrets.length === SECRETS.length ? 'Nessun segreto ti è sfuggito' : s.cured.length === CURES.length ? 'Valfioca non tossisce più, grazie a te' : s.duels >= 15 ? 'Il pugno più temuto dell\'isola' : s.alms >= 1000 ? 'Il cuore più grande dell\'isola' : s.wins >= 100 ? 'I mostri ti salutano da lontano' : 'Quaranta caselle, nessuna vuota';

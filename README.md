# Hexa

Un gioco di carte e avventura per browser, ispirato a **Greed Island** di *Hunter × Hunter*. Si esplora il mondo con un Libro ad anelli in mano: vince chi riempie per primo le sue **40 caselle numerate**, e altri cinque giocatori stanno cercando le stesse carte.

**▶ [Giocate subito nel browser](https://nicola-uba.github.io/hexa/)**, anche dal telefono, senza installare niente.

![La città di Vesperia, con il negozio, il mercato e la fontana](assets/vesperia.jpg)

## Avvio sul proprio computer

Per giocare basta il link qui sopra. Questi passaggi servono a chi vuole una copia propria o vuole modificare il gioco.

**1. Scaricate il progetto:**

```bash
git clone https://github.com/nicola-uba/hexa.git
cd hexa
```

**2. Avviatelo con [Docker](https://www.docker.com/products/docker-desktop/):**

```bash
docker compose up -d --build
```

**3. Aprite [localhost:8080](http://localhost:8080).**

Il gioco riparte da solo insieme a Docker. Per fermarlo:

```bash
docker compose down
```

Per aggiornarlo, scaricate le novità con `git pull` e ripetete il comando del punto 2.

### Senza Docker

Basta un qualsiasi server web, per esempio quello di Python:

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory public
```

Aprire `index.html` con un doppio clic non funziona: i browser non caricano i moduli JavaScript dai file locali.

### Dal telefono

Sugli schermi touch compaiono i pulsanti. La copia avviata così, però, risponde solo al computer su cui gira: per aprirla dal telefono, sulla stessa rete, in `compose.yml` cambiate `127.0.0.1:8080:80` in `8080:80`, riavviate e usate l'indirizzo IP del computer.

## Comandi

| Tasto | Azione |
|---|---|
| Frecce o WASD | Muoversi e scorrere i menu |
| Z, Invio o Spazio | Parlare, esaminare, confermare |
| X o Esc | Aprire il Libro, tornare indietro |

## Come si gioca

- **Le carte.** Ognuna esiste in poche copie: «B-5» vuol dire rango B, cinque copie in tutto. Si trovano nei negozi, nei concorsi, nei forzieri, sconfiggendo mostri o facendo scambi con le persone.
- **Il Libro.** Le caselle numerate tengono una copia ciascuna. Doppioni, magie, mostri e pozioni vanno nelle 30 caselle libere, fino a 5 carte uguali per casella.
- **I combattimenti.** A ogni turno scegliete una delle vostre quattro mosse. I colpi semplici sono gratis, gli altri consumano Aura. Prima di scegliere vedete se l'avversario sta per attaccare, ma non con quale mossa. Se prepara un colpo forte avete un turno per difendervi.
- **L'Aura.** A ogni livello ricevete un punto per imparare una mossa, dal Libro. I rami sono sei: Forza, Lancio, Comando, Enigma, Forgia e Muta. Ognuno è efficace contro il successivo, e quello in cui spendete più punti vi riesce meglio. In battaglia si portano quattro mosse alla volta.
- **I mostri.** Vivono nell'erba alta. Chi viene sconfitto diventa una carta, che dice anche quale ramo teme. Se perdete, sparisce metà delle carte nelle caselle libere.
- **Gli altri giocatori.** Potete scambiare carte, rubarle con le magie o sfidarli a duello. In duello contano solo le mosse, e chi perde cede una carta numerata.
- **L'alleanza.** Se avete almeno 15 caselle piene e siete in testa di 3, gli altri si alleano contro di voi: vi cercano, vi attaccano più spesso e passano le loro carte a chi è più avanti. Chi affrontate in duello ne resta fuori per 20 turni, e se qualcuno vi supera l'alleanza si scioglie.
- **Difendersi.** Un Muro ferma una magia, un Rimbalzo la rimanda a chi l'ha lanciata, che può rispondere a sua volta finché uno dei due resta senza difese. Un Sigillo blocca il Muro o il Rimbalzo di un avversario prima che lo usi.
- **Valfioca.** A est di Runara c'è un paese di malati che chiedono soldi per le medicine. Il denaro non li guarisce: scoprite voi che cosa serve.
- **Materializzare.** Trasforma una carta nell'oggetto vero, e la consuma. Nel posto giusto può svelare uno dei 32 segreti: se la carta vibra, ci siete.
- **Il finale.** Con 40 caselle piene comincia un quiz sulle carte: servono 7 risposte giuste su 10. Chi lo supera torna a Vesperia, dove c'è una festa: si gira tra gli invitati, e quando si vuole si parla con Ada per scegliere le tre carte da portare nel mondo reale. Ognuna delle 40 ha la sua storia, e le storie già vissute restano nel Libro anche nelle partite nuove. La partita dopo comincia con una copia delle tre carte scelte. Se un avversario riempie il Libro prima di voi, la partita è sua.

Per cominciare parlate con **Ada**, vicino alla piazza di Vesperia. Nel campo di allenamento a sud, **Berta** insegna a combattere e a difendere le carte, e un manichino si lascia colpire quanto volete: lì non si perde niente. L'aspetto del personaggio si cambia dal Libro.

## Salvataggio

La partita si salva da sola nel browser. Resta legata al browser e all'indirizzo che usate: la versione online, `localhost:8080` e `127.0.0.1:8080` hanno tre salvataggi diversi. Cancellare i dati del sito cancella anche la partita.

## Per chi sviluppa

JavaScript senza dipendenze e senza passaggi di build. Ogni push su `main` pubblica la cartella `public` su GitHub Pages. I test richiedono [Node.js](https://nodejs.org) 20 o più recente:

```bash
npm test
```

Oltre alle regole controllano che ogni mappa sia percorribile e simulano duelli e partite intere, per verificare la difficoltà.

| File | Contenuto |
|---|---|
| `public/js/rules.js` | Carte, mostri, avversari, magie e segreti, senza interfaccia |
| `public/js/battle.js` | Mosse, livelli, albero dell'Aura e turni di combattimento |
| `public/js/maps.js` | Mappe, persone e uscite |
| `public/js/ending.js` | Testi del finale: invitati alla festa e storie di casa |
| `public/js/game.js` | Menu, movimento, scontri e salvataggio |
| `public/js/art.js`, `cards.js`, `mobs.js`, `pen.js` | Disegni, tutti fatti dal codice |
| `test.mjs` | Test e simulazioni |

I salvataggi usano il numero di ogni carta: le carte nuove si aggiungono solo in fondo a `CARDS`, in `rules.js`. Anche la chiave di ogni mossa, il primo valore in `battle.js`, finisce nei salvataggi e non va cambiata; il nome accanto invece è libero.

---

Progetto amatoriale, non affiliato a *Hunter × Hunter* né ai suoi autori.

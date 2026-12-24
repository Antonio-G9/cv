# CV di Antonio Granata

Un CV normale su un foglio A4, che si comporta come un libro pop-up. All'apertura tutto si alza dalla carta in 3D e torna piatto. Poi chi legge può:

- **sollevare** una singola esperienza o un progetto e giocarci;
- seguire la **storia di un report**: dal processo ai dati, al modello, alla pagina, fino alla decisione che cambia il processo;
- vedere, per produzione, logistica e Nexus, la situazione di **prima**, l'**intervento**, il **dopo** e il **guadagno**, in circa sei secondi;
- scegliere una **richiesta** (un report, una mappa 3D, un agente che muove il cursore, la lavagna degli agenti, i terremoti, questo CV) e vederla costruire con lo stesso metodo: obiettivo, vincoli, prove, revisione, misura;
- seguire un lavoro di **Agent Mesh** dall'obiettivo al risultato: tre agenti costruiscono le parti di un mulino in copie isolate, le prove ne rimandano indietro una, un quarto agente le rivede e il mulino gira solo quando tutto è unito;
- **incollare un annuncio**: tre aeroplanini cercano le prove e le righe giuste si staccano dal foglio, con l'elenco di ciò che manca;
- **toccare una competenza**: si alzano le righe del foglio che la dimostrano, una per una. Quali righe, lo dice `prove` in `testi.js`;
- **stampare** la versione evidenziata o copiarne il link;
- **girare il foglio** in inglese;
- scaricare il PDF di una pagina.

Il testo resta sempre HTML vero: si seleziona, si legge con uno screen reader e si stampa.

## Aprirlo e modificarlo

Non c'è niente da compilare: basta aprire `index.html` in un browser.

| File | Cosa contiene |
|---|---|
| `index.html` | Il CV in italiano |
| `testi.js` | La versione inglese, i testi dei comandi e le regole che collegano un annuncio alle righe |
| `foglio.js` | Il foglio che si inclina, si alza e si gira |
| `modelli.js` | Le otto scene di carta |
| `stile.css` | L'aspetto, stampa compresa |
| `en/index.html` | La stessa pagina già in inglese, per i motori di ricerca. È generata: non si modifica a mano |
| `portali/` | Il CV semplice, a una colonna, in Word e PDF, da caricare sui portali di selezione. È generato |

Dopo una modifica al testo si rigenera tutto dalla pagina stessa, così le versioni non si contraddicono:

```bash
node stampa/crea-inglese.js
node stampa/crea-pdf.js
node stampa/crea-portali.js
```

Il primo non ha bisogno di niente, il secondo di Playwright, il terzo di Playwright e del pacchetto `docx`.

I PDF sono fatti per essere letti anche da un software di selezione: in stampa nessuna riga ha una `position` diversa da `static`, altrimenti finirebbe in fondo al testo, staccata dalla sua azienda.

Un link può arrivare già su misura: `?per=power-bi,sql,logistica` mette in rilievo quelle righe, `&lingua=en` apre in inglese. Le chiavi sono le prime parole di ogni regola in `testi.js`.

Le regole dell'annuncio sono scritte a mano: qui non gira nessun modello e il testo non lascia il browser. Senza WebGL resta il CV piatto, annuncio compreso. Con le animazioni ridotte non parte niente da solo.

Dalla console, `cv.collaudo('logistica', 120)` fa correre una scena per due minuti: `rotti` deve essere 0.

## Da dove vengono i numeri

I progetti personali sono in repository privati: i documenti si possono vedere in un colloquio.

| Numero | Fonte |
|---|---|
| 90 pull request unite in Agent Mesh | GitHub, dicembre 2026 |
| 3.041 test superati | Agent Mesh, piano di lavoro |
| Circa 40 strumenti MCP | Agent Mesh, codice e registro delle prove |
| Costo ridotto del 92% (da 0,802 a 0,062 dollari), tempo da 83 a 42 secondi, 4 verifiche su 4 | Agent Mesh, misure di costo e qualità: un benchmark piccolo, tre lavori, una prova per versione, stesso esito |
| 1,55 milioni di righe in 52 secondi | Nexus, rapporto sul caricamento dei dati pubblici Olist: solo caricamento, su un computer |
| Oltre 1.000 test (1.089) | Nexus, consegne |
| Oltre 3.500 test (3.539) | Hybrid BI Map, rapporto dei test |
| 2.575 terremoti nella scena | Catalogo INGV dal 2018 al 26 novembre 2026, esplosioni escluse, solo quelli dentro il riquadro mostrato |

La scena di Power BI contiene un piccolo processo simulato: gli ordini arrivano ogni 8 minuti circa e una baia ne carica uno ogni 10, quindi si forma una coda. Il report calcola i suoi numeri da lì, sugli ultimi quattro passaggi di ogni fase, e cambia davvero quando si apre la seconda baia.

Anche i guadagni di produzione e logistica sono **esempi simulati**, e la figura lo dice: non sono risultati di Kermes. In logistica i metri vengono dalla posizione delle scatole nella scena, prendendone una per viaggio oppure tre dello stesso cliente. In produzione vengono da otto ore simulate: 4 minuti per scatola, più 5-9 minuti ogni volta che manca un'informazione (40% dei casi prima, 8% dopo). Lo scontrino di Nexus e la scena di Hybrid BI Map usano dati dimostrativi.

Il mulino di Agent Mesh è un'illustrazione, ma i passaggi sono quelli veri: il piano divide l'obiettivo e sceglie una squadra solo se le parti sono indipendenti, ogni agente lavora in una copia isolata, si unisce solo ciò che passa prove e revisione. Costo, tempo ed esito finali sono misurati.

Le scene corrono a 1,9 volte i loro secondi: il valore è `SVELTO` in `foglio.js`.

## Materiali di altri

- [Three.js](https://threejs.org) 0.180, licenza MIT, in `vendor/`: solo le parti usate, unite con esbuild.
- Schibsted Grotesk, licenza SIL OFL 1.1, in `font/`.
- Terremoti INGV, licenza CC BY 4.0.
- Rilievo da AWS Terrain Tiles (Tilezen): SRTM, U.S. Geological Survey; EU-DEM, prodotto con dati e informazioni Copernicus finanziati dall'Unione europea; ETOPO1, NOAA/NCEI.

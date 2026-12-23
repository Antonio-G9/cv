# CV di Antonio Granata

Il CV esiste in tre versioni, con gli stessi fatti:

| Versione | File | A chi serve |
|---|---|---|
| Hub 3D | `index.html` | A chi apre il link: i pacchi sul nastro sono i pezzi del CV, e si può mettere sul nastro un requisito per vedere se c'è la prova |
| Pull request | `pull-request/index.html` | A chi scrive codice: il CV è una modifica da rivedere e unire |
| PDF di una pagina | `Antonio-Granata-CV-IT.pdf`, `Antonio-Granata-CV-EN.pdf` | A chi seleziona e ai programmi che leggono i CV |

## Aprirlo e modificarlo

Non c'è niente da compilare: basta aprire `index.html` in un browser.

I PDF nascono da `stampa/cv-it.html` e `stampa/cv-en.html`. Dopo una modifica si rigenerano con Playwright installato:

```bash
node stampa/crea-pdf.js
```

- `hub.js` disegna l'hub. Dalla console del browser, `hub.collaudo(90)` fa correre 90 secondi e conta i pacchi usciti dai nastri: `fuori` deve essere 0.
- `pagina.js` contiene le risposte ai requisiti (`REGOLE`). Sono regole scritte a mano, non un modello: ogni «passa» cita una prova.
- Senza WebGL compare un'immagine dell'hub. Con le animazioni ridotte la scena resta ferma.

## Da dove vengono i numeri

I progetti personali sono in repository privati: i documenti si possono vedere in un colloquio.

| Numero | Fonte |
|---|---|
| 90 pull request unite in Agent Mesh, 46 in Nexus | GitHub, dicembre 2026 |
| 3.041 test superati | Agent Mesh, piano di lavoro |
| Circa 40 strumenti MCP | Agent Mesh, codice e registro delle prove |
| Costo da 0,802 a 0,062 dollari (−92%), tempo da 83 a 42 secondi | Agent Mesh, misure di costo e qualità: un benchmark piccolo, stesso esito |
| Il caso in cui un agente solo batte la squadra | Agent Mesh, stesse misure, lavoro con parti molto legate fra loro |
| 1.089 test superati, 1.550.922 record in 52,45 secondi | Nexus, registro delle modifiche e consegne |
| 3.539 test superati | Hybrid BI Map, rapporto dei test |
| 2.719 terremoti localizzati | Catalogo INGV, esplosioni escluse; il grafico parte dal 2018 e ne mostra 2.704 |

## Materiali di altri

- [Three.js](https://threejs.org) 0.180, licenza MIT, in `vendor/`: solo le parti usate, unite con esbuild.
- Archivo e JetBrains Mono, licenza SIL OFL 1.1, in `font/`.
- Dati sismici INGV, licenza CC BY 4.0, in `dati/`.

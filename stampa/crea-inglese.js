// Scrive en/index.html, la pagina già in inglese per i motori di ricerca:  node stampa/crea-inglese.js
const { readFileSync, writeFileSync, mkdirSync } = require('fs');
const { resolve } = require('path');
const radice = resolve(__dirname, '..'), SITO = 'https://antonio-g9.github.io/cv/';
globalThis.window = {}; require('../testi.js'); const en = window.TESTI.en;
let h = readFileSync(resolve(radice, 'index.html'), 'utf8');
const cambia = (da, a) => { if (h.split(da).length !== 2) throw new Error('Atteso una volta sola: ' + da); h = h.replace(da, () => a); };
const attr = s => s.replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;'), mancano = [];

/* i testi: l'italiano resta in data-it, così il pulsante della lingua può tornare indietro */
h = h.replace(/(<\w+\b[^>]*\bdata-t="([^"]+)"[^>]*)>([^<]*)</g, (_, apri, k, it) => { if (!(k in en)) { mancano.push(k); return `${apri}>${it}<`; } return `${apri} data-it="${attr(it)}">${en[k].replace(/&/g, '&amp;').replace(/</g, '&lt;')}<`; });
if (mancano.length) throw new Error('Senza traduzione: ' + mancano.join(', '));

cambia('<html lang="it">', '<html lang="en">'); cambia('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<base href="../">\n<!-- Pagina generata da stampa/crea-inglese.js: si modifica index.html o testi.js -->\n');
h = h.replace(/<meta name="claude:search"[^>]*>\n/, '');
h = h.replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + 'CV of Antonio Granata, Power BI Developer and Agentic BI Developer in Naples, Italy: Business Intelligence, Power BI reports and custom visuals, DAX, SQL, Python, AI agents.');
h = h.replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + 'An ordinary CV, until you lift it off the page.');
cambia(`<link rel="canonical" href="${SITO}">`, `<link rel="canonical" href="${SITO}en/">`); cambia(`<meta property="og:url" content="${SITO}">`, `<meta property="og:url" content="${SITO}en/">`); cambia('content="it_IT"', 'content="en_GB"');
cambia('href="Antonio-Granata-CV-IT.pdf"', 'href="Antonio-Granata-CV-EN.pdf"'); cambia('type="button" lang="en">English', 'type="button" lang="it">Italiano');
h = h.replace(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n<\/script>)/, (_, a, j, z) => {
  const d = JSON.parse(j), p = d.mainEntity; d.url = SITO + 'en/'; d.inLanguage = 'en'; p.address.addressLocality = 'Naples';
  p.description = 'Builds Power BI reports and custom visuals and, in personal projects, directs teams of AI agents. Eleven years of experience in logistics and production.';
  const parole = { 'Custom visual Power BI': 'Power BI custom visuals', 'Modellazione dei dati': 'Data modelling', 'Analisi dei processi': 'Process analysis', 'Agenti AI': 'AI agents', Logistica: 'Logistics', Produzione: 'Production' };
  p.knowsAbout = p.knowsAbout.map(x => parole[x] ?? x); return a + JSON.stringify(d, null, 2) + z;
});
mkdirSync(resolve(radice, 'en'), { recursive: true }); writeFileSync(resolve(radice, 'en/index.html'), h); console.log('en/index.html scritto');

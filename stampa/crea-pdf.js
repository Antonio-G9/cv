// Rigenera i due PDF dalla cartella del repository:  node stampa/crea-pdf.js   (serve Playwright)
const { chromium } = require('playwright');
const { resolve } = require('path');
(async () => {
  const b = await chromium.launch();
  await Promise.all(['it', 'en'].map(async l => {
    const p = await b.newPage();
    await p.goto('file://' + resolve(__dirname, `cv-${l}.html`));
    await p.evaluate(() => document.fonts.ready);
    const h = await p.evaluate(() => Math.max(...[...document.querySelectorAll('main>*')].map(e => e.lastElementChild.getBoundingClientRect().bottom)) / 96 * 25.4);
    console.log(`${l}: contenuto fino a ${h.toFixed(0)} mm su 297`);
    await p.pdf({ path: resolve(__dirname, '..', `Antonio-Granata-CV-${l.toUpperCase()}.pdf`), format: 'A4', printBackground: true, preferCSSPageSize: true });
  }));
  await b.close();
})();

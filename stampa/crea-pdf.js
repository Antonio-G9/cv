// Rigenera i due PDF stampando la pagina stessa:  node stampa/crea-pdf.js   (serve Playwright)
const { chromium } = require('playwright');
const { resolve } = require('path');
const { pathToFileURL } = require('url');
(async () => {
  const b = await chromium.launch();
  await Promise.all(['it', 'en'].map(async l => {
    const p = await b.newPage({ viewport: { width: 1000, height: 1300 } });
    await p.goto(`${pathToFileURL(resolve(__dirname, '..', 'index.html'))}?fermo&lingua=${l}`);
    await p.evaluate(() => document.fonts.ready); await p.emulateMedia({ media: 'print' });
    const mm = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.colonne section:last-child > :last-child')].map(e => e.getBoundingClientRect().bottom)) / 96 * 25.4);
    console.log(`${l}: contenuto fino a ${mm.toFixed(0)} mm su 297`);
    await p.pdf({ path: resolve(__dirname, '..', `Antonio-Granata-CV-${l.toUpperCase()}.pdf`), printBackground: true, preferCSSPageSize: true, tagged: true });
  }));
  await b.close();
})();

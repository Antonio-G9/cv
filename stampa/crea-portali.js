// Scrive in portali/ il CV semplice, a una colonna, in Word e PDF:  node stampa/crea-portali.js   (serve Playwright e il pacchetto docx)
const { chromium } = require('playwright');
const D = require('docx');
const { resolve } = require('path');
const { pathToFileURL } = require('url');
const { writeFileSync, mkdirSync } = require('fs');
const { execFileSync } = require('child_process');
const radice = resolve(__dirname, '..'), VERDE = '0F5A49', GRIGIO = '555555';

/* Titoli e frasi che in un file semplice, letto da un software, vanno detti in modo più comune */
const CAMBI = {
  it: { 'Esperienza': 'Esperienza professionale', 'Con le persone': 'Competenze trasversali', 'Dal 2025': '2025 - oggi', '2020-2023': '2020 - 2023', '2012-2020': '2012 - 2020', 'Anche questo CV interattivo è costruito con gli agenti': 'Anche il mio CV interattivo è costruito con gli agenti' },
  en: { 'Experience': 'Work experience', 'With people': 'Soft skills', 'Since 2025': '2025 - Present', '2020-2023': '2020 - 2023', '2012-2020': '2012 - 2020', 'This interactive CV is built with agents too': 'My interactive CV is built with agents too' },
};
const leggi = () => {
  const t = e => e ? e.textContent.trim().replace(/\s+/g, ' ') : '', $ = (s, e = document) => [...e.querySelectorAll(s)];
  return {
    titolo: document.title, nome: t(document.querySelector('h1')), ruolo: t(document.querySelector('.ruolo')),
    contatti: $('.recapiti li').map(li => { const a = li.querySelector('a'); return a ? { testo: a.protocol === 'https:' ? a.href.replace(/^https:\/\/(www\.)?|\/$/g, '') : t(a), href: a.href } : { testo: t(li) }; }),
    profilo: $('.profilo h2').map(t).concat($('.profilo p').map(t)),
    corpo: $('.corpo section').map(s => ({ titolo: t(s.querySelector('h2')), voci: $('.voce', s).map(v => ({ nome: t(v.querySelector('h3')), dove: t(v.querySelector('.dove')), quando: t(v.querySelector('.quando')), punti: $('li', v).map(t), testo: $('p.riga', v).map(t) })) })),
    lato: $('aside section').map(s => ({ titolo: t(s.querySelector('h2')), righe: $('.riga', s).map(r => r.querySelector('h3') ? { nome: t(r.querySelector('h3')), testo: t(r.querySelector('p')) } : { nome: '', testo: t(r) }) })),
  };
};

(async () => {
  const b = await chromium.launch(); mkdirSync(resolve(radice, 'portali'), { recursive: true });
  await Promise.all(['it', 'en'].map(async l => {
    const p = await b.newPage(); await p.goto(`${pathToFileURL(resolve(radice, 'index.html'))}?fermo&lingua=${l}`); await p.evaluate(() => document.fonts.ready);
    const usati = new Set(), v = s => s in CAMBI[l] ? (usati.add(s), CAMBI[l][s]) : s, cv = JSON.parse(JSON.stringify(await p.evaluate(leggi)), (_, x) => typeof x === 'string' ? v(x) : x);
    const mai = Object.keys(CAMBI[l]).filter(k => !usati.has(k)); if (mai.length) throw new Error(`${l}: frasi non più nel CV: ${mai.join(' / ')}`);

    /* un solo elenco di blocchi per tutti e due i formati: prima ciò che un software cerca, competenze e lavori */
    const [esperienza, progetti] = cv.corpo, [competenze, formazione, lingue, persone] = cv.lato, blocchi = [];
    const h1 = (t, nuova) => blocchi.push({ tipo: 'h1', t, nuova }), riga = (t, forte) => blocchi.push({ tipo: 'p', t, forte }), punto = (t, forte) => blocchi.push({ tipo: 'li', t, forte });
    h1(cv.profilo[0]); cv.profilo.slice(1).forEach(t => riga(t));
    h1(competenze.titolo); competenze.righe.forEach(r => punto(r.testo ? ': ' + r.testo : '', r.nome));
    for (const s of [esperienza, progetti]) { h1(s.titolo, s === progetti); for (const x of s.voci) { blocchi.push({ tipo: 'h2', t: x.nome }, { tipo: 'sotto', t: [x.dove, x.quando].filter(Boolean).join(', ') }); x.testo.forEach(t => riga(t)); x.punti.forEach(t => punto(t)); } }
    h1(formazione.titolo); formazione.righe.forEach(r => punto(', ' + r.testo, r.nome));
    h1(lingue.titolo); lingue.righe.forEach(r => punto(r.testo));
    h1(persone.titolo); persone.righe.forEach(r => riga(r.testo));
    const contatti = [cv.contatti.slice(0, 3), cv.contatti.slice(3)], file = resolve(radice, 'portali', `Antonio-Granata-CV-${l.toUpperCase()}`);

    /* Word */
    const F = 'Arial', stile = (size, color, before, after) => ({ run: { font: F, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true } });
    const pezzi = x => [...(x.forte ? [new D.TextRun({ text: x.forte, bold: true })] : []), new D.TextRun(x.t)], par = {
      h1: x => new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, pageBreakBefore: !!x.nuova, children: [new D.TextRun(x.t)] }), h2: x => new D.Paragraph({ heading: D.HeadingLevel.HEADING_2, children: [new D.TextRun(x.t)] }),
      sotto: x => new D.Paragraph({ keepNext: true, spacing: { after: 60 }, children: [new D.TextRun({ text: x.t, color: GRIGIO })] }), p: x => new D.Paragraph({ spacing: { after: 100 }, children: pezzi(x) }), li: x => new D.Paragraph({ numbering: { reference: 'punti', level: 0 }, spacing: { after: 40 }, children: pezzi(x) }),
    };
    const doc = new D.Document({
      title: cv.titolo, creator: cv.nome, description: cv.ruolo, keywords: competenze.righe.map(r => r.nome).join(', '),
      styles: { default: { document: { run: { font: F, size: 22, language: { value: l === 'it' ? 'it-IT' : 'en-GB' } }, paragraph: { spacing: { line: 264 } } }, title: stile(44, '141414', 0, 40), heading1: stile(27, VERDE, 260, 80), heading2: stile(23, '141414', 160, 0) } },
      numbering: { config: [{ reference: 'punti', levels: [{ level: 0, format: D.LevelFormat.BULLET, text: '•', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 340, hanging: 227 } } } }] }] },
      sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1080, bottom: 1080, left: 1134, right: 1134 } } }, children: [
        new D.Paragraph({ heading: D.HeadingLevel.TITLE, children: [new D.TextRun(cv.nome)] }), new D.Paragraph({ spacing: { after: 80 }, children: [new D.TextRun({ text: cv.ruolo, bold: true })] }),
        ...contatti.map(r => new D.Paragraph({ children: r.flatMap((c, i) => [...(i ? [new D.TextRun(' | ')] : []), c.href ? new D.ExternalHyperlink({ link: c.href, children: [new D.TextRun({ text: c.testo, style: 'Hyperlink' })] }) : new D.TextRun(c.testo)]) })),
        ...blocchi.map(x => par[x.tipo](x)),
      ] }],
    });
    writeFileSync(file + '.docx', await D.Packer.toBuffer(doc)); try { execFileSync('zip', ['-dq', file + '.docx', '*/'], { stdio: 'ignore' }); } catch { /* nessuna cartella da togliere, o zip non c'è */ }

    /* PDF */
    const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), corpo = blocchi.map(x => { const t = (x.forte ? `<b>${e(x.forte)}</b>` : '') + e(x.t); return { h1: `<h2${x.nuova ? ' class="n"' : ''}>${t}</h2>`, h2: `<h3>${t}</h3>`, sotto: `<p class="s">${t}</p>`, p: `<p>${t}</p>`, li: `<ul><li>${t}</li></ul>` }[x.tipo]; }).join('\n').replace(/<\/ul>\n<ul>/g, '\n');
    await p.setContent(`<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><title>${e(cv.titolo)}</title><style>@page{size:A4;margin:18mm 20mm}body{margin:0;font:11pt/1.32 Arial,"Liberation Sans",sans-serif;color:#141414}h1{font-size:22pt;line-height:1.1;margin:0 0 3pt}h2{font-size:13.5pt;color:#${VERDE};margin:13pt 0 4pt;break-after:avoid}h3{font-size:11.5pt;margin:8pt 0 0;break-after:avoid}p{margin:0 0 5pt}.s{color:#${GRIGIO};margin-bottom:3pt;break-after:avoid}.r{font-weight:700;margin-bottom:4pt}.c{margin:0}.n{break-before:page;margin-top:0}ul{margin:0;padding-left:15pt}li{margin-bottom:2pt;break-inside:avoid}a{color:inherit}</style></head><body><h1>${e(cv.nome)}</h1><p class="r">${e(cv.ruolo)}</p>${contatti.map(r => `<p class="c">${r.map(c => c.href ? `<a href="${c.href}">${e(c.testo)}</a>` : e(c.testo)).join(' | ')}</p>`).join('')}${corpo}</body></html>`);
    await p.pdf({ path: file + '.pdf', preferCSSPageSize: true, tagged: true }); console.log(`${l}: portali pronti`);
  }));
  await b.close();
})();

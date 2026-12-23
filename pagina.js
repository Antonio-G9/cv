{
  const $ = s => document.querySelector(s);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- requisiti: regole scritte a mano, ogni risposta cita una prova del CV ---------- */
  const REGOLE = [
    [/power ?bi/, 'Power BI', 'Sviluppatore Power BI in Maurelli Distribuzione dal 2025: modelli, dashboard, distribuzione dei report.'],
    [/\bdax\b/, 'DAX', 'Misure DAX nei report Power BI. Certificazione Power BI Data Analyst, Microsoft Learn, 2024.'],
    [/power query|etl|pulizia|modellazion|data model|qualit. de/, 'Dati puliti', 'Modellazione e pulizia dei dati in Maurelli, monitoraggio spedizioni in Power Query.'],
    [/excel|vba|fogli/, 'Excel', 'Dal 2012. In Kermes ci ha costruito il gestionale e i piani di lavoro.'],
    [/sql|database|duckdb/, 'SQL', 'MySQL per i piani di lavoro in Kermes, DuckDB nel motore di Nexus.'],
    [/python|pandas|fastapi/, 'Python', 'Agent Mesh e Nexus sono in Python, con più di 4.000 test automatici fra tutti e due.'],
    [/looker/, 'Looker', 'Prova finale Google Looker, EPICODE 2024, pubblica su GitHub.'],
    [/custom visual|html|css/, 'Custom visual', 'Layout in HTML e CSS per custom visual Power BI, in Maurelli.'],
    [/javascript|typescript|react|three|\b3d\b|front.?end/, 'React e 3D', 'Hybrid BI Map: React, TypeScript e Three.js, scritti con gli agenti e controllati con più di 3.500 test.'],
    [/mapp|\bgis\b|geo|\bgps\b/, 'Mappe', 'Hybrid BI Map: rete di consegna, magazzino 3D e GPS provato con un iPhone vero.'],
    [/multi.?agent|orchestra|\bmcp\b/, 'Multi agente', 'Agent Mesh: circa 40 strumenti MCP e squadre di agenti su copie isolate del progetto.'],
    [/agent|\bai\b|\bia\b|\bllm\b|claude|codex|intelligenza artificiale|prompt|gen.?ai|automazion/, 'Agenti AI', 'Agent Mesh: 90 pull request unite, 3.041 test superati, costo per lavoro ridotto del 92%.'],
    [/machine learning|previsi|forecast|statistic|data scien/, 'Previsioni', 'Nexus ha baseline, backtest e intervalli di previsione. Limite dichiarato: verificati solo su dati sintetici.'],
    [/\btest|collaudo|\bqa\b/, 'Test', 'Nei suoi progetti il lavoro di un agente si unisce solo se passa i test e la revisione di un altro agente.'],
    [/\bgit\b|github|version/, 'Git', '90 pull request unite in Agent Mesh, 46 in Nexus.'],
    [/logistic|magazz|spedizion|supply|smistament|wms/, 'Logistica', 'Undici anni in Kermes: smistamento, ordini clienti, logistica e produzione.'],
    [/produzion/, 'Produzione', 'Responsabile Produzione in Kermes dal 2020 al 2023.'],
    [/team|leader|coordin|gestione (del|di)|persone|project|manager/, 'Guida del team', 'Ha gestito il team di coordinazione logistica in Kermes.'],
    [/\bui\b|\bux\b|ui.?ux|design|grafic/, 'UI/UX', 'Revisione UI/UX dei report in Maurelli, più Officina: 17 widget con configuratore.'],
    [/data anal|analis|analytics|business intelligence|\bbi\b|dashboard|report|kpi/, 'Analisi dati', 'Attestato Data Analyst EPICODE, certificazione Google Data Analytics, report aziendali in Maurelli.'],
    [/ingles|english/, 'Inglese', 'Livello B1. Se per il ruolo serve di più, è giusto saperlo adesso.'],
    [/italian/, 'Italiano', 'Madrelingua.'],
    [/comunicaz|problem|adattab|soft/, 'Persone', 'Undici anni fra clienti, fornitori e reparto: la comunicazione era metà del lavoro.'],
    [/napoli|campania/, 'Napoli', 'Vive a Napoli.'],
  ];
  const esito = $('#esito'), campo = $('#requisito');
  let hub = null, corsa = 0;
  const scrivi = (classe, forte, testo) => { esito.className = classe; const b = document.createElement('b'); b.textContent = forte; esito.replaceChildren(b, ' ' + testo); };
  const prova = grezzo => {
    const testo = grezzo.trim().replace(/\s+/g, ' ').slice(0, 40); if (!testo) return campo.focus();
    const r = REGOLE.find(([re]) => re.test(testo.toLowerCase()));
    const nome = r ? r[1] : testo, mio = ++corsa;
    const fine = () => { if (mio !== corsa) return; r ? scrivi('si', nome + ': passa.', r[2]) : scrivi('no', testo + ': torna indietro.', 'Nel CV non c\'è una prova, e il revisore non inventa.'); };
    if (!hub || document.documentElement.dataset.fermo) return fine();
    scrivi('', 'Sul nastro: ' + nome + '.', 'Il revisore sta per guardarlo.');
    hub.metti(nome.length > 16 ? nome.slice(0, 15) + '…' : nome, !!r, fine);
    setTimeout(fine, 9000);
    if (innerWidth < 1180) $('.scena').scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
  };
  $('#banco').addEventListener('submit', e => { e.preventDefault(); prova(campo.value); });
  $('#esempi').append(...['Agenti AI', 'Power BI', 'Logistica', 'Inglese', 'Java'].map(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { campo.value = t; prova(t); }; return b; }));

  /* ---------- hub 3D, con l'immagine come riserva ---------- */
  const accendi = async () => {
    try {
      await document.fonts?.load('800 expanded 40px Archivo');
      let ultimo = 0;
      hub = avviaHub({ tela: $('#hub'), fermo: calmo, evento: (tipo, testo, p) => {
        const ora = performance.now();
        if (p?.tuo || ora - ultimo > 2600) { ultimo = ora; $('#adesso').textContent = testo; }
      } });
      document.documentElement.classList.add('vivo');
      const b = $('#pausa'); b.hidden = false;
      const segna = f => { b.textContent = f ? 'Avvia' : 'Ferma'; f ? document.documentElement.dataset.fermo = 1 : delete document.documentElement.dataset.fermo; };
      segna(calmo); b.onclick = () => segna(hub.pausa());
      window.hub = hub;
    } catch (e) { hub = null; console.info('Hub 3D non disponibile, resta l\'immagine.', e.message); }
  };
  accendi();

  /* ---------- terremoti ---------- */
  const tela = $('#terremoti'), D = window.CAMPI_FLEGREI || [];
  const disegna = () => {
    const w = tela.clientWidth, h = tela.clientHeight, k = Math.min(devicePixelRatio || 1, 2); if (!w) return;
    tela.width = w * k; tela.height = h * k;
    const g = tela.getContext('2d'); g.scale(k, k);
    const su = 34, giu = 30, sx = 46, X = d => sx + (w - sx - 14) * d / 3287, Y = p => su + (h - su - giu) * p / 60;
    g.font = '600 14px Archivo, sans-serif'; g.fillStyle = '#5d584c'; g.strokeStyle = '#17140c26'; g.textBaseline = 'middle';
    for (const p of [0, 2, 4, 6]) { g.beginPath(); g.moveTo(sx, Y(p * 10)); g.lineTo(w - 6, Y(p * 10)); g.stroke(); g.textAlign = 'right'; g.fillText(p + ' km', sx - 8, Y(p * 10)); }
    g.textAlign = 'center';
    for (let a = 2018; a <= 2026; a += w < 560 ? 2 : 1) g.fillText(a, X((Date.UTC(a, 6, 1) - Date.UTC(2018, 0, 1)) / 864e5), h - 9);
    const forti = [];
    for (let i = 0; i < D.length; i += 3) {
      const m = D[i + 2]; if (D[i + 1] > 60) continue; if (m >= 40) { forti.push(i); continue; }
      g.fillStyle = m >= 30 ? '#17140ccc' : '#17140c59'; g.beginPath(); g.arc(X(D[i]), Y(D[i + 1]), .9 + (m / 10) ** 1.75 * .62 * (w < 700 ? .7 : 1), 0, 7); g.fill();
    }
    for (const i of forti) { g.fillStyle = '#1b2cffd9'; g.beginPath(); g.arc(X(D[i]), Y(D[i + 1]), (D[i + 2] / 10) ** 1.75 * (w < 700 ? .55 : .85), 0, 7); g.fill(); }
    g.font = '800 15px Archivo, sans-serif'; g.fillStyle = '#1b2cff'; g.textAlign = 'right';
    const max = forti.reduce((a, b) => D[b + 2] > D[a + 2] ? b : a, forti[0]);
    if (max !== undefined) { const x = X(D[max]), y = Y(D[max + 1]); g.fillText('4,7 il 31 luglio 2026', Math.min(w - 8, x + 60), 14); g.strokeStyle = '#1b2cff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 24); g.lineTo(x, y); g.stroke(); }
  };
  const oss = new ResizeObserver(disegna); oss.observe(tela); document.fonts?.ready.then(disegna);

  /* ---------- magazzino in assonometria ---------- */
  {
    const O = [250, 318], ax = [27, 9.4], az = [-34, 17], ay = 31;
    const P = (x, y, z) => [O[0] + x * ax[0] + z * az[0], O[1] + x * ax[1] + z * az[1] - y * ay].map(n => n.toFixed(1)).join();
    const faccia = (p, f, s = '') => `<path d="M${p.join('L')}Z" fill="${f}" ${s}/>`;
    const toni = ['#fff', '#cfd3ff', '#8d96ff', '#4d5bff', '#1b2cff', '#0b1599'];
    let seme = 11, q = ''; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647;
    for (let r = 0; r < 4; r++) {
      const z0 = (r - 3) * 2.6 + 4.6, z1 = z0 + 1.1;
      q += faccia([P(-.4, 0, z1 + .9), P(30.6, 0, z1 + .9), P(30.6, 0, z1), P(-.4, 0, z1)], '#e0b000');
      const pieno = .35 + caso() * .5;
      for (let x = 0; x < 30; x += 2) for (let y = 0; y < 4; y++) {
        const v = Math.max(0, Math.min(.999, pieno + (caso() - .5) * .9)), c = toni[Math.floor(v * 6)], a = x + .08, b = x + 1.92, u = y * 1.02, t = u + .94, l = 'stroke="#17140c" stroke-width="1"';
        q += faccia([P(a, u, z1), P(b, u, z1), P(b, t, z1), P(a, t, z1)], c, l);
        if (y === 3) q += faccia([P(a, t, z1), P(b, t, z1), P(b, t, z0), P(a, t, z0)], c, l);
        if (x === 28) q += faccia([P(b, u, z1), P(b, u, z0), P(b, t, z0), P(b, t, z1)], '#17140c');
      }
    }
    q += '<text x="1212" y="42" text-anchor="end" font-family="Archivo,sans-serif" font-size="22" font-weight="800" fill="#17140c">Quanto è piena ogni ubicazione</text>' + toni.map((c, i) => `<rect x="${1212 - (6 - i) * 46}" y="58" width="46" height="24" fill="${c}" stroke="#17140c"/>`).join('') + '<text x="936" y="106" font-family="Archivo,sans-serif" font-size="19" font-weight="600" fill="#17140c">vuota</text><text x="1212" y="106" text-anchor="end" font-family="Archivo,sans-serif" font-size="19" font-weight="600" fill="#17140c">piena</text>';
    $('#magazzino').innerHTML = q;
  }
}

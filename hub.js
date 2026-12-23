/* Hub logistico in 3D: i pacchi sono pezzi del CV, gli agenti li lavorano come in Agent Mesh.
   È un'animazione deterministica, senza modelli AI. Uso: avviaHub({tela, evento, fermo}). */
window.avviaHub = ({ tela, evento = () => {}, fermo = false }) => {
  const T = window.THREE;
  const C = { inchiostro: '#17140c', bianco: '#ffffff', blu: '#1b2cff', giallo: '#ffca0a', kraft: '#cf9a5b', kraftScuro: '#b98246', rosso: '#e2321c', ferro: '#d9d6cc', nastro: '#2b2820' };
  const Z = 3.3, ALTO = 0.82, H = 1.12;

  const resa = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, preserveDrawingBuffer: false });
  resa.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  resa.shadowMap.enabled = true;
  resa.shadowMap.type = T.PCFSoftShadowMap;
  const scena = new T.Scene();
  const occhio = new T.OrthographicCamera(-1, 1, 1, -1, 1, 200);
  scena.add(new T.HemisphereLight('#ffffff', '#ffdc6a', 2.1));
  const sole = new T.DirectionalLight('#fff6e0', 2.3);
  sole.position.set(-9, 20, 9);
  sole.castShadow = true;
  sole.shadow.mapSize.set(2048, 2048);
  Object.assign(sole.shadow.camera, { left: -17, right: 17, top: 14, bottom: -14, near: 1, far: 60 });
  sole.shadow.normalBias = 0.04;
  sole.shadow.radius = 5;
  scena.add(sole);

  /* ---------- mattoni ---------- */
  const mat = {}, tinta = c => mat[c] ??= new T.MeshLambertMaterial({ color: c });
  const metti = (g, m, x, y, z, padre = scena, ombra = true) => {
    const o = new T.Mesh(g, typeof m === 'string' ? tinta(m) : m);
    o.position.set(x, y, z);
    o.castShadow = ombra; o.receiveShadow = true;
    padre.add(o);
    return o;
  };
  const cubo = (l, a, p) => new T.BoxGeometry(l, a, p);
  const tondo = (l, a, p, r = 0.1) => new T.RoundedBoxGeometry(l, a, p, 3, r);
  const disegna = (w, h, fn) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return t;
  };

  const suolo = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ color: '#6b4a00', opacity: 0.34 }));
  suolo.rotation.x = -Math.PI / 2; suolo.receiveShadow = true; scena.add(suolo);

  const aTerra = (tex, l, p, x, z, y = 0.012) => {
    const m = new T.Mesh(new T.PlaneGeometry(l, p), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scena.add(m); return m;
  };
  const scritta = (testo, x, z, alto = 1.05) => {
    const t = disegna(1024, 160, g => {
      g.font = '800 expanded 132px Archivo, sans-serif'; g.fillStyle = C.inchiostro; g.textBaseline = 'middle';
      g.fillText(testo, 4, 86);
    });
    const l = alto * 6.4;
    return aTerra(t, l, alto, x + l / 2, z);
  };

  /* ---------- nastri ---------- */
  const rulli = [];
  const nastro = (x1, z1, x2, z2, largo = 1.75) => {
    const L = Math.hypot(x2 - x1, z2 - z1), g = new T.Group();
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    g.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    const tex = disegna(64, 64, c => { c.fillStyle = C.nastro; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#4a4536'; c.lineWidth = 7; c.beginPath(); c.moveTo(18, 6); c.lineTo(42, 32); c.lineTo(18, 58); c.stroke(); });
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(L / 1.5, 1);
    rulli.push(tex);
    metti(cubo(L, 0.2, largo), C.nastro, 0, ALTO - 0.13, 0, g);
    const sopra = metti(new T.PlaneGeometry(L, largo - 0.2), new T.MeshLambertMaterial({ map: tex }), 0, ALTO - 0.02, 0, g, false);
    sopra.rotation.x = -Math.PI / 2;
    for (const s of [-1, 1]) metti(cubo(L, 0.3, 0.12), C.bianco, 0, ALTO - 0.1, s * largo / 2, g);
    const n = Math.max(1, Math.round(L / 2.4));
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) metti(cubo(0.13, ALTO - 0.2, 0.13), C.ferro, -L / 2 + 0.25 + (L - 0.5) * i / n, (ALTO - 0.2) / 2, s * (largo / 2 - 0.08), g);
    scena.add(g);
  };
  nastro(-12.2, 0, -8.6, 0);
  nastro(-6.6, 0, -4.9, 0);
  nastro(-4.9, -Z - 0.8, -4.9, Z + 0.8);
  for (const z of [-Z, 0, Z]) nastro(-4.05, z, 2.35, z);
  nastro(3.2, -Z - 0.8, 3.2, Z + 0.8);
  nastro(4.05, 0, 9.1, 0);
  nastro(5.6, 0.95, 5.6, 6.7);
  nastro(4.7, 6.1, -5.9, 6.1);

  /* ---------- pianificatore ---------- */
  const piano = new T.Group(); piano.position.set(-7.6, 0, 0); scena.add(piano);
  metti(tondo(2.3, 2.7, 3, 0.18), C.bianco, 0, 1.35, 0, piano);
  metti(cubo(2.36, 0.34, 3.06), C.inchiostro, 0, 2.2, 0, piano);
  metti(cubo(0.08, 1.35, 1.7), C.inchiostro, 1.15, 1.45, 0, piano, false);
  metti(cubo(0.08, 1.35, 1.7), C.inchiostro, -1.15, 1.45, 0, piano, false);
  const lucePiano = metti(tondo(1.5, 0.28, 0.3, 0.12), C.blu, 0, 2.86, 0, piano);
  const spia = metti(cubo(1.3, 0.5, 0.05), new T.MeshBasicMaterial({ color: C.blu }), 0, 1.1, 1.52, piano, false);

  /* ---------- bracci ---------- */
  const L1 = 1.75, L2 = 1.55;
  const braccio = (x, z, colore, lente) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; scena.add(g);
    metti(new T.CylinderGeometry(0.62, 0.72, 0.35, 28), C.inchiostro, 0, 0.17, 0, g);
    metti(new T.CylinderGeometry(0.42, 0.5, 0.75, 28), colore, 0, 0.7, 0, g);
    const spalla = new T.Group(); spalla.position.y = 1.15; g.add(spalla);
    const perno = (p, r) => { const c = metti(new T.CylinderGeometry(r, r, 0.62, 24), C.bianco, 0, 0, 0, p); c.rotation.x = Math.PI / 2; };
    perno(spalla, 0.3);
    metti(tondo(L1, 0.42, 0.42, 0.15), colore, L1 / 2, 0, 0, spalla);
    const gomito = new T.Group(); gomito.position.x = L1; spalla.add(gomito); perno(gomito, 0.25);
    metti(tondo(L2, 0.32, 0.32, 0.12), colore, L2 / 2, 0, 0, gomito);
    const polso = new T.Group(); polso.position.x = L2; gomito.add(polso);
    if (lente) {
      const a = metti(new T.TorusGeometry(0.42, 0.1, 12, 32), C.giallo, 0, -0.5, 0, polso); a.rotation.x = Math.PI / 2;
      metti(cubo(0.14, 0.5, 0.14), C.bianco, 0, -0.2, 0, polso);
    } else {
      metti(cubo(0.5, 0.14, 0.5), C.bianco, 0, -0.1, 0, polso);
      for (const s of [-1, 1]) metti(cubo(0.1, 0.42, 0.3), C.inchiostro, s * 0.2, -0.34, 0, polso);
    }
    let q = 0;
    return { lavora: 0, muovi(dt, t) {
      q += (this.lavora - q) * Math.min(1, dt * 5);
      const d = 1.25 + 0.75 * q + 0.1 * Math.sin(t * 7) * q, h = 1.5 - 0.42 * q + 0.16 * Math.abs(Math.sin(t * 9)) * q + 0.05 * Math.sin(t * 1.6 + x);
      const D = Math.min(L1 + L2 - 0.01, Math.hypot(d, h));
      const a = Math.atan2(h, d) + Math.acos((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D));
      const b = Math.acos((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2)) - Math.PI;
      spalla.rotation.z = a; gomito.rotation.z = b; polso.rotation.z = -a - b;
    } };
  };
  const agenti = new Map([-Z, 0, Z].map(z => [z, braccio(-1.9, z - 1.9, C.blu)]));
  const revisore = braccio(5.6, -2, C.inchiostro, true);

  /* ---------- varchi di prova ---------- */
  const varchi = new Map([-Z, 0, Z].map(z => {
    const g = new T.Group(); g.position.set(1.05, 0, z); scena.add(g);
    for (const s of [-1, 1]) metti(tondo(0.42, 2.75, 0.26, 0.08), C.bianco, 0, 1.37, s * 1.12, g);
    metti(tondo(0.5, 0.42, 2.5, 0.1), C.bianco, 0, 2.86, 0, g);
    const luce = metti(cubo(0.06, 0.16, 1.7), new T.MeshBasicMaterial({ color: C.ferro }), 0.27, 2.86, 0, g, false);
    const lama = metti(new T.PlaneGeometry(1.95, 0.1), new T.MeshBasicMaterial({ color: C.blu, transparent: true, opacity: 0, side: 2 }), 0, 1.4, 0, g, false);
    lama.rotation.y = Math.PI / 2;
    return [z, { luce, lama, attivo: 0 }];
  }));

  /* ---------- semaforo del revisore ---------- */
  metti(cubo(0.14, 3.2, 0.14), C.inchiostro, 7.1, 1.6, -1.35);
  const verdetto = metti(new T.SphereGeometry(0.3, 24, 16), new T.MeshBasicMaterial({ color: C.ferro }), 7.1, 3.35, -1.35);

  /* ---------- scaffale e strisce ---------- */
  const scaffale = new T.Group(); scaffale.position.set(-9.1, 0, -6.1); scena.add(scaffale);
  for (let i = 0; i <= 4; i++) for (const s of [-0.6, 0.6]) metti(cubo(0.12, 3.3, 0.12), C.blu, -4.4 + i * 2.2, 1.65, s, scaffale);
  for (const y of [0.25, 1.35, 2.45]) metti(cubo(8.9, 0.1, 1.3), C.bianco, 0, y, 0, scaffale);
  let seme = 7; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647;
  for (const y of [0.3, 1.4, 2.5]) for (let i = 0; i < 8; i++) if (caso() > 0.2) { const a = 0.45 + caso() * 0.32; metti(cubo(0.6 + caso() * 0.32, a, 0.9), caso() > 0.72 ? C.bianco : caso() > 0.5 ? C.kraftScuro : C.kraft, -3.85 + i * 1.1, y + a / 2, 0, scaffale); }

  /* ---------- pacchi ---------- */
  const facce = new Map();
  const etichetta = (testo, tipo) => facce.get(testo + tipo) ?? facce.set(testo + tipo, disegna(320, 220, (g, w, h) => {
    const [fondo, foglio, ink] = { kraft: [C.kraft, C.bianco, C.inchiostro], finito: [C.kraft, C.bianco, C.inchiostro], tuo: [C.blu, C.bianco, C.blu], no: [C.kraft, C.rosso, C.bianco], obiettivo: [C.inchiostro, C.inchiostro, C.giallo] }[tipo];
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    if (tipo !== 'obiettivo') { g.fillStyle = '#00000014'; g.fillRect(w / 2 - 26, 0, 52, h); }
    g.fillStyle = foglio; g.fillRect(16, 46, w - 32, 128);
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    const righe = testo.split('\n'); let s = righe.length > 1 ? 56 : 70;
    const f = n => g.font = `800 ${n}px Archivo, sans-serif`; f(s);
    while (s > 20 && Math.max(...righe.map(r => g.measureText(r).width)) > w - 52) f(s -= 2);
    righe.forEach((r, i) => g.fillText(r, w / 2, 112 + (i - (righe.length - 1) / 2) * s * 1.02));
  })).get(testo + tipo);
  const forma = tondo(1.62, H, 1.4, 0.06), lato = new T.PlaneGeometry(1.5, 1.02), tetto = new T.PlaneGeometry(1.5, 1.2);
  const pacchi = []; let conta = 0;
  const vesti = (p, testo, tipo) => {
    p.testo = testo; p.tipo = tipo;
    p.scocca.material = tinta({ tuo: C.blu, obiettivo: C.inchiostro }[tipo] ?? C.kraft);
    for (const f of p.fogli) { f.material.map = etichetta(testo, tipo); f.material.needsUpdate = true; }
  };
  const nuovo = (testo, tipo, nodi, dati = {}) => {
    const g = new T.Group();
    const p = { id: ++conta, g, nodi, i: 1, attesa: 0, vel: 2.5, scala: 1, caduta: 0, ...dati };
    p.scocca = metti(forma, C.kraft, 0, H / 2, 0, g);
    const m = () => new T.MeshLambertMaterial({ map: etichetta(testo, tipo) });
    const a = metti(lato, m(), 0, H / 2, 0.706, g, false), b = metti(tetto, m(), 0, H + 0.006, 0, g, false);
    b.rotation.x = -Math.PI / 2; p.fogli = [a, b];
    vesti(p, testo, tipo);
    g.position.set(nodi[0][0], ALTO, nodi[0][1]); scena.add(g); pacchi.push(p);
    return p;
  };
  const togli = p => { scena.remove(p.g); pacchi.splice(pacchi.indexOf(p), 1); };

  /* ---------- percorsi ---------- */
  const corsia = z => [[-6.4, 0], [-4.9, 0], [-4.9, z], [-1.9, z, 'lavora'], [1.05, z, 'prova'], [3.2, z], [3.2, 0], [5.6, 0, 'rivede'], [8.2, 0, 'unisce']];
  const ritorno = [[5.6, 0], [5.6, 6.1], [-4.9, 6.1, 'rifai'], [-5.5, 6.1, 'fuori']];
  const giri = [
    ['Power BI', 'Agenti AI', 'Logistica'], ['DAX', 'Excel\n92%', 'Python'], ['UI/UX', 'Mappe 3D', 'SQL'], ['Team', 'Power BI\n95%', 'Test'],
  ];
  const rifatti = { 'Excel\n92%': 'Excel\ndal 2012', 'Power BI\n95%': 'Power BI\nin azienda' };
  let giro = 0, coda = [], prossimo = 0;
  const obiettivo = () => nuovo('OBIETTIVO', 'obiettivo', [[-11.9, 0], [-8.1, 0, 'pianifica']]);

  /* ---------- pallet ---------- */
  const pallet = () => {
    const g = new T.Group(); g.position.set(11, 0, 0);
    for (const z of [-1.2, 0, 1.2]) metti(cubo(3.6, 0.16, 0.5), C.kraftScuro, 0, 0.42, z, g);
    for (const x of [-1.5, 0, 1.5]) metti(cubo(0.3, 0.2, 3), C.kraftScuro, x, 0.26, 0, g);
    g.pieni = 0; scena.add(g); return g;
  };
  let base = pallet(); const via = [];
  const posto = n => [((n % 2) - 0.5) * 1.72, 0.5 + Math.floor(n / 4) * H, ((n >> 1) % 2 - 0.5) * 1.5];

  /* ---------- azioni ---------- */
  const lampo = { t: 0, c: C.ferro };
  const inizia = {
    pianifica: () => { evento('pianifica', 'Il pianificatore divide un obiettivo in tre compiti separati.'); return 0.25; },
    lavora: p => { agenti.get(p.nodi[p.i][1]).lavora = 1; if (p.tuo) evento('lavora', `Un agente prende «${p.nome}».`, p); return p.tuo ? 0.9 : 2.3; },
    prova: p => { varchi.get(p.nodi[p.i][1]).attivo = 1; if (p.tuo) evento('prova', `«${p.nome}» passa dalle prove.`, p); else if (p.id % 3 === 0) evento('prova', `«${p.testo.replace('\n', ' ')}» passa dai test prima della revisione.`); return p.tuo ? 0.7 : 1.1; },
    rivede: p => { revisore.lavora = 1; if (p.tuo) evento('rivede', `Il revisore cerca la prova di «${p.nome}» nel CV.`, p); return p.tuo ? 0.9 : 1.2; },
  };
  const finisci = {
    pianifica: p => { togli(p); const zs = [-Z, 0, Z]; giri[giro++ % giri.length].forEach((t, i) => coda.push([t, zs[i]])); },
    lavora: p => { agenti.get(p.nodi[p.i][1]).lavora = 0; },
    prova: p => { varchi.get(p.nodi[p.i][1]).attivo = 0; },
    rivede: p => {
      revisore.lavora = 0;
      const no = p.tuo ? !p.ok : p.testo in rifatti;
      lampo.t = 1.6; lampo.c = no ? C.rosso : C.blu;
      if (p.tuo) { p.fatto?.(); p.fatto = null; }
      if (no) {
        const v = p.testo; vesti(p, v, 'no'); p.nodi = ritorno; p.i = 0; p.vel = p.tuo ? 4 : 2.8; p.vecchio = v;
        if (!p.tuo) evento('rivede', `Il revisore rimanda indietro «${v.replace('\n', ' ')}»: una percentuale non è una prova.`);
      }
    },
    rifai: p => { if (p.tuo) return; const n = rifatti[p.vecchio]; vesti(p, n, 'finito'); p.nodi = [[-4.9, 6.1], [-4.9, Z], ...corsia(Z).slice(3)]; p.i = 0; evento('lavora', `Riscritto con un fatto: «${n.replace('\n', ' ')}».`); },
    fuori: p => { p.esce = 1; },
    unisce: p => { p.salto = 0; p.da = p.g.position.clone(); p.meta = base; p.posto = posto(base.pieni++); if (!p.tuo && p.id % 2) evento('unisce', `«${p.testo.replace('\n', ' ')}» entra nel CV.`); },
  };

  /* ---------- passo di simulazione ---------- */
  const dir = p => { const n = p.nodi[p.i]; if (!n) return null; const x = n[0] - p.g.position.x, z = n[1] - p.g.position.z, d = Math.hypot(x, z); return { x: d ? x / d : 0, z: d ? z / d : 0, d }; };
  const vede = (a, da, b) => { const x = b.g.position.x - a.g.position.x, z = b.g.position.z - a.g.position.z, k = x * da.x + z * da.z; return k > 0.05 && k < 1.95 && Math.abs(x * da.z - z * da.x) < 1.2; };
  let tempo = 0;
  const passo = dt => {
    tempo += dt;
    if (tempo > prossimo) { obiettivo(); prossimo = tempo + 11.5; }
    if (coda.length && !pacchi.some(p => Math.hypot(p.g.position.x + 6.4, p.g.position.z) < 2)) { const [t, z] = coda.shift(); nuovo(t, 'kraft', corsia(z === Z && pacchi.some(p => p.tuo) ? 0 : z)); }
    for (const p of [...pacchi]) {
      if (p.salto !== undefined) {
        p.salto = Math.min(1, p.salto + dt * 1.7);
        const k = p.salto, m = p.meta.position;
        p.g.position.set(p.da.x + (m.x + p.posto[0] - p.da.x) * k, p.da.y + (p.posto[1] - p.da.y) * k + Math.sin(k * Math.PI) * 1.7, p.da.z + (p.posto[2] - p.da.z) * k);
        if (k === 1) { pacchi.splice(pacchi.indexOf(p), 1); p.meta.add(p.g); p.g.position.set(...p.posto); p.meta.dentro = (p.meta.dentro || 0) + 1; }
        continue;
      }
      if (p.esce) { p.scala -= dt * 2.4; if (p.scala <= 0) togli(p); else p.g.scale.setScalar(p.scala); continue; }
      if (p.caduta > 0) { p.caduta = Math.max(0, p.caduta - dt * 15); p.g.position.y = ALTO + p.caduta; continue; }
      if (p.attesa > 0) { if ((p.attesa -= dt) <= 0) { const a = p.nodi[p.i][2]; const n = p.nodi; finisci[a](p); if (p.nodi === n) p.i++; else p.i = 1; } continue; }
      const v = dir(p); if (!v) continue;
      if (pacchi.some(o => { if (o === p || o.salto !== undefined || o.caduta > 3 || !vede(p, v, o)) return false; const w = dir(o); return !(w && !o.attesa && vede(o, w, p) && p.id < o.id); })) continue;
      const s = Math.min(v.d, p.vel * dt); p.g.position.x += v.x * s; p.g.position.z += v.z * s;
      if (v.d - s < 1e-4) {
        const a = p.nodi[p.i][2];
        if (!a) p.i++;
        else if (inizia[a]) p.attesa = inizia[a](p);
        else { const n = p.nodi; finisci[a](p); if (p.nodi === n) p.i++; else p.i = 1; }
      }
    }
    if ((base.dentro || 0) >= 8) { via.push(base); base = pallet(); base.position.x = 11; base.arriva = 1; base.visible = false; }
    for (const b of [...via]) { b.position.x += dt * (1.2 + (b.position.x - 11) * 1.1); if (b.position.x > 24) { scena.remove(b); via.splice(via.indexOf(b), 1); } }
    if (!base.visible && (!via.length || via[0].position.x > 14.5)) base.visible = true;
    for (const t of rulli) t.offset.x = -(tempo * 1.5) % 1;
    for (const a of agenti.values()) a.muovi(dt, tempo);
    revisore.muovi(dt, tempo * 0.55);
    for (const v of varchi.values()) { const k = v.lama.material; k.opacity += ((v.attivo ? 0.75 : 0) - k.opacity) * Math.min(1, dt * 9); v.lama.position.y = 1.45 + Math.sin(tempo * 7) * 0.55; v.luce.material.color.set(v.attivo ? C.blu : C.ferro); }
    lampo.t -= dt; verdetto.material.color.set(lampo.t > 0 ? lampo.c : C.ferro);
    spia.scale.x = 0.35 + 0.65 * Math.abs(Math.sin(tempo * 1.3)); lucePiano.position.y = 2.86 + 0.03 * Math.sin(tempo * 5);
  };

  /* ---------- inquadratura ---------- */
  const guarda = new T.Vector3(-0.2, 0, 0.6); let giroX = 0, meta = 0;
  const limiti = [[-12.6, 0, 0.9], [-12.2, 1.6, 0], [-5, 0, 8.3], [13.4, 0, 1.6], [13, 2.8, -1.7], [5.2, 0, 8.2], [-13.5, 2.9, -6.7], [-4.7, 2.9, -6.7], [5.6, 4.4, -2], [-8, 3, 0]].map(v => new T.Vector3(...v));
  let largo = 0, alto = 0;
  const inquadra = () => {
    const a = 0.35 + giroX;
    occhio.position.set(guarda.x + Math.sin(a) * 60, 44, guarda.z + Math.cos(a) * 60);
    occhio.lookAt(guarda); occhio.updateMatrixWorld();
    const inv = occhio.matrixWorldInverse; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of limiti) { const v = p.clone().applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const stretto = largo < 700, taglio = stretto ? 1.06 : 1.0;
    const w = (x1 - x0) * taglio, h = y1 - y0, u = Math.max(w / largo, h / alto) * 1.02;
    const cx = (x0 + x1) / 2 + (stretto ? -0.4 : 0), cy = (y0 + y1) / 2;
    Object.assign(occhio, { left: cx - u * largo / 2, right: cx + u * largo / 2, top: cy + u * alto / 2, bottom: cy - u * alto / 2 });
    occhio.updateProjectionMatrix();
  };
  const misura = () => { const r = tela.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return; largo = r.width; alto = r.height; resa.setSize(largo, alto, false); inquadra(); resa.render(scena, occhio); };

  let vivo = false, visto = true, pausa = fermo, prima = 0;
  const batti = ora => {
    if (!vivo) return;
    // Il primo fotogramma può avere un'ora precedente a «prima»: il tempo non torna mai indietro.
    const dt = Math.max(0, Math.min(0.5, (ora - prima) / 1000 || 0));
    prima = ora;
    // Passi piccoli e a tempo reale: su un computer lento cala la fluidità, non la velocità dell'hub.
    if (!pausa && dt) {
      const corsa = dt * (pacchi.some(p => p.tuo && p.fatto) ? 2 : 1), n = Math.ceil(corsa / 0.04);
      for (let i = 0; i < n; i++) passo(corsa / n);
    }
    if (Math.abs(meta - giroX) > 1e-4) { giroX += (meta - giroX) * Math.min(1, dt * 6); inquadra(); }
    resa.render(scena, occhio); requestAnimationFrame(batti);
  };
  const regola = () => { const v = visto && !document.hidden && !(pausa && fermo); if (v && !vivo) { vivo = true; prima = performance.now(); requestAnimationFrame(batti); } else if (!v) vivo = false; };

  scritta('PIANIFICA', -12.7, 2.3, 1); scritta('LAVORA', -4.7, 7.8, 1); scritta('PROVA', 0.6, 7.8, 1); scritta('RIVEDE', 6.9, 1.95, 1); scritta('UNISCE', 9, 3.5, 1);
  const muto = evento; evento = () => {}; for (let i = 0; i < 60 * 27; i++) passo(1 / 60); evento = muto;

  const occhioDimensioni = new ResizeObserver(misura); occhioDimensioni.observe(tela.parentElement);
  const occhioVista = new IntersectionObserver(e => { visto = e.at(-1).isIntersecting; regola(); }); occhioVista.observe(tela);
  document.addEventListener('visibilitychange', regola);
  let da = null;
  tela.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') { da = [e.clientX, meta]; tela.setPointerCapture(e.pointerId); } });
  tela.addEventListener('pointermove', e => { if (da) meta = Math.max(-0.5, Math.min(0.45, da[1] - (e.clientX - da[0]) * 0.0022)); });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => da = null);
  misura(); regola();

  return {
    metti(nome, ok, fatto) {
      if (fermo && pausa) { fatto(); return; }
      for (const o of pacchi) if (o.tuo && o.fatto) { o.fatto = null; o.esce = 1; }
      const p = nuovo(nome.length > 11 ? nome.replace(' ', '\n') : nome, 'tuo', corsia(Z).slice(2), { tuo: true, nome, ok, fatto, vel: 5, caduta: 9 });
      p.g.position.x = -4.9; p.g.position.y = ALTO + 9;
    },
    pausa(v) { pausa = v ?? !pausa; if (!pausa) fermo = false; regola(); return pausa; },
    /* Prova: fa correre l'hub per s secondi e dice quanti pacchi sono usciti dai nastri. */
    collaudo(s) {
      const tratti = [[-12.2, 0, -4.9, 0], [-4.9, -Z, -4.9, 6.1], [-4.9, -Z, 3.2, -Z], [-4.9, 0, 3.2, 0], [-4.9, Z, 3.2, Z], [3.2, -Z, 3.2, Z], [3.2, 0, 8.3, 0], [5.6, 0, 5.6, 6.1], [-5.6, 6.1, 5.6, 6.1]];
      let fuori = 0, visti = 0, fermi = 0; const prima = new Map(); const e = evento; evento = () => {};
      for (let i = 0; i < s * 30; i++) {
        const c = conta; passo(1 / 30 * (i % 7 ? 1 : 2.5)); visti += conta - c;
        for (const p of pacchi) {
          if (p.salto !== undefined) continue;
          const { x, z } = p.g.position;
          if (!tratti.some(([a, b, c, d]) => x > Math.min(a, c) - 0.05 && x < Math.max(a, c) + 0.05 && z > Math.min(b, d) - 0.05 && z < Math.max(b, d) + 0.05)) fuori++;
          const q = prima.get(p.id); if (!q || Math.hypot(q.x - x, q.z - z) > 0.01) prima.set(p.id, { x, z, i }); else fermi = Math.max(fermi, (i - q.i) / 30);
        }
      }
      evento = e; return { fuori, nuovi: visti, attesaMassima: +fermi.toFixed(1), inGiro: pacchi.length };
    },
    /* Secondi trascorsi nell'hub: serve a controllare che coincidano con quelli reali. */
    orologio: () => tempo,
    fotografa() { resa.render(scena, occhio); return tela.toDataURL('image/png'); },
  };
};

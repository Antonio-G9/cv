/* Il foglio: un CV in HTML normale che si può inclinare, sollevare e girare.
   Il testo resta sempre HTML. Le scene 3D stanno su un canvas con la stessa prospettiva del CSS. */
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], radice = document.documentElement;
  const foglio = $('#foglio'), scena = $('#scena'), barra = $('#barra'), presa = $('#presa'), slip = $('#annuncio'), T = window.THREE, X = window.TESTI;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, richiesta = new URLSearchParams(location.search);
  const stringi = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), misto = (a, b, k) => a + (b - a) * k, RAD = Math.PI / 180;
  const dolce = x => x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const diCasa = radice.lang === 'en' ? 'en' : 'it'; let lingua = diCasa, seme = 7; // la pagina in en/ nasce già in inglese
  const ui = () => X.ui[lingua];
  const caso = () => { seme = seme + 0x6D2B79F5 | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- renderer ---------- */
  let resa = null, tavolo = null, M = null, camera, scena3, foglio3, luce, piano, pavimento;
  try {
    const grana = Math.min(devicePixelRatio, 2);
    resa = new T.WebGLRenderer({ canvas: $('#carta'), antialias: true, alpha: true, stencil: true });
    resa.setPixelRatio(grana); resa.setClearColor(0, 0); resa.shadowMap.enabled = true; resa.shadowMap.type = T.PCFSoftShadowMap;
    tavolo = new T.WebGLRenderer({ canvas: $('#tavolo'), antialias: false }); tavolo.setPixelRatio(grana);
    camera = new T.PerspectiveCamera(40, 1, 20, 9000); scena3 = new T.Scene(); foglio3 = new T.Group(); foglio3.matrixAutoUpdate = false; scena3.add(foglio3);
    luce = new T.DirectionalLight('#fff6e6', 2.5); luce.castShadow = true; luce.shadow.mapSize.set(2048, 2048); luce.shadow.bias = -0.0006; luce.shadow.normalBias = 0.8; luce.shadow.radius = 3;
    foglio3.add(luce, luce.target, new T.HemisphereLight('#ffffff', '#cfdcd6', 1.75));
    const om = new T.ShadowMaterial({ color: '#0a2a22', opacity: 0.3 }); om.stencilWrite = true; om.stencilRef = 1; om.stencilFunc = T.NotEqualStencilFunc;
    piano = new T.Mesh(new T.PlaneGeometry(5000, 7000), om); piano.position.z = 0.3; piano.receiveShadow = true; foglio3.add(piano);
    pavimento = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      depthTest: false, uniforms: { inv: { value: new T.Matrix4() }, P: { value: 1 }, ris: { value: new T.Vector3() }, fuoco: { value: new T.Vector2() } },
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform mat4 inv;uniform float P;uniform vec3 ris;uniform vec2 fuoco;
        float r(vec2 p,float w){vec2 f=fwidth(p),d=abs(fract(p-.5)-.5)/max(f,vec2(1e-4));vec2 l=1.-smoothstep(vec2(w-.6),vec2(w+.6),d);l*=1.-smoothstep(.12,.5,f);return max(l.x,l.y);}
        void main(){vec2 s=vec2(gl_FragCoord.x/ris.z-ris.x*.5,ris.y*.5-gl_FragCoord.y/ris.z);
        vec3 o=(inv*vec4(0.,0.,P,1.)).xyz,d=(inv*vec4(s,-P,0.)).xyz;float t=-o.z/d.z;vec2 p=o.xy+t*d.xy;
        vec3 c=vec3(.0588,.3529,.2863);if(t>0.){float g=r(p/43.,.55)*.17+r(p/215.,.8)*.13;c=mix(c,vec3(1.),g);c*=1.-.42*smoothstep(500.,2600.,length(p-fuoco));}else c*=.58;
        gl_FragColor=vec4(c,1.);}` })); pavimento.frustumCulled = false;
    const s = new T.Scene(); s.add(pavimento); pavimento.userData.scena = s;
    M = window.MODELLI(T, { caso, inglese: () => lingua === 'en' });
  } catch (e) { resa = null; console.info('Senza WebGL resta il CV piatto.', e.message); }

  /* ---------- misure ---------- */
  const posto = el => { let x = 0, y = 0, e = el; while (e && e !== foglio) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  let W = 0, H = 0;

  /* ---------- tempo ---------- */
  const moti = new Set(); let vivo = false, prima = 0, tempo = 0;
  const anima = (ms, f) => new Promise(ok => { if (calmo || ms <= 0) { f(1); batti1(); ok(); return; } moti.add({ t: 0, ms, f, ok }); parti(); });
  const pausa = ms => anima(ms, () => {});
  const parti = () => { if (!vivo && resa) { vivo = true; prima = performance.now(); requestAnimationFrame(batti); } else if (!resa && !vivo) { vivo = true; prima = performance.now(); requestAnimationFrame(batti); } };
  const batti1 = () => { if (resa && stato !== 'piano') { disegna(0); parti(); } };
  const batti = ora => {
    const dt = stringi((ora - prima) / 1000, 0, 0.25); prima = ora; tempo += dt;
    for (const m of [...moti]) { m.t += dt * 1000 * (fretta || 1); const k = Math.min(1, m.t / m.ms); m.f(k); if (k === 1) { moti.delete(m); m.ok(); } }
    if (resa) disegna(dt);
    if (moti.size || stato !== 'piano') requestAnimationFrame(batti); else { vivo = false; riposo(); }
  };

  /* ---------- camera: un solo stato, sempre fra «da» e «mira» ---------- */
  let stato = 'piano', fretta = 0, passaggio = 1, giro = 0, orbita = { rz: 0, rx: 0, y: 0 };
  const cam = { k: 0, rx: 0, rz: 0, s: 1, px: 0, py: 0, tx: 0, ty: 0 }; let da = { ...cam }, versoDove = () => ({ ...cam, k: 0, rx: 0, rz: 0, s: 1 });
  let corsaCam = 0;
  const inquadra = (mira, ms) => { da = { ...cam }; versoDove = mira; passaggio = 0; const n = ++corsaCam; return anima(ms, k => { if (n === corsaCam) passaggio = dolce(k); }); };
  const piatto = () => ({ k: 0, rx: 0, rz: 0, s: 1, px: da.px, py: da.py, tx: da.tx, ty: da.ty });
  const adatta = (w, h, alto, rx, rz, spazio, limite) => { // spazio: [sinistra, alto, destra, basso] in pixel
    const P = Math.max(1150, H * 1.6), cx = Math.cos(rx * RAD), sx = Math.sin(rx * RAD), cz = Math.cos(rz * RAD), sz = Math.sin(rz * RAD), pts = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const z of [0, alto]) { const x = a * w / 2, y = b * h / 2, u = x * cz - y * sz, v = x * sz + y * cz; pts.push([u, v * cx - z * sx, v * sx + z * cx]); }
    const cassa = s => { let l = 1e9, r = -1e9, t = 1e9, b = -1e9; for (const [x, y, z] of pts) { const q = P / Math.max(50, P - z * s); l = Math.min(l, x * s * q); r = Math.max(r, x * s * q); t = Math.min(t, y * s * q); b = Math.max(b, y * s * q); } return [l, t, r, b]; };
    const LW = W - spazio[0] - spazio[2], LH = H - spazio[1] - spazio[3]; let a = 0.05, b = limite; for (let i = 0; i < 14; i++) { const m = (a + b) / 2, c = cassa(m); c[2] - c[0] <= LW && c[3] - c[1] <= LH ? a = m : b = m; }
    const c = cassa(a); return { s: a, tx: spazio[0] + LW / 2 - W / 2 - (c[0] + c[2]) / 2, ty: spazio[1] + LH / 2 - H / 2 - (c[1] + c[3]) / 2 };
  };
  const sorvolo = () => Math.max(0, posto($('.corpo')).y + $('.corpo').offsetHeight - foglio.offsetWidth * 1.35); // sul telefono la camera scorre lungo il foglio
  const miraTutto = () => { const w = foglio.offsetWidth, intero = foglio.offsetHeight, stretto = W < 900, h = stretto ? Math.min(intero, w * 2) : intero, rz = (stretto ? -20 : -36) + orbita.rz, rx = 54 + orbita.rx, m = stretto ? -W * 0.14 : 10; return { k: 1, rx, rz, px: w / 2, py: h / 2 + (stretto ? stringi(orbita.y, 0, sorvolo()) : 0), ...adatta(w, h, 60, rx, rz, [m, stretto ? 20 : 4, m, barra.hidden ? 4 : barra.offsetHeight + 10], 1.6) }; };
  const miraVoce = v => () => { const r = posto(v.vano), g = v.modello?.sguardo, e = r.w / 512, rx = (g?.rx || v.modello?.inclina || 54) + orbita.rx, rz = (g?.rz ?? -24) + orbita.rz; return { k: 1, rx, rz, px: r.x + r.w / 2 + (g ? g.x * e : 0), py: r.y + r.h / 2 - (g ? g.y * e : 0), ...adatta(g ? g.w * e : r.w * 1.02, g ? g.h * e : altoVano(v), (g ? g.alto : 123) * e, rx, rz, W < 900 ? [6, 24, 6, barra.offsetHeight + 24] : [70, 60, 70, barra.offsetHeight + 60], 2.1) }; };

  const m1 = T && new T.Matrix4(), m2 = T && new T.Matrix4(), tmp = T && new T.Matrix4(), S = T && new T.Matrix4().makeScale(1, -1, 1), p3 = T && new T.Vector3();
  const composta = (ry, alza) => m1.makeTranslation(cam.ox, cam.oy, alza).multiply(tmp.makeRotationY(ry * RAD)).multiply(tmp.makeRotationX(cam.rx * RAD)).multiply(tmp.makeRotationZ(cam.rz * RAD)).multiply(tmp.makeScale(cam.s, cam.s, cam.s)).multiply(tmp.makeTranslation(-cam.px, -cam.py, 0));

  const disegna = dt => {
    const w = radice.clientWidth, h = innerHeight;
    if (w !== W || h !== H) { W = w; H = h; resa.setSize(W, H, false); tavolo.setSize(W, H, false); $('#carta').style.width = $('#tavolo').style.width = W + 'px'; }
    const P = Math.max(1150, H * 1.6), b = scena.getBoundingClientRect(), ox = b.left + foglio.offsetLeft - W / 2, oy = b.top + foglio.offsetTop - H / 2;
    if (stato === 'tutto' && !calmo && !trascina) { if (W >= 900) orbita.rz += passaggio === 1 ? dt * 2.2 : 0; else if (!orbita.mia && livelloTutto > 0.45) orbita.y = Math.min(sorvolo(), orbita.y + dt * sorvolo() / (intro ? 2.1 : 5)); }
    const mira = versoDove(); for (const k in mira) cam[k] = misto(da[k], mira[k], passaggio);
    if (!cam.k && !giro) { cam.px = cam.px; }
    cam.ox = misto(ox + cam.px, cam.tx, cam.k); cam.oy = misto(oy + cam.py, cam.ty, cam.k);
    /* 1. il foglio in HTML */
    scena.style.perspective = P + 'px'; scena.style.perspectiveOrigin = `${W / 2 - b.left}px ${H / 2 - b.top}px`;
    const mat = composta(giro, Math.sin(Math.abs(giro) * RAD) * 160); m2.makeTranslation(-ox, -oy, 0).multiply(mat);
    foglio.style.transform = `matrix3d(${m2.elements.map(v => +v.toFixed(6)).join()})`;
    /* 2. le scene 3D, stessa matrice con y verso l'alto */
    camera.fov = 2 * Math.atan(H / 2 / P) / RAD; camera.aspect = W / H; camera.position.set(0, 0, P); camera.far = P + 7000; camera.updateProjectionMatrix();
    foglio3.matrix.copy(S).multiply(mat).multiply(S); foglio3.matrixWorldNeedsUpdate = true;
    for (const v of voci) aggiorna(v, dt);
    if (squadra) squadra.vivi(dt);
    const f = aperta ? posto(aperta.vano) : { x: 0, y: cam.py - 700, w: foglio.offsetWidth, h: 1400 }, cx = f.x + f.w / 2, cy = -(f.y + f.h / 2), R = aperta ? 420 : 900, sc = cam.s;
    luce.target.position.set(cx, cy, 0); luce.position.set(cx - 640, cy - 430, 1080); const o = luce.shadow.camera; o.left = o.bottom = -R * sc; o.right = o.top = R * sc; o.near = 100 * sc; o.far = 3200 * sc; o.updateProjectionMatrix();
    if (stato !== 'gira') resa.render(scena3, camera); else resa.clear();
    /* 3. il tappetino */
    const u = pavimento.material.uniforms; u.inv.value.copy(composta(0, 0)).invert(); u.P.value = P; u.ris.value.set(W, H, tavolo.getPixelRatio()); u.fuoco.value.set(cam.px, cam.py); tavolo.render(pavimento.userData.scena, camera);
  };
  const riposo = () => { foglio.style.transform = ''; radice.classList.remove('in-piedi', 'scenico'); const su = $('.riga.su'); scena.classList.toggle('tre', !!su); if (!su) scena.style.perspective = ''; origine(); };
  const origine = () => { if (stato === 'piano' && scena.classList.contains('tre')) { const b = scena.getBoundingClientRect(); scena.style.perspectiveOrigin = `${radice.clientWidth / 2 - b.left}px ${innerHeight / 2 - b.top}px`; } };
  addEventListener('scroll', origine, { passive: true }); addEventListener('resize', origine);
  const inPiedi = () => { radice.classList.add('in-piedi'); scena.classList.add('tre'); };

  /* ---------- le voci che si alzano ---------- */
  const voci = resa ? $$('[data-modello]').map(el => ({ el, nome: el.dataset.modello, o: 0, a: 0 })) : []; let aperta = null;
  const ALTO = 236; // profondità normale di una scena, su 512 di larghezza
  const salita = (k, i, n) => { const x = stringi(k * 1.6 - i / n * 0.6); return x <= 0 ? 0 : 1 + 2.1 * (x - 1) ** 3 + 1.1 * (x - 1) ** 2; };
  const monta = v => { if (v.modello) return; seme = 11 + v.nome.length; v.modello = M.crea[v.nome](); v.modello.g.visible = false; foglio3.add(v.modello.g); v.modello.pezzi = v.modello.g.children.length; v.modello.g.children.forEach((c, i) => { c.userData.ordine = i; }); if (v.vano && v.modello.etichette) v.vano.replaceChildren(...v.modello.etichette.map(e => { const s = document.createElement('span'); s.textContent = e.t; s.style.transform = `translate(-50%,-50%)`; s.dataset.x = e.x; s.dataset.y = e.y; s.dataset.fine = e.fine ? 1 : ''; s.vede = e.vede; return s; })); };
  const smonta = v => { if (v.modello) { foglio3.remove(v.modello.g); v.modello = null; v.vano?.replaceChildren(); } };
  const aggiorna = (v, dt) => {
    const k = Math.max(v.o, v.a);
    if (!v.modello) return; const g = v.modello.g; g.visible = k > 0.002; if (!g.visible) return;
    const r = v.o > 0 ? posto(v.vano) : posto(v.el), e = v.o > 0 ? r.w / 512 : Math.min(0.54, r.w / 640);
    if (v.o > 0) g.position.set(r.x + r.w / 2, -(r.y + r.h / 2), 0.4); else g.position.set(r.x + r.w - 262 * e, -(r.y + r.h / 2 + 4) + ((v.modello.fondo || ALTO) - ALTO) / 2 * e, 0.4);
    g.scale.setScalar(e); const n = v.modello.pezzi;
    if (v.modello.alza) v.modello.alza(k); else for (const c of g.children) c.scale.z = Math.max(0.002, salita(k, c.userData.ordine ?? 0, n));
    if (v.o > 0) for (const s of v.vano.children) { s.style.opacity = s.vede && !s.vede() ? 0 : stringi(v.o * 3 - 2); s.style.transform = `translate(${s.dataset.fine ? '-100%' : '-50%'},-50%) translate(${s.dataset.x * e}px,${-s.dataset.y * e}px)`; }
    if (!calmo || tempo < finoA) for (let r = dt * SVELTO; r > 0; r -= 0.07) v.modello.vivi(Math.min(r, 0.07), tempo); // a piccoli passi: su un dispositivo lento la storia dura lo stesso
  };
  let finoA = 0;
  const SVELTO = 1.9; // quanto corrono le scene rispetto ai loro secondi

  const apri = async v => {
    if (stato === 'cerca' || stato === 'gira' || aperta === v) return; spegni(false); monta(v); v.modello.inizia?.(calmo); inPiedi(); azzeraOrbita(); fretta = 0; finoA = tempo + 12;
    const vecchia = aperta, eraTutto = stato === 'tutto'; aperta = v; stato = 'aperto'; mostraBarra(v.nome, v); radice.classList.add('scenico'); v.bottone.setAttribute('aria-expanded', 'true');
    if (vecchia) chiudiVoce(vecchia, 450); if (eraTutto) abbassa(400);
    const da0 = v.o; v.vano.style.height = '0px';
    anima(vecchia ? 480 : 560, k => { if (aperta !== v) return; v.vano.style.height = Math.max(misto(0, altoVano(v), dolce(stringi(k * 1.7))), da0 * altoVano(v)) + 'px'; v.o = Math.max(da0, 0.001, stringi(k * 1.4 - 0.4)); });
    await inquadra(miraVoce(v), vecchia ? 480 : 540);
  };
  const altoVano = v => (v.modello?.fondo || ALTO) * v.vano.offsetWidth / 512 + 14;
  const chiudiVoce = (v, ms) => { const a = v.o, h = v.vano.offsetHeight; v.bottone.setAttribute('aria-expanded', 'false'); return anima(ms, k => { if (aperta === v) return; v.o = a * (1 - dolce(stringi(k * 1.5))); v.vano.style.height = h * (1 - dolce(k)) + 'px'; if (k === 1) { v.o = 0; v.modello?.riposa?.(); v.vano.style.height = ''; for (const s of v.vano.children) s.style.opacity = 0; } }); };
  const chiudi = async (fuoco = true) => {
    if (stato !== 'aperto' && stato !== 'tutto') return; const v = aperta; aperta = null; barra.hidden = true; stato = 'torna'; radice.classList.remove('scenico');
    if (v) chiudiVoce(v, 480); else abbassa(560);
    await inquadra(piatto, 560); if (stato === 'torna') stato = 'piano'; if (v && fuoco) v.bottone.focus({ preventScroll: true });
  };

  /* ---------- tutto in piedi: modelli, gradini, nome e colonna destra ---------- */
  const nome = $('#nome'); let livelloTutto = 0;
  const strisce = $$('aside .riga');
  const nomeAlto = k => { if (k <= 0) { nome.style.transform = ''; nome.querySelectorAll('.lettera').forEach(e => e.remove()); return; } if (!nome.querySelector('.lettera')) for (let i = 1; i <= 26; i++) { const s = document.createElement('span'); s.className = 'lettera'; s.setAttribute('aria-hidden', 'true'); s.textContent = nome.firstChild.textContent; nome.append(s); } const h = 34 * k; nome.style.transformStyle = 'preserve-3d'; nome.style.transform = `translateZ(${h}px)`; nome.querySelectorAll('.lettera').forEach((s, i) => s.style.transform = `translateZ(${-(i + 1) * h / 26}px)`); };
  const applicaTutto = k => { livelloTutto = k; voci.forEach((v, i) => { v.a = stringi(k * 1.7 - i / voci.length * 0.7); }); nomeAlto(dolce(stringi(k * 1.4))); strisce.forEach((e, i) => { const s = stringi(k * 1.8 - i / strisce.length * 0.8), h = dolce(s) * 9; if (e.classList.contains('trovata')) return; e.classList.toggle('su', h > 0.5); e.style.setProperty('--h', h.toFixed(1) + 'px'); }); };
  const abbassa = ms => { const a = livelloTutto; return anima(ms, k => applicaTutto(a * (1 - dolce(k)))); };
  const sollevaTutto = async (ms = 1100) => { if (stato !== 'piano') return; spegni(false); voci.forEach(monta); inPiedi(); azzeraOrbita(); fretta = 0; finoA = tempo + 12; stato = 'tutto'; radice.classList.add('scenico'); anima(ms, k => { if (stato === 'tutto') applicaTutto(k); }); await inquadra(miraTutto, ms); };
  const azzeraOrbita = () => { orbita = { rz: 0, rx: 0, y: 0 }; };

  /* ---------- barra ---------- */
  let segna = () => {};
  const mostraBarra = (nomeM, v) => {
    const [t, d] = X.modelli[lingua][nomeM]; $('#b-titolo').textContent = t; $('#b-testo').textContent = v?.modello.racconto?.() || d; $('#b-stato').textContent = ''; const ex = $('#b-extra'); ex.replaceChildren(); segna = () => {}; $('#b-prima').hidden = $('#b-dopo').hidden = !v; barra.hidden = false;
    v?.modello?.extra?.({
      bottoni: l => { // [nome, azione, è acceso?, si vede?]; il nome può cambiare
        const tutti = l.map(([n, f, att, vede]) => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { f(); finoA = tempo + 12; segna(); }; ex.append(b); return [b, n, att, vede]; });
        segna = () => tutti.forEach(([b, n, a, vede]) => { const t = typeof n === 'function' ? n() : n; if (b.textContent !== t) b.textContent = t; if (a) b.setAttribute('aria-pressed', a()); if (vede) b.hidden = !vede(); }); segna();
      },
      cursore: (n, a, b, f) => { const i = document.createElement('input'); Object.assign(i, { type: 'range', min: a, max: b, value: a, id: 'b-cursore' }); i.setAttribute('aria-label', n); i.oninput = () => f(+i.value); ex.append(i); return i; },
    });
    barra.classList.toggle('larga', ex.children.length > 3);
  };
  const scriviIn = (e, s) => { if (s && e.textContent !== s) e.textContent = s; };
  setInterval(() => { const m = aperta?.modello; if (!m) return; scriviIn($('#b-stato'), m.stato?.()); scriviIn($('#b-testo'), m.racconto?.()); segna(); }, 120);
  const scorri = d => { if (prova) { mostraProva(prova.i + d); return; } const i = voci.indexOf(aperta); if (i >= 0) apri(voci[(i + d + voci.length) % voci.length]); };
  $('#b-prima').onclick = () => scorri(-1); $('#b-dopo').onclick = () => scorri(1); $('#b-chiudi').onclick = () => prova ? spegni() : chiudi();
  addEventListener('keydown', e => { if (e.target.closest?.('textarea,input')) return; if (e.key === 'Escape') { if (prova) spegni(); else chiudi(); slip.classList.remove('aperto'); } else if ((aperta || prova) && e.key === 'ArrowRight') scorri(1); else if ((aperta || prova) && e.key === 'ArrowLeft') scorri(-1); });

  /* ---------- mano: girare intorno e toccare ---------- */
  let trascina = null, ruota = 0; const raggio = T && new T.Raycaster();
  const sotto = e => { if (!resa) return null; raggio.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, camera); const chi = aperta ? [aperta] : voci; for (const c of raggio.intersectObjects(chi.filter(v => v.modello?.g.visible).map(v => v.modello.g), true)) { let o = c.object, u = null; while (o && !voci.some(v => v.modello?.g === o)) { if (o.userData.tocco && !u) u = o; o = o.parent; } if (o && (u || !aperta || aperta.modello.ovunque)) return { v: voci.find(v => v.modello?.g === o), u }; } return null; };
  presa.onpointerdown = e => { trascina = { x: e.clientX, y: e.clientY, rz: orbita.rz, rx: orbita.rx, y0: orbita.y, mosso: 0 }; presa.setPointerCapture(e.pointerId); if (intro) finisciIntro(); };
  presa.onpointermove = e => { if (!trascina) { presa.style.cursor = !intro && sotto(e) ? 'pointer' : ''; return; } const dx = e.clientX - trascina.x, dy = e.clientY - trascina.y; trascina.mosso = Math.max(trascina.mosso, Math.hypot(dx, dy)); if (trascina.mosso > 5) { orbita.rz = trascina.rz + dx * 0.22; if (stato === 'tutto' && W < 900) { orbita.mia = true; orbita.y = stringi(trascina.y0 - dy * 2, 0, sorvolo()); } else orbita.rx = stringi(trascina.rx - dy * 0.18, -34, 20); if (calmo) batti1(); } };
  presa.onpointerup = presa.onpointercancel = e => { const t = trascina; trascina = null; if (!t || t.mosso > 5 || intro || e.type === 'pointercancel') return; const c = sotto(e); if (!c) return; if (!aperta) apri(c.v); else { aperta.modello.tocca?.(c.u); finoA = tempo + 12; } };
  addEventListener('wheel', e => { if (intro) { finisciIntro(); return; } if (stato !== 'aperto' && stato !== 'tutto') return; ruota += Math.abs(e.deltaY); if (ruota > 160) { ruota = 0; chiudi(false); } }, { passive: true });

  /* ---------- lingua: il foglio si gira ---------- */
  for (const id in X.prove) { // il nome della competenza diventa un pulsante; senza JavaScript resta un titolo
    const h = $(`#r-${id} h3`), b = document.createElement('button'); b.type = 'button'; b.className = 'prova'; b.textContent = h.textContent; b.setAttribute('aria-pressed', 'false');
    for (const k of ['t', 'it']) if (k in h.dataset) { b.dataset[k] = h.dataset[k]; delete h.dataset[k]; } b.onclick = () => accendi(id); h.replaceChildren(b);
  }
  const originali = new Map($$('[data-t]').map(e => [e, e.dataset.it ?? e.textContent]));
  const traduci = l => {
    lingua = l; radice.lang = l; for (const [e, t] of originali) e.textContent = l === 'en' ? X.en[e.dataset.t] ?? t : t;
    for (const v of voci) { smonta(v); v.bottone.textContent = ui().solleva; v.bottone.setAttribute('aria-label', `${ui().solleva}: ${X.modelli[l][v.nome][0]}`); }
    $('#lingua').textContent = ui().altra; $('#lingua').lang = l === 'en' ? 'it' : 'en'; $('#pdf').href = ui().pdf; $('.competenze h2').dataset.invito = ui().invito;
    $('#esempi').replaceChildren(...X.esempi[l].flatMap(([n, t]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { $('#testo').value = t; cerca(leggi(t)); }; return [b, ' ']; }));
    if (ultimo) scriviEsito(ultimo);
  };
  $('#lingua').onclick = async () => {
    if (stato !== 'piano') return; spegni(false); const l = lingua === 'it' ? 'en' : 'it'; if (!resa || calmo) { traduci(l); return; }
    stato = 'gira'; inPiedi(); const b = foglio.getBoundingClientRect(); cam.px = foglio.offsetWidth / 2; cam.py = innerHeight / 2 - b.top; cam.k = 0; da = { ...cam }; versoDove = () => ({ ...cam, s: 1 }); passaggio = 1;
    await anima(430, k => giro = 90 * k * k); traduci(l); await anima(560, k => giro = -90 * (1 - k) ** 2 * (1 - k * 0.2)); giro = 0; stato = 'piano';
  };

  /* ---------- annuncio: regole scritte a mano, tre aeroplanini per mostrarle ---------- */
  let ultimo = null, squadra = null, corsa = 0;
  const pulito = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const leggi = testo => { const t = pulito(testo), si = X.regole.filter(r => r[1].test(t)), no = X.assenti.filter(r => r[0].test(t)).map(r => [r[1], r[2] || r[1]]); if (/ingles|english/.test(t) && /\b(b2|c1|c2)\b|fluent/.test(t)) { const i = si.findIndex(r => r[0] === 'inglese'); si.splice(i, 1); no.push([X.ui.it.oltreB1, X.ui.en.oltreB1, true]); } return { si, no }; };
  const riga = id => document.getElementById('r-' + id);
  const alza = (e, h, tinta) => { e.classList.add('su', 'trovata'); e.style.setProperty('--h', h.toFixed(1) + 'px'); if (tinta) e.style.setProperty('--tinta', tinta); else e.style.removeProperty('--tinta'); };
  const righeDi = r => { const l = []; for (const q of r.si) for (const id of q[4].slice(0, 2)) if (!l.includes(id)) l.push(id); return l; };
  const abbassaRighe = () => $$('.riga.trovata,.riga.su').forEach(e => { e.classList.remove('su', 'trovata'); e.style.removeProperty('--h'); e.style.removeProperty('--tinta'); });
  const pulisci = () => { abbassaRighe(); $('#esito').replaceChildren(); ultimo = null; if (stato === 'piano') riposo(); };
  const crocetta = si => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = si ? '<path d="M2 9l4 4 8-10" fill="none" stroke="#0f5a49" stroke-width="2.6"/>' : '<path d="M3 8h10" stroke="#c23a22" stroke-width="2.6"/>'; return s; };
  const scriviEsito = r => {
    ultimo = r; const u = ui(), box = $('#esito'), n = lingua === 'en' ? 3 : 2, tot = r.si.length + r.no.length, p = document.createElement('p'), b = document.createElement('b'); p.append(b); b.textContent = !tot ? u.nulla : tot === 1 && r.si.length ? u.uno : u.esito(r.si.length, tot);
    const ul = document.createElement('ul'); r.si.forEach(q => { const li = document.createElement('li'), k = document.createElement('button'); k.type = 'button'; k.textContent = q[n]; k.onclick = () => { slip.classList.remove('aperto'); riga(q[4][0]).scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); }; li.append(crocetta(true), k); ul.append(li); });
    r.no.forEach(q => { const li = document.createElement('li'); li.append(crocetta(false), q[2] ? q[n - 2] : `${q[n - 2]}, ${u.manca}`); ul.append(li); });
    const az = document.createElement('div'); az.className = 'azioni'; const bot = (t, f) => { const k = document.createElement('button'); k.type = 'button'; k.textContent = t; k.onclick = () => f(k); az.append(k); };
    if (r.si.length) { bot(u.stampa, () => print()); bot(u.link, async k => { const l = `${location.origin === 'null' ? 'file://' : location.origin}${location.pathname}?per=${r.si.map(q => q[0]).join()}${lingua !== diCasa ? `&lingua=${lingua}` : ''}`; try { await navigator.clipboard.writeText(l); k.textContent = u.copiato; } catch { prompt(u.link, l); } }); }
    if (tot) bot(u.azzera, () => { pulisci(); $('#testo').value = ''; }); box.replaceChildren(p, ul, az);
  };
  const VOLO = 34, QUIETE = 9, inRilievo = () => { scena.classList.add('tre'); scena.style.perspective = '1300px'; origine(); };
  const cerca = async r => {
    if (stato === 'aperto' || stato === 'tutto') await chiudi(false); if (stato !== 'piano') return; spegni(false); pulisci(); const n = ++corsa; if (!r.si.length) { scriviEsito(r); return; }
    const lavori = righeDi(r);
    if (!resa || calmo) { inRilievo(); lavori.forEach(id => alza(riga(id), QUIETE)); scriviEsito(r); return; }
    stato = 'cerca'; $('#cerca').disabled = true; $('#esito').textContent = ui().lavoro; slip.classList.remove('aperto'); inPiedi(); azzeraOrbita();
    const largo = innerWidth >= 1436, w = foglio.offsetWidth; let fuocoY = posto(riga(lavori[0])).y, mirino = fuocoY;
    inquadra(() => largo ? { k: 1, rx: 40, rz: -13, px: w / 2, py: foglio.offsetHeight / 2, ...adatta(w, foglio.offsetHeight, 40, 40, -13, [40, 14, 310, 14], 1.2) } : { k: 1, rx: 36, rz: -9, s: Math.min(1, W * 0.9 / w), px: w / 2, py: mirino, tx: 0, ty: 0 }, 900);
    const colori = ['#2746d8', '#e4452b', '#f7c325'], chiari = ['#d3dbff', '#ffd9d1'], nomi = $('#nomi');
    const agenti = colori.map((c, i) => { const a = M.aereo(c); a.scale.setScalar(1.35); foglio3.add(a); a.position.set(w + 260, -(fuocoY + i * 70 - 80), 170); a.rotation.z = Math.PI; const e = document.createElement('span'); e.textContent = i < 2 ? ui().cerca : ui().rivede; e.style.background = c; if (i === 2) e.style.color = '#171816'; nomi.append(e); return { a, e, i }; });
    squadra = { vivi(dt) { mirino += (fuocoY - mirino) * (1 - Math.exp(-dt * 3)); for (const { a, e } of agenti) { p3.copy(a.position).applyMatrix4(foglio3.matrix).project(camera); e.style.transform = `translate(${(p3.x + 1) / 2 * W + 16}px,${(1 - p3.y) / 2 * H - 32}px)`; } } };
    const vola = (g, x, y, z, ms) => { const a = g.a.position.clone(), l = Math.hypot(x - a.x, y - a.y), arco = 40 + l * 0.22, lato = (g.i % 2 ? 1 : -1) * l * 0.16, nx = -(y - a.y) / (l || 1), ny = (x - a.x) / (l || 1); let u = a.clone(), ult = 0; return anima(ms, k => { const e = dolce(k), s = Math.sin(e * Math.PI), p = g.a.position; p.set(misto(a.x, x, e) + nx * lato * s, misto(a.y, y, e) + ny * lato * s, misto(a.z, z, e) + arco * s); M.punta(g.a, p.x - u.x, p.y - u.y, p.z - u.z, (k - ult) * ms / 1000); u = p.clone(); ult = k; }); };
    const coda = [...lavori], pronte = []; let attivi = 2;
    const cercatore = async g => { await pausa(250 + g.i * 160); while (coda.length) { const id = coda.shift(), e = riga(id), p = posto(e); fuocoY = p.y; await vola(g, p.x + Math.min(p.w, 300) * 0.75, -(p.y + p.h / 2), 62, 540); await anima(220, k => alza(e, VOLO * dolce(k), chiari[g.i])); pronte.push(id); } attivi--; };
    const revisore = async g => { while (attivi || pronte.length) { const id = pronte.shift(); if (!id) { await pausa(90); continue; } const e = riga(id), p = posto(e); await vola(g, p.x + p.w * 0.3, -(p.y + p.h / 2), 74, 330); alza(e, VOLO); } };
    await Promise.all([cercatore(agenti[0]), cercatore(agenti[1]), revisore(agenti[2])]);
    await pausa(500); const via = agenti.map((g, i) => vola(g, w + 420, -(cam.py - 150 + i * 90), 260, 800)); scriviEsito(r); if (innerWidth < 1436) slip.classList.add('aperto');
    anima(900, k => lavori.forEach(id => riga(id).style.setProperty('--h', misto(VOLO, QUIETE, dolce(k)).toFixed(1) + 'px'))); await Promise.all([...via, inquadra(piatto, 1000)]);
    agenti.forEach(({ a, e }) => { foglio3.remove(a); e.remove(); }); squadra = null; $('#cerca').disabled = false; stato = 'piano';
  };

  /* ---------- competenze: un tocco alza le righe che le dimostrano ---------- */
  let prova = null, corsaProva = 0;
  const pulsante = id => riga(id).querySelector('.prova'), testoDi = e => e?.textContent.trim() || '';
  const inVista = e => { const r = e.getBoundingClientRect(); return r.top > 16 && r.bottom < (barra.hidden ? innerHeight : barra.getBoundingClientRect().top) - 16; };
  const racconta = e => { const v = e.closest('.voce'), titolo = testoDi((v || e).querySelector('h3')), dove = v ? [v.querySelector('.dove'), v.querySelector('.quando')] : [e.querySelector('p')]; return e.matches('li') ? [testoDi(e), [titolo, ...dove.map(testoDi)]] : [titolo, dove.map(testoDi)]; };
  const mostraProva = i => {
    const n = prova.righe.length, e = riga(prova.righe[prova.i = (i + n) % n]), [t, d] = racconta(e); $('#b-testo').textContent = t; $('#b-stato').textContent = [ui().prova(prova.i + 1, n), ...d.filter(Boolean)].join(', ');
    prova.righe.forEach((id, j) => { if (j === prova.i) riga(id).style.removeProperty('--tinta'); else riga(id).style.setProperty('--tinta', '#fff4c4'); });
    if (!inVista(e)) e.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
  };
  const accendi = async id => {
    if (stato === 'aperto' || stato === 'tutto') await chiudi(false); if (stato !== 'piano') return; if (prova?.id === id) { spegni(); return; }
    if (prova) pulsante(prova.id).setAttribute('aria-pressed', 'false'); abbassaRighe(); slip.classList.remove('aperto'); const righe = X.prove[id], n = ++corsaProva; prova = { id, righe, i: 0 }; pulsante(id).setAttribute('aria-pressed', 'true');
    $('#b-titolo').textContent = testoDi(pulsante(id)); $('#b-extra').replaceChildren(); segna = () => {}; barra.classList.remove('larga'); $('#b-prima').hidden = $('#b-dopo').hidden = righe.length < 2; barra.hidden = false;
    inRilievo(); alza(riga(id), 0.1, '#cfe6dd'); righe.forEach(q => alza(riga(q), 0.1)); mostraProva(0);
    anima(620, k => { if (n === corsaProva) [id, ...righe].forEach((q, j) => { const x = stringi(k * 1.7 - j / righe.length * 0.7); riga(q).style.setProperty('--h', (QUIETE * dolce(x) + 20 * Math.sin(x * Math.PI)).toFixed(1) + 'px'); }); });
  };
  const spegni = (torna = true) => {
    if (!prova) return; const b = pulsante(prova.id); prova = null; corsaProva++; b.setAttribute('aria-pressed', 'false'); barra.hidden = true; abbassaRighe();
    if (torna && ultimo?.si.length) { inRilievo(); righeDi(ultimo).forEach(id => alza(riga(id), QUIETE)); } else if (stato === 'piano') riposo(); // tornano le righe dell'annuncio, se c'era
    if (torna) { b.focus({ preventScroll: true }); if (!inVista(b)) b.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); }
  };
  slip.onsubmit = e => { e.preventDefault(); cerca(leggi($('#testo').value)); };
  $('#apri-annuncio').onclick = () => { slip.classList.toggle('aperto'); if (slip.classList.contains('aperto')) $('#testo').focus({ preventScroll: true }); };
  $('#chiudi-annuncio').onclick = () => slip.classList.remove('aperto');
  $('#tutto').onclick = async () => { await sollevaTutto(); if (stato === 'tutto') mostraBarra('tutto'); };

  /* ---------- apertura: un CV normale, poi tutto si alza e torna piatto ---------- */
  let intro = false;
  const finisciIntro = () => { if (!intro) return; intro = false; stato = 'tutto'; fretta = 2.2; chiudi(false).then(() => fretta = 0); };
  const apertura = async () => { intro = true; await sollevaTutto(1100); if (intro) await pausa(innerWidth < 900 ? 1600 : 900); if (intro) { finisciIntro(); fretta = 0; } };

  for (const v of voci) { const b = document.createElement('button'); b.type = 'button'; b.className = 'solleva'; b.setAttribute('aria-expanded', 'false'); v.bottone = b; v.el.querySelector('.capo').append(b); v.vano = document.createElement('div'); v.vano.className = 'vano'; v.el.append(v.vano); b.onclick = () => apri(v); }
  $('#tutto').hidden = !resa; $('#apri-annuncio').hidden = false; slip.hidden = false; traduci(['it', 'en'].includes(richiesta.get('lingua')) ? richiesta.get('lingua') : diCasa);
  window.cv = { apri: n => apri(voci.find(v => v.nome === n)), chiudi, sollevaTutto, cerca: t => cerca(leggi(t)), stato: () => ({ stato, moti: moti.size, cam: { ...cam } }), voci,
    /* Prova: fa correre una scena per s secondi e controlla che niente sparisca nel nulla. */
    collaudo(n, s) { const v = voci.find(v => v.nome === n); monta(v); let rotti = 0; for (let i = 0; i < s * 30; i++) { v.modello.vivi(1 / 30, i / 30); if (i % 30 === 0) v.modello.g.traverse(o => { if (![...o.position, o.rotation.x, o.rotation.z, ...o.scale].every(Number.isFinite) || Math.abs(o.position.x) > 900) rotti++; }); } return { rotti, stato: v.modello.stato?.(), oggetti: v.modello.g.children.length }; } };
  addEventListener('keydown', () => finisciIntro());
  document.fonts.ready.then(() => {
    const per = richiesta.get('per');
    if (per) { const k = per.split(','), si = X.regole.filter(r => k.includes(r[0])); $('#testo').value = si.map(r => r[lingua === 'en' ? 3 : 2]).join('\n'); setTimeout(() => cerca({ si, no: [] }), 700); }
    else if (resa && !calmo && scrollY < 40 && !location.hash && !richiesta.has('fermo')) { let i = 0; const prepara = () => { if (i < voci.length) { monta(voci[i++]); setTimeout(prepara, 16); } else setTimeout(() => { if (stato === 'piano' && scrollY < 40) apertura(); }, 600); }; prepara(); }
  });
}

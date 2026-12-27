/* DEVO v3 · O Salão do Trono: o primeiro andar da Torre do Imperador (texto do Rup).
   Uma tela inteira no escuro por cima do patamar: três velas negras de chama verde numa bandeja de prata. Cada vela tem a
   sua luz: quando uma se apaga, só o clarão dela vai embora. Sem velas, os olhos se abrem e a silhueta aparece no trono.
   A conversa mora dentro desta tela e a câmera acompanha a altura da caixa: a bandeja fica sempre à vista. */
window.TRONO = (() => {
  const { SOM, calmo } = SIS, W = 512, H = 341, PE = 296, BASE = '/v3/quarto/trono/';
  const VELAS = [[212, 228], [256, 228], [299, 228]], ORDEM = [2, 0, 1], OLHOS = [245, 67];   // a última a se apagar é a do meio
  let IM = null;
  const traz = () => IM ||= Promise.race([monta(), new Promise((_, erro) => setTimeout(() => erro(new Error('demorou')), 15000))]).catch(e => { IM = null; throw e });
  async function monta() {
    const [aceso, apagado, demonio, chama, olhos] = await Promise.all(['aceso', 'apagado', 'demonio', 'chama', 'olhos'].map(async n => { const i = new Image(); i.src = `${BASE}${n}.webp`; await i.decode(); return i }));
    // a luz de cada vela: o que a sala acesa tem a mais que a apagada, repartido pela distância até a chama
    const tela = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c }, dados = i => { const x = tela().getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, W, H) };
    const A = dados(aceso).data, B = dados(apagado).data, luz = VELAS.map(() => new ImageData(W, H)), p = [0, 0, 0];
    for (let y = 0; y < H; y++) { if (y % 40 === 39) await new Promise(ok => setTimeout(ok)); for (let x = 0; x < W; x++) {   // em faixas: a tela não engasga
      const i = (y * W + x) * 4;
      // a chama é desenhada à parte: no lugar dela fica a luz da parede ao lado, para nada sobrar no ar quando ela se apaga
      const f = y >= 188 && y <= 228 ? VELAS.find(v => Math.abs(x - v[0]) <= 12) : null, m = f && (x - f[0] + 13) / 26, e = f && (y * W + f[0] - 13) * 4, r = f && (y * W + f[0] + 13) * 4;
      const dy = (y - 218) ** 2 + 260; p[0] = 1 / ((x - 212) ** 2 + dy); p[1] = 1 / ((x - 256) ** 2 + dy); p[2] = 1 / ((x - 299) ** 2 + dy); const s = p[0] + p[1] + p[2];
      for (let k = 0; k < 3; k++) { const d = luz[k].data; for (let c = 0; c < 3; c++) d[i + c] = (f ? Math.max(0, A[e + c] - B[e + c]) * (1 - m) + Math.max(0, A[r + c] - B[r + c]) * m : Math.max(0, A[i + c] - B[i + c])) * p[k] / s; d[i + 3] = 255 }
    } }
    return { apagado, demonio, chama, olhos, luz: luz.map(d => { const c = tela(); c.getContext('2d').putImageData(d, 0, 0); return c }) };
  }

  async function abre(onde) {
    const I = await traz();
    const el = document.createElement('div'); el.className = 'trono';
    el.innerHTML = `<div class="tr-cena" aria-hidden="true"><canvas width="${W}" height="${H}"></canvas></div><div class="tr-noite" aria-hidden="true"></div><p class="tr-cap" aria-live="polite"></p><button type="button" class="tr-segue" hidden>Continuar</button>`; el.tabIndex = -1;
    onde.append(el); const cv = el.querySelector('canvas'), g = cv.getContext('2d'), cena = el.querySelector('.tr-cena'), cap = el.querySelector('.tr-cap');
    g.imageSmoothingEnabled = false;
    const st = { sala: [0, 0, 900], dem: [0, 0, 1800], olho: [0, 0, 700], v: VELAS.map(() => ({ f: 0, alvo: 0, fumo: -1 })) };   // [valor, alvo, ms]
    const SOMBRA = g.createLinearGradient(0, 175, 0, 235); SOMBRA.addColorStop(0, 'rgba(0,0,0,0)'); SOMBRA.addColorStop(1, 'rgba(0,0,0,.66)');
    const CLAROES = [[248, 69], [265, 69]].map(([x, y]) => { const c = g.createRadialGradient(x, y, 1, x, y, 16); c.addColorStop(0, 'rgba(20,120,48,.30)'); c.addColorStop(.45, 'rgba(20,120,48,.10)'); c.addColorStop(1, 'rgba(20,120,48,0)'); return [c, x, y] });   // cada olho acende só o que está em volta dele
    let raf = 0, ult = 0, vivo = true, alto = false, t0 = performance.now();

    /* ---------- câmera ---------- */
    let caixa = null; const ro = new ResizeObserver(() => cam());
    function cam() {
      const r = el.getBoundingClientRect(), dpr = devicePixelRatio || 1, cel = r.width <= 760;
      const pe = caixa ? Math.max(120, caixa.offsetTop + caixa.querySelector('.cv-jan').offsetTop) : r.height * .8;
      const quer = Math.min(cel ? r.width / 230 : r.width / W, Math.max(1, pe / 112)), es = Math.max(1, Math.floor(quer * dpr + (cel ? .02 : .5))) / dpr;
      const baixo = pe - PE * es, y = alto ? Math.max(baixo, 0) : baixo;
      el.style.setProperty('--pe', pe + 'px'); cv.style.width = W * es + 'px'; cv.style.height = H * es + 'px';
      cena.style.transform = `translate3d(${Math.round(((r.width - W * es) / 2) * dpr) / dpr}px,${Math.round(y * dpr) / dpr}px,0)`;
      cena.style.setProperty('--ox', (OLHOS[0] + 11.5) * es + 'px'); cena.style.setProperty('--oy', (OLHOS[1] + 2) * es + 'px');
    }
    ro.observe(el); cam();

    /* ---------- desenho: 12 quadros por segundo, como o resto dos sprites ---------- */
    const anda = (s, dt) => { const d = Math.sign(s[1] - s[0]) * dt / s[2]; s[0] = Math.abs(s[1] - s[0]) <= Math.abs(d) ? s[1] : s[0] + d };
    function chama(k, v, q) {
      const [vx, vy] = VELAS[k], c = I.chama, h = Math.max(1, Math.round(c.height * v.f * (calmo.matches ? 1 : .94 + .08 * Math.sin(q * .9 + k * 2.1))));
      for (let l = 0; l < h; l++) {   // linha a linha: a ponta dança, a base fica presa no pavio
        const alto = 1 - l / h, dx = calmo.matches ? 0 : Math.round(Math.sin(q * .8 + k * 1.7 + alto * 3.2) * alto * alto * 2.2);
        g.drawImage(c, 0, Math.min(c.height - 1, Math.floor(l / h * c.height)), c.width, 1, vx - 10 + dx, vy + 1 - h + l, c.width, 1);
      }
    }
    function fumo(k, v, q) {
      const [vx, vy] = VELAS[k], t = v.fumo; if (t < 0 || t > 3200) return;
      for (let a = 0; a < 34; a++) { const y = vy - 2 - a - t / 90, vida = 1 - t / 3200, n = a / 34; if (t < a * 26) break;
        g.fillStyle = `rgba(150,172,160,${(.34 * vida * (1 - n)).toFixed(3)})`; g.fillRect(vx + Math.round(Math.sin(a * .28 - q * .35 + k) * (1 + n * 3)), Math.round(y), n > .5 ? 2 : 1, 1) }
      if (t < 1100) { g.fillStyle = `rgba(120,255,120,${(1 - t / 1100).toFixed(2)})`; g.fillRect(vx, vy - 5, 1, 1) }   // a brasa do pavio
    }
    function pinta(now, dt) {
      anda(st.sala, dt); anda(st.dem, dt); anda(st.olho, dt);
      const q = Math.floor((now - t0) / 83);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (st.sala[0]) { g.globalAlpha = st.sala[0]; g.drawImage(I.apagado, 0, 0) }
      if (st.dem[0]) { g.globalAlpha = st.dem[0]; g.drawImage(I.demonio, 0, 0);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = st.dem[0] * .55; g.drawImage(I.demonio, 0, 0); g.globalCompositeOperation = 'source-over';
        g.globalAlpha = st.dem[0]; g.fillStyle = SOMBRA; g.fillRect(0, 175, W, H - 175) }   // a bandeja recua: quem manda agora é a silhueta
      g.globalCompositeOperation = 'lighter';
      st.v.forEach((v, k) => { const d = dt / (v.alvo ? 420 : 160); v.f = v.alvo > v.f ? Math.min(v.alvo, v.f + d) : Math.max(v.alvo, v.f - d); if (v.fumo >= 0) v.fumo += dt; if (v.f) { g.globalAlpha = v.f * (calmo.matches ? 1 : .92 + .08 * Math.sin(q * 1.3 + k * 2.4) * Math.sin(q * .37 + k)); g.drawImage(I.luz[k], 0, 0) } });
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      st.v.forEach((v, k) => { if (v.f) chama(k, v, q); if (!calmo.matches) fumo(k, v, q) });
      if (st.olho[0]) {   // os olhos se abrem de uma linha até a altura inteira, e piscam devagar
        const pisca = !calmo.matches && st.olho[0] === 1 && q % 62 < 3, h = pisca ? 1 : Math.max(1, Math.round(I.olhos.height * st.olho[0]));
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = st.olho[0] * (pisca ? .4 : 1); CLAROES.forEach(([c, x, y]) => { g.fillStyle = c; g.fillRect(x - 16, y - 16, 32, 32) }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        g.drawImage(I.olhos, 0, 0, I.olhos.width, I.olhos.height, OLHOS[0], OLHOS[1] + ((I.olhos.height - h) >> 1), I.olhos.width, h);
      }
    }
    function quadro(now) {
      raf = 0; if (!vivo) return; if (now - ult >= 80) { pinta(now, ult ? Math.min(200, now - ult) : 0); ult = now }
      if (!document.hidden && !calmo.matches) raf = requestAnimationFrame(quadro);
    }
    // com movimento reduzido cada mudança é um quadro só
    const muda = () => { if (calmo.matches) pinta(performance.now(), 1e5); else if (!raf) { ult = 0; raf = requestAnimationFrame(quadro) } };
    const vis = () => { if (!document.hidden) muda() }; document.addEventListener('visibilitychange', vis);

    /* ---------- esperas que "Continuar" adianta ---------- */
    const pend = new Set();
    const pausa = (ms, ler) => new Promise(ok => { const f = () => { clearTimeout(id); pend.delete(f); ok() }, id = setTimeout(f, calmo.matches && !ler ? Math.min(ms, 900) : ms); pend.add(f) });
    let ato = Promise.resolve();
    const cala = on => el.classList.toggle('calada', on);
    async function legenda(txt, ms, grande) {
      cap.setAttribute('aria-live', grande ? 'polite' : 'off'); cap.className = 'tr-cap' + (grande ? ' grande' : ''); cap.replaceChildren();
      const [a, b] = grande ? txt.split(/:\s*/) : [txt]; const s = document.createElement('span'); s.textContent = b ? `${a}:` : a; cap.append(s); if (b) { const h = document.createElement('strong'); h.textContent = b; cap.append(' ', h) }
      void cap.offsetWidth; cap.classList.add('on'); await pausa(ms, true); cap.classList.remove('on'); await pausa(420);
    }
    const TR = {
      el, muda,
      caixa(c) { caixa = c; ro.observe(c.querySelector('.cv-jan')); cam() },
      entra: async () => { void el.offsetWidth; el.classList.add('on'); await pausa(700) },
      legenda,
      /* o capítulo, antes de a conversa abrir: Continuar, E, Enter ou espaço adiantam; Esc e o voltar do aparelho desistem da subida */
      async capitulo(txt) {
        const b = el.querySelector('.tr-segue'); let desiste = false, solta = null; const sair = () => { desiste = true; solta = null; TR.adianta() };
        const tecla = e => { if (e.repeat || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape') { e.preventDefault(); desiste = true; TR.adianta() } else if (/^(e|enter| )$/i.test(e.key)) { e.preventDefault(); TR.adianta() } else if (e.key === 'Tab') { e.preventDefault(); b.focus() } };
        document.addEventListener('keydown', tecla); solta = SIS.camada(sair); el.focus({ preventScroll: true }); b.hidden = false; b.onclick = e => { e.stopPropagation(); TR.adianta() };
        await TR.entra(); if (!desiste) { SOM.tocar('sobe', .5); await legenda(txt, 2600, true) }
        document.removeEventListener('keydown', tecla); if (solta) solta(); b.hidden = true; return !desiste;
      },
      velas(n) { st.sala[0] = st.sala[1] = 1; ORDEM.forEach((k, i) => { const v = st.v[k]; v.f = v.alvo = i < 3 - n ? 0 : 1 }); muda() },
      restam: () => st.v.filter(v => v.alvo).length,
      async acende() { st.sala[1] = 1; for (const k of [0, 1, 2]) { if (!vivo) return; if (!st.v[k].alvo) { st.v[k].alvo = 1; st.v[k].fumo = -1; SOM.tocar('seleciona', .5, .62 + k * .07); muda() } await pausa(520) } },
      apaga() { const k = ORDEM.find(k => st.v[k].alvo); if (k == null) return; st.v[k].alvo = 0; st.v[k].fumo = 0; SOM.tocar('desce', .55, .7); if (!TR.restam()) st.sala[1] = .55; muda() },
      breu() { st.v.forEach(v => { v.alvo = 0 }); st.sala[1] = 0; muda() },
      async olhos() { cala(true); alto = true; el.classList.add('devagar'); cam(); await pausa(900); SOM.tocar('aviso', .5, .45); st.olho[1] = 1; muda(); await pausa(1500); st.dem[1] = 1; muda(); await pausa(1900); cala(false) },
      fim() { el.classList.add('fim') },
      async horas() { cala(true); await pausa(300); await legenda('Algumas horas depois', 1500); cala(false) },
      palco(p) { if (typeof TR[p] !== 'function') return; const f = TR[p](); if (f && f.then) ato = f },
      pronto: () => ato,
      adianta() { [...pend].forEach(f => f()) },
      async sai() { TR.adianta(); el.classList.add('sai'); await new Promise(ok => setTimeout(ok, calmo.matches ? 0 : 520)); TR.solta() },
      solta() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis); el.remove() },
    };
    el.addEventListener('click', e => { if (!e.target.closest('.conversa')) TR.adianta() });
    muda(); return TR;
  }

  /* a voz no escuro: ninguém para mexer a boca, só o texto chegando devagar */
  function voz() {
    let id = 0, mostra = null, txt = '', ok = null;
    const acaba = v => { clearInterval(id); id = 0; const f = ok; ok = null; a.fala = null; if (v && mostra) mostra(txt); if (f) f(v) };
    const a = { fala: null, diz(t, m) { if (ok) acaba(false); txt = t; mostra = m; a.fala = true; let i = 0; return new Promise(r => { ok = r; if (!m) { acaba(true); return } const t1 = performance.now(); id = setInterval(() => { i = Math.floor((performance.now() - t1) / 30); if (i >= t.length) acaba(true); else m(t.slice(0, i)) }, 40) }) }, conclui() { if (ok) acaba(true) }, cala() { if (ok) acaba(false) } };
    return a;
  }
  return { abre, voz, traz };
})();

/* DEVO v3 · o Sistema: tema, som, partículas, rotas e o estado do jogador (vem do jogo pela ponte.js). */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  /* quem lê .matches durante o resize faz o navegador engolir o aviso de mudança (ao girar o aparelho, a tela ficava com o desenho da medida antiga): aqui o aviso que faltou é dado no quadro seguinte */
  const mede = window.matchMedia.bind(window), VIVAS = new Set(), FEITAS = new Map();
  window.matchMedia = q => {
    if (FEITAS.has(q)) return FEITAS.get(q);
    const m = mede(q), L = new Set(), poe = m.addEventListener.bind(m), tira = m.removeEventListener.bind(m), dado = { m, foi: m.matches }; m.addEventListener('change', () => dado.foi = m.matches);
    m.addEventListener = (t, f, o) => { if (t === 'change') { L.add(f); VIVAS.add(dado) } poe(t, f, o) };
    m.removeEventListener = (t, f, o) => { if (t === 'change') { L.delete(f); if (!L.size) VIVAS.delete(dado) } tira(t, f, o) };
    FEITAS.set(q, m); return m;
  };
  let qM = 0; addEventListener('resize', () => { cancelAnimationFrame(qM); qM = requestAnimationFrame(() => [...VIVAS].forEach(d => { if (d.m.matches !== d.foi) { d.foi = d.m.matches; d.m.dispatchEvent(new MediaQueryListEvent('change', { matches: d.foi, media: d.m.media })) } })) });
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const fino = matchMedia('(pointer: fine)');

  /* ---------- tema: claro de início; a escolha fica na conta (e neste aparelho, para abrir sem piscar) ---------- */
  const TEMA_K = 'devo-sis-tema';
  const temaPref = () => { try { const t = localStorage.getItem(TEMA_K); if (t === 'claro' || t === 'escuro' || t === 'aparelho') return t } catch {} return window.TEMA_CONTA || 'claro' };
  const temaDe = p => p === 'aparelho' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro') : p, temaSalvo = () => temaDe(temaPref());
  const FALTA_K = TEMA_K + '-falta', faltaAqui = () => { try { const [q, t] = (localStorage.getItem(FALTA_K) || '').split('|'); return q === (window.DE_QUEM || '-') ? t : '' } catch { return '' } };   // a escolha que ainda não chegou à conta: vale mais que a da conta e sobe de novo
  let tmTema = 0, faltaTema = null;
  const mandaTema = () => { clearTimeout(tmTema); if (!faltaTema) return; const t = faltaTema; faltaTema = null; fetch('/api/conta', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'tema', tema: t }) }).then(r => { if (r.ok && !faltaTema && faltaAqui() === t) localStorage.removeItem(FALTA_K) }).catch(() => {}) };
  function guardaTema(p) { try { localStorage.setItem(TEMA_K, p); localStorage.setItem(FALTA_K, (window.DE_QUEM || '-') + '|' + p) } catch {} faltaTema = p; clearTimeout(tmTema); tmTema = setTimeout(mandaTema, 700) }   // várias trocas seguidas viram um pedido só: vale a última
  addEventListener('pagehide', mandaTema);
  // escolha feita neste aparelho antes de existir na conta: sobe agora
  addEventListener('online', () => { if (faltaAqui()) { faltaTema = faltaAqui(); mandaTema() } });
  if (window.TEMA_CONTA === null || faltaAqui()) try { const t = faltaAqui() || localStorage.getItem(TEMA_K); if (t) guardaTema(t) } catch {}
  const qs = new URLSearchParams(location.search);
  document.documentElement.dataset.tema = qs.get('tema') === 'claro' || qs.get('tema') === 'escuro' ? qs.get('tema') : temaSalvo();
  function trocaTema(alvo) {
    // sem alvo alterna; com alvo (claro, escuro ou aparelho) escolhe, como nos Ajustes. A escolha vale na hora e vai para a conta
    const vale = trocaTema.pendente || trocaTema.indo || document.documentElement.dataset.tema;   // alternar parte do tema que já está entrando
    const pref = alvo || (temaDe(vale) === 'escuro' ? 'claro' : 'escuro'), novo = temaDe(pref);
    // pedido no meio da faixa: guarda o último e aplica quando ela termina (o último pedido sempre vence)
    if (document.querySelector('.faixa-tema')) { trocaTema.pendente = pref; return }
    if (pref !== temaPref()) guardaTema(pref);
    if (novo === document.documentElement.dataset.tema) return document.dispatchEvent(new CustomEvent('tema', { detail: novo }));
    SOM.tocar('tema', .7);
    if (!calmo.matches) { const f = document.createElement('div'); f.className = 'faixa-tema'; document.body.append(f); setTimeout(() => { f.remove(); const p = trocaTema.pendente; trocaTema.pendente = null; if (p) trocaTema(p) }, 760); trocaTema.indo = novo; setTimeout(() => { trocaTema.indo = null; aplica() }, 260) } else aplica();
    function aplica() { document.documentElement.dataset.tema = novo; document.dispatchEvent(new CustomEvent('tema', { detail: novo })) }
  }

  /* ---------- som: arquivos de jogo (sons/), carregados no primeiro toque ---------- */
  const SOM = (() => {
    if (new URLSearchParams(location.search).has('janela') && parent !== window) try { if (parent.SIS) return parent.SIS.SOM } catch {}   // janela ao lado: usa o som da tela principal, sem decodificar tudo de novo
    let ac = null, ligado = true, mudo = 0, buf = {}, carregando = null;
    ligado = PONTE.d.som;
    const ARQ = { passa: 'passa.wav', toque: 'toque.wav', abre: 'abre.wav', fecha: 'fecha.wav', troca: 'troca.wav', aviso: 'aviso.wav', confirma: 'confirma.wav', premio: 'premio.wav', seleciona: 'seleciona.wav', erro: 'erro.wav', tema: 'tema.wav', link: 'link.wav', desce: 'desce.wav', baralho: 'baralho.wav', rolar: 'rolar.wav', comeca: 'comeca-1.m4a', brilho: 'brilho.mp3', raro: 'powerUp7.mp3', sobe: 'highUp.mp3', salto: 'phaseJump3.mp3', acerto: 'powerUp2.mp3' };
    const BASE = new URL('sons/', document.currentScript.src).href;
    function ctx(acorda = true) { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch { return null } } if (acorda && ac.state === 'suspended') ac.resume(); return ac }
    // os sons de todo toque vêm no primeiro gesto; os outros, quando a tela pede
    const BASICO = ['passa', 'toque', 'abre', 'fecha', 'troca', 'aviso', 'confirma', 'premio'], indo = {};
    function pega(k) { const a = ctx(false); if (!a || !ARQ[k]) return Promise.resolve(); return indo[k] ||= fetch(BASE + ARQ[k]).then(r => r.arrayBuffer()).then(b => new Promise(ok => a.decodeAudioData(b, d => { buf[k] = d; ok() }, () => ok()))).catch(() => { delete indo[k] }) }
    function carrega() { return carregando ||= Promise.all(BASICO.map(pega)) }
    // cada arquivo veio de um lugar e com uma força: a tabela nivela todos (medidos em 30/12), para fechar uma janela não soar mais alto que um prêmio
    const GANHO = { link: .36, brilho: .4, fecha: .4, desce: .45, abre: .7, confirma: .7, baralho: .9, rolar: .9, troca: .9, seleciona: .9, erro: 1.4, premio: 1.6, aviso: 1.6, raro: 1.8, acerto: 2, sobe: 2, salto: 2 };
    function tocar(nome, vol = 1, taxa = 1) {
      if (!ligado || document.hidden || performance.now() < mudo) return; const a = ctx(); if (!a) return; carrega();
      const b = buf[nome]; if (!b) { const t = performance.now(); pega(nome).then(() => { if (buf[nome] && performance.now() - t < 500) tocar(nome, vol, taxa) }); return }
      const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = taxa; g.gain.value = vol * (GANHO[nome] || 1) * (calmo.matches ? .6 : 1) * .8; s.connect(g).connect(a.destination); s.start();
    }
    // o ambiente: um zumbido de cristal em laço, baixinho (desligado por padrão)
    let amb = null, querAmb = false; const tapado = () => document.hidden || document.documentElement.classList.contains('coberto');
    function ambiente(on, manter) { if (!manter) querAmb = !!on; if (on && tapado()) on = false; const a = ctx(!!on); if (!a) return; if (amb && on) return; if (amb) { amb.g.gain.setTargetAtTime(0, a.currentTime, .4); const v = amb; setTimeout(() => { try { v.s.stop() } catch {} }, document.hidden ? 0 : 1500); amb = null } if (!on) return;
      (buf.ambiente ? Promise.resolve() : indo.ambiente ||= fetch(BASE + ARQ.ambiente).then(r => r.arrayBuffer()).then(b => new Promise(ok => a.decodeAudioData(b, d => { buf.ambiente = d; ok() }, ok))).catch(() => {})).then(() => { const b = buf.ambiente || null; if (!b) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(a.destination); if (amb || !querAmb || tapado()) return; s.start(); g.gain.setTargetAtTime(.16, a.currentTime, .8); amb = { s, g } }) }
    // aba escondida ou tela bloqueada: o som para de vez (antes o zumbido seguia no bolso). Com a Casa, a Igreja ou as Torres por cima, o ambiente deste quadro cala e fica só o do lugar
    const reve = () => { if (!ac) return; if (document.hidden) { ambiente(false, true); setTimeout(() => { if (document.hidden) try { ac.suspend() } catch {} }, 30) } else { if (ligado && ac.state === 'suspended') try { ac.resume() } catch {} ambiente(ligado && querAmb, true) } };
    document.addEventListener('visibilitychange', reve); new MutationObserver(reve).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    ARQ.ambiente = 'ambiente.wav';
    const destrava = () => { if (ligado) { ctx(); carrega(); if (PONTE.ambienteEntra()) ambiente(true) } };
    addEventListener('pointerdown', destrava, { once: true, capture: true }); addEventListener('keydown', destrava, { once: true, capture: true });
    return { tocar, carrega, ambiente, ctx, prepara(...ks) { if (ligado && ac) ks.forEach(pega) }, aquece(k) { if (ligado) fetch(BASE + ARQ[k]).catch(() => {}) }, cala(ms) { mudo = performance.now() + ms }, poe(v) { if (v === ligado) return; ligado = v; if (!v) ambiente(false) }, get ligado() { return ligado }, set ligado(v) { ligado = v; PONTE.som(v); if (v) { ctx(); carrega() } ambiente(v && PONTE.d.ambiente === 'ligado') } };
  })();
  // contorno de foco só para quem está usando o teclado (html.tecla): com o dedo ou o mouse, abrir uma janela não acende nada
  document.addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) document.documentElement.classList.add('tecla') }, true); document.addEventListener('pointerdown', () => document.documentElement.classList.remove('tecla'), true);
  // passar o cursor por cima não faz som (dono, 28/12)

  /* ---------- marcas no topo da página: o que está aberto agora vira uma classe do html, e as folhas de estilo usam a classe.
     Antes o próprio estilo procurava isso (body:has(...)): com o :has() preso no corpo da página, qualquer mudança em qualquer canto refazia o
     estilo da tela inteira (Calendário: 25 mil elementos refeitos na abertura; com as marcas, 6 mil). O vigia corre antes da pintura, então nada pisca;
     quem muda uma classe e mede em seguida, no mesmo passo, chama SIS.marca() no meio. ---------- */
  const marca = (() => { const R = document.documentElement.classList, cl = n => document.getElementsByClassName(n), ha = (...L) => () => L.some(x => x.length > 0), q = s => () => !!document.querySelector(s), SL = cl('t-salao');
    const poe = (c, k, v) => { if (c.contains(k) !== v) c.toggle(k, v) };
    const M = Object.entries({ 'com-veu': ha(cl('veu')), 'sala-escura': ha(cl('so-teatro'), cl('sa-her')), 'h-teatro': q('.t-salao.so-teatro'), 'h-her': ha(cl('sa-her')), 'h-conta': q('.sa-her .conta'), 'h-mesa': ha(cl('me-veu')), 'h-atende': ha(cl('at-veu')), 'h-chamada': ha(cl('ch-vn')),
      'h-antes': ha(cl('t-inicio antes')), 'h-jogo': ha(...['ce-veu', 'xz', 'bq', 'bf', 'jo-part', 'jo-virada', 't-inicio antes'].map(cl)), 'h-fila': ha(cl('jo-fila')), 'h-votos': ha(cl('dv-veu')), 'h-aviso': q('#toasts .toast'), 'h-mapa': q('.t-torres:not(.trancado) .mapa[inert]') });
    const olha = () => { for (const [k, f] of M) poe(R, k, f()); for (const s of SL) { let a = false, f = false; for (const t of s.getElementsByClassName('sa-teatro')) t.classList.contains('aberto') ? a = true : f = true; poe(s.classList, 'sa-ab', a); poe(s.classList, 'sa-fe', f) } };
    new MutationObserver(olha).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'inert'] }); olha(); return olha })();

  /* ---------- datas: montar um formatador custa caro e as telas pedem dezenas por vez; o mesmo pedido reusa o mesmo ---------- */
  for (const [nome, so, nunca] of [['toLocaleDateString', /^(year|month|day|weekday)$/, /^(hour|minute|second|dateStyle|timeStyle)$/], ['toLocaleString', /^(year|month|day|weekday|hour|minute|second)$/, /^(dateStyle|timeStyle)$/]]) {
    const era = Date.prototype[nome], guarda = new Map();
    Date.prototype[nome] = function (l, o) {
      const ks = o ? Object.keys(o) : []; if (typeof l !== 'string' || !ks.some(k => so.test(k)) || ks.some(k => nunca.test(k)) || isNaN(this)) { if (nome !== 'toLocaleDateString' || typeof l !== 'string' || ks.join() !== 'timeZone' || isNaN(this)) return era.call(this, l, o) }
      const k = l + JSON.stringify(o); let f = guarda.get(k); if (!f) guarda.set(k, f = new Intl.DateTimeFormat(l, o)); return f.format(this);
    };
  }

  /* ---------- partículas ---------- */
  const fx = document.createElement('canvas'); fx.className = 'fx'; fx.setAttribute('aria-hidden', 'true');
  let ritmo = 1, P = [], W = 0, H = 0, dpr = 1, rodando = false;
  const g = fx.getContext('2d');
  function medir() { dpr = Math.min(innerWidth <= 760 ? 1 : 1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; fx.width = W * dpr; fx.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0) }
  addEventListener('resize', medir);
  const CORES = {}; document.addEventListener('tema', () => { for (const k in CORES) delete CORES[k] });
  function cor(nome) { return CORES[nome] || (CORES[nome] = getComputedStyle(document.documentElement).getPropertyValue(nome).trim() || '#e1d6c2') }
  function laco() {
    g.clearRect(0, 0, W, H);
    P = P.filter(p => (p.v -= p.dv * ritmo) > 0);
    for (const p of P) { p.x += p.vx * ritmo; p.y += p.vy * ritmo; p.vy += p.gr; p.vx *= p.at; p.vy *= p.at; g.globalAlpha = Math.max(0, Math.min(1, p.v)) * p.a; g.fillStyle = p.c;
      if (p.f === 'l') { g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.fillRect(-p.r * 3, -.6, p.r * 6, 1.2); g.restore() } else if (p.f === 'q') { g.save(); g.translate(p.x, p.y); g.rotate(p.x * .05); g.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); g.restore() } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill() } }
    g.globalAlpha = 1;
    if (P.length) espia(); else rodando = false;
  }
  // só poeira no ar (lenta e miúda): 24 quadros por segundo bastam; com faísca, todos
  const espia = () => { if (P.some(p => p.at < 1 || p.gr)) { ritmo = 1; requestAnimationFrame(laco) } else { ritmo = 2; setTimeout(() => requestAnimationFrame(laco), 26) } };
  const liga = () => { if (!rodando) { rodando = true; requestAnimationFrame(laco) } };
  const temFx = () => { if (!fx.isConnected) { document.body.append(fx); medir() } };   // na Casa em pixel a barra não é montada
  function estoura(x, y, n = 46, c) { temFx(); if (calmo.matches) return; const cs = c ? [c] : [cor('--fio'), cor('--ouro'), '#ffffff'];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 6; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, gr: .09, at: .955, r: 1 + Math.random() * 2.2, v: 1, dv: .012 + Math.random() * .014, a: 1, c: cs[i % cs.length], f: i % 3 === 0 ? 'l' : i % 3 === 1 ? 'q' : 'c' }) } liga() }
  function poeira(n = 1) { temFx(); if (calmo.matches || document.hidden || innerWidth <= 760) return; const cs = [cor('--fio'), cor('--fio'), cor('--carmim')];
    for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: H + 6, vx: (Math.random() - .5) * .25, vy: -.35 - Math.random() * .6, gr: 0, at: 1, r: .7 + Math.random() * 1.5, v: 1, dv: .0032 + Math.random() * .003, a: .55, c: cs[i % 3], f: 'c' }); liga() }
  function raios(x, y, c, n = 18) { temFx(); if (calmo.matches) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283; P.push({ x, y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, gr: 0, at: .9, r: 2.4, v: 1, dv: .03, a: 1, c, f: 'l' }) } liga() }

  /* ---------- ícones (traço de 1,7) ---------- */
  /* ícones em camadas: placa (f), traço, filete (o) e gema (g) */
  const sv = (d, extra = '') => `<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const both = (cls, d) => `<path class="f" d="${d}"/><path ${cls ? `class="${cls}" ` : ''}d="${d}"/>`;
  const alto = 'M5 12.5h4.5L16 7v18l-6.5-5.5H5z';
  const ICONE = {
    inicio: sv(`<circle class="f" cx="16" cy="17.5" r="10"/><circle cx="16" cy="17.5" r="10"/><circle class="o" cx="16" cy="17.5" r="7.6"/><path class="o" d="M16 10.6v1.6M16 22.8v1.6M9.1 17.5h1.6M21.3 17.5h1.6M11.1 12.6l.8.8M20.1 21.6l.8.8M20.9 12.6l-.8.8M11.9 21.6l-.8.8"/><path d="M16 17.5v-4.9M16 17.5l3.4 2.2"/><path d="M14.2 7.5h3.6M16 7.5V5.8"/><circle class="o" cx="16" cy="4.1" r="1.7"/><path class="o" d="M7 9.6q-2.6-.4-3 2.2M25 9.6q2.6-.4 3 2.2"/><circle class="g" cx="16" cy="17.5" r="2"/>`),
    status: sv(`${both('', 'M16 3.6l10.6 6.2v12.4L16 28.4 5.4 22.2V9.8z')}<path class="o" d="M16 6.2l8.4 4.9v9.8L16 25.8l-8.4-4.9v-9.8z"/><circle cx="16" cy="13.8" r="3.1"/><path d="M10.6 23c.9-3.3 2.9-5 5.4-5s4.5 1.7 5.4 5"/><path class="g" d="M16 1.2l1.5 2-1.5 2-1.5-2z"/><path class="g" d="M16 26.8l1.5 2-1.5 2-1.5-2z"/>`),
    cartas: sv(`<g transform="rotate(-14 11 17)">${both('', 'M6.4 8.5h10.2a1.4 1.4 0 0 1 1.4 1.4v14.2a1.4 1.4 0 0 1-1.4 1.4H6.4A1.4 1.4 0 0 1 5 24.1V9.9a1.4 1.4 0 0 1 1.4-1.4z')}</g><g transform="rotate(10 20 15)">${both('', 'M15.4 6.5h10.2A1.4 1.4 0 0 1 27 7.9v14.2a1.4 1.4 0 0 1-1.4 1.4H15.4A1.4 1.4 0 0 1 14 22.1V7.9a1.4 1.4 0 0 1 1.4-1.4z')}<rect class="o" x="16" y="8.5" width="9" height="13" rx=".6"/><path class="g" d="M20.5 11.4l2.3 3.6-2.3 3.6-2.3-3.6z"/></g>`),
    arcanos: sv(`<g transform="rotate(-9 16 16)">${both('', 'M9.5 3.6h13a1.5 1.5 0 0 1 1.5 1.5v21.8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 8 26.9V5.1a1.5 1.5 0 0 1 1.5-1.5z')}<rect class="o" x="10.3" y="6" width="11.4" height="20" rx=".6"/><circle class="o" cx="16" cy="13.6" r="4.8"/><path class="o" d="M16 7.4v1.4M16 18.4v1.4M9.8 13.6h1.4M20.8 13.6h1.4M11.6 9.2l1 1M20.4 9.2l-1 1M11.6 18l1-1M20.4 18l-1-1"/><path d="M12.4 13.6q3.6-3.4 7.2 0q-3.6 3.4-7.2 0z"/><circle class="g" cx="16" cy="13.6" r="1.7"/><path class="o" d="M13.4 21.8l2 2.6M15.4 21.8l-2 2.6M17.9 21.8v2.6"/></g>`),
    poco: sv(`${both('', 'M5 9.8L16 3.4l11 6.4z')}<path d="M3.6 10.6L16 3.4l12.4 7.2"/><path d="M8 10.4V20.2M24 10.4V20.2M8 12h16"/><rect class="f" x="12.4" y="10.6" width="7.2" height="2.8" rx="1"/><rect x="12.4" y="10.6" width="7.2" height="2.8" rx="1"/><path d="M24 12h3.4v3.4"/><circle class="g" cx="27.4" cy="16.6" r="1.6"/><path class="o" d="M16 13.4v2"/>${both('', 'M13.9 15.4h4.2l-.7 3h-2.8z')}${both('', 'M4.6 20.2h22.8v6.6a1.6 1.6 0 0 1-1.6 1.6H6.2a1.6 1.6 0 0 1-1.6-1.6z')}<path class="o" d="M4.6 22.8h22.8M4.6 25.6h22.8M10.4 20.2v2.6M16 20.2v2.6M21.6 20.2v2.6M7.6 22.8v2.8M13.2 22.8v2.8M18.8 22.8v2.8M24.4 22.8v2.8M10.4 25.6v2.8M16 25.6v2.8M21.6 25.6v2.8"/>`),
    casa: sv(`${both('', 'M7 28.4V16L16 7.4l9 8.6v12.4z')}<path d="M4.4 17.6L16 6.4l11.6 11.2"/><path class="o" d="M7.6 16L16 8l8.4 8"/><path d="M16 6.4V1.8M14.2 3.2h3.6"/><path d="M21.8 10.4V5.4h2.6v7.4"/><circle class="o" cx="16" cy="15.8" r="3.1"/><path class="o" d="M16 12.7v6.2M13.3 14.2l5.4 3.1M13.3 17.4l5.4-3.1"/><circle class="g" cx="16" cy="15.8" r="1.3"/><path d="M13.3 28.4v-3.8q0-2.7 2.7-4.1q2.7 1.4 2.7 4.1v3.8"/><path class="o" d="M9.4 24.6v-2.4q0-1.5 1.3-2.4q1.3.9 1.3 2.4v2.4zM20 24.6v-2.4q0-1.5 1.3-2.4q1.3.9 1.3 2.4v2.4z"/>`),
    mensagens: sv(`${both('', 'M5.6 6.4h15.2a1.6 1.6 0 0 1 1.6 1.6v9.6a1.6 1.6 0 0 1-1.6 1.6h-8.4l-4.6 4v-4H5.6A1.6 1.6 0 0 1 4 17.6V8a1.6 1.6 0 0 1 1.6-1.6z')}<path class="o" d="M7.4 10.6h11.6M7.4 14.2h7.6"/><path d="M24.8 11.6h1.6a1.6 1.6 0 0 1 1.6 1.6v8.4a1.6 1.6 0 0 1-1.6 1.6h-1v3.6l-4-3.6h-6.2a1.6 1.6 0 0 1-1.6-1.6v-.4"/><path class="o" d="M16 2.4v2.2M16 27.2v2.4"/><path class="g" d="M21.4 13.2l1.6 1.6-1.6 1.6-1.6-1.6z"/>`),
    sino: sv(`${both('', 'M8.2 21.4c1.4-1.6 1.6-3.4 1.6-7.2a6.2 6.2 0 0 1 12.4 0c0 3.8.2 5.6 1.6 7.2z')}<path d="M6.4 21.4h19.2"/><path d="M13.6 24.2a2.4 2.4 0 0 0 4.8 0"/><path class="o" d="M10.4 16.8h11.2M11.6 12.4h8.8"/><circle class="o" cx="16" cy="6.2" r="1.6"/><path class="o" d="M4.6 9q-1.4 2.6 0 5.2M27.4 9q1.4 2.6 0 5.2"/><circle class="g" cx="16" cy="24.8" r="1.6"/>`),
    sol: sv(`<circle class="f" cx="16" cy="16" r="6.2"/><circle cx="16" cy="16" r="6.2"/><circle class="o" cx="16" cy="16" r="3.8"/><path d="M16 3.2v4.2M16 24.6v4.2M3.2 16h4.2M24.6 16h4.2"/><path class="g" d="M7.1 7.1l2.3.7.7 2.3-2.3-.7zM24.9 7.1l-.7 2.3-2.3.7.7-2.3zM7.1 24.9l.7-2.3 2.3-.7-.7 2.3zM24.9 24.9l-2.3-.7-.7-2.3 2.3.7z"/><circle class="g" cx="16" cy="16" r="1.3"/>`),
    lua: sv(`${both('', 'M24.6 19.8A9.6 9.6 0 0 1 12.2 7.4a9.6 9.6 0 1 0 12.4 12.4z')}<path class="o" d="M21.4 22.6A7.2 7.2 0 0 1 9.4 10.6"/><path class="g" d="M23.2 4.4l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/><circle class="g" cx="27.6" cy="13.4" r=".9"/><circle class="o" cx="12.4" cy="21.8" r="1.2"/>`),
    som: sv(`${both('', alto)}<path class="o" d="M9.5 12.5v7"/><path d="M20 12a5.6 5.6 0 0 1 0 8"/><path class="o" d="M23.4 8.8a10 10 0 0 1 0 14.4"/><circle class="g" cx="27.6" cy="16" r="1.6"/>`),
    mudo: sv(`${both('', alto)}<path class="o" d="M9.5 12.5v7"/><path d="M20.4 12.6l6.2 6.8M26.6 12.6l-6.2 6.8"/>`),
    seta: sv(`<path d="M12 7l9 9-9 9"/><path class="o" d="M7.6 10.4l5.6 5.6-5.6 5.6"/><circle class="g" cx="25" cy="16" r="1.6"/>`),
    voltar: sv(`<path d="M20 7l-9 9 9 9"/><path class="o" d="M24.4 10.4L18.8 16l5.6 5.6"/><circle class="g" cx="7" cy="16" r="1.6"/>`),
    votos: sv(`<g transform="rotate(-38 13 11)">${both('', 'M6.6 7.4h12.8a1.4 1.4 0 0 1 1.4 1.4v4.4a1.4 1.4 0 0 1-1.4 1.4H6.6a1.4 1.4 0 0 1-1.4-1.4V8.8a1.4 1.4 0 0 1 1.4-1.4z')}<path class="o" d="M9 7.4v7.2M17 7.4v7.2"/><path d="M13 14.6v11.6"/><circle class="g" cx="13" cy="11" r="1.5"/></g>${both('', 'M14.6 24.6h12.6a1.4 1.4 0 0 1 1.4 1.4v2.4H13.2V26a1.4 1.4 0 0 1 1.4-1.4z')}<path class="o" d="M16.4 22.4h9"/><path class="g" d="M5 26.4l1.4-1.4 1.4 1.4-1.4 1.4z"/>`),
    cadeado: sv(`${both('', 'M9 14.2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2z')}<path d="M10.6 14.2v-3.6a5.4 5.4 0 0 1 10.8 0v3.6"/><rect class="o" x="9.2" y="16.4" width="13.6" height="9.6" rx="1"/><path class="g" d="M16 18.3a1.6 1.6 0 0 1 .8 3l.6 2.5h-2.8l.6-2.5a1.6 1.6 0 0 1 .8-3z"/>`),
  };

  /* ---------- o estado do jogador, sempre o que está no jogo agora ---------- */
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const EST = {
    tempoEscala: 24 * 60,
    get nome() { return PONTE.d.nome }, get papel() { return PONTE.d.cargo }, get fragmentos() { return PONTE.d.fragmentos },
    get foto() { return PONTE.d.foto || null },
    get tempoMin() { return Math.max(0, Math.floor((PONTE.d.fim - Date.now()) / 60000)) },
    get estagio() { return PONTE.d.arcano ? PONTE.d.arcano.estagio : 0 },
    get estagioTx() { const a = PONTE.d.arcano; return a && !(window.CER && CER.preso('arcanos')) ? `Estágio ${ROM[a.estagio] || a.estagio}` : '' },
    get arcanoNome() { const a = PONTE.d.arcano; return a ? a.titulo.replace(/^Arcano d[aoe]s? /, '') : '' },
  };
  const fmtTempo = m => { const h = Math.floor(m / 60), mm = m % 60; return `${h}h ${String(mm).padStart(2, '0')}min` };
  function pintaTempo() { const t = $('#tempo'); if (!t) return; t.style.setProperty('--v', Math.min(100, Math.round(EST.tempoMin / EST.tempoEscala * 100))); $('#tempoTxt').textContent = fmtTempo(EST.tempoMin); const cr = PONTE.d.fim - Date.now() < PONTE.d.critico; document.body.classList.toggle('tempo-critico', cr); $('.tempo-txt>span').textContent = cr ? 'Crítico' : 'Tempo'; t.setAttribute('aria-label', 'Tempo no pulso: ' + fmtTempo(EST.tempoMin) + (cr ? ', crítico' : '')) }
  function ganhaTempo() { pintaTempo(); document.dispatchEvent(new CustomEvent('tempo')) }   // quem credita é o servidor: aqui só repinta

  /* ---------- avisos dourados ---------- */
  function toast(html, chave, tipo) { document.querySelectorAll('#toasts .toast').forEach(n => { if (n._html === html && !n._some) n.remove() });   // o mesmo aviso não se empilha
    if (chave) document.querySelectorAll('#toasts .toast').forEach(n => { if (n.dataset.k === chave) n._some ? n._some() : n.remove() }); while ($('#toasts').children.length >= 3) $('#toasts').firstChild.remove(); const t = document.createElement('div'); t.className = 'toast' + (tipo ? ' ' + tipo : ''); t._html = html; if (chave) t.dataset.k = chave; t.innerHTML = `<span class="ic"></span><span>${html}</span>`; if (tipo === 'erro') { t.setAttribute('role', 'alert'); t.onclick = () => t.remove(); t.insertAdjacentHTML('beforeend', '<button type="button" class="tx-f" aria-label="Fechar aviso">×</button>') } $('#toasts').append(t); setTimeout(() => t.remove(), tipo === 'erro' ? 8000 : 4700) }
  // o que falhou não pode parecer prêmio: aviso carmim, fica 8 s (ou até tocar) e é lido na hora pelo leitor de tela
  const falha = (html, chave) => toast(html || 'Não deu certo. Tente de novo.', chave, 'erro');

  /* ---------- abrir uma janela do Sistema (linha de luz) ---------- */
  function inerte(on) { ['.barra', '.menu', '.miolo', '.dk-js', '.dk-d'].forEach(q => { const n = $(q); if (n) n.inert = on }) }
  function abrir(el, som = 'abre', treme = false) { clearTimeout(el._tFecha); if (el.closest('.veu')) inerte(true); el.hidden = false; el.classList.remove('abre', 'treme', 'fecha-jan'); void el.offsetWidth; el.classList.add(treme ? 'treme' : 'abre'); if (som) SOM.tocar(som) }
  function fechar(el, depois) { SOM.tocar('fecha', .7); el.classList.remove('abre', 'treme'); el.classList.add('fecha-jan'); const veu = el.closest('.veu'); if (veu) { veu.classList.add('sai'); if (![...document.querySelectorAll('.veu:not(.sai)')].some(n => n !== veu && n.querySelector('.jan:not([hidden])'))) inerte(false) } clearTimeout(el._tFecha); el._tFecha = setTimeout(() => { el.hidden = true; el.classList.remove('fecha-jan'); depois && depois() }, calmo.matches ? 10 : 300) }   // reabrir antes do fim cancela o esconder

  /* ---------- o voltar do aparelho fecha primeiro o que está aberto por cima da tela ----------
     Cada painel, janela ou convite ganha uma entrada no histórico. Voltar tira a entrada e fecha; fechar pelo botão tira
     a entrada em silêncio. Uma entrada que sobrou (a tela mudou com o painel aberto) é pulada sozinha. */
  const PILHA = []; let nCam = Date.now(), voltando = null;
  function camada(fecha) {
    const c = { id: ++nCam, fecha };
    PONTE.depois(() => { if (c.fora) return; PILHA.push(c); history.pushState({ camada: c.id }, '') });   // trocar de painel rápido: espera o anterior sair do histórico
    return () => { c.fora = true; const i = PILHA.indexOf(c); if (i < 0) return; PILHA.splice(i, 1); if (history.state?.camada !== c.id) return; const v = voltando = { fila: [] }; setTimeout(() => { if (history.state?.camada !== c.id) return assenta(v); history.back(); setTimeout(() => assenta(v), 400) }) };
  }
  function assenta(v) { if (!v || v.fim) return; v.fim = true; if (voltando === v) voltando = null; v.fila.forEach(f => f()) }
  PONTE.depois = f => { if (voltando) voltando.fila.push(f); else f() };
  addEventListener('popstate', e => {
    const s = e.state?.camada, viva = PILHA.findIndex(c => c.id === s); PILHA.splice(viva + 1).reverse().forEach(c => c.fecha());
    if (s && viva < 0) { history.back(); return } assenta(voltando);
  });

  /* ---------- rotas: cada tela se registra em SIS.telas ---------- */
  const TELAS = {};
  const ORDEM = ['inicio', 'status', 'votos', 'cartas', 'arcanos', 'poco', 'casa', 'mensagens'];
  const SOM_TELA = { cartas: 'baralho', arcanos: 'rolar', poco: 'desce' };
  const NOMES = { pulso: ['O pulso', 'Pulso'], perfil: ['O perfil', 'Perfil'], mesa: ['A mesa', 'Equipe'], inicio: ['O núcleo', 'Início'], status: ['A ficha', 'Status'], cartas: ['O compêndio', 'Cartas'], arcanos: ['A roda', 'Arcanos'], poco: ['O abismo', 'Poço'], mensagens: ['O canal', 'Mensagens'], casa: ['A planta', 'Casa'], oficina: ['A bancada', 'Oficina', 'Casa'], votos: ['O tribunal', 'Deadly Votes', 'Votos'], calendario: ['O almanaque', 'Calendário'], inventario: ['A mochila', 'Inventário'], ajustes: ['A engrenagem', 'Ajustes'], trocas: ['A ala das portas', 'Sala de Trocas', 'Trocas'], torres: ['O céu da cidade', 'Torres de Ruptura', 'Torres'], corporacoes: ['O registro', 'Corporações'], salao: ['O teatro', 'Salão das Máscaras', 'Salão'], jogos: ['A mesa', 'Sala de Jogos', 'Jogos'], conflito: ['Temporada', 'Evento de Conflito'], ranking: ['Temporada', 'Ranking da Temporada', 'Ranking'] };
  let atual = null, telaEl = null, saida = null, irFoco = false;
  /* folhas de estilo por tela: o quadro traz as de todas as telas, e com todas valendo cada abertura refazia o estilo contra as regras das outras.
     As que têm data-tela (mapa em lib/devo/v3-quadro.ts) só valem nas telas listadas; fora delas ficam com media="not all": baixadas e no mesmo
     lugar da cascata, só não entram na conta. Liga antes de montar a tela; desliga 4 s depois, com a anterior fora do quadro e sem janela nem aviso aberto.
     /v3?folhas=todas deixa tudo ligado, como era (para comparar ou desfazer). */
  const FOLHAS = /[?&]folhas=todas/.test(location.search) ? [] : [...document.querySelectorAll('link[rel=stylesheet][data-tela]')].map(l => [l, l.dataset.tela.split(' ')]); let tFolhas = 0;
  const folhaServe = (ts, t) => ts.includes(t) || (ts.includes('@chamada') && !!(window.PONTE && PONTE.d && PONTE.d.chamada));
  const folhasLiga = t => FOLHAS.forEach(([l, ts]) => { if (l.media && folhaServe(ts, t)) l.media = '' });
  const folhasSolta = () => FOLHAS.forEach(([l, ts]) => { if (!l.media && !folhaServe(ts, atual)) l.media = 'not all' });
  function folhas(nome, ja) {
    folhasLiga(nome); clearTimeout(tFolhas); if (ja) return folhasSolta();
    const espera = () => { tFolhas = setTimeout(() => { if (document.querySelectorAll('#miolo>.tela').length > 1 || document.querySelector('#toasts>*,.veu,.cd-sobre,.pf-quadro')) return espera(); window.requestIdleCallback ? requestIdleCallback(folhasSolta, { timeout: 1500 }) : folhasSolta() }, 4000) }; espera();   // 4 s: uma janela que a tela anterior ainda abrir (resposta atrasada) acha o estilo dela
  }
  function vai(nome, primeira) {
    // o Pulso é uma janela do Status: abre lá, e o endereço fica no Status
    if (nome === 'pulso') { history.replaceState(null, '', '#status'); SIS.pedePulso = true; if (atual === 'status') { document.dispatchEvent(new CustomEvent('pulso')); return } nome = 'status' }
    if (nome === 'perfil') { history.replaceState(null, '', '#' + (atual || 'inicio')); setTimeout(perfil); if (atual) return; nome = 'inicio' }
    // a Mesa só vem para quem tem cargo; quem ganhou um com o jogo aberto recarrega uma vez para recebê-la
    if (nome === 'mesa' && !TELAS.mesa) { let ja = 0; try { ja = +sessionStorage.getItem('devo-v3-mesa') || 0; sessionStorage.setItem('devo-v3-mesa', Date.now()) } catch { ja = Date.now() } if (PONTE.d.cargo !== 'player' && Date.now() - ja > 60000) { try { sessionStorage.setItem('devo-v3-tela', 'mesa') } catch {} location.reload(); return } nome = 'inicio'; history.replaceState(null, '', '#inicio') }
    if (!TELAS[nome] && nome !== 'inicio' && NOMES[nome]) { if (atual) history.replaceState(null, '', '#' + atual); PONTE.abre(nome); if (atual) return }   // ainda não chegou ao v3: abre a versão atual por cima
    if (!TELAS[nome]) nome = 'inicio'; if (nome === atual) return;
    const miolo = $('#miolo'); if (!miolo) return;   // o quadro ainda está nascendo: montar() lê o endereço
    clearTimeout(refaz.t); forcado = false;
    const tinhaFoco = telaEl && telaEl.contains(document.activeElement);
    inerte(false); document.querySelectorAll(".veu").forEach(n => n.remove()); PILHA.length = 0;
    if (telaEl) { const v = telaEl; v.classList.remove('entra'); v.classList.add('sai'); saida && saida(); setTimeout(() => v.remove(), calmo.matches ? 0 : 340) }
    const semTela = !telaEl; atual = nome; document.body.dataset.tela = nome; folhas(nome, semTela);
    const el = document.createElement('section'); el.className = 'tela t-' + nome + (primeira ? '' : ' entra'); el.setAttribute('aria-label', NOMES[nome][1]); el.tabIndex = -1;
    el.addEventListener('animationend', e => { if (e.target === el) el.classList.remove('entra') });   // o recorte da entrada não fica preso no fundo inteiro da tela
    $('#tituloK').textContent = NOMES[nome][1].toUpperCase(); $('#tituloN').textContent = NOMES[nome][0];   // antes de montar: a tela pode pôr o título dela
    miolo.append(el); telaEl = el; saida = TELAS[nome].montar(el) || null; assin = assinatura(); PONTE.viu(nome); if (!SIS.naJanela) try { sessionStorage.setItem('devo-v3-tela', nome) } catch {}
    if (!el.querySelector('h1')) el.insertAdjacentHTML('afterbegin', `<h1 class="so-leitor" tabindex="-1">${NOMES[nome][1]} · ${NOMES[nome][0]}</h1>`);
    if (!primeira && (tinhaFoco || irFoco || document.activeElement === document.body)) el.querySelector('h1').focus({ preventScroll: true }); irFoco = false;
    document.querySelectorAll('.menu a').forEach(a => { if (a.dataset.t === (nome === 'oficina' ? 'casa' : nome)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') });
    { const t = $('#btTudo'); if (t) t.classList.toggle('aqui', !document.querySelector('.menu a[aria-current]')) }   // tela que não mora no menu: acende Todas as telas
    document.title = 'DEVO · ' + NOMES[nome][1]; if (!SIS.naJanela) PONTE.titulo(document.title);
    if (!primeira) SOM.tocar(SOM_TELA[nome] || 'troca', SOM_TELA[nome] ? .55 : .8);
    desdobra(el);
  }
  /* o jogo mudou por baixo (prêmio, aviso, anúncio): a tela aberta se refaz quando o que ela mostra mudou, sem animar de novo
     e só quando não há janela por cima. Cada tela diz o que mostra em assina(). */
  let assin = '';
  const assinatura = () => { const t = TELAS[atual]; return t && t.assina ? t.assina() : '' };
  let forcado = false;   // um pedido de refazer que chegou com uma janela aberta continua valendo quando ela fecha
  function refaz(forca) {
    if (forca) forcado = true;
    if (!telaEl) return; const a = assinatura(); if (!forcado && a === assin) return; if (SIS.segura || document.querySelector('.veu,.intro,.dk-m,.painel-sis')) { clearTimeout(refaz.t); refaz.t = setTimeout(refaz, forcado ? 200 : 500); return }
    clearTimeout(refaz.t); forcado = false; assin = a; const f = document.activeElement, dentro = telaEl.contains(f), id = dentro && f.id, hr = dentro && f.getAttribute('href'), kf = dentro && window.CD ? CD.chave(f) : '';
    saida && saida(); telaEl.classList.remove('cd-estado', 'ce-tranca'); telaEl.innerHTML = ''; saida = TELAS[atual].montar(telaEl) || null; if (!telaEl.querySelector('h1')) telaEl.insertAdjacentHTML('afterbegin', `<h1 class="so-leitor" tabindex="-1">${NOMES[atual][1]} · ${NOMES[atual][0]}</h1>`);
    telaEl.getAnimations({ subtree: true }).forEach(a => { try { if (a.effect.target.closest('[data-estreia]')) return; if (a.effect.getComputedTiming().endTime !== Infinity) a.finish() } catch {} });   // refeita: nada entra de novo
    if (dentro) ((id && document.getElementById(id)) || (hr && telaEl.querySelector(`[href="${hr}"]`)) || (kf && telaEl.querySelector(kf)) || telaEl.querySelector('h1')).focus({ preventScroll: true });
  }
  document.addEventListener('ponte', () => { if (atual) folhasLiga(atual); SOM.poe(PONTE.d.som); document.dispatchEvent(new CustomEvent('som')); pintaEu(); pintaRosto(); pintaTempo(); document.dispatchEvent(new CustomEvent('tempo')); refaz() });
  const pintaEu = () => { const n = $('.barra .nome'); if (n) n.innerHTML = `<span>${EST.nome}</span>${EST.estagioTx ? ` <small>${EST.estagioTx}</small>` : ''}` };
  let rostoV = 0; const SEM_FOTO = '<svg class="sem-foto" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="44" r="22"/><path d="M14 120c0-28 20-46 46-46s46 18 46 46z" opacity=".8"/></svg>';
  function pintaRosto() { const r = $('#rostoEu'); if (!r || rostoV === EST.foto) return; rostoV = EST.foto; r.innerHTML = rostoV ? `<img src="${rostoV}" alt="">` : SEM_FOTO; const i = r.querySelector('img'); if (i) i.onerror = () => { r.innerHTML = SEM_FOTO } }
  /* o mini perfil abre por cima de tudo, numa página dele (app/v3/perfil): o meu, com as peças, ou o cartão de alguém (pid) */
  let pfV = null, pfG = null, tPf = 0; const PFD = new Map();
  /* o cartão abre na hora: uma página do Perfil já lida espera o toque (/v3/perfil?guarda), e os dados saem assim que o dedo encosta
     em quem vai ser aberto, ou quando o menu da foto abre. Cada resposta serve para uma abertura só: o cartão nunca vem velho */
  const pfPede = (pid = '') => { const g = PFD.get(pid); if (g && Date.now() - g.t < 15000) return g.p;
    const de = encodeURIComponent(pid || PONTE.cru(PONTE.d.id)), j = async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw r; return r.json() };
    const p = Promise.all([j('/api/perfil' + (pid ? '?pid=' + de : '')), j('/api/arcade?view=profile&pid=' + de).catch(() => null)]); p.catch(() => PFD.delete(pid)); if (PFD.size > 20) PFD.clear(); PFD.set(pid, { t: Date.now(), p }); return p };
  const pfGuarda = () => { if (pfG || pfV || document.hidden) return; const v = pfG = document.createElement('iframe'); v.className = 'pf-guarda'; v.title = 'Perfil'; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); v.src = '/v3/perfil?guarda'; v.onload = () => { v._leu = true }; document.body.append(v) };
  const pfDepois = ms => { clearTimeout(tPf); tPf = setTimeout(() => { const f = () => document.querySelector('.link,.veu,.intro') ? pfDepois(3000) : pfGuarda(); window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : f() }, ms) };
  const pfPerto = pid => { pfPede(pid); pfGuarda() };
  let porTecla = false; addEventListener('keydown', () => { porTecla = true }, true); addEventListener('pointerdown', () => { porTecla = false }, { capture: true, passive: true });
  { let t = 0; const larga = () => clearTimeout(t); addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('[data-pf]'); larga(); if (b) t = setTimeout(() => pfPerto(PONTE.cru(b.dataset.pf)), e.pointerType === 'mouse' ? 0 : 40) }, { capture: true, passive: true }); addEventListener('pointercancel', larga, { capture: true, passive: true }) }   // arrastar a lista não pede nada
  /* ---------- a tela já chega com o conteúdo: quem toca num atalho (ou para o mouse nele) pede na hora os dados dela; com o Início sossegado, as telas de
     leitura mais usadas leem uma vez, uma de cada vez. Cada tela diz em CEDO como se adianta (so = só se ainda não tem nada) ---------- */
  const CEDO = {}, adianta = (k, so) => { const f = CEDO[k]; if (f && k !== atual) PONTE.cedo(() => f(so)) };
  { const op = { capture: true, passive: true }, alvo = e => e.target.closest && e.target.closest('a[href^="#"]')?.getAttribute('href').slice(1), VI = {}; let t = 0, sobre = ''; const larga = () => clearTimeout(t);
    addEventListener('pointerdown', e => { const k = alvo(e); larga(); if (k) t = setTimeout(() => adianta(k), e.pointerType === 'mouse' ? 0 : 40) }, op); addEventListener('pointercancel', larga, op);
    addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const k = alvo(e) || ''; if (k === sobre) return; sobre = k; larga(); if (k && !(Date.now() - VI[k] < 20000)) t = setTimeout(() => { VI[k] = Date.now(); adianta(k) }, 90) }, op) }
  const sossego = L => setTimeout(() => { if (!L.length) return; const f = () => { if (!document.hidden && !document.querySelector('.link,.veu,.intro,.pf-quadro')) adianta(L.shift(), true); sossego(L) }; window.requestIdleCallback ? requestIdleCallback(f, { timeout: 5000 }) : f() }, 900);
  /* a rede voltou, ou a pessoa voltou à página: a tela que ficou no erro de carga tenta de novo sozinha, uma vez por volta. Só toca nos botões que
     releem a tela (nenhum que gaste: o do Poço fica de fora), e só sem janela por cima e sem ninguém escrevendo. */
  const DE_NOVO = '.cd-porta.erro .bt.sim,#toDeNovo,#ivRefaz,#clDeNovo,#ckDeNovo,#ptR,#stRefaz'; let tVolta = 0, ultVolta = 0;
  function voltou() {
    clearTimeout(tVolta); tVolta = setTimeout(() => {
      if (!telaEl || navigator.onLine === false || document.hidden || Date.now() - ultVolta < 4000) return;
      if (SIS.segura || pfV || document.querySelector('.veu,.intro,.dk-m,.painel-sis,.cd-sobre')) return;
      const f = document.activeElement; if (f && (/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName) || f.isContentEditable)) return;
      const b = [...telaEl.querySelectorAll(DE_NOVO)].find(n => !n.disabled && n.getClientRects().length); if (!b) return;
      ultVolta = Date.now(); b.click();
    }, 900);
  }
  addEventListener('online', voltou); document.addEventListener('visibilitychange', () => { if (!document.hidden) voltou() });
  function perfil(pid = '', aba = '') {   // `aba`: abre direto numa coleção (o balão, a letra…)
    if (pfV) return; const volta = document.activeElement, cobria = !!document.querySelector('.veu:not(.sai) .jan:not([hidden]),.veu:not(.sai) [role=dialog]'), g = pfG && (!pfG._leu || pfG.contentWindow && pfG.contentWindow.COMECA) ? pfG : null, v = pfV = g || document.createElement('iframe'); let foi = false, tira; if (pfG && !g) pfG.remove(); pfG = null; const cv = window.CD && volta && volta !== document.body ? CD.chave(volta) : '';   // se a lista se refizer com o cartão aberto, o foco volta ao mesmo lugar
    v.className = 'pf-quadro'; v.title = pid ? 'Perfil de jogador' : 'O seu perfil'; v.removeAttribute('aria-hidden'); v.removeAttribute('tabindex'); if (!g) v.src = '/v3/perfil?guarda'; const dados = pfPede(pid); PFD.delete(pid);
    const fecha = depois => { if (foi) return; foi = true; pfV = null; PFD.delete(''); pfDepois(1800); tira(); SOM.tocar('fecha', .6); if (!cobria) inerte(false); v.classList.add('sai'); const fila = v.contentWindow && v.contentWindow.ESPERA ? v.contentWindow.ESPERA() : null;
      setTimeout(() => { v.style.display = 'none'; Promise.race([fila, new Promise(ok => setTimeout(ok, v.contentWindow && v.contentWindow.SOBE && v.contentWindow.SOBE() ? 60000 : 8000))]).finally(() => v.remove()) }, calmo.matches ? 0 : 180);   // o que ainda está sendo guardado termina antes de a página sumir
      const n = volta && volta.isConnected ? volta : cv && document.querySelector(cv); if (n) n.focus({ preventScroll: true }); if (typeof depois === 'function') depois() };
    window.PERFIL_FORA = { pedido: { pid, aba, pg: aba ? 1 : 0, tema: document.documentElement.dataset.tema, dados, tecla: porTecla, nome: PONTE.cru(PONTE.d.nome), foto: pid ? null : EST.foto }, som: SOM, avisa: x => SIS.toast(x), fecha: () => fecha(), equipe: ['dealer', 'anfitriao', 'owner'].includes(PONTE.d.cargo), vai: k => fecha(() => ir(k)), convites: () => fecha(() => { SIS.secaoMesa = 'convites'; if (atual === 'mesa') SIS.refaz(true); else ir('mesa') }), cartas: { minhas: () => PONTE.d.colecao || [], de: id => PONTE.cat.cartas.find(c => c.id === id), raro: r => PONTE.cat.raridades[r] || '', mini: c => CARTA_FECHADA(c, `/images/cartas/${c.id}/arte-256.webp`), inteira: c => CARTA_FACE(c, `/images/cartas/${c.id}/arte-512.webp`, PONTE.cat.raridades, c.peso) }, foto: () => PONTE.recarrega('votos'), mudou: () => document.dispatchEvent(new CustomEvent('perfil')) };
    inerte(true); SOM.tocar('abre', .6); if (!g) document.body.append(v); if (g && g.contentWindow.COMECA) { g.contentWindow.COMECA(); g.contentWindow.focus() } else v.addEventListener('load', () => v.contentWindow && v.contentWindow.focus()); const volto = () => { if (v.contentWindow && v.contentWindow.VOLTA && v.contentWindow.VOLTA()) tira = camada(volto); else fecha() }; tira = camada(volto);
  }
  /* as janelas da tela se abrem como as do sistema: linha no meio que se estende e abre na altura, em cascata */
  const ENCAIXES = new Map();   // o encaixe que cada página pediu da última vez: ao voltar a ela, já começa certo
  function desdobra(el) {
    if (calmo.matches) return;
    const js = [...new Set([...el.querySelectorAll('.sis-luz,.luz')].map(n => n.parentElement))].filter(j => j && !j.closest('.veu,[data-sem-desdobra]') && !j.classList.contains('jan'));
    const topo = js.filter(j => !js.some(o => o !== j && o.contains(j))).slice(0, 4);
    const ha = topo.map(j => j.offsetWidth);   // lê todas antes de mexer na primeira: intercalado, a tela inteira se refazia a cada janela
    topo.forEach((j, i) => {
      if (!ha[i]) return; j.style.setProperty('--dd', (120 + i * 90) + 'ms'); j.classList.add('desdobra');
      const fim = e => { if (e.target !== j) return; j.classList.remove('desdobra'); j.style.removeProperty('--dd'); j.removeEventListener('animationend', fim) };
      j.addEventListener('animationend', fim);
    });
    if (topo.length) setTimeout(() => SOM.tocar('abre', .35), 160);
  }
  addEventListener('hashchange', () => vai(location.hash.slice(1)));
  // ir a uma tela por código ou por link: a que ainda não chegou ao v3 abre por cima, sem deixar um passo morto no voltar
  const ir = k => { if (k === 'perfil') return perfil(); if (k === 'pulso') { SIS.pedePulso = true; if (atual === 'status') document.dispatchEvent(new CustomEvent('pulso')); else PONTE.depois(() => { location.hash = '#status' }); return } if (!TELAS[k] && k !== 'inicio' && NOMES[k]) PONTE.abre(k); else PONTE.depois(() => { location.hash = '#' + k }) };
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return; const k = a.getAttribute('href').slice(1); if (!TELAS[k] && k !== 'inicio' && NOMES[k]) { e.preventDefault(); k === 'pulso' || k === 'perfil' ? ir(k) : PONTE.abre(k) } });
  // o que muda numa janela ao lado (tema, som, Tempo) muda nas outras na mesma hora
  addEventListener('storage', e => {
    if (e.key === TEMA_K) { const t = temaSalvo(); if (t !== document.documentElement.dataset.tema) { document.documentElement.dataset.tema = t; document.dispatchEvent(new CustomEvent('tema', { detail: t })) } }
  });

  /* ---------- montar a moldura ---------- */
  function montar() {
    document.body.insertAdjacentHTML('afterbegin', `
<div class="fundo" aria-hidden="true"><div class="chao"><i></i></div></div>
<header class="barra">
  <div class="eu"><button type="button" class="rosto" id="btEu" aria-label="Menu do jogador" aria-haspopup="true" aria-expanded="false"><div id="rostoEu"></div></button>
    <div><div class="nome"><span>${EST.nome}</span>${EST.estagioTx ? ` <small>${EST.estagioTx}</small>` : ''}</div>
      <div class="tempo" id="tempo" role="img"><i></i></div>
      <div class="tempo-txt"><span>Tempo</span><strong id="tempoTxt"></strong></div></div></div>
  <div class="titulo" aria-hidden="true"><div class="k" id="tituloK"></div><div class="n" id="tituloN"></div></div>
  <div class="acoes">
    <button id="btTema" aria-label="Trocar o tema"></button>
    <button id="btSom" aria-label="Som"></button>
    <button id="btSino" aria-label="Avisos">${ICONE.sino}</button>
  </div>
</header>
<nav class="menu" aria-label="Menu do Sistema">${ORDEM.map(k => `<a href="#${k}" data-t="${k}" aria-label="${NOMES[k][1]}"><span class="bola">${ICONE[k]}</span><span class="rot" aria-hidden="true">${NOMES[k][2] || NOMES[k][1]}</span></a>`).join('')}</nav>
<main class="miolo" id="miolo"></main>
<div class="toasts" id="toasts" aria-live="polite"></div>`);
    document.body.append(fx); medir();
    const t = $('#tempo'); for (let i = 1; i < 12; i++) { const b = document.createElement('b'); b.style.left = (i / 12 * 100) + '%'; t.append(b) } pintaTempo();
    const pintaTema = () => { const e = document.documentElement.dataset.tema === 'escuro'; $('#btTema').innerHTML = e ? ICONE.sol : ICONE.lua; $('#btTema').setAttribute('aria-label', e ? 'Mudar para o tema claro' : 'Mudar para o tema escuro') };
    const pintaSom = () => { $('#btSom').innerHTML = SOM.ligado ? ICONE.som : ICONE.mudo; $('#btSom').setAttribute('aria-pressed', SOM.ligado ? 'true' : 'false') };
    pintaTema(); pintaSom(); document.addEventListener('tema', pintaTema); document.addEventListener('som', pintaSom);
    $('#btTema').onclick = () => trocaTema();
    $('#btSom').onclick = () => { SOM.ligado = !SOM.ligado; document.dispatchEvent(new CustomEvent('som')); SOM.tocar('toque') };
    $('#btSino').onclick = () => { SOM.tocar('toque'); $('#btSino .ponto')?.remove(); $('#btSino').setAttribute('aria-label', 'Avisos'); if (atual === 'inicio') document.dispatchEvent(new CustomEvent('sino')); else { SIS.pedeAviso = true; location.hash = '#inicio' } };
    document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => { irFoco = true }));
    setInterval(() => { if (!document.hidden && !document.documentElement.classList.contains('coberto')) poeira(1) }, 1400);
    setInterval(() => { if (!document.hidden) { pintaTempo(); document.dispatchEvent(new CustomEvent('tempo')) } }, 15000);
    addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.link').forEach(n => n.remove()) });
    // o rosto do jogador na barra: o sprite do Quarto (sistema/retratos.js), se carregou
    // a foto de perfil será a que o jogador escolher; até lá, o ícone padrão de perfil (pedido do dono, 20/12)
    pintaRosto();
    (SIS.aoMontar || []).forEach(f => f());
    vai(location.hash.slice(1) || 'inicio', true);
    PONTE.pronto(); if (!SIS.naJanela && !(navigator.deviceMemory < 3) && !(navigator.connection && navigator.connection.saveData)) { pfDepois(3500); setTimeout(() => sossego(['status', 'inventario', 'arcanos', 'corporacoes', 'torres'].filter(k => !(PONTE.d.ocultas || []).includes(k))), 4500) }   // aparelho com pouca memória só guarda a página quando o menu da foto abre
  }

  // celular sem rolar para baixo (pedido do dono, 21/12): as partes de uma tela viram páginas lado a lado,
  // com abas no alto e losangos no pé. No computador nada muda (o trilho é display:contents).
  // defs: [[elemento, 'Nome', { aviso: true, ordem: n }], ...]  — ordem = posição no celular
  function paginas(tela, defs) {
    const cel = matchMedia('(max-width:760px)');
    const ordem = defs.map((d, k) => (d[2] && d[2].ordem !== undefined) ? d[2].ordem : k);
    const vis = defs.map((d, k) => k).sort((a, b) => ordem[a] - ordem[b]);   // índices na ordem do celular
    const ab = document.createElement('div'); ab.className = 'pg-abas';
    ab.innerHTML = vis.map(k => { const [, nome, o = {}] = defs[k]; return `<button type="button" data-k="${k}">${nome}${o.aviso ? '<b class="pg-aviso" aria-hidden="true"></b><span class="so-leitor">, com aviso</span>' : ''}</button>` }).join('');
    const tr = document.createElement('div'); tr.className = 'pg-trilho';
    const pt = document.createElement('div'); pt.className = 'pg-pontos'; pt.setAttribute('aria-hidden', 'true'); pt.innerHTML = '<i></i>'.repeat(defs.length);
    const pgs = defs.map(d => d[0]);
    const noDom = [...tela.children];
    pgs.slice().sort((a, b) => noDom.indexOf(a) - noDom.indexOf(b))[0].before(tr);
    tr.before(ab); tr.after(pt);
    pgs.slice().sort((a, b) => noDom.indexOf(a) - noDom.indexOf(b)).forEach(g => tr.append(g));   // a ordem do DOM fica (computador igual)
    pgs.forEach((g, k) => { g.classList.add('pg'); g.style.setProperty('--pg-ordem', ordem[k]); if (!g.id) g.id = 'pg-' + tela.id + '-' + k });
    const abas = [...ab.children], pts = [...pt.children];
    abas.forEach(a => { const k = +a.dataset.k; a.id = 'aba-' + pgs[k].id; a.setAttribute('aria-controls', pgs[k].id) });
    let atual = 0;   // posição visual
    const marca = v => {
      atual = v; if (cel.matches) tela._pg = v; const k = vis[v], perde = pgs.some((g, n) => n !== k && g.contains(document.activeElement));
      abas.forEach((a, n) => { a.setAttribute('aria-selected', n === v); a.tabIndex = n === v ? 0 : -1 }); pts.forEach((p, n) => p.classList.toggle('on', n === v));
      pgs.forEach((g, n) => g.inert = cel.matches && n !== k);
      if (perde && cel.matches) abas[v].focus({ preventScroll: true });
    };
    let alvo = null; const solta = () => { alvo = null };   // tocou na aba: ignora as posições do caminho até chegar, senão o destaque pisca
    tr.addEventListener('pointerdown', solta, { passive: true }); tr.addEventListener('wheel', solta, { passive: true });
    const vai = (v, suave = true) => { alvo = v; setTimeout(() => { if (alvo === v) alvo = null }, 900); tr.scrollTo({ left: v * tr.clientWidth, behavior: suave && !calmo.matches ? 'smooth' : 'auto' }); marca(v) };
    abas.forEach((a, v) => { a.onclick = () => { SOM.tocar('troca', .6); vai(v) }; a.onkeydown = e => { const n = { ArrowRight: (v + 1) % abas.length, ArrowLeft: (v + abas.length - 1) % abas.length, Home: 0, End: abas.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); vai(n); abas[n].focus() } });
    let q = 0; const rola = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { if (!cel.matches) return; const v = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); if (alvo !== null) { if (v === alvo) alvo = null; return } if (v !== atual && abas[v]) marca(v) }) };
    tr.addEventListener('scroll', rola, { passive: true });
    const papeis = () => { const c = cel.matches; c ? ab.setAttribute('role', 'tablist') : ab.removeAttribute('role'); abas.forEach(a => c ? a.setAttribute('role', 'tab') : a.removeAttribute('role')); pgs.forEach(g => { if (g.dataset.lb0 === undefined) g.dataset.lb0 = g.getAttribute('aria-labelledby') || ''; if (c) { g.setAttribute('role', 'tabpanel'); g.setAttribute('aria-labelledby', 'aba-' + g.id) } else { if (g.getAttribute('role') === 'tabpanel') g.removeAttribute('role'); g.dataset.lb0 ? g.setAttribute('aria-labelledby', g.dataset.lb0) : g.removeAttribute('aria-labelledby') } }); if (!c) tr.scrollLeft = 0; marca(c ? atual : 0) };
    // celular baixo (ex.: 360×640): a página que não couber encolhe inteira, sem cortar nem rolar
    // encaixe: encolhe a página até a altura que aparece na tela caber. Mede de novo a cada volta (offsetHeight × zoom; ignora a animação de entrada), porque
    // o que depende da largura (espaços quadrados) cresce quando a página encolhe; --z deixa os alvos com 44 px.
    let jaMedida = ''; const medida = () => [tr.clientHeight, tr.clientWidth, cel.matches, ...pgs.map(g => g.offsetHeight + '.' + g.scrollHeight)].join();   // nada mudou desde o último encaixe: não refaz a conta (ela remonta a página até 5 vezes)
    const encaixa = () => { if (medida() === jaMedida) return; encaixaJa(); jaMedida = medida() };
    const encaixaJa = () => {
      pgs.forEach(g => { g.style.zoom = ''; g.style.removeProperty('--z'); g.classList.remove('aperta'); g.style.maxHeight = '' }); if (!cel.matches) return; const h = tr.clientHeight;
      // todas as páginas são lidas juntas e escritas juntas a cada volta: medir e escrever uma por uma refazia a tela inteira a cada passo
      const L = pgs.map(g => { const cs = getComputedStyle(g); return { g, mg: parseFloat(cs.marginTop) + parseFloat(cs.marginBottom), alt: g.offsetHeight, z: 1 } });
      L.forEach(x => { x.k = [tela.className.split(' ')[1], x.g.id || pgs.indexOf(x.g), x.alt, h, tr.clientWidth].join(); x.lembra = ENCAIXES.get(x.k) });
      let falta = L;
      for (let k = 0; k < 5 && falta.length; k++) {
        falta = falta.filter(x => { const vis = (x.alt + x.mg) * x.z; if (vis <= h + 1) return false; x.nz = k === 0 && x.lembra || Math.max(.8, x.z * (h - 2) / vis); return true });
        falta.forEach(x => { x.z = x.nz; x.g.style.zoom = x.z.toFixed(3); x.g.style.setProperty('--z', x.z.toFixed(3)) });
        falta = falta.filter(x => x.z > .8); falta.forEach(x => { x.alt = x.g.offsetHeight });
      }
      L.forEach(x => { if (x.z < 1) { ENCAIXES.size > 200 && ENCAIXES.clear(); ENCAIXES.set(x.k, x.z) } });
      const ap = L.filter(x => x.z === .8).filter(x => (x.g.offsetHeight + x.mg) * .8 > h + 6);
      ap.forEach(x => { x.g.classList.add('aperta'); x.g.style.maxHeight = Math.floor(h / x.z - x.mg) + 'px' });   // último recurso: tela baixíssima ou zoom de 200%
    };
    const ro = new ResizeObserver(() => requestAnimationFrame(encaixa)); ro.observe(tr); const tEnc = [60, 400, 900].map(t => setTimeout(encaixa, t)); addEventListener("resize", encaixa); pgs.forEach(g => ro.observe(g));   // de novo depois que a tela anterior sai; a página também: conteúdo que chega depois (grade, imagens) refaz o encaixe
    cel.addEventListener('change', papeis); atual = cel.matches && tela._pg || 0; papeis();
    tela.classList.add('com-paginas'); if (atual) tr.scrollTo({ left: atual * tr.clientWidth, behavior: 'instant' });   // a tela se refez: fica na mesma página
    return { vai, encaixa, solta: () => { cel.removeEventListener('change', papeis); tr.removeEventListener('scroll', rola); cancelAnimationFrame(q); ro.disconnect(); tEnc.forEach(clearTimeout); removeEventListener("resize", encaixa) } };
  }
  const PC = n => { const t = document.documentElement.dataset.tema === 'claro' ? 'claro' : 'escuro', u = `/v3/espera/${n}-${t}`; return `<picture><source type="image/avif" srcset="${u}.avif"><img src="${u}.webp" alt="" decoding="sync" draggable="false"></picture>` };
  // o mostrador do "Abrindo o Sistema", fechado e parado: a passagem de um lugar para outro
  const mostrador = () => `<span class="lk-m es-d" aria-hidden="true"><span class="es-c"></span><span class="es-a">${PC('aro')}</span><span class="es-l">${PC('luas')}</span><span class="es-i">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<span style="--k:${k}">${PC('lamina')}</span>`).join('')}</span><span class="es-e">${PC('engrenagem')}</span><span class="es-m">${PC('miolo')}</span><span class="es-b"></span></span>`;
  window.SIS = { mostrador, camada, perfil, pfPerto, cedo: CEDO, sossego, marca, refaz, ir, fora: url => { location.href = url }, desdobra, atual: () => atual, irFoco: () => { irFoco = true }, trocaTema, temaPref, inerte, paginas, $, calmo, fino, SOM, estoura, poeira, raios, ICONE, EST, fmtTempo, pintaTempo, ganhaTempo, toast, falha, abrir, fechar, telas: TELAS, vai, montar, cor };
})();

/* DEVO v3 — o Sistema: ícones, sons sintetizados (nada de arquivo) e faíscas */
window.SIS = (() => {
  const ICONE = {
    casa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 11 12 4l9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/></svg>',
    cartas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="6" width="11" height="15" rx="1.5" transform="rotate(-8 9 13.5)"/><rect x="9.5" y="3.5" width="11" height="15" rx="1.5" transform="rotate(8 15 11)"/></svg>',
    arcanos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.5l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L12 16.8l-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.5z"/></svg>',
    torres: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 21V8l-2-2V3h3v2h2V3h4v2h2V3h3v3l-2 2v13z"/><path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4"/></svg>',
    poco: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><ellipse cx="12" cy="13" rx="8" ry="3"/><path d="M4 13v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5"/><path d="M6 11V5h12v6M4.5 5h15"/></svg>',
    perfil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.4-6.5 8-6.5s7 2 8 6.5"/></svg>',
    sino: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>'
  };

  /* sons: o vidro que abre, o aviso grave, o tique do Tempo, a recompensa */
  let ac = null, ligado = true;
  const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch { ligado = false } } if (ac && ac.state === 'suspended') ac.resume(); return ac };
  const tom = (f, d, v = .12, tipo = 'sine', at = 0, desl = 0) => { if (!ligado) return; const a = ctx(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (desl) o.frequency.exponentialRampToValueAtTime(f * desl, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02) };
  const SOM = {
    abre() { tom(1760, .18, .07, 'sine'); tom(2637, .26, .05, 'sine', .05); tom(3520, .3, .025, 'triangle', .1) },
    aviso() { tom(110, .7, .22, 'triangle', 0, .5); tom(220, .5, .08, 'sawtooth', 0, .6); tom(1318, .35, .05, 'sine', .12) },
    toque() { tom(2093, .07, .06, 'square') },
    tique() { tom(3136, .03, .04, 'square') },
    premio() { [1318.5, 1661, 1975.5, 2637].forEach((f, i) => tom(f, .4, .06, 'triangle', i * .07)) },
    get ligado() { return ligado }, set ligado(v) { ligado = v }
  };

  /* faíscas: partículas finas que sobem de um ponto (premio) ou cruzam a tela (fundo) */
  const cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d'); let P = [], W = 0, H = 0, dpr = 1, rodando = false;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  function medir() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0) }
  function laco() {
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    P = P.filter(p => (p.v -= p.dv) > 0);
    for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += p.gr; p.vx *= .985; const a = Math.min(1, p.v);
      g.strokeStyle = `rgba(${p.c},${a})`; g.lineWidth = p.l; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * p.r, p.y - p.vy * p.r); g.stroke() }
    if (P.length) requestAnimationFrame(laco); else rodando = false }
  function solta() { if (!rodando) { rodando = true; requestAnimationFrame(laco) } }
  function estoura(x, y, n = 46, cor = '255,214,140') {
    if (calmo.matches) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 4.5;
      P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.6, gr: .06, v: 1, dv: .012 + Math.random() * .014, l: 1.2, r: 3, c: Math.random() < .3 ? '255,255,255' : cor }) }
    solta() }
  function poeira(n = 1) {
    if (calmo.matches) return;
    for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: H + 10, vx: (Math.random() - .5) * .3, vy: -.4 - Math.random() * .7, gr: 0, v: 1.6, dv: .004, l: 1, r: 6, c: Math.random() < .2 ? '255,59,92' : '143,227,255' });
    solta() }
  addEventListener('resize', medir);
  addEventListener('DOMContentLoaded', () => { document.body.append(cv); medir() });

  /* abrir uma janela com o fio de luz e o som */
  function abrir(el, som = 'abre') { el.hidden = false; el.classList.remove('abre'); void el.offsetWidth; el.classList.add('abre'); SOM[som] && SOM[som]() }
  function tempo(el, v) { el.style.setProperty('--v', v + '%'); if (!el.querySelector('b')) for (let i = 1; i < 12; i++) { const b = document.createElement('b'); b.style.left = (i * 100 / 12) + '%'; el.append(b) } }

  return { ICONE, SOM, estoura, poeira, abrir, tempo };
})();

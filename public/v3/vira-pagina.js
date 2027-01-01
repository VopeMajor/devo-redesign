/* DEVO v3 · a virada de página dos livros (agenda do telefone, Livro de Receitas, livro do Caminho Oculto).
   Uma folha só, presa na lombada, cortada em tiras que curvam como papel: a ponta sai primeiro e a lombada chega por último. Frente e verso são fotos
   do próprio livro (antes e depois da troca), então nenhuma arte muda. O dedo leva a folha; soltar no começo devolve. Com "reduzir movimento", só troca. */
window.VIRA = (() => {
  const calmo = matchMedia('(prefers-reduced-motion:reduce)'), lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = t => t * t * (3 - 2 * t), LEVA = .42;
  let atual = null, nb = null;

  /* papel: um roçar que cresce e o estalo leve da folha pousando */
  function papel(v = 1) {
    const c = window.SIS && SIS.SOM.ligado ? SIS.SOM.ctx() : null; if (!c || c.state !== 'running') return;
    if (!nb) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
    for (const [t0, dur, vol, f0, f1] of [[0, .34, .06, 2200, 4600], [.4, .09, .045, 1500, 700]]) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0; s.buffer = nb; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + dur * .45); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * .5); s.stop(t + dur + .03) }
  }
  const el = (cls, css = '', em) => { const n = document.createElement('div'); n.className = cls; n.style.cssText = css; em && em.append(n); return n };
  function foto(livro, apara) {
    const c = livro.cloneNode(true), w = livro.offsetWidth, h = livro.offsetHeight; if (apara) apara(c, livro);
    c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    Object.assign(c.style, { position: 'absolute', margin: 0, inset: 'auto', width: w + 'px', height: h + 'px', maxWidth: 'none', maxHeight: 'none', transform: 'none', filter: 'none', animation: 'none', transition: 'none', opacity: 1 }); return { c, w, h };
  }
  /* um pedaço da foto: a janela [x, x + w] × [y, y + h] do livro */
  const pedaco = (f, x, y, w, h, some) => { const d = el('vp-ped', `width:${w}px;height:${h}px`), c = f.c.cloneNode(true); if (some) c.querySelectorAll(some).forEach(n => n.replaceChildren()); c.style.left = -x + 'px'; c.style.top = -y + 'px'; d.append(c); return d };

  /* o: { livro, dentro (a folha vira por dentro dele, debaixo das setas), regiao() → [x0, y0, x1, y1] em px do livro, d: 1|-1, uma (página única), lombada (px cobertos pela fita), capa (couro: abre sem dobrar), avesso (página única: o verso é a própria folha vista por trás, sem o que este seletor marca), tinta (cor da sombra), papel (cor da dobra, na página única), lados (seletores do que só aparece à esquerda e à direita, para a cópia ficar leve), apara, corta, tiras, troca(), fim() }
     A cena é sempre "para a frente", de A (folha aberta à direita) a B (folha pousada à esquerda); voltar toca a mesma cena ao contrário. */
  function prepara(o) {
    if (atual) atual.acaba(); const { livro, d } = o, mede = () => ({ f: foto(livro, o.apara), r: o.regiao(), l: livro.offsetLeft, t: livro.offsetTop, b: livro.getBoundingClientRect() });
    const velho = mede(); o.troca(); const novo = mede(), [A, B] = d > 0 ? [velho, novo] : [novo, velho];
    const [x0, y0, x1, y1] = B.r, H = y1 - y0, eixo = o.uma ? x0 : (x0 + x1) / 2, W = x1 - eixo, N = o.tiras || (o.capa && !o.uma ? 8 : o.uma ? 6 : 8), lb = !o.uma && o.lombada || 0, sw = (W - lb) / N, vivo = o.capa, leva = vivo ? .05 : o.uma ? .24 : LEVA, [E, D] = o.uma ? [] : o.lados || [];   // lb: a fita no meio do livro fica de fora da folha
    /* a ponta da folha vem para perto e cresce: em tela baixa o olho se afasta, para ela não sair da tela */
    const vao = Math.max(0, Math.min(B.b.top, innerHeight - B.b.bottom) - 8) / (B.b.height || 1), longe = Math.max(4.2, Math.min(16, 1 + .5 / (vao || .01))), tinta = o.tinta || '26,13,8';
    const palco = el('vp', `left:${o.dentro ? 0 : B.l}px;top:${o.dentro ? 0 : B.t}px;width:${B.f.w}px;height:${B.f.h}px;${o.corta ? `clip-path:${o.corta}` : ''}`), g = el('vp-g', '', palco), poe = (n, x, y) => { n.style.left = x + 'px'; n.style.top = y + 'px'; g.append(n); return n }; palco.setAttribute('aria-hidden', 'true'); palco.inert = true;
    if (o.uma) poe(pedaco(B.f, x0, y0, x1 - x0, H), x0, y0); else { if (!vivo) poe(pedaco(A.f, x0, y0, eixo - x0, H, D), x0, y0); poe(pedaco(B.f, eixo, y0, W, H, E), eixo, y0) }
    const somD = poe(el('vp-som d', `width:${W}px;height:${H}px`), eixo, y0), somE = o.uma || vivo ? null : poe(el('vp-som e', `width:${eixo - x0}px;height:${H}px`), x0, y0);
    const cena = el('vp-cena', `left:${eixo}px;top:${y0}px;width:${W}px;height:${H}px;perspective:${Math.round(W * longe)}px`, g), T = []; let pai = cena; const luz = f => ['270deg', '90deg'].map(r => el('vp-luz', `background:linear-gradient(${r},rgba(${tinta},0),rgb(${tinta}))`, f));   // duas rampas prontas por face: só a força muda, o papel não é repintado
    /* o miolo da folha: o mesmo contorno, inteiriço, por baixo das tiras. Onde o navegador perde um pedaço de tira quase de perfil, aparece papel, e não o que está atrás */
    const miolo = o.uma && !vivo ? el('vp-miolo', `left:${-W * 2}px;top:${-H}px;width:${W * 4}px;height:${H * 3}px;background:${o.verso ? `linear-gradient(rgba(${tinta},.3),rgba(${tinta},.3)),url(${o.verso[0]}) ${W / 2}px 0/${W}px ${H}px` : `rgb(${o.papel || '196,170,124'})`}`, cena) : null;
    const contorno = A => { const P = W * longe, r = [[lb, 0]]; for (const a of A) { const [x, z] = r[r.length - 1], q = a * Math.PI / 180; r.push([x + sw * Math.cos(q), z + sw * Math.sin(q)]) } const m = r.map(([x, z]) => { const k = P / (P - z); return [W / 2 + (x - W / 2) * k + W * 2, H * .42 * (1 - k) + H, H * (.42 + .58 * k) + H].map(v => v.toFixed(1)) }); return m.slice(1).map((b, i) => { const a = m[i], [e, d] = +a[0] < +b[0] ? [a, b] : [b, a]; return `M${e[0]} ${e[1]}L${d[0]} ${d[1]}L${d[0]} ${d[2]}L${e[0]} ${e[2]}Z` }).join('') };
    for (let i = 0; i < N; i++) {
      const t = el('vp-t', `width:${sw}px;height:${H}px;left:${i ? sw : lb}px${i ? '' : `;transform-origin:${-lb}px 50%`}`, pai), ga = i ? 2 : 0, gb = i < N - 1 ? 2 : 0, lg = sw + ga + gb, fr = el('vp-f', `width:${lg}px;height:${H}px;left:${-ga}px`, t), vs = el('vp-f vp-v', `width:${lg}px;height:${H}px;left:${-ga}px`, t);   // as tiras se cobrem por 2 px, para a emenda não aparecer
      if (vivo) { const e = pedaco(A.f, 0, 0, A.f.w, A.f.h); e.style.cssText += `;transform-origin:0 0;transform:translateX(${ga - i * sw}px) scale(${W / A.f.w},${H / A.f.h})`; fr.append(e) } else fr.append(pedaco(A.f, eixo + lb + i * sw - ga, y0, lg, H, E));
      if (o.uma && o.avesso && !vivo) { const e = pedaco(A.f, eixo + lb + i * sw - ga, y0, lg, H, o.avesso); e.style.transform = 'scaleX(-1)'; vs.append(e) } else if (o.uma) vs.classList.add('papel'); else vs.append(pedaco(B.f, eixo - lb - (i + 1) * sw - gb, y0, lg, H, D)); if (o.uma && o.verso) { const [img, a, b, c, e] = o.verso, lw = W / (c - a), lh = H / (e - b); vs.style.background = `url(${img}) ${-(a * lw + (N - i - 1) * sw - gb)}px ${-b * lh}px/${lw}px ${lh}px`; }
      if (vivo) { vs.style.transform = 'translateZ(-5px) rotateY(180deg)'; if (i === N - 1) el('vp-lado', `left:${sw}px;height:${H}px`, t) }   // a grossura do couro
      T.push({ t, k: o.uma && !vivo && i ? el('vp-dobra', `height:${H}px;background:rgb(${o.papel || '196,170,124'})`, t) : null, a: luz(fr), b: luz(vs) }); pai = t;
    }
    if (lb) poe(pedaco(A.f, eixo - lb, y0, lb * 2, H), eixo - lb, y0);
    (o.dentro ? livro : livro.parentNode).append(palco); if (vivo) livro.style.opacity = 0;
    const cw = A.f.w / W, ch = A.f.h / H;   // a capa é menor que o livro aberto: ele cresce enquanto ela abre
    function poeP(p) {
const ang = u => 180 * suave(lim(p * (1 + leva) - leva * (1 - u))), luzA = a => .5 * (1 - Math.cos(Math.min(a, 90) * Math.PI / 180)), luzB = a => .4 * Math.sin(a * Math.PI / 180), tom = (l, v, w) => { l[0].style.opacity = v.toFixed(3); l[1].style.opacity = w.toFixed(3) };
      if (miolo) miolo.style.clipPath = `path('${contorno(T.map((x, i) => ang((i + .5) / N)))}')`; let ant = 0; T.forEach((x, i) => { const a = ang((i + .5) / N), e = ang(i / N), f = ang((i + 1) / N); x.t.style.transform = `rotateY(${(-(a - ant)).toFixed(2)}deg)`; if (x.k) { const d = ant <= 90 && a > 90; x.k.style.opacity = d ? 1 : 0; if (d) x.k.style.transform = `rotateY(${a.toFixed(1)}deg) translateZ(1px)` } ant = a; if (a < 100) tom(x.a, luzA(e), luzA(f)); if (a > 80) tom(x.b, luzB(f), luzB(e)) });   // a luz corre de uma tira para a outra, sem degraus
      const m = Math.sin(Math.PI * lim(p)); somD.style.opacity = (.55 * (1 - p) * lim(p * 12)).toFixed(3); if (somE) somE.style.opacity = (p > .45 ? .6 * m : 0).toFixed(3); if (o.uma) cena.style.opacity = (1 - lim((p - .58) / .14)).toFixed(3);   // na página única, a folha some depois da lombada
      if (vivo) { const q = suave(lim(p * 1.15)), sx = cw + (1 - cw) * q, sy = ch + (1 - ch) * q, x = (A.b.left - B.b.left - eixo * cw) * (1 - q), y = (A.b.top - B.b.top - y0 * ch) * (1 - q); g.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})` }
    }
    let p = d > 0 ? 0 : 1, raf = 0, feito = false, decidiu = false; const dir = v => d > 0 ? v : 1 - v; poeP(p);
    const eu = { poe(v) { p = dir(lim(v)); poeP(p) }, get feito() { return feito }, acaba() { if (feito) return; feito = true; if (!decidiu) eu.volta = true;  cancelAnimationFrame(raf); palco.remove(); if (vivo) livro.style.opacity = ''; if (atual === eu) atual = null; if (eu.volta && o.desfaz) o.desfaz(); o.fim && o.fim(!eu.volta) },
      toca(ate = 1, ms = o.ms || 760) { if (feito) return; decidiu = true; const de = p, para = dir(ate), t0 = performance.now(), dur = Math.max(160, ms * Math.abs(para - de)), solto = de !== dir(0); eu.volta = ate === 0; cancelAnimationFrame(raf); const q = () => { const t = lim((performance.now() - t0) / dur); p = de + (para - de) * (solto ? 1 - (1 - t) ** 2 : t); poeP(p); t < 1 ? raf = requestAnimationFrame(q) : eu.acaba() }; q() } };
    return atual = eu;
  }
  function vira(o) { if (calmo.matches || !o.livro.offsetWidth) { papel(); o.troca(); o.fim && o.fim(true); return null } const c = prepara(o); papel(); c.toca(); return c }

  /* o dedo leva a folha. cena(d) devolve as opções de vira (com `desfaz`) ou nada, se não há página daquele lado */
  function arrasta(alvo, cena) {
    let x = null, y = 0, id = 0, c = null, d = 0, w = 1, t0 = 0, calou = 0; alvo.style.touchAction = 'pan-y pinch-zoom'; alvo.style.userSelect = alvo.style.webkitUserSelect = 'none';
    alvo.addEventListener('pointerdown', e => { if (!e.isPrimary) { const k = c; c = null; x = null; if (k) { calou = performance.now(); k.toca(0, 300) } return }   // segundo dedo: é para ampliar, a folha volta
      if (e.button || c) return; x = e.clientX; y = e.clientY; id = e.pointerId; t0 = performance.now() });
    alvo.addEventListener('pointermove', e => {
      if (x === null || e.pointerId !== id) return; if (c ? c.feito : !e.buttons) { c = null; x = null; return } const dx = e.clientX - x, dy = e.clientY - y;
      if (!c) { if (Math.abs(dx) < 9) return; if (Math.abs(dx) < Math.abs(dy) * 1.4) { x = null; return } d = dx < 0 ? 1 : -1; if (atual) atual.acaba(); const o = cena(d); if (!o) { x = null; return } w = o.livro.getBoundingClientRect().width * (o.uma ? .95 : .8); if (calmo.matches) { papel(.8); o.troca(); o.fim && o.fim(true); calou = performance.now(); x = null; return } c = prepara(o); papel(.8); try { alvo.setPointerCapture(id) } catch {} }
      c.poe(lim(-dx * d / w, 0, .96));
    });
    const solta = e => { if (e.pointerId !== id) return; const k = c, dx = e.clientX - x; x = null; if (!k) return; c = null; calou = performance.now(); const v = -dx * d / w, rapido = performance.now() - t0 < 320 && v > .06; k.toca(e.type === 'pointerup' && (v > .3 || rapido) ? 1 : 0, 560) };
    alvo.addEventListener('pointerup', solta); alvo.addEventListener('pointercancel', solta);
    alvo.addEventListener('click', e => { if (performance.now() - calou < 350) { e.preventDefault(); e.stopPropagation() } }, true); alvo.addEventListener('dragstart', e => e.preventDefault());
  }
  addEventListener('resize', () => atual && atual.acaba());
  return { vira, arrasta, papel, acaba: () => atual && atual.acaba(), get virando() { return !!atual } };
})();

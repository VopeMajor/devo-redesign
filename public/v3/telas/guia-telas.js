/* O guia dos quadradinhos: na primeira visita ao Início, o botão "Todas as telas" se abre e mostra o que mora ali, com o cadeado
   nas que ainda estão trancadas. Uma vez por conta (APRESENTA.anota('guia')),
   e só conta como visto quando a pessoa responde ao guia: abrir o painel sozinha não o gasta. Depois disso o desenho do botão só dá uma volta de vez em
   quando, até a pessoa abrir o painel pela primeira vez.
   Para a equipe rever: /v3?guia */
(function () {
  if (!window.DESK) return;   // dentro de uma janela ao lado não há esse botão
  const { SOM, ICONE, calmo } = SIS, q = new URLSearchParams(location.search), prova = q.has('guia'), CHAVE = 'guia', ABRIU = 'devo-guia-abriu:' + (window.DE_QUEM || '');
  // o que não aparece no Início, na ordem em que sai do botão: três perto, cinco longe
  const PERTO = ['votos', 'calendario', 'trocas'], LONGE = ['corporacoes', 'igreja', 'torres', 'salao', 'jogos'], RESERVA = ['inventario', 'pulso', 'ajustes'];
  const NO_INICIO = ['status', 'cartas', 'arcanos', 'poco', 'casa', 'mensagens', 'conflito', 'ranking'];
  const CURTO = { votos: 'Deadly Votes', trocas: 'Trocas', salao: 'Salão', jogos: 'Jogos' };
  let G = null, feito = false, tm = 0;
  const botao = () => [document.querySelector('.t-inicio #inTudo'), document.querySelector('#btTudo')].find(b => b && b.getBoundingClientRect().width && getComputedStyle(b).visibility !== 'hidden');
  const jaAbriu = () => { try { return localStorage.getItem(ABRIU) === '1' } catch { return false } };
  const chama = () => document.body.classList.toggle('gt-chama', !jaAbriu() && !G);

  /* ---------- quando entra: Início à vista, nada por cima, ninguém no meio de um toque ---------- */
  const livre = () => {
    if (document.hidden || SIS.segura || SIS.atual() !== 'inicio' || SIS.temAnuncioNovo?.() || document.documentElement.classList.contains('coberto')) return false;
    if (document.querySelector('.veu,.t-inicio.antes,.intro,.link,.painel-sis,.dk-m,.apr,dialog[open]')) return false;
    const a = document.querySelector('.t-inicio #abaNav'); return !a || !a.offsetWidth || a.getAttribute('aria-selected') === 'true';
  };
  SIS.aoMontar.push(() => agenda());
  function agenda() {
    clearTimeout(tm); chama(); if (feito || !prova && (q.has('semaviso') || APRESENTA.visto(CHAVE))) return;
    let calma = 0; (function ronda() { tm = setTimeout(() => { calma = livre() ? calma + 1 : 0; if (calma >= 4 && botao()) mostra(botao()); else ronda() }, 450) })();   // quase dois segundos de sossego: qualquer aviso do Sistema passa na frente
  }

  function mostra(alvo) {
    if (G) return; feito = true;
    const vis = DESK.lista(), DE = Object.fromEntries(vis.map(x => [x.k, x])), n = vis.filter(x => !NO_INICIO.includes(x.k)).length;
    const pega = (l, m) => { const o = l.filter(k => DE[k]); while (o.length < m) { const r = RESERVA.find(k => DE[k] && !usadas.has(k) && !o.includes(k)); if (!r) break; o.push(r) } o.forEach(k => usadas.add(k)); return o }, usadas = new Set();
    const aneis = [pega(PERTO, 3), pega(LONGE, 5)], presas = aneis.flat().some(k => DE[k].presa) || vis.some(x => x.presa && !NO_INICIO.includes(x.k));
    const v = document.createElement('div'); v.className = 'veu gt' + (calmo.matches ? ' quieta' : ''); v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-labelledby', 'gtT'); v.setAttribute('aria-describedby', 'gtD');
    let i = 0;
    const md = k => { const x = DE[k], j = i++; return `<button type="button" class="gt-m${x.presa ? ' presa' : ''}" data-k="${k}" style="--i:${j}" aria-label="${x.nome}${x.presa ? ', trancada' : ''}"><span class="gt-c" aria-hidden="true"><i>${ICONE[k]}</i>${x.presa ? '<img src="/v3/img-carta/cadeado.webp" alt="">' : ''}</span><b aria-hidden="true">${CURTO[k] || x.nome}</b></button>` };
    v.innerHTML = `<svg class="gt-arcos" aria-hidden="true"></svg>
<section class="gt-j sis-janela" data-sem-desdobra>${CD.LUZ}<h2 id="gtT">Há mais telas aqui</h2><div class="sis-div" aria-hidden="true"></div>
<p id="gtD">Estes quadradinhos abrem mais ${n} telas.${presas ? ' <span>Toque num cadeado para ver o que falta.</span>' : ''}</p>
<div class="botoes"><button type="button" class="bt" id="gtN"><span>Depois</span></button><button type="button" class="bt sim" id="gtS"><span>Ver todas</span></button></div></section>
<div class="gt-ms">${aneis.flat().map(md).join('')}</div>
<button type="button" class="gt-alvo" aria-label="Todas as telas"><span aria-hidden="true">${ICONE.grade}</span></button>`;
    document.body.append(v); SIS.inerte(true);
    const J = v.querySelector('.gt-j'), A = v.querySelector('.gt-alvo'), S = v.querySelector('.gt-arcos'), M = [...v.querySelectorAll('.gt-m')], t0 = performance.now(), cedo = () => performance.now() - t0 < 700;
    G = { v, solta: SIS.camada(() => fecha()) }; chama();

    /* o leque: um quarto de volta em volta do botão, para o lado que tem espaço */
    function arruma() {
      if (!botao()) return; const r = botao().getBoundingClientRect(), W = innerWidth, H = innerHeight, x = r.left + r.width / 2, y = r.top + (r.width > 60 ? Math.min(r.height, r.width) : r.height) / 2, esq = x > W / 2, pe = H > W && W <= 900, barra = 58;
      v.classList.toggle('justo', pe && H < 620); const capH = J.offsetHeight; let tam = pe ? 50 : H < 520 ? 46 : 62;
      let R = pe ? Math.min(240, x - 44, y - barra - capH - 46) : Math.min(H < 520 ? 260 : 330, y - barra - tam / 2); R = Math.max(R, 138); if (R < 175) tam = 40;
      const r1 = R * (pe ? .55 : .53); v.classList.toggle('mudo', R < 172); v.classList.toggle('miudo', R < 215); v.style.setProperty('--x', x + 'px'); v.style.setProperty('--y', y + 'px'); v.style.setProperty('--t', tam + 'px'); v.style.setProperty('--r', R + 'px');
      let m = 0; aneis.forEach((l, a) => l.forEach((_, k) => { const g = (l.length > 1 ? k / (l.length - 1) : .5) * Math.PI / 2, d = a ? R : r1, dx = Math.cos(g) * d * (esq ? -1 : 1), dy = Math.min(-Math.sin(g) * d, H - y - tam / 2 - (R < 172 ? 4 : R < 215 ? 20 : 30)), e = M[m++]; e.style.setProperty('--dx', dx.toFixed(1) + 'px'); e.style.setProperty('--dy', dy.toFixed(1) + 'px') }));
      // os aros do Sistema: dois fios que passam pelos medalhões, com a régua de marcas do lado de fora
      const s = esq ? -1 : 1, p = (d, g) => [(x + s * Math.cos(g) * d).toFixed(1), (y - Math.sin(g) * d).toFixed(1)], arco = (d, a, b) => `M${p(d, a)}A${d} ${d} 0 0 ${esq ? 1 : 0} ${p(d, b)}`; let marcas = '';
      for (let k = 0; k <= 60; k++) { const g = -.12 + k / 60 * (Math.PI / 2 + .24), l = k % 5 ? 5 : 12; marcas += `M${p(R + tam * .8, g)}L${p(R + tam * .8 + l, g)}` }
      S.setAttribute('viewBox', `0 0 ${W} ${H}`); S.innerHTML = `<path class="a" pathLength="1" d="${arco(r1, -.2, Math.PI / 2 + .2)}"/><path class="b" pathLength="1" d="${arco(R, -.14, Math.PI / 2 + .14)}"/><path class="c" d="${arco((r1 + R) / 2, -.1, Math.PI / 2 + .1)}"/><path class="m" d="${marcas}"/>`;
      if (pe) { const w = J.offsetWidth; J.style.left = Math.max(12, Math.min(W - w - 12, (W - w) / 2)) + 'px'; J.style.top = Math.max(barra, y - R - tam / 2 - capH - 20) + 'px' }
      else { const w = J.offsetWidth, z = x + s * (R + tam * .8 + 44); J.style.left = Math.max(12, Math.min(W - w - 12, esq ? z - w : z)) + 'px'; J.style.top = Math.max(barra, Math.min(H - capH - 14, y - R * .62 - capH / 2)) + 'px' }
    }
    arruma(); addEventListener('resize', arruma); G.fim = () => removeEventListener('resize', arruma);
    requestAnimationFrame(() => v.classList.add('on')); SOM.tocar('desce', .6);
    if (!calmo.matches) { G.t1 = setTimeout(() => { if (!G) return; const r = A.getBoundingClientRect(); SOM.tocar('abre', .7); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 26) }, 620); if (presas) G.t2 = setTimeout(() => G && SOM.tocar('passa', .5), 1650) }
    J.tabIndex = -1; J.focus({ preventScroll: true });

    function some(volta) {
      if (!G || G.v !== v) return false; const g = G; G = null; if (!prova) APRESENTA.anota(CHAVE); clearTimeout(g.t1); clearTimeout(g.t2); g.fim(); g.solta(); SIS.inerte(false); v.inert = true; v.classList.remove('veu'); v.classList.add('sai'); if (!volta) v.classList.add('ja');
      setTimeout(() => v.remove(), calmo.matches ? 0 : volta ? 620 : 240); chama(); return true;
    }
    function fecha() { if (!some(true)) return; SOM.tocar('fecha', .7); const b = botao(); b && b.focus({ preventScroll: true }) }
    const todas = () => { if (cedo() || !some(false)) return; SOM.tocar('toque'); DESK.painel(botao(), true) };
    A.onclick = v.querySelector('#gtS').onclick = todas; v.querySelector('#gtN').onclick = () => cedo() || fecha();
    M.forEach(m => { m.onclick = () => { if (cedo() || !some(false)) return; SOM.tocar('link', .7); DESK.vaiTela(m.dataset.k) } });
    v.onclick = e => { if (!cedo() && (e.target === v || e.target.closest('.gt-arcos') || e.target.classList.contains('gt-ms'))) fecha() };
    v.onkeydown = e => {
      if (e.repeat && ['Enter', ' '].includes(e.key)) { e.preventDefault(); return }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(); return }
      if (e.key !== 'Tab') return; const f = [...v.querySelectorAll('button')], k = f.indexOf(document.activeElement); e.preventDefault(); f[(k < 0 ? (e.shiftKey ? f.length - 1 : 0) : k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    };
    new MutationObserver((_, o) => { if (v.isConnected) return; o.disconnect(); if (G && G.v === v) { clearTimeout(G.t1); clearTimeout(G.t2); G.fim(); G = null; feito = false; chama() } }).observe(document.body, { childList: true });   // a tela mudou por baixo e levou o véu
  }
  /** o painel foi aberto: ninguém mais precisa ser chamado */
  SIS.guiaAbriu = () => { try { localStorage.setItem(ABRIU, '1') } catch {} clearTimeout(tm); chama() };
  if (SIS.atual()) agenda();
})();

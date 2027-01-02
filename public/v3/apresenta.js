/* DEVO v3 · a apresentação de um personagem: quando a primeira conversa com ele termina, a figura entra inteira, com o nome
   e o que já se sabe dele. Uma vez por conta (player_prefs.apresentados; sem o banco novo, vale o que o aparelho lembra).
   APRESENTA.mostra(quem, { titulo }) → promessa que termina quando a pessoa segue. Serve ao Sistema e às cenas em pixel. */
window.APRESENTA = (() => {
  // nomes e papéis: lib/devo/npcs.ts (ELENCO_INFO), a cena do Simon e a da Catedral. busto: ainda não há desenho de corpo inteiro
  const G = {
    galo: { nome: 'Galo', titulo: 'Anfitrião do Arcano do Imperador', cor: '#b23a2c', busto: true, larg: .957 },
    simon: { nome: 'Simon', titulo: 'O carteiro', cor: '#b48a3e', larg: .281 },
    erick: { nome: 'Erick Zorak', titulo: 'Bispo da Catedral de Damasco', cor: '#8f8796', larg: .35, arq: 'erick-inteiro2' },
    javali: { nome: 'Javali', titulo: 'Anfitrião do Arcano da Fortuna', cor: '#c98a22', busto: true, larg: 1.07 },
    rato: { nome: 'Rato', titulo: 'Anfitrião do Arcano do Carro', cor: '#9c3040', busto: true, mao: true, larg: 1.17 },
    coruja: { nome: 'Coruja', titulo: 'Guardiã das Cartas', cor: '#8c5a38', busto: true, larg: 1.11 },
    melissa: { nome: 'Melissa', titulo: 'Companhia de Despertados', cor: '#2457ff', larg: .491 },
    xisto: { nome: 'Vico Xisto', titulo: 'Associado da Companhia de Despertados', cor: '#2f4f9a', larg: .247 },
    herdeiro: { nome: 'Herdeiro', titulo: 'Líder Dealer do Anfitrião do Carro', cor: '#94303c', arq: 'herdeiro3-corpo', larg: .374 },
    trevor: { nome: 'Trevor', titulo: 'O Deus Tubarão', cor: '#2a4a78', larg: .83 },
    cerise: { nome: 'Cerise do Espectro', titulo: 'A Última Filha dos Cintilantes', cor: '#b23a72', larg: .332 },
  };
  const arte = q => `/v3/gente/${G[q].arq || q + '-inteiro'}.webp`;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)');
  const CH = 'devo-apresentados', chave = () => CH + ':' + (window.DE_QUEM || '');
  const locais = () => { try { return JSON.parse(localStorage.getItem(chave()) || '[]') } catch { return [] } };
  const vistos = new Set([...(window.APRESENTADOS || []), ...locais()]);
  const ja = q => !G[q] || vistos.has(q) || locais().includes(q);
  function anota(q) {
    vistos.add(q); try { localStorage.setItem(chave(), JSON.stringify([...vistos])) } catch {}
    fetch('/api/conta', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'apresentado', quem: q }), keepalive: true }).catch(() => {});
  }
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // rasgos de buril: hachura irregular, desenhada uma vez por apresentação
  const hachura = (semente, w, h, n) => { let s = semente, d = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const y = i / n * h + r() * 5, x = r() * w * .35, l = w * (.35 + r() * .6), g = 1 + r() * 3.4; d += `M${x | 0} ${y.toFixed(1)}q${(l / 2) | 0} ${(-g - r() * 5).toFixed(1)} ${l | 0} ${(r() * 4 - 2).toFixed(1)}q${(-l / 2) | 0} ${(-r() * 2).toFixed(1)} ${-l | 0} ${(2 - r() * 2).toFixed(1)}z` } return d };
  // a borda da faixa: tinta puxada com pincel seco. Em cima e embaixo ela só ondula; nas pontas abre em cerdas
  const borda = (semente, w, h) => {
    let z = semente; const r = () => (z = (z * 16807) % 2147483647) / 2147483647, f = r() * 9;
    const onda = (x, k) => h * (.012 * Math.sin(x / w * 7 + f + k) + .007 * Math.sin(x / w * 23 + k * 3) + (r() - .5) * .006);
    let a = '', b = ''; for (let x = w * .03; x <= w * .965; x += w / 170) { a += `L${x.toFixed(1)} ${(h * .1 + onda(x, 0)).toFixed(1)}`; b = `L${x.toFixed(1)} ${(h * .9 + onda(x, 2)).toFixed(1)}` + b }
    const ponta = (x, lado) => { let d = ''; const n = 34; for (let i = 0; i <= n; i++) { const y = h * (.1 + .8 * (lado > 0 ? i / n : 1 - i / n)), l = w * (i % 2 ? .004 + r() * .012 : .012 + r() * r() * .075); d += `Q${(x + lado * l * .4).toFixed(1)} ${(y - lado * h * .004).toFixed(1)} ${(x + lado * l).toFixed(1)} ${y.toFixed(1)}` } return d };
    let fios = ''; for (let i = 0; i < 26; i++) { const y = h * (r() < .5 ? .055 + r() * .04 : .905 + r() * .04), x = r() * w * .8, l = w * (.06 + r() * .26), g = h * (.0015 + r() * .005); fios += `M${x.toFixed(0)} ${y.toFixed(1)}q${(l / 2).toFixed(0)} ${(-g * 2).toFixed(1)} ${l.toFixed(0)} 0q${(-l / 2).toFixed(0)} ${(g * 2).toFixed(1)} ${(-l).toFixed(0)} 0z` }
    return `M${w * .03} ${h * .1}${a}${ponta(w * .965, 1)}${b}${ponta(w * .03, -1)}Z${fios}`;
  };

  // a figura de meio corpo termina em pinceladas, não num corte: a mesma borda em cerdas vira o recorte
  const RASGO = (() => { let z = 2711; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; let d = 'M1000 0V1000H60'; for (let y = 1000; y > 0;) { const h = 5 + r() * 15, l = 14 + r() * r() * 120; d += `L${l | 0} ${(y - h * .3).toFixed(0)}L${(l * .9 + 34) | 0} ${(y - h).toFixed(0)}`; y -= h } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 1000' preserveAspectRatio='none'><path d='${d}V0Z'/></svg>`)}")` })();
  /* a figura chega antes: a conversa chama isto quando começa. Assim a apresentação entra junto com o fim, nunca atrasada */
  const PRONTAS = {}, INDO = new Set();
  function prepara(quem) { if (!G[quem] || ja(quem)) return; return PRONTAS[quem] ||= figura(quem) }
  function figura(quem) { const im = new Image(); im.src = arte(quem); const p = im.decode().then(() => im, () => { delete PRONTAS[quem]; return null }); return p }
  function mostra(quem, op = {}) {
    const g = G[quem]; if (!g || INDO.has(quem) || (!op.sempre && ja(quem))) return Promise.resolve(false);
    const titulo = op.titulo || g.titulo, nome = op.nome || g.nome, src = arte(quem);
    INDO.add(quem); const t0 = performance.now();
    return Promise.race([PRONTAS[quem] ||= figura(quem), new Promise(ok => setTimeout(() => ok(null), 1200))]).then(tem => {
      INDO.delete(quem);
      // sem a figura, ou se a espera foi longa e a pessoa já abriu outra coisa, fica para a próxima vez
      if (!tem || (performance.now() - t0 > 350 && document.querySelector('.veu,.apr,.conversa,.veu-q'))) return false;
      anota(quem);
      return new Promise(ok => abre(ok));
    });

    function abre(ok) {
      const antes = document.activeElement, V = document.createElement('div');
      V.className = 'apr' + (g.busto ? ' busto' : '') + (g.meio ? ' meio' : '') + (g.mao ? ' mao' : '') + (nome.length > 9 ? ' longo' : ''); V.style.setProperty('--c', g.cor); V.style.setProperty('--ar', g.larg); if (g.busto || g.meio) V.style.setProperty('--rasgo', RASGO);
      V.setAttribute('role', 'dialog'); V.setAttribute('aria-modal', 'true'); V.setAttribute('aria-label', `${nome}. ${titulo}`);
      const letras = [...nome].map((l, i) => `<i style="--i:${i}">${l === ' ' ? '&nbsp;' : esc(l)}</i>`).join('');
      V.innerHTML = `<div class="apr-ceu" aria-hidden="true"></div>
        <svg class="apr-faixa" viewBox="0 0 1600 700" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${borda(7919, 1600, 700)}"/><path class="h" d="${hachura(4211, 1600, 700, 64)}"/></svg>
        <div class="apr-aro" aria-hidden="true"></div>
        <p class="apr-eco" aria-hidden="true"><span>${esc(nome)}</span><span>${esc(nome)}</span></p>
        <div class="apr-fig" aria-hidden="true"><b class="s2"></b><b class="s1"></b><img src="${src}" alt=""></div>
        <div class="apr-placa"><svg viewBox="0 0 900 260" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${borda(1553, 900, 260)}"/><path class="h" d="${hachura(977, 900, 260, 30)}"/></svg>
          <div class="apr-tx"><h2 aria-hidden="true">${letras}</h2><p><span><svg viewBox="0 0 900 120" preserveAspectRatio="none" aria-hidden="true"><path d="${borda(3371, 900, 120)}"/></svg><b>${esc(titulo)}</b></span></p></div></div>
        <p class="so-leitor" role="status"></p>
        <button type="button" class="bt sim apr-ok"><span>Continuar</span></button>`;
      V.style.setProperty('--img', `url("${src}")`); document.body.append(V);
      const fora = [...document.body.children].filter(n => n !== V && !n.inert && n.tagName !== 'SCRIPT'); fora.forEach(n => { n.inert = true });
      const bt = V.querySelector('.apr-ok'), t0 = performance.now(); let saiu = false;
      V.querySelector('.so-leitor').textContent = `Você conheceu ${nome}. ${titulo}.`;
      requestAnimationFrame(() => V.classList.add('on')); SIS.SOM.tocar('desce', .7); setTimeout(() => { if (!saiu) SIS.SOM.tocar('premio', .55) }, calmo.matches ? 0 : 620);
      const solta = SIS.camada(sai);
      function sai() {
        if (saiu) return; saiu = true; solta(); document.removeEventListener('keydown', tk, true); V.classList.add('sai'); SIS.SOM.tocar('passa', .5);
        setTimeout(() => { V.remove(); fora.forEach(n => { n.inert = false }); if (antes && antes.isConnected) antes.focus({ preventScroll: true }); ok(true) }, calmo.matches ? 0 : 460);
      }
      const segue = () => { if (performance.now() - t0 > 700) sai() };   // o toque que fechou a conversa não fecha a apresentação
      function tk(e) { e.stopPropagation(); if (e.repeat) { e.preventDefault(); return } if (['Escape', 'Enter', ' ', 'e', 'E'].includes(e.key)) { e.preventDefault(); segue() } else if (e.key === 'Tab') { e.preventDefault(); bt.focus() } }
      document.addEventListener('keydown', tk, true); V.onclick = segue;
      bt.focus({ preventScroll: true });
    }
  }
  return { mostra, prepara, ja, G, anota, visto: q => vistos.has(q) || locais().includes(q) };   // anota/visto: também o guia dos quadradinhos ('guia')
})();

/* A neblina: a apresentação do Poço, na primeira visita. As falas são as do jogo (lib/devo/poco-neblina.ts, por PONTE.neblina);
   o Dracma é entregue pelo servidor, uma vez só (apresentacao.concluir), e a fala dele só avança depois que ele chega.
   O palco anda com a história: a rua se aproxima, a moeda cai na água, a figura sai da neblina e volta para ela. */
(function () {
  const { SOM, ICONE, calmo } = SIS, IT = '/images/poco/itens/', esc = t => PONTE.limpa(t);
  const ARTE = { rua: 'rua', poco: 'poco', figura: 'figura', mao: 'palma', partiu: 'poco' };
  // o que se joga no poço, por opção da primeira escolha
  const JOGA = { 1: IT + 'dracma-comum-128.webp', 4: IT + 'lixo-tampa-128.webp' }, TAMPA = '4';
  const img = n => `/v3/img-poco/neb-${n}${matchMedia('(max-width:760px),(max-height:520px)').matches ? '-m' : ''}.webp`;
  const NEVOA = '<div class="nb-nv" aria-hidden="true"><i></i><i></i><i></i></div>';

  /** abre a cena; `aoFim(recebeu)` diz se a moeda chegou. */
  SIS.neblina = function ({ moedas = [], podePular = false, aoFim }) {
    const NOS = PONTE.neblina(), quieto = calmo.matches || document.documentElement.classList.contains('foto');
    let n = 0, fila = null, lista = null, tm = 0, inteiro = true, palco = '', atual = null, moeda = '', recebeu = false, saindo = false, nasceu = 0, ult = 0;
    const T = new Set(), depois = (f, ms) => { const id = setTimeout(() => { T.delete(id); f() }, ms); T.add(id) };
    const S = CD.sobre({ cls: 'au-veu co-cham ch-veu nb-veu', trava: true, rotulo: 'A neblina: apresentação do Poço dos Milagres', foco: '#nbS', aoFechar: () => { clearInterval(tm); T.forEach(clearTimeout); ro.disconnect(); aoFim && aoFim(recebeu) },
      html: `<div class="nb-palco" id="nbP" aria-hidden="true"></div>${NEVOA}<div class="nb-item" id="nbI" aria-hidden="true"></div><button type="button" class="au-pula nb-som" id="nbV" aria-label="Som"></button><button type="button" class="au-pula" id="nbX">${podePular ? 'Pular' : 'Sair'}</button><section class="au-caixa sis-janela">${CD.LUZ}<div class="ch-mi" id="nbM"><p class="au-nome" id="nbN"></p><p class="au-fala" id="nbF" aria-live="polite"></p><p class="ch-erro" id="nbE" role="alert"></p><div class="ml-esc" id="nbO" role="group" aria-label="Sua resposta"></div></div><div class="au-pe"><button type="button" class="bt sim" id="nbS"><span>Continuar</span></button></div></section>` });
    const Q = s => S.J.querySelector(s), Cx = Q('.au-caixa'), P = Q('#nbP'), ro = new ResizeObserver(() => S.J.style.setProperty('--cxh', Cx.offsetHeight + 'px')); ro.observe(Cx);
    const tx = t => PONTE.cru(PONTE.texto(PONTE.cru(t))), especiais = moedas.filter(m => m.quantidade > 0 && m.key.startsWith('dracma_'));
    const mede = () => { const M = Q('#nbM'); M.scrollHeight > M.clientHeight + 2 ? M.tabIndex = 0 : M.removeAttribute('tabindex') };

    /* ---------- o palco ---------- */
    function vai(p) {
      if (p === palco) return; const arte = ARTE[p], mesma = atual && ARTE[palco] === arte; palco = p; S.J.dataset.palco = p; if (mesma) return;
      const q = document.createElement('div'), velho = atual; q.className = `nb-q ${arte}`;
      q.innerHTML = `<div class="nb-arte" style="background-image:url(${img(arte)})">${arte === 'poco' ? '<span class="brilho"></span><span class="ondas"><i></i><i></i><i></i></span>' : ''}</div>`; atual = q;
      // a arte entra pronta: enquanto baixa, a neblina cobre
      const im = new Image(); S.J.classList.add('densa'); let foi = false; const entra = () => { if (foi || atual !== q) return; foi = true; P.append(q); void q.offsetWidth; q.classList.add('vem'); S.J.classList.remove('densa'); P.querySelectorAll('.nb-q').forEach(v => { if (v !== q) { v.classList.add('sai'); depois(() => v.remove(), quieto ? 0 : 1500) } }) };
      im.onload = im.onerror = () => velho && !quieto ? depois(entra, 420) : entra(); im.src = img(arte); depois(entra, 4000);
      const px = NOS.slice(n + 1).find(x => x.palco && ARTE[x.palco] !== arte); if (px) new Image().src = img(ARTE[px.palco]);
    }
    // a caminhada: a cada fala na rua, o poço fica mais perto
    const anda = no => { S.J.dataset.passo = /^rua-\d$/.test(no.id) ? no.id.slice(4) : '' };
    function cai(src, tampa) {
      const O = atual && atual.querySelector('.ondas'); if (!O || quieto) return SOM.tocar('toque', .5, .6);
      const m = document.createElement('img'); m.className = 'cai'; m.src = src; m.alt = ''; O.parentNode.append(m); SOM.tocar('passa', .5);
      depois(() => { m.remove(); O.classList.remove('toca'); void O.offsetWidth; O.classList.add('toca'); SOM.tocar('toque', .55, tampa ? .9 : .6) }, 760);
    }

    /* ---------- as falas ---------- */
    const no = () => NOS[n], fala = () => fila ? fila.falas[0] : lista ? null : no().tipo === 'fala' ? no() : no().tipo === 'moeda' ? { quem: 'sistema', texto: no().texto } : null;
    const quem = f => f.quem === 'jogador' ? PONTE.cru(PONTE.d.nome) || 'Você' : f.quem === 'figura' ? '???' : '';
    function escreve(f) {
      const t = tx(f.texto), F = Q('#nbF'), nm = quem(f); Q('#nbN').textContent = nm; Cx.classList.toggle('narra', !nm); Cx.classList.toggle('figura', f.quem === 'figura'); Cx.classList.toggle('sis', f.quem === 'sistema');
      F.innerHTML = '<span class="so-leitor"></span><span aria-hidden="true"></span>'; F.firstChild.textContent = (nm ? nm + ': ' : '') + t; Q('#nbM').scrollTop = 0; clearInterval(tm);
      const poe = k => { F.lastChild.innerHTML = esc(t.slice(0, k)) + (k < t.length ? `<s>${esc(t.slice(k))}</s>` : '') }; poe(quieto ? t.length : 0); mede(); if (quieto) { inteiro = true; return }
      inteiro = false; let k = 0; const passo = f.quem === 'sistema' ? 4 : 2; tm = setInterval(() => { k += passo; poe(k); if (k >= t.length) { clearInterval(tm); inteiro = true } }, 48); escreve.tudo = () => { clearInterval(tm); inteiro = true; poe(t.length) };
    }
    const bt = (t, on = true) => { Q('#nbS span').textContent = t; Q('#nbS').setAttribute('aria-disabled', !on) };
    function pinta() {
      const x = no(), f = fala(), O = Q('#nbO'); O.innerHTML = ''; Q('#nbE').textContent = ''; if (x.palco && !fila) vai(x.palco); anda(x); Q('#nbI').classList.toggle('on', x.tipo === 'moeda' && moeda === 'ok');
      if (f) { const B = Q('#nbS'), veio = B.tabIndex < 0; B.tabIndex = 0; bt(n === NOS.length - 1 ? 'Fechar' : 'Continuar'); escreve(f); if (veio) B.focus({ preventScroll: true }); if (x.tipo === 'moeda' && moeda !== 'ok') pede(); return }
      // escolha: as opções da cena ou, na moeda especial, as que a pessoa tem no bolso
      clearInterval(tm); inteiro = true; Q('#nbN').textContent = 'Você'; Q('#nbF').textContent = ''; Cx.classList.remove('narra', 'figura', 'sis');
      O.innerHTML = lista ? especiais.map((m, i) => `<button type="button" data-m="${i}"><img src="${m.img}" alt="">${m.nome} ×${m.quantidade}</button>`).join('') + '<button type="button" data-volta>Voltar</button>'
        : x.opcoes.map((o, i) => { const r = tx(o.rotulo).replace(' (se houver)', ''), tr = o.exigeMoedaEspecial && !especiais.length; return `<button type="button" data-i="${i}"${tr ? ` aria-disabled="true" aria-label="${esc(r)} Bloqueado: você não tem uma moeda especial."` : ''}>${esc(r)}${tr ? '<small>Você não tem nenhuma</small>' : ''}</button>` }).join('');
      bt('Escolha acima', false); Q('#nbS').tabIndex = -1; nasceu = performance.now(); mede(); Q('#nbM').scrollTop = 0; O.firstElementChild.focus({ preventScroll: true });
    }
    function segue(ir) { fila = lista = null; const k = ir ? NOS.findIndex(x => x.id === ir) : n + 1; if (k < 0 || k >= NOS.length) { SOM.tocar('fecha', .6); return S.fecha() } n = k; pinta() }
    Q('#nbO').onclick = e => {
      const b = e.target.closest('button'); if (!b || performance.now() - nasceu < 400) return;
      if (b.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .5); return }
      SOM.tocar('seleciona', .7); if ('volta' in b.dataset) { lista = null; return pinta() }
      if (b.dataset.m) { const o = lista; nasceu = Infinity; cai(especiais[+b.dataset.m].img); return depois(() => segue(o.ir), quieto ? 0 : 1300) }
      const o = no().opcoes[+b.dataset.i]; if (o.mostrarMoedas) { lista = o; return pinta() }
      if (no().id === 'moeda-escolha' && JOGA[o.id]) cai(JOGA[o.id], o.id === TAMPA);
      if (o.resposta && o.resposta.length) { fila = { falas: [...o.resposta], ir: o.ir }; return pinta() } segue(o.ir);
    };
    Q('#nbS').onclick = () => {
      if (performance.now() - ult < 120 || !fala()) return; ult = performance.now(); if (!inteiro) { escreve.tudo(); if (moeda !== 'erro') return }
      if (no().tipo === 'moeda' && moeda !== 'ok') { if (moeda === 'erro') pede(); return } SOM.tocar('passa', .4);
      if (fila) { fila.falas.shift(); return fila.falas.length ? pinta() : segue(fila.ir) } segue();
    };
    // um pedido por vez; o botão da conversa só fala da moeda quando a fala é a dela
    let indo = null; const naMoeda = () => no().tipo === 'moeda', pede = () => { if (naMoeda()) bt('Aguarde…', false); return indo || (indo = busca().finally(() => { indo = null })) };
    async function busca() {
      moeda = 'pedindo'; Q('#nbE').textContent = ''; const r = await PONTE.poco({ action: 'apresentacao.concluir' }); if (!S.viva()) { recebeu = recebeu || r.ok; return r.ok }
      moeda = r.ok ? 'ok' : 'erro'; if (!r.ok) { Q('#nbE').textContent = 'A moeda não chegou. Verifique a conexão.'; if (naMoeda()) bt('Tentar de novo'); SOM.tocar('erro', .5); return false }
      recebeu = true; if (naMoeda()) { bt('Continuar'); Q('#nbI').innerHTML = `<i></i><img src="${IT}dracma-incomum-256.webp" alt="">`; Q('#nbI').classList.add('on'); SOM.tocar('premio', .8) } return true;
    }
    // tocar em qualquer ponto da cena também avança, como sempre foi
    S.J.addEventListener('click', e => { if (!e.target.closest('button') && fala() && moeda !== 'erro' && Q('#nbS').getAttribute('aria-disabled') !== 'true') Q('#nbS').click() });
    // "Pular" também busca a moeda antes de fechar; "Sair" deixa a cena para a próxima visita
    const sai = async () => { if (!podePular || recebeu) return S.fecha(); if (saindo) return; saindo = true; const X = Q('#nbX'); X.textContent = 'Aguarde…'; const ok = await pede(); saindo = false; if (S.viva()) { if (ok) return S.fecha(); X.textContent = 'Pular' } };
    const som = () => { Q('#nbV').innerHTML = SOM.ligado ? ICONE.som : ICONE.mudo; Q('#nbV').setAttribute('aria-pressed', !!SOM.ligado) }; Q('#nbV').onclick = () => { document.querySelector('#btSom').click(); som() }; som();
    Q('#nbX').onclick = sai; S.J._esc = () => S.fecha();
    SOM.tocar('ambiente', .5); pinta();
    return S;
  };
})();

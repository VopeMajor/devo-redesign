/* As conversas que chegam por cima do Sistema: a chamada da Melissa (Corporações, Calendário) e a figura ???.
   O jogo diz qual está aberta (PONTE.d.chamada); o texto vem da própria cena (lib/devo/dialogo/cenas), nada é copiado aqui.
   O servidor guarda o passo, as escolhas e o que elas valem: sair no meio e voltar retoma do mesmo ponto. */
(function () {
  const { SOM, calmo } = SIS, esc = SIS.esc || (t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const SONS = { holograma: ['abre', .8], chamada: ['link', .8], luz: ['fecha', .7], item: ['premio', .8], sistema: ['seleciona', .7], tempo: ['erro', .7] };
  const MELISSA = p => `/v3/melissa/${p === 'apresenta' ? 'apresenta-larga' : p}.webp`, MOEDA = '/images/poco/itens/dracma-incomum-256.webp', LUA = '/v3/gravura/lua-escura.webp';
  const PALCO = {
    holograma: '<div class="ml-fx" aria-hidden="true"></div><div class="ml-fig" id="chG" aria-hidden="true"><u class="cone"></u><u class="base"></u><u class="feixe"></u><u class="aro"><s></s></u><img alt=""><em></em><i></i><b></b><u class="aro f"><s></s></u><u class="base f"></u><u class="po"></u></div><div class="ch-ev" id="chEv"></div>',
    'casa-noite': `<div class="ch-noite" aria-hidden="true"><i class="ch-papel"></i><div class="ch-jan"><i class="ceu"><img src="${LUA}" alt=""></i><img class="arco" src="/v3/img-casa/nicho-e.webp" alt=""><i class="ch-raio"></i></div>
<div class="ch-banca"><i class="tampo"></i><i class="beira"></i><i class="gav"></i></div>
<div class="ch-cel"><i></i><i></i><div class="tela"><b>???</b><span><u></u><u></u><u></u></span></div></div>
<ul class="ch-moedas">${`<li><img src="${MOEDA}" alt=""></li>`.repeat(5)}</ul><i class="ch-breu"></i></div>`,
  };
  // a figura é luz: as linhas e o tremor usam o próprio desenho como molde (chamada.css)
  const veste = (G, pose) => { const u = MELISSA(pose); G.querySelector('img').src = u; G.style.setProperty('--fig', `url("${u}")`); G.classList.toggle('larga', /larga/.test(u)) };
  let aberta = '', tenta = 0;

  /* o Natal do próprio Calendário (ou o exemplo do jogo, se a equipe tirou o Natal) */
  function natal() {
    const c = PONTE.d.calendario, e = c && (c.eventos || []).find(x => String(x.ocorrencia).slice(5) === '12-25' && /natal/i.test(x.titulo));
    return { arte: (e && e.arte && PONTE.arte && PONTE.arte(e.arte, 512)) || '/images/calendario/natal-512.webp', enf: { atencao: 'Fique atento', folga: 'Dia de folga', normal: 'Programado' }[e ? e.enfase : 'folga'] || 'Programado', titulo: e ? e.titulo : 'Natal', texto: e ? e.descricao : 'As luzes ficam acesas até tarde e quase ninguém tem pressa.' };
  }

  async function abre(id) {
    aberta = id; const C = PONTE.roteiro(id); if (!C) { aberta = ''; return PONTE.fimChamada(false) }
    const quieto = calmo.matches || document.documentElement.classList.contains('foto'), noite = C.cenario === 'casa-noite', nome0 = Object.values(C.elenco)[0];
    let n = 0, resp = null, ditos = [], tm = 0, inteiro = true, pose = '', feitos = [], jaEscolhi = {}, ocupado = true, acabou = false, lista = 0, conta = true, multa = 0, tSalva = 0;
    Object.keys(C.elenco || {}).forEach(APRESENTA.prepara);
    const S = CD.sobre({ cls: `au-veu co-cham ch-veu ${noite ? 'ch-n' : ''}`, trava: true, rotulo: C.titulo === '???' ? 'Mensagem de remetente desconhecido' : `Chamada: ${PONTE.cru(C.capitulo)}`, foco: '#chS', aoFechar: () => { clearInterval(tm); clearTimeout(tSalva); ro.disconnect(); aberta = ''; PONTE.fimChamada(acabou); document.dispatchEvent(new CustomEvent('chamada-fim', { detail: { id, fim: acabou } })); if (acabou && !noite) APRESENTA.mostra('melissa') },
      html: `${PALCO[C.cenario] || ''}<p class="ml-k">${C.capitulo}</p><button type="button" class="au-pula" id="chP">Sair</button><section class="au-caixa sis-janela">${CD.LUZ}<div class="ch-mi" id="chM"><p class="au-nome" id="chN"></p><p class="au-fala" id="chF" aria-live="polite">Conectando…</p><p class="ch-erro" id="chE" role="alert"></p><div class="ml-esc" id="chO" role="group" aria-label="Sua resposta"></div></div><div class="au-pe"><button type="button" class="bt sim" id="chS" aria-disabled="true"><span>Aguarde…</span></button></div></section>` });
    const Q = s => S.J.querySelector(s), Cx = Q('.au-caixa'), ro = new ResizeObserver(() => S.J.style.setProperty('--cxh', Cx.offsetHeight + 'px')); ro.observe(Cx);
    S.J._esc = () => S.fecha(); Q('#chP').onclick = () => S.fecha();
    const mede = () => { const M = Q('#chM'); M.scrollHeight > M.clientHeight + 2 ? M.tabIndex = 0 : M.removeAttribute('tabindex') };
    const erro = t => { Q('#chE').textContent = t ? PONTE.cru(t) : '' }, trava = on => { ocupado = on; Q('#chS').setAttribute('aria-disabled', on); Q('#chO').querySelectorAll('button').forEach(b => b.setAttribute('aria-disabled', on)) };
    const passo = () => resp ? resp.passos[0] : C.passos[n], tx = t => PONTE.cru(PONTE.texto(PONTE.cru(t)));
    const marca = (t, ate = Infinity) => { let r = '', falta = ate; t.split('*').forEach((p, i) => { const v = Math.max(0, falta), x = esc(p.slice(0, v)) + (v < p.length ? `<s>${esc(p.slice(v))}</s>` : ''); falta -= p.length; r += i % 2 ? `<strong>${x}</strong>` : x }); return r };

    /* o palco: quem aparece, a luz e o que muda de lugar; `mudo` = remontando ao retomar */
    function palco(s, mudo) {
      const p = s.palco || {}, G = Q('#chG'); if (s.som && !mudo && SONS[s.som]) SOM.tocar(...SONS[p.holo === 'encerra' ? 'luz' : s.som]);
      if (G) {
        const holo = p.holo, ex = s.tipo === 'fala' ? s.expressao || p.expressao : p.expressao;
        if (holo === 'encerra') { G.className = mudo ? 'ml-fig' : 'ml-fig desliga'; pose = '' }
        if (holo === 'materializa' || (s.tipo === 'fala' && !pose)) { pose = ex || 'sorriso'; veste(G, pose); G.className = 'ml-fig liga' }
        else if (ex && ex !== pose) { pose = ex; veste(G, pose); G.classList.remove('troca'); void G.offsetWidth; G.classList.add('troca') }
        const ev = Q('#chEv'), on = s.id === 'exemplo-natal'; if (on !== !!ev.firstChild) { const x = natal(); ev.innerHTML = on ? `<article class="sis-janela" data-sem-desdobra>${CD.LUZ}<img src="${x.arte}" alt=""><div><small>Exemplo · 25 de dezembro</small><em>${x.enf}</em><h3>${x.titulo}</h3><p>${x.texto}</p></div></article>` : '' }
      }
      if (noite) { const N = Q('.ch-noite'); if (s.fx !== 'luz-pisca') N.classList.remove('sombra', 'pisca'); if (s.fx === 'luz-pisca') { N.classList.add('sombra'); if (!mudo && !quieto) { N.classList.remove('pisca'); void N.offsetWidth; N.classList.add('pisca') } } if (s.fx === 'revela') { N.classList.add('moedas'); N.classList.toggle('postas', !!mudo) } N.classList.toggle('fala', s.tipo === 'fala' || s.tipo === 'escolha') }
    }
    const escreve = t => {
      const F = Q('#chF'); F.innerHTML = '<span class="so-leitor"></span><span aria-hidden="true"></span>'; F.firstChild.textContent = (Q('#chN').textContent ? Q('#chN').textContent + ': ' : '') + t.replace(/\*/g, '') + (passo() && passo().id === 'exemplo-natal' ? ` Exemplo: ${PONTE.cru(natal().titulo)}, 25 de dezembro, ${natal().enf}.` : ''); Q('#chM').scrollTop = 0; const total = t.replace(/\*/g, '').length; clearInterval(tm);
      F.lastChild.innerHTML = marca(t, quieto ? Infinity : 0); mede(); if (quieto) { inteiro = true; return }
      inteiro = false; let k = 0; tm = setInterval(() => { k += 2; F.lastChild.innerHTML = marca(t, k); if (k >= total) completa() }, 24);
    }, completa = () => { clearInterval(tm); inteiro = true; const s = passo(); if (s && s.texto) Q('#chF').lastChild.innerHTML = marca(tx(s.texto)) };

    async function pinta() {
      const s = passo(); if (!s) return termina(); if (s.tipo === 'ir') return vai(s.para);
      if (!resp && conta) { clearTimeout(tSalva); tSalva = setTimeout(() => PONTE.dialogo({ op: 'passo', cena: id, passo: n }), 350) }
      const O = Q('#chO'), narra = s.tipo === 'narra' || s.tipo === 'efeito'; O.innerHTML = ''; erro(''); Cx.classList.toggle('narra', narra); palco(s);
      if (s.tipo === 'escolha') {
        if (s.modo !== 'explorar' && jaEscolhi[s.id]) return vai((s.opcoes[jaEscolhi[s.id][0]] || {}).ir);
        Q('#chN').textContent = 'Você'; clearInterval(tm); inteiro = true; Q('#chF').textContent = ''; const restam = s.opcoes.map((o, i) => [o, i]).filter(([, i]) => !ditos.includes(i));
        O.innerHTML = restam.map(([o, i]) => `<button type="button" data-i="${i}">${esc(tx(o.texto))}</button>`).join(''); Q('#chS').hidden = !(s.modo === 'explorar' && ditos.length); Q('#chS span').textContent = 'Continuar'; const nasceu = lista = performance.now();
        O.querySelectorAll('button').forEach(b => b.onclick = () => performance.now() - nasceu < 500 || escolhe(s, +b.dataset.i, b)); mede(); Q('#chM').scrollTop = 0; O.firstElementChild.focus({ preventScroll: true }); trava(false); return;
      }
      Q('#chS').hidden = false; const m = s.quem && C.elenco[s.quem]; Q('#chN').textContent = s.tipo !== 'fala' ? '' : PONTE.cru(s.nome || (m ? m.nome : nome0.nome));
      const fim = !resp && n === C.passos.length - 1; Q('#chS span').textContent = fim ? 'Fechar' : 'Continuar';
      if (s.tipo === 'efeito') {
        if (!conta || feitos.includes(s.id)) { escreve(tx(s.aviso || '')); return trava(false) }
        trava(true); clearInterval(tm); inteiro = true; Q('#chF').textContent = ''; Q('#chS span').textContent = 'Aguarde…'; const r = await PONTE.dialogo({ op: 'efeito', cena: id, id: s.id }); if (!S.viva()) return; trava(false);
        if (!r.ok) { erro(r.erro); Q('#chS span').textContent = 'Tentar de novo'; feitos.falhou = true; return } feitos.push(s.id); feitos.falhou = false; Q('#chS span').textContent = 'Continuar'; escreve(tx(s.aviso || '')); SOM.tocar('premio', .8); return;
      }
      escreve(tx(s.texto || '')); trava(false);
      if (multa < 0 && s.tipo === 'narra') { SIS.ganhaTempo(); SIS.toast(`− ${SIS.fmtTempo(Math.round(-multa / 6e4))}`); multa = 0 }
      const px = (resp ? resp.passos.slice(1) : C.passos.slice(n + 1)).find(x => x.expressao && x.expressao !== pose); if (px) new Image().src = MELISSA(px.expressao);
    }
    async function escolhe(s, i, b) {
      if (ocupado) return; trava(true); erro(''); SOM.tocar('seleciona', .7); const dito = b.innerHTML; b.textContent = 'Aguarde…'; b.setAttribute('aria-busy', 'true'); const r = conta ? await PONTE.dialogo({ op: 'escolher', cena: id, id: s.id, opcao: i }) : { ok: true, opcao: i }; if (!S.viva()) return; trava(false);
      if (!r.ok) { b.innerHTML = dito; b.removeAttribute('aria-busy'); Q('#chM').scrollTop = 0; erro(r.erro); return b.focus({ preventScroll: true }) }
      const k = r.opcao ?? i, o = s.opcoes[k]; multa = r.ms || 0; jaEscolhi[s.id] = [k]; if (s.modo === 'explorar') ditos.push(k);
      if (o.respostas && o.respostas.length) { resp = { passos: [...o.respostas], ir: o.ir, explora: s.modo === 'explorar', de: s }; Q('#chS').hidden = false; Q('#chS').focus({ preventScroll: true }); return pinta() }
      s.modo === 'explorar' ? pinta() : vai(o.ir); Q('#chS').focus({ preventScroll: true });
    }
    function vai(para) { resp = null; ditos = []; if (!para) n++; else if (para === 'fim') n = C.passos.length; else { const k = C.passos.findIndex(x => x.id === para); n = k < 0 ? n + 1 : k } pinta() }
    async function termina() { trava(true); erro(''); clearTimeout(tSalva); Q('#chS span').textContent = 'Aguarde…'; const r = conta ? await PONTE.dialogo({ op: 'concluir', cena: id }) : { ok: true }; if (!S.viva()) return; if (!r.ok) { n = C.passos.length - 1; trava(false); erro(r.erro); Q('#chS span').textContent = 'Tentar de novo'; return } acabou = true; S.fecha() }
    let ult = 0; Q('#chS').onclick = () => {
      if (ocupado || performance.now() - ult < 120 || (passo() && passo().tipo === 'escolha' && performance.now() - lista < 500)) return; ult = performance.now(); if (!inteiro) return completa(); if (feitos.falhou) return pinta(); SOM.tocar('passa', .4);
      if (resp) { resp.passos.shift(); if (resp.passos.length) return pinta(); const { ir, explora, de } = resp; resp = null; if (explora && ditos.length < de.opcoes.length) return pinta(); return vai(ir) }
      vai();
    };

    const p1 = C.passos.find(s => s.expressao); if (p1) new Image().src = MELISSA(C.passos[0] === p1 ? p1.expressao : 'sorriso');
    const e = await PONTE.dialogo({ op: 'ler', cena: id }); if (!S.viva()) return;
    if (!e.ok) { Q('#chF').textContent = PONTE.cru(e.erro || 'A conversa não respondeu.'); Q('#chS span').textContent = 'Fechar'; trava(false); Q('#chS').onclick = () => S.fecha(); return }
    if (!e.fim) { n = Math.min(e.passo || 0, C.passos.length - 1); jaEscolhi = e.escolhas || {} } else conta = false; feitos = [...(e.efeitos || [])]; C.passos.slice(0, n).forEach(s => palco(s, true)); pinta();
  }

  /* chega quando a pessoa está livre: nunca por cima de outra janela, de um texto sendo escrito ou da cerimônia */
  function ve() {
    if (SIS.naJanela) return; const id = PONTE.d.chamada; clearTimeout(tenta); if (!id || aberta) return;
    if (!SIS.atual() || CER.ocupada() || CER.aberta()) { tenta = setTimeout(ve, 700); return } abre(id);
  }
  document.addEventListener('ponte', ve); (SIS.aoMontar = SIS.aoMontar || []).push(() => setTimeout(ve, 900));
})();

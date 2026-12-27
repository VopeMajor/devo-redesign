/* Trocar de conta · Ajustes › Sessão, só para Owner e Anfitrião (e na conta que eles abriram, para voltar). As contas em que a
   pessoa já entrou neste aparelho, com senha; quem confere é o servidor (lib/auth-contas.ts). Os textos já vêm limpos da ponte. */
(function () {
  const { SOM, ICONE } = SIS, FIG = { owner: 'fig-coroa', anfitriao: 'fig-chave', dealer: 'fig-mascara', player: 'fig-relogio' };
  const bt = (d, t, cls = '') => `<button type="button" class="bt ${cls}" ${d}><span>${t}</span></button>`, arte = f => `<i class="at-md" aria-hidden="true"><img src="/v3/img-mesa/${f}.webp" alt=""></i>`;

  SIS.contas = () => {
    let lista = null, max = 5, erroL = '', vista = '', oc = false, tirando = '', esc0 = null, tPinta = 0;
    const S = CD.sobre({ cls: 'at-veu cta-veu', rotulo: 'Trocar de conta', trava: true, andares: true, foco: '#ctT',
      html: `<section class="at-jn cta-jn sis-janela">${CD.LUZ}<button type="button" class="at-vt" aria-label="Voltar" hidden>${ICONE.voltar}</button><h2 id="ctT" tabindex="-1"></h2><button type="button" class="at-x" aria-label="Fechar">×</button><div class="at-c"></div><p class="at-er" id="ctE" role="alert"></p><p class="so-leitor" role="status"></p><div class="at-pe"></div></section>` });
    const J = S.J, $ = q => J.querySelector(q), C = $('.at-c'), fala = t => { $('[role=status]').textContent = t };
    const erra = t => { $('.at-er').innerHTML = t; if (t) SOM.tocar('erro', .4) };
    const poe = (nome, tit, corpo, pe, sobe, foco = '#ctT') => { vista = nome; tPinta = performance.now(); $('#ctT').textContent = tit; C.className = 'at-c cta-' + nome; C.innerHTML = corpo; $('.at-pe').innerHTML = pe; $('.at-pe').hidden = !pe; erra(''); J._esc = sobe || null; $('.at-vt').hidden = !sobe; if (foco) $(foco)?.focus({ preventScroll: true }) };
    /* o segundo toque de um toque duplo não vale no que acabou de nascer debaixo do dedo */
    J.addEventListener('click', e => { if (e.isTrusted && e.detail && performance.now() - tPinta < 400 && !e.target.closest('.at-x')) { e.preventDefault(); e.stopPropagation() } }, true);
    $('.at-x').onclick = () => { if (!oc) S.fecha() }; $('.at-vt').onclick = () => { if (!oc) J._esc?.() };
    const trava = (sim, b) => { if (sim) esc0 = J._esc; oc = sim; J._esc = sim ? () => {} : esc0; if (b) sim ? b.setAttribute('aria-busy', 'true') : b.removeAttribute('aria-busy') };
    /* a página abre de novo já na outra conta */
    const indo = nome => { SOM.tocar('confirma', .7); poe('indo', 'Trocando de conta', `<div class="at-vz"><img src="/v3/img-mesa/fig-chave.webp" alt=""><p><b>${nome}</b><small>O progresso da conta anterior foi salvo.</small></p></div>`, ''); $('.at-x').hidden = true; J._esc = () => {}; oc = true;
      setTimeout(() => { if (!S.viva() || vista !== 'indo') return; $('.at-pe').innerHTML = bt('data-re', 'Recarregar', 'sim'); $('.at-pe').hidden = false; $('[data-re]').onclick = () => (window.top || window).location.reload() }, 9000) };

    const linha = c => tirando === c.id
      ? `<li class="tira"><p><b>Tirar ${c.nome}?</b><small>Para voltar a ela aqui, só com a senha.</small></p><span class="bs">${bt('data-nao', 'Não')}${bt(`data-sim="${c.id}"`, 'Tirar', 'sim')}</span></li>`
      : `<li${c.atual ? ' class="eu"' : ''}><button type="button" class="ln" data-id="${c.id}"${c.atual ? ' aria-current="true"' : ''}${c.atual || c.fora ? ' aria-disabled="true"' : ''}>${arte(FIG[c.cargo] || FIG.player)}<span class="nm"><b>${c.nome}</b><small>${c.cargoNome}</small></span><em>${c.atual ? 'Em uso' : c.fora ? 'Suspensa' : `Entrar ${ICONE.seta}`}</em></button>${c.atual ? '' : `<button type="button" class="tx" data-tira="${c.id}" aria-label="Tirar ${c.nome} deste aparelho">×</button>`}</li>`;
    function pintaLista(foco) {
      const cheia = lista && lista.length >= max;
      poe('lista', 'Trocar de conta', !lista ? `<div class="at-vz"><img src="/v3/img-mesa/credencial.webp" alt=""><p><b>${erroL ? 'Não abriu' : 'Lendo…'}</b><small>${erroL}</small></p></div>`
        : `<ul class="cta-l" role="list">${lista.map(linha).join('')}</ul>${lista.length < 2 ? '<p class="cta-nt">Entre uma vez com outra conta sua e ela fica aqui. Depois, basta um toque para trocar.</p>' : cheia ? `<p class="cta-nt">Este aparelho guarda até ${max} contas.</p>` : ''}`,
        !lista ? erroL ? bt('data-de', 'Tentar de novo', 'sim') : '' : cheia || tirando ? '' : bt('data-nova', 'Entrar com outra conta', 'sim'), null, foco);
      const n = $('[data-nova]'), d = $('[data-de]'); if (n) n.onclick = () => { if (oc) return; SOM.tocar('toque', .5); entra() }; if (d) d.onclick = () => { erroL = ''; pintaLista(); fala('Lendo as contas'); le() };
      if (tirando) J._esc = naoTira;
    }
    const naoTira = () => { const id = tirando; tirando = ''; SOM.tocar('toque', .4); pintaLista(`[data-tira="${id}"]`) };
    async function le() { const r = await PONTE.contas({ op: 'lista' }); if (!S.viva()) return; if (r.ok) { lista = r.contas; max = r.max || max } else erroL = r.erro; if (vista === 'lista') { pintaLista(); fala(r.ok ? '' : 'Não abriu. ' + PONTE.cru(r.erro)) } }
    C.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || oc) return;
      if (b.dataset.tira) { tirando = b.dataset.tira; SOM.tocar('toque', .5); pintaLista('[data-nao]'); return }
      if ('nao' in b.dataset) return naoTira()
      if (b.dataset.sim) { trava(true, b); const nome = (lista.find(c => c.id === b.dataset.sim) || {}).nome, r = await PONTE.contas({ op: 'tirar', id: b.dataset.sim }); if (!S.viva()) return; trava(false, b); if (!r.ok) { b.focus({ preventScroll: true }); return erra(r.erro) } tirando = ''; lista = r.contas; SOM.tocar('fecha', .5); pintaLista(); fala(`${PONTE.cru(nome)} saiu deste aparelho`); return }
      if (b.classList.contains('ln')) {
        const c = lista.find(x => x.id === b.dataset.id); if (!c || c.atual) return; if (c.fora) return erra('Essa conta está suspensa.');
        erra(''); SOM.tocar('toque', .6); trava(true, b); fala(`Entrando em ${PONTE.cru(c.nome)}`); const r = await PONTE.contas({ op: 'trocar', id: c.id }); if (!S.viva()) return; trava(false, b); if (r.ok) indo(c.nome); else { erra(r.erro); b.focus({ preventScroll: true }); if (r.status === 404) { const er = r.erro; await le(); erra(er) } }
      }
    });

    /* ---------- entrar com outra conta: uma vez, com nome e senha ---------- */
    function entra() {
      poe('entra', 'Entrar com outra conta', `<form class="cta-f" novalidate><div class="at-vz"><img src="/v3/img-mesa/credencial.webp" alt=""></div><label class="at-cp"><span>Nome da conta</span><input id="ctN" maxlength="40" autocomplete="username" autocapitalize="none" spellcheck="false" enterkeyhint="next"></label><label class="at-cp"><span>Senha</span><span class="cta-s"><input id="ctP" aria-label="Senha" type="password" maxlength="128" autocomplete="current-password" enterkeyhint="go"><button type="button" id="ctV" aria-label="Mostrar a senha">Mostrar</button></span></label><p class="cta-nt">A conta de agora continua guardada neste aparelho.</p><button type="submit" hidden></button></form>`, bt('data-vai', 'Entrar', 'sim'), () => pintaLista('[data-nova]'), '#ctN');
      const N = $('#ctN'), P = $('#ctP'), V = $('#ctV'), F = $('form'), mal = (t, n) => { erra(t); [N, P].forEach(x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby') }); if (n) { n.setAttribute('aria-invalid', 'true'); n.setAttribute('aria-describedby', 'ctE'); n.focus({ preventScroll: true }) } };
      V.onclick = () => { const v = P.type === 'password'; P.type = v ? 'text' : 'password'; V.textContent = v ? 'Esconder' : 'Mostrar'; V.setAttribute('aria-label', v ? 'Esconder a senha' : 'Mostrar a senha') };
      N.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); P.focus() } };
      F.onsubmit = async e => {
        e.preventDefault(); if (oc) return; if (!N.value.trim()) return mal('Escreva o nome da conta.', N); if (P.value.length < 6) return mal('A senha tem pelo menos 6 caracteres.', P);
        const nome = N.value.trim(), b = $('[data-vai]'); mal(''); trava(true, b); b.firstElementChild.textContent = 'Entrando…'; const r = await PONTE.contas({ op: 'entrar', nome, senha: P.value }); if (!S.viva()) return; trava(false, b); b.firstElementChild.textContent = 'Entrar';
        if (r.ok) { P.value = ''; indo(PONTE.limpa(nome)) } else if (/incorretos/.test(r.erro)) mal(r.erro, P); else { mal(r.erro); b.focus({ preventScroll: true }) }
      };
      $('[data-vai]').onclick = () => F.requestSubmit();
    }
    pintaLista(); le();
  };
})();

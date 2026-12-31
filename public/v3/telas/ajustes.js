/* Ajustes · a engrenagem. Funções do jogo (components/devo/apps/ajustes-app.tsx, shared/pwa-panel.tsx):
   trilha e sons, som ambiente (só na 1ª sessão / sempre / desligado), instalar o app, notificações (ativar e testar),
   ficha do Sistema (versão, interface, operador, limpar avisos) e a sessão (nome, cartas, trocas, Tela inicial).
   O v3 junta aqui o tema (escuro / claro / do aparelho). Textos de ajuda são os do jogo. */
(function () {
  const { SOM, ICONE } = SIS;
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch {} };
  const CEL = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3.5" width="14" height="25" rx="2.4" fill="currentColor" fill-opacity=".18"/><path d="M13.5 6.6h5"/><rect x="11.4" y="9" width="9.2" height="14" rx=".6" stroke-width="1"/><path d="M16 12.6l2.4 2.4-2.4 2.4-2.4-2.4z" fill="var(--carmim)" stroke="none"/><circle cx="16" cy="25.6" r="1" fill="currentColor"/></svg>';
  const GEAR = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M14.2 3.5h3.6l.7 3.4 2.6 1.1 2.9-1.9 2.6 2.6-1.9 2.9 1.1 2.6 3.4.7v3.6l-3.4.7-1.1 2.6 1.9 2.9-2.6 2.6-2.9-1.9-2.6 1.1-.7 3.4h-3.6l-.7-3.4-2.6-1.1-2.9 1.9-2.6-2.6 1.9-2.9-1.1-2.6-3.4-.7v-3.6l3.4-.7 1.1-2.6-1.9-2.9 2.6-2.6 2.9 1.9 2.6-1.1z" fill="currentColor" fill-opacity=".18"/><circle cx="16" cy="16" r="5.4"/><circle cx="16" cy="16" r="3" stroke-width="1"/><path d="M16 14.2l1.8 1.8-1.8 1.8-1.8-1.8z" fill="var(--carmim)" stroke="none"/></svg>';
  const switchH = (id, on, rot) => `<button type="button" class="aj-switch" role="switch" id="${id}" aria-checked="${on}" aria-label="${rot}"><span class="trilho" aria-hidden="true"><i></i></span><span class="st" aria-hidden="true">${on ? 'Ligado' : 'Desligado'}</span></button>`;
  const opcoes = (nome, rot, lista, atual) => `<div class="aj-opcoes" role="radiogroup" aria-label="${rot}" data-grupo="${nome}">${lista.map(([v, t, extra, ar]) => `<button type="button" role="radio" data-v="${v}"${ar ? ` aria-label="${ar}"` : ''} aria-checked="${v === atual}" tabindex="${v === atual ? 0 : -1}">${extra || ''}<span>${t}</span></button>`).join('')}</div>`;
  // a amostra é a própria janela do Sistema em miniatura: a moldura de aço, as gemas, o título, as linhas e o botão; "do aparelho" mostra as duas, cortadas ao meio
  const mini = t => `<span class="mini-j ${t}"><i class="orn"></i><i class="gema tl"></i><i class="gema tr"></i><i class="gema bl"></i><i class="gema br"></i><b>Sistema</b><i class="l"></i><i class="l c"></i><i class="bot"></i></span>`;
  const amostra = t => `<span class="amostra ${t}" aria-hidden="true">${t === 'aparelho' ? mini('escuro') + mini('claro') : mini(t)}</span>`;
  // sem foto: um busto a bico de pena, sem rosto, de casaco e lenço com o alfinete de rubi; a sombra em hachura cai à direita
  const hac = (x, y, n, p, k) => Array.from({ length: n }, (_, i) => `M${x + i * p} ${y}l${-k} ${k}`).join('');
  const BUSTO = `<svg viewBox="0 0 120 120"><defs><clipPath id="ajS1"><path d="M66 26Q80 34 79 52Q77 68 66 76L62 78Q70 62 68 46Q67 34 60 27Z"/></clipPath><clipPath id="ajS2"><path d="M74 87L97 97Q106 103 109 122H70L78 104Z"/></clipPath></defs>
<path class="c" d="M10 122Q12 103 23 97L47 87L60 97L73 87L97 97Q108 103 110 122Z"/><path class="r" d="M49 73V88L60 99L71 88V73Z"/><path class="r" d="M42 50Q41 32 60 30Q79 32 78 50Q77 66 68 74Q60 80 52 74Q43 66 42 50Z"/>
<path class="k" d="M41 56Q34 42 40 30Q46 18 60 18Q66 14 73 19Q86 25 84 42Q84 50 79 57Q79 46 73 39Q62 42 52 36Q44 42 43 50Q43 54 41 56Z"/><path class="v" d="M47 27Q54 21 63 22M45 33Q52 26 62 26.500Q71 27 77 34M68 21Q77 24 80 33"/>
<path class="c" d="M47 84L38 92L48 108L60 99L72 108L82 92L73 84L60 96Z"/><path class="k" d="M54 100L60 96L66 100L63.500 105L69 122H51L56.500 105Z"/><path class="t" d="M38 92L30 97L42 104L36 109L50 122M82 92L90 97L78 104L84 109L70 122M23 97Q28 108 27 122M97 97Q92 108 93 122"/>
<path class="h" clip-path="url(#ajS1)" d="${hac(64, 24, 18, 3.4, 60)}"/><path class="h" clip-path="url(#ajS2)" d="${hac(72, 84, 24, 3.4, 60)}"/><path class="h" d="M52 78l-3 3M57 80l-7 7M62 81l-9 9M67 80l-11 11M71 81l-11 11M71 86l-8 8"/><path class="g" d="M60 107L64 112L60 117L56 112Z"/></svg>`.replace(/\.500/g, '.5');

  SIS.telas.ajustes = {
    montar(el) {
      const EST = SIS.EST, cel = matchMedia('(max-width:760px)');
      const temaPref = SIS.temaPref;
      const timers = []; let amb = PONTE.d.ambiente;

      el.innerHTML = `
<section class="aj-som sis-janela" id="ajSom" aria-labelledby="ajSomT">${LUZ}
  <header class="cab"><span class="ex">${ICONE.som}</span><h2 id="ajSomT">Som</h2></header>
  <div class="aj-linha"><div class="txt"><strong>Trilha e sons</strong><small>A música do Começar e os sons do Sistema.</small></div>${switchH('ajSons', SOM.ligado, 'Trilha e sons')}</div>
  <div class="aj-bloco"><p class="rot" id="ajAmbR">Som ambiente</p>${opcoes('amb', 'Som ambiente', [['auto', '1ª sessão', null, 'Só na primeira sessão'], ['ligado', 'Sempre'], ['desligado', 'Desligado']], amb)}</div>
  <div class="sis-div" aria-hidden="true"></div>
  <header class="cab sub"><span class="ex">${ICONE.lua}</span><h2 id="ajTemaT">Tema</h2></header>
  ${opcoes('tema', 'Tema', [['claro', 'Claro', amostra('claro')], ['escuro', 'Escuro', amostra('escuro')], ['aparelho', 'Do aparelho', amostra('aparelho')]], temaPref())}
</section>
<section class="aj-app sis-janela" id="ajApp" aria-labelledby="ajAppT">${LUZ}
  <header class="cab"><span class="ex">${CEL}</span><h2 id="ajAppT">App</h2></header>
  <div class="aj-linha" id="ajInst"></div>
  <div class="aj-linha" id="ajNotif"></div>
  <div class="aj-linha"><div class="txt"><strong>Aviso sem pressa</strong><small>O de sistema novo só fecha com o seu toque.</small></div>${switchH('ajCer', ls('devo-sis-cer-espera') === '1', 'Aviso sem pressa: o de sistema novo só fecha com o seu toque')}</div>
  <p class="aj-ajuda" id="ajAjuda" aria-live="polite"></p>
  <div class="sis-div" aria-hidden="true"></div>
  <header class="cab sub"><span class="ex">${GEAR}</span><h2 id="ajSisT">Sistema</h2></header>
  <dl class="aj-ficha">
    <div><dt>Versão</dt><dd>DEVO 0.1<span class="sep"> · </span><small class="etq">experimental</small></dd></div>
    <div><dt>Interface</dt><dd id="ajInterface"></dd></div>
    <div><dt>Operador</dt><dd>O Anfitrião</dd></div>
    <div class="com-bt"><dt>Central de avisos</dt><dd><button type="button" class="aj-link" id="ajLimpa">Limpar avisos</button></dd></div>
  </dl>
</section>
<section class="aj-sessao sis-janela" id="ajSessao" aria-labelledby="ajSesT">${LUZ}
  <header class="cab"><h2 id="ajSesT">Sessão</h2></header>
  <div class="heroi">
    <span class="hex" aria-hidden="true"><span class="hex-in"></span></span>
    <p class="quem">${EST.nome}</p>${PONTE.d.conta ? `<p class="conta">Conta · ${PONTE.d.conta}</p>` : ''}
    ${EST.estagioTx ? `<p class="estagio">${EST.estagioTx} · ${EST.arcanoNome}</p>` : ''}
  </div>
  <dl class="aj-numeros">
    <div><dt>Cartas</dt><dd id="ajCartas"></dd></div>
    <div><dt>Trocas</dt><dd id="ajTrocas"></dd></div>
    <div><dt>Tempo</dt><dd id="ajTempo"></dd></div>
  </dl>
  <div class="aj-linha aj-at"><div class="txt"><strong>Falar com a equipe<b class="n" id="ajAtN" hidden></b></strong><small>Dúvida, problema, denúncia ou sugestão.</small></div><button type="button" class="bt mini" id="ajAt" aria-label="Abrir: falar com a equipe"><span>Abrir</span></button></div>
  <div class="aj-linha aj-at" id="ajCtL"${PONTE.d.contas ? '' : ' hidden'}><div class="txt"><strong>Trocar de conta</strong><small>As contas guardadas neste aparelho.</small></div><button type="button" class="bt mini" id="ajCt" aria-label="Abrir: trocar de conta"><span>Abrir</span></button></div>
  <p class="aj-nota">Na tela inicial você também pode sair da conta. O seu progresso fica salvo.</p>
  <div class="acao"><button type="button" class="bt" id="ajSair"><span>Tela inicial</span></button></div>
</section>`;
      const PG = SIS.paginas(el, [[el.querySelector('#ajSom'), 'Som e tema'], [el.querySelector('#ajApp'), 'App'], [el.querySelector('#ajSessao'), 'Sessão']]);

      // ---------- som ----------
      const sw = el.querySelector('#ajSons');
      const pintaSw = () => { sw.setAttribute('aria-checked', SOM.ligado); sw.querySelector('.st').textContent = SOM.ligado ? 'Ligado' : 'Desligado' };
      sw.onclick = () => { SOM.ligado = !SOM.ligado; pintaSw(); document.dispatchEvent(new CustomEvent('som')); SOM.tocar('toque') };
      const sc = el.querySelector('#ajCer');   // a cerimônia de sistema novo espera o toque (leitor de tela, quem lê devagar)
      sc.onclick = () => { const on = sc.getAttribute('aria-checked') !== 'true'; ls('devo-sis-cer-espera', on ? '1' : '0'); sc.setAttribute('aria-checked', on); sc.querySelector('.st').textContent = on ? 'Ligado' : 'Desligado'; SOM.tocar('toque') };
      const somFora = () => pintaSw(); document.addEventListener('som', somFora);
      // grupos de opções (setas movem, como num rádio)
      el.querySelectorAll('.aj-opcoes').forEach(g => {
        const bs = [...g.children];
        // as setas marcam na hora, mas só aplicam quando o jogador para (o tema não troca a cada tecla)
        let tEsc = 0; timers.push(() => clearTimeout(tEsc));
        const marca = (b, espera) => { bs.forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1 }); clearTimeout(tEsc); if (espera) tEsc = setTimeout(() => escolhe(g.dataset.grupo, b.dataset.v), 280); else escolhe(g.dataset.grupo, b.dataset.v) };
        bs.forEach((b, k) => {
          b.onclick = () => { if (b.getAttribute('aria-checked') === 'true') return; marca(b) };
          b.onkeydown = e => { const n = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const a = bs[(n + bs.length) % bs.length]; a.focus(); marca(a, true) };
        });
      });
      function escolhe(grupo, v) {
        if (grupo === 'amb') { amb = v; SOM.tocar('toque', .7); PONTE.ambiente(v); SOM.ambiente(v === 'ligado' && SOM.ligado) }
        if (grupo === 'tema') {
          if (v === SIS.temaPref()) return;
          SOM.tocar('toque', .5); SIS.trocaTema(v);
        }
      }

      // ---------- app ----------
      const ajuda = el.querySelector('#ajAjuda');
      const PERM = { granted: 'Ligadas', denied: 'Bloqueadas', default: 'Desligadas', unsupported: 'Indisponíveis' }; let ult = '';
      const pintaApp = () => {
        const { instalado, podeInstalar, ios, permissao } = PONTE.d.app, on = permissao === 'granted', as = JSON.stringify(PONTE.d.app); if (as === ult) return; const foco = document.activeElement?.id; ult = as;
        el.querySelector('#ajInst').innerHTML = `<div class="txt"><strong>Instalar o app</strong><small class="selo ${instalado ? 'ok' : ''}"><i></i>${instalado ? 'Instalado' : 'Não instalado'}</small></div>${instalado ? '' : '<button type="button" class="bt mini" id="ajInstBt"><span>Instalar</span></button>'}`;
        el.querySelector('#ajNotif').innerHTML = `<div class="txt"><strong>Notificações</strong><small class="selo ${on ? 'ok' : ''}"><i></i>${PERM[permissao] || PERM.unsupported}</small></div>${permissao === 'unsupported' ? '' : `<button type="button" class="bt mini${on || permissao === 'denied' ? '' : ' sim'}" id="ajNotBt"><span>${on ? 'Enviar teste' : permissao === 'denied' ? 'Como liberar' : 'Ativar'}</span></button>`}`;
        if (foco === 'ajInstBt' || foco === 'ajNotBt') (el.querySelector('#' + foco) || el.querySelector('#ajAppT')).focus({ preventScroll: true });
        el.querySelector('#ajInstBt')?.addEventListener('click', () => { SOM.tocar('toque'); if (podeInstalar) { ajuda.textContent = ''; PONTE.instala(); return } ajuda.innerHTML = ios ? 'No iPhone: toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>. As notificações só funcionam com o app instalado.' : 'No menu do navegador, escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.' });
        const bt = el.querySelector('#ajNotBt'); if (!bt) return;
        bt.addEventListener('click', async () => {
          if (permissao === 'denied') { SOM.tocar('toque'); ajuda.innerHTML = 'Toque no cadeado ao lado do endereço, abra <b>Permissões</b> e mude <b>Notificações</b> para permitir. Depois volte aqui.'; return }
          if (!on) { SOM.tocar('toque'); ajuda.textContent = ''; if (await PONTE.notificacoes() === 'granted') SOM.tocar('confirma', .8); return }
          if (bt.getAttribute('aria-disabled') === 'true') return; bt.setAttribute('aria-disabled', 'true'); SOM.tocar('toque'); ajuda.textContent = 'Enviando…';
          const ok = await PONTE.testa(); bt.removeAttribute('aria-disabled'); ajuda.textContent = ok ? 'Enviada pelo servidor. Pode fechar o jogo que ela chega do mesmo jeito.' : 'Não foi possível registrar este aparelho. No iPhone, abra o jogo pelo ícone da tela de início.';
        });
      };
      pintaApp();
      const pintaInterface = () => { el.querySelector('#ajInterface').textContent = cel.matches ? 'Smartphone' : 'Área de trabalho' };
      pintaInterface(); cel.addEventListener('change', pintaInterface);
      const pintaN = () => { el.querySelector('#ajCartas').textContent = PONTE.d.cartas; el.querySelector('#ajTrocas').textContent = PONTE.d.trocas; const n = PONTE.d.sac, b = el.querySelector('#ajAtN'); b.hidden = !n; el.querySelector('#ajCtL').hidden = !PONTE.d.contas; b.textContent = n; b.setAttribute('aria-hidden', 'true'); el.querySelector('#ajAt').setAttribute('aria-label', `Abrir: falar com a equipe${n ? `. ${n} ${n === 1 ? 'resposta nova' : 'respostas novas'}` : ''}`); pintaApp(); pintaFoto() }, pintaFoto = () => { if (foto === EST.foto) return; foto = EST.foto; const h = el.querySelector('.heroi .hex-in'); h.innerHTML = foto ? `<img src="${foto}" alt="">` : BUSTO; const i = h.querySelector('img'); if (i) i.onerror = () => { h.innerHTML = BUSTO } }; let foto = 0; pintaN(); document.addEventListener('ponte', pintaN);
      el.querySelector('#ajAt').onclick = () => { SOM.tocar('toque'); SIS.atendimento() };
      el.querySelector('#ajCt').onclick = () => { SOM.tocar('toque'); SIS.contas() };
      el.querySelector('#ajLimpa').onclick = () => { SOM.tocar('toque'); if (SIS.limpaAvisos) SIS.limpaAvisos(); SIS.toast('Central de avisos <strong>limpa</strong>') };

      // ---------- sessão ----------
      const pintaTempo = () => { el.querySelector('#ajTempo').textContent = SIS.fmtTempo(EST.tempoMin).replace(' ', '') };
      pintaTempo(); document.addEventListener('tempo', pintaTempo);
      el.querySelector('#ajSair').onclick = () => { SOM.tocar('fecha'); try { ['devo-sis-comecou', 'devo-sis-aviso', 'devo-dk-janelas', 'devo-v3-tela'].forEach(k => sessionStorage.removeItem(k)) } catch {} PONTE.sair() };

      // o tema pode mudar pela barra de cima: o rádio acompanha
      const temaFora = () => { const v = temaPref(); el.querySelectorAll('[data-grupo="tema"] button').forEach(b => { const on = b.dataset.v === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1 }) };
      document.addEventListener('tema', temaFora);
      return () => { PG.solta(); timers.forEach(f => f()); document.removeEventListener('som', somFora); document.removeEventListener('ponte', pintaN); document.removeEventListener('tema', temaFora); document.removeEventListener('tempo', pintaTempo); cel.removeEventListener('change', pintaInterface) };
    }
  };
})();

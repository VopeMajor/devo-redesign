/* Mensagens · o canal. Refs: Solo Leveling (moldura, brasão, "! Mensagem"), Omniscient Reader (notificações), SAO (orbes, placas-flecha).
   Regras iguais às do jogo (lib/devo/npcs.ts + mensagens-app.tsx). Você não escreve: escolhe o que perguntar. */
(function () {
  const { SOM } = SIS;
  /* A conversa mora no jogo (save do jogador): aqui só se desenha PONTE.d.fios e se avisa o que o jogador escolheu.
     Os textos já chegam limpos pela ponte; quem escreve com textContent usa PONTE.cru(). */
  let ultimo = null;   // a última conversa aberta: voltar à tela volta a ela
  const FIOS = () => PONTE.d.fios, lg = nome => { const n = [...PONTE.cru(nome)].length; return n > 16 ? ' lg xl xxl' : n > 12 ? ' lg xl' : n > 8 ? ' lg' : n > 6 ? ' md' : '' };   // nome comprido: letra menor
  const hora = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') };
  const figura = m => m.fig ? `<img class="fig" src="/v3/figurinhas/${m.fig}.webp" alt="Figurinha" width="120" height="120">` : `<p>${m.t}</p>`;
  const ROSTOS = ['rato', 'galo', 'coruja', 'herdeiro'];

  // a pena de escrever: corte da ponta, fenda, respiro e filete, com o risco que ela deixa
  const PENA = '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="f" d="M26.6 3.2c-7.400 1.200-13.200 5-16.200 11.200L7.600 22.200l2.200 2.200 7.800-2.800c6.200-3 9.800-9 9-18.400z"/><path d="M26.600 3.200c-7.400 1.200-13.200 5-16.200 11.200L7.600 22.200l2.200 2.200 7.800-2.800c6.200-3 9.800-9 9-18.400z"/><path class="o" d="M8.700 23.300l7.600-7.600M24.400 5.800c-5.400 1.300-9.600 4.300-12 9M12.400 17.400l2.200 2.200M22.800 9.200l-4.400 4.400"/><circle class="g" cx="17.300" cy="14.700" r="1.700"/><path d="M4.400 28.400c3.200-1.700 5.600.9 8.800-.2 2.800-1 4.600-.9 6.800 0"/><path class="g" d="M25.200 26l1.500 2-1.500 2-1.500-2z"/></svg>';

  /* o retrato de quem conversa, no computador: a arte normal numa moldura oval de aço, em camadas (aro largo, filetes, contas, florões e losangos) */
  const BUSTO = { rato: 'rato-confiante', galo: 'galo-neutro', coruja: 'coruja-neutro', herdeiro: 'herdeiro3-neutro' };
  const QUADRO = id => {
    const em = (g, rx, ry) => { const a = g * Math.PI / 180; return [(100 + Math.cos(a) * rx).toFixed(1), (124 + Math.sin(a) * ry).toFixed(1)] };
    const contas = Array.from({ length: 60 }, (_, i) => { const [x, y] = em(i * 6 + 3, 84.5, 107.5); return `<circle cx="${x}" cy="${y}" r="1.35"/>` }).join('');
    const los = (x, y, w, h) => `<path class="q-l" d="M${x} ${y - h}L${+x + w} ${y}L${x} ${+y + h}L${x - w} ${y}Z"/>`;
    return `<svg class="quadro q-${id}" viewBox="0 0 200 250" aria-hidden="true"><defs><linearGradient id="qA" x1="0" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#f3f1ed"/><stop offset=".28" stop-color="#8d8a85"/><stop offset=".5" stop-color="#dcd9d3"/><stop offset=".74" stop-color="#5d5a56"/><stop offset="1" stop-color="#c9c5be"/></linearGradient><radialGradient id="qF" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="#5a4a45"/><stop offset=".6" stop-color="#2b2322"/><stop offset="1" stop-color="#141111"/></radialGradient><radialGradient id="qS" cx=".5" cy=".45" r=".56"><stop offset=".74" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient><clipPath id="qC"><ellipse cx="100" cy="124" rx="78" ry="101"/></clipPath></defs>
<ellipse cx="100" cy="124" rx="78" ry="101" fill="url(#qF)"/><g clip-path="url(#qC)"><image href="/v3/gente/${BUSTO[id]}.webp" x="5" y="36" width="190" height="190" preserveAspectRatio="xMidYMax slice"/><ellipse cx="100" cy="124" rx="78" ry="101" fill="url(#qS)"/></g>
<ellipse cx="100" cy="124" rx="84.5" ry="107.5" fill="none" stroke="#1b1918" stroke-width="15"/><ellipse cx="100" cy="124" rx="84.5" ry="107.5" fill="none" stroke="url(#qA)" stroke-width="12"/><ellipse cx="100" cy="124" rx="84.5" ry="107.5" fill="none" stroke="#24211f" stroke-width="5"/><g fill="#e9e6e0">${contas}</g><ellipse cx="100" cy="124" rx="78.4" ry="101.4" fill="none" stroke="#f1eee8" stroke-width=".8"/><ellipse cx="100" cy="124" rx="90.6" ry="113.6" fill="none" stroke="#f1eee8" stroke-width=".7" opacity=".8"/>
<image class="q-o" href="/v3/ornamentos/divisor-centro.webp" x="48" y="221" width="104" height="26" preserveAspectRatio="xMidYMid meet"/><image class="q-o" href="/v3/ornamentos/divisor-centro.webp" x="62" y="4" width="76" height="19" preserveAspectRatio="xMidYMid meet"/>${los(100, 234, 4.5, 6.5)}${los(100, 13, 3.4, 5)}</svg>`;
  };

  SIS.telas.mensagens = {
    montar(el) {
      let ativo = null, retratosLista = [], palcoAtivo = null, tira = null, visto = new Map(FIOS().map(f => [f.id, f.msgs.length])), fotoLista = '', cabeLista = () => {};
      const celular = () => matchMedia('(max-width:760px)').matches;
      el.innerHTML = `<div class="msg">
<aside class="canais cascata" aria-labelledby="canaisT"><span class="luz" aria-hidden="true"><span class="orn moldura"></span></span><span class="brasao-f mini" aria-hidden="true"></span><span class="brasao mini" aria-hidden="true"></span>
  <h2 class="filete-t" id="canaisT"><span class="losango cheio" aria-hidden="true"></span>Canais <small><span class="so-leitor">: </span><span id="nCan">${FIOS().length}</span></small></h2>
  <ul id="lista"></ul>
  <div class="trancado"><span class="cad" aria-hidden="true">${SIS_ORN.cadeado}</span>
    <div><b>Jogadores</b><p>Conversas livres entre jogadores ainda não foram liberadas.<span> O Anfitrião decide quando este canal abre.</span></p></div></div>
</aside>
<section class="conv" id="conv" aria-label="Conversa"></section><p class="so-leitor" id="avisoLeitor" aria-live="polite"></p></div>`;
      if (!document.getElementById('ornDefs')) document.body.insertAdjacentHTML('beforeend', SIS_ORN.defs.replace('<svg ', '<svg id="ornDefs" '));   // gradientes dos ícones: uma vez só
      document.body.classList.add('tela-calma');   // o chão para atrás dos vidros
      const lista = el.querySelector('#lista'), conv = el.querySelector('#conv'), raiz = el.querySelector('.msg');
      const fioDe = id => FIOS().find(x => x.id === id);
      /* a primeira conversa acabou (a pessoa saiu do canal depois de ouvir uma resposta, ou não há mais o que perguntar): quem falou se apresenta */
      const falou = new Set(); let tmApr = 0;
      function apresenta(id, espera = 420) { const f = falou.has(id) && fioDe(id); if (!f || f.sinal || APRESENTA.ja(id)) return; falou.delete(id); clearTimeout(tmApr); tmApr = setTimeout(() => APRESENTA.mostra(id, { nome: PONTE.cru(f.original), titulo: PONTE.cru(f.titulo) }), espera) }

      const retrata = () => JSON.stringify([ativo, FIOS().map(f => [f.id, f.nome, f.novas, f.digita, f.msgs.length])]);
      /* o rosto ILUSTRADO do jogo, com a mesma janela do medalhão (lib/devo/npc-rostos.json), já recortado */
      function ilustrado(caixa, id) {
        if (!ROSTOS.includes(id)) return false;
        caixa.innerHTML = `<img class="ilus" alt="" draggable="false" decoding="async" src="/v3/rostos/${id === 'herdeiro' ? 'herdeiro3' : id}-120.webp" srcset="/v3/rostos/${id === 'herdeiro' ? 'herdeiro3' : id}-120.webp 1x, /v3/rostos/${id === 'herdeiro' ? 'herdeiro3' : id}-180.webp 1.5x" width="60" height="60">`;   // recorte já exportado (ferramentas: rostos/ = janela de npc-rostos.json)
        return true;
      }
      /* bolas e medalhão do celular: o rosto ilustrado; palco do computador: o mesmo rosto desenhado, em busto, na moldura de aço */
      function rosto(caixa, n, grande) {
        if ((!grande || celular()) && ilustrado(caixa, n.id)) return null;
        if (grande && BUSTO[n.id]) { caixa.innerHTML = QUADRO(n.id); return null }
        caixa.innerHTML = n.sinal ? '<span class="sinal">?</span>' : '<span class="silhueta"></span>'; return null;
      }
      const solta = r => { if (r && r.palco && r.palco.solta) r.palco.solta() };
      function pintaLista(foca) {
        const atual = lista.contains(document.activeElement) ? document.activeElement.dataset.f : null;
        retratosLista.forEach(solta); retratosLista = [];
        fotoLista = retrata(); el.querySelector('#nCan').textContent = FIOS().length;
        lista.innerHTML = FIOS().map(f => { const n = f, u = f.msgs.at(-1); return `<li><button data-f="${f.id}" ${ativo === f.id ? 'aria-current="true"' : ''}>
  <span class="orbe" aria-hidden="true"><span class="cx"></span></span>
  <span class="txt">${ativo === f.id ? '<span class="luz" aria-hidden="true"><span class="orn dir"></span><i class="gm pt"></i></span>' : ''}<span class="l1"><b class="${lg(n.nome)}">${n.nome}</b>${u ? `<time datetime="${new Date(u.em).toISOString()}">${hora(u.em)}</time>` : ''}</span>
  <span class="ult">${f.digita ? '<i>digitando…</i>' : u ? (u.de === 'eu' ? 'Você: ' : '') + (u.fig ? 'Figurinha' : u.t) : '<i>Nenhuma mensagem ainda.</i>'}</span></span>${f.novas ? `<span class="novas">${f.novas}<span class="so-leitor"> não lidas</span></span>` : ''}</button></li>` }).join('');
        lista.querySelectorAll('button').forEach(b => {
          const r = rosto(b.querySelector('.orbe>.cx'), fioDe(b.dataset.f)); if (r) retratosLista.push(r);
          b.onclick = () => { if (b.dataset.f === ativo) return; SOM.tocar('abre', .6); abre(b.dataset.f, true) };
        });
        const alvo = foca || atual; if (alvo) lista.querySelector(`[data-f="${alvo}"]`)?.focus({ preventScroll: true });
        cabeLista();
      }
      function bolha(m, n, nova) {
        const cl = nova ? ' nova' : '';
        if (m.de === 'aviso') return `<li class="aviso-c${cl}">${m.t}</li>`;
        if (m.de === 'eu') return `<li class="eu${cl}"><div class="placa"><span class="quem">${m.fig ? 'Você enviou' : 'Você perguntou'} · <time>${hora(m.em)}</time></span>${figura(m)}</div></li>`;
        return `<li class="ele${cl}"><article class="placa"><span class="luz" aria-hidden="true"><span class="orn cab"></span></span><div class="cabec"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><span class="rot">Mensagem</span><span class="de${lg(n.nome)}"><span class="so-leitor"> de </span>${n.nome}</span><time>${hora(m.em)}</time><span class="ctl" aria-hidden="true">— ×</span></div>${figura(m)}</article></li>`;
      }
      function ficha(f, n) {   // a placa de status do contato (dados do próprio fio)
        const u = f.msgs.at(-1);
        return `<section class="ficha"><span class="luz" aria-hidden="true"><span class="orn cab"></span></span><h3><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Contato</h3><dl>
  <div><dt>Último contato</dt><dd>${u ? hora(u.em) : '—'}</dd></div>
  <div><dt>Perguntas</dt><dd>${f.feitas} de ${f.total}</dd></div>
  <div><dt>Mensagens</dt><dd>${f.msgs.length}</dd></div></dl></section>`;
      }
      const pertoDoFim = fio => fio.scrollHeight - fio.scrollTop - fio.clientHeight < 80;
      function abre(id, doToque) {
        const f = fioDe(id), n = f, cel = celular();
        if (cel && !tira) tira = SIS.camada(() => volta(true));
        solta(palcoAtivo); palcoAtivo = null; if (ativo && ativo !== id) apresenta(ativo);
        ativo = ultimo = id; PONTE.conversa(id); raiz.classList.add('aberta');
        conv.innerHTML = `<span class="luz" aria-hidden="true"><span class="orn"></span><i class="gm tl"></i><i class="gm tr"></i><i class="gm bl"></i><i class="gm br"></i></span><span class="brasao-f" aria-hidden="true"></span><span class="brasao" aria-hidden="true"></span><div class="topo">
  <button class="volta" aria-label="Voltar para os canais">${SIS_ORN.voltar}</button>
  <div class="id"><div class="k"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Canal seguro</div><div class="nn"><h2 class="n${lg(n.nome)}" id="convNome">${n.nome}</h2><button type="button" class="pena" aria-label="Mudar o nome deste contato">${PENA}</button></div><div class="s" id="estado">${n.titulo}</div></div>
</div>
<span class="palco" aria-hidden="true"><span class="cx"></span></span>${cel ? '' : ficha(f, n)}
<ol class="linha-msg" id="fio" tabindex="0" aria-label="Histórico da conversa com ${n.nome}" aria-live="polite" aria-relevant="additions">${f.msgs.length ? f.msgs.map(m => bolha(m, n)).join('') : '<li class="vazio"><p>Nenhuma mensagem ainda. A primeira palavra é sua.</p></li>'}</ol>
<footer class="pe"><div class="k" id="pk" role="status"></div><ol class="opcoes" id="op" aria-labelledby="pk"></ol></footer>`;
        conv.querySelector('.volta').onclick = volta; conv.querySelector('.pena').onclick = () => contato(id); nomeVisto = n.nome;
        conv.classList.remove('entra-c'); void conv.offsetWidth; conv.classList.add('entra-c');
        palcoAtivo = rosto(conv.querySelector('.palco>.cx'), n, true);
        estadoEspera(f);
        pintaOp(); pintaLista();
        const fio = conv.querySelector('#fio'), ult = [...fio.querySelectorAll('li.eu')].at(-1);
        // abre mostrando a sua última pergunta e a resposta inteira, nunca uma caixa cortada pela metade
        fio.scrollTop = ult ? ult.getBoundingClientRect().top - fio.getBoundingClientRect().top + fio.scrollTop - parseFloat(getComputedStyle(fio).paddingTop) + 4 : fio.scrollHeight;
        if (fio.scrollHeight - fio.clientHeight - fio.scrollTop < 90) fio.scrollTop = fio.scrollHeight;   // sobra pouco: mostra o fim da última fala em vez de cortá-la
        { let noFim = fio.scrollHeight - fio.clientHeight - fio.scrollTop < 4; fio.addEventListener('scroll', () => noFim = fio.scrollHeight - fio.clientHeight - fio.scrollTop < 4, { passive: true }); const ro = new ResizeObserver(() => { if (!fio.isConnected) return ro.disconnect(); if (noFim) fio.scrollTop = fio.scrollHeight }); ro.observe(fio); fio.lastElementChild && ro.observe(fio.lastElementChild) }   // a letra termina de carregar ou o rodapé muda de altura: continua no fim
        const rolou = () => fio.classList.toggle('rolou', fio.scrollTop > 4); fio.addEventListener('scroll', rolou, { passive: true }); rolou();
        fio.onclick = () => adianta();
        if (doToque) (cel ? conv.querySelector('.volta') : lista.querySelector(`[data-f="${id}"]`))?.focus();
      }
      function volta(semHistoria) {
        if (ativo === null) return;
        const era = ativo; SOM.tocar('fecha', .6);
        solta(palcoAtivo); palcoAtivo = null; ativo = null; raiz.classList.remove('aberta'); conv.innerHTML = ''; const cn = raiz.querySelector('.canais'); cn.classList.remove('entra-c'); void cn.offsetWidth; cn.classList.add('entra-c');
        pintaLista(era);
        apresenta(era); PONTE.conversa(null); ultimo = null; const t = tira; tira = null; if (semHistoria !== true && t) t();
      }
      /* o contato ganhou outro nome: troca onde ele está escrito, sem refazer a conversa */
      function renomeia(f) {
        nomeVisto = f.nome; const cru = PONTE.cru(f.nome); const h = conv.querySelector('#convNome'); h.textContent = cru; h.className = 'n' + lg(f.nome); conv.querySelector('#fio').setAttribute('aria-label', `Histórico da conversa com ${cru}`);
        conv.querySelectorAll('.ele .cabec .de').forEach(d => { d.lastChild.data = cru; d.className = 'de' + lg(f.nome) });
      }
      /* salvar o contato com o nome que quiser: só esta pessoa vê, e vai no progresso dela */
      function contato(id) {
        const f = fioDe(id); if (!f) return; SOM.tocar('toque', .5);
        const S = CD.sobre({ cls: 'at-veu mct-veu', rotulo: 'Salvar contato', foco: '#ctaN', html: `<section class="at-jn mct-jn sis-janela">${CD.LUZ}<h2>Salvar contato</h2><button type="button" class="at-x" aria-label="Fechar">×</button><form class="mct-f" novalidate>
  <span class="orbe" aria-hidden="true"><span class="cx"></span></span>
  <label class="at-cp"><span>Nome do contato<small aria-hidden="true"></small></span><input id="ctaN" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-describedby="ctaD"></label>
  <p class="mct-nt" id="ctaD">Só você vê este nome.</p>
  <div class="at-pe"><button type="submit" class="bt sim"><span>Salvar</span></button><button type="button" class="mct-or"${f.salvo ? '' : ' hidden'}>Voltar para ${f.original}</button></div></form></section>` });
        const J = S.J, N = J.querySelector('#ctaN'), conta = () => { const l = [...N.value]; if (l.length > 24) N.value = l.slice(0, 24).join(''); J.querySelector('.at-cp small').textContent = `${[...N.value].length}/24` };
        if (!ilustrado(J.querySelector('.cx'), id)) J.querySelector('.cx').innerHTML = f.sinal ? '<span class="sinal">?</span>' : '<span class="silhueta"></span>';
        N.value = PONTE.cru(f.nome); N.placeholder = PONTE.cru(f.original); conta(); N.oninput = conta; N.select();
        const guarda = nome => { PONTE.contato(id, nome); SOM.tocar('confirma', .6); S.fecha(); const av = el.querySelector('#avisoLeitor'); av.textContent = ''; setTimeout(() => { const c = fioDe(id); if (av.isConnected && c) av.textContent = `Contato salvo como ${PONTE.cru(c.nome)}` }, 350) };
        J.querySelector('.at-x').onclick = () => S.fecha(); J.querySelector('.mct-or').onclick = () => guarda(''); J.querySelector('form').onsubmit = e => { e.preventDefault(); guarda(N.value) };
      }
      function estadoEspera(f) {
        const n = f; if (ativo !== f.id) return;
        conv.classList.toggle('espera', !!f.espera); conv.classList.toggle('digita', !!f.digita);
        const e = conv.querySelector('#estado'); if (e) e.textContent = f.digita ? 'digitando…' : PONTE.cru(n.titulo);
      }
      let fotoOp = '', nomeVisto = '';
      function pintaOp() {
        const f = fioDe(ativo), n = f, ops = f.ops, ol = conv.querySelector('#op'); fotoOp = JSON.stringify([f.espera, f.ops, f.fim, f.nome]);
        conv.querySelector('#pk').innerHTML = f.espera ? `${n.nome} está respondendo…<span class="dica" aria-hidden="true"> ${matchMedia('(hover:none)').matches ? 'toque para adiantar' : 'toque ou Enter para adiantar'}</span>` : ops.length ? 'Escolha o que perguntar' : 'Nada mais a perguntar';
        ol.innerHTML = ops.length ? ops.map((c, i) => `<li><button data-c="${c.id}" ${c.acao ? 'class="acao"' : ''} ${f.espera ? 'data-espera aria-describedby="pk"' : ''}><span class="n" aria-hidden="true"><b>${i + 1}</b></span><span class="tx">${c.p}</span><span class="arr luz" aria-hidden="true"><span></span></span></button></li>`).join('') : `<li class="fim">${n.fim || n.nome + ' já disse tudo o que tinha a dizer. Por enquanto.'}</li>`;
        const nasceu = performance.now(); ol.querySelectorAll('button').forEach(b => b.onclick = () => { if (performance.now() - nasceu < 350) return; if (fioDe(ativo).espera) { SOM.tocar('toque', .4); PONTE.adianta(ativo) } else { SOM.tocar('confirma', .5); PONTE.pergunta(ativo, b.dataset.c) } });
      }
      const adianta = () => { const f = ativo && fioDe(ativo); if (f && f.espera) PONTE.adianta(ativo) };   // tocar nas mensagens (ou Enter/Espaço) entrega o resto de uma vez
      const foco = () => { const a = document.activeElement; return a && conv.contains(a) ? a : null };
      /* o jogo mudou: entram só as falas novas, sem refazer a tela */
      function chega() {
        if (ativo && !fioDe(ativo)) return volta();
        for (const f of FIOS()) {
          const tinha = visto.get(f.id) ?? 0, novas = f.msgs.slice(tinha); visto.set(f.id, f.msgs.length); if (!novas.length) continue;
          const dele = novas.filter(m => m.de !== 'eu');
          if (ativo === f.id) {
            const fio = conv.querySelector('#fio'), perto = pertoDoFim(fio) || novas.some(m => m.de === 'eu');
            fio.querySelector('.vazio')?.remove(); fio.insertAdjacentHTML('beforeend', novas.map(m => bolha(m, f, true)).join('')); if (perto) fio.scrollTop = fio.scrollHeight;
            if (dele.length) { falou.add(f.id); if (!f.sinal) APRESENTA.prepara(f.id); SOM.tocar('aviso', .45); const m = dele.at(-1); if (!m.fig && palcoAtivo && palcoAtivo.ator && palcoAtivo.ator.diz) palcoAtivo.ator.diz(PONTE.cru(m.t)) }   // a boca fala junto com a bolha
          } else if (dele.length) { SOM.tocar('aviso', .25); const av = el.querySelector('#avisoLeitor'); av.textContent = ''; requestAnimationFrame(() => av.textContent = `${dele.length > 1 ? dele.length + ' mensagens novas' : 'Nova mensagem'} de ${PONTE.cru(f.nome)}`) }
        }
        if (ativo) {
          const f = fioDe(ativo); if (f.novas) PONTE.conversa(ativo); if (!f.espera && !f.digita && !f.ops.length) apresenta(ativo, 2600);   // tempo de ler a última resposta
          if (f.nome !== nomeVisto) renomeia(f);
          estadoEspera(f); const foto = JSON.stringify([f.espera, f.ops, f.fim, f.nome]);
          if (foto !== fotoOp) { const a = foco(), eraOp = a && a.closest('#op'); pintaOp(); if (eraOp) (conv.querySelector('#op button') || conv.querySelector('#fio')).focus({ preventScroll: true }) }
          const d = conv.querySelector('.ficha dl'); if (d) d.outerHTML = ficha(f, f).match(/<dl>[^]*<\/dl>/)[0];
        }
        if (retrata() !== fotoLista) pintaLista()
      }
      const teclas = e => {
        if (ativo === null || e.altKey || e.ctrlKey || e.metaKey) return;
        const f = fioDe(ativo), alvo = e.target instanceof Element ? e.target : document.body;
        if (alvo.closest('input,textarea,select,[contenteditable]')) return;
        if (e.key === 'Escape' && celular()) { e.preventDefault(); volta(); return }
        if (f.espera && (e.key === 'Enter' || e.key === ' ') && !alvo.closest('button')) { e.preventDefault(); adianta(); return }
        if (/^[1-9]$/.test(e.key) && conv.contains(alvo)) { const b = conv.querySelectorAll('#op button')[+e.key - 1]; if (b) { e.preventDefault(); b.focus(); b.click() } }
      };
      document.addEventListener('keydown', teclas);
      const mq = matchMedia('(max-width:760px)'), troca = () => { if (ativo === null) return; const dentro = conv.contains(document.activeElement); if (!mq.matches && tira) { const t = tira; tira = null; t() } abre(ativo); if (dentro) conv.querySelector('#fio')?.focus() };
      mq.addEventListener('change', troca);
      pintaLista();
      if (!celular()) { const l = FIOS(), f = (ultimo && fioDe(ultimo)) || l.find(x => x.novas) || l.find(x => x.msgs.length) || l[0]; if (f) abre(f.id) }
      document.addEventListener('ponte', chega);
      // celular sem rolar: a lista se compacta por etapas (aviso curto e vãos menores, depois sem o cargo, depois sem o aviso) até todos os canais caberem inteiros
      const ulC = el.querySelector('.canais ul'), cxC = el.querySelector('.canais'), ETAPAS = ['j1', 'j2', 'j3'];
      cabeLista = () => {
        const lis = [...ulC.children]; ulC.style.removeProperty('--zc'); cxC.classList.remove(...ETAPAS, 'aperta'); if (!mq.matches || !ulC.clientHeight || !lis.length) return;
        const folga = () => { const cs = getComputedStyle(ulC), vaos = (parseFloat(cs.rowGap) || 0) * (lis.length - 1) + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom); return (ulC.clientHeight - vaos - 2) / lis.reduce((n, li) => n + li.offsetHeight, 0) };
        let f = folga(); for (const e of ETAPAS) { if (f >= .88) break; cxC.classList.add(e); f = folga() }
        if (f < 1) ulC.style.setProperty('--zc', Math.max(.74, f).toFixed(3)); if (f < .74) cxC.classList.add('aperta');   // letra ampliada: só aí a lista se arrasta, para nada ficar inalcançável
      };
      const roC = new ResizeObserver(() => requestAnimationFrame(cabeLista)); roC.observe(ulC); document.fonts?.ready.then(() => cabeLista());
      return () => {
        if (ativo) apresenta(ativo); roC.disconnect();
        document.removeEventListener('ponte', chega); PONTE.conversa(null); if (tira) { const t = tira; tira = null; t() }
        solta(palcoAtivo); retratosLista.forEach(solta);
        document.body.classList.remove('tela-calma'); document.removeEventListener('keydown', teclas); mq.removeEventListener('change', troca);
      };
    }
  };
})();

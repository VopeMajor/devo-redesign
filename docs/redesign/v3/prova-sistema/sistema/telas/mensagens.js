/* Mensagens · o canal. Refs: Solo Leveling (moldura, brasão, "! Mensagem"), Omniscient Reader (notificações), SAO (orbes, placas-flecha).
   Regras iguais às do jogo (lib/devo/npcs.ts + mensagens-app.tsx). Você não escreve: escolhe o que perguntar. */
(function () {
  const { SOM } = SIS;
  // textos LITERAIS do jogo (lib/devo/npcs.ts)
  const NPCS = {
    rato: { nome: 'O Rato', titulo: 'Anfitrião', vivo: 'rato', escolhas: [
      { id: 'regras', p: 'Quais são as regras daqui?', r: ['Hihihi! Simples, querido {nome}: o tempo é a vida, e o jogo é a única fonte dela.', 'O resto você descobre perdendo.'] },
      { id: 'sair', p: 'Como eu saio deste lugar?', r: ['Sair? Que palavra feia!', 'Ninguém sai. Alguns só param de jogar. Hihihi.'] },
      { id: 'horas', p: 'Como ganho mais horas?', r: ['Jogando. E vencendo. Só isso.', 'Perder também ensina, mas costuma ser a última lição.'] },
      { id: 'promessas', p: 'Posso confiar em você?', depois: 'regras', r: ['Que pergunta maravilhosa!', 'Não confie muito em promessas. Confie ainda menos em mim!'] },
    ] },
    herdeiro: { nome: 'O Herdeiro', titulo: 'Herdeiro Absoluto', escolhas: [
      { id: 'quem', p: 'Quem é você, afinal?', r: ['Alguém que nasceu para vencer. Você, {nome}, nasceu para assistir.', 'Isso é tudo que precisa saber.'] },
      { id: 'ajuda', p: 'Você pode me ajudar a sobreviver?', r: ['Ajudar? Eu não invisto em ativos sem valor.', 'Prove que vale alguma coisa e talvez eu reconsidere.'] },
    ] },
    desconhecido: { nome: '???', titulo: 'Remetente desconhecido', sinal: true, escolhas: [
      { id: 'quem', p: 'Quem está falando?', r: ['Alguém que já esteve onde você está.'] },
      { id: 'porque', p: 'Por que eu não deveria confiar no Rato?', r: ['Porque ele escolhe quem entra em cada sala.', 'Sala 07. Não entre.'] },
    ] },
    coruja: { nome: 'Coruja', titulo: 'Guardiã das Cartas', vivo: 'coruja', escolhas: [
      { id: 'esqueceu', p: 'Que coisa você esqueceu de me avisar?', r: ['Coleções não são a única forma de agrupar um certo tipo de carta.'] },
    ] },
    galo: { nome: 'O Galo', titulo: 'Anfitrião', vivo: 'galo', fim: 'Sabe onde me encontrar.', escolhas: [] },
  };
  // o estado do esboço: o Rato já respondeu uma pergunta; a Coruja mandou algo novo
  const agora = Date.now(), min = m => agora - m * 60000;
  const FIOS = [
    { id: 'rato', msgs: [{ de: 'eu', t: 'Quais são as regras daqui?', em: min(14) }, { de: 'npc', t: 'Hihihi! Simples, querido Jinta: o tempo é a vida, e o jogo é a única fonte dela.', em: min(14) }, { de: 'npc', t: 'O resto você descobre perdendo.', em: min(13) }], feitas: ['regras'], novas: 0 },
    { id: 'galo', msgs: [{ de: 'npc', t: 'Sabe onde me encontrar.', em: min(52) }], feitas: [], novas: 1 },
    { id: 'coruja', msgs: [{ de: 'npc', t: 'Gostei da figurinha.', em: min(180) }], feitas: [], novas: 0 },
    { id: 'herdeiro', msgs: [], feitas: [], novas: 0 },
    { id: 'desconhecido', msgs: [], feitas: [], novas: 0 },
  ];
  SIS.naoLidas = () => FIOS.reduce((n, f) => n + f.novas, 0);
  const hora = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') };
  const nome = s => s.replace(/\{nome\}/g, SIS.EST.nome || 'Jinta');
  const abertas = (n, f) => { const a = n.escolhas.filter(c => !f.feitas.includes(c.id) && (!c.depois || f.feitas.includes(c.depois))); return a };
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  SIS.telas.mensagens = {
    montar(el) {
      let ativo = null, retratosLista = [], palcoAtivo = null;
      const timersDe = new Map();   // os timers de cada fio: a resposta continua chegando "no fundo" se você trocar de canal
      const celular = () => matchMedia('(max-width:760px)').matches;
      el.innerHTML = `<div class="msg">
<aside class="canais cascata" aria-labelledby="canaisT"><span class="luz" aria-hidden="true"><span class="orn moldura"></span></span><span class="brasao-f mini" aria-hidden="true"></span><span class="brasao mini" aria-hidden="true"></span>
  <h2 class="filete-t" id="canaisT"><span class="losango cheio" aria-hidden="true"></span>Canais <small><span class="so-leitor">: </span>${FIOS.length}</small></h2>
  <ul id="lista"></ul>
  <div class="trancado"><span class="cad" aria-hidden="true">${SIS_ORN.cadeado}</span>
    <div><b>Jogadores</b><p>Conversas livres entre jogadores ainda não foram liberadas.</p></div></div>
</aside>
<section class="conv" id="conv" aria-label="Conversa"></section><p class="so-leitor" id="avisoLeitor" aria-live="polite"></p></div>`;
      if (!document.getElementById('ornDefs')) document.body.insertAdjacentHTML('beforeend', SIS_ORN.defs.replace('<svg ', '<svg id="ornDefs" '));   // gradientes dos ícones: uma vez só
      document.body.classList.add('tela-calma');   // o chão para atrás dos vidros
      const lista = el.querySelector('#lista'), conv = el.querySelector('#conv'), raiz = el.querySelector('.msg');
      const fioDe = id => FIOS.find(x => x.id === id), idDe = n => Object.keys(NPCS).find(k => NPCS[k] === n);

      /* o rosto ILUSTRADO do jogo (public/images/npc), com a mesma janela do medalhão do jogo (lib/devo/npc-rostos.json) */
      const ILUS = {"rato": ["sorriso", 415, 380, 560], "galo": ["neutro", 540, 335, 560], "coruja": ["neutro", 535, 330, 560], "herdeiro": ["neutro", 545, 330, 560]};
      function ilustrado(caixa, id) {
        const m = ILUS[id]; if (!m) return false;
                caixa.innerHTML = `<img class="ilus" alt="" draggable="false" decoding="async" src="rostos/${id}-120.webp" srcset="rostos/${id}-120.webp 1x, rostos/${id}-180.webp 1.5x" width="60" height="60">`;   // recorte já exportado (ferramentas: rostos/ = janela de npc-rostos.json)
        return true;
      }
      /* bolas e medalhão do celular: o rosto ilustrado; palco do computador: o sprite em pixel de corpo inteiro (3x) */
      function rosto(caixa, n, grande) {
        if ((!grande || celular()) && ilustrado(caixa, idDe(n))) return null;
        if (grande && n.vivo && window.SIS_RETRATO) { const r = SIS_RETRATO(caixa, n.vivo, 3); if (r) return r }
        caixa.innerHTML = n.sinal ? '<span class="sinal">?</span>' : '<span class="silhueta"></span>'; return null;
      }
      const solta = r => { if (r && r.palco && r.palco.solta) r.palco.solta() };
      function pintaLista(foca) {
        const atual = lista.contains(document.activeElement) ? document.activeElement.dataset.f : null;
        retratosLista.forEach(solta); retratosLista = [];
        lista.innerHTML = FIOS.map(f => { const n = NPCS[f.id], u = f.msgs.at(-1); return `<li><button data-f="${f.id}" ${ativo === f.id ? 'aria-current="true"' : ''}>
  <span class="orbe" aria-hidden="true"><span class="cx"></span></span>
  <span class="txt">${ativo === f.id ? '<span class="luz" aria-hidden="true"><span class="orn dir"></span><i class="gm pt"></i></span>' : ''}<span class="l1"><b>${n.nome}</b>${u ? `<time datetime="${new Date(u.em).toISOString()}">${hora(u.em)}</time>` : ''}</span><small>${n.titulo}</small>
  <span class="ult">${f.espera ? '<i>digitando…</i>' : u ? (u.de === 'eu' ? 'Você: ' : '') + esc(u.t) : '<i>Nenhuma mensagem ainda.</i>'}</span></span>${f.novas ? `<span class="novas">${f.novas}<span class="so-leitor"> não lidas</span></span>` : ''}</button></li>` }).join('');
        lista.querySelectorAll('button').forEach(b => {
          const r = rosto(b.querySelector('.orbe>.cx'), NPCS[b.dataset.f]); if (r) retratosLista.push(r);
          b.onclick = () => { if (b.dataset.f === ativo) return; SOM.tocar('abre', .6); abre(b.dataset.f, true) };
        });
        const alvo = foca || atual; if (alvo) lista.querySelector(`[data-f="${alvo}"]`)?.focus({ preventScroll: true });
      }
      function bolha(m, n, nova) {
        const cl = nova ? ' nova' : '';
        if (m.de === 'eu') return `<li class="eu${cl}"><div class="placa"><span class="quem">Você perguntou · <time>${hora(m.em)}</time></span><p>${esc(m.t)}</p></div></li>`;
        return `<li class="ele${cl}"><article class="placa"><span class="luz" aria-hidden="true"><span class="orn cab"></span></span><div class="cabec"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Mensagem<span class="de"><span class="so-leitor"> de </span>${n.nome}</span><time>${hora(m.em)}</time><span class="ctl" aria-hidden="true">— ×</span></div><p>${esc(m.t)}</p></article></li>`;
      }
      function ficha(f, n) {   // a placa de status do contato (dados do próprio fio)
        const total = (n.escolhas || []).length, u = f.msgs.at(-1);
        return `<section class="ficha"><span class="luz" aria-hidden="true"><span class="orn cab"></span></span><h3><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Contato</h3><dl>
  <div><dt>Último contato</dt><dd>${u ? hora(u.em) : '—'}</dd></div>
  <div><dt>Perguntas</dt><dd>${f.feitas.length} de ${total}</dd></div>
  <div><dt>Mensagens</dt><dd>${f.msgs.length}</dd></div></dl></section>`;
      }
      const pertoDoFim = fio => fio.scrollHeight - fio.scrollTop - fio.clientHeight < 80;
      function abre(id, doToque) {
        const f = fioDe(id), n = NPCS[id], cel = celular();
        if (cel && ativo === null && doToque) history.pushState({ devoConversa: id }, '');
        solta(palcoAtivo); palcoAtivo = null;
        ativo = id; f.novas = 0; raiz.classList.add('aberta');
        conv.innerHTML = `<span class="luz" aria-hidden="true"><span class="orn"></span><i class="gm tl"></i><i class="gm tr"></i><i class="gm bl"></i><i class="gm br"></i></span><span class="brasao-f" aria-hidden="true"></span><span class="brasao" aria-hidden="true"></span><div class="topo">
  <button class="volta" aria-label="Voltar para os canais">${SIS_ORN.voltar}</button>
  <div class="id"><div class="k"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Canal seguro</div><h2 class="n" id="convNome">${n.nome}</h2><div class="s" id="estado">${n.titulo}</div></div>
</div>
<span class="palco" aria-hidden="true"><span class="cx"></span></span>${cel ? '' : ficha(f, n)}
<ol class="linha-msg" id="fio" tabindex="0" aria-label="Histórico da conversa com ${n.nome}" aria-live="polite" aria-relevant="additions">${f.msgs.length ? f.msgs.map(m => bolha(m, n)).join('') : '<li class="vazio"><p>Nenhuma mensagem ainda. A primeira palavra é sua.</p></li>'}</ol>
<footer class="pe"><div class="k" id="pk" role="status"></div><ol class="opcoes" id="op" aria-labelledby="pk"></ol></footer>`;
        conv.querySelector('.volta').onclick = volta;
        conv.classList.remove('entra-c'); void conv.offsetWidth; conv.classList.add('entra-c');
        palcoAtivo = rosto(conv.querySelector('.palco>.cx'), n, true);
        estadoEspera(f);
        pintaOp(); pintaLista();
        const fio = conv.querySelector('#fio'), ult = [...fio.querySelectorAll('li.eu')].at(-1);
        // abre mostrando a sua última pergunta e a resposta inteira, nunca uma caixa cortada pela metade
        fio.scrollTop = ult ? ult.getBoundingClientRect().top - fio.getBoundingClientRect().top + fio.scrollTop - parseFloat(getComputedStyle(fio).paddingTop) + 4 : fio.scrollHeight;
        const rolou = () => fio.classList.toggle('rolou', fio.scrollTop > 4); fio.addEventListener('scroll', rolou, { passive: true }); rolou();
        fio.onclick = () => adianta(f);
        if (doToque) (cel ? conv.querySelector('.volta') : lista.querySelector(`[data-f="${id}"]`))?.focus();
      }
      function volta(semHistoria) {
        if (ativo === null) return;
        const era = ativo; SOM.tocar('fecha', .6);
        solta(palcoAtivo); palcoAtivo = null; ativo = null; raiz.classList.remove('aberta'); conv.innerHTML = ''; const cn = raiz.querySelector('.canais'); cn.classList.remove('entra-c'); void cn.offsetWidth; cn.classList.add('entra-c');
        pintaLista(era);
        if (semHistoria !== true && history.state && history.state.devoConversa) history.back();
      }
      const aoVoltarHist = () => { if (ativo !== null && celular()) volta(true) };
      function estadoEspera(f) {
        const n = NPCS[f.id], aqui = ativo === f.id; if (!aqui) return;
        conv.classList.toggle('espera', !!f.espera); conv.classList.toggle('digita', !!f.digita);
        const e = conv.querySelector('#estado'); if (e) e.textContent = f.digita ? 'digitando…' : n.titulo;
      }
      function pintaOp() {
        const f = fioDe(ativo), n = NPCS[ativo], ops = abertas(n, f), ol = conv.querySelector('#op');
        conv.querySelector('#pk').innerHTML = f.espera ? `${n.nome} está respondendo…<span class="dica" aria-hidden="true"> toque ou Enter para adiantar</span>` : ops.length ? 'Escolha o que perguntar' : 'Nada mais a perguntar';
        ol.innerHTML = ops.length ? ops.map((c, i) => `<li><button data-c="${c.id}" ${f.espera ? 'data-espera aria-describedby="pk"' : ''}><span class="n" aria-hidden="true"><b>${i + 1}</b></span><span class="tx">${esc(c.p)}</span><span class="arr luz" aria-hidden="true"><span></span></span></button></li>`).join('') : `<li class="fim">${n.fim || n.nome + ' já disse tudo o que tinha a dizer. Por enquanto.'}</li>`;
        ol.querySelectorAll('button').forEach(b => b.onclick = () => { if (f.espera) { SOM.tocar('toque', .4); adianta(f) } else pergunta(b.dataset.c) });
      }
      function pergunta(cid) {
        const f = fioDe(ativo), n = NPCS[ativo], c = n.escolhas.find(x => x.id === cid), fio = conv.querySelector('#fio');
        if (!c || f.espera || f.feitas.includes(cid)) return;
        SOM.tocar('confirma', .5);
        f.feitas.push(cid); const m = { de: 'eu', t: c.p, em: Date.now() }; f.msgs.push(m);
        fio.querySelector('.vazio')?.remove(); fio.insertAdjacentHTML('beforeend', bolha(m, n, true)); fio.scrollTop = fio.scrollHeight;
        f.fila = c.r.map(nome); f.espera = f.fila.length > 0; estadoEspera(f); pintaLista();
        pintaOp(); conv.querySelector(`#op button`)?.focus();
        if (!f.espera) return;
        const ts = []; timersDe.set(f.id, ts); let t = 700;
        f.fila.forEach(linha => {
          ts.push(setTimeout(() => { f.digita = true; estadoEspera(f); if (ativo !== f.id) pintaLista() }, t));
          t += Math.min(2400, 1100 + linha.length * 18);
          ts.push(setTimeout(() => entrega(f), t));
          t += 300;
        });
      }
      function entrega(f) {   // a próxima fala da fila chega; fora do canal aberto, ela chega "no fundo" e acende as não lidas
        const n = NPCS[f.id], texto = f.fila.shift(); if (texto === undefined) return;
        const mm = { de: 'npc', t: texto, em: Date.now() }; f.msgs.push(mm); f.digita = false;
        const fim = !f.fila.length; if (fim) { f.espera = false; timersDe.delete(f.id) }
        if (ativo === f.id) {
          const fio = conv.querySelector('#fio'), perto = pertoDoFim(fio);
          fio.insertAdjacentHTML('beforeend', bolha(mm, n, true)); if (perto) fio.scrollTop = fio.scrollHeight;
          SOM.tocar('aviso', .45);
          if (palcoAtivo && palcoAtivo.ator && palcoAtivo.ator.diz) palcoAtivo.ator.diz(texto);   // a boca fala junto com a bolha na tela
          estadoEspera(f);
          if (fim) { const tinhaFoco = conv.contains(document.activeElement); pintaOp(); if (tinhaFoco) (conv.querySelector('#op button') || fio).focus() }
          pintaLista();
        } else { f.novas++; SOM.tocar('aviso', .25); pintaLista(); const av = el.querySelector('#avisoLeitor'); if (av) { av.textContent = ''; requestAnimationFrame(() => av.textContent = `${f.novas > 1 ? f.novas + ' mensagens novas' : 'Nova mensagem'} de ${n.nome}`) } }
      }
      function adianta(f) {   // tocar nas mensagens (ou Enter/Espaço) entrega o resto de uma vez
        if (!f || !f.espera) return;
        (timersDe.get(f.id) || []).forEach(clearTimeout); timersDe.delete(f.id);
        while (f.fila && f.fila.length) entrega(f);
      }
      const teclas = e => {
        if (ativo === null || e.altKey || e.ctrlKey || e.metaKey) return;
        const f = fioDe(ativo), alvo = e.target instanceof Element ? e.target : document.body;
        if (alvo.closest('input,textarea,select,[contenteditable]')) return;
        if (e.key === 'Escape' && celular()) { e.preventDefault(); volta(); return }
        if (f.espera && (e.key === 'Enter' || e.key === ' ') && !alvo.closest('button')) { e.preventDefault(); adianta(f); return }
        if (/^[1-9]$/.test(e.key) && conv.contains(alvo)) { const b = conv.querySelectorAll('#op button')[+e.key - 1]; if (b) { e.preventDefault(); b.focus(); b.click() } }
      };
      document.addEventListener('keydown', teclas);
      window.addEventListener('popstate', aoVoltarHist);
      const mq = matchMedia('(max-width:760px)'), troca = () => { if (ativo === null) return; const dentro = conv.contains(document.activeElement); if (mq.matches && !(history.state && history.state.devoConversa)) history.pushState({ devoConversa: ativo }, ''); abre(ativo); if (dentro) conv.querySelector('#fio')?.focus() };
      mq.addEventListener('change', troca);
      pintaLista();
      const q = new URLSearchParams(location.search).get('conversa');
      if (q && NPCS[q]) abre(q); else if (!celular()) abre('rato');
      // celular sem rolar (21/12): a lista de canais encolhe para caber inteira
      const ulC = el.querySelector('.canais ul');
      const cabeLista = () => { const lis = [...ulC.children]; ulC.style.removeProperty('--zc'); if (!mq.matches || !ulC.clientHeight) return; const cs = getComputedStyle(ulC), gaps = (parseFloat(cs.rowGap) || 0) * (lis.length - 1) + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), need = ulC.scrollHeight - gaps, have = ulC.clientHeight - gaps; if (need > have + 1) { const f = Math.max(.55, (have - 2) / need).toFixed(3); ulC.style.setProperty('--zc', f) } };
      const roC = new ResizeObserver(() => requestAnimationFrame(cabeLista)); roC.observe(ulC);
      return () => {
        roC.disconnect();
        timersDe.forEach(ts => ts.forEach(clearTimeout)); timersDe.clear();
        FIOS.forEach(f => { if (f.espera) { while (f.fila && f.fila.length) { f.msgs.push({ de: 'npc', t: f.fila.shift(), em: Date.now() }); f.novas++ } f.espera = f.digita = false } });
        solta(palcoAtivo); retratosLista.forEach(solta);
        if (history.state && history.state.devoConversa) history.replaceState(null, ''); document.body.classList.remove('tela-calma'); document.removeEventListener('keydown', teclas); window.removeEventListener('popstate', aoVoltarHist); mq.removeEventListener('change', troca);
      };
    }
  };
})();

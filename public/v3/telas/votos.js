/* Deadly Votes · o tribunal: as convocações abertas, o arquivo de casos, o dossiê e a escolha de cartas com peso.
   Os casos vêm do servidor (/api/record, pela ponte) e é ele quem confere vagas, peso e cartas. O link do grupo só chega a
   quem foi aceito, com o caso em andamento; prêmios planejados pela equipe nunca chegam aqui. */
(function () {
  const { SOM, ICONE } = SIS, K = PONTE.cat, POR = {}, indexa = () => K.cartas.forEach(c => POR[c.id] = c); indexa(); PONTE.aoCat.push(indexa);
  const MINI = id => `/images/cartas/${id}/arte-256.webp`;
  // estados do jogo (lib/devo/deadly-votes.ts → DEADLY_VOTE_STATUS)
  const ST = { convocado: ['Convocado', 'Inscrições abertas'], 'em-progresso': ['Em andamento', 'Grupo aberto aos inscritos'], concluido: ['Encerrado', 'Resultado registrado'], cancelado: ['Cancelado', 'Edição suspensa pelo Dealer'], falha: ['Falha', 'Caso perdido'] };
  const ABERTOS = ['convocado', 'em-progresso'];
  const p2 = n => String(n).padStart(2, '0'), num = n => '№ ' + String(n).padStart(3, '0');
  const DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], quando = (ms, hora = true) => { const d = new Date(ms); return `${DIA[d.getDay()]} ${p2(d.getDate())}/${p2(d.getMonth() + 1)}${hora ? ` · ${p2(d.getHours())}h${p2(d.getMinutes())}` : ''}` };
  const LUZ = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span>`;
  // marcas dos cinco estados (o mesmo desenho no arquivo e no dossiê)
  const MARCA = {
    convocado: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
    'em-progresso': '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="currentColor"/><path d="M8 4.6l3.4 3.4L8 11.4 4.6 8z" fill="var(--fundo0)"/></svg>',
    concluido: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="currentColor"/></svg>',
    cancelado: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 11L11 5" stroke="currentColor" stroke-width="1.4"/></svg>',
    falha: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.5v4.6" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="11.2" r="1" fill="currentColor"/></svg>',
  };
  const BALANCA = '<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="100" r="92" stroke-width="1.2"/><circle cx="100" cy="100" r="86" stroke-width=".8" stroke-dasharray="2 5"/><path d="M100 22l7 9-7 9-7-9z" fill="currentColor"/><path d="M100 40v122M88 50h24M30 66c24-10 46-14 70-14s46 4 70 14"/><circle cx="100" cy="64" r="5"/><path d="M48 62L30 112M48 62l18 50M152 62l-18 50M152 62l18 50"/><path d="M24 112h48c0 14-11 22-24 22s-24-8-24-22zM128 112h48c0 14-11 22-24 22s-24-8-24-22z"/><path d="M74 172h52M80 162h40l6 10H74zM92 150h16"/><path d="M62 178c-14-6-26-18-32-32M138 178c14-6 26-18 32-32" stroke-width="1.2"/><path d="M40 160l-6 2 2-6M160 160l6 2-2-6" stroke-width="1.2"/></svg>';
  const CICLO = ['Convocação', 'Em sessão', 'Resultado'];
  const passoDe = st => st === 'convocado' ? 0 : st === 'em-progresso' ? 1 : 2;
  const ciclo = c => `<ol class="ciclo${c.st === 'falha' ? ' falhou' : c.st === 'cancelado' ? ' parou' : ''}" aria-label="Ciclo do caso">${CICLO.map((t, k) => { const p = passoDe(c.st); return `<li class="${k < p ? 'feito' : k === p ? 'agora' : ''}"${k === p ? ' aria-current="step"' : ''}><i aria-hidden="true"></i><span>${k === 2 && c.st === 'cancelado' ? 'Cancelado' : k === 2 && c.st === 'falha' ? 'Falha' : t}</span></li>` }).join('')}</ol>`;
  const tx = t => PONTE.texto(t);
  const registro = c => c.res === 'sobreviveu' ? 'Sobreviveu' : c.res === 'eliminado' ? tx('Eliminad{o|a}') : c.eu === 'pendente' ? 'Em análise' : c.eu === 'recusada' ? 'Recusada' : c.eu ? tx('Inscrit{o|a}') : tx('Não inscrit{o|a}');
  const placar = c => { const s = c.sobre ? `${c.sobre} ${c.sobre === 1 ? 'sobreviveu' : 'sobreviveram'}` : '', e = c.elim ? `${c.elim} ${c.elim === 1 ? 'eliminado' : 'eliminados'}` : ''; return [s, e].filter(Boolean).map(x => `<span class="nq">${x}</span>`).join(' · ') };
  const acaoDe = c => c.adm === 'aprovacao' ? 'Pedir inscrição' : 'Inscrever-se';
  const dentro = c => c.eu === 'pendente' || c.eu === 'aceita', cheio = c => c.vagas !== null && c.insc >= c.vagas;
  const podeEntrar = c => c.st === 'convocado' && !c.eu && !cheio(c);
  // o que se leva: { carta: cópias }
  const levaDe = c => { const l = {}; c.cartas.forEach(x => { l[x] = (l[x] || 0) + 1 }); return l };
  const pesoDe = l => Object.entries(l).reduce((s, [id, n]) => s + (POR[id] ? POR[id].peso * n : 0), 0);
  // a contagem: horas, minutos e segundos; de longe (dois dias ou mais), dias, horas e minutos
  const partes = s => s >= 172800 ? [[Math.floor(s / 86400), 'dias'], [Math.floor(s / 3600) % 24, 'h'], [Math.floor(s / 60) % 60, 'min']] : [[Math.floor(s / 3600), 'h'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 's']];
  const fala = s => { const d = s >= 172800 ? Math.floor(s / 86400) : 0, h = Math.floor(s / 3600) - d * 24, m = Math.floor(s / 60) % 60; return [d ? `${d} dias` : '', h ? `${h} ${h === 1 ? 'hora' : 'horas'}` : '', m && !d ? `${m} ${m === 1 ? 'minuto' : 'minutos'}` : ''].filter(Boolean).join(' e ') || 'menos de 1 minuto' };
  SIS.VOTO = { partes, fala, num, quando, podeEntrar, acaoDe, lista: () => PONTE.votos(), dentro, registro,
    // o Devo do Início: primeiro o de quem já está dentro (em sessão antes dos que vão abrir), até ele terminar; depois, o que aceita inscrição
    aberto: () => { const L = PONTE.votos(), meus = L.filter(c => ABERTOS.includes(c.st) && dentro(c)); return meus.find(c => c.st === 'em-progresso') || meus.sort((a, b) => a.ini - b.ini)[0] || L.filter(podeEntrar)[0] || null } };   // o Início mostra a convocação com as mesmas contas

  let selId = null, pag = 0, rascunho = {}, pintado = -1, sigMontada = '';
  const sig = () => PONTE.d.votosEm === pintado ? sigMontada : `${PONTE.d.votosEm}|${PONTE.d.votosErro}`;

  /* o arco e a carta de dificuldade na mesma linha, em cima do título */
  const linhaArco = c => c.arco || c.dif ? `<p class="arco">${[c.arco, c.dif && `<span class="so-leitor">Dificuldade: </span>${MESA.dif(c.dif)}`].filter(Boolean).join(' · ')}</p>` : '';
  SIS.telas.votos = {
    assina: sig,
    montar(el) {
      pintado = -1; sigMontada = sig();
      const d = PONTE.d;
      if (!d.votosEm) {
        CD.estado(el, { titulo: 'Deadly Votes', ...(d.votosErro ? { k: 'O tribunal não respondeu', texto: d.votosErro, tipo: 'erro', refaz: async () => { CD.estado(el, { titulo: 'Deadly Votes', k: 'Abrindo os casos…', tipo: 'carregando' }); await PONTE.recarrega('votos'); SIS.refaz(true) } } : { k: 'Abrindo os casos…', tipo: 'carregando' }) });
        return () => {};
      }
      const cel = matchMedia('(max-width:760px)'), altos = [matchMedia('(min-height:800px)'), matchMedia('(min-height:700px)')], altosPc = [matchMedia('(min-height:860px)'), matchMedia('(min-height:780px)')];   // computador baixo: menos casos por página, para a janela (e os botões do caso) caber sem rolar
      let CASOS = PONTE.votos(), vivo = true, tic = null, veu = null, indo = false; const T = [], depois = (f, ms) => T.push(setTimeout(f, ms));
      const abertos = () => CASOS.filter(c => ABERTOS.includes(c.st)), arquivo = () => CASOS.filter(c => !ABERTOS.includes(c.st)), caso = () => abertos().find(c => c.id === selId) || abertos()[0] || null;
      const porPag = () => cel.matches ? (altos[0].matches ? 5 : altos[1].matches ? 4 : 3) : altosPc[0].matches ? 5 : altosPc[1].matches ? 4 : 3;
      selId = caso()?.id ?? null;

      el.innerHTML = `
<section class="caso sis-janela cascata" id="dvCaso" aria-labelledby="dvT">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><span id="dvCab">Convocação</span><span class="num" id="dvNum"></span></header>
  <div class="corpo"><div class="abertos" id="dvAb" role="group" aria-label="Casos abertos"></div><div class="miolo-caso" id="dvMiolo"></div></div>
</section>
<section class="arquivo sis-janela leve cascata" id="dvArq" aria-labelledby="dvA"><span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>
  <header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><h2 id="dvA">Arquivo de casos</h2></header>
  <div class="corpo"><dl class="estados" id="dvEst"></dl><div class="sis-div" aria-hidden="true"></div><ul class="casos" id="dvCs"></ul>
    <div class="marca-arq" aria-hidden="true">${BALANCA}</div>
    <div class="pe-arq"><div class="sis-div" aria-hidden="true"></div><div class="dv-pg" id="dvPg" hidden><button type="button" data-d="-1" aria-label="Casos mais novos">${ICONE.voltar}</button><span aria-live="polite"></span><button type="button" data-d="1" aria-label="Casos mais antigos">${ICONE.seta}</button></div><p class="nota-arq" id="dvNota"></p></div>
  </div>
</section>`;
      const $ = s => el.querySelector(s);
      const PG = SIS.paginas(el, [[$('#dvCaso'), 'Convocação', { aviso: abertos().some(podeEntrar) }], [$('#dvArq'), 'Arquivo']]);
      const pontoAba = () => { const ab = el.querySelector('.pg-abas button'); if (!ab) return; ab.querySelectorAll('.pg-aviso,.so-leitor').forEach(n => n.remove()); if (abertos().some(podeEntrar)) ab.insertAdjacentHTML('beforeend', '<b class="pg-aviso" aria-hidden="true"></b><span class="so-leitor">, com aviso</span>') };

      const levadasHtml = (c, lugar) => {
        if (c.peso === null || !dentro(c)) return '';
        const l = levaDe(c), ids = Object.keys(l).filter(id => POR[id]).sort((a, b) => POR[b].peso - POR[a].peso), max = cel.matches ? 5 : 8, ve = ids.slice(0, ids.length > max ? max - 1 : max), resto = ids.length - ve.length;
        return `<div class="levadas"><div class="lv-topo"><span>Cartas que você leva</span><b>Peso ${pesoDe(l)} / ${c.peso}</b></div>${ids.length ? `<ul>${ve.map(id => `<li style="--rc:var(--r-${POR[id].r})" title="${POR[id].n}"><img src="${MINI(id)}" alt="" width="42" height="58" decoding="async"><span class="so-leitor">${POR[id].n}</span>${l[id] > 1 ? `<b>×${l[id]}</b>` : ''}</li>`).join('')}${resto ? `<li class="mais" title="${ids.slice(ve.length).map(id => POR[id].n).join(', ')}"><span aria-hidden="true">+${resto}</span><span class="so-leitor">e ${ids.slice(ve.length).map(id => POR[id].n).join(', ')}</span></li>` : ''}</ul>` : '<p class="lv-nada">Nenhuma carta.</p>'}${lugar === 'caso' && c.st === 'convocado' ? '<button type="button" class="ler" id="dvTroca">Trocar<span class="nc"> cartas</span></button>' : ''}</div>`;
      };

      const borda = () => { const B = $('#dvAb'); B.classList.toggle('tem-e', B.scrollLeft > 4); B.classList.toggle('tem-d', B.scrollWidth - B.clientWidth - B.scrollLeft > 4) }; $('#dvAb').addEventListener('scroll', borda, { passive: true });
      function pintaAbertos() {
        const A = abertos(), B = $('#dvAb'); B.hidden = A.length < 2; B.classList.toggle('muitos', A.length > 3);
        B.innerHTML = A.map(c => `<button type="button" id="dvA-${c.id}" data-k="${c.id}" aria-pressed="${c.id === selId}"><i class="mk" data-st="${c.st}">${MARCA[c.st]}</i><span>${num(c.n)}</span><small>${ST[c.st][0]}${dentro(c) ? `<span class="eu-tag"> · ${registro(c)}</span>` : ''}</small></button>`).join('');
        borda(); B.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.dataset.k === selId) return; const ids = abertos().map(c => c.id); $('#dvMiolo').dataset.vem = ids.indexOf(b.dataset.k) > ids.indexOf(selId) ? 'd' : 'e'; selId = b.dataset.k; SOM.tocar('troca', .7); B.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); { const B = $('#dvAb'), v = b.offsetLeft - (B.clientWidth - b.offsetWidth) / 2; B.scrollTo({ left: v, behavior: SIS.calmo.matches ? 'auto' : 'smooth' }) }; pintaCaso(true) } });
      }

      // o recado de cada situação (os mesmos do jogo)
      const recado = c => {
        const cad = t => `<p class="estado">${ICONE.cadeado}${t}</p>`, pend = t => `<p class="estado pend"><i aria-hidden="true"></i>${t}</p>`, vivoC = c.st === 'em-progresso';
        if (c.eu === 'recusada') return '<p class="estado morte">Inscrição recusada pelo Dealer.</p>';
        if (!vivoC) return c.eu === 'pendente' ? `<div class="grupo"><p><i aria-hidden="true"></i>Pedido enviado<b class="cx-st">Em análise</b></p><small>Inscrição enviada. O Dealer vai confirmar sua vaga.</small></div>` : !c.eu && cheio(c) ? cad('Vagas esgotadas.') : '';
        if (!c.eu) return cad('Inscrições encerradas. O grupo é só para inscritos.');
        if (c.eu === 'pendente') return pend('Inscrição em análise. O grupo abre quando o Dealer aceitar.');
        return c.grupo ? `<div class="grupo"><p><i aria-hidden="true"></i>Grupo do WhatsApp<b class="cx-st">Liberado</b></p><small>Liberado pelo Dealer. O link é pessoal da edição: não compartilhe fora do grupo de inscritos.</small></div>` : pend(tx('Você está inscrit{o|a}. O Dealer vai liberar o link do grupo aqui.'));
      };
      const vagasHtml = c => {
        if (c.vagas === null) return `<div class="vg"><small>Inscritos</small><strong>${c.insc}</strong><span class="vg-livre">Sem limite de vagas</span></div>`;
        const n = Math.min(c.vagas, 24), on = c.vagas <= 24 ? c.insc : Math.round(c.insc / c.vagas * 24);
        return `<div class="vg"><small>Inscritos</small><strong>${c.insc}<span> / ${c.vagas}</span></strong><i class="slots" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<b class="${k < on ? 'ok' : ''}${dentro(c) && k === on - 1 ? ' eu' : ''}"></b>`).join('')}</i></div>`;
      };

      function pintaCaso(anima) {
        const M = $('#dvMiolo'), focoId = M.contains(document.activeElement) ? document.activeElement.id : '', c = caso(); clearInterval(tic);
        $('#dvNum').textContent = c ? num(c.n) : '';
        if (!c) {
          $('#dvCab').textContent = 'Convocação';
          M.innerHTML = `<div class="dv-vazio"><span class="selo-vz" aria-hidden="true">${BALANCA}</span><h2 id="dvT">${PONTE.d.votosTuto ? 'Seu primeiro caso ainda não abriu' : 'Nenhuma convocação aberta'}</h2><p>${PONTE.d.votosTuto ? 'Todo Record começa pelo Deadly Vote tutorial. A equipe marca o dia, e o caso aparece aqui para você se inscrever. Até lá, o Calendário já está aberto.' : 'Deadly Votes são os desafios do RPG. Quando um Dealer lançar uma edição, ela aparece aqui para inscrição.'}</p>${PONTE.d.votosTuto ? '<button type="button" class="bt" id="dvCal"><span>Ir ao Calendário</span></button>' : ''}</div>`;
          const ca = $('#dvCal'); if (ca) ca.onclick = () => SIS.ir('calendario');
          PG.encaixa(); return;
        }
        const vivoC = c.st === 'em-progresso'; $('#dvCab').textContent = vivoC ? 'Em sessão' : 'Convocação';
        M.innerHTML = `
  ${linhaArco(c)}
  <div class="titulo-caso"><h2 id="dvT">${c.tit}</h2>${c.eu === 'aceita' ? `<span class="carimbo selo" aria-hidden="true">${registro(c)}</span><span class="so-leitor">${tx('Você está inscrit{o|a}.')}</span>` : ''}</div>
  ${ciclo(c)}
  <div class="relogio">
    <div class="cont" role="timer"><small aria-hidden="true" id="dvRot"></small><span class="dg" id="dvDg" aria-hidden="true"></span><span class="so-leitor" id="dvFala"></span><span class="un" id="dvUn" aria-hidden="true"></span></div>
    ${vagasHtml(c)}
  </div>
  ${c.brief ? `<blockquote class="brief"><span class="quem">Briefing${c.dealer ? ` <span class="dd">do Dealer</span> ${c.dealer}` : ''}</span><p>${c.brief}</p><button type="button" class="ler-brief" id="dvLer">Ler no dossiê<span aria-hidden="true"> ›</span></button></blockquote>` : ''}
  <dl class="fic"><div><dt>Início</dt><dd>${quando(c.ini)}</dd></div>${c.local ? `<div><dt>Local</dt><dd title="${c.local}">${c.local}</dd></div>` : ''}<div><dt>Peso máximo</dt><dd>${c.peso ?? 'Livre'}</dd></div><div><dt>Admissão</dt><dd>${c.adm === 'aprovacao' ? 'Com aprovação' : 'Direta'}</dd></div></dl>
  <div class="duo">${levadasHtml(c, 'caso')}${recado(c)}</div>
  <p class="erro-ec" id="dvErro" role="alert"></p>
  <div class="marca-caso" aria-hidden="true">${BALANCA}</div>
  <div class="botoes">${vivoC && c.eu === 'aceita' && c.grupo ? `<a class="bt sim" href="${c.grupo}" target="_blank" rel="noopener noreferrer" id="dvGrupo"><span>Entrar no grupo</span></a>` : ''}${podeEntrar(c) ? `<button class="bt sim" id="dvEntra"><span>${acaoDe(c)}</span></button>` : ''}${c.st === 'convocado' && dentro(c) ? `<button class="bt" id="dvSai"><span>${c.eu === 'pendente' ? 'Retirar pedido' : 'Sair'}</span></button>` : ''}<button class="bt" id="dvDossie"><span>Dossiê</span></button></div>`;
        const t0 = performance.now(), cedo = () => anima !== undefined && performance.now() - t0 < 300, liga = (s, f) => { const b = M.querySelector(s); if (b) b.onclick = e => { if (!cedo() && !indo) f(e.currentTarget) } };
        M.classList.remove('troca'); if (anima) { void M.offsetWidth; M.classList.add('troca') }
        // o briefing que não coube inteiro ganha o atalho para o dossiê também no computador
        const bp = M.querySelector('.brief p'); if (bp) M.querySelector('.brief').classList.toggle('longo', bp.scrollHeight > bp.clientHeight + 2);
        relogio(c);
        liga('#dvEntra', b => { SOM.tocar('abre'); if (c.peso !== null) escolher(c, b); else inscreve(c, null, b) });
        liga('#dvTroca', b => { SOM.tocar('abre'); escolher(c, b) }); liga('#dvLer', b => { SOM.tocar('abre'); dossie(c, b) }); liga('#dvDossie', b => { SOM.tocar('abre'); dossie(c, b) }); liga('#dvSai', b => sai(c, b));
        const g = M.querySelector('#dvGrupo'); if (g) g.onclick = () => SOM.tocar('link');
        if (focoId) (M.querySelector('#' + focoId) || M.querySelector('#dvDossie')).focus({ preventScroll: true });
        PG.encaixa();
      }
      function relogio(c) {
        const vivoC = c.st === 'em-progresso', dg = $('#dvDg'), un = $('#dvUn'); let falado = '', forma = '';
        const passo = () => {
          if (document.hidden || !dg.isConnected) return; const falta = Math.round((vivoC ? Date.now() - c.ini : c.ini - Date.now()) / 1000), s = Math.max(0, falta), P = partes(s), f = P.map(x => x[1]).join();
          if (f !== forma) { forma = f; dg.innerHTML = '<b></b><i></i><b></b><i></i><b></b>'; un.innerHTML = P.map(x => `<span>${x[1]}</span>`).join('') }
          dg.querySelectorAll('b').forEach((b, k) => { const v = p2(P[k][0]); if (b.textContent !== v) b.textContent = v });
          const espera = !vivoC && falta <= 0, rot = vivoC ? 'Em sessão há' : espera ? 'O Dealer já vai abrir' : 'Começa em'; dg.classList.toggle('parado', espera); if ($('#dvRot').textContent !== rot) $('#dvRot').textContent = rot;
          const t = espera ? 'Chegou a hora. O Dealer já vai abrir a sessão.' : `${rot} ${fala(s)}`; if (t !== falado) { falado = t; $('#dvFala').textContent = t }
        };
        passo(); tic = setInterval(passo, 1000);
      }

      function pintaArquivo(anima) {
        const A = arquivo(), n = porPag(), tot = Math.max(1, Math.ceil(A.length / n)); pag = Math.min(pag, tot - 1);
        const conta = st => CASOS.filter(c => c.st === st).length;
        $('#dvEst').innerHTML = Object.keys(ST).map(st => `<div data-st="${st}" class="${conta(st) ? '' : 'zero'}"><dt><i class="mk">${MARCA[st]}</i>${st === 'em-progresso' ? 'Em curso' : ST[st][0]}</dt><dd>${conta(st)}</dd></div>`).join('');
        const L = $('#dvCs'); L.innerHTML = A.slice(pag * n, pag * n + n).map(c => `<li><button type="button" id="dvC-${c.id}" data-n="${c.id}" data-st="${c.st}"><i class="mk">${MARCA[c.st]}</i><span class="tt">${c.tit}<small>${c.tit.includes('№') ? '' : num(c.n) + ' · '}${quando(c.ini, false)}${c.dealer ? ` · Dealer ${c.dealer}` : ''}</small></span><span class="eu ${c.res === 'sobreviveu' ? 'ok' : c.res === 'eliminado' ? 'morte' : c.eu ? '' : 'nada'}">${c.st === 'concluido' ? registro(c) : ST[c.st][0]}</span><span class="vai" aria-hidden="true">${ICONE.seta}</span></button></li>`).join('');
        L.querySelectorAll('button').forEach(b => { b.onclick = () => { SOM.tocar('abre'); dossie(CASOS.find(c => c.id === b.dataset.n), b) } });
        if (anima && !SIS.calmo.matches) { L.classList.remove('troca'); void L.offsetWidth; L.classList.add('troca') }
        const P = $('#dvPg'); P.hidden = tot === 1; P.querySelector('span').innerHTML = `<span class="so-leitor">Página </span>${pag + 1} / ${tot}`; const [x, y] = P.querySelectorAll('button'); x.setAttribute('aria-disabled', pag === 0); y.setAttribute('aria-disabled', pag === tot - 1);
        $('#dvNota').textContent = A.length ? 'Toque num caso para abrir o dossiê.' : PONTE.d.votosTuto ? 'O arquivo abre depois do Deadly Vote tutorial.' : 'Nenhum Deadly Vote registrado ainda.';
        el.querySelector('.arquivo').classList.toggle('cheio', A.length >= 5); el.querySelector('.arquivo').classList.toggle('pagina', tot > 1);
      }
      $('#dvPg').querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .35); pag += +b.dataset.d; SOM.tocar('passa', .5); pintaArquivo(true); PG.encaixa() } });

      /* ---- as ações: quem decide é o servidor; a tela só festeja depois do sim dele ---- */
      // a tela já mostra o que mudou: não precisa se refazer
      const atualiza = () => { CASOS = PONTE.votos(); pintado = PONTE.d.votosEm; if (!caso() || caso().id !== selId) selId = caso()?.id ?? null; pintaAbertos(); pintaCaso(); pintaArquivo(); pontoAba() };
      async function manda(corpo, b, esperando) {
        if (indo) return null; indo = SIS.segura = true; const sp = b && b.querySelector('span'), era = sp && sp.textContent; if (b) { b.setAttribute('aria-busy', 'true'); if (sp) sp.textContent = esperando }
        const r = await PONTE.voto(corpo); indo = false; setTimeout(() => { SIS.segura = false }, 700); if (b && b.isConnected) { b.removeAttribute('aria-busy'); if (sp) sp.textContent = era }
        return r;
      }
      const marcaVez = (f, i) => { const v = el.querySelectorAll('.slots b')[i]; if (v && !SIS.calmo.matches) f(v) };
      async function inscreve(c, leva, b, naJanela) {
        const r = await manda({ acao: 'join', id: c.id, leva }, b, 'Enviando…'); if (!r) return null;
        if (!r.ok) { SOM.tocar('erro', .6); if (vivo) atualiza(); if (!naJanela) { if (vivo && $('#dvErro')) $('#dvErro').textContent = r.erro; else SIS.falha(`${num(c.n)}: ${r.erro}`, 'voto' + c.id) } return r }
        delete rascunho[c.id]; SOM.tocar('confirma'); SIS.toast(`${c.adm === 'aprovacao' ? 'Pedido enviado' : 'Inscrição feita'}: <strong>${num(c.n)} · ${c.tit}</strong>`, 'voto' + c.id);
        if (vivo) { selId = c.id; atualiza(); const eu = el.querySelector('.slots b.eu'); if (eu) { eu.classList.add('chega'); const q = eu.getBoundingClientRect(); if (q.width) SIS.estoura(q.left + q.width / 2, q.top + q.height / 2, 30) } $('#dvSai')?.focus({ preventScroll: true }) }
        return r;
      }
      async function sai(c, b) {
        SOM.tocar('toque', .7); const era = c.eu, leva = levaDe(c), r = await manda({ acao: 'leave', id: c.id }, b, 'Retirando…'); if (!r) return;
        if (!r.ok) { SOM.tocar('erro', .6); if (vivo) { atualiza(); if ($('#dvErro')) $('#dvErro').textContent = r.erro } else SIS.falha(`${num(c.n)}: ${r.erro}`, 'voto' + c.id); return }
        rascunho[c.id] = leva; if (!vivo) return SIS.toast(`${era === 'pendente' ? 'Pedido retirado' : 'Inscrição cancelada'}: <strong>${num(c.n)}</strong>`, 'voto' + c.id); avisoDesfaz(c, era, leva);
        atualiza(); const cc = caso(); if (cc && cc.vagas !== null && cc.vagas <= 24) marcaVez(v => { v.classList.add('sai'); v.addEventListener('animationend', () => v.classList.remove('sai'), { once: true }) }, cc.insc); ($('#dvEntra') || $('#dvDossie'))?.focus({ preventScroll: true });
      }
      function avisoDesfaz(c, era, leva) {
        document.querySelectorAll('#toasts .toast').forEach(n => { if (n.dataset.k === 'voto' + c.id || n.classList.contains('com-desfaz')) n._some ? n._some() : n.remove() });
        const cx = document.querySelector('#toasts'); if (!cx) return;
        const t = document.createElement('div'); t.className = 'toast com-desfaz'; t.dataset.k = 'voto' + c.id;
        t.innerHTML = `<span class="ic"></span><span>${era === 'pendente' ? 'Pedido retirado' : 'Inscrição cancelada'}: <strong>${num(c.n)}</strong></span><button type="button" class="desfaz">Desfazer</button>`;
        let sobre = false, foco = false, oculto = false;
        const para = () => { t.style.animationPlayState = sobre || foco || oculto ? 'paused' : '' };
        t.addEventListener('pointerenter', () => { sobre = true; para() }); t.addEventListener('pointerleave', () => { sobre = false; para() });
        t.addEventListener('focusin', () => { foco = true; para() }); t.addEventListener('focusout', () => { foco = false; para() });
        const vis = () => { oculto = document.hidden; para() }; document.addEventListener('visibilitychange', vis);
        const volta = () => { if (el.isConnected) ($('#dvEntra') || $('#dvDossie'))?.focus({ preventScroll: true }) };
        t._some = () => { document.removeEventListener('visibilitychange', vis); t.remove() };
        t.addEventListener('animationend', e => { if (e.target !== t) return; const tinha = t.contains(document.activeElement); t._some(); if (tinha) volta() });
        t.querySelector('.desfaz').addEventListener('click', async () => {
          if (indo) return; t._some(); if (!vivo) return; const agora = CASOS.find(x => x.id === c.id); if (!agora || agora.eu) return volta();
          if (selId !== c.id) { selId = c.id; pintaAbertos(); pintaCaso(true) }
          SOM.tocar('toque', .7); await inscreve(agora, agora.peso === null ? null : leva, $('#dvEntra'));
        });
        cx.append(t);
      }

      /* ---- janelas por cima (dossiê e escolha de cartas): Esc, voltar do aparelho e toque fora fecham; foco preso ---- */
      let solta = null;
      function fechaJa() { document.querySelectorAll('#toasts .toast.com-desfaz').forEach(n => n._some ? n._some() : n.remove()); if (veu) { solta?.(); veu.remove(); veu = null; SIS.inerte(false) } solta = null }
      function janela(html, cls, rotulo, aoMontar, voltaPara) {
        fechaJa(); const kv = CD.chave(voltaPara);
        const v = document.createElement('div'); v.className = 'veu dv-veu'; veu = v;
        v.innerHTML = `<section class="jan sis-janela ${cls}" role="dialog" aria-modal="true" aria-labelledby="${rotulo}" hidden>${LUZ}${html}</section>`;
        document.body.append(v); const j = v.querySelector('.jan'); SIS.abrir(j, null); j.tabIndex = -1; j.focus({ preventScroll: true });
        const nasceu = performance.now(), cedo = () => performance.now() - nasceu < 350;
        let fechando = false;
        const fecha = () => { if (fechando) return; fechando = true; j.dispatchEvent(new Event('fechou')); tudo(); SIS.fechar(j, () => { v.remove(); if (veu === v) veu = null; if (el.isConnected) { const alvo = voltaPara?.isConnected ? voltaPara : kv && el.querySelector(kv) || $('#dvDossie'); alvo?.focus({ preventScroll: true }) } }) };
        v.addEventListener('click', e => { if (e.detail && e.isTrusted && cedo()) { e.preventDefault(); e.stopPropagation() } }, true);
        v.addEventListener('pointerdown', e => { if (e.target === v && !cedo() && !indo && !j.classList.contains('escolhe')) fecha() });
        const tecla = e => { if (!v.isConnected) return; if (e.key === 'Escape') { e.preventDefault(); if (!indo) fecha() } if (e.key === 'Enter' && e.repeat && e.target.closest?.('button')) e.preventDefault(); if (e.key === 'Tab') { const f = [...j.querySelectorAll('button:not([disabled]),a[href],summary,[tabindex="0"]')].filter(n => n.offsetParent); if (!f.length) { e.preventDefault(); return } const a = f[0], z = f[f.length - 1], n = document.activeElement; if (!f.includes(n)) { e.preventDefault(); (e.shiftKey ? z : a).focus() } else if (e.shiftKey && n === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && n === z) { e.preventDefault(); a.focus() } } };
        // não cabe na tela: encolhe inteira (regra do celular sem rolar)
        const cabe = () => { j.style.zoom = ''; j.style.removeProperty('--z'); const h = j.offsetHeight + 60, lim = innerHeight - 16; if (h > lim) { const z = Math.max(.8, lim / h).toFixed(3); j.style.zoom = z; j.style.setProperty('--z', z) } };
        const tiraCam = SIS.camada(() => fecha()); const tudo = () => { document.removeEventListener('keydown', tecla, true); removeEventListener('resize', cabe); tiraCam(); j._limpa?.() }; solta = tudo;
        document.addEventListener('keydown', tecla, true);
        aoMontar(j, fecha, cabe); cabe(); addEventListener('resize', cabe);
        depois(() => { if (v.isConnected && (document.activeElement === j || document.activeElement === document.body)) (j.querySelector('[data-foco]') || j).focus({ preventScroll: true }) }, 380);
      }

      function dossie(c, volta) {
        const tally = placar(c);
        janela(`<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Dossiê do caso<span class="num">${num(c.n)}</span></header>
<div class="corpo">
  ${linhaArco(c)}<div class="titulo-caso"><h2 id="dsT">${c.tit}</h2>${c.res ? `<span class="carimbo ${c.res === 'eliminado' ? 'morte' : ''}" aria-hidden="true">${registro(c)}</span>` : ''}</div>
  <p class="st-linha" data-st="${c.st}"><i class="mk">${MARCA[c.st]}</i>${ST[c.st][0]}<span>${ST[c.st][1]}</span></p>
  ${ciclo(c)}
  <dl class="fic dossie-f"><div><dt>Início</dt><dd>${quando(c.ini)}</dd></div><div><dt>Participantes</dt><dd>${c.insc}${c.vagas !== null ? ` / ${c.vagas}` : ''}</dd></div><div><dt>Seu registro</dt><dd class="${c.res === 'eliminado' ? 'morte' : c.res === 'sobreviveu' ? 'ok' : ''}">${registro(c)}</dd></div>${c.dealer ? `<div><dt>Dealer</dt><dd>${c.dealer}</dd></div>` : ''}${c.peso !== null ? `<div><dt>Peso máximo</dt><dd>${c.peso}</dd></div>` : ''}${c.local ? `<div><dt>Local</dt><dd>${c.local}</dd></div>` : ''}${tally ? `<div><dt>Resultado público</dt><dd>${tally}</dd></div>` : ''}</dl>
  ${c.brief ? `<blockquote class="brief"><span class="quem">Briefing do Dealer</span><div class="brief-lt" id="dsB"></div></blockquote>` : ''}
  ${levadasHtml(c, 'dossie')}
  ${c.st === 'cancelado' ? '<p class="estado">Edição cancelada pelo Dealer.</p>' : c.st === 'falha' ? '<p class="estado morte">Caso interrompido por falha do sistema.</p>' : ''}
  <div class="botoes"><button class="bt" id="dsOk" data-foco><span>Fechar</span></button></div>
</div>`, 'aviso dossie', 'dsT', (j, fecha) => {
          const B = j.querySelector('#dsB'); if (B) { B.style.setProperty('--li', Math.min(6, Math.ceil(c.brief.length / (cel.matches ? 40 : 66)) + (c.brief.match(/\n/g) || []).length)); j._limpa = CD.leitor(B, c.brief.split(/\n+/).map(p => `<p>${p}</p>`).join(''), 'Briefing do Dealer') }
          j.querySelector('#dsOk').onclick = () => fecha(); const fs = [...j.querySelectorAll('.dossie-f>div')]; if (fs.length % 2) fs[fs.length - 1].classList.add('largo');
          if (c.res) depois(() => { if (j.isConnected) c.res === 'eliminado' ? SOM.tocar('desce', .9, .62) : SOM.tocar('premio', .7) }, 640);   // eliminado não soa como botão recusado: é a queda, lenta e grave
        }, volta);
      }

      function escolher(c, volta) {
        // as cartas que o jogador tem agora, das mais pesadas às mais leves
        const TEM = Object.fromEntries(PONTE.d.colecao.map(x => [x.id, x.n])), cs = K.cartas.filter(x => TEM[x.id]).sort((a, b) => b.peso - a.peso), base = dentro(c) ? levaDe(c) : rascunho[c.id] || {};
        const qtd = Object.fromEntries(cs.map(x => [x.id, Math.min(TEM[x.id], base[x.id] || 0)])), nB = Math.min(c.peso, 30), POR_P = 8, totP = Math.max(1, Math.ceil(cs.length / POR_P)); let pp = 0;
        janela(`<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><span>Cartas que você leva</span><span class="num">${num(c.n)}</span></header>
<div class="corpo">
  <h2 id="ecT" class="so-leitor" tabindex="-1" data-foco>Cartas que você vai levar no ${num(c.n)}</h2>
  <div class="balanca"><div class="bl-num"><small>Peso</small><strong id="ecP">0</strong><span>/ ${c.peso}</span></div><i class="bl-barra" aria-hidden="true">${'<b></b>'.repeat(nB)}</i><p class="bl-dica" id="ecDica" aria-live="polite"></p></div>
  <details class="como"><summary>Como funciona o peso</summary><p>${K.peso}</p></details>
  <ul class="pilhas">${cs.map((x, k) => `<li style="--rc:var(--r-${x.r})" data-id="${x.id}" data-p="${Math.floor(k / POR_P)}"><img src="${MINI(x.id)}" alt="" width="44" height="60" loading="lazy" decoding="async"><span class="pn">${x.n}<small>${K.raridades[x.r]} · peso ${x.peso}</small></span><span class="qt"><button type="button" class="menos" aria-label="Tirar 1 cópia de ${x.n}">−</button><output aria-live="off"></output><button type="button" class="mais" aria-label="Levar mais 1 cópia de ${x.n}">+</button></span></li>`).join('')}</ul>
  ${cs.length ? '' : '<p class="estado">Você não tem cartas. Dá para participar levando nenhuma.</p>'}
  ${totP > 1 ? `<div class="dv-pg" id="ecPg"><button type="button" data-d="-1" aria-label="Cartas anteriores">${ICONE.voltar}</button><span aria-live="polite"></span><button type="button" data-d="1" aria-label="Próximas cartas">${ICONE.seta}</button></div>` : ''}
  <p class="erro-ec" id="ecErro" role="alert"></p>
  <div class="botoes"><button class="bt" id="ecVolta"><span>Voltar</span></button><button class="bt sim" id="ecOk"><span>${dentro(c) ? 'Trocar cartas' : acaoDe(c)}</span></button></div>
</div>`, 'aviso escolhe', 'ecT', (j, fecha, cabe) => {
          const q = s => j.querySelector(s);
          const pinta = mudou => {
            const peso = pesoDe(qtd), n = cs.reduce((s, x) => s + qtd[x.id], 0), acima = peso > c.peso, ate = c.peso <= 30 ? peso : Math.round(peso / c.peso * nB);
            q('#ecP').textContent = peso; q('.bl-barra').dataset.mais = acima ? `+${peso - c.peso}` : ''; q('.balanca').classList.toggle('acima', acima);
            j.querySelectorAll('.bl-barra b').forEach((b, k) => { b.className = k < ate ? (acima ? 'on alto' : 'on') : '' });
            const qual = mudou && POR[mudou], lido = qual ? `<span class="so-leitor">${qual.n}: ${qtd[mudou]} de ${TEM[mudou]}. </span>` : ''; q('#ecDica').innerHTML = lido + (acima ? `Passou ${peso - c.peso} do peso máximo.` : n ? `${n} ${n === 1 ? 'carta' : 'cartas'} · sobra ${c.peso - peso} de peso` : 'Nenhuma carta escolhida. Pode ir sem cartas.');
            cs.forEach(x => { const li = q(`li[data-id="${x.id}"]`); li.querySelector('output').textContent = `${qtd[x.id]}/${TEM[x.id]}`; li.classList.toggle('on', qtd[x.id] > 0); li.querySelector('.menos').setAttribute('aria-disabled', !qtd[x.id]); li.querySelector('.mais').setAttribute('aria-disabled', qtd[x.id] >= TEM[x.id]) });
            q('#ecOk').setAttribute('aria-disabled', acima); q('#ecErro').textContent = '';
          };
          const vira = () => { j.querySelectorAll('.pilhas li').forEach(li => { li.hidden = +li.dataset.p !== pp }); const P = q('#ecPg'); if (!P) return; P.querySelector('span').innerHTML = `<span class="so-leitor">Página </span>${pp + 1} / ${totP}`; const [a, b] = P.querySelectorAll('button'); a.setAttribute('aria-disabled', pp === 0); b.setAttribute('aria-disabled', pp === totP - 1) };
          j.querySelectorAll('#ecPg button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .35); pp += +b.dataset.d; SOM.tocar('passa', .5); vira() } });
          j.querySelectorAll('.pilhas li').forEach(li => { const id = li.dataset.id;
            li.querySelector('.mais').onclick = () => { if (indo) return; if (qtd[id] >= TEM[id]) { SOM.tocar('erro', .4); const o = li.querySelector('output'); o.classList.remove('treme'); void o.offsetWidth; o.classList.add('treme'); q('#ecDica .so-leitor')?.remove(); q('#ecDica').insertAdjacentHTML('afterbegin', `<span class="so-leitor">${POR[id].n}: todas as cópias já escolhidas. </span>`); return } qtd[id]++; SOM.tocar('seleciona', .6); pinta(id) };
            li.querySelector('.menos').onclick = () => { if (indo || !qtd[id]) return; qtd[id]--; SOM.tocar('toque', .5); pinta(id) } });
          q('#ecVolta').onclick = () => { if (!indo) fecha() };
          j.addEventListener('fechou', () => { if (!j.dataset.ok && !dentro(c)) rascunho[c.id] = { ...qtd } });   // fechou sem enviar: a escolha fica guardada
          q('#ecOk').onclick = async e => {
            const b = e.currentTarget; if (indo || j.dataset.ok) return;
            if (b.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .7); q('#ecErro').textContent = 'A soma dos pesos passou do máximo. Tire alguma carta.'; const B = q('.balanca'); B.classList.remove('treme'); void B.offsetWidth; B.classList.add('treme'); cabe(); return }
            const leva = Object.fromEntries(Object.entries(qtd).filter(([, n]) => n > 0)), troca = dentro(c);
            const r = troca ? await manda({ acao: 'cartas', id: c.id, leva }, b, 'Trocando…') : await inscreve(c, leva, b, true); if (!r) return;
            if (!r.ok) { if (troca) { SOM.tocar('erro', .6); if (vivo) atualiza() } if (j.isConnected) { q('#ecErro').textContent = r.erro; cabe() } else SIS.falha(`${num(c.n)}: ${r.erro}`, 'voto' + c.id); return }
            j.dataset.ok = '1'; if (troca) { SOM.tocar('confirma'); SIS.toast(`Cartas trocadas no <strong>${num(c.n)}</strong>`, 'voto' + c.id); if (vivo) atualiza() } if (j.isConnected) fecha();
          };
          q('.como').addEventListener('toggle', () => requestAnimationFrame(cabe));
          vira(); pinta();
        }, volta);
      }

      pintaAbertos(); pintaCaso(); pintaArquivo();
      const re = () => { pintaArquivo(); pintaCaso() }; [cel, ...altos, ...altosPc].forEach(m => m.addEventListener('change', re));
      const volta = () => PONTE.recarrega('votos'); document.addEventListener('ponte-volta', volta); volta();
      // veio do Início para se inscrever num caso com peso: a escolha já abre
      if (SIS.pedeVoto) { const c = CASOS.find(x => x.id === SIS.pedeVoto); SIS.pedeVoto = null; if (c && podeEntrar(c)) { selId = c.id; pintaAbertos(); pintaCaso(); depois(() => { if (vivo && !veu) escolher(c, $('#dvEntra')) }, SIS.calmo.matches ? 60 : 620) } }
      return () => { vivo = false; clearInterval(tic); T.forEach(clearTimeout); fechaJa(); PG.solta(); [cel, ...altos, ...altosPc].forEach(m => m.removeEventListener('change', re)); document.removeEventListener('ponte-volta', volta) };
    }
  };
})();

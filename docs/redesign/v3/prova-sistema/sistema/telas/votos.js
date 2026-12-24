/* Deadly Votes · o tribunal: a convocação aberta, o arquivo de casos, o dossiê e a escolha de cartas com peso.
   Funções do jogo (components/devo/apps/record-app.tsx + dv-cartas.tsx): quadro de convocações, contagem, vagas,
   briefing do Dealer, inscrever-se / pedir inscrição, retirar, vagas esgotadas, recusada, grupo do WhatsApp para
   inscritos aceitos, cartas levadas com peso máximo, estados dos casos, arquivo e dossiê com o resultado. */
(function () {
  const { SOM, ICONE } = SIS;
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v) } catch {} };
  const MINI = id => `../img/cartas-128/${id}.webp`;
  const RN = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', ultra_rara: 'Ultra rara', lendaria: 'Lendária' };
  const PESO_PADRAO = { comum: 1, incomum: 1, rara: 2, ultra_rara: 3, lendaria: 4 };
  // texto literal do jogo (lib/devo/cards.ts → PESO_TEXTO)
  const PESO_TEXTO = 'O Deadly Vote costuma limitar a quantidade de cartas que um Record pode levar para suas partidas. Essa limitação é definida de acordo com os critérios do Dealer responsável pela narração e as características do jogo em questão, sendo sempre informada no momento da inscrição. O peso máximo corresponde à soma dos pesos de todas as cartas que o participante pretende levar consigo. Isso significa que, se o limite de uma partida for 7, por exemplo, você poderá levar duas cartas de peso 3 e uma carta de peso 1, totalizando o máximo permitido. O peso de uma carta não determina, necessariamente, se ela é melhor ou pior do que as demais. Trata-se de um parâmetro utilizado para equilibrar as possibilidades dos participantes e contribuir para o balanceamento geral do próprio DEVO.';
  // estados do jogo (lib/devo/deadly-votes.ts → DEADLY_VOTE_STATUS)
  const ST = { convocado: ['Convocado', 'Inscrições abertas'], 'em-progresso': ['Em andamento', 'Grupo aberto aos inscritos'], concluido: ['Encerrado', 'Resultado registrado'], cancelado: ['Cancelado', 'Edição suspensa pelo Dealer'], falha: ['Falha', 'Caso perdido'] };
  // a coleção da prova (cópias por carta)
  const COPIAS = CASA.E.cartas;
  // casos da prova: títulos do jogo; o briefing é do Dealer (aqui só o lugar dele)
  const BRIEF = 'O briefing que o Dealer escrever na convocação aparece aqui, com as regras e o clima do caso.';
  const CASOS = [
    { n: 518, tit: 'Helena Varga', st: 'convocado', dealer: 'Corvo', ini: 'Ter 22/12 · 21h00', local: 'Átrio do relógio', vagas: 12, insc: 7, peso: +(new URLSearchParams(location.search).get('pesomax') || 20), adm: 'aprovacao', premios: ['Fragmentos ×40', 'Pacote raro'] },
    { n: 517, tit: 'Valsa do Relógio Parado', st: 'em-progresso', dealer: 'Corvo', ini: 'Dom 20/12 · 20h00', local: 'Salão das Máscaras', vagas: 10, insc: 10, peso: 12, adm: 'livre', eu: 'aceita', grupo: true, levou: { xadrez_torre: 1, xadrez_bispo: 1, xadrez_peao: 2, escudo: 1 }, premios: ['Fragmentos ×25'] },
    { n: 516, tit: 'Deadly Vote № 516', st: 'concluido', dealer: 'Lince', ini: 'Sex 18/12 · 21h00', local: 'Torre Norte', vagas: 8, insc: 8, sobre: 5, elim: 3, eu: null },
    { n: 515, tit: 'Deadly Vote № 515', st: 'cancelado', dealer: 'Lince', ini: 'Qua 16/12 · 21h00', vagas: 8, insc: 3, eu: null },
    { n: 513, tit: 'Deadly Vote № 513', st: 'falha', dealer: 'Corvo', ini: 'Sáb 12/12 · 20h00', vagas: 10, insc: 9, eu: 'aceita' },
    { n: 512, tit: 'Voto de Iniciação', arco: 'Prólogo', st: 'concluido', dealer: 'Corvo', ini: 'Ter 08/12 · 21h00', local: 'Átrio do relógio', vagas: 12, insc: 12, sobre: 9, elim: 3, eu: 'aceita', res: 'sobreviveu', premios: ['Fragmentos ×20', 'Arcano: escolha inicial'] },
  ];
  const ABERTOS = ['convocado', 'em-progresso'];
  const cartas = () => (window.CARTAS_DADOS || []).filter(c => COPIAS[c.id]);
  const pesoDe = c => c.peso ?? PESO_PADRAO[c.r];
  const p2 = n => String(n).padStart(2, '0');
  const num = n => '№ ' + String(n).padStart(3, '0');
  const LUZ = (brasao = true) => `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>${brasao ? '<span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span>' : ''}`;
  // marcas dos cinco estados (o mesmo desenho no arquivo e no dossiê)
  const MARCA = {
    convocado: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
    'em-progresso': '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="currentColor"/><path d="M8 4.6l3.4 3.4L8 11.4 4.6 8z" fill="var(--fundo0)"/></svg>',
    concluido: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="currentColor"/></svg>',
    cancelado: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 11L11 5" stroke="currentColor" stroke-width="1.4"/></svg>',
    falha: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.5v4.6" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="11.2" r="1" fill="currentColor"/></svg>',
  };
  const CICLO = ['Convocação', 'Em sessão', 'Resultado'];
  const passoDe = st => st === 'convocado' ? 0 : st === 'em-progresso' ? 1 : 2;
  const ciclo = c => `<ol class="ciclo${c.st === 'falha' ? ' falhou' : c.st === 'cancelado' ? ' parou' : ''}" aria-label="Ciclo do caso">${CICLO.map((t, k) => { const p = passoDe(c.st); return `<li class="${k < p ? 'feito' : k === p ? 'agora' : ''}"${k === p ? ' aria-current="step"' : ''}><i aria-hidden="true"></i><span>${k === 2 && c.st === 'cancelado' ? 'Cancelado' : k === 2 && c.st === 'falha' ? 'Falha' : t}</span></li>` }).join('')}</ol>`;
  const registro = c => c.res === 'sobreviveu' ? 'Sobreviveu' : c.res === 'eliminado' ? 'Eliminado' : c.eu === 'pendente' ? 'Em análise' : c.eu === 'recusada' ? 'Recusada' : c.eu === 'aceita' ? 'Inscrito' : 'Não inscrito';

  SIS.telas.votos = {
    montar(el) {
      // a inscrição do № 518 é a mesma do Início (sessionStorage da prova)
      const c518 = CASOS[0];
      if (ss('devo-sis-inscrito') === '1') { c518.eu = 'pendente'; c518.insc = 8; try { c518.levou = JSON.parse(ss('devo-sis-dv-cartas') || 'null') || null } catch { c518.levou = null } }
      else { c518.eu = null; c518.insc = 7; c518.levou = null }
      const abertos = CASOS.filter(c => ABERTOS.includes(c.st)), arquivo = CASOS.filter(c => !ABERTOS.includes(c.st));
      let sel = 0, tic = null, veu = null;
      const T = []; const depois = (f, ms) => T.push(setTimeout(f, ms));
      const fimInsc = Date.now() + (5 * 3600 + 42 * 60 + 17) * 1000, emSessaoDesde = Date.now() - (1 * 3600 + 12 * 60 + 40) * 1000;
      const conta = st => CASOS.filter(c => c.st === st).length;

      el.innerHTML = `
<section class="caso sis-janela cascata" id="dvCaso" aria-labelledby="dvT">${LUZ()}
  <header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><span id="dvCab">Convocação</span><span class="num" id="dvNum"></span></header>
  <div class="corpo">
    <div class="abertos" role="group" aria-label="Casos abertos">${abertos.map((c, k) => `<button type="button" data-k="${k}" aria-pressed="${k === sel}"><i class="mk" data-st="${c.st}">${MARCA[c.st]}</i><span>${num(c.n)}</span><small>${ST[c.st][0]}${c.eu === 'aceita' ? '<span class="eu-tag"> · inscrito</span>' : ''}</small></button>`).join('')}</div>
    <div class="miolo-caso" id="dvMiolo"></div>
  </div>
</section>
<section class="arquivo sis-janela leve cascata" id="dvArq" aria-labelledby="dvA"><span class="sis-luz" aria-hidden="true"><span class="sis-orn cab"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i></span>
  <header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><h2 id="dvA">Arquivo de casos</h2></header>
  <div class="corpo">
    <dl class="estados" role="group" aria-label="Estados dos casos">${Object.keys(ST).map(st => `<div data-st="${st}" class="${conta(st) ? '' : 'zero'}"><dt><i class="mk">${MARCA[st]}</i>${st === 'em-progresso' ? 'Em curso' : ST[st][0]}</dt><dd>${conta(st)}</dd></div>`).join('')}</dl>
    <div class="sis-div" aria-hidden="true"></div>
    <ul class="casos">${arquivo.map(c => `<li><button type="button" data-n="${c.n}" data-st="${c.st}"><i class="mk">${MARCA[c.st]}</i><span class="tt">${c.tit}<small>${c.tit.includes('№') ? '' : num(c.n) + ' · '}${c.ini.split(' · ')[0]} · Dealer ${c.dealer}</small></span><span class="eu ${c.res === 'sobreviveu' ? 'ok' : c.res === 'eliminado' ? 'morte' : c.eu ? '' : 'nada'}">${c.st === 'concluido' ? registro(c) : ST[c.st][0]}</span><span class="vai" aria-hidden="true">${ICONE.seta}</span></button></li>`).join('')}</ul>
    <div class="marca-arq" aria-hidden="true"><svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="100" r="92" stroke-width="1.2"/><circle cx="100" cy="100" r="86" stroke-width=".8" stroke-dasharray="2 5"/><path d="M100 22l7 9-7 9-7-9z" fill="currentColor"/><path d="M100 40v122M88 50h24M30 66c24-10 46-14 70-14s46 4 70 14"/><circle cx="100" cy="64" r="5"/><path d="M48 62L30 112M48 62l18 50M152 62l-18 50M152 62l18 50"/><path d="M24 112h48c0 14-11 22-24 22s-24-8-24-22zM128 112h48c0 14-11 22-24 22s-24-8-24-22z"/><path d="M74 172h52M80 162h40l6 10H74zM92 150h16"/><path d="M62 178c-14-6-26-18-32-32M138 178c14-6 26-18 32-32" stroke-width="1.2"/><path d="M40 160l-6 2 2-6M160 160l6 2-2-6" stroke-width="1.2"/></svg></div>
    <div class="pe-arq"><div class="sis-div" aria-hidden="true"></div>
    <p class="nota-arq">Toque num caso para abrir o dossiê.</p></div>
  </div>
</section>`;

      const PG = SIS.paginas(el, [[el.querySelector('#dvCaso'), 'Convocação', { aviso: !c518.eu }], [el.querySelector('#dvArq'), 'Arquivo']]);

      function digitos(s) { return `<b>${p2(Math.floor(s / 3600))}</b><i></i><b>${p2(Math.floor(s / 60) % 60)}</b><i></i><b>${p2(s % 60)}</b>` }
      function fala(s) { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return [h ? `${h} ${h === 1 ? 'hora' : 'horas'}` : '', m ? `${m} ${m === 1 ? 'minuto' : 'minutos'}` : ''].filter(Boolean).join(' e ') || 'menos de 1 minuto' }
      const levadasHtml = (c, lugar) => {
        if (!c.levou) return '';
        const cs = cartas().filter(x => c.levou[x.id]); const tot = cs.reduce((s, x) => s + pesoDe(x) * c.levou[x.id], 0);
        return `<div class="levadas"><div class="lv-topo"><span>Cartas que você leva</span><b>Peso ${tot}${c.peso ? ` / ${c.peso}` : ''}</b></div><ul>${cs.map(x => `<li style="--rc:var(--r-${x.r})" title="${x.n}"><img src="${MINI(x.id)}" alt="" width="42" height="58" decoding="async"><span class="so-leitor">${x.n}</span>${c.levou[x.id] > 1 ? `<b>×${c.levou[x.id]}</b>` : ''}</li>`).join('')}</ul>${lugar === 'caso' && c.st === 'convocado' ? '<button type="button" class="ler" id="dvTroca">Trocar cartas</button>' : ''}</div>`;
      };

      function pintaCaso(anima) {
        const focoId = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id : '';
        const c = abertos[sel], vivo = c.st === 'em-progresso', cheio = c.insc >= c.vagas;
        el.querySelector('#dvCab').textContent = vivo ? 'Em sessão' : 'Convocação';
        el.querySelector('#dvNum').textContent = num(c.n);
        el.querySelectorAll('.abertos button').forEach((b, k) => b.setAttribute('aria-pressed', k === sel));
        const podeEntrar = c.st === 'convocado' && !c.eu && !cheio && !c.fechou;
        const acao = c.adm === 'aprovacao' ? 'Pedir inscrição' : 'Inscrever-se';
        el.querySelector('#dvMiolo').innerHTML = `
  ${c.arco ? `<p class="arco">${c.arco}</p>` : ''}
  <div class="titulo-caso"><h2 id="dvT">${c.tit}</h2>${c.eu === 'aceita' ? '<span class="carimbo selo" aria-hidden="true">Inscrito</span><span class="so-leitor">Você está inscrito.</span>' : ''}</div>
  ${ciclo(c)}
  <div class="relogio">
    <div class="cont" role="timer"><small aria-hidden="true">${vivo ? 'Em sessão há' : 'Inscrições fecham em'}</small><span class="dg${c.fechou ? ' parado' : ''}" id="dvDg" aria-hidden="true"></span><span class="so-leitor" id="dvFala"></span><span class="un" aria-hidden="true"><span>h</span><span>min</span><span>s</span></span></div>
    <div class="vg"><small>${vivo ? 'Inscritos' : 'Vagas'}</small><strong>${c.insc}<span> / ${c.vagas}</span></strong><i class="slots" aria-hidden="true">${Array.from({ length: c.vagas }, (_, k) => `<b class="${k < c.insc ? 'ok' : ''}${c.eu && k === c.insc - 1 ? ' eu' : ''}"></b>`).join('')}</i></div>
  </div>
  <blockquote class="brief"><span class="quem">Briefing <span class="dd">do Dealer</span> ${c.dealer}</span><p>${BRIEF}</p><button type="button" class="ler-brief" id="dvLer">Ler no dossiê<span aria-hidden="true"> ›</span></button></blockquote>
  <dl class="fic"><div><dt>Início</dt><dd>${c.ini}</dd></div><div><dt>Local</dt><dd>${c.local || '—'}</dd></div><div><dt>Peso máximo</dt><dd>${c.peso ?? 'Livre'}</dd></div><div><dt>Admissão</dt><dd>${c.adm === 'aprovacao' ? 'Com aprovação' : 'Direta'}</dd></div></dl>
  <div class="duo">${levadasHtml(c, 'caso')}
  ${c.st === 'convocado' && c.eu === 'pendente' ? `<div class="grupo"><p><i aria-hidden="true"></i>Pedido enviado<b class="cx-st">Em análise</b></p><small>O Dealer ${c.dealer} vai confirmar sua vaga. Você pode retirar o pedido até as inscrições fecharem.</small><b class="cx-pe">Vaga ${c.insc} de ${c.vagas} reservada</b></div>` : ''}
  ${c.st === 'convocado' && c.eu === 'recusada' ? '<p class="estado">Inscrição recusada pelo Dealer</p>' : ''}
  ${c.st === 'convocado' && c.fechou && !c.eu ? `<p class="estado">${ICONE.cadeado}Inscrições encerradas</p>` : ''}
  ${c.st === 'convocado' && cheio && !c.eu && !c.fechou ? `<p class="estado">${ICONE.cadeado}Vagas esgotadas</p>` : ''}
  ${vivo ? (c.eu === 'aceita' && c.grupo ? `<div class="grupo"><p><i aria-hidden="true"></i>Grupo do WhatsApp<b class="cx-st">Liberado</b></p><small>Liberado pelo Dealer. O link é pessoal da edição: não compartilhe fora do grupo de inscritos.</small></div>` : c.eu === 'aceita' ? '<p class="estado pend"><i aria-hidden="true"></i>Você está inscrito. O Dealer vai liberar o link do grupo aqui.</p>' : `<p class="estado">${ICONE.cadeado}Inscrições encerradas · grupo só para inscritos</p>`) : ''}</div>
  <div class="botoes">${vivo && c.eu === 'aceita' && c.grupo ? '<a class="bt sim" href="#votos" id="dvGrupo"><span>Entrar no grupo</span></a>' : ''}${podeEntrar ? `<button class="bt sim" id="dvEntra"><span>${acao}</span></button>` : ''}${c.st === 'convocado' && c.eu ? `<button class="bt" id="dvSai"><span>${c.eu === 'pendente' ? 'Retirar pedido' : 'Cancelar inscrição'}</span></button>` : ''}<button class="bt" id="dvDossie"><span>Dossiê</span></button></div>`;
        const m = el.querySelector('#dvMiolo'); const t0 = performance.now(), cedo = () => performance.now() - t0 < 300; m.classList.remove('troca'); if (anima) { void m.offsetWidth; m.classList.add('troca') }
        relogio();
        m.querySelector('#dvEntra')?.addEventListener('click', e => { if (cedo()) return; SOM.tocar('abre'); if (c.peso != null) escolher(c, e.currentTarget); else inscreve(c, null) });
        m.querySelector('#dvTroca')?.addEventListener('click', e => { if (cedo()) return; SOM.tocar('abre'); escolher(c, e.currentTarget) });
        m.querySelector('#dvLer')?.addEventListener('click', e => { SOM.tocar('abre'); dossie(c, e.currentTarget) });
        m.querySelector('#dvSai')?.addEventListener('click', e => { if (cedo()) return; SOM.tocar('toque', .7); const era = c.eu; c.eu = null; c.insc--; c.ultima = c.levou; c.levou = null; if (c.n === 518) { ss('devo-sis-inscrito', null); ss('devo-sis-dv-cartas', null) } avisoDesfaz(c, era); const ab = el.querySelector('.pg-abas button'); if (ab && !ab.querySelector('.pg-aviso')) ab.insertAdjacentHTML('beforeend', '<b class="pg-aviso" aria-hidden="true"></b><span class="so-leitor">, com aviso</span>'); pintaCaso(); const vz = el.querySelectorAll('.slots b')[c.insc]; if (vz && !SIS.calmo.matches) { vz.classList.add('sai'); vz.addEventListener('animationend', () => vz.classList.remove('sai'), { once: true }) } el.querySelector('#dvEntra')?.focus({ preventScroll: true }) });
        m.querySelector('#dvDossie').addEventListener('click', e => { if (cedo()) return; SOM.tocar('abre'); dossie(c, e.currentTarget) });
        m.querySelector('#dvGrupo')?.addEventListener('click', e => { e.preventDefault(); SOM.tocar('link'); SIS.toast('Na prova o link não abre: no jogo vai para o grupo do WhatsApp.') });
        if (focoId && !document.activeElement?.id) (el.querySelector('#' + focoId) || el.querySelector('#dvDossie'))?.focus({ preventScroll: true });
        PG.encaixa();
      }
      function relogio() {
        clearInterval(tic); const c = abertos[sel], vivo = c.st === 'em-progresso'; let falado = -1;
        const passo = () => { if (document.hidden) return; const dg = el.querySelector('#dvDg'); if (!dg) return; const s = Math.max(0, Math.round((vivo ? Date.now() - emSessaoDesde : fimInsc - Date.now()) / 1000)); const bs = dg.querySelectorAll('b'); if (bs.length === 3) { const v3 = [p2(Math.floor(s / 3600)), p2(Math.floor(s / 60) % 60), p2(s % 60)]; bs.forEach((b, k) => { if (b.textContent !== v3[k]) b.textContent = v3[k] }) } else dg.innerHTML = digitos(s); const mn = Math.floor(s / 60); if (mn !== falado) { falado = mn; el.querySelector('#dvFala').textContent = vivo ? `Em sessão há ${fala(s)}` : s ? `Inscrições fecham em ${fala(s)}` : 'Inscrições encerradas' } if (!vivo && !s && !c.fechou) { c.fechou = true; pintaCaso(); if (!c.eu) SIS.toast(`Inscrições encerradas: <strong>${num(c.n)}</strong>`) } };
        passo(); tic = setInterval(passo, 1000);
      }
      el.querySelectorAll('.abertos button').forEach(b => b.addEventListener('click', () => { const k = +b.dataset.k; if (k === sel) return; el.querySelector('#dvMiolo').dataset.vem = k > sel ? 'd' : 'e'; sel = k; SOM.tocar('troca', .7); pintaCaso(true) }));
      el.querySelectorAll('.casos button').forEach(b => b.addEventListener('click', () => { SOM.tocar('abre'); dossie(CASOS.find(c => c.n === +b.dataset.n), b) }));

      function avisoDesfaz(c, era) {
        document.querySelectorAll('#toasts .toast.com-desfaz').forEach(n => n._some ? n._some() : n.remove());
        const cx = document.querySelector('#toasts'); if (!cx) return;
        const t = document.createElement('div'); t.className = 'toast com-desfaz';
        t.innerHTML = `<span class="ic"></span><span>${era === 'pendente' ? 'Pedido retirado' : 'Inscrição cancelada'}: <strong>${num(c.n)}</strong></span><button type="button" class="desfaz">Desfazer</button>`;
        let sobre = false, foco = false, oculto = false;
        const para = () => { t.style.animationPlayState = sobre || foco || oculto ? 'paused' : '' };
        t.addEventListener('pointerenter', () => { sobre = true; para() }); t.addEventListener('pointerleave', () => { sobre = false; para() });
        t.addEventListener('focusin', () => { foco = true; para() }); t.addEventListener('focusout', () => { foco = false; para() });
        const vis = () => { oculto = document.hidden; para() }; document.addEventListener('visibilitychange', vis);
        const volta = () => { if (el.isConnected) (el.querySelector('#dvEntra') || el.querySelector('#dvDossie'))?.focus({ preventScroll: true }) };
        t._some = () => { document.removeEventListener('visibilitychange', vis); t.remove() };
        t.addEventListener('animationend', e => { if (e.target !== t) return; const tinha = t.contains(document.activeElement); t._some(); if (tinha) volta() });
        t.querySelector('.desfaz').addEventListener('click', () => {
          t._some(); if (!el.isConnected) return; if (c.eu) { volta(); return }
          if (c.fechou) { volta(); SOM.tocar('erro', .7); SIS.toast(`Inscrições encerradas: <strong>${num(c.n)}</strong>`); return }
          const k = abertos.indexOf(c); if (k >= 0 && k !== sel) { el.querySelector('#dvMiolo').dataset.vem = k > sel ? 'd' : 'e'; sel = k; pintaCaso(true) }
          inscreve(c, c.ultima);
        });
        cx.append(t);
      }
      function inscreve(c, levou, alvo) {
        c.eu = c.adm === 'aprovacao' ? 'pendente' : 'aceita'; c.insc++; c.levou = levou;
        if (c.n === 518) { ss('devo-sis-inscrito', '1'); ss('devo-sis-dv-cartas', levou ? JSON.stringify(levou) : null) }
        SOM.tocar('confirma');
        el.querySelector('.pg-abas .pg-aviso')?.remove(); el.querySelector('.pg-abas .so-leitor')?.remove();
        SIS.toast(`${c.adm === 'aprovacao' ? 'Pedido enviado' : 'Inscrição feita'}: <strong>${num(c.n)} · ${c.tit}</strong>`);
        pintaCaso(); const eu = el.querySelector('.slots b.eu'); if (eu) { eu.classList.add('chega'); const r = eu.getBoundingClientRect(); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 30) } el.querySelector('#dvSai')?.focus({ preventScroll: true });
      }

      // janelas por cima (dossiê e escolha de cartas): mesma moldura dos avisos, Esc fecha, foco preso, volta ao botão
      let solta = null;
      function fechaJa() { document.querySelectorAll('#toasts .toast.com-desfaz').forEach(n => n._some ? n._some() : n.remove()); solta?.(); solta = null; veu?.remove(); veu = null; ['.barra', '.menu', '.miolo'].forEach(q => { const n = document.querySelector(q); if (n) n.inert = false }) }
      function janela(html, cls, rotulo, aoMontar, voltaPara) {
        fechaJa();
        const v = document.createElement('div'); v.className = 'veu dv-veu'; veu = v;
        v.innerHTML = `<section class="jan sis-janela ${cls}" role="dialog" aria-modal="true" aria-labelledby="${rotulo}" hidden>${LUZ()}${html}</section>`;
        document.body.append(v); const j = v.querySelector('.jan'); SIS.abrir(j, null); j.tabIndex = -1; j.focus({ preventScroll: true });
        const abertoEm = performance.now(), cedo = () => performance.now() - abertoEm < 350;
        let fechando = false;
        const fecha = () => { if (fechando) return; fechando = true; j.dispatchEvent(new Event('fechou')); document.removeEventListener('keydown', tecla, true); removeEventListener('resize', cabe); SIS.fechar(j, () => { v.remove(); if (veu === v) veu = null; if (el.isConnected) { const alvo = voltaPara?.isConnected && !voltaPara.closest('.sai') ? voltaPara : el.querySelector('#dvDossie'); alvo?.focus({ preventScroll: true }) } }) };
        v.addEventListener('click', e => { if (e.target === v && !cedo() && !j.classList.contains('escolhe')) fecha() });
        const tecla = e => { if (!v.isConnected) return; if (e.key === 'Escape') { e.preventDefault(); fecha() } if (e.key === 'Tab') { if (!j.contains(document.activeElement)) { e.preventDefault(); (j.querySelector('[data-foco]') || j).focus(); return } const f = [...j.querySelectorAll('button:not([disabled]),a[href],summary,[tabindex="0"]')].filter(n => n.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (!f.includes(document.activeElement)) { e.preventDefault(); (e.shiftKey ? z : a).focus() } else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } } };
        document.addEventListener('keydown', tecla, true);
        solta = () => { document.removeEventListener('keydown', tecla, true); removeEventListener('resize', cabe) };
        // não cabe na tela: encolhe inteira (regra do celular sem rolar)
        const cabe = () => { j.style.zoom = ''; const h = j.offsetHeight + 60, lim = innerHeight - 16; if (h > lim) j.style.zoom = Math.max(.85, lim / h).toFixed(3) };
        aoMontar(j, fecha, cabe); cabe(); addEventListener('resize', cabe);
        depois(() => { if (v.isConnected && (document.activeElement === j || document.activeElement === document.body)) (j.querySelector('[data-foco]') || j).focus({ preventScroll: true }) }, 380);
        return { j, fecha };
      }

      function dossie(c, volta) {
        const tally = c.sobre != null ? `<span class="nq">${c.sobre} sobreviveram</span> · <span class="nq">${c.elim} eliminados</span>` : null;
        janela(`<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Dossiê do caso<span class="num">${num(c.n)}</span></header>
<div class="corpo">
  ${c.arco ? `<p class="arco">${c.arco}</p>` : ''}<div class="titulo-caso"><h2 id="dsT">${c.tit}</h2>${c.res ? `<span class="carimbo ${c.res === 'eliminado' ? 'morte' : ''}" aria-hidden="true">${registro(c)}</span>` : ''}</div>
  <p class="st-linha" data-st="${c.st}"><i class="mk">${MARCA[c.st]}</i>${ST[c.st][0]}<span>${ST[c.st][1]}</span></p>
  ${ciclo(c)}
  <dl class="fic dossie-f"><div><dt>Início</dt><dd>${c.ini}</dd></div><div><dt>Participantes</dt><dd>${c.insc} / ${c.vagas}</dd></div><div><dt>Seu registro</dt><dd class="${c.res === 'eliminado' ? 'morte' : c.res === 'sobreviveu' ? 'ok' : ''}">${registro(c)}</dd></div><div><dt>Dealer</dt><dd>${c.dealer}</dd></div>${c.peso ? `<div><dt>Peso máximo</dt><dd>${c.peso}</dd></div>` : ''}${c.local ? `<div><dt>Local</dt><dd>${c.local}</dd></div>` : ''}${tally ? `<div><dt>Resultado público</dt><dd>${tally}</dd></div>` : ''}${c.premios ? `<div class="largo"><dt>Prêmios</dt><dd>${c.premios.join(' · ')}</dd></div>` : ''}</dl>
  <blockquote class="brief"><span class="quem">Briefing do Dealer</span><p>${BRIEF}</p></blockquote>
  ${levadasHtml(c, 'dossie')}
  ${c.st === 'cancelado' ? '<p class="estado">Edição cancelada pelo Dealer</p>' : c.st === 'falha' ? '<p class="estado morte">Caso interrompido por falha do sistema</p>' : ''}
  <div class="botoes"><button class="bt" id="dsOk" data-foco><span>Fechar</span></button></div>
</div>`, 'aviso dossie', 'dsT', (j, fecha) => { j.querySelector('#dsOk').onclick = () => fecha(); const fs = [...j.querySelectorAll('.dossie-f>div:not(.largo)')]; if (fs.length % 2) fs[fs.length - 1].classList.add('largo'); if (c.res) depois(() => { if (j.isConnected) SOM.tocar(c.res === 'eliminado' ? 'erro' : 'premio', .7) }, 640) }, volta);
      }

      function escolher(c, volta) {
        const cs = cartas().sort((a, b) => pesoDe(b) - pesoDe(a));
        const base = c.levou || c.ultima; const qtd = Object.fromEntries(cs.map(x => [x.id, (base && base[x.id]) || 0]));
        const acao = c.adm === 'aprovacao' ? 'Pedir inscrição' : 'Inscrever-se';
        const { j, fecha } = janela(`<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><span>Cartas que você leva</span><span class="num">${num(c.n)}</span></header>
<div class="corpo">
  <h2 id="ecT" class="so-leitor" tabindex="-1" data-foco>Cartas que você vai levar no ${num(c.n)}</h2>
  <div class="balanca"><div class="bl-num"><small>Peso</small><strong id="ecP">0</strong><span>/ ${c.peso}</span></div><i class="bl-barra" aria-hidden="true">${Array.from({ length: c.peso }, () => '<b></b>').join('')}</i><p class="bl-dica" id="ecDica" aria-live="polite"></p></div>
  <details class="como"><summary>Como funciona o peso</summary><p>${PESO_TEXTO}</p></details>
  <ul class="pilhas">${cs.map(x => `<li style="--rc:var(--r-${x.r})" data-id="${x.id}"><img src="${MINI(x.id)}" alt="" width="44" height="60"><span class="pn">${x.n}<small>${RN[x.r]} · peso ${pesoDe(x)}</small></span><span class="qt"><button type="button" class="menos" aria-label="Tirar 1 cópia de ${x.n}">−</button><output aria-live="off"></output><button type="button" class="mais" aria-label="Levar mais 1 cópia de ${x.n}">+</button></span></li>`).join('')}</ul>
  <p class="erro-ec" id="ecErro" role="alert"></p>
  <div class="botoes"><button class="bt" id="ecVolta"><span>Voltar</span></button><button class="bt sim" id="ecOk"><span>${c.eu ? 'Trocar cartas' : acao}</span></button></div>
</div>`, 'aviso escolhe', 'ecT', (j, fecha, cabe) => {
          const pinta = mudou => {
            const peso = cs.reduce((s, x) => s + pesoDe(x) * qtd[x.id], 0), n = cs.reduce((s, x) => s + qtd[x.id], 0), acima = peso > c.peso;
            j.querySelector('#ecP').textContent = peso; j.querySelector('.bl-barra').dataset.mais = peso > c.peso ? `+${peso - c.peso}` : ''; j.querySelector('.balanca').classList.toggle('acima', acima);
            j.querySelectorAll('.bl-barra b').forEach((b, k) => b.className = k < peso ? (acima ? 'on alto' : 'on') : '');
            const qual = mudou ? cs.find(x => x.id === mudou) : null; const lido = qual ? `<span class="so-leitor">${qual.n}: ${qtd[mudou]} de ${COPIAS[mudou]}. </span>` : ''; j.querySelector('#ecDica').innerHTML = lido + (acima ? `Passou ${peso - c.peso} do peso máximo.` : n ? `${n} ${n === 1 ? 'carta' : 'cartas'} · sobra ${c.peso - peso} de peso` : 'Nenhuma carta escolhida. Pode ir sem cartas.');
            cs.forEach(x => { const li = j.querySelector(`li[data-id="${x.id}"]`); li.querySelector('output').textContent = `${qtd[x.id]}/${COPIAS[x.id]}`; li.classList.toggle('on', qtd[x.id] > 0); li.querySelector('.menos').setAttribute('aria-disabled', !qtd[x.id]); li.querySelector('.mais').setAttribute('aria-disabled', qtd[x.id] >= COPIAS[x.id]) });
            const ok = j.querySelector('#ecOk'); ok.setAttribute('aria-disabled', acima ? 'true' : 'false'); if (!acima) j.querySelector('#ecErro').textContent = '';
          };
          j.querySelectorAll('.pilhas li').forEach(li => { const id = li.dataset.id;
            li.querySelector('.mais').onclick = () => { if (qtd[id] >= COPIAS[id]) { SOM.tocar('erro', .4); const o = li.querySelector('output'); o.classList.remove('treme'); void o.offsetWidth; o.classList.add('treme'); const x = cs.find(y => y.id === id); j.querySelector('#ecDica .so-leitor')?.remove(); j.querySelector('#ecDica').insertAdjacentHTML('afterbegin', `<span class="so-leitor">${x.n}: todas as cópias já escolhidas. </span>`); return } qtd[id]++; SOM.tocar('seleciona', .6); pinta(id) };
            li.querySelector('.menos').onclick = () => { if (!qtd[id]) return; qtd[id]--; SOM.tocar('toque', .5); pinta(id) } });
          j.querySelector('#ecVolta').onclick = () => fecha();
          j.addEventListener('fechou', () => { if (!j.dataset.ok && !c.eu) { const rasc = Object.fromEntries(Object.entries(qtd).filter(([, q]) => q > 0)); c.ultima = Object.keys(rasc).length ? rasc : c.ultima } });
          j.querySelector('#ecOk').onclick = e => {
            if (e.currentTarget.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .7); j.querySelector('#ecErro').textContent = 'A soma dos pesos passou do máximo. Tire alguma carta.'; const b = j.querySelector('.balanca'); b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); return }
            if (c.fechou && !c.eu) { SOM.tocar('erro', .7); j.querySelector('#ecErro').textContent = 'Inscrições encerradas para este caso.'; return }
            if (j.dataset.ok) return; j.dataset.ok = '1';
            const levou = Object.fromEntries(Object.entries(qtd).filter(([, q]) => q > 0));
            fecha();
            if (c.eu) { c.levou = Object.keys(levou).length ? levou : null; if (c.n === 518) ss('devo-sis-dv-cartas', c.levou ? JSON.stringify(c.levou) : null); SOM.tocar('confirma'); SIS.toast(`Cartas trocadas no <strong>${num(c.n)}</strong>`); pintaCaso(); el.querySelector('#dvTroca')?.focus({ preventScroll: true }) }
            else depois(() => inscreve(c, Object.keys(levou).length ? levou : null), 320);
          };
          j.querySelector('.como').addEventListener('toggle', () => requestAnimationFrame(cabe));
          pinta();
        }, volta);
      }

      pintaCaso(false);
      return () => { clearInterval(tic); T.forEach(clearTimeout); fechaJa(); PG.solta() };
    }
  };
})();

/* Calendário · o almanaque. Funções do jogo (components/devo/calendario/calendario-app.tsx, lib/devo/calendario.ts):
   check-in diário (ciclo de 7 dias, um por dia de Brasília, regra de falta), check-ins de datas comemorativas
   (um card por evento ativo, n-ésimo resgate = n-ésimo prêmio), o mês (fique atento / dia de folga / hoje,
   do mês passado até 12 meses à frente), o detalhe do dia, os próximos eventos (até 8) e a revelação do prêmio.
   O check-in diário é o mesmo do Início: marcar num lugar marca no outro. Os eventos abaixo são exemplos da prova. */
(function () {
  const { SOM } = SIS;
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v) } catch {} };
  const HOJE = SIS.diaProva = new Date(2026, 11, 21);   // a prova acontece em 21/12/2026 (segunda)
  const ARTE = n => `../../../../../public/images/calendario/${n}-256.webp`;
  // arte ilustrada dos prêmios (a mesma do jogo): aço e vinho
  const PREMIO = { hora: 'ampulheta', pp: 'pp', frag: 'fragmento', dra: 'dracma-comum', dra2: 'dracma-incomum', carta: 'carta-incomum' };
  const ARTE_PREMIO = (t, px = 256) => `../../../../../public/images/calendario/icones/${PREMIO[t] || 'presente'}-${px}.webp`;
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const MES3 = MESES.map(m => m.slice(0, 3));
  const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const ROT = { atencao: 'Fique atento', folga: 'Dia de folga', normal: 'Programado' }, ROTC = { atencao: 'Atenção', folga: 'Folga' };
  const d = (a, m, dia) => new Date(a, m - 1, dia);
  const chave = x => x.getFullYear() * 10000 + x.getMonth() * 100 + x.getDate();
  const dias = (a, b) => Math.round((b - a) / 864e5);
  const longa = x => { const s = `${SEM[x.getDay()]}, ${x.getDate()} de ${MESES[x.getMonth()]}`; return s[0].toUpperCase() + s.slice(1) };
  const curta = (a, b) => { const f = x => `${String(x.getDate()).padStart(2, '0')} ${MES3[x.getMonth()]}`; if (chave(a) === chave(b)) return f(a); return a.getMonth() === b.getMonth() ? `${String(a.getDate()).padStart(2, '0')}–${f(b)}` : `${f(a)}–${f(b)}` };
  const quando = (a, b) => { const n = dias(HOJE, a); if (n <= 0 && dias(HOJE, b) >= 0) return n < 0 ? 'Acontecendo agora' : 'Hoje'; return n === 1 ? 'Amanhã' : `Em ${n} dias` };

  // eventos da prova (quem cadastra é a equipe, na Mesa): nome, descrição, datas, ênfase, arte e check-in
  const EV = [
    { id: 'natal', titulo: 'Semana do Natal', desc: 'Uma semana de folga na Companhia. Passe aqui todo dia: cada visita rende um presente.', ini: d(2026, 12, 21), fim: d(2026, 12, 26), enf: 'folga', arte: 'natal',
      ck: { titulo: 'Presentes de Natal', botao: 'Resgatar presente', premios: [['+1 Hora', 'hora'], ['+3 Fragmentos Arcanos', 'frag'], ['100 PP', 'pp'], ['+3 Dracmas Incomuns', 'dra2'], ['Carta Incomum', 'carta']], feitos: 0 } },
    { id: 'dv518', titulo: 'Deadly Vote № 518', desc: 'Noite de caso no Átrio do relógio. Confira a convocação em Deadly Votes.', ini: d(2026, 12, 22), fim: d(2026, 12, 22), enf: 'atencao' },
    { id: 'manut', titulo: 'Manutenção do Sistema', desc: 'O Sistema fica fora do ar por algumas horas durante a madrugada.', ini: d(2026, 12, 28), fim: d(2026, 12, 28), enf: 'atencao' },
    { id: 'virada', titulo: 'Virada do Ano', desc: 'Dois dias sem convocações. O Salão abre à meia-noite.', ini: d(2026, 12, 31), fim: d(2027, 1, 1), enf: 'folga' },
    { id: 'reabre', titulo: 'Volta das Torres', desc: 'As Torres reabrem com andares novos.', ini: d(2027, 1, 11), fim: d(2027, 1, 11), enf: 'normal' },
    { id: 'carnaval', titulo: 'Carnaval', desc: 'Quatro dias de folga e máscaras no Salão.', ini: d(2027, 2, 6), fim: d(2027, 2, 9), enf: 'folga', arte: 'carnaval' },
  ];
  const doDia = x => EV.filter(e => chave(e.ini) <= chave(x) && chave(x) <= chave(e.fim));
  const enfDia = l => l.some(e => e.enf === 'atencao') ? 'atencao' : l.some(e => e.enf === 'folga') ? 'folga' : l.length ? 'normal' : '';
  const proximos = EV.filter(e => dias(HOJE, e.fim) >= 0).slice(0, 8);
  const ativosCk = EV.filter(e => e.ck && dias(e.ini, HOJE) >= 0 && dias(HOJE, e.fim) >= 0);

  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  // o glifo do almanaque: folha de calendário com argolas, o dia marcado em carmim
  const ALM = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 8.5h22v18.5H5z" fill="var(--gl-miolo,transparent)"/><path d="M5 13h22" /><path d="M10 5.5v5M22 5.5v5" stroke-linecap="round" stroke-width="2.2"/><path d="M9 17h3M14.5 17h3M20 17h3M9 21.5h3M14.5 21.5h3" stroke-width="1.2" opacity=".7"/><path d="M21.5 19.8l2 1.9-2 1.9-2-1.9z" fill="var(--carmim)" stroke="none"/></svg>';
  const PRESENTE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 17h26v18H7z" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 12h30v5H5z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M20 12v23" stroke="currentColor" stroke-width="2"/><path d="M20 12c-3-6-10-7-10-3 0 3 6 3 10 3zM20 12c3-6 10-7 10-3 0 3-6 3-10 3z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 22l2 2.5-2 2.5-2-2.5z" fill="var(--carmim)"/></svg>';
  const NOTA = { pp: 'Os Pontos de Potencial seguem para as suas Virtudes.', hora: 'O tempo já entrou no seu pulso.', carta: 'A carta foi para o seu inventário.' };

  SIS.telas.calendario = {
    montar(el) {
      const GL = SIS.GL || {}, CK = SIS.CK || [], HJ = SIS.HOJE_CK ?? 3;
      const T = []; const depois = (f, ms) => T.push(setTimeout(f, ms));
      let marcado = ss('devo-sis-checkin') === '1';
      let mes = new Date(HOJE.getFullYear(), HOJE.getMonth(), 1), sel = new Date(HOJE);
      const MIN = new Date(HOJE.getFullYear(), HOJE.getMonth() - 1, 1), MAX = new Date(HOJE.getFullYear(), HOJE.getMonth() + 12, 1);

      el.innerHTML = `
<section class="cl-mes sis-janela" id="clMes" aria-labelledby="clMesT">${LUZ}
  <header class="cab"><span class="ex">${ALM}</span><h2 id="clMesT">Calendário</h2></header>
  <div class="nav-mes">
    <button type="button" class="seta" id="clAnt" aria-label="Mês anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <p class="titulo-mes" id="clTit" aria-live="polite"></p>
    <button type="button" class="seta" id="clPro" aria-label="Próximo mês"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  </div>
  <div class="grade" role="grid" aria-labelledby="clTit">
    <div class="sem" role="row">${'DSTQQSS'.split('').map((c, k) => `<span role="columnheader" aria-label="${SEM[k]}">${c}</span>`).join('')}</div>
    <div class="celas" id="clCelas" role="rowgroup"></div>
  </div>
  <ul class="legenda" aria-label="Legenda"><li class="atencao"><i></i>Fique atento</li><li class="folga"><i></i>Dia de folga</li><li class="hoje"><i></i>Hoje</li></ul>
  <div class="dia" id="clDia"></div>
</section>
<section class="cl-ck sis-janela" id="clCk" aria-labelledby="clCkT">${LUZ}
  <header class="cab"><span class="ex">${PRESENTE.replace('viewBox="0 0 40 40"', 'viewBox="0 0 40 40" class="ic-cab"')}</span><h2 id="clCkT">Presença</h2><span class="num" id="clCkN">Dia ${HJ + 1} de 7</span></header>
  <div class="diario">
    <p class="rot so-leitor">Check-in diário, ciclo de 7 dias</p>
    <ol class="tira" id="clTira" aria-label="Ciclo de 7 dias"></ol>
    <div class="acao"><button class="bt sim" id="clMarca" type="button"><span></span><i class="pr-hoje"></i></button><p class="regra" id="clRegra"></p></div>
  </div>
  ${ativosCk.map(e => `
  <div class="extra" data-ev="${e.id}">
    <p class="rot"><span>${e.ck.titulo}</span><i>Data comemorativa · até ${String(e.fim.getDate()).padStart(2, '0')} ${MES3[e.fim.getMonth()]}</i></p>
    <p class="prox-ev"></p>
    <div class="acao"><button class="bt ev" type="button" data-marca="${e.id}"><span></span></button></div>
  </div>`).join('')}
</section>
<section class="cl-prox sis-janela" id="clProx" aria-labelledby="clProxT">${LUZ}
  <header class="cab"><h2 id="clProxT">Próximos eventos</h2><span class="num">${proximos.length}</span></header>
  ${proximos.length ? `<ul class="evs">${proximos.map(e => `<li class="${e.enf}${e.ck ? ' especial' : ''}"><button type="button" data-vai="${e.ini.getFullYear()}-${e.ini.getMonth()}-${e.ini.getDate()}">
    <span class="arte">${e.arte ? `<img src="${ARTE(e.arte)}" alt="" width="52" height="52" loading="lazy" decoding="async">` : ''}<b>${e.ini.getDate()}</b><small>${MES3[e.ini.getMonth()]}</small></span>
    <span class="txt"><small>${curta(e.ini, e.fim)}${e.ck ? ` · <em class="enf ck">Check-in especial</em>${e.enf !== 'normal' ? `<span class="so-leitor">, ${ROT[e.enf]}</span>` : ''}` : ''}${e.enf !== 'normal' && !e.ck ? ` · <em class="enf">${ROTC[e.enf]}<span class="so-leitor"> (${ROT[e.enf]})</span></em>` : ''}${e.ck && dias(HOJE, e.ini) <= 0 ? '' : ' · ' + quando(e.ini, e.fim)}</small><strong>${e.titulo}</strong><span class="desc">${e.desc}</span></span>
    
  </button></li>`).join('')}</ul><p class="rodape">Toque para ver no mês</p>` : '<p class="vazio">Nada programado por enquanto. A Companhia avisa quando houver.</p>'}
</section>`;
      const PG = SIS.paginas(el, [[el.querySelector('#clMes'), 'Mês'], [el.querySelector('#clCk'), 'Check-in', { aviso: !marcado || ativosCk.some(e => !e.ck.feitosHoje && e.ck.feitos < e.ck.premios.length) }], [el.querySelector('#clProx'), 'Próximos']]);

      // ---------- o mês ----------
      const celas = el.querySelector('#clCelas');
      let titulo = '';
      const pintaMes = () => {
        const t = `<b>${MESES[mes.getMonth()]}</b><span>${mes.getFullYear()}</span>`;
        if (t !== titulo) { titulo = t; el.querySelector('#clTit').innerHTML = t }   // só fala quando o mês muda
        el.querySelector('#clAnt').setAttribute('aria-disabled', mes <= MIN); el.querySelector('#clPro').setAttribute('aria-disabled', mes >= MAX);
        const ini = new Date(mes); ini.setDate(1 - mes.getDay());
        let h = '';
        const linhas = Math.ceil((mes.getDay() + new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()) / 7);   // 5 ou 6; em mês de 5 o quadro do dia cresce uma linha e a janela não pula
        el.querySelector('#clMes').classList.toggle('cinco', linhas === 5); el.querySelector('#clMes').classList.toggle('seis', linhas === 6);
        const temSel = sel.getMonth() === mes.getMonth() && sel.getFullYear() === mes.getFullYear();
        for (let s = 0; s < linhas; s++) {
          h += '<div role="row">';
          for (let k = 0; k < 7; k++) {
            const x = new Date(ini); x.setDate(ini.getDate() + s * 7 + k);
            const fora = x.getMonth() !== mes.getMonth(), l = doDia(x), en = enfDia(l), hj = chave(x) === chave(HOJE), sl = chave(x) === chave(sel), pas = x < HOJE && !hj;
            const lb = `${longa(x)}${hj ? ', hoje' : ''}${l.length ? ': ' + l.map(e => `${e.titulo} (${ROT[e.enf]})`).join(', ') : ''}`;
            h += `<button type="button" role="gridcell" class="c${fora ? ' fora' : ''}${en ? ' ' + en : ''}${hj ? ' hoje' : ''}${pas ? ' passou' : ''}" data-d="${x.getFullYear()}-${x.getMonth()}-${x.getDate()}" aria-label="${lb}" aria-selected="${sl}"${hj ? ' aria-current="date"' : ''} tabindex="${(temSel ? sl && !fora : !fora && x.getDate() === 1) ? 0 : -1}"${dentro(x) ? '' : ' aria-disabled="true"'}><span>${x.getDate()}</span>${l.length ? '<i aria-hidden="true"></i>' : ''}</button>`;
          }
          h += '</div>';
        }
        celas.innerHTML = h;
        pintaDia();
      };
      const pintaDia = () => {
        const box = el.querySelector('#clDia');
        if (sel.getMonth() !== mes.getMonth()) { box.innerHTML = ''; return }
        const l = doDia(sel);
        box.innerHTML = `<p class="data">${longa(sel)}${chave(sel) === chave(HOJE) ? '<em>Hoje</em>' : ''}</p>${l.length ? `<ul>${l.map(e => `<li class="${e.enf}"><i aria-hidden="true"></i><span><strong>${e.titulo}</strong><small>${e.desc}</small></span></li>`).join('')}</ul>` : '<p class="nada">Nenhum evento programado.</p>'}`;
        PG.encaixa?.();
      };
      const troca = (n, leva, mudo) => { const v = new Date(mes.getFullYear(), mes.getMonth() + n, 1); if (v < MIN || v > MAX) { if (leva) SOM.tocar('erro', .3); return false } if (!mudo) SOM.tocar('troca', .5); mes = v;
        if (leva) sel = new Date(v.getFullYear(), v.getMonth(), Math.min(sel.getDate(), new Date(v.getFullYear(), v.getMonth() + 1, 0).getDate())); const g = el.querySelector('.grade'); g.classList.remove('clVemD', 'clVemE'); void g.offsetWidth; if (!SIS.calmo.matches) g.classList.add(n > 0 ? 'clVemD' : 'clVemE'); pintaMes(); return true };
      el.querySelector('#clAnt').onclick = () => troca(-1, true);
      el.querySelector('#clPro').onclick = () => troca(1, true);
      const foca = x => el.querySelector(`.c[data-d="${x.getFullYear()}-${x.getMonth()}-${x.getDate()}"]`)?.focus({ preventScroll: true });
      const dentro = x => x >= MIN && x < new Date(MAX.getFullYear(), MAX.getMonth() + 1, 1);
      celas.addEventListener('click', e => { const b = e.target.closest('.c'); if (!b) return; const [a, m, di] = b.dataset.d.split('-').map(Number); if (!dentro(new Date(a, m, di))) { SOM.tocar('erro', .3); return } sel = new Date(a, m, di); SOM.tocar('toque', .5); if (m !== mes.getMonth()) { if (!troca(new Date(a, m, 1) > mes ? 1 : -1)) pintaMes() } else pintaMes(); foca(sel) });
      celas.addEventListener('keydown', e => {
        const v = new Date(sel), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7, Home: -v.getDay(), End: 6 - v.getDay() }[e.key];
        if (d !== undefined) v.setDate(v.getDate() + d);
        else if (e.key === 'PageUp' || e.key === 'PageDown') { const k = e.key === 'PageUp' ? -1 : 1; v.setDate(1); v.setMonth(v.getMonth() + k); v.setDate(Math.min(sel.getDate(), new Date(v.getFullYear(), v.getMonth() + 1, 0).getDate())) }
        else return;
        e.preventDefault(); if (!dentro(v)) { SOM.tocar('erro', .3); return }
        sel = v; if (v.getMonth() !== mes.getMonth() || v.getFullYear() !== mes.getFullYear()) troca(v > mes ? 1 : -1); else pintaMes(); foca(v) });
      el.querySelector('.evs')?.addEventListener('click', e => { const b = e.target.closest('[data-vai]'); if (!b) return; const [a, m, di] = b.dataset.vai.split('-').map(Number); sel = new Date(a, m, di); const alvo = new Date(a, m, 1), n = (alvo.getFullYear() - mes.getFullYear()) * 12 + alvo.getMonth() - mes.getMonth(); if (n) { SOM.tocar('troca', .5); troca(n, false, true) } else { SOM.tocar('toque', .6); pintaMes() } PG.vai?.(0); el.querySelector(`.c[data-d="${b.dataset.vai}"]`)?.focus({ preventScroll: true }) });

      // ---------- check-in ----------
      const ticket = (c, k, est, cls = '') => `<li class="${est}${cls}"${est === 'hoje' ? ' aria-current="date"' : ''}><span class="so-leitor">${c[0]}: ${c[1]}${est === 'feito' ? ', resgatado' : est === 'hoje' ? ', hoje' : ''}</span><small aria-hidden="true">${String(c[0]).replace(/^(\S+)\s/, '<span class="pal">$1 </span>')}${est === 'feito' ? '<b class="ok"></b>' : ''}</small><span class="gl" aria-hidden="true">${GL[c[2]] || PRESENTE}</span><span class="pr" aria-hidden="true">${String(c[1]).replace(/^(\S+)\s(.+)$/, '$1<span class="resto"> $2</span>')}</span></li>`;
      const pintaCk = () => {
        el.querySelector('#clTira').innerHTML = CK.map((c, k) => ticket(c, k, k < HJ || (k === HJ && marcado) ? 'feito' : k === HJ ? 'hoje' : '', k === 6 ? ' grande' : '')).join('');
        const b = el.querySelector('#clMarca'); b.setAttribute('aria-disabled', marcado); b.querySelector('span').textContent = marcado ? 'Presença marcada' : 'Marcar presença'; b.querySelector('.pr-hoje').textContent = marcado ? '' : ' · ' + CK[HJ][1];
        el.querySelector('#clRegra').innerHTML = marcado ? `Presença marcada. Volte amanhã. <b>Próximo em <span id="clFalta">--:--:--</span></b>` : 'Perdeu um dia? O ciclo espera e continua de onde parou.';
        ativosCk.forEach(e => {
          const bx = el.querySelector(`.extra[data-ev="${e.id}"]`), fim = e.ck.feitos >= e.ck.premios.length;
          const px = e.ck.premios[Math.min(e.ck.feitos, e.ck.premios.length - 1)];
          bx.querySelector('.prox-ev').innerHTML = fim ? '<span class="pr">Todos os presentes resgatados</span>' : `<span class="gl" aria-hidden="true">${GL[px[1]] || PRESENTE}</span><span class="pr"><small>${e.ck.feitosHoje ? 'Amanhã' : 'Hoje'} · ${e.ck.feitos + 1} de ${e.ck.premios.length}</small>${px[0]}</span><span class="pontos" role="img" aria-label="${e.ck.feitos} de ${e.ck.premios.length} resgatados">${e.ck.premios.map((_, k) => `<i class="${k < e.ck.feitos ? 'f' : ''}"></i>`).join('')}</span>`;
          const bt = bx.querySelector('[data-marca]'); bt.setAttribute('aria-disabled', !!(e.ck.feitosHoje || fim)); bt.classList.toggle('sim', !(e.ck.feitosHoje || fim));
          bt.querySelector('span').textContent = fim ? 'Tudo resgatado neste evento' : e.ck.feitosHoje ? 'Resgatado hoje' : (e.ck.botao || 'Resgatar presente');
        });
        const pend = !marcado || ativosCk.some(e => !e.ck.feitosHoje && e.ck.feitos < e.ck.premios.length);
        const aba = el.querySelector('.pg-abas button[data-k="1"]');
        if (aba && !pend) { aba.querySelector('.pg-aviso')?.remove(); aba.querySelector('.so-leitor')?.remove() }
        relogio();
      };
      // contagem até a meia-noite de Brasília
      let tic = null;
      const relogio = () => { clearInterval(tic); const alvo = el.querySelector('#clFalta'); if (!alvo) return; const BR = 3 * 3600e3, meiaBR = () => { const b = new Date(Date.now() - BR); return Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate() + 1) + BR }; let meia = meiaBR(); const p = n => String(n).padStart(2, '0'); const passo = () => { if (document.hidden) return; if (Date.now() >= meia) meia = meiaBR(); const s = Math.max(0, Math.round((meia - Date.now()) / 1000)); alvo.textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` }; passo(); tic = setInterval(passo, 1000) };

      // a revelação do prêmio: o presente sobe, o carimbo bate
      // quanto tempo cada prêmio de hora vale (lido do próprio rótulo: "+2 Horas", "+1 Hora")
      const minutos = (rot, tipo) => tipo === 'hora' ? (parseInt(String(rot).replace(/\D+/g, ''), 10) || 1) * 60 : 0;
      const limpa = [];
      // a revelação do prêmio: o presente sobe, as faíscas saem dele, o carimbo bate com o som;
      // ao fechar, o ticket confirma e o Tempo enche à vista do jogador
      const revela = (kicker, rot, tipo, volta, depoisDeFechar) => {
        const v = document.createElement('div'); v.className = 'veu cl-veu';
        v.innerHTML = `<section class="jan cl-rev sis-janela${volta?.classList?.contains('ev') ? ' ev' : ''}" role="dialog" aria-modal="true" aria-labelledby="clRevT" aria-describedby="clRevN" tabindex="-1">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${PRESENTE}</span><span>${kicker}</span></header>
  <div class="palco" aria-hidden="true"><span class="raios"></span><span class="roseta"></span><span class="medalha"><img class="pres" src="${ARTE_PREMIO(tipo)}" alt="" width="256" height="256" decoding="async"></span><span class="faixa"><b>Presente</b></span></div>
  <h2 id="clRevT">${rot}</h2><div class="sis-div" aria-hidden="true"></div><p class="nota" id="clRevN">${NOTA[tipo] || 'Guardado no seu inventário.'}</p>
  <div class="botoes"><button class="bt" type="button" id="clRevOk"><span>Continuar</span></button></div>
</section>`;
        document.body.append(v); const j = v.querySelector('.jan'); SIS.abrir(j, 'premio');
        let fechando = false;
        const pres = j.querySelector('.pres'), carimbo = j.querySelector('.faixa');
        const faisca = () => { if (fechando) return; const r = pres.getBoundingClientRect(); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 30) };
        const baque = () => { if (!fechando) SOM.tocar('confirma', .6) };
        if (SIS.calmo.matches) T.push(setTimeout(baque, 260)); else { pres.addEventListener('animationend', faisca, { once: true }); carimbo.addEventListener('animationend', baque, { once: true }) }
        const fecha = () => {
          if (fechando) return; fechando = true; document.removeEventListener('keydown', tecla, true); const i = limpa.indexOf(solta); if (i >= 0) limpa.splice(i, 1);
          SIS.fechar(j, () => { v.remove(); depoisDeFechar?.() });
          volta?.isConnected && volta.focus({ preventScroll: true });
        };
        const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); fecha() } if (e.key === 'Tab') { e.preventDefault(); j.querySelector('#clRevOk').focus() } };
        document.addEventListener('keydown', tecla, true);
        v.addEventListener('click', e => { if (e.target === v || e.target.closest('#clRevOk')) fecha() });
        j.querySelector('#clRevOk').focus({ preventScroll: true });
        const solta = () => { fechando = true; document.removeEventListener('keydown', tecla, true); v.remove() }; limpa.push(solta);
      };
      const pulsa = n => { if (!n || SIS.calmo.matches) return; n.classList.remove('agora'); void n.offsetWidth; n.classList.add('agora'); n.addEventListener('animationend', () => n.classList.remove('agora'), { once: true }) };
      el.querySelector('#clMarca').onclick = e => {
        if (marcado) { SOM.tocar('erro', .5); return SIS.toast('Presença de hoje já marcada. Volte amanhã.') }
        marcado = true; ss('devo-sis-checkin', '1'); pintaCk();
        const [dia, rot, tipo] = CK[HJ];
        revela(`Check-in diário · ${dia}`, rot, tipo, e.currentTarget, () => {
          if (!el.isConnected) return; pulsa(el.querySelectorAll('#clTira li')[HJ]); const m = minutos(rot, tipo); if (m) SIS.ganhaTempo?.(m);
        });
      };
      el.querySelectorAll('[data-marca]').forEach(b => b.onclick = () => {
        const ev = ativosCk.find(x => x.id === b.dataset.marca), c = ev.ck;
        if (c.feitos >= c.premios.length) { SOM.tocar('erro', .5); return SIS.toast('Você já resgatou todos os presentes deste evento.') }
        if (c.feitosHoje) { SOM.tocar('erro', .5); return SIS.toast('O presente de hoje deste evento já foi resgatado.') }
        const p = c.premios[c.feitos]; c.feitos++; c.feitosHoje = true; pintaCk();
        revela(`${ev.titulo} · ${c.feitos} de ${c.premios.length}`, p[0], p[1], b, () => {
          if (!el.isConnected) return; const bx = el.querySelector(`.extra[data-ev="${ev.id}"]`); pulsa(bx?.querySelectorAll('.pontos i')[c.feitos - 1] || bx?.querySelector('.prox-ev')); const m = minutos(p[0], p[1]); if (m) SIS.ganhaTempo?.(m);
        });
      });

      pintaMes(); pintaCk();
      // a arte do próximo prêmio já vem carregada quando a janela do presente abrir
      (window.requestIdleCallback || setTimeout)(() => { [CK[HJ], ...ativosCk.map(e => [0, 0, (e.ck.premios[e.ck.feitos] || [])[1]])].forEach(c => { new Image().src = ARTE_PREMIO(c[2]) }) });
      return () => { clearInterval(tic); T.forEach(clearTimeout); limpa.forEach(f => f()); PG.solta?.() };
    },
  };
})();

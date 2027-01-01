/* Calendário · o almanaque. Funções do jogo (components/devo/calendario/calendario-app.tsx, lib/devo/calendario.ts):
   check-in diário (ciclo de 7 dias, um por dia de Brasília, regra de falta), check-ins de datas comemorativas
   (um card por evento ativo, n-ésimo resgate = n-ésimo prêmio), o mês (fique atento / dia de folga / hoje,
   do mês passado até 12 meses à frente), o detalhe do dia, os próximos eventos (até 8) e a revelação do prêmio.
   O check-in diário é o mesmo do Início. Tudo vem de /api/calendario pela ponte (textos já limpos); quem marca é o servidor. */
(function () {
  const { SOM } = SIS;
  let HOJE = new Date();   // o dia de Brasília, dito pelo servidor
  const ARTE = e => PONTE.arte(e.arte, 256);
  // arte ilustrada dos prêmios (a mesma do jogo): aço e vinho
  const PREMIO = { hora: 'ampulheta', pp: 'pp', frag: 'fragmento', dra: 'dracma-comum', dra2: 'dracma-incomum', carta: 'carta-incomum' };
  const ARTE_PREMIO = (t, px = 256) => `/images/calendario/icones/${PREMIO[t] || 'presente'}-${px}.webp`;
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

  // eventos (quem cadastra é a equipe, na Mesa) e os check-ins das datas comemorativas que estão valendo
  const deDia = t => { const [a, m, di] = String(t).split('-').map(Number); return d(a, m, di) };
  let EV = [], proximos = [], ativosCk = [];
  const le = () => {
    const c = PONTE.d.calendario; if (!c || !c.liberado) { EV = proximos = ativosCk = []; return null }
    HOJE = deDia(c.hoje);
    const ck = x => ({ titulo: x.titulo, premios: x.slots.map(s => [s.recompensa.rotulo, SIS.TIPO_CK[s.recompensa.icone] || 'presente']), feitos: x.slots.filter(s => s.estado === 'feito').length, feitosHoje: x.feitoHoje });
    EV = c.eventos.map(e => { const x = c.extras.find(x => x.eventoId === e.id && x.ocorrencia === e.ocorrencia); return { id: e.id, titulo: e.titulo, desc: e.descricao, ini: deDia(e.ocorrencia), fim: deDia(e.ate), enf: e.enfase, arte: e.arte, ck: x ? ck(x) : e.checkin ? { titulo: e.checkin.titulo, premios: [], feitos: 0 } : null, vale: !!x } });
    proximos = EV.filter((e, i) => dias(HOJE, e.fim) >= 0 && !EV.some((x, j) => j < i && x.id === e.id && dias(HOJE, x.fim) >= 0)).slice(0, 8);   // de uma data anual, só a próxima vez
    ativosCk = c.extras.map(x => ({ id: x.eventoId, titulo: x.evento, fim: deDia(x.ate), ck: ck(x) }));
    return c;
  };
  const doDia = x => EV.filter(e => chave(e.ini) <= chave(x) && chave(x) <= chave(e.fim));
  const enfDia = l => l.some(e => e.enf === 'atencao') ? 'atencao' : l.some(e => e.enf === 'folga') ? 'folga' : l.length ? 'normal' : '';

  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  // o glifo do almanaque: folha de calendário com argolas, o dia marcado em carmim
  const ALM = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 8.5h22v18.5H5z" fill="var(--gl-miolo,transparent)"/><path d="M5 13h22" /><path d="M10 5.5v5M22 5.5v5" stroke-linecap="round" stroke-width="2.2"/><path d="M9 17h3M14.5 17h3M20 17h3M9 21.5h3M14.5 21.5h3" stroke-width="1.2" opacity=".7"/><path d="M21.5 19.8l2 1.9-2 1.9-2-1.9z" fill="var(--carmim)" stroke="none"/></svg>';
  const PRESENTE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 17h26v18H7z" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 12h30v5H5z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M20 12v23" stroke="currentColor" stroke-width="2"/><path d="M20 12c-3-6-10-7-10-3 0 3 6 3 10 3zM20 12c3-6 10-7 10-3 0 3-6 3-10 3z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 22l2 2.5-2 2.5-2-2.5z" fill="var(--carmim)"/></svg>';
  const NOTA = { pp: 'Pontos de Potencial fazem suas Virtudes crescerem. O resultado aparece quando você evolui de Estágio.', hora: 'O tempo já entrou no seu pulso.', carta: 'A carta foi para o seu inventário.' };

  // a lista de eventos mudou (a equipe mexeu, virou o dia): a tela se refaz; o check-in se repinta sozinho
  const eventosDe = c => c ? JSON.stringify([c.liberado, c.motivo, c.hoje, c.eventos, c.extras && c.extras.map(x => x.eventoId)]) : String(PONTE.d.calErro);
  SIS.telas.calendario = {
    assina: () => eventosDe(PONTE.d.calendario),
    montar(el) {
      const dado = le(), GL = SIS.GL || {};
      if (!dado) {
        const c = PONTE.d.calendario;
        el.innerHTML = `<section class="cl-fora sis-janela" aria-labelledby="clForaT">${LUZ}<header class="cab"><span class="ex">${ALM}</span><h2 id="clForaT">Calendário</h2></header><p role="status">${c ? c.motivo : PONTE.d.calErro ? 'O Calendário não respondeu.' : 'Abrindo o Calendário…'}</p>${!c && PONTE.d.calErro ? '<div class="acao"><button type="button" class="bt sim" id="clDeNovo"><span>Tentar de novo</span></button></div>' : ''}</section>`;
        el.querySelector('#clDeNovo')?.addEventListener('click', e => SIS.deNovo(e.currentTarget));
        return () => {};
      }
      let CK, HJ, marcado; const puxa = () => { const c = SIS.ciclo(); CK = c.CK; HJ = c.HOJE; marcado = c.marcado }; puxa();
      const T = []; const depois = (f, ms) => T.push(setTimeout(f, ms));
      if (!SIS.naJanela) { const chama = n => PONTE.chama('melissa-calendario') || (n && depois(() => chama(n - 1), 1500)); depois(() => chama(4), 900) }   // a Melissa apresenta o Calendário na primeira visita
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
  <div class="dia-cx">${SIS.naJanela ? '' : '<button type="button" class="rever" id="clRever" aria-label="Rever a apresentação da Melissa" title="Rever a apresentação da Melissa"><img src="/v3/melissa/sorriso.webp" alt=""></button>'}<div class="dia" id="clDia"></div></div>
</section>
<section class="cl-ck sis-janela" id="clCk" aria-labelledby="clCkT">${LUZ}
  <header class="cab"><span class="ex">${PRESENTE.replace('viewBox="0 0 40 40"', 'viewBox="0 0 40 40" class="ic-cab"')}</span><h2 id="clCkT">Presença</h2><span class="num" id="clCkN">Dia ${HJ + 1} de ${CK.length}</span></header>
  <div class="diario">
    <p class="rot so-leitor">Check-in diário, ciclo de ${CK.length} dias</p>
    <ol class="tira" id="clTira" aria-label="Ciclo de ${CK.length} dias"></ol>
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
    <span class="arte">${ARTE(e) ? `<img src="${ARTE(e)}" alt="" width="52" height="52" loading="lazy" decoding="async">` : ''}<b>${e.ini.getDate()}</b><small>${MES3[e.ini.getMonth()]}</small></span>
    <span class="txt"><small>${curta(e.ini, e.fim)}${e.ck ? ` · <em class="enf ck">Check-in</em>${e.enf !== 'normal' ? `<span class="so-leitor">, ${ROT[e.enf]}</span>` : ''}` : ''}${e.enf !== 'normal' && !e.ck ? ` · <em class="enf">${ROTC[e.enf]}<span class="so-leitor"> (${ROT[e.enf]})</span></em>` : ''}${e.ck && dias(HOJE, e.ini) <= 0 ? '' : `<i class="pt"> · </i><span class="qd">${quando(e.ini, e.fim)}</span>`}</small><strong>${e.titulo}</strong><span class="desc">${e.desc}</span></span>
    
  </button></li>`).join('')}${proximos.length > 5 ? `<li class="mais">e mais ${proximos.length - 5} · veja no Mês</li>` : ''}</ul><p class="rodape">Toque para ver no mês</p>` : '<p class="vazio">Nada programado por enquanto. A Companhia avisa quando houver.</p>'}
</section>`;
      el.querySelector('#clRever')?.addEventListener('click', () => PONTE.chama('melissa-calendario', true) || SIS.falha('A Melissa não atendeu. Tente de novo.'));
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
      /* o que não coube no quadro do dia (terceiro evento, descrição cortada) abre numa janela com tudo */
      const cabeDia = (box, l) => {
        const u = box.querySelector('ul'); if (!u || !u.isConnected) return; const li = [...u.children];
        const some = li.filter(n => n.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom + 2).length, corta = [...u.querySelectorAll('small')].some(s => !s.offsetParent || s.scrollHeight > s.clientHeight + 2);
        if (!some && !corta) return;
        if (some) { li.slice(1).forEach(n => n.remove()); u.insertAdjacentHTML('beforeend', `<li class="resto-d" aria-hidden="true"><span><strong>+${l.length - 1} eventos</strong></span></li>`) }
        u.classList.add('tem-mais'); u.insertAdjacentHTML('beforeend', `<li class="ab-d"><button type="button" aria-haspopup="dialog" aria-label="Ver tudo de ${longa(sel)}"></button></li>`);
        u.querySelector('.ab-d button').onclick = () => { SOM.tocar('abrir', .5); const S = CD.sobre({ cls: 'co-veu', rotulo: longa(sel), html: `<section class="co-jn sis-janela cl-djn">${LUZ}${CD.cab(longa(sel))}<button type="button" class="co-x" aria-label="Fechar">×</button><div class="corpo"><ul class="cl-dl" tabindex="0" aria-label="Eventos do dia">${l.map(e => `<li class="${e.enf}"><strong>${e.titulo}</strong><small>${curta(e.ini, e.fim)}</small><p>${e.desc}</p></li>`).join('')}</ul></div></section>` }); S.J.querySelector('.co-x').onclick = S.fecha };
      };
      const pintaDia = () => {
        const box = el.querySelector('#clDia');
        if (sel.getMonth() !== mes.getMonth()) { box.innerHTML = ''; return }
        const l = doDia(sel);
        box.innerHTML = `<p class="data">${longa(sel)}${chave(sel) === chave(HOJE) ? '<em>Hoje</em>' : ''}</p>${l.length ? `<ul>${l.map(e => `<li class="${e.enf}"><i aria-hidden="true"></i><span><strong>${e.titulo}</strong><small>${e.desc}</small></span></li>`).join('')}</ul>` : '<p class="nada">Nenhum evento programado.</p>'}`;
        PG.encaixa?.(); requestAnimationFrame(() => cabeDia(box, l));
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
      /* o ponto que separa a contagem some quando ela desce para a linha de baixo */
      const evs = el.querySelector('.evs'); if (evs) new ResizeObserver(() => evs.querySelectorAll('.qd').forEach(q => { const p = q.previousElementSibling; p.classList.remove('so'); p.classList.toggle('so', (q.getClientRects()[0]?.top || 0) > p.parentElement.getBoundingClientRect().top + 8) })).observe(evs);
      el.querySelector('.evs')?.addEventListener('click', e => { const b = e.target.closest('[data-vai]'); if (!b) return; const [a, m, di] = b.dataset.vai.split('-').map(Number); sel = new Date(a, m, di); const alvo = new Date(a, m, 1), n = (alvo.getFullYear() - mes.getFullYear()) * 12 + alvo.getMonth() - mes.getMonth(); if (n) { SOM.tocar('troca', .5); troca(n, false, true) } else { SOM.tocar('toque', .6); pintaMes() } PG.vai?.(0); el.querySelector(`.c[data-d="${b.dataset.vai}"]`)?.focus({ preventScroll: true }) });

      // ---------- check-in ----------
      const ticket = (c, k, est, cls = '') => `<li class="${est}${cls}"${est === 'hoje' ? ' aria-current="date"' : ''}><span class="so-leitor">${c[0]}: ${c[1]}${est === 'feito' ? ', resgatado' : est === 'hoje' ? ', hoje' : ''}</span><small aria-hidden="true">${String(c[0]).replace(/^(\S+)\s/, '<span class="pal">$1 </span>')}${est === 'feito' ? '<b class="ok"></b>' : ''}</small><span class="gl" aria-hidden="true">${GL[c[2]] || PRESENTE}</span><span class="pr" aria-hidden="true">${String(c[1]).replace(/^(\S+)\s(.+)$/, '$1<span class="resto"> $2</span>')}</span></li>`;
      const pintaCk = () => {
        el.querySelector('#clTira').innerHTML = CK.map((c, k) => ticket(c, k, k < HJ || (k === HJ && marcado) ? 'feito' : k === HJ ? 'hoje' : '', k === CK.length - 1 ? ' grande' : '')).join('');
        const b = el.querySelector('#clMarca'); b.setAttribute('aria-disabled', marcado); b.querySelector('span').textContent = marcado ? 'Presença marcada' : 'Marcar presença'; b.querySelector('.pr-hoje').textContent = marcado ? '' : ' · ' + PONTE.cru(CK[HJ][1]);
        el.querySelector('#clRegra').innerHTML = marcado ? `Presença marcada. Volte amanhã. <b>Próximo em <span id="clFalta">--:--:--</span></b>` : (PONTE.d.calendario.diario?.falta === 'reinicia' ? 'Perdeu um dia? O ciclo volta ao começo.' : 'Perdeu um dia? O ciclo espera e continua de onde parou.');
        ativosCk.forEach(e => {
          const bx = el.querySelector(`.extra[data-ev="${e.id}"]`), fim = e.ck.feitos >= e.ck.premios.length;
          const acaba = e.ck.feitosHoje && chave(e.fim) <= chave(HOJE), px = e.ck.premios[Math.min(e.ck.feitos, e.ck.premios.length - 1)];
          bx.querySelector('.prox-ev').innerHTML = fim ? '<span class="pr">Todos os presentes resgatados</span>' : acaba ? `<span class="pr"><small>A data termina hoje</small>${e.ck.feitos} de ${e.ck.premios.length} resgatados</span>` : `<span class="gl" aria-hidden="true">${GL[px[1]] || PRESENTE}</span><span class="pr"><small>${e.ck.feitosHoje ? 'Amanhã' : 'Hoje'} · ${e.ck.feitos + 1} de ${e.ck.premios.length}</small>${px[0].replace(/ PP$/, ' Pontos de Potencial')}</span><span class="pontos" role="img" aria-label="${e.ck.feitos} de ${e.ck.premios.length} resgatados">${e.ck.premios.map((_, k) => `<i class="${k < e.ck.feitos ? 'f' : ''}"></i>`).join('')}</span>`;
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

      const limpa = [];
      // a revelação do prêmio: o presente sobe, as faíscas saem dele, o carimbo bate com o som;
      // ao fechar, o ticket confirma e o Tempo enche à vista do jogador
      const revela = (kicker, r, volta, depoisDeFechar) => {
        const tipo = SIS.TIPO_CK[r.recompensa.icone], c = r.carta, ck = c && PONTE.cat.cartas.find(x => x.id === c.id), rot = c ? c.nome : r.recompensa.rotulo;
        const nota = tipo === 'pp' && r.aplicado.pp === 0 ? 'Seu Estágio já está no limite: desta vez nada coube.' : NOTA[tipo] || 'Guardado no seu inventário.';
        const v = document.createElement('div'); v.className = 'veu cl-veu';
        v.innerHTML = `<section class="jan cl-rev sis-janela${volta?.classList?.contains('ev') ? ' ev' : ''}" role="dialog" aria-modal="true" aria-labelledby="clRevT" aria-describedby="clRevN" tabindex="-1">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${PRESENTE}</span><span>${kicker}</span></header>
  <div class="palco" aria-hidden="true"><span class="raios"></span><span class="roseta"></span><span class="medalha">${ck ? `<span class="pres inteira">${CARTA_FACE(ck, `/images/cartas/${ck.id}/arte-512.webp`, PONTE.cat.raridades, ck.peso)}</span>` : `<img class="pres" src="${ARTE_PREMIO(tipo)}" alt="" width="256" height="256" decoding="async">`}</span><span class="faixa"><b>Presente</b></span></div>
  ${c ? `<p class="rar">${r.recompensa.rotulo}</p>` : ''}<h2 id="clRevT">${rot}</h2><div class="sis-div" aria-hidden="true"></div><p class="nota" id="clRevN">${c ? `<span>${c.efeito}</span> ` : ''}${nota}</p>
  <div class="botoes"><button class="bt" type="button" id="clRevOk"><span>Continuar</span></button></div>
</section>`;
        document.body.append(v); const j = v.querySelector('.jan'); SIS.abrir(j, 'premio');
        let fechando = false;
        const pres = j.querySelector('.pres'), carimbo = j.querySelector('.faixa');
        const faisca = () => { if (fechando) return; const r = pres.getBoundingClientRect(); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 30) };
        const baque = () => { if (!fechando) SOM.tocar('confirma', .6) };
        if (SIS.calmo.matches) T.push(setTimeout(baque, 260)); else { pres.addEventListener('animationend', faisca, { once: true }); carimbo.addEventListener('animationend', baque, { once: true }) }
        const fecha = () => {
          if (fechando) return; fechando = true; tira(); document.removeEventListener('keydown', tecla, true); const i = limpa.indexOf(solta); if (i >= 0) limpa.splice(i, 1);
          SIS.fechar(j, () => { v.remove(); depoisDeFechar?.() });
          volta?.isConnected && volta.focus({ preventScroll: true });
        };
        const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); fecha() } if (e.key === 'Tab') { e.preventDefault(); j.querySelector('#clRevOk').focus() } };
        document.addEventListener('keydown', tecla, true);
        const nasceu = performance.now(); v.addEventListener('click', e => { if ((e.target === v && performance.now() - nasceu > 450) || e.target.closest('#clRevOk')) fecha() });
        j.querySelector('#clRevOk').focus({ preventScroll: true });
        const tira = SIS.camada(() => fecha()), solta = () => { fechando = true; document.removeEventListener('keydown', tecla, true); v.remove() }; limpa.push(solta);
      };
      const pulsa = n => { if (!n || SIS.calmo.matches) return; n.classList.remove('agora'); void n.offsetWidth; n.classList.add('agora'); n.addEventListener('animationend', () => n.classList.remove('agora'), { once: true }) };
      // marcar: espera o sim do servidor; a janela do presente só abre depois dele
      let indo = false;
      const marca = async (b, alvo, mostra) => {
        if (indo) return; const rot = b.querySelector('span'), antes = rot.textContent; indo = SIS.segura = true; b.setAttribute('aria-busy', 'true'); rot.textContent = 'Marcando…';
        const r = await PONTE.checkin(alvo); indo = false; SIS.segura = false; b.removeAttribute('aria-busy'); rot.textContent = antes;
        if (!el.isConnected) { if (r.ok) SIS.toast(SIS.ganhou(r, 'Resgatado')); return }
        le(); puxa(); pintaCk();
        if (!r.ok) { SOM.tocar('erro', .5); return SIS.falha(r.erro) }
        mostra(r);
      };
      el.querySelector('#clMarca').onclick = e => {
        if (marcado) { SOM.tocar('erro', .5); return SIS.toast('Presença de hoje já marcada. Volte amanhã.') }
        const b = e.currentTarget, k = HJ;
        marca(b, { tipo: 'diario' }, r => revela(`Check-in diário · ${CK[k][0]}`, r, b, () => { if (el.isConnected) { pulsa(el.querySelectorAll('#clTira li')[k]); SIS.ganhaTempo() } }));
      };
      el.querySelectorAll('[data-marca]').forEach(b => b.onclick = () => {
        const ev = ativosCk.find(x => x.id === b.dataset.marca); if (!ev) return; const c = ev.ck;
        if (c.feitos >= c.premios.length) { SOM.tocar('erro', .5); return SIS.toast('Você já resgatou todos os presentes deste evento.') }
        if (c.feitosHoje) { SOM.tocar('erro', .5); return SIS.toast('O presente de hoje deste evento já foi resgatado.') }
        const n = c.feitos + 1;
        marca(b, { tipo: 'evento', eventoId: PONTE.cru(ev.id) }, r => revela(`${ev.titulo} · ${n} de ${c.premios.length}`, r, b, () => {
          if (!el.isConnected) return; const bx = el.querySelector(`.extra[data-ev="${b.dataset.marca}"]`); pulsa(bx?.querySelectorAll('.pontos i')[n - 1] || bx?.querySelector('.prox-ev')); SIS.ganhaTempo();
        }));
      });
      const mudou = () => { if (indo || !SIS.ciclo()) return; le(); puxa(); pintaCk() }; document.addEventListener('ponte', mudou); limpa.push(() => document.removeEventListener('ponte', mudou));

      pintaMes(); pintaCk();
      // a arte do próximo prêmio já vem carregada quando a janela do presente abrir
      (window.requestIdleCallback || setTimeout)(() => { [CK[HJ], ...ativosCk.map(e => [0, 0, (e.ck.premios[e.ck.feitos] || [])[1]])].forEach(c => { new Image().src = ARTE_PREMIO(c[2]) }) });
      return () => { clearInterval(tic); T.forEach(clearTimeout); limpa.forEach(f => f()); PG.solta?.() };
    },
  };
})();

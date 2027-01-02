/* Início · a entrada do Sistema (círculo com "Começar") e o painel de navegação:
   check-in diário (ou a convocação, quando há um Devo aberto) e as telas em medalhões */
(function () {
  const { SOM, EST, ICONE } = SIS;
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v) } catch {} };
  let avisoVisto = (() => { try { return sessionStorage.getItem('devo-sis-aviso') === '1' } catch { return false } })();
  const Q = new URLSearchParams(location.search);
  // check-in diário: o ciclo vem do servidor; cada prêmio vira [dia, texto, glifo]
  const TIPO = { pp: 'pp', fragmento: 'frag', tempo: 'hora', dracma_comum: 'dra', dracma_incomum: 'dra2', carta: 'carta', item: 'presente' };
  const ciclo = () => { const c = PONTE.d.calendario; if (!c || !c.liberado) return null; const d = c.diario; return { CK: d.slots.map(s => ['Dia ' + String(s.posicao).padStart(2, '0'), s.recompensa.rotulo, TIPO[s.recompensa.icone] || 'presente']), HOJE: Math.max(0, d.posicao - 1), marcado: d.feitoHoje, d } };
  // glifos dos prêmios: a mesma receita dos medalhões (dois traços, miolo escuro, um ponto de carmim)
  const GL = {
    pp: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l4.6 10.6 11.4 1.2-8.6 7.6 2.5 11.3L20 28l-9.9 5.7 2.5-11.3L4 14.8l11.4-1.2z" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M20 9l2.9 6.6 7.1.8-5.4 4.7 1.6 7L20 24.5l-6.2 3.6 1.6-7-5.4-4.7 7.1-.8z" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width=".8"/><path d="M20 9v15.5M10 16.4l10 8.1 10-8.1" stroke="currentColor" stroke-width=".6" opacity=".7" fill="none"/><path d="M20 17.5l2 2.5-2 2.5-2-2.5z" fill="var(--carmim)"/></svg>',
    frag: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l10 11-10 25L10 13z" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 13h20M20 2l-4 11 4 25 4-25z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width=".8"/><path d="M31 5l1.2 2.8L35 9l-2.8 1.2L31 13l-1.2-2.8L27 9l2.8-1.2z" fill="currentColor"/><path d="M20 16l1.8 2.5-1.8 2.5-1.8-2.5z" fill="var(--carmim)"/></svg>',
    hora: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M17 4h6M20 4v3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="22" r="14" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="22" r="10.5" fill="none" stroke="currentColor" stroke-width=".7" stroke-dasharray="1 2.66"/><path d="M20 22V14M20 22l6 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="22" r="2" fill="var(--carmim)"/><path d="M31 9l2.5-2.5M9 9L6.5 6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    dra: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="2" stroke-dasharray="2.1 1.05"/><circle cx="20" cy="20" r="12" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.2"/><path d="M20 11l3 4.5h-6zM15 16.5h10M16 16.5v7M20 16.5v7M24 16.5v7M14.5 24.5h11M13.5 27h13" stroke="currentColor" stroke-width="1.1" fill="none"/><path d="M20 12.2l1.2 1.8h-2.4z" fill="var(--carmim)"/></svg>',
    dra2: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="15" cy="23" r="12" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="1.8" stroke-dasharray="1.6 .9"/><circle cx="15" cy="23" r="8" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width=".9"/><circle cx="25" cy="16" r="12" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="1.8" stroke-dasharray="1.6 .9"/><circle cx="25" cy="16" r="8.5" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width="1"/><path d="M25 10.5l2.2 3.3h-4.4zM21.5 14.5h7M22.5 14.5v5M25 14.5v5M27.5 14.5v5M21 20.2h8" stroke="currentColor" stroke-width=".9" fill="none"/><path d="M25 11.4l.9 1.4h-1.8z" fill="var(--carmim)"/></svg>',
    carta: '<svg viewBox="0 0 44 52" aria-hidden="true"><g transform="rotate(-8 22 26)"><rect x="8" y="5" width="28" height="42" rx="2.5" fill="var(--gl-carta)" stroke="currentColor" stroke-width="2"/><rect x="11.5" y="8.5" width="21" height="35" rx="1.5" fill="none" stroke="currentColor" stroke-width=".8"/><path d="M22 13l6.5 13L22 39l-6.5-13z" fill="none" stroke="currentColor" stroke-width="1"/><path d="M22 18v-4M20 16h4" stroke="currentColor" stroke-width="1.1"/><path d="M22 22l3 4-3 4-3-4z" fill="var(--carmim)"/><path d="M11.5 8.5l3 3M32.5 8.5l-3 3M11.5 43.5l3-3M32.5 43.5l-3-3" stroke="currentColor" stroke-width=".8"/></g></svg>',
  };
  GL.presente = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 17h26v18H7z" fill="var(--gl-miolo)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 12h30v5H5z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M20 12v23" stroke="currentColor" stroke-width="2"/><path d="M20 12c-3-6-10-7-10-3 0 3 6 3 10 3zM20 12c3-6 10-7 10-3 0 3-6 3-10 3z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  // o que entrou de verdade: a carta pelo nome; PP que não coube no Estágio não aparece como ganho
  SIS.ganhou = (r, de) => r.recompensa.icone === 'pp' && r.aplicado.pp === 0 ? `${de}: <strong>${r.recompensa.rotulo}</strong>. Seu Estágio já está no limite: desta vez nada coube.` : `${de}: <strong>${r.carta ? r.carta.nome : r.recompensa.rotulo}</strong>${r.carta ? ` (${r.recompensa.rotulo})` : ''}`;
  SIS.GL = GL; SIS.ciclo = ciclo; SIS.TIPO_CK = TIPO;   // o Calendário usa o mesmo ciclo e os mesmos glifos
  const F = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span>';
  const linha = (cx, r1, r2, n, k, cada, l2, op) => { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, l = i % cada ? k : l2; s += `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cx + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * (r1 - l)).toFixed(1)}" y2="${(cx + Math.sin(a) * (r1 - l)).toFixed(1)}" stroke-opacity="${op}"/>` } return s };
  // cada anel que gira é um <svg> próprio: o navegador só move a camada, sem redesenhar
  const camadas = (cls, vb, partes, fixo, extra = '') => partes.map(([k, g]) => `<svg class="${cls} ${k}" viewBox="0 0 ${vb} ${vb}" aria-hidden="true"><g fill="none" stroke="currentColor">${g}</g></svg>`).join('') + `<svg class="${cls} fixo" viewBox="0 0 ${vb} ${vb}" aria-hidden="true"><g fill="none" stroke="currentColor">${fixo}</g>${extra}</svg>`;
  // o fundo "Jarvis": anéis de HUD, grade no chão e leituras do Sistema
  const hud = () => `<div class="hud">${camadas('hc', 1000, [
    ['g1', '<circle cx="500" cy="500" r="420" stroke-opacity=".12" stroke-width="18" stroke-dasharray="2 10"/><circle cx="500" cy="500" r="440" stroke-opacity=".18"/>'],
    ['g2', '<circle cx="500" cy="500" r="360" stroke-opacity=".22" stroke-dasharray="120 40 8 40"/><circle cx="500" cy="500" r="346" stroke-opacity=".1" stroke-width="6" stroke-dasharray="60 300"/>'],
    ['g3', '<circle cx="500" cy="500" r="290" stroke-opacity=".16" stroke-dasharray="1 5"/><path d="M500 190A310 310 0 0 1 810 500" stroke-opacity=".35" stroke-width="2"/><path d="M500 810A310 310 0 0 1 190 500" stroke-opacity=".35" stroke-width="2"/>'],
  ], linha(500, 470, 0, 72, 6, 6, 16, .25))}</div>`;
  // os mesmos anéis em miniatura, em volta de cada ícone
  const an = `<span class="anelhud">${camadas('ac', 200, [
    ['a1', '<circle cx="100" cy="100" r="94" stroke-opacity=".25" stroke-width="5" stroke-dasharray="1.5 5"/><circle cx="100" cy="100" r="98" stroke-opacity=".35"/>'],
    ['a2', '<circle cx="100" cy="100" r="84" stroke-opacity=".45" stroke-dasharray="40 14 3 14"/>'],
    ['a3', '<path d="M100 22A78 78 0 0 1 178 100" stroke-opacity=".75" stroke-width="1.6"/><path d="M100 178A78 78 0 0 1 22 100" stroke-opacity=".75" stroke-width="1.6"/>'],
  ], linha(100, 72, 0, 48, 3, 4, 7, .4))}</span>`;
  // o círculo da entrada: anéis de HUD + um anel de filigrana (o mesmo desenho das cantoneiras)
  function circulo() {
    let gemas = ''; [0, 90, 180, 270].forEach(d => { const a = (d - 90) * Math.PI / 180, x = 200 + Math.cos(a) * 196, y = 200 + Math.sin(a) * 196; gemas += `<path d="M${x.toFixed(1)} ${(y - 8).toFixed(1)}l6 8-6 8-6-8z" fill="currentColor" fill-opacity=".9"/>` });
    let fil = '<circle cx="200" cy="200" r="178" stroke-width="1"/><circle cx="200" cy="200" r="160" stroke-width="1"/>'; for (let k = 0; k < 16; k++) fil += `<g transform="rotate(${k * 22.5} 200 200)"><path d="M200 22c-10 0-22 4-30 10-6 4-6 11 0 12 5 1 8-3 6-6M200 22c10 0 22 4 30 10 6 4 6 11 0 12-5 1-8-3-6-6" stroke-width="1.4"/><path d="M170 32c-6 3-12 4-18 3M230 32c6 3 12 4 18 3" stroke-width=".9"/><path d="M200 25l4 5-4 5-4-5z" fill="currentColor" fill-opacity=".85" stroke="none"/></g>`;
    return camadas('icn', 400, [
      ['i1', '<circle cx="200" cy="200" r="196" stroke-opacity=".3"/><circle cx="200" cy="200" r="188" stroke-opacity=".2" stroke-width="8" stroke-dasharray="1.5 7"/>'],
      ['i2', '<circle cx="200" cy="200" r="166" stroke-opacity=".5" stroke-dasharray="90 26 6 26"/><circle cx="200" cy="200" r="156" stroke-opacity=".18" stroke-width="5" stroke-dasharray="40 200"/>'],
      ['i3', '<path d="M200 70A130 130 0 0 1 330 200" stroke-opacity=".9" stroke-width="2.4"/><path d="M200 330A130 130 0 0 1 70 200" stroke-opacity=".9" stroke-width="2.4"/>'],
      ['i4', `<g stroke-opacity=".55" transform="translate(200 200) scale(.66) translate(-200 -200)">${fil}</g>`],
    ], linha(200, 146, 0, 96, 4, 8, 11, .45), gemas);
  }
  const ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  let votou = -1, votouSig = null;   // a inscrição feita aqui mesmo: a festa termina antes de a convocação se repintar
  let pintei = -1;   // o dia marcado aqui mesmo: a tela já se repintou e não precisa se refazer
  SIS.telas.inicio = {
    assina() { const d = PONTE.d, c = ciclo(); return JSON.stringify([d.nome, d.cartas, d.arcano, d.fragmentos, d.naoLidas, d.galo, d.travas, d.temporada, d.anuncios, c && [c.CK, c.HOJE, c.marcado && pintei !== c.HOJE], !c && d.calErro, votou === d.votosEm ? votouSig : (v => v && [v.id, v.insc, v.ini, v.st, v.eu, !!v.grupo])(SIS.VOTO.aberto())]) },
    montar(el) {
      const D = PONTE.d, C = ciclo(), CK = C ? C.CK : [], HOJE = C ? C.HOJE : 0, N = CK.length, msgs = D.naoLidas, pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
      const marcado = !!C && C.marcado, TP = D.temporada, LADO = TP && TP.lado, cfT = LADO ? { companhia: 'Companhia', ordem: 'Ordem' }[LADO] : TP && !TP.encerrada ? 'Escolha um lado' : TP ? 'Encerrada' : 'Em breve';
      const TELAS = [
        ['status', 'Status', 'Virtudes e potencial'],
        ['cartas', 'Cartas', D.cartas ? `${D.cartas} na coleção` : 'Nenhuma ainda'],
        ['arcanos', 'Arcanos', D.arcano ? `${EST.arcanoNome} · Estágio ${ROM[D.arcano.estagio] || D.arcano.estagio}` : 'Os vinte e dois'],
        ['poco', 'Poço', 'Moedas e balde'],
        D.galo ? ['casa', 'Casa', 'Galo na porta', 'q'] : ['casa', 'Casa', 'Confecção e Pacotes'],
        ['mensagens', 'Mensagens', msgs ? pl(msgs, 'nova', 'novas') : 'Conversas', msgs ? 'n' : ''],
      ];
      const ck = `
  <div class="lado-e ck" id="pgLado">
    <h2 class="sel"><span>Check-in diário</span><i>Dia ${HOJE + 1} de ${N}</i></h2>
    <ol class="dias" aria-label="Ciclo de ${N} dias">${CK.map((c, k) => { const feito = k < HOJE || (k === HOJE && marcado); return `<li class="${feito ? 'feito' : k === HOJE ? 'hoje' : ''}${k === N - 1 ? ' grande' : ''}"${k === HOJE ? ' aria-current="date"' : ''}><span class="so-leitor">${c[0]}: ${c[1]}${feito ? ', resgatado' : k === HOJE ? ', hoje' : ''}</span><small aria-hidden="true">${c[0]}</small><span class="gl" aria-hidden="true">${GL[c[2]]}</span><span class="pr" aria-hidden="true">${c[1]}</span>${feito ? '<b class="ok" aria-hidden="true">✓</b>' : ''}</li>` }).join('')}</ol>
    <div class="seq" aria-hidden="true"><span>Sequência</span><i>${CK.map((c, k) => `<b class="${k < HOJE || (k === HOJE && marcado) ? 'ok' : k === HOJE ? 'hj' : ''}"></b>`).join('')}</i><span class="n">${HOJE + (marcado ? 1 : 0)}/${N}</span></div>
    <button class="bt sim" id="ckMarca"${marcado ? ' aria-disabled="true"' : ''}><span>${marcado ? 'Presença marcada' : 'Marcar presença'}</span></button>
    <a class="ver-caso" href="#calendario">Abrir o Calendário<span aria-hidden="true"> ›</span></a>
  </div>`;
      const semCk = `
  <div class="lado-e ck" id="pgLado">
    <h2 class="sel"><span>Check-in diário</span></h2>
    <p class="ck-fora" role="status">${D.calendario ? D.calendario.motivo : D.calErro ? 'O Calendário não respondeu.' : 'Abrindo o Calendário…'}</p>
    ${!D.calendario && D.calErro ? '<button class="bt" id="ckDeNovo"><span>Tentar de novo</span></button>' : ''}
  </div>`;
      // um Deadly Vote aberto ocupa o lugar do check-in e continua ali depois da inscrição, até terminar; a presença de hoje fica a um toque
      const VT = SIS.VOTO, DV = VT.aberto(), ja = !!DV && VT.dentro(DV), sessao = !!DV && DV.st === 'em-progresso', SUB = !DV ? '' : sessao ? `${VT.registro(DV)} · em sessão` : ja ? VT.registro(DV) : 'Inscrições abertas', nSl = DV && DV.vagas !== null ? Math.min(DV.vagas, 24) : 0, onSl = DV && nSl ? (DV.vagas <= 24 ? DV.insc : Math.round(DV.insc / DV.vagas * 24)) : 0;
      const dv = DV && `
  <div class="lado-e devo" id="pgLado">
    <h2 class="sel"><span>${sessao ? 'Em sessão' : 'Convocação'}</span><i>Deadly Vote</i></h2>
    <div class="cartaz">
      <div class="cod">${VT.num(DV.n)}</div>
      <div class="tit">${DV.tit}</div>
      <div class="sub">${SUB}</div>
      <div class="cont" role="timer"><span class="so-leitor" id="cF"></span><b id="cH" aria-hidden="true"></b><i aria-hidden="true">:</i><b id="cM" aria-hidden="true"></b><i aria-hidden="true">:</i><b id="cS" aria-hidden="true"></b></div>
      <div class="cont-k" id="cK" aria-hidden="true"></div>
    </div>
    <dl class="fic"><div><dt>Inscritos</dt><dd id="dvN">${DV.insc}${DV.vagas !== null ? `/${DV.vagas}` : ''}</dd></div><div><dt>Peso</dt><dd>${DV.peso ?? 'Livre'}</dd></div><div><dt>Início</dt><dd>${VT.quando(DV.ini, false).split(' ')[1]}</dd></div></dl>
    ${nSl ? `<div class="vagas" aria-hidden="true"><span>Ocupadas</span><i>${Array.from({ length: nSl }, (_, k) => `<b class="${k < onSl ? 'ok' : ''}${DV.eu === 'aceita' && k === onSl - 1 ? ' eu' : ''}"></b>`).join('')}</i><span class="n">${DV.insc}/${DV.vagas}</span></div>` : ''}
    ${!ja ? `<button class="bt sim" id="dvInsc"><span>${VT.acaoDe(DV)}</span></button>` : sessao && DV.eu === 'aceita' && DV.grupo ? `<a class="bt sim" href="${DV.grupo}" target="_blank" rel="noopener noreferrer"><span>Entrar no grupo</span></a>` : '<a class="bt sim" href="#votos"><span>Abrir o caso</span></a>'}
    ${!ja || sessao && DV.eu === 'aceita' && DV.grupo ? '<a class="ver-caso" href="#votos">Abrir o caso<span aria-hidden="true"> ›</span></a>' : ''}${C && !marcado ? '<a class="ver-caso pres" href="#calendario">Presença de hoje pendente<span aria-hidden="true"> ›</span></a>' : ''}
  </div>`;
      let limpaCel = null;
      el.innerHTML = `
<div class="fundo-hud" aria-hidden="true"><div class="chao"></div>${hud()}<ul class="leit l1">${D.galo ? '<li>CASA ▸ VISITA NA PORTA</li>' : ''}${msgs ? `<li>MENSAGENS ▸ ${msgs} ${msgs === 1 ? 'NOVA' : 'NOVAS'}</li>` : ''}${DV ? `<li>DEADLY VOTE ▸ ${VT.num(DV.n)} ${sessao ? 'EM SESSÃO' : ja ? VT.registro(DV).toUpperCase() : 'ABERTO'}</li>` : ''}${C && !marcado ? `<li>CHECK-IN ▸ DIA ${HOJE + 1} DE ${N}</li>` : ''}</ul><ul class="leit l2">${D.cartas ? `<li>CARTAS ▸ ${D.cartas}</li>` : ''}${D.arcano ? `<li>ARCANO ▸ ${EST.arcanoNome.toUpperCase()} ${ROM[D.arcano.estagio] || D.arcano.estagio}</li>` : ''}${EST.fragmentos ? `<li>FRAGMENTOS ▸ ${EST.fragmentos}</li>` : ''}</ul><i class="scan"></i></div>
<section class="holo sis-janela" aria-label="Painel do Sistema">${F}
  <div class="abas" role="tablist" aria-label="Páginas do painel"><button role="tab" id="abaNav" aria-controls="pgNav" aria-selected="true">Navegação</button><button role="tab" id="abaLado" aria-controls="pgLado" aria-selected="false" tabindex="-1">${DV ? sessao ? 'Em sessão' : ja ? 'Convocação' : 'Convocação<b class="ponto-a" aria-hidden="true"></b><span class="so-leitor">, inscrições abertas</span>' : 'Check-in'}${!DV && C && !marcado ? '<b class="ponto-a" aria-hidden="true"></b><span class="so-leitor">, presença pendente</span>' : ''}</button></div>
  <div class="trilho">
  ${DV ? dv : C ? ck : semCk}
  <nav class="nav" id="pgNav" aria-labelledby="navT" data-aba="abaNav">
    <h2 id="navT" class="sel nav-t"><span>Navegação</span><i>${TELAS.length} telas${(n => n ? ` · ${pl(n, 'aviso', 'avisos')}` : '')(TELAS.filter(x => x[3]).length)}</i></h2>
    <ul>${TELAS.map(x => `<li class="${x[3] === 'q' ? 'quente' : ''}"><a href="#${x[0]}" data-som-passa aria-label="${x[1]}: ${x[2]}"><span class="medw">${an}<span class="med">${ICONE[x[0]] || ''}</span>${x[3] ? '<b class="ponto" aria-hidden="true"></b>' : ''}</span><span class="rot" aria-hidden="true">${x[1]}</span><small aria-hidden="true">${x[2]}</small></a></li>`).join('')}</ul>
    <div class="nav-evs com"><a class="nav-ev${LADO ? ' ' + LADO : ''}" href="#conflito" data-som-passa aria-label="Conflito: ${cfT}"><img src="/v3/img-conflito/brasao-${LADO || 'companhia'}-p.webp" alt=""><span>Conflito<small>${cfT}</small></span>${LADO ? '' : '<img src="/v3/img-conflito/brasao-ordem-p.webp" alt="">'}</a><a class="nav-ev rk" href="#ranking" data-som-passa><svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="f" d="M16 2.6l7.4 4.2v8.4L16 19.4l-7.4-4.2V6.8z"/><path d="M16 2.6l7.4 4.2v8.4L16 19.4l-7.4-4.2V6.8z"/><path class="o" d="M16 5.6l4.8 2.7v5.4L16 16.4l-4.8-2.7V8.3z"/><path class="g" d="M16 7.8l1.9 3.2L16 14.2 14.1 11z"/><path d="M5.4 9c-2 5.6.4 11.6 6.2 14.2M26.6 9c2 5.6-.4 11.6-6.2 14.2"/><path class="o" d="M4.9 13.2l-2.7-1.6M5.7 17l-3.1-.5M8 20.4l-2.9 1M27.1 13.2l2.7-1.6M26.3 17l3.1-.5M24 20.4l2.9 1"/><path class="f" d="M11.4 25h9.2l1.8 4.4H9.6z"/><path d="M16 19.6V25M11.4 25h9.2l1.8 4.4H9.6z"/></svg><span>Ranking<small>da Temporada</small></span></a><button type="button" class="nav-ev" id="inTudo" data-som-passa aria-haspopup="dialog" aria-label="Todas as telas">${ICONE.grade}</button></div>
  </nav>
  </div>
  <div class="pontos" aria-hidden="true"><i></i><i></i></div>
</section>
<details class="creditos"><summary>Créditos dos sons</summary>Kenney (CC0) · Hi-Tech Button Pack (CC0) · PM Sci-Fi Confirm (OGA-BY 4.0) · shimmer (CC-BY 3.0)</details>`;
      document.body.classList.add('sem-menu');
      // celular: navegação e check-in são duas páginas lado a lado (deslizar ou tocar na aba)
      const tr = el.querySelector('.trilho'), abas = [...el.querySelectorAll('.abas [role=tab]')], pgs = [el.querySelector('#pgNav'), el.querySelector('#pgLado')], pts = [...el.querySelectorAll('.pontos i')];
      const marcaAba = k => { if (celular.matches) el._pg = k; const perde = pgs.some((g, n) => n !== k && g.contains(document.activeElement)); abas.forEach((a, n) => { a.setAttribute('aria-selected', n === k); a.tabIndex = n === k ? 0 : -1 }); pts.forEach((p, n) => p.classList.toggle('on', n === k)); pgs.forEach((g, n) => { if (celular.matches) g.inert = n !== k; else g.inert = false }); if (perde && celular.matches) abas[k].focus({ preventScroll: true }) };
      const celular = matchMedia('(max-width:760px),(min-width:560px) and (max-height:520px) and (orientation:landscape),(max-width:900px) and (orientation:portrait)');
      const vaiPg = (k, suave = true) => { tr.scrollTo({ left: pgs[k].offsetLeft - tr.offsetLeft, behavior: suave && !SIS.calmo.matches ? 'smooth' : 'auto' }); marcaAba(k) };
      abas.forEach((a, k) => { a.onclick = () => { SOM.tocar('troca', .6); vaiPg(k) }; a.onkeydown = e => { const n = { ArrowRight: 1 - k, ArrowLeft: 1 - k, ArrowDown: 1 - k, ArrowUp: 1 - k, Home: 0, End: 1 }[e.key]; if (n === undefined) return; e.preventDefault(); vaiPg(n); abas[n].focus() } });
      let qs = null; tr.addEventListener('scroll', () => { cancelAnimationFrame(qs); qs = requestAnimationFrame(() => { if (!celular.matches) return; const k = Math.round(tr.scrollLeft / tr.clientWidth); if (abas[k] && abas[k].getAttribute('aria-selected') !== 'true') marcaAba(k) }) }, { passive: true });
      const papeis = () => { const c = celular.matches, tl = el.querySelector('.abas'); c ? tl.setAttribute('role', 'tablist') : tl.removeAttribute('role'); c && getComputedStyle(tl).flexDirection === 'column' ? tl.setAttribute('aria-orientation', 'vertical') : tl.removeAttribute('aria-orientation'); pgs.forEach((g, n) => { if (c) { g.setAttribute('role', 'tabpanel'); g.setAttribute('aria-labelledby', abas[n].id) } else { g.removeAttribute('role'); g.setAttribute('aria-labelledby', n ? (g.querySelector('h2').id ||= 'ladoT') : 'navT') } }) };
      const ajusta = () => papeis() || marcaAba(celular.matches ? Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)) : 0);
      celular.addEventListener('change', ajusta); limpaCel = () => celular.removeEventListener('change', ajusta); if (el._pg && celular.matches) tr.scrollTo({ left: pgs[el._pg].offsetLeft - tr.offsetLeft, behavior: 'instant' }); ajusta();   // a tela se refez: fica na mesma página
      const soltaAnu = SIS.faixaAnuncios?.(el);
      el.querySelector('#inTudo').onclick = e => { SOM.tocar('toque'); DESK.painel(e.currentTarget) };
      el.querySelector('#ckDeNovo')?.addEventListener('click', e => SIS.deNovo(e.currentTarget));
      // check-in: quem marca é o servidor; a festa só acontece depois do sim dele
      const bm = el.querySelector('#ckMarca'); let indo = false;
      if (bm) bm.onclick = async () => {
        if (indo) return; if (bm.getAttribute('aria-disabled') === 'true') return SIS.toast('A presença de hoje já foi marcada. Volte amanhã.');
        indo = SIS.segura = true; bm.setAttribute('aria-busy', 'true'); bm.querySelector('span').textContent = 'Marcando…';
        const r = await PONTE.checkin({ tipo: 'diario' }); indo = false; setTimeout(() => { SIS.segura = false }, 1600); if (!el.isConnected || !bm.isConnected) { if (r.ok) SIS.toast(SIS.ganhou(r, 'Check-in de hoje')); return } bm.removeAttribute('aria-busy');
        if (!r.ok) { bm.querySelector('span').textContent = 'Marcar presença'; SOM.tocar('erro', .5); return SIS.falha(r.erro) }
        const li = el.querySelectorAll('.dias li')[HOJE], q = li.getBoundingClientRect();
        pintei = HOJE; SOM.tocar('premio'); if (q.width) SIS.estoura(q.left + q.width / 2, q.top + q.height / 2, 34);
        li.classList.remove('hoje'); li.classList.add('feito', 'agora'); const sq = el.querySelectorAll('.seq b')[HOJE]; sq.className = 'ok'; el.querySelector('.seq .n').textContent = `${HOJE + 1}/${N}`; if (!li.querySelector('b.ok')) li.insertAdjacentHTML('beforeend', '<b class="ok" aria-hidden="true">✓</b>'); li.querySelector('.so-leitor').textContent = `${CK[HOJE][0]}: ${PONTE.cru(CK[HOJE][1])}, resgatado`;
        bm.setAttribute('aria-disabled', 'true'); bm.querySelector('span').textContent = 'Presença marcada'; el.querySelector('.ponto-a')?.remove(); el.querySelector('#abaLado .so-leitor')?.remove();
        SIS.toast(SIS.ganhou(r, `Check-in do ${CK[HOJE][0]}`));
      };
      const limpa = [() => limpaCel && limpaCel(), () => soltaAnu && soltaAnu()];
      // convocação: a contagem até o início e a inscrição (com peso máximo, a escolha das cartas abre na tela do caso)
      const bi = el.querySelector('#dvInsc');
      if (DV) {
        const $ = s => el.querySelector(s); let falado = '', formaK = '';
        const passo = () => { const falta = Math.round((DV.ini - Date.now()) / 1000), s = Math.max(0, sessao ? -falta : falta), P = VT.partes(s), t = sessao ? `Em sessão há ${VT.fala(s)}` : falta <= 0 ? 'O Dealer já vai abrir' : `Começa em ${VT.fala(s)}`, k = P.map(x => `<span>${x[1]}</span>`).join(''); ['#cH', '#cM', '#cS'].forEach((q, n) => { $(q).textContent = String(P[n][0]).padStart(2, '0') }); if (k !== formaK) { formaK = k; $('#cK').innerHTML = k } if (t !== falado) { falado = t; $('#cF').textContent = t } const sb = sessao ? `${SUB} há` : falta <= 0 ? 'O Dealer já vai abrir' : `${SUB} · começa em`; if ($('.cartaz .sub').textContent !== sb) $('.cartaz .sub').textContent = sb };
        const tic = setInterval(() => { if (!document.hidden) passo() }, 1000); passo(); limpa.push(() => clearInterval(tic));
        if (bi) bi.onclick = async () => {
          if (indo || bi.getAttribute('aria-disabled') === 'true') return;
          if (DV.peso !== null) { SOM.tocar('toque'); SIS.pedeVoto = DV.id; SIS.irFoco(); return SIS.ir('votos') }
          votouSig = [DV.id, DV.insc, DV.ini]; indo = SIS.segura = true; bi.setAttribute('aria-busy', 'true'); bi.querySelector('span').textContent = 'Enviando…';
          const r = await PONTE.voto({ acao: 'join', id: DV.id, leva: null }); indo = false; setTimeout(() => { SIS.segura = false; votou = -1; SIS.refaz() }, r.ok ? 2600 : 0); bi.removeAttribute('aria-busy');
          if (!r.ok) { bi.querySelector('span').textContent = VT.acaoDe(DV); SOM.tocar('erro', .6); return SIS.falha(r.erro) }
          votou = PONTE.d.votosEm; SOM.tocar('confirma'); SIS.toast(`${DV.adm === 'aprovacao' ? 'Pedido enviado' : 'Inscrição feita'}: <strong>${VT.num(DV.n)} · ${DV.tit}</strong>`); if (!bi.isConnected) return;
          const q = bi.getBoundingClientRect(); if (q.width) SIS.estoura(q.left + q.width / 2, q.top + q.height / 2, 30);
          bi.setAttribute('aria-disabled', 'true'); bi.querySelector('span').textContent = DV.adm === 'aprovacao' ? 'Pedido enviado' : 'Inscrição feita'; el.querySelector('.ponto-a')?.remove(); el.querySelector('#abaLado .so-leitor')?.remove();
          const sl = el.querySelectorAll('.vagas b')[onSl]; if (sl) sl.className = 'ok eu'; const n = DV.insc + 1; $('#dvN').textContent = DV.vagas !== null ? `${n}/${DV.vagas}` : n; const vn = $('.vagas .n'); if (vn) vn.textContent = `${n}/${DV.vagas}`;
        };
      }
      // a entrada: só na primeira vez da sessão (depois do login)
      let tm = null, tm2 = null, tm3 = null;
      const semAviso = Q.has('semaviso');
      const depoisDeAbrir = atraso => { if (!el.isConnected) return; if (SIS.pedeAviso) { SIS.pedeAviso = false; tm = setTimeout(mostraAviso, 450) } else if (D.galo && !avisoVisto && !semAviso) tm = setTimeout(mostraAviso, SIS.calmo.matches ? 600 : atraso) };
      if (ss('devo-sis-comecou') !== '1' && !Q.has('semintro')) {
        const it = document.createElement('div'); it.className = 'intro';
        it.innerHTML = `<div class="anel-i">${circulo()}<button class="nucleo-i" id="comecar"><span><i class="cruz" aria-hidden="true"></i><b>Começar</b><small>Sistema pronto</small></span></button><p class="boas">${EST.nome}</p></div>`;
        el.classList.add('antes'); el.append(it);
        el.querySelector('.holo').inert = true; el.querySelector('.creditos').inert = true;
        SOM.aquece('comeca'); const bc = it.querySelector('#comecar'); bc.addEventListener('pointerdown', () => SOM.prepara('comeca')); requestAnimationFrame(() => bc.focus({ preventScroll: true }));
        bc.onclick = () => {
          if (it.classList.contains('sai')) return;
          ss('devo-sis-comecou', '1'); SOM.tocar('comeca'); it.classList.add('sai');
          tm2 = setTimeout(() => { el.classList.remove('antes'); el.querySelector('.holo').inert = false }, SIS.calmo.matches ? 0 : 380);
          tm3 = setTimeout(() => { it.remove(); el.querySelector('.creditos').inert = false; const h = matchMedia('(max-width:760px),(min-width:560px) and (max-height:520px) and (orientation:landscape),(max-width:900px) and (orientation:portrait)').matches ? el.querySelector('.holo') : el.querySelector('.lado-e h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); depoisDeAbrir(1400) }, SIS.calmo.matches ? 200 : 900);
        };
      } else depoisDeAbrir(1450);
      const sino = () => { if (el.classList.contains('antes')) SIS.pedeAviso = true; else mostraAviso() }; document.addEventListener('sino', sino);
      return () => { clearTimeout(tm); clearTimeout(tm2); clearTimeout(tm3); limpa.forEach(f => f()); document.removeEventListener('sino', sino); document.body.classList.remove('sem-menu'); document.querySelector('.veu')?.remove() };
    }
  };

  // pedir o Calendário de novo: o botão volta se ele continuar sem responder
  SIS.deNovo = async b => {
    if (b.getAttribute('aria-disabled') === 'true') return; SOM.tocar('toque'); b.setAttribute('aria-disabled', 'true');
    if (await PONTE.recarrega('calendario') || !b.isConnected) return; b.removeAttribute('aria-disabled'); SOM.tocar('erro', .5); SIS.falha('O Calendário não respondeu. Tente de novo.');
  };

  // naCasa: o jogador vai entrar na Casa com o Galo ainda na porta; o convite volta e deixa entrar sem atender (naCasa = o que abre)
  PONTE.convite = entra => mostraAviso(entra);
  function mostraAviso(naCasa) {
    if (!PONTE.d.galo || document.querySelector('.veu') || !naCasa && !document.querySelector('.t-inicio')) return false; avisoVisto = true; ss('devo-sis-aviso', '1');
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<section class="jan aviso aviso-visita sis-janela" role="alertdialog" aria-modal="true" aria-labelledby="avT" aria-describedby="avD" hidden>
  <span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span>
  <header class="cab"><span class="ex" aria-hidden="true">${ICONE.sino}</span>Aviso do Sistema<span class="num">Visita</span></header>
  <div class="corpo">
    <h2 id="avT" class="so-leitor">Visita</h2>
    <div class="quem-av"><span class="sis-orbe" aria-hidden="true"><span class="cx"><img src="rostos/galo-120.webp" srcset="rostos/galo-180.webp 1.5x" alt="" width="60" height="60"></span></span><p class="grande" id="avD">O <b>Galo</b> bateu à porta&nbsp;da&nbsp;Casa.</p></div>
    <div class="sis-div" aria-hidden="true"></div>
    <div class="linha"><span>Missão</span><strong>Receber a visita</strong></div>
    <div class="botoes"><button class="bt" id="avDepois"><span>${naCasa ? 'Entrar na Casa' : 'Depois'}</span></button><button class="bt sim" id="avAtender"><span>Atender</span></button></div>
  </div></section>`;
    document.body.append(v);
    const anterior = document.activeElement !== document.body ? document.activeElement : (document.querySelector('.t-inicio li.quente a') || document.querySelector('.t-inicio .nav a')); const j = v.querySelector('.jan'); j.tabIndex = -1; SIS.abrir(j, 'aviso', true);
    j.focus({ preventScroll: true }); const abertoEm = performance.now(), cedo = () => performance.now() - abertoEm < 450;
    setTimeout(() => { if (v.isConnected && !fechando) v.querySelector('#avDepois').focus({ preventScroll: true }) }, 450);
    let fechando = false;
    const fecha = depois => { if (fechando) return; fechando = true; solta(); SIS.fechar(j, () => { v.remove(); anterior && anterior.focus && anterior.focus({ preventScroll: true }); depois && depois() }) };
    const adia = () => fecha(() => SIS.toast('A visita ficou para <strong>depois</strong>.')), solta = SIS.camada(adia);
    v.querySelector('#avDepois').onclick = () => !cedo() && (naCasa ? fecha(naCasa) : adia());
    v.querySelector('#avAtender').onclick = e => { if (fechando || cedo()) return; const r = e.currentTarget.getBoundingClientRect(); SOM.tocar('confirma'); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 40); SIS.toast('Missão aceita: <strong>Receber a visita</strong>'); fecha(() => PONTE.galo()) };
    v.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || cedo())) { e.preventDefault(); return } if (e.key === 'Escape' && !cedo()) { e.preventDefault(); adia() } if (e.key === 'Tab') { const b = [...v.querySelectorAll('button')]; const i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus() } });
    v.addEventListener('click', e => { if (e.target === v && !cedo()) adia() });   // tocar fora sempre adia, também no convite da Casa
    return true;
  }
})();

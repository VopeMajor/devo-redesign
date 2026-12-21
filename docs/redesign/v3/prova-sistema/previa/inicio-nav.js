/* PRÉVIA (não é a tela): Início como um painel holográfico de navegação com o perfil do jogador. */
(function () {
  const { ICONE, EST } = SIS;
  const el = document.querySelector('.miolo .tela'); if (!el) return;
  el.classList.add('pv-nav'); document.body.classList.add('pv-sem-menu');
  const F = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span>';
  // fundo "Jarvis": anéis de HUD, grade em perspectiva e leituras
  let h = '<svg class="hud" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="var(--fio)">';
  h += '<g class="g1"><circle cx="500" cy="500" r="420" stroke-opacity=".12" stroke-width="18" stroke-dasharray="2 10"/><circle cx="500" cy="500" r="440" stroke-opacity=".18"/></g>';
  h += '<g class="g2"><circle cx="500" cy="500" r="360" stroke-opacity=".22" stroke-dasharray="120 40 8 40"/><circle cx="500" cy="500" r="346" stroke-opacity=".1" stroke-width="6" stroke-dasharray="60 300"/></g>';
  h += '<g class="g3"><circle cx="500" cy="500" r="290" stroke-opacity=".16" stroke-dasharray="1 5"/><path d="M500 190A310 310 0 0 1 810 500" stroke-opacity=".35" stroke-width="2"/><path d="M500 810A310 310 0 0 1 190 500" stroke-opacity=".35" stroke-width="2"/></g>';
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, l = i % 6 ? 6 : 16; h += `<line x1="${500 + Math.cos(a) * 470}" y1="${500 + Math.sin(a) * 470}" x2="${500 + Math.cos(a) * (470 - l)}" y2="${500 + Math.sin(a) * (470 - l)}" stroke-opacity=".25"/>` }
  h += '</g></svg>';
  let an = '<svg class="anelhud" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor">';
  an += '<g class="a1"><circle cx="100" cy="100" r="94" stroke-opacity=".25" stroke-width="5" stroke-dasharray="1.5 5"/><circle cx="100" cy="100" r="98" stroke-opacity=".35"/></g>';
  an += '<g class="a2"><circle cx="100" cy="100" r="84" stroke-opacity=".45" stroke-dasharray="40 14 3 14"/></g>';
  an += '<g class="a3"><path d="M100 22A78 78 0 0 1 178 100" stroke-opacity=".75" stroke-width="1.6"/><path d="M100 178A78 78 0 0 1 22 100" stroke-opacity=".75" stroke-width="1.6"/></g>';
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, l = i % 4 ? 3 : 7; an += `<line x1="${(100 + Math.cos(a) * 72).toFixed(1)}" y1="${(100 + Math.sin(a) * 72).toFixed(1)}" x2="${(100 + Math.cos(a) * (72 - l)).toFixed(1)}" y2="${(100 + Math.sin(a) * (72 - l)).toFixed(1)}" stroke-opacity=".4"/>` }
  an += '</g></svg>';
  const leit = ['SIS.NUCLEO ▸ ONLINE', 'PULSO 12:40 · ESTÁVEL', 'CASA ▸ VISITA NA PORTA', 'POÇO ▸ 3 GIROS', 'ARCANO ▸ FORÇA II', 'SINC 99.7%'];
  const TELAS = [
    ['status', 'Status', 'Ficha do jogador'],
    ['cartas', 'Cartas', '8 na coleção'],
    ['arcanos', 'Arcanos', 'Força · Estágio II'],
    ['poco', 'Poço', `${EST.giros} giros grátis`, 'n'],
    ['casa', 'Casa', 'O Galo na porta', 'q'],
    ['mensagens', 'Mensagens', '3 novas', 'n'],
  ];
  const t = `${String(Math.floor(EST.tempoMin / 60)).padStart(2, '0')}h${String(EST.tempoMin % 60).padStart(2, '0')}`, f = EST.tempoMin / EST.tempoMax;
  // coluna da esquerda: o Devo aberto (quando há) ou o check-in diário
  const devo = new URLSearchParams(location.search).get('pv') === 'devo';
  const CK = [['Dia 01', '50 PP', 'pp'], ['Dia 02', '75 PP', 'pp'], ['Dia 03', '+2 Fragmentos Arcanos', 'frag'], ['Dia 04', '+2 Horas', 'hora'], ['Dia 05', '+5 Dracmas Comuns', 'dra'], ['Dia 06', '+2 Dracmas Incomuns', 'dra2'], ['Dia 07', 'Carta Incomum', 'carta']];
  const HOJE = 3;
  const GL = {
    pp: '<svg viewBox="0 0 32 32"><path d="M16 3l3.6 8.4L28 13l-6.4 5.8L23.4 28 16 23.6 8.6 28l1.8-9.2L4 13l8.4-1.6z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.5"/></svg>',
    frag: '<svg viewBox="0 0 32 32"><path d="M16 2l8 10-8 18-8-18z" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width="1.5"/><path d="M8 12h16M16 2v28" stroke="currentColor" stroke-width=".8"/></svg>',
    hora: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.5"/><path d="M16 8v8l6 4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    dra: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.5"/><circle cx="16" cy="16" r="7" fill="none" stroke="currentColor"/><path d="M16 11v10M13 14h6" stroke="currentColor"/></svg>',
    dra2: '<svg viewBox="0 0 32 32"><circle cx="13" cy="18" r="9" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.4"/><circle cx="19" cy="13" r="9" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width="1.4"/></svg>',
    carta: '<svg viewBox="0 0 32 32"><rect x="7" y="4" width="18" height="24" rx="2" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.5"/><path d="M16 10l4 6-4 6-4-6z" fill="var(--carmim)"/></svg>',
  };
  const esq = () => devo ? `
  <div class="lado-e devo">
    <div class="sel"><span>Convocação</span><i>Deadly Vote</i></div>
    <div class="cartaz">
      <div class="cod">DV-0518</div>
      <div class="tit">Helena Varga</div>
      <div class="sub">Inscrições abertas</div>
      <div class="cont"><b>05</b><i>:</i><b>42</b><i>:</i><b>17</b></div>
      <div class="cont-k"><span>h</span><span>min</span><span>s</span></div>
    </div>
    <dl class="fic"><div><dt>Inscritos</dt><dd>7/12</dd></div><div><dt>Peso máx.</dt><dd>20</dd></div><div><dt>Início</dt><dd>22/12</dd></div></dl>
    <button class="bt sim">Inscrever-se</button>
  </div>` : `
  <div class="lado-e ck">
    <div class="sel"><span>Check-in diário</span><i>Dia ${HOJE + 1} de 7</i></div>
    <ol class="dias">${CK.map((c, k) => `<li class="${k < HOJE ? 'feito' : k === HOJE ? 'hoje' : ''} ${k === 6 ? 'grande' : ''}"><small>${c[0]}</small><span class="gl">${GL[c[2]]}</span><span class="pr">${c[1]}</span>${k < HOJE ? '<b class="ok">✓</b>' : ''}</li>`).join('')}</ol>
    <button class="bt sim">Marcar presença</button>
  </div>`;
  el.innerHTML = `
<div class="fundo-hud" aria-hidden="true"><div class="chao"></div>${h}<ul class="leit l1">${leit.slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul><ul class="leit l2">${leit.slice(3).map(x => `<li>${x}</li>`).join('')}</ul><i class="scan"></i></div>
<section class="holo sis-janela" aria-label="Navegação do Sistema">${F}
  ${esq()}
  <div class="nav">
    <h2>Navegação</h2>
    <ul>${TELAS.map(x => `<li class="${x[3] === 'q' ? 'quente' : ''}"><a href="#${x[0]}"><span class="medw">${an}<span class="med">${ICONE[x[0]] || ''}</span>${x[3] ? `<b class="ponto"></b>` : ''}</span><span class="rot">${x[1]}</span><small>${x[2]}</small></a></li>`).join('')}</ul>
  </div>
  <div class="tmp"><span class="k">Tempo</span><span class="barra-t"><i style="width:${(f * 100).toFixed(1)}%"></i></span><span class="v">${t}<small> / ${EST.tempoMax / 60}h</small></span></div>
</section>`;
})();
// entrada depois do login: o círculo do Sistema com "Começar"; ao tocar, ele se abre no painel
(function () {
  const tela = document.querySelector('.pv-nav'); if (!tela || new URLSearchParams(location.search).has('semintro')) return;
  let g = '<svg viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="var(--fio)">';
  g += '<g class="i1"><circle cx="200" cy="200" r="196" stroke-opacity=".3"/><circle cx="200" cy="200" r="188" stroke-opacity=".2" stroke-width="8" stroke-dasharray="1.5 7"/></g>';
  g += '<g class="i2"><circle cx="200" cy="200" r="166" stroke-opacity=".5" stroke-dasharray="90 26 6 26"/><circle cx="200" cy="200" r="156" stroke-opacity=".18" stroke-width="5" stroke-dasharray="40 200"/></g>';
  g += '<g class="i3"><path d="M200 70A130 130 0 0 1 330 200" stroke-opacity=".9" stroke-width="2.4"/><path d="M200 330A130 130 0 0 1 70 200" stroke-opacity=".9" stroke-width="2.4"/></g>';
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, l = i % 8 ? 4 : 11; g += `<line x1="${(200 + Math.cos(a) * 146).toFixed(1)}" y1="${(200 + Math.sin(a) * 146).toFixed(1)}" x2="${(200 + Math.cos(a) * (146 - l)).toFixed(1)}" y2="${(200 + Math.sin(a) * (146 - l)).toFixed(1)}" stroke-opacity=".45"/>` }
  g += '</g>';
  [0, 90, 180, 270].forEach(d => { const a = (d - 90) * Math.PI / 180, x = 200 + Math.cos(a) * 196, y = 200 + Math.sin(a) * 196; g += `<path d="M${x.toFixed(1)} ${(y - 8).toFixed(1)}l6 8-6 8-6-8z" fill="var(--carmim)"/>` });
  g += '</svg>';
  const it = document.createElement('div'); it.className = 'intro';
  it.innerHTML = `<div class="anel-i">${g}<button class="nucleo-i" aria-label="Começar"><span><b>Começar</b><small>Sistema pronto</small></span></button><p class="boas">${SIS.EST.nome}</p></div>`;
  tela.classList.add('antes'); tela.append(it);
  const abre = () => { SIS.SOM && SIS.SOM.tocar && SIS.SOM.tocar('confirma'); it.classList.add('sai'); setTimeout(() => tela.classList.remove('antes'), 380); setTimeout(() => it.remove(), 900) };
  it.querySelector('button').onclick = abre; window.PV_ABRE = abre;
})();
// a barra de cima mostra o ícone padrão até o jogador escolher a foto
(function () { const r = document.querySelector('.barra .eu .rosto'); if (r) r.innerHTML = '<svg viewBox="0 0 120 120" style="width:64%;height:64%;position:absolute;left:18%;bottom:6%" aria-hidden="true"><circle cx="60" cy="44" r="22" fill="var(--fio)"/><path d="M14 120c0-28 20-46 46-46s46 18 46 46z" fill="var(--fio)" opacity=".8"/></svg>' })();

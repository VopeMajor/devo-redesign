/* Sala de Trocas · a ala das portas: o corredor com as oito portas, o protocolo, a mesa às cegas, o canal e a revelação.
   O andamento é o do jogo (components/devo/os/use-devo-engine.ts: quem senta, o que diz, quando aceita, quando foge); aqui só
   se mostra o que ele conta (PONTE.d.salas e PONTE.d.mesaT) e se pede: entrar, pôr a carta, falar, aceitar, sair.
   A carta do outro só vem na revelação. Sair desta tela não desfaz a troca: ao voltar, a mesa está como ficou. */
(function () {
  const { SOM, ICONE } = SIS, K = PONTE.cat, POR = {}, RN = K.raridades, indexa = () => K.cartas.forEach(c => POR[c.id] = c); indexa(); PONTE.aoCat.push(indexa);
  const MINI = id => `/images/cartas/${id}/arte-256.webp`;
  const PROTOCOLO = K.trocas.protocolo, FRASES = K.trocas.frases;
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const LEGENDA = { livre: ['Livre', 'Mesa vazia'], ocupada: ['Ocupada', 'Negociando'], sua: ['Sua sala', 'Sua carta espera'], trancada: ['Trancada', 'Sem cartas'] };
  const carta = id => POR[id] || null;
  const LUZ = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>`;
  const ORN = (window.SIS_ORN && SIS_ORN.alerta) || '';

  /* ---------- desenhos ---------- */
  // moldura da porta: arco de ferro rebitado, pedra-chave em filigrana, argolas; cadeado na trancada, plaqueta na ocupada
  const rebites = (() => { let s = ''; for (let k = 0; k <= 12; k++) { const a = Math.PI * (1 - k / 12), x = 50 + Math.cos(a) * 41, y = 44 - Math.sin(a) * 37; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5"/>` } for (let y = 56; y <= 132; y += 12) s += `<circle cx="9" cy="${y}" r="1.5"/><circle cx="91" cy="${y}" r="1.5"/>`; return s })();
  const ARCO = st => `<svg class="arco" viewBox="0 0 100 143" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>
<linearGradient id="trAco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8f7f5"/><stop offset=".35" stop-color="#a7a5a1"/><stop offset=".6" stop-color="#57544f"/><stop offset="1" stop-color="#d2d1cf"/></linearGradient>
<linearGradient id="trAro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#888681"/></linearGradient></defs>
<path d="M4 141V44A46 40 0 0 1 96 44V141" fill="none" stroke="url(#trAco)" stroke-width="6"/>
<path d="M10.5 141V45A39.5 34 0 0 1 89.5 45V141" fill="none" stroke="#121215" stroke-opacity=".55" stroke-width="1.2"/>
<path d="M1.2 141V44A48.8 42.6 0 0 1 98.8 44V141" fill="none" stroke="#ecebe9" stroke-opacity=".35" stroke-width=".8"/>
<g fill="url(#trAro)" stroke="#333236" stroke-width=".5">${rebites}</g>
<g><path d="M50 1.5l9 4.5-2 11H43l-2-11z" fill="url(#trAco)" stroke="#242428" stroke-width=".8"/><path d="M41 6c-6-1-10 2-12 6 4-2 8-2 11 0M59 6c6-1 10 2 12 6-4-2-8-2-11 0" fill="none" stroke="url(#trAco)" stroke-width="1.4" stroke-linecap="round"/><path d="M50 6l3 4.5-3 4.5-3-4.5z" class="gema"/></g>
<g fill="none" stroke="url(#trAro)" stroke-width="1.8"><circle cx="43" cy="82" r="4.2"/><circle cx="57" cy="82" r="4.2"/><path d="M43 77.8v-3M57 77.8v-3" stroke-width="2.4"/></g>
${st === 'trancada' ? `<g><path d="M14 74c12 7 60 7 72 0M14 92c12-7 60-7 72 0" fill="none" stroke="#b5b3b0" stroke-width="2.2" stroke-dasharray="4 2.2"/><rect x="41" y="79" width="18" height="15" rx="2" fill="url(#trAco)" stroke="#242428" stroke-width=".8"/><path d="M44.5 79v-4.5a5.5 5.5 0 0 1 11 0V79" fill="none" stroke="url(#trAco)" stroke-width="2.4"/><circle cx="50" cy="85" r="1.6" fill="#242428"/><path d="M50 85.5v4" stroke="#242428" stroke-width="1.4" stroke-linecap="round"/></g>` : ''}
${st === 'ocupada' ? `<g><rect x="22" y="98" width="56" height="16" rx="1.5" fill="#1a0a12" stroke="#d0203f" stroke-width="1"/><text class="em-uso" x="50" y="109.6" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1.2" fill="#ffb3c0">EM USO</text></g>` : ''}</svg>`;
  // o verso da carta: borda dupla gravada, cantos em filigrana, roseta guilhochê e a gema carmim lapidada
  const roseta = (() => { let s = ''; for (let k = 0; k < 12; k++) s += `<ellipse cx="45" cy="68" rx="25" ry="9" transform="rotate(${k * 15} 45 68)"/>`; return s })();
  const canto = 'M9 22C9 14 14 9 22 9M9 16c3 0 5-2 5-5M13 26c0-6 3-9 9-9M16 9c0 3 2 5 5 5';
  const VERSO = `<svg class="verso" viewBox="0 0 90 136" aria-hidden="true" focusable="false"><defs>
<linearGradient id="trV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#464342"/><stop offset=".5" stop-color="#17171b"/><stop offset="1" stop-color="#313035"/></linearGradient>
<linearGradient id="trB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8f7f5"/><stop offset=".4" stop-color="#9a9894"/><stop offset=".7" stop-color="#4b4947"/><stop offset="1" stop-color="#dcdbd9"/></linearGradient>
<radialGradient id="trG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd0d8"/><stop offset=".35" stop-color="#ff5c7a"/><stop offset=".7" stop-color="#c0163a"/><stop offset="1" stop-color="#5a0618"/></radialGradient>
<pattern id="trL" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H6M0 0V6" stroke="#ccc3b4" stroke-opacity=".1" stroke-width=".6"/></pattern></defs>
<rect x="1" y="1" width="88" height="134" rx="6" fill="url(#trV)" stroke="url(#trB)" stroke-width="2.4"/>
<rect x="5" y="5" width="80" height="126" rx="3.5" fill="url(#trL)" stroke="url(#trB)" stroke-width=".9"/>
<rect x="7.5" y="7.5" width="75" height="121" rx="2.5" fill="none" stroke="#e2e1de" stroke-opacity=".35" stroke-width=".5" stroke-dasharray="1.2 1.6"/>
<g fill="none" stroke="url(#trB)" stroke-width="1" stroke-linecap="round"><path d="${canto}"/><path d="${canto}" transform="matrix(-1 0 0 1 90 0)"/><path d="${canto}" transform="matrix(1 0 0 -1 0 136)"/><path d="${canto}" transform="matrix(-1 0 0 -1 90 136)"/></g>
<g fill="none" stroke="#e1d6c2" stroke-opacity=".28" stroke-width=".45">${roseta}</g>
<circle cx="45" cy="68" r="27" fill="none" stroke="url(#trB)" stroke-width="1"/><circle cx="45" cy="68" r="23.5" fill="none" stroke="#e2e1de" stroke-opacity=".4" stroke-width=".5"/>
<path d="M45 22v-8M45 114v8" stroke="url(#trB)" stroke-width="1.2"/><path d="M45 11l2.4 3-2.4 3-2.4-3zM45 119l2.4 3-2.4 3-2.4-3z" fill="url(#trB)"/>
<path d="M45 49l12 19-12 19-12-19z" fill="#121215" stroke="url(#trB)" stroke-width="1.6"/>
<path d="M45 53l9 15-9 15-9-15z" fill="url(#trG)"/><path d="M45 53l9 15H36z" fill="#fff" fill-opacity=".18"/><path d="M45 53l-4 15 4 15M45 53l4 15-4 15" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".5"/>
<path d="M40 60l3 4" stroke="#fff" stroke-opacity=".85" stroke-width="1.2" stroke-linecap="round"/></svg>`;
  const face = c => `<span class="frente" style="--rc:var(--rd-${c.r})"><img src="${MINI(c.id)}" alt="" width="160" height="311" decoding="async"><span class="fn">${c.n}</span><span class="fr">${RN[c.r]}</span></span>`;

  // as portas mudam sozinhas a cada poucos segundos: a tela troca só a que mudou, sem se refazer
  let presas = {};   // cópias de cada carta que estão no Salão das Máscaras
  SIS.telas.trocas = {
    assina: () => '',
    montar(el) {
      const T = []; const depois = (f, ms) => { const t = setTimeout(f, ms); T.push(t); return t };
      const calmo = () => SIS.calmo.matches, cel = matchMedia('(max-width:760px)');
      const tem = () => PONTE.d.colecao.filter(x => POR[x.id]), livresDe = x => x.n - Math.min(x.n, presas[x.id] || 0);
      const pode = () => tem().some(x => livresDe(x) > 0);
      const tituloN = document.querySelector('#tituloN'), tituloOrig = 'A ala das portas';
      let PG = null, sala = null, solta = null, abrindo = false, pagC = 0, vivo = true;
      const limpa = () => { T.forEach(clearTimeout); T.length = 0; PG && PG.solta(); PG = null; solta && solta(); solta = null; SIS.calaAviso = null };
      const h1 = () => el.insertAdjacentHTML('afterbegin', `<h1 class="so-leitor" tabindex="-1">Sala de Trocas · A ala das portas</h1>`);
      // avisos para o leitor de tela que valem nas duas páginas (no celular, a página escondida fica inerte)
      const anuncia = t => { const a = el.querySelector('#trAnuncia'); if (!a) return; a.textContent = ''; requestAnimationFrame(() => a.textContent = t) };
      const naPagina = k => !cel.matches || el.querySelectorAll('.pg-abas button')[k]?.getAttribute('aria-selected') === 'true';
      const marcaAba = (k, txt) => { const ab = el.querySelectorAll('.pg-abas button')[k]; if (ab && !naPagina(k) && !ab.querySelector('.pg-aviso')) ab.insertAdjacentHTML('beforeend', `<b class="pg-aviso" aria-hidden="true"></b><span class="so-leitor">, ${txt}</span>`) };
      el.addEventListener('click', e => { const ab = e.target.closest('.pg-abas button'); if (ab) { ab.querySelector('.pg-aviso')?.remove(); ab.querySelector('.so-leitor')?.remove() } });
      const treme = n => { if (!n) return; n.classList.remove('treme'); void n.offsetWidth; n.classList.add('treme'); setTimeout(() => n.classList.remove('treme'), 700) };

      /* ---------------- o corredor ---------------- */
      const estadoDe = (s, tranca) => tranca && s === 'livre' ? 'trancada' : s;
      const portaHtml = (n, st) => `<span class="folha p${[1, 3, 2, 1, 2, 1, 3, 2][n - 1] || 1}" aria-hidden="true"><span class="luz-dentro"></span><span class="m e"></span><span class="m d"></span><span class="bat"></span><span class="placa">${ROM[n]}</span><span class="fresta"></span></span>
      <span class="leg" aria-hidden="true"><b>${LEGENDA[st][0]}</b><small>${LEGENDA[st][1]}</small></span>`;
      const vestePorta = (b, n, st) => { b.dataset.s = st; b.setAttribute('aria-label', `Sala ${ROM[n]}, ${LEGENDA[st][0]}: ${LEGENDA[st][1]}`); st === 'livre' || st === 'sua' ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true'); b.innerHTML = portaHtml(n, st) };
      const contaHtml = tranca => { const S = PONTE.d.salas, L = S.filter(x => x.s === 'livre').length, O = S.filter(x => x.s === 'ocupada').length; return tranca ? `<b>0</b> de ${S.length} portas abertas<span class="sep" aria-hidden="true"> · </span><span class="oc">sem cartas</span>` : `<b>${L}</b> de ${S.length} ${L === 1 ? 'sala livre' : 'salas livres'}<span class="sep" aria-hidden="true"> · </span><span class="oc">${O} ${O === 1 ? 'ocupada' : 'ocupadas'}</span>` };
      const avisoHtml = tranca => tranca ? `${ICONE.cadeado}<span><b>Nenhuma porta abre para você.</b> Sem cartas, sem troca. ${tem().length ? 'As suas estão no Salão das Máscaras e não vão à mesa.' : 'Consiga uma carta e volte ao corredor.'}</span>` : '';
      function corredor(voltaDe) {
        limpa(); sala = null; if (tituloN) tituloN.textContent = tituloOrig; const tranca = !pode(), S = PONTE.d.salas;
        el.innerHTML = `
<section class="corredor sis-janela" id="trCor" aria-labelledby="trT">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><span>Corredor B · Andar 3</span></header>
  <div class="corpo">
    <div class="topo-c"><h2 id="trT">Sala de Trocas</h2><p class="conta" id="trConta">${contaHtml(tranca)}</p></div>
    <ol class="regua" id="trRegua" aria-hidden="true">${S.map(x => `<li data-s="${estadoDe(x.s, tranca)}"><i></i><span>${ROM[x.n]}</span></li>`).join('')}</ol>
    <p class="aviso-tr" id="trAv" role="note"${tranca ? '' : ' hidden'}>${avisoHtml(tranca)}</p>
    <ul class="portas">${S.map(x => `<li><button type="button" class="porta" id="trP${x.n}" data-n="${x.n}"></button></li>`).join('')}</ul>
    <p class="dica-c" id="trDica" aria-live="polite">${tranca ? '' : 'Escolha uma porta acesa.'}</p>
  </div>
</section>
<section class="protocolo sis-janela" id="trPro" aria-labelledby="trP">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><h2 id="trP">Protocolo</h2></header>
  <div class="corpo">
    <ol class="regras">${PROTOCOLO.map((r, k) => `<li><span class="rn" aria-hidden="true">${ROM[k + 1]}</span><span>${r}</span></li>`).join('')}</ol>
    <div class="pe-pro"><div class="sis-div" aria-hidden="true"></div>
    <figure class="herdeiro"><blockquote>“Uma troca às cegas é um teste de caráter.”</blockquote><figcaption>— Herdeiro</figcaption></figure></div>
  </div>
</section>`;
        h1(); el.querySelectorAll('.porta').forEach((b, k) => vestePorta(b, S[k].n, estadoDe(S[k].s, tranca)));
        PG = SIS.paginas(el, [[el.querySelector('#trCor'), 'Portas'], [el.querySelector('#trPro'), 'Protocolo']]);
        const mira = f => { const r = f.getBoundingClientRect(), t = el.getBoundingClientRect(); el.style.setProperty('--ox', (r.left + r.width / 2 - t.left) + 'px'); el.style.setProperty('--oy', (r.top + r.height / 2 - t.top) + 'px') };
        el.querySelectorAll('.porta').forEach(b => b.addEventListener('click', () => {
          const st = b.dataset.s, n = +b.dataset.n, dica = el.querySelector('#trDica'); if (abrindo) return;
          if (st !== 'livre' && st !== 'sua') { SOM.tocar('erro', .5); treme(b); dica.textContent = st === 'ocupada' ? `Sala ${ROM[n]}: dois estranhos já estão à mesa.` : 'Sem cartas, sem troca.'; return }
          abrindo = true; el.classList.add('abrindo'); b.classList.add('abre'); SOM.tocar('abre', .8); mira(b.querySelector('.folha')); PONTE.troca({ acao: 'entra', n });
          depois(() => el.classList.add('entrando'), calmo() ? 0 : 380);
          depois(() => { abrindo = false; el.classList.remove('abrindo', 'entrando'); PONTE.d.mesaT ? entra(true) : ouve() }, calmo() ? 30 : 560);
        }));
        const pt = voltaDe && el.querySelector(`#trP${voltaDe}`); if (pt) { if (!calmo()) { mira(pt.querySelector('.folha')); el.classList.add('saindo'); depois(() => el.classList.remove('saindo'), 260) } SIS.desdobra(el); pt.focus({ preventScroll: true }) }
      }
      // só a porta que mudou se veste de novo (o foco fica nela)
      function portas() {
        const tranca = !pode(), S = PONTE.d.salas; let mudou = false;
        S.forEach((x, k) => { const b = el.querySelector(`#trP${x.n}`), st = estadoDe(x.s, tranca); if (!b || b.dataset.s === st) return; mudou = true; vestePorta(b, x.n, st); el.querySelectorAll('#trRegua li')[k].dataset.s = st; b.classList.remove('mudou'); void b.offsetWidth; b.classList.add('mudou') });
        const A = el.querySelector('#trAv'), h = avisoHtml(tranca); if (A.hidden === tranca || (tranca && A._h !== h)) { A.hidden = !tranca; A.innerHTML = A._h = h; el.querySelector('#trDica').textContent = tranca ? '' : 'Escolha uma porta acesa.'; mudou = true; PG.encaixa() }
        if (mudou) el.querySelector('#trConta').innerHTML = contaHtml(tranca);
      }

      /* ---------------- a sala ---------------- */
      function entra(nova) {
        limpa(); const m = PONTE.d.mesaT, n = m.n; pagC = 0;
        sala = { n, fase: m.fase, minha: carta(m.minha), dele: carta(m.dele), parceiro: m.parceiro, eu: m.eu, ele: m.ele, virou: ['revela', 'feita'].includes(m.fase), fugiu: m.motivo === 'partner-left', lidas: 0, falas: 0 };
        SIS.calaAviso = a => a.app === 'trocas' || a.app === 'cartas';   // quem está na mesa já vê quem sentou e o que recebeu
        /* o voltar do aparelho sai da sala; ir a outra tela pelo menu não desfaz a troca */ const arma = () => { solta = SIS.camada(() => { solta = null; if (location.hash && location.hash !== '#trocas') return; sala.fase === 'revela' || (sala.eu && sala.ele && sala.fase === 'negocia') ? arma() : sai() }) }; arma();
        if (tituloN) tituloN.textContent = `Sala ${ROM[n]} · a mesa às cegas`;
        el.innerHTML = `
<section class="mesa-j sis-janela" id="trMesa" aria-labelledby="trS">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><h2 id="trS" tabindex="-1">Sala ${ROM[n]} · Corredor B</h2></header>
  <div class="corpo">
    <div class="regra-casa" role="note"><span class="rk">Regra da casa</span><b>Mesma raridade</b><i>Às cegas até a revelação.</i></div>
    <div class="mesa" id="trTab">
      <div class="lugar ele" id="trEle"><p class="quem"><small>Negociante do Sistema</small><b id="trEleN">Vazio</b><span class="st" id="trEleSt"></span></p><div class="slot" id="trSlotEle"></div></div>
      <div class="meio" aria-hidden="true"><i></i><b class="gm"></b><i></i></div>
      <div class="lugar eu" id="trEu"><div class="slot" id="trSlotEu"></div><p class="quem"><small>Seu espaço</small><b>Você</b><span class="st" id="trEuSt"></span></p></div>
      <div class="revela" id="trRev" aria-hidden="true"><span>Revelação</span></div>
    </div>
    <p class="estado-s" id="trEst" tabindex="-1" aria-live="polite"></p>
    <div class="acoes" id="trAc"></div>
  </div>
</section>
<section class="canal sis-janela" id="trCanal" aria-labelledby="trC">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><h2 id="trC">Canal da sala</h2></header>
  <div class="corpo">
    <p class="cst" id="trCst"><i aria-hidden="true"></i><span>Esperando alguém</span></p>
    <div class="msgs-c"><ol class="msgs" id="trMsgs" role="log" aria-relevant="additions" aria-label="Conversa da sala"></ol>
      <div class="vazio-c" id="trVz"><svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="trCa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8f7f5"/><stop offset=".45" stop-color="#9a9894"/><stop offset=".75" stop-color="#4b4947"/><stop offset="1" stop-color="#dcdbd9"/></linearGradient></defs><g fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width=".5"><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(0 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(15 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(30 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(45 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(60 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(75 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(90 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(105 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(120 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(135 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(150 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(165 48 48)"/></g><circle cx="48" cy="48" r="45" fill="none" stroke="url(#trCa)" stroke-width="2"/><circle cx="48" cy="48" r="41" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width=".6" stroke-dasharray="1.5 2.5"/><circle cx="48" cy="48" r="29" fill="rgba(11,11,13,.55)" stroke="url(#trCa)" stroke-width="1.2"/><path d="M37 63V40c0-7 5-12 11-12s11 5 11 12v23" fill="none" stroke="url(#trCa)" stroke-width="3" stroke-linecap="round"/><path d="M41 41c0-4 3-7 7-7s7 3 7 7v8H41z" fill="url(#trCa)" fill-opacity=".35"/><rect x="34" y="49" width="28" height="5" rx="1" fill="url(#trCa)"/><path d="M38 54v10M58 54v10" stroke="url(#trCa)" stroke-width="2.6" stroke-linecap="round"/><path d="M48 1.5l3 4.5-3 4.5-3-4.5z" fill="var(--carmim)"/><path d="M48 85.5l3 4.5-3 4.5-3-4.5z" fill="var(--carmim)"/></svg><p>O canal abre quando alguém se sentar.</p></div>
      <p class="dig" id="trDig" aria-hidden="true"><small id="trDigN"></small><span><i class="pontos"><b></b><b></b><b></b></i></span></p></div>
    <div class="frases" role="group" aria-label="Frases prontas">${FRASES.map(f => `<button type="button" class="fr-b">${f}</button>`).join('')}</div>
    <form class="digita" id="trForm"><label for="trIn" class="so-leitor">Mensagem</label><input id="trIn" type="text" maxlength="120" autocomplete="off" placeholder="Escreva no canal…"><button type="submit" class="env" aria-label="Enviar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10l14-6-5 14-2.4-5.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.6 12.4L17 4" stroke="currentColor" stroke-width="1.4"/></svg></button></form>
  </div>
</section>
<p class="so-leitor" id="trAnuncia" role="status"></p>`;
        h1();
        PG = SIS.paginas(el, [[el.querySelector('#trMesa'), 'Mesa'], [el.querySelector('#trCanal'), 'Canal']]);
        el.querySelectorAll('.fr-b').forEach(b => b.addEventListener('click', () => diz(b.textContent)));
        el.querySelector('#trForm').addEventListener('submit', e => { e.preventDefault(); const i = el.querySelector('#trIn'); const t = i.value.trim(); if (!t) return; i.value = ''; diz(t) });
        SIS.desdobra(el);
        pinta(); const jaSentou = sala.parceiro && !['escolhe', 'espera'].includes(sala.fase); if (jaSentou) poeMsg({ de: 'sis', t: `${sala.parceiro} sentou à mesa e pôs uma carta virada.`, quieto: true });
        conversa(true); if (sala.ele && !sala.fugiu) poeMsg({ de: 'sis', t: `${sala.parceiro} aceitou a troca.`, quieto: true }); digitando(m.dig);
        if (nova) (el.querySelector('.minhas button:not([aria-disabled])') || el.querySelector('#trS')).focus({ preventScroll: true });
      }

      const sentou = () => sala.parceiro && !sala.fugiu && !['espera', 'escolhe', 'vazia'].includes(sala.fase);
      function pintaSlots() {
        const se = el.querySelector('#trSlotEle'), su = el.querySelector('#trSlotEu');
        // a frente só serve ao giro; a carta inteira fica fora do leitor de tela (o resultado é dito em texto)
        const c = (x, nova) => `<span class="carta${sala.virou ? ' virada' : ''}${nova ? ' desliza' : ''}" aria-hidden="true"><span class="gira">${VERSO}${x ? face(x) : ''}</span></span>`;
        se.innerHTML = sentou() ? c(sala.dele) : `<span class="vazio">${sala.fase === 'espera' ? '<i class="pontos" aria-hidden="true"><b></b><b></b><b></b></i>Esperando um negociante' : sala.fugiu ? 'Cadeira vazia' : ''}</span>`;
        su.innerHTML = sala.minha ? c(sala.minha, sala.fase === 'espera' && !su.dataset.pos) : `<span class="vazio">${sala.fase === 'escolhe' ? 'Escolha abaixo' : ''}</span>`;
        if (sala.minha) su.dataset.pos = '1'; else delete su.dataset.pos;
        rotulos();
      }
      function rotulos() {
        const ha = sentou();
        el.querySelector('#trEleN').textContent = sala.fugiu ? 'Saiu da sala' : ha ? sala.parceiro : 'Vazio';
        el.querySelector('#trEle').classList.toggle('sentou', !!ha);
        const se = el.querySelector('#trEleSt'), su = el.querySelector('#trEuSt');
        se.textContent = sala.fugiu ? 'Fugiu' : !ha ? '' : sala.virou ? 'Revelada' : sala.ele ? 'Aceitou' : (PONTE.d.mesaT && PONTE.d.mesaT.humor) || 'Indeciso';
        se.dataset.ok = sala.ele && !sala.fugiu ? '1' : '';
        su.textContent = sala.fase === 'feita' ? 'Entregue' : sala.eu ? 'Aceitou' : sala.minha ? sala.minha.n.replace(' do Xadrez', '').replace(' de Papelão', '') : '';
        su.dataset.ok = sala.eu ? '1' : '';
      }

      // repinta a fase; slots:false mantém as cartas no lugar (para o giro da revelação acontecer de verdade)
      function pinta(o = {}) {
        const ativo = document.activeElement;
        const tinhaFoco = ativo && ['#trAc', '.digita', '.frases'].some(s => el.querySelector(s)?.contains(ativo)), idAtivo = tinhaFoco && ativo.id;
        if (o.slots !== false) pintaSlots(); else rotulos();
        const est = el.querySelector('#trEst'), ac = el.querySelector('#trAc');
        const f = sala.fase; el.querySelector('#trMesa').dataset.fase = f;
        const dele = sala.dele;
        const novo = {
          escolhe: 'Escolha uma carta para o seu espaço. Cartas no Salão das Máscaras não vão à mesa.',
          espera: `Sua carta está na mesa, virada para baixo${sala.minha ? `: ${sala.minha.n}` : ''}. Passos no corredor…`,
          negocia: sala.eu && sala.ele ? 'Os dois aceitaram. As cartas vão virar.' : sala.eu ? 'Você aceitou. Falta o outro. Até lá, ainda dá para abandonar.' : 'Se os dois aceitarem, as cartas viram. Troca confirmada não se desfaz.',
          revela: 'As duas cartas viram ao mesmo tempo.',
          feita: dele ? `Troca feita. Você recebeu ${dele.n}, ${RN[dele.r]}.` : '',
          vazia: sala.fugiu ? 'O negociante foi embora antes de aceitar. Sua carta voltou para você.' : 'Troca cancelada. Sua carta voltou para você.',
        }[f];
        if (est.textContent !== novo) est.textContent = novo;
        if (f === 'escolhe') {
          // as que podem ir à mesa primeiro; das mais raras às mais comuns; seis por vez (quatro no celular baixo)
          const ORDEM = Object.keys(RN), cs = tem().map(x => ({ ...POR[x.id], q: x.n, livres: livresDe(x) })).sort((a, b) => !a.livres - !b.livres || ORDEM.indexOf(b.r) - ORDEM.indexOf(a.r)), POR_C = cel.matches && innerHeight < 780 ? 4 : 6, tot = Math.max(1, Math.ceil(cs.length / POR_C)); pagC = Math.min(pagC, tot - 1);
          ac.innerHTML = `<div class="topo-cs"><p class="rot-cs" id="trCsR">Escolha uma carta</p>${tot > 1 ? `<div class="dv-pg" id="trCsP"><button type="button" data-d="-1" aria-label="Cartas anteriores" aria-disabled="${pagC === 0}">${ICONE.voltar}</button><span aria-live="polite"><span class="so-leitor">Página </span>${pagC + 1} / ${tot}</span><button type="button" data-d="1" aria-label="Próximas cartas" aria-disabled="${pagC === tot - 1}">${ICONE.seta}</button></div>` : ''}</div>${cs.length ? `<ul class="minhas" aria-labelledby="trCsR">${cs.slice(pagC * POR_C, pagC * POR_C + POR_C).map(c => { const presa = !c.livres, cp = c.q > 1 ? `, ${c.q} cópias` : ''; return `<li><button type="button" data-id="${c.id}" style="--rc:var(--r-${c.r})"${presa ? ' aria-disabled="true"' : ''} aria-label="${presa ? `${c.n}: no Salão das Máscaras, não vai à mesa` : `Colocar ${c.n} na mesa, ${RN[c.r]}${cp}`}"><span class="im"><img src="${MINI(c.id)}" alt="" width="160" height="311" decoding="async"></span><span class="cn">${c.n.replace(' do Xadrez', '').replace(' de Papelão', '')}</span><span class="cr">${presa ? 'No Salão' : RN[c.r]}</span>${c.q > 1 ? `<b class="cx" aria-hidden="true">×${c.q}</b>` : ''}${presa ? `<span class="cad" aria-hidden="true">${ICONE.cadeado}</span>` : ''}</button></li>` }).join('')}</ul>` : '<p class="sem-cs">Você não tem cartas para trocar.</p>'}
<div class="botoes"><button type="button" class="bt" id="trSair"><span>Sair da sala</span></button></div>`;
          ac.querySelectorAll('#trCsP button').forEach(b => b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .35); const d = b.dataset.d; pagC += +d; SOM.tocar('passa', .5); pinta({ slots: false }); el.querySelector(`#trCsP [data-d="${d}"]`)?.focus({ preventScroll: true }) }));
          ac.querySelectorAll('.minhas button').forEach(b => b.addEventListener('click', () => {
            if (b.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .5); treme(b.querySelector('.im')); est.textContent = 'Essa carta está no Salão das Máscaras e não vai à mesa.'; if (cel.matches) SIS.toast('Essa carta está no Salão das Máscaras.'); return }
            if (sala.pondo) return; sala.pondo = true; posEm = performance.now(); setTimeout(() => { if (sala) sala.pondo = false }, 600); PONTE.troca({ acao: 'poe', id: b.dataset.id });
          }));
        } else if ((f === 'espera' || f === 'negocia') && !(sala.eu && sala.ele)) {
          ac.innerHTML = `<div class="botoes"><button type="button" class="bt" id="trSair"><span>Abandonar</span></button>${f === 'negocia' && sala.eu ? '<p class="selo-ok" role="status" tabindex="-1"><i aria-hidden="true">✓</i>Troca aceita</p>' : `<button type="button" class="bt sim" id="trAceita"${f === 'espera' ? ' aria-disabled="true"' : ''}><span>Aceitar troca</span></button>`}</div>`;
        } else if (f === 'revela' || (f === 'negocia' && sala.eu && sala.ele)) {
          ac.innerHTML = '';
        } else if (f === 'feita' && dele) {
          ac.innerHTML = `<div class="recebeu" style="--rc:var(--r-${dele.r})" aria-hidden="true"><div><small>Você recebeu</small><strong>${dele.n}</strong><span class="rr"><i></i>${RN[dele.r]}</span></div><span class="carimbo-t"><svg viewBox="0 0 100 100"><defs><path id="trArc" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0"/></defs><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" stroke-width="1.4"/><text font-size="8.4" letter-spacing="2.2" fill="currentColor"><textPath href="#trArc">SALA DE TROCAS · DEVO · SEM VOLTA ·</textPath></text><text x="50" y="47" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1.4" fill="currentColor">TROCA</text><text x="50" y="58" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1.4" fill="currentColor">FINAL</text></svg></span></div>
<div class="botoes"><button type="button" class="bt sim" id="trVolta"><span>Voltar ao corredor</span></button></div>`;
          depois(() => SOM.tocar('acerto', .55), calmo() ? 0 : 560);
        } else if (f === 'vazia') {
          ac.innerHTML = `<div class="botoes"><button type="button" class="bt sim" id="trVolta"><span>Voltar ao corredor</span></button></div>`;
        }
        ac.querySelector('#trSair')?.addEventListener('click', sai);
        ac.querySelector('#trVolta')?.addEventListener('click', sai);
        ac.querySelector('#trAceita')?.addEventListener('click', e => { if (e.currentTarget.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .4); est.textContent = 'Ainda não há ninguém à mesa para aceitar.'; return } aceita() });
        // canal
        const abre = f === 'negocia' && !sala.fugiu && !(sala.eu && sala.ele);
        el.querySelectorAll('.fr-b, #trIn, .env').forEach(b => b.disabled = !abre);
        el.querySelector('#trCst span').textContent = abre ? 'Negociação aberta' : sala.parceiro && !['espera', 'escolhe'].includes(f) ? 'Canal fechado' : 'Esperando alguém';
        el.querySelector('#trCst').dataset.on = abre ? '1' : '';
        el.querySelector('#trIn').placeholder = abre ? 'Escreva no canal…' : 'Canal fechado';
        el.querySelector('#trVz').hidden = sala.falas > 0;
        // o foco nunca cai no vazio: vai para o próximo passo lógico
        if (tinhaFoco && (!el.contains(document.activeElement) || document.activeElement === document.body || document.activeElement.disabled)) {
          const mesmo = idAtivo && el.querySelector('#' + idAtivo);
          if (mesmo && !mesmo.disabled) { mesmo.focus({ preventScroll: true }); return }
          const alvo = { escolhe: '.minhas button:not([aria-disabled])', espera: '#trSair', negocia: sala.eu ? (sala.ele ? '#trEst' : '.selo-ok') : '#trSair', revela: '#trEst', feita: '#trVolta', vazia: '#trVolta' }[f];
          el.querySelector(alvo)?.focus({ preventScroll: true });
        }
      }

      /* ---------- canal: só acrescenta (o leitor de tela ouve só a mensagem nova) ---------- */
      function poeMsg(m) {
        const ol = el.querySelector('#trMsgs'); if (!ol) return;
        const perto = ol.scrollHeight - ol.scrollTop - ol.clientHeight < 60;
        const li = document.createElement('li');
        if (m.de === 'sis') { li.className = 'sis-msg'; li.innerHTML = m.t }
        else { li.className = m.de === 'eu' ? 'eu' : 'ele'; li.innerHTML = `<small>${m.de === 'eu' ? 'Você' : sala.parceiro}</small><p>${m.t}</p>` }
        li.classList.add('novo'); ol.append(li); sala.falas++;
        el.querySelector('#trVz').hidden = true;
        if (perto || m.de === 'eu') ol.scrollTop = ol.scrollHeight;
        if (m.de !== 'eu' && !naPagina(1) && !m.quieto) { marcaAba(1, 'com mensagem nova'); anuncia(PONTE.cru(m.de === 'sis' ? m.t : `${sala.parceiro}: ${m.t}`)) }
      }
      const digitando = on => { const D = el.querySelector('#trDig'); if (!D || D.classList.contains('on') === !!on) return; el.querySelector('#trDigN').innerHTML = sala.parceiro || ''; D.classList.toggle('on', !!on) };
      // o que ainda não estava na conversa
      const conversa = quieto => { const C = PONTE.d.mesaT.chat; C.slice(sala.lidas).forEach(m => { poeMsg({ ...m, quieto }); if (!quieto && m.de === 'ele') SOM.tocar('aviso', .3) }); sala.lidas = C.length };
      function diz(t) { if (!sala || sala.fase !== 'negocia' || (sala.eu && sala.ele)) return; SOM.tocar('toque', .5); PONTE.troca({ acao: 'diz', t }) }
      function aceita() { if (sala.eu) return; SOM.tocar('confirma', .8); PONTE.troca({ acao: 'aceita' }) }
      let posEm = -1e9;
      function sai(e) {
        if (e?.isTrusted && performance.now() - posEm < 450) return;   // o segundo toque da carta não tira ninguém da sala
        if (!sala || sala.fase === 'revela' || (sala.fase === 'negocia' && sala.eu && sala.ele)) return;
        SOM.tocar('fecha', .6); if (sala.minha && ['espera', 'negocia'].includes(sala.fase)) SIS.toast('Troca cancelada. Sua carta voltou para você.');
        const n = sala.n; PONTE.troca({ acao: 'sai' }); if (sala) corredor(n);
      }
      // as cartas viram: o motor do jogo leva 2,6 s da revelação à entrega; a página da Mesa vem para a frente
      function revela() {
        const jaNaMesa = !cel.matches || naPagina(0); if (!jaNaMesa) PG.vai(0); marcaAba(0, 'a revelação começou'); sala.virou = false; pinta(); el.querySelector('#trEst').focus({ preventScroll: true });
        const tab = el.querySelector('#trTab'), s = sala; depois(() => { tab.classList.add('revelando'); SOM.tocar('premio', .7) }, jaNaMesa || calmo() ? 0 : 340);
        depois(() => { tab.querySelectorAll('.carta').forEach(c => c.classList.add('virada')); SOM.tocar('baralho', .5) }, calmo() ? 0 : jaNaMesa ? 560 : 900);
        depois(() => { s.virou = true; if (sala === s) rotulos() }, calmo() ? 0 : 1520);
      }
      /* o jogo andou: mostra só a diferença */
      function ouve() {
        if (!vivo || abrindo) return; const m = PONTE.d.mesaT;
        if (!m) { if (sala) corredor(sala.n); else portas(); return }
        if (!sala || sala.n !== m.n) return entra();
        const de = sala.fase, eraEu = sala.eu, eraEle = sala.ele;
        Object.assign(sala, { fase: m.fase, minha: carta(m.minha) || sala.minha, dele: carta(m.dele), parceiro: m.parceiro, eu: m.eu, ele: m.ele, fugiu: m.motivo === 'partner-left' });
        if (de !== m.fase) {
          if (m.fase === 'espera') { SOM.tocar('baralho', .7); pinta() }
          else if (m.fase === 'negocia') { SOM.tocar('abre', .45, .85); pinta(); el.querySelector('#trEle').classList.add('chega'); poeMsg({ de: 'sis', t: `${sala.parceiro} sentou à mesa e pôs uma carta virada.` }) }
          else if (m.fase === 'revela') revela();
          else if (m.fase === 'feita') { const seguido = de === 'revela'; el.querySelector('#trTab').classList.remove('revelando'); sala.virou = true; pinta({ slots: !seguido }); if (naPagina(0)) el.querySelector('#trVolta')?.focus({ preventScroll: true }) }
          else if (m.fase === 'vazia') { conversa(); if (cel.matches && !naPagina(0)) PG.vai(0); SOM.tocar('erro', .6); digitando(false); pinta(); if (sala.fugiu) poeMsg({ de: 'sis', t: `${sala.parceiro} saiu da sala. Sua carta voltou para você.`, quieto: true }); marcaAba(0, 'o outro saiu') }
        } else if (m.fase === 'negocia' && (eraEu !== m.eu || eraEle !== m.ele)) {
          if (!eraEle && m.ele) { conversa(); SOM.tocar('confirma', .5); poeMsg({ de: 'sis', t: `${sala.parceiro} aceitou a troca.` }); if (!naPagina(1)) anuncia(PONTE.cru(`${sala.parceiro} aceitou a troca.${m.eu ? ' As cartas vão virar.' : ''}`)) }
          pinta({ slots: false }); if (!eraEu && m.eu) el.querySelector(m.ele ? '#trEst' : '.selo-ok')?.focus({ preventScroll: true });
        }
        conversa(); digitando(m.dig && m.fase === 'negocia');
        if (m.fase === 'negocia' && !m.ele && el.querySelector('#trEleSt').textContent !== m.humor) rotulos();   // o que se diz muda o humor dele
      }

      const confere = () => PONTE.busca('trocas').then(r => { if (!vivo || !r.ok) return; const era = JSON.stringify(presas); presas = r.d.presas; if (era === JSON.stringify(presas)) return; if (!sala) { if (!abrindo) portas() } else if (sala.fase === 'escolhe') pinta({ slots: false }) });
      confere(); const tm = setInterval(() => { if (!document.hidden) confere() }, 60000);
      document.addEventListener('ponte', ouve); document.addEventListener('ponte-volta', confere);
      const acabou = PONTE.d.mesaT && ['feita', 'vazia'].includes(PONTE.d.mesaT.fase); if (acabou) PONTE.troca({ acao: 'sai' });   // mesa que já acabou não reabre: volta ao corredor
      PONTE.d.mesaT && !acabou ? entra() : corredor();
      return () => { vivo = false; clearInterval(tm); document.removeEventListener('ponte', ouve); document.removeEventListener('ponte-volta', confere); limpa() };
    }
  };
})();

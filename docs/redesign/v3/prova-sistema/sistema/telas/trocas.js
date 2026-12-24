/* Sala de Trocas · a ala das portas. Funções do jogo (components/devo/apps/trocas-app.tsx + lib/devo/trade-rooms.ts):
   corredor com as salas (livre, ocupada, sua), portas trancadas sem cartas, protocolo literal, a mesa às cegas
   (mesma raridade), escolher a carta (presas no Salão não vão), esperar, negociar no canal (frases prontas),
   aceitar, as duas cartas viram juntas, "Você recebeu", sair antes devolve a carta, o outro pode fugir.
   Na prova: ?semcartas=1 tranca as portas; ?foge=1 faz o outro sair no meio da negociação. */
(function () {
  const { SOM, ICONE } = SIS;
  const q = new URLSearchParams(location.search);
  const MINI = id => `../img/cartas-128/${id}.webp`;
  const RN = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', ultra_rara: 'Ultra rara', lendaria: 'Lendária' };
  // texto literal do jogo (lib/devo/trade-rooms.ts)
  const PROTOCOLO = [
    'Escolha uma sala livre e coloque uma carta no SEU ESPAÇO.',
    'Outro jogador entra e coloca uma carta de mesma raridade no espaço dele. Nenhum dos dois vê a carta do outro.',
    'Negociem pelo canal da sala. Promessas não valem nada.',
    'Se ambos aceitarem, as cartas são reveladas e vão direto para os inventários. Sem devoluções.',
    'Se alguém sair antes de os dois aceitarem, cada carta volta ao seu dono.',
    'Cartas entregues ao Salão das Máscaras não vão à mesa. Sem cartas, não há troca.',
  ];
  const FRASES = ['Qual o tipo da sua carta?', 'Vamos fechar a troca?', 'Confia em mim.', 'Não sei…'];
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const LEGENDA = { livre: ['Livre', 'Mesa vazia'], ocupada: ['Ocupada', 'Negociando'], sua: ['Sua sala', 'Sua carta espera'], trancada: ['Trancada', 'Sem cartas'] };
  // a coleção da prova: cópias por carta; a Rainha está no Salão das Máscaras
  const COPIAS = q.has('semcartas') ? {} : CASA.E.cartas;
  const PRESAS = new Set(['xadrez_rainha']);
  SIS.salasLivres = () => SALAS.filter(s => s === 'livre').length;
  const SALAS = ['livre', 'ocupada', 'livre', 'livre', 'ocupada', q.has('semcartas') ? 'livre' : 'sua', 'ocupada', 'livre'];
  const NA_SALA = { 6: 'escudo' };   // sala VI: sua carta já espera na mesa
  const PARCEIRO = 'Lince';
  // a carta do outro (na prova, sempre a mesma por raridade; no jogo vem do servidor só na revelação)
  const DELE = { comum: 'escudo', incomum: 'xadrez_peao', rara: 'xadrez_rei', ultra_rara: 'xadrez_tabuleiro', lendaria: 'escudo' };
  const RESPOSTAS = { 'Qual o tipo da sua carta?': 'Defesa. Serve?', 'Vamos fechar a troca?': 'Aceito se você aceitar primeiro.', 'Confia em mim.': 'Ninguém aqui confia em ninguém.', 'Não sei…': 'Então pense rápido. Tenho outra mesa.' };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const dados = () => window.CARTAS_DADOS || [];
  const carta = id => dados().find(c => c.id === id);
  const LUZ = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>`;
  const ORN = (window.SIS_ORN && SIS_ORN.alerta) || '';

  /* ---------- desenhos ---------- */
  // moldura da porta: arco de ferro rebitado, pedra-chave em filigrana, argolas; cadeado na trancada, plaqueta na ocupada
  const rebites = (() => { let s = ''; for (let k = 0; k <= 12; k++) { const a = Math.PI * (1 - k / 12), x = 50 + Math.cos(a) * 41, y = 44 - Math.sin(a) * 37; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5"/>` } for (let y = 56; y <= 132; y += 12) s += `<circle cx="9" cy="${y}" r="1.5"/><circle cx="91" cy="${y}" r="1.5"/>`; return s })();
  const ARCO = st => `<svg class="arco" viewBox="0 0 100 143" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>
<linearGradient id="trAco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".35" stop-color="#9aa6b8"/><stop offset=".6" stop-color="#4a5568"/><stop offset="1" stop-color="#c9d2de"/></linearGradient>
<linearGradient id="trAro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#7b8799"/></linearGradient></defs>
<path d="M4 141V44A46 40 0 0 1 96 44V141" fill="none" stroke="url(#trAco)" stroke-width="6"/>
<path d="M10.5 141V45A39.5 34 0 0 1 89.5 45V141" fill="none" stroke="#0a1222" stroke-opacity=".55" stroke-width="1.2"/>
<path d="M1.2 141V44A48.8 42.6 0 0 1 98.8 44V141" fill="none" stroke="#e6ecf5" stroke-opacity=".35" stroke-width=".8"/>
<g fill="url(#trAro)" stroke="#2a3344" stroke-width=".5">${rebites}</g>
<g><path d="M50 1.5l9 4.5-2 11H43l-2-11z" fill="url(#trAco)" stroke="#1b2436" stroke-width=".8"/><path d="M41 6c-6-1-10 2-12 6 4-2 8-2 11 0M59 6c6-1 10 2 12 6-4-2-8-2-11 0" fill="none" stroke="url(#trAco)" stroke-width="1.4" stroke-linecap="round"/><path d="M50 6l3 4.5-3 4.5-3-4.5z" class="gema"/></g>
<g fill="none" stroke="url(#trAro)" stroke-width="1.8"><circle cx="43" cy="82" r="4.2"/><circle cx="57" cy="82" r="4.2"/><path d="M43 77.8v-3M57 77.8v-3" stroke-width="2.4"/></g>
${st === 'trancada' ? `<g><path d="M14 74c12 7 60 7 72 0M14 92c12-7 60-7 72 0" fill="none" stroke="#aab4c4" stroke-width="2.2" stroke-dasharray="4 2.2"/><rect x="41" y="79" width="18" height="15" rx="2" fill="url(#trAco)" stroke="#1b2436" stroke-width=".8"/><path d="M44.5 79v-4.5a5.5 5.5 0 0 1 11 0V79" fill="none" stroke="url(#trAco)" stroke-width="2.4"/><circle cx="50" cy="85" r="1.6" fill="#1b2436"/><path d="M50 85.5v4" stroke="#1b2436" stroke-width="1.4" stroke-linecap="round"/></g>` : ''}
${st === 'ocupada' ? `<g><rect x="22" y="98" width="56" height="16" rx="1.5" fill="#1a0a12" stroke="#d0203f" stroke-width="1"/><text class="em-uso" x="50" y="109.6" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1.2" fill="#ffb3c0">EM USO</text></g>` : ''}</svg>`;
  // o verso da carta: borda dupla gravada, cantos em filigrana, roseta guilhochê e a gema carmim lapidada
  const roseta = (() => { let s = ''; for (let k = 0; k < 12; k++) s += `<ellipse cx="45" cy="68" rx="25" ry="9" transform="rotate(${k * 15} 45 68)"/>`; return s })();
  const canto = 'M9 22C9 14 14 9 22 9M9 16c3 0 5-2 5-5M13 26c0-6 3-9 9-9M16 9c0 3 2 5 5 5';
  const VERSO = `<svg class="verso" viewBox="0 0 90 136" aria-hidden="true" focusable="false"><defs>
<linearGradient id="trV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#21437a"/><stop offset=".5" stop-color="#0a1731"/><stop offset="1" stop-color="#16305c"/></linearGradient>
<linearGradient id="trB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".4" stop-color="#8d99ac"/><stop offset=".7" stop-color="#3e4a5d"/><stop offset="1" stop-color="#d4dce7"/></linearGradient>
<radialGradient id="trG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd0d8"/><stop offset=".35" stop-color="#ff5c7a"/><stop offset=".7" stop-color="#c0163a"/><stop offset="1" stop-color="#5a0618"/></radialGradient>
<pattern id="trL" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H6M0 0V6" stroke="#9fc6ff" stroke-opacity=".1" stroke-width=".6"/></pattern></defs>
<rect x="1" y="1" width="88" height="134" rx="6" fill="url(#trV)" stroke="url(#trB)" stroke-width="2.4"/>
<rect x="5" y="5" width="80" height="126" rx="3.5" fill="url(#trL)" stroke="url(#trB)" stroke-width=".9"/>
<rect x="7.5" y="7.5" width="75" height="121" rx="2.5" fill="none" stroke="#d6e2f2" stroke-opacity=".35" stroke-width=".5" stroke-dasharray="1.2 1.6"/>
<g fill="none" stroke="url(#trB)" stroke-width="1" stroke-linecap="round"><path d="${canto}"/><path d="${canto}" transform="matrix(-1 0 0 1 90 0)"/><path d="${canto}" transform="matrix(1 0 0 -1 0 136)"/><path d="${canto}" transform="matrix(-1 0 0 -1 90 136)"/></g>
<g fill="none" stroke="#8fe3ff" stroke-opacity=".28" stroke-width=".45">${roseta}</g>
<circle cx="45" cy="68" r="27" fill="none" stroke="url(#trB)" stroke-width="1"/><circle cx="45" cy="68" r="23.5" fill="none" stroke="#d6e2f2" stroke-opacity=".4" stroke-width=".5"/>
<path d="M45 22v-8M45 114v8" stroke="url(#trB)" stroke-width="1.2"/><path d="M45 11l2.4 3-2.4 3-2.4-3zM45 119l2.4 3-2.4 3-2.4-3z" fill="url(#trB)"/>
<path d="M45 49l12 19-12 19-12-19z" fill="#0a1222" stroke="url(#trB)" stroke-width="1.6"/>
<path d="M45 53l9 15-9 15-9-15z" fill="url(#trG)"/><path d="M45 53l9 15H36z" fill="#fff" fill-opacity=".18"/><path d="M45 53l-4 15 4 15M45 53l4 15-4 15" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".5"/>
<path d="M40 60l3 4" stroke="#fff" stroke-opacity=".85" stroke-width="1.2" stroke-linecap="round"/></svg>`;
  const face = c => `<span class="frente" style="--rc:var(--rd-${c.r})"><img src="${MINI(c.id)}" alt="" width="160" height="311" decoding="async"><span class="fn">${esc(c.n)}</span><span class="fr">${RN[c.r]}</span></span>`;

  SIS.telas.trocas = {
    montar(el) {
      const T = []; const depois = (f, ms) => { const t = setTimeout(f, ms); T.push(t); return t };
      const calmo = () => SIS.calmo.matches, cel = matchMedia('(max-width:760px)');
      const pode = () => Object.keys(COPIAS).some(id => !PRESAS.has(id));
      const tituloN = document.querySelector('#tituloN'), tituloOrig = tituloN ? tituloN.textContent : '';
      let PG = null, sala = null, fila = Promise.resolve();
      function volta() { if (!document.hidden && sala && sala.fase === 'negocia' && sala.eu && sala.ele) { document.removeEventListener('visibilitychange', volta); revela() } }
      const limpa = () => { T.forEach(clearTimeout); T.length = 0; PG && PG.solta(); PG = null; fila = Promise.resolve(); document.removeEventListener('visibilitychange', volta) };
      const h1 = () => el.insertAdjacentHTML('afterbegin', `<h1 class="so-leitor" tabindex="-1">Sala de Trocas · A ala das portas</h1>`);
      // avisos para o leitor de tela que valem nas duas páginas (no celular, a página escondida fica inerte)
      const anuncia = t => { const a = el.querySelector('#trAnuncia'); if (!a) return; a.textContent = ''; requestAnimationFrame(() => a.textContent = t) };
      const naPagina = k => !cel.matches || el.querySelectorAll('.pg-abas button')[k]?.getAttribute('aria-selected') === 'true';
      const marcaAba = (k, txt) => { const ab = el.querySelectorAll('.pg-abas button')[k]; if (ab && !naPagina(k) && !ab.querySelector('.pg-aviso')) ab.insertAdjacentHTML('beforeend', `<b class="pg-aviso" aria-hidden="true"></b><span class="so-leitor">, ${txt}</span>`) };
      el.addEventListener('click', e => { const ab = e.target.closest('.pg-abas button'); if (ab) { ab.querySelector('.pg-aviso')?.remove(); ab.querySelector('.so-leitor')?.remove() } });
      const treme = n => { if (!n) return; n.classList.remove('treme'); void n.offsetWidth; n.classList.add('treme'); setTimeout(() => n.classList.remove('treme'), 700) };

      /* ---------------- o corredor ---------------- */
      function corredor(voltaDe) {
        limpa(); sala = null; if (tituloN) tituloN.textContent = tituloOrig;
        const tranca = !pode(), livres = SALAS.filter(s => s === 'livre').length, ocup = SALAS.filter(s => s === 'ocupada').length;
        el.innerHTML = `
<section class="corredor sis-janela" id="trCor" aria-labelledby="trT">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><span>Corredor B · Andar 3</span></header>
  <div class="corpo">
    <div class="topo-c"><h2 id="trT">Sala de Trocas</h2><p class="conta">${tranca ? `<b>0</b> de ${SALAS.length} portas abertas<span class="sep" aria-hidden="true"> · </span><span class="oc">sem cartas</span>` : `<b>${livres}</b> de ${SALAS.length} salas livres<span class="sep" aria-hidden="true"> · </span><span class="oc">${ocup} ocupadas</span>`}</p></div>
    <ol class="regua" aria-hidden="true">${SALAS.map((s, k) => `<li data-s="${tranca && s === 'livre' ? 'trancada' : s}"><i></i><span>${ROM[k + 1]}</span></li>`).join('')}</ol>
    ${tranca ? `<p class="aviso-tr" role="note">${ICONE.cadeado}<span><b>Nenhuma porta abre para você.</b> Sem cartas, sem troca. ${Object.keys(COPIAS).length ? 'As suas estão no Salão das Máscaras e não vão à mesa.' : 'Consiga uma carta e volte ao corredor.'}</span></p>` : ''}
    <ul class="portas">${SALAS.map((s, k) => { const st = tranca && s === 'livre' ? 'trancada' : s, [rot, linha] = LEGENDA[st], abre = st === 'livre' || st === 'sua'; return `<li><button type="button" class="porta" data-n="${k + 1}" data-s="${st}" aria-label="Sala ${ROM[k + 1]}, ${rot}: ${linha}"${abre ? '' : ' aria-disabled="true"'}>
      <span class="folha" aria-hidden="true"><span class="luz-dentro"></span><span class="m e"></span><span class="m d"></span>${ARCO(st)}<span class="placa">${ROM[k + 1]}</span><span class="fresta"></span></span>
      <span class="leg" aria-hidden="true"><b>${rot}</b><small>${linha}</small></span></button></li>` }).join('')}</ul>
    <p class="dica-c" id="trDica" aria-live="polite">${tranca ? '' : 'Escolha uma porta acesa.'}</p>
  </div>
</section>
<section class="protocolo sis-janela" id="trPro" aria-labelledby="trP">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><h2 id="trP">Protocolo</h2></header>
  <div class="corpo">
    <ol class="regras">${PROTOCOLO.map((r, k) => `<li><span class="rn" aria-hidden="true">${ROM[k + 1]}</span><span>${r}</span></li>`).join('')}</ol>
    <div class="pe-pro"><div class="sis-div" aria-hidden="true"></div>
    <figure class="herdeiro"><blockquote>“Uma troca às cegas é um teste de caráter.”</blockquote><figcaption>— O Herdeiro</figcaption></figure></div>
  </div>
</section>`;
        h1();
        PG = SIS.paginas(el, [[el.querySelector('#trCor'), 'Portas'], [el.querySelector('#trPro'), 'Protocolo']]);
        el.querySelectorAll('.porta').forEach(b => b.addEventListener('click', () => {
          const st = b.dataset.s, n = +b.dataset.n, dica = el.querySelector('#trDica');
          if (st !== 'livre' && st !== 'sua') {
            SOM.tocar('erro', .5); treme(b);
            dica.textContent = st === 'ocupada' ? `Sala ${ROM[n]}: dois estranhos já estão à mesa.` : 'Sem cartas, sem troca.';
            return;
          }
          if (el.classList.contains('abrindo')) return;
          el.classList.add('abrindo'); b.classList.add('abre'); SOM.tocar('abre', .8);
          const r = b.querySelector('.folha').getBoundingClientRect(), t = el.getBoundingClientRect();
          el.style.setProperty('--ox', (r.left + r.width / 2 - t.left) + 'px'); el.style.setProperty('--oy', (r.top + r.height / 2 - t.top) + 'px');
          depois(() => el.classList.add('entrando'), calmo() ? 0 : 380);
          depois(() => { el.classList.remove('abrindo', 'entrando'); entra(n) }, calmo() ? 0 : 560);
        }));
        if (voltaDe) { const pt = el.querySelector(`.porta[data-n="${voltaDe}"] .folha`); if (pt && !calmo()) { const r = pt.getBoundingClientRect(), t = el.getBoundingClientRect(); el.style.setProperty('--ox', (r.left + r.width / 2 - t.left) + 'px'); el.style.setProperty('--oy', (r.top + r.height / 2 - t.top) + 'px'); el.classList.add('saindo'); depois(() => el.classList.remove('saindo'), 260) } SIS.desdobra(el); el.querySelector(`.porta[data-n="${voltaDe}"]`)?.focus({ preventScroll: true }) }
      }

      /* ---------------- a sala ---------------- */
      function entra(n) {
        limpa();
        const ja = SALAS[n - 1] === 'sua' && NA_SALA[n];
        SALAS[n - 1] = 'sua';
        sala = { n, fase: 'escolhe', minha: null, dele: null, eu: false, ele: false, virou: false, chat: [], fugiu: false };
        if (tituloN) tituloN.textContent = `Sala ${ROM[n]} · a mesa às cegas`;
        el.innerHTML = `
<section class="mesa-j sis-janela" id="trMesa" aria-labelledby="trS">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><h2 id="trS" tabindex="-1">Sala ${ROM[n]} · Corredor B</h2></header>
  <div class="corpo">
    <div class="regra-casa" role="note"><span class="rk">Regra da casa</span><b>Mesma raridade</b><i>Às cegas até a revelação.</i></div>
    <div class="mesa" id="trTab">
      <div class="lugar ele" id="trEle"><p class="quem"><small>Espaço do outro</small><b id="trEleN">Vazio</b><span class="st" id="trEleSt"></span></p><div class="slot" id="trSlotEle"></div></div>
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
      <div class="vazio-c" id="trVz"><svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="trCa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".45" stop-color="#8d99ac"/><stop offset=".75" stop-color="#3e4a5d"/><stop offset="1" stop-color="#d4dce7"/></linearGradient></defs><g fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width=".5"><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(0 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(15 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(30 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(45 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(60 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(75 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(90 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(105 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(120 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(135 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(150 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="13" transform="rotate(165 48 48)"/></g><circle cx="48" cy="48" r="45" fill="none" stroke="url(#trCa)" stroke-width="2"/><circle cx="48" cy="48" r="41" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width=".6" stroke-dasharray="1.5 2.5"/><circle cx="48" cy="48" r="29" fill="rgba(4,11,23,.55)" stroke="url(#trCa)" stroke-width="1.2"/><path d="M37 63V40c0-7 5-12 11-12s11 5 11 12v23" fill="none" stroke="url(#trCa)" stroke-width="3" stroke-linecap="round"/><path d="M41 41c0-4 3-7 7-7s7 3 7 7v8H41z" fill="url(#trCa)" fill-opacity=".35"/><rect x="34" y="49" width="28" height="5" rx="1" fill="url(#trCa)"/><path d="M38 54v10M58 54v10" stroke="url(#trCa)" stroke-width="2.6" stroke-linecap="round"/><path d="M48 1.5l3 4.5-3 4.5-3-4.5z" fill="var(--carmim)"/><path d="M48 85.5l3 4.5-3 4.5-3-4.5z" fill="var(--carmim)"/></svg><p>O canal abre quando alguém se sentar.</p></div>
      <p class="dig" id="trDig" aria-hidden="true"><small>${PARCEIRO}</small><span><i class="pontos"><b></b><b></b><b></b></i></span></p></div>
    <div class="frases" role="group" aria-label="Frases prontas">${FRASES.map(f => `<button type="button" class="fr-b">${f}</button>`).join('')}</div>
    <form class="digita" id="trForm"><label for="trIn" class="so-leitor">Mensagem</label><input id="trIn" type="text" maxlength="140" autocomplete="off" placeholder="Escreva no canal…"><button type="submit" class="env" aria-label="Enviar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10l14-6-5 14-2.4-5.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.6 12.4L17 4" stroke="currentColor" stroke-width="1.4"/></svg></button></form>
  </div>
</section>
<p class="so-leitor" id="trAnuncia" role="status"></p>`;
        h1();
        PG = SIS.paginas(el, [[el.querySelector('#trMesa'), 'Mesa'], [el.querySelector('#trCanal'), 'Canal']]);
        el.querySelectorAll('.fr-b').forEach(b => b.addEventListener('click', () => diz(b.textContent)));
        el.querySelector('#trForm').addEventListener('submit', e => { e.preventDefault(); const i = el.querySelector('#trIn'); const t = i.value.trim(); if (!t) return; i.value = ''; diz(t) });
        SIS.desdobra(el);
        if (ja) { sala.minha = carta(NA_SALA[n]); sala.fase = 'espera'; sala.dele = carta(DELE[sala.minha.r]); pinta(); el.querySelector('#trS').focus({ preventScroll: true }); chega(1800) }
        else { pinta(); el.querySelector('.minhas button:not([aria-disabled])')?.focus({ preventScroll: true }) }
      }

      function pintaSlots() {
        const se = el.querySelector('#trSlotEle'), su = el.querySelector('#trSlotEu');
        // a frente só serve ao giro; a carta inteira fica fora do leitor de tela (o resultado é dito em texto)
        const c = (x, nova) => `<span class="carta${sala.virou ? ' virada' : ''}${nova ? ' desliza' : ''}" aria-hidden="true"><span class="gira">${VERSO}${face(x)}</span></span>`;
        se.innerHTML = sala.dele && !sala.fugiu && sala.fase !== 'espera' && sala.fase !== 'escolhe' ? c(sala.dele) : `<span class="vazio">${sala.fase === 'espera' ? '<i class="pontos" aria-hidden="true"><b></b><b></b><b></b></i>Esperando outro jogador' : sala.fugiu ? 'Cadeira vazia' : ''}</span>`;
        su.innerHTML = sala.minha ? c(sala.minha, sala.fase === 'espera' && !su.dataset.pos) : `<span class="vazio">${sala.fase === 'escolhe' ? 'Escolha abaixo' : ''}</span>`;
        if (sala.minha) su.dataset.pos = '1'; else delete su.dataset.pos;
        rotulos();
      }
      function rotulos() {
        const sentou = sala.dele && !sala.fugiu && sala.fase !== 'espera' && sala.fase !== 'escolhe';
        el.querySelector('#trEleN').textContent = sala.fugiu ? 'Saiu da sala' : sentou ? PARCEIRO : 'Vazio';
        el.querySelector('#trEle').classList.toggle('sentou', !!sentou);
        const se = el.querySelector('#trEleSt'), su = el.querySelector('#trEuSt');
        se.textContent = sala.fugiu ? 'Fugiu' : !sentou ? '' : sala.virou ? 'Revelada' : sala.ele ? 'Aceitou' : 'Indeciso';
        se.dataset.ok = sala.ele && !sala.fugiu ? '1' : '';
        su.textContent = sala.fase === 'feita' ? 'Entregue' : sala.eu ? 'Aceitou' : sala.minha ? 'Verso oculto' : '';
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
          espera: 'Sua carta está na mesa, virada para baixo. Passos no corredor…',
          negocia: sala.eu && sala.ele ? 'Os dois aceitaram. As cartas vão virar.' : sala.eu ? 'Você aceitou. Não há volta.' : 'Se os dois aceitarem, as cartas viram. Troca confirmada não se desfaz.',
          revela: 'As duas cartas viram ao mesmo tempo.',
          feita: dele ? `Troca feita. Você recebeu ${esc(dele.n)}, ${RN[dele.r]}.` : '',
          vazia: sala.fugiu ? 'O outro jogador fugiu antes de aceitar. Sua carta voltou para você.' : 'Troca cancelada. Sua carta voltou para você.',
        }[f];
        if (est.textContent !== novo) est.textContent = novo;
        if (f === 'escolhe') {
          const cs = dados().filter(c => COPIAS[c.id]).sort((a, b) => PRESAS.has(a.id) - PRESAS.has(b.id));
          ac.innerHTML = `<p class="rot-cs" id="trCsR">Suas cartas</p><ul class="minhas" aria-labelledby="trCsR">${cs.map(c => { const presa = PRESAS.has(c.id), cp = COPIAS[c.id] > 1 ? `, ${COPIAS[c.id]} cópias` : ''; return `<li><button type="button" data-id="${c.id}" style="--rc:var(--r-${c.r})"${presa ? ' aria-disabled="true"' : ''} aria-label="${presa ? `${esc(c.n)}: no Salão das Máscaras, não vai à mesa` : `Colocar ${esc(c.n)} na mesa, ${RN[c.r]}${cp}`}"><span class="im"><img src="${MINI(c.id)}" alt="" width="160" height="311" decoding="async"></span><span class="cn">${esc(c.n.replace(' do Xadrez', '').replace(' de Papelão', ''))}</span><span class="cr">${presa ? 'No Salão' : RN[c.r]}</span>${COPIAS[c.id] > 1 ? `<b class="cx" aria-hidden="true">×${COPIAS[c.id]}</b>` : ''}${presa ? `<span class="cad" aria-hidden="true">${ICONE.cadeado}</span>` : ''}</button></li>` }).join('')}</ul>
<div class="botoes"><button type="button" class="bt" id="trSair"><span>Sair da sala</span></button></div>`;
          ac.querySelectorAll('.minhas button').forEach(b => b.addEventListener('click', () => {
            if (b.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .5); treme(b.querySelector('.im')); est.textContent = 'Essa carta está no Salão das Máscaras e não vai à mesa.'; if (cel.matches) SIS.toast('Essa carta está no Salão das Máscaras.'); return }
            poe(carta(b.dataset.id));
          }));
        } else if ((f === 'espera' || f === 'negocia') && !(sala.eu && sala.ele)) {
          ac.innerHTML = `<div class="botoes"><button type="button" class="bt" id="trSair"><span>Abandonar</span></button>${f === 'negocia' && sala.eu ? '<p class="selo-ok" role="status" tabindex="-1"><i aria-hidden="true">✓</i>Troca aceita</p>' : `<button type="button" class="bt sim" id="trAceita"${f === 'espera' ? ' aria-disabled="true"' : ''}><span>Aceitar troca</span></button>`}</div>`;
        } else if (f === 'revela' || (f === 'negocia' && sala.eu && sala.ele)) {
          ac.innerHTML = '';
        } else if (f === 'feita') {
          ac.innerHTML = `<div class="recebeu" style="--rc:var(--r-${dele.r})" aria-hidden="true"><div><small>Você recebeu</small><strong>${esc(dele.n)}</strong><span class="rr"><i></i>${RN[dele.r]}</span></div><span class="carimbo-t"><svg viewBox="0 0 100 100"><defs><path id="trArc" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0"/></defs><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" stroke-width="1.4"/><text font-size="8.4" letter-spacing="2.2" fill="currentColor"><textPath href="#trArc">SALA DE TROCAS · DEVO · SEM VOLTA ·</textPath></text><text x="50" y="47" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1.4" fill="currentColor">TROCA</text><text x="50" y="58" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1.4" fill="currentColor">FINAL</text></svg></span></div>
<div class="botoes"><button type="button" class="bt sim" id="trVolta"><span>Voltar ao corredor</span></button></div>`;
          depois(() => SOM.tocar('acerto', .55), calmo() ? 0 : 560);
        } else if (f === 'vazia') {
          ac.innerHTML = `<div class="botoes"><button type="button" class="bt sim" id="trVolta"><span>Voltar ao corredor</span></button></div>`;
        }
        ac.querySelector('#trSair')?.addEventListener('click', sai);
        ac.querySelector('#trVolta')?.addEventListener('click', () => { SOM.tocar('fecha', .6); SALAS[sala.n - 1] = 'livre'; delete NA_SALA[sala.n]; corredor(sala.n) });
        ac.querySelector('#trAceita')?.addEventListener('click', e => { if (e.currentTarget.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .4); est.textContent = 'Ainda não há ninguém à mesa para aceitar.'; return } aceita() });
        // canal
        const abre = f === 'negocia' && !sala.fugiu && !(sala.eu && sala.ele);
        el.querySelectorAll('.fr-b, #trIn, .env').forEach(b => b.disabled = !abre);
        el.querySelector('#trCst span').textContent = abre ? 'Negociação aberta' : sala.dele && !sala.fugiu && !['espera', 'escolhe'].includes(f) ? 'Canal fechado' : 'Esperando alguém';
        el.querySelector('#trCst').dataset.on = abre ? '1' : '';
        el.querySelector('#trIn').placeholder = abre ? 'Escreva no canal…' : 'Canal fechado';
        el.querySelector('#trVz').hidden = sala.chat.length > 0;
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
        if (m.de === 'sis') { li.className = 'sis-msg'; li.textContent = m.t }
        else { li.className = m.de === 'eu' ? 'eu' : 'ele'; li.innerHTML = `<small>${m.de === 'eu' ? 'Você' : PARCEIRO}</small><p>${esc(m.t)}</p>` }
        li.classList.add('novo'); ol.append(li); sala.chat.push(m);
        el.querySelector('#trVz').hidden = true;
        if (perto || m.de === 'eu') ol.scrollTop = ol.scrollHeight;
        if (m.de !== 'eu' && !naPagina(1) && !m.quieto) { marcaAba(1, 'com mensagem nova'); anuncia(m.de === 'sis' ? m.t : `${PARCEIRO}: ${m.t}`) }
      }
      const digitando = on => el.querySelector('#trDig')?.classList.toggle('on', on);
      // as respostas do outro entram em fila: um "digitando" por vez
      function ouve(t, ms) {
        fila = fila.then(() => new Promise(ok => {
          depois(() => { if (sala && !sala.fugiu && sala.fase === 'negocia') digitando(true) }, ms);
          depois(() => { digitando(false); if (sala && !sala.fugiu && sala.fase === 'negocia') { poeMsg({ de: 'ele', t }); SOM.tocar('aviso', .3) } ok() }, ms + 1400);
        }));
      }

      function chega(ms) {
        depois(() => {
          if (!sala || sala.fase !== 'espera') return;
          sala.fase = 'negocia'; SOM.tocar('abre', .45, .85); pinta();
          el.querySelector('#trEle').classList.add('chega');
          poeMsg({ de: 'sis', t: `${PARCEIRO} sentou à mesa e pôs uma carta virada.` });
          ouve('Boa noite. O que você trouxe?', 600);
          if (q.has('foge')) depois(foge, 6500);
        }, ms);
      }
      function poe(c) {
        sala.minha = c; sala.fase = 'espera'; sala.dele = carta(DELE[c.r]) || c;
        SOM.tocar('baralho', .7); pinta();
        chega(2600);
      }
      function diz(t) {
        if (!sala || sala.fase !== 'negocia') return;
        poeMsg({ de: 'eu', t }); SOM.tocar('toque', .5);
        if (RESPOSTAS[t]) ouve(RESPOSTAS[t], 500);
      }
      function aceita() {
        if (sala.eu) return; sala.eu = true; SOM.tocar('confirma', .8); pinta(); el.querySelector('.selo-ok')?.focus({ preventScroll: true });
        if (!sala.ele) depois(() => {
          if (sala.fugiu) return; sala.ele = true; SOM.tocar('confirma', .5);
          poeMsg({ de: 'sis', t: `${PARCEIRO} aceitou a troca.` }); if (!naPagina(1)) anuncia(`${PARCEIRO} aceitou a troca. As cartas vão virar.`);
          marcaAba(0, 'a revelação começou'); pinta({ slots: false }); const a = document.activeElement; if (naPagina(0) && (!a || a === document.body || el.querySelector('#trAc')?.contains(a))) el.querySelector('#trEst').focus({ preventScroll: true }); depois(revela, 700);
        }, 1800);
      }
      // a revelação espera o jogador estar olhando (aba do navegador visível) e volta para a página da Mesa
      function revela() {
        if (document.hidden) { document.addEventListener('visibilitychange', volta); return }
        if (cel.matches && !naPagina(0) && !sala.deslizou) { sala.deslizou = true; PG.vai(0); depois(revela, calmo() ? 0 : 340); return }
        sala.fase = 'revela'; pinta({ slots: false }); el.querySelector('#trEst').focus({ preventScroll: true });
        const tab = el.querySelector('#trTab'); tab.classList.add('revelando'); SOM.tocar('premio', .7);
        depois(() => { tab.querySelectorAll('.carta').forEach(c => c.classList.add('virada')); SOM.tocar('baralho', .5) }, calmo() ? 0 : 560);
        depois(() => { sala.virou = true; rotulos() }, calmo() ? 0 : 1180);
        depois(() => { tab.classList.remove('revelando'); sala.fase = 'feita'; sala.virou = true; pinta({ slots: false }); el.querySelector('#trVolta')?.focus({ preventScroll: true }) }, calmo() ? 200 : 1900);
      }
      function foge() {
        if (!sala || sala.fase !== 'negocia' || sala.eu && sala.ele) return;
        if (cel.matches && !naPagina(0)) PG.vai(0);
        sala.fugiu = true; sala.fase = 'vazia'; SOM.tocar('erro', .6); digitando(false); pinta();
        poeMsg({ de: 'sis', t: `${PARCEIRO} saiu da sala. Sua carta voltou para você.`, quieto: true });
        marcaAba(0, 'o outro saiu');
      }
      function sai() {
        if (sala.eu && sala.ele) return;
        SOM.tocar('fecha', .6);
        if (sala.minha && sala.fase !== 'escolhe') SIS.toast('Troca cancelada. Sua carta voltou para você.');
        SALAS[sala.n - 1] = 'livre'; delete NA_SALA[sala.n]; corredor(sala.n);
      }

      corredor();
      return () => { if (sala && sala.minha && ['espera', 'negocia'].includes(sala.fase) && !(sala.eu && sala.ele)) SIS.toast('Troca cancelada. Sua carta voltou para você.'); limpa() };
    }
  };
})();

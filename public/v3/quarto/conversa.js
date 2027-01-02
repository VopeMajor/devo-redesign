/* DEVO v3 · conversa com um personagem na cena (a primeira: o Galo na sala).
   A caixa é uma janela do Sistema presa no pé da cena: retrato de quem fala (o mesmo sprite, no motor único),
   nome, texto que acompanha a boca sílaba a sílaba, e as três escolhas do dono dentro da caixa, embaixo da fala.
   O personagem da cena fala junto com o retrato: o MESMO roteiro de sílabas para as duas bocas.
   Numa cena gravada (ctx.escolheu) cada escolha vai ao servidor, que guarda a primeira e entrega o que ela vale. */
window.CONVERSA = (() => {
  const { SOM, calmo } = SIS;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  // rubricas entre colchetes no meio da fala ("[pisca]") aparecem de uma vez, em itálico, sem a boca mexer
  const partes = t => t.split(/(\[[^\]]+\])/).filter(s => s.trim());
  const rubrica = s => /^\[.*\]$/.test(s);
  const pensa = t => /^“[^”]*”$/.test(t.trim());   // fala entre aspas = pensamento: aparece, a boca não mexe
  const pintaTexto = ps => ps.map(([s, dita]) => rubrica(s) ? `<i class="rub">${esc(s)}</i>` : esc(dita ?? s)).join(' ');
  const INERTES = ['#btTema', '#ctl', '#atalhos', '#marcas', '#cena', '#toasts'];

  /* o quadrinho de quem fala: a arte normal do personagem, com a expressão da fala (a primeira da lista é a de sempre).
     Só o personagem em pixel, na cena, mexe a boca. */
  const GENTE = {
    galo: 'neutro malicia riso desdem irritado surpreso timido sorriso sombrio piscadela entediado confiante',
    coruja: 'neutro sorriso piscadela riso desdem preocupado surpreso serio irritado triste timido malicia',
    rato: 'confiante convite malicia desdem surpreso trama pensativo apresenta triste segredo sorriso irritado',
    javali: 'neutro convite trama riso pensativo desdem entediado explica furioso surpreso timido sombrio',
    simon: 'sorriso animado malicia decepcionado nervoso irritado surpreso cantando',
    erick: 'neutro livro sorriso suspiro observando interessado decepcionado convite',
    herdeiro: 'neutro confiante desdem entediado malicia riso sorriso surpreso trama',
    cerise: 'sorriso riso surpresa ameaca contrariada suspiro',
    trevor: 'neutro alegre surpreso desdem riso pensativo furioso malicia dengo sombrio birra preso-furioso preso-emburrado preso-superior preso-riso preso-brilho preso-orgulho preso-duvida preso-choque preso-cochicho preso-aperto preso-ameaca preso-calmo',
  };
  for (const k in GENTE) GENTE[k] = GENTE[k].split(' ');
  const arteDe = (quem, pose) => GENTE[quem] && `/v3/${quem === 'herdeiro' ? 'herdeiro/v3/' : `gente/${quem}-`}${GENTE[quem].includes(pose) ? pose : GENTE[quem][0]}${quem === 'erick' && /^(suspiro|decepcionado|convite|sorriso)$/.test(pose) ? 2 : ''}.webp`;

  /* enquadramento: a cabeça encosta no alto do quadro e a figura enche a caixa, seja ela baixa ou alta.
     Mede uma vez por desenho onde começa o cabelo e onde está a cabeça; quem tem orelha, chapéu ou pata no caminho diz o lugar do rosto. */
  const ROSTO = { cerise: 46, trevor: 43.5, 'trevor-alegre': 43, 'trevor-birra': 46, 'trevor-dengo': 47, 'trevor-furioso': 47, 'trevor-malicia': 41, 'trevor-neutro': 43, 'trevor-pensativo': 41, 'trevor-riso': 42, 'trevor-sombrio': 42, 'trevor-surpreso': 43, 'trevor-desdem': 43 };
  const medidas = new Map();
  function enquadra(i, src) {
    let m = medidas.get(src);
    if (!m) {
      m = { t: 0, x: 50 };
      try {
        const N = 60, c = document.createElement('canvas'), A = Math.round(N * i.naturalHeight / i.naturalWidth); c.width = N; c.height = A; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, N, A);
        const d = g.getImageData(0, 0, N, A).data, on = (x, y) => d[(y * N + x) * 4 + 3] > 120; let t = 0; fora: for (; t < A; t++) for (let x = 0; x < N; x++) if (on(x, t)) break fora;
        let n = 0, sx = 0; for (let y = t; y < Math.min(A, t + A * .42); y++) for (let x = 0; x < N; x++) if (on(x, y)) { n++; sx += x }
        const q = (/gente\/([\w-]+?)\.webp/.exec(src) || [])[1] || ''; m = { t: Math.min(40, t / A * 100), x: ROSTO[q] ?? ROSTO[q.split('-')[0]] ?? (n ? sx / n / N * 100 + .8 : 50) };
      } catch {}
      medidas.set(src, m);
    }
    const x = Math.max(30, Math.min(70, m.x)); i.style.setProperty('--qt', m.t.toFixed(1)); i.style.setProperty('--qx', x.toFixed(1)); i.style.setProperty('--qz', (.97 / (1 - m.t / 100) * (/herdeiro/.test(src) ? 1.75 : 1)).toFixed(3)); i.style.setProperty('--qk', (50 / Math.min(x, 100 - x) * (/trevor-surpreso/.test(src) ? .86 : 1)).toFixed(3));
  }

  let aberta = null, fechaJa = null;   // fechaJa: a cena de fora encerra a conversa (falha de rede)

  /* ctx: { quem: 'galo', nome, rotulo, falante: {galo: ator, eu: ator}, folhas: {galo: canvas, eu: canvas},
           elenco: {galo: cfg, eu: cfg}, comeco (id), fecha() } */
  function abre(ctx) {
    if (aberta) return;
    const C = (window.GALO_CONVERSAS || {}).C || {};
    // marcador de gênero do jogo {o|a} e o tempo transferido {tempo}
    const tx = t => t.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (m, o, a) => ctx.genero === 'a' ? a : o).replace(/\{tempo\}/g, ctx.tempo || '');
    const caixa = document.createElement('div');
    caixa.className = 'conversa'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true');
    caixa.setAttribute('aria-label', ctx.rotulo || `Conversa com ${ctx.nome}`);
    caixa.innerHTML = `<div class="cv-painel jan" role="region" aria-labelledby="cvPainelT" hidden></div><div class="cv-retrato"><span class="cv-placa"></span><canvas aria-hidden="true"></canvas><button type="button" class="cv-lupa" aria-label="Ver seu retrato de perto" hidden></button></div>
      <section class="jan cv-jan"><span class="q1"></span><span class="q2"></span><div class="cv-corpo">
        <p class="cv-nome"><span class="losango cheio"></span><b></b></p>
        <p class="cv-texto"></p>
        <p class="so-leitor cv-le" aria-live="polite"></p>
        <div class="cv-esc-caixa" inert><ol class="cv-escolhas"></ol></div>
        <div class="cv-pe"><button class="cv-segue" type="button"><span>Continuar</span><kbd>E</kbd></button><button class="cv-sai" type="button">Sair<span class="cv-qual"> da ${ctx.roteiro && !ctx.leve ? 'cena' : 'conversa'}</span></button>${ctx.pular ? '<button class="cv-pula" type="button" title="Só Owner e Anfitrião">Pular</button>' : ''}</div>
      </div></section>`;
    // computador: dentro da moldura da cena; celular: no pé da tela, sobre a faixa dos controles
    const largo = matchMedia('(min-width:761px)').matches;
    (ctx.onde || largo && $('#mundo') || $('#palco')).append(caixa);
    INERTES.forEach(q => { const n = $(q); if (n) n.inert = true });
    document.body.classList.add('conversando'); document.body.classList.toggle('conversa-pe', !largo);
    const jan = $('.cv-jan', caixa); SIS.abrir(jan, 'abre');
    // o voltar do aparelho vale como "Sair": numa cena longa, o primeiro avisa e o segundo sai
    const aoVoltar = () => { if (fechada) return; querSair(); if (!fechada) soltaV = SIS.camada(aoVoltar) };
    let fechada = false, soltaV = SIS.camada(aoVoltar);
    aberta = caixa; fechaJa = () => fecha();

    const texto = $('.cv-texto', caixa), nome = $('.cv-nome b', caixa), le = $('.cv-le', caixa), lista = $('.cv-escolhas', caixa), escCaixa = $('.cv-esc-caixa', caixa);
    let tEsc = 0;
    const segue = $('.cv-segue', caixa), sai = $('.cv-sai', caixa), retratoCv = $('.cv-retrato canvas', caixa), retrato = $('.cv-retrato', caixa);
    const rotSair = () => { sai.innerHTML = esc(ctx.saiRot || (ctx.roteiro && !ctx.leve ? 'Sair da cena' : 'Sair da conversa')).replace(/^Sair( .+)$/, 'Sair<span class="cv-qual">$1</span>') };   // em pé, só "Sair" cabe ao lado do Continuar
    rotSair();
    const barraSai = $('#sair'), poeSair = h => { sai.hidden = h; if (barraSai) barraSai.inert = h };   // o Sair de cima acompanha o da caixa
    poeSair(!!ctx.semSair);   // uma fala só: nada para abandonar
    segue.focus({ preventScroll: true });   // o foco entra na caixa já na primeira fala (Esc, E e Tab funcionam)

    // a região viva nasce vazia; o texto entra um instante depois (os leitores de tela ignoram o que já nasce escrito)
    let tLe = 0;
    let extraLe = '';   // só para o leitor: o que apareceu na tela junto com o texto
    const lerAlto = t => { t += extraLe; extraLe = ''; clearTimeout(tLe); le.textContent = ''; tLe = setTimeout(() => { le.textContent = t }, 80) };

    /* retrato: um palco do motor com o busto de quem fala (o sprite da cena ampliado), falando junto */
    let palco = null, rosto = null, quemRet = '';
    const quadro = document.createElement('span'); quadro.className = 'cv-arte'; retrato.append(quadro);
    function arte(src) {   // a expressão nova entra por cima da anterior, sem piscar
      if (quadro.dataset.src === src) return; quadro.dataset.src = src || '';
      if (!src) { quadro.replaceChildren(); return }
      const i = new Image(); i.alt = ''; i.src = src;
      const entra = () => { if (quadro.dataset.src !== src) return; const velhas = [...quadro.children]; enquadra(i, src); quadro.append(i); if (velhas.length) i.classList.add('troca'); setTimeout(() => velhas.forEach(v => v.remove()), calmo.matches ? 0 : 240) };
      i.decode().then(entra, entra);
    }
    // as expressões da cena chegam antes de serem precisas
    if (ctx.roteiro) { const l = new Set(), acha = ps => ps.forEach(p => { if (p.g) { const s = arteDe(p.quem || ctx.quem, p.pose); if (s) l.add(s) } if (p.esc) p.esc.forEach(o => o.resp && acha(o.resp)) }); acha(ctx.roteiro); l.forEach(s => { new Image().src = s }) }
    const lupa = $('.cv-lupa', caixa); lupa.onclick = e => { e.stopPropagation(); RETRATO.amplia(QUARTO.EU.ap, ctx.genero) };
    let vezEu = 0; const meuRetrato = () => window.RETRATO && window.QUARTO && QUARTO.EU ? RETRATO.de(QUARTO.EU.ap, ctx.genero) : Promise.resolve(null);
    meuRetrato();
    // você também aparece desenhado, com o que escolheu no espelho; se o desenho não vier, fica o busto em pixel
    function eu2d() {
      if (ctx.retratoArte && ctx.retratoArte('eu', retrato) === false) return retratoDe('eu', '', true);
      const v = ++vezEu; retrato.classList.add('ilustrado'); if (palco) { palco.solta(); palco = null; rosto = null } const troca = quemRet !== 'eu'; quemRet = 'eu'; const demora = troca && setTimeout(() => v === vezEu && quemRet === 'eu' && !fechada && arte(''), 200); retrato.dataset.quem = 'eu';
      meuRetrato().then(s => { clearTimeout(demora); if (v !== vezEu || quemRet !== 'eu' || fechada) return; if (s) { arte(s); lupa.hidden = false } else { quemRet = ''; retratoDe('eu', '', true) } });
    }
    function retratoDe(quem, pose, pixel) {
      if (quem === 'eu' && !pixel) return eu2d(); if (quem) vezEu++; if (document.activeElement === lupa) segue.focus({ preventScroll: true }); lupa.hidden = true;
      const livre = !ctx.retratoArte || ctx.retratoArte(quem, retrato) == null, a = livre && quem && arteDe(quem, pose); if (quem) { retrato.classList.toggle('ilustrado', !!a); APRESENTA.prepara(quem) }
      if (a) { if (palco) { palco.solta(); palco = null; rosto = null } quemRet = quem; retrato.dataset.quem = quem; retrato.dataset.pose = pose || ''; arte(a); return }
      if (quem) arte('');
      if (quem === quemRet) return; quemRet = quem;
      if (palco) { palco.solta(); palco = null; rosto = null }
      if (ctx.retratoArte) { const f = ctx.retratoArte(quem, retrato); if (f != null) { retrato.dataset.quem = f ? quem : ''; return } }   // retrato desenhado (o Erick) no lugar do busto em pixel
      retrato.dataset.quem = quem && ctx.folhas && ctx.folhas[quem] ? quem : '';
      if (!quem || !ctx.folhas[quem]) return;
      const E = ctx.elenco[quem];
      palco = ANIMA.palco(retratoCv, {
        escala: () => (innerWidth > 760 ? 3 : 2), largura: 56, altura: 58, fixa: true, sombra: false,
        aoMedir: P => { for (const a of P.atores) { a.x = Math.round(P.larg / 2 - E.rosto[0] + ANIMA.W / 2); a.y = ANIMA.PE - E.rosto[1] + 10 } }
      });
      rosto = palco.ator({ nome: E.nome, cintura: E.cintura, perso: E.perso, sombra: false, dir: 0 });
      palco.medir(); rosto.troca(ctx.folhas[quem]);
    }

    /* uma fala: o personagem da cena e o retrato dizem juntos, com o mesmo roteiro; o texto acompanha.
       Com reduzir movimento o texto aparece inteiro e não se espera a boca: "Continuar" segue de primeira. */
    ctx.ler = t => lerAlto(t);
    let pulando = false, esperando = null, inicioFala = 0;
    async function diz(quem, t, quemNome, longe, pose) {
      t = tx(t);
      const ps = partes(t).map(s => [s, rubrica(s) ? s : '']);
      const nm = quemNome || (quem === 'eu' ? 'Você' : ctx.nome);
      nome.textContent = nm;
      caixa.dataset.quem = quem; retratoDe(longe ? null : quem, pose); inicioFala = performance.now();
      lerAlto(`${ctx.leNome && ctx.leNome[quem] || nm}: ${t}`);
      if (pensa(t)) { caixa.dataset.quem = 'pensa'; texto.innerHTML = `<i class="pen">${esc(t)}</i>`; return }
      const cena = ctx.falante[quem];
      const fala1 = (s, mostra) => {
        const r = ANIMA.roteiro(s, (ctx.elenco[quem].perso || {}).fala || 1);
        return [cena && cena.diz(s, mostra, r), rosto && rosto.diz(s, null, r)].filter(Boolean);
      };
      if (calmo.matches) {   // texto inteiro; as bocas falam sem segurar a conversa
        texto.innerHTML = pintaTexto(ps.map(([s]) => [s, s])); if (ctx.rubrica) for (const [s] of ps) if (rubrica(s)) ctx.rubrica(s);
        (async () => { for (const [s] of ps) { if (fechada || rubrica(s)) continue; ANIMA.acorda(); if (!(await Promise.all(fala1(s, null))).every(Boolean)) return } })();
        return;
      }
      for (let i = 0; i < ps.length; i++) {
        if (fechada) return;
        const [s] = ps[i];
        if (rubrica(s)) { if (ctx.rubrica) ctx.rubrica(s); texto.innerHTML = pintaTexto(ps.slice(0, i + 1)); if (!pulando) await pausa(320); continue }
        const falta = i + 1 < ps.length ? ' ' + pintaTexto(ps.slice(i + 1).map(([x]) => [x, x])) : '';   // o resto já ocupa o lugar dele, invisível: nenhuma palavra troca de linha no meio da escrita
        const mostra = parte => { ps[i][1] = parte; const r = s.startsWith(parte) ? esc(s.slice(parte.length)) + falta : ''; texto.innerHTML = pintaTexto(ps.slice(0, i + 1)) + (r && `<span class="por-vir" aria-hidden="true">${r}</span>`) };
        const fala = fala1(s, mostra);
        ANIMA.acorda();
        if (pulando) { cena && cena.conclui(); rosto && rosto.conclui() }
        await Promise.all(fala);
        ps[i][1] = s;
      }
      if (!fechada) texto.innerHTML = pintaTexto(ps);
    }
    function pensaT(t) {   // você pensa: aparece em itálico, a boca não mexe
      t = tx(t); caixa.dataset.quem = 'pensa'; nome.textContent = 'Você'; retratoDe('eu');
      texto.innerHTML = `<i class="pen">${esc(t)}</i>`; lerAlto(`Você pensa: ${t}`);
    }
    /* painel do Sistema acima da caixa: a janela de um sistema novo ou a linha do destino */
    const painel = $('.cv-painel', caixa);
    // ícones do Sistema em camadas (anel, ornamento, miolo), nunca um traço só
    const ICO = {
      karma: `<svg class="cv-ico" viewBox="0 0 40 40" aria-hidden="true"><circle class="c1" cx="20" cy="20" r="18"/><circle class="c2" cx="20" cy="20" r="14.5"/><path class="c3" d="M20 7v24M13 31h14M9 14h22"/><path class="c4" d="M9 14l-4 9h8zM31 14l-4 9h8z"/><path class="c5" d="M5 23a4 2.4 0 0 0 8 0zM27 23a4 2.4 0 0 0 8 0z"/><path class="c6" d="M20 4l2.4 3-2.4 3-2.4-3z"/><circle class="c6" cx="20" cy="14" r="2.2"/></svg>`,
      destino: `<svg class="cv-ico" viewBox="0 0 40 40" aria-hidden="true"><circle class="c1" cx="20" cy="20" r="18"/><circle class="c2" cx="20" cy="20" r="14.5"/><path class="c3" d="M8 22h8l4-9 4 15 3-6h5"/><path class="c6" d="M20 4l2.4 3-2.4 3-2.4-3zM20 30l2.4 3-2.4 3-2.4-3z"/></svg>`,
      igreja: `<svg class="cv-ico" viewBox="0 0 40 40" aria-hidden="true"><circle class="c1" cx="20" cy="20" r="18"/><circle class="c2" cx="20" cy="20" r="14.5"/><path class="c3" d="M11 31V20l3-4 3 4v11M23 31V20l3-4 3 4v11M15 31V18l5-7 5 7v13z"/><path class="c4" d="M20 5v7M17.5 8h5M18 31v-5a2 2 0 0 1 4 0v5"/><path class="c6" d="M20 17.5l2 2.5-2 2.5-2-2.5z"/></svg>`,
      msg: `<svg class="cv-ico" viewBox="0 0 40 40" aria-hidden="true"><circle class="c1" cx="20" cy="20" r="18"/><circle class="c2" cx="20" cy="20" r="14.5"/><path class="c3" d="M10 13h20v13H17l-5 4v-4h-2z"/><path class="c4" d="M14 18h12M14 22h8"/><circle class="novo" cx="31" cy="10" r="4"/></svg>`,
      vinculo: `<svg class="cv-ico" viewBox="0 0 40 40" aria-hidden="true"><path class="c3" d="M10 6C4 14 9 23 20 24.500 31 23 36 14 30 6"/><circle class="c4" cx="30.0" cy="5.9" r="2.1"/><circle class="c4" cx="32.2" cy="9.2" r="1.5"/><circle class="c4" cx="33.0" cy="13.0" r="2.1"/><circle class="c4" cx="32.2" cy="16.8" r="1.5"/><circle class="c4" cx="30.0" cy="20.1" r="2.1"/><circle class="c4" cx="26.5" cy="22.5" r="1.5"/><circle class="c4" cx="13.5" cy="22.5" r="2.1"/><circle class="c4" cx="10.0" cy="20.1" r="1.5"/><circle class="c4" cx="7.8" cy="16.8" r="2.1"/><circle class="c4" cx="7.0" cy="13.0" r="1.5"/><circle class="c4" cx="7.8" cy="9.2" r="2.1"/><circle class="c4" cx="10.0" cy="5.9" r="1.5"/><path class="c6" d="M14.500 24.500h11l4 4.500-9.500 10-9.500-10z"/><path class="c5" d="M17.500 26h5l2.500 3-5 7-5-7z"/></svg>`,
      tempo: `<svg class="cv-ico" viewBox="0 0 40 40" aria-hidden="true"><circle class="c1" cx="20" cy="20" r="18"/><circle class="c2" cx="20" cy="20" r="14.5"/><circle class="c3" cx="20" cy="21" r="9"/><path class="c4" d="M20 15v6l4 3"/><path class="c6" d="M17 8h6l-1 3h-4z"/></svg>`,
    };
    // a janela de um sistema novo: um parágrafo por vez (1/3, 2/3, 3/3), para caber inteira em qualquer tela
    const ALERTA = '<svg class="cv-alerta" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1 19 17H1Z" fill="currentColor" opacity=".22"/><path d="M10 1 19 17H1Z M10 4.6 15.9 15H4.1Z" fill="currentColor" fill-rule="evenodd"/><path d="M9 7.6h2l-.4 4H9.4ZM9.1 12.6h1.8v1.6H9.1Z" fill="currentColor"/></svg>';
    function painelSis(titulo, pars, i, rot = 'Novo sistema') {
      const novo = painel.dataset.tipo !== 'sis' || painel.hidden || painel.classList.contains('fecha-jan');
      painel.dataset.tipo = 'sis';
      if (novo) painel.innerHTML = `<span class="q1"></span><span class="q2"></span><div class="cv-p-topo">${ICO.karma}<div><small>${esc(rot).replace(/^⚠️?\s*/, ALERTA)}</small><h2 id="cvPainelT">${esc(titulo)}</h2></div><b class="cv-p-n"></b></div><div class="cv-sis-texto"><p></p></div>`;
      $('.cv-p-n', painel).textContent = pars.length > 1 ? `${i + 1}/${pars.length}` : '';
      const pe = $('.cv-sis-texto p', painel); pe.textContent = tx(pars[i]).replace(/ (\S+)$/, '\u00A0$1');   // a última palavra nunca fica sozinha
      if (!novo && !calmo.matches) { pe.classList.remove('vem'); void pe.offsetWidth; pe.classList.add('vem') }
      if (novo) SIS.abrir(painel, 'aviso');
      caixa.dataset.quem = 'painel'; nome.textContent = 'Sistema'; retratoDe(null); texto.innerHTML = '';   // a caixa fica só com o rodapé
      topoJa();
      lerAlto(`${i === 0 ? `${rot.replace(/^[^\p{L}]+/u, '')}: ${titulo}. ` : ''}${pars.length > 1 ? `Parte ${i + 1} de ${pars.length}. ` : ''}${tx(pars[i])}`);
    }
    // no computador a janela do Sistema termina numa linha da arte (a prateleira da lareira), não no meio do fogo
    function topo() {
      if (ctx.painelMudou) ctx.painelMudou();
      painel.style.minHeight = ''; painel.style.removeProperty('--d-max'); painel.classList.remove('aperta');
      if (!ctx.topoPainel || !matchMedia('(min-width:761px) and (min-height:501px)').matches) return;
      const alvo = caixa.getBoundingClientRect().top - 18 - ctx.topoPainel(), h = painel.offsetHeight;
      if (alvo > h) painel.style.minHeight = Math.round(alvo) + 'px';
      else { const d = $('.cv-destino', painel); if (d && alvo > 0) { painel.classList.add('aperta'); painel.style.setProperty('--d-max', Math.max(120, Math.round(d.getBoundingClientRect().height - (h - alvo))) + 'px'); if (painel.offsetHeight < alvo) painel.style.minHeight = Math.round(alvo) + 'px' } }   // não cabe: o gráfico encolhe, a borda não sobe
    }
    // a caixa muda de altura a cada fala: a janela de cima acompanha (só enquanto está aberta)
    const roTopo = new ResizeObserver(() => { if (!painel.hidden) topo() }); roTopo.observe(caixa);
    const topoJa = () => requestAnimationFrame(topo);
    ctx.camMudou = () => { if (!painel.hidden) topo() };   // a câmera andou com a janela aberta: a borda continua na prateleira
    const roJan = new ResizeObserver(() => { ctx.alturaCaixa = jan.offsetHeight }); roJan.observe(jan);
    function linha(estado) {
      if (estado == null) { if (!painel.hidden) { const v = painel.dataset.ver; SIS.fechar(painel, () => { if (painel.dataset.ver === v) painel.style.minHeight = '' }) } return }
      painel.dataset.ver = (+painel.dataset.ver || 0) + 1;
      if (painel.dataset.tipo !== 'destino') {
        painel.dataset.tipo = 'destino';
        const losango = (x, y, r, c) => `<path class="${c}" d="M${x} ${y - r}l${r} ${r}-${r} ${r}-${r}-${r}z"/>`;
        painel.innerHTML = `<span class="q1"></span><span class="q2"></span><div class="cv-p-topo">${ICO.destino}<div><small>Sistema de Karma</small><h2 id="cvPainelT">Linha do destino</h2></div></div>
          <div class="cv-d-corpo"><div class="cv-d-rot" aria-hidden="true"><span class="ordem">Ordem</span><span class="zero">0</span><span class="caos">Caos</span></div>
          <svg class="cv-destino" viewBox="0 0 520 218" role="img">
            <defs><linearGradient id="dgO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="o0"/><stop offset="1" class="o1"/></linearGradient>
              <linearGradient id="dgC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="c1"/><stop offset="1" class="c0"/></linearGradient></defs>
            <rect class="lado ordem" x="48" y="18" width="456" height="87" fill="url(#dgO)"/><rect class="lado caos" x="48" y="105" width="456" height="87" fill="url(#dgC)"/>
            <g class="grade">${[40, 72, 138, 170].map(y => `<line x1="48" x2="504" y1="${y}" y2="${y}"/>`).join('')}</g>
            <g class="rot ordem">${losango(54, 16, 4, 'm')}<text x="64" y="20">Ordem</text></g><g class="rot caos">${losango(54, 208, 4, 'm')}<text x="64" y="212">Caos</text></g>
            <line class="eixo" x1="48" x2="504" y1="105" y2="105"/>
            <g class="marcas">${[162, 276, 390].map(x => losango(x, 105, 4, 'm')).join('')}</g>
            <text class="zero" x="30" y="110" text-anchor="middle">0</text>
            <path class="via brilho ordem" pathLength="1" d="M48 105 C 175 105 235 105 292 88 S 432 34 496 30"/>
            <path class="via brilho caos" pathLength="1" d="M48 105 C 175 105 235 105 292 122 S 432 176 496 180"/>
            <path class="via ordem" pathLength="1" d="M48 105 C 175 105 235 105 292 88 S 432 34 496 30"/>
            <path class="via caos" pathLength="1" d="M48 105 C 175 105 235 105 292 122 S 432 176 496 180"/>
            <g class="fim ordem"><circle class="halo" cx="496" cy="30" r="10"/>${losango(496, 30, 7, 'm')}</g>
            <g class="fim caos"><circle class="halo" cx="496" cy="180" r="10"/>${losango(496, 180, 7, 'm')}</g>
            <g class="ponto"><circle class="halo" cx="48" cy="105" r="11"/>${losango(48, 105, 6, 'm')}</g>
          </svg></div>`;
        SIS.abrir(painel, 'aviso');
      } else if (painel.hidden || painel.classList.contains('fecha-jan')) SIS.abrir(painel, 'aviso');
      painel.dataset.estado = estado; topoJa();
      $('.cv-destino', painel).setAttribute('aria-label', 'Linha do destino: ' + ({ neutro: 'a linha do equilíbrio, no zero.', ambos: 'um caminho sobe para a Ordem, outro desce para o Caos, os dois saindo do zero.', seu: 'o seu ponto, no zero.', ordem: 'a linha sobe para a Ordem.', caos: 'a linha desce para o Caos.' })[estado]);
      if (estado === 'neutro') extraLe = ' (Linha do destino na tela.)';
    }
    function narra(t) {
      t = tx(t); caixa.dataset.quem = 'narra'; nome.textContent = ''; retratoDe(null);
      texto.innerHTML = `<i class="nar">${esc(t)}</i>`; lerAlto(t);
    }
    function sistema(t, cartao) {
      t = tx(t); caixa.dataset.quem = 'sistema'; nome.textContent = 'Sistema'; retratoDe(null);
      // um aviso que é um ganho (contato novo, tempo recebido) vira um cartão: ícone, rótulo e o nome grande
      if (cartao) texto.innerHTML = `<span class="cv-cartao${calmo.matches ? '' : ' vem'}">${ICO[cartao.icone] || ''}<span><small>${esc(tx(cartao.rot))}</small><strong>${esc(tx(cartao.grande))}</strong></span></span>`;
      else texto.innerHTML = `<span class="ef">${esc(t).replace(/ \| /g, '<i class="sep"></i>')}</span>`; lerAlto(`Sistema: ${t.replace(/ \| /g, ', ')}`);
      SOM.tocar('premio', .6);
    }
    const pausa = ms => new Promise(ok => { const id = setTimeout(ok, ms); esperando = () => { clearTimeout(id); esperando = null; ok() } });
    const calaTodos = () => { for (const a of [...Object.values(ctx.falante), rosto]) if (a) a.cala() };

    // "Continuar": enquanto alguém fala, termina a fala de uma vez; parado, vai para o próximo passo
    let falando = false, proximo = null, tSegue = 0, aguardaPalco = false;
    function aperta() {
      desarma();   // seguir a cena desfaz o "Sair?"
      if (aguardaPalco) { if (ctx.adianta) ctx.adianta(); return }   // "Continuar" enquanto alguém ainda anda: chega de uma vez
      if (falando) {
        if (performance.now() - inicioFala < 150) return;   // clique duplo não engole a fala seguinte
        pulando = true; for (const a of [...Object.values(ctx.falante), rosto]) if (a && a.fala) a.conclui(); if (esperando) esperando(); return
      }
      if (proximo) { if (performance.now() - tSegue < 250) return;   // clique duplo não pula a narração seguinte
        const f = proximo; proximo = null; if (calmo.matches) calaTodos(); SOM.tocar('passa', .4); f() }
    }
    function esperaSeguir(ultimo) {
      segue.hidden = false; $('span', segue).textContent = ultimo ? (ctx.fim || 'Encerrar conversa') : 'Continuar';
      caixa.classList.toggle('fim', !!ultimo);
      tSegue = performance.now();
      return new Promise(ok => { proximo = ok; if (!caixa.contains(document.activeElement)) segue.focus({ preventScroll: true }) });
    }
    async function passo(p, ultimo) {
      if (fechada) return;
      poeSair(!!(ctx.semSair || p.semSair));
      if (p.fim) { ctx.saida = p.fim; fecha(); return }   // uma escolha que encerra a cena
      falando = true; pulando = false; segue.hidden = false; if (ctx.aoPasso) ctx.aoPasso(p); $('span', segue).textContent = 'Continuar';
      // o que acontece na sala começa junto com o texto; "Continuar" antes do fim adianta o movimento
      // o movimento segue pelos passos seguintes; só é adiantado quando começa a próxima ação na sala
      if (p.palco && ctx.palco) Promise.resolve(ctx.palco(p.palco)).catch(e => console.error(e));
      if ('destino' in p) linha(p.destino);
      if (p.sis) {   // a janela do sistema novo: cada "Continuar" mostra o próximo parágrafo
        for (let i = 0; i < p.sis.pars.length; i++) { if (fechada) return; falando = false; painelSis(p.sis.titulo, p.sis.pars, i, p.sis.rot); await esperaSeguir(ultimo && i === p.sis.pars.length - 1); falando = true }
        falando = false; return;
      }
      if (p.sis === undefined && painel.dataset.tipo === 'sis' && !painel.hidden) SIS.fechar(painel);
      const fala = p.g || p.j || p.n || p.e || p.p || (p.m && !p.logo);
      if (p.espera && ctx.pronto) { aguardaPalco = true; await ctx.pronto(); aguardaPalco = false; if (fechada) return }   // a fala espera ele chegar
      if (p.g) await diz(p.quem && ctx.elenco[p.quem] ? p.quem : ctx.quem, p.g, p.nome, p.longe, p.pose);
      else if (p.j) await diz('eu', p.j);
      else if (p.p) pensaT(p.p);
      else if (p.n) narra(p.n);
      else if (p.m) { narra(p.m); nome.textContent = ctx.nome; retratoDe(ctx.quem, p.pose); caixa.dataset.quem = ctx.quem }   // o retrato aparece, calado
      else if (p.e) { sistema(p.e, p.cartao); if (p.com) { retratoDe(p.com, p.pose); caixa.dataset.quem = p.com } }   // com: o NPC fica de perto atrás da caixa, calado
      falando = false;
      if (fechada) return;
      if (fala) await esperaSeguir(ultimo);
    }
    /* uma cena inteira (roteiro do dono): passos e escolhas, cada escolha com o que vem depois dela */
    async function corre(passos, fimDaCena = true) {
      for (const [k, p] of passos.entries()) {
        if (fechada) return;
        if (fimDaCena) { if (k < (ctx.desde || 0)) continue; if (ctx.passoEm) ctx.passoEm(k) }
        if (p.ganhou && !ctx.ganhou) continue;   // só quem recebeu agora vê o cartão do ganho
        if (p.efeito && ctx.efeito) ctx.efeito(p.efeito);
        if (p.esc) {
          const ops = p.esc.map(o => typeof o === 'string' ? { t: o } : o);
          let i = await escolha(ops.map(o => o.t), '', !!(ops[0].resp && ops[0].resp.some(r => r.fim)));
          while (!fechada && p.id && ctx.escolheu) {   // sem resposta do servidor a escolha volta à tela
            const tA = setTimeout(() => { $('span', segue).textContent = 'Aguarde…'; segue.setAttribute('aria-disabled', 'true') }, 400);
            const r = await ctx.escolheu(p.id, i); clearTimeout(tA); segue.removeAttribute('aria-disabled'); $('span', segue).textContent = 'Continuar'; if (fechada) return;
            if (r.ok) { i = r.opcao ?? i; break }
            SIS.falha(r.erro, 'cena'); i = await escolha(ops.map(o => o.t), r.erro);
          }
          if (fechada) return;
          const o = ops[i]; const depois = [...(o.acao ? [] : [{ j: o.t }]), ...(o.resp || [])];
          await corre(depois, false);
          continue;
        }
        await passo(p, fimDaCena && k === passos.length - 1);
      }
    }
    let escolhe = null;
    async function escolha(ops, antes = '', soltas) {   // soltas: a primeira opção encerra a cena, então nenhuma nasce marcada
      // as escolhas: dentro da caixa, embaixo da fala (a última fala continua à vista); os números no teclado
      segue.hidden = true; clearTimeout(tEsc); escCaixa.inert = false; caixa.classList.add('escolhendo');   // a caixa cresce suave (grid 0fr→1fr)
      lista.innerHTML = ops.map((t, i) => `<li><button type="button" data-i="${i}"><kbd>${i + 1}</kbd><span>${pintaTexto(partes(tx(t)).map(s => [s, s]))}</span></button></li>`).join('');
      lista.dataset.n = ops.length; lista.setAttribute('aria-label', 'Escolha o que dizer');
      lerAlto((antes ? antes + ' ' : '') + (ctx.leEscolha ? ctx.leEscolha() + ' ' : '') + 'Escolha o que dizer.');
      const tLista = performance.now(), i = await new Promise(ok => { lista.onclick = e => { const b = e.target.closest('button'); if (b && performance.now() - tLista > 450) ok(+b.dataset.i) };   // o toque que passou a fala não responde pela pessoa
        escolhe = ok; if (ctx.leEscolha || soltas) { lista.tabIndex = -1; lista.focus({ preventScroll: true }) } else lista.querySelector('button').focus({ preventScroll: true }) });   // numa prova nenhuma resposta aparece realçada: pareceria dica
      escolhe = null; desarma(); if (fechada) return;
      segue.hidden = false; segue.focus({ preventScroll: true });   // o foco passa ao "Continuar" ANTES de a lista sumir
      SOM.tocar('confirma', .6); escCaixa.inert = true; caixa.classList.remove('escolhendo');
      tEsc = setTimeout(() => { lista.innerHTML = '' }, calmo.matches ? 0 : 260);   // esvazia depois de fechar
      return i;
    }
    async function no(id) {
      const N = C[id];
      for (const p of (N.abre || [])) { await passo(p, false); if (fechada) return }
      const i = await escolha(N.escolhas);
      if (fechada) return;
      const passos = [{ j: N.escolhas[i] }, ...N.resp[i]];
      const vai = passos.find(p => p.vai);
      const falas = passos.filter(p => !p.vai);
      for (const [k, p] of falas.entries()) { await passo(p, !vai && k === falas.length - 1); if (fechada) return }
      if (vai) await no(vai.vai);
    }

    function tecla(e) {
      if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) querSair(); return }
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return }   // tecla segurada não corre a cena nem responde
      if (escolhe && !e.repeat && /^[1-9]$/.test(e.key)) { const b = lista.querySelector(`[data-i="${+e.key - 1}"]`); if (b) { e.preventDefault(); b.click() } return }
      if (!escolhe && !e.repeat && !e.ctrlKey && !e.metaKey && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); aperta() }
      if (e.key === 'Tab') {   // o foco fica dentro da conversa
        const bs = [...caixa.querySelectorAll('button')].filter(b => !b.hidden && !b.closest('[hidden],[inert]'));
        const k = bs.indexOf(document.activeElement); e.preventDefault(); bs[(k + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus();
      }
    }
    // ouvido no documento enquanto a conversa está aberta: um clique fora não tira o E nem o Esc
    document.addEventListener('keydown', tecla);
    segue.onclick = aperta;
    // numa cena longa, sair pede confirmação: o primeiro toque (ou Esc) avisa e o segundo fecha; fica armado até a próxima ação ou 8 s; dois toques em menos de 350 ms não contam
    let tSai = 0, tAviso = 0;
    function querSair() {
      if (!ctx.roteiro || ctx.leve) { fecha(); return }
      if (tSai) { if (performance.now() - tAviso > 350) fecha(); return }   // um clique duplo não conta como confirmação
      tAviso = performance.now();
      sai.textContent = 'Sair? Confirme'; sai.classList.add('confirma'); SOM.tocar('toque', .35); lerAlto('Sair da cena? Aperte de novo para confirmar.');
      tSai = setTimeout(() => desarma(true), 8000);
    }
    function desarma(porTempo) {   // armado até a próxima ação (ou 8 s): dá tempo de ouvir o aviso
      if (!tSai) return; if (porTempo) lerAlto('Saída cancelada.'); clearTimeout(tSai); tSai = 0; rotSair(); sai.classList.remove('confirma');
    }
    sai.onclick = querSair;
    { const pl = $('.cv-pula', caixa); if (pl) pl.onclick = () => { ctx.aoPular && ctx.aoPular(); fecha() } }
    // tocar no texto também segue (como num VN)
    texto.addEventListener('click', aperta);

    function fecha() {
      if (fechada) return; fechada = true; soltaV();
      document.removeEventListener("keydown", tecla); clearTimeout(tLe); clearTimeout(tSai); roTopo.disconnect(); roJan.disconnect();
      calaTodos(); if (esperando) esperando(); if (ctx.adianta) ctx.adianta();
      if (escolhe) { const f = escolhe; escolhe = null; f(0) }
      if (proximo) { const f = proximo; proximo = null; f() }
      if (palco) palco.solta();
      caixa.classList.add('sai'); SIS.fechar(jan, () => {
        caixa.remove(); aberta = null;
        INERTES.forEach(q => { const n = $(q); if (n) n.inert = false }); poeSair(false);
        document.body.classList.remove('conversando', 'conversa-pe');
        ctx.fecha();
      });
    }

    if (ctx.destino) linha(ctx.destino);   // retomada no meio da explicação
    (async () => { try { if (ctx.roteiro) await corre(ctx.roteiro); else await no(ctx.comeco) } catch (e) { console.error(e) } if (!fechada) { ctx.completa = true; fecha() } })();
  }
  return { abre, fecha() { if (aberta) fechaJa() }, get aberta() { return !!aberta } };
})();

/* DEVO v3 · quem está de visita tem lugar preferido, manias e passeia pela Casa (proposta aprovada pelo dono em 02/01/2027; ideias do Rup).
   Aqui ficam os lugares, os quadros de cada mania e a escolha do próximo passo. Quem anda, abre conversa e desenha é cena.js.
   A folha de manias tem células de 112×96: o meio do corpo na coluna 40, o chão na linha 94. */
window.MANIAS = (() => {
  const aleat = (a, b) => a + Math.random() * (b - a);
  // onde qualquer visita fica quando não tem ficha aqui, e onde espera uma conversa que parou no meio: à frente do sofá
  const PADRAO = { id: 'padrao', c: 'sala', x: 350, y: 220, dir: 1, bloq: [341, 214, 359, 222], alvo: [318, 222], olha: 2, tapete: true };
  /* lugar: c = cômodo; alvo/olha = de onde você fala com a pessoa; pose = como ela fica ali; antes = ponto de onde se senta ou levanta;
     vira = larga a pose e se vira para conversar; precisa = decoração que abre o lugar; tira = objeto que ela ocupa; manias = o que faz quando ninguém está perto */
  const GENTE = {
    galo: {
      folha: '/v3/npc/galo-manias-1.webp', queixo: 37,
      lugares: [
        { id: 'espelho', c: 'quarto', x: 276, y: 194, dir: 2, bloq: [267, 188, 285, 196], alvo: [310, 202], olha: 1, manias: ['cabelo', 'espelhinho', 'bola', 'sapateado'] },
        { id: 'sofa', c: 'sala', x: 376, y: 191, dir: 0, pose: 'sentado', antes: [376, 214], bloq: [364, 184, 388, 195], alvo: [334, 210], olha: 2, tira: 'sofa', manias: ['perna'] },
        { id: 'fliperama', c: 'sala', x: 124, y: 197, dir: 3, pose: 'joga', vira: true, precisa: 'maquina-de-fliperama', bloq: [115, 190, 133, 199], alvo: [158, 204], olha: 1, manias: ['ganhou'] },
      ],
      // [célula, ms, { som, brilho }]
      poses: { sentado: [[12, 1000]], joga: [[14, 900], [18, 260], [14, 340], [19, 260], [14, 700], [19, 220], [18, 220]] },
      manias: {
        cabelo: { dir: 2, q: [[6, 520], [7, 420], [6, 420], [7, 620]] },
        espelhinho: { dir: 0, q: [[4, 1500], [5, 260], [5, 560, { brilho: [43, 32] }], [5, 500], [16, 420], [5, 800], [4, 500]] },
        bola: { dir: 0, q: [[0, 460], ...Array.from({ length: 32 }, (_, k) => [[1, 2, 3, 17][k % 4], 105]), [0, 520]] },
        sapateado: { dir: 0, q: [8, 9, 8, 10, 11, 10, 8, 9, 10, 11, 8, 10].map((k, i) => [k, i % 3 ? 190 : 260, k === 8 || k === 10 ? { som: 1 } : { dy: -2 }]) },
        perna: { q: [[13, 2600], [12, 400]] },
        ganhou: { q: [[15, 340], [15, 240, { dy: -2 }], [15, 340], [15, 240, { dy: -2 }], [15, 500]] },
      },
    },
  };
  const folhas = {}, pega = npc => { const G = GENTE[npc]; if (!G) return null; if (!folhas[npc]) { const i = folhas[npc] = new Image(); i.onerror = () => { setTimeout(() => { delete folhas[npc] }, 8000) }; i.src = G.folha } return folhas[npc] };
  const pronta = npc => { const i = pega(npc); return i && i.complete && i.naturalWidth ? i : null };

  /* ---------- onde a visita está ---------- */
  let npc = '', onde = null, pausado = null, pausaAte = 0, mudaEm = 0, maniaEm = 0, ultima = '';
  const esquece = () => { npc = ''; onde = null; pausado = null; para() };
  // `abre(lugar)`: o cômodo está livre para visita agora? (o quarto fechado, com o Trevor ou ainda sujo não recebe ninguém)
  const livres = (q, abre) => (GENTE[q] ? GENTE[q].lugares : []).filter(l => abre(l));
  const marca = () => { mudaEm = performance.now() + aleat(60000, 120000); maniaEm = performance.now() + aleat(13000, 18000) };
  function lugar(q, abre, parado) {
    if (q !== npc) { npc = q; onde = null; pausado = null; pega(q) }
    if (parado) return PADRAO;
    if (pausado) return pausado;
    const L = livres(q, abre);
    if (!onde || !L.includes(onde)) { onde = L[0] || PADRAO; marca() }
    return onde;
  }
  function outro(abre) { const L = livres(npc, abre).filter(l => l !== onde); return L.length ? L[Math.floor(Math.random() * L.length)] : null }
  const vaiPara = l => { onde = l; pausado = null; marca() };
  // parou no meio do caminho porque você estava ali: fica um instante e depois segue para onde ia
  const pausa = (l, ms) => { pausado = l; pausaAte = performance.now() + ms }, segue = () => { pausado = null; return onde };

  /* ---------- a pose: o corpo da folha de manias, com o rosto do quadro de sempre por cima (ele continua piscando e falando) ---------- */
  let curso = null;
  function desenho(a, q, k, op = {}, rosto = true) {
    const im = pronta(q), G = GENTE[q]; if (!im) return null;
    const f = g => {
      const dx = op.dx || 0, dy = op.dy || 0, r = op.dy ? 0 : a.r, c = a.cintura;   // respirar: o tronco desce 1 px, as pernas ficam
      if (r) { g.drawImage(im, k * 112, c, 112, 96 - c, dx, c + dy, 112, 96 - c); g.drawImage(im, k * 112, 0, 112, c, dx, r + dy, 112, c) } else g.drawImage(im, k * 112, 0, 112, 96, dx, dy, 112, 96);
      const s = CABECA[q] && CABECA[q][k]; if (rosto && s && a.folha && a.col > 4) g.drawImage(a.folha, a.col * 80 + 20, 0, 40, G.queixo, 20 + dx + s[0], s[1] + r + dy, 40, G.queixo);
      if (op.brilho) { const [x, y] = op.brilho, f = Math.floor(performance.now() / 90) % 4, t = [0, 1, 2, 1][f]; g.fillStyle = '#ffffff'; g.fillRect(x - t, y, t * 2 + 1, 1); g.fillRect(x, y - t, 1, t * 2 + 1) }
    };
    if (!op.brilho) f.chave = [q, k, op.dx || 0, op.dy || 0, rosto].join();   // a luz desta pose pode ficar guardada
    return f;
  }
  // nas células de frente a cabeça é a mesma da folha de sempre, deslocada [x, y]; as outras (de lado, de costas, sorrindo) ficam como foram desenhadas
  const CABECA = { galo: { 0: [0, 0], 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0], 8: [0, 0], 9: [0, 0], 10: [0, 0], 11: [0, 0], 17: [0, 0], 12: [0, 9], 13: [0, 9] } };

  /* toca uma lista de quadros no ator; `fim` é chamado quando acaba. Sem fim: repete (a pose do lugar) */
  function toca(a, q, lista, fim, som) {
    para(); const c = curso = { a, i: -1, t: 0 };
    const passo = () => {
      if (curso !== c) return; c.i++;
      if (c.i >= lista.length) { if (fim) { curso = null; a.pose = null; fim(); return } c.i = 0 }
      const [k, ms, op] = lista[c.i], f = desenho(a, q, k, op || {}); if (f) a.pose = f; if (op && op.som && som) som(c.i);
      QUARTO.acorda(); if (fim || lista.length > 1) c.t = setTimeout(passo, ms);
    };
    passo();
  }
  function para() { if (!curso) return; clearTimeout(curso.t); curso.a.pose = null; curso = null }
  // a pose de quem está no lugar (sentado, jogando); de pé, nenhuma
  function posa(a, q, l, parado) {
    const P = l.pose && GENTE[q] && GENTE[q].poses[l.pose]; if (!P) { para(); return }
    const im = pronta(q); if (!im) { const i = pega(q); if (i) i.addEventListener('load', () => { if (onde === l && !curso && !a.rota) { posa(a, q, l, parado); QUARTO.acorda() } }, { once: true }); return }
    toca(a, q, parado ? P.slice(0, 1) : P);
  }
  let fazendo = false;
  function mania(a, q, l, som) {
    const G = GENTE[q], lista = (l.manias || []).filter(m => l.manias.length < 2 || m !== ultima); if (!G || !lista.length || !pronta(q)) return;
    const m = ultima = lista[Math.floor(Math.random() * lista.length)], M = G.manias[m], dir = a.dir; if (M.dir != null) a.olha(M.dir); fazendo = true;
    toca(a, q, M.q, () => { fazendo = false; a.olha(dir); posa(a, q, l); maniaEm = performance.now() + aleat(9000, 16000); QUARTO.acorda() }, som);
  }
  // alguém chegou perto (ou falou): a mania para na hora
  function larga(a, q, l) { if (!fazendo) return; fazendo = false; posa(a, q, l); maniaEm = performance.now() + aleat(13000, 18000); QUARTO.acorda() }

  return {
    PADRAO, lugar, outro, vaiPara, pausa, segue, get pausada() { return performance.now() < pausaAte }, get posando() { return !!curso }, esquece, posa, mania, larga, marca, para() { fazendo = false; para() },
    tem: q => !!GENTE[q], pronta: q => !!pronta(q), get onde() { return onde && onde.id }, get fazendo() { return fazendo },
    adia(ms) { maniaEm = Math.max(maniaEm, performance.now() + ms) },
    get horaDeMudar() { return performance.now() > mudaEm }, get horaDaMania() { return performance.now() > maniaEm },
    // só para conferir no teste
    _agora(oque) { if (oque === 'muda') mudaEm = 0; else maniaEm = 0 }, _so(q, m) { const L = GENTE[q].lugares; for (const l of L) if (l.manias.includes(m)) l.manias = [m] },
  };
})();

/* DEVO v3 · a Casa em pixel: o Quarto (sótão), a Sala e a Oficina. Andar, colidir, examinar, trocar de cômodo.
   Cada cômodo é uma ficha em comodos.js (arte, colisão, objetos, entradas, luzes). Medidas em pixels da arte (512×341).
   A arte é desenhada a 1:1 num canvas e ampliada por um inteiro (pixel nítido). ?c=sala|oficina|quarto escolhe o cômodo.
   Roda num quadro próprio (/v3/cena) por cima do Sistema: o que é do jogador vem do servidor pela ponte. */
(function () {
  const { SOM, calmo, ICONE, EST, fmtTempo } = SIS;
  const $ = s => document.querySelector(s);
  let SW = 512, SH = 341;   // o tamanho do mapa; um lugar maior diz o seu (w, h) na ficha
  const qs = new URLSearchParams(location.search);
  const FOTO = document.documentElement.classList.contains('foto');

  /* ---------- o que é do jogador: o boneco, o andar de cima e quem está na porta (do servidor, pela ponte) ---------- */
  const EU = { ap: { ...BONECO.PADRAO }, espelhoUsado: false, custo: 60, reserva: 0, pecas: [], etapa: 2, visita: null };
  PONTE.ambienteEntra = () => false;   // o som de ambiente é o do Sistema, que continua por trás
  async function traz() {
    const r = await PONTE.busca('mapa'); if (!r.ok) throw new Error(PONTE.cru(r.erro));
    if (!r.d.liberado) throw new Error(PONTE.cru(r.d.motivo));
    Object.assign(EU, r.d); if (EU.retorno) RETORNO.recebe(EU.retorno);
    // mesmo com a primeira visita do Simon por atender: o telefone já está na sala
    const veio = VISITANTES.traz(); await Promise.race([veio, new Promise(ok => setTimeout(ok, 4000))]);   // demorou: a Casa abre assim mesmo
    if (!VISITANTES.D) insiste(veio);
  }
  // a resposta atrasou ou falhou: tenta de novo com a sala aberta, e o telefone aparece quando ela vier. Sem conseguir, diz por quê
  let insistindo = false;
  async function insiste(veio) {
    if (insistindo) return; insistindo = true; await veio;
    for (const s of [2, 6, 15]) { if (VISITANTES.D || !VISITANTES.erro) break; await new Promise(ok => setTimeout(ok, s * 1000)); await VISITANTES.traz() }
    insistindo = false; if (VISITANTES.D) chegam(); else if (VISITANTES.erro && CID === 'sala') aviso('O telefone está mudo. ' + VISITANTES.erro);
  }
  function chegam() {
    if (CID && CID !== 'sala') { if (fichaHospede() && !emCena && !travado) { visitas(); hospeda() } return } if (!CID || emCena || travado) return void setTimeout(chegam, 400);
    if (fichaHospede()) visitas(fichaHospede()); aparelho(); dispatchEvent(new Event('decoracoes')); porta();
    if (hospede()) hospeda(); else { etiquetas(); marcasPos(); acaoPinta() } proximaVisita();
  }
  let acabouDeSair = false;   // a visita do Galo terminou agora: a próxima só bate quando você voltar à sala
  let QV = 'galo';   // quem está de visita na sala (o Galo ou o Simon)
  let concluindo = false;   // a cena acabou e o servidor ainda está anotando: ninguém bate de novo
  // o Galo da visita da noite, o Simon da primeira vez e, depois deles, quem o servidor sorteou
  const naPorta = () => PONTE.d.galo && !concluindo ? 'galo' : acabouDeSair ? null : EU.visita || (VISITANTES.espera() ? 'visitante' : null);

  /* ---------- o cômodo atual ---------- */
  let C = null, CID = '', OBJ = {};
  const dentro = (z, x, y) => x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3];
  // onde dá para pisar: dentro da borda, fora dos móveis e dos pés de quem está de visita (os pés do jogador: 14×5)
  let BLOQ = [];
  function livre(x, y) {
    const B = C.borda;
    if (x - 7 < B[0] || x + 7 > B[2] || y - 4 < B[1] || y > B[3]) return false;
    for (const [a, b, c, d] of BLOQ) if (x + 7 > a && x - 7 < c && y > b && y - 4 < d) return false;
    return true;
  }

  /* grade de 2 px para o caminho do clique (8 vizinhos) */
  const GC = 2; let GW = SW / GC | 0, GH = Math.ceil(SH / GC);
  let GRADE = new Uint8Array(GW * GH);
  function tamanho(w = 512, h = 341) { if (w === SW && h === SH) return; SW = w; SH = h; GW = SW / GC | 0; GH = Math.ceil(SH / GC); GRADE = new Uint8Array(GW * GH) }
  function grade() { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) GRADE[j * GW + i] = livre(i * GC + 1, j * GC + 1) ? 1 : 0 }
  function caminho(x0, y0, x1, y1) {
    const a = ((Math.max(0, y0) / GC | 0) * GW + (Math.max(0, x0) / GC | 0));
    let b = ((y1 / GC | 0) * GW + (x1 / GC | 0));
    if (!GRADE[b]) {   // o ponto pedido está em cima de um móvel: o livre mais perto
      let melhor = -1, md = 1e9; const bx = x1 / GC | 0, by = y1 / GC | 0;
      for (let r = 1; r < 40 && melhor < 0; r++) for (let j = by - r; j <= by + r; j++) for (let i = bx - r; i <= bx + r; i++) {
        if (i < 0 || j < 0 || i >= GW || j >= GH || !GRADE[j * GW + i]) continue; const d = (i - bx) ** 2 + (j - by) ** 2; if (d < md) { md = d; melhor = j * GW + i }
      }
      if (melhor < 0) return null; b = melhor;
    }
    const de = new Int32Array(GW * GH).fill(-1); de[a] = a; const fila = [a];
    for (let q = 0; q < fila.length && de[b] < 0; q++) {
      const c = fila[q], ci = c % GW, cj = c / GW | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= GW || j >= GH) continue; const n = j * GW + i;
        if (de[n] >= 0 || !GRADE[n]) continue; if (di && dj && (!GRADE[cj * GW + i] || !GRADE[j * GW + ci])) continue;
        de[n] = c; fila.push(n);
      }
    }
    if (de[b] < 0) return null;
    const pts = []; for (let c = b; c !== a; c = de[c]) pts.push([(c % GW) * GC + 1, (c / GW | 0) * GC + 1]); pts.reverse();
    // puxa a corda: só os pontos onde a reta deixa de passar
    const ve = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.5); for (let k = 1; k <= n; k++) { if (!livre(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n)) return false } return true };
    const res = []; let p = [x0, y0], k = 0;
    while (k < pts.length) { let m = k; while (m + 1 < pts.length && ve(p, pts[m + 1])) m++; res.push(pts[m]); p = pts[m]; k = m + 1 }
    if (b === ((y1 / GC | 0) * GW + (x1 / GC | 0)) && livre(x1, y1)) res[res.length - 1] = [x1, y1];
    return res;
  }

  /* ---------- canvas, escala e câmera ---------- */
  const cv = $('#cena'), g = cv.getContext('2d');
  const mundo = $('#mundo'), palco = $('#palco'), marcas = $('#marcas');
  let ES = 2, VW = SW, VH = SH, camX = 0, camY = 0, camAlvoX = 0, camAlvoY = 0;
  function medir() {
    const r = palco.getBoundingClientRect();
    const celular = innerWidth <= 760, deitado = innerHeight <= 560 && innerWidth > innerHeight;
    ES = Math.max(2, Math.floor(Math.min(r.width / SW, r.height / SH)));
    if (celular) ES = Math.max(2, Math.floor(Math.min(r.width / 190, r.height / SH)));
    // no celular os controles ficam numa faixa própria embaixo (DOCK), fora da arte
    const DOCK = celular && !deitado ? 150 : 0;
    if (C && C.escala) ES = C.escala(r.width, r.height - DOCK, celular);
    VW = Math.min(SW, Math.floor(r.width / ES)); VH = Math.min(SH, Math.floor((r.height - DOCK) / ES));
    document.documentElement.style.setProperty('--mw', VW * ES + 'px'); document.documentElement.style.setProperty('--mh', VH * ES + 'px');
    cv.width = VW; cv.height = VH;
    cv.style.width = VW * ES + 'px'; cv.style.height = VH * ES + 'px';
    mundo.style.width = VW * ES + 'px'; mundo.style.height = VH * ES + 'px';
    document.body.classList.toggle('cam', VW < SW || VH < SH);
    g.imageSmoothingEnabled = false;
    if (C) { camera(true); marcasPos(); if (FOLHA) desenha(performance.now()) }   // o canvas se apaga ao mudar de tamanho
  }

  /* ---------- a arte de cada cômodo (carregada uma vez) ---------- */
  const ARTE = {};
  function arte(id) {
    if (ARTE[id]) return ARTE[id];
    // a rede de celular falha às vezes: tenta mais duas antes de dizer que o lugar não respondeu
    const uma = n => new Promise((ok, erro) => { const im = new Image(), t = setTimeout(() => erro(0), 15000); im.onload = () => { clearTimeout(t); ok(im) }; im.onerror = () => { clearTimeout(t); erro(n) }; im.src = COMODOS[id].img }).catch(r => { if (r) return new Promise(f => setTimeout(f, 700)).then(() => uma(r - 1)); delete ARTE[id]; throw new TypeError('arte do cômodo não chegou') });
    return ARTE[id] = uma(2);
  }
  let fundo = null, FD = null;   // os pixels do fundo (para saber se o pé está no tapete)

  /* ---------- o jogador ---------- */
  const P = { x: 0, y: 0, r: 0, vel: 0, anda: false, rota: null, depois: null, auto: false };
  // os quadros (passo, piscar, respirar) vêm do motor único, com os mesmos tempos de todo personagem do jogo
  const J = ANIMA.ator({ nome: 'Você', contato: 1, cintura: 68, sombra: false, x: 0, y: 0, dir: 0 });
  let FOLHA = null, ALTA = null, PES = [94, 94, 94, 94], versaoFolha = 0, quadroAnt = '';
  async function vestir() {
    // valores que não existem no catálogo voltam ao padrão
    try { const M = await BONECO.carregaMeta() || BONECO.META, ok = { corte: M.cortes, rosto: M.rostos, barba: M.barbas, roupa: M.roupas, pele: Object.keys(M.peles), cor: Object.keys(M.cores), olhos: Object.keys(M.olhos) }; for (const k in ok) if (!ok[k].includes(EU.ap[k])) EU.ap[k] = BONECO.PADRAO[k];
      const L = M.camadas, vale = { olhar: L.rosto, olho2: M.olhos, cor2: M.cores, tinta: L.tintas, mecha: { pontas: 1, raiz: 1, metade: 1, frente: 1 }, altura: { baixa: 1, media: 1 }, sobr: RETRATO.SOBR }; for (const k in vale) if (EU.ap[k] != null && !Object.hasOwn(vale[k], EU.ap[k])) delete EU.ap[k];
      if (EU.ap.mecha && !EU.ap.cor2) delete EU.ap.mecha; if (EU.ap.acess) { EU.ap.acess = EU.ap.acess.filter(x => Object.hasOwn(L.acess, x)); if (!EU.ap.acess.length) delete EU.ap.acess } } catch {}
    // aparência guardada que não existe mais (ou folha que não carrega): volta para a padrão, o jogo não fica preso
    let c; try { c = await BONECO.canvas(EU.ap) } catch { EU.ap = { ...BONECO.PADRAO }; c = await BONECO.canvas(EU.ap) }   // na cor neutra: a vela é do lugar (vela, em luz())
    ALTA = EU.ap.altura ? await BONECO.canvas({ ...EU.ap, altura: undefined }).catch(() => c) : c;   // as quedas montam o corpo pelas medidas da estatura alta
    PES = pes(c); J.chao = chao(c, PES);
    ANIMA.ELENCO.jogador.rosto = [41, 12 + BONECO.desce(EU.ap)];
    FOLHA = c; J.folha = c; J.chave = ''; versaoFolha++;
    (window.requestIdleCallback || (f => setTimeout(f, 900)))(() => RETRATO.de(EU.ap, PONTE.d.genero));   // o seu desenho fica pronto antes da primeira conversa
  }
  // a linha dos pés de cada vista (o último pixel do quadro parado)
  function pes(c) {
    let x = c.getContext && c.getContext('2d');
    if (!x) { const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; x = t.getContext('2d'); x.drawImage(c, 0, 0) }
    const r = [94, 94, 94, 94];
    for (let v = 0; v < 4; v++) { const d = x.getImageData(320, v * 96, 80, 96).data; let b = 0; for (let y = 0; y < 96; y++) for (let i = 0; i < 80; i++) if (d[(y * 80 + i) * 4 + 3]) b = y; r[v] = b }
    return r;
  }
  // onde os pés pisam em cada quadro: [centro, meia largura, trechos que tocam o chão]. Medido uma vez por folha; a sombra segue isto
  function chao(c, pe) {
    let x = c.getContext && c.getContext('2d'); if (!x) { const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; x = t.getContext('2d'); x.drawImage(c, 0, 0) }
    return pe.map((b, v) => Array.from({ length: 8 }, (_, col) => {
      const d = x.getImageData(col * 80, v * 96, 80, 96).data, tem = (i, y0) => { for (let y = y0; y <= b; y++) if (d[(y * 80 + i) * 4 + 3]) return true; return false };
      let x0 = 80, x1 = 0; const T = []; for (let i = 0; i < 80; i++) { if (tem(i, b - 7)) { x0 = Math.min(x0, i); x1 = i + 1 } if (tem(i, b - 1)) { const u = T[T.length - 1]; if (u && i - u[1] < 3) u[1] = i + 1; else T.push([i, i + 1]) } }
      return x1 ? [(x0 + x1) / 2 - 40, Math.max(11, (x1 - x0) / 2 + 2), T.map(([p, q]) => [(p + q) / 2 - 40, (q - p) / 2 + 1])] : [0, 11, []];
    }));
  }
  const tmp = document.createElement('canvas'); tmp.width = 112; tmp.height = 96; const tg = tmp.getContext('2d');

  /* ---------- quem está de visita (o Galo ou o Simon na sala), com a folha do elenco ---------- */
  const NPC = {};   // id → { ator, folha, pes, ficha }
  function visitas(quem = { ...(C.npc || {}), ...(fichaHospede() || {}) }) {   // quem é do cômodo e quem está de visita nele
    MANIAS.para(); for (const k in NPC) delete NPC[k];
    for (const [id, f] of Object.entries(quem || {})) {
      const E = ANIMA.ELENCO[id]; if (!E || !E.folha) continue;
      const a = ANIMA.ator({ nome: E.nome, cintura: E.cintura, perso: E.perso, sombra: false, x: f.x, y: f.y, dir: f.dir }); if (f.pose) a.pose = f.pose;
      NPC[id] = { ator: a, ficha: f, folha: null, pes: [94, 94, 94, 94], alfa: f.oculto ? 0 : 1, ...(f.oculto ? { oculto: true, alfaAlvo: 0 } : {}) };
      // sem a folha, ninguém de visita (e o lugar dele fica livre)
      ANIMA.folha(E.folha).then(fl => { if (!NPC[id] || NPC[id].ator !== a) return; NPC[id].folha = fl; NPC[id].pes = pes(fl); a.chao = chao(fl, NPC[id].pes); a.troca(fl); if (f.lugar) MANIAS.posa(a, id, f.lugar, calmo.matches); quadroAnt = ''; ANIMA.acorda() })
        .catch(e => { console.error(e); if (NPC[id] && NPC[id].ator === a) { delete NPC[id]; BLOQ = BLOQ.filter(b => b !== f.bloq); if (f.lugar) { soltaH(); semFolha = performance.now() + 8000; etiquetas(); marcasPos(); acaoPinta() } grade() } });   // a rede falhou: a visita tenta aparecer de novo daqui a pouco
    }
  }

  // alguém some da cena (ou volta) sem sair do cômodo: o desenho esmaece, e o lugar, a ficha e o atalho dele vão junto
  function presenca(id, sim) {
    const n = NPC[id]; if (!n) return; n.alfaAlvo = sim ? 1 : 0; if (sim) n.oculto = false; if (calmo.matches) { n.alfa = n.alfaAlvo; n.oculto = !sim }
    const o = Object.keys(C.obj).find(k => C.obj[k].npc === id), b = n.ficha.bloq; if (o) { if (sim) OBJ[o] = C.obj[o]; else delete OBJ[o]; for (const e of [marcas.querySelector(`[data-o="${o}"]`), $(`#atalhos [data-ir="${o}"]`)]) if (e) e.style.display = sim ? '' : 'none' }
    if (b) { BLOQ = BLOQ.filter(x => x !== b); if (sim) BLOQ.push(b); grade() }
    quadroAnt = ''; marcasPos(); acaoPinta(); ANIMA.acorda();
  }

  /* ---------- entrada: teclas, cruz, clique ---------- */
  let guiado = false;   // uma cena leva o jogador (a Igreja): ele anda sozinho com os controles travados
  const TECLA = { ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir' };
  const segura = new Set(), dedosCruz = new Set(); let autoDe = null;   // dedosCruz: o que o dedo está apertando na cruz agora, mesmo enquanto o boneco anda sozinho (a troca de cômodo não apaga)
  let travado = true;   // janela aberta ou trocando de cômodo (começa travado até o primeiro cômodo carregar)
  addEventListener('keydown', e => {
    if (travado || (e.target.closest && e.target.closest('input,textarea'))) return;
    if (e.key === 'Shift') shift = true;
    const d = TECLA[e.code]; if (d && P.auto) { e.preventDefault(); return }   // ainda chegando ao cômodo (~1 s)
    if (d) { segura.add(d); P.rota = null; P.depois = null; P.pressa = false; pendente = null; mexeuJogador = true; e.preventDefault(); somPasso.liga(); return }
    if (e.code === 'KeyE' || ((e.code === 'Enter' || e.code === 'Space') && (e.target === document.body || e.target === cv))) { e.preventDefault(); if (!e.repeat) examina() }
  });
  addEventListener('keyup', e => { if (e.key === 'Shift') shift = false; const d = TECLA[e.code]; if (d) segura.delete(d) });
  addEventListener('blur', () => { segura.clear(); shift = false });
  /* correr: Shift no teclado; no celular, o botão fica ligado até tocar de novo (e o aparelho lembra) */
  let shift = false, corrida = false; try { corrida = localStorage.getItem('v3-correr') === '1' } catch {}
  const btCorre = $('#correr'), pintaCorre = () => { btCorre.setAttribute('aria-pressed', corrida ? 'true' : 'false') }; pintaCorre();
  btCorre.addEventListener('click', () => { corrida = !corrida; try { localStorage.setItem('v3-correr', corrida ? '1' : '0') } catch {} SOM.tocar(corrida ? 'toque' : 'passa', .4); pintaCorre(); ANIMA.acorda() });
  const correndo = () => P.foge || !P.auto && !emCena && !guiado && !atravessando && (shift || corrida || P.pressa);
  document.querySelectorAll('.cruz button').forEach(b => {
    const d = b.dataset.d;
    b.addEventListener('pointerdown', e => { e.preventDefault(); dedosCruz.add(d); if (atravessando || travado) { try { b.setPointerCapture(e.pointerId) } catch {} if (atravessando) b.classList.add('on'); return } dedoNaCruz = performance.now(); if (P.auto) { b.setPointerCapture(e.pointerId); b.classList.add('on'); SOM.tocar('passa', .2); return } b.setPointerCapture(e.pointerId); segura.add(d); P.rota = null; P.depois = null; P.pressa = false; pendente = null; mexeuJogador = true; b.classList.add('on'); somPasso.liga() });
    const solta = () => { segura.delete(d); dedosCruz.delete(d); b.classList.remove('on') };
    b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', solta); b.addEventListener('lostpointercapture', solta);
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('click', () => { if (performance.now() - dedoNaCruz < 1500 || atravessando || travado || P.auto) return; segura.add(d); P.rota = null; P.depois = null; P.pressa = false; pendente = null; mexeuJogador = true; setTimeout(() => segura.delete(d), 300) });   // Enter, Espaço ou toque do leitor de tela: um passo curto
  });
  // o objeto sob o ponto: se duas caixas se cruzam, vale quem está na frente (a base mais baixa); empate, a menor
  function sob(x, y) { let m = null, mb = -1, ma = 1e9; for (const [id, o] of Object.entries(OBJ)) if (!o.chao && dentro(o.caixa, x, y)) { const b = o.caixa[3], a = (o.caixa[2] - o.caixa[0]) * (o.caixa[3] - o.caixa[1]); if (b > mb || (b === mb && a < ma)) { mb = b; ma = a; m = id } } return m }
  function cenaXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / ES + camX, (e.clientY - r.top) / ES + camY] }
  // o dedo que cai rente a uma etiqueta vale como toque nela (8 px de folga; entre duas, a mais próxima)
  function placaPerto(e) {
    const r = mundo.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let m = null, md = 9;
    for (const el of marcas.children) { const q = el._r; if (!q || el.classList.contains('muda') || el.classList.contains('fora') || el.classList.contains('tapa') || x < q[0] - 6 || x > q[2] + 6) continue; const dy = parseFloat(el.style.marginTop) || 0, d = Math.max(q[1] + dy - y, y - q[3] - dy, 0); if (d < md) { md = d; m = el.dataset.o } }
    return m;
  }
  cv.addEventListener('pointerdown', e => {
    if (travado) return; somPasso.liga();
    const [x, y] = cenaXY(e);
    const placa = e.pointerType === 'mouse' ? null : placaPerto(e); if (placa) { aoSoltar(placa); return }
    const em = sob(x, y); if (em) { if (e.pointerType === 'mouse') vaiAte(em); else aoSoltar(em); return }
    mexeuJogador = true;
    if (P.auto) { pendente = [x, y]; alvoChao([x, y]); return }   // chegando: vira o destino
    pendente = null;
    const rota = caminho(P.x, P.y, x, y); if (rota) { P.rota = rota; P.depois = null; const ag = performance.now(); P.pressa = ag - toqueChao < 380; toqueChao = ag; alvoChao(rota[rota.length - 1]) }   // dois toques seguidos no chão: vai correndo
  });
  // no dedo, a janela só nasce depois de soltar: senão o mesmo toque apertaria um botão dela
  function aoSoltar(id) { const f = ev => { cv.removeEventListener('pointerup', f); cv.removeEventListener('pointercancel', f); if (ev.type === 'pointerup') setTimeout(() => irAte(id), 50) }; cv.addEventListener('pointerup', f); cv.addEventListener('pointercancel', f) }
  let toqueChao = -1e9;
  cv.addEventListener('pointermove', e => { if (!SIS.fino.matches) return; const [x, y] = cenaXY(e); const em = sob(x, y); cv.style.cursor = em ? 'pointer' : 'default'; if (sobre !== em) { sobre = em; if (CID === 'sala') marcasPos() } });
  cv.addEventListener('pointerleave', () => { if (sobre) { sobre = null; if (CID === 'sala') marcasPos() } });
  let sobre = null, marcaChao = null;
  function alvoChao(p) { marcaChao = { x: p[0], y: p[1], t: 0 } }
  let pendente = null, mexeuJogador = false, dedoNaCruz = 0;   // pedido feito durante a chegada: cumpre quando o boneco termina de entrar
  // o atalho tocado enquanto uma fala ainda se fecha vale assim que os controles voltam
  function irAte(id, k = 0) { if (!travado) { ANIMA.acorda(); vaiAte(id) } else if (k < 15 && !emCena && !document.body.classList.contains('janela')) setTimeout(() => irAte(id, k + 1), 100) }
  function vaiAte(id) {
    if (!OBJ[id] || OBJ[id].livre && !OBJ[id].livre()) return;
    if (P.auto) { pendente = id; return }
    pendente = null; mexeuJogador = true;
    const o = OBJ[id];
    if (o.soBotao && dentro(o.zona, P.x, P.y)) { P.rota = null; P.r = o.olha; perto = id; acaoPinta(); return }   // tocar no objeto só leva até ele: quem age é o botão
    if (dentro(o.zona, P.x, P.y) || deLonge(o)) { P.rota = null; P.depois = null; examina(id); return }
    const rota = caminho(P.x, P.y, o.alvo[0], o.alvo[1]); if (!rota) return;
    P.rota = rota; P.depois = id; P.pressa = true; alvoChao(o.alvo);
  }
  $('#acao').addEventListener('click', () => examina());

  /* ---------- examinar ---------- */
  let perto = null;
  // se duas zonas se cruzam, fica o objeto cujo ponto de parada está mais perto
  /* na Casa, ver já basta: janelas e falas se abrem de onde você estiver (tocando no objeto, ou com E no mais próximo).
     Passagens, porta, lareira, tapete e gente continuam no lugar delas: tocar leva você até lá, correndo */
  const faz = o => !!(o.abre || o.diz || o.vai || o.sai || o.pega || o.atende || o.hospede || o.link);
  const deLonge = o => !C.fora && !emCena && !!(o.abre || o.diz) && !(o.vai || o.sai || o.pega || o.atende || o.hospede || o.link);
  const paraOnde = o => { const dx = (o.caixa[0] + o.caixa[2]) / 2 - P.x, dy = o.caixa[3] - P.y; return Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0 };
  const ALCANCE = 74;
  function quemPerto() { const m = naZona(); if (m || P.auto || C.fora || emCena) return m; let r = null, md = ALCANCE; for (const [id, o] of Object.entries(OBJ)) { if (!faz(o) || o.vai || o.sai || o.soZona || (o.livre && !o.livre())) continue; const c = o.caixa, dx = Math.max(c[0] - P.x, 0, P.x - c[2]), dy = Math.max(c[1] - P.y, 0, P.y - c[3]), d = Math.hypot(dx, dy) + (paraOnde(o) === P.r ? 0 : 16) + (id === perto ? -4 : 0); if (d < md) { md = d; r = id } } return r }
  function naZona() { if (P.auto) return null; let m = null, md = 1e9; for (const [id, o] of Object.entries(OBJ)) if (dentro(o.zona, P.x, P.y) && (!o.livre || o.livre()) && (!o.exigeOlhar || P.r === o.olha)) { const d = Math.hypot(P.x - o.alvo[0], P.y - o.alvo[1]) - (id === 'sangue' ? 99 : 0); if (d < md) { md = d; m = id } } return m }
  const anuncia = t => { const oe = $('#ondeEstou'); oe.textContent = ''; requestAnimationFrame(() => { oe.textContent = t }) };
  // o aviso dourado do Sistema (visível); quem lê a tela ouve o mesmo texto uma vez só, pelo #ondeEstou
  function aviso(t) { SIS.toast(t); setTimeout(marcasPos, 350); const u = $('#toasts').lastElementChild; if (u) u.setAttribute('aria-hidden', 'true') }
  const de = o => /^(o|a|os|as) /.test(o.n) ? 'd' + o.n : 'de ' + o.n;
  function examina(id = perto, chegou) {
    if (!travado && !id) { SOM.tocar('passa', .2); anuncia(C.nada); return }
    if (!id || travado) return; const o = OBJ[id];
    const aqui = dentro(o.zona, P.x, P.y); if (!aqui && !chegou && !deLonge(o)) { vaiAte(id); return }
    P.r = aqui || chegou ? o.olha : paraOnde(o); P.anda = false; P.rota = null; P.depois = null; segura.clear();
    if (o.atende) { atende(); return }
    if (o.hospede) { falaHospede(); return }
    if (o.vai || o.sai) { atravessa(id); return }
    if (o.abre === 'ceu') { travado = true; SOM.tocar('toque', .5); CEU.abre({ folha: FOLHA, comodo: CID, fecha: () => { travado = false; ANIMA.acorda(); cv.focus({ preventScroll: true }) } }); return }
    if (o.pega) { o.pega(chegou); return }
    if (o.abre && o.abre !== 'telefone' && C.janela) { travado = true; segura.clear(); C.janela(o, { fecha: () => { travado = false; ANIMA.acorda(); cv.focus({ preventScroll: true }) } }); return }   // janelas próprias do lugar (a ficha do andar da torre, a porta da rua na sala); o telefone tem a dele
    if (o.abre) { abreJanela(o); return }
    SOM.tocar('toque', .5);
    // um link (a Confecção pelo Sistema): o 1º toque avisa e o botão de ação vira o link; o 2º toque segue (não some com o aviso)
    if (o.link) {
      if (linkPronto === id) { linkSai(o.link.url, o.link.rot); return }
      linkPronto = id; acaoPinta();
      aviso(o.link.t); anuncia(`${o.link.t} ${matchMedia('(pointer:coarse)').matches ? 'Toque' : 'Aperte E'} de novo para ${o.link.rot.charAt(0).toLowerCase() + o.link.rot.slice(1)}.`); return
    }
    const t = typeof o.diz === 'function' ? o.diz() : o.diz || `Você está perto ${de(o)}.`;
    aviso(t); anuncia(t);
  }
  let conversando = false;

  /* ---------- "Uma visita no meio da noite": a cena do dono encenada na sala (?cena=visita) ----------
     O texto é o do jogo (quarto/visita-noite.js) e o servidor guarda o passo, as escolhas e o que elas valem (a cena
     'galo-casa' de sempre). Aqui, o que acontece na sala: você chega, a noite cai, a campainha, o Galo entra, vai à cozinha (a passagem), volta e sai pela porta. Com reduzir movimento, ninguém anda: aparece no lugar. */
  let painelOff = null, ctxCena = null, noiteViva = false, emCena = false, esperaJ = null, pressa = false, foco = null, atual = null;
  // pressa: "Continuar" antes do fim — o resto do movimento acontece de uma vez. foco: para onde a câmera olha (celular)
  const camada = c => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); return d };
  const noite = camada('noite'), negro = camada('negro'), clarao = camada('clarao');
  clarao.innerHTML = '<i class="chao"></i><i class="anel"></i>';
  $('#mundo').append(noite, negro, clarao);
  // a noite não apaga o fogo: buracos de luz na lareira, nas velas, no lampião e na janela (coordenadas da arte)
  const LUZES = { sala: [[236, 151, 56], [202, 81, 22], [271, 81, 22], [165, 98, 32], [306, 128, 32], [446, 238, 40], [151, 61, 34], [477, 102, 22]] };
  let luzAnt = '', extraLuz = [];
  function luzes(forca) {
    if (!noiteViva && !forca) return;   // noite apagada (e já sumida): nada a recalcular
    const L = [...(LUZES[CID] || []), ...extraLuz]; const k = Math.round(camX / 2) + ',' + Math.round(camY / 2) + ',' + ES + ',' + Math.round(P.x / 2) + ',' + Math.round(P.y / 2) + ',' + extraLuz.length;   // de 2 em 2 px da arte
    if (k === luzAnt) return; luzAnt = k;
    // você leva uma luz fraca de ambiente (o protagonista não some na própria cena)
    const eu = `radial-gradient(circle ${38 * ES}px at ${Math.round((P.x - camX) * ES)}px ${Math.round((P.y - 22 - camY) * ES)}px, transparent 0, transparent 35%, #000 100%)`;
    const m = [eu, ...L.map(([x, y, r]) => `radial-gradient(circle ${r * ES}px at ${Math.round((x - camX) * ES)}px ${Math.round((y - camY) * ES)}px, transparent 18%, #000 100%)`)].join(',');
    noite.style.maskImage = noite.style.webkitMaskImage = m || 'none';
    noite.style.setProperty('--fogo', `${Math.round((236 - camX) * ES)}px ${Math.round((151 - camY) * ES)}px`);
  }
  const luz = (el, v, ms) => { el.style.transitionDuration = (calmo.matches || pressa ? 0 : ms) + 'ms'; el.style.opacity = v };
  const escuro = (v, ms = 900) => { if (v > 0) noiteViva = true; luzes(true); luz(noite, v, ms); if (!v && (calmo.matches || pressa || !ms)) noiteViva = false };   // a noite (mudança de luz ~900 ms; passagem de tempo ~1600 ms)
  const apaga = (v, ms = 1600) => { luz(negro, v, ms); document.body.classList.toggle('em-breu', v >= .9) };   // o breu: nada se vê
  let calado = false;   // retomando a cena: o que já passou se monta sem som
  const somCena = (() => {   // porta, campainha e o estalo da luz: sintetizados, baixinhos, no mesmo áudio do Sistema
    const a = () => SOM.ligado && !calado ? SOM.ctx() : null;
    const tom = (f, t0, dur, vol, tipo = 'sine') => { const c = a(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, c.currentTime + t0); g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t0 + dur); o.connect(g).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + .05) };
    const ruido = (t0, dur, vol, freq) => { const c = a(); if (!c) return; const n = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + t0) };
    return {
      porta() { ruido(0, .55, .22, 420); tom(70, .5, .35, .25, 'triangle') },
      fecha() { tom(62, 0, .4, .3, 'triangle'); ruido(0, .12, .2, 900) },
      campainha() { tom(784, 0, 1.1, .16); tom(622, .45, 1.4, .16) },
      lata() { ruido(0, .05, .2, 3200); tom(980, .01, .07, .1, 'triangle'); ruido(.09, .55, .07, 6200) },   // o estalo do anel e o gás
      luz() { for (const t of [.14, .45]) ruido(t, .05, .14, 2400) },   // no mesmo instante das duas quedas da luz
    };
  })();
  function jogadorVai(pontos, dir) {
    if (!pontos.length) pontos = [[P.x, P.y]];   // já está no ponto: não há o que andar, e a conversa abre
    return new Promise(ok => {
      if (calmo.matches || pressa) { const [x, y] = pontos[pontos.length - 1]; P.x = x; P.y = y; P.rota = null; P.auto = false; if (dir != null) P.r = dir; quadroAnt = ''; ANIMA.acorda(); ok(); return }
      mexeuJogador = false; P.rota = pontos.map(q => [...q]); P.auto = true; P.fimDir = dir; P.depois = null; esperaJ = ok; ANIMA.acorda();
    });
  }
  function galoVai(pontos, vira) {
    const n = NPC[QV]; if (!n) return Promise.resolve();
    if (calmo.matches || pressa) { n.ator.para(); const [x, y] = pontos[pontos.length - 1]; n.ator.x = x; n.ator.y = y; if (vira != null) n.ator.olha(vira); quadroAnt = ''; ANIMA.acorda(); return Promise.resolve() }
    const pr = n.ator.anda(pontos, { vira }); ANIMA.acorda(); return pr;
  }
  // o Galo aparece e some com um esmaecer curto (220 ms), não de uma vez
  const galoEm = (x, y, dir) => { const n = NPC[QV]; if (!n) return; n.ator.para(); n.ator.x = x; n.ator.y = y; n.ator.olha(dir); quadroAnt = ''; ANIMA.acorda() };
  function galoMostra(sim) {
    const n = NPC[QV]; if (!n) return Promise.resolve(); n.alfaAlvo = sim ? 1 : 0; if (sim) n.oculto = false;
    if (calmo.matches || pressa) { n.alfa = n.alfaAlvo; n.oculto = !sim; quadroAnt = ''; ANIMA.acorda(); return Promise.resolve() }
    ANIMA.acorda(); return espera(240);
  }
  const vira = d => { P.r = d; J.dir = d; quadroAnt = ''; ANIMA.acorda() };
  const esperas = new Set();
  const espera = ms => new Promise(ok => { if (calmo.matches || pressa) { ok(); return } const id = setTimeout(ok, ms); const f = () => { clearTimeout(id); esperas.delete(f); ok() }; esperas.add(f) });
  function adianta() {   // a próxima ação vai começar (ou a cena fecha): todo mundo chega onde ia
    pressa = true; for (const f of [...esperas]) f(); esperas.clear();
    if (P.rota) { const [x, y] = P.rota[P.rota.length - 1]; P.x = x; P.y = y; P.rota = null; P.auto = false }
    const n = NPC[QV]; if (n) { if (n.ator.rota) n.ator.conclui(); if (n.alfaAlvo != null) { n.alfa = n.alfaAlvo; n.oculto = !n.alfa } }
    quadroAnt = ''; ANIMA.acorda();
  }
  let ondeLuz = [0, 0];   // a coluna fica onde nasceu, mesmo que ele já tenha saído andando
  function revela() {   // a materialização do Sistema: uma coluna de luz ciano com faíscas quadradas, nos pés do Anfitrião
    const n = NPC[QV]; if (!n) return;
    ondeLuz = [n.ator.x, n.ator.y]; clarao.style.left = Math.round((n.ator.x - camX) * ES) + 'px'; clarao.style.top = Math.round((n.ator.y - camY) * ES) + 'px';
    clarao.style.setProperty('--es', ES);
    clarao.classList.remove('vai'); void clarao.offsetWidth; clarao.classList.add('vai'); SOM.tocar('aviso', .6);
    extraLuz = [[n.ator.x, n.ator.y - 24, 46]]; luzes(true);   // o ciano toca o tapete e o Anfitrião
    clearTimeout(clarao.t); clarao.t = setTimeout(() => { clarao.classList.remove('vai'); extraLuz = []; luzes(true) }, calmo.matches ? 1200 : 1400);
  }
  const olhaGalo = () => NPC[QV].ator.x;
  const PALCO = {
    breu: () => { apaga(1, 0); escuro(0, 0); galoEm(52, 178, 0); NPC[QV].alfa = NPC[QV].alfaAlvo = 0; NPC[QV].oculto = true; P.x = 52; P.y = 176; P.rota = null; P.auto = false; vira(0); camera(true) },
    chega: async () => { somCena.porta(); apaga(0, 1600); await espera(500); await jogadorVai([[52, 204], [150, 226]], 2) },
    portaAtras: () => somCena.fecha(),
    tempo: () => { VISITANTES.contou();   // o relógio de cima mostra o tempo recebido na hora em que ele é anunciado
      seguraTempo = false; pintaTempo();
      const q = $('#tempoQ'); q.classList.remove('sobe'); void q.offsetWidth; q.classList.add('sobe');
    },
    tempoCai: () => { VISITANTES.contou(); seguraTempo = false; pintaTempo(); const q = $('#tempoQ'); q.classList.remove('cai', 'sobe'); void q.offsetWidth; q.classList.add('cai') },
    senta: async () => { await jogadorVai([DECORA.tem('poltrona-de-veludo') ? [372, 262] : [368, 246]], 2) },   // perto da poltrona
    escurece: () => escuro(.6, 1600),
    sonho: () => apaga(1, 1600),
    campainha: async () => { apaga(0, 900); somCena.campainha(); await espera(700); vira(1) },
    galoEntra: async () => {
      foco = olhaGalo; somCena.porta(); galoEm(52, 178, 0); await galoMostra(true);
      await galoVai([[52, 206]], 2); vira(1);
    },   // fica na soleira: a coluna de luz nasce ali, com "Um Anfitrião apareceu"
    galoChega: async () => { foco = olhaGalo; await galoVai([[52, 206], [308, 234]], 2); vira(1); foco = null },
    revela: () => { revela(); return espera(300) },   // o texto entra no auge da coluna
    luzPisca: () => {
      if (calmo.matches) { luz(noite, .97, 0); clearTimeout(noite.t); noite.t = setTimeout(() => luz(noite, .82, 0), 700); somCena.luz(); return }
      noite.classList.remove('pisca'); void noite.offsetWidth; noite.classList.add('pisca'); somCena.luz();
    },
    galoInvade: async () => { foco = olhaGalo; await galoVai([[300, 214], [300, 203], [330, 196], [400, 197], [440, 206]], 2); vira(2) },   // passa por trás de você, meio corpo acima, rumo à cozinha
    galoCozinha: async () => { foco = olhaGalo; await galoVai([[482, 198], [482, 178]], 3); await galoMostra(false); foco = null },
    lata: () => { somCena.lata() },
    galoVolta: async () => {
      foco = olhaGalo; galoEm(482, 178, 0); await galoMostra(true);
      await galoVai([[482, 204], [430, 214], [330, 220], [308, 234]], 2); vira(1); foco = null;
    },
    galoPorta: async () => { foco = () => Math.min(NPC[QV].ator.x + VW * .32, (NPC[QV].ator.x + P.x) / 2);   // ele e a direção em que olha
      const ida = galoVai([[200, 238], [64, 214], [52, 200]], 2); await espera(400); vira(1); await ida },   // chega à porta olhando para você
    portaFecha: async () => { const n = NPC[QV]; n.ator.olha(3); await espera(250); await galoMostra(false); somCena.fecha(); foco = null },
  };
  /* Simon, o carteiro: a campainha, o olho mágico, a porta; ele pode entrar pela casa (a passagem) e volta à entrada */
  const olhoM = camada('olho-m'); olhoM.innerHTML = '<img alt="">'; $('#mundo').append(olhoM);
  const olhoFecha = () => { olhoM.classList.remove('on'); document.body.classList.remove('no-olho') };
  Object.assign(PALCO, {
    toca: () => { olhoFecha(); if (C.entradas) vira(3); somCena.campainha() },
    olho: () => { vira(3); olhoM.classList.add('on'); document.body.classList.add('no-olho') },
    simonPorta: async () => { olhoFecha(); somCena.porta(); await jogadorVai([[96, 212], [128, 218]], 1); vira(1); foco = null; galoEm(52, 178, 0); await galoMostra(true); await galoVai([[56, 218]], 2) },
    simonEntra: async () => { foco = olhaGalo; await galoVai([[84, 200], [300, 202], [330, 197], [460, 198], [482, 198], [482, 178]], 3); await galoMostra(false); foco = null; vira(2) },
    simonVolta: async () => { foco = olhaGalo; galoEm(482, 178, 0); await galoMostra(true); await galoVai([[482, 200], [330, 199], [300, 203], [84, 212], [56, 218]], 2); vira(1); foco = null },
    simonSai: async () => { await galoVai([[52, 186]], 3); await galoMostra(false); somCena.fecha() },
  });
  const SEM_MONTAR = new Set(['portaAtras', 'tempo', 'tempoCai', 'revela', 'luzPisca', 'lata']);   // ao retomar, som e clarão não se repetem (a campainha acende a sala: monta, muda)
  const SO_EFEITO = new Set(['portaAtras', 'escurece', 'sonho', 'luzPisca', 'tempo', 'tempoCai', 'lata']);
  noite.addEventListener('animationend', () => noite.classList.remove('pisca'));
  noite.addEventListener('transitionend', () => { if (noite.style.opacity === '0') noiteViva = false });   // os furos de luz acompanham a câmera até a noite sumir de vez
  // quem bate: o Galo vem para a visita da noite; o Simon é o primeiro a visitar a Casa
  async function atende() {
    let q = naPorta(); if (emCena || travado) return;
    if (q === 'visitante') { travado = true; const t = setTimeout(() => aviso('Abrindo…'), 800); await VISITANTES.traz(); clearTimeout(t); travado = false; if (CID !== 'sala' || emCena) return; q = naPorta() }   // quem está lá fora agora, não quem estava
    if (q === 'visitante') return recebe(true); if (q) return abreVisita(q);
    visitas(); porta(); hospeda(); proximaVisita();
  }
  const espera1 = f => new Promise(ok => { const v = (k = 0) => f() || k > 80 ? ok(!!f()) : setTimeout(v, 100, k + 1); v() });
  async function abreVisita(quem = 'galo') {
    const simon = quem === 'simon', V = simon ? window.VISITA_SIMON : window.VISITA_NOITE; if (emCena || !V) return; QV = simon ? 'simon' : 'galo'; document.body.classList.toggle('visita-simon', simon);
    travado = true; segura.clear(); P.rota = null; P.anda = false;
    if (simon) olhoM.firstChild.src = '/v3/quarto/img/olho-magico.webp';
    const demora = setTimeout(() => aviso('Abrindo…'), 800), falhou = t => { clearTimeout(demora); if (CID === 'sala') { visitas(); hospeda() } travado = false; aviso(t); anuncia(PONTE.cru(t)) };
    const E = simon ? { ok: true, fim: true } : await PONTE.dialogo({ op: 'ler', cena: V.cena });   // o Simon se conta de uma vez; o servidor só guarda como terminou
    if (!E.ok) return falhou(E.erro);
    if (CID !== 'sala') await entra('sala', null); travado = true;
    visitas({ [QV]: C.visitante[QV] }); if (!await espera1(() => !NPC[QV] || (NPC[QV].folha && FOLHA)) || !NPC[QV]) return falhou('A visita não chegou. Tente de novo.');
    clearTimeout(demora);
    const n = NPC[QV]; n.alfa = n.alfaAlvo = 0; n.oculto = true;
    somPasso.liga(); conversando = true; emCena = true; seguraTempo = false; P.rota = null; P.auto = false; autoDe = null;
    document.body.classList.add('em-cena'); campainhaOff();
    // continua de onde parou: o palco se monta de uma vez, sem som, até ali (o 1º passo daqui não existe no servidor)
    let desde = E.fim || !E.passo ? 0 : Math.min(E.passo + 1, V.passos.length - 1), destino = null;
    if (desde) {
      pressa = calado = true;
      for (const p of V.passos.slice(0, desde)) { const r = p.palco || p.esc && p.esc.flatMap(o => o.resp || []).map(o => o.palco).find(Boolean);   // na dúvida, toda resposta traz o Galo de volta
        if (r && !SEM_MONTAR.has(r)) await PALCO[r](); if ('destino' in p) destino = p.destino }
      pressa = calado = false; camera(true);
    }
    const disse = [], opcoes = {}; const acha = l => l.forEach(p => { if (p.esc) { opcoes[p.id] = p.esc; p.esc.forEach(o => acha(o.resp || [])) } }); if (simon) acha(V.passos);
    const falta = new Set(), pede = async (id, op) => { falta.add(id); const r = await PONTE.dialogo({ op, cena: V.cena, id }); if (r.ok) falta.delete(id); return r.ok };
    let tPasso = 0;
    CONVERSA.abre(ctxCena = {
      quem: QV, nome: V.nome || 'Galo', rotulo: V.titulo, roteiro: V.passos.filter(p => !p.so || p.so === PONTE.d.genero), tempo: PONTE.cru(E.tempo), fim: 'Encerrar a cena', desde, destino,
      genero: PONTE.d.genero, ganhou: false,
      falante: { [QV]: n.ator, eu: J }, folhas: { [QV]: n.folha, eu: FOLHA },
      elenco: { [QV]: ANIMA.ELENCO[QV], eu: ANIMA.ELENCO.jogador },
      passoEm: k => { clearTimeout(tPasso); if (k && !simon) tPasso = setTimeout(() => PONTE.dialogo({ op: 'passo', cena: V.cena, passo: k - 1 }), 350) },
      escolheu: async (id, i) => { if (simon) { disse.push(opcoes[id][i].op); return { ok: true } } seguraTempo = true; const r = await PONTE.dialogo({ op: 'escolher', cena: V.cena, id, opcao: i }); if (r.ganhou) ctxCena.ganhou = true; else seguraTempo = false; return r },
      efeito: id => { pede(id, 'efeito') },
      // uma ação por vez: a anterior termina (de uma vez, se ainda estava andando) antes de a próxima começar
      palco: async id => {
        if (SO_EFEITO.has(id)) { PALCO[id](); return atual }   // luz e som não apressam quem está andando
        if (id === 'revela') { atual = Promise.resolve(atual).then(() => emCena && PALCO.revela()); return atual }   // a coluna nasce quando ele para
        if (atual) { adianta(); await atual } if (!emCena) return;
        pressa = false; atual = Promise.resolve(PALCO[id] && PALCO[id]()); return atual;
      },
      pronto: () => Promise.resolve(atual), adianta, painelMudou: () => { painelOff = null },
      topoPainel: () => { const r = $('#mundo').getBoundingClientRect(); return r.top + (108 - camY) * ES },   // logo abaixo das chamas das velas (y 108 da arte): a borda não corta chama
      fecha: async () => {
        const completa = ctxCena.completa || ctxCena.saida === 'ignorou'; clearTimeout(tPasso); olhoFecha();
        adianta(); await atual; atual = null; foco = null; pressa = false; seguraTempo = false;
        noite.classList.remove('pisca'); clearTimeout(noite.t); clarao.classList.remove('vai'); extraLuz = [];
        if (completa) {   // a sala volta logo; o servidor anota por trás
          if (simon) fimSimon(ctxCena.saida === 'ignorou' ? 'ignorou' : 'atendeu', disse);
          else { concluindo = true; const cena = V.cena;
          (async () => { for (const id of [...falta]) await pede(id, 'efeito'); const ok = await PONTE.dialogo({ op: 'concluir', cena }); if (!ok.ok) { const t = ok.erro + ' A visita volta a aparecer quando a conexão voltar.'; aviso(t); anuncia(PONTE.cru(t)) } })().catch(() => {}).finally(() => { concluindo = false; if (CID === 'sala' && !emCena) { porta(); marcasPos(); acaoPinta() } }) }
        } else { apaga(1, 150); await new Promise(ok => setTimeout(ok, calmo.matches ? 0 : 170)) }   // saiu no meio: um piscar de escuro e a sala volta a ser como era
        if (completa) acabouDeSair = true;
        visitas(); hospeda(); escuro(0, 900); apaga(0, 900); pintaTempo(); emCena = false; conversando = false; travado = false; document.body.classList.remove('em-cena'); porta(); marcasPos(); acaoPinta(); ANIMA.acorda(); cv.focus({ preventScroll: true });
        if (completa) { anuncia('Fim da cena.'); if (ctxCena.saida !== 'ignorou') APRESENTA.mostra(V.quem || (simon ? 'simon' : 'galo'), simon ? {} : { titulo: 'O Fenômeno Superstar' }) } else { const t = simon ? 'A visita volta a bater na porta.' : 'A visita continua de onde parou.'; aviso(t); anuncia('Fim da cena. ' + t) }
      },
    });
  }

  async function fimSimon(fim, disse) {
    if (fim === 'atendeu') EU.visita = null;
    const r = await PONTE.visita({ fim, escolhas: disse, guardaChuva: disse.find(x => x === 'ficou' || x === 'deu') });
    if (r.ok) { if (r.guardaChuva) { SOM.tocar('premio', .6); aviso('Guarda-chuva guardado no inventário'); anuncia('Guarda-chuva guardado no inventário') } return }
    if (fim === 'atendeu') { EU.visita = 'simon'; acabouDeSair = false; if (CID === 'sala' && !emCena) { porta(); marcasPos(); acaoPinta() } aviso(r.erro + ' A visita volta a bater quando a conexão voltar.'); anuncia(PONTE.cru(r.erro)) }
  }

  /* ---------- os visitantes de sempre (quarto/visitantes.js): batem, conversam, entram e ficam na sala até a despedida ---------- */
  // onde cada visita fica, o que faz parada e para onde passeia: quarto/manias.js
  const hospede = () => { const v = VISITANTES.dentro(); return v && !(PONTE.d.galo && v.npc === 'galo') ? v : null };
  const abreLugar = l => l.precisa ? !!VISITANTES.D && DECORA.tem(l.precisa)
    : l.c !== 'quarto' || EU.etapa >= 3 && !(window.TREVOR && (TREVOR.emCena || Object.keys(TREVOR.ficha()).length && (EU.trevor || {}).fase !== 'fim')) && !(window.OCULTO && (OCULTO.acorda || OCULTO.sujo('quarto')));
  const noMeio = v => !!(v && v.conversa && !v.conversa.fim);   // a conversa parou no meio: a pessoa espera na sala
  const lugar = (v = hospede()) => v ? MANIAS.lugar(v.npc, abreLugar, noMeio(v)) : MANIAS.PADRAO;
  const fichaHospede = () => { const v = hospede(), l = lugar(v); return v && l.c === CID ? { [v.npc]: { x: l.x, y: l.y, dir: l.dir, bloq: l.bloq, lugar: l } } : null };
  const COMODO_N = { sala: 'na sala', quarto: 'no quarto', oficina: 'na oficina' };
  let bloqH = null, andaH = 0, indo = 0, apresentando = false, semFolha = 0, avisouH = '';   // o lugar dela no chão; o passeio em curso; o último cômodo avisado
  const soltaH = () => { if (bloqH) { BLOQ = BLOQ.filter(b => b !== bloqH); bloqH = null } delete OBJ.hospede; for (const k of ['sofa']) if (C.obj[k] && !OBJ[k]) OBJ[k] = C.obj[k] };
  function hospeda() {   // quem está de visita vira alguém com quem falar (a ficha, a etiqueta, o atalho e o lugar no chão)
    const v = hospede(), l = lugar(v), aqui = v && l.c === CID && NPC[v.npc]; soltaH(); if (v) BLOQ = BLOQ.filter(b => b !== l.bloq);
    if (aqui) { const n = PONTE.cru(v.nome), [ax, ay] = l.alvo, alto = l.pose === 'sentado' ? 87 : 92; BLOQ.push(bloqH = l.bloq); if (l.tira) delete OBJ[l.tira];
      OBJ.hospede = { rot: n, n: VISITANTES.artigo(v.npc), acao: 'Conversar', verbo: 'conversar', ir: `Falar com ${VISITANTES.artigo(v.npc)}`, hospede: true, zona: [ax - 20, ay - 14, ax + 18, ay + 20], olha: l.olha, alvo: l.alvo, caixa: [l.x - 18, l.y - alto + 4, l.x + 18, l.y + 2], ancora: [l.x, l.y - alto] } }
    grade(); if (aqui && !livre(P.x, P.y) && !P.auto) { const rota = caminho(P.x, P.y, ...l.alvo); if (rota && !calmo.matches) { P.rota = rota; P.depois = null } else { [P.x, P.y] = l.alvo; J.x = P.x; J.y = P.y } }
    etiquetas(); marcasPos(); acaoPinta(); quadroAnt = ''; ANIMA.acorda();
  }
  // ao entrar num cômodo sem ela: onde a visita está (uma vez por lugar)
  function dizOnde() { const v = hospede(), l = lugar(v); if (!v) { avisouH = ''; return } const k = v.npc + l.c; if (l.c === CID || avisouH === k) { avisouH = k; return } avisouH = k; const t = `${VISITANTES.maius(VISITANTES.artigo(v.npc))} está ${COMODO_N[l.c]}.`; aviso(t); anuncia(t) }
  // o caminho dela pelo chão, desviando dos móveis e de você
  function rotaDe(x0, y0, x, y) { const eu = [P.x - 9, P.y - 6, P.x + 9, P.y + 4], antes = BLOQ; BLOQ = antes.filter(b => b !== bloqH).concat([eu]); grade(); let q = caminho(x0, y0, x, y); if (!q) { BLOQ = antes.filter(b => b !== bloqH); grade(); q = caminho(x0, y0, x, y) } BLOQ = antes; grade(); return [...(q || []), [x, y]] }
  const SAI = { sala: [[446, 204], [446, 186], [440, 162]], quarto: [[448, 212], [448, 318]] }, VEM = { sala: [[440, 162], [446, 186], [446, 204]], quarto: [[448, 318], [448, 212]] };   // pela escada
  async function levaH(npc, pts, dir) { const n = NPC[npc]; if (!n) return false; const pr = n.ator.anda(pts, { vira: dir }); ANIMA.acorda(); return await pr && NPC[npc] === n }
  // levanta, vai até o lugar novo (pela escada, se for em outro cômodo) e se acomoda. Um passeio novo, uma cena ou a troca de cômodo encerra este
  async function passeia(v, l, via = []) { const q = passeia_(v, l, via), id = andaH; indo = id; try { await q } finally { if (indo === id) indo = 0 } }
  async function passeia_(v, l, via) {
    const id = ++andaH, npc = v.npc, de = CID, n = NPC[npc], ok = () => id === andaH && CID === de && !emCena && NPC[npc] === n, de0 = lugar(v), sai = de0.antes && Math.hypot(n.ator.x - de0.x, n.ator.y - de0.y) < 3 ? de0 : {};
    MANIAS.para(); MANIAS.vaiPara(l); soltaH(); grade(); etiquetas(); marcasPos(); acaoPinta(); const a = n.ator;
    if (l.c === CID) { const f = l.antes || [l.x, l.y], pts = [...(sai.antes && sai !== l ? [sai.antes] : []), ...via, ...rotaDe(...(via[via.length - 1] || sai.antes || [a.x, a.y]), ...f), [l.x, l.y]]; if (!await levaH(npc, pts, l.dir) || !ok()) return; a.parado(l.dir); MANIAS.posa(a, npc, l); hospeda(); return }
    const S = SAI[CID]; if (!await levaH(npc, [...(sai.antes ? [sai.antes] : []), ...via, ...rotaDe(...(via[via.length - 1] || sai.antes || [a.x, a.y]), ...S[0]), ...S.slice(1)], CID === 'sala' ? 3 : 0) || !ok()) return;
    n.alfaAlvo = 0; await espera(260); if (!ok()) return; visitas(C.npc || {}); avisouH = npc + l.c;
    const t = `${VISITANTES.maius(VISITANTES.artigo(npc))} ${CID === 'sala' ? 'subiu para o quarto' : 'desceu para a sala'}.`; aviso(t); anuncia(t); etiquetas(); marcasPos(); acaoPinta();
  }
  const dizVeio = (v, l) => { avisouH = v.npc + l.c; const t = `${VISITANTES.maius(VISITANTES.artigo(v.npc))} ${l.c === 'sala' ? 'desceu para a sala' : 'subiu para o quarto'}.`; aviso(t); anuncia(t) };
  // ela estava em outro cômodo e resolve vir para este: entra pela escada
  async function vem(v, l) { const q = vem_(v, l), id = andaH; indo = id; try { await q } finally { if (indo === id) indo = 0 } }
  async function vem_(v, l) {
    const id = ++andaH; MANIAS.vaiPara(l); const E = VEM[CID], npc = v.npc; visitas({ ...(C.npc || {}), [npc]: { x: E[0][0], y: E[0][1], dir: CID === 'sala' ? 0 : 3, oculto: true } });
    if (!await espera1(() => !NPC[npc] || NPC[npc].folha) || !NPC[npc] || id !== andaH || emCena) return; const n = NPC[npc], de = CID, f = l.antes || [l.x, l.y]; n.oculto = false; n.alfaAlvo = 1; dizVeio(v, l);
    if (!await levaH(npc, [...E.slice(1), ...rotaDe(...E[E.length - 1], ...f), [l.x, l.y]], l.dir) || id !== andaH || CID !== de || emCena) return; MANIAS.posa(n.ator, npc, l); hospeda();
  }
  // a cada segundo: passear, fazer uma mania ou ficar quieta porque você chegou perto
  let parouEm = 0;
  const somMania = () => { if (!document.hidden) somPasso.passo(.05, 1250) };
  setInterval(() => {
    if (!C || !entrou || document.hidden || coberta()) return; const v = hospede(); if (!v) { MANIAS.esquece(); return }
    if (!MANIAS.tem(v.npc)) return;
    const l = lugar(v), n = NPC[v.npc], ocupada = emCena || apresentando || travado || atravessando || ALCAPAO.correndo || TETO.correndo || QUEDA.correndo || (window.OCULTO && OCULTO.limpando) || (window.TREVOR && TREVOR.emCena);
    if (ocupada || (C.fora && !COMODO_N[CID])) { if (n && MANIAS.fazendo) MANIAS.larga(n.ator, v.npc, l); MANIAS.adia(4000); return }
    const longe_ = n ? Math.hypot(P.x - n.ator.x, (P.y - n.ator.y) * 1.3) : 999, encara = () => n.ator.olha(Math.abs(P.y - n.ator.y) > Math.abs(P.x - n.ator.x) ? P.y > n.ator.y ? 0 : 3 : P.x < n.ator.x ? 1 : 2);
    // passa andando por você: para, olha e dá para conversar; depois de uns segundos segue caminho (uma vez por passeio)
    if (n && n.ator.rota) { if (indo === andaH && indo && parouEm !== indo && !P.anda && longe_ < 40 && Math.hypot(n.ator.x - l.x, n.ator.y - l.y) > 30 && livre(n.ator.x, n.ator.y)) {
      const q = [[-34, 2, 2], [34, 2, 1], [0, 16, 3]].map(([dx, dy, o]) => [n.ator.x + dx, n.ator.y + dy, o]).filter(([x, y]) => livre(x, y)).sort((a, b) => Math.hypot(a[0] - P.x, a[1] - P.y) - Math.hypot(b[0] - P.x, b[1] - P.y))[0];
      if (q) { ++andaH; n.ator.para(); const X = Math.round(n.ator.x), Y = Math.round(n.ator.y); MANIAS.pausa({ id: 'caminho', c: CID, x: X, y: Y, dir: n.ator.dir, bloq: [X - 9, Y - 6, X + 9, Y + 2], alvo: [Math.round(q[0]), Math.round(q[1])], olha: q[2], caminho: true }, 4500); encara(); hospeda(); parouEm = -1 } } return }
    if (indo && indo === andaH) return;   // entrando, saindo ou esperando a folha
    if (l.caminho && !n) { MANIAS.segue(); return }
    if (l.caminho && !MANIAS.pausada && P.depois !== 'hospede') { const q = MANIAS.segue(); passeia(v, q && abreLugar(q) ? q : lugar(v)); parouEm = indo; return }
    // rede de segurança: o corpo, o cômodo e a conversa têm de bater com o lugar dela
    if (n && n.folha && !n.oculto && (l.c !== CID || Math.hypot(n.ator.x - l.x, n.ator.y - l.y) > 3)) { if (calmo.matches) { MANIAS.para(); visitas(); hospeda(); dizOnde() } else passeia(v, l); return }
    if (!n && l.c === CID) { if (performance.now() > semFolha) { visitas(); hospeda() } return }
    if (n && n.folha && (!OBJ.hospede || l.pose && !l.vira && !MANIAS.posando && !calmo.matches && MANIAS.pronta(v.npc))) { MANIAS.posa(n.ator, v.npc, l, calmo.matches); hospeda() }
    const aqui = n && n.folha && l.c === CID, perto_ = aqui && longe_ < 46;
    if (aqui && perto_) { if (MANIAS.fazendo) MANIAS.larga(n.ator, v.npc, l); if (!l.pose || l.vira) { if (MANIAS.posando) MANIAS.para(); encara() } MANIAS.adia(6000); return }
    if (aqui && l.vira && !MANIAS.posando) { n.ator.olha(l.dir); MANIAS.posa(n.ator, v.npc, l, calmo.matches) }
    if (aqui && !MANIAS.fazendo && n.ator.dir !== l.dir && !l.pose) n.ator.olha(l.dir);
    if (MANIAS.fazendo || noMeio(v) || l.caminho || P.depois === 'hospede') return;
    if (MANIAS.horaDeMudar) { const q = MANIAS.outro(abreLugar); if (!q) return MANIAS.marca(); if (Math.hypot(P.x - q.x, P.y - q.y) < 40 && q.c === CID) return MANIAS.adia(0);
      if (calmo.matches || (!aqui && q.c !== CID)) { MANIAS.vaiPara(q); if (q.c === CID || aqui) { visitas(); hospeda(); if (aqui) dizOnde(); else dizVeio(v, q) } return }   // com movimento reduzido ela troca de lugar sem andar
      return void (aqui ? passeia(v, q) : vem(v, q)) }
    if (aqui && MANIAS.horaDaMania && !calmo.matches) MANIAS.mania(n.ator, v.npc, l, somMania);
  }, 300);
  // o tapete vai ser enrolado: a visita dá uns passos para fora dele e, no fim, volta ao lugar
  async function afasta(sai, ja, onde) {
    const v = hospede(), l = lugar(v); if (!v || !NPC[v.npc] || l.c !== CID) return; if (!l.tapete && !onde) return; QV = v.npc; const a = NPC[v.npc].ator; ++andaH; MANIAS.para();
    const x = sai ? onde ? onde[0] : 392 : l.x, y = sai ? onde ? onde[1] : 212 : l.y;
    if (ja) galoEm(x, y, l.dir); else await galoVai(sai || !l.antes ? [...(sai && l.antes ? [l.antes] : []), [x, y]] : [l.antes, [x, y]], l.dir);
    if (!sai && CID === l.c && !emCena) { MANIAS.posa(a, v.npc, l, calmo.matches); hospeda() }
  }
  // de volta à sala livre: quem veio anda até o lugar dele enquanto você já pode andar
  async function acomoda(npc, anda) {
    const n = NPC[npc], v = hospede(); if (!n || !v) return hospeda(); QV = npc; const l = lugar(v);
    if (calmo.matches || !anda) { if (l.c === CID) { galoEm(l.x, l.y, l.dir); MANIAS.posa(n.ator, npc, l, calmo.matches) } else { visitas(C.npc || {}); dizOnde() } return hospeda() }
    if (l === MANIAS.PADRAO) { await galoVai([[84, 204], [300, 204], [l.x, l.y]], l.dir); if (CID !== 'sala' || emCena) return; return hospeda() }
    // à porta: você dá passagem para a frente e a visita passa por trás, longe da carta no chão
    const porta_ = CID === 'sala' && n.ator.x < 110, via = porta_ ? [[78, 204], [186, 204]] : [];
    if (porta_ && P.x < 200 && P.y < 236) { const r = livre(160, 242) && caminho(P.x, P.y, 160, 242); if (r && r.length) { P.rota = r; P.depois = null; ANIMA.acorda(); await espera(420); if (CID !== 'sala' || emCena || NPC[npc] !== n) return } }
    const pr = passeia(v, l, via); parouEm = indo; await pr;   // quem acaba de entrar vai direto ao lugar
  }
  function recebe(entrando) {
    const v = VISITANTES.porta(); if (emCena || !v) return Promise.resolve();
    const npc = v.npc, R = VISITANTES.roteiro(npc, entrando);
    return encena(npc, R.passos, { entrando, escolheu: R.escolheu, fim: 'Encerrar conversa' });
  }
  /* a cena de um visitante: `passos` prontos; ao fim, ele fica na sala, foi embora ou (ignorado) nem entrou */
  async function encena(npc, passos, { entrando, escolheu, fim, aoFim } = {}) {
    if (emCena) return; QV = npc; document.body.classList.toggle('visita-simon', npc === 'simon');
    travado = true; segura.clear(); P.rota = null; P.anda = false; const nome = PONTE.cru((VISITANTES.porta() || {}).nome || '');
    const falhou = t => { if (entrando && CID === 'sala') { visitas(); hospeda() } travado = false; aviso(t); anuncia(PONTE.cru(t)); ANIMA.acorda() }; let voando = null;
    if (entrando) { olhoM.firstChild.src = `/v3/quarto/img/olho-${npc}.webp`; visitas({ [npc]: { x: 52, y: 178, dir: 0, oculto: true } }) }
    if (!await espera1(() => !NPC[npc] || (NPC[npc].folha && FOLHA)) || !NPC[npc]) return falhou('A visita não chegou. Tente de novo.');
    const n = NPC[npc]; if (entrando) { n.alfa = n.alfaAlvo = 0; n.oculto = true }
    somPasso.liga(); conversando = true; emCena = true; P.auto = false; autoDe = null; document.body.classList.add('em-cena'); campainhaOff();
    const acha = (l, id) => { for (const p of l) { if (p.esc) { if (p.id === id && !p.foi) return p; for (const o of p.esc) { const r = o.resp && acha(o.resp, id); if (r) return r } } } };
    if (!entrando) { ++andaH; MANIAS.para(); const l = lugar(); if (NPC[npc].ator.rota) NPC[npc].ator.para(); if (l.c === CID) { galoEm(l.x, l.y, l.dir); if (l.vira) MANIAS.para(); else MANIAS.posa(n.ator, npc, l, true); await jogadorVai(caminho(P.x, P.y, ...l.alvo) || [l.alvo], l.olha); if (!l.pose || l.vira) n.ator.olha(l.olha === 1 ? 2 : 1) } }
    CONVERSA.abre(ctxCena = {
      quem: npc, nome, rotulo: 'Conversa com ' + nome, roteiro: passos, fim, leve: !entrando, saiRot: entrando ? 'Sair da cena' : 'Sair da conversa', genero: PONTE.d.genero,
      falante: { [npc]: n.ator, eu: J }, folhas: { [npc]: n.folha, eu: FOLHA }, elenco: { [npc]: ANIMA.ELENCO[npc], eu: ANIMA.ELENCO.jogador },
      escolheu: async (id, i) => { const p = acha(passos, id); if (!p) return { ok: true }; voando = escolheu(id, i, p.esc, { segura: on => { seguraTempo = on } }); const r = await voando; if (r.ok) p.foi = true; return r },
      palco: async id => { if (SO_EFEITO.has(id)) { PALCO[id](); return atual } if (atual) { adianta(); await atual } if (!emCena) return; pressa = false; atual = Promise.resolve(PALCO[id] && PALCO[id]()); return atual },
      pronto: () => Promise.resolve(atual), adianta, painelMudou: () => { painelOff = null },
      fecha: async () => {
        const inteira = ctxCena.completa, ignorou = ctxCena.saida === 'ignorou'; olhoFecha(); adianta(); await atual; const lenta = setTimeout(() => aviso('Aguarde…'), 800); await Promise.race([voando, new Promise(ok => setTimeout(ok, 8000))]).catch(() => {}); clearTimeout(lenta);   // saiu com um pedido no ar: a sala segue o que o servidor disser
        const deve = VISITANTES.deve; VISITANTES.contou();   // Tempo que a conversa ainda ia contar
        atual = null; foco = null; pressa = false; seguraTempo = false; pintaTempo();
        emCena = false; conversando = false; travado = false; document.body.classList.remove('em-cena');
        const ficou = VISITANTES.dentro();
        const volta_ = lugar(), m_ = NPC[npc]; if (!entrando && ficou && m_ && volta_.c === CID && (!volta_.pose || volta_.vira)) { m_.ator.olha(volta_.dir); MANIAS.posa(m_.ator, npc, volta_, calmo.matches) }
        if (entrando && ficou && inteira && !ignorou) { cv.focus({ preventScroll: true }); apresentando = true; try { await APRESENTA.mostra(npc) } finally { apresentando = false } if (CID !== 'sala' || emCena) return }   // a apresentação vem antes: assim se vê a visita andar até o sofá
        if (ignorou || !ficou) { if (!NPC[npc] || NPC[npc].oculto || ignorou) visitas({}) } else if (entrando && NPC[npc].oculto) { visitas() ; acomoda(npc) } else if (entrando) acomoda(npc, true);
        porta(); if (!entrando) hospeda(); etiquetas(); marcasPos(); acaoPinta(); ANIMA.acorda(); cv.focus({ preventScroll: true }); proximaVisita();
        anuncia(inteira || ignorou ? 'Fim da conversa.' : ficou ? 'A conversa continua de onde parou.' : 'Fim da conversa.');
        if (!ignorou && ficou && !entrando) { apresentando = true; try { await APRESENTA.mostra(npc) } finally { apresentando = false } }
        if (deve) { PALCO[/−/.test(deve) ? 'tempoCai' : 'tempo'](); aviso(deve.replace(/[−+][^,]+/, '<b>$&</b>')); anuncia((inteira ? '' : 'A conversa continua de onde parou. ') + deve.replaceAll('−', 'menos ').replaceAll('+', 'mais ')) }
        if (aoFim) aoFim();
      },
    });
  }
  // falar com quem está na sala: a conversa que ficou no meio, ou o que fazer com a visita
  function falaHospede() {
    const v = VISITANTES.dentro(); if (!v) return hospeda(); if (!NPC[v.npc]) visitas();
    if (v.conversa && !v.conversa.fim) return recebe(false);
    let vai = null; const Oq = VISITANTES.artigo(v.npc);
    return encena(v.npc, [{ m: `${VISITANTES.maius(Oq)} está ${{ sala: 'na sua sala', quarto: 'no seu quarto', oficina: 'na sua oficina' }[CID] || 'na sua casa'}.`, pose: 'neutro', logo: true }, { id: 'menu', esc: [{ op: 'presente', t: 'Dar um presente', acao: true }, { op: 'tchau', t: 'Despedir-se', acao: true }, { op: 'nada', t: 'Deixar para depois', acao: true }] }], {
      fim: 'Encerrar conversa', escolheu: async (id, i, esc) => { const op = esc[i].op; if (op !== 'tchau') { vai = op; return { ok: true } } const r = await VISITANTES.pede('encerrar'); if (r.ok) vai = op; return r },
      aoFim: () => { if (vai === 'tchau') despede(v.npc); else if (vai === 'presente') escolhePresente(v.npc) },
    });
  }
  async function despede(npc) {
    const n = NPC[npc], de = CID; QV = npc; const Oq = VISITANTES.maius(VISITANTES.artigo(npc)), A = n && n.ator, porta_ = CID === 'sala'; ++andaH; MANIAS.para(); soltaH(); grade();
    if (n) { const f = porta_ ? [84, 204] : SAI[CID][0]; await galoVai([...rotaDe(A.x, A.y, ...f), ...(porta_ ? [[52, 200], [52, 186]] : SAI[CID].slice(1))], porta_ ? 3 : 0); if (CID === de && NPC[npc] === n && !emCena) { if (porta_) somCena.porta(); await galoMostra(false); if (porta_) somCena.fecha(); if (!emCena) visitas(C.npc || {}) } }
    MANIAS.esquece(); avisouH = ''; if (CID === de) { aviso(`${Oq} foi embora.`); anuncia(`${Oq} foi embora.`); proximaVisita() }
  }
  function escolhePresente(npc) {
    travado = true; document.body.classList.add('janela');
    VINCULOS.presentes(npc, { fecha: r => {
      travado = false; document.body.classList.remove('janela'); ANIMA.acorda(); cv.focus({ preventScroll: true }); if (r) encena(npc, r, { fim: 'Encerrar conversa', escolheu: async () => ({ ok: true }) });
    } });
  }
  // com a sala aberta, a próxima verificação do servidor pode trazer alguém
  let tVisita = 0;
  function proximaVisita() {
    clearTimeout(tVisita); const D = VISITANTES.D; if (!D || D.porta || CID !== 'sala') return;
    tVisita = setTimeout(async () => { if (CID !== 'sala') return; if (document.hidden) return document.addEventListener('visibilitychange', proximaVisita, { once: true });   // de volta à aba, confere de novo
      await VISITANTES.traz(); if (!emCena && !travado) { porta(); marcasPos(); acaoPinta() } proximaVisita() }, Math.max(20000, Math.min(2 ** 31 - 1, D.proxima - Date.now() + 1500)));
  }

  /* ---------- quem bate à porta: a campainha toca e a porta da rua vira "Atender" ---------- */
  let tCampainha = 0;
  const campainhaOff = () => { clearTimeout(tCampainha); tCampainha = 0 };
  function porta() {   // a ficha da porta conforme houver alguém lá fora (ao entrar na sala, ao fim de uma visita)
    if (CID !== 'sala') return; const tem = naPorta(), o = C.obj.porta, antes = OBJ.porta;
    OBJ.porta = tem ? { ...o, rot: 'Visita', acao: 'Atender', verbo: 'atender', ir: 'Atender a porta', sai: false, fixa: true, atende: true, pisa: null } : o;
    if (antes && antes.rot !== OBJ.porta.rot) { const m = marcas.querySelector('[data-o="porta"] b'); if (m) m.textContent = OBJ.porta.rot; const b = $('#atalhos [data-ir="porta"]'); if (b) b.textContent = OBJ.porta.ir }
    campainhaOff(); if (!tem) return;
    let vez = 0; const toca = () => { if (CID !== 'sala' || naPorta() !== tem) return; if (!travado && !document.hidden && !coberta()) { somCena.campainha(); if (!vez) { aviso('A campainha tocou.'); anuncia('A campainha tocou. Tem alguém na porta.') } vez++ } if (vez < 3) tCampainha = setTimeout(toca, vez ? 14000 : 1200) };
    tCampainha = setTimeout(toca, 1100);
  }
  // uma tela da versão atual abriu por cima: a cena para; ao voltar, confere quem ainda está na porta
  const coberta = () => document.documentElement.classList.contains('coberto');
  document.addEventListener('ponte-volta', () => { quadroAnt = ''; ANIMA.acorda(); setTimeout(() => { if (!emCena && !document.querySelector('.veu,.of-sobre')) travado = false }, 700); traz().catch(() => {}).then(() => { if (!emCena && !document.querySelector('.veu,.of-sobre')) travado = false; if (CID === 'sala' && !emCena && !travado) { const h = hospede(); if (h ? !NPC[h.npc] || !OBJ.hospede : OBJ.hospede) { visitas(); hospeda() } } porta(); marcasPos(); acaoPinta(); ANIMA.acorda() }) });
  document.addEventListener('ponte', () => { if (CID === 'sala' && !emCena && !!OBJ.porta.atende !== !!naPorta()) { porta(); marcasPos(); acaoPinta() } });

  function abreJanela(o) {
    travado = true; document.body.classList.add('janela');
    SOM.tocar('toque', .6);
    const ctx = {
      ap: { ...EU.ap }, usado: EU.espelhoUsado, custo: EU.custo, reserva: EU.reserva, tempo: () => EST.tempoMin, atual: () => EU.ap, pecas: EU.pecas,
      peca: async p => { const r = await PONTE.peca(p.id, p.idem ||= crypto.randomUUID()); if (!r.ok) throw new Error(PONTE.cru(r.erro)); p.tem = true; pintaTempo() },
      aplica: async ap => {
        const r = await PONTE.boneco(ap); if (!r.ok) throw new Error(PONTE.cru(r.erro));
        EU.ap = r.boneco; EU.espelhoUsado = r.espelhoUsado; await vestir(); brilho = 1; return r;
      },
      fecha: () => { travado = false; ANIMA.acorda(); document.body.classList.remove('janela'); cv.focus({ preventScroll: true }); if (ctx.aviso) anuncia(ctx.aviso) },
    };
    if (o.abre === 'telefone') VINCULOS.telefone(ctx); else if (o.abre === 'espelho') JAN.espelho(ctx); else JAN.guarda(ctx);
  }

  /* ---------- passagens: escada, porta, vão. Andar até sumir e trocar de cômodo (ou sair para o Sistema) ---------- */
  let atravessando = false, vinha = null, tranca = -1e4;
  // a fala do personagem diante da porta trancada (texto do Rup), e o motivo
  const TRANCADO = ['[Ainda não é uma boa ideia entrar aqui.]', 'O andar dos quartos abre depois da sua primeira fabricação na mesa.'], avisaTranca = () => { SOM.tocar('erro', .5); aviso(`<span class="fala-t"><em>${TRANCADO[0]}</em><small>${TRANCADO[1]}</small></span>`); anuncia(TRANCADO.join(' ')) };
  function atravessa(id) {
    if (atravessando) return; const o = OBJ[id]; if (o.antes) { segura.clear(); o.antes(); return }   // a passagem tem a sua cena (o Caminho Oculto)
    if (o.vai === 'quarto' && EU.etapa < 3) { segura.clear(); P.rota = null; if (travado || performance.now() - tranca < 2500) return; tranca = performance.now();
      travado = true; traz().catch(() => {}).then(() => { travado = false; ANIMA.acorda(); if (EU.etapa >= 3) atravessa(id); else avisaTranca() }); return }   // a primeira fabricação pode ter acabado de começar: pergunta antes de recusar
    if (o.vai === 'quarto' && window.TREVOR && TREVOR.barulho(() => atravessa(id))) return;   // um barulho lá em cima (quarto/trevor.js)
    if (o.sai && C.sair) { C.sair(); return }   // o lugar tem a sua despedida
    atravessando = true; travado = true; segura.clear(); vinha = [P.x, P.y];
    P.rota = o.saida ? o.saida(P) : [[o.alvo[0], o.alvo[1]]]; P.depois = null; P.auto = true;
    SOM.tocar('passa', .5);
    if (o.sai) { if (o.aviso) anuncia(o.aviso); setTimeout(() => linkSai(), calmo.matches ? 0 : 500); return }
    setTimeout(() => muda(o.vai, CID), calmo.matches ? 0 : 380);
  }
  // a troca de cômodo: a cena escurece, o cômodo novo entra e o jogador aparece na porta por onde veio
  async function muda(id, deOnde) {
    mundo.classList.add('troca', 'apaga');
    await new Promise(ok => setTimeout(ok, calmo.matches ? 0 : 240));
    const demora = setTimeout(() => aviso('Abrindo…'), 800);
    try { await entra(id, deOnde) } catch {   // o cômodo não veio: você volta para onde estava
      atravessando = false; travado = false; P.rota = null; P.auto = false; P.depois = null; if (vinha) [P.x, P.y] = vinha; ANIMA.acorda();
      SOM.tocar('erro', .5); aviso('O cômodo não carregou. Confira a conexão.'); anuncia('O cômodo não carregou. Confira a conexão.');
    }
    clearTimeout(demora);
    mundo.classList.remove('apaga'); setTimeout(() => mundo.classList.remove('troca'), 260);   // a entrada da página (0,5 s / 0,7 s) continua a de antes
  }
  let saindo = false, linkPronto = null;
  const vaiPara = destino => /^(sala|igreja)$/.test(destino) ? PONTE.entra(destino) : PONTE.fechaCena(destino);   // outro lugar em pixel, ou o Sistema, que continua onde estava
  function linkSai(destino = (C && C.saida) || 'casa', rot = (C && C.saidaRot) || 'A planta da Casa') {
    if (saindo) return; saindo = true; travado = true;
    SOM.tocar('link');
    const SAIDA_ = destino, ROT = rot.replace(/^Abrir no /, 'O ');
    const L = document.createElement('div'); L.className = 'link'; L.setAttribute('role', 'status');
    if (calmo.matches) { L.classList.add('calmo', 'mos'); L.innerHTML = SIS.mostrador() + `<b>Voltando · ${ROT}</b>`; document.body.append(L); setTimeout(() => { vaiPara(SAIDA_) }, 180); return }
    L.classList.add('mos'); L.innerHTML = SIS.mostrador() + `<b>Voltando · ${ROT}</b>`;
    document.body.append(L); setTimeout(() => { vaiPara(SAIDA_) }, 620);   // o mostrador chega aos 0,35 s e segue o mesmo na espera do outro lugar
  }
  $('#sair').addEventListener('click', e => { e.preventDefault(); if (C && travado && !atravessando) { document.querySelector('.cv-sai:not([hidden])')?.click(); return } if (C && C.sair) { C.sair(); return } linkSai() });

  /* ---------- entrar num cômodo ---------- */
  async function entra(id, deOnde) {
    travado = true;
    const im = await arte(id);
    C = COMODOS[id]; CID = id; tamanho(C.w, C.h); OBJ = { ...C.obj }; if (C.ajusta) C.ajusta(OBJ); fundo = im; document.body.dataset.c = id;   // OBJ é cópia: a cena pode tirar alguém da sala sem mudar o cômodo
    if (!C.fora) try { localStorage.setItem('v3t-comodo', id) } catch {}
    const c = document.createElement('canvas'); c.width = SW; c.height = SH; const x = c.getContext('2d'); x.drawImage(fundo, 0, 0);
    FD = x.getImageData(0, 0, SW, SH).data;
    if (C.prepara) C.prepara(FD, SW, SH);
    BLOQ = [...C.bloq]; for (const f of Object.values(C.npc || {})) if (f.bloq) BLOQ.push(f.bloq);
    if (CID !== 'sala') acabouDeSair = false;
    porta(); aparelho(); grade(); ++andaH; MANIAS.segue(); visitas(); medir();
    // a barra, o título e os atalhos de quem não usa as setas
    document.title = 'DEVO · ' + C.titulo;
    $('.onde .k').textContent = C.k; $('.onde .n').textContent = C.n;
    cv.setAttribute('aria-label', C.rotulo);
    const lista = Object.entries(OBJ).filter(([, o]) => o.ir);
    $('#cenaAjuda').textContent = !lista.length ? '' : 'Logo depois da cena há botões para ir direto: ' + lista.map(([, o]) => o.ir.charAt(0).toLowerCase() + o.ir.slice(1)).join('; ') + '.';
    const tinha = document.activeElement && document.activeElement.closest && document.activeElement.closest('#atalhos');
    etiquetas();
    // por onde chega
    const E = C.entradas[deOnde] || C.entradas[C.entrada];
    P.rota = null; P.depois = null; P.vel = 0; P.anda = false; segura.clear(); pendente = null; mexeuJogador = false;
    perto = null; sobre = null; marcaChao = null; faisca = []; linkPronto = null;
    if (qs.get('pos') && !deOnde && !entrou) { const [px, py, pr] = qs.get('pos').split(',').map(Number); P.x = px; P.y = py; P.r = pr || 0; P.auto = false }
    else if (calmo.matches) { [P.x, P.y] = E.calmo; P.r = E.dir; P.auto = false }
    else { [P.x, P.y] = E.pos; autoDe = [P.x, P.y]; P.rota = E.rota.map(p => [...p]); P.auto = true; P.r = E.dir; P.fimDir = E.dir }
    entrou = true;
    J.x = P.x; J.y = P.y; J.dir = P.r; J.dist = 0;
    atravessando = false; saindo = false; travado = false; quadroAnt = '';
    ladoCam = P.r === 1 ? -1 : 1; ladoPend = 0;   // cada cômodo começa com a câmera olhando para onde você entra
    camera(true); marcasPos(); acaoPinta(); ANIMA.acorda();
    if (tinha || document.activeElement === document.body) cv.focus({ preventScroll: true });   // quem veio pelos atalhos continua na cena
    if (deOnde) anuncia((C.titulo || C.n) + '.');
    if (C.entrou) C.entrou();
    if (fichaHospede()) hospeda(); if (COMODO_N[CID]) setTimeout(() => { if (!emCena && !travado) dizOnde() }, 900); if (CID === 'sala') proximaVisita()
  }
  let entrou = false;
  // o telefone só existe para quem já pode receber visitas: vira a mesinha do candelabro em objeto de uso.
  let decoBloq = [];
  const decora = () => { if (CID !== 'sala') return; BLOQ = BLOQ.filter(b => !decoBloq.includes(b)); decoBloq = DECORA.bloq(); BLOQ.push(...decoBloq); if (DECORA.tem('maquina-de-fliperama')) delete OBJ.guardachuva; else OBJ.guardachuva = C.obj.guardachuva; DECORA.carrega() };
  addEventListener('decoracoes', () => { decora(); grade(); if (CID === 'sala') etiquetas(); if (CID === 'sala' && !livre(P.x, P.y) && !P.auto) { [P.x, P.y] = [270, 226]; J.x = P.x; J.y = P.y } quadroAnt = ''; ANIMA.acorda() });
  const aparelho = () => { decora(); if (CID === 'sala' && VISITANTES.D) OBJ.mesinha = { ...OBJ.mesinha, ancora: [310, 124], rot: 'Telefone', n: 'o telefone', acao: 'Usar o telefone', ir: 'Ir até o telefone', marca: false, abre: 'telefone' } };
  // só o que leva a outro lugar tem nome na cena (dono, 27/12); o resto se descobre chegando perto ou tocando
  // as etiquetas e os botões "ir direto" (refeitos quando alguém chega à sala ou vai embora)
  function etiquetas() {
    const lista = Object.entries(OBJ), foi = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.ir : null, texto = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    const at = lista.filter(([, o]) => o.ir && (!o.livre || o.livre())).map(([k, o]) => `<button data-ir="${k}">${texto(o.ir)}</button>`).join(''), ms = lista.filter(([k, o]) => o.marca !== false && (o.vai || o.sai || k === 'porta' || (CID === 'torre' && k === 'escada'))).map(([k, o]) => `<div class="marca" data-o="${k}" aria-hidden="true"><span class="l"></span><b>${texto(o.rot)}</b><kbd>E</kbd></div>`).join('');
    if ($('#atalhos')._h !== at) { $('#atalhos')._h = at; $('#atalhos').innerHTML = at; $('#atalhos').querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => irAte(b.dataset.ir); if (b.dataset.ir === foi) b.focus({ preventScroll: true }) }) }
    if (marcas._h !== ms) { marcas._h = ms; marcas.innerHTML = ms }
  }

  /* ---------- passos: madeira, bem baixinho (WebAudio, sem arquivo) ---------- */
  const somPasso = (() => {
    let ac = null, ruido = null;
    function liga() { if (ac) return; try { ac = SOM.ctx(false); if (!ac) return;   // o mesmo áudio do Sistema (um contexto só)
      const n = ac.sampleRate * .12; ruido = ac.createBuffer(1, n, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3) } catch { ac = null } }
    let lado = 0;
    function passo(vol = .09, base = 520) {
      if (!ac || !SOM.ligado) return; if (ac.state === 'suspended') ac.resume();
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), gg = ac.createGain(); s.buffer = ruido;
      f.type = 'lowpass'; f.frequency.value = base + (lado ^= 1) * 140; f.Q.value = 1.6;
      gg.gain.value = vol; s.playbackRate.value = .9 + Math.random() * .2; s.connect(f).connect(gg).connect(ac.destination); s.start();
    }
    return { liga, passo };
  })();

  /* ---------- o laço ---------- */
  const { TEMPO } = ANIMA, VEL = TEMPO.vel;   // px por segundo na arte (o mesmo de todos)
  let brilho = 0, passoAnt = -1;
  function anda(dt) {
    let dx = 0, dy = 0;
    if (!travado || atravessando || emCena || guiado) {
      if (segura.size && !emCena && !atravessando && !guiado) { if (segura.has('esq')) dx -= 1; if (segura.has('dir')) dx += 1; if (segura.has('cima')) dy -= 1; if (segura.has('baixo')) dy += 1 }
      else if (P.rota && P.rota.length) {
        const [tx, ty] = P.rota[0]; const ex = tx - P.x, ey = ty - P.y, d = Math.hypot(ex, ey);
        if (d < 1.2) { P.x = tx; P.y = ty; P.rota.shift(); if (!P.rota.length) { P.rota = null; P.pressa = false; if (P.depois) { const id = P.depois; P.depois = null; if (OBJ[id]) { P.r = OBJ[id].olha; perto = quemPerto() || perto; examina(id, true) } } } }
        else { dx = ex / d; dy = ey / d }
      }
    }
    const m = Math.hypot(dx, dy);
    if (m > 0) {
      dx /= m; dy /= m;
      const corre = correndo(), vMax = VEL * (P.auto && !emCena && !P.foge ? (autoDe ? 1.1 : .8) : corre ? 1.9 : 1), ac = vMax / TEMPO.acel;
      let resta = Infinity; if (!segura.size && P.rota && !atravessando) { resta = 0; let px = P.x, py = P.y; for (const [qx, qy] of P.rota) { resta += Math.hypot(qx - px, qy - py); px = qx; py = qy } }   // saindo por uma passagem: não freia, some andando
      P.vel = Math.min(P.vel + ac * dt, vMax, Math.sqrt(2 * ac * resta) + 4);
      const v = P.vel * dt, x0 = P.x, y0 = P.y;
      if (Math.abs(dx) > Math.abs(dy) + .05) P.r = dx < 0 ? 1 : 2; else P.r = dy < 0 ? 3 : 0;
      const livreAqui = (x, y) => P.auto || atravessando || livre(x, y);
      // num canto, desliza pelo eixo livre; o caminho só cai se não der para andar em nenhum dos dois
      let mexeu = false;
      if (livreAqui(P.x + dx * v, P.y)) { P.x += dx * v; mexeu = true }
      if (livreAqui(P.x, P.y + dy * v)) { P.y += dy * v; mexeu = true }
      if (!mexeu && P.rota) { P.rota = null; P.depois = null }
      P.anda = mexeu; if (mexeu) J.dist += Math.hypot(P.x - x0, P.y - y0) * (corre ? .72 : 1);   // correndo, a passada é mais larga
      else { J.dist = 0; P.vel = 0 }
      // pisar numa passagem andando para dentro dela também atravessa (como um evento de tocar no RPG Maker); encostar também
      if (!travado && !P.auto) for (const [id, o] of Object.entries(OBJ)) if (o.pisa && o.pisa(P, dx, dy)) { atravessa(id); break }
    } else { P.anda = false; J.dist = 0; P.vel = 0 }
    J.x = P.x; J.y = P.y; J.dir = P.r; J.movido = P.anda;
    if (P.auto && !P.rota && !atravessando) { P.auto = false; if (!pendente && !mexeuJogador) P.r = P.fimDir ?? 0; P.fimDir = null;
      // quem chegou com o dedo na cruz segue andando, sem soltar e apertar de novo; só não vale a direção que devolveria pela porta de onde veio
      if (dedosCruz.size && !travado && !emCena && !guiado && !pendente) { const hx = autoDe ? P.x - autoDe[0] : 0, hy = autoDe ? P.y - autoDe[1] : 0, V = { esq: [-1, 0], dir: [1, 0], cima: [0, -1], baixo: [0, 1] }; let foi = false; for (const d of dedosCruz) if (V[d][0] * hx + V[d][1] * hy >= 0) { segura.add(d); foi = true } if (foi) { P.rota = null; P.depois = null; P.pressa = false; mexeuJogador = true; somPasso.liga() } }
      autoDe = null; if (pendente) { const q = pendente; pendente = null; if (typeof q === 'string') vaiAte(q); else { const rota = caminho(P.x, P.y, q[0], q[1]); if (rota) { P.rota = rota; P.depois = null } } } }
    const q = P.anda ? ANIMA.pisada(J) : -1;
    if (q !== passoAnt && (q === 0 || q === 2)) somPasso.passo(...(C && C.passo || [])); passoAnt = q;
  }
  // ao fim da rota de entrada o jogador fica virado para onde a entrada manda (na oficina, para a mesa)
  let ladoCam = 1, ladoPend = 0, ladoDesde = 0, advX = 0;
  const subida = () => { const h = conversando && document.querySelector('.conversa.escolhendo') && ctxCena ? ctxCena.alturaCaixa : 0; return h ? Math.max(44, Math.round(h / ES) - 60) : 44 };
  function camera(ja) {
    // em cômodos largos a câmera olha um pouco para onde você está virado: só troca de lado depois de 150 ms virado,
    // desliza devagar (~250 ms) e não volta ao meio quando você olha para cima ou para baixo; com reduzir movimento fica fixa
    let adiante = 0;
    if (C.adiante) {
      if (calmo.matches) adiante = C.adiante;
      else {
        const lado = P.r === 2 ? 1 : P.r === 1 ? -1 : 0, ag = performance.now();
        if (lado && lado !== ladoCam && !P.auto) { if (lado !== ladoPend) { ladoPend = lado; ladoDesde = ag } else if (ag - ladoDesde > 150) ladoCam = lado } else ladoPend = 0;
        if (ja) advX = ladoCam * C.adiante; else advX += (ladoCam * C.adiante - advX) * (1 - Math.pow(.94, DT * 60));
        adiante = advX;
      }
    }
    let ox = P.x; if (emCena && NPC[QV]) { const gx = NPC[QV].ator.x; if (foco) ox = foco(); else if (!NPC[QV].oculto && Math.abs(gx - P.x) < VW - 60) ox = (gx + P.x) / 2 }
    if (emCena && conversando && document.body.classList.contains('conversa-pe')) ox -= 30;   // celular: o retrato fica à esquerda; a cena anda um pouco para o lado, e o boneco não fica embaixo dele
    camAlvoX = Math.max(0, Math.min(SW - VW, ox - VW / 2 + adiante)); camAlvoY = Math.max(0, Math.min(SH - VH, P.y - Math.min(C.camY || 40, VH * .3) - (VH < 200 ? C.camBaixa || 0 : 0) + (conversando && document.body.classList.contains('conversa-pe') ? subida() : 0) - VH / 2));   // celular conversando: a cena sobe e o painel de escolhas não raspa os pés
    if (emCena && conversando && innerHeight <= 500) camAlvoY = Math.max(0, Math.min(SH - VH, P.y - 90));   // celular deitado: a caixa ocupa metade; quem conversa fica acima dela
    if (emCena && innerHeight <= 500 && document.querySelector('.cv-painel:not([hidden])')) camAlvoY = 0;   // celular deitado com a janela aberta: na faixa de cima só a parede (nenhuma cabeça solta)
    if (emCena && document.body.classList.contains('conversa-pe') && innerHeight > 500) {   // celular em pé com a janela do Sistema: ela corta os dois na cintura
      const pn = document.querySelector('.cv-painel:not([hidden])');
      if (pn) { if (painelOff == null) painelOff = (pn.getBoundingClientRect().top - mundo.getBoundingClientRect().top) / ES; camAlvoY = Math.max(0, Math.min(SH - VH, P.y - 29 - painelOff)) } else painelOff = null;
    }
    if (C.foco) { const f = C.foco(VW, VH, ES); if (f && f.teto != null) { const k = calmo.matches ? 1 : 1 - Math.pow(.6, DT * 60); camX += (camAlvoX + (f.x - camAlvoX) * f.teto - camX) * k; camY += (camAlvoY + (f.y - camAlvoY) * f.teto - camY) * k; return } if (f) { if (f.x != null) camAlvoX = Math.max(0, Math.min(SW - VW, f.x)); if (f.y != null) camAlvoY = Math.max(0, Math.min(SH - VH + (f.sobra || 0), f.y)); if (f.v && !ja && !calmo.matches) { const k = 1 - Math.pow(f.v, DT * 60); camX += (camAlvoX - camX) * k; camY += (camAlvoY - camY) * k; return } } }   // o lugar aponta a câmera (v = mais devagar)
    if (ja || calmo.matches) { camX = camAlvoX; camY = camAlvoY } else { const k = 1 - Math.pow(.88, DT * 60); camX += (camAlvoX - camX) * k; camY += (camAlvoY - camY) * k }
  }
  // um personagem com a luz do cômodo: sombra oval sob os pés do quadro, mais escura onde eles tocam o chão, o quadro do motor, o calor das velas e o escuro das passagens
  const mk = document.createElement('canvas'), mg = mk.getContext('2d'); mk.width = 112; mk.height = 96;
  // a folha já tingida, guardada por quadro e por luz: andar no mesmo lugar não tinge de novo
  const TINTAS = new Map(), idFolha = new WeakMap(); let nFolha = 0;
  // o lado virado para a fonte acende (fio na borda e meia-luz para dentro); o outro cai para o violeta. Tudo em faixas inteiras de pixel
  function lados({ d, k, cor }) {
    const faixa = (n, tinta, modo) => { mg.globalCompositeOperation = 'copy'; mg.drawImage(tmp, 0, 0); mg.globalCompositeOperation = 'destination-out'; mg.drawImage(tmp, n, 0); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = tinta; mg.fillRect(0, 0, 112, 96); T.push([n, modo]); const c = document.createElement('canvas'); c.width = 112; c.height = 96; c.getContext('2d').drawImage(mk, 0, 0); T[T.length - 1].push(c) }, T = [];
    for (const [n, f] of [[3, .32], [7, .3], [11, .14]]) faixa(d * n, `rgba(20,9,32,${(f * k).toFixed(3)})`, 'source-atop');
    for (const [n, f] of [[1, .5], [3, .2], [7, .1]]) faixa(-d * n, `rgba(${cor},${(f * k).toFixed(3)})`, 'lighter');
    for (const [, modo, c] of T) { tg.globalCompositeOperation = modo; tg.drawImage(c, 0, 0) }
  }
  function pinta(a, folha, pe, x, y, extra) {
    const fx = Math.round(x), fy = Math.round(y), i = (Math.max(0, Math.min(SH - 1, fy)) * SW + Math.max(0, Math.min(SW - 1, fx))) * 4;
    const L = a === J && QUEDA.contra ? { quente: 0, escuro: .34, fio: { cor: '#ff8a2a', dy: 1 } } : C.luz(x, y);
    if (L.escuro < .8 && !a.semSombra) { g.globalCompositeOperation = 'multiply'; g.fillStyle = C.sombra(FD, i); 
      const [cx, meia, toca] = !a.pose && a.chao ? a.chao[a.dir][a.col] : [0, 11, []], px = a.pose ? fx : fx - (a.desvio || 0), alfa = g.globalAlpha; g.beginPath(); g.ellipse(px + cx, fy - 1, meia, 3, 0, 0, 6.283); g.fill();
      g.globalAlpha = alfa * .55; for (const [tx, tm] of toca) { g.beginPath(); g.ellipse(px + tx, fy, tm, 1.6, 0, 0, 6.283); g.fill() } g.globalAlpha = alfa; g.globalCompositeOperation = 'source-over' }
    L.quente = Math.round(L.quente * 50) / 50; L.escuro = Math.round(L.escuro * 25) / 25;
    let chave = null; if ((!a.pose || a.pose.chave) && !extra && !L.fio) {
      if (!idFolha.has(folha)) idFolha.set(folha, ++nFolha); chave = [idFolha.get(folha), a.pose ? a.pose.chave : '', a.dir, a.col, a.r, L.vela ? 1 : 0, L.quente, L.escuro, L.lado ? L.lado.d * L.lado.k + L.lado.cor : 0, L.tons || ''].join();
      const c = TINTAS.get(chave); if (c) { TINTAS.delete(chave); TINTAS.set(chave, c); g.drawImage(c, fx - 40 - (a.desvio || 0), fy - pe[a.dir]); return }
    }
    tg.clearRect(0, 0, 112, 96); tg.globalCompositeOperation = 'source-over'; if (a.pose) { tg.imageSmoothingEnabled = false; a.pose(tg) } else ANIMA.recorta(tg, a, 0, 0, folha);
    if (L.vela) { mg.globalCompositeOperation = 'copy'; mg.drawImage(tmp, 0, 0); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = 'rgb(255,237,209)'; mg.fillRect(0, 0, 112, 96); tg.globalCompositeOperation = 'multiply'; tg.drawImage(mk, 0, 0); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(255,190,120,.08)'; tg.fillRect(0, 0, 112, 96) }   // a luz de vela do Quarto, igual para todos; nos outros lugares a cor é a da arte, como nos NPCs
    tg.globalCompositeOperation = 'source-atop';
    tg.fillStyle = `rgba(255,140,70,${L.quente.toFixed(3)})`; tg.fillRect(0, 0, 112, 96);
    if (L.escuro > 0) { tg.fillStyle = `rgba(14,6,6,${L.escuro.toFixed(2)})`; tg.fillRect(0, 0, 112, 96) }
    if (L.lado) { lados(L.lado); tg.globalCompositeOperation = 'source-atop' }
    if (extra) extra();
    // a luz do lugar sobre a silhueta: tons [cor, modo] e um fio de luz na borda {cor, dx, dy} (de onde ela vem)
    for (const [cor, modo] of L.tons || []) { mg.globalCompositeOperation = 'copy'; mg.drawImage(tmp, 0, 0); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = cor; mg.fillRect(0, 0, 112, 96); tg.globalCompositeOperation = modo; tg.drawImage(mk, 0, 0) }
    if (L.fio) for (const j of [0, 1, -1]) { const fx_ = L.fio.dx || j, fy_ = L.fio.dy || j; mg.globalCompositeOperation = 'copy'; mg.drawImage(tmp, 0, 0); mg.globalCompositeOperation = 'destination-out'; mg.drawImage(tmp, fx_, fy_); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = L.fio.cor; mg.fillRect(0, 0, 112, 96); if (L.fio.ate) { const [x0, y0, x1, y1] = L.fio.ate, d = mg.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, '#000'); d.addColorStop(.45, 'rgba(0,0,0,.5)'); d.addColorStop(1, 'transparent'); mg.globalCompositeOperation = 'destination-in'; mg.fillStyle = d; mg.fillRect(0, 0, 112, 96) } tg.globalCompositeOperation = 'source-atop'; tg.drawImage(mk, 0, 0) }
    tg.globalCompositeOperation = 'source-over';
    if (chave) { let c; if (TINTAS.size > 150) { const v = TINTAS.keys().next().value; c = TINTAS.get(v); TINTAS.delete(v) } else { c = document.createElement('canvas'); c.width = 112; c.height = 96 } const q = c.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(tmp, 0, 0); TINTAS.set(chave, c) }
    g.drawImage(tmp, fx - 40 - (a.desvio || 0), fy - pe[a.dir] - Math.round(a.alto || 0));
  }
  function desenha(t) {
    if (!C || !fundo) return;
    const cx = Math.round(camX), cy = Math.round(camY);
    g.setTransform(1, 0, 0, 1, -cx, -cy);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(fundo, 0, 0);
    const vivo = !calmo.matches && !FOTO;
    if (C.atras) C.atras(g, t, vivo, DT);
    if (CID === 'sala') DECORA.parede(g, t, vivo);   // depois do céu da janela: o vaso fica na frente do vidro
    // marca do clique no chão
    if (marcaChao) { const k = Math.min(1, marcaChao.t / .35), a = 1 - marcaChao.t / .6; if (a > 0) { g.strokeStyle = `rgba(225,214,194,${a.toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(marcaChao.x) + .5, Math.round(marcaChao.y) + .5, 3 + 5 * k, 1 + 2 * k, 0, 0, 6.283); g.stroke() } }
    // os personagens, de trás para a frente (quem está mais embaixo na tela passa na frente)
    const fila = [];
    if (FOLHA) fila.push({ y: P.y, f: () => { if (J.mergulha) { g.save(); g.beginPath(); g.rect(216, 131, 47, 41); g.rect(180, 172, 120, 80); g.clip() } pinta(J, FOLHA, PES, P.x, P.y, brilho > 0 ? () => { tg.fillStyle = `rgba(255,236,200,${(brilho * .55).toFixed(2)})`; tg.fillRect(0, 0, 112, 96) } : null); if (J.mergulha) g.restore() } });
    for (const n of Object.values(NPC)) if (n.folha && !n.oculto) fila.push({ y: n.ator.y, f: () => { g.globalAlpha = n.alfa ?? 1; pinta(n.ator, n.folha, n.pes, n.ator.x, n.ator.y); g.globalAlpha = 1 } });
    // os móveis que ficam na frente de quem passa atrás deles: redesenha só os pedaços do móvel, na ordem certa
    for (const m of C.frenteDe || []) fila.push({ y: m.base, f: () => { for (const r of m.rects) { const [a, b, c, e] = r; g.drawImage(fundo, a, b, c - a, e - b, a, b, c - a, e - b) } } });
    if (CID === 'sala') fila.push(...DECORA.fila(g, t, vivo));
    fila.sort((a, b) => a.y - b.y).forEach(q => q.f());
    if (FOLHA && brilho > 0) { brilho = Math.max(0, brilho - 1.1 * DT); if (vivo) for (let k = 0; k < 2; k++) faisca.push({ x: P.x - 14 + Math.random() * 28, y: P.y - PES[P.r] + 20 + Math.random() * 70, v: 1 }) }
    // faíscas (ao trocar de aparência ou de roupa)
    for (const f of faisca) { f.y -= 30 * DT; f.v -= 1.8 * DT; g.fillStyle = `rgba(255,236,190,${Math.max(0, f.v).toFixed(2)})`; g.fillRect(Math.round(f.x), Math.round(f.y), 1, 1); if (f.v > .6) { g.fillRect(Math.round(f.x) - 1, Math.round(f.y), 3, 1); g.fillRect(Math.round(f.x), Math.round(f.y) - 1, 1, 3) } }
    faisca = faisca.filter(f => f.v > 0);
    if (C.frente) C.frente(g, t, vivo); if (CID === 'sala') QUEDA.faiscas(g, vivo ? DT : 0, true);
    // destaque do que está perto (ou sob o mouse): cantoneiras do Sistema em volta
    const d = conversando || (window.OCULTO && OCULTO.limpando) || (C.limpo && C.limpo()) || QUEDA.correndo ? null : perto || sobre;   // conversando, a cena é palco: sem cantoneiras
    if (d && OBJ[d] && !OBJ[d].soZona) {
      const o = OBJ[d], [a, b, c, e] = o.caixa, k = vivo ? (Math.sin(t / 260) + 1) / 2 : 1, m = 2 + Math.round(k);
      g.globalCompositeOperation = 'source-over'; g.fillStyle = perto ? 'rgba(225,214,194,.9)' : 'rgba(225,214,194,.55)';
      const L = 6; [[a - m, b - m, 1, 1], [c + m, b - m, -1, 1], [a - m, e + m, 1, -1], [c + m, e + m, -1, -1]].forEach(([x, y, sx_, sy_]) => { g.fillRect(sx_ > 0 ? x : x - L + 1, y, L, 1); g.fillRect(x, sy_ > 0 ? y : y - L + 1, 1, L) });
    }
    g.globalCompositeOperation = 'source-over'; g.setTransform(1, 0, 0, 1, 0, 0);
    if (QUEDA.filme) QUEDA.filme(g, t, VW, VH);
  }
  let faisca = [], DT = 1 / 60, camAnt = '', passoGalo = -1;
  function laco(dt, now) {
    DT = dt;
    if (!C || coberta()) return;
    if (FOLHA) { anda(dt); camera(false); ANIMA.atualiza(J, dt, now, !FOTO) }
    for (const n of Object.values(NPC)) if (n.folha) ANIMA.atualiza(n.ator, dt, now, !FOTO);
    if (esperaJ && !P.rota) { const f = esperaJ; esperaJ = null; f() }
    if (hospede() && NPC[hospede().npc] && !emCena) QV = hospede().npc; if ((emCena || CID !== 'torre' && hospede()) && NPC[QV]) { const a = NPC[QV].ator, q = a.rota && !NPC[QV].oculto ? ANIMA.pisada(a) : -1;   // os passos dele também soam (mais graves)
      if (q !== passoGalo && (q === 0 || q === 2)) somPasso.passo(.07, 380); passoGalo = q }
    for (const n of Object.values(NPC)) if (n.alfaAlvo != null && n.alfa !== n.alfaAlvo) { n.alfa = Math.max(0, Math.min(1, n.alfa + Math.sign(n.alfaAlvo - n.alfa) * dt / .22)); if (n.alfa === 0) n.oculto = true; quadroAnt = '' }
    if (emCena || noiteViva) luzes();
    if (emCena) { if (clarao.classList.contains('vai') && NPC[QV]) { clarao.style.setProperty('--es', ES); clarao.style.left = Math.round((ondeLuz[0] - camX) * ES) + 'px'; clarao.style.top = Math.round((ondeLuz[1] - camY) * ES) + 'px' } }
    if (marcaChao) { marcaChao.t += dt; if (marcaChao.t >= .6) marcaChao = null }   // a marca do clique some no tempo, desenhando ou não
    if (P.anda) marcasSob();
    const p = ALCAPAO.correndo || TETO.correndo || QUEDA.correndo ? perto : quemPerto(); if (p !== perto) { perto = p; acaoPinta(); marcasPos(); if (p && dentro(OBJ[p].zona, P.x, P.y)) SOM.tocar('passa', .35) }
    if (travado && !atravessando && !C.sempre && /janela|com-oficina|trono-cheio/.test(document.body.className)) return;
    // com movimento reduzido nada pulsa: só redesenha quando algo mudou
    const vivoL = !calmo.matches && !FOTO, qk = vivoL && !C.chave ? '' : [CID, C.chave ? C.chave() : 0, CID === 'sala' ? DECORA.chave() : 0, P.x, P.y, P.r, P.anda, J.col, J.r, camX, camY, perto, sobre, faisca.length, brilho, versaoFolha, atravessando, marcaChao ? Math.round(marcaChao.t * 20) : -1, Object.values(NPC).map(n => n.ator.chave + (n.folha ? 1 : 0)).join('/')].join();
    if (vivoL || qk !== quadroAnt) { quadroAnt = qk; desenha(now) }
    const cq = Math.round(camX * ES) + ',' + Math.round(camY * ES); if (cq !== camAnt && !TETO.correndo) { const yMudou = camAnt.split(',')[1] !== cq.split(',')[1]; camAnt = cq; marcasPos(); if (yMudou && emCena && ctxCena && ctxCena.camMudou) ctxCena.camMudou() }   // o topo da janela só depende da altura
  }

  /* ---------- a etiqueta do Sistema sobre o que dá para examinar ---------- */
  // nas Torres, no celular, o placar fica sobre a cena: a etiqueta que cairia embaixo dele desce
  let hudR = null;
  const sobHud = (a, b) => hudR && a < hudR.right && b > hudR.left ? hudR.bottom : 0;
  function marcasPos() {
    { const h = CID === 'torre' && innerWidth <= 760 ? $('.hud-t') : null, q = h && h.getBoundingClientRect(), m = h && mundo.getBoundingClientRect(); hudR = q && q.bottom > m.top + 4 ? { left: q.left - m.left, right: q.right - m.left, bottom: q.bottom - m.top } : null }
    if (!marcas.children.length) return;
    for (const el of marcas.children) {
      const o = OBJ[el.dataset.o]; if (!o) continue;
      el.classList.toggle('on', perto === el.dataset.o); el.classList.toggle('aponta', sobre === el.dataset.o); el.classList.toggle('muda', CID === 'sala' && !(o.vai || o.sai || o.fixa) && el.dataset.o !== 'porta');   // antes de medir: a placa aberta é mais larga que o losango
      const W = VW * ES, meia = (el.offsetWidth || 120) / 2 + 10;
      const [ca, cb, cc] = o.caixa, saida = !!(o.vai || o.sai || o.fixa), lo = Math.max(ca, camX + 12), hi = Math.min(cc, camX + VW - 12), ax = saida ? o.ancora[0] : lo > hi ? Math.max(ca, Math.min(cc, camX + VW / 2)) : Math.max(lo, Math.min(hi, o.ancora[0])), t = saida ? 0 : Math.min(1, Math.abs(o.ancora[0] - ax) / 24), ay = o.ancora[1] + (Math.max(o.ancora[1], cb + 26) - o.ancora[1]) * t;   // âncora fora da câmera: vai para o meio da parte visível do objeto
      const x0 = Math.round((ax + (o.desvio || 0) - camX) * ES) + (o.lado && (o.ancora[1] - camY) * ES < (el.offsetHeight || 28) + 8 ? o.lado : 0), x = Math.max(meia, Math.min(W - meia, x0));   // a etiqueta não sai da tela
      const topo = sobHud(x - meia, x + meia), alto = (el.offsetHeight || 28) + 8 + topo, y = Math.min(saida ? VH * ES - 4 : 1e6, Math.max(alto, Math.round((ay - camY) * ES)));   // nem por cima
      const [a, , c] = o.caixa, vis = Math.max(0, Math.min(c, camX + VW) - Math.max(a, camX)) / (c - a); if (saida) el.classList.remove('fora'); else if (vis < .25) el.classList.add('fora'); else if (vis > .35) el.classList.remove('fora');   // some abaixo de 25% à vista e volta acima de 35% (com folga, para não piscar)   // as saídas ficam sempre à vista, presas na borda
      if (saida) el.classList.toggle('cede', [OBJ.trevor, OBJ.hospede].some(o => { const q = o && o.caixa; return q && x + meia > (q[0] - camX) * ES && x - meia < (q[2] - camX) * ES && y > (q[1] - camY) * ES && y - alto < (q[3] + 26 - camY) * ES }));   // a placa da saída não cobre o Trevor nem a visita
      el.style.transform = `translate(${x}px,${y}px)`; el._r = [x - meia + 6, y - alto + 8, x + meia - 6, y];
      // o lugar está fora do quadro: a seta diz para que lado. Com folga de 12 px na volta, para não ir e vir; ao trocar de lugar, a placa nasce no novo em vez de pular
      { const m = (a + c) / 2, era = el.dataset.alem, al = !saida ? '' : m > camX + VW - (era === 'd' ? 18 : 6) ? 'd' : m < camX + (era === 'e' ? 18 : 6) ? 'e' : ''; if (era !== al) { el.dataset.alem = al; if (era !== undefined && CID === 'sala' && !calmo.matches && el.animate) el.animate([{ opacity: 0 }, {}], { duration: 180, easing: 'ease-out' }) } }
    }
    // um aviso no topo não apaga o caminho: as fileiras (e toda placa com nome) descem para baixo dele
    const mr = mundo.getBoundingClientRect(), avs = [...document.querySelectorAll('#toasts > *')].map(t => t.getBoundingClientRect()).filter(t => t.width).map(t => [t.left - mr.left, t.top - mr.top, t.right - mr.left, t.bottom - mr.top]);
    const sobAviso = (a, c) => Math.max(0, ...avs.filter(t => a < t[2] && c > t[0]).map(t => t[3] + 2));
    if (CID === 'sala' && avs.length) for (const el of marcas.children) { const q = el._r; if (!q || el.classList.contains('muda')) continue; const d = sobAviso(q[0], q[2]) + 4 - q[1]; if (d > 0 && sobAviso(q[0], q[2])) { el._r = [q[0], q[1] + d, q[2], q[3] + d]; el.style.transform = `translate(${Math.round((q[0] + q[2]) / 2)}px,${Math.round(q[3] + d)}px)` } }
    // na sala pelo celular, os destinos fora do quadro ficam em fileiras no topo, e a cena guarda as placas do que se vê
    if (CID === 'sala' && innerWidth <= 760) {
      const todas = [...marcas.children].filter(e => e._r), l = todas.filter(e => e.dataset.alem), vistas = todas.filter(e => !e.dataset.alem && !e.classList.contains('fora')), W = VW * ES, VAO = matchMedia('(pointer:coarse)').matches ? 16 : 6;   // para o dedo, mais espaço entre as fileiras
      // cada lado enche a sua fileira a partir da borda; o que não cabe (ou cairia sobre a placa de algo à vista) desce para a de baixo. As saídas vêm antes do telefone
      for (const lado of ['d', 'e']) { let u = 6, y = Math.max(6, ...avs.map(t => t[3] + 6));
        for (const e of l.filter(e => e.dataset.alem === lado).sort((p, q) => !!OBJ[p.dataset.o].fixa - !!OBJ[q.dataset.o].fixa || (lado === 'd' ? OBJ[q.dataset.o].ancora[0] - OBJ[p.dataset.o].ancora[0] : OBJ[p.dataset.o].ancora[0] - OBJ[q.dataset.o].ancora[0]))) {
          const w = e.offsetWidth || 110, h = e.offsetHeight || 28, em = () => { const x = lado === 'd' ? W - u - w : u; return [x, y, x + w, y + h] };
          for (let n = 0; n < 4; n++) { const r = em(); if (!(u > 6 && u + w > W * .66) && !vistas.some(o => r[0] < o._r[2] + 6 && r[2] > o._r[0] - 6 && r[1] < o._r[3] + 6 && r[3] > o._r[1] - 6)) break; u = 6; y += h + VAO }
          const r = em(); e._r = r; e.style.transform = `translate(${Math.round(r[0] + w / 2)}px,${Math.round(r[3])}px)`; u += w + 6 } }
    }
    // o lugar fora do quadro cede: a etiqueta dele sobe (ou desce) até não encostar em nenhuma outra
    const vis = [...marcas.children].filter(e => e._r && !e.classList.contains('fora')), bate = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] + 6 && a[3] > b[1] - 6;
    for (const el of vis) { if (!el.dataset.alem && !(el.dataset.o === 'mesinha' && !el.classList.contains('on'))) continue;   // o telefone, sempre com nome, também cede à placa de quem está perto
      for (const o of vis) { if (o === el || (o.dataset.alem && vis.indexOf(o) > vis.indexOf(el)) || !bate(el._r, o._r)) continue;
        const [a, , c] = el._r, h = el.offsetHeight || 28, cima = o._r[1] - 6, y = cima - h > Math.max(sobHud(a, c), sobAviso(a, c)) + (avs.length ? 1 : 4) ? cima : o._r[3] + 6 + h; el._r = [a, y - h, c, y]; el.style.transform = `translate(${Math.round((a + c) / 2)}px,${Math.round(y)}px)` } }
    // debaixo de um aviso a etiqueta espera a vez
    const T = [...document.querySelectorAll('#toasts > *')].map(t => t.getBoundingClientRect()), m = mundo.getBoundingClientRect(); for (const el of marcas.children) { const q = el._r; el.classList.toggle('tapa', !!q && T.some(t => t.width && bate([q[0] + m.left, q[1] + m.top, q[2] + m.left, q[3] + m.top], [t.left, t.top, t.right, t.bottom]))) }
    marcasSob();
  }
  new MutationObserver(() => { if (C) marcasPos() }).observe(document.querySelector('#toasts'), { childList: true });
  // a etiqueta que cai em cima do jogador fica transparente (ele está na cena; a etiqueta não pode parecer colada nele)
  function marcasSob() {
    const a = (P.x - 15 - camX) * ES, b = (P.y - 84 - camY) * ES, c = (P.x + 15 - camX) * ES, d = (P.y - camY) * ES;
    document.body.classList.toggle('sob-cruz', innerHeight <= 560 && a < 180 && d > VH * ES - 180);
    for (const el of marcas.children) { const q = el._r, s = !!q && q[0] < c && q[2] > a && q[1] < d && q[3] > b, h = el.offsetHeight || 28, y = s && d + 12 + h < VH * ES ? Math.round(d + 12 + h - q[3]) : 0; if (el._d !== y) { el._d = y; el.style.marginTop = y ? y + 'px' : '' } el.classList.toggle('sob', s && !y) }   // a etiqueta que cairia sobre o personagem desce para baixo dos pés
  }
  for (const q of ['pointerover', 'pointerout']) marcas.addEventListener(q, () => { if (CID === 'sala') requestAnimationFrame(() => { if (C) marcasPos() }) });
  marcas.addEventListener('pointerdown', e => { const m = e.target.closest('.marca'); if (!m || travado) return; e.preventDefault(); vaiAte(m.dataset.o) });
  function acaoPinta() {
    if (linkPronto && linkPronto !== perto) linkPronto = null;   // saiu de perto: volta a ser só examinar
    const b = $('#acao'), o = OBJ[perto]; b.disabled = !perto; $('#acaoTxt').textContent = o ? (linkPronto === perto && o.link ? o.link.rot : o.acao || 'Examinar') : 'Examinar';
    b.classList.toggle('pronto', !!perto);
    const toque = matchMedia('(pointer:coarse)').matches;
    $('#ondeEstou').textContent = o ? `Perto ${de(o)}. ${toque ? 'Toque em ' + (o.acao || 'Examinar') : 'Aperte E para ' + (o.verbo || 'examinar')}.` : '';
  }

  /* ---------- a barra ---------- */
  let seguraTempo = false;   // a cena já rendeu Tempo, mas o anúncio ainda não chegou
  function pintaTempo() { if (seguraTempo) return; $('#tempoTxt').textContent = fmtTempo(EST.tempoMin); $('#tempoQ').setAttribute('aria-label', 'Tempo: ' + fmtTempo(EST.tempoMin)) }
  $('#icSair').innerHTML = ICONE.voltar;
  const pintaTema = () => { const e = document.documentElement.dataset.tema === 'escuro'; $('#btTema').innerHTML = e ? ICONE.sol : ICONE.lua; $('#btTema').setAttribute('aria-label', e ? 'Mudar para o tema claro' : 'Mudar para o tema escuro') };
  const pintaSom = () => { $('#btSom').innerHTML = SOM.ligado ? ICONE.som : ICONE.mudo; $('#btSom').setAttribute('aria-pressed', SOM.ligado ? 'true' : 'false') };
  document.addEventListener('tema', () => pintaTema());   // trocado em outra janela
  $('#btTema').onclick = () => SIS.trocaTema();
  document.addEventListener('som', () => pintaSom()); setInterval(() => { if (!document.hidden) pintaTempo() }, 15000);
  $('#btSom').onclick = () => { SOM.ligado = !SOM.ligado; pintaSom(); SOM.tocar('toque') };
  pintaTema(); pintaSom(); pintaTempo();
  { let tinha = EST.tempoMin; document.addEventListener('tempo', () => { const caiu = tinha - EST.tempoMin > 2; tinha = EST.tempoMin; pintaTempo(); if (!caiu || seguraTempo) return; const pisca = () => { const q = $('#tempoQ'); q.classList.remove('cai'); void q.offsetWidth; q.classList.add('cai') }, B = document.body; if (!B.classList.contains('com-oficina')) return pisca(); const ob = new MutationObserver(() => { if (!B.classList.contains('com-oficina')) { ob.disconnect(); pisca() } }); ob.observe(B, { attributes: true, attributeFilter: ['class'] }) }) }   // o gasto pisca quando a oficina fecha, com a barra à vista
  if (!SIS.fino.matches) $('#dicaTeclas').hidden = true; else setTimeout(() => $('#dicaTeclas').classList.add('some'), 9000);

  // um atalho do Sistema tocado aqui dentro sai da cena e abre a tela dele
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a) return; e.preventDefault(); e.stopPropagation(); PONTE.abre(a.getAttribute('href').slice(1)) }, true);

  /* ---------- começar ---------- */
  addEventListener('resize', () => { painelOff = null }); addEventListener('resize', medir);
  cv.tabIndex = 0;
  let inicial = COMODOS[qs.get('c')] && !COMODOS[qs.get('c')].oculto ? qs.get('c') : 'sala'; if (qs.has('visita')) inicial = 'sala'; let naIgreja = inicial === 'igreja'; const naTorre = qs.get('c') === 'torre';
  // na torre, quem ainda não tem a Casa anda com o boneco de fábrica
  if (!naTorre && !naIgreja) arte(inicial).catch(() => {});   // a arte vem junto com os dados
  Promise.all([naTorre ? traz().catch(() => {}) : traz(), naIgreja && IGREJA.traz(), naTorre && TORRE.traz(qs.get('t'), qs.has('galo'))]).then(() => { if (naTorre) inicial = 'torre'; if (inicial === 'quarto' && EU.etapa < 3 && !(window.OCULTO && OCULTO.acorda)) { inicial = 'sala'; setTimeout(() => { if (CID === 'sala') avisaTranca() }, 1600) } if (naIgreja) { inicial = IGREJA.comeco(); if (inicial === 'sala') { naIgreja = false; setTimeout(() => SIS.toast(RETORNO.nega()), 1500) } } return Promise.all([arte(inicial), vestir()]) }).then(async () => {
    // quem saiu no meio do Caminho Oculto volta para onde parou, pela Casa ou pela Catedral
    if (!naTorre && window.OCULTO && !OCULTO.acorda && OCULTO.retoma()) try { await arte('oculto'); inicial = 'oculto' } catch { OCULTO.larga() }
    medir();
    await entra(inicial, null);
    PONTE.cenaPronta(); if (!naIgreja && !naTorre) { CASA.carrega(); IGREJA.traz().catch(() => {}) }   // a oficina, a mesa trabalhando e o que há lá fora
    if (qs.has('visita') && inicial === 'sala' && naPorta() === 'galo') abreVisita();
    if (qs.get('abrir') && OBJ[qs.get('abrir')]) setTimeout(() => { const id = qs.get('abrir'); P.x = OBJ[id].alvo[0]; P.y = OBJ[id].alvo[1]; P.rota = null; P.auto = false; perto = id; examina(id) }, 200);
    if (qs.get('ir') && inicial === qs.get('c')) irAte(qs.get('ir'));   // veio da planta: vai direto ao objeto tocado
    // o mesmo relógio de todos os personagens. Com "reduzir movimento" (nada pulsa) ou com uma janela aberta, ele dorme
    // quando nada se mexe e acorda com qualquer tecla, toque ou mudança de tamanho
    const janela = () => coberta() || travado && !atravessando && !(C && C.sempre) && /janela|com-oficina/.test(document.body.className);
    ANIMA.relogio(laco, () => !janela() && (J.fala || esperaJ || (C.vivo && C.vivo()) || Object.values(NPC).some(n => n.ator.fala || n.ator.rota || (n.alfaAlvo != null && n.alfa !== n.alfaAlvo)) || (!calmo.matches && !FOTO) || P.anda || P.rota || P.auto || atravessando || segura.size || marcaChao || brilho > 0 || faisca.length || Math.abs(camAlvoX - camX) > .3 || Math.abs(camAlvoY - camY) > .3));
    // click: o leitor de tela ativa só com click
    for (const ev of ['keydown', 'pointerdown', 'pointermove', 'click', 'resize', 'focus']) addEventListener(ev, () => ANIMA.acorda(), { capture: true, passive: true });
    document.body.classList.add('pronto');
  }).catch(e => { console.error(e); if (!document.body.classList.contains('pronto')) PONTE.cenaPronta(e && e.name === 'Error' && e.message ? e.message : naTorre ? 'A torre não respondeu.' : naIgreja ? 'A Catedral não respondeu.' : 'A Casa não respondeu.') });   // a página de fora oferece tentar de novo
  // uma cena do próprio cômodo (quarto/trevor.js) toma o palco e o devolve; gente(): quem está no cômodo mudou
  const cenaPropria = on => { emCena = conversando = travado = !!on; document.body.classList.toggle('em-cena', !!on); if (on) { segura.clear(); somPasso.liga() } else { etiquetas(); marcasPos(); acaoPinta(); cv.focus({ preventScroll: true }) } quadroAnt = ''; ANIMA.acorda() };
  const gente = () => { OBJ = { ...C.obj }; if (C.ajusta) C.ajusta(OBJ); BLOQ = [...C.bloq]; for (const f of Object.values(C.npc || {})) if (f.bloq) BLOQ.push(f.bloq); aparelho(); grade(); visitas(); if (fichaHospede()) hospeda(); perto = null; etiquetas(); marcasPos(); acaoPinta(); quadroAnt = ''; ANIMA.acorda() };
  window.QUARTO = { cena: cenaPropria, gente, EU, segura(on) { seguraTempo = !!on; pintaTempo() }, arte, abreVisita, guia(on) { guiado = !!on }, jogadorVai: (p, d) => jogadorVai(p, d), camera: () => ({ x: camX, y: camY, ES, VW, VH }), corta: () => { camera(true); marcasPos(); quadroAnt = '' }, refaz: () => grade(), etiquetas: () => { etiquetas(); marcasPos(); acaoPinta() }, presenca, afasta, cola: () => { J.x = P.x; J.y = P.y; J.dir = P.r; quadroAnt = ''; ANIMA.acorda() }, caminho: (x, y) => caminho(P.x, P.y, x, y), passo: (...a) => somPasso.passo(...a), ligaPasso: () => somPasso.liga(), P, J, get OBJ() { return OBJ }, livre: (x, y) => livre(x, y), EU, get C() { return C }, get CID() { return CID }, NPC, entra, get FOLHA() { return FOLHA }, get ALTA() { return ALTA || FOLHA }, traz, trava(on) { travado = !!on; if (on) { segura.clear(); P.rota = null; P.anda = false } else { ANIMA.acorda(); cv.focus({ preventScroll: true }) } }, linkSai: (u, r) => linkSai(u, r), anuncia: t => anuncia(t), aviso: t => { aviso(t); anuncia(t) }, get ocupado() { return travado || emCena }, acorda: () => { quadroAnt = ''; ANIMA.acorda() } };
})();

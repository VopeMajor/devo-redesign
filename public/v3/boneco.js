/* DEVO v3 · o boneco do jogador no navegador.
   Cada folha (corte × rosto × barba × roupa) vem pronta na cor base (pele clara, cabelo castanho, olho castanho),
   com uma imagem de classes (1 pele, 2 cabelo, 4 olho). Aqui trocamos as cores só onde a classe manda,
   pelas tabelas medidas no compor.py (jogador.json). Quadro: 80×96; folha 8 colunas × 4 linhas.
   Os pixels em que as tabelas não bastam vêm em x/<n>-<pele>.json: [cor, passo, passo…], com [-vezes, passo] repetido
   (as cores e os olhos de 25/12 vêm em y/). Rostos, mechas, acessórios e tinta são camadas por cima: ver veste(). */
window.BONECO = (() => {
  const RAIZ = '/v3/boneco/';
  const W = 80, H = 96;
  let META = null, LUT = {}, LUTN = {};
  const folhas = new Map(), tabelas = new Map();
  const PADRAO = { corte: 'curto', cor: 'castanho', rosto: 'menino', pele: 'clara', olhos: 'castanho', barba: 'sem', detalhes: [], roupa: 'uniforme' };

  async function carregaMeta() {
    if (META) return META;
    META = await fetch(RAIZ + 'jogador-2.json').then(r => { if (!r.ok) throw new Error('boneco'); return r.json() });
    for (const [de, para] of [[META.luts, LUT], [META.lutsN, LUTN]]) for (const [k, t] of Object.entries(de)) { const m = new Map(); for (const a in t) m.set(parseInt(a, 16), parseInt(t[a], 16)); para[k] = m }
    return META;
  }
  const img = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src });
  /* os passos (31/12): pernas e braços que alternam, por roupa, sem cabeça. Entram uma vez por folha, embaixo do cabelo de cada corte.
     corpo_<roupa>_c: 128 + classe onde o corpo novo manda (8 sapato, 16 barra da calça: até onde a tinta da roupa vai). Fontes: prova-sistema/animacao/andar/jogador.py */
  const corpos = new Map();
  function corpo(roupa) {
    if (!corpos.has(roupa)) corpos.set(roupa, Promise.all(['', '_c'].map(t => img(`${RAIZ}corpo_${roupa}${t}.webp`))).then(L => L.map(i => {
      const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data;
    })).catch(() => { corpos.delete(roupa); return null }));   // sem os passos novos, a folha vale como veio
    return corpos.get(roupa);
  }
  const nome = ap => `${ap.corte}_${ap.rosto}_${ap.barba}_${ap.roupa}`;
  function folha(ap) {
    const n = nome(ap);
    if (!folhas.has(n)) { const p = Promise.all([img(RAIZ + n + '.webp'), img(RAIZ + n + '_c.webp'), corpo(ap.roupa)]).then(([a, c, B]) => {
      const cv = document.createElement('canvas'); cv.width = a.width; cv.height = a.height;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(a, 0, 0); const A = g.getImageData(0, 0, a.width, a.height).data;
      g.clearRect(0, 0, a.width, a.height); g.drawImage(c, 0, 0); const C4 = g.getImageData(0, 0, a.width, a.height).data;
      const C = new Uint8Array(a.width * a.height); for (let i = 0; i < C.length; i++) C[i] = C4[i * 4];   // as classes: 1 byte por pixel
      const N = new Uint8Array(C.length);   // onde o corpo é novo: as tabelas de pixels exatos não valem ali
      if (B) for (let i = 0; i < C.length; i++) { const k = B[1][i * 4]; if (k < 128 || (C[i] & 2)) continue; N[i] = 1; C[i] = k & 31; for (let q = i * 4, z = q + 4; q < z; q++) A[q] = B[0][q] }
      return { w: a.width, h: a.height, A, C, N };
    }); folhas.set(n, p); p.catch(() => folhas.delete(n)) }   // falhou: a próxima vez baixa de novo
    const f = folhas.get(n); folhas.delete(n); folhas.set(n, f);   // a mais usada vai para o fim
    while (folhas.size > 6) folhas.delete(folhas.keys().next().value);   // no máximo 6 folhas decodificadas (~1,2 MB cada)
    return f;
  }

  /* os pixels exatos (pele e cabelo se misturando), por pele: a mesma tabela serve a todas as roupas */
  async function exatos(ap) {
    const c = `${ap.corte}_${ap.rosto}_${ap.barba}`, X = {}, pede = [];
    for (const p of new Set([ap.pele, META.base.pele])) pede.push(['x', p]);
    if (META.coresN.includes(ap.cor)) pede.push(['y', ap.pele]);
    if (META.olhosN.includes(ap.olhos)) pede.push(['y', 'olhos']);
    for (const [onde, p] of pede) {
      const n = META[onde][c], k = onde + '/' + n + '-' + p; if (!META[onde + 'p'][n].includes(p)) continue;
      if (!tabelas.has(k)) { const t = fetch(RAIZ + k + '.json').then(r => { if (!r.ok) throw new Error('boneco'); return r.json() }); tabelas.set(k, t); t.catch(() => tabelas.delete(k)) }
      Object.assign(X, await tabelas.get(k));
    }
    while (tabelas.size > 24) tabelas.delete(tabelas.keys().next().value);
    return X;
  }

  /* a folha nas cores da aparência, sem as camadas de cima */
  async function base(ap, quadro) {
    await carregaMeta(); const [F, X] = await Promise.all([folha(ap), exatos(ap)]);
    const A = F.A, C = F.C, fw = F.w;
    const [r0, c0] = quadro || [0, 0], ow = quadro ? W : F.w, oh = quadro ? H : F.h, ox = quadro ? c0 * W : 0, oy = quadro ? r0 * H : 0;
    const out = new ImageData(ow, oh), o = out.data;
    const g2o = gi => { const x = gi % fw - ox, y = (gi / fw | 0) - oy; return x < 0 || y < 0 || x >= ow || y >= oh ? -1 : (y * ow + x) * 4 };
    for (let y = 0; y < oh; y++) o.set(A.subarray(((y + oy) * fw + ox) * 4, ((y + oy) * fw + ox + ow) * 4), y * ow * 4);
    const T = META.cortesN.includes(ap.corte) ? LUTN : LUT, Lp = ap.pele !== 'clara' ? T['pele:' + ap.pele] : null, Lc = ap.cor !== 'castanho' ? T['cor:' + ap.cor] : null, Lo = ap.olhos !== 'castanho' ? T['olhos:' + ap.olhos] : null;
    if (Lp || Lc || Lo) for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
      const i = (y * ow + x) * 4; if (!o[i + 3]) continue; const cl = C[(y + oy) * fw + x + ox]; if (!cl) continue;
      const k = (o[i] << 16) | (o[i + 1] << 8) | o[i + 2]; let v;
      if ((cl & 2) && Lc && (v = Lc.get(k)) !== undefined) { } else if ((cl & 4) && Lo && (v = Lo.get(k)) !== undefined) { } else if ((cl & 1) && Lp && (v = Lp.get(k)) !== undefined) { } else continue;
      o[i] = v >> 16; o[i + 1] = (v >> 8) & 255; o[i + 2] = v & 255;
    }
    // os pixels exatos (pele e cor com o olho base), depois o que o olho muda, depois os detalhes do rosto
    const B = META.base, poe = (gi, v) => { if (F.N[gi]) return; const j = quadro ? g2o(gi) : gi * 4; if (j < 0) return; o[j] = v >> 16; o[j + 1] = (v >> 8) & 255; o[j + 2] = v & 255 };
    const aplica = L => { if (L) for (const E of L) { const v = E[0]; let gi = 0; for (let i = 1; i < E.length; i++) { if (E[i] < 0) { const d = E[i + 1]; for (let k = E[i]; k < 0; k++) poe(gi += d, v); i++ } else poe(gi += E[i], v) } } };
    aplica(X[`${ap.pele}|${ap.cor}|${B.olhos}`]);
    if (ap.olhos !== B.olhos) aplica(X[`${B.pele}|${B.cor}|${ap.olhos}`]);
    for (const d of ap.detalhes || []) { if (META.camadas.det[d]) continue; aplica(X[`d:${d}|${ap.pele}`]); aplica(X[`d:${d}|${ap.pele}|${ap.cor}`]) }
    if ((ap.detalhes || []).includes('pinta') && ap.detalhes.includes('sardas')) aplica(X[`d:pinta+sardas|${ap.pele}`]);
    return { out, classe: (x, y) => C[(y + oy) * fw + x + ox] };
  }

  /* pinta o boneco. quadro = [linha, coluna] pinta só aquele quadro (80×96), bem mais leve */
  async function pinta(ap, quadro = null, quente = false) {
    ap = { ...PADRAO, ...ap }; await carregaMeta();
    const b = ap.olhar ? { ...ap, rosto: 'menino' } : ap;   // os rostos novos entram sobre o Rosto I
    const [{ out, classe }, M2, O2] = await Promise.all([base(b, quadro), ap.mecha ? base({ ...b, cor: ap.cor2 }, quadro) : null, ap.olho2 ? base({ ...b, olhos: ap.olho2 }, quadro) : null]);
    const o = out.data;
    if (M2 || O2 || ap.olhar || ap.tinta || (ap.acess || []).length || ap.detalhes.some(d => META.camadas.det[d])) {
      if (quadro) veste(ap, o, out.width, 0, 0, quadro[0], quadro[1], classe, M2 && M2.out.data, O2 && O2.out.data);
      else for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) veste(ap, o, out.width, c * W, r * H, r, c, classe, M2 && M2.out.data, O2 && O2.out.data);
    }
    abaixa(ap.altura, o, out.width, quadro ? 1 : 8, quadro ? 1 : 4);
    if (quente) for (let i = 0; i < o.length; i += 4) {   // a luz das velas do quarto sobre o boneco (a arte aprovada não muda)
      if (!o[i + 3]) continue;
      o[i] = o[i] * .92 + 20.4; o[i + 1] = o[i + 1] * .93 * .92 + 15.2; o[i + 2] = o[i + 2] * .82 * .92 + 9.6;
    }
    return out;
  }
  /* a estatura (dono, 28/12): a alta é o desenho como veio, do tamanho do Simon; a média e a baixa perdem linhas inteiras do tronco e das
     pernas, e o resto desce. Nada é esticado: a cabeça, os pés no chão e os pixels ficam do mesmo tamanho. */
  const LINHAS = { media: [56, 72, 76, 81], baixa: [53, 57, 61, 70, 73, 76, 79, 82] };
  function abaixa(altura, o, larg, cols, lins) {
    const fora = LINHAS[altura]; if (!fora) return; const D = new Uint32Array(o.buffer, o.byteOffset, o.length / 4);
    for (let r = 0; r < lins; r++) { let de = H - 1; for (let y = H - 1; y >= 0; y--) { while (fora.includes(de)) de--; const p = (r * H + y) * larg; if (de >= 0) D.copyWithin(p, (r * H + de) * larg, (r * H + de) * larg + cols * W); else D.fill(0, p, p + cols * W); de-- } }
  }
  /* as camadas por cima de um quadro, na ordem do pecas.py: tinta da roupa, mecha, segundo olho, rosto, detalhes e acessórios.
     x0, y0 = o canto do quadro em o; r = vista (0 frente, 1 e 2 de lado, 3 costas); c = coluna (5 e 7 falam, 6 e 7 piscam) */
  function veste(ap, o, larg, x0, y0, r, c, classe, m2, o2) {
    const K = META.camadas, [dx, dy] = K.desloc[r][c], at = (x, y) => ((y + y0) * larg + x + x0) * 4, cl = (x, y) => classe(x + x0, y + y0);
    const dentro = (x, y) => x >= 0 && y >= 0 && x < W && y < H, cab = (x, y) => (cl(x, y) & 2) > 0;
    const poe = (x, y, v) => { const i = at(x, y); o[i] = v >> 16; o[i + 1] = (v >> 8) & 255; o[i + 2] = v & 255 };
    if (ap.tinta) {   // só o tecido escuro (e o colete do Social): laço, botões, camisa, pele e sapato ficam
      const T = K.tintas[ap.tinta], social = ap.roupa === 'social', G = [10, 42, 66, 104];
      for (let y = Math.max(0, 45 + dy); y < H; y++) for (let x = 0; x < W; x++) {
        const i = at(x, y); if (!o[i + 3] || (cl(x, y) & 11) || (y > 84 + dy && !(cl(x, y) & 16))) continue;
        const R = o[i], V = o[i + 1], B = o[i + 2], mn = Math.min(R, V, B); let mx = Math.max(R, V, B);
        const colete = social && R > V + 22 && R < 128 && V < 62 && B < 74 && y - dy >= 48; if (social && y - dy < 66 && mx > 84) mx = 255;
        if (!colete && !(mx < 120 && mx - mn < 34)) continue;
        const L = R * .3 + V * .59 + B * .11; let t = L <= G[0] ? 0 : L >= G[3] ? 3 : 0; if (L > G[0] && L < G[3]) { let k = 0; while (L >= G[k + 1]) k++; t = k + (L - G[k]) / (G[k + 1] - G[k]) }
        const k = Math.min(2, t | 0), f = t - k; for (let q = 0; q < 3; q++) o[i + q] = Math.floor(T[k][q] * (1 - f) + T[k + 1][q] * f + 1e-9);
      }
    }
    if (m2) {
      let a = H, z = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cab(x, y)) { if (y < a) a = y; z = y }
      a -= dy; z -= dy;
      if (z >= a) for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
        if (!cab(X, Y)) continue; const x = X - dx, y = Y - dy, q = Math.floor(x / 3), fio = (((q * 7919 + q * q) % 7) + 7) % 7; let m = 0;
        if (ap.mecha === 'pontas') { const t = y - (a + (z - a) * .56 + fio * 1.1 - 3); m = t >= 5 ? 1 : t >= 0 ? .5 : 0 }
        else if (ap.mecha === 'raiz') { const t = a + (z - a) * .26 + fio * .7 - 2 - y; m = t >= 3 ? 1 : t >= 0 ? .5 : 0 }
        else if (ap.mecha === 'metade') m = r === 1 ? 1 : r === 2 ? 0 : r === 0 ? +(x >= 41) : +(x <= 41);
        else if (r !== 3 && y >= a + 3) m = r === 0 ? +(Math.abs(x - 33 + (y - 22) * .16) <= 1.8 || Math.abs(x - 49 - (y - 22) * .16) <= 1.8) : +(Math.abs((r === 1 ? x : 80 - x) - 34 + (y - 24) * .12) <= 2.2);
        if (!m) continue; const i = at(X, Y);
        for (let q = 0; q < 3; q++) if (m === 1) o[i + q] = m2[i + q]; else { const s = o[i + q] + m2[i + q], h = s >> 1; o[i + q] = s & 1 && h & 1 ? h + 1 : h }
      }
    }
    if (o2 && r === 0) for (let y = 0; y < H; y++) for (let x = 42 + dx; x < W; x++) if (cl(x, y) & 4) { const i = at(x, y); o[i] = o2[i]; o[i + 1] = o2[i + 1]; o[i + 2] = o2[i + 2] }
    const q = c === 5 ? 'f' : c === 6 ? 'p' : c === 7 ? 'a' : 'n';
    if (ap.olhar && r < 3) {
      const cor = K.rostoCor[ap.pele], A = K.olhoCor[ap.olhos], B = K.olhoCor[ap.olho2 || ap.olhos];
      for (const [px, py, s] of K.rosto[ap.olhar][r][q]) {
        const x = px + dx, y = py + dy; if (!dentro(x, y) || !o[at(x, y) + 3] || cab(x, y)) continue;
        poe(x, y, cor[s] ?? (r === 1 || (r === 0 && px >= 42) ? B : A)[s]);
      }
    }
    if (r < 3) for (const d of ap.detalhes || []) if (K.det[d]) for (const [px, py, s] of K.det[d][r]) { const x = px + dx, y = py + dy; if (dentro(x, y) && o[at(x, y) + 3] && !cab(x, y)) poe(x, y, K.detCor[ap.pele][s]) }
    for (const n of ap.acess || []) { const F = K.acess[n][r]; for (const L of (c > 5 && F.p) || F.n) {
      let sobe = dy;
      if (L.m === 't') {   // apoia no alto do cabelo, na coluna L.x, afundando L.a
        let y = 0; const cheio = y => { for (let x = L.x - 1 + dx; x < L.x + 2 + dx; x++) if (!o[at(x, y) + 3]) return false; return true }; while (y < H && !cheio(y)) y++;
        let alt = 0; for (const p of L.p) if (p[1] >= alt) alt = p[1] + 1; sobe = Math.max(0, y + L.a - alt);
      }
      for (const [px, py, s] of L.p) {
        const x = px + dx, y = py + sobe; if (!dentro(x, y)) continue;
        if (L.m === 'p' && (cab(x, y) || !o[at(x, y) + 3])) continue; if (L.m === 'c' && !cab(x, y)) continue;
        poe(x, y, K.pal[s]); o[at(x, y) + 3] = 255;
      }
    } }
  }
  // libera as folhas decodificadas que não são a aparência atual (chamado ao fechar as janelas)
  function solta(manter = []) { const k = new Set(manter.map(a => nome({ ...PADRAO, ...a }))); for (const n of [...folhas.keys()]) if (!k.has(n)) folhas.delete(n) }
  async function canvas(ap, quente = false) {
    const d = await pinta(ap, null, quente); const cv = document.createElement('canvas'); cv.width = d.width; cv.height = d.height;
    cv.getContext('2d').putImageData(d, 0, 0); return cv;
  }
  /* a folha do Status: em cada linha, parado na coluna 0 e o meio passo na coluna 2 */
  async function folhaStatus(ap) {
    const f = await canvas(ap), c = document.createElement('canvas'); c.width = W * 3; c.height = H * 4; const g = c.getContext('2d');
    g.drawImage(f, 4 * W, 0, W, H * 4, 0, 0, W, H * 4); g.drawImage(f, W, 0, W, H * 4, 2 * W, 0, W, H * 4); solta(); return c;
  }
  return { W, H, PADRAO, desce: ap => (LINHAS[ap && ap.altura] || []).length, linhas: ap => LINHAS[ap && ap.altura] || [], folhaStatus, carregaMeta, pinta, canvas, solta, get META() { return META } };
})();

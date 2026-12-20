/* DEVO v3 · o boneco do jogador no navegador.
   Cada folha (corte × rosto × barba × roupa) vem pronta na cor base (pele clara, cabelo castanho, olho castanho),
   com uma imagem de classes (1 pele, 2 cabelo, 4 olho). Aqui trocamos as cores só onde a classe manda,
   pelas tabelas medidas no compor.py (jogador.json). Quadro: 80×96; folha 8 colunas × 4 linhas. */
window.BONECO = (() => {
  const RAIZ = new URL('sprites/', document.currentScript.src).href;
  const W = 80, H = 96;
  let META = null, LUT = {};
  const folhas = new Map();
  const PADRAO = { corte: 'curto', cor: 'castanho', rosto: 'menino', pele: 'clara', olhos: 'castanho', barba: 'sem', detalhes: [], roupa: 'uniforme' };

  async function carregaMeta() {
    if (META) return META;
    META = await fetch(RAIZ + 'jogador.json').then(r => r.json());
    for (const [k, t] of Object.entries(META.luts)) { const m = new Map(); for (const a in t) m.set(parseInt(a, 16), parseInt(t[a], 16)); LUT[k] = m }
    return META;
  }
  const img = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src });
  const nome = ap => `${ap.corte}_${ap.rosto}_${ap.barba}_${ap.roupa}`;
  function folha(ap) {
    const n = nome(ap);
    // _x.json: os pixels em que as tabelas não bastam (pele e cabelo se misturando), com a cor exata por combinação
    if (!folhas.has(n)) folhas.set(n, Promise.all([img(RAIZ + n + '.png'), img(RAIZ + n + '_c.png'), fetch(RAIZ + n + '_x.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))]).then(([a, c, X]) => {
      const cv = document.createElement('canvas'); cv.width = a.width; cv.height = a.height;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(a, 0, 0); const A = g.getImageData(0, 0, a.width, a.height).data;
      g.clearRect(0, 0, a.width, a.height); g.drawImage(c, 0, 0); const C4 = g.getImageData(0, 0, a.width, a.height).data;
      const C = new Uint8Array(a.width * a.height); for (let i = 0; i < C.length; i++) C[i] = C4[i * 4];   // as classes: 1 byte por pixel
      return { w: a.width, h: a.height, A, C, X };
    }));
    const f = folhas.get(n); folhas.delete(n); folhas.set(n, f);   // a mais usada vai para o fim
    while (folhas.size > 6) folhas.delete(folhas.keys().next().value);   // no máximo 6 folhas decodificadas (~1,2 MB cada)
    return f;
  }

  /* pinta a folha com as cores da aparência. quadro = [linha, coluna] pinta só aquele quadro (80×96), bem mais leve */
  async function pinta(ap, quadro = null, quente = false) {
    ap = { ...PADRAO, ...ap };
    await carregaMeta(); const F = await folha(ap);
    const A = F.A, C = F.C, fw = F.w;
    const [r0, c0] = quadro || [0, 0], ow = quadro ? W : F.w, oh = quadro ? H : F.h, ox = quadro ? c0 * W : 0, oy = quadro ? r0 * H : 0;
    const out = new ImageData(ow, oh), o = out.data;
    const g2o = gi => { const x = gi % fw - ox, y = (gi / fw | 0) - oy; return x < 0 || y < 0 || x >= ow || y >= oh ? -1 : (y * ow + x) * 4 };
    for (let y = 0; y < oh; y++) o.set(A.subarray(((y + oy) * fw + ox) * 4, ((y + oy) * fw + ox + ow) * 4), y * ow * 4);
    const Lp = ap.pele !== 'clara' ? LUT['pele:' + ap.pele] : null, Lc = ap.cor !== 'castanho' ? LUT['cor:' + ap.cor] : null, Lo = ap.olhos !== 'castanho' ? LUT['olhos:' + ap.olhos] : null;
    if (Lp || Lc || Lo) for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
      const i = (y * ow + x) * 4; if (!o[i + 3]) continue; const cl = C[(y + oy) * fw + x + ox]; if (!cl) continue;
      const k = (o[i] << 16) | (o[i + 1] << 8) | o[i + 2]; let v;
      if ((cl & 2) && Lc && (v = Lc.get(k)) !== undefined) { } else if ((cl & 4) && Lo && (v = Lo.get(k)) !== undefined) { } else if ((cl & 1) && Lp && (v = Lp.get(k)) !== undefined) { } else continue;
      o[i] = v >> 16; o[i + 1] = (v >> 8) & 255; o[i + 2] = v & 255;
    }
    // _x.json v2: pixels exatos (pele e cor com o olho base), depois o que o olho muda, depois os detalhes do rosto
    const B = META.base, aplica = L => { if (L) for (const [gi, v] of L) { const j = quadro ? g2o(gi) : gi * 4; if (j < 0) continue; o[j] = v >> 16; o[j + 1] = (v >> 8) & 255; o[j + 2] = v & 255 } };
    aplica(F.X[`${ap.pele}|${ap.cor}|${B.olhos}`]);
    if (ap.olhos !== B.olhos) aplica(F.X[`${B.pele}|${B.cor}|${ap.olhos}`]);
    for (const d of ap.detalhes || []) { aplica(F.X[`d:${d}|${ap.pele}`]); aplica(F.X[`d:${d}|${ap.pele}|${ap.cor}`]) }
    if ((ap.detalhes || []).includes('pinta') && ap.detalhes.includes('sardas')) aplica(F.X[`d:pinta+sardas|${ap.pele}`]);
    if (quente) for (let i = 0; i < o.length; i += 4) {   // a luz das velas do quarto sobre o boneco (a arte aprovada não muda)
      if (!o[i + 3]) continue;
      o[i] = o[i] * .92 + 20.4; o[i + 1] = o[i + 1] * .93 * .92 + 15.2; o[i + 2] = o[i + 2] * .82 * .92 + 9.6;
    }
    return out;
  }
  // libera as folhas decodificadas que não são a aparência atual (chamado ao fechar as janelas)
  function solta(manter = []) { const k = new Set(manter.map(a => nome({ ...PADRAO, ...a }))); for (const n of [...folhas.keys()]) if (!k.has(n)) folhas.delete(n) }
  async function canvas(ap, quente = false) {
    const d = await pinta(ap, null, quente); const cv = document.createElement('canvas'); cv.width = d.width; cv.height = d.height;
    cv.getContext('2d').putImageData(d, 0, 0); return cv;
  }
  return { W, H, PADRAO, carregaMeta, pinta, canvas, solta, get META() { return META } };
})();

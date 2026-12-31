/* DEVO v3 · o alçapão debaixo do tapete da sala (ideia do Rup; aprovado pelo dono em 27/12): a pessoa enrola o tapete, puxa a
   argola, o cadeado segura, e o tapete volta. Está sempre trancado e não há fala: só o movimento e o som do trinco.
   Os quadros do tapete vêm prontos em img/alcapao-3.webp (240 × 78 cada, de cima para baixo). */
window.ALCAPAO = (() => {
  const { calmo, SOM } = SIS, { tela, suave, espera, som } = QUEDA, X = 136, Y = 198, W = 240, H = 78;
  const ROLO = [262, 258, 253, 248, 243, 237, 231, 225, 219, 214], RAIO = [4, 4, 5, 5, 6, 6, 6, 7, 7, 7], ABERTO = 9, MEIO = 10, ARGOLA = 11, FORCA = 12, CEDE = 13;   // onde está o rolo em cada quadro; depois, a argola a meio e em pé, a tampa que começa a ceder e a que o cadeado segura
  let img = null, quadro = -1, correndo = false, pulou = false;
  const prepara = () => { if (!img) { img = new Image(); img.src = '/v3/quarto/img/alcapao-3.webp' } };
  let po = [], tPo = 0;   // o pó que a fresta solta no tranco
  const solta = n => { for (let i = 0; i < n; i++) po.push({ x: 240 + Math.random() * 56, y: 259 + Math.random() * 3, vx: (Math.random() - .5) * 16, vy: -7 - Math.random() * 13, v: .5 + Math.random() * .5 }) };
  const chao = g => {
    if (quadro >= 0) g.drawImage(img, 0, quadro * H, W, H, X, Y, W, H); if (!po.length) return;
    const t = performance.now(), dt = Math.min(.05, (t - tPo) / 1000); tPo = t; for (const f of po) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 22 * dt; f.v -= dt * .95; if (f.v <= 0) continue; g.fillStyle = `rgba(196,136,92,${Math.min(.75, f.v).toFixed(2)})`; g.fillRect(Math.round(f.x), Math.round(f.y), f.v > .55 ? 2 : 1, 1) } po = po.filter(f => f.v > 0);
  };
  // com a visita já no lugar dela, o tapete se mexe: ela sai de cima e depois volta (dono, 31/12). Enquanto alguém chega ou vai embora, não
  const livre = () => !!QUARTO.OBJ.hospede || !Object.values(QUARTO.NPC).some(n => n.folha && !n.oculto);
  const roda = (ms, f) => new Promise(ok => { const t0 = performance.now(), v = () => { const k = pulou ? 1 : Math.min(1, (performance.now() - t0) / ms); f(k); QUARTO.acorda(); k < 1 ? requestAnimationFrame(v) : ok() }; v() });

  async function examina() {
    if (correndo) return; correndo = true; pulou = false; let fora = true; prepara(); QUARTO.trava(true); SOM.tocar('toque', .4);
    try { await img.decode() } catch { img = null; correndo = false; QUARTO.trava(false); SIS.falha('O tapete não carregou. Tente de novo.'); return }
    const { P, J } = QUARTO, F = QUARTO.ALTA, POSE = QUEDA.poses(F); QUARTO.anuncia('Você enrola o tapete. Debaixo dele há um alçapão trancado com um cadeado.');
    const fim = () => { quadro = -1; J.pose = null; J.desvio = 0; J.semSombra = false; P.x = 208; P.y = 274; P.r = 0; QUARTO.cola(); QUARTO.corta(); correndo = false; QUARTO.trava(false) };
    if (calmo.matches) {   // sem movimento: o alçapão aparece, o trinco soa e o tapete volta
      QUARTO.afasta(true); quadro = ABERTO; P.x = 214; P.y = 262; P.r = 2; QUARTO.cola(); QUARTO.corta(); som.trinco(); let sai; const cedo = e => { if (!e || e.key === 'Escape') { if (e) e.preventDefault(); sai() } }, larga = SIS.camada(() => cedo()); document.addEventListener('keydown', cedo); await Promise.race([espera(2200), new Promise(ok => { sai = ok })]); larga(); document.removeEventListener('keydown', cedo); QUARTO.afasta(false); fim(); return;
    }
    QUEDA.cobre(true);
    const pula = document.createElement('button'); pula.type = 'button'; pula.className = 'queda-pula'; pula.textContent = 'Pular'; const adianta = () => { pulou = true; QUARTO.afasta(fora, true); pula.classList.add('off'); som.cala() }; pula.onclick = adianta;
    const tecla = e => { if (e.key === 'Tab') { e.preventDefault(); pula.focus() } else if (e.key === 'Escape') { e.preventDefault(); adianta() } }, larga = SIS.camada(adianta); document.addEventListener('keydown', tecla);
    document.body.append(pula); setTimeout(() => pula.classList.add('on'), 500);
    // os passos de quem anda ou empurra: a folha da pessoa; `baixa` dobra um pouco o corpo sobre o rolo
    const passo = (lin, col, baixa = 0) => { J.pose = g => g.drawImage(F, col * 80, lin * 96, 80, 96, 0, baixa + Math.round(94 - 94 * QUEDA.porte()), 80, Math.round(96 * QUEDA.porte()) - baixa) };
    let pisou = 0; const anda = (x, y, ms, lin, baixa) => { const x0 = P.x, y0 = P.y, n = Math.max(2, Math.round(ms / 150)); P.r = lin; pisou = -1; return roda(ms, k => { P.x = x0 + (x - x0) * k; P.y = y0 + (y - y0) * k; const q = Math.floor(k * n); if (q !== pisou && k < 1) { pisou = q; if (q % 2) QUARTO.passo(.05, 480) } passo(lin, k < 1 ? q % 4 : 4, baixa); QUARTO.cola() }) };
    const veste = (c, dx = 0, dy = 0) => { J.pose = g => g.drawImage(c, dx, dy + Math.round(94 - 94 * QUEDA.porte()), c.width, Math.round(c.height * QUEDA.porte())) }, som1 = (n, ...a) => { if (!pulou) som[n](...a) };
    // vai até a beira, à esquerda do alçapão, agacha e empurra o rolo na direção da lareira; os pés seguem no chão já descoberto
    await Promise.all([anda(208, 274, 60 + Math.hypot(P.x - 208, P.y - 274) * 9, P.x > 210 ? 1 : 2), QUARTO.afasta(true)]); await roda(90, () => passo(3, 4)); await roda(170, () => veste(POSE.empurra[0]));
    som1('pano', 1.15); const ps = () => { P.y = ROLO[quadro] + RAIO[quadro] + 7 };
    await roda(1250, k => { const e = suave(k), r = 266 - 52 * e; quadro = Math.max(0, ROLO.findLastIndex(v => v >= r - .5)); P.r = 3; ps(); veste(POSE.empurra[Math.floor(k * 9) % 4]); QUARTO.cola() }); quadro = ABERTO; som1('batePano');
    await roda(170, () => veste(POSE.empurra[0])); await roda(120, () => passo(3, 4)); await anda(222, 262, 420, 2); await roda(200, () => passo(2, 4));
    // pega a argola, puxa com o corpo todo, e o cadeado segura. Duas vezes
    P.x = 230; await roda(150, () => veste(POSE.pega)); quadro = MEIO; som1('argola'); await roda(90, () => {}); quadro = ARGOLA; await roda(260, () => {});
    for (const ms of [360, 520]) {
      quadro = FORCA; await roda(ms, k => veste(POSE.puxa[Math.floor(k * ms / 65) % 2])); quadro = CEDE; veste(POSE.puxa[1], -1); som1('trinco'); if (!pulou) { tPo = performance.now(); solta(12) }
      await roda(150, () => {}); quadro = ARGOLA; veste(POSE.tranco, 1); await roda(80, () => {}); veste(POSE.tranco); await roda(210, () => {});
    }
    veste(POSE.pega); quadro = MEIO; await roda(80, () => {}); quadro = ABERTO; som1('argola'); await roda(120, () => {}); P.x = 222; passo(2, 4); await roda(560, () => {});
    // passa por cima do rolo, agacha atrás dele e o traz de volta
    { const x0 = P.x, y0 = P.y; P.r = 3; await roda(680, k => { P.x = x0 + (208 - x0) * k; P.y = y0 + (206 - y0) * k; const ar = k > .5 && k < .97, h = ar ? Math.round(8 * Math.sin((k - .5) / .47 * Math.PI) ** .6) : 0, col = ar ? (k < .74 ? 1 : 3) : Math.floor(k * 6) % 4; J.semSombra = ar; J.pose = g => g.drawImage(F, col * 80, 288, 80, 96, 0, -h, 80, 96); QUARTO.cola() }); J.semSombra = false } if (!pulou) QUARTO.passo(.06, 420);
    P.r = 0; passo(0, 4); await roda(110, () => QUARTO.cola()); J.semSombra = true; P.y = 212; await roda(150, () => { veste(POSE.traz[0]); QUARTO.cola() }); som1('pano', 1);
    await roda(1050, k => { const e = suave(k), r = 214 + 52 * e, n = Math.max(0, ROLO.findLastIndex(v => v >= r - .5)); quadro = n; P.y = ROLO[n] - RAIO[n] + 5; veste(POSE.traz[Math.floor(k * 8) % 4]); QUARTO.cola() }); quadro = -1; som1('batePano'); await roda(130, () => veste(POSE.traz[0])); J.semSombra = false;
    fora = false; await Promise.all([pulou || anda(208, 274, 220, 0), QUARTO.afasta(false, pulou)]);
    larga(); document.removeEventListener('keydown', tecla); pula.remove(); som.cala(); QUEDA.cobre(false); fim();
  }
  return { prepara, chao, livre, examina, get correndo() { return correndo } };
})();

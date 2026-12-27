/* DEVO v3 · o alçapão debaixo do tapete da sala (ideia do Rup; aprovado pelo dono em 27/12): a pessoa enrola o tapete, puxa a
   argola, o cadeado segura, e o tapete volta. Está sempre trancado e não há fala: só o movimento e o som do trinco.
   Os quadros do tapete vêm prontos em img/alcapao.webp (240 × 78 cada, de cima para baixo). */
window.ALCAPAO = (() => {
  const { calmo, SOM } = SIS, { tela, suave, espera, som } = QUEDA, X = 136, Y = 198, W = 240, H = 78;
  const ROLO = [262, 256, 248, 240, 231, 222, 214], ABERTO = 6, ARGOLA = 7, CEDE = 8;   // onde está o rolo em cada quadro; depois, a argola em pé e a tampa que cede um dedo
  let img = null, quadro = -1, correndo = false, pulou = false;
  const prepara = () => { if (!img) { img = new Image(); img.src = '/v3/quarto/img/alcapao.webp' } };
  const chao = g => { if (quadro >= 0) g.drawImage(img, 0, quadro * H, W, H, X, Y, W, H) };
  // ninguém mexe no tapete com visita em casa
  const livre = () => !Object.values(QUARTO.NPC).some(n => n.folha && !n.oculto) && !QUARTO.OBJ.hospede;
  const roda = (ms, f) => new Promise(ok => { const t0 = performance.now(), v = () => { const k = pulou ? 1 : Math.min(1, (performance.now() - t0) / ms); f(k); QUARTO.acorda(); k < 1 ? requestAnimationFrame(v) : ok() }; v() });

  async function examina() {
    if (correndo) return; correndo = true; pulou = false; prepara(); QUARTO.trava(true); SOM.tocar('toque', .4);
    try { await img.decode() } catch { correndo = false; QUARTO.trava(false); SIS.toast('O tapete não carregou. Tente de novo.'); return }
    const { P, J } = QUARTO, F = QUARTO.FOLHA, POSE = QUEDA.poses(F); QUARTO.anuncia('Você enrola o tapete. Debaixo dele há um alçapão trancado com um cadeado.');
    const fim = () => { quadro = -1; J.pose = null; J.desvio = 0; P.x = 214; P.y = 274; P.r = 0; QUARTO.cola(); QUARTO.corta(); correndo = false; QUARTO.trava(false) };
    if (calmo.matches) {   // sem movimento: o alçapão aparece, o trinco soa e o tapete volta
      quadro = ABERTO; P.x = 214; P.y = 262; P.r = 2; QUARTO.cola(); QUARTO.corta(); som.trinco(); await espera(2200); fim(); return;
    }
    QUEDA.cobre(true);
    const pula = document.createElement('button'); pula.type = 'button'; pula.className = 'queda-pula'; pula.textContent = 'Pular'; const adianta = () => { pulou = true; pula.classList.add('off'); som.cala() }; pula.onclick = adianta;
    const tecla = e => { if (e.key === 'Tab') { e.preventDefault(); pula.focus() } else if (e.key === 'Escape') { e.preventDefault(); adianta() } }, solta = SIS.camada(adianta); document.addEventListener('keydown', tecla);
    document.body.append(pula); setTimeout(() => pula.classList.add('on'), 500);
    // os passos de quem anda ou empurra: a folha da pessoa; `baixa` dobra um pouco o corpo sobre o rolo
    const passo = (lin, col, baixa = 0) => { J.pose = g => g.drawImage(F, col * 80, lin * 96, 80, 96, 0, baixa, 80, 96 - baixa) };
    let pisou = 0; const anda = (x, y, ms, lin, baixa) => { const x0 = P.x, y0 = P.y, n = Math.max(2, Math.round(ms / 150)); P.r = lin; pisou = -1; return roda(ms, k => { P.x = x0 + (x - x0) * k; P.y = y0 + (y - y0) * k; const q = Math.floor(k * n); if (q !== pisou && k < 1) { pisou = q; if (q % 2) QUARTO.passo(.05, 480) } passo(lin, k < 1 ? q % 4 : 4, baixa); QUARTO.cola() }) };
    // vai até a beira, à esquerda do alçapão, e empurra o rolo na direção da lareira
    await anda(214, 278, 60 + Math.hypot(P.x - 214, P.y - 278) * 9, P.x > 216 ? 1 : 2); await roda(140, () => passo(3, 4, 5));
    if (!pulou) som.pano(.95);
    const y1 = P.y; await roda(1050, k => { const e = suave(k), r = 266 - 52 * e; quadro = ROLO.findLastIndex(v => v >= r - .5); P.r = 3; P.y = Math.min(y1, r + 13); passo(3, Math.floor(k * 7) % 4, 5); QUARTO.cola() }); quadro = ABERTO; if (!pulou) som.batePano();
    await roda(260, () => passo(3, 4)); await anda(230, 262, 330, 2); await roda(300, () => passo(2, 4));
    // puxa a argola duas vezes: a tampa cede um dedo e o cadeado segura
    const veste = c => { J.pose = g => g.drawImage(c, 0, 0) };
    await roda(150, () => veste(POSE.puxa[0])); quadro = ARGOLA; if (!pulou) som.argola(); await roda(320, () => {});
    for (const ms of [260, 420]) { quadro = CEDE; veste(POSE.puxa[1]); if (!pulou) som.trinco(); await roda(ms, k => { quadro = k < .5 && Math.floor(k * 8) % 2 ? ARGOLA : CEDE }); quadro = ARGOLA; veste(POSE.puxa[0]); await roda(210, () => {}) }
    quadro = ABERTO; if (!pulou) som.argola(); await roda(130, () => {}); passo(2, 4); await roda(620, () => {});
    // dá a volta por trás do rolo e o traz de volta
    await anda(214, 206, 520, 3); await roda(110, () => passo(0, 4, 4)); if (!pulou) som.pano(.8);
    await roda(860, k => { const e = suave(k), r = 214 + 52 * e; quadro = k >= 1 ? -1 : Math.max(0, ROLO.findLastIndex(v => v >= r - .5)); P.r = 0; P.y = r - 9; passo(0, Math.floor(k * 6) % 4, 4); QUARTO.cola() }); quadro = -1; if (!pulou) som.batePano();
    if (!pulou) await anda(214, 274, 220, 0);
    solta(); document.removeEventListener('keydown', tecla); pula.remove(); som.cala(); QUEDA.cobre(false); fim();
  }
  return { prepara, chao, livre, examina, get correndo() { return correndo } };
})();

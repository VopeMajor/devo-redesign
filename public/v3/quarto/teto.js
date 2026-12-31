/* DEVO v3 · o alçapão no teto do quarto (ideia e frase do Rup; aprovado pelo dono em 31/12): em cima do tapete a pessoa olha para
   cima, a câmera sobe com o olhar e mostra o alçapão bem alto, sem jeito de chegar. Depois volta.
   A arte (img/sotao-alto.webp) continua o quarto para cima e só é desenhada durante a cena. */
window.TETO = (() => {
  const { calmo, SOM } = SIS, ALTO = 218, FRASE = '“O que será que tem lá em cima? E como eu chego lá?”';
  let img = null, sobe = null, correndo = false;   // sobe: quanto do caminho até o teto (0 a 1)
  const suave = k => k * k * (3 - 2 * k), espera = ms => new Promise(ok => setTimeout(ok, ms));
  const prepara = () => { if (!img) { img = new Image(); img.src = '/v3/quarto/img/sotao-alto.webp' } };
  const pinta = g => { if (sobe != null && img) g.drawImage(img, 0, -ALTO) };
  // para onde a câmera vai, medido a cada quadro: girar o aparelho no meio não corta o alçapão
  const foco = (VW, VH) => sobe == null ? null : { teto: suave(sobe), x: Math.max(0, 256 - VW / 2), y: VH < 200 ? -212 : -ALTO };
  async function examina() {
    if (correndo) return; correndo = true; QUARTO.trava(true); SOM.tocar('toque', .4); prepara();
    const demora = setTimeout(() => SIS.toast('Abrindo…', 'teto'), 800);
    try { await Promise.race([img.decode(), espera(15000).then(() => { throw 0 })]) } catch { img = null; correndo = false; QUARTO.trava(false); SIS.falha('O teto não carregou. Tente de novo.'); return } finally { clearTimeout(demora); document.querySelectorAll('#toasts [data-k=teto]').forEach(n => n.remove()) }
    const { P, J } = QUARTO, F = QUARTO.ALTA, h = QUEDA.porte(), y0 = Math.round(94 - 94 * h);
    // de costas, a cabeça vai para trás: desce dois pontos sobre os ombros
    const cabeca = n => { J.pose = n ? g => { g.drawImage(F, 320, 288, 80, 96, 0, y0, 80, Math.round(96 * h)); g.clearRect(0, 0, 80, y0 + Math.round(30 * h)); g.drawImage(F, 320, 288, 80, 56, 0, y0 + n, 80, Math.round(56 * h)) } : null; QUARTO.cola() };
    let sai = false, pressa = false, solta = () => {}; const sair = () => { sai = true; solta() }, toca = () => { if (sobe === 1) sair(); else pressa = true };   // Voltar e Esc saem na hora; um toque na subida só a apressa
    const tecla = e => { if (/^(Shift|Control|Alt|Meta)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); if (e.key === 'Tab') { volta.focus(); return } if (e.repeat) return; e.key === 'Escape' || (document.activeElement === volta && /^(Enter| )$/.test(e.key)) ? sair() : toca() };
    const volta = document.createElement('button'), fala = document.createElement('div'); volta.type = 'button'; volta.className = 'queda-pula'; volta.textContent = 'Voltar'; volta.onclick = sair;
    fala.className = 'teto-fala'; fala.setAttribute('aria-hidden', 'true'); fala.innerHTML = `<div class="toast"><span class="ic"></span><span>${FRASE}</span></div>`;
    P.r = 3; QUEDA.cobre(true); const larga = SIS.camada(sair); document.addEventListener('keydown', tecla, true); document.addEventListener('pointerdown', toca); document.body.append(volta);
    QUARTO.anuncia(`Você olha para cima e vê um alçapão bem alto no teto. ${FRASE}`);
    // o caminho anda no passo do relógio; com pressa, termina em 200 ms
    const vai = (ate, ms) => new Promise(ok => {
      if (calmo.matches) { sobe = ate; QUARTO.acorda(); return ok() }
      let t = performance.now(); const passo = () => { const n = performance.now(), d = (n - t) / (pressa && ate ? 200 : ms); t = n; sobe = ate ? Math.min(1, sobe + d) : Math.max(0, sobe - d); QUARTO.acorda(); sobe === ate || (ate && sai) ? ok() : requestAnimationFrame(passo) }; passo() });
    sobe = 0; cabeca(1); if (!calmo.matches) await espera(90); cabeca(2);
    if (!sai) await vai(1, 1300);
    if (!sai) { document.body.append(fala); volta.classList.add('on'); const fim = new Promise(ok => { solta = ok }), relogio = setTimeout(sair, calmo.matches ? 10000 : 8000); await fim; clearTimeout(relogio) }
    fala.classList.add('some'); setTimeout(() => fala.remove(), 260); volta.classList.remove('on');
    await vai(0, 850); cabeca(1); if (!calmo.matches) await espera(90); cabeca(0);
    sobe = null; larga(); document.removeEventListener('keydown', tecla, true); document.removeEventListener('pointerdown', toca); volta.remove();
    QUEDA.cobre(false); correndo = false; QUARTO.corta(); QUARTO.trava(false);
  }
  return { prepara, pinta, foco, examina, get correndo() { return correndo } };
})();

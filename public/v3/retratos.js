/* DEVO v3 · retratos no Sistema, com os sprites aprovados e o motor único (sistema/anima.js).
   SIS_RETRATO: um personagem do elenco numa moldura (o Galo no Início e na Casa), piscando e respirando. */
(function () {
  if (!window.ANIMA) return;
  /* caixa: o elemento da moldura (o canvas ocupa ele todo). Sempre 2x (pixel nítido e legível); moldura pequena mostra só o rosto */
  window.SIS_RETRATO = function (caixa, quem, esc, desce) {   // desce: px lógicos de folga acima da cabeça (a cabeça inteira dentro do círculo)   // esc: escala inteira opcional (palco grande de corpo inteiro)
    const C = ANIMA.ELENCO[quem]; if (!C || !C.folha) return null;
    caixa.classList.add('vivo'); caixa.innerHTML = '';
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); caixa.append(cv);
    const lado = (e, css) => Math.floor(css / e);
    const P = ANIMA.palco(cv, {
      escala: () => esc || 2, largura: lado, altura: lado, sombra: false,
      aoMedir: P => { const so = P.larg < 30 ? 4 : 0; for (const a of P.atores) { a.x = Math.round(P.larg / 2 - C.rosto[0] + ANIMA.W / 2); a.y = ANIMA.PE - C.rosto[1] - so + (desce || 0) } }   // só o rosto: desce até os olhos
    });
    const a = P.ator({ nome: C.nome, cintura: C.cintura, perso: C.perso, sombra: false, dir: 0 });
    P.medir();
    ANIMA.folha(C.folha).then(f => a.troca(f)).catch(() => { caixa.classList.remove('vivo'); cv.remove() });   // sem a folha, fica o retrato pintado
    return { palco: P, ator: a };
  };
})();

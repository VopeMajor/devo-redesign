/* As letras vêm de um serviço de fora e, com rede ruim, às vezes uma delas não chega. O navegador não tenta de novo sozinho e a tela
   fica com a letra comum do aparelho. Aqui a folha das letras é pedida outra vez, até três vezes, com um respiro entre elas. */
(() => {
  if (!document.fonts || !document.fonts.addEventListener) return;
  let n = 0, t = 0;
  const refaz = () => {
    t = 0; const a = document.querySelector('link[rel=stylesheet][href*="fonts.googleapis.com"]'); if (!a) return;
    const b = document.createElement('link'); b.rel = 'stylesheet'; b.href = a.href; b.onload = () => a.remove(); b.onerror = () => { b.remove(); marca() }; a.after(b);
  };
  const marca = () => { if (t || n > 2) return; n++; t = setTimeout(refaz, 900 * n * n) };
  document.fonts.addEventListener('loadingerror', marca);
  // a falha pode ter acontecido antes deste arquivo chegar
  addEventListener('load', () => { if ([...document.fonts].some(f => f.status === 'error')) marca() });
  addEventListener('online', () => { n = 0; if ([...document.fonts].some(f => f.status === 'error')) marca() });
})();

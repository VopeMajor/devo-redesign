/* Ranking da Temporada · dados de exemplo. Nomes das categorias literais do Rup (docs/redesign/v2/NOTAS-RUP-02-11.md, item 4).
   No jogo, tudo vem do servidor. */
(function () {
  const CAT = [
    { id: 'votos', nome: 'Maior quantidade de Deadly Votes solucionados', curto: 'Votos', un: ['voto', 'votos'], topo: [6, 5, 4, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], resto: 24, eu: 1 },
    { id: 'cartas', nome: 'Maior quantidade de cartas adquiridas', curto: 'Cartas', un: ['carta', 'cartas'], base: [38, .9], eu: 12 },
    { id: 'tempo', nome: 'Maior tempo acumulado no período', curto: 'Tempo', tempo: true, base: [412, 7.1], eu: 396 },
    { id: 'mortes', nome: 'Maior número de mortes sofridas', curto: 'Mortes', un: ['morte', 'mortes'], topo: [5, 4, 3, 2, 2, 2, 2, 2, 2], resto: 21, eu: 0 },
    { id: 'eliminacoes', nome: 'Maior número de eliminações oficiais de outros jogadores', curto: 'Eliminações', un: ['eliminação', 'eliminações'], topo: [6, 6, 4, 4, 4, 3, 3, 3, 2, 2, 2, 2, 2, 2], resto: 19, eu: 1 },
  ];
  const JOG = 'Dante Moura|Ester Vaz|Vicente Rocha|Lia Sombra|Iara K.|Tomé|Corvina|Teodoro|Fausto|Zuri|Abel R.|Noah Teles|Severina|Caio Lune|Helena M.|Otto|Rubi Salles|Jonas Pires|Marta Nox|Ícaro|Alba Reis|Selene Dias|Gael|Nina Ferro|Bento C.|Vera Luz|Rafa Vento|Clara Monte|Davi Sá|Ione|Heitor Brasa|Olívia Rey|Samuel T.|Mirela|Ravi Costa|Dalva|Breno Aço|Lúcio|Tainá|Edgar Vil|Maya Prado|Cícero|Ágata|Nilo Reis|Sofia Bem|Ulisses|Pérola|Gil Santana|Yuri|Letícia Mar|Baltazar|Nara|Hugo Lira|Celeste|Ramiro|Aurora Pinho'
    .split('|').map((nome, i) => ({ nome, foco: [45, 85, 100, 82, 95, 50, 95, 95, 62, 88, 55][i], foto: i < 11 ? `img-ranking/ficha-${i + 1}.webp` : null }));
  const q = new URLSearchParams(location.search), MODO = (q.get('rk') || '').split(','), EU = { eu: true }, memo = {};
  /* do maior para o menor; quem empata divide a posição e o seguinte pula */
  function tabela(id) {
    if (memo[id]) return memo[id]; const c = CAT.find(x => x.id === id), sem = [...id].reduce((a, x) => a + x.charCodeAt(0), 0);
    let l = JOG.map((j, i) => [((i + 1) * (sem % 17 + 3) * 7919) % 1009 - (j.foto ? 420 : 0), j]).sort((a, b) => a[0] - b[0]).map((x, i) => ({ ...x[1], v: c.topo ? c.topo[i] || +(i < c.topo.length + c.resto) : Math.max(c.tempo ? 9 : 0, Math.round(c.base[0] - i * c.base[1] * (1 - i / 160) - (i % 4 === 3 ? c.base[1] * .5 : 0))) })).filter(x => x.v > 0);
    if (MODO.includes('vazio')) l = []; if (MODO.includes('poucos')) l = l.slice(0, id === 'cartas' ? 1 : 2); if (MODO.includes('empate')) l.forEach((x, i) => { if (i < 5) x.v = l[0].v });
    const m = { podio: l[1] ? l[1].v + 1 : 0, primeiro: l[0] ? l[0].v + 3 : 0, fora: l.length ? l[l.length - 1].v : 0, nada: 0 }[q.get('eu')] ?? (MODO.includes('vazio') || MODO.includes('poucos') ? 0 : c.eu);
    if (m > 0) { let k = l.findIndex(x => x.v < m); l.splice(k < 0 ? l.length : k, 0, { ...EU, nome: SIS.EST.nome, foto: SIS.EST.foto || null, v: m }) }
    let pos = 0; l.forEach((x, i) => { x.junto = i > 0 && l[i - 1].v === x.v; if (!x.junto) pos = i + 1; x.pos = pos }); return memo[id] = l;
  }
  const partes = (c, v) => c.tempo ? [v < 24 ? `${v}h` : `${Math.floor(v / 24)}d${v % 24 ? ` ${v % 24}h` : ''}`, ''] : [v.toLocaleString('pt-BR'), c.un[v === 1 ? 0 : 1]], valor = (c, v) => partes(c, v).join(' ').trim();
  const falado = (c, v) => { if (!c.tempo) return valor(c, v); const d = Math.floor(v / 24), h = v % 24, p = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`; return [d && p(d, 'dia'), (h || !d) && p(h, 'hora')].filter(Boolean).join(' e ') };
  window.RANKING = { CAT, tabela, valor, partes, falado, MODO };
})();

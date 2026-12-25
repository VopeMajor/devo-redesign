/* Ranking da Temporada · as cinco categorias, com os nomes literais do Rup (docs/redesign/v2/NOTAS-RUP-02-11.md, item 4).
   As posições vêm do servidor (/api/ranking, lib/devo/ranking-server.ts), na mesma ordem. */
(function () {
  const CAT = [
    { id: 'votos', nome: 'Maior quantidade de Deadly Votes solucionados', curto: 'Votos', un: ['voto', 'votos'] },
    { id: 'cartas', nome: 'Maior quantidade de cartas adquiridas', curto: 'Cartas', un: ['carta', 'cartas'] },
    { id: 'tempo', nome: 'Maior tempo acumulado no período', curto: 'Tempo', tempo: true },
    { id: 'mortes', nome: 'Maior número de mortes sofridas', curto: 'Mortes', un: ['morte', 'mortes'] },
    { id: 'eliminacoes', nome: 'Maior número de eliminações oficiais de outros jogadores', curto: 'Eliminações', un: ['eliminação', 'eliminações'] },
  ];
  const partes = (c, v) => c.tempo ? [v < 24 ? `${v}h` : `${Math.floor(v / 24)}d${v % 24 ? ` ${v % 24}h` : ''}`, ''] : [v.toLocaleString('pt-BR'), c.un[v === 1 ? 0 : 1]], valor = (c, v) => partes(c, v).join(' ').trim();
  const falado = (c, v) => { if (!c.tempo) return valor(c, v); const d = Math.floor(v / 24), h = v % 24, p = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`; return [d && p(d, 'dia'), (h || !d) && p(h, 'hora')].filter(Boolean).join(' e ') };
  window.RANKING = { CAT, valor, partes, falado };
})();

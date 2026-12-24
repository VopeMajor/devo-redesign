/* Casa › oficina: os dados e as regras da Confecção e dos Pacotes (lib/devo/confeccao.ts, lib/devo/pacotes.ts).
   Na prova as quantidades são de mentira e ficam no navegador (?casa-zera limpa). As mesmas quantidades aparecem no Inventário.
   ?rapido: a espera vira 6 s · ?sorte=1|0: força o resultado · ?casa=trancada|vazia|cheia: outros estados. */
(function () {
  const q = new URLSearchParams(location.search), MIN = 60000, K = 'devo-casa-prova';
  const C = window.CARTAS_DADOS || [], carta = id => C.find(c => c.id === id);
  const RN = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', ultra_rara: 'Ultra-Rara', lendaria: 'Lendária' };
  const RP = { comum: 'comuns', incomum: 'incomuns', rara: 'raras', ultra_rara: 'ultra-raras', lendaria: 'lendárias' };
  const COR = { comum: 'comum', incomum: 'incomum', rara: 'raro', ultra_rara: 'lendario', lendaria: 'arcano' };
  const ORD = ['comum', 'incomum', 'rara', 'ultra_rara', 'lendaria'];
  const RECEITA = { incomum: { de: 'comum', qtd: 5 }, rara: { de: 'incomum', qtd: 10 }, ultra_rara: { de: 'rara', qtd: 15 }, lendaria: { de: 'ultra_rara', qtd: 20 } };
  const CHANCE = [50, 60, 70, 80, 90, 95];
  const REGRAS = { raridade: { incomum: [30, 60], rara: [90, 180], ultra_rara: [240, 480], lendaria: [600, 1440] }, experimento: [60, 120], espacos: [1, 1, 2, 2, 3, 3], aprimorar: [180, 360, 720, 1440, 2880], reserva: 60, maxCombina: 20 };

  const P = (id, nome, selo, raro, desc, linhas) => ({ id, nome, selo, raro, desc, linhas });
  const PACOTES = [
    P('xadrez', 'Pacote Raro: Coleção de Xadrez', 'Coleção Xadrez', true, 'Um pacote dedicado a cartas inspiradas no xadrez. Elegante, estratégico e genial — uma coleção digna de quem sabe jogar muito além do tabuleiro.',
      [['Peão (Carta Incomum)', 11, 'xadrez_peao'], ['Bispo (Carta Rara)', 4.4, 'xadrez_bispo'], ['Torre (Carta Rara)', 4.4, 'xadrez_torre'], ['Cavalo (Carta Rara)', 4.4, 'xadrez_cavalo'], ['Rei (Carta Rara)', 3.8, 'xadrez_rei'], ['Rainha (Carta Ultra-Rara)', 1, 'xadrez_rainha'], ['Tabuleiro de Xadrez (Carta Ultra-Rara)', 1, 'xadrez_tabuleiro'], ['Molde de Xadrez (Item Estético)', 5, 'item:molde'], ['Item aleatório (moedas, essências, chaves, fragmentos)', 40, 'item'], ['Carta aleatória de qualquer coleção', 25, 'carta']]),
    P('iniciante', 'Pacote Iniciante', 'Pacote', false, 'Cinco cartas para começar a montar o baralho, com a chance de uma incomum e, às vezes, uma rara a mais.',
      [['4 cartas comuns', 100, [['comum', 4, 100]]], ['1 carta incomum (40%) ou uma quinta comum', 100, [['incomum', 1, 40], ['comum', 1, 60]]], ['+1 carta rara (5%)', 5, [['rara', 1, 5]]]]),
    P('intermediario', 'Pacote Intermediário', 'Pacote', true, 'Nove cartas com uma rara garantida, chance de raras extras e, muito de vez em quando, uma ultra-rara.',
      [['5 cartas comuns', 100, [['comum', 5, 100]]], ['3 cartas incomuns', 100, [['incomum', 3, 100]]], ['1 carta rara', 100, [['rara', 1, 100]]], ['+1 carta rara (15%) ou +2 cartas raras (10%)', 25, [['rara', 1, 15], ['rara', 2, 10]]], ['+1 carta ultra-rara (0,5%)', .5, [['ultra_rara', 1, .5]]]]),
    P('presente', 'Presente', 'Presente', false, 'Um embrulho que o poço devolveu. Só abrindo para saber o que tem dentro.',
      [['Item aleatório (moedas, chaves, fragmentos)', 60, 'item'], ['Carta aleatória de qualquer coleção', 40, 'carta']]),
  ];
  const PESO = { comum: 50, incomum: 25, rara: 15, ultra_rara: 6, lendaria: 3 };
  const POCO = n => `../../../../../public/images/poco/itens/${n}-256.webp`;
  const ITENS = [['dracma_comum', 'Dracma Comum', POCO('dracma-comum'), 50], ['dracma_incomum', 'Dracma Incomum', POCO('dracma-incomum'), 30], ['fragmento_arcano', 'Fragmento de Arcano', POCO('fragmento'), 14], ['dracma_rara', 'Dracma Rara', POCO('dracma-rara'), 14]];

  const agora = () => Date.now();
  const H = (h, d) => ({ minutos: REGRAS.raridade[d] ? REGRAS.raridade[d][0] : 60, criadaEm: agora() - h * 60 * MIN });
  const rep = (id, n) => Array(n).fill(id);
  // a receita é só um exemplo para mostrar a tela (as de verdade são do dono, na Mesa › Casa)
  const EXEMPLO = { id: 'exemplo', materiais: rep('xadrez_peao', 8), resultado: 'xadrez_rainha', minutos: 120, espera: 240, por: 'voce' };
  function inicio() {
    const e = {
      nivel: 3, cartas: { escudo: 7, xadrez_peao: 11, xadrez_rei: 3, xadrez_cavalo: 5, xadrez_bispo: 4, xadrez_torre: 4, xadrez_rainha: 2, xadrez_tabuleiro: 1 },
      pacotes: { xadrez: 1, iniciante: 2, intermediario: 1, presente: 1 }, itens: {}, livro: [EXEMPLO], corporacao: null, n: 10,
      andamento: [{ id: 't9', modo: 'raridade', alvo: 'rara', materiais: rep('xadrez_peao', 10), minutos: 90, chance: 70, nivel: 3, criadaEm: agora() - 71 * MIN, prontaEm: agora() + 109 * MIN, status: 'andamento' }],
      historico: [
        { id: 't8', modo: 'receita', alvo: 'ultra_rara', materiais: EXEMPLO.materiais, ...H(20), minutos: 120, chance: 70, nivel: 3, status: 'sucesso', resultado: 'xadrez_rainha', descobriu: true },
        { id: 't7', modo: 'experimento', alvo: null, materiais: ['escudo', 'escudo', 'xadrez_torre'], ...H(29), chance: 70, nivel: 3, status: 'sem_receita' },
        { id: 't6', modo: 'raridade', alvo: 'rara', materiais: rep('xadrez_peao', 10), ...H(47, 'rara'), chance: 60, nivel: 2, status: 'falha' },
        { id: 't5', modo: 'raridade', alvo: 'incomum', materiais: rep('escudo', 5), ...H(52, 'incomum'), chance: 60, nivel: 2, status: 'sucesso', resultado: 'xadrez_peao' },
        { id: 't4', modo: 'raridade', alvo: 'rara', materiais: rep('xadrez_peao', 10), ...H(74, 'rara'), chance: 60, nivel: 2, status: 'sucesso', resultado: 'xadrez_cavalo' },
        { id: 't3', modo: 'raridade', alvo: 'incomum', materiais: rep('escudo', 5), ...H(98, 'incomum'), chance: 50, nivel: 1, status: 'falha' },
        { id: 't2', modo: 'raridade', alvo: 'incomum', materiais: rep('escudo', 5), ...H(121, 'incomum'), chance: 50, nivel: 1, status: 'sucesso', resultado: 'xadrez_peao' },
      ],
    };
    if (q.get('casa') === 'vazia') Object.assign(e, { nivel: 1, cartas: {}, pacotes: {}, livro: [], andamento: [], historico: [] });
    if (q.get('casa') === 'livre') e.andamento = [];
    if (q.get('casa') === 'pronta') e.andamento[0].prontaEm = agora() - MIN;
    if (q.get('casa') === 'max') { e.nivel = 6; e.andamento = [0, 1, 2].map(k => ({ ...e.andamento[0], id: 'm' + k, alvo: ['rara', 'incomum', 'ultra_rara'][k], prontaEm: agora() + (k * 47 + 9) * MIN })); e.cartas.xadrez_rainha = 13; e.cartas.xadrez_tabuleiro = 9 }
    if (q.get('casa') === 'livro') e.livro = Array.from({ length: 11 }, (_, k) => ({ ...EXEMPLO, id: 'x' + k, resultado: C[k % C.length].id, materiais: [...rep('escudo', k % 4 + 1), 'xadrez_torre', ...(k % 2 ? ['xadrez_bispo', 'xadrez_rei', 'xadrez_cavalo'] : [])], por: k % 3 ? 'voce' : 'outro membro' }));
    return e;
  }
  let E = null;
  if (!q.has('casa-zera') && !q.has('casa')) try { E = JSON.parse(localStorage.getItem(K)) } catch {}
  if (!E || !E.cartas) E = inicio();
  const guarda = () => { if (!q.has('casa')) try { localStorage.setItem(K, JSON.stringify(E)) } catch {} };
  if (q.has('casa-zera')) { guarda(); SIS.EST.tempoMin = 1060; try { localStorage.setItem('devo-tempo-prova', 1060) } catch {} }

  const chave = ids => [...ids].sort().join('+');
  const receita = ids => E.livro.find(r => chave(r.materiais) === chave(ids)) || (chave(ids) === chave(EXEMPLO.materiais) ? { ...EXEMPLO, nova: true } : null);
  const nivel = () => ({ nivel: E.nivel, chance: CHANCE[E.nivel - 1], espacos: REGRAS.espacos[E.nivel - 1], proximo: E.nivel < 6 ? { nivel: E.nivel + 1, chance: CHANCE[E.nivel], espacos: REGRAS.espacos[E.nivel], minutos: REGRAS.aprimorar[E.nivel - 1] } : null });
  const cabe = min => SIS.EST.tempoMin - min >= REGRAS.reserva;
  const poe = (id, n = 1) => { E.cartas[id] = (E.cartas[id] || 0) + n; if (E.cartas[id] <= 0) delete E.cartas[id] };
  const doTipo = r => { for (let k = ORD.indexOf(r); k >= 0; k--) { const p = C.filter(c => c.r === ORD[k]); if (p.length) return p[Math.floor(Math.random() * p.length)].id } return C[0].id };
  const pesado = (L, peso) => { let t = Math.random() * L.reduce((s, x) => s + peso(x), 0); for (const x of L) { t -= peso(x); if (t < 0) return x } return L[L.length - 1] };

  window.CASA = {
    get E() { return E }, C, carta, RN, RP, COR, ORD, RECEITA, CHANCE, REGRAS, PACOTES, guarda, nivel, cabe, receita, chave,
    trancada: q.get('casa') === 'trancada', estado: ['carregando', 'erro'].includes(q.get('casa')) ? q.get('casa') : '', MOTIVO: 'Vença o Deadly Vote do tutorial para receber as chaves da sua casa.',
    RESERVA: `Tempo insuficiente. Seu pulso precisa manter pelo menos ${REGRAS.reserva} minutos depois de pagar.`,
    tem: r => C.filter(c => c.r === r).reduce((s, c) => s + (E.cartas[c.id] || 0), 0),
    fmt(min) { if (min <= 0) return 'grátis'; const d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = min % 60; return [d && d + 'd', h && h + 'h', m && m + 'min'].filter(Boolean).join(' ') },
    iniciar(modo, alvo, ids) {
      const r = modo === 'combinacao' ? receita(ids) : null, [m, esp] = modo === 'raridade' ? REGRAS.raridade[alvo] : r ? [r.minutos, r.espera] : REGRAS.experimento;
      if (!cabe(m)) throw new Error(this.RESERVA);
      ids.forEach(id => poe(id, -1)); SIS.ganhaTempo(-m);
      const t = { id: 't' + (++E.n), modo: modo === 'raridade' ? modo : r ? 'receita' : 'experimento', alvo: r ? carta(r.resultado).r : modo === 'raridade' ? alvo : null, receita: r ? r.id : null, materiais: ids, minutos: m, chance: CHANCE[E.nivel - 1], nivel: E.nivel, criadaEm: agora(), prontaEm: agora() + (q.has('rapido') ? 6000 : esp * MIN), status: 'andamento' };
      E.andamento.push(t); guarda(); return t;
    },
    resolver(id) {
      const t = E.andamento.find(x => x.id === id); if (!t || t.prontaEm > agora()) return null;
      const s = q.get('sorte'), ok = s ? s === '1' : Math.random() * 100 < t.chance;
      if (t.modo === 'experimento') { t.status = 'sem_receita'; t.materiais.forEach(c => poe(c)) }
      else if (!ok) t.status = 'falha';
      else {
        t.status = 'sucesso'; const r = t.modo === 'receita' ? E.livro.find(x => x.id === t.receita) || EXEMPLO : null;
        t.resultado = r ? r.resultado : doTipo(t.alvo); poe(t.resultado);
        if (r && !E.livro.some(x => x.id === r.id)) { E.livro.push({ ...EXEMPLO }); t.descobriu = true }
      }
      E.andamento = E.andamento.filter(x => x !== t); E.historico.unshift(t); guarda(); return t;
    },
    aprimorar() { const p = nivel().proximo; if (!p) return; if (!cabe(p.minutos)) throw new Error(this.RESERVA); SIS.ganhaTempo(-p.minutos); E.nivel = p.nivel; guarda() },
    abrirPacote(id) {
      const p = PACOTES.find(x => x.id === id); if (!E.pacotes[id]) throw new Error('Você não tem este pacote.');
      const out = { cartas: [], item: null };
      if (Array.isArray(p.linhas[0][2])) for (const [, , ops] of p.linhas) { let a = Math.random() * 100; for (const [r, n, ch] of ops) { if (a < ch) { for (let k = 0; k < n; k++) out.cartas.push(doTipo(r)); break } a -= ch } }
      else {
        const f = q.get('premio'), l = f ? p.linhas.find(x => x[2] === f) || p.linhas[0] : pesado(p.linhas, x => x[1]), v = l[2];
        if (v === 'item:molde') out.item = { id: 'molde_xadrez', nome: 'Molde de Xadrez', img: null };
        else if (v === 'item') { const i = pesado(ITENS, x => x[3]); out.item = { id: i[0], nome: i[1], img: i[2] }; E.itens[i[0]] = (E.itens[i[0]] || 0) + 1 }
        else out.cartas.push(v === 'carta' ? doTipo(pesado(ORD.slice(0, 4), r => PESO[r])) : v);
      }
      out.cartas.sort((a, b) => ORD.indexOf(carta(a).r) - ORD.indexOf(carta(b).r));   // a melhor por último
      out.cartas.forEach(c => poe(c)); E.pacotes[id]--; guarda(); return out;
    },
  };
})();

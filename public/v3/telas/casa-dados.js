/* Casa: o que a planta e a oficina sabem. Tudo vem do servidor (/api/casa, pela ponte): regras, chances, mesa, livro,
   histórico e pacotes. As cartas são as do jogador agora (PONTE.d.colecao). Quem sorteia, cobra e entrega é o servidor.

   A fabricação que terminou espera na prensa até o jogador abrir: o servidor já decidiu (`feitas`), mas o resultado só
   aparece na revelação. Valem as que este aparelho viu em andamento; as outras vão direto ao histórico. */
(function () {
  const MIN = 60000, K = 'devo-casa-prensa', cru = PONTE.cru;
  const RN = PONTE.cat.raridades, C = PONTE.cat.cartas;
  const RP = { comum: 'comuns', incomum: 'incomuns', rara: 'raras', ultra_rara: 'ultra-raras', lendaria: 'lendárias', unica: 'únicas', promocional: 'promocionais' };
  const COR = { comum: 'comum', incomum: 'incomum', rara: 'raro', ultra_rara: 'lendario', lendaria: 'arcano', unica: 'arcano', promocional: 'arcano' };
  const ORD = ['comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional'];
  const carta = id => C.find(c => c.id === id), chave = ids => [...ids].sort().join('+');
  const RESPOSTA = 'Sem resposta do servidor. Confira a conexão.';

  const nota = f => { try { const l = f(JSON.parse(localStorage.getItem(K) || '[]')); if (l) localStorage.setItem(K, JSON.stringify(l.slice(-24))) } catch {} };
  const naPrensa = () => { let l = []; nota(x => { l = x }); return Array.isArray(l) ? l : [] };

  let d = null, estado = '', motivo = '', erro = '', pedindo = null, em = 0, feitas = [];

  function guarda(p) {
    const desvio = Date.now() - p.agora, no = t => ({ ...t, nivel: t.nivelMesa, criadaEm: t.criadaEm + desvio, prontaEm: t.prontaEm + desvio });
    d = { ...p, andamento: p.andamento.map(no), historico: p.historico.map(no), livro: p.livro.map(r => ({ ...r, por: cru(r.por) })), corporacao: p.corporacao && cru(p.corporacao) };
    const vi = naPrensa(), novas = d.andamento.map(t => t.id).filter(id => !vi.includes(id)); if (novas.length) nota(l => [...l, ...novas]);
    feitas = d.historico.filter(t => vi.includes(t.id));
  }
  /* pergunta ao servidor. Com a tela já montada, a resposta nova só repinta o que mudou (evento 'casa') */
  function carrega() {
    if (pedindo) return pedindo;
    if (!d) estado = 'carregando';
    return pedindo = PONTE.busca('casa').then(r => {
      pedindo = null; em = Date.now();
      if (!r.ok) { erro = r.erro; if (!d) estado = 'erro'; return false }
      if (!r.d.liberado) { estado = 'trancada'; motivo = r.d.motivo; d = null; return true }
      estado = ''; erro = ''; guarda(r.d); if (r.d.cartasPendentes && !feitas.length) PONTE.resgata();
      document.dispatchEvent(new CustomEvent('casa')); return true;
    });
  }
  /* uma ação que não teve resposta pode ter chegado: a ponte confere com o servidor antes de dizer que falhou */
  async function age(c) {
    const r = await PONTE.casa(c);
    if (!r.ok) { if (r.mudou) await carrega(); const e = new Error(cru(r.erro)); e.rede = r.rede; throw e }
    return r;
  }

  document.addEventListener('destranca', () => { if (estado === 'trancada') { estado = 'carregando'; em = 0 } });
  window.CASA = {
    C, carta, RN, RP, COR, ORD, chave, carrega,
    get trancada() { return estado === 'trancada' }, get estado() { return d ? '' : estado || 'carregando' }, get MOTIVO() { return motivo }, get erro() { return erro }, get velha() { return Date.now() - em > 20000 },
    get RECEITA() { return d.receita }, get CHANCE() { return d.chances }, get PACOTES() { return d.pacotesInfo },
    get REGRAS() { const g = d.regras, p = x => [x.minutos, x.espera]; return { raridade: Object.fromEntries(Object.entries(g.raridade).map(([k, x]) => [k, p(x)])), experimento: p(g.experimento), reserva: g.reserva, maxCombina: d.maxCombina } },
    get RESERVA() { return `Tempo insuficiente. Seu pulso precisa manter pelo menos ${d.regras.reserva} minutos depois de pagar.` },
    E: {
      get nivel() { return d.mesa.nivel }, get corporacao() { return d.corporacao },
      get cartas() { return Object.fromEntries(PONTE.d.colecao.map(c => [c.id, c.n])) },
      get pacotes() { return Object.fromEntries(d.pacotes.map(p => [p.id, p.quantidade])) },
      /* na mesa: as que correm e as prontas que ainda não foram abertas (a mais antiga primeiro) */
      get andamento() { return [...feitas, ...d.andamento].sort((a, b) => a.criadaEm - b.criadaEm) },
      get historico() { return d.historico.filter(t => !feitas.includes(t)) },
      /* a receita que acabou de sair só entra no livro depois da revelação */
      get livro() { const n = feitas.filter(t => t.descobriu).map(t => chave(t.materiais)); return d.livro.filter(r => r.por !== 'voce' || !n.includes(chave(r.materiais))) },
    },
    nivel: () => d.mesa,
    cabe: min => PONTE.d.fim - Date.now() > (min + d.regras.reserva) * MIN,
    tem: r => PONTE.d.colecao.reduce((s, c) => s + (carta(c.id)?.r === r ? c.n : 0), 0),
    fmt(min) { if (min <= 0) return 'grátis'; const D = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = min % 60; return [D && D + 'd', h && h + 'h', m && m + 'min'].filter(Boolean).join(' ') },
    async iniciar(modo, alvo, ids) {
      const cartas = {}; ids.forEach(i => { cartas[i] = (cartas[i] || 0) + 1 });
      const r = await age({ action: 'confeccao.iniciar', modo, alvo: modo === 'raridade' ? alvo : undefined, cartas, sabidas: d.andamento.concat(d.historico).map(t => t.id) });
      nota(l => l.includes(r.tentativa.id) ? null : [...l, r.tentativa.id]); await carrega();
      return this.E.andamento.find(t => t.id === r.tentativa.id) || { ...r.tentativa, nivel: r.tentativa.nivelMesa };
    },
    /* abrir a prensa: o servidor sorteia na leitura; daí a fabricação sai da mesa e entra no histórico */
    async resolver(id) {
      if (!feitas.some(t => t.id === id) && (!await carrega() || !feitas.some(t => t.id === id))) { if (erro) throw new Error(cru(erro) || RESPOSTA); return null }
      const t = feitas.find(x => x.id === id); feitas = feitas.filter(x => x !== t); nota(l => l.filter(x => x !== id)); PONTE.resgata(true); return t;
    },
    async aprimorar() { const p = d.mesa.proximo; if (!p) return; await age({ action: 'mesa.aprimorar', para: p.nivel, minutos: p.minutos }); await carrega() },
    /* { cartas: ids (a melhor por último), item: { nome, img } | null } */
    async abrirPacote(id) {
      const r = await age({ action: 'pacote.abrir', pacote: id }), out = { cartas: r.cartas, item: r.item && { ...r.item, nome: cru(r.item.nome) } };
      out.cartas.sort((a, b) => ORD.indexOf(carta(a)?.r) - ORD.indexOf(carta(b)?.r)); const p = d.pacotes.find(x => x.id === id); if (p) p.quantidade = Math.max(0, p.quantidade - 1); PONTE.resgata(true).then(carrega); return out;
    },
  };
})();

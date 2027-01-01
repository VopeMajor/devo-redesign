/* DEVO v3 · os visitantes da Casa: quem bate à porta, a conversa, os presentes e o vínculo.
   O servidor decide tudo (lib/devo/visitantes-server.ts): quem vem, qual conversa e quanto vale cada resposta. As falas são
   do Rup e chegam prontas, com a expressão de cada uma; aqui só se monta o roteiro para a caixa de conversa (conversa.js).
   A encenação na sala fica em cena.js (recebe). As janelas do telefone, da loja e dos presentes, em quarto/vinculos.js. */
window.VISITANTES = (() => {
  // a última resposta do servidor; null enquanto a casa não atende (ou o sistema está desligado)
  let D = null, erro = '';   // erro: por que a última leitura não veio (vazio quando veio, ou quando o sistema está desligado)
  const guarda = r => { if (r && r.liberado) D = r; else if (r && r.liberado === false) D = null; return r };
  // sem resposta, a Casa continua como era: os visitantes nunca impedem de entrar nela
  async function traz() { try { const r = await PONTE.visitantes(); erro = r && r.ok === false ? r.erro : ''; guarda(r) } catch { erro = 'Sem resposta do servidor. Confira a conexão.' } return D }
  async function pede(action, mais) { const r = await PONTE.visitantes({ action, ...mais }).catch(() => ({ ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' })); return r.ok ? guarda(r) : r }
  const porta = () => D && D.porta;
  const espera = () => porta() && porta().estado === 'espera' ? porta() : null, dentro = () => porta() && porta().estado === 'dentro' ? porta() : null;

  let deve = '';
  const O = { galo: 'o Galo', herdeiro: 'o Herdeiro' }, artigo = q => O[q] || (D && D.vinculos.find(v => v.npc === q) || {}).nome || 'a visita';
  const maius = t => t.charAt(0).toUpperCase() + t.slice(1);
  const sem = t => PONTE.cru(t).replace(/^\[([^\[\]]*)\]$/, '$1');   // narração e pensamento já aparecem em itálico: os colchetes do texto sobram
  const linha = l => l.q === 'npc' ? { g: PONTE.cru(l.t), pose: l.pose } : l.q === 'n' ? { n: sem(l.t) } : { p: sem(l.t) };

  /* o que a resposta rendeu, num aviso só, com as palavras do Rup */
  const horas = m => { m = Math.abs(m); const h = Math.floor(m / 60), r = Math.round(m % 60); return [h && `${h} ${h === 1 ? 'hora' : 'horas'}`, r && `${r} min`].filter(Boolean).join(' e ') }, sinal = n => (n > 0 ? '+' : '−') + Math.abs(n);
  function avisos(npc, e, antes, depois) {
    if (!e) return []; const l = [], nome = (D.vinculos.find(v => v.npc === npc) || {}).nome || '';
    if (e.minutos) l.push(`${e.minutos > 0 ? '+' : '−'}${horas(e.minutos)}`);
    if (e.karma) l.push(`${sinal(Math.abs(e.karma))} Karma ${e.karma > 0 ? 'Ordeiro' : 'Caótico'}`);
    if (e.essencia > 0) l.push(`+${e.essencia} Essência de Afinidade: ${nome}`);
    const out = [];
    if (e.essencia < 0) out.push({ e: `Você prejudicou seu relacionamento com ${artigo(npc)} | ${sinal(e.essencia)} Essências`, com: npc });
    if (l.length) out.push({ e: l.join(' | '), com: npc, ...(e.minutos ? { palco: e.minutos > 0 ? 'tempo' : 'tempoCai' } : {}) });
    if (e.deuGuardaChuva) out.push({ e: `Guarda-chuva entregue a${artigo(npc)}`, com: npc });
    if (antes && depois && antes.nivel !== depois.nivel) out.push({ e: `Vínculo com ${artigo(npc)}: ${depois.nivelNome}`, cartao: { icone: 'vinculo', rot: `Vínculo com ${artigo(npc)}`, grande: depois.nivelNome }, com: npc });
    if (e.torre) out.push({ e: `+${e.torre.q} ${e.torre.q === 1 ? 'Essência' : 'Essências'} para a ${e.torre.torre}`, com: npc });
    return out;
  }
  const vinculo = q => D && D.vinculos.find(v => v.npc === q);

  /* o roteiro: a campainha, o olho mágico e a conversa. `atende`, `responde` e `ignora` falam com o servidor antes de a cena andar */
  function roteiro(npc, entra) {
    const cv = () => (porta() || {}).conversa, passos = [];
    // a escolha que está na mesa: a resposta de cada opção só chega depois de escolhida
    const mesa = c => ({ id: 'fala', esc: c.opcoes.map(o => ({ t: PONTE.cru(o.t), i: o.i, resp: [] })) });
    // a conversa pode começar calada (o Rup não escreveu abertura) ou ser retomada: o retrato aparece e a caixa pede a resposta
    const mudo = { m: 'Escolha o que dizer.', pose: 'neutro', logo: true };
    const conversa = c => {
      if (c.feitas.length) { const u = c.feitas[c.feitas.length - 1].r.filter(l => l.q === 'npc').pop(); return [u ? linha(u) : mudo, ...(c.fim ? [] : [mesa(c)])] }
      return [...c.abre.map(linha), ...(c.abre.some(l => l.t) ? [] : [mudo]), ...(c.fim ? [] : [mesa(c)])];
    };
    if (entra) {
      passos.push({ palco: 'toca', n: 'Som de campainha' }, { n: 'Tem alguém na porta.' }, { palco: 'olho', n: 'Você olha pelo olho mágico.' });
      const abrir = { op: 'abrir', t: 'Abrir a porta', acao: true, resp: [] };
      passos.push({ id: 'porta', esc: [{ op: 'ignorar', t: 'Ignorar', acao: true, resp: [{ palco: 'toca', n: 'Depois de alguma insistência, a figura desconhecida parece ter ido embora.' }, { fim: 'ignorou' }] }, abrir] });
    } else passos.push(...conversa(cv()));
    // devolve { ok } como a conversa espera, e completa a opção escolhida com o que vem depois
    async function escolheu(id, i, esc, api) {
      const o = esc[i];
      if (id === 'porta') {
        if (o.op === 'ignorar') { const r = await pede('encerrar'); return r.ok ? { ok: true } : r }
        const r = await pede('atender', { npc });
        // quem estava no olho mágico deu lugar a outra pessoa: a cena se encerra e a campainha toca para quem chegou
        if (!r.ok) { await traz(); const q = porta(); if (q && q.npc === npc) return r; o.resp = [{ n: PONTE.cru(r.erro) }, { fim: 'trocou' }]; return { ok: true } }
        o.resp = [{ palco: 'simonPorta', n: 'A porta é aberta gradualmente.', espera: true }, ...conversa(cv())]; return { ok: true };
      }
      const antes = vinculo(npc), n = cv().n; api.segura(true);
      let r = await pede('responder', { n, opcao: o.i });
      // a resposta pode ter sido gravada sem a tela saber (rede caiu no meio): confere e segue de onde o servidor está
      if (!r.ok) { await traz(); const q = porta(); if (!(q && q.npc === npc && q.estado === 'dentro' && q.conversa && q.conversa.n > n)) { api.segura(false); return r } r = await pede('responder', { n, opcao: o.i }); if (!r.ok) r = { ok: true } }
      const c = cv(), feita = c.feitas[c.feitas.length - 1], av = avisos(npc, r.efeito, antes, vinculo(npc));
      if (!(r.efeito && r.efeito.minutos)) api.segura(false); else deve = `Conversa com ${artigo(npc)}: ${av.find(a => a.palco).e.replaceAll(' | ', ', ')}`;   // o que ela só leria mais adiante: se sair antes, a sala conta
      o.resp = [...feita.r.map(linha), ...av, ...(c.fim ? [] : [mesa(c)])]; return { ok: true };
    }
    return { passos, escolheu };
  }
  /* o presente entregue: a fala e o que ele valeu */
  const agradece = (npc, r, antes) => [{ g: PONTE.cru(r.fala), pose: r.pose }, ...avisos(npc, { essencia: r.essencia, torre: r.torre }, antes, vinculo(npc))];

  return { get deve() { return deve }, contou() { deve = '' }, traz, pede, porta, espera, dentro, roteiro, agradece, vinculo, artigo, maius, get D() { return D }, get erro() { return erro } };
})();

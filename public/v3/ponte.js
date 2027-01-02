/* DEVO v3 · a ponte entre o Sistema (este quadro) e o jogo (components/v3/v3-app.tsx, na página de fora).
   As telas montam HTML com texto, então TODO texto que vem do jogo passa por limpa() antes de chegar nelas: nome, aviso
   ou anúncio escrito por alguém nunca vira código. Quem escreve com textContent, aria-label ou value usa PONTE.cru(). */
(function () {
  let P = null, FORA = null;
  try { for (let w = window.parent; ; w = w.parent) { if (w.DEVO_PONTE) { P = w.DEVO_PONTE; FORA = w; break } if (w.parent === w) break } } catch {}
  if (!P) { location.replace('/v3'); throw new Error('O Sistema precisa do jogo em volta.') }
  /* o jogo ficou aberto durante uma publicação: a página de fora é a antiga e não conhece o que há de novo aqui. Recarrega uma
     vez por versão (o save sai no pagehide) e a página volta ao cômodo em que se ia entrar */
  if (window.DEVO_V && P.versao !== window.DEVO_V) {
    let foi = window.DEVO_V;
    try {
      foi = sessionStorage.getItem('devo-v3-recarga'); sessionStorage.setItem('devo-v3-recarga', window.DEVO_V);
      const q = new URLSearchParams(location.search), c = q.get('c');
      if (foi !== window.DEVO_V && c) sessionStorage.setItem('devo-v3-volta', c === 'torre' ? `torre:${q.get('t') || ''}${q.has('galo') ? ':galo' : ''}` : c);
    } catch { foi = window.DEVO_V }
    if (foi !== window.DEVO_V) { FORA.location.reload(); throw new Error('Versão nova: a página recarrega.') }
  }
  const T = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }, V = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
  const limpa = v => typeof v === 'string' ? v.replace(/[&<>"']/g, c => T[c]) : Array.isArray(v) ? v.map(limpa) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, limpa(x)])) : v;
  const cru = s => String(s ?? '').replace(/&(?:amp|lt|gt|quot|#39);/g, c => V[c]);
  // arte de evento: caminho do próprio jogo ou endereço https, sem nada que saia de um url() ou de um atributo
  const LEVE = { '/images/cards-spread.png': '/images/cards-spread-1024.webp' };   // PNG antigo e pesado: aqui usa a cópia leve
  const arte = (v, lado) => { let u = cru(v); u = LEVE[u] || u; if (!/^(\/images\/|\/v3\/objetos\/|\/v3\/img-conflito\/|\/v3\/img-inv\/|\/api\/anuncios\/foto\?id=|https:\/\/)[^\s"'()<>\\]+$/.test(u)) return null; return limpa(lado && u[0] === '/' ? u.replace(/-(256|512|768|1024)\.webp$/, `-${lado}.webp`) : u) };
  let votosEm = -1, votos = [];
  const JANELA = Math.random().toString(36).slice(2);   // cada janela lê a sua conversa
  let cedo = false; const CAMINHO = new Map(), le = async k => limpa(await P.busca(k));
  const PONTE = window.PONTE = {
    d: limpa(P.estado()), cat: limpa(P.catalogo()), limpa, cru, arte,
    // o que abre por cima espera o histórico assentar (base.js: camada); com o Galo na porta, entrar na Casa pergunta antes (casa.js)
    depois: f => f(), convite: null,
    abre: k => PONTE.depois(() => P.abre(k)),
    viu: k => P.viu(k), galo: () => PONTE.depois(() => P.galo()), sair: () => P.sair(), titulo: t => P.titulo(t),
    ambienteEntra: () => P.ambienteEntra(),
    conversa: k => P.conversa(k, JANELA), pergunta: (k, c) => P.pergunta(k, c), adianta: k => P.adianta(k), contato: (k, nome) => { P.contato(k, nome) },
    texto: t => limpa(P.texto(t)), corujaVista: () => P.corujaVista(),
    antiga: (k, aba) => PONTE.depois(() => P.antiga(k, aba)), busca: k => { const c = CAMINHO.get(k); if (c && Date.now() - c.em < 3000) return c.p; const em = Date.now(), p = le(k); if (cedo) { const x = { em, p }, tira = () => CAMINHO.get(k) === x && CAMINHO.delete(k); CAMINHO.set(k, x); p.then(() => setTimeout(tira, 1500), tira) } return p },
    /* leitura adiantada: o toque num atalho já pede o que a tela vai mostrar, e a tela aproveita o pedido que está a caminho */
    cedo: f => { cedo = true; try { f() } finally { cedo = false } }, arcano: async c => limpa(await P.arcano(c)), avatar: async () => { const b = await P.avatar(); return b && BONECO.folhaStatus(b) },
    troca: c => P.troca(c), reflexao: n => P.reflexao(n), poco: async c => limpa(await P.poco(c)),
    casa: async c => { const r = limpa(await P.casa(c)); PONTE.d = limpa(P.estado()); return r }, resgata: quieto => P.resgata(quieto),
    // a cena em pixel: entrar num cômodo, sair dela, dizer que está de pé; o boneco e a visita da noite
    entra: (c, visita) => PONTE.depois(() => P.entra(c, visita)), fechaCena: k => PONTE.depois(() => P.fechaCena(k)), cenaPronta: erro => P.cenaPronta(erro),
    salao: async c => { const r = limpa(await P.salao(c)); PONTE.d = limpa(P.estado()); return r },
    jogos: async c => { const r = limpa(await P.jogos(c)); PONTE.d = limpa(P.estado()); return r },
    // a Mesa da equipe monta tudo com o próprio esc(): aqui o texto passa como veio
    mesa: c => P.mesa(c),
    conflito: async c => { const r = limpa(await P.conflito(c)); PONTE.d = limpa(P.estado()); return r },
    sac: async c => limpa(await P.sac(c)),
    contas: async c => limpa(await P.contas(c)),
    corp: async c => { const r = limpa(await P.corp(c)); PONTE.d = limpa(P.estado()); return r },
    catedral: async c => limpa(await P.catedral(c)), torre: async c => limpa(await P.torre(c)),
    // os visitantes da Casa: quem bate, a conversa, os presentes, o vínculo e as decorações
    visitantes: async c => { const r = limpa(await P.visitantes(c)); PONTE.d = limpa(P.estado()); return r },
    trevor: async c => limpa(await P.trevor(c)),
    visita: async c => { const r = limpa(await P.visita(c)); PONTE.d = limpa(P.estado()); return r },
    boneco: async ap => { const r = limpa(await P.boneco(ap)); PONTE.d = limpa(P.estado()); return r }, peca: async (k, idem) => { const r = limpa(await P.peca(k, idem)); PONTE.d = limpa(P.estado()); return r }, dialogo: async c => { const r = limpa(await P.dialogo(c)); PONTE.d = limpa(P.estado()); return r },
    votos: () => { if (PONTE.d.votosEm !== votosEm) { votos = limpa(P.votos()); votosEm = PONTE.d.votosEm } return votos },
    voto: async c => { const r = limpa(await P.voto(c)); PONTE.d = limpa(P.estado()); return r },
    checkin: async alvo => { const r = limpa(await P.checkin(alvo)); PONTE.d = limpa(P.estado()); return r }, recarrega: q => P.recarrega(q),
    neblina: () => limpa(P.neblina()), roteiro: id => limpa(P.roteiro(id)), chama: (id, rever) => P.chama(id, rever), fimChamada: fim => P.fimChamada(fim),
    cerimoniou: ids => { P.cerimoniou(ids) },
    limpaAvisos: () => P.limpaAvisos(), som: on => P.som(on), ambiente: v => P.ambiente(v),
    instala: () => P.instala(), notificacoes: () => P.notificacoes(), testa: () => P.testa(),
  };
  // qualquer envio desfaz a leitura adiantada: ela pode ter saído antes dele
  for (const k of ['arcano', 'troca', 'reflexao', 'poco', 'casa', 'resgata', 'salao', 'jogos', 'mesa', 'conflito', 'contas', 'corp', 'catedral', 'torre', 'visitantes', 'trevor', 'visita', 'boneco', 'peca', 'dialogo', 'voto', 'checkin']) { const f = PONTE[k]; PONTE[k] = (...a) => { CAMINHO.clear(); return f(...a) } }
  /* tempo real: o jogo entrega os assuntos que mudaram no servidor ('sinal'); a tela diz quais lhe interessam. Mudanças juntas viram
     uma releitura só. Devolve quem desliga */
  PONTE.ouve = (assuntos, f) => {
    let t = 0; const l = assuntos.split(' '), g = e => { if (!e.detail.some(k => l.includes(k))) return; clearTimeout(t); t = setTimeout(f, 120, e.detail) };
    document.addEventListener('sinal', g); return () => { clearTimeout(t); document.removeEventListener('sinal', g) };
  };
  let mexi = 0; for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { const a = Date.now(); if (a - mexi > 5000) { mexi = a; FORA.dispatchEvent(new Event('devo-mexeu')) } }, { capture: true, passive: true });
  // o que é da pessoa (itens, desbloqueios, Virtudes) refaz a tela em que se está, se nada estiver aberto por cima dela
  const MEUS = new Set(['status', 'arcanos', 'inventario']); PONTE.ouve('eu', () => { if (window.SIS && SIS.atual && MEUS.has(SIS.atual()) && !document.querySelector('.veu')) document.dispatchEvent(new CustomEvent('ponte-volta')) });
  /* carta criada na Mesa com o jogo aberto: o catálogo troca no lugar, e quem guarda um índice dele (POR, CT…) refaz o seu em aoCat */
  PONTE.aoCat = []; let catV = PONTE.d.catV;
  const cataloga = () => { if (PONTE.d.catV === catV) return; catV = PONTE.d.catV; const n = limpa(P.catalogo()); for (const k of ['cartas', 'colecoes']) PONTE.cat[k].splice(0, PONTE.cat[k].length, ...n[k]); PONTE.aoCat.forEach(f => f()) };
  const solta = [P.assina(() => { PONTE.d = limpa(P.estado()); cataloga(); document.dispatchEvent(new CustomEvent('ponte')) })];
  // só quando a tela está de pé: antes disso não há onde mostrar um aviso
  PONTE.pronto = () => {
    if (new URLSearchParams(location.search).has('janela')) return;
    // marcando presença ou com a janela do prêmio aberta, o aviso espera: não cobre o que se ganhou
    const entrega = a => SIS.segura || document.querySelector('.cl-veu,.ce-veu') ? setTimeout(entrega, 400, a) : SIS.calaAviso && SIS.calaAviso(a) ? 0 : SIS.notifica(limpa(a));
    solta.push(P.avisos(entrega)); P.pronto();
  };
  addEventListener('pagehide', () => { P.conversa(null, JANELA); solta.forEach(f => f()) });
})();

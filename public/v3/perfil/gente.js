/* O visual que cada pessoa escolheu no mini perfil, para usar fora dele (chat e membros da Corporação): foto, moldura, letra, emblema e
   balão, tudo parado. Quem não escolheu nada continua com a inicial de sempre. */
(() => {
  const V = new Map(), pedidos = new Map(), LUZES = 21, EMBS = 16, NOMES = ['coroa', 'gotico', 'neon', 'brasa', 'falha', 'pena', 'veneno', 'prisma', 'astral', 'trovao', 'vitral', 'companhia', 'rosa', 'ferro', 'rubi', 'alma', 'aspide', 'eclipse'];
  const claro = () => document.documentElement.dataset.tema === 'claro', q = window.DEVO_V ? '?v=' + window.DEVO_V : '';
  const arq = (t, k, n) => `/v3/perfil/chat/${t}${k}${k < n ? (claro() ? '-c' : '-e') : ''}.webp`;
  let letras = false; const comLetras = () => { if (letras) return; letras = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/v3/perfil/nomes.css' + q; document.head.append(l) };
  /* os balões saem do mesmo desenho do perfil, buscado só quando alguém da conversa usa um; os de bichinho pedem só um arquivo leve */
  let des = null; const desenho = tudo => (des && (!tudo || des.tudo)) ? des : des = Object.assign(Promise.all((tudo ? ['luz', 'bordas', 'bordas-2', 'emblemas', 'baloes'] : ['baloes']).map(f => fetch(`/v3/perfil/${f}.js${q}`).then(r => { if (!r.ok) throw 0; return r.text() }))).then(t => new Function(t.join('\n;') + '\n;return{GBL,BAL}')()).catch(() => { des = null; return null }), { tudo });
  // quem já está sendo buscado por outra parte da tela é esperado, não pedido de novo
  async function pega(ids) {
    const u = [...new Set(ids)].filter(i => i && !V.has(i)), vindo = [...new Set(u.map(i => pedidos.get(i)).filter(Boolean))], l = u.filter(i => !pedidos.has(i)).slice(0, 60);
    if (l.length) { const p = busca(l); l.forEach(i => pedidos.set(i, p)); vindo.push(p) } return (await Promise.all(vindo)).some(Boolean);
  }
  async function busca(l) {
    try { const r = await fetch('/api/perfil?visuais=' + l.join(','), { cache: 'no-store' }); if (!r.ok) throw 0; const d = await r.json(); l.forEach(i => V.set(i, null)); for (const x of d.visuais || []) V.set(x.id, x); return true } catch { return false } finally { l.forEach(i => pedidos.delete(i)) }
  }
  const tem = id => V.get(id) || null;
  function face(id, inicial) { const x = tem(id); if (!x || !x.foto && x.pecas.molduras < 0) return inicial; const m = x.pecas.molduras; return `<i class="co-ini gp${x.foto ? ' ft' : ''}" aria-hidden="true">${x.foto ? `<img class="gp-f" src="${x.foto}" alt="">` : inicial.replace(/<[^>]+>/g, '')}${m >= 0 ? `<img class="gp-m" src="${arq('m', m, LUZES)}" alt="">` : ''}</i>` }
  function nome(id, txt) { const x = tem(id); if (!x) return txt; const p = x.pecas; if (p.nome >= 0) comLetras(); return (p.nome >= 0 ? `<span class="nm nm-${NOMES[p.nome]}${claro() ? ' nc' : ''}" data-n="${txt}">${txt}</span>` : txt) + (p.emblemas >= 0 ? `<img class="gp-e" src="${arq('e', p.emblemas, EMBS)}" alt="">` : '') }
  // só pinta o balão que está perto de aparecer: a conversa abre leve
  const TAM = new ResizeObserver(l => l.forEach(e => e.target._visto && pintaBalao(e.target))), VE = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target._visto = 1; VE.unobserve(e.target); pintaBalao(e.target) } }), { rootMargin: '160px' });
  async function pintaBalao(b) { const c = b.querySelector(':scope>.gp-b'), k = +b.dataset.bal; if (!c) return; const alto = k >= 16 || k === 1, d = await desenho(!alto); if (!d || !c.isConnected) return c.isConnected && (c.remove(), b.classList.remove('gp-bal', 'alto')); if (!await d.GBL.espera(k)) return c.isConnected && (c.remove(), b.classList.remove('gp-bal', 'alto')); if (!c.isConnected) return; const w = b.clientWidth + 28, h = b.clientHeight + (alto ? 39 : 28), z = Math.min(2, devicePixelRatio || 1), eh = [w, h, claro()] + ''; if (c._eh === eh || w < 40) return; c._eh = eh; c.width = Math.round(w * z); c.height = Math.round(h * z); document.documentElement.classList.toggle('claro', claro()); d.GBL(c.getContext('2d'), k, .6, z); document.documentElement.classList.remove('claro'); b.style.setProperty('--bt', claro() ? '#1b1a1c' : d.BAL[k][2]); b.classList.add('pinto') }
  function balao(id, b) { const x = tem(id); if (!x || x.pecas.baloes < 0 || b.classList.contains('gp-bal')) return; b.dataset.bal = x.pecas.baloes; b.classList.add('gp-bal'); b.classList.toggle('alto', x.pecas.baloes >= 16 || x.pecas.baloes === 1); const c = document.createElement('canvas'); c.className = 'gp-b'; c.setAttribute('aria-hidden', 'true'); b.prepend(c); TAM.observe(b); VE.observe(b) }
  const tira = b => { const c = b.querySelector(':scope>.gp-b'); if (c) c.remove(); b.classList.remove('gp-bal', 'pinto', 'alto'); b.style.removeProperty('--bt'); delete b.dataset.bal; b._visto = 0; TAM.unobserve(b); VE.unobserve(b) };
  const revestir = () => document.dispatchEvent(new CustomEvent('gente'));   // quem mostra gente veste de novo
  document.addEventListener('perfil', () => { V.clear(); revestir() }); document.addEventListener('tema', revestir); PONTE.ouve('gente', () => { if (V.size) { V.clear(); revestir() } });
  SIS.gente = { pega, face, nome, balao, tem, tira };
})();

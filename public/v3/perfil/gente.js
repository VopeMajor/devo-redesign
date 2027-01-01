/* O visual que cada pessoa escolheu no mini perfil, para usar fora dele (chat e membros da Corporação): foto, moldura, letra, emblema e
   balão, tudo parado. Quem não escolheu nada continua com a inicial de sempre. */
(() => {
  const V = new Map(), pedidos = new Map(), LUZES = 21, NOMES = ['coroa', 'gotico', 'neon', 'brasa', 'falha', 'pena', 'veneno', 'prisma', 'astral', 'trovao', 'vitral', 'companhia', 'rosa', 'ferro', 'rubi', 'alma', 'aspide', 'eclipse'];
  const claro = () => document.documentElement.dataset.tema === 'claro', q = window.DEVO_V ? '?v=' + window.DEVO_V : '';
  const arq = (t, k, n) => `/v3/perfil/chat/${t}${k}${k < n ? (claro() ? '-c' : '-e') : ''}.webp`;
  let letras = false; const comLetras = () => { if (letras) return; letras = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/v3/perfil/nomes.css' + q; document.head.append(l) };
  /* os balões saem do mesmo desenho do perfil, buscado só quando alguém da conversa usa um */
  let des = null; const desenho = () => des ||= fetch(`/v3/perfil/baloes.js${q}`).then(r => { if (!r.ok) throw 0; return r.text() }).then(t => new Function(t + '\n;return{GBL,BAL}')()).catch(() => { des = null; return null });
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
  function nome(id, txt) { const x = tem(id); if (!x) return txt; const p = x.pecas; if (p.nome >= 0) comLetras(); return (p.nome >= 0 ? `<span class="nm nm-${NOMES[p.nome]}${claro() ? ' nc' : ''}" data-n="${txt}">${txt}</span>` : txt) + (p.emblemas >= 0 ? `<img class="gp-e" src="${arq('t', p.emblemas, 0)}" alt="">` : '') }
  // só pinta o balão que está perto de aparecer: a conversa abre leve
  const TAM = new ResizeObserver(l => l.forEach(e => e.target._visto && pintaBalao(e.target))), VE = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target._visto = 1; VE.unobserve(e.target); pintaBalao(e.target) } }), { rootMargin: '160px' });
  // um balão por quadro: a conversa abre sem engasgar
  let fila = Promise.resolve(); const vez = () => fila = fila.then(() => new Promise(ok => { const t = setTimeout(ok, 80); requestAnimationFrame(() => { clearTimeout(t); ok() }) }));
  async function pintaBalao(b) { const c = b.querySelector(':scope>.gp-b'), k = +b.dataset.bal; if (!c) return; const d = await desenho(); if (!d || !c.isConnected) return c.isConnected && (c.remove(), b.classList.remove('gp-bal', 'alto')); if (!await d.GBL.espera(k)) return c.isConnected && (c.remove(), b.classList.remove('gp-bal', 'alto')); if (!c.isConnected) return; const w = b.clientWidth + 28, h = b.clientHeight + 39, z = Math.min(3, devicePixelRatio || 1), eh = [w, h, z, claro()] + ''; if (c._eh === eh || w < 40) return; c._eh = eh; await vez(); if (!c.isConnected || c._eh !== eh) return; c.width = Math.round(w * z); c.height = Math.round(h * z); document.documentElement.classList.toggle('claro', claro()); d.GBL(c.getContext('2d'), k, .6, z); document.documentElement.classList.remove('claro'); const papel = d.BAL[k][3] === 1, noite = d.BAL[k][3] === 2; b.style.setProperty('--bt', claro() && !noite ? '#1b1a1c' : d.BAL[k][2]); b.classList.add('pinto'); b.classList.toggle('regua', d.GBL.regua.has(k)); b.classList.toggle('papel', papel); b.classList.toggle('noite', noite); b.querySelectorAll('.nm').forEach(n => n.classList.toggle('nc', claro() && !noite || papel));
    if (d.GBL.vivo(k)) { c._anda = [d.GBL, k, z]; PERTO.observe(c) } }
  /* balões que se mexem (dono, 30/12): dez quadros por segundo, só os que estão na tela, no máximo oito; parados com movimento reduzido ou com a aba escondida */
  const calmo = matchMedia('(prefers-reduced-motion:reduce)'), NA_TELA = new Set(), PERTO = new IntersectionObserver(l => { l.forEach(e => e.isIntersecting && e.target.isConnected ? NA_TELA.add(e.target) : NA_TELA.delete(e.target)); anda() }); let rel = 0;
  function anda() { if (!NA_TELA.size) { clearInterval(rel); rel = 0; return } rel ||= setInterval(() => { if (document.hidden || calmo.matches) return; const z0 = performance.now(), t = z0 / 1000 % 4.8, fila = [...NA_TELA]; let n = 0; for (const c of fila) { if (!c.isConnected) { NA_TELA.delete(c); PERTO.unobserve(c); continue } if (n++ > 7 || n > 1 && performance.now() - z0 > 9) break; const [G, k, z] = c._anda; G(c.getContext('2d'), k, t, z, 0, claro()); NA_TELA.delete(c); NA_TELA.add(c) } if (!NA_TELA.size) anda() }, 100) }
  function balao(id, b) { const x = tem(id); if (!x || x.pecas.baloes < 0 || b.classList.contains('gp-bal')) return; b.dataset.bal = x.pecas.baloes; b.classList.add('gp-bal', 'alto'); const c = document.createElement('canvas'); c.className = 'gp-b'; c.setAttribute('aria-hidden', 'true'); b.prepend(c); TAM.observe(b); VE.observe(b) }
  const tira = b => { const c = b.querySelector(':scope>.gp-b'); if (c) { NA_TELA.delete(c); PERTO.unobserve(c); c.remove() } b.classList.remove('gp-bal', 'pinto', 'alto', 'papel', 'noite', 'regua'); b.style.removeProperty('--bt'); delete b.dataset.bal; b._visto = 0; TAM.unobserve(b); VE.unobserve(b) };
  const revestir = () => document.dispatchEvent(new CustomEvent('gente'));   // quem mostra gente veste de novo
  document.addEventListener('perfil', () => { V.clear(); revestir() }); document.addEventListener('tema', revestir); PONTE.ouve('gente', () => { if (V.size) { V.clear(); revestir() } });
  SIS.gente = { pega, face, nome, balao, tem, tira };
})();

/* O Diário e os Convites dentro do mini perfil (dono, 28/12: nada mais abre o Record antigo). Uma folha por vez, sem rolar a tela.
   Diário: as cápsulas que o Poço devolveu (/api/eu). Convites: a cota de quem joga (/api/invites); a equipe usa os da Mesa. */
window.PAPEIS = ({ pf, pede, avisa, SOM, LUZ, esc, FORA }) => {
  const d = document.createElement('dialog'); d.className = 'txt pap sis-janela'; d.setAttribute('aria-labelledby', 'paT'); d.innerHTML = `${LUZ}<div class="pa"></div><p class="lt" role="status"></p>`; pf.append(d);
  const X = d.querySelector('.pa'), $ = s => X.querySelector(s), dia = t => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t)), curto = t => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(new Date(t));
  const SETA = v => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${v < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
  // avisos lidos em voz alta: a região fica fora do que é repintado
  const LT = d.querySelector('.lt'), diz = t => { LT.textContent = ''; setTimeout(() => LT.textContent = t, 60) }; let vez = 0, oc = false, volta = null;
  const poe = (tit, meio, pe = '') => { X.innerHTML = `<h2 id="paT" tabindex="-1">${tit}</h2>${meio}<p class="er"></p><div class="bts${pe ? '' : ' um'}">${pe}<button type="button" data-x="sai">Fechar</button></div>` };
  const vira = (p, n, que) => n < 2 ? '' : `<div class="vira"><button type="button" data-x="ant" aria-label="${que} anterior"${p ? '' : ' disabled'}>${SETA(-1)}</button><span aria-live="polite"><b>${p + 1}</b> de ${n}</span><button type="button" data-x="prox" aria-label="Próxima ${que.toLowerCase()}"${p < n - 1 ? '' : ' disabled'}>${SETA(1)}</button></div>`;
  let passa = () => {};
  async function abre(k) {
    const minha = ++vez, eq = k === 'diario'; if (!d.open) volta = document.activeElement; poe(eq ? 'Diário' : 'Convites', '<p class="nd" role="status">Abrindo…</p>'); if (!d.open) d.showModal(); $('h2').focus();
    try { const r = await pede(eq ? '/api/eu' : '/api/invites'); if (minha !== vez || !d.open) return; eq ? diario(r) : convites(r) } catch (e) { if (minha !== vez || !d.open) return; poe(eq ? 'Diário' : 'Convites', `<p class="nd">${esc(e.message)}</p>`, '<button type="button" class="ok" data-x="de">Tentar de novo</button>'); passa = x => x === 'de' && abre(k); diz(e.message); $('[data-x="de"]').focus() }
  }
  function diario(r) {
    const L = (r.inventario || []).filter(i => i.kind === 'capsula').sort((a, b) => b.firstAt - a.firstAt), pode = r.acesso.sistemas; let p = 0;
    if (!pode.diario) return poe('Diário', '<p class="nd">O Diário abre depois que você vence o Deadly Vote do tutorial.</p>');
    if (!L.length) { poe('Diário', '<div class="cap vz"><img src="/v3/img-mesa/p-capsula.webp" alt=""><p>Nenhuma cápsula ainda. O Poço às vezes devolve uma, no fundo do balde.</p></div>', pode.poco ? '<button type="button" class="ok" data-x="poco">Ir ao Poço</button>' : ''); passa = x => x === 'poco' && (d.close(), FORA && FORA.vai && FORA.vai('poco')); return }
    const folha = () => {
      const c = L[p], m = c.meta || {}, t = typeof m.texto === 'string' ? m.texto : c.description || '', cru = /^\[?TEXTO PROVIS/i.test(t);
      poe('Diário', `<p class="ab">Cápsulas do tempo que o Poço dos Milagres devolveu. Cada uma guarda um pedaço do mundo de DEVO.</p><article class="cap"><img src="/v3/img-mesa/p-capsula.webp" alt=""><header><small>${dia(c.firstAt)}</small><h3>${esc(m.titulo || c.name)}</h3></header><div class="tx">${cru ? '<p class="br">Esta página ainda está em branco.</p>' : t.split(/\n+/).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('')}</div></article>${vira(p, L.length, 'Cápsula')}`);
      // texto que não cabe: o fim fica esmaecido até a pessoa chegar nele
      const x = $('.tx'), fim = () => x.classList.toggle('mais', x.scrollHeight - x.scrollTop - x.clientHeight > 4); if (x.scrollHeight > x.clientHeight + 2) { x.tabIndex = 0; x.setAttribute('role', 'region'); x.setAttribute('aria-label', 'Texto da cápsula'); x.onscroll = fim; fim() }
      passa = x => { if (x !== 'ant' && x !== 'prox') return; p += x === 'ant' ? -1 : 1; SOM.tocar('passa', .5); folha(); diz(`${(L[p].meta || {}).titulo || L[p].name}, ${p + 1} de ${L.length}`); (X.querySelector(`[data-x="${x}"]:not(:disabled)`) || X.querySelector('.vira button:not(:disabled)')).focus() };
    }; folha();
  }
  function convites(r) {
    let L = r.invites, p = 0, q = r.quota, nota = '', novo = '', cert = '', certEm = 0, pedido = null; const TAM = () => innerHeight < 780 ? 2 : 3;
    const relê = async () => { const x = await pede('/api/invites'); L = x.invites; q = x.quota; r = x };
    const folha = (foco, erro = '') => {
      const n = Math.max(1, Math.ceil(L.length / TAM())); p = Math.min(p, n - 1); const pode = r.canGrant.includes('player');
      const li = i => { const u = !!i.usedAt, c = cert === i.code, cod = esc(i.code), rev = `<button type="button" class="${c ? 'ok' : ''}" data-x="${c ? 'some' : 'rev'}" data-c="${cod}" aria-label="Revogar ${cod}"${c ? ' aria-describedby="paR"' : ''}>Revogar</button>`; return `<li class="${u ? 'us' : ''}${novo === i.code ? ' novo' : ''}"><b>${cod}</b><small${c ? ' id="paR"' : ''}>${u ? `Usado por ${esc(i.usedBy || 'alguém que saiu do DEVO')} em ${curto(i.usedAt)}` : c ? 'Revogar apaga o código e devolve o convite.' : (novo === i.code ? 'Código gerado · ' : '') + esc(i.note || 'Sem anotação') + ' · ' + curto(i.createdAt)}</small>${u ? '<i>Usado</i>' : `<span>${c ? rev + '<button type="button" data-x="fica">Manter</button>' : `<button type="button" data-x="copia" data-c="${cod}" aria-label="Copiar ${cod}">Copiar</button>` + rev}</span>`}</li>` };
      poe('Convites', `<p class="ab">${q > 0 ? `Você pode gerar <b>${q} ${q === 1 ? 'convite' : 'convites'}</b>. A cota não se renova; revogar um código ainda não usado devolve o convite.` : pode ? 'Cada código vale para uma única conta.' : 'Sua cota acabou. Novos convites só chegam como recompensa.'}</p>${pode ? `<div class="ger"><label>Para quem é? (só você vê)<input name="paraquem" maxlength="60" autocomplete="off" value="${esc(nota)}"></label><button type="button" class="ok" data-x="gera">Gerar</button></div>` : ''}${L.length ? `<ul class="cvs">${L.slice(p * TAM(), (p + 1) * TAM()).map(li).join('')}</ul>${vira(p, n, 'Página')}` : '<p class="nd">Nenhum código gerado ainda.</p>'}`);
      $('.er').textContent = erro; if (foco) (X.querySelector(foco) || $('h2')).focus();
    };
    X.oninput = e => { if (e.target.name === 'paraquem') { nota = e.target.value; pedido = null } };
    X.onkeydown = e => { if (e.key === 'Enter' && e.target.name === 'paraquem') { e.preventDefault(); X.querySelector('[data-x="gera"]').click() } };
    const manda = async (b, corpo, foi) => { if (oc) return; oc = true; b.setAttribute('aria-busy', 'true'); const minha = vez; let erro = '', o = null; try { o = await pede('/api/invites', corpo); foi(o); await relê().catch(() => {}); SOM.tocar('confirma', .6) } catch (x) { erro = x.message; SOM.tocar('erro', .5); await relê().catch(() => {}) } oc = false; if (minha === vez && d.open) { folha(corpo.action === 'create' ? erro ? '[data-x="gera"]' : `[data-x="copia"][data-c="${novo}"]` : erro ? `[data-c="${corpo.code}"][data-x="some"],[data-c="${corpo.code}"][data-x="rev"]` : 'h2', erro); if (erro) diz(erro) } };
    passa = (x, b) => {
      if (x === 'ant' || x === 'prox') { p += x === 'ant' ? -1 : 1; cert = ''; SOM.tocar('passa', .5); folha(`[data-x="${x}"]:not(:disabled)`) }
      else if (x === 'gera') manda(b, { action: 'create', role: 'player', note: nota.trim(), idem: pedido ??= crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()) }, o => { novo = o.code; if (!L.some(i => i.code === novo)) { L = [{ code: novo, note: nota.trim(), createdAt: Date.now() }, ...L]; if (q > 0) q-- } nota = ''; pedido = null; p = 0; diz(`Código gerado: ${novo}`) });
      else if (x === 'copia') { const c = b.dataset.c; Promise.resolve().then(() => navigator.clipboard.writeText(c)).then(() => { b.textContent = 'Copiado'; diz(`Código ${c} copiado`); SOM.tocar('confirma', .5); setTimeout(() => b.isConnected && (b.textContent = 'Copiar'), 1800) }, () => { const s = getSelection(), g = document.createRange(); g.selectNodeContents(b.closest('li').querySelector('b')); s.removeAllRanges(); s.addRange(g); const t = 'Não deu para copiar sozinho: o código está selecionado.'; $('.er').textContent = t; diz(t) }) }
      else if (x === 'rev') { cert = b.dataset.c; certEm = performance.now(); SOM.tocar('toque', .45); folha('[data-x="fica"]') } else if (x === 'fica') { const c = cert; cert = ''; folha(`[data-x="rev"][data-c="${c}"]`) }
      else if (x === 'some') { if (performance.now() - certEm < 400) return; const c = b.dataset.c; manda(b, { action: 'revoke', code: c }, () => { cert = ''; L = L.filter(i => i.code !== c); diz(`Código ${c} revogado`) }) }   // um toque duplo não apaga nada
    }; folha();
  }
  // os toques daqui não chegam ao cartão que está atrás
  d.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-x]'); if (!b || b.disabled) return; if (b.dataset.x === 'sai') return d.close(); passa(b.dataset.x, b) });
  d.addEventListener('close', () => { if (d.open) return; vez++; X.innerHTML = ''; SOM.tocar('fecha', .4); if (volta && volta.isConnected && volta.offsetParent) volta.focus() });
  return { abre };
};

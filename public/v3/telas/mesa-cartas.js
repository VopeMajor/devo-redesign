/* Mesa da equipe · Cartas (Owner e Anfitrião): o catálogo de todas as cartas do jogo, com filtro, e a oficina de cartas novas.
   A moldura já vem pronta (carta-face.js): a pessoa põe a foto, escolhe a cor da raridade e escreve o que vai embaixo.
   As cartas do código vêm de PONTE.cat; as criadas, com os rascunhos, de /api/cartas?view=mesa (lib/devo/cartas-criadas-server.ts). */
(function () {
  const M = window.MESA, Z = M.sup, RN = PONTE.cat.raridades, cru = PONTE.cru, ORD = ['comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional'];
  const TIPOS = ['Ataque', 'Defesa', 'Tempo', 'Informação', 'Trapaça'], NATS = ['Usus', 'Benedictio', 'Mutatio', 'Potentia', 'Dominatio'];
  const NADA = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const D = M.cartas = { L: [], COLS: [], LIM: { nome: 26, efeito: 130, frase: 80, arquetipo: 22, colecao: 24, detalhe: 3000, peso: 5 } };
  /* textos crus, como em toda a Mesa: a tela passa tudo por esc() */
  M.POE.cartas = d => { M.junta(D.L, d.criadas.map(c => ({ ...c, criada: true }))); D.COLS = d.colecoes; D.LIM = d.limites; Z.leu.cartas = true };
  const DOJOGO = () => PONTE.cat.cartas.filter(c => !c.id.startsWith('criada-')).map(c => ({ id: c.id, nome: cru(c.n), raridade: c.r, tipo: cru(c.t), natureza: c.nat && cru(c.nat), arquetipo: c.arq && cru(c.arq), peso: c.peso, efeito: cru(c.ef), frase: cru(c.fl), detalhe: cru(c.det || ''), colecao: cru(c.col || ''), sorteio: true, noJogo: true }));

  window.MESA_CARTAS = function (X, K) {
    const { segBt, esc, pl, fala, recibo, U } = X, { SOM } = SIS, { cp, inp, conta, norm, rd } = U, { comRasc, bt, dl, abas, vazio, passa, FECHA, VOLTA, ck, comum, cont, area, contou, abre, grava, liga, num } = K;
    const opts = (l, v) => l.map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join(''), limpo = t => String(t).replace(/\s+/g, ' ').trim(), cor = r => `var(--r-${r === 'promocional' ? 'promo' : r})`;
    const curto = () => innerHeight < 700 && innerWidth <= 760 && innerHeight > innerWidth, deit = () => innerHeight <= 520 && innerWidth > innerHeight, foto = (c, t) => c.criada && !c.foto ? '/v3/img-mesa/verso.webp' : `/images/cartas/${esc(c.id)}/arte-${t}.webp${c.foto ? `?v=${esc(c.foto)}` : ''}`;
    const face = (c, src) => CARTA_FACE({ r: c.raridade, n: esc(c.nome || 'Nome da carta'), arq: esc(c.arquetipo || '—'), nat: c.natureza && esc(c.natureza), t: esc(c.tipo), ef: esc(c.efeito || 'O efeito da carta aparece aqui.'), fl: esc(c.frase || ''), col: esc(c.colecao || '') }, src, RN, c.peso);
    const rar = r => `<span class="ct-r" style="--r:${cor(r)}">${RN[r]}</span>`, situ = c => c.criada && !c.noJogo ? 'Rascunho' : !c.sorteio ? 'Fora dos sorteios' : 'No jogo';

    /* ==================== O catálogo ==================== */
    function cartas() {
      const st = { aba: 'jogo', p: 0, q: '', r: '', t: '', c: '' }, todas = () => [...DOJOGO(), ...D.L], G = { jogo: c => c.noJogo, casa: c => c.criada && c.noJogo, rasc: c => !c.noJogo };
      const filtra = () => todas().filter(c => G[st.aba](c) && (!st.r || c.raridade === st.r) && (!st.t || c.tipo === st.t) && (!st.c || (c.colecao || 'Sem coleção') === st.c) && (!st.q || norm(`${c.nome} ${c.arquetipo || ''} ${c.efeito}`).includes(norm(st.q)))).sort((a, b) => ORD.indexOf(a.raridade) - ORD.indexOf(b.raridade) || a.nome.localeCompare(b.nome, 'pt-BR'));
      const medida = () => { const w = innerWidth, h = innerHeight; return deit() ? [w < 700 ? 5 : 6, 1] : w > 760 ? [6, h < 780 ? 1 : 2] : [w < 350 ? 3 : 4, h < 640 ? 1 : h < 780 && w < 400 ? 2 : 2] };
      const grade = () => { const l = filtra(), [co, li] = medida(), n = co * li, t = Math.max(1, Math.ceil(l.length / n)); st.p = Math.max(0, Math.min(st.p, t - 1));
        if (!l.length) return st.aba === 'rasc' && !D.L.some(c => !c.noJogo) ? vazio('Nenhum rascunho', 'A carta fica aqui até você colocar no jogo.') : st.aba === 'casa' && !D.L.some(c => c.noJogo) ? vazio('Nenhuma carta criada ainda', 'As que vocês fizerem aparecem aqui.') : vazio('Nenhuma carta assim', 'Mude o filtro ou apague a busca.');
        return `<ul class="ct-gr" role="list" style="--co:${co};--li:${li}">${l.slice(st.p * n, st.p * n + n).map(c => `<li><button type="button" data-ca="${esc(c.id)}">${CARTA_FECHADA({ r: c.raridade }, foto(c, 256)).replace(' loading="lazy"', '')}<b>${esc(c.nome)}</b><small class="so-leitor">${RN[c.raridade]}, ${esc(c.tipo)}, ${situ(c)}</small></button></li>`).join('')}</ul>${U.pag(st.p, t)}` };
      const cols = () => [...new Set(todas().map(c => c.colecao || 'Sem coleção'))].sort((a, b) => a.localeCompare(b, 'pt-BR')), sel = (k, rot, t, l) => `<label class="me-cp"><span class="so-leitor">${rot}</span><select data-c="${k}"><option value="">${t}</option>${opts(l, st[k])}</select></label>`;
      const raiz = { tit: 'Cartas', nome: 'cartas', onde: () => st.aba, abas: [st, ['jogo', 'casa', 'rasc']],
        html: () => { const n = f => todas().filter(f).length; return `${abas([['jogo', 'Todas', n(G.jogo)], ['casa', 'Criadas', n(G.casa)], ['rasc', 'Rascunhos', n(G.rasc)]], st.aba)}<div class="ct-f">${sel('r', 'Raridade', 'Raridade', ORD.map(r => [r, RN[r]]))}${sel('t', 'Função', 'Função', TIPOS.map(t => [t, t]))}${sel('c', 'Coleção', 'Coleção', cols().map(c => [c, c]))}<label class="me-cp"><span class="so-leitor">Buscar carta</span><input data-c="q" value="${esc(st.q)}" placeholder="Buscar carta" autocomplete="off" enterkeyhint="search"></label></div><div class="fr-li">${grade()}</div>` },
        pe: () => bt('data-novo', 'Criar carta', 'me-gr') + FECHA,
        digita(n, V) { const k = n.dataset.c; if (!k) return; st[k] = n.value; st.p = 0; V.B.querySelector('.fr-li').innerHTML = grade(); conta(filtra().length, 'carta', 'cartas') },
        toque(d, b, V) { if (comum(d, b, V, st)) return; if (d.ca) V.abre(ficha(d.ca), `[data-ca="${CSS.escape(d.ca)}"]`); else if ('novo' in d) V.abre(oficina(null), '[data-novo]') } };
      return abre(raiz, ['cartas']);

      /* a carta criada vai para onde ela aparece: a aba dela, sem filtro, na página certa */
      function mostra(V, id, n = 1) { const c = D.L.find(x => x.id === id); Object.assign(st, { q: '', r: '', t: '', c: '', aba: c?.noJogo ? 'casa' : 'rasc' }); const [co, li] = medida(); st.p = Math.max(0, Math.floor(filtra().findIndex(x => x.id === id) / (co * li))); V.sobe(`[data-ca="${CSS.escape(id)}"]`, n) }

      function ficha(id) {
        const s = { aba: curto() ? 'te' : 'ca' }, eu = () => D.L.find(c => c.id === id) || todas().find(c => c.id === id);
        return { tit: 'Carta', nome: 'ctficha', vivo: true, onde: () => s.aba, html() { const c = eu(); if (!c) return vazio('Esta carta não existe mais', 'Alguém apagou o rascunho.');
            const peso = `<span class="ct-ps" role="img" aria-label="${c.peso}">${'<i></i>'.repeat(c.peso)}</span>`;
            return `<div class="ct-fi"><div class="ct-pv">${face(c, foto(c, 512))}</div><div class="ct-ld"><h3>${esc(c.nome || 'Sem nome')}</h3><p class="ct-st">${rar(c.raridade)}<em class="${c.noJogo ? c.sorteio ? 'ok' : '' : 'ra'}">${situ(c)}</em></p>${curto() || c.detalhe ? abas([...(curto() ? [['te', 'Texto']] : []), ['ca', 'Ficha'], ...(c.detalhe ? [['de', curto() ? 'Mais' : 'Descrição']] : [])], s.aba) : ''}${s.aba === 'de' && c.detalhe ? '<div class="ct-de"></div>' : `${curto() && s.aba === 'ca' ? '' : `<blockquote>${esc(c.efeito || 'Sem efeito escrito.')}</blockquote>${c.frase ? `<p class="ct-fr">“${esc(c.frase)}”</p>` : ''}`}${s.aba === 'te' ? '' : `<dl class="ct-dl">${[['Função', esc(c.tipo)], ['Natureza', esc(c.natureza || '—')], ['Arquétipo', esc(c.arquetipo || '—')], ['Peso', peso], ['Coleção', esc(c.colecao || '—')], ...(c.criada && c.por ? [['Feita por', esc(c.por)]] : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`}`}</div></div>` },
          monta(B) { const n = B.querySelector('.ct-de'), c = eu(); if (n) CD.leitor(n, c.detalhe.split(/\n+/).map(t => `<p>${esc(t)}</p>`).join(''), `Descrição de ${esc(c.nome)}`, 'not all') },
          cq() { const c = eu(); return !c || deit() ? '' : !c.criada ? 'Carta original do jogo: aqui é só para conferir.' : c.noJogo ? 'Já está no jogo: dá para mudar ou tirar dos sorteios, mas não apagar.' : '' },
          pe() { const c = eu(); return !c?.criada ? VOLTA : bt('data-ed', 'Editar', 'me-gr') + (c.noJogo ? VOLTA : segBt('apaga', 'Apagar', 'frio', 'O rascunho some de vez. A carta ainda não está no jogo.')) },
          toque(d, b, V) { if (comum(d, b, V, s)) return; if ('ed' in d) V.abre(oficina(eu()), '[data-ed]') },
          segura(k, V) { const c = eu(); grava(V, 'cartas', { action: 'carta.apagar', id }, () => !D.L.some(x => x.id === id), () => { V.sobe('#frT'); liga(V, 'Rascunho apagado', 'toque') }, M.comRev({ rev: c.rev }, () => eu()?.rev, 'Outra pessoa mudou esta carta agora há pouco. Confira antes de apagar.')) } };
      }

      /* ==================== A oficina: criar ou editar ==================== */
      function oficina(c) {
        const W = 800, H = 1198, s = { aba: 'fo', p: 0 }, CAMPOS = ['nome', 'raridade', 'tipo', 'natureza', 'arquetipo', 'peso', 'efeito', 'frase', 'detalhe', 'colecao', 'sorteio'];
        const zero = () => ({ ...(c ? Object.fromEntries(CAMPOS.map(k => [k, c[k] ?? ''])) : { nome: '', raridade: 'comum', tipo: 'Ataque', natureza: '', arquetipo: '', peso: 1, efeito: '', frase: '', detalhe: '', colecao: '', sorteio: true }), img: '', x: .5, y: .4, z: 1, ...(c ? { rev: c.rev } : {}) });
        return comRasc('carta-' + (c ? c.id : 'nova'), zero, F => {
          let im = null, src = '';
          const temFoto = () => !!(F().img || c?.foto), LIM = D.LIM, atual = () => ({ ...F(), id: c?.id, criada: true, foto: c?.foto });
          /* a mesma conta na prévia e na foto que vai para o jogo: x e y dizem que parte da sobra fica de fora */
          const corte = () => { const f = F(), e = Math.max(W / im.naturalWidth, H / im.naturalHeight) * f.z, w = im.naturalWidth * e, h = im.naturalHeight * e; return { w, h, x: (W - w) * f.x, y: (H - h) * f.y } };
          const desenha = cv => { if (!cv || !im?.naturalWidth) return; const k = cv.width / W, { x, y, w, h } = corte(), g = cv.getContext('2d'); g.fillStyle = '#121215'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, x * k, y * k, w * k, h * k) };
          const pronta = () => { const cv = document.createElement('canvas'); for (const t of [1, .8, .64]) { cv.width = W * t; cv.height = Math.round(H * t); desenha(cv); for (const q of [.88, .78, .66]) { const d = cv.toDataURL('image/jpeg', q); if (d.length < 520000) return d } } return '' };
          const carrega = async () => { const u = F().img; if (!u) return im = null; if (src === u && im) return im; const n = new Image(); n.src = u; try { await n.decode() } catch { return null } src = u; return im = n };
          /* a carta de verdade, sempre ao lado: muda a cada letra */
          const pinta = B => { const P = B.querySelector('.ct-pv'); if (!P) return; P.innerHTML = face(atual(), F().img || !temFoto() ? NADA : foto(atual(), 512)); P.classList.toggle('sem', !temFoto()); if (F().img) { const cv = document.createElement('canvas'); cv.width = 400; cv.height = 599; cv.className = 'cp-arte'; P.querySelector('.cp-arte').replaceWith(cv); carrega().then(() => desenha(cv)) }
            if (F().img && s.aba === 'fo') P.insertAdjacentHTML('beforeend', '<div class="ct-ar" tabindex="0" role="group" aria-label="Enquadrar a foto: arraste ou use as setas"></div>'); else if (!temFoto() && s.aba === 'fo') P.insertAdjacentHTML('beforeend', '<button type="button" class="ct-ar por" data-fo aria-label="Pôr a foto"><i aria-hidden="true"></i></button>') };
          let raf = 0; const mexe = (B, dx, dy) => { const { w, h } = corte(), f = F(), k = (v, d, so) => so > .5 ? Math.max(0, Math.min(1, v + d / so)) : v; f.x = k(f.x, -dx, w - W); f.y = k(f.y, -dy, h - H); cancelAnimationFrame(raf); raf = requestAnimationFrame(() => desenha(B.querySelector('canvas'))) };
          const cta = k => `<small class="ct-n" data-n="${k}">${F()[k].length} / ${LIM[k]}</small>`, txt = (k, t, ph, r, dica) => `<div class="ct-cp">${cp(t, r ? `<textarea data-c="${k}" rows="${r}" maxlength="${LIM[k]}" placeholder="${ph}">${esc(F()[k])}</textarea>` : inp(k, F()[k], `maxlength="${LIM[k]}" placeholder="${ph}"`), dica)}${cta(k)}</div>`;
          const A = {
            fo: () => `<button type="button" class="fr-mais ct-fo" data-fo><i aria-hidden="true"></i><span>${temFoto() ? 'Trocar foto' : 'Enviar foto'}</span></button>${F().img ? `<label class="me-cp ct-zo"><span>Zoom <i>arraste a foto na carta</i></span><input type="range" data-c="z" min="1" max="3" step=".02" value="${F().z}"></label>` : ''}<p class="ct-rt" id="ctR">Raridade <i class="a">e cor da borda</i><i class="b">${RN[F().raridade]}</i></p><div class="ct-rs" role="radiogroup" aria-labelledby="ctR">${ORD.map((r, i) => `<button type="button" ${rd(F().raridade === r, true, i)} data-ra="${r}" style="--r:${cor(r)}"><i aria-hidden="true"></i><img src="/v3/img-carta/fechada-${r}.webp" alt=""><span>${RN[r]}</span></button>`).join('')}</div>`,
            te: () => txt('nome', 'Nome', 'Ex.: Rainha do Xadrez') + txt('efeito', 'Efeito', 'O que a carta faz no Deadly Vote.', deit() ? 2 : innerWidth > 760 ? 3 : curto() ? 3 : 6) + txt('frase', 'Frase', 'Em itálico, embaixo.', deit() || innerWidth > 760 ? 2 : curto() ? 2 : 4, 'opcional'),
            fi: () => `<div class="ct-2">${cp('Função', `<select data-c="tipo">${opts(TIPOS.map(t => [t, t]), F().tipo)}</select>`)}${cp('Natureza', `<select data-c="natureza">${opts([['', 'Nenhuma'], ...NATS.map(t => [t, t])], F().natureza)}</select>`)}</div>${txt('arquetipo', 'Arquétipo', 'Ex.: Estrategista', 0, 'opcional')}<p class="ct-rt" id="ctP">Peso</p><div class="ct-pe" role="radiogroup" aria-labelledby="ctP">${[1, 2, 3, 4, 5].map((n, i) => `<button type="button" ${rd(F().peso === n, true, i)} data-pe="${n}">${n}</button>`).join('')}</div>`,
            ma: () => `<div class="ct-cp">${cp('Coleção', `${inp('colecao', F().colecao, `maxlength="${LIM.colecao}" list="ctCol" placeholder="Escolha ou escreva"`)}<datalist id="ctCol">${D.COLS.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`, 'opcional')}</div>${txt('detalhe', 'Descrição', 'A história completa. Abre em Cartas.', deit() ? 2 : curto() ? 3 : 5, 'opcional')}${ck('data-so', F().sorteio, 'Pode sair em sorteios', 'Pacotes, check-in e prêmios sorteados. Sem isto, só quem a equipe premiar.')}`,
          };
          const v = { tit: c ? 'Editar carta' : 'Nova carta', nome: 'ctof', abas: [s, ['fo', 'te', 'fi', 'ma']], onde: () => s.aba,
            html: () => `<div class="ct-fi of">${abas([['fo', 'Foto'], ['te', 'Texto'], ['fi', 'Ficha'], ['ma', 'Mais']], s.aba)}<div class="ct-pv">${face(atual(), NADA)}</div><div class="ct-ld ct-ab ${s.aba}">${A[s.aba]()}</div></div><input type="file" hidden data-file accept="image/*" tabindex="-1">`,
            pe: () => c?.noJogo ? bt('data-ir', 'Salvar', 'me-gr') + VOLTA : segBt('poe', 'Pôr no jogo', '', '') + bt('data-ir', 'Guardar'),
            cq: () => c?.noJogo ? 'Quem já tem a carta passa a ver a versão nova.' : deit() ? '' : curto() ? 'No jogo, a carta não sai mais.' : 'Guardar deixa como rascunho, só para a equipe. No jogo, a carta não sai mais.',
            monta(B) { pinta(B); const q = B.querySelector('[data-file]');
              q.onchange = async () => { const a = q.files[0], V = v._V; q.value = ''; if (!a || !V || v.prep) return; v.prep = true; B.querySelectorAll('[data-fo]').forEach(b => b.setAttribute('aria-busy', 'true')); fala('Preparando a foto'); const d = await SIS.fotoSac.reduz(a, [1600, 1300], 1500000); v.prep = false; if (V.topo() !== v) return; if (!d) { B.querySelectorAll('[data-fo]').forEach(b => b.removeAttribute('aria-busy')); return V.erro('Essa imagem não abriu. Tente outra foto.', '') } Object.assign(F(), { img: d, x: .5, y: .4, z: 1 }); if (s.aba !== 'fo') s.aba = 'fo'; await carrega(); V.pinta('.ct-fo'); SOM.tocar('confirma', .5); fala('Foto na carta. Arraste para enquadrar.') };
              const P = B.querySelector('.ct-pv'); let de = null;
              P.onpointerdown = e => { if (!e.target.classList.contains('ct-ar') || !im || !F().img) return; e.preventDefault(); e.target.setPointerCapture(e.pointerId); e.target.focus({ preventScroll: true }); de = [e.clientX, e.clientY, W / e.target.offsetWidth] };
              P.onpointermove = e => { if (!de) return; mexe(B, (e.clientX - de[0]) * de[2], (e.clientY - de[1]) * de[2]); de[0] = e.clientX; de[1] = e.clientY }; P.onpointerup = P.onpointercancel = () => de = null;
              P.onkeydown = e => { const m = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (m && im && F().img && e.target.classList.contains('ct-ar')) { e.preventDefault(); mexe(B, ...m) } } },
            digita(n, V) { v._V = V; const k = n.dataset.c, f = F(); if (!k) return; if (k === 'z') { f.z = +n.value; return desenha(V.B.querySelector('canvas')) } f[k] = n.value; const m = V.B.querySelector(`[data-n="${k}"]`); if (m) m.textContent = `${n.value.length} / ${LIM[k]}`; if (k !== 'detalhe') pinta(V.B) },
            toque(d, b, V) { v._V = V; const f = F(); if (comum(d, b, V, s)) return; if ('fo' in d) return V.B.querySelector('[data-file]').click(); if (d.ra) { f.raridade = d.ra; SOM.tocar('seleciona', .5); return V.pinta(`[data-ra="${d.ra}"]`) } if (d.pe) { f.peso = +d.pe; SOM.tocar('seleciona', .5); return V.pinta(`[data-pe="${d.pe}"]`) } if ('so' in d) { f.sorteio = !f.sorteio; SOM.tocar('toque', .5); return b.setAttribute('aria-checked', f.sorteio) } if ('ir' in d) envia(V, false) },
            segura(k, V) { v._V = V; envia(V, true) } };
          async function envia(V, publicar) {
            const f = F(), jogo = publicar || c?.noJogo, vai = (a, t, k) => { if (s.aba !== a) { s.aba = a; V.pinta() } V.erro(t, k) };
            if (v.prep) return V.erro('A foto ainda está sendo preparada.', ''); if (!f.nome.trim()) return vai('te', 'Escreva o nome da carta.', 'nome');
            if (jogo && !temFoto()) return vai('fo', 'Falta a foto da carta.', ''); if (jogo && !f.efeito.trim()) return vai('te', 'Escreva o efeito da carta.', 'efeito');
            const x = { nome: limpo(f.nome), raridade: f.raridade, tipo: f.tipo, natureza: f.natureza || null, arquetipo: limpo(f.arquetipo) || null, peso: f.peso, efeito: limpo(f.efeito), frase: limpo(f.frase), detalhe: f.detalhe.trim(), colecao: limpo(f.colecao) || null, sorteio: f.sorteio }, igual = y => Object.keys(x).every(k => k === 'detalhe' || x[k] === (y[k] === undefined ? null : y[k])), tinha = c?.foto || null;
            if (c && !f.img && !publicar && igual(c) && x.detalhe === c.detalhe) { v.ok = true; V.sobe('[data-ed]'); return recibo('Nada mudou') }
            let nova; if (f.img) { if (!await carrega()) return V.erro('Essa imagem não abriu. Tente outra foto.', ''); nova = pronta(); if (!nova) return V.erro('Essa foto ficou grande demais. Tente outra.', '') }
            const novo = c ? null : f.ped ??= M.novo(), id = c ? c.id : 'criada-' + novo.id().replace(/-/g, ''), ele = () => D.L.find(y => y.id === id);
            grava(V, 'cartas', { action: 'carta.salvar', ...(c ? { id } : { novo: true }), ...x, ...(nova ? { foto: nova } : {}), ...(publicar ? { publicar: true } : {}) }, () => { const y = ele(); return !!y && igual(y) && (!nova || y.foto !== tinha) && (!publicar || y.noJogo) },
              () => { v.ok = true; mostra(V, id, c ? 2 : 1); liga(V, publicar ? `${esc(x.nome)} está no jogo` : c ? 'Carta salva' : 'Rascunho guardado', publicar ? 'premio' : 'confirma') }, c ? M.comRev(f, () => ele()?.rev, undefined) : novo, `carta "${x.nome}"`);
          }
          return v;
        });
      }
    }
    return { cartas };
  };
})();

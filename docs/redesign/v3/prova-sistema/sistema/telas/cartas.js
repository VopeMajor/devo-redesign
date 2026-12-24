/* Cartas · o compêndio: a carta pintada no centro, a ficha de um lado e a coleção em leque do outro.
   Prova: ?cartas=vazia|poucas|uma|carregando|erro · ?semjogos (Embaralhar trancado) · ?aula (abre a aula da Coruja) · ?chegou */
(function () {
  const { SOM, ICONE, calmo } = SIS, q = new URLSearchParams(location.search);
  const ART = (id, n = 768) => `../../../../../public/images/cartas/${id}/arte-${n}.webp`, MINI = id => ART(id, 256);
  const RN = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', ultra_rara: 'Ultra-Rara', lendaria: 'Lendária' };
  const PESO = { comum: 1, incomum: 1, rara: 2, ultra_rara: 3, lendaria: 4 };
  window.CARTAS_RN = RN; window.CARTAS_ART = id => ART(id, 512);
  const AB = { todas: 'Todas', comum: 'Com.', incomum: 'Inc.', rara: 'Rara', ultra_rara: 'Ultra', lendaria: 'Lend.' };
  const COL = [['Iniciais', ['escudo']], ['Xadrez', ['xadrez_peao', 'xadrez_rei', 'xadrez_cavalo', 'xadrez_bispo', 'xadrez_torre', 'xadrez_rainha', 'xadrez_tabuleiro']]];
  const dois = n => String(n).padStart(2, '0'), pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  let modo = q.get('cartas') || '', escolhida = null, filtro = 'todas', aba = 'carta';

  SIS.telas.cartas = {
    montar(el) {
      const C = window.CARTAS_DADOS, todas = CASA.E.cartas;
      const TEM = modo === 'vazia' ? {} : modo === 'uma' ? { escudo: 1 } : modo === 'poucas' ? { escudo: 2, xadrez_peao: 4, xadrez_cavalo: 1, xadrez_rainha: 1 } : todas;
      const tem = i => TEM[C[i].id] || 0, soma = C.reduce((s, c, i) => s + tem(i), 0), tipos = C.filter((c, i) => tem(i)).length;
      if (modo === 'carregando' || modo === 'erro') {
        CD.estado(el, modo === 'erro' ? { titulo: 'Cartas', k: 'O compêndio não abriu', texto: 'Não foi possível buscar as suas cartas agora.', tipo: 'erro', refaz() { modo = 'carregando'; el.innerHTML = ''; el.classList.remove('cd-estado'); SIS.telas.cartas.montar(el); tt = setTimeout(() => { modo = ''; if (el.isConnected) { el.innerHTML = ''; el.classList.remove('cd-estado'); limpa = SIS.telas.cartas.montar(el) } }, 900) } } : { titulo: 'Cartas', k: 'Abrindo o compêndio…', texto: '', tipo: 'carregando' });
        let limpa = null, tt = 0; return () => { clearTimeout(tt); limpa && limpa() };
      }
      const jogos = !q.has('semjogos'), filtros = ['todas', 'comum', 'incomum', 'rara', 'ultra_rara', 'lendaria'], conta = f => C.filter((c, i) => tem(i) && (f === 'todas' || c.r === f)).length;
      if (escolhida === null || (!tem(escolhida) && soma)) { escolhida = tem(6) ? 6 : Math.max(0, C.findIndex((c, i) => tem(i))) }
      el.innerHTML = `
<section class="cr-ficha sis-janela" id="crF" aria-labelledby="crFT">${CD.LUZ}${CD.cab('Ficha', '<span id="crSerie"></span>', 'crFT')}<div class="corpo" id="crFC"></div></section>
<div class="cr-palco" id="crP"><div class="cr-luz" aria-hidden="true"></div>
  <button type="button" class="cr-passa e" id="crE" aria-label="Carta anterior">${ICONE.voltar}</button>
  <div class="cr-carta" id="crC"><div class="cr-inclina"><div class="cr-gira" id="crG"><div class="cr-lado f" id="crFr"></div><div class="cr-lado v" id="crV"></div></div></div></div>
  <button type="button" class="cr-passa d" id="crD" aria-label="Próxima carta">${ICONE.seta}</button>
  <div class="cr-lados" role="group" aria-label="Lado da carta"><button type="button" id="crBf" aria-pressed="true">Frente</button><button type="button" id="crBv" aria-pressed="false">Verso</button></div><a class="bt sim cr-adq" href="#trocas"><span>Adquirir carta</span></a>
  <p class="cr-dica"></p></div>
<section class="cr-col sis-janela" id="crL" aria-labelledby="crLT">${CD.LUZ}${CD.cab('Coleção', `${dois(tipos)} / ${dois(C.length)}`, 'crLT')}<div class="corpo">
  <p class="cr-soma"><b>${soma}</b> ${soma === 1 ? 'carta' : 'cartas'}<i></i><b>${tipos}</b> ${tipos === 1 ? 'tipo' : 'tipos'}</p>
  <div class="cr-filtros" role="group" aria-label="Filtrar por raridade">${filtros.map(f => `<button type="button" data-f="${f}" aria-pressed="${f === filtro}" style="--rc:var(--r-${f === 'todas' ? 'rara' : f})">${f === 'todas' ? '' : '<i class="gema" aria-hidden="true"></i>'}<span data-ab="${AB[f]}">${f === 'todas' ? 'Todas' : RN[f]}</span><b>${conta(f)}</b></button>`).join('')}</div>
  <div class="cr-leque" id="crLq" role="listbox" aria-label="Suas cartas" aria-orientation="horizontal">${C.map((c, i) => { const k = tem(i); return `<button type="button" role="option" data-i="${i}" class="${k ? '' : 'falta'}" style="--rc:var(--r-${k ? c.r : 'comum'})" aria-label="${k ? `${c.n}, ${RN[c.r]}, ${pl(k, 'cópia', 'cópias')}` : `Carta ${i + 1}, você ainda não tem`}">${CARTA_MINI(c, k ? MINI(c.id) : '')}${k ? `<b class="qt" aria-hidden="true">×${k}</b>` : `<b class="nf" aria-hidden="true">${dois(i + 1)}</b>`}</button>` }).join('')}</div>
  <div class="cr-vazio" id="crVz" hidden><span class="cp-mini costas"><img class="m" src="img-carta/verso-nada.webp" alt=""></span><p>Nenhuma carta desta raridade.</p></div>
  <ul class="cr-series" aria-label="Coleções Arcanas">${COL.map(([n, ids]) => { const t = ids.filter(id => TEM[id]).length; return `<li class="${t === ids.length ? 'cheia' : ''}"><span>${n}</span><span class="ls" aria-hidden="true">${ids.map(id => `<i class="${TEM[id] ? 'on' : ''}"></i>`).join('')}</span><b>${dois(t)}/${dois(ids.length)}</b></li>` }).join('')}</ul>
  <div class="cr-acoes"><button type="button" class="cr-ac" id="crEmb" aria-disabled="${!jogos || !soma}"><i class="im emb" aria-hidden="true"><s></s><s></s><s></s></i><span><b>Embaralhar</b><small>${jogos ? 'Sorteia uma das suas cartas para ver.' : 'Desperta junto com a Sala de Jogos.'}</small></span></button>
  <a class="cr-ac" href="#trocas" id="crAdq"><i class="im adq" aria-hidden="true">${CARTA_MINI(C[0], '')}</i><span><b>Adquirir carta</b><small>Na Sala de Trocas.</small></span></a>
  <button type="button" class="cr-ac" id="crAula"><i class="im cor" aria-hidden="true"><img src="../../../../../public/images/npc/coruja/neutro.webp" alt=""></i><span><b>Aula da Coruja</b><small>Ver de novo.</small></span></button></div>
</div></section><p class="so-leitor" id="crAn" aria-live="polite"></p>`;
      const $ = s => el.querySelector(s), T = new Set(), depois = (f, ms) => { const id = setTimeout(() => { T.delete(id); f() }, ms); T.add(id) };
      const carta = $('#crC'), G = $('#crG'), P = $('#crP'), leque = $('#crLq'), diz = t => { $('#crAn').textContent = ''; depois(() => $('#crAn').textContent = t, 60) };
      let ang = 0, solta = null, ficha = 0, embaralhando = false, vira = 0, pend = false, tk = 0;
      const visivel = i => filtro === 'todas' ? true : tem(i) && C[i].r === filtro, ordem = () => C.map((c, i) => i).filter(visivel);

      /* a carta grande */
      const lado = () => { const v = Math.abs(Math.round(ang / 180)) % 2 === 1; $('#crBf').setAttribute('aria-pressed', !v); $('#crBv').setAttribute('aria-pressed', v); $('#crFr').setAttribute('aria-hidden', v); };
      const roda = (a, ms = 460, curva = 'cubic-bezier(.3,.9,.3,1)') => { ang = a; G.style.transition = calmo.matches ? 'none' : `transform ${ms}ms ${curva}`; G.style.transform = `rotateY(${a}deg)`; lado() };
      function pintaCarta() {
        const c = C[escolhida], t = tem(escolhida); [P, $('#crF')].forEach(n => n.style.setProperty('--rc', `var(--r-${t ? c.r : 'comum'})`)); carta.classList.toggle('falta', !t);
        $('#crFr').innerHTML = t ? CARTA_FACE(c, ART(c.id), RN, c.peso ?? PESO[c.r]) : `<div class="cp">${CARTA_COSTAS()}</div><span class="cr-inter">${dois(escolhida + 1)}</span>`; $('#crV').innerHTML = `<div class="cp">${CARTA_COSTAS(t ? c.r : 'nada')}</div>`;
        carta.setAttribute('role', 'img'); carta.setAttribute('aria-label', t ? `Carta ${c.n}, ${RN[c.r]}` : `Carta ${escolhida + 1}, você ainda não tem`); $('.cr-lados').classList.toggle('nao', !t); P.classList.toggle('falta', !t); $('.cr-dica').textContent = t ? 'Arraste para girar · toque para virar' : soma ? 'Você ainda não tem esta carta.' : 'As cartas que você conseguir ficam guardadas aqui.';
      }
      function troca() {
        if (pend) return; const v = ++vira; if (calmo.matches) { roda(0); pintaCarta(); return } pend = true;
        const b = Math.round(ang / 180) * 180, meio = b + (Math.abs(b / 180) % 2 ? 0 : 180); roda(meio, 230, 'cubic-bezier(.5,0,.9,.6)');
        depois(() => { pend = false; if (v !== vira) return; pintaCarta(); roda(meio + 180, 430); P.classList.remove('passa-luz'); void P.offsetWidth; P.classList.add('passa-luz') }, meio === b ? 20 : 230);
      }
      /* a ficha */
      const DEFS = [['carta', 'Na carta'], ['desc', 'Descrição'], ['rito', 'Rito'], ['peso', 'Peso']];
      function pintaFicha() {
        const c = C[escolhida], k = tem(escolhida), F = $('#crFC'), [cn, ids] = COL.find(x => x[1].includes(c.id)), p = c.peso ?? PESO[c.r]; solta && solta(); solta = null;
        $('#crSerie').textContent = `№ ${String(escolhida + 1).padStart(3, '0')}`;
        if (!soma) { F.innerHTML = `<div class="cr-nada"><h3>Nenhuma carta</h3><div class="sis-div" aria-hidden="true"></div><p>As cartas que você conseguir ficam guardadas aqui.</p><a class="bt sim" href="#trocas"><span>Adquirir carta</span></a></div>`; return }
        if (!k) { F.innerHTML = `<div class="cr-nada"><h3>Carta ${dois(escolhida + 1)}</h3><p class="cr-lin">${cn} · ${dois(ids.indexOf(c.id) + 1)}/${dois(ids.length)}</p><div class="sis-div" aria-hidden="true"></div><p>Você ainda não tem esta carta.</p><a class="bt sim" href="#trocas"><span>Adquirir carta</span></a></div>`; return }
        F.innerHTML = `<div class="cr-topo"><p class="cr-rar"><i class="gema" aria-hidden="true"></i>${RN[c.r]}<span>${pl(k, 'cópia', 'cópias')}</span></p><h3>${c.n}</h3></div><div id="crAb"></div><div class="cr-painel" id="crPn" tabindex="0"></div>`;
        CD.abas($('#crAb'), $('#crPn'), DEFS, aba, id => { aba = id; solta && solta(); solta = null; const B = $('#crPn'); B.className = 'cr-painel ' + id + (B.classList.contains('entra') ? ' entra' : '');
          const pips = `<span class="cr-pips" role="img" aria-label="Peso ${p}">${Array.from({ length: Math.max(4, p) }, (_, n) => `<i class="${n < p ? 'on' : ''}"></i>`).join('')}</span>`;
          if (id === 'carta') B.innerHTML = `<blockquote>${c.ef}</blockquote><dl class="cr-dados">${[['Arquétipo', CARTA_ARQ(c)], ['Natureza', c.nat || '—'], ['Função', c.t], ['Peso', pips], ['Coleção', cn], ['Ordem', `${dois(ids.indexOf(c.id) + 1)}/${dois(ids.length)}`], ['Raio', c.id === 'escudo' ? 'Pessoal' : '—'], ['Origem', c.id === 'escudo' ? 'Kit inicial' : 'Confecção de Cartas']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
          if (id === 'desc') solta = CD.leitor(B, `<p>${c.det || (c.fl ? `<em>“${c.fl}”</em>` : c.ef)}</p>`, 'Descrição detalhada');
          if (id === 'rito') B.innerHTML = `<dl class="cr-rito"><div><dt>Gestos</dt><dd>Ainda não definidos.</dd></div><div class="sis-div" aria-hidden="true"></div><div><dt>Cântico</dt><dd>Ainda não definido.</dd></div></dl>`;
          if (id === 'peso') { B.innerHTML = `<p class="cr-pn">${pips}<b>Peso ${p}</b></p><div class="lt"></div>`; solta = CD.leitor(B.querySelector('.lt'), `<p>${window.PESO_TEXTO}</p>`, 'O que é o peso') } });
      }
      /* o leque: até sete lâminas em arco em volta da escolhida */
      function arruma() {
        const bs = [...leque.children], o = ordem(), m = o.length, W = leque.clientWidth || 340, jan = Math.min(m, 8), ie = Math.max(0, o.indexOf(escolhida)), ini = Math.max(0, Math.min(ie - 4, m - jan)), lw = bs[0].offsetWidth || 84, passo = jan > 1 ? Math.min(lw * .8, (W - lw - (innerWidth > 760 ? 76 : 64)) / (jan - 1)) : 0;
        $('#crVz').hidden = m > 0; bs.forEach((b, i) => { const pos = o.indexOf(i), k = pos - (ini + (jan - 1) / 2), s = i === escolhida, vis = pos >= ini && pos < ini + jan;
          b.setAttribute('aria-selected', s); b.classList.toggle('some', !vis); b.classList.toggle('esq', pos < ie); b.tabIndex = (o.includes(escolhida) ? s : pos === 0) ? 0 : -1; pos < 0 ? b.setAttribute('aria-hidden', 'true') : b.removeAttribute('aria-hidden');
          b.style.transform = `translateX(calc(-50% + ${(k * passo).toFixed(1)}px)) translateY(${(k * k * 3 - (s ? 20 : 0)).toFixed(1)}px) rotate(${(k * 3).toFixed(1)}deg)`; b.style.zIndex = s ? 40 : Math.max(1, 30 - Math.abs(pos - ie)) });
      }
      function escolhe(i, { som = true, foco } = {}) { if (embaralhando) return; if (i === escolhida) { arruma(); return } escolhida = i; if (som) SOM.tocar('passa', .7); troca(); pintaFicha(); arruma(); if (!foco) diz(tem(i) ? `${C[i].n}, ${RN[C[i].r]}` : `Carta ${i + 1}, você ainda não tem`); if (foco) leque.children[i].focus({ preventScroll: true }) }
      const anda = d => { const o = ordem(); if (!o.length) return escolhida; const k = o.indexOf(escolhida); return o[(k + d + o.length) % o.length] }, passa = (d, foco) => { if (embaralhando) return; const j = anda(d); if (j === escolhida) SOM.tocar('erro', .3); else escolhe(j, { foco }) };
      [...leque.children].forEach((b, i) => { b.onclick = () => { if (embaralhando) return; if (i === escolhida) { if (innerWidth > 760) virar(); else { SOM.tocar('toque', .6); PG.vai(0) } } else escolhe(i) }; b.onkeydown = e => { const o = ordem(); if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); if (cedo(e)) return; passa(e.key === 'ArrowRight' ? 1 : -1, true) } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); escolhe(e.key === 'Home' ? o[0] : o[o.length - 1], { foco: true }) } } });
      $('#crE').onclick = () => passa(-1); $('#crD').onclick = () => passa(1);
      el.querySelectorAll('.cr-filtros button').forEach(b => b.onclick = () => { if (embaralhando) return; filtro = b.dataset.f; SOM.tocar('toque', .7); el.querySelectorAll('.cr-filtros button').forEach(x => x.setAttribute('aria-pressed', x === b)); const o = ordem(); if (o.length && !o.includes(escolhida)) escolhe(o[0], { som: false }); else arruma(); diz(o.length ? pl(o.length, 'carta', 'cartas') : 'Nenhuma carta desta raridade.'); passos() });
      const passos = () => { const n = ordem().length < 2; $('#crE').hidden = $('#crD').hidden = n };
      /* girar: arrastar roda, soltar encaixa no lado mais perto, tocar vira */
      const cedo = e => { const t = performance.now(); if (e.repeat && t - tk < 160) return true; tk = t; return false };
      const virar = () => { if (embaralhando || pend) return; if (!tem(escolhida)) { SOM.tocar('erro', .3); return } SOM.tocar('passa', .7); roda(Math.round(ang / 180) * 180 + 180) };
      $('#crBf').onclick = () => { if ($('#crBf').getAttribute('aria-pressed') !== 'true') virar() }; $('#crBv').onclick = () => { if ($('#crBv').getAttribute('aria-pressed') !== 'true') virar() };
      let g = null; carta.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary || embaralhando || pend || !tem(escolhida)) return; g = { x: e.clientX, y: e.clientY, m: 0, a: Math.round(ang / 180) * 180, d: 0, id: e.pointerId }; try { carta.setPointerCapture(e.pointerId) } catch {} });
      carta.addEventListener('pointermove', e => { if (g) { if (e.pointerId !== g.id) return; g.d = e.clientX - g.x; g.m = Math.max(g.m, Math.abs(e.clientY - g.y), Math.abs(g.d)); if (Math.abs(g.d) > 6) { carta.classList.add('segura'); G.style.transition = 'none'; G.style.transform = `rotateY(${g.a + g.d * .75}deg)` } return }
        if (e.pointerType === 'mouse' && !calmo.matches) { const r = carta.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; carta.style.setProperty('--ty', (x - .5) * 16 + 'deg'); carta.style.setProperty('--tx', (.5 - y) * 10 + 'deg'); carta.style.setProperty('--mx', x * 100 + '%'); carta.style.setProperty('--my', y * 100 + '%') } });
      const reto = () => ['--tx', '--ty', '--mx', '--my'].forEach(p => carta.style.removeProperty(p)); carta.addEventListener('pointerleave', reto);
      carta.addEventListener('pointerup', e => { if (!g || e.pointerId !== g.id) return; const { a, d, m } = g; g = null; carta.classList.remove('segura'); if (Math.abs(d) <= 6) { if (m <= 8) virar(); else roda(a) } else { const alvo = Math.round((a + d * .75) / 180) * 180; if (alvo !== a) SOM.tocar('passa', .6); roda(alvo) } });
      carta.addEventListener('pointercancel', e => { if (!g || e.pointerId !== g.id) return; const a = g.a; g = null; carta.classList.remove('segura'); roda(a) });
      const tecla = e => { if (document.querySelector('.veu') || e.target.closest?.('[role=listbox],[role=tablist],.cr-ficha,.menu,.barra,input') || !/^Arrow(Left|Right)$/.test(e.key) || !el.isConnected) return; e.preventDefault(); if (cedo(e)) return; passa(e.key === 'ArrowRight' ? 1 : -1) }; document.addEventListener('keydown', tecla);
      /* embaralhar: as lâminas se juntam, abrem de novo e uma das cópias aparece */
      $('#crEmb').onclick = () => {
        if (embaralhando) return; if (!jogos || !soma) { SOM.tocar('erro', .5); SIS.toast(jogos ? 'Você não tem cartas.' : 'Desperta junto com a Sala de Jogos.'); const b = $('#crEmb'); b.classList.remove('nega'); void b.offsetWidth; b.classList.add('nega'); return }
        let n = Math.floor(Math.random() * soma), alvo = 0; for (let i = 0; i < C.length; i++) { n -= tem(i); if (n < 0) { alvo = i; break } }
        filtro = 'todas'; el.querySelectorAll('.cr-filtros button').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === 'todas')); embaralhando = true; $('#crEmb').setAttribute('aria-busy', 'true'); PG && PG.vai(0); diz('Embaralhando…'); SOM.tocar('baralho', .8);
        const fim = () => { embaralhando = false; $('#crEmb').removeAttribute('aria-busy'); leque.classList.remove('junta'); escolhida = alvo; pintaCarta(); pintaFicha(); arruma(); passos(); diz(`Saiu ${C[alvo].n}.`) };
        if (calmo.matches) { roda(0); fim(); SOM.tocar('confirma', .7); return }
        leque.classList.add('junta'); vira++; const b = Math.round(ang / 180) * 180, costas = Math.abs(b / 180) % 2 ? b : b + 180; roda(costas, 240); depois(() => { $('#crFr').innerHTML = $('#crV').innerHTML = `<div class="cp">${CARTA_COSTAS()}</div>`; roda(costas + 720, 900, 'cubic-bezier(.45,.05,.3,1)') }, 240);
        depois(() => { fim(); roda(costas + 900, 560); SOM.tocar('confirma', .7); P.classList.remove('passa-luz'); void P.offsetWidth; P.classList.add('passa-luz') }, 1150);
      };
      P.addEventListener('animationend', e => { if (e.animationName === 'crLuz') P.classList.remove('passa-luz') });
      $('#crAula').onclick = () => CD.aula();
      pintaCarta(); roda(0); G.style.transition = 'none'; pintaFicha(); passos(); arruma(); if (!soma) P.classList.add('nenhuma');
      const PG = SIS.paginas(el, [[$('#crP'), 'Carta', { ordem: 0 }], [$('#crF'), 'Ficha', { ordem: 1 }], [$('#crL'), 'Coleção', { ordem: 2 }]]);
      const ro = new ResizeObserver(() => requestAnimationFrame(arruma)); ro.observe(leque); requestAnimationFrame(() => el.classList.add('pronta'));
      let vista = false; try { vista = localStorage.getItem('devo-coruja-vista') === '1' } catch {}
      if (q.has('aula') || (!vista && !q.has('semaviso') && !q.has('foto'))) depois(() => CD.aula(() => { try { localStorage.setItem('devo-coruja-vista', '1') } catch {} }), 500);
      if (q.has('chegou')) depois(() => SIS.toast('Uma carta chegou para você'), 700);
      return () => { PG.solta(); ro.disconnect(); solta && solta(); T.forEach(clearTimeout); document.removeEventListener('keydown', tecla) };
    }
  };
})();

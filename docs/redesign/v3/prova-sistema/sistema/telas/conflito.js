/* Evento de Conflito · a fenda. Companhia de Despertados × Ordem Ortodoxa (textos literais em conflito-dados.js; direção em DIRECAO-CONFLITO.md).
   Sem lado: a escolha e a leitura de cada organização; prêmios e placar ocultos. Com lado: Marcos, Loja de Karma e Conheça.
   Prova: ?lado=companhia|ordem|nada · ?ant=ordem&seg=1 (esteve na Ordem) · ?pen=4000 (penalidade) · ?karma=n · ?apuracao=1 · ?fim=1 · ?aba=loja · ?conflito=carregando|erro · ?agora=2026-12-25T23:59:50 (relógio) */
(function () {
  const { SOM, ICONE, calmo } = SIS, { TX, LADOS, PLACAR, FINAL, VENDIDOS, guarda } = CONFLITO, q = new URLSearchParams(location.search);
  const IMG = n => `img-conflito/${n}.webp`, K = n => n.toLocaleString('pt-BR').replace('-', '−'), outro = k => k === 'ordem' ? 'companhia' : 'ordem', ROM = ['I', 'II', 'III', 'IV', 'V'];
  const cel = matchMedia('(max-width:760px)'), FOTO = document.documentElement.classList.contains('foto'), P = a => a.map(t => `<p>${t}</p>`).join('');
  const PREMIO = (t, k) => /horas de Tempo/.test(t) ? 'p-tempo' : /Dracma/.test(t) ? 'p-dracma' : /Carta Rara/.test(t) ? 'p-carta' : /Pacote Especial/.test(t) ? (k === 'ordem' ? 'loja-pacote-reliquias' : 'loja-pacote-companhia') : /Pacote/.test(t) ? 'p-pacote' : /Música/.test(t) ? 'p-musica' : /Fragmento/.test(t) ? 'p-fragmento' : 'p-moldura';
  const SEDE = { companhia: 'credencial', ordem: 'lacre' }, MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const OFF = q.get('agora') ? +new Date(q.get('agora')) - Date.now() : 0, agora = () => new Date(Date.now() + OFF), ate = d => falta(d - agora());
  const fimT = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 2, 0, 23, 59) })();   // na prova, a temporada termina no fim do mês que vem
  const falta = ms => { ms = Math.max(0, ms); const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d ? `${d}d ${h}h` : `${h}h ${String(m).padStart(2, '0')}min` };
  const sabado = () => { const d = agora(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); d.setHours(0, 0, 0, 0); return d };
  const bt = (id, t, c = '', x = '') => `<button type="button" class="bt ${c}" id="${id}" ${x}><span>${t}</span></button>`;

  const CENA = `<div class="cf-cena" aria-hidden="true"><picture class="cf-ceu"><source media="(max-width:760px)" srcset="${IMG('cena-v')}"><img src="${IMG('cena-h')}" alt="" fetchpriority="high"></picture><i class="cf-brasa"></i><i class="cf-noite"></i><img class="cf-fig cia" src="${IMG('cia')}" alt=""><img class="cf-fig ord" src="${IMG('ord')}" alt=""><i class="cf-luz"></i></div>`;

  SIS.telas.conflito = {
    montar(el) {
      const E = CONFLITO.E, est = q.get('conflito'), ts = []; let viva = true, limpa = null, aba = q.get('aba') || 'marcos', ver = null, sel = -1, texto = null, apurando = null, ultimo = null, tk = 0, J0 = null, perdeu = false, tD = 0;
      const depois = (f, ms) => { const t = setTimeout(() => viva && f(), ms); ts.push(t); return t }, $ = s => el.querySelector(s);
      let fim, aberta, placar; const confere = () => { fim = q.get('fim') === '1' || agora() >= fimT; aberta = fim || q.get('apuracao') === '1' || agora().getDay() === 6; placar = fim ? FINAL : PLACAR; return `${fim}${aberta}` }; let estado = confere();
      const cam = k => { el.dataset.cam = k; el.dataset.lado = E.lado || ver || '' };
      const solta = () => { limpa && limpa(); limpa = null };
      const barra = (k, n) => queueMicrotask(() => { if (!viva) return; const a = document.querySelector('#tituloK'), b = document.querySelector('#tituloN'); if (a) a.textContent = k.toUpperCase(); if (b) b.textContent = n });
      if (est === 'carregando' || est === 'erro') {
        CD.estado(el, est === 'erro' ? { titulo: 'Conflito', k: 'Sem resposta', texto: 'Não foi possível buscar o Evento de Conflito agora.', tipo: 'erro', refaz() { q.delete('conflito'); el.classList.remove('cd-estado');[...el.children].forEach(n => n.tagName !== 'H1' && n.remove()); foraFim = SIS.telas.conflito.montar(el); el.querySelector('h1')?.focus({ preventScroll: true }) } } : { titulo: 'Conflito', k: 'Abrindo…', tipo: 'carregando' });
        el.insertAdjacentHTML('afterbegin', CENA); el.dataset.cam = 'meio'; let foraFim = null; return () => foraFim && foraFim();
      }
      el.insertAdjacentHTML('beforeend', `${CENA}<div class="cf-mesa" id="cfM"></div><p class="so-leitor" role="status" id="cfF"></p>`);
      /* o voltar do celular: primeiro fecha a janela, depois a leitura, e só então sai da tela */
      const nivel = () => (history.state && history.state.devoConflito) || 0, devido = () => (ver ? 1 : 0) + (J0 ? 1 : 0);   // cada camada (leitura, janela) tem a sua entrada no histórico
      const tranca = n => { if (nivel() < n) history.pushState({ devoConflito: n }, '') }, destranca = () => { clearTimeout(tD); tD = setTimeout(() => { if (viva && nivel() > devido()) history.go(devido() - nivel()) }) };
      const aoVoltar = () => { if (location.hash.slice(1) !== 'conflito') return; const n = nivel(); if (J0 && n < devido()) J0.fecha(); if (ver && n < 1) escolha(ver === 'ordem' ? '#cfOrd' : '#cfCia') }; addEventListener('popstate', aoVoltar);
      const aoTeclar = e => { if (e.key === 'Escape' && !e.repeat && ver && !J0) { e.preventDefault(); SOM.tocar('fecha', .7); escolha(ver === 'ordem' ? '#cfOrd' : '#cfCia') } }; el.addEventListener('keydown', aoTeclar);
      const jan = o => {
        const f = o.aoFechar, T = document.querySelector('#toasts'); if (T) T.textContent = ''; tranca((ver ? 1 : 0) + 1);
        const O = J0 = CD.sobre({ ...o, aoFechar() { if (J0 === O) J0 = null; f && f(); destranca(); depois(() => bate(), 320) } }), ds = [...O.J.querySelectorAll('.cf-dlg>p,.cf-dlg>dl')]; ds.forEach((n, i) => n.id = 'cfDs' + i); if (ds.length) O.J.setAttribute('aria-describedby', ds.map(n => n.id).join(' ')); return O;
      };
      const LER = '(min-width:761px) and (min-height:521px)';
      const fala = t => { const f = $('#cfF'); f.textContent = ''; depois(() => f.textContent = t, 60) };

      /* ================= a escolha ================= */
      function escolha(foco) {
        solta(); ver = null; cam('meio'); barra('Temporada I', 'Evento de Conflito'); destranca();
        $('#cfM').innerHTML = fim ? `<header class="cf-tit"><h2>Conflito</h2><p>Temporada encerrada${lider() ? `: supremacia da ${LADOS[lider()].curto}` : ''}</p></header><section class="cf-esc sis-janela" aria-label="Fim da temporada">${CD.LUZ}<div class="corpo"><p>Você não apoiou nenhum lado nesta temporada.</p><div class="cf-bts um">${bt('cfEv', 'Sobre o evento')}</div></div></section>`
          : `<header class="cf-tit"><h2>Conflito</h2><p><span id="cfRel">${ate(fimT)}</span> até o fim da temporada</p></header>
<button type="button" class="cf-alvo cia" tabindex="-1" aria-hidden="true"></button><button type="button" class="cf-alvo ord" tabindex="-1" aria-hidden="true"></button>
<section class="cf-esc sis-janela" aria-label="Escolha um lado">${CD.LUZ}<div class="corpo"><p class="cf-abre">${TX.abertura.replace('. ', '. <span>')}</span></p><p class="cf-perg">${TX.pergunta}</p><div class="cf-bts">${bt('cfCia', 'Companhia <small>de Despertados</small>', 'cia')}${bt('cfOrd', 'Ordem <small>Ortodoxa</small>', 'ord')}</div><button type="button" class="cf-link" id="cfEv">Como funciona o evento</button></div></section>`;
        $('#cfEv').onclick = () => { SOM.tocar('toque'); evento() };
        if (!fim) [['cia', 'companhia', '#cfCia'], ['ord', 'ordem', '#cfOrd']].forEach(([c, k, b]) => {
          const abre = () => { SOM.tocar('toque'); leitura(k, true) }, acende = on => { on ? el.dataset.olha = k : delete el.dataset.olha };
          for (const n of [$(b), $('.cf-alvo.' + c)]) { n.onclick = abre; n.onpointerenter = e => { if (e.pointerType === 'mouse') acende(true) }; n.onpointerleave = n.onpointercancel = () => acende(false); n.onpointerdown = () => acende(true) }
          $(b).onfocus = () => { if ($(b).matches(':focus-visible')) acende(true) }; $(b).onblur = () => acende(false);
        });
        if (foco) $(foco)?.focus({ preventScroll: true });
      }
      /* ler sobre uma organização antes de apoiar */
      function leitura(k, foco) {
        solta(); delete el.dataset.olha; ver = k; cam(k); tranca(1); for (const s of Object.values(SEDE)) new Image().src = IMG(s); barra('Temporada I', LADOS[k].nome);
        $('#cfM').innerHTML = `<section class="cf-jan sis-janela" aria-label="Conheça as organizações">${CD.LUZ}<div class="cf-abas" id="cfAb"></div><div class="cf-pn" id="cfPn"></div><div class="cf-bts pe">${bt('cfVolta', 'Voltar')}${bt('cfApoia', '', 'sim')}</div></section>`;
        CD.abas($('#cfAb'), $('#cfPn'), [['companhia', 'Companhia'], ['ordem', 'Ordem']], k, id => {
          solta(); ver = id; cam(id); barra('Temporada I', LADOS[id].nome); $('#cfApoia span').textContent = `Apoiar a ${LADOS[id].curto}`;
          $('#cfPn').innerHTML = `<h2 class="cf-h"><img src="${IMG('brasao-' + id)}" alt="">${LADOS[id].nome}</h2><div class="cf-tx"></div>`; limpa = CD.leitor($('.cf-tx'), P(LADOS[id].texto), LADOS[id].nome, LER);
        });
        $('#cfVolta').onclick = () => { SOM.tocar('fecha', .7); escolha(ver === 'ordem' ? '#cfOrd' : '#cfCia') };
        $('#cfApoia').onclick = () => { SOM.tocar('toque'); E.ant && E.ant !== ver ? trocar(E.ant, ver) : apoiar(ver) };
        if (foco) $('#cfAb [aria-selected=true]').focus({ preventScroll: true });
      }
      function evento(t = 'Como funciona o evento', texto = regras()) {
        let fecha; const O = jan({ cls: 'cf-veu ' + (E.lado || ''), rotulo: t, foco: '#cfOx', aoFechar() { fecha && fecha() }, html: `<section class="cf-dlg largo sis-janela">${CD.LUZ}<h2>${t}</h2><div class="cf-tx"></div><div class="cf-bts um">${bt('cfOx', 'Fechar')}</div></section>` });
        fecha = CD.leitor(O.J.querySelector('.cf-tx'), texto, t, LER); O.J.querySelector('#cfOx').onclick = O.fecha;
      }
      const regras = () => `<p>${TX.abertura}</p><h3>Marcos</h3>${P(TX.marcos)}<h3>Apuração semanal</h3><p>${TX.apuracao}</p><h3>Loja de Karma</h3>${P(TX.loja)}<h3>Fidelidade</h3><p>${TX.troca}</p><p>${TX.fidelidade}</p>`;

      /* ================= apoiar e trocar ================= */
      function apoiar(k) {
        const L = LADOS[k], O = jan({ cls: 'cf-veu ' + k, rotulo: `Apoiar a ${L.nome}`, foco: '#cfOn', html: `<section class="cf-dlg sis-janela">${CD.LUZ}<img class="cf-bra" src="${IMG('brasao-' + k)}" alt=""><h2>Apoiar a ${L.curto}?</h2><p>Os Marcos e a loja dela se abrem para você.</p><p class="cf-fid"><strong>Fidelidade:</strong> ${TX.fidelidade}</p><div class="cf-bts">${bt('cfOn', 'Agora não')}${bt('cfOs', 'Apoiar', 'sim')}</div></section>` });
        O.J.querySelector('#cfOn').onclick = O.fecha; O.J.querySelector('#cfOs').onclick = () => { ver = null; O.fecha(); firma(k) };
      }
      /* só contam as temporadas já encerradas */
      const feitas = () => Math.max(0, Math.min(3, E.lado ? E.seg - 1 : E.seg));
      const pips = (k, n) => `<span class="cf-pips" aria-hidden="true">${[0, 1, 2].map(i => `<img class="${i < n ? 'on' : ''}" src="${IMG((k === 'ordem' ? 'vela' : 'placa') + (i < n ? '-acesa' : ''))}" alt="">`).join('')}</span>`;
      function trocar(de, k) {
        const n = feitas(), pen = n < 3 ? +(q.get('pen') || 0) : 0, O = jan({ cls: 'cf-veu ' + de, rotulo: 'Trocar de lado', foco: '#cfOn', html: `<section class="cf-dlg troca sis-janela">${CD.LUZ}<div class="cf-racha" aria-hidden="true"><img src="${IMG('brasao-' + de)}" alt=""><img src="${IMG('brasao-' + de)}" alt=""></div><h2>Trocar de lado</h2>${pips(de, n)}<p class="cf-seg">${n} de 3 temporadas seguidas com a ${LADOS[de].curto}</p><p><strong>Fidelidade:</strong> ${TX.fidelidade}</p>${pen ? `<dl><div><dt>Seu Karma</dt><dd>${K(E.karma)} <i aria-hidden="true">→</i><span class="so-leitor">fica</span> <b class="${E.karma - pen < 0 ? 'neg' : ''}">${K(E.karma - pen)}</b></dd></div></dl>` : ''}<p class="cf-certeza">${TX.certeza}</p><div class="cf-bts">${bt('cfOn', 'Ficar')}${bt('cfOs', `Ir para a ${LADOS[k].curto}`, 'sim ' + k)}</div></section>` });
        O.J.querySelector('#cfOn').onclick = O.fecha;
        O.J.querySelector('#cfOs').onclick = () => { if (pen) E.karma -= pen; ver = null; O.fecha(); firma(k, true, pen) };
      }
      function firma(k, troca, pen) {
        if (E.ant === k && !E.lado) E.seg++; else E.seg = 1; E.ant = k; E.lado = k; guarda(); aba = 'marcos'; sel = -1; solta(); cam(k); ver = null; $('#cfM').innerHTML = ''; const H = el.querySelector('h1'); if (H) { H.tabIndex = -1; H.focus({ preventScroll: true }) } const avisa = () => pen && SIS.toast(`Penalidade de <strong>${K(pen)} Karma</strong>`);
        fala(`Você apoia a ${LADOS[k].nome}.`); const S = document.createElement('div'); S.className = 'cf-carimbo ' + k; S.setAttribute('aria-hidden', 'true'); S.innerHTML = `<img src="${IMG(SEDE[k])}" alt=""><b>${LADOS[k].nome}</b>`;
        if (calmo.matches) { SOM.tocar('confirma'); painel(true); avisa(); return }
        const t0 = troca ? 700 : 260; el.classList.add('carimba'); let acabou = false;
        const acaba = () => { if (acabou) return; acabou = true; el.removeEventListener('pointerdown', acaba); S.classList.add('sai'); el.classList.remove('carimba', 'bateu'); painel(true); avisa(); depois(() => S.remove(), 350) };   // um toque pula direto para o painel
        depois(() => { if (!acabou) { el.append(S); el.addEventListener('pointerdown', acaba) } }, t0); depois(() => { if (acabou) return; el.classList.add('bateu'); SOM.tocar('confirma'); const r = S.getBoundingClientRect(); SIS.estoura(r.left + r.width / 2, r.top + r.height * .4, 40, k === 'ordem' ? '#ffb14a' : '#8fe3ff') }, t0 + 420); depois(acaba, t0 + 1650);
      }

      /* ================= com lado: Marcos, Loja, Conheça ================= */
      function painel(foco) {
        solta(); cam(E.lado); barra(LADOS[E.lado].nome, 'Evento de Conflito');
        $('#cfM').innerHTML = `<section class="cf-jan sis-janela" aria-label="${LADOS[E.lado].nome}">${CD.LUZ}<div class="cf-abas" id="cfAb"></div><div class="cf-pn" id="cfPn"></div></section>`; if (!calmo.matches) $('.cf-jan').classList.add('nasce');
        CD.abas($('#cfAb'), $('#cfPn'), [['marcos', 'Marcos'], ['loja', 'Loja de Karma'], ['conheca', 'Conheça']], aba, id => { solta(); apurando = null; aba = id; el.dataset.aba = id; ({ marcos, loja, conheca })[id]() });
        const at = document.activeElement; if (foco && (!at || at === document.body || el.contains(at))) $('#cfAb [aria-selected=true]').focus({ preventScroll: true });
      }
      const meu = () => placar[E.lado], ok = i => meu() >= LADOS[E.lado].marcos[i][0];
      const lider = () => placar.companhia === placar.ordem ? null : placar.companhia > placar.ordem ? 'companhia' : 'ordem', ajuda = t => `<button type="button" class="cf-aj" aria-label="${t}"><span aria-hidden="true">?</span></button>`;
      function marcos() {
        const k = E.lado, M = LADOS[k].marcos, feitos = M.filter((_, i) => ok(i)).length, cia = k === 'companhia', chave = fim ? 'fim' : agora().toDateString(), nova = aberta && E.visto !== chave && !FOTO && !calmo.matches, soma = placar.companhia + placar.ordem, L = lider();
        if (aberta && !nova && !FOTO && E.visto !== chave) { E.visto = chave; guarda() }
        if (nova) sel = 0; else if (sel < 0) sel = Math.min(feitos, 4); const d = agora(); d.setDate(d.getDate() - (d.getDay() + 1) % 7);
        const num = l => `<span class="${l}${aberta && l === L ? ' frente' : ''}">${aberta ? `<b data-n="${placar[l]}">${nova ? '0' : K(placar[l])}</b>` : '<b aria-hidden="true">— — —</b><span class="so-leitor">oculto até a apuração</span>'}<small>${LADOS[l].karma}</small></span>`, img = a => IMG((cia ? 'placa' : 'vela') + (a ? '-acesa' : ''));
        const P0 = $('#cfPn'), tinha = P0.contains(document.activeElement); P0.classList.remove('conta'); P0.classList.toggle('espera', nova);
        P0.innerHTML = `<h2 class="so-leitor">Marcos</h2><div class="cf-placar ${aberta ? 'aberto' : 'selado'}" role="group" aria-label="Placar">${num('companhia')}<i class="cf-selo" aria-hidden="true"><img src="${IMG('sigilo')}" alt=""><img src="${IMG('sigilo')}" alt=""><img src="${IMG(fim && L ? 'brasao-' + L : 'p-tempo')}" alt=""></i>${num('ordem')}<span class="cf-cabo" aria-hidden="true"><i style="--v:${aberta ? placar.companhia / soma : .5}"></i></span><div class="cf-prz"><p${fim ? ' class="cf-nb"' : ''}>${fim ? (L ? `A ${LADOS[L].curto} venceu a temporada` : 'A temporada terminou empatada') : aberta ? `Apuração de sábado, ${d.getDate()} de ${MESES[d.getMonth()]}` : `Próxima apuração: sábado, <span class="cf-nb">em <span id="cfAp">${ate(sabado())}</span></span>`}</p>${ajuda('Como funcionam os Marcos')}</div></div>
<div class="cf-trilha" style="--f:${nova ? 0 : Math.max(0, feitos - 1) / 4}" role="group" aria-label="Marcos">${M.map(([m], i) => `<button type="button" class="${ok(i) && !nova ? 'ok' : ''}${ok(i) && !E.cenas[k + i] ? ' cena' : ''}" data-m="${i}" aria-label="${ROM[i]}, Marco ${i + 1}, ${K(m)} Karma${ok(i) ? ', alcançado' : ''}${ok(i) && !E.cenas[k + i] ? ', cena nova' : ''}"><img src="${img(ok(i) && !nova)}" alt=""><span>${ROM[i]}</span></button>`).join('')}</div><div class="cf-det" id="cfD"></div>`;
        const det = som => {
          const [m, pr] = M[sel], dele = sel === 4 && fim && CONFLITO.CAMPEAO !== k; el.querySelectorAll('.cf-trilha button').forEach((b, i) => b.setAttribute('aria-pressed', i === sel));
          const cala = P0.classList.contains('espera'), sit = cala ? '' : ok(sel) ? 'Alcançado' : aberta ? `Faltam ${K(m - meu())}` : '';
          const D = $('#cfD'); D.innerHTML = `<header><div><h3>Marco ${sel + 1}${sit ? ` <small class="${ok(sel) ? 'sim' : ''}">${sit}</small>` : ''}</h3><span>${K(m)} Karma<i class="cf-lg"> da ${LADOS[k].curto}</i></span></div>${ok(sel) && !cala ? `<button type="button" class="cf-cenab" id="cfCn" aria-label="Ver a cena do Marco ${sel + 1}"><span><i class="cf-lg">Ver a </i>cena</span>${ICONE.seta}</button>` : ''}</header><ul>${pr.map((t, i) => `<li><img src="${IMG(PREMIO(t, k))}" alt=""><span>${t}${dele && !i ? ` <em>Ficou com a ${LADOS[CONFLITO.CAMPEAO].curto}.</em>` : ''}</span></li>`).join('')}</ul>`;
          if (som) { SOM.tocar('troca', .5); fala(`Marco ${sel + 1}, ${K(m)} Karma${sit ? ', ' + sit : ''}, ${pr.length} ${pr.length === 1 ? 'prêmio' : 'prêmios'}`); if (!calmo.matches) { D.classList.remove('entra'); void D.offsetWidth; D.classList.add('entra') } }
          const c = $('#cfCn'); if (c) c.onclick = () => { SOM.tocar('toque'); E.cenas[k + sel] = 1; guarda(); const b = el.querySelector(`[data-m="${sel}"]`); b.classList.remove('cena'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(', cena nova', '')); cena(sel) };
        };
        $('.cf-aj').onclick = () => { SOM.tocar('toque'); evento('Marcos', P(TX.marcos) + `<h3>Apuração semanal</h3><p>${TX.apuracao}</p>`) };
        el.querySelectorAll('.cf-trilha button').forEach(b => b.onclick = () => { if (+b.dataset.m === sel) return; sel = +b.dataset.m; det(true) }); det();
        if (tinha) $('#cfAb [aria-selected=true]').focus({ preventScroll: true }); if (nova) apura(feitos, img, chave, () => { sel = Math.max(0, feitos - 1); det() });
      }
      /* a apuração: o selo parte, os números sobem, a frase aparece e os Marcos acendem um a um. Só vale como vista quando termina. */
      function apura(feitos, img, chave, mostra) {
        new Image().src = img(true);
        const P0 = $('#cfPn'), B = $('.cf-placar'), T = $('.cf-trilha'), eu = apurando = {}, vale = () => viva && apurando === eu && B.isConnected, ns = [...B.querySelectorAll('b[data-n]')], bs = [...T.children]; T.inert = $('#cfD').inert = true; B.classList.add('vai');
        const poeN = u => ns.forEach(n => n.textContent = K(Math.round(+n.dataset.n * (1 - Math.pow(1 - u, 3)))));
        depois(() => { if (!vale()) return; SOM.tocar('sobe', .6); const t0 = performance.now(), passo = t => { if (!vale() || P0.classList.contains('conta')) return; const u = Math.max(0, Math.min(1, (t - t0) / 1300)); poeN(u); if (u < 1) requestAnimationFrame(passo) }; requestAnimationFrame(passo) }, 1000);
        depois(() => { if (!vale()) return; poeN(1); P0.classList.add('conta'); SOM.tocar('confirma', .6) }, 2350);
        for (let i = 0; i < feitos; i++) depois(() => { if (!vale()) return; bs[i].classList.add('ok', 'acende'); bs[i].firstElementChild.src = img(true); T.style.setProperty('--f', i / 4); SOM.tocar('seleciona', .4) }, 2600 + i * 170);
        const acaba = () => { P0.removeEventListener('pointerdown', acaba); if (!vale()) return; poeN(1); for (let i = 0; i < feitos; i++) { bs[i].classList.add('ok'); bs[i].firstElementChild.src = img(true) } T.style.setProperty('--f', Math.max(0, feitos - 1) / 4); apurando = null; T.inert = $('#cfD').inert = false; P0.classList.remove('espera', 'conta'); B.classList.remove('vai'); bs.forEach(b => b.classList.remove('acende')); mostra(); if (document.hidden) { perdeu = true; return } E.visto = chave; guarda(); fala(`${LADOS.companhia.karma}: ${K(placar.companhia)}. ${LADOS.ordem.karma}: ${K(placar.ordem)}. ${B.querySelector('p').textContent}`) }; P0.addEventListener('pointerdown', acaba); depois(acaba, 2900 + feitos * 170);   // um toque no quadro pula para o resultado
      }
      /* a cena de cada Marco: o texto do Rup ainda não foi escrito; aqui fica o lugar dela */
      function cena(i) {
        const k = E.lado, O = jan({ cls: 'cf-veu cena ' + k, rotulo: `Cena do Marco ${i + 1}`, foco: '#cfOx', html: `<div class="cf-palco" aria-hidden="true"><img class="f" src="${IMG(cel.matches ? 'cena-v' : 'cena-h')}" alt=""><img src="${IMG(k === 'ordem' ? 'ord' : 'cia')}" alt=""></div><section class="cf-dlg fala sis-janela">${CD.LUZ}<p class="k">Marco ${i + 1} · ${LADOS[k].nome}</p><p class="cf-falta">Esta cena ainda não foi escrita.</p><div class="cf-bts um">${bt('cfOx', 'Fechar')}</div></section>` }); O.J.querySelector('#cfOx').onclick = O.fecha;
      }

      const saldo = () => `<span class="cf-saldo${E.karma < 0 ? ' neg' : ''}"><img src="${IMG('ficha-' + E.lado)}" alt=""><b id="cfK">${K(E.karma)}</b><small>Seu Karma</small></span>`;
      const unico = id => /^(moldura|selo)-/.test(id);   // os permanentes não se compram duas vezes
      const vend = id => (VENDIDOS[id] || 0) + CONFLITO.tem(id);
      function loja() {
        const L = LADOS[E.lado];
        $('#cfPn').innerHTML = `<div class="cf-lt"><h2>Loja da ${L.curto}</h2>${ajuda('Como funciona a Loja de Karma')}${saldo()}</div><ul class="cf-loja">${L.loja.map(([id, n, lim, , pr]) => { const r = Math.max(0, lim - vend(id)), caro = E.karma < pr, meu = unico(id) && CONFLITO.tem(id); return `<li><button type="button" class="${r ? '' : 'fora'}${ultimo === id ? ' novo' : ''}" data-c="${id}" aria-label="${n}, ${r ? `${K(pr)} Karma, ${r === 1 ? 'resta' : 'restam'} ${r} de ${lim} no mundo${meu ? ', você já tem' : caro ? `, faltam ${K(pr - E.karma)} de Karma` : ''}` : 'esgotado'}"><img src="${IMG('loja-' + id)}" alt="">${r ? '' : `<i class="cf-esg"><img src="${IMG('esgotado-' + E.lado)}" alt=""><span>Esgotado</span></i>`}<b>${n}</b><em class="${caro && r ? 'caro' : ''}">${caro && r ? '<img src="img-carta/cadeado.webp" alt="">' : ''}${K(pr)} Karma</em><small>${meu ? 'você já tem' : r ? `${r === 1 ? 'resta' : 'restam'} ${r}<span class="cf-lim"> de ${lim}</span>` : `<span class="cf-nd">0 de ${lim}</span><span class="cf-es">Esgotado</span>`}</small></button></li>` }).join('')}</ul>`;
        ultimo = null; $('.cf-aj').onclick = () => { SOM.tocar('toque'); evento('Loja de Karma', P(TX.loja)) }; el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { SOM.tocar('toque'); item(b.dataset.c) });
      }
      function item(id) {
        const k = E.lado, [, n, lim, desc, pr] = LADOS[k].loja.find(x => x[0] === id), r = Math.max(0, lim - vend(id)), tem = CONFLITO.tem(id), dele = unico(id) && tem, pode = r && E.karma >= pr && !dele;
        const O = jan({ cls: 'cf-veu ' + k, rotulo: n, foco: '#cfOn', html: `<section class="cf-dlg item sis-janela">${CD.LUZ}<div class="cf-obj${r ? '' : ' fora'}"><img src="${IMG('loja-' + id)}" alt=""></div><h2>${n}</h2><p>${desc}</p><dl><div><dt>No mundo</dt><dd>${r ? `${r === 1 ? 'resta' : 'restam'} ${r} de ${lim}` : 'Esgotado'}</dd></div>${tem ? `<div><dt>Você comprou</dt><dd>${tem}</dd></div>` : ''}<div><dt>Seu Karma</dt><dd>${pode ? `${K(E.karma)} <i aria-hidden="true">→</i><span class="so-leitor">fica</span> ${K(E.karma - pr)}` : K(E.karma)}</dd></div></dl>${dele ? '<p class="cf-falta">Você já tem este item.</p>' : r && !pode ? `<p class="cf-falta" role="note">Faltam ${K(pr - E.karma)} de Karma.</p>` : ''}<div class="cf-bts${pode ? '' : ' um'}">${bt('cfOn', pode ? 'Agora não' : 'Voltar')}${pode ? bt('cfOs', `Comprar por ${K(pr)}`, 'sim') : ''}</div></section>` });
        O.J.querySelector('#cfOn').onclick = O.fecha; const s = O.J.querySelector('#cfOs'); if (!s) return; let ja = false;
        s.onclick = () => { if (ja) return; ja = true; const de = E.karma; E.karma -= pr; E.compras[id] = tem + 1; guarda(); SOM.tocar('premio', .7); ultimo = id; const hora = /chiclete|pastilha/.test(id); if (hora) SIS.ganhaTempo(120); loja(); O.fecha(); conta(de, E.karma); $(`[data-c="${id}"]`)?.focus({ preventScroll: true }); SIS.toast(hora ? `<strong>+2h</strong> de Tempo no seu pulso` : `<strong>${n}</strong> está no seu Inventário`) };
      }
      function conta(a, b) { const n = $('#cfK'); if (!n || calmo.matches) return; const t0 = performance.now(), f = t => { if (!viva || !n.isConnected) return; const u = Math.max(0, Math.min(1, (t - t0) / 600)); n.textContent = K(Math.round(a + (b - a) * (1 - Math.pow(1 - u, 3)))); if (u < 1) requestAnimationFrame(f) }; requestAnimationFrame(f); depois(() => { if (n.isConnected) n.textContent = K(E.karma) }, 700) }

      function conheca() {
        const k = E.lado, o = outro(k); if (!texto) texto = k;
        $('#cfPn').innerHTML = `<h2 class="so-leitor">Conheça</h2><div class="cf-seg3" role="group" aria-label="Sobre">${[['companhia', 'Companhia'], ['ordem', 'Ordem'], ['evento', 'O evento']].map(([id, n]) => `<button type="button" data-t="${id}">${n}</button>`).join('')}</div><div class="cf-tx"></div><div class="cf-pe" id="cfPe"></div>`;
        const poe = som => {
          solta(); el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === texto)); if (som) SOM.tocar('troca', .5); const T = $('.cf-tx'); T.className = 'cf-tx';
          limpa = CD.leitor(T, texto === 'evento' ? regras() : `<h3>${LADOS[texto].nome}</h3>` + P(LADOS[texto].texto), texto === 'evento' ? 'O evento' : LADOS[texto].nome, LER);
          $('#cfPe').innerHTML = `<span>${pips(k, feitas())}<small>Fidelidade: ${feitas()} de 3</small></span>${fim ? '' : bt('cfTr', 'Trocar de lado')}`; const b = $('#cfTr'); if (b) b.onclick = () => { SOM.tocar('toque'); trocar(k, o) };
        };
        el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { if (b.dataset.t === texto) return; texto = b.dataset.t; poe(true) }); poe();
      }

      E.lado ? painel() : q.get('ler') && LADOS[q.get('ler')] ? leitura(q.get('ler')) : escolha(); destranca();
      /* o relógio: se a apuração começa com a tela aberta, ela acontece ali mesmo (e espera a janela de cima fechar) */
      const vira = () => { const d = agora(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d + 60 };
      const bate = () => { const r = $('#cfRel'), a = $('#cfAp'); if (r) r.textContent = ate(fimT); if (a) a.textContent = ate(sabado()); if (document.hidden || J0 || el.classList.contains('carimba')) return; const n = confere(), de_novo = perdeu; perdeu = false; if (n === estado && !de_novo) return; estado = n; if (E.lado) aba === 'marcos' && marcos(); else if (!ver) escolha() };
      tk = setInterval(bate, 20000); let tm = setTimeout(function m() { bate(); tm = setTimeout(m, vira()) }, vira()); const volta = () => { if (!document.hidden) bate() }; document.addEventListener('visibilitychange', volta);
      return () => { viva = false; solta(); clearInterval(tk); clearTimeout(tm); ts.forEach(clearTimeout); removeEventListener('popstate', aoVoltar); el.removeEventListener('keydown', aoTeclar); document.removeEventListener('visibilitychange', volta); if (J0) { J0.fecha(); J0 = null } if (history.state && history.state.devoConflito) history.replaceState(null, '') };
    }
  };
})();

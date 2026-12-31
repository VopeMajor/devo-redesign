/* Peças comuns de Cartas e Arcanos: janela por cima, abas, texto em páginas (sem rolar para baixo), estados e a aula da Coruja. */
(function () {
  const { SOM, ICONE, calmo } = SIS;
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const cab = (t, n = '', id = '') => `<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><h2 ${id ? `id="${id}"` : ''}>${t}</h2>${n ? `<span class="num">${n}</span>` : ''}</header>`;

  /* janela por cima da tela, com foco preso e Esc; foco = seletor do primeiro foco */
  /* como reencontrar um botão depois que a lista foi redesenhada: pelo id ou pelo data-*, dentro do painel dele */
  const chave = n => { if (!n || n === document.body) return ''; if (n.id) return '#' + n.id; const d = [...n.attributes].find(a => /^data-/.test(a.name)), p = n.parentElement && n.parentElement.closest('[id]'); return d ? `${p ? '#' + p.id + ' ' : ''}[${d.name}="${CSS.escape(d.value)}"]${d.name !== 'data-id' && n.dataset.id ? `[data-id="${CSS.escape(n.dataset.id)}"]` : ''}` : '' };
  function sobre({ cls = '', rotulo, html, foco, aoFechar, trava, andares }) {
    const volta = document.activeElement, kv = chave(volta), nasceu = performance.now(), v = document.createElement('div'); v.className = 'veu cd-veu ' + cls;
    v.innerHTML = `<div class="cd-sobre" role="dialog" aria-modal="true" tabindex="-1" hidden>${html}</div>`; document.body.append(v);
    const J = v.firstElementChild; J.setAttribute('aria-label', rotulo); let foi = false;
    const fecha = () => { if (foi) return; foi = true; tira(); J.inert = true; aoFechar && aoFechar(); SIS.fechar(J, () => v.remove()); const n = volta && volta.isConnected ? volta : kv && document.querySelector(kv); if (n) n.focus({ preventScroll: true }) };
    /* toque duplo ou Enter segurado não confirmam nada na janela que acabou de nascer */
    v.addEventListener('click', e => { if (e.detail && e.isTrusted && performance.now() - nasceu < 350) { e.preventDefault(); e.stopPropagation() } }, true);
    v.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.repeat && e.target.closest('button,input')) { e.preventDefault(); return }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) (J._esc || fecha)(); return }
      if (e.key !== 'Tab') return;
      const f = [...J.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea,[tabindex="0"]')].filter(n => n.offsetParent && !n.closest('[inert]') && n.tabIndex >= 0 && getComputedStyle(n).visibility !== 'hidden'); if (!f.length) { e.preventDefault(); return }
      const a = document.activeElement; if (e.shiftKey && (a === f[0] || a === J || a.tabIndex < 0)) { e.preventDefault(); f[f.length - 1].focus() } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
    });
    if (!trava) v.addEventListener('pointerdown', e => { if (e.target === v && performance.now() - nasceu > 350) fecha() });
    /* andares: o voltar do aparelho sobe um nível por vez, como o Esc */
    let tira; const aoVoltar = () => { if (andares && J._esc) { J._esc(); if (!foi) tira = SIS.camada(aoVoltar) } else fecha() }; tira = SIS.camada(aoVoltar); SIS.abrir(J); (foco && J.querySelector(foco) || J).focus({ preventScroll: true });
    return { J, v, fecha, viva: () => !foi && v.isConnected };
  }

  /* abas de verdade (setas, Home, End). defs: [[id, nome], …]; muda(id) pinta o painel */
  function abas(box, painel, defs, inicial, muda) {
    box.className = 'cd-abas'; box.setAttribute('role', 'tablist'); painel.setAttribute('role', 'tabpanel'); const uid = painel.id;
    box.innerHTML = defs.map(([id, n]) => `<button type="button" role="tab" id="${uid}-${id}" aria-controls="${uid}" data-id="${id}">${n}</button>`).join('');
    const bs = [...box.children], poe = (id, som) => { bs.forEach(b => { const s = b.dataset.id === id; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1 }); painel.setAttribute('aria-labelledby', `${uid}-${id}`); if (som) { SOM.tocar('troca', .5); painel.classList.remove('entra'); void painel.offsetWidth; painel.classList.add('entra'); clearTimeout(painel._en); painel._en = setTimeout(() => painel.classList.remove('entra'), 320) } muda(id) };
    bs.forEach((b, i) => { b.onclick = () => { if (b.getAttribute('aria-selected') !== 'true') poe(b.dataset.id, true) }; b.onkeydown = e => { const j = { ArrowRight: (i + 1) % bs.length, ArrowLeft: (i + bs.length - 1) % bs.length, Home: 0, End: bs.length - 1 }[e.key]; if (j === undefined) return; e.preventDefault(); poe(bs[j].dataset.id, true); bs[j].focus() } });
    poe(inicial, false); return poe;
  }

  /* texto longo: páginas que passam para o lado, medidas pela altura da caixa. Devolve a limpeza. */
  function leitor(box, html, rotulo, rola = '(min-width:761px)') {
    box.classList.add('cd-leitor');
    box.innerHTML = `<div class="lt-v" role="region" aria-label="${rotulo}"><div class="lt-c">${html}</div></div><div class="lt-n" hidden><button type="button" class="lt-b" data-d="-1" aria-label="Página anterior">${ICONE.voltar}</button><span class="lt-p" aria-live="polite"></span><button type="button" class="lt-b" data-d="1" aria-label="Próxima página">${ICONE.seta}</button></div>`;
    box.querySelectorAll('.lt-c p').forEach(x => { if (x.textContent.length < 170) x.classList.add('junto') }); const V = box.querySelector('.lt-v'), C = box.querySelector('.lt-c'), N = box.querySelector('.lt-n'), P = box.querySelector('.lt-p'), [A, B] = box.querySelectorAll('.lt-b'); let p = 0, tot = 1;
    const poe = () => { const w = V.clientWidth; C.style.transform = `translateX(${-p * (w + 40)}px)`; P.innerHTML = `<span class="so-leitor">Página </span>${p + 1} / ${tot}`; A.setAttribute('aria-disabled', p === 0); B.setAttribute('aria-disabled', p === tot - 1) };
    const dono = box.closest('[role=tabpanel][tabindex="0"]');   /* o texto que rola já recebe Tab: o painel não vira uma segunda parada */
    const largo = matchMedia(rola), fim = () => { V.classList.toggle('mais', largo.matches && V.scrollHeight - V.clientHeight - V.scrollTop > 6); V.classList.toggle('desceu', largo.matches && V.scrollTop > 4) }; V.addEventListener('scroll', fim, { passive: true });
    const mede = () => { const w = V.clientWidth; if (!w || !V.clientHeight) return; if (largo.matches) { V.classList.add('rola'); C.style.columnWidth = C.style.transform = ''; N.hidden = true; const m = V.scrollHeight > V.clientHeight + 4; V.tabIndex = m ? 0 : -1; if (dono) dono.tabIndex = m ? -1 : 0; fim(); return } V.classList.remove('rola', 'mais', 'desceu'); V.tabIndex = -1; if (dono) dono.tabIndex = 0; C.style.columnWidth = w + 'px'; N.hidden = false; tot = Math.max(1, Math.round((C.scrollWidth + 40) / (w + 40))); if (tot === 1) N.hidden = true; V.style.touchAction = tot === 1 ? 'auto' : ''; p = Math.min(p, tot - 1); poe() };
    const vai = (d, dedo) => { const n = p + d; if (n < 0 || n >= tot) { if (!dedo) SOM.tocar('erro', .35); return } p = n; SOM.tocar('passa', .5); poe() };
    A.onclick = () => vai(-1); B.onclick = () => vai(1);
    let x0 = null; V.addEventListener('pointerdown', e => { x0 = e.isPrimary && e.pointerType !== 'mouse' ? e.clientX : null }); V.addEventListener('pointerup', e => { if (x0 === null || largo.matches) return; const d = e.clientX - x0; x0 = null; if (tot > 1 && Math.abs(d) > 40) vai(d < 0 ? 1 : -1, true) }); V.addEventListener('pointercancel', () => { x0 = null });
    const ro = new ResizeObserver(() => requestAnimationFrame(mede)); ro.observe(V); mede(); document.fonts?.ready.then(mede);
    return () => { ro.disconnect(); if (dono) dono.tabIndex = 0 };
  }

  /* a janela de estado: carregando, erro, trancado */
  function estado(el, { titulo, k, texto, tipo, refaz, selo }) {
    const id = tipo === 'trancado' && window.CER && CER.id(titulo); el.classList.remove('ce-tranca'); if (id) { el.classList.remove('cd-estado'); CER.trancado(el, id, { motivo: texto }); return }   // trancado é a porta com cadeado (cerimonia.js)
    el.classList.add('cd-estado');
    el.innerHTML = `<section class="sis-janela cd-porta ${tipo}" aria-labelledby="cdEt">${LUZ}<i class="cd-selo" aria-hidden="true">${tipo === 'trancado' ? '<img src="/v3/img-carta/cadeado.webp" alt="">' : ''}</i>${selo ? `<img class="cd-fig" src="${selo}" alt="" onerror="this.remove()">` : ''}<p class="k" role="${tipo === 'erro' ? 'alert' : 'status'}">${k}</p><h2 id="cdEt">${titulo}</h2><div class="sis-div" aria-hidden="true"></div>${texto ? `<p>${texto}</p>` : ''}${refaz ? '<div class="botoes"><button type="button" class="bt sim"><span>Tentar de novo</span></button></div>' : ''}</section>`;
    // sem rede o aro do emblema (imagem) pode não chegar: no erro, entra o emblema de alerta que já vem embutido (orn.js)
    if (tipo === 'erro') { const aro = el.querySelector('.cd-selo'), im = new Image(); im.onerror = () => { if (aro.isConnected) { aro.classList.add('sem-aro'); aro.innerHTML = SIS_ORN.alerta } }; im.src = '/v3/img-carta/aro-m.webp' }
    const b = el.querySelector('.bt'); if (b) b.onclick = () => { SOM.tocar('toque'); refaz() };
  }

  /* ---------- a aula da Coruja: textos literais do jogo ---------- */
  function aula(aoFim) {
    const A = window.AULA_CORUJA, IMG = '/images/npc/coruja/', CAPS = [...new Set(A.passos.map(p => p[1]))], RN = CARTAS_RN;
    const tx = t => PONTE.texto(t);
    let i = 0, quiz = null, resposta = null, feitas = [], tm = 0;
    const O = sobre({
      cls: 'au-veu', rotulo: 'Aula da Coruja', trava: true, foco: '#auSegue', aoFechar() { clearInterval(tm); aoFim && aoFim() },
      html: `<div class="au-cena" aria-hidden="true"><i></i></div><ol class="au-caps" aria-label="Capítulos">${CAPS.map(c => `<li>${c}</li>`).join('')}</ol><button type="button" class="au-pula" id="auPula">Pular</button>
<div class="au-visual" id="auVis"></div><img class="au-coruja" id="auC" alt="" src="${IMG}sorriso.webp">
<section class="au-caixa sis-janela">${LUZ}<p class="au-nome">Coruja</p><p class="au-fala" id="auF" aria-live="polite"></p><div class="au-esc" id="auE"></div><div class="au-pe"><button type="button" class="bt" id="auVolta"><span>Voltar</span></button><button type="button" class="bt sim" id="auSegue"><span>Continuar</span></button></div></section>`
    }), J = O.J, $ = s => J.querySelector(s);
    const pedra = (r, nome, dica) => `<li style="--rc:var(--r-${r})"><i class="gema"></i><span><b>${nome}</b><small>${dica}</small></span></li>`;
    const NIVEIS = ['comum', 'incomum', 'rara', 'ultra_rara', 'lendaria'], mao = () => { const C = CARTAS_DADOS, S = CARTAS_ART; return ['escudo', 'xadrez_rainha', 'xadrez_cavalo'].map(id => { const c = C.find(x => x.id === id); return CARTA_FECHADA(c, S(id)) }).join('') };
    const VIS = {
      cards: () => `<div class="au-mao">${mao()}</div>`,
      rarities: () => `<ul class="au-pedras">${NIVEIS.map(r => pedra(r, RN[r], A.dicas[r])).join('')}</ul>`,
      secret: () => `<ul class="au-pedras dois">${pedra('unica', 'Única', A.dicas.unica)}${pedra('promo', 'Promocional', A.dicas.promocional)}</ul>`,
      roles: () => `<ul class="au-pedras func">${['Ataque', 'Defesa', 'Tempo', 'Trapaça', 'Informação'].map(t => `<li><span><b>${t}</b></span></li>`).join('')}</ul>`,
      collections: () => `<div class="au-mao">${mao()}</div>`,
      numbers: () => `<div class="au-nums"><p><b>06/07</b><small>Ordem na Coleção</small></p><p><b>№ 007</b><small>Série no Compêndio</small></p></div>`
    };
    let visual = null;
    /* pedido do dono (17/10): na fala, "Promocionais" brilha holográfica e "Únicas" fica em granada; acompanha a digitação */
    const EF = [[/promocionais/giu, 'au-holo'], [/únicas/giu, 'au-unica']], realce = (t, n = t.length) => { const m = EF.flatMap(([re, c]) => [...t.matchAll(re)].map(x => [x.index, x.index + x[0].length, c])).filter(x => x[0] < n).sort((a, b) => a[0] - b[0]); let s = '', k = 0; for (const [a, b, c] of m) { s += t.slice(k, a) + `<span class="${c}">${t.slice(a, Math.min(b, n))}</span>`; k = Math.min(b, n) } return s + t.slice(k, n) };
    let frase = ''; const escreve = t => { clearInterval(tm); tm = 0; frase = t; const F = $('#auF'); if (calmo.matches) { F.innerHTML = realce(t); return } let n = 0; F.innerHTML = '<span class="so-leitor"></span><span aria-hidden="true"></span>'; F.firstChild.textContent = t; const S = F.lastChild; tm = setInterval(() => { n += 2; S.innerHTML = realce(t, n); if (n >= t.length) { clearInterval(tm); tm = 0 } }, 24) };
    const pinta = () => {
      const p = A.passos[i], cap = CAPS.indexOf(p[1]); [...J.querySelectorAll('.au-caps li')].forEach((l, k) => { l.className = k < cap ? 'foi' : k === cap ? 'on' : ''; k === cap ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current') });
      const cara = p[0] === 'fala' ? p[3] : p[0] === 'quiz' ? (quiz === null ? 'neutro' : quiz ? 'riso' : 'preocupado') : resposta ? resposta[3] : 'neutro';
      $('#auC').src = IMG + cara + '.webp'; $('#auC').classList.toggle('some', p[0] === 'sistema'); J.classList.toggle('sistema', p[0] === 'sistema');
      const v = p[0] === 'fala' ? p[4] : p[0] === 'quiz' ? 'quiz' : null;
      if (v !== visual) { visual = v; $('#auVis').innerHTML = v === 'quiz' ? '<img class="au-gema" src="/v3/img-carta/gema-rara.webp" alt="Pedra azul">' : v ? VIS[v]() : '' }
      escreve(tx(p[0] === 'fala' || p[0] === 'sistema' ? p[2] : p[0] === 'quiz' ? (quiz === null ? 'Esta pedra tem a cor de qual raridade?' : quiz ? 'Bons olhos. Guarde essa cor, ela vai te poupar de muitas mentiras.' : 'Não. Olhe de novo… com mais calma.') : resposta ? resposta[2] : 'Pergunte o que quiser. Ou não.')); $('#auF').classList.toggle('convite', p[0] === 'choice' && !resposta);
      const E = $('#auE'); E.innerHTML = p[0] === 'quiz' && !quiz ? NIVEIS.map(r => `<button type="button" data-r="${r}">${RN[r]}</button>`).join('') : p[0] === 'choice' ? A.perguntas.map((q, k) => `<button type="button" data-q="${k}" class="${feitas.includes(k) ? 'feita' : ''}">${q[1]}${feitas.includes(k) ? '<span class="so-leitor"> (já perguntado)</span>' : ''}</button>`).join('') : ''; E.className = 'au-esc ' + (p[0] === 'quiz' ? 'quiz' : '');
      E.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { quiz = b.dataset.r === 'rara'; SOM.tocar(quiz ? 'acerto' : 'erro', .7); pinta(); (quiz ? $('#auSegue') : $(`[data-r="${b.dataset.r}"]`)).focus({ preventScroll: true }) });
      E.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const k = +b.dataset.q; resposta = A.perguntas[k]; feitas.push(k); SOM.tocar('toque'); pinta(); $(`[data-q="${k}"]`).focus({ preventScroll: true }) });
      $('#auVolta').setAttribute('aria-disabled', i === 0); const tr = p[0] === 'quiz' && !quiz; $('#auSegue').setAttribute('aria-disabled', tr); $('#auSegue span').textContent = i === A.passos.length - 1 ? 'Fechar' : 'Continuar';
    };
    const segue = () => { const p = A.passos[i]; if (tm) { clearInterval(tm); tm = 0; $('#auF').lastElementChild.textContent = frase; return } if (p[0] === 'quiz' && !quiz) { SOM.tocar('erro', .4); return } SOM.tocar('toque', .7); quiz = null; resposta = null; if (i === A.passos.length - 1) return O.fecha(); i++; pinta() };
    $('#auSegue').onclick = segue; $('#auPula').onclick = O.fecha; $('#auVolta').onclick = () => { if (!i) return; SOM.tocar('toque', .6); quiz = null; resposta = null; do i--; while (i > 0 && A.passos[i][0] === 'quiz'); pinta() };
    { const cx = J.querySelector('.au-caixa'), alt = () => cx.parentElement.style.setProperty('--cxh', cx.offsetHeight + 'px'); new ResizeObserver(alt).observe(cx); alt() }
    J.querySelector('.au-caixa').addEventListener('click', e => { if (!e.target.closest('button')) segue() });
    J.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && !e.target.closest('button')) { e.preventDefault(); segue() } });   // quem tocou na caixa segue pelo Enter do mesmo jeito
    pinta(); return O;
  }
  window.CD = { chave, LUZ, cab, sobre, abas, leitor, estado, aula };
})();

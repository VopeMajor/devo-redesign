/* DEVO v3 · Torres de Ruptura: fora da torre é Sistema.
   Mapa: a ilha suspensa com as torres em gravura, cada uma com a sua cor de luz. Leitura: a torre escolhida, o Anfitrião e
   os andares. Recursos: essências e chaves. Tudo vem de /api/torres (PONTE.busca('torres')). Entrar abre a torre em pixel
   da versão atual por cima (é lá que se sobe); ao voltar, o andar novo acende aqui. */
(function () {
  const { SOM, ICONE } = SIS, esc = s => String(s ?? ''), cru = PONTE.cru;   // o texto já chega limpo pela ponte
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const LUZES = {
    campanha: { curto: 'Ruptura', cor: '#d9ccff', cor2: '#8f7cff', corTxt: '#5b3fd6' }, imperador: { curto: 'Imperador', cor: '#f5c451', cor2: '#c88a12', corTxt: '#8a5a00' },
    observatorio: { curto: 'Observatório', cor: '#7fdcff', cor2: '#2a9fd6', corTxt: '#0b5f8a' }, picadeiro: { curto: 'Picadeiro', cor: '#ff5c7a', cor2: '#c41e3f', corTxt: '#c41e3f' },
  };
  const veste = t => ({ cor: '#8fd0ff', cor2: '#3f8cc0', corTxt: '#0b5f8a', curto: t.nome.replace(/^Torre d[aeo] /, ''), ...LUZES[t.id], ...t });   // torre nova da equipe: azul do Sistema
  // o frasco e a chave gravados (chave-g.css); torre nova usa os da Ruptura e do Imperador
  const CRISTAL = (t, mini) => `<span class="cristal${mini ? ' mini' : ''}" data-k="${LUZES[t.id] ? t.id : 'campanha'}" style="--c1:${t.cor};--c2:${t.corTxt}" aria-hidden="true"><i class="co"></i><i class="ti"></i><i class="vi"></i></span>`;
  const CHAVE = t => `<span class="chg" data-k="${LUZES[t.id] && t.id !== 'campanha' ? t.id : 'imperador'}" style="--cor:${t.cor}" aria-hidden="true"><i class="co"></i><i class="ti"></i></span>`;
  let ULTIMO = null, VISTOS = null, galoChamado = false, refletiu = false;   // vale enquanto o Sistema está aberto
  // a gravura da ilha tem 1536×1024: caixa de toque, recorte da torre, ponto do rótulo e janelas (de baixo para cima)
  const GR = {
    campanha: { cx: [548, 0, 224, 548], corte: [[552, 542], [555, 500], [590, 460], [588, 340], [612, 175], [638, 70], [683, 0], [726, 75], [742, 170], [772, 365], [772, 415], [738, 448], [726, 520], [716, 546]], rot: [683, -8], jan: [[681, 478], [688, 295], [688, 184], [652, 180], [604, 520], [650, 420], [688, 95]] },
    imperador: { cx: [180, 140, 262, 442], corte: [[186, 380], [215, 225], [270, 145], [345, 145], [410, 225], [440, 380], [440, 436], [411, 470], [411, 526], [398, 560], [376, 582], [205, 582], [205, 470]], rot: [311, 128], jan: [[336, 532], [266, 487], [319, 361], [284, 358], [352, 361]] },
    observatorio: { cx: [1070, 176, 290, 402], corte: [[1070, 385], [1085, 300], [1150, 232], [1320, 178], [1360, 185], [1356, 220], [1312, 268], [1330, 390], [1325, 582], [1080, 565]], rot: [1212, 156], jan: [[1194, 530], [1211, 450], [1286, 455], [1120, 457], [1215, 300]] },
    picadeiro: { cx: [690, 316, 306, 280], corte: [[688, 582], [728, 450], [825, 315], [940, 350], [944, 450], [1000, 582], [950, 597], [730, 594]], rot: [905, 306], jan: [[846, 556], [773, 530], [903, 530], [800, 556], [890, 556], [836, 440]] },
  };
  const LUZ = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>`;
  const ORN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7-3 13-3-13z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 9h14M7 9l5-4 5 4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;

  // silhueta sem rosto (a Ruptura): capuz e um vazio no lugar do rosto
  const SEM_ROSTO = `<div><img src="/v3/gravura/capuz-rosto.png" alt=""></div>`;
  // a gravura começa a baixar quando o dedo ou o mouse encosta na entrada das Torres
  let grav = null;
  const GRAV = () => { const t = document.documentElement.dataset.tema === 'claro' ? 'escura' : 'tinta', p = matchMedia('(max-width:760px)').matches ? '-p' : ''; return grav = grav || Promise.all(['corpo', t, ...(t === 'tinta' ? ['luz'] : [])].map(n => { const i = new Image(); i.src = `/v3/gravura/ilha-${n}${p}.webp`; return i.decode().catch(() => {}) })) };
  ['pointerover', 'focusin'].forEach(e => document.addEventListener(e, x => { if (!grav && x.target.closest && x.target.closest('[href="#torres"],[data-t="torres"]')) GRAV() }, { passive: true }));
  SIS.telas.torres = {
    assina: () => 'torres',
    montar(el) {
      let D = ULTIMO, T = [], POR = {}, tranca = false, vivo = true, entrou = false;
      let sel = (() => { try { return localStorage.getItem('v3-torre-sel') } catch { return null } })();
      const recebe = d => { D = ULTIMO = d; tranca = !d.liberado; T = (d.torres || []).map(veste); POR = Object.fromEntries(T.map(t => [t.id, t])); if (!POR[sel]) sel = (POR.imperador || T[0] || {}).id };
      if (D) recebe(D);
      const T_ = []; const depois = (f, ms) => { const t = setTimeout(f, ms); T_.push(t); return t };
      const calmo = () => SIS.calmo.matches, cel = matchMedia('(max-width:760px)');
      let PG = null, retrato = null;

      const vencidos = t => t.concluidos, N = t => t.andares.length;
      const proximo = t => t.andares[vencidos(t)] || null;

      /* --- o mapa --- */
      const pc = (v, t) => (v / t * 100).toFixed(2) + '%';
      const tinge = t => `<i class="tinge" data-t="${t.id}" style="--cor:${t.cor};--cor2:${t.cor2};clip-path:polygon(${GR[t.id].corte.map(([x, y]) => pc(x, 1536) + ' ' + pc(y, 1024)).join(',')})"></i>`;
      const torreBt = t => {
        const g = GR[t.id], v = vencidos(t), n = N(t), p = proximo(t);
        const pips = t.andares.map((_, k) => `<i class="${k < v ? 'v' : k === v && p && p.st === 'pronto' ? 'p' : ''}"></i>`).join('');
        const estado = tranca ? 'trancada' : v >= n ? 'completa, todos os andares vencidos' : p.st === 'pronto' ? `andar ${ROM[v + 1]} pronto para subir` : `${p.falta.toLowerCase()} para o andar ${ROM[v + 1]}`;
        const [x, y, w, h] = g ? g.cx : [0, 0, 1, 1], nota = `${esc(t.nome)}, ${v} de ${n} andares vencidos, ${estado}`;
        if (!g) return `<button type="button" class="torre" data-t="${t.id}" style="--cor:${t.cor}" aria-current="${t.id === sel}" aria-label="${nota}">${esc(t.curto)} · ${v}/${n}</button>`;
        return `<button type="button" class="torre" data-t="${t.id}" style="left:${pc(x, 1536)};top:${pc(y, 1024)};width:${pc(w, 1536)};height:${pc(h, 1024)};--cor:${t.cor};--cor2:${t.cor2};--rx:${pc(g.rot[0] - x, w)};--ry:${pc(g.rot[1] - y, h)}" aria-current="${t.id === sel}" aria-label="${nota}"${tranca ? ' aria-disabled="true"' : ''}>
  <span class="alvo" style="clip-path:polygon(${g.corte.map(([px, py]) => pc(px - x, w) + ' ' + pc(py - y, h)).join(',')})" aria-hidden="true"></span>
  <span class="janelas" aria-hidden="true">${g.jan.slice(0, n).map(([jx, jy], k) => `<i class="${k < v ? 'v' : k === v && p && p.st === 'pronto' ? 'p' : ''}" style="left:${pc(jx - x, w)};top:${pc(jy - y, h)}"></i>`).join('')}</span>
  <span class="rotulo" aria-hidden="true"><b>${t.curto}</b><span class="pips">${pips}</span></span>
</button>`;
      };

      /* --- leitura da torre escolhida --- */
      function leitura() {
        if (tranca) return `<header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><span>Torres de Ruptura</span></header>
<div class="corpo vazio-t"><span class="cad" aria-hidden="true">${ICONE.cadeado}</span><h2 id="toT">Trancadas</h2><p>${esc(D.motivo)}</p></div>`;
        const t = POR[sel], v = vencidos(t), n = N(t), p = proximo(t);
        const linhas = t.andares.map((a, k) => {
          const st = a.st;
          const dir = st === 'vencido' ? 'Vencido' : st === 'pronto' ? 'Pronto' : a.falta;
          return `<li data-st="${st}"><span class="rn" aria-hidden="true">${ROM[k + 1]}</span><span class="tt" aria-hidden="true">${esc(a.t)}</span><span class="es" aria-hidden="true">${st === 'trancado' ? ICONE.cadeado : st === 'preso' ? (a.faltaEss ? `<span class="ft">${CRISTAL(t, 1)}−${a.faltaEss}</span>` : `<span class="ft">${CHAVE(t)}</span>`) : dir}</span><span class="so-leitor">Andar ${ROM[k + 1]}, ${esc(a.t)}: ${dir}.</span></li>`;
        }).join('');
        const npc = window.ANIMA && ANIMA.ELENCO[t.npc.id] ? `<div class="hex" aria-hidden="true"><div></div></div>` : `<div class="hex sem" aria-hidden="true">${SEM_ROSTO}</div>`;
        return `<header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><span>Torre ${t.tipo === 'principal' ? 'principal' : 'secundária'}</span></header>
<div class="corpo">
  <h2 id="toT">${esc(t.nome)}</h2><p class="tema">${esc(t.tema)}</p>
  <div class="anfitriao">${npc}<div><small>Em destaque</small><b>${esc(t.npc.nome)}</b>${t.npc.titulo ? `<span>${esc(t.npc.titulo)}</span>` : ''}</div></div>
  <ol class="andares">${linhas}</ol>
  <div class="pe-l">
    ${proxCard(t, p)}
    <button type="button" class="bt sim entrar" id="toEntra"><span>Entrar na torre</span></button>
    <span class="pe-rever">${t.id === 'imperador' && D.galoVista ? '<button type="button" class="rever" id="toGalo">Rever a apresentação do Galo</button>' : ''}</span>
  </div>
</div>`;
      }

      // o próximo andar: essência x/custo, chaves pedidas e o que ele dá
      function proxCard(t, p) {
        if (!p) return `<div class="prox-c fim"><small>Torre completa</small><b>Todos os andares vencidos</b><p>Os andares podem ser revistos de dentro da torre.</p></div>`;
        const ess = t.ess, pc = Math.min(100, ess / p.custo * 100), dona = k => POR[k.torre] || veste({ id: k.torre, nome: k.nome });
        const chs = p.chaves.map(k => `<li class="${k.tem >= k.q ? 'ok' : 'falta'}" style="--cor:${dona(k).cor}"><span class="ic">${CHAVE(dona(k))}</span><span>${esc(k.nome)}</span><b>${Math.min(k.tem, k.q)} / ${k.q}</b></li>`).join('');
        const st = p.st === 'pronto' ? 'Pronto para subir' : p.falta;
        return `<div class="prox-c" data-st="${p.st}"><small>Próximo · Andar ${ROM[p.n]}</small><b>${esc(p.t)}</b>
  <div class="req"><span class="ic">${CRISTAL(t, 1)}</span><span>Essência</span><b>${Math.min(ess, p.custo)} / ${p.custo}</b><span class="barra-e" aria-hidden="true"><i style="width:${pc.toFixed(1)}%"></i></span></div>
  ${chs ? `<ul class="req-ch">${chs}</ul>` : ''}
  <p class="st-p"><b>${esc(st)}</b>${p.rec ? `<span class="rec-p"><span>Recompensa</span> ${esc(p.rec)}</span>` : ''}</p></div>`;
      }

      /* --- recursos --- */
      function recursos() {
        if (tranca) return `<header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><h2 id="toR">Recursos</h2></header>
<div class="corpo vazio-t"><span class="cad" aria-hidden="true">${ICONE.cadeado}</span><p>Essências e chaves aparecem aqui quando as Torres abrirem.</p></div>`;
        const lin = T.map(t => `<li style="--cor:${t.cor};--cor-txt:${t.corTxt}"><b class="nt">${esc(t.curto)}</b>
  <span class="pe"><span class="ic">${CRISTAL(t)}</span><span class="qt" aria-hidden="true">${t.ess}</span><small aria-hidden="true">${t.ess === 1 ? 'essência' : 'essências'}</small></span><span class="so-leitor">${t.ess} de ${esc(t.essencia)}.</span>
  ${t.chave ? `<span class="pe">${CHAVE(t)}<span class="qt" aria-hidden="true">${t.chave.q}</span><small aria-hidden="true">${t.chave.q === 1 ? 'chave' : 'chaves'}</small></span><span class="so-leitor">${t.chave.q} de ${esc(t.chave.nome)}.</span>` : ''}</li>`).join('');
        return `<h2 id="toR" class="so-leitor">Recursos</h2><ul class="recursos">${lin}</ul>`;
      }

      function monta() {
        el.innerHTML = `
<section class="leitura sis-janela" id="toL" aria-labelledby="toT">${LUZ}<div class="leitura-in"></div></section>
<section class="mapa" id="toM" aria-label="Mapa das Torres de Ruptura"><span class="so-leitor" id="toNum"></span>
  <div class="palco-t${tranca ? ' trancado' : ''}">
    <i class="ilha-c" aria-hidden="true"></i><i class="ilha-t" aria-hidden="true"></i>${T.filter(t => GR[t.id]).map(tinge).join('')}
    <div class="torres-m" role="group" aria-label="Torres">${T.filter(t => GR[t.id]).map(torreBt).join('')}</div>
    ${tranca ? `<div class="tranca-m" role="note"><span class="cad" aria-hidden="true">${ICONE.cadeado}</span><b class="so-leitor">Trancadas</b></div>` : ''}
  </div>
  <div class="outras" role="group" aria-label="Outras torres">${T.filter(t => !GR[t.id]).map(torreBt).join('')}</div>
  <div class="tira"></div>
</section>
<section class="rec" id="toRec" aria-labelledby="toR">${LUZ}<div class="rec-in"></div></section>
<p class="so-leitor" id="toAnuncia" role="status"></p>`;
        el.classList.toggle('trancado', tranca); el.querySelector('#toRec').classList.toggle('vazia', tranca);
        pinta(false);
        PG = SIS.paginas(el, [[el.querySelector('#toM'), 'Torres'], [el.querySelector('#toL'), 'Andares'], [el.querySelector('#toRec'), 'Recursos']]);
        el.querySelector('#toM').addEventListener('click', e => { const b = e.target.closest('.torre'); if (b) escolhe(b.dataset.t) });
      }
      let escolhidoEm = 0, entrando = false;
      function escolhe(id) {
        if (entrando || el.classList.contains('mergulha')) return;
        if (tranca) { el.querySelector('#toAnuncia').textContent = ''; requestAnimationFrame(() => { el.querySelector('#toAnuncia').textContent = cru(D.motivo) }); SOM.tocar('erro', .5); const n = el.querySelector('.tranca-m'); if (n) { n.classList.remove('treme'); void n.offsetWidth; n.classList.add('treme') } return }
        const anuncia = txt => { const a = el.querySelector('#toAnuncia'); a.textContent = ''; requestAnimationFrame(() => { a.textContent = cru(txt) }) };
        if (id === sel && escolhidoEm && performance.now() - escolhidoEm > 450) { entra(); return }   // ativar de novo a escolhida entra
        if (id === sel) { if (!escolhidoEm) { escolhidoEm = performance.now(); SOM.tocar('seleciona', .5); const m = el.querySelector(`.torre[data-t="${id}"]`); m.classList.remove('confirma', 'nova'); void m.offsetWidth; m.classList.add('confirma'); anuncia(`${POR[id].nome}. Ative de novo para entrar.`) } return }
        sel = id; escolhidoEm = performance.now(); try { localStorage.setItem('v3-torre-sel', id) } catch {}
        SOM.tocar('seleciona', .7); pinta(true);
        anuncia(`${POR[id].nome} escolhida. Ative de novo para entrar.`);
      }
      function pinta(troca) {
        if (tranca) { el.querySelector('#toNum').textContent = 'Trancado'; el.querySelector('.leitura-in').innerHTML = leitura(); el.querySelector('.rec-in').innerHTML = recursos(); el.querySelector('.tira').innerHTML = `<div class="tx"><b>Torres trancadas</b><span>${esc(D.motivo)}</span></div>`; return }
        const t = POR[sel];
        el.style.setProperty('--cor', t.cor); el.style.setProperty('--cor2', t.cor2); el.style.setProperty('--cor-txt', t.corTxt);
        el.querySelectorAll('.torre').forEach(b => { const s = b.dataset.t === sel; b.setAttribute('aria-current', s); b.classList.toggle('sel', s) }); el.querySelectorAll('.tinge').forEach(b => b.classList.toggle('sel', b.dataset.t === sel));
        const tot = T.reduce((a, x) => a + vencidos(x), 0); el.querySelector('#toNum').textContent = `${tot} ${tot === 1 ? 'andar vencido' : 'andares vencidos'}`;
        const L = el.querySelector('.leitura-in'); L.innerHTML = leitura();
        if (troca && !calmo()) { L.classList.remove('vira'); void L.offsetWidth; L.classList.add('vira') }
        el.querySelector('.rec-in').innerHTML = recursos();
        // a tira do celular: a escolhida e o botão de entrar, embaixo do mapa
        const v = vencidos(t), n = N(t), p = proximo(t);
        el.querySelector('.tira').innerHTML = `<div class="tx" aria-hidden="true"><b>${esc(t.nome)}</b><span>${v}/${n} · ${p ? (p.st === 'pronto' ? `Andar ${ROM[v + 1]} pronto` : esc(p.falta)) : 'Completa'}</span></div><button type="button" class="bt sim" id="toEntra2" aria-label="Entrar na ${esc(t.nome)}"><span>Entrar</span></button>`;
        el.querySelector('#toEntra2').onclick = () => entra();
        if (retrato) { retrato.palco.solta(); retrato = null }
        const hx = el.querySelector('.anfitriao .hex:not(.sem)>div'); if (hx && window.SIS_RETRATO) retrato = SIS_RETRATO(hx, t.npc.id, hx.clientWidth < 60 ? 1 : 0);
        el.querySelector('#toEntra').onclick = () => entra();
        const rg = el.querySelector('#toGalo'); if (rg) rg.onclick = () => entra('imperador', 'galo');
      }
      // entrar: a torre acende na cor dela, a câmera mergulha nela e o pixel abre em íris
      function entra(id = sel, cena) {
        if (tranca || entrando || el.classList.contains('mergulha')) return;
        if (!D.galoVista) galoChamado = true;
        const t = POR[id], b = el.querySelector(`.torre[data-t="${id}"]`);
        const abre = () => { PONTE.antiga('torres', cena || id); depois(desfaz, 500) };   // com a torre por cima, o mergulho se desfaz por baixo
        SOM.tocar('link'); if (SIS.naJanela) { abre(); return } entrando = true;
        if (calmo() || !b) { const L = document.createElement('div'); L.className = 'link link-torre calmo'; L.style.setProperty('--cor', t.cor); L.setAttribute('role', 'status'); L.innerHTML = `<b>Entrando · ${esc(t.nome)}</b>`; document.body.append(L); depois(abre, 180); return }
        const vai = () => {
          const P = el.querySelector('.palco-t'), r = b.querySelector('.alvo').getBoundingClientRect(), pr = P.getBoundingClientRect();
          P.style.setProperty('--mox', ((r.left + r.width / 2 - pr.left) / pr.width * 100).toFixed(1) + '%'); P.style.setProperty('--moy', ((r.top + r.height * .55 - pr.top) / pr.height * 100).toFixed(1) + '%');
          b.classList.add('acende'); el.querySelectorAll('.tinge').forEach(x => x.classList.toggle('sel', x.dataset.t === id)); el.classList.remove('entra'); el.classList.add('mergulha');
          document.querySelectorAll('.menu, .barra, .dock, nav').forEach(n => { n.inert = true; n.dataset.toInerte = '1' });
          const L = document.createElement('div'); L.className = 'link link-torre'; L.setAttribute('role', 'status'); L.style.setProperty('--cor', t.cor);
          L.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); L.style.setProperty('--oy', (r.top + r.height * .55) + 'px');
          L.innerHTML = [520, 400, 300, 210, 140, 80].map((d, i) => `<i style="--d:${d}vmin;--t:${.25 + i * .06}s"></i>`).join('') + `<b>Entrando · ${esc(t.nome)}</b>`;
          depois(() => document.body.append(L), 260);
          depois(abre, 1500);
        };
        const mr = el.querySelector('#toM').getBoundingClientRect();
        if (cel.matches && PG && (mr.right < 40 || mr.left > innerWidth - 40)) { PG.vai(0); depois(vai, 380) } else vai();
      }
      function desfaz() {
        entrando = false;
        el.classList.remove('mergulha'); document.querySelectorAll('.link-torre').forEach(n => n.remove()); el.querySelectorAll('.acende').forEach(n => n.classList.remove('acende'));
        document.querySelectorAll('[data-to-inerte]').forEach(n => { n.inert = false; delete n.dataset.toInerte });
      }

      // o céu e a lua ficam no fundo do Sistema: a entrada da tela mexe nela e tiraria a lua do vão dela
      const CEU = document.createElement('div'); CEU.className = 'ceu-torres'; CEU.innerHTML = '<div class="ceu-g"></div><i class="lua-g"></i>'; document.querySelector('.fundo').append(CEU);
      let roR = null;
      // o título da tela volta depois de cada montagem, e o foco com ele
      const titulo = foca => { if (!el.isConnected) return; if (!el.querySelector('h1')) el.insertAdjacentHTML('afterbegin', '<h1 class="so-leitor" tabindex="-1">Torres de Ruptura · O céu da cidade</h1>'); if (foca) el.querySelector('h1').focus({ preventScroll: true }) };
      function comeca(tinha = el.contains(document.activeElement)) {
        entrou = true; monta(); titulo(tinha);
        // Recursos não tem botão: quando precisa rolar, entra na ordem do teclado
        const REC = el.querySelector('#toRec'); roR = new ResizeObserver(() => { REC.scrollHeight > REC.clientHeight + 2 && getComputedStyle(REC).overflowY === 'auto' ? REC.tabIndex = 0 : REC.removeAttribute('tabindex') }); roR.observe(REC);
        const ilha = Promise.race([GRAV(), new Promise(r => setTimeout(r, 2500))]).then(() => { const P = el.querySelector('.palco-t'); if (P) P.classList.add('pronta') });   // a ilha aparece de uma vez, não aos pedaços
        // primeira visita: o Galo apresenta as Torres sozinho, uma vez só e com a ilha já à vista
        if (!tranca && !D.galoVista && !galoChamado) { galoChamado = true; ilha.then(() => depois(() => { if (vivo && !entrando && SIS.atual() === 'torres') entra(POR.imperador ? 'imperador' : sel) }, calmo() ? 300 : 1100)) }
        acende();
      }
      // uma vitória desde a última visita: a torre pulsa e o losango novo salta
      function acende() {
        if (tranca) return; const antes = VISTOS; VISTOS = Object.fromEntries(T.map(t => [t.id, vencidos(t)])); if (!antes) return;
        T.forEach(t => { const v = vencidos(t); if (antes[t.id] == null || v <= antes[t.id]) return; const b = el.querySelector(`.torre[data-t="${t.id}"]`); if (!b) return; b.classList.add('nova'); depois(() => { el.querySelector('#toAnuncia').textContent += `Novo andar vencido na ${cru(t.nome)}. ` }, 700); [b.querySelectorAll('.pips i')[v - 1], b.querySelectorAll('.janelas i')[v - 1]].forEach(i => i && i.classList.add('nova')) });
      }
      function erro(txt) { const tinha = el.contains(document.activeElement); el.innerHTML = `<section class="espera" role="alert"><p>${txt}</p><button type="button" class="bt sim" id="toDeNovo"><span>Tentar de novo</span></button></section>`; titulo(false); if (tinha) el.querySelector('#toDeNovo').focus({ preventScroll: true }); el.querySelector('#toDeNovo').onclick = () => { espera(); titulo(true); carrega() } }
      const espera = () => { el.innerHTML = '<section class="espera" role="status"><p>Abrindo as Torres…</p></section>' };
      let pedido = 0;
      async function carrega() {
        const meu = ++pedido, r = await PONTE.busca('torres'); if (!vivo || meu !== pedido) return;
        if (!r.ok) { if (!entrou) erro(r.erro); else SIS.toast(r.erro); return }
        const mudouTranca = entrou && tranca !== !r.d.liberado, novas = entrou && (r.d.torres || []).map(t => t.id).join() !== T.map(t => t.id).join();
        recebe(r.d);
        if (!entrou || mudouTranca || novas) { if (PG) PG.solta(); PG = null; roR?.disconnect(); const tinha = el.contains(document.activeElement); el.innerHTML = ''; comeca(tinha); return }
        const foco = document.activeElement, id = foco && el.contains(foco) && (foco.id ? '#' + foco.id : foco.dataset.t ? `.torre[data-t="${foco.dataset.t}"]` : '');
        el.querySelector('.torres-m').innerHTML = T.filter(t => GR[t.id]).map(torreBt).join(''); el.querySelector('.outras').innerHTML = T.filter(t => !GR[t.id]).map(torreBt).join('');
        pinta(false); acende(); if (id) el.querySelector(id)?.focus({ preventScroll: true });
      }
      if (D) comeca(); else espera();
      carrega();
      const voltou = () => { escolhidoEm = 0; desfaz(); carrega() }; document.addEventListener('ponte-volta', voltou);
      return () => {
        vivo = false; T_.forEach(clearTimeout); roR?.disconnect(); CEU.classList.add('sai'); setTimeout(() => CEU.remove(), calmo() ? 0 : 340); document.removeEventListener('ponte-volta', voltou); desfaz(); PG && PG.solta(); if (retrato) retrato.palco.solta();
        // a reflexão "Anfitrião de quê?": ao sair das Torres pela primeira vez depois da apresentação do Galo
        if (D && D.reflexaoPendente && !refletiu && !SIS.naJanela) setTimeout(function tenta() { if (SIS.atual() === 'torres' || refletiu || document.querySelector('.reflexao')) return; if (document.hidden || document.querySelector('.veu') || SIS.segura) return void setTimeout(tenta, 1500); reflexao() }, 720);
      };
    }
  };

  /* ---------- "Anfitrião de quê?" (texto literal do dono, lib/devo/torres/galo.ts) ---------- */
  const OPC = ['Não me lembro.', 'Anfitrião das Galinhas.', 'Anfitrião do Sol Celeste.', 'Anfitrião do Imperador.', 'Só Anfitrião mesmo.'];
  function reflexao() {
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<section class="jan sis-janela reflexao" role="dialog" aria-modal="true" aria-labelledby="rfT" hidden>${LUZ}<div class="corpo">
<p class="rf-n" id="rfT">Você também reflete sobre sua conversa com O Galo.</p>
<p class="rf-j">“Aquele cara estava marcado como Anfitrião também. Dizia até que ele era o Anfitrião de alguma coisa… O quê?”</p>
<ol class="rf-op">${OPC.map((o, i) => `<li><button type="button" class="bt" data-i="${i}"><kbd>${i + 1}</kbd><span>${o}</span></button></li>`).join('')}</ol>
<p class="rf-r" aria-live="polite"></p></div></section>`;
    document.body.append(v);
    const J = v.firstElementChild, volta = document.activeElement; SIS.abrir(J, 'abre');
    // a janela abre sozinha: o toque que já vinha a caminho não responde por engano
    const nasceu = performance.now(), cedo = () => performance.now() - nasceu < 600; v.addEventListener('click', e => { if (e.isTrusted && cedo()) { e.preventDefault(); e.stopPropagation() } }, true);
    let fechando = false;
    const fecha = () => { if (fechando) return; fechando = true; solta(); document.removeEventListener('keydown', tecla, true); SIS.fechar(J, () => { v.remove(); const h = volta?.isConnected && volta !== document.body ? volta : document.querySelector('main h1, h1'); h?.focus?.({ preventScroll: true }) }) };
    const tecla = e => {
      if (!v.isConnected) { document.removeEventListener('keydown', tecla, true); return }
      if (cedo() && e.key !== 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); return }
      if (/^[1-5]$/.test(e.key)) { const b = J.querySelector(`[data-i="${+e.key - 1}"]`); b && !b.disabled && b.click() }
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fecha() }
      if (e.key === 'Tab') { const F = [...J.querySelectorAll('button:not([disabled])')], i = F.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === F.length - 1) { e.preventDefault(); F[e.shiftKey ? F.length - 1 : 0].focus() } }
    };
    const solta = SIS.camada(fecha); document.addEventListener('keydown', tecla, true);
    J.querySelectorAll('.rf-op button').forEach(b => b.onclick = () => {
      if (fechando) return;
      const i = +b.dataset.i; SOM.tocar('confirma', .6);
      refletiu = true; if (ULTIMO) ULTIMO.reflexaoPendente = false; PONTE.reflexao(i + 1);   // só a primeira resposta conta (o servidor confere)
      if (i !== 3) { fecha(); return }
      J.querySelectorAll('.rf-op button').forEach(x => { x.disabled = true; x.classList.toggle('certa', x === b) });
      J.querySelector('.rf-r').innerHTML = `“Acho que era esse. Eu deveria perguntar a alguém sobre isso depois.”`;
      const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'bt sim'; ok.innerHTML = '<span>Continuar</span>'; ok.onclick = fecha;
      J.querySelector('.corpo').append(ok); ok.focus();
    });
    J.tabIndex = -1; J.focus({ preventScroll: true }); setTimeout(() => { if (J.isConnected && !J.querySelector('.rf-op button').disabled && !J.querySelector('.corpo').contains(document.activeElement)) J.querySelector('.rf-op button').focus() }, 620);
  }
})();

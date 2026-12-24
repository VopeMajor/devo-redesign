/* DEVO v3 · Torres de Ruptura (tela 6): fora da torre é Sistema.
   Mapa: a ilha suspensa com as quatro torres (arte de public/images/torres), cada uma com a sua cor de luz.
   Leitura: a torre escolhida, o Anfitrião e os andares. Recursos: essências e chaves. Entrar abre o patamar em pixel
   (quarto/index.html?c=torre&t=<id>). Trancado até o Deadly Vote do tutorial (?torres=trancado na prova). */
(function () {
  const { SOM, ICONE } = SIS;
  const D = window.TORRES, { T, POR, ROM } = D;
  const IMG = '../../../../../public/images/torres/';
  const RPG = id => `../quarto/index.html?c=torre&t=${id}`;
  // a gravura da ilha tem 1536×1024: caixa de toque, recorte da torre, ponto do rótulo e janelas (de baixo para cima)
  const GR = {
    campanha: { cx: [548, 0, 224, 548], corte: [[552, 542], [555, 500], [590, 460], [588, 340], [612, 175], [638, 70], [683, 0], [726, 75], [742, 170], [772, 365], [772, 415], [738, 448], [726, 520], [716, 546]], rot: [683, -8], jan: [[681, 478], [688, 295], [688, 184], [652, 180], [604, 520], [650, 420], [688, 95]] },
    imperador: { cx: [180, 140, 262, 442], corte: [[186, 380], [215, 225], [270, 145], [345, 145], [410, 225], [440, 380], [440, 436], [411, 470], [411, 526], [398, 560], [376, 582], [205, 582], [205, 470]], rot: [311, 128], jan: [[336, 532], [266, 487], [319, 361], [284, 358], [352, 361]] },
    observatorio: { cx: [1070, 176, 290, 402], corte: [[1070, 385], [1085, 300], [1150, 232], [1320, 178], [1360, 185], [1356, 220], [1312, 268], [1330, 390], [1325, 582], [1080, 565]], rot: [1212, 156], jan: [[1194, 530], [1211, 450], [1286, 455], [1120, 457], [1215, 300]] },
    picadeiro: { cx: [690, 316, 306, 280], corte: [[688, 582], [728, 450], [825, 315], [940, 350], [944, 450], [1000, 582], [950, 597], [730, 594]], rot: [905, 306], jan: [[846, 556], [773, 530], [903, 530], [800, 556], [890, 556], [836, 440]] },
  };
  const LUZ = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>`;
  const ORN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7-3 13-3-13z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 9h14M7 9l5-4 5 4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* ---------- desenhos ---------- */
  // o cristal e a chave gravados moram em torres-dados.js (a torre em pixel e o inventário usam os mesmos)
  const { CRISTAL, CHAVE } = D;
  const COROA = `<svg class="coroa" viewBox="0 0 24 12" aria-hidden="true"><path d="M2 11 1 3l5 4 6-6 6 6 5-4-1 8z" fill="currentColor" stroke="#0a0f1a" stroke-width=".8"/><circle cx="12" cy="7" r="1.3" fill="#fff"/></svg>`;
  // silhueta sem rosto (a Ruptura): capuz e um vazio no lugar do rosto
  const SEM_ROSTO = `<div><img src="../torre-arte/capuz-rosto.png?1" alt=""></div>`;
  // estado do andar na lista: vencido (losango cheio), pronto (aceso, pulsa), preso (aceso fraco), trancado (corrente)
  const MARCA = { vencido: 'Vencido', pronto: 'Pronto para subir', preso: '', trancado: '' };

  // a gravura começa a baixar quando o dedo ou o mouse encosta na entrada das Torres
  let grav = null;
  const GRAV = () => { const t = document.documentElement.dataset.tema === 'claro' ? 'escura' : 'tinta', p = matchMedia('(max-width:760px)').matches ? '-p' : ''; return grav = grav || Promise.all(['corpo', t, ...(t === 'tinta' ? ['luz'] : [])].map(n => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = `../torre-arte/gravura/ilha-${n}${p}.webp?7`; return i.decode().catch(() => {}) })) };
  ['pointerover', 'focusin'].forEach(e => document.addEventListener(e, x => { if (!grav && x.target.closest && x.target.closest('[href="#torres"],[data-t="torres"]')) GRAV() }, { passive: true }));
  SIS.telas.torres = {
    montar(el) {
      const q = new URLSearchParams(location.search);
      const tranca = q.get('torres') === 'trancado';
      const E = D.E;
      let sel = (() => { try { const v = localStorage.getItem('v3-torre-sel'); if (POR[v]) return v } catch {} return 'imperador' })();
      if (POR[q.get('t')]) sel = q.get('t');
      const T_ = []; const depois = (f, ms) => { const t = setTimeout(f, ms); T_.push(t); return t };
      const calmo = () => SIS.calmo.matches, cel = matchMedia('(max-width:760px)');
      let PG = null, retrato = null;

      const vencidos = t => E.vencidos[t.id], N = t => t.andares.length;
      const proximo = t => vencidos(t) < N(t) ? D.andar(t.id, vencidos(t) + 1) : null;

      /* --- o mapa --- */
      const pc = (v, t) => (v / t * 100).toFixed(2) + '%';
      const tinge = t => `<i class="tinge" data-t="${t.id}" style="--cor:${t.cor};--cor2:${t.cor2};clip-path:polygon(${GR[t.id].corte.map(([x, y]) => pc(x, 1536) + ' ' + pc(y, 1024)).join(',')})"></i>`;
      const torreBt = t => {
        const g = GR[t.id], [x, y, w, h] = g.cx, v = vencidos(t), n = N(t), p = proximo(t);
        const pips = t.andares.map((_, k) => `<i class="${k < v ? 'v' : k === v && p && p.st === 'pronto' ? 'p' : ''}"></i>`).join('');
        const estado = tranca ? 'trancada' : v >= n ? 'completa, todos os andares vencidos' : p.st === 'pronto' ? `andar ${ROM[v + 1]} pronto para subir` : `${p.falta.toLowerCase()} para o andar ${ROM[v + 1]}`;
        return `<button type="button" class="torre" data-t="${t.id}" style="left:${pc(x, 1536)};top:${pc(y, 1024)};width:${pc(w, 1536)};height:${pc(h, 1024)};--cor:${t.cor};--cor2:${t.cor2};--rx:${pc(g.rot[0] - x, w)};--ry:${pc(g.rot[1] - y, h)}" aria-current="${t.id === sel}" aria-label="${esc(t.nome)}, ${v} de ${n} andares vencidos, ${estado}"${tranca ? ' aria-disabled="true"' : ''}>
  <span class="alvo" style="clip-path:polygon(${g.corte.map(([px, py]) => pc(px - x, w) + ' ' + pc(py - y, h)).join(',')})" aria-hidden="true"></span>
  <span class="janelas" aria-hidden="true">${g.jan.slice(0, n).map(([jx, jy], k) => `<i class="${k < v ? 'v' : k === v && p && p.st === 'pronto' ? 'p' : ''}" style="left:${pc(jx - x, w)};top:${pc(jy - y, h)}"></i>`).join('')}</span>
  <span class="rotulo" aria-hidden="true"><b>${t.curto}</b><span class="pips">${pips}</span></span>
</button>`;
      };

      /* --- leitura da torre escolhida --- */
      function leitura() {
        if (tranca) return `<header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><span>Torres de Ruptura</span></header>
<div class="corpo vazio-t"><span class="cad" aria-hidden="true">${ICONE.cadeado}</span><h2 id="toT">Trancadas</h2><p>Vença o Deadly Vote do tutorial para abrir as Torres de Ruptura.</p></div>`;
        const t = POR[sel], v = vencidos(t), n = N(t), p = proximo(t);
        const linhas = t.andares.map((a, k) => {
          const s = D.andar(t.id, k + 1), st = s.st;
          const dir = st === 'vencido' ? 'Vencido' : st === 'pronto' ? 'Pronto' : s.falta;
          return `<li data-st="${st}"><span class="rn" aria-hidden="true">${ROM[k + 1]}</span><span class="tt">${esc(a.t)}</span><span class="es" aria-hidden="true">${st === 'trancado' ? ICONE.cadeado : st === 'preso' ? (E.ess[t.id] < s.custo ? `<span class="ft" title="Faltam ${s.custo - E.ess[t.id]} essências">${CRISTAL(t, 'f' + k + t.id)}−${s.custo - E.ess[t.id]}</span>` : `<span class="ft">${CHAVE(t)}</span>`) : dir}</span><span class="so-leitor">Andar ${ROM[k + 1]}, ${esc(a.t)}: ${dir}.</span></li>`;
        }).join('');
        const npc = t.npc.id ? `<div class="hex" aria-hidden="true"><div></div></div>` : `<div class="hex sem" aria-hidden="true">${SEM_ROSTO}</div>`;
        return `<header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><span>Torre ${t.tipo === 'principal' ? 'principal' : 'secundária'}</span></header>
<div class="corpo">
  <h2 id="toT">${esc(t.nome)}</h2><p class="tema">${esc(t.tema)}</p>
  <div class="anfitriao">${npc}<div><small>Em destaque</small><b>${esc(t.npc.nome)}</b>${t.npc.titulo ? `<span>${esc(t.npc.titulo)}</span>` : ''}</div></div>
  <ol class="andares">${linhas}</ol>
  <div class="pe-l">
    ${proxCard(t, p)}
    <button type="button" class="bt sim entrar" id="toEntra"><span>Entrar na torre</span></button>
    <span class="pe-rever">${t.id === 'imperador' ? '<button type="button" class="rever" id="toGalo">Rever a apresentação do Galo</button>' : ''}</span>
  </div>
</div>`;
      }

      // o próximo andar: essência x/custo, chaves pedidas e o que ele dá
      function proxCard(t, p) {
        if (!p) return `<div class="prox-c fim"><small>Torre completa</small><b>Todos os andares vencidos</b><p>Os andares podem ser revistos de dentro da torre.</p></div>`;
        const ess = E.ess[t.id], pc = Math.min(100, ess / p.custo * 100);
        const chs = Object.entries(p.req || {}).map(([k, q]) => { const tem = D.chaves(k); return `<li class="${tem >= q ? 'ok' : 'falta'}" style="--cor:${POR[k].cor}"><span class="ic">${CHAVE(POR[k])}</span><span>Chave do ${esc(POR[k].curto)}</span><b>${Math.min(tem, q)} / ${q}</b></li>` }).join('');
        const st = p.st === 'trancado' ? p.falta : p.st === 'pronto' ? 'Pronto para subir' : p.falta;
        return `<div class="prox-c" data-st="${p.st}"><small>Próximo · Andar ${ROM[p.n]}</small><b>${esc(p.a.t)}</b>
  <div class="req"><span class="ic">${CRISTAL(t, 'p' + t.id)}</span><span>Essência</span><b>${Math.min(ess, p.custo)} / ${p.custo}</b><span class="barra-e" aria-hidden="true"><i style="width:${pc.toFixed(1)}%"></i></span></div>
  ${chs ? `<ul class="req-ch">${chs}</ul>` : ''}
  <p class="st-p"><b>${esc(st)}</b><span class="rec-p"><span>Recompensa</span> ${t.tipo === 'secundaria' ? `Chave do ${esc(t.curto)}` : `Selo do andar ${ROM[p.n]}`}</span></p></div>`;
      }

      /* --- recursos --- */
      function recursos() {
        if (tranca) return `<header class="cab"><span class="ex" aria-hidden="true">${ORN}</span><h2 id="toR">Recursos</h2></header>
<div class="corpo vazio-t"><span class="cad" aria-hidden="true">${ICONE.cadeado}</span><p>Essências e chaves aparecem aqui quando as Torres abrirem.</p></div>`;
        const lin = T.map(t => `<li style="--cor:${t.cor};--cor-txt:${t.corTxt}"><b class="nt">${esc(t.curto)}</b>
  <span class="pe"><span class="ic">${CRISTAL(t)}</span><span class="qt" aria-hidden="true">${E.ess[t.id]}</span><small aria-hidden="true">${E.ess[t.id] === 1 ? 'essência' : 'essências'}</small></span><span class="so-leitor">${E.ess[t.id]} de ${esc(t.essencia)}.</span>
  ${t.tipo === 'secundaria' ? `<span class="pe">${CHAVE(t)}<span class="qt" aria-hidden="true">${D.chaves(t.id)}</span><small aria-hidden="true">${D.chaves(t.id) === 1 ? 'chave' : 'chaves'}</small></span><span class="so-leitor">${D.chaves(t.id)} de Chave do ${esc(t.curto)}.</span>` : ''}</li>`).join('');
        return `<h2 id="toR" class="so-leitor">Recursos</h2><ul class="recursos">${lin}</ul>`;
      }

      function monta() {
        el.innerHTML = `
<section class="leitura sis-janela" id="toL" aria-labelledby="toT">${LUZ}<div class="leitura-in"></div></section>
<section class="mapa" id="toM" aria-label="Mapa das Torres de Ruptura"><span class="so-leitor" id="toNum"></span>
  <div class="palco-t${tranca ? ' trancado' : ''}">
    <i class="ilha-c" aria-hidden="true"></i><i class="ilha-t" aria-hidden="true"></i>${T.map(tinge).join('')}
    <div class="torres-m" role="group" aria-label="Torres">${T.map(torreBt).join('')}</div>
    ${tranca ? `<div class="tranca-m" role="note"><span class="cad" aria-hidden="true">${ICONE.cadeado}</span><b class="so-leitor">Trancadas</b></div>` : ''}
  </div>
  <div class="tira"></div>
</section>
<section class="rec" id="toRec" aria-labelledby="toR">${LUZ}<div class="rec-in"></div></section>
<p class="so-leitor" id="toAnuncia" role="status"></p>`;
        el.classList.toggle('trancado', tranca); el.querySelector('#toRec').classList.toggle('vazia', tranca);
        pinta(false);
        PG = SIS.paginas(el, [[el.querySelector('#toM'), 'Torres'], [el.querySelector('#toL'), 'Andares'], [el.querySelector('#toRec'), 'Recursos']]);
        el.querySelectorAll('.torre').forEach(b => b.addEventListener('click', () => escolhe(b.dataset.t)));
      }
      let escolhidoEm = 0, entrando = false;
      function escolhe(id) {
        if (entrando || el.classList.contains('mergulha')) return;
        if (tranca) { el.querySelector('#toAnuncia').textContent = ''; requestAnimationFrame(() => { el.querySelector('#toAnuncia').textContent = 'Vença o Deadly Vote do tutorial para abrir as Torres de Ruptura.' }); SOM.tocar('erro', .5); const n = el.querySelector('.tranca-m'); if (n) { n.classList.remove('treme'); void n.offsetWidth; n.classList.add('treme') } return }
        const anuncia = txt => { const a = el.querySelector('#toAnuncia'); a.textContent = ''; requestAnimationFrame(() => { a.textContent = txt }) };
        if (id === sel && escolhidoEm && performance.now() - escolhidoEm > 450) { entra(); return }   // ativar de novo a escolhida entra
        if (id === sel) { if (!escolhidoEm) { escolhidoEm = performance.now(); SOM.tocar('seleciona', .5); const m = el.querySelector(`.torre[data-t="${id}"]`); m.classList.remove('confirma', 'nova'); void m.offsetWidth; m.classList.add('confirma'); anuncia(`${POR[id].nome}. Ative de novo para entrar.`) } return }
        sel = id; escolhidoEm = performance.now(); try { localStorage.setItem('v3-torre-sel', id) } catch {}
        SOM.tocar('seleciona', .7); pinta(true);
        anuncia(`${POR[id].nome} escolhida. Ative de novo para entrar.`);
      }
      function pinta(troca) {
        const t = POR[sel];
        el.style.setProperty('--cor', t.cor); el.style.setProperty('--cor2', t.cor2); el.style.setProperty('--cor-txt', t.corTxt);
        el.querySelectorAll('.torre').forEach(b => { const s = b.dataset.t === sel; b.setAttribute('aria-current', s); b.classList.toggle('sel', s) }); el.querySelectorAll('.tinge').forEach(b => b.classList.toggle('sel', b.dataset.t === sel));
        const tot = T.reduce((a, x) => a + vencidos(x), 0); el.querySelector('#toNum').textContent = tranca ? 'Trancado' : `${tot} ${tot === 1 ? 'andar vencido' : 'andares vencidos'}`;
        const L = el.querySelector('.leitura-in'); L.innerHTML = leitura();
        if (troca && !calmo()) { L.classList.remove('vira'); void L.offsetWidth; L.classList.add('vira') }
        el.querySelector('.rec-in').innerHTML = recursos();
        // a tira do celular: a escolhida e o botão de entrar, embaixo do mapa
        const v = vencidos(t), n = N(t), p = proximo(t);
        el.querySelector('.tira').innerHTML = `<div class="tx" aria-hidden="true"><b>${esc(t.nome)}</b><span>${v}/${n} · ${p ? (p.st === 'pronto' ? `Andar ${ROM[v + 1]} pronto` : esc(p.falta)) : 'Completa'}</span></div><button type="button" class="bt sim" id="toEntra2" aria-label="Entrar na ${esc(t.nome)}"><span>Entrar</span></button>`;
        el.querySelector('#toEntra2').onclick = () => entra();
        if (retrato) { retrato.palco.solta(); retrato = null }
        const hx = el.querySelector('.anfitriao .hex:not(.sem)>div'); if (hx && window.SIS_RETRATO) retrato = SIS_RETRATO(hx, t.npc.id, hx.clientWidth < 60 ? 1 : 0);
        if (tranca) { el.querySelector('.tira').innerHTML = `<div class="tx"><b>Torres trancadas</b><span>Vença o Deadly Vote do tutorial</span></div>`; return }
        el.querySelector('#toEntra').onclick = () => entra();
        const rg = el.querySelector('#toGalo'); if (rg) rg.onclick = () => entra('imperador', 'galo');
      }
      // entrar: a torre acende na cor dela, a câmera mergulha nela e o pixel abre em íris
      function entra(id = sel, cena) {
        if (tranca || entrando || el.classList.contains('mergulha')) return;
        if (id === 'imperador' && !cena && !E.galoVisto && !E.galoChamado) cena = 'galo';   // primeira entrada pelo botão: o Galo também recebe
        if (cena === 'galo') { E.galoChamado = true; D.guarda() }
        const t = POR[id], b = el.querySelector(`.torre[data-t="${id}"]`);
        const url = RPG(id) + (cena ? `&cena=${cena}` : '');
        SOM.tocar('link'); if (SIS.naJanela) { SIS.atravessa(url, esc(t.nome)); return } entrando = true;
        if (calmo() || !b) { const L = document.createElement('div'); L.className = 'link link-torre calmo'; L.style.setProperty('--cor', t.cor); L.setAttribute('role', 'status'); L.innerHTML = `<b>Entrando · ${esc(t.nome)}</b>`; document.body.append(L); depois(() => { SIS.fora(url) }, 180); depois(desfaz, 6000); return }
        const vai = () => {
          const P = el.querySelector('.palco-t'), r = b.querySelector('.alvo').getBoundingClientRect(), pr = P.getBoundingClientRect();
          P.style.setProperty('--mox', ((r.left + r.width / 2 - pr.left) / pr.width * 100).toFixed(1) + '%'); P.style.setProperty('--moy', ((r.top + r.height * .55 - pr.top) / pr.height * 100).toFixed(1) + '%');
          b.classList.add('acende'); el.querySelectorAll('.tinge').forEach(x => x.classList.toggle('sel', x.dataset.t === id)); el.classList.remove('entra'); el.classList.add('mergulha');
          document.querySelectorAll('.menu, .barra, .dock, nav').forEach(n => { n.inert = true; n.dataset.toInerte = '1' });
          const L = document.createElement('div'); L.className = 'link link-torre'; L.setAttribute('role', 'status'); L.style.setProperty('--cor', t.cor);
          L.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); L.style.setProperty('--oy', (r.top + r.height * .55) + 'px');
          L.innerHTML = [520, 400, 300, 210, 140, 80].map((d, i) => `<i style="--d:${d}vmin;--t:${.25 + i * .06}s"></i>`).join('') + `<b>Entrando · ${esc(t.nome)}</b>`;
          depois(() => document.body.append(L), 260);
          depois(() => { if (!/[?&]segura/.test(location.search)) SIS.fora(url) }, 1500);
          depois(desfaz, 6000);   // a página não saiu (rede lenta ou sem internet): desfaz o mergulho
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
      monta();
      // Recursos não tem botão: quando precisa rolar, entra na ordem do teclado
      const REC = el.querySelector('#toRec'), roR = new ResizeObserver(() => { REC.scrollHeight > REC.clientHeight + 2 && getComputedStyle(REC).overflowY === 'auto' ? REC.tabIndex = 0 : REC.removeAttribute('tabindex') }); roR.observe(REC);
      const ilha = Promise.race([GRAV(), new Promise(r => setTimeout(r, 2500))]).then(() => { const P = el.querySelector('.palco-t'); if (P) P.classList.add('pronta') });   // a ilha aparece de uma vez, não aos pedaços
      // primeira visita: o Galo apresenta as Torres sozinho (a Torre do Imperador abre com a cena dele), uma vez só e com a ilha já à vista
      if (!E.galoVisto && !E.galoChamado && !tranca) ilha.then(() => depois(() => { if (el.isConnected && !entrando) entra('imperador', 'galo') }, calmo() ? 300 : 1100));
      // uma vitória desde a última visita: a torre pulsa e o losango novo salta
      try { const vis = E.vistos || {}; T.forEach(t => { if (vis[t.id] != null && vencidos(t) > vis[t.id]) { const b = el.querySelector(`.torre[data-t="${t.id}"]`); b && b.classList.add('nova'); depois(() => { const a = el.querySelector('#toAnuncia'); a.textContent += `Novo andar vencido na ${t.nome}. ` }, 700); const i = b && b.querySelectorAll('.pips i')[vencidos(t) - 1]; i && i.classList.add('nova'); const j = b && b.querySelectorAll('.janelas i')[vencidos(t) - 1]; j && j.classList.add('nova') } }); E.vistos = Object.fromEntries(T.map(t => [t.id, vencidos(t)])); D.guarda() } catch {}
      // voltou da torre pelo histórico: tira o mergulho
      const mostra = e => { if (e.persisted) { desfaz(); location.reload() } };   // o progresso pode ter mudado dentro da torre
      addEventListener('pageshow', mostra);
      return () => {
        T_.forEach(clearTimeout); roR.disconnect(); CEU.classList.add('sai'); setTimeout(() => CEU.remove(), calmo() ? 0 : 340); removeEventListener('pageshow', mostra); desfaz(); PG && PG.solta(); if (retrato) retrato.palco.solta();
        // a reflexão "Anfitrião de quê?": ao sair da aba pela primeira vez depois da apresentação do Galo
        if (E.galoVisto && !E.refletiu && !tranca) { const tok = window.__toReflexao = {}; setTimeout(() => { if (window.__toReflexao === tok && document.body.dataset.tela !== 'torres' && !document.querySelector('.reflexao')) reflexao() }, 720) }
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
    const J = v.firstElementChild; SIS.abrir(J, 'abre');
    let fechando = false;
    const fecha = () => { if (fechando) return; fechando = true; SIS.fechar(J, () => { v.remove(); document.removeEventListener('keydown', tecla); const h = document.querySelector('main h1, h1, [tabindex="-1"]'); h && h.focus && h.focus({ preventScroll: true }) }) };
    const tecla = e => { if (!v.isConnected) { document.removeEventListener('keydown', tecla); return } if (/^[1-5]$/.test(e.key)) { const b = J.querySelector(`[data-i="${+e.key - 1}"]`); b && !b.disabled && b.click() } if (e.key === 'Escape') fecha() };
    document.addEventListener('keydown', tecla);
    J.querySelectorAll('.rf-op button').forEach(b => b.onclick = () => {
      if (fechando) return;
      const i = +b.dataset.i; SOM.tocar('confirma', .6);
      try { TORRES.E.refletiu = true; TORRES.guarda() } catch {}
      try { const E = TORRES.E; if (E.reflexao == null) { E.reflexao = i + 1; TORRES.guarda() } } catch {}   // só a primeira resposta conta
      if (i !== 3) { fecha(); return }
      J.querySelectorAll('.rf-op button').forEach(x => { x.disabled = true; x.classList.toggle('certa', x === b) });
      J.querySelector('.rf-r').innerHTML = `“Acho que era esse. Eu deveria perguntar a alguém sobre isso depois.”`;
      const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'bt sim'; ok.innerHTML = '<span>Continuar</span>'; ok.onclick = fecha;
      J.querySelector('.corpo').append(ok); ok.focus();
    });
    setTimeout(() => J.querySelector('.rf-op button').focus(), 60);
  }
})();

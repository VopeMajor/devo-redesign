/* Cerimônias e "trancado" (docs do protótipo: DIRECAO-CERIMONIAS.md): uma porta só. Fechada com cadeado = trancado; o cadeado cai e ela abre = desbloqueio.
   CER.trancado(el, id, {motivo})  a porta fechada dentro de uma tela; o motivo é o que o servidor mandou (CD.estado chama)
   PONTE.d.cerimonia               os sistemas que acabaram de abrir: a cerimônia toca por cima de tudo, uma vez, e avisa o jogo
   Para a equipe ver: /v3?cerimonia=tutorial | corporacoes | jogos | salao,poco… (não grava nada) */
(function () {
  const { SOM, calmo } = SIS, q = new URLSearchParams(location.search);
  const FIG = f => `/v3/img-${f}.webp`, P = n => `/v3/img-cerimonia/${n}.webp`;
  const T = 'Vença o Deadly Vote do tutorial para ';
  // nome, figura e motivo de cada sistema: textos do jogo (progressao/sistemas.tsx e o motivo que o servidor manda em cada tela)
  const S = {
    salao: { nome: 'Salão das Máscaras', fig: 'corp/fig-mascara', trava: T + 'entrar no Salão das Máscaras.' },
    poco: { nome: 'Poço dos Milagres', fig: 'conflito/p-dracma', trava: T + 'abrir o Poço dos Milagres.' },
    torres: { nome: 'Torres de Ruptura', fig: 'corp/fig-torre', trava: 'As Torres de Ruptura ainda estão trancadas.' },
    casa: { nome: 'Casa', fig: 'corp/fig-chave', trava: 'Vença o Deadly Vote do tutorial e siga na carona até a sua casa.' },
    corporacoes: { nome: 'Corporações', fig: 'corp/ic-recrutar', trava: 'A Companhia de Despertados ainda não entrou em contato. Corporações abrem depois da chamada da Melissa.' },
    arcanos: { nome: 'Arcanos', fig: 'corp/fig-olho', trava: T + 'despertar as Virtudes.' },
    calendario: { nome: 'Calendário', fig: 'salao/ic-calendario', trava: 'O Calendário ainda está trancado para você.', inicial: true },
    jogos: { nome: 'Sala de Jogos', fig: 'jogos/ic-duelo', trava: 'A Sala de Jogos abre depois que você visitar todos os aplicativos iniciais.', k: 'Novo aplicativo desbloqueado', f: 'O sistema liberou uma nova função. Ninguém morre aqui… em teoria.' },
  };
  const TUTORIAL = ['salao', 'poco', 'casa'];
  const prova = q.has('cerimonia') && !SIS.naJanela ? (q.get('cerimonia') === 'tutorial' || !q.get('cerimonia') ? [...TUTORIAL] : q.get('cerimonia').split(',').filter(k => S[k] && !S[k].inicial)) : [];   // o Calendário é livre desde o começo: sem cerimônia
  const espera = new Set(prova);   // antes da cerimônia o sistema ainda aparece fechado no Início
  const pedidas = () => (PONTE.d.cerimonia || []).filter(k => S[k]), preso = k => !!PONTE.d.travas[k] || espera.has(k) || pedidas().includes(k);

  const cadeado = '<span class="ce-cad" aria-hidden="true"><i class="argola"></i><i class="corpo"></i></span>';
  const medalhao = (k, i) => `<span class="ce-md" data-k="${k}" style="--i:${i}"><img class="ar" src="${P('medalhao')}" alt=""><img class="fg" src="${FIG(S[k].fig)}" alt=""></span>`;
  const porta = (ids = [], tranca = true) => `<div class="ce-p" aria-hidden="true"><div class="ce-jn sis-janela" data-sem-desdobra><i class="ce-par"></i>${CD.LUZ}<div class="ce-vao">
<div class="ce-dentro"><i class="ce-cor"></i><i class="ce-clarao"></i></div><i class="ce-f e"></i><i class="ce-f d"></i><i class="ce-fresta"></i><i class="ce-bat"></i>${ids.length ? `<div class="ce-mds n${Math.min(ids.length, 5)}">${ids.map(medalhao).join('')}</div>` : ''}${tranca ? cadeado : ''}</div></div><i class="ce-chao"></i></div>`;
  const DIV = '<div class="sis-div" aria-hidden="true"></div>';

  /* ---------- trancado: a porta fechada dentro da tela ---------- */
  function trancado(el, id, { motivo, nome, voltar } = {}) {
    if (id === 'casa' && window.PEDIU_IGREJA) nome = 'Igreja'; window.PEDIU_IGREJA = false;   // a Igreja abre com a Casa; quem tocou nela lê o nome dela
    const s = S[id], h = el.querySelector('h1'); el.classList.add('ce-tranca'); el.dataset.porta = id; el._livre = !preso(id);
    el.innerHTML = `<section class="ce fechada" aria-labelledby="ceT"><button type="button" class="ce-bate" aria-label="Tentar abrir a porta">${porta()}</button><div class="ce-t"><p class="k">Trancado</p><h2 id="ceT">${nome || s.nome}</h2>${DIV}<p class="f">${motivo || s.trava}</p><p class="so-leitor" role="status" id="ceV"></p>${SIS.naJanela ? '' : '<button type="button" class="bt" id="ceB"><span>Voltar</span></button>'}</div></section>`; if (h) el.prepend(h);
    const b = el.querySelector('.ce-bate'), v = el.querySelector('#ceV'); let t = 0, tb = 0;
    b.onclick = () => { SOM.tocar('erro', .5); b.classList.remove('bateu'); void b.offsetWidth; b.classList.add('bateu'); if (calmo.matches) { clearTimeout(tb); tb = setTimeout(() => b.classList.remove('bateu'), 300) } v.textContent = ''; clearTimeout(t); t = setTimeout(() => { v.textContent = 'A porta continua trancada. ' + PONTE.cru(motivo || s.trava) }, 60) };
    b.addEventListener('animationend', e => { if (e.animationName === 'ceBalanca') b.classList.remove('bateu') });
    const B = el.querySelector('#ceB'); if (B) B.onclick = voltar || (() => { SOM.tocar('toque'); SIS.irFoco(); location.hash = '#inicio' });
    t = setTimeout(() => { if (v.isConnected) v.textContent = 'Trancado. ' + PONTE.cru(motivo || s.trava) }, 400);   // a porta não chega calada para quem ouve a tela
    return () => { clearTimeout(t); clearTimeout(tb) };
  }

  /* ---------- a cerimônia ---------- */
  const fila = []; let aberta = false;
  const coberto = () => document.documentElement.classList.contains('coberto');   // uma cena, uma partida ou a versão atual por cima do Sistema
  const soa = (...a) => { if (!coberto()) SOM.tocar(...a) };   // com algo por cima, a porta anda calada
  const escreve = () => { const f = document.activeElement; return !!f && f.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]') };
  const ocupada = () => SIS.segura || coberto() || escreve() || PONTE.d.mesaT && !['feita', 'vazia'].includes(PONTE.d.mesaT.fase) || document.querySelector('.veu,.t-inicio.antes,.intro,.link,.painel-sis,.dk-m,dialog[open]');   // nunca por cima de outra janela, da entrada ou de uma conversa
  function abre(ids) { ids = ids.filter(k => S[k] && !S[k].inicial); if (!ids.length) return; fila.push(ids); anda() }
  function anda() { while (!aberta && fila.length && !fila[0].some(k => espera.has(k) || pedidas().includes(k))) fila.shift(); if (aberta || !fila.length) return; if (ocupada() || !SIS.atual()) { clearTimeout(anda.t); anda.t = setTimeout(anda, 500); return } aberta = true; const ids = fila.shift(); carrega(ids).then(() => { if (ocupada()) { aberta = false; fila.unshift(ids); return anda() } mostra(ids) }) }
  const espera1 = () => { try { return localStorage.getItem('devo-sis-cer-espera') === '1' } catch { return false } };   // Ajustes › Aviso de sistema novo
  const carrega = ids => Promise.race([Promise.all([...['folha', 'batente', 'corredor', 'medalhao'].map(P), FIG('carta/cadeado'), FIG('corp/damasco'), ...ids.map(x => FIG(S[x].fig))].map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}) })), new Promise(r => setTimeout(r, 2500))]);   // o véu só entra com a porta pronta para aparecer

  function mostra(ids) {
    const n = ids.length, um = n === 1, s = S[ids[0]], volta = document.activeElement, quieto = calmo.matches || q.has('foto');
    const k = um ? s.k || 'Novo sistema desbloqueado' : 'Novos sistemas desbloqueados', h = um ? s.nome : 'O DEVO se abriu';
    const f = um ? s.f || 'Um novo ícone apareceu no menu do DEVO.' : 'Novos ícones apareceram no menu do DEVO. Explore com cuidado.';
    const v = document.createElement('div'); v.className = 'veu ce ce-veu aberta' + (quieto ? ' quieta' : ' vai') + (um ? '' : ' varios'); v.style.setProperty('--n', n);
    v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-labelledby', 'ceK ceH'); v.setAttribute('aria-describedby', um ? 'ceF' : 'ceN ceF');
    v.innerHTML = `${porta(ids)}<div class="ce-t"><p class="k" id="ceK">${k}</p><h2 id="ceH">${h}</h2>${DIV}${um ? '' : `<ul class="ce-ns" id="ceN">${ids.map(x => `<li><img src="${FIG(S[x].fig)}" alt="">${S[x].nome}</li>`).join('')}</ul>`}<p class="f" id="ceF">${f}</p><button type="button" class="ce-pe"><i aria-hidden="true"><b></b><u></u></i><span>Toque para continuar</span></button></div>`;
    const ts = [], em = (ms, fn) => ts.push(setTimeout(fn, ms)); let fase = 'espera', conta = null, resta = 4200 + n * 500, desde = 0, fechou = false, semTempo = quieto || espera1();
    const bt = v.querySelector('.ce-pe'), barra = bt.querySelector('b'), gema = bt.querySelector('u');
    // a contagem só começa com tudo à vista; para com a aba escondida e para de vez se a pessoa usar o teclado ou pedir menos movimento
    const segue = () => { if (fase !== 'fim' || conta || semTempo || document.hidden || coberto()) return; desde = performance.now(); conta = setTimeout(fecha, resta); [barra, gema].forEach(x => { x.style.transition = `transform ${resta}ms linear` }); barra.style.transform = 'scaleX(0)'; gema.style.transform = 'translateX(-100%)' };
    const para = () => { if (!conta) return; clearTimeout(conta); conta = null; resta = Math.max(600, resta - (performance.now() - desde)); [barra, gema].forEach(n => { const x = getComputedStyle(n).transform; n.style.transition = 'none'; n.style.transform = x }) };
    const vis = () => document.hidden || coberto() ? para() : segue(), olha = new MutationObserver(vis); olha.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });   // coberta, a cerimônia espera: ninguém a perde sem ver
    const chega = () => { if (fase === 'fim' || fechou) return; fase = 'fim'; toque.em = performance.now(); ts.forEach(clearTimeout); v.classList.remove('vai'); v.classList.add('chegou'); bt.setAttribute('aria-describedby', um ? 'ceK ceH ceF' : 'ceK ceH ceN ceF'); bt.focus({ preventScroll: true }); if (semTempo) bt.classList.add('sem-tempo'); segue() };
    // o "voltar" do celular (ou qualquer troca de tela) leva o véu embora: a cerimônia se encerra calada e o sistema fica liberado
    const solta = () => { fechou = true; para(); ts.forEach(clearTimeout); document.removeEventListener('visibilitychange', vis); olha.disconnect(); removeEventListener('hashchange', rota); larga(); const veio = ids.filter(x => !espera.has(x)); ids.forEach(x => espera.delete(x)); if (veio.length) PONTE.cerimoniou(veio); marca() };
    let larga = () => {}; const rota = () => { if (fechou || v.isConnected) return; solta(); aberta = false; setTimeout(anda, 900) };
    addEventListener('hashchange', rota);
    function fecha() {
      if (fechou) return; solta();
      const voa = quieto ? 0 : voo(v, ids); SOM.tocar('fecha', .6); v.classList.add('sai-ce'); SIS.inerte(false);
      setTimeout(() => { v.remove(); const f = document.activeElement, x = volta && volta.isConnected && volta !== document.body ? volta : document.querySelector('.tela h1'); (!f || f === document.body) && x && x.focus({ preventScroll: true }); aberta = false; setTimeout(anda, 400 + voa * 90 + (voa ? 300 : 0)) }, quieto ? 200 : voa ? 420 : 380);
    }
    const nasceu = performance.now(), toque = () => { if (fase === 'espera' || performance.now() - nasceu < 500) return;   // o toque que vinha para outra coisa não conta
      if (fase === 'anda') return chega(); if (performance.now() - (toque.em || 0) > 350) fecha() };   // um toque adianta, outro fecha
    v.addEventListener('click', toque);
    v.addEventListener('keydown', e => { v.classList.add('tecla'); if (!semTempo) { para(); semTempo = true; bt.classList.add('sem-tempo') }   // qualquer tecla para a contagem
      if (e.key === 'Tab') { e.preventDefault(); bt.focus(); return } if (e.key === 'Escape' && !e.repeat) { e.preventDefault(); e.stopPropagation(); toque(); return } if ((e.key === 'Enter' || e.key === ' ') && e.repeat) { e.preventDefault(); return } if ((e.key === 'Enter' || e.key === ' ') && e.target === v) { e.preventDefault(); toque() } });
    document.addEventListener('visibilitychange', vis);
    document.body.append(v); larga = SIS.camada(() => fecha()); SIS.inerte(true); v.tabIndex = -1; v.focus({ preventScroll: true });
    {
      v.classList.add('anda');
      if (quieto) { fase = 'anda'; soa('premio', .7); em(260, chega); return }
      fase = 'anda'; const D = 2550 + n * 200;
      em(20, () => soa('abre', .8)); em(480, () => soa('rolar', .5, 1.3)); em(1000, () => soa('link', .7)); em(1560, () => soa('brilho', .5)); em(1850, () => soa('desce', .6, .8));
      ids.forEach((_, i) => em(2500 + i * 200, () => soa('seleciona', .55, 1 + i * .08))); em(D + 250, () => soa('premio', .75)); em(D + 1050, chega);
    }
  }
  /* ao fechar, cada figura voa para o ícone dela no Início, quando ele está à vista */
  function voo(v, ids) {
    let n = 0; ids.forEach((x, i) => {
      const a = v.querySelector(`.ce-md[data-k="${x}"]`), d = [`.t-inicio .nav a[href="#${x}"] .med`, `.menu a[data-t="${x}"] .bola`].map(s => document.querySelector(s)).find(n => { const r = n && n.getBoundingClientRect(); return r && r.width && getComputedStyle(n).visibility !== 'hidden' && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }); if (!a || !d) return;
      const A = a.getBoundingClientRect(), B = d.getBoundingClientRect(); n++;
      const c = document.createElement('img'); c.className = 'ce-voa'; c.alt = ''; c.src = FIG(S[x].fig); c.style.cssText = `left:${A.left + A.width * .24}px;top:${A.top + A.height * .24}px;width:${A.width * .52}px;height:${A.height * .52}px`; document.body.append(c); a.style.visibility = 'hidden';
      const dx = B.left + B.width / 2 - A.left - A.width / 2, dy = B.top + B.height / 2 - A.top - A.height / 2, e = B.width * .6 / (A.width * .52);
      c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 46}px) scale(${(1 + e) / 2})`, opacity: 1, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${e})`, opacity: 1, offset: .88 }, { transform: `translate(${dx}px,${dy}px) scale(${e * 1.25})`, opacity: 0 }], { duration: 620, delay: i * 90, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'both' }).onfinish = () => { c.remove(); d.classList.add('ce-chegou'); setTimeout(() => d.classList.remove('ce-chegou'), 900) };
    }); return n;
  }

  /* ---------- o cadeado nos ícones do Início e do menu ---------- */
  const CAD = '<img class="ce-mini" src="/v3/img-carta/cadeado.webp" alt="">';
  function marca() {
    document.querySelectorAll('.menu a').forEach(a => {   // o menu fixo acompanha
      const id = a.dataset.t, on = !!S[id] && preso(id); if (on === a.classList.contains('ce-preso')) return; a.classList.toggle('ce-preso', on);
      if (on) { a.dataset.lb = a.getAttribute('aria-label'); a.setAttribute('aria-label', a.dataset.lb + ': trancado'); a.querySelector('.bola').insertAdjacentHTML('beforeend', CAD) } else { a.setAttribute('aria-label', a.dataset.lb); a.querySelector('.ce-mini')?.remove() }
    });
    const ini = document.querySelector('.t-inicio:not(.sai)'); if (!ini) return;
    ini.querySelectorAll('.nav a').forEach(a => {
      const id = a.getAttribute('href').slice(1), on = !!S[id] && preso(id); if (on === a.classList.contains('ce-preso')) return;
      const m = a.querySelector('.med'), sm = a.querySelector('small'); a.classList.toggle('ce-preso', on);
      if (on) { a.dataset.lb = a.getAttribute('aria-label'); a.dataset.sm = sm.textContent; a.setAttribute('aria-label', `${S[id].nome}: trancado`); sm.textContent = 'Trancado'; m.insertAdjacentHTML('beforeend', CAD) }
      else { a.setAttribute('aria-label', a.dataset.lb); sm.textContent = a.dataset.sm; m.querySelector('.ce-mini')?.remove() }
    });
    // a conta de avisos do Início não fala de sistema fechado
    const c = ini.querySelector('.nav-t i'), T = [...ini.querySelectorAll('.nav a')], n = T.filter(a => !a.classList.contains('ce-preso') && a.querySelector('.ponto')).length; if (c) c.textContent = `${T.length} telas${n ? ` · ${n} ${n === 1 ? 'aviso' : 'avisos'}` : ''}`;
  }
  const I = SIS.telas.inicio, mi = I.montar; I.montar = el => { const r = mi.call(I, el); marca(); return r };

  /* ---------- o que o jogo manda tocar ---------- */
  const na = new Set();   // já na fila: o mesmo pedido chega a cada mudança do jogo
  /* a porta que a pessoa tem na frente abriu (aqui ou em outro aparelho): a resposta guardada não vale mais, e a tela entra */
  function entra() { const t = document.querySelector('.tela.ce-tranca:not(.sai)'); if (!t || t._livre || preso(t.dataset.porta)) return; t._livre = true; document.dispatchEvent(new CustomEvent('destranca')); SIS.refaz(true); if (!SIS.naJanela) PONTE.viu(SIS.atual()) }
  function ve() { marca(); entra(); if (SIS.naJanela) return; const ped = pedidas(); na.forEach(k => ped.includes(k) || na.delete(k)); const ids = ped.filter(k => !na.has(k)); if (!ids.length) return; ids.forEach(k => na.add(k)); const jogos = ids.includes('jogos'), resto = ids.filter(k => k !== 'jogos'); if (resto.length) abre(resto); if (jogos) abre(['jogos']) }   // a Sala tem o texto próprio: cerimônia só dela
  document.addEventListener('ponte', ve);
  window.CER = { S, trancado, abre, preso, ocupada, aberta: () => aberta || !!fila.length, id: titulo => Object.keys(S).find(k => S[k].nome === titulo || (titulo === 'Poço' && k === 'poco')) };
  (SIS.aoMontar = SIS.aoMontar || []).push(() => { marca(); setTimeout(() => { ve(); if (prova.length) abre(prova) }, q.has('foto') ? 300 : 1200) });
})();

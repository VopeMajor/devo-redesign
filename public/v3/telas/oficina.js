/* Casa › a oficina: Confecção, Pacotes, Receitas e Histórico (DIRECAO-CASA-OFICINA.md; funções de components/devo/casa/casa-app.tsx).
   A mesma tela abre pelo Sistema (#oficina) e por cima da oficina em pixel (quarto/cena.js → OFICINA.abre).
   O que ela mostra e o que ela pede ao servidor: casa-dados.js (CASA). Arte: img-casa (gravura em aço). */
(function () {
  const { SOM, ICONE } = SIS, q = new URLSearchParams(location.search);
  const IMG = '/images/', MINI = id => `${IMG}cartas/${id}/arte-256.webp`, ARTE = id => `${IMG}cartas/${id}/arte-768.webp`;
  const esp = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const { RN, RP, COR } = CASA, ALVOS = ['incomum', 'rara', 'ultra_rara', 'lendaria'];
  const nome = id => PONTE.cru((CASA.carta(id) || { n: id }).n), rar = id => (CASA.carta(id) || { r: 'comum' }).r;
  const calmo = () => SIS.calmo.matches, foto = document.documentElement.classList.contains('foto');
  const W = ms => new Promise(r => setTimeout(r, calmo() || foto ? 0 : ms));
  const agrupa = ids => { const m = new Map(); ids.forEach(i => m.set(i, (m.get(i) || 0) + 1)); return [...m] };
  const lista = ids => agrupa(ids).map(([i, n]) => `${n}× ${nome(i)}`).join(' + ');
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const curto = id => nome(id).replace(/ (do|da|de|dos|das) .+$/, '');
  const poeTx = (el, h) => { if (el && el._h !== h) { el._h = h; el.innerHTML = h } };   // só regrava o que mudou (o leitor de tela não repete)
  const saldo = m => `<p class="of-saldo">Seu pulso: <b>${CASA.fmt(Math.floor(SIS.EST.tempoMin))}</b>${CASA.cabe(m) ? `. Depois ficam <b>${CASA.fmt(Math.floor(SIS.EST.tempoMin) - m)}</b>` : ''}</p>`;
  const PESO = { comum: 1, incomum: 1, rara: 2, ultra_rara: 3, lendaria: 4, unica: 4, promocional: 2 };

  const mini = (id, cls = '') => `<span class="of-mini r-${COR[rar(id)]} ${cls}"><img src="${MINI(id)}" alt="" decoding="async"></span>`;
  const verso = (r, cls = '') => `<span class="of-verso r-${COR[r] || 'comum'} ${cls}">${CARTA_COSTAS(COR[r] ? r : "nada")}</span>`;
  const face = id => { const c = CASA.carta(id); return `<div class="of-face" data-r="${c.r}">${CARTA_FACE(c, ARTE(id), RN, c.peso ?? PESO[c.r])}</div>` };
  const PRENSA = `<i class="g pf co"></i><i class="g pf ti"></i><i class="g pb co"></i><i class="g pb ti"></i>`;
  const envelope = (id, cls = '') => { const p = CASA.PACOTES.find(x => x.id === id), t = id === 'xadrez' ? 'Xadrez' : p.nome.replace(/^Pacote /, ''); return `<span class="env ${cls}" data-p="${id}" aria-hidden="true"><i class="tira"></i><span class="env-c"><img src="${IMG}pacotes/${id}/arte-384.webp" srcset="${IMG}pacotes/${id}/arte-384.webp 384w, ${IMG}pacotes/${id}/arte-768.webp 768w" sizes="(max-width:760px) 180px, 300px" alt="" decoding="async">${p.raro ? '<b class="env-r">Raro</b>' : ''}<span class="env-n"><small>${p.id === 'xadrez' ? 'Coleção' : p.selo}</small><strong>${t}</strong></span></span><i class="env-g" aria-hidden="true"></i></span>` };

  /* ---------- janela por cima (confirmar, ficha da mesa, como funciona, revelação) ---------- */
  function janela(corpo, { cls = '', rot, livre = false, aoFechar } = {}) {
    const volta = document.activeElement, v = document.createElement('div'); v.className = 'veu of-veu ' + cls;
    v.innerHTML = livre ? `<section class="of-livre" role="dialog" aria-modal="true" aria-label="${esp(rot)}" tabindex="-1">${corpo}</section>` : `<section class="jan sis-janela of-jan" role="dialog" aria-modal="true" aria-label="${esp(rot)}" tabindex="-1" hidden>${LUZ}<div class="corpo">${corpo}</div></section>`;
    document.body.append(v); const J = v.firstElementChild; let fechou = false;
    if (livre) { SIS.inerte(true); SOM.tocar('abre', .6) } else SIS.abrir(J, 'abre'); const sobre = document.querySelector('.of-sobre'); if (sobre) sobre.inert = true;
    let solta = null; const aoVoltar = () => { if (J._esc) { J._esc(); if (!fechou) solta = SIS.camada(aoVoltar) } else fecha() };   // o voltar do aparelho fecha a janela; no meio de uma revelação, adianta
    const fecha = () => { if (fechou) return; fechou = true; solta(); document.removeEventListener('keydown', tecla, true); const fim = () => { v.remove(); if (!document.querySelector('.veu:not(.sai)')) SIS.inerte(false); if (sobre) sobre.inert = false; aoFechar && aoFechar(); if (volta && volta.isConnected && !volta.disabled) volta.focus({ preventScroll: true }); else document.querySelector('.t-oficina [role="tab"][aria-selected="true"]')?.focus({ preventScroll: true }) }; if (livre) { v.classList.add('sai'); setTimeout(fim, calmo() ? 10 : 300) } else { SIS.fechar(J, fim); SIS.inerte(true) } };
    const tecla = e => {
      if (!v.isConnected) { document.removeEventListener('keydown', tecla, true); return }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (e.repeat) return; (J._esc || fecha)(); return }
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); return }   // Enter segurado não gasta nada
      if (e.key !== 'Tab') { e.stopPropagation(); return }   // a cena em pixel não anda por baixo
      const f = [...J.querySelectorAll('button:not(:disabled),a[href]')].filter(x => x.offsetWidth); if (!f.length) { e.preventDefault(); return }
      const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1 || i < 0) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus() }
    };
    document.addEventListener('keydown', tecla, true); solta = SIS.camada(aoVoltar);
    J.querySelectorAll('[data-fecha]').forEach(b => b.onclick = fecha);
    setTimeout(() => { if (!fechou && !J.contains(document.activeElement)) (J.querySelector('[data-foco]') || J).focus({ preventScroll: true }) }, 60);
    return { v, J, fecha };
  }

  // com o pedido a caminho, a janela espera a resposta (nada de "Agora não" que não cancela)
  const presa = (J, on) => { J.querySelectorAll('[data-fecha]').forEach(b => b.disabled = on); J._esc = on ? () => {} : null; J.setAttribute('aria-busy', on) };

  /* ---------- "Como funciona" (texto literal do dono, CASA-CONFECCAO-dono.md) ---------- */
  const tab = (a, b, L) => `<table><thead><tr><th scope="col">${a}</th><th scope="col">${b}</th></tr></thead><tbody>${L.map(l => `<tr><td>${l[0]}</td><td>${l[1]}</td></tr>`).join('')}</tbody></table>`;
  const COMO = [
    ['Confecção de Cartas', '<p>Bem-vindo à Confecção de Cartas! Aqui, você pode sacrificar cartas para tentar obter outras de raridades superiores ou descobrir combinações especiais capazes de produzir resultados específicos. Entretanto, nem toda tentativa será bem-sucedida. Prepare seus materiais, reserve um pouco de Tempo e torça para que a sorte esteja ao seu lado!</p>'],
    ['Fabricação por raridade', '<p>A maneira mais comum de fabricar cartas consiste em utilizar várias cartas de uma mesma raridade para tentar obter uma carta da categoria imediatamente superior.</p>' + tab('Carta desejada', 'Materiais necessários', [['Incomum', '5 cartas Comuns'], ['Rara', '10 cartas Incomuns'], ['Ultrarrara', '15 cartas Raras'], ['Lendária', '20 cartas Ultra-Raras']])],
    ['Fabricação por raridade', '<p>Ao iniciar uma fabricação, você deve pagar o custo em <b>Tempo</b> e aguardar o período de conclusão. Se tudo der certo, receberá uma carta aleatória da raridade desejada. Você não pode escolher qual carta será obtida: o resultado depende da sorte!</p>'],
    ['Chance de sucesso', '<p>Toda fabricação possui uma chance de falhar. Se isso acontecer, você não receberá uma nova carta, e metade das cartas sacrificadas será perdida; a outra metade volta para você. A tentativa seguinte para a mesma raridade ganha 10 pontos de chance.</p><p>A boa notícia é que você pode aprimorar sua mesa de confecção para aumentar suas chances de sucesso.</p>'],
    ['Chance de sucesso', () => tab('Nível da mesa', 'Chance de sucesso', CASA.CHANCE.map((c, i) => [`Nível ${i + 1}`, `${c}%`])) + '<p>A chance de sucesso depende do nível da sua mesa no início da tentativa. Melhorá-la não garante resultados, mas torna suas próximas fabricações menos arriscadas.</p>'],
    ['Combinações especiais', '<p>Nem toda fabricação precisa seguir a progressão tradicional de raridades! Algumas cartas podem ser obtidas por meio de <b>combinações exatas</b>, nas quais determinados materiais, quando reunidos, produzem uma carta específica.</p><p>Pense nisso como uma receita: assim como a mistura de azul e vermelho pode resultar em roxo, certas cartas podem formar uma combinação capaz de produzir um resultado predeterminado.</p>'],
    ['Combinações especiais', '<p>Essas receitas possuem regras próprias:</p><p><b>Combinações exatas:</b> você precisa utilizar exatamente as cartas exigidas pela receita, sem adicionar materiais extras.</p><p><b>Sem sacrifício adicional:</b> as cartas que fazem parte da combinação já são os únicos materiais necessários. Não é preciso oferecer mais cartas além das presentes na receita como sacrifício.</p>'],
    ['Combinações especiais', '<p><b>Custo em Tempo:</b> mesmo conhecendo a receita, você ainda precisa pagar o custo em Tempo para tentar realizá-la.</p><p><b>Possibilidade de falha:</b> as combinações especiais também estão sujeitas à chance de falha da sua mesa de confecção.</p><p><b>Resultado específico:</b> se a tentativa for bem-sucedida, você recebe a carta definida pela combinação, em vez de uma carta aleatória da mesma raridade.</p>'],
    ['Livro de Receitas', '<p>Toda combinação especial descoberta fica registrada no <b>Livro de Receitas</b>, um catálogo de receitas conhecidas que ajuda você a revisitar descobertas anteriores.</p><p>Entretanto, o conhecimento registrado nesse livro é limitado. Você só poderá consultar receitas descobertas por você ou por outros membros da sua própria <b>Corporação</b>.</p>'],
    ['Livro de Receitas', '<p>Isso significa que, ao entrar em uma <b>Corporação</b>, você poderá ter acesso às descobertas de seus companheiros, ampliando as possibilidades de fabricação. Receitas descobertas por jogadores de outras <b>Corporações</b> não aparecerão no seu livro.</p><p>O <b>Livro de Receitas</b> não revela automaticamente todas as combinações existentes no mundo. Para conhecer novas receitas, você precisará descobri-las por conta própria ou contar com as descobertas dos membros da sua <b>Corporação</b>.</p>'],
    ['Aprimore sua mesa', '<p>Sua mesa de confecção pode ser aprimorada para aumentar a chance de sucesso e desbloquear espaços adicionais de fabricação. Com mais espaços, você poderá manter várias tentativas em andamento ao mesmo tempo, sem precisar esperar que uma termine para iniciar outra.</p><p>Lembre-se de que cada fabricação possui seu próprio custo em Tempo e período de espera. Planeje seus recursos com cuidado!</p>'],
    ['Histórico de fabricação', '<p>Todas as suas tentativas ficam registradas em um histórico pessoal. Você poderá consultar os materiais utilizados, a carta desejada, o resultado da tentativa e a recompensa obtida, quando houver.</p><p>Assim, mesmo quando a sorte não estiver do seu lado, você poderá acompanhar suas experiências e planejar suas próximas fabricações.</p><p class="fecho">Reúna suas cartas, descubra novas receitas e aprimore sua mesa. Afinal, uma carta extraordinária pode estar a apenas uma combinação de distância!</p>'],
  ];
  function comoFunciona() {
    let k = Math.min(COMO.length - 1, +(q.get('como') || 0));
    const { J } = janela(`<header class="of-jt"><small>Como funciona</small><h2 id="cmT"></h2></header><div class="cm-txt" id="cmX" aria-live="polite"></div>
<div class="cm-pe"><button type="button" class="seta" id="cmA" aria-label="Página anterior">${ICONE.voltar}</button><p><b id="cmN"></b> / ${COMO.length}</p><button type="button" class="seta" id="cmP" aria-label="Próxima página" data-foco>${ICONE.seta}</button></div>
<div class="botoes"><button type="button" class="bt" data-fecha><span>Fechar</span></button></div>`, { cls: 'de-como', rot: 'Como funciona a Confecção' });
    const X = J.querySelector('#cmX');
    const pinta = d => { J.querySelector('#cmT').textContent = COMO[k][0]; X.innerHTML = typeof COMO[k][1] === 'function' ? COMO[k][1]() : COMO[k][1]; J.querySelector('#cmN').textContent = k + 1; J.querySelector('#cmA').setAttribute('aria-disabled', !k); J.querySelector('#cmP').setAttribute('aria-disabled', k === COMO.length - 1); if (d && !calmo()) X.animate([{ opacity: 0, transform: `translateX(${d * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.2,1)' }) };
    const vai = d => { if (k + d < 0 || k + d >= COMO.length) return; k += d; SOM.tocar('troca', .5); pinta(d) };
    J.querySelector('#cmA').onclick = () => vai(-1); J.querySelector('#cmP').onclick = () => vai(1); arrasta(J, vai, () => X); pinta(0);
  }
  /* arrastar para o lado troca de página (sempre existe um botão que faz o mesmo) */
  function arrasta(el, vai, quem = () => el) {
    let x = null, y = 0, m = null; el.style.touchAction = 'pan-y';
    const solta = () => { if (m) { m.style.transition = 'transform .2s cubic-bezier(.2,.9,.2,1)'; m.style.transform = ''; const o = m; setTimeout(() => { o.style.transition = '' }, 220) } x = null; m = null };
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; x = e.clientX; y = e.clientY });
    el.addEventListener('pointermove', e => { if (x === null || calmo()) return; const dx = e.clientX - x, dy = e.clientY - y; if (!m && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.6) m = quem(); if (m) m.style.transform = `translateX(${(dx * .4).toFixed(1)}px)` });
    el.addEventListener('pointerup', e => { if (x === null) return; const dx = e.clientX - x, dy = e.clientY - y; solta(); if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) vai(dx < 0 ? 1 : -1) }); el.addEventListener('pointercancel', solta);
  }
  const pager = (id, rot) => `<div class="of-pag" id="${id}"><button type="button" class="seta" data-d="-1" aria-label="${rot} anterior">${ICONE.voltar}</button><p aria-live="polite"></p><button type="button" class="seta" data-d="1" aria-label="${rot} seguinte">${ICONE.seta}</button></div>`;
  function pintaPager(P, k, n) { P.hidden = n < 2; poeTx(P.querySelector('p'), `<span class="so-leitor">Página </span><b>${k + 1}</b> / ${n}`); P.firstElementChild.setAttribute('aria-disabled', k === 0); P.lastElementChild.setAttribute('aria-disabled', k >= n - 1) }

  const ABAS = [['confeccao', 'Confecção'], ['pacotes', 'Pacotes'], ['livro', 'Receitas'], ['historico', 'Histórico']];
  let banco = null, avisadas = null;   // a bancada continua como estava ao trocar de aba; fabricações já avisadas
  const titulo = t => { const f = () => { const e = document.querySelector('#tituloN'); if (e && e.offsetParent !== null && document.querySelector('.t-oficina') && !document.body.classList.contains('com-oficina')) e.textContent = t }; f(); requestAnimationFrame(f) };
  const TIT = { confeccao: 'A bancada', pacotes: 'O baú', livro: 'O livro de receitas', historico: 'O gaveteiro' };
  let pede = {};   // { aba, pacote, materiais }: o que a próxima abertura mostra

  /* a porta: trancada, abrindo ou com erro; a planta usa a mesma */
  function porta(el, { voltar = null, refaz } = {}) {
    const e = CASA.trancada ? 'trancada' : CASA.estado, tinha = el.contains(document.activeElement), h1 = el.querySelector('h1'), foca = () => tinha && h1 && h1.focus({ preventScroll: true }); el.classList.remove('ce-tranca'); if (e === 'trancada' && window.CER) { CER.trancado(el, 'casa', { motivo: CASA.MOTIVO, voltar }); return foca() }
    const [k, tx] = e === 'carregando' ? ['Abrindo a porta…', ''] : e === 'erro' ? ['A porta não abriu', CASA.erro || 'Não foi possível abrir a Casa agora.'] : ['Porta trancada', CASA.MOTIVO];
    el.innerHTML = `<section class="sis-janela of-tranca ${e}" aria-labelledby="ofTr">${LUZ}<i class="of-cad" aria-hidden="true"></i><p class="k" ${e === 'erro' ? 'role="alert"' : e === 'carregando' ? 'role="status"' : ''}>${k}</p><h2 id="ofTr" tabindex="-1">Casa</h2><div class="sis-div" aria-hidden="true"></div>${tx ? `<p>${tx}</p>` : ''}${voltar || e === 'erro' ? `<div class="botoes">${voltar ? '<button type="button" class="bt" id="ptV"><span>Voltar</span></button>' : ''}${e === 'erro' ? '<button type="button" class="bt sim" id="ptR"><span>Tentar de novo</span></button>' : ''}</div>` : ''}</section>`;
    if (h1) el.prepend(h1); foca();
    const V = el.querySelector('#ptV'), R = el.querySelector('#ptR'); if (V) { V.onclick = voltar; setTimeout(() => V.focus(), 60) }
    if (R) R.onclick = () => { SOM.tocar('toque'); CASA.carrega(); refaz(); el.querySelector('#ofTr')?.focus({ preventScroll: true }) };
  }

  function montar(el, { pixel = false, fecha, veio = false } = {}) {
    let aba = pede.aba || q.get('aba') || 'confeccao', solta = null, vivo = true; banco = null; avisadas = null;
    if (!ABAS.some(a => a[0] === aba)) aba = 'confeccao';
    let fundo = null;
    if (!pixel) { fundo = document.createElement('div'); fundo.className = 'of-fundo'; fundo.innerHTML = '<i></i>'; document.querySelector('.fundo')?.append(fundo) }
    if (CASA.trancada || CASA.estado) {
      // a porta abre quando o servidor responde; a tela que saiu no meio não volta
      let limpa = () => fundo && fundo.remove(), saiu = false; const refaz = () => { if (saiu) return; const foco = el.contains(document.activeElement); limpa(); limpa = montar(el, { pixel, fecha, veio: true }) || (() => {}); if (foco) el.querySelector('[role="tab"][aria-selected="true"],#ptR,#ofTr')?.focus({ preventScroll: true }) };
      if (CASA.estado !== 'erro' && !(veio && CASA.trancada)) CASA.carrega().then(refaz);   // trancada: pergunta uma vez por visita, não sem parar
      porta(el, { voltar: pixel ? fecha : null, refaz }); titulo('A porta'); return () => { saiu = true; limpa() };
    }
    if (CASA.velha) CASA.carrega();   // mostra o que já sabe e confere por trás
    el.innerHTML = `<div class="of-topo">${pixel ? `<button type="button" class="of-volta" id="ofVolta" aria-label="Voltar para a oficina">${ICONE.voltar}<span>Oficina</span></button>` : `<a class="of-volta" href="#casa" aria-label="Voltar para a planta da Casa">${ICONE.voltar}<span>Planta</span></a>`}
<div class="of-abas" role="tablist" aria-label="A oficina">${ABAS.map(([k, n]) => `<button type="button" role="tab" id="ofA-${k}" data-k="${k}" aria-controls="ofP"><span>${n}</span><b hidden></b></button>`).join('')}</div>
<button type="button" class="of-como" id="ofComo" aria-label="Como funciona a Confecção"><i aria-hidden="true">?</i><span>Como funciona</span></button></div>
<div class="of-painel" id="ofP" role="tabpanel"></div><p class="so-leitor" id="ofVoz" aria-live="polite"></p>`;
    const P = el.querySelector('#ofP'), abas = [...el.querySelectorAll('.of-abas button')];
    const diz = t => { const v = el.querySelector('#ofVoz'); v.textContent = ''; setTimeout(() => { v.textContent = t }, 40) };
    const conta = () => {
      const jaP = CASA.E.andamento.filter(t => t.prontaEm <= Date.now()).map(t => t.id); if (!avisadas) avisadas = new Set(jaP); else for (const id of jaP) if (!avisadas.has(id)) { avisadas.add(id); SOM.tocar('aviso', .7); diz('Uma fabricação está pronta.') }
      const n = { confeccao: CASA.E.andamento.length, pacotes: Object.values(CASA.E.pacotes).reduce((s, x) => s + x, 0) }, pr = CASA.E.andamento.some(t => t.prontaEm <= Date.now());
      abas.forEach(a => { const b = a.querySelector('b'), v = n[a.dataset.k]; b.hidden = !v; b.textContent = a.dataset.k === 'confeccao' && pr ? '!' : v || ''; b.classList.toggle('pronto', a.dataset.k === 'confeccao' && pr); a.setAttribute('aria-label', a.firstElementChild.textContent + (v ? a.dataset.k === 'confeccao' ? `, ${v} em andamento${pr ? ', uma pronta' : ''}` : `, ${pl(v, 'pacote', 'pacotes')}` : '')) });
    };
    const ctx = { el, P, diz, conta, vai: (k, o = {}) => { pede = o; troca(k, true) } };
    function troca(k, foco) {
      const ia = ABAS.findIndex(a => a[0] === aba), ib = ABAS.findIndex(a => a[0] === k); aba = k; solta && solta(); solta = null;
      abas.forEach(a => { const on = a.dataset.k === k; a.setAttribute('aria-selected', on); a.tabIndex = on ? 0 : -1 });
      P.className = 'of-painel p-' + k; P.setAttribute('aria-labelledby', 'ofA-' + k); solta = TELAS[k](ctx) || null; pede = {}; conta(); titulo(TIT[k])
      if (ia !== ib && !calmo() && !foto) P.animate([{ opacity: 0, transform: `translateX(${ib > ia ? 34 : -34}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.2,1)' });
      if (foco) abas[ib].focus({ preventScroll: true });
    }
    abas.forEach((a, i) => { a.onclick = () => { if (a.dataset.k === aba) return; SOM.tocar('troca', .6); troca(a.dataset.k) }; a.onkeydown = e => { const n = { ArrowRight: (i + 1) % 4, ArrowLeft: (i + 3) % 4, Home: 0, End: 3 }[e.key]; if (n === undefined) return; e.preventDefault(); e.stopPropagation(); SOM.tocar('troca', .6); troca(abas[n].dataset.k, true) } });
    el.querySelector('#ofComo').onclick = comoFunciona;
    el.querySelector('#ofVolta')?.addEventListener('click', () => fecha && fecha());
    troca(aba);
    const pedem = () => { if (vivo && ABAS.some(a => a[0] === pede.aba)) troca(pede.aba, true) }; document.addEventListener('pedido', pedem);   // veio de uma janela ao lado com a Oficina já aberta
    const tic = setInterval(() => { if (vivo && !document.hidden) conta() }, 1000);
    /* o jogo mudou por baixo (uma carta chegou, a mesa andou): repinta a aba, nunca com uma janela aberta nem no meio da prensa */
    const como = () => JSON.stringify([CASA.nivel(), CASA.E.cartas, CASA.E.pacotes, CASA.E.livro.length, CASA.E.historico.length, CASA.E.andamento.map(t => t.id)]); let visto = como(), espera = 0;
    const novo = () => { clearTimeout(espera); if (!vivo || CASA.estado) return; const c = como(); if (c === visto) return; if (document.querySelector('.of-veu') || solta && solta.ocupada && solta.ocupada()) { espera = setTimeout(novo, 400); return } visto = c; if (solta && solta.nova) solta.nova(); else { const f = CD.chave(document.activeElement); solta && solta(); solta = TELAS[aba](ctx) || null; if (f && document.activeElement === document.body) P.querySelector(f)?.focus({ preventScroll: true }) } conta() };
    document.addEventListener('casa', novo); document.addEventListener('ponte', novo);
    if (q.has('como')) comoFunciona();
    return () => { vivo = false; document.removeEventListener('pedido', pedem); document.removeEventListener('casa', novo); document.removeEventListener('ponte', novo); clearTimeout(espera); clearInterval(tic); solta && solta(); fundo && fundo.remove() };
  }

  /* ================================================== Confecção ================================================== */
  const TELAS = {};
  TELAS.confeccao = ({ el, P, diz, conta, vai }) => {
    const cel = matchMedia('(max-width:760px)'), baixo = matchMedia('(max-width:760px) and (max-height:720px)'), RECEITA = CASA.RECEITA;   // no celular baixo o texto encurta (a confirmação diz tudo) e a bancada respira
    let modo, sel = [], pag = 0, ocupada = false, avisos = '', vivo = true, pulo = null; const porAlvo = banco?.porAlvo || {}; let saiu = [null, 0];
    // abre no que dá para fazer: a maior raridade com cartas suficientes
    modo = q.get('alvo') || [...ALVOS].reverse().find(r => CASA.tem(RECEITA[r].de) >= RECEITA[r].qtd) || 'incomum';
    if (banco && !pede.materiais) { modo = banco.modo; pag = banco.pag; const tem = { ...CASA.E.cartas }; sel = banco.sel.filter(id => tem[id]-- > 0) }
    if (banco && pede.materiais) porAlvo[banco.modo] = banco.sel;
    if (pede.materiais) { modo = 'combinacao'; const tem = { ...CASA.E.cartas }; pede.materiais.forEach(id => { if (tem[id] > 0) { tem[id]--; sel.push(id) } }); if (sel.length < pede.materiais.length) avisos = `Faltam ${pl(pede.materiais.length - sel.length, 'carta', 'cartas')} desta receita.` }
    P.innerHTML = `
<section class="of-banca sis-janela" aria-label="Bancada">${LUZ}
  <div class="of-mesa"><button type="button" class="nv" id="ofNv" aria-haspopup="dialog"></button><ul class="esp" id="ofEsp" aria-label="Espaços da mesa"></ul></div>
  <div class="of-alvos" role="radiogroup" aria-label="Carta desejada">${[...ALVOS, 'combinacao'].map(r => `<button type="button" role="radio" data-r="${r}" class="r-${COR[r] || 'comum'}"></button>`).join('')}</div>
  <div class="of-bancada" id="ofB"><i class="barra-g" aria-hidden="true"></i><ol class="bercos" id="ofS" aria-label="Cartas na bancada"></ol><div class="of-prensa" id="ofPr" aria-hidden="true">${PRENSA}<span class="of-boca" id="ofBoca"></span><i class="frestas"></i></div></div>
  <div class="of-pe"><dl class="of-custo" id="ofCusto"></dl><button type="button" class="bt sim" id="ofLeva"><span></span></button></div>
</section>
<section class="of-cartas sis-janela" aria-labelledby="ofCT">${LUZ}
  <header class="cab"><h2 id="ofCT">Suas cartas</h2></header>
  <div class="of-lin"><p id="ofConta"></p><button type="button" class="of-lk" id="ofAuto">Escolher para mim</button><button type="button" class="of-lk" id="ofLimpa">Limpar</button></div>
  <ul class="of-grade" id="ofG"></ul>${pager('ofPg', 'Página')}
  <p class="of-av" id="ofAv" role="status"></p>
</section>`;
    const $ = s => P.querySelector(s), n = id => sel.filter(x => x === id).length;
    const regra = () => RECEITA[modo], limite = () => modo === 'combinacao' ? CASA.REGRAS.maxCombina : regra().qtd;
    const conhecida = () => modo === 'combinacao' && sel.length > 1 ? CASA.E.livro.find(r => CASA.chave(r.materiais) === CASA.chave(sel)) : null;
    const custo = () => { if (modo !== 'combinacao') return CASA.REGRAS.raridade[modo]; const c = conhecida(); return c ? [c.minutos, c.espera] : CASA.REGRAS.experimento };
    const minhas = () => CASA.C.filter(c => CASA.E.cartas[c.id] && (modo === 'combinacao' || c.r === regra().de));

    function mesa() {
      const m = CASA.nivel(), A = CASA.E.andamento;
      $('#ofNv').innerHTML = `<small>Mesa</small><b>Nível ${m.nivel}</b><i>${m.proximo ? 'Aprimorar' : 'Máximo'}</i>`; $('#ofNv').setAttribute('aria-label', `Mesa de confecção, nível ${m.nivel}. ${m.proximo ? 'Aprimorar' : 'Nível máximo'}`);
      $('#ofEsp').innerHTML = Array.from({ length: m.espacos }, (_, k) => { const t = A[k]; return t ? `<li><button type="button" class="ocup r-${revelada(t) && COR[t.alvo] || 'comum'}" data-t="${t.id}"><span class="mv">${verso(revelada(t) ? t.alvo : 'comum')}</span><span class="tx"><small>${t.modo === 'raridade' ? RN[t.alvo] : 'Combinação'}</small><b></b></span><i class="bar"><u></u></i></button></li>` : '<li><span class="livre"><span class="mv"></span><span class="tx"><small>Espaço</small><b>Livre</b></span></span></li>' }).join('');
      $('#ofEsp').querySelectorAll('.ocup').forEach(b => b.onclick = () => { if (ocupada) return; const t = CASA.E.andamento.find(x => x.id === b.dataset.t); if (!t) return; t.prontaEm <= Date.now() ? resultado(t) : andamento(t) });
      relogio();
    }
    function relogio() {
      $('#ofEsp').querySelectorAll('.ocup').forEach(b => { const t = CASA.E.andamento.find(x => x.id === b.dataset.t); if (!t) return; const f = Math.max(0, t.prontaEm - Date.now()), pr = !f, tx = pr ? 'Pronta' : resta(f); const alvo = b.querySelector('.tx b'); if (alvo.textContent !== tx) alvo.textContent = tx;
        b.querySelector('u').style.transform = `scaleX(${(1 - f / Math.max(1, t.prontaEm - t.criadaEm)).toFixed(3)})`; if (pr && !b.classList.contains('pronta')) { b.classList.add('pronta'); }
        b.setAttribute('aria-label', `${t.modo === 'raridade' ? 'Uma carta ' + RN[t.alvo] : 'Combinação'}: ${pr ? 'pronta. Abrir a prensa' : 'faltam ' + CASA.fmt(Math.ceil(f / 60000))}`) });
    }
    const resta = f => { const h = Math.floor(f / 36e5), m = Math.floor(f % 36e5 / 6e4), s = Math.floor(f % 6e4 / 1e3); return `${h ? h + ':' : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(s).padStart(2, '0')}` };
    const revelada = t => t.modo === 'raridade' || (t.modo === 'receita' && CASA.E.livro.some(r => CASA.chave(r.materiais) === CASA.chave(t.materiais)));   // receita ainda desconhecida não se entrega na espera
    function andamento(t) { janela(`<header class="of-jt"><small>Em andamento</small><h2>${t.modo === 'raridade' ? 'Uma carta ' + RN[t.alvo] : 'Combinação'}</h2></header>${pilha(t.materiais)}<dl class="of-dl"><div><dt>Cartas</dt><dd>${t.materiais.length}</dd></div>${revelada(t) ? `<div><dt>Chance</dt><dd>${t.chance}%</dd></div>` : ''}<div><dt>Falta</dt><dd>${CASA.fmt(Math.ceil((t.prontaEm - Date.now()) / 6e4))}</dd></div></dl><div class="botoes"><button type="button" class="bt" data-fecha data-foco><span>Fechar</span></button></div>`, { rot: 'Fabricação em andamento' }) }
    const pilha = ids => `<ul class="of-pilha">${agrupa(ids).map(([id, k]) => `<li>${mini(id)}<b aria-hidden="true">×${k}</b><span>${esp(nome(id))}<i class="so-leitor">, ${pl(k, 'carta', 'cartas')}</i></span></li>`).join('')}</ul>`;

    function alvos() {
      P.querySelectorAll('.of-alvos button').forEach(b => { const r = b.dataset.r, on = r === modo; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1;
        if (r === 'combinacao') { b.innerHTML = '<b>Combinação</b><small>Receitas exatas</small>'; return }
        const R = RECEITA[r], t = CASA.tem(R.de); b.classList.toggle('da', t >= R.qtd); b.innerHTML = `<b>${RN[r]}</b><small><i>${t}</i>/${R.qtd} <em>${RP[R.de]}</em></small>`; b.setAttribute('aria-label', `${RN[r]}: pede ${R.qtd} cartas ${RP[R.de]}, você tem ${t}`) });
      $('#ofBoca').innerHTML = verso(modo === 'combinacao' ? (conhecida() ? rar(conhecida().resultado) : 'comum') : modo, modo === 'combinacao' && !conhecida() ? 'misterio' : '');
      $('#ofPr').className = 'of-prensa r-' + (modo === 'combinacao' ? (conhecida() ? COR[rar(conhecida().resultado)] : 'comum') : COR[modo]);
    }
    /* os berços: dois arcos de cada lado da prensa; com número ímpar, um embaixo */
    function arruma() {
      const B = $('#ofB'), w = B.clientWidth, h = B.clientHeight, N = modo === 'combinacao' ? Math.min(limite(), Math.max(6, sel.length + (sel.length < 20 ? 1 : 0) + (sel.length + 1) % 2)) : limite(); if (!w || !h) return N;
      // a prensa tem sempre o mesmo tamanho; as cartas fazem um U em volta dela: dois lados e uma fileira embaixo
      const base = N % 2 ? 3 : 2, lado = (N - base) / 2, cols = lado <= 4 ? 1 : 2, por = Math.ceil(lado / cols), ph = Math.min(h * .77, w * .56), pw = ph * .667, meia = (w - pw) / 2, rod = Math.min(112, h * .21), alto = h - 4;
      // bancada baixa e larga (celular em pé): a prensa ocupa a altura toda e as cartas ficam em fileiras retas dos dois lados
      if (h < 210 && w > h * 1.7) {
        const PH = h - 2, PW = PH * .667, M = (w - PW) / 2 - 8, meio = Math.ceil(N / 2); let m = [0, 1, meio];
        for (let f = 1; f <= 3; f++) { const c = Math.ceil(meio / f), a = Math.min((h - 6) / f - 5, (M - 4 * (c - 1)) / c * 1.42); if (a > m[0]) m = [a, f, c] }
        const [CH, F, CO] = m, CW = CH * .7, P = []; for (const s of [-1, 1]) for (let i = 0, q = s < 0 ? meio : N - meio; i < q; i++) { const f = Math.floor(i / CO), nf = Math.min(CO, q - f * CO), c = i % CO; P.push([w / 2 + s * (PW / 2 + 6 + M / 2) + (c - (nf - 1) / 2) * (CW + Math.min(9, (M - CO * CW) / CO)), h / 2 + (f - (Math.ceil(q / CO) - 1) / 2) * (CH + 5), 0]) }
        return assenta(P, PW, PH, CW, CH);
      }
      const ch = Math.max(14, Math.min(rod, alto / por - 6, (meia - 6) / cols * 1.32)), cw = ch * .7, pos = [];
      for (const s of [-1, 1]) for (let c = 0; c < cols; c++) { const nn = c === 0 ? por : lado - por; for (let i = 0; i < nn; i++) { const u = nn < 2 ? 0 : i / (nn - 1) * 2 - 1, passo = Math.min(ch + 12, (alto - ch) / Math.max(1, por - 1)), dy = u * (nn - 1) * passo / 2, curva = (1 - Math.abs(u) ** 1.7) * Math.min(12, meia * .06), vao = Math.min(34, Math.max(4, (meia - cols * cw) / (cols + 1))); pos.push([w / 2 + s * Math.min(w / 2 - cw / 2 - 3, pw / 2 + vao + cw / 2 + c * (cw + vao) + curva - 4), h / 2 + dy, s * u * 5]) } }
      for (let i = 0, eb = Math.min(cw + 9, (pw * 1.02) / Math.max(1, base - 1)); i < base; i++) { const u = i - (base - 1) / 2; pos.push([w / 2 + u * eb, h - ch / 2 - 4 - Math.abs(u) * 2, u * 1.5]) }
      return assenta(pos, pw, ph, cw, ch);
      function assenta(pos, pw, ph, cw, ch) {
      pos.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      B.style.setProperty('--pw', pw + 'px'); B.style.setProperty('--ph', ph + 'px'); B.style.setProperty('--cw', cw.toFixed(1) + 'px'); B.style.setProperty('--ch', ch.toFixed(1) + 'px'); 
      const S = $('#ofS'); if (S.children.length !== N) S.innerHTML = '<li></li>'.repeat(N);
      [...S.children].forEach((li, k) => { const [x, y, r] = pos[k] || [w / 2, h / 2, 0]; li.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--r:${r.toFixed(1)}deg` });
      return N;
      }
    }
    function bercos() { const N = arruma(), S = $('#ofS'); [...S.children].forEach((li, k) => { const id = sel[k]; if ((li.dataset.id || '') === (id || '')) return; li.dataset.id = id || ''; li.className = id ? 'cheio' : ''; li.innerHTML = id ? mini(id) : '' }); S.setAttribute('aria-label', sel.length ? `Na bancada: ${lista(sel)}` : `Bancada vazia, ${N} lugares`) }
    function grade(dir) {
      const L = minhas(), G = $('#ofG'), cols = cel.matches ? 4 : L.length <= 4 ? 2 : 3, lin = cel.matches ? 1 : cols, pp = cols * lin, np = Math.max(1, Math.ceil(L.length / pp)); pag = Math.min(pag, np - 1);
      const cheio = sel.length >= limite(); G.style.setProperty('--c', cols); if (!cel.matches) G.style.setProperty('--ih', Math.max(70, Math.min((G.clientWidth / cols - 12) * 1.3, (G.clientHeight - 10) / lin - 80)) + 'px');
      G.innerHTML = L.length ? L.slice(pag * pp, pag * pp + pp).map(c => { const k = n(c.id), t = CASA.E.cartas[c.id]; return `<li class="tj r-${COR[c.r]}${k ? ' on' : ''}${k >= t ? ' toda' : cheio ? ' fim' : ''}" data-id="${c.id}"><button type="button" class="mais" aria-disabled="${k >= t || cheio}" aria-label="Pôr ${esp(nome(c.id))} na bancada. ${k} de ${t} escolhidas"><span class="im"><img src="${MINI(c.id)}" alt="" decoding="async"></span><span class="nm">${esp(nome(c.id))}</span><span class="nc">${esp(curto(c.id))}</span><span class="qt"><b>${k}</b>/${t}</span></button>${k ? `<button type="button" class="menos" aria-label="Tirar ${esp(nome(c.id))} da bancada"><i></i></button>` : ''}</li>` }).join('') : `<li class="nada">${modo === 'combinacao' ? 'Você não tem cartas.' : `Você não tem cartas ${RP[regra().de]}.`}</li>`;
      pintaPager($('#ofPg'), pag, np); if (dir && !calmo()) G.animate([{ opacity: .2, transform: `translateX(${dir === 'f' ? 0 : dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.2,1)' });
    }
    function pe() {
      const [m, e] = custo(), M = CASA.nivel(), lot = CASA.E.andamento.length >= M.espacos, falta = modo === 'combinacao' ? Math.max(0, 2 - sel.length) : regra().qtd - sel.length, tempo = CASA.cabe(m), c = conhecida();
      $('#ofCusto').innerHTML = `<div class="${tempo ? '' : 'sem'}"><dt>Tempo</dt><dd>${CASA.fmt(m)}</dd></div><div><dt>Espera</dt><dd>${CASA.fmt(e)}</dd></div><div><dt>Chance</dt><dd>${M.chance}%${M.chance === CASA.CHANCE[M.nivel - 1] ? '' : `<small class="of-rito">${M.chance > CASA.CHANCE[M.nivel - 1] ? 'com Bênção' : 'com Maldição'}</small>`}</dd></div>`;
      const b = $('#ofLeva'); b.firstElementChild.textContent = lot ? 'Mesa ocupada' : 'Levar à mesa'; b.setAttribute('aria-disabled', !!(lot || falta || !tempo)); b.dataset.pq = lot ? CASA.E.andamento.some(t => t.prontaEm <= Date.now()) ? 'Uma fabricação está pronta. Abra a prensa no espaço da mesa para liberar o lugar.' : (M.espacos === 1 ? 'Sua mesa já está ocupada. Espere a fabricação terminar ou aprimore a mesa.' : `Todos os ${M.espacos} espaços da mesa estão ocupados.`) : falta ? (modo === 'combinacao' ? 'Uma combinação precisa de pelo menos duas cartas.' : `Faltam ${falta} ${falta === 1 ? 'carta' : 'cartas'} na bancada.`) : tempo ? '' : CASA.RESERVA;
      poeTx($('#ofConta'), `<b>${sel.length}</b>${modo === 'combinacao' ? ' na bancada, até 20' : `/${regra().qtd} na bancada`}`); $('#ofAuto').hidden = modo === 'combinacao' || !minhas().length; $('#ofAuto').setAttribute('aria-disabled', sel.length >= limite()); $('#ofLimpa').setAttribute('aria-disabled', !sel.length); banco = { modo, sel: [...sel], pag, porAlvo };
      poeTx($('#ofAv'), avisos ? avisos : c ? `Receita do seu livro: vira <b>${esp(nome(c.resultado))}</b>.` : modo === 'combinacao' ? (sel.length < 2 ? 'Escolha exatamente as cartas da receita, sem nada a mais.' : baixo.matches ? 'Se não for receita nenhuma, só o Tempo é gasto e as cartas voltam.' : 'Se a combinação não for receita nenhuma, o Tempo é gasto e as cartas voltam para você. Se for uma receita que você ainda não conhece, o custo e a espera são os dela.') : CASA.tem(regra().de) < regra().qtd ? `Você tem ${CASA.tem(regra().de)} de ${regra().qtd} cartas ${RP[regra().de]}.` : 'Se der certo, sai uma carta aleatória da raridade desejada.');
      $('#ofB').classList.toggle('completa', !falta);
    }
    const tudo = dir => { alvos(); bercos(); grade(dir); pe() };
    const naTela = id => P.querySelector(`.tj[data-id="${id}"] .im`);
    function voa(de, li, atraso = 0) { if (calmo() || foto || !de || !li) return; const a = de.getBoundingClientRect(), m = li.firstElementChild; if (!m || !a.width) return; const b = li.getBoundingClientRect(); m.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${(a.height / b.height).toFixed(2)})`, opacity: .9 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: atraso, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' }) }
    /* quem já estava na bancada desliza para o novo lugar; quem sai volta voando para a sua pilha */
    const onde = () => [...$('#ofS').children].map(l => l.getBoundingClientRect());
    function desliza(antes, de = k => k) { if (calmo() || foto) return; [...$('#ofS').children].forEach((li, k) => { const m = li.firstElementChild, a = antes[de(k)]; if (!m || !a) return; const b = li.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) > 2) m.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.9,.2,1)' }) }) }
    function volta(id, a, atraso = 0) { if (calmo() || foto || !a) return; const b = (naTela(id) || $('#ofG')).getBoundingClientRect(), g = document.createElement('div'); g.className = 'of-fant'; g.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; g.innerHTML = mini(id); document.body.append(g); g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.8)`, opacity: .15 }], { duration: 200, delay: atraso, fill: 'forwards', easing: 'cubic-bezier(.3,0,.3,1)' }).finished.finally(() => g.remove()) }
    function poe(id) { const t = CASA.E.cartas[id] || 0; avisos = ''; if (sel.length >= limite() || n(id) >= t) { SOM.tocar('erro', .35); avisos = sel.length >= limite() ? 'A bancada está completa.' : `Você só tem ${pl(t, 'cópia', 'cópias')}.`; pe(); return } sel.push(id); SOM.tocar('seleciona', .5, 1 + sel.length * .015); const o = naTela(id)?.getBoundingClientRect(), antes = onde(); alvos(); bercos(); desliza(antes, k => k < sel.length - 1 ? k : -1); voa(o && { getBoundingClientRect: () => o }, $('#ofS').children[sel.length - 1]); marca(); pe() }
    function tira(id, k = sel.lastIndexOf(id)) { if (k < 0) return; const antes = onde(); volta(id, antes[k]); sel.splice(k, 1); avisos = ''; SOM.tocar('passa', .5); alvos(); bercos(); desliza(antes, i => i < k ? i : i + 1); marca(); pe() }
    /* pôr e tirar só mexem no que mudou: a carta sob o dedo não é recriada */
    function marca() { const cheio = sel.length >= limite(); $('#ofG').querySelectorAll('.tj').forEach(li => { const c = CASA.carta(li.dataset.id), k = n(li.dataset.id), t = CASA.E.cartas[li.dataset.id] || 0, B = li.querySelector('.mais'); let m = li.querySelector('.menos');
      li.classList.toggle('on', !!k); li.classList.toggle('toda', k >= t); li.classList.toggle('fim', cheio && k < t); B.setAttribute('aria-disabled', k >= t || cheio); B.setAttribute('aria-label', `Pôr ${nome(c.id)} na bancada. ${k} de ${t} escolhidas`); li.querySelector('.qt b').textContent = k;
      if (k && !m) { m = document.createElement('button'); m.type = 'button'; m.className = 'menos'; m.innerHTML = '<i></i>'; m.setAttribute('aria-label', `Tirar ${nome(c.id)} da bancada`); li.append(m) } else if (!k && m) { if (m === document.activeElement) B.focus({ preventScroll: true }); m.remove() } }) }
    function atual() { const f = document.activeElement?.closest?.('.tj'), quem = document.activeElement?.className; grade(); if (f) { const nv = P.querySelector(`.tj[data-id="${f.dataset.id}"]`); (nv?.querySelector('.' + quem) || nv?.querySelector('.mais'))?.focus({ preventScroll: true }) } }
    P.querySelectorAll('.of-alvos button').forEach((b, i, T) => { b.onclick = () => { if (b.dataset.r === modo || ocupada) return; porAlvo[modo] = sel; modo = b.dataset.r; { const tem = { ...CASA.E.cartas }; sel = (porAlvo[modo] || []).filter(id => tem[id]-- > 0) } pag = 0; avisos = ''; SOM.tocar('toque', .6); tudo('f') }; b.onkeydown = e => { const k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); e.stopPropagation(); const a = T[(k + T.length) % T.length]; a.focus(); a.click() } });
    $('#ofG').addEventListener('click', e => { const li = e.target.closest('.tj'); if (!li || ocupada) return; const id = li.dataset.id; if (e.target.closest('.menos')) { saiu = [id, Date.now()]; tira(id) } else if (!(saiu[0] === id && Date.now() - saiu[1] < 350)) poe(id) });
    $('#ofS').addEventListener('click', e => { const li = e.target.closest('li.cheio'); if (li && !ocupada) tira(li.dataset.id, [...$('#ofS').children].indexOf(li)) });
    $('#ofAuto').onclick = () => {   // usa primeiro as cartas com mais cópias (guarda as únicas)
      if (ocupada) return; const antes = sel.length; let f = regra().qtd - antes; if (f <= 0) return; for (const c of [...minhas()].sort((a, b) => CASA.E.cartas[b.id] - CASA.E.cartas[a.id])) { const k = Math.min(f, CASA.E.cartas[c.id] - n(c.id)); for (let i = 0; i < k; i++) sel.push(c.id); f -= k } avisos = ''; SOM.tocar('baralho', .6); tudo(); [...$('#ofS').children].forEach((li, k) => { if (k >= antes) voa(naTela(li.dataset.id) || $('#ofG'), li, (k - antes) * 24) }); diz(`${sel.length} cartas na bancada.`) };
    $('#ofLimpa').onclick = () => { if (ocupada || !sel.length) return; const antes = onde(); sel.forEach((id, k) => volta(id, antes[k], k * 10)); sel = []; avisos = ''; SOM.tocar('passa', .5); tudo() };
    const muda = d => { const b = $(`#ofPg [data-d="${d}"]`); if ($('#ofPg').hidden || b.getAttribute('aria-disabled') === 'true') return; pag += d; SOM.tocar('troca', .5); grade(d) };
    $('#ofPg').querySelectorAll('button').forEach(b => b.onclick = () => muda(+b.dataset.d)); arrasta($('#ofG'), muda);
    $('#ofNv').onclick = () => {
      if (ocupada) return;
      const m = CASA.nivel(), p = m.proximo, ok = p && CASA.cabe(p.minutos);
      const { J, fecha } = janela(`<header class="of-jt"><small>Mesa de confecção</small><h2>${p ? `Aprimorar para o nível ${p.nivel}` : 'Nível 6'}</h2></header>
<ol class="of-niveis" aria-label="Chance por nível">${CASA.CHANCE.map((c, i) => `<li class="${i + 1 < m.nivel ? 'foi' : i + 1 === m.nivel ? 'aqui' : p && i + 1 === p.nivel ? 'prox' : ''}"${i + 1 === m.nivel ? ' aria-current="step"' : ''}><i aria-hidden="true"></i><small>${['I', 'II', 'III', 'IV', 'V', 'VI'][i]}</small><b>${c}%</b></li>`).join('')}</ol>
${p ? `<p class="of-tx">Custa <b>${CASA.fmt(p.minutos)}</b> do seu Tempo. A chance das próximas fabricações sobe para ${p.chance}%${p.espacos > m.espacos ? ` e a mesa ganha mais um espaço` : ''}; as que já estão na mesa continuam com a chance de quando começaram.</p>` : '<p class="of-tx">A mesa está no nível máximo.</p>'}${p ? saldo(p.minutos) : ''}
<p class="of-er" role="alert">${p && !ok ? CASA.RESERVA : ''}</p>
<div class="botoes"><button type="button" class="bt" data-fecha data-foco><span>${p ? 'Agora não' : 'Fechar'}</span></button>${p ? `<button type="button" class="bt sim" id="apS" ${ok ? '' : 'disabled'}><span>Aprimorar</span></button>` : ''}</div>`, { rot: 'Mesa de confecção' });
      const b = J.querySelector('#apS'), tJ = performance.now(); if (b) b.onclick = async () => { if (ocupada || performance.now() - tJ < 600) return; ocupada = true; b.disabled = true; presa(J, true); try { await CASA.aprimorar(); ocupada = false; presa(J, false); if (!vivo) return; SOM.tocar('confirma', .8); fecha(); mesa(); tudo(); const N = $('#ofNv'); if (!calmo()) { N.classList.add('subiu'); setTimeout(() => N.classList.remove('subiu'), 900) } diz(`Mesa no nível ${CASA.E.nivel}.`) } catch (e) { ocupada = false; presa(J, false); b.disabled = false; J.querySelector('.of-er').textContent = e.message; b.focus({ preventScroll: true }); SOM.tocar('erro', .5) } };
    };
    $('#ofLeva').onclick = () => {
      const b = $('#ofLeva'); if (ocupada) return; if (b.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .4); avisos = b.dataset.pq; pe(); return }
      const [m, e] = custo(), cega = modo === 'combinacao' && !conhecida();
      const { J, fecha } = janela(`<header class="of-jt"><small>${modo === 'combinacao' ? 'Combinação' : 'Uma carta ' + RN[modo]}</small><h2>Sacrificar estas cartas?</h2></header>${pilha(sel)}${cega ? `<p class="of-tx">Esta combinação não está no seu livro. Você paga <b>${CASA.fmt(m)}</b> de Tempo e espera <b>${CASA.fmt(e)}</b>. Se não for receita nenhuma, só o Tempo é gasto e <b>as cartas voltam</b>.</p><p class="of-tx">Se for uma receita, valem o custo e a espera dela, com <b>${CASA.nivel().chance}%</b> de chance. Se falhar, as cartas também se perdem.</p>` : `<p class="of-tx">Você paga <b>${CASA.fmt(m)}</b> de Tempo agora e espera <b>${CASA.fmt(e)}</b>. A chance de sucesso é de <b>${CASA.nivel().chance}%</b>. Se falhar, as cartas e o Tempo se perdem.</p>${saldo(m)}`}<p class="of-er" role="alert"></p>
<div class="botoes"><button type="button" class="bt" data-fecha data-foco><span>Voltar</span></button><button type="button" class="bt sim" id="sacS"><span>Sacrificar</span></button></div>`, { rot: 'Sacrificar estas cartas?' });
      const tJ = performance.now(); J.querySelector('#sacS').onclick = async ev => { const s = ev.currentTarget; if (ocupada || performance.now() - tJ < 600) return; s.disabled = true; presa(J, true); let t; ocupada = true; J.querySelector('.of-er').textContent = ''; try { t = await CASA.iniciar(modo === 'combinacao' ? modo : 'raridade', modo, [...sel]) } catch (x) { ocupada = false; presa(J, false); s.disabled = false; J.querySelector('.of-er').textContent = x.message; s.focus({ preventScroll: true }); SOM.tocar('erro', .5); return } presa(J, false); fecha(); if (vivo) prensa(t) };
    };
    /* levar à mesa: as cartas entram na prensa, o fuso desce, a luz da raridade escapa e a contagem começa */
    async function prensa(t) {
      ocupada = true; porAlvo[modo] = []; if (banco) banco.sel = []; const Pr = $('#ofPr'), S = $('#ofS'), c = $('#ofBoca').getBoundingClientRect(); P.classList.add('prensando'); poeTx($('#ofConta'), '<b>Prensando</b>'); let ja = false; const desde = Date.now(), toca = new Promise(r => { pulo = forca => { if (!forca && Date.now() - desde < 350) return; ja = true; r() } }), E = ms => Promise.race([W(ms), toca]);
      if (!calmo() && !foto) {
        SOM.tocar('confirma', .5); await E(200); if (!vivo) return; SOM.tocar('baralho', .7);
        await Promise.race([toca, Promise.all([...S.children].filter(l => l.firstElementChild).map((li, k) => { const r = li.getBoundingClientRect(); return li.firstElementChild.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${c.left + c.width / 2 - r.left - r.width / 2}px,${c.top + c.height * .7 - r.top - r.height / 2}px) rotate(${(k % 5 - 2) * 9}deg) scale(.7)`, opacity: 1, offset: .82 }, { transform: `translate(${c.left + c.width / 2 - r.left - r.width / 2}px,${c.top + c.height * .8 - r.top - r.height / 2}px) scale(.55)`, opacity: 0 }], { duration: 460, delay: k * 26, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished.catch(() => {}) }))]);
        if (!vivo) return; if (!ja) { Pr.classList.add('desce'); await E(420); if (!vivo) return; if (!ja) SOM.tocar('desce', .6); await E(680) }
      }
      if (!vivo) return; pulo = null; sel = []; porAlvo[modo] = []; S.innerHTML = ''; ocupada = false; P.classList.remove('prensando'); avisos = 'As cartas estão na mesa. Volte quando o tempo terminar.'; mesa(); tudo(); conta(); diz(avisos);
      // a carta de costas sai da prensa e pousa no espaço da mesa: é ali que a contagem corre
      const b = P.querySelector(`.ocup[data-t="${t.id}"]`); if (b && !foto) { b.classList.add('nova'); setTimeout(() => b.classList.remove('nova'), 1300); const m = b.querySelector('.mv'), r = m.getBoundingClientRect(); if (!calmo()) m.animate([{ transform: `translate(${c.left + c.width / 2 - r.left - r.width / 2}px,${c.top + c.height / 2 - r.top - r.height / 2}px) scale(${(c.height / r.height).toFixed(2)})` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,.1,.2,1)' }) }
    }
    $('#ofB').addEventListener('click', () => pulo && pulo());   // um toque na bancada adianta a prensa
    async function resultado(t) { let r = null; ocupada = true; avisos = 'Abrindo…'; pe(); avisos = ''; try { r = await CASA.resolver(t.id) } catch (e) { SOM.tocar('erro', .5); avisos = e.message } ocupada = false; if (!vivo) return; if (!r) { if (!avisos) avisos = 'A prensa ainda não terminou. Espere um instante.'; pe(); return } avisos = ''; revela(r, () => { if (P.isConnected && P.classList.contains('p-confeccao')) { mesa(); tudo(); conta() } }, vai) }
    let gw = 0, gh = 0; const ro = new ResizeObserver(() => { arruma(); const g = $('#ofG'); if (cel.matches ? g.clientWidth !== gw : g.clientWidth !== gw || g.clientHeight !== gh) { gw = g.clientWidth; gh = g.clientHeight; atual() } }); ro.observe($('#ofB')); ro.observe($('#ofG').parentElement);
    mesa(); tudo(); const tic = setInterval(() => { if (!document.hidden) relogio() }, 1000);
    const aoTempo = () => { if (!ocupada) pe() }; document.addEventListener('tempo', aoTempo);
    if (q.has('auto')) { $('#ofAuto').hidden ? null : $('#ofAuto').click() }
    const fim = () => { vivo = false; pulo && pulo(true); clearInterval(tic); ro.disconnect(); document.removeEventListener('tempo', aoTempo) };
    // mudou por baixo: a bancada fica como estava, menos o que o jogador não tem mais
    fim.ocupada = () => ocupada; fim.nova = () => { const tem = { ...CASA.E.cartas }; sel = sel.filter(id => tem[id]-- > 0); mesa(); alvos(); bercos(); atual(); pe() }; return fim;
  };

  /* ---------- a prensa se abre: carta nova, cinzas ou cartas de volta ---------- */
  async function revela(t, depois, vai) {
    const ok = t.status === 'sucesso', falha = t.status === 'falha', r = t.alvo || 'comum';
    const { v, J, fecha } = janela(`<div class="rv ${ok ? 'ok' : falha ? 'cinza' : 'volta'} r-${COR[r]}">
  <div class="rv-palco" aria-hidden="true"><i class="rv-luz"></i><div class="of-prensa desce" id="rvP">${PRENSA}<span class="of-boca">${ok ? verso(r) : ''}</span><i class="frestas"></i></div>
  <div class="rv-carta" id="rvC">${ok ? `<div class="gira"><div class="f">${face(t.resultado)}</div><div class="v">${verso(r)}</div></div>` : ''}</div><div class="rv-soltas">${ok ? '' : t.materiais.slice(0, falha ? 5 : 7).map((id, k) => `<span style="--k:${k - (Math.min(falha ? 5 : 7, t.materiais.length) - 1) / 2};--d:${k * 60}ms">${mini(id)}</span>`).join('')}</div></div>
  <div class="rv-tx" id="rvT" aria-live="assertive"></div></div>`, { cls: 'rv-veu', rot: 'A prensa se abre', livre: true, aoFechar: depois });
    let tFim = 0; const guarda = () => { if (performance.now() - tFim > 400) fecha() };   // o segundo toque em Pular não fecha o resultado
    J._esc = () => { if (v.dataset.fim) guarda(); else pula() };
    let pulou = false, soou = false; const somR = () => { if (soou) return; soou = true; SOM.tocar(ok ? 'premio' : falha ? 'erro' : 'baralho', ok ? .8 : .6) }; const pula = () => { pulou = true; fim() };
    const T = J.querySelector('#rvT'); T.innerHTML = '<div class="botoes"><button type="button" class="bt" id="rvPula"><span>Pular</span></button></div>'; T.querySelector('#rvPula').onclick = pula;
    function fim() {
      if (v.dataset.fim) return; v.dataset.fim = 1; tFim = performance.now(); v.classList.add('aberta', 'mostra'); somR();
      const c = ok && CASA.carta(t.resultado);
      T.innerHTML = ok ? `<p class="k">Sucesso</p><h2>${esp(nome(t.resultado))}</h2><p class="s">${RN[c.r]}${t.descobriu ? ' · receita nova no livro' : ''}</p><p>A carta foi para o seu inventário.</p>${c.ef ? `<p class="so-leitor">Efeito: ${c.ef}</p>` : ''}` : falha ? `<p class="k">${t.modo === 'raridade' ? 'Uma carta ' + RN[t.alvo] : 'Combinação'}</p><h2>Falhou</h2><p>Metade das cartas voltou para o seu inventário. O Tempo se perdeu.</p>` : `<p class="k">Combinação</p><h2>Nada aconteceu</h2><p>Não era uma receita. As cartas voltaram para o seu inventário.</p>`;
      T.innerHTML += `<div class="botoes">${t.descobriu ? '<button type="button" class="bt" id="rvL"><span>Ver no livro</span></button>' : ''}<button type="button" class="bt sim" id="rvG"><span>${ok ? 'Guardar' : 'Continuar'}</span></button></div>`;
      T.querySelector('#rvG').onclick = guarda; T.querySelector('#rvL')?.addEventListener('click', () => { fecha(); setTimeout(() => vai('livro', { receita: CASA.E.livro.find(r => CASA.chave(r.materiais) === CASA.chave(t.materiais))?.id, escreve: true }), calmo() ? 20 : 320) }); T.querySelector('#rvG').focus({ preventScroll: true });
    }
    await W(520); if (pulou || !v.isConnected) return; v.classList.add('aberta'); SOM.tocar('desce', .5, 1.25);
    await W(760); if (pulou || !v.isConnected) return;
    if (ok) { v.classList.add('mostra'); somR(); const b = J.querySelector('#rvC').getBoundingClientRect(); await W(520); if (!v.isConnected || v.classList.contains('sai')) return; SIS.estoura(b.left + b.width / 2, b.top + b.height / 2, 44); await W(260) }
    else { v.classList.add('mostra'); somR(); if (falha) { const b = J.querySelector('.rv-soltas').getBoundingClientRect(); cinzas(v, b) } await W(falha ? 1500 : 900) }
    if (v.isConnected) fim();
  }
  function cinzas(v) { if (calmo() || foto) return; const c = document.createElement('div'); c.className = 'cinzas'; c.innerHTML = Array.from({ length: 34 }, (_, k) => `<i style="--x:${(Math.random() * 280 - 140).toFixed(0)}px;--y:${(-60 - Math.random() * 220).toFixed(0)}px;--g:${(Math.random() * 360).toFixed(0)}deg;--t:${(900 + Math.random() * 1300).toFixed(0)}ms;--e:${k * 16}ms"></i>`).join(''); v.querySelector('.rv-palco').append(c); setTimeout(() => c.remove(), 2900) }

  /* ================================================== Pacotes ================================================== */
  TELAS.pacotes = ({ P, conta, diz }) => {
    let k = pede.pacote || q.get('pacote') || (CASA.PACOTES.find(p => CASA.E.pacotes[p.id]) || CASA.PACOTES[0]).id;
    const num = x => x.toLocaleString('pt-BR');
    const tabela = p => `<table class="of-tab"><caption>Recompensas possíveis</caption><tbody>${p.linhas.map(([r, c]) => `<tr><td>${r}</td><td>${c >= 100 ? 'sempre' : num(c) + '%'}</td></tr>`).join('')}</tbody></table>`;
    P.innerHTML = `<section class="of-prat sis-janela" aria-labelledby="pcT">${LUZ}<header class="cab"><h2 id="pcT">Pacotes</h2></header>
<p class="pc-intro">Pacotes são itens de luxo que oferecem uma chance bastante elevada de obter cartas. Geralmente, estão associados a uma coleção específica, com temática própria e recompensas possíveis detalhadas em seu respectivo centro de informações.</p>
<div class="pc-bau"><div class="bau"><i class="bau-t" aria-hidden="true"></i><div class="pc-fila" role="radiogroup" aria-label="Escolha um pacote">${CASA.PACOTES.map(p => `<button type="button" role="radio" data-p="${p.id}">${envelope(p.id)}<b class="n"></b></button>`).join('')}</div><i class="bau-f" aria-hidden="true"></i></div></div></section>
<section class="of-ficha sis-janela" aria-label="O pacote escolhido" id="pcF"></section>`;
    const F = P.querySelector('#pcF'), R = [...P.querySelectorAll('.pc-fila button')];
    function pinta(anima) {
      R.forEach(b => { const p = CASA.PACOTES.find(x => x.id === b.dataset.p), n = CASA.E.pacotes[p.id] || 0, on = p.id === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; b.classList.toggle('zero', !n); b.querySelector('.n').textContent = '×' + n; b.setAttribute('aria-label', `${p.nome}, você tem ${n}`) });
      const p = CASA.PACOTES.find(x => x.id === k), n = CASA.E.pacotes[k] || 0;
      F.innerHTML = `${LUZ}<div class="fc"><p class="k">${p.selo}</p><h3>${p.nome}</h3><p class="d">${p.desc}</p>${n ? '' : '<p class="sem">Pacotes chegam como prêmio semanal da Sala de Jogos ou por concessão da casa.</p>'}<div class="inf">${tabela(p)}</div>
<div class="botoes"><button type="button" class="bt info" id="pcI"><span>Centro de informações</span></button><button type="button" class="bt sim" id="pcA" ${n ? '' : 'disabled'}><span>Abrir pacote</span></button></div></div>`;
      if (anima && !calmo()) F.firstElementChild.nextElementSibling.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.2,1)' });
      F.querySelector('#pcI').onclick = () => janela(`<header class="of-jt"><small>Centro de informações</small><h2>${p.nome}</h2></header><p class="of-tx">${p.desc}</p><p class="of-tx pc-geral">${P.querySelector('.pc-intro').textContent}</p>${tabela(p)}<div class="botoes"><button type="button" class="bt" data-fecha data-foco><span>Fechar</span></button></div>`, { rot: 'Centro de informações' });
      F.querySelector('#pcA').onclick = () => abrePacote(k, () => { if (P.isConnected && P.classList.contains('p-pacotes')) { pinta(); conta() } });
    }
    const vaiP = d => { const i = R.findIndex(b => b.dataset.p === k) + d; if (R[i]) { R[i].click() } };
    R.forEach((b, i) => { b.onclick = () => { if (k === b.dataset.p) return; const a = R.map(x => x.getBoundingClientRect()); k = b.dataset.p; SOM.tocar('seleciona', .6); pinta(true); if (!calmo()) { R.forEach(x => x.getAnimations().forEach(n => n.cancel())); const D = R.map(x => x.getBoundingClientRect()); R.forEach((x, m) => { const d = D[m], o = a[m]; x.animate([{ transformOrigin: '50% 100%', transform: `translate(${o.left + o.width / 2 - d.left - d.width / 2}px,${o.bottom - d.bottom}px) scale(${(o.width / d.width).toFixed(3)})` }, { transformOrigin: '50% 100%', transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.2,1)' }) }) } }; b.onkeydown = e => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + 1, ArrowUp: i - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); e.stopPropagation(); const a = R[(n + R.length) % R.length]; a.focus(); a.click() } });
    arrasta(F, vaiP, () => F.querySelector('.fc')); arrasta(P.querySelector('.pc-fila'), vaiP); pinta();
    const fim = () => {}; fim.nova = () => pinta(); return fim;
  };
  function abrePacote(id, depois) {
    let out = null, i = 0, rasgou = false, soou = false;
    const { v, J, fecha } = janela(`<div class="ab"><div class="ab-palco" id="abP"><div class="ab-env">${envelope(id)}<span class="ab-puxa" id="abX" aria-hidden="true"><i></i></span></div></div><div class="rv-tx" id="abT" aria-live="polite"><p class="dica">Puxe a tira para rasgar</p><div class="botoes"><button type="button" class="bt" data-fecha><span>Agora não</span></button><button type="button" class="bt sim" id="abR" data-foco><span>Rasgar</span></button></div></div></div>`, { cls: 'ab-veu', rot: 'Abrir pacote', livre: true, aoFechar: depois });
    const env = J.querySelector('.env'), tira = env.querySelector('.tira'), X = J.querySelector('#abX'), T = J.querySelector('#abT'), Pz = J.querySelector('#abP');
    let x0 = null; X.addEventListener('pointerdown', e => { x0 = e.clientX; X.setPointerCapture(e.pointerId); X.classList.add('puxa'); tira.style.transition = 'none' });
    X.addEventListener('pointermove', e => { if (x0 === null || rasgou) return; const d = e.clientX - x0, s = d < 0 ? -1 : 1, p = Math.min(1, Math.abs(d) / 90); env.style.setProperty('--dir', s); tira.style.transformOrigin = s < 0 ? '100% 100%' : ''; tira.style.transform = `translate(${s * p * 26}%,${-p * 34}%) rotate(${s * p * 9}deg)`; if (p >= 1) { x0 = null; rasga() } });
    const larga = () => { if (x0 !== null && !rasgou) { x0 = null; X.classList.remove('puxa'); tira.style.transition = 'transform .2s cubic-bezier(.2,.9,.2,1)'; tira.style.transform = '' } }; X.addEventListener('pointerup', larga); X.addEventListener('pointercancel', larga);
    J.querySelector('#abR').onclick = () => rasga();
    async function rasga() {
      if (rasgou) return; rasgou = true; X.remove(); T.innerHTML = '<p class="dica" role="status">Abrindo…</p>'; J._esc = () => {}; J.focus({ preventScroll: true });
      try { out = await CASA.abrirPacote(id) } catch (e) { J._esc = null; if (!v.isConnected) return; SOM.tocar('erro', .5); T.innerHTML = `<p class="of-er" role="alert">${esp(e.message)}</p><div class="botoes"><button type="button" class="bt" id="abF"><span>Fechar</span></button></div>`; tira.style.transform = ''; T.querySelector('#abF').onclick = fecha; T.querySelector('#abF').focus({ preventScroll: true }); return }
      if (!v.isConnected) return; T.innerHTML = '<div class="botoes"><button type="button" class="bt" id="abPula"><span>Pular</span></button></div>'; { const desde = Date.now(); T.querySelector('#abPula').onclick = () => { if (Date.now() - desde > 350) fim() } } J.focus({ preventScroll: true }); J._esc = () => fim(); env.classList.add('rasga'); SOM.tocar('baralho', .8, .8); const foi = () => !v.isConnected || v.dataset.fim; await W(560); if (foi()) return;
      env.classList.add('some'); await W(300); if (foi()) return; if (out.item) return item();
      if (out.cartas.length === 1) { i = 0; return uma(0) } fileira();
    }
    /* várias cartas: todas de costas na mesa; o toque vira cada uma, a melhor por último */
    function fileira(virada) {
      const N = out.cartas.length, cc = matchMedia('(max-width:760px)').matches ? (N <= 4 ? 2 : N <= 9 ? 3 : 4) : N <= 5 ? N : Math.ceil(N / 2); Pz.innerHTML = `<ol class="ab-cartas" style="--cc:${cc};--ll:${Math.ceil(N / cc)}">${out.cartas.map((c, k) => `<li class="r-${COR[rar(c)]}" style="--k:${k}"><button type="button" aria-label="Virar a carta ${k + 1}"><span class="gira"><span class="f">${mini(c)}<em>${esp(nome(c))}</em><small>${RN[rar(c)]}</small></span><span class="v">${verso('comum')}</span></span></button></li>`).join('')}</ol>`;
      const B = [...Pz.querySelectorAll('button')]; B.forEach((b, k) => { if (virada) { b.classList.add('viu'); b.setAttribute('aria-label', `${nome(out.cartas[k])}, ${RN[rar(out.cartas[k])]}`) } }); if (virada) return; const prox = () => B.find(b => !b.classList.contains('viu'));
      const vira = (b, lote) => { soou = true; if (b.classList.contains('viu')) return; b.classList.add('viu'); const c = out.cartas[B.indexOf(b)], alta = ['rara', 'ultra_rara', 'lendaria', 'unica', 'promocional'].includes(rar(c)); b.setAttribute('aria-label', `${nome(c)}, ${RN[rar(c)]}`); { const pr = lote ? !prox() && out.cartas.some(x => ['rara', 'ultra_rara', 'lendaria', 'unica', 'promocional'].includes(rar(x))) : alta; SOM.tocar(pr ? 'premio' : 'seleciona', pr ? .7 : .6) } if (alta) { const r = b.getBoundingClientRect(); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 26) } if (!prox()) setTimeout(fim, calmo() ? 0 : 650) };
      B.forEach(b => b.onclick = () => vira(b));
      T.innerHTML = '<p class="dica">Toque nas cartas para virar</p><div class="botoes"><button type="button" class="bt" id="abJ"><span>Virar todas</span></button></div>'; T.querySelector('#abJ').onclick = async () => { T.querySelector('#abJ').disabled = true; for (const b of B) if (!b.classList.contains('viu')) { vira(b, true); await W(170) } };
      B[0].focus({ preventScroll: true }); if (foto) B.forEach(b => b.classList.add('viu'));
    }
    async function uma() { const c = out.cartas[0]; Pz.innerHTML = `<div class="rv-carta uma r-${COR[rar(c)]}"><div class="gira"><div class="f">${face(c)}</div><div class="v">${verso(rar(c))}</div></div></div>`; await W(420); if (!v.isConnected || v.dataset.fim) return; Pz.firstElementChild.classList.add('viu'); soou = true; SOM.tocar('premio', .8); await W(620); if (!v.isConnected || v.dataset.fim) return; const b = Pz.getBoundingClientRect(); SIS.estoura(b.left + b.width / 2, b.top + b.height / 2, 40); fim() }
    const poeItem = () => { const it = out.item; Pz.innerHTML = `<div class="ab-item"><i></i><i></i>${it.chave && window.CHAVE_G ? `<span class="ab-chave">${CHAVE_G(it.chave)}</span>` : it.img ? `<img src="${it.img}" alt="">` : `<span class="sem-img" aria-hidden="true">${ICONE.cartas}</span>`}</div>` };
    async function item() { poeItem(); soou = true; SOM.tocar('premio', .8); await W(500); if (v.isConnected && !v.dataset.fim) fim() }
    function fim() {
      if (v.dataset.fim || !out) return; v.dataset.fim = 1; const tFim = performance.now(); J._esc = () => { if (performance.now() - tFim > 400) fecha() }; if (!soou) { soou = true; SOM.tocar('premio', .8) } if (out.item && !Pz.querySelector('.ab-item')) poeItem(); if (out.cartas.length > 1 && !Pz.querySelector('.ab-cartas')) fileira(true); Pz.querySelectorAll('.ab-cartas button').forEach(b => b.classList.add('viu')); if (out.cartas.length === 1) { if (!Pz.querySelector('.uma')) Pz.innerHTML = `<div class="rv-carta uma viu r-${COR[rar(out.cartas[0])]}"><div class="gira"><div class="f">${face(out.cartas[0])}</div></div></div>`; Pz.firstElementChild.classList.add('viu') }
      const n1 = CASA.E.pacotes[id], t = out.item ? [out.item.nome, 'O item foi para o seu inventário.'] : out.cartas.length === 1 ? [nome(out.cartas[0]), 'A carta foi para o seu inventário.'] : [pl(out.cartas.length, 'carta', 'cartas'), `As cartas foram para o seu inventário.<span class="so-leitor"> ${esp(agrupa(out.cartas).map(([c, n]) => `${n}× ${nome(c)}, ${RN[rar(c)]}`).join('; '))}</span>`];
      T.innerHTML = `<h2>${esp(t[0])}</h2><p>${t[1]}</p><div class="botoes">${n1 ? `<button type="button" class="bt" id="abM"><span>Abrir outro (${n1})</span></button>` : ''}<button type="button" class="bt sim" id="abG"><span>Guardar</span></button></div>`;
      T.querySelector('#abG').onclick = () => { if (performance.now() - tFim > 400) fecha() }; T.querySelector('#abG').focus({ preventScroll: true }); T.querySelector('#abM')?.addEventListener('click', e => { if (e.currentTarget.disabled) return; e.currentTarget.disabled = true; fecha(); setTimeout(() => abrePacote(id, depois), calmo() ? 20 : 320) });
    }
  }

  /* ================================================== Livro de Receitas ================================================== */
  TELAS.livro = ({ P, vai }) => {
    const L = CASA.E.livro, cel = matchMedia('(max-width:760px)'); let k = Math.max(0, L.findIndex(r => r.id === pede.receita)), pag = 0, ver = !!pede.receita, tEsc = 0; const escreve = pede.escreve; if (escreve && cel.matches && !calmo()) { ver = false; tEsc = setTimeout(() => { if (P.contains(S)) VIRA.vira(folha(1, () => { ver = true; pagina() })) }, 1900) }
    P.innerHTML = `<section class="of-livro" aria-label="Livro de Receitas"><i class="lv co" aria-hidden="true"></i><i class="lv ti" aria-hidden="true"></i>
<div class="fl esq"><header><h2>Livro de Receitas</h2><p>${CASA.E.corporacao ? `Corporação: ${esp(CASA.E.corporacao)}` : L.some(r => r.por !== 'voce') ? 'Receitas suas e da sua Corporação' : 'Sem Corporação · só as suas descobertas'}</p></header>${L.length ? '<ol class="ind" id="lvI" role="listbox" aria-label="Receitas conhecidas"></ol>' + pager('lvP', 'Página') : '<p class="vz">O livro ainda está em branco. Experimente combinações na mesa: o que der certo fica anotado aqui.</p>'}</div>
<div class="fl dir" id="lvD"></div></section>`;
    const S = P.firstElementChild, I = P.querySelector('#lvI'), D = P.querySelector('#lvD');
    const pp = () => cel.matches ? (innerHeight < 720 ? 4 : 6) : (P.clientHeight < 600 ? 5 : 7);
    function indice(d) { if (!I) return; const n = pp(), np = Math.ceil(L.length / n); I.innerHTML = Array.from({ length: n }, (_, j) => { const i = pag * n + j, r = L[i]; return r ? `<li role="option" data-i="${i}" aria-selected="${i === k}" tabindex="${i === k ? 0 : -1}">${mini(r.resultado)}<span><b>${esp(nome(r.resultado))}</b><small>${r.por === 'voce' ? 'descoberta sua' : 'descoberta de ' + esp(r.por)}</small></span></li>` : '<li class="pauta" aria-hidden="true"></li>' }).join(''); if (I.querySelector('[role=option]') && !I.querySelector('[tabindex="0"]')) I.querySelector('[role=option]').tabIndex = 0; pintaPager(P.querySelector('#lvP'), pag, np); if (d && !calmo()) I.animate([{ opacity: .2, transform: `translateX(${d * 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.2,1)' }) }
    function pagina(anima) {
      const r = L[k]; S.classList.toggle('ver', ver);
      if (!r) { D.innerHTML = '<p class="vz">Toda combinação especial descoberta fica registrada aqui.</p>'; return }
      const falta = agrupa(r.materiais).filter(([id, n]) => (CASA.E.cartas[id] || 0) < n), G = agrupa(r.materiais);
      D.innerHTML = `<button type="button" class="of-lk lv-volta" id="lvV">${ICONE.voltar}<span>Índice</span></button><div class="rc${G.length > 3 ? ' muitos' : ''} r-${COR[rar(r.resultado)]}"><ul class="mat" aria-label="Materiais">${G.map(([id, n]) => `<li>${mini(id)}<b>×${n}</b><span>${esp(G.length > 3 ? curto(id) : nome(id))}</span></li>`).join('<li class="mais" aria-hidden="true"></li>')}</ul><i class="vira" aria-hidden="true"></i><div class="res">${mini(r.resultado, 'gr')}</div><h3>${esp(nome(r.resultado))}</h3><p class="rr">${RN[rar(r.resultado)]}</p>
<dl class="of-dl"><div><dt>Tempo</dt><dd>${CASA.fmt(r.minutos)}</dd></div><div><dt>Espera</dt><dd>${CASA.fmt(r.espera)}</dd></div></dl><p class="fal${falta.length ? '' : ' tem'}">${falta.length ? 'Falta: ' + falta.map(([id, n]) => `${n - (CASA.E.cartas[id] || 0)}× ${esp(nome(id))}`).join(', ') : 'Você tem todas as cartas.'}</p><button type="button" class="bt sim" id="lvB"><span>Levar à bancada</span></button></div>`;
      D.querySelector('#lvB').onclick = () => { SOM.tocar('confirma', .6); vai('confeccao', { materiais: r.materiais }) };
      D.querySelector('#lvV').onclick = () => { VIRA.acaba(); VIRA.vira(folha(-1, aoIndice)) };
      if (anima && !calmo()) D.firstElementChild.nextElementSibling.animate([{ opacity: 0, transform: 'perspective(900px) rotateY(-34deg)', transformOrigin: '0 50%' }, { opacity: 1, transform: 'none', transformOrigin: '0 50%' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    // a folha vira na lombada: outra receita vira a página da direita; outra página do índice vira a folha do meio (vira-pagina.js)
    const folha = (d, troca, desfaz, fim) => ({ livro: S, dentro: true, d, tiras: cel.matches ? 6 : 7, uma: cel.matches, avesso: '.fl', tinta: document.documentElement.dataset.tema === 'claro' ? '92,62,30' : '6,6,8', papel: document.documentElement.dataset.tema === 'claro' ? '203,188,158' : '38,38,42', fim, corta: cel.matches ? `inset(-60px -60px -60px ${Math.round(S.querySelector('.lv').offsetLeft + S.querySelector('.lv').offsetWidth * .502)}px)` : '', lados: ['.fl.esq', '.fl.dir'], troca, desfaz, apara: c => { c.querySelectorAll('.vp').forEach(x => x.remove()); if (cel.matches) c.querySelector(ver ? '.fl.esq' : '.fl.dir').replaceChildren() }, regiao: () => { const b = S.getBoundingClientRect(), l = S.querySelector('.lv').getBoundingClientRect(), z = b.width / S.offsetWidth || 1, x = (l.left - b.left) / z, y = (l.top - b.top) / z, w = l.width / z, h = l.height / z; return [x + w * (cel.matches ? .502 : .1), y + h * .034, x + w * .9, y + h * .815] } });
    const foca = () => I.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
    const fechaR = () => { ver = false; pagina() }, aoIndice = () => { fechaR(); foca() };
    const esc = (i, foco) => { clearTimeout(tEsc); VIRA.acaba(); if (cel.matches ? foco : i === k || calmo()) return escolhe(i, foco, !cel.matches); VIRA.vira(folha(cel.matches || i > k ? 1 : -1, () => escolhe(i, foco, false))) };
    const escolhe = (i, foco, anima) => { clearTimeout(tEsc); k = i; ver = true; if (anima) VIRA.papel(); const n = pp(); if (Math.floor(i / n) !== pag) { pag = Math.floor(i / n); indice() } I.querySelectorAll('[role=option]').forEach(o => { const on = +o.dataset.i === k; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; if (on && foco) o.focus({ preventScroll: true }) }); pagina(anima); if (cel.matches && !foco) D.querySelector('#lvV').focus({ preventScroll: true }) };
    if (I) {
      pag = Math.floor(k / pp()); indice(); I.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) esc(+o.dataset.i) });
      I.addEventListener('keydown', e => { const o = e.target.closest('[role=option]'); if (!o) return; const i = +o.dataset.i; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); esc(i); return } const n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: L.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); e.stopPropagation(); if (L[n]) { const cl = cel.matches; esc(n, true); if (cl) { ver = false; S.classList.remove('ver') } } });
      const cena = d => { clearTimeout(tEsc); if (cel.matches && ver) return d < 0 ? folha(-1, fechaR, () => { ver = true; pagina() }, ok => ok ? foca() : D.querySelector('#lvV').focus({ preventScroll: true })) : null; const t = Math.ceil(L.length / pp()); if (pag + d < 0 || pag + d >= t) return null; return folha(d, () => { pag += d; indice() }, () => { pag -= d; indice() }) }, muda = d => { VIRA.acaba(); const c = cena(d); if (c) VIRA.vira(c) };
      P.querySelectorAll('#lvP button').forEach(b => b.onclick = () => muda(+b.dataset.d)); VIRA.arrasta(S, cena);
      if (escreve && !calmo()) { const b = I.querySelector('[aria-selected="true"]'); b && b.classList.add('escreve') }
    }
    pagina(); const re = () => { if (I) { pag = Math.floor(k / pp()); indice() } }; cel.addEventListener('change', re); return () => { VIRA.acaba(); clearTimeout(tEsc); cel.removeEventListener('change', re) };
  };

  /* ================================================== Histórico ================================================== */
  TELAS.historico = ({ P }) => {
    const GAV = [['tudo', 'Todas'], ['sucesso', 'Sucesso'], ['falha', 'Falhou'], ['sem_receita', 'Nada aconteceu']], ST = { sucesso: 'Sucesso', falha: 'Falhou', sem_receita: 'Nada aconteceu' };
    let f = 'tudo', pag = 0; const H = CASA.E.historico;
    P.innerHTML = `<section class="of-movel sis-janela" aria-labelledby="hsT">${LUZ}<header class="cab"><h2 id="hsT">Histórico</h2></header><i class="barra-g" aria-hidden="true"></i><div class="of-gav" role="radiogroup" aria-label="Gavetas do histórico">${GAV.map(([k, n]) => { const c = H.filter(t => k === 'tudo' || t.status === k).length; return `<button type="button" role="radio" data-f="${k}" aria-label="${n}, ${pl(c, 'tentativa', 'tentativas')}"><i class="gv" aria-hidden="true"></i><span>${n}</span><b>${c}</b></button>` }).join('')}</div><i class="barra-g" aria-hidden="true"></i></section>
<section class="of-fichas" aria-label="Tentativas"><ul id="hsL"></ul>${pager('hsP', 'Página')}</section>`;
    const U = P.querySelector('#hsL'), cel = matchMedia('(max-width:760px)'), B = [...P.querySelectorAll('.of-gav button')];
    const pp = () => { const h = U.clientHeight, c = cel.matches ? 1 : 2, a = cel.matches ? 116 : 176, l = Math.max(1, Math.floor((h + 12) / (a + 12))); U.style.setProperty('--l', l); return l * c };
    const tit = t => t.modo === 'raridade' ? `Uma carta ${RN[t.alvo]}` : t.modo === 'receita' ? 'Combinação especial' : 'Combinação';
    function pinta(d) {
      const L = H.filter(t => f === 'tudo' || t.status === f), n = pp(), np = Math.max(1, Math.ceil(L.length / n)); pag = Math.min(pag, np - 1); B.forEach(b => { const on = b.dataset.f === f; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1 });
      U.innerHTML = L.length ? L.slice(pag * n, pag * n + n).map(t => `<li class="fic s-${t.status} r-${COR[t.status === 'sucesso' ? rar(t.resultado) : t.alvo] || 'comum'}"><div class="fv" aria-hidden="true"><span class="leq">${agrupa(t.materiais).slice(0, 3).map(([id]) => mini(id)).join('')}<b>×${t.materiais.length}</b></span><i class="vira"></i>${t.resultado ? mini(t.resultado, 'gr') : `<span class="nd">${mini(t.materiais[0], t.status === 'falha' ? 'queimou' : 'voltou')}</span>`}</div><div class="ft"><header><em>${ST[t.status]}</em><h3>${tit(t)}</h3></header><p>Materiais: ${esp(lista(t.materiais))}</p><p>${t.resultado ? `Recebeu: <b>${esp(nome(t.resultado))}</b>${t.descobriu ? ' · receita nova no livro' : ''}` : t.status === 'falha' ? 'As cartas se perderam.' : 'As cartas voltaram para o inventário.'}</p><small><span>${new Date(t.criadaEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span> <span>${CASA.fmt(t.minutos)} de Tempo</span>${t.modo !== 'experimento' ? ` <span>mesa nível ${t.nivel} (${t.chance}%)</span>` : ''}</small></div></li>`).join('') : '<li class="vz"><i class="gav-v" aria-hidden="true"></i>Nenhuma tentativa ainda.</li>';
      pintaPager(P.querySelector('#hsP'), pag, np); if (d && !calmo()) U.animate(d === 'g' ? [{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'none' }] : [{ opacity: .2, transform: `translateX(${d * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.2,1)' });
    }
    B.forEach((b, i) => { b.onclick = () => { if (f === b.dataset.f) return; f = b.dataset.f; pag = 0; SOM.tocar('abre', .4); pinta('g') }; b.onkeydown = e => { const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); e.stopPropagation(); const a = B[(n + 4) % 4]; a.focus(); a.click() } });
    const muda = d => { const b = P.querySelector(`#hsP [data-d="${d}"]`); if (b.getAttribute('aria-disabled') === 'true' || P.querySelector('#hsP').hidden) return; pag += d; SOM.tocar('troca', .5); pinta(d) };
    P.querySelectorAll('#hsP button').forEach(b => b.onclick = () => muda(+b.dataset.d)); arrasta(U, muda);
    let h0 = 0; const ro = new ResizeObserver(() => { if (Math.abs(U.clientHeight - h0) > 4) { h0 = U.clientHeight; pinta() } }); ro.observe(P); pinta(); return () => ro.disconnect();
  };

  SIS.cedo.oficina = () => { CASA.velha && CASA.carrega() };
  SIS.telas.oficina = { montar: el => montar(el) };
  window.OFICINA = {
    pedido: () => pede,
    porta, pede: o => { pede = o || {} },
    /* por cima da cena em pixel: a oficina fica escurecida atrás, com as velas acesas */
    abre({ aba, fecha }) {
      pede = { aba }; const c = document.createElement('main'); c.className = 'of-sobre'; c.innerHTML = '<section class="tela t-oficina em-pixel" tabindex="-1" role="dialog" aria-modal="true" aria-label="Oficina"></section>'; document.body.append(c); document.body.classList.add('com-oficina');
      const T = c.firstElementChild; let saindo = false, soltaV; const outros = [...document.querySelectorAll('.barra-q,.palco,.ctl')]; outros.forEach(n => { n.inert = true });
      const sai = () => { if (saindo) return; saindo = true; soltaV(); SOM.tocar('fecha', .7); document.removeEventListener('keydown', tecla, true); c.classList.add('sai'); document.body.classList.remove('com-oficina'); setTimeout(() => { solta && solta(); c.remove(); outros.forEach(n => { n.inert = false }); fecha && fecha() }, calmo() ? 10 : 260) };
      const tecla = e => { if (document.querySelector('.of-veu')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) sai() } else if (e.key !== 'Tab' && !e.target.closest?.('.of-sobre')) e.stopPropagation() };
      T.addEventListener('keydown', e => e.stopPropagation()); document.addEventListener('keydown', tecla, true); soltaV = SIS.camada(sai);   // o voltar do aparelho fecha a oficina, não a cena
      const solta = montar(T, { pixel: true, fecha: sai }); SOM.tocar('abre', .8); SIS.desdobra(T); T.querySelector('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
    },
  };
})();

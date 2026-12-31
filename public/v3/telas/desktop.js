/* Versão de computador (tela 14, direção em DIRECAO-DESKTOP.md): o painel "Todas as telas", as janelas ao lado, a hora na barra.
   Funções do jogo: components/v2/v2-app.tsx (arrastar, minimizar, aumentar, fechar, frente, barra das abertas, hora).
   Cada janela é a própria tela no desenho do celular, num quadro estreito (?janela). O crescimento em monitor grande fica em palco.html.
   No celular o mesmo painel vira uma grade e é o caminho para as telas que não cabem no Início. */
(function () {
  const { SOM, ICONE, $, calmo, EST } = SIS, q = new URLSearchParams(location.search);

  /* ================= dentro de uma janela: a tela sem a barra e o menu, avisando o computador ================= */
  if (q.has('janela') && window.parent !== window) {
    document.documentElement.classList.add('na-janela');
    const DK = () => { try { return parent.DESK } catch { return null } }, eu = () => DK()?.de(window);
    // o "voltar" de uma conversa vale só aqui dentro: não entra no histórico do navegador, que é da tela principal
    const troca = history.replaceState.bind(history), pilha = [];
    history.pushState = (s, t, u) => { pilha.push([history.state, location.href]); troca(s, '', u || location.href) };
    history.back = () => { const a = pilha.pop(); if (!a) return; troca(a[0], '', a[1]); dispatchEvent(new PopStateEvent('popstate', { state: a[0] })) };
    history.go = n => { if (n < 0) history.back() };
    // um caminho para outra tela abre ao lado (ou acende a que já está aberta), como no jogo atual
    const aqui = () => location.hash.slice(1) || 'inicio';
    const leva = nome => { if (nome === aqui()) return; if (!DK()?.leva(nome, window)) location.replace('#' + nome) };
    if (window.navigation) navigation.addEventListener('navigate', e => { if (e.hashChange && e.navigationType === 'push') { e.preventDefault(); leva(new URL(e.destination.url).hash.slice(1)) } });
    else addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (a) { e.preventDefault(); leva(a.getAttribute('href').slice(1)) } });
    // Esc: primeiro fecha o que está aberto dentro da tela; sem nada, fecha a janela
    let tinha = false;
    addEventListener('keydown', e => { if (e.key === 'Escape') tinha = !!document.querySelector('.veu,.painel-sis,.xz-veu') }, true);
    addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); DK()?.painel(); return }
      if (e.key === 'Escape' && !e.repeat && !e.defaultPrevented && !tinha && !document.querySelector('.veu')) { e.preventDefault(); const c = e.target.closest?.('input,textarea,select'); if (c) { c.blur(); return } eu()?.fecha() }   // num campo, o primeiro Esc só sai dele: nada do que foi escrito se perde
    });
    addEventListener('pointerdown', () => eu()?.frente(), true); addEventListener('focusin', () => eu()?.frente());
    SIS.fora = url => { parent.location.href = url }; SIS.naJanela = true;
    SIS.atravessa = (url, nome) => DK()?.entra(url, nome);   // a travessia toca na tela inteira, não no quadro da janela
    SIS.principal = (nome, pedido) => DK()?.principal(nome, pedido, window);
    SIS.notifica = a => parent.SIS.notifica(a);
    SIS.aoMontar.push(() => setTimeout(() => eu()?.pronta(), 0));
    return;
  }

  const PC = matchMedia('(min-width:1100px)'), MENU = matchMedia('(min-width:761px)');
  const sv = d => `<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, b = d => `<path class="f" d="${d}"/><path d="${d}"/>`;
  Object.entries({
    calendario: b('M5 8h22v19H5z') + '<path d="M5 13h22M11 4.5v6M21 4.5v6"/><path class="o" d="M8 16.5h4M14 16.5h4M20 16.5h4M8 20h4M20 20h4M8 23.5h4M14 23.5h4"/><path class="g" d="M16 18.4l2 2-2 2-2-2z"/>',
    trocas: b('M4 28V12a5.5 5.5 0 0 1 11 0v16z') + b('M17 28V12a5.5 5.5 0 0 1 11 0v16z') + '<path class="o" d="M7 14v11M12 14v11M20 14v11M25 14v11"/><path class="g" d="M13.5 19l1 1-1 1-1-1zM18.5 19l1 1-1 1-1-1z"/>',
    torres: b('M12 28V12l4-8.5 4 8.5v16z') + '<path d="M4.5 28V18l3-4 3 4M21.5 18l3-4 3 4v10M3 28h26M12 12h8"/><path class="o" d="M14.5 28v-5a1.5 1.5 0 0 1 3 0v5M16 7.5v2M7.5 20v3M24.5 20v3"/><path class="g" d="M16 14.5l1.8 1.8-1.8 1.8-1.8-1.8z"/>',
    corporacoes: b('M16 3.5l10.5 3.7v8.3c0 6.4-4.3 10.6-10.5 13-6.2-2.4-10.5-6.6-10.5-13V7.2z') + '<path class="o" d="M16 6.8l7.5 2.6v6.2c0 4.7-3 7.7-7.5 9.7-4.5-2-7.5-5-7.5-9.7V9.4z"/><path d="M11 19l5-4.5 5 4.5M11 14.5l5-4.5 5 4.5"/><path class="g" d="M16 18.5l2 2-2 2-2-2z"/>',
    salao: b('M4 10c4-3 8-2.5 12-.8 4-1.7 8-2.2 12 .8.6 7-1.5 12.5-6.5 13-2.5.2-4-1.5-5.5-3.5-1.5 2-3 3.7-5.5 3.5C5.5 22.5 3.4 17 4 10z') + '<path d="M8 13.5c2-1.8 4.3-1.5 5.5.8-1.8 1.6-4 1.6-5.5-.8zM24 13.5c-2-1.8-4.3-1.5-5.5.8 1.8 1.6 4 1.6 5.5-.8z"/><path class="o" d="M16 4v4M12 5l1.5 3M20 5l-1.5 3M6 24l-1.5 4M26 24l1.5 4"/><path class="g" d="M16 10.2l1.3 1.3-1.3 1.3-1.3-1.3z"/>',
    jogos: b('M9 27h14l-1.5-4c2-6 1-14-6.5-17l-.5-2.5-2.5 3C8.5 9 7 13 6.5 16.5l3 2.5c2.5-.5 4-1.5 5-3 .5 3-3.5 4.5-4 7z') + '<path class="o" d="M10.5 23h11M17.5 8.5c3 2.5 3.8 7 2.8 11.5"/><circle class="g" cx="12.5" cy="11.5" r="1.2"/>',
    igreja: b('M6 28V16l10-8 10 8v12z') + '<path d="M16 8V2.5M13.8 4.5h4.4M3.5 28h25"/><path class="o" d="M13 28v-5.5a3 3 0 0 1 6 0V28M8.5 19v4M23.5 19v4"/><circle cx="16" cy="15.5" r="2.6"/><path class="g" d="M16 14.3l1.2 1.2-1.2 1.2-1.2-1.2z"/>',
    conflito: '<path d="M5 4l15 16M27 4L12 20"/>' + b('M5 4l3 .5 11 11.5-3 3L5 7z') + b('M27 4l-3 .5L13 16l3 3L27 7z') + '<path d="M8 17l7 7M24 17l-7 7M9.5 22.5L5 27M22.5 22.5L27 27"/><path class="g" d="M16 14.5l1.7 1.7-1.7 1.7-1.7-1.7z"/>',
    ranking: b('M9.5 4h13v8.5c0 4-2.8 6.5-6.5 6.5s-6.5-2.5-6.5-6.5z') + '<path d="M9.5 7H5c0 4.5 1.8 7 5 7.5M22.5 7H27c0 4.5-1.8 7-5 7.5M16 19v5M10.5 28h11l-1.5-4h-8z"/><path class="o" d="M12 6.5v5.5M20 6.5v5.5"/><path class="g" d="M16 8.5l2.2 2.2-2.2 2.2-2.2-2.2z"/>',
    mesa: '<ellipse class="f" cx="16" cy="16" rx="12.5" ry="8.5"/><ellipse cx="16" cy="16" rx="12.5" ry="8.5"/><ellipse class="o" cx="16" cy="16" rx="8.8" ry="5.5"/><path d="M9 25v3M23 25v3M16 4v2.5M5 7l2 2M27 7l-2 2"/><path class="g" d="M16 13.5l2.5 2.5-2.5 2.5-2.5-2.5z"/>',
  }).forEach(([k, d]) => { if (!ICONE[k]) ICONE[k] = sv(d) });
  ICONE.inventario = ICONE.mochila; ICONE.ajustes = ICONE.engrenagem; ICONE.pulso = ICONE.inicio;
  const GRADE = sv('<g class="qd q1"><path class="f" d="M5 5h9v9H5z"/><path d="M5 5h9v9H5z"/><path class="o" d="M7.5 7.5h4v4h-4z"/></g><path class="qd q2" d="M18 5h9v9h-9z"/><path class="qd q3" d="M5 18h9v9H5z"/><path class="g qd q4" d="M22.5 17l5.5 5.5-5.5 5.5-5.5-5.5z"/>');
  ICONE.grade = GRADE;   // o Início usa o mesmo desenho no botão dele
  const AC = { todas: sv('<path d="M6 25h20"/><path class="f" d="M8 6h16v8H8z"/><path d="M8 6h16v8H8zM16 14v7M12.5 18l3.5 3.5 3.5-3.5"/>'), min: sv('<path d="M8 22h16"/>'), max: sv('<path d="M7 9h18v14H7z"/><path d="M7 13h18"/>'), x: sv('<path d="M9 9l14 14M23 9L9 23"/>'), lado: sv('<path d="M5 16h22M11 10l-6 6 6 6M21 10l6 6-6 6"/>'), abre: sv('<path d="M5 8h13v16H5z"/><path class="f" d="M20 8h7v16h-7z"/><path d="M20 8h7v16h-7z"/>') };
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';

  /* ---------- a lista: nome, situação numa linha e se há aviso. Só entra o que existe no jogo; tela que ainda não chegou ao v3 abre a versão atual por cima ---------- */
  const pl = (n, a, p) => `${n} ${n === 1 ? a : p}`, D = () => PONTE.d, marcou = () => !!SIS.ciclo()?.marcado;
  const TODAS = [
    ['Você', [
      ['status', 'Status', () => 'Virtudes e potencial', 0, 'perfil virtudes pp potencial'],
      ['pulso', 'Pulso', () => 'Seu tempo de vida', 0, 'tempo horas relógio'],
      ['cartas', 'Cartas', () => D().cartas ? `${D().cartas} na coleção` : 'Nenhuma ainda', 0, 'baralho compêndio'],
      ['arcanos', 'Arcanos', () => D().arcano ? `${EST.arcanoNome} · ${EST.estagioTx}` : 'Os vinte e dois', 0, 'tarô fragmentos'],
      ['inventario', 'Inventário', () => 'Tudo o que é seu', 0, 'mochila itens pacotes']]],
    ['Companhia', [
      ['votos', 'Deadly Votes', () => 'Casos e inscrições', 0, 'record caso inscrição tribunal'],
      ['calendario', 'Calendário', () => !SIS.ciclo() ? 'Eventos e presença' : marcou() ? 'Presença marcada' : 'Marcar presença', () => !!SIS.ciclo() && !marcou(), 'check-in eventos presença'],
      ['corporacoes', 'Corporações', () => 'Grupos de jogadores', 0, 'clã grupo guilda companhia'],
      ['ranking', 'Ranking', () => D().temporada ? 'Da temporada' : 'Fora de temporada', 0, 'temporada posição'],
      ['conflito', 'Conflito', () => { const t = D().temporada; return !t ? 'Fora de temporada' : t.lado ? { companhia: 'Companhia', ordem: 'Ordem' }[t.lado] : t.encerrada ? 'Temporada encerrada' : 'Escolha um lado' }, () => !!D().temporada && !D().temporada.lado && !D().temporada.encerrada, 'evento karma companhia ordem']]],
    ['Lugares', [
      ['casa', 'Casa', () => D().galo ? 'Galo na porta' : 'Confecção e Pacotes', () => D().galo, 'quarto oficina sala confecção'],
      ['igreja', 'Igreja', () => 'Catedral de Damasco', 0, 'catedral damasco prece oferenda altar'],
      ['poco', 'Poço', () => 'Moedas e balde', 0, 'milagres moedas dracma gacha balde'],
      ['torres', 'Torres', () => 'Andares e essências', 0, 'ruptura essências chaves andares'],
      ['trocas', 'Sala de Trocas', () => 'Trocas às cegas', 0, 'trocar cartas'],
      ['salao', 'Salão das Máscaras', () => 'Leilões e anúncios', 0, 'leilão lance mercado herdeiro'],
      ['jogos', 'Sala de Jogos', () => 'A mesa do Javali', 0, 'xadrez blefe bomba fuga tinta corrida apostas javali']]],
    ['Sistema', [
      ['mensagens', 'Mensagens', () => D().naoLidas ? pl(D().naoLidas, 'nova', 'novas') : 'Conversas', () => D().naoLidas > 0, 'conversa chat canal'],
      ['ajustes', 'Ajustes', () => 'Som, tema e app', 0, 'configurações sair início'],
      ['mesa', 'Mesa da equipe', () => window.MESA && MESA.esperam() ? pl(MESA.esperam(), 'decisão espera', 'decisões esperam') : 'Casos e jogadores', () => !!window.MESA && MESA.esperam() > 0, 'dealer anfitrião casos recompensas']]],
  ];
  const DE = {}; TODAS.forEach(([, l]) => l.forEach(x => DE[x[0]] = x));
  const aberta = k => k === 'igreja' ? aberta('casa') : !D().travas[k] && !D().ocultas.includes(k), tenta = (f, v) => { try { return f ? f() : v } catch { return v } };
  const vista = k => !D().ocultas.includes(k), presa = k => !aberta(k) || !!(window.CER && CER.preso(k === 'igreja' ? 'casa' : k));   // a trancada aparece com o cadeado; tocar nela mostra a porta
  const cabe = k => !!DE[k] && !!SIS.telas[k] && aberta(k);   // pode virar janela: só o que já é v3
  const agora = () => SIS.atual() === 'oficina' ? 'casa' : SIS.atual();   // a Oficina é a Casa por dentro
  const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const jogando = () => !!document.querySelector('.ce-veu,.xz,.bq,.bf,.jo-part,.jo-virada,.xz-cort,.link'), antes = () => !!document.querySelector('.t-inicio.antes');

  /* ================= o painel "Todas as telas" ================= */
  let P = null, bt = null;
  function painel(volta, cascata) {
    if (P) { fechaPainel(); return } if (jogando() || antes() || document.querySelector('.veu,.painel-sis,.sn-veu')) return;
    const de = volta || (document.activeElement && document.activeElement !== document.body ? document.activeElement : bt), atual = agora();
    const v = document.createElement('div'); v.className = 'dk-veu';
    const m = document.createElement('section'); m.className = 'jan sis-janela dk-m' + (cascata ? ' cascata' : ''); SIS.guiaAbriu?.(); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'dkT');
    const G = TODAS.map(([t, l]) => [t, l.filter(x => vista(x[0]))]).filter(g => g[1].length);
    m.innerHTML = `${LUZ}<button type="button" class="dk-x" aria-label="Fechar">${AC.x}</button><h2 id="dkT">Todas as telas</h2>
<label class="dk-b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/></svg><input type="search" placeholder="Procurar uma tela" aria-label="Procurar uma tela" autocomplete="off" spellcheck="false"><kbd aria-hidden="true">Ctrl K</kbd></label>
<p class="so-leitor" role="status"></p>
<div class="dk-c" style="--n:${G.length}">${G.map(([t, l], g) => `<section aria-labelledby="dkG${g}"><h3 id="dkG${g}">${t}</h3><ul>${l.map(([k, n, s, a]) => { const pr = presa(k), av = !pr && tenta(a, 0), st = pr ? 'Trancado' : tenta(s, ''), jn = J.find(w => w.k === k); return `<li data-k="${k}"${k === atual || pr ? ` class="${k === atual ? 'aq ' : ''}${pr ? 'ce-preso' : ''}"` : ''}><a href="#${k}"${k === atual ? ' aria-current="page"' : ''}><i aria-hidden="true">${ICONE[k]}${pr ? '<img class="ce-mini" src="/v3/img-carta/cadeado.webp" alt="">' : ''}${av ? '<em></em>' : ''}</i><span><b>${n}</b>${pr ? '<span class="so-leitor">, trancado</span>' : ''}<small${pr ? ' aria-hidden="true"' : ''}>${k === atual ? 'Você está aqui' : jn ? 'Aberta ao lado' : st}</small>${av ? '<span class="so-leitor">, com aviso</span>' : ''}</span></a>${cabe(k) && !pr && PC.matches && k !== atual && !jn ? `<button type="button" class="dk-ao" aria-label="Abrir ${n} ao lado" title="Abrir ao lado">${AC.abre}</button>` : ''}</li>` }).join('')}</ul></section>`).join('')}</div>
<p class="dk-nada" hidden></p>
<footer class="dk-r"><span class="so-mouse"><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> para andar <kbd class="e">Enter</kbd> para abrir</span>${PC.matches ? '<span class="so-mouse"><kbd>Shift</kbd> e clique, ou <kbd>Shift</kbd><kbd>Enter</kbd> abre ao lado</span>' : ''}</footer>`;
    m.tabIndex = -1; document.body.append(v, m); SIS.inerte(true); CX.inert = DO.inert = true; document.body.classList.add('dk-aberto'); bt.setAttribute('aria-expanded', 'true');
    P = { m, v, de, solta: SIS.camada(() => fechaPainel()) }; SIS.abrir(m, 'abre');
    const I = m.querySelector('input'), lis = [...m.querySelectorAll('li')], st = m.querySelector('[role=status]'), nada = m.querySelector('.dk-nada'), vis = () => lis.filter(l => !l.hidden); if (cascata) { lis.forEach((l, n) => l.style.setProperty('--n', n)); setTimeout(() => m.classList.remove('cascata'), 1300) }
    P.trava = () => { const h = lis.map(l => l.hidden); m.style.height = ''; lis.forEach(l => l.hidden = false); m.style.height = m.offsetHeight + 'px'; lis.forEach((l, i) => l.hidden = h[i]) }; P.trava();   // a busca não muda o tamanho do painel
    (MENU.matches && SIS.fino.matches ? I : m).focus({ preventScroll: true });   // no toque, o teclado não sobe sozinho
    I.oninput = () => {
      const t = limpo(I.value.trim()), pts = lis.map(l => { const [k, n, , , x] = DE[l.dataset.k], a = limpo(n), pal = [...a.split(/\s+/), ...limpo(x).split(/\s+/)]; return !t ? 1 : a.startsWith(t) ? 5 : a.split(/\s+/).some(w => w.startsWith(t)) ? 4 : a.includes(t) ? 3 : t.length > 1 && pal.some(w => w.startsWith(t)) ? 2 : 0 });
      lis.forEach((l, i) => { l.hidden = !pts[i]; l.classList.remove('alvo') }); m.classList.toggle('sem', !pts.some(Boolean)); m.querySelectorAll('.dk-c>section').forEach(s => s.classList.toggle('vz', ![...s.querySelectorAll('li')].some(l => !l.hidden)));
      const top = Math.max(...pts), k = t ? pts.indexOf(top) : -1; if (top && k >= 0) lis[k].classList.add('alvo');
      nada.hidden = !t || !!top; nada.textContent = nada.hidden ? '' : `Nenhuma tela com “${I.value.trim()}”.`; clearTimeout(I._t); I._t = setTimeout(() => { st.textContent = !t ? '' : top ? `${pl(vis().length, 'tela', 'telas')}. Enter abre ${DE[lis[k].dataset.k][1]}` : nada.textContent }, 350);
    };
    const escolhe = (li, lado) => { const k = li.dataset.k, ja = J.find(w => w.k === k); if (ja) { fechaPainel(false); ja.mostra(); return }   // já está ao lado: vai até ela
      if (lado && cabe(k) && PC.matches && J.length >= MAX) { SOM.tocar('erro', .4); clearTimeout(I._t); st.textContent = CHEIO; SIS.toast(CHEIO); return }
      if (lado && cabe(k) && PC.matches) { fechaPainel(false); abre(k); return } SOM.tocar('link', .7); vaiTela(k) };
    m.onclick = e => {
      if (e.target.closest('.dk-x')) return fechaPainel(); const li = e.target.closest('li'); if (!li) return;
      if (e.target.closest('.dk-ao')) return escolhe(li, true); if (e.target.closest('a')) { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); escolhe(li, e.shiftKey) }
    };
    m.onkeydown = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (I.value) { I.value = ''; I.oninput(); I.focus() } else fechaPainel(); return }
      if (e.key === 'Tab') { const f = [...m.querySelectorAll('button,a[href],input')].filter(x => x.offsetWidth), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus() } return }
      const li = e.target.closest('li');
      if (e.key === 'Enter' && e.target === I) { e.preventDefault(); if (e.repeat) return; const a = m.querySelector('li.alvo'); if (a) escolhe(a, e.shiftKey); else if (I.value.trim()) SOM.tocar('erro', .4); return }
      if (e.key === 'Enter' && li && e.target.matches('a')) { e.preventDefault(); if (!e.repeat) escolhe(li, e.shiftKey); return }
      if (!/^Arrow/.test(e.key)) { if (li && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' ') { I.focus() } return }
      const L = vis(); if (!L.length) return;
      if (e.target === I) { if (e.key === 'ArrowDown') { e.preventDefault(); (m.querySelector('li.alvo') || L[0]).querySelector('a').focus() } return }
      if (!li) return; e.preventDefault(); const r = li.getBoundingClientRect(), dir = e.key.slice(5), col = [...li.parentElement.children].filter(x => !x.hidden), i = col.indexOf(li); let n = null;
      if (dir === 'Down') n = col[i + 1]; else if (dir === 'Up') { n = col[i - 1]; if (!n) { I.focus(); return } }
      else { const o = L.map(x => [x, x.getBoundingClientRect()]).filter(([, y]) => dir === 'Right' ? y.left > r.left + 20 : y.left < r.left - 20), xs = o.map(([, y]) => y.left), alvo = dir === 'Right' ? Math.min(...xs) : Math.max(...xs); n = o.filter(([, y]) => Math.abs(y.left - alvo) < 20).sort((a, b) => Math.abs(a[1].top - r.top) - Math.abs(b[1].top - r.top))[0]?.[0] }
      if (n) { n.querySelector('a').focus(); SOM.tocar('passa', .3) }
    };
    v.onclick = () => fechaPainel();
  }
  function fechaPainel(volta = true) {
    if (!P) return; const { m, v, de, solta } = P; P = null; solta(); SIS.inerte(false); CX.inert = DO.inert = false; document.body.classList.remove('dk-aberto'); bt.setAttribute('aria-expanded', 'false'); m.inert = true; m.onclick = m.onkeydown = null;
    SIS.fechar(m, () => m.remove()); v.remove(); if (volta) (de && de.isConnected && de.offsetWidth ? de : bt).focus({ preventScroll: true });
  }
  function vaiTela(k) {
    if (!SIS.telas[k]) { fechaPainel(); k === 'pulso' ? SIS.ir(k) : PONTE.abre(k); return }
    if (SIS.atual() === k) { fechaPainel(); return } fechaPainel(false); SIS.irFoco(); location.hash = '#' + k;
  }
  // a mesma travessia da planta da Casa
  function entra(url, nome) {
    SIS.inerte(true); const L = document.createElement('div'); L.className = 'link'; L.setAttribute('role', 'status'); L.innerHTML = [520, 400, 300, 210, 140, 80].map((d, i) => `<i style="--d:${d}vmin;--t:${i * .06}s"></i>`).join('') + `<b>Entrando · ${nome}</b>`;
    document.body.append(L); setTimeout(() => { location.href = url }, calmo.matches ? 180 : 1250); setTimeout(() => { L.remove(); SIS.inerte(false) }, 7000);
  }

  /* ================= as janelas ao lado ================= */
  const BAIXO = matchMedia('(max-height:859px)'), CHEIO = 'Quatro janelas abertas. Feche uma para abrir outra', PE = 66, J = [], MAX = 4, K = 'devo-dk-janelas', LARG = 400, CAB = 44; let z = 1, CX = null, DO = null;
  const alto = () => BAIXO.matches ? 8 : 78, guarda = () => { try { sessionStorage.setItem(K, JSON.stringify(J.map(w => ({ k: w.k, x: w.x, y: w.y, min: w.min, z: +w.el.style.zIndex })))) } catch {} };
  const naFrente = () => J.filter(w => !w.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
  const titulo = k => DE[k]?.[1] || 'Janela';
  // tamanho e lugar sempre dentro da tela e acima da barra de baixo; em monitor baixo o conteúdo encolhe só um pouco (até 92%)
  const teto = () => Math.min(764, innerHeight - alto() - PE), piso = () => Math.min(560, teto());
  // o primeiro lugar livre: direita, esquerda e, por cima delas, um degrau (em tela baixa, só para o lado)
  const perto = (x, y, w) => J.some(j => j !== w && !j.min && Math.abs(j.x - x) < 30 && Math.abs(j.y - y) < 30);
  const lugar = () => { const L = [0, 1, 2, 3].map(n => [n > 2 && BAIXO.matches ? Math.max(innerWidth - 2 * LARG - 98, Math.min(392, innerWidth - 2 * LARG - 52)) : innerWidth - LARG - 28 - (n % 2) * (LARG + 24) - (n > 1 ? BAIXO.matches ? 46 : 34 : 0), alto() + (n > 1 && !BAIXO.matches ? 48 : 0)]); return L.find(([x, y]) => !perto(x, y)) || L[3] };
  function caixa(w) { w.x = Math.max(MENU.matches ? 92 : 8, Math.min(innerWidth - LARG - 10, w.x)); w.y = Math.max(8, Math.min(innerHeight - PE - piso(), w.y));
    const h = Math.min(teto(), innerHeight - PE - w.y), k = Math.max(.92, Math.min(1, (h - CAB) / 640));
    Object.assign(w.el.style, { width: LARG + 'px', height: h + 'px', left: w.x + 'px', top: w.y + 'px' }); w.f.style.zoom = k < 1 ? k.toFixed(3) : '';
  }
  function abre(k, o = {}) {
    if (!cabe(k) || !PC.matches) { SIS.ir(k); return null }
    const ja = J.find(w => w.k === k); if (ja) { ja.mostra(); return ja }
    if (agora() === k && !o.volta) { SOM.tocar('erro', .4); SIS.toast(`<b>${titulo(k)}</b> já é a tela principal`); return null }
    if (J.length >= MAX) { SOM.tocar('erro', .4); SIS.toast(CHEIO); return null }
    const el = document.createElement('section'), [lx, ly] = lugar(), id = 'dkw-' + k; el.className = 'dk-w'; el.setAttribute('role', 'group'); el.setAttribute('aria-labelledby', id);
    const u = new URL(location.href), pr = new URLSearchParams(); if (u.searchParams.has('foto')) pr.set('foto', ''); pr.set('janela', ''); pr.set('semintro', ''); pr.set('semaviso', '');
    el.innerHTML = `<header><span class="ic-j" aria-hidden="true">${ICONE[k]}</span><h2 id="${id}">${titulo(k)}</h2><span class="dk-bs"><button type="button" data-a="lado" aria-label="Passar ${titulo(k)} para o outro lado" title="Passar para o outro lado">${AC.lado}</button><button type="button" data-a="min" aria-label="Minimizar ${titulo(k)}" title="Minimizar">${AC.min}</button><button type="button" data-a="max" aria-label="Aumentar ${titulo(k)}: vira a tela principal" title="Aumentar">${AC.max}</button><button type="button" data-a="x" aria-label="Fechar ${titulo(k)}" title="Fechar">${AC.x}</button></span></header><div class="dk-q"><p class="dk-esp"><i aria-hidden="true">${ICONE[k]}</i>Abrindo…</p><iframe title="${titulo(k)}" ${o.min ? 'data-' : ''}src="quadro?${pr}#${k}"></iframe></div>`;
    const dono = document.activeElement, w = { k, el, f: el.querySelector('iframe'), x: o.x ?? lx, y: o.y ?? ly, min: false,
      frente() { if (+el.style.zIndex === z && el.classList.contains('na-frente')) return; el.style.zIndex = ++z; J.forEach(j => j.el.classList.toggle('na-frente', j === w)); pintaBarra(); guarda() },
      pronta() { el.classList.add('pronta') },
      foco() { try { w.f.focus({ preventScroll: true }); const h = w.f.contentDocument.querySelector('h1'); h && h.focus({ preventScroll: true }) } catch {} },
      mostra() { const era = w.min, s = w.f.dataset.src; w.min = false; el.hidden = false; if (s) { w.pede = true; delete w.f.dataset.src; w.f.src = s } w.frente(); pintaBarra(); guarda(); if (era) { rumo(); anima(el, 'vem'); SOM.tocar('abre', .45) } else { anima(el, 'acende'); SOM.tocar('toque', .5) } w.foco() },
      minimiza(volta = true, som = true) { w.min = true; el.classList.remove('na-frente'); if (som) SOM.tocar('fecha', .5); rumo(); anima(el, 'vai', () => { if (w.min) el.hidden = true }); pintaBarra(); guarda(); if (volta) DO.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }) },
      fecha(volta = true) { const i = J.indexOf(w); if (i < 0) return; J.splice(i, 1); SOM.tocar('fecha', .6); el.inert = true; anima(el, 'some', () => el.remove()); pintaBarra(); guarda(); if (volta) { const p = naFrente(); if (p) { p.frente(); p.foco() } else (o.de && o.de.isConnected && o.de.offsetWidth ? o.de : $('#miolo h1'))?.focus({ preventScroll: true }) } } };
    const rumo = () => { const r = DO.querySelector(`[data-k="${k}"]`).getBoundingClientRect(), e = el.getBoundingClientRect(); el.style.setProperty('--dx', r.left + r.width / 2 - e.left - e.width / 2 + 'px'); el.style.setProperty('--dy', r.top - e.top + 'px') };   // de onde sai e para onde vai
    CX.append(el); J.push(w); caixa(w); if (o.min) { w.min = true; el.hidden = true } if (!o.volta) { anima(el, 'nasce'); SOM.tocar('abre', .6); w.frente() } pintaBarra(); guarda();
    w.f.addEventListener('load', () => { setTimeout(w.pronta, 1500); const a = document.activeElement; if ((!o.volta || w.pede) && (!a || a === w.f || a === document.body || a === dono || el.contains(a))) w.foco() });
    el.querySelector('header').addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a || (e.detail && (w.coberta || e.timeStamp - w.veio < 320))) return; if (a === 'x') w.fecha(); if (a === 'min') w.minimiza(); if (a === 'max') principal(k); if (a === 'lado') { w.x = w.x + LARG / 2 > (innerWidth + 84) / 2 ? 92 : innerWidth - LARG - 28; const d = w.x === 92 ? 1 : -1; for (let i = 0; i < 3 && perto(w.x, w.y, w); i++) { w.x += d * (BAIXO.matches ? 46 : 34); if (!BAIXO.matches) w.y += 48 } el.classList.add('desliza'); caixa(w); guarda(); SOM.tocar('passa', .5); setTimeout(() => el.classList.remove('desliza'), 300) } });
    el.querySelector('header').addEventListener('dblclick', e => { if (!e.target.closest('button')) principal(k) });
    // janela com o título coberto: o primeiro clique só a traz para a frente (nunca fecha uma janela sem nome à vista)
    el.addEventListener('pointerdown', () => { const r = el.querySelector('h2').getBoundingClientRect(); w.coberta = !el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); if (w.coberta) w.veio = performance.now(); w.frente() }, true); el.addEventListener('focusin', () => w.frente()); arrasta(w);
    return w;
  }
  function anima(el, cls, fim) { clearTimeout(el._t); el.classList.remove('nasce', 'vem', 'vai', 'some', 'acende'); void el.offsetWidth; el.classList.add(cls); el._t = setTimeout(() => { el.classList.remove(cls); fim && fim() }, calmo.matches ? 0 : { nasce: 380, vem: 260, vai: 220, some: 200, acende: 420 }[cls]) }
  function arrasta(w) {
    const h = w.el.querySelector('header'); let a = null;
    h.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; a = { x: e.clientX - w.x, y: e.clientY - w.y }; h.setPointerCapture(e.pointerId); document.body.classList.add('dk-leva'); w.el.classList.add('leva') });
    h.addEventListener('pointermove', e => { if (!a) return; w.x = Math.max(92, Math.min(innerWidth - LARG - 10, e.clientX - a.x)); w.y = Math.max(8, Math.min(innerHeight - PE - piso(), e.clientY - a.y)); w.el.style.left = w.x + 'px'; w.el.style.top = w.y + 'px' });
    const solta = () => { if (!a) return; a = null; document.body.classList.remove('dk-leva'); w.el.classList.remove('leva'); w.el.classList.add('desliza'); caixa(w); setTimeout(() => w.el.classList.remove('desliza'), 300); guarda() }; h.addEventListener('pointerup', solta); h.addEventListener('pointercancel', solta); h.addEventListener('lostpointercapture', solta);
  }
  function pintaBarra() {
    document.body.classList.toggle('com-janelas', J.length > 0); DO.hidden = !J.length; const f = naFrente(), at = DO.contains(document.activeElement) ? document.activeElement.dataset : null, foco = !at ? '' : at.k ? `[data-k="${at.k}"]` : at.alto ? `[data-alto="${at.alto}"]` : 'todas' in at ? '[data-todas]' : '', n = $('#btSino .conta')?.textContent || '';
    J.forEach(j => j.el.classList.toggle('na-frente', j === f));
    DO.innerHTML = J.map(w => `<button type="button" data-k="${w.k}" class="${w.min ? 'min' : ''}${w === f ? ' on' : ''}" aria-label="${titulo(w.k)}: ${w.min ? 'minimizada' : w === f ? 'na frente' : 'aberta'}">${ICONE[w.k]}<span>${titulo(w.k)}</span></button>`).join('') + (J.filter(w => !w.min).length > 1 ? `<button type="button" class="so" data-todas aria-label="Minimizar todas as janelas" title="Minimizar todas">${AC.todas}</button>` : '')
      + `<span class="dk-fim"><time>${$('#dkH').textContent}</time>${['btTema', 'btSom'].map(id => { const b = $('#' + id); return `<button type="button" class="so" data-alto="${id}" aria-label="${b.getAttribute('aria-label')}"${b.hasAttribute('aria-pressed') ? ` aria-pressed="${b.getAttribute('aria-pressed')}"` : ''}>${b.innerHTML}</button>` }).join('')}<button type="button" class="so" data-alto="btSino" aria-label="Avisos${n ? `: ${n} ${n === '1' ? 'novo' : 'novos'}` : ''}">${ICONE.sino}${n ? `<b>${n}</b>` : ''}</button></span>`;
    if (foco) (DO.querySelector(foco) || DO.querySelector('button'))?.focus({ preventScroll: true });
  }
  // aumentar: a janela vira a tela principal
  function principal(k, pedido, win) { const w = win ? de(win) : J.find(j => j.k === k); if (w) w.fecha(false); if (pedido) SIS.pedido = { k, ...pedido }; SIS.irFoco(); if (SIS.atual() === k) document.dispatchEvent(new CustomEvent('pedido')); else SIS.ir(k) }
  const de = win => J.find(w => w.f.contentWindow === win);
  // caminho pedido de dentro de uma janela: true = já resolvido aqui fora
  function leva(k, win) {
    if (k === agora()) { SOM.tocar('toque', .5); const t = $('#miolo>.tela:not(.sai)'); de(win)?.minimiza(false); if (t) { anima(t, 'acende'); t.querySelector('h1')?.focus({ preventScroll: true }) } return true }
    if (!cabe(k)) { SIS.irFoco(); SIS.ir(k); return true }
    abre(k); return true;   // com quatro abertas, só avisa: nunca troca o que está dentro da janela
  }

  /* ================= montar ================= */
  window.DESK = { painel, vaiTela, lista: () => TODAS.flatMap(g => g[1]).filter(x => vista(x[0])).map(x => ({ k: x[0], nome: x[1], presa: presa(x[0]) })), entra, abre, leva, principal, de, J };
  SIS.aoMontar.push(() => {
    $('.menu').insertAdjacentHTML('beforeend', `<button type="button" class="dk-tudo" id="btTudo" aria-label="Todas as telas" aria-haspopup="dialog" aria-expanded="false" aria-keyshortcuts="Control+K"><span class="bola">${GRADE}</span><span class="rot" aria-hidden="true">Todas as telas</span></button>`);
    bt = $('#btTudo'); bt.classList.toggle('aqui', !!location.hash && !$('.menu a[aria-current]')); bt.onclick = () => { SOM.tocar('toque'); painel(bt) };
    $('.acoes').insertAdjacentHTML('beforebegin', '<p class="dk-hora"><time id="dkH"></time><span id="dkD"></span></p>');
    const hora = () => { const d = new Date(), dia = d, t = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); $('#dkH').textContent = t; $('#dkH').dateTime = t; $('#dkD').textContent = dia.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).replace(/\./g, '').replace(' de ', ' '); if (DO) { const t2 = DO.querySelector('time'); if (t2) t2.textContent = t } };
    const pulsa = () => { hora(); setTimeout(pulsa, 60200 - Date.now() % 6e4) }; pulsa(); document.addEventListener('visibilitychange', hora);
    document.body.insertAdjacentHTML('beforeend', '<div class="dk-js" id="dkJ"></div><nav class="dk-d" id="dkB" aria-label="Janelas e atalhos" hidden></nav>'); CX = $('#dkJ'); DO = $('#dkB');
    DO.onclick = e => { const al = e.target.closest('[data-alto]')?.dataset.alto; if (al) { SIS.voltaSino = al === 'btSino' ? () => DO.hidden ? null : DO.querySelector('[data-alto="btSino"]') : null; $('#' + al).click(); if (al !== 'btSino') { pintaBarra(); DO.querySelector(`[data-alto="${al}"]`).focus({ preventScroll: true }) } return } if (e.target.closest('[data-todas]')) { J.filter(w => !w.min).forEach((w, i) => w.minimiza(false, !i)); DO.querySelector('button')?.focus({ preventScroll: true }); return } const w = J.find(j => j.k === e.target.closest('button')?.dataset.k); if (!w) return; if (w.min || w !== naFrente()) w.mostra(); else w.minimiza() };
    const inerte = SIS.inerte; SIS.inerte = on => { inerte(on); CX.inert = DO.inert = on };
    // Shift + clique em qualquer caminho para uma tela abre ao lado
    document.addEventListener('click', e => { if (!e.shiftKey || !PC.matches || P) return; const a = e.target.closest?.('a[href^="#"]'); if (!a || !cabe(a.getAttribute('href').slice(1))) return; e.preventDefault(); e.stopImmediatePropagation(); abre(a.getAttribute('href').slice(1), { de: a }) }, true);
    new MutationObserver(() => J.length && BAIXO.matches && pintaBarra()).observe($('.acoes'), { subtree: true, childList: true });
    let tinha = false;
    addEventListener('keydown', e => { if (e.key === 'Escape') tinha = !!(P || jogando() || document.querySelector('.veu,.painel-sis,.sn-veu')) }, true);
    addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k' && MENU.matches) { e.preventDefault(); if (!e.repeat) painel(); return }
      if (e.key === 'Escape' && !e.repeat && !e.defaultPrevented && !tinha && PC.matches && naFrente() && !e.target.closest?.('input,textarea')) { e.preventDefault(); naFrente().fecha() }
    });
    addEventListener('hashchange', () => { fechaPainel(false); const k = location.hash.slice(1), w = J.find(j => j.k === (k === 'oficina' ? 'casa' : k)); if (w) w.fecha(false) });
    addEventListener('resize', () => { if (P) P.trava(); if (PC.matches) J.forEach(caixa) });
    // quem volta da Casa ou da Catedral encontra as janelas onde deixou
    try { const l = JSON.parse(sessionStorage.getItem(K) || '[]'), at = location.hash.slice(1).replace('oficina', 'casa'); if (PC.matches && Array.isArray(l)) l.sort((a, b) => a.z - b.z).forEach(o => { if (cabe(o.k) && o.k !== at) { const w = abre(o.k, { ...o, volta: true }); if (w) w.el.style.zIndex = ++z } }); const f = naFrente(); if (f) { f.el.classList.add('na-frente'); pintaBarra() } } catch {}
  });
})();

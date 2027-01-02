/* Avisos e o menu do jogador. Funções do jogo (components/devo/os/notifications.tsx):
   avisos que aparecem sozinhos (somem em ~5 s, tocar abre a tela de origem, X dispensa, no máximo 3 juntos)
   e a central de avisos (lista com origem, hora, título e corpo; "Limpar"; vazio = "Silêncio. Por enquanto.").
   No v3 o sino abre a central numa janela que desce da barra; a foto do jogador abre o menu dele (Inventário e Ajustes). */
(function () {
  const { SOM, ICONE, $ } = SIS;
  const esp = s => s;   // o que vem do jogo já chega limpo pela ponte.js; o resto é texto daqui mesmo
  const NOME = { inicio: 'Início', status: 'Status', votos: 'Deadly Votes', cartas: 'Cartas', arcanos: 'Arcanos', poco: 'Poço', casa: 'Casa', mensagens: 'Mensagens', calendario: 'Calendário', inventario: 'Inventário', ajustes: 'Ajustes', pulso: 'Pulso', trocas: 'Sala de Trocas', torres: 'Torres', corporacoes: 'Corporações', salao: 'Salão das Máscaras', jogos: 'Sala de Jogos', mesa: 'Mesa da equipe' };
  const TOAST_MS = 5200;
  // os avisos são os do jogo (até 30, gravados no save); "novo" = chegou depois da última vez que a central foi aberta neste aparelho
  const K = 'devo-v3-avisos-vistos', IR = { record: 'votos', virtudes: 'status' };
  let vistoAte = 0; try { vistoAte = +localStorage.getItem(K) || 0 } catch {}
  const dia = ms => { const d = new Date(ms), h = new Date(), n = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return n < 1 ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : n === 1 ? 'Ontem' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) };
  const le = () => PONTE.d.avisos.map(a => ({ id: a.id, app: IR[a.app] || a.app, hora: dia(a.em), titulo: a.titulo, corpo: a.corpo, tom: a.tom === 'danger' ? 'perigo' : '', novo: a.em > vistoAte, visita: a.visita }));
  let AV = le();
  document.addEventListener('ponte', () => { AV = le(); pintaSino() });
  addEventListener('storage', e => { if (e.key === K) { vistoAte = +e.newValue || 0; AV = le(); pintaSino() } });
  // a mensagem que já foi lida na conversa sai da conta do sino
  const lida = a => a.app === 'mensagens' && (PONTE.d.fios || []).some(f => (f.nome || f.n) === a.titulo && !f.novas);
  const novos = () => AV.filter(a => a.novo && !lida(a)).length;
  const icone = app => ICONE[app] || (app === 'calendario' ? ICONE.inicio : app === 'ajustes' ? (ICONE.engrenagem || ICONE.inicio) : ICONE.sino);
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const XIS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  function pintaSino() {
    const b = $('#btSino'); if (!b) return; const n = novos();
    b.querySelector('.ponto')?.remove(); b.querySelector('.conta')?.remove();
    if (n) b.insertAdjacentHTML('beforeend', `<span class="conta" aria-hidden="true">${n}</span>`);
    b.setAttribute('aria-label', n ? `Avisos: ${n} ${n === 1 ? 'novo' : 'novos'}` : 'Avisos');
  }
  function vaiPara(a) {
    if (a.visita && !PONTE.d.galo) return SIS.toast('Esta visita já aconteceu.');
    if (a.visita) { SIS.pedeAviso = true; if (SIS.atual() === 'inicio') document.dispatchEvent(new CustomEvent('sino')); else location.hash = '#inicio'; return }
    if (a.app && NOME[a.app]) SIS.ir(a.app);
  }

  /* ---------- painéis que descem da barra (central e menu do jogador) ---------- */
  let aberto = null;
  function fechaPainel(volta = true) {
    if (!aberto) return; const { el, dono, veu, modal, solta } = aberto; aberto = null; solta(); if (modal) SIS.inerte(false);
    if (el.contains(document.activeElement)) el.inert = true;   // o foco não fica preso num painel que está sumindo
    dono.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', fora, true); document.removeEventListener('keydown', tecla, true);
    el.classList.remove('abre-p'); el.classList.add('fecha-p'); veu.classList.add('sai'); SOM.tocar('fecha', .5);
    setTimeout(() => { el.remove(); veu.remove() }, SIS.calmo.matches ? 0 : 220);
    const pe = SIS.voltaSino?.(); SIS.voltaSino = null; if (volta) (pe || dono).focus({ preventScroll: true });   // aberta pelo sino da barra de baixo: o foco volta para lá
  }
  // tocar fora fecha; na central o foco volta ao sino (a não ser que o toque caia num controle)
  function fora(e) { if (aberto && !aberto.el.contains(e.target) && !aberto.dono.contains(e.target)) fechaPainel(!aberto.menu && !e.target.closest('a,button,[tabindex]')) }
  function tecla(e) {
    if (!aberto) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechaPainel(); return }
    // a central é um diálogo: o Tab gira dentro dela
    if (e.key === 'Tab' && !aberto.menu) { const f = [...aberto.el.querySelectorAll('button:not([aria-disabled="true"]),a[href]')]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus() } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() } return }
    if (aberto.menu && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) { const it = [...aberto.el.querySelectorAll('[role="menuitem"]')], k = it.indexOf(document.activeElement); const n = { ArrowDown: k + 1, ArrowUp: k - 1, Home: 0, End: it.length - 1 }[e.key]; e.preventDefault(); it[(n + it.length) % it.length].focus() }
    if (e.key === 'Tab' && aberto.menu) { e.preventDefault(); fechaPainel(true) }
  }
  // sair do painel para outra tela: o foco vai para o título da tela nova (ou volta ao botão, se a tela é a mesma)
  function sai(hash) { const mesma = !SIS.telas[hash.slice(1)] || location.hash === hash || (!location.hash && hash === '#inicio'); if (!mesma) SIS.irFoco(); fechaPainel(mesma) }
  function abrePainel(dono, html, cls, menu) {
    const era = aberto && aberto.dono === dono; fechaPainel(false); if (era) return null;
    const el = document.createElement('div'); el.className = 'painel-sis sis-janela ' + cls; el.innerHTML = LUZ + html;
    const veu = document.createElement('div'); veu.className = 'painel-veu'; veu.setAttribute('aria-hidden', 'true');
    document.body.append(veu, el); void el.offsetWidth; el.classList.add('abre-p');
    dono.setAttribute('aria-expanded', 'true'); aberto = { el, dono, menu, veu, solta: SIS.camada(() => fechaPainel()) };
    document.addEventListener('pointerdown', fora, true); document.addEventListener('keydown', tecla, true);
    SOM.tocar('abre', .55);
    return el;
  }

  /* ---------- a central de avisos ---------- */
  function central() {
    const b = $('#btSino');
    const el = abrePainel(b, '', 'central', false); if (!el) return;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'cenT'); aberto.modal = true; SIS.inerte(true);
    const cel = matchMedia('(max-width:760px)'), baixo = matchMedia('(max-height:720px)');
    let pag = 0, cabe = 9;   // cabe: quantos avisos entram inteiros nesta altura (medido depois de pintar)
    const pinta = () => {
      const n = AV.length, pp = Math.min(cel.matches ? (innerHeight >= 780 ? 5 : innerHeight >= 700 ? 4 : 3) : 5, cabe), tot = Math.max(1, Math.ceil(n / pp)); pag = Math.min(pag, tot - 1);
      const fatia = AV.slice(pag * pp, pag * pp + pp);
      el.innerHTML = LUZ + `
  <header class="cab-c"><p class="k">${n ? `${n} ${n === 1 ? 'aviso' : 'avisos'}` : 'Nenhum aviso'}</p><h2 id="cenT">Central de avisos</h2><button type="button" class="x-c" id="cenX" aria-label="Fechar a central">${XIS}</button></header>
  <div class="filete" aria-hidden="true"></div>
  ${n ? `<ul class="lista">${fatia.map((a, k) => `<li style="--k:${Math.min(k, 6)}" aria-setsize="${n}" aria-posinset="${pag * pp + k + 1}"><button type="button" class="av${a.tom === 'perigo' ? ' perigo' : ''}${a.novo ? ' novo' : ''}" data-id="${a.id}">
      <span class="orbe" aria-hidden="true">${icone(a.app)}</span>
      <span class="txt"><span class="meta"><span class="app">${NOME[a.app] || 'Sistema'}</span><span class="hora">${a.hora}</span></span><strong>${esp(a.titulo)}</strong><span class="corpo">${esp(a.corpo)}</span></span>
      ${a.novo ? '<i class="gm-novo" aria-hidden="true"></i><span class="so-leitor">, novo</span>' : ''}
    </button></li>`).join('')}</ul>`
        : `<div class="vazio"><span class="relogio" aria-hidden="true"><i></i>${ICONE.inicio}</span><p class="t">Silêncio. Por enquanto.</p><p class="s">Nenhum aviso do sistema. Quando o Anfitrião falar, aparece aqui.</p></div>`}
  <div class="pe">${tot > 1 ? `<div class="pag-c"><button type="button" class="seta" id="cenAnt" aria-label="Avisos anteriores, página ${pag + 1} de ${tot}"${pag ? '' : ' aria-disabled="true"'}>${ICONE.voltar}</button><p aria-live="polite" aria-atomic="true"><span class="so-leitor">Página </span><b>${pag + 1}</b><span aria-hidden="true"> / ${tot}</span><span class="so-leitor"> de ${tot}</span></p><button type="button" class="seta" id="cenPro" aria-label="Próximos avisos, página ${pag + 1} de ${tot}"${pag < tot - 1 ? '' : ' aria-disabled="true"'}>${ICONE.seta}</button></div>` : ''}<button type="button" class="bt mini" id="cenLimpa"${n ? '' : ' aria-disabled="true"'}><span>Limpar</span></button></div>`;
      const L_ = el.querySelector('.lista'), pe_ = el.querySelector('.pe'); if (L_ && pp > 1 && L_.offsetTop + L_.scrollHeight > pe_.offsetTop + 2) { cabe = pp - 1; return pinta() }
      el.querySelector('#cenLimpa').onclick = () => { if (!AV.length) return; SOM.tocar('toque'); limpa(); pinta(); el.querySelector('#cenLimpa').focus() };
      el.querySelector('#cenX').onclick = () => fechaPainel();
      // trocar de página: só o deslize (sem a cascata de abrir); pelas setas da lista o foco fica num aviso
      const vai = (d, daLista) => { const p = pag + d; if (p < 0 || p >= tot) return; pag = p; SOM.tocar('troca', .5); const id = d > 0 ? 'cenPro' : 'cenAnt'; pinta(); const L = el.querySelector('.lista'); L?.classList.add('sem-cascata', d > 0 ? 'vemD' : 'vemE'); ((!daLista && el.querySelector('#' + id + ':not([aria-disabled="true"])')) || el.querySelector('.av')).focus() };
      el.querySelector('#cenAnt')?.addEventListener('click', () => vai(-1)); el.querySelector('#cenPro')?.addEventListener('click', () => vai(1));
      el.querySelector('.lista')?.addEventListener('keydown', e => { if (e.key === 'ArrowRight') vai(1, true); if (e.key === 'ArrowLeft') vai(-1, true) });
      el.querySelectorAll('.av').forEach(x => x.onclick = () => { const a = AV.find(y => y.id === x.dataset.id); SOM.tocar('link', .7); sai(a.visita || !SIS.telas[a.app] ? location.hash || '#inicio' : '#' + a.app); vaiPara(a) });
    };
    pinta();
    (el.querySelector('.av') || el.querySelector('#cenLimpa')).focus({ preventScroll: true });
    // abrir a central marca tudo como lido (o losango some quando fecha)
    if (novos()) { vistoAte = Math.max(vistoAte, ...PONTE.d.avisos.map(a => a.em)); try { localStorage.setItem(K, vistoAte) } catch {} AV.forEach(a => a.novo = false); pintaSino() }
  }
  function limpa() { PONTE.limpaAvisos(); AV = []; pintaSino() }

  /* ---------- aviso que aparece sozinho ---------- */
  // doJogo: o aviso já está na lista do jogo (chega pela ponte); os daqui só aparecem
  // um por vez, e nunca por cima de uma janela aberta: espera a vez (o perigo passa na frente); na fila cabem três, o resto fica na lista do sino
  const FILA = []; let anda = 0;
  const ocupado = () => !!document.querySelector('#toasts .notif:not(.sai)') || [...document.querySelectorAll('[aria-modal="true"]')].some(x => x.getClientRects().length);
  function daVez() { clearTimeout(anda); if (!FILA.length) return; if (ocupado()) { anda = setTimeout(daVez, 400); return } mostra(FILA.shift()); if (FILA.length) anda = setTimeout(daVez, 400) }
  function notifica(n) { if (n.tom === 'danger' || n.tom === 'perigo' || (!FILA.length && !ocupado())) return mostra(n); pintaSino(); FILA.push(n); if (FILA.length > 3) FILA.shift(); daVez() }
  function mostra({ id, app = 'inicio', titulo, corpo = '', tom, visita }) {
    app = IR[app] || app; if (tom === 'danger') tom = 'perigo';
    const a = { id: id || 'n' + Date.now(), app, titulo, corpo, tom, visita }; pintaSino(); if (tom !== 'perigo' && document.querySelector('.ch-vn')) return;   // numa cena, o aviso não cobre o rosto de ninguém: fica na lista do sino
    const box = $('#toasts'); while (box.querySelectorAll('.notif:not(.sai)').length >= 3) box.querySelector('.notif:not(.sai)')._sai();
    // o #toasts já anuncia (aria-live); o aviso de perigo usa alert para furar a fila
    const t = document.createElement('div'); t.className = 'notif' + (tom === 'perigo' ? ' perigo' : ''); if (tom === 'perigo') t.setAttribute('role', 'alert');
    t.innerHTML = `<span class="borda" aria-hidden="true"></span><button type="button" class="abre-n"><span class="orbe" aria-hidden="true">${icone(app)}</span><span class="txt"><span class="meta"><span class="k">Notificação do Sistema</span><span class="app">${NOME[app] || ''}</span></span><strong>${esp(titulo)}</strong>${corpo ? `<span class="corpo">${esp(corpo)}</span>` : ''}</span></button><button type="button" class="x" aria-label="Dispensar aviso"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><span class="tempo-n" aria-hidden="true"></span>`;
    box.append(t); tom === 'perigo' ? SOM.tocar('aviso', .8, .6) : SOM.tocar('aviso', .7);   // perigo é o aviso mais grave, não o bip de botão recusado
    let tm = setTimeout(sai, TOAST_MS), resta = TOAST_MS, ini = Date.now(), parado = false;
    // o tempo pausa com o mouse, o foco ou a aba escondida (o aviso não some sem ninguém ver)
    const pausa = () => { if (parado) return; parado = true; clearTimeout(tm); resta -= Date.now() - ini; t.classList.add('pausa') };
    const segue = () => { if (!parado || t.matches(':hover') || t.contains(document.activeElement) || document.hidden) return; parado = false; ini = Date.now(); t.classList.remove('pausa'); tm = setTimeout(sai, Math.max(800, resta)) };
    const aba = () => document.hidden ? pausa() : segue();
    t.addEventListener('pointerenter', pausa); t.addEventListener('pointerleave', segue); t.addEventListener('focusin', pausa); t.addEventListener('focusout', () => setTimeout(segue));
    document.addEventListener('visibilitychange', aba); if (document.hidden) pausa();
    function sai() { if (t.classList.contains('sai')) return; clearTimeout(tm); if (t.contains(document.activeElement)) $('#btSino')?.focus({ preventScroll: true }); document.removeEventListener('visibilitychange', aba); t.classList.add('sai'); setTimeout(() => t.remove(), SIS.calmo.matches ? 0 : 260) }
    t._sai = sai; t._guarda = () => { sai(); return { id, app, titulo, corpo, tom, visita } };
    t.querySelector('.x').onclick = () => { SOM.tocar('fecha', .5); sai() };
    t.querySelector('.abre-n').onclick = () => { const alvo = a.visita ? '#inicio' : '#' + app; if (SIS.telas[a.visita ? 'inicio' : app] && (location.hash || '#inicio') !== alvo) SIS.irFoco(); sai(); vaiPara(a) };
  }

  /* ---------- o menu do jogador (a foto na barra) ---------- */
  function menuJogador() {
    const b = $('#btEu'); SIS.pfPerto();   // enquanto se escolhe, o Perfil já vai ficando pronto
    const el = abrePainel(b, `
  <p class="quem"><span class="k">Sessão ativa</span><span class="t">Tempo no pulso · <b>${SIS.fmtTempo(SIS.EST.tempoMin)}</b></span></p>
  <div class="filete" aria-hidden="true"></div>
  <ul role="menu" aria-label="Menu do jogador">
    <li role="none"><a role="menuitem" href="#pulso"><span class="orbe" aria-hidden="true">${ICONE.inicio}</span><span><strong>Pulso</strong><small>Seu tempo de vida</small></span></a></li>
    <li role="none"><a role="menuitem" href="#perfil"><span class="orbe" aria-hidden="true">${ICONE.status}</span><span><strong>Perfil</strong><small>Foto, convites, diário e coleção</small></span></a></li>
    <li role="none"><a role="menuitem" href="#inventario"><span class="orbe" aria-hidden="true">${ICONE.mochila}</span><span><strong>Inventário</strong><small>Cartas e itens</small></span></a></li>
    <li role="none"><a role="menuitem" href="#ajustes"><span class="orbe" aria-hidden="true">${ICONE.engrenagem}</span><span><strong>Ajustes</strong><small>Som, tema, app e sessão</small></span></a></li>
    <li role="none"><a role="menuitem" href="#atendimento"><span class="orbe" aria-hidden="true">${ICONE.mensagens}</span><span><strong>Falar com a equipe</strong><small>${PONTE.d.sac ? 'Resposta nova' : 'Dúvida, problema ou denúncia'}</small></span></a></li>
  </ul>`, 'menu-eu', true);
    if (!el) return;
    el.querySelectorAll('[role="menuitem"]').forEach(a => a.addEventListener('click', e => { SOM.tocar('link', .7); if (a.hash === '#atendimento') { e.preventDefault(); fechaPainel(); return PONTE.depois(() => SIS.atendimento()) } sai(a.getAttribute('href')) }));
    el.querySelector('[role="menuitem"]').focus({ preventScroll: true });
  }

  // ícones (camadas, como os do menu)
  const sv = d => `<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  ICONE.mochila = sv('<path class="f" d="M7.6 12.4c0-4.4 3.8-7.4 8.4-7.4s8.4 3 8.4 7.4V27.6H7.6z"/><path d="M7.6 12.4c0-4.4 3.8-7.4 8.4-7.4s8.4 3 8.4 7.4V27.6H7.6z"/><path d="M12.2 5.6V4.4a3.8 3.8 0 0 1 7.6 0v1.2"/><path class="o" d="M7.6 16.2h16.8M9.4 13.4q6.6-2.6 13.2 0"/><path d="M12.4 16.2v4.6h7.2v-4.6"/><path class="o" d="M4.4 15.4v9.6h3.2M27.6 15.4v9.6h-3.2M10.6 27.6v-3.4M21.4 27.6v-3.4"/><path class="g" d="M16 17.2l1.6 1.6-1.6 1.6-1.6-1.6z"/>');
  if (!ICONE.engrenagem) ICONE.engrenagem = sv('<path class="f" d="M14.2 3.5h3.6l.7 3.4 2.6 1.1 2.9-1.9 2.6 2.6-1.9 2.9 1.1 2.6 3.4.7v3.6l-3.4.7-1.1 2.6 1.9 2.9-2.6 2.6-2.9-1.9-2.6 1.1-.7 3.4h-3.6l-.7-3.4-2.6-1.1-2.9 1.9-2.6-2.6 1.9-2.9-1.1-2.6-3.4-.7v-3.6l3.4-.7 1.1-2.6-1.9-2.9 2.6-2.6 2.9 1.9 2.6-1.1z"/><path d="M14.2 3.5h3.6l.7 3.4 2.6 1.1 2.9-1.9 2.6 2.6-1.9 2.9 1.1 2.6 3.4.7v3.6l-3.4.7-1.1 2.6 1.9 2.9-2.6 2.6-2.9-1.9-2.6 1.1-.7 3.4h-3.6l-.7-3.4-2.6-1.1-2.9 1.9-2.6-2.6 1.9-2.9-1.1-2.6-3.4-.7v-3.6l3.4-.7 1.1-2.6-1.9-2.9 2.6-2.6 2.9 1.9 2.6-1.1z"/><circle cx="16" cy="16" r="5.4"/><circle class="o" cx="16" cy="16" r="8.4"/><path class="g" d="M16 13.8l2.2 2.2-2.2 2.2-2.2-2.2z"/>');

  // uma janela importante vai abrir: o que estava na tela volta para a fila e aparece inteiro depois dela
  SIS.guardaAvisos = () => { const v = [...document.querySelectorAll('#toasts .notif:not(.sai):not(.perigo)')].map(t => t._guarda()); if (v.length) { FILA.unshift(...v); FILA.length = Math.min(3, FILA.length); clearTimeout(anda); anda = setTimeout(daVez, 600) } };
  SIS.notifica = notifica; SIS.limpaAvisos = limpa; SIS.centralAvisos = central;
  (SIS.aoMontar = SIS.aoMontar || []).push(() => {
    pintaSino();
    $('#btSino').onclick = () => { SOM.tocar('toque'); central() };
    $('#btSino').setAttribute('aria-haspopup', 'dialog'); $('#btSino').setAttribute('aria-expanded', 'false');
    $('#btEu').onclick = () => { SOM.tocar('toque'); menuJogador() };
    addEventListener('hashchange', () => fechaPainel(false));
  });
})();

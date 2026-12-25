/* Advertência, suspensão e banimento: o que a pessoa vê ao entrar (app/conta) e a prévia dentro da Mesa (pedido do Rup, NOTAS-RUP-02-11.md, item 2).
   Na página do aviso roda sozinho, sem o Sistema em volta; na Mesa usa o som e o leitor de lá. */
(function () {
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const longa = s => new Date(s + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }), falta = s => Math.max(1, Math.round((new Date(s + 'T12:00') - new Date().setHours(12, 0, 0, 0)) / 864e5));
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>', som = (n, v) => window.SIS?.SOM?.tocar(n, v);
  const TIT = { adv: 'Advertência', susp: 'Conta suspensa', ban: 'Conta banida' };
  const html = (s, nome, previa) => { const perm = s.t !== 'adv' && !s.ate, H = previa ? 'h3' : 'h1', n = s.ate ? falta(s.ate) : 0, id = k => previa ? '' : ` id="${k}"`;
    return `<div class="sn t-${s.t}${previa ? ' pv' : ''}"><img src="/v3/img-mesa/sn-${s.t}.webp" alt="" width="128" height="128"><div class="sn-t"><small>Deadly Vote Record System${nome ? `<i class="su-sp"> · </i><span class="su-nq">${esc(nome)}</span>` : ''}</small><${H} class="sn-h"${id('snT')}${previa ? '' : ' tabindex="-1"'}>${TIT[s.t]}</${H}><p${id('snD')}>${s.t === 'adv' ? `A equipe registrou uma advertência na sua conta.${s.mais ? s.mais === 1 ? ' Há mais uma depois desta.' : ` Há mais ${s.mais} depois desta.` : ''}` : s.t === 'susp' ? perm ? `Sua conta foi suspensa por tempo indeterminado.${s.parado ? ' Seu Tempo está parado.' : ''}` : 'Sua conta foi suspensa até a data abaixo.' : perm ? 'Sua conta foi banida permanentemente.' : 'Sua conta foi banida até a data abaixo.'}</p></div>${s.t === 'adv' ? '' : `<dl${id('snP')}><dt>${perm ? 'Duração' : 'Retorno'}</dt><dd>${perm ? s.t === 'ban' ? 'Permanente' : 'Sem data de retorno' : `${longa(s.ate)}<small>${n === 1 ? 'falta 1 dia' : `faltam ${n} dias`}${s.parado ? ' · seu Tempo está parado' : ''}</small>`}</dd></dl>`}<${previa ? 'h4' : 'h2'} class="sn-r">Motivo</${previa ? 'h4' : 'h2'}><div class="sn-m"${id('snM')} data-m="${esc(s.motivo)}"></div></div>` };
  /* as páginas do motivo, para quando o leitor do Sistema não está em volta (mesmas classes, mesmo jeito) */
  function folheia(box, t, rotulo) {
    const S = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${d}"/></svg>`;
    box.classList.add('cd-leitor'); box.innerHTML = `<div class="lt-v" role="region" aria-label="${rotulo}"><div class="lt-c">${t}</div></div><div class="lt-n"><button type="button" class="lt-b" aria-label="Página anterior">${S('M15 5l-7 7 7 7')}</button><span class="lt-p" aria-live="polite"></span><button type="button" class="lt-b" aria-label="Próxima página">${S('M9 5l7 7-7 7')}</button></div>`;
    const V = box.querySelector('.lt-v'), C = box.querySelector('.lt-c'), N = box.querySelector('.lt-n'), P = box.querySelector('.lt-p'), [A, B] = box.querySelectorAll('.lt-b'); let p = +box.dataset.p || 0, tot = 1, x0 = null;
    const poe = () => { box.dataset.p = p; C.style.transform = `translateX(${-p * (V.clientWidth + 40)}px)`; P.innerHTML = `<span class="so-leitor">Página </span>${p + 1} / ${tot}`; A.setAttribute('aria-disabled', p === 0); B.setAttribute('aria-disabled', p === tot - 1) }, vai = d => { const n = p + d; if (n >= 0 && n < tot) { p = n; poe() } };
    const mede = () => { const w = V.clientWidth; if (!w) return; C.style.columnWidth = w + 'px'; tot = Math.max(1, Math.round((C.scrollWidth + 40) / (w + 40))); N.hidden = tot === 1; p = Math.min(p, tot - 1); poe() };
    A.onclick = () => vai(-1); B.onclick = () => vai(1); V.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' ? null : e.clientX }); V.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) vai(e.clientX < x0 ? 1 : -1); x0 = null });
    const ro = new ResizeObserver(() => requestAnimationFrame(mede)); ro.observe(V); mede(); document.fonts?.ready.then(mede); document.fonts?.addEventListener('loadingdone', mede); return () => ro.disconnect();
  }
  /* o motivo aparece inteiro quando cabe; só vira páginas quando é longo */
  const monta = (n, folga = 0) => { const m = n.querySelector('.sn-m'), t = m.dataset.m.split(/\n+/).map(x => `<p>${esc(x)}</p>`).join(''), pv = n.classList.contains('pv'), max = folga + (innerHeight < 480 ? pv ? 148 : 120 : innerHeight < 701 ? 76 : pv ? 104 : 136); m.className = 'sn-m'; m.style.height = ''; m.innerHTML = `<div>${t}</div>`; const alto = m.firstElementChild.offsetHeight; m.classList.toggle('longo', alto > 128); if (alto <= max + 1) return; m.style.height = Math.max(max, 92) + 'px'; return window.CD ? CD.leitor(m, t, 'Motivo', 'not all') : folheia(m, t, 'Motivo') };

  /* a página do aviso: nada do jogo está carregado atrás. Só sai lendo (advertência) ou saindo da conta */
  function pagina(s, nome, volta) {
    document.getElementById('snReserva')?.remove();
    const d = document.createElement('div'), nasceu = performance.now(), adv = s.t === 'adv', NOME = adv ? 'Entendi' : 'Sair da conta'; d.className = 'sn-veu'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'snT'); d.setAttribute('aria-describedby', adv ? 'snD snM' : 'snD snP snM');
    d.innerHTML = `<section class="sis-janela sn-jan">${LUZ}${html(s, nome)}<div class="sn-pe"><p class="sn-er" role="status"></p><button type="button" class="me-gr"><span>${NOME}</span></button></div></section>`; document.body.append(d);
    /* na página, o motivo cresce até a janela ocupar a altura da tela: longo, vira o mínimo de páginas */
    const arma = () => { const n = d.querySelector('.sn'), solta1 = monta(n), sobra = innerHeight - 32 - d.querySelector('.sn-jan').offsetHeight; if (!solta1 || sobra < 24) return solta1; solta1(); return monta(n, sobra) };
    let solta = arma(), larg = innerWidth + 'x' + innerHeight; const b = d.querySelector('.me-gr'), er = d.querySelector('.sn-er'), rot = b.firstElementChild; d.querySelector('#snT').focus({ preventScroll: true });
    addEventListener('resize', () => { const l = innerWidth + 'x' + innerHeight; if (l === larg) return; larg = l; const f = [...d.querySelectorAll('.lt-b')].indexOf(document.activeElement); solta?.(); solta = arma(); if (f >= 0) (d.querySelectorAll('.lt-b')[f] || b).focus({ preventScroll: true }) });
    const pede = (url, corpo) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo), signal: AbortSignal.timeout?.(12000) }).then(r => { if (!r.ok && r.status !== 401) throw 0 });
    /* um toque que já vinha para a tela de baixo não pode confirmar a leitura */
    b.onclick = async () => {
      if (performance.now() - nasceu < 800 || b.getAttribute('aria-disabled')) return; b.setAttribute('aria-disabled', 'true'); er.className = 'sn-er'; er.textContent = rot.textContent = adv ? 'Entrando…' : 'Saindo…';
      try { await (adv ? pede('/api/conta', { action: 'lida', id: s.id }) : pede('/api/auth/sign-out', {})); location.replace(adv ? volta : '/') }
      catch { b.removeAttribute('aria-disabled'); rot.textContent = NOME; er.className = 'sn-er on'; er.textContent = 'Sem resposta do servidor. Confira a conexão e toque de novo.' }
    };
    /* a equipe encerrou, ou o dia do retorno chegou, com esta página aberta: volta sozinho ao jogo */
    if (!adv) { const ve = () => document.hidden || b.getAttribute('aria-disabled') || fetch('/api/conta').then(r => r.ok ? r.json() : null).then(r => { if (r && r.sessao && !r.fora) location.replace(volta) }, () => {}); document.addEventListener('visibilitychange', ve); setInterval(ve, 60000) }
  }
  window.SANCAO = { html, monta, pagina };
  const n = document.getElementById('sancao'); if (n) { const x = JSON.parse(n.textContent); pagina(x.s, x.nome, x.volta) }
})();

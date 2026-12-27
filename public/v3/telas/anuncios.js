/* Anúncios no Início: uma faixa pequena acima do painel, só quando há anúncio (dono, 24/12).
   A lista vem do servidor (/api/anuncios), já limpa pela ponte: os escritos pela equipe e os eventos dos próximos 14 dias. */
(function () {
  const { SOM } = SIS, Q = new URLSearchParams(location.search), IR = { record: 'votos', virtudes: 'status' };
  const FIG = a => `img-mesa/${{ calendario: 'ic-calendario', salao: 'fig-mascara', poco: 'p-dracma', cartas: 'verso', arcanos: 'verso' }[a.app] || 'ic-anuncios'}.webp`, ar = (a, lado) => PONTE.arte(a.arte, lado);
  const lista = () => PONTE.d.anuncios.map(a => ({ id: a.id, k: a.kicker, t: a.titulo, x: a.texto, app: a.app, arte: ar(a) ? a.arte : null }));
  const seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M4.5 9.5L7 12l-2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"/></svg>';
  const nomeApp = k => ({ calendario: 'Calendário', casa: 'Casa', jogos: 'Sala de Jogos', salao: 'Salão das Máscaras', poco: 'Poço dos Milagres', torres: 'Torres de Ruptura', record: 'Deadly Votes', cartas: 'Cartas', arcanos: 'Arcanos', corporacoes: 'Corporações' })[k];

  SIS.faixaAnuncios = el => {
    const L = lista(); if (!L.length) return null;
    const holo = el.querySelector('.holo'), f = document.createElement('div'); let i = Math.min(el._anu || 0, L.length - 1), tempo = null, deu = 0;
    f.className = 'anu'; f.setAttribute('role', 'region'); f.setAttribute('aria-label', 'Anúncios');
    f.innerHTML = `<button type="button" class="anu-b" id="anuAbre" aria-haspopup="dialog"><i aria-hidden="true"></i><span class="anu-t"></span></button>${L.length > 1 ? `<button type="button" class="anu-p" id="anuProx" aria-label="Próximo anúncio"><b></b>${seta}</button>` : ''}<span class="so-leitor" role="status"></span>`;
    const bt = f.querySelector('.anu-b'), tx = f.querySelector('.anu-t'), pr = f.querySelector('.anu-p');
    const pinta = () => { const a = L[i]; el._anu = i; f.querySelector('i').innerHTML = `<img src="${a.arte ? ar(a, 256) : FIG(a)}" alt=""${a.arte ? ' class="ch"' : ''}>`; tx.innerHTML = `<small>${a.k}</small><b>${a.t}</b>`; if (pr) { pr.querySelector('b').textContent = `${i + 1}/${L.length}`; pr.setAttribute('aria-label', `${i + 1}/${L.length}, próximo anúncio`) } };
    const vai = n => { i = (n + L.length) % L.length; pinta(); if (!SIS.calmo.matches) [f.querySelector('i'), tx].forEach(n => n.animate([{ opacity: 0, transform: 'translateX(10px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.9,.2,1)' })); const px = L[(i + 1) % L.length]; if (px.arte) new Image().src = PONTE.cru(ar(px, 256)) };
    /* passa sozinha só uma volta; tocar ou focar a faixa para de vez */
    const para = () => { clearInterval(tempo); tempo = null };
    /* conta só o tempo livre: qualquer bloqueio zera os 7 s */
    let livre = 0; if (L.length > 1 && !SIS.calmo.matches) tempo = setInterval(() => { if (document.hidden || f.matches(':hover') || document.querySelector('.veu') || el.classList.contains('antes')) { livre = 0; return } if (++livre < 7) return; livre = 0; vai(i + 1); if (++deu >= L.length) para() }, 1000);
    f.addEventListener('pointerdown', para); f.addEventListener('focusin', para);
    if (pr) pr.onclick = () => { vai(i + 1); SOM.tocar('passa', .5); f.querySelector('[role=status]').textContent = `${i + 1} de ${L.length}: ${PONTE.cru(L[i].t)}` };
    bt.onclick = () => janela(L, i, n => { i = n; pinta() }, bt);
    pinta(); holo.prepend(f); holo.classList.add('com-anu');
    const cala = notifica(bt);
    return () => { para(); cala() };
  };

  /* a placa do anúncio: a mesma das mensagens do Sistema. Serve à janela e a "Como aparece", na Mesa */
  const AMPLIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8.500l3.500 3.500-3.500 3.500L8.500 12z" fill="currentColor"/></svg>';
  /* o selo das mensagens com a exclamação mais cheia: aqui ela é o que a pessoa reconhece */
  const SELO = [['M21.6 13.6h4.8l-1.1 11.2h-2.6z', 'M20 10.8h8l-1.8 14.8h-4.4z'], ['M21.6 13.6h2.4l-.5 11.2h-.8z', 'M20 10.8h3.6l-.4 14.8h-1.400z'], ['M24 26.8L26.5 30L24 33.2L21.5 30z', 'M24 27.4L27.6 31.7L24 36L20.4 31.7z'], ['M24 26.8L26.5 30L24 29.4z', 'M24 27.4L27.6 31.7L24 30.8z']].reduce((s, [a, b]) => s.replace(a, b), SIS_ORN.alerta);
  const CTL = '<svg viewBox="0 0 30 14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 7h9M19 2l9 10M28 2l-9 10"/></svg>';
  const cabeca = (a, fim = '') => `<header class="an-cab"><span class="ex" aria-hidden="true">${SELO}</span><b>${a.k === 'Anúncio' ? 'Anúncio' : 'Evento'}</b>${a.k === 'Anúncio' ? '' : `<small>${a.k}</small>`}${fim}</header>`;
  const miolo = (a, src, { id = '', toca = false } = {}) => `<h2${id && ` id="${id}"`}>${a.t}</h2>${src ? toca ? `<button type="button" class="an-ft" data-ft aria-label="Ver a imagem inteira"><img src="${src}" alt=""><i aria-hidden="true">${AMPLIA}</i></button>` : `<span class="an-ft"><img src="${src}" alt=""></span>` : ''}${a.x ? `<p${id && ' id="anX"'}>${a.x}</p>` : ''}`;
  SIS.placaAnuncio = (a, src, abre) => `<article class="anu-q anu-m"><span class="sis-luz" aria-hidden="true"><span class="sis-orn cab"></span></span>${cabeca(a, `<span class="an-ctl" aria-hidden="true">${CTL}</span>`)}<div class="an-c">${miolo(a, src)}${abre ? `<span class="an-ab">Abre: ${abre}</span>` : ''}</div></article>`;

  /* ---------- a notificação: um anúncio novo da equipe se abre sozinho no Início, uma vez por conta ---------- */
  const novas = () => lista().filter(a => a.id.startsWith('o-') && !APRESENTA.visto('an:' + a.id.slice(2)));
  const viu = a => { if (a.id.startsWith('o-') && !APRESENTA.visto('an:' + a.id.slice(2))) APRESENTA.anota('an:' + a.id.slice(2)) };
  SIS.temAnuncioNovo = () => !Q.has('semaviso') && novas().length > 0;   // o guia dos quadradinhos espera a vez
  const livre = () => !document.hidden && !SIS.segura && SIS.atual() === 'inicio' && !document.documentElement.classList.contains('coberto') && !document.querySelector('.veu,.t-inicio.antes,.intro,.link,.painel-sis,.dk-m,.apr,dialog[open]');
  function notifica(bt) {
    let t = 0, calma = 0, fim = false; if (!SIS.temAnuncioNovo()) return () => {};
    const GESTOS = ['pointerdown', 'keydown', 'wheel', 'scroll'], mexeu = () => { calma = 0 }, solta = () => { fim = true; clearTimeout(t); GESTOS.forEach(g => removeEventListener(g, mexeu, true)) };
    GESTOS.forEach(g => addEventListener(g, mexeu, { capture: true, passive: true }));
    (function ronda() { t = setTimeout(async () => { if (fim || !bt.isConnected) return solta(); calma = livre() ? calma + 1 : 0; const N = novas(); if (!N.length) return solta(); if (calma < 5) return ronda(); if (await janela(N, 0, () => {}, bt, () => !fim && calma >= 5)) return solta(); calma = 0; if (!fim) ronda() }, 450) })();   // a visita à porta fala primeiro
    return solta;
  }

  /* o anúncio inteiro */
  async function janela(L, i, volta, origem, sozinha = null) {   // sozinha: diz se ela ainda pode entrar sem ninguém ter pedido
    if (document.querySelector('.veu') || origem.getAttribute('aria-busy') === 'true') return false; if (!sozinha) { SOM.tocar('toque', .5); origem.setAttribute('aria-busy', 'true') }
    const v = document.createElement('div'); v.className = 'veu'; let fechando = false, vez = 0, nasceu = Infinity, mostrado = L[i];
    v.innerHTML = `<section class="jan sis-janela anu-n anu-q" role="${sozinha ? 'alertdialog' : 'dialog'}" aria-modal="true" aria-labelledby="anT" aria-describedby="anX" tabindex="-1" hidden><span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><div class="an-h"></div><div class="an-c" id="anQ" aria-live="polite"></div><div class="an-pe">${L.length > 1 ? `<div class="anu-pg"><button type="button" class="vt" aria-label="Anterior">${seta}</button><b></b><button type="button" class="fr" aria-label="Próximo">${seta}</button></div>` : ''}<button type="button" class="bt" data-f><span>Fechar</span></button><button type="button" class="bt sim" data-ir hidden><span></span></button></div></section>`;
    const j = v.querySelector('.jan'), q = v.querySelector('.an-c'), foto = a => a.arte ? ar(a) : '';
    /* a imagem chega antes da placa, para nada pular; se demorar, o texto vem primeiro e ela entra quando chegar */
    const carrega = (a, espera = 20000) => foto(a) ? Promise.race([new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = PONTE.cru(foto(a)) }), new Promise(ok => setTimeout(ok, espera, 'tarda'))]) : Promise.resolve(null);
    const pinta = async tarde => {
      const a = L[i], eu = tarde ? vez : ++vez; let im = tarde || await carrega(a, sozinha && eu === 1 ? 2500 : 600); if (im === 'tarda') { carrega(a).then(x => { if (x?.src && eu === vez && !fechando) pinta(x) }); im = null } const n = nomeApp(a.app), ir = v.querySelector('[data-ir]'), pg = v.querySelector('.anu-pg b'); if (eu !== vez || fechando) return; mostrado = a;
      v.querySelector('.an-h').innerHTML = cabeca(a, `<button type="button" class="an-ctl" data-f aria-label="Fechar" tabindex="-1">${CTL}</button>`);
      q.classList.toggle('alta', !!im && im.naturalHeight > im.naturalWidth * 1.05); q.innerHTML = miolo(a, im ? foto(a) : '', { id: 'anT', toca: true }) + (L.length > 1 ? `<i class="so-leitor">${i + 1} de ${L.length}</i>` : '');
      if (pg) pg.textContent = `${i + 1} / ${L.length}`; ir.hidden = !n; ir.firstChild.textContent = n ? `Abrir ${n}` : ''; if (v.isConnected) viu(a);
      if (tarde) nasceu = performance.now();   // a foto empurrou os botões: um toque dado antes disso não vale
      if (eu > 1 && !tarde) { j.classList.remove('troca'); void j.offsetWidth; j.classList.add('troca') }
    };
    const adianta = () => carrega(L[(i + 1) % L.length]);
    const passa = d => { j.classList.toggle('volta', d < 0); i = (i + d + L.length) % L.length; pinta(); adianta(); SOM.tocar('passa', .5) };
    let solta = () => {};
    const fecha = depois => { if (fechando) return; fechando = true; solta(); removeEventListener('hashchange', some); if (sozinha) L.forEach(viu); SIS.fechar(j, () => { v.remove(); volta(i); if (origem.isConnected) origem.focus({ preventScroll: true }); depois && depois() }) };
    const some = () => { fechando = true; v.remove(); SIS.inerte?.(false) };
    v.onclick = e => { if (e.detail && performance.now() - nasceu < 450) return; if (e.target === v) return fecha(); const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('vt')) passa(-1); else if (b.classList.contains('fr')) passa(1); else if ('ft' in b.dataset) { const im = document.createElement('span'); im.innerHTML = `<img src="${foto(mostrado)}" alt="Imagem do anúncio: ${mostrado.t}">`; SIS.fotoSac.ver(im) } else if ('f' in b.dataset) fecha(); else if ('ir' in b.dataset) { SOM.tocar('confirma'); const k = mostrado.app; fecha(() => SIS.ir(IR[k] || k)) } };
    v.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); fecha() } if (e.key === 'Tab') { const b = [...v.querySelectorAll('button:not([hidden],[tabindex="-1"])')], k = b.indexOf(document.activeElement); e.preventDefault(); b[k < 0 ? (e.shiftKey ? b.length - 1 : 0) : (k + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus() } };
    await pinta(); origem.removeAttribute('aria-busy'); if (document.querySelector('.veu,.dk-m,.painel-sis') || !origem.isConnected || sozinha && !(sozinha() && livre())) return false;
    addEventListener('hashchange', some, { once: true }); adianta(); document.body.append(v); nasceu = performance.now(); viu(mostrado); SIS.abrir(j, sozinha ? 'aviso' : 'abre'); j.focus({ preventScroll: true }); solta = SIS.camada(() => fecha()); return true;
  }
})();

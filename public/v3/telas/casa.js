/* Casa · a planta. Entrar abre a cena em pixel por cima (quarto/cena.js); a oficina também abre direto daqui (oficina.js). */
(function () {
  const { SOM } = SIS;
  const COM = {
    sala: { k: 'Térreo', n: 'A sala', r: [40, 250, 290, 150], obj: ['A lareira acesa e o relógio', 'A janela da lua', 'O sofá', 'A mesinha do candelabro', 'A escada para o quarto', 'A porta da rua'] },
    oficina: { k: 'Térreo', n: 'A oficina', r: [330, 250, 270, 150], leva: [['confeccao', 'Confecção', 'A mesa'], ['pacotes', 'Pacotes', 'O baú'], ['livro', 'Receitas', 'O livro no atril'], ['historico', 'Histórico', 'O gaveteiro']] },
    quarto: { k: 'Andar de cima', n: 'O seu quarto', r: [150, 120, 340, 130], obj: ['O espelho da penteadeira', 'O guarda-roupa', 'A cama', 'O criado-mudo', 'A janela redonda da lua'] },
  };
  // onde o jogador estava por último na Casa (gravado pela cena); é ali que fica o "VOCÊ"
  let ONDE = 'sala'; const acha = () => { try { const v = localStorage.getItem('v3t-comodo'); if (v in COM) ONDE = v } catch {} };
  const MARCA = { quarto: [332, 246], sala: [236, 400], oficina: [470, 400] };
  let sel = 'sala'; const visita = id => id === 'sala' && PONTE.d.galo;

  // rosácea: círculo com 6 pétalas e miolo vermelho
  function rosa(cx, cy, r) { let p = `<circle class="traco" cx="${cx}" cy="${cy}" r="${r}"/><circle class="fino" cx="${cx}" cy="${cy}" r="${r * .32}"/>`; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = cx + Math.cos(a) * r * .6, y = cy + Math.sin(a) * r * .6; p += `<circle class="fino" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * .32).toFixed(1)}"/>` } return p + `<circle cx="${cx}" cy="${cy}" r="${r * .14}" fill="var(--carmim)"/>` }
  function planta() {
    let g = '<g class="grade">'; for (let x = 0; x <= 640; x += 20) g += `<line x1="${x}" y1="-40" x2="${x}" y2="440"/>`; for (let y = -40; y <= 440; y += 20) g += `<line x1="0" y1="${y}" x2="640" y2="${y}"/>`; g += '</g>';
    const defs = `<defs><pattern id="hachura" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--fio)" stroke-opacity=".5" stroke-width="1"/></pattern>
<pattern id="hachuraSel" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="8" height="8" fill="color-mix(in srgb,var(--carmim) 8%,transparent)"/><line x1="0" y1="0" x2="0" y2="8" stroke="var(--carmim)" stroke-opacity=".35" stroke-width="1.2"/></pattern></defs>`;
    let s = defs + g;
    // telhado, chaminé, óculo
    // moldura da folha (duas linhas) e o telhado gótico: alto, com lambrequim, pináculo e rosácea
    s += '<g aria-hidden="true"><rect class="moldura" x="2" y="-42" width="636" height="480"/><rect class="moldura fina" x="8" y="-36" width="624" height="468"/>';
    s += '<path class="traco" d="M124 122 L320 -8 L516 122"/><path class="fino" d="M146 120 L320 4 L494 120"/>';
    for (let i = 1; i < 9; i++) { const t = i / 9; [[124 + (320 - 124) * t, 122 - 130 * t], [516 - (516 - 320) * t, 122 - 130 * t]].forEach(([x, y]) => { s += `<path class="fino" d="M${(x - 9).toFixed(1)} ${(y + 6).toFixed(1)} q9 9 18 0"/>` }) }
    s += '<path class="traco" d="M320 -8 V-30 M312 -22 h16"/><path d="M320 -38 l4 5 -4 5 -4 -5z" fill="var(--carmim)"/>';
    s += rosa(320, 58, 20) + '</g>';
    s += '<rect class="parede" x="66" y="58" width="22" height="192"/>';
    // paredes (hachuradas) do andar de cima e do térreo
    s += '<rect class="parede" x="144" y="120" width="6" height="130"/><rect class="parede" x="490" y="120" width="6" height="130"/><rect class="parede" x="144" y="246" width="352" height="5"/>';
    s += '<rect class="parede" x="34" y="250" width="6" height="150"/><rect class="parede" x="600" y="250" width="6" height="150"/><rect class="parede" x="34" y="246" width="110" height="5"/><rect class="parede" x="496" y="246" width="110" height="5"/>';
    s += '<rect class="parede" x="327" y="251" width="6" height="84"/>'; // a parede do meio, com a passagem embaixo
    s += '<rect class="parede" x="20" y="400" width="600" height="8"/>';
    // furo da escada no piso do quarto
    s += '<rect x="262" y="245" width="48" height="7" fill="var(--fundo0)"/>';
    // sala: lareira, janela, sofá, mesinha, escada, porta
    s += '<path class="traco" d="M50 400 V330 H112 V400 M58 400 V346 H104 V400"/><path class="fino" d="M70 400 q11 -26 22 0 M76 400 q5 -14 10 0"/><rect class="fino" x="74" y="318" width="20" height="12"/>';
    s += '<path class="traco" d="M128 330 V296 Q128 280 142 268 Q156 280 156 296 V330 Z"/><path class="fino" d="M142 270 V330 M128 308 H156"/>';
    s += '<path class="traco" d="M150 400 V378 H158 V370 H214 V378 H222 V400"/><path class="fino" d="M158 386 H214"/>';
    s += '<path class="traco" d="M232 400 V384 M226 384 H246 M240 384 V400"/><path class="fino" d="M236 384 V372 M233 372 h6"/>';
    s += '<path class="traco" d="M252 400 H262 V385 H272 V370 H282 V355 H292 V340 H302 V325 H310 V252"/><path class="fino" d="M250 392 L310 280"/>';
    s += '<path class="traco" d="M40 400 V336 M40 336 h10"/>';
    // oficina: estante, livros, mesa, atril, baú, caixote
    s += '<rect class="traco" x="346" y="268" width="56" height="132"/>'; for (let y = 290; y < 400; y += 22) s += `<line class="fino" x1="346" y1="${y}" x2="402" y2="${y}"/>`;
    s += '<path class="fino" d="M352 290 v-14 M358 290 v-18 M364 290 v-12 M374 312 v-16 M380 312 v-12 M388 312 v-18"/>';
    s += '<path class="traco" d="M430 400 V372 H520 V400 M438 372 V400 M512 372 V400"/><path class="fino" d="M446 372 v-8 h14 v8 M478 366 h22"/>';
    s += '<path class="traco" d="M536 400 L544 360 H560 L552 400 M548 360 l-4 -10 h18 l-2 10"/>';
    s += '<path class="traco" d="M566 400 V380 H596 V400 M566 386 H596"/>';
    s += '<path class="fino" d="M402 400 V388 H424 V400"/>';
    // quarto: penteadeira com espelho, guarda-roupa, cama, criado-mudo, janela redonda
    s += '<path class="traco" d="M162 246 V214 H204 V246 M162 214 V180 q21 -22 42 0 V214"/><ellipse class="fino" cx="183" cy="196" rx="12" ry="15"/>';
    s += '<rect class="traco" x="214" y="152" width="40" height="94"/><path class="fino" d="M234 152 V246 M230 200 h-3 M238 200 h3"/>';
    s += '<path class="traco" d="M372 246 V214 H380 V226 H468 V246 M380 226 V214 H392 V226"/><path class="fino" d="M394 226 q30 -10 74 0"/>';
    s += '<path class="traco" d="M472 246 V222 H486 V246"/>';
    s += rosa(430, 170, 16);
    // cotas
    s += '<g aria-hidden="true" class="cotas"><path class="cota" d="M40 426 H600 M40 420 v12 M600 420 v12 M330 420 v12"/><text class="cota-t" x="185" y="422" text-anchor="middle">7,2 M</text><text class="cota-t" x="465" y="422" text-anchor="middle">6,8 M</text>';
    s += '<path class="cota" d="M14 250 V400 M8 250 h12 M8 400 h12 M14 120 V250 M8 120 h12"/><text class="cota-t" x="10" y="330" transform="rotate(-90 10 330)" text-anchor="middle">3,0 M</text><text class="cota-t" x="10" y="186" transform="rotate(-90 10 186)" text-anchor="middle">2,6 M</text></g>';
    // os cômodos tocáveis e os rótulos
    for (const [id, c] of Object.entries(COM)) { const [x, y, w, h] = c.r; s += `<rect class="comodo" data-c="${id}" x="${x}" y="${y}" width="${w}" height="${h}" tabindex="0" role="button" data-som-passa aria-label="${c.n}, ${c.k.toLowerCase()}"/>` }
    s += '<g aria-hidden="true"><text class="rotulo-k" x="50" y="269">TÉRREO</text><text class="rotulo" x="50" y="288">A sala</text>';
    s += '<text class="rotulo-k" x="418" y="272">TÉRREO</text><text class="rotulo" x="418" y="291">A oficina</text>';
    s += '<text class="rotulo-k" x="276" y="142">ANDAR DE CIMA</text><text class="rotulo" x="276" y="161">O quarto</text>' + TRANCA;
    // marcas: a visita (Galo) e você
    if (PONTE.d.galo) s += '<g class="visita"><ellipse cx="64" cy="397" rx="9" ry="2.6" fill="var(--carmim)" opacity=".3"/><path d="M64 396 v-11" stroke="var(--carmim)" stroke-width="1.4"/><circle cx="64" cy="380" r="5" fill="var(--carmim)"/><rect class="placa" x="71" y="359" width="54" height="15" rx="1"/><text class="marca-t" x="76" y="370" fill="var(--carmim-txt)">VISITA</text></g>';
    { const [mx, my] = MARCA[ONDE]; s += `<g class="voce"><ellipse cx="${mx}" cy="${my - 1}" rx="10" ry="3" fill="var(--fio)" opacity=".35"/><path d="M${mx} ${my - 4} l6 -9 -6 -9 -6 9z" fill="var(--fio)" stroke="var(--fundo0)" stroke-width="1"/><text class="marca-t" x="${mx}" y="${my - ({ sala: 36, oficina: 42 }[ONDE] || 28)}" text-anchor="middle" fill="var(--fio)">VOCÊ</text></g></g>` }
    return `<svg class="planta" viewBox="0 -44 640 484" role="group" aria-label="A planta da Casa">${s}</svg>`;
  }

  // o andar dos quartos abre depois da primeira fabricação: quem sabe é o servidor (null = ainda perguntando)
  let preso = null; const FALA = '[Ainda não é uma boa ideia entrar aqui.]', MOTIVO = 'O andar dos quartos abre depois da sua primeira fabricação na mesa.';
  const TRANCA = '<g class="tranca" aria-hidden="true" transform="translate(-91 -37)"><path d="M371 148v-5a6 6 0 0 1 12 0v5" fill="none" stroke="var(--ouro)" stroke-width="2"/><path d="M367 148h20v11l-10 6-10-6z" fill="var(--fundo0)" stroke="var(--ouro)" stroke-width="1.5"/><path d="M377 152v5" stroke="var(--ouro)" stroke-width="2"/></g>';
  SIS.telas.casa = {
    assina: () => JSON.stringify([PONTE.d.galo, !!PONTE.d.travas.casa]),
    montar(el) {
      // trancada: quem diz o motivo é o servidor. Aberta, a planta aparece na hora e a oficina já vai sendo buscada
      if (PONTE.d.travas.casa) { let vivo = true; const monta = () => { if (!vivo) return; OFICINA.porta(el, { refaz: monta }); if (CASA.estado === 'carregando') CASA.carrega().then(ok => { if (ok && !CASA.trancada) SIS.refaz(true); else monta() }) }; monta(); return () => { vivo = false } }
      if (CASA.velha) CASA.carrega(); acha();
      const voltou = () => { CASA.carrega(); SIS.refaz(true) }; document.addEventListener('ponte-volta', voltou);   // saiu da cena: o "VOCÊ" muda de cômodo
      el.innerHTML = `<div class="planta-caixa"><div class="folha-rola"><div class="folha">${planta()}<i class="onda" aria-hidden="true"></i></div></div><div class="legenda"><span aria-hidden="true"><i class="e"></i>Você</span>${PONTE.d.galo ? '<span aria-hidden="true"><i class="v"></i>Visita</span>' : ''}<span id="legDica"><i></i>Toque num cômodo</span><button class="deslize" id="deslize" type="button" aria-label="Deslize a planta para o lado">Deslize ›</button></div></div><section class="jan painel ficha-comodo cascata" id="fc" aria-labelledby="fcT"></section>`;
      let retrato = null;
      let vivo = true; PONTE.busca('mapa').then(r => { if (!vivo || !r.ok || !r.d.liberado) return; const era = preso; preso = r.d.etapa < 3; if (preso === era) return; marca(); if (sel === 'quarto' && !!era !== preso) pinta() });
      const marca = () => { el.querySelector('.planta').classList.toggle('preso', !!preso); el.querySelector('.comodo[data-c=quarto]').setAttribute('aria-label', `${COM.quarto.n}, ${COM.quarto.k.toLowerCase()}${preso ? ', trancado' : ''}`) };
      function pinta() {
        const c = COM[sel], fechado = preso && sel === 'quarto';
        el.querySelectorAll('.comodo').forEach(r => { r.classList.toggle('sel', r.dataset.c === sel); r.setAttribute('aria-pressed', r.dataset.c === sel) });
        const folha = { sala: '01', oficina: '02', quarto: '03' }[sel];
        const F = el.querySelector('#fc');
        F.innerHTML = `<span class="q1"></span><span class="q2"></span><header><span class="losango cheio"></span>Planta · Casa<span class="num">Folha ${folha}/03</span></header>
<div class="corpo"><div class="carimbo"><div><small>Pavimento</small><b>${c.k}</b></div><div><small>Escala</small><b>1:50</b></div><div><small>Cômodo</small><b>${{ sala: 'Sala', oficina: 'Oficina', quarto: 'Quarto' }[sel]}</b></div><div><small>Ocupante</small><b>${visita(sel) ? 'O Galo' : sel === ONDE ? 'Você' : '—'}</b></div></div>
<h2 id="fcT">${c.n}</h2>
${visita(sel) ? '<div class="quem"><div class="hex" aria-hidden="true"><div></div></div><div>O <b>Galo</b> está na porta, esperando.</div></div>' : ''}${sel === ONDE ? '<div class="quem eu">Você está aqui.</div>' : ''}
${fechado ? `<p class="fala-porta">${FALA}</p><p class="fala-motivo">${MOTIVO}</p>` : c.leva ? `<h3 class="filete-t">Abrir direto</h3><div class="direto">${c.leva.map(([k, n, o]) => `<a href="#oficina" data-aba="${k}"><b>${n}</b><small>${o}</small></a>`).join('')}</div>` : `<h3 class="filete-t">Aqui dentro</h3><ul>${c.obj.map(o => `<li>${o}</li>`).join('')}</ul>${sel === 'sala' ? '<p class="origem">Oferecida pela Melissa, da Companhia de Despertados. Já pertenceu a outros Records no passado.</p>' : ''}`}
<div class="botoes"><button class="bt sim" id="entrar"${fechado ? ' aria-disabled="true"' : ''}><span>${fechado ? 'Trancado' : `Entrar ${c.n.replace(/^(A|O) (seu )?/, m => m.startsWith('A') ? 'na ' : 'no ')}`}</span></button></div></div>`;
        F.classList.remove('cascata'); void F.offsetWidth; F.classList.add('cascata');
        F.querySelector('#entrar').onclick = entrar;
        F.querySelectorAll('.direto a').forEach(a => a.addEventListener('click', () => OFICINA.pede({ aba: a.dataset.aba })));
        if (retrato) { retrato.palco.solta(); retrato = null }   // o Galo da ficha anterior sai do relógio
        const hx = F.querySelector('.quem .hex>div'); if (hx && window.SIS_RETRATO) retrato = SIS_RETRATO(hx, 'galo');   // o Galo na sala, vivo
      }
      // o primeiro toque escolhe; tocar de novo no cômodo já escolhido (sem ser clique duplo) entra
      let escolhidoEm = 0;
      function escolhe(id) { if (id === sel) { if (performance.now() - escolhidoEm > 500) entrar(); return } sel = id; escolhidoEm = performance.now(); SOM.tocar('seleciona', .8); pinta(); mostra(); dica() }
      function dica() { const lugar = COM[sel].n.replace(/^(A|O) (seu )?/, m => m.startsWith('A') ? 'na ' : 'no '); el.querySelector('#legDica').innerHTML = preso && sel === 'quarto' ? '<i></i>O quarto está trancado' : escolhidoEm ? `<i></i>Toque de novo (ou Enter, depois Entrar) para entrar ${lugar}` : `<i></i>Toque ${lugar} para entrar` }
      el.querySelector('.planta .tranca')?.addEventListener('click', () => escolhe('quarto'));   // o cadeado também diz o motivo
      el.querySelectorAll('.comodo').forEach(r => { r.addEventListener('click', () => escolhe(r.dataset.c)); r.setAttribute('aria-describedby', 'legDica'); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (r.dataset.c === sel) el.querySelector('#entrar').focus(); else escolhe(r.dataset.c) } }) });
      // celular: a planta fica maior e rola de lado até o cômodo escolhido
      const caixa = el.querySelector('.folha-rola');
      const borda = () => { if (!caixa) return; const mais = caixa.scrollLeft + caixa.clientWidth < caixa.scrollWidth - 4; caixa.classList.toggle('tem-mais', mais); el.querySelector('#deslize').hidden = !mais };
      el.querySelector('#deslize').onclick = () => { SOM.tocar('passa', .4); caixa && caixa.scrollBy({ left: caixa.clientWidth * .6, behavior: SIS.calmo.matches ? 'auto' : 'smooth' }) };
      if (caixa) caixa.addEventListener('scroll', borda, { passive: true });
      el.querySelectorAll('.comodo').forEach(r => r.addEventListener('focus', () => { if (r.dataset.c !== sel) { sel = r.dataset.c; escolhidoEm = performance.now(); SOM.tocar('passa', .4); pinta(); dica() } mostra() }));
      function mostra(liso = true) { if (!caixa || caixa.scrollWidth <= caixa.clientWidth) return; const [x, , w] = COM[sel].r, k = caixa.scrollWidth / 640; caixa.scrollTo({ left: (x + w / 2) * k - caixa.clientWidth / 2, behavior: liso && !SIS.calmo.matches ? 'smooth' : 'auto' }) }
      function entrar() {
        if (document.querySelector('.link')) return;
        if (preso && sel === 'quarto') { SOM.tocar('erro', .5); SIS.toast(MOTIVO); return }
        const abre = () => PONTE.entra(sel); if (PONTE.d.galo && PONTE.convite && PONTE.convite(abre)) return;   // com o Galo na porta, pergunta antes
        SOM.tocar('link'); if (SIS.naJanela || SIS.calmo.matches) { abre(); return }
        const L = document.createElement('div'); L.className = 'link'; L.setAttribute('role', 'status');
        L.innerHTML = [520, 400, 300, 210, 140, 80].map((d, i) => `<i style="--d:${d}vmin;--t:${i * .06}s"></i>`).join('') + `<b>Entrando · ${COM[sel].n}</b>`;
        document.body.append(L); setTimeout(abre, 1250); setTimeout(() => L.remove(), 2200);
      }
      marca(); pinta(); dica(); requestAnimationFrame(() => { mostra(false); borda() });
      return () => { vivo = false; document.removeEventListener('ponte-volta', voltou); if (retrato) retrato.palco.solta() };
    }
  };
})();

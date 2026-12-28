/* Ranking da Temporada · a projeção dos três (direção em DIRECAO-RANKING.md; dados em ranking-dados.js).
   O Sistema projeta as fichas dos três primeiros sobre plataformas de luz; o anel em volta marca os dias da temporada.
   Tudo vem do servidor (/api/ranking). Empate: fica na frente quem chegou primeiro ao número. */
(function () {
  const { SOM, ICONE, calmo } = SIS, { CAT, valor, partes, falado } = RANKING, MAX = 50;
  const FOTO = document.documentElement.classList.contains('foto'), cel = matchMedia('(max-width:760px)');
  const sv = d => `<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, b = d => `<path class="f" d="${d}"/><path d="${d}"/>`;
  const IC = { votos: ICONE.votos, cartas: ICONE.cartas, tempo: sv(`${b('M9 6.2h14c0 5-2.2 7-5.2 9.8 3 2.8 5.2 4.8 5.2 9.8H9c0-5 2.2-7 5.2-9.8C11.2 13.2 9 11.2 9 6.2z')}<path d="M7 4.2h18M7 27.8h18"/><path class="o" d="M7.6 6.2v19.6M24.4 6.2v19.6M11.6 9.4h8.8M12 23.6q4-4 8 0"/><path class="g" d="M16 12.4l1.7 2.3-1.7 2.3-1.7-2.3z"/><path class="o" d="M16 18v3.4"/>`), mortes: sv(`${b('M16 3.8c6.4 0 10.6 4.2 10.6 10 0 3.6-1.6 5.8-3.8 7.4v3.6a1.6 1.6 0 0 1-1.6 1.6H10.8a1.6 1.6 0 0 1-1.6-1.6v-3.6c-2.2-1.6-3.8-3.8-3.8-7.4 0-5.8 4.2-10 10.6-10z')}<path class="o" d="M9 12.6q1.6-5.6 7-6.2"/><path d="M9.4 15.4q2.6-2 4.8 0.2q0.2 3.2-2.4 3.4q-2.4-.4-2.4-3.6zM22.6 15.4q-2.6-2-4.8 .2q-.2 3.2 2.4 3.4q2.4-.4 2.4-3.6z"/><path class="g" d="M16 18.6l1.3 2.6h-2.6z"/><path class="o" d="M12.6 23.2v3M16 23.2v3M19.4 23.2v3"/>`), eliminacoes: sv(`<g transform="rotate(42 16 16)">${b('M16 1.6l2.6 4.2v14.2h-5.2V5.8z')}<path class="o" d="M16 6v11.6"/>${b('M8.6 20h14.8l-1.4 2.6H10z')}<path d="M16 22.6v4.6"/><circle class="g" cx="16" cy="29" r="1.7"/></g><path class="o" d="M5 9.6l3 3M22.6 27l2.6 2.6"/>`) };
  const romano = n => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v } return s }, '');
  const falta = s => { s = Math.max(0, s); const d = Math.floor(s / 864e5), h = Math.floor(s % 864e5 / 36e5), m = Math.floor(s % 36e5 / 6e4); return s < 6e4 ? 'Menos de 1min' : d ? `${d}d ${h}h` : `${h}h ${String(m).padStart(2, '0')}min` };
  const SEM = '<svg class="rk-sf" viewBox="0 0 120 120"><circle cx="60" cy="46" r="22"/><path d="M14 122c0-28 20-46 46-46s46 18 46 46z"/></svg>', HOL = `<svg class="rk-ho" viewBox="0 0 200 200" fill="none" stroke="#e1d6c2" aria-hidden="true"><circle cx="100" cy="100" r="94" stroke-width="7" stroke-dasharray="2 9" opacity=".5"/><circle cx="100" cy="100" r="84" opacity=".55"/><circle cx="100" cy="100" r="74" stroke-width="3" stroke-dasharray="58 20 8 30" opacity=".7"/><path d="M4 100h20M176 100h20" stroke-width="2"/></svg>`, SEMG = '<svg class="rk-sf rk-sg" viewBox="0 0 160 180" aria-hidden="true"><defs><linearGradient id="rkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf9f7"/><stop offset=".3" stop-color="#dcd3c3"/><stop offset=".62" stop-color="#888174"/><stop offset="1" stop-color="#3c3a3c"/></linearGradient><linearGradient id="rkH" x1="0" x2="1"><stop offset="0" stop-color="#141417" stop-opacity=".62"/><stop offset=".42" stop-color="#141417" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#141417" stop-opacity=".3"/></linearGradient><pattern id="rkT" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 .8h6" stroke="#212125" stroke-width="1.5" opacity=".5"/></pattern><path id="rkB" d="M80 22c18 0 29 13 29 31 0 12-5 22-12 28v12c4 7 17 11 30 16 17 6 25 20 27 71H6c2-51 10-65 27-71 13-5 26-9 30-16V81c-7-6-12-16-12-28 0-18 11-31 29-31z"/></defs><use href="#rkB" fill="url(#rkG)"/><use href="#rkB" fill="url(#rkH)"/><use href="#rkB" fill="url(#rkT)"/><path d="M63 88c5 6 11 9 17 9s12-3 17-9M46 104c9 9 21 15 34 15s25-6 34-15M80 119v56M28 128c4 12 5 28 4 48M132 128c-4 12-5 28-4 48" fill="none" stroke="#2c2c31" stroke-width="2" opacity=".55"/><use href="#rkB" fill="none" stroke="#f4f2ee" stroke-width="2.2"/><path d="M59 46c2-11 9-17 20-17" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>', rosto = x => x.foto ? `<img src="${x.foto}" alt=""${x.foco ? ` style="--fx:${x.foco}%"` : ""}>` : SEM, hex = x => `<i class="rk-hx" aria-hidden="true">${rosto(x)}</i>`;
  const BASE = '<svg class="rk-ch" viewBox="0 0 300 70" fill="none" aria-hidden="true"><ellipse cx="150" cy="35" rx="146" ry="32" stroke="var(--fio)" opacity=".3"/><ellipse class="gira" cx="150" cy="35" rx="146" ry="32" stroke="var(--fio)" stroke-width="3" stroke-dasharray="3 14" opacity=".5"/><ellipse cx="150" cy="35" rx="118" ry="25" stroke="var(--fio)" stroke-width="2"/><ellipse cx="150" cy="35" rx="96" ry="20" fill="var(--fio)" opacity=".22"/><ellipse cx="150" cy="35" rx="58" ry="12" fill="var(--luz)" opacity=".5"/></svg>';
  /* o anel: a meia-volta de cima é a temporada, um traço por dia; os acesos já passaram e a gema marca hoje */
  const anel = (fim, u, DIAS) => {
    const f = fim ? 1 : u, foi = fim ? DIAS : Math.floor(f * DIAS), G = 80, gr = x => -G + x * 2 * G, pt = (g, r) => { const a = g * Math.PI / 180; return `${(400 + r * Math.sin(a)).toFixed(1)} ${(400 - r * Math.cos(a)).toFixed(1)}` };
    return `<path d="M${pt(-G, 326)}A326 326 0 0 1 ${pt(G, 326)}" stroke="var(--fio)" stroke-width="1.5" opacity=".5"/><path d="M${pt(-G, 326)}A326 326 0 0 1 ${pt(gr(f), 326)}" stroke="var(--fio)" stroke-width="4.5"/>${Array.from({ length: DIAS }, (_, i) => { const on = i < foi, hj = i === foi; return `<path d="M400 ${i % 7 ? 38 : 26}V${on || hj ? 60 : 52}" transform="rotate(${gr((i + .5) / DIAS)} 400 400)" stroke="${hj ? 'var(--ouro)' : on ? 'var(--fio)' : 'var(--fio2)'}" stroke-width="${on || hj ? 7 : 2.5}" opacity="${on || hj ? .95 : .5}"/>` }).join('')}${[-G, G].map(g => `<path d="M400 20V78" transform="rotate(${g} 400 400)" stroke="var(--fio)" stroke-width="2"/><path d="M${pt(g, 326)}m0-10l7 10-7 10-7-10z" fill="var(--fio)"/>`).join('')}<path d="M${pt(gr(f), 326)}m0-17l12 17-12 17-12-17z" fill="var(--carmim)" stroke="#ffd0d8" stroke-width="2.5"/>`;
  };
  const HUD = `<svg class="rk-hud" viewBox="0 0 800 800" fill="none" aria-hidden="true"><circle cx="400" cy="400" r="386" stroke="var(--fio)" opacity=".25"/><circle class="gira" cx="400" cy="400" r="378" stroke="var(--fio)" stroke-width="3" stroke-dasharray="2 10" opacity=".4"/><g id="rkAn"></g><g class="gira v"><circle cx="400" cy="400" r="300" stroke="var(--fio)" stroke-dasharray="90 30 10 30" opacity=".35"/></g>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M400 100l-7-12h14z" transform="rotate(${a} 400 400)" fill="var(--fio)" opacity=".7"/>`).join('')}<circle cx="400" cy="400" r="250" stroke="var(--fio)" opacity=".18"/></svg>`;
  const cats = `<div class="rk-ab" role="group" aria-label="Categorias">${CAT.map(c => `<button type="button" data-c="${c.id}" aria-label="${c.curto}: ${c.nome}"><i class="bola">${IC[c.id]}</i><span>${c.curto}</span></button>`).join('')}</div>`;

  SIS.telas.ranking = {
    montar(el) {
      let viva = true, fora = null, te = 0;
      const vazia = () => { clearTimeout(te); el.classList.remove('cd-estado', 'ce-tranca', 'fim'); [...el.children].forEach(n => n.tagName !== 'H1' && n.remove()) };
      const diz = o => { const tinha = el.contains(document.activeElement), h = el.querySelector('h1'); CD.estado(el, { titulo: 'Ranking', ...o }); if (h) el.prepend(h); if (tinha && h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } };
      const abre = async foco => {
        fora && fora(); fora = null; vazia(); te = setTimeout(() => viva && diz({ k: 'Abrindo…', tipo: 'carregando' }), 180);
        const r = await PONTE.busca('ranking'); if (!viva) return; vazia();
        if (!r.ok) diz({ k: 'Sem resposta', texto: r.erro, tipo: 'erro', refaz: () => abre(true) });
        else if (!r.d.temporada) { diz({ k: 'Fora de temporada', texto: r.d.proxima ? `A próxima temporada começa em ${falta(r.d.proxima - r.d.agora)}.` : 'O Ranking abre com a próxima temporada.', tipo: 'fora', selo: '/v3/img-conflito/p-tempo.webp' }); if (r.d.proxima) te = setTimeout(() => viva && abre(), Math.min(36e5, Math.max(5e3, r.d.proxima - r.d.agora + 3e3))) }
        else fora = tela(el, r.d, abre);
        if (foco) { const h = el.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } }
      };
      abre(); return () => { viva = false; clearTimeout(te); fora && fora() };
    }
  };
  function tela(el, D, deNovo) {
      const ts = []; let viva = true, C = CAT[0], ini = 0, porPag = 6, J0 = null, tP = 0, fim = false, lido = Date.now(), lendo = false, perdeu = false, brilha = false;
      const TEMP = 'Temporada ' + romano(D.temporada.numero); { const a = document.querySelector('#tituloN'); if (a) a.textContent = TEMP }
      let off = D.agora - Date.now(), memo = {}; const agora = () => Date.now() + off, { comeca: INI, acaba: FIM } = D.temporada, corridos = Math.round((FIM - INI) / 864e5), DIAS = corridos > 70 ? Math.ceil(corridos / 7) : corridos;   // temporada longa: um traço por semana
      const resta = () => falta(FIM - agora()), passou = () => Math.min(1, Math.max(0, (agora() - INI) / (FIM - INI)));
      /* uma linha por pessoa, na ordem do servidor */
      const ficha = (pid, pos, v) => { const p = D.pessoas[pid]; return { pid, pos, v, nome: p.nome, eu: p.eu, foto: p.foto ? `/api/arcade?view=avatar&pid=${pid}&v=${p.foto}` : null } };
      const tabela = id => memo[id] ||= D.listas[id].l.map(([pid, v], i) => ficha(pid, i + 1, v)), meuPid = () => Object.keys(D.pessoas).find(k => D.pessoas[k].eu);
      const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)], depois = (f, ms) => { const t = setTimeout(() => viva && f(), ms); ts.push(t); return t };
      el.insertAdjacentHTML('beforeend', `<section class="rk-pal" id="rkP" aria-label="Pódio">${cats}<h2 class="rk-ct"></h2><div class="rk-st">${HUD}<p class="rk-tp"></p><ol class="rk-pod" id="rkPod" role="list" data-sem-desdobra></ol></div><button type="button" class="rk-eu"></button></section><section class="rk-jan sis-janela" id="rkL" aria-label="Lista">${CD.LUZ}<header class="cab"><h2>Ranking</h2><span class="num">${TEMP}</span></header><div class="corpo">${cats}<div class="rk-tt"><h3 class="rk-ct"></h3><div class="sis-div" aria-hidden="true"></div></div><div class="rk-ls" id="rkLs"></div><nav class="rk-pg" id="rkPg" aria-label="Páginas da lista"><button type="button" data-d="-1" aria-label="Página anterior">${ICONE.voltar}</button><span id="rkPi"></span><button type="button" data-d="1" aria-label="Próxima página">${ICONE.seta}</button></nav><button type="button" class="rk-eu"></button></div></section>`);
      const F = document.createElement('p'); F.className = 'so-leitor'; F.setAttribute('role', 'status'); el.append(F); const fala = t => { F.textContent = ''; depois(() => F.textContent = t, 60) };
      const L = () => tabela(C.id), resto = () => L().slice(3), eu = () => { const m = D.listas[C.id].eu; return m && { ...ficha(meuPid(), m.pos, m.v), falta: m.falta, alvo: m.alvo } }, nome = x => x.eu ? 'Você' : x.nome, acabou = () => D.temporada.encerrada || agora() >= FIM;

      /* ---------- o pódio ---------- */
      function podio(anima) {
        const l = L().slice(0, 4), P = $('#rkPod'), foc = P.contains(document.activeElement) ? document.activeElement.dataset.n : null; P.className = 'rk-pod' + (C.id === 'mortes' ? ' luto' : '');
        P.innerHTML = [0, 1, 2].map(i => { const x = l[i], [n, u] = x ? partes(C, x.v) : []; return `<li class="p${i + 1}${x ? '' : ' nada'}${x && x.eu ? ' eu' : ''}${x && x.pos === 1 ? ' um' : ''}" style="--i:${2 - i}"><i class="rk-fx"></i>${BASE}${x ? `<button type="button" data-n="${i}" aria-label="${x.pos}º lugar, ${nome(x).toLowerCase() === 'você' ? 'você' : nome(x)}, ${falado(C, x.v)}">` : '<div>'}<span class="rk-fi sis-janela">${CD.LUZ}<span class="rk-ft">${x && x.foto ? rosto(x) : HOL + SEMG}</span>${C.id === 'mortes' && x ? '<i class="rk-luto"></i>' : ''}<span class="rk-nm"><b>${x ? nome(x) : fim ? 'Sem registro' : 'Em aberto'}</b>${x ? `<span><strong>${n}</strong>${u ? ` <i>${u}</i>` : ''}</span>` : ''}</span></span><em>${x ? x.pos : i + 1}</em>${x ? '</button>' : '</div>'}</li>` }).join('');
        if (anima && !calmo.matches && !FOTO) P.classList.add(anima); if (foc !== null) P.querySelector(`[data-n="${foc}"]`)?.focus({ preventScroll: true });
      }
      const relogio = () => { $('#rkAn').innerHTML = anel(fim, passou(), DIAS); $('.rk-tp').innerHTML = fim ? '<b>Encerrada</b><span>resultado final da temporada</span>' : `<b>${resta()}</b><span>até o fim da temporada</span><i class="rk-fio" aria-hidden="true" style="--f:${(passou() * 100).toFixed(1)}%"></i>` };

      /* ---------- a lista ---------- */
      function pinta(troc) { $$('[data-c]').forEach(n => n.setAttribute('aria-pressed', n.dataset.c === C.id)); $$('.rk-ct').forEach(n => n.textContent = C.nome); placa(); pagina(troc ? 'v' : 0) }
      function placa() {
        const x = eu(); let t = '', h;
        if (x) {
          const f = x.falta, um = C.tempo ? f === 1 || f >= 24 && f < 48 : f === 1;
          t = fim ? x.pos === 1 ? 'Você venceu esta categoria' : x.pos <= 3 ? 'Você terminou no pódio' : `Você terminou em ${x.pos}º` : x.pos > 1 ? `${um ? 'Falta' : 'Faltam'} ${x.pos > MAX && !C.tempo ? f : valor(C, f)} para o ${x.alvo}º` : 'Você está em primeiro';
          if (x.pos > MAX) t = `Fora dos ${MAX}` + (fim ? '' : ` · ${t[0].toLowerCase()}${t.slice(1)}`);
          h = `<strong>${x.pos}º</strong>${hex(x)}<span><b><i class="so-leitor">Você, </i>${valor(C, x.v)}</b><small>${t}</small></span>`;
        } else h = `${hex(ficha(meuPid(), 0, 0))}<span><b>Sem registro</b><small>${fim ? 'nesta categoria' : 'nesta categoria até agora'}</small></span>`;
        $$('.rk-eu').forEach(n => { n.innerHTML = h; n.classList.toggle('sem', !x); x ? n.removeAttribute('aria-disabled') : n.setAttribute('aria-disabled', 'true') });
      }
      const total = () => Math.max(1, Math.ceil(resto().length / porPag));
      function pagina(dir) {
        const r = resto(), B = $('#rkLs'), H = B.clientHeight + 5; if (H > 50) { porPag = Math.max(1, Math.floor(H / 49)); B.style.setProperty('--li', Math.min(56, H / porPag) + 'px') }
        ini = Math.min(Math.floor(ini / porPag), total() - 1) * porPag; const p = r.slice(ini, ini + porPag), at = document.activeElement, k = B.contains(at) ? [...B.querySelectorAll('button')].indexOf(at) : -1, topo = L().length ? L()[0].v : 1;
        B.innerHTML = r.length ? `<ol role="list" class="${dir ? dir > 0 ? 'vd' : dir < 0 ? 've' : 'vt' : ''}">${p.map((x, i) => `<li class="${x.eu ? 'eu' : ''}${x.eu && brilha ? ' brilha' : ''}" style="--v:${x.v / topo}"><button type="button" data-n="${L().indexOf(x)}" aria-label="${x.pos}º, ${x.eu ? 'você' : x.nome}, ${falado(C, x.v)}"><span class="n">${x.pos}º</span>${hex(x)}<b>${nome(x)}</b><span class="v">${partes(C, x.v)[0]}</span><i class="br"></i></button></li>`).join('')}</ol>` : `<div class="rk-gh" aria-hidden="true">${[4, 5, 6].map(n => `<i>${n}º</i>`).join('')}</div><p class="rk-vz">${L().length ? fim ? 'Só há nomes no pódio.' : 'Por enquanto, só há nomes no pódio.' : fim ? 'Ninguém tem registro nesta categoria.' : 'Ninguém tem registro nesta categoria até agora.'}</p>`;
        brilha = false; const t = total(), n = ini / porPag, [a, c] = $$('#rkPg button'); $('#rkPg').hidden = t < 2; $('#rkPi').innerHTML = `<span class="so-leitor">Página ${n + 1} de ${t}</span><span aria-hidden="true">${t <= (innerHeight <= 560 ? 3 : 8) ? `<u></u>`.repeat(t) : `${n + 1} / ${t}`}</span>`; $$('#rkPi u')[n]?.classList.add('on'); a.setAttribute('aria-disabled', !n); c.setAttribute('aria-disabled', n === t - 1);
        if (k >= 0) { const bs = B.querySelectorAll('button'); bs[Math.min(k, bs.length - 1)]?.focus({ preventScroll: true }) }
      }
      const vira = d => { const n = ini / porPag + d; if (n < 0 || n >= total()) { SOM.tocar('erro', .35); return } ini = n * porPag; SOM.tocar('passa', .5); pagina(d); fala(`Página ${n + 1} de ${total()}`) };
      /* trocar de categoria: a projeção falha por um instante e volta com os novos */
      function troca(id) {
        if (id === C.id) return; C = CAT.find(c => c.id === id); ini = 0; SOM.tocar('troca', .6); pinta(1); clearTimeout(tP); const P = $('#rkPod'), l = L()[0];
        if (calmo.matches || FOTO) podio(); else { P.inert = true; P.classList.remove('chega', 'volta'); P.classList.add('falha'); tP = depois(() => { P.inert = false; podio('volta') }, 240) } fala(`${C.nome}. ${l ? `Primeiro lugar: ${l.eu ? 'você' : PONTE.cru(l.nome)}, ${falado(C, l.v)}` : 'Ninguém tem registro'}`);
      }

      /* ---------- miniperfil ---------- */
      function perfil(x) {
        if (J0) return; const p = D.pessoas[x.pid];
        const O = J0 = CD.sobre({ cls: 'rk-veu', rotulo: 'Perfil de ' + PONTE.cru(x.nome), foco: '#rkPn', aoFechar() { J0 = null }, html: `<section class="rk-pf sis-janela">${CD.LUZ}<header><button type="button" class="rk-mp" aria-label="Ver o mini perfil de ${x.nome}"><i class="rk-hx" aria-hidden="true">${rosto(x)}</i></button><div><h2 id="rkPn" tabindex="-1">${x.nome}</h2><p>${x.eu ? 'Você' : 'Participante'}</p><p>ID.Record <b>${p.rec}</b></p></div></header><div class="sis-div" aria-hidden="true"></div><h3>${fim ? 'Resultado na temporada' : 'Nesta temporada'}</h3><dl>${CAT.map((c, i) => { const y = p.r[i] && { pos: p.r[i][0], v: p.r[i][1] }; return `<div class="${c.id === C.id ? 'on' : ''}"><dt>${IC[c.id]}${c.curto}</dt><dd>${y ? `<b>${y.pos}º</b><span>${valor(c, y.v)}</span>` : '<span>Sem registro</span>'}</dd></div>` }).join('')}</dl><div class="rk-bts"><button type="button" class="bt rk-mp"><span>Mini perfil</span></button><button type="button" class="bt" id="rkOx"><span>Fechar</span></button></div></section>` });
        O.J.querySelectorAll('.rk-mp').forEach(b => b.onclick = () => SIS.perfil(x.pid));
        O.J.querySelector('#rkOx').onclick = O.fecha;
      }

      /* ---------- ligações ---------- */
      depois(() => CAT.forEach(c => tabela(c.id).slice(0, 3).forEach(x => { if (x.foto) new Image().src = x.foto })), 900); fim = acabou(); el.classList.toggle('fim', fim); relogio(); podio('chega'); pinta();
      const PG = SIS.paginas(el, [[$('#rkP'), 'Pódio', { ordem: 0 }], [$('#rkL'), 'Lista', { ordem: 1 }]]);
      /* a foto abre o mini perfil; o resto da ficha, o resultado na temporada (dono, 28/12). Na lista a foto é pequena: vale também a beirada até o número */
      const naFoto = (e, n) => { if (!e.detail) return false; if (e.target.closest('.rk-ft')) return true; const h = n.querySelector('.rk-hx'); return !!h && e.clientX <= h.getBoundingClientRect().right + 5 };
      el.addEventListener('click', e => {
        const c = e.target.closest('[data-c]'), n = e.target.closest('[data-n]'), d = e.target.closest('[data-d]'), m = e.target.closest('.rk-eu');
        if (c) troca(c.dataset.c); else if (n) { const x = L()[+n.dataset.n]; if (naFoto(e, n)) return SIS.perfil(x.pid); SOM.tocar('toque'); perfil(x) } else if (d) vira(+d.dataset.d); else if (m) meu();
      });
      /* a sua placa leva até você: no pódio, a ficha brilha; na lista, abre a sua página */
      let tB = 0; const apaga = () => { clearTimeout(tB); tB = depois(() => $$('.brilha').forEach(n => n.classList.remove('brilha')), 1900) }, acende = p => { if (!p) return; $('#rkPod').classList.remove('chega', 'volta'); p.classList.remove('brilha'); void p.offsetWidth; p.classList.add('brilha'); apaga() };
      function meu() {
        const x = eu(); if (!x) return; const i = x.pos - 1;
        if (i < 3) { SOM.tocar('seleciona', .5); if (cel.matches) PG.vai(0); const p = $('.rk-pod .eu'); acende(p); fala(`Você está no pódio, ${x.pos}º lugar`); return }
        if (x.pos > MAX) { SOM.tocar('toque'); perfil(x); return }
        SOM.tocar('passa', .5); if (cel.matches) PG.vai(1); ini = Math.floor((i - 3) / porPag) * porPag; brilha = true; pagina(); apaga(); if (!cel.matches) $('#rkLs .eu button')?.focus({ preventScroll: true }); fala(`Página ${ini / porPag + 1} de ${total()}, você em ${x.pos}º`);
      }
      let alt = 0; const ro = new ResizeObserver(() => { const h = $('#rkLs').clientHeight; if (h !== alt) { alt = h; requestAnimationFrame(() => viva && pagina()) } }); ro.observe($('#rkLs'));
      /* a lista se renova ao voltar para a tela e a cada poucos minutos; no fim da temporada, na hora */
      async function renova() {
        if (lendo) return; if (J0) { perdeu = true; return } lendo = true; const r = await PONTE.busca('ranking'); lendo = false; if (!viva) return; lido = Date.now(); if (!r.ok) return;
        if (!r.d.temporada || r.d.temporada.numero !== D.temporada.numero || r.d.temporada.acaba !== FIM) return deNovo(el.contains(document.activeElement)); if (J0) { perdeu = true; return }
        const antes = JSON.stringify([D.listas, D.pessoas, D.temporada]), eraFim = fim; D = r.d; off = D.agora - Date.now(); memo = {}; fim = acabou(); if (JSON.stringify([D.listas, D.pessoas, D.temporada]) === antes && fim === eraFim) return;
        el.classList.toggle('fim', fim); relogio(); podio(fim !== eraFim ? 'volta' : 0); placa(); pagina(); if (fim && !eraFim) fala('A temporada terminou.');
      }
      let min = resta(); const bate = () => { if (document.hidden) return; const f = acabou(), m = resta(); if (m !== min) { min = m; relogio() } if (f !== fim || D.proxima && agora() >= D.proxima) { if (Date.now() - lido > 1e4) renova() } else if (perdeu && !J0 || Date.now() - lido > 18e4) { perdeu = false; renova() } };
      const tk = setInterval(bate, 5000); document.addEventListener('visibilitychange', bate);
      return () => { viva = false; clearInterval(tk); ts.forEach(clearTimeout); ro.disconnect(); PG.solta(); document.removeEventListener('visibilitychange', bate); if (J0) { J0.fecha(); J0 = null } };
  }
})();

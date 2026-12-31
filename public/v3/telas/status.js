/* Status · a ficha: o boneco, as Virtudes (só rótulo, nunca número: regra do dono), o Acúmulo do Estágio e o Pulso.
   Dados: PONTE.d (Tempo, cartas, Arcano) e /api/virtudes pela ponte. Textos e nomes das Virtudes vêm de lib/devo/virtudes.ts. */
(function () {
  const { SOM, EST, ICONE } = SIS;
  const NIVEL = { Excelente: 5, Favorecida: 4, Regular: 3, 'Difícil': 2, Deficiente: 1 };
  const FRASE = { Excelente: 'O caminho mais natural do seu Arcano.', Favorecida: 'Cresce com pouca resistência.', Regular: 'Nem dom, nem obstáculo.', 'Difícil': 'Pede mais do que devolve.', Deficiente: 'Seu Arcano mal a sustenta.' };
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const NUM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], num = n => NUM[n] || String(n);
  const pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  let V = null, erro = '', cos = null, folha = null, folhaEm = 0, jogos = null;   // o que já chegou fica guardado: voltar à tela não pisca

  function hexagono(VIRT) {
    const C = 150, R = 96, pt = (i, r) => { const a = i / 6 * Math.PI * 2 - Math.PI / 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r] };
    // o melhor e o pior: a cor de cada nível no gráfico e a pedra do eixo (empate acende os dois)
    const N = VIRT.map(v => NIVEL[v[1]] || 0), mx = Math.max(...N), mn = Math.min(...N), dif = mx > mn, COR = ['transparent', '#d3203f', '#d9744f', '#cdb488', '#e0b14a', '#f0c23c'];
    let s = '<defs><linearGradient id="stMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1)"/><stop offset=".35" stop-color="var(--m2)"/><stop offset=".7" stop-color="var(--m3)"/><stop offset="1" stop-color="var(--m1)"/></linearGradient><linearGradient id="stGema" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd0d8"/><stop offset=".45" stop-color="var(--carmim)"/><stop offset="1" stop-color="#7a0a22"/></linearGradient><linearGradient id="stOuro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".45" stop-color="#dca636"/><stop offset="1" stop-color="#7c5210"/></linearGradient>' + COR.map((c, k) => k ? `<radialGradient id="stC${k}"><stop offset="0" stop-color="${c}" stop-opacity=".78"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` : '').join('') + `<clipPath id="stF"><polygon points="${VIRT.map((v, i) => pt(i, R * N[i] / 5).join(',')).join(' ')}"/></clipPath>` + '</defs><g class="grade">';
    for (let k = 1; k <= 5; k++) s += `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => pt(i, R * k / 5).join(',')).join(' ')}" fill="none" stroke="var(--fio)" stroke-opacity="${k === 5 ? .55 : .16}"/>`;
    for (let i = 0; i < 6; i++) s += `<line x1="${C}" y1="${C}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" stroke="var(--fio)" stroke-opacity=".16"/>`;
    s += '</g>';
    // o anel: entre o hexágono e os nomes; dois aros, marcas a cada 15°, losangos nos seis eixos e a gema no alto
    const A = R + 12;
    s += `<g class="anel" aria-hidden="true"><circle cx="150" cy="150" r="${A}" fill="none" stroke="url(#stMetal)" stroke-width="2"/><circle cx="150" cy="150" r="${A - 5}" fill="none" stroke="url(#stMetal)" stroke-width=".8" stroke-opacity=".8"/>`;
    for (let g = 0; g < 360; g += 15) { if (g % 60 === 0) continue; const a = g * Math.PI / 180; s += `<line x1="${150 + Math.sin(a) * (A - 5)}" y1="${150 - Math.cos(a) * (A - 5)}" x2="${150 + Math.sin(a) * (A - 9)}" y2="${150 - Math.cos(a) * (A - 9)}" stroke="url(#stMetal)" stroke-width=".8"/>` }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = 150 + Math.sin(a) * (A - 2.5), y = 150 - Math.cos(a) * (A - 2.5); s += `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" transform="rotate(45 ${x} ${y})" fill="${dif && N[i] === mx ? 'url(#stOuro)' : dif && N[i] === mn ? 'url(#stGema)' : 'url(#stMetal)'}" stroke="var(--fundo0)" stroke-width=".8"/>` }
    s += '</g>';
    s += `<g class="forma-g"><polygon class="forma" points="${VIRT.map((v, i) => pt(i, R * (NIVEL[v[1]] || 0) / 5).join(',')).join(' ')}"/><g clip-path="url(#stF)">${N.map((n, i) => { if (!n) return ''; const [x, y] = pt(i, R * n / 5); return `<circle cx="${x}" cy="${y}" r="${30 + 9 * n}" fill="url(#stC${n})"/>` }).join('')}</g>`;
    VIRT.forEach((v, i) => { const [x, y] = pt(i, R * (NIVEL[v[1]] || 0) / 5); s += `<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" transform="rotate(45 ${x} ${y})" fill="${COR[N[i]] === 'transparent' ? 'var(--fundo0)' : COR[N[i]]}" stroke="var(--fio)" stroke-width="1.6" style="--i:${i}"/>` }); s += '</g>';
    s += '<g class="eixos">'; VIRT.forEach((v, i) => { const [x, y] = pt(i, R + 26 + (i === 3 ? 8 : 0)), anc = Math.abs(x - C) < 8 ? 'middle' : x < C ? 'end' : 'start'; s += `<text x="${x}" y="${y - 3}" text-anchor="${anc}">${v[0].toUpperCase()}</text><text class="af" x="${x}" y="${y + 10}" text-anchor="${anc}">${v[1]}</text>` }); s += '</g>';
    return s;
  }
  function base() {
    let s = '<ellipse cx="230" cy="40" rx="226" ry="36" fill="none" stroke="var(--fio)" stroke-opacity=".18"/>';

    s += '<ellipse cx="230" cy="40" rx="150" ry="24" fill="color-mix(in srgb,var(--fio) 10%,transparent)" stroke="var(--fio)" stroke-opacity=".75" stroke-width="1.5"/>';

    s += '<ellipse cx="230" cy="40" rx="70" ry="11" fill="var(--fio)" opacity=".22"/>';
    return `<div class="base-caixa" aria-hidden="true"><span class="ped-orn"></span><svg class="base" viewBox="0 0 460 80">${s}</svg><svg class="base-anel a2" viewBox="0 0 460 460"><circle cx="230" cy="230" r="196" fill="none" stroke="var(--fio)" stroke-opacity=".5" stroke-dasharray="3 9"/></svg><svg class="base-anel a1" viewBox="0 0 460 460"><circle cx="230" cy="230" r="118" fill="none" stroke="var(--fio)" stroke-opacity=".45" stroke-dasharray="40 14 4 14"/></svg></div>`;
  }

  const lamina = (cls, titulo, corpo, rotulo) => ({ cls: 'st-veu ' + cls, rotulo: rotulo || titulo, html: `<section class="st-jan sis-janela">${LUZ}${CD.cab(titulo)}<div class="corpo">${corpo}</div><div class="botoes"><button type="button" class="bt" id="stFecha"><span>Fechar</span></button></div></section>`, foco: '#stFecha' });
  const abreJ = o => { SOM.tocar('toque', .6); const J = CD.sobre(o); J.J.querySelector('#stFecha').onclick = J.fecha; return J };

  SIS.telas.status = {
    assina: () => JSON.stringify([PONTE.d.nome, PONTE.d.arcano, PONTE.d.fragmentos, PONTE.d.cartas, PONTE.d.cartaAlta]),
    montar(el) {
      const D = PONTE.d, d = V && V.liberado ? V : null, preso = V && !V.liberado, arc = d ? d.arcano : null, cr = () => PONTE.d.fim - Date.now() < PONTE.d.critico;
      const est = d ? d.estagio : D.arcano ? D.arcano.estagio : 0, nomeArc = (arc || D.arcano || {}).titulo, chaveArc = (arc || D.arcano || {}).key;
      const VIRT = d ? d.virtudes.map(v => [d.nomes[v.key].nome, v.afinidade ? d.rotulos[v.afinidade] : 'Desconhecida', d.nomes[v.key].antiga, v.key]) : [];
      const a = d && d.acumulo, acesos = !a ? 0 : a.cheio ? 5 : a.nivel === 0 ? 0 : a.nivel + 1;
      const encaixe = (n, p, ir, img, rot, txt, leit) => `<div class="encaixe ${n}" id="stE-${p}" data-p="${p}" role="${ir === 'pulso' ? 'button' : 'link'}" tabindex="0" data-ir="${ir}" data-som-passa${ir === 'pulso' ? ' aria-haspopup="dialog"' : ''}><div class="q"><span class="cx">${img}</span></div><div><small>${rot}</small><span>${txt}${leit ? `<i class="so-leitor"> · ${leit}</i>` : ''}</span></div></div>`;
      const foto = (src, cls = '') => src ? `<img class="${cls}" src="${src}" alt="">` : '';
      const mp = () => { const f = Math.min(1, EST.tempoMin / EST.tempoEscala), c = cr() ? 'var(--carmim)' : 'var(--fio)'; return `<svg class="mini-pulso" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="${c}" stroke-opacity=".3" stroke-width="3"/><circle cx="20" cy="20" r="16" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="${(f * 100.5).toFixed(1)} 100.5" transform="rotate(-90 20 20)"/><path d="M8 20h6l2-5 4 11 3-8 1.500 2H32" fill="none" stroke="var(--carmim)" stroke-width="1.800" stroke-linejoin="round"/></svg>` };
      const numero = (r, v, id = '') => `<div><span class="sis-luz" aria-hidden="true"><span class="sis-orn cab"></span></span><small>${r}</small><strong${id ? ` id="${id}"` : ''}>${v}</strong></div>`;
      const virt = d ? `<div class="virtudes"><svg viewBox="0 0 300 300" aria-hidden="true" focusable="false">${hexagono(VIRT)}</svg>
    <ul>${VIRT.map(v => `<li class="${NIVEL[v[1]] === Math.max(...VIRT.map(x => NIVEL[x[1]] || 0)) && NIVEL[v[1]] > 1 ? 'alto' : NIVEL[v[1]] <= 1 ? 'baixo' : ''} ${v[2] ? 'antiga' : ''}"><button type="button" data-v="${v[3]}" aria-haspopup="dialog"><span>${v[0]}${v[2] ? '<small class="nota"><span class="so-leitor">, </span>antiga</small>' : ''}</span><span>${v[1]}</span></button></li>`).join('')}</ul></div>
  <div class="sis-div" aria-hidden="true"></div><div class="acumulo"><div class="topo">Acúmulo do Estágio <span>${a.rotulo}</span></div><div class="entalhes" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<i class="${i < acesos ? 'on' : ''}"></i>`).join('')}</div>
    ${arc ? `<q>${d.textos.controle}</q>` : '<p class="st-sem">Sua afinidade aparece quando o Anfitrião registrar o seu Arcano.</p>'}
    <div class="st-mais"><button type="button" data-j="como" aria-haspopup="dialog">Como funciona</button><button type="button" data-j="evo" aria-haspopup="dialog">Evoluções</button>${d.verTodos ? '<button type="button" data-j="mesa">Mesa</button>' : ''}</div></div>`
        : `<div class="virtudes vaz"><ul hidden></ul><div class="st-porta ${preso ? 'preso' : ''}" ${erro ? 'role="alert"' : 'role="status"'}>${preso ? '<img src="/v3/img-carta/cadeado.webp" alt=""><b>Virtudes trancadas</b>' : ''}<p>${preso ? V.motivo : erro || 'Lendo os naipes…'}</p>${erro ? '<button type="button" class="bt sim" id="stRefaz"><span>Tentar de novo</span></button>' : ''}</div></div><div class="sis-div" aria-hidden="true"></div><div class="acumulo"></div>`;
      el.innerHTML = `
<div class="palco" id="palco">
  <div class="feixe" aria-hidden="true"></div>${base()}
  <svg class="guias" id="guias" aria-hidden="true"></svg>
  ${encaixe('e1', 'cabeca', 'arcanos', chaveArc ? foto(`/images/arcanos/${chaveArc}/selo-256.webp`) : `<em class="st-ic">${ICONE.arcanos}</em>`, 'Arcano', nomeArc ? `${nomeArc.replace(/^Arcano /, '').replace(/^d([aoe]s?) /, (m, x) => ({ a: 'A ', o: 'O ', as: 'As ', os: 'Os ' }[x] || ''))} · ${num(est)}` : 'Não revelado')}
  ${encaixe('e2', 'mao', 'cartas', D.cartaAlta && D.cartaAlta.arte ? foto(PONTE.arte(D.cartaAlta.arte, 256)) : `<em class="st-ic">${ICONE.cartas}</em>`, 'Cartas', D.cartaAlta ? D.cartaAlta.nome : 'Nenhuma ainda')}
  ${encaixe('e3', 'peito', 'perfil', cos && cos.arte ? foto(cos.arte, 'inteira') : `<em class="st-ic">${ICONE.status}</em>`, 'Cosmético', cos ? cos.nome : 'Nenhum', 'abrir o Perfil')}
  ${encaixe('e4', 'pulso', 'pulso', mp(), 'Pulso', `<b class="st-tp">${SIS.fmtTempo(EST.tempoMin)}</b>`, 'ver o Pulso')}
  <div class="girar"><button id="giraE" aria-label="Girar o personagem para a esquerda">${ICONE.voltar}</button><button id="giraD" aria-label="Girar o personagem para a direita">${ICONE.seta}</button></div><span class="so-leitor" id="giraLe" aria-live="polite"></span>
</div>
<section class="ficha sis-janela cascata" aria-labelledby="stNome">${LUZ}<span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span><header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Status</header><div class="corpo">
  <div class="quem"><h2 id="stNome">${EST.nome}</h2><p>${nomeArc ? `<span>Estágio <b>${num(est)}</b></span><i> · </i><span>${nomeArc}</span>` : 'Arcano não revelado'}</p></div><div class="sis-div" aria-hidden="true"></div>
  <div class="numeros">${numero('Tempo', SIS.fmtTempo(EST.tempoMin), 'stTempo')}${numero('Fragmentos', EST.fragmentos)}${numero('Cartas', D.cartas)}</div>
  ${virt}
</div></section>`;
      const palco = el.querySelector('#palco');
      let vivo = true, dir = 0, tmMeio = null, passo = 0;
      /* o boneco é o que o jogador salvou na Casa (a folha vem pronta do jogo: 80×96 por quadro, linhas = frente, esquerda, direita, costas) */
      const cv = document.createElement('canvas'); cv.className = 'boneco'; cv.width = 80; cv.height = 96; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'O seu personagem, de frente'); palco.append(cv);
      let corpo = [26, 14, 57, 94];
      const mede = c => { const t = document.createElement('canvas'); t.width = 80; t.height = 96; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, 80, 96, 0, 0, 80, 96); const q = g.getImageData(0, 0, 80, 96).data; let x0 = 80, y0 = 96, x1 = 0, y1 = 0; for (let y = 0; y < 96; y++) for (let x = 0; x < 80; x++) if (q[(y * 80 + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } if (x1 > x0) corpo = [x0, y0, x1, y1] };

      // quem ainda não criou o personagem vê o próprio lugar ocupado por um vulto: o corpo de verdade do boneco, só a forma, com linhas de projeção e se desfazendo do joelho para baixo
      let vultoIm = null; const vulto = () => { if (folha !== false || !vivo) return; if (!vultoIm) { const im = new Image(); im.onload = () => { vultoIm = im; vulto() }; im.src = '/v3/boneco/curto_menino_sem_uniforme.webp'; return }
        const claro = document.documentElement.dataset.tema === 'claro', mold = (cor, dx = 0, dy = 0) => { const c = document.createElement('canvas'); c.width = 80; c.height = 96; const q = c.getContext('2d'); q.drawImage(vultoIm, 0, 0, 80, 96, dx, dy, 80, 96); q.globalCompositeOperation = 'source-in'; q.fillStyle = cor; q.fillRect(0, 0, 80, 96); return c };
        try { mede(vultoIm) } catch {} const g = cv.getContext('2d'), [, y0, , y1] = corpo || [0, 14, 80, 94]; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 80, 96);
        const fio = claro ? 'rgba(51,50,54,.85)' : 'rgba(241,233,218,.42)'; for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) g.drawImage(mold(fio, dx, dy), 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(mold('#000'), 0, 0);
        g.globalCompositeOperation = 'source-over'; g.drawImage(mold(claro ? 'rgba(51,50,54,.34)' : 'rgba(205,194,176,.24)'), 0, 0);
        /* por dentro, só o claro-escuro do corpo (sem cor): dá volume ao vulto sem mostrar um rosto pronto */
        g.save(); g.globalAlpha = claro ? .3 : .24; g.filter = claro ? 'grayscale(1) contrast(1.15) brightness(.8)' : 'grayscale(1) contrast(1.1) brightness(1.25)'; g.drawImage(vultoIm, 0, 0, 80, 96, 0, 0, 80, 96); g.restore();
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = y0 + 2; y < 96; y += 3) g.fillRect(0, y, 80, 1);
        const some = g.createLinearGradient(0, y0, 0, y1 + 1); some.addColorStop(0, 'rgba(0,0,0,0)'); some.addColorStop(.52, 'rgba(0,0,0,0)'); some.addColorStop(.86, 'rgba(0,0,0,.96)'); some.addColorStop(1, 'rgba(0,0,0,.96)'); g.fillStyle = some; g.fillRect(0, 0, 80, 96); g.globalCompositeOperation = 'source-over';
        cv.classList.add('pronto', 'vulto') };
      const LINHA = [0, 2, 3, 1], pinta = () => { if (!folha) return; const g = cv.getContext('2d'); g.clearRect(0, 0, 80, 96); g.drawImage(folha, passo * 80, LINHA[dir] * 96, 80, 96, 0, 0, 80, 96) };
      const escala = () => { const k = innerWidth < 760 ? 3 : Math.max(3, Math.min(5, Math.floor((palco.clientHeight * .62) / 96))); cv.style.width = 80 * k + 'px'; cv.style.height = 96 * k + 'px' };
      const poe = () => { if (!vivo) return; if (folha) { try { mede(folha) } catch {} pinta(); cv.classList.remove('vulto'); cv.classList.add('pronto'); cv.setAttribute('role', 'img'); cv.removeAttribute('aria-hidden'); el.querySelector('.girar').hidden = false; palco.querySelector('.st-criar')?.remove() } else { cv.removeAttribute('role'); cv.setAttribute('aria-hidden', 'true'); if (folha === false && !palco.querySelector('.st-criar')) palco.insertAdjacentHTML('beforeend', window.CER && CER.preso('casa') ? `<p class="st-criar preso"><span>${CER.S.casa.trava}</span></p>` : `<a class="st-criar" href="#casa"><span>Crie o seu personagem na Casa</span></a>`); if (folha === false) vulto(); el.querySelector('.girar').hidden = true } escala(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => vivo && guias(true)) };
      // sem resposta não é o mesmo que "sem boneco": oferece tentar de novo
      const semResposta = () => { cv.removeAttribute('role'); cv.setAttribute('aria-hidden', 'true'); el.querySelector('.girar').hidden = true; const ja = palco.querySelector('#stBon'); if (ja) { delete ja.dataset.espera; ja.lastElementChild.textContent = 'O personagem não chegou. Tentar de novo' } if (!palco.querySelector('.st-criar')) { palco.insertAdjacentHTML('beforeend', '<button type="button" class="st-criar" id="stBon"><span class="silh" aria-hidden="true"></span><span>O personagem não chegou. Tentar de novo</span></button>'); palco.querySelector('#stBon').onclick = e => { SOM.tocar('toque'); if (e.currentTarget.dataset.espera) return; e.currentTarget.dataset.espera = 1; e.currentTarget.lastElementChild.textContent = 'Chamando o personagem…'; traz() } } escala(); guias(true) };
      const traz = () => PONTE.avatar().then(c => { const tinha = folha; folha = c || false; folhaEm = performance.now(); if (!vivo) return; if (!tinha || folha) poe(); else SIS.refaz(true) }, () => { if (vivo && folha === null) semResposta() });
      if (folha !== null) poe(); if (folha === null || performance.now() - folhaEm > 8000) traz();
      let desenhou = false;
      function guias(primeira) {
        if (!desenhou && primeira !== true) return;   // nada de linhas com a caixa chutada antes do boneco
        const sv = el.querySelector('#guias'), pr = palco.getBoundingClientRect(), b = (cv || palco).getBoundingClientRect();
        // quatro pontos num anel justo ao corpo (um para cada peça), ligados em cotovelo: reto e depois em pé
        const k = b.width / 80, [c0, c1, c2, c3] = corpo;
        const cx = b.left - pr.left + (c0 + c2 + 1) / 2 * k, cy = b.top - pr.top + (c1 + c3 + 1) / 2 * k, rx = (c2 - c0 + 1) / 2 * k + 16, ry = (c3 - c1 + 1) / 2 * k + 8;
        const ang = { cabeca: 250, mao: 290, peito: 175, pulso: 5 };
        let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="var(--fio)" stroke-opacity=".25" stroke-dasharray="2 6"/>`;
        el.querySelectorAll('.encaixe').forEach(e => { const q = e.querySelector('.q').getBoundingClientRect(), a = ang[e.dataset.p] * Math.PI / 180;
          // os quatro pontos formam um retângulo em volta do boneco: os de cima ao lado da cabeça (têmporas), os de baixo ao lado do peito
          const topo = e.dataset.p === 'cabeca' || e.dataset.p === 'mao', ax0 = cx + (Math.cos(a) < 0 ? -1 : 1) * (rx + (topo || innerWidth < 760 ? 0 : 30)), dE = e.classList.contains('e2') || e.classList.contains('e4'), ax = innerWidth >= 760 ? ax0 : dE ? Math.min(ax0, q.left - pr.left - 14) : Math.max(ax0, q.right - pr.left + 14), ay = topo ? b.top - pr.top + (c1 + 16) * k : null, dirE = e.classList.contains('e2') || e.classList.contains('e4');
          // a linha sai depois do rótulo inteiro (12 px de folga), para não riscar o texto
          const tx = e.lastElementChild, r = (() => { const g = document.createRange(); g.selectNodeContents(tx); return g.getBoundingClientRect() })(), lado = innerWidth < 760 ? q : r, sx0 = (dirE ? lado.left - (lado === r ? 12 : 0) : lado.right + (lado === r ? 12 : 0)) - pr.left, sx = innerWidth < 760 ? sx0 : dirE ? Math.max(sx0, ax + 16) : Math.min(sx0, ax - 16), sy = q.top + q.height / 2 - pr.top, ayF = ay === null ? (innerWidth < 760 ? sy : sy + 40) : ay;
          s += `<polyline data-p="${e.dataset.p}" ${primeira === true && !desenhou && !SIS.calmo.matches ? 'class="corre"' : ''} pathLength="1" points="${sx},${sy} ${ax},${sy} ${ax},${ayF}" fill="none" stroke="var(--fio)" stroke-opacity=".55" stroke-width="1"/><rect x="${ax - 3.5}" y="${ayF - 3.5}" width="7" height="7" transform="rotate(45 ${ax} ${ayF})" fill="var(--fio)"/><circle cx="${ax}" cy="${ayF}" r="8" fill="none" stroke="var(--fio)" stroke-opacity=".4"/><rect x="${sx - 3}" y="${sy - 3}" width="6" height="6" transform="rotate(45 ${sx} ${sy})" fill="var(--fundo0)" stroke="var(--fio)" stroke-width="1.2"/><line x1="${sx + (dirE ? 6 : -6)}" y1="${sy}" x2="${sx + (dirE ? 14 : -14)}" y2="${sy}" stroke="var(--fio)" stroke-opacity=".7"/>` });
        sv.innerHTML = s; if (primeira === true) desenhou = true;
        el.querySelectorAll('.encaixe:hover,.encaixe:focus-visible').forEach(e => sv.querySelector(`polyline[data-p="${e.dataset.p}"]`)?.classList.add('viva'));
      }
      const gira = n => { dir = (dir + n + 4) % 4; SOM.tocar('rolar', .7); { const v = ['de frente', 'virado para a direita', 'de costas', 'virado para a esquerda'][dir]; cv.setAttribute('aria-label', 'O seu personagem, ' + v); el.querySelector('#giraLe').textContent = 'Personagem ' + v } passo = SIS.calmo.matches ? 0 : 2; pinta(); clearTimeout(tmMeio); tmMeio = setTimeout(() => { passo = 0; pinta() }, 130); const b = el.querySelector('.base-caixa'); if (b && !SIS.calmo.matches) { b.classList.remove('vira'); void b.getBoundingClientRect(); b.classList.add('vira') } };
      el.querySelectorAll('.encaixe[data-ir]').forEach(e => { const ir = () => { if (el._indo) return; el._indo = 1; SOM.tocar('toque'); setTimeout(() => { el._indo = 0 }, 700); e.dataset.ir === 'pulso' ? pulso(e) : SIS.ir(e.dataset.ir) }; e.onclick = ir; const acende = v => { const l = el.querySelector(`#guias polyline[data-p="${e.dataset.p}"]`); if (l) l.classList.toggle('viva', v) }; e.onpointerenter = () => acende(true); e.onpointerleave = () => acende(false); e.onfocus = () => acende(true); e.onblur = () => acende(false); e.onkeydown = ev => { if (ev.key === 'Enter' || (ev.key === ' ' && e.dataset.ir === 'pulso')) { ev.preventDefault(); ir() } } });
      // arrastar o boneco de lado também gira
      let gx = null; const bc = () => el.querySelector('.base-caixa');
      palco.addEventListener('pointerdown', e => { if (e.button !== 0 || e.target.closest('.encaixe,button,a')) return; gx = e.clientX; palco.setPointerCapture(e.pointerId); palco.classList.add('arrasta') });
      // durante o arrasto o pedestal inclina de leve (resposta ao dedo); o giro de verdade só ao soltar
      palco.addEventListener('pointermove', e => { if (gx === null) return; const dx = e.clientX - gx, b = bc(); if (b && !SIS.calmo.matches) b.style.transform = `translateX(-50%) scaleX(${1 - Math.min(Math.abs(dx), 40) / 400}) skewX(${Math.sign(dx) * Math.min(Math.abs(dx), 40) / 10}deg)`;
        // passou do ponto de girar: o botão do lado acende, como no hover
        el.querySelector('#giraD').classList.toggle('pronta', dx > 40); el.querySelector('#giraE').classList.toggle('pronta', dx < -40) });
      const solta = () => { gx = null; palco.classList.remove('arrasta'); el.querySelectorAll('.girar .pronta').forEach(b => b.classList.remove('pronta')); const b = bc(); if (b) b.style.transform = '' };
      palco.addEventListener('pointerup', e => { const d = gx === null ? 0 : e.clientX - gx; solta(); if (Math.abs(d) > 40) gira(d > 0 ? 1 : -1) });
      palco.addEventListener('pointercancel', solta); palco.addEventListener('lostpointercapture', () => { if (gx !== null) solta() });
      el.querySelector('#giraE').onclick = () => gira(-1); el.querySelector('#giraD').onclick = () => gira(1);
      const tema = () => { guias(); vulto() }; document.addEventListener('tema', tema); const mudaT = () => { escala(); guias() }; addEventListener('resize', mudaT);
      const relogio = () => { const t = SIS.fmtTempo(EST.tempoMin); el.querySelector('#stTempo').textContent = t; el.querySelector('.st-tp').textContent = t; el.querySelector('.e4 .cx').innerHTML = mp() }; document.addEventListener('tempo', relogio); const tR = setInterval(relogio, 30000);

      /* ---- o Pulso ---- */
      function pulso() {
        SIS.pedePulso = false; PONTE.viu('pulso');
        const c = cr(), J = abreJ(lamina('pul' + (c ? ' crit' : ''), 'Pulso', `<p class="st-est">${c ? 'Crítico' : 'Estável'}</p><p class="st-grande">${SIS.fmtTempo(EST.tempoMin)}</p><svg class="st-ecg" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><path d="${[0, 150, 300, 450, 600].map(x => `${x ? 'L' : 'M'}${x} 30L${x + 60} 30L${x + 68} 22L${x + 76} 30L${x + 84} 34L${x + 92} 6L${x + 100} 54L${x + 108} 26L${x + 118} 30`).join('')}"/></svg>
<dl class="st-tres"><div><dt>Cartas</dt><dd>${PONTE.d.cartas}</dd></div><div><dt>Trocas</dt><dd>${PONTE.d.trocas}</dd></div>${PONTE.d.ocultas.includes('jogos') ? '' : `<div><dt>Jogos</dt><dd id="stJg">${jogos ?? '…'}</dd></div>`}</dl><div class="st-ritos" id="stRitos" hidden></div>${c ? '<p class="st-alerta" role="alert">Menos de 6 horas. Jogue e vença para recuperar horas antes que o pulso pare.</p>' : ''}`));
        const t = setInterval(() => { if (!J.viva()) return clearInterval(t); J.J.querySelector('.st-grande').textContent = SIS.fmtTempo(EST.tempoMin) }, 15000);
        PONTE.busca('efeitos').then(r => {
          const R = J.J.querySelector('#stRitos'), L = r.ok ? r.d.efeitos : []; if (!R || !L.length) return;
          const resta = e => { if (e.ate) return `mais ${SIS.fmtTempo(Math.max(1, Math.ceil((e.ate - Date.now()) / 60000)))}`; const n = e.resta; return e.de === 'vitoria' ? 'próxima vitória' : e.de === 'dias' ? (n === 1 ? 'mais 1 dia' : `mais ${n} dias`) : e.de === 'votos' ? (n === 1 ? 'mais 1 Deadly Vote' : `mais ${n} Deadly Votes`) : n === 1 ? 'mais 1 tentativa' : `mais ${n} tentativas` };
          R.innerHTML = `<h3>Do altar</h3><ul>${L.map(e => `<li class="${e.nome.startsWith('Bênção') ? 'ben' : 'mal'}"><b>${e.nome}</b><span>${resta(e)}</span></li>`).join('')}</ul>`; R.hidden = false;
        }).catch(() => {});
        const g = J.J.querySelector('#stJg'); if (g) PONTE.busca('jogos').then(r => { jogos = r.ok ? r.d.jogos : '—'; g.textContent = jogos });
      }
      /* ---- cada Virtude, como funciona e as Evoluções ---- */
      const virtude = k => { const v = d.nomes[k], x = VIRT.find(y => y[3] === k), n = NIVEL[x[1]] || 0;
        abreJ(lamina('vir', v.nome, `<p class="st-k">Virtude nº ${VIRT.indexOf(x) + 1}${v.antiga ? ' · antiga' : ''}</p><p class="st-af ${n >= 4 ? 'alto' : n === 1 ? 'baixo' : ''}"><span class="st-lz" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>${x[1]}</p><div class="sis-div" aria-hidden="true"></div><p class="st-tx">${v.texto}</p>${n ? `<p class="st-it">${FRASE[x[1]]}</p>` : ''}${v.antiga ? `<p class="st-no">${d.textos.antigas} ${d.textos.antigasFim}</p>` : ''}${d.tendencia === k ? '<p class="st-tag">Para onde seu esforço tem ido</p>' : ''}`)) };
      const como = () => { const J = abreJ(lamina('com', 'Virtudes', '<div class="st-le" id="stLe"></div>', 'Como funcionam as Virtudes')), T = d.textos, de = d.tendencia && d.nomes[d.tendencia].nome;
        const solta = CD.leitor(J.J.querySelector('#stLe'), `<p>${T.abertura}</p><p>${T.naipes}</p><p>${T.misterio}</p><h4>Pontos de Potencial</h4><p>${T.potencial}</p><p>${T.metamorfose} ${T.limite}</p><p>${d.ultimoEstagio ? 'Último Estágio. O corpo não tem para onde se transformar.' : 'Na próxima Evolução de Estágio do seu Arcano, paga com Fragmentos Arcanos na tela dos Arcanos, o que você acumulou se espalha pelas Virtudes.'}</p>${de ? `<p>Seu esforço tem pendido para <b>${de}</b>.</p>` : ''}<p>${T.controle}</p><p>${T.fecho}</p>`, 'Como funcionam as Virtudes'); const o = new MutationObserver(() => { if (!J.v.isConnected) { solta(); o.disconnect() } }); o.observe(document.body, { childList: true }) };
      const DATA = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Sao_Paulo' });
      const evolucoes = () => { const L = d.evolucoes, por = innerHeight < 720 ? 2 : 3; let p = 0; const J = abreJ(lamina('evo', 'Evoluções', '<ol class="st-evo" id="stEv"></ol><div class="lt-n" id="stPg"></div>', 'Evoluções de Estágio')), O = J.J.querySelector('#stEv'), G = J.J.querySelector('#stPg'), tot = Math.max(1, Math.ceil(L.length / por));
        const pin = () => { O.innerHTML = L.length ? L.slice(p * por, p * por + por).map(e => `<li><b class="ro">${num(e.para)}</b><div><strong>Estágio ${num(e.de)} → ${num(e.para)}</strong><small>${DATA.format(e.at)}${e.arcano ? ' · ' + e.arcano : ''}</small>${e.maisCresceu && e.menosCresceu ? `<p>Mais cresceu: <b>${d.nomes[e.maisCresceu].nome}</b> · Menos: <b>${d.nomes[e.menosCresceu].nome}</b></p>` : '<p>Nada acumulado para espalhar nesta metamorfose.</p>'}</div></li>`).join('') : '<li class="nada">Nenhuma metamorfose ainda. O corpo continua no primeiro Estágio que conheceu.</li>'; G.hidden = tot < 2; G.innerHTML = tot < 2 ? '' : `<button type="button" class="lt-b" data-d="-1" aria-label="Página anterior" aria-disabled="${p === 0}">${ICONE.voltar}</button><span class="lt-p" aria-live="polite"><span class="so-leitor">Página </span>${p + 1} / ${tot}</span><button type="button" class="lt-b" data-d="1" aria-label="Próxima página" aria-disabled="${p === tot - 1}">${ICONE.seta}</button>`;
          G.querySelectorAll('button').forEach(b => b.onclick = () => { const n = p + +b.dataset.d; if (n < 0 || n >= tot) return SOM.tocar('erro', .35); p = n; SOM.tocar('passa', .5); pin(); G.querySelector(`[data-d="${b.dataset.d}"]`).focus() }) }; pin() };
      el.addEventListener('click', aoTocar);
      function aoTocar(e) { const b = e.target.closest('[data-v],[data-j]'); if (!b) return; if (b.dataset.v) virtude(b.dataset.v); else ({ como, evo: evolucoes, mesa: () => { SIS.secaoMesa = 'virtudes'; SIS.ir('mesa') } })[b.dataset.j]() }
      const RZ = el.querySelector('#stRefaz'); if (RZ) RZ.onclick = () => { SOM.tocar('toque'); erro = ''; SIS.refaz(true) };

      // celular: a ficha não cabe numa tela só; as Virtudes e o Acúmulo vão para uma segunda janela (página ao lado)
      const celSt = matchMedia('(max-width:760px)'), fichaA = el.querySelector('.ficha');
      const fb = document.createElement('section'); fb.className = 'ficha ficha-b sis-janela'; fb.setAttribute('aria-labelledby', 'stVirt');
      fb.innerHTML = fichaA.querySelector('.sis-luz').outerHTML + '<span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span><header class="cab"><span class="ex" aria-hidden="true">' + fichaA.querySelector('.cab .ex').innerHTML + '</span><h2 id="stVirt" class="cab-t">Virtudes</h2></header><div class="corpo"><div class="virtudes v-lista"></div></div>';
      fichaA.after(fb);
      const ulV = el.querySelector('.virtudes ul'), divV = el.querySelector('.virtudes + .sis-div'), acV = el.querySelector('.acumulo');
      const reparte = () => { if (celSt.matches) { fb.querySelector('.v-lista').append(ulV); fb.querySelector('.corpo').append(divV, acV) } else { el.querySelector('.virtudes').append(ulV); fichaA.querySelector('.corpo').append(divV, acV) } };
      reparte(); celSt.addEventListener('change', reparte);
      const PG = SIS.paginas(el, [[el.querySelector('.palco'), 'Personagem'], [fichaA, 'Ficha'], [fb, 'Virtudes']]);
      /* ---- buscas: a primeira vez pinta sem elas; quando chegam, a ficha se refaz sem animar de novo ---- */
      const confere = () => { const antes = JSON.stringify(V) + erro + JSON.stringify(cos); Promise.all([PONTE.busca('virtudes'), PONTE.busca('cosmetico')]).then(([v, c]) => { if (v.ok) { V = v.d } else if (!V) erro = v.erro; if (c.ok) cos = c.d; if (vivo && JSON.stringify(V) + erro + JSON.stringify(cos) !== antes) SIS.refaz(true) }) };
      if (!erro) confere();
      const voltou = () => { confere(); if (folha !== null) traz() }; document.addEventListener('ponte-volta', voltou); document.addEventListener('pulso', pulso);
      if (SIS.pedePulso) requestAnimationFrame(() => vivo && SIS.pedePulso && pulso());
      return () => { vivo = false; document.removeEventListener('ponte-volta', voltou); document.removeEventListener('pulso', pulso); clearTimeout(tmMeio); clearInterval(tR); el.removeEventListener('click', aoTocar); PG.solta(); celSt.removeEventListener('change', reparte); document.removeEventListener('tema', tema); document.removeEventListener('tempo', relogio); removeEventListener('resize', mudaT) };
    }
  };
})();

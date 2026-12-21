/* Status · a ficha */
(function () {
  const { SOM, EST, ICONE } = SIS;
  const IMG = '../../prova-teatro/img/', PUB = '../../../../../public/images/';
  // Virtudes: nomes e textos do jogo (lib/devo/virtudes.ts); a afinidade é só rótulo, nunca número (regra do dono)
  const VIRT = [['Paus', 'Favorecida'], ['Copas', 'Regular'], ['Ouros', 'Excelente'], ['Espadas', 'Regular'], ['Taças', 'Difícil', 1], ['Escudos', 'Deficiente', 1]];
  const NIVEL = { Excelente: 5, Favorecida: 4, Regular: 3, 'Difícil': 2, Deficiente: 1 };

  function hexagono() {
    const C = 150, R = 96, pt = (i, r) => { const a = i / 6 * Math.PI * 2 - Math.PI / 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r] };
    let s = '<defs><linearGradient id="stMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1)"/><stop offset=".35" stop-color="var(--m2)"/><stop offset=".7" stop-color="var(--m3)"/><stop offset="1" stop-color="var(--m1)"/></linearGradient><linearGradient id="stGema" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd0d8"/><stop offset=".45" stop-color="var(--carmim)"/><stop offset="1" stop-color="#7a0a22"/></linearGradient></defs><g class="grade">';
    for (let k = 1; k <= 5; k++) s += `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => pt(i, R * k / 5).join(',')).join(' ')}" fill="none" stroke="var(--fio)" stroke-opacity="${k === 5 ? .55 : .16}"/>`;
    for (let i = 0; i < 6; i++) s += `<line x1="${C}" y1="${C}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" stroke="var(--fio)" stroke-opacity=".16"/>`;
    s += '</g>';
    // o anel: entre o hexágono e os nomes; dois aros, marcas a cada 15°, losangos nos seis eixos e a gema no alto
    const A = R + 12;
    s += `<g class="anel" aria-hidden="true"><circle cx="150" cy="150" r="${A}" fill="none" stroke="url(#stMetal)" stroke-width="2"/><circle cx="150" cy="150" r="${A - 5}" fill="none" stroke="url(#stMetal)" stroke-width=".8" stroke-opacity=".8"/>`;
    for (let g = 0; g < 360; g += 15) { if (g % 60 === 0) continue; const a = g * Math.PI / 180; s += `<line x1="${150 + Math.sin(a) * (A - 5)}" y1="${150 - Math.cos(a) * (A - 5)}" x2="${150 + Math.sin(a) * (A - 9)}" y2="${150 - Math.cos(a) * (A - 9)}" stroke="url(#stMetal)" stroke-width=".8"/>` }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = 150 + Math.sin(a) * (A - 2.5), y = 150 - Math.cos(a) * (A - 2.5); s += `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" transform="rotate(45 ${x} ${y})" fill="${i ? 'url(#stMetal)' : 'url(#stGema)'}" stroke="var(--fundo0)" stroke-width=".8"/>` }
    s += '</g>';
    s += `<g class="forma-g"><polygon class="forma" points="${VIRT.map((v, i) => pt(i, R * NIVEL[v[1]] / 5).join(',')).join(' ')}"/>`;
    VIRT.forEach((v, i) => { const [x, y] = pt(i, R * NIVEL[v[1]] / 5); s += `<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" transform="rotate(45 ${x} ${y})" fill="var(--fundo0)" stroke="var(--fio)" stroke-width="1.6" style="--i:${i}"/>` }); s += '</g>';
    s += '<g class="eixos">'; VIRT.forEach((v, i) => { const [x, y] = pt(i, R + 26 + (i === 3 ? 8 : 0)), anc = Math.abs(x - C) < 8 ? 'middle' : x < C ? 'end' : 'start'; s += `<text x="${x}" y="${y - 3}" text-anchor="${anc}">${v[0].toUpperCase()}</text><text class="af" x="${x}" y="${y + 10}" text-anchor="${anc}">${v[1]}</text>` }); s += '</g>';
    return s;
  }
  function base() {
    let s = '<ellipse cx="230" cy="40" rx="226" ry="36" fill="none" stroke="var(--fio)" stroke-opacity=".18"/>';

    s += '<ellipse cx="230" cy="40" rx="150" ry="24" fill="color-mix(in srgb,var(--fio) 10%,transparent)" stroke="var(--fio)" stroke-opacity=".75" stroke-width="1.5"/>';

    s += '<ellipse cx="230" cy="40" rx="70" ry="11" fill="var(--fio)" opacity=".22"/>';
    return `<div class="base-caixa" aria-hidden="true"><span class="ped-orn"></span><svg class="base" viewBox="0 0 460 80">${s}</svg><svg class="base-anel a2" viewBox="0 0 460 460"><circle cx="230" cy="230" r="196" fill="none" stroke="var(--fio)" stroke-opacity=".5" stroke-dasharray="3 9"/></svg><svg class="base-anel a1" viewBox="0 0 460 460"><circle cx="230" cy="230" r="118" fill="none" stroke="var(--fio)" stroke-opacity=".45" stroke-dasharray="40 14 4 14"/></svg></div>`;
  }

  SIS.telas.status = {
    montar(el) {
      el.innerHTML = `
<div class="palco" id="palco">
  <div class="feixe" aria-hidden="true"></div>${base()}
  <svg class="guias" id="guias" aria-hidden="true"></svg>
  <div class="encaixe e1" data-p="cabeca" role="link" tabindex="0" data-ir="arcanos" data-som-passa><div class="q"><span class="cx"><img src="${IMG}ar-m-forca.webp" alt=""></span></div><div><small>Arcano</small><span>A Força · II</span></div></div>
  <div class="encaixe e2" data-p="mao" role="link" tabindex="0" data-ir="cartas" data-som-passa><div class="q"><span class="cx"><img src="../img/cartas-128/xadrez_rainha.webp" alt=""></span></div><div><small>Na mão</small><span>Rainha do Xadrez</span></div></div>
  <div class="encaixe e3" data-p="peito" role="link" tabindex="0" data-ir="casa" data-som-passa><div class="q"><span class="cx"><img src="${IMG}cos-mol-relogio.webp" alt=""></span></div><div><small>Cosmético</small><span>Moldura do relógio<i class="so-leitor"> · abrir a Casa</i></span></div></div>
  <div class="encaixe e4" data-p="pulso" role="link" tabindex="0" data-ir="inicio" data-som-passa><div class="q"><span class="cx"><svg class="mini-pulso" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--fio)" stroke-opacity=".3" stroke-width="3"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--fio)" stroke-width="3" stroke-dasharray="${(EST.tempoMin / (24 * 60) * 100.5).toFixed(1)} 100.5" transform="rotate(-90 20 20)"/><path d="M20 20 L20 8" stroke="var(--carmim)" stroke-width="2" transform="rotate(${(EST.tempoMin / (24 * 60) * 360).toFixed(0)} 20 20)"/><circle cx="20" cy="20" r="2.4" fill="var(--carmim)"/></svg></span></div><div><small>Pulso</small><span>${SIS.fmtTempo(EST.tempoMin)}<i class="so-leitor"> · abrir o Início</i></span></div></div>
  <div class="girar"><button id="giraE" aria-label="Girar o boneco para a esquerda">${ICONE.voltar}</button><button id="giraD" aria-label="Girar o boneco para a direita">${ICONE.seta}</button></div><span class="so-leitor" id="giraLe" aria-live="polite"></span>
</div>
<section class="ficha sis-janela cascata" aria-labelledby="stNome"><span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span><header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Status</header><div class="corpo">
  <div class="quem"><h2 id="stNome">${EST.nome}</h2><p>Estágio <b>II</b> · Arcano da Força</p></div><div class="sis-div" aria-hidden="true"></div>
  <div class="numeros"><div><span class="sis-luz" aria-hidden="true"><span class="sis-orn cab"></span></span><small>Tempo</small><strong>${SIS.fmtTempo(EST.tempoMin)}</strong></div><div><span class="sis-luz" aria-hidden="true"><span class="sis-orn cab"></span></span><small>Fragmentos</small><strong>${EST.fragmentos}</strong></div><div><span class="sis-luz" aria-hidden="true"><span class="sis-orn cab"></span></span><small>Cartas</small><strong>8</strong></div></div>
  <div class="virtudes"><svg viewBox="0 0 300 300" aria-hidden="true" focusable="false">${hexagono()}</svg>
    <ul>${VIRT.map(v => `<li class="${NIVEL[v[1]] >= 4 ? 'alto' : NIVEL[v[1]] <= 1 ? 'baixo' : ''} ${v[2] ? 'antiga' : ''}"><span>${v[0]}${v[2] ? '<small class="nota"><span class="so-leitor">, </span>antiga</small>' : ''}</span><span>${v[1]}</span></li>`).join('')}</ul></div>
  <div class="sis-div" aria-hidden="true"></div><div class="acumulo"><div class="topo">Acúmulo do Estágio <span>Acumulando · 3 / 5</span></div><div class="entalhes" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i></div>
    <q>Se não entendeu, apenas saiba que seus atributos mudam por estágio, e você não está no controle disso.</q></div>
</div></section>`;
      const palco = el.querySelector('#palco');
      const ORDEM_DIR = [0, 2, 3, 1]; // frente → direita → costas → esquerda
      // o boneco é o mesmo do Quarto: a aparência gravada no espelho (save devo-quarto), animado pelo motor único
      let ap = {}; try { const v = JSON.parse(localStorage.getItem('devo-quarto')); if (v && v.ap) ap = v.ap } catch {}
      let dir = 0, tmMeio = null;
      const cv = document.createElement('canvas'); cv.className = 'boneco'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'O seu boneco, de frente'); palco.append(cv);
      const escala = () => innerWidth < 760 ? 3 : Math.max(3, Math.min(5, Math.floor((palco.clientHeight * .62) / ANIMA.H)));
      const P = ANIMA.palco(cv, { largura: ANIMA.W, altura: ANIMA.H, fixa: true, escala, aoMedir: () => requestAnimationFrame(guias) });
      const eu = P.ator({ nome: 'Você', cintura: 68, sombra: false, x: ANIMA.W / 2, y: ANIMA.PE, dir: 0 });
      // a caixa do corpo no quadro parado de frente (para as linhas-guia apontarem para o corpo, não para o vazio do quadro)
      let corpo = [26, 14, 57, 94];
      const mede = c => { const d = c.getContext('2d').getImageData(320, 0, 80, 96).data; let x0 = 80, y0 = 96, x1 = 0, y1 = 0; for (let y = 0; y < 96; y++) for (let x = 0; x < 80; x++) if (d[(y * 80 + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } if (x1 > x0) corpo = [x0, y0, x1, y1] };
      BONECO.canvas(ap).catch(() => BONECO.canvas({})).then(c => { try { mede(c) } catch {} eu.troca(c); cv.classList.add('pronto'); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { guias(true) }) }).catch(() => { guias(true); cv.removeAttribute('role'); cv.setAttribute('aria-hidden', 'true'); cv.classList.add('sem') });   // sem a folha: nada anunciado no vazio
      // linhas-guia dos encaixes até o boneco
      let desenhou = false;
      function guias(primeira) {
        if (!desenhou && primeira !== true) return;   // nada de linhas com a caixa chutada antes do boneco
        const sv = el.querySelector('#guias'), pr = palco.getBoundingClientRect(), b = (cv || palco).getBoundingClientRect();
        // quatro pontos num anel justo ao corpo (um para cada peça), ligados em cotovelo: reto e depois em pé
        const k = b.width / ANIMA.W, [c0, c1, c2, c3] = corpo;
        const cx = b.left - pr.left + (c0 + c2 + 1) / 2 * k, cy = b.top - pr.top + (c1 + c3 + 1) / 2 * k, rx = (c2 - c0 + 1) / 2 * k + 16, ry = (c3 - c1 + 1) / 2 * k + 8;
        const ang = { cabeca: 250, mao: 290, peito: 175, pulso: 5 };
        let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="var(--fio)" stroke-opacity=".25" stroke-dasharray="2 6"/>`;
        el.querySelectorAll('.encaixe').forEach(e => { const q = e.querySelector('.q').getBoundingClientRect(), a = ang[e.dataset.p] * Math.PI / 180;
          // os quatro pontos formam um retângulo em volta do boneco: os de cima ao lado da cabeça (têmporas), os de baixo ao lado do peito
          const topo = e.dataset.p === 'cabeca' || e.dataset.p === 'mao', ax = cx + (Math.cos(a) < 0 ? -1 : 1) * (rx + (topo || innerWidth < 760 ? 0 : 30)), ay = topo ? b.top - pr.top + (c1 + 16) * k : null, dirE = e.classList.contains('e2') || e.classList.contains('e4');
          // a linha sai depois do rótulo inteiro (12 px de folga), para não riscar o texto
          const tx = e.lastElementChild, r = (() => { const g = document.createRange(); g.selectNodeContents(tx); return g.getBoundingClientRect() })(), lado = innerWidth < 760 ? q : r, sx = (dirE ? lado.left - (lado === r ? 12 : 0) : lado.right + (lado === r ? 12 : 0)) - pr.left, sy = q.top + q.height / 2 - pr.top, ayF = ay === null ? (innerWidth < 760 ? sy : sy + 40) : ay;
          s += `<polyline data-p="${e.dataset.p}" ${primeira === true && !desenhou && !SIS.calmo.matches ? 'class="corre"' : ''} pathLength="1" points="${sx},${sy} ${ax},${sy} ${ax},${ayF}" fill="none" stroke="var(--fio)" stroke-opacity=".55" stroke-width="1"/><rect x="${ax - 3.5}" y="${ayF - 3.5}" width="7" height="7" transform="rotate(45 ${ax} ${ayF})" fill="var(--fio)"/><circle cx="${ax}" cy="${ayF}" r="8" fill="none" stroke="var(--fio)" stroke-opacity=".4"/><rect x="${sx - 3}" y="${sy - 3}" width="6" height="6" transform="rotate(45 ${sx} ${sy})" fill="var(--fundo0)" stroke="var(--fio)" stroke-width="1.2"/><line x1="${sx + (dirE ? 6 : -6)}" y1="${sy}" x2="${sx + (dirE ? 14 : -14)}" y2="${sy}" stroke="var(--fio)" stroke-opacity=".7"/>` });
        sv.innerHTML = s; if (primeira === true) desenhou = true;
        el.querySelectorAll('.encaixe:hover,.encaixe:focus-visible').forEach(e => sv.querySelector(`polyline[data-p="${e.dataset.p}"]`)?.classList.add('viva'));
      }
      // girar: meio passo (um quadro do andar) e a nova direção, igual ao Espelho
      const gira = d => { dir = (dir + d + 4) % 4; SOM.tocar('rolar', .7); eu.olha(ORDEM_DIR[dir]); { const v = ['de frente', 'virado para a direita', 'de costas', 'virado para a esquerda'][dir]; cv.setAttribute('aria-label', 'O seu boneco, ' + v); el.querySelector('#giraLe').textContent = 'Boneco ' + v } if (!SIS.calmo.matches) { eu.movido = true; eu.dist = ANIMA.TEMPO.passo; clearTimeout(tmMeio); tmMeio = setTimeout(() => { eu.movido = false; eu.dist = 0; eu.olha(eu.dir) }, ANIMA.TEMPO.meioPasso) } const b = el.querySelector('.base-caixa'); if (b && !SIS.calmo.matches) { b.classList.remove('vira'); void b.getBoundingClientRect(); b.classList.add('vira') } };
      el.querySelectorAll('.encaixe[data-ir]').forEach(e => { const ir = () => { if (el._indo) return; el._indo = 1; SOM.tocar('toque'); location.hash = '#' + e.dataset.ir }; e.onclick = ir; const acende = v => { const l = el.querySelector(`#guias polyline[data-p="${e.dataset.p}"]`); if (l) l.classList.toggle('viva', v) }; e.onpointerenter = () => acende(true); e.onpointerleave = () => acende(false); e.onfocus = () => acende(true); e.onblur = () => acende(false); e.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); ir() } } });
      // arrastar o boneco de lado também gira
      let gx = null; const bc = () => el.querySelector('.base-caixa');
      palco.addEventListener('pointerdown', e => { if (e.button !== 0 || e.target.closest('.encaixe,button')) return; gx = e.clientX; palco.setPointerCapture(e.pointerId); palco.classList.add('arrasta') });
      // durante o arrasto o pedestal inclina de leve (resposta ao dedo); o giro de verdade só ao soltar
      palco.addEventListener('pointermove', e => { if (gx === null) return; const dx = e.clientX - gx, b = bc(); if (b && !SIS.calmo.matches) b.style.transform = `translateX(-50%) scaleX(${1 - Math.min(Math.abs(dx), 40) / 400}) skewX(${Math.sign(dx) * Math.min(Math.abs(dx), 40) / 10}deg)`;
        // passou do ponto de girar: o botão do lado acende, como no hover
        el.querySelector('#giraD').classList.toggle('pronta', dx > 40); el.querySelector('#giraE').classList.toggle('pronta', dx < -40) });
      const solta = () => { gx = null; palco.classList.remove('arrasta'); el.querySelectorAll('.girar .pronta').forEach(b => b.classList.remove('pronta')); const b = bc(); if (b) b.style.transform = '' };
      palco.addEventListener('pointerup', e => { const d = gx === null ? 0 : e.clientX - gx; solta(); if (Math.abs(d) > 40) gira(d > 0 ? 1 : -1) });
      palco.addEventListener('pointercancel', solta); palco.addEventListener('lostpointercapture', () => { if (gx !== null) solta() });
      el.querySelector('#giraE').onclick = () => gira(-1); el.querySelector('#giraD').onclick = () => gira(1);
      const tema = () => guias(); document.addEventListener('tema', tema);
      guias();
      // celular: a ficha não cabe numa tela só; as Virtudes e o Acúmulo vão para uma segunda janela (página ao lado)
      const celSt = matchMedia('(max-width:760px)'), fichaA = el.querySelector('.ficha');
      const fb = document.createElement('section'); fb.className = 'ficha ficha-b sis-janela'; fb.setAttribute('aria-labelledby', 'stVirt');
      fb.innerHTML = fichaA.querySelector('.sis-luz').outerHTML + '<span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span><header class="cab"><span class="ex" aria-hidden="true">' + fichaA.querySelector('.cab .ex').innerHTML + '</span><h2 id="stVirt" class="cab-t">Virtudes</h2></header><div class="corpo"><div class="virtudes v-lista"></div></div>';
      fichaA.after(fb);
      const ulV = el.querySelector('.virtudes ul'), divV = el.querySelector('.virtudes + .sis-div'), acV = el.querySelector('.acumulo');
      const reparte = () => { if (celSt.matches) { fb.querySelector('.v-lista').append(ulV); fb.querySelector('.corpo').append(divV, acV) } else { el.querySelector('.virtudes').append(ulV); fichaA.querySelector('.corpo').append(divV, acV) } };
      reparte(); celSt.addEventListener('change', reparte);
      const PG = SIS.paginas(el, [[el.querySelector('.palco'), 'Boneco'], [fichaA, 'Ficha'], [fb, 'Virtudes']]);
      return () => { clearTimeout(tmMeio); P.solta(); PG.solta(); celSt.removeEventListener('change', reparte); document.removeEventListener('tema', tema) };
    }
  };
})();

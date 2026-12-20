/* Status · a ficha */
(function () {
  const { SOM, EST, ICONE } = SIS;
  const IMG = '../../prova-teatro/img/', PUB = '../../../../../public/images/';
  // Virtudes: nomes e textos do jogo (lib/devo/virtudes.ts); a afinidade é só rótulo, nunca número (regra do dono)
  const VIRT = [['Paus', 'Favorecida'], ['Copas', 'Regular'], ['Ouros', 'Excelente'], ['Espadas', 'Regular'], ['Taças', 'Difícil', 1], ['Escudos', 'Deficiente', 1]];
  const NIVEL = { Excelente: 5, Favorecida: 4, Regular: 3, 'Difícil': 2, Deficiente: 1 };

  function hexagono() {
    const C = 150, R = 96, pt = (i, r) => { const a = i / 6 * Math.PI * 2 - Math.PI / 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r] };
    let s = '<g class="grade">';
    for (let k = 1; k <= 5; k++) s += `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => pt(i, R * k / 5).join(',')).join(' ')}" fill="none" stroke="var(--fio)" stroke-opacity="${k === 5 ? .55 : .16}"/>`;
    for (let i = 0; i < 6; i++) s += `<line x1="${C}" y1="${C}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" stroke="var(--fio)" stroke-opacity=".16"/>`;
    s += '</g>';
    s += `<polygon class="forma" points="${VIRT.map((v, i) => pt(i, R * NIVEL[v[1]] / 5).join(',')).join(' ')}"/>`;
    VIRT.forEach((v, i) => { const [x, y] = pt(i, R * NIVEL[v[1]] / 5); s += `<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" transform="rotate(45 ${x} ${y})" fill="var(--fundo0)" stroke="var(--fio)" stroke-width="1.6"/>` });
    s += '<g class="eixos">'; VIRT.forEach((v, i) => { const [x, y] = pt(i, R + 26), anc = Math.abs(x - C) < 8 ? 'middle' : x < C ? 'end' : 'start'; s += `<text x="${x}" y="${y - 3}" text-anchor="${anc}">${v[0].toUpperCase()}</text><text class="af" x="${x}" y="${y + 10}" text-anchor="${anc}">${v[1]}</text>` }); s += '</g>';
    return s;
  }
  function base() {
    let s = '<ellipse cx="230" cy="40" rx="226" ry="36" fill="none" stroke="var(--fio)" stroke-opacity=".18"/>';

    s += '<ellipse cx="230" cy="40" rx="150" ry="24" fill="color-mix(in srgb,var(--fio) 10%,transparent)" stroke="var(--fio)" stroke-opacity=".75" stroke-width="1.5"/>';

    s += '<ellipse cx="230" cy="40" rx="70" ry="11" fill="var(--fio)" opacity=".22"/>';
    return `<div class="base-caixa" aria-hidden="true"><svg class="base" viewBox="0 0 460 80">${s}</svg><svg class="base-anel a2" viewBox="0 0 460 460"><circle cx="230" cy="230" r="196" fill="none" stroke="var(--fio)" stroke-opacity=".5" stroke-dasharray="3 9"/></svg><svg class="base-anel a1" viewBox="0 0 460 460"><circle cx="230" cy="230" r="118" fill="none" stroke="var(--fio)" stroke-opacity=".45" stroke-dasharray="40 14 4 14"/></svg></div>`;
  }

  SIS.telas.status = {
    montar(el) {
      el.innerHTML = `
<div class="palco" id="palco">
  <div class="feixe" aria-hidden="true"></div>${base()}
  <svg class="guias" id="guias" aria-hidden="true"></svg>
  <div class="encaixe e1" data-p="cabeca" role="link" tabindex="0" data-ir="arcanos" data-som-passa><div class="q"><img src="${IMG}ar-m-forca.webp" alt=""></div><div><small>Arcano</small><span>A Força · II</span></div></div>
  <div class="encaixe e2" data-p="mao" role="link" tabindex="0" data-ir="cartas" data-som-passa><div class="q"><img src="../img/cartas-128/xadrez_rainha.webp" alt=""></div><div><small>Na mão</small><span>Rainha do Xadrez</span></div></div>
  <div class="encaixe e3" data-p="peito" role="link" tabindex="0" data-ir="casa" data-som-passa><div class="q"><img src="${IMG}cos-mol-relogio.webp" alt=""></div><div><small>Cosmético</small><span>Moldura do relógio</span></div></div>
  <div class="encaixe e4" data-p="pulso" role="link" tabindex="0" data-ir="inicio" data-som-passa><div class="q"><svg class="mini-pulso" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--fio)" stroke-opacity=".3" stroke-width="3"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--fio)" stroke-width="3" stroke-dasharray="${(EST.tempoMin / (24 * 60) * 100.5).toFixed(1)} 100.5" transform="rotate(-90 20 20)"/><path d="M20 20 L20 8" stroke="var(--carmim)" stroke-width="2" transform="rotate(${(EST.tempoMin / (24 * 60) * 360).toFixed(0)} 20 20)"/><circle cx="20" cy="20" r="2.4" fill="var(--carmim)"/></svg></div><div><small>Pulso</small><span>${SIS.fmtTempo(EST.tempoMin)}</span></div></div>
  <div class="girar"><button id="giraE" aria-label="Girar o boneco para a esquerda">${ICONE.voltar}</button><button id="giraD" aria-label="Girar o boneco para a direita">${ICONE.seta}</button></div><span class="so-leitor" id="giraLe" aria-live="polite"></span>
</div>
<section class="jan ficha cascata" aria-labelledby="stNome"><span class="q1"></span><span class="q2"></span><header><span class="losango cheio"></span>Status<span class="num">Estágio II</span></header><div class="corpo">
  <div class="quem"><h2 id="stNome">${EST.nome}</h2><p>Estágio <b>II</b> · Arcano da Força</p></div>
  <div class="numeros"><div><small>Tempo</small><strong>${SIS.fmtTempo(EST.tempoMin).replace(' ', '')}</strong></div><div><small>Fragmentos</small><strong>${EST.fragmentos}</strong></div><div><small>Cartas</small><strong>8</strong></div></div>
  <div class="virtudes"><svg viewBox="0 0 300 300" role="img" aria-label="As seis Virtudes: ${VIRT.map(v => v[0] + ' ' + v[1]).join(', ')}">${hexagono()}</svg>
    <ul>${VIRT.map(v => `<li class="${NIVEL[v[1]] >= 4 ? 'alto' : NIVEL[v[1]] <= 1 ? 'baixo' : ''} ${v[2] ? 'antiga' : ''}"><span>${v[0]}</span><span>${v[1]}</span></li>`).join('')}</ul></div>
  <div class="acumulo"><div class="topo">Acúmulo do Estágio <span>Acumulando</span></div><div class="entalhes" role="img" aria-label="Acúmulo: 3 de 5"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i></div>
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
      BONECO.canvas(ap).catch(() => BONECO.canvas({})).then(c => { mede(c); eu.troca(c); guias() }).catch(() => { cv.removeAttribute('role'); cv.setAttribute('aria-hidden', 'true'); cv.classList.add('sem') });   // sem a folha: nada anunciado no vazio
      // linhas-guia dos encaixes até o boneco
      function guias() {
        const sv = el.querySelector('#guias'), pr = palco.getBoundingClientRect(), b = (cv || palco).getBoundingClientRect();
        // quatro pontos num anel justo ao corpo (um para cada peça), ligados em cotovelo: reto e depois em pé
        const k = b.width / ANIMA.W, [c0, c1, c2, c3] = corpo;
        const cx = b.left - pr.left + (c0 + c2 + 1) / 2 * k, cy = b.top - pr.top + (c1 + c3 + 1) / 2 * k, rx = (c2 - c0 + 1) / 2 * k + 16, ry = (c3 - c1 + 1) / 2 * k + 8;
        const ang = { cabeca: 250, mao: 290, peito: 175, pulso: 5 };
        let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="var(--fio)" stroke-opacity=".25" stroke-dasharray="2 6"/>`;
        el.querySelectorAll('.encaixe').forEach(e => { const q = e.querySelector('.q').getBoundingClientRect(), a = ang[e.dataset.p] * Math.PI / 180;
          // os quatro pontos formam um retângulo em volta do boneco: os de cima ao lado da cabeça (têmporas), os de baixo ao lado do peito
          const topo = e.dataset.p === 'cabeca' || e.dataset.p === 'mao', ax = cx + (Math.cos(a) < 0 ? -rx : rx), ay = topo ? b.top - pr.top + (c1 + 16) * k : cy + Math.sin(a) * ry, dirE = e.classList.contains('e2') || e.classList.contains('e4');
          // a linha sai depois do rótulo inteiro (12 px de folga), para não riscar o texto
          const tx = e.lastElementChild, r = (() => { const g = document.createRange(); g.selectNodeContents(tx); return g.getBoundingClientRect() })(), lado = innerWidth < 760 ? q : r, sx = (dirE ? lado.left - (lado === r ? 12 : 0) : lado.right + (lado === r ? 12 : 0)) - pr.left, sy = q.top + q.height / 2 - pr.top;
          s += `<polyline points="${sx},${sy} ${ax},${sy} ${ax},${ay}" fill="none" stroke="var(--fio)" stroke-opacity=".55" stroke-width="1"/><rect x="${ax - 3.5}" y="${ay - 3.5}" width="7" height="7" transform="rotate(45 ${ax} ${ay})" fill="var(--fio)"/><circle cx="${ax}" cy="${ay}" r="8" fill="none" stroke="var(--fio)" stroke-opacity=".4"/>` });
        sv.innerHTML = s;
      }
      // girar: meio passo (um quadro do andar) e a nova direção, igual ao Espelho
      const gira = d => { dir = (dir + d + 4) % 4; SOM.tocar('rolar', .7); eu.olha(ORDEM_DIR[dir]); { const v = ['de frente', 'virado para a direita', 'de costas', 'virado para a esquerda'][dir]; cv.setAttribute('aria-label', 'O seu boneco, ' + v); el.querySelector('#giraLe').textContent = 'Boneco ' + v } if (!SIS.calmo.matches) { eu.movido = true; eu.dist = ANIMA.TEMPO.passo; clearTimeout(tmMeio); tmMeio = setTimeout(() => { eu.movido = false; eu.dist = 0; eu.olha(eu.dir) }, ANIMA.TEMPO.meioPasso) } const b = el.querySelector('.base-caixa'); if (b && !SIS.calmo.matches) { b.classList.remove('vira'); void b.getBoundingClientRect(); b.classList.add('vira') } };
      el.querySelectorAll('.encaixe[data-ir]').forEach(e => { const ir = () => { SOM.tocar('toque'); location.hash = '#' + e.dataset.ir }; e.onclick = ir; e.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); ir() } } });
      // arrastar o boneco de lado também gira
      let gx = null; let avisou = false; palco.addEventListener('pointerdown', e => { if (!e.target.closest('.encaixe,button')) { gx = e.clientX; avisou = false } });
      palco.addEventListener('pointermove', e => { if (gx === null || avisou || Math.abs(e.clientX - gx) < 20) return; avisou = true; const bc = el.querySelector('.base-caixa'); if (bc && !SIS.calmo.matches) { bc.classList.remove('vira'); void bc.getBoundingClientRect(); bc.classList.add('vira') } });
      palco.addEventListener('pointerup', e => { if (gx !== null && Math.abs(e.clientX - gx) > 40) gira(e.clientX < gx ? 1 : -1); gx = null });
      palco.addEventListener('pointercancel', () => { gx = null }); palco.addEventListener('pointerleave', () => { gx = null });
      el.querySelector('#giraE').onclick = () => gira(-1); el.querySelector('#giraD').onclick = () => gira(1);
      const tema = () => guias(); document.addEventListener('tema', tema);
      guias();
      return () => { clearTimeout(tmMeio); P.solta(); document.removeEventListener('tema', tema) };
    }
  };
})();

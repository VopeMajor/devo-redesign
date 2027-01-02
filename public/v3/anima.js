/* DEVO v3 · ANIMA — um motor só para todos os personagens.
   Toda folha tem o mesmo formato: 8 colunas × 4 linhas de 80×96.
   Linhas: 0 frente, 1 esquerda, 2 direita, 3 costas.
   Colunas: 0–3 andar (contato, passagem, contato, passagem; `contato` diz em qual coluna está o primeiro: 0 nos NPCs, 1 no jogador), 4 parado, 5 boca aberta, 6 olhos fechados, 7 olhos fechados + boca aberta.
   Os tempos e as curvas são os mesmos para todos (TEMPO); cada personagem só muda a "personalidade" (perso),
   que multiplica esses tempos. Personagem novo = uma configuração: { folha, cintura, perso }.
   Só usa quadros que existem na folha: nada de girar, esticar ou balançar a imagem. */
window.ANIMA = (() => {
  const W = 80, H = 96, PE = 94;   // o pé toca o chão na linha 94 do quadro
  const TEMPO = {
    vel: 58,          // px/s andando (no tamanho da folha)
    passo: 8,         // px andados por quadro de passo: o pé acompanha o chão, não escorrega
    acel: .14,        // s para chegar à velocidade (e para frear)
    piscar: 120,      // ms de olho fechado
    piscarMin: 2500, piscarMax: 6000,   // intervalo entre piscadas (sorteado)
    dupla: .15,       // chance de piscar duas vezes seguidas
    vaoDupla: 150,    // ms entre as duas piscadas
    giroAuto: 1600,   // ms entre as viradas sozinhas (Espelho) até a pessoa mexer
    meioPasso: 90,    // ms do meio passo ao girar o boneco (Status, Espelho)
    respira: 3200,    // ms de um ciclo de respiração (cabeça e tronco descem 1 px; pés no chão)
    boca: 110,        // ms de uma sílaba (boca aberta + fechada)
    palavra: 45,      // ms entre palavras
    virgula: 260, ponto: 520   // pausas da fala
  };
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  /* o elenco: personagem novo = uma linha. cintura = linha onde a figura é cortada para respirar;
     rosto = [centro x, topo] da cabeça no quadro parado de frente (para retratos); perso multiplica os tempos */
  const aqui = document.currentScript ? document.currentScript.src : location.href;
  const ELENCO = {
    jogador: { nome: 'Você', contato: 1, cintura: 68, rosto: [41, 12], perso: {} },   // a folha vem do BONECO (aparência do espelho)
    galo: { nome: 'Galo', folha: '/v3/npc/galo-3.webp', cintura: 64, rosto: [40, 4], perso: { andar: .88, piscar: 1.35, respira: 1.2, fala: 1.2 } },
    herdeiro: { nome: 'Herdeiro', folha: '/v3/npc/herdeiro-2.webp', cintura: 64, rosto: [40, 5], perso: { andar: .9, piscar: 1.5, respira: 1.3, fala: 1.05 } },
    erick: { nome: 'Erick Zorak', folha: '/v3/npc/erick-2.webp', cintura: 62, rosto: [40, 1], perso: { andar: .8, piscar: 1.6, respira: 1.4, fala: 1.05 } },
    rato: { nome: 'Rato', folha: '/v3/npc/rato-2.webp', cintura: 64, rosto: [42, 3], perso: { piscar: .8, fala: .85 } },
    javali: { nome: 'Javali', folha: '/v3/npc/javali-3.webp', cintura: 62, rosto: [38, 4], perso: { andar: .92, piscar: 1.2, respira: 1.25, fala: .95 } },
    simon: { nome: 'Simon', folha: '/v3/npc/simon-3.webp', cintura: 68, rosto: [41, 15], perso: { andar: 1.12, piscar: .9, respira: .95, fala: .82 } },
    coruja: { nome: 'Coruja', folha: '/v3/npc/coruja-2.webp', cintura: 66, rosto: [40, 10], perso: { piscar: 1.5, respira: 1.15 } },
    trevor: { nome: 'Trevor', folha: '/v3/npc/trevor.webp', cintura: 78, rosto: [40, 44], perso: { andar: 1.3, piscar: .9, respira: .8, fala: .8 } },
    cerise: { nome: 'Cerise', folha: '/v3/npc/cerise.webp', cintura: 68, rosto: [40, 16], perso: { andar: 1.05, piscar: 0, respira: .9, fala: 1 } },
  };
  const aleat = (a, b) => a + Math.random() * (b - a);
  const agoraMs = () => performance.now();

  /* ---------- fala: o texto vira uma sequência de sílabas e pausas ---------- */
  const VOG = /[aeiouyáéíóúâêôãõàü]+/gi;
  function roteiro(texto, ritmo) {
    const seg = [];   // { ms, boca, ate } — ate = quantos caracteres do texto já aparecem no fim do trecho
    const re = /([^\s,;:.!?…]+)|([,;:]+)|([.!?…]+)|(\s+)/g; let m;
    while ((m = re.exec(texto))) {
      const fim = m.index + m[0].length;
      if (m[1]) {
        const n = Math.max(1, (m[1].match(VOG) || []).length), b = TEMPO.boca * ritmo;
        for (let i = 0; i < n; i++) {
          const ate = m.index + Math.round(m[1].length * (i + 1) / n), v = aleat(.85, 1.15);   // nenhuma sílaba igual à outra
          seg.push({ ms: b * .55 * v, boca: true, ate }, { ms: b * .45 * v, boca: false, ate });
        }
      } else if (m[2]) seg.push({ ms: TEMPO.virgula * ritmo, boca: false, ate: fim });
      else if (m[3]) seg.push({ ms: TEMPO.ponto * ritmo, boca: false, ate: fim });
      else seg.push({ ms: TEMPO.palavra * ritmo, boca: false, ate: fim });
    }
    return seg;
  }

  /* ---------- um personagem ---------- */
  /* cfg: { nome, folha, cintura, perso, x, y, dir, sombra } — dir também é para onde ele se vira ao parar */
  function ator(cfg) {
    const p = { andar: 1, piscar: 1, respira: 1, fala: 1, ...(cfg.perso || {}) };
    const a = {
      nome: cfg.nome || '', folha: cfg.folha, cintura: cfg.cintura ?? 64, contato: cfg.contato ?? 0, perso: p, sombra: cfg.sombra ?? true,
      x: cfg.x ?? 0, y: cfg.y ?? 0, dir: cfg.dir ?? 0, dirParado: cfg.dir ?? 0,
      vel: 0, mx: 0, my: 0, dist: 0, rota: null, vira: null, chegou: null, movido: false,
      fala: null, falaI: 0, falaT: 0, falaFim: null, aoMostrar: null,
      piscaFim: 0, dupla: 0, proxPisca: agoraMs() + aleat(800, TEMPO.piscarMax * p.piscar),
      respOff: Math.random() * TEMPO.respira * 2, chave: '', col: 4, r: 0, palco: null,
      get andando() { return !!a.rota || !!a.movido },
      olha(d) { a.dir = d; muda(a); return a },
      parado(d) { a.dirParado = d; return a },   // para onde se vira quando para de andar
      /* anda por uma rota [[x,y],...]; só freia no último ponto. opts.vira = direção ao chegar (padrão: dirParado) */
      anda(pontos, opts = {}) {
        termina(a, false);
        const r = pontos.filter(q => q && isFinite(q[0]));
        if (!r.length) return Promise.resolve(true);
        a.rota = r.map(([x, y]) => [x, y ?? a.y]); a.vira = opts.vira ?? null;
        liga(); return new Promise(ok => { a.chegou = ok });
      },
      vaiPara(x, y, opts) { return a.anda([[x, y ?? a.y]], opts) },
      para() { termina(a, false); a.rota = null; a.vel = 0; a.dist = 0; muda(a) },
      diz(texto, aoMostrar, pronto) {   // fala com a boca no ritmo das sílabas; aoMostrar(parte do texto já dita)
        if (a.falaFim) { const f = a.falaFim; a.falaFim = null; f(false) }
        // pronto: o mesmo roteiro para duas bocas que falam juntas (cena e retrato)
        a.fala = pronto || roteiro(texto, p.fala); a.falaI = 0; a.falaT = 0; a.texto = texto; a.aoMostrar = aoMostrar || null;
        if (a.aoMostrar) a.aoMostrar(texto.slice(0, a.fala.length ? a.fala[0].ate : 0));   // a 1ª sílaba já aparece com a boca abrindo
        liga(); return new Promise(ok => { a.falaFim = ok });
      },
      cala() { if (a.falaFim) { const f = a.falaFim; a.falaFim = null; f(false) } a.fala = null; muda(a) },
      troca(folha) { a.folha = folha; muda(a) },
      /* termina de uma vez o que está fazendo (aba escondida, tela fechando): chega ao fim da rota e da fala */
      conclui() {
        if (a.rota) { const [x, y] = a.rota[a.rota.length - 1]; a.x = x; a.y = y; chega(a) }
        if (a.fala) { if (a.aoMostrar) a.aoMostrar(a.texto); a.fala = null; const f = a.falaFim; a.falaFim = null; if (f) f(true) }
        a.chave = '';
      }
    };
    return a;
  }
  function muda(a) { a.chave = ''; if (a.palco) a.palco.sujo = true; liga() }   // pede um quadro novo mesmo com o laço dormindo
  function termina(a, ok) { const f = a.chegou; a.chegou = null; if (f) f(ok) }
  function chega(a) { a.rota = null; a.vel = 0; a.dist = 0; a.dir = a.vira ?? a.dirParado; a.vira = null; termina(a, true) }
  // a direção do quadro sai do eixo que mais anda: 0 frente (descendo), 3 costas (subindo), 1 esquerda, 2 direita
  const dirDe = (dx, dy) => Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);

  /* em que quadro do passo ele está: 0 e 2 são o pé tocando o chão (o som cai aí), 1 e 3 a passagem */
  const pisada = a => Math.floor(a.dist / TEMPO.passo) % 4;
  /* avança o tempo de um personagem; devolve true se o quadro mudou. vivo = false: fora da tela (só a lógica anda) */
  function atualiza(a, dt, t, vivo = true) {
    const p = a.perso, calmo = reduz.matches || !vivo;
    // andar: acelera, segue a rota, freia só antes do último ponto; se o caminho dá meia-volta, freia antes de virar
    if (a.rota) {
      const vMax = TEMPO.vel * p.andar, ac = vMax / TEMPO.acel;
      let resta = 0; for (let i = 0, px = a.x, py = a.y; i < a.rota.length; i++) { const [qx, qy] = a.rota[i]; resta += Math.hypot(qx - px, qy - py); px = qx; py = qy }
      const [qx, qy] = a.rota[0], dx = qx - a.x, dy = qy - a.y, d = Math.hypot(dx, dy);
      if (resta < .01) { a.x = a.rota[a.rota.length - 1][0]; a.y = a.rota[a.rota.length - 1][1]; chega(a) }
      else if (d < .01) a.rota.shift();
      else {
        const ux = dx / d, uy = dy / d;
        if (a.vel > 0 && ux * a.mx + uy * a.my < 0) {   // meia-volta: freia no sentido em que já ia
          a.vel = Math.max(0, a.vel - ac * dt); a.x += a.mx * a.vel * dt; a.y += a.my * a.vel * dt; a.dist += a.vel * dt;
        } else {
          a.vel = Math.min(a.vel + ac * dt, vMax, Math.sqrt(2 * ac * resta) + 4);
          const s = Math.min(a.vel * dt, d); a.x += ux * s; a.y += uy * s; a.dist += s; a.mx = ux; a.my = uy;
          a.dir = dirDe(dx, dy);
        }
      }
    }
    const andando = !!a.rota || !!a.movido;   // movido: quem move é a cena (teclas do Quarto, provador); a.dist conta os passos
    // piscar: intervalo sorteado; às vezes duas vezes; não pisca andando (não há quadro) nem de costas
    let olhos = false;
    if (!calmo && a.dir !== 3 && !andando) {
      if (t >= a.proxPisca) {
        a.piscaFim = t + TEMPO.piscar;
        a.dupla = Math.random() < TEMPO.dupla ? a.piscaFim + TEMPO.vaoDupla : 0;
        a.proxPisca = t + aleat(TEMPO.piscarMin, TEMPO.piscarMax) * p.piscar;
      }
      if (a.dupla && t >= a.dupla) { a.piscaFim = t + TEMPO.piscar; a.dupla = 0 }
      olhos = t < a.piscaFim;
    } else if (a.proxPisca < t + 400) a.proxPisca = t + 400;
    // fala
    let boca = false;
    if (a.fala) {
      a.falaT += dt * 1000;
      while (a.fala && a.falaI < a.fala.length && a.falaT >= a.fala[a.falaI].ms) {
        a.falaT -= a.fala[a.falaI].ms;
        a.falaI++;
        if (a.aoMostrar && a.falaI < a.fala.length) a.aoMostrar(a.texto.slice(0, a.fala[a.falaI].ate));   // o texto acompanha a sílaba que começa
      }
      if (a.falaI >= a.fala.length) { if (a.aoMostrar) a.aoMostrar(a.texto); a.fala = null; const ok = a.falaFim; a.falaFim = null; if (ok) ok(true) }
      else boca = a.fala[a.falaI].boca && a.dir !== 3 && !andando;
    }
    // respirar: só parado; em "reduzir movimento" fica imóvel
    let r = 0;
    if (!calmo && !andando) {
      const ciclo = TEMPO.respira * p.respira, f = ((t + a.respOff) % ciclo) / ciclo;   // pelo relógio: não depende do laço estar acordado
      r = f > .5 && f < .9 ? 1 : 0;
    }
    // andar: o primeiro quadro já é o passo (contato); no contato o peso cai: tronco e cabeça 1 px abaixo, pés no chão
    const pisa = pisada(a);
    if (andando && !calmo && pisa % 2 === 0) r = 1;
    a.col = andando ? (pisa + a.contato) % 4 : boca ? (olhos ? 7 : 5) : (olhos ? 6 : 4);
    a.r = r;
    const k = `${a.dir}|${a.col}|${r}|${Math.round(a.x)}|${Math.round(a.y)}`;
    if (k === a.chave) return false;
    a.chave = k; return true;
  }

  /* o quadro atual: de onde recortar na folha e onde pôr (x = centro dos pés, y = chão) */
  function quadro(a) { return { sx: a.col * W, sy: a.dir * H, X: Math.round(a.x) - W / 2, Y: Math.round(a.y) - PE, r: a.r, c: a.cintura } }
  /* recorta o quadro atual da folha e põe com o canto em (X, Y). Respirar e pisar: tronco e cabeça 1 px abaixo, pés parados
     (a figura é cortada na cintura) */
  function recorta(g, a, X, Y, folha = a.folha) {
    if (!folha) return;
    const q = quadro(a);
    if (!q.r) { g.drawImage(folha, q.sx, q.sy, W, H, X, Y, W, H); return }
    g.drawImage(folha, q.sx, q.sy + q.c, W, H - q.c, X, Y + q.c, W, H - q.c);
    g.drawImage(folha, q.sx, q.sy, W, q.c, X, Y + q.r, W, q.c);
  }
  function desenha(g, a, folha = a.folha) {
    if (!folha) return;
    const q = quadro(a);
    if (a.sombra) { g.fillStyle = typeof a.sombra === 'string' ? a.sombra : 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(Math.round(a.x), Math.round(a.y) - 1, 15, 3.5, 0, 0, 7); g.fill() }
    recorta(g, a, q.X, q.Y, folha);
  }

  /* ---------- o relógio único: palcos e cenas inteiras (relogio) usam o mesmo laço ---------- */
  const palcos = new Set(), relogios = new Map();   // relógio → precisa() (sem ela: sempre precisa)
  let raf = 0, ult = 0, dormindo = 0;
  function laco(t) {
    if (window.VIRA && VIRA.virando && !document.hidden) { ult = 0; raf = requestAnimationFrame(laco); return }   // com uma folha no ar, a cena atrás da janela espera menos de um segundo
    raf = 0; const dt = ult ? Math.min(t - ult, 50) / 1000 : 0; ult = t;   // aparelho lento: câmera lenta, nunca parado; depois de dormir: dt 0
    for (const P of palcos) {
      if (!P.cv.isConnected) { P.solta(); continue }   // a tela trocou e o canvas saiu da página: o palco sai junto
      let muda = P.sujo;
      for (const a of P.atores) if (atualiza(a, dt, t, P.visivel)) muda = true;
      if (muda && P.visivel) P.desenha();
    }
    for (const f of relogios.keys()) f(dt, t);
    if (document.hidden) { ult = 0; return }
    if (raf || dormindo) return;   // algo de dentro do laço já chamou liga(): nunca dois laços
    if (precisa()) { raf = requestAnimationFrame(laco); return }
    // ninguém agindo: dorme até a próxima piscada ou virada da respiração (o celular descansa entre elas)
    ult = 0;   // o laço vai parar: o próximo quadro começa do zero
    const ms = proximo(t); if (ms != null) dormindo = setTimeout(() => { dormindo = 0; liga() }, Math.max(16, ms));
  }
  function proximo(t) {
    if (reduz.matches) return null;
    let m = Infinity;
    for (const P of palcos) if (P.visivel) for (const a of P.atores) {
      const c = TEMPO.respira * a.perso.respira, f = (t + a.respOff) % c;
      if (a.dir !== 3) m = Math.min(m, a.proxPisca - t);   // de costas não pisca: não acorda por isso
      m = Math.min(m, (f < c * .5 ? c * .5 : f < c * .9 ? c * .9 : c) - f + 1);
      if (a.piscaFim > t) m = Math.min(m, a.piscaFim - t);
      if (a.dupla > t) m = Math.min(m, a.dupla - t);
    }
    return isFinite(m) ? m : null;
  }
  // só pede o próximo quadro se há o que fazer: cena registrada, palco à vista com gente viva,
  // ou alguém andando/falando (mesmo fora da tela, para as promessas terminarem)
  function precisa() {
    for (const p of relogios.values()) if (!p || p()) return true;
    for (const P of palcos) {
      if (P.visivel && P.sujo) return true;
      for (const a of P.atores) if (a.rota || a.fala || a.movido) return true;
    }
    return false;
  }
  // acorda o laço por um quadro; ele mesmo decide se continua, dorme até o próximo acontecimento ou para
  function liga() { if (dormindo) { clearTimeout(dormindo); dormindo = 0 } if (!raf && !document.hidden && (palcos.size || relogios.size)) raf = requestAnimationFrame(laco) }
  reduz.addEventListener('change', () => { for (const P of palcos) { P.sujo = true; for (const a of P.atores) a.chave = '' } liga() });
  // aba escondida: o navegador para os quadros; quem anda chega e quem fala termina, para nada ficar esperando
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; ult = 0; if (dormindo) { clearTimeout(dormindo); dormindo = 0 } for (const P of palcos) { for (const a of P.atores) a.conclui(); P.sujo = true } }
    else liga();
  });
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { for (const e of es) { const P = e.target._palco; if (P) { P.visivel = e.isIntersecting; P.sujo = true; liga() } } }) : null;
  /* uma cena com laço próprio (ex.: o Quarto) entra no mesmo relógio: fn(dt, t). precisa() diz se ainda há o que animar
     (sem ela, roda todo quadro); quando não há, o laço dorme e a cena chama ANIMA.acorda() ao receber um toque ou tecla.
     Devolve a função que a tira. */
  function relogio(fn, precisa) { relogios.set(fn, precisa || null); liga(); return () => relogios.delete(fn) }

  /* opts: largura e altura lógicas (px da folha), escala(cssLargura) → inteiro, fundo(g, P), desenhaAtor(g, a) e aoMedir(P).
     fixa: true = o canvas tem sempre largura × altura (retratos, Status); senão a largura acompanha a caixa */
  function palco(cv, opts = {}) {
    const g = cv.getContext('2d');
    const P = {
      cv, atores: [], visivel: true, sujo: true, larg: typeof opts.largura === 'number' ? opts.largura : 300, alt: 120,
      ator(cfg) { const a = ator(cfg); a.palco = P; P.atores.push(a); P.sujo = true; liga(); return a },
      tira(a) { a.para(); a.cala(); P.atores = P.atores.filter(b => b !== a); P.sujo = true; liga() },
      desenha() {
        P.sujo = false; g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height);
        if (opts.fundo) opts.fundo(g, P);
        for (const a of [...P.atores].sort((m, n) => m.y - n.y)) (opts.desenhaAtor || desenha)(g, a);
      },
      medir() {
        const css = cv.parentElement.clientWidth, e = Math.max(1, (opts.escala || (w => Math.max(1, Math.floor(w / P.larg))))(css));
        if (typeof opts.largura === 'function') P.larg = opts.largura(e, css);   // retratos: o tamanho acompanha a moldura
        P.alt = typeof opts.altura === 'function' ? opts.altura(e, css) : (opts.altura || 120);   // a altura pode depender da escala
        const larg = opts.fixa ? P.larg : Math.floor(css / e); if (cv.width !== larg) cv.width = larg; if (cv.height !== P.alt) cv.height = P.alt;
        cv.style.width = larg * e + 'px'; cv.style.height = P.alt * e + 'px';
        P.largura = larg; P.escala = e; if (opts.aoMedir) opts.aoMedir(P); P.sujo = true;
      },
      solta() { for (const a of P.atores) { a.para(); a.cala() } palcos.delete(P); if (io) io.unobserve(cv); if (ro) ro.disconnect() }
    };
    cv._palco = P; cv.style.imageRendering = 'pixelated';
    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { P.medir(); liga() }) : null;
    if (ro) ro.observe(cv.parentElement); P.medir();
    if (io) io.observe(cv);
    palcos.add(P); liga();
    return P;
  }

  const imagens = new Map();
  function folha(src) {
    if (!imagens.has(src)) imagens.set(src, new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = e => { imagens.delete(src); erro(e) }; i.src = src }));
    return imagens.get(src);
  }

  return { acorda: liga, W, H, PE, TEMPO, ELENCO, roteiro, ator, atualiza, pisada, quadro, recorta, desenha, palco, relogio, folha, get calmo() { return reduz.matches } };
})();

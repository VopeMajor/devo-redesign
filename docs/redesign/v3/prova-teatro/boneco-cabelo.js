/* DEVO v3 · cabelos em pixel feitos de mechas.
   Cada mecha é uma fita: uma linha central em 3D (em volta da cabeça, que é uma esfera de raio 1) e uma largura que afina.
   A mesma definição serve para frente, lado e costas, no boneco (pequeno) e no retrato (grande).
   Espaço da cabeça: x para a direita de quem olha de frente, y para baixo, z para fora do rosto. Sobrancelhas em y≈0. */
(function () {
  const G = Math.PI / 180;
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const LUZ = norm([-0.6, -0.7, 0.55]);            // a vela fica em cima, à esquerda
  const MEIO = norm([LUZ[0], LUZ[1], LUZ[2] + 1]);  // brilho do cabelo (a "auréola")
  // ponto na esfera: az 0 = frente, + = para a direita da tela; el + = para cima; r = distância do centro
  const S = (az, el, r = 1.08) => [r * Math.cos(el * G) * Math.sin(az * G), -r * Math.sin(el * G), r * Math.cos(el * G) * Math.cos(az * G)];
  const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mix = (a, b, t) => a + (b - a) * t;

  /* ---------- curva suave (Catmull-Rom) pelos pontos de controle */
  function curva(pts, porTrecho = 6) {
    const out = [], n = pts.length;
    if (n < 2) return pts.slice();
    const P = i => pts[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (let k = 0; k < porTrecho; k++) {
        const t = k / porTrecho, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map(c => .5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
      }
    }
    out.push(pts[n - 1]);
    return out;
  }

  /* ---------- peças que os cortes usam */
  // mecha: pontos de controle e larguras [raiz, meio, ponta] em unidades da cabeça
  const M = (pts, w = [.3, .28, 0], o = {}) => ({ pts, w, ...o });
  // cair: do ponto p, desce até y1 (gravidade), abrindo para fora; onda faz cachos largos
  function cai(p, y1, { abre = 0, frente = 0, onda = 0, fase = 0, passos = 4 } = {}) {
    const out = [];
    for (let i = 1; i <= passos; i++) {
      const t = i / passos, y = mix(p[1], y1, t), lado = Math.sign(p[0]) || 1;
      const ox = abre * lado * Math.sin(t * Math.PI * .5) + onda * Math.sin(t * Math.PI * 2.2 + fase) * (t > .08 ? 1 : 0);
      out.push([p[0] + ox, y, p[2] + frente * t]);
    }
    return out;
  }
  // franja: cada item [az da raiz, az da ponta, el da ponta, largura, (opcional) ponta cega]
  const franja = (itens, { elRaiz = 64, r = 1.1, bojo = 1.15 } = {}) => itens.map(([a0, a1, el, w = .34, cega = 0]) =>
    M([S(a0 * .55, elRaiz, 1.05), S(mix(a0, a1, .45), 34, bojo), S(mix(a0, a1, .85), 12, r), S(a1, el, 1.06)], [w, w * .92, cega ? w * .85 : 0]));
  // coroa: mechas que saem do alto e cobrem a cabeça, com as pontas em volta (el da ponta)
  const coroa = (azs, el = 20, w = .42, r = 1.12) => azs.map(a => M([S(a * .2, 86, 1.06), S(a, 55, r + .02), S(a, el, r)], [w, w, w * .7]));
  // nuca: mechas de trás, curtas, com pontas
  const nuca = (azs, el = -38, w = .34) => azs.map((a, i) => M([S(a, 52, 1.1), S(a, 10, 1.14), S(a + (i % 2 ? 4 : -4), el, 1.08)], [w, w * .9, 0]));
  // laterais curtas sobre a orelha
  const tempora = (lado, el = -28, w = .34, dz = 0) => [M([S(lado * 62, 50, 1.08), S(lado * 86, 18, 1.15), soma(S(lado * 94, el, 1.1), [0, 0, dz])], [w, w * .9, 0])];
  // bola (coque, cachos): centro, raio
  const B = (c, r, o = {}) => ({ bola: c, r, ...o });

  /* ---------- os cortes */
  const CORTES = {
    bagunca: {
      nome: 'Repicado', linha: { frente: 28, lado: -16, tras: -56 },
      mechas() {
        return [
          ...coroa([-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180], 18, .46),
          ...nuca([132, 150, 168, 186, 204, 222], -54),
          ...tempora(-1, -30), ...tempora(1, -30),
          M([S(-112, 40), S(-118, 6, 1.15), S(-112, -34, 1.08)], [.34, .3, 0]), M([S(112, 40), S(118, 6, 1.15), S(112, -34, 1.08)], [.34, .3, 0]),
          ...franja([[-54, -68, -16, .42], [-30, -40, -8, .5], [-6, -12, -12, .5], [18, 16, -4, .48], [40, 50, -10, .46], [58, 72, -20, .36]]),
          M([S(8, 80, 1.05), [.08, -1.32, .12], [.3, -1.42, .1], [.42, -1.3, .12]], [.16, .1, 0], { topo: 1 }) // o fio rebelde
        ];
      }
    },
    lateral: {
      nome: 'Lateral', linha: { frente: 30, lado: -14, tras: -54 },
      mechas() {
        return [
          ...coroa([-150, -110, -70, -30, 10, 50, 90, 130, 170], 18, .48),
          ...nuca([140, 160, 180, 200, 220], -50, .4),
          ...tempora(-1, -26, .38), ...tempora(1, -22, .36),
          // a risca fica à direita; tudo cai varrido para a esquerda
          ...[[34, -62, -16, .44], [26, -44, -10, .46], [18, -26, -2, .44], [10, -8, 8, .42], [40, 12, 18, .38], [46, 34, 20, .34], [56, 58, 4, .3]]
            .map(([a0, a1, el, w]) => M([S(a0, 78, 1.06), S(mix(a0, a1, .3), 52, 1.17), S(mix(a0, a1, .75), 26, 1.14), S(a1, el, 1.06)], [w, w, 0]))
        ];
      }
    },
    bob: {
      nome: 'Chanel', linha: { frente: 30, lado: -30, tras: -60 },
      mechas() {
        const lado = s => [70, 86, 102, 118, 134, 150, 166].map((a, i) => { const p = S(s * a, 8, 1.15); return M([S(s * a * .7, 70, 1.06), S(s * a, 34, 1.17), p, ...cai(p, .9 + (i % 2) * .1 + (a < 90 ? .06 : 0), { abre: .06, frente: a < 100 ? .16 : 0, passos: 2 }), [p[0] * .86, 1.04 + (i % 2) * .08, p[2] + (a < 100 ? .22 : 0)]], [.42, .44, .06]) });
        return [
          ...coroa([-160, -120, -80, -40, 0, 40, 80, 120, 160], 30, .5),
          ...lado(-1), ...lado(1), M([S(180, 8, 1.13), ...cai(S(180, 8, 1.13), 1, { passos: 2 })], [.5, .5, .45]),
          ...franja([[-50, -58, -4, .42], [-32, -36, -12, .46], [-14, -16, -6, .44], [4, 6, -14, .44], [22, 26, -6, .44], [40, 48, -10, .42], [56, 64, 0, .34]], { bojo: 1.17 })
        ];
      }
    },
    longo: {
      nome: 'Longo', linha: { frente: 30, lado: -30, tras: -70 },
      mechas() {
        const fio = (a, el, y1, w, o) => { const p = S(a, el, 1.13); return M([S(a * .6, 72, 1.06), S(a, 36, 1.16), p, ...cai(p, y1, o)], [w, w * 1.05, w * .1]) };
        return [
          ...coroa([-160, -125, -90, -55, -20, 20, 55, 90, 125, 160], 30, .5),
          ...[100, 127, 153, 180, 207, 233, 260].map((a, i) => fio(a, 6, [2, 2.2, 2.36, 2.46, 2.36, 2.2, 2][i], .56, { abre: [.18, .11, .05, 0, .05, .12, .2][i], onda: .05, fase: i * 1.7, passos: 5 })), // a barra em V; de costas, mechas que dá para contar (em leque)
          ...[161, 199].map(a => fio(a, 6, 2.02, .78, { passos: 5 })), // por baixo, fecha a massa até a cintura: o vestido não aparece entre as pontas
          ...[-1, 1].map(s => fio(s * 86, 7, 2.1, .56, { abre: .06, frente: .34, passos: 5 })), // uma mecha de cada lado, na frente do ombro
          // franja em pontas e uma mecha fina de cada lado, na frente da orelha, até o peito
          ...franja([[-52, -60, -6, .4], [-34, -38, -12, .44], [-16, -18, -4, .44], [2, 2, -14, .44], [20, 24, -6, .44], [38, 44, -12, .42], [54, 62, -2, .34]], { bojo: 1.17 }),
          ...[-1, 1].map(s => M([S(s * 50, 40, 1.12), S(s * 66, 6, 1.15), [s * .9, .5, .44], [s * .88, 1.1, .5], [s * .82, 1.5, .5]], [.3, .32, .04]))
        ];
      }
    },
    ondulado: {
      nome: 'Ondulado', linha: { frente: 30, lado: -30, tras: -70 },
      mechas() {
        const fio = (a, el, y1, w, o) => { const p = S(a, el, 1.16); return M([S(a * .6, 72, 1.06), S(a, 36, 1.2), p, ...cai(p, y1, o)], [w, w * 1.15, w * .15]) };
        return [
          ...coroa([-160, -125, -90, -55, -20, 20, 55, 90, 125, 160], 30, .52, 1.15),
          ...[104, 142, 180, 218, 256].map((a, i) => fio(a, 6, [2.06, 2.22, 2.3, 2.2, 2.06][i], .74, { abre: .18, onda: .14, fase: i * 1.3, passos: 8 })),
          ...[-1, 1].flatMap(s => [fio(s * 80, 6, 1.98, .42, { abre: .14, frente: .4, onda: .14, fase: 1, passos: 8 }), fio(s * 94, 8, 2.08, .4, { abre: .16, frente: .18, onda: .15, fase: 2.4, passos: 8 })]),
          // risca de lado, franja varrida
          ...[[30, -50, 2, .42], [22, -30, 10, .42], [14, -12, 14, .4], [40, 20, 18, .38], [50, 50, 4, .34]].map(([a0, a1, el, w]) => M([S(a0, 76, 1.06), S(mix(a0, a1, .3), 50, 1.19), S(mix(a0, a1, .75), 22, 1.15), S(a1, el, 1.07)], [w, w, 0])),
          M([S(-52, 30, 1.12), S(-64, -4, 1.16), [-.86, .6, .5], [-.82, 1.0, .62], [-.9, 1.4, .6]], [.34, .36, .08])
        ];
      }
    },
    hime: {
      nome: 'Princesa', linha: { frente: 30, lado: -30, tras: -70 },
      mechas() {
        const fio = (a, el, y1, w, o) => { const p = S(a, el, 1.13); return M([S(a * .6, 72, 1.06), S(a, 36, 1.15), p, ...cai(p, y1, o)], [w, w, w * .95]) };
        return [
          ...coroa([-160, -125, -90, -55, -20, 20, 55, 90, 125, 160], 30, .5),
          ...[104, 142, 180, 218, 256].map((a, i) => fio(a, 6, [2.3, 2.4, 2.46, 2.4, 2.3][i], .74, { abre: [.08, .03, 0, .04, .09][i], passos: 4 })),
          // as mechas do rosto, cortadas retas na altura do queixo
          ...[-1, 1].flatMap(s => [fio(s * 70, 4, .98, .42, { frente: .2, passos: 2 }), fio(s * 84, 6, .98, .4, { frente: .1, passos: 2 })]),
          ...franja([[-46, -48, 2, .4, 1], [-30, -30, 1, .4, 1], [-14, -14, 1, .4, 1], [2, 2, 1, .4, 1], [18, 18, 1, .4, 1], [34, 34, 1, .4, 1], [48, 50, 2, .38, 1]], { bojo: 1.15 })
        ];
      }
    },
    rabo: {
      nome: 'Rabo de cavalo', linha: { frente: 32, lado: -16, tras: -56 }, laco: [[.22, -.62, -1.06]],
      mechas() {
        const no = [.18, -.6, -1.1];
        return [
          // puxado para trás: a coroa converge no laço
          ...[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180].map(a => M([S(a, 22, 1.06), S(a, 50, 1.1), S(mix(a, 180, .6), 64, 1.08), no], [.42, .4, .2])),
          ...tempora(-1, -16, .3, .05), ...tempora(1, -16, .3, .05),
          ...franja([[-36, -48, 6, .34], [-18, -26, 4, .36], [0, -8, 8, .36], [18, 14, 12, .34], [34, 44, 4, .3]], { elRaiz: 60 }),
          // o rabo: cai atrás e balança para a direita
          ...[-.06, 0, .06, .12].map((d, i) => M([no, [no[0] + .1 + d, -.5, -1.36], [.4 + d, .2, -1.42], [.48 + d * 1.2, 1.1, -1.3], [.5 + d * 1.2, 1.7 + i * .1, -1.16]], [.32, .34, .02], { rabo: 1 }))
        ];
      }
    },
    chiquinha: {
      nome: 'Maria-chiquinha', linha: { frente: 32, lado: -16, tras: -54 }, laco: [[-.92, -.52, -.34], [.92, -.52, -.34]],
      mechas() {
        const nos = [[-.9, -.5, -.36], [.9, -.5, -.36]];
        return [
          ...[-150, -120, -90, -60, -30, 30, 60, 90, 120, 150, 180].map(a => M([S(a * .1, 84, 1.06), S(a, 50, 1.11), nos[a < 0 || a === 180 ? 0 : 1]], [.42, .4, .2])),
          ...nuca([150, 170, 190, 210], -50, .4),
          ...franja([[-44, -52, 4, .34], [-26, -30, 2, .36], [-8, -10, 4, .36], [10, 12, 2, .36], [28, 32, 4, .34], [46, 54, 6, .32]]),
          ...nos.flatMap(([x, y, z]) => { const s = Math.sign(x); return [-.06, .02, .1].map((d, i) => M([[x, y, z], [x + s * (.1 + d), y + .12, z - .05], [x + s * (.3 + d), .4, z - .02], [x + s * (.16 + d), 1.0, z], [x + s * (.04 + d * .5), 1.6 + i * .07, z + .04]], [.1, .44, .02])) })
        ];
      }
    },
    coque: {
      nome: 'Coque', linha: { frente: 32, lado: -14, tras: -56 },
      mechas() {
        const c = [0, -1.08, -.42];
        return [
          ...[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180].map(a => M([S(a, 20, 1.06), S(a, 52, 1.1), [c[0] + Math.sin(a * G) * .3, c[1] + .25, c[2] + Math.cos(a * G) * .3]], [.44, .4, .2])),
          B(c, .5, { coque: 1 }),
          ...franja([[-34, -42, 8, .34], [-16, -20, 6, .34], [2, 0, 10, .34], [20, 24, 6, .32], [36, 44, 10, .3]], { elRaiz: 58 }),
          // fios soltos que emolduram o rosto
          ...[-1, 1].map(s => M([S(s * 58, 30, 1.1), S(s * 70, 2, 1.13), [s * .9, .55, .42], [s * .84, .95, .46]], [.2, .18, 0]))
        ];
      }
    },
    curto: {
      nome: 'Curtinho', linha: { frente: 34, lado: 2, tras: -34 },
      mechas() {
        return [
          // tufos em cima, com volume e pontas soltas (nada de "capacete")
          ...[-150, -115, -80, -45, -10, 25, 60, 95, 130, 165].map((a, i) => M([S(a * .2, 86, 1.06), S(a, 58, 1.21), S(a + (i % 2 ? 10 : -10), 24 + (i % 3) * 7, 1.15)], [.52, .5, .06])),
          ...nuca([140, 162, 184, 206, 228], -26, .4),
          ...tempora(-1, -4, .36), ...tempora(1, -4, .36),
          // franja comprida, varrida para a esquerda de quem olha, com as pontas em diagonal
          ...[[46, -42, 6, .5], [32, -24, 10, .5], [18, -6, 14, .46], [58, 16, 18, .4], [66, 42, 12, .34]].map(([a0, a1, el, w]) => M([S(a0, 82, 1.06), S(mix(a0, a1, .35), 56, 1.21), S(mix(a0, a1, .8), 26, 1.15), S(a1, el, 1.08)], [w, w, 0])),
          M([S(-20, 82, 1.06), [-.06, -1.36, .1], [.2, -1.46, .06], [.34, -1.36, .1]], [.16, .1, 0], { topo: 1 }) // um fio em pé
        ];
      }
    },
    tranca: {
      nome: 'Trança', linha: { frente: 32, lado: -16, tras: -54 }, laco: [[.96, 1.94, .5]],
      mechas() {
        const no = [.74, .62, -.12];
        const elos = []; // a trança: gomos alternados que descem pela frente do ombro direito
        for (let i = 0; i < 9; i++) { const t = i / 8, s = i % 2 ? 1 : -1; elos.push(B([mix(.8, .94, t) + s * .09, mix(.78, 1.84, t), mix(.12, .52, Math.sqrt(t))], mix(.25, .19, t), { gomo: s })) }
        return [
          // tudo puxado para trás da orelha direita
          ...[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180].map(a => M([S(a, 24, 1.06), S(a, 50, 1.1), S(mix(a, 110, .55), 30, 1.12), no], [.42, .4, .24])),
          ...tempora(-1, -18, .3, .04),
          ...franja([[-40, -50, 4, .34], [-22, -28, 2, .36], [-4, -8, 6, .36], [14, 12, 8, .34], [30, 40, 4, .3]], { elRaiz: 60 }),
          ...elos,
          M([[.94, 1.9, .52], [.96, 2.0, .52], [.98, 2.12, .5]], [.2, .22, 0]) // o pincel na ponta
        ];
      }
    },
    cacheado: {
      nome: 'Cacheado', linha: { frente: 30, lado: -20, tras: -50 },
      mechas() {
        const bolas = [], n = 38; // poucos cachos grandes: a silhueta lê de longe
        for (let i = 0; i < n; i++) { // pontos espalhados por igual na esfera (espiral de Fibonacci)
          const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
          const p = [Math.cos(a) * r, y, Math.sin(a) * r], el = Math.asin(-p[1]) / G, az = Math.atan2(p[0], p[2]) / G;
          const lim = Math.abs(az) < 60 ? 24 : Math.abs(az) < 110 ? -26 : -55;
          if (el < lim) continue;
          bolas.push(B([p[0] * 1.22, p[1] * 1.16 - .06, p[2] * 1.22], .44 + (i % 3) * .05));
        }
        // cachos da franja, caindo sobre a testa
        [-.5, -.17, .17, .5].forEach((x, i) => bolas.push(B([x, -.5 + (i % 2) * .08, .98], .27)));
        [-1, 1].forEach(s => bolas.push(B([s * 1.12, .35, .3], .3), B([s * 1.08, .7, .05], .28)));
        return bolas;
      }
    }
  };

  /* ---------- desenho */
  const cache = new Map();
  function prepara(nome) {
    if (cache.has(nome)) return cache.get(nome);
    const c = CORTES[nome] || CORTES.bagunca, lista = c.mechas().map((m, i) => m.bola ? { ...m, id: i } : { ...m, id: i, linha: curva(m.pts, 6) });
    // a mecha que leva a outra cor: a da franja (ponta perto da testa, na frente) mais à direita de quem olha
    let melhor = -9; lista.forEach(m => { const p = m.bola || m.linha[m.linha.length - 1]; if (m.gomo || m.topo || p[2] < .55 || p[1] < -.75 || p[1] > .45 || p[0] < -.1) return; const nota = p[2] + p[0] * .6; if (nota > melhor) { melhor = nota; lista.destaque = m.id } });
    lista.maxY = Math.max(...lista.map(m => m.bola ? m.bola[1] + m.r : Math.max(...m.linha.map(p => p[1])))); // até onde o cabelo desce (para as pontas)
    cache.set(nome, lista);
    return lista;
  }
  const gira = (p, a) => { const c = Math.cos(a * G), s = Math.sin(a * G); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c] };
  const desgira = (p, a) => gira(p, -a);
  const largura = (w, t) => t < .5 ? mix(w[0], w[1], t * 2) : mix(w[1], w[2], Math.pow((t - .5) * 2, 2.2)); // larga até perto da ponta, afina no fim
  // linha onde o cabelo começa (em el), conforme o lado da cabeça
  const linhaEm = (lin, az) => { const c = Math.cos(az * G); return c >= 0 ? mix(lin.lado, lin.frente, c) : mix(lin.lado, lin.tras, -c) };
  function tomDe(n, extra = 0) {
    const d = dot(n, LUZ);
    let t = d > .3 ? 1 : d > -.18 ? 2 : 3;
    return Math.min(3, t + extra);
  }

  /* desenha o corte numa vista: { W, H, cx, cy, rx, ry, ang } (ang: 0 frente, -90 olhando para a esquerda, 180 costas).
     Devolve tom (-1 = vazio; 0..3), z (profundidade, + para quem olha) e id da mecha. */
  const feitos = new Map(); // o mesmo corte na mesma posição sai da memória (o andar repete poucas posições)
  function desenha(nome, v) {
    const k = [nome, v.W, v.H, v.cx, v.cy, v.rx, v.ry, v.ang || 0, v.mapaY ? 1 : 0, Math.round((v.vento || 0) * 8), Math.round((v.ventoY || 0) * 8), v.franja || 0].join('|');
    let r = feitos.get(k); if (r) { feitos.delete(k); feitos.set(k, r); return r } // o usado por último fica no fim da fila
    r = desenhaJa(nome, v); feitos.set(k, r); if (feitos.size > 120) feitos.delete(feitos.keys().next().value);
    return r;
  }
  function desenhaJa(nome, v) {
    const { W, H, cx, cy, rx, ry, ang = 0 } = v, R = (rx + ry) / 2, my = v.mapaY || (y => y);
    const pende = (y, t) => Math.max(0, Math.min(1.8, (y + .12) / 1.1)) * Math.pow(Math.max(0, t), 1.4); // quanto o ponto balança
    const pv = (y, t) => Math.min(1, pende(y, t)); // de cima a baixo a ponta só atrasa, nunca passa da cabeça
    const lista0 = prepara(nome), pT = pende(lista0.maxY, 1), pTv = pv(lista0.maxY, 1);
    // a ponta anda em pixels inteiros: nada de brilho "fervendo" de um quadro para o outro
    const VX = nome === 'cacheado' ? 0 : pT > 0 ? Math.round((v.vento || 0) * R * .11 * pT) / pT : 0, VY = pTv > 0 ? Math.round((v.ventoY || 0) * R * .07 * pTv) / pTv : 0; // cacho miúdo quica, não balança
    const VXr = Math.round((v.vento || 0) * R * .11 * 1.4) / 1.4, VYr = Math.round((v.ventoY || 0) * R * .07) ; // o rabo: a ponta também anda em pixels inteiros
    const pequeno = R < 18, YB = -.62;
    const tom = new Int8Array(W * H).fill(-1), zb = new Float32Array(W * H).fill(-1e9), ids = new Int16Array(W * H).fill(-1), brilhoOk = new Uint8Array(W * H), tq = new Float32Array(W * H), uq = new Float32Array(W * H), hx = new Float32Array(W * H), hy = new Float32Array(W * H);
    const corte = CORTES[nome] || CORTES.bagunca;
    const lista = prepara(nome);
    let HX = 0, HY = 0; // posição na cabeça (sem girar) do que está sendo desenhado
    const escreve = (x, y, z, t, id, br, tl = 0, ul = 0) => { const i = y * W + x; if (z <= zb[i]) return; zb[i] = z; tom[i] = t; ids[i] = id; brilhoOk[i] = br ? 1 : 0; tq[i] = tl; uq[i] = ul; hx[i] = HX; hy[i] = HY };
    // 1) a base: a calota da cabeça, sempre um tom abaixo (vira profundidade entre as mechas)
    const rc = 1.03;
    for (let y = Math.floor(cy - ry * 1.1); y <= cy + ry * 1.1; y++) for (let x = Math.floor(cx - rx * 1.1); x <= cx + rx * 1.1; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const X = (x + .5 - cx) / (rx * rc), Y = (y + .5 - cy) / (ry * rc), q = 1 - X * X - Y * Y; if (q < 0) continue;
      const Z = Math.sqrt(q), p = desgira([X, Y, Z], ang), el = Math.asin(Math.max(-1, Math.min(1, -p[1]))) / G, az = Math.atan2(p[0], p[2]) / G;
      if (el < linhaEm(corte.linha, az)) continue;
      HX = p[0]; HY = p[1]; escreve(x, y, Z * rc, Math.max(2, tomDe([X, Y, Z])), -2, 0);
    }
    // 2) as mechas e as bolas
    for (const m of lista) {
      if (m.bola) {
        const c = gira(m.bola, ang), pb = pende(m.bola[1], 1), sx = cx + c[0] * rx + Math.round(VX * pb), sy = cy + my(c[1]) * ry + Math.round(VY * Math.min(1, pb)), r = m.r * R; HX = m.bola[0]; HY = m.bola[1];
        for (let y = Math.floor(sy - r - 1); y <= sy + r + 1; y++) for (let x = Math.floor(sx - r - 1); x <= sx + r + 1; x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const X = (x + .5 - sx) / r, Y = (y + .5 - sy) / r, q = 1 - X * X - Y * Y; if (q < 0) continue;
          const n = [X, Y, Math.sqrt(q)], rr = Math.hypot(X, Y), ang = Math.atan2(Y, X) / G;
          let t;
          if (m.coque) {
            t = tomDe(n);
            const vol = ((Math.atan2(Y, X) / (2 * Math.PI) + 1 + rr * 1.6) % .34) / .34; // a volta da espiral (0..1)
            if (vol > .78 && rr > .18) t = Math.min(3, t + 1); // o sulco entre as voltas
            else if (t <= 1 && vol > .3 && vol < .58 && rr > .3 && rr < .82 && X + Y < -.1) t = 0; // o brilho em C, seguindo a volta
          } else if (m.gomo) {
            // gomo da trança: chapado, com a dobra em diagonal (alternando o lado) e a sombra embaixo
            const base = dot(norm(c), LUZ) > -.35 ? 1 : 2;
            t = base;
            if (X * m.gomo * .8 + Y > .38) t = Math.min(3, base + 1);
            else if (base === 1 && X * m.gomo * .8 + Y < -.42 && rr > .3) t = 0;
          } else {
            // cacho: desenhado pela luz (uma mancha clara no alto, do lado da vela) e a sombra só embaixo; nada de contorno em C
            const base = dot(norm(c), LUZ) > -.2 ? 1 : 2;
            t = base;
            const giro = ((m.id * 47) % 70) - 35, a0 = -132 + giro, da = Math.abs(((ang - a0 + 540) % 360) - 180); // cada cacho com o arco virado para um lado
            if (base === 1 && rr > .36 && rr < .64 && da < 34) t = 0;                         // a luz: um arquinho que acompanha a volta do cacho (só do lado da vela)
            else if (rr > .36 && rr < .62 && Math.abs(((ang - a0 - 180 + 540) % 360) - 180) < 30) t = Math.min(3, base + 1); // a meia-lua escura do outro lado
            if (rr > .52 && Y > .18 && X * .35 + Y > .3) t = Math.min(3, base + 1);   // a sombra embaixo: cada cacho vira uma bolinha com volume
          }
          escreve(x, y, c[2] + n[2] * m.r, t, m.id, 0, m.gomo ? Math.max(.01, (m.bola[1] - .78) / 1.1) : 0); // na trança, o gomo sabe onde está (para as pontas de outra cor)
        }
        continue;
      }
      const nL = m.linha.length - 1, L = m.linha.map((p, i) => { const q = gira(p, ang), b = m.rabo ? Math.pow(i / nL, 1.2) * 1.4 : pende(p[1], i / nL); /* o rabo balança a partir do laço */ const fr = v.franja && q[2] > .7 && q[1] > -.6 && q[1] < .45 ? v.franja * (q[2] - .7) / .4 : 0; return [cx + q[0] * rx + (m.rabo ? VXr * b / 1.4 : VX * b), cy + (my(q[1]) - fr) * ry + (m.rabo ? VYr * Math.min(1, b) : VY * Math.min(1, b)), q[2], q] });
      // comprimento acumulado (para saber onde a fita está, de 0 na raiz a 1 na ponta)
      const acc = [0]; for (let i = 1; i < L.length; i++) acc.push(acc[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], (L[i][2] - L[i - 1][2]) * R));
      const tot = acc[acc.length - 1] || 1, wmax = Math.max(...m.w) * R / 2 + 1;
      // onde a linha da mecha cruza a altura do brilho (o traço fica centrado aí; mecha que não cruza não tem brilho)
      let tc = -1; for (let i = 1; i < L.length; i++) { const ya = L[i - 1][3][1], yb = L[i][3][1]; if ((ya - YB) * (yb - YB) <= 0 && ya !== yb) { tc = (acc[i - 1] + (acc[i] - acc[i - 1]) * (YB - ya) / (yb - ya)) / tot; break } }
      const dt = (pequeno ? 1.6 : 2.6) / tot; // no retrato, um reflexo curto por mecha (não uma perna pendurada na faixa) if (dt * tot * 2 < 3) tc = -1;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      L.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) });
      for (let y = Math.max(0, Math.floor(y0 - wmax)); y <= Math.min(H - 1, y1 + wmax); y++) for (let x = Math.max(0, Math.floor(x0 - wmax)); x <= Math.min(W - 1, x1 + wmax); x++) {
        const px = x + .5, py = y + .5;
        let best = Infinity, bi = -1, bt = 0;
        for (let i = 0; i < L.length - 1; i++) {
          const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], ll = dx * dx + dy * dy || 1e-6;
          const tt = ((px - a[0]) * dx + (py - a[1]) * dy) / ll;
          if ((tt < 0 && i > 0) || (tt > 1 && i < L.length - 2)) continue;
          if (tt < -.02 || tt > 1.02) continue; // pontas cortadas retas (sem bico redondo)
          const c = Math.max(0, Math.min(1, tt)), ex = a[0] + dx * c - px, ey = a[1] + dy * c - py, d2 = ex * ex + ey * ey;
          if (d2 < best) { best = d2; bi = i; bt = c }
        }
        if (bi < 0) continue;
        const a = L[bi], b = L[bi + 1], t = (acc[bi] + (acc[bi + 1] - acc[bi]) * bt) / tot;
        const w = largura(m.w, t) * R / 2; if (w <= .05) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1], ll = Math.hypot(dx, dy) || 1;
        const sd = ((px - (a[0] + dx * bt)) * -dy + (py - (a[1] + dy * bt)) * dx) / ll; // distância com sinal
        if (Math.abs(sd) > w) continue;
        const u = sd / w, q = [mix(a[3][0], b[3][0], bt), mix(a[3][1], b[3][1], bt), mix(a[3][2], b[3][2], bt)];
        // normal: para fora da cabeça; nas partes que caem, quase horizontal; e a fita é um tubo (um lado na luz, outro na sombra)
        const n0 = norm([q[0], q[1] > .2 ? .2 + (q[1] - .2) * .12 : q[1], q[2]]), perp = [-dy / ll, dx / ll];
        const n = norm([n0[0] + perp[0] * u * .6, n0[1] + perp[1] * u * .6, n0[2]]);
        const z = mix(a[2], b[2], bt) + Math.sqrt(Math.max(0, 1 - u * u)) * largura(m.w, t) * .35;
        // o lado da fita longe da vela fica um tom abaixo: vira o fio escuro que desenha cada mecha
        const lz = perp[0] * LUZ[0] + perp[1] * LUZ[1] >= 0 ? 1 : -1, lado = u * lz;
        const forma = dot(n0, LUZ), base = forma > -.22 ? 1 : 2;
        let tt = base;
        if (t < .08) tt = Math.min(3, tt + 1);                                   // raiz
        const dtc = Math.abs(t - tc), brilho = tc >= 0 && dtc < dt && (pequeno ? lado > -.35 : lado > -.05 && lado < .58 - .4 * dtc / dt); // traço ao longo da mecha
        if (lado < (largura(m.w, .5) > .6 ? -.66 : -.5) && t > (pequeno ? .3 : .1) && !(pequeno && brilho)) tt = Math.min(3, base + 1); // o fio escuro do lado longe da vela
        if (base === 1 && t > .1 && brilho && forma > (pequeno ? .15 : 0)) tt = 0; // traço de brilho (no boneco pequeno, uma faixa curta e contínua)
        const pa = m.linha[bi], pb = m.linha[bi + 1]; HX = mix(pa[0], pb[0], bt); HY = mix(pa[1], pb[1], bt);
        escreve(x, y, z, tt, m.id, 0, t, u);
      }
    }
    // 2b) mechas compridas que caem lado a lado: 1 px de divisa onde uma mecha encontra a outra (de costas dá para contar as mechas)
    const div = new Uint8Array(W * H);
    if (nome === 'longo' || nome === 'ondulado' || nome === 'hime') for (let y = 0; y < H; y++) for (let x = 1; x < W; x++) { const i = y * W + x, j = i - 1;
      if (tom[i] < 1 || tom[j] < 1 || ids[i] === ids[j] || ids[i] < 0 || ids[j] < 0 || tq[i] < .3 || tq[j] < .3 || !lista[ids[i]] || !lista[ids[j]] || lista[ids[i]].bola || lista[ids[j]].bola) continue;
      const k = zb[i] < zb[j] ? i : j; div[k] = 1 }
    // a divisa só fica onde corre pelo menos 3 px na vertical (pontinho solto parece sujeira)
    if (nome === 'longo' || nome === 'ondulado' || nome === 'hime') for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { if (!div[y * W + x]) continue;
      let y1 = y; const t0 = y; while (y1 < H && (div[y1 * W + x] || (x > 0 && div[y1 * W + x - 1]) || (x < W - 1 && div[y1 * W + x + 1]))) y1++;
      if (y1 - t0 >= 3) for (let yy = t0; yy < y1; yy++) { const i = yy * W + x; if (div[i]) tom[i] = Math.min(3, Math.max(2, tom[i] + 1)) }
      for (let yy = t0; yy < y1; yy++) div[yy * W + x] = 0; y = y1 }
    // 3) o brilho em faixa (a "auréola"), só onde a luz bate em cheio
    for (let i = 0; i < W * H; i++) if (brilhoOk[i] && tom[i] <= 1) tom[i] = 0;
    // o brilho vira uma faixa contínua: buracos de 1–2 px entre traços se fecham; só a divisa escura (tom 3) corta a faixa
    if (pequeno) for (let y = 0; y < H; y++) for (let x = 1; x < W - 2; x++) {
      const i = y * W + x; if (tom[i - 1] !== 0 || tom[i] <= 0 || tom[i] === 3) continue;
      if (tom[i + 1] === 0) tom[i] = 0;
      else if (tom[i + 1] > 0 && tom[i + 1] < 3 && tom[i + 2] === 0) { tom[i] = 0; tom[i + 1] = 0 }
    }
    // no retrato os reflexos de mechas vizinhas não se encostam: 1 px de tom 1 entre eles (lê como arco de reflexos, não como letra)
    if (!pequeno) for (let y = 0; y < H; y++) for (let x = 1; x < W; x++) { const i = y * W + x; if (tom[i] === 0 && tom[i - 1] === 0 && ids[i] !== ids[i - 1] && ids[i] >= 0 && ids[i - 1] >= 0) tom[i] = 1 }
    // brilho solto (1 ou 2 px sem vizinho de brilho na linha) vira tom 1: o cabelo claro não fica com cara de palha
    for (let y = 0; y < H; y++) for (let x = 1; x < W - 2; x++) { const i = y * W + x; if (tom[i] !== 0) continue;
      let n = 1, a = i - 1; while (a >= y * W && tom[a] === 0) { n++; a-- } let b = i + 1; while (b < y * W + W && tom[b] === 0) { n++; b++ }
      if (n <= 2 && tom[i - W] !== 0 && tom[i + W] !== 0) tom[i] = 1 }
    // 4) linha escura só na borda das pontas, onde uma mecha passa por cima de outra (separa as mechas sem sujar a raiz)
    const t2 = Int8Array.from(tom);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (tom[i] < 0 || ids[i] < 0 || tq[i] < .62 || Math.abs(uq[i]) < .7) continue; // só a beirada da ponta (no miolo da mecha viravam pontos soltos)
      for (const d of [1, -1, W, -W]) { const j = i + d; if (ids[j] >= 0 && ids[j] !== ids[i] && zb[j] < zb[i] - .03) { t2[i] = 3; break } }
    }
    const dest = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) dest[i] = ids[i] >= 0 && ids[i] === lista.destaque ? 1 : 0;
    const copia = (i, j) => { tq[i] = tq[j]; hx[i] = hx[j]; hy[i] = hy[j]; dest[i] = dest[j] };
    // 4b) buracos entre mechas (que virariam pontos de contorno): preenche com o tom mais escuro em volta
    for (let k = 0; k < 2; k++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (t2[i] >= 0) continue;
      const viz = [i - 1, i + 1, i - W, i + W].filter(j => t2[j] >= 0); if (viz.length < 3 && !((t2[i - 1] >= 0 && t2[i + 1] >= 0) || (t2[i - W] >= 0 && t2[i + W] >= 0))) continue;
      t2[i] = Math.max(2, ...viz.map(j => t2[j])); zb[i] = Math.min(...viz.map(j => zb[j])); ids[i] = -2; copia(i, viz[0]);
    }
    // 4c) contorno liso: tira dentes de 1 px (pixel com só um vizinho de cabelo) e tapa os entalhes
    for (let k = 0; k < 2; k++) {
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x; if (t2[i] < 0) continue;
        if ([i - 1, i + 1, i - W, i + W].filter(j => t2[j] >= 0).length <= 1) t2[i] = -1;
      }
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x; if (t2[i] >= 0) continue;
        const viz = [i - 1, i + 1, i - W, i + W].filter(j => t2[j] >= 0); if (viz.length < 3) continue;
        t2[i] = Math.max(...viz.map(j => t2[j])); zb[i] = Math.min(...viz.map(j => zb[j])); ids[i] = -2; copia(i, viz[0]);
      }
    }
    // 5) limpeza: pixel com no máximo um vizinho do mesmo tom vira o tom mais comum em volta (duas passadas)
    let t3 = t2;
    for (let k = 0; k < 2; k++) {
      const o = Int8Array.from(t3);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x; if (t3[i] < 0) continue;
        const v = [t3[i - 1], t3[i + 1], t3[i - W], t3[i + W]], iguais = v.filter(a => a === t3[i]).length;
        if ((iguais > 1 && !(t3[i] === 3 && iguais === 2 && v.filter(a => a < 3).length >= 2 && k === 1)) || v.some(a => a < 0)) continue;
        const cont = {}; v.forEach(a => cont[a] = (cont[a] || 0) + 1);
        const [melhor, q] = Object.entries(cont).sort((a, b) => b[1] - a[1])[0];
        if (q >= 2) o[i] = +melhor;
      }
      t3 = o;
    }
    { const o = Int8Array.from(t3);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x; if (t3[i] !== 3) continue;
        const v8 = [i - 1, i + 1, i - W, i + W, i - W - 1, i - W + 1, i + W - 1, i + W + 1].map(j => t3[j]); if (v8.some(a => a < 0)) continue;
        if (v8.filter(a => a === 3).length <= 1) o[i] = Math.max(...[t3[i - 1], t3[i + 1], t3[i - W], t3[i + W]].filter(a => a < 3));
      }
      t3 = o }
    return { tom: t3, z: zb, hx, hy, dest, maxY: lista.maxY, laco: (corte.laco || []).map(p => { const q = gira(p, ang), b = pende(p[1], 1); return [cx + q[0] * rx + VX * b, cy + my(q[1]) * ry + VY * Math.min(1, b), q[2]] }) };
  }

  // no boneco pequeno os olhos ficam mais altos: a franja sobe, o resto do cabelo continua do mesmo tamanho
  const mapaBoneco = y => y < -.3 ? y : y < .4 ? -.3 + (y + .3) * .36 : y < 1.3 ? -.05 + (y - .4) * 1.5 : y;
  // a cor de cada pixel, com as mechas de duas cores: pontas (ombré), uma mecha na frente, ou metade da cabeça
  const MECHAS = { nenhuma: 'Sem mechas', pontas: 'Pontas', mecha: 'Uma mecha', metade: 'Metade' };
  function emMecha(h, i, modo) {
    if (modo === 'pontas') return h.hy[i] > Math.max(.25, h.maxY * .58); // pela altura: a parte de baixo do cabelo
    if (modo === 'mecha') return h.dest[i] === 1;
    if (modo === 'metade') return h.hx[i] > .02;
    return false;
  }
  window.BONECO_CABELO = { CORTES, desenha, mapaBoneco, nomes: Object.keys(CORTES), MECHAS, emMecha };
  if (window.BONECO) window.BONECO.CORTES = CORTES;
})();

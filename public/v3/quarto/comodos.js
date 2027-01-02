/* DEVO v3 · as fichas dos cômodos da Casa em pixel (lidas por cena.js).
   Medidas em pixels da arte (512×341). Os pés do jogador ocupam 14×5.
   Cada ficha: arte, onde dá para pisar (borda + móveis), o que se examina (obj), por onde se chega (entradas),
   e os efeitos próprios (luzes, luar, lareira…). O Quarto é o sótão aprovado em 19/12, com os mesmos números. */
(function () {
  const C = {};

  /* ---------- efeitos que mais de um cômodo usa ---------- */
  // halo quente que pulsa e a ponta da chama que treme
  function velas(g, t, vivo, lista, raio = 26, forca = .16) {
    g.globalCompositeOperation = 'lighter';
    lista.forEach(([x, y], k) => {
      const n = vivo ? (Math.sin(t / 170 + k * 2) + Math.sin(t / 97 + k * 5) * .6) / 1.6 : 0;
      const gr = g.createRadialGradient(x, y + 2, 0, x, y + 2, raio); gr.addColorStop(0, `rgba(255,150,60,${(forca + n * .05).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = gr; g.fillRect(x - raio, y - raio + 2, raio * 2, raio * 2);
      if (vivo && n > .2) { g.fillStyle = 'rgba(255,230,160,.55)'; g.fillRect(x + (n > .6 ? 1 : 0), y - 3, 1, 1) }
    });
    g.globalCompositeOperation = 'source-over';
  }
  // pontos claros de um céu (para uma estrela piscar por vez); fora: retângulo da lua, que não pisca
  function estrelasDe(FD, SW, [x0, y0, x1, y1], fora) {
    const r = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * SW + x) * 4, L = FD[i] * .3 + FD[i + 1] * .59 + FD[i + 2] * .11;
      if (L > 150 && FD[i + 2] >= FD[i] - 10 && !(fora && x > fora[0] && x < fora[2] && y > fora[1] && y < fora[3])) r.push([x, y]);
    }
    return r;
  }
  function pisca(g, t, lista) {
    if (!lista.length) return;
    const k = Math.floor(t / 900), s = lista[(k * 7919) % lista.length], f = (t % 900) / 900, a = Math.sin(f * Math.PI) * .8;
    g.fillStyle = `rgba(230,240,255,${a.toFixed(2)})`; g.fillRect(s[0] - 1, s[1], 3, 1); g.fillRect(s[0], s[1] - 1, 1, 3);
  }
  const tapeteVinho = (FD, i) => FD[i] > FD[i + 1] * 2;

  /* de onde vem a luz em quem anda: a fonte que mais alcança a pessoa. fontes: [x, y no chão, alcance, força].
     Devolve o lado aceso (1 = direita, -1 = esquerda) e a força em quintos; bem em frente à fonte, nenhum lado */
  function lado(fontes, x, y, cor = '255,140,62') {
    let m = 0, d = 0; for (const [fx, fy, r, f] of fontes) { const v = f * (1 - Math.hypot(x - fx, (y - fy) * 1.3) / r); if (v > m) { m = v; d = fx - x } }
    const k = Math.round(Math.min(1, m * 1.7) * Math.min(1, Math.abs(d) / 22) * 5) / 5; return k ? { d: d > 0 ? 1 : -1, k, cor } : null;
  }

  /* ---------- o Quarto (sótão) ---------- */
  {
    let luar = null, ESTRELAS = [];
    const POEIRA = Array.from({ length: 7 }, () => ({ x: 236 + Math.random() * 40, y: 120 + Math.random() * 60, v: .8 + Math.random() * .8, f: Math.random() * 6 }));
    C.quarto = {
      k: 'Andar de cima', n: 'O seu quarto', titulo: 'O seu quarto',
      rotulo: 'O seu quarto, no sótão. Ande com as setas ou WASD; E examina o que estiver perto.',
      nada: 'Nada para examinar aqui. Chegue perto da janela, do espelho, do guarda-roupa ou da escada.',
      img: '/v3/quarto/img/sotao-3.webp',
      borda: [12, 152, 500, 326],
      bloq: [
        [37, 150, 67, 177],    // criado-mudo
        [59, 146, 158, 224],   // cama (à esquerda, a folga do corpo)
        [80, 202, 143, 245],   // baú
        [14, 252, 38, 268],    // o pé do cabideiro: dá para passar por trás dele, entre ele e a cama
        [306, 150, 482, 184],  // penteadeira e guarda-roupa (sem fresta entre os dois)
        [388, 208, 419, 331],  // corrimão da esquerda e a moldura do vão
        [478, 208, 505, 331],  // corrimão da direita
        [68, 302, 100, 323],   // o livro caído
        // ao lado dos móveis, atrás da linha da base deles: o corpo (mais largo que os pés) não pode invadir o desenho
        [158, 146, 166, 224], [67, 150, 73, 177], [143, 202, 149, 245], [299, 150, 306, 184],
      ],
      obj: {
        sangue: { rot: 'Sangue', n: 'a mancha de sangue', acao: 'Limpar', verbo: 'limpar o sangue', ir: 'Limpar o sangue', marca: false, chao: true, livre: () => OCULTO.sujo('quarto'), pega: () => OCULTO.esfrega('quarto'), zona: [167, 196, 205, 246], olha: 1, alvo: [184, 214], caixa: [66, 128, 158, 200], ancora: [112, 122] },
        espelho: { rot: 'Espelho', n: 'o espelho', acao: 'Ver o espelho', ir: 'Ir até o espelho', abre: 'espelho', zona: [314, 184, 376, 206], olha: 3, alvo: [345, 194], caixa: [314, 52, 378, 184], ancora: [345, 46] },
        janela: { rot: 'Janela', n: 'a janela', acao: 'Olhar o céu', verbo: 'olhar o céu', ir: 'Olhar o céu pela janela', abre: 'ceu', zona: [214, 152, 298, 182], olha: 3, alvo: [256, 164], caixa: [206, 20, 306, 120], ancora: [256, 16] },
        livro: { rot: 'Livro', n: 'o livro caído', ir: 'Ir até o livro caído', diz: 'O livro é pesado demais. Não abre.', zona: [58, 270, 116, 326], olha: 0, alvo: [84, 294], caixa: [68, 296, 100, 323], ancora: [84, 292] },
        tapete: { rot: 'Tapete', n: 'o tapete', acao: 'Olhar para cima', verbo: 'olhar para cima', ir: 'Olhar para cima', marca: false, soZona: true, pega: () => TETO.examina(), chao: true, zona: [206, 200, 306, 272], olha: 3, alvo: [256, 240], caixa: [186, 190, 326, 282], ancora: [256, 188] },
        guarda: { rot: 'Guarda-roupa', n: 'o guarda-roupa', acao: 'Abrir o armário', ir: 'Ir até o guarda-roupa', abre: 'guarda', zona: [402, 184, 482, 206], olha: 3, alvo: [441, 194], caixa: [400, 58, 482, 184], ancora: [441, 66] },
        escada: {
          rot: 'Descer', n: 'a escada', acao: 'Descer', verbo: 'descer', ir: 'Descer a escada', vai: 'sala', exigeOlhar: true,
          zona: [422, 206, 476, 286], olha: 0, alvo: [448, 232], caixa: [392, 206, 502, 330], ancora: [448, 198],
          saida: P => P.y > 236 ? [[448, 322]] : [[448, 236], [448, 322]], solto: true,
          pisa: (P, dx, dy) => dy > .5 && P.x > 420 && P.x < 478 && P.y > 248,   // pisar descendo também desce (evento de tocar do RPG Maker)
        },
      },
      // de onde se chega: a subida da escada (o jogador aparece no pé dela e sobe)
      entradas: { sala: { pos: [448, 318], rota: [[448, 206], [430, 200]], dir: 0, calmo: [430, 200] } },
      entrada: 'sala',
      frenteDe: [{ base: 262, rects: [[23, 157, 29, 158],[22, 158, 29, 164],[14, 166, 18, 168],[32, 166, 36, 169],[14, 168, 19, 170],[15, 170, 20, 172],[23, 164, 29, 172],[31, 169, 36, 172],[15, 172, 29, 173],[30, 172, 35, 173],[15, 173, 34, 174],[18, 174, 33, 175],[20, 175, 33, 176],[21, 176, 32, 177],[22, 177, 31, 178],[35, 177, 36, 178],[31, 178, 37, 180],[23, 178, 29, 182],[30, 180, 38, 182],[23, 182, 39, 184],[23, 184, 40, 186],[23, 186, 41, 188],[23, 188, 42, 190],[23, 190, 43, 193],[23, 193, 44, 195],[23, 195, 45, 200],[23, 200, 46, 205],[23, 205, 45, 210],[23, 210, 46, 214],[23, 214, 47, 217],[23, 217, 48, 221],[23, 221, 49, 224],[30, 224, 49, 225],[32, 225, 49, 226],[33, 226, 50, 227],[34, 227, 50, 233],[34, 233, 51, 243],[36, 243, 49, 244],[38, 244, 48, 245],[40, 245, 46, 246],[23, 224, 29, 252]] }, { base: 340, rects: [[392, 256, 420, 330], [420, 314, 478, 330], [478, 256, 504, 330]] }],   // o cabideiro com o casaco, e os postes da frente e a moldura, que escondem quem desce
      foco: (VW, VH, ES) => TREVOR.foco(VW, VH, ES) || OCULTO.focoCama(VW) || TETO.foco(VW), limpo: () => TETO.correndo, entrou() { OCULTO.despertou(); TREVOR.entrou(); OCULTO.repara('quarto') }, get npc() { return TREVOR.ficha() }, ajusta: O => TREVOR.ajusta(O),
      velas: [[51, 124], [316, 123], [373, 123]],
      prepara(FD, SW, SH) {
        CEU.casa.prepara('quarto', FD, SW, SH); TETO.prepara();
        luar = document.createElement('canvas'); luar.width = SW; luar.height = SH;
        // o luar no chão: um trapézio que abre para baixo e para antes do tapete, cantos de baixo redondos, a cruz da janela
        const L = luar.getContext('2d'), im = L.createImageData(SW, SH), d = im.data, Y0 = 160, Y1 = 205;
        const liso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
        for (let y = Y0 - 6; y <= Y1 + 6; y++) {
          const t = Math.max(0, Math.min(1, (y - Y0) / (Y1 - Y0))), x0 = 230 - 12 * t, x1 = 282 + 12 * t;
          for (let xx = Math.floor(x0) - 7; xx <= Math.ceil(x1) + 7; xx++) {
            let dx = Math.min(xx - x0, x1 - xx), dy = Math.min(y - Y0, Y1 - y), dist = Math.min(dx, dy);
            const r = 7; if (y > Y1 - r && (xx < x0 + r || xx > x1 - r)) { const cx = xx < x0 + r ? x0 + r : x1 - r; dist = Math.min(dist, r - Math.hypot(xx - cx, y - (Y1 - r))) }
            const k = liso(-6, 10, dist); if (k <= 0) continue;
            const cruz = Math.abs(xx - 256) < 1 || y === 172; const a = (0.16 - 0.1 * t) * k * (cruz ? .4 : 1);
            const i = (y * SW + xx) * 4; const a2 = tapeteVinho(FD, i) ? a * .35 : a;   // some por trás do tapete
            d[i] = 150; d[i + 1] = 156; d[i + 2] = 214; d[i + 3] = Math.round(a2 * 255);
          }
        }
        L.putImageData(im, 0, 0);
        // as estrelas da janela redonda (a lua fica de fora)
        ESTRELAS = [];
        for (let y = 22; y < 112; y++) for (let xx = 212; xx < 300; xx++) {
          const i = (y * SW + xx) * 4, Lm = FD[i] * .3 + FD[i + 1] * .59 + FD[i + 2] * .11;
          if (Lm > 150 && !(xx > 262 && xx < 282 && y > 36 && y < 62)) ESTRELAS.push([xx, y]);
        }
      },
      // por baixo dos personagens: o luar (respira devagar) e a poeira que passa nele
      atras(g, t, vivo, DT) {
        TETO.pinta(g); CEU.casa.pinta(g); OCULTO.sangue(g, 'quarto'); TREVOR.atras(g); g.globalAlpha = vivo ? .86 + .14 * Math.sin(t / 1300) : 1; if (CEU.casa.noite) g.drawImage(luar, 0, 0); g.globalAlpha = 1;
        if (vivo) for (const p of POEIRA) {
          p.y -= p.v * DT * 6; p.x += Math.sin(t / 900 + p.f) * .05; if (p.y < 100) { p.y = 186; p.x = 236 + Math.random() * 40 }
          const a = p.y > 158 ? .35 : (p.y - 100) / 58 * .35; g.fillStyle = `rgba(200,214,255,${a.toFixed(3)})`; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
        }
      },
      // por cima: velas, o brilho do espelho (a cada ~6 s) e uma estrela
      frente(g, t, vivo) {
        velas(g, t, vivo, this.velas);
        if (vivo) {
          const c = (t % 6200) / 6200; if (c < .1) { const k = Math.sin(c / .1 * Math.PI), r = Math.round(1 + k * 3); g.fillStyle = `rgba(255,250,235,${(.8 * k).toFixed(2)})`; g.fillRect(360 - r, 89, r * 2 + 1, 1); g.fillRect(360, 89 - r, 1, r * 2 + 1) }
          if (CEU.casa.noite) pisca(g, t, ESTRELAS);
        }
        TREVOR.frente(g, t, vivo); OCULTO.espuma(g);
      },
      // a luz no personagem: sempre um pouco de vela, mais quente perto da parede das velas; escurece descendo a escada
      luz(x, y) { return { vela: 1, lado: lado([[345, 184, 120, .5], [51, 178, 90, .4]], x, y), quente: .10 + .06 * Math.max(0, Math.min(1, (215 - y) / 40)), escuro: x > 420 && x < 478 && y > 222 ? Math.min(.9, (y - 222) / 84) : TREVOR.escuro(x) } },
      sombra: (FD, i) => tapeteVinho(FD, i) ? 'rgb(100,80,80)' : 'rgb(130,115,110)',
    };
  }

  /* ---------- a Sala (térreo): lareira, porta da rua, escada, passagem para a oficina, o Galo de visita ---------- */
  {
    let ESTRELAS = [];
    const hora = () => { const d = new Date(); return `O relógio da lareira marca ${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}.` };
    C.sala = {
      k: 'Térreo', n: 'A sala', titulo: 'A sala', foco: (VW, VH, ES) => TREVOR.foco(VW, VH, ES), ajusta: O => RETORNO.ajusta(O),
      rotulo: 'A sala, no térreo. Ande com as setas ou WASD; E examina o que estiver perto.',
      nada: 'Nada para examinar aqui. Chegue perto da lareira, da janela, do xadrez, da porta, da escada ou da passagem.',
      img: '/v3/quarto/img/sala-3.webp',   // sem poltrona: ela só existe para quem compra a de veludo (dono, 27/12)
      borda: [10, 182, 504, 328],
      bloq: [
        [14, 150, 112, 186],    // porta e porta-guarda-chuva (a soleira)
        [150, 150, 186, 186],   // candelabro de pé
        [188, 150, 292, 186],   // lareira
        [292, 150, 432, 194],   // mesinha e sofá
        [10, 232, 136, 300],    // mesa de xadrez e as cadeiras: até o alto das peças, para ninguém parecer em cima do tampo
      ],
      obj: {
        porta: { rot: 'Porta', n: 'a porta da rua', acao: 'Sair pela porta', verbo: 'sair', ir: 'Sair pela porta da rua (volta ao Sistema)', sai: true, saida: () => [[52, 188], [52, 170]], zona: [28, 186, 78, 210], olha: 3, alvo: [52, 196], caixa: [14, 40, 90, 174], ancora: [52, 34], aviso: 'A porta da rua leva ao Sistema.' },
        lareira: { rot: 'Lareira', n: 'a lareira', get acao() { return QUARTO.EU.lareira ? 'Atravessar' : 'Examinar' }, get verbo() { return QUARTO.EU.lareira ? 'atravessar o fogo' : 'examinar' }, ir: 'Ir até a lareira', pega: () => QUEDA.lareira(), zona: [224, 196, 268, 226], olha: 3, alvo: [240, 212], caixa: [216, 126, 263, 178], ancora: [240, 122] },
        tapete: { rot: 'Tapete', n: 'o tapete', acao: 'Examinar', ir: 'Ir até o tapete', marca: false, pega: () => ALCAPAO.examina(), chao: true, livre: () => ALCAPAO.livre(), zona: [244, 250, 296, 286], olha: 3, alvo: [268, 274], caixa: [228, 230, 308, 268], ancora: [268, 226] },
        relogio: { rot: 'Relógio', n: 'o relógio', acao: 'Ver a hora', verbo: 'ver a hora', ir: 'Ver o relógio em cima da lareira', diz: hora, zona: [192, 196, 223, 226], olha: 3, alvo: [208, 212], caixa: [220, 82, 259, 106], ancora: [240, 78] },
        xadrez: { rot: 'Xadrez', n: 'o tabuleiro de xadrez', ir: 'Ir até o tabuleiro de xadrez', diz: '“Xadrez parece ser um esporte bastante comum por aqui”', zona: [136, 236, 164, 304], olha: 1, alvo: [146, 270], caixa: [18, 230, 130, 298], ancora: [74, 226] },
        guardachuva: { rot: 'Guarda-chuva', n: 'o guarda-chuva', ir: 'Ir até o guarda-chuva', diz: '“Que guarda-chuva horrível…”', zona: [82, 186, 116, 208], olha: 3, alvo: [102, 194], caixa: [90, 122, 115, 178], ancora: [102, 118] },
        janela: { rot: 'Janela', n: 'a janela', acao: 'Olhar o céu', verbo: 'olhar o céu', ir: 'Olhar o céu pela janela', abre: 'ceu', zona: [116, 186, 152, 208], olha: 3, alvo: [136, 196], caixa: [122, 28, 170, 132], ancora: [146, 24] },
        escada: { rot: 'Subir', n: 'a escada', acao: 'Subir', verbo: 'subir', ir: 'Subir a escada', vai: 'quarto', exigeOlhar: true, zona: [434, 194, 462, 214], olha: 3, alvo: [446, 202], caixa: [395, 20, 455, 172], ancora: [430, 50],
          saida: () => [[446, 186], [440, 160]], pisa: (P, dx, dy) => dy < -.5 && P.x > 434 && P.x < 456 && P.y < 192 },
        passagem: { rot: 'Oficina', n: 'a passagem para a oficina', acao: 'Ir à oficina', verbo: 'passar', ir: 'Ir para a oficina', vai: 'oficina', exigeOlhar: true, zona: [466, 186, 500, 212], olha: 3, alvo: [482, 196], caixa: [456, 86, 506, 174], ancora: [482, 120],
          saida: () => [[482, 186], [482, 166]], pisa: (P, dx, dy) => dy < -.5 && P.x > 466 && P.x < 500 && P.y < 190 },
        sangue: { rot: 'Sangue', n: 'a mancha de sangue', acao: 'Limpar', verbo: 'limpar o sangue', ir: 'Limpar o sangue', marca: false, chao: true, livre: () => OCULTO.sujo('sala'), pega: () => OCULTO.esfrega('sala'), zona: [290, 206, 408, 238], olha: 0, alvo: [346, 218], caixa: [270, 208, 430, 228], ancora: [346, 202] },
        sofa: { rot: 'Sofá', n: 'o sofá', marca: false, zona: [336, 194, 424, 214], olha: 3, alvo: [380, 202], caixa: [326, 118, 394, 188], ancora: [378, 112] },
        mesinha: { rot: 'Mesinha', n: 'a mesinha do candelabro', marca: false, zona: [298, 194, 332, 214], olha: 3, alvo: [312, 202], caixa: [293, 118, 327, 186], ancora: [310, 112] },
      },
      entradas: {
        rua: { pos: [52, 176], rota: [[52, 200], [76, 216]], dir: 0, calmo: [76, 216] },
        quarto: { pos: [440, 166], rota: [[446, 206]], dir: 0, calmo: [446, 206] },
        oficina: { pos: [482, 170], rota: [[482, 206]], dir: 0, calmo: [482, 206] },
      },
      entrada: 'rua',
      entrou() { OCULTO.repara('sala') },
      camY: 82,   // no celular a câmera mostra mais parede (o retrato) e menos tábua vazia
      visitante: { galo: { x: 344, y: 214, dir: 0 }, simon: { x: 52, y: 178, dir: 0 } },   // só durante a visita (cena.js); ninguém mora na sala
      velas: [[205, 80], [273, 80], [157, 101], [168, 95], [179, 101], [300, 128], [310, 122], [318, 128], [481, 104], [444, 238]],
      prepara(FD, SW, SH) { CEU.casa.prepara('sala', FD, SW, SH); ESTRELAS = COMODOS_FX.estrelasDe(FD, SW, [124, 30, 170, 128], [144, 50, 168, 76]); QUEDA.prepara(FD, SW); ALCAPAO.prepara() },
      limpo: () => ALCAPAO.correndo,
      // o fogo: um clarão quente que respira na boca da lareira e no chão à frente
      atras(g, t, vivo) {
        CEU.casa.pinta(g); OCULTO.sangue(g, 'sala'); RETORNO.envelope(g, t, vivo); ALCAPAO.chao(g); QUEDA.fogo(g, t, vivo); const L = QUEDA.luz();
        const n = vivo ? (Math.sin(t / 210) + Math.sin(t / 133 + 1) * .7 + Math.sin(t / 71) * .3) / 2 : 0;
        g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(240, 186, 0, 240, 186, 70); gr.addColorStop(0, `rgba(255,130,40,${((.13 + n * .04) * L).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,100,30,0)');
        g.fillStyle = gr; g.fillRect(170, 150, 140, 100);
        const n2 = vivo ? (Math.sin(t / 190) + Math.sin(t / 117 + 2) * .6) / 1.6 : 0;
        const gb = g.createRadialGradient(240, 150, 0, 240, 150, 46); gb.addColorStop(0, `rgba(255,170,70,${((.16 + n2 * .06) * L).toFixed(3)})`); gb.addColorStop(1, 'rgba(255,120,40,0)');
        g.fillStyle = gb; g.fillRect(194, 104, 92, 92);
        g.globalCompositeOperation = 'source-over'; QUEDA.tapete(g); QUEDA.faiscas(g, vivo ? 1 / 60 : 0, false);
      },
      frente(g, t, vivo) {
        COMODOS_FX.velas(g, t, vivo, this.velas.filter(v => !DECORA.tem('telefone') || v[0] < 295 || v[0] > 322).map(v => v[0] === 444 && DECORA.tem('poltrona-de-veludo') ? [467, 242] : v), 22, .13);   // o telefone toma o lugar do castiçal da mesinha
        OCULTO.espuma(g);
        if (vivo && CEU.casa.noite) COMODOS_FX.pisca(g, t, ESTRELAS);
      },
      // perto da lareira o fogo esquenta quem está na sala; subindo a escada ou entrando na passagem, escurece
      luz(x, y) {
        const d = Math.hypot(x - 240, (y - 186) * 1.4);
        return { lado: lado([[240, 184, 170, 1], [168, 184, 60, .6], [DECORA.tem('poltrona-de-veludo') ? 467 : 444, 288, 84, .9], [481, 180, 50, .5]], x, y), quente: .09 + .12 * Math.max(0, 1 - d / 120), escuro: (x > 430 && y < 190) || (x < 80 && y < 186) ? Math.min(.85, (190 - y) / 28) : 0 };   // a escada, a passagem e a porta da rua
      },
      sombra: (FD, i) => COMODOS_FX.tapeteVinho(FD, i) ? 'rgb(100,80,80)' : 'rgb(130,112,104)',
    };
  }

  /* ---------- a Oficina (fundos do térreo): a mesa da Confecção, estante, livros, atril, baú, caixote ---------- */
  {
    let ESTRELAS = [];
    C.oficina = {
      k: 'Térreo', n: 'A oficina', titulo: 'A oficina',
      rotulo: 'A oficina, nos fundos do térreo. Ande com as setas ou WASD; E examina o que estiver perto.',
      nada: 'Nada para examinar aqui. Chegue perto da mesa da Confecção, do Livro de Receitas, do baú dos pacotes, do gaveteiro ou da passagem.',
      img: '/v3/quarto/img/oficina-3.webp',   // mesa, banco, baú e caixote na medida de quem anda aqui
      borda: [10, 162, 504, 328],
      bloq: [
        [10, 140, 28, 176], [64, 140, 82, 170],   // os batentes da passagem (só o vão é livre)
        [132, 140, 228, 164],    // a estante de livros
        [322, 140, 400, 164],    // o atril
        [412, 140, 500, 164],    // o gaveteiro
        [176, 196, 331, 262],    // a mesa da Confecção (dá para passar por trás dela)
        [238, 262, 268, 281],    // o banco
        [24, 246, 80, 302],      // o baú
        [436, 254, 490, 304],    // o caixote
      ],
      obj: {
        passagem: { rot: 'Sala', n: 'a passagem para a sala', acao: 'Ir à sala', verbo: 'passar', ir: 'Voltar para a sala', vai: 'sala', exigeOlhar: true, zona: [30, 164, 62, 188], olha: 3, alvo: [46, 174], caixa: [14, 50, 78, 158], ancora: [46, 44],
          saida: () => [[46, 164], [46, 140]], pisa: (P, dx, dy) => dy < -.5 && P.x > 30 && P.x < 62 && P.y < 170 },
        mesa: { rot: 'Confecção', n: 'a mesa da Confecção', acao: 'Usar a mesa', ir: 'Ir até a mesa da Confecção', abre: 'confeccao', zona: [176, 262, 330, 292], olha: 3, alvo: [208, 276], caixa: [176, 176, 331, 262], ancora: [262, 164] },
        estante: { rot: 'Frascos', n: 'a estante dos frascos', marca: false, zona: [84, 162, 128, 186], olha: 3, alvo: [106, 172], caixa: [82, 62, 130, 92], ancora: [106, 56] },
        livros: { rot: 'Livros', n: 'os livros', marca: false, zona: [140, 162, 220, 172], olha: 3, alvo: [180, 168], caixa: [132, 35, 228, 138], ancora: [180, 30] },
        atril: { rot: 'Receitas', n: 'o Livro de Receitas, no atril', acao: 'Ler o livro', ir: 'Ir até o Livro de Receitas', abre: 'livro', zona: [326, 162, 396, 174], olha: 3, alvo: [362, 168], caixa: [322, 80, 400, 138], ancora: [334, 72] },
        bau: { rot: 'Pacotes', n: 'o baú dos pacotes', acao: 'Abrir o baú', ir: 'Ir até o baú dos pacotes', abre: 'pacotes', zona: [80, 268, 108, 306], olha: 1, alvo: [94, 290], caixa: [24, 248, 80, 302], ancora: [52, 242] },
        gaveteiro: { rot: 'Histórico', n: 'o gaveteiro do histórico', acao: 'Abrir a gaveta', ir: 'Ir até o gaveteiro do histórico', abre: 'historico', zona: [420, 162, 492, 176], olha: 3, alvo: [456, 169], caixa: [412, 28, 504, 162], ancora: [456, 24] },
        caixote: { rot: 'Caixote', n: 'o caixote de cartões em branco', marca: false, zona: [406, 270, 436, 308], olha: 2, alvo: [422, 292], caixa: [436, 256, 490, 304], ancora: [462, 250] },
      },
      entradas: { sala: { pos: [46, 146], rota: [[46, 182], [104, 196]], dir: 2, calmo: [104, 196] } },
      adiante: 50,   // só pesa no celular (a câmera não cabe o cômodo todo): virado para a mesa, ela entra na tela
      entrada: 'sala',
      // quem anda no corredor atrás da mesa tem os pés escondidos pela mesa (a vela e a pena sobem acima do tampo)
      frenteDe: [{ base: 262, rects: [[176, 187, 331, 262], [216, 169, 228, 187], [276, 172, 296, 187]] }],
      velas: [[222, 173], [206, 78], [374, 52], [30, 84]],
      prepara(FD, SW, SH) { CEU.casa.prepara('oficina', FD, SW, SH); ESTRELAS = COMODOS_FX.estrelasDe(FD, SW, [242, 50, 318, 118]) },
      atras(g) { CEU.casa.pinta(g) },
      janela: (o, x) => OFICINA.abre({ aba: o.abre, fecha: x.fecha }),
      frente(g, t, vivo) {
        COMODOS_FX.velas(g, t, vivo, this.velas, 24, .15); if (vivo && CEU.casa.noite) COMODOS_FX.pisca(g, t, ESTRELAS);
        // a mesa trabalhando: um clarão em cima do tampo; quando fica pronta, dourado e mais forte
        const L = window.CASA && !CASA.estado ? CASA.E.andamento : []; if (!L.length) return;
        const pronta = L.some(a => a.prontaEm <= Date.now()), n = vivo ? Math.sin(t / (pronta ? 260 : 900)) : 0, c = pronta ? '255,196,92' : '120,205,255';
        g.globalCompositeOperation = 'lighter'; const b = g.createRadialGradient(256, 206, 0, 256, 206, 54); b.addColorStop(0, `rgba(${c},${((pronta ? .46 : .36) + n * .08).toFixed(3)})`); b.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = b; g.fillRect(200, 150, 112, 112); g.globalCompositeOperation = 'source-over';
        if (!vivo) return; for (let k = 0; k < 7; k++) { const p = (t / 2600 + k * .143) % 1, x = 256 + Math.sin(k * 2.4) * 24 + Math.sin(t / 700 + k) * 3, y = 206 - p * 46; g.fillStyle = `rgba(${c},${((1 - p) * .85).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), pronta ? 2 : 1, pronta ? 2 : 1) }
      },
      // a vela da mesa esquenta quem chega perto dela; entrando na passagem, escurece
      luz(x, y) { const d = Math.hypot(x - 222, y - 216); return { lado: lado([[222, 216, 170, 1], [374, 164, 80, .8], [36, 160, 60, .6]], x, y), quente: .09 + .1 * Math.max(0, 1 - d / 140), escuro: x < 70 && y < 164 ? Math.min(.85, (164 - y) / 24) : 0 } },
      sombra: (FD, i) => COMODOS_FX.tapeteVinho(FD, i) ? 'rgb(100,80,80)' : 'rgb(130,112,104)',
    };
  }

  window.COMODOS = C;
  window.COMODOS_FX = { velas, estrelasDe, pisca, tapeteVinho, lado };
})();

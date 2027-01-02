/* Cada balão com o seu gesto (dono, 02/01/2027: "antes tinham mais personalidade. até nas animações"). O desenho pronto do balão é guardado e só os
   pedaços que se mexem são redesenhados: a orelha dobra, a cauda balança, o olho pisca, a gota cai. Medidas em px do balão de tamanho normal, contadas
   de uma quina do corpo: A = em cima à esquerda, B = em cima à direita, C = embaixo à esquerda, D = embaixo à direita (à esquerda e acima é negativo).
   Pedaço: [gesto, quina, x0, y0, x1, y1, a, b, força, ritmo, fase, direção]
     v gira um tanto de graus de uma vez e encaixa de novo (peça de desenho repetido)
     g gira em volta de (a,b), em graus · s empurra na direção (a,b) · b cresce em volta de (a,b) · x fecha de lado em volta de a · p pisca na altura b
     o onda de passo (a,b) na direção dada · r roda sem parar em volta de (a,b) · l linhas que escorregam · j tremida
   ritmo: inteiro = voltas em 4,8 s; negativo (-.3) = um tique rápido naquele ponto da volta.
   Solto: gota [quina,x,y,queda,cor,quando,tamanho] · sobe/cai [quina,x,y,dx,dy,cor,quantas,tamanho] · luz [quina,x,y,raio,cor,ritmo] · brilho [quina,x,y,raio,cor,quando] */
const GESTOS = (() => {
  const borda = (q, a, kx, ky, n) => [['o', 'A', -10, -14, 1e3, q, kx, 0, a, n, 0, 'y'], ['o', 'C', -10, -q, 1e3, 14, kx, 0, a, n, .4, 'y'], ['o', 'A', -10, q, q, 1e3, 0, ky, a, n, .2, 'x'], ['o', 'B', -q, q, 10, 1e3, 0, ky, a, n, .6, 'x']];
  const G = {
    0: [['o', 'C', 10, -14, 190, 6, .05, 0, 1.3, 1, 0, 'y'], ['o', 'A', 24, -4, 225, 12, .05, 0, 1.3, 1, .5, 'y'], ['raio', 'D', -68, -12, -40, 18, '#fff3a0', .3]],
    1: [...borda(17, 1.9, .2, .2, 5), ['sobe', 'A', 26, 0, 8, -20, '#ffb347', 2, 1.3], ['sobe', 'B', -26, 0, -6, -22, '#ffd27a', 2, 1.2]],
    2: [['b', 'A', 8, 1, 23, 16, 15.5, 8, .35, 2], ['b', 'B', -22, 1, -7, 15, -14, 8, .35, 2, .5], ['b', 'C', 10, -18, 26, -3, 17, -10, .35, 2, .3], ['g', 'D', -28, -30, -6, -2, -15, -16, 12, 1], ['brilho', 'A', 2, 18, 9, '#ffe7a6', .35]],
    3: [['b', 'A', 7, 1, 29, 23, 18, 12, .13, 1], ['b', 'B', -29, 1, -7, 23, -18, 12, .13, 1, .25], ['b', 'D', -29, -23, -7, -1, -18, -12, .13, 1, .5], ['b', 'C', 7, -23, 29, -1, 18, -12, .13, 1, .75], ['luz', 'A', 18, 12, 15, '#ff5a78', 1, 0], ['luz', 'D', -18, -12, 15, '#ff5a78', 1, .5]],
    4: [['g', 'D', -31, -28, -5, -2, -18, -15, 12, -.35], ['o', 'B', -26, 6, -10, 50, 0, .07, 1.2, 1, 0, 'x']],
    5: [['sobe', 'D', -16, -14, 2, -50, '#b6ff6a', 3, 2], ['sobe', 'C', 12, -12, -1, -44, '#8dff5a', 2, 1.6], ['gota', 'A', -21, 30, 26, '#8ee04a', .25, 2.2]],
    6: [['o', 'A', 14, -4, 236, 12, .045, 0, 1.4, 1, 0, 'y'], ['b', 'D', -72, -8, -24, 26, -44, -6, .12, 1], ['gota', 'D', -43.5, 18, 26, '#b00012', .35, 2.6]],
    7: [['b', 'D', -66, -46, -14, 0, -38, -18, .07, 1], ['g', 'A', -4, -8, 40, 14, 20, 10, 5, 1], ['cai', 'D', -46, -20, -26, 30, '#c8102e', 2, 2.6]],
    8: [['luz', 'D', -14, -10, 26, '#ff7a1a', 2], ['sobe', 'D', -12, -14, -14, -42, '#ffb04a', 4, 1.3]],
    9: [['luz', 'D', -9.5, -16, 7, '#ffcf3a', 4], ['digita', 'C', 15, -8, '#7dffb0', .05]],
    10: [['face', 'A', [[0, 21], [19, 0], [28, 10], [18, 20]], '#ffa9be', .1], ['face', 'B', [[0, 21], [-19, 0], [-28, 10], [-18, 20]], '#ffa9be', .35], ['face', 'D', [[0, -21], [-19, 0], [-28, -10], [-18, -20]], '#ffa9be', .6], ['face', 'C', [[0, -21], [19, 0], [28, -10], [18, -20]], '#ffa9be', .85], ['brilho', 'B', -12, 10, 9, '#fff', .35], ['brilho', 'A', 20, 8, 11, '#fff', .1], ['brilho', 'D', -14, -24, 11, '#fff', .6]],
    11: [['s', 'B', -40, -10, 12, 30, .8, -.7, 4, -.2], ['s', 'C', -12, -34, 40, 12, -.8, .7, 4, -.62], ['brilho', 'A', 64, 3, 11, '#fff', .45], ['cai', 'D', -60, 0, 4, 22, '#dff2ff', 1, 2.4]],
    12: [['r', 'D', -50, -35, -16, -1, -33, -18, 1, 1], ['r', 'A', 10, 8, 24, 22, 17, 15, 1, -1]],
    13: [...borda(20, 2.4, .06, .09, 1), ['g', 'A', -26, 0, 20, 26, 20, 14, 7, 1]],
    14: [['s', 'B', -34, 30, -12, 52, 1, 0, 1.8, -.35], ['o', 'B', -12, 10, 3, 80, 0, .16, 1.1, 1, 0, 'x']],
    15: [...borda(13, 2, .24, .24, 4), ['brilho', 'B', -33, 9, 15, '#fff3c4', .4]],
    16: [['b', 'B', -52, 14, -18, 48, -34, 44, .06, 1], ['b', 'A', 20, 14, 42, 36, 31, 26, .3, 2], ['b', 'A', 26, 34, 42, 50, 34, 42, .35, 2, .5], ['g', 'A', -14, -12, 34, 6, 32, -3, 7, 1]],
    17: [['g', 'A', -32, -18, 40, 26, 12, 24, 4, 1], ['g', 'B', -40, -18, 12, 26, -6, 24, 4, 1, .3], ['g', 'D', -36, -26, 16, 14, -6, -22, 3.5, 1, .6], ['g', 'C', -14, -16, 34, 14, 6, -10, 3.5, 1, .8]],
    18: [['o', 'C', -2, -34, 240, 8, .07, 0, 2.2, 1, 0, 'y'], ['olho', 'B', -34.5, 17.5, 6.6, 9.4, -.5], ['olho', 'B', -20.3, 17.5, 6.6, 9.4, -.5], ['g', 'A', -26, -6, 12, 14, 12, 0, 10, 2]],
    19: [['b', 'A', -7, -8, 30, 27, 12, 24, .07, 2], ['g', 'B', -38, -10, 10, 26, -14, 22, 5, 2], ['g', 'C', -8, -30, 32, 6, 10, 2, 7, 2, .5], ['b', 'D', -26, -28, -4, -6, -16, -16, .22, 2, .3], ['g', 'A', -28, 30, 6, 48, 4, 42, 8, 1]],
    20: [['g', 'B', -58, -20, -24, 14, -40, 12, 5, 2], ['g', 'A', -32, 8, 12, 32, 10, 20, 8, 1], ['b', 'D', -28, -30, -2, -6, -14, -18, .1, 1], ['b', 'B', -36, 2, -2, 18, -18, 10, .1, 2]],
    21: [['o', 'B', -42, -10, -2, 12, .22, 0, 2, 2, 0, 'y'], ['b', 'A', 2, 10, 32, 36, 16, 12, .16, 1], ['b', 'B', -38, 10, -8, 36, -22, 12, .16, 1, .5], ['gota', 'A', -23.5, 12, 34, '#a80010', .15, 2.6], ['gota', 'A', -23.5, 12, 34, '#a80010', .65, 2.2]],
    22: [['o', 'B', -66, 10, -8, 34, .28, .1, 1.5, 2, 0, 'x'], ['g', 'A', -30, 4, 8, 24, 8, 14, 9, 1], ['b', 'A', 2, -12, 46, 20, 22, 6, .05, 1], ['b', 'C', -4, -34, 40, 6, 16, -12, .05, 1, .4], ['sobe', 'D', -40, -12, 3, -34, '#e9ffff', 3, 1.8]],
    23: [['g', 'B', -38, -16, 16, 19, -11, 16, 7, 3], ['o', 'B', -26, 19, 6, 1e3, 0, .17, 2.3, 5, 0, 'x'], ['g', 'A', -44, -26, 14, 8, 12, 0, 11, 2], ['g', 'A', 8, 2, 28, 32, 13, 2, 9, 2, .4], ['brilho', 'C', -5, -14, 7, '#ffe14a', .2], ['brilho', 'D', 6, -22, 7, '#ffe14a', .6], ['brilho', 'D', -4, -2, 6, '#fff', .9]],
    24: [['s', 'B', -46, 6, -14, 36, 0, -1, 3, -.3], ['o', 'A', -36, -6, 24, 20, .09, 0, 2, 1, 0, 'y'], ['gota', 'C', 15, 18, 26, '#4fa8e8', .2, 2.6], ['gota', 'D', -20, 18, 26, '#4fa8e8', .7, 2.6]],
    25: [['g', 'A', -22, -18, 24, 6, 20, -2, 13, 2], ['g', 'B', -70, -24, -44, 2, -58, 2, 6, -.55], ['g', 'B', -38, -24, -12, 2, -24, 2, -6, -.55], ['neon', '#ff3a52', .8]],
    26: [['b', 'B', -62, -36, -12, 4, -36, 2, .045, 1], ['p', 'B', -54, -17, -20, -4, 0, -10.5, 1, -.4], ['g', 'B', -14, -6, 10, 28, -6, 24, 9, 2], ['g', 'A', 6, -18, 46, 2, 24, 0, 5, 1]],
    27: [['g', 'A', 16, -1, 38, 46, 27, 1, 9, 2], ['g', 'B', -40, -1, -18, 46, -29, 1, 9, 2, .15], ['luz', 'A', 27, 20, 22, '#ffb648', 2], ['luz', 'B', -29, 20, 22, '#ffb648', 2, .15], ['g', 'A', -22, -10, 16, 12, 14, 2, 4, 1]],
    28: [['g', 'B', -60, -40, -4, 10, -32, 6, 5, -.3], ['p', 'B', -44, -8, -34, 1, 0, -3.5, 1, -.7], ['p', 'B', -26, -8, -16, 1, 0, -3.5, 1, -.7], ['g', 'A', 10, -26, 46, 1, 30, 1, 5, 2], ['g', 'A', 47, -18, 80, 1, 62, 1, -5, 2, .2], ['g', 'A', -32, -6, 20, 18, 16, 8, 9, 2]],
    29: [...borda(16, 1.5, .05, .07, 1), ['s', 'B', -28, -10, 0, 12, .5, -1, 3, 1], ['s', 'D', -32, -2, -12, 14, -.4, -1, 3, 1, .4], ['s', 'A', -6, -12, 16, 8, .4, -1, 2.5, 1, .7], ['b', 'A', -24, 16, 2, 42, -11, 29, .1, 2]],
    30: [['x', 'B', -22, 14, 20, 44, -3, 0, .2, 4], ['g', 'A', -36, 4, 8, 28, 4, 14, 5, 1]],
    31: [['s', 'B', -1, 18, 15, 50, 0, 1, 2, 2], ['gota', 'B', 7.5, 50, 32, '#a9f3ff', .15, 2.6], ['g', 'A', -34, 0, 4, 30, 2, 22, 8, 1], ['g', 'B', -36, -4, 10, 20, -32, 6, 4, 1], ['g', 'C', -4, -24, 18, 12, 2, -20, 5, 1]],
    32: [['g', 'B', -42, -14, 24, 40, -14, 30, 5, 2], ['g', 'A', -20, 4, 12, 24, 10, 14, 11, 4]],
    33: [['seta', 'A', .35], ['l', 'B', -34, 24, 34, 1e3, 0, 0, 5, 6], ['g', 'C', 0, -26, 24, -4, 12, -15, 14, 1]],
    34: [['g', 'A', -32, 18, 18, 46, 16, 28, 9, 3], ['s', 'B', -62, 15, -36, 42, 0, 1, 3, -.3], ['p', 'B', -56, 27, -42, 35, 0, 31, 1, -.7]],
    35: [['g', 'C', 2, -38, 38, 2, 20, -4, 5, 1], ['g', 'D', -36, -38, 2, 2, -18, -4, -5, 1], ['brilho', 'A', 24, 11, 10, '#bfe2ff', .2], ['brilho', 'B', -22, 11, 10, '#bfe2ff', .7], ['g', 'A', -30, 8, 10, 30, 8, 20, 4, 1]],
    36: [['g', 'C', -4, -32, 36, 6, 18, -8, 6, 1], ['g', 'D', -40, -32, 2, 6, -20, -8, -6, 1], ['cai', 'D', -22, -18, -18, 30, '#f7c9a4', 1, 2.6]],
    37: [...borda(16, 1.4, .05, .07, 1), ['g', 'A', -28, 20, 4, 42, 2, 28, 9, 2], ['brilho', 'A', -21, 33, 10, '#ffd0f4', .3], ['sobe', 'D', -12, -10, 6, -34, '#ffc4f2', 3, 1.6]],
    38: [['l', 'B', -26, -4, 6, 30, 0, 0, 5, 9], ['l', 'C', -4, -34, 30, 6, 0, 0, 5, 9], ['l', 'D', -30, -34, 6, 6, 0, 0, 5, 7], ['j', 'A', -26, 6, 14, 34, 0, 0, 3, -.25], ['j', 'B', -28, -2, 6, 26, 0, 0, 3, -.6], ['raio', 'A', -26, 6, 14, 34, '#7fdcff', .25], ['raio', 'B', -28, -2, 6, 26, '#7fdcff', .6]],
    39: [['j', 'A', -4, -12, 46, 24, 0, 0, 3.5, -.3], ['j', 'B', -34, -12, 10, 30, 0, 0, 3.5, -.5], ['j', 'D', -44, -34, 10, 10, 0, 0, 3.5, -.7], ['luz', 'C', 15, -11, 17, '#3a6bff', 2]],
    40: [['g', 'A', 0, -30, 42, 1, 22, 1, -8, -.25], ['g', 'B', -40, -30, 4, 1, -20, 1, 8, -.6], ['g', 'D', 0, -30, 18, 8, 0, -2, 9, 2]],
    43: [['g', 'A', -4, -32, 54, 3, 28, 2, 3, 1], ['p', 'A', 34, -19, 44, -10, 0, -14, 1, -.4], ['g', 'B', -42, -30, 8, 1, -16, 1, 6, 1], ['brilho', 'B', -14, -20, 12, '#dfe9ff', .7]],
    47: [['g', 'A', -6, -32, 36, 1, 14, 1, -8, -.25], ['g', 'B', -36, -32, 12, 5, -14, 1, 8, -.6], ['g', 'D', 0, -30, 18, 8, 0, -2, 9, 2]],
    48: [['g', 'A', -8, -32, 42, 1, 22, 1, -8, -.25], ['g', 'B', -42, -32, 8, 1, -22, 1, 8, -.6], ['g', 'D', -36, -28, 8, 14, -14, -8, 8, 2]],
    49: [['g', 'A', -6, -32, 22, 3, 9, 2, 10, 2], ['g', 'B', -26, -22, 14, 10, -12, 2, 9, -.5], ['b', 'D', -6, -22, 18, 8, 2, -8, .12, 3]],
    56: [['j', 'A', -18, -18, 34, 10, 0, 0, 2.4, -.2], ['j', 'B', -40, -18, 12, 8, 0, 0, 2.4, -.55], ['b', 'C', -24, -14, 0, 10, -11, -2, .3, 3], ['g', 'A', -40, 8, 4, 36, 2, 26, 5, 1]],
    58: [['g', 'B', -52, -30, 12, 8, -18, 6, 4, 1], ['g', 'C', -8, -16, 18, 10, 6, -4, 6, 1], ['cai', 'B', -46, -2, -50, 62, '#e7b9c4', 2, 3.2], ['cai', 'B', -14, 4, -34, 60, '#f3d3da', 1, 2.8]],
    59: [['g', 'B', -40, 4, -4, 34, -18, 4, 7, 1], ['g', 'C', 6, -22, 44, -2, 12, -3, 5, 1], ['g', 'A', -34, 4, 3, 40, 2, 30, 6, 1], ['cai', 'B', -10, 26, -20, 46, '#8fbf3a', 1, 2.6]],
    60: [['l', 'A', -18, -8, 256, 42, 0, 0, 6, 8, 0], ['l', 'C', -6, -30, 256, 8, 0, 0, 6, 8, .5]],
    61: [['g', 'A', -12, -32, 34, 3, 12, 2, 7, 2], ['g', 'B', -34, -32, 12, 3, -10, 2, -7, 2], ['gota', 'D', -14, -2, 20, '#f2a516', .4, 2.4], ['g', 'D', -10, -20, 12, 6, 0, 4, 9, 2]],
    63: [['s', 'A', 2, -16, 24, 3, 0, 1, 3, 3], ['s', 'A', 25, -16, 46, 3, 0, 1, 3, 3, .5], ['r', 'D', -14, -9, 10, 15, -2, 3, 1, 1]],
    66: [['voo', 'A', -34, 14, -4, 40], ['b', 'A', 5, 3, 21, 16, 12, 10, .2, 3], ['g', 'C', 2, -22, 18, -4, 10, -5, 8, 1]],
    71: [['o', 'A', -28, 12, 14, 48, 0, .12, 2, 1, 0, 'x'], ['b', 'C', 2, -12, 46, 16, 20, -10, .2, 1], ['gota', 'C', 14, 14, 26, '#5bdc1c', .25, 3], ['gota', 'D', -24, 16, 26, '#5bdc1c', .7, 3], ['luz', 'B', -26, 6, 16, '#fff24a', 3]],
    73: [['o', 'D', -40, -34, -18, -12, 0, .22, 2.6, 5, 0, 'x'], ['luz', 'D', -29, -20, 26, '#ff9a2a', 3, 0, .2]],
    75: [['g', 'B', -62, -28, 6, 32, -26, 26, 4, 1], ['g', 'A', -20, -12, 26, 24, 22, 14, 10, 2]],
    76: [['g', 'B', -66, -28, 4, 38, -26, 30, 4, 2], ['g', 'A', -18, 4, 14, 26, 12, 16, 16, 4], ['b', 'B', -40, 14, -12, 34, -26, 24, .12, -.5]],
    77: [['o', 'D', -62, -42, -24, -2, .18, 0, 2.6, 2, 0, 'y'], ['g', 'D', -86, -20, -62, 14, -62, -12, 6, 1], ['cai', 'D', -74, 2, -4, 24, '#2a2530', 1, 2.6]],
    78: [['g', 'D', -36, -52, -2, -10, -12, -14, 5, -.3], ['g', 'A', -2, 0, 42, 40, 8, 38, 3, 1], ['cai', 'D', -26, -24, -22, 24, '#20242e', 1, 3.2]],
    79: [['g', 'D', -44, -44, 2, 2, -2, -42, 5, 1], ['o', 'B', -26, 4, 2, 34, 0, .12, 1.4, 1, 0, 'x'], ['cai', 'D', -30, -10, -24, 26, '#2e2a28', 1, 3]],
    80: [['b', 'D', -36, -46, -2, 4, -18, -24, .07, -.35], ['gota', 'D', -15, 2, 18, '#a3141c', .5, 2.4], ['g', 'A', 2, 2, 28, 34, 15, 16, 5, -.7], ['g', 'D', -38, -46, 0, 6, -18, -24, 6, -.37]],
    81: [['o', 'B', -40, -10, 4, 1e3, 0, .1, 3.2, 2, 0, 'x'], ['b', 'A', 2, 0, 28, 38, 14, 16, .07, 1], ['brilho', 'C', 18, -6, 9, '#ffe9a8', .8]],
    82: [['g', 'B', -36, -2, -14, 40, -25, 0, 10, 2], ['luz', 'B', -25, 22, 20, '#ffb04a', 2], ['g', 'A', 2, 40, 24, 76, 11, 42, 6, 2, .2], ['g', 'B', -24, 40, -2, 76, -13, 42, 6, 2, .5], ['o', 'C', 6, -12, 244, 6, .09, 0, 1.3, 1, 0, 'y']],
    83: [['o', 'B', -54, -8, 8, 40, .05, .16, 2.6, 4, 0, 'x'], ['o', 'A', -24, -2, 12, 24, .16, 0, 2.4, 4, 0, 'y'], ['x2', 'D', -42, -36, 6, 4, 0, -19, .3, 6], ['g', 'C', -6, -36, 54, 2, 2, -30, 2.5, 1]],
    84: [['o', 'A', -36, 2, 10, 30, .12, 0, 2.2, 2, 0, 'y'], ['g', 'A', 0, -10, 32, 36, 14, 30, 3, 2], ['g', 'B', -30, -8, 10, 34, -14, 30, -3, 2], ['luz', 'C', 12, -12, 30, '#1f8bff', 1], ['luz', 'D', -12, -12, 30, '#1f8bff', 1, .5]],
    85: [['g', 'B', -48, -16, 10, 32, -18, 24, 5, 4], ['b', 'C', 0, -32, 36, 4, 17, -14, .1, 3]],
    86: [['raio', 'A', -44, 14, 0, 42, '#fff6a0', .3], ['g', 'A', 0, -8, 36, 14, 18, 12, -5, -.5], ['g', 'B', -36, -8, 0, 14, -18, 12, 5, -.5], ['s', 'A', -44, 14, -2, 42, -1, 0, 3, -.3]],
    87: [['g', 'C', -10, -46, 32, 2, 12, 0, 5, 2], ['x', 'D', -21, -42, -4, -24, -12.5, 0, .55, 5], ['g', 'D', -40, -36, -18, -8, -28, -8, 6, 1], ['cai', 'B', -14, 22, -30, 48, '#ffb7c8', 2, 2.6], ['s', 'A', -26, 18, 1, 40, -1, 0, 2.4, 3]],
    88: [['s', 'B', -32, -32, -13, 0, 0, -1, 4, -.3], ['g', 'A', -14, -22, 56, 0, 46, -3, 2.4, -.7], ['brilho', 'B', -38, -33, 9, '#fff6da', .6]],
    41: [['b', 'B', -36, -20, 10, 22, -15, 0, .16, 2], ['g', 'C', 10, -26, 46, 2, 27, -10, 7, 1], ['brilho', 'A', -6, 2, 13, '#fff3d6', .2], ['brilho', 'B', -44, 18, 7, '#fff', .55], ['brilho', 'D', -66, -14, 7, '#cfe0ff', .8]],
    42: [['b', 'B', -20, 10, -4, 34, -12, 12, .12, 2], ['gota', 'B', -12, 31, 36, '#c4121f', .3, 2.8], ['g', 'C', 4, -34, 36, 0, 22, -4, 5, 1]],
    44: [['g', 'B', -58, -18, 8, 30, -26, 20, 4, 1], ['g', 'C', 4, -30, 24, 0, 12, -2, 5, 1], ['cai', 'B', -22, 18, -34, 54, '#4a0d18', 2, 3]],
    46: [['g', 'B', -50, 1, -27, 42, -38, 2, 11, 2], ['p', 'B', -27, -9, -14, 3, 0, -3, 1, -.5], ['g', 'C', -4, -36, 34, 4, 4, 0, 5, 1], ['cai', 'D', -12, -40, -30, 46, '#5b3f74', 1, 3.2]],
    50: [['g', 'D', -62, 3, 6, 18, -4, 3, 8, 2], ['sobe', 'D', -60, -10, 6, -34, '#ff5a3a', 3, 1.3], ['luz', 'D', -40, 4, 20, '#ff5a3a', 2, 0, .3]],
    51: [['g', 'B', -28, 26, -14, 44, -21, 27, 15, 2], ['g', 'C', 0, -36, 48, 8, 18, -4, 5, 1], ['brilho', 'B', -20, 2, 9, '#fff6e0', .6]],
    52: [['g', 'B', -58, -4, -12, 36, -16, 6, 5, 2], ['g', 'B', -22, 8, 10, 60, -4, 12, 4, 2, .2], ['g', 'C', 8, -40, 50, -4, 26, -8, 4, 1], ['cai', 'C', 36, -20, 12, 30, '#a51423', 1, 2.8]],
    53: [['p', 'B', -33, -4, -10, 15, 0, 5.5, 1, -.3], ['p', 'B', -48, 10, -34, 23, 0, 16, 1, -.52], ['p', 'B', -27, 15, -13, 27, 0, 20.5, 1, -.74], ['p', 'C', 12, -15, 38, 1, 0, -7, 1, -.9], ['o', 'A', -16, -12, 196, 8, .07, 0, 2, 1, 0, 'y']],
    54: [['x', 'B', -51, -26, -5, 22, -27, 0, .32, 5], ['x', 'B', -9, 4, 8, 30, -4, 0, .32, 7], ['x', 'C', 2, -32, 24, -4, 10, 0, .3, 6], ['g', 'A', -22, -8, 24, 20, 18, 8, 6, 2]],
    55: [['g', 'C', 2, -2, 28, 32, 15, -2, 14, 2], ['brilho', 'B', -20, -14, 14, '#fff', .2], ['brilho', 'B', -3, 8, 8, '#fff', .5], ['brilho', 'A', -6, 4, 9, '#fff', .8]],
    57: [['b', 'B', -52, -28, 14, 34, -20, 4, .13, 4], ['j', 'A', -22, -12, 30, 22, 0, 0, 1.8, -.3], ['j', 'C', -10, -34, 40, 10, 0, 0, 1.8, -.6]],
    65: [['gota', 'C', 21, 22, 26, '#1d1f6b', .2, 2.6], ['o', 'C', -52, -8, 34, 96, 0, .09, 1.5, 1, 0, 'x'], ['s', 'D', 8, 2, 24, 22, 0, 1.2, 2, 1]],
    67: [['g', 'B', -66, -18, 2, 1, -30, 1, 3.5, 2], ['b', 'C', 4, -24, 26, -3, 14.5, -13, .3, 2]],
    68: [['g', 'C', 0, -40, 40, 2, 3, -36, 8, 2], ['o', 'B', -56, -4, 8, 34, .06, .06, 2, 1, 0, 'y']],
    69: [['s', 'B', -32, -18, 6, 24, 0, -1, 3, 1], ['p', 'B', -24, -8, -8, 6, 0, -2, 1, -.6], ...borda(13, 1.5, .05, .08, 1)],
    70: [['b', 'B', -34, -14, 6, 24, -14, 5, .18, 4], ['g', 'C', 2, -34, 34, 0, 10, -8, 7, 2], ['brilho', 'C', 29, -28, 9, '#fff', .5]],
    72: [['g', 'B', -32, -18, 2, 18, -15, 12, 8, 2], ['luz', 'B', -15, -2, 26, '#ffe27a', 3], ['b', 'C', -4, -26, 36, 6, 14, -6, .07, 1]],
    74: [['b', 'B', -36, -22, 12, 24, -12, 1, .18, 2], ['traco', 'C', [[14, -23], [27, -17], [36, -9]], '#ffe9b0', .05], ['brilho', 'A', -2, 5, 12, '#fff3d6', .75]],
  };
  const PI2 = Math.PI * 2, suave = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v), frac = v => v - Math.floor(v);
  const ritmo = (n, f, u) => { if (n >= 0 || n <= -1) return Math.sin(PI2 * (n * u + (f || 0))) - Math.sin(PI2 * (f || 0)) * 0; const d = frac(u + n + (f || 0)) * 4.8; return d < .9 ? Math.sin(d / .9 * PI2 * 1.5) * (1 - d / .9) : 0 };
  const fecha = (n, u) => { const d = frac(u + n) * 4.8, v = d < .5 ? Math.min(1, d / .1, (.5 - d) / .2) : 0; return Math.max(0, v) };
  // guarda o balão pronto: o = onde o corpo começa na tela, em pontos; s = pontos por px do balão
  function guarda(c, k, o, s, w, h, lados) {
    c._v = null; if (!G[k]) return; const B = document.createElement('canvas'); B.width = c.width; B.height = c.height; const b = B.getContext('2d', { willReadFrequently: true }); b.drawImage(c, 0, 0); if (c._sob && k === 33) { b.putImageData(c._sob[0], 0, 0); B._seta = c._sob[1] }
    const pt = (q, x, y) => [o[0] + (q === 'A' || q === 'C' ? x * s : w + x * s), o[1] + (q === 'A' || q === 'B' ? y * s : h + y * s)], R = [], F = [];
    for (const g of G[k]) {
      const [n, q, X0, Y0, X1, Y1] = g;
      if (n.length > 1 && n !== 'x2' && n !== 'raio' || n === 'neon') { if (n !== 'voo') { if (!(lados && n === 'gota' && q === 'A' && X0 < -12)) F.push(g); continue } }
      if (lados && X1 <= 6 && (q === 'A') && X0 < -12) continue;   // sem pontinha não há o que balançar
      let [x0, y0] = pt(q, X0, Y0), [x1, y1] = pt(q, Math.min(X1, 900), Math.min(Y1, 900)); if (X1 >= 900) x1 = o[0] + w + 10 * s; if (Y1 >= 900) y1 = o[1] + h + (n === 'o' && X1 < 20 && X0 > -30 && X0 !== -10 && X1 !== 10 ? 10 : -17) * s;
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(c.width, Math.ceil(x1)); y1 = Math.min(c.height, Math.ceil(y1)); const W = x1 - x0, H = y1 - y0; if (W < 4 || H < 4) continue;
      const d = b.getImageData(x0, y0, W, H), P = new Float32Array(W * H), fo = (n === 'l' || n === 'j' ? 2 : 6) * s, cr = n === 'r' || n === 'v', ol = n === 'p', [pa, pb] = cr || ol || n !== 'o' && n !== 's' && n !== 'j' && n !== 'l' ? pt(q, g[6] || 0, g[7] || 0) : [0, 0], rr = Math.min(W, H) / 2;
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) P[i] = cr ? suave((rr - Math.hypot(x + x0 - pa, y + y0 - pb)) / (1.2 * s)) : suave(Math.min(x, W - 1 - x) / fo) * suave(Math.min(y, H - 1 - y) / (ol ? 2 * s : fo));
      R.push({ n, g, x0, y0, W, H, d, P, pa: pa - x0, pb: pb - y0, out: new ImageData(W, H), quieto: 0 });
    }
    c._v = { B, R, F, pt, s, k };
  }
  function pedaco(x, r, u, s) {
    const { g, W, H, d, P, pa, pb, out } = r, n = r.n === 'v' ? 'r' : r.n, S = d.data, O = out.data, f = g[8], rt = g[9], fa = g[10] || 0; let m = n === 'p' ? fecha(rt, u) : n === 'r' ? u * rt : ritmo(rt, fa, u), a = 0, co = 0, tem = Math.abs(m) > .004;
    if (r.n === 'v') { const q = frac(u - rt + 1) * 4.8; m = q < 1.3 ? f / 360 * suave(q / 1.3) : 0; tem = m !== 0 } else if (n === 'o' || n === 'r') tem = true; if (n === 'l') { const z = frac(u * 2 + fa); tem = z < .2 } if (n === 'j') tem = Math.abs(m) > .05;
    if (!tem) { if (!r.quieto) { r.quieto = 1 } return } r.quieto = 0;
    if (n === 'g') { a = f * m * Math.PI / 180 } if (n === 'r') a = PI2 * m; const tq = Math.floor(u * 48), rnd = i => { const v = Math.sin((i + 1) * 127.1 + tq * 311.7) * 43758.5453; return v - Math.floor(v) - .5 };
    const jx = n === 'j' ? rnd(1) * 2 * f * s : 0, jy = n === 'j' ? rnd(2) * 2 * f * s : 0, fx = Math.round(4 * s), kx = g[6] / s, ky = g[7] / s, hz = g[11] === 'x', A = f * s;
    if (n === 'o') {
      const passo = hz ? 4 : W * 4, lim = (hz ? W : H) - 1.01, G0 = PI2 * (rt * u + fa), sx = new Float32Array(W); for (let X = 0; X < W; X++) sx[X] = (X + r.x0) * kx;
      for (let y = 0, i = 0; y < H; y++) { const by = (y + r.y0) * ky - G0; for (let X = 0; X < W; X++, i++) {
        const p = P[i], j = i * 4; if (p <= 0) { O[j] = S[j]; O[j + 1] = S[j + 1]; O[j + 2] = S[j + 2]; O[j + 3] = S[j + 3]; continue }
        let v = (hz ? X : y) - A * p * Math.sin(sx[X] + by); if (v < 0) v = 0; else if (v > lim) v = lim; const q0 = v | 0, e = v - q0, q = hz ? (y * W + q0) * 4 : (q0 * W + X) * 4, k = q + passo, a0 = S[q + 3] * (1 - e), a1 = S[k + 3] * e, t = a0 + a1; if (t < 1) { O[j + 3] = 0; continue }
        O[j] = (S[q] * a0 + S[k] * a1) / t; O[j + 1] = (S[q + 1] * a0 + S[k + 1] * a1) / t; O[j + 2] = (S[q + 2] * a0 + S[k + 2] * a1) / t; O[j + 3] = t } }
      x.putImageData(out, r.x0, r.y0); return
    }
    for (let y = 0, i = 0; y < H; y++) {
      const lin = n === 'l' ? (rnd(Math.floor(y / fx)) > .12 ? rnd(Math.floor(y / fx) + 9) * 2 * A : 0) : 0;
      for (let X = 0; X < W; X++, i++) {
        const p = P[i], j = i * 4; if (p <= 0) { O[j] = S[j]; O[j + 1] = S[j + 1]; O[j + 2] = S[j + 2]; O[j + 3] = S[j + 3]; continue }
        let sx = X, sy = y;
        if (n === 'g') { const b = a * p, dx = X - pa, dy = y - pb; sx = X + dy * b - dx * b * b / 2; sy = y - dx * b - dy * b * b / 2 }
        else if (n === 'o') { const v = A * p * Math.sin((X + r.x0) * kx + (y + r.y0) * ky - PI2 * (rt * u + fa)); if (hz) sx -= v; else sy -= v }
        else if (n === 's') { sx -= g[6] * A * m * p; sy -= g[7] * A * m * p }
        else if (n === 'b') { const e = 1 / (1 + f * m * p); sx = pa + (X - pa) * e; sy = pb + (y - pb) * e }
        else if (n === 'x') { const e = 1 / (1 - f * (.5 - .5 * Math.cos(PI2 * rt * u)) * p); sx = pa + (X - pa) * e }
        else if (n === 'x2') { const e = 1 / (1 - f * Math.max(0, m) * p); sy = pb + (y - pb) * e }
        else if (n === 'p') { const e = 1 / (1 - .88 * m * p); sy = Math.max(0, Math.min(H - 1, pb + (y - pb) * e)) }
        else if (n === 'r') { const C = Math.cos(a), Z = Math.sin(a), dx = X - pa, dy = y - pb; if (p < .5) { O[j] = S[j]; O[j + 1] = S[j + 1]; O[j + 2] = S[j + 2]; O[j + 3] = S[j + 3]; continue } sx = pa + dx * C + dy * Z; sy = pb - dx * Z + dy * C }
        else if (n === 'l') sx -= lin * p; else if (n === 'j') { sx -= jx * p; sy -= jy * p }
        if (sx < 0) sx = 0; else if (sx > W - 1.01) sx = W - 1.01; if (sy < 0) sy = 0; else if (sy > H - 1.01) sy = H - 1.01;
        const ix = sx | 0, iy = sy | 0, ax = sx - ix, ay = sy - iy, q = (iy * W + ix) * 4, e = q + W * 4, w0 = (1 - ax) * (1 - ay) * S[q + 3], w1 = ax * (1 - ay) * S[q + 7], w2 = (1 - ax) * ay * S[e + 3], w3 = ax * ay * S[e + 7], t = w0 + w1 + w2 + w3;
        if (t < 1) { O[j + 3] = 0; continue } O[j] = (S[q] * w0 + S[q + 4] * w1 + S[e] * w2 + S[e + 4] * w3) / t; O[j + 1] = (S[q + 1] * w0 + S[q + 5] * w1 + S[e + 1] * w2 + S[e + 5] * w3) / t; O[j + 2] = (S[q + 2] * w0 + S[q + 6] * w1 + S[e + 2] * w2 + S[e + 6] * w3) / t; O[j + 3] = t;
      }
    }
    x.putImageData(out, r.x0, r.y0);
  }
  const gota = (x, X, Y, r, cor, a) => { x.globalAlpha = a; x.fillStyle = cor; x.beginPath(); x.moveTo(X, Y - r * 2); x.bezierCurveTo(X + r * .5, Y - r * .9, X + r, Y - r * .3, X + r, Y + r * .1); x.arc(X, Y + r * .1, r, 0, Math.PI); x.bezierCurveTo(X - r, Y - r * .3, X - r * .5, Y - r * .9, X, Y - r * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(X - r * .35, Y, r * .25, 0, PI2); x.fill(); x.globalAlpha = 1 };
  function solto(x, g, u, V) {
    const { pt, s } = V, [n, q] = g;
    if (n === 'gota') { const [, , a, b, qd, cor, qn, t] = g, v = frac(u - qn + 1) * 4.8, [X, Y] = pt(q, a, b); if (v < .9) { const e = suave(v / .9); gota(x, X, Y, t * s * e, cor, 1) } else if (v < 1.7) { const e = (v - .9) / .8; gota(x, X, Y + qd * s * e * e, t * s, cor, e > .7 ? (1 - e) / .3 : 1) } }
    else if (n === 'sobe' || n === 'cai') { const [, , a, b, dx, dy, cor, nq, t] = g; for (let i = 0; i < nq; i++) { const v = frac(u * (n === 'cai' ? 1 : 2) + i / nq + .13 * i), [X, Y] = pt(q, a, b), z = Math.sin(v * 9 + i * 2), al = Math.min(1, v * 6, (1 - v) * 3), px = X + (dx * v + z * 3) * s, py = Y + dy * v * s; x.globalAlpha = al; x.fillStyle = cor; if (n === 'cai') { x.save(); x.translate(px, py); x.rotate(v * 6 + i); x.scale(1, .35 + .5 * Math.abs(Math.cos(v * 8))); x.beginPath(); x.moveTo(-t * s, 0); x.quadraticCurveTo(-t * .2 * s, -t * s, t * s, -t * .2 * s); x.quadraticCurveTo(t * .3 * s, t * .9 * s, -t * s, 0); x.fill(); x.restore() } else { x.beginPath(); x.arc(px + i * 2 * s, py, t * s * (1 - v * .4), 0, PI2); x.fill() } } x.globalAlpha = 1 }
    else if (n === 'luz') { const [, , a, b, r, cor, nv, fa, fo = .42] = g, [X, Y] = pt(q, a, b), v = .5 + .5 * Math.sin(PI2 * (nv * u + (fa || 0))), e = x.createRadialGradient(X, Y, 0, X, Y, r * s); e.addColorStop(0, cor); e.addColorStop(1, cor + '00'); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = fo * v * v; x.fillStyle = e; x.fillRect(X - r * s, Y - r * s, r * 2 * s, r * 2 * s); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1 }
    else if (n === 'brilho') { const [, , a, b, r, cor, qn] = g, v = frac(u - qn + 1) * 4.8; if (v > 1) return; const [X, Y] = pt(q, a, b), e = Math.sin(v * Math.PI), R = r * s * e, m = R * .1; x.globalAlpha = Math.min(1, e * 1.3); x.fillStyle = cor; x.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + v * .5, l = i % 2 ? m * 1.4 : R * (i % 4 ? .62 : 1); x[i ? 'lineTo' : 'moveTo'](X + Math.cos(an) * l, Y + Math.sin(an) * l) } x.fill(); x.globalAlpha = 1 }
    // letras que vão saindo na margem de baixo, com o cursor piscando no fim
    else if (n === 'digita') { const [, , a, b, cor, qn] = g, v = frac(u - qn + 1) * 4.8, [X, Y] = pt(q, a, b), T = '> ok_ sinal aberto', c = Math.min(T.length, Math.floor(v * 9)), l = 3.1 * s; x.font = `${5 * s}px Consolas, monospace`; x.fillStyle = cor; x.globalAlpha = .75 * Math.min(1, (4.8 - v) * 3); x.textBaseline = 'middle'; for (let i = 0; i < c; i++) x.fillText(T[i], X + i * l, Y); if (v * 2 % 1 < .55 || c < T.length) x.fillRect(X + c * l + .6 * s, Y - 2.6 * s, 2.4 * s, 5 * s); x.globalAlpha = 1 }
    // a linha liga uma estrela na outra, fica e se apaga
    else if (n === 'traco') { const [, , L, cor, qn] = g, v = frac(u - qn + 1) * 4.8, e = Math.min(L.length - 1, v * 1.5), al = v > 3.4 ? Math.max(0, 1 - (v - 3.4)) : 1, R = L.map(([a, b]) => pt(q, a, b)); x.globalAlpha = al * .85; x.strokeStyle = x.fillStyle = cor; x.lineWidth = .9 * s; x.beginPath(); R.forEach(([X, Y], i) => { if (!i) return x.moveTo(X, Y); const z = Math.min(1, e - i + 1); if (z > 0) x.lineTo(R[i - 1][0] + (X - R[i - 1][0]) * z, R[i - 1][1] + (Y - R[i - 1][1]) * z) }); x.stroke(); R.forEach(([X, Y], i) => { const z = suave((e - i) * 3 + .4); if (!z) return; x.beginPath(); for (let j = 0; j < 8; j++) { const l = (j % 2 ? .9 : 3.6) * s * z, n = j * Math.PI / 4; x.lineTo(X + Math.sin(n) * l, Y - Math.cos(n) * l) } x.fill() }); x.globalAlpha = 1 }
    // olho grande: o pano cobre e fica só a curvinha do sono
    else if (n === 'olho') { const [, , a, b, rx, ry, qn] = g, m = fecha(qn, u); if (m < .25) return; const [X, Y] = pt(q, a, b), I = x.getImageData(Math.round(X), Math.max(0, Math.round(Y - (ry + 3) * s)), 1, 1).data; x.fillStyle = `rgb(${I[0]},${I[1]},${I[2]})`; x.beginPath(); x.ellipse(X, Y, rx * s, ry * s, 0, 0, PI2); x.fill(); x.strokeStyle = '#2a2233'; x.lineWidth = 1.6 * s; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y - 2 * s, rx * .8 * s, .25, Math.PI - .25); x.stroke() }
    // a face da pedra acende e escurece inteira, com a quina viva
    else if (n === 'face') { const [, , L, cor, qn] = g, v = frac(u - qn + 1) * 4.8; if (v > 1.5) return; x.save(); x.globalCompositeOperation = 'source-atop'; x.beginPath(); L.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](...pt(q, a, b))); x.clip(); x.fillStyle = v < .95 ? cor : '#4a0016'; x.globalAlpha = v < .95 ? .62 * Math.sin(v / .95 * Math.PI) : .35 * Math.sin((v - .95) / .55 * Math.PI); x.fillRect(0, 0, x.canvas.width, x.canvas.height); x.restore() }
    // a seta do mouse clica inteira, duas vezes
    else if (n === 'seta') { const S = V.B._seta; if (!S) return; const v = frac(u - g[2] + 1) * 4.8, d = v < .18 || v > .32 && v < .5 ? 2 : 0; x.drawImage(S, 0, d * s) }
    else if (n === 'neon') { const v = frac(u - g[2] + 1) * 4.8, a = v < .5 && Math.floor(v * 10) % 2 === 0 ? .45 : 0; if (a) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = '#1a0006'; x.fillRect(0, 0, x.canvas.width, x.canvas.height); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over' } }
  }
  // um quadro; mesma assinatura do desenho antigo: t de 0 a 4,8 s
  function quadro(x, k, t) {
    const c = x.canvas, V = c._v; if (!V || V.k !== k) return; const u = t / 4.8 % 1; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.drawImage(V.B, 0, 0); x.globalCompositeOperation = 'source-over';
    for (const r of V.R) {
      if (r.n === 'raio') { const v = frac(u - r.g[7] + 1) * 4.8, a = v < .14 || v > .26 && v < .4 ? 1 : v < .9 && v > .4 ? (.9 - v) : 0; if (a) { const S = r.d.data, O = r.out.data, C = [1, 3, 5].map(i => parseInt(r.g[6].substr(i, 2), 16)); for (let i = 0, j = 0; i < r.P.length; i++, j += 4) { const l = Math.max(S[j], S[j + 1], S[j + 2]) / 255, e = a * suave((l - .55) / .3) * r.P[i]; for (let n = 0; n < 3; n++) O[j + n] = S[j + n] + (C[n] * .4 + 153 - S[j + n]) * e; O[j + 3] = S[j + 3] } x.putImageData(r.out, r.x0, r.y0) } continue }
      if (r.n === 'voo') { const dx = Math.sin(PI2 * u) * 4, dy = Math.sin(PI2 * 2 * u) * 3, an = Math.cos(PI2 * 2 * u) * .16; x.clearRect(r.x0, r.y0, r.W, r.H); x.save(); x.translate(r.x0 + r.W / 2 + dx * V.s, r.y0 + r.H / 2 + dy * V.s); x.rotate(an); x.drawImage(V.B, r.x0, r.y0, r.W, r.H, -r.W / 2, -r.H / 2, r.W, r.H); x.restore(); continue }
      pedaco(x, r, u, V.s);
    }
    for (const g of V.F) solto(x, g, u, V);
  }
  return { tem: k => !!G[k], guarda, quadro, para: c => { const V = c._v; if (!V) return; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.drawImage(V.B, 0, 0); x.globalCompositeOperation = 'source-over' } };
})();

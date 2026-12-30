/* Blefe: as regras do treino e as máquinas da casa, iguais às do servidor (lib/devo/arcade/bluff.ts: mudou lá, muda aqui).
   Mesa de 2 a 4 assentos (o treino senta três): a vez anda em roda, só o próximo pode duvidar, a terceira bala perdida tira da mesa.
   Valendo, só servem os nomes e os tempos: quem decide é o servidor. Sem tela: também roda no Node, para os testes. */
(function (raiz) {
  const VALOR = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], NAIPE = ['espadas', 'copas', 'ouros', 'paus'], BALAS = 3, TURNO = 25000, FOLGA = 1500, OCIOSO = 2, LADOS = ['a', 'b', 'c', 'd'], HIST = 8;
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  const revela = n => Math.round((n * .6 + .95 + 2.8) * 1000), veredito = n => Math.round((n * .6 + .95) * 1000), ordena = h => h.slice().sort((x, y) => x.r - y.r || x.s - y.s);
  const por = (L, f) => Object.fromEntries(L.map(x => [x, f(x)])), anota = (s, ev) => { s.ev = ev; s.hist = s.hist.concat(ev).slice(-HIST) };
  const fora = (s, l) => s.out.some(o => o.side === l), vivos = s => s.order.filter(x => !fora(s, x));
  /* o próximo da roda, pulando quem saiu */
  function proximo(s, l) { const o = s.order, i = o.indexOf(l); for (let k = 1; k <= o.length; k++) { const x = o[(i + k) % o.length]; if (!fora(s, x)) return x } return l }
  /* o baralho inteiro é distribuído em roda: com três, 18, 17 e 17 */
  function nova(semente, em, n = 3) {
    const L = LADOS.slice(0, Math.max(2, Math.min(4, n))), r = rng(semente ^ 0x51ed27), m = []; for (let s = 0; s < 4; s++) for (let k = 0; k < 13; k++) m.push({ id: s * 13 + k, r: k, s }); for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[m[i], m[j]] = [m[j], m[i]] }
    const hands = por(L, () => []); m.forEach((c, i) => hands[L[i % L.length]].push(c));
    return { hands: por(L, x => ordena(hands[x])), pile: [], last: null, turn: L[Math.floor(r() * L.length)], rk: 0, bul: por(L, () => BALAS), turnAt: em, holdUntil: em, seq: 0, ev: null, hist: [], winner: null, calls: por(L, () => 0), hits: por(L, () => 0), caught: por(L, () => 0), order: L, out: [], idle: {}, dealt: por(L, x => hands[x].length) };
  }
  /* quem jogou a última carta venceu, a não ser que o próximo chame blefe agora */
  const pendente = s => !!s.last && !fora(s, s.last.side) && s.hands[s.last.side].length === 0, pode = (s, l, t) => s.winner === null && s.turn === l && !fora(s, l) && t >= s.holdUntil;
  function joga(s, l, ids, t, auto = false) {
    if (!pode(s, l, t) || pendente(s) || !ids.length || ids.length > 4 || new Set(ids).size !== ids.length) return false; const h = s.hands[l], c = ids.map(i => h.find(x => x.id === i)); if (c.some(x => !x)) return false;
    s.hands[l] = h.filter(x => !ids.includes(x.id)); s.pile = s.pile.concat(c); s.last = { side: l, n: c.length, rank: s.rk, cards: c }; anota(s, { seq: ++s.seq, t: 'play', side: l, n: c.length, rank: s.rk, auto }); s.rk = (s.rk + 1) % 13; s.turn = proximo(s, l); s.turnAt = t; if (!auto) s.idle[l] = 0; return true;
  }
  /* sai da mesa: a mão sai do jogo e a jogada dele que estava na mesa não pode mais ser contestada */
  function sai(s, l, why, t) {
    const cards = s.hands[l].length; s.out = s.out.concat({ side: l, why, cards }); s.hands[l] = []; if (s.last && s.last.side === l) s.last = null; anota(s, { seq: ++s.seq, t: 'out', side: l, why, cards });
    const v = vivos(s); if (v.length <= 1) s.winner = v[0] ?? l; else if (s.turn === l) { s.turn = proximo(s, l); s.turnAt = Math.max(t, s.holdUntil) }
  }
  /* só chama quem está na vez: é sempre o próximo de quem acabou de jogar */
  function chama(s, l, t) {
    if (!pode(s, l, t) || !s.last || s.last.side === l || s.bul[l] < 1) return false; const L = s.last, truth = L.cards.every(c => c.r === L.rank); s.calls[l]++; if (truth) s.bul[l]--; else { s.hits[l]++; s.caught[L.side]++ }
    const loser = truth ? l : L.side, leva = s.pile; /* a mesa inteira vai para quem perdeu: sem limite, nada queima */ s.hands[loser] = ordena(s.hands[loser].concat(leva)); s.pile = [];
    anota(s, { seq: ++s.seq, t: 'call', caller: l, liar: L.side, truth, cards: L.cards, rank: L.rank, loser, taken: leva.length, bullet: truth ? 'lost' : 'back', left: s.bul[l] }); s.last = null; s.holdUntil = t + revela(L.cards.length); s.turnAt = s.holdUntil; s.idle[l] = 0;
    if (truth && !s.hands[L.side].length) s.winner = L.side; else if (truth && s.bul[l] < 1) sai(s, l, 'balas', t); return true;
  }
  function passa(s, l, t, auto = false) { if (!pode(s, l, t) || !s.last || !pendente(s)) return false; s.winner = s.last.side; anota(s, { seq: ++s.seq, t: 'pass', side: l, auto }); return true }
  /* desistência ou tempo estourado demais: sai em qualquer momento, na vez ou fora dela */
  function larga(s, l, why, t) { if (s.winner !== null || !s.order.includes(l) || fora(s, l)) return false; sai(s, l, why, t); return true }
  const longe = (h, rk) => h.slice().sort((x, y) => (y.r - rk + 13) % 13 - (x.r - rk + 13) % 13), prazo = s => Math.max(s.turnAt, s.holdUntil) + TURNO;
  function estoura(s, t) { if (s.winner !== null || t < prazo(s) + FOLGA) return false; const l = s.turn, em = prazo(s); if (pendente(s)) return passa(s, l, em, true); const h = s.hands[l], c = h.find(x => x.r === s.rk) ?? longe(h, s.rk)[0]; if (!c || !joga(s, l, [c.id], Math.max(em, s.holdUntil), true)) return false; s.idle[l] = (s.idle[l] || 0) + 1; return true }
  /* a colocação: de pé na frente (mão menor, mais balas, ordem da roda); quem saiu vem atrás, do último ao primeiro */
  function lugares(s) { const o = s.order, de = s.winner ? o.indexOf(s.winner) : 0, roda = x => (o.indexOf(x) - de + o.length) % o.length; return [...vivos(s).sort((x, y) => (y === s.winner) - (x === s.winner) || s.hands[x].length - s.hands[y].length || s.bul[y] - s.bul[x] || roda(x) - roda(y)), ...s.out.map(x => x.side).reverse()] }
  /* o que cada assento pode ver: das mãos alheias e da pilha, só a contagem */
  const visao = (s, l) => ({ me: s.hands[l] || [], seats: s.order.map(x => ({ side: x, n: s.hands[x].length, bul: s.bul[x], out: (s.out.find(q => q.side === x) || {}).why ?? null, calls: s.calls[x], hits: s.hits[x] })), pileN: s.pile.length, last: s.last ? { side: s.last.side, n: s.last.n, rank: s.last.rank } : null, turn: s.turn, next: proximo(s, s.turn), rk: s.rk, turnAt: s.turnAt, holdUntil: s.holdUntil, seq: s.seq, ev: s.ev, hist: s.hist, winner: s.winner, places: s.winner ? lugares(s) : null });
  const resta = (s, l) => { const f = s.out.find(x => x.side === l); return f ? f.cards : s.hands[l].length };
  const pontos = (s, l) => s.hits[l] * 150 + s.bul[l] * 80 + Math.max(0, s.dealt[l] - resta(s, l)) * 10 + (s.winner === l ? 600 : 0);
  const numeros = (s, l) => ({ calls: s.calls[l], hits: s.hits[l], caught: s.caught[l], cardsLeft: resta(s, l), bulletsLeft: s.bul[l] });
  /* as máquinas do treino */
  function robo(s, l, t, rand = Math.random) {
    if (!pode(s, l, t)) return false; const L = s.last, h = s.hands[l], b = s.bul[l];
    if (L && L.side !== l) { const fim = pendente(s), n = s.hands[L.side].length, meus = h.filter(c => c.r === L.rank).length; if (b > 0) { let p; if (meus + L.n > 4) p = 1; else if (fim) p = .9; else { p = [0, .05, .12, .25, .4][L.n]; if (n <= 2) p += .2; p += Math.min(s.pile.length, 20) / 200; if (h.length > 14) p -= .1; if (b === 1) p *= .55; else if (b === 2) p *= .85 } if (rand() < p) return chama(s, l, t) } if (fim) return passa(s, l, t) }
    const rk = s.rk, own = h.filter(c => c.r === rk); let pick = []; if (own.length) { let k = own.length; if (k > 1 && rand() < .25) k = 1 + Math.floor(rand() * k); pick = own.slice(0, k) }
    let ex = 0; if (!own.length) ex = 1 + (rand() < .5 ? 1 : 0) + (rand() < .25 ? 1 : 0); else if (pick.length < 4 && h.length > pick.length && rand() < .22) ex = 1; if (ex) pick = pick.concat(longe(h.filter(c => !pick.includes(c)), rk).slice(0, Math.min(ex, 4 - pick.length))); return joga(s, l, pick.map(c => c.id), t);
  }
  const M = { VALOR, NAIPE, BALAS, TURNO, FOLGA, OCIOSO, rng, revela, veredito, nova, fora, vivos, proximo, pendente, pode, joga, chama, passa, larga, estoura, prazo, lugares, visao, pontos, numeros, robo }; if (typeof module !== 'undefined') module.exports = M; else raiz.blefeRegras = M;
})(typeof SIS !== 'undefined' ? SIS : this);

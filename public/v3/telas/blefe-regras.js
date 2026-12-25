/* Blefe: as regras do treino e o Javali da máquina, iguais às do servidor (lib/devo/arcade/bluff.ts: mudou lá, muda aqui).
   Valendo, só servem os nomes e os tempos: quem decide é o servidor. Sem tela: também roda no Node, para os testes. */
(function (raiz) {
  const VALOR = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], NAIPE = ['espadas', 'copas', 'ouros', 'paus'], BALAS = 3, TURNO = 25000, FOLGA = 1500, outro = s => s === 'a' ? 'b' : 'a';
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  const revela = n => Math.round((n * .6 + .95 + 2.8) * 1000), veredito = n => Math.round((n * .6 + .95) * 1000), ordena = h => h.slice().sort((x, y) => x.r - y.r || x.s - y.s);
  function nova(semente, em) {
    const r = rng(semente ^ 0x51ed27), m = []; for (let s = 0; s < 4; s++) for (let k = 0; k < 13; k++) m.push({ id: s * 13 + k, r: k, s }); for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[m[i], m[j]] = [m[j], m[i]] }
    const hands = { a: [], b: [] }; m.forEach((c, i) => hands[i % 2 ? 'b' : 'a'].push(c)); const par = v => ({ a: v, b: v });
    return { hands: { a: ordena(hands.a), b: ordena(hands.b) }, pile: [], last: null, turn: r() < .5 ? 'a' : 'b', rk: 0, bul: par(BALAS), turnAt: em, holdUntil: em, seq: 0, ev: null, winner: null, calls: par(0), hits: par(0), caught: par(0) };
  }
  /* quem jogou a última carta venceu, a não ser que o outro chame blefe agora */
  const pendente = s => !!s.last && s.hands[s.last.side].length === 0, pode = (s, l, t) => s.winner === null && s.turn === l && t >= s.holdUntil;
  function joga(s, l, ids, t, auto = false) {
    if (!pode(s, l, t) || pendente(s) || !ids.length || ids.length > 4 || new Set(ids).size !== ids.length) return false; const h = s.hands[l], c = ids.map(i => h.find(x => x.id === i)); if (c.some(x => !x)) return false;
    s.hands[l] = h.filter(x => !ids.includes(x.id)); s.pile = s.pile.concat(c); s.last = { side: l, n: c.length, rank: s.rk, cards: c }; s.ev = { seq: ++s.seq, t: 'play', side: l, n: c.length, rank: s.rk, auto }; s.rk = (s.rk + 1) % 13; s.turn = outro(l); s.turnAt = t; return true;
  }
  function chama(s, l, t) {
    if (!pode(s, l, t) || !s.last || s.last.side === l || s.bul[l] < 1) return false; const L = s.last, truth = L.cards.every(c => c.r === L.rank); s.calls[l]++; if (truth) s.bul[l]--; else { s.hits[l]++; s.caught[L.side]++ }
    const loser = truth ? l : L.side, leva = s.pile; /* a mesa inteira vai para quem perdeu: sem limite, nada queima */ s.hands[loser] = ordena(s.hands[loser].concat(leva)); s.pile = [];
    s.ev = { seq: ++s.seq, t: 'call', caller: l, liar: L.side, truth, cards: L.cards, rank: L.rank, loser, taken: leva.length, bullet: truth ? 'lost' : 'back', left: s.bul[l] }; s.last = null; s.holdUntil = t + revela(L.cards.length); s.turnAt = s.holdUntil; if (truth && !s.hands[L.side].length) s.winner = L.side; return true;
  }
  function passa(s, l, t, auto = false) { if (!pode(s, l, t) || !s.last || !pendente(s)) return false; s.winner = s.last.side; s.ev = { seq: ++s.seq, t: 'pass', side: l, auto }; return true }
  const longe = (h, rk) => h.slice().sort((x, y) => (y.r - rk + 13) % 13 - (x.r - rk + 13) % 13), prazo = s => Math.max(s.turnAt, s.holdUntil) + TURNO;
  function estoura(s, t) { if (s.winner !== null || t < prazo(s) + FOLGA) return false; const l = s.turn, em = prazo(s); if (pendente(s)) return passa(s, l, em, true); const h = s.hands[l], c = h.find(x => x.r === s.rk) ?? longe(h, s.rk)[0]; return c ? joga(s, l, [c.id], Math.max(em, s.holdUntil), true) : false }
  /* o que cada lado pode ver: nunca a mão do outro nem as cartas da pilha */
  const visao = (s, l) => ({ me: s.hands[l], oppN: s.hands[outro(l)].length, pileN: s.pile.length, last: s.last ? { side: s.last.side, n: s.last.n, rank: s.last.rank } : null, turn: s.turn, rk: s.rk, bul: s.bul, turnAt: s.turnAt, holdUntil: s.holdUntil, ev: s.ev, winner: s.winner, calls: s.calls, hits: s.hits });
  const pontos = (s, l) => s.hits[l] * 150 + s.bul[l] * 80 + Math.max(0, 26 - s.hands[l].length) * 10 + (s.winner === l ? 600 : 0);
  function robo(s, l, t, rand = Math.random) {
    const L = s.last, h = s.hands[l], b = s.bul[l];
    if (L) { const n = s.hands[L.side].length, meus = h.filter(c => c.r === L.rank).length; if (b > 0) { let p; if (meus + L.n > 4) p = 1; else if (n === 0) p = .9; else { p = [0, .05, .12, .25, .4][L.n]; if (n <= 2) p += .2; p += Math.min(s.pile.length, 20) / 200; if (h.length > 14) p -= .1; if (b === 1) p *= .55; else if (b === 2) p *= .85 } if (rand() < p) return chama(s, l, t) } if (n === 0) return passa(s, l, t) }
    const rk = s.rk, own = h.filter(c => c.r === rk); let pick = []; if (own.length) { let k = own.length; if (k > 1 && rand() < .25) k = 1 + Math.floor(rand() * k); pick = own.slice(0, k) }
    let ex = 0; if (!own.length) ex = 1 + (rand() < .5 ? 1 : 0) + (rand() < .25 ? 1 : 0); else if (pick.length < 4 && h.length > pick.length && rand() < .22) ex = 1; if (ex) pick = pick.concat(longe(h.filter(c => !pick.includes(c)), rk).slice(0, Math.min(ex, 4 - pick.length))); return joga(s, l, pick.map(c => c.id), t);
  }
  const M = { VALOR, NAIPE, BALAS, TURNO, FOLGA, outro, rng, revela, veredito, nova, pendente, pode, joga, chama, passa, estoura, prazo, visao, pontos, robo }; if (typeof module !== 'undefined') module.exports = M; else raiz.blefeRegras = M;
})(typeof SIS !== 'undefined' ? SIS : this);

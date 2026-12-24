/* DEVO v3 · Torres de Ruptura: dados da prova (lidos pelo mapa do Sistema e pelo patamar em pixel).
   Fonte: lib/devo/torres/conteudo.json (títulos dos andares sem a marca de provisório) e as regras do jogo:
   custo do andar n = custoBase × 2^(n−1) essências; secundárias dão 1 chave da própria torre por andar vencido;
   andares da principal pedem chaves das outras, que não são gastas. Progresso guardado no navegador (prova). */
window.TORRES = (() => {
  const T = [
    { id: 'campanha', nome: 'Torre da Ruptura', curto: 'Ruptura', tipo: 'principal', tema: 'Campanha', arte: 'agulha', cor: '#d9ccff', cor2: '#8f7cff', corTxt: '#5b3fd6', 
      npc: { id: null, nome: '???', titulo: '' }, essencia: 'Essência da Ruptura', custoBase: 1,
      andares: [
        { t: 'O Saguão' },
        { t: 'A Escadaria Fria', ch: { imperador: 1 } },
        { t: 'O Corredor dos Retratos', ch: { observatorio: 1, picadeiro: 1 } },
        { t: 'A Sala do Trono Vazio' },
        { t: 'O Mirante', ch: { imperador: 3, observatorio: 3 } },
        { t: 'A Coroa Partida' },
        { t: 'O Topo', ch: { imperador: 5, observatorio: 5, picadeiro: 5 } },
      ] },
    { id: 'imperador', nome: 'Torre do Imperador', curto: 'Imperador', tipo: 'secundaria', tema: 'Coroa e fanfarronice', arte: 'imperador', cor: '#f5c451', cor2: '#c88a12', corTxt: '#8a5a00', 
      npc: { id: 'galo', nome: 'O Galo', titulo: 'Anfitrião do Arcano do Imperador' }, essencia: 'Essência de Afinidade do Galo', custoBase: 1,
      andares: [{ t: 'O Salão do Trono' }, { t: 'A Galeria dos Brasões' }, { t: 'O Poleiro Real' }, { t: 'A Coroa de Ferro' }, { t: 'O Cetro' }] },
    { id: 'observatorio', nome: 'Torre do Observatório', curto: 'Observatório', tipo: 'secundaria', tema: 'Estrelas e segredos', arte: 'observatorio', cor: '#7fdcff', cor2: '#2a9fd6', corTxt: '#0b5f8a', 
      npc: { id: 'coruja', nome: 'A Coruja', titulo: 'Guardiã das cartas' }, essencia: 'Essência de Afinidade da Coruja', custoBase: 1,
      andares: [{ t: 'A Luneta' }, { t: 'O Mapa Celeste' }, { t: 'A Biblioteca Suspensa' }, { t: 'O Eclipse' }, { t: 'A Cúpula' }] },
    { id: 'picadeiro', nome: 'Torre do Picadeiro', curto: 'Picadeiro', tipo: 'secundaria', tema: 'Lona e apostas', arte: 'picadeiro', cor: '#ff5c7a', cor2: '#c41e3f', corTxt: '#c41e3f', 
      npc: { id: 'javali', nome: 'O Javali', titulo: 'Anfitrião da Sala de Jogos' }, essencia: 'Essência de Afinidade do Javali', custoBase: 1,
      andares: [{ t: 'A Bilheteria' }, { t: 'O Trapézio' }, { t: 'A Jaula Dourada' }, { t: 'O Mestre de Cerimônias' }, { t: 'A Última Volta' }, { t: 'O Apagar das Luzes' }] },
  ];
  const POR = Object.fromEntries(T.map(t => [t.id, t]));
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  // estado inicial da prova: um pouco de tudo (um andar pronto, um sem essência, um sem chave)
  const INICIO = { v: 1, galoVisto: true, fa: null, vencidos: { campanha: 1, imperador: 3, observatorio: 1, picadeiro: 0 }, ess: { campanha: 2, imperador: 3, observatorio: 2, picadeiro: 0 } };
  const CHAVE = 'v3-torres';
  function le() {
    const q = new URLSearchParams(location.search);
    if (q.has('torres-zera')) { try { localStorage.removeItem(CHAVE) } catch {} }
    let e = null; try { e = JSON.parse(localStorage.getItem(CHAVE) || 'null') } catch {}
    if (!e || e.v !== 1) e = JSON.parse(JSON.stringify(INICIO));
    if (q.has('galo')) e.galoVisto = e.galoChamado = false;   // prova: ver a apresentação de novo
    return e;
  }
  let E = le();
  const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)) } catch {} };
  const chaves = id => POR[id].tipo === 'secundaria' ? E.vencidos[id] : 0;   // 1 chave por andar vencido; não são gastas
  const custo = (t, n) => t.custoBase * 2 ** (n - 1);
  // a situação de um andar n (1..N) da torre
  function andar(id, n) {
    const t = POR[id], a = t.andares[n - 1], v = E.vencidos[id];
    if (n <= v) return { st: 'vencido', a, n, custo: custo(t, n) };
    const c = custo(t, n), ess = E.ess[id], req = a.ch || {};
    const faltaCh = Object.entries(req).filter(([k, q]) => chaves(k) < q);
    if (n > v + 1) return { st: 'trancado', a, n, custo: c, falta: `Requer o andar ${ROM[n - 1]}` };
    const fEss = Math.max(0, c - ess);
    const falta = fEss ? (fEss === 1 ? 'Falta 1 essência' : `Faltam ${fEss} essências`) : faltaCh.length ? 'Faltam chaves' : '';
    return { st: falta ? 'preso' : 'pronto', a, n, custo: c, falta, faltaCh, req };
  }
  function sobe(id) {
    const n = E.vencidos[id] + 1, s = andar(id, n); if (s.st !== 'pronto') return null;
    E.ess[id] -= s.custo; E.vencidos[id] = n; guarda();
    return { n, chave: POR[id].tipo === 'secundaria' };
  }
  // o frasco de essência de cada torre (torre-arte/frascos.py): o mesmo objeto do Inventário, gravado em aço, com o vidro na cor da torre
  const CRISTAL = (t, mini) => `<span class="cristal${mini ? ' mini' : ''}" data-k="${t.id}" style="--c1:${t.cor};--c2:${t.corTxt}" aria-hidden="true"><i class="co"></i><i class="ti"></i><i class="vi"></i></span>`;
  // a chave de cada torre: gravura (torre-arte/gravura), pintada de aço pelo CSS
  const CHAVE_ARTE = (t, grande) => `<span class="chg${grande ? ' grande' : ''}" data-k="${t.id}" style="--cor:${t.cor}" aria-hidden="true"><i class="co"></i><i class="ti"></i></span>`;
  return { CRISTAL, CHAVE: CHAVE_ARTE, T, POR, ROM, get E() { return E }, guarda, chaves, custo, andar, sobe, zera() { E = JSON.parse(JSON.stringify(INICIO)); guarda() } };
})();

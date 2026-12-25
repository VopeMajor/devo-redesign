/* DEVO v3 · Torres: a cor de cada torre, o frasco e a chave gravados. Lido pelo mapa (telas/torres.js) e por dentro da torre (quarto/torre-cena.js). */
window.TORRES = (() => {
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const LUZES = {
    campanha: { curto: 'Ruptura', cor: '#d9ccff', cor2: '#8f7cff', corTxt: '#5b3fd6' }, imperador: { curto: 'Imperador', cor: '#f5c451', cor2: '#c88a12', corTxt: '#8a5a00' },
    observatorio: { curto: 'Observatório', cor: '#7fdcff', cor2: '#2a9fd6', corTxt: '#0b5f8a' }, picadeiro: { curto: 'Picadeiro', cor: '#ff5c7a', cor2: '#c41e3f', corTxt: '#c41e3f' },
  };
  const veste = t => ({ cor: '#e1d6c2', cor2: '#8c8577', corTxt: '#605b51', curto: t.nome.replace(/^Torre d[aeo] /, ''), ...LUZES[t.id], ...t });   // torre nova da equipe: champanhe do Sistema
  // o frasco e a chave gravados (chave-g.css); torre nova usa os da Ruptura e do Imperador
  const CRISTAL = (t, mini) => `<span class="cristal${mini ? ' mini' : ''}" data-k="${LUZES[t.id] ? t.id : 'campanha'}" style="--c1:${t.cor};--c2:${t.corTxt}" aria-hidden="true"><i class="co"></i><i class="ti"></i><i class="vi"></i></span>`;
  const CHAVE = (t, grande) => `<span class="chg${grande ? ' grande' : ''}" data-k="${LUZES[t.id] && t.id !== 'campanha' ? t.id : 'imperador'}" style="--cor:${t.cor}" aria-hidden="true"><i class="co"></i><i class="ti"></i></span>`;
  return { ROM, veste, CRISTAL, CHAVE };
})();

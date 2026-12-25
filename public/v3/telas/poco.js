/* Poço · o abismo. Tudo é decidido no servidor (/api/poco): o giro grátis, a moeda, os parâmetros da manivela, a contagem
   dos toques e o prêmio. Aqui só se desenha: o ponteiro segue a mesma conta do servidor (lib/devo/poco.ts › ponteiro) e a
   tela manda os instantes dos toques, nunca o número de acertos. */
(function () {
  const { SOM, ICONE } = SIS;
  const PEDRA = '<svg class="vazio" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M7 21.5l3.5-7.5 6-3 6.5 2.5 3 7-4 4.5H11z" fill="currentColor" fill-opacity=".14"/><path d="M10.5 14l3 4.5 3-7.5M13.5 18.5l6 1 3-6.5M19.5 19.5l2 5" stroke-width=".9" opacity=".7"/></svg>';

  const IT = '/images/poco/itens/', MULT = [1, 5, 10, 15, 20];
  const COR = { comum: 'comum', incomum: 'incomum', raro: 'rara', epico: 'promo', lendario: 'lendaria', arcano: 'unica' };
  const SECAO = { lixo: [null, 'some do balde'], capsula: [IT + 'capsula-128.webp', 'vai para o Diário'], fragmento: [IT + 'fragmento-128.webp', 'vai para o inventário'], essencia: [IT + 'essencia-128.webp', 'vai para o inventário'], cosmetico: ['/v3/img-poco/estetico.webp', 'vai para os cosméticos'] };
  const PRENDA = '<svg class="vazio" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M16 4l9 12-9 12-9-12z" fill="currentColor" fill-opacity=".18"/><path d="M16 9l5 7-5 7-5-7zM7 16h18" stroke-width=".9" opacity=".8"/></svg>';
  const AMPULHETA = '<svg class="item" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 5h24v4H12zM12 39h24v4H12z" fill="currentColor" fill-opacity=".3"/><path d="M15 9h18c0 8-7 11-7 15s7 7 7 15H15c0-8 7-11 7-15s-7-7-7-15z" fill="currentColor" fill-opacity=".08"/><path d="M18 36h12l-6-6zM19 13h10l-5 6z" fill="var(--rc)" stroke="none"/><path d="M24 21v9" stroke="var(--rc)" stroke-width="1"/></svg>';
  const grande = u => u && u.replace(/-(64|96|128)\.webp$/, '-256.webp');
  const PCT = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const rel = ms => { const m = Math.floor(ms / 60000); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : m < 2880 ? 'ontem' : `há ${Math.floor(m / 1440)} dias` };
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';

  /* o túnel: cada anel é um círculo deitado em 3D (gira só no próprio plano, na placa de vídeo) */
  // runas gravadas nas faixas do poço (traços curtos, desenhados num quadro 10×14)
  const RUNAS = ['M0 0V14M0 4L7 0M0 8L7 4', 'M0 0V14M7 0V14M0 7L7 3', 'M3.5 0V14M0 4L3.5 7 7 4', 'M0 14L3.5 0 7 14M1.6 8H5.4', 'M0 0L7 7 0 14M7 0V14', 'M0 0V14L7 10V4L0 0', 'M3.5 0V14M0 3L7 11M7 3L0 11', 'M0 2L7 0V14L0 12z'];
  function aneis() {
    // o fundo: água parada com um selo aceso por baixo
    let selo = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = 100 + Math.cos(a) * 68, y = 100 + Math.sin(a) * 68; selo += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(0)}) translate(-3.5 -7)" d="${RUNAS[i % RUNAS.length]}"/>` }
        const aguaG = `<defs><radialGradient id="poSombra" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".6" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><defs><radialGradient id="poAgua" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#040405"/><stop offset=".7" stop-color="var(--ag2,#141417)"/><stop offset="1" stop-color="var(--ag1,#343437)"/></radialGradient></defs>
<circle cx="100" cy="100" r="96" fill="url(#poAgua)"/>
<g class="selo" fill="none" stroke="var(--fio)" stroke-linecap="round"><circle cx="100" cy="100" r="80" stroke-width="1.4"/><circle cx="100" cy="100" r="56" stroke-width="1"/><circle class="pont" cx="100" cy="100" r="84" stroke-width=".6" stroke-dasharray="2 5"/>
<path d="M100 44L148.5 128H51.5zM100 156L51.5 72H148.5z" stroke-width="1"/><g class="srunas" stroke-width="1.3">${selo}</g><path d="M100 88l12 12-12 12-12-12z" fill="var(--carmim)" stroke="none"/></g>
<circle class="respingo" cx="100" cy="100" r="22" fill="none" stroke="#f5f4f2" stroke-width="2.2"/><circle class="respingo r2" cx="100" cy="100" r="22" fill="none" stroke="#f5f4f2" stroke-width="1.2"/><ellipse class="sombra-balde" cx="100" cy="100" rx="34" ry="34" fill="url(#poSombra)"/><path d="M100 88l12 12-12 12-12-12z" fill="var(--carmim)" opacity=".9"/><path d="M100 88l-12 12h12z" fill="#ff8aa0" opacity=".8"/><g class="ondas" fill="none" stroke="#e8e2d8"><circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="30"/></g>
<g stroke="#eeeae3" stroke-linecap="round" fill="none"><path d="M70 40h34M112 44h18" stroke-opacity=".35" stroke-width="2"/><path d="M84 30h22" stroke-opacity=".2" stroke-width="1.5"/></g><circle cx="100" cy="100" r="95" fill="none" stroke="#d9d0c0" stroke-opacity=".45" stroke-width="1.6"/>`;
    const N = 6; let h = `<div class="parede" aria-hidden="true"><svg viewBox="0 0 400 400"><defs><radialGradient id="poParede" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#030304"/><stop offset=".55" stop-color="#0b0b0d"/><stop offset=".9" stop-color="var(--pd1,#1a1a1e)"/><stop offset="1" stop-color="var(--pd2,#3b393c)"/></radialGradient></defs><circle cx="200" cy="200" r="197" fill="url(#poParede)"/></svg></div>`;
    for (let k = 0; k < N; k++) {
      const s = Math.pow(.84, k), dy = (1 - s) * 16, op = Math.max(.16, 1 - k * .1);
      // alvenaria: blocos em fiadas desencontradas, com aresta clara em cima e junta escura
      const nb = 30 - k * 2, desl = k % 2 ? .5 : 0; let juntas = '', arestas = '';
      for (let i = 0; i < nb; i++) { const a = (i + desl) / nb * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
        juntas += `M${(200 + c * 168).toFixed(1)} ${(200 + sn * 168).toFixed(1)}L${(200 + c * 195).toFixed(1)} ${(200 + sn * 195).toFixed(1)}`;
        const b = a + Math.PI * 2 / nb * .8, cb = Math.cos(b), sb = Math.sin(b);
        arestas += `M${(200 + c * 193.5).toFixed(1)} ${(200 + sn * 193.5).toFixed(1)}A193.5 193.5 0 0 1 ${(200 + cb * 193.5).toFixed(1)} ${(200 + sb * 193.5).toFixed(1)}` }
      // a cada terceira fiada, um friso de runas acesas no lugar das pedras lisas
      let runas = '';
      if (k % 3 === 2) { const nr = 22 - k; for (let i = 0; i < nr; i++) { const a = i / nr * Math.PI * 2, x = 200 + Math.cos(a) * 186, y = 200 + Math.sin(a) * 186;
        runas += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(0)}) translate(-3.5 -7)" d="${RUNAS[(i * 5 + k) % RUNAS.length]}"/>` } }
      const cont = k < 4 ? (.75 - k * .18).toFixed(2) : 0, ar = Math.max(.12, .55 - k * .06).toFixed(2);
      h += `<div class="anel pedra${k > 5 ? " fundo" : ""}" style="--s:${s.toFixed(3)};--dy:${dy.toFixed(1)}%;--op:${op.toFixed(2)};--esc:${(k * .07).toFixed(2)};z-index:${N - k}"><svg viewBox="0 0 400 400" aria-hidden="true">${k === N - 1 ? `<g class="poca" transform="translate(200 200) scale(1.77) translate(-100 -100)">${aguaG}</g>` : ''}
<circle cx="200" cy="200" r="182" fill="none" stroke="url(#poPedra)" stroke-width="29"/>
<circle cx="200" cy="200" r="182" fill="none" stroke="#060607" style="stroke-opacity:var(--esc)" stroke-width="29"/>
<path d="${juntas}" stroke="#070708" stroke-opacity=".8" stroke-width="1.6"/>
<path d="${arestas}" fill="none" stroke="var(--fio)" stroke-opacity="${ar}" stroke-width="1.1"/>
${runas ? `<circle cx="200" cy="200" r="186" fill="none" stroke="var(--friso,#18181c)" stroke-width="15"/>` : ''}
${cont > 0 ? `<circle cx="200" cy="200" r="196" fill="none" stroke="var(--fio)" stroke-opacity="${cont}" stroke-width="${k ? 1.2 : 2}"/>` : ''}</svg></div>`;
      if (runas) h += `<div class="anel giro${k % 2 ? " inv" : ""}${k > 5 ? " fundo" : ""}" style="--s:${s.toFixed(3)};--dy:${dy.toFixed(1)}%;--v:${40 + k * 8}s;--op:${op.toFixed(2)};z-index:${N - k}"><svg viewBox="0 0 400 400" aria-hidden="true"><g class="runas" fill="none" stroke="var(--fio)" stroke-width="1.5" stroke-linecap="round">${runas}</g></svg></div>`;
    }
    h += `<svg class="po-defs" width="0" height="0" aria-hidden="true"><defs><radialGradient id="poPedra" cx="200" cy="200" r="196" gradientUnits="userSpaceOnUse"><stop offset=".88" stop-color="var(--pd1,#1a1a1e)"/><stop offset=".95" stop-color="var(--pd2,#3b393c)"/><stop offset="1" stop-color="var(--pd3,#58534a)"/></radialGradient></defs></svg>`;

    h += `<div class="luzpar" aria-hidden="true"></div>`;
    // o bocal: aro de metal pintado (o mesmo da moldura), com volutas e quatro gemas; não gira, é a boca do poço
    const VOL = 'M-38 0C-30 -14 -14 -16 -8 -6C-4 1 -12 7 -17 2C-20 -1 -17 -5 -14 -3M38 0C30 -14 14 -16 8 -6C4 1 12 7 17 2C20 -1 17 -5 14 -3M-8 -6C-4 -12 4 -12 8 -6M-26 4C-18 10 -8 10 0 14C8 10 18 10 26 4';
    let vol = '', gem = '';
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, x = 200 + Math.cos(a) * 204, y = 200 + Math.sin(a) * 204, rot = a * 180 / Math.PI + 90;
      vol += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><path d="${VOL}" fill="none" stroke="#101012" stroke-width="5.5" stroke-linecap="round"/><path d="${VOL}" fill="none" stroke="url(#bcMet)" stroke-width="3" stroke-linecap="round"/></g>` }
    const GEMA = '<path d="M-14 0L0 -11 14 0 0 11z" fill="#101012"/><path d="M-12 0L0 -9.4 12 0 0 9.4z" fill="url(#bcMet)"/><path d="M-8 0L0 -6.2 8 0 0 6.2z" fill="var(--carmim)"/><path d="M-8 0L0 -6.2 0 0z" fill="#ff8aa0"/><path d="M-4.6 -1.2L-1 -4.2 .6 -2.4z" fill="#fff"/>';
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, x = 200 + Math.cos(a) * 204, y = 200 + Math.sin(a) * 204;
      gem += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(0)})">${GEMA}</g>` }
    h += `<div class="bocal" aria-hidden="true"><svg viewBox="-30 -30 460 460"><defs><linearGradient id="bcMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1,#fcfbf9)"/><stop offset=".35" stop-color="var(--m2,#e4dac8)"/><stop offset=".7" stop-color="var(--m3,#8c8577)"/><stop offset="1" stop-color="var(--m1,#fcfbf9)"/></linearGradient></defs>
<circle cx="200" cy="200" r="204" fill="none" stroke="#101012" stroke-width="19"/><circle cx="200" cy="200" r="204" fill="none" stroke="url(#bcMet)" stroke-width="15"/>
<circle cx="200" cy="200" r="210" fill="none" stroke="#101012" stroke-opacity=".7" stroke-width="1.2"/><circle cx="200" cy="200" r="199" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
<circle cx="200" cy="200" r="204" fill="none" stroke="#101012" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="1.4 9"/>
<circle cx="200" cy="200" r="190" fill="none" stroke="url(#bcMet)" stroke-width="2"/>${vol}${gem}</svg></div>`;
    return h;
  }

  /* o mostrador: o ponteiro vai e volta num arco de 300°. pos 0..1 é a posição que o servidor confere */
  const A0 = 120, ARCO = 300, grau = p => A0 + Math.max(0, Math.min(1, p)) * ARCO;
  const tri = x => 1 - Math.abs(2 * (x - Math.floor(x)) - 1), ponteiro = (r, ms) => tri(ms / r.periodo + r.fase);
  function mostradorSvg(r) {
    const C = 75, R = 60, rad = g => g * Math.PI / 180, pt = (g, rr) => `${(C + Math.cos(rad(g)) * rr).toFixed(2)} ${(C + Math.sin(rad(g)) * rr).toFixed(2)}`;
    const arco = (g0, g1, rr) => `M${pt(g0, rr)} A${rr} ${rr} 0 ${g1 - g0 > 180 ? 1 : 0} 1 ${pt(g1, rr)}`;
    let s = `<defs><linearGradient id="mtMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1,#fcfbf9)"/><stop offset=".35" stop-color="var(--m2,#e4dac8)"/><stop offset=".7" stop-color="var(--m3,#8c8577)"/><stop offset="1" stop-color="var(--m1,#fcfbf9)"/></linearGradient></defs><circle cx="${C}" cy="${C}" r="${R + 12}" fill="none" stroke="url(#mtMet)" stroke-width="2.4"/><circle cx="${C}" cy="${C}" r="${R + 1.5}" fill="none" stroke="url(#mtMet)" stroke-width="3"/>${[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 - Math.PI / 2, x = C + Math.cos(a) * (R + 12), y = C + Math.sin(a) * (R + 12); return `<path d="M${x - 5} ${y}l5 -5 5 5 -5 5z" fill="url(#mtMet)"/><path d="M${x - 2.6} ${y}l2.6 -2.6 2.6 2.6 -2.6 2.6z" fill="var(--carmim)"/>` }).join('')}<circle cx="${C}" cy="${C}" r="${R}" fill="var(--vidro2)" stroke="var(--fio)" stroke-opacity=".35"/><circle cx="${C}" cy="${C}" r="${R - 14}" fill="none" stroke="var(--fio)" stroke-opacity=".18"/>`;
    for (let i = 0; i <= 30; i++) { const g = grau(i / 30); s += `<path d="M${pt(g, R - 7)}L${pt(g, R - 2)}" stroke="var(--fio)" stroke-opacity="${i % 5 ? .35 : .85}"/>` }
    s += [0, 1].map(p => `<path d="M${pt(grau(p), R - 13)}L${pt(grau(p), R - 1)}" stroke="url(#mtMet)" stroke-width="2.6" stroke-linecap="round"/>`).join('');
    s += `<path class="janela" d="${arco(grau(r.centro - r.janela / 2), grau(r.centro + r.janela / 2), R + 6)}" stroke="var(--ouro)" stroke-width="7" fill="none" stroke-linecap="butt"/>`;
    s += `<g class="ponteiro" transform="rotate(${grau(ponteiro(r, 0)).toFixed(2)} 75 75)"><line x1="${C + R - 18}" y1="${C}" x2="${C + R + 8}" y2="${C}" stroke="var(--carmim)" stroke-width="3" stroke-linecap="round"/><path d="M${C + R + 8} ${C - 5}l5 5-5 5-5-5z" fill="var(--carmim)"/></g>`;
    return s;
  }
  const PARADO = { centro: .5, janela: .26, periodo: 1900, fase: .12 };

  let guardado = null;   // os toques da manivela, até o servidor confirmar: rede ruim ou sair da tela não custam os acertos
  SIS.telas.poco = {
    assina: () => 'poco',
    montar(el) {
      el.innerHTML = `
<section class="fundo-lista sis-janela cascata" aria-labelledby="fT"><span class="sis-luz" aria-hidden="true"><span class="sis-orn cab"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i></span>
  <header class="cab"><span class="ex" aria-hidden="true">${ICONE.poco}</span><h2 id="fT">O que mora no fundo</h2></header>
  <div class="corpo"><div class="po-qual" id="poQual"></div><ul id="poChances"></ul><div class="dv-pg" id="poPg" hidden></div>
  <p class="nota">Cada acerto na manivela afasta um pouco do lixo.</p><button type="button" class="po-equipe" id="poEquipe" hidden>Probabilidades</button></div><span class="ponteira" aria-hidden="true"></span></section>
<div class="poco-centro">
  <div class="abismo" id="abismo">${aneis()}
    <svg class="corda" viewBox="0 0 400 400" aria-hidden="true"><defs>
<linearGradient id="bdMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1,#fcfbf9)"/><stop offset=".35" stop-color="var(--m2,#e4dac8)"/><stop offset=".7" stop-color="var(--m3,#8c8577)"/><stop offset="1" stop-color="var(--m1,#fcfbf9)"/></linearGradient>
<linearGradient id="bdMad" x1="0" x2="1"><stop offset="0" stop-color="var(--b1,#20130c)"/><stop offset=".22" stop-color="var(--b2,#5a3820)"/><stop offset=".45" stop-color="var(--b3,#8a5a33)"/><stop offset=".62" stop-color="var(--b4,#6b4427)"/><stop offset="1" stop-color="var(--b5,#1b100a)"/></linearGradient>
<radialGradient id="bdBoca" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#08080a"/><stop offset=".8" stop-color="#141417"/><stop offset="1" stop-color="#3b2716"/></radialGradient></defs>
<g class="cadeia"><rect x="196.6" y="-40.0" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="-31.6" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="-23.2" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="-14.8" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="-6.4" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="2.0" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="10.4" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="18.8" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="27.2" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="35.6" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="44.0" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="52.4" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="60.8" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="69.2" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="77.6" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="86.0" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="94.4" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="102.8" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="111.2" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="119.6" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="128.0" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="136.4" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="144.8" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="153.2" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="161.6" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="170.0" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="178.4" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="186.8" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="195.2" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="203.6" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="212.0" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="220.4" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="228.8" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="237.2" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/></g>
<g class="balde"><g transform="translate(200 236) scale(1.9) translate(-200 -196)"><defs><linearGradient id="bdRaio" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--rc,#ffd36b)" stop-opacity=".9"/><stop offset="1" stop-color="var(--rc,#ffd36b)" stop-opacity="0"/></linearGradient></defs><path class="raio" d="M184 214L172 156H228L216 214z" fill="url(#bdRaio)"/><g class="pingos" fill="#e8e2d8"><circle cx="189" cy="250" r="1.3"/><circle cx="200" cy="252" r="1.5"/><circle cx="210" cy="250" r="1.2"/></g>
<path d="M183 214 Q200 186 217 214" fill="none" stroke="url(#bdMet)" stroke-width="2.4"/>
<circle cx="200" cy="198.5" r="3.2" fill="none" stroke="url(#bdMet)" stroke-width="1.8"/>
<path d="M181.5 214 L218.5 214 L214.5 247 Q200 251 185.5 247 Z" fill="url(#bdMad)"/>
<path d="M188 214.6 L189.6 248.6 M194 214.8 L194.8 249.6 M200 215 L200 250 M206 214.8 L205.2 249.6 M212 214.6 L210.4 248.6" stroke="#140b06" stroke-opacity=".7" stroke-width=".9"/>
<path d="M191 215 L192.2 249 M203 215 L202.6 249.8" stroke="#c48b52" stroke-opacity=".35" stroke-width=".8"/>
<ellipse cx="200" cy="214" rx="18.5" ry="4.2" fill="url(#bdBoca)" stroke="url(#bdMet)" stroke-width="1.8"/><ellipse class="boca-luz" cx="200" cy="214" rx="16.5" ry="3.4" fill="var(--rc,#ffd36b)"/><ellipse class="boca-agua" cx="200" cy="214.4" rx="16" ry="3.2" fill="#716a60"/>
<path d="M182.6 222 Q200 226.4 217.4 222 L217 225.6 Q200 230 183 225.6 Z" fill="url(#bdMet)"/>
<path d="M184.5 238.5 Q200 242.6 215.5 238.5 L215.1 242 Q200 246.2 184.9 242 Z" fill="url(#bdMet)"/>
<g fill="#fff" fill-opacity=".85"><circle cx="187" cy="224.6" r=".9"/><circle cx="200" cy="226.8" r=".9"/><circle cx="213" cy="224.6" r=".9"/><circle cx="188.5" cy="241" r=".9"/><circle cx="200" cy="243" r=".9"/><circle cx="211.5" cy="241" r=".9"/></g>
<path d="M181.8 214 L183.2 214 L182.9 221" stroke="url(#bdMet)" stroke-width="1.4"/><path d="M218.2 214 L216.8 214 L217.1 221" stroke="url(#bdMet)" stroke-width="1.4"/>
<path d="M196 230 l4 -3 4 3 -4 3z" fill="var(--carmim)" stroke="url(#bdMet)" stroke-width=".8"/>
</g></g></svg>
    <div class="garganta"></div><div class="luz-fundo"></div><div class="sobe" id="sobe"></div></div>
  <div class="manivela">
    <div class="mostrador" id="most"><svg viewBox="0 0 150 150" aria-hidden="true" id="mostSvg"></svg><div class="leit"><b id="acertos">0/5</b><small>acertos</small></div></div>
    <ol class="rodadas" id="rodadas" aria-hidden="true">${'<li></li>'.repeat(5)}</ol>
    <button class="bt sim" id="girar" aria-disabled="true"><span>Um instante…</span></button>
    <p class="dica" id="dica" aria-live="polite">Descendo até o Poço…</p>
    <div class="po-mais"><button type="button" id="poMoedas" aria-disabled="true"><i aria-hidden="true"><img src="${IT}dracma-comum-64.webp" alt=""></i><span>Moedas<small id="poMoedasN"></small></span></button><button type="button" id="poBalde" aria-disabled="true"><i aria-hidden="true"><img src="${IT}balde-madeira-64.webp" alt=""></i><span>Balde<small id="poBaldeN"></small></span></button><button type="button" id="poSolta" class="po-solta" hidden>Soltar a manivela</button></div>
  </div>
</div>
<section class="giros sis-janela cascata" aria-labelledby="gT">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true"><svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="prMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1,#fcfbf9)"/><stop offset=".4" stop-color="var(--m2,#e4dac8)"/><stop offset=".75" stop-color="var(--m3,#8c8577)"/><stop offset="1" stop-color="var(--m1,#fcfbf9)"/></linearGradient></defs><path d="M9 5.5h14" stroke="#101012" stroke-width="3.4" stroke-linecap="round"/><path d="M9 5.5h14" stroke="url(#prMet)" stroke-width="1.8" stroke-linecap="round"/><path d="M16 5.5v6" stroke="url(#prMet)" stroke-width="1.3" stroke-dasharray="1.6 1.2"/><circle cx="16" cy="12.4" r="1.6" fill="none" stroke="url(#prMet)" stroke-width="1.1"/><path d="M16 13.6c-3.6 2.4-6 5.2-6 8.4a6 6 0 0 0 4 5.6L16 30.4l2-2.8a6 6 0 0 0 4-5.6c0-3.2-2.4-6-6-8.4z" fill="#101012"/><path d="M16 14.8c-3 2.2-5 4.6-5 7.2a5 5 0 0 0 3.4 4.8L16 29l1.6-2.2A5 5 0 0 0 21 22c0-2.6-2-5-5-7.2z" fill="url(#prMet)"/><path d="M16 18.6l2.6 3.4L16 25.4 13.4 22z" fill="var(--carmim)"/><path d="M16 18.6L13.4 22H16z" fill="#ff8aa0"/><path d="M12.4 21.2c.4-1.8 1.6-3.2 3-4.4" stroke="#fff" stroke-opacity=".8" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M6.6 5.5l-1.8-1.6M25.4 5.5l1.8-1.6M6.6 5.5l-1.8 1.6M25.4 5.5l1.8 1.6" stroke="url(#prMet)" stroke-width="1" stroke-linecap="round"/></svg></span><h2 id="gT">Sonda</h2></header>
  <div class="corpo">
  <div class="grande"><b id="nGiros">–</b><span id="nGirosT">um instante…</span></div>
  <p class="regra"><i class="lz" aria-hidden="true"></i><span id="poRegra"></span></p>
  <h2 class="filete-t">Suas moedas</h2><ul class="po-bolso" id="poBolso"></ul>
  <h2 class="filete-t">Do fundo, há pouco</h2><ul class="historico" id="hist" aria-live="off"></ul></div></section>`;
      const $ = s => el.querySelector(s), most = $('#mostSvg'), mostEl = $('#most'), btn = $('#girar'), dica = $('#dica'), abismo = $('#abismo'), sobe = $('#sobe'), rot = btn.querySelector('span');
      const calmo = () => SIS.calmo.matches;
      let D = null, fase = 'carregando', ocupado = false, vivo = true, veu = null, soltaVeu = null, cenaPedida = false, qual = null, pgC = 0;
      let man = null, rodada = 0, acertos = 0, t0 = 0, inicio = 0, toques = [], raf = 0, tmBrilho = null, pular = null, lote = null, achado = null;
      let pedido = 0, morto = false;
      const T = new Set(), depois = (f, ms) => { const id = setTimeout(() => { T.delete(id); if (vivo) f() }, ms); T.add(id); return id }, espera = ms => new Promise(ok => depois(ok, ms));
      const moeda = k => D.moedas.find(m => m.key === k), totalMoedas = () => D.moedas.reduce((n, m) => n + (m.categoriaAtiva ? m.quantidade : 0), 0);
      const balde = () => D.baldes.find(b => b.id === (D.aberto?.balde ?? D.baldeAtual)) || D.baldes[0];
      const diz = t => { if (dica.textContent !== t) dica.textContent = t };
      const nega = t => { SOM.tocar('erro', .5); dica.textContent = ''; requestAnimationFrame(() => { dica.textContent = t }); btn.classList.remove('treme'); void btn.offsetWidth; btn.classList.add('treme') };
      const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)), p = n => String(n).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}` };

      /* ---------- o que veio do servidor ---------- */
      async function carrega() {
        const meu = ++pedido, r = await PONTE.busca('poco'); if (!vivo || meu !== pedido || ocupado || fase === 'girando') return;   // resposta velha não passa por cima de um giro
        if (!r.ok && D) { if (fase === 'erro') semRede(); return diz(r.erro) }
        if (!r.ok) return porta({ k: 'O poço não respondeu', texto: r.erro, tipo: 'erro', refaz: () => SIS.refaz(true) });
        if (!r.d.liberado) return porta({ k: 'Ainda trancado', texto: r.d.motivo, tipo: 'trancado' });
        D = r.d; if (guardado && !guardado.foi && (guardado.giro !== D.aberto?.id || D.aberto.estado === 'girado')) guardado = null;
        if (!qual || !moeda(qual)) qual = D.aberto?.moeda || D.giroGratis.categoria;
        if (['carregando', 'erro', 'vazio', 'moeda', 'cheio'].includes(fase) && !ocupado) assenta();
        pintaTudo();
        // a primeira vez no Poço: a neblina, com as falas de sempre
        if (!D.apresentado && !cenaPedida) { cenaPedida = true; PONTE.antiga('poco', 'cena') }
      }
      // sem o poço (trancado ou sem resposta), a tela inteira diz o porquê, como nas outras
      function porta(o) { const tinha = el.contains(document.activeElement); morto = true; PG.solta(); clearInterval(tic); clearInterval(passa); CD.estado(el, { titulo: 'Poço', ...o }); if (!el.querySelector('h1')) el.insertAdjacentHTML('afterbegin', '<h1 class="so-leitor" tabindex="-1">Poço</h1>'); if (tinha) (el.querySelector('.bt') || el.querySelector('h1')).focus({ preventScroll: true }) }
      // a rede caiu com um giro na mão: nada se perde, o botão pergunta de novo ao servidor
      function semRede() { $('#poMoedas').hidden = $('#poBalde').hidden = false; $('#poSolta').hidden = true; rot.textContent = 'Tentar de novo'; btn.removeAttribute('aria-disabled') }
      const assenta = () => { fase = !D.aberto ? 'vazio' : D.aberto.estado === 'girado' ? 'cheio' : 'moeda'; abismo.classList.toggle('cheio', fase === 'cheio'); pintaBotao() };
      function pintaBotao() {
        const livre = !['girando', 'descendo'].includes(fase); $('#poMoedas').hidden = $('#poBalde').hidden = !livre; $('#poSolta').hidden = fase !== 'girando'; if (!livre) return;
        const g = D.giroGratis.disponivel, n = totalMoedas(), sem = fase === 'vazio' && !g && !n;
        rot.textContent = fase === 'vazio' ? (!D.apresentado ? 'Entrar na neblina' : g ? 'Girar de graça' : n ? 'Lançar uma moeda' : 'Sem moedas') : fase === 'moeda' ? (D.aberto.estado === 'girando' ? 'Terminar o giro' : 'Girar a manivela') : 'Puxar o balde';
        sem && D.apresentado ? btn.setAttribute('aria-disabled', 'true') : btn.removeAttribute('aria-disabled');
        diz(fase === 'vazio' ? (g ? 'Toque quando o ponteiro passar pelo dourado.' : n ? 'O giro grátis de hoje já foi. Suas moedas ainda valem.' : 'O giro grátis volta à meia-noite.') : fase === 'moeda' ? (D.aberto.estado === 'girando' ? guardado?.giro === D.aberto.id ? 'A manivela ficou no meio. Termine o giro.' : 'A manivela ficou no meio. Este giro termina com 0 acertos.' : 'A moeda afundou. Gire a manivela.') : 'O balde está cheio, esperando no fundo.');
        for (const b of [$('#poMoedas'), $('#poBalde')]) b.removeAttribute('aria-disabled');
      }
      function pintaTudo() {
        const g = D.giroGratis; $('#nGiros').textContent = g.disponivel ? g.restantes : 0; contagem();
        $('#poRegra').textContent = `Na categoria do ${moeda(g.categoria)?.nome ?? 'Dracma Comum'}. Um erro solta a manivela, e o balde desce com os acertos que você tiver.`;
        const n = totalMoedas(); $('#poMoedasN').textContent = n === 1 ? '1 no bolso' : `${n} no bolso`; $('#poBaldeN').textContent = (balde()?.nome ?? '').replace(/^Balde (de )?/, '').split(' ')[0].replace(/^./, c => c.toUpperCase()); if (balde()?.img) $('#poBalde img').src = balde().img; abismo.dataset.balde = balde()?.id ?? 'madeira';
        $('#poBolso').innerHTML = D.moedas.map(m => `<li style="--rc:var(--r-${COR[m.raridade]})"><button type="button" data-k="${m.key}" class="${m.quantidade ? '' : 'zero'}" aria-label="${m.nome}: ${m.quantidade}. Ver ou lançar"><img src="${m.img}" alt="" width="40" height="40"><b>×${m.quantidade}</b><small>${m.nome.replace(/^Dracma /, '')}</small></button></li>`).join('');
        $('#poBolso').querySelectorAll('button').forEach(b => { b.onclick = () => moedas(b, b.dataset.k) });
        $('#poEquipe').hidden = !D.equipe; pintaChances(); pintaHist();
      }
      function pintaChances(quem) {
        const ks = D.moedas.map(m => m.key), m = moeda(qual), L = D.chances[qual] || [], POR = 5, tot = Math.max(1, Math.ceil(L.length / POR)); pgC = Math.min(pgC, tot - 1);
        $('#poQual').innerHTML = `<button type="button" data-d="-1" aria-label="Moeda anterior">${ICONE.voltar}</button><span aria-live="polite"><img src="${m.img}" alt="" width="26" height="26">${m.nome}</span><button type="button" data-d="1" aria-label="Próxima moeda">${ICONE.seta}</button>`;
        $('#poQual').querySelectorAll('button').forEach(b => { b.onclick = () => { qual = ks[(ks.indexOf(qual) + +b.dataset.d + ks.length) % ks.length]; pgC = 0; SOM.tocar('passa', .5); pintaChances(b.dataset.d) } });
        $('#poChances').innerHTML = L.length ? L.slice(pgC * POR, pgC * POR + POR).map(l => { const s = SECAO[l.chave]; return `<li data-c="${l.chave}">${s ? s[0] ? `<img src="${s[0]}" alt="" width="34" height="34" loading="lazy">` : PEDRA : l.img ? `<img src="${l.img}" alt="" width="34" height="34" loading="lazy">` : PRENDA}<div>${l.nome}<small>${s ? s[1] : 'prêmio do Poço'}</small></div><b class="pct">${PCT(l.pct)}%</b></li>` }).join('') : '<li class="nada">Categoria ainda não definida.</li>';
        const P = $('#poPg'); P.hidden = tot < 2; if (tot > 1) { P.innerHTML = `<button type="button" data-d="-1" aria-label="Itens anteriores" aria-disabled="${!pgC}">${ICONE.voltar}</button><span aria-live="polite"><span class="so-leitor">Página </span>${pgC + 1} / ${tot}</span><button type="button" data-d="1" aria-label="Próximos itens" aria-disabled="${pgC === tot - 1}">${ICONE.seta}</button>`; P.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .35); const d = b.dataset.d; pgC += +d; SOM.tocar('passa', .5); pintaChances(); $(`#poPg [data-d="${d}"]`).focus({ preventScroll: true }) } }) }
        if (quem) $(`#poQual [data-d="${quem}"]`).focus({ preventScroll: true });
      }

      /* ---------- a contagem do giro grátis e o que os outros acharam ---------- */
      let zerou = 0;
      function contagem() { const g = D.giroGratis; if (g.disponivel) { zerou = 0; $('#nGirosT').textContent = g.restantes > 1 ? 'giros grátis hoje' : 'giro grátis hoje'; return } const f = g.proximoEm - Date.now(); $('#nGirosT').innerHTML = `giro grátis<small>volta em ${hms(f)}</small>`; if (f <= 0 && Date.now() - zerou > 5000) { zerou = Date.now(); carrega() } }
      const tic = setInterval(() => { if (D && !document.hidden) contagem() }, 1000);
      let faixa = null, simEm = 0;
      function pintaHist() {
        if (!faixa) faixa = D.letreiro.slice(0, 3).map(x => ({ ...x }));
        else for (const x of D.letreiro) if (!faixa.some(y => y.nome === x.nome && y.quando === x.quando) && x.quando > (faixa[0]?.quando ?? 0)) faixa.unshift({ ...x });
        faixa.length = Math.min(faixa.length, 3);
        $('#hist').innerHTML = faixa.length ? faixa.map((x, i) => `<li class="${i || !x.novo ? '' : 'novo'}" style="--rc:var(--r-${COR[x.raridade]})"><span><b>${x.nome}</b>${x.item}</span><span>${rel(Date.now() - x.quando)}</span></li>`).join('') : '<li class="nada">O poço guarda silêncio.</li>';
        if (faixa[0]) faixa[0].novo = false;
      }
      // entre os prêmios de verdade, de tempos em tempos, um simulado (nomes fictícios que o servidor manda): como no jogo
      const passa = setInterval(() => { if (!D || document.hidden || veu || fase === 'girando') return; if (++simEm % 2) return pintaHist(); const { nomes, itens } = D.simulacao; if (!nomes.length || !itens.length) return; const it = itens[Math.floor(Math.random() * itens.length)]; faixa.unshift({ nome: nomes[Math.floor(Math.random() * nomes.length)], item: it.item, raridade: it.raridade, quando: Date.now(), novo: true }); pintaHist() }, 7500);

      /* ---------- lançar: a moeda cai e afunda ---------- */
      const faz = async c => { const r = await PONTE.poco(c); return r };
      function falha(erro) { SIS.toast(erro); ocupado = false; SIS.segura = false; abismo.classList.remove('desce', 'subindo', 'lixo'); lote = null; fase = 'erro'; semRede(); SOM.tocar('erro', .6); diz(erro); carrega().then(() => { if (vivo && fase === 'erro') diz(erro) }) }
      async function lanca(c) {
        ocupado = true; pedido++; btn.setAttribute('aria-disabled', 'true'); rot.textContent = 'Lançando…';
        const img = moeda(c.gratis ? D.giroGratis.categoria : c.moeda)?.img, r = await faz({ action: 'moeda.lancar', ...c });
        if (!r.ok) { if (vivo) falha(r.erro); return false } if (!vivo) return false;
        D.aberto = r.aberto; if (c.gratis) D.giroGratis = { ...D.giroGratis, disponivel: false, restantes: 0 }; else { const m = moeda(c.moeda); if (m) m.quantidade = Math.max(0, m.quantidade - 1) }
        pintaTudo(); SOM.tocar('toque', .8, 1.5);
        if (!calmo()) { const q = document.createElement('img'); q.className = 'po-cai'; q.src = img; q.alt = ''; abismo.append(q); depois(() => q.remove(), 760); await espera(620) }
        abismo.classList.add('toca'); SOM.tocar('toque', .5, .6); depois(() => abismo.classList.remove('toca'), 800); await espera(calmo() ? 60 : 320);
        ocupado = false; assenta(); return true;
      }

      /* ---------- a manivela ---------- */
      const pintaRodadas = () => { const n = man?.rodadas.length ?? 5, U = $('#rodadas'); if (U.children.length !== n) U.innerHTML = '<li></li>'.repeat(n); [...U.children].forEach((li, i) => li.classList.toggle('agora', i === rodada && fase === 'girando')) };
      const conta = () => { $('#acertos').textContent = `${acertos}/${man?.rodadas.length ?? 5}` };
      const parado = () => { man = null; acertos = 0; rodada = 0; mostEl.classList.remove('acertou', 'errou'); [...$('#rodadas').children].forEach(li => delete li.dataset.r); most.innerHTML = mostradorSvg(PARADO); conta(); pintaRodadas() };
      parado();
      async function gira() {
        if (D.aberto.estado === 'girando') return desce(guardado?.giro === D.aberto.id ? guardado.toques : []);
        ocupado = true; pedido++; btn.setAttribute('aria-disabled', 'true'); rot.textContent = 'Um instante…';
        const r = await faz({ action: 'manivela.iniciar', lento: calmo() }); if (!vivo) return; ocupado = false; if (!r.ok) return falha(r.erro);
        parado(); SIS.segura = true; D.aberto.estado = 'girando'; man = r.params; toques = []; fase = 'girando'; pintaBotao(); rot.textContent = 'Agora!'; btn.removeAttribute('aria-disabled'); diz(`Toque no dourado${man.lento ? ', o ponteiro está mais lento' : ''}. Se preferir, solte: o balde desce com os acertos que você tiver.`);
        conta(); most.innerHTML = mostradorSvg(man.rodadas[0]); inicio = 0; pintaRodadas(); btn.focus({ preventScroll: true }); t0 = performance.now(); raf = requestAnimationFrame(laco);
      }
      function laco() {
        if (fase !== 'girando' || !vivo) return; const r = man.rodadas[rodada], ms = performance.now() - t0 - inicio;
        if (ms > man.rodadaMaxMs) return larga('escapou'); most.querySelector('.ponteiro').setAttribute('transform', `rotate(${grau(ponteiro(r, ms)).toFixed(2)} 75 75)`); raf = requestAnimationFrame(laco);
      }
      function bate(ts) {
        const agora = Math.round((ts && Math.abs(performance.now() - ts) < 400 ? ts : performance.now()) - t0), ms = agora - inicio; if (ms < (rodada ? 150 : 250)) return;   // o mesmo toque não conta duas vezes
        const r = man.rodadas[rodada], ok = Math.abs(ponteiro(r, ms) - r.centro) <= r.janela / 2; toques.push(agora);
        const li = $('#rodadas').children[rodada]; li.dataset.r = ok ? 'sim' : 'nao';
        mostEl.classList.remove('acertou', 'errou'); void mostEl.offsetWidth; mostEl.classList.add(ok ? 'acertou' : 'errou'); clearTimeout(tmBrilho); tmBrilho = depois(() => mostEl.classList.remove('acertou', 'errou'), 300);
        if (!ok) { most.querySelector('.ponteiro').setAttribute('transform', `rotate(${grau(ponteiro(r, ms)).toFixed(2)} 75 75)`); SOM.tocar('erro', .6); return larga('escapou') }
        acertos++; conta(); SOM.tocar('acerto', .7, 1 + acertos * .06); const q = mostEl.getBoundingClientRect(); SIS.estoura(q.left + q.width / 2, q.top + q.height / 2, 16);
        if (acertos === man.rodadas.length) return larga('perfeito');
        diz(`Acerto. ${acertos} de ${man.rodadas.length}.`); inicio = agora; rodada++; most.innerHTML = mostradorSvg(man.rodadas[rodada]); pintaRodadas();
      }
      function larga(motivo) {
        cancelAnimationFrame(raf); fase = 'descendo'; ocupado = true; pintaRodadas(); pintaBotao(); rot.textContent = 'Descendo…'; btn.setAttribute('aria-disabled', 'true');
        const n = man.rodadas.length; diz(motivo === 'perfeito' ? `Giro perfeito. ${n} de ${n}.` : motivo === 'soltou' ? `Manivela solta. ${acertos} de ${n}.` : `A manivela escapou. ${acertos} de ${n}.`);
        const t = toques.slice(); guardado = { giro: D.aberto.id, toques: t }; depois(() => desce(t), motivo === 'soltou' ? 150 : calmo() ? 400 : 700);
      }

      /* ---------- o balde desce, o servidor sorteia, e ele sobe com o que achou ---------- */
      const corDe = r => r.lixo ? 'var(--texto3)' : `var(--r-${COR[r.raridade]})`;
      async function recolhe() {
        const a = await faz({ action: 'balde.inspecionar' }); if (!a.ok) return a; const L = { ok: true, lista: [a.resultado], erro: null, moeda: a.resultado.moeda, varias: false };
        if (lote) { const { moeda: k, falta } = lote; lote = null; L.varias = true; // de cinco em cinco: cada pedido volta bem antes do prazo, e o que já saiu fica guardado
          for (let f = falta; f > 0 && !L.erro; f -= 5) { const v = await faz({ action: 'moeda.varias', moeda: k, vezes: Math.min(5, f) }); if (v.ok) { L.lista.push(...v.resultados); L.erro = v.erro ?? null } else L.erro = v.rede ? `${v.erro} Parte das moedas pode ter saído: confira o inventário.` : v.erro } }
        return L;
      }
      const nomeDe = r => r.nome + (r.qtd > 1 ? ` ×${r.qtd}` : ''), nivel = r => r.lixo ? -1 : ['comum', 'incomum', 'raro', 'epico', 'lendario', 'arcano'].indexOf(r.raridade);
      const avisa = L => SIS.toast(L.lista.length > 1 ? `Do fundo do Poço: <strong>${L.lista.length} achados</strong>` : `Do fundo do Poço: <strong>${nomeDe(L.lista[0])}</strong>`);
      async function desce(t) {
        fase = 'descendo'; ocupado = true; pedido++; SIS.segura = true; pintaBotao(); rot.textContent = 'Descendo…'; btn.setAttribute('aria-disabled', 'true'); if (!t) diz('O balde sobe pela corrente…');
        SOM.tocar('desce'); abismo.classList.remove('subindo', 'lixo', 'cheio'); abismo.classList.add('desce');
        const anis = abismo.getAnimations({ subtree: true }).filter(a => a.animationName === 'anel'); if (!calmo()) anis.forEach(a => a.updatePlaybackRate(9));
        const comecou = performance.now(); let abre; const portao = new Promise(ok => { abre = ok }); const idMin = depois(() => abre(), calmo() ? 450 : 1500), idToca = depois(() => toca(), calmo() ? 150 : 1100); let tocou = false;
        const toca = () => { if (tocou || !vivo) return; tocou = true; abismo.classList.add('toca'); SOM.tocar('toque', .5, .7); depois(() => abismo.classList.remove('toca'), 800) };
        pular = () => { if (performance.now() - comecou > 600) { clearTimeout(idMin); abre() } }; depois(() => { if (fase === 'descendo' && pular) { rot.textContent = 'Puxar o balde'; btn.removeAttribute('aria-disabled') } }, 600);
        // girar entrega os instantes; inspecionar mostra o que o servidor já sorteou e guardou
        const L = await (async () => { if (t) { const meu = guardado; if (meu) meu.foi = true; const g = await faz({ action: 'manivela.girar', toques: t, giro: D.aberto.id }); if (g.ok || !g.rede) guardado = null; else if (meu) meu.foi = false; if (!g.ok) return g; if (vivo && man) { acertos = g.acertos; conta() } } return recolhe() })();
        if (!vivo) { SIS.segura = false; if (L.ok) avisa(L); return }
        if (!L.ok) { pular = null; clearTimeout(idToca); anis.forEach(a => a.updatePlaybackRate(1)); parado(); return falha(L.erro) }
        achado = L; await portao; if (!vivo) return;
        pular = null; clearTimeout(idToca); toca(); const m = L.lista.reduce((a, b) => nivel(b) > nivel(a) ? b : a); abismo.style.setProperty('--rc', corDe(m)); abismo.classList.toggle('lixo', m.lixo);
        anis.forEach(a => a.updatePlaybackRate(1)); abismo.classList.remove('desce'); abismo.classList.add('subindo'); if (!m.lixo) SOM.tocar('sobe', .5); rot.textContent = 'Subindo…'; btn.setAttribute('aria-disabled', 'true');
        await espera(calmo() ? 150 : 1300); if (!vivo) return;
        if (m.img && !m.lixo) { const b = el.querySelector('.corda .balde').getBoundingClientRect(), a = abismo.getBoundingClientRect(); sobe.style.setProperty('--rc', corDe(m)); sobe.style.left = (b.left + b.width / 2 - a.left) + 'px'; sobe.style.top = (b.top + b.height * .12 - a.top) + 'px'; sobe.innerHTML = `<img src="${grande(m.img)}" alt="">`; sobe.classList.remove('vem'); void sobe.offsetWidth; sobe.classList.add('vem'); SOM.tocar(nivel(m) >= 2 ? 'raro' : 'salto', .8) }
        await espera(m.img && !m.lixo && !calmo() ? 750 : 200); if (!vivo) return; abismo.classList.remove('subindo');
        achado = null; L.varias ? varias(L) : resultado(L.lista[0]);
      }
      const termina = () => { ocupado = false; SIS.segura = false; D.aberto = null; parado(); sobe.classList.remove('vem'); assenta(); carrega(); btn.focus({ preventScroll: true }) };

      /* ---------- janelas: Esc, voltar do aparelho e toque fora fecham; foco preso ---------- */
      function janela(html, cls, rotulo, aoMontar, { volta = btn, fim, som = 'abre', dentro = '' } = {}) {
        const v = document.createElement('div'); v.className = 'veu dv-veu po-veu'; veu = v; v.innerHTML = `<section class="jan sis-janela aviso ${cls}" role="dialog" aria-modal="true" aria-labelledby="${rotulo}" ${dentro} hidden>${LUZ}${html}</section>`;
        document.body.append(v); const j = v.querySelector('.jan'); SIS.abrir(j, som); j.tabIndex = -1; j.focus({ preventScroll: true }); const nasceu = performance.now(), cedo = () => performance.now() - nasceu < 450; let fechando = false;
        const larga = () => { document.removeEventListener('keydown', tecla, true); removeEventListener('resize', cabe); tiraCam() };
        const fecha = depoisDe => { if (fechando) return; fechando = true; larga(); soltaVeu = null; SIS.fechar(j, () => { v.remove(); if (veu === v) veu = null; if (!vivo) return; fim?.(); if (typeof depoisDe === 'function') depoisDe(); else if (!fim) (volta?.isConnected ? volta : volta?.dataset?.k ? $(`#poBolso [data-k="${volta.dataset.k}"]`) : btn)?.focus({ preventScroll: true }) }) };
        v.addEventListener('click', e => { if (e.isTrusted && cedo()) { e.preventDefault(); e.stopPropagation() } }, true);
        v.addEventListener('pointerdown', e => { if (e.target === v && !cedo()) fecha() });
        const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!cedo()) fecha() } if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || cedo())) { e.preventDefault(); return } if (e.key === 'Tab') { const f = [...j.querySelectorAll('button:not([disabled]),summary,[tabindex="0"]')].filter(n => n.offsetParent); if (!f.length) return e.preventDefault(); const a = f[0], z = f[f.length - 1], n = document.activeElement; if (!f.includes(n)) { e.preventDefault(); (e.shiftKey ? z : a).focus() } else if (e.shiftKey && n === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && n === z) { e.preventDefault(); a.focus() } } };
        const cabe = () => { j.style.zoom = ''; j.style.removeProperty('--z'); const h = j.offsetHeight + 60, lim = innerHeight - 16; if (h > lim) { const z = Math.max(.8, lim / h).toFixed(3); j.style.zoom = z; j.style.setProperty('--z', z) } };
        const tiraCam = SIS.camada(() => fecha()); soltaVeu = larga; document.addEventListener('keydown', tecla, true); aoMontar(j, fecha, cabe); cabe(); addEventListener('resize', cabe);
        depois(() => { if (v.isConnected && (document.activeElement === j || document.activeElement === document.body)) (j.querySelector('[data-foco]') || j).focus({ preventScroll: true }) }, 460);
      }
      const arteR = (r, cls = 'item') => r.img ? `<img class="${cls}" src="${grande(r.img)}" alt="">` : r.tempo ? AMPULHETA.replace('class="item"', `class="${cls}"`) : (r.lixo ? PEDRA : PRENDA).replace('class="vazio"', `class="${cls}"`);

      function resultado(r) {
        janela(`<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Do fundo do Poço</header>
<div class="corpo">${arteR(r)}<div class="cat">${r.lixo ? 'Nada de valor' : r.rar}</div><h2 id="pT">${nomeDe(r)}</h2>${r.texto ? `<div id="pD" class="po-texto${r.capsula ? ' carta' : ''}"></div>` : ''}${r.prov ? '<p class="po-peq">Texto provisório</p>' : ''}<p class="po-peq" id="pO">${r.destino}</p>
<div class="botoes"><button class="bt sim" id="pOk" data-foco><span>${r.lixo ? 'Devolver ao poço' : 'Guardar'}</span></button></div>
<details class="po-selo"><summary>Selo do sorteio · ${r.acertos} ${r.acertos === 1 ? 'acerto' : 'acertos'}</summary><dl><dt>Compromisso (sha256)</dt><dd>${r.selo.hash}</dd><dt>Segredo revelado</dt><dd>${r.selo.seed}</dd><dt>Giro</dt><dd>${r.selo.id}</dd></dl></details></div>`, 'resultado', 'pT', (j, fecha, cabe) => {
          j.style.setProperty('--rc', corDe(r)); const B = j.querySelector('#pD'); if (B) B.innerHTML = r.texto.split(/\n+/).map(p => `<p>${p}</p>`).join('');
          if (B && r.texto.length > 260) { B.classList.add('longo'); B.tabIndex = 0; B.setAttribute('role', 'region'); B.setAttribute('aria-label', 'Texto da cápsula') }
          j.querySelector('#pOk').onclick = () => { SOM.tocar(r.lixo ? 'toque' : 'confirma'); fecha() }; j.querySelector('details').ontoggle = cabe;
          if (!r.lixo) depois(() => SIS.estoura(innerWidth / 2, innerHeight / 2 - 40, 60), 380);
        }, { fim: termina, som: r.lixo ? 'toque' : 'premio', dentro: `aria-describedby="${r.texto ? 'pD ' : ''}pO"` });
      }
      function varias(L) {
        const cel = matchMedia('(max-width:760px)').matches, POR = cel ? (innerHeight < 700 ? 4 : 5) : 8, tot = Math.ceil(L.lista.length / POR), melhor = L.lista.reduce((a, b) => nivel(b) > nivel(a) ? b : a); let p = 0;
        janela(`<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Do fundo do Poço</header>
<div class="corpo"><h2 id="pT">${moeda(L.moeda)?.nome ?? 'Suas moedas'} ×${L.lista.length}</h2><ul class="po-achados" id="pL"></ul><div class="dv-pg" id="pPg"${tot < 2 ? ' hidden' : ''}><button type="button" data-d="-1" aria-label="Achados anteriores">${ICONE.voltar}</button><span aria-live="polite"></span><button type="button" data-d="1" aria-label="Próximos achados">${ICONE.seta}</button></div>
${L.erro ? `<p class="erro-ec" role="alert">${L.erro}</p>` : ''}<p class="po-peq">Só a primeira moeda passa pela manivela; as outras saem com zero acertos.</p>
<div class="botoes"><button class="bt sim" id="pOk" data-foco><span>Guardar tudo</span></button></div></div>`, 'varios', 'pT', (j, fecha) => {
          const U = j.querySelector('#pL'), [a, b] = j.querySelectorAll('#pPg button'), vira = () => { U.innerHTML = L.lista.slice(p * POR, p * POR + POR).map(r => `<li style="--rc:${corDe(r)}" class="${r.lixo ? 'lixo' : ''}">${arteR(r, 'mini')}<span>${nomeDe(r)}<small>${r.lixo ? 'Nada de valor' : r.rar}${r === melhor && !r.lixo ? ' · melhor do balde' : ''}</small></span></li>`).join(''); j.querySelector('#pPg span').textContent = `${p + 1} / ${tot}`; a.setAttribute('aria-disabled', !p); b.setAttribute('aria-disabled', p === tot - 1) };
          if (tot > 1) U.style.minHeight = `calc(${Math.ceil(POR / (cel ? 1 : 2))} * var(--li))`;
          for (const x of [a, b]) x.onclick = () => { if (x.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .35); p += +x.dataset.d; SOM.tocar('passa', .5); vira() }; vira();
          j.querySelector('#pOk').onclick = () => { SOM.tocar('confirma'); fecha() }; if (!melhor.lixo) depois(() => SIS.estoura(innerWidth / 2, innerHeight / 2 - 40, 60), 380);
        }, { fim: termina, som: melhor.lixo ? 'toque' : 'premio' });
      }
      function moedas(volta, k) {
        if (!D) return; if (ocupado || fase === 'girando') { SOM.tocar('erro', .4); return diz('Termine este giro primeiro.') } let sel = k || D.moedas.find(m => m.quantidade && m.categoriaAtiva)?.key || D.moedas[0].key, n = 1; const livre = fase === 'vazio';
        janela(`<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Suas moedas</header>
<div class="corpo"><h2 id="mT">Lançar moeda</h2><p class="po-peq">Cada moeda abre a sua própria categoria de sorteio. Lançada, não volta.</p>
<div class="po-lista" id="mL" role="group" aria-label="Moeda">${D.moedas.map(m => `<button type="button" data-k="${m.key}" style="--rc:var(--r-${COR[m.raridade]})" class="${m.quantidade ? '' : 'zero'}"><img src="${m.img}" alt="" width="44" height="44"><span>${m.nome}<small>${m.rar}${m.categoriaAtiva ? '' : ' · ainda não definida'}</small></span><b>×${m.quantidade}</b></button>`).join('')}</div>
<p class="po-desc" id="mD"></p>
<div class="po-vezes" role="group" aria-label="Quantas de uma vez">${MULT.map(x => `<button type="button" data-n="${x}" aria-label="${x === 1 ? 'Uma moeda' : x + ' moedas'}">${x}</button>`).join('')}</div>
<p class="po-peq" id="mN" aria-live="polite"></p>
<div class="botoes"><button class="bt" id="mV"><span>Voltar</span></button><button class="bt sim" id="mOk"><span>Lançar</span></button></div></div>`, 'escolhe moedas', 'mT', (j, fecha) => {
          const q = s => j.querySelector(s), pinta = () => {
            const m = moeda(sel), pode = livre && m.categoriaAtiva && m.quantidade >= n && m.quantidade > 0;
            j.querySelectorAll('#mL button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === sel)); j.querySelectorAll('.po-vezes button').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.n === n); b.setAttribute('aria-disabled', m.quantidade < +b.dataset.n) });
            q('#mD').textContent = PONTE.cru(m.descricao ?? ''); q('#mD').hidden = !m.descricao;
            q('#mN').textContent = fase === 'erro' ? 'O poço não respondeu. Feche e toque em Tentar de novo.' : !livre ? 'Já há uma moeda no poço. Termine esse giro primeiro.' : !m.categoriaAtiva ? 'Categoria ainda não definida.' : !m.quantidade ? 'Você não tem esta moeda.' : n > 1 ? 'Só a primeira moeda passa pela manivela; as outras saem com zero acertos.' : 'Depois de lançar, gire a manivela.';
            q('#mOk span').textContent = n > 1 ? `Lançar ${n}` : 'Lançar'; q('#mOk').setAttribute('aria-disabled', !pode);
          };
          j.querySelectorAll('#mL button').forEach(b => { b.onclick = () => { sel = b.dataset.k; if (moeda(sel).quantidade < n) n = 1; SOM.tocar('seleciona', .6); pinta() } }); (q(`#mL [data-k="${sel}"]`)).dataset.foco = '';
          j.querySelectorAll('.po-vezes button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .4); n = +b.dataset.n; SOM.tocar('seleciona', .6); pinta() } });
          q('#mV').onclick = () => fecha(); q('#mOk').onclick = () => { if (q('#mOk').getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .5); const c = { moeda: sel }; qual = sel; pgC = 0; fecha(async () => { PG.vai?.(0); lote = n > 1 ? { moeda: c.moeda, falta: n - 1 } : null; if (await lanca(c)) btn.focus({ preventScroll: true }) }) }; pinta();
        }, { volta });
      }
      function baldes(volta) {
        if (!D || ocupado) return; let indo = false; const POR = innerWidth <= 760 && innerHeight < 700 ? 3 : 4, tot = Math.ceil(D.baldes.length / POR); let p = Math.max(0, Math.floor(D.baldes.findIndex(b => b.id === D.baldeAtual) / POR));
        janela(`<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Baldes</header>
<div class="corpo"><h2 id="bT">Qual balde desce</h2><p class="po-peq">O balde vazio espera no fundo. Escolha qual desce na próxima coleta.</p><ul class="po-lista baldes" id="bL"></ul>
<div class="dv-pg" id="bPg"${tot < 2 ? ' hidden' : ''}><button type="button" data-d="-1" aria-label="Baldes anteriores">${ICONE.voltar}</button><span aria-live="polite"></span><button type="button" data-d="1" aria-label="Próximos baldes">${ICONE.seta}</button></div>
<p class="so-leitor" role="status" id="bOk"></p><p class="erro-ec" id="bE" role="alert"></p><p class="po-peq">Há baldes mais raros que nem aparecem aqui até serem encontrados.</p>
<div class="botoes"><button class="bt" id="bV" data-foco><span>Voltar</span></button></div></div>`, 'escolhe baldes', 'bT', (j, fecha) => {
          const q = s => j.querySelector(s), [a, b2] = j.querySelectorAll('#bPg button');
          const pinta = foco => { q('#bL').innerHTML = D.baldes.slice(p * POR, p * POR + POR).map(b => `<li style="--rc:var(--r-${COR[b.raridade]})" class="${b.id === D.baldeAtual ? 'uso' : b.possui ? '' : 'zero'}"><img src="${b.img}" alt="" width="44" height="44"><span>${b.nome}<small>${b.tipo === 'inicial' ? 'Inicial' : b.rar}${b.provisorio ? ' · provisório' : ''}</small><em>${b.efeito}</em></span>${b.id === D.baldeAtual ? '<b>Em uso</b>' : b.possui ? `<button type="button" class="bt" data-id="${b.id}" aria-label="Usar ${b.nome}"><span>Usar</span></button>` : `<b class="trava">${ICONE.cadeado}<span class="so-leitor">Bloqueado</span></b>`}</li>`).join(''); q('#bPg span').textContent = `${p + 1} / ${tot}`; a.setAttribute('aria-disabled', !p); b2.setAttribute('aria-disabled', p === tot - 1);
            q('#bL').querySelectorAll('button').forEach(b => { b.onclick = async () => { if (indo) return; indo = true; b.setAttribute('aria-busy', 'true'); q('#bE').textContent = ''; const r = await faz({ action: 'balde.escolher', balde: b.dataset.id }); indo = false; if (!vivo || !j.isConnected) return; if (!r.ok) { b.removeAttribute('aria-busy'); SOM.tocar('erro', .6); q('#bE').textContent = PONTE.cru(r.erro); return } SOM.tocar('confirma'); D.baldeAtual = b.dataset.id; pintaTudo(); pinta(true); q('#bOk').textContent = `${PONTE.cru(balde().nome)} em uso.` } }); if (foco) q('#bV').focus({ preventScroll: true }) };
          for (const x of [a, b2]) x.onclick = () => { if (x.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .35); p += +x.dataset.d; SOM.tocar('passa', .5); pinta() }; pinta(); q('#bV').onclick = () => fecha();
        }, { volta });
      }

      /* ---------- comandos: o toque conta na hora em que o dedo encosta ---------- */
      async function principal() {
        if (fase === 'erro') { rot.textContent = 'Um instante…'; btn.setAttribute('aria-disabled', 'true'); return carrega() }
        if (ocupado || !D || btn.getAttribute('aria-disabled') === 'true') return D && !ocupado && fase === 'vazio' ? nega('Sem moedas e sem giro grátis por hoje.') : undefined;
        if (fase === 'vazio' && !D.apresentado) return PONTE.antiga('poco', 'cena');
        if (fase === 'vazio') { if (!D.giroGratis.disponivel) return moedas(btn); if (await lanca({ gratis: true })) gira(); return }
        if (fase === 'moeda') return gira(); if (fase === 'cheio') desce(null);
      }
      let baixou = 0;
      btn.addEventListener('pointerdown', e => { baixou = performance.now(); if (fase === 'girando') { e.preventDefault(); bate(e.timeStamp) } else if (fase === 'descendo') pular?.() });
      btn.addEventListener('keydown', e => { if (e.key !== ' ' && e.key !== 'Enter') return; if (fase === 'girando') { e.preventDefault(); baixou = performance.now(); if (!e.repeat) bate(e.timeStamp) } else if (fase === 'descendo') { e.preventDefault(); if (!e.repeat) pular?.() } else if (e.repeat) e.preventDefault() });
      let faseNoToque = null; btn.addEventListener('pointerdown', () => { faseNoToque = fase }, true);
      btn.addEventListener('click', e => { if (fase === 'girando') { if (!e.detail && performance.now() - baixou > 600) bate(0); return } if (fase === 'descendo') { if (!e.detail && performance.now() - baixou > 600) pular?.(); return } if (e.detail && faseNoToque && faseNoToque !== fase) return; principal() });
      abismo.addEventListener('pointerdown', () => pular?.());
      $('#poSolta').onclick = () => { if (fase === 'girando') { SOM.tocar('toque'); larga('soltou'); btn.focus({ preventScroll: true }) } };
      $('#poMoedas').onclick = e => D && moedas(e.currentTarget); $('#poBalde').onclick = e => D && baldes(e.currentTarget);
      $('#poEquipe').onclick = () => PONTE.antiga('poco', 'moedas');
      const voltou = () => { if (morto) SIS.refaz(true); else if (!ocupado) carrega() }; document.addEventListener('ponte-volta', voltou);
      const PG = SIS.paginas(el, [[$('.poco-centro'), 'Poço', { ordem: 0 }], [$('.giros'), 'Sonda', { ordem: 1 }], [$('.fundo-lista'), 'O fundo', { ordem: 2 }]]);
      carrega();
      return () => {
        if (!morto) PG.solta(); vivo = false; T.forEach(clearTimeout); clearInterval(tic); clearInterval(passa); cancelAnimationFrame(raf); document.removeEventListener('ponte-volta', voltou); SIS.segura = false;
        if (veu) { soltaVeu?.(); veu.remove(); SIS.inerte(false) } if (achado) avisa(achado);
        // saiu no meio da manivela: o balde desce com os acertos que já tinha, e o prêmio espera no fundo
        if (fase === 'girando' && toques.length) guardado = { giro: D.aberto.id, toques: toques.slice() };
        if (guardado && !guardado.foi && guardado.giro === D?.aberto?.id) { const g = guardado; g.foi = true; PONTE.poco({ action: 'manivela.girar', toques: g.toques, giro: g.giro }).then(r => { if (r.ok || !r.rede) { if (guardado === g) guardado = null } else g.foi = false }) }
      };
    }
  };
})();

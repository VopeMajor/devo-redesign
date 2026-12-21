/* Poço · o abismo (regras da manivela iguais às do jogo: lib/devo/poco.ts, MANIVELA_PADRAO) */
(function () {
  const { SOM, EST, ICONE } = SIS;
  const IMG = '../../prova-teatro/img/', PUB = '../../../../../public/images/';
  const M = { max: 5, janelas: [.26, .2, .155, .12, .09], periodos: [1900, 1650, 1450, 1280, 1140], reducao: .08 };
  const CAT = [
    { id: 'lixo', nome: 'Nada de valor', img: null, peso: 46 },
    { id: 'capsula', nome: 'Cápsula do tempo', img: IMG + 'cp-capsula.webp', peso: 20, rc: '--fio' },
    { id: 'fragmento', nome: 'Fragmento de arcano', img: IMG + 'ar-grande-fragmento.webp', peso: 18, rc: '--ouro' },
    { id: 'essencia', nome: 'Essência de afinidade', img: PUB + 'essencias/corvo-128.webp', peso: 10, rc: '--carmim' },
    { id: 'cosmetico', nome: 'Item estético', img: IMG + 'cos-emb-lua.webp', peso: 6, rc: '--fio' },
  ];
  // textos do "lixo" do jogo (POCO_LIXO, provisórios do jogo)
  const LIXO = [['Uma pedra', 'Lisa, fria e profundamente comum. O poço achou que você precisava de uma.'], ['Meia sem par', 'O par está em algum lugar por aí, provavelmente mais feliz.'], ['Boleto vencido', 'Nem o poço quis pagar.'], ['Chave torta', 'Não abre nada. Talvez já tenha aberto, um dia.']];
  const historico = [['Fragmento de arcano', 'ontem', 1], ['Uma pedra', 'ontem', 0], ['Cápsula do tempo', 'há 2 dias', 1]];
  const PEDRA = '<svg class="vazio" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M7 21.5l3.5-7.5 6-3 6.5 2.5 3 7-4 4.5H11z" fill="currentColor" fill-opacity=".14"/><path d="M10.5 14l3 4.5 3-7.5M13.5 18.5l6 1 3-6.5M19.5 19.5l2 5" stroke-width=".9" opacity=".7"/></svg>';

  /* o túnel: cada anel é um círculo deitado em 3D (gira só no próprio plano, na placa de vídeo) */
  // runas gravadas nas faixas do poço (traços curtos, desenhados num quadro 10×14)
  const RUNAS = ['M0 0V14M0 4L7 0M0 8L7 4', 'M0 0V14M7 0V14M0 7L7 3', 'M3.5 0V14M0 4L3.5 7 7 4', 'M0 14L3.5 0 7 14M1.6 8H5.4', 'M0 0L7 7 0 14M7 0V14', 'M0 0V14L7 10V4L0 0', 'M3.5 0V14M0 3L7 11M7 3L0 11', 'M0 2L7 0V14L0 12z'];
  function aneis() {
    // o fundo: água parada com um selo aceso por baixo
    let selo = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = 100 + Math.cos(a) * 68, y = 100 + Math.sin(a) * 68; selo += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(0)}) translate(-3.5 -7)" d="${RUNAS[i % RUNAS.length]}"/>` }
        const aguaG = `<defs><radialGradient id="poSombra" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".6" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><defs><radialGradient id="poAgua" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#01040b"/><stop offset=".7" stop-color="var(--ag2,#071429)"/><stop offset="1" stop-color="var(--ag1,#16345e)"/></radialGradient></defs>
<circle cx="100" cy="100" r="96" fill="url(#poAgua)"/>
<g class="selo" fill="none" stroke="var(--fio)" stroke-linecap="round"><circle cx="100" cy="100" r="80" stroke-width="1.4"/><circle cx="100" cy="100" r="56" stroke-width="1"/><circle class="pont" cx="100" cy="100" r="84" stroke-width=".6" stroke-dasharray="2 5"/>
<path d="M100 44L148.5 128H51.5zM100 156L51.5 72H148.5z" stroke-width="1"/><g class="srunas" stroke-width="1.3">${selo}</g><path d="M100 88l12 12-12 12-12-12z" fill="var(--carmim)" stroke="none"/></g>
<circle class="respingo" cx="100" cy="100" r="22" fill="none" stroke="#e6f7ff" stroke-width="2.2"/><circle class="respingo r2" cx="100" cy="100" r="22" fill="none" stroke="#e6f7ff" stroke-width="1.2"/><ellipse class="sombra-balde" cx="100" cy="100" rx="34" ry="34" fill="url(#poSombra)"/><path d="M100 88l12 12-12 12-12-12z" fill="var(--carmim)" opacity=".9"/><path d="M100 88l-12 12h12z" fill="#ff8aa0" opacity=".8"/><g class="ondas" fill="none" stroke="#bfe9ff"><circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="30"/></g>
<g stroke="#cfefff" stroke-linecap="round" fill="none"><path d="M70 40h34M112 44h18" stroke-opacity=".35" stroke-width="2"/><path d="M84 30h22" stroke-opacity=".2" stroke-width="1.5"/></g><circle cx="100" cy="100" r="95" fill="none" stroke="#9fd8ff" stroke-opacity=".45" stroke-width="1.6"/>`;
    const N = 6; let h = `<div class="parede" aria-hidden="true"><svg viewBox="0 0 400 400"><defs><radialGradient id="poParede" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#010309"/><stop offset=".55" stop-color="#040b19"/><stop offset=".9" stop-color="var(--pd1,#0c1a33)"/><stop offset="1" stop-color="var(--pd2,#1f3a62)"/></radialGradient></defs><circle cx="200" cy="200" r="197" fill="url(#poParede)"/></svg></div>`;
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
<circle cx="200" cy="200" r="182" fill="none" stroke="#020611" style="stroke-opacity:var(--esc)" stroke-width="29"/>
<path d="${juntas}" stroke="#03070f" stroke-opacity=".8" stroke-width="1.6"/>
<path d="${arestas}" fill="none" stroke="var(--fio)" stroke-opacity="${ar}" stroke-width="1.1"/>
${runas ? `<circle cx="200" cy="200" r="186" fill="none" stroke="var(--friso,#0b1830)" stroke-width="15"/>` : ''}
${cont > 0 ? `<circle cx="200" cy="200" r="196" fill="none" stroke="var(--fio)" stroke-opacity="${cont}" stroke-width="${k ? 1.2 : 2}"/>` : ''}</svg></div>`;
      if (runas) h += `<div class="anel giro${k % 2 ? " inv" : ""}${k > 5 ? " fundo" : ""}" style="--s:${s.toFixed(3)};--dy:${dy.toFixed(1)}%;--v:${40 + k * 8}s;--op:${op.toFixed(2)};z-index:${N - k}"><svg viewBox="0 0 400 400" aria-hidden="true"><g class="runas" fill="none" stroke="var(--fio)" stroke-width="1.5" stroke-linecap="round">${runas}</g></svg></div>`;
    }
    h += `<svg class="po-defs" width="0" height="0" aria-hidden="true"><defs><radialGradient id="poPedra" cx="200" cy="200" r="196" gradientUnits="userSpaceOnUse"><stop offset=".88" stop-color="var(--pd1,#0c1a33)"/><stop offset=".95" stop-color="var(--pd2,#1f3a62)"/><stop offset="1" stop-color="var(--pd3,#2f5585)"/></radialGradient></defs></svg>`;

    h += `<div class="luzpar" aria-hidden="true"></div>`;
    // o bocal: aro de metal pintado (o mesmo da moldura), com volutas e quatro gemas; não gira, é a boca do poço
    const VOL = 'M-38 0C-30 -14 -14 -16 -8 -6C-4 1 -12 7 -17 2C-20 -1 -17 -5 -14 -3M38 0C30 -14 14 -16 8 -6C4 1 12 7 17 2C20 -1 17 -5 14 -3M-8 -6C-4 -12 4 -12 8 -6M-26 4C-18 10 -8 10 0 14C8 10 18 10 26 4';
    let vol = '', gem = '';
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, x = 200 + Math.cos(a) * 204, y = 200 + Math.sin(a) * 204, rot = a * 180 / Math.PI + 90;
      vol += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><path d="${VOL}" fill="none" stroke="#06101f" stroke-width="5.5" stroke-linecap="round"/><path d="${VOL}" fill="none" stroke="url(#bcMet)" stroke-width="3" stroke-linecap="round"/></g>` }
    const GEMA = '<path d="M-14 0L0 -11 14 0 0 11z" fill="#06101f"/><path d="M-12 0L0 -9.4 12 0 0 9.4z" fill="url(#bcMet)"/><path d="M-8 0L0 -6.2 8 0 0 6.2z" fill="var(--carmim)"/><path d="M-8 0L0 -6.2 0 0z" fill="#ff8aa0"/><path d="M-4.6 -1.2L-1 -4.2 .6 -2.4z" fill="#fff"/>';
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, x = 200 + Math.cos(a) * 204, y = 200 + Math.sin(a) * 204;
      gem += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(0)})">${GEMA}</g>` }
    h += `<div class="bocal" aria-hidden="true"><svg viewBox="-30 -30 460 460"><defs><linearGradient id="bcMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1,#f4fdff)"/><stop offset=".35" stop-color="var(--m2,#9be6ff)"/><stop offset=".7" stop-color="var(--m3,#3f8cc0)"/><stop offset="1" stop-color="var(--m1,#f4fdff)"/></linearGradient></defs>
<circle cx="200" cy="200" r="204" fill="none" stroke="#06101f" stroke-width="19"/><circle cx="200" cy="200" r="204" fill="none" stroke="url(#bcMet)" stroke-width="15"/>
<circle cx="200" cy="200" r="210" fill="none" stroke="#06101f" stroke-opacity=".7" stroke-width="1.2"/><circle cx="200" cy="200" r="199" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
<circle cx="200" cy="200" r="204" fill="none" stroke="#06101f" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="1.4 9"/>
<circle cx="200" cy="200" r="190" fill="none" stroke="url(#bcMet)" stroke-width="2"/>${vol}${gem}</svg></div>`;
    return h;
  }
  function mostradorSvg(janela, centro) {
    const C = 75, R = 60, arco = (a0, a1, r) => { const p = a => [C + Math.cos(a) * r, C + Math.sin(a) * r], [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}` };
    const a0 = centro - janela * Math.PI, a1 = centro + janela * Math.PI;
    let s = `<defs><linearGradient id="mtMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1,#f4fdff)"/><stop offset=".35" stop-color="var(--m2,#9be6ff)"/><stop offset=".7" stop-color="var(--m3,#3f8cc0)"/><stop offset="1" stop-color="var(--m1,#f4fdff)"/></linearGradient></defs><circle cx="${C}" cy="${C}" r="${R + 12}" fill="none" stroke="url(#mtMet)" stroke-width="2.4"/><circle cx="${C}" cy="${C}" r="${R + 1.5}" fill="none" stroke="url(#mtMet)" stroke-width="3"/>${[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 - Math.PI / 2, x = C + Math.cos(a) * (R + 12), y = C + Math.sin(a) * (R + 12); return `<path d="M${x - 5} ${y}l5 -5 5 5 -5 5z" fill="url(#mtMet)"/><path d="M${x - 2.6} ${y}l2.6 -2.6 2.6 2.6 -2.6 2.6z" fill="var(--carmim)"/>` }).join('')}<circle cx="${C}" cy="${C}" r="${R}" fill="var(--vidro2)" stroke="var(--fio)" stroke-opacity=".35"/><circle cx="${C}" cy="${C}" r="${R - 14}" fill="none" stroke="var(--fio)" stroke-opacity=".18"/>`;
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; s += `<line x1="${C + Math.cos(a) * (R - 6)}" y1="${C + Math.sin(a) * (R - 6)}" x2="${C + Math.cos(a) * (R - 2)}" y2="${C + Math.sin(a) * (R - 2)}" stroke="var(--fio)" stroke-opacity="${i % 5 ? .3 : .7}"/>` }
    s += `<path class="janela" d="${arco(a0, a1, R + 6)}" stroke="var(--ouro)" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<g class="ponteiro"><line x1="${C + R - 18}" y1="${C}" x2="${C + R + 8}" y2="${C}" stroke="var(--carmim)" stroke-width="3" stroke-linecap="round"/><path d="M${C + R + 8} ${C - 5}l5 5-5 5-5-5z" fill="var(--carmim)"/></g>`;
    return s;
  }

  SIS.telas.poco = {
    montar(el) {
      if (EST.girosProva == null) { EST.girosProva = true; const q = new URLSearchParams(location.search).get("giros"); if (q != null) EST.giros = +q }
      el.innerHTML = `
<section class="fundo-lista sis-janela cascata" aria-labelledby="fT"><span class="sis-luz" aria-hidden="true"><span class="sis-orn cab"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i></span>
  <header class="cab"><span class="ex" aria-hidden="true">${ICONE.poco}</span><h2 id="fT">O que mora no fundo</h2><span class="num">5</span></header>
  <div class="corpo"><ul>${CAT.map(c => `<li data-c="${c.id}">${c.img ? `<img src="${c.img}" alt="" width="34" height="34" loading="lazy">` : PEDRA}<div>${c.nome}<small>${c.id === 'lixo' ? 'some do balde' : 'vai para o inventário'}</small></div></li>`).join('')}</ul>
  <p class="nota">Cada acerto na manivela afasta um pouco do lixo.</p></div><span class="ponteira" aria-hidden="true"></span></section>
<div class="poco-centro">
  <div class="abismo" id="abismo">${aneis()}
    <svg class="corda" viewBox="0 0 400 400" aria-hidden="true"><defs>
<linearGradient id="bdMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1,#f4fdff)"/><stop offset=".35" stop-color="var(--m2,#9be6ff)"/><stop offset=".7" stop-color="var(--m3,#3f8cc0)"/><stop offset="1" stop-color="var(--m1,#f4fdff)"/></linearGradient>
<linearGradient id="bdMad" x1="0" x2="1"><stop offset="0" stop-color="#20130c"/><stop offset=".22" stop-color="#5a3820"/><stop offset=".45" stop-color="#8a5a33"/><stop offset=".62" stop-color="#6b4427"/><stop offset="1" stop-color="#1b100a"/></linearGradient>
<radialGradient id="bdBoca" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#05080f"/><stop offset=".8" stop-color="#0d1420"/><stop offset="1" stop-color="#3b2716"/></radialGradient></defs>
<g class="cadeia"><rect x="196.6" y="-40.0" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="-31.6" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="-23.2" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="-14.8" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="-6.4" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="2.0" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="10.4" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="18.8" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="27.2" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="35.6" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="44.0" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="52.4" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="60.8" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="69.2" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="77.6" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="86.0" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="94.4" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="102.8" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="111.2" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="119.6" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="128.0" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="136.4" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="144.8" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="153.2" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="161.6" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="170.0" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="178.4" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="186.8" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="195.2" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="203.6" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="212.0" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="220.4" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/><rect x="196.6" y="228.8" width="6.8" height="11" rx="3.4" fill="none" stroke="url(#bdMet)" stroke-width="1.7"/><rect x="199.1" y="237.2" width="1.8" height="11" rx=".9" fill="url(#bdMet)"/></g>
<g class="balde"><g transform="translate(200 236) scale(1.9) translate(-200 -196)"><defs><linearGradient id="bdRaio" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--rc,#ffd36b)" stop-opacity=".9"/><stop offset="1" stop-color="var(--rc,#ffd36b)" stop-opacity="0"/></linearGradient></defs><path class="raio" d="M184 214L172 156H228L216 214z" fill="url(#bdRaio)"/><g class="pingos" fill="#bfe9ff"><circle cx="189" cy="250" r="1.3"/><circle cx="200" cy="252" r="1.5"/><circle cx="210" cy="250" r="1.2"/></g>
<path d="M183 214 Q200 186 217 214" fill="none" stroke="url(#bdMet)" stroke-width="2.4"/>
<circle cx="200" cy="198.5" r="3.2" fill="none" stroke="url(#bdMet)" stroke-width="1.8"/>
<path d="M181.5 214 L218.5 214 L214.5 247 Q200 251 185.5 247 Z" fill="url(#bdMad)"/>
<path d="M188 214.6 L189.6 248.6 M194 214.8 L194.8 249.6 M200 215 L200 250 M206 214.8 L205.2 249.6 M212 214.6 L210.4 248.6" stroke="#140b06" stroke-opacity=".7" stroke-width=".9"/>
<path d="M191 215 L192.2 249 M203 215 L202.6 249.8" stroke="#c48b52" stroke-opacity=".35" stroke-width=".8"/>
<ellipse cx="200" cy="214" rx="18.5" ry="4.2" fill="url(#bdBoca)" stroke="url(#bdMet)" stroke-width="1.8"/><ellipse class="boca-luz" cx="200" cy="214" rx="16.5" ry="3.4" fill="var(--rc,#ffd36b)"/><ellipse class="boca-agua" cx="200" cy="214.4" rx="16" ry="3.2" fill="#2b6fa8"/>
<path d="M182.6 222 Q200 226.4 217.4 222 L217 225.6 Q200 230 183 225.6 Z" fill="url(#bdMet)"/>
<path d="M184.5 238.5 Q200 242.6 215.5 238.5 L215.1 242 Q200 246.2 184.9 242 Z" fill="url(#bdMet)"/>
<g fill="#fff" fill-opacity=".85"><circle cx="187" cy="224.6" r=".9"/><circle cx="200" cy="226.8" r=".9"/><circle cx="213" cy="224.6" r=".9"/><circle cx="188.5" cy="241" r=".9"/><circle cx="200" cy="243" r=".9"/><circle cx="211.5" cy="241" r=".9"/></g>
<path d="M181.8 214 L183.2 214 L182.9 221" stroke="url(#bdMet)" stroke-width="1.4"/><path d="M218.2 214 L216.8 214 L217.1 221" stroke="url(#bdMet)" stroke-width="1.4"/>
<path d="M196 230 l4 -3 4 3 -4 3z" fill="var(--carmim)" stroke="url(#bdMet)" stroke-width=".8"/>
</g></g></svg>
    <div class="garganta"></div><div class="luz-fundo"></div><div class="sobe" id="sobe"></div></div>
  <div class="manivela">
    <div class="mostrador" id="most"><svg viewBox="0 0 150 150" aria-hidden="true" id="mostSvg"></svg><div class="leit"><b id="acertos">0/5</b><small>acertos</small></div></div>
    <ol class="rodadas" aria-hidden="true">${'<li></li>'.repeat(5)}</ol>
    <button class="bt sim" id="girar"><span>Girar a manivela</span></button>
    <p class="dica" id="dica" aria-live="polite">Toque quando o ponteiro passar pelo dourado.</p>
  </div>
</div>
<section class="giros sis-janela cascata" aria-labelledby="gT"><span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span>
  <header class="cab"><span class="ex" aria-hidden="true"><svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="prMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1,#f4fdff)"/><stop offset=".4" stop-color="var(--m2,#9be6ff)"/><stop offset=".75" stop-color="var(--m3,#3f8cc0)"/><stop offset="1" stop-color="var(--m1,#f4fdff)"/></linearGradient></defs><path d="M9 5.5h14" stroke="#06101f" stroke-width="3.4" stroke-linecap="round"/><path d="M9 5.5h14" stroke="url(#prMet)" stroke-width="1.8" stroke-linecap="round"/><path d="M16 5.5v6" stroke="url(#prMet)" stroke-width="1.3" stroke-dasharray="1.6 1.2"/><circle cx="16" cy="12.4" r="1.6" fill="none" stroke="url(#prMet)" stroke-width="1.1"/><path d="M16 13.6c-3.6 2.4-6 5.2-6 8.4a6 6 0 0 0 4 5.6L16 30.4l2-2.8a6 6 0 0 0 4-5.6c0-3.2-2.4-6-6-8.4z" fill="#06101f"/><path d="M16 14.8c-3 2.2-5 4.6-5 7.2a5 5 0 0 0 3.4 4.8L16 29l1.6-2.2A5 5 0 0 0 21 22c0-2.6-2-5-5-7.2z" fill="url(#prMet)"/><path d="M16 18.6l2.6 3.4L16 25.4 13.4 22z" fill="var(--carmim)"/><path d="M16 18.6L13.4 22H16z" fill="#ff8aa0"/><path d="M12.4 21.2c.4-1.8 1.6-3.2 3-4.4" stroke="#fff" stroke-opacity=".8" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M6.6 5.5l-1.8-1.6M25.4 5.5l1.8-1.6M6.6 5.5l-1.8 1.6M25.4 5.5l1.8 1.6" stroke="url(#prMet)" stroke-width="1" stroke-linecap="round"/></svg></span><h2 id="gT">Sonda</h2><span class="num">Prof. 7</span></header>
  <div class="corpo">
  <div class="grande"><b id="nGiros">${EST.giros}</b><span>giros grátis hoje</span></div>
  <p class="regra"><i class="lz" aria-hidden="true"></i>O balde desce quando a manivela para. Errar não custa nada, só deixa o fundo mais sujo.</p>
  <h2 class="filete-t">Do fundo, antes</h2><ul class="historico" id="hist"></ul>
  <button class="recarga" id="recarga" hidden>Recarregar giros (só na prova)</button></div></section>`;
      const most = el.querySelector('#mostSvg'), mostEl = el.querySelector('#most'), btn = el.querySelector('#girar'), dica = el.querySelector('#dica'), abismo = el.querySelector('#abismo');
      const calmo = () => SIS.calmo.matches;
      let pausa = false, tmBrilho = null, fase = 'pronto', acertos = 0, rodada = 0, t0 = 0, centro = 0, raf = 0, vivo = true, veuPoco = null, fechando = false;
      const T = new Set(), depois = (f, ms) => { const id = setTimeout(() => { T.delete(id); if (vivo) f() }, ms); T.add(id); return id };
      let pular = null; // durante a descida, tocar de novo (depois de 600 ms) pula a espera
      const jan = r => M.janelas[r] * (calmo() ? 1.5 : 1), per = r => M.periodos[r] * (calmo() ? 1.8 : 1);
      const angEm = ts => { let fr = ((ts - t0) / per(rodada)) % 1; if (calmo()) fr = Math.floor(fr * 16) / 16; return fr * Math.PI * 2 };
      const pintaHist = () => el.querySelector('#hist').innerHTML = historico.slice(0, 4).map(h => `<li class="${h[2] ? 'bom' : ''}"><span>${h[0]}</span><span>${h[1]}</span></li>`).join('');
      const pintaRodadas = () => el.querySelectorAll('.rodadas li').forEach((li, i) => { li.classList.toggle('agora', i === rodada && fase === 'girando'); if (fase === 'pronto') delete li.dataset.r });
      const pintaGiros = () => { el.querySelector('#nGiros').textContent = EST.giros; el.querySelector('#recarga').hidden = EST.giros > 0; if (fase === 'pronto') { const sem = EST.giros <= 0; btn.toggleAttribute('aria-disabled', sem); if (sem) btn.setAttribute('aria-disabled', 'true'); btn.querySelector('span').textContent = sem ? 'Sem giros hoje' : 'Girar a manivela' } };
      pintaHist(); pintaGiros();
      function novaRodada() { mostEl.classList.remove('acertou', 'errou'); centro = Math.random() * Math.PI * 2; most.innerHTML = mostradorSvg(jan(rodada), centro); t0 = performance.now(); pintaRodadas() }
      function laco(t) { if (fase !== 'girando' || !vivo) return; if (pausa) { raf = requestAnimationFrame(laco); return } const p = most.querySelector('.ponteiro'); if (p) p.setAttribute('transform', `rotate(${angEm(t) * 180 / Math.PI} 75 75)`); raf = requestAnimationFrame(laco) }
      most.innerHTML = mostradorSvg(M.janelas[0], -Math.PI / 2);
      let iniciouEm = 0;
      function comeca() {
        if (EST.giros <= 0) { SOM.tocar('erro'); dica.textContent = ''; requestAnimationFrame(() => { dica.textContent = 'Os giros de hoje acabaram. Amanhã tem mais.' }); btn.classList.remove('treme'); void btn.offsetWidth; btn.classList.add('treme'); return }
        fase = 'girando'; acertos = 0; rodada = 0; el.querySelectorAll('.rodadas li').forEach(li => delete li.dataset.r); el.querySelector('#acertos').textContent = '0/5'; btn.querySelector('span').textContent = 'Agora!';
        dica.textContent = 'Toque quando o ponteiro passar pelo dourado.'; SOM.tocar('toque'); novaRodada(); iniciouEm = performance.now(); raf = requestAnimationFrame(laco);
      }
      function bate(ts) {
        if (rodada === 0 && performance.now() - iniciouEm < 250) return;
        const a = angEm(ts), d = Math.abs(((a - centro) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI), ok = d <= jan(rodada) * Math.PI;
        if (ok) { acertos++; SOM.tocar('acerto', .7, 1 + acertos * .06); const r = mostEl.getBoundingClientRect(); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 16) } else SOM.tocar('erro', .6);
        mostEl.classList.remove('acertou', 'errou'); void mostEl.offsetWidth; mostEl.classList.add(ok ? 'acertou' : 'errou'); clearTimeout(tmBrilho); tmBrilho = depois(() => mostEl.classList.remove('acertou', 'errou'), 300);
        el.querySelector('#acertos').textContent = acertos + '/5'; dica.textContent = ok ? `Acerto. ${acertos} de 5.` : `Passou. ${acertos} de 5.`;
        el.querySelectorAll('.rodadas li')[rodada].dataset.r = ok ? 'sim' : 'nao';
        rodada++;
        if (rodada >= M.max) { fase = 'descendo'; cancelAnimationFrame(raf); pintaRodadas(); desce() } else { pausa = true; depois(() => { pausa = false; novaRodada() }, 240) }
      }
      // o toque conta na hora em que o dedo encosta (não quando solta)
      btn.addEventListener('pointerdown', e => { if (fase === 'girando' && !pausa) { e.preventDefault(); bate(e.timeStamp) } else if (fase === 'descendo') pular && pular() });
      abismo.addEventListener('pointerdown', () => pular && pular()); btn.parentElement.addEventListener('keydown', e => { if (fase === 'descendo' && (e.key === 'Enter' || e.key === ' ')) pular && pular() });
      btn.addEventListener('keydown', e => { if (fase === 'descendo' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); pular && pular(); return } if (fase === 'girando' && !pausa && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) bate(e.timeStamp) } });
      btn.addEventListener('click', () => { if (fase === 'pronto') comeca() });
      el.querySelector('#recarga').onclick = () => { EST.giros = 3; pintaGiros(); SOM.tocar('confirma'); dica.textContent = 'Três giros de volta (só nesta prova).'; btn.focus() };
      function sorteia() { const pesos = CAT.map(c => c.id === 'lixo' ? Math.max(4, c.peso * (1 - M.reducao * acertos * 1.6)) : c.peso), tot = pesos.reduce((a, b) => a + b, 0); let x = Math.random() * tot; for (let i = 0; i < CAT.length; i++) { x -= pesos[i]; if (x <= 0) return CAT[i] } return CAT[0] }
      function desce() {
        // o giro é gasto e o prêmio decidido já aqui: trocar de tela no meio não perde nada
        const c = sorteia(), lixo = c.id === 'lixo' ? LIXO[Math.floor(Math.random() * LIXO.length)] : null, qtd = c.id === 'fragmento' ? 3 : 1;
        const titulo = lixo ? lixo[0] : c.nome + (qtd > 1 ? ' ×' + qtd : '');
        EST.giros = Math.max(0, EST.giros - 1); SIS.marca && SIS.marca('poco'); if (c.id === 'fragmento') EST.fragmentos += qtd; historico.unshift([titulo, 'agora', lixo ? 0 : 1]);
        btn.querySelector('span').textContent = 'Descendo…'; depois(() => { if (fase === 'descendo') btn.querySelector('span').textContent = 'Puxar o balde' }, 600); dica.textContent = `${acertos} de 5. O balde desce.`;
        SOM.tocar('desce'); abismo.classList.remove('subindo', 'lixo', 'raro'); abismo.style.setProperty('--rc', c.rc ? SIS.cor(c.rc) : 'var(--ouro)'); abismo.classList.toggle('lixo', !!lixo); abismo.classList.add('desce');
        const anis = abismo.getAnimations({ subtree: true }).filter(a => a.animationName === 'anel'); if (!calmo()) anis.forEach(a => a.updatePlaybackRate(9));
        const sobe = el.querySelector('#sobe');
        SIS.pendente = () => SIS.toast(`Do fundo do Poço: <strong>${titulo}</strong>`);
        const t0 = performance.now(); let feito = false, tocou = false;
        // 1) o balde chega na água: respingo e o selo pisca
        const toca = () => { if (tocou || !vivo) return; tocou = true; abismo.classList.add('toca'); SOM.tocar('toque', .5, .7); depois(() => abismo.classList.remove('toca'), 800) };
        const idToca = depois(toca, calmo() ? 150 : 1100);
        // 2) sobe devagar, com o prêmio dentro (luz na cor da raridade) ou pingando, se for lixo
        const sobeJa = () => {
          if (feito) return; feito = true; pular = null; clearTimeout(idDesce); clearTimeout(idToca); toca();
          anis.forEach(a => a.updatePlaybackRate(1)); abismo.classList.remove('desce'); abismo.classList.add('subindo');
          if (!lixo) SOM.tocar('sobe', .5);
          btn.querySelector('span').textContent = 'Subindo…';
          // 3) no alto, o prêmio sai da boca do balde
          depois(() => {
            if (!vivo) return;
            if (c.img) {
              const b = el.querySelector('.corda .balde').getBoundingClientRect(), a = abismo.getBoundingClientRect();
              sobe.style.setProperty('--rc', SIS.cor(c.rc)); sobe.style.left = (b.left + b.width / 2 - a.left) + 'px'; sobe.style.top = (b.top + b.height * .12 - a.top) + 'px';
              sobe.innerHTML = `<img src="${c.img}" alt="">`; sobe.classList.remove('vem'); void sobe.offsetWidth; sobe.classList.add('vem');
              SOM.tocar(c.id === 'essencia' || c.id === 'fragmento' ? 'raro' : 'salto', .8);
            }
            depois(() => { abismo.classList.remove('subindo'); SIS.pendente = null; mostra(c, lixo, titulo) }, c.img && !calmo() ? 750 : 200);
          }, calmo() ? 150 : 1300);
        };
        const idDesce = depois(sobeJa, calmo() ? 450 : 1500);
        pular = () => { if (performance.now() - t0 > 600) sobeJa() };
        dica.textContent = `${acertos} de 5. O balde desce. Toque ou aperte Enter para puxar.`;
      }
      function mostra(c, lixo, titulo) {
        pintaGiros(); pintaHist();
        el.querySelectorAll('.fundo-lista li').forEach(li => li.classList.toggle('saiu', li.dataset.c === c.id));
        const v = document.createElement('div'); v.className = 'veu'; veuPoco = v; fechando = false;
        v.innerHTML = `<section class="jan aviso resultado sis-janela" role="alertdialog" aria-modal="true" aria-labelledby="pT" aria-describedby="pD" style="--rc:${c.rc ? SIS.cor(c.rc) : 'var(--texto3)'}" hidden><span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span>
<header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Do fundo do Poço<span class="num">${acertos}/5</span></header>
<div class="corpo">${c.img ? `<img class="item" src="${c.img}" alt="">` : PEDRA.replace('class="vazio"', 'class="item"')}<div class="cat">${c.id === 'lixo' ? 'Nada de valor' : c.id === 'fragmento' || c.id === 'essencia' ? 'Raro' : 'Achado'}</div><h2 id="pT">${titulo}</h2><p id="pD">${lixo ? lixo[1] : 'Foi para o inventário.'}</p>
<div class="botoes"><button class="bt sim" id="pOk"><span>${lixo ? 'Jogar fora' : 'Guardar'}</span></button></div></div></section>`;
        document.body.append(v); const j = v.querySelector('.jan'); el.querySelector('#sobe').classList.remove('vem'); SIS.abrir(j, lixo ? 'toque' : 'premio', false); const abertoEm = performance.now(), cedo = () => performance.now() - abertoEm < 450;
        depois(() => v.isConnected && v.querySelector('#pOk').focus({ preventScroll: true }), 450); j.tabIndex = -1; j.focus({ preventScroll: true });
        if (!lixo) depois(() => { SIS.estoura(innerWidth / 2, innerHeight / 2 - 40, 60, c.rc ? SIS.cor(c.rc) : undefined) }, 380);
        const fecha = () => { if (fechando) return; fechando = true; SIS.fechar(j, () => { v.remove(); veuPoco = null; if (!vivo) return; el.querySelector('#sobe').classList.remove('vem'); fase = 'pronto'; rodada = 0; pintaRodadas(); btn.removeAttribute('aria-disabled'); btn.querySelector('span').textContent = 'Girar a manivela'; pintaGiros(); dica.textContent = EST.giros ? 'Toque quando o ponteiro passar pelo dourado.' : 'Os giros de hoje acabaram. Amanhã tem mais.'; btn.focus({ preventScroll: true }) }) };
        v.querySelector('#pOk').onclick = () => { if (cedo()) return; SOM.tocar(lixo ? 'toque' : 'confirma'); fecha() };
        v.addEventListener('click', e => { if (e.target === v && !cedo()) fecha() });
        v.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || cedo())) { e.preventDefault(); return } if (e.key === 'Escape') { e.preventDefault(); if (!cedo()) fecha() } if (e.key === 'Tab') { e.preventDefault(); v.querySelector('#pOk').focus() } });
      }
      const PG = SIS.paginas(el, [[el.querySelector('.poco-centro'), 'Poço', { ordem: 0 }], [el.querySelector('.giros'), 'Sonda', { ordem: 1 }], [el.querySelector('.fundo-lista'), 'O fundo', { ordem: 2 }]]);
      return () => { PG.solta(); vivo = false; T.forEach(clearTimeout); cancelAnimationFrame(raf); veuPoco?.remove(); if (SIS.pendente) { SIS.pendente(); SIS.pendente = null } };
    }
  };
})();

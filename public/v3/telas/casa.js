/* Casa · a planta. Entrar abre a cena em pixel por cima (quarto/cena.js); a oficina também abre direto daqui (oficina.js). */
(function () {
  const { SOM } = SIS;
  const COM = {
    sala: { k: 'Térreo', n: 'A sala', r: [44, 254, 336, 146], d: 'M44 254H380V400H44Z', vai: [['relogio', 'Relógio', 'Sobre a lareira', [195, 316, 42, 32]], ['janela', 'Janela', 'A lua', [111, 293, 40, 31]], ['xadrez', 'Xadrez', 'O tabuleiro', [109, 360, 52, 40]]] },
    oficina: { k: 'Térreo', n: 'A oficina', r: [386, 254, 214, 146], d: 'M386 254H600V400H386Z', leva: [['confeccao', 'Confecção', 'A mesa', [462, 358, 62, 42]], ['pacotes', 'Pacotes', 'O baú', [411, 376, 35, 27]], ['livro', 'Receitas', 'O livro no atril', [519, 330, 46, 35]], ['historico', 'Histórico', 'O gaveteiro', [557, 312, 46, 35]]] },
    quarto: { k: 'Andar de cima', n: 'O seu quarto', r: [44, 120, 336, 126], d: 'M44 246V194L115.7 120H308.3L380 194V246Z', vai: [['espelho', 'Espelho', 'A penteadeira', [229, 176, 58, 44]], ['guarda', 'Armário', 'As roupas', [278, 168, 57, 43]], ['janela', 'Janela', 'A lua', [182, 165, 60, 46]]] },
  };
  // onde o jogador estava por último na Casa (gravado pela cena); é ali que fica o "VOCÊ"
  let ONDE = 'sala'; const acha = () => { try { const v = localStorage.getItem('v3t-comodo'); if (v in COM) ONDE = v } catch {} };
  const MARCA = { quarto: [212, 246, 219], sala: [331, 400, 369], oficina: [449, 400, 366] };
  let sel = 'sala', vinha = null; const visita = id => id === 'sala' && PONTE.d.galo;

  // a prancha: três pesos de traço (corte grosso, objeto médio, detalhe fino); a luz vem do alto, à esquerda, e a sombra cai a 45 graus.
  // a ordem dos móveis é a das cenas em pixel (quarto/comodos.js)
  const N = v => +v.toFixed(1);
  const p = (c, d, x = '') => `<path class="${c}" d="${d}"${x}/>`;
  // um volume: a sombra que ele joga na parede (a própria silhueta, deslocada), o corpo e o que vai por cima
  const vol = (sil, det = '', k = 5) => p('sj', sil, ` transform="translate(${k} ${k})"`) + p('o', sil) + det;
  const cada = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const vela = (x, y, h) => p('o', `M${x - 1.3} ${y}V${y - h}H${x + 1.3}V${y}Z`) + p('chama', `M${x} ${y - h - 6}q2.6 3.6 0 5q-2.6 -1.4 0 -5z`);

  function lados(cx, cy, s, dx, ter) {   // uma água do telhado: telha sobre telha, ripa e caibro, com o beiral
    const k = 1.032, m = Math.hypot(1, k), ux = s / m, uy = k / m, nx = s * uy, ny = -1 / m, L = dx * m, q = Math.round(L / 7.4), at = (t, o) => `${N(cx + ux * t + nx * o)} ${N(cy + uy * t + ny * o)}`;
    let tel = 'M' + at(0, .6), f = '';
    for (let i = 0; i < q; i++) { const a = L * i / q, b = L * (i + 1) / q; tel += `L${at(b, 3.1)}L${at(b, .8)}`; f += `M${at(b - 1.6, 1)}L${at(b - 1.6, 2.6)}` }
    tel += `L${at(L, -2.6)}L${at(0, -2.6)}Z`;
    let cai = `M${at(0, -2.6)}L${at(L, -2.6)}L${at(L - 2, -6)}Q${at(L - 6, -7)} ${at(L - 9, -10.6)}L${at(0, -10.6)}Z`;
    let terca = ''; for (const t of ter) { const c = L * t; terca += `M${at(c - 3.6, -10.6)}L${at(c + 3.6, -10.6)}L${at(c + 3.6, -16)}L${at(c - 3.6, -16)}Z` }
    return p('o', cai) + p('sd', `M${at(0, -7.8)}L${at(L - 10, -7.8)}L${at(L - 9, -10.6)}L${at(0, -10.6)}Z`) + p('f', cada(5, i => `M${at(L * (.05 + i * .19), -4.4)}L${at(L * (.17 + i * .19), -4.4)}M${at(L * (.12 + i * .17), -6.2)}L${at(L * (.2 + i * .17), -6.2)}`)) + p('corte hc', terca, ' style="stroke-width:1.1"') + p('tel', tel) + p('f', f);
  }
  function livros(x, y, lista) { let d = '', c = ''; for (const [w, h, t] of lista) { const b = `M${N(x)} ${y}l${t || 0} ${-h}h${w}l${-(t || 0)} ${h}z`; d += b; c += `M${N(x + (t || 0) * .75)} ${N(y - h * .75)}h${w}M${N(x + (t || 0) * .25)} ${N(y - h * .25)}h${w}`; x += w + (t ? Math.abs(t) * .5 : 0) + .15 } return p('o m', d) + p('f', c) }

  function sala() {
    let s = p('parede-i', 'M44 254H326V246H372V254H380V400H44Z') + p('sj', 'M44 254H326V246H334L342 254H380V261H51V400H44Z') + p('f', 'M44 355H380M44 357.5H380M44 395.5H380') + p('f leve', cada(48, i => `M${44 + i * 7} 357.5V395.5`));
    // a porta da rua: pilastras, bandeira em leque, duas folhas com almofadas góticas
    s += vol('M50 400V331H48V327H50.5V325.5a2.3 2.3 0 1 1 3 0Q57 311.5 72 311Q87 311.5 90.5 325.5a2.3 2.3 0 1 1 3 0V327H96V331H94V400Z',
      p('f leve', 'M61 343V364M67 343V364M77 343V364M83 343V364M61.5 372V394M64 369V394M66.5 372V394M77.5 372V394M80 369V394M82.5 372V394M52 334V398M92.7 334V398') + p('sd', 'M53 333H55.5V400H53ZM91.5 333H94V400H91.5Z') + p('n', 'M57 330Q59 315.5 72 315Q85 315.5 87 330Z') + p('luz', 'M72 330L62.5 319.5M72 330L72 315M72 330L81.5 319.5M65.5 330a6.5 6.5 0 0 1 13 0')
      + p('m', 'M55.5 333H88.5V400M55.5 333V400M72 333V400') + p('f', 'M48 329H96')
      + p('f', 'M58.5 364V349Q58.5 341 64 337.5Q69.5 341 69.5 349V364ZM58.5 369H69.5V394H58.5ZM74.5 364V349Q74.5 341 80 337.5Q85.5 341 85.5 349V364ZM74.5 369H85.5V394H74.5ZM64 340V364M80 340V364')
      + p('sd', 'M58.5 349Q58.5 341 64 337.5L64 340Q61 343 61 349V364H58.5ZM74.5 349Q74.5 341 80 337.5V340Q77 343 77 349V364H74.5ZM58.5 369H69.5V371.5H61V394H58.5ZM74.5 369H85.5V371.5H77V394H74.5Z')
      + p('tinta', 'M69.6 366.5h1.2v6h-1.2zM73.2 366.5h1.2v6h-1.2z'));
    // porta-guarda-chuva
    s += p('m', 'M102 384L100 367Q99.5 362.5 102.5 362.5Q105 362.5 104.8 365.5M104 384L107.5 368') + p('o', 'M108 368a1.7 1.7 0 1 1 .1 0z') + vol('M98.5 382H109.5L108.5 400H99.5Z', p('f', 'M98.7 385.5H109.3M99.3 396H108.7') + p('sd', 'M105.5 382H109.5L108.5 400H105.5Z'), 3);
    // a janela gótica, com a lua
    s += vol('M116 350V314Q116 300.5 131 293Q146 300.5 146 314V350H149V354.5H113V350Z', p('n', 'M119.5 349V315Q119.5 303.5 131 297Q142.5 303.5 142.5 315V349Z') + p('lua', 'M140 324a3.7 3.7 0 1 1 -4.5 -4.7a3.1 3.1 0 0 0 4.5 4.7z')
      + p('grade2', 'M131 317V349M119.5 319Q120 311 125.3 307.5Q130.5 311 131 319Q131.5 311 136.7 307.5Q142 311 142.5 319M119.5 328.5H142.5M119.5 338.8H142.5') + p('grade2', 'M131 301.3a2.3 2.3 0 1 1 0 4.6a2.3 2.3 0 1 1 0 -4.6') + p('f', 'M116 350H146') + p('sd', 'M142.5 315V349H146V314Q146 306 141 300.5L139.5 302.5Q142.5 308 142.5 315Z'));
    // xadrez: duas cadeiras e a mesa de pé torneado
    const cad = 'M110 400L111 366Q111 361 113.5 361Q115.5 361 115.7 366L116 383H126V387.5H125L126 400H123.5L122.5 388H115L113.5 400Z', dc = p('f', 'M113.3 365V383M116 385H126') + p('sd', 'M116 383.5H126V387.5H116Z');
    s += vol(cad, dc, 3) + `<g transform="translate(270 0) scale(-1 1)">${p('o', cad) + dc}</g>`;
    s += vol('M120 376H150V379.5H147V381.5H137.5Q138.5 386 136.5 390L145 397V400H142L135 395.5L128 400H125V397L133.5 390Q131.5 386 132.5 381.5H123V379.5H120Z', p('sd', 'M135.5 381.5H137.5Q138.5 386 136.5 390L145 397V400L135.5 393ZM123 379.5H147V381.5H123Z'), 3);
    const peca = (x, h, c) => p(c, `M${x - 1.7} 376L${x - 1} 374L${x - .7} ${376 - h + 2.2}a1.3 1.3 0 1 1 1.4 0L${x + 1} 374L${x + 1.7} 376Z`);
    s += peca(124.5, 6, 'tinta') + peca(128.5, 9, 'tinta') + peca(133, 5.5, 'tinta') + peca(137.5, 5.5, 'o m') + peca(141.5, 9.5, 'o m') + peca(145.5, 6, 'o m');
    // candelabro de pé
    s += vol('M160 400Q167 397.5 168 391V364Q160 364 160 355H158V353H164V355H162Q162 361.5 168 361.5V350H166V348H172V350H170V361.5Q176 361.5 176 355H174V353H180V355H178Q178 364 170 364V391Q171 397.5 178 400H174L169 395.5L164 400Z', '', 3) + vela(161, 353, 7) + vela(169, 348, 8) + vela(177, 353, 7);
    // a lareira: cornija, pilastras, arco de aduelas, o fogo; em cima, o relógio, as velas e o retrato oval
    s += vol('M187 340V343H183V346H186V394H183.5V400H248.5V394H246V346H249V343H245V340Z', '', 6);
    s += p('o', 'M186 346H246V394H248.5V400H183.5V394H186Z') + p('o', 'M181 339.5H251V343L248 346.5H184L181 343Z') + p('f', 'M182.5 341.5H249.5M197 350V394M235 350V394M186 394H200M232 394H246M200 349.5H232V356H200Z')
      + p('f', 'M204 351.5H228V354H204ZM183.5 397H197M235 397H248.5M214 361.5L213 365.5') + p('f', 'M189 352V392M191.5 352V392M194 352V392M238 352V392M240.5 352V392M243 352V392') + p('sd', 'M186 346.5H246V349H186ZM243 349H246V394H243ZM194.5 349H197V394H194.5ZM246 394H248.5V400H246Z')
      + p('o', 'M197 400V374Q198 360 216 359Q234 360 235 374V400H230V376Q229 365.5 216 365Q203 365.5 202 376V400Z') + p('f', 'M202 374L197 372.5M203.7 369.5L199 366M208 366.5L205 361.5M224 366.5L227 361.5M228.3 369.5L233 366M230 374L235 372.5M197 384H202M197 392H202M230 384H235M230 392H235') + p('o', 'M213.5 365.5L212.5 357.5H219.5L218.5 365.5Z')
      + p('n', 'M202 400V376Q203 365.5 216 365Q229 365.5 230 376V400Z') + p('fogo', 'M216 394C208 394 206.5 387 210.5 381.5C211 385 213 385 212.5 379C212.3 375.5 214.5 373 216.5 371C216.5 376 220 377.5 220 382C221.5 381.5 221.8 380 221.7 378.5C226 384.5 225 394 216 394Z') + p('miolo', 'M216 393.5C212 393.5 211.5 389 214 386C214.5 388 216 387 216 383.5C219.5 386.5 220.5 393.5 216 393.5Z') + p('luz', 'M205.5 395H226.5M207.5 395V390.5M224.5 395V390.5M208 398.5V395M224 398.5V395');
    s += vol('M205 339.5V336H208V328Q208 325 211 323.5Q216 317 221 323.5Q224 325 224 328V336H227V339.5Z', p('n', 'M216 325a4.9 4.9 0 1 1 0 9.8a4.9 4.9 0 1 1 0 -9.8z') + p('luz', 'M216 330V326.5M216 330L218.5 331.5') + p('f', 'M207 337.5H225') + p('sd', 'M221.7 327H224V336H221.7Z'), 3);
    s += vela(191, 339.5, 9) + vela(241, 339.5, 9) + p('o', 'M187.5 339.5Q191 337 194.5 339.5ZM237.5 339.5Q241 337 244.5 339.5Z');
    s += vol('M216 263.5Q218 267 221 268Q232.5 272 232.5 290Q232.5 309 219 312Q216 316 213 312Q199.5 309 199.5 290Q199.5 272 211 268Q214 267 216 263.5Z', p('o m', 'M216 272Q228 273 228 290Q228 307 216 308Q204 307 204 290Q204 273 216 272Z') + p('sx', 'M216 272Q228 273 228 290Q228 307 216 308Q204 307 204 290Q204 273 216 272Z') + p('rosto', 'M206 305Q206.5 298.5 212.5 296.5L215.5 295V291.5Q212.3 290 211.5 286.5L210.6 285.8L211.5 283.3Q212 279 216.5 279Q221 279.5 221 285Q221 289.5 219 292V295.5L221.5 297Q225.5 299 226 304Q221.5 307.9 216 308Q210 307.9 206 305Z') + p('n', 'M211.5 282Q212.5 276.5 217 276.5Q219 274 221.5 275.5Q224.5 277.5 223 280.5Q224 284 221.5 288.5Q221.5 284.5 219 283.5Q217.5 280.5 214 281.5ZM206 305Q206.5 298.5 212.5 296.5Q214 301 218 301Q221 300 221.5 297Q225.5 299 226 304Q221.5 307.9 216 308Q210 307.9 206 305Z') + p('luz', 'M213.5 301.5L215 307M218.5 302.5L218 307.5M209.5 300L210.5 306.5M222.5 299.5L222 306') + p('f', 'M201.6 283Q200.6 290 201.6 298M230.4 283Q231.4 290 230.4 298M211 270Q216 267 221 270M213 310Q216 312.5 219 310') + p('sd', 'M228 290Q228 307 216 308V311.5Q232.5 309 232.5 290Q232.5 280 229 273.5L226 276.5Q228 282 228 290Z'), 4);
    // mesinha de pé central com o castiçal
    s += vol('M253 372H273V375H266Q265 379 264.5 383L265 391Q270 393 272 400H269L263 395L257 400H254Q256 393 261 391L261.5 383Q261 379 260 375H253Z', p('sd', 'M263.5 375H266Q265 379 264.5 383L265 391Q270 393 272 400H269L263.5 394.5Z'), 3) + p('m', 'M263 372V359M257 364Q257 367.5 263 367.5Q269 367.5 269 364') + vela(257, 364, 5) + vela(263, 360, 6) + vela(269, 364, 5);
    // escada: espelhos e pisos, a longarina, o vão forrado de tábuas e a passagem embaixo
    let deg = 'M272 400', bal = ''; const px = i => N(272 + i * 7.1), py = i => N(400 - (i + 1) * 11);
    for (let i = 0; i < 14; i++) { deg += `V${py(i)}H${px(i + 1)}`; if (i > 3) bal += `M${N(px(i) + 2)} ${py(i)}V${N(py(i) - 30 - 2.8)}M${N(px(i) + 5.5)} ${py(i)}V${N(py(i) - 30 - 8.5)}` }
    s += p('o', 'M282 400L371.5 262H380V400Z') + p('f leve', cada(13, i => { const x = 289 + i * 7; return `M${x} 400V${N(400 - (x - 282) * 1.542)}` })) + p('sd', 'M282 400L371.5 262H380L289 400Z');
    s += p('o', deg + 'V262L282 400Z') + p('f', cada(11, i => `M${N(px(i + 3) + 1)} ${N(py(i + 3) + 2)}V${N(py(i + 3) + 10)}`)) + p('sd', 'M371.4 254V262L282 400H277L371.4 254.5Z');
    s += p('m', bal) + p('o', 'M303 322L371.5 216V211L303 317Z') + p('o', 'M299 362V320H297.5V317H300a3.2 3.2 0 1 1 3.5 0H306V320H304.5V356Z') + p('sd', 'M302.5 320H304.5V356L302.5 358Z');
    s += p('o', 'M348 400V356Q348 339 363 339Q378 339 378 356V400Z') + p('n', 'M351 400V357Q351 342.5 363 342.5Q375 342.5 375 357V400Z') + p('f', 'M349 350L352 352.5M354 342.5L356 345.5M363 339V342.5M372 342.5L370 345.5M377 350L374 352.5') + p('luz', 'M363 342.5V351M360.5 356.5V352.5L363 350.5L365.5 352.5V356.5ZM351 392L356 384H375M359 384V373H372V384M361 373V368.5H364V373M366.5 373V367H369.5V373');
    // sofá
    s += vol('M270 395V379Q269.5 373.5 274 373Q273.5 365 281 364.5Q289 364 292.5 360Q298 353.5 303.5 360Q307 364 315 364.5Q322.5 365 322 373Q326.5 373.5 326 379V395H324.5Q324 397.5 326 400H321.5Q320 397.5 320 395H276Q276 397.5 274.5 400H270Q272 397.5 271.5 395Z',
      p('m', 'M276 384V376Q276 368 282 367.5Q291 367 298 361.5Q305 367 314 367.5Q320 368 320 376V384M276 384H320V391H276ZM298 384V391') + p('f', 'M282 370L290 378L298 368L306 378L314 370M282 382L290 378L298 384L306 378L314 382M271 380Q274 376 276 380M325 380Q322 376 320 380M271 395H325') + p('tinta', 'M289.2 377.2h1.6v1.6h-1.6zM305.2 377.2h1.6v1.6h-1.6zM297.2 370.2h1.6v1.6h-1.6z') + p('sd', 'M314 368Q320 368 320 376V384H314ZM276 389H320V391H276ZM296 384H298V391H296ZM276 384H320V385.5H276ZM290 378L298 384L306 378L304 381.5L298 386L292 381.5ZM323 376Q326 376 326 379V395H323Z'), 4);
    return s;
  }

  function oficina() {
    let s = p('parede-i', 'M386 254H600V400H386Z') + p('f', 'M386 396H600') + p('sj', 'M386 259.5H600V266.5H393V400H386Z');
    // o madeiramento da parede dos fundos
    s += p('o m', 'M386 254H600V259.5H386ZM482 259.5H486.5V400H482ZM520 259.5H524.5V400H520ZM482 274L468 259.5H474L482 268ZM486.5 274L500 259.5H494.5L486.5 268ZM520 274L506.5 259.5H512L520 268ZM524.5 274L538 259.5H532.5L524.5 268Z') + p('sd', 'M386 257.7H600V259.5H386ZM485 259.5H486.5V400H485ZM523 259.5H524.5V400H523Z');
    // a passagem para a sala
    s += p('o', 'M388 400V358Q388 342 401.5 342Q415 342 415 358V400Z') + p('n', 'M391 400V359Q391 345.5 401.5 345.5Q412 345.5 412 359V400Z') + p('f', 'M389 353L392 355M393.5 345.5L395.5 348.5M401.5 342V345.5M409.5 345.5L407.5 348.5M414 353L411 355') + p('luz', 'M391 391L396 382H412M398 382V376Q398 373.5 400.5 373.5H408Q410 373.5 410 376V382M404 366.5V361H409V366.5Z');
    // frascos na prateleira
    s += vol('M417 341H439V343.5H435L432 349V343.5H424L421 349V343.5H417Z', '', 3) + p('o m', 'M420 330.5h2.4v3.5q3 1.2 3 4q0 3 -2.5 3h-3.4q-2.5 0 -2.5 -3q0 -2.8 3 -4zM427.5 327.5h2.4v4l2.3 9.5h-7zM434 330.5h2.4v3.5q2.6 1.2 2.6 4q0 3 -2 3h-3.6q-2 0 -2 -3q0 -2.8 2.6 -4z') + p('sd', 'M418 337.5H424.8V341H418ZM426 336.5H431L432.2 341H425.2ZM432.5 338H438.5V341H432.5Z') + p('tinta', 'M420 329h2.4v1.6H420zM427.5 326h2.4v1.6h-2.4zM434 329h2.4v1.6H434z');
    // a estante de livros
    s += vol('M441 400V315H439V311H441.5V308L443 304.5L444.5 308V311H474.5V308L476 304.5L477.5 308V311H480V315H478V400H474V397H445V400Z', p('n', 'M444.5 318H474.5V336H444.5ZM444.5 338.5H474.5V355H444.5ZM444.5 357.5H474.5V373H444.5Z')
      + livros(445.2, 336, [[3, 14], [2.5, 12], [3.2, 15], [2.2, 13], [3, 13, 3], [2.5, 14], [3.5, 12], [2.3, 15], [2.6, 13]]) + livros(445.2, 355, [[2.6, 13], [3.2, 14], [2.3, 12], [3, 13, 4], [2.6, 12, 3], [3, 13]]) + p('o m', 'M467 355v-2.5h7v2.5zM468 352.5v-2.5h5.5v2.5z') + livros(445.2, 373, [[3.2, 13], [2.4, 11], [3, 12]]) + p('o m', 'M455.5 373v-3h8v3zM456.5 370v-2.5h6.5v2.5z') + livros(464.5, 373, [[2.6, 12], [2.3, 13], [3, 11]])
      + p('f', 'M439 313H480M446 396V386Q449.5 379 453 386V396ZM456 396V386Q459.5 379 463 386V396ZM466 396V386Q469.5 379 473 386V396ZM444.5 376H474.5') + p('sd', 'M475 316H478V400H475ZM441 315H478V317H441Z'));
    // a janela e as ervas secando no varal
    s += vol('M490.5 322.5H516V356H518.5V360H488V356H490.5Z', p('n', 'M493.5 325.5H513V354H493.5Z') + p('lua', 'M510.5 334a3.2 3.2 0 1 1 -3.8 -4.2a2.7 2.7 0 0 0 3.8 4.2z') + p('luz', 'M493.5 350l3 -4l2.5 3l3 -5l3 4l3.5 -4l4.5 5') + p('grade2', 'M503.2 325.5V354M493.5 340H513') + p('sd', 'M513 324H516V356H513ZM490.5 356H516V357.5H490.5Z'), 4);
    s += p('m', 'M487 296.5H520') + cada(3, i => { const x = 493.5 + i * 10; return p('o m', `M${x} 296.5V301Q${x - 5} 306 ${x - 3.5} 313L${x - 1.5} 311L${x} 317L${x + 1.5} 311L${x + 3.5} 313Q${x + 5} 306 ${x} 301Z`) + p('f', `M${x} 301V315M${x} 306l-3 3M${x} 306l3 3M${x} 310l-2 2M${x} 310l2 2`) + p('sd', `M${x} 301Q${x + 5} 306 ${x + 3.5} 313L${x + 1.5} 311L${x} 317Z`) });
    // o atril com o Livro de Receitas aberto e a arandela
    s += vol('M530 356H554L553 394H556V400H528V394H531Z', p('n', 'M534.5 392V372Q538.2 364.5 542 372Q545.7 364.5 549.5 372V392Z') + p('grade2', 'M542 372V392M538.2 370V392M545.8 370V392') + p('f', 'M531 360H553M529 396.5H555') + p('sd', 'M551 356H554L553 394H551ZM553 394H556V400H553Z'))
      + p('o', 'M525 357L529 339H555L559 357V360H525Z') + p('o', 'M528 354L531.5 337.5Q537 334.5 542 338.5Q547 334.5 552.5 337.5L556 354Q548 351 542 355Q536 351 528 354Z') + p('f', 'M542 338.5V355M533 341Q537 339.5 540 341.5M532.3 344Q536.5 342.5 540 344.5M531.6 347Q536 345.5 540 347.5M544 341.5Q547 339.5 551 341M544 344.5Q547.5 342.5 551.7 344M544 347.5Q548 345.5 552.4 347') + p('sd', 'M542 338.5Q543.5 337 545 336.5V353.3Q543.5 353.8 542 355ZM525 357H559V360H525Z') + p('fita', 'M541.3 339H543V362L542.1 360.5L541.3 362Z');
    s += p('m', 'M542 322Q537.5 322 537.5 318') + vela(537.5, 317.5, 6.5) + p('o', 'M534.5 317.5H540.5L539 320H536ZM541.5 318.5H544V326H541.5Z');
    // o gaveteiro do histórico
    s += vol('M563 400V319H561V315H563V312.5L564.5 308.5L566 312.5V315L580 306.5L594 315V312.5L595.5 308.5L597 312.5V315H599V319H597V400H593Q592 396.5 588 396.5H572Q568 396.5 567 400Z', p('m', 'M561 315H599') + p('f', 'M565 322H595V392H565Z') + cada(15, i => { const x = 565.5 + (i % 3) * 10, y = 323 + (i / 3 | 0) * 13.8; return p('o m', `M${x} ${y}h9v12.3h-9z`) + p('sd', `M${x} ${N(y + 10.3)}h9v2h-9zM${x + 7.3} ${y}h1.7v12.3h-1.7z`) + p('tinta', `M${x + 4.5} ${N(y + 4.7)}a1.3 1.3 0 1 0 .1 0z`) }) + p('sd', 'M595 319H597V400H595Z') + p('f', 'M580 310L572 315H588Z'));
    // o baú dos pacotes
    s += vol('M417 400V387Q417 379.5 424 379.5H433Q440 379.5 440 387V400Z', p('m', 'M417 387.5H440') + p('f leve', 'M419.5 390.5H421M424 390.5H426.8M430.2 390.5H433M424 396.5H433M436 396.5H440M417 396.5H421M425 381.5H432') + p('o m', 'M421 380.2V400H424V379.5ZM433 379.5V400H436V380.2ZM426.8 385.5H430.2V391.5H426.8Z') + p('tinta', 'M428 387.5h1v2.5h-1z') + p('f', 'M417 393.5H421M424 393.5H433M436 393.5H440M424 383.5H433') + p('sd', 'M436 381Q440 382.5 440 387V400H437.5V387.5H436ZM417 387.5H440V389H417Z'), 3);
    // a mesa da Confecção, com as cartas, a vela e a pena
    s += vol('M461 372H523L527 377V380.5H523V398H525V400H514V398H516V386Q512 380.5 506 387Q500 380.5 494 387Q488 380.5 482 387Q476 380.5 472 386V398H474V400H463V398H465V380.5H457V377Z', p('m', 'M457 377H527M465 380.5H523') + p('f', 'M464 374.5H469M459 378.8H482M488 378.8H512M516 379.2H525') + p('sd', 'M465 380.5H523V382.5H465ZM520.5 380.5H523V398H520.5ZM469.5 383H472V398H469.5Z')
      + cada(5, i => p('carta', `M${473.5 + i * 8.3} 373l-.9 3.2h6l.5 -3.2z`)) + p('tinta', cada(5, i => `M${476.2 + i * 8.3} 373.6l1.2 .9l-1.2 .9l-1.2 -.9z`)), 4) + vela(469, 372, 7) + p('o m', 'M514 372v-3.5h4.5v3.5z') + p('m', 'M516.5 368.5Q518 361 523 357.5Q523.5 363 517.8 366');
    s += vol('M487 388.5H501V391H499.5L501.5 400H499L497 391H491L489 400H486.5L488.5 391H487Z', p('f', 'M490 396.5H498'), 2);
    // o caixote de cartões em branco
    s += p('o m', 'M584 388l1 -5h5.5l.500 5zM591 388l0 -6.5h5.5l0 6.5z') + vol('M582 387H600V400H582Z', p('f', 'M582 391.3H600M582 395.7H600') + p('m', 'M585 387V400M597 387V400') + p('sd', 'M597.5 387H600V400H597.5Z'), 0);
    return s;
  }

  function quarto() {
    let s = p('parede-i', COM.quarto.d) + p('sj', 'M44 194L115.7 120H308.3L315 127H119L51 197V246H44Z') + p('f', 'M44 214H380M44 216.5H380M44 242.5H380') + p('f leve', cada(48, i => `M${44 + i * 7} 216.5V242.5`));
    // o cano da chaminé passa por trás da parede: linha tracejada, como manda o desenho de arquitetura
    s += p('oculto', 'M163 120V206C163 232 196 224 207 246M175 120V203C175 222 214 218 226 246');
    // o esteio, com a mísula
    s += p('o', 'M146 120H153V246H146Z') + p('o', 'M143 120H156V125L153.5 131V137L149.5 142L145.5 137V131L143 125Z') + p('f', 'M143 125H156M145.5 131H153.5M148 146V170M149.6 152V196M148 180V214M149.8 204V240M147.7 222V244') + p('sd', 'M151 142H153V246H151ZM152 125H156L153.5 131V137L151 140Z');
    // prateleira com livros e a planta
    s += livros(92, 170, [[3, 11], [2.6, 12], [3.2, 10], [2.6, 12]]) + p('o m', 'M114 164.5h7.5l-1 5.5h-5.5z') + p('m', 'M117.7 164.5Q112 162 111 157M117.7 164.5Q117 159 118.5 154.5M117.7 164.5Q123 163 125 158.5M120.5 165Q126 165 125.5 172Q125 177 127 181') + p('tinta', 'M111 157q-3.5 -.500 -3.5 -4q3.5 .500 3.5 4zM118.5 154.5q-2.5 -2.5 0 -5q2.5 2.5 0 5zM125 158.5q.5 -3.5 4 -3.5q-.5 3.5 -4 3.5zM125.5 171q-3.5 -.500 -3 -3.5q3 .500 3 3.5zM126 176q3.5 -.500 3 -3.5q-3 .500 -3 3.5zM127 182q-3.3 -.700 -2.8 -3.5q2.8 .600 2.8 3.5z') + vol('M88 170H129V172.5H125V177.5L121 172.5H96L92 177.5V172.5H88Z', '', 3);
    // criado-mudo
    s += vol('M50 217H70V219.5H68.5V242L70 246H67L66 242H54L53 246H50L51.5 242V219.5H50Z', p('f', 'M54 222H66V230H54ZM54 233H66V240H54Z') + p('tinta', 'M60 224.8a1.3 1.3 0 1 0 .1 0zM60 235.3a1.3 1.3 0 1 0 .1 0z') + p('sd', 'M66 219.5H68.5V242H66ZM51.5 219.5H68.5V221H51.5Z'), 3) + vela(60, 215, 7) + p('o', 'M56 217Q60 213 64 217Z');
    // a cama, vista dos pés: cabeceira entalhada, travesseiros, colcha em losangos e a peseira
    s += vol('M76 246V192H75V189.5H76.5a2.5 2.5 0 1 1 4 0H82V191Q90 191 95 185.5Q102 180 105 180L108 175.5L111 180Q114 180 121 185.5Q126 191 134 191V189.5H135.5a2.5 2.5 0 1 1 4 0H141V192H140V246Z', p('f', 'M81.5 196Q91 195.5 97 190Q103 185 108 184.5Q113 185 119 190Q125 195.5 134.5 196V212H81.5Z') + p('m', 'M108 186.5V205M108 192Q101 187 97 193.5Q95.5 199 101 199M108 192Q115 187 119 193.5Q120.5 199 115 199M108 201Q98 198.5 91 204M108 201Q118 198.5 125 204M88 198.5Q92 196.5 94.5 199M128 198.5Q124 196.5 121.5 199') + p('sd', 'M136.5 192H140V246H136.5Z'));
    s += p('o', 'M84 214Q83 205.5 86 205.5Q94 203.5 104 205.5Q106.5 206 106 214ZM110 214Q109.5 206 112 205.5Q122 203.5 130 205.5Q133 205.5 132 214Z') + p('sd', 'M101 205Q106.5 205 106 214H101.5Q103 209 101 205ZM127 205Q133 205 132 214H127.5Q129 209 127 205Z') + p('o', 'M81 246V215Q81 212.5 84 212.5H132Q135 212.5 135 215V246Z') + p('m', 'M81 217.5H135') + p('f', cada(6, i => `M${81 + i * 9} 217.5L${N(81 + i * 9 + 9)} 234M${90 + i * 9} 217.5L${81 + i * 9} 234`)) + p('sd', 'M129 217.5H135V234H129Z');
    s += vol('M74.5 246V228a2.7 2.7 0 1 1 4.5 0V231.5Q108 226.5 137 231.5V228a2.7 2.7 0 1 1 4.5 0V246H137.5V242H78.5V246Z', p('f', 'M79 234.5Q108 229.5 137 234.5V239.5H79ZM93.5 232V239.5M108 231.5V239.5M122.5 232V239.5') + p('sd', 'M139.5 229H141.5V246H139.5ZM79 239.5H137V242H79Z'), 3);
    // a janela redonda da lua
    s += vol('M212 167.5a20.5 20.5 0 1 1 0 41a20.5 20.5 0 1 1 0 -41z', p('n', 'M212 171.5a16.5 16.5 0 1 1 0 33a16.5 16.5 0 1 1 0 -33z') + p('lua', 'M209.8 183.5a5.2 5.2 0 1 1 -6.3 -6.6a4.4 4.4 0 0 0 6.3 6.6z') + p('lua', 'M218.5 178l.6 1.4l1.4 .6l-1.4 .6l-.6 1.4l-.6 -1.4l-1.4 -.6l1.4 -.6zM204 193.6l.5 1.1l1.1 .5l-1.1 .5l-.5 1.1l-.5 -1.1l-1.1 -.5l1.1 -.5zM221 192.2l.4 .9l.9 .4l-.9 .4l-.4 .9l-.4 -.9l-.9 -.4l.9 -.4z') + p('vara', 'M212 171.5V204.5M195.5 188H228.5') + p('f', 'M212 167.5V171.5M212 204.5V208.5M191.5 188H195.5M228.5 188H232.5M197.5 173.5L200.3 176.3M226.5 173.5L223.7 176.3M197.5 202.5L200.3 199.7M226.5 202.5L223.7 199.7') + p('sd', 'M226.5 173.5A20.5 20.5 0 0 1 212 208.5V204.5A16.5 16.5 0 0 0 223.7 176.3Z'));
    // a penteadeira: espelho oval, gavetas, pés recurvos
    s += vol('M257 173.5L259.5 178Q270 181 270 195.5Q270 208 263.5 213.5V217H278V220.5H276.5V230Q279 233.5 276 238Q275 241.5 277.5 246H273Q271 239.5 273 235L271 230.5H243L241 235Q243 239.5 241 246H236.5Q239 241.5 238 238Q235 233.5 237.5 230V220.5H236V217H250.5V213.5Q244 208 244 195.5Q244 181 254.5 178Z', p('n', 'M257 181Q266 182 266 195.5Q266 209 257 210Q248 209 248 195.5Q248 182 257 181Z') + p('luz', 'M251 200L261 186M253.5 204L263.5 190M256 189L259.5 184.5') + p('m', 'M237.5 220.5H276.5') + p('f', 'M240 222.5H256V228.5H240ZM258 222.5H274V228.5H258ZM246 195.5Q246 185 252 181.5M268 195.5Q268 185 262 181.5') + p('tinta', 'M246 225h4v1.2h-4zM264 225h4v1.2h-4z') + p('sd', 'M266 195.5Q266 209 257 210V213.5H263.5Q270 208 270 195.5Q270 187 267 183L264.5 185.5Q266 189.5 266 195.5ZM274 220.5H276.5V230H274ZM237.5 220.5H276.5V221.8H237.5Z'), 4) + vela(240, 217, 6) + vela(274, 217, 6);
    // o guarda-roupa
    s += vol('M287 246V178H285V174.5H287V172a2.3 2.3 0 1 1 3 0Q299 171.5 303 167.5Q306.5 164 310 167.5Q314 171.5 323 172a2.3 2.3 0 1 1 3 0V174.5H328V178H326V246H322V243H291V246Z', p('m', 'M285 174.5H328M306.5 178V239M287 239H326') + p('f', 'M291 235V193Q291 185 297.5 181.5Q304 185 304 193V235ZM309 235V193Q309 185 315.5 181.5Q322 185 322 193V235ZM297.5 184V235M315.5 184V235') + p('f leve', 'M294.5 190V235M300.5 187V235M312.5 190V235M318.5 187V235M289 180V238M324.7 180V238M292 241H321') + p('f', 'M296 171Q306.5 164.5 317 171M306.5 166.5V171M303.5 169.5Q306.5 166.5 309.5 169.5') + p('sd', 'M291 193Q291 185 297.5 181.5V184Q293.5 187 293.5 193V235H291ZM309 193Q309 185 315.5 181.5V184Q311.5 187 311.5 193V235H309ZM323.5 178H326V243H323.5ZM287 178H326V179.8H287Z') + p('tinta', 'M304.7 208h1v7h-1zM307.5 208h1v7h-1z'));
    // o guarda-corpo da escada que desce para a sala
    s += p('m', cada(7, i => `M${337.5 + i * 5} 225V246`)) + vol('M335 223H371V226H335Z', '', 2) + vol('M330 246V223.5H329V221H331a3 3 0 1 1 3 0H336V223.5H335V246Z', p('sd', 'M333.2 223.5H335V246H333.2Z'), 3) + vol('M371 246V223.5H370V221H372a3 3 0 1 1 3 0H377V223.5H376V246Z', p('sd', 'M374.2 223.5H376V246H374.2Z'), 3);
    return s;
  }

  function planta() {
    const pat = (id, passo, esp, cor, ang) => `<pattern id="${id}" width="${passo}" height="${passo}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 0V${passo}" stroke="var(${cor})" stroke-width="${esp * 2}"/></pattern>`;
    let s = `<defs>${pat('plC', 2.6, .55, '--pl-l', 45)}${pat('plS', 2.1, .36, '--pl-h', 45)}${pat('plD', 1.5, .36, '--pl-h', 45)}${pat('plT', 3.4, .4, '--pl-l', 45)}<clipPath id="plSala"><path d="M44 246H380V400H44Z"/></clipPath><clipPath id="plOfi"><path d="M386 254H600V400H386Z"/></clipPath><clipPath id="plQua"><path d="${COM.quarto.d}"/></clipPath></defs>`;
    s += '<g aria-hidden="true"><rect class="moldura" x="2" y="-42" width="636" height="480"/><rect class="moldura fina" x="8" y="-36" width="624" height="468"/>';
    // a chaminé, por trás do telhado, e os dois desvãos com a tesoura de madeira
    s += p('o', 'M159 70V-18H157V-22H159V-25H179V-22H181V-18H179V70Z') + p('f', cada(18, i => `M159 ${-14 + i * 4.5}H179` + (i % 2 ? `M165.5 ${-14 + i * 4.5}v4.5M172.5 ${-14 + i * 4.5}v4.5` : `M169 ${-14 + i * 4.5}v4.5`))) + p('m', 'M157 -18H181M159 -22H179') + p('sd', 'M173 -18H179V70H173Z') + p('o', 'M162 -25V-31H167.5V-25ZM170.5 -25V-31H176V-25Z') + p('sd', 'M165.5 -31H167.5V-25H165.5ZM174 -31H176V-25H174Z');
    s += cada(2, i => p(i ? 'desvao' : 'parede-i', 'M212 10L318.5 120H105.5ZM500 134L612 250H388Z'));
    s += p('oculto', 'M163 60V113M175 48V113');
    const tesoura = (cx, y0, y1, a) => p('o', `M${cx - 3} ${y1 - 7}L${cx - a} ${N(y1 - 7 - a * .72)}V${N(y1 - 13.5 - a * .72)}L${cx - 3} ${y1 - 14}ZM${cx + 3} ${y1 - 7}L${cx + a} ${N(y1 - 7 - a * .72)}V${N(y1 - 13.5 - a * .72)}L${cx + 3} ${y1 - 14}Z`) + p('o', `M${cx - 3.5} ${y0}H${cx + 3.5}V${y1 - 20}L${cx + 5.5} ${y1 - 16}V${y1}H${cx - 5.5}V${y1 - 16}L${cx - 3.5} ${y1 - 20}Z`) + p('f', `M${cx - 1.7} ${y0 + 12}V${y0 + 44}M${cx} ${y0 + 26}V${y1 - 24}M${cx - 1.7} ${y0 + 54}V${y1 - 12}M${cx - 10} ${N(y1 - 15.5)}L${cx - a + 4} ${N(y1 - 11 - a * .66)}M${cx + 10} ${N(y1 - 15.5)}L${cx + a - 4} ${N(y1 - 11 - a * .66)}`) + p('sd', `M${cx + 1.5} ${y0}H${cx + 3.5}V${y1 - 20}L${cx + 5.5} ${y1 - 16}V${y1}H${cx + 2.5}Z`);
    s += p('o', 'M109 112H315L322 120H102Z') + p('sd', 'M104 117H319.5L322 120H102Z') + p('f', 'M118 114.5H176M190 115.2H204M222 114.3H268M284 115H312') + tesoura(212, 8, 112, 46) + tesoura(500, 132, 246, 48);
    s += lados(212, 4, -1, 186, [.23, .45]) + lados(212, 4, 1, 186, [.23, .45]) + lados(500, 128, -1, 113, [.36, .72]) + lados(500, 128, 1, 121, [.33, .67]);
    s += p('o', 'M205.5 9Q206 .5 212 .5Q218 .5 218.5 9L212 4.5Z') + p('m', 'M212 .5V-20M206.5 -11H217.5') + p('rubi', 'M212 -31L216 -25.5L212 -20L208 -25.5Z') + p('o', 'M493.5 133Q494 124.5 500 124.5Q506 124.5 506.5 133L500 128.5Z') + p('m', 'M500 124.5V114') + p('rubi', 'M500 106L503.2 110.5L500 115L496.8 110.5Z');
    s += `<g clip-path="url(#plQua)"><g id="plG-quarto" class="planta-g">${quarto()}</g></g><g clip-path="url(#plSala)"><g id="plG-sala" class="planta-g">${sala()}</g></g><g clip-path="url(#plOfi)"><g id="plG-oficina" class="planta-g">${oficina()}</g></g>`;
    // o que a faca do corte atravessa: paredes, piso entre os andares, laje e sapatas
    s += p('corte hc', 'M38 400V200L44 194V246H326V254H44V400Z') + p('corte hc', 'M380 400V254H372V246H380V194L386 200V246H600V247L606 253V400H600V254H386V400Z') + p('corte hc', 'M22 400H622V407H609V414H597V407H389V414H377V407H47V414H35V407H22Z') + p('terra', 'M12 400H22M622 400H630M24 409l-4 4M31 409l-4 4M618 409l4 4M612 409l4 4');
    s += '</g><g aria-hidden="true" class="cotas"><path class="cota" d="M44 426H600M44 420v12M600 420v12M383 420v12"/><path class="cota-n" d="M41 429l6 -6M380 429l6 -6M597 429l6 -6M15 403l6 -6M15 257l6 -6M15 123l6 -6"/><text class="cota-t" x="212" y="422" text-anchor="middle">6,7 M</text><text class="cota-t" x="492" y="422" text-anchor="middle">4,3 M</text>';
    s += '<path class="cota" d="M18 120V400M12 254h12M12 120h80"/><text class="cota-t" x="14" y="330" transform="rotate(-90 14 330)" text-anchor="middle">3,0 M</text><text class="cota-t" x="14" y="186" transform="rotate(-90 14 186)" text-anchor="middle">2,6 M</text></g>';
    // o título da prancha e a escala gráfica (50 unidades = 1 metro)
    s += '<g aria-hidden="true" class="cotas"><text class="titulo-p" x="450" y="8">Corte da Casa</text><path class="m" d="M450 17H600M450 22H600M450 14V25M500 14V25M550 14V25M600 14V25"/><path class="tinta" d="M450 17h10v5h-10zM470 17h10v5h-10zM490 17h10v5h-10zM550 17h50v5h-50z"/><text class="cota-t" x="450" y="35" text-anchor="middle">0</text><text class="cota-t" x="500" y="35" text-anchor="middle">1</text><text class="cota-t" x="550" y="35" text-anchor="middle">2</text><text class="cota-t" x="601" y="35" text-anchor="middle">3 M</text></g>';
    // os cômodos tocáveis e os rótulos
    for (const [id, c] of Object.entries(COM)) s += `<path class="comodo" data-c="${id}" d="${c.d}" tabindex="0" role="button" data-som-passa aria-label="${c.n}, ${c.k.toLowerCase()}"/>`;
    s += '<g aria-hidden="true"><text class="rotulo-k" x="56" y="274">TÉRREO</text><text class="rotulo" x="56" y="292">A sala</text>';
    s += '<text class="rotulo-k" x="398" y="280">TÉRREO</text><text class="rotulo h" x="398" y="298">A oficina</text>';
    s += '<text class="rotulo-k" x="186" y="141">ANDAR DE CIMA</text><text class="rotulo" x="186" y="159">O quarto</text>' + TRANCA;
    // marcas: a visita (Galo) e você
    if (PONTE.d.galo) s += '<g class="visita"><ellipse cx="64" cy="397" rx="9" ry="2.6" fill="var(--carmim)" opacity=".3"/><path d="M64 396v-11" stroke="var(--carmim)" stroke-width="1.4"/><circle cx="64" cy="380" r="5" fill="var(--carmim)"/><rect class="placa" x="71" y="359" width="54" height="15" rx="1"/><text class="marca-t" x="76" y="370" fill="var(--carmim-txt)">VISITA</text></g>';
    { const [mx, my, my2] = MARCA[ONDE]; s += `<g class="voce"><ellipse cx="${mx}" cy="${my - 1}" rx="10" ry="3" fill="var(--fio)" opacity=".35"/><path d="M${mx} ${my - 3}l7 -10-7 -10-7 10z" fill="var(--fio)" stroke="var(--fundo0)" stroke-width="1.6"/><text class="marca-t" x="${mx}" y="${my2}" text-anchor="middle" fill="var(--fio)">VOCÊ</text></g></g>` }
    return `<svg class="planta" viewBox="0 -44 640 484" role="group" aria-label="A planta da Casa">${s}</svg>`;
  }

  // o andar dos quartos abre depois da primeira fabricação: quem sabe é o servidor (null = ainda perguntando)
  let preso = null; const FALA = '[Ainda não é uma boa ideia entrar aqui.]', MOTIVO = 'O andar dos quartos abre depois da sua primeira fabricação na mesa.';
  const TRANCA = '<g class="tranca" aria-hidden="true" transform="translate(-75 -5)"><path d="M371 148v-5a6 6 0 0 1 12 0v5" fill="none" stroke="var(--ouro)" stroke-width="2"/><path d="M367 148h20v11l-10 6-10-6z" fill="var(--fundo0)" stroke="var(--ouro)" stroke-width="1.5"/><path d="M377 152v5" stroke="var(--ouro)" stroke-width="2"/></g>';
  SIS.cedo.casa = () => { CASA.velha && CASA.carrega(); PONTE.d.travas.casa || PONTE.busca('mapa') };
  SIS.telas.casa = {
    assina: () => JSON.stringify([PONTE.d.galo, !!PONTE.d.travas.casa]),
    montar(el) {
      // trancada: quem diz o motivo é o servidor. Aberta, a planta aparece na hora e a oficina já vai sendo buscada
      if (PONTE.d.travas.casa) { let vivo = true; const monta = () => { if (!vivo) return; OFICINA.porta(el, { refaz: monta }); if (CASA.estado === 'carregando') CASA.carrega().then(ok => { if (ok && !CASA.trancada) SIS.refaz(true); else monta() }) }; monta(); return () => { vivo = false } }
      if (CASA.velha) CASA.carrega(); acha(); if (ONDE !== vinha) { vinha = ONDE; sel = PONTE.d.galo || (preso && ONDE === 'quarto') ? 'sala' : ONDE }   // a ficha abre no cômodo onde o jogador está
      const voltou = () => { CASA.carrega(); SIS.refaz(true) }; document.addEventListener('ponte-volta', voltou);   // saiu da cena: o "VOCÊ" muda de cômodo
      el.innerHTML = `<div class="planta-caixa"><div class="folha-rola"><div class="folha">${planta()}${PONTE.d.galo ? '<i class="onda" aria-hidden="true"></i>' : ''}</div></div><div class="legenda"><span aria-hidden="true"><i class="e"></i>Você</span>${PONTE.d.galo ? '<span aria-hidden="true"><i class="v"></i>Visita</span>' : ''}<span id="legDica"><i></i>Toque num cômodo</span><button class="deslize" id="deslize" type="button" aria-label="Deslize a planta para o lado">Deslize ›</button></div></div><section class="jan painel ficha-comodo cascata" id="fc" aria-labelledby="fcT"></section>`;
      let retrato = null;
      let vivo = true; PONTE.busca('mapa').then(r => { if (!vivo || !r.ok || !r.d.liberado) return; const era = preso; preso = r.d.etapa < 3; if (preso === era) return; marca(); if (sel === 'quarto' && !!era !== preso) pinta() });
      const marca = () => { el.querySelector('.planta').classList.toggle('preso', !!preso); el.querySelector('.comodo[data-c=quarto]').setAttribute('aria-label', `${COM.quarto.n}, ${COM.quarto.k.toLowerCase()}${preso ? ', trancado' : ''}`) };
      function pinta() {
        const c = COM[sel], fechado = preso && sel === 'quarto';
        el.querySelectorAll('.comodo').forEach(r => { r.classList.toggle('sel', r.dataset.c === sel); r.setAttribute('aria-pressed', r.dataset.c === sel) });
        const folha = { sala: '01', oficina: '02', quarto: '03' }[sel];
        const F = el.querySelector('#fc');
        F.innerHTML = `<span class="q1"></span><span class="q2"></span><header><span class="losango cheio"></span>Planta · Casa<span class="num">Folha ${folha}/03</span></header>
<div class="corpo"><div class="carimbo"><div><small>Pavimento</small><b>${c.k}</b></div><div><small>Escala</small><b>1:50</b></div><div><small>Cômodo</small><b>${{ sala: 'Sala', oficina: 'Oficina', quarto: 'Quarto' }[sel]}</b></div><div><small>Ocupante</small><b>${visita(sel) ? 'O Galo' : sel === ONDE ? 'Você' : '—'}</b></div></div>
<h2 id="fcT">${c.n}</h2>
${visita(sel) ? '<div class="quem"><div class="hex" aria-hidden="true"><div></div></div><div>O <b>Galo</b> está na porta, esperando.</div></div>' : ''}${sel === ONDE ? '<div class="quem eu">Você está aqui.</div>' : ''}
${fechado ? `<p class="fala-porta">${FALA}</p><p class="fala-motivo">${MOTIVO}</p>` : `<h3 class="filete-t">${c.leva ? 'Abrir direto' : 'Ir direto'}</h3><div class="direto n${(c.leva || c.vai).length}" role="group" aria-label="${c.leva ? 'Abrir direto' : 'Ir direto'}">${(c.leva || c.vai).map(([k, n, o, v]) => `<a href="${c.leva ? '#oficina' : '#casa'}" ${c.leva ? 'data-aba' : 'data-vai'}="${k}"><svg class="planta-ic" viewBox="${v.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#plG-${sel}"/></svg><span><b>${n}</b><small>${o}</small></span></a>`).join('')}</div>${sel === 'sala' ? '<p class="origem">Oferecida pela Melissa, da Companhia de Despertados. Já pertenceu a outros Records no passado.</p>' : ''}`}
<div class="botoes"><button class="bt sim" id="entrar"${fechado ? ' aria-disabled="true"' : ''}><span>${fechado ? 'Trancado' : `Entrar ${c.n.replace(/^(A|O) (seu )?/, m => m.startsWith('A') ? 'na ' : 'no ')}`}</span></button></div></div>`;
        F.classList.remove('cascata'); void F.offsetWidth; F.classList.add('cascata');
        F.querySelector('#entrar').onclick = () => entrar();
        F.querySelectorAll('.direto a').forEach(a => a.addEventListener('click', e => { if (a.dataset.aba) return OFICINA.pede({ aba: a.dataset.aba }); e.preventDefault(); entrar(a.dataset.vai) }));   // na sala e no quarto, o boneco já vai até o objeto
        if (retrato) { retrato.palco.solta(); retrato = null }   // o Galo da ficha anterior sai do relógio
        const hx = F.querySelector('.quem .hex>div'); if (hx && window.SIS_RETRATO) retrato = SIS_RETRATO(hx, 'galo');   // o Galo na sala, vivo
      }
      // o primeiro toque escolhe; tocar de novo no cômodo já escolhido (sem ser clique duplo) entra
      let escolhidoEm = 0;
      function escolhe(id) { if (id === sel) { if (performance.now() - escolhidoEm > 500) entrar(); return } sel = id; escolhidoEm = performance.now(); SOM.tocar('seleciona', .8); pinta(); mostra(); dica() }
      function dica() { const lugar = COM[sel].n.replace(/^(A|O) (seu )?/, m => m.startsWith('A') ? 'na ' : 'no '); el.querySelector('#legDica').innerHTML = preso && sel === 'quarto' ? '<i></i>O quarto está trancado' : escolhidoEm ? `<i></i>Toque de novo (ou Enter, depois Entrar) para entrar ${lugar}` : `<i></i>Toque ${lugar} para entrar` }
      el.querySelector('.planta .tranca')?.addEventListener('click', () => escolhe('quarto'));   // o cadeado também diz o motivo
      el.querySelectorAll('.comodo').forEach(r => { r.addEventListener('click', () => escolhe(r.dataset.c)); r.setAttribute('aria-describedby', 'legDica'); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (r.dataset.c === sel) el.querySelector('#entrar').focus(); else escolhe(r.dataset.c) } }) });
      // celular: a planta fica maior e rola de lado até o cômodo escolhido
      const caixa = el.querySelector('.folha-rola');
      const borda = () => { if (!caixa) return; const mais = caixa.scrollLeft + caixa.clientWidth < caixa.scrollWidth - 4; caixa.classList.toggle('tem-mais', mais); el.querySelector('#deslize').hidden = !mais };
      el.querySelector('#deslize').onclick = () => { SOM.tocar('passa', .4); caixa && caixa.scrollBy({ left: caixa.clientWidth * .6, behavior: SIS.calmo.matches ? 'auto' : 'smooth' }) };
      if (caixa) caixa.addEventListener('scroll', borda, { passive: true });
      el.querySelectorAll('.comodo').forEach(r => r.addEventListener('focus', () => { if (r.dataset.c !== sel) { sel = r.dataset.c; escolhidoEm = performance.now(); SOM.tocar('passa', .4); pinta(); dica() } mostra() }));
      function mostra(liso = true) { if (!caixa || caixa.scrollWidth <= caixa.clientWidth) return; const [x, , w] = COM[sel].r, k = caixa.scrollWidth / 640; caixa.scrollTo({ left: (x + w / 2) * k - caixa.clientWidth / 2, behavior: liso && !SIS.calmo.matches ? 'smooth' : 'auto' }) }
      function entrar(ate) {
        if (document.querySelector('.link')) return;
        if (preso && sel === 'quarto') { SOM.tocar('erro', .5); SIS.toast(MOTIVO); return }
        const abre = () => PONTE.entra(ate ? `${sel}:${ate}` : sel); if (PONTE.d.galo && PONTE.convite && PONTE.convite(abre)) return;   // com o Galo na porta, pergunta antes
        SOM.tocar('link'); if (SIS.naJanela || SIS.calmo.matches) { abre(); return }
        const L = document.createElement('div'); L.className = 'link'; L.setAttribute('role', 'status');
        L.innerHTML = [520, 400, 300, 210, 140, 80].map((d, i) => `<i style="--d:${d}vmin;--t:${i * .06}s"></i>`).join('') + `<b>Entrando · ${COM[sel].n}</b>`;
        document.body.append(L); setTimeout(abre, 1250); setTimeout(() => L.remove(), 2200);
      }
      marca(); pinta(); dica(); requestAnimationFrame(() => { mostra(false); borda() });
      return () => { vivo = false; document.removeEventListener('ponte-volta', voltou); if (retrato) retrato.palco.solta() };
    }
  };
})();

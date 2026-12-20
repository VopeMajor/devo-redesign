/* DEVO v3 · prova do motor ANIMA: o jogador (sprite aprovado do Quarto) e o Galo (galo3) no mesmo palco.
   Falas: texto literal do dono (dono/GALO-dialogos-dono.md, Possibilidade 01, resposta 3). */
(async () => {
  const $ = s => document.querySelector(s);
  const altura = e => e >= 3 ? 140 : 172;   // no PC o palco é mais baixo (sem céu vazio); no celular sobra lugar para a fala
  let ALT = 172, CHAO = ALT - 12;
  const PERSO = {
    jogador: { andar: 1, piscar: 1, respira: 1, fala: 1 },
    galo: { andar: .88, piscar: 1.35, respira: 1.2, fala: 1.2 }   // o Galo: anda mais devagar (o passo da arte é o mesmo), pisca devagar, fala pausado
  };

  // tema (o mesmo do Sistema)
  const sv = d => `<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const SOL = sv(`<circle class="f" cx="16" cy="16" r="6.2"/><circle cx="16" cy="16" r="6.2"/><circle class="o" cx="16" cy="16" r="3.8"/><path d="M16 3.2v4.2M16 24.6v4.2M3.2 16h4.2M24.6 16h4.2"/><path class="g" d="M7.1 7.1l2.3.7.7 2.3-2.3-.7zM24.9 7.1l-.7 2.3-2.3.7.7-2.3zM7.1 24.9l.7-2.3 2.3-.7-.7 2.3zM24.9 24.9l-2.3-.7-.7-2.3 2.3.7z"/><circle class="g" cx="16" cy="16" r="1.3"/>`);
  const LUA = sv(`<path class="f" d="M24.6 19.8A9.6 9.6 0 0 1 12.2 7.4a9.6 9.6 0 1 0 12.4 12.4z"/><path d="M24.6 19.8A9.6 9.6 0 0 1 12.2 7.4a9.6 9.6 0 1 0 12.4 12.4z"/><path class="o" d="M21.4 22.6A7.2 7.2 0 0 1 9.4 10.6"/><path class="g" d="M23.2 4.4l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/><circle class="g" cx="27.6" cy="13.4" r=".9"/><circle class="o" cx="12.4" cy="21.8" r="1.2"/>`);
  const bTema = $('#tema'), poeTema = t => { document.documentElement.dataset.tema = t; bTema.innerHTML = t === 'claro' ? LUA : SOL; bTema.setAttribute('aria-label', t === 'claro' ? 'Mudar para o tema escuro' : 'Mudar para o tema claro'); try { localStorage.setItem('devo-sis-tema', t) } catch {} };
  poeTema(document.documentElement.dataset.tema);
  bTema.onclick = () => poeTema(document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro');

  // a ficha: os mesmos tempos multiplicados pela personalidade
  const T = ANIMA.TEMPO, n = (v, c = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const ficha = (el, nome, p) => {
    el.innerHTML = `<h3 class="quem">${nome}</h3><dl>
      <div><dt>Anda</dt><dd>${Math.round(T.vel * p.andar)} px/s</dd></div>
      <div><dt>Pisca a cada</dt><dd>${n(T.piscarMin * p.piscar / 1000)}–${n(T.piscarMax * p.piscar / 1000)} s</dd></div>
      <div><dt>Respira em</dt><dd>${n(T.respira * p.respira / 1000)} s</dd></div>
      <div><dt>Sílaba</dt><dd>${Math.round(T.boca * p.fala)} ms</dd></div></dl>`;
  };
  ficha($('#persoJog'), 'Você', PERSO.jogador); ficha($('#persoGalo'), 'Galo', PERSO.galo);

  // folhas: o jogador com a aparência gravada no Quarto
  let ap = {}; try { const v = JSON.parse(localStorage.getItem('devo-quarto')); if (v && v.ap) ap = v.ap } catch {}
  let fJog; try { fJog = await BONECO.canvas(ap) } catch { fJog = await BONECO.canvas({}) }
  BONECO.solta();   // a folha já virou canvas: os dados decodificados não ficam na memória
  const fGalo = await ANIMA.folha('../npc-sprites/galo3.png');

  const cv = $('#cv'), caixa = $('#palco');
  const calmoEl = $('#calmo'), poeCalmo = () => { calmoEl.hidden = !ANIMA.calmo }; poeCalmo(); matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', poeCalmo);
  let jog, galo, fora = false;
  const casa = P => { const m = P.largura / 2, d = Math.max(Math.round(P.largura * .16), 30); return { jog: Math.round(m - d), galo: Math.round(m + d) } };   // em tela estreita não encostam
  const P = ANIMA.palco(cv, {
    largura: 300, altura,
    escala: w => w >= 620 ? Math.min(3, Math.max(2, Math.floor(w / 300))) : 2,   // até 3×: 1 px de respiração não vira um salto grande
    aoMedir: P => { ALT = P.alt; CHAO = ALT - 12; if (!jog) return; jog.y = galo.y = CHAO; const c = casa(P); if (indoCasa) { jog.vaiPara(c.jog); galo.vaiPara(c.galo) } else { if (!jog.andando) jog.x = fora ? -48 : c.jog; if (!galo.andando) galo.x = fora ? P.largura + 48 : c.galo } poeFala() }
  });
  const c0 = casa(P); ALT = P.alt; CHAO = ALT - 12;
  jog = P.ator({ nome: 'Você', folha: fJog, cintura: 68, perso: PERSO.jogador, x: c0.jog, y: CHAO, dir: 0 });
  galo = P.ator({ nome: 'Galo', folha: fGalo, cintura: 64, perso: PERSO.galo, x: c0.galo, y: CHAO, dir: 0 });

  // caixa de fala presa acima de quem fala
  const bFala = $('#fala'), bNome = $('#falaNome'), bTxt = $('#falaTexto');
  let quemFala = null;
  function poeFala() {
    if (!quemFala) return;
    const e = P.escala, larg = caixa.clientWidth, w = bFala.offsetWidth;
    const x = Math.max(14, Math.min(larg - w - 14, quemFala.x * e - w / 2));   // longe da moldura (a cantoneira sai 5 px)
    bFala.style.left = x + 'px';
    bFala.style.bottom = ((ALT - CHAO) + 94) * e + 'px';
    bFala.style.setProperty('--cauda', Math.max(18, Math.min(w - 18, quemFala.x * e - x)) + 'px');
  }
  async function diz(a, texto) {
    quemFala = a; bNome.textContent = a.nome; bFala.hidden = false; bFala.dataset.quem = a === galo ? 'galo' : 'jog';
    bTxt.dataset.todo = texto; poeFala();
    const mostra = parte => { const d = document.createElement('span'), r = document.createElement('span'); d.textContent = parte; r.className = 'resto'; r.textContent = texto.slice(parte.length); bTxt.replaceChildren(d, r) };
    mostra(''); poeFala();   // a caixa já nasce do tamanho da frase inteira; o texto vai aparecendo dentro dela
    const ok = await a.diz(texto, mostra);
    if (ok) conta(`${a.nome}: ${texto}`);
    return ok;
  }
  const anuncio = $('#anuncio'), conta = t => { anuncio.textContent = ''; requestAnimationFrame(() => { anuncio.textContent = t }) };
  const calaTudo = () => { jog.cala(); galo.cala(); quemFala = null; bFala.hidden = true };

  // os modos: cada clique começa uma "vez" nova; a anterior para no próximo passo
  let vez = 0;
  const espera = (ms, v) => new Promise(ok => setTimeout(() => ok(v === vez), ms));
  const botoes = [...document.querySelectorAll('[data-acao]')];
  const marca = m => botoes.forEach(b => { if (b.dataset.acao !== 'sair') b.setAttribute('aria-pressed', String(b.dataset.acao === m)) });

  let indoCasa = false;
  async function paraCasa(v) {
    indoCasa = true;
    while (v === vez) {   // se a tela mudar de largura no caminho, o destino é recalculado
      const c = casa(P), r = await Promise.all([jog.vaiPara(c.jog), galo.vaiPara(c.galo)]);
      if (r.every(Boolean)) break;
    }
    indoCasa = false;
    if (v !== vez) return false;
    fora = false; $('#sairTxt').textContent = 'Sair'; return true;
  }
  const modos = {
    async parado(v) { calaTudo(); conta('Parados, de frente.'); if (!await paraCasa(v)) return; jog.olha(0); galo.olha(0) },
    async andar(v) {
      calaTudo(); conta('Andando de um lado para o outro.'); if (!await paraCasa(v)) return;
      while (v === vez) {
        const c = casa(P), L = P.largura, m = Math.max(Math.round(L * .12), 34);   // nas pontas sobra pelo menos meio boneco
        await Promise.all([jog.vaiPara(m), galo.vaiPara(L - m)]); if (v !== vez) return;
        jog.olha(0); galo.olha(0); if (!await espera(900, v)) return;
        await Promise.all([jog.vaiPara(c.jog), galo.vaiPara(c.galo)]); if (v !== vez) return;
        jog.olha(0); galo.olha(0); if (!await espera(1400, v)) return;
      }
    },
    async conversar(v) {
      calaTudo(); if (!await paraCasa(v)) return;
      jog.olha(2); galo.olha(1); if (!await espera(450, v)) return;
      for (const [a, t] of [[galo, 'Hum, que foi?'], [jog, 'Me esqueci.'], [galo, 'Você não tem idade pra ter Alzheimer… tem?']]) {
        if (!await diz(a, t) || v !== vez) return;
        if (!await espera(650, v)) return;
      }
      if (!await espera(1200, v)) return;
      bFala.hidden = true; quemFala = null; jog.olha(0); galo.olha(0); marca('parado'); conta('Fim da conversa.');
    },
    async sair(v) {
      calaTudo();
      if (fora) { fora = false; $('#sairTxt').textContent = 'Sair'; conta('Entrando em cena.'); if (!await paraCasa(v)) return; jog.olha(0); galo.olha(0); marca('parado'); conta('Os dois voltaram.'); return }
      const L = P.largura; $('#sairTxt').textContent = 'Entrar';
      fora = true; conta('Saindo de cena.'); if (await Promise.all([jog.vaiPara(-48), galo.vaiPara(L + 48)]).then(r => r.every(Boolean)) && v === vez) conta('Os dois saíram de cena. O botão agora é Entrar.');
    }
  };
  botoes.forEach(b => b.addEventListener('click', () => {
    const m = b.dataset.acao, v = ++vez; marca(m === 'sair' && fora ? 'parado' : m);
    modos[m](v);
  }));
  const q = new URLSearchParams(location.search).get('modo'); if (q && modos[q]) { const v = ++vez; marca(q); modos[q](v) }
})();

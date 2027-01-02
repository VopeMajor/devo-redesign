/* Arcanos · a roda dos 22 dentro do aro de aço; o do centro abre o altar.
   Tudo vem do servidor (/api/virtudes): dos Arcanos que o jogador não tem, só chegam o nome e a frase breve. Evoluir,
   despertar e escolher são pedidos ao servidor (PONTE.arcano), que confere o saldo e devolve o estado novo. */
(function () {
  const { SOM, ICONE, calmo } = SIS;
  const PUB = '/images/arcanos/', IMG = '/v3/img-carta/';
  // os 22 na ordem do jogo (Justiça = VIII, Força = XI, decisão do dono)
  const AR = [['louco', 'O Louco'], ['mago', 'O Mago'], ['sacerdotisa', 'A Sacerdotisa'], ['imperatriz', 'A Imperatriz'], ['imperador', 'O Imperador'], ['hierofante', 'O Hierofante'], ['enamorados', 'Os Enamorados'], ['carro', 'O Carro'], ['justica', 'A Justiça'], ['eremita', 'O Eremita'], ['fortuna', 'A Roda da Fortuna'], ['forca', 'A Força'], ['enforcado', 'O Enforcado'], ['morte', 'A Morte'], ['temperanca', 'A Temperança'], ['diabo', 'O Diabo'], ['torre', 'A Torre'], ['estrela', 'A Estrela'], ['lua', 'A Lua'], ['sol', 'O Sol'], ['julgamento', 'O Julgamento'], ['mundo', 'O Mundo']];
  const NUM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  const NAIPE = { espadas: 'Espadas', copas: 'Copas', ouros: 'Ouros', paus: 'Paus', tacas: 'Taças', escudos: 'Escudos' };
  let V = null, erro = '', TX = {}, SEUS = {}, CUSTO = [], equipe = false, sel = null, giroAcum = 0, focar = false;
  /* o que chegou do servidor, no formato da roda */
  function poeV(d) {
    V = d; if (!d || !d.liberado) return; CUSTO = d.custos; equipe = d.verTodos; SEUS = {};
    TX = Object.fromEntries(d.arcanos.map(a => { if (a.posse) SEUS[a.key] = { e: a.posse.estagio, orig: a.posse.original }; const t = a.detalhe; return [a.key, { breve: a.breve, aberto: !!t, rascunho: a.provisorio, descricao: t?.descricao || '', fisiologia: t?.fisiologia || '', exc: t?.excelente, def: t?.deficiente, estagios: t?.estagios || [] }] }));
    SEUS = Object.fromEntries(Object.entries(SEUS).sort((a, b) => !!b[1].orig - !!a[1].orig));
  }
  const busca = () => PONTE.busca('virtudes').then(r => { const antes = JSON.stringify(V) + erro; if (r.ok) { erro = ''; poeV(r.d) } else if (!V) erro = r.erro; return JSON.stringify(V) + erro !== antes });
  const mil = n => n.toLocaleString('pt-BR'), pl = (n, s, p) => `${mil(n)} ${n === 1 ? s : p}`, nomeE = (k, i) => TX[k].estagios[i]?.nome || '';
  const lamina = (k, i, { nome = true } = {}) => `<img class="fg" src="${PUB}${k}/emblema-320.webp" srcset="${PUB}${k}/emblema-320.webp 258w,${PUB}${k}/emblema-520.webp 419w,${PUB}${k}/emblema-768.webp 619w" sizes="(max-width:760px) 33vw, 200px" alt="" draggable="false"><img class="ml" src="${IMG}arcano.webp" alt="" draggable="false"><b class="nu${NUM[i].length > 3 ? ' l' : ''}">${NUM[i]}</b>${nome ? `<svg class="nm" viewBox="0 0 985 1514" aria-hidden="true"><path id="arP${k}" d="M190 1352Q493 1294 796 1352" fill="none"/><text text-anchor="middle" font-size="${AR[i][1].length > 13 ? 60 : 72}"><textPath href="#arP${k}" startOffset="50%">${AR[i][1]}</textPath></text></svg>` : ''}`;

  let estreou = '';
  const naTela = () => SIS.atual() === 'arcanos';
  function escolhaInicial(el) {
    const E = V.escolha, foto = JSON.stringify(E); let vivo = true;
    const tres = E.opcoes.map(o => AR.findIndex(a => a[0] === o.key)), nt = tres.length; let esc = null, ocupado = false;
    el.classList.add('cd-estado'); el.innerHTML = `<section class="ar-cer" aria-labelledby="arCt"><p class="ar-cer-k">${E.origem || 'Prêmio'}</p><h2 id="arCt">Escolha o seu Arcano</h2><p class="ar-cer-t">O narrador separou ${nt === 1 ? 'um Arcano' : ['', '', 'dois', 'três'][nt] + ' Arcanos'} para você. O que escolher vira o seu Arcano original, no Estágio 0, e não poderá ser trocado.</p>
<div class="ar-tres" ${estreou === foto ? '' : 'data-estreia'} role="radiogroup" aria-labelledby="arCt">${tres.map((i, n) => `<button type="button" role="radio" aria-checked="false" data-n="${n}" tabindex="${n ? -1 : 0}" aria-label="${NUM[i]}, ${AR[i][1]}" style="--n:${n}"><span class="tombo"><span class="ld costas"><img src="${IMG}arcano-costas.webp" alt=""></span><span class="ld ar-lam">${lamina(AR[i][0], i)}</span></span></button>`).join('')}</div>
<p class="ar-cer-b" id="arCb" aria-live="polite">Toque em um Arcano para conhecê-lo.</p><div class="botoes" id="arCx"></div></section>`;
    estreou = foto;
    const bs = [...el.querySelectorAll('[role=radio]')], X = el.querySelector('#arCx'), B = el.querySelector('#arCb'); let tt = 0, ts = 0;
    let tPoe = 0; const poe = n => { if (ocupado) return; tPoe = performance.now(); esc = n; bs.forEach((b, k) => { b.setAttribute('aria-checked', k === n); b.tabIndex = k === n ? 0 : -1; b.style.setProperty('--dx', k === n ? 1 - n : k === 1 ? n - 1 : 0) }); el.querySelector('.ar-tres').classList.add('tem'); B.innerHTML = E.opcoes[n].breve; pede(); SOM.tocar('seleciona', .7) };
    bs.forEach((b, n) => { b.onclick = () => { if (n === esc || performance.now() - tPoe > 350) poe(n) }; b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const j = (n + d + nt) % nt; poe(j); bs[j].focus() } });
    /* a escolha não volta atrás: primeiro toque pergunta (foco no Cancelar), e o Confirmar ignora o toque duplo */
    const pede = foco => { X.innerHTML = `<button type="button" class="bt sim" id="arCs" ${esc === null ? 'aria-disabled="true"' : ''}><span>Escolher</span></button>`; const S = X.firstChild; S.onclick = () => { if (esc === null) { SOM.tocar('erro', .4); return } pergunta() }; if (foco) S.focus({ preventScroll: true }) };
    const pergunta = () => { const nm = AR[tres[esc]][1], t0 = performance.now(); SOM.tocar('toque'); X.innerHTML = `<button type="button" class="bt"><span>Cancelar</span></button><button type="button" class="bt sim" id="arCs"><span>Confirmar<i class="nmc">: ${nm}</i></span></button>`; const [c, s] = X.children; s.setAttribute('aria-label', `Confirmar: ${nm}`); c.setAttribute('aria-label', `Cancelar. Confirmar ${nm} não poderá ser desfeito`); c.onclick = () => { SOM.tocar('fecha', .5); pede(true) }; s.onclick = () => { if (performance.now() - t0 > 350) confirmado() }; c.focus({ preventScroll: true }) };
    const confirmado = async () => { if (ocupado) return; ocupado = true; const [k, nm] = AR[tres[esc]]; X.innerHTML = '<p class="ar-cf" role="status" tabindex="-1">Aguarde…</p>'; X.firstChild.focus({ preventScroll: true }); const R = await PONTE.arcano({ action: 'arcano.escolher', escolha: E.id, arcano: k });
      if (!R.ok) {
        ocupado = false; SOM.tocar('erro', .5); if (vivo) { pede(true); X.insertAdjacentHTML('afterbegin', `<p class="ar-cf" role="alert">${R.erro}</p>`) } else SIS.falha(`${nm}: ${R.erro}`);
        await busca(); if (JSON.stringify(V && V.escolha) !== foto && naTela()) { if (vivo) SIS.falha(R.erro); SIS.refaz(true) } return;   // a escolha mudou no servidor: a tela acompanha
      }
      sel = tres[esc]; giroAcum = -sel * 360 / 22; if (R.d) poeV(R.d); else await busca(); if (!vivo) { SIS.toast(`${nm} agora é seu.`); if (naTela()) SIS.refaz(true); return }
      X.innerHTML = ''; SOM.tocar('sobe'); el.querySelector('.ar-tres').classList.add('feito'); B.innerHTML = `<b>${nm} agora é seu.</b>`; const r = bs[esc].getBoundingClientRect(); SIS.raios(r.left + r.width / 2, r.top + r.height / 2, SIS.cor('--ouro')); ts = setTimeout(() => SOM.tocar('premio'), 200);
      tt = setTimeout(() => { if (!el.isConnected) return; focar = true; SIS.refaz(true) }, calmo.matches ? 1200 : 2200) };
    pede(); const confere = () => busca().then(() => { if (vivo && !ocupado && JSON.stringify(V && V.escolha) !== foto) SIS.refaz(true) }); confere(); document.addEventListener('ponte-volta', confere);
    return () => { vivo = false; clearTimeout(tt); clearTimeout(ts); document.removeEventListener('ponte-volta', confere) };
  }

  document.addEventListener('destranca', () => { if (V && !V.liberado) { V = null; erro = '' } });
  SIS.cedo.arcanos = so => { if (!so || !V) busca() };
  SIS.telas.arcanos = {
    montar(el) {
      let vivo = true;
      if (!V || !V.liberado) {
        CD.estado(el, { titulo: 'Arcanos', ...(erro ? { k: 'A roda não abriu', texto: erro, tipo: 'erro', refaz: () => { erro = ''; SIS.refaz(true) } } : V ? { k: 'Ainda trancado', texto: V.motivo, tipo: 'trancado' } : { k: 'Alinhando os Arcanos…', tipo: 'carregando' }) });
        if (!erro) { const era = V; busca().then(mudou => { if (vivo && (mudou || !era && V)) SIS.refaz(true) }) }
        return () => { vivo = false };
      }
      if (V.escolha) return escolhaInicial(el);
      if (sel === null) { const o = Object.keys(SEUS)[0]; sel = o ? AR.findIndex(a => a[0] === o) : equipe ? 11 : 0; giroAcum = -sel * 360 / 22 }
      const n = AR.length, T = new Set(), depois = (f, ms) => { const id = setTimeout(() => { T.delete(id); f() }, ms); T.add(id); return id };
      el.innerHTML = `
<section class="ar-info sis-janela" id="arI" aria-labelledby="arIT">${CD.LUZ}${CD.cab('Arcano', '<span id="arN"></span>', 'arIT')}<div class="corpo" id="arIC"></div></section>
<div class="ar-roda" id="arR"><div class="ar-zona" id="roda"><i class="ar-aro" aria-hidden="true"></i><i class="ar-marca" aria-hidden="true"></i>
  <div class="giro" id="giro" role="listbox" aria-label="Os 22 Arcanos" aria-orientation="horizontal">${AR.map(([k, nm], i) => `<button type="button" class="lamina" role="option" data-i="${i}" style="--a:${i * 360 / n}deg"><span class="ct"><img class="fg" src="${PUB}${k}/selo-128.webp" alt="" loading="lazy" draggable="false"><img class="ml" src="${IMG}arcano-mini.webp" alt="" draggable="false"></span></button>`).join('')}</div>
  <button type="button" class="ar-centro ar-lam" id="arC" aria-haspopup="dialog"></button></div>
  <div class="ar-setas"><button type="button" class="cr-passa" id="arE" aria-label="Arcano anterior">${ICONE.voltar}</button><p id="arL" aria-hidden="true"></p><button type="button" class="cr-passa" id="arD" aria-label="Próximo Arcano">${ICONE.seta}</button></div></div>
<section class="ar-est sis-janela" id="arS" aria-labelledby="arST">${CD.LUZ}${CD.cab('Estágios', '', 'arST')}<div class="corpo" id="arSC"></div></section>
<p class="so-leitor" id="arAn" aria-live="polite"></p>`;
      const $ = s => el.querySelector(s), giro = $('#giro'), roda = $('#roda'), diz = t => { $('#arAn').textContent = ''; depois(() => $('#arAn').textContent = t, 60) };
      const chave = () => AR[sel][0], meu = (k = chave()) => SEUS[k], aberto = (k = chave()) => TX[k].aberto, gf = () => V.grandesFragmentos;
      let altar = null;
      const mede = () => roda.style.setProperty('--raio', roda.clientWidth * .432 + 'px');
      const aro = $('.ar-aro'); function gira() { giro.style.transform = `rotate(${giroAcum}deg)`; aro.style.transform = `rotate(${giroAcum * .4}deg)` }
      function laminas() { [...giro.children].forEach((l, i) => { const k = AR[i][0], s = i === sel, m = SEUS[k]; l.setAttribute('aria-selected', s); l.tabIndex = s ? 0 : -1; l.className = 'lamina' + (m ? ' seu' : equipe ? ' livre' : ' velado') + (m?.orig ? ' orig' : ''); l.setAttribute('aria-label', `${NUM[i]}, ${AR[i][1]}${m ? `, ${m.orig ? 'original' : 'despertado'}, Estágio ${NUM[m.e]}` : equipe ? '' : ', velado'}`) }) }
      let tPin = 0; function pintaCentro(anima) {
        clearTimeout(tPin); const C = $('#arC'), pin = () => { const k = chave(); C.innerHTML = lamina(k, sel); C.classList.toggle('velado', !aberto(k)); C.classList.toggle('orig', !!meu(k)?.orig); C.setAttribute('aria-label', aberto(k) ? `Abrir o altar: ${AR[sel][1]}` : `${AR[sel][1]}, velado. Ver`) };
        if (anima && !calmo.matches) { C.classList.remove('troca'); void C.offsetWidth; C.classList.add('troca'); tPin = depois(pin, 190) } else pin(); $('#arL').textContent = `${NUM[sel]} · ${AR[sel][1]}`;
      }
      /* confirmação no lugar do botão, com Cancelar: nada some sozinho */
      function confirma(box, rotulo, texto, travado, corpo, feito) {
        const manda = async b => { const k = chave(), nm = AR[sel][1], r = b.getBoundingClientRect(); box.innerHTML = '<p class="ar-cf" role="status" tabindex="-1">Aguarde…</p>'; box.firstChild.focus({ preventScroll: true }); const R = await PONTE.arcano({ ...corpo, arcano: k });
          // saiu da tela ou girou a roda enquanto esperava: o resultado é dito do mesmo jeito
          if (!vivo || chave() !== k) {
            if (R.ok && R.d) poeV(R.d); else await busca();
            if (!R.ok) SOM.tocar('erro', .5); SIS.toast(R.ok ? (corpo.action === 'arcano.evoluir' ? `${nm}: <strong>Estágio ${NUM[SEUS[k] ? SEUS[k].e : corpo.de + 1]}</strong> alcançado.` : `${nm} despertou. Estágio 0, A Essência.`) : `${nm}: ${R.erro}`);
            if (vivo) pinta(); else if (naTela()) SIS.refaz(true); return;
          }
          if (!R.ok) { SOM.tocar('erro', .5); if (chave() === k && box.isConnected) { ini(true); box.insertAdjacentHTML('afterbegin', `<p class="ar-cf" role="alert">${R.erro}</p>`) } else SIS.falha(R.erro); busca().then(mudou => { if (vivo && mudou) { SIS.falha(R.erro); SIS.refaz(true) } }); return }
          const de = V.fragmentos; if (!R.d) { await busca(); return SIS.refaz(true) } poeV(R.d); feito(r, de) };
        const ini = foco => { box.innerHTML = `<button type="button" class="bt sim" ${travado ? 'aria-disabled="true"' : ''}><span>${rotulo}</span></button>`; const b = box.firstChild; b.onclick = () => { if (travado) { SOM.tocar('erro', .5); b.classList.remove('nega'); void b.offsetWidth; b.classList.add('nega'); diz(travado); return } SOM.tocar('seleciona', .7); box.innerHTML = `<p class="ar-cf" id="arCf">${texto}</p><button type="button" class="bt" aria-describedby="arCf"><span>Cancelar</span></button><button type="button" class="bt sim" aria-describedby="arCf"><span>Confirmar</span></button>`; const [x, s] = box.querySelectorAll('button'), t0 = performance.now(); x.onclick = () => { SOM.tocar('fecha', .5); ini(true) }; s.onclick = ev => { if (performance.now() - t0 < 350) return; manda(ev.currentTarget) }; x.focus({ preventScroll: true }) }; if (foco) b.focus({ preventScroll: true }) }; ini();
      }
      function desperta() {
        const k = chave(); altar && altar.fecha(); SOM.tocar('sobe'); pinta(); $('#arC').classList.add('velado'); PG.vai(0);
        depois(() => { if (chave() !== k) return; const C = $('#arC'), r = C.getBoundingClientRect(); SOM.tocar('premio'); C.classList.remove('velado'); C.classList.add('acorda'); depois(() => C.classList.remove('acorda'), 1300); SIS.raios(r.left + r.width / 2, r.top + r.height / 2, SIS.cor('--ouro')) }, matchMedia('(max-width:760px)').matches ? 420 : 120); SIS.toast(`${AR[sel][1]} despertou. Estágio 0, A Essência.`); giro.children[sel].focus({ preventScroll: true });
      }
      function evolui(r, de) {
        const k = chave(), p = SEUS[k].e, c = de - V.fragmentos; SOM.tocar('sobe'); depois(() => SOM.tocar('premio'), 180);
        SIS.raios(r.left + r.width / 2, r.top, SIS.cor('--ouro')); SIS.estoura(r.left + r.width / 2, r.top, 46); { const C = $('#arC'); C.classList.remove('troca'); C.classList.add('sobe'); depois(() => C.classList.remove('sobe'), 750) } laminas(); pintaInfo(); pintaEstagios(p); SIS.toast(`${AR[sel][1]}: <strong>Estágio ${NUM[p]}</strong> alcançado.`); ($('#arEv button') || $('#arS .ar-esc button[data-e="' + p + '"]'))?.focus({ preventScroll: true });
        const f = $('#arFr'); if (f && c && !calmo.matches) { const t0 = performance.now(), a = t => { const x = Math.min(1, (t - t0) / 650); f.textContent = mil(Math.round(de - c * (1 - (1 - x) ** 3))); if (x < 1 && f.isConnected) requestAnimationFrame(a) }; requestAnimationFrame(a) }
      }
      function pintaInfo() {
        const k = chave(), m = meu(), ab = aberto(), lista = Object.entries(SEUS); $('#arN').textContent = NUM[sel];
        $('#arIC').innerHTML = `<div class="ar-topo"><img class="ar-sig${aberto(k) ? '' : ' velado'}" src="${PUB}${k}/selo-256.webp" alt=""><div><p class="ar-selo ${m ? (m.orig ? 'orig' : 'desp') : 'vel'}">${m ? (m.orig ? 'Seu Arcano original' : 'Arcano despertado') : equipe ? 'Aberto à equipe' : 'Velado'}</p><h3>${AR[sel][1]}</h3></div></div>
<p class="ar-breve">${TX[k].breve}</p>${ab ? `<button type="button" class="ar-abre" id="arAb"><span>Abrir o altar</span><small>Descrição, Fisiologia e Estágios</small></button>` : `<p class="ar-fecho">Selado. Só quem porta este Arcano conhece o resto.</p>`}
${!m && !equipe && !lista.some(([, x]) => x.orig) ? `<div class="ar-desp"><p>${V.semPrimeiro}</p></div>` : !m ? `<div class="ar-desp"><p>Despertar este Arcano o coloca no Estágio 0, A Essência, com evolução própria. ${lista.length ? 'Seu Arcano original continua definindo as Virtudes.' : ''}</p><p class="ar-falta">${equipe ? 'Para a equipe, sem custo.' : gf() < 1 ? 'Você não tem um Grande Fragmento Arcano.' : 'Custa <b>1 Grande Fragmento Arcano</b>.'}</p><div class="ar-bt" id="arDp"></div></div>` : ''}
<div class="ar-seus"><h4>Seus Arcanos</h4>${lista.length ? `<div>${lista.map(([a, v]) => { const i = AR.findIndex(x => x[0] === a); return `<button type="button" data-vai="${i}" class="${i === sel ? 'on' : ''}" ${i === sel ? 'aria-current="true"' : ''}><span class="ct"><img class="fg" src="${PUB}${a}/selo-128.webp" alt=""><img class="ml" src="${IMG}arcano-mini.webp" alt=""></span><span><b>${AR[i][1]}</b><small>${v.orig ? 'Original · ' : ''}Estágio ${NUM[v.e]}</small></span></button>` }).join('')}</div>` : '<p>Seu Arcano aparece quando o Anfitrião registrá-lo.</p>'}</div>
<dl class="ar-saldo"><div><dt>Fragmentos Arcanos</dt><dd id="arFr">${mil(V.fragmentos)}</dd></div><div><dt>Grandes Fragmentos</dt><dd>${gf()}</dd></div></dl>`;
        const A = $('#arAb'); if (A) A.onclick = () => abreAltar(); $('#arIC').querySelectorAll('[data-vai]').forEach(b => b.onclick = () => { const i = +b.dataset.vai; if (i !== sel) { vai(i); $(`[data-vai="${i}"]`)?.focus({ preventScroll: true }) } });
        const D = $('#arDp'); if (D) confirma(D, 'Despertar', equipe ? 'Despertar agora?' : 'Gastar 1 Grande Fragmento Arcano?', !equipe && gf() < 1 ? 'Você não tem um Grande Fragmento Arcano.' : '', { action: 'arcano.despertar' }, desperta);
      }
      function pintaEstagios(novo) {
        const k = chave(), m = meu(), ab = aberto(), e = m ? m.e : -1, S = $('#arSC'), p = e + 1, c = CUSTO[p], falta = m && p <= 7 && !equipe ? Math.max(0, c - V.fragmentos) : 0;
        S.innerHTML = `<ol class="ar-esc" style="--f:${m ? (novo ? novo - 1 : e) / 7 : 0}">${CUSTO.map((cu, i) => { const nm = nomeE(k, i), pode = m ? i <= e : equipe, est = pode ? (i === e ? 'Atual' : m ? 'Alcançado' : '') : i === p && m ? 'Próximo' : '';
          const dentro = `<b class="ro">${NUM[i]}</b><span class="no">${ab ? (nm || (pode ? `Estágio ${NUM[i]}` : 'Ainda não revelado')) : i ? '' : 'A Essência'}</span>${pode ? `<small>${est}</small>` : `<small class="cu">${cu ? mil(cu) : ''}</small>`}`;
          return `<li class="${pode ? (i === e ? 'agora' : 'feito') : i === p && m ? 'prox' : 'longe'}${i === novo ? ' novo' : ''}" ${i === e ? 'aria-current="step"' : ''}>${pode ? `<button type="button" data-e="${i}" aria-label="Estágio ${NUM[i]}, ${nm || 'ainda não revelado'}${est ? ', ' + est.toLowerCase() : ''}. Ler">${dentro}</button>` : `<div><span class="so-leitor">Estágio </span>${dentro}<span class="so-leitor">${cu ? ' Fragmentos Arcanos' : ''}${ab ? '' : ', velado'}</span></div>`}</li>` }).join('')}</ol>
${!m ? `${equipe ? '' : '<p class="ar-prox">Os números são o preço de cada Estágio, em Fragmentos Arcanos.</p>'}` : p > 7 ? `<p class="ar-prox fim">Estágio VII alcançado. Não há Estágio além deste.</p>` : `<p class="ar-prox">Próximo: <b>Estágio ${NUM[p]}</b>${nomeE(k, p) ? `, ${nomeE(k, p)}` : ''}. ${equipe ? 'Para a equipe, sem custo.' : falta ? `Faltam <b>${pl(falta, 'Fragmento Arcano', 'Fragmentos Arcanos')}</b>.` : `Custa <b>${mil(c)} Fragmentos Arcanos</b>.`}</p><div class="ar-bt" id="arEv"></div>${m.orig ? '<p class="ar-nota">Este é o seu Arcano original: ao evoluir, os Pontos de Potencial acumulados se espalham pelas Virtudes.</p>' : ''}`}`;
        if (novo) { const O = S.querySelector('.ar-esc'); void O.offsetWidth; getComputedStyle(O, '::after').transform; O.style.setProperty('--f', e / 7) }
        S.querySelectorAll('[data-e]').forEach(b => b.onclick = () => abreAltar(+b.dataset.e)); const E = $('#arEv'); if (E) confirma(E, 'Evoluir', equipe ? `Passar ao Estágio ${NUM[p]}, sem custo.` : `Gastar ${mil(c)} Fragmentos Arcanos? Você tem ${mil(V.fragmentos)} e fica com ${mil(V.fragmentos - c)}.`, falta ? `Faltam ${pl(falta, 'Fragmento Arcano', 'Fragmentos Arcanos')}.` : '', { action: 'arcano.evoluir', de: e }, evolui);
      }
      function pinta(anima) { laminas(); pintaCentro(anima); pintaInfo(); pintaEstagios() }
      /* o altar: a figura inteira e os textos em páginas */
      function abreAltar(estagio) {
        if (altar && altar.viva()) return; const k = chave(), m = meu(), t = TX[k], ab = aberto(k), at = m ? m.e : 0; let e = estagio ?? at, solta = null;
        altar = CD.sobre({ cls: 'al-veu', rotulo: `Altar: ${AR[sel][1]}`, foco: ab ? '.cd-abas [aria-selected=true]' : '#alX', aoFechar() { solta && solta(); altar = null },
          html: `<div class="al-cena ${ab ? '' : 'velado'}" aria-hidden="true"><i class="aro"></i><i class="halo"></i><img src="${PUB}${k}/emblema-1240.webp" srcset="${PUB}${k}/emblema-520.webp 419w,${PUB}${k}/emblema-768.webp 619w,${PUB}${k}/emblema-1240.webp 1000w" sizes="(max-width:760px) ${ab ? '29vh' : '340px'}, (max-height:560px) 76vh, 760px" alt="" draggable="false"></div><button type="button" class="al-x" id="alX" aria-label="Fechar o altar">${ICONE.fechar || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'}</button>
<section class="al-jan sis-janela ${ab ? '' : 'selado'}">${CD.LUZ}<p class="al-k ${m || equipe ? '' : 'vel'}">${NUM[sel]} · ${m ? (m.orig ? 'Seu Arcano original' : 'Arcano despertado') : equipe ? 'Aberto à equipe' : 'Velado'}</p><h2>${AR[sel][1]}</h2><div class="sis-div" aria-hidden="true"></div>${ab ? '<div id="alAb"></div><div class="cd-painel" id="alPn"></div>' : `<p class="ar-breve">${t.breve}</p><p class="ar-fecho">Selado. Só quem porta este Arcano conhece o resto.</p>`}</section>` });
        const J = altar.J, Q = s => J.querySelector(s); Q('#alX').onclick = () => altar.fecha(); if (!ab) return;
        const texto = s => String(s).split(/\n{2,}|\n/).filter(Boolean).map(x => /^\*[^*]+\*$/.test(x.trim()) && !/[.!?…:]\*$/.test(x.trim()) ? `<h4>${x.trim().slice(1, -1)}</h4>` : `<p>${x.replace(/\*([^*]+)\*/g, '<b>$1</b>')}</p>`).join('');
        CD.abas(Q('#alAb'), Q('#alPn'), [['est', 'Estágios'], ['desc', 'Descrição'], ['fis', 'Fisiologia']], 'est', id => { solta && solta(); solta = null; const P = Q('#alPn'); P.innerHTML = '';
          if (id === 'est') { P.innerHTML = `<div class="al-tr" role="group" aria-label="Estágios">${CUSTO.map((c, i) => { const pode = equipe || !m || i <= m.e; return `<button type="button" data-e="${i}" class="${pode ? '' : 'vel'}" aria-pressed="false" aria-label="Estágio ${NUM[i]}">${NUM[i]}</button>` }).join('')}</div><h3 id="alN"></h3><div class="al-tx" id="alT"></div>`;
            const poe = (i, som) => { e = i; P.querySelectorAll('.al-tr button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const pode = equipe || !m || i <= m.e, s = t.estagios[i]; Q('#alN').innerHTML = s.nome || `Estágio ${NUM[i]}`; solta && solta(); solta = CD.leitor(Q('#alT'), !pode && !s.nome ? '<p class="vz">Ainda não revelado.</p>' : !pode ? '<p class="vz">O que este Estágio desperta se revela quando você chegar a ele.</p>' : s.texto || s.linha ? (s.texto && s.linha ? texto(s.linha) : '') + texto(s.texto || s.linha) : '<p class="vz">Ainda sem texto.</p>', `Estágio ${NUM[i]}`); if (som) SOM.tocar('passa', .5) };
            P.querySelectorAll('.al-tr button').forEach(b => b.onclick = () => poe(+b.dataset.e, true)); poe(e) }
          else { P.innerHTML = `${id === 'fis' && t.exc && t.def ? `<dl class="al-af"><div><dt>Mais natural</dt><dd>${NAIPE[t.exc]}</dd></div><div><dt>Mais custosa</dt><dd>${NAIPE[t.def]}</dd></div></dl>` : ''}<div class="al-tx" id="alT"></div>`; solta = CD.leitor(Q('#alT'), texto(id === 'desc' ? t.descricao : t.fisiologia), id === 'desc' ? 'Descrição' : 'Fisiologia'); if (t.rascunho) P.insertAdjacentHTML('beforeend', '<p class="al-rasc">Rascunho: o texto deste Arcano ainda não é do dono.</p>') } });
        requestAnimationFrame(() => J.querySelector('.cd-abas [aria-selected=true]')?.focus({ preventScroll: true }));
      }
      let tmA = null; const anuncia = () => { clearTimeout(tmA); tmA = depois(() => diz(giro.children[sel].getAttribute('aria-label')), 420) };
      function vai(i, { som = true, leve = false, foco } = {}) {
        const j = ((i % n) + n) % n, d = ((j - sel) % n + n + n / 2) % n - n / 2; sel = j; giroAcum -= d * 360 / n; gira();
        if (leve) { laminas(); $('#arL').textContent = `${NUM[sel]} · ${AR[sel][1]}`; return } if (som) SOM.tocar('rolar', .8); pinta(true); if (!foco) anuncia(); if (foco) giro.children[sel].focus({ preventScroll: true });
      }
      /* arrastar gira a roda pelo ângulo do dedo; solta e encaixa na lâmina mais perto */
      let g = null, arr = false, tk = 0; const angulo = e => { const r = roda.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI };
      roda.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; const R = roda.getBoundingClientRect(); g = { id: e.pointerId, lado: Math.hypot(e.clientX - R.left - R.width / 2, e.clientY - R.top - R.height / 2) < R.width * .2, g0: giroAcum, s0: sel, x: e.clientX, y: e.clientY, soma: 0, ult: angulo(e) }; arr = false });
      roda.addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; if (e.pointerType === 'mouse' && !e.buttons) return larga(); if (!arr && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) { arr = true; clearTimeout(tPin); roda.classList.add('segura'); try { roda.setPointerCapture(e.pointerId) } catch {} } if (!arr) return;
        const a = angulo(e); let d = a - g.ult; if (d > 180) d -= 360; if (d < -180) d += 360; g.ult = a; if (g.lado) g.soma = (e.clientX - g.x) * 360 / n / 38; else { const R = roda.getBoundingClientRect(); if (Math.hypot(e.clientX - R.left - R.width / 2, e.clientY - R.top - R.height / 2) > R.width * .16) g.soma += d } giroAcum = g.g0 + g.soma; gira(); const novo = ((Math.round(-giroAcum / (360 / n)) % n) + n) % n; if (novo !== sel) { sel = novo; laminas(); $('#arL').textContent = `${NUM[sel]} · ${AR[sel][1]}`; SOM.tocar('passa', .3) } });
      const larga = e => { if (!g || (e && e.pointerId !== g.id)) return; const s0 = g.s0; g = null; roda.classList.remove('segura'); if (arr) { giroAcum = Math.round(giroAcum / (360 / n)) * 360 / n; gira(); if (sel !== s0) { SOM.tocar('rolar', .7); pinta(true); anuncia() } else pintaCentro(false) } setTimeout(() => { arr = false }, 0) };
      roda.addEventListener('pointerup', larga); roda.addEventListener('pointercancel', larga);
      [...giro.children].forEach((l, i) => { l.onclick = () => { if (arr) return; if (i === sel) abreAltar(); else vai(i) }; l.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const t = performance.now(); if (e.repeat && t - tk < 160) return; tk = t; vai(sel + d, { foco: true }) } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); vai(e.key === 'Home' ? 0 : n - 1, { foco: true }) } } });
      $('#arE').onclick = () => vai(sel - 1); $('#arD').onclick = () => vai(sel + 1); $('#arC').onclick = () => { if (!arr) abreAltar() }; $('#arC').addEventListener('animationend', e => { if (e.animationName === 'arTroca') e.currentTarget.classList.remove('troca') });
      mede(); giro.style.transition = aro.style.transition = 'none'; gira(); requestAnimationFrame(() => requestAnimationFrame(() => { giro.style.transition = aro.style.transition = '' })); pinta(false);
      const PG = SIS.paginas(el, [[$('#arR'), 'Roda', { ordem: 0 }], [$('#arI'), 'Arcano', { ordem: 1 }], [$('#arS'), 'Estágios', { ordem: 2 }]]), ro = new ResizeObserver(mede); ro.observe(roda);
      if (focar) { focar = false; giro.children[sel].focus({ preventScroll: true }) }
      const confere = () => busca().then(mudou => { if (vivo && mudou) SIS.refaz(true) }); confere(); document.addEventListener('ponte-volta', confere);
      return () => { vivo = false; document.removeEventListener('ponte-volta', confere); PG.solta(); ro.disconnect(); T.forEach(clearTimeout); altar && altar.v.remove() };
    }
  };
})();

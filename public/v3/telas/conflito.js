/* Evento de Conflito · a fenda. Companhia de Despertados × Ordem Ortodoxa (textos literais em conflito-dados.js; direção em DIRECAO-CONFLITO.md).
   Sem lado: a escolha e a leitura de cada organização; prêmios e placar ocultos. Com lado: Marcos, Loja de Karma e Conheça.
   Tudo vem do servidor (/api/conflito): o placar só chega no sábado ou no fim da temporada. */
(function () {
  const { SOM, ICONE, calmo } = SIS, { TX, LADOS, visto } = CONFLITO;
  const IMG = n => `/v3/img-conflito/${n}.webp`, K = n => n.toLocaleString('pt-BR').replace('-', '−'), outro = k => k === 'ordem' ? 'companhia' : 'ordem', ROM = ['I', 'II', 'III', 'IV', 'V'];
  const cel = matchMedia('(max-width:760px)'), FOTO = document.documentElement.classList.contains('foto'), P = a => a.map(t => `<p>${t}</p>`).join('');
  const PREMIO = (t, k) => /horas de Tempo/.test(t) ? 'p-tempo' : /Dracma/.test(t) ? 'p-dracma' : /Carta Rara/.test(t) ? 'p-carta' : /Pacote Especial/.test(t) ? (k === 'ordem' ? 'loja-pacote-reliquias' : 'loja-pacote-companhia') : /Pacote/.test(t) ? 'p-pacote' : /Música/.test(t) ? 'p-musica' : /Fragmento/.test(t) ? 'p-fragmento' : 'p-moldura';
  const SEDE = { companhia: 'credencial', ordem: 'lacre' }, MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const falta = ms => { ms = Math.max(0, ms); const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d ? `${d}d ${h}h` : `${h}h ${String(m).padStart(2, '0')}min` };
  /* o dia vira à meia-noite de Brasília, esteja a pessoa onde estiver */
  const BR = 3 * 36e5, noBr = ms => new Date(ms - BR), sabado = ms => { const d = noBr(ms); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7 || 7)) + BR };
  const romano = n => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v } return s }, ''), pl = (n, a, b) => `${K(n)} ${n === 1 ? a : b}`;
  const CONFLITO_IDEM = {};
  /* pedidos sem resposta: se a releitura mostra que entraram, o mesmo pedido volta (não vale duas vezes) para trazer o Tempo dele */
  const PERDIDOS = new Map(), guarda = (c, entrou) => PERDIDOS.set(JSON.stringify(c), { c, entrou }), achei = c => PERDIDOS.delete(JSON.stringify(c));
  const bt = (id, t, c = '', x = '') => `<button type="button" class="bt ${c}" id="${id}" ${x}><span>${t}</span></button>`;

  const CENA = `<div class="cf-cena" aria-hidden="true"><picture class="cf-ceu"><source media="(max-width:760px)" srcset="${IMG('cena-v')}"><img src="${IMG('cena-h')}" alt="" fetchpriority="high"></picture><i class="cf-brasa"></i><i class="cf-noite"></i><picture><source media="(max-width:760px),(max-height:520px)" srcset="${IMG('cia-m')}"><img class="cf-fig cia" src="${IMG('cia')}" alt=""></picture><picture><source media="(max-width:760px),(max-height:520px)" srcset="${IMG('ord-m')}"><img class="cf-fig ord" src="${IMG('ord')}" alt=""></picture><i class="cf-luz"></i></div>`;

  let ULT = null;   // o que veio da última vez: voltar à tela não espera (ela abre com isso e relê por trás)
  SIS.cedo.conflito = () => { PONTE.busca('conflito') };
  SIS.telas.conflito = {
    /* busca no servidor e pinta; se a temporada vira com a tela aberta, começa de novo */
    montar(el) {
      let viva = true, fora = null, te = 0;
      const vazia = () => { clearTimeout(te); el.classList.remove('cd-estado', 'ce-tranca'); [...el.children].forEach(n => n.tagName !== 'H1' && !n.classList.contains('cf-cena') && n.remove()) };
      const fundo = () => { if (!el.querySelector('.cf-cena')) el.insertAdjacentHTML('afterbegin', CENA); el.dataset.cam = 'meio'; el.dataset.lado = '' };
      const diz = o => { const tinha = el.contains(document.activeElement), h = el.querySelector('h1'), c = el.querySelector('.cf-cena'); CD.estado(el, { titulo: 'Conflito', ...o }); if (h) el.prepend(h); if (c) el.prepend(c); fundo(); if (tinha && h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } };
      const abre = async foco => {
        fora && fora(); fora = null; vazia(); fundo(); te = setTimeout(() => viva && diz({ k: 'Abrindo…', tipo: 'carregando' }), 180);
        const r = await PONTE.busca('conflito'); if (!viva) return; vazia();
        if (!r.ok) diz({ k: 'Sem resposta', texto: r.erro, tipo: 'erro', refaz: () => abre(true) });
        else if (!r.d.temporada) { diz({ k: 'Fora de temporada', texto: r.d.proxima ? `A próxima temporada começa em ${falta(r.d.proxima - r.d.agora)}.` : 'O Evento de Conflito abre com a próxima temporada.', tipo: 'fora', selo: IMG('p-tempo') }); if (r.d.proxima) te = setTimeout(() => viva && abre(), Math.min(36e5, Math.max(5e3, r.d.proxima - r.d.agora + 3e3))) }
        else fora = tela(el, r.d, abre);
        if (foco) { const h = el.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } }
      };
      if (ULT && Date.now() - ULT.em < 6e5) { fundo(); fora = tela(el, { ...ULT.d, agora: ULT.d.agora + Date.now() - ULT.em }, abre, true) } else abre(); return () => { viva = false; clearTimeout(te); fora && fora() };
    }
  };
  function tela(el, D, deNovo, velha) {
      const TEMP = 'Temporada ' + romano(D.temporada.numero), ts = []; let viva = true, limpa = null, aba = 'marcos', tira = null, ver = null, sel = -1, texto = null, apurando = null, ultimo = null, tk = 0, J0 = null, perdeu = false, lendo = false;
      const depois = (f, ms) => { const t = setTimeout(() => viva && f(), ms); ts.push(t); return t }, $ = s => el.querySelector(s);
      /* o relógio é o do servidor */
      let off = D.agora - Date.now(), fim, aberta, placar; const agora = () => Date.now() + off, ate = ms => falta(ms - agora());
      const le = d => { D = d; ULT = { d, em: Date.now() }; off = d.agora - Date.now(); fim = d.temporada.encerrada; aberta = !!d.placar; placar = d.placar || { companhia: 0, ordem: 0 } }; le(D);
      /* o dia ou a temporada viraram: é hora de perguntar de novo ao servidor */
      const hora = () => `${agora() >= D.temporada.acaba}${noBr(agora()).getUTCDay() === 6}${!!D.proxima && agora() >= D.proxima}`; let estado = hora();
      /* o lado ou a temporada mudaram por fora (outro aparelho, a virada): a tela recomeça inteira */
      const outra = d => !!d && (!d.temporada || d.temporada.numero !== D.temporada.numero || d.lado !== D.lado), recomeca = () => deNovo(true);
      /* a última apuração é o fim da temporada, mesmo que não caia num sábado */
      const apuraEm = () => Math.min(sabado(agora()), D.temporada.acaba), ultima = () => D.temporada.acaba < sabado(agora());
      const cam = k => { el.dataset.cam = k; el.dataset.lado = D.lado || ver || '' };
      const solta = () => { limpa && limpa(); limpa = null };
      const barra = (k, n) => queueMicrotask(() => { if (!viva) return; const a = document.querySelector('#tituloK'), b = document.querySelector('#tituloN'); if (a) a.textContent = k.toUpperCase(); if (b) b.textContent = n });
      el.insertAdjacentHTML('beforeend', `<div class="cf-mesa" id="cfM"></div><p class="so-leitor" role="status" id="cfF"></p>`);
      /* o voltar do celular: a janela cuida dela mesma (compendio.js); a leitura tem a camada dela */
      const voltaEscolha = () => { SOM.tocar('fecha', .7); escolha(ver === 'ordem' ? '#cfOrd' : '#cfCia') }, tranca = () => { if (!tira) tira = SIS.camada(() => { tira = null; if (viva && ver) voltaEscolha() }) }, destranca = () => { if (tira) { tira(); tira = null } };
      const aoTeclar = e => { if (e.key === 'Escape' && !e.repeat && ver && !J0) { e.preventDefault(); voltaEscolha() } }; el.addEventListener('keydown', aoTeclar);
      const jan = o => {
        const f = o.aoFechar, T = document.querySelector('#toasts'); if (T) T.textContent = '';
        const O = J0 = CD.sobre({ ...o, aoFechar() { if (J0 === O) J0 = null; f && f(); depois(() => bate(), 320) } }), ds = [...O.J.querySelectorAll('.cf-dlg>p,.cf-dlg>dl')]; ds.forEach((n, i) => n.id = 'cfDs' + i); if (ds.length) O.J.setAttribute('aria-describedby', ds.map(n => n.id).join(' ')); return O;
      };
      const LER = '(min-width:761px) and (min-height:521px)';
      const fala = t => { const f = $('#cfF'); f.textContent = ''; depois(() => f.textContent = t, 60) };

      /* ================= a escolha ================= */
      function escolha(foco) {
        solta(); ver = null; cam('meio'); barra(TEMP, 'Evento de Conflito'); destranca();
        $('#cfM').innerHTML = fim ? `<header class="cf-tit"><h2>Conflito</h2><p>Temporada encerrada${lider() ? `: supremacia da ${LADOS[lider()].curto}` : ''}</p></header><section class="cf-esc sis-janela" aria-label="Fim da temporada">${CD.LUZ}<div class="corpo"><p>Você não apoiou nenhum lado nesta temporada.</p><div class="cf-bts um">${bt('cfEv', 'Sobre o evento')}</div></div></section>`
          : `<header class="cf-tit"><h2>Conflito</h2><p><span id="cfRel">${ate(D.temporada.acaba)}</span> até o fim da temporada</p></header>
<button type="button" class="cf-alvo cia" tabindex="-1" aria-hidden="true"></button><button type="button" class="cf-alvo ord" tabindex="-1" aria-hidden="true"></button>
<section class="cf-esc sis-janela" aria-label="Escolha um lado">${CD.LUZ}<div class="corpo"><p class="cf-abre">${TX.abertura.replace('. ', '. <span>')}</span></p><p class="cf-perg">${TX.pergunta}</p><div class="cf-bts">${bt('cfCia', 'Companhia <small>de Despertados</small>', 'cia')}${bt('cfOrd', 'Ordem <small>Ortodoxa</small>', 'ord')}</div><button type="button" class="cf-link" id="cfEv">Como funciona o evento</button></div></section>`;
        $('#cfEv').onclick = () => { SOM.tocar('toque'); evento() };
        if (!fim) [['cia', 'companhia', '#cfCia'], ['ord', 'ordem', '#cfOrd']].forEach(([c, k, b]) => {
          const abre = () => { SOM.tocar('toque'); leitura(k, true) }, acende = on => { on ? el.dataset.olha = k : delete el.dataset.olha };
          for (const n of [$(b), $('.cf-alvo.' + c)]) { n.onclick = abre; n.onpointerenter = e => { if (e.pointerType === 'mouse') acende(true) }; n.onpointerleave = n.onpointercancel = () => acende(false); n.onpointerdown = () => acende(true) }
          $(b).onfocus = () => { if ($(b).matches(':focus-visible')) acende(true) }; $(b).onblur = () => acende(false);
        });
        if (foco) $(foco)?.focus({ preventScroll: true });
      }
      /* ler sobre uma organização antes de apoiar */
      function leitura(k, foco) {
        solta(); delete el.dataset.olha; ver = k; cam(k); tranca(); for (const s of Object.values(SEDE)) new Image().src = IMG(s); barra(TEMP, LADOS[k].nome);
        $('#cfM').innerHTML = `<section class="cf-jan sis-janela" aria-label="Conheça as organizações">${CD.LUZ}<div class="cf-abas" id="cfAb"></div><div class="cf-pn" id="cfPn"></div><div class="cf-bts pe">${bt('cfVolta', 'Voltar')}${bt('cfApoia', '', 'sim')}</div></section>`;
        CD.abas($('#cfAb'), $('#cfPn'), [['companhia', 'Companhia'], ['ordem', 'Ordem']], k, id => {
          solta(); ver = id; cam(id); barra(TEMP, LADOS[id].nome); $('#cfApoia span').textContent = `Apoiar a ${LADOS[id].curto}`;
          $('#cfPn').innerHTML = `<h2 class="cf-h"><img src="${IMG('brasao-' + id)}" alt="">${LADOS[id].nome}</h2><div class="cf-tx"></div>`; limpa = CD.leitor($('.cf-tx'), P(LADOS[id].texto), LADOS[id].nome, LER);
        });
        $('#cfVolta').onclick = voltaEscolha;
        $('#cfApoia').onclick = () => { SOM.tocar('toque'); D.ant && D.ant !== ver ? trocar(D.ant, ver) : apoiar(ver) };
        if (foco) $('#cfAb [aria-selected=true]').focus({ preventScroll: true });
      }
      function evento(t = 'Como funciona o evento', texto = regras()) {
        let fecha; const O = jan({ cls: 'cf-veu ' + (D.lado || ''), rotulo: t, foco: '#cfOx', aoFechar() { fecha && fecha() }, html: `<section class="cf-dlg largo sis-janela">${CD.LUZ}<h2>${t}</h2><div class="cf-tx"></div><div class="cf-bts um">${bt('cfOx', 'Fechar')}</div></section>` });
        fecha = CD.leitor(O.J.querySelector('.cf-tx'), texto, t, LER); O.J.querySelector('#cfOx').onclick = O.fecha;
      }
      /* de onde vem o Karma: os números são os da Mesa; com lado, as missões mostram quanto falta */
      const ganhar = () => {
        const V = D.valores, m = D.missoes, vai = k => m ? ` <b class="cf-nb">${Math.min(m[k], V.missoes[k].alvo)} de ${V.missoes[k].alvo}</b>` : '', J = V.jogo, d = V.dv;
        const mi = [['partidas', n => `Jogue ${pl(n, 'partida', 'partidas')} contra outras pessoas`], ['presenca', n => `Marque presença em ${pl(n, 'dia', 'dias')}`], ['voto', n => `Participe de ${pl(n, 'Deadly Vote', 'Deadly Votes')}`]].filter(([k]) => V.missoes[k].karma);
        return `<h3>Como ganhar Karma</h3>${D.lado ? '' : '<p>O Karma só conta depois que você escolhe um lado.</p>'}<p><strong>Deadly Votes:</strong> ${K(d.participar)} por participar e mais ${K(d.sobreviver)} por sobreviver.</p><p><strong>Sala de Jogos:</strong> ${K(J.vitoria)} por vitória, ${K(J.empate)} por empate e ${K(J.derrota)} por derrota contra outras pessoas, até ${K(J.limite)} por dia.</p>${mi.length ? `<p><strong>Missões da semana</strong>, de segunda a domingo:</p>${mi.map(([k, f]) => `<p class="cf-mi">${f(V.missoes[k].alvo)}: ${K(V.missoes[k].karma)} de Karma.${vai(k)}</p>`).join('')}` : ''}`;
      };
      const regras = () => `<p>${TX.abertura}</p>${ganhar()}<h3>Marcos</h3>${P(TX.marcos)}<h3>Apuração semanal</h3><p>${TX.apuracao}</p><h3>Loja de Karma</h3>${P(TX.loja)}<h3>Fidelidade</h3><p>${TX.troca}</p><p>${TX.fidelidade}</p><p>A troca vale uma vez por temporada e custa metade do Karma ganho nela, a não ser que você já tenha completado as três temporadas.</p>`;

      /* ================= apoiar e trocar ================= */
      function apoiar(k) {
        const L = LADOS[k], O = jan({ cls: 'cf-veu ' + k, rotulo: `Apoiar a ${L.nome}`, foco: '#cfOn', html: `<section class="cf-dlg sis-janela">${CD.LUZ}<img class="cf-bra" src="${IMG('brasao-' + k)}" alt=""><h2>Apoiar a ${L.curto}?</h2><p>Os Marcos e a loja dela se abrem para você.</p><p class="cf-fid"><strong>Fidelidade:</strong> ${TX.fidelidade}</p><div class="cf-bts">${bt('cfOn', 'Agora não')}${bt('cfOs', 'Apoiar', 'sim')}</div></section>` });
        O.J.querySelector('#cfOn').onclick = O.fecha; manda(O, '#cfOs', { action: 'lado', lado: k }, r => { ver = null; O.fecha(); firma(k, r.d) });
      }
      /* um pedido por vez; se o servidor recusa, a janela diz por quê e a tela de trás acompanha */
      function manda(O, sel, corpo, feito, falhou) {
        const b = O.J.querySelector(sel), t = b.querySelector('span').innerHTML; let indo = false;
        b.onclick = async () => {
          if (indo || b.getAttribute('aria-disabled') === 'true') return; indo = true; b.setAttribute('aria-busy', 'true'); b.querySelector('span').textContent = 'Aguarde…';
          const r = await PONTE.conflito(corpo); indo = false; const acao = corpo.action; if (acao === 'comprar') { if (r.rede) { const n = comprei(corpo.item), T0 = D.temporada.numero; guarda(corpo, d => d.temporada.numero === T0 && (d.compras[corpo.item] || 0) > n) } else { achei(corpo); delete CONFLITO_IDEM[corpo.item] } }
          if (!viva) { if (r.ok) SIS.toast('Pedido concluído.'); return }
          if (r.ok && !r.d || r.rede) perdeu = true; 
          if (outra(r.d) && !(r.ok && acao === 'lado')) { SOM.tocar(r.ok ? 'confirma' : 'erro', .5); r.ok ? SIS.toast('Pedido concluído.') : SIS.falha(r.erro); if (O.viva()) O.fecha(); return recomeca() }
          if (r.d) le(r.d); if (r.ok) return feito(r);
          b.removeAttribute('aria-busy'); b.querySelector('span').innerHTML = t; SOM.tocar('erro', .5); if (!O.viva()) return SIS.falha(r.erro);
          let e = O.J.querySelector('.cf-recusa'); if (!e) { e = document.createElement('p'); e.className = 'cf-recusa'; e.setAttribute('role', 'alert'); O.J.querySelector('.cf-bts').before(e) } e.textContent = ''; setTimeout(() => { e.innerHTML = r.erro }, 60);
          if (!r.rede) { perdeu = true; b.remove(); O.J.querySelector('.cf-bts').classList.add('um'); const n = O.J.querySelector('#cfOn'); n.querySelector('span').textContent = 'Voltar'; n.focus({ preventScroll: true }); falhou && falhou() }
        };
      }
      const feitas = () => D.feitas;
      const pips = (k, n) => `<span class="cf-pips" aria-hidden="true">${[0, 1, 2].map(i => `<img class="${i < n ? 'on' : ''}" src="${IMG((k === 'ordem' ? 'vela' : 'placa') + (i < n ? '-acesa' : ''))}" alt="">`).join('')}</span>`;
      function trocar(de, k) {
        const n = feitas(), pen = D.lado ? D.pen : 0, O = jan({ cls: 'cf-veu ' + de, rotulo: 'Trocar de lado', foco: '#cfOn', html: `<section class="cf-dlg troca sis-janela">${CD.LUZ}<div class="cf-racha" aria-hidden="true"><img src="${IMG('brasao-' + de)}" alt=""><img src="${IMG('brasao-' + de)}" alt=""></div><h2>Trocar de lado</h2>${pips(de, n)}<p class="cf-seg">${n} de 3 temporadas seguidas com a ${LADOS[de].curto}</p><p><strong>Fidelidade:</strong> ${TX.fidelidade}</p>${pen ? `<dl><div><dt>Seu Karma</dt><dd>${K(D.karma)} <i aria-hidden="true">→</i><span class="so-leitor">fica</span> <b class="${D.karma - pen < 0 ? 'neg' : ''}">${K(D.karma - pen)}</b></dd></div></dl>` : ''}${D.lado ? '<p class="cf-uma">Você só pode trocar uma vez por temporada.</p>' : ''}<p class="cf-certeza">${TX.certeza}</p><div class="cf-bts">${bt('cfOn', 'Ficar')}${bt('cfOs', `Ir para a ${LADOS[k].curto}`, 'sim ' + k)}</div></section>` });
        O.J.querySelector('#cfOn').onclick = O.fecha;
        manda(O, '#cfOs', D.lado ? { action: 'lado', lado: k, de, pen } : { action: 'lado', lado: k }, r => { ver = null; O.fecha(); firma(k, r.d, true, r.pen) });
      }
      function firma(k, d, troca, pen) {
        if (!d) return deNovo(true); destranca(); texto = null; aba = 'marcos'; sel = -1; solta(); cam(k); ver = null; $('#cfM').innerHTML = ''; const H = el.querySelector('h1'); if (H) { H.tabIndex = -1; H.focus({ preventScroll: true }) } const avisa = () => pen && SIS.toast(`Penalidade de <strong>${K(pen)} Karma</strong>`);
        fala(`Você apoia a ${LADOS[k].nome}.`); const S = document.createElement('div'); S.className = 'cf-carimbo ' + k; S.setAttribute('aria-hidden', 'true'); S.innerHTML = `<img src="${IMG(SEDE[k])}" alt=""><b>${LADOS[k].nome}</b>`;
        if (calmo.matches) { SOM.tocar('confirma'); painel(true); avisa(); return }
        const t0 = troca ? 700 : 260; el.classList.add('carimba'); let acabou = false;
        const acaba = () => { if (acabou) return; acabou = true; el.removeEventListener('pointerdown', acaba); S.classList.add('sai'); el.classList.remove('carimba', 'bateu'); painel(true); avisa(); depois(() => S.remove(), 350) };   // um toque pula direto para o painel
        depois(() => { if (!acabou) { el.append(S); el.addEventListener('pointerdown', acaba) } }, t0); depois(() => { if (acabou) return; el.classList.add('bateu'); SOM.tocar('confirma'); const r = S.getBoundingClientRect(); SIS.estoura(r.left + r.width / 2, r.top + r.height * .4, 40, k === 'ordem' ? '#ffb14a' : '#8fe3ff') }, t0 + 420); depois(acaba, t0 + 1650);
      }

      /* ================= com lado: Marcos, Loja, Conheça ================= */
      function painel(foco) {
        solta(); cam(D.lado); barra(LADOS[D.lado].nome, 'Evento de Conflito');
        $('#cfM').innerHTML = `<section class="cf-jan sis-janela" aria-label="${LADOS[D.lado].nome}">${CD.LUZ}<div class="cf-abas" id="cfAb"></div><div class="cf-pn" id="cfPn"></div></section>`; if (!calmo.matches) $('.cf-jan').classList.add('nasce');
        CD.abas($('#cfAb'), $('#cfPn'), [['marcos', 'Marcos'], ['loja', 'Loja de Karma'], ['conheca', 'Conheça']], aba, id => { solta(); apurando = null; aba = id; el.dataset.aba = id; ({ marcos, loja, conheca })[id]() });
        const at = document.activeElement; if (foco && (!at || at === document.body || el.contains(at))) $('#cfAb [aria-selected=true]').focus({ preventScroll: true });
      }
      const meu = () => placar[D.lado], ok = i => i < D.feitos, pego = i => D.pegos.includes(i + 1), espera = i => ok(i) && !pego(i) && D.contribuiu;
      const lider = () => !aberta || placar.companhia === placar.ordem ? null : placar.companhia > placar.ordem ? 'companhia' : 'ordem', ajuda = t => `<button type="button" class="cf-aj" id="cfAj" aria-label="${t}"><span aria-hidden="true">?</span></button>`;
      function marcos() {
        const k = D.lado, M = LADOS[k].marcos, feitos = D.feitos, cia = k === 'companhia', d = new Date(sabado(agora()) - BR - 7 * 864e5), chave = `${D.temporada.numero}:${fim ? 'fim' : d.toISOString().slice(0, 10)}`, nova = aberta && visto() !== chave && !FOTO && !calmo.matches, soma = placar.companhia + placar.ordem, L = lider();
        if (aberta && !nova && !FOTO && visto() !== chave) visto(chave);
        if (nova) sel = 0; else if (sel < 0) { const w = M.findIndex((_, i) => espera(i)); sel = w >= 0 ? w : Math.min(feitos, 4) }
        const num = l => `<span class="${l}${aberta && l === L ? ' frente' : ''}">${aberta ? `<b data-n="${placar[l]}">${nova ? '0' : K(placar[l])}</b>` : '<b aria-hidden="true">— — —</b><span class="so-leitor">oculto até a apuração</span>'}<small>${LADOS[l].karma}</small></span>`, img = a => IMG((cia ? 'placa' : 'vela') + (a ? '-acesa' : ''));
        const P0 = $('#cfPn'), tinha = P0.contains(document.activeElement); P0.classList.remove('conta'); P0.classList.toggle('espera', nova);
        P0.innerHTML = `<h2 class="so-leitor">Marcos</h2><div class="cf-placar ${aberta ? 'aberto' : 'selado'}" role="group" aria-label="Placar">${num('companhia')}<i class="cf-selo" aria-hidden="true"><img src="${IMG('sigilo')}" alt=""><img src="${IMG('sigilo')}" alt=""><img src="${IMG(fim && L ? 'brasao-' + L : 'p-tempo')}" alt=""></i>${num('ordem')}<span class="cf-cabo" aria-hidden="true"><i style="--v:${aberta && soma ? placar.companhia / soma : .5}"></i></span><div class="cf-prz"><p${fim ? ' class="cf-nb"' : ''}>${fim ? (L ? `A ${LADOS[L].curto} venceu a temporada` : 'A temporada terminou empatada') : aberta ? `Apuração de sábado, ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}` : `${ultima() ? 'Resultado final' : 'Próxima apuração: sábado'}, <span class="cf-nb">em <span id="cfAp">${ate(apuraEm())}</span></span>`}</p>${ajuda('Como funcionam os Marcos')}</div></div>
<div class="cf-trilha" style="--f:${nova ? 0 : Math.max(0, feitos - 1) / 4}" role="group" aria-label="Marcos">${M.map(([m], i) => `<button type="button" class="${ok(i) && !nova ? 'ok' : ''}${espera(i) ? ' cena' : ''}" data-m="${i}" aria-label="${ROM[i]}, Marco ${i + 1}, ${K(m)} Karma${ok(i) ? ', alcançado' : ''}${pego(i) ? ', recebido' : ''}${espera(i) ? ', prêmio à espera' : ''}"><img src="${img(ok(i) && !nova)}" alt=""><span>${ROM[i]}</span></button>`).join('')}</div><div class="cf-det" id="cfD"></div>`;
        const det = som => {
          const [m, pr] = M[sel], dele = sel === 4 && ok(sel) && D.campeao && D.campeao !== k; el.querySelectorAll('.cf-trilha button').forEach((b, i) => b.setAttribute('aria-pressed', i === sel));
          const cala = P0.classList.contains('espera'), sit = cala ? '' : ok(sel) ? 'Alcançado' : aberta ? `${m - meu() === 1 ? 'Falta 1' : `Faltam ${K(m - meu())}`}` : '';
          const N = $('#cfD'); N.innerHTML = `<header><div><h3>Marco ${sel + 1}${sit ? ` <small class="${ok(sel) ? 'sim' : ''}">${sit}</small>` : ''}</h3><span>${K(m)} Karma<i class="cf-lg"> da ${LADOS[k].curto}</i></span></div>${ok(sel) && !cala ? `${pego(sel) ? '<span class="cf-pego">Recebido</span>' : !D.contribuiu ? `<span class="cf-pego nao">${fim ? 'Sem Karma ganho para este lado' : 'Ganhe Karma para receber'}</span>` : `<button type="button" class="cf-cenab" id="cfCn" aria-label="${recebendo ? 'Aguarde…' : `Receber os prêmios do Marco ${sel + 1}`}"><span>${recebendo ? 'Aguarde…' : 'Receber'}</span></button>`}` : ''}</header><ul>${pr.map((t, i) => `<li><img src="${IMG(PREMIO(t, k))}" alt=""><span>${t}${dele && !i ? ` <em>Ficou com a ${LADOS[D.campeao].curto}.</em>` : ''}${/Música de Interface/.test(t) ? ' <em>O uso dela ainda vai abrir.</em>' : ''}</span></li>`).join('')}</ul>`;
          if (som) { SOM.tocar('troca', .5); fala(`Marco ${sel + 1}, ${K(m)} Karma${sit ? ', ' + sit : ''}, ${pr.length} ${pr.length === 1 ? 'prêmio' : 'prêmios'}`); if (!calmo.matches) { N.classList.remove('entra'); void N.offsetWidth; N.classList.add('entra') } }
          const c = $('#cfCn'); if (c) c.onclick = () => recebe(c, sel, () => { const b = el.querySelector(`[data-m="${sel}"]`); if (!b) return; b.classList.remove('cena'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(', prêmio à espera', ', recebido')); det(); b.focus({ preventScroll: true }) });
        };
        $('.cf-aj').onclick = () => { SOM.tocar('toque'); evento('Marcos', P(TX.marcos) + `<p>Cada pessoa recebe os prêmios aqui, no Marco alcançado, depois de ganhar Karma para o seu lado na temporada.</p>${ganhar()}<h3>Apuração semanal</h3><p>${TX.apuracao}</p>`) };
        el.querySelectorAll('.cf-trilha button').forEach(b => b.onclick = () => { if (+b.dataset.m === sel) return; sel = +b.dataset.m; det(true) }); det();
        if (tinha) $('#cfAb [aria-selected=true]').focus({ preventScroll: true }); if (nova) apura(feitos, img, chave, () => { sel = Math.max(0, feitos - 1); det() });
      }
      /* a apuração: o selo parte, os números sobem, a frase aparece e os Marcos acendem um a um. Só vale como vista quando termina. */
      function apura(feitos, img, chave, mostra) {
        new Image().src = img(true);
        const P0 = $('#cfPn'), B = $('.cf-placar'), T = $('.cf-trilha'), eu = apurando = {}, vale = () => viva && apurando === eu && B.isConnected, ns = [...B.querySelectorAll('b[data-n]')], bs = [...T.children]; T.inert = $('#cfD').inert = true; B.classList.add('vai');
        const poeN = u => ns.forEach(n => n.textContent = K(Math.round(+n.dataset.n * (1 - Math.pow(1 - u, 3)))));
        depois(() => { if (!vale()) return; SOM.tocar('sobe', .6); const t0 = performance.now(), passo = t => { if (!vale() || P0.classList.contains('conta')) return; const u = Math.max(0, Math.min(1, (t - t0) / 1300)); poeN(u); if (u < 1) requestAnimationFrame(passo) }; requestAnimationFrame(passo) }, 1000);
        depois(() => { if (!vale()) return; poeN(1); P0.classList.add('conta'); SOM.tocar('confirma', .6) }, 2350);
        for (let i = 0; i < feitos; i++) depois(() => { if (!vale()) return; bs[i].classList.add('ok', 'acende'); bs[i].firstElementChild.src = img(true); T.style.setProperty('--f', i / 4); SOM.tocar('seleciona', .4) }, 2600 + i * 170);
        const acaba = () => { P0.removeEventListener('pointerdown', acaba); if (!vale()) return; poeN(1); for (let i = 0; i < feitos; i++) { bs[i].classList.add('ok'); bs[i].firstElementChild.src = img(true) } T.style.setProperty('--f', Math.max(0, feitos - 1) / 4); apurando = null; T.inert = $('#cfD').inert = false; P0.classList.remove('espera', 'conta'); B.classList.remove('vai'); bs.forEach(b => b.classList.remove('acende')); mostra(); if (document.hidden) { perdeu = true; return } visto(chave); fala(`${LADOS.companhia.karma}: ${K(placar.companhia)}. ${LADOS.ordem.karma}: ${K(placar.ordem)}. ${B.querySelector('p').textContent}`) }; P0.addEventListener('pointerdown', acaba); depois(acaba, 2900 + feitos * 170);   // um toque no quadro pula para o resultado
      }
      /* receber o prêmio de um Marco. A cena de cada um entra aqui quando o texto dela for escrito. */
      let recebendo = false;
      async function recebe(b, i, feito) {
        if (recebendo) return;
        recebendo = true; b.setAttribute('aria-busy', 'true'); b.querySelector('span').textContent = 'Aguarde…'; const nb = b.getAttribute('aria-label'); b.setAttribute('aria-label', 'Aguarde…'); const c = { action: 'resgatar', marco: i + 1 }, T0 = D.temporada.numero, r = await PONTE.conflito(c); recebendo = false; r.rede ? guarda(c, d => d.temporada.numero === T0 && d.pegos.includes(i + 1)) : achei(c);
        if (!viva) { if (r.ok && !r.ja) SIS.toast(`Marco ${i + 1}: <strong>${lista(r.recebeu)}</strong>`, 'cf-marco'); return }
        const muda = outra(r.d); if (!muda && r.d) le(r.d); if (r.ok && !r.d) { perdeu = true; D.pegos.push(i + 1) } if (r.rede) perdeu = true;
        const repinta = () => { if (muda) recomeca(); else if (aba === 'marcos' && D.lado && !apurando) segue(marcos) };
        if (!r.ok) { SOM.tocar('erro', .5); SIS.falha(r.erro, 'cf-marco'); if (b.isConnected && !muda && r.rede) { b.removeAttribute('aria-busy'); b.querySelector('span').textContent = 'Receber'; b.setAttribute('aria-label', nb) } else repinta(); return }
        if (r.ja) { SIS.toast(`O prêmio do Marco ${i + 1} já é seu.`, 'cf-marco'); return repinta() }
        SOM.tocar('premio', .8); SIS.toast(`Marco ${i + 1}: <strong>${lista(r.recebeu)}</strong>`, 'cf-marco'); if (muda || !b.isConnected) return repinta(); const q = b.getBoundingClientRect(); SIS.estoura(q.left + q.width / 2, q.top + q.height / 2, 30, D.lado === 'ordem' ? '#ffb14a' : '#8fe3ff'); feito();
      }
      const lista = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`;
      /* a temporada virou antes de a pessoa receber: os prêmios da anterior esperam aqui */
      function atrasados() {
        const A = D.atrasados; if (!A) return; const T = 'Temporada ' + romano(A.numero), n = A.marcos.length;
        const O = jan({ cls: 'cf-veu ' + A.lado, rotulo: `Prêmios da ${T}`, foco: '#cfOs', html: `<section class="cf-dlg sis-janela">${CD.LUZ}<img class="cf-bra" src="${IMG('brasao-' + A.lado)}" alt=""><h2>Prêmios da ${T}</h2><p>A ${LADOS[A.lado].curto} alcançou ${n === 1 ? `o Marco ${A.marcos[0]}, e o prêmio dele ainda é seu.` : `os Marcos ${lista(A.marcos)}, e os prêmios deles ainda são seus.`}</p><div class="cf-bts">${bt('cfOn', 'Depois')}${bt('cfOs', 'Receber', 'sim')}</div></section>` });
        O.J.querySelector('#cfOn').onclick = O.fecha; const b = O.J.querySelector('#cfOs'); let indo = false;
        b.onclick = async () => {
          if (indo) return; indo = true; b.setAttribute('aria-busy', 'true'); b.querySelector('span').textContent = 'Aguarde…'; const veio = [], T0 = D.temporada.numero; let r = { ok: true }, falhou = 0;
          for (const m of A.marcos) { const c = { action: 'resgatar', marco: m, numero: A.numero }; r = await PONTE.conflito(c); r.rede ? guarda(c, d => !!d.temporada && d.temporada.numero === T0 && !d.atrasados?.marcos.includes(m)) : achei(c); if (!r.ok) { falhou = m; break } if (!r.ja) veio.push(...r.recebeu) }
          const muda = viva && outra(r.d); if (r.d && viva && !muda) le(r.d); if (!r.d) perdeu = true; if (veio.length) { SOM.tocar('premio', .8); SIS.toast(`<strong>${lista(veio)}</strong>`) } if (!r.ok) { SOM.tocar('erro', .5); SIS.falha(r.erro); if (viva && !muda && r.rede && O.viva()) { A.marcos.splice(0, A.marcos.indexOf(falhou)); indo = false; b.removeAttribute('aria-busy'); b.querySelector('span').textContent = 'Tentar de novo'; return } } if (O.viva()) O.fecha(); if (muda) recomeca();
        };
      }

      const saldo = () => `<span class="cf-saldo${D.karma < 0 ? ' neg' : ''}"><img src="${IMG('ficha-' + D.lado)}" alt=""><b id="cfK">${K(D.karma)}</b><small>Seu Karma</small></span>`;
      const unico = id => /^(moldura|selo)-/.test(id);   // os permanentes não se compram duas vezes
      const vend = id => D.vendidos[id] || 0, comprei = id => D.compras[id] || 0;
      function loja() {
        const L = LADOS[D.lado];
        $('#cfPn').innerHTML = `<div class="cf-lt"><h2>Loja da ${L.curto}</h2>${ajuda('Como funciona a Loja de Karma')}${saldo()}</div><ul class="cf-loja">${L.loja.map(([id, n, lim, , pr]) => { const r = Math.max(0, lim - vend(id)), caro = D.karma < pr, meu = unico(id) && comprei(id); return `<li><button type="button" class="${r ? '' : 'fora'}${ultimo === id ? ' novo' : ''}" data-c="${id}" aria-label="${n}, ${r ? `${K(pr)} Karma, ${r === 1 ? 'resta' : 'restam'} ${r} de ${lim} no mundo${meu ? ', você já tem' : caro ? `, faltam ${K(pr - D.karma)} de Karma` : ''}` : 'esgotado'}"><img src="${IMG('loja-' + id)}" alt="">${r ? '' : `<i class="cf-esg"><img src="${IMG('esgotado-' + D.lado)}" alt=""><span>Esgotado</span></i>`}<b>${n}</b><em class="${caro && r ? 'caro' : ''}">${caro && r ? '<img src="/v3/img-carta/cadeado.webp" alt="">' : ''}${K(pr)}<span class="cf-kk"> Karma</span></em><small>${meu ? 'você já tem' : r ? `${r === 1 ? 'resta' : 'restam'} ${r}<span class="cf-lim"> de ${lim}</span>` : `<span class="cf-nd">0 de ${lim}</span><span class="cf-es">Esgotado</span>`}</small></button></li>` }).join('')}</ul>`;
        ultimo = null; $('.cf-aj').onclick = () => { SOM.tocar('toque'); evento('Loja de Karma', P(TX.loja) + ganhar()) }; el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { SOM.tocar('toque'); item(b.dataset.c) });
      }
      /* o que o texto conta e o jogo ainda não faz: a pessoa sabe antes de pagar */
      const AINDA = id => /^(melissa|amuleto|decoracao)/.test(id) ? '<p class="cf-ainda">Por enquanto fica guardado no seu Inventário: o uso ainda vai abrir.</p>' : /^pacote/.test(id) ? '<p class="cf-ainda">As cartas exclusivas ainda não chegaram: por enquanto, ele traz cartas das coleções atuais.</p>' : '';
      const IDEM = CONFLITO_IDEM;   // o mesmo pedido até o servidor responder: sem resposta, tentar de novo não compra duas vezes
      function item(id) {
        const k = D.lado, [, n, lim, desc, pr] = LADOS[k].loja.find(x => x[0] === id), r = Math.max(0, lim - vend(id)), tem = comprei(id), dele = unico(id) && tem, pode = r && D.karma >= pr && !dele, idem = IDEM[id] ||= 'cf' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
        const O = jan({ cls: 'cf-veu ' + k, rotulo: n, foco: '#cfOn', html: `<section class="cf-dlg item sis-janela">${CD.LUZ}<div class="cf-obj${r ? '' : ' fora'}"><img src="${IMG('loja-' + id)}" alt=""></div><h2>${n}</h2><p>${desc}</p>${AINDA(id)}<dl><div><dt>No mundo</dt><dd>${r ? `${r === 1 ? 'resta' : 'restam'} ${r} de ${lim}` : 'Esgotado'}</dd></div>${tem ? `<div><dt>Você comprou</dt><dd>${tem}</dd></div>` : ''}<div><dt>Seu Karma</dt><dd>${pode ? `${K(D.karma)} <i aria-hidden="true">→</i><span class="so-leitor">fica</span> ${K(D.karma - pr)}` : K(D.karma)}</dd></div></dl>${dele ? '<p class="cf-falta">Você já tem este item.</p>' : r && !pode ? `<p class="cf-falta" role="note">Faltam ${K(pr - D.karma)} de Karma.</p>` : ''}<div class="cf-bts${pode ? '' : ' um'}">${bt('cfOn', pode ? 'Agora não' : 'Voltar')}${pode ? bt('cfOs', `Comprar por ${K(pr)}`, 'sim') : ''}</div></section>` });
        O.J.querySelector('#cfOn').onclick = O.fecha; if (!pode) return; const de = D.karma;
        manda(O, '#cfOs', { action: 'comprar', item: id, idem }, r => { if (r.ja) { ultimo = id; if (aba === 'loja') loja(); O.fecha(); $(`[data-c="${id}"]`)?.focus({ preventScroll: true }); return SIS.toast('Esta compra já tinha entrado.') } if (!r.d) { D.karma -= pr; D.compras[id] = comprei(id) + 1; D.vendidos[id] = vend(id) + 1 } SOM.tocar('premio', .7); ultimo = id; const hora = /chiclete|pastilha/.test(id); if (aba === 'loja') loja(); O.fecha(); conta(de, D.karma); $(`[data-c="${id}"]`)?.focus({ preventScroll: true }); SIS.toast(hora ? `<strong>+2h</strong> de Tempo no seu pulso` : `<strong>${n}</strong> está no seu Inventário`) });
      }
      function conta(a, b) { const n = $('#cfK'); if (!n || calmo.matches) return; const t0 = performance.now(), f = t => { if (!viva || !n.isConnected) return; const u = Math.max(0, Math.min(1, (t - t0) / 600)); n.textContent = K(Math.round(a + (b - a) * (1 - Math.pow(1 - u, 3)))); if (u < 1) requestAnimationFrame(f) }; requestAnimationFrame(f); depois(() => { if (n.isConnected) n.textContent = K(D.karma) }, 700) }

      function conheca() {
        const k = D.lado, o = outro(k); if (!texto) texto = k;
        $('#cfPn').innerHTML = `<h2 class="so-leitor">Conheça</h2><div class="cf-seg3" role="group" aria-label="Sobre">${[['companhia', 'Companhia'], ['ordem', 'Ordem'], ['evento', 'O evento']].map(([id, n]) => `<button type="button" data-t="${id}">${n}</button>`).join('')}</div><div class="cf-tx"></div><div class="cf-pe" id="cfPe"></div>`;
        const poe = som => {
          solta(); el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === texto)); if (som) SOM.tocar('troca', .5); const T = $('.cf-tx'); T.className = 'cf-tx';
          limpa = CD.leitor(T, texto === 'evento' ? regras() : `<h3>${LADOS[texto].nome}</h3>` + P(LADOS[texto].texto), texto === 'evento' ? 'O evento' : LADOS[texto].nome, LER);
          $('#cfPe').innerHTML = `<span>${pips(k, feitas())}<small>Fidelidade: ${feitas()} de 3</small></span>${fim ? '' : D.trocou ? '<em class="cf-ja">Você já trocou de lado nesta temporada.</em>' : bt('cfTr', 'Trocar de lado')}`; const b = $('#cfTr'); if (b) b.onclick = () => { SOM.tocar('toque'); trocar(k, o) };
        };
        el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { if (b.dataset.t === texto) return; texto = b.dataset.t; poe(true) }); poe();
      }

      D.lado ? painel() : escolha(); 
      /* os prêmios da temporada passada esperam a apuração, o carimbo e a janela aberta terminarem */
      (function espera1() { depois(() => { if (J0 || apurando || el.classList.contains('carimba')) espera1(); else atrasados() }, 700) })();
      /* o relógio: se a apuração começa com a tela aberta, ela acontece ali mesmo (e espera a janela de cima fechar) */
      const segue = faz => { const k = CD.chave(document.activeElement), t = el.contains(document.activeElement); faz(); if (t && !el.contains(document.activeElement)) (k && el.querySelector(k) || el.querySelector('h1'))?.focus({ preventScroll: true }) };
      async function recupera(d) {
        for (const { c, entrou } of [...PERDIDOS.values()]) { if (!entrou(d)) continue; const r = await PONTE.conflito(c); if (r.rede) return; achei(c); if (c.item) delete CONFLITO_IDEM[c.item]; if (r.ok) SIS.toast(c.item ? 'A compra tinha entrado: já é sua.' : `Marco ${c.marco}: <strong>${lista(r.recebeu)}</strong>`, 'cf-achei') }
      }
      async function pergunta() {
        if (lendo) return; lendo = true; const r = await PONTE.busca('conflito'); lendo = false; if (!viva || !r.ok) return; const a = D;
        if (!r.d.temporada || r.d.temporada.numero !== a.temporada.numero || r.d.lado !== a.lado) return deNovo(el.contains(document.activeElement)); if (J0 || el.classList.contains('carimba')) { perdeu = true; return }
        perdeu = false; le(r.d); estado = hora(); if (PERDIDOS.size) recupera(r.d); if (D.lado) { if (aba === 'marcos') marcos(); else if (aba === 'loja') segue(loja) } else if (!ver) segue(escolha);
      }
      if (PERDIDOS.size) depois(() => recupera(D), 600); if (velha) pergunta();
      const bate = () => { const r = $('#cfRel'), a = $('#cfAp'); if (r) r.textContent = ate(D.temporada.acaba); if (a) a.textContent = ate(apuraEm()); if (document.hidden || J0 || el.classList.contains('carimba')) return; if (perdeu || hora() !== estado) pergunta() };
      tk = setInterval(bate, 20000); const calaK = PONTE.ouve('conflito', () => { if (J0 || document.hidden || el.classList.contains('carimba')) perdeu = true; else pergunta() }); const vira = () => Math.max(1e3, Math.min(sabado(agora()), D.temporada.acaba > agora() ? D.temporada.acaba : Infinity) - agora()) + 500 + Math.random() * 2500; let tm = setTimeout(function m() { bate(); tm = setTimeout(m, Math.min(6 * 36e5, vira())) }, Math.min(6 * 36e5, vira())); const volta = () => { if (!document.hidden) bate() }; document.addEventListener('visibilitychange', volta);
      return () => { viva = false; solta(); clearInterval(tk); calaK(); clearTimeout(tm); ts.forEach(clearTimeout); destranca(); el.removeEventListener('keydown', aoTeclar); document.removeEventListener('visibilitychange', volta); if (J0) { J0.fecha(); J0 = null } };
  }
})();

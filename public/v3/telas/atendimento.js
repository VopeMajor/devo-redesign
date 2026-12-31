/* Atendimento · a pessoa fala com a equipe: escolhe o motivo, escreve, acompanha a resposta. Abre pelos Ajustes e pelo menu da foto.
   O que vem do jogo já chega limpo pela ponte.js; o que a pessoa digita aqui passa por PONTE.limpa antes de virar HTML. */
(function () {
  const { SOM, ICONE } = SIS, L = s => PONTE.limpa(s);   // erro e texto do servidor já vêm limpos
  const TIPO = { duvida: ['Dúvida', 'ic-regras'], problema: ['Problema', 'fig-chave'], denuncia: ['Denúncia', 'sn-adv-m'], sugestao: ['Sugestão', 'ic-anuncios'] };
  const DICA = { duvida: 'O que você quer saber?', problema: 'O que aconteceu, em que tela e quando?', denuncia: 'Quem foi, o que fez e quando?', sugestao: 'O que você mudaria no DEVO?' };
  const quando = ms => { const f = o => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', ...o }).format(ms), k = x => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(x); return k(ms) === k(Date.now()) ? f({ hour: '2-digit', minute: '2-digit' }) : f({ day: '2-digit', month: '2-digit' }) + ', ' + f({ hour: '2-digit', minute: '2-digit' }) };
  const arte = t => `<i class="at-md" aria-hidden="true"><img src="/v3/img-mesa/${TIPO[t][1]}.webp" alt=""></i>`, estado = c => c.encerrado ? 'Encerrado' : c.novo ? 'Resposta nova' : c.respondido ? 'Respondido' : 'Com a equipe';
  const novoN = () => crypto.randomUUID(), bt = (d, t, cls = '') => `<button type="button" class="bt ${cls}" ${d}><span>${t}</span></button>`;
  /* o que foi escrito fica guardado enquanto o jogo está aberto; o número do envio só muda quando o texto muda ou o pedido entra */
  const FIG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 6.5h4l1.6-2.3h6.8L17 6.5h4v13H3z" fill="currentColor" fill-opacity=".12"/><circle cx="12" cy="12.8" r="4.1"/><circle cx="12" cy="12.8" r="1.7" fill="currentColor" stroke="none"/><path d="M18 9.2h.9"/></svg>';
  /* a foto é refeita no aparelho antes de sair: fica leve e perde o local onde foi tirada */
  async function reduz(campo, lados = [1600, 1200, 900, 640], teto = 530000) {
    reduz.erro = '';
    try {
      const im = await IMAGEM.pega(campo);
      for (const lado of lados) { const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k)); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(im, 0, 0, cv.width, cv.height); for (const q of [.86, .74, .6]) { const d = cv.toDataURL('image/jpeg', q); if (d.length < teto) return d } }
    } catch (e) { reduz.erro = e.message } return null;
  }
  const img = (src, cls = 'at-im') => `<button type="button" class="${cls}" data-ver aria-label="Ver a foto inteira"><img src="${src}" alt="Foto anexada" loading="lazy" decoding="async"></button>`;
  const FOTO = m => m.foto ? img(m.local || `/api/sac/foto?m=${encodeURIComponent(m.id)}`) : '';
  const verFoto = b => { SOM.tocar('toque', .5); const V = CD.sobre({ cls: 'at-fv', rotulo: 'Foto', foco: '.at-fx', html: `<figure class="at-fg"><img alt="Foto anexada"><button type="button" class="at-fx" aria-label="Fechar a foto">×</button></figure>` }); V.J.querySelector('img').src = b.querySelector('img').src; V.J.querySelector('img').alt = b.querySelector('img').alt || 'Foto anexada'; V.J.querySelector('.at-fx').onclick = V.fecha };
  SIS.fotoSac = { html: FOTO, ver: verFoto, reduz };
  const RASC = {}, rasc = (k, zero) => RASC[k] ||= { ...zero, idem: novoN() };

  SIS.atendimento = () => {
    const VV = parent.visualViewport; let vista = null, lista = null, erroL = '', tLe = 0, p = 0, vez = 0;
    const S = CD.sobre({ cls: 'at-veu', rotulo: 'Atendimento', trava: true, andares: true, foco: '#atT', aoFechar: () => { clearInterval(tLe); VV?.removeEventListener('resize', cabe); VV?.removeEventListener('scroll', cabe); removeEventListener('resize', cabe) },
      html: `<section class="at-jn sis-janela">${CD.LUZ}<button type="button" class="at-vt" aria-label="Voltar" hidden>${ICONE.voltar}</button><h2 id="atT" tabindex="-1"></h2><button type="button" class="at-x" aria-label="Fechar">×</button><div class="at-c"></div><p class="at-er" id="atE" role="alert"></p><input type="file" class="at-arq" accept="image/*" hidden><p class="so-leitor" role="status"></p><div class="at-pe"></div></section>` });
    const J = S.J, $ = q => J.querySelector(q), C = $('.at-c'), fala = t => { const r = $('[role=status]'); r.textContent = ''; requestAnimationFrame(() => r.textContent = t) }, erra = (t, foco) => { $('.at-er').innerHTML = t; J.querySelectorAll('[aria-invalid]').forEach(n => { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby') }); if (t) SOM.tocar('erro', .4); const n = foco && $(foco); if (!n) return; const a = n.closest('[role=radiogroup]') || n; a.setAttribute('aria-invalid', 'true'); a.setAttribute('aria-describedby', 'atE'); n.focus({ preventScroll: true }) };
    /* o teclado do celular: a janela fica no pedaço de tela que sobra, e aperta o que é acessório para o campo continuar inteiro */
    function cabe() {
      const V = J.closest('.at-veu'); if (!V || !S.viva()) return;
      const P = parent, k = P.innerWidth / innerWidth || 1, fora = VV && VV.scale < 1.05 && VV.height < P.innerHeight - 90 && VV.height / k >= 280, h = fora ? VV.height / k : innerHeight, tc = innerWidth <= 760 && h < 520 && (fora || innerWidth < 521);
      const alt = fora || tc ? Math.min(h - 12, 640) + 'px' : '', mudou = alt !== J.style.height; J.classList.toggle('tc', tc); J.classList.toggle('cabe', !!alt);
      V.style.inset = fora ? `${VV.offsetTop / k}px 0 auto 0` : ''; V.style.height = fora ? h + 'px' : ''; J.style.height = alt; const l = $('.at-cv'); if (mudou && tc && l) l.scrollTop = l.scrollHeight;
    }
    VV?.addEventListener('resize', cabe); VV?.addEventListener('scroll', cabe); addEventListener('resize', cabe); cabe();
    /* envio: enquanto não se sabe se o anterior entrou, o número dele não muda, e o servidor barra a repetição */
    const mexeu = f => { if (!f.duvida) f.idem = novoN() }, soube = (f, r) => { if (r && !r.rede) { f.duvida = false; if (r.ok || /^O pedido anterior já entrou/.test(PONTE.cru(r.erro))) f.idem = novoN() } };
    /* a foto: o mesmo seletor serve ao pedido novo e à conversa */
    let paraFoto = null; const Arq = $('.at-arq'), anexo = f => f.foto ? `<div class="at-fo">${img(f.foto, 'at-mi')}<span>Foto anexada</span><button type="button" data-tira aria-label="Tirar a foto">×</button></div>` : '';
    Arq.onchange = async () => { const a = Arq.files[0]; let q = paraFoto; if (!a) return; if (!q || q.f.prep) { Arq.value = ''; return } q.f.prep = true; erra(''); fala('Preparando a foto'); q.b()?.setAttribute('aria-busy', 'true'); const d = await reduz(Arq); q.f.prep = false; if (!S.viva()) return; if (paraFoto?.f === q.f) q = paraFoto; q.b()?.removeAttribute('aria-busy'); if (d) { q.f.foto = d; mexeu(q.f) } if (q !== paraFoto || !q.aqui()) return; if (!d) return erra(reduz.erro || 'Essa imagem não abriu. Tente outra foto.'); SOM.tocar('confirma', .5); fala('Foto anexada'); q.pinta(true) };
    $('.at-x').onclick = S.fecha; $('.at-vt').onclick = () => J._esc?.();
    const poe = (nome, tit, corpo, pe, sobe, foco = '#atT') => { vista = nome; $('#atT').innerHTML = tit; C.className = 'at-c v-' + nome; C.innerHTML = corpo; $('.at-pe').innerHTML = pe; $('.at-pe').hidden = !pe; erra(''); J._esc = sobe || null; $('.at-vt').hidden = !sobe; if (foco) $(foco)?.focus({ preventScroll: true }) };
    /* um pedido de cada vez; o botão mostra que está indo e o texto fica se falhar */
    let oc = false; const pede = async (b, c) => { if (oc) return null; oc = true; b.setAttribute('aria-busy', 'true'); erra(''); const r = await PONTE.sac(c); oc = false; b.removeAttribute('aria-busy'); return r };

    /* ---------- os pedidos da pessoa ---------- */
    const por = () => innerHeight < 480 ? 2 : innerHeight < 700 ? 4 : 5;
    function pintaLista(foco) {
      vez++; paraFoto = null;
      const N = por(), t = lista ? Math.max(1, Math.ceil(lista.length / N)) : 1; p = Math.min(p, t - 1);
      poe('lista', 'Atendimento', !lista ? `<div class="at-vz"><img src="/v3/img-mesa/verso.webp" alt=""><p><b>${erroL ? 'Não abriu' : 'Lendo…'}</b><small>${erroL}</small></p></div>` : !lista.length ? '<div class="at-vz"><img src="/v3/img-mesa/ic-bandeja.webp" alt=""><p><b>Fale com a equipe</b><small>Dúvida, problema, denúncia ou sugestão. A resposta chega aqui e nos seus avisos.</small></p></div>'
        : `<ul class="at-l" role="list">${lista.slice(p * N, p * N + N).map(c => `<li><button type="button" data-i="${c.id}"${c.novo ? ' class="novo"' : ''}>${arte(c.tipo)}<span><b>${c.assunto}</b><small>${TIPO[c.tipo][0]} · ${quando(c.mexido)}</small></span><em>${estado(c)}</em></button></li>`).join('')}</ul>${t > 1 ? `<div class="at-pg"><button type="button" data-p="-1" aria-label="Página anterior" aria-disabled="${!p}">${ICONE.voltar}</button><span>${p + 1} / ${t}</span><button type="button" data-p="1" aria-label="Próxima página" aria-disabled="${p === t - 1}">${ICONE.seta}</button></div>` : ''}`,
        !lista ? erroL ? bt('data-de', 'Tentar de novo', 'sim') : '' : bt('data-novo', 'Escrever para a equipe', 'sim'), null, foco);
    }
    async function leLista(foco) { const r = await PONTE.sac({ op: 'lista' }); if (!S.viva()) return; if (r.ok) { lista = r.chamados; erroL = '' } else erroL = r.erro; if (vista === 'lista') { const at = document.activeElement, k = J.contains(at) ? CD.chave(at) : ''; pintaLista(foco === '#atT' && at && at.id !== 'atT' && at !== J && J.contains(at) ? k || undefined : foco || k || undefined); if (!r.ok && lista) erra(r.erro) } }

    /* ---------- escrever ---------- */
    function escreve() {
      const minha = ++vez, aqui = () => S.viva() && minha === vez, f = rasc('novo', { tipo: '', assunto: '', texto: '', foto: '' }), muda = () => mexeu(f);
      poe('novo', 'Escrever para a equipe', `<div class="at-tp" role="radiogroup" aria-label="Motivo">${Object.entries(TIPO).map(([k, [n]], i) => `<button type="button" role="radio" data-t="${k}" aria-checked="${f.tipo === k}" tabindex="${f.tipo === k || !f.tipo && !i ? 0 : -1}">${arte(k)}<span>${n}</span></button>`).join('')}</div><label class="at-cp"><span>Assunto</span><input id="atA" maxlength="60" autocomplete="off" value="${L(f.assunto)}"></label><label class="at-cp cheio"><span>Mensagem <small id="atN">${f.texto.length} / 1000</small></span><textarea id="atM" maxlength="1000" placeholder="${DICA[f.tipo] || 'Conte o que houve.'}">${L(f.texto)}</textarea></label><div class="at-af"></div>`, bt('data-ir', 'Enviar', 'sim'), () => { SOM.tocar('passa', .5, .84); pintaLista('[data-novo]') });
      const pintaF = foca => { const B = $('.at-af'); B.innerHTML = f.foto ? anexo(f) : `<button type="button" class="at-bf" data-foto>${FIG}<span>Anexar foto</span></button>`; if (foca) B.querySelector('button').focus({ preventScroll: true }) }; paraFoto = { f, aqui, pinta: pintaF, b: () => $('.at-af .at-bf') }; pintaF();
      const R = [...C.querySelectorAll('[role=radio]')], marca = b => { if (f.tipo !== b.dataset.t) muda(); f.tipo = b.dataset.t; R.forEach(x => { const s = x === b; x.setAttribute('aria-checked', s); x.tabIndex = s ? 0 : -1 }); $('#atM').placeholder = DICA[f.tipo]; erra('') };
      R.forEach((b, i) => { b.onclick = () => { SOM.tocar('toque', .5); marca(b) }; b.onkeydown = e => { const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!n) return; e.preventDefault(); const x = R[(i + n + R.length) % R.length]; x.focus(); marca(x) } });
      $('#atA').oninput = e => { f.assunto = e.target.value; muda(); erra('') }; $('#atM').oninput = e => { f.texto = e.target.value; muda(); $('#atN').textContent = `${f.texto.length} / 1000`; erra('') };
      $('[data-ir]').onclick = async e => {
        if (!f.tipo) return erra('Escolha o motivo.', '[role=radio]'); if (f.assunto.trim().length < 3) return erra('Dê um assunto ao pedido.', '#atA'); if (f.prep) return erra('A foto ainda está sendo preparada.'); if (f.texto.trim().length < 2 && !f.foto) return erra('Escreva a mensagem.', '#atM');
        if (oc) return $('[aria-busy=true]') ? undefined : erra('O envio anterior ainda está indo. Espere um instante.'); const foi = [f.tipo, f.assunto, f.texto, f.foto].join('|'); f.duvida = true; const r = await pede(e.currentTarget, { op: 'abrir', tipo: f.tipo, assunto: f.assunto, texto: f.texto, idem: f.idem, ...(f.foto ? { foto: f.foto } : {}) }); soube(f, r); if (!r.ok) return aqui() ? erra(r.erro) : SIS.falha(r.erro);
        if ([f.tipo, f.assunto, f.texto, f.foto].join('|') === foi) delete RASC.novo; SOM.tocar('confirma', .7); if (innerHeight >= 480 && !J.classList.contains('tc') || !aqui()) SIS.toast('Enviado para a equipe'); else fala('Enviado para a equipe'); if (!S.viva()) return; p = 0; if (!aqui()) { if (paraFoto?.f === f) escreve(); return leLista() } await leLista(); if (aqui()) conversa(r.id) };
    }

    /* ---------- a conversa ---------- */
    function conversa(id) {
      const minha = ++vez, aqui = () => S.viva() && minha === vez, c = () => lista?.find(x => x.id === id), f = rasc(id, { texto: '', foto: '' }); let falas = null, visto = 0, pedidos = 0, valeDe = 0;
      const volta = () => { SOM.tocar('passa', .5, .84); clearInterval(tLe); pintaLista(`[data-i="${id}"]`); leLista() };
      const linhas = () => falas.map(m => `<li class="${m.equipe ? '' : 'eu'}"><b>${m.equipe ? 'Equipe' : 'Você'}</b>${FOTO(m)}${m.texto ? `<p>${m.texto}</p>` : ''}<time>${quando(m.em)}</time></li>`).join('');
      const fimDaLista = () => { const l = $('.at-cv'); if (l) l.scrollTop = l.scrollHeight }, situa = x => `${TIPO[x.tipo][0]} · ${PONTE.cru(estado({ ...x, novo: false }))}`;
      const monta = foco => {
        const x = c(), fim = x?.encerrado;
        poe('conversa', x ? x.assunto : 'Conversa', `${x ? `<p class="at-st">${situa(x)}</p>` : ''}<ol class="at-cv" tabindex="0" aria-label="Conversa com a equipe">${falas ? linhas() : '<li class="nd">Lendo a conversa…</li>'}</ol>${fim ? '<p class="at-fim">Este pedido foi encerrado. Se faltou algo, abra outro.</p>' : `<form class="at-ev" autocomplete="off"><div class="at-af"></div><button type="button" class="at-bc" data-foto aria-label="Anexar foto">${FIG}</button><textarea rows="1" maxlength="1000" aria-label="Mensagem para a equipe" placeholder="Escreva mais">${L(f.texto)}</textarea><button type="submit" aria-label="Enviar">${ICONE.seta}</button><p class="at-ct" aria-hidden="true"></p></form>`}`, fim ? bt('data-novo', 'Escrever outro', 'sim') : '', volta, foco); fimDaLista();
        const F = $('.at-ev'); if (!F) return; const T = F.querySelector('textarea'), cresce = () => { T.style.height = 'auto'; T.style.height = Math.min(T.scrollHeight + 2, innerHeight < 480 ? 48 : 112) + 'px' }; cresce();
        const pintaF = foca => { const B = F.querySelector('.at-af'); B.innerHTML = anexo(f); fimDaLista(); if (foca) (f.foto ? T : F.querySelector('.at-bc')).focus({ preventScroll: true }) }; paraFoto = { f, aqui, pinta: pintaF, b: () => F.querySelector('.at-bc') }; pintaF();
        T.oninput = () => { f.texto = T.value; mexeu(f); cresce(); erra(''); const n = 1000 - T.value.length, K = F.querySelector('.at-ct'); K.textContent = n <= 100 ? `${n} letras restantes` : ''; if (n === 100 || n === 20 || !n) fala(`${n} letras restantes`) };
        F.onsubmit = async e => { e.preventDefault(); if (oc) return $('[aria-busy=true]') ? undefined : erra('O envio anterior ainda está indo. Espere um instante.'); if (f.prep) return erra('A foto ainda está sendo preparada.'); if (f.texto.trim().length < 2 && !f.foto) return erra('Escreva a mensagem.', '.at-ev textarea'); const tx = f.texto, ft = f.foto; f.duvida = true; const r = await pede(F.querySelector('[type=submit]'), { op: 'escrever', id, texto: tx, idem: f.idem, ...(ft ? { foto: ft } : {}) }); soube(f, r); valeDe = pedidos + 1;
          if (r.ok) { if (f.texto === tx) f.texto = ''; if (f.foto === ft) f.foto = '' } if (!aqui()) { if (!r.ok) SIS.falha(r.erro); else if (S.viva() && paraFoto?.f === f) conversa(id); return } if (!r.ok) { erra(r.erro); if (!r.rede) le(true); return }
          const K = $('.at-ev textarea'); falas = [...(falas || []), { id: 'x' + Date.now(), em: Date.now(), texto: L(tx.trim()), equipe: false, foto: !!ft, local: ft }]; $('.at-cv').innerHTML = linhas(); if (K) { K.value = f.texto; K.dispatchEvent(new Event('input')) } $('.at-ev .at-af').innerHTML = anexo(f); fimDaLista(); SOM.tocar('confirma', .5); fala('Mensagem enviada'); K?.focus({ preventScroll: true }); le(true) };
      };
      const le = async quieto => {
        const n = ++pedidos, r = await PONTE.sac({ op: 'ler', id }); if (!aqui() || n < valeDe) return;
        if (!r.ok) { if (!falas) { $('.at-cv').innerHTML = `<li class="nd">${r.erro}</li>`; fala(PONTE.cru(r.erro)); $('.at-pe').hidden = false; $('.at-pe').innerHTML = bt('data-ler', 'Tentar de novo', 'sim'); $('[data-ler]').onclick = () => { $('.at-pe').hidden = true; $('.at-cv').focus({ preventScroll: true }); le() } } return }
        const antes = c(), mudou = !antes || antes.encerrado !== r.chamado.encerrado || !!$('[data-ler]'), novas = falas ? r.falas.filter(m => m.equipe && !falas.some(y => y.id === m.id)) : [], l = $('.at-cv'), fundo = !falas || l.scrollHeight - l.scrollTop - l.clientHeight < 40, topo = l.scrollTop; if (antes) Object.assign(antes, r.chamado); else (lista ||= []).unshift(r.chamado);
        const igual = falas && falas.length === r.falas.length && falas.at(-1)?.id === r.falas.at(-1)?.id; falas = r.falas;
        if (mudou) { const a = document.activeElement, campo = a.matches?.('.at-ev textarea'), tinha = J.contains(a), cur = campo && a.selectionStart; monta(!tinha ? null : campo && !r.chamado.encerrado ? '.at-ev textarea' : '#atT'); if (campo && !r.chamado.encerrado) $('.at-ev textarea').setSelectionRange(cur, cur); if (r.chamado.encerrado && quieto) fala('Este pedido foi encerrado') }
        else { if (!igual) { const a = document.activeElement, na = a !== l && l.contains(a), k = na && a.querySelector('img')?.getAttribute('src'); l.innerHTML = linhas(); if (na) ([...l.querySelectorAll('[data-ver]')].find(b => b.querySelector('img').getAttribute('src') === k) || l).focus({ preventScroll: true }); if (fundo) fimDaLista(); else l.scrollTop = topo } $('.at-st').textContent = situa(r.chamado) }
        if (novas.length && quieto) { fala(novas.length === 1 ? 'Equipe: ' + PONTE.cru(novas[0].texto) : `${novas.length} respostas da equipe`); SOM.tocar('aviso', .5); if (!fundo) SIS.toast('A equipe respondeu') }
        const ult = falas.filter(m => m.equipe).at(-1)?.em || 0; if (r.chamado.novo && ult > visto) { visto = ult; PONTE.sac({ op: 'lido', id, ate: ult }) }
      };
      monta(); clearInterval(tLe); tLe = setInterval(() => { if (!aqui()) return clearInterval(tLe); if (!document.hidden && !oc) le(true) }, 15000); const calaS = PONTE.ouve('sac', () => { if (!aqui()) return calaS(); if (!document.hidden && !oc) le(true) }); le();
    }

    J.addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!b || b.getAttribute('aria-disabled') === 'true') return; if ('ver' in d) verFoto(b); else if ('foto' in d) { if (paraFoto && b.getAttribute('aria-busy') !== 'true') Arq.click() } else if ('tira' in d) { const q = paraFoto; q.f.foto = ''; mexeu(q.f); SOM.tocar('passa', .5); fala('Foto retirada'); q.pinta(true) } else if ('novo' in d) { SOM.tocar('toque'); clearInterval(tLe); escreve() } else if (d.i) { SOM.tocar('passa', .5); conversa(d.i) } else if (d.p) { p += +d.p; SOM.tocar('passa', .5); pintaLista(`[data-p="${d.p}"]`) } else if ('de' in d) { erroL = ''; pintaLista('#atT'); leLista() } });
    pintaLista(); leLista('#atT'); return S;
  };
})();

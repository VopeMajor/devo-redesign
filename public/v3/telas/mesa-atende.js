/* Mesa da equipe · Atendimento (os pedidos dos jogadores) e Karma do caso (depois do resultado aplicado).
   Só Owner e Anfitrião: o servidor confere (lib/devo/sac-server.ts e karmaDoCaso em record-server.ts). */
(function () {
  const M = window.MESA, Z = M.sup;
  const TIPO = { duvida: ['Dúvida', 'ic-regras'], problema: ['Problema', 'fig-chave'], denuncia: ['Denúncia', 'sn-adv-m'], sugestao: ['Sugestão', 'ic-anuncios'] };
  const quando = ms => { const d = new Date(ms), h = new Date(), f = o => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', ...o }).format(d), k = x => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(x); return k(d) === k(h) ? f({ hour: '2-digit', minute: '2-digit' }) : f({ day: '2-digit', month: '2-digit' }) + ', ' + f({ hour: '2-digit', minute: '2-digit' }) };

  window.MESA_ATENDE = function (X, K) {
    const { esc, hex, pl, fala, U, segBt, titulo } = X, { SOM } = SIS, { cp, rd } = U, { sala, comRasc, pede, bt, abas, vazio, FECHA, VOLTA, nav, sm, md, pagina, comum, cont, area, contou, abre, grava, liga } = K;

    /* ---------- Atendimento ---------- */
    function atendimento() {
      const st = { aba: 'es', p: 0 }, G = { es: c => !c.encerrado && !c.respondido, re: c => !c.encerrado && c.respondido, fe: c => c.encerrado }, L = a => Z.SAC.filter(G[a]);
      const NADA = { es: ['Ninguém espera resposta', 'Quando alguém falar com a equipe, o pedido aparece aqui.'], re: ['Nenhum pedido respondido', 'Aqui ficam os que esperam a pessoa voltar a falar.'], fe: ['Nenhum pedido encerrado', ''] };
      return abre({ tit: 'Atendimento', nome: 'sac', onde: () => st.aba, abas: [st, ['es', 're', 'fe']],
        html: () => `${abas([['es', 'Esperam', L('es').length], ['re', 'Respondidos', L('re').length], ['fe', 'Encerrados']], st.aba)}<div class="fr-li">${pagina(L(st.aba), c => nav(`data-i="${c.id}"`, md(`/v3/img-mesa/${TIPO[c.tipo][1]}.webp`), c.assunto, sm(`${esc(c.nome)} · ${TIPO[c.tipo][0]}`), quando(c.mexido)), st, vazio(...NADA[st.aba]))}</div>`, pe: () => FECHA,
        toque(d, b, V) { if (comum(d, b, V, st)) return; if (d.i) V.abre(um(Z.SAC.find(c => c.id === d.i), V), `[data-i="${d.i}"]`) } }, ['sac']);
      function um(c, V) {
        let F = null, erro = '', iniciou = false; const id = c.id, eu = () => Z.SAC.find(x => x.id === id) || c;
        const v = comRasc('sac-' + id, () => ({ t: '' }), Fo => ({ tit: 'Pedido', nome: 'sac1', vivo: true,
          html: () => { const x = eu(); return `<div class="sa-de"><i class="me-md"><img src="/v3/img-mesa/${TIPO[x.tipo][1]}.webp" alt=""></i><p><b>${esc(x.assunto)}</b><small>${esc(x.nome)} · ${TIPO[x.tipo][0]} · ${x.encerrado ? 'encerrado' : x.respondido ? 'respondido' : 'espera resposta'}</small></p></div><ol class="sa-cv" id="saCv" tabindex="0" aria-label="Conversa">${F ? F.map(f => `<li class="${f.equipe ? 'eq' : ''}"><b>${f.equipe ? `Equipe <i>· ${esc(f.quem || 'Mesa alta')}</i>` : esc(f.quem || x.nome)}</b>${SIS.fotoSac.html({ id: String(f.id).replace(/[^\w-]/g, ''), foto: f.foto })}${f.texto ? `<p>${esc(f.texto)}</p>` : ''}<time>${quando(f.em)}</time></li>`).join('') : `<li class="nd">${erro ? esc(erro) : 'Lendo a conversa…'}</li>`}</ol>${x.encerrado ? '' : cp('Resposta', area('t', Fo().t, 1000, 'A pessoa vê a resposta como "Equipe".', 3), 'sem o seu nome') + cont(Fo().t.length, 1000)}` },
          monta: B => { const l = B.querySelector('.sa-cv'); l.scrollTop = l.scrollHeight },
          pe: () => erro ? bt('data-rele', 'Tentar de novo', 'me-gr') + VOLTA : eu().encerrado ? bt('data-abre', 'Reabrir', 'me-gr') + VOLTA : bt('data-ir', 'Responder', 'me-gr') + segBt('fim', 'Encerrar', 'frio', 'Encerrar fecha a conversa. Dá para reabrir depois.'),
          digita(n, V) { Fo().t = n.value; contou(n, V) },
          toque(d, b, V) {
            if ('ver' in d) return SIS.fotoSac.ver(b);
            if ('rele' in d) { erro = ''; V.pinta('#frT'); return le() }
            if ('abre' in d) return grava(V, 'sac', { action: 'reabrir', id }, () => !eu().encerrado, () => { V.pinta('#frT'); liga(V, 'Pedido reaberto') });
            if (!('ir' in d)) return; const f = Fo(), t = f.t.trim(); if (t.length < 2) return V.erro('Escreva a resposta.', 't');
            grava(V, 'sac', { action: 'responder', id, texto: t }, () => false, () => { v.zera(); F = [...(F || []), { equipe: true, quem: M.EU, texto: t, em: Date.now(), id: 'x' + Date.now() }]; st.aba = 're'; V.pinta('.sa-cv'); liga(V, 'Resposta enviada'); le() }, f.ped ??= M.novo(), 'a sua resposta') },
          async segura(k, V) { if (k !== 'fim') return; if (await le() && V.topo() === v) return V.erro('Chegou uma mensagem nova. Leia antes de encerrar.'); if (V.topo() === v) grava(V, 'sac', { action: 'encerrar', id }, () => eu().encerrado, () => { V.sobe(); liga(V, 'Pedido encerrado', 'toque') }) } }));
        const le = async () => { const r = await PONTE.mesa({ le: ['sacfala'], id }); if (!V.O.viva()) return; const d = r.d?.sacfala, deles = (F || []).filter(f => !f.equipe).length, primeira = !F, sai = l => l.map(f => f.em + f.texto).join('|'), antes = F && sai(F); if (d) { F = d.falas; erro = '' } else if (!F) { erro = r.falhas?.sacfala || 'Sem resposta do servidor. Confira a conexão.'; fala(erro) } const nova = !primeira && F.filter(f => !f.equipe).length > deles; if (V.topo() !== v || F && sai(F) === antes && !erro) return nova; const T = V.B.querySelector('textarea'), at = document.activeElement, foco = T && at === T, cur = T?.selectionStart, k = V.O.J.contains(at) ? CD.chave(at) || '#frT' : undefined, C = V.B.querySelector('.sa-cv'), topo = C && C.scrollHeight - C.scrollTop - C.clientHeight > 40 && !primeira ? C.scrollTop : null; V.pinta(foco ? 'textarea' : k); if (foco) V.B.querySelector('textarea')?.setSelectionRange(cur, cur); if (topo !== null) V.B.querySelector('.sa-cv').scrollTop = topo; if (nova) { SOM.tocar('aviso', .5); fala(`Mensagem nova de ${eu().nome}`) } return nova };
        le(); const tR = setInterval(() => { if (!V.O.viva() || iniciou && V.topo() !== v) return clearInterval(tR); iniciou = true; if (!document.hidden && V.topo() === v && !V.O.J.querySelector('.enche,[aria-busy=true]')) le() }, 15000), calaS = PONTE.ouve('sac', () => { if (!V.O.viva() || iniciou && V.topo() !== v) return calaS(); if (!document.hidden && V.topo() === v && !V.O.J.querySelector('.enche,[aria-busy=true]')) le() }); return v;
      }
    }

    /* ---------- Karma do caso ---------- */
    const lado = n => n < 0 ? 'Caos' : 'Ordem', dado = x => x.karma ? `${Math.abs(x.karma)} ${lado(x.karma)}` : '';
    function karma(c, quem) {
      const st = { p: 0 }, l = () => M.aceitos(c), FIM = x => x.d ? M.DEC[x.d] : 'Sem decisão';
      const lista = { tit: 'Karma do caso', nome: 'karma', vivo: true, html: () => `<p class="me-tx sc-i">O Karma leva a pessoa para a Ordem ou para o Caos. Ela não vê o número nem quem deu.</p><div class="fr-li">${pagina(l(), x => nav(`data-i="${x.id}"`, hex(x), M.chama(x), (M.conta(x) ? `<small class="me-ct"><span class="so-leitor">Conta: </span>${esc(M.conta(x))}</small>` : '') + sm(FIM(x)), dado(x), x.karma < 0 ? 'sa-c' : 'sa-o'), st, vazio('Ninguém aceito neste caso'))}</div>`, pe: () => FECHA, toque(d, b, V) { if (comum(d, b, V, st)) return; if (d.i) V.abre(um(l().find(x => x.id === +d.i)), `[data-i="${d.i}"]`) } };
      return sala(quem ? um(quem) : lista, X.mudou);
      function um(x) {
        const rotulo = f => !f.l ? 'Dar Karma' : `Dar ${f.n || '…'} para ${f.l < 0 ? 'o Caos' : 'a Ordem'}`;
        const v = comRasc(`karma-${c.id}-${x.id}`, () => ({ l: 0, n: 50, m: '' }), F => ({ tit: 'Dar Karma', nome: 'karma1', vivo: true,
          html: () => { const f = F(); return `<div class="fr-rs">${hex(x)}<p>${M.quemE(x)}<small>${esc(titulo(c))} · ${FIM(x)}</small></p></div>${x.karma ? `<p class="me-tx sa-ja">Já recebeu neste caso: <b>${dado(x)}</b></p>` : ''}<div class="fr-sg sa-ld" role="radiogroup" aria-label="Para que lado">${[[1, 'Ordem'], [-1, 'Caos']].map(([k, n], i) => `<button type="button" ${rd(f.l === k, !!f.l, i)} data-ld="${k}" class="${k < 0 ? 'c' : 'o'}"><img src="/v3/img-mesa/${k < 0 ? 'coringa' : 'fig-coroa'}.webp" alt=""><b>${n}</b></button>`).join('')}</div><p class="fr-rt" id="saQ">Quanto</p><div class="sa-qt"><div role="radiogroup" aria-labelledby="saQ" style="display:contents">${[10, 25, 50, 100].map((n, i) => `<button type="button" ${rd(f.n === n, [10, 25, 50, 100].includes(f.n), i)} data-qt="${n}">${n}</button>`).join('')}</div><input data-c="n" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" class="${f.n && ![10, 25, 50, 100].includes(f.n) ? 'on' : ''}" value="${f.n && ![10, 25, 50, 100].includes(f.n) ? f.n : ''}" placeholder="Outro" aria-label="Outro valor, de 1 a 999"></div>${cp('Motivo', `<input data-c="m" value="${esc(f.m)}" maxlength="160" autocomplete="off" placeholder="Por que esta pessoa recebe">`, 'opcional, só a equipe vê')}` },
          pe: () => bt('data-ir', rotulo(F()), 'me-gr') + (quem ? FECHA : VOLTA),
          digita(n, V) { const f = F(); if (n.dataset.c !== 'n') { if (n.dataset.c) f[n.dataset.c] = n.value; return } const t = n.value.replace(/\D/g, '').slice(0, 3); if (t !== n.value) n.value = t; f.n = +t || 0; f.ped = null; n.classList.toggle('on', !!f.n); const Q = [...V.B.querySelectorAll('[data-qt]')], tem = Q.some(b => +b.dataset.qt === f.n); Q.forEach((b, i) => { const on = +b.dataset.qt === f.n; b.setAttribute('aria-checked', on); b.tabIndex = on || !tem && !i ? 0 : -1 }); const g = V.O.J.querySelector('[data-ir] span') || V.O.J.querySelector('[data-ir]'); if (g) g.textContent = rotulo(f) },
          toque(d, b, V) { const f = F(); if (d.ld || d.qt) f.ped = null; if (d.ld) { f.l = +d.ld; SOM.tocar('toque', .5); V.pinta(`[data-ld="${d.ld}"]`) } else if (d.qt) { f.n = +d.qt; SOM.tocar('toque', .5); V.pinta(`[data-qt="${d.qt}"]`) } else if ('ir' in d) {
            if (!f.l) return V.erro('Escolha Ordem ou Caos.'); if (!f.n) return V.erro('Escreva um valor de 1 a 999.', 'n'); const antes = x.karma || 0, delta = f.l * f.n; pede(V, 'record', { action: 'karma', voteId: c.id, playerId: M.UID[x.id], delta, motivo: f.m.trim() }, () => (x.karma || 0) === antes + delta, () => { v.ok = true; X.recibo(`${f.n} de Karma para ${f.l < 0 ? 'o Caos' : 'a Ordem'}: ${esc(x.nome)}`); SOM.tocar('confirma', .6); quem ? V.O.fecha() : V.sobe() }, f.ped ??= M.novo(), `Karma de ${x.nome}`) } } }));
        return v;
      }
    }
    return { atendimento, karma };
  };
})();

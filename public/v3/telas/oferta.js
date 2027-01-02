/* A cortesia do Anfitrião: instalar o app e ligar as notificações, uma vez só, logo depois do tutorial.
   Quem marca é a entrada do jogo (devo-experience.tsx, sessionStorage 'devo-oferta'). Textos do jogo (shared/pwa-offer.tsx). */
(function () {
  const CHAVE = 'devo-oferta', { SOM, ICONE } = SIS; let tenta = 0, aberta = false;
  const quer = () => { try { return sessionStorage.getItem(CHAVE) === '1' } catch { return false } }, feito = () => { try { sessionStorage.removeItem(CHAVE) } catch {} };
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const CEL = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="9" y="3.5" width="14" height="25" rx="2.4" fill="currentColor" fill-opacity=".16"/><path d="M13.5 6.6h5"/><rect x="11.4" y="9" width="9.2" height="14" rx=".6" stroke-width="1"/><path d="M16 12.6l2.4 2.4-2.4 2.4-2.4-2.4z" fill="var(--carmim)" stroke="none"/><circle cx="16" cy="25.6" r="1" fill="currentColor"/></svg>';
  const TELA = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3.5" y="5" width="25" height="17" rx="1.8" fill="currentColor" fill-opacity=".16"/><rect x="6" y="7.4" width="20" height="12.2" stroke-width="1"/><path d="M12.5 27h7M16 22v5M10 27.6h12"/><path d="M16 10.6l2.9 2.9-2.9 2.9-2.9-2.9z" fill="var(--carmim)" stroke="none"/></svg>';
  const ios = () => PONTE.d.app.ios, droid = /android/i.test(navigator.userAgent);
  const passos = () => ios() ? ['Abra no <b>Safari</b>.', 'Toque em <b>Compartilhar</b> (quadrado com seta).', 'Escolha <b>Adicionar à Tela de Início</b>.']
    : droid ? ['Toque no menu <b>⋮</b> do navegador.', 'Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.']
    : ['No Chrome ou Edge, clique no ícone de <b>instalar</b> no fim da barra de endereço.', 'Ou abra o menu <b>⋮</b> e escolha <b>Instalar DEVO</b> (ou <b>Salvar e compartilhar → Criar atalho</b>).', 'O atalho aparece na área de trabalho e no menu Iniciar.'];
  function abre() {
    aberta = true; SIS.guardaAvisos?.(); let ult = '', como = false, ocupado = false;
    const S = CD.sobre({ cls: 'ctz-veu', trava: true, rotulo: 'Uma última cortesia', foco: '.ctz-jan', aoFechar() { aberta = false; feito(); document.removeEventListener('ponte', pinta) },
      html: `<section class="ctz-jan sis-janela" tabindex="-1">${LUZ}
  <header class="cab"><span class="ex" aria-hidden="true">${ICONE.sino}</span><span>Cortesia do Anfitrião</span></header>
  <h2>Uma última cortesia</h2>
  <div class="ctz-fala"><span class="sis-orbe" aria-hidden="true"><span class="cx"><img src="rostos/rato-120.webp" srcset="rostos/rato-180.webp 1.5x" alt="" width="60" height="60"></span></span><p>“Deixe o DEVO na sua tela e permita que eu te chame. Assim, quando algo acontecer aqui dentro, você saberá antes de todos.”</p></div>
  <div class="sis-div" aria-hidden="true"></div>
  <div class="ctz-li" id="ctzI"></div><ol class="ctz-passos" id="ctzP" tabindex="-1" hidden></ol><div class="ctz-li" id="ctzN"></div>
  <p class="so-leitor" role="status" id="ctzV"></p>
  <div class="ctz-pe"><small>Você pode mudar isso depois em Ajustes.</small><button type="button" class="bt" id="ctzF"><span>Depois</span></button></div></section>` });
    const Q = s => S.J.querySelector(s);
    const linha = (ic, t, d, bt, selo) => `<i class="ctz-ic" aria-hidden="true">${ic}</i><div><strong>${t}</strong><small>${d}</small></div>${selo ? `<em class="ctz-selo ${selo[1] || ''}">${selo[0]}</em>` : bt || ''}`;
    function pinta() {
      const { instalado, podeInstalar, permissao: p } = PONTE.d.app, as = JSON.stringify([instalado, podeInstalar, p, como]); if (as === ult) return; ult = as; const f = document.activeElement?.id;
      if (instalado) como = false;
      Q('#ctzI').innerHTML = linha(ios() || droid ? CEL : TELA, ios() || droid ? 'Ícone na tela inicial' : 'Atalho na área de trabalho', 'Abre o jogo em tela cheia, como um app.',
        `<button type="button" class="bt sim" id="ctzIb" aria-label="${podeInstalar ? 'Instalar' : 'Como? Instalar'} o atalho"${podeInstalar ? '' : ` aria-expanded="${como}" aria-controls="ctzP"`}><span>${podeInstalar ? 'Instalar' : 'Como?'}</span></button>`, instalado && ['Instalado', 'ok']);
      Q('#ctzP').hidden = !como; Q('.ctz-jan').classList.toggle('como', como); if (como) Q('#ctzP').innerHTML = passos().map(x => `<li>${x}</li>`).join('');
      Q('#ctzN').innerHTML = linha(ICONE.sino, 'Notificações', p === 'denied' ? 'Bloqueadas. Libere nas permissões do navegador.' : p === 'unsupported' ? (ios() ? 'No iPhone, instale o ícone primeiro e abra por ele.' : 'Este navegador não suporta notificações.') : 'Avisos de mensagens, trocas e do seu tempo.',
        p === 'default' ? '<button type="button" class="bt sim" id="ctzNb" aria-label="Ativar notificações"><span>Ativar</span></button>' : '', p === 'granted' ? ['Ativadas', 'ok'] : p === 'denied' && ['Bloqueadas']);
      Q('#ctzF span').textContent = instalado && p === 'granted' ? 'Continuar' : 'Depois';
      if (f === 'ctzIb' || f === 'ctzNb') (Q('#' + f) || Q('#ctzF')).focus({ preventScroll: true });
      const faz = async (b, acao, diz) => { if (ocupado) return; ocupado = true; b.setAttribute('aria-disabled', 'true'); SOM.tocar('toque'); let ok; try { ok = await acao() } catch {} ocupado = false; if (!S.viva()) return; b.removeAttribute('aria-disabled'); const t = diz(ok); if (t) SOM.tocar('confirma', .8); Q('#ctzV').textContent = t || (ok === 'denied' ? 'Notificações bloqueadas. Libere nas permissões do navegador.' : '') };
      const i = Q('#ctzIb'), n = Q('#ctzNb');
      if (i) i.onclick = () => { if (podeInstalar) return faz(i, () => PONTE.instala(), ok => ok === true && 'Instalado.'); SOM.tocar('toque'); como = !como; pinta() };
      if (n) n.onclick = () => faz(n, () => PONTE.notificacoes(), r => r === 'granted' && 'Notificações ativadas.');
    }
    pinta(); document.addEventListener('ponte', pinta); Q('#ctzF').onclick = () => S.fecha();
  }
  /* espera a vez: depois do Começar, das portas que abrem, da conversa e da visita */
  function ve() {
    clearTimeout(tenta); if (SIS.naJanela || aberta || !quer()) return; const a = PONTE.d.app; if (a.instalado && a.permissao === 'granted') return feito();
    if (!SIS.atual() || document.querySelector('.intro,.veu,.ce-veu') || CER.ocupada() || CER.aberta() || PONTE.d.chamada) { tenta = setTimeout(ve, 900); return } abre();
  }
  (SIS.aoMontar = SIS.aoMontar || []).push(() => { clearTimeout(tenta); if (quer()) tenta = setTimeout(ve, 1600) });
})();

/* A partida da Sala de Jogos, do lado de dentro: som, a linha com a sala no servidor, a conversa e o perfil de quem joga.
   Quem chama é components/devo/arcade/partida-quadro.tsx (window.DEVO_PARTIDA, na página de fora). Não sabe regra de jogo nenhum. */
(function () {
  let w = window; const FORA = (() => { while (w !== w.parent) { w = w.parent; try { if (w.DEVO_PARTIDA) return w.DEVO_PARTIDA } catch { return null } } return null })();
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), fino = matchMedia('(pointer: fine)'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const D = FORA ? FORA.partida : null, NOME = D ? D.oponente.replace(' (tutorial)', '') : '', NOME1 = NOME.length > 12 ? NOME.split(' ')[0] : NOME, CURTO = NOME1.length > 13 ? NOME1.slice(0, 12) + '…' : NOME1;

  /* ---------- som: os mesmos arquivos do Sistema ---------- */
  const SOM = (() => {
    const GANHO = { fecha: .4, desce: .45, abre: .7, confirma: .7, troca: .9, premio: 1.6, aviso: 1.6, raro: 1.8, salto: 2 }, ARQ = ['toque', 'abre', 'fecha', 'troca', 'aviso', 'confirma', 'premio', 'desce'], MP3 = { raro: 'powerUp7', salto: 'phaseJump3' }, BASE = new URL('../sons/', document.currentScript.src).href, buf = {}, indo = {}; let ac = null;
    const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch { return null } } if (ac.state === 'suspended') ac.resume(); return ac };
    const pega = k => { const a = ctx(); return a ? indo[k] ||= fetch(BASE + (MP3[k] ? MP3[k] + '.mp3' : k + '.wav')).then(r => r.arrayBuffer()).then(b => a.decodeAudioData(b)).then(b => { buf[k] = b }).catch(() => { delete indo[k] }) : Promise.resolve() };
    const acorda = () => { if (S.ligado) { ctx(); ARQ.forEach(pega) } };
    ['pointerdown', 'keydown'].forEach(n => addEventListener(n, acorda, { once: true, capture: true }));
    document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : S.ligado && ac.resume() });
    const S = { ligado: !!(D && D.som), ctx, tocar(nome, vol = 1, taxa = 1) { if (!S.ligado) return; const a = ctx(); if (!a) return; const b = buf[nome]; if (!b) { const t = performance.now(); pega(nome).then(() => { if (buf[nome] && performance.now() - t < 500) S.tocar(nome, vol, taxa) }); return } const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = taxa; g.gain.value = vol * (GANHO[nome] || 1) * (calmo.matches ? .6 : 1) * .8; s.connect(g).connect(a.destination); s.start() } };
    return S;
  })();

  /* ---------- pedidos ---------- */
  async function pede(url, corpo, ms = 8000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(url, { cache: 'no-store', signal: c.signal, ...(corpo ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) } : {}) }), j = await r.json().catch(() => null); if (!r.ok || !j) throw Object.assign(new Error(j && j.error || 'Sem resposta do servidor.'), { status: r.status }); return j } finally { clearTimeout(t) }
  }

  /* ---------- a sala: uma consulta a cada `ms`, com o que o jogo tiver para contar; `ja()` manda na hora ----------
     `bate()` devolve a ação do momento; `chega(sala)` recebe só a resposta mais nova; `cai(on)` avisa que a conexão foi ou voltou; `some()`, que a sala não existe mais. */
  function sala({ ms = 500, bate, chega, cai, some, falta }) {
    let vez = 0, valeu = 0, fim = false, fora = false, desvio = D.desvio, preso = false, t = 0, sumiu = 0, hora = 0, tc = 0, abertos = 0, dito = '';
    const base = Date.now() - performance.now(), agora = () => performance.now() + base + desvio;
    /* um tropeço só não é queda: avisa depois de 2,5 s sem resposta boa */
    const caiu = on => { if (on) { if (!fora && !tc) tc = setTimeout(() => { tc = 0; if (!fim) { fora = true; cai(true) } }, navigator.onLine === false ? 0 : 2500) } else { clearTimeout(tc); tc = 0; if (fora) { fora = false; cai(false) } } };
    async function manda() {
      const n = ++vez; abertos++; let act; try { act = bate() } catch (e) { console.error(e) }
      try {
        const r = await pede('/api/arcade', { action: 'room', roomId: D.sala, act }, 6000); if (r.finish && r.finish.timeDeltaMs) FORA.credita(r.finish.timeDeltaMs); if (fim) return; sumiu = 0;
        /* o relógio: antes da largada vale a resposta que chegou mais depressa; depois só anda para a frente, se o aparelho dormiu. Resposta lenta o faria voltar */
        const d = r.serverNow - (performance.now() + base); if (preso ? d - desvio > 1500 : d > desvio) desvio = d;
        caiu(navigator.onLine === false); /* dois pedidos podem se cruzar no caminho: vale a ordem em que o servidor respondeu */ if (r.serverNow < hora) return; hora = r.serverNow; valeu = Math.max(valeu, n); if (r.status === 'finished' || r.status === 'cancelled') { fim = true; clearTimeout(t) } if (r.status === 'cancelled') return some(); chega(r); const s = r.status === 'active' && r.oppFora != null ? Math.ceil(r.oppFora / 1000) : 0, f = s ? `${CURTO} caiu. Tem ${s} s para voltar.` : ''; if (falta && f !== dito) { const novo = !dito !== !f; dito = f; falta(f, novo) }
      } catch (e) { if (fim) return; if (e.status === 404 || e.status === 403 || e.status === 401) { if (++sumiu > 2) { fim = true; clearTimeout(t); return some() } } if (n >= valeu) caiu(true) } finally { abertos-- }
    }
    const gira = () => { if (fim) return; if (abertos > 2) return void (t = setTimeout(gira, 300)); const q = performance.now(); /* resposta presa na rede não segura as seguintes: passado 1,2 s, pergunta de novo (até três ao mesmo tempo) */ Promise.race([manda(), new Promise(ok => setTimeout(ok, 1200))]).finally(() => { if (!fim) t = setTimeout(gira, Math.max(60, ms - (performance.now() - q))) }) };
    const rede = () => { if (navigator.onLine === false) caiu(true); else manda() }, viu = () => { if (!document.hidden && !fim) manda() }; addEventListener('online', rede); addEventListener('offline', rede); document.addEventListener('visibilitychange', viu); gira();
    return { agora, ja: () => { if (!fim) manda() }, firma: () => { preso = true }, para: () => { fim = true; clearTimeout(t) }, get acabou() { return fim } };
  }

  /* ---------- a conversa da partida: some quando ela acaba ---------- */
  function conversa({ eu, chega, reage }) {
    const url = `/api/arcade?view=chat&channel=${encodeURIComponent(D.canal)}`, vistos = new Set(), minhas = []; let primeira = true, vivo = true, t = 0;
    async function busca() {
      try {
        const { messages } = await pede(url); if (!vivo) return;
        for (const m of messages) { if (vistos.has(m.id)) continue; vistos.add(m.id); const meu = m.author === eu() && (!m.pid || m.pid !== D.pid); if (m.body.startsWith('::')) { if (!primeira && !meu) reage(m.body.slice(2), m.author); continue } if (meu) { const i = minhas.indexOf(m.body); if (i >= 0) { minhas.splice(i, 1); continue } } chega(meu ? 'Você' : m.author, m.body, meu, primeira) }
        primeira = false;
      } catch { } if (vivo) t = setTimeout(busca, document.hidden ? 8000 : 2200);
    }
    t = setTimeout(busca, 900);
    return { diz: async tx => { minhas.push(tx); try { await pede('/api/arcade', { action: 'chat', channel: D.canal, body: tx }); return '' } catch (e) { const i = minhas.indexOf(tx); if (i >= 0) minhas.splice(i, 1); return e.status ? e.message : 'A mensagem não foi. Verifique a conexão.' } }, para() { vivo = false; clearTimeout(t) } };
  }
  /* o mini perfil de quem joga, o mesmo do Sistema (app/v3/perfil), por cima da mesa; a partida segue por trás */
  let pfV = null;
  function perfil(pid) {
    if (pfV || !pid) return; const volta = document.activeElement, v = pfV = document.createElement('iframe'), J = document.getElementById('mesa'); let tema = 'claro'; try { tema = localStorage.getItem('devo-sis-tema') || tema } catch { }
    const fecha = () => { if (pfV !== v) return; pfV = null; J.inert = false; SOM.tocar('fecha', .6); v.classList.add('sai'); setTimeout(() => v.remove(), calmo.matches ? 0 : 180); (volta && volta.isConnected && !volta.closest('[inert]') ? volta : J.querySelector('[role=dialog]') || J).focus({ preventScroll: true }) };
    v.className = 'pf-quadro'; v.title = 'Perfil de jogador'; v.src = `/v3/perfil?tema=${tema === 'escuro' ? 'escuro' : 'claro'}&pid=${encodeURIComponent(pid)}`; window.PERFIL_FORA = { som: SOM, fecha }; perfil.fecha = fecha;
    J.inert = true; SOM.tocar('abre', .6); document.body.append(v); v.addEventListener('load', () => v.contentWindow && v.contentWindow.focus());
  }

  /* ---------- abre o jogo na mesa ---------- */
  function comeca(jogo) {
    if (!D) return; const J = document.getElementById('mesa'), S = { J, viva: () => true, filha: null }; J.innerHTML = jogo.html({ treino: D.treino, op: NOME, lado: D.lado }); let fora = false; const sai = f => (...a) => { if (fora) return; fora = true; f(...a) };
    const P = jogo.monta(S, { treino: D.treino, hab: { 1400: .6, 1800: 1 }[D.forca] || .25, op: NOME, pid: D.pid, lado: D.lado, semente: D.semente, largada: D.largada, aoSair: sai(g => FORA.sai(g === true || g === 'fechada' ? g : false)), aoFim: sai((r, t) => FORA.acaba(r, t)) });
    const volta = () => { if (pfV) { if (!(pfV.contentWindow && pfV.contentWindow.VOLTA && pfV.contentWindow.VOLTA())) perfil.fecha() } else P.volta() }; FORA.volta = volta; addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); volta() } }); addEventListener('pagehide', () => P.limpa()); SIS.partida = P; FORA.pronto(); J.focus({ preventScroll: true });
  }
  /* o que a pessoa escolhe vale também nos outros aparelhos dela; se não gravar, fica neste */
  const salva = settings => { pede('/api/arcade', { action: 'settings', settings }).catch(() => { }) };
  window.CD = { esc }; window.SIS = { SOM, calmo, fino, sala, conversa, perfil, comeca, salva, ajustes: D && D.ajustes || {}, foto: D && D.foto };
})();

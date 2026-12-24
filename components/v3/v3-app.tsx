'use client'

import dynamic from 'next/dynamic'
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ambienteEntra, ambientePreferencia, calaSfx, setAmbientePreferencia, setMuted, stopAmbient, stopMusic, type AmbientePreferencia } from '@/lib/devo/audio'
import { promptInstall, requestNotifications, sendTestPush, usePwa } from '@/lib/devo/pwa'
import { getCard } from '@/lib/devo/cards'
import { arteDaCarta } from '@/lib/devo/cartas-arte'
import { PULSE_CRITICAL_MS } from '@/lib/devo/pulse'
import type { SaveData } from '@/lib/devo/save'
import type { NotificationItem } from '@/lib/devo/types'
import { ArcadeUnlock } from '@/components/devo/arcade/arcade-unlock'
import { useCalendario } from '@/components/devo/calendario/dados'
import { useCenas } from '@/components/devo/dialogo'
import { useMuted } from '@/components/devo/hooks'
import { useAnuncios } from '@/components/devo/os/anuncios-card'
import { useDevoEngine } from '@/components/devo/os/use-devo-engine'
import { AVISO_GALO_TITULO, NarrativaHost, useNarrativa } from '@/components/devo/progressao/narrativa-host'
import { SISTEMAS } from '@/components/devo/progressao/sistemas'
import { useAcesso } from '@/components/devo/progressao/use-acesso'
import { callName, DevoProvider, useDevo } from '@/components/devo/state/devo-store'
import { ResgateCartas } from '@/components/devo/state/resgate-cartas'
import { CenasGatilho } from '@/components/devo/torres/gatilho'
import { BackExitHint, useBackHandler, voltaSilenciosa } from '@/components/devo/use-back-handler'
import { useMarcaVisto, useTravaDe } from '@/components/v2/acesso'
import { voltarJanela } from '@/components/v2/voltar'
import './v3.css'

/**
 * DEVO v3: o Sistema aprovado no protótipo roda dentro de um quadro da mesma origem (app/v3/quadro + public/v3), com o
 * estilo dele isolado do resto do site. Esta página é o jogo em volta: save, relógio, narrativa, prêmios e permissões
 * continuam aqui e no servidor. O quadro só enxerga `window.DEVO_PONTE` (public/v3/ponte.js é o outro lado).
 * Tela que ainda não chegou ao v3 abre a versão atual por cima (V2TelaUnica): nenhuma função se perde.
 */

/** Telas que o quadro já tem. As outras abrem a versão atual. */
const NO_V3 = new Set(['inicio', 'calendario', 'ajustes', 'avisos'])
/** Nome da tela no v3 → id do sistema no jogo (os outros são iguais). */
const PARA_JOGO: Record<string, string> = { status: 'virtudes', votos: 'record', igreja: 'casa' }
const DO_JOGO: Record<string, string> = { virtudes: 'status', record: 'votos' }
const SOM = 'devo-sis-som'
const AVISO_MS = 5600
/** Sem o quadro de pé depois disto, a espera oferece uma saída. */
const ESPERA_MS = 12000
const CHECKIN_MS = 15000

// as telas da versão atual só vêm quando uma delas abre (ou com a página parada, logo depois de entrar)
const trazTelas = () => import('@/components/v2/v2-app')
const V2TelaUnica = dynamic(() => trazTelas().then((m) => m.V2TelaUnica), {
  ssr: false,
  loading: () => (
    <p className="v3-espera" role="status">
      Abrindo…
    </p>
  ),
})

type Alvo = { tipo: 'diario' } | { tipo: 'evento'; eventoId: string }
type Aviso = { id: string; app: string; titulo: string; corpo: string; tom?: string; em: number; visita: boolean }

export function V3App(props: { initialPlayerName: string | null; initialCharacterName: string | null; initialSave: SaveData | null }) {
  return (
    <DevoProvider {...props}>
      <NarrativaHost cartaoFlutuante={false}>
        <Palco />
      </NarrativaHost>
      <ArcadeUnlock />
      {props.initialPlayerName && <ResgateCartas />}
      <BackExitHint />
    </DevoProvider>
  )
}

function Palco() {
  useDevoEngine()
  const { state, dispatch } = useDevo()
  const acesso = useAcesso()
  const travaDe = useTravaDe()
  const marcaVisto = useMarcaVisto()
  const narrativa = useNarrativa()
  const cenas = useCenas()
  const cal = useCalendario()
  const anuncios = useAnuncios()
  const pwa = usePwa()
  const mudo = useMuted()
  const [ambiente, setAmbiente] = useState<AmbientePreferencia>('auto')
  const [cima, setCima] = useState<string | null>(null)
  // o que cobre o quadro: a tela da versão atual, uma cena com NPC ou a revelação da Sala de Jogos
  const cena = !!cenas.aberta
  const coberto = !!cima || cena || state.arcadeReveal
  const quadro = useRef<HTMLIFrameElement>(null)
  const eu = acesso.eu

  /* ---- som: a escolha vale neste aparelho; o aviso tem o som do Sistema, então o antigo cala enquanto o quadro está na frente ---- */
  useEffect(() => {
    setAmbiente(ambientePreferencia())
    try {
      if (localStorage.getItem(SOM) === '0') setMuted(true)
    } catch {}
  }, [])
  useEffect(() => {
    calaSfx('notify', !cima)
    return () => calaSfx('notify', false)
  }, [cima])

  /* ---- o que o quadro enxerga ---- */
  const d = cal.data
  const estado = {
    nome: callName(state) ?? 'Record',
    cargo: eu?.cargo ?? 'player',
    fim: state.timerEndsAt,
    critico: PULSE_CRITICAL_MS,
    conta: state.characterName && state.playerName && state.characterName !== state.playerName ? state.playerName : null,
    fragmentos: eu?.inventario.find((i) => i.key === 'fragmento_arcano')?.quantity ?? 0,
    arcano: eu?.arcano ?? null,
    cartas: state.inventory.length,
    trocas: state.tradesCompleted,
    naoLidas: state.unread.mensagens ?? 0,
    galo: narrativa.galoDisponivel,
    travas: Object.fromEntries(SISTEMAS.map((s) => [DO_JOGO[s.id] ?? s.id, travaDe(s.id)] as const).filter(([, t]) => t)),
    ocultas: [...(!eu || eu.cargo === 'player' ? ['mesa'] : []), ...(state.arcadeUnlocked || acesso.salaJogos ? [] : ['jogos'])],
    avisos: state.notifications.map(avisoDe),
    anuncios: anuncios.data?.anuncios ?? [],
    calendario: d ?? null,
    calErro: !d && !!cal.error,
    som: !mudo,
    ambiente,
    app: { instalado: pwa.installed, podeInstalar: !!pwa.installEvent, ios: pwa.isIos, permissao: pwa.permission },
  }
  const foto = JSON.stringify(estado)
  const fotoRef = useRef(foto)
  fotoRef.current = foto
  const ouvintes = useRef(new Set<() => void>())
  useEffect(() => ouvintes.current.forEach((f) => f()), [foto])

  const cimaRef = useRef(cima)
  cimaRef.current = cima
  const cenaRef = useRef(cena)
  cenaRef.current = cena
  const fecha = useCallback((depois?: () => void) => {
    const tinha = cimaRef.current && (window.history.state as { v3Cima?: boolean } | null)?.v3Cima
    cimaRef.current = null
    setCima(null)
    if (tinha) voltaSilenciosa(depois)
    else depois?.()
  }, [])
  /* ---- abrir uma tela: a do v3 no quadro; as outras, a versão atual por cima ---- */
  const abre = useCallback(
    (nome: string) => {
      const jogo = PARA_JOGO[nome] ?? nome
      const v3 = DO_JOGO[nome] ?? nome
      if (NO_V3.has(v3)) {
        fecha(() => {
          const w = quadro.current?.contentWindow
          if (w && v3 !== 'avisos') w.location.hash = `#${v3}`
        })
        return
      }
      marcaVisto(jogo, travaDe(jogo))
      setCima(jogo)
    },
    [fecha, marcaVisto, travaDe],
  )

  // o voltar do aparelho fecha a tela de cima: ela ganha uma entrada própria no histórico (o quadro tem as dele)
  useEffect(() => {
    if (!cima && !cena) return
    const marca = () => {
      if ((cimaRef.current || cenaRef.current) && !(window.history.state as { v3Cima?: boolean } | null)?.v3Cima) window.history.pushState({ ...(window.history.state ?? {}), v3Cima: true }, '')
    }
    marca()
    const pop = () => window.setTimeout(marca)
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [cima, cena])
  // a cena acabou por ela mesma (não pelo voltar): a entrada dela sai em silêncio
  const tinhaCena = useRef(false)
  useEffect(() => {
    if (tinhaCena.current && !cena && !cimaRef.current && (window.history.state as { v3Cima?: boolean } | null)?.v3Cima) voltaSilenciosa()
    tinhaCena.current = cena
  }, [cena])
  useBackHandler(!!cima, () => {
    if (cima && voltarJanela[cima === 'mesa' ? 'record' : cima]?.()) return
    setCima(null)
  })
  const antes = useRef(false)
  useEffect(() => {
    if (antes.current && !coberto) quadro.current?.contentWindow?.focus()
    antes.current = coberto
  }, [coberto])

  const sair = useCallback(() => {
    stopMusic()
    stopAmbient()
    window.location.assign('/')
  }, [])

  // a Melissa ainda não apresenta o Calendário aqui: a arte dela é refeita antes (PLANO-PASSAGEM.md). O servidor não marca
  // a cena como vista, então ela toca quando a versão nova chegar.

  // virou o dia em Brasília: o check-in de hoje já é outro
  const viradaEm = d?.liberado ? d.diario.proximoDiaEm : 0
  const recarregaCal = cal.mutate
  useEffect(() => {
    if (!viradaEm) return
    const t = window.setTimeout(() => void recarregaCal(), Math.min(2 ** 31 - 1, Math.max(5000, viradaEm - Date.now() + 2000)))
    return () => window.clearTimeout(t)
  }, [viradaEm, recarregaCal])

  /* ---- a ponte ---- */
  const avisaQuadro = useRef<((a: Aviso) => void) | null>(null)
  const [ouve, setOuve] = useState(false)
  const [pronto, setPronto] = useState(false)
  const agora = useRef({ abre, sair, checkin: cal.checkin, recarregaCal, marcaVisto, travaDe, narrativa })
  agora.current = { abre, sair, checkin: cal.checkin, recarregaCal, marcaVisto, travaDe, narrativa }
  const ponte = useMemo(
    () => ({
      estado: () => JSON.parse(fotoRef.current),
      assina: (f: () => void) => {
        ouvintes.current.add(f)
        return () => void ouvintes.current.delete(f)
      },
      avisos: (f: (a: Aviso) => void) => {
        avisaQuadro.current = f
        setOuve(true)
        return () => {
          if (avisaQuadro.current !== f) return
          avisaQuadro.current = null
          setOuve(false)
        }
      },
      abre: (k: string) => agora.current.abre(k),
      viu: (k: string) => {
        const id = PARA_JOGO[k] ?? k
        agora.current.marcaVisto(id, agora.current.travaDe(id))
      },
      galo: () => agora.current.narrativa.galoDisponivel && agora.current.narrativa.abrirGalo(),
      sair: () => agora.current.sair(),
      checkin: async (alvo: Alvo) => {
        try {
          const r = await Promise.race([agora.current.checkin(alvo), new Promise<never>((_, nao) => window.setTimeout(() => nao(new TypeError('demorou')), CHECKIN_MS))])
          // dá tempo de a página receber o ciclo novo antes de o quadro ler
          await new Promise((ok) => window.setTimeout(ok, 60))
          const id = r.ok ? r.aplicado.cartaId : null
          if (!id) return r
          const c = getCard(id)
          return { ...r, carta: { nome: c.name, efeito: c.effect, arte: arteDaCarta(id)?.src ?? null } }
        } catch (e) {
          return { ok: false, erro: e instanceof Error && e.name !== 'TypeError' ? e.message : 'O Calendário não respondeu. Tente de novo.' }
        }
      },
      /** true = o servidor respondeu. */
      recarrega: async (q: string) => {
        if (q !== 'calendario') return true
        try {
          return !!(await agora.current.recarregaCal())
        } catch {
          return false
        }
      },
      pronto: () => setPronto(true),
      titulo: (t: string) => {
        document.title = t
      },
      limpaAvisos: () => dispatch({ type: 'CLEAR_NOTIFICATIONS' }),
      som: (on: boolean) => {
        setMuted(!on)
        try {
          localStorage.setItem(SOM, on ? '1' : '0')
        } catch {}
      },
      ambiente: (v: AmbientePreferencia) => {
        setAmbientePreferencia(v, false)
        setAmbiente(v)
      },
      ambienteEntra: () => ambienteEntra(),
      instala: () => promptInstall(),
      notificacoes: () => requestNotifications(),
      testa: () => sendTestPush(),
    }),
    [dispatch],
  )
  useEffect(() => {
    const w = window as Window & { DEVO_PONTE?: typeof ponte }
    w.DEVO_PONTE = ponte
    return () => {
      delete w.DEVO_PONTE
    }
  }, [ponte])

  /* ---- avisos que chegam: um de cada vez no quadro; com uma cena na frente, esperam; com a tela antiga, ela mostra ---- */
  const chegou = state.toasts[0]
  const [intervalo, setIntervalo] = useState(false)
  const livre = ouve && !coberto && !intervalo
  useEffect(() => {
    if (!chegou || !livre) return
    // sai da fila já na entrega: abrir uma tela no meio não faz o mesmo aviso aparecer de novo
    try {
      avisaQuadro.current?.(avisoDe(chegou))
    } catch {}
    dispatch({ type: 'DISMISS_TOAST', id: chegou.id })
    setIntervalo(true)
  }, [chegou, livre, dispatch])
  useEffect(() => {
    if (!intervalo) return
    const t = window.setTimeout(() => setIntervalo(false), AVISO_MS)
    return () => window.clearTimeout(t)
  }, [intervalo])

  /* ---- o quadro entra quando as primeiras respostas chegam (ou depois de 4 s, com o que houver) ---- */
  const [prazo, setPrazo] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setPrazo(true), 4000)
    return () => window.clearTimeout(t)
  }, [])
  const respondeu = !!eu && (!!d || !!cal.error) && (!!anuncios.data || !!anuncios.error)
  const [entrou, setEntrou] = useState(false)
  useEffect(() => {
    if (respondeu || prazo) setEntrou(true)
  }, [respondeu, prazo])
  const [src, setSrc] = useState('')
  useEffect(() => {
    // recarregar a página volta à tela em que se estava; o que vier no endereço (?tema, ?foto) segue para o quadro
    let tela = 'inicio'
    try {
      tela = sessionStorage.getItem('devo-v3-tela') || tela
    } catch {}
    setSrc(`/v3/quadro${window.location.search}#${NO_V3.has(tela) ? tela : 'inicio'}`)
  }, [])

  // o que está atrás para de se mexer (também quando a cena abriu antes de o quadro ficar de pé)
  useEffect(() => {
    if (pronto) quadro.current?.contentDocument?.documentElement.classList.toggle('coberto', coberto)
  }, [pronto, coberto])

  /* ---- a espera: some com o Sistema de pé; se ele não vier, oferece uma saída ---- */
  const [demora, setDemora] = useState(false)
  const [claro, setClaro] = useState(false)
  useLayoutEffect(() => {
    let t: string | null = null
    try {
      t = localStorage.getItem('devo-sis-tema')
    } catch {}
    setClaro(t === 'claro' || (t !== 'escuro' && matchMedia('(prefers-color-scheme: light)').matches))
  }, [])
  useEffect(() => {
    if (pronto) return
    const t = window.setTimeout(() => setDemora(true), ESPERA_MS)
    return () => window.clearTimeout(t)
  }, [pronto])
  useEffect(() => {
    if (!pronto) return
    // os atalhos do Sistema valem desde a entrada, sem precisar clicar nele antes
    if (document.activeElement === document.body) quadro.current?.contentWindow?.focus()
    const t = window.setTimeout(() => void trazTelas().catch(() => {}), 2500)
    return () => window.clearTimeout(t)
  }, [pronto])

  /* ---- monitor grande: o Sistema cresce junto e o zoom do navegador continua valendo por cima (DIRECAO-DESKTOP.md) ---- */
  const [k, setK] = useState(1)
  useEffect(() => {
    let dpr = devicePixelRatio
    let larg = outerWidth
    let pz = 1
    const mede = () => {
      if (Math.abs(outerWidth - larg) < 3 && devicePixelRatio !== dpr) pz *= devicePixelRatio / dpr
      dpr = devicePixelRatio
      larg = outerWidth
      const w = innerWidth * pz
      setK(w < 1700 ? 1 : Math.min(2.6, Math.max(1, Math.min(w / 1600, (innerHeight * pz) / 800))))
    }
    mede()
    window.addEventListener('resize', mede)
    return () => window.removeEventListener('resize', mede)
  }, [])

  return (
    <>
      <div className="v3-palco" inert={coberto}>
        {entrou && src && <iframe ref={quadro} src={src} title="Sistema DEVO" style={k > 1 ? { zoom: k } : undefined} />}
        {!pronto && (
          <div className={claro ? 'v3-espera claro' : 'v3-espera'}>
            <p role="status">{demora ? 'O Sistema não respondeu.' : 'Abrindo o Sistema…'}</p>
            {demora && (
              <div>
                <button type="button" onClick={() => window.location.reload()}>
                  Tentar de novo
                </button>
                <button type="button" onClick={sair}>
                  Tela inicial
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      {cima && (
        <div className="v3-cima">
          <NaoAbriu key={cima} onFechar={() => fecha()}>
            <V2TelaUnica id={cima} onFechar={() => fecha()} onAbre={abre} onExit={sair} />
          </NaoAbriu>
        </div>
      )}
      <CenasGatilho />
    </>
  )
}

/** A tela pedida não veio (a rede caiu no meio): o Sistema continua de pé e dá para fechar ou tentar de novo. */
class NaoAbriu extends Component<{ onFechar: () => void; children: ReactNode }, { caiu: boolean }> {
  state = { caiu: false }
  static getDerivedStateFromError() {
    return { caiu: true }
  }
  render() {
    if (!this.state.caiu) return this.props.children
    return (
      <div className="v3-espera" role="alertdialog" aria-label="Esta tela não abriu" onKeyDown={(e) => e.key === 'Escape' && this.props.onFechar()}>
        <p>Esta tela não abriu.</p>
        <div>
          <button type="button" autoFocus onClick={() => window.location.reload()}>
            Tentar de novo
          </button>
          <button type="button" onClick={this.props.onFechar}>
            Fechar
          </button>
        </div>
      </div>
    )
  }
}

function avisoDe(n: NotificationItem): Aviso {
  return { id: n.id, app: n.appId, titulo: n.title, corpo: n.body, tom: n.tone, em: n.createdAt, visita: n.title === AVISO_GALO_TITULO }
}

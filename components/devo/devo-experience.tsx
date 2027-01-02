'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { playStart, startAmbientSePermitido, unlockAudio } from '@/lib/devo/audio'
import { IntroScreen } from './intro/intro-screen'
import { PrologueScreen } from './intro/prologue-screen'
import { LandingScreen } from './landing/landing-screen'
import { AccessScreen, type AccessMode } from './naming/access-screen'
import { authClient } from '@/lib/auth-client'
import { abreOutra, listaContas, marcaContas, temContas, trocaConta } from '@/lib/devo/contas-cliente'

const AUTO_START_KEY = 'devo_auto_start'
// O jogo antigo (`?antigo`) e o Sistema v2 (v3 fechado) só são baixados quando abrem: a capa, o login e a entrada não os carregam.
const DevoOS = dynamic(() => import('./os/devo-os').then((m) => m.DevoOS), { ssr: false })
const V2Sistema = dynamic(() => import('../v2/v2-app').then((m) => m.V2Sistema), { ssr: false })
const NarrativaHost = dynamic(() => import('./progressao/narrativa-host').then((m) => m.NarrativaHost), { ssr: false })
const ArcadeUnlock = dynamic(() => import('./arcade/arcade-unlock').then((m) => m.ArcadeUnlock), { ssr: false })
const ResgateCartas = dynamic(() => import('./state/resgate-cartas').then((m) => m.ResgateCartas), { ssr: false })
const PwaOffer = dynamic(() => import('./shared/pwa-offer').then((m) => m.PwaOffer), { ssr: false })
import { callName, DevoProvider, postSave, useDevo } from './state/devo-store'
import { registraCartas } from '@/lib/devo/cards'
import type { CartaCriada } from '@/lib/devo/cartas-criadas'
import type { SaveData } from '@/lib/devo/save'
import { BackExitHint, useBackHandler } from './use-back-handler'
import { Curtain, useCurtain, type CurtainOptions } from './kit/transition'
import { JourneyCurtain, type JourneyCurtainTone } from './intro/journey-curtain'
import './landing/entrada.css'
import { TelaEntrada } from './shared/tela-entrada'
import { Espera, type TemaEspera } from '@/components/v3/espera'

/**
 * Cada cortina tem tom e direção coerentes com o que acontece (IDENTIDADE.md §8, DIRECAO-2 §2):
 * - Despertando: aço, avança (nascimento do Record, a sessão começa).
 * - Deadly Vote: mármore negro com anel e corte rubi, avança, som de revelação (o jogo mortal se apresenta).
 * - Inicializando DEVO / Reconectando: FRONTEIRA noite → papel — a folha de registro é impressa sobre a
 *   tela (tom `interior` do kit) e o sistema começa.
 * - Saindo: mármore negro, volta (lâminas no sentido contrário).
 */
const CURTAIN_STYLE: Record<string, CurtainOptions> = {
  Despertando: { tone: 'gold', direction: 'forward' },
  Reconectando: { tone: 'interior', direction: 'forward' },
  Saindo: { tone: 'system', direction: 'back' },
  'Deadly Vote': { tone: 'alert', direction: 'forward', sfx: 'reveal' },
  'Inicializando DEVO': { tone: 'interior', direction: 'forward', sfx: 'reveal' },
}
/** Cortinas desenhadas na Jornada (paleta do mármore) em vez da `Curtain` do kit. */
const JOURNEY_CURTAIN: Record<string, JourneyCurtainTone> = { 'Deadly Vote': 'vote', Saindo: 'night' }

export function DevoExperience({
  conta = null,
  initialPlayerName,
  initialCharacterName = null,
  initialSave,
  v3 = false,
  cartas = [],
}: {
  conta?: string | null
  initialPlayerName: string | null
  initialCharacterName?: string | null
  initialSave: SaveData | null
  /** O DEVO v3 aberto a todos: o Sistema é a página /v3; aqui ficam a capa, o login, o prólogo e o tutorial. */
  v3?: boolean
  /** As cartas criadas na Mesa que estão no jogo. */
  cartas?: CartaCriada[]
}) {
  useState(() => registraCartas(cartas)) // antes de qualquer tela olhar o catálogo
  return (
    <DevoProvider conta={conta} initialPlayerName={initialPlayerName} initialCharacterName={initialCharacterName} initialSave={initialSave}>
      <DevoRoot v3={v3} conta={conta} />
      <BackExitHint />
      <TelaEntrada />
    </DevoProvider>
  )
}

/** Do fim da entrada para o Sistema v3: grava onde o jogador está e troca de página. */
function VaiAoV3() {
  const { state, dispatch } = useDevo()
  const agora = useRef(state)
  const [falhou, setFalhou] = useState(false)
  const vai = useCallback(async () => {
    setFalhou(false)
    // quem já jogava não mudou nada na capa: gravar a cópia desta página apagaria o que o Sistema salvou depois
    if (agora.current.welcomed && !agora.current.story) return window.location.replace('/v3')
    // o fim do tutorial também vale para o salvamento automático de saída, senão ele manda a história aberta por cima
    dispatch({ type: 'STORY', story: null })
    const r = await postSave({ ...agora.current, story: null }, 15000)
    if (r?.ok) window.location.replace('/v3')
    else setFalhou(true)
  }, [dispatch])
  useEffect(() => void vai(), [vai])
  // o mesmo mostrador que espera por ele na página do Sistema, já no tema do aparelho
  const [tema] = useState<TemaEspera>(() => {
    try {
      const t = localStorage.getItem('devo-sis-tema')
      return t === 'escuro' || t === 'aparelho' ? t : 'claro'
    } catch {
      return 'claro'
    }
  })
  return (
    <div className="v3-vai">
      <Espera tema={tema} fase={falhou ? 'parou' : 'abre'} texto={falhou ? 'Sem resposta do servidor. Confira a conexão.' : 'Abrindo o Sistema…'}>
        {falhou && (
          <div>
            <button type="button" autoFocus onClick={() => void vai()}>
              Tentar de novo
            </button>
          </div>
        )}
      </Espera>
    </div>
  )
}

function DevoRoot({ v3, conta }: { v3: boolean; conta: string | null }) {
  const { state, dispatch } = useDevo()
  // Cortina única (kit/transition): ação em 850ms, some em 1800ms, ignora cliques duplos.
  const { curtain, run } = useCurtain()
  const [naming, setNaming] = useState<AccessMode | null>(null)
  const [offerPwa, setOfferPwa] = useState(false)
  const [prologue, setPrologue] = useState(true)
  const [antigo, setAntigo] = useState(false)
  useEffect(() => setAntigo(new URLSearchParams(window.location.search).has('antigo')), [])

  useEffect(() => {
    const wake = () => {
      unlockAudio()
      startAmbientSePermitido()
    }
    window.addEventListener('pointerdown', wake, { once: true })
    window.addEventListener('keydown', wake, { once: true })
    return () => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [])

  const transition = useCallback(
    (label: string, action: () => void) => {
      run(label, action, CURTAIN_STYLE[label] ?? {})
    },
    [run],
  )

  const beginSession = useCallback(() => {
    playStart()
    transition('Despertando', () => {
      setPrologue(true)
      dispatch({ type: 'START_SESSION' })
    })
  }, [dispatch, transition])

  // "Começar" never resumes or resets an existing record: it always asks for a fresh invite code.
  const start = useCallback(() => setNaming('invite'), [])

  useEffect(() => {
    if (!state.playerName || window.sessionStorage.getItem(AUTO_START_KEY) !== '1') return
    window.sessionStorage.removeItem(AUTO_START_KEY)
    beginSession()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const signOut = useCallback(async () => {
    await authClient.signOut()
    marcaContas(false)
    window.location.reload()
  }, [])

  // quem trocou de conta para experimentar outra (Owner e Anfitrião) volta por aqui, mesmo sem ter chegado ao Sistema
  const [voltaPara, setVoltaPara] = useState<{ id: string; nome: string } | null>(null)
  useEffect(() => {
    if (!conta || !temContas()) return
    void listaContas().then((r) => {
      const c = r.ok ? (r.contas ?? []).filter((x) => !x.atual && !x.fora) : []
      setVoltaPara(c.find((x) => x.cargo === 'owner' || x.cargo === 'anfitriao') ?? c[0] ?? null)
    })
  }, [conta])
  const [trocando, setTrocando] = useState(false)
  const [erroTroca, setErroTroca] = useState('')
  const voltaConta = useCallback(async () => {
    if (!voltaPara || trocando) return
    setTrocando(true)
    setErroTroca('')
    const r = await trocaConta(voltaPara.id)
    if (r.ok) return abreOutra()
    setErroTroca(r.erro)
    setTrocando(false)
  }, [voltaPara, trocando])

  const exitToLanding = useCallback(() => {
    transition('Saindo', () => dispatch({ type: 'SET_PHASE', phase: 'landing' }))
  }, [dispatch, transition])

  useBackHandler(state.phase === 'os', exitToLanding)
  useBackHandler(state.phase === 'intro', () => {})
  useBackHandler(naming !== null, () => setNaming(null))
  useBackHandler(offerPwa, () => setOfferPwa(false))

  return (
    <>
      {state.phase === 'landing' && (
        <LandingScreen
          playerName={callName(state)}
          gender={state.profile.gender}
          canContinue
          veiled={naming !== null}
          onStart={start}
          onSignOut={state.playerName ? signOut : undefined}
          fimDoTempo={state.playerName ? state.timerEndsAt : undefined}
          outraConta={voltaPara?.nome}
          onOutraConta={voltaConta}
          trocandoConta={trocando}
          erroOutraConta={erroTroca}
          onContinue={() => {
            if (!state.playerName) {
              setNaming('login')
              return
            }
            if (!state.hasSession) {
              beginSession()
              return
            }
            // Saiu no meio da encenação inicial: volta exatamente à fala em que parou.
            if (!state.welcomed) {
              playStart()
              transition('Reconectando', () => {
                setPrologue(state.story?.part !== 'tutorial')
                dispatch({ type: 'SET_PHASE', phase: 'intro' })
              })
              return
            }
            // no v3 o som toca no Começar do Sistema, que é outra página
            if (!v3 || antigo) playStart()
            transition('Reconectando', () => dispatch({ type: 'SET_PHASE', phase: 'os' }))
          }}
        />
      )}
      {state.phase === 'intro' && prologue && (
        <PrologueScreen
          playerName={callName(state)}
          startIndex={state.story?.part === 'prologue' ? state.story.index : 0}
          startVars={state.story?.part === 'prologue' ? state.story.vars : undefined}
          onProgress={(index, vars) => dispatch({ type: 'STORY', story: { part: 'prologue', index, vars } })}
          onFinish={() =>
            transition('Deadly Vote', () => {
              dispatch({ type: 'STORY', story: { part: 'tutorial', index: 0 } })
              setPrologue(false)
            })
          }
        />
      )}
      {state.phase === 'intro' && !prologue && (
        <IntroScreen
          playerName={callName(state)}
          startIndex={state.story?.part === 'tutorial' ? state.story.index : 0}
          onProgress={(index) => dispatch({ type: 'STORY', story: { part: 'tutorial', index } })}
          onFinish={() =>
            transition('Inicializando DEVO', () => {
              // no v3 a cortesia aparece dentro do Sistema (public/v3/telas/oferta.js)
              if (v3 && !antigo) window.sessionStorage.setItem('devo-oferta', '1')
              dispatch({ type: 'SET_PHASE', phase: 'os' })
              window.setTimeout(() => setOfferPwa(true), 1600)
            })
          }
        />
      )}
      {state.phase === 'os' && v3 && !antigo && <VaiAoV3 />}
      {state.phase === 'os' && (!v3 || antigo) && (
        <NarrativaHost cartaoFlutuante={antigo}>
          {/* DEVO v2 para todos (dono, 08/11/2026). O sistema antigo ainda abre com ?antigo no endereço. */}
          {antigo ? <DevoOS onExit={exitToLanding} /> : <V2Sistema onExit={exitToLanding} />}
        </NarrativaHost>
      )}
      {state.phase === 'os' && (!v3 || antigo) && offerPwa && <PwaOffer onClose={() => setOfferPwa(false)} />}
      {state.phase === 'os' && (!v3 || antigo) && <ArcadeUnlock />}
      {state.phase === 'os' && (!v3 || antigo) && state.playerName && <ResgateCartas />}

      {naming && (
        <AccessScreen
          mode={naming}
          onCancel={() => setNaming(null)}
          onAuthenticated={(kind, name, character) => {
            if (kind === 'registered') {
              // Cadastro novo: sem recarregar e sem passar pela landing. A cortina "Despertando" cobre o
              // documento e termina direto no prólogo (a sessão já está no cookie; o save nasce agora).
              playStart()
              transition('Despertando', () => {
                setNaming(null)
                dispatch({ type: 'SET_PLAYER', name })
                if (character) dispatch({ type: 'SET_CHARACTER', name: character })
                setPrologue(true)
                dispatch({ type: 'START_SESSION' })
              })
              return
            }
            // Login: recarrega para o servidor hidratar o progresso salvo.
            window.location.reload()
          }}
        />
      )}

      {curtain && JOURNEY_CURTAIN[curtain.label] ? <JourneyCurtain state={curtain} tone={JOURNEY_CURTAIN[curtain.label]} /> : <Curtain state={curtain} />}
    </>
  )
}

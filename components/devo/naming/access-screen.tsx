'use client'

import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { checkInviteCode } from '@/app/actions/player'
import { authClient } from '@/lib/auth-client'
import { playSfx } from '@/lib/devo/audio'
import { cn } from '@/lib/utils'
import { EntradaButton } from '../landing/entrada-button'
import { GlyphAlert, GlyphArrow, GlyphCheck, GlyphClip } from '../kit/glyphs'
import { Stamp } from '../kit/stamp'
import { useVisibleViewport } from '../kit/viewport'

export type AccessMode = 'invite' | 'login'
type Step = 'code' | 'register' | 'login'
type FieldId = 'code' | 'user' | 'char' | 'pass' | 'pass2'
type Status = 'idle' | 'ok' | 'error'

const USERNAME_MAX = 40
/** Tempo do carimbo "Aceito" antes do corte para o cadastro, e o meio da faixa diagonal. */
const STAMP_HOLD_MS = 620
const WIPE_SWAP_MS = 330

/** Any characters are allowed; collapsing whitespace only stops "Ana  Lima" from passing as a different name than "Ana Lima". */
function cleanName(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}
/** O código do convite entra com os traços no lugar, mesmo digitado sem eles (DEVO-XXXX-XXXX). */
function comTracos(value: string) {
  const m = /^DEVO([A-Z0-9]{4})([A-Z0-9]{4})$/.exec(value.trim())
  return m ? `DEVO-${m[1]}-${m[2]}` : value
}
const INVITE_HEADER = 'x-devo-invite'
const CHARACTER_HEADER = 'x-devo-character'
const CHARACTER_MAX = 40

const SIGNUP_ERRORS: Record<string, string> = {
  INVITE_INVALID: 'Esse código acabou de ser usado. Peça outro.',
  INVITE_REQUIRED: 'Um código de convite é obrigatório.',
  NAME_TAKEN: 'Esse nome já pertence a outro jogador.',
  USERNAME_IS_ALREADY_TAKEN: 'Esse nome de usuário já existe.',
  USERNAME_IS_ALREADY_TAKEN_PLEASE_TRY_ANOTHER: 'Esse nome de usuário já existe.',
  USER_ALREADY_EXISTS: 'Esse nome de usuário já existe.',
  PASSWORD_TOO_SHORT: 'A senha precisa ter pelo menos 6 caracteres.',
  PASSWORD_TOO_LONG: 'A senha pode ter no máximo 128 caracteres.',
  INVALID_USERNAME: 'Escolha um nome para você.',
  USERNAME_IS_TOO_LONG: `O nome pode ter até ${USERNAME_MAX} caracteres.`,
  INVALID_ORIGIN: 'O sistema recusou esta janela. Recarregue a página e tente de novo.',
}

function signupError(err: { code?: string; message?: string } | null | undefined) {
  const code = err?.code ?? ''
  const message = err?.message ?? ''
  const known = SIGNUP_ERRORS[code] ?? SIGNUP_ERRORS[message]
  if (known) return known
  if (`${code}${message}`.includes('INVITE')) return SIGNUP_ERRORS.INVITE_INVALID
  if (`${code}${message}`.toUpperCase().includes('ORIGIN')) return SIGNUP_ERRORS.INVALID_ORIGIN
  return `Não foi possível criar a conta${message ? ` (${message})` : ''}. Tente novamente.`
}

/** Qual campo a mensagem de erro aponta (para marcar o campo em vermelho). */
function fieldOf(message: string): FieldId | null {
  if (/personagem/i.test(message)) return 'char'
  if (/nome/i.test(message)) return 'user'
  if (/não conferem/i.test(message)) return 'pass2'
  if (/senha/i.test(message)) return 'pass'
  if (/código|convite/i.test(message)) return 'code'
  return null
}

/** Hex keeps the internal e-mail valid for any allowed username (e.g. "nome." or "a..b"). */
function internalEmail(name: string) {
  const hex = Array.from(new TextEncoder().encode(name.toLowerCase()), (b) => b.toString(16).padStart(2, '0')).join('')
  return `u${hex}@jogador.devo`
}

const STEP_META: Record<Step, { index: string; of: string; stamp: string; ring: string }> = {
  code: { index: 'I', of: 'II', stamp: 'Convite', ring: 'DEVO · ADMISSÃO · USO ÚNICO ·' },
  register: { index: 'II', of: 'II', stamp: 'Registro', ring: 'COMPANHIA · DE · DESPERTADOS ·' },
  login: { index: 'I', of: 'I', stamp: 'Retorno', ring: 'DEVO · RECORD SYSTEM · RETORNO ·' },
}

/**
 * Acesso como "documento de admissão": papel marfim com costura do diário sobre a cena do sigilo.
 * Convite → (carimbo "Aceito" + corte diagonal) → cadastro; ou login direto.
 * ids preservados: #devo-code #devo-user #devo-pass #devo-pass2 (o roteiro de captura usa).
 */
export function AccessScreen({
  mode,
  onAuthenticated,
  onCancel,
}: {
  mode: AccessMode
  onAuthenticated: (kind: 'registered' | 'logged-in', name: string, character?: string) => void
  onCancel: () => void
}) {
  const [step, setStep] = useState<Step>(mode === 'login' ? 'login' : 'code')
  const [code, setCode] = useState('')
  const [username, setUsername] = useState('')
  const [character, setCharacter] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [errorField, setErrorField] = useState<FieldId | null>(null)
  const [errorSeq, setErrorSeq] = useState(0)
  const [pending, setPending] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [wipe, setWipe] = useState<{ seq: number; back: boolean } | null>(null)
  const [touched, setTouched] = useState<Partial<Record<FieldId, boolean>>>({})
  const timers = useRef<number[]>([])
  const view = useVisibleViewport()
  const folha = useRef<HTMLDivElement>(null)

  // ao fechar, o foco volta ao botão que abriu o documento (a capa ainda está inerte neste instante)
  const [antes] = useState(() => (typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null)))
  useEffect(() => {
    return () => {
      window.setTimeout(() => antes?.isConnected && antes.focus({ preventScroll: true }), 60)
    }
  }, [antes])

  const avisouSair = useRef(false)
  /** Teclado: Escape volta à capa e o Tab gira dentro do documento. */
  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && !pending && !accepted) {
      e.preventDefault()
      if (e.repeat) return // tecla segurada não vale como o segundo toque
      // com algo já escrito, o primeiro Escape só pergunta: ninguém perde o cadastro por engano
      if (step === 'register' && (username || character || password) && !avisouSair.current) {
        avisouSair.current = true
        fail('Aperte Esc de novo para sair. O que você escreveu será apagado.', null)
        return
      }
      onCancel()
      return
    }
    if (e.key !== 'Tab') avisouSair.current = false
    if (e.key !== 'Tab' || !folha.current) return
    const alvos = [...folha.current.querySelectorAll<HTMLElement>('button, input, a[href]')].filter((x) => !x.hasAttribute('disabled') && x.tabIndex >= 0 && x.offsetParent)
    const [primeiro, ultimo] = [alvos[0], alvos[alvos.length - 1]]
    if (!primeiro) return
    if (e.shiftKey ? document.activeElement === primeiro : document.activeElement === ultimo) {
      e.preventDefault()
      ;(e.shiftKey ? ultimo : primeiro).focus()
    }
  }

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  /** Corte diagonal entre etapas: a faixa cobalto cobre o papel e a etapa troca no meio dela. */
  const cutTo = (next: Step, back = false) => {
    setWipe((w) => ({ seq: (w?.seq ?? 0) + 1, back }))
    later(() => setStep(next), WIPE_SWAP_MS)
    later(() => setWipe(null), 820)
  }

  const fail = (message: string, field: FieldId | null = fieldOf(message)) => {
    playSfx('error')
    setError(message)
    setErrorField(field)
    setErrorSeq((n) => n + 1)
  }

  const clearError = () => {
    if (error) {
      setError(null)
      setErrorField(null)
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (pending || accepted) return
    setError(null)
    setErrorField(null)
    setPending(true)
    try {
      if (step === 'code') {
        const res = await checkInviteCode(code)
        if (!res.ok) return fail(res.error, 'code')
        playSfx('confirm')
        // Carimbo "Aceito" no convite → corte diagonal → cadastro.
        setAccepted(true)
        later(() => {
          cutTo('register')
          later(() => setAccepted(false), WIPE_SWAP_MS)
        }, STAMP_HOLD_MS)
        return
      }

      const name = cleanName(username)
      if (!name) return fail('Escolha um nome para você.', 'user')
      if (password.length < 6) return fail('A senha precisa ter pelo menos 6 caracteres.', 'pass')

      if (step === 'register') {
        const hero = cleanName(character)
        if (!hero) return fail('Dê um nome ao seu personagem.', 'char')
        if (password !== confirm) return fail('As senhas não conferem.', 'pass2')
        const { error: err } = await authClient.signUp.email(
          { email: internalEmail(name), password, name, username: name, displayUsername: name },
          { headers: { [INVITE_HEADER]: code, [CHARACTER_HEADER]: encodeURIComponent(hero) } },
        )
        if (err) return fail(signupError(err))
        playSfx('confirm')
        onAuthenticated('registered', name, hero)
        return
      }

      const { error: err } = await authClient.signIn.username({ username: name, password })
      if (err) return fail('Usuário ou senha incorretos.', 'pass')
      playSfx('confirm')
      onAuthenticated('logged-in', name)
    } catch {
      fail('O sistema não respondeu. Tente novamente.', null)
    } finally {
      setPending(false)
    }
  }

  const title = step === 'code' ? 'Convite' : step === 'register' ? 'Quem é você?' : 'Identifique-se'
  const lead =
    step === 'code'
      ? 'O DEVO só abre para quem foi chamado. Digite o código que você recebeu.'
      : step === 'register'
        ? 'Escolha o nome do jogador (é com ele que você entra) e o nome do personagem: é assim que todos no DEVO vão chamar você.'
        : 'Entre com o nome e a senha que você escolheu.'

  const name = cleanName(username)
  const canSubmit =
    step === 'code'
      ? code.trim().length >= 6
      : name.length > 0 && password.length >= 6 && (step === 'login' || (confirm.length > 0 && cleanName(character).length > 0))

  // Estado de cada campo: erro (servidor ou validação local), ok (requisito cumprido) ou neutro.
  const passShort = password.length > 0 && password.length < 6
  const mismatch = confirm.length > 0 && confirm !== password && (Boolean(touched.pass2) || confirm.length >= password.length)
  const status: Record<FieldId, Status> = {
    code: errorField === 'code' ? 'error' : accepted ? 'ok' : 'idle',
    user: errorField === 'user' ? 'error' : name.length > 0 ? 'ok' : 'idle',
    char: errorField === 'char' ? 'error' : cleanName(character).length > 0 ? 'ok' : 'idle',
    pass: errorField === 'pass' || (touched.pass && passShort) ? 'error' : step === 'register' && password.length >= 6 ? 'ok' : 'idle',
    pass2: errorField === 'pass2' || mismatch ? 'error' : confirm.length > 0 && confirm === password ? 'ok' : 'idle',
  }
  const inline: Partial<Record<FieldId, string>> = {
    pass: touched.pass && passShort ? `Mínimo de 6 caracteres · faltam ${6 - password.length}` : undefined,
    pass2: mismatch ? 'As senhas ainda não são iguais' : undefined,
  }

  const meta = STEP_META[step]
  const keyboard = Boolean(view?.keyboard)

  const focusIntoView = (el: HTMLElement) => {
    window.setTimeout(() => {
      // campo já inteiro à vista: não rola (a ficha nascia com o cabeçalho cortado)
      const folha = el.closest('.devo-scroll')?.getBoundingClientRect()
      const campo = el.getBoundingClientRect()
      if (folha && campo.top > folha.top + 24 && campo.bottom < folha.bottom - 40) return
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 280)
  }

  return (
    <div
      ref={folha}
      onKeyDown={teclas}
      role="dialog"
      aria-modal="true"
      aria-labelledby="devo-access-title"
      className="en-root fixed inset-x-0 z-[90] flex flex-col"
      style={{ top: view?.top ?? 0, height: view ? view.h : '100dvh' }}
    >
      {/* Véu: a cena do sigilo continua viva atrás do documento. */}
      <div aria-hidden="true" className="animate-dv-fade absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--dv-ink)_10%,transparent)_0%,color-mix(in_oklab,var(--dv-ink)_45%,transparent)_42%,color-mix(in_oklab,var(--dv-ink)_92%,transparent)_100%)]" />

      <div className="relative min-h-0 flex-1">
        <form onSubmit={submit} noValidate className={cn('relative mx-auto flex h-full w-full max-w-md flex-col justify-end px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-[max(env(safe-area-inset-top),20px)] sm:justify-center', step === 'register' && 'md:max-w-[760px]')}>
          <div className="en-doc-in relative mt-4 flex max-h-full min-h-0 flex-col drop-shadow-[0_34px_40px_rgba(0,0,0,0.8)]">
            {/* Papel marfim com canto dobrado */}
            <div aria-hidden="true" className="absolute inset-0 overflow-hidden [clip-path:polygon(0_0,calc(100%-28px)_0,100%_28px,100%_100%,0_100%)]">
              <div className="dv-paper-bg absolute inset-0" />
              <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_20%_0%,rgba(255,255,255,0.35),transparent_60%),radial-gradient(90%_60%_at_100%_100%,color-mix(in_oklab,var(--dv-gold-deep)_18%,transparent),transparent_70%)]" />
              {/* Corte diagonal entre etapas */}
              {wipe && (
                <span key={wipe.seq} className={cn('absolute -inset-y-[10%] left-[-20%] w-[140%]', wipe.back ? 'en-wipe-back' : 'en-wipe')}>
                  <span className="dv-marble-dark absolute inset-0" />
                  <span className="absolute inset-y-0 left-0 w-[2px] bg-dv-gold" />
                  <span className="absolute inset-y-0 right-0 w-[2px] bg-dv-gold" />
                </span>
              )}
            </div>
            <span aria-hidden="true" className="absolute right-0 top-0 size-7 bg-[linear-gradient(225deg,transparent_50%,var(--dv-paper-2)_50%,var(--dv-gold))] shadow-[-2px_2px_4px_rgba(0,0,0,0.25)]" />
            {/* Costura do diário */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-[9px] border border-dashed border-dv-paper-ink/25 [clip-path:polygon(0_0,calc(100%-22px)_0,100%_22px,100%_100%,0_100%)]" />
            {/* Fita marcadora + clipe */}
            <span aria-hidden="true" className="absolute -top-2.5 left-7 h-11 w-5 bg-[linear-gradient(90deg,var(--dv-ink),var(--dv-ink-4)_50%,var(--dv-ink))] shadow-[inset_1px_0_0_rgba(186,176,159,0.55),inset_-1px_0_0_rgba(186,176,159,0.55),0_3px_6px_rgba(0,0,0,0.35)] [clip-path:polygon(0_0,100%_0,100%_100%,50%_80%,0_100%)]" />
            <GlyphClip className="absolute -top-4 left-[3.4rem] size-9 rotate-[18deg] text-[var(--dv-marble-vein)] drop-shadow-[0_2px_1px_rgba(0,0,0,0.35)]" />

            <div className="devo-scroll relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-4 pt-9 text-dv-paper-ink sm:px-8 md:pt-6" onScroll={(e) => e.currentTarget.toggleAttribute('data-rolou', e.currentTarget.scrollTop > 6)}>
              {/* Cabeçalho do formulário */}
              <div className="flex items-start justify-between gap-3 pl-12">
                <p className="dv-label text-[10px] leading-relaxed text-dv-paper-ink/70">
                  Companhia de Despertados
                  <br />
                  <span className="text-dv-paper-ink">Admissão · DEVO</span>
                </p>
                <p className="dv-label shrink-0 text-right text-[10px] leading-relaxed text-dv-paper-ink/75">
                  Form. A-72
                  <br />
                  Etapa {meta.index}/{meta.of}
                </p>
              </div>

              <Stamp
                key={`stamp-${step}`}
                shape="round"
                text={meta.stamp}
                ring={meta.ring}
                tone="cobalt"
                size={step === 'register' ? 56 : 76}
                rotate={14}
                animate
                className={cn('pointer-events-none absolute right-3 top-[4.9rem] opacity-80 max-md:right-2 md:top-[4.2rem] transition-opacity', keyboard && 'opacity-0')}
              />

              {/* O recorte do cut-in começa na borda do bloco: o respiro fica DENTRO dele (pt), senão o acento
                  de "QUEM É" (acima da linha) é cortado. */}
              <div key={step} className="animate-dv-cut-in [animation-delay:60ms]">
                <div className="flex items-end gap-3 pr-20 pt-5">
                  <span aria-hidden="true" className="font-impact text-[52px] font-semibold leading-[0.78] text-dv-gold-deep/70 -skew-x-[8deg]">
                    {meta.index}
                  </span>
                  <h2 id="devo-access-title" className={cn('min-w-0 whitespace-nowrap font-display font-semibold uppercase leading-[1.02] text-dv-paper-ink', step === 'login' ? 'text-[20px] tracking-normal md:text-[25px]' : step === 'register' ? 'text-[clamp(19px,5.6vw,24px)] tracking-[0.02em] md:text-[30px]' : 'text-[clamp(24px,7.4vw,30px)] tracking-[0.05em]')}>
                    {title}
                  </h2>
                </div>
                <div aria-hidden="true" className="relative mt-3 h-px bg-dv-paper-ink/25">
                  <span className="absolute -top-[1px] left-[18%] h-[3px] w-8 bg-dv-cobalt-deep" />
                </div>
                <p
                  className={cn(
                    'overflow-hidden text-pretty font-body text-[16px] italic leading-relaxed text-dv-paper-ink/80 transition-[max-height,opacity,margin] duration-300',
                    keyboard ? 'mt-0 max-h-0 opacity-0' : 'mt-3 max-h-40 opacity-100 md:mt-2',
                  )}
                >
                  {lead}
                </p>

                <div className={cn('mt-5 flex flex-col gap-4', step === 'register' && 'md:mt-3 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-3')}>
                  {step === 'code' ? (
                    <DocField
                      id="devo-code"
                      label="Código de convite"
                      status={status.code}
                      shake={errorField === 'code' ? errorSeq : 0}
                      overlay={
                        accepted ? (
                          <Stamp text="Aceito" tone="cobalt" size={104} rotate={-9} animate className="pointer-events-none absolute right-2 top-0" />
                        ) : null
                      }
                      inputProps={{
                        autoFocus: true,
                        autoComplete: 'off',
                        autoCapitalize: 'characters',
                        spellCheck: false,
                        maxLength: 32,
                        value: code,
                        onChange: (e) => {
                          setCode(comTracos(e.target.value.toUpperCase()))
                          clearError()
                          playSfx('type')
                        },
                        onFocus: (e) => focusIntoView(e.currentTarget),
                        placeholder: 'DEVO-XXXX-XXXX',
                        readOnly: accepted,
                        className: 'font-mono text-[18px] uppercase tracking-[0.16em]',
                      }}
                    />
                  ) : (
                    <>
                      <DocField
                        id="devo-user"
                        label={step === 'register' ? 'Nome do jogador · login' : 'Seu nome'}
                        status={status.user}
                        shake={errorField === 'user' ? errorSeq : 0}
                        inputProps={{
                          autoFocus: true,
                          autoComplete: 'username',
                          autoCapitalize: 'words',
                          spellCheck: false,
                          maxLength: USERNAME_MAX,
                          value: username,
                          onChange: (e) => {
                            setUsername(e.target.value)
                            clearError()
                            playSfx('type')
                          },
                          onFocus: (e) => focusIntoView(e.currentTarget),
                          placeholder: 'Ex.: Ana Lima',
                          className: 'font-body text-[19px]',
                        }}
                      />
                      {step === 'register' && (
                        <DocField
                          id="devo-char"
                          label="Nome do personagem"
                          status={status.char}
                          shake={errorField === 'char' ? errorSeq : 0}
                          message="Como os NPCs vão chamar você. Pode ser diferente do login."
                          inputProps={{
                            autoComplete: 'off',
                            autoCapitalize: 'words',
                            spellCheck: false,
                            maxLength: CHARACTER_MAX,
                            value: character,
                            onChange: (e) => {
                              setCharacter(e.target.value)
                              clearError()
                              playSfx('type')
                            },
                            onFocus: (e) => focusIntoView(e.currentTarget),
                            placeholder: 'Ex.: Lune Arcanjo',
                            className: 'font-serif text-[21px] italic',
                          }}
                        />
                      )}
                      <DocField
                        id="devo-pass"
                        label="Senha"
                        status={status.pass}
                        message={inline.pass}
                        shake={errorField === 'pass' ? errorSeq : 0}
                        secret
                        inputProps={{
                          autoComplete: step === 'register' ? 'new-password' : 'current-password',
                          value: password,
                          onChange: (e) => {
                            setPassword(e.target.value)
                            clearError()
                          },
                          onFocus: (e) => focusIntoView(e.currentTarget),
                          onBlur: () => setTouched((t) => ({ ...t, pass: true })),
                          placeholder: 'Senha',
                        }}
                      />
                      {step === 'register' && (
                        <DocField
                          id="devo-pass2"
                          label="Confirme a senha"
                          status={status.pass2}
                          message={inline.pass2}
                          shake={errorField === 'pass2' ? errorSeq : 0}
                          secret
                          inputProps={{
                            autoComplete: 'new-password',
                            value: confirm,
                            onChange: (e) => {
                              setConfirm(e.target.value)
                              clearError()
                            },
                            onFocus: (e) => focusIntoView(e.currentTarget),
                            onBlur: () => setTouched((t) => ({ ...t, pass2: true })),
                            placeholder: 'Confirme a senha',
                          }}
                        />
                      )}
                    </>
                  )}
                </div>

                {step === 'register' && (
                  <>
                    {/* Linha de assinatura: o nome digitado vira a assinatura do documento. */}
                    <div aria-hidden="true" className="mt-4 flex items-end gap-3 md:mt-1">
                      <span className="dv-label pb-1 text-[10px] text-dv-paper-ink/60">Assinatura</span>
                      <span className="relative min-h-10 flex-1 truncate border-b border-dv-paper-ink/45 px-1 pb-1 font-serif text-[26px] italic leading-[1.25] text-dv-cobalt-deep">
                        {cleanName(character) || name}
                      </span>
                    </div>
                    <ul className="mt-5 flex flex-col gap-2 border-l-2 border-dv-paper-ink/15 pl-3 md:mt-2.5 md:grid md:gap-y-1 md:grid-cols-2 md:gap-x-6" aria-label="Requisitos">
                      {[
                        { ok: name.length > 0, text: 'Nome do jogador: do jeito que quiser, com espaços e acentos (só não pode repetir)' },
                        { ok: cleanName(character).length > 0, text: 'Nome do personagem: como você será chamado no jogo' },
                        { ok: password.length >= 6, text: 'Senha: pelo menos 6 caracteres (qualquer símbolo vale)' },
                        { ok: confirm.length > 0 && confirm === password, text: 'As duas senhas são iguais' },
                      ].map((r) => (
                        <li key={r.text} className={cn('flex items-start gap-2.5 font-sans text-[13px] leading-snug transition-colors', r.ok ? 'text-dv-paper-ink' : 'text-dv-paper-ink/65')}>
                          <span
                            aria-hidden="true"
                            className={cn(
                              'mt-[1px] grid size-4 shrink-0 place-items-center border transition-colors duration-[220ms]',
                              r.ok ? 'border-dv-cobalt-deep bg-dv-cobalt-deep text-white' : 'border-dv-paper-ink/40 bg-white/30',
                            )}
                          >
                            {r.ok && <GlyphCheck className="size-3" />}
                          </span>
                          <span className="sr-only">{r.ok ? 'Cumprido: ' : 'Pendente: '}</span>
                          {r.text}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

            </div>

            {/* Ações: presas ao rodapé da área visível — o teclado nunca cobre o botão. */}
            <div className="relative z-10 shrink-0 px-6 pb-3 pt-3 sm:px-8">
              <span aria-hidden="true" className="dv-paper-bg absolute inset-0" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-[11px] -top-5 h-5 bg-gradient-to-t from-[var(--dv-paper)] to-transparent" />
              <span aria-hidden="true" className="absolute inset-x-6 top-0 border-t border-dashed border-dv-paper-ink/25" />
              {/* O aviso mora junto do botão: no fim da folha ele ficava escondido atrás do rodapé. */}
              <div
                key={error ? `erro-${errorSeq}` : 'dica'}
                id="devo-access-hint"
                role={error ? 'alert' : undefined}
                className={cn(
                  'relative flex items-start gap-2',
                  error
                    ? 'mb-3 border-l-[3px] border-dv-blood bg-[color-mix(in_oklab,var(--dv-blood)_8%,transparent)] px-3 py-2 font-sans text-[14px] leading-snug text-[var(--dv-blood)]'
                    : 'mb-1 dv-label text-[10px] text-dv-paper-ink/75',
                )}
              >
                {error && <GlyphAlert className="mt-[1px] size-4 shrink-0 text-dv-blood" />}
                <span>{error ?? (step === 'code' ? 'Uso único' : '')}</span>
              </div>
              <div className="relative flex flex-col items-center gap-1">
                <EntradaButton type="submit" tone="ink" size="lg" block loading={pending} disabled={pending || accepted || !canSubmit}>
                  {step === 'code' ? 'Validar' : step === 'register' ? 'Assinar' : 'Entrar'}
                </EntradaButton>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('close')
                    setError(null)
                    setErrorField(null)
                    if (step === 'register') cutTo('code', true)
                    else onCancel()
                  }}
                  className="dv-focus group inline-flex min-h-11 items-center gap-2 px-4 font-display text-[12px] font-semibold uppercase tracking-[0.28em] text-dv-paper-ink/75 transition-colors hover:text-dv-paper-ink"
                >
                  <GlyphArrow className="size-4 rotate-180 transition-transform group-hover:-translate-x-1" />
                  Voltar
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

/**
 * Campo do documento: rótulo mono, linha de preenchimento e estado visível.
 * Foco = filete e marcador cobalto; erro = linha e mensagem em vermelho + tremida; ok = visto cobalto.
 */
function DocField({
  id,
  label,
  status,
  message,
  secret = false,
  shake = 0,
  overlay,
  inputProps,
}: {
  id: string
  label: string
  status: Status
  message?: string
  secret?: boolean
  /** Muda a cada erro neste campo: dispara a tremida (sem remontar o input, o foco fica). */
  shake?: number
  overlay?: ReactNode
  inputProps: InputHTMLAttributes<HTMLInputElement>
}) {
  const [reveal, setReveal] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const { className, ...rest } = inputProps
  const error = status === 'error'
  const ok = status === 'ok'

  useEffect(() => {
    if (!shake || !box.current?.animate) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    box.current.animate(
      [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }],
      { duration: 360, easing: 'ease-out' },
    )
  }, [shake])

  return (
    <div ref={box} className="group/field relative">
      <label
        htmlFor={id}
        className={cn(
          'dv-label flex items-center justify-between text-[11px] transition-colors',
          error ? 'text-[var(--dv-blood)]' : 'text-dv-paper-ink/75 group-focus-within/field:text-dv-paper-ink',
        )}
      >
        <span>{label}</span>
        <span aria-hidden="true" className="flex items-center gap-1 text-[10px]">
          {error && (
            <>
              <GlyphAlert className="size-3.5" /> Corrigir
            </>
          )}
          {ok && (
            <span className="flex items-center gap-1 text-dv-paper-ink/75">
              <GlyphCheck className="size-3.5 text-dv-cobalt-deep" /> Ok
            </span>
          )}
        </span>
      </label>
      <div className="relative mt-1.5">
        {/* marcador lateral de foco/erro */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute -left-3 bottom-1 top-1 w-[3px] origin-center transition-transform duration-[220ms]',
            error ? 'scale-y-100 bg-dv-blood' : 'scale-y-0 bg-dv-cobalt-deep group-focus-within/field:scale-y-100',
          )}
        />
        <input
          id={id}
          type={secret && !reveal ? 'password' : 'text'}
          aria-invalid={error}
          aria-describedby={message ? `${id}-msg devo-access-hint` : 'devo-access-hint'}
          className={cn(
            'w-full border-b-2 bg-white/35 py-3 pl-3 font-sans text-[17px] text-dv-paper-ink outline-none transition-[border-color,background-color] duration-[220ms] placeholder:text-dv-paper-ink/70',
            secret ? 'pr-14' : 'pr-10',
            error
              ? 'border-dv-blood bg-[color-mix(in_oklab,var(--dv-blood)_6%,transparent)]'
              : ok
                ? 'border-dv-cobalt-deep/70 focus:border-dv-cobalt-deep focus:bg-white/60'
                : 'border-dv-paper-ink/35 focus:border-dv-cobalt-deep focus:bg-white/60',
            className,
          )}
          {...rest}
        />
        {secret ? (
          <button
            type="button"
            onClick={() => setReveal((v) => !v)}
            aria-label={reveal ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={reveal}
            className="dv-focus absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center text-dv-paper-ink/55 transition-colors hover:text-dv-cobalt-deep aria-pressed:text-dv-cobalt-deep"
          >
            <EyeGlyph open={reveal} />
          </button>
        ) : (
          ok && <GlyphCheck className="absolute right-3 top-1/2 size-5 -translate-y-1/2 text-dv-cobalt-deep" />
        )}
        {overlay}
      </div>
      {message && (
        <p id={`${id}-msg`} className={cn('mt-1.5 font-sans text-[13px] leading-snug', error ? 'text-[var(--dv-blood)]' : 'text-dv-paper-ink/70')}>
          {message}
        </p>
      )}
    </div>
  )
}

function EyeGlyph({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M2.5 12 C5 7 8.5 5 12 5 C15.5 5 19 7 21.5 12 C19 17 15.5 19 12 19 C8.5 19 5 17 2.5 12 Z" />
      <circle cx="12" cy="12" r="3" fill={open ? 'currentColor' : 'none'} />
      {!open && <path d="M4 20 L20 4" />}
    </svg>
  )
}

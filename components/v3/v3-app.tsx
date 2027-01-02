'use client'

import { pedeMesa } from '@/lib/devo/virtudes-aba'
import { pedePoco } from '@/lib/devo/poco-aba'
import { NEBLINA } from '@/lib/devo/poco-neblina'
import { pedeSecaoMesa } from '@/lib/devo/mesa-aba'
import { pedeTorre, SAIU_DA_TORRE } from '@/lib/devo/torres-porta'
import { CENA_GALO_TORRES } from '@/lib/devo/torres/galo'
import type { EntrarProva, ResponderProva, SubirResposta, TorreEstado, TorresPayload } from '@/lib/devo/torres/tipos'
import { CATEGORIA_RESULTADO_LABEL, POCO_LIXO, type PocoPayload, type PocoResultado } from '@/lib/devo/poco'
import dynamic from 'next/dynamic'
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ambienteEntra, ambientePreferencia, calaSfx, isMuted, setAmbientePreferencia, setArcadeAmbienceMuffled, setMuted, startArcadeAmbience, stopAmbient, stopArcadeAmbience, subscribeMuted, type AmbientePreferencia } from '@/lib/devo/audio'
import { promptInstall, requestNotifications, sendTestPush, usePwa } from '@/lib/devo/pwa'
import { ALL_RARITIES, CARDS, cartaExiste, getCard, getCardArquetipo, getCardMeta, getCardPeso, getCardRadius, getCollections, PESO_TEXTO, RARITY_META, registraCartas, vaiAMesa } from '@/lib/devo/cards'
import { type CartaCriada, ehCriada } from '@/lib/devo/cartas-criadas'
import { stackInventory } from '@/components/devo/shared/deck-panel'
import { arteDaCarta } from '@/lib/devo/cartas-arte'
import { PULSE_CRITICAL_MS } from '@/lib/devo/pulse'
import type { SaveData } from '@/lib/devo/save'
import type { NotificationItem, TradeSession } from '@/lib/devo/types'
import { nomeDeContato } from '@/lib/devo/save'
import { availableChoices, getNpc, isAcao, semAsteriscos, STICKER_PREFIX } from '@/lib/devo/npcs'
import { withName } from '@/lib/devo/player-name'
import type { EfeitoAtivo } from '@/lib/devo/ritos'
import { humorDito, partnerReply } from '@/lib/devo/trade-bots'
import { QUICK_PHRASES } from '@/lib/devo/trade-rooms'
import type { MesaPoll } from '@/lib/devo/arcade/rooms'
import { arcLabel, sortVotes } from '@/lib/devo/deadly-votes'
import { recordAction, useDeadlyVotes } from '@/components/devo/system/use-deadly-votes'
import { mutate as guarda, SWRConfig } from 'swr'
import { arcadeKey, type BetBoard, type ChatLine, type Dashboard, type EventDetail, type MatchStart, type MiniProfile, type RoomPoll, roomToStart } from '@/lib/devo/arcade/client'
import { GAMES, PATENTES } from '@/lib/devo/arcade/games'
import { markStartReceived } from '@/components/devo/arcade/use-room'
import type { CasaMapaPayload } from '@/lib/devo/casa-aparencia'
import type { CatedralPayload } from '@/lib/devo/catedral'
import type { RetornoEstado } from '@/lib/devo/cerise'
import type { CorpChat, CorpPayload } from '@/lib/devo/corporacoes'
import type { SalaoAvaliacao, SalaoPayload } from '@/lib/devo/salao'
import { type Boneco, bonecoInicial, ESPELHO_MINUTOS } from '@/lib/devo/casa-boneco'
import { formatTempo, type EfeitoAplicado } from '@/lib/devo/dialogo/formato'
import { getCena } from '@/lib/devo/dialogo/registro'
import { lerCena, salvarPasso } from '@/components/devo/dialogo/cliente'
import { genderForm } from '@/lib/devo/player-name'
import { lerImagem, type MeusCosmeticos, urlImagem, type Visual } from '@/lib/devo/cosmeticos'
import { arteEssencia } from '@/lib/devo/essencias-arte'
import { CHANCE_POR_NIVEL, chaveMateriais, COMBINACAO_MAX, RECEITA_RARIDADE, type CasaPayload, type Tentativa } from '@/lib/devo/confeccao'
import { PACOTES, type PacotePremio } from '@/lib/devo/pacotes'
import { ITEM_RARITY_LABEL, type CardDelivery, type InventoryItem, type ItemKind } from '@/lib/devo/progresso'
import { AFINIDADE_ROTULO, CUSTO_ESTAGIO, SEM_PRIMEIRO_ARCANO, TEXTOS_VIRTUDES, VIRTUDES } from '@/lib/devo/virtudes'
import { ArcadeUnlock } from '@/components/devo/arcade/arcade-unlock'
import { useCalendario } from '@/components/devo/calendario/dados'
import { useCenas } from '@/components/devo/dialogo'
import { useMuted } from '@/components/devo/hooks'
import { useAnuncios } from '@/components/devo/os/anuncios-card'
import { useDevoEngine } from '@/components/devo/os/use-devo-engine'
import { AVISO_GALO_TITULO, NarrativaHost, useNarrativa } from '@/components/devo/progressao/narrativa-host'
import { SISTEMA_IDS } from '@/components/devo/progressao/sistemas-ids'
import { useAcesso } from '@/components/devo/progressao/use-acesso'
import { abreOutra, entraConta, listaContas, temContas, tiraConta, trocaConta } from '@/lib/devo/contas-cliente'
import { callName, DevoProvider, nextId, useDevo, postSave } from '@/components/devo/state/devo-store'
import { Espera, type FaseEspera } from '@/components/v3/espera'
import { RESGATAR, ResgateCartas } from '@/components/devo/state/resgate-cartas'
import { CenasGatilho } from '@/components/devo/torres/gatilho'
import { BackExitHint, useBackHandler, voltaSilenciosa } from '@/components/devo/use-back-handler'
import { useMarcaVisto, useTravaDe } from '@/components/v2/acesso'
import { voltarJanela } from '@/components/v2/voltar'
import { adiantaPartida } from '@/components/devo/arcade/partida-adianta'
import { contaFim, type FimDePartida } from './partida-fim'
import { useSinais } from './tempo-real'
import './v3.css'

/**
 * DEVO v3: o Sistema aprovado no protótipo roda dentro de um quadro da mesma origem (app/v3/quadro + public/v3), com o
 * estilo dele isolado do resto do site. Esta página é o jogo em volta: save, relógio, narrativa, prêmios e permissões
 * continuam aqui e no servidor. O quadro só enxerga `window.DEVO_PONTE` (public/v3/ponte.js é o outro lado).
 * Tela que ainda não chegou ao v3 abre a versão atual por cima (V2TelaUnica): nenhuma função se perde.
 */

/** Telas que o quadro já tem. As outras abrem a versão atual. */
const NO_V3 = new Set(['inicio', 'perfil', 'calendario', 'ajustes', 'avisos', 'status', 'mensagens', 'cartas', 'inventario', 'arcanos', 'votos', 'trocas', 'poco', 'torres', 'casa', 'oficina', 'corporacoes', 'salao', 'jogos', 'conflito', 'ranking', 'mesa'])
/** Nome da tela no v3 → id do sistema no jogo (os outros são iguais). */
const PARA_JOGO: Record<string, string> = { status: 'virtudes', votos: 'record', perfil: 'record', igreja: 'casa', oficina: 'casa' }
const DO_JOGO: Record<string, string> = { virtudes: 'status', record: 'votos', pulso: 'status' }
const SOM = 'devo-sis-som'
const AVISO_MS = 5600
/** Sem o quadro de pé depois disto, a espera oferece uma saída. */
const ESPERA_MS = 12000
const CHECKIN_MS = 15000
/** Pedido sem resposta depois disto: a tela oferece tentar de novo em vez de esperar para sempre. */
const PEDIDO_MS = 15000
/** Os cômodos da Casa na cena em pixel. */
const COMODOS = ['sala', 'oficina', 'quarto', 'igreja', 'torre']
/** As cenas da história que as telas do quadro encenam (as outras seguem na versão atual). */
const CENAS_V3 = new Set(['galo-casa', 'melissa-corporacoes', 'melissa-calendario', 'figura-devolveu', 'xisto-chegada'])
/** As que chegam por cima de qualquer tela, desenhadas pelo Sistema (public/v3/telas/chamada.js). */
const CHAMADAS = new Set(['melissa-corporacoes', 'melissa-calendario', 'figura-devolveu', 'xisto-chegada'])
/** O que a tela das Corporações pode pedir; o que é da equipe fica na Mesa. */
const NA_CORP = new Set(['apresentacao.concluir', 'previa', 'entrar', 'pedido.cancelar', 'pedido.decidir', 'sair', 'membro.cargo', 'membro.remover', 'lideranca.passar', 'fundar', 'fundacao.cancelar', 'convite.enviar', 'convite.responder', 'convite.cancelar', 'carta.transferir', 'brasao.editar', 'lema.editar', 'recrutamento.publicar', 'papel.definir', 'chat.listar', 'chat.enviar'])
/** O que a tela do Salão das Máscaras pode pedir; avaliar a Bandeja e os anúncios continua no painel da equipe. */
const NO_SALAO = new Set(['apresentacao.concluir', 'aviso.lido', 'bandeja.enviar', 'bandeja.retirar', 'lance', 'mercado.vender', 'mercado.comprar', 'mercado.retirar', 'anuncio.criar', 'anuncio.retirar', 'abertura', 'fila'])
/** O que a tela do Conflito pode pedir; a temporada e os valores são da Mesa. */
/** Pedidos do Conflito que ficaram sem resposta: se voltarem como já feitos, o Tempo deles ainda precisa entrar no pulso. */
const semResposta = new Set<string>()
const NO_CONFLITO = new Set(['lado', 'comprar', 'resgatar'])
/** A Mesa da equipe: o que cada parte lê e o que ela pode pedir. Quem decide se o cargo pode é o servidor. */
const MESA_LE: Record<string, string> = {
  casos: '/api/record?view=staff',
  pessoas: '/api/staff?view=pessoas',
  recompensas: '/api/staff?view=recompensas',
  itens: '/api/staff?view=itens',
  planos: '/api/cosmeticos?view=planos',
  salao: '/api/salao?view=avaliacao',
  corporacoes: '/api/corporacoes?view=mesa',
  equipe: '/api/staff?view=equipe',
  jogadores: '/api/staff?view=jogadores',
  virtudes: '/api/virtudes?view=mesa',
  calendario: '/api/calendario?view=mesa',
  convites: '/api/invites',
  jogador: '/api/staff?view=jogador',
  catalogo: '/api/cosmeticos?view=admin',
  historico: '/api/cosmeticos?view=historico',
  posse: '/api/cosmeticos?view=posse',
  poco: '/api/poco?view=premios',
  casa: '/api/casa-inteira',
  temporadas: '/api/conflito?view=mesa',
  registro: '/api/casa-inteira?view=registro',
  cartas: '/api/cartas?view=mesa',
  sac: '/api/sac?view=mesa',
  sacfala: '/api/sac?view=mesa',
}
const NA_MESA: Record<string, Set<string>> = {
  record: new Set(['create', 'edit', 'status', 'group', 'admission', 'decision', 'entryPrizes', 'apply', 'red', 'karma']),
  staff: new Set(['horas.dar', 'recompensa.propor', 'recompensa.aprovar', 'recompensa.rejeitar', 'recompensa.cancelar', 'recompensa.entregar', 'recompensa.desfazer', 'autorizacao.conceder', 'autorizacao.revogar', 'cargo.definir', 'medida.aplicar', 'medida.encerrar', 'dealer.transferir', 'desbloqueio.definir']),
  cosmeticos: new Set(['plano.criar', 'plano.editar', 'plano.aprovar', 'plano.rejeitar', 'plano.cancelar', 'plano.distribuir', 'admin.salvar', 'admin.asset', 'admin.conceder', 'admin.revogar']),
  perfil: new Set(['banner.conceder', 'limpar']),
  poco: new Set(['premio.salvar', 'premio.ativar', 'premio.remover', 'pesos.salvar', 'secao.item']),
  'casa-inteira': new Set(['ajuste.salvar', 'ciclo.salvar', 'receita.salvar', 'receita.apagar', 'anuncio.salvar', 'anuncio.tirar']),
  salao: new Set(['avaliacao.lote', 'avaliacao.anuncio', 'evento.salvar', 'evento.remover', 'relogio.abrir', 'relogio.fechar', 'calendario.salvar', 'lote.editar', 'lote.cancelar']),
  corporacoes: new Set(['mesa.fundacao', 'mesa.classificar', 'mesa.escopo']),
  virtudes: new Set(['evoluir', 'arcano', 'potencial', 'afinidades', 'estagios', 'arcano-texto']),
  calendario: new Set(['evento.salvar', 'evento.remover', 'regras']),
  invites: new Set(['create', 'revoke']),
  conflito: new Set(['temporada.salvar', 'temporada.apagar']),
  sac: new Set(['responder', 'encerrar', 'reabrir']),
  cartas: new Set(['carta.salvar', 'carta.apagar']),
}
/** Os jogos por dentro: cada um só baixa quando alguém entra na fila dele. */
const trazPartida = () => import('./v3-partida')
const TRAZ_JOGO: Record<string, () => Promise<unknown>> = {
  chess: () => {
    adiantaPartida('chess')
    return import('@/components/devo/arcade/games/quick-chess')
  },
  'hot-bomb': () => {
    adiantaPartida('hot-bomb')
    return import('@/components/devo/arcade/games/hot-bomb')
  },
  bluff: () => {
    adiantaPartida('bluff')
    return import('@/components/devo/arcade/games/bluff')
  },
  'ink-run': () => {
    adiantaPartida('ink-run')
    return import('@/components/devo/arcade/games/ink-run')
  },
}
const NO_DIALOGO: Record<string, string> = { escolher: 'escolha', efeito: 'efeito', concluir: 'concluir' }
/** As fases da mesa de trocas, no nome que o quadro usa. */
const FASE_TROCA: Record<TradeSession['stage'], string> = { placing: 'escolhe', waiting: 'espera', negotiating: 'negocia', revealing: 'revela', done: 'feita', abandoned: 'vazia' }
/** Quando esta página pediu alguma mudança pela última vez: o sinal do que ela mesma fez não refaz a tela em que se está. */
let fezEm = 0
/** A sessão venceu (um pedido voltou 401): a página avisa uma vez só e nada mais é pedido até entrar de novo. */
let semSessao = false
/** Saindo ou trocando de conta por vontade própria: um 401 no caminho não é sessão vencida. */
let deSaida = false
const aoPerderSessao = new Set<() => void>()
function sessaoAcabou() {
  if (semSessao || deSaida) return
  semSessao = true
  aoPerderSessao.forEach((f) => f())
}
async function comPrazo(url: string, init?: RequestInit, ms = PEDIDO_MS) {
  if (semSessao) throw new TypeError('sem resposta')
  if (init?.method === 'POST') fezEm = Date.now()
  const c = new AbortController()
  const t = window.setTimeout(() => c.abort(), ms)
  try {
    const r = await fetch(url, { ...init, signal: c.signal })
    if (r.status === 401) sessaoAcabou()
    return { r, j: await r.json().catch((e) => { if (c.signal.aborted) throw e; return null }) }
  } catch {
    throw new TypeError('sem resposta')
  } finally {
    window.clearTimeout(t)
  }
}

// as telas da versão atual só vêm quando uma delas abre (a espera é o "Abrindo…" logo abaixo)
const trazTelas = () => import('@/components/v2/v2-app')
// sem aviso próprio: a cortina da Sala fica na tela até o jogo estar carregado
const V3Partida = dynamic(trazPartida, { ssr: false, loading: () => <Espera menor data-carregando="" texto="Abrindo a partida…" /> })
const V2TelaUnica = dynamic(() => trazTelas().then((m) => m.V2TelaUnica), {
  ssr: false,
  loading: () => <Espera menor texto="Abrindo…" />,
})

/** O que as telas do quadro pedem na hora em que abrem. A resposta também atualiza o cache das telas atuais (mesma chave). */
async function pede<T>(url: string): Promise<T> {
  const { r, j } = await comPrazo(url, { cache: 'no-store' })
  if (!r.ok || !j) throw new Error((j as { error?: string } | null)?.error ?? 'Não foi possível abrir agora.')
  void guarda(url, j, { revalidate: false })
  return j as T
}
const ORDEM_ITENS: ItemKind[] = ['pacote', 'essencia', 'chave', 'fragmento', 'moeda', 'capsula', 'cosmetico', 'outro']
/** O 503 de banco desatualizado traz instrução para a equipe, não para quem joga. */
function erroDaSala(j: unknown) {
  const d = (j ?? {}) as { error?: string; code?: string }
  return d.code === 'banco_desatualizado' ? 'A Sala de Jogos está em manutenção. Tente de novo daqui a pouco.' : (d.error ?? 'A Sala de Jogos não respondeu.')
}
/** A arte ilustrada de cada item (as chaves são desenhadas no quadro; sem arte = null). */
function arteDoItem(i: Pick<InventoryItem, 'key' | 'kind' | 'meta'>): string | null {
  // peça com figura própria (Loja de Karma): só do que já está no v3
  if (typeof i.meta.arte === 'string' && /^\/v3\/img-conflito\/[a-z0-9-]+\.webp$/.test(i.meta.arte)) return i.meta.arte
  // o envelope fechado, com a cena impressa (as mesmas seis coleções de lib/devo/pacotes.ts)
  if (i.kind === 'pacote') return `/v3/img-inv/pacote-${i.key.replace(/^pacote:/, '')}.webp`
  if (i.kind === 'essencia') return arteEssencia(i.key, 64)?.src ?? null
  if (i.kind === 'cosmetico') {
    const img = lerImagem(i.meta.imagem)
    return img ? urlImagem(img, 256) : null
  }
  const poco = /^dracma_(comum|incomum|rara)$/.exec(i.key) ?? /^balde:(madeira|cobre|ferro|prata)$/.exec(i.key)
  if (poco) return `/images/poco/itens/${i.kind === 'moeda' ? 'dracma' : 'balde'}-${poco[1]}-128.webp`
  // o que tem desenho na Catedral ou na loja do telefone aparece com ele na mochila
  const oferenda = /^oferenda:(arroz|tambor|flauta|mascara)$/.exec(i.key)
  if (oferenda) return `/v3/objetos/oferenda-${oferenda[1]}-tinta.webp`
  const daLoja = /^(?:presente|decoracao):([a-z0-9-]+)$/.exec(i.key)
  if (daLoja) return `/v3/objetos/${daLoja[1]}.webp`
  if (i.kind === 'fragmento') return '/images/poco/itens/fragmento-128.webp'
  return i.kind === 'capsula' ? '/images/poco/itens/capsula-128.webp' : null
}
function arteDoPremio(a: { itemKey: string | null; cardId: string | null; imagem: string | null }): string | null {
  if (a.imagem && /^\/(api|images)\//.test(a.imagem)) return a.imagem
  if (a.cardId) return arteDaCarta(a.cardId)?.src ?? null
  const k = a.itemKey ?? ''
  const peca = /^cosmetico:personagem-([a-z-]+)$/.exec(k)
  if (peca) return `/images/cosmeticos/personagem/${peca[1]}-256.webp`
  const kind = k.startsWith('pacote:') ? 'pacote' : k.startsWith('essencia:') ? 'essencia' : k.startsWith('dracma_') ? 'moeda' : k.includes('fragmento') ? 'fragmento' : 'outro'
  return k ? arteDoItem({ key: k, kind: kind as ItemKind, meta: {} }) : null
}
/** O que o balde trouxe, pronto para a tela: nome, arte ilustrada, para onde foi e o selo do sorteio. */
function achadoDoPoco(r: PocoResultado) {
  const lixo = r.categoria === 'lixo' || !r.item
  const meta = r.item?.meta ?? {}
  const capsula = r.categoria === 'capsula'
  const idLixo = POCO_LIXO.some((l) => l.id === r.lixo?.id) ? r.lixo!.id : 'nada'
  const propria = typeof meta.imagem === 'string' && /^\/(api|images)\//.test(meta.imagem) ? meta.imagem : null
  return {
    lixo,
    nome: lixo ? (r.lixo?.nome ?? 'Nada') : r.item!.nome,
    qtd: r.quantidade,
    raridade: r.item?.raridade ?? 'comum',
    rar: lixo ? CATEGORIA_RESULTADO_LABEL.lixo : ITEM_RARITY_LABEL[r.item!.raridade],
    texto: (lixo ? r.lixo?.texto : capsula ? String(meta.texto ?? r.item?.descricao ?? '') : r.item?.descricao) ?? '',
    capsula,
    prov: meta.provisorio === true,
    tempo: meta.premio === 'tempo',
    img: lixo ? (r.lixo?.imagem ?? `/images/poco/itens/lixo-${idLixo.replace(/_/g, '-')}-128.webp`) : meta.premio === 'carta' && typeof meta.cardId === 'string' ? (arteDaCarta(meta.cardId)?.src ?? null) : meta.premio === 'tempo' ? null : (propria ?? arteDoItem(r.item!)),
    destino: lixo ? 'Não vai para o inventário.' : capsula ? 'Guardada no seu Diário.' : r.categoria === 'cosmetico' || r.item!.kind === 'cosmetico' ? 'Guardado nos seus cosméticos.' : meta.premio === 'tempo' ? 'Somado ao seu Tempo.' : meta.premio === 'carta' ? 'Entregue nas suas Cartas.' : 'Guardado no seu inventário.',
    moeda: r.moeda,
    gratis: r.gratis,
    acertos: r.acertos,
    selo: { hash: r.seedHash, seed: r.seed, id: r.id },
  }
}
/** Cada pacote com a tabela dele: uma linha por sorteio, com a chance de ela trazer alguma coisa. */
const PACOTES_INFO = PACOTES.map((p) => ({
  id: p.id,
  nome: p.nome,
  selo: p.colecao ? `Coleção ${p.colecao}` : p.selo,
  raro: p.raro,
  desc: p.descricao,
  linhas: p.cartas ? p.cartas.map((l) => [l.rotulo, l.opcoes.reduce((s, o) => s + o.chance, 0)]) : p.premios.map((x) => [x.rotulo, x.chance]),
}))
const NO_POCO = new Set(['apresentacao.concluir', 'moeda.lancar', 'moeda.varias', 'manivela.iniciar', 'manivela.girar', 'balde.inspecionar', 'balde.escolher'])
const NA_CASA = new Set(['confeccao.iniciar', 'mesa.aprimorar', 'pacote.abrir'])
/** O que saiu do pacote: as cartas (ids) ou o item, com o nome e a arte dele. */
function premioDoPacote(p: PacotePremio): { cartas: string[]; item: { nome: string; img: string | null; chave: string | null } | null } {
  if (p.tipo === 'carta') return { cartas: [p.cardId], item: null }
  if (p.tipo === 'cartas') return { cartas: p.cartas.map((x) => x.cardId), item: null }
  if (p.tipo !== 'item') return { cartas: [], item: null }
  const tipo = p.item.startsWith('essencia:') ? 'essencia' : p.item.startsWith('dracma_') ? 'moeda' : p.item.includes('fragmento') ? 'fragmento' : 'outro'
  const img = arteDoItem({ key: p.item, kind: tipo as ItemKind, meta: {} })
  return { cartas: [], item: { nome: p.rotulo.replace(/ \([^)]*\)$/, ''), img: tipo === 'essencia' ? (arteEssencia(p.item, 256)?.src ?? img) : (img?.replace(/-(128)\.webp$/, '-256.webp') ?? null), chave: /^chave:(.+)$/.exec(p.item)?.[1] ?? null } }
}
const ROMANO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
/** Os textos das Torres ainda sem versão do dono vêm marcados; a marca é da equipe, não aparece no jogo. */
const semMarca = (t: string) => t.replace(/^\[PROVISÓRIO\]\s*/, '').replace(/\s*\(provisória\)/, '')
/** Uma torre como as telas do Sistema a leem (o mapa e o interior em pixel). */
const falta = (n: number, um: string, varios: string) => (n === 1 ? `Falta 1 ${um}` : `Faltam ${n} ${varios}`)
const torreV3 = (t: TorreEstado) => ({
  id: t.id,
  nome: semMarca(t.nome),
  tipo: t.tipo,
  tema: t.tema,
  npc: { id: t.npc.id, nome: t.npc.nome, titulo: t.npc.id === 'desconhecido' ? '' : (t.npc.titulo ?? '') },
  essencia: semMarca(t.essencia.nome),
  ess: t.essencia.quantidade,
  chave: t.chave && { nome: t.chave.nome, q: t.chave.quantidade },
  concluidos: t.concluidos,
  andares: t.andares.map((a) => ({
    n: a.n,
    t: semMarca(a.titulo),
    st: a.estado === 'concluido' ? 'vencido' : a.estado === 'trancado' ? 'trancado' : a.podeSubir ? 'pronto' : 'preso',
    custo: a.custo,
    faltaEss: a.faltaEssencias,
    falta: a.estado === 'trancado' ? `Requer o andar ${ROMANO[a.n - 1] ?? a.n - 1}` : a.faltaEssencias ? falta(a.faltaEssencias, 'essência', 'essências') : a.faltaChaves ? falta(a.faltaChaves, 'chave', 'chaves') : '',
    chaves: a.chaves.map((k) => ({ torre: k.torre, nome: k.nome + (a.gastaChaves ? ' (gasta)' : ''), q: k.quantidade, tem: k.tem })),
    cena: a.cena,
    // andar com prova: até quando esperar, se ficou uma tentativa no meio e, para quem já venceu, a cena inteira
    prova: a.prova && { ate: a.prova.esperaMs ? Date.now() + a.prova.esperaMs : 0, emCurso: a.prova.emCurso, rever: a.prova.rever },
    provisorio: a.provisorio,
    npc: a.npc.nome,
    gasta: a.gastaChaves,
    itens: a.recompensas.itens.map((i) => (i.quantidade > 1 ? `${i.quantidade}× ` : '') + i.nome).join(', '),
    rec: [...(a.recompensas.chaves && t.chave ? [(a.recompensas.chaves > 1 ? `${a.recompensas.chaves}× ` : '') + t.chave.nome] : []), ...a.recompensas.itens.map((i) => (i.quantidade > 1 ? `${i.quantidade}× ` : '') + i.nome)].join(', '),
  })),
})
const BUSCAS: Record<string, () => Promise<unknown>> = {
  virtudes: async () => ({ ...(await pede<object>('/api/virtudes')), textos: TEXTOS_VIRTUDES, semPrimeiro: SEM_PRIMEIRO_ARCANO, nomes: VIRTUDES, rotulos: AFINIDADE_ROTULO, custos: CUSTO_ESTAGIO }),
  /** A peça de perfil que o jogador está usando (a moldura primeiro). */
  cosmetico: async () => {
    const c = await pede<MeusCosmeticos>('/api/cosmeticos')
    const usa = Object.values(c.equipados)
    const peca = c.catalogo.filter((x) => usa.includes(x.key)).sort((a, b) => Number(b.categoria === 'moldura_avatar') - Number(a.categoria === 'moldura_avatar'))[0]
    return peca ? { nome: peca.name, arte: peca.imagem ? urlImagem(peca.imagem, 96) : null } : null
  },
  inventario: async () => {
    const { inventario } = await pede<{ inventario: InventoryItem[] }>('/api/eu?parte=inventario')
    return inventario
      .filter((i) => i.kind !== 'convite')
      .sort((a, b) => ORDEM_ITENS.indexOf(a.kind) - ORDEM_ITENS.indexOf(b.kind))
      .map((i) => ({ id: i.key, tipo: ORDEM_ITENS.includes(i.kind) ? i.kind : 'outro', nome: i.name, r: i.rarity, qtd: i.quantity, desc: i.description, img: arteDoItem(i), em: i.firstAt }))
  },
  poco: async () => {
    const p = await pede<PocoPayload>('/api/poco')
    if (!p.liberado) return p
    const { owner, ...resto } = p
    return {
      ...resto,
      equipe: !!owner,
      moedas: p.moedas.map((m) => ({ ...m, rar: ITEM_RARITY_LABEL[m.raridade], img: arteDoItem({ key: m.key, kind: 'moeda', meta: {} }) ?? '/images/poco/itens/dracma-comum-128.webp' })),
      // os prêmios da equipe aparecem na lista com a arte deles
      chances: Object.fromEntries(Object.entries(p.chances).map(([m, l]) => [m, l.map(({ arte, ...x }) => ({ ...x, img: arte ? arteDoPremio(arte) : null })).sort((a, b) => Number(a.premio) - Number(b.premio) || b.pct - a.pct)])),
      baldes: p.baldes.map((b) => ({ ...b, rar: ITEM_RARITY_LABEL[b.raridade], img: arteDoItem({ key: `balde:${b.id}`, kind: 'outro', meta: {} }) ?? '/images/poco/itens/balde-madeira-128.webp' })),
    }
  },
  casa: async () => {
    const p = await pede<CasaPayload>('/api/casa')
    if (!p.liberado) return p
    // as receitas cadastradas são da equipe: o quadro só recebe as que o jogador conhece
    const { receitas: _, ...resto } = p
    return { ...resto, receita: RECEITA_RARIDADE, chances: CHANCE_POR_NIVEL, maxCombina: COMBINACAO_MAX, pacotesInfo: PACOTES_INFO }
  },
  torres: async () => {
    const p = await pede<TorresPayload>('/api/torres')
    if (!p.liberado) return p
    return {
      liberado: true,
      galoVista: p.apresentacao.galoVista,
      reflexaoPendente: p.apresentacao.reflexaoPendente,
      galoFa: p.apresentacao.galoFa,
      pular: p.pularApresentacao,
      galoCena: CENA_GALO_TORRES,
      torres: p.torres.map(torreV3),
    }
  },
  // no v3 o boneco já nasce pronto: o Simon bate mesmo para quem ainda não passou pelo espelho
  mapa: async () => {
    const m = await pede<CasaMapaPayload>('/api/casa/mapa')
    if (!m.liberado) return m
    return { liberado: true, ap: m.boneco ?? bonecoInicial(m.aparencia, null), novo: !m.boneco && !m.aparencia, espelhoUsado: m.espelhoUsado, custo: ESPELHO_MINUTOS, reserva: m.reserva, pecas: m.pecas ?? [], lareira: m.lareira, sangue: m.sangue, trevor: m.trevor, retorno: m.retorno, etapa: m.equipe ? 3 : m.etapa, visita: m.simon?.resultado === 'atendeu' ? null : ('simon' as const), timeDeltaMs: m.timeDeltaMs }
  },
  catedral: () => pede<CatedralPayload>('/api/catedral'),
  corporacoes: () => pede<CorpPayload>('/api/corporacoes'),
  conflito: () => pede('/api/conflito'),
  ranking: () => pede('/api/ranking'),
  salao: () => pede<SalaoPayload>('/api/salao'),
  jogos: async () => ({ jogos: (await pede<{ games: number }>(arcadeKey('stats'))).games }),
  /** As Bênçãos e Maldições que ainda valem (lidas na hora: gastam com o uso). */
  efeitos: async () => ({ efeitos: (await pede<{ efeitos?: EfeitoAtivo[] }>('/api/eu')).efeitos ?? [] }),
}

type Alvo = { tipo: 'diario' } | { tipo: 'evento'; eventoId: string }
type Aviso = { id: string; app: string; titulo: string; corpo: string; tom?: string; em: number; visita: boolean }

/** Com a sessão vencida, as consultas periódicas das telas (SWR) param até a pessoa entrar de novo. */
const PARA_SEM_SESSAO = { isPaused: () => semSessao }
/** `capa`: o v3 está aberto a todos, e sair volta para a página inicial com `?capa` (sem ela, a página inicial traria de volta para cá). */
/** As travessias do Caminho Oculto começadas nesta página e ainda sem fim aplicado no relógio. */
const travessias = new Set<string>()
const descontadas = new Set<string>()

export function V3App({ conta, capa = false, tema = null, cartas = [], ...props }: { conta: string; capa?: boolean; /** As cartas criadas na Mesa que estão no jogo. */ cartas?: CartaCriada[]; tema?: 'claro' | 'escuro' | 'aparelho' | null; initialPlayerName: string | null; initialCharacterName: string | null; initialSave: SaveData | null }) {
  useState(() => registraCartas(cartas)) // antes de qualquer tela olhar o catálogo
  return (
    <SWRConfig value={PARA_SEM_SESSAO}>
      <DevoProvider conta={conta} {...props}>
        <NarrativaHost cartaoFlutuante={false} cerimoniaPropria cenasDeFora={CHAMADAS}>
          <Palco capa={capa} tema={tema} />
        </NarrativaHost>
        <ArcadeUnlock propria />
        {props.initialPlayerName && <ResgateCartas />}
        <BackExitHint />
      </DevoProvider>
    </SWRConfig>
  )
}

function Palco({ capa, tema }: { capa: boolean; tema: 'claro' | 'escuro' | 'aparelho' | null }) {
  useDevoEngine()
  const { state, dispatch, notify } = useDevo()
  const acesso = useAcesso()
  const travaDe = useTravaDe()
  const marcaVisto = useMarcaVisto()
  const narrativa = useNarrativa()
  const { cerimonia: abrindo, fimCerimonia } = narrativa
  const cerimonias = (abrindo ?? []).map((s) => s.id).filter((id) => id !== 'virtudes')
  // caiu na lareira: as Torres abrem ao sair da torre, com a porta, também para quem já as tinha visto abertas
  const [caiu, setCaiu] = useState(false)
  // só as Virtudes abriram: não há porta para mostrar
  const semPorta = !!abrindo && !cerimonias.length
  useEffect(() => {
    if (semPorta) fimCerimonia()
  }, [semPorta, fimCerimonia])
  const cenas = useCenas()
  const cal = useCalendario()
  const anuncios = useAnuncios()
  const votes = useDeadlyVotes()
  const pwa = usePwa()
  const mudo = useMuted()
  const [ambiente, setAmbiente] = useState<AmbientePreferencia>('auto')
  const [cima, setCima] = useState<string | null>(null)
  // o que cobre o quadro: a tela da versão atual, uma cena com NPC ou uma partida
  const chamada = cenas.aberta && CHAMADAS.has(cenas.aberta) ? cenas.aberta : null
  const cena = !!cenas.aberta && !chamada
  // a cena em pixel da Casa, entre o Sistema e o que abre por cima
  const [lugar, setLugar] = useState<{ n: number; src: string; nome: string; estado: 'abre' | 'pronto' | string } | null>(null)
  // a partida da Sala de Jogos, por cima de tudo; quem a abriu recebe o resultado
  const [partida, setPartida] = useState<{ start: MatchStart; fim: (f: FimDePartida) => void; fechou?: () => void } | null>(null)
  const sobreLugar = !!cima || cena || !!partida
  const coberto = sobreLugar || !!lugar
  const quadro = useRef<HTMLIFrameElement>(null)
  const quadroLugar = useRef<HTMLIFrameElement>(null)
  const eu = acesso.eu
  // Owner e Anfitrião já têm a Sala aberta: só marca como visto
  const equipe = !!eu?.acesso.total
  // numa conta de jogador aberta por alguém da equipe, a troca de conta continua nos Ajustes para dar para voltar
  const [contasAqui, setContasAqui] = useState(false)
  useEffect(() => setContasAqui(temContas()), [])
  useEffect(() => {
    if (equipe && state.arcadeReveal) dispatch({ type: 'ARCADE_REVEAL_DONE' })
  }, [equipe, state.arcadeReveal, dispatch])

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
  // a Sala de Trocas do v3 tem os próprios sons: os do motor do jogo tocariam em dobro
  const naMesa = !!state.trade && !cima
  useEffect(() => {
    for (const k of ['confirm', 'reveal', 'error'] as const) calaSfx(k, naMesa)
    return () => {
      for (const k of ['confirm', 'reveal', 'error'] as const) calaSfx(k, false)
    }
  }, [naMesa])

  /* ---- as conversas: moram no save; as respostas continuam chegando se o jogador trocar de tela ---- */
  const [ocupados, setOcupados] = useState<string[]>([])
  const filas = useRef(new Map<string, { falta: (() => void)[]; timers: number[] }>())
  /** A conversa aberta em cada janela do Sistema. */
  const lendo = useRef(new Map<string, string>())
  const saveRef = useRef(state)
  saveRef.current = state
  const conversas = useMemo(() => {
    const fio = (k: string) => saveRef.current.threads.find((t) => t.npcId === k)
    const solta = (k: string) => {
      filas.current.delete(k)
      setOcupados((o) => o.filter((x) => x !== k))
    }
    return {
      /** O jogador está com esta conversa aberta (null = nenhuma): ela fica lida. */
      conversa: (k: string | null, janela = '') => {
        if (k) lendo.current.set(janela, k)
        else lendo.current.delete(janela)
        const t = k ? fio(k) : null
        if (t?.unread) dispatch({ type: 'THREAD_READ', threadId: t.id })
      },
      pergunta: (k: string, id: string) => {
        const t = fio(k)
        const npc = getNpc(k)
        const c = t && availableChoices(npc, t.answered).find((x) => x.id === id)
        if (!t || !c || filas.current.has(k)) return
        const nome = callName(saveRef.current)
        const genero = saveRef.current.profile.gender
        dispatch({ type: 'THREAD_ANSWER', threadId: t.id, choiceId: c.id })
        if (!c.silent) {
          const text = c.sticker ? `${STICKER_PREFIX}${c.sticker}` : withName(semAsteriscos(c.prompt), nome, genero)
          dispatch({ type: 'THREAD_MESSAGE', threadId: t.id, countUnread: false, message: { id: nextId('m'), from: 'me', text, at: Date.now() } })
        }
        if (!c.reply.length) return
        const falta = c.reply.map((linha) => () => dispatch({ type: 'THREAD_MESSAGE', threadId: t.id, countUnread: ![...lendo.current.values()].includes(k), message: { id: nextId('m'), from: npc.id, text: withName(linha, nome, genero), at: Date.now() } }))
        const timers: number[] = []
        filas.current.set(k, { falta, timers })
        setOcupados((o) => [...o, k])
        let espera = 700
        for (const linha of c.reply) {
          timers.push(window.setTimeout(() => dispatch({ type: 'THREAD_TYPING', threadId: t.id, typing: true }), espera))
          espera += 1100 + linha.length * 18
          timers.push(
            window.setTimeout(() => {
              falta.shift()?.()
              if (!falta.length) solta(k)
            }, espera),
          )
          espera += 300
        }
      },
      /** Guarda o contato com o nome que a pessoa escolheu; vazio (ou o próprio nome) volta ao original. */
      contato: (k: string, nome: string) => {
        const t = fio(k)
        const n = nomeDeContato(nome)
        if (t) dispatch({ type: 'CONTACT_NAME', threadId: t.id, name: n === getNpc(k).name ? undefined : n })
      },
      /** Entrega de uma vez o que ainda falta desta resposta. */
      adianta: (k: string) => {
        const f = filas.current.get(k)
        if (!f) return
        f.timers.forEach((x) => window.clearTimeout(x))
        f.falta.splice(0).forEach((fala) => fala())
        solta(k)
      },
    }
  }, [dispatch])

  /* ---- Deadly Votes: a lista é grande e muda pouco, então o estado só leva o número da versão dela ---- */
  const versaoVotos = useRef(0)
  const votos = useMemo(() => {
    if (!votes.record) return { em: 0, lista: [] }
    versaoVotos.current++
    return {
      em: versaoVotos.current,
      lista: sortVotes(votes.record.votes).map((v) => ({
        id: v.id,
        n: v.number,
        tit: v.title,
        arco: arcLabel(v.arc),
        brief: v.briefing,
        st: v.status,
        ini: v.startsAt,
        vagas: v.maxParticipants,
        insc: v.participants,
        peso: v.pesoMaximo,
        dif: v.dif,
        cartas: v.minhasCartas.map((c) => c.cardId),
        eu: v.joined || v.entryStatus ? (v.entryStatus ?? 'aceita') : null,
        res: v.outcome,
        sobre: v.survivors,
        elim: v.eliminated,
        dealer: v.host,
        local: v.location,
        adm: v.admission,
        grupo: v.groupUrl && /^https:\/\/chat\.whatsapp\.com\//.test(v.groupUrl) ? v.groupUrl : null,
      })),
    }
  }, [votes.record])
  /** Cartas entregues ao Salão das Máscaras (uids): não vão à mesa de trocas. */
  const presasRef = useRef(new Set<string>())
  const votosRef = useRef(votos)
  votosRef.current = votos

  /* ---- as cartas criadas na Mesa: chegam com a página e são relidas quando aparece uma que este aparelho não conhece ---- */
  const [catV, setCatV] = useState(0)
  const leCartas = useCallback(async () => {
    if (semSessao) return
    const r = await fetch('/api/cartas', { cache: 'no-store' }).catch(() => null)
    if (r?.status === 401) sessaoAcabou()
    const j = r?.ok ? ((await r.json().catch(() => null)) as { cartas?: CartaCriada[] } | null) : null
    if (j?.cartas && registraCartas(j.cartas)) setCatV((v) => v + 1)
  }, [])
  const desconhecidas = [...new Set(state.inventory.filter((c) => ehCriada(c.cardId) && !cartaExiste(c.cardId)).map((c) => c.cardId))].sort().join()
  useEffect(() => {
    if (desconhecidas) void leCartas()
  }, [desconhecidas, leCartas])

  /* ---- o que o quadro enxerga ---- */
  const d = cal.data
  const estado = {
    catV, // o catálogo de cartas mudou: a ponte lê de novo (public/v3/ponte.js)
    nome: callName(state) ?? 'Record',
    cargo: eu?.cargo ?? 'player',
    id: eu?.id ?? '',
    temporada: eu?.temporada ?? null,
    fim: state.timerEndsAt,
    critico: PULSE_CRITICAL_MS,
    conta: state.characterName && state.playerName && state.characterName !== state.playerName ? state.playerName : null,
    fragmentos: eu?.inventario.find((i) => i.key === 'fragmento_arcano')?.quantity ?? 0,
    arcano: travaDe('arcanos') ? null : (eu?.arcano ?? null), // trancado não mostra Estágio
    cartas: state.inventory.length,
    cartaAlta: cartaAlta(state.inventory.map((c) => c.cardId)),
    colecao: stackInventory(state.inventory.filter((c) => CARDS.some((x) => x.id === c.cardId))).map((p) => ({ id: p.cardId, n: p.count, origem: state.inventory.find((c) => c.cardId === p.cardId)?.origin ?? null })),
    coruja: state.owlMet,
    trocas: state.tradesCompleted,
    salas: state.rooms.map((r) => ({ n: r.number, s: r.status })),
    // a carta do outro só atravessa quando as duas viram
    mesaT: state.trade && {
      n: state.rooms.find((r) => r.id === state.trade?.roomId)?.number ?? 1,
      fase: FASE_TROCA[state.trade.stage],
      minha: state.trade.myCard?.cardId ?? null,
      dele: state.trade.stage === 'revealing' || state.trade.stage === 'done' ? state.trade.partnerCardId : null,
      parceiro: state.trade.partner?.handle ?? null,
      chat: state.trade.chat.map((m) => ({ de: m.from === 'me' ? 'eu' : 'ele', t: m.text })),
      dig: state.trade.partnerTyping,
      humor: state.trade.humor && humorDito(state.trade.humor),
      eu: state.trade.myAccept,
      ele: state.trade.partnerAccept,
      motivo: state.trade.endReason ?? null,
    },
    naoLidas: state.threads.reduce((n, t) => n + (t.unread || 0), 0),
    fios: state.threads
      .filter((t) => !(getNpc(t.npcId).hidden && !t.messages.length && !t.typing))
      // o Rato vem depois do Herdeiro, também nas contas que já tinham a ordem antiga guardada
      .sort((a, b) => Number(b.npcId === 'herdeiro') - Number(a.npcId === 'herdeiro'))
      .map((t) => {
        const n = getNpc(t.npcId)
        return {
          id: t.npcId,
          nome: t.salvo ?? n.name,
          original: n.name,
          salvo: !!t.salvo,
          titulo: n.title,
          sinal: n.portraitStyle === 'blend',
          fim: n.doneText ?? null,
          novas: t.unread,
          digita: t.typing,
          espera: ocupados.includes(t.npcId),
          feitas: t.answered.length,
          total: n.choices.length,
          msgs: t.messages.map((m) => ({ de: m.from === 'me' ? 'eu' : m.from === 'system' ? 'aviso' : 'npc', em: m.at, ...(m.text.startsWith(STICKER_PREFIX) ? { fig: m.text.slice(STICKER_PREFIX.length), t: 'Figurinha' } : { t: m.text }) })),
          ops: availableChoices(n, t.answered).map((c) => ({ id: c.id, p: withName(semAsteriscos(c.prompt), callName(state), state.profile.gender), acao: isAcao(c.prompt) })),
        }
      }),
    galo: narrativa.galoDisponivel,
    javali: state.javaliMet,
    sac: eu?.sac ?? 0,
    contas: equipe || contasAqui,
    genero: genderForm(state.profile.gender) === 'f' ? 'a' : 'o',
    travas: Object.fromEntries(SISTEMA_IDS.map((id) => [DO_JOGO[id] ?? id, travaDe(id)] as const).filter(([k, t]) => t && k !== 'status')),
    // o que acabou de abrir e ainda espera a cerimônia da porta (telas/cerimonia.js); as Virtudes moram no Status e vão junto
    cerimonia: [...new Set([...cerimonias, ...(caiu ? ['torres'] : [])]), ...(state.arcadeReveal && eu && !equipe ? ['jogos'] : [])],
    chamada,
    ocultas: [...(!eu || eu.cargo === 'player' ? ['mesa'] : []), ...(state.arcadeUnlocked || acesso.salaJogos ? [] : ['jogos'])],
    avisos: state.notifications.map(avisoDe),
    anuncios: anuncios.data?.anuncios ?? [],
    calendario: d ?? null,
    calErro: !d && !!cal.error,
    votosEm: votos.em,
    votosTuto: !!votes.record?.soTutorial,
    foto: votes.record?.avatarVersion ? `/api/record/avatar?v=${votes.record.avatarVersion}` : null,
    votosErro: votos.em || !votes.error ? null : votes.error.name === 'TypeError' ? 'Sem resposta do servidor. Confira a conexão.' : votes.error.message,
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
  const partidaRef = useRef(partida)
  partidaRef.current = partida
  const acabaPartida = useCallback((f: FimDePartida) => {
    const p = partidaRef.current
    if (!p) return
    const tinha = (window.history.state as { v3Cima?: boolean } | null)?.v3Cima
    partidaRef.current = null
    // a cortina esvazia enquanto o jogo ainda cobre a tela: a chamada do começo não pisca no fim
    p.fechou?.()
    setPartida(null)
    // o quadro volta a responder antes de contar o resultado
    const conta = () => window.setTimeout(() => p.fim(f), 60)
    if (tinha) voltaSilenciosa(conta)
    else conta()
  }, [])
  const fecha = useCallback((depois?: () => void) => {
    const tinha = cimaRef.current && (window.history.state as { v3Cima?: boolean } | null)?.v3Cima
    cimaRef.current = null
    setCima(null)
    if (tinha) voltaSilenciosa(depois)
    else depois?.()
  }, [])
  /* ---- a cena em pixel: entrar num cômodo da Casa e sair dela (pelo botão, pela porta ou pelo voltar do aparelho) ---- */
  const lugarRef = useRef(lugar)
  lugarRef.current = lugar
  const entra = useCallback((onde: string, visita = false) => {
    const [c, torre, galo] = onde.split(':') // 'torre:imperador:galo': a torre, com a apresentação do Galo; 'sala:relogio': o cômodo, e o boneco já vai até o objeto
    setLugar((l) => ({ n: (l?.n ?? 0) + 1, src: `/v3/cena?c=${COMODOS.includes(c) ? c : 'sala'}${visita ? '&visita' : ''}${c === 'torre' ? `&t=${encodeURIComponent(torre ?? '')}${galo ? '&galo' : ''}` : torre ? `&ir=${encodeURIComponent(torre)}` : ''}${new URLSearchParams(window.location.search).has('foto') ? '&foto' : ''}`, nome: c === 'torre' ? 'A torre' : c === 'igreja' ? 'A Catedral' : 'A Casa', estado: 'abre' }))
  }, [])
  const saiLugar = useCallback((depois?: () => void) => {
    const tinha = lugarRef.current && (window.history.state as { v3Lugar?: boolean } | null)?.v3Lugar
    lugarRef.current = null
    setLugar(null)
    if (tinha) voltaSilenciosa(depois)
    else depois?.()
  }, [])
  /* ---- abrir uma tela: a do v3 no quadro; as outras, a versão atual por cima ---- */
  const abre = useCallback(
    (nome: string) => {
      const jogo = PARA_JOGO[nome] ?? nome
      if (nome === 'igreja' && !travaDe('casa')) {
        fecha(() => entra('igreja'))
        return
      }
      const v3 = nome === 'igreja' ? 'casa' : (DO_JOGO[nome] ?? nome)
      if (NO_V3.has(v3)) {
        const vai = () => {
          const w = quadro.current?.contentWindow
          if (w) (w as Window & { PEDIU_IGREJA?: boolean }).PEDIU_IGREJA = nome === 'igreja'
          if (w && v3 !== 'avisos') w.location.hash = nome === 'pulso' ? '#pulso' : `#${v3}`
        }
        fecha(() => (lugarRef.current ? saiLugar(vai) : vai()))
        return
      }
      marcaVisto(jogo, travaDe(jogo))
      setCima(jogo)
    },
    [fecha, saiLugar, marcaVisto, travaDe, entra],
  )

  // a cena da Casa também ganha a entrada dela, por baixo da de quem abrir por cima
  const comLugar = !!lugar
  useEffect(() => {
    if (!comLugar) return
    const marca = () => {
      if (lugarRef.current && !(window.history.state as { v3Lugar?: boolean } | null)?.v3Lugar) window.history.pushState({ ...(window.history.state ?? {}), v3Lugar: true }, '')
    }
    marca()
    const pop = () => window.setTimeout(marca)
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [comLugar])
  useBackHandler(comLugar, () => {
    lugarRef.current = null
    setLugar(null)
  })
  // a cena não ficou de pé: oferece tentar de novo ou sair
  useEffect(() => {
    if (lugar?.estado !== 'abre') return
    const t = window.setTimeout(() => setLugar((l) => (l?.estado === 'abre' ? { ...l, estado: `${l.nome} não respondeu.` } : l)), ESPERA_MS + 4000)
    return () => window.clearTimeout(t)
  }, [lugar?.n, lugar?.estado])
  // o voltar do aparelho fecha a tela de cima: ela ganha uma entrada própria no histórico (o quadro tem as dele)
  useEffect(() => {
    if (!cima && !cena && !partida) return
    const marca = () => {
      if ((cimaRef.current || cenaRef.current || partidaRef.current) && !(window.history.state as { v3Cima?: boolean } | null)?.v3Cima) window.history.pushState({ ...(window.history.state ?? {}), v3Cima: true }, '')
    }
    marca()
    const pop = () => window.setTimeout(marca)
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [cima, cena, partida])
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
  // na partida, quem sai é o X do jogo, que pede confirmação: o voltar do aparelho só faz o mesmo que ele
  useBackHandler(!!partida, () => (window as unknown as { DEVO_PARTIDA?: { volta?: () => void } }).DEVO_PARTIDA?.volta?.())
  // e o teclado e o leitor de tela entram nela junto com quem joga
  const caixaPartida = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (partida && (document.activeElement === document.body || document.activeElement?.tagName === 'IFRAME')) caixaPartida.current?.focus({ preventScroll: true })
  }, [partida])
  // fechou uma tela da versão atual: a do quadro confere de novo o que ela pode ter mudado (boneco, moldura, itens)
  const haviaCima = useRef(false)
  useEffect(() => {
    if (haviaCima.current && !cima) for (const q of [quadro, quadroLugar]) q.current?.contentDocument?.dispatchEvent(new CustomEvent('ponte-volta'))
    haviaCima.current = !!cima
  }, [cima])
  const haviaLugar = useRef(false)
  useEffect(() => {
    if (haviaLugar.current && !comLugar) quadro.current?.contentDocument?.dispatchEvent(new CustomEvent('ponte-volta'))
    haviaLugar.current = comLugar
  }, [comLugar])
  // a cena da neblina acabou, ou saiu da torre: volta à tela do Sistema
  useEffect(() => {
    const f = () => cimaRef.current === 'poco' && fecha()
    const t = () => cimaRef.current === 'torres' && fecha()
    window.addEventListener('devo-poco-cena', f)
    window.addEventListener(SAIU_DA_TORRE, t)
    return () => {
      window.removeEventListener('devo-poco-cena', f)
      window.removeEventListener(SAIU_DA_TORRE, t)
    }
  }, [fecha])
  const antes = useRef(false)
  useEffect(() => {
    if (antes.current && !coberto) quadro.current?.contentWindow?.focus()
    antes.current = coberto
  }, [coberto])
  // a cena da Casa: em pausa com algo por cima; o teclado volta para ela
  const lugarPronto = lugar?.estado === 'pronto'
  useEffect(() => {
    if (!lugarPronto) return
    quadroLugar.current?.contentDocument?.documentElement.classList.toggle('coberto', sobreLugar)
    if (!sobreLugar) quadroLugar.current?.contentWindow?.focus()
  }, [lugarPronto, sobreLugar])

  const noSair = useRef(state)
  noSair.current = state
  const sair = useCallback(() => {
    deSaida = true
    stopAmbient()
    // a capa lê o progresso do servidor: o último salvamento chega antes dela (sem resposta em 3 s, sai assim mesmo)
    void postSave(noSair.current, 3000).then(() => window.location.assign(capa ? '/?capa' : '/'))
  }, [capa])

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
  const agora = useRef({ recarregaEu: acesso.recarregar, abre, sair, checkin: cal.checkin, recarregaCal, recarregaVotos: votes.refresh, recarregaCenas: cenas.recarregar, cenaVista: cenas.vista, cenas, saiLugar, marcaVisto, travaDe, narrativa })
  agora.current = { recarregaEu: acesso.recarregar, abre, sair, checkin: cal.checkin, recarregaCal, recarregaVotos: votes.refresh, recarregaCenas: cenas.recarregar, cenaVista: cenas.vista, cenas, saiLugar, marcaVisto, travaDe, narrativa }
  /** As Corporações como a tela as recebe: o que o servidor manda, se a chamada já foi vista e as cartas presas no Salão. */
  const lerCorp = useCallback(async () => {
    const p = (await BUSCAS.corporacoes()) as CorpPayload
    if (!p.liberado) return p
    if (p.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: p.timeDeltaMs })
    if (p.cartasPendentes) window.dispatchEvent(new Event(RESGATAR))
    const presas: Record<string, number> = {}
    if (p.minha) {
      const l = await pede<{ presas: string[] }>('/api/trocas').catch(() => null)
      if (l) presasRef.current = new Set(l.presas)
      for (const c of saveRef.current.inventory) if (presasRef.current.has(c.uid)) presas[c.cardId] = (presas[c.cardId] ?? 0) + 1
    }
    return { ...p, cenaVista: agora.current.cenaVista('melissa-corporacoes'), presas }
  }, [dispatch])
  /** O Salão: soma ao pulso o que o servidor creditou (vendas, lances devolvidos) e busca as cartas que chegaram. */
  const calendarioSalao = useRef<object | null>(null)
  const lerSalao = useCallback(async () => {
    const p = (await BUSCAS.salao()) as SalaoPayload
    if (!p.liberado) return p
    if (p.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: p.timeDeltaMs })
    if (p.cartasPendentes) window.dispatchEvent(new Event(RESGATAR))
    calendarioSalao.current = p.owner?.calendario ?? null
    return { ...p, owner: !!p.owner }
  }, [dispatch])
  /* ---- a Sala de Jogos: o painel, as apostas e o registro; o Tempo que o servidor guardou entra no pulso ---- */
  const sala = useRef<{ settings: Record<string, string>; roomId: string | null; pronta: MatchStart | null; premio: Dashboard['claim']; som?: boolean }>({ settings: {}, roomId: null, pronta: null, premio: null })
  /** O fundo sonoro da Sala: só com a tela aberta, à vista e com o som ligado. Começa depois que ela assenta: ligar o áudio no meio da abertura a travava. */
  const esperaMusica = useRef(0)
  const musicaDaSala = useCallback(() => {
    window.clearTimeout(esperaMusica.current)
    const pode = () => sala.current.som && !document.hidden && !isMuted() && ambientePreferencia() !== 'desligado'
    if (!pode()) return stopArcadeAmbience()
    esperaMusica.current = window.setTimeout(() => {
      if (!pode()) return
      startArcadeAmbience()
      if (partidaRef.current) setArcadeAmbienceMuffled(true)
    }, 1100)
  }, [])
  useEffect(() => {
    document.addEventListener('visibilitychange', musicaDaSala)
    const solta = subscribeMuted(musicaDaSala)
    return () => {
      document.removeEventListener('visibilitychange', musicaDaSala)
      solta()
      window.clearTimeout(esperaMusica.current)
      stopArcadeAmbience()
    }
  }, [musicaDaSala])
  const leSala = useCallback(
    async <T,>(url: string) => {
      const { r, j } = await comPrazo(url, { cache: 'no-store' })
      if (!r.ok || !j) throw new Error(erroDaSala(j))
      const ms = (j as { timeDeltaMs?: number }).timeDeltaMs
      if (ms) dispatch({ type: 'ADD_TIME', ms })
      return j as T
    },
    [dispatch],
  )
  const lerArcade = useCallback(async () => {
    const [d, b, c] = await Promise.all([leSala<Dashboard>(arcadeKey('dashboard')), leSala<BetBoard>(arcadeKey('bets')), leSala<{ messages: ChatLine[] }>(arcadeKey('chat', '&channel=lobby')).catch(() => null)])
    const { settings, ...me } = d.me
    sala.current.settings = (settings ?? {}) as Record<string, string>
    sala.current.premio = d.claim
    return { d: { ...d, me }, b, c: (c?.messages ?? []).map((m) => ({ de: m.author, t: m.body, em: m.at, pid: m.pid ?? null })) }
  }, [leSala])
  const ponte = useMemo(
    () => ({
      /** a versão desta página: o quadro compara com a dele (public/v3/ponte.js) */
      versao: process.env.V3_PAGINA ?? '',
      estado: () => JSON.parse(fotoRef.current),
      /** O que não muda durante o jogo: as cartas que existem, as raridades e as coleções. */
      catalogo: () => ({
        cartas: CARDS.map((c) => ({ id: c.id, n: c.name, num: c.numeral, r: c.rarity, t: c.type, nat: c.natureza ?? null, arq: getCardArquetipo(c), peso: getCardPeso(c.id), ef: c.effect, fl: c.flavor ?? '', det: c.detalhe ?? null, raio: getCardRadius(c.id), col: getCardMeta(c.id).collection })),
        raridades: Object.fromEntries(ALL_RARITIES.map((r) => [r, RARITY_META[r].label])),
        colecoes: getCollections().map((c) => [c.name, c.cards]),
        peso: PESO_TEXTO,
        trocas: { frases: QUICK_PHRASES },
        jogos: Object.fromEntries(Object.values(GAMES).map(({ accent: _a, thumbnail: _t, ...g }) => [g.id, g])),
        patentes: PATENTES,
      }),
      /** Fala com o nome e o tratamento do jogador. */
      texto: (t: string) => withName(t, callName(saveRef.current), saveRef.current.profile.gender),
      corujaVista: () => dispatch({ type: 'OWL_MET' }),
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
      /** A versão atual de uma tela que já está no quadro: guarda o que ainda não passou (a Mesa das Virtudes). */
      antiga: (k: string, aba?: string) => {
        if (k === 'virtudes') pedeMesa()
        if (k === 'torres') pedeTorre(aba ?? '')
        if (k === 'poco') pedePoco(aba === 'moedas' ? 'moedas' : 'cena')
        if (k === 'mesa') pedeSecaoMesa(aba ?? 'casos')
        // o Record antigo saiu de cena (dono, 28/12): o perfil, o Diário e os Convites são do mini perfil
        if (k === 'record') return agora.current.abre('perfil')
        setCima(k)
      },
      busca: async (k: string) => {
        try {
          if (k === 'trocas') {
            presasRef.current = new Set((await pede<{ presas: string[] }>('/api/trocas')).presas)
            const presas: Record<string, number> = {}
            for (const c of saveRef.current.inventory) if (presasRef.current.has(c.uid)) presas[c.cardId] = (presas[c.cardId] ?? 0) + 1
            return { ok: true, d: { presas } }
          }
          if (k === 'casa') {
            const c = (await BUSCAS.casa()) as CasaPayload
            if (c.liberado && c.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: c.timeDeltaMs })
            return { ok: true, d: c }
          }
          if (k === 'mapa') {
            const m = (await BUSCAS.mapa()) as { liberado: boolean; novo?: boolean; ap?: Boneco; timeDeltaMs?: number }
            if (m.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: m.timeDeltaMs })
            return { ok: true, d: m.novo ? { ...m, ap: bonecoInicial(null, saveRef.current.profile.gender) } : m }
          }
          if (k === 'corporacoes') return { ok: true, d: await lerCorp() }
          if (k === 'salao') return { ok: true, d: await lerSalao() }
          if (k === 'sala') return { ok: true, d: await lerArcade() }
          return { ok: true, d: await BUSCAS[k]() }
        } catch (e) {
          return { ok: false, erro: e instanceof Error && e.name !== 'TypeError' ? e.message : 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** Evoluir, despertar ou escolher um Arcano. Quem confere e cobra é o servidor; volta o estado novo da tela. */
      arcano: async (c: { action: string; arcano: string; de?: number; escolha?: string }) => {
        if (!['arcano.evoluir', 'arcano.despertar', 'arcano.escolher'].includes(c.action)) return { ok: false, erro: 'Ação desconhecida.' }
        try {
          const { r, j } = await comPrazo('/api/virtudes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) })
          if (!r.ok || !j?.ok) return { ok: false, erro: j?.error ?? 'Não foi possível concluir. Tente de novo.' }
        } catch {
          return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
        void guarda('/api/eu')
        return { ok: true, d: await BUSCAS.virtudes().catch(() => null) }
      },
      /** O Conflito: escolher o lado, comprar e receber. O servidor confere tudo e volta o estado novo; o Tempo ganho vai para o pulso. */
      conflito: async (c: { action: string; [k: string]: unknown }) => {
        if (!NO_CONFLITO.has(c.action)) return { ok: false, erro: 'Ação desconhecida.' }
        const manda = () => comPrazo('/api/conflito', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) })
        const fresco = () => BUSCAS.conflito().catch(() => null)
        // a resposta pode se perder no caminho: o mesmo pedido de novo não compra nem entrega duas vezes
        const pedido = JSON.stringify(c)
        const p = await manda().catch(() => {
          semResposta.add(pedido)
          return manda().catch(() => null)
        })
        if (!p) return { ok: false, rede: true, erro: 'Não sabemos se o pedido entrou. Tente de novo: ele não vale duas vezes.' }
        const { r, j } = p
        if (r.status >= 500) semResposta.add(pedido)
        if (!r.ok || !j?.ok) return { ok: false, rede: r.status >= 500, erro: j?.error ?? 'Não foi possível concluir. Tente de novo.', d: r.status < 500 ? await fresco() : null }
        const perdida = semResposta.delete(pedido)
        const ms = Math.max(j.timeDeltaMs ?? 0, perdida && j.ja ? (j.tempoMs ?? 0) : 0)
        if (ms) dispatch({ type: 'ADD_TIME', ms })
        const [d] = await Promise.all([fresco(), guarda('/api/eu')])
        return { ...j, ja: !!j.ja && !perdida, ok: true, d }
      },
      /** "Anfitrião de quê?": a resposta vai para o servidor, que só guarda a primeira. */
      reflexao: (escolha: number) => void comPrazo('/api/torres', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'reflexao', escolha }) }).catch(() => {}),
      /** O Poço: cada passo é um pedido ao servidor, que cobra a moeda, conta os toques e sorteia. */
      poco: async (c: { action: string }) => {
        if (!NO_POCO.has(c.action)) return { ok: false, erro: 'Ação desconhecida.' }
        try {
          const { r, j } = await comPrazo('/api/poco', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) })
          if (!r.ok || !j?.ok) return { ok: false, rede: r.status >= 500, erro: j?.error ?? 'O poço não respondeu.' }
          if (j.resultado || j.resultados) void guarda('/api/eu')
          return { ...j, ...(j.resultado ? { resultado: achadoDoPoco(j.resultado) } : {}), ...(j.resultados ? { resultados: (j.resultados as PocoResultado[]).map(achadoDoPoco) } : {}) }
        } catch {
          return { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** As cartas que o servidor deixou para o jogador vão para o save. `quieto`: a tela já mostrou o que chegou. */
      resgata: async (quieto = false) => {
        if (!quieto) return void window.dispatchEvent(new Event(RESGATAR))
        for (let vez = 0; vez < 4; vez++) {
          const lote = await comPrazo('/api/eu', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'cartas.resgatar' }) }).catch(() => null)
          const cartas = (lote?.r.ok && lote.j?.ok ? (lote.j.cartas ?? []) : []) as CardDelivery[]
          if (cartas.length) dispatch({ type: 'CARDS_ADD', cards: cartas.map((x) => ({ uid: `dlv-${x.id}`, cardId: x.cardId, origin: x.origin, acquiredAt: x.createdAt })) })
          if (cartas.length < 50) break
        }
        void guarda('/api/eu')
      },
      /**
       * A oficina da Casa: fabricar, aprimorar a mesa e abrir pacote. O servidor confere, cobra o Tempo e sorteia; aqui o
       * save acompanha (cartas que saíram, Tempo pago). Sem resposta, pergunta à Casa se o pedido chegou antes de dar erro.
       */
      casa: async (c: { action: string; modo?: string; alvo?: string; cartas?: Record<string, number>; sabidas?: string[]; para?: number; minutos?: number; pacote?: string }) => {
        if (!NA_CASA.has(c.action)) return { ok: false, erro: 'Ação desconhecida.' }
        const quais = Object.entries(c.cartas ?? {}).flatMap(([id, n]) => saveRef.current.inventory.filter((x) => x.cardId === id).slice(0, n))
        const uids = quais.map((x) => x.uid)
        const aplica = (ms: number, sairam: string[]) => {
          if (ms) dispatch({ type: 'ADD_TIME', ms })
          if (sairam.length) dispatch({ type: 'CARDS_REMOVE', uids: sairam })
        }
        const idem = crypto.randomUUID()
        try {
          const { r, j } = await comPrazo('/api/casa', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: c.action, modo: c.modo, alvo: c.alvo, uids, para: c.para, pacote: c.pacote, idem }) })
          if (r.status >= 500 && r.status !== 503) throw new TypeError('sem resposta')
          if (!r.ok || !j?.ok) return { ok: false, mudou: r.status === 409 || r.status === 404, erro: j?.error ?? 'A casa não respondeu. Tente de novo.' }
          aplica(j.timeDeltaMs ?? 0, j.uids ?? [])
          if (c.action !== 'pacote.abrir') return { ok: true, tentativa: j.tentativa ?? null }
          const saiu = premioDoPacote(j.premio as PacotePremio)
          return { ok: true, ...saiu }
        } catch {
          // o pedido pode ter chegado e só a resposta se perdido
          const p = (await BUSCAS.casa().catch(() => null)) as CasaPayload | null
          const falhou = { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' }
          if (!p?.liberado) return falhou
          if (p.timeDeltaMs) aplica(p.timeDeltaMs, [])
          if (c.action === 'confeccao.iniciar') {
            const k = chaveMateriais(quais.map((x) => x.cardId))
            const t: Tentativa | undefined = [...p.andamento, ...p.historico].find((x) => !c.sabidas?.includes(x.id) && chaveMateriais(x.materiais) === k)
            if (!t) return falhou
            aplica(-t.minutos * 60_000, uids)
            return { ok: true, tentativa: t }
          }
          if (c.action === 'mesa.aprimorar') {
            if (p.mesa.nivel !== c.para) return falhou
            aplica(-(c.minutos ?? 0) * 60_000, [])
            return { ok: true, tentativa: null }
          }
          // a mesma chave: se o pacote já abriu, volta o mesmo prêmio; se não, abre agora
          const { r, j } = await comPrazo('/api/casa', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: c.action, pacote: c.pacote, idem }) }).catch(() => ({ r: null, j: null }))
          return r?.ok && j?.ok ? { ok: true, ...premioDoPacote(j.premio as PacotePremio) } : falhou
        }
      },
      /** A mesa da Sala de Trocas: as mesmas ações da tela atual (o motor é o use-devo-engine). */
      troca: (c: { acao: 'entra'; n: number } | { acao: 'poe'; id: string } | { acao: 'diz'; t: string } | { acao: 'aceita' | 'sai' }) => {
        const mesa = saveRef.current.trade
        if (c.acao === 'entra') {
          const sala = saveRef.current.rooms.find((r) => r.number === c.n)
          if (sala) dispatch({ type: 'TRADE_ENTER', roomId: sala.id })
        } else if (c.acao === 'poe') {
          const carta = saveRef.current.inventory.find((x) => x.cardId === c.id && !presasRef.current.has(x.uid))
          if (carta && !vaiAMesa(carta.cardId)) notify({ appId: 'pulso', title: 'Esta carta não vai à mesa', body: 'Ela não pode ser trocada.' })
          else if (carta) dispatch({ type: 'TRADE_PLACE', uid: carta.uid })
        } else if (c.acao === 'aceita') dispatch({ type: 'TRADE_ACCEPT' })
        else if (c.acao === 'sai') {
          if (mesa?.myCard) dispatch({ type: 'TRADE_CANCEL' })
          dispatch({ type: 'TRADE_EXIT' })
        } else if (c.acao === 'diz' && mesa?.stage === 'negotiating' && mesa.partner && mesa.partnerCardId) {
          const { partner, partnerCardId } = mesa
          const texto = c.t.trim().slice(0, 120)
          if (!texto) return
          const mesmaMesa = () => saveRef.current.trade?.partner === partner
          dispatch({ type: 'TRADE_CHAT', message: { id: nextId('tc'), from: 'me', text: texto, at: Date.now() } })
          window.setTimeout(() => mesmaMesa() && dispatch({ type: 'TRADE_PARTNER_TYPING', typing: true }), 600)
          window.setTimeout(
            () => mesmaMesa() && dispatch({ type: 'TRADE_CHAT', message: { id: nextId('tc'), from: partner.handle, text: withName(partnerReply(partner, partnerCardId, texto), callName(saveRef.current), saveRef.current.profile.gender), at: Date.now() } }),
            1800 + Math.random() * 1600,
          )
        }
      },
      votos: () => votosRef.current.lista,
      /** Inscrever-se, sair ou trocar as cartas de um Deadly Vote. `leva` = cópias por carta; o servidor confere vagas e peso. */
      voto: async (c: { acao: string; id: string; leva?: Record<string, number> | null }) => {
        if (!['join', 'leave', 'cartas'].includes(c.acao)) return { ok: false, erro: 'Ação desconhecida.' }
        const cartas = c.leva ? Object.entries(c.leva).flatMap(([id, n]) => saveRef.current.inventory.filter((x) => x.cardId === id).slice(0, n).map((x) => x.uid)) : c.acao === 'cartas' ? [] : undefined
        let erro: string | null = null
        try {
          await Promise.race([recordAction({ action: c.acao, voteId: c.id, ...(cartas ? { cartas } : {}) }), new Promise<never>((_, nao) => window.setTimeout(() => nao(new TypeError('demorou')), PEDIDO_MS))])
        } catch (e) {
          erro = e instanceof Error && e.name !== 'TypeError' ? e.message : 'Sem resposta do servidor. Confira a conexão.'
        }
        // a lista volta do servidor também quando deu errado: as vagas podem ter acabado, ou o pedido pode ter chegado
        await Promise.race([Promise.resolve(agora.current.recarregaVotos()).catch(() => {}), new Promise((ok) => window.setTimeout(ok, PEDIDO_MS))])
        await new Promise((ok) => window.setTimeout(ok, 60))
        return erro ? { ok: false, erro } : { ok: true }
      },
      /** O boneco do jogador, para o Status desenhar (null = ainda não passou pelo espelho da Casa). */
      avatar: async () => {
        const m = await pede<CasaMapaPayload>('/api/casa/mapa')
        if (!m.liberado || !(m.boneco || m.aparencia)) return null
        return m.boneco ?? bonecoInicial(m.aparencia, saveRef.current.profile.gender)
      },
      entra: (c: string, visita?: boolean) => entra(c, !!visita),
      fechaCena: (k?: string) => agora.current.saiLugar(k ? () => agora.current.abre(k) : undefined),
      cenaPronta: (erro?: string) => setLugar((l) => l && { ...l, estado: erro || 'pronto' }),
      /** O espelho e o guarda-roupa. A mesma chave no segundo pedido: se o primeiro chegou, não cobra de novo. */
      // a Catedral: o servidor sorteia; o pedido repetido (resposta perdida) devolve o mesmo resultado
      catedral: async (c: { op: string; onde?: string; prece?: string; oferenda?: string; chave?: string; fim?: string; escolhas?: string[]; como?: string; viu?: boolean; ponto?: string; passo?: string; marco?: number }) => {
        const f = new URLSearchParams(window.location.search).get('forca')
        const forca = f !== null && /^\d$/.test(f) ? { forca: Number(f) } : {}
        const corpo =
          c.op === 'orar' ? { action: 'orar', prece: c.prece, idem: crypto.randomUUID(), ...forca }
          : c.op === 'ritual' ? { action: 'ritual', oferenda: c.oferenda, idem: c.chave, ...forca }
          : c.op === 'fragmento' ? { action: 'fragmento' }
          : c.op === 'caos' ? { action: 'visita.caos' }
          : c.op === 'oculto' ? { action: 'oculto.entra', idem: c.chave, viu: c.viu }
          : c.op === 'ocultoPonto' ? { action: 'oculto.ponto', idem: c.chave, ponto: c.ponto }
          : c.op === 'ocultoFim' ? { action: 'oculto.fim', idem: c.chave, como: c.como }
          : c.op === 'ocultoLimpa' ? { action: 'oculto.limpa', onde: c.onde }
          : c.op === 'ocultoLivro' ? { action: 'oculto.livro' }
          : c.op === 'retorno' ? { action: 'retorno', passo: c.passo, marco: c.marco }
          : c.op === 'fim' ? { action: 'visita.fim', fim: c.fim, escolhas: c.escolhas }
          : null
        if (!corpo) return { ok: false, erro: 'Ação desconhecida.' }
        if (c.op === 'oculto' && c.chave && !c.viu) travessias.add(c.chave)
        const manda = () => comPrazo('/api/catedral', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
        try {
          const { r, j } = await manda().catch(manda)
          if (!r.ok || !j?.ok) return { ok: false, erro: j?.error ?? 'A Catedral não respondeu. Tente de novo.' }
          // a mesma morte pode ser respondida duas vezes (rede ruim). O desconto inteiro só vale na página que viu a travessia começar, e uma vez;
          // depois de recarregar, o relógio já veio descontado: entra só o que ainda estava por chegar
          if (c.op === 'ocultoFim') setFugiu((n) => n + 1)
          if (c.op === 'ocultoFim' && c.chave) {
            if (descontadas.has(c.chave)) j.timeDeltaMs = (j.timeDeltaMs || 0) + (j.perdeu || 0) * 60_000   // a primeira resposta chegou depois da segunda
            else if (j.repetida && !travessias.has(c.chave)) j.timeDeltaMs = j.veioMs
            descontadas.add(c.chave)
          }
          if (j.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: j.timeDeltaMs })
          return j
        } catch {
          return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** Dentro da torre: subir um andar, a oferta do Galo e o fim da apresentação. Quem cobra e entrega é o servidor. */
      torre: async (c: { op: string; torre?: string; andar?: number; pergunta?: number; escolha?: number; aceitar?: boolean; antes?: boolean | null }) => {
        const corpo =
          c.op === 'sobe' ? { action: 'subir', torre: c.torre, andar: c.andar }
          : c.op === 'prova' ? { action: 'prova.entrar', torre: c.torre, andar: c.andar }
          : c.op === 'responde' ? { action: 'prova.responder', torre: c.torre, andar: c.andar, pergunta: c.pergunta, escolha: c.escolha }
          : c.op === 'fa' ? { action: 'galo.fa', aceitar: !!c.aceitar }
          : c.op === 'visto' ? { action: 'galo.visto' }
          : c.op === 'lareira' ? { action: 'lareira' }
          : null
        if (!corpo) return { ok: false, erro: 'Ação desconhecida.' }
        const manda = () => comPrazo('/api/torres', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
        let repetiu = false
        try {
          const { r, j } = await manda().catch(() => {
            repetiu = true
            return manda()
          })
          if (c.op === 'sobe') {
            if (r.ok && j?.ok) return { ok: true, torre: torreV3((j as SubirResposta).torre) }
            // a primeira resposta se perdeu, mas o andar já tinha sido pago: segue daqui
            if (repetiu && r.status === 409) {
              const p = await pede<TorresPayload>('/api/torres')
              const t = p.liberado && p.torres.find((x) => x.id === c.torre)
              if (t && t.concluidos >= Number(c.andar)) return { ok: true, torre: torreV3(t) }
            }
          } else if (c.op === 'prova' && r.ok && j?.ok) {
            return j as EntrarProva & { ok: true }
          } else if (c.op === 'responde' && r.ok && j?.ok) {
            const p = j as ResponderProva
            return { ...p, ok: true, torre: p.torre && torreV3(p.torre) }
          } else if (c.op === 'lareira' && r.ok && j?.ok) {
            // o cadeado do menu só cai no fim, com a cerimônia
            setCaiu(true)
            dispatch({ type: 'CELEBRATE_UNLOCKS', flags: ['torres'] })
            void agora.current.recarregaEu().catch(() => undefined)
            return { ok: true }
          } else if (r.ok && j?.ok) return { ok: true, fa: !!j.galoFa, ganhou: !!j.concedido || (repetiu && c.antes === null && !!c.aceitar && !!j.galoFa) }
          return { ok: false, erro: j?.error ?? 'A torre não respondeu. Tente de novo.' }
        } catch {
          return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** O fim da visita do Simon na Casa: o servidor guarda o resultado e entrega o guarda-chuva a quem ficou com ele. */
      visita: async (c: { fim: string; escolhas: string[]; guardaChuva?: string }) => {
        const manda = () => comPrazo('/api/casa/mapa', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'visita.simon', fim: c.fim, guardaChuva: c.guardaChuva, escolhas: c.escolhas }) })
        try {
          const { r, j } = await manda().catch(manda)
          return r.ok && j?.ok ? { ok: true, guardaChuva: !!j.guardaChuva } : { ok: false, erro: j?.error ?? 'A casa não respondeu. Tente de novo.' }
        } catch {
          return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** O encontro com Trevor no quarto: cada passo vai ao servidor, que devolve até onde se chegou. */
      trevor: async (c: { passo: string; fim?: string; opcao?: number }) => {
        const manda = () => comPrazo('/api/casa/mapa', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...c, action: 'visita.trevor' }) })
        try {
          const { r, j } = await manda().catch(manda)
          return r.ok && j?.ok ? { ok: true, trevor: j.trevor, opcao: j.opcao } : { ok: false, erro: j?.error ?? 'A casa não respondeu. Tente de novo.' }
        } catch {
          return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** Os visitantes da Casa: sem ação, lê; com ação, volta com a casa inteira de novo. O Tempo ganho ou gasto entra no pulso. */
      visitantes: async (c?: { action: string; [k: string]: unknown }) => {
        const manda = () => comPrazo('/api/visitantes', c ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) } : { cache: 'no-store' })
        try {
          const { r, j } = await manda().catch(manda)   // repetir não vale duas vezes: o servidor reconhece o pedido
          if (!r.ok || !j) return { ok: false, erro: (j as { error?: string } | null)?.error ?? 'A casa não respondeu. Tente de novo.' }
          const d = j as { timeDeltaMs?: number }
          if (d.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: d.timeDeltaMs })
          return { liberado: true, ...(j as object), ok: true }
        } catch {
          return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** Corporações: cada pedido volta com o estado novo da tela (o chat, só com as mensagens). */
      /** Atendimento: a pessoa fala com a equipe. O número do envio vem da janela, para repetir sem duplicar. */
      sac: async (c: { op: 'lista' | 'ler' | 'abrir' | 'escrever' | 'lido'; id?: string; tipo?: string; assunto?: string; texto?: string; ate?: number; idem?: string; foto?: string }) => {
        const { op, ...campos } = c
        try {
          const { r, j } =
            op === 'lista' || op === 'ler'
              ? await comPrazo(op === 'ler' ? `/api/sac?id=${encodeURIComponent(c.id ?? '')}` : '/api/sac', { cache: 'no-store' })
              : await comPrazo('/api/sac', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: op, ...campos }) }, c.foto ? 60000 : PEDIDO_MS)
          if (op === 'lido') void guarda('/api/eu')
          return r.ok && j ? { ok: true, ...(j as object) } : { ok: false, erro: j?.error ?? 'O atendimento não respondeu. Tente de novo.' }
        } catch {
          return { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      contas: async (c: { op: 'lista' | 'trocar' | 'entrar' | 'tirar'; id?: string; nome?: string; senha?: string }) => {
        const salva = () => postSave(noSair.current, 5000)
        const muda = c.op === 'trocar' || c.op === 'entrar'
        if (muda) deSaida = true
        const r = await (c.op === 'lista' ? listaContas() : c.op === 'tirar' ? tiraConta(String(c.id)) : c.op === 'trocar' ? trocaConta(String(c.id), salva) : entraConta(String(c.nome ?? ''), String(c.senha ?? ''), salva))
        // a janela mostra o nome por um instante antes de a página abrir de novo
        if (r.ok && muda) window.setTimeout(abreOutra, 900)
        else if (muda) deSaida = false
        return r
      },
      corp: async (c: { action: string; [k: string]: unknown }) => {
        if (!NA_CORP.has(c.action)) return { ok: false, erro: 'Ação desconhecida.' }
        const semRede = { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' }
        const falha = (j: { error?: string } | null) => ({ ok: false, erro: j?.error ?? 'A Companhia não respondeu. Tente de novo.' })
        const conversa = (antes?: unknown) => comPrazo('/api/corporacoes?view=chat' + (antes ? `&antes=${encodeURIComponent(String(antes))}` : ''), { cache: 'no-store' })
        if (c.action === 'previa' || c.action === 'chat.listar') {
          try {
            const { r, j } = await (c.action === 'previa' ? comPrazo(`/api/corporacoes?codigo=${encodeURIComponent(String(c.codigo ?? ''))}`, { cache: 'no-store' }) : conversa(c.antes))
            return r.ok && j ? { ok: true, ...(j as object) } : falha(j)
          } catch {
            return semRede
          }
        }
        const { action, carta, ...campos } = c
        const copia = action === 'carta.transferir' ? saveRef.current.inventory.find((x) => x.cardId === carta && !presasRef.current.has(x.uid)) : null
        if (action === 'carta.transferir' && !copia) return { ok: false, erro: 'Essa carta não está mais no seu inventário.' }
        const corpo = JSON.stringify({ action, ...campos, ...(copia ? { uid: copia.uid } : {}), ...(action === 'fundar' ? { idem: crypto.randomUUID() } : {}) })
        const manda = () => comPrazo('/api/corporacoes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: corpo }, action === 'papel.definir' ? 60_000 : PEDIDO_MS)
        if (action === 'chat.enviar') {
          const desde = Date.now()
          try {
            const { r, j } = await manda()
            return r.ok && j?.ok ? { ok: true, mensagem: j.mensagem } : falha(j)
          } catch {
            // a mensagem pode ter chegado e só a resposta se perdido: não se manda duas vezes
            const l = (await conversa().catch(() => null))?.j as CorpChat | null
            const minha = l?.mensagens?.findLast((m) => m.eu && m.texto === String(c.texto ?? '').trim() && m.em > desde - 30_000)
            return minha ? { ok: true, mensagem: minha } : semRede
          }
        }
        const estado = () => lerCorp().catch(() => null)
        let repetiu = false
        try {
          const { r, j } = await manda().catch(() => {
            repetiu = true
            return manda()
          })
          if (action === 'apresentacao.concluir') return { ok: r.ok }
          let feito = r.ok && !!j?.ok
          const ms = feito ? j.timeDeltaMs || (repetiu && j.repetido ? j.cobradoMs : 0) : 0
          if (ms) dispatch({ type: 'ADD_TIME', ms })
          const d = await estado()
          const m = d?.liberado ? d.minha : null
          // a 1ª resposta se perdeu e a 2ª diz que já não dá: se o estado mostra o que foi pedido, está feito
          if (!feito && repetiu && d?.liberado) {
            const id = String(c.id ?? c.playerId ?? '')
            const some = (l?: { id: string }[]) => !l?.some((x) => x.id === id)
            feito =
              (action === 'entrar' && d.pedido?.corporacao.codigo === c.codigo) ||
              ((action === 'pedido.cancelar' && !d.pedido) || (action === 'fundacao.cancelar' && !d.criacao.pendente) || (action === 'sair' && !m)) ||
              (action === 'convite.responder' && some(d.convites) && (!c.aceitar || !!d.pedido || !!m)) ||
              (!!m && ((action === 'pedido.decidir' && some(m.pedidos)) || (action === 'convite.cancelar' && some(m.convitesEnviados)) || (action === 'membro.remover' && some(m.membrosLista)) || (action === 'recrutamento.publicar' && m.anunciouHoje))) ||
              (action === 'carta.transferir' && r.status === 404)
          }
          if (feito && copia) dispatch({ type: 'CARDS_REMOVE', uids: [copia.uid] })
          await new Promise((ok) => window.setTimeout(ok, 60))
          return { ...(feito ? { ok: true } : falha(j)), d }
        } catch {
          const d = await estado()
          const p = d?.liberado && action === 'fundar' ? d.criacao.pendente : null
          if (!p || p.nome !== String(c.nome).trim()) return { ...semRede, d }
          // as duas respostas se perderam, mas a fundação está lá: foi cobrada
          dispatch({ type: 'ADD_TIME', ms: -p.custo * 60_000 })
          return { ok: true, d }
        }
      },
      /** Mesa da equipe: `le` traz as partes pedidas (a que falhar volta com o erro dela); o resto é um pedido ao servidor, sem repetir. */
      mesa: async (c: { le?: string[]; q?: string; qv?: string; idv?: string; id?: string; assunto?: string; tudo?: boolean; onde?: string; action?: string; [k: string]: unknown }) => {
        const msg = (e: unknown) => (e instanceof Error && e.name !== 'TypeError' ? e.message : 'Sem resposta do servidor. Confira a conexão.')
        if (c.le) {
          const d: Record<string, unknown> = {}
          const falhas: Record<string, string> = {}
          await Promise.all(
            c.le.map(async (k) => {
              if (!MESA_LE[k] || ((k === 'jogador' || k === 'posse' || k === 'sacfala') && !c.id)) return
              const busca = k === 'jogadores' ? c.q : k === 'virtudes' ? c.qv : ''
              const mais = k === 'virtudes' && c.idv ? `&id=${encodeURIComponent(c.idv)}` : k === 'jogador' ? `&id=${encodeURIComponent(c.id!)}&nivel=${c.tudo ? 'completo' : 'resumido'}` : k === 'sacfala' ? `&id=${encodeURIComponent(c.id!)}` : k === 'posse' ? `&jogador=${encodeURIComponent(c.id!)}` : k === 'registro' && c.assunto ? `&assunto=${encodeURIComponent(c.assunto)}` : busca ? `&q=${encodeURIComponent(busca)}` : ''
              try {
                d[k] = await pede(MESA_LE[k] + mais)
              } catch (e) {
                falhas[k] = msg(e)
              }
            }),
          )
          return { ok: true, d, falhas }
        }
        const { onde, ...corpo } = c
        if (!onde || !NA_MESA[onde]?.has(String(corpo.action))) return { ok: false, erro: 'Ação desconhecida.' }
        try {
          const { r, j } = await comPrazo(`/api/${onde}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }, 30_000)
          if (r.ok && j?.ok) {
            // a própria equipe também recebe: o Tempo e as cartas chegam sem esperar a próxima volta
            if (onde === 'staff' || corpo.action === 'apply' || corpo.action === 'plano.distribuir') window.dispatchEvent(new Event(RESGATAR))
            if (onde === 'cartas') await leCartas()
            return { ...j, ok: true }
          }
          return { ok: false, erro: j?.error ?? 'A Mesa não respondeu. Tente de novo.', ...(j?.code === 'mudou' ? { mudou: true } : {}) }
        } catch {
          return { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** Salão das Máscaras: cada pedido volta com o estado novo. O que cobra leva um número: repetir não cobra duas vezes. */
      salao: async (c: { action: string; [k: string]: unknown }) => {
        if (!NO_SALAO.has(c.action)) return { ok: false, erro: 'Ação desconhecida.' }
        const { action, carta, ...campos } = c
        const semRede = { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' }
        if (action === 'fila') {
          try {
            const f = await pede<SalaoAvaliacao>('/api/salao?view=avaliacao')
            return { ok: true, lotes: f.lotes.length, anuncios: f.anuncios.length }
          } catch {
            return semRede
          }
        }
        const sai = action === 'bandeja.enviar' || action === 'mercado.vender'
        const copia = sai ? saveRef.current.inventory.find((x) => x.cardId === carta && !presasRef.current.has(x.uid)) : null
        if (sai && !copia) return { ok: false, erro: 'Essa carta não está mais no seu inventário.' }
        if (action === 'abertura' && !calendarioSalao.current) return { ok: false, erro: 'Só o Owner abre e fecha o Salão.' }
        const [url, corpo] =
          action === 'abertura'
            ? ['/api/staff', { action: 'config.definir', key: 'salao.calendario', value: { ...calendarioSalao.current, forcar: c.forcar ?? null }, provisional: true }]
            : ['/api/salao', { action, ...campos, ...(copia ? { uid: copia.uid } : {}), idem: crypto.randomUUID() }]
        const manda = () => comPrazo(url as string, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
        const estado = () => lerSalao().catch(() => null)
        let repetiu = false
        const denovo = () => {
          repetiu = true
          return manda()
        }
        try {
          // três respostas perdidas, mas o estado chegou: a rede voltou, e o mesmo número diz se o pedido entrou
          const { r, j } = await manda()
            .catch(denovo)
            .catch(denovo)
            .catch(async (e) => {
              if (!(await estado())) throw e
              return denovo()
            })
          if (action === 'apresentacao.concluir' || action === 'aviso.lido') return { ok: r.ok }
          const id = String(c.loteId ?? c.ofertaId ?? c.id ?? '')
          let feito = r.ok && !!j?.ok
          const ms = feito ? j.timeDeltaMs || (repetiu && j.repetido ? j.cobradoMs : 0) : 0
          if (ms) dispatch({ type: 'ADD_TIME', ms })
          const d = await estado()
          // retirar duas vezes: a 2ª diz que já foi encerrado
          if (!feito && repetiu && d?.liberado) {
            if (action === 'bandeja.retirar') feito = d.meusLotes.some((x) => x.id === id && x.status === 'retirado')
            if (action === 'mercado.retirar') feito = d.minhasOfertas.some((x) => x.id === id && x.status === 'retirada')
            if (action === 'anuncio.retirar') feito = d.meusAnuncios.some((x) => x.id === id && x.status === 'retirado')
          }
          if (feito && copia) dispatch({ type: 'CARDS_REMOVE', uids: [copia.uid] })
          await new Promise((ok) => window.setTimeout(ok, 60))
          return feito ? { ok: true, ms, d } : { ok: false, erro: j?.error ?? 'O Salão não respondeu. Tente de novo.', d }
        } catch {
          return { ...semRede, d: await estado() }
        }
      },
      /**
       * Sala de Jogos: inscrição, aposta, prêmio da semana, a fila e a partida. Quem pareia, decide o resultado e mexe no
       * Tempo é o servidor; a partida roda por cima do Sistema e a promessa de `jogar` traz como ela acabou.
       */
      jogos: async (c: { action: string; [k: string]: unknown }) => {
        const semRede = { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' }
        const erroDe = (e: unknown) => (e instanceof Error && e.name !== 'TypeError' ? { ok: false, erro: e.message } : semRede)
        const manda = async (corpo: Record<string, unknown>, ms?: number) => {
          const { r, j } = await comPrazo('/api/arcade', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }, ms)
          if (!r.ok || !j) throw new Error(erroDaSala(j))
          return j
        }
        const tempo = (ms?: number) => ms && dispatch({ type: 'ADD_TIME', ms })
        const respira = () => new Promise((ok) => window.setTimeout(ok, 60))
        const estado = () => lerArcade().catch(() => null)
        const daSala = (j: RoomPoll) => {
          sala.current.roomId = j.status === 'waiting' || j.status === 'active' ? j.id : null
          if (j.status === 'active') {
            const s = roomToStart(j)
            markStartReceived(s)
            sala.current.pronta = s
          }
          tempo(j.finish?.timeDeltaMs)
          // Blefe (mesa de 3 ou 4): a sala responde também a roda (`seats`) e a espera (`fila`); `agora` é o relógio do servidor
          const mesa = j as RoomPoll & Partial<Pick<MesaPoll, 'seats' | 'fila'>>
          const seats = mesa.seats?.length ? mesa.seats.map((x) => ({ side: x.side, eu: x.eu, name: x.name, npc: x.npc, bot: x.bot })) : null
          const outros = (seats ?? []).filter((x) => !x.eu).map((x) => (x.bot ? 'Javali' : (x.name ?? 'Jogador')))
          const op = outros.length > 1 ? `${outros.slice(0, -1).join(', ')} e ${outros[outros.length - 1]}` : (outros[0] ?? j.opponent?.name ?? null)
          return { ok: true, st: j.status, jogo: j.gameId, modo: j.mode, op, falta: j.startedAt ? j.startedAt - j.serverNow : null, fim: j.finish ? contaFim(j.finish, j.result?.oppScore ?? 0, j.mode) : null, fila: mesa.fila ?? null, seats, agora: j.serverNow }
        }
        switch (c.action) {
          case 'preparar':
            void trazPartida().catch(() => {})
            void TRAZ_JOGO[String(c.jogo)]?.().catch(() => {})
            return { ok: true }
          case 'som':
            sala.current.som = !!c.on
            musicaDaSala()
            return { ok: true }
          case 'javali':
            dispatch({ type: 'JAVALI_MET' })
            return { ok: true }
          case 'evento':
            try {
              return { ok: true, d: await leSala<EventDetail>(arcadeKey('event', `&id=${encodeURIComponent(String(c.id))}`)) }
            } catch (e) {
              return erroDe(e)
            }
          case 'perfil':
            try {
              const pid = encodeURIComponent(String(c.pid))
              const [p, v, m] = await Promise.all([
                leSala<MiniProfile>(arcadeKey('profile', `&pid=${pid}`)),
                pede<{ visuais: Visual[] }>(`/api/cosmeticos?view=visuais&ids=${pid}`).catch(() => null),
                pede<MeusCosmeticos>('/api/cosmeticos').catch(() => null),
              ])
              const usa = v?.visuais.find((x) => x.id === p.id)
              const pecas = usa ? ([['Emblema', usa.emb], ['Moldura', usa.mini], ['Balão', usa.bal], ['Nome', usa.ef], ['Borda', usa.borda]] as const) : []
              const vitrine = pecas.flatMap(([rotulo, k]) => {
                const x = k ? m?.catalogo.find((y) => y.key === k) : null
                return x ? [{ rotulo, nome: x.name, arte: x.imagem ? urlImagem(x.imagem, 96) : null }] : []
              })
              return { ok: true, d: { ...p, foto: p.avatarVersion ? `/api/arcade?view=avatar&pid=${p.id}&v=${p.avatarVersion}` : null, vitrine } }
            } catch (e) {
              return erroDe(e)
            }
          case 'inscrever': {
            const vai = () => manda({ action: 'register', eventId: c.id })
            try {
              await vai().catch((e: Error) => {
                if (e.name !== 'TypeError') throw e
                return vai()
              })
              return { ok: true, d: await estado() }
            } catch (e) {
              const d = await estado()
              return d?.d.events.some((x) => x.id === c.id && x.joined) ? { ok: true, d } : { ...erroDe(e), d }
            }
          }
          case 'apostar': {
            const min = Number(c.minutos) || 0
            const vai = () => manda({ action: 'bet', duelId: c.duelo, pick: c.em, amount: min, odds: Number(c.odd) || 0 })
            let repetiu = false
            try {
              const j = await vai().catch((e: Error) => {
                if (e.name !== 'TypeError') throw e
                repetiu = true
                return vai()
              })
              tempo(j.timeDeltaMs)
              const d = await estado()
              await respira()
              return { ok: true, odd: j.odds, d }
            } catch (e) {
              const d = await estado()
              // as respostas se perderam, mas a aposta está no livro: o Tempo já saiu
              const meu = repetiu ? d?.b.events.flatMap((x) => x.duels).find((x) => x.id === c.duelo)?.myBet : null
              if (!meu || meu.pick !== c.em || meu.amount !== min) return { ...erroDe(e), d }
              tempo(-min * 60_000)
              await respira()
              return { ok: true, odd: meu.odds, d }
            }
          }
          case 'resgatar': {
            const era = sala.current.premio
            const antes = saveRef.current.timerEndsAt
            const vai = () => manda({ action: 'claim' })
            let repetiu = false
            try {
              const j = await vai().catch((e: Error) => {
                if (e.name !== 'TypeError') throw e
                repetiu = true
                return vai()
              })
              tempo(j.timeDeltaMs)
              const d = await estado()
              await respira()
              return { ok: true, horas: j.reward?.hours ?? 0, d }
            } catch (e) {
              const d = await estado()
              await respira()
              const h = era?.reward?.hours ?? 0
              if (!repetiu || !era || !d || d.d.claim) return { ...erroDe(e), d }
              // o prêmio foi pago e só a resposta se perdeu
              if (saveRef.current.timerEndsAt - antes < h * 3_600_000) tempo(h * 3_600_000)
              await respira()
              return { ok: true, horas: h, d }
            }
          }
          case 'fila':
          case 'duelo':
            sala.current.pronta = null
            try {
              return daSala((await manda(c.action === 'fila' ? { action: 'queue', gameId: c.jogo } : { action: 'duel', eventId: c.id })) as RoomPoll)
            } catch (e) {
              return erroDe(e)
            }
          case 'espera':
            if (!sala.current.roomId) return { ok: false, erro: 'Sala não encontrada.' }
            try {
              return daSala((await manda({ action: 'room', roomId: sala.current.roomId }, 8000)) as RoomPoll)
            } catch (e) {
              return erroDe(e)
            }
          case 'largar':
            if (!sala.current.roomId) return { ok: true, st: 'cancelled' }
            try {
              return daSala((await manda({ action: 'leave', roomId: sala.current.roomId, soEspera: !c.todo }, 6000)) as RoomPoll)
            } catch (e) {
              return erroDe(e)
            }
          case 'treino':
            try {
              const s = (await manda({ action: 'tutorial', gameId: c.jogo, nivel: c.nivel })) as MatchStart
              markStartReceived(s)
              sala.current.pronta = s
              return { ok: true }
            } catch (e) {
              return erroDe(e)
            }
          case 'jogar': {
            const start = sala.current.pronta
            if (!start || partidaRef.current) return { ok: false, erro: 'A partida não está pronta.' }
            sala.current.pronta = null
            sala.current.roomId = null
            // o jogo entra já carregado, no lugar da cortina; se demorar demais, abre mesmo assim e mostra o que houver
            await Promise.race([Promise.all([trazPartida(), TRAZ_JOGO[start.gameId]?.()]).catch(() => {}), new Promise((ok) => window.setTimeout(ok, 12_000))])
            const f = await new Promise<FimDePartida>((fim) => {
              setPartida({ start, fim, fechou: c.fechou as (() => void) | undefined })
              ;(c.abriu as (() => void) | undefined)?.()
            })
            return { ok: true, ...f }
          }
          default:
            return { ok: false, erro: 'Ação desconhecida.' }
        }
      },
      boneco: async (ap: Boneco) => {
        const idem = crypto.randomUUID()
        const manda = () => comPrazo('/api/casa/mapa', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'boneco.salvar', boneco: ap, idem, genero: saveRef.current.profile.gender }) })
        try {
          const { r, j } = await manda().catch(manda)
          if (!r.ok || !j?.ok) return { ok: false, erro: j?.error ?? 'Não deu para gravar agora. Tente de novo.' }
          if (j.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: j.timeDeltaMs })
          return { ok: true, boneco: j.boneco as Boneco, espelhoUsado: !!j.espelhoUsado, minutos: Number(j.minutos) || 0 }
        } catch {
          return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** Paga o Tempo de um penteado ou acessório trancado. O número do pedido fica com a tela: repetir não cobra duas vezes. */
      peca: async (peca: string, idem: string) => {
        const manda = () => comPrazo('/api/casa/mapa', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'peca.desbloquear', peca, idem }) })
        try {
          const { r, j } = await manda().catch(manda)
          if (!r.ok || !j?.ok) return { ok: false, erro: j?.error ?? 'Não deu para desbloquear agora. Tente de novo.' }
          if (j.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: j.timeDeltaMs })
          return { ok: true, minutos: Number(j.minutos) || 0 }
        } catch {
          return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      /** Uma cena da história encenada na Casa: o servidor guarda o passo e as escolhas e entrega o que elas valem. */
      dialogo: async (c: { op: string; cena: string; id?: string; opcao?: number; passo?: number }) => {
        if (!CENAS_V3.has(c.cena)) return { ok: false, erro: 'Cena desconhecida.' }
        if (c.op === 'passo') return (await salvarPasso(c.cena, Number(c.passo) || 0)) ? { ok: true } : { ok: false, erro: '' }
        try {
          if (c.op === 'ler') {
            const e = await Promise.race([lerCena(c.cena), new Promise<never>((_, nao) => window.setTimeout(() => nao(new TypeError('demorou')), PEDIDO_MS))])
            return { ok: true, passo: e.progresso.passo, fim: e.progresso.fim, tempo: formatTempo(e.tempos['lembra:2'] ?? 60), escolhas: e.progresso.escolhas, efeitos: e.progresso.efeitos }
          }
          const campo = NO_DIALOGO[c.op]
          if (!campo) return { ok: false, erro: 'Ação desconhecida.' }
          const { r, j } = await comPrazo('/api/dialogo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: c.op, cena: c.cena, [campo]: c.id, opcao: c.opcao }) })
          if (!r.ok || !j?.ok) return { ok: false, erro: j?.error ?? 'A cena não respondeu. Tente de novo.' }
          const e = j as EfeitoAplicado
          if (e.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: e.timeDeltaMs })
          for (const npcId of e.contatos) dispatch({ type: 'ADD_CONTACT', npcId })
          if (e.aplicados.some((x) => x.tipo === 'flag')) window.dispatchEvent(new Event('devo:acesso'))
          if (c.op === 'concluir') await agora.current.recarregaCenas()
          await new Promise((ok) => window.setTimeout(ok, 60))
          return { ok: true, opcao: e.opcao, ms: e.timeDeltaMs || 0, ganhou: e.aplicados.some((x) => x.tipo === 'tempo' && x.minutos > 0) }
        } catch (e) {
          return { ok: false, erro: e instanceof Error && e.name !== 'TypeError' ? e.message : 'Sem resposta do servidor. Confira a conexão.' }
        }
      },
      ...conversas,
      /** A apresentação do Poço, com as falas de sempre (public/v3/telas/neblina.js). */
      neblina: () => NEBLINA,
      /** A chamada que chega por cima do Sistema: o texto da cena, abrir pelo pedido de uma tela e fechar. */
      roteiro: (id: string) => (CHAMADAS.has(id) ? getCena(id) : null),
      chama: (id: string, rever = false) => CHAMADAS.has(id) && agora.current.cenas.carregado && agora.current.cenas.abrir(id, { seNaoVista: !rever }),
      fimChamada: (fim: boolean) => agora.current.cenas.encerrar(!!fim),
      viu: (k: string) => {
        const id = PARA_JOGO[k] ?? k
        agora.current.marcaVisto(id, agora.current.travaDe(id))
      },
      galo: () => agora.current.narrativa.galoDisponivel && entra('sala', true),
      sair: () => agora.current.sair(),
      checkin: async (alvo: Alvo) => {
        try {
          const r = await Promise.race([agora.current.checkin(alvo), new Promise<never>((_, nao) => window.setTimeout(() => nao(new TypeError('demorou')), CHECKIN_MS))])
          // dá tempo de a página receber o ciclo novo antes de o quadro ler
          await new Promise((ok) => window.setTimeout(ok, 60))
          const id = r.ok ? r.aplicado.cartaId : null
          if (!id) return r
          const c = getCard(id)
          return { ...r, carta: { id, nome: c.name, efeito: c.effect, arte: arteDaCarta(id)?.src ?? null } }
        } catch (e) {
          return { ok: false, erro: e instanceof Error && e.name !== 'TypeError' ? e.message : 'O Calendário não respondeu. Tente de novo.' }
        }
      },
      /** true = o servidor respondeu. */
      recarrega: async (q: string) => {
        try {
          if (q === 'votos') return !!(await agora.current.recarregaVotos())
          return q === 'calendario' ? !!(await agora.current.recarregaCal()) : true
        } catch {
          return false
        }
      },
      pronto: () => setPronto(true),
      titulo: (t: string) => {
        document.title = t
      },
      cerimoniou: (ids: string[]) => {
        if (ids.includes('jogos')) dispatch({ type: 'ARCADE_REVEAL_DONE' })
        if (ids.includes('torres')) setCaiu(false)
        if (ids.some((id) => id !== 'jogos')) agora.current.narrativa.fimCerimonia()
      },
      limpaAvisos: () => dispatch({ type: 'CLEAR_NOTIFICATIONS' }),
      som: (on: boolean) => {
        setMuted(!on)
        try {
          localStorage.setItem(SOM, on ? '1' : '0')
        } catch {}
      },
      // a trilha do Começar: uma vez, do início, no gesto de quem abre o Sistema
      ambiente: (v: AmbientePreferencia) => {
        setAmbientePreferencia(v, false)
        setAmbiente(v)
      },
      ambienteEntra: () => ambienteEntra(),
      instala: () => promptInstall(),
      notificacoes: () => requestNotifications(),
      testa: () => sendTestPush(),
    }),
    [dispatch, conversas, entra, leCartas],
  )
  useEffect(() => {
    const w = window as Window & { DEVO_PONTE?: typeof ponte }
    w.DEVO_PONTE = ponte
    return () => {
      delete w.DEVO_PONTE
    }
  }, [ponte])

  /* ---- tempo real: o que mudou no servidor chega em segundos (components/v3/tempo-real.ts) ---- */
  const recarregaAnuncios = anuncios.mutate
  useSinais((mudou) => {
    if (semSessao) return
    const a = agora.current
    const tem = (...k: string[]) => k.some((x) => mudou.has(x))
    if (tem('votos')) void a.recarregaVotos()
    if (tem('calendario')) void a.recarregaCal()
    if (tem('calendario', 'config')) void recarregaAnuncios()
    if (tem('eu', 'sac', 'config')) void a.recarregaEu().catch(() => undefined)
    if (tem('tempo')) window.dispatchEvent(new Event(RESGATAR))
    // o que é meu e fui eu que mudei agora há pouco: a tela já mostrou, e refazê-la cortaria a animação
    const detail = [...mudou].filter((k) => k !== 'eu' || Date.now() - fezEm > 6000)
    if (detail.length) for (const q of [quadro, quadroLugar]) {
      const doc = q.current?.contentDocument
      const w = q.current?.contentWindow as (Window & { CustomEvent: typeof CustomEvent }) | null | undefined
      if (doc && w) doc.dispatchEvent(new w.CustomEvent('sinal', { detail }))
    }
  })

  /* ---- a equipe respondeu no Atendimento: um aviso por resposta nova, também se a página recarregar ---- */
  const sac = eu?.sac
  useEffect(() => {
    if (sac === undefined) return
    let antes = 0
    try {
      antes = Number(localStorage.getItem('devo-v3-sac')) || 0
      localStorage.setItem('devo-v3-sac', String(sac))
    } catch {}
    if (sac > antes) notify({ appId: 'ajustes', title: 'Atendimento', body: 'A equipe respondeu ao seu pedido.' })
  }, [sac, notify])

  /* ---- O Retorno à Catedral: quando ela reabre, chega uma correspondência. Pergunta uma vez por visita, e só a quem tem a Casa ---- */
  const contaId = eu?.id
  const temCasa = !travaDe('casa')
  const [fugiu, setFugiu] = useState(0)
  useEffect(() => {
    if (!contaId || !temCasa) return
    const ch = `devo-v3-retorno:${contaId}`
    let t = 0
    let vivo = true
    const pergunta = async () => {
      try {
        if (localStorage.getItem(ch)) return
      } catch {}
      const j = await fetch('/api/catedral?retorno').then((r) => (r.ok ? r.json() : null)).catch(() => null)
      const r = j?.retorno as RetornoEstado | undefined
      if (!vivo || !r) return
      if (r.fase === 'fechada') t = window.setTimeout(pergunta, Math.min(r.abreMs + 1500, 2 ** 31 - 1))
      else if (r.fase === 'carta' || r.fase === 'fim') {
        try {
          localStorage.setItem(ch, '1')
        } catch {}
        if (r.fase === 'fim' || r.avisado) return
        notify({ appId: 'casa', title: 'Catedral', body: 'A Catedral já está disponível. Uma correspondência acaba de chegar.' })
        void fetch('/api/catedral', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'retorno', passo: 'avisado' }) }).catch(() => undefined)
      }
    }
    t = window.setTimeout(pergunta, 4000)
    return () => {
      vivo = false
      window.clearTimeout(t)
    }
  }, [contaId, fugiu, temCasa, notify])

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

  /* ---- a sessão venceu: um aviso só, por cima de tudo; a capa devolve à mesma tela (sessionStorage 'devo-v3-tela') ---- */
  const [fora, setFora] = useState(semSessao)
  useEffect(() => {
    const f = () => setFora(true)
    aoPerderSessao.add(f)
    if (semSessao) f()
    return () => void aoPerderSessao.delete(f)
  }, [])
  useEffect(() => {
    if (!fora) return
    stopAmbient()
  }, [fora])
  const entrarDeNovo = useCallback(() => window.location.assign('/'), [])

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

  // a página recarregou por causa de uma versão nova (public/v3/ponte.js): volta ao cômodo em que se ia entrar
  useEffect(() => {
    if (!pronto) return
    try {
      const volta = sessionStorage.getItem('devo-v3-volta')
      sessionStorage.removeItem('devo-v3-volta')
      if (volta) entra(volta)
    } catch {}
  }, [pronto, entra])

  // o que está atrás para de se mexer (também quando a cena abriu antes de o quadro ficar de pé)
  useEffect(() => {
    if (pronto) quadro.current?.contentDocument?.documentElement.classList.toggle('coberto', coberto)
  }, [pronto, coberto])

  /* ---- a espera: some com o Sistema de pé; se ele não vier, oferece uma saída ---- */
  const [demora, setDemora] = useState(false)
  const [claro, setClaro] = useState<boolean | null>(tema === 'aparelho' ? null : tema !== 'escuro')
  useLayoutEffect(() => {
    let t: string | null = tema
    try {
      if (t == null || localStorage.getItem('devo-sis-tema-falta')) t = localStorage.getItem('devo-sis-tema') ?? t
    } catch {}
    setClaro(t === 'aparelho' ? !matchMedia('(prefers-color-scheme: dark)').matches : t !== 'escuro')
  }, [tema])
  useEffect(() => {
    if (pronto) return
    const t = window.setTimeout(() => setDemora(true), ESPERA_MS)
    return () => window.clearTimeout(t)
  }, [pronto])
  const temaEspera = claro === null ? 'aparelho' : claro ? 'claro' : 'escuro'
  // pronto: a íris abre. Com o "Começar" atrás, os anéis daqui entregam o lugar aos dele, na mesma volta
  const [abertura, setAbertura] = useState<FaseEspera | null>('abre')
  const espera = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!pronto) return
    const q = quadro.current
    const caixa = espera.current
    // o teclado estava num botão da espera (a falha): passa para o Sistema, que abriu
    if (caixa?.contains(document.activeElement)) q?.contentWindow?.focus()
    const deles = q?.contentDocument?.querySelectorAll('.t-inicio .intro [data-giro]')
    // cada página tem o seu relógio: acerta a volta quando os dois giros já andam
    const acerto = performance.timeOrigin - (q?.contentWindow?.performance.timeOrigin ?? 0)
    caixa?.querySelectorAll('[data-giro]').forEach((m, i) => {
      const [a] = m.getAnimations?.() ?? []
      const [b] = deles?.[i]?.getAnimations?.() ?? []
      if (a && b) void Promise.all([a.ready, b.ready]).then(() => (b.startTime = Number(a.startTime) + acerto)).catch(() => {})
    })
    // a íris abre de onde estava, sem fechar antes
    caixa?.querySelectorAll<HTMLElement>('.es-i picture, .es-m').forEach((e) => (e.style.transform = getComputedStyle(e).transform))
    setAbertura(caixa?.dataset.fase === 'parou' ? 'some' : deles?.length ? 'abriu' : 'solto')
    const acaba = () => setAbertura(null)
    const t = window.setTimeout(acaba, 860)
    // tocou em "Começar" com a íris ainda abrindo: o mostrador daqui sai da frente na hora
    const botao = q?.contentDocument?.querySelector('#comecar')
    botao?.addEventListener('click', acaba)
    return () => {
      window.clearTimeout(t)
      botao?.removeEventListener('click', acaba)
    }
  }, [pronto])
  useEffect(() => {
    if (!pronto) return
    // os atalhos do Sistema valem desde a entrada, sem precisar clicar nele antes
    if (document.activeElement === document.body) quadro.current?.contentWindow?.focus()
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
      <div className="v3-palco" inert={coberto || fora}>
        {entrou && src && <iframe ref={quadro} src={src} title="Sistema DEVO" style={k > 1 ? { zoom: k } : undefined} />}
        {abertura && (
          <Espera ref={espera} tema={temaEspera} z={k} fase={abertura === 'abre' && demora ? 'parou' : abertura} texto={demora ? 'O Sistema não respondeu.' : 'Abrindo o Sistema…'}>
            {demora && abertura === 'abre' && (
              <div>
                <button type="button" onClick={() => window.location.reload()}>
                  Tentar de novo
                </button>
                <button type="button" onClick={sair}>
                  Tela inicial
                </button>
              </div>
            )}
          </Espera>
        )}
      </div>
      {lugar && (
        <div className="v3-lugar" inert={sobreLugar}>
          <iframe key={lugar.n} ref={quadroLugar} src={lugar.src} title={lugar.nome} />
          {lugar.estado !== 'pronto' && (
            <Espera menor tema={temaEspera} fase={lugar.estado === 'abre' ? 'abre' : 'parou'} texto={lugar.estado === 'abre' ? `Abrindo ${lugar.nome.toLowerCase().replace(/ c/, ' C')}…` : lugar.estado}>
              {lugar.estado === 'abre' && (
                <div className="v3-tarde">
                  <button type="button" onClick={() => saiLugar()}>
                    Voltar
                  </button>
                </div>
              )}
              {lugar.estado !== 'abre' && (
                <div>
                  <button type="button" onClick={() => setLugar((l) => l && { ...l, n: l.n + 1, estado: 'abre' })}>
                    Tentar de novo
                  </button>
                  <button type="button" onClick={() => saiLugar()}>
                    Voltar
                  </button>
                </div>
              )}
            </Espera>
          )}
        </div>
      )}
      {cima && (
        <div className="v3-cima">
          <NaoAbriu key={cima} onFechar={() => fecha()}>
            <V2TelaUnica id={cima} onFechar={() => fecha()} onAbre={abre} onExit={sair} />
          </NaoAbriu>
        </div>
      )}
      {partida && (
        <div className="v3-partida" ref={caixaPartida} role="region" aria-label={`Partida de ${GAMES[partida.start.gameId].name}`} tabIndex={-1}>
          <NaoAbriu key={partida.start.matchId} onFechar={() => acabaPartida({ tipo: 'falha' })}>
            <V3Partida start={partida.start} settings={sala.current.settings} onTempo={(ms) => dispatch({ type: 'ADD_TIME', ms })} onFim={acabaPartida} />
          </NaoAbriu>
        </div>
      )}
      <CenasGatilho />
      {fora && (
        <div className="v3-cima" style={{ zIndex: 70 }}>
          <Espera menor fase="parou" role="alertdialog" aria-label="Sessão encerrada" aria-describedby="v3-sem-sessao" texto={<span id="v3-sem-sessao">Sua sessão acabou. Entre de novo para continuar.</span>}>
            <div>
              <button type="button" autoFocus onClick={entrarDeNovo}>
                Entrar de novo
              </button>
            </div>
          </Espera>
        </div>
      )}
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
      <Espera menor fase="parou" role="alertdialog" aria-label="Esta tela não abriu" onKeyDown={(e) => e.key === 'Escape' && this.props.onFechar()} texto="Esta tela não abriu.">
        <div>
          <button type="button" autoFocus onClick={() => window.location.reload()}>
            Tentar de novo
          </button>
          <button type="button" onClick={this.props.onFechar}>
            Fechar
          </button>
        </div>
      </Espera>
    )
  }
}

/** A carta mais rara que o jogador tem (a primeira que ganhou, no empate). */
function cartaAlta(ids: string[]) {
  const id = ids.reduce<string | null>((m, x) => (!m || RARITY_META[getCard(x).rarity].order > RARITY_META[getCard(m).rarity].order ? x : m), null)
  return id ? { id, nome: getCard(id).name, arte: arteDaCarta(id)?.src ?? null } : null
}

function avisoDe(n: NotificationItem): Aviso {
  return { id: n.id, app: n.appId, titulo: n.title, corpo: n.body, tom: n.tone, em: n.createdAt, visita: n.title === AVISO_GALO_TITULO }
}

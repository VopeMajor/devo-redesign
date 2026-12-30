import { getCurrentPlayer } from '@/app/actions/player'
import { MAX_SAVE_BYTES, sanitizeSave } from '@/lib/devo/save'
import { gravaSave } from '@/lib/devo/save-server'

export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false }, { status: 401 })
  // o progresso é de outra conta (a pessoa trocou de conta em outra aba): não grava na desta sessão
  const de = req.headers.get('x-devo-conta')
  if (de && de !== player.id) return Response.json({ ok: false, code: 'outra_conta' }, { status: 409 })

  const text = await req.text()
  if (text.length > MAX_SAVE_BYTES) return Response.json({ ok: false }, { status: 413 })

  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return Response.json({ ok: false }, { status: 400 })
  }
  const data = sanitizeSave(raw)
  if (!data) return Response.json({ ok: false }, { status: 400 })
  await gravaSave(player.id, data)
  return Response.json({ ok: true })
}

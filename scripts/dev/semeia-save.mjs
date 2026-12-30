// O /api/save não aceita Tempo nem cartas do aparelho (lib/devo/save-server.ts): os testes que precisam de um jogador já com
// horas e cartas gravam o save pela rota e põem o resto direto no banco. `s` = sessão com `post` e `id`; `db` = pg.Pool.
export async function semeia(db, s, body) {
  const r = await s.post('/api/save', body)
  await db.query("UPDATE player_saves SET data = data || jsonb_build_object('timerEndsAt', $2::bigint, 'inventory', $3::jsonb) WHERE player_id = $1", [s.id, Math.round(body.timerEndsAt), JSON.stringify(body.inventory ?? [])])
  return r
}

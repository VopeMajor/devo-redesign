-- Catedral de Damasco: orar no altar (regras aprovadas pelo dono em 23/12). Uma prece por jogador por dia de Brasília
-- (vira à meia-noite), 40% atendida. Atendida: +1h de Tempo (saude), 2 Dracmas Comuns (estab) ou 1 Essência de um dos
-- três NPCs mais próximos (rel). O sorteio e o limite são do servidor (lib/devo/catedral-server.ts).
-- Depende de scripts/fundacao-migration.sql (players) e de scripts/catedral-migration.sql.
-- Idempotente: rodar duas vezes não quebra nem duplica.
CREATE TABLE IF NOT EXISTS catedral_preces (
  id bigserial PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  dia date NOT NULL,
  prece text NOT NULL CHECK (prece IN ('saude', 'estab', 'rel')),
  atendida boolean NOT NULL,
  -- o que foi entregue: {"minutos": 60} ou {"item": "dracma_comum", "quantidade": 2}; vazio quando ninguém respondeu
  ganho jsonb NOT NULL DEFAULT '{}'::jsonb,
  forcado boolean NOT NULL DEFAULT false,
  em timestamptz NOT NULL DEFAULT now(),
  idem_key text NOT NULL UNIQUE,
  UNIQUE (player_id, dia)
);

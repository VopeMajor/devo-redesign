-- Moderação de contas (notas do Rup, item 2): advertência, suspensão e banimento, com motivo que a pessoa vê e nota só da equipe.
-- Idempotente: pode rodar de novo sem perder nada. Depende de fundacao.

CREATE TABLE IF NOT EXISTS conta_medidas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  tipo text NOT NULL CHECK (tipo IN ('adv', 'susp', 'ban')),
  -- dia do retorno (horário de Brasília); vazio = até alguém encerrar. A advertência não tem data.
  ate date,
  motivo text NOT NULL,
  nota text,
  aplicada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  aplicada_em timestamptz NOT NULL DEFAULT now(),
  lida_em timestamptz,
  encerrada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  encerrada_em timestamptz,
  tempo_em timestamptz,
  CONSTRAINT conta_medidas_adv_chk CHECK (tipo <> 'adv' OR ate IS NULL)
);
-- quando o Tempo que correu durante a suspensão foi devolvido (dono, 25/12/2026: o Tempo para enquanto a pessoa está fora)
ALTER TABLE conta_medidas ADD COLUMN IF NOT EXISTS tempo_em timestamptz;
CREATE INDEX IF NOT EXISTS conta_medidas_pessoa_idx ON conta_medidas (player_id, aplicada_em DESC);

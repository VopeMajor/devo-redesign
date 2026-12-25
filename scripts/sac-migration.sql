-- Atendimento (SAC): a pessoa fala com a equipe (dúvida, problema, denúncia, sugestão) e a equipe responde pela Mesa.
-- Idempotente: pode rodar de novo sem perder nada. Depende de fundacao.

CREATE TABLE IF NOT EXISTS sac_chamados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  tipo text NOT NULL CHECK (tipo IN ('duvida', 'problema', 'denuncia', 'sugestao')),
  assunto text NOT NULL,
  criado_em timestamptz NOT NULL DEFAULT now(),
  -- a última fala da pessoa e a última da equipe: dizem de quem é a vez
  fala_em timestamptz NOT NULL DEFAULT now(),
  resposta_em timestamptz,
  -- até quando a pessoa leu as respostas
  lido_em timestamptz,
  encerrado_em timestamptz,
  encerrado_por uuid REFERENCES players(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS sac_chamados_pessoa_idx ON sac_chamados (player_id, criado_em DESC);
CREATE INDEX IF NOT EXISTS sac_chamados_abertos_idx ON sac_chamados (fala_em) WHERE encerrado_em IS NULL;

CREATE TABLE IF NOT EXISTS sac_mensagens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chamado_id uuid NOT NULL REFERENCES sac_chamados(id) ON DELETE CASCADE,
  autor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  da_equipe boolean NOT NULL DEFAULT false,
  texto text NOT NULL,
  em timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- número do envio: o mesmo pedido repetido não vira duas mensagens
  idem text NOT NULL
);
CREATE INDEX IF NOT EXISTS sac_mensagens_chamado_idx ON sac_mensagens (chamado_id, em);
CREATE UNIQUE INDEX IF NOT EXISTS sac_mensagens_idem_idx ON sac_mensagens (autor_id, idem);

-- A foto anexada (uma por mensagem), reduzida no aparelho para JPEG de até 400 KB. Tabela à parte: a conversa não carrega o arquivo.
CREATE TABLE IF NOT EXISTS sac_fotos (
  mensagem_id uuid PRIMARY KEY REFERENCES sac_mensagens(id) ON DELETE CASCADE,
  dados bytea NOT NULL CHECK (octet_length(dados) <= 400000)
);

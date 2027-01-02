-- A imagem da Bio no mini perfil (dono, 02/01/2027): um PNG da pessoa, com fundo transparente se quiser. Uma por pessoa.
-- Idempotente: pode rodar de novo sem perder nada. Depende de perfil.

-- Reduzida no aparelho para PNG ou WebP de até 400 KB. O id muda com a imagem.
CREATE TABLE IF NOT EXISTS perfil_imagens (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  dados bytea NOT NULL CHECK (octet_length(dados) <= 400000),
  em timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS perfil_imagens_id_uidx ON perfil_imagens (id);

-- O mini perfil (dono, 28/12/2026): tudo é de graça, menos o banner, que abre com 10 vitórias em Deadly Vote
-- ou quando o Owner ou um Anfitrião concede. Idempotente: pode rodar de novo sem perder nada. Depende de fundacao.

-- O cartão de cada pessoa: peças em uso, cores, textos e o que mostrar (validado em lib/devo/perfil.ts).
CREATE TABLE IF NOT EXISTS perfil_cartoes (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  dados jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- banner concedido pela equipe, antes das 10 vitórias
  banner_por uuid REFERENCES players(id) ON DELETE SET NULL,
  banner_em timestamptz,
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT perfil_cartoes_tamanho_chk CHECK (octet_length(dados::text) <= 8000)
);

-- A imagem enviada para o banner (uma por pessoa), reduzida no aparelho para JPEG de até 400 KB. O id muda com a imagem.
CREATE TABLE IF NOT EXISTS perfil_banners (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  dados bytea NOT NULL CHECK (octet_length(dados) <= 400000),
  em timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS perfil_banners_id_uidx ON perfil_banners (id);

-- O banner como recompensa da Mesa: quem ganha o item pode usar o banner.
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta)
VALUES ('cosmetico:perfil-banner', 'cosmetico', 'Banner do mini perfil', 'Libera o banner do mini perfil. Escolha a imagem no Perfil, em Coleção.', 'raro', false, '{"categoria":"perfil","origem":"evento"}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- DEVO — banco novo de produção (gerado; NÃO editar à mão).
-- Gerado por scripts/dev/gerar-banco-novo.sh a partir de todas as migrações, em ordem, sem dados de teste.
-- Para gerar de novo: bash scripts/dev/gerar-banco-novo.sh
-- Aplicar num banco vazio: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/devo-banco-novo.sql
-- Idempotente: rodar duas vezes não quebra.
-- Depois de criar o banco, gere o primeiro convite de Owner, por exemplo:
--   INSERT INTO invite_codes (code, role, note) VALUES ('DEVO-XXXX-XXXX', 'owner', 'primeiro owner');

-- =============================================================================================
-- scripts/dev/00-base.sql
-- =============================================================================================
-- Tabelas-base que no Neon foram criadas pelo Drizzle (lib/db/schema.ts).
-- gen_random_uuid() já é nativo no Postgres 13+.
CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT 'player',
  avatar text,
  avatar_updated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS players_name_lower_idx ON players (lower(name));
CREATE TABLE IF NOT EXISTS player_saves (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_pulse_at timestamptz
);
CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint text PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS push_config (id integer PRIMARY KEY, public_key text NOT NULL, private_key text NOT NULL);


-- =============================================================================================
-- scripts/deadly-votes-migration.sql
-- =============================================================================================
ALTER TABLE players ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'player';
ALTER TABLE players ADD COLUMN IF NOT EXISTS avatar text;
ALTER TABLE players ADD COLUMN IF NOT EXISTS avatar_updated_at timestamptz;

CREATE TABLE IF NOT EXISTS deadly_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number serial UNIQUE,
  title text NOT NULL,
  arc text,
  briefing text,
  status text NOT NULL DEFAULT 'convocado',
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  max_participants integer,
  created_by uuid REFERENCES players(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT deadly_votes_status_chk CHECK (status IN ('convocado', 'em-progresso', 'concluido', 'cancelado', 'falha'))
);

CREATE INDEX IF NOT EXISTS deadly_votes_starts_idx ON deadly_votes (starts_at DESC);

CREATE TABLE IF NOT EXISTS deadly_vote_entries (
  vote_id uuid NOT NULL REFERENCES deadly_votes(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  outcome text,
  note text,
  PRIMARY KEY (vote_id, player_id),
  CONSTRAINT deadly_vote_entries_outcome_chk CHECK (outcome IS NULL OR outcome IN ('sobreviveu', 'eliminado'))
);

CREATE INDEX IF NOT EXISTS deadly_vote_entries_player_idx ON deadly_vote_entries (player_id);


-- =============================================================================================
-- scripts/deadly-votes-group-migration.sql
-- =============================================================================================
-- Deadly Vote: link do grupo do WhatsApp (Direção 2 §4).
-- O Dealer/Anfitrião informa ou edita o link; o Record só entrega o link aos inscritos e só enquanto
-- o caso estiver "em-progresso" (lib/devo/record-server.ts). Rodar no Neon depois de deadly-votes-migration.sql.
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS whatsapp_url text;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'deadly_votes_whatsapp_chk') THEN
    ALTER TABLE deadly_votes
      ADD CONSTRAINT deadly_votes_whatsapp_chk CHECK (whatsapp_url IS NULL OR whatsapp_url ~ '^https://chat\.whatsapp\.com/[A-Za-z0-9]{10,40}$');
  END IF;
END $$;


-- =============================================================================================
-- scripts/auth-migration.sql
-- =============================================================================================
CREATE TABLE IF NOT EXISTS "user" ("id" text PRIMARY KEY, "name" text NOT NULL, "email" text NOT NULL UNIQUE, "emailVerified" boolean NOT NULL DEFAULT false, "image" text, "username" text UNIQUE, "displayUsername" text, "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS "session" ("id" text PRIMARY KEY, "expiresAt" timestamptz NOT NULL, "token" text NOT NULL UNIQUE, "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(), "ipAddress" text, "userAgent" text, "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE);
CREATE INDEX IF NOT EXISTS session_user_idx ON "session" ("userId");
CREATE TABLE IF NOT EXISTS "account" ("id" text PRIMARY KEY, "accountId" text NOT NULL, "providerId" text NOT NULL, "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, "scope" text, "password" text, "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS account_user_idx ON "account" ("userId");
CREATE TABLE IF NOT EXISTS "verification" ("id" text PRIMARY KEY, "identifier" text NOT NULL, "value" text NOT NULL, "expiresAt" timestamptz NOT NULL, "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS verification_identifier_idx ON "verification" ("identifier");
ALTER TABLE players ADD COLUMN IF NOT EXISTS user_id text UNIQUE;
CREATE TABLE IF NOT EXISTS invite_codes (code text PRIMARY KEY, role text NOT NULL DEFAULT 'player', note text, created_by uuid, created_at timestamptz NOT NULL DEFAULT now(), used_at timestamptz, used_by_user text);


-- =============================================================================================
-- scripts/arcade-migration.sql
-- =============================================================================================
CREATE TABLE IF NOT EXISTS arcade_schedule (
  id serial PRIMARY KEY,
  weekday integer NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  game_id text NOT NULL,
  label text,
  start_time text NOT NULL DEFAULT '20:00',
  duration_min integer NOT NULL DEFAULT 60,
  registration_close_min integer NOT NULL DEFAULT 30,
  max_players integer NOT NULL DEFAULT 8,
  reward jsonb NOT NULL DEFAULT '{}'::jsonb,
  rules text,
  active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS arcade_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number serial,
  schedule_id integer REFERENCES arcade_schedule(id) ON DELETE SET NULL,
  game_id text NOT NULL,
  label text,
  starts_at timestamptz NOT NULL,
  registration_opens_at timestamptz NOT NULL,
  registration_closes_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  max_players integer NOT NULL,
  reward jsonb NOT NULL DEFAULT '{}'::jsonb,
  rules text,
  cancelled boolean NOT NULL DEFAULT false,
  locked_at timestamptz,
  resolved_at timestamptz,
  UNIQUE (schedule_id, starts_at)
);

CREATE TABLE IF NOT EXISTS arcade_entries (
  event_id uuid NOT NULL REFERENCES arcade_events(id) ON DELETE CASCADE,
  name text NOT NULL,
  player_id uuid REFERENCES players(id) ON DELETE CASCADE,
  is_bot boolean NOT NULL DEFAULT false,
  rating integer NOT NULL DEFAULT 1000,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, name)
);

CREATE TABLE IF NOT EXISTS arcade_duels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES arcade_events(id) ON DELETE CASCADE,
  slot integer NOT NULL,
  a_name text NOT NULL,
  b_name text NOT NULL,
  a_rating integer NOT NULL,
  b_rating integer NOT NULL,
  winner_name text,
  resolved_at timestamptz,
  UNIQUE (event_id, slot)
);

CREATE TABLE IF NOT EXISTS arcade_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  game_id text NOT NULL,
  mode text NOT NULL,
  duel_id uuid REFERENCES arcade_duels(id) ON DELETE SET NULL,
  opponent_name text NOT NULL,
  opponent_rating integer NOT NULL,
  seed integer NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  result text,
  score integer,
  stats jsonb
);
CREATE INDEX IF NOT EXISTS arcade_matches_player_idx ON arcade_matches (player_id, started_at DESC);

CREATE TABLE IF NOT EXISTS arcade_profiles (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  chips integer NOT NULL DEFAULT 1000,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS arcade_week_scores (
  week_start date NOT NULL,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  score integer NOT NULL DEFAULT 0,
  wins integer NOT NULL DEFAULT 0,
  games integer NOT NULL DEFAULT 0,
  PRIMARY KEY (week_start, player_id)
);

CREATE TABLE IF NOT EXISTS arcade_bets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  duel_id uuid NOT NULL REFERENCES arcade_duels(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  pick_name text NOT NULL,
  amount integer NOT NULL CHECK (amount > 0),
  odds numeric(6,2) NOT NULL,
  status text NOT NULL DEFAULT 'open',
  payout integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (duel_id, player_id)
);

CREATE TABLE IF NOT EXISTS arcade_chat (
  id bigserial PRIMARY KEY,
  channel text NOT NULL,
  author text NOT NULL,
  player_id uuid REFERENCES players(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS arcade_chat_channel_idx ON arcade_chat (channel, created_at DESC);

CREATE TABLE IF NOT EXISTS arcade_claims (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  rank integer NOT NULL,
  reward jsonb NOT NULL,
  claimed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, week_start)
);

INSERT INTO arcade_schedule (weekday, game_id, label, start_time, duration_min, registration_close_min, max_players, reward, rules)
SELECT * FROM (VALUES
  (1, 'ink-run', NULL, '20:00', 60, 30, 8, '{"score":400,"chips":300}'::jsonb, NULL),
  (2, 'chess', NULL, '20:00', 60, 30, 8, '{"score":500,"chips":350}'::jsonb, NULL),
  (3, 'hot-bomb', NULL, '20:00', 60, 30, 8, '{"score":450,"chips":300}'::jsonb, NULL),
  (4, 'ink-run', NULL, '20:00', 60, 30, 8, '{"score":400,"chips":300}'::jsonb, NULL),
  (5, 'chess', NULL, '20:00', 60, 30, 8, '{"score":500,"chips":350}'::jsonb, NULL),
  (6, 'hot-bomb', NULL, '20:00', 60, 30, 8, '{"score":450,"chips":300}'::jsonb, NULL),
  (0, 'ink-run', 'Evento especial', '19:00', 90, 30, 12, '{"score":900,"chips":700}'::jsonb, 'Pontuação em dobro. Só um sobrevive ao topo.')
) AS v(weekday, game_id, label, start_time, duration_min, registration_close_min, max_players, reward, rules)
WHERE NOT EXISTS (SELECT 1 FROM arcade_schedule);
ALTER TABLE arcade_profiles ADD COLUMN IF NOT EXISTS time_pending_ms bigint NOT NULL DEFAULT 0;
ALTER TABLE arcade_profiles ADD COLUMN IF NOT EXISTS time_pending_ms BIGINT NOT NULL DEFAULT 0;


-- =============================================================================================
-- scripts/arcade-points-migration.sql
-- =============================================================================================
ALTER TABLE arcade_matches ADD COLUMN IF NOT EXISTS points integer NOT NULL DEFAULT 0;

UPDATE arcade_matches
SET points = CASE
  WHEN mode = 'evento' THEN score + CASE WHEN result = 'win' THEN 0 ELSE 50 END
  ELSE LEAST(250, ROUND(score * 0.2))::int + CASE result WHEN 'win' THEN 40 WHEN 'draw' THEN 20 ELSE 10 END
END
WHERE points = 0 AND finished_at IS NOT NULL AND mode <> 'treino';

CREATE INDEX IF NOT EXISTS arcade_matches_game_week_idx ON arcade_matches (game_id, finished_at) WHERE mode <> 'treino';


-- =============================================================================================
-- scripts/arcade-rooms-migration.sql
-- =============================================================================================
CREATE TABLE IF NOT EXISTS arcade_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id text NOT NULL,
  mode text NOT NULL DEFAULT 'casual',
  duel_id uuid UNIQUE,
  seed integer NOT NULL,
  status text NOT NULL DEFAULT 'waiting',
  a_id uuid NOT NULL,
  a_name text NOT NULL,
  a_rating integer NOT NULL DEFAULT 1000,
  a_seen timestamptz NOT NULL DEFAULT now(),
  a_live jsonb,
  b_id uuid,
  b_name text,
  b_rating integer,
  b_seen timestamptz,
  b_live jsonb,
  started_at timestamptz,
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  result jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS arcade_rooms_waiting_idx ON arcade_rooms (game_id, created_at) WHERE status = 'waiting';
CREATE INDEX IF NOT EXISTS arcade_rooms_a_idx ON arcade_rooms (a_id, status);
CREATE INDEX IF NOT EXISTS arcade_rooms_b_idx ON arcade_rooms (b_id, status);


-- =============================================================================================
-- scripts/test-accounts-migration.sql
-- =============================================================================================
-- Contas de teste: marca persistente que tira a conta de rankings, apostas/odds, prêmios e destaques.
-- Idempotente. Rodar uma vez no Neon (depois de auth-migration.sql) e no banco de teste do CI.
--
-- Como funciona:
--   * players.is_test        → a conta é de teste (fica fora de ranking geral e por jogo, apostas, prêmios e destaques).
--   * invite_codes.is_test   → quem se cadastra com esse convite já nasce como conta de teste.
--
-- Marcar uma conta existente como teste (pelo nome, sem diferenciar maiúsculas):
--   UPDATE players SET is_test = true WHERE lower(name) = lower('NomeDaConta');
-- Desmarcar:
--   UPDATE players SET is_test = false WHERE lower(name) = lower('NomeDaConta');
-- Criar um convite que gera conta de teste:
--   INSERT INTO invite_codes (code, role, note, is_test) VALUES ('DEVO-QA-0001', 'player', 'conta de teste', true);
-- Listar contas de teste:
--   SELECT id, name, role, created_at FROM players WHERE is_test ORDER BY created_at;

ALTER TABLE players ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;
ALTER TABLE invite_codes ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS players_is_test_idx ON players (id) WHERE is_test;

-- Contas que já usaram um convite marcado como teste herdam a marca.
UPDATE players p SET is_test = true
FROM invite_codes i
WHERE i.is_test AND i.used_by_user IS NOT NULL AND p.user_id::text = i.used_by_user AND NOT p.is_test;


-- =============================================================================================
-- scripts/character-name-migration.sql
-- =============================================================================================
-- Nome do personagem (DIRECAO-2 §5): como os NPCs chamam o jogador durante todo o jogo.
-- O login continua pelo nome da conta (players.name / user.username).
-- Rodar no Neon depois de auth-migration.sql. Idempotente.
ALTER TABLE players ADD COLUMN IF NOT EXISTS character_name text;

-- Contas antigas: o personagem começa com o mesmo nome da conta (pode ser trocado depois).
UPDATE players SET character_name = name WHERE character_name IS NULL;


-- =============================================================================================
-- scripts/fundacao-migration.sql
-- =============================================================================================
-- Fundação (DIRECAO-3 §3 e §1b): cargos, supervisor de Dealer, log administrativo, inventário genérico,
-- recompensas com aprovação, desbloqueios por jogador, Karma, cota de convites, entregas de cartas,
-- autorizações de staff e configuração editável pelo Owner.
--
-- Idempotente: pode rodar quantas vezes quiser. Rodar no Neon DEPOIS de todas as outras migrações
-- (precisa de players, invite_codes, deadly_votes, deadly_vote_entries e arcade_profiles).
-- Contrato para os outros agentes: docs/redesign/FUNDACAO.md.
--
-- Cargos (players.role / invite_codes.role):
--   'owner'     → acesso global. NUNCA aparece em payload público (perfil, ranking, chat, listas).
--   'anfitriao' → supervisão (pode ser público).
--   'dealer'    → operação; supervisor_id obrigatório (Anfitrião ou Owner).
--   'player'    → Jogador (o valor no banco continua 'player' por compatibilidade).
-- O antigo 'admin' vira 'owner'.

-- ---------------------------------------------------------------------------------------------
-- 0. Ator da transação: o servidor faz SELECT set_config('devo.actor', '<uuid>', true) no começo da
--    transação; os gatilhos de log leem daqui quem fez a alteração.
-- ---------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION devo_actor() RETURNS uuid
LANGUAGE plpgsql STABLE AS $$
DECLARE v text := current_setting('devo.actor', true);
BEGIN
  IF v IS NULL OR v !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN RETURN NULL; END IF;
  RETURN v::uuid;
END $$;

-- ---------------------------------------------------------------------------------------------
-- 1. Cargos
-- ---------------------------------------------------------------------------------------------
UPDATE players SET role = 'owner' WHERE role = 'admin';
UPDATE players SET role = 'player' WHERE role NOT IN ('owner', 'anfitriao', 'dealer', 'player');
UPDATE invite_codes SET role = 'owner' WHERE role = 'admin';
UPDATE invite_codes SET role = 'player' WHERE role NOT IN ('owner', 'anfitriao', 'dealer', 'player');

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'players_role_chk') THEN
    ALTER TABLE players ADD CONSTRAINT players_role_chk CHECK (role IN ('owner', 'anfitriao', 'dealer', 'player'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'invite_codes_role_chk') THEN
    ALTER TABLE invite_codes ADD CONSTRAINT invite_codes_role_chk CHECK (role IN ('owner', 'anfitriao', 'dealer', 'player'));
  END IF;
END $$;

ALTER TABLE players ADD COLUMN IF NOT EXISTS supervisor_id uuid REFERENCES players(id) ON DELETE RESTRICT;
ALTER TABLE players ADD COLUMN IF NOT EXISTS karma integer NOT NULL DEFAULT 0;
-- Convite de Dealer já nasce com o supervisor (o Anfitrião que gerou, ou o escolhido pelo Owner).
ALTER TABLE invite_codes ADD COLUMN IF NOT EXISTS supervisor_id uuid REFERENCES players(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS players_supervisor_idx ON players (supervisor_id) WHERE supervisor_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS players_role_idx ON players (role) WHERE role <> 'player';

-- Log administrativo único (cargos, transferências, concessões, overrides, karma manual, configuração).
CREATE TABLE IF NOT EXISTS admin_log (
  id bigserial PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  actor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_id uuid REFERENCES players(id) ON DELETE SET NULL,
  ref text,
  data jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS admin_log_target_idx ON admin_log (target_id, at DESC);
CREATE INDEX IF NOT EXISTS admin_log_action_idx ON admin_log (action, at DESC);

-- Histórico de supervisão: um período por (dealer, supervisor). Transferir fecha o período aberto e abre outro;
-- nada é apagado, então solicitações antigas continuam apontando para o supervisor original.
CREATE TABLE IF NOT EXISTS dealer_supervisions (
  id bigserial PRIMARY KEY,
  dealer_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  supervisor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  assigned_by uuid REFERENCES players(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS dealer_supervisions_open_idx ON dealer_supervisions (dealer_id) WHERE ended_at IS NULL;

-- Dealers antigos sem supervisor ficam sob o Owner mais antigo (o Owner transfere depois para um Anfitrião).
UPDATE players SET supervisor_id = (SELECT o.id FROM players o WHERE o.role = 'owner' ORDER BY o.created_at LIMIT 1)
 WHERE role = 'dealer' AND supervisor_id IS NULL;
INSERT INTO dealer_supervisions (dealer_id, supervisor_id)
SELECT p.id, p.supervisor_id FROM players p
 WHERE p.role = 'dealer' AND p.supervisor_id IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM dealer_supervisions s WHERE s.dealer_id = p.id AND s.ended_at IS NULL);

-- Regras de cargo validadas no banco (defesa em profundidade; o servidor já valida com can()).
CREATE OR REPLACE FUNCTION devo_players_cargo_chk() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.role IS NOT DISTINCT FROM OLD.role AND NEW.supervisor_id IS NOT DISTINCT FROM OLD.supervisor_id THEN
      RETURN NEW;
    END IF;
  END IF;
  IF NEW.role <> 'dealer' THEN
    NEW.supervisor_id := NULL;
  ELSE
    IF NEW.supervisor_id IS NULL THEN
      RAISE EXCEPTION 'DEALER_SEM_SUPERVISOR' USING ERRCODE = '23514';
    END IF;
    IF NEW.supervisor_id = NEW.id
       OR NOT EXISTS (SELECT 1 FROM players s WHERE s.id = NEW.supervisor_id AND s.role IN ('anfitriao', 'owner')) THEN
      RAISE EXCEPTION 'SUPERVISOR_INVALIDO' USING ERRCODE = '23514';
    END IF;
  END IF;
  IF TG_OP = 'UPDATE' THEN
    IF OLD.role IN ('anfitriao', 'owner') AND NEW.role NOT IN ('anfitriao', 'owner')
       AND EXISTS (SELECT 1 FROM players d WHERE d.supervisor_id = NEW.id AND d.role = 'dealer') THEN
      RAISE EXCEPTION 'SUPERVISOR_COM_DEALERS' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS players_cargo_chk ON players;
CREATE TRIGGER players_cargo_chk BEFORE INSERT OR UPDATE OF role, supervisor_id ON players
  FOR EACH ROW EXECUTE FUNCTION devo_players_cargo_chk();

CREATE OR REPLACE FUNCTION devo_players_cargo_log() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE changed_sup boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    changed_sup := NEW.supervisor_id IS NOT NULL;
  ELSE
    changed_sup := NEW.supervisor_id IS DISTINCT FROM OLD.supervisor_id;
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      INSERT INTO admin_log (actor_id, action, target_id, data)
      VALUES (devo_actor(), 'cargo.alterado', NEW.id, jsonb_build_object('de', OLD.role, 'para', NEW.role));
    END IF;
  END IF;
  IF changed_sup THEN
    UPDATE dealer_supervisions SET ended_at = now() WHERE dealer_id = NEW.id AND ended_at IS NULL;
    IF NEW.supervisor_id IS NOT NULL THEN
      INSERT INTO dealer_supervisions (dealer_id, supervisor_id, assigned_by) VALUES (NEW.id, NEW.supervisor_id, devo_actor());
    END IF;
    IF TG_OP = 'UPDATE' THEN
      INSERT INTO admin_log (actor_id, action, target_id, data)
      VALUES (devo_actor(), 'dealer.supervisor', NEW.id, jsonb_build_object('de', OLD.supervisor_id, 'para', NEW.supervisor_id));
    END IF;
  END IF;
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS players_cargo_log ON players;
CREATE TRIGGER players_cargo_log AFTER INSERT OR UPDATE OF role, supervisor_id ON players
  FOR EACH ROW EXECUTE FUNCTION devo_players_cargo_log();

-- Autorizações pontuais dadas pelo Owner (ex.: Anfitrião definir/distribuir recompensas semanais de uma semana).
CREATE TABLE IF NOT EXISTS staff_authorizations (
  id bigserial PRIMARY KEY,
  grantee_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  scope text NOT NULL,
  ref text,
  granted_by uuid REFERENCES players(id) ON DELETE SET NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  revoked_at timestamptz
);
CREATE INDEX IF NOT EXISTS staff_authorizations_grantee_idx ON staff_authorizations (grantee_id) WHERE revoked_at IS NULL;

-- ---------------------------------------------------------------------------------------------
-- 2. Configuração editável pelo Owner (valores provisórios marcados com provisional = true)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS devo_config (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  provisional boolean NOT NULL DEFAULT true,
  note text,
  updated_by uuid REFERENCES players(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- PROVISÓRIO (DIRECAO-3 §1b): pesos relativos por categoria de moeda até o dono definir os finais.
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('poco.probabilidades',
   '{"dracma_comum":   {"lixo": 70, "capsula": 8,  "fragmento": 8,  "essencia": 10, "cosmetico": 4},
     "dracma_incomum": {"lixo": 50, "capsula": 14, "fragmento": 14, "essencia": 14, "cosmetico": 8}}'::jsonb,
   true, 'PROVISÓRIO: pesos relativos (não porcentagem final). O dono define os valores finais.'),
  ('poco.giro_gratis_diario', '{"categoria": "dracma_comum", "quantidade": 1}'::jsonb, true, 'Giro grátis diário na categoria normal.'),
  ('convites.cota_inicial', '1'::jsonb, false, 'Cota de convites do Jogador ao criar a conta (não renova).')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 3. Inventário genérico (itens por tipo + quantidade)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS item_defs (
  key text PRIMARY KEY,
  kind text NOT NULL,
  name text NOT NULL,
  description text,
  rarity text NOT NULL DEFAULT 'comum',
  -- false = item único (cosmético, cápsula): no máximo 1 no inventário.
  stackable boolean NOT NULL DEFAULT true,
  -- Dados livres por tipo: torre/NPC da essência e da chave, categoria e asset do cosmético, texto da cápsula…
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT item_defs_key_chk CHECK (key ~ '^[a-z0-9_]+(:[a-z0-9_-]+)?$'),
  CONSTRAINT item_defs_kind_chk CHECK (kind IN ('moeda', 'essencia', 'chave', 'fragmento', 'capsula', 'cosmetico', 'convite', 'outro')),
  CONSTRAINT item_defs_rarity_chk CHECK (rarity IN ('comum', 'incomum', 'raro', 'epico', 'lendario', 'arcano'))
);

CREATE TABLE IF NOT EXISTS player_items (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item_key text NOT NULL REFERENCES item_defs(key) ON UPDATE CASCADE,
  quantity bigint NOT NULL DEFAULT 0,
  -- Como o jogador obteve o item pela primeira vez (ex.: 'poco', 'recompensa', 'deadly_vote').
  source text,
  first_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, item_key),
  CONSTRAINT player_items_qty_chk CHECK (quantity >= 0)
);
CREATE INDEX IF NOT EXISTS player_items_item_idx ON player_items (item_key);

-- Livro-razão de toda entrada e saída. idem_key torna a operação idempotente (mesma chave = mesma operação).
CREATE TABLE IF NOT EXISTS item_ledger (
  id bigserial PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item_key text NOT NULL REFERENCES item_defs(key) ON UPDATE CASCADE,
  delta bigint NOT NULL,
  balance bigint NOT NULL,
  reason text NOT NULL,
  ref text,
  actor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  idem_key text
);
CREATE UNIQUE INDEX IF NOT EXISTS item_ledger_idem_idx ON item_ledger (idem_key) WHERE idem_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS item_ledger_player_idx ON item_ledger (player_id, at DESC);

-- Concede itens. Retorna o saldo final. Com p_idem repetido, não concede de novo e devolve o saldo atual.
CREATE OR REPLACE FUNCTION devo_item_grant(p_player uuid, p_item text, p_qty bigint, p_reason text,
  p_ref text DEFAULT NULL, p_actor uuid DEFAULT NULL, p_idem text DEFAULT NULL) RETURNS bigint
LANGUAGE plpgsql AS $$
DECLARE
  v_stack boolean;
  v_prev bigint;
  v_bal bigint;
BEGIN
  IF p_qty IS NULL OR p_qty <= 0 OR p_qty > 1000000000 THEN RAISE EXCEPTION 'QUANTIDADE_INVALIDA'; END IF;
  SELECT stackable INTO v_stack FROM item_defs WHERE key = p_item;
  IF NOT FOUND THEN RAISE EXCEPTION 'ITEM_DESCONHECIDO: %', p_item; END IF;
  IF p_idem IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('devo-idem:' || p_idem));
    IF EXISTS (SELECT 1 FROM item_ledger WHERE idem_key = p_idem) THEN
      SELECT quantity INTO v_bal FROM player_items WHERE player_id = p_player AND item_key = p_item;
      RETURN coalesce(v_bal, 0);
    END IF;
  END IF;
  SELECT quantity INTO v_prev FROM player_items WHERE player_id = p_player AND item_key = p_item FOR UPDATE;
  INSERT INTO player_items (player_id, item_key, quantity, source)
  VALUES (p_player, p_item, CASE WHEN v_stack THEN p_qty ELSE 1 END, p_reason)
  ON CONFLICT (player_id, item_key) DO UPDATE
    SET quantity = CASE WHEN v_stack THEN player_items.quantity + p_qty ELSE 1 END,
        source = coalesce(player_items.source, EXCLUDED.source),
        updated_at = now()
  RETURNING quantity INTO v_bal;
  INSERT INTO item_ledger (player_id, item_key, delta, balance, reason, ref, actor_id, idem_key)
  VALUES (p_player, p_item, v_bal - coalesce(v_prev, 0), v_bal, p_reason, p_ref, p_actor, p_idem);
  RETURN v_bal;
END $$;

-- Consome itens. Nunca deixa negativo: sem saldo, levanta SALDO_INSUFICIENTE e nada muda.
CREATE OR REPLACE FUNCTION devo_item_consume(p_player uuid, p_item text, p_qty bigint, p_reason text,
  p_ref text DEFAULT NULL, p_actor uuid DEFAULT NULL, p_idem text DEFAULT NULL) RETURNS bigint
LANGUAGE plpgsql AS $$
DECLARE v_bal bigint;
BEGIN
  IF p_qty IS NULL OR p_qty <= 0 OR p_qty > 1000000000 THEN RAISE EXCEPTION 'QUANTIDADE_INVALIDA'; END IF;
  IF p_idem IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('devo-idem:' || p_idem));
    IF EXISTS (SELECT 1 FROM item_ledger WHERE idem_key = p_idem) THEN
      SELECT quantity INTO v_bal FROM player_items WHERE player_id = p_player AND item_key = p_item;
      RETURN coalesce(v_bal, 0);
    END IF;
  END IF;
  UPDATE player_items SET quantity = quantity - p_qty, updated_at = now()
   WHERE player_id = p_player AND item_key = p_item AND quantity >= p_qty
  RETURNING quantity INTO v_bal;
  IF NOT FOUND THEN RAISE EXCEPTION 'SALDO_INSUFICIENTE: %', p_item; END IF;
  INSERT INTO item_ledger (player_id, item_key, delta, balance, reason, ref, actor_id, idem_key)
  VALUES (p_player, p_item, -p_qty, v_bal, p_reason, p_ref, p_actor, p_idem);
  RETURN v_bal;
END $$;

-- Catálogo base (produção). Torres, cápsulas e cosméticos entram pelos agentes de cada sistema
-- seguindo as convenções de chave do FUNDACAO.md (essencia:<npc>, chave:<torre>, capsula:<id>, cosmetico:<id>).
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('dracma_comum', 'moeda', 'Dracma Comum', 'Moeda do sorteio base do Poço dos Milagres.', 'comum', true, '{"poco": true}'),
  ('dracma_incomum', 'moeda', 'Dracma Incomum', 'Moeda antiga entregue por uma figura encapuzada. Abre uma categoria especial do Poço.', 'incomum', true, '{"poco": true}'),
  ('dracma_rara', 'moeda', 'Dracma Rara', 'Moeda rara do Poço (provisória: categoria ainda não definida pelo dono).', 'raro', true, '{"poco": true, "provisorio": true}'),
  ('fragmento_arcano', 'fragmento', 'Fragmento de Arcano', 'Lasca de um Arcano. Usada na evolução de Estágio.', 'raro', true, '{}'),
  ('essencia:galo', 'essencia', 'Essência de Afinidade do Galo', 'Essência do Galo, Anfitrião do Arcano do Imperador. Abre andares das torres ligadas a ele.', 'incomum', true, '{"npc": "galo", "arcano": "imperador"}'),
  ('convite', 'convite', 'Código de convite', 'Cada unidade permite gerar um código de convite de Jogador.', 'comum', true, '{}')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 4. Cota de convites (item 'convite'): 1 por conta, uma única vez (idem 'cota-inicial:<id>').
-- ---------------------------------------------------------------------------------------------
DO $$
BEGIN
  PERFORM devo_item_grant(p.id, 'convite', 1, 'cota_inicial', NULL, NULL, 'cota-inicial:' || p.id)
     FROM players p
    WHERE p.role = 'player'
      AND NOT EXISTS (SELECT 1 FROM item_ledger l WHERE l.idem_key = 'cota-inicial:' || p.id);
END $$;

-- ---------------------------------------------------------------------------------------------
-- 5. Entregas de cartas (as cartas vivem no save do cliente; o servidor deixa aqui e o cliente resgata)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS card_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  card_id text NOT NULL,
  origin text NOT NULL,
  ref text,
  idem_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  claimed_at timestamptz
);
CREATE INDEX IF NOT EXISTS card_deliveries_pending_idx ON card_deliveries (player_id) WHERE claimed_at IS NULL;

-- ---------------------------------------------------------------------------------------------
-- 6. Desbloqueios por jogador + Karma
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS player_unlocks (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  flag text NOT NULL,
  -- 'deadly_vote' (tutorial vencido), 'owner' (override), 'narrativa', 'sistema'
  source text NOT NULL,
  ref text,
  actor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, flag),
  CONSTRAINT player_unlocks_flag_chk CHECK (flag ~ '^[a-z_]{2,40}$')
);

-- Owner e Anfitrião veem tudo liberado (DIRECAO-3 §1b); os demais dependem da flag.
CREATE OR REPLACE FUNCTION devo_tem_desbloqueio(p_player uuid, p_flag text) RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM players WHERE id = p_player AND role IN ('owner', 'anfitriao'))
      OR EXISTS (SELECT 1 FROM player_unlocks WHERE player_id = p_player AND flag = p_flag)
$$;

CREATE TABLE IF NOT EXISTS karma_log (
  id bigserial PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  delta integer NOT NULL,
  balance integer NOT NULL,
  reason text NOT NULL,
  ref text,
  actor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  idem_key text
);
CREATE UNIQUE INDEX IF NOT EXISTS karma_log_idem_idx ON karma_log (idem_key) WHERE idem_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS karma_log_player_idx ON karma_log (player_id, at DESC);

-- Ajusta o Karma (positivo = ordem, negativo = caos). Retorna o valor final. idem evita repetir a mesma escolha.
CREATE OR REPLACE FUNCTION devo_karma_ajustar(p_player uuid, p_delta integer, p_reason text,
  p_ref text DEFAULT NULL, p_actor uuid DEFAULT NULL, p_idem text DEFAULT NULL) RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE v_bal integer;
BEGIN
  IF p_delta IS NULL OR p_delta = 0 OR abs(p_delta) > 1000 THEN RAISE EXCEPTION 'KARMA_DELTA_INVALIDO'; END IF;
  IF p_idem IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('devo-karma:' || p_idem));
    IF EXISTS (SELECT 1 FROM karma_log WHERE idem_key = p_idem) THEN
      SELECT karma INTO v_bal FROM players WHERE id = p_player;
      RETURN v_bal;
    END IF;
  END IF;
  UPDATE players SET karma = karma + p_delta WHERE id = p_player RETURNING karma INTO v_bal;
  IF NOT FOUND THEN RAISE EXCEPTION 'JOGADOR_DESCONHECIDO'; END IF;
  INSERT INTO karma_log (player_id, delta, balance, reason, ref, actor_id, idem_key)
  VALUES (p_player, p_delta, v_bal, p_reason, p_ref, p_actor, p_idem);
  RETURN v_bal;
END $$;

-- ---------------------------------------------------------------------------------------------
-- 7. Deadly Vote tutorial: vencer (outcome 'sobreviveu' num voto 'concluido') concede as flags do voto.
-- ---------------------------------------------------------------------------------------------
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS is_tutorial boolean NOT NULL DEFAULT false;
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS unlocks text[] NOT NULL DEFAULT '{}';

-- Lista padrão de flags do tutorial (DIRECAO-3 §1). Editável por voto na coluna unlocks.
CREATE OR REPLACE FUNCTION devo_tutorial_flags() RETURNS text[]
LANGUAGE sql IMMUTABLE AS $$ SELECT ARRAY['salao_mascaras', 'poco', 'torres', 'diario', 'galo_casa']::text[] $$;

CREATE OR REPLACE FUNCTION devo_dv_tutorial_default() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.is_tutorial AND cardinality(NEW.unlocks) = 0 THEN NEW.unlocks := devo_tutorial_flags(); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS deadly_votes_tutorial_default ON deadly_votes;
CREATE TRIGGER deadly_votes_tutorial_default BEFORE INSERT OR UPDATE OF is_tutorial, unlocks ON deadly_votes
  FOR EACH ROW EXECUTE FUNCTION devo_dv_tutorial_default();

-- Aplica as flags de um voto concluído aos sobreviventes (todos, ou só p_player). Idempotente.
CREATE OR REPLACE FUNCTION devo_dv_desbloquear(p_vote uuid, p_player uuid DEFAULT NULL) RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE n integer;
BEGIN
  INSERT INTO player_unlocks (player_id, flag, source, ref, actor_id)
  SELECT e.player_id, f, 'deadly_vote', v.id::text, devo_actor()
    FROM deadly_votes v
    JOIN deadly_vote_entries e ON e.vote_id = v.id
    CROSS JOIN LATERAL unnest(v.unlocks) AS f
   WHERE v.id = p_vote AND v.status = 'concluido' AND e.outcome = 'sobreviveu'
     AND (p_player IS NULL OR e.player_id = p_player)
  ON CONFLICT (player_id, flag) DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;

CREATE OR REPLACE FUNCTION devo_dv_status_unlock() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM devo_dv_desbloquear(NEW.id);
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS deadly_votes_unlock ON deadly_votes;
CREATE TRIGGER deadly_votes_unlock AFTER UPDATE OF status, unlocks ON deadly_votes
  FOR EACH ROW WHEN (NEW.status = 'concluido' AND cardinality(NEW.unlocks) > 0) EXECUTE FUNCTION devo_dv_status_unlock();

CREATE OR REPLACE FUNCTION devo_dv_entry_unlock() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM devo_dv_desbloquear(NEW.vote_id, NEW.player_id);
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS deadly_vote_entries_unlock ON deadly_vote_entries;
CREATE TRIGGER deadly_vote_entries_unlock AFTER INSERT OR UPDATE OF outcome ON deadly_vote_entries
  FOR EACH ROW WHEN (NEW.outcome = 'sobreviveu') EXECUTE FUNCTION devo_dv_entry_unlock();

-- ---------------------------------------------------------------------------------------------
-- 8. Recompensas com aprovação
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reward_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- 'evento' (Deadly Vote / jogo), 'externa' (Anfitrião fora de evento: exige Owner), 'semanal' (recompensas semanais)
  kind text NOT NULL,
  vote_id uuid REFERENCES deadly_votes(id) ON DELETE SET NULL,
  -- Evento de origem legível ("Deadly Vote #12", "Semana 2026-10-12"…)
  origin text NOT NULL,
  recipient_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  -- 'item' (resource_key = item_defs.key), 'tempo' (minutos), 'carta' (resource_key = id da carta), 'convite' (cota)
  resource text NOT NULL,
  resource_key text,
  quantity integer NOT NULL,
  justification text NOT NULL,
  status text NOT NULL DEFAULT 'pendente',
  proposed_by uuid REFERENCES players(id) ON DELETE SET NULL,
  -- Supervisor do proponente NO MOMENTO da proposta (histórico preservado após transferência).
  supervisor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  authorized_by uuid REFERENCES players(id) ON DELETE SET NULL,
  authorized_at timestamptz,
  decision_note text,
  delivered_by uuid REFERENCES players(id) ON DELETE SET NULL,
  delivered_at timestamptz,
  revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reward_kind_chk CHECK (kind IN ('evento', 'externa', 'semanal')),
  CONSTRAINT reward_resource_chk CHECK (resource IN ('item', 'tempo', 'carta', 'convite')),
  CONSTRAINT reward_key_chk CHECK ((resource IN ('item', 'carta')) = (resource_key IS NOT NULL)),
  CONSTRAINT reward_qty_chk CHECK (quantity > 0 AND quantity <= 1000000),
  CONSTRAINT reward_status_chk CHECK (status IN ('pendente', 'aprovada', 'rejeitada', 'entregue', 'cancelada')),
  CONSTRAINT reward_just_chk CHECK (length(trim(justification)) >= 3)
);
CREATE INDEX IF NOT EXISTS reward_proposals_status_idx ON reward_proposals (status, created_at DESC);
CREATE INDEX IF NOT EXISTS reward_proposals_supervisor_idx ON reward_proposals (supervisor_id, status);
CREATE INDEX IF NOT EXISTS reward_proposals_recipient_idx ON reward_proposals (recipient_id);
CREATE INDEX IF NOT EXISTS reward_proposals_vote_idx ON reward_proposals (vote_id) WHERE vote_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS reward_log (
  id bigserial PRIMARY KEY,
  proposal_id uuid NOT NULL REFERENCES reward_proposals(id) ON DELETE CASCADE,
  at timestamptz NOT NULL DEFAULT now(),
  actor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  action text NOT NULL,
  status text NOT NULL,
  snapshot jsonb NOT NULL
);
CREATE INDEX IF NOT EXISTS reward_log_proposal_idx ON reward_log (proposal_id, at);

-- Regras no banco: nasce pendente; edição relevante de aprovada/rejeitada volta a pendente; entregue é imutável;
-- só Owner aprova 'externa'; Dealer e Jogador nunca aprovam; entregar exige aprovação.
CREATE OR REPLACE FUNCTION devo_reward_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  relevant boolean;
  r text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'pendente';
    NEW.authorized_by := NULL;
    NEW.authorized_at := NULL;
    NEW.delivered_by := NULL;
    NEW.delivered_at := NULL;
    NEW.revision := 1;
    IF NEW.supervisor_id IS NULL AND NEW.proposed_by IS NOT NULL THEN
      SELECT supervisor_id INTO NEW.supervisor_id FROM players WHERE id = NEW.proposed_by;
    END IF;
    RETURN NEW;
  END IF;

  relevant := NEW.kind IS DISTINCT FROM OLD.kind OR NEW.vote_id IS DISTINCT FROM OLD.vote_id
           OR NEW.recipient_id IS DISTINCT FROM OLD.recipient_id OR NEW.resource IS DISTINCT FROM OLD.resource
           OR NEW.resource_key IS DISTINCT FROM OLD.resource_key OR NEW.quantity IS DISTINCT FROM OLD.quantity;

  IF OLD.status IN ('entregue', 'cancelada') THEN
    IF relevant OR NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'RECOMPENSA_FECHADA' USING ERRCODE = '23514';
    END IF;
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  IF relevant THEN
    NEW.status := 'pendente';
    NEW.authorized_by := NULL;
    NEW.authorized_at := NULL;
    NEW.revision := OLD.revision + 1;
  END IF;

  IF NEW.status = 'aprovada' AND OLD.status <> 'aprovada' THEN
    IF OLD.status <> 'pendente' THEN RAISE EXCEPTION 'APROVACAO_SO_DE_PENDENTE' USING ERRCODE = '23514'; END IF;
    SELECT role INTO r FROM players WHERE id = NEW.authorized_by;
    IF r IS NULL OR NOT (r = 'owner' OR (r = 'anfitriao' AND NEW.kind <> 'externa')) THEN
      RAISE EXCEPTION 'APROVACAO_NAO_PERMITIDA' USING ERRCODE = '42501';
    END IF;
    NEW.authorized_at := now();
  END IF;

  IF NEW.status = 'entregue' AND OLD.status <> 'entregue' THEN
    IF OLD.status <> 'aprovada' THEN RAISE EXCEPTION 'ENTREGA_SEM_APROVACAO' USING ERRCODE = '23514'; END IF;
    NEW.delivered_at := now();
  END IF;

  NEW.updated_at := now();
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS reward_proposals_guard ON reward_proposals;
CREATE TRIGGER reward_proposals_guard BEFORE INSERT OR UPDATE ON reward_proposals
  FOR EACH ROW EXECUTE FUNCTION devo_reward_guard();

CREATE OR REPLACE FUNCTION devo_reward_log() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE act text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    act := 'criada';
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    act := CASE NEW.status WHEN 'pendente' THEN 'editada' WHEN 'aprovada' THEN 'aprovada' WHEN 'rejeitada' THEN 'rejeitada'
                           WHEN 'entregue' THEN 'entregue' ELSE 'cancelada' END;
  ELSIF NEW.revision IS DISTINCT FROM OLD.revision OR NEW.justification IS DISTINCT FROM OLD.justification
        OR NEW.origin IS DISTINCT FROM OLD.origin THEN
    act := 'editada';
  ELSE
    RETURN NULL;
  END IF;
  INSERT INTO reward_log (proposal_id, actor_id, action, status, snapshot)
  VALUES (NEW.id, devo_actor(), act, NEW.status, to_jsonb(NEW));
  IF act = 'entregue' THEN
    INSERT INTO admin_log (actor_id, action, target_id, ref, data)
    VALUES (devo_actor(), 'recompensa.entregue', NEW.recipient_id, NEW.id::text,
            jsonb_build_object('kind', NEW.kind, 'resource', NEW.resource, 'key', NEW.resource_key, 'quantity', NEW.quantity,
                               'origin', NEW.origin, 'authorized_by', NEW.authorized_by, 'proposed_by', NEW.proposed_by));
  END IF;
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS reward_proposals_log ON reward_proposals;
CREATE TRIGGER reward_proposals_log AFTER INSERT OR UPDATE ON reward_proposals
  FOR EACH ROW EXECUTE FUNCTION devo_reward_log();

-- ---------------------------------------------------------------------------------------------
-- 9. Arcano do jogador e Estágio (acrescentado pelo agente Virtudes; FUNDACAO.md §13)
--    arcano: chave do Arcano maior ('morte', 'imperador', …; lista em lib/devo/virtudes.ts) ou NULL
--    ("sem registro"). arcano_estagio: Estágio atual (1..), sobe na Evolução de Estágio.
-- ---------------------------------------------------------------------------------------------
ALTER TABLE players ADD COLUMN IF NOT EXISTS arcano text;
ALTER TABLE players ADD COLUMN IF NOT EXISTS arcano_estagio integer NOT NULL DEFAULT 1;
DO $$ BEGIN
  ALTER TABLE players ADD CONSTRAINT players_arcano_chk CHECK (arcano IS NULL OR arcano ~ '^[a-z]{2,20}$');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE players ADD CONSTRAINT players_arcano_estagio_chk CHECK (arcano_estagio BETWEEN 1 AND 50);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =============================================================================================
-- scripts/poco-migration.sql
-- =============================================================================================
-- Poço dos Milagres (DIRECAO-3 §2; texto do dono em docs/redesign/SISTEMAS-texto-do-dono.txt).
-- Depende de scripts/fundacao-migration.sql (item_defs, player_items, devo_config, players).
-- Idempotente: rodar duas vezes não quebra nem duplica.
--
-- O sorteio acontece SEMPRE no servidor (lib/devo/poco-server.ts). Cada giro guarda o segredo do sorteio
-- (seed), o compromisso mostrado ao jogador antes de girar (seed_hash = sha256(seed)), os pesos lidos da
-- configuração naquele instante, os toques do minigame e o resultado. Depois do balde, o seed é revelado:
-- qualquer um confere que o resultado saiu dele.

-- ---------------------------------------------------------------------------------------------
-- 1. Estado do jogador no Poço (apresentação do encapuzado + balde escolhido)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS poco_estado (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  -- Quando a cena da neblina terminou (a moeda do encapuzado é entregue uma vez só, idem 'poco:corvo:<id>').
  apresentado_at timestamptz,
  balde text NOT NULL DEFAULT 'madeira',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------------------------
-- 2. Giros (um por moeda lançada). Auditoria completa por linha.
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS poco_giros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  -- Categoria do sorteio = chave da moeda ('dracma_comum', 'dracma_incomum'…).
  moeda text NOT NULL,
  gratis boolean NOT NULL DEFAULT false,
  -- Dia (horário de Brasília) e ordem do giro grátis naquele dia.
  dia date NOT NULL,
  gratis_n integer,
  balde text NOT NULL DEFAULT 'madeira',
  estado text NOT NULL DEFAULT 'lancado',
  seed text NOT NULL,
  seed_hash text NOT NULL,
  lancado_at timestamptz NOT NULL DEFAULT now(),
  manivela_at timestamptz,
  lento boolean NOT NULL DEFAULT false,
  toques jsonb,
  acertos integer,
  -- Pesos efetivos (configuração + manivela) e se a configuração era provisória.
  pesos jsonb,
  provisorio boolean,
  rolagem double precision,
  categoria_sorteada text,
  categoria text,
  item_key text REFERENCES item_defs(key) ON UPDATE CASCADE,
  lixo text,
  quantidade integer,
  girado_at timestamptz,
  revelado_at timestamptz,
  CONSTRAINT poco_giros_estado_chk CHECK (estado IN ('lancado', 'girando', 'girado', 'revelado')),
  CONSTRAINT poco_giros_categoria_chk CHECK (categoria IS NULL OR categoria IN ('lixo', 'capsula', 'fragmento', 'essencia', 'cosmetico'))
);
-- Giro grátis: no máximo um registro por (jogador, dia, ordem). A ordem vai até poco.giro_gratis_diario.quantidade.
CREATE UNIQUE INDEX IF NOT EXISTS poco_giros_gratis_idx ON poco_giros (player_id, dia, gratis_n) WHERE gratis;
-- Uma moeda por vez no poço: o balde precisa ser inspecionado antes de lançar outra.
CREATE UNIQUE INDEX IF NOT EXISTS poco_giros_aberto_idx ON poco_giros (player_id) WHERE estado <> 'revelado';
CREATE INDEX IF NOT EXISTS poco_giros_player_idx ON poco_giros (player_id, lancado_at DESC);
-- Letreiro: últimos prêmios bons.
CREATE INDEX IF NOT EXISTS poco_giros_bons_idx ON poco_giros (girado_at DESC) WHERE categoria IS NOT NULL AND categoria <> 'lixo';

-- ---------------------------------------------------------------------------------------------
-- 3. Configuração PROVISÓRIA (editável pelo Owner em /api/staff config.definir). Não sobrescreve.
-- ---------------------------------------------------------------------------------------------
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('poco.manivela',
   '{"max_acertos": 5, "reducao_lixo_por_acerto": 0.08,
     "janelas": [0.26, 0.2, 0.155, 0.12, 0.09],
     "periodos_ms": [1900, 1650, 1450, 1280, 1140],
     "fator_lento": 1.6, "rodada_max_ms": 9000}'::jsonb,
   true, 'PROVISÓRIO: minigame da manivela. Cada acerto reduz o peso do lixo; a janela encolhe e o ponteiro acelera.'),
  ('poco.quantidades', '{"fragmento": [1, 2], "essencia": [1, 3]}'::jsonb,
   true, 'PROVISÓRIO: quantidade [mín, máx] por coleta (antes do multiplicador do balde).'),
  ('poco.raridade_pesos', '{"comum": 50, "incomum": 30, "raro": 14, "epico": 5, "lendario": 1, "arcano": 0}'::jsonb,
   true, 'PROVISÓRIO: dentro da categoria cosmético, peso por raridade (chances reduzidas para os raros).')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 4. Catálogo: baldes e cápsulas do tempo (dados; textos PROVISÓRIOS para o dono escrever)
-- ---------------------------------------------------------------------------------------------
-- Baldes: kind 'outro', item único. meta.tipo: inicial | normal (aparece bloqueado) | raro (oculto até obter).
-- meta.mult_qtd multiplica a quantidade de fragmentos/essências por coleta (PROVISÓRIO).
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('balde:madeira', 'outro', 'Balde de madeira desgastado', 'O balde de todo iniciante. Trágico, rachado e sem qualquer efeito sobre a coleta.', 'comum', false,
   '{"poco_balde": true, "tipo": "inicial", "ordem": 1, "mult_qtd": 1, "efeito": "Nenhum efeito."}'),
  ('balde:ferro', 'outro', 'Balde de ferro batido', 'Pesado e honesto. Volta do fundo com um pouco mais do que levou.', 'incomum', false,
   '{"poco_balde": true, "tipo": "normal", "ordem": 2, "mult_qtd": 1.5, "efeito": "Coleta 1,5× fragmentos e essências.", "provisorio": true}'),
  ('balde:cobre', 'outro', 'Balde de cobre polido', 'O cobre escurece no contato com a água do poço, mas não larga o que pega.', 'raro', false,
   '{"poco_balde": true, "tipo": "normal", "ordem": 3, "mult_qtd": 2, "efeito": "Coleta 2× fragmentos e essências.", "provisorio": true}'),
  ('balde:prata', 'outro', 'Balde de prata votiva', 'Gravado com nomes que ninguém lembra de ter escrito.', 'epico', false,
   '{"poco_balde": true, "tipo": "raro", "ordem": 4, "mult_qtd": 3, "efeito": "Coleta 3× fragmentos e essências.", "provisorio": true}')
ON CONFLICT (key) DO NOTHING;

-- Cápsulas do tempo: vão para o Diário (kind 'capsula', item único). meta.poco = entra no sorteio.
-- TEXTOS PROVISÓRIOS: o dono escreve título e texto de cada cápsula (editar via catálogo do Owner ou aqui).
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta)
SELECT 'capsula:' || lpad(n::text, 3, '0'), 'capsula', 'Cápsula do Tempo ' || to_char(n, 'FMRN'),
       'Uma cápsula selada que o Poço devolveu. O conteúdo fica no Diário.', 'raro', false,
       jsonb_build_object('poco', true, 'provisorio', true, 'numero', n,
         'titulo', 'Cápsula do Tempo ' || to_char(n, 'FMRN'),
         'texto', '[TEXTO PROVISÓRIO] O dono vai escrever aqui uma informação ou curiosidade do mundo de DEVO.')
  FROM generate_series(1, 8) AS n
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 5. Prêmios do Owner no pool do Poço (Refinamento 4: "dê opção de um owner adicionar prêmios no poço").
--    Editados só pela Mesa do Owner (POST /api/poco 'premio.salvar' / 'premio.ativar'), com admin_log.
--    O peso está na mesma unidade dos pesos de categoria de poco.probabilidades: o sorteio é um só sobre
--    categorias + prêmios elegíveis (ativos, da moeda, com estoque). Prêmio 'lixo' não vai ao inventário.
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS poco_premios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL,
  item_key text REFERENCES item_defs(key) ON UPDATE CASCADE,
  card_id text,
  minutos integer,
  quantidade integer NOT NULL DEFAULT 1,
  nome text NOT NULL,
  descricao text,
  imagem text,
  raridade text NOT NULL DEFAULT 'comum',
  peso double precision NOT NULL,
  moedas text[] NOT NULL DEFAULT '{}',
  estoque integer,
  entregues integer NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  criado_por uuid REFERENCES players(id) ON DELETE SET NULL,
  criado_at timestamptz NOT NULL DEFAULT now(),
  atualizado_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT poco_premios_tipo_chk CHECK (tipo IN ('item', 'carta', 'tempo', 'lixo')),
  CONSTRAINT poco_premios_peso_chk CHECK (peso > 0),
  CONSTRAINT poco_premios_qtd_chk CHECK (quantidade BETWEEN 1 AND 999),
  CONSTRAINT poco_premios_estoque_chk CHECK (estoque IS NULL OR estoque >= 0),
  CONSTRAINT poco_premios_raridade_chk CHECK (raridade IN ('comum', 'incomum', 'raro', 'epico', 'lendario', 'arcano')),
  CONSTRAINT poco_premios_alvo_chk CHECK (
    (tipo = 'item' AND item_key IS NOT NULL) OR (tipo = 'carta' AND card_id IS NOT NULL)
    OR (tipo = 'tempo' AND minutos BETWEEN 1 AND 10080) OR tipo = 'lixo')
);
CREATE INDEX IF NOT EXISTS poco_premios_ativos_idx ON poco_premios (ativo) WHERE ativo;

ALTER TABLE poco_giros ADD COLUMN IF NOT EXISTS premio_id uuid REFERENCES poco_premios(id) ON DELETE SET NULL;
-- Instantâneo do prêmio sorteado (nome, descrição, imagem, tipo): o resultado não muda se o Owner editar depois.
ALTER TABLE poco_giros ADD COLUMN IF NOT EXISTS premio jsonb;
ALTER TABLE poco_giros DROP CONSTRAINT IF EXISTS poco_giros_categoria_chk;
ALTER TABLE poco_giros ADD CONSTRAINT poco_giros_categoria_chk
  CHECK (categoria IS NULL OR categoria IN ('lixo', 'capsula', 'fragmento', 'essencia', 'cosmetico', 'premio'));


-- =============================================================================================
-- scripts/staff-migration.sql
-- =============================================================================================
-- Staff e Deadly Vote (DIRECAO-3 §3 e §4). Idempotente. Rodar DEPOIS de scripts/fundacao-migration.sql.
--
-- Acrescenta ao Deadly Vote:
--   * local (campo do dono) e o modo de inscrição ('livre' = entra direto; 'aprovacao' = o dono do DV aceita);
--   * recompensas planejadas (deadly_vote_prizes) — PRIVADAS: nunca saem no payload do jogador;
--   * por inscrito: situação da inscrição (pendente/aceita/recusada) e a decisão pós-conclusão
--     (premio/morreu/ausente/outro), aplicada aos perfis UMA vez (results_applied_at).
-- A aplicação cria propostas de recompensa 'evento' pelo fluxo da Fundação (Dealer propõe → Anfitrião/Owner
-- aprova → entrega idempotente) e grava o resultado público (sobreviveu/eliminado), o que dispara o
-- desbloqueio do Deadly Vote tutorial (gatilhos da Fundação).

ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS admission text NOT NULL DEFAULT 'livre';
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS results_applied_at timestamptz;
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS results_applied_by uuid REFERENCES players(id) ON DELETE SET NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'deadly_votes_admission_chk') THEN
    ALTER TABLE deadly_votes ADD CONSTRAINT deadly_votes_admission_chk CHECK (admission IN ('livre', 'aprovacao'));
  END IF;
END $$;

ALTER TABLE deadly_vote_entries ADD COLUMN IF NOT EXISTS admission text NOT NULL DEFAULT 'aceita';
ALTER TABLE deadly_vote_entries ADD COLUMN IF NOT EXISTS decision text;
ALTER TABLE deadly_vote_entries ADD COLUMN IF NOT EXISTS decided_by uuid REFERENCES players(id) ON DELETE SET NULL;
ALTER TABLE deadly_vote_entries ADD COLUMN IF NOT EXISTS decided_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'deadly_vote_entries_admission_chk') THEN
    ALTER TABLE deadly_vote_entries ADD CONSTRAINT deadly_vote_entries_admission_chk CHECK (admission IN ('pendente', 'aceita', 'recusada'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'deadly_vote_entries_decision_chk') THEN
    ALTER TABLE deadly_vote_entries ADD CONSTRAINT deadly_vote_entries_decision_chk CHECK (decision IS NULL OR decision IN ('premio', 'morreu', 'ausente', 'outro'));
  END IF;
END $$;

-- Recompensas planejadas do Deadly Vote (privadas ao jogador). Mesmo formato do recurso das propostas.
CREATE TABLE IF NOT EXISTS deadly_vote_prizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vote_id uuid NOT NULL REFERENCES deadly_votes(id) ON DELETE CASCADE,
  -- 'item' (resource_key = item_defs.key), 'tempo' (minutos), 'carta' (id da carta), 'convite'
  resource text NOT NULL,
  resource_key text,
  quantity integer NOT NULL,
  label text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT dv_prize_resource_chk CHECK (resource IN ('item', 'tempo', 'carta', 'convite')),
  CONSTRAINT dv_prize_key_chk CHECK ((resource IN ('item', 'carta')) = (resource_key IS NOT NULL)),
  CONSTRAINT dv_prize_qty_chk CHECK (quantity > 0 AND quantity <= 1000000)
);
CREATE INDEX IF NOT EXISTS deadly_vote_prizes_vote_idx ON deadly_vote_prizes (vote_id, position);

-- Uma proposta por (voto, inscrito, prêmio planejado): a aplicação nunca duplica, nem em corrida.
ALTER TABLE reward_proposals ADD COLUMN IF NOT EXISTS prize_id uuid REFERENCES deadly_vote_prizes(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX IF NOT EXISTS reward_proposals_prize_uniq ON reward_proposals (prize_id, recipient_id) WHERE prize_id IS NOT NULL;

-- Depois de aplicado aos perfis, o resultado fica selado: decisão, resultado e estado do voto não mudam mais.
CREATE OR REPLACE FUNCTION devo_dv_entry_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE applied timestamptz;
BEGIN
  SELECT results_applied_at INTO applied FROM deadly_votes WHERE id = NEW.vote_id;
  IF applied IS NOT NULL AND (NEW.decision IS DISTINCT FROM OLD.decision OR NEW.outcome IS DISTINCT FROM OLD.outcome
                              OR NEW.admission IS DISTINCT FROM OLD.admission) THEN
    RAISE EXCEPTION 'RESULTADO_APLICADO' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS deadly_vote_entries_guard ON deadly_vote_entries;
CREATE TRIGGER deadly_vote_entries_guard BEFORE UPDATE ON deadly_vote_entries
  FOR EACH ROW EXECUTE FUNCTION devo_dv_entry_guard();

CREATE OR REPLACE FUNCTION devo_dv_vote_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.results_applied_at IS NOT NULL THEN
    IF NEW.status IS DISTINCT FROM OLD.status OR NEW.results_applied_at IS DISTINCT FROM OLD.results_applied_at THEN
      RAISE EXCEPTION 'RESULTADO_APLICADO' USING ERRCODE = '23514';
    END IF;
  ELSIF NEW.results_applied_at IS NOT NULL AND NEW.status <> 'concluido' THEN
    RAISE EXCEPTION 'APLICAR_SO_CONCLUIDO' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS deadly_votes_guard ON deadly_votes;
CREATE TRIGGER deadly_votes_guard BEFORE UPDATE ON deadly_votes
  FOR EACH ROW EXECUTE FUNCTION devo_dv_vote_guard();


-- =============================================================================================
-- scripts/torres-migration.sql
-- =============================================================================================
-- Torres de Ruptura (DIRECAO-3 §2). Idempotente: pode rodar quantas vezes quiser.
-- Depende de scripts/fundacao-migration.sql (players, item_defs, devo_item_grant/consume, devo_config).
-- Contrato e guia de conteúdo: docs/redesign/TORRES.md.

-- Andares concluídos por jogador. O andar n só entra depois do n−1 (garantido no servidor, com trava por
-- jogador+torre). O custo pago e a essência ficam registrados para auditoria (o livro-razão do inventário
-- também guarda, com idem 'torre:<torre>:andar:<n>:<jogador>:pago').
CREATE TABLE IF NOT EXISTS tower_progress (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  tower_id text NOT NULL,
  floor integer NOT NULL,
  cost integer NOT NULL DEFAULT 0,
  essence text,
  keys_spent integer NOT NULL DEFAULT 0,
  cleared_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, tower_id, floor),
  CONSTRAINT tower_progress_floor_chk CHECK (floor BETWEEN 1 AND 20),
  CONSTRAINT tower_progress_tower_chk CHECK (tower_id ~ '^[a-z0-9][a-z0-9-]{1,40}$')
);

-- Estado narrativo das Torres por jogador: apresentação do Galo (uma vez), oferta de fã (uma vez) e a
-- reflexão "Anfitrião de quê?" ao sair da aba pela primeira vez.
CREATE TABLE IF NOT EXISTS tower_player (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  galo_intro_at timestamptz,
  galo_fan boolean,
  galo_fan_at timestamptz,
  reflexao_at timestamptz,
  reflexao_escolha integer,
  CONSTRAINT tower_player_reflexao_chk CHECK (reflexao_escolha IS NULL OR reflexao_escolha BETWEEN 1 AND 5)
);

-- Catálogo das torres de exemplo (PROVISÓRIO). Torres novas no conteúdo ganham os itens sozinhas (o servidor
-- cria a essência e a chave que faltarem, sem sobrescrever o que o Owner já editou no catálogo).
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('essencia:coruja', 'essencia', 'Essência de Afinidade da Coruja', 'Abre andares da Torre do Observatório. (provisório)', 'incomum', true, '{"npc": "coruja", "torre": "observatorio", "provisorio": true}'),
  ('essencia:javali', 'essencia', 'Essência de Afinidade do Javali', 'Abre andares da Torre do Picadeiro. (provisório)', 'incomum', true, '{"npc": "javali", "torre": "picadeiro", "provisorio": true}'),
  ('chave:observatorio', 'chave', 'Chave do Observatório', 'Entregue a cada andar vencido da Torre do Observatório. Abre andares da Torre do Imperador.', 'incomum', true, '{"torre": "observatorio"}'),
  ('essencia:campanha', 'essencia', 'Essência da Ruptura (provisória)', 'Abre andares da torre principal. Nome e origem a definir pelo dono. (provisório)', 'incomum', true, '{"torre": "campanha", "provisorio": true}'),
  ('chave:imperador', 'chave', 'Chave do Imperador', 'Entregue a cada andar vencido da Torre do Imperador (do Galo). Abre andares da torre principal.', 'incomum', true, '{"torre": "imperador"}'),
  ('chave:picadeiro', 'chave', 'Chave do Picadeiro', 'Entregue a cada andar vencido da Torre do Picadeiro. Abre andares da Torre do Imperador.', 'incomum', true, '{"torre": "picadeiro"}')
ON CONFLICT (key) DO NOTHING;

-- A Essência do Galo já vem da Fundação; marca a torre dela (sem apagar o que houver em meta).
UPDATE item_defs SET meta = meta || '{"torre": "imperador"}'::jsonb WHERE key = 'essencia:galo' AND NOT (meta ? 'torre');


-- =============================================================================================
-- scripts/salao-migration.sql
-- =============================================================================================
-- Salão das Máscaras (DIRECAO-3 §2 e §1b; apresentação do Herdeiro em docs/redesign/DIALOGOS-galo-salao.md).
-- Depende de scripts/fundacao-migration.sql (players, devo_config, card_deliveries, arcade_profiles).
-- Idempotente: rodar duas vezes não quebra nem duplica.
--
-- Regras que o BANCO garante (além do servidor em lib/devo/salao-server.ts):
--   · uma carta (uid do save) só pode estar num lote OU numa oferta do mercado, uma vez só, para sempre:
--     índices únicos (seller_id, card_uid). A carta sai do save na mesma transação em que o lote nasce, e o
--     /api/save descarta qualquer uid que já foi entregue ao Salão (cópia velha do cliente não ressuscita a carta).
--   · lance positivo e inteiro (minutos de Tempo); lote com no máximo um lance "ativo" (o maior).
--   · todo crédito/débito de Tempo do Salão passa por salao_movimentos com idem_key único: o vendedor recebe
--     uma vez, o lance superado é devolvido uma vez, a taxa de divulgação devolvida uma vez.

-- ---------------------------------------------------------------------------------------------
-- 1. Estado do jogador no Salão (apresentação do Herdeiro + tipo de contrato)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salao_estado (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  apresentado_at timestamptz,
  -- Aviso "Anunciar no Salão das Máscaras" (texto de sistema) já lido.
  aviso_anunciar_at timestamptz,
  -- Tipo de contrato (chave de devo_config['salao.contratos']). Define as taxas.
  contrato text NOT NULL DEFAULT 'avulso',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------------------------
-- 2. Lotes (Bandeja → avaliação do especialista → edição do leilão)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salao_lotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero serial,
  seller_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  card_uid text NOT NULL,
  card_id text NOT NULL,
  card_rarity text NOT NULL,
  contrato text NOT NULL,
  -- Taxas congeladas no envio (a configuração pode mudar depois).
  taxa_divulgacao integer NOT NULL DEFAULT 0,
  comissao_pct numeric(5, 2) NOT NULL DEFAULT 0,
  lance_minimo integer NOT NULL,
  incremento integer NOT NULL,
  -- avaliacao → aprovado (entra na edição) → vendido | devolvido; avaliacao → recusado | retirado.
  status text NOT NULL DEFAULT 'avaliacao',
  -- Índice da edição (0, 1, 2… a partir da âncora do calendário). Nulo até aprovar.
  edicao integer,
  nota text,
  avaliado_por uuid REFERENCES players(id) ON DELETE SET NULL,
  avaliado_at timestamptz,
  vencedor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  valor_final integer,
  repasse integer,
  encerrado_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT salao_lotes_status_chk CHECK (status IN ('avaliacao', 'aprovado', 'recusado', 'retirado', 'vendido', 'devolvido')),
  CONSTRAINT salao_lotes_valores_chk CHECK (lance_minimo > 0 AND incremento > 0 AND taxa_divulgacao >= 0
    AND comissao_pct >= 0 AND comissao_pct <= 100 AND (valor_final IS NULL OR valor_final > 0) AND (repasse IS NULL OR repasse >= 0))
);
CREATE UNIQUE INDEX IF NOT EXISTS salao_lotes_carta_idx ON salao_lotes (seller_id, card_uid);
CREATE INDEX IF NOT EXISTS salao_lotes_edicao_idx ON salao_lotes (edicao, status);
CREATE INDEX IF NOT EXISTS salao_lotes_avaliacao_idx ON salao_lotes (created_at) WHERE status = 'avaliacao';

CREATE TABLE IF NOT EXISTS salao_lances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lote_id uuid NOT NULL REFERENCES salao_lotes(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  valor integer NOT NULL,
  -- ativo (o maior) → superado (devolvido) | vencedor.
  status text NOT NULL DEFAULT 'ativo',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT salao_lances_valor_chk CHECK (valor > 0),
  CONSTRAINT salao_lances_status_chk CHECK (status IN ('ativo', 'superado', 'vencedor'))
);
CREATE UNIQUE INDEX IF NOT EXISTS salao_lances_ativo_idx ON salao_lances (lote_id) WHERE status = 'ativo';
CREATE INDEX IF NOT EXISTS salao_lances_lote_idx ON salao_lances (lote_id, valor DESC);
CREATE INDEX IF NOT EXISTS salao_lances_player_idx ON salao_lances (player_id, created_at DESC);

-- ---------------------------------------------------------------------------------------------
-- 3. Mercado (compra/venda direta de cartas entre jogadores, preço fixo em Tempo)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salao_mercado (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  card_uid text NOT NULL,
  card_id text NOT NULL,
  card_rarity text NOT NULL,
  preco integer NOT NULL,
  comissao_pct numeric(5, 2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'ativa',
  comprador_id uuid REFERENCES players(id) ON DELETE SET NULL,
  repasse integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  fechada_at timestamptz,
  CONSTRAINT salao_mercado_status_chk CHECK (status IN ('ativa', 'vendida', 'retirada')),
  CONSTRAINT salao_mercado_preco_chk CHECK (preco > 0 AND comissao_pct >= 0 AND comissao_pct <= 100)
);
CREATE UNIQUE INDEX IF NOT EXISTS salao_mercado_carta_idx ON salao_mercado (seller_id, card_uid);
CREATE INDEX IF NOT EXISTS salao_mercado_ativa_idx ON salao_mercado (created_at DESC) WHERE status = 'ativa';

-- ---------------------------------------------------------------------------------------------
-- 4. Propostas e anúncios (inclui recrutamento de Corporações e propagandas)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salao_anuncios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  autor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  tipo text NOT NULL,
  titulo text NOT NULL,
  texto text NOT NULL,
  -- Recrutamento: nome/código da Corporação (o agente de Corporações publica por publicarRecrutamento()).
  corporacao text,
  custo integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pendente',
  avaliado_por uuid REFERENCES players(id) ON DELETE SET NULL,
  avaliado_at timestamptz,
  nota text,
  created_at timestamptz NOT NULL DEFAULT now(),
  expira_at timestamptz,
  CONSTRAINT salao_anuncios_tipo_chk CHECK (tipo IN ('proposta', 'propaganda', 'recrutamento')),
  CONSTRAINT salao_anuncios_status_chk CHECK (status IN ('pendente', 'publicado', 'recusado', 'retirado')),
  CONSTRAINT salao_anuncios_texto_chk CHECK (char_length(titulo) BETWEEN 3 AND 80 AND char_length(texto) BETWEEN 3 AND 600 AND custo >= 0)
);
CREATE INDEX IF NOT EXISTS salao_anuncios_pub_idx ON salao_anuncios (created_at DESC) WHERE status = 'publicado';
CREATE INDEX IF NOT EXISTS salao_anuncios_pend_idx ON salao_anuncios (created_at) WHERE status = 'pendente';

-- ---------------------------------------------------------------------------------------------
-- 5. Eventos quinzenais e especiais (Calendário Devo). Conteúdo PROVISÓRIO, editável pelo Owner.
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salao_eventos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL DEFAULT 'especial',
  titulo text NOT NULL,
  descricao text NOT NULL DEFAULT '',
  inicio timestamptz NOT NULL,
  fim timestamptz NOT NULL,
  -- Rótulos curtos do que o evento oferece (cartas comemorativas, essências raras, fragmentos, teatro…).
  destaques text[] NOT NULL DEFAULT '{}',
  provisorio boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES players(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT salao_eventos_tipo_chk CHECK (tipo IN ('quinzenal', 'especial', 'teatro')),
  CONSTRAINT salao_eventos_datas_chk CHECK (fim > inicio)
);
CREATE INDEX IF NOT EXISTS salao_eventos_inicio_idx ON salao_eventos (inicio);

-- ---------------------------------------------------------------------------------------------
-- 6. Livro de Tempo do Salão (auditoria + idempotência de cada crédito/débito)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salao_movimentos (
  id bigserial PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  -- Minutos: negativo = débito (sai do pulso na hora), positivo = crédito (livro-caixa do Tempo).
  minutos integer NOT NULL,
  motivo text NOT NULL,
  ref uuid,
  idem_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT salao_movimentos_chk CHECK (minutos <> 0)
);
CREATE INDEX IF NOT EXISTS salao_movimentos_player_idx ON salao_movimentos (player_id, created_at DESC);

-- ---------------------------------------------------------------------------------------------
-- 7. Configuração PROVISÓRIA (editável pelo Owner em /api/staff config.definir). Não sobrescreve.
-- ---------------------------------------------------------------------------------------------
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('salao.calendario',
   '{"ancora": "2026-10-15T20:00:00-03:00", "intervalo_dias": 3, "duracao_horas": 24, "forcar": null}'::jsonb,
   true, 'PROVISÓRIO: o Salão abre a cada intervalo_dias a partir da âncora (horário de Brasília) e fica aberto duracao_horas. forcar: "aberto" | "fechado" | null (manual do Owner).'),
  ('salao.bandeja',
   '{"raridade_minima": "incomum", "vagas_por_edicao": 12, "max_por_jogador": 3, "lance_minimo": 30, "incremento": 10, "reserva_min": 30}'::jsonb,
   true, 'PROVISÓRIO: raridade mínima das cartas (comum < incomum < rara < lendaria), vagas por edição, lotes ativos por jogador, lance mínimo e incremento padrão (minutos de Tempo) e Tempo mínimo que o pulso precisa manter depois de pagar.'),
  ('salao.contratos',
   '{"avulso": {"nome": "Contrato Avulso", "divulgacao": 20, "comissao_pct": 15, "ordem": 1},
     "patrono": {"nome": "Contrato de Patrono", "divulgacao": 10, "comissao_pct": 10, "ordem": 2},
     "mecenas": {"nome": "Contrato de Mecenas", "divulgacao": 5, "comissao_pct": 5, "ordem": 3}}'::jsonb,
   true, 'PROVISÓRIO: taxa de divulgação (minutos, paga no envio; devolvida se o especialista recusar) e comissão sobre a venda (%), por tipo de contrato.'),
  ('salao.anuncios',
   '{"custo_propaganda": 60, "duracao_dias": 9}'::jsonb,
   true, 'PROVISÓRIO: custo de uma propaganda (minutos de Tempo; propostas não têm custo inicial) e quantos dias o anúncio fica no mural.')
ON CONFLICT (key) DO NOTHING;

-- Eventos PROVISÓRIOS do Calendário Devo (o dono define os definitivos; o Owner edita/remove pelo calendário).
INSERT INTO salao_eventos (id, tipo, titulo, descricao, inicio, fim, destaques, provisorio) VALUES
  ('5a1a0000-0000-4000-8000-000000000001', 'quinzenal', 'Gala Quinzenal das Máscaras',
   '[PROVISÓRIO] Edição comemorativa do leilão: lotes da casa entram junto com os dos jogadores.',
   '2026-10-30T20:00:00-03:00', '2026-10-31T20:00:00-03:00', ARRAY['Cartas comemorativas', 'Essências de afinidade raras'], true),
  ('5a1a0000-0000-4000-8000-000000000002', 'teatro', 'Récita no Camarote Negro',
   '[PROVISÓRIO] Uma peça encenada no palco do Salão antes da abertura dos lances.',
   '2026-11-06T21:00:00-03:00', '2026-11-06T23:00:00-03:00', ARRAY['Peça de teatro'], true),
  ('5a1a0000-0000-4000-8000-000000000003', 'quinzenal', 'Gala Quinzenal das Máscaras',
   '[PROVISÓRIO] Segunda gala do ciclo: fragmentos arcanos entre os lotes da casa.',
   '2026-11-13T20:00:00-03:00', '2026-11-14T20:00:00-03:00', ARRAY['Fragmentos arcanos', 'Cartas comemorativas'], true)
ON CONFLICT (id) DO NOTHING;


-- =============================================================================================
-- scripts/cosmeticos-migration.sql
-- =============================================================================================
-- Cosméticos (texto do dono "Sistema de Cosméticos" §1–§14; DIRECAO-3 §5). Idempotente.
-- Depende da Fundação (item_defs, player_items, item_ledger, devo_config, admin_log, staff_authorizations).
-- Contrato: docs/redesign/FUNDACAO.md §14.

-- ---------------------------------------------------------------------------------------------
-- 1. Temporários (futuro): posse com validade. NULL = permanente (padrão de hoje).
-- ---------------------------------------------------------------------------------------------
ALTER TABLE player_items ADD COLUMN IF NOT EXISTS expires_at timestamptz;

-- ---------------------------------------------------------------------------------------------
-- 2. Equipados por jogador: 1 moldura de avatar, 1 de miniperfil, 1 emblema principal, 1 balão, 1 efeito.
--    A posse é conferida no servidor (lib/devo/cosmeticos-server.ts); o Owner equipa qualquer item.
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS player_cosmetics (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  moldura_avatar text REFERENCES item_defs(key) ON UPDATE CASCADE ON DELETE SET NULL,
  moldura_mini text REFERENCES item_defs(key) ON UPDATE CASCADE ON DELETE SET NULL,
  emblema text REFERENCES item_defs(key) ON UPDATE CASCADE ON DELETE SET NULL,
  balao text REFERENCES item_defs(key) ON UPDATE CASCADE ON DELETE SET NULL,
  efeito text REFERENCES item_defs(key) ON UPDATE CASCADE ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------------------------
-- 3. Assets enviados pelo Owner (SVG/PNG/WebP, até 400 KB). Servidos por GET /api/cosmeticos?view=asset&id=…
--    com CSP fechada; nas telas entram como <img> (SVG em <img> não executa script).
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cosmetic_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mime text NOT NULL CHECK (mime IN ('image/svg+xml', 'image/png', 'image/webp')),
  data bytea NOT NULL,
  bytes integer NOT NULL CHECK (bytes > 0 AND bytes <= 400000),
  created_by uuid REFERENCES players(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------------------------
-- 4. Recompensas semanais dos jogos (§8): plano por semana → na distribuição vira propostas 'semanal'
--    (reward_proposals) para cada vencedor, no fluxo de aprovação da Fundação.
--    Owner cria e aprova; Anfitrião propõe (aprova/distribui só com autorização 'recompensa.semanal');
--    Dealer só sugere. Mudança relevante numa aprovada volta para 'proposta' (gatilho abaixo).
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS weekly_reward_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_start date NOT NULL,
  game text NOT NULL DEFAULT 'geral',
  criterion text NOT NULL,
  resource text NOT NULL,
  resource_key text,
  quantity integer NOT NULL,
  note text,
  status text NOT NULL DEFAULT 'proposta',
  proposed_by uuid REFERENCES players(id) ON DELETE SET NULL,
  approved_by uuid REFERENCES players(id) ON DELETE SET NULL,
  approved_at timestamptz,
  distributed_by uuid REFERENCES players(id) ON DELETE SET NULL,
  distributed_at timestamptz,
  distributed_count integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT weekly_plans_criterion_chk CHECK (criterion IN ('top1', 'top3', 'top10', 'participacao')),
  CONSTRAINT weekly_plans_resource_chk CHECK (resource IN ('item', 'tempo', 'carta', 'convite')),
  CONSTRAINT weekly_plans_qty_chk CHECK (quantity > 0 AND quantity <= 1000000),
  CONSTRAINT weekly_plans_status_chk CHECK (status IN ('sugerida', 'proposta', 'aprovada', 'rejeitada', 'distribuida', 'cancelada'))
);
CREATE INDEX IF NOT EXISTS weekly_reward_plans_week_idx ON weekly_reward_plans (week_start DESC);

CREATE TABLE IF NOT EXISTS weekly_reward_log (
  id bigserial PRIMARY KEY,
  plan_id uuid NOT NULL REFERENCES weekly_reward_plans(id) ON DELETE CASCADE,
  at timestamptz NOT NULL DEFAULT now(),
  actor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  action text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE OR REPLACE FUNCTION devo_weekly_plan_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status IN ('distribuida', 'cancelada') THEN
    RAISE EXCEPTION 'PLANO_FECHADO';
  END IF;
  IF (NEW.week_start, NEW.game, NEW.criterion, NEW.resource, coalesce(NEW.resource_key, ''), NEW.quantity)
     IS DISTINCT FROM (OLD.week_start, OLD.game, OLD.criterion, OLD.resource, coalesce(OLD.resource_key, ''), OLD.quantity) THEN
    IF OLD.status IN ('aprovada', 'rejeitada') AND NEW.status = OLD.status THEN
      NEW.status := 'proposta';
      NEW.approved_by := NULL;
      NEW.approved_at := NULL;
    END IF;
    NEW.revision := OLD.revision + 1;
  END IF;
  IF NEW.status = 'distribuida' AND OLD.status <> 'aprovada' THEN
    RAISE EXCEPTION 'PLANO_SEM_APROVACAO';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS weekly_plan_guard ON weekly_reward_plans;
CREATE TRIGGER weekly_plan_guard BEFORE UPDATE ON weekly_reward_plans FOR EACH ROW EXECUTE FUNCTION devo_weekly_plan_guard();

-- ---------------------------------------------------------------------------------------------
-- 5. Raridades configuráveis (rótulo, cor e brilho por raridade). PROVISÓRIO até o dono definir.
-- ---------------------------------------------------------------------------------------------
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('cosmeticos.raridades',
   '{"comum":    {"label": "Comum",    "cor": "#8f8e8b", "brilho": "rgba(143,142,139,0)"},
     "incomum":  {"label": "Incomum",  "cor": "#b7b3a8", "brilho": "rgba(183,179,168,.25)"},
     "raro":     {"label": "Raro",     "cor": "#d9d8d4", "brilho": "rgba(217,216,212,.35)"},
     "epico":    {"label": "Épico",    "cor": "#c98a95", "brilho": "rgba(163,46,64,.35)"},
     "lendario": {"label": "Lendário", "cor": "#e3d3ae", "brilho": "rgba(214,190,140,.4)"},
     "arcano":   {"label": "Arcano",   "cor": "#c2b9ec", "brilho": "rgba(138,124,200,.5)"}}'::jsonb,
   true, 'Rótulo, cor e brilho de cada raridade dos cosméticos (provisório).')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 6. Coleção inicial (§3). meta.asset 'devo:<grupo>/<id>' = arte desenhada no código
--    (components/devo/cosmeticos/art). ON CONFLICT DO NOTHING: edições do Owner nunca são sobrescritas.
--    meta.poco = true → pode sair no Poço (peso por raridade em devo_config['poco.raridade_pesos']).
-- ---------------------------------------------------------------------------------------------
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  -- Molduras de avatar
  ('cosmetico:moldura-heranca-marfim', 'cosmetico', 'Herança de Marfim', 'Filigrana de prata, pérolas e um camafeu de família. Passa de mão em mão sem perder o brilho.', 'raro', false,
   '{"categoria": "moldura_avatar", "asset": "devo:moldura/heranca-marfim", "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:mini-heranca-marfim", "ordem": 10}'),
  ('cosmetico:moldura-relogio-fim', 'cosmetico', 'Relógio do Fim', 'Mostrador em arco, engrenagens à mostra e um pêndulo curto. Marca o tempo que ainda resta.', 'epico', false,
   '{"categoria": "moldura_avatar", "asset": "devo:moldura/relogio-fim", "animado": true, "poco": false, "origem": "semanal", "par": "cosmetico:mini-relogio-fim", "ordem": 20}'),
  ('cosmetico:moldura-pacto-carmesim', 'cosmetico', 'Pacto Carmesim', 'Ferro enegrecido preso por ramos de espinhos e rosas cor de vinho. Um acordo que não se desfaz.', 'epico', false,
   '{"categoria": "moldura_avatar", "asset": "devo:moldura/pacto-carmesim", "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:mini-pacto-carmesim", "ordem": 30}'),
  ('cosmetico:moldura-olho-arcano', 'cosmetico', 'Olho do Arcano', 'Arco de aço com um olho atento no alto, glifos em volta e cristais de ametista.', 'lendario', false,
   '{"categoria": "moldura_avatar", "asset": "devo:moldura/olho-arcano", "animado": true, "poco": true, "origem": "poco", "par": "cosmetico:mini-olho-arcano", "ordem": 40}'),
  ('cosmetico:moldura-banquete-javali', 'cosmetico', 'Banquete do Javali', 'Ouro envelhecido, presas no alto e a mesa posta: cartas e fichas da casa do Javali.', 'lendario', false,
   '{"categoria": "moldura_avatar", "asset": "devo:moldura/banquete-javali", "animado": false, "poco": false, "origem": "semanal", "par": "cosmetico:mini-banquete-javali", "ordem": 50}'),
  ('cosmetico:moldura-asas-coruja', 'cosmetico', 'Asas da Coruja', 'Penas de prata abertas sob uma lua crescente. Quem vigia à noite também é vigiado.', 'raro', false,
   '{"categoria": "moldura_avatar", "asset": "devo:moldura/asas-coruja", "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:mini-asas-coruja", "ordem": 60}'),
  ('cosmetico:moldura-fortuna-rato', 'cosmetico', 'Fortuna do Rato', 'Moedas antigas, uma corrente fina e um dado que sempre cai do lado certo.', 'incomum', false,
   '{"categoria": "moldura_avatar", "asset": "devo:moldura/fortuna-rato", "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:mini-fortuna-rato", "ordem": 70}'),
  ('cosmetico:moldura-ultima-badalada', 'cosmetico', 'Última Badalada', 'Um relógio que não pertence a este mundo. O pêndulo não para e o sino toca uma última vez.', 'arcano', false,
   '{"categoria": "moldura_avatar", "asset": "devo:moldura/ultima-badalada", "animado": true, "poco": false, "origem": "deadly_vote", "par": "cosmetico:mini-ultima-badalada", "ordem": 80}'),
  -- Molduras de miniperfil (mesma identidade, formato quadrado)
  ('cosmetico:mini-heranca-marfim', 'cosmetico', 'Herança de Marfim', 'Versão do miniperfil: marfim, pérolas e o camafeu no alto.', 'raro', false,
   '{"categoria": "moldura_mini", "asset": "devo:moldura/heranca-marfim", "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:moldura-heranca-marfim", "ordem": 10}'),
  ('cosmetico:mini-relogio-fim', 'cosmetico', 'Relógio do Fim', 'Versão do miniperfil: meio mostrador e engrenagens nos cantos.', 'epico', false,
   '{"categoria": "moldura_mini", "asset": "devo:moldura/relogio-fim", "animado": true, "poco": false, "origem": "semanal", "par": "cosmetico:moldura-relogio-fim", "ordem": 20}'),
  ('cosmetico:mini-pacto-carmesim', 'cosmetico', 'Pacto Carmesim', 'Versão do miniperfil: duas rosas fechando os cantos.', 'epico', false,
   '{"categoria": "moldura_mini", "asset": "devo:moldura/pacto-carmesim", "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:moldura-pacto-carmesim", "ordem": 30}'),
  ('cosmetico:mini-olho-arcano', 'cosmetico', 'Olho do Arcano', 'Versão do miniperfil: o olho no alto e cristais nos lados.', 'lendario', false,
   '{"categoria": "moldura_mini", "asset": "devo:moldura/olho-arcano", "animado": true, "poco": true, "origem": "poco", "par": "cosmetico:moldura-olho-arcano", "ordem": 40}'),
  ('cosmetico:mini-banquete-javali', 'cosmetico', 'Banquete do Javali', 'Versão do miniperfil: presas, uma carta e duas fichas.', 'lendario', false,
   '{"categoria": "moldura_mini", "asset": "devo:moldura/banquete-javali", "animado": false, "poco": false, "origem": "semanal", "par": "cosmetico:moldura-banquete-javali", "ordem": 50}'),
  ('cosmetico:mini-asas-coruja', 'cosmetico', 'Asas da Coruja', 'Versão do miniperfil: asas pequenas e a lua.', 'raro', false,
   '{"categoria": "moldura_mini", "asset": "devo:moldura/asas-coruja", "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:moldura-asas-coruja", "ordem": 60}'),
  ('cosmetico:mini-fortuna-rato', 'cosmetico', 'Fortuna do Rato', 'Versão do miniperfil: corrente, moedas e o dado.', 'incomum', false,
   '{"categoria": "moldura_mini", "asset": "devo:moldura/fortuna-rato", "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:moldura-fortuna-rato", "ordem": 70}'),
  ('cosmetico:mini-ultima-badalada', 'cosmetico', 'Última Badalada', 'Versão do miniperfil: o mostrador inteiro em volta do rosto.', 'arcano', false,
   '{"categoria": "moldura_mini", "asset": "devo:moldura/ultima-badalada", "animado": true, "poco": false, "origem": "deadly_vote", "par": "cosmetico:moldura-ultima-badalada", "ordem": 80}'),
  -- Emblemas
  ('cosmetico:emblema-rosa-sangue', 'cosmetico', 'Rosa de Sangue', 'Uma rosa que ainda pinga. Ninguém pergunta de quem.', 'raro', false,
   '{"categoria": "emblema", "asset": "devo:emblema/rosa-sangue", "animado": false, "poco": true, "origem": "poco", "ordem": 10}'),
  ('cosmetico:emblema-coroa-partida', 'cosmetico', 'Coroa Partida', 'As duas metades de uma coroa que não voltou a se fechar.', 'epico', false,
   '{"categoria": "emblema", "asset": "devo:emblema/coroa-partida", "animado": false, "poco": true, "origem": "poco", "ordem": 20}'),
  ('cosmetico:emblema-ampulheta-dourada', 'cosmetico', 'Ampulheta Dourada', 'A areia corre devagar para quem tem tempo de sobra.', 'incomum', false,
   '{"categoria": "emblema", "asset": "devo:emblema/ampulheta-dourada", "animado": false, "poco": true, "origem": "poco", "ordem": 30}'),
  ('cosmetico:emblema-olho-destino', 'cosmetico', 'Olho do Destino', 'Vê o que vem antes de chegar. Às vezes pisca.', 'lendario', false,
   '{"categoria": "emblema", "asset": "devo:emblema/olho-destino", "animado": true, "poco": true, "origem": "poco", "ordem": 40}'),
  ('cosmetico:emblema-chave-proibida', 'cosmetico', 'Chave Proibida', 'Abre uma porta que ninguém deveria abrir.', 'raro', false,
   '{"categoria": "emblema", "asset": "devo:emblema/chave-proibida", "animado": false, "poco": true, "origem": "poco", "ordem": 50}'),
  ('cosmetico:emblema-as-espadas', 'cosmetico', 'Ás de Espadas', 'A carta mais alta da mesa, ou a última.', 'comum', false,
   '{"categoria": "emblema", "asset": "devo:emblema/as-espadas", "animado": false, "poco": true, "origem": "poco", "ordem": 60}'),
  ('cosmetico:emblema-lua-escarlate', 'cosmetico', 'Lua Escarlate', 'Nasce vermelha nas noites em que alguém não volta.', 'epico', false,
   '{"categoria": "emblema", "asset": "devo:emblema/lua-escarlate", "animado": true, "poco": true, "origem": "poco", "ordem": 70}'),
  ('cosmetico:emblema-fragmento-celestial', 'cosmetico', 'Fragmento Celestial', 'Lasca de uma estrela que caiu durante um Deadly Vote.', 'arcano', false,
   '{"categoria": "emblema", "asset": "devo:emblema/fragmento-celestial", "animado": true, "poco": false, "origem": "deadly_vote", "ordem": 80}'),
  ('cosmetico:emblema-engrenagem-herdeiro', 'cosmetico', 'Engrenagem do Herdeiro', 'Peça de um mecanismo que só o Herdeiro sabe montar.', 'epico', false,
   '{"categoria": "emblema", "asset": "devo:emblema/engrenagem-herdeiro", "animado": true, "poco": false, "origem": "semanal", "ordem": 90}'),
  ('cosmetico:emblema-pena-coruja', 'cosmetico', 'Pena de Prata', 'Caiu da asa da Coruja numa noite de lua fina.', 'incomum', false,
   '{"categoria": "emblema", "asset": "devo:emblema/pena-coruja", "animado": false, "poco": true, "origem": "poco", "ordem": 100}'),
  ('cosmetico:emblema-ficha-javali', 'cosmetico', 'Ficha do Javali', 'Ficha da casa. Vale o que o Javali disser que vale.', 'comum', false,
   '{"categoria": "emblema", "asset": "devo:emblema/ficha-javali", "animado": false, "poco": false, "origem": "semanal", "ordem": 110}'),
  ('cosmetico:emblema-selo-anfitriao', 'cosmetico', 'Selo do Anfitrião', 'Insígnia dos Anfitriões do DEVO. Aparece sozinha ao lado do nome de quem recebe os convidados.', 'lendario', false,
   '{"categoria": "emblema", "asset": "devo:emblema/selo-anfitriao", "animado": false, "poco": false, "origem": "anfitriao", "automatico": true, "ordem": 999}'),
  -- Balões de chat
  ('cosmetico:balao-correspondencia-real', 'cosmetico', 'Correspondência Real', 'Papel de carta com filigrana de ouro e lacre de cera.', 'raro', false,
   '{"categoria": "balao", "asset": "devo:balao/correspondencia-real", "animado": false, "poco": true, "origem": "poco", "ordem": 10}'),
  ('cosmetico:balao-confissao-carmesim', 'cosmetico', 'Confissão Carmesim', 'Vinho escuro, rosas nos cantos. Para o que se diz baixo.', 'epico', false,
   '{"categoria": "balao", "asset": "devo:balao/confissao-carmesim", "animado": false, "poco": true, "origem": "poco", "ordem": 20}'),
  ('cosmetico:balao-ecos-arcano', 'cosmetico', 'Ecos do Arcano', 'Fundo de noite com glifos que acendem devagar.', 'lendario', false,
   '{"categoria": "balao", "asset": "devo:balao/ecos-arcano", "animado": true, "poco": true, "origem": "poco", "ordem": 30}'),
  ('cosmetico:balao-ultimo-suspiro', 'cosmetico', 'Último Suspiro', 'Tons frios e um pequeno relógio que não para.', 'raro', false,
   '{"categoria": "balao", "asset": "devo:balao/ultimo-suspiro", "animado": true, "poco": true, "origem": "poco", "ordem": 40}'),
  ('cosmetico:balao-mesa-destino', 'cosmetico', 'Mesa do Destino', 'Feltro da mesa, uma carta e uma ficha. A aposta está feita.', 'incomum', false,
   '{"categoria": "balao", "asset": "devo:balao/mesa-destino", "animado": false, "poco": false, "origem": "semanal", "ordem": 50}'),
  -- Efeitos do nome (efeitos especiais)
  ('cosmetico:efeito-assinatura-noturna', 'cosmetico', 'Assinatura Noturna', 'O nome escrito em itálico de aço, com um brilho de ametista.', 'arcano', false,
   '{"categoria": "efeito", "asset": "devo:efeito/assinatura-noturna", "animado": false, "poco": false, "origem": "evento", "ordem": 10}'),
  ('cosmetico:efeito-brasa-carmesim', 'cosmetico', 'Brasa Carmesim', 'O nome em letra de estandarte, cor de brasa.', 'epico', false,
   '{"categoria": "efeito", "asset": "devo:efeito/brasa-carmesim", "animado": false, "poco": false, "origem": "deadly_vote", "ordem": 20}'),
  ('cosmetico:efeito-geada-prata', 'cosmetico', 'Geada de Prata', 'O nome em prata fria, com um reflexo que passa de vez em quando.', 'raro', false,
   '{"categoria": "efeito", "asset": "devo:efeito/geada-prata", "animado": true, "poco": false, "origem": "semanal", "ordem": 30}')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 7. Nova direção artística (COSMETICOS-REFORMULACAO-dono.md §12): arte gerada por IA no pipeline infra/arte
--    (docs/redesign/ARTE-PIPELINE.md), WebP em public/images/cosmeticos/<id>/. Fora do Poço por enquanto.
-- ---------------------------------------------------------------------------------------------
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('cosmetico:moldura-asas-crepusculo', 'cosmetico', 'Asas do Crepúsculo', 'Penas negras e prateadas abertas em volta do rosto, cristais carmesins e correntes finas que balançam.', 'lendario', false,
   '{"categoria": "moldura_avatar", "asset": "img:/images/cosmeticos/asas-do-crepusculo/moldura", "imagem": {"base": "/images/cosmeticos/asas-do-crepusculo/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}}, "animado": false, "poco": false, "origem": "evento", "par": "cosmetico:mini-asas-crepusculo", "ordem": 5}'),
  ('cosmetico:mini-asas-crepusculo', 'cosmetico', 'Asas do Crepúsculo', 'Versão do miniperfil: a asa negra, a prateada e o coração carmesim.', 'lendario', false,
   '{"categoria": "moldura_mini", "asset": "img:/images/cosmeticos/asas-do-crepusculo/moldura", "imagem": {"base": "/images/cosmeticos/asas-do-crepusculo/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}}, "animado": false, "poco": false, "origem": "evento", "par": "cosmetico:moldura-asas-crepusculo", "ordem": 5}'),
  ('cosmetico:emblema-coracao-condessa', 'cosmetico', 'Coração da Condessa', 'Coração de cristal vermelho num broche de ouro, preso a um laço de seda escura.', 'lendario', false,
   '{"categoria": "emblema", "asset": "img:/images/cosmeticos/coracao-da-condessa/emblema", "imagem": {"base": "/images/cosmeticos/coracao-da-condessa/emblema", "tamanhos": [48, 96, 256, 512, 1024], "camadas": [{"src": "/images/cosmeticos/coracao-da-condessa/gema-256.webp", "anim": "brilho", "caixa": [0.3525, 0.3594, 0.2998, 0.2812], "dur": 5.5}]}, "animado": true, "poco": false, "origem": "evento", "ordem": 5}')
ON CONFLICT (key) DO NOTHING;

-- Arte por IA (pipeline infra/arte, escolhas do dono: Asas v02, Coração v02): troca a prévia desenhada pela imagem.
-- Idempotente e só sobre o valor antigo — não desfaz edição do Owner no painel.
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/asas-do-crepusculo/moldura", "imagem": {"base": "/images/cosmeticos/asas-do-crepusculo/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}}}'::jsonb
 WHERE key IN ('cosmetico:moldura-asas-crepusculo', 'cosmetico:mini-asas-crepusculo') AND meta->>'asset' = 'devo:moldura/asas-crepusculo';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/coracao-da-condessa/emblema", "imagem": {"base": "/images/cosmeticos/coracao-da-condessa/emblema", "tamanhos": [48, 96, 256, 512, 1024], "camadas": [{"src": "/images/cosmeticos/coracao-da-condessa/gema-256.webp", "anim": "brilho", "caixa": [0.3525, 0.3594, 0.2998, 0.2812], "dur": 5.5}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:emblema-coracao-condessa' AND meta->>'asset' = 'devo:emblema/coracao-condessa';

-- ---------------------------------------------------------------------------------------------
-- 8. Arte por IA, lotes 2 e 3 (infra/arte da41f23): molduras e minis quadradas definitivas, balões 9-slice,
--    emblemas e camadas animadas; itens novos (Catedral Esquecida, Relicário de Marfim, Fortuna Profana). Os UPDATEs só trocam o asset desenhado antigo (ou a mini provisória do lote 1) — edição
--    do Owner no painel fica como está.
-- ---------------------------------------------------------------------------------------------
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('cosmetico:moldura-catedral-esquecida', 'cosmetico', 'Catedral Esquecida', 'Arcos góticos de pedra escura, vitrais apagados e uma rosácea sobre a cabeça. Ninguém reza mais ali.', 'epico', false,
   '{"categoria": "moldura_avatar", "asset": "img:/images/cosmeticos/catedral-esquecida/moldura", "imagem": {"base": "/images/cosmeticos/catedral-esquecida/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}, "camadas": [{"src": "/images/cosmeticos/catedral-esquecida/moldura-vitral-azul.webp", "anim": "brilho", "caixa": [0.2217, 0.1963, 0.3936, 0.6006], "dur": 5.5}]}, "animado": true, "poco": true, "origem": "poco", "par": "cosmetico:mini-catedral-esquecida", "ordem": 85}'),
  ('cosmetico:mini-catedral-esquecida', 'cosmetico', 'Catedral Esquecida', 'Versão do miniperfil: a rosácea e os arcos de pedra.', 'epico', false,
   '{"categoria": "moldura_mini", "asset": "img:/images/cosmeticos/catedral-esquecida/mini", "imagem": {"base": "/images/cosmeticos/catedral-esquecida/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}}, "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:moldura-catedral-esquecida", "ordem": 85}'),
  ('cosmetico:moldura-relicario-marfim', 'cosmetico', 'Relicário de Marfim', 'Um relicário de marfim e ouro velho, fechado com cuidado em volta do retrato.', 'raro', false,
   '{"categoria": "moldura_avatar", "asset": "img:/images/cosmeticos/relicario-marfim/moldura", "imagem": {"base": "/images/cosmeticos/relicario-marfim/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}}, "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:mini-relicario-marfim", "ordem": 15}'),
  ('cosmetico:mini-relicario-marfim', 'cosmetico', 'Relicário de Marfim', 'Versão do miniperfil: marfim e ouro velho.', 'raro', false,
   '{"categoria": "moldura_mini", "asset": "img:/images/cosmeticos/relicario-marfim/mini", "imagem": {"base": "/images/cosmeticos/relicario-marfim/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}}, "animado": false, "poco": true, "origem": "poco", "par": "cosmetico:moldura-relicario-marfim", "ordem": 15}'),
  ('cosmetico:emblema-fortuna-profana', 'cosmetico', 'Fortuna Profana', 'Cartas, dados e fichas presos a um rubi por uma corrente de ouro. A casa sempre cobra.', 'epico', false,
   '{"categoria": "emblema", "asset": "img:/images/cosmeticos/fortuna-profana/emblema", "imagem": {"base": "/images/cosmeticos/fortuna-profana/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false, "poco": true, "origem": "poco", "ordem": 45}')
ON CONFLICT (key) DO NOTHING;

UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/heranca-marfim/moldura", "imagem": {"base": "/images/cosmeticos/heranca-marfim/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:moldura-heranca-marfim' AND meta->>'asset' = 'devo:moldura/heranca-marfim';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/heranca-marfim/mini", "imagem": {"base": "/images/cosmeticos/heranca-marfim/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:mini-heranca-marfim' AND meta->>'asset' = 'devo:moldura/heranca-marfim';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/relogio-fim/moldura", "imagem": {"base": "/images/cosmeticos/relogio-fim/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}, "camadas": [{"src": "/images/cosmeticos/relogio-fim/moldura-brilho-arcano.webp", "anim": "pulso", "caixa": [0.0898, 0.2715, 0.8271, 0.4209], "dur": 3.2}, {"src": "/images/cosmeticos/relogio-fim/moldura-ponteiros-bronze.webp", "anim": "ponteiro", "caixa": [0.468, 0.0837, 0.064, 0.064], "dur": 60, "origem": [0.5, 0.86]}, {"src": "/images/cosmeticos/relogio-fim/moldura-engrenagem-bronze.webp", "anim": "giro", "caixa": [0.035, 0.4209, 0.193, 0.193], "dur": 24}, {"src": "/images/cosmeticos/relogio-fim/moldura-engrenagem-bronze.webp", "anim": "giro-rev", "caixa": [0.763, 0.4209, 0.193, 0.193], "dur": 30}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:moldura-relogio-fim' AND meta->>'asset' = 'devo:moldura/relogio-fim';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/relogio-fim/mini", "imagem": {"base": "/images/cosmeticos/relogio-fim/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}, "camadas": [{"src": "/images/cosmeticos/relogio-fim/mini-brilho-arcano.webp", "anim": "pulso", "caixa": [0.2832, 0.1191, 0.4375, 0.04], "dur": 3.2}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:mini-relogio-fim' AND meta->>'asset' = 'devo:moldura/relogio-fim';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/pacto-carmesim/moldura", "imagem": {"base": "/images/cosmeticos/pacto-carmesim/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:moldura-pacto-carmesim' AND meta->>'asset' = 'devo:moldura/pacto-carmesim';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/pacto-carmesim/mini", "imagem": {"base": "/images/cosmeticos/pacto-carmesim/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:mini-pacto-carmesim' AND meta->>'asset' = 'devo:moldura/pacto-carmesim';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/olho-arcano/moldura", "imagem": {"base": "/images/cosmeticos/olho-arcano/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}, "camadas": [{"src": "/images/cosmeticos/olho-arcano/moldura-brilho-arcano.webp", "anim": "brilho", "caixa": [0.0039, 0.1055, 0.9961, 0.8945], "dur": 5.5}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:moldura-olho-arcano' AND meta->>'asset' = 'devo:moldura/olho-arcano';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/olho-arcano/mini", "imagem": {"base": "/images/cosmeticos/olho-arcano/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}, "camadas": [{"src": "/images/cosmeticos/olho-arcano/mini-brilho-arcano.webp", "anim": "brilho", "caixa": [0.0244, 0.0918, 0.9482, 0.9082], "dur": 5.5}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:mini-olho-arcano' AND meta->>'asset' = 'devo:moldura/olho-arcano';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/banquete-javali/moldura", "imagem": {"base": "/images/cosmeticos/banquete-javali/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:moldura-banquete-javali' AND meta->>'asset' = 'devo:moldura/banquete-javali';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/banquete-javali/mini", "imagem": {"base": "/images/cosmeticos/banquete-javali/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:mini-banquete-javali' AND meta->>'asset' = 'devo:moldura/banquete-javali';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/asas-coruja/moldura", "imagem": {"base": "/images/cosmeticos/asas-coruja/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}, "camadas": [{"src": "/images/cosmeticos/asas-coruja/moldura-lua.webp", "anim": "brilho", "caixa": [0.4443, 0.125, 0.5107, 0.2148], "dur": 5.5}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:moldura-asas-coruja' AND meta->>'asset' = 'devo:moldura/asas-coruja';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/asas-coruja/mini", "imagem": {"base": "/images/cosmeticos/asas-coruja/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:mini-asas-coruja' AND meta->>'asset' = 'devo:moldura/asas-coruja';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/fortuna-rato/moldura", "imagem": {"base": "/images/cosmeticos/fortuna-rato/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:moldura-fortuna-rato' AND meta->>'asset' = 'devo:moldura/fortuna-rato';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/fortuna-rato/mini", "imagem": {"base": "/images/cosmeticos/fortuna-rato/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:mini-fortuna-rato' AND meta->>'asset' = 'devo:moldura/fortuna-rato';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/ultima-badalada/moldura", "imagem": {"base": "/images/cosmeticos/ultima-badalada/moldura", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "circulo", "centro": [0.5, 0.5], "raio": [0.25, 0.25]}, "camadas": [{"src": "/images/cosmeticos/ultima-badalada/moldura-brilho-arcano.webp", "anim": "pulso", "caixa": [0.1338, 0.0381, 0.7246, 0.8594], "dur": 3.2}, {"src": "/images/cosmeticos/ultima-badalada/moldura-sino-prata.webp", "anim": "oscila", "caixa": [0.408, 0.0645, 0.184, 0.184], "dur": 2.4, "origem": [0.5, 0.03]}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:moldura-ultima-badalada' AND meta->>'asset' = 'devo:moldura/ultima-badalada';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/ultima-badalada/mini", "imagem": {"base": "/images/cosmeticos/ultima-badalada/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}, "camadas": [{"src": "/images/cosmeticos/ultima-badalada/mini-brilho-arcano.webp", "anim": "pulso", "caixa": [0.125, 0.1816, 0.75, 0.7061], "dur": 3.2}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:mini-ultima-badalada' AND meta->>'asset' = 'devo:moldura/ultima-badalada';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/correspondencia-real/balao", "imagem": {"base": "/images/cosmeticos/correspondencia-real/balao", "tamanhos": [256, 512, 768, 1024], "slice": {"corte": [15, 46, 14, 61], "borda": [8, 25, 8, 34], "folga": [4, 8, 4, 20], "texto": "#2a2320", "lado": 512}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:balao-correspondencia-real' AND meta->>'asset' = 'devo:balao/correspondencia-real';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/confissao-carmesim/balao", "imagem": {"base": "/images/cosmeticos/confissao-carmesim/balao", "tamanhos": [256, 512, 768, 1024], "slice": {"corte": [36, 76, 23, 72], "borda": [20, 42, 13, 40], "folga": [6, 10, 4, 10], "texto": "#f1e7e9", "lado": 512}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:balao-confissao-carmesim' AND meta->>'asset' = 'devo:balao/confissao-carmesim';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/ecos-arcano/balao", "imagem": {"base": "/images/cosmeticos/ecos-arcano/balao", "tamanhos": [256, 512, 768, 1024], "camadas": [{"src": "/images/cosmeticos/ecos-arcano/balao-glifos.webp", "anim": "brilho", "caixa": [0.0098, 0.1601, 0.9818, 0.6667], "dur": 5.5}], "slice": {"corte": [12, 70, 12, 75], "borda": [8, 38, 8, 41], "folga": [4, 9, 4, 10], "texto": "#f1e7e9", "lado": 512}}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:balao-ecos-arcano' AND meta->>'asset' = 'devo:balao/ecos-arcano';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/ultimo-suspiro/balao", "imagem": {"base": "/images/cosmeticos/ultimo-suspiro/balao", "tamanhos": [256, 512, 768, 1024], "slice": {"corte": [23, 70, 23, 57], "borda": [13, 38, 13, 31], "folga": [4, 9, 4, 7], "texto": "#2a2320", "lado": 512}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:balao-ultimo-suspiro' AND meta->>'asset' = 'devo:balao/ultimo-suspiro';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/mesa-destino/balao", "imagem": {"base": "/images/cosmeticos/mesa-destino/balao", "tamanhos": [256, 512, 768, 1024], "slice": {"corte": [14, 54, 11, 83], "borda": [8, 30, 8, 46], "folga": [4, 7, 4, 11], "texto": "#f1e7e9", "lado": 512}}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:balao-mesa-destino' AND meta->>'asset' = 'devo:balao/mesa-destino';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/rosa-sangue/emblema", "imagem": {"base": "/images/cosmeticos/rosa-sangue/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:emblema-rosa-sangue' AND meta->>'asset' = 'devo:emblema/rosa-sangue';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/coroa-partida/emblema", "imagem": {"base": "/images/cosmeticos/coroa-partida/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:emblema-coroa-partida' AND meta->>'asset' = 'devo:emblema/coroa-partida';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/ampulheta-dourada/emblema", "imagem": {"base": "/images/cosmeticos/ampulheta-dourada/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:emblema-ampulheta-dourada' AND meta->>'asset' = 'devo:emblema/ampulheta-dourada';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/olho-destino/emblema", "imagem": {"base": "/images/cosmeticos/olho-destino/emblema", "tamanhos": [48, 96, 256, 512, 1024], "camadas": [{"src": "/images/cosmeticos/olho-destino/emblema-iris.webp", "anim": "brilho", "caixa": [0.2539, 0.1045, 0.5, 0.5088], "dur": 5.5}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:emblema-olho-destino' AND meta->>'asset' = 'devo:emblema/olho-destino';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/chave-proibida/emblema", "imagem": {"base": "/images/cosmeticos/chave-proibida/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:emblema-chave-proibida' AND meta->>'asset' = 'devo:emblema/chave-proibida';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/as-espadas/emblema", "imagem": {"base": "/images/cosmeticos/as-espadas/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:emblema-as-espadas' AND meta->>'asset' = 'devo:emblema/as-espadas';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/lua-escarlate/emblema", "imagem": {"base": "/images/cosmeticos/lua-escarlate/emblema", "tamanhos": [48, 96, 256, 512, 1024], "camadas": [{"src": "/images/cosmeticos/lua-escarlate/emblema-cristal.webp", "anim": "pulso", "caixa": [0.2178, 0.1895, 0.5527, 0.751], "dur": 3.2}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:emblema-lua-escarlate' AND meta->>'asset' = 'devo:emblema/lua-escarlate';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/fragmento-celestial/emblema", "imagem": {"base": "/images/cosmeticos/fragmento-celestial/emblema", "tamanhos": [48, 96, 256, 512, 1024], "camadas": [{"src": "/images/cosmeticos/fragmento-celestial/emblema-luz.webp", "anim": "pulso", "caixa": [0.291, 0.0283, 0.416, 0.9453], "dur": 3.2}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:emblema-fragmento-celestial' AND meta->>'asset' = 'devo:emblema/fragmento-celestial';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/engrenagem-herdeiro/emblema", "imagem": {"base": "/images/cosmeticos/engrenagem-herdeiro/emblema", "tamanhos": [48, 96, 256, 512, 1024], "camadas": [{"src": "/images/cosmeticos/engrenagem-herdeiro/emblema-engrenagem-herdeiro.webp", "anim": "giro", "caixa": [0.035, 0.09, 0.82, 0.82], "dur": 24}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:emblema-engrenagem-herdeiro' AND meta->>'asset' = 'devo:emblema/engrenagem-herdeiro';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/pena-coruja/emblema", "imagem": {"base": "/images/cosmeticos/pena-coruja/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:emblema-pena-coruja' AND meta->>'asset' = 'devo:emblema/pena-coruja';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/ficha-javali/emblema", "imagem": {"base": "/images/cosmeticos/ficha-javali/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:emblema-ficha-javali' AND meta->>'asset' = 'devo:emblema/ficha-javali';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/selo-anfitriao/emblema", "imagem": {"base": "/images/cosmeticos/selo-anfitriao/emblema", "tamanhos": [48, 96, 256, 512, 1024]}, "animado": false}'::jsonb
 WHERE key = 'cosmetico:emblema-selo-anfitriao' AND meta->>'asset' = 'devo:emblema/selo-anfitriao';
UPDATE item_defs SET meta = meta || '{"asset": "img:/images/cosmeticos/asas-do-crepusculo/mini", "imagem": {"base": "/images/cosmeticos/asas-do-crepusculo/mini", "tamanhos": [48, 96, 256, 512, 1024], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.2735, 0.2735], "raio_canto": 0.04}, "camadas": [{"src": "/images/cosmeticos/asas-do-crepusculo/mini-gema.webp", "anim": "brilho", "caixa": [0.2334, 0.0752, 0.542, 0.7861], "dur": 5.5}]}, "animado": true}'::jsonb
 WHERE key = 'cosmetico:mini-asas-crepusculo' AND meta->>'asset' IN ('devo:moldura/asas-crepusculo', 'img:/images/cosmeticos/asas-do-crepusculo/moldura');

-- ---------------------------------------------------------------------------------------------
-- 9. Rosa do Destino retirada (REFINAMENTO-4-dono.md §4): moldura, mini e balão saem do jogo. Idempotente — na
--    segunda vez nada mais casa. Ordem: registra no admin_log (por jogador: o que tinha e o que estava equipado),
--    desequipa, tira dos inventários, limpa o histórico do item (item_ledger e poco_giros apontam para item_defs)
--    e apaga a definição. O registro fica só no admin_log ('cosmetico.removido' por jogador, 'cosmetico.item_removido'
--    por item, com a definição completa para restaurar se o dono mudar de ideia).
-- ---------------------------------------------------------------------------------------------
INSERT INTO admin_log (action, target_id, ref, data)
SELECT 'cosmetico.removido', x.pid, 'rosa-do-destino',
       jsonb_build_object('motivo', 'Rosa do Destino retirada do catálogo (pedido do dono)',
                          'itens', coalesce(it.itens, '[]'::jsonb), 'equipados', coalesce(eq.slots, '{}'::jsonb))
  FROM (SELECT player_id AS pid FROM player_items WHERE item_key = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) AND quantity > 0
        UNION
        SELECT player_id FROM player_cosmetics
         WHERE moldura_avatar = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) OR moldura_mini = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) OR balao = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino'])) x
  LEFT JOIN LATERAL (SELECT jsonb_agg(jsonb_build_object('item', i.item_key, 'quantidade', i.quantity)) AS itens
                       FROM player_items i WHERE i.player_id = x.pid AND i.item_key = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) AND i.quantity > 0) it ON true
  LEFT JOIN LATERAL (SELECT jsonb_strip_nulls(jsonb_build_object(
                              'moldura_avatar', CASE WHEN c.moldura_avatar = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) THEN c.moldura_avatar END,
                              'moldura_mini', CASE WHEN c.moldura_mini = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) THEN c.moldura_mini END,
                              'balao', CASE WHEN c.balao = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) THEN c.balao END)) AS slots
                       FROM player_cosmetics c WHERE c.player_id = x.pid) eq ON true;

UPDATE player_cosmetics SET
  moldura_avatar = CASE WHEN moldura_avatar = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) THEN NULL ELSE moldura_avatar END,
  moldura_mini = CASE WHEN moldura_mini = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) THEN NULL ELSE moldura_mini END,
  balao = CASE WHEN balao = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) THEN NULL ELSE balao END,
  updated_at = now()
 WHERE moldura_avatar = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) OR moldura_mini = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']) OR balao = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']);

DELETE FROM player_items WHERE item_key = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']);
DELETE FROM item_ledger WHERE item_key = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']);
UPDATE poco_giros SET item_key = NULL WHERE item_key = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']);

INSERT INTO admin_log (action, ref, data)
SELECT 'cosmetico.item_removido', d.key, jsonb_build_object('motivo', 'Rosa do Destino retirada do catálogo (pedido do dono)',
       'definicao', to_jsonb(d))
  FROM item_defs d WHERE d.key = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']);
DELETE FROM item_defs WHERE key = ANY(ARRAY['cosmetico:moldura-rosa-destino', 'cosmetico:mini-rosa-destino', 'cosmetico:balao-rosa-destino']);


-- ---------------------------------------------------------------------------------------------
-- 10. Pedido do dono (17/10): estilo do nome (à moda do Discord), borda do perfil e mais balões.
--     • `efeito` passa a se chamar "Nome" na coleção: além dos três efeitos antigos, estilos com fonte + cor/gradiente
--       + efeito em meta.nome = {fonte, cores, efeito} (listas fixas em lib/devo/cosmeticos.ts; nada de CSS livre).
--     • Novo espaço `borda` (borda do perfil: card do Record e do miniperfil), meta.borda = {estilo, cores, animada}.
--     • Balões e bordas marcados meta.provisorio: desenhados em CSS até a arte pintada chegar do agente de arte
--       (public/images/cosmeticos/<id>/…); aí um UPDATE troca o asset para 'img:…' e a arte assume.
-- ---------------------------------------------------------------------------------------------
ALTER TABLE player_cosmetics ADD COLUMN IF NOT EXISTS borda text REFERENCES item_defs(key) ON UPDATE CASCADE ON DELETE SET NULL;

INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('cosmetico:nome-pergaminho-real', 'cosmetico', 'Pergaminho Real', 'Letras de chancelaria em tinta sépia e ouro baço.', 'incomum', false,
   '{"categoria": "efeito", "asset": "devo:nome/pergaminho-real", "nome": {"fonte": "real", "cores": ["#ece5d8", "#bab09f"], "efeito": "gradiente"}, "animado": false, "poco": true, "origem": "poco", "ordem": 10}'),
  ('cosmetico:nome-tinta-gotica', 'cosmetico', 'Tinta Gótica', 'O nome em letra negra, como num registro antigo.', 'comum', false,
   '{"categoria": "efeito", "asset": "devo:nome/tinta-gotica", "nome": {"fonte": "gotica", "cores": ["#d9d8d4"], "efeito": "nenhum"}, "animado": false, "poco": true, "origem": "poco", "ordem": 11}'),
  ('cosmetico:nome-fliperama', 'cosmetico', 'Fliperama', 'Letra de fliperama que pulsa devagar, verde de tela velha.', 'incomum', false,
   '{"categoria": "efeito", "asset": "devo:nome/fliperama", "nome": {"fonte": "pixel", "cores": ["#7cf2c8", "#2a7a5e"], "efeito": "pulso"}, "animado": true, "poco": true, "origem": "poco", "ordem": 12}'),
  ('cosmetico:nome-vela-funebre', 'cosmetico', 'Vela Fúnebre', 'Pergaminho à luz de vela: o brilho sobe e desce.', 'raro', false,
   '{"categoria": "efeito", "asset": "devo:nome/vela-funebre", "nome": {"fonte": "pergaminho", "cores": ["#f2d39b", "#c26a1c"], "efeito": "pulso"}, "animado": true, "poco": true, "origem": "poco", "ordem": 13}'),
  ('cosmetico:nome-corsario', 'cosmetico', 'Corsário', 'Letra de mapa de pirata, contornada como cartaz.', 'raro', false,
   '{"categoria": "efeito", "asset": "devo:nome/corsario", "nome": {"fonte": "pirata", "cores": ["#e2c27a", "#3a240c"], "efeito": "toon"}, "animado": false, "poco": true, "origem": "poco", "ordem": 14}'),
  ('cosmetico:nome-caligrafia-noturna', 'cosmetico', 'Caligrafia Noturna', 'Traço de pena com um halo de ametista.', 'raro', false,
   '{"categoria": "efeito", "asset": "devo:nome/caligrafia-noturna", "nome": {"fonte": "caligrafia", "cores": ["#f1e7e9", "#8a7cc8"], "efeito": "glow"}, "animado": false, "poco": true, "origem": "poco", "ordem": 15}'),
  ('cosmetico:nome-veu-ametista', 'cosmetico', 'Véu de Ametista', 'Capitulares com um reflexo que atravessa o nome.', 'raro', false,
   '{"categoria": "efeito", "asset": "devo:nome/veu-ametista", "nome": {"fonte": "decorativa", "cores": ["#c2b9ec", "#8a7cc8", "#efe9ff"], "efeito": "brilho"}, "animado": true, "poco": true, "origem": "poco", "ordem": 16}'),
  ('cosmetico:nome-champanhe', 'cosmetico', 'Aço Champanhe', 'Champanhe e aço em gradiente que corre devagar.', 'epico', false,
   '{"categoria": "efeito", "asset": "devo:nome/champanhe", "nome": {"fonte": "classica", "cores": ["#f3d48a", "#7f8fbf", "#fff4d6"], "efeito": "gradiente-movel"}, "animado": true, "poco": false, "origem": "semanal", "ordem": 17}'),
  ('cosmetico:nome-sangue-neon', 'cosmetico', 'Letreiro de Sangue', 'Neon vermelho de cassino, com uma falha de vez em quando.', 'epico', false,
   '{"categoria": "efeito", "asset": "devo:nome/sangue-neon", "nome": {"fonte": "impacto", "cores": ["#ff3a5c", "#a3121f"], "efeito": "neon"}, "animado": true, "poco": false, "origem": "deadly_vote", "ordem": 18}'),
  ('cosmetico:nome-aurora-arcana', 'cosmetico', 'Aurora Arcana', 'Ametista, rosa-seco e champanhe correndo pelo nome.', 'lendario', false,
   '{"categoria": "efeito", "asset": "devo:nome/aurora-arcana", "nome": {"fonte": "real", "cores": ["#8a7cc8", "#c98a95", "#e3d3ae"], "efeito": "gradiente-movel"}, "animado": true, "poco": false, "origem": "evento", "ordem": 19}'),
  ('cosmetico:borda-aco-escovado', 'cosmetico', 'Aço Escovado', 'Aço escuro com filete champanhe. Discreta.', 'comum', false,
   '{"categoria": "borda", "asset": "devo:borda/aco-escovado", "borda": {"estilo": "aco", "cores": ["#bab09f", "#8a7cc8"], "animada": false}, "animado": false, "poco": true, "origem": "poco", "ordem": 10, "provisorio": true}'),
  ('cosmetico:borda-veludo-carmesim', 'cosmetico', 'Veludo Carmesim', 'Veludo cor de vinho com filigrana dourada.', 'raro', false,
   '{"categoria": "borda", "asset": "devo:borda/veludo-carmesim", "borda": {"estilo": "veludo", "cores": ["#e3d3ae", "#5c1424"], "animada": false}, "animado": false, "poco": true, "origem": "poco", "ordem": 11, "provisorio": true}'),
  ('cosmetico:borda-nevoa-cemiterio', 'cosmetico', 'Névoa do Cemitério', 'Uma névoa fria que passa devagar atrás do nome.', 'raro', false,
   '{"categoria": "borda", "asset": "devo:borda/nevoa-cemiterio", "borda": {"estilo": "nevoa", "cores": ["#c9ccd6", "#2a2f3a"], "animada": true}, "animado": true, "poco": true, "origem": "poco", "ordem": 12, "provisorio": true}'),
  ('cosmetico:borda-vitral-capela', 'cosmetico', 'Vitral da Capela', 'Vitrais de capela com luz que respira.', 'epico', false,
   '{"categoria": "borda", "asset": "devo:borda/vitral-capela", "borda": {"estilo": "vitral", "cores": ["#8a7cc8", "#a3121f", "#2f5a8a"], "animada": true}, "animado": true, "poco": false, "origem": "semanal", "ordem": 13, "provisorio": true}'),
  ('cosmetico:borda-brasas', 'cosmetico', 'Brasas', 'Brasas subindo de um fundo em carvão.', 'epico', false,
   '{"categoria": "borda", "asset": "devo:borda/brasas", "borda": {"estilo": "brasas", "cores": ["#ffb36b", "#5c1a10", "#ff6a3d"], "animada": true}, "animado": true, "poco": false, "origem": "deadly_vote", "ordem": 14, "provisorio": true}'),
  ('cosmetico:borda-constelacao', 'cosmetico', 'Constelação', 'Céu de estrelas que piscam, ligadas por linhas finas.', 'lendario', false,
   '{"categoria": "borda", "asset": "devo:borda/constelacao", "borda": {"estilo": "constelacao", "cores": ["#e3d3ae", "#2a2448", "#c2b9ec"], "animada": true}, "animado": true, "poco": false, "origem": "evento", "ordem": 15, "provisorio": true}'),
  ('cosmetico:borda-circulo-arcano', 'cosmetico', 'Círculo Arcano', 'Um anel rúnico de ametista girando sem pressa.', 'arcano', false,
   '{"categoria": "borda", "asset": "devo:borda/circulo-arcano", "borda": {"estilo": "arcano", "cores": ["#c2b9ec", "#3b2f6b", "#8a7cc8"], "animada": true}, "animado": true, "poco": false, "origem": "evento", "ordem": 16, "provisorio": true}'),
  ('cosmetico:balao-cinza-fumaca', 'cosmetico', 'Cinza Fumaça', 'Fumaça fria com filete de aço.', 'comum', false,
   '{"categoria": "balao", "asset": "devo:balao/cinza-fumaca", "balao": {"fundo": "#1c1d22", "borda": "#5d6070", "texto": "#e6e7ec", "filete": "#9aa0b4"}, "animado": false, "poco": true, "origem": "poco", "ordem": 40, "provisorio": true}'),
  ('cosmetico:balao-aco-champanhe', 'cosmetico', 'Aço Champanhe', 'Aço escuro com filete champanhe.', 'incomum', false,
   '{"categoria": "balao", "asset": "devo:balao/aco-champanhe", "balao": {"fundo": "#2a2926", "borda": "#bab09f", "texto": "#f3eee4", "filete": "#e3d3ae"}, "animado": false, "poco": true, "origem": "poco", "ordem": 41, "provisorio": true}'),
  ('cosmetico:balao-veu-ametista', 'cosmetico', 'Véu de Ametista', 'Roxo profundo com um fio de ametista.', 'raro', false,
   '{"categoria": "balao", "asset": "devo:balao/veu-ametista", "balao": {"fundo": "#241d38", "borda": "#8a7cc8", "texto": "#efe9ff", "filete": "#c2b9ec"}, "animado": false, "poco": true, "origem": "poco", "ordem": 42, "provisorio": true}'),
  ('cosmetico:balao-tinta-vinho', 'cosmetico', 'Tinta de Vinho', 'Vinho escuro com borda de sangue.', 'raro', false,
   '{"categoria": "balao", "asset": "devo:balao/tinta-vinho", "balao": {"fundo": "#3a0f18", "borda": "#a3121f", "texto": "#f1e7e9", "filete": "#c98a95"}, "animado": false, "poco": true, "origem": "poco", "ordem": 43, "provisorio": true}'),
  ('cosmetico:balao-ouro-velho', 'cosmetico', 'Ouro Velho', 'Papel de cartório com moldura de ouro gasto.', 'epico', false,
   '{"categoria": "balao", "asset": "devo:balao/ouro-velho", "balao": {"fundo": "#e9dfc6", "borda": "#8a6a2a", "texto": "#2a2320", "filete": "#b8923a"}, "animado": false, "poco": false, "origem": "semanal", "ordem": 44, "provisorio": true}')
ON CONFLICT (key) DO NOTHING;

-- Aço Champanhe com mais contraste no gradiente (no miniperfil parecia texto comum). Só troca o valor antigo.
UPDATE item_defs SET meta = jsonb_set(meta, '{nome,cores}', '["#f3d48a", "#7f8fbf", "#fff4d6"]'::jsonb)
 WHERE key = 'cosmetico:nome-champanhe' AND meta->'nome'->'cores' = '["#e3d3ae", "#9aa0b4", "#fff6e0"]'::jsonb;


-- =============================================================================================
-- scripts/virtudes-migration.sql
-- =============================================================================================
-- Virtudes e Pontos de Potencial (DIRECAO-3 §2; docs/redesign/VIRTUDES.md). Idempotente.
-- Depende de scripts/fundacao-migration.sql (players.arcano/arcano_estagio, devo_config, admin_log).
-- Contrato: docs/redesign/FUNDACAO.md §13. Regra do dono: os números ficam aqui e na Mesa; o jogador só vê
-- rótulos qualitativos (afinidade, quanto acumulou, para onde pendeu).

-- P.P. acumulados no Estágio atual, por Virtude (o "nutriente" da metamorfose). A soma nunca passa do teto
-- do Estágio (devo_virtude_pp_add). Zeram na Evolução de Estágio.
CREATE TABLE IF NOT EXISTS virtude_pp (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  virtude text NOT NULL,
  pp numeric(12, 2) NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, virtude),
  CONSTRAINT virtude_pp_virtude_chk CHECK (virtude IN ('paus', 'copas', 'ouros', 'espadas', 'tacas', 'escudos')),
  CONSTRAINT virtude_pp_pp_chk CHECK (pp >= 0)
);

-- Atributos de fato (o que o bot usa): somam os ganhos de cada Evolução de Estágio.
CREATE TABLE IF NOT EXISTS virtude_nivel (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  virtude text NOT NULL,
  valor numeric(14, 2) NOT NULL DEFAULT 0,
  PRIMARY KEY (player_id, virtude),
  CONSTRAINT virtude_nivel_virtude_chk CHECK (virtude IN ('paus', 'copas', 'ouros', 'espadas', 'tacas', 'escudos'))
);

-- Livro de toda entrada de P.P.: pedido (o que a fonte quis dar) e aplicado (o que coube no teto).
-- idem_key: a mesma chave nunca soma duas vezes (ex.: 'jogo:<partida>', 'dv:<voto>:<jogador>:participacao').
CREATE TABLE IF NOT EXISTS virtude_pp_log (
  id bigserial PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  virtude text NOT NULL,
  pedido numeric(12, 2) NOT NULL,
  aplicado numeric(12, 2) NOT NULL,
  estagio integer NOT NULL,
  motivo text NOT NULL,
  ref text,
  actor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  idem_key text UNIQUE,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS virtude_pp_log_player_idx ON virtude_pp_log (player_id, at DESC);

-- Histórico de Evoluções de Estágio (quem disparou, quanto havia, como se espalhou).
CREATE TABLE IF NOT EXISTS virtude_evolucoes (
  id bigserial PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  arcano text,
  de_estagio integer NOT NULL,
  para_estagio integer NOT NULL,
  total numeric(12, 2) NOT NULL,
  acumulado jsonb NOT NULL DEFAULT '{}',
  ganhos jsonb NOT NULL DEFAULT '{}',
  actor_id uuid REFERENCES players(id) ON DELETE SET NULL,
  at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT virtude_evolucoes_estagio_chk CHECK (para_estagio = de_estagio + 1)
);
CREATE INDEX IF NOT EXISTS virtude_evolucoes_player_idx ON virtude_evolucoes (player_id, at DESC);

-- ---------------------------------------------------------------------------------------------
-- Configuração (PROVISÓRIA, editável pelo Owner na Mesa › Virtudes)
-- ---------------------------------------------------------------------------------------------
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('virtudes.afinidades', $json${"fonte":"Google Doc do dono \"Cópia de Upgrade Virtudes\" (lido em 16/10/2026). Ordem 1 = maior afinidade, 6 = menor; colunas paus, copas, ouros, espadas, tacas, escudos.","escala":[0.5,0.25,0.15,0.1,0.05,0.015],"ordem":{"louco":{"paus":6,"copas":3,"ouros":4,"espadas":1,"tacas":2,"escudos":5},"mago":{"paus":6,"copas":5,"ouros":2,"espadas":3,"tacas":1,"escudos":4},"sacerdotisa":{"paus":6,"copas":2,"ouros":3,"espadas":5,"tacas":1,"escudos":4},"imperatriz":{"paus":6,"copas":3,"ouros":4,"espadas":5,"tacas":1,"escudos":2},"imperador":{"paus":4,"copas":5,"ouros":6,"espadas":3,"tacas":2,"escudos":1},"hierofante":{"paus":5,"copas":6,"ouros":3,"espadas":2,"tacas":1,"escudos":4},"enamorados":{"paus":5,"copas":3,"ouros":4,"espadas":6,"tacas":2,"escudos":1},"carro":{"paus":3,"copas":2,"ouros":5,"espadas":1,"tacas":6,"escudos":4},"forca":{"paus":2,"copas":1,"ouros":6,"espadas":3,"tacas":5,"escudos":4},"eremita":{"paus":4,"copas":2,"ouros":1,"espadas":3,"tacas":6,"escudos":5},"fortuna":{"paus":4,"copas":6,"ouros":1,"espadas":5,"tacas":2,"escudos":3},"justica":{"paus":4,"copas":6,"ouros":2,"espadas":1,"tacas":5,"escudos":3},"enforcado":{"paus":1,"copas":5,"ouros":2,"espadas":6,"tacas":4,"escudos":3},"morte":{"paus":6,"copas":5,"ouros":2,"espadas":3,"tacas":1,"escudos":4},"temperanca":{"paus":1,"copas":2,"ouros":3,"espadas":4,"tacas":5,"escudos":6},"diabo":{"paus":6,"copas":1,"ouros":5,"espadas":4,"tacas":2,"escudos":3},"torre":{"paus":1,"copas":2,"ouros":4,"espadas":5,"tacas":6,"escudos":3},"estrela":{"paus":4,"copas":5,"ouros":3,"espadas":6,"tacas":1,"escudos":2},"lua":{"paus":6,"copas":5,"ouros":1,"espadas":4,"tacas":3,"escudos":2},"sol":{"paus":4,"copas":1,"ouros":5,"espadas":3,"tacas":6,"escudos":2},"julgamento":{"paus":3,"copas":2,"ouros":6,"espadas":1,"tacas":5,"escudos":4},"mundo":{"paus":4,"copas":6,"ouros":3,"espadas":5,"tacas":2,"escudos":1}},"divergencias":{"imperador":{"confirmar":true,"nota":"A lista do corpo do doc difere da tabela: lista dá Ouros ×0,25 (2º), Taças ×0,015 (6º) e Paus e Copas empatados em ×0,10; a tabela dá Taças 2º, Paus 4º, Copas 5º e Ouros 6º. Em uso: a tabela."},"lua":{"confirmar":true,"nota":"Aparece duas vezes no corpo com valores diferentes, e nenhuma das duas listas bate com a tabela. Tabela: Paus 6º, Copas 5º. As duas listas: Copas 6º, Paus 5º; a primeira ainda troca Taças (2º) e Escudos (3º). Em uso: a tabela."},"imperatriz":{"confirmar":true,"nota":"A lista dá Escudos ×0,50 e Taças ×0,25; a tabela dá Taças 1º e Escudos 2º. Em uso: a tabela."},"diabo":{"confirmar":true,"nota":"A lista dá Paus ×0,05 e Ouros ×0,015; a tabela dá Ouros 5º e Paus 6º. Em uso: a tabela."},"morte":{"confirmar":true,"nota":"O exemplo da introdução difere (Copas ×0,15, Ouros e Espadas empatados em ×0,10, Escudos ×0,05). A lista completa mais abaixo confere com a tabela. Em uso: a tabela."},"sol":{"confirmar":true,"nota":"A tabela foi cortada depois de Ouros. Espadas, Taças e Escudos vêm da lista do corpo (Escudos 2º, Espadas 3º, Taças 6º)."},"mundo":{"confirmar":true,"nota":"Fora da tabela: ordem tirada dos multiplicadores da lista. Os símbolos de Paus (deficiente, com ×0,10) e Copas (com ×0,015) contradizem os números; usamos os números."},"julgamento":{"confirmar":true,"nota":"Fora da tabela: ordem tirada dos multiplicadores da lista (os símbolos da lista não batem com os números)."},"torre":{"confirmar":false,"nota":"Confere com a tabela pelos multiplicadores, mas os símbolos da lista estão trocados e Espadas aparece como ×0,5 (provável ×0,05)."},"eremita":{"confirmar":false,"nota":"Confere com a tabela; Escudos aparece como ×0,5 (provável ×0,05)."},"estrela":{"confirmar":false,"nota":"Confere com a tabela; Paus aparece como ×0,010 (provável ×0,10)."},"temperanca":{"confirmar":false,"nota":"Confere com a tabela pelos multiplicadores; os símbolos da lista estão trocados."},"justica":{"confirmar":false,"nota":"Aparece duas vezes no corpo, com a mesma ordem; confere com a tabela."},"forca":{"confirmar":false,"nota":"Aparece duas vezes no corpo, com a mesma ordem; confere com a tabela."}}}$json$::jsonb, true,
   'Ordem de afinidade Arcano × Virtude (tabela do doc do dono). Divergências marcadas em "divergencias" para o dono confirmar.'),
  ('virtudes.estagios', '{"padrao": [{"estagio": 1, "minimo": 30, "teto": 100}, {"estagio": 2, "minimo": 60, "teto": 160}, {"estagio": 3, "minimo": 100, "teto": 240}, {"estagio": 4, "minimo": 150, "teto": 340}, {"estagio": 5, "minimo": 210, "teto": 460}], "porArcano": {}}'::jsonb, true,
   'PROVISÓRIO: mínimo e teto de P.P. por Estágio (o doc diz que o Arcano define; porArcano sobrescreve o padrão).'),
  ('virtudes.evolucao', '{"peso_direcao": 0.35, "fragmentos": 0}'::jsonb, true,
   'PROVISÓRIO: quanto o tipo de esforço inclina a distribuição (0 = só afinidade) e Fragmentos de Arcano gastos por Evolução.'),
  ('virtudes.fontes', '{"jogos": {"chess": {"virtude": "ouros", "vitoria": 3, "empate": 2, "derrota": 1}, "ink-run": {"virtude": "ouros", "vitoria": 3, "empate": 2, "derrota": 1}, "hot-bomb": {"virtude": "espadas", "vitoria": 3, "empate": 2, "derrota": 1}, "bluff": {"virtude": "escudos", "vitoria": 3, "empate": 2, "derrota": 1}}, "deadly_vote": {"participacao": {"paus": 2}, "sobreviveu": {"tacas": 2, "paus": 1}}}'::jsonb, true,
   'PROVISÓRIO: P.P. que cada partida da Sala de Jogos e cada Deadly Vote rendem, e em qual Virtude.')
ON CONFLICT (key) DO NOTHING;

-- Mínimo e teto do Estágio para o Arcano (porArcano > padrão; além do último Estágio vale o último).
CREATE OR REPLACE FUNCTION devo_virtude_limite(p_arcano text, p_estagio integer, OUT minimo numeric, OUT teto numeric, OUT ultimo boolean)
LANGUAGE plpgsql STABLE AS $$
DECLARE cfg jsonb; tab jsonb; e jsonb; maxe integer;
BEGIN
  SELECT value INTO cfg FROM devo_config WHERE key = 'virtudes.estagios';
  tab := cfg -> 'porArcano' -> coalesce(p_arcano, '');
  IF tab IS NULL OR jsonb_typeof(tab) <> 'array' OR jsonb_array_length(tab) = 0 THEN tab := cfg -> 'padrao'; END IF;
  IF tab IS NULL OR jsonb_typeof(tab) <> 'array' OR jsonb_array_length(tab) = 0 THEN
    tab := '[{"estagio": 1, "minimo": 30, "teto": 100}]'::jsonb;
  END IF;
  SELECT max((x ->> 'estagio')::int) INTO maxe FROM jsonb_array_elements(tab) x;
  SELECT x INTO e FROM jsonb_array_elements(tab) x WHERE (x ->> 'estagio')::int = least(p_estagio, maxe)
   ORDER BY (x ->> 'estagio')::int DESC LIMIT 1;
  IF e IS NULL THEN SELECT x INTO e FROM jsonb_array_elements(tab) x ORDER BY (x ->> 'estagio')::int DESC LIMIT 1; END IF;
  minimo := greatest(0, coalesce((e ->> 'minimo')::numeric, 0));
  teto := greatest(0, coalesce((e ->> 'teto')::numeric, 0));
  ultimo := p_estagio >= maxe;
END $$;

-- Soma P.P. numa Virtude respeitando o teto do Estágio (a SOMA das seis nunca passa dele). Retorna o
-- quanto foi aplicado (0 se já estava no teto). Com p_idem repetido, não soma de novo e devolve o aplicado
-- da primeira vez. Uma trava por jogador serializa as entradas.
CREATE OR REPLACE FUNCTION devo_virtude_pp_add(p_player uuid, p_virtude text, p_qtd numeric, p_motivo text,
                                               p_ref text DEFAULT NULL, p_actor uuid DEFAULT NULL, p_idem text DEFAULT NULL)
RETURNS numeric LANGUAGE plpgsql AS $$
DECLARE v_arcano text; v_estagio integer; v_teto numeric; v_total numeric; v_apl numeric; v_prev numeric;
BEGIN
  IF p_virtude IS NULL OR p_virtude NOT IN ('paus', 'copas', 'ouros', 'espadas', 'tacas', 'escudos') THEN
    RAISE EXCEPTION 'VIRTUDE_DESCONHECIDA';
  END IF;
  IF p_qtd IS NULL OR p_qtd <= 0 OR p_qtd > 1000 THEN RAISE EXCEPTION 'QUANTIDADE_INVALIDA'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('devo-virtudes:' || p_player::text));
  IF p_idem IS NOT NULL THEN
    SELECT aplicado INTO v_prev FROM virtude_pp_log WHERE idem_key = p_idem;
    IF FOUND THEN RETURN v_prev; END IF;
  END IF;
  SELECT arcano, arcano_estagio INTO v_arcano, v_estagio FROM players WHERE id = p_player;
  IF NOT FOUND THEN RAISE EXCEPTION 'JOGADOR_DESCONHECIDO'; END IF;
  SELECT l.teto INTO v_teto FROM devo_virtude_limite(v_arcano, v_estagio) l;
  SELECT coalesce(sum(pp), 0) INTO v_total FROM virtude_pp WHERE player_id = p_player;
  v_apl := round(least(p_qtd, greatest(0, v_teto - v_total)), 2);
  IF v_apl > 0 THEN
    INSERT INTO virtude_pp (player_id, virtude, pp) VALUES (p_player, p_virtude, v_apl)
    ON CONFLICT (player_id, virtude) DO UPDATE SET pp = virtude_pp.pp + EXCLUDED.pp, updated_at = now();
  END IF;
  INSERT INTO virtude_pp_log (player_id, virtude, pedido, aplicado, estagio, motivo, ref, actor_id, idem_key)
  VALUES (p_player, p_virtude, round(p_qtd, 2), v_apl, v_estagio, left(coalesce(p_motivo, 'sistema'), 60), p_ref, p_actor, p_idem);
  RETURN v_apl;
END $$;


-- =============================================================================================
-- scripts/corporacoes-migration.sql
-- =============================================================================================
-- Corporações (DIRECAO-3 §2; diálogo da Melissa em docs/redesign/SISTEMAS-texto-do-dono.txt).
-- Depende de scripts/fundacao-migration.sql (players, devo_config, card_deliveries, arcade_profiles, admin_log)
-- e de scripts/salao-migration.sql (cartas presas no Salão não podem ser transferidas).
-- Idempotente: rodar duas vezes não quebra nem duplica.
--
-- Regras que o BANCO garante (além do servidor em lib/devo/corporacoes-server.ts):
--   · um Record está em no máximo UMA Corporação (PK de corporacao_membros = player_id);
--   · uma Corporação tem exatamente um líder (índice único parcial);
--   · no máximo um pedido de entrada pendente por Record, e uma fundação em análise por fundador;
--   · nome único entre as Corporações em análise ou ativas (sem diferenciar maiúsculas);
--   · uma carta (uid do save) sai do remetente uma vez só (índice único (de_id, card_uid)); o /api/save descarta
--     os uids transferidos, então uma cópia velha do save não ressuscita a carta;
--   · Tempo pago/devolvido passa por corporacao_movimentos com idem_key único (fundar cobra uma vez);
--   · a classificação (oficial / necro) só muda com um ator da equipe superior (gatilho corporacao_classificacao_guard).

-- ---------------------------------------------------------------------------------------------
-- 1. Corporações
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS corporacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Código de identificação (gerado na aprovação). É o que se digita na página para pedir entrada.
  codigo text UNIQUE,
  nome text NOT NULL,
  lema text,
  -- Brasão: forma + cor da paleta (escolhidos na fundação; ver lib/devo/corporacoes.ts).
  brasao_forma text NOT NULL DEFAULT 'escudo',
  brasao_cor text NOT NULL DEFAULT 'aco',
  -- pendente (aguarda aprovação administrativa) → ativa | recusada | cancelada; ativa → dissolvida.
  status text NOT NULL DEFAULT 'pendente',
  -- Status legal (Código da Companhia): oficial | necro (Necro-Corporação, ilegal). Só a equipe classifica.
  classificacao text NOT NULL DEFAULT 'oficial',
  classificacao_nota text,
  classificada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  classificada_at timestamptz,
  -- PROVISÓRIO ("Corporações Globais"): local | global. Só rótulo por enquanto.
  escopo text NOT NULL DEFAULT 'local',
  fundador_id uuid REFERENCES players(id) ON DELETE SET NULL,
  -- Tempo pago na fundação (minutos) e requisitos do perfil no momento do pedido (para a avaliação).
  custo_pago integer NOT NULL DEFAULT 0,
  requisitos jsonb NOT NULL DEFAULT '[]'::jsonb,
  decisao_nota text,
  decidida_por uuid REFERENCES players(id) ON DELETE SET NULL,
  decidida_at timestamptz,
  dissolvida_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporacoes_status_chk CHECK (status IN ('pendente', 'ativa', 'recusada', 'cancelada', 'dissolvida')),
  CONSTRAINT corporacoes_classificacao_chk CHECK (classificacao IN ('oficial', 'necro')),
  CONSTRAINT corporacoes_escopo_chk CHECK (escopo IN ('local', 'global')),
  CONSTRAINT corporacoes_nome_chk CHECK (char_length(nome) BETWEEN 3 AND 40),
  CONSTRAINT corporacoes_custo_chk CHECK (custo_pago >= 0)
);
-- Chave do envio do formulário de fundação (toque duplo / rede instável não cria nem cobra duas vezes).
ALTER TABLE corporacoes ADD COLUMN IF NOT EXISTS envio_idem text;
CREATE UNIQUE INDEX IF NOT EXISTS corporacoes_envio_idx ON corporacoes (fundador_id, envio_idem) WHERE envio_idem IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS corporacoes_nome_idx ON corporacoes (lower(nome)) WHERE status IN ('pendente', 'ativa');
CREATE UNIQUE INDEX IF NOT EXISTS corporacoes_fundador_pendente_idx ON corporacoes (fundador_id) WHERE status = 'pendente';
CREATE INDEX IF NOT EXISTS corporacoes_status_idx ON corporacoes (status, created_at);

-- ---------------------------------------------------------------------------------------------
-- 2. Membros (um Record, uma Corporação)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS corporacao_membros (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  corporacao_id uuid NOT NULL REFERENCES corporacoes(id) ON DELETE CASCADE,
  cargo text NOT NULL DEFAULT 'membro',
  entrou_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporacao_membros_cargo_chk CHECK (cargo IN ('lider', 'vice', 'membro'))
);
CREATE UNIQUE INDEX IF NOT EXISTS corporacao_membros_lider_idx ON corporacao_membros (corporacao_id) WHERE cargo = 'lider';
CREATE INDEX IF NOT EXISTS corporacao_membros_corp_idx ON corporacao_membros (corporacao_id);

-- ---------------------------------------------------------------------------------------------
-- 3. Pedidos de entrada (pelo código ou por convite de um membro comum) → líder ou vice decide
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS corporacao_pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  corporacao_id uuid NOT NULL REFERENCES corporacoes(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  origem text NOT NULL DEFAULT 'codigo',
  convidado_por uuid REFERENCES players(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pendente',
  decidido_por uuid REFERENCES players(id) ON DELETE SET NULL,
  decidido_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporacao_pedidos_origem_chk CHECK (origem IN ('codigo', 'convite')),
  CONSTRAINT corporacao_pedidos_status_chk CHECK (status IN ('pendente', 'aprovado', 'recusado', 'cancelado'))
);
CREATE UNIQUE INDEX IF NOT EXISTS corporacao_pedidos_pendente_idx ON corporacao_pedidos (player_id) WHERE status = 'pendente';
CREATE INDEX IF NOT EXISTS corporacao_pedidos_corp_idx ON corporacao_pedidos (corporacao_id, status);

-- ---------------------------------------------------------------------------------------------
-- 4. Convites diretos (de um membro para um Record)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS corporacao_convites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  corporacao_id uuid NOT NULL REFERENCES corporacoes(id) ON DELETE CASCADE,
  de_id uuid REFERENCES players(id) ON DELETE SET NULL,
  para_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pendente',
  respondido_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporacao_convites_status_chk CHECK (status IN ('pendente', 'aceito', 'recusado', 'cancelado'))
);
CREATE UNIQUE INDEX IF NOT EXISTS corporacao_convites_pendente_idx ON corporacao_convites (corporacao_id, para_id) WHERE status = 'pendente';
CREATE INDEX IF NOT EXISTS corporacao_convites_para_idx ON corporacao_convites (para_id, status);

-- ---------------------------------------------------------------------------------------------
-- 5. Transferência de cartas entre membros (vantagem da Corporação)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS corporacao_transferencias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  corporacao_id uuid REFERENCES corporacoes(id) ON DELETE SET NULL,
  de_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  para_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  card_uid text NOT NULL,
  card_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporacao_transferencias_chk CHECK (de_id <> para_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS corporacao_transferencias_carta_idx ON corporacao_transferencias (de_id, card_uid);
CREATE INDEX IF NOT EXISTS corporacao_transferencias_corp_idx ON corporacao_transferencias (corporacao_id, created_at DESC);

-- ---------------------------------------------------------------------------------------------
-- 6. Rivalidades (PROVISÓRIO: "Corporações Rivais" — só estrutura e rótulo por enquanto)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS corporacao_rivalidades (
  a_id uuid NOT NULL REFERENCES corporacoes(id) ON DELETE CASCADE,
  b_id uuid NOT NULL REFERENCES corporacoes(id) ON DELETE CASCADE,
  nota text,
  provisorio boolean NOT NULL DEFAULT true,
  criada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (a_id, b_id),
  CONSTRAINT corporacao_rivalidades_ordem_chk CHECK (a_id < b_id)
);

-- ---------------------------------------------------------------------------------------------
-- 7. Estado do Record no sistema (apresentação da Companhia vista) e livro de Tempo
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS corporacao_estado (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  apresentado_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS corporacao_movimentos (
  id bigserial PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  -- Minutos: negativo = débito (sai do pulso na hora), positivo = crédito (livro-caixa do Tempo).
  minutos integer NOT NULL,
  motivo text NOT NULL,
  ref uuid,
  idem_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporacao_movimentos_chk CHECK (minutos <> 0)
);
CREATE INDEX IF NOT EXISTS corporacao_movimentos_player_idx ON corporacao_movimentos (player_id, created_at DESC);

-- ---------------------------------------------------------------------------------------------
-- 8. Guarda da classificação: oficial ↔ necro só com ator Owner/Anfitrião (devo.actor de txAs)
-- ---------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION devo_corporacao_classificacao_guard() RETURNS trigger AS $$
DECLARE
  ator uuid := nullif(current_setting('devo.actor', true), '')::uuid;
  cargo text;
BEGIN
  IF NEW.classificacao IS DISTINCT FROM OLD.classificacao THEN
    SELECT role INTO cargo FROM players WHERE id = ator;
    IF cargo IS NULL OR cargo NOT IN ('owner', 'anfitriao', 'admin') THEN
      RAISE EXCEPTION 'CORP_CLASSIFICACAO_NEGADA';
    END IF;
    NEW.classificada_por := ator;
    NEW.classificada_at := now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS corporacao_classificacao_guard ON corporacoes;
CREATE TRIGGER corporacao_classificacao_guard BEFORE UPDATE ON corporacoes
  FOR EACH ROW EXECUTE FUNCTION devo_corporacao_classificacao_guard();

-- ---------------------------------------------------------------------------------------------
-- 9. Configuração PROVISÓRIA (editável pelo Owner em /api/staff config.definir). Não sobrescreve.
-- ---------------------------------------------------------------------------------------------
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('corporacoes.criacao',
   '{"custo_minutos": 360, "reserva_minutos": 120, "devolver_se_recusada": true, "max_membros": 12,
     "requisitos": {"deadly_votes_sobrevividos": 1, "dias_de_registro": 0, "cartas_minimas": 3}}'::jsonb,
   true, 'PROVISÓRIO: Tempo para fundar (minutos, pago no pedido; devolvido se a Companhia recusar), Tempo que o pulso precisa manter depois de pagar, limite de membros e requisitos do perfil avaliados pela equipe.'),
  ('corporacoes.perfil_visivel',
   '["personagem", "registro_desde", "deadly_votes", "cartas", "aparencia"]'::jsonb,
   true, 'PROVISÓRIO: partes do perfil do candidato que o líder/vice vê durante o pedido de entrada (personagem, registro_desde, deadly_votes, cartas, aparencia). Nunca cargo, karma, senha ou e-mail.'),
  ('corporacoes.transferencia',
   '{"por_dia": 5}'::jsonb,
   true, 'PROVISÓRIO: cartas que um membro pode transferir por dia (horário de Brasília).'),
  ('corporacoes.codigo_regras',
   '{"titulo": "Código da Companhia de Despertados", "artigos": [
      "[PROVISÓRIO] I. Toda Corporação se registra na Companhia e mantém o código de identificação em dia.",
      "[PROVISÓRIO] II. Nenhuma Corporação pode sabotar Deadly Votes, fraudar trocas ou coagir Records a entrar ou permanecer.",
      "[PROVISÓRIO] III. Cartas transferidas entre membros não podem ser revendidas para quem está fora da Corporação no mesmo dia.",
      "[PROVISÓRIO] IV. Líder e vice-líder respondem pelos atos da Corporação diante da Companhia.",
      "[PROVISÓRIO] V. A violação deste código classifica a Corporação como Necro-Corporação."
    ]}'::jsonb,
   true, 'PROVISÓRIO: texto do código de regras da Companhia (o dono escreve o definitivo).'),
  ('corporacoes.jogos_coletivos',
   '[{"id": "vigilia", "titulo": "Vigília Coletiva", "descricao": "[PROVISÓRIO] Um jogo especial em que a Corporação inteira divide o mesmo relógio.", "min_membros": 3},
     {"id": "torneio", "titulo": "Torneio entre Corporações", "descricao": "[PROVISÓRIO] Disputa entre Corporações oficiais, com prêmios para todos os membros.", "min_membros": 4}]'::jsonb,
   true, 'PROVISÓRIO: jogos coletivos especiais (só dados; a página mostra "em breve").')
ON CONFLICT (key) DO NOTHING;


-- =============================================================================================
-- scripts/narrativa-migration.sql
-- =============================================================================================
-- Narrativa e progressão (DIRECAO-3 §1, §2): progresso de cenas de diálogo e efeitos aplicados uma vez só.
-- Idempotente. Depende de fundacao-migration.sql (players, devo_config). Contrato: docs/redesign/DIALOGO.md.

-- Em que passo o jogador parou em cada cena (retomar onde parou) e se já terminou.
CREATE TABLE IF NOT EXISTS dialog_progress (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  scene_id text NOT NULL,
  step integer NOT NULL DEFAULT 0,
  done_at timestamptz,
  started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, scene_id),
  CONSTRAINT dialog_progress_scene_chk CHECK (scene_id ~ '^[a-z0-9-]{2,60}$'),
  CONSTRAINT dialog_progress_step_chk CHECK (step >= 0 AND step < 10000)
);

-- Escolhas feitas e efeitos aplicados. A chave primária garante: cada efeito vale UMA vez por jogador.
--   key = 'e:<escolha>' (escolha de uma opção só: a primeira vale), 'e:<escolha>:<n>' (modo explorar),
--         'p:<efeito>' (passo de efeito), 'fim' (efeitos ao concluir).
CREATE TABLE IF NOT EXISTS dialog_events (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  scene_id text NOT NULL,
  key text NOT NULL,
  option_index integer,
  applied jsonb NOT NULL DEFAULT '[]'::jsonb,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, scene_id, key),
  CONSTRAINT dialog_events_key_chk CHECK (key ~ '^(fim|[ep]:[a-z0-9-]{1,60}(:[0-9]{1,2})?)$')
);
CREATE INDEX IF NOT EXISTS dialog_events_scene_idx ON dialog_events (scene_id, at DESC);

-- Valores do dono ainda não definidos ("X quantidade de tempo"): PROVISÓRIOS, editáveis pelo Owner.
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('narrativa.galo_casa.tempo_min', '60'::jsonb, true, 'PROVISÓRIO: minutos que o Galo transfere na opção "Galo…?" (texto do dono: "X quantidade de tempo").'),
  ('narrativa.melissa_corporacoes.multa_min', '-90'::jsonb, false, 'Minutos retirados do Shuffler na opção da Necro-Corporação (negativo = tira). Regra do dono: 1 hora e 30.'),
  ('narrativa.galo_casa.explorar_min', '2'::jsonb, true, 'PROVISÓRIO: quantos sistemas novos o jogador abre antes da visita do Galo ficar disponível.')
ON CONFLICT (key) DO NOTHING;
-- A regra do dono é 1h30: troca o valor provisório antigo (30 min) em quem nunca o editou.
UPDATE devo_config SET value = '-90'::jsonb, provisional = false, note = 'Minutos retirados do Shuffler na opção da Necro-Corporação (negativo = tira). Regra do dono: 1 hora e 30.'
 WHERE key = 'narrativa.melissa_corporacoes.multa_min' AND value = '-30'::jsonb AND updated_by IS NULL;


-- =============================================================================================
-- scripts/calendario-migration.sql
-- =============================================================================================
-- Grandioso Calendário Devo (texto do dono: docs/redesign/CALENDARIO-dono.md).
-- Depende de scripts/fundacao-migration.sql (players, devo_config, item_defs, card_deliveries, arcade_profiles,
-- admin_log) e de scripts/virtudes-migration.sql (P.P. do check-in).
-- Idempotente: rodar duas vezes não quebra nem duplica.
--
-- Regras que o BANCO garante (além do servidor em lib/devo/calendario-server.ts):
--   · um check-in por jogador, por dia (horário de Brasília) e por tipo: PK (player_id, dia, tipo) — toque duplo,
--     duas abas ou rede instável não resgatam duas vezes ('diario' e cada 'evento:<id>' são tipos separados);
--   · o ciclo de 7 dias só anda com um resgate (a posição do dia fica gravada na linha do resgate);
--   · eventos removidos ficam com removido_at (não voltam ao rodar a migração de novo: os da migração têm slug).

-- ---------------------------------------------------------------------------------------------
-- 1. Eventos programados
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS calendario_eventos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Eventos que vêm da migração/seed (feriados): a chave impede duplicar ou ressuscitar ao rodar de novo.
  slug text UNIQUE,
  titulo text NOT NULL,
  descricao text NOT NULL DEFAULT '',
  -- Datas no calendário de Brasília. `anual` repete todo ano no mesmo dia/mês (Natal, Halloween).
  inicio date NOT NULL,
  fim date NOT NULL,
  anual boolean NOT NULL DEFAULT false,
  -- "Fique atento" (atencao) · "Dia de folga" (folga) · sem destaque (normal).
  enfase text NOT NULL DEFAULT 'normal',
  -- Espaço da arte: caminho em /images/… ou URL https (opcional; sem arte → placa ornamental).
  arte text,
  -- Check-in extra do evento (datas comemorativas): { "titulo": "…", "recompensas": [Recompensa, …] } ou NULL.
  -- Recompensa = {"tipo":"pp","quantidade":n} | {"tipo":"item","item":"<chave>","quantidade":n}
  --             | {"tipo":"tempo","minutos":n} | {"tipo":"carta","raridade":"incomum"}
  checkin jsonb,
  criado_por uuid REFERENCES players(id) ON DELETE SET NULL,
  atualizado_por uuid REFERENCES players(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  removido_at timestamptz,
  CONSTRAINT calendario_eventos_enfase_chk CHECK (enfase IN ('atencao', 'folga', 'normal')),
  CONSTRAINT calendario_eventos_datas_chk CHECK (fim >= inicio AND fim - inicio <= 31),
  CONSTRAINT calendario_eventos_titulo_chk CHECK (char_length(titulo) BETWEEN 2 AND 60),
  CONSTRAINT calendario_eventos_descricao_chk CHECK (char_length(descricao) <= 240),
  CONSTRAINT calendario_eventos_checkin_chk CHECK (checkin IS NULL OR jsonb_typeof(checkin->'recompensas') = 'array')
);
CREATE INDEX IF NOT EXISTS calendario_eventos_inicio_idx ON calendario_eventos (inicio) WHERE removido_at IS NULL;

-- ---------------------------------------------------------------------------------------------
-- 2. Check-ins (diário e de evento)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS calendario_checkins (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  -- Dia do check-in no horário de Brasília.
  dia date NOT NULL,
  -- 'diario' (ciclo de 7 dias) ou 'evento:<id do evento>'.
  tipo text NOT NULL,
  evento_id uuid REFERENCES calendario_eventos(id) ON DELETE SET NULL,
  -- Início da ocorrência do evento (num evento anual, a do ano): conta os resgates daquela edição.
  ocorrencia date,
  -- Diário: dia do ciclo (1..7). Evento: n-ésimo resgate daquela ocorrência (1..).
  posicao smallint NOT NULL,
  recompensa jsonb NOT NULL,
  -- O que de fato entrou (P.P. que couberam, carta sorteada, minutos…), para a Mesa e o teste.
  aplicado jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, dia, tipo),
  CONSTRAINT calendario_checkins_tipo_chk CHECK (tipo = 'diario' OR tipo ~ '^evento:[0-9a-f-]{36}$'),
  CONSTRAINT calendario_checkins_posicao_chk CHECK (posicao BETWEEN 1 AND 32)
);
CREATE INDEX IF NOT EXISTS calendario_checkins_ultimo_idx ON calendario_checkins (player_id, tipo, dia DESC);

-- ---------------------------------------------------------------------------------------------
-- 3. Configuração (Owner edita em Ajustes ou na seção Calendário da Mesa)
-- ---------------------------------------------------------------------------------------------
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('calendario.checkin.ciclo',
   '[{"tipo": "pp", "quantidade": 50},
     {"tipo": "pp", "quantidade": 75},
     {"tipo": "item", "item": "fragmento_arcano", "quantidade": 2},
     {"tipo": "tempo", "minutos": 120},
     {"tipo": "item", "item": "dracma_comum", "quantidade": 5},
     {"tipo": "item", "item": "dracma_incomum", "quantidade": 2},
     {"tipo": "carta", "raridade": "incomum"}]'::jsonb,
   false, 'Texto do dono (17/10): Dia 1: 50 PP · Dia 2: 75 PP · Dia 3: +2 Fragmentos Arcanos · Dia 4: +2 Horas · Dia 5: +5 Dracmas Comuns · Dia 6: +2 Dracmas Incomuns · Dia 7: Carta Incomum.'),
  ('calendario.checkin.regras',
   '{"falta": "pausa", "pp_virtude": "arcano", "pp_virtude_padrao": "paus"}'::jsonb,
   true, 'PROVISÓRIO (decisão para o dono): falta = "pausa" (perder um dia não zera; o ciclo continua de onde parou) ou "reinicia" (volta ao Dia 1). P.P. do check-in vão para a Virtude de afinidade Excelente do Arcano do jogador; sem Arcano, para pp_virtude_padrao.'),
  ('desbloqueio.livres',
   '["calendario"]'::jsonb,
   true, 'PROVISÓRIO: sistemas liberados para todo jogador desde o início (sem tutorial). O Calendário entra aqui porque o check-in diário puxa a volta diária.')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 4. Datas comemorativas iniciais (o Owner edita ou remove pela Mesa; removidas não voltam)
-- ---------------------------------------------------------------------------------------------
INSERT INTO calendario_eventos (slug, titulo, descricao, inicio, fim, anual, enfase) VALUES
  ('natal', 'Natal', 'As luzes ficam acesas até tarde e quase ninguém tem pressa.', '2026-12-25', '2026-12-25', true, 'folga'),
  ('halloween', 'Halloween', 'Máscaras demais pelas ruas. Repare em quem está por trás delas.', '2026-10-31', '2026-10-31', true, 'atencao'),
  ('festa-junina', 'Festa Junina', 'Fogueira, quadrilha e bandeirinhas.', '2027-06-24', '2027-06-24', true, 'folga'),
  ('carnaval-2027', 'Carnaval', 'Quatro dias de festa pelas ruas.', '2027-02-06', '2027-02-09', false, 'folga')
ON CONFLICT (slug) DO NOTHING;

-- Arte pintada das datas comemorativas (infra/arte → public/images/calendario/<nome>-{256,512,768,1024}.webp).
-- Só preenche quando ainda não há arte (não sobrescreve a escolha do Owner).
UPDATE calendario_eventos SET arte = '/images/calendario/' || slug || '-512.webp'
 WHERE slug IN ('natal', 'halloween') AND arte IS NULL;
UPDATE calendario_eventos SET arte = '/images/calendario/carnaval-512.webp'
 WHERE slug = 'carnaval-2027' AND arte IS NULL;


-- =============================================================================================
-- scripts/cartas-raridade-migration.sql
-- =============================================================================================
-- Cartas DEVO: raridade Ultra Rara (pedido do dono 17/10) e as duas secretas (Única, Promocional).
-- Ordem: comum < incomum < rara < ultra_rara < lendaria  (+ unica, promocional, acima e fora das recompensas).
-- Fonte das raridades no código: lib/devo/cards.ts (RARITY_META). Idempotente: rodar duas vezes não quebra.
--
-- Até aqui nenhuma tabela restringia a raridade da carta (o servidor sempre grava a raridade de getCard()).
-- Agora o Salão (lotes e Mercado) só aceita as 7 raridades conhecidas. Nenhuma carta muda de raridade.

ALTER TABLE salao_lotes DROP CONSTRAINT IF EXISTS salao_lotes_card_rarity_chk;
ALTER TABLE salao_lotes ADD CONSTRAINT salao_lotes_card_rarity_chk
  CHECK (card_rarity IN ('comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional'));

ALTER TABLE salao_mercado DROP CONSTRAINT IF EXISTS salao_mercado_card_rarity_chk;
ALTER TABLE salao_mercado ADD CONSTRAINT salao_mercado_card_rarity_chk
  CHECK (card_rarity IN ('comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional'));

-- Nota da configuração da Bandeja: a escala de raridade mínima agora tem a Ultra Rara (o valor não muda).
UPDATE devo_config
   SET note = 'PROVISÓRIO: raridade mínima das cartas (comum < incomum < rara < ultra_rara < lendaria; unica e promocional acima), vagas por edição, lotes ativos por jogador, lance mínimo e incremento padrão (minutos de Tempo) e Tempo mínimo que o pulso precisa manter depois de pagar.'
 WHERE key = 'salao.bandeja' AND note LIKE '%comum < incomum < rara < lendaria)%';


-- =============================================================================================
-- scripts/dv-recompensas-migration.sql
-- =============================================================================================
-- Deadly Vote: recompensa "Arcano" e recompensas individuais (várias para o mesmo participante).
-- Idempotente: pode rodar quantas vezes quiser.

-- 1. O recurso 'arcano' (chave = id do Arcano, quantidade 1) nas recompensas planejadas e nas propostas.
ALTER TABLE deadly_vote_prizes DROP CONSTRAINT IF EXISTS dv_prize_resource_chk;
ALTER TABLE deadly_vote_prizes ADD CONSTRAINT dv_prize_resource_chk CHECK (resource IN ('item', 'tempo', 'carta', 'convite', 'arcano'));
ALTER TABLE deadly_vote_prizes DROP CONSTRAINT IF EXISTS dv_prize_key_chk;
ALTER TABLE deadly_vote_prizes ADD CONSTRAINT dv_prize_key_chk CHECK ((resource IN ('item', 'carta', 'arcano')) = (resource_key IS NOT NULL));

ALTER TABLE reward_proposals DROP CONSTRAINT IF EXISTS reward_resource_chk;
ALTER TABLE reward_proposals ADD CONSTRAINT reward_resource_chk CHECK (resource IN ('item', 'tempo', 'carta', 'convite', 'arcano'));
ALTER TABLE reward_proposals DROP CONSTRAINT IF EXISTS reward_key_chk;
ALTER TABLE reward_proposals ADD CONSTRAINT reward_key_chk CHECK ((resource IN ('item', 'carta', 'arcano')) = (resource_key IS NOT NULL));

-- 2. Recompensas individuais por participante, além da recompensa geral do caso.
CREATE TABLE IF NOT EXISTS deadly_vote_entry_prizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vote_id uuid NOT NULL REFERENCES deadly_votes(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  resource text NOT NULL,
  resource_key text,
  quantity integer NOT NULL CHECK (quantity > 0 AND quantity <= 1000000),
  label text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT dv_entry_prize_resource_chk CHECK (resource IN ('item', 'tempo', 'carta', 'convite', 'arcano')),
  CONSTRAINT dv_entry_prize_key_chk CHECK ((resource IN ('item', 'carta', 'arcano')) = (resource_key IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS dv_entry_prizes_vote_idx ON deadly_vote_entry_prizes (vote_id, player_id);


-- =============================================================================================
-- scripts/casa-migration.sql
-- =============================================================================================
-- Casa: Confecção de Cartas, Pacotes e o peso máximo de cartas do Deadly Vote (texto do dono:
-- docs/redesign/CASA-CONFECCAO-dono.md). Depende de scripts/fundacao-migration.sql (players, item_defs,
-- devo_config, card_deliveries) e de scripts/deadly-votes-migration.sql.
-- Idempotente: rodar duas vezes não quebra nem duplica.
--
-- Regras que o BANCO garante (além do servidor em lib/devo/casa-server.ts):
--   · uma tentativa por idem_key (toque duplo não cobra duas vezes);
--   · uma carta (uid) entra em no máximo uma tentativa (índice único sobre os materiais);
--   · um aprimoramento por nível e jogador (PK), uma abertura por idem_key.

-- ---------------------------------------------------------------------------------------------
-- 1. Peso máximo de cartas por Deadly Vote (soma dos pesos que cada Record leva; NULL = sem limite)
-- ---------------------------------------------------------------------------------------------
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS peso_maximo integer;
ALTER TABLE deadly_votes DROP CONSTRAINT IF EXISTS deadly_votes_peso_chk;
ALTER TABLE deadly_votes ADD CONSTRAINT deadly_votes_peso_chk CHECK (peso_maximo IS NULL OR peso_maximo BETWEEN 1 AND 99);

-- ---------------------------------------------------------------------------------------------
-- 2. Itens: Pacotes (kind novo 'pacote') e o Molde de Xadrez (item estético do pacote)
-- ---------------------------------------------------------------------------------------------
ALTER TABLE item_defs DROP CONSTRAINT IF EXISTS item_defs_kind_chk;
ALTER TABLE item_defs ADD CONSTRAINT item_defs_kind_chk
  CHECK (kind IN ('moeda', 'essencia', 'chave', 'fragmento', 'capsula', 'cosmetico', 'convite', 'outro', 'pacote'));

INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('pacote:xadrez', 'pacote', 'Pacote Raro: Coleção de Xadrez',
   'Um pacote dedicado a cartas inspiradas no xadrez. Elegante, estratégico e genial — uma coleção digna de quem sabe jogar muito além do tabuleiro.',
   'raro', true, '{"pacote": "xadrez"}'),
  ('estetico:molde_xadrez', 'outro', 'Molde de Xadrez', 'Item estético da Coleção de Xadrez.', 'raro', true, '{"colecao": "xadrez"}')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 3. Confecção de Cartas
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS confeccao_mesas (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  nivel integer NOT NULL DEFAULT 1 CHECK (nivel BETWEEN 1 AND 6),
  atualizada_em timestamptz NOT NULL DEFAULT now()
);

-- Cada aprimoramento pago (o Tempo sai do pulso na mesma transação).
CREATE TABLE IF NOT EXISTS confeccao_aprimoramentos (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  nivel integer NOT NULL CHECK (nivel BETWEEN 2 AND 6),
  minutos integer NOT NULL CHECK (minutos >= 0),
  em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, nivel)
);

-- Tentativas (andamento e histórico). materiais = [{uid, cardId}] das cartas tiradas do save.
-- modo: 'raridade' (N cartas da mesma raridade) · 'receita' (combinação exata) · 'experimento' (combinação sem receita).
-- status: 'andamento' → 'sucesso' | 'falha' | 'sem_receita' (as cartas do experimento voltam por card_deliveries).
CREATE TABLE IF NOT EXISTS confeccao_tentativas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  modo text NOT NULL CHECK (modo IN ('raridade', 'receita', 'experimento')),
  alvo text,
  receita_id text,
  -- Receita: a carta que a combinação promete (gravada no início; a receita pode mudar depois).
  resultado_previsto text,
  materiais jsonb NOT NULL,
  minutos integer NOT NULL CHECK (minutos >= 0),
  chance integer NOT NULL CHECK (chance BETWEEN 0 AND 100),
  nivel_mesa integer NOT NULL,
  criada_em timestamptz NOT NULL DEFAULT now(),
  pronta_em timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'andamento' CHECK (status IN ('andamento', 'sucesso', 'falha', 'sem_receita')),
  resultado text,
  descobriu boolean NOT NULL DEFAULT false,
  resolvida_em timestamptz,
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS confeccao_tentativas_player_idx ON confeccao_tentativas (player_id, criada_em DESC);
CREATE INDEX IF NOT EXISTS confeccao_tentativas_andamento_idx ON confeccao_tentativas (player_id) WHERE status = 'andamento';

-- Uma carta (uid do save) só entra em uma tentativa: o /api/save descarta esses uids depois.
CREATE TABLE IF NOT EXISTS confeccao_materiais (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  card_uid text NOT NULL,
  tentativa_id uuid NOT NULL REFERENCES confeccao_tentativas(id) ON DELETE CASCADE,
  PRIMARY KEY (player_id, card_uid)
);

-- Livro de Receitas: quem descobriu o quê. O livro mostra as suas e as dos membros atuais da sua Corporação.
CREATE TABLE IF NOT EXISTS confeccao_descobertas (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  receita_id text NOT NULL,
  em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, receita_id)
);
CREATE INDEX IF NOT EXISTS confeccao_descobertas_receita_idx ON confeccao_descobertas (receita_id);

-- ---------------------------------------------------------------------------------------------
-- 4. Pacotes abertos
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pacote_aberturas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  pacote text NOT NULL,
  premio jsonb NOT NULL,
  em timestamptz NOT NULL DEFAULT now(),
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS pacote_aberturas_player_idx ON pacote_aberturas (player_id, em DESC);

-- ---------------------------------------------------------------------------------------------
-- 5. Configuração (PROVISÓRIA: o dono não definiu custos, esperas nem espaços; o Owner ajusta na Mesa › Casa)
-- ---------------------------------------------------------------------------------------------
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('confeccao.regras',
   '{"raridade": {"incomum": {"minutos": 30, "espera": 60}, "rara": {"minutos": 90, "espera": 180},
                  "ultra_rara": {"minutos": 240, "espera": 480}, "lendaria": {"minutos": 600, "espera": 1440}},
     "experimento": {"minutos": 60, "espera": 120},
     "espacos": [1, 1, 2, 2, 3, 3],
     "aprimorar": [180, 360, 720, 1440, 2880],
     "reserva": 60}',
   true, 'Confecção: custo em Tempo e espera (minutos), espaços por nível e custo para aprimorar a mesa (níveis 2 a 6).'),
  ('confeccao.receitas', '[]', true, 'Confecção: combinações exatas (materiais → carta). Só aparecem no Livro de quem descobriu.')
ON CONFLICT (key) DO NOTHING;


-- =============================================================================================
-- scripts/arcanos-estagios-migration.sql
-- =============================================================================================
-- Arcanos: Estágios 0 a VII pagos com Fragmentos Arcanos, e vários Arcanos por jogador (texto do dono de
-- 22/10/2026, docs/redesign/ARCANOS-forca-dono.md). Idempotente: rodar de novo não muda nada.
-- Depende de scripts/fundacao-migration.sql (players.arcano/arcano_estagio, item_defs, devo_config) e de
-- scripts/virtudes-migration.sql (virtude_evolucoes, virtude_pp_log, 'virtudes.estagios', devo_virtude_limite).
--
-- O que muda:
--  1. Estágio começa no 0 ("A Essência", ganho no Deadly Vote do tutorial) e vai até o VII. Os valores antigos
--     (1, 2, 3…) descem um ponto UMA vez só (marcador 'arcanos.estagios_base0' em devo_config).
--  2. player_arcanos: cada Arcano que o jogador tem, com o próprio Estágio. `original` = o Arcano de nascença
--     (o mesmo de players.arcano, que continua definindo as Virtudes); players.arcano_estagio continua sendo o
--     espelho do Estágio do original.
--  3. Itens: 'fragmento_arcano' passa a se chamar "Fragmento Arcano"; novo 'grande_fragmento_arcano'
--     (Grande Fragmento Arcano, lendário), que desperta outro Arcano no Estágio 0.

-- ---------------------------------------------------------------------------------------------
-- 1. Estágio do original: aceita 0 e começa em 0
-- ---------------------------------------------------------------------------------------------
ALTER TABLE players DROP CONSTRAINT IF EXISTS players_arcano_estagio_chk;
ALTER TABLE players ADD CONSTRAINT players_arcano_estagio_chk CHECK (arcano_estagio BETWEEN 0 AND 50);
ALTER TABLE players ALTER COLUMN arcano_estagio SET DEFAULT 0;

-- ---------------------------------------------------------------------------------------------
-- 2. Arcanos de cada jogador
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS player_arcanos (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  arcano text NOT NULL,
  estagio integer NOT NULL DEFAULT 0,
  original boolean NOT NULL DEFAULT false,
  -- 'registro' (veio de players.arcano), 'recompensa', 'mesa', 'grande_fragmento'
  origem text,
  obtido_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, arcano),
  CONSTRAINT player_arcanos_arcano_chk CHECK (arcano ~ '^[a-z]{2,20}$'),
  CONSTRAINT player_arcanos_estagio_chk CHECK (estagio BETWEEN 0 AND 7)
);
-- No máximo um original por jogador.
CREATE UNIQUE INDEX IF NOT EXISTS player_arcanos_original_uidx ON player_arcanos (player_id) WHERE original;

-- ---------------------------------------------------------------------------------------------
-- 3. Escala nova (0..VII): desce um ponto o que já existia, uma vez só
-- ---------------------------------------------------------------------------------------------
DO $$
DECLARE cfg jsonb; arc text; tab jsonb; novo jsonb;
BEGIN
  IF EXISTS (SELECT 1 FROM devo_config WHERE key = 'arcanos.estagios_base0') THEN RETURN; END IF;

  UPDATE players SET arcano_estagio = greatest(0, arcano_estagio - 1);
  UPDATE virtude_evolucoes SET de_estagio = de_estagio - 1, para_estagio = para_estagio - 1;
  UPDATE virtude_pp_log SET estagio = greatest(0, estagio - 1);

  -- Limites de P.P. por Estágio (padrão e por Arcano): mesmos números, um Estágio abaixo.
  SELECT value INTO cfg FROM devo_config WHERE key = 'virtudes.estagios';
  IF cfg IS NOT NULL THEN
    IF jsonb_typeof(cfg -> 'padrao') = 'array' THEN
      SELECT coalesce(jsonb_agg(jsonb_set(x, '{estagio}', to_jsonb(greatest(0, (x ->> 'estagio')::int - 1))) ORDER BY (x ->> 'estagio')::int), '[]'::jsonb)
        INTO novo FROM jsonb_array_elements(cfg -> 'padrao') x;
      cfg := jsonb_set(cfg, '{padrao}', novo);
    END IF;
    IF jsonb_typeof(cfg -> 'porArcano') = 'object' THEN
      FOR arc, tab IN SELECT key, value FROM jsonb_each(cfg -> 'porArcano') LOOP
        IF jsonb_typeof(tab) = 'array' THEN
          SELECT coalesce(jsonb_agg(jsonb_set(x, '{estagio}', to_jsonb(greatest(0, (x ->> 'estagio')::int - 1))) ORDER BY (x ->> 'estagio')::int), '[]'::jsonb)
            INTO novo FROM jsonb_array_elements(tab) x;
          cfg := jsonb_set(cfg, ARRAY['porArcano', arc], novo);
        END IF;
      END LOOP;
    END IF;
    UPDATE devo_config SET value = cfg, updated_at = now() WHERE key = 'virtudes.estagios';
  END IF;

  -- O texto da Força agora é o do dono (no código); uma edição antiga da Mesa não pode cobri-lo.
  UPDATE devo_config SET value = value - 'forca', updated_at = now() WHERE key = 'virtudes.arcanos' AND value ? 'forca';

  INSERT INTO devo_config (key, value, provisional, note)
  VALUES ('arcanos.estagios_base0', jsonb_build_object('em', now()), false,
          'Marcador: Estágios dos Arcanos já convertidos para a escala 0..VII (scripts/arcanos-estagios-migration.sql). Não apagar.')
  ON CONFLICT (key) DO NOTHING;
END $$;

-- Cada jogador com Arcano registrado ganha a linha do original (roda sempre; só cria o que falta).
INSERT INTO player_arcanos (player_id, arcano, estagio, original, origem)
SELECT p.id, p.arcano, least(7, greatest(0, p.arcano_estagio)), true, 'registro'
  FROM players p
 WHERE p.arcano IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM player_arcanos x WHERE x.player_id = p.id AND x.original)
ON CONFLICT (player_id, arcano) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 4. Limite de P.P. do Estágio: aceita o Estágio 0 (vale a linha mais alta que não passa do Estágio;
--    abaixo da primeira linha, a primeira; além da última, a última).
-- ---------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION devo_virtude_limite(p_arcano text, p_estagio integer, OUT minimo numeric, OUT teto numeric, OUT ultimo boolean)
LANGUAGE plpgsql STABLE AS $$
DECLARE cfg jsonb; tab jsonb; e jsonb; maxe integer;
BEGIN
  SELECT value INTO cfg FROM devo_config WHERE key = 'virtudes.estagios';
  tab := cfg -> 'porArcano' -> coalesce(p_arcano, '');
  IF tab IS NULL OR jsonb_typeof(tab) <> 'array' OR jsonb_array_length(tab) = 0 THEN tab := cfg -> 'padrao'; END IF;
  IF tab IS NULL OR jsonb_typeof(tab) <> 'array' OR jsonb_array_length(tab) = 0 THEN
    tab := '[{"estagio": 0, "minimo": 30, "teto": 100}]'::jsonb;
  END IF;
  SELECT max((x ->> 'estagio')::int) INTO maxe FROM jsonb_array_elements(tab) x;
  SELECT x INTO e FROM jsonb_array_elements(tab) x WHERE (x ->> 'estagio')::int <= coalesce(p_estagio, 0)
   ORDER BY (x ->> 'estagio')::int DESC LIMIT 1;
  IF e IS NULL THEN SELECT x INTO e FROM jsonb_array_elements(tab) x ORDER BY (x ->> 'estagio')::int ASC LIMIT 1; END IF;
  minimo := greatest(0, coalesce((e ->> 'minimo')::numeric, 0));
  teto := greatest(0, coalesce((e ->> 'teto')::numeric, 0));
  ultimo := coalesce(p_estagio, 0) >= 7;
END $$;

-- ---------------------------------------------------------------------------------------------
-- 5. Itens
-- ---------------------------------------------------------------------------------------------
UPDATE item_defs SET name = 'Fragmento Arcano' WHERE key = 'fragmento_arcano' AND name <> 'Fragmento Arcano';
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('grande_fragmento_arcano', 'fragmento', 'Grande Fragmento Arcano',
   'Um pedaço inteiro de um Arcano. Desperta um Arcano que não é o seu, no Estágio 0.', 'lendario', true, '{}')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 6. Prêmio "Arcano" com escolha (dono, 22/10): o narrador indica três Arcanos, um Anfitrião aprova a
--    recompensa e o jogador escolhe um deles. Só quem ainda não tem Arcano recebe. Uma escolha por recompensa.
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS arcano_escolhas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  opcoes text[] NOT NULL CHECK (array_length(opcoes, 1) BETWEEN 1 AND 3),
  origem text NOT NULL DEFAULT '',
  reward_id uuid UNIQUE,
  criada_em timestamptz NOT NULL DEFAULT now(),
  escolhido text,
  escolhido_em timestamptz,
  CONSTRAINT arcano_escolha_feita_chk CHECK ((escolhido IS NULL) = (escolhido_em IS NULL))
);
CREATE INDEX IF NOT EXISTS arcano_escolhas_pendentes_idx ON arcano_escolhas (player_id) WHERE escolhido IS NULL;


-- =============================================================================================
-- scripts/kit-inicial-migration.sql
-- =============================================================================================
-- Cartas Iniciais e catálogo (dono, 22/10): o jogador começa só com o Escudo de Papelão e, das cartas antigas, só ele fica.
-- As cópias do kit antigo (origin 'Kit inicial') que não são o Escudo saem dos saves; depois, as cartas excluídas saem de
-- todo inventário. O servidor (/api/save) e o cliente fazem o mesmo filtro (lib/devo/cards.ts: semKitAntigo).
-- Idempotente: rodar duas vezes não muda mais nada.
UPDATE player_saves
   SET data = jsonb_set(data, '{inventory}',
         coalesce((SELECT jsonb_agg(e) FROM jsonb_array_elements(data->'inventory') e
                    WHERE NOT (e->>'origin' = 'Kit inicial' AND e->>'cardId' <> 'escudo')), '[]'::jsonb)),
       updated_at = now()
 WHERE jsonb_typeof(data->'inventory') = 'array'
   AND EXISTS (SELECT 1 FROM jsonb_array_elements(data->'inventory') e WHERE e->>'origin' = 'Kit inicial' AND e->>'cardId' <> 'escudo');

-- Catálogo (dono, 22/10): das cartas antigas fica só o Escudo de Papelão. As outras saem dos inventários, das
-- entregas ainda não resgatadas e dos prêmios do Poço (desligados, sem apagar o histórico).
UPDATE player_saves
   SET data = jsonb_set(data, '{inventory}',
         coalesce((SELECT jsonb_agg(e) FROM jsonb_array_elements(data->'inventory') e
                    WHERE NOT (e->>'cardId' = ANY (ARRAY['fosforo','chave','tesoura','moeda','dado','porta','laminas','ampulheta','olho','mascara','cranio','relogio','coracao','coroa','contrato']))), '[]'::jsonb)),
       updated_at = now()
 WHERE jsonb_typeof(data->'inventory') = 'array'
   AND EXISTS (SELECT 1 FROM jsonb_array_elements(data->'inventory') e
                WHERE e->>'cardId' = ANY (ARRAY['fosforo','chave','tesoura','moeda','dado','porta','laminas','ampulheta','olho','mascara','cranio','relogio','coracao','coroa','contrato']));

UPDATE card_deliveries SET claimed_at = now()
 WHERE claimed_at IS NULL
   AND card_id = ANY (ARRAY['fosforo','chave','tesoura','moeda','dado','porta','laminas','ampulheta','olho','mascara','cranio','relogio','coracao','coroa','contrato']);

DO $$ BEGIN
  IF to_regclass('poco_premios') IS NOT NULL THEN
    UPDATE poco_premios SET ativo = false
     WHERE tipo = 'carta' AND ativo
       AND card_id = ANY (ARRAY['fosforo','chave','tesoura','moeda','dado','porta','laminas','ampulheta','olho','mascara','cranio','relogio','coracao','coroa','contrato']);
  END IF;
END $$;


-- =============================================================================================
-- scripts/dv-peso-migration.sql
-- =============================================================================================
-- Peso das cartas no Deadly Vote (dono, 22/10): ao se inscrever num caso com peso máximo, o Record escolhe as
-- cartas que vai levar; a soma dos pesos não pode passar do limite. Guarda a escolha na inscrição.
-- Idempotente.
ALTER TABLE deadly_vote_entries ADD COLUMN IF NOT EXISTS cartas jsonb NOT NULL DEFAULT '[]'::jsonb;


-- =============================================================================================
-- scripts/corp-brasao-migration.sql
-- =============================================================================================
-- Brasões das Corporações mais trabalhados (dono, 23/10): divisão do campo com segunda cor, figura no centro e
-- ornamento em volta. Brasões antigos ficam "pleno", com a inicial e sem ornamento. Idempotente.
ALTER TABLE corporacoes ADD COLUMN IF NOT EXISTS brasao_cor2 text;
ALTER TABLE corporacoes ADD COLUMN IF NOT EXISTS brasao_divisao text NOT NULL DEFAULT 'pleno';
ALTER TABLE corporacoes ADD COLUMN IF NOT EXISTS brasao_simbolo text NOT NULL DEFAULT 'inicial';
ALTER TABLE corporacoes ADD COLUMN IF NOT EXISTS brasao_ornamento text NOT NULL DEFAULT 'nenhum';


-- =============================================================================================
-- scripts/essencia-corvo-migration.sql
-- =============================================================================================
-- Essência de Afinidade do Corvo (pedido do dono, 23/10). Entra no Poço como as outras essências
-- (meta.poco ausente = no sorteio). Ainda não abre nenhuma torre: o uso fica a definir pelo dono.
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('essencia:corvo', 'essencia', 'Essência de Afinidade do Corvo', 'Do Corvo, o Anfitrião encapuzado do Poço. O uso ainda vai ser revelado. (provisório)', 'incomum', true, '{"npc": "corvo", "provisorio": true}')
ON CONFLICT (key) DO NOTHING;


-- =============================================================================================
-- scripts/poco-tabela-dono-migration.sql
-- =============================================================================================
-- Tabela do Poço do dono (23/10) + Pacote Iniciante, Pacote Intermediário e Presente.
--
-- Dracma Comum:   70% Lixo · 10% Cápsula · 8% Fragmento Arcano · 9% Presente · 3% Pacote Iniciante
-- Dracma Incomum: 50% Lixo · 15% Cápsula · 15% Fragmento Arcano · 11% Presente · 4% Cosmético
--                 · 4% Pacote Iniciante · 1% Grande Fragmento Arcano
-- Dracma Rara:    30% Lixo · 16% Cápsula · 16% Fragmento Arcano · 13% Presente · 8% Cosmético
--                 · 8% Pacote Iniciante · 5% Pacote Intermediário · 4% Grande Fragmento Arcano
-- Essências de Afinidade não saem mais do Poço (peso 0).
--
-- Seções = devo_config 'poco.probabilidades'; Presente, Pacotes e Grande Fragmento = prêmios do pool (poco_premios),
-- com o peso na mesma escala (soma 100 em cada Dracma). Aplica UMA vez (marca na nota da configuração): rodar o
-- arquivo de novo não desfaz o que o Owner mudar depois na Mesa › Poço.

INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('pacote:iniciante', 'pacote', 'Pacote Iniciante',
   'Cinco cartas para começar a montar o baralho, com a chance de uma incomum e, às vezes, uma rara a mais.',
   'incomum', true, '{"pacote": "iniciante"}'),
  ('pacote:intermediario', 'pacote', 'Pacote Intermediário',
   'Nove cartas com uma rara garantida, chance de raras extras e, muito de vez em quando, uma ultra-rara.',
   'raro', true, '{"pacote": "intermediario"}'),
  ('pacote:presente', 'pacote', 'Presente',
   'Um embrulho que o poço devolveu. Só abrindo para saber o que tem dentro.',
   'incomum', true, '{"pacote": "presente", "provisorio": true}')
ON CONFLICT (key) DO NOTHING;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM devo_config WHERE key = 'poco.probabilidades' AND coalesce(note, '') LIKE '%[tabela do dono 23/10]%') THEN
    RETURN;
  END IF;

  INSERT INTO devo_config (key, value, provisional, note) VALUES (
    'poco.probabilidades',
    '{"dracma_comum":   {"lixo": 70, "capsula": 10, "fragmento": 8,  "essencia": 0, "cosmetico": 0},
      "dracma_incomum": {"lixo": 50, "capsula": 15, "fragmento": 15, "essencia": 0, "cosmetico": 4},
      "dracma_rara":    {"lixo": 30, "capsula": 16, "fragmento": 16, "essencia": 0, "cosmetico": 8}}'::jsonb,
    false,
    'Pesos em % (somam 100 com os prêmios do pool de cada Dracma). [tabela do dono 23/10]')
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, provisional = false, note = EXCLUDED.note, updated_at = now();

  INSERT INTO poco_premios (id, tipo, item_key, quantidade, nome, raridade, peso, moedas) VALUES
    ('5e5e0001-0000-4000-8000-000000000001', 'item', 'pacote:presente', 1, 'Presente', 'incomum', 9, '{dracma_comum}'),
    ('5e5e0001-0000-4000-8000-000000000002', 'item', 'pacote:presente', 1, 'Presente', 'incomum', 11, '{dracma_incomum}'),
    ('5e5e0001-0000-4000-8000-000000000003', 'item', 'pacote:presente', 1, 'Presente', 'incomum', 13, '{dracma_rara}'),
    ('5e5e0001-0000-4000-8000-000000000004', 'item', 'pacote:iniciante', 1, 'Pacote Iniciante', 'incomum', 3, '{dracma_comum}'),
    ('5e5e0001-0000-4000-8000-000000000005', 'item', 'pacote:iniciante', 1, 'Pacote Iniciante', 'incomum', 4, '{dracma_incomum}'),
    ('5e5e0001-0000-4000-8000-000000000006', 'item', 'pacote:iniciante', 1, 'Pacote Iniciante', 'incomum', 8, '{dracma_rara}'),
    ('5e5e0001-0000-4000-8000-000000000007', 'item', 'pacote:intermediario', 1, 'Pacote Intermediário', 'raro', 5, '{dracma_rara}'),
    ('5e5e0001-0000-4000-8000-000000000008', 'item', 'grande_fragmento_arcano', 1, 'Grande Fragmento Arcano', 'lendario', 1, '{dracma_incomum}'),
    ('5e5e0001-0000-4000-8000-000000000009', 'item', 'grande_fragmento_arcano', 1, 'Grande Fragmento Arcano', 'lendario', 4, '{dracma_rara}')
  ON CONFLICT (id) DO NOTHING;
END $$;


-- =============================================================================================
-- scripts/casa-mapa-migration.sql
-- =============================================================================================
-- Casa em RPG Maker (DEVO v2, etapas 5 e 6 do docs/redesign/v2/PLANO-PUBLICACAO.md): aparência do avatar da Casa e
-- visitas na porta (a primeira é a do Simon). Depende de scripts/fundacao-migration.sql (players, item_defs) e de
-- scripts/casa-migration.sql (kind 'pacote' no item_defs_kind_chk).
-- Idempotente: rodar duas vezes não quebra nem duplica.
--
-- Regras do dono (docs/redesign/v2/PEDIDO-V2-dono.md):
--   · a primeira escolha de aparência é grátis, assim que a Casa é desbloqueada;
--   · trocar depois é no guarda-roupa do quarto e custa 1 hora de Tempo (só cobra se algo mudar);
--   · o avatar e o chibi são só da Casa (o Record continua com a foto e a aparência dele);
--   · o Simon é sempre o primeiro a visitar; enquanto não for atendido, ninguém mais aparece.

-- ---------------------------------------------------------------------------------------------
-- 1. Aparência do avatar (corpo, cabelo, rosto, roupa e cores, sempre índices do catálogo)
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS casa_aparencia (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  aparencia jsonb NOT NULL,
  -- trocas pagas no guarda-roupa (a criação não conta)
  trocas integer NOT NULL DEFAULT 0 CHECK (trocas >= 0),
  criada_em timestamptz NOT NULL DEFAULT now(),
  atualizada_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT casa_aparencia_obj_chk CHECK (jsonb_typeof(aparencia) = 'object')
);

-- Cada troca paga (o Tempo sai do pulso na mesma transação). idem_key: toque duplo não cobra duas vezes.
CREATE TABLE IF NOT EXISTS casa_aparencia_trocas (
  id bigserial PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  antes jsonb NOT NULL,
  depois jsonb NOT NULL,
  minutos integer NOT NULL CHECK (minutos >= 0),
  em timestamptz NOT NULL DEFAULT now(),
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS casa_aparencia_trocas_player_idx ON casa_aparencia_trocas (player_id, em DESC);

-- ---------------------------------------------------------------------------------------------
-- 2. Visitas na porta: quem já veio e como terminou (Simon primeiro)
-- ---------------------------------------------------------------------------------------------
-- resultado: 'atendeu' (a visita chegou ao fim com a porta aberta) · 'ignorou' (não abriu; ele volta outra hora).
-- detalhe: escolhas da cena (ex.: {"guardaChuva": "ficou"|"deu"}).
CREATE TABLE IF NOT EXISTS casa_visitas (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  npc text NOT NULL CHECK (npc ~ '^[a-z0-9_-]{1,40}$'),
  resultado text NOT NULL CHECK (resultado IN ('atendeu', 'ignorou')),
  detalhe jsonb NOT NULL DEFAULT '{}'::jsonb,
  vezes integer NOT NULL DEFAULT 1 CHECK (vezes >= 1),
  primeira_em timestamptz NOT NULL DEFAULT now(),
  ultima_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, npc)
);

-- ---------------------------------------------------------------------------------------------
-- 3. Item: o guarda-chuva que o antigo morador deixou (visita do Simon, texto do Rup)
-- ---------------------------------------------------------------------------------------------
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('heranca:guarda_chuva', 'outro', 'Guarda-chuva do antigo morador',
   'Tudo o que o antigo morador deixou na casa. Ainda é uma herança, talvez.',
   'comum', false, '{"origem": "visita:simon"}')
ON CONFLICT (key) DO NOTHING;


-- =============================================================================================
-- scripts/catedral-migration.sql
-- =============================================================================================
-- Catedral de Damasco (DEVO v2, parte da etapa 7 do docs/redesign/v2/PLANO-PUBLICACAO.md): o destino "Igreja" do
-- "Sair de casa". Dono, 09/11: "trazer a catedral e todo o conteudo gerado". Textos literais do Rup
-- (docs/redesign/v2/NOTAS-RUP-02-11.md, itens 9, 10 e 11).
-- Depende de scripts/fundacao-migration.sql (players, item_defs, devo_item_*) e de scripts/casa-mapa-migration.sql
-- (casa_visitas: a descoberta da Catedral fica gravada lá, com npc = 'catedral').
-- Idempotente: rodar duas vezes não quebra nem duplica.

-- ---------------------------------------------------------------------------------------------
-- 1. Oferendas do altar (descrições literais do Rup). Quem descobre a Catedral recebe uma vez
--    2 Arroz Branco, 1 Tambor Antigo, 1 Flauta de Osso e 1 Máscara Xamã (PROVISÓRIO: o Rup ainda não disse
--    de onde vêm as oferendas; é o estoque inicial do protótipo).
-- ---------------------------------------------------------------------------------------------
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('oferenda:arroz', 'outro', 'Arroz Branco',
   'Arroz fresquinho, ainda dentro do pacote. Despeje-o sobre si mesmo para atrair boa sorte.',
   'comum', true, '{"origem": "catedral", "oferenda": true}'),
  ('oferenda:tambor', 'outro', 'Tambor Antigo',
   'Um antigo tambor tribal. Bata nele com força até que se quebre, atraindo energias poderosas.',
   'comum', true, '{"origem": "catedral", "oferenda": true}'),
  ('oferenda:flauta', 'outro', 'Flauta de Osso',
   'Uma flauta confeccionada com os ossos de alguém. Toque uma melodia de olhos fechados e aguarde para descobrir o que os espíritos reservaram para você.',
   'comum', true, '{"origem": "catedral", "oferenda": true}'),
  ('oferenda:mascara', 'outro', 'Máscara Xamã',
   'A antiga máscara de madeira de um mestre da feitiçaria. Dance enquanto a utiliza e, antes de quebrá-la, pronuncie seu nome em voz alta para tornar possível o impossível.',
   'comum', true, '{"origem": "catedral", "oferenda": true}')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------------------------
-- 2. Rituais no altar: cada oferenda queimada e o que saiu (sorteado no servidor, com as probabilidades do Rup).
--    resultado: 'Nada' ou o nome da bênção/maldição. Os efeitos das bênçãos e maldições ainda NÃO mexem no Tempo,
--    na Confecção, no Deadly Vote nem na afinidade (fica para quando o dono confirmar); o registro já guarda quando
--    cada uma começou, para aplicar depois.
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS catedral_rituais (
  id bigserial PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  oferenda text NOT NULL CHECK (oferenda IN ('arroz', 'tambor', 'flauta', 'mascara')),
  resultado text NOT NULL CHECK (char_length(resultado) BETWEEN 1 AND 60),
  forcado boolean NOT NULL DEFAULT false,
  em timestamptz NOT NULL DEFAULT now(),
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS catedral_rituais_player_idx ON catedral_rituais (player_id, em DESC);


-- =============================================================================================
-- scripts/catedral-prece-migration.sql
-- =============================================================================================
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


-- =============================================================================================
-- scripts/corporacoes-chat-migration.sql
-- =============================================================================================
-- Corporações no DEVO v2 (dono, 03/11/2026: "acredito que porque terá o chat da corporação. O papel de parede pode
-- ser esses padrões, mas também deixe que o líder possa escolher algum arquivo do aparelho dele"):
--   · chat da Corporação (todos os membros leem e escrevem; o servidor limita o tamanho e o ritmo);
--   · papel de parede escolhido pelo líder: um dos seis padrões, o fundo do sistema ou uma imagem do aparelho
--     (reduzida a 1600 px no cliente e guardada no banco como a foto do Record).
-- Depende de scripts/corporacoes-migration.sql (corporacoes, corporacao_membros) e de scripts/fundacao-migration.sql.
-- Idempotente: rodar duas vezes não quebra nem duplica.

-- ---------------------------------------------------------------------------------------------
-- 1. Papel de parede: padrão escolhido (id em lib/devo/corporacoes.ts › CORP_PAPEIS), 'imagem' ou NULL (fundo do
--    sistema). papel_at muda a cada troca (é a versão da imagem servida em /api/corporacoes/papel).
-- ---------------------------------------------------------------------------------------------
ALTER TABLE corporacoes ADD COLUMN IF NOT EXISTS papel text CONSTRAINT corporacoes_papel_chk CHECK (papel ~ '^[a-z0-9_-]{1,40}$');
ALTER TABLE corporacoes ADD COLUMN IF NOT EXISTS papel_at timestamptz;

-- A imagem do aparelho fica numa tabela à parte: as consultas das Corporações (SELECT c.*) não carregam o arquivo.
CREATE TABLE IF NOT EXISTS corporacao_papeis (
  corporacao_id uuid PRIMARY KEY REFERENCES corporacoes(id) ON DELETE CASCADE,
  -- data URL JPEG/PNG/WebP (o servidor confere o tipo pelo conteúdo e o limite de 900 KB)
  imagem text NOT NULL,
  enviada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  atualizado_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporacao_papeis_tipo_chk CHECK (imagem ~ '^data:image/(jpeg|png|webp);base64,'),
  CONSTRAINT corporacao_papeis_tam_chk CHECK (char_length(imagem) <= 1300000)
);

-- ---------------------------------------------------------------------------------------------
-- 2. Chat da Corporação
-- ---------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS corporacao_mensagens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  corporacao_id uuid NOT NULL REFERENCES corporacoes(id) ON DELETE CASCADE,
  -- quem escreveu (se o Record sair da Corporação, a mensagem fica, com o nome dele)
  player_id uuid REFERENCES players(id) ON DELETE SET NULL,
  texto text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporacao_mensagens_texto_chk CHECK (char_length(texto) BETWEEN 1 AND 300)
);
-- as últimas mensagens de uma Corporação (a lista do chat) e o ritmo de cada Record (limite por minuto)
CREATE INDEX IF NOT EXISTS corporacao_mensagens_corp_idx ON corporacao_mensagens (corporacao_id, created_at DESC);
CREATE INDEX IF NOT EXISTS corporacao_mensagens_autor_idx ON corporacao_mensagens (player_id, created_at DESC);


-- =============================================================================================
-- scripts/fuga-migration.sql
-- =============================================================================================
-- A Fuga da Tinta entra no lugar do Memory Rush (decisão do dono, 24/12/2026: "não existe mais memory rush").
-- Só troca o jogo do que ainda vai acontecer: a agenda da semana, os eventos que não terminaram e os planos de prêmio abertos.
-- O que já foi jogado fica como está (partidas, apostas e pontos). Idempotente: rodar duas vezes não muda nada.
UPDATE arcade_schedule SET game_id = 'ink-run' WHERE game_id = 'memory-rush';
UPDATE arcade_events SET game_id = 'ink-run' WHERE game_id = 'memory-rush' AND ends_at > now();
-- confronto de evento à espera do segundo jogador: a sala ainda não começou, então só troca de jogo
UPDATE arcade_rooms SET game_id = 'ink-run' WHERE game_id = 'memory-rush' AND status = 'waiting' AND duel_id IS NOT NULL;
UPDATE arcade_rooms SET status = 'cancelled' WHERE game_id = 'memory-rush' AND status IN ('waiting', 'active') AND duel_id IS NULL;
UPDATE weekly_reward_plans SET game = 'ink-run' WHERE game = 'memory-rush' AND status IN ('sugerida', 'proposta');
-- (plano já aprovado fica como está, porque mexer no jogo tiraria a aprovação; o servidor já lê Memory Rush como Fuga)
-- os pontos de Virtude que o Memory Rush dava passam para a Fuga
UPDATE devo_config SET value = jsonb_set(value #- '{jogos,memory-rush}', '{jogos,ink-run}', value #> '{jogos,memory-rush}')
 WHERE key = 'virtudes.fontes' AND value #> '{jogos,memory-rush}' IS NOT NULL AND value #> '{jogos,ink-run}' IS NULL;


-- =============================================================================================
-- scripts/mesa-migration.sql
-- =============================================================================================
-- Mesa da equipe (DEVO v3): carta de dificuldade do Deadly Vote, desfazer uma recompensa entregue (só Owner) e dívidas.
-- Idempotente: pode rodar de novo sem perder nada. Depende de fundacao, dv-recompensas e arcanos-estagios.

-- 1. Dificuldade do caso: uma carta do baralho (ou o Coringa); o Red Coringa é revelado durante a sessão.
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS dif_valor text;
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS dif_naipe text;
ALTER TABLE deadly_votes ADD COLUMN IF NOT EXISTS red_coringa_em timestamptz;
ALTER TABLE deadly_votes DROP CONSTRAINT IF EXISTS deadly_votes_dif_chk;
ALTER TABLE deadly_votes ADD CONSTRAINT deadly_votes_dif_chk CHECK (
  (dif_valor IS NULL AND dif_naipe IS NULL)
  OR (dif_valor IS NOT NULL AND dif_valor = 'C' AND dif_naipe IS NULL)
  OR (dif_valor IS NOT NULL AND dif_naipe IS NOT NULL
      AND dif_valor IN ('A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K')
      AND dif_naipe IN ('espadas', 'copas', 'ouros', 'paus')));

-- 2. Recompensa desfeita: quem, quando, por quê e o que voltou. A proposta e o histórico continuam lá.
ALTER TABLE reward_proposals ADD COLUMN IF NOT EXISTS undone_by uuid REFERENCES players(id) ON DELETE SET NULL;
ALTER TABLE reward_proposals ADD COLUMN IF NOT EXISTS undone_at timestamptz;
ALTER TABLE reward_proposals ADD COLUMN IF NOT EXISTS undo_note text;
ALTER TABLE reward_proposals ADD COLUMN IF NOT EXISTS undo_report jsonb;
ALTER TABLE reward_proposals DROP CONSTRAINT IF EXISTS reward_status_chk;
ALTER TABLE reward_proposals ADD CONSTRAINT reward_status_chk
  CHECK (status IN ('pendente', 'aprovada', 'rejeitada', 'entregue', 'cancelada', 'desfeita'));

-- A mesma guarda da fundação, com uma porta a mais: entregue → desfeita, só por um Owner e com motivo.
CREATE OR REPLACE FUNCTION devo_reward_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  relevant boolean;
  r text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'pendente';
    NEW.authorized_by := NULL;
    NEW.authorized_at := NULL;
    NEW.delivered_by := NULL;
    NEW.delivered_at := NULL;
    NEW.undone_by := NULL;
    NEW.undone_at := NULL;
    NEW.revision := 1;
    IF NEW.supervisor_id IS NULL AND NEW.proposed_by IS NOT NULL THEN
      SELECT supervisor_id INTO NEW.supervisor_id FROM players WHERE id = NEW.proposed_by;
    END IF;
    RETURN NEW;
  END IF;

  relevant := NEW.kind IS DISTINCT FROM OLD.kind OR NEW.vote_id IS DISTINCT FROM OLD.vote_id
           OR NEW.recipient_id IS DISTINCT FROM OLD.recipient_id OR NEW.resource IS DISTINCT FROM OLD.resource
           OR NEW.resource_key IS DISTINCT FROM OLD.resource_key OR NEW.quantity IS DISTINCT FROM OLD.quantity;

  IF OLD.status = 'entregue' AND NEW.status = 'desfeita' AND NOT relevant THEN
    SELECT role INTO r FROM players WHERE id = NEW.undone_by;
    IF r IS DISTINCT FROM 'owner' OR length(trim(coalesce(NEW.undo_note, ''))) < 3 THEN
      RAISE EXCEPTION 'DESFAZER_NAO_PERMITIDO' USING ERRCODE = '42501';
    END IF;
    NEW.undone_at := now();
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  IF OLD.status IN ('entregue', 'cancelada', 'desfeita') THEN
    IF relevant OR NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'RECOMPENSA_FECHADA' USING ERRCODE = '23514';
    END IF;
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  IF NEW.status = 'desfeita' THEN
    RAISE EXCEPTION 'DESFAZER_NAO_PERMITIDO' USING ERRCODE = '42501';
  END IF;

  IF relevant THEN
    NEW.status := 'pendente';
    NEW.authorized_by := NULL;
    NEW.authorized_at := NULL;
    NEW.revision := OLD.revision + 1;
  END IF;

  IF NEW.status = 'aprovada' AND OLD.status <> 'aprovada' THEN
    IF OLD.status <> 'pendente' THEN RAISE EXCEPTION 'APROVACAO_SO_DE_PENDENTE' USING ERRCODE = '23514'; END IF;
    SELECT role INTO r FROM players WHERE id = NEW.authorized_by;
    IF r IS NULL OR NOT (r = 'owner' OR (r = 'anfitriao' AND NEW.kind <> 'externa')) THEN
      RAISE EXCEPTION 'APROVACAO_NAO_PERMITIDA' USING ERRCODE = '42501';
    END IF;
    NEW.authorized_at := now();
  END IF;

  IF NEW.status = 'entregue' AND OLD.status <> 'entregue' THEN
    IF OLD.status <> 'aprovada' THEN RAISE EXCEPTION 'ENTREGA_SEM_APROVACAO' USING ERRCODE = '23514'; END IF;
    NEW.delivered_at := now();
  END IF;

  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION devo_reward_log() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE act text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    act := 'criada';
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    act := CASE NEW.status WHEN 'pendente' THEN 'editada' WHEN 'aprovada' THEN 'aprovada' WHEN 'rejeitada' THEN 'rejeitada'
                           WHEN 'entregue' THEN 'entregue' WHEN 'desfeita' THEN 'desfeita' ELSE 'cancelada' END;
  ELSIF NEW.revision IS DISTINCT FROM OLD.revision OR NEW.justification IS DISTINCT FROM OLD.justification
        OR NEW.origin IS DISTINCT FROM OLD.origin THEN
    act := 'editada';
  ELSE
    RETURN NULL;
  END IF;
  INSERT INTO reward_log (proposal_id, actor_id, action, status, snapshot)
  VALUES (NEW.id, devo_actor(), act, NEW.status, to_jsonb(NEW));
  IF act = 'entregue' THEN
    INSERT INTO admin_log (actor_id, action, target_id, ref, data)
    VALUES (devo_actor(), 'recompensa.entregue', NEW.recipient_id, NEW.id::text,
            jsonb_build_object('kind', NEW.kind, 'resource', NEW.resource, 'key', NEW.resource_key, 'quantity', NEW.quantity,
                               'origin', NEW.origin, 'authorized_by', NEW.authorized_by, 'proposed_by', NEW.proposed_by));
  ELSIF act = 'desfeita' THEN
    INSERT INTO admin_log (actor_id, action, target_id, ref, data)
    VALUES (devo_actor(), 'recompensa.desfeita', NEW.recipient_id, NEW.id::text,
            jsonb_build_object('resource', NEW.resource, 'key', NEW.resource_key, 'quantity', NEW.quantity,
                               'origin', NEW.origin, 'nota', NEW.undo_note, 'relatorio', NEW.undo_report));
  END IF;
  RETURN NULL;
END $$;

-- 3. Carta entregue e depois retirada: o resgate a ignora e o save não a aceita de volta.
ALTER TABLE card_deliveries ADD COLUMN IF NOT EXISTS revoked_at timestamptz;
CREATE INDEX IF NOT EXISTS card_deliveries_revoked_idx ON card_deliveries (player_id) WHERE revoked_at IS NOT NULL;

-- 4. Dívida de item: o que já tinha sido gasto sai dos próximos ganhos do mesmo item.
CREATE TABLE IF NOT EXISTS player_dividas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item_key text NOT NULL REFERENCES item_defs(key) ON DELETE CASCADE,
  quantidade bigint NOT NULL CHECK (quantidade > 0),
  restante bigint NOT NULL CHECK (restante >= 0),
  reward_id uuid UNIQUE REFERENCES reward_proposals(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  quitada_at timestamptz
);
CREATE INDEX IF NOT EXISTS player_dividas_abertas_idx ON player_dividas (player_id, item_key) WHERE restante > 0;

CREATE OR REPLACE FUNCTION devo_quita_divida() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  d record;
  v_sobra bigint := NEW.delta;
  v_paga bigint;
BEGIN
  FOR d IN SELECT id, restante FROM player_dividas
            WHERE player_id = NEW.player_id AND item_key = NEW.item_key AND restante > 0 ORDER BY created_at FOR UPDATE LOOP
    EXIT WHEN v_sobra <= 0;
    v_paga := least(v_sobra, d.restante);
    PERFORM devo_item_consume(NEW.player_id, NEW.item_key, v_paga, 'divida', d.id::text, NULL, 'divida:' || d.id || ':' || NEW.id);
    UPDATE player_dividas SET restante = restante - v_paga, quitada_at = CASE WHEN restante = v_paga THEN now() END WHERE id = d.id;
    v_sobra := v_sobra - v_paga;
  END LOOP;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS item_ledger_quita_divida ON item_ledger;
CREATE TRIGGER item_ledger_quita_divida AFTER INSERT ON item_ledger
  FOR EACH ROW WHEN (NEW.delta > 0) EXECUTE FUNCTION devo_quita_divida();

-- 5. Pedidos que criam alguma coisa (caso, recompensa, plano semanal, evento do Salão): cada formulário leva um número, e o
--    mesmo número nunca cria duas vezes. Se a resposta se perder no caminho, tentar de novo devolve o que já foi criado.
CREATE TABLE IF NOT EXISTS mesa_pedidos (
  ator_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  idem text NOT NULL CHECK (length(idem) BETWEEN 6 AND 64),
  criou text,
  conteudo text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (ator_id, idem)
);
ALTER TABLE mesa_pedidos ADD COLUMN IF NOT EXISTS conteudo text;


-- =============================================================================================
-- scripts/moderacao-migration.sql
-- =============================================================================================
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


-- =============================================================================================
-- scripts/conflito-migration.sql
-- =============================================================================================
-- Evento de Conflito e Ranking da Temporada (notas do Rup, itens 4 e 8; regras aceitas pelo dono em 25/12/2026).
-- Idempotente: pode rodar de novo sem perder nada. Depende de fundacao, cosmeticos, casa e staff.

-- A temporada vale para o Conflito e para o Ranking. Dias no horário de Brasília, os dois inclusos.
CREATE TABLE IF NOT EXISTS temporadas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero int NOT NULL UNIQUE CHECK (numero > 0),
  inicio date NOT NULL,
  fim date NOT NULL,
  criada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  criada_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT temporadas_datas_chk CHECK (fim >= inicio)
);

-- O lado de cada pessoa em cada temporada. `trocou_em`: a única troca permitida já foi feita.
CREATE TABLE IF NOT EXISTS conflito_lados (
  temporada_id uuid NOT NULL REFERENCES temporadas(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  lado text NOT NULL CHECK (lado IN ('companhia', 'ordem')),
  escolhido_em timestamptz NOT NULL DEFAULT now(),
  trocou_em timestamptz,
  PRIMARY KEY (temporada_id, player_id)
);
CREATE INDEX IF NOT EXISTS conflito_lados_pessoa_idx ON conflito_lados (player_id);

-- Livro-caixa do Karma do Conflito (não é o Karma da Igreja). `conta`: soma no total do lado; compra e penalidade não somam.
CREATE TABLE IF NOT EXISTS conflito_karma (
  id bigserial PRIMARY KEY,
  temporada_id uuid NOT NULL REFERENCES temporadas(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  lado text NOT NULL CHECK (lado IN ('companhia', 'ordem')),
  delta int NOT NULL CHECK (delta <> 0),
  conta boolean NOT NULL DEFAULT true,
  motivo text NOT NULL,
  ref text,
  idem_key text NOT NULL UNIQUE,
  criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS conflito_karma_pessoa_idx ON conflito_karma (player_id, criado_em);
CREATE INDEX IF NOT EXISTS conflito_karma_lado_idx ON conflito_karma (temporada_id, lado, criado_em, id) WHERE conta;

-- Compras da Loja de Karma: o limite de cada item é do mundo inteiro, por temporada.
CREATE TABLE IF NOT EXISTS conflito_compras (
  id bigserial PRIMARY KEY,
  temporada_id uuid NOT NULL REFERENCES temporadas(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item text NOT NULL,
  preco int NOT NULL CHECK (preco >= 0),
  idem_key text NOT NULL UNIQUE,
  criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS conflito_compras_item_idx ON conflito_compras (temporada_id, item);
CREATE INDEX IF NOT EXISTS conflito_compras_pessoa_idx ON conflito_compras (player_id);

-- Prêmio de Marco resgatado: uma vez por pessoa, por temporada, mesmo trocando de lado.
CREATE TABLE IF NOT EXISTS conflito_resgates (
  temporada_id uuid NOT NULL REFERENCES temporadas(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  marco smallint NOT NULL CHECK (marco BETWEEN 1 AND 5),
  lado text NOT NULL,
  entregue jsonb NOT NULL DEFAULT '[]'::jsonb,
  resgatado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (temporada_id, player_id, marco)
);

-- Tempo ganho por dia (só ganho de verdade: devolução de lance, taxa ou suspensão não entra). Usado no Ranking.
CREATE TABLE IF NOT EXISTS tempo_ganhos (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  dia date NOT NULL,
  ms bigint NOT NULL DEFAULT 0,
  ultimo_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, dia)
);
CREATE INDEX IF NOT EXISTS tempo_ganhos_dia_idx ON tempo_ganhos (dia);

-- Quem eliminou (registrado pelo Dealer ao decidir o resultado). Vazio = ninguém em especial.
ALTER TABLE deadly_vote_entries ADD COLUMN IF NOT EXISTS eliminado_por uuid REFERENCES players(id) ON DELETE SET NULL;

INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('presente:melissa-brinquedo', 'outro', 'Melissa de Brinquedo', 'Um presente bastante popular, com alta taxa de aceitação entre os NPCs. Não pode ser oferecido a personagens vinculados à Ordem Ortodoxa.', 'raro', true, '{"arte": "/v3/img-conflito/loja-melissa-brinquedo.webp", "origem": "conflito"}'),
  ('presente:amuleto-melissa', 'outro', 'Amuleto de Melissa', 'Um pequeno amuleto de aparência peculiar. Pode ser oferecido como presente a praticamente qualquer personagem, apresentando alta taxa de aceitação, exceto aqueles vinculados à Companhia de Despertados.', 'raro', true, '{"arte": "/v3/img-conflito/loja-amuleto-melissa.webp", "origem": "conflito"}'),
  ('pacote:companhia', 'pacote', 'Pacote da Companhia', 'Contém cartas pertencentes a diferentes coleções. Algumas são exclusivas do Evento de Conflito.', 'raro', true, '{"pacote": "companhia", "arte": "/v3/img-conflito/loja-pacote-companhia.webp"}'),
  ('pacote:reliquias', 'pacote', 'Pacote de Relíquias', 'Contém cartas pertencentes a diferentes coleções. Algumas são exclusivas do Evento de Conflito.', 'raro', true, '{"pacote": "reliquias", "arte": "/v3/img-conflito/loja-pacote-reliquias.webp"}'),
  ('decoracao:patinho', 'outro', 'Decoração de Patinho', 'Uma decoração adorável que aumenta consideravelmente as chances de atrair NPCs com traços ordeiros para sua residência.', 'epico', true, '{"arte": "/v3/img-conflito/loja-decoracao-patinho.webp", "origem": "conflito"}'),
  ('decoracao:corvo', 'outro', 'Decoração de Corvo', 'Um enfeite de aparência sombria que aumenta consideravelmente as chances de atrair NPCs com traços caóticos para sua residência.', 'epico', true, '{"arte": "/v3/img-conflito/loja-decoracao-corvo.webp", "origem": "conflito"}'),
  ('musica:interface', 'outro', 'Música de Interface', 'Prêmio do Evento de Conflito.', 'raro', true, '{"arte": "/v3/img-conflito/p-musica.webp", "origem": "conflito"}'),
  ('cosmetico:moldura-companhia', 'cosmetico', 'Moldura Definitiva da Companhia', 'Uma moldura institucional exclusiva, reservada àqueles que conseguem arcar com seu preço elevado. Permanente.', 'lendario', false,
   '{"categoria": "moldura_avatar", "asset": "img:/images/cosmeticos/conflito/moldura-companhia", "imagem": {"base": "/images/cosmeticos/conflito/moldura-companhia", "tamanhos": [48, 96, 256], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.33, 0.33]}}, "animado": false, "poco": false, "origem": "evento", "ordem": 6}'),
  ('cosmetico:moldura-campeao', 'cosmetico', 'Moldura de Campeão', 'Moldura temporária de Campeão, concedida ao primeiro lado que alcançar a meta do Evento de Conflito.', 'lendario', false,
   '{"categoria": "moldura_avatar", "asset": "img:/images/cosmeticos/conflito/moldura-campeao", "imagem": {"base": "/images/cosmeticos/conflito/moldura-campeao", "tamanhos": [48, 96, 256], "janela": {"forma": "quadrado", "centro": [0.5, 0.5], "raio": [0.28, 0.33]}}, "animado": false, "poco": false, "origem": "evento", "ordem": 7}'),
  ('cosmetico:emblema-selo-ordem', 'cosmetico', 'Selo Definitivo da Ordem', 'Uma insígnia ritualística que representa a fidelidade às antigas tradições. Poucos conseguirão obtê-la devido ao seu preço elevado. Permanente.', 'lendario', false,
   '{"categoria": "emblema", "asset": "img:/images/cosmeticos/conflito/selo-ordem", "imagem": {"base": "/images/cosmeticos/conflito/selo-ordem", "tamanhos": [48, 96, 256]}, "animado": false, "poco": false, "origem": "evento", "ordem": 6}')
ON CONFLICT (key) DO NOTHING;

-- Valores do Karma (Mesa › Casa inteira › Ajustes). Provisórios até o dono confirmar.
INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('conflito.karma', '{"dv": {"participar": 100, "sobreviver": 200}, "jogo": {"vitoria": 15, "empate": 10, "derrota": 5, "limite": 60}, "missoes": {"partidas": {"alvo": 5, "karma": 100}, "presenca": {"alvo": 5, "karma": 100}, "voto": {"alvo": 1, "karma": 100}}, "campeao_dias": 60}'::jsonb, true,
   'Karma do Evento de Conflito: Deadly Votes, jogos (limite por dia) e missões da semana. campeao_dias = validade da Moldura de Campeão.')
ON CONFLICT (key) DO NOTHING;


-- =============================================================================================
-- scripts/sac-migration.sql
-- =============================================================================================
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


-- =============================================================================================
-- scripts/personagem-migration.sql
-- =============================================================================================
-- 25/12: peças do personagem (desbloqueio por Tempo, Poço ou evento), foto nos anúncios, tema guardado na conta
-- e textos do catálogo sem "dono". Idempotente: pode rodar de novo sem perder nada. Depende de fundacao, poco e torres.

-- 1. O tema que a pessoa escolheu: vale em qualquer aparelho. Sem linha = o padrão (claro).
CREATE TABLE IF NOT EXISTS player_prefs (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  tema text CHECK (tema IN ('claro', 'escuro', 'aparelho')),
  atualizada_em timestamptz NOT NULL DEFAULT now()
);
-- quem já foi apresentado na tela cheia, no fim da primeira conversa: aparece uma vez por conta
ALTER TABLE player_prefs ADD COLUMN IF NOT EXISTS apresentados text[] NOT NULL DEFAULT '{}';

-- 2. As fotos dos anúncios do Início, reduzidas no aparelho para JPEG de até 400 KB. O id vem do conteúdo:
--    a mesma foto enviada de novo é a mesma linha.
CREATE TABLE IF NOT EXISTS anuncio_fotos (
  id text PRIMARY KEY CHECK (id ~ '^[a-f0-9]{32}$'),
  dados bytea NOT NULL CHECK (octet_length(dados) <= 400000),
  enviada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  enviada_em timestamptz NOT NULL DEFAULT now()
);

-- 3. Peças trancadas do personagem. meta.poco = entra no sorteio do Poço. A via e o preço em Tempo estão em lib/devo/casa-boneco.ts.
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta)
SELECT 'cosmetico:personagem-' || id, 'cosmetico', nome, descricao, raridade, false,
       jsonb_build_object('categoria', 'personagem', 'origem', via,
         'imagem', jsonb_build_object('base', '/images/cosmeticos/personagem/' || id, 'tamanhos', '[96, 256]'::jsonb))
       || CASE WHEN via = 'poco' THEN '{"poco": true}'::jsonb ELSE '{}'::jsonb END
  FROM (VALUES
    ('coques', 'Coques', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum', 'tempo'),
    ('laco', 'Laço', 'Acessório do personagem. Fica no Guarda-roupa da Casa.', 'incomum', 'tempo'),
    ('escuros', 'Lentes escuras', 'Acessório do personagem. Fica no Guarda-roupa da Casa.', 'incomum', 'tempo'),
    ('tapa-olho', 'Tapa-olho', 'Acessório do personagem. Fica no Guarda-roupa da Casa.', 'incomum', 'tempo'),
    ('lobo-longo', 'Lobo longo', 'Penteado do personagem. Fica no Espelho da Casa.', 'epico', 'poco'),
    ('rosa', 'Rosa', 'Acessório do personagem. Fica no Guarda-roupa da Casa.', 'raro', 'poco'),
    ('cartola', 'Cartola', 'Acessório do personagem. Fica no Guarda-roupa da Casa.', 'raro', 'poco'),
    ('mascara', 'Meia máscara', 'Acessório do personagem. Fica no Guarda-roupa da Casa.', 'epico', 'poco'),
    ('moicano', 'Moicano', 'Penteado do personagem. Fica no Espelho da Casa.', 'epico', 'evento'),
    ('chifres', 'Chifres', 'Acessório do personagem. Fica no Guarda-roupa da Casa.', 'epico', 'evento'),
    ('coroa', 'Coroa', 'Acessório do personagem. Fica no Guarda-roupa da Casa.', 'lendario', 'evento')
  ) AS p(id, nome, descricao, raridade, via)
ON CONFLICT (key) DO NOTHING;

-- 4. O que ainda não foi escrito diz isso do jeito do dono; nada de "a definir pelo dono" na tela de quem joga.
--    Só troca os textos de fábrica: o que a equipe já reescreveu fica como está.
UPDATE item_defs SET description = 'Moeda rara do Poço dos Milagres.'
 WHERE key = 'dracma_rara' AND description LIKE '%definida pelo dono%';
UPDATE item_defs SET name = 'Essência da Ruptura', description = 'até o rup fazer algo zzz..'
 WHERE key = 'essencia:campanha' AND description LIKE '%definir pelo dono%';
UPDATE item_defs SET description = regexp_replace(description, '\s*\(provisório\)\s*$', '')
 WHERE key IN ('essencia:coruja', 'essencia:javali') AND description LIKE '%(provisório)';
UPDATE item_defs SET meta = jsonb_set(meta, '{texto}', '"até o rup fazer algo zzz.."'::jsonb)
 WHERE kind = 'capsula' AND meta->>'texto' LIKE '[TEXTO PROVISÓRIO] O dono vai escrever%';


-- =============================================================================================
-- scripts/cartas-migration.sql
-- =============================================================================================
-- 26/12: cartas criadas na Mesa (Owner e Anfitrião), com foto. Idempotente: pode rodar de novo sem perder nada. Depende de fundacao.

-- 1. As fotos, recortadas no aparelho para JPEG de até 400 KB. O id vem do conteúdo: a mesma foto enviada de novo é a mesma linha.
CREATE TABLE IF NOT EXISTS carta_fotos (
  id text PRIMARY KEY CHECK (id ~ '^[a-f0-9]{32}$'),
  dados bytea NOT NULL CHECK (octet_length(dados) <= 400000),
  enviada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  enviada_em timestamptz NOT NULL DEFAULT now()
);
-- a mesma foto em 256 px de largura, para as listas de cartas não baixarem a grande
ALTER TABLE carta_fotos ADD COLUMN IF NOT EXISTS mini bytea CHECK (octet_length(mini) <= 60000);

-- 2. As cartas. Sem publicada_em = rascunho, só a Mesa vê. Depois de entrar no jogo a carta não sai mais (alguém pode ter uma):
--    dá para mudar o que está escrito e tirá-la dos sorteios.
CREATE TABLE IF NOT EXISTS cartas_criadas (
  id text PRIMARY KEY CHECK (id ~ '^criada-[a-f0-9]{32}$'),
  nome text NOT NULL CHECK (char_length(nome) BETWEEN 1 AND 40),
  raridade text NOT NULL CHECK (raridade IN ('comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional')),
  tipo text NOT NULL CHECK (tipo IN ('Tempo', 'Ataque', 'Defesa', 'Informação', 'Trapaça')),
  natureza text CHECK (natureza IN ('Usus', 'Benedictio', 'Mutatio', 'Potentia', 'Dominatio')),
  arquetipo text,
  peso smallint NOT NULL DEFAULT 1 CHECK (peso BETWEEN 1 AND 5),
  efeito text NOT NULL DEFAULT '',
  frase text NOT NULL DEFAULT '',
  detalhe text NOT NULL DEFAULT '',
  colecao text,
  foto text REFERENCES carta_fotos(id),
  sorteio boolean NOT NULL DEFAULT true,
  rev integer NOT NULL DEFAULT 1,
  criada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  criada_em timestamptz NOT NULL DEFAULT now(),
  mudada_em timestamptz NOT NULL DEFAULT now(),
  publicada_em timestamptz
);
CREATE INDEX IF NOT EXISTS cartas_criadas_no_jogo ON cartas_criadas (publicada_em) WHERE publicada_em IS NOT NULL;


-- =============================================================================================
-- scripts/chaves-casa-migration.sql
-- =============================================================================================
-- 26/12: a Casa abre no fim da carona do Xisto, e não mais junto com o resultado do tutorial.
-- Quem já tem a Casa continua com ela (nenhuma linha de player_unlocks muda). Idempotente. Depende de fundacao.
CREATE OR REPLACE FUNCTION devo_tutorial_flags() RETURNS text[]
LANGUAGE sql IMMUTABLE AS $$ SELECT ARRAY['salao_mascaras', 'poco', 'torres', 'diario']::text[] $$;

-- Tutoriais já criados e ainda sem resultado: a lista deles foi copiada com a Casa dentro.
UPDATE deadly_votes SET unlocks = array_remove(unlocks, 'galo_casa')
 WHERE is_tutorial AND status <> 'concluido' AND 'galo_casa' = ANY(unlocks);


-- =============================================================================================
-- scripts/visitantes-migration.sql
-- =============================================================================================
-- Visitantes da Casa (Rup, 26/12/2026): quem bate à porta, vínculos, presentes, decorações e a loja.
-- Depende de fundacao, casa e casa-mapa. Idempotente. Aberto a todos desde 27/12/2026; para voltar a ser só da equipe: visitantes.regras → "fechado": true.
-- Os presentes e as decorações usam o kind 'outro' de propósito: um kind novo quebraria a casa-migration ao rodar o banco de novo.

CREATE TABLE IF NOT EXISTS casa_porta (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  npc text,
  estado text NOT NULL DEFAULT 'espera' CHECK (estado IN ('espera', 'dentro')),
  -- {poss, caminho, fim}: a conversa em andamento
  conversa jsonb,
  -- última verificação de 2 em 2 horas já feita
  verificado_em timestamptz NOT NULL DEFAULT now(),
  chegou_em timestamptz
);

CREATE TABLE IF NOT EXISTS casa_vinculos (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  npc text NOT NULL,
  pontos integer NOT NULL DEFAULT 0,
  vistas text[] NOT NULL DEFAULT '{}',
  -- segunda-feira da semana em que foi favoritado
  favorito_semana date,
  conhecido_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, npc)
);

CREATE TABLE IF NOT EXISTS casa_vinculo_log (
  id bigserial PRIMARY KEY,
  em timestamptz NOT NULL DEFAULT now(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  npc text NOT NULL,
  delta integer NOT NULL,
  saldo integer NOT NULL,
  motivo text NOT NULL,
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS casa_vinculo_log_player_idx ON casa_vinculo_log (player_id, em DESC);

CREATE TABLE IF NOT EXISTS casa_presentes (
  id bigserial PRIMARY KEY,
  em timestamptz NOT NULL DEFAULT now(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  npc text NOT NULL,
  presente text NOT NULL,
  encaixe text NOT NULL CHECK (encaixe IN ('normal', 'perfeito', 'incompativel')),
  delta integer NOT NULL,
  fala text NOT NULL,
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS casa_presentes_player_idx ON casa_presentes (player_id, em DESC);

CREATE TABLE IF NOT EXISTS casa_decoracoes (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item text NOT NULL,
  posta_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, item)
);

CREATE TABLE IF NOT EXISTS casa_compras (
  id bigserial PRIMARY KEY,
  em timestamptz NOT NULL DEFAULT now(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item text NOT NULL,
  minutos integer NOT NULL CHECK (minutos >= 0),
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS casa_compras_player_idx ON casa_compras (player_id, em DESC);

INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('visitantes.regras', '{"natal": false}', true, 'Visitantes da Casa: fechar (fechado), evento de Natal, preços e números que o texto do Rup deixa em aberto.')
ON CONFLICT (key) DO NOTHING;
-- o interruptor antigo não vale mais
UPDATE devo_config SET value = value - 'ativo' WHERE key = 'visitantes.regras' AND value ? 'ativo';

INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('presente:casquinha-de-sorvete', 'outro', 'Casquinha de Sorvete', 'Uma casquinha deliciosa de sorvete sabor chocolate. Está um pouco derretida, mas ainda parece bastante apetitosa.', 'comum', true, '{"presente": "casquinha-de-sorvete"}'),
  ('presente:maca-vermelha', 'outro', 'Maçã Vermelha', 'Uma maçã vermelha e brilhante. Não parece possuir nada de especial, mas está bastante fresca.', 'comum', true, '{"presente": "maca-vermelha"}'),
  ('presente:cartao-de-aniversario', 'outro', 'Cartão de Aniversário', 'Um pequeno cartão colorido, acompanhado de uma mensagem genérica de felicitações.', 'comum', true, '{"presente": "cartao-de-aniversario"}'),
  ('presente:chaveiro-de-borracha', 'outro', 'Chaveiro de Borracha', 'Um chaveiro barato em formato de animal. A pintura está um pouco desgastada.', 'comum', true, '{"presente": "chaveiro-de-borracha"}'),
  ('presente:vela-aromatica', 'outro', 'Vela Aromática', 'Uma pequena vela perfumada. Seu aroma é suave e agradável.', 'comum', true, '{"presente": "vela-aromatica"}'),
  ('presente:pacote-de-biscoitos', 'outro', 'Pacote de Biscoitos', 'Um pacote de biscoitos amanteigados. A embalagem não é muito bonita, mas o conteúdo parece delicioso.', 'comum', true, '{"presente": "pacote-de-biscoitos"}'),
  ('presente:pedra-polida', 'outro', 'Pedra Polida', 'Uma pedra cuidadosamente polida, com uma aparência curiosamente agradável. Não possui qualquer utilidade aparente.', 'comum', true, '{"presente": "pedra-polida"}'),
  ('presente:revista-antiga', 'outro', 'Revista Antiga', 'Uma revista de algumas décadas atrás. Suas páginas estão amareladas, mas ainda podem ser lidas.', 'comum', true, '{"presente": "revista-antiga"}'),
  ('presente:torta-de-morango', 'outro', 'Torta de Morango', 'Uma torta de morango recém-preparada, coberta por uma generosa camada de frutas frescas.', 'incomum', true, '{"presente": "torta-de-morango"}'),
  ('presente:buque-de-flores', 'outro', 'Buquê de Flores', 'Um pequeno arranjo de flores cuidadosamente selecionadas e amarradas com uma fita de cetim.', 'incomum', true, '{"presente": "buque-de-flores"}'),
  ('presente:livro-de-capa-dura', 'outro', 'Livro de Capa Dura', 'Um livro de capa dura, com páginas bem conservadas e uma encadernação elegante. Seu conteúdo parece bastante interessante.', 'incomum', true, '{"presente": "livro-de-capa-dura"}'),
  ('presente:caixa-de-chocolates', 'outro', 'Caixa de Chocolates', 'Uma caixa de chocolates finos, cuidadosamente organizados em pequenos compartimentos.', 'incomum', true, '{"presente": "caixa-de-chocolates"}'),
  ('presente:relogio-de-bolso', 'outro', 'Relógio de Bolso', 'Um relógio de bolso antigo, com acabamento metálico e ponteiros delicadamente trabalhados. Continua funcionando perfeitamente.', 'incomum', true, '{"presente": "relogio-de-bolso"}'),
  ('presente:jogo-de-tabuleiro', 'outro', 'Jogo de Tabuleiro', 'Um jogo de tabuleiro completo, acompanhado de suas peças e instruções. Promete algumas horas de entretenimento.', 'incomum', true, '{"presente": "jogo-de-tabuleiro"}'),
  ('presente:incenso-artesanal', 'outro', 'Incenso Artesanal', 'Um conjunto de incensos produzidos artesanalmente. Seu aroma é intenso e permanece no ambiente por bastante tempo.', 'incomum', true, '{"presente": "incenso-artesanal"}'),
  ('presente:camera-fotografica-usada', 'outro', 'Câmera Fotográfica Usada', 'Uma câmera fotográfica antiga, mas ainda funcional. Possui algumas marcas de uso e um charme peculiar.', 'incomum', true, '{"presente": "camera-fotografica-usada"}'),
  ('presente:caneta-de-ouro', 'outro', 'Caneta de Ouro', 'Uma caneta elegante, revestida em ouro e acompanhada de um estojo de veludo. Sua escrita é tão suave quanto sua aparência sugere.', 'raro', true, '{"presente": "caneta-de-ouro"}'),
  ('presente:relogio-suico', 'outro', 'Relógio Suíço', 'Um relógio de fabricação suíça, com mecanismos de precisão e acabamento impecável. Uma peça de qualidade excepcional.', 'raro', true, '{"presente": "relogio-suico"}'),
  ('presente:perfume-importado', 'outro', 'Perfume Importado', 'Uma fragrância importada, cuidadosamente produzida e armazenada em um frasco de vidro trabalhado.', 'raro', true, '{"presente": "perfume-importado"}'),
  ('presente:caixa-de-trufas', 'outro', 'Caixa de Trufas', 'Uma caixa luxuosa contendo trufas de chocolate artesanal, preparadas com ingredientes selecionados.', 'raro', true, '{"presente": "caixa-de-trufas"}'),
  ('presente:canivete-de-colecionador', 'outro', 'Canivete de Colecionador', 'Uma peça de coleção com acabamento refinado, cabo ornamentado e estojo próprio. Mais um objeto de admiração do que uma ferramenta de uso cotidiano.', 'raro', true, '{"presente": "canivete-de-colecionador"}'),
  ('presente:notas-fiscais', 'outro', 'Notas Fiscais', 'Um conjunto de notas fiscais encontradas em um mercado recentemente demolido. Algumas estão amassadas, outras apresentam marcas de umidade, mas os registros continuam legíveis.', 'epico', true, '{"presente": "notas-fiscais"}'),
  ('presente:queijo-chique', 'outro', 'Queijo Chique', 'Um queijo importado de qualidade excepcional, cuidadosamente embalado em papel especial. Seu aroma é bastante intenso, mas sua aparência é digna de uma mesa sofisticada.', 'epico', true, '{"presente": "queijo-chique"}'),
  ('presente:microfone-dourado', 'outro', 'Microfone Dourado', 'Um microfone decorativo com acabamento dourado. Não funciona, mas possui uma aparência extravagante e impossível de ignorar.', 'epico', true, '{"presente": "microfone-dourado"}'),
  ('presente:fotos-antigas', 'outro', 'Fotos Antigas', 'Um pequeno álbum contendo fotografias antigas, algumas delas desbotadas pelo tempo. As imagens retratam lugares, pessoas e acontecimentos de épocas desconhecidas.', 'epico', true, '{"presente": "fotos-antigas"}'),
  ('presente:luneta-de-observacao', 'outro', 'Luneta de Observação', 'Uma pequena luneta de metal, acompanhada de uma base ajustável. Permite observar detalhes distantes com surpreendente clareza.', 'epico', true, '{"presente": "luneta-de-observacao"}'),
  ('presente:medalha-de-caca', 'outro', 'Medalha de Caça', 'Uma medalha antiga, feita de metal escurecido e ornamentada com a figura de um javali. Possui uma aparência rústica e imponente.', 'epico', true, '{"presente": "medalha-de-caca"}'),
  ('presente:incensario-episcopal', 'outro', 'Incensário Episcopal', 'Um incensário de prata, com detalhes religiosos cuidadosamente entalhados. Seu acabamento remete aos antigos objetos utilizados em cerimônias eclesiásticas.', 'epico', true, '{"presente": "incensario-episcopal"}'),
  ('presente:melissa-de-brinquedo', 'outro', 'Melissa de Brinquedo', 'Uma pequena boneca de brinquedo que representa Melissa. Seu vestido foi reproduzido com bastante cuidado, embora o resultado seja um pouco estranho.', 'epico', true, '{"presente": "melissa-de-brinquedo"}'),
  ('presente:manga-yaoi-adulto', 'outro', 'Mangá Yaoi (Adulto)', 'Um volume de mangá yaoi destinado ao público adulto, com uma história romântica de temática BL. A edição possui uma capa bastante chamativa e acabamento de colecionador.', 'epico', true, '{"presente": "manga-yaoi-adulto"}'),
  ('presente:arvore-de-natal', 'outro', 'Árvore de Natal', 'Uma árvore de Natal brilhante, enfeitada com pequenas luzes coloridas e uma estrela pontiaguda em seu topo.', 'lendario', true, '{"presente": "arvore-de-natal"}'),
  ('presente:bengala-doce', 'outro', 'Bengala Doce', 'Uma bengala açucarada, tradicionalmente vermelha e branca. É um doce bastante popular durante as festividades natalinas.', 'lendario', true, '{"presente": "bengala-doce"}'),
  ('presente:biscoitos-de-gengibre', 'outro', 'Biscoitos de Gengibre', 'Pequenos biscoitos de gengibre preparados em formatos natalinos. Alguns possuem rostinhos desenhados com cobertura açucarada.', 'lendario', true, '{"presente": "biscoitos-de-gengibre"}'),
  ('presente:meia-natalina', 'outro', 'Meia Natalina', 'Uma meia vermelha e verde, decorada com pequenos desenhos de flocos de neve. Parece ter sido costurada à mão.', 'lendario', true, '{"presente": "meia-natalina"}'),
  ('presente:globo-de-neve', 'outro', 'Globo de Neve', 'Um pequeno globo de vidro contendo uma representação de uma vila coberta de neve. Ao agitá-lo, pequenos flocos brancos começam a dançar em seu interior.', 'lendario', true, '{"presente": "globo-de-neve"}'),
  ('presente:caixa-de-presentes', 'outro', 'Caixa de Presentes', 'Uma caixa cuidadosamente embrulhada em papel vermelho, amarrada com uma fita dourada. Seu conteúdo é desconhecido, mas a embalagem é bastante convidativa.', 'lendario', true, '{"presente": "caixa-de-presentes"}'),
  ('presente:boneco-de-neve', 'outro', 'Boneco de Neve', 'Um pequeno boneco de neve decorativo, feito de porcelana e acompanhado de um cachecol vermelho. Seu sorriso parece estranhamente permanente.', 'lendario', true, '{"presente": "boneco-de-neve"}'),
  ('presente:estrela-de-natal', 'outro', 'Estrela de Natal', 'Uma estrela dourada de decoração, com pequenas pedras brilhantes incrustadas em sua superfície. Pode ser utilizada para enfeitar árvores ou outros ambientes.', 'lendario', true, '{"presente": "estrela-de-natal"}'),
  ('presente:guirlanda-festiva', 'outro', 'Guirlanda Festiva', 'Uma guirlanda artesanal composta por ramos artificiais, pequenas bolas vermelhas e uma fita dourada. Um enfeite tradicional para receber visitantes.', 'lendario', true, '{"presente": "guirlanda-festiva"}'),
  ('presente:sino-de-natal', 'outro', 'Sino de Natal', 'Um pequeno sino de bronze, decorado com uma fita vermelha. Seu som é delicado e pode ser ouvido mesmo à distância.', 'lendario', true, '{"presente": "sino-de-natal"}'),
  ('decoracao:estatua-de-orangotango', 'outro', 'Estátua de Orangotango', 'Uma estátua dourada com o formato de um orangotango segurando um microfone.', 'raro', false, '{"decoracao": "estatua-de-orangotango"}'),
  ('decoracao:tabuleiro-de-xadrez', 'outro', 'Tabuleiro de Xadrez', 'Um velho tabuleiro de xadrez, inesperadamente encontrado sem nenhuma peça faltando.', 'raro', false, '{"decoracao": "tabuleiro-de-xadrez"}'),
  ('decoracao:poltrona-de-veludo', 'outro', 'Poltrona de Veludo', 'Uma poltrona extremamente confortável, acompanhada de uma pequena luminária de leitura.', 'raro', false, '{"decoracao": "poltrona-de-veludo"}'),
  ('decoracao:relogio-de-parede', 'outro', 'Relógio de Parede', 'Um relógio antigo que parece funcionar perfeitamente, embora seus ponteiros ocasionalmente se movimentem na direção errada.', 'raro', false, '{"decoracao": "relogio-de-parede"}'),
  ('decoracao:mascara-de-porcelana', 'outro', 'Máscara de Porcelana', 'Uma máscara branca de expressão sorridente. É difícil dizer se ela foi feita para decorar uma parede ou para esconder o rosto de alguém.', 'raro', false, '{"decoracao": "mascara-de-porcelana"}'),
  ('decoracao:vaso-de-flores-artificiais', 'outro', 'Vaso de Flores Artificiais', 'Um arranjo de flores coloridas que nunca murcham, nunca precisam de água e, aparentemente, nunca deveriam ter sido fabricadas.', 'raro', false, '{"decoracao": "vaso-de-flores-artificiais"}'),
  ('decoracao:cruz-de-madeira', 'outro', 'Cruz de Madeira', 'Um objeto religioso de aparência bastante antiga, com inscrições desgastadas pelo tempo.', 'raro', false, '{"decoracao": "cruz-de-madeira"}'),
  ('decoracao:coroa-de-espinhos', 'outro', 'Coroa de Espinhos', 'Uma peça decorativa feita com galhos retorcidos e pequenos espinhos metálicos. Sua aparência é desagradável, mas existe algo curiosamente fascinante nela.', 'raro', false, '{"decoracao": "coroa-de-espinhos"}'),
  ('decoracao:replica-de-espada', 'outro', 'Réplica de Espada', 'Uma espada antiga, aparentemente utilizada em alguma guerra esquecida. Não possui fio, mas ainda parece bastante intimidadora.', 'raro', false, '{"decoracao": "replica-de-espada"}'),
  ('decoracao:televisao-de-tubo', 'outro', 'Televisão de Tubo', 'Um aparelho televisivo antigo que ainda funciona, embora ocasionalmente apresente interferências sem qualquer explicação.', 'raro', false, '{"decoracao": "televisao-de-tubo"}'),
  ('decoracao:incensario-de-bronze', 'outro', 'Incensário de Bronze', 'Um pequeno recipiente ornamentado, utilizado para queimar incensos durante cerimônias antigas. A fumaça que produz parece permanecer no ambiente por mais tempo do que deveria.', 'raro', false, '{"decoracao": "incensario-de-bronze"}'),
  ('decoracao:maquina-de-fliperama', 'outro', 'Máquina de Fliperama', 'Uma máquina de jogos bastante colorida, com botões gastos e uma tela que ainda exibe pontuações de jogadores desconhecidos.', 'raro', false, '{"decoracao": "maquina-de-fliperama"}')
ON CONFLICT (key) DO NOTHING;


-- =============================================================================================
-- scripts/penteados-migration.sql
-- =============================================================================================
-- 27/12: só alguns penteados são gratuitos; os outros e todas as mechas se compram uma vez com Tempo.
-- Os preços estão em lib/devo/casa-boneco.ts. Idempotente: pode rodar de novo sem perder nada. Depende de personagem.

-- 1. As peças novas no catálogo.
INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta)
SELECT 'cosmetico:personagem-' || id, 'cosmetico', nome, descricao, raridade, false,
       jsonb_build_object('categoria', 'personagem', 'origem', 'tempo',
         'imagem', jsonb_build_object('base', '/images/cosmeticos/personagem/' || id, 'tamanhos', '[96, 256]'::jsonb))
  FROM (VALUES
    ('coque', 'Coque', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('espetado', 'Espetado', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('chiquinhas', 'Chiquinhas', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('chanel', 'Chanel', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('ondulado', 'Ondulado', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('tranca', 'Trança', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('cacheado', 'Cacheado', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('lobo', 'Lobo', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('meio-preso', 'Meio preso', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('rabo-lado', 'Rabo lateral', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('volumoso', 'Volumoso', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('cachos-longos', 'Cachos longos', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('trancas', 'Tranças', 'Penteado do personagem. Fica no Espelho da Casa.', 'incomum'),
    ('mecha-pontas', 'Mecha nas pontas', 'Mecha do personagem, na cor que você quiser. Fica no Espelho da Casa.', 'comum'),
    ('mecha-raiz', 'Mecha na raiz', 'Mecha do personagem, na cor que você quiser. Fica no Espelho da Casa.', 'comum'),
    ('mecha-metade', 'Mecha pela metade', 'Mecha do personagem, na cor que você quiser. Fica no Espelho da Casa.', 'comum'),
    ('mecha-frente', 'Mecha na frente', 'Mecha do personagem, na cor que você quiser. Fica no Espelho da Casa.', 'comum')
  ) AS p(id, nome, descricao, raridade)
ON CONFLICT (key) DO NOTHING;

-- 2. Quem já usa um desses penteados ou uma mecha fica com a peça, sem pagar.
SELECT count(devo_item_grant(a.player_id, d.key, 1, 'ja_usava', 'penteados', NULL, 'ja-usava:' || a.player_id || ':' || d.key)) AS pecas_mantidas
  FROM casa_aparencia a
  JOIN item_defs d ON d.key IN ('cosmetico:personagem-' || (a.aparencia #>> '{v3,boneco,corte}'), 'cosmetico:personagem-mecha-' || (a.aparencia #>> '{v3,boneco,mecha}'))
 WHERE d.meta->>'origem' = 'tempo'
   AND NOT EXISTS (SELECT 1 FROM player_items i WHERE i.player_id = a.player_id AND i.item_key = d.key AND i.quantity > 0);


-- =============================================================================================
-- scripts/lareira-torres-migration.sql
-- =============================================================================================
-- 27/12: as Torres de Ruptura abrem quando a pessoa cai na lareira da Casa, e não mais no resultado do tutorial.
-- Por decisão do dono, fecham também para quem já tinha: o progresso (andares, essências e chaves) fica guardado e volta com
-- a queda. Rodar de novo não tranca quem já caiu nem quem a equipe liberou depois. Depende de fundacao e casa-mapa.
CREATE OR REPLACE FUNCTION devo_tutorial_flags() RETURNS text[]
LANGUAGE sql IMMUTABLE AS $$ SELECT ARRAY['salao_mascaras', 'poco', 'diario']::text[] $$;

-- Os tutoriais já criados (também os concluídos: o resultado deles libera de novo quando alguém os edita)
UPDATE deadly_votes SET unlocks = array_remove(unlocks, 'torres')
 WHERE is_tutorial AND 'torres' = ANY(unlocks);

DELETE FROM player_unlocks u
 WHERE u.flag = 'torres'
   AND (u.source <> 'owner' OR u.unlocked_at < timestamptz '2026-12-27 00:00-03')
   AND NOT EXISTS (SELECT 1 FROM casa_visitas v WHERE v.player_id = u.player_id AND v.npc = 'lareira');


-- =============================================================================================
-- scripts/perfil-migration.sql
-- =============================================================================================
-- O mini perfil (dono, 28/12/2026): tudo é de graça, menos o banner, que abre com 5 vitórias em Deadly Vote
-- ou quando o Owner ou um Anfitrião concede. Idempotente: pode rodar de novo sem perder nada. Depende de fundacao.

-- O cartão de cada pessoa: peças em uso, cores, textos e o que mostrar (validado em lib/devo/perfil.ts).
CREATE TABLE IF NOT EXISTS perfil_cartoes (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  dados jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- banner concedido pela equipe, antes das 5 vitórias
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


-- =============================================================================================
-- scripts/tempo-real-migration.sql
-- =============================================================================================
-- Tempo real: cada mudança que alguém precisa ver deixa um sinal, e o jogo aberto pergunta só pelos sinais novos (/api/sinais).
-- O sinal diz o assunto e, quando é de uma pessoa só, de quem; nunca leva conteúdo. Idempotente: pode rodar de novo.

CREATE TABLE IF NOT EXISTS sinais (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  topico text NOT NULL,
  -- de quem é (pessoa ou Corporação); vazio = de todos
  alvo uuid,
  em timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS sinais_em_idx ON sinais (em);

-- devo_sinal(assunto[, coluna do alvo]). Um sinal que falha nunca derruba a gravação de verdade.
CREATE OR REPLACE FUNCTION devo_sinal() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE quem uuid;
BEGIN
  BEGIN
    IF TG_LEVEL = 'ROW' AND TG_NARGS > 1 THEN
      IF TG_OP = 'DELETE' THEN quem := (to_jsonb(OLD) ->> TG_ARGV[1])::uuid; ELSE quem := (to_jsonb(NEW) ->> TG_ARGV[1])::uuid; END IF;
    END IF;
    INSERT INTO sinais (topico, alvo) VALUES (TG_ARGV[0], quem);
    -- a limpeza vai junto, de vez em quando
    IF random() < 0.02 THEN
      DELETE FROM sinais WHERE id IN (SELECT id FROM sinais WHERE em < now() - interval '10 minutes' LIMIT 500 FOR UPDATE SKIP LOCKED);
    END IF;
  EXCEPTION WHEN OTHERS THEN NULL;
  END;
  RETURN NULL;
END $$;

DO $$
DECLARE r record;
BEGIN
  -- de todos: um sinal por gravação, não por linha
  FOR r IN SELECT * FROM (VALUES
    ('deadly_votes', 'votos'), ('deadly_vote_entries', 'votos'), ('deadly_vote_prizes', 'votos'), ('deadly_vote_entry_prizes', 'votos'),
    ('corporacoes', 'corporacoes'), ('corporacao_membros', 'corporacoes'), ('corporacao_pedidos', 'corporacoes'), ('corporacao_convites', 'corporacoes'), ('corporacao_papeis', 'corporacoes'), ('corporacao_movimentos', 'corporacoes'),
    ('salao_lances', 'salao'), ('salao_lotes', 'salao'), ('salao_mercado', 'salao'), ('salao_anuncios', 'salao'), ('salao_eventos', 'salao'),
    ('arcade_chat', 'jogos'), ('arcade_entries', 'jogos'), ('arcade_bets', 'jogos'),
    ('calendario_eventos', 'calendario'), ('devo_config', 'config'), ('temporadas', 'conflito'), ('conflito_karma', 'conflito'),
    ('reward_proposals', 'mesa'), ('weekly_reward_plans', 'mesa'), ('invite_codes', 'mesa'), ('conta_medidas', 'mesa'),
    ('perfil_cartoes', 'gente'), ('perfil_banners', 'gente')
  ) v(tabela, topico) LOOP
    IF to_regclass(r.tabela) IS NOT NULL THEN
      EXECUTE format('DROP TRIGGER IF EXISTS zz_sinal_todos ON %I', r.tabela);
      EXECUTE format('CREATE TRIGGER zz_sinal_todos AFTER INSERT OR UPDATE OR DELETE ON %I FOR EACH STATEMENT EXECUTE FUNCTION devo_sinal(%L)', r.tabela, r.topico);
    END IF;
  END LOOP;
  -- de uma pessoa (ou de uma Corporação)
  FOR r IN SELECT * FROM (VALUES
    ('item_ledger', 'eu', 'player_id', 'INSERT'), ('card_deliveries', 'eu', 'player_id', 'INSERT'), ('player_unlocks', 'eu', 'player_id', 'INSERT OR DELETE'),
    ('player_arcanos', 'eu', 'player_id', 'INSERT OR UPDATE'), ('virtude_nivel', 'eu', 'player_id', 'INSERT OR UPDATE'), ('arcano_escolhas', 'eu', 'player_id', 'INSERT'),
    ('sac_chamados', 'sac', 'player_id', 'INSERT OR UPDATE'),
    ('corporacao_mensagens', 'chat', 'corporacao_id', 'INSERT OR DELETE')
  ) v(tabela, topico, coluna, quando) LOOP
    IF to_regclass(r.tabela) IS NOT NULL THEN
      EXECUTE format('DROP TRIGGER IF EXISTS zz_sinal_alvo ON %I', r.tabela);
      EXECUTE format('CREATE TRIGGER zz_sinal_alvo AFTER %s ON %I FOR EACH ROW EXECUTE FUNCTION devo_sinal(%L, %L)', r.quando, r.tabela, r.topico, r.coluna);
    END IF;
  END LOOP;
END $$;

-- Tempo que entrou para a pessoa (só quando cresce: buscar também grava aqui)
DROP TRIGGER IF EXISTS zz_sinal_tempo ON arcade_profiles;
CREATE TRIGGER zz_sinal_tempo AFTER UPDATE OF time_pending_ms ON arcade_profiles FOR EACH ROW WHEN (NEW.time_pending_ms > OLD.time_pending_ms) EXECUTE FUNCTION devo_sinal('tempo', 'player_id');
DROP TRIGGER IF EXISTS zz_sinal_tempo_novo ON arcade_profiles;
CREATE TRIGGER zz_sinal_tempo_novo AFTER INSERT ON arcade_profiles FOR EACH ROW WHEN (NEW.time_pending_ms > 0) EXECUTE FUNCTION devo_sinal('tempo', 'player_id');
-- nome, foto e cargo: a própria pessoa e quem a vê
DROP TRIGGER IF EXISTS zz_sinal_gente ON players;
CREATE TRIGGER zz_sinal_gente AFTER UPDATE ON players FOR EACH ROW WHEN (NEW.avatar_updated_at IS DISTINCT FROM OLD.avatar_updated_at OR NEW.character_name IS DISTINCT FROM OLD.character_name) EXECUTE FUNCTION devo_sinal('gente');
DROP TRIGGER IF EXISTS zz_sinal_eu ON players;
CREATE TRIGGER zz_sinal_eu AFTER UPDATE ON players FOR EACH ROW WHEN (NEW.role IS DISTINCT FROM OLD.role OR NEW.karma IS DISTINCT FROM OLD.karma OR NEW.arcano IS DISTINCT FROM OLD.arcano OR NEW.arcano_estagio IS DISTINCT FROM OLD.arcano_estagio OR NEW.avatar_updated_at IS DISTINCT FROM OLD.avatar_updated_at) EXECUTE FUNCTION devo_sinal('eu', 'id');


-- =============================================================================================
-- scripts/numeros-30-12-migration.sql
-- =============================================================================================
-- 30/12: números aprovados pelo dono. Só troca o valor que ainda é o antigo: o que foi ajustado na Mesa fica como está.
-- Poço: cada coleta de Fragmentos traz de 2 a 4 (era 1 a 2).
UPDATE devo_config SET value = jsonb_set(value, '{fragmento}', '[2, 4]'::jsonb)
 WHERE key = 'poco.quantidades' AND value->'fragmento' = '[1, 2]'::jsonb;
-- Check-in: o Dia 3 dá 5 Fragmentos Arcanos (eram 2).
UPDATE devo_config SET value = jsonb_set(value, '{2,quantidade}', '5'::jsonb)
 WHERE key = 'calendario.checkin.ciclo'
   AND value->2->>'tipo' = 'item' AND value->2->>'item' = 'fragmento_arcano' AND value->2->'quantidade' = '2'::jsonb;


-- =============================================================================================
-- scripts/perfil-imagem-migration.sql
-- =============================================================================================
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


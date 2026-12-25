-- DEVO: atualização do banco (só o que mudou desde novembro). Pode rodar mais de uma vez sem problema.

-- scripts/arcade-migration.sql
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

-- scripts/virtudes-migration.sql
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

-- scripts/narrativa-migration.sql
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

-- scripts/catedral-prece-migration.sql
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

-- scripts/corporacoes-chat-migration.sql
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

-- scripts/fuga-migration.sql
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

-- scripts/mesa-migration.sql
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

-- scripts/moderacao-migration.sql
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

-- scripts/conflito-migration.sql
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

SELECT 'Banco do DEVO atualizado' AS resultado;

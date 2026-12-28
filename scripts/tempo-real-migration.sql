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

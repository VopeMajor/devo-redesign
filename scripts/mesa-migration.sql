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

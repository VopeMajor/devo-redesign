-- 26/12: a Casa abre no fim da carona do Xisto, e não mais junto com o resultado do tutorial.
-- Quem já tem a Casa continua com ela (nenhuma linha de player_unlocks muda). Idempotente. Depende de fundacao.
CREATE OR REPLACE FUNCTION devo_tutorial_flags() RETURNS text[]
LANGUAGE sql IMMUTABLE AS $$ SELECT ARRAY['salao_mascaras', 'poco', 'torres', 'diario']::text[] $$;

-- Tutoriais já criados e ainda sem resultado: a lista deles foi copiada com a Casa dentro.
UPDATE deadly_votes SET unlocks = array_remove(unlocks, 'galo_casa')
 WHERE is_tutorial AND status <> 'concluido' AND 'galo_casa' = ANY(unlocks);

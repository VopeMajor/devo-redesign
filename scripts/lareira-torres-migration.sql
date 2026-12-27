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

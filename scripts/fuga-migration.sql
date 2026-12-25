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

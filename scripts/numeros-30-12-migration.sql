-- 30/12: números aprovados pelo dono. Só troca o valor que ainda é o antigo: o que foi ajustado na Mesa fica como está.
-- Poço: cada coleta de Fragmentos traz de 2 a 4 (era 1 a 2).
UPDATE devo_config SET value = jsonb_set(value, '{fragmento}', '[2, 4]'::jsonb)
 WHERE key = 'poco.quantidades' AND value->'fragmento' = '[1, 2]'::jsonb;
-- Check-in: o Dia 3 dá 5 Fragmentos Arcanos (eram 2).
UPDATE devo_config SET value = jsonb_set(value, '{2,quantidade}', '5'::jsonb)
 WHERE key = 'calendario.checkin.ciclo'
   AND value->2->>'tipo' = 'item' AND value->2->>'item' = 'fragmento_arcano' AND value->2->'quantidade' = '2'::jsonb;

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

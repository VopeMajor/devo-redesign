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

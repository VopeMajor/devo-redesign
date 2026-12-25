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

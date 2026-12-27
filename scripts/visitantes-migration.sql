-- Visitantes da Casa (Rup, 26/12/2026): quem bate à porta, vínculos, presentes, decorações e a loja.
-- Depende de fundacao, casa e casa-mapa. Idempotente. Aberto a todos desde 27/12/2026; para voltar a ser só da equipe: visitantes.regras → "fechado": true.
-- Os presentes e as decorações usam o kind 'outro' de propósito: um kind novo quebraria a casa-migration ao rodar o banco de novo.

CREATE TABLE IF NOT EXISTS casa_porta (
  player_id uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  npc text,
  estado text NOT NULL DEFAULT 'espera' CHECK (estado IN ('espera', 'dentro')),
  -- {poss, caminho, fim}: a conversa em andamento
  conversa jsonb,
  -- última verificação de 2 em 2 horas já feita
  verificado_em timestamptz NOT NULL DEFAULT now(),
  chegou_em timestamptz
);

CREATE TABLE IF NOT EXISTS casa_vinculos (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  npc text NOT NULL,
  pontos integer NOT NULL DEFAULT 0,
  vistas text[] NOT NULL DEFAULT '{}',
  -- segunda-feira da semana em que foi favoritado
  favorito_semana date,
  conhecido_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, npc)
);

CREATE TABLE IF NOT EXISTS casa_vinculo_log (
  id bigserial PRIMARY KEY,
  em timestamptz NOT NULL DEFAULT now(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  npc text NOT NULL,
  delta integer NOT NULL,
  saldo integer NOT NULL,
  motivo text NOT NULL,
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS casa_vinculo_log_player_idx ON casa_vinculo_log (player_id, em DESC);

CREATE TABLE IF NOT EXISTS casa_presentes (
  id bigserial PRIMARY KEY,
  em timestamptz NOT NULL DEFAULT now(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  npc text NOT NULL,
  presente text NOT NULL,
  encaixe text NOT NULL CHECK (encaixe IN ('normal', 'perfeito', 'incompativel')),
  delta integer NOT NULL,
  fala text NOT NULL,
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS casa_presentes_player_idx ON casa_presentes (player_id, em DESC);

CREATE TABLE IF NOT EXISTS casa_decoracoes (
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item text NOT NULL,
  posta_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, item)
);

CREATE TABLE IF NOT EXISTS casa_compras (
  id bigserial PRIMARY KEY,
  em timestamptz NOT NULL DEFAULT now(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item text NOT NULL,
  minutos integer NOT NULL CHECK (minutos >= 0),
  idem_key text NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS casa_compras_player_idx ON casa_compras (player_id, em DESC);

INSERT INTO devo_config (key, value, provisional, note) VALUES
  ('visitantes.regras', '{"natal": false}', true, 'Visitantes da Casa: fechar (fechado), evento de Natal, preços e números que o texto do Rup deixa em aberto.')
ON CONFLICT (key) DO NOTHING;
-- o interruptor antigo não vale mais
UPDATE devo_config SET value = value - 'ativo' WHERE key = 'visitantes.regras' AND value ? 'ativo';

INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta) VALUES
  ('presente:casquinha-de-sorvete', 'outro', 'Casquinha de Sorvete', 'Uma casquinha deliciosa de sorvete sabor chocolate. Está um pouco derretida, mas ainda parece bastante apetitosa.', 'comum', true, '{"presente": "casquinha-de-sorvete"}'),
  ('presente:maca-vermelha', 'outro', 'Maçã Vermelha', 'Uma maçã vermelha e brilhante. Não parece possuir nada de especial, mas está bastante fresca.', 'comum', true, '{"presente": "maca-vermelha"}'),
  ('presente:cartao-de-aniversario', 'outro', 'Cartão de Aniversário', 'Um pequeno cartão colorido, acompanhado de uma mensagem genérica de felicitações.', 'comum', true, '{"presente": "cartao-de-aniversario"}'),
  ('presente:chaveiro-de-borracha', 'outro', 'Chaveiro de Borracha', 'Um chaveiro barato em formato de animal. A pintura está um pouco desgastada.', 'comum', true, '{"presente": "chaveiro-de-borracha"}'),
  ('presente:vela-aromatica', 'outro', 'Vela Aromática', 'Uma pequena vela perfumada. Seu aroma é suave e agradável.', 'comum', true, '{"presente": "vela-aromatica"}'),
  ('presente:pacote-de-biscoitos', 'outro', 'Pacote de Biscoitos', 'Um pacote de biscoitos amanteigados. A embalagem não é muito bonita, mas o conteúdo parece delicioso.', 'comum', true, '{"presente": "pacote-de-biscoitos"}'),
  ('presente:pedra-polida', 'outro', 'Pedra Polida', 'Uma pedra cuidadosamente polida, com uma aparência curiosamente agradável. Não possui qualquer utilidade aparente.', 'comum', true, '{"presente": "pedra-polida"}'),
  ('presente:revista-antiga', 'outro', 'Revista Antiga', 'Uma revista de algumas décadas atrás. Suas páginas estão amareladas, mas ainda podem ser lidas.', 'comum', true, '{"presente": "revista-antiga"}'),
  ('presente:torta-de-morango', 'outro', 'Torta de Morango', 'Uma torta de morango recém-preparada, coberta por uma generosa camada de frutas frescas.', 'incomum', true, '{"presente": "torta-de-morango"}'),
  ('presente:buque-de-flores', 'outro', 'Buquê de Flores', 'Um pequeno arranjo de flores cuidadosamente selecionadas e amarradas com uma fita de cetim.', 'incomum', true, '{"presente": "buque-de-flores"}'),
  ('presente:livro-de-capa-dura', 'outro', 'Livro de Capa Dura', 'Um livro de capa dura, com páginas bem conservadas e uma encadernação elegante. Seu conteúdo parece bastante interessante.', 'incomum', true, '{"presente": "livro-de-capa-dura"}'),
  ('presente:caixa-de-chocolates', 'outro', 'Caixa de Chocolates', 'Uma caixa de chocolates finos, cuidadosamente organizados em pequenos compartimentos.', 'incomum', true, '{"presente": "caixa-de-chocolates"}'),
  ('presente:relogio-de-bolso', 'outro', 'Relógio de Bolso', 'Um relógio de bolso antigo, com acabamento metálico e ponteiros delicadamente trabalhados. Continua funcionando perfeitamente.', 'incomum', true, '{"presente": "relogio-de-bolso"}'),
  ('presente:jogo-de-tabuleiro', 'outro', 'Jogo de Tabuleiro', 'Um jogo de tabuleiro completo, acompanhado de suas peças e instruções. Promete algumas horas de entretenimento.', 'incomum', true, '{"presente": "jogo-de-tabuleiro"}'),
  ('presente:incenso-artesanal', 'outro', 'Incenso Artesanal', 'Um conjunto de incensos produzidos artesanalmente. Seu aroma é intenso e permanece no ambiente por bastante tempo.', 'incomum', true, '{"presente": "incenso-artesanal"}'),
  ('presente:camera-fotografica-usada', 'outro', 'Câmera Fotográfica Usada', 'Uma câmera fotográfica antiga, mas ainda funcional. Possui algumas marcas de uso e um charme peculiar.', 'incomum', true, '{"presente": "camera-fotografica-usada"}'),
  ('presente:caneta-de-ouro', 'outro', 'Caneta de Ouro', 'Uma caneta elegante, revestida em ouro e acompanhada de um estojo de veludo. Sua escrita é tão suave quanto sua aparência sugere.', 'raro', true, '{"presente": "caneta-de-ouro"}'),
  ('presente:relogio-suico', 'outro', 'Relógio Suíço', 'Um relógio de fabricação suíça, com mecanismos de precisão e acabamento impecável. Uma peça de qualidade excepcional.', 'raro', true, '{"presente": "relogio-suico"}'),
  ('presente:perfume-importado', 'outro', 'Perfume Importado', 'Uma fragrância importada, cuidadosamente produzida e armazenada em um frasco de vidro trabalhado.', 'raro', true, '{"presente": "perfume-importado"}'),
  ('presente:caixa-de-trufas', 'outro', 'Caixa de Trufas', 'Uma caixa luxuosa contendo trufas de chocolate artesanal, preparadas com ingredientes selecionados.', 'raro', true, '{"presente": "caixa-de-trufas"}'),
  ('presente:canivete-de-colecionador', 'outro', 'Canivete de Colecionador', 'Uma peça de coleção com acabamento refinado, cabo ornamentado e estojo próprio. Mais um objeto de admiração do que uma ferramenta de uso cotidiano.', 'raro', true, '{"presente": "canivete-de-colecionador"}'),
  ('presente:notas-fiscais', 'outro', 'Notas Fiscais', 'Um conjunto de notas fiscais encontradas em um mercado recentemente demolido. Algumas estão amassadas, outras apresentam marcas de umidade, mas os registros continuam legíveis.', 'epico', true, '{"presente": "notas-fiscais"}'),
  ('presente:queijo-chique', 'outro', 'Queijo Chique', 'Um queijo importado de qualidade excepcional, cuidadosamente embalado em papel especial. Seu aroma é bastante intenso, mas sua aparência é digna de uma mesa sofisticada.', 'epico', true, '{"presente": "queijo-chique"}'),
  ('presente:microfone-dourado', 'outro', 'Microfone Dourado', 'Um microfone decorativo com acabamento dourado. Não funciona, mas possui uma aparência extravagante e impossível de ignorar.', 'epico', true, '{"presente": "microfone-dourado"}'),
  ('presente:fotos-antigas', 'outro', 'Fotos Antigas', 'Um pequeno álbum contendo fotografias antigas, algumas delas desbotadas pelo tempo. As imagens retratam lugares, pessoas e acontecimentos de épocas desconhecidas.', 'epico', true, '{"presente": "fotos-antigas"}'),
  ('presente:luneta-de-observacao', 'outro', 'Luneta de Observação', 'Uma pequena luneta de metal, acompanhada de uma base ajustável. Permite observar detalhes distantes com surpreendente clareza.', 'epico', true, '{"presente": "luneta-de-observacao"}'),
  ('presente:medalha-de-caca', 'outro', 'Medalha de Caça', 'Uma medalha antiga, feita de metal escurecido e ornamentada com a figura de um javali. Possui uma aparência rústica e imponente.', 'epico', true, '{"presente": "medalha-de-caca"}'),
  ('presente:incensario-episcopal', 'outro', 'Incensário Episcopal', 'Um incensário de prata, com detalhes religiosos cuidadosamente entalhados. Seu acabamento remete aos antigos objetos utilizados em cerimônias eclesiásticas.', 'epico', true, '{"presente": "incensario-episcopal"}'),
  ('presente:melissa-de-brinquedo', 'outro', 'Melissa de Brinquedo', 'Uma pequena boneca de brinquedo que representa Melissa. Seu vestido foi reproduzido com bastante cuidado, embora o resultado seja um pouco estranho.', 'epico', true, '{"presente": "melissa-de-brinquedo"}'),
  ('presente:manga-yaoi-adulto', 'outro', 'Mangá Yaoi (Adulto)', 'Um volume de mangá yaoi destinado ao público adulto, com uma história romântica de temática BL. A edição possui uma capa bastante chamativa e acabamento de colecionador.', 'epico', true, '{"presente": "manga-yaoi-adulto"}'),
  ('presente:arvore-de-natal', 'outro', 'Árvore de Natal', 'Uma árvore de Natal brilhante, enfeitada com pequenas luzes coloridas e uma estrela pontiaguda em seu topo.', 'lendario', true, '{"presente": "arvore-de-natal"}'),
  ('presente:bengala-doce', 'outro', 'Bengala Doce', 'Uma bengala açucarada, tradicionalmente vermelha e branca. É um doce bastante popular durante as festividades natalinas.', 'lendario', true, '{"presente": "bengala-doce"}'),
  ('presente:biscoitos-de-gengibre', 'outro', 'Biscoitos de Gengibre', 'Pequenos biscoitos de gengibre preparados em formatos natalinos. Alguns possuem rostinhos desenhados com cobertura açucarada.', 'lendario', true, '{"presente": "biscoitos-de-gengibre"}'),
  ('presente:meia-natalina', 'outro', 'Meia Natalina', 'Uma meia vermelha e verde, decorada com pequenos desenhos de flocos de neve. Parece ter sido costurada à mão.', 'lendario', true, '{"presente": "meia-natalina"}'),
  ('presente:globo-de-neve', 'outro', 'Globo de Neve', 'Um pequeno globo de vidro contendo uma representação de uma vila coberta de neve. Ao agitá-lo, pequenos flocos brancos começam a dançar em seu interior.', 'lendario', true, '{"presente": "globo-de-neve"}'),
  ('presente:caixa-de-presentes', 'outro', 'Caixa de Presentes', 'Uma caixa cuidadosamente embrulhada em papel vermelho, amarrada com uma fita dourada. Seu conteúdo é desconhecido, mas a embalagem é bastante convidativa.', 'lendario', true, '{"presente": "caixa-de-presentes"}'),
  ('presente:boneco-de-neve', 'outro', 'Boneco de Neve', 'Um pequeno boneco de neve decorativo, feito de porcelana e acompanhado de um cachecol vermelho. Seu sorriso parece estranhamente permanente.', 'lendario', true, '{"presente": "boneco-de-neve"}'),
  ('presente:estrela-de-natal', 'outro', 'Estrela de Natal', 'Uma estrela dourada de decoração, com pequenas pedras brilhantes incrustadas em sua superfície. Pode ser utilizada para enfeitar árvores ou outros ambientes.', 'lendario', true, '{"presente": "estrela-de-natal"}'),
  ('presente:guirlanda-festiva', 'outro', 'Guirlanda Festiva', 'Uma guirlanda artesanal composta por ramos artificiais, pequenas bolas vermelhas e uma fita dourada. Um enfeite tradicional para receber visitantes.', 'lendario', true, '{"presente": "guirlanda-festiva"}'),
  ('presente:sino-de-natal', 'outro', 'Sino de Natal', 'Um pequeno sino de bronze, decorado com uma fita vermelha. Seu som é delicado e pode ser ouvido mesmo à distância.', 'lendario', true, '{"presente": "sino-de-natal"}'),
  ('decoracao:estatua-de-orangotango', 'outro', 'Estátua de Orangotango', 'Uma estátua dourada com o formato de um orangotango segurando um microfone.', 'raro', false, '{"decoracao": "estatua-de-orangotango"}'),
  ('decoracao:tabuleiro-de-xadrez', 'outro', 'Tabuleiro de Xadrez', 'Um velho tabuleiro de xadrez, inesperadamente encontrado sem nenhuma peça faltando.', 'raro', false, '{"decoracao": "tabuleiro-de-xadrez"}'),
  ('decoracao:poltrona-de-veludo', 'outro', 'Poltrona de Veludo', 'Uma poltrona extremamente confortável, acompanhada de uma pequena luminária de leitura.', 'raro', false, '{"decoracao": "poltrona-de-veludo"}'),
  ('decoracao:relogio-de-parede', 'outro', 'Relógio de Parede', 'Um relógio antigo que parece funcionar perfeitamente, embora seus ponteiros ocasionalmente se movimentem na direção errada.', 'raro', false, '{"decoracao": "relogio-de-parede"}'),
  ('decoracao:mascara-de-porcelana', 'outro', 'Máscara de Porcelana', 'Uma máscara branca de expressão sorridente. É difícil dizer se ela foi feita para decorar uma parede ou para esconder o rosto de alguém.', 'raro', false, '{"decoracao": "mascara-de-porcelana"}'),
  ('decoracao:vaso-de-flores-artificiais', 'outro', 'Vaso de Flores Artificiais', 'Um arranjo de flores coloridas que nunca murcham, nunca precisam de água e, aparentemente, nunca deveriam ter sido fabricadas.', 'raro', false, '{"decoracao": "vaso-de-flores-artificiais"}'),
  ('decoracao:cruz-de-madeira', 'outro', 'Cruz de Madeira', 'Um objeto religioso de aparência bastante antiga, com inscrições desgastadas pelo tempo.', 'raro', false, '{"decoracao": "cruz-de-madeira"}'),
  ('decoracao:coroa-de-espinhos', 'outro', 'Coroa de Espinhos', 'Uma peça decorativa feita com galhos retorcidos e pequenos espinhos metálicos. Sua aparência é desagradável, mas existe algo curiosamente fascinante nela.', 'raro', false, '{"decoracao": "coroa-de-espinhos"}'),
  ('decoracao:replica-de-espada', 'outro', 'Réplica de Espada', 'Uma espada antiga, aparentemente utilizada em alguma guerra esquecida. Não possui fio, mas ainda parece bastante intimidadora.', 'raro', false, '{"decoracao": "replica-de-espada"}'),
  ('decoracao:televisao-de-tubo', 'outro', 'Televisão de Tubo', 'Um aparelho televisivo antigo que ainda funciona, embora ocasionalmente apresente interferências sem qualquer explicação.', 'raro', false, '{"decoracao": "televisao-de-tubo"}'),
  ('decoracao:incensario-de-bronze', 'outro', 'Incensário de Bronze', 'Um pequeno recipiente ornamentado, utilizado para queimar incensos durante cerimônias antigas. A fumaça que produz parece permanecer no ambiente por mais tempo do que deveria.', 'raro', false, '{"decoracao": "incensario-de-bronze"}'),
  ('decoracao:maquina-de-fliperama', 'outro', 'Máquina de Fliperama', 'Uma máquina de jogos bastante colorida, com botões gastos e uma tela que ainda exibe pontuações de jogadores desconhecidos.', 'raro', false, '{"decoracao": "maquina-de-fliperama"}')
ON CONFLICT (key) DO NOTHING;

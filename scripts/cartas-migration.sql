-- 26/12: cartas criadas na Mesa (Owner e Anfitrião), com foto. Idempotente: pode rodar de novo sem perder nada. Depende de fundacao.

-- 1. As fotos, recortadas no aparelho para JPEG de até 400 KB. O id vem do conteúdo: a mesma foto enviada de novo é a mesma linha.
CREATE TABLE IF NOT EXISTS carta_fotos (
  id text PRIMARY KEY CHECK (id ~ '^[a-f0-9]{32}$'),
  dados bytea NOT NULL CHECK (octet_length(dados) <= 400000),
  enviada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  enviada_em timestamptz NOT NULL DEFAULT now()
);
-- a mesma foto em 256 px de largura, para as listas de cartas não baixarem a grande
ALTER TABLE carta_fotos ADD COLUMN IF NOT EXISTS mini bytea CHECK (octet_length(mini) <= 60000);

-- 2. As cartas. Sem publicada_em = rascunho, só a Mesa vê. Depois de entrar no jogo a carta não sai mais (alguém pode ter uma):
--    dá para mudar o que está escrito e tirá-la dos sorteios.
CREATE TABLE IF NOT EXISTS cartas_criadas (
  id text PRIMARY KEY CHECK (id ~ '^criada-[a-f0-9]{32}$'),
  nome text NOT NULL CHECK (char_length(nome) BETWEEN 1 AND 40),
  raridade text NOT NULL CHECK (raridade IN ('comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional')),
  tipo text NOT NULL CHECK (tipo IN ('Tempo', 'Ataque', 'Defesa', 'Informação', 'Trapaça')),
  natureza text CHECK (natureza IN ('Usus', 'Benedictio', 'Mutatio', 'Potentia', 'Dominatio')),
  arquetipo text,
  peso smallint NOT NULL DEFAULT 1 CHECK (peso BETWEEN 1 AND 5),
  efeito text NOT NULL DEFAULT '',
  frase text NOT NULL DEFAULT '',
  detalhe text NOT NULL DEFAULT '',
  colecao text,
  foto text REFERENCES carta_fotos(id),
  sorteio boolean NOT NULL DEFAULT true,
  rev integer NOT NULL DEFAULT 1,
  criada_por uuid REFERENCES players(id) ON DELETE SET NULL,
  criada_em timestamptz NOT NULL DEFAULT now(),
  mudada_em timestamptz NOT NULL DEFAULT now(),
  publicada_em timestamptz
);
CREATE INDEX IF NOT EXISTS cartas_criadas_no_jogo ON cartas_criadas (publicada_em) WHERE publicada_em IS NOT NULL;

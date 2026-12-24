/* DEVO v3 · Catedral de Damasco: textos e regras (lidos por igreja-cena.js).
   Falas LITERAIS do Rup (docs/redesign/v2/NOTAS-RUP-02-11.md, itens 9, 10 e 11); só a formatação muda: narração longa dividida em
   duas ou três caixas nas pausas das frases, colchetes da narração viram itálico.
   n = narração · p = você pensa · g = o Erick fala (nome: como aparece) · e = aviso do Sistema · esc = escolha · palco = o que acontece
   pose = a expressão do retrato · fig = o corpo na tela (inteiro só na 1ª aparição; depois perto, a caixa cobre da cintura para baixo).
   Regras: as mesmas do servidor (lib/devo/catedral-server.ts). Orar: aprovado pelo dono em 23/12 (uma prece por dia de Brasília, 40%). */
window.IGREJA = (() => {
  const Q = '???';
  const obs = [{ g: 'Consigo observar as pessoas que passam pela rua lá de cima. Geralmente fico imaginando quem será a próxima a atravessar aquela porta... E gosto de tentar adivinhar.', pose: 'observando', fig: 'perto' }];
  const PRIMEIRA = [
    { palco: 'breu', p: '“O mundo não possui mais as mesmas cores desde que esses acontecimentos estranhos começaram a fazer parte da minha vida.”' },
    { p: '“Talvez exista algum lugar onde eu ainda possa me sentir bem.”' },
    { p: '“Ouvi dizer que existe uma igreja nas redondezas...”' },
    { p: '“Eu deveria ir até lá.”' },
    { palco: 'some', n: '…' },
    { palco: 'sino', n: 'Ouço o tinido de um sino pesado.' },
    { n: 'O som é tão alto que sinto vontade de cobrir os ouvidos.' },
    { palco: 'desce', n: 'Nunca considerei a possibilidade de encontrar algo tão fantasioso nesta cidade. Parece uma igreja antiga, semelhante a uma basílica histórica da qual nunca ouvi falar em lugar algum, nem na internet, nem na televisão.' },
    { n: 'Sua presença transmite uma sensação muito mais pesada e sufocante do que a de qualquer outro templo religioso. Não é acolhedora. É intimidadora.' },
    { n: 'Tanto sua arquitetura quanto o silêncio que a envolve parecem deliberadamente construídos para afastar visitantes. Nada nela me parece convidativo o bastante para despertar o desejo de entrar.' },
    { palco: 'olho', n: 'E os simbolismos espalhados pela entrada... Embora lembrem vagamente aqueles encontrados em algumas vertentes do cristianismo, são diferentes demais para serem associados a qualquer religião que eu conheça.' },
    { p: '“Mesmo com toda essa arquitetura, duvido que seja um templo comum de alguma religião convencional.”' },
    { palco: 'desceDeNovo', p: '“É completamente diferente de todos os outros templos pelos quais passei até hoje.”' },
    { p: '“Talvez agora, sendo alguma coisa diferente de um ser humano, eu finalmente consiga enxergar essas coisas. Essa energia absurda, essa aura... É completamente sobrenatural. Ela me lembra um Deadly Vote.”' },
    { p: '“Será que eu deveria mesmo entrar?”' },
    { esc: [{ t: '[Deixar para outro dia]', acao: true, resp: [{ fim: 'casa' }] }, { t: '[Usar a aldrava]', acao: true }] },
    { palco: 'bate', n: 'Som de uma batida pesada.', espera: true },
    { p: '“Foi bem mais alto do que eu esperava.”' },
    { n: '…' },
    { n: 'Depois de alguns minutos esperando, percebi que ninguém viria me atender.' },
    { n: 'Decidi, então, tentar abrir a porta por conta própria. E, para minha surpresa...' },
    { palco: 'crec', n: 'Crec.' },
    { palco: 'dentro', n: '...', espera: true },
    { p: '“É tão grande quanto parecia por fora.”' },
    { p: '“Tudo aqui parece tão silencioso. Não vejo ninguém além de mim.”' },
    { p: '“Será que vim em um horário ruim?”' },
    { g: 'De forma alguma, Record.', nome: Q, voz: true },
    { palco: 'vira', n: 'O susto me faz virar imediatamente na direção da voz. Só então percebo a presença de alguém que esteve bem atrás de mim durante todo esse tempo.', pose: 'neutro', fig: 'inteiro' },
    { n: 'Era uma figura alta, de aparência masculina, pele acobreada e rosto completamente desprovido de pelos. Seus cabelos eram finos, e vestia uma batina preta, ornamentada com diversos acessórios prateados.', fig: 'inteiro' },
    { g: 'Não tenha medo.', nome: Q, fig: 'inteiro' },
    { g: 'Estive observando. Apenas fiquei curioso para saber se você realmente entraria ou não...', nome: Q, pose: 'observando', fig: 'perto' },
    { esc: [
      { t: 'Quem é você?', resp: [{ g: 'Meu nome é Erick Zorak. Sou o Bispo e humilde aprendiz do Arcebispo desta Catedral que tu, humilde {servo|serva}, agora contemplas.', nome: Q, pose: 'sorriso', fig: 'perto' }] },
      { t: 'Como você leu minha mente?', resp: [{ g: 'Perdão, mas isso não parece algo que alguém consiga fazer com tanta facilidade.', nome: Q, pose: 'neutro', fig: 'perto' }] },
      { t: 'Por quê?', resp: [{ g: '...', nome: Q, pose: 'neutro', fig: 'perto' }] },
    ] },
    ...obs,
    { esc: [
      { t: 'O que é este lugar?', resp: [{ g: 'Uma Catedral... Conhecida como Igreja Ortodoxa de Damasco. Cuidamos de todos os assuntos que você possa imaginar.', pose: 'neutro', fig: 'perto' }] },
      { t: 'Aqui não é normal, certo?', resp: [{ g: 'Isso quem deve me dizer é você. Para mim, tudo aqui parece completamente normal.', pose: 'interessado', fig: 'perto' }] },
    ] },
    { esc: ['Você é um péssimo mentiroso.', 'Quero sair daqui. Não sei do que você está falando!', 'O que posso conseguir neste lugar?'] },
    { g: '[Suspiro...]', pose: 'suspiro', fig: 'perto' },
    { g: 'Eu estava desconfiando. Então é verdade. Você é um de nós.', pose: 'neutro', fig: 'perto' },
    { g: 'Mencionei aquela palavra com R logo no início da nossa conversa. Mas você reagiu tão naturalmente... Nem sequer me perguntou o que eu queria dizer com aquilo. Acho que acabei acertando meu palpite.', pose: 'sorriso', fig: 'perto' },
    { esc: ['...', 'Você está errado.', 'Isso é verdade.', 'E daí?'] },
    { g: 'Diga-me, o que um Record que nunca vi antes está fazendo por aqui?', pose: 'observando', fig: 'perto' },
    { esc: [
      { t: 'Estou... {confuso|confusa}.', resp: [{ g: 'Isso era esperado.', pose: 'neutro', fig: 'perto' }] },
      { t: 'Eu não sei.', resp: [{ g: 'Isso era esperado.', pose: 'neutro', fig: 'perto' }] },
      { t: 'Senti que este lugar era especial, então decidi entrar.', resp: [{ g: 'Então você sente...', pose: 'interessado', fig: 'perto' }, { palco: 'caos', e: '+100 Karma de Caos.', cartao: { icone: 'karma', rot: 'Karma de Caos', grande: '+100' } }] },
      { t: 'Sou um novato da Companhia de Despertados.', resp: [{ g: 'É mesmo? Decepcionante.', pose: 'decepcionado', fig: 'perto' }] },
    ] },
    { g: 'Parece existir muito conflito dentro de você. Talvez devesse aproveitar esta oportunidade que o destino lhe concedeu... Quem sabe este não seja, afinal, o seu verdadeiro lugar?', pose: 'neutro', fig: 'perto' },
    { g: 'Por que não aproveita esta oportunidade para orar comigo?', pose: 'convite', fig: 'perto' },
    { palco: 'descobre', e: 'Nova área desbloqueada — Catedral de Damasco.', cartao: { icone: 'igreja', rot: 'Nova área desbloqueada', grande: 'Catedral de Damasco' } },
    { e: 'A partir de agora, sempre que sair de casa, você poderá escolher a Catedral de Damasco como um de seus destinos.' },
    { g: 'Venha. Tente pelo menos uma vez.', pose: 'convite', fig: 'perto' },
  ];
  const SAUDA = [['Você de novo? Seja {bem-vindo|bem-vinda}.', 'sorriso'], ['Fico feliz que isso tenha se tornado um hábito.', 'sorriso'], ['É sempre bom encontrar rostos familiares.', 'observando'], ['O que há de tão interessante nesta igreja?', 'interessado'], ['Você, hum?', 'observando'], ['Não sei exatamente no que acredita, mas devo admitir que sua fé é admirável.', 'livro']];
  const ADEUS = [['É um pouco mais cedo do que eu gostaria, mas... até logo.', 'neutro'], ['Já vai, não é? Então, adeus.', 'neutro'], ['É sempre bom ver você... Ficarei aguardando nosso próximo encontro.', 'sorriso'], ['Ora, ora. Saindo de fininho, hum? Vá pela sombra.', 'observando'], ['Ainda consigo enxergar você da torre do sino. Vá pela calçada... E tome cuidado.', 'observando'], ['[Suspira tristemente...]', 'suspiro']];

  const EFEITO = {
    'Bênção do Amigo': 'Faz com que seu NPC favorito apareça em sua residência durante três dias consecutivos, a partir do seu próximo retorno para casa.',
    'Bênção do Guerreiro': 'Reduz passivamente em 50% a perda de Tempo durante 24 horas.',
    'Bênção do Artista': 'Aumenta em 30% suas chances de sucesso na confecção de cartas durante as próximas 4 horas.',
    'Bênção do Vidente': 'Dobra sua recompensa de Tempo uma única vez no próximo Deadly Vote que você vencer.',
    'Maldição do Alcoólatra': 'Reduz em 5% sua afinidade com o NPC favorito.',
    'Maldição do Tolo': 'Aumenta em 25% a velocidade de perda de Tempo durante as próximas 24 horas.',
    'Maldição do Golpista': 'Aumenta em 30% suas chances de falha na confecção de cartas durante as próximas 5 tentativas.',
    'Maldição do Charlatão': 'Reduz em 30% suas recompensas de Tempo nos próximos três Deadly Votes dos quais participar.',
  };
  const OFERENDAS = [
    { id: 'arroz', n: 'Arroz Branco', d: 'Arroz fresquinho, ainda dentro do pacote. Despeje-o sobre si mesmo para atrair boa sorte.', r: [['Bênção do Amigo', 40], ['Maldição do Alcoólatra', 30], ['Nada', 30]] },
    { id: 'tambor', n: 'Tambor Antigo', d: 'Um antigo tambor tribal. Bata nele com força até que se quebre, atraindo energias poderosas.', r: [['Bênção do Guerreiro', 30], ['Maldição do Tolo', 40], ['Nada', 30]] },
    { id: 'flauta', n: 'Flauta de Osso', d: 'Uma flauta confeccionada com os ossos de alguém. Toque uma melodia de olhos fechados e aguarde para descobrir o que os espíritos reservaram para você.', r: [['Bênção do Artista', 30], ['Maldição do Golpista', 40], ['Nada', 30]] },
    { id: 'mascara', n: 'Máscara Xamã', d: 'A antiga máscara de madeira de um mestre da feitiçaria. Dance enquanto a utiliza e, antes de quebrá-la, pronuncie seu nome em voz alta para tornar possível o impossível.', r: [['Bênção do Vidente', 40], ['Maldição do Charlatão', 40], ['Nada', 20]] },
  ];
  const IMG = '../../../../../public/images/';
  const PRECES = [
    { id: 'saude', l: 'A', n: 'Desejar por saúde', d: 'Uma bênção de Tempo', v: '+1h', ganho: '+1h de Tempo', img: `${IMG}calendario/icones/ampulheta-128.webp` },
    { id: 'estab', l: 'B', n: 'Desejar estabilidade', d: 'Dracmas Comuns', v: '+2', ganho: '+2 Dracmas Comuns', img: `${IMG}poco/itens/dracma-comum-128.webp` },
    { id: 'rel', l: 'C', n: 'Desejar melhores relações', d: 'Essência de um dos três NPCs mais próximos', v: '+1' },
  ];
  const CHANCE = 40;

  /* ---------- o que esta prova guarda (no jogo: servidor) ---------- */
  const CH = 'v3-igreja', q = new URLSearchParams(location.search);
  const novo = () => ({ v: 1, descoberta: false, caos: false, of: { arroz: 0, tambor: 0, flauta: 0, mascara: 0 }, prece: '', dracmas: 0 });
  let E = null;
  const le = () => { try { const x = JSON.parse(localStorage.getItem(CH) || 'null'); if (x && x.v === 1) E = x } catch {} };   // relê antes de gastar (duas abas abertas)
  if (!q.has('igreja-zera')) le();
  if (!E) E = novo();
  const guarda = () => { try { localStorage.setItem(CH, JSON.stringify(E)) } catch {} };
  const descobre = () => { if (E.descoberta) return; E.descoberta = true; E.of = { arroz: 2, tambor: 1, flauta: 1, mascara: 1 }; guarda() };   // o estoque inicial, uma vez
  if (q.has('igreja-visita')) descobre();
  guarda();
  const BR = 3 * 3600e3, DIA = 864e5;   // o dia vira à meia-noite de Brasília
  const hoje = () => new Date(Date.now() - BR).toISOString().slice(0, 10);
  const falta = () => { const m = Math.max(1, Math.ceil((DIA - (Date.now() - BR) % DIA) / 6e4)); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}min` : `${m}min` };
  const orou = () => E.prece === hoje();
  const forca = q.has('forca') ? +q.get('forca') : null;   // teste da equipe: o índice do resultado
  const dado = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 * 100;
  function reza(id) {
    le(); if (orou()) return null; E.prece = hoje();
    const p = PRECES.find(x => x.id === id), sim = forca != null ? forca === 0 : dado() < CHANCE; E.ultima = { id, sim, ganho: '' }; if (!sim) { guarda(); return { p, sim } }
    E.ultima.ganho = p.ganho || ''; if (id === 'saude') { E.deve = 60; guarda() }   // o relógio só sobe quando a cena mostra o resultado
    if (id === 'estab') { E.dracmas += 2; guarda() }
    if (id === 'rel') { const T = window.TORRES, l = ['imperador', 'observatorio', 'picadeiro'], t = l[Math.floor(dado() / 100 * 3)]; T.E.ess[t] += 1; T.guarda(); E.ultima.ganho = '+1 ' + T.POR[t].essencia; guarda(); return { p: { ...p, ganho: '+1 ' + T.POR[t].essencia, torre: t }, sim } }
    return { p, sim };
  }
  function recebe() { if (!E.deve) return false; const m = E.deve; E.deve = 0; guarda(); SIS.ganhaTempo(m); return true }
  recebe();   // saiu no meio da cena: o que ganhou chega na volta
  function queima(id) {
    const o = OFERENDAS.find(x => x.id === id); le(); if (!o || !(E.of[id] > 0)) return null; E.of[id]--;
    let x = dado(), r = 'Nada'; if (forca != null && o.r[forca]) r = o.r[forca][0]; else for (const [n, p] of o.r) { if (x < p) { r = n; break } x -= p }
    E.ritual = { id, r, visto: false }; guarda();   // se a página fechar no meio, o altar conta o resultado na volta
    return conta(id, r);
  }
  function conta(id, r) {
    const o = OFERENDAS.find(x => x.id === id);
    return { o, r, tipo: r === 'Nada' ? 'nada' : r.startsWith('Bênção') ? 'ben' : 'mal', efeito: r === 'Nada' ? 'Nada aconteceu.' : EFEITO[r] };
  }
  const pendente = () => { le(); return E.ritual && !E.ritual.visto ? conta(E.ritual.id, E.ritual.r) : null }, viu = () => { if (E.ritual) { E.ritual.visto = true; guarda() } };
  return { pendente, viu, PRIMEIRA, SAUDA, ADEUS, OFERENDAS, PRECES, CHANCE, EFEITO, get E() { return E }, guarda, recebe, descobre, orou, falta, reza, queima };
})();

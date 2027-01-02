/* DEVO v3 · Catedral de Damasco: textos e regras (lidos por igreja-cena.js).
   Falas LITERAIS do Rup (docs/redesign/v2/NOTAS-RUP-02-11.md, itens 9, 10 e 11); só a formatação muda: narração longa dividida em
   duas ou três caixas nas pausas das frases, colchetes da narração viram itálico.
   n = narração · p = você pensa · g = o Erick fala (nome: como aparece) · e = aviso do Sistema · esc = escolha · palco = o que acontece
   pose = a expressão do retrato · fig = o corpo na tela (inteiro só na 1ª aparição; depois perto, a caixa cobre da cintura para baixo).
   As regras, o sorteio e o que se ganha são do servidor (lib/devo/catedral-server.ts), pela ponte. */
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
  const IMG = '/images/';
  const PRECES = [
    { id: 'saude', l: 'A', n: 'Desejar por saúde', d: 'Uma bênção de Tempo', v: '+1h', ganho: '+1h de Tempo', img: `${IMG}calendario/icones/ampulheta-128.webp` },
    { id: 'estab', l: 'B', n: 'Desejar estabilidade', d: 'Dracmas Comuns', v: '+2', ganho: '+2 Dracmas Comuns', img: `${IMG}poco/itens/dracma-comum-128.webp` },
    { id: 'rel', l: 'C', n: 'Desejar melhores relações', d: 'Essência de um dos três NPCs mais próximos', v: '+1' },
  ];
  const CHANCE = 40;

  /* ---------- o que é do jogador (do servidor). Neste aparelho só fica onde a 1ª visita parou e qual ritual ainda não foi visto ---------- */
  const CH = 'v3-igreja', E = { pronta: false, eu: '', descoberta: false, caos: false, quis: false, marco: 0, of: { arroz: 0, tambor: 0, flauta: 0, mascara: 0 }, preces: false, vira: 0, ultima: null, ritual: null, chave: '' };
  const guarda = () => { try { localStorage.setItem(CH, JSON.stringify({ eu: E.eu, marco: E.marco, quis: E.quis, chave: E.chave })) } catch {} };
  const le = () => { try { const x = JSON.parse(localStorage.getItem(CH) || 'null'); if (x && x.eu === E.eu) { E.marco = x.marco | 0; E.quis = !!x.quis; E.chave = String(x.chave || '') } } catch {} };
  const DIA = 864e5, SEM = 'Sem resposta do servidor. Confira a conexão.';
  async function traz() {
    const r = await PONTE.busca('catedral'); if (!r.ok) throw new Error(PONTE.cru(r.erro)); const d = r.d;
    if (!d.liberado) throw new Error(PONTE.cru(d.motivo));
    E.eu = d.eu; le(); E.descoberta = d.descoberta; E.caos = d.caos; E.of = d.oferendas; E.ritual = d.ritual; E.fragmento = !!d.fragmento; E.oculto = d.oculto; if (window.RETORNO) RETORNO.recebe(d.retorno); hoje(d.prece); E.pronta = true;
  }
  /* a prece do dia: vira à meia-noite de Brasília, pelo relógio do servidor */
  function hoje(p) { E.preces = !!p; if (p) { E.vira = Date.now() + p.viraMs; E.ultima = p.hoje && resumo(p.hoje) } }
  function resumo(h) {
    const p = PRECES.find(x => x.id === h.prece), g = h.ganho || {}, npc = /^essencia:([a-z]+)$/.exec(g.item || '');
    return { id: h.prece, p, sim: h.atendida, ganho: !h.atendida ? '' : p.ganho || `+${g.quantidade} ${PONTE.cru(g.nome)}`, img: p.img || (npc ? `${IMG}essencias/${npc[1]}-128.webp` : '') };
  }
  const orou = () => { if (E.ultima && Date.now() >= E.vira) { E.ultima = null; while (E.vira <= Date.now()) E.vira += DIA } return !!E.ultima };
  const falta = () => { const m = Math.max(1, Math.ceil((E.vira - Date.now()) / 6e4)); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}min` : `${m}min` };
  const nova = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('');
  let deve = false;   // o Tempo já é seu, mas o relógio de cima só sobe quando a cena mostra o resultado
  function recebe() { const m = deve; deve = false; QUARTO.segura(false); return m }
  // o que estava atrás da coluna: o servidor entrega uma vez só
  async function fragmento() { const r = await PONTE.catedral({ op: 'fragmento' }); if (r.ok) E.fragmento = false; return r.ok ? r : { ok: false, erro: r.erro || SEM } }
  // um pedido por vez: fechar o altar no meio não gasta outra oferenda; ao reabrir, ele espera o mesmo resultado
  let indo = null; const andando = () => indo, um = (qual, f) => { if (!indo) { const p = f().finally(() => { indo = null }); indo = { qual, p } } return indo.p };
  const reza = id => um('orar', () => reza1(id)), queima = id => um('ofer', () => queima1(id));
  async function reza1(id) {
    QUARTO.segura(true); const r = await PONTE.catedral({ op: 'orar', prece: id });
    if (r.ok) { hoje({ hoje: r, viraMs: r.viraMs }); deve = r.atendida && id === 'saude'; if (!deve) QUARTO.segura(false); return E.ultima }
    QUARTO.segura(false); await traz().catch(() => {});   // a resposta pode ter se perdido depois do sorteio
    return orou() ? E.ultima : { erro: r.erro || SEM };
  }
  let deQual = '';
  async function queima1(id) {
    const chave = E.chave = E.chave && deQual === id ? E.chave : nova(); deQual = id; guarda();   // se a página fechar no meio, o altar conta o resultado na volta
    const r = await PONTE.catedral({ op: 'ritual', oferenda: id, chave });
    if (r.ok) { E.of[id] = r.restam; E.ritual = { oferenda: id, resultado: r.resultado, chave }; return conta(id, r.resultado) }
    await traz().catch(() => {}); return pendente() || { erro: r.erro || SEM };
  }
  function conta(id, r) {
    const o = OFERENDAS.find(x => x.id === id);
    return { o, r, tipo: r === 'Nada' ? 'nada' : r.startsWith('Bênção') ? 'ben' : 'mal', efeito: r === 'Nada' ? 'Nada aconteceu.' : EFEITO[r] };
  }
  const pendente = () => E.chave && E.ritual && E.ritual.chave === E.chave ? conta(E.ritual.oferenda, E.ritual.resultado) : null, viu = () => { E.chave = ''; guarda() };
  /* a 1ª visita: o Karma é dado quando o cartão aparece; a Catedral fica descoberta (com as oferendas) quando a cena diz */
  function caos() { E.quis = true; guarda(); PONTE.catedral({ op: 'caos' }).then(r => { if (r.ok) E.caos = true }) }
  async function descobre() {
    for (let k = 0; k < 3 && !E.descoberta; k++) {
      const r = await PONTE.catedral({ op: 'fim', fim: 'altar', escolhas: E.quis ? ['e3'] : [] });
      if (r.ok) { E.descoberta = true; E.of = r.oferendas } else await new Promise(ok => setTimeout(ok, 900));
    }
    return E.descoberta;
  }
  const deixa = () => { if (!E.descoberta) PONTE.catedral({ op: 'fim', fim: 'casa' }) };
  return { traz, pendente, viu, PRIMEIRA, SAUDA, ADEUS, OFERENDAS, PRECES, CHANCE, EFEITO, E, guarda, recebe, descobre, deixa, caos, orou, falta, reza, queima, andando, fragmento };
})();

/* Mesa da equipe · parte 3, lote 3 (Casa inteira): cosméticos, Poço, Confecção, anúncios, Registro e ajustes.
   Catálogo de scripts/cosmeticos-migration.sql; Poço de poco-tabela-dono-migration.sql; ajustes de devo_config (todas as migrações).
   Quem tem o quê, anúncios e as linhas antigas do Registro são exemplos da prova. */
(function () {
  const M = window.MESA, Z = M.sup, P = '../../../../../public/images/', D = 864e5, ago = Date.now(), dia = (d, h, m) => { const t = new Date(ago); t.setDate(t.getDate() + d); t.setHours(h, m, 0, 0); return Math.min(+t, ago - 6e5) };
  /* [chave, nome, descrição, raridade, lugar, animado, no Poço, origem, ordem, arte, estilo, automático] */
  const COS = [
    ["moldura-heranca-marfim","Herança de Marfim","Filigrana de prata, pérolas e um camafeu de família. Passa de mão em mão sem perder o brilho.","raro","moldura",0,1,"poco",10,"heranca-marfim/moldura-256.webp",0],
    ["moldura-relogio-fim","Relógio do Fim","Mostrador em arco, engrenagens à mostra e um pêndulo curto. Marca o tempo que ainda resta.","epico","moldura",1,0,"semanal",20,"relogio-fim/moldura-256.webp",0],
    ["moldura-pacto-carmesim","Pacto Carmesim","Ferro enegrecido preso por ramos de espinhos e rosas cor de vinho. Um acordo que não se desfaz.","epico","moldura",0,1,"poco",30,"pacto-carmesim/moldura-256.webp",0],
    ["moldura-olho-arcano","Olho do Arcano","Arco de aço com um olho atento no alto, glifos em volta e cristais de ametista.","lendario","moldura",1,1,"poco",40,"olho-arcano/moldura-256.webp",0],
    ["moldura-banquete-javali","Banquete do Javali","Ouro envelhecido, presas no alto e a mesa posta: cartas e fichas da casa do Javali.","lendario","moldura",0,0,"semanal",50,"banquete-javali/moldura-256.webp",0],
    ["moldura-asas-coruja","Asas da Coruja","Penas de prata abertas sob uma lua crescente. Quem vigia à noite também é vigiado.","raro","moldura",0,1,"poco",60,"asas-coruja/moldura-256.webp",0],
    ["moldura-fortuna-rato","Fortuna do Rato","Moedas antigas, uma corrente fina e um dado que sempre cai do lado certo.","incomum","moldura",0,1,"poco",70,"fortuna-rato/moldura-256.webp",0],
    ["moldura-ultima-badalada","Última Badalada","Um relógio que não pertence a este mundo. O pêndulo não para e o sino toca uma última vez.","arcano","moldura",1,0,"deadly_vote",80,"ultima-badalada/moldura-256.webp",0],
    ["mini-heranca-marfim","Herança de Marfim","Versão do miniperfil: marfim, pérolas e o camafeu no alto.","raro","mini",0,1,"poco",10,"heranca-marfim/mini-256.webp",0],
    ["mini-relogio-fim","Relógio do Fim","Versão do miniperfil: meio mostrador e engrenagens nos cantos.","epico","mini",1,0,"semanal",20,"relogio-fim/mini-256.webp",0],
    ["mini-pacto-carmesim","Pacto Carmesim","Versão do miniperfil: duas rosas fechando os cantos.","epico","mini",0,1,"poco",30,"pacto-carmesim/mini-256.webp",0],
    ["mini-olho-arcano","Olho do Arcano","Versão do miniperfil: o olho no alto e cristais nos lados.","lendario","mini",1,1,"poco",40,"olho-arcano/mini-256.webp",0],
    ["mini-banquete-javali","Banquete do Javali","Versão do miniperfil: presas, uma carta e duas fichas.","lendario","mini",0,0,"semanal",50,"banquete-javali/mini-256.webp",0],
    ["mini-asas-coruja","Asas da Coruja","Versão do miniperfil: asas pequenas e a lua.","raro","mini",0,1,"poco",60,"asas-coruja/mini-256.webp",0],
    ["mini-fortuna-rato","Fortuna do Rato","Versão do miniperfil: corrente, moedas e o dado.","incomum","mini",0,1,"poco",70,"fortuna-rato/mini-256.webp",0],
    ["mini-ultima-badalada","Última Badalada","Versão do miniperfil: o mostrador inteiro em volta do rosto.","arcano","mini",1,0,"deadly_vote",80,"ultima-badalada/mini-256.webp",0],
    ["emblema-rosa-sangue","Rosa de Sangue","Uma rosa que ainda pinga. Ninguém pergunta de quem.","raro","emblema",0,1,"poco",10,"rosa-sangue/emblema-256.webp",0],
    ["emblema-coroa-partida","Coroa Partida","As duas metades de uma coroa que não voltou a se fechar.","epico","emblema",0,1,"poco",20,"coroa-partida/emblema-256.webp",0],
    ["emblema-ampulheta-dourada","Ampulheta Dourada","A areia corre devagar para quem tem tempo de sobra.","incomum","emblema",0,1,"poco",30,"ampulheta-dourada/emblema-256.webp",0],
    ["emblema-olho-destino","Olho do Destino","Vê o que vem antes de chegar. Às vezes pisca.","lendario","emblema",1,1,"poco",40,"olho-destino/emblema-256.webp",0],
    ["emblema-chave-proibida","Chave Proibida","Abre uma porta que ninguém deveria abrir.","raro","emblema",0,1,"poco",50,"chave-proibida/emblema-256.webp",0],
    ["emblema-as-espadas","Ás de Espadas","A carta mais alta da mesa, ou a última.","comum","emblema",0,1,"poco",60,"as-espadas/emblema-256.webp",0],
    ["emblema-lua-escarlate","Lua Escarlate","Nasce vermelha nas noites em que alguém não volta.","epico","emblema",1,1,"poco",70,"lua-escarlate/emblema-256.webp",0],
    ["emblema-fragmento-celestial","Fragmento Celestial","Lasca de uma estrela que caiu durante um Deadly Vote.","arcano","emblema",1,0,"deadly_vote",80,"fragmento-celestial/emblema-256.webp",0],
    ["emblema-engrenagem-herdeiro","Engrenagem do Herdeiro","Peça de um mecanismo que só o Herdeiro sabe montar.","epico","emblema",1,0,"semanal",90,"engrenagem-herdeiro/emblema-256.webp",0],
    ["emblema-pena-coruja","Pena de Prata","Caiu da asa da Coruja numa noite de lua fina.","incomum","emblema",0,1,"poco",100,"pena-coruja/emblema-256.webp",0],
    ["emblema-ficha-javali","Ficha do Javali","Ficha da casa. Vale o que o Javali disser que vale.","comum","emblema",0,0,"semanal",110,"ficha-javali/emblema-256.webp",0],
    ["emblema-selo-anfitriao","Selo do Anfitrião","Insígnia dos Anfitriões do DEVO. Aparece sozinha ao lado do nome de quem recebe os convidados.","lendario","emblema",0,0,"anfitriao",999,"selo-anfitriao/emblema-256.webp",0,1],
    ["balao-correspondencia-real","Correspondência Real","Papel de carta com filigrana de ouro e lacre de cera.","raro","balao",0,1,"poco",10,"correspondencia-real/balao-256.webp",0],
    ["balao-confissao-carmesim","Confissão Carmesim","Vinho escuro, rosas nos cantos. Para o que se diz baixo.","epico","balao",0,1,"poco",20,"confissao-carmesim/balao-256.webp",0],
    ["balao-ecos-arcano","Ecos do Arcano","Fundo de noite com glifos que acendem devagar.","lendario","balao",1,1,"poco",30,"ecos-arcano/balao-256.webp",0],
    ["balao-ultimo-suspiro","Último Suspiro","Tons frios e um pequeno relógio que não para.","raro","balao",1,1,"poco",40,"ultimo-suspiro/balao-256.webp",0],
    ["balao-mesa-destino","Mesa do Destino","Feltro da mesa, uma carta e uma ficha. A aposta está feita.","incomum","balao",0,0,"semanal",50,"mesa-destino/balao-256.webp",0],
    ["efeito-assinatura-noturna","Assinatura Noturna","O nome escrito em itálico de aço, com um brilho de ametista.","arcano","efeito",0,0,"evento",10,"",{"fonte":"classica","cores":["#e6e9f2","#8a7cc8"]}],
    ["efeito-brasa-carmesim","Brasa Carmesim","O nome em letra de estandarte, cor de brasa.","epico","efeito",0,0,"deadly_vote",20,"",{"fonte":"gotica","cores":["#ffb36b","#c8321f"]}],
    ["efeito-geada-prata","Geada de Prata","O nome em prata fria, com um reflexo que passa de vez em quando.","raro","efeito",1,0,"semanal",30,"",{"fonte":"real","cores":["#ffffff","#9aa8c0"]}],
    ["moldura-asas-crepusculo","Asas do Crepúsculo","Penas negras e prateadas abertas em volta do rosto, cristais carmesins e correntes finas que balançam.","lendario","moldura",0,0,"evento",5,"asas-do-crepusculo/moldura-256.webp",0],
    ["mini-asas-crepusculo","Asas do Crepúsculo","Versão do miniperfil: a asa negra, a prateada e o coração carmesim.","lendario","mini",0,0,"evento",5,"asas-do-crepusculo/mini-256.webp",0],
    ["emblema-coracao-condessa","Coração da Condessa","Coração de cristal vermelho num broche de ouro, preso a um laço de seda escura.","lendario","emblema",1,0,"evento",5,"coracao-da-condessa/emblema-256.webp",0],
    ["moldura-catedral-esquecida","Catedral Esquecida","Arcos góticos de pedra escura, vitrais apagados e uma rosácea sobre a cabeça. Ninguém reza mais ali.","epico","moldura",1,1,"poco",85,"catedral-esquecida/moldura-256.webp",0],
    ["mini-catedral-esquecida","Catedral Esquecida","Versão do miniperfil: a rosácea e os arcos de pedra.","epico","mini",0,1,"poco",85,"catedral-esquecida/mini-256.webp",0],
    ["moldura-relicario-marfim","Relicário de Marfim","Um relicário de marfim e ouro velho, fechado com cuidado em volta do retrato.","raro","moldura",0,1,"poco",15,"relicario-marfim/moldura-256.webp",0],
    ["mini-relicario-marfim","Relicário de Marfim","Versão do miniperfil: marfim e ouro velho.","raro","mini",0,1,"poco",15,"relicario-marfim/mini-256.webp",0],
    ["emblema-fortuna-profana","Fortuna Profana","Cartas, dados e fichas presos a um rubi por uma corrente de ouro. A casa sempre cobra.","epico","emblema",0,1,"poco",45,"fortuna-profana/emblema-256.webp",0],
    ["nome-pergaminho-real","Pergaminho Real","Letras de chancelaria em tinta sépia e ouro baço.","incomum","efeito",0,1,"poco",10,"",{"fonte":"real","cores":["#ece5d8","#bab09f"],"efeito":"gradiente"}],
    ["nome-tinta-gotica","Tinta Gótica","O nome em letra negra, como num registro antigo.","comum","efeito",0,1,"poco",11,"",{"fonte":"gotica","cores":["#d9d8d4"],"efeito":"nenhum"}],
    ["nome-fliperama","Fliperama","Letra de fliperama que pulsa devagar, verde de tela velha.","incomum","efeito",1,1,"poco",12,"",{"fonte":"pixel","cores":["#7cf2c8","#2a7a5e"],"efeito":"pulso"}],
    ["nome-vela-funebre","Vela Fúnebre","Pergaminho à luz de vela: o brilho sobe e desce.","raro","efeito",1,1,"poco",13,"",{"fonte":"pergaminho","cores":["#f2d39b","#c26a1c"],"efeito":"pulso"}],
    ["nome-corsario","Corsário","Letra de mapa de pirata, contornada como cartaz.","raro","efeito",0,1,"poco",14,"",{"fonte":"pirata","cores":["#e2c27a","#3a240c"],"efeito":"toon"}],
    ["nome-caligrafia-noturna","Caligrafia Noturna","Traço de pena com um halo de ametista.","raro","efeito",0,1,"poco",15,"",{"fonte":"caligrafia","cores":["#f1e7e9","#8a7cc8"],"efeito":"glow"}],
    ["nome-veu-ametista","Véu de Ametista","Capitulares com um reflexo que atravessa o nome.","raro","efeito",1,1,"poco",16,"",{"fonte":"decorativa","cores":["#c2b9ec","#8a7cc8","#efe9ff"],"efeito":"brilho"}],
    ["nome-champanhe","Aço Champanhe","Champanhe e aço em gradiente que corre devagar.","epico","efeito",1,0,"semanal",17,"",{"fonte":"classica","cores":["#f3d48a","#7f8fbf","#fff4d6"],"efeito":"gradiente-movel"}],
    ["nome-sangue-neon","Letreiro de Sangue","Neon vermelho de cassino, com uma falha de vez em quando.","epico","efeito",1,0,"deadly_vote",18,"",{"fonte":"impacto","cores":["#ff3a5c","#a3121f"],"efeito":"neon"}],
    ["nome-aurora-arcana","Aurora Arcana","Ametista, rosa-seco e champanhe correndo pelo nome.","lendario","efeito",1,0,"evento",19,"",{"fonte":"real","cores":["#8a7cc8","#c98a95","#e3d3ae"],"efeito":"gradiente-movel"}],
    ["borda-aco-escovado","Aço Escovado","Aço escuro com filete champanhe. Discreta.","comum","borda",0,1,"poco",10,"",{"estilo":"aco","cores":["#bab09f","#8a7cc8"],"animada":false}],
    ["borda-veludo-carmesim","Veludo Carmesim","Veludo cor de vinho com filigrana dourada.","raro","borda",0,1,"poco",11,"",{"estilo":"veludo","cores":["#e3d3ae","#5c1424"],"animada":false}],
    ["borda-nevoa-cemiterio","Névoa do Cemitério","Uma névoa fria que passa devagar atrás do nome.","raro","borda",1,1,"poco",12,"",{"estilo":"nevoa","cores":["#c9ccd6","#2a2f3a"],"animada":true}],
    ["borda-vitral-capela","Vitral da Capela","Vitrais de capela com luz que respira.","epico","borda",1,0,"semanal",13,"",{"estilo":"vitral","cores":["#8a7cc8","#a3121f","#2f5a8a"],"animada":true}],
    ["borda-brasas","Brasas","Brasas subindo de um fundo em carvão.","epico","borda",1,0,"deadly_vote",14,"",{"estilo":"brasas","cores":["#ffb36b","#5c1a10","#ff6a3d"],"animada":true}],
    ["borda-constelacao","Constelação","Céu de estrelas que piscam, ligadas por linhas finas.","lendario","borda",1,0,"evento",15,"",{"estilo":"constelacao","cores":["#e3d3ae","#2a2448","#c2b9ec"],"animada":true}],
    ["borda-circulo-arcano","Círculo Arcano","Um anel rúnico de ametista girando sem pressa.","arcano","borda",1,0,"evento",16,"",{"estilo":"arcano","cores":["#c2b9ec","#3b2f6b","#8a7cc8"],"animada":true}],
    ["balao-cinza-fumaca","Cinza Fumaça","Fumaça fria com filete de aço.","comum","balao",0,1,"poco",40,"",{"fundo":"#1c1d22","borda":"#5d6070","texto":"#e6e7ec","filete":"#9aa0b4"}],
    ["balao-aco-champanhe","Aço Champanhe","Aço escuro com filete champanhe.","incomum","balao",0,1,"poco",41,"",{"fundo":"#2a2926","borda":"#bab09f","texto":"#f3eee4","filete":"#e3d3ae"}],
    ["balao-veu-ametista","Véu de Ametista","Roxo profundo com um fio de ametista.","raro","balao",0,1,"poco",42,"",{"fundo":"#241d38","borda":"#8a7cc8","texto":"#efe9ff","filete":"#c2b9ec"}],
    ["balao-tinta-vinho","Tinta de Vinho","Vinho escuro com borda de sangue.","raro","balao",0,1,"poco",43,"",{"fundo":"#3a0f18","borda":"#a3121f","texto":"#f1e7e9","filete":"#c98a95"}],
    ["balao-ouro-velho","Ouro Velho","Papel de cartório com moldura de ouro gasto.","epico","balao",0,0,"semanal",44,"",{"fundo":"#e9dfc6","borda":"#8a6a2a","texto":"#2a2320","filete":"#b8923a"}]
  ].map(([k, n, d, r, c, an, po, o, or, a, e, au]) => ({ k: 'cosmetico:' + k, n, d, r, c, an: !!an, po: !!po, o, or, arte: a ? P + 'cosmeticos/' + a : '', e, au: !!au, on: true }));
  const tem = {}; [['emblema-rosa-sangue', 0, 3, 9, 5], ['moldura-asas-coruja', 0, 11], ['mini-asas-coruja', 0, 11], ['emblema-coroa-partida', 3, 7], ['emblema-ampulheta-dourada', 1, 4, 6, 9, 12, 15], ['emblema-as-espadas', 0, 2, 5, 8, 10, 14], ['nome-tinta-gotica', 1, 3, 8], ['borda-aco-escovado', 2, 6, 9, 10], ['balao-cinza-fumaca', 4, 12], ['moldura-ultima-badalada', 9], ['emblema-selo-anfitriao', 'garca', 'mirante'], ['moldura-fortuna-rato', 7, 14], ['balao-mesa-destino', 0]].forEach(([k, ...l]) => tem['cosmetico:' + k] = l);
  const usa = {}; Object.entries(tem).forEach(([k, l]) => usa[k] = l.filter((x, i) => i % 2 === 0));

  /* ---------- o Poço: pesos da tabela do dono (23/10) ---------- */
  const PO = P + 'poco/', SEC = [['lixo', 'Nada de valor', 'Some no balde', PO + 'lixo-chave_torta.webp'], ['capsula', 'Cápsula do tempo', 'Vai para o Diário', PO + 'capsula.webp'], ['fragmento', 'Fragmento Arcano', 'De 1 a 2 por vez', PO + 'fragmento.webp'], ['essencia', 'Essência de afinidade', 'De 1 a 3 por vez', PO + 'essencia.webp'], ['cosmetico', 'Item estético', 'Pela raridade', P + 'cosmeticos/rosa-sangue/emblema-256.webp']];
  const premio = (id, k, r, peso, moedas) => ({ id, tipo: 'item', k, nome: '', desc: '', img: '', r, peso, q: 1, est: null, dados: 0, moedas, on: true });
  const PESOS = { dracma_comum: { lixo: 70, capsula: 10, fragmento: 8, essencia: 0, cosmetico: 0 }, dracma_incomum: { lixo: 50, capsula: 15, fragmento: 15, essencia: 0, cosmetico: 4 }, dracma_rara: { lixo: 30, capsula: 16, fragmento: 16, essencia: 0, cosmetico: 8 } };
  const PREMIOS = [['comum', 'presente', 9], ['comum', 'iniciante', 3], ['incomum', 'presente', 11], ['incomum', 'iniciante', 4], ['incomum', 'gfa', 1], ['rara', 'presente', 13], ['rara', 'iniciante', 8], ['rara', 'intermediario', 5], ['rara', 'gfa', 4]].map(([m, k, p]) => premio(`${m}-${k}`, k === 'gfa' ? 'grande_fragmento_arcano' : 'pacote:' + k, { intermediario: 'raro', gfa: 'lendario' }[k] || 'incomum', p, ['dracma_' + m]));
  const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], DENTRO = { capsula: ROM.map((r, i) => ({ k: 'capsula:00' + (i + 1), n: 'Cápsula do Tempo ' + r, r: 'raro', on: true })), essencia: window.MESA_ITENS.filter(i => i[1] === 'essencia').map(i => ({ k: i[0], n: i[2], r: 'incomum', on: true })) };
  const LIXO = [['chave_torta', 'Chave torta'], ['boleto', 'Boleto'], ['chiclete', 'Chiclete'], ['curativo', 'Curativo'], ['dente', 'Dente'], ['meia', 'Meia'], ['pedra', 'Pedra'], ['tampa', 'Tampa'], ['tampao', 'Tampão'], ['agua_suja', 'Água suja'], ['nada', 'Nada']].map(([k, n]) => [PO + `lixo-${k}.webp`, n]);

  /* ---------- ajustes: cada chave de devo_config com campos de gente ----------
     tipos: num (com un), min (minutos, mostra em horas), sim, op, tx, cor; par = linha com vários números */
  const n = (c, nome, v, min, max, x = {}) => ({ t: 'num', c, n: nome, v, min, max, ...x }), mi = (c, nome, v, min, max, x) => n(c, nome, v, min, max, { t: 'min', ...x }), sim = (c, nome, v, s) => ({ t: 'sim', c, n: nome, v, s }), op = (c, nome, v, l) => ({ t: 'op', c, n: nome, v, l }), tx = (c, nome, v, max, um) => ({ t: 'tx', c, n: nome, v, max, um }), par = (nome, v, max, x = {}) => ({ t: 'par', n: nome, v, max, min: 0, ...x });
  const VIRT = Z.VS.map(v => [v, Z.VN[v]]), MOE = [['dracma_comum', 'Dracma Comum'], ['dracma_incomum', 'Dracma Incomum'], ['dracma_rara', 'Dracma Rara']], RARC = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário', arcano: 'Arcano' };
  const CO = window.CORP?.REGRAS || { titulo: 'Código da Companhia de Despertados', artigos: [] }, a = (k, nome, nota, campos, x = {}) => ({ k, n: nome, nota, campos, prov: true, ...x });
  const CASA = [
    a('confeccao.raridade', 'Tempo e espera', 'O Tempo sai do pulso na hora. A espera é até a carta ficar pronta.', [par('Incomum', [30, 60], 43200), par('Rara', [90, 180], 43200), par('Ultra Rara', [240, 480], 43200), par('Lendária', [600, 1440], 43200)], { cab: ['Fabricar', 'Tempo (min)', 'Espera (min)'], min: true, casa: 1 }),
    a('confeccao.experimento', 'Combinação e reserva', 'A reserva é o Tempo que o pulso precisa manter depois de pagar.', [mi('t', 'Tempo sem receita', 60, 0, 43200), mi('e', 'Espera sem receita', 120, 0, 43200), mi('r', 'Reserva do pulso', 60, 0, 1440)], { casa: 1 }),
    a('confeccao.espacos', 'Espaços da mesa', 'Quantas fabricações cabem ao mesmo tempo em cada nível.', [1, 1, 2, 2, 3, 3].map((v, i) => n('n' + (i + 1), 'Nível ' + (i + 1), v, 1, 6)), { casa: 1 }),
    a('confeccao.aprimorar', 'Aprimorar a mesa', 'Tempo cobrado uma vez para subir a mesa de nível.', [180, 360, 720, 1440, 2880].map((v, i) => mi('n' + (i + 2), 'Até o nível ' + (i + 2), v, 0, 43200)), { casa: 1 })];
  const JOGOSV = [['chess', 'Living Chess', 'ouros'], ['ink-run', 'Fuga da Tinta', 'ouros'], ['hot-bomb', 'Bomba Quente', 'espadas'], ['bluff', 'Blefe', 'escudos']];
  const CICLO = [{ t: 'pp', q: 50 }, { t: 'pp', q: 75 }, { t: 'frag', q: 2 }, { t: 'tempo', q: 120 }, { t: 'dra', q: 5 }, { t: 'dra2', q: 2 }, { t: 'carta', q: 1, r: 'incomum' }];
  const AREAS = [
    ['Poço dos Milagres', 'mesa/p-dracma', [{ ir: 'poco', n: 'Chances de cada Dracma', s: 'Seções e prêmios da casa' },
      a('poco.giro_gratis_diario', 'Giro grátis do dia', 'Todo jogador ganha estes giros uma vez por dia.', [op('m', 'Dracma', 'dracma_comum', MOE), n('q', 'Giros por dia', 1, 0, 20)]),
      a('poco.manivela', 'Manivela', 'Cada acerto encolhe só a parte sem valor do sorteio.', [n('a', 'Acertos possíveis', 5, 1, 5), n('r', 'Cada acerto tira do lixo', 8, 0, 20, { un: '%', dec: 1 }), n('f', 'Modo lento', 1.6, 1, 4, { un: 'vezes', dec: 1 }), n('s', 'Duração da rodada', 9, 3, 60, { un: 's', dec: 1 })]),
      a('poco.manivela.ritmo', 'Ritmo da manivela', 'A área de acerto encolhe e o ponteiro acelera a cada acerto.', [[26, 1.9], [20, 1.65], [15.5, 1.45], [12, 1.28], [9, 1.14]].map((v, i) => par(`${i + 1}º acerto`, v, 100, { dec: 2, min: .1 })), { cab: ['Tentativa', 'Área (%)', 'Volta (s)'] }),
      a('poco.quantidades', 'Quanto vem no balde', 'Antes do bônus do balde de cada jogador.', [par('Fragmentos', [1, 2], 99, { min: 1, ord: 1 }), par('Essências', [1, 3], 99, { min: 1, ord: 1 })], { cab: ['Achado', 'Mínimo', 'Máximo'] }),
      a('poco.raridade_pesos', 'Raridade do item estético', 'Peso de cada raridade quando sai um item estético. Zero nunca sai.', Object.entries({ comum: 50, incomum: 30, raro: 14, epico: 5, lendario: 1, arcano: 0 }).map(([k, v]) => n(k, RARC[k], v, 0, 1e6, { dec: 2 })), { soma: 1 })]],
    ['Calendário', 'mesa/ic-calendario', [{ ir: 'calendario', n: 'Eventos e regras do check-in', s: 'Datas, faltas e Virtude' }, { k: 'calendario.checkin.ciclo', n: 'Prêmios do check-in', nota: 'Os sete dias do ciclo diário.', ciclo: CICLO, prov: false }]],
    ['Virtudes', 'mesa/fig-chave', [{ ir: 'virtudes', n: 'Afinidades, limites e textos', s: 'Regras de cada Arcano' },
      a('virtudes.fontes.jogos', 'P.P. por partida', 'O que cada partida da Sala de Jogos rende.', JOGOSV.map(j => par(j[1], [3, 2, 1], 999)), { cab: ['Jogo', 'Vitória', 'Empate', 'Derrota'] }),
      a('virtudes.fontes.virtude', 'Virtude de cada jogo', 'Para onde vão os P.P. da partida.', JOGOSV.map(j => op(j[0], j[1], j[2], VIRT))),
      a('virtudes.fontes.deadly_vote', 'P.P. no Deadly Vote', 'Quem sobrevive recebe os três.', [n('pp', 'Participar, em Paus', 2, 0, 999), n('st', 'Sobreviver, em Taças', 2, 0, 999), n('sp', 'Sobreviver, em Paus', 1, 0, 999)]),
      a('virtudes.evolucao', 'Evolução', 'Com zero no esforço, só a afinidade do Arcano decide a divisão.', [n('d', 'Peso do esforço', 35, 0, 100, { un: '%' }), n('f', 'Fragmentos por Evolução', 0, 0, 9999)])]],
    ['Salão das Máscaras', 'mesa/fig-mascara', [{ ir: 'salao', n: 'Aberturas e eventos', s: 'Calendário do Salão' },
      a('salao.bandeja', 'Bandeja e lances', 'Lance e aumento valem para os próximos lotes. O resto vale na hora.', [op('m', 'Raridade mínima', 'incomum', [['comum', 'Comum'], ['incomum', 'Incomum'], ['rara', 'Rara'], ['ultra_rara', 'Ultra Rara'], ['lendaria', 'Lendária']]), n('v', 'Vagas por edição', 12, 1, 200), n('j', 'Lotes por jogador', 3, 1, 50), mi('l', 'Lance mínimo', 30, 1, 1e4), mi('i', 'Aumento de cada lance', 10, 1, 1000), mi('r', 'Reserva do pulso', 30, 0, 1440)]),
      a('salao.contratos', 'Contratos', 'A divulgação volta para o jogador se o lote for recusado.', [par('Avulso', [20, 15], 1440), par('Patrono', [10, 10], 1440), par('Mecenas', [5, 5], 1440)], { cab: ['Contrato', 'Divulgar (min)', 'Comissão (%)'], pct: 1 }),
      a('salao.anuncios', 'Mural', 'Propostas não têm custo.', [mi('c', 'Custo da propaganda', 60, 0, 1e4), n('d', 'Dias no mural', 9, 1, 60)])]],
    ['Corporações', 'mesa/fig-coroa', [
      a('corporacoes.criacao', 'Fundar uma Corporação', 'O que a pessoa paga e precisa ter.', [mi('c', 'Custo', 360, 0, 4320), mi('r', 'Reserva do pulso', 120, 0, 4320), n('m', 'Máximo de membros', 12, 2, 200), n('s', 'Deadly Votes sobrevividos', 1, 0, 999), n('d', 'Dias de registro', 0, 0, 3650), n('k', 'Cartas no inventário', 3, 0, 999), sim('v', 'Devolver o Tempo se o pedido for recusado', true)]),
      a('corporacoes.transferencia', 'Cartas entre membros', 'A conta do dia zera à meia-noite, no horário de Brasília.', [n('d', 'Cartas por dia', 5, 0, 100)]),
      a('corporacoes.perfil_visivel', 'Perfil do candidato', 'O que o líder e o vice veem num pedido de entrada.', [['personagem', 'Personagem'], ['registro_desde', 'Data de registro'], ['deadly_votes', 'Deadly Votes'], ['cartas', 'Cartas'], ['aparencia', 'Aparência']].map(([k, t]) => sim(k, t, true))),
      a('corporacoes.codigo_regras', 'Código da Companhia', 'O texto que toda Corporação lê.', [tx('t', 'Título', CO.titulo, 60, 1), ...CO.artigos.map((t, i) => tx('a' + i, `Artigo ${ROM[i]}`, t.replace(/^[IVX]+\. /, ''), 300))], { lista: 1 }),
      a('corporacoes.jogos_coletivos', 'Jogos coletivos', 'Aparecem como "em breve".', [tx('v', 'Vigília Coletiva', 'Um jogo especial em que a Corporação inteira divide o mesmo relógio.', 200), n('vm', 'Mínimo de membros', 3, 2, 99), tx('t', 'Torneio entre Corporações', 'Disputa entre Corporações oficiais, com prêmios para todos os membros.', 200), n('tm', 'Mínimo de membros', 4, 2, 99)])]],
    ['Casa e histórias', 'mesa/fig-relogio', [{ ir: 'casa', n: 'Confecção de cartas', s: 'Tempo, espaços e receitas' },
      a('narrativa.galo_casa', 'Visita do Galo', 'A visita é a história que abre a Casa.', [n('e', 'Aplicativos abertos antes', 2, 0, 9), mi('t', 'Tempo na resposta "Galo…?"', 60, 0, 1440)]),
      a('narrativa.melissa_corporacoes', 'Multa da Melissa', 'Sai do pulso de quem pergunta pelas Necro-Corporações.', [mi('m', 'Multa', 90, 0, 1440)])]],
    ['Entrada no jogo', 'mesa/lacre', [{ ir: 'convites', n: 'Convites', s: 'Códigos criados pela equipe' }, { ir: 'anuncios', n: 'Anúncios', s: 'Avisos do Início' },
      a('convites.cota_inicial', 'Convites de cada jogador', 'Quantos cada conta nova recebe. Não renova.', [n('c', 'Convites', 1, 0, 50)], { prov: false }),
      a('desbloqueio.livres', 'Abertos desde o começo', 'Sem marca, o aplicativo só abre depois da história dele.', Object.entries(Z.FLAGS).map(([k, t]) => sim(k, t.replace(' (narrativa)', ''), k === 'calendario')))]],
    ['Cosméticos', 'mesa/p-moldura', [{ ir: 'cosmeticos', n: 'Catálogo', s: 'Criar, editar e conceder' }, a('cosmeticos.raridades', 'Cor das raridades', 'A cor do nome e a força do brilho em volta.', [['#8f8e8b', 0], ['#b7b3a8', 25], ['#d9d8d4', 35], ['#c98a95', 35], ['#e3d3ae', 40], ['#c2b9ec', 50]].map((v, i) => par(Object.values(RARC)[i], v, 100, { cor: 1 })), { cab: ['Raridade', 'Cor', 'Brilho (%)'] })]]];

  /* ---------- Registro ---------- */
  const TIPOS = { rec: 'Recompensas', car: 'Cargos', vin: 'Vínculos', lib: 'Desbloqueios', dv: 'Deadly Votes', mod: 'Moderação', sal: 'Salão', cos: 'Cosméticos', poc: 'Poço', cfg: 'Configuração', vir: 'Virtudes', cal: 'Calendário', cor: 'Corporações', con: 'Convites' };
  const r = (d, h, m, t, a, q, para, x = '') => ({ em: dia(d, h, m), t, a, q, para, x });
  const REG = [
    r(0, 9, 12, 'rec', 'Recompensa entregue', 'Garça', 'Nyx', 'Carta Incomum. Caso 508.'), r(0, 8, 40, 'dv', 'Resultado aplicado', 'Corvo', 'Caso 508', 'Quatro sobreviveram e uma pessoa foi eliminada.'), r(-1, 22, 5, 'cfg', 'Configuração alterada', 'Jinta', 'Limites por Estágio', 'O teto do Estágio III passou de 220 para 240 P.P.'),
    r(-1, 20, 31, 'poc', 'Prêmio do Poço incluído', 'Jinta', 'Pacote Intermediário', 'Peso 5, só na Dracma Rara.'), r(-1, 19, 2, 'cos', 'Cosmético concedido', 'Jinta', 'Caio', 'Coroa Partida. Motivo: venceu o concurso de fantasias.'), r(-1, 18, 45, 'lib', 'Sistema liberado', 'Garça', 'Selene', 'Salão das Máscaras.'), r(-2, 21, 18, 'vir', 'Virtudes evoluídas', 'Sistema', 'Nyx', 'A Força, do Estágio II ao III.'),
    r(-2, 17, 30, 'vin', 'Dealer transferido', 'Jinta', 'Corvo', 'Da Mesa alta para Garça.'), r(-3, 16, 4, 'mod', 'Conta suspensa', 'Jinta', Z.JOG[13].nome, 'Usou uma segunda conta para receber cartas de si mesmo na Sala de Trocas.'), r(-3, 15, 50, 'rec', 'Item retirado', 'Jinta', Z.JOG[13].nome, 'Três cartas recebidas da segunda conta.'), r(-4, 13, 22, 'sal', 'Lote aprovado', 'Mirante', 'Escudo de Papelão', 'Entrou na próxima edição.'), r(-5, 11, 9, 'car', 'Cargo alterado', 'Jinta', 'Lince', 'De Jogador para Dealer.'),
    r(-6, 20, 0, 'cal', 'Evento criado', 'Garça', 'Manutenção do Sistema', ''), r(-7, 23, 11, 'dv', 'Karma ajustado', 'Garça', 'Vênus', 'Mais 40 de Karma. Caso 503.'), r(-8, 10, 0, 'cos', 'Arte enviada', 'Jinta', 'Moldura nova', 'Imagem WebP de 212 KB.'), r(-9, 12, 0, 'cor', 'Corporação aprovada', 'Garça', 'Vigília de Aço', ''), r(-10, 9, 30, 'con', 'Convite usado', 'Sistema', 'Selene', 'Criado por Garça.'), r(-12, 21, 40, 'vir', 'Texto de Arcano editado', 'Jinta', 'A Força', 'Descrição.')];

  const hoje = Z.iso;
  M.casa = {
    COS, tem, usa, P, SLOT: { moldura: 'Moldura do avatar', mini: 'Moldura do miniperfil', emblema: 'Emblema principal', balao: 'Balão de chat', efeito: 'Estilo do nome', borda: 'Borda do perfil' }, CURTO: { moldura: 'Moldura', mini: 'Miniperfil', emblema: 'Emblema', balao: 'Balão', efeito: 'Nome', borda: 'Borda' }, RARC, CORR: { comum: '#a9a8a4', incomum: '#c9c4b6', raro: '#e6e5e1', epico: '#e79fac', lendario: '#ecd9a6', arcano: '#c9c0f4' },
    ORIG: { poco: 'Poço dos Milagres', semanal: 'Recompensa semanal', deadly_vote: 'Deadly Vote', evento: 'Evento especial', exclusivo: 'Concessão da casa', anfitriao: 'Insígnia dos Anfitriões' },
    MOV: [{ s: 1, c: 'cosmetico:emblema-coroa-partida', j: 7, q: 'Jinta', m: 'Venceu o concurso de fantasias', em: dia(-1, 19, 2) }, { s: 1, c: 'cosmetico:moldura-ultima-badalada', j: 9, q: 'Sistema', m: 'Deadly Vote', em: dia(-4, 21, 0) }, { s: -1, c: 'cosmetico:balao-mesa-destino', j: 13, q: 'Jinta', m: 'Recebido por uma segunda conta', em: dia(-3, 15, 52) }, { s: 1, c: 'cosmetico:emblema-rosa-sangue', j: 5, q: 'Sistema', m: 'Poço dos Milagres', em: dia(-6, 14, 20) }, { s: 1, c: 'cosmetico:nome-tinta-gotica', j: 8, q: 'Sistema', m: 'Poço dos Milagres', em: dia(-7, 18, 11) }],
    SEC, PESOS, PREMIOS, DENTRO, LIXO, MOE,
    /* chances de uma Dracma em décimos de por cento; a sobra vai para as maiores frações, e a soma dá sempre 1000 */
    vale: (p, m) => p.on && (!p.moedas.length || p.moedas.includes(m)) && (p.est == null || p.dados < p.est),
    tabela(m, pesos = PESOS[m], premios = PREMIOS) { const l = [...SEC.filter(s => pesos[s[0]] > 0).map(s => ({ id: s[0], n: s[1], peso: pesos[s[0]], sec: s })), ...premios.filter(p => this.vale(p, m)).map(p => ({ id: p.id, n: this.nomeP(p), peso: p.peso, pr: p }))], t = l.reduce((x, y) => x + y.peso, 0); l.forEach(x => { x.cru = x.peso / t * 1000; x.c = Math.floor(x.cru) }); let falta = 1000 - l.reduce((x, y) => x + y.c, 0); [...l].sort((x, y) => (y.cru - y.c) - (x.cru - x.c)).slice(0, falta).forEach(x => x.c++); return l },
    nomeP: p => p.nome || (p.tipo === 'carta' ? M.CT[p.k].n : p.tipo === 'tempo' ? M.txtP({ r: 'tempo', q: p.q }) : (window.MESA_ITENS.find(i => i[0] === p.k) || [])[2] || 'Prêmio'),
    CASA, AREAS, RECEITAS: [], MAT: [['5 Comuns', 'Incomum'], ['10 Incomuns', 'Rara'], ['15 Raras', 'Ultra Rara'], ['20 Ultra Raras', 'Lendária']], CHANCE: [50, 60, 70, 80, 90, 95],
    ANUN: [{ t: 'Novo Evento de Natal', x: 'Passe no Calendário todo dia até o fim da semana.', app: 'calendario', ate: hoje(2) }, { t: 'Casa aberta', x: 'A Confecção de Cartas já recebe quem conhece o Galo.', app: 'casa', ate: '' }],
    APPS: [['calendario', 'Calendário'], ['casa', 'Casa'], ['jogos', 'Sala de Jogos'], ['salao', 'Salão das Máscaras'], ['poco', 'Poço dos Milagres'], ['torres', 'Torres de Ruptura'], ['record', 'Deadly Votes'], ['cartas', 'Cartas'], ['arcanos', 'Arcanos'], ['corporacoes', 'Corporações']],
    TIPOS, REG, anota(t, a, para = '', x = '') { REG.unshift({ em: Date.now(), t, a, q: M.EU, para, x }) },
    /* no protótipo, o Registro também anota o que foi feito nas outras seções e na fila de decisões */
    recebe(t, k) { const s = String(t).replace(/<[^>]+>/g, ''), tp = { casos: 'dv', recompensas: 'rec', semanais: 'rec', salao: 'sal', corporacoes: 'cor', calendario: 'cal', equipe: 'car', jogadores: 'mod', virtudes: 'vir', convites: 'con' }[k]; if (tp && !/rascunho|copi/i.test(s)) this.anota(tp, s) }
  };
  /* o que o jogador vê, na ordem: os seus e depois os eventos dos próximos 14 dias (o Início usa a mesma lista) */
  M.casa.quadro = () => { const em = e => Math.round((Date.parse(e.ini) - Date.parse(Z.iso(0))) / 864e5); return [...M.casa.ANUN.filter(a => !(a.ate && a.ate < Z.iso(0))).map(a => ({ k: 'Anúncio', t: a.t, x: a.x, app: a.app })), ...Z.CAL.filter(e => e.fim >= Z.iso(0) && em(e) <= 14).sort((a, b) => a.ini < b.ini ? -1 : 1).map(e => ({ k: em(e) <= 0 ? 'Acontecendo agora' : em(e) === 1 ? 'Amanhã' : `Em ${em(e)} dias`, t: e.tit, x: e.desc.slice(0, 160), app: 'calendario', arte: e.arte }))].slice(0, 8) };
  M.casa.figAnuncio = a => `img-mesa/${{ calendario: 'ic-calendario', salao: 'fig-mascara', poco: 'p-dracma', cartas: 'verso', arcanos: 'verso' }[a.app] || 'ic-anuncios'}.webp`;
})();

/* ===== Trilha dos livros, parte 2: os temas, a escolha pelo tipo do livro e os controles =====
   Usa o motor de trilha-som.js e o leitor de livros.js. A trilha toca enquanto um livro está aberto e baixa quando a voz lê.
   S.cfg.trilha = { on, vol, musica }. O tema trocado à mão fica guardado no livro (estado.json, campo "trilha"). */
const TRI = { ctx: null, motor: null, chave: '', auto: new Map(), relogio: null, vol: null, baixa: null, corte: null };
const trCfg = () => S.cfg.trilha = S.cfg.trilha || { on: true, vol: 50, musica: true };

/* Cada tema: amb = [som ambiente, volume]; inst = [acompanhamento, volume, lado, eco]; padroes = o que cada parte do compasso toca
   (0 grave, 1 quinta, 2 em diante o acorde subindo, null silêncio); cama = acordes longos no fundo; mel = quem faz a melodia;
   baixo = [instrumento, volume, [[tempo, quinta?]]]; bat = [instrumento, nota, volume, tempos]; g = acerto de volume entre os temas. */
const TR_TEMAS = {
  faroeste: { nome: 'Faroeste', o: 'violão, assobio, gaita, vento e fogueira', tom: 'A', escala: 'menor', bpm: 82, comp: 4, g: 1, mix: [1.19, 1.43, 1.38],
    amb: [['vento', .5], ['fogo', .45], ['grilos', .35], ['coiote', 1]], progs: ['Am Am G G F F E7 E7', 'Am G F E7 Am G F E7', 'Am C G Am F C E7 Am', 'Dm Am E7 Am Dm Am F E7'],
    inst: ['aco', .95, -.2, .22], padroes: [[0, null, 2, 3, 1, null, 3, 2], [0, 2, 3, 4, 1, 4, 3, 2], [0, null, 3, 2, 1, 2, 3, null]], cama: ['cordas', .55], mel: ['assobio', 'gaita', 'assobio', 'trompete'], melVol: 1, ritmos: [[1.5, .5, 2], [3, 1], [1, 1, 2], [2, 2], [1.5, .5, 1, 1]], bat: [['tambor', 33, .28, [0, 2.5]]] },
  sertao: { nome: 'Sertão', o: 'viola caipira, sanfona, sabiá e vento', tom: 'D', escala: 'mixo', bpm: 84, comp: 4, g: 1, mix: [2.11, 2.21, 1.82],
    amb: [['vento', .32], ['sabia', 1.1], ['passaros', .5], ['grilos', .2]], progs: ['D D G D C G A D', 'D C G D D C G A', 'Bm G D A Bm G A D', 'D Am C G D Am G D'],
    inst: ['viola', .85, -.15, .18], padroes: [[0, 3, 4, 5, 1, 4, 5, 4], [0, null, [3, 5], 4, 1, null, [3, 5], 4], [0, 4, 3, 5, 1, 5, 4, 3]], cama: ['sanfona', .6], mel: ['viola', 'flauta', 'gaita'], melVol: .95, ritmos: [[1, 1, 2], [1.5, .5, 2], [1, .5, .5, 2], [3, 1]], grave: 38 },
  mata: { nome: 'Mata e rios', o: 'flauta de madeira, tambor, pássaros e água', tom: 'E', escala: 'pentam', bpm: 66, comp: 4, g: 1, eco: 3.6, mix: [2.11, 1.12, 0.63],
    amb: [['rio', .5], ['passaros', 1.3], ['sabia', .8], ['grilos', .25]], progs: ['Em Em D Em G D Em Em', 'Em G D A Em G D Em', 'Em Bm G D Em Bm D Em'],
    inst: ['violao', .6, .2, .35], padroes: [[0, null, 1, null, 3, null, 1, null], [0, null, null, 3, 4, null, 3, null]], cama: ['nuvem', .7], mel: ['flauta', 'flauta', 'lira'], melVol: 1.05, ritmos: [[3, 1], [1.5, .5, 2], [4], [1, 3], [2, 1, 1]], bat: [['tambor', 36, .5, [0, 1.5, 2]], ['tambor', 43, .25, [3, 3.5]]], descanso: [12, 26] },
  mar: { nome: 'Mar e navegação', o: 'ondas, gaivotas, harpa e cordas', tom: 'D', escala: 'dorico', bpm: 58, comp: 3, g: 1, eco: 3.8, mix: [0.81, 1.16, 1.12],
    amb: [['mar', .8], ['vento', .22], ['gaivotas', 1]], progs: ['Dm Dm C G Dm C G Dm', 'Dm F C G Bb F C Dm', 'F C Dm G F C G Dm'],
    inst: ['harpa', .8, .2, .4], padroes: [[0, 1, 2, 3, 4, 3], [0, 2, 3, 4, 5, 4], [0, null, 3, 4, 5, null]], cama: ['cordas', .9], mel: ['violino', 'flauta', 'clarinete'], melVol: 1, ritmos: [[2, 1], [3], [1, 2], [1, 1, 1], [1.5, .5, 1]], grave: 38, descanso: [14, 28] },
  romance: { nome: 'Romance', o: 'piano, harpa e violino', tom: 'F', escala: 'maior', bpm: 66, comp: 4, g: 1, mix: [2, 0.44, 0.92],
    amb: [['passaros', .5], ['vento', .15]], progs: ['F C Dm Bb F C Bb C', 'Fmaj7 Am7 Bbmaj7 C Dm Am7 Bb C', 'Dm Bb F C Dm Bb Gm7 C', 'Bbmaj7 C Am7 Dm Gm7 C F F'],
    inst: ['piano', .8, -.12, .35], padroes: [[0, 1, 3, 4, 5, 4, 3, 1], [0, null, 3, 4, 6, null, 4, 3], [0, 3, 4, 3, 5, 3, 4, 3]], cama: ['cordas', .8], mel: ['violino', 'piano', 'clarinete', 'harpa'], melVol: 1, ritmos: [[2, 1, 1], [3, 1], [1.5, .5, 2], [2, 2], [4]], grave: 41, meio: 57 },
  salao: { nome: 'Salão do século 19', o: 'valsa ao piano e lareira', tom: 'G', escala: 'menor', bpm: 96, comp: 3, g: 1, mix: [1.7, 0.42, 2.19],
    amb: [['fogo', .4], ['chuva', .1]], progs: ['Gm Cm D7 Gm Eb Cm D7 Gm', 'Gm F Eb D7 Gm F Eb D7', 'Bb F Gm D7 Eb Bb D7 Gm', 'Cm Gm D7 Gm Cm Gm A7 D7'],
    inst: ['piano', .75, -.1, .3], padroes: [[0, [3, 4, 5], [3, 4, 5]], [0, [2, 4], [3, 5]], [0, null, 3, 4, 5, 4]], cama: ['cordas', .35], mel: ['piano', 'clarinete', 'piano', 'violino'], melVol: .95, ritmos: [[2, 1], [3], [1, 1, 1], [1.5, .5, 1], [1, 2]], grave: 38, meio: 55 },
  calma: { nome: 'Leitura tranquila', o: 'piano leve e chuva fraca', tom: 'C', escala: 'maior', bpm: 60, comp: 4, g: 1, eco: 3.8, mix: [1.62, 0.5, 0.52],
    amb: [['chuva', .3], ['passaros', .3]], progs: ['Cadd9 G Am F Cadd9 G F G', 'Am F C G Am F G C', 'Fmaj7 G Em7 Am7 Fmaj7 G C C', 'C Em7 F C Am7 Em7 F G'],
    inst: ['piano', .8, 0, .42], padroes: [[0, null, 3, null, 5, null, 4, null], [0, null, 1, 3, 4, null, 3, null], [0, null, 3, 4, 6, null, null, null]], cama: ['nuvem', .8], mel: ['piano', 'harpa', 'flauta'], melVol: .85, ritmos: [[4], [3, 1], [2, 2], [1, 1, 2]], grave: 41, meio: 57, descanso: [12, 26] },
  filosofia: { nome: 'Filosofia e reflexão', o: 'tigelas tibetanas, piano espaçado e água', tom: 'D', escala: 'dorico', bpm: 50, comp: 4, g: 1, eco: 4.5, mix: [1.97, 0.72, 0.75],
    amb: [['rio', .28], ['vento', .18]], progs: ['Dm9 Am7 Bbmaj7 F Dm9 Am7 G Dsus2', 'Dsus2 F C G Dsus2 F Am7 Dsus2', 'Bbmaj7 F Gsus2 Dm Bbmaj7 F C Dsus2'],
    inst: ['piano', .7, 0, .5], padroes: [[0, null, null, 3, 5, null, null, null], [0, null, 1, null, 4, null, null, null], [0, null, null, null, [3, 5], null, null, null]], cama: ['nuvem', 1], mel: ['tigela', 'piano', 'flauta', 'tigela'], melVol: .9, ritmos: [[4], [4], [3, 1], [2, 2]], grave: 38, meio: 57, bat: [['tigela', 50, .55, [0]]], descanso: [16, 34] },
  viagem: { nome: 'História e viagens', o: 'violão, cordas e tambor distante', tom: 'E', escala: 'dorico', bpm: 72, comp: 4, g: 1, mix: [1.74, 1.4, 0.99],
    amb: [['vento', .32], ['fogo', .25], ['passaros', .3]], progs: ['Em D A Em G D A Em', 'Em G D A C G D Em', 'G D Em C G D Bm Em', 'Em Bm C G Em Bm D Em'],
    inst: ['violao', .85, -.15, .28], padroes: [[0, 2, 3, 4, 1, 4, 3, 2], [0, null, 3, 4, 5, 4, 3, null], [0, 3, 2, 3, 1, 3, 2, 3]], cama: ['cordas', .8], mel: ['clarinete', 'violino', 'flauta', 'violao'], melVol: 1, ritmos: [[2, 1, 1], [3, 1], [1.5, .5, 2], [2, 2]], bat: [['tambor', 33, .55, [0, 3]]] },
  epico: { nome: 'Antiguidade e epopeia', o: 'lira, coro, tambores e mar ao longe', tom: 'E', escala: 'menor', bpm: 63, comp: 4, g: 1, eco: 4.2, mix: [0.93, 1.48, 1.06],
    amb: [['mar', .3], ['vento', .35]], progs: ['Em Em F Em Dm Em F Em', 'Em C D Em C D Bm Em', 'Am Em F Em Am Em D Em'],
    inst: ['lira', .9, .2, .35], padroes: [[0, 1, 3, 1, 4, 3, 1, 3], [0, null, 3, 4, 5, 4, 3, 1], [[0, 3], null, null, 4, 5, null, 4, 3]], cama: ['coro', .9], mel: ['flauta', 'lira', 'trompete'], melVol: 1, ritmos: [[3, 1], [1, 1, 2], [2, 2], [1.5, .5, 2]], bat: [['tambor', 31, 1, [0]], ['tambor', 38, .5, [2, 3.5]]] },
  misterio: { nome: 'Mistério e terror', o: 'chuva, trovão distante, coruja e celesta', tom: 'C', escala: 'menor', bpm: 56, comp: 4, g: 1, eco: 4.4, ecoEscuro: .2, mix: [0.73, 0.99, 0.83],
    amb: [['chuva', .5], ['trovao', 1], ['vento', .35], ['coruja', 1]], progs: ['Cm Cm Ab Ab Fm Fm G7b9 G7b9', 'Cm Bdim Cm Ab Fm Cm Ddim G7', 'Cm Ebm Cm Gm Ab Fm G7 Cm'],
    inst: ['caixinha', .5, .2, .6], padroes: [[2, null, 4, null, 3, null, 5, null], [2, null, null, 5, 4, null, null, null], [null, null, 4, 5, 3, null, null, null]], cama: ['cordas', 1.2], mel: ['violino', 'piano', 'clarinete', 'caixinha'], melVol: .85, ritmos: [[4], [3, 1], [2, 2], [1, 3]], camaLo: 43, meio: 67, baixo: ['baixo', .9, [[0, 0]]], descanso: [16, 34] },
  policial: { nome: 'Policial', o: 'jazz lento de madrugada e chuva na cidade', tom: 'C', escala: 'dorico', bpm: 68, comp: 4, g: 1, mix: [1.2, 0.73, 1.01],
    amb: [['chuva', .6], ['trovao', .5]], progs: ['Cm9 Cm9 Fm9 Fm9 Abmaj7 G7b9 Cm9 G7b9', 'Cm9 Am7 Dm7 G7b9 Cm9 Abmaj7 Dm7 G7b9', 'Fm9 Bb9 Ebmaj9 Abmaj7 Dm7 G7b9 Cm9 Cm9'],
    inst: ['eletrico', .7, .15, .35], padroes: [[null, null, [2, 4, 5], null, null, null, null, [3, 4, 5]], [[2, 4, 5], null, null, null, null, [3, 4, 6], null, null], [null, null, null, [3, 4, 5], null, null, [2, 4, 5], null]], cama: ['nuvem', .35], mel: ['trompete', 'clarinete', 'eletrico', 'trompete'], melVol: .95, ritmos: [[1.5, .5, 2], [2.5, .5, 1], [1, 3], [3, 1], [.5, .5, 1, 2]], grave: 48, meio: 55, baixo: ['baixo', 1.15, [[0, 0], [2, 1], [3.5, 0]], 12], bat: [['escova', 69, .5, [1, 2.66, 3]]] },
  fantasia: { nome: 'Fantasia e infância', o: 'caixinha de música, harpa e passarinhos', tom: 'F', escala: 'lidio', bpm: 80, comp: 3, g: 1, eco: 3.6, mix: [2, 1.24, 0.88],
    amb: [['passaros', .9], ['estrelas', .8], ['rio', .16]], progs: ['F G F C F G Am C', 'F Am G C F Am G G', 'C G Am F C G F G', 'Fmaj7 Em7 Am G F G C C'],
    inst: ['harpa', .8, -.2, .35], padroes: [[0, 1, 3, 4, 5, 4], [0, 3, 4, 5, 6, 5], [0, null, 3, 5, 4, null]], cama: ['nuvem', .55], mel: ['caixinha', 'flauta', 'caixinha', 'clarinete'], melVol: .9, ritmos: [[2, 1], [1, 1, 1], [1.5, .5, 1], [1, 2], [3]], grave: 41, meio: 57 },
  espaco: { nome: 'Ficção científica', o: 'sintetizadores e brilhos no espaço', tom: 'A', escala: 'dorico', bpm: 70, comp: 4, g: 1, eco: 4.6, mix: [0.5, 0.65, 0.61],
    amb: [['ruidoMarrom', .7], ['estrelas', 1.2]], progs: ['Am9 Am9 Fmaj7 Fmaj7 Dm9 Dm9 Em7 Em7', 'Am9 Cmaj9 G D Am9 Cmaj9 Fmaj7 Em7', 'Fmaj7 G Am9 Am9 Dm9 G Am9 Am9'],
    inst: ['eletrico', .5, .25, .55], padroes: [[2, 3, 5, 4, 3, 5, 4, 6], [2, null, 4, 5, null, 3, 5, null], [2, 4, 3, 5, 4, 6, 5, 3]], cama: ['nuvem', 1.2], mel: ['onda', 'onda', 'caixinha'], melVol: .9, ritmos: [[4], [3, 1], [2, 2]], meio: 60, camaLo: 45, baixo: ['baixo', .8, [[0, 0]]], descanso: [10, 22] },
  sagrado: { nome: 'Fé e espiritualidade', o: 'órgão, coro e sinos ao longe', tom: 'G', escala: 'maior', bpm: 54, comp: 4, g: 1, eco: 5, mix: [1.91, 1.95, 1.4],
    amb: [['sinos', 1], ['vento', .14]], progs: ['G D Em C G D C D', 'Em C G D Em C D G', 'C G Am Em C G D G'],
    inst: ['harpa', .6, .15, .5], padroes: [[0, null, 3, null, 4, null, 5, null], [0, null, null, 3, 5, null, 4, null]], cama: ['coro', .8], mel: ['orgao', 'violino', 'flauta'], melVol: .85, ritmos: [[4], [2, 2], [3, 1], [2, 1, 1]], grave: 43, descanso: [14, 28] },
  foco: { nome: 'Estudo e concentração', o: 'acordes lentos e ruído suave, sem melodia', tom: 'C', escala: 'maior', bpm: 56, comp: 4, g: 1, eco: 4, mix: [0.5, 1.12, 0.55],
    amb: [['ruidoMarrom', 1], ['chuva', .2]], progs: ['Cmaj9 Cmaj9 Am9 Am9 Fmaj9 Fmaj9 G6 G6', 'Fmaj9 Cmaj9 Am9 Em7 Fmaj9 Cmaj9 G6 Cmaj9'],
    inst: ['eletrico', .45, 0, .45], padroes: [[0, null, null, 3, null, null, 4, null], [0, null, 3, null, 5, null, null, null]], cama: ['nuvem', 1.1], mel: [null], ritmos: [[4]], grave: 48, meio: 57, descanso: [4, 8] },
  chuva: { nome: 'Só chuva e lareira', o: 'sem música', amb: [['chuva', .8], ['fogo', .6], ['trovao', .6]], g: 1, mix: [1.74, 1, 1] }
};

/* ---------- escolha automática ---------- */
const TR_GENERO = { amor: 'romance', real: 'salao', contos: 'salao', poesia: 'calma', vida: 'calma', historia: 'viagem', sitio: 'fantasia', mundo: 'calma', outros: 'fantasia' };
const TR_LIVRO = { // livros do catálogo que fogem do clima da prateleira
  mata: [67740, 67724, 67725, 38496, 28691, 30341, 29161, 23201, 33611, 900012, 900013, 63258, 900007, 900008], sertao: [68635, 900001, 2837, 900002, 900004, 62525, 70121], mar: [57895, 63606, 32519, 24344],
  sagrado: [7384, 34750, 31197], epico: [900019, 900020], fantasia: [900014, 900015, 900016], misterio: [29819], salao: [59620, 28639], romance: [18082]
};
/* palavras que entregam o tipo do livro (sem acento). O título vale muito mais que o texto. */
const TR_PISTAS = {
  faroeste: 'faroeste|velho oeste|oeste selvagem|western|xerife\\w*|sheriff|cowboys?|caubois?|vaqueiros?|pistoleir\\w+|saloon|revolver(?:es)?|colt|winchester|apaches?|comanches?|sioux|navajos?|texas|arizona|diligencias?|forasteir\\w+|duelos?|coldres?|ranch\\w*|recompensas?|bandoleir\\w+|foras? da lei',
  sertao: 'sertao|sertoes|sertanej\\w+|jagunc\\w+|caatinga|cangac\\w+|roca|caboclos?|fazendeir\\w+|boiada|retirantes?|vereda\\w*|gauchos?|pampas?',
  mata: 'floresta\\w*|selva|amazon\\w+|indigenas?|indios?|tribos?|taba|cacique|paje|igarape|aldeias?|onca|tupi\\w*',
  mar: 'navio\\w*|marinheir\\w+|oceano|naufrag\\w+|baleias?|capitao|piratas?|veleiro|conves|porao|ilhas?|marujos?|proa|mastro',
  romance: 'amor|beij\\w+|apaixon\\w+|coracao|noiv\\w+|casamento|namora\\w+|ciumes?|paixao|abrac\\w+',
  salao: 'bailes?|valsas?|polcas?|visconde\\w*|barao|baronesa|conselheir\\w+|carruage\\w+|chacara|teatro|saraus?|salas?|criad[oa]s?|excelencia|excellencia|bacharel|chapeu|bengala|viuv[oa]s?|cortejo|comendador|desembargador|namoricos?|escrav[oa]s?|mucamas?',
  filosofia: 'filosof\\w+|metafisic\\w+|etica|epistemolog\\w+|ontolog\\w+|existencia\\w*|dialetic\\w+|estoic\\w+|socrates|platao|aristoteles|nietzsche|kant|descartes|seneca|zaratustra|virtudes?|sabedoria|moral|verdade|razao|consciencia|essencia|meditac\\w+|republica|epicuro|schopenhauer|sartre|spinoza',
  viagem: 'seculos?|historia|imperio|colonia\\w*|expedic\\w+|reis?|guerras?|batalhas?|biografia|independencia|revoluc\\w+|tratado|viagem|viajantes?|exercito|dinastia|civilizac\\w+',
  epico: 'ulisses|odisseu|aquiles|eneias|troia|zeus|jupiter|deuses|minerva|atena|apolo|gladiador\\w*|espartan\\w+|mitologia|iliada|oraculo|titas|herois',
  misterio: 'fantasmas?|assombra\\w+|vampir\\w+|sangue|cemiterio|caixao|terror|horror|demonios?|bruxas?|maldic\\w+|cadaver\\w*|pesadelos?|sombri\\w+|monstros?|dracula|trevas|cripta',
  policial: 'detetives?|assassin\\w+|crimes?|policia\\w*|suspeit\\w+|inspetor\\w*|investigac\\w+|delegad\\w+|pistas?|alibi|vitima|sherlock|holmes|poirot|homicidio',
  fantasia: 'fadas?|magic\\w+|dragao|dragoes|princes\\w+|principes?|elfos?|magos?|feitic\\w+|encantad\\w+|castelo|reino|rainhas?|coelhos?|gigantes?|anoes|bonec[oa]s?|bichos?|duendes?|hobbit\\w*|varinha|unicornio\\w*|era uma vez',
  espaco: 'espacona\\w+|nave|naves|galax\\w+|robos?|androides?|planetas?|alienigenas?|marcian\\w+|astronauta\\w*|futuro|orbita|computador\\w*|ficcao cientifica|teletransporte|ciborgue\\w*|hiperespaco',
  sagrado: 'deus|jesus|cristo|biblia|evangelho\\w*|oracao|oracoes|igreja|fe|senhor|espirito santo|apostolos?|salmos?|biblic\\w+|pecados?|santos?|espirit\\w+|allan kardec|milagres?',
  foco: 'direito|lei|leis|codigo|artigo|constituicao|juridic\\w+|processo|tribunal|capitulo|exercicios?|questoes|concurso|matematica|gramatica|apostila|manual|tecnicas?|metodo\\w*|excel|informatica|empresas?|clientes?|habitos?|produtividade|investimento\\w*|juros|estrategias?|jurisprudencia|sumula\\w*'
};
/* palavras que aparecem em qualquer livro: contam pouco */
const TR_COMUM = new Set('verdade razao moral consciencia virtude virtudes republica existencia deus senhor santo santos fe igreja espirito capitulo lei leis direito artigo processo historia seculo seculos rei reis guerra viagem amor coracao casamento sangue futuro capitao ilha indio onca sala salas criada criado viuva viuvo chapeu roca cacador bichos bicho coelho rainha'.split(' '));
const TR_PESO = { salao: .9, faroeste: 2.4, sertao: 1.5, mata: 1.2, mar: 1.2, romance: .6, filosofia: 1.1, viagem: .7, epico: 1.7, misterio: 1, policial: 1.4, fantasia: 1.3, espaco: 1.6, sagrado: .6, foco: .6 };
const trLimpo = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let trRegex = null;
function trPontos(titulo, texto) {
  trRegex = trRegex || Object.entries(TR_PISTAS).map(([k, v]) => [k, new RegExp(`(?<![a-z])(?:${v})(?![a-z])`, 'g')]);
  const t = trLimpo(titulo), x = trLimpo(texto), mil = Math.max(1, x.length / 6000); // uma "palavra-pista" a cada mil palavras vale 1
  return trRegex.map(([k, re]) => { const c = {}; for (const [w] of x.matchAll(re)) c[w] = (c[w] || 0) + 1; const v = Object.entries(c); let p = 0; for (const [w, n] of v) p += TR_COMUM.has(w) ? .35 * Math.min(1, n / mil) : Math.min(1.6, n / mil); return [k, TR_PESO[k] * p * Math.min(1, v.length / 4) + 4 * (t.match(re) || []).length]; }).sort((a, b) => b[1] - a[1]);
}
function trAuto() { // [tema, de onde veio a escolha]
  if (TRI.auto.has(LV.id)) return TRI.auto.get(LV.id);
  const x = lvItem() || {}, cat = x.gut && LIVROS_GUT.find(l => l[0] === x.gut); let tema = 'calma';
  if (cat) tema = (Object.entries(TR_LIVRO).find(([, l]) => l.includes(x.gut)) || [TR_GENERO[cat[3]]])[0];
  else {
    const cs = LV.livro.caps || []; let txt = ''; // amostras do livro inteiro, sem passar de 240 mil letras
    const cada = Math.max(600, Math.floor(240000 / Math.max(1, cs.length))); for (const c of cs) { let s = ''; for (const p of c.p) { if (p[1] === 'n') continue; s += p[0] + ' '; if (s.length > cada) break; } txt += s.slice(0, cada) + ' '; }
    const [[k, p]] = trPontos(`${x.titulo || ''} ${x.autor || ''}`, txt); if (p >= 1.6) tema = k;
  }
  TRI.auto.set(LV.id, tema); return tema;
}
const trTema = () => { const x = lvItem(); return x && TR_TEMAS[x.trilha] ? x.trilha : trAuto(); };

/* ---------- tocar ---------- */
const triAberto = () => view.name === 'livros' && !!view.id && LV.id === view.id && !!LV.livro;
const trGanho = () => (trCfg().vol / 100) ** 2 * 2;
function trVolume(seg = .4) { if (ipNativo) ipPede({ acao: 'trilhaVol', ganho: trGanho() }).catch(() => {}); else if (TRI.vol) TRI.vol.gain.setTargetAtTime(trGanho(), TRI.ctx.currentTime, seg / 3); }
const trFalando = () => FALA.estado === 'lendo' || FALA.estado === 'preparando';
function trCiclo() {
  if (!TRI.motor) return; TRI.motor.agenda(TRI.ctx.currentTime + 6);
  const v = trFalando(); if (v !== TRI.falando) { TRI.falando = v; const t = TRI.ctx.currentTime; TRI.baixa.gain.setTargetAtTime(v ? .35 : 1, t, v ? .35 : 1.2); TRI.corte.gain.setTargetAtTime(v ? -7 : 0, t, .5); } // com a voz: um terço do volume, e abre espaço onde ficam as consoantes
}
/* no aplicativo: compõe pedaços de música, um diferente do outro, e entrega ao tocador, que os repete em roda. Assim a trilha segue com a tela apagada.
   O primeiro é curto, para começar logo. Cada um já entra e sai aos poucos: o tocador sobrepõe as pontas. */
const TR_PEDACOS = [45, 130, 130, 130], TR_TAXA = 32000, TR_PONTA = 4;
async function trGrava(k, chave, n, lote) {
  const seg = TR_PEDACOS[n], c = new OfflineAudioContext(2, seg * TR_TAXA, TR_TAXA), g = c.createGain(); g.connect(c.destination);
  const m = trMotor(c, TR_TEMAS[k], trSemente(LV.id || ''), { musica: trCfg().musica, vez: (Date.now() + n) % 1e6, entrada: n ? 1.5 : .5 }); m.saida.connect(g);
  const sobe = Float32Array.from({ length: 65 }, (_, i) => Math.sin(i / 64 * Math.PI / 2)), desce = sobe.slice().reverse();
  g.gain.setValueCurveAtTime(sobe, 0, TR_PONTA); g.gain.setValueCurveAtTime(desce, seg - TR_PONTA - .05, TR_PONTA);
  for (let t = 4; t < seg; t += 4) c.suspend(t).then(() => { m.agenda(t + 7); c.resume(); }); // compõe aos poucos, como ao vivo
  m.agenda(7); const b = await c.startRendering(); m.fecha();
  const e = b.getChannelData(0), d = b.getChannelData(1), tot = b.length, passo = TR_TAXA * 6;
  for (let i = 0; i < tot; i += passo) {
    await new Promise(r => setTimeout(r, 0)); if (TRI.chave !== chave || TRI.lote !== lote) return false;
    const fim = Math.min(tot, i + passo), cab = i ? 0 : 44, v = new DataView(new ArrayBuffer(cab + (fim - i) * 4));
    if (cab) { const w = (p, s) => [...s].forEach((x, j) => v.setUint8(p + j, x.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + tot * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, TR_TAXA, true); v.setUint32(28, TR_TAXA * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, tot * 4, true); }
    for (let j = i, p = cab; j < fim; j++, p += 4) { v.setInt16(p, Math.max(-1, Math.min(1, e[j])) * 32767, true); v.setInt16(p + 2, Math.max(-1, Math.min(1, d[j])) * 32767, true); }
    const u = new Uint8Array(v.buffer); let s = ''; for (let j = 0; j < u.length; j += 32768) s += String.fromCharCode(...u.subarray(j, j + 32768));
    if (!await ipPede({ acao: 'trilhaParte', chave, n, inicio: !i, fim: fim === tot, dados: btoa(s) })) return false;
  }
  return true;
}
async function trNativa(k, chave) {
  const lote = TRI.lote = (TRI.lote || 0) + 1;
  try {
    for (let n = await ipPede({ acao: 'trilhaAbre', chave, ganho: trGanho() }); n < TR_PEDACOS.length; n++) {
      await new Promise(r => setTimeout(r, n ? 2000 : 60)); if (TRI.chave !== chave || TRI.lote !== lote || !await trGrava(k, chave, n, lote)) return; TRI.pronta = n + 1;
    }
  } catch (e) { TRI.erro = String(e); }
}
function trToca() {
  const k = trTema(), chave = LV.id + '|' + k + (ipNativo && !trCfg().musica ? '|ambiente' : ''); if (TRI.chave === chave) return;
  if (ipNativo) { TRI.chave = chave; trNativa(k, chave); return; }
  if (!TRI.ctx) {
    const c = TRI.ctx = new AudioContext({ latencyHint: 'playback' }); TRI.vol = c.createGain(); TRI.baixa = c.createGain(); TRI.corte = c.createBiquadFilter(); TRI.corte.type = 'peaking'; TRI.corte.frequency.value = 2200; TRI.corte.Q.value = .6;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 6; lim.attack.value = .01; lim.release.value = .3; TRI.corte.connect(TRI.baixa); TRI.baixa.connect(TRI.vol); TRI.vol.connect(lim); lim.connect(c.destination);
  }
  trPara(true); clearTimeout(TRI.dorme); if (TRI.ctx.state !== 'running') TRI.ctx.resume();
  TRI.chave = chave; const g = TRI.entra = TRI.ctx.createGain(); g.connect(TRI.corte); TRI.vol.gain.value = trGanho(); TRI.falando = undefined;
  const comeca = () => { if (TRI.entra !== g) return; TRI.motor = trMotor(TRI.ctx, TR_TEMAS[k], trSemente(LV.id || ''), { musica: trCfg().musica, vez: Date.now() % 1e6 }); TRI.motor.saida.connect(g); const t = TRI.ctx.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2.5); trCiclo(); clearInterval(TRI.relogio); TRI.relogio = setInterval(trCiclo, 400); };
  setTimeout(comeca, 60); // a tela do livro aparece antes de o som ser preparado
}
function trPara(troca) {
  if (ipNativo) { TRI.chave = ''; ipPede({ acao: 'trilhaPara' }).catch(() => {}); return; }
  TRI.chave = ''; clearInterval(TRI.relogio); const m = TRI.motor, g = TRI.entra; TRI.motor = null; TRI.entra = null; if (!TRI.ctx) return;
  if (m) { const t = TRI.ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .25); setTimeout(() => { m.fecha(); g.disconnect(); }, 1500); }
  if (!troca) { clearTimeout(TRI.dorme); TRI.dorme = setTimeout(() => { if (!TRI.motor) TRI.ctx.suspend(); }, 1700); }
}
function trilhaAposRender() { if (triAberto() && trCfg().on) trToca(); else if (TRI.chave) trPara(); trBotao(); }

/* ---------- controles ---------- */
function trPainel() {
  const c = trCfg(), x = lvItem() || {}, auto = trAuto(), k = trTema();
  return `<div class="lv-trilha ${c.on ? '' : 'off'}" id="lvTrilha"><button class="tri-chave ${c.on ? 'ligada' : ''}" data-tri="liga" role="switch" aria-checked="${c.on}">🎵 Trilha<i aria-hidden="true"></i></button>
    ${c.on ? `<label>Clima <select id="trTema"><option value="">Automático: ${TR_TEMAS[auto].nome}</option>${Object.entries(TR_TEMAS).map(([i, t]) => `<option value="${i}" ${x.trilha === i ? 'selected' : ''}>${t.nome}</option>`).join('')}</select></label>
    <label>Volume <input type="range" id="trVol" min="5" max="100" step="5" value="${c.vol}"></label>
    ${TR_TEMAS[k].progs ? `<label class="tri-mus"><input type="checkbox" id="trMusica" ${c.musica ? 'checked' : ''}> Música</label>` : ''}
    <span class="mut">${TR_TEMAS[k].progs && !c.musica ? 'Só o som ambiente.' : `Você ouve: ${TR_TEMAS[k].o}.`}</span>` : '<span class="mut">Música e som ambiente com o clima do livro.</span>'}</div>`;
}
const trRefaz = () => { const d = $('#lvTrilha'); if (d) d.outerHTML = trPainel(); };
function trBotao() { // atalho na barra da voz: dá para desligar sem voltar ao topo do livro
  const b = $('#falaBarra'); if (!b) return; let t = $('.tri-atalho', b); if (!triAberto()) { if (t) t.remove(); return; }
  if (!t) { t = document.createElement('button'); t.className = 'tri-atalho'; t.dataset.tri = 'liga'; b.appendChild(t); }
  const on = trCfg().on, r = on ? '🎵 Desligar a trilha' : '🎵 Ligar a trilha'; if (t.textContent !== r) t.textContent = r;
}
document.addEventListener('click', e => {
  if (!e.target.closest('[data-tri=liga]')) return; const c = trCfg(); c.on = !c.on; salvar(); const foco = document.activeElement && document.activeElement.matches('.tri-chave'); trRefaz(); if (foco) $('.tri-chave').focus(); trilhaAposRender();
});
document.addEventListener('change', e => {
  if (e.target.id === 'trTema') { const v = e.target.value, x = lvItem(); if (x) x.trilha = v; window.livros.guarda(LV.id, { trilha: v }); trRefaz(); $('#trTema').focus(); trilhaAposRender(); }
  else if (e.target.id === 'trMusica') { trCfg().musica = e.target.checked; salvar(); if (TRI.motor) TRI.motor.musica(e.target.checked); else trilhaAposRender(); trRefaz(); $('#trMusica').focus(); }
});
document.addEventListener('input', e => { if (e.target.id === 'trVol') { trCfg().vol = +e.target.value; salvar(); trVolume(); } });

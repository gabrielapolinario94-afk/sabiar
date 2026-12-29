/* Prepara o texto para a voz: "art. 5º, XI" vira "artigo 5º, inciso onze", "R$ 90,25" vira "90 reais e 25 centavos",
   3/4 vira "três quartos"... Só funções puras: dá para testar fora do programa. */
const FALA_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const FALA_LETRA = { A: 'á', B: 'bê', C: 'cê', D: 'dê', E: 'éh', F: 'éfe', G: 'gê', H: 'agá', I: 'i', J: 'jóta', K: 'cá', L: 'éle', M: 'ême', N: 'êne', O: 'ó', P: 'pê', Q: 'quê', R: 'érre', S: 'ésse', T: 'tê', U: 'u', V: 'vê', W: 'dáblio', X: 'xis', Y: 'ípsilon', Z: 'zê' };
/* siglas com vogal que se dizem letra por letra (sem vogal, já é sempre assim) */
const FALA_SOLETRA = new Set('OAB EC LBI IBGE INSS TCU IRDR CPI URL VBA IA AR ICP PA PSA CEO API ADI ADC ADO ADPF PEC IPTU IPVA TJE DJE RE AI AGU CGU HTTPS USB CPU SSD LGPD UPJ'.split(' '));
const FALA_SIGLA = { SP: 'São Paulo', DF: 'Distrito Federal', JEC: 'jéqui', TAC: 'táqui', JEFAZ: 'jefaz', EPROC: 'epróqui', PROCV: 'próqui vê', PROCH: 'próqui agá', PROCX: 'próqui xis', NÚM: 'núm', ARRED: 'arréd', OK: 'oquei', ECA: 'éca', SAJ: 'sáji', PIB: 'píbi', CEP: 'cépi', PIN: 'pin', RAM: 'ram' };
/* palavras de fora do português, escritas do jeito que se fala aqui */
const FALA_FORA = {
  eproc: 'epróqui', software: 'sóftuer', softwares: 'sóftuers', hardware: 'rárduer', mouse: 'máuse', site: 'sáite', sites: 'sáites', link: 'línqui', links: 'línquis', online: 'onláine', offline: 'ofláine',
  download: 'daunlôude', upload: 'aplôude', downloads: 'daunlôudes', backup: 'becápi', backups: 'becápis', email: 'iméiou', 'e-mail': 'iméiou', 'e-mails': 'iméious', word: 'uôrdi', windows: 'uíndous', outlook: 'autilúqui', teams: 'tímis', excel: 'eksél', powerpoint: 'páuer póinti',
  onedrive: 'uan dráivi', drive: 'dráivi', google: 'gúgou', chrome: 'crômi', edge: 'édji', firefox: 'fáier fócs', browser: 'bráuzer', firewall: 'fáieruól', phishing: 'fíchin', malware: 'máuer', ransomware: 'rênsomuer', spyware: 'ispáiuer', spam: 'ispã', worm: 'uórmi', cookie: 'cúqui', cookies: 'cúquis', cache: 'quéchi',
  enter: 'ênter', ctrl: 'contrôu', shift: 'chífiti', alt: 'áuti', tab: 'tábi', esc: 'ésqui', delete: 'deléti', home: 'rôumi', office: 'ófici', desktop: 'désqui tópi', notebook: 'noutibúqui', chat: 'chéti', web: 'uébi', wifi: 'uái fái', 'wi-fi': 'uái fái', pen: 'pên', pendrive: 'pên dráivi', login: 'loguín', layout: 'leiáuti', slide: 'isláidi', slides: 'isláidis', status: 'istátus', ranking: 'rânquin', shopping: 'chópin', copilot: 'copáiloti', hyperlink: 'ráiper línqui', print: 'prínti', click: 'clíqui', feedback: 'fídi béqui', token: 'tôquen',
  habeas: 'ábeas', corpus: 'córpus', quorum: 'quórum', officio: 'ofício', caput: 'cáput', mandamus: 'mandâmus', vacatio: 'vacácio', legis: 'légis', jus: 'jús', postulandi: 'postulândi', idem: 'ídem', erga: 'érga', omnes: 'ômnes', vunesp: 'vunéspi'
};
const FALA_GEN = [[/(?<![\p{L}\d])ex officio/giu, 'éks ofício'], [/(?<![\p{L}\d])ex nunc/giu, 'éks núnqui'], [/(?<![\p{L}\d])ex tunc/giu, 'éks túnqui']];
const falaSoletra = s => [...s].map(c => FALA_LETRA[c] || c).join(' ');
function falaRomano(s) {
  if (!/^(?=[IVXLC])(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s) && !/^C(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s)) return 0;
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100 }; let n = 0;
  for (let i = 0; i < s.length; i++) n += v[s[i]] < (v[s[i + 1]] || 0) ? -v[s[i]] : v[s[i]];
  return n;
}
const falaFeminina = w => /(?:[aã]|ção|são|dade|gem|vez|parte|questão|razão)s?$|(?:ções|sões|questões|razões|vezes|ãs)$/i.test(w) && !/^(?:dia|a|as|da|das|na|nas|para|já|era|programa|problema|sistema|tema|mapa|idioma|poema|colega|grama|quilograma|fora|contra|cada|esta|essa|igual a)s?$/i.test(w);
/* de 2 em diante a palavra precisa estar no plural: "2 horas", mas "artigo 362 ainda" */
const falaConcorda = (n, w, antes) => falaFeminina(w) && (n === 1 || /s$/i.test(w) && !/^(?:apenas|mas|elas|essas|estas|aquelas|todas|outras|demais|vezes)$/i.test(w) || /^vezes$/i.test(w)) && !/(?:artigos?|números?|leis?|incisos?|parágrafos?|súmulas?|resolução|páginas?|questão|passo|bloco)\s$/i.test(antes);
function falaFracao(n, d) {
  const nomes = { 2: 'meio', 3: 'terço', 4: 'quarto', 5: 'quinto', 6: 'sexto', 7: 'sétimo', 8: 'oitavo', 9: 'nono', 10: 'décimo', 100: 'centésimo', 1000: 'milésimo' };
  return +d === 0 ? `${n} sobre zero` : `${n === '1' ? 'um' : n} ${nomes[+d] ? nomes[+d] + (+n > 1 ? 's' : '') : d + (+n > 1 ? ' avos' : ' avo')}`;
}
/* fórmula do Excel: cada sinal é dito, porque quem está aprendendo precisa saber digitar */
function falaFormula(s) {
  if (!/^[=#]|[($]|^[A-Z]{1,2}\d+:|[A-Z]\d+[*+/;-]/.test(s)) return s.replace(/@/g, ' arroba ').replace(/(?<=\w)\.(?=[a-z])/g, ' ponto ').replace(/\\/g, ' barra invertida ').replace(/:\/\//g, ' dois pontos barra barra ');
  const t = { '$': ' cifrão ', ':': ' até ', ';': ', ponto e vírgula, ', '(': ', abre parênteses, ', ')': ', fecha parênteses, ', '>=': ' maior ou igual a ', '<=': ' menor ou igual a ', '<>': ' diferente de ', '>': ' maior que ', '<': ' menor que ', '=': ' igual ', '+': ' mais ', '-': ' menos ', '−': ' menos ', '*': ' vezes ', '/': ' dividido por ', '^': ' elevado a ', '%': ' por cento ', '&': ' e comercial ', '"': ' aspas ', '“': ' aspas ', '”': ' aspas ', '!': ' exclamação ', '#': ' cerquilha ' };
  return s.replace(/#N\/D/g, ' erro êne dê ').replace(/#DIV\/0!/g, ' erro divisão por zero ').replace(/#(VALOR|REF|NOME|NÚM)[!?]/g, (m, a) => ` erro ${a.toLowerCase()} `)
    .replace(/([\p{Lu}]{2,})\.([\p{Lu}]{2,})/gu, '$1 ponto $2').replace(/>=|<=|<>|[$:;()<>=+\-−*/^%&"“”!#]/g, m => t[m]).replace(/(?<![\p{L}\d])([A-Z]{1,2})(\d+)/gu, (m, a, b) => `${falaSoletra(a)} ${b}`);
}
function falaTexto(s) {
  const B = '(?<![\\p{L}\\d])', F = '(?![\\p{L}\\d])', r = (a, m, b) => { s = s.replace(new RegExp(a, m), b); };
  s = String(s).replace(/\u00a0/g, ' ').replace(/[‘’]/g, "'").replace(/_{2,}/g, ' lacuna ');
  /* expoentes, índices, figuras de sequência e números em bolinha */
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => m === '²' || m === '³' ? m : ' elevado a ' + [...m].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')).replace(/[₀-₉]/g, c => ' ' + (c.charCodeAt(0) - 0x2080)).replace(/ₙ/g, ' êne').replace(/[①-⑨]/g, c => c.charCodeAt(0) - 0x245f + ', ');
  for (const [a, b] of [['●', 'círculo'], ['■', 'quadrado'], ['▲', 'triângulo'], ['★', 'estrela'], ['◆', 'losango'], ['¶', 'símbolo de parágrafo'], ['Δ', 'delta'], ['Σ', 'soma automática']]) s = s.replaceAll(a, ` ${b}, `);
  s = s.replace(/✔|✅/gu, ' certo ').replace(/✘|✗|✖|❌/gu, ' errado ').replace(/\p{Extended_Pictographic}|\ufe0f|\u200d/gu, ' ');
  /* dinheiro */
  s = s.replace(/R\$\s*(\d[\d.]*)(?:,(\d{2})(?!\d))?(\s(?:mil|milhão|milhões|bilhão|bilhões)(?!\p{L}))?/gu, (m, a, c, g) => {
    const pt = a.endsWith('.') ? '.' : ''; a = a.replace(/\.$/, '');
    if (g) return `${a}${c && +c ? ',' + c : ''}${g}${/mil$/.test(g) ? '' : ' de'} reais${pt}`;
    const um = a === '1' ? 'um real' : `${a} ${/^[1-9]\d{0,2}(\.000){2,}$/.test(a) ? 'de ' : ''}reais`, ct = c && +c ? `${+c} centavo${+c > 1 ? 's' : ''}` : '';
    return (ct ? (+a.replace(/\./g, '') ? `${um} e ${ct}` : ct) : um) + pt;
  }).replace(/R\$/g, 'reais');
  /* datas e horas */
  s = s.replace(/(?<![\d/])(\d{1,2}º?)\/(\d{2})\/(\d{4})(?!\d)/g, (m, d, me, a) => FALA_MES[me - 1] ? `${+parseInt(d) === 1 ? 'primeiro' : parseInt(d)} de ${FALA_MES[me - 1]} de ${a}` : m)
    .replace(/(?<![\d/,.])(\d{2})\/(\d{2})(?![\d/])/g, (m, d, me) => (d[0] === '0' || me[0] === '0') && FALA_MES[me - 1] && +d < 32 && +d ? `${+d === 1 ? 'primeiro' : +d} de ${FALA_MES[me - 1]}` : m)
    .replace(/(?<![\d:])(\d{1,2})\s?h\s?(\d{2})(?:min)?(?![\p{L}\d])/gu, '$1 horas e $2').replace(/(?<![\d:])(\d{1,2}):(\d{2})(?![\d:])/g, (m, h, mi) => +h < 25 ? `${+h} horas${+mi ? ' e ' + +mi : ''}` : m)
    .replace(/(\d)\s?h(?![\p{L}\d])/gu, '$1 horas');
  /* leis */
  r(B + 'arts?\\.\\s*', 'giu', m => /s/i.test(m) ? 'artigos ' : 'artigo ');
  s = s.replace(/§§\s*/g, 'parágrafos ').replace(/§\s*/g, 'parágrafo ');
  r(B + 'n[º°]s\\s*', 'giu', 'números ');
  r(B + 'p\\.\\s?ú\\.', 'giu', 'parágrafo único'); r(B + 'incs?\\.\\s*', 'giu', 'inciso '); r(B + 'n[º°]\\s*', 'giu', 'número '); r(B + 'c/c' + F, 'giu', 'combinado com');
  r(B + 'p\\.\\s?ex\\.', 'giu', 'por exemplo'); r(B + 'ex\\.:', 'giu', 'exemplo:'); r(B + 'obs\\.:?', 'giu', 'observação:'); r(B + 'res\\.\\s', 'giu', 'resolução '); r(B + 'cap\\.\\s', 'giu', 'capítulo '); r(B + 'e/ou' + F, 'giu', 'e, ou');
  /* reis e papas: Pedro II é "segundo", Isabel II é "segunda", Luís XIV é "quatorze" */
  s = s.replace(/(?<!\p{L})D\.\s(?=(?:Pedro|João|Maria|Afonso|Manuel|Sebastião|Dinis|José|Carlos|Henrique|Leopoldina|Isabel|Teresa)(?!\p{L}))/gu, m => 'dom ').replace(/dom (?=Maria|Leopoldina|Isabel|Teresa)/g, 'dona ')
    .replace(/(?<!\p{L})((?:Pedro|João|Luís|Luiz|Henrique|Carlos|Filipe|Felipe|Afonso|José|Paulo|Bento|Pio|Napoleão|Guilherme|Jorge|Eduardo|Ricardo|Francisco|Leopoldo|Manuel|Sancho|Ramsés|Nicolau|Alexandre|Frederico|Leão|Gregório|Urbano|Inocêncio|Clemente|Maria|Isabel|Elizabeth|Elisabete|Catarina)\s)([IVX]+)(?![\p{L}\d])/gu, (m, n, x) => {
      const v = falaRomano(x), o = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'][v];
      return !v ? m : n + (!o ? v : /^(?:Maria|Isabel|Eli|Catarina)/.test(n) ? o.slice(0, -1) + 'a' : o);
    });
  r(B + 'dr\\.\\s', 'giu', 'doutor '); r(B + 'dra\\.\\s', 'giu', 'doutora '); r(B + 'sr\\.\\s', 'giu', 'senhor '); r(B + 'sra\\.\\s', 'giu', 'senhora '); r(B + 'min\\.\\s', 'gu', 'ministro ');
  s = s.replace(/(\d)\/((?:19|20)\d{2})(?!\d)/g, '$1 de $2');
  /* algarismos romanos: sozinhos só valem I e os de duas letras; V, X, L e C só depois de "inciso", artigo ou outro romano */
  s = s.replace(/((?:incisos?|t[íi]tulo|s[ée]culos?|volume|bloco|cap[íi]tulo|se[çc][ãa]o|livro|tomo|parte|artigo\s\d[\d.]*º?(?:-[A-Z])?,(?:\sparágrafo\s\d+º?,)?)\s)([IVXLC]+)(?![\p{L}\d])/giu, (m, a, b) => b === b.toUpperCase() && falaRomano(b) ? `${a}${/artigo/i.test(a) ? 'inciso ' : ''}${falaRomano(b)}` : m);
  s = s.replace(/(?<![\p{L}\d+=→∧∨%$])(I|[IVXL]{2,})(?![\p{L}\d])(?!\s?[=+→∧∨])/gu, m => falaRomano(m) || m);
  s = s.replace(/(\d+(?:,|\se)\s)([VXLC])(?![\p{L}\d])(?!\s?[=+→∧∨])/gu, (m, a, b) => a + falaRomano(b));
  /* contas */
  s = s.replace(/(?<![\d/.,])(\d{1,4})\s?\/\s?(\d{1,4})(?![\d/]|[.,]\d)/g, (m, a, b) => falaFracao(a, b)).replace(/(?<=\d)\s\/\s(?=\d)/g, ' dividido por ');
  s = s.replace(/km\/h/g, 'quilômetros por hora').replace(/(\d)\s?km²/g, '$1 quilômetros quadrados').replace(/(\d)\s?cm²/g, '$1 centímetros quadrados').replace(/(\d)\s?m²/g, '$1 metros quadrados').replace(/(\d)\s?cm³/g, '$1 centímetros cúbicos').replace(/(\d)\s?m³/g, '$1 metros cúbicos').replace(/m²/g, 'metros quadrados').replace(/m³/g, 'metros cúbicos');
  for (const [u, n] of [['km', 'quilômetros'], ['cm', 'centímetros'], ['mm', 'milímetros'], ['kg', 'quilos'], ['ml', 'mililitros'], ['mL', 'mililitros'], ['m', 'metros'], ['g', 'gramas'], ['L', 'litros'], ['min', 'minutos'], ['GB', 'gigabáites'], ['MB', 'megabáites'], ['KB', 'quilobáites'], ['TB', 'terabáites']]) r('(\\d)\\s?' + u + F, 'gu', `$1 ${n}`);
  s = s.replace(/²/g, ' ao quadrado').replace(/³/g, ' ao cubo').replace(/√\s*/g, 'raiz quadrada de ').replace(/°\s?C(?!\p{L})/gu, ' graus Celsius').replace(/°/g, ' graus').replace(/π/g, ' pi ')
    .replace(/(^|[\s(=:])[-−](?=\d)/g, '$1menos ').replace(/≥|>=/g, ' maior ou igual a ').replace(/≤|<=/g, ' menor ou igual a ').replace(/≠|<>/g, ' diferente de ').replace(/≈/g, ' mais ou menos ').replace(/±/g, ' mais ou menos ')
    .replace(/×/g, ' vezes ').replace(/(?<=[\d)])\s?\*\s?(?=[\d(])/g, ' vezes ').replace(/÷/g, ' dividido por ').replace(/−/g, ' menos ').replace(/(?<=\d)\s-\s(?=\d)/g, ' menos ').replace(/(?<=\d\)?)\s?=\s?/g, ' é igual a ').replace(/=/g, ' igual a ').replace(/\+/g, ' mais ')
    .replace(/↔/g, ' se e somente se ').replace(/∧/g, ' e ').replace(/∨/g, ' ou ').replace(/[¬~](?=\s?[\p{L}(])/gu, ' não ').replace(/(?<=(?:^|[\s(])[\p{L}])\s?→\s?(?=(?:não\s|\s)*[\p{L}](?!\p{L}))/gu, ' então ')
    .replace(/(?<=\s)>(?=\s)/g, ' maior que ').replace(/(?<=\s)<(?=\s)/g, ' menor que ').replace(/>/g, ' maior que ').replace(/</g, ' menor que ').replace(/&/g, ' e ').replace(/#/g, ' ').replace(/\$/g, ' cifrão ').replace(/@/g, ' arroba ').replace(/_/g, ' ').replace(/─+/g, ', ').replace(/(?<=\p{L})\s?\/\s?(?=\p{L})/gu, ' ou ').replace(/\//g, ', ');
  /* crase dita quando a letra aparece sozinha */
  s = s.replace(/igual a\s+(às?)\s+(?=\p{L})/gu, (m, a) => `igual a ${a === 'às' ? 'as' : 'a'} com crase, `);
  s = s.replace(/(?<![\p{L}\d])([àÀ]s?)(?=\s*(?:[”"').,;:!?]|$))/gu, m => /s$/i.test(m) ? 'as com crase' : 'a com crase');
  /* 1 e 2 concordam com a palavra feminina seguinte: "2 horas" é "duas horas" */
  s = s.replace(/(?<![\p{L}\d.,/])([12])(?=\s(\p{L}+))/gu, (m, n, w, pos, tudo) => falaConcorda(+n, w, tudo.slice(0, pos)) ? (n === '1' ? 'uma' : 'duas') : m);
  s = s.replace(/(?<![\p{L}\d])[éÉ](?=\s*(?::|$))/gu, 'éh');
  /* siglas, maiúsculas e palavras de fora */
  s = s.replace(/(?<![\p{L}\d])[\p{Lu}]{2,}(?![\p{L}\d])/gu, m => FALA_SIGLA[m] || (FALA_SOLETRA.has(m) || m.length < 7 && !/[AEIOUÁÉÍÓÚÂÊÔÃÕ]/.test(m) ? falaSoletra(m) : /^(NSCGJ|RITJSP|CNMP|TJSP)$/.test(m) ? falaSoletra(m) : m.toLowerCase()));
  return s.replace(/→|►|▶|·|\||•|●|■|▲|▼|←|↑|↓/g, ', ').replace(/(?:^|\s)[–—-](?=\s)|[–—](?=\s)/g, ', ').replace(/(?<=\d)[–—](?=\d)/g, ' a ').replace(/[–—]/g, ', ').replace(/[“”"«»*\\^`\[\]{}]/g, '').replace(/…/g, '...')
    .replace(/\s+/g, ' ').replace(/\s+([,.;:!?)])/g, '$1').replace(/([,;:])(?:\s*[,;:])+/g, '$1').replace(/([.!?])\s*,/g, '$1').replace(/,\s*([.!?])/g, '$1').replace(/\(\s*,\s*/g, '(').replace(/^[\s,;:.]+/, '').trim();
}
/* o último retoque depende da voz: Dora e Alex (Kokoro) precisam das palavras de fora escritas como se fala;
   as vozes F1 a M5 (Supertonic) leem bem essas palavras, mas precisam dos números por extenso */
function falaPara(voz, t) {
  if (/^[FM]\d$/.test(voz)) return falaNumeros(t);
  for (const [a, b] of FALA_GEN) t = t.replace(a, b);
  return t.replace(/(?<![\p{L}\d-])(?:e-mails?|wi-fi|[a-z]+)(?![\p{L}\d])/giu, m => { const k = m.toLowerCase(); return Object.hasOwn(FALA_FORA, k) ? FALA_FORA[k] : m; });
}
const NUM_U = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' ');
const NUM_D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const NUM_C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
const ORD = [['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono'], ['', 'décimo', 'vigésimo', 'trigésimo', 'quadragésimo', 'quinquagésimo', 'sexagésimo', 'septuagésimo', 'octogésimo', 'nonagésimo'], ['', 'centésimo', 'ducentésimo', 'trecentésimo', 'quadringentésimo', 'quingentésimo', 'sexcentésimo', 'septingentésimo', 'octingentésimo', 'nongentésimo']];
function numExtenso(n, fem) {
  const u = k => fem && k === 1 ? 'uma' : fem && k === 2 ? 'duas' : NUM_U[k];
  const ate999 = k => {
    if (k === 100) return 'cem';
    const c = Math.floor(k / 100), r = k % 100, p = [];
    if (c) p.push(fem ? NUM_C[c].replace(/os$/, 'as') : NUM_C[c]);
    if (r && r < 20) p.push(u(r)); else if (r) { p.push(NUM_D[Math.floor(r / 10)]); if (r % 10) p.push(u(r % 10)); }
    return p.join(' e ');
  };
  if (!n) return 'zero';
  const p = [];
  for (const [v, um, mais] of [[1e9, 'bilhão', 'bilhões'], [1e6, 'milhão', 'milhões']]) { const q = Math.floor(n / v) % 1000; if (q) { const f = fem; fem = false; p.push(ate999(q) + ' ' + (q > 1 ? mais : um)); fem = f; } }
  const m = Math.floor(n / 1000) % 1000, r = n % 1000;
  if (m) p.push(m === 1 ? 'mil' : ate999(m) + ' mil');
  if (r) p.push((p.length && (r <= 100 || r % 100 === 0) ? 'e ' : '') + ate999(r));
  return p.join(' ');
}
function falaNumeros(t) {
  const digitos = s => [...s].map(d => NUM_U[+d]).join(' ');
  return t.replace(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(\s?[ºª])?(%)?(?=(\s(\p{L}+))?)/gu, (m, i, dec, ord, pc, x, prox, pos, tudo) => {
    const cru = i.replace(/\./g, ''), n = +cru, junto = /[\p{L}]/u.test(tudo[pos - 1] || '') ? ' ' : '', fim = /[\p{L}\d]/u.test(tudo[pos + m.length] || '') ? ' ' : '';
    if (ord && n && n < 1000) { const o = [ORD[2][Math.floor(n / 100)], ORD[1][Math.floor(n / 10) % 10], ORD[0][n % 10]].filter(Boolean).join(' '); return junto + (/ª/.test(ord) ? o.replace(/o(?=\s|$)/g, 'a') : o); }
    if (cru.length > 12 || !dec && cru.length > 1 && cru[0] === '0') return junto + digitos(cru) + fim;
    let s = numExtenso(n, !pc && !dec && !!prox && falaConcorda(n, prox, tudo.slice(0, pos)));
    if (dec) s += ' vírgula ' + (dec.length > 3 ? digitos(dec) : (dec.match(/^0+(?=\d)/) || [''])[0].replace(/0/g, 'zero ') + numExtenso(+dec));
    return junto + s + (pc ? ' por cento' : '') + fim;
  }).replace(/%/g, ' por cento').replace(/[ºª]/g, '').replace(/\s+/g, ' ').trim();
}
/* corta em trechos: junta frases vizinhas do mesmo parágrafo, porque picado demais a voz perde a entonação */
function falaCorta(t, max = 210) {
  const out = [];
  for (let f of t.match(/[^.!?;]+(?:[.!?;]+(?=\s|$)|[.!?;](?=\S))*[^.!?;\s]*(?:[.!?;]+|$)?\s*/g) || []) {
    f = f.trim(); if (!f) continue;
    while (f.length > max) {
      let c = Math.max(f.lastIndexOf(', ', max), f.lastIndexOf(': ', max)); if (c < 60) c = f.lastIndexOf(' ', max); if (c < 1) c = max;
      out.push(f.slice(0, c + 1).trim()); f = f.slice(c + 1).trim();
    }
    if (out.length && out[out.length - 1].length + f.length < max) out[out.length - 1] += ' ' + f; else out.push(f);
  }
  return out.filter(x => /[\p{L}\d]/u.test(x));
}
if (typeof module !== 'undefined') module.exports = { falaPara, falaNumeros, falaTexto, falaFormula, falaCorta };

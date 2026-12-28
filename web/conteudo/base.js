/* Conteúdo do programa — organizado conforme o Edital de Abertura nº 02/2026 (TJSP · Escrevente · Vunesp), Anexo VIII.
   Para adicionar um tópico: copie o formato de conteudo/crase.js, aponte o id em EDITAL e inclua o arquivo em index.html. */

const EXAM_DATE = new Date(2027, 2, 14); // 14/03/2027 (prevista no edital)

const EDITAL = [
  { id: 'b1', nome: 'Bloco I · Língua Portuguesa', questoes: 16, tag: 'Eliminatório', disciplinas: [
    { nome: 'Língua Portuguesa', questoes: 16, topicos: [
      { id: 'interpretacao', nome: 'Interpretação de textos' },
      { id: 'coesao', nome: 'Coesão e relações entre ideias' },
      { id: 'vocabulario', nome: 'Sentido das palavras, sinônimos e antônimos' },
      { id: 'classes', nome: 'Classes de palavras' },
      { id: 'concordancia', nome: 'Concordância verbal e nominal' },
      { id: 'regencia', nome: 'Regência verbal e nominal' },
      { id: 'colocacao', nome: 'Colocação pronominal' },
      { id: 'crase', nome: 'Crase' },
      { id: 'pontuacao', nome: 'Pontuação' }
    ]}
  ]},
  { id: 'b2', nome: 'Bloco II · Conhecimentos em Direito', questoes: 30, tag: 'Eliminatório', disciplinas: [
    { nome: 'Direito Penal', topicos: [
      { id: 'penal-fe', nome: 'Falsidades e fraudes em concursos (arts. 293 a 311-A)' },
      { id: 'penal-funcionais', nome: 'Crimes de funcionário público (arts. 312 a 327)' },
      { id: 'penal-particular', nome: 'Crimes de particular e contra a Justiça (arts. 328 a 359)' }
    ]},
    { nome: 'Direito Processual Penal', topicos: [
      { id: 'cpp-sujeitos', nome: 'Sujeitos, citação e intimação' },
      { id: 'cpp-procedimentos', nome: 'Procedimentos' },
      { id: 'cpp-juri', nome: 'Tribunal do Júri' },
      { id: 'cpp-recursos', nome: 'Recursos e habeas corpus' },
      { id: 'jecrim', nome: 'Juizado Especial Criminal (Lei 9.099)' }
    ]},
    { nome: 'Direito Processual Civil', topicos: [
      { id: 'cpc-juiz', nome: 'Juiz e auxiliares da Justiça' },
      { id: 'cpc-atos', nome: 'Atos processuais e prazos' },
      { id: 'cpc-comunicacao', nome: 'Citação, intimação e cartas' },
      { id: 'cpc-tutela', nome: 'Tutela provisória' },
      { id: 'cpc-inicial', nome: 'Petição inicial e audiência de conciliação' },
      { id: 'contestacao', nome: 'Contestação e prazos (aula do módulo Advocacia)' },
      { id: 'cpc-provas', nome: 'Saneamento, audiência e provas' },
      { id: 'cpc-sentenca', nome: 'Sentença e coisa julgada' },
      { id: 'cpc-cumprimento', nome: 'Cumprimento de sentença' },
      { id: 'cpc-recursos', nome: 'Recursos' },
      { id: 'jec', nome: 'Juizado Especial Cível (Lei 9.099)' },
      { id: 'jefaz', nome: 'Juizado da Fazenda Pública (Lei 12.153)' }
    ]},
    { nome: 'Direito Constitucional', topicos: [
      { id: 'const-direitos', nome: 'Art. 5º: direitos individuais' },
      { id: 'const-garantias', nome: 'Art. 5º: garantias e remédios' },
      { id: 'const-sociais', nome: 'Arts. 6º a 11: direitos sociais' },
      { id: 'const-nacionalidade', nome: 'Arts. 12 e 13: nacionalidade' },
      { id: 'const-adm', nome: 'Arts. 37 e 38: Administração Pública' },
      { id: 'const-servidor', nome: 'Arts. 39 a 41: servidores' },
      { id: 'cf92', nome: 'Art. 92: Órgãos do Poder Judiciário' }
    ]},
    { nome: 'Direito Administrativo', topicos: [
      { id: 'est-provimento', nome: 'Estatuto SP: cargos e provimento' },
      { id: 'est-posse', nome: 'Estatuto SP: posse, exercício e vacância' },
      { id: 'est-deveres', nome: 'Estatuto SP: deveres e responsabilidades' },
      { id: 'est-disciplina', nome: 'Estatuto SP: penalidades e processo' },
      { id: 'improbidade', nome: 'Lei 8.429/1992 (Improbidade)' }
    ]},
    { nome: 'Legislação Interna', topicos: [
      { id: 'teletrabalho', nome: 'Res. 850/2021 (Teletrabalho)' },
      { id: 'eproc', nome: 'Res. 963/2025 (eproc)' },
      { id: 'carreira', nome: 'LC 1.111/2010 (Plano de Cargos)' },
      { id: 'ritjsp', nome: 'Regimento Interno do TJSP' },
      { id: 'normas-cartorio', nome: 'Normas da Corregedoria: correição e cartório' },
      { id: 'normas-atos', nome: 'Normas da Corregedoria: certidões, intimações e arquivo' },
      { id: 'normas-eletronico', nome: 'Normas da Corregedoria: processo eletrônico' }
    ]}
  ]},
  { id: 'b3', nome: 'Bloco III · Conhecimentos Gerais', questoes: 24, tag: 'Classificatório', disciplinas: [
    { nome: 'Atualidades', questoes: 4, topicos: [
      { id: 'atualidades', nome: 'Atualidades de 2026' },
      { id: 'lbi', nome: 'Estatuto da Pessoa com Deficiência' }
    ]},
    { nome: 'Matemática', questoes: 4, topicos: [
      { id: 'mat-zero-contas', nome: 'Matemática do zero 1: as contas básicas', grupo: 'mat-1' },
      { id: 'mat-zero-fracoes', nome: 'Matemática do zero 2: frações e porcentagem', grupo: 'mat-2' },
      { id: 'mat-zero-problemas', nome: 'Matemática do zero 3: os problemas que mais caem', grupo: 'mat-3' },
      { id: 'mat-zero-letras', nome: 'Matemática do zero 4: equações, figuras e gráficos', grupo: 'mat-4' },
      { id: 'mat-numeros', nome: 'Revisão para a prova: números, MMC, MDC e medidas', grupo: 'mat-1' },
      { id: 'mat-proporcao', grupo: 'mat-2', nome: 'Revisão para a prova: razão, proporção, porcentagem e regra de três' },
      { id: 'mat-algebra', grupo: 'mat-3', nome: 'Revisão para a prova: médias, juros simples e equações' },
      { id: 'mat-geometria', grupo: 'mat-4', nome: 'Revisão para a prova: geometria, tabelas e gráficos' }
    ]},
    { nome: 'Informática', questoes: 9, topicos: [
      { id: 'inf-windows', nome: 'Windows 10 ou superior' },
      { id: 'inf-word', nome: 'Word (Microsoft 365)' },
      { id: 'excel-zero', nome: 'Excel do zero 1: a tela, as células e a digitação', grupo: 'excel-contas' },
      { id: 'excel-contas', nome: 'Excel do zero 2: fazendo contas', grupo: 'excel-contas' },
      { id: 'excel-funcoes', nome: 'Excel do zero 3: as funções, uma por uma', grupo: 'excel-contas' },
      { id: 'excel-tabela', nome: 'Excel do zero 4: montar e organizar uma tabela', grupo: 'excel-recursos' },
      { id: 'excel-grafico', nome: 'Excel do zero 5: gráficos, impressão, dados e macros', grupo: 'excel-recursos' },
      { id: 'excel', nome: 'Excel, revisão para a prova: fórmulas', grupo: 'excel-contas' },
      { id: 'inf-excel', nome: 'Excel, revisão para a prova: planilhas, gráficos e impressão', grupo: 'excel-recursos' },
      { id: 'inf-internet', nome: 'Internet e correio eletrônico' },
      { id: 'inf-teams', nome: 'Teams, OneDrive, SharePoint, PowerPoint e OneNote' }
    ]},
    { nome: 'Raciocínio Lógico', questoes: 7, topicos: [
      { id: 'log-zero-frases', nome: 'Raciocínio Lógico do zero 1: frases verdadeiras e falsas', grupo: 'log-1' },
      { id: 'log-zero-conclusoes', nome: 'Raciocínio Lógico do zero 2: tirar conclusões', grupo: 'log-2' },
      { id: 'log-zero-sequencias', nome: 'Raciocínio Lógico do zero 3: sequências', grupo: 'log-4' },
      { id: 'log-proposicoes', grupo: 'log-1', nome: 'Revisão para a prova: proposições, negação e equivalência' },
      { id: 'log-argumentos', grupo: 'log-2', nome: 'Revisão para a prova: argumentação e diagramas' },
      { id: 'log-relacoes', grupo: 'log-3', nome: 'Revisão para a prova: relações entre pessoas, lugares e coisas' },
      { id: 'log-sequencias', grupo: 'log-4', nome: 'Revisão para a prova: sequências' }
    ]}
  ]}
];

const PESOS = [
  ['Direito', 30, '#2b5cd6'],
  ['Língua Portuguesa', 16, '#e08a00'],
  ['Informática', 9, '#1c9a6c'],
  ['Raciocínio Lógico', 7, '#8e44ad'],
  ['Atualidades', 4, '#c0392b'],
  ['Matemática', 4, '#16a0b8']
];

const TOPICS = {};

/* ============================================================ PLANO */
const FASES = [
  { id: 1, nome: 'Cobrir o edital', ini: '2026-12-18', fim: '2027-01-15', foco: 'Lição e questões de cada tópico, começando pelo que é novo para você: legislação interna do TJSP, Português e Informática.' },
  { id: 2, nome: 'Aprofundar', ini: '2027-01-16', fim: '2027-02-12', foco: 'Leitura da lei seca, Raciocínio Lógico e Matemática, e mini-simulados por bloco.' },
  { id: 3, nome: 'Simulados e redação', ini: '2027-02-13', fim: '2027-03-05', foco: 'Simulados completos com cronômetro e uma redação por semana.' },
  { id: 4, nome: 'Reta final', ini: '2027-03-06', fim: '2027-03-13', foco: 'Revisar só os flashcards de erro, estudar Atualidades de 2026 e descansar.' }
];
const DIA_PROVA = '2027-03-14';

/* ============================================================ REDAÇÃO */
const REDACAO = {
  regras: [
    'Prova discursiva: redação dissertativo-argumentativa, em prosa, coerente, coesa e na norma-padrão, a partir de textos de apoio.',
    'Vale de 0 a 40 pontos. Para ser aprovado é preciso ter 24 ou mais (19,2 para as vagas reservadas).',
    'Critérios de correção: (a) Tema, (b) Estrutura (gênero e coerência), (c) Língua (modalidade e registro) e (d) Coesão.',
    'Não há número mínimo nem máximo de linhas. Mas: 7 linhas ou menos anula a prova; com 20 linhas ou menos não dá para ter a nota máxima em Língua e Coesão; com 15 ou menos perde-se 1 ponto nesses dois critérios.',
    'Nota zero: fugir do tema ou do gênero, identificar-se no texto, deixar em branco, copiar os textos de apoio, escrever fora do espaço definitivo ou a lápis / tinta que não seja preta ou azul-escura.',
    'O título não é avaliado. O rascunho não é considerado.'
  ],
  roteiro: [
    ['Planejar (5 min)', 'Leia o tema e os textos de apoio. Escreva a tese em uma frase e dois argumentos.'],
    ['Introdução (4 a 5 linhas)', 'Apresente o assunto e a sua tese (o ponto de vista que você vai defender).'],
    ['Desenvolvimento 1 (6 a 8 linhas)', 'Primeiro argumento + exemplo ou dado que o sustente.'],
    ['Desenvolvimento 2 (6 a 8 linhas)', 'Segundo argumento + exemplo. Ligue ao parágrafo anterior com um conectivo.'],
    ['Conclusão (4 a 5 linhas)', 'Retome a tese com outras palavras e feche a ideia (sem ideias novas).'],
    ['Revisar (10 min)', 'Releia procurando crase, concordância, pontuação, repetições e frases longas demais.']
  ],
  aviso: 'Este roteiro é uma sugestão minha de organização, não uma exigência do edital.',
  checklist: [
    ['Tema', ['Desenvolvi o tema inteiro, sem fugir dele.', 'Defendi um ponto de vista claro (tese).', 'Não copiei trechos dos textos de apoio: usei minhas palavras.']],
    ['Estrutura', ['Escrevi em prosa dissertativo-argumentativa (sem lista, verso ou diálogo).', 'Tenho introdução, desenvolvimento com argumentos e conclusão.', 'Os parágrafos não se contradizem.']],
    ['Língua', ['Segui a norma-padrão: ortografia, acentuação, crase, concordância e pontuação.', 'Usei registro formal, sem gírias nem marcas de oralidade.', 'Não coloquei nome, assinatura nem qualquer identificação no texto.']],
    ['Coesão', ['Usei conectivos entre frases e parágrafos (portanto, além disso, contudo...).', 'Evitei repetir palavras, retomando com pronomes e sinônimos.', 'Cada parágrafo se liga ao anterior e ao seguinte.']]
  ],
  temas: [
    'O uso de inteligência artificial no Judiciário e a proteção dos dados das pessoas.',
    'O acesso à Justiça na era digital: avanços e exclusão de quem não tem internet.',
    'A lentidão dos processos e a importância da conciliação e da mediação.',
    'O papel do servidor público na confiança da população nas instituições.',
    'Educação financeira e o endividamento das famílias brasileiras.',
    'A desinformação nas redes sociais e a responsabilidade de quem compartilha.',
    'Trabalho remoto: ganhos de produtividade e riscos para a qualidade de vida.',
    'A inclusão de pessoas com deficiência no mercado de trabalho.',
    'Mudanças climáticas: responsabilidade individual e coletiva.',
    'A violência contra a mulher e o papel das instituições públicas.',
    'Saúde mental no ambiente de trabalho.',
    'O envelhecimento da população e as políticas públicas para idosos.',
    'O uso excessivo de telas por crianças e adolescentes.',
    'Cidadania: por que participar da vida pública vai além de votar.'
  ]
};

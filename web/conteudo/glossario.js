/* ============================================================ GLOSSÁRIO
   Nas lições, escreva [[chave|texto mostrado]] e o programa cria o termo clicável.
   Formato: chave: ['Termo', 'explicação em linguagem simples', 'exemplo'] */
const GLOSSARIO = {
  // Português
  preposicao: ['Preposição', 'Palavrinha que liga duas outras: a, de, em, para, com, por…', 'Obedecer a alguém; gostar de ler.'],
  artigo: ['Artigo definido', 'O, a, os, as: vem antes do nome e mostra que falamos de algo específico.', 'A juíza; os processos.'],
  regente: ['Termo regente', 'A palavra que “manda”: é ela que pede (ou não) a preposição.', 'Em “obedecer à lei”, o regente é “obedecer”.'],
  regido: ['Termo regido', 'A palavra que vem depois e completa o sentido do termo regente.', 'Em “obedecer à lei”, o regido é “lei”.'],
  locucao: ['Locução', 'Duas ou mais palavras que funcionam como uma só.', 'À noite, às pressas, à medida que.'],
  regencia: ['Regência', 'A relação entre uma palavra e o complemento dela: se pede preposição e qual.', 'Quem se refere, refere-se a algo.'],
  vti: ['Verbo transitivo indireto', 'Verbo que precisa de um complemento ligado por preposição.', 'Obedecer a; gostar de; precisar de.'],
  possessivo: ['Pronome possessivo', 'Palavra que indica de quem é algo.', 'Minha, sua, nossa.'],
  impessoal: ['Verbo impessoal', 'Verbo sem sujeito. Fica sempre na 3ª pessoa do singular.', 'Há vagas. Faz dois anos.'],
  pleonasmo: ['Pleonasmo vicioso', 'Repetição desnecessária da mesma ideia.', 'Subir para cima; há dez anos atrás.'],
  determinante: ['Modificador', 'Palavra ou expressão que especifica o nome, dizendo qual é ou de quem é.', 'Casa do juiz; terra natal.'],
  // Direito
  rol: ['Rol', 'Lista. No direito, é a relação de itens que a lei apresenta.', 'O rol de órgãos do art. 92.'],
  caput: ['Caput', 'Palavra latina para “cabeça”: o texto principal do artigo, antes dos incisos e parágrafos.', '“São órgãos do Poder Judiciário:”'],
  inciso: ['Inciso', 'Item de uma lista dentro do artigo, indicado por números romanos.', 'Inciso VII: Tribunais e Juízes dos Estados…'],
  paragrafo: ['Parágrafo', 'Trecho marcado por § que complementa ou excepciona o caput.', '§ 1º do art. 92: trata da sede.'],
  emenda: ['Emenda Constitucional (EC)', 'Alteração feita no texto da Constituição depois de 1988.', 'EC 45/2004: criou o CNJ.'],
  instancia: ['Instância', 'Cada nível em que um processo pode ser julgado.', 'Primeira: o juiz. Segunda: o tribunal.'],
  jurisdicao: ['Jurisdição', 'O poder de dizer o direito, ou seja, de julgar e resolver conflitos aplicando a lei.', 'O STJ tem jurisdição em todo o país.'],
  competencia: ['Competência', 'A parte da jurisdição que cabe a cada órgão: quais casos ele pode julgar.', 'Ações trabalhistas são da Justiça do Trabalho.'],
  residual: ['Competência residual', 'O que sobra: julga tudo o que não foi entregue a outro órgão.', 'Divórcio vai para a Justiça Estadual.'],
  controleexterno: ['Controle externo', 'Fiscalização de um Poder feita por órgão de fora dele.', 'O Congresso, com apoio do TCU, fiscaliza gastos do governo.'],
  // Informática
  celula: ['Célula', 'Cada quadradinho da planilha, com endereço formado por coluna e linha.', 'C5: coluna C, linha 5.'],
  funcao: ['Função', 'Cálculo pronto do Excel, chamado pelo nome.', 'SOMA, MÉDIA, SE.'],
  argumento: ['Argumento', 'Cada informação que você entrega à função, dentro dos parênteses.', 'Em =SE(A1>5;"Sim";"Não") há três argumentos.'],
  intervalo: ['Intervalo', 'Bloco de células vizinhas, escrito com dois-pontos.', 'A1:B3 (seis células).'],
  precedencia: ['Precedência', 'Regra que define qual operação é feita primeiro.', 'Em 2+3*4, a multiplicação vem antes: 14.'],
  operadores: ['Operador', 'Símbolo que indica uma operação ou comparação.', '+  -  *  /  ^  >=  <>'],
  // Processo civil (Advocacia)
  onus: ['Ônus', 'Algo que a pessoa pode deixar de fazer, mas, se não fizer, sofre a consequência. Não é dever: ninguém a obriga.', 'O réu não é obrigado a contestar, mas arca com a revelia.'],
  preclusao: ['Preclusão', 'Perda da chance de praticar um ato no processo, porque o prazo passou, porque ele já foi praticado ou porque a parte fez algo incompatível.', 'Quem não alega a incompetência relativa na contestação não pode alegá-la depois.'],
  eventualidade: ['Eventualidade', 'Apresentar todas as defesas de uma vez, em ordem, para o caso de a anterior não ser aceita.', '“Não devo; se devesse, já paguei; se não paguei tudo, o valor é menor.”'],
  deoficio: ['De ofício', 'Por iniciativa do próprio juiz, sem ninguém pedir.', 'O juiz pode reconhecer a coisa julgada de ofício.'],
  reconvencao: ['Reconvenção', 'O pedido que o réu faz contra o autor, dentro do mesmo processo.', 'O autor cobra o preço; o réu reconvém e pede indenização pelo defeito.'],
  ar: ['Aviso de recebimento (AR)', 'O comprovante dos Correios, assinado por quem recebeu a carta, que volta para o processo.', 'O AR foi juntado em 5/4: é o dia do começo do prazo.'],
  prazoprocessual: ['Prazo processual', 'Tempo para praticar um ato dentro do processo.', 'Contestar e recorrer são prazos processuais. Prescrição não é.'],
  tempestivo: ['Tempestivo', 'Feito dentro do prazo.', 'Contestação protocolada no 15º dia útil é tempestiva.'],
  domicilio: ['Domicílio Judicial Eletrônico', 'Sistema do CNJ que reúne, em um só lugar, as citações e as comunicações pessoais enviadas pelos tribunais.', 'A empresa abre o sistema e confirma a citação.'],
  litisconsorcio: ['Litisconsórcio', 'Mais de uma pessoa do mesmo lado do processo.', 'Dois réus na mesma ação são litisconsortes passivos.'],
  preliminar: ['Preliminar', 'Defesa sobre defeitos do processo, analisada antes de o juiz decidir quem tem razão.', 'Alegar que já existe outro processo igual.'],
  curador: ['Curador especial', 'Defensor nomeado pelo juiz para quem não pôde se defender sozinho.', 'Réu citado por edital que não apareceu.'],
  revelia: ['Revelia', 'Situação do réu que foi citado e não contestou de forma válida.', 'O réu perdeu o prazo da contestação: é revel.']
};

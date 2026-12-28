/* ============================================ CPC: PRAZOS E CONTESTAÇÃO (Advocacia)
   Além dos campos das outras aulas, cada passo pode ter:
     lei:       [['cpc', '335'], ['cpc', '231', ['caput', '§ 1º']]]  → texto vindo da biblioteca
     doutrina:  html                juris: [[título, texto, nome da fonte, endereço]]
     oficio:    html (na prática)   caso:  { texto, itens: [[pergunta, resposta]] }
   Fontes conferidas em 20/12/2026. Só entra autor ou decisão cuja fonte foi aberta e lida. */
const FONTE_ADV = {
  contestacao: ['Swarai Cervone de Oliveira, verbete “Contestação”, Enciclopédia Jurídica da PUC-SP', 'https://enciclopediajuridica.pucsp.br/verbetes/contestacao/'],
  revelia: ['Maria Lúcia Lins Conceição, verbete “Revelia”, Enciclopédia Jurídica da PUC-SP', 'https://enciclopediajuridica.pucsp.br/verbetes/revelia/'],
  preclusao: ['Matusalém Dantas, “Existe preclusão consumativa no CPC/2015?”, Jus Navigandi, 2016', 'https://jus.com.br/artigos/52330/existe-preclusao-consumativa-no-cpc-2015'],
  stjRevelia: ['Especial do STJ sobre revelia, 04/09/2022', 'https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2022/04092022-Efeitos-da-revelia-no-processo-civil-as-alegacoes-do-autor--o-silencio-do-reu-e-a-analise-do-juiz.aspx'],
  cnj455: ['Resolução CNJ nº 455/2022, com a redação da Resolução nº 569/2024', 'https://atos.cnj.jus.br/atos/detalhar/4509'],
  s641: ['Portal do STF, aplicação da Súmula 641', 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=30&sumula=2797'],
  s231: ['Portal do STF, aplicação da Súmula 231', 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=30&sumula=4151'],
  info636: ['Resumo do Informativo 636 do STJ (Damásio)', 'https://juris.damasio.com.br/jurisprudencia/julgado/636/cpc-2015-resp-1-709-562-rs'],
  info702: ['Resumo do Informativo 702 do STJ (Damásio)', 'https://juris.damasio.com.br/jurisprudencia/julgado/702/fungibilidade-da-reconvencao-denominacao-como-pedido-contraposto-nao-obsta-seu-processamento-se-delimitada-na-contestacao'],
  jefaz: ['Lei nº 12.153/2009, art. 7º (Planalto)', 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/lei/l12153.htm']
};
const linkFonte = k => `<button type="button" class="lk" data-link="${FONTE_ADV[k][1]}">${FONTE_ADV[k][0]}</button>`;

TOPICS.contestacao = {
  adv: true,
  blocoId: 'b2',
  titulo: 'Prazos e contestação no CPC',
  bloco: 'Advocacia · Direito Processual Civil',
  fonte: 'Código de Processo Civil (Lei nº 13.105/2015, com alterações até 04/09/2026), Resolução CNJ nº 455/2022, súmulas do STF, julgados do STJ e verbetes da Enciclopédia Jurídica da PUC-SP. Conferido em 20/12/2026. Antes de usar em um processo, confirme na fonte oficial.',
  passos: [
    {
      id: 'ideia', titulo: 'Contestar é responder tudo de uma vez',
      html: `
        <p>Contestação é a peça em que o réu se defende. O CPC manda concentrar nela <b>toda a matéria de defesa</b> ({{cpc 336|art. 336}}): os defeitos do processo, os fatos, o direito e as provas que o réu quer produzir.</p>
        <div class="duo">
          <div class="box ok"><h4>O que entra</h4>Preliminares, defesa de mérito, pedido de provas e, se for o caso, a [[reconvencao|reconvenção]].</div>
          <div class="box no"><h4>O que acontece se ficar de fora</h4>Em regra, perde-se a chance de alegar depois. É a [[preclusao|preclusão]].</div>
        </div>
        <p>Contestar não é obrigação: é um [[onus|ônus]]. Ninguém obriga o réu a se defender, mas quem não se defende arca com as consequências.</p>
        <p class="dica"><b>Exceções:</b> depois da contestação ainda cabem fato ou direito novo, matéria que o juiz pode conhecer [[deoficio|de ofício]] e o que a lei autoriza alegar a qualquer tempo ({{cpc 342|art. 342}}).</p>`,
      jeitos: {
        simples: `<p>Imagine que alguém conta uma história sobre você ao juiz. A contestação é a sua vez de falar, e é <b>uma vez só</b>.</p>
          <p>Por isso, fale de tudo: diga o que há de errado no processo, o que não é verdade na história e por que, mesmo que fosse verdade, o outro não teria razão. O que você esquecer, em geral, não poderá dizer depois.</p>`,
        comparacao: `<p>Pense em uma mala para uma viagem sem loja no caminho. O que não entrou na mala fica em casa.</p>
          <p>O advogado experiente coloca até o guarda-chuva: “não devo; se devesse, já paguei; se não paguei tudo, o valor está errado”. São defesas em camadas, e cada uma só é usada se a anterior falhar.</p>`,
        tecnica: `<p>Dois princípios sustentam o art. 336:</p>
          <ul><li><b>Concentração da defesa:</b> toda a matéria defensiva deve constar da contestação.</li>
          <li><b>[[eventualidade|Eventualidade]]:</b> as teses são deduzidas em ordem sucessiva, para a eventualidade de a anterior ser rejeitada, ainda que não sejam compatíveis entre si.</li></ul>
          <p>O descumprimento gera preclusão, salvo as hipóteses do art. 342. A contestação não amplia o objeto do processo (o que se pede), mas amplia o que o juiz precisa examinar. Para pedir algo contra o autor é necessária a reconvenção.</p>`,
        pratica: `<ol class="pap"><li>Leia a inicial e numere cada fato alegado.</li><li>Ao lado de cada fato, escreva: verdadeiro, falso ou não sei.</li><li>Liste os defeitos do processo (passo 6 desta aula).</li><li>Monte as teses em camadas: “não houve”; “se houve, não gera o direito”; “se gera, o valor é outro”.</li><li>Indique as provas de cada tese.</li><li>Veja se o seu cliente também tem algo a pedir. Se tiver, inclua a reconvenção.</li></ol>`
      },
      lei: [['cpc', '335', ['caput']], ['cpc', '336'], ['cpc', '342']],
      doutrina: `
        <h4>Conceito</h4>
        <p>Swarai Cervone de Oliveira descreve a contestação como a peça fundamental de defesa, em que o réu apresenta de forma concentrada todas as alegações de fato e de direito. Segundo o verbete, o CPC de 2015 levou a concentração ao máximo, porque trouxe para dentro da contestação o que antes exigia peça separada, como a incompetência relativa e a reconvenção.</p>
        <p>O verbete aponta também um limite da eventualidade: teses incompatíveis são aceitas, mas não se pode afirmar e negar o mesmo fato ao mesmo tempo, porque isso altera a verdade.</p>
        <h4>As três formas de perder a vez</h4>
        <p>A classificação vem de Giuseppe Chiovenda e continua em uso. <b>Temporal:</b> o prazo acabou. <b>Lógica:</b> a parte praticou um ato incompatível. <b>Consumativa:</b> a parte já praticou o ato.</p>
        <h4>Onde os autores divergem</h4>
        <p>Quem contestou no 5º dia pode completar a peça até o 15º? O {{cpc 223|art. 223}} fala em perder o direito “de praticar ou de emendar” o ato depois do prazo, e isso abriu a discussão.</p>
        <div class="duo">
          <div class="box"><h4>Não pode</h4>Marinoni, Arenhart e Mitidiero: praticado o ato, consome-se a possibilidade de emendá-lo, ainda que reste prazo. O art. 223 não acabou com a preclusão consumativa.</div>
          <div class="box"><h4>Pode</h4>José Miguel Garcia Medina: a emenda feita dentro do prazo original e de boa-fé deve ser aceita, inclusive para acrescentar fundamento.</div>
        </div>
        <p><b>Qual prevalece:</b> segundo Matusalém Dantas, que reuniu as duas posições, o entendimento que sempre prevaleceu é o da preclusão consumativa. Trabalhe com ele: protocole uma peça completa. Se precisar corrigir algo dentro do prazo, a segunda corrente é o seu argumento.</p>
        <p class="fontes">Fontes: ${linkFonte('contestacao')}; ${linkFonte('preclusao')} (as posições de Marinoni, Arenhart, Mitidiero e Medina estão citadas nesse artigo).</p>`,
      juris: [['STJ · REsp 1.625.033', 'A revelia não reduz o contraditório nem a ampla defesa. O réu que sabe da ação tem a faculdade de se defender e, se não o fizer ou perder o prazo, arca com os ônus. Relator: Min. Paulo de Tarso Sanseverino.', ...FONTE_ADV.stjRevelia]],
      oficio: `
        <h4>Esqueleto da peça</h4>
        <ol class="pap"><li>Endereçamento ao juízo da causa e número do processo.</li><li>Qualificação do réu e menção à procuração.</li><li>Tempestividade: diga quando o prazo começou e quando termina.</li><li>Resumo da inicial, em poucas linhas.</li><li>Preliminares, se houver.</li><li>Mérito: primeiro os fatos que impedem, modificam ou extinguem o direito; depois a negativa dos fatos.</li><li>Reconvenção, se houver, em capítulo próprio e com valor da causa.</li><li>Provas e pedidos finais.</li></ol>
        <h4>Erro comum</h4>
        <p>Escrever “protesta por todos os meios de prova” e parar aí. O art. 336 pede que o réu <b>especifique</b> as provas. Diga qual prova e para demonstrar qual fato.</p>`,
      checar: { q: 'O réu contestou dizendo apenas que nada deve. Um mês depois, quer alegar que o contrato tinha cláusula de arbitragem, que já conhecia. Pode?', alts: ['Pode, porque a defesa é ampla', 'Não pode: a alegação devia estar na contestação', 'Pode, se o autor concordar', 'Pode, porque o juiz conhece isso de ofício'], c: 1, exp: 'A convenção de arbitragem deve ser alegada na contestação. O juiz não pode conhecê-la de ofício (art. 337, § 5º), e o silêncio significa renúncia ao juízo arbitral (art. 337, § 6º).' },
      voz: { pergunta: 'Explique ao cliente por que a contestação precisa trazer todas as defesas de uma vez.', pontos: ['Disse que toda a defesa deve estar na contestação', 'Citou o art. 336', 'Explicou o que é preclusão', 'Deu um exemplo de defesas em camadas (eventualidade)', 'Lembrou que há exceções no art. 342'] }
    },
    {
      id: 'inicio', titulo: 'Em que dia o prazo começa',
      html: `
        <p>O prazo para contestar é de <b>15 dias úteis</b>. O que muda é o ponto de partida ({{cpc 335|art. 335}}):</p>
        <table class="tab"><tr><th>Situação</th><th>O dia do começo é</th></tr>
          <tr><td>Houve audiência de conciliação e não saiu acordo, ou alguém faltou</td><td>a data da audiência (ou da última sessão)</td></tr>
          <tr><td>Autor e réu disseram que não querem a audiência</td><td>a data em que o <b>réu protocolou</b> o pedido de cancelamento</td></tr>
          <tr><td>Não houve audiência marcada</td><td>a data do {{cpc 231|art. 231}}, conforme o tipo de citação</td></tr></table>
        <p>No último caso, os tipos mais comuns são:</p>
        <table class="tab"><tr><th>Como foi a citação</th><th>O dia do começo é</th></tr>
          <tr><td>Correio</td><td>a data em que o [[ar|aviso de recebimento]] foi <b>juntado</b> aos autos</td></tr>
          <tr><td>Oficial de justiça, inclusive com hora certa</td><td>a data em que o mandado cumprido foi <b>juntado</b></td></tr>
          <tr><td>Edital</td><td>o dia útil seguinte ao fim do prazo do edital</td></tr>
          <tr><td>Eletrônica confirmada</td><td>o 5º dia útil seguinte à confirmação (passo 4)</td></tr></table>
        <p class="dica"><b>Vários réus?</b> Sem audiência, o prazo de todos começa na <b>última</b> dessas datas (art. 231, § 1º).</p>`,
      jeitos: {
        simples: `<p>O prazo não começa quando o carteiro entrega a carta. Começa quando o comprovante da entrega <b>entra no processo</b>.</p>
          <p>Se houver audiência de conciliação, esqueça a carta: o prazo só começa depois da audiência sem acordo.</p>`,
        comparacao: `<p>É como uma corrida. Receber a citação é chegar à pista. O tiro de largada é outro: a juntada do comprovante, ou a audiência que não deu acordo.</p>
          <p>Com vários réus, o juiz só dá a largada quando o último chega à pista.</p>`,
        tecnica: `<p>O art. 335 fixa o termo inicial em três incisos. O inciso III remete ao art. 231, que traz regras por modalidade de citação.</p>
          <ul><li>Vários réus, sem audiência: prazo comum a partir da última data dos incisos I a VI do art. 231 (§ 1º).</li>
          <li>Vários réus que pedem o cancelamento da audiência: prazo <b>individual</b>, a partir do pedido de cada um (art. 335, § 1º). A audiência só é cancelada se todos manifestarem desinteresse ({{cpc 334|art. 334, § 6º}}).</li>
          <li>Autor que desiste em relação a réu ainda não citado, quando a causa não admite autocomposição: o prazo corre da intimação da decisão que homologa a desistência (art. 335, § 2º).</li>
          <li>Comparecimento espontâneo: supre a citação, e o prazo flui dessa data ({{cpc 239|art. 239, § 1º}}).</li></ul>`,
        pratica: `<ol class="pap"><li>Abra o despacho inicial e veja se há audiência marcada.</li><li>Se houver, anote a data dela. O prazo conta dali, se não houver acordo.</li><li>Se não houver, veja como o réu foi citado.</li><li>Procure nos autos a <b>data da juntada</b> do AR ou do mandado, e não a data da assinatura.</li><li>Se houver mais de um réu, confira se todos já foram citados.</li><li>Escreva a data do começo na ficha do processo, com o número da folha ou do evento.</li></ol>`
      },
      lei: [['cpc', '335'], ['cpc', '231'], ['cpc', '239', ['caput', '§ 1º']], ['cpc', '334', ['caput', '§ 4º', '§ 5º', '§ 6º', '§ 8º']]],
      doutrina: `
        <h4>A dúvida dos vários réus com audiência marcada</h4>
        <p>Um réu pede o cancelamento da audiência; o outro não se manifesta. A audiência será realizada, porque o desinteresse precisa ser de todos. O prazo do primeiro réu já está correndo ou espera a audiência?</p>
        <div class="duo"><div class="box"><h4>Leitura pela regra geral</h4>O prazo só se encerraria a partir do último termo, isto é, depois da audiência.</div>
        <div class="box"><h4>Leitura pela regra especial</h4>O art. 335, § 1º, manda contar de cada pedido de cancelamento, de forma individual.</div></div>
        <p><b>Caminho seguro:</b> Swarai Cervone de Oliveira recomenda, por prudência, seguir a regra especial. Quem pediu o cancelamento deve contestar no seu próprio prazo, porque não tem como saber o que o outro réu fará.</p>
        <p class="fontes">Fonte: ${linkFonte('contestacao')}.</p>`,
      oficio: `
        <h4>Leia o mandado com atenção</h4>
        <p>É comum o juiz deixar a audiência para depois e mandar citar o réu já para contestar. Nesse caso vale a regra do art. 231. O documento de citação informa qual é a situação.</p>
        <h4>Erro comum</h4>
        <p>Juntar procuração para “só olhar o processo” antes da citação e achar que o prazo não começou. O comparecimento espontâneo supre a citação. Considere que o prazo está correndo.</p>
        <h4>Multa por faltar à audiência</h4>
        <p>Faltar sem justificativa não gera revelia, mas gera multa de até 2% da vantagem econômica pretendida ou do valor da causa (art. 334, § 8º).</p>`,
      checar: { q: 'Ação com dois réus e sem audiência. O AR de Ana foi juntado em 5/4 e o de Beto, em 12/4. Quando começa o prazo de Ana?', alts: ['Em 5/4, data do AR dela', 'Em 12/4, data do último AR', 'No dia em que Ana assinou o AR', 'Na data do despacho que mandou citar'], c: 1, exp: 'Com mais de um réu, o dia do começo é a última das datas dos incisos I a VI (art. 231, § 1º). O prazo dos dois parte de 12/4.' },
      voz: { pergunta: 'O cliente recebeu a carta de citação ontem e pergunta: “meu prazo já começou?”. Responda.', pontos: ['Disse que o prazo é de 15 dias úteis', 'Perguntou se há audiência de conciliação marcada', 'Explicou que, no correio, conta da juntada do AR', 'Diferenciou receber a carta de juntar o comprovante', 'Explicou a regra quando há mais de um réu'] }
    },
    {
      id: 'contar', titulo: 'Como contar os dias sem errar',
      html: `
        <p>São três regras. Todas valem para [[prazoprocessual|prazo processual]] em dias.</p>
        <div class="trio"><div class="box"><h4>1. Só dias úteis</h4>Sábado, domingo, feriado e dia sem expediente forense não contam ({{cpc 219|art. 219}} e {{cpc 216|216}}).</div>
          <div class="box"><h4>2. Pule o primeiro dia</h4>Exclui-se o dia do começo e inclui-se o do vencimento ({{cpc 224|art. 224}}).</div>
          <div class="box"><h4>3. Pare no recesso</h4>De 20/12 a 20/1, inclusive, o prazo fica suspenso ({{cpc 220|art. 220}}).</div></div>
        <div class="box big"><h4>Exemplo</h4>AR juntado na segunda-feira, 5/4/2027.<br>Dia 1: terça, 6/4. O feriado de 21/4 não conta.<br>Dia 15 e último dia: <b>terça-feira, 27/4/2027</b>.</div>
        <h4>E quando a contagem atravessa o recesso?</h4>
        <p>O prazo para e depois continua de onde estava. AR juntado em 10/12/2026: de 11 a 18/12 contam-se 6 dias. A contagem volta em 21/1/2027 (dia 7) e termina em <b>2/2/2027</b>.</p>
        <p class="dica"><b>Cuidado com o feriado local.</b> Na capital de São Paulo, 25/1 é feriado. No mesmo exemplo, se o processo tramita lá, o prazo termina em 3/2/2027.</p>`,
      jeitos: {
        simples: `<p>Pegue um calendário. Marque o dia em que o prazo começou e <b>não conte esse dia</b>. No próximo dia de trabalho do fórum, escreva 1. Continue até 15, pulando fim de semana e feriado.</p>
          <p>Se cair no período de 20 de dezembro a 20 de janeiro, pare. Em 21 de janeiro, se for dia útil, continue do número em que parou.</p>`,
        comparacao: `<p>O prazo é um cronômetro que só anda quando o fórum está aberto. No fim de semana, ele pausa. No recesso, também pausa, mas não zera.</p>
          <p>O dia do começo é o momento em que você liga o aparelho. O número 1 só aparece no dia útil seguinte.</p>`,
        tecnica: `<ul><li><b>Suspensão:</b> o curso para e retoma pelo saldo (arts. 220 e {{cpc 221|221}}). Interrupção, que zera a contagem, é outra coisa.</li>
          <li><b>Prorrogação:</b> se o dia do começo ou o do vencimento cair em dia com expediente encerrado antes ou iniciado depois da hora normal, ou com indisponibilidade da comunicação eletrônica, passa para o primeiro dia útil seguinte (art. 224, § 1º).</li>
          <li><b>Publicação no diário eletrônico:</b> a data da publicação é o primeiro dia útil seguinte ao da disponibilização, e a contagem começa no primeiro dia útil depois da publicação (art. 224, §§ 2º e 3º).</li>
          <li><b>Horário:</b> o ato eletrônico pode ser praticado até as 24 horas do último dia, pelo horário do juízo ({{cpc 213|art. 213}}).</li>
          <li><b>Ato antecipado:</b> vale. O que se pratica antes do começo do prazo é [[tempestivo|tempestivo]] ({{cpc 218|art. 218, § 4º}}).</li></ul>`,
        pratica: `<ol class="pap"><li>Escreva a data do começo e o motivo (por exemplo, “AR juntado em 5/4”).</li><li>Consulte os feriados e as suspensões no site do tribunal, inclusive os da comarca.</li><li>Numere os dias úteis de 1 a 15.</li><li>Confira com uma segunda contagem, de preferência por outra pessoa.</li><li>Anote na agenda dois dias antes do último.</li><li>Na peça, mostre a conta no tópico da tempestividade.</li></ol>`
      },
      lei: [['cpc', '219'], ['cpc', '220'], ['cpc', '224'], ['cpc', '213'], ['cpc', '216'], ['cpc', '223'], ['cpc', '1003', ['§ 5º', '§ 6º']]],
      doutrina: `
        <h4>Prazo processual e prazo de direito material</h4>
        <p>A contagem em dias úteis serve só para o prazo <b>processual</b>, que é o tempo para praticar um ato dentro do processo (art. 219, parágrafo único). Prazo de prescrição, de garantia ou de pagamento do contrato é de direito material e segue em dias corridos, salvo regra própria.</p>
        <h4>Prazo próprio e impróprio</h4>
        <p>O prazo da parte é próprio: se passar, perde-se o direito de praticar o ato. O do juiz é chamado de impróprio, porque o atraso não impede que ele decida depois.</p>
        <h4>Justa causa</h4>
        <p>Quem perdeu o prazo por evento alheio à sua vontade pode provar a justa causa, e o juiz fixará novo prazo (art. 223, §§ 1º e 2º). Trabalhe com prova: protocolo do erro, aviso de indisponibilidade do sistema, documento médico.</p>
        <p class="fontes">O conceito de prazo impróprio do juiz é mencionado em ${linkFonte('preclusao')}. O restante decorre do texto da lei.</p>`,
      juris: [['CNJ · Resolução 455/2022, art. 11, § 3º', 'Quando a lei não exige intimação pessoal, o prazo conta da publicação no Diário de Justiça Eletrônico Nacional (DJEN). Outros avisos recebidos ao mesmo tempo têm valor apenas informativo.', ...FONTE_ADV.cnj455]],
      oficio: `
        <h4>Exemplo com o DJEN</h4>
        <p>Decisão disponibilizada na quinta, 3/6/2027. Publicação: sexta, 4/6. Dia 1: segunda, 7/6. Um prazo de 15 dias úteis termina na sexta, 25/6/2027.</p>
        <h4>Erro comum</h4>
        <p>Contar a partir da disponibilização, ou confiar no e-mail ou no aviso do sistema. Segundo a resolução do CNJ, quando a intimação não precisa ser pessoal, o que vale é a publicação no DJEN.</p>
        <h4>Feriado local em recurso</h4>
        <p>Ao recorrer, comprove o feriado local já na interposição. Se esquecer, o tribunal deve mandar corrigir o defeito, ou pode desconsiderá-lo se a informação já estiver no processo eletrônico (art. 1.003, § 6º). Não dependa disso.</p>
        <p class="dica">As datas desta aula consideram só os feriados citados. Em um caso real, confira também as suspensões do seu tribunal.</p>`,
      checar: { q: 'O mandado de citação cumprido foi juntado em uma sexta-feira útil. Qual é o primeiro dia contado, se não houver feriado?', alts: ['A própria sexta-feira', 'O sábado', 'A segunda-feira', 'A terça-feira'], c: 2, exp: 'A sexta é o dia do começo e fica de fora (art. 224). Sábado e domingo não são úteis (art. 219). O dia 1 é a segunda-feira.' },
      voz: { pergunta: 'Explique como se conta um prazo de 15 dias que começa em 10 de dezembro.', pontos: ['Disse que só contam dias úteis', 'Excluiu o dia do começo e incluiu o do vencimento', 'Explicou que o prazo para de 20/12 a 20/1', 'Disse que a contagem continua de onde parou, sem zerar', 'Lembrou de conferir feriados locais'] }
    },
    {
      id: 'eletronica', titulo: 'Quando a citação chega pela internet',
      html: `
        <p>Pela lei, a citação é feita <b>de preferência</b> por meio eletrônico ({{cpc 246|art. 246}}). O ambiente usado é o [[domicilio|Domicílio Judicial Eletrônico]], do CNJ. Empresas e entes públicos são obrigados a ter cadastro.</p>
        <table class="tab"><tr><th>Quem recebe</th><th>O que faz</th><th>Resultado</th></tr>
          <tr><td rowspan="2">Réu em geral</td><td>Confirma em até 3 dias úteis</td><td>O dia do começo é o <b>5º dia útil</b> seguinte à confirmação</td></tr>
          <tr><td>Não confirma</td><td>A citação é refeita por correio, oficial, cartório ou edital</td></tr>
          <tr><td>Pessoa jurídica de direito público</td><td>Não consulta em 10 dias <b>corridos</b></td><td>É considerada citada no fim desse prazo</td></tr></table>
        <p class="dica"><b>Ficar em silêncio custa caro.</b> Quem não confirma precisa justificar na primeira vez em que falar nos autos. Sem justa causa, a multa pode chegar a 5% do valor da causa (art. 246, §§ 1º-B e 1º-C).</p>`,
      jeitos: {
        simples: `<p>O processo manda uma mensagem oficial. Você tem 3 dias úteis para clicar em “recebi”.</p>
          <p><b>Clicou:</b> espere até o 5º dia útil. É ali que começa o prazo de defesa.<br><b>Não clicou:</b> não ganhou tempo. A citação vem por outro caminho, e você terá de explicar por que não confirmou.</p>`,
        comparacao: `<p>É uma encomenda com aviso de retirada. Se você confirma, o prazo corre com uma folga no início. Se ignora, o entregador volta por outro caminho e ainda pode haver multa.</p>
          <p>Para o poder público é diferente: passados os 10 dias, a encomenda é considerada entregue.</p>`,
        tecnica: `<ul><li>Termo inicial: quinto dia útil seguinte à confirmação, na forma prevista na mensagem ({{cpc 231|art. 231, IX}}, incluído pela Lei nº 14.195/2021).</li>
          <li>Falta de confirmação em 3 dias úteis: cita-se por correio, oficial, escrivão ou edital (art. 246, § 1º-A). Não há citação ficta do particular.</li>
          <li>Microempresa e empresa de pequeno porte ficam fora do cadastro obrigatório quando já têm endereço eletrônico na Redesim (art. 246, § 5º, e Resolução CNJ nº 455/2022, art. 17).</li>
          <li>Pessoa física pode aderir, se quiser (Resolução CNJ nº 455/2022, art. 16, § 2º).</li></ul>`,
        pratica: `<ol class="pap"><li>Pergunte ao cliente empresário se o cadastro no Domicílio Judicial Eletrônico está ativo e quem abre as mensagens.</li><li>Recebida a citação, anote a data e a hora da confirmação.</li><li>Conte 5 dias úteis. O quinto é o dia do começo.</li><li>Conte 15 dias úteis a partir do dia útil seguinte.</li><li>Anote um dia de margem (veja a aba Doutrina).</li><li>Se o prazo de confirmação passou, junte desde já a prova do motivo.</li></ol>`
      },
      lei: [['cpc', '246'], ['cpc', '231', ['caput']]],
      doutrina: `
        <h4>O 5º dia entra na conta?</h4>
        <p>A lei diz que o quinto dia útil é o “dia do começo”. Pelo art. 224, o dia do começo fica de fora, e o dia 1 é o sexto dia útil. Já a resolução do CNJ diz que o prazo “começa a correr no quinto dia útil”, e há quem possa ler isso como o primeiro dia contado.</p>
        <div class="duo"><div class="box"><h4>Excluindo o 5º dia</h4>Confirmação em 2/8/2027. Começo em 9/8. Fim em <b>30/8/2027</b>.</div>
        <div class="box"><h4>Contando o 5º dia</h4>Mesma confirmação. O dia 1 é 9/8. Fim em <b>27/8/2027</b>.</div></div>
        <p>A primeira leitura segue a letra do CPC. Não localizei decisão do STJ que resolva o ponto. Por isso, protocole até a data mais curta.</p>
        <h4>Vários réus citados por meio eletrônico</h4>
        <p>O § 1º do art. 231 manda usar a última data, mas fala só dos incisos I a VI. A citação eletrônica confirmada está no inciso IX. Uma leitura literal faz cada réu ter o seu próprio prazo. Enquanto não houver definição, conte o prazo de cada cliente sozinho.</p>
        <p class="fontes">Esta parte é análise do texto da lei e da ${linkFonte('cnj455')}. Não é posição de um autor.</p>`,
      juris: [['CNJ · Resolução 455/2022, art. 20, § 3º-A', 'Pessoa jurídica de direito público que não consulta a citação em 10 dias corridos é considerada citada no fim desse prazo. A esse período não se aplica a contagem em dias úteis.', ...FONTE_ADV.cnj455],
        ['CNJ · Resolução 455/2022, art. 20, § 3º-B', 'Consultada a citação dentro do prazo, o prazo de resposta começa a correr no quinto dia útil seguinte à confirmação.', ...FONTE_ADV.cnj455]],
      oficio: `
        <h4>Um serviço para oferecer ao cliente empresarial</h4>
        <p>Revise o cadastro da empresa no Domicílio Judicial Eletrônico, defina quem abre as mensagens e crie uma regra interna: toda citação chega ao jurídico no mesmo dia.</p>
        <h4>Erro comum</h4>
        <p>Pensar que todo aviso eletrônico é citação. O Domicílio serve para citação e para o que exige ciência pessoal. A intimação do advogado sai, em regra, no DJEN.</p>`,
      checar: { q: 'Uma empresa privada não confirmou a citação eletrônica em 3 dias úteis. O que acontece?', alts: ['É considerada citada, e o prazo corre', 'Torna-se revel', 'A citação é feita por outro meio, e ela terá de justificar a falta', 'O processo é extinto'], c: 2, exp: 'A citação passa a ser feita por correio, oficial, cartório ou edital (art. 246, § 1º-A). Na primeira manifestação, a empresa precisa apresentar justa causa, sob risco de multa (§§ 1º-B e 1º-C).' },
      voz: { pergunta: 'Explique a um empresário por que ele não deve ignorar a citação eletrônica.', pontos: ['Disse que o prazo para confirmar é de 3 dias úteis', 'Explicou que o prazo de defesa começa no 5º dia útil depois da confirmação', 'Disse que ignorar não evita a citação', 'Falou da multa de até 5% do valor da causa', 'Diferenciou a regra do poder público'] }
    },
    {
      id: 'dobro', titulo: 'Quem tem prazo em dobro',
      html: `
        <table class="tab"><tr><th>Quem</th><th>Prazo em dobro?</th><th>Base</th></tr>
          <tr><td>União, estados, DF, municípios, suas autarquias e fundações de direito público</td><td>Sim</td><td>{{cpc 183|art. 183}}</td></tr>
          <tr><td>Ministério Público</td><td>Sim</td><td>{{cpc 180|art. 180}}</td></tr>
          <tr><td>Defensoria Pública, escritório de prática jurídica de faculdade e entidade conveniada com a Defensoria</td><td>Sim</td><td>{{cpc 186|art. 186}}</td></tr>
          <tr><td>Réus com advogados de escritórios diferentes, em autos <b>físicos</b></td><td>Sim</td><td>{{cpc 229|art. 229}}</td></tr>
          <tr><td>Os mesmos réus, em autos <b>eletrônicos</b></td><td><b>Não</b></td><td>art. 229, § 2º</td></tr></table>
        <div class="box big">Contestação em dobro: <b>30 dias úteis</b>. Começo em 5/4/2027, fim em 18/5/2027.</div>
        <p class="dica"><b>Sem dobro:</b> quando a lei dá um prazo próprio para aquele ente, vale o prazo próprio. E no Juizado Especial da Fazenda Pública o ente público não tem prazo diferenciado (Lei nº 12.153/2009, art. 7º).</p>`,
      jeitos: {
        simples: `<p>Alguns têm o dobro do tempo porque cuidam de milhares de processos: o governo, o Ministério Público e a Defensoria.</p>
          <p>Dois réus com advogados diferentes também tinham, porque precisavam dividir o mesmo processo de papel. No processo eletrônico, todos leem ao mesmo tempo. Por isso o dobro acabou para eles.</p>`,
        comparacao: `<p>Dois alunos e um só livro: é justo dar mais tempo, porque um espera o outro terminar. Se cada um tem o livro no celular, a razão do tempo extra desaparece.</p>`,
        tecnica: `<ul><li>A dobra dos arts. 180, 183 e 186 vale para todas as manifestações, e o prazo conta da intimação <b>pessoal</b> (carga, remessa ou meio eletrônico).</li>
          <li>O art. 229 exige três condições: [[litisconsorcio|litisconsortes]], procuradores diferentes e escritórios distintos. Não depende de pedido.</li>
          <li>Se há só dois réus e apenas um contesta, a dobra acaba (art. 229, § 1º).</li>
          <li>O art. 183 fala em autarquias e fundações de direito público. Empresa pública e sociedade de economia mista não estão na lista.</li></ul>`,
        pratica: `<ol class="pap"><li>Identifique a natureza da parte: é ente público, autarquia ou empresa?</li><li>Veja se existe prazo próprio na lei. Se existir, use-o.</li><li>Confira se os autos são físicos ou eletrônicos.</li><li>Veja se o processo corre no Juizado.</li><li>Só depois multiplique por dois.</li><li>Na dúvida, protocole no prazo simples.</li></ol>`
      },
      lei: [['cpc', '183'], ['cpc', '180'], ['cpc', '186'], ['cpc', '229']],
      doutrina: `
        <h4>Por que a lei dobra o prazo</h4>
        <p>Para os entes públicos, o Ministério Público e a Defensoria, a justificativa é o volume de trabalho e a estrutura. Para os litisconsortes, é a dificuldade de acesso aos autos físicos. O STJ usou esse raciocínio: sem prazo comum a ser dividido, não há razão para a dobra.</p>
        <h4>Como ler a regra</h4>
        <p>Prazo em dobro é exceção e se interpreta de forma restrita. Se a situação não está na lei, conte o prazo simples.</p>
        <p class="fontes">O fundamento para os litisconsortes está no REsp 1.709.562 (aba Tribunais). O conselho de contar o prazo simples é de cautela, não citação de autor.</p>`,
      juris: [['STF · Súmula 641', 'Não se conta em dobro o prazo para recorrer quando só um dos litisconsortes perdeu.', ...FONTE_ADV.s641],
        ['STJ · REsp 1.709.562/RS', 'Terceira Turma, 16/10/2018, Min. Nancy Andrighi. A Súmula 641 continua valendo no CPC de 2015: mesmo em autos físicos, não há dobra para recorrer quando só um dos litisconsortes perdeu.', ...FONTE_ADV.info636]],
      oficio: `
        <h4>Contra o município</h4>
        <p>Ao calcular quando o processo anda, lembre que o ente público tem 30 dias úteis para contestar no rito comum. No Juizado da Fazenda Pública, não há dobra (${linkFonte('jefaz')}).</p>
        <h4>Erro comum</h4>
        <p>Assumir a defesa de um de dois réus em processo eletrônico e contar 30 dias porque “os advogados são diferentes”. O prazo é de 15 dias úteis.</p>`,
      checar: { q: 'Dois réus, com advogados de escritórios diferentes, em processo eletrônico. Qual é o prazo para contestar?', alts: ['15 dias úteis', '30 dias úteis', '15 dias corridos', '30 dias úteis, se pedirem ao juiz'], c: 0, exp: 'O art. 229 daria prazo em dobro, mas o § 2º afasta a regra nos autos eletrônicos. Ficam os 15 dias úteis.' },
      voz: { pergunta: 'Explique quem tem prazo em dobro e por que dois réus em processo eletrônico não têm.', pontos: ['Citou os entes públicos, o Ministério Público e a Defensoria', 'Disse que conta da intimação pessoal', 'Explicou a regra dos advogados de escritórios diferentes', 'Disse que ela não vale em autos eletrônicos', 'Lembrou da exceção do Juizado da Fazenda Pública'] }
    },
    {
      id: 'preliminares', titulo: 'Preliminares: o que vem antes do mérito',
      html: `
        <p>[[preliminar|Preliminar]] é a defesa contra o <b>processo</b>, não contra o direito do autor. A lista está no {{cpc 337|art. 337}} e se divide pelo efeito:</p>
        <div class="duo">
          <div class="box"><h4>Corrigem ou mudam o caminho</h4>Nulidade da citação, incompetência, valor da causa errado, conexão, defeito de representação, falta de caução, gratuidade indevida.</div>
          <div class="box"><h4>Podem encerrar o processo</h4>Inépcia da inicial, perempção, litispendência, coisa julgada, arbitragem, falta de legitimidade ou de interesse.</div>
        </div>
        <p>O juiz pode conhecer quase todas [[deoficio|de ofício]]. <b>Duas dependem do réu:</b> a incompetência relativa e a convenção de arbitragem (art. 337, § 5º). Se ele não alegar, perde.</p>
        <p class="dica"><b>Réu errado?</b> Quem alega que não é a parte certa deve indicar quem é, se souber. Se souber e não indicar, paga as despesas e indeniza o autor ({{cpc 339|art. 339}}).</p>`,
      jeitos: {
        simples: `<p>Antes de discutir quem tem razão, pergunte: o processo está em ordem? Está no lugar certo, contra a pessoa certa, e não é repetido?</p>
          <p>Se a resposta for “não”, isso vem primeiro na contestação. Às vezes o defeito se conserta, às vezes o processo acaba.</p>`,
        comparacao: `<p>Um jogo de futebol só começa depois da vistoria. Campo errado, time errado ou partida já disputada são problemas a resolver antes do apito.</p>
          <p>Algumas falhas se resolvem trocando o campo (incompetência). Outras cancelam o jogo (coisa julgada).</p>`,
        tecnica: `<ul><li><b>Dilatórias:</b> retardam ou redirecionam, sem extinguir. Exemplo: a incompetência leva à remessa dos autos ao juízo competente ({{cpc 64|art. 64, § 3º}}).</li>
          <li><b>Peremptórias:</b> levam à extinção sem resolução de mérito ({{cpc 485|art. 485}}, I, V, VI e VII). Algumas admitem correção antes disso.</li>
          <li>Incompetência relativa não alegada: a competência é <b>prorrogada</b> ({{cpc 65|art. 65}}).</li>
          <li>Ilegitimidade alegada: o autor tem 15 dias para trocar o réu, com reembolso de despesas e honorários de 3% a 5% ao advogado do réu excluído ({{cpc 338|art. 338}}).</li>
          <li>Alegada matéria do art. 337, o autor é ouvido em 15 dias ({{cpc 351|art. 351}}).</li>
          <li>Impedimento e suspeição não são preliminares: pedem petição específica, em 15 dias a contar do conhecimento do fato ({{cpc 146|art. 146}}).</li></ul>`,
        pratica: `<ol class="pap"><li><b>Citação:</b> foi válida? Veja quem recebeu e onde.</li><li><b>Lugar:</b> o foro está certo? Há cláusula de eleição?</li><li><b>Partes:</b> autor e réu são os certos? A representação está regular?</li><li><b>Repetição:</b> há outro processo igual, em curso ou já julgado?</li><li><b>Inicial:</b> tem pedido, causa de pedir e lógica? O valor da causa está certo?</li><li><b>Outros:</b> existe cláusula de arbitragem? A gratuidade foi bem concedida?</li></ol>`
      },
      lei: [['cpc', '337'], ['cpc', '338'], ['cpc', '339'], ['cpc', '340'], ['cpc', '64'], ['cpc', '65'], ['cpc', '63', ['caput', '§ 1º', '§ 4º']]],
      doutrina: `
        <h4>A lista é fechada?</h4>
        <p>Para Swarai Cervone de Oliveira, não. O réu pode alegar qualquer questão que, no caso concreto, impeça o exame do mérito.</p>
        <h4>Teoria da asserção</h4>
        <p>Legitimidade e interesse são examinados em abstrato, conforme o que a inicial <b>afirma</b>. Se for preciso aprofundar a prova para saber se o réu é o responsável, o tema deixa de ser condição da ação e passa a ser mérito. É a posição exposta no mesmo verbete.</p>
        <p>Na prática, muitas “ilegitimidades” são negadas com esse argumento. Por isso, repita a tese no mérito: “ainda que assim não se entenda, o réu não causou o dano”.</p>
        <h4>Mudança em relação ao CPC de 1973</h4>
        <p>Incompetência relativa, impugnação ao valor da causa e impugnação à gratuidade eram feitas em peças separadas. Hoje tudo entra como preliminar da contestação.</p>
        <p class="fontes">Fonte: ${linkFonte('contestacao')}.</p>`,
      oficio: `
        <h4>Nulidade de citação: não aposte tudo nela</h4>
        <p>Quando o réu comparece para alegar a nulidade, o prazo da contestação passa a correr dessa data. Se a alegação for rejeitada e ele não tiver contestado, será revel ({{cpc 239|art. 239, §§ 1º e 2º}}). Alegue a nulidade <b>e</b> conteste o mérito.</p>
        <h4>Foro de eleição</h4>
        <p>Desde a mudança do {{cpc 63|art. 63, § 1º}}, a cláusula só produz efeito se tiver ligação com o domicílio ou a residência de uma das partes ou com o local da obrigação. Confira isso antes de alegar incompetência com base nela.</p>
        <h4>Erro comum</h4>
        <p>Chamar de preliminar o que é mérito. Prescrição e pagamento, por exemplo, são defesas de mérito.</p>`,
      checar: { q: 'Qual destas matérias o juiz NÃO pode conhecer sem que o réu alegue?', alts: ['Coisa julgada', 'Incompetência absoluta', 'Convenção de arbitragem', 'Falta de legitimidade'], c: 2, exp: 'O art. 337, § 5º, traz duas exceções ao conhecimento de ofício: a convenção de arbitragem e a incompetência relativa.' },
      voz: { pergunta: 'Explique o que é uma preliminar e dê três exemplos.', pontos: ['Disse que é defesa contra o processo, e não contra o direito do autor', 'Disse que vem antes do mérito', 'Deu três exemplos do art. 337', 'Separou as que corrigem das que encerram o processo', 'Citou as duas que o juiz não conhece de ofício'] }
    },
    {
      id: 'merito', titulo: 'Mérito, impugnação dos fatos e reconvenção',
      html: `
        <p>No mérito, há duas formas de se defender:</p>
        <div class="duo"><div class="box"><h4>Direta</h4>Nega o fato ou as consequências dele: “não assinei”, “isso não gera multa”.</div>
        <div class="box"><h4>Indireta</h4>Aceita o fato, mas traz outro que impede, modifica ou extingue o direito: “assinei, mas já paguei”. Aqui a prova é do réu ({{cpc 373|art. 373, II}}).</div></div>
        <p><b>Responda fato por fato.</b> O que não for impugnado é presumido verdadeiro ({{cpc 341|art. 341}}). Negar tudo de forma genérica não serve.</p>
        <p>Quer também <b>pedir</b> algo contra o autor? Use a [[reconvencao|reconvenção]], dentro da própria contestação ({{cpc 343|art. 343}}). Ela precisa ter ligação com a ação ou com a defesa.</p>
        <p class="dica"><b>No Juizado Especial</b> não cabe reconvenção. O réu pode fazer um pedido a seu favor na contestação, fundado nos mesmos fatos (Lei nº 9.099/1995, art. 31).</p>`,
      jeitos: {
        simples: `<p>Leia cada frase do autor e responda: “é verdade”, “é mentira, e foi assim” ou “é verdade, mas aconteceu outra coisa depois”.</p>
          <p>O silêncio conta como “é verdade”. E, se o autor também lhe deve algo, aproveite a mesma peça para cobrar.</p>`,
        comparacao: `<p>A contestação é o escudo. A reconvenção é a espada. O escudo só impede o golpe do autor. Para atacar, é preciso a espada, e o CPC deixa levar as duas na mesma mão.</p>`,
        tecnica: `<ul><li>Impugnação específica: as exceções estão nos incisos do art. 341 (fato que não admite confissão, falta de instrumento da substância do ato, contradição com a defesa em conjunto).</li>
          <li>O ônus não se aplica ao defensor público, ao advogado dativo e ao [[curador|curador especial]] (art. 341, parágrafo único).</li>
          <li>Alegado fato impeditivo, modificativo ou extintivo, o autor é ouvido em 15 dias ({{cpc 350|art. 350}}).</li>
          <li>A reconvenção é ação autônoma: pode ser proposta sem contestação (art. 343, § 6º), contra o autor e terceiro (§ 3º), e sobrevive à desistência da ação (§ 2º). Gera honorários próprios ({{cpc 85|art. 85, § 1º}}).</li></ul>`,
        pratica: `<ol class="pap"><li>Faça uma tabela: fato da inicial, resposta, documento.</li><li>Responda a todas as linhas, inclusive às que parecem sem importância.</li><li>Separe a defesa indireta em tópico próprio, com a prova.</li><li>Se houver pedido contra o autor, abra o capítulo “Da reconvenção”.</li><li>Na reconvenção, escreva pedido certo, valor da causa e provas.</li><li>Verifique se há custas a recolher pela reconvenção no seu tribunal.</li></ol>`
      },
      lei: [['cpc', '341'], ['cpc', '343'], ['cpc', '350'], ['cpc', '373', ['caput']], ['clt', '847']],
      doutrina: `
        <h4>Ponto e questão</h4>
        <p>Swarai Cervone de Oliveira usa uma distinção útil. O que o autor alega é um <b>ponto</b>. Se o réu concorda ou se cala, o ponto fica incontroverso. Se o réu impugna, vira <b>questão</b>, e o juiz precisa decidir. A tarefa da contestação é transformar pontos em questões.</p>
        <p>No mesmo verbete, deixar de impugnar fatos é tratado como uma <b>revelia parcial</b>.</p>
        <h4>O que a contestação não faz</h4>
        <p>No trecho citado no mesmo verbete, Cândido Rangel Dinamarco explica que a contestação não amplia o objeto do processo, mas pode ampliar o que o juiz conhece, com fatos novos como pagamento, prescrição ou compensação. Pela contestação sozinha, o réu nunca recebe algo além da rejeição do pedido do autor.</p>
        <p class="fontes">Fonte: ${linkFonte('contestacao')}.</p>`,
      juris: [['STJ · REsp 1.940.016/PR', 'Terceira Turma, 22/6/2021, Min. Ricardo Villas Bôas Cueva. Chamar a reconvenção de “pedido contraposto” não impede o seu processamento, desde que a pretensão esteja bem delimitada na contestação.', ...FONTE_ADV.info702],
        ['FPPC · Enunciado 45', 'Orientação de processualistas, sem força de precedente: a reconvenção não precisa desse nome nem de capítulo próprio, mas o réu deve pedir, sem deixar dúvida, algo maior que a simples improcedência.', ...FONTE_ADV.info702]],
      oficio: `
        <h4>Nome certo, capítulo certo</h4>
        <p>O STJ aceita o erro de nome, mas não conte com isso. Escreva “Da reconvenção” e faça o pedido com clareza.</p>
        <h4>E na Justiça do Trabalho?</h4>
        <p>A defesa é apresentada em audiência, em até 20 minutos, ou por escrito no sistema eletrônico até a audiência ({{clt 847|CLT, art. 847}}). Não existe o prazo de 15 dias do CPC.</p>
        <h4>Erro comum</h4>
        <p>Escrever “impugna todos os fatos narrados”. Essa frase não cumpre o art. 341.</p>`,
      checar: { q: 'O réu diz: “realmente comprei, mas paguei em 10/3”. Que defesa é essa e de quem é a prova do pagamento?', alts: ['Direta; a prova é do autor', 'Indireta; a prova é do réu', 'Preliminar; a prova é do réu', 'Reconvenção; a prova é do autor'], c: 1, exp: 'O réu admite o fato e traz outro, que extingue o direito. É defesa de mérito indireta, e a prova do fato extintivo cabe ao réu (art. 373, II).' },
      voz: { pergunta: 'Explique a diferença entre contestar e reconvir, com um exemplo.', pontos: ['Disse que a contestação serve para resistir ao pedido', 'Disse que a reconvenção serve para pedir algo contra o autor', 'Explicou que as duas vão na mesma peça', 'Exigiu ligação com a ação ou com a defesa', 'Lembrou de responder fato por fato'] }
    },
    {
      id: 'revelia', titulo: 'E se o réu não contestar?',
      html: `
        <p>Quem não contesta no prazo é <b>[[revelia|revel]]</b>. A consequência principal é a presunção de que os <b>fatos</b> contados pelo autor são verdadeiros ({{cpc 344|art. 344}}).</p>
        <div class="duo"><div class="box no"><h4>O que a revelia não é</h4>Não é derrota automática. A presunção atinge os fatos, não o direito, e o juiz pode afastá-la conforme as provas.</div>
        <div class="box ok"><h4>O que o revel ainda pode fazer</h4>Entrar no processo a qualquer momento, no estado em que estiver, e produzir provas, se chegar a tempo ({{cpc 346|arts. 346}} e {{cpc 349|349}}).</div></div>
        <p>A presunção <b>não</b> se aplica em quatro casos ({{cpc 345|art. 345}}):</p>
        <ul class="lista nao"><li><b>Outro réu contestou</b></li><li><b>O direito é indisponível</b></li><li><b>Faltou documento indispensável à prova do ato</b></li><li><b>Os fatos são inverossímeis ou contrariam a prova dos autos</b></li></ul>`,
      jeitos: {
        simples: `<p>Se você não se defende, o juiz parte da ideia de que a história do autor é verdadeira. Mas ele ainda precisa ver se a história faz sentido e se a lei dá razão ao autor.</p>
          <p>E você pode chegar atrasado: entra no ponto em que o processo está e participa dali em diante.</p>`,
        comparacao: `<p>É como chegar à aula na metade. Ninguém volta a matéria por sua causa, mas você pode assistir ao resto e responder às perguntas que ainda serão feitas.</p>`,
        tecnica: `<ul><li>Revelia é um fato: a falta de contestação válida. Os efeitos são outra coisa e podem não ocorrer.</li>
          <li><b>Efeito material:</b> presunção relativa de veracidade dos fatos (art. 344).</li>
          <li><b>Efeito processual:</b> sem advogado nos autos, os prazos correm da publicação do ato no órgão oficial (art. 346).</li>
          <li>Com o efeito do art. 344 e sem pedido de prova do revel, cabe julgamento antecipado ({{cpc 355|art. 355, II}}).</li>
          <li>Réu preso revel, ou citado por edital ou com hora certa e revel: o juiz nomeia curador especial ({{cpc 72|art. 72, II}}).</li></ul>`,
        pratica: `<ol class="pap"><li>O cliente chegou com o prazo vencido? Confira primeiro se a <b>citação foi válida</b>.</li><li>Refaça a contagem do prazo, com feriados e vários réus.</li><li>Junte procuração logo, para passar a ser intimado.</li><li>Veja se cabe uma das exceções do art. 345.</li><li>Se a fase de provas não acabou, peça provas (art. 349).</li><li>Alegue as matérias que o juiz conhece de ofício.</li></ol>`
      },
      lei: [['cpc', '344'], ['cpc', '345'], ['cpc', '346'], ['cpc', '348'], ['cpc', '349'], ['cpc', '355']],
      doutrina: `
        <h4>Revelia e efeitos da revelia</h4>
        <p>Maria Lúcia Lins Conceição separa as duas coisas. Revelia é a situação de fato de não haver contestação, ou de ela não ser válida: fora do prazo, sem advogado ou genérica. Os efeitos decorrem dela, mas não são inevitáveis.</p>
        <h4>Outro réu contestou: basta isso?</h4>
        <p>Segundo o verbete, depende. Se a decisão tem de ser igual para todos, a defesa de um aproveita aos outros. Se não, só aproveita quanto aos <b>fatos comuns</b>.</p>
        <h4>Onde há divergência: Fazenda Pública</h4>
        <div class="duo"><div class="box"><h4>Regra</h4>Direitos da Fazenda são tratados como indisponíveis. A presunção não se aplica.</div>
        <div class="box"><h4>Ressalva</h4>Parte da jurisprudência aplica a presunção quando o interesse é só patrimonial. O verbete cita decisão do STJ sobre município em obrigação de direito privado.</div></div>
        <p class="fontes">Fonte: ${linkFonte('revelia')}.</p>`,
      juris: [['STF · Súmula 231', 'O revel, em processo cível, pode produzir provas, desde que compareça em tempo oportuno.', ...FONTE_ADV.s231],
        ['STJ · REsp 1.588.993', 'A presunção é relativa e pode ceder diante das provas. A revelia não leva, por si, à procedência do pedido. Relator: Min. Raul Araújo.', ...FONTE_ADV.stjRevelia],
        ['STJ · REsp 1.760.914', 'Terceira Turma. Réu revel, mesmo citado pessoalmente, precisa ser intimado por carta no cumprimento de sentença quando não tem advogado nos autos.', ...FONTE_ADV.stjRevelia],
        ['STJ · REsp 1.836.846', 'Terceira Turma. Em ação possessória com réu revel, o juiz não pode conceder de ofício indenização por benfeitorias que ninguém pediu.', ...FONTE_ADV.stjRevelia]],
      oficio: `
        <h4>Quando você está do lado do autor</h4>
        <p>Não relaxe porque o réu não contestou. Junte as provas do mesmo jeito e, se o juiz entender que a presunção não vale, especifique as que ainda quer produzir ({{cpc 348|art. 348}}).</p>
        <h4>Erro comum</h4>
        <p>Dizer ao cliente revel que “não há mais o que fazer”. Enquanto o processo corre, há o que fazer.</p>`,
      checar: { q: 'O réu foi revel. O juiz é obrigado a julgar procedente o pedido?', alts: ['Sim, sempre', 'Sim, se o valor for pequeno', 'Não: a presunção é relativa e só atinge os fatos', 'Não, porque a revelia anula o processo'], c: 2, exp: 'O juiz ainda examina as provas e o direito. O STJ entende que a presunção é relativa e que a revelia não leva, por si, à procedência (REsp 1.588.993).' },
      voz: { pergunta: 'O cliente perdeu o prazo da contestação. Explique a ele a situação e o que ainda dá para fazer.', pontos: ['Explicou que os fatos do autor passam a ser presumidos verdadeiros', 'Disse que a presunção é relativa', 'Disse que o revel pode entrar no processo a qualquer momento', 'Falou em produzir provas, se houver tempo', 'Lembrou de conferir se a citação foi válida'] }
    },
    {
      id: 'caso', titulo: 'Um caso completo para resolver',
      html: `
        <p>Leia o caso com calma. Tente responder no papel ou em voz alta <b>antes</b> de abrir as respostas, que estão logo abaixo, em “Aprofunde como advogado”.</p>
        <div class="box"><h4>A cobrança da Construtora Aroeira</h4>
        <p>A Construtora Aroeira cobra R$ 48.000 da Loja Ipê Ltda. e de Davi, o gerente que assinou o contrato em nome da loja. O processo é eletrônico e corre em vara cível de Campinas. O juiz não marcou audiência e mandou citar para contestar.</p>
        <p>O AR da loja foi juntado na segunda, <b>29/3/2027</b>. O de Davi, na segunda, <b>12/4/2027</b>. Cada um contratou um escritório.</p>
        <p>A loja tem recibos de R$ 20.000 já pagos e diz que parte do material veio com defeito, o que lhe causou prejuízo de R$ 10.000. O contrato, escrito, elege o foro de São Paulo, onde fica a sede da loja.</p></div>
        <p class="dica">Nomes e fatos inventados para o treino. Considere que o único feriado em dia de semana no período é 21/4.</p>`,
      jeitos: {
        simples: `<p>Responda quatro perguntas: até quando posso protocolar? O processo está no lugar certo e contra as pessoas certas? O que é verdade e o que não é? Meu cliente também tem algo a cobrar?</p>`,
        comparacao: `<p>Pense em um médico atendendo. Primeiro, vê a urgência (o prazo). Depois, os sinais vitais (o processo está regular?). Só então trata a doença (o mérito). Por fim, vê se há algo mais a cuidar (a reconvenção).</p>`,
        tecnica: `<p>A ordem de análise é: tempestividade, preliminares, mérito indireto, mérito direto, reconvenção e provas. Cada réu tem defesa própria, mas fatos comuns impugnados por um podem aproveitar ao outro ({{cpc 345|art. 345, I}}).</p>`,
        pratica: `<ol class="pap"><li>Calcule o prazo e escreva a conta.</li><li>Liste as preliminares de cada réu.</li><li>Separe os pagamentos comprovados.</li><li>Decida se a loja deve reconvir.</li><li>Liste as provas de cada afirmação.</li><li>Escreva os pedidos finais de cada réu.</li></ol>`
      },
      lei: [['cpc', '231', ['§ 1º']], ['cpc', '229'], ['cpc', '65'], ['cpc', '63', ['caput', '§ 1º']], ['cpc', '343', ['caput', '§ 1º', '§ 6º']]],
      caso: {
        texto: 'Responda cada pergunta antes de abrir a solução.',
        itens: [
          ['Até quando a loja pode contestar?', `<p>Até <b>terça-feira, 4/5/2027</b>. Com dois réus, o prazo dos dois começa na última juntada, 12/4 (art. 231, § 1º). O dia 1 é 13/4, e 21/4 não conta.</p><p>Quem contasse do AR da loja chegaria a 19/4. Protocolar até lá também é válido: a peça sai antes do fim do prazo.</p>`],
          ['Os réus têm prazo em dobro, já que os escritórios são diferentes?', '<p>Não. Os autos são eletrônicos (art. 229, § 2º).</p>'],
          ['A loja pode levar o processo para São Paulo?', '<p>Pode pedir. É incompetência <b>relativa</b>, que deve ser alegada em preliminar. Se ela se calar, a competência de Campinas se prorroga (art. 65), e o juiz não pode agir de ofício.</p><p>A cláusula é escrita e tem ligação com o domicílio de uma das partes, como exige o art. 63, § 1º. Confira também se ela menciona de forma expressa o negócio.</p>'],
          ['Qual é a primeira defesa de Davi?', '<p>Ilegitimidade passiva: ele assinou como representante, e quem contratou foi a loja (art. 337, XI). A devedora já está no processo, o que facilita a indicação do art. 339.</p><p>Por eventualidade, ele deve contestar também o mérito, porque o juiz pode entender que o tema depende de prova e rejeitar a preliminar.</p>'],
          ['Como a loja usa os recibos de R$ 20.000?', '<p>Como defesa de mérito indireta: pagamento parcial, fato que extingue parte do direito. A prova é dela (art. 373, II). Os recibos vão com a contestação, e a construtora será ouvida em 15 dias (art. 350).</p>'],
          ['E o prejuízo de R$ 10.000?', '<p>Para <b>receber</b> esse valor, a loja precisa da reconvenção, na própria contestação (art. 343). Há ligação com o mesmo contrato. Dizer apenas, na defesa, que o material tinha defeito serve para reduzir ou afastar a cobrança, não para condenar a construtora a pagar.</p>'],
          ['Se só Davi contestar, a loja perde tudo?', '<p>Não necessariamente. Se Davi impugnar fatos comuns, como a entrega do material, a presunção não se aplica a esses fatos (art. 345, I). Já os pagamentos da loja, que só ela pode provar, ficariam de fora. Ela ainda poderia entrar depois e produzir provas, se houvesse tempo (art. 349).</p>']
        ]
      },
      oficio: `
        <h4>Um só advogado para os dois réus?</h4>
        <p>Antes de aceitar, veja se os interesses colidem. Davi quer sair do processo dizendo que a devedora é a loja. A loja não tem interesse em reforçar essa tese. Em casos assim, defesas separadas protegem os dois clientes e o advogado.</p>
        <h4>Leve para o seu escritório</h4>
        <p>Guarde a ordem deste caso como lista de conferência: prazo, lugar, partes, fatos, pagamentos, pedido próprio e provas.</p>`,
      checar: { q: 'No caso, por que a loja não deve deixar a questão do foro para depois?', alts: ['Porque a incompetência relativa não alegada na contestação se prorroga', 'Porque o juiz a decidirá de ofício no saneamento', 'Porque só Davi pode alegá-la', 'Porque ela precisa de petição separada'], c: 0, exp: 'A incompetência pelo lugar é, em regra, relativa. Se o réu não a alega em preliminar da contestação, o juízo que era incompetente passa a ser competente (art. 65).' },
      voz: { pergunta: 'Explique como você montaria a defesa da Loja Ipê, do prazo aos pedidos.', pontos: ['Calculou o prazo a partir do último AR (12/4)', 'Disse que não há prazo em dobro', 'Alegou a incompetência relativa em preliminar', 'Usou os recibos como pagamento parcial', 'Propôs a reconvenção pelos R$ 10.000'] }
    }
  ],
  cartoes: [
    ['Qual é o prazo para contestar no procedimento comum?', '**15 dias úteis** (CPC, arts. 335 e 219).'],
    ['Citação pelo correio, sem audiência: qual é o dia do começo do prazo?', 'A data da **juntada do AR** aos autos (art. 231, I), e não a data em que a carta foi recebida.'],
    ['Há vários réus citados por correio ou oficial, sem audiência. Quando começa o prazo?', 'Para todos, na **última** das datas (art. 231, § 1º).'],
    ['O que acontece com o prazo entre 20/12 e 20/1?', 'Fica **suspenso** e depois continua de onde parou (art. 220).'],
    ['Decisão disponibilizada no diário eletrônico na quinta. Qual é o primeiro dia contado?', 'Publicação na sexta; dia 1 na **segunda**, se forem dias úteis (art. 224, §§ 2º e 3º).'],
    ['Citação eletrônica confirmada: quando é o dia do começo?', 'No **5º dia útil seguinte à confirmação** (art. 231, IX). Por cautela, use a contagem mais curta.'],
    ['A empresa não confirmou a citação eletrônica em 3 dias úteis. E agora?', 'A citação é feita **por outro meio**. Na primeira manifestação, ela precisa justificar, sob risco de multa de até 5% do valor da causa (art. 246).'],
    ['Réus com advogados de escritórios diferentes têm prazo em dobro?', 'Só em autos **físicos**. Em autos eletrônicos, não (art. 229, § 2º).'],
    ['Quais preliminares o juiz não pode conhecer de ofício?', '**Incompetência relativa** e **convenção de arbitragem** (art. 337, § 5º).'],
    ['O réu não alegou a incompetência relativa na contestação. O que acontece?', 'A competência se **prorroga**: o juízo passa a ser competente (art. 65).'],
    ['O que acontece com o fato que o réu não impugnou?', 'É **presumido verdadeiro**, salvo as exceções do art. 341.'],
    ['Defesa direta e defesa indireta de mérito: qual é a diferença?', 'A direta **nega** o fato ou seus efeitos. A indireta aceita o fato e traz **outro** que impede, modifica ou extingue o direito.'],
    ['É possível reconvir sem contestar?', '**Sim** (art. 343, § 6º). Mas os fatos da inicial ficam sem impugnação.'],
    ['Revelia significa derrota automática?', '**Não.** A presunção é relativa e só atinge os fatos. O revel pode intervir e produzir provas, se chegar a tempo (arts. 344 a 349; Súmula 231 do STF).']
  ],
  questoes: [
    { q: 'Em ação pelo procedimento comum, sem audiência de conciliação, o réu foi citado pelo correio. O prazo para contestar tem como dia do começo a data', alts: ['em que o réu assinou o aviso de recebimento.', 'da juntada aos autos do aviso de recebimento.', 'do despacho que ordenou a citação.', 'da postagem da carta de citação.', 'da distribuição da petição inicial.'], correta: 1,
      exp: ['Errada: a assinatura prova a entrega, mas o prazo parte da juntada.', 'Correta: é a regra do art. 231, I, aplicada por força do art. 335, III.', 'Errada: o despacho só manda citar. Ele não abre prazo para o réu.', 'Errada: a postagem não serve de termo inicial.', 'Errada: a distribuição marca a propositura da ação, não o prazo de defesa.'] },
    { q: 'O aviso de recebimento foi juntado em 10/12/2026, quinta-feira. O prazo de 15 dias úteis para contestar', alts: ['é interrompido em 20/12 e recomeça do zero em 21/1.', 'corre normalmente, porque o recesso só impede audiências.', 'fica suspenso de 20/12 a 20/1 e depois continua pelos dias que faltam.', 'vence no último dia útil antes do recesso.', 'só começa a ser contado em 1º de fevereiro.'], correta: 2,
      exp: ['Errada: suspender não é zerar. Os dias já contados são aproveitados.', 'Errada: o art. 220 suspende também o curso do prazo.', 'Correta: é o que determina o art. 220. Contam-se 6 dias em dezembro, e os outros 9 a partir de 21/1.', 'Errada: o prazo não é antecipado por causa do recesso.', 'Errada: a contagem começou em 11/12 e volta em 21/1, se for dia útil.'] },
    { q: 'Assinale a alternativa correta sobre a contagem dos prazos no CPC.', alts: ['Contam-se apenas os dias úteis em qualquer prazo, inclusive nos de prescrição.', 'O dia do começo é incluído, e o do vencimento, excluído.', 'O ato praticado antes do início do prazo é intempestivo.', 'Considera-se data da publicação o primeiro dia útil seguinte ao da disponibilização no Diário da Justiça eletrônico.', 'O ato eletrônico deve ser praticado até as 20 horas do último dia.'], correta: 3,
      exp: ['Errada: a regra dos dias úteis só vale para prazos processuais (art. 219, parágrafo único).', 'Errada: é o contrário (art. 224).', 'Errada: o ato antecipado é tempestivo (art. 218, § 4º).', 'Correta: é o texto do art. 224, § 2º.', 'Errada: o limite é a meia-noite do último dia (art. 213).'] },
    { q: 'Alfa e Beta são réus em processo eletrônico, com advogados de escritórios distintos. O prazo para contestar é de', alts: ['15 dias úteis para cada um, sem dobra.', '30 dias úteis, desde que requeiram ao juiz.', '30 dias úteis, de forma automática.', '15 dias corridos.', '30 dias úteis para quem for citado por último.'], correta: 0,
      exp: ['Correta: a dobra do art. 229 não se aplica aos autos eletrônicos (§ 2º).', 'Errada: a dobra nunca dependeu de pedido e, em autos eletrônicos, não existe.', 'Errada: isso valeria em autos físicos.', 'Errada: o prazo processual é contado em dias úteis.', 'Errada: não há essa diferença entre os réus.'] },
    { q: 'Na contestação, o réu deixou de alegar a incompetência relativa do juízo. Nesse caso,', alts: ['o juiz deverá declará-la de ofício até a sentença.', 'a alegação poderá ser feita em apelação.', 'o processo será extinto sem resolução do mérito.', 'o réu poderá opor exceção de incompetência em peça separada.', 'a competência será prorrogada.'], correta: 4,
      exp: ['Errada: a incompetência relativa não é conhecida de ofício (art. 337, § 5º).', 'Errada: houve preclusão.', 'Errada: mesmo quando acolhida, a incompetência leva à remessa dos autos, não à extinção.', 'Errada: a peça separada era do CPC de 1973. Hoje a alegação é preliminar da contestação (art. 64).', 'Correta: é o que diz o art. 65.'] },
    { q: 'O réu, ao alegar que não é parte legítima, sabe quem é o verdadeiro responsável, mas omite essa informação. A consequência prevista no CPC é', alts: ['a condenação criminal por falso testemunho.', 'a perda do direito de produzir provas.', 'o pagamento das despesas processuais e a indenização dos prejuízos causados ao autor pela omissão.', 'a revelia, com presunção de veracidade.', 'nenhuma, pois indicar é uma faculdade.'], correta: 2,
      exp: ['Errada: o réu não é testemunha, e o CPC não prevê isso.', 'Errada: não há essa sanção.', 'Correta: é o texto do art. 339.', 'Errada: houve contestação. A revelia não se aplica.', 'Errada: se tiver conhecimento, o réu deve indicar (art. 339).'] },
    { q: 'Sobre o ônus da impugnação específica, é correto afirmar que', alts: ['a negativa geral é suficiente para qualquer réu.', 'ele não se aplica ao curador especial, ao defensor público e ao advogado dativo.', 'a falta de impugnação torna verdadeiro também o direito alegado.', 'ele só existe nos Juizados Especiais.', 'o fato não impugnado sempre exige prova em audiência.'], correta: 1,
      exp: ['Errada: o réu deve se manifestar precisamente sobre os fatos (art. 341).', 'Correta: é a exceção do art. 341, parágrafo único.', 'Errada: a presunção recai sobre fatos, não sobre o direito.', 'Errada: a regra está no procedimento comum do CPC.', 'Errada: o fato não impugnado é presumido verdadeiro e, em regra, dispensa prova.'] },
    { q: 'A respeito da reconvenção no CPC, assinale a alternativa correta.', alts: ['Deve ser apresentada em autos separados.', 'Depende de prévia contestação.', 'Extingue-se se o autor desistir da ação.', 'Só pode ser proposta contra o autor, nunca contra terceiro.', 'É proposta na contestação e exige conexão com a ação principal ou com o fundamento da defesa.'], correta: 4,
      exp: ['Errada: ela vem na própria contestação (art. 343).', 'Errada: pode ser proposta sem contestação (art. 343, § 6º).', 'Errada: a desistência da ação não impede o prosseguimento da reconvenção (§ 2º).', 'Errada: pode alcançar o autor e terceiro (§ 3º).', 'Correta: é o caput do art. 343.'] },
    { q: 'Réu revel, sem advogado nos autos, comparece ao processo durante a fase de provas. Ele', alts: ['pode intervir, recebendo o processo no estado em que se encontra, e produzir provas.', 'tem direito à devolução do prazo para contestar.', 'só pode recorrer da sentença.', 'não pode mais participar, por preclusão total.', 'precisa da concordância do autor para intervir.'], correta: 0,
      exp: ['Correta: arts. 346, parágrafo único, e 349 do CPC, e Súmula 231 do STF.', 'Errada: o prazo perdido não é devolvido, salvo justa causa comprovada.', 'Errada: ele pode praticar os atos da fase em que o processo está.', 'Errada: a revelia não expulsa o réu do processo.', 'Errada: a lei não exige concordância.'] },
    { q: 'Pessoa jurídica de direito privado recebeu a citação por meio eletrônico e não confirmou o recebimento em três dias úteis. De acordo com o CPC,', alts: ['a citação é considerada feita no décimo dia corrido.', 'a ré é declarada revel.', 'o prazo de contestação começa no quinto dia útil.', 'a citação será feita por outro meio, e a falta de confirmação sem justa causa poderá gerar multa.', 'o processo fica suspenso até a confirmação.'], correta: 3,
      exp: ['Errada: essa é a regra do CNJ para pessoas jurídicas de direito público.', 'Errada: sem citação válida não há revelia.', 'Errada: o quinto dia útil conta da confirmação, que não houve.', 'Correta: art. 246, §§ 1º-A, 1º-B e 1º-C. A multa é de até 5% do valor da causa.', 'Errada: não há essa suspensão. Passa-se ao outro meio de citação.'] }
  ]
};

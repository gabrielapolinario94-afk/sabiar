/* ============================================================ CF ART. 92
   A estrutura de cada passo está explicada no início de crase.js. */
TOPICS.cf92 = {
  blocoId: 'b2',
  titulo: 'Art. 92 da CF: Órgãos do Poder Judiciário',
  bloco: 'Direito Constitucional',
  fonte: 'Edital 02/2026 · Bloco II · CF, art. 92 (texto conferido no Planalto em 20/12/2026)',
  passos: [
    { id: 'mapa', titulo: 'O mapa: quem integra o Judiciário', html: `
      <p>O art. 92 lista, em incisos, os <b>órgãos do Poder Judiciário</b>. O escrevente do TJSP trabalha no último deles.</p>
      <ol class="mapa">
        <li><span class="n">I</span>Supremo Tribunal Federal</li>
        <li class="novo"><span class="n">I-A</span>Conselho Nacional de Justiça</li>
        <li><span class="n">II</span>Superior Tribunal de Justiça</li>
        <li class="novo"><span class="n">II-A</span>Tribunal Superior do Trabalho</li>
        <li><span class="n">III</span>Tribunais Regionais Federais e Juízes Federais</li>
        <li><span class="n">IV</span>Tribunais e Juízes do Trabalho</li>
        <li><span class="n">V</span>Tribunais e Juízes Eleitorais</li>
        <li><span class="n">VI</span>Tribunais e Juízes Militares</li>
        <li class="voce"><span class="n">VII</span>Tribunais e Juízes dos Estados e do Distrito Federal e Territórios <em>← TJSP está aqui</em></li>
      </ol>
      <p class="dica">Os incisos <b>I-A</b> e <b>II-A</b> foram inseridos depois (o CNJ e o TST); fique atento a eles.</p>`,
      jeitos: {
        simples: `
          <p>O país tem três Poderes: um <b>faz</b> as leis (Legislativo), um <b>administra</b> (Executivo) e um <b>resolve conflitos</b> aplicando as leis (Judiciário).</p>
          <p>O art. 92 é a <b>lista de chamada</b> do Judiciário. Está na lista? Faz parte. Não está? Não faz, por mais que tenha “tribunal” ou “justiça” no nome.</p>`,
        comparacao: `
          <p>Pense em um <b>hospital</b>. O clínico geral atende a maioria (Justiça Estadual). Há especialistas para cada tipo de caso (Trabalho, Eleitoral, Militar, Federal). Acima deles ficam as juntas que revisam decisões (STJ, TST e outros), e o STF dá a palavra final sobre a Constituição.</p>
          <p>O CNJ é a <b>administração do hospital</b>: fiscaliza e organiza, mas não atende paciente.</p>`,
        tecnica: `
          <ul><li>O [[rol|rol]] está no [[caput|caput]] e nos [[inciso|incisos]] I a VII.</li>
          <li><b>I-A</b> (CNJ) foi incluído pela [[emenda|Emenda Constitucional]] nº 45/2004; <b>II-A</b> (TST), pela Emenda nº 92/2016. A letra evita renumerar os incisos seguintes.</li>
          <li><b>TSE</b> e <b>STM</b> não aparecem pelo nome no art. 92: estão dentro dos “Tribunais e Juízes Eleitorais” (V) e “Militares” (VI).</li>
          <li>“Tribunais <b>e Juízes</b>”: o juiz de primeira [[instancia|instância]] também é órgão do Poder Judiciário.</li></ul>`,
        pratica: `
          <p>Questão: <b>“É órgão do Poder Judiciário: o Tribunal de Contas do Estado.”</b> Certo ou errado?</p>
          <ol class="pap">
            <li>Ignore a palavra “Tribunal”: ela é a isca.</li>
            <li>Percorra o mapa: STF, CNJ, STJ, TST, Federal, Trabalho, Eleitoral, Militar, Estadual.</li>
            <li>Tribunal de Contas não aparece → <b>errado</b>.</li>
          </ol>` },
      checar: { q: 'O TSE (Tribunal Superior Eleitoral) é órgão do Judiciário?', alts: ['Não, porque o nome dele não aparece no art. 92.', 'Sim, dentro de “Tribunais e Juízes Eleitorais” (inciso V).', 'Sim, no inciso II, junto com o STJ.'], c: 1, exp: 'O art. 92 não escreve “TSE”, mas ele integra os Tribunais e Juízes Eleitorais.' },
      voz: { pergunta: 'Explique o que o art. 92 faz e cite os órgãos do Poder Judiciário.', pontos: ['O art. 92 lista os órgãos do Poder Judiciário.', 'Citei STF, CNJ, STJ e TST.', 'Citei as Justiças Federal, do Trabalho, Eleitoral, Militar e Estadual.', 'O TJSP está no inciso VII.', 'O CNJ (I-A) e o TST (II-A) foram incluídos depois, por emenda.'] } },

    { id: 'ordem', titulo: 'Como decorar a ordem', html: `
      <div class="seq">
        <span class="s a">STF</span><span class="s a">CNJ</span><span class="s a">STJ</span><span class="s a">TST</span>
        <span class="seta">→</span>
        <span class="s b">Federal</span><span class="s b">Trabalho</span><span class="s b">Eleitoral</span><span class="s b">Militar</span><span class="s c">Estadual</span>
      </div>
      <p>Primeiro os <b>quatro órgãos nacionais</b> (STF, CNJ, STJ, TST). Depois as <b>Justiças</b>: Federal, do Trabalho, Eleitoral, Militar e Estadual (inclui DF e Territórios).</p>
      <div class="duo">
        <div class="box"><h4>Os quatro primeiros</h4><p>“<b>Supremo Controla, Superior Trabalha</b>”</p><p class="mut">Supremo (STF) · Controla (CNJ) · Superior (STJ) · Trabalha (TST)</p></div>
        <div class="box"><h4>As cinco Justiças</h4><p>“<b>F</b>aça <b>T</b>udo <b>E</b>m <b>M</b>enos <b>E</b>tapas”</p><p class="mut">Federal · Trabalho · Eleitoral · Militar · Estadual</p></div>
      </div>
      <p class="dica">Diga as duas frases em voz alta três vezes hoje e uma vez amanhã. Repetir em dias diferentes fixa mais do que repetir tudo de uma vez.</p>`,
      jeitos: {
        simples: `
          <p>São <b>nove itens</b>: 4 + 5. Primeiro os quatro que cuidam do país inteiro; depois as cinco “famílias” de tribunais e juízes.</p>
          <p>Decore a frase de cada grupo, e não os nove nomes soltos.</p>`,
        comparacao: `
          <p>É como guardar um <b>número de telefone</b>: 4 dígitos, pausa, 5 dígitos. Em blocos, a memória aguenta; tudo corrido, ela se perde.</p>`,
        tecnica: `
          <p>São sete incisos numerados e dois acrescentados:</p>
          <table class="tab"><tr><th>Inciso</th><th>Órgão</th><th>Origem</th></tr>
            <tr><td>I, II</td><td>STF, STJ</td><td>texto de 1988</td></tr>
            <tr><td><b>I-A</b></td><td>CNJ</td><td>EC 45/2004</td></tr>
            <tr><td><b>II-A</b></td><td>TST</td><td>EC 92/2016</td></tr>
            <tr><td>III a VII</td><td>Federal, Trabalho, Eleitoral, Militar, Estadual</td><td>texto de 1988</td></tr></table>
          <p>O TST já existia antes de 2016: ele estava incluído em “Tribunais e Juízes do Trabalho”. A emenda apenas o citou em inciso próprio.</p>`,
        pratica: `
          <p>Reconstrua a lista sem olhar:</p>
          <ol class="pap">
            <li>Escreva “Supremo Controla, Superior Trabalha” → I STF, I-A CNJ, II STJ, II-A TST.</li>
            <li>Escreva F, T, E, M, E e numere a partir de <b>III</b>.</li>
            <li>Confira: III Federal, IV Trabalho, V Eleitoral, VI Militar, VII Estadual.</li>
            <li>O último (VII) é o seu futuro local de trabalho.</li>
          </ol>` },
      checar: { q: 'Seguindo “Faça Tudo Em Menos Etapas”, qual Justiça está no inciso V?', alts: ['Trabalho', 'Eleitoral', 'Militar'], c: 1, exp: 'III Federal, IV Trabalho, V Eleitoral, VI Militar, VII Estadual.' },
      voz: { pergunta: 'Diga, sem olhar, a ordem dos incisos do art. 92 e ensine o seu truque para lembrar.', pontos: ['I – STF e I-A – CNJ.', 'II – STJ e II-A – TST.', 'III – Federal e IV – Trabalho.', 'V – Eleitoral e VI – Militar.', 'VII – Estados, Distrito Federal e Territórios.', 'Expliquei uma frase ou truque de memorização.'] } },

    { id: 'sede', titulo: '§ 1º · Onde ficam (sede)', html: `
      <div class="box big">
        <p><b>STF, CNJ e Tribunais Superiores</b> têm sede na <b>Capital Federal</b>.</p>
      </div>
      <div class="duo">
        <div class="box ok"><h4>Têm sede em Brasília</h4><p>STF · CNJ · Tribunais Superiores</p></div>
        <div class="box no"><h4>Não é regra do § 1º</h4><p>TRFs · Tribunais de Justiça · TRTs</p></div>
      </div>
      <p class="dica">Pegadinha comum: afirmar que “todos os órgãos” ou os “Tribunais de Justiça” têm sede na Capital Federal.</p>`,
      jeitos: {
        simples: `
          <p><b>Sede</b> é o endereço principal. O § 1º só responde a uma pergunta: “<b>onde fica?</b>”.</p>
          <p>Para o STF, o CNJ e os Tribunais Superiores, a resposta é: em Brasília. Sobre os outros tribunais, o parágrafo não diz nada.</p>`,
        comparacao: `
          <p>Pense na <b>matriz de uma empresa</b> com filiais. O § 1º diz onde fica o prédio da matriz. Saber o endereço não diz, por si só, até onde a empresa atende. Isso é assunto do § 2º.</p>`,
        tecnica: `
          <ul><li><b>Capital Federal</b> é Brasília (CF, art. 18, § 1º).</li>
          <li><b>Tribunais Superiores</b> são quatro: <b>STJ, TST, TSE e STM</b>. O STF é citado à parte no texto; por isso a lei diz “o STF, o CNJ <i>e</i> os Tribunais Superiores”.</li>
          <li>O § 1º foi incluído pela EC 45/2004, a mesma que criou o CNJ.</li></ul>
          <p>Detalhe: um TRF até pode ficar em Brasília (o da 1ª Região fica), mas não <b>por causa</b> do § 1º.</p>`,
        pratica: `
          <p>Questão: <b>“Nos termos do art. 92, o CNJ e os Tribunais Regionais Federais têm sede na Capital Federal.”</b></p>
          <ol class="pap">
            <li>A palavra é “sede” → vá ao § 1º.</li>
            <li>Quem está lá? STF, <b>CNJ</b>, Tribunais Superiores.</li>
            <li>O CNJ está; os TRFs, não. Basta um erro → <b>afirmação errada</b>.</li>
          </ol>` },
      checar: { q: 'Quais são os Tribunais Superiores?', alts: ['STF, STJ, TST e CNJ', 'STJ, TST, TSE e STM', 'STJ, TRF, TJ e TRT'], c: 1, exp: 'STJ, TST, TSE e STM. O STF e o CNJ são citados separadamente no § 1º.' },
      voz: { pergunta: 'Explique o § 1º do art. 92: quem tem sede na Capital Federal?', pontos: ['Sede é o local onde o órgão fica.', 'STF, CNJ e Tribunais Superiores têm sede na Capital Federal.', 'Tribunais Superiores: STJ, TST, TSE e STM.', 'A regra não vale para TJs, TRFs e TRTs.'] } },

    { id: 'jurisdicao', titulo: '§ 2º · Onde atuam (jurisdição)', html: `
      <div class="box big">
        <p><b>STF e Tribunais Superiores</b> têm jurisdição em <b>todo o território nacional</b>.</p>
      </div>
      <div class="duo">
        <div class="box ok"><h4>Estão no § 2º</h4><p>STF · Tribunais Superiores</p></div>
        <div class="box no"><h4>NÃO estão no § 2º</h4><p><b>CNJ</b> (está só no § 1º, sede) · demais tribunais</p></div>
      </div>
      <p class="dica">A Vunesp cobra a literalidade: o CNJ aparece no § 1º, mas <b>não</b> no § 2º.</p>`,
      jeitos: {
        simples: `
          <p><b>Jurisdição</b> é o poder de <b>julgar</b>. O § 2º responde: “<b>até onde vale o que eles decidem?</b>”. Para o STF e os Tribunais Superiores, no Brasil inteiro.</p>
          <p>O CNJ não está aqui por um motivo simples: <b>ele não julga processos</b> das pessoas. Ele fiscaliza e organiza o Judiciário.</p>`,
        comparacao: `
          <p>No futebol, o <b>árbitro</b> decide o lance (jurisdição). A <b>comissão de arbitragem</b> avalia e pune o árbitro, mas não apita o jogo. O CNJ é a comissão.</p>
          <p>E cada árbitro tem seu campeonato: o TJSP “apita” em São Paulo; o STJ, no país todo.</p>`,
        tecnica: `
          <ul><li>[[jurisdicao|Jurisdição]] é o poder do Estado de aplicar o direito ao caso concreto e resolver o conflito de forma definitiva.</li>
          <li>O CNJ exerce controle <b>administrativo, financeiro e disciplinar</b> (CF, art. 103-B, § 4º). É órgão do Judiciário <b>sem função jurisdicional</b>.</li>
          <li>Não confunda com [[competencia|competência]]: ela é a fatia da jurisdição que cabe a cada órgão (por assunto, lugar, pessoa etc.).</li></ul>`,
        pratica: `
          <p>Compare os dois parágrafos como a banca compara:</p>
          <table class="tab"><tr><th></th><th>§ 1º · sede</th><th>§ 2º · jurisdição nacional</th></tr>
            <tr><td>STF</td><td>✔</td><td>✔</td></tr>
            <tr><td>Tribunais Superiores</td><td>✔</td><td>✔</td></tr>
            <tr><td><b>CNJ</b></td><td>✔</td><td><b>✘</b></td></tr></table>
          <ol class="pap">
            <li>Sublinhe no enunciado: “sede” ou “jurisdição”?</li>
            <li>Se for “jurisdição em todo o território nacional”, risque toda alternativa que tenha CNJ.</li>
          </ol>` },
      checar: { q: 'Por que o CNJ não está no § 2º?', alts: ['Porque não é órgão do Judiciário.', 'Porque fica fora de Brasília.', 'Porque tem função administrativa e disciplinar, e não de julgar processos.'], c: 2, exp: 'O CNJ é do Judiciário (I-A) e tem sede em Brasília (§ 1º), mas não exerce jurisdição.' },
      voz: { pergunta: 'Explique a diferença entre o § 1º e o § 2º e diga por que o CNJ só aparece em um deles.', pontos: ['§ 1º trata de sede (onde fica).', '§ 2º trata de jurisdição (onde vale o poder de julgar).', 'STF e Tribunais Superiores: jurisdição em todo o território nacional.', 'O CNJ está só no § 1º.', 'O motivo: o CNJ fiscaliza e administra, não julga processos.'] } },

    { id: 'fora', titulo: 'Quem NÃO é do Judiciário', html: `
      <p>A banca gosta de misturar ao rol órgãos que <b>trabalham perto</b> da Justiça, mas não fazem parte do Poder Judiciário:</p>
      <ul class="lista nao">
        <li><b>Ministério Público</b><span>promotores e procuradores: defendem a sociedade e as leis</span></li>
        <li><b>Defensoria Pública</b><span>defende quem não pode pagar advogado</span></li>
        <li><b>Advocacia Pública (AGU, Procuradorias)</b><span>defende a União, os Estados e outros entes</span></li>
        <li><b>Tribunais de Contas (TCU, TCE)</b><span>fiscalizam o dinheiro público e auxiliam o Legislativo</span></li>
        <li><b>CNMP</b><span>o conselho que fiscaliza o Ministério Público, não os juízes</span></li>
        <li><b>OAB</b><span>entidade que representa e fiscaliza a advocacia</span></li>
      </ul>
      <p class="dica">Dupla perigosa: <b>CNJ</b> (Judiciário ✔) e <b>CNMP</b> (Ministério Público ✘).</p>`,
      jeitos: {
        simples: `
          <p>Em um processo, cada um tem um papel: alguém <b>pede</b>, alguém <b>defende</b>, alguém <b>decide</b>. Só quem decide (o juiz, o tribunal) é do Judiciário. O CNJ também é, para fiscalizar.</p>`,
        comparacao: `
          <p>Em um jogo, o Ministério Público, a Defensoria e os advogados são <b>jogadores</b>; o juiz é o <b>árbitro</b>. Todos estão em campo e são indispensáveis, mas só o árbitro pertence à arbitragem.</p>
          <p>O Tribunal de Contas é o <b>auditor das contas do clube</b>: tem “tribunal” no nome, mas não apita jogo.</p>`,
        tecnica: `
          <ul><li>MP, Advocacia Pública, Advocacia e Defensoria são <b>funções essenciais à Justiça</b>: ficam em outro capítulo da Constituição (arts. 127 a 135).</li>
          <li>O TCU auxilia o Congresso Nacional no [[controleexterno|controle externo]] (CF, art. 71). Suas decisões são administrativas, não jurisdicionais.</li>
          <li>CNMP: art. 130-A. CNJ: arts. 92, I-A, e 103-B.</li></ul>
          <p>O edital cobra o art. 92. Use esses outros artigos como contexto para eliminar alternativas.</p>`,
        pratica: `
          <p>Qual alternativa traz <b>apenas</b> órgãos do Judiciário?<br>a) STF, TCU e STJ &nbsp; b) CNJ, Juízes Federais e TST &nbsp; c) STJ, CNMP e TST</p>
          <ol class="pap">
            <li>Não procure a certa: procure os <b>intrusos</b>.</li>
            <li>a) tem TCU ✘ &nbsp; c) tem CNMP ✘</li>
            <li>Sobrou b): CNJ (I-A), Juízes Federais (III), TST (II-A) ✔</li>
          </ol>` },
      checar: { q: 'Qual destes é órgão do Poder Judiciário?', alts: ['Conselho Nacional do Ministério Público', 'Tribunal de Contas da União', 'Tribunais e Juízes Militares'], c: 2, exp: 'Inciso VI do art. 92. O CNMP e o TCU estão fora do rol.' },
      voz: { pergunta: 'Explique quais instituições parecem ser do Judiciário, mas não são, e por quê.', pontos: ['Ministério Público e Defensoria Pública não são do Judiciário.', 'Tribunais de Contas não são, apesar do nome.', 'CNMP é diferente de CNJ: o CNJ é do Judiciário.', 'O critério é estar no rol do art. 92.'] } },

    { id: 'papel', titulo: 'O que cada órgão faz, em uma linha', html: `
      <p>A ordem fica mais fácil de lembrar quando cada sigla tem uma função:</p>
      <table class="tab">
        <tr><th>Órgão</th><th>Papel principal</th></tr>
        <tr><td><b>STF</b></td><td>guarda a Constituição</td></tr>
        <tr><td><b>CNJ</b></td><td>fiscaliza a administração do Judiciário e os deveres dos juízes</td></tr>
        <tr><td><b>STJ</b></td><td>uniformiza a interpretação das leis federais</td></tr>
        <tr><td><b>TST</b></td><td>última instância da Justiça do Trabalho</td></tr>
        <tr><td><b>Justiça Federal</b></td><td>em regra, causas que envolvem a União</td></tr>
        <tr><td><b>Justiça do Trabalho</b></td><td>conflitos das relações de trabalho</td></tr>
        <tr><td><b>Justiça Eleitoral</b></td><td>organiza as eleições e julga questões eleitorais</td></tr>
        <tr><td><b>Justiça Militar</b></td><td>crimes militares</td></tr>
        <tr><td><b>Justiça Estadual (TJSP)</b></td><td>o que não é das outras: família, contratos, a maioria dos crimes…</td></tr>
      </table>
      <p class="dica">Este passo é <b>contexto</b> para entender o rol. O que o edital cobra deste tópico é o texto do art. 92.</p>`,
      jeitos: {
        simples: `
          <p>A maioria dos casos do dia a dia (divórcio, batida de carro, furto, dívida) vai para a <b>Justiça Estadual</b>. As outras cuidam de assuntos específicos.</p>
          <p>Se a pessoa perde, pode recorrer ao tribunal. Em certas situações, o caso ainda chega ao STJ ou ao STF.</p>`,
        comparacao: `
          <p>Imagine um <b>prédio</b>. No térreo, os juízes ouvem as pessoas. No andar de cima, os tribunais (como o TJSP) revisam. Mais acima, os Tribunais Superiores cuidam para que a lei seja entendida do mesmo jeito em todo o país. Na cobertura, o STF protege a Constituição.</p>`,
        tecnica: `
          <ul><li>A Justiça Estadual tem [[residual|competência residual]]: julga o que a Constituição não entregou às demais.</li>
          <li><b>Justiça comum:</b> Federal e Estadual. <b>Justiça especializada:</b> do Trabalho, Eleitoral e Militar.</li>
          <li>O STF e o STJ ficam acima das Justiças comuns; o STF também pode rever decisões das especializadas quando há questão constitucional.</li></ul>`,
        pratica: `
          <p>Quem julga, em regra?</p>
          <ol class="pap">
            <li>Empregado cobra horas extras da empresa privada → <b>Justiça do Trabalho</b>.</li>
            <li>Casal discute a guarda dos filhos → <b>Justiça Estadual</b>.</li>
            <li>Cidadão processa a União → <b>Justiça Federal</b>.</li>
            <li>Candidato contesta o registro da candidatura → <b>Justiça Eleitoral</b>.</li>
          </ol>` },
      checar: { q: 'Uma ação de divórcio será julgada, em regra, por qual Justiça?', alts: ['Justiça Estadual', 'Justiça Federal', 'STJ'], c: 0, exp: 'Assuntos de família são da Justiça Estadual, que julga o que não cabe às demais.' },
      voz: { pergunta: 'Explique, com exemplos do dia a dia, o que faz cada ramo da Justiça.', pontos: ['STF: guarda a Constituição.', 'STJ: uniformiza a interpretação da lei federal.', 'CNJ: fiscaliza, não julga processos.', 'Trabalho, Eleitoral e Militar: assuntos especializados.', 'Estadual: cuida do que não é das outras (competência residual).'] } },

    { id: 'resumo', titulo: 'Resumo e leitura do texto', html: `
      <ul class="lista sim">
        <li><b>Caput</b><span>lista os órgãos do Judiciário</span></li>
        <li><b>Incisos I a VII</b><span>com I-A (CNJ) e II-A (TST)</span></li>
        <li><b>§ 1º</b><span>sede na Capital Federal: STF, CNJ e Tribunais Superiores</span></li>
        <li><b>§ 2º</b><span>jurisdição nacional: STF e Tribunais Superiores</span></li>
      </ul>
      <div class="lei"><h4>A lei, palavra por palavra</h4>
        <p><b>Art. 92.</b> São órgãos do Poder Judiciário:</p>
        <p>I – o Supremo Tribunal Federal;<br>I-A – o Conselho Nacional de Justiça;<br>II – o Superior Tribunal de Justiça;<br>II-A – o Tribunal Superior do Trabalho;<br>III – os Tribunais Regionais Federais e Juízes Federais;<br>IV – os Tribunais e Juízes do Trabalho;<br>V – os Tribunais e Juízes Eleitorais;<br>VI – os Tribunais e Juízes Militares;<br>VII – os Tribunais e Juízes dos Estados e do Distrito Federal e Territórios.</p>
        <p>§ 1º O Supremo Tribunal Federal, o Conselho Nacional de Justiça e os Tribunais Superiores têm <mark>sede</mark> na Capital Federal.</p>
        <p>§ 2º O Supremo Tribunal Federal e os Tribunais Superiores têm <mark>jurisdição</mark> em todo o território nacional.</p>
      </div>
      <p class="dica">A prova cobra a <b>lei seca</b>, ou seja, o texto como está escrito. Leia devagar e repare no que muda entre o § 1º e o § 2º.</p>`,
      jeitos: {
        simples: `
          <p>O artigo inteiro cabe em três perguntas: <b>Quem?</b> (incisos) <b>Onde fica?</b> (§ 1º) <b>Até onde julga?</b> (§ 2º).</p>`,
        comparacao: `
          <p>É como uma <b>ficha de contatos</b>: nome (incisos), endereço (§ 1º) e área de atendimento (§ 2º). O CNJ tem nome e endereço, mas não tem área de atendimento.</p>`,
        tecnica: `
          <p>Como ler um artigo de lei:</p>
          <ul><li>[[caput|Caput]]: a “cabeça”, o texto principal.</li>
          <li>[[inciso|Incisos]] (I, II, III…): itens de uma lista.</li>
          <li>[[paragrafo|Parágrafos]] (§): complementos ou exceções ao caput.</li>
          <li>Alíneas (a, b, c…): divisões dos incisos. O art. 92 não tem alíneas.</li></ul>`,
        pratica: `
          <p>Três leituras que rendem mais do que dez iguais:</p>
          <ol class="pap">
            <li><b>Leia</b> o texto em voz alta, uma vez.</li>
            <li><b>Cubra</b> a tela e diga o que lembra.</li>
            <li><b>Compare</b> e marque só o que esqueceu. Grave a explicação para conferir.</li>
          </ol>` },
      checar: { q: 'Qual pergunta o § 2º responde?', alts: ['Quem integra o Judiciário?', 'Onde ficam os tribunais?', 'Até onde vale o poder de julgar?'], c: 2, exp: 'Incisos: quem. § 1º: onde fica (sede). § 2º: até onde julga (jurisdição).' },
      voz: { pergunta: 'Dê uma miniaula de 2 minutos sobre o art. 92 inteiro.', pontos: ['O caput apresenta o rol de órgãos.', 'Citei os nove itens, na ordem.', '§ 1º: sede na Capital Federal (STF, CNJ, Tribunais Superiores).', '§ 2º: jurisdição nacional (STF e Tribunais Superiores).', 'Alertei para a pegadinha do CNJ.', 'Alertei para os intrusos (MP, Defensoria, TCU).'] } }
  ],
  // Cartões e questões: acrescente sempre no FIM da lista. O progresso salvo usa a posição de cada item.
  cartoes: [
    ['Qual é a ordem dos incisos do art. 92 da CF?', 'I STF · I-A CNJ · II STJ · II-A TST · III TRFs e Juízes Federais · IV Trabalho · V Eleitorais · VI Militares · VII Estados, DF e Territórios.'],
    ['Em qual inciso do art. 92 está o TJSP?', 'Inciso VII: Tribunais e Juízes dos Estados e do Distrito Federal e Territórios.'],
    ['O que diz o § 1º do art. 92?', 'O STF, o CNJ e os Tribunais Superiores têm sede na Capital Federal.'],
    ['O que diz o § 2º do art. 92?', 'O STF e os Tribunais Superiores têm jurisdição em todo o território nacional.'],
    ['O CNJ está no § 2º do art. 92?', 'Não. O CNJ aparece no § 1º (sede), mas não no § 2º (jurisdição em todo o território nacional).'],
    ['Quais incisos foram inseridos depois no art. 92?', 'I-A (Conselho Nacional de Justiça) e II-A (Tribunal Superior do Trabalho).'],
    ['Frase para lembrar STF, CNJ, STJ e TST', '“Supremo Controla, Superior Trabalha”: Supremo (STF), Controla (CNJ), Superior (STJ), Trabalha (TST).'],
    ['Frase para lembrar a ordem das cinco Justiças (incisos III a VII)', '“Faça Tudo Em Menos Etapas”: Federal, Trabalho, Eleitoral, Militar, Estadual.'],
    ['Quais são os Tribunais Superiores?', 'STJ, TST, TSE e STM.'],
    ['Ministério Público, Defensoria e TCU são órgãos do Judiciário?', 'Não. Nenhum deles está no rol do art. 92.'],
    ['Sede × jurisdição', 'Sede é onde o órgão fica (§ 1º). Jurisdição é o poder de julgar e até onde ele vale (§ 2º).']
  ],
  questoes: [
    { q: 'De acordo com o art. 92 da Constituição Federal, é órgão do Poder Judiciário:',
      alts: ['o Tribunal de Contas da União.', 'a Defensoria Pública.', 'o Conselho Nacional de Justiça.', 'o Conselho Nacional do Ministério Público.', 'a Advocacia-Geral da União.'],
      correta: 2,
      exp: ['Errada. O TCU tem “tribunal” no nome, mas não é do Judiciário: ele fiscaliza o dinheiro público e auxilia o Congresso Nacional (CF, art. 71). Não está na lista do art. 92.', 'Errada. A Defensoria Pública defende quem não pode pagar advogado. É função essencial à Justiça (CF, art. 134): trabalha junto do Judiciário, mas não faz parte dele.', 'Correta. O CNJ está no inciso I-A do art. 92, incluído pela Emenda 45/2004. Ele não julga processos das pessoas; fiscaliza a administração dos tribunais e a conduta dos juízes. Mesmo assim é órgão do Judiciário, porque está na lista. Esse é o critério: está no art. 92, faz parte.', 'Errada. O CNMP tem nome parecido com o do CNJ, mas fiscaliza o Ministério Público (CF, art. 130-A). Dica: se tem “MP” na sigla, é do Ministério Público.', 'Errada. A AGU defende a União em processos e lhe dá orientação jurídica (CF, art. 131). É advocacia pública, e não órgão que julga.'] },
    { q: 'Nos termos do art. 92 da Constituição Federal, têm sede na Capital Federal:',
      alts: ['apenas o Supremo Tribunal Federal e o Superior Tribunal de Justiça.', 'o Supremo Tribunal Federal, o Conselho Nacional de Justiça e os Tribunais Superiores.', 'o Supremo Tribunal Federal e os Tribunais Regionais Federais.', 'todos os órgãos do Poder Judiciário.', 'o Supremo Tribunal Federal, o Superior Tribunal de Justiça e os Tribunais de Justiça dos Estados.'],
      correta: 1,
      exp: ['Errada. Faltaram o CNJ e os outros Tribunais Superiores: TST, TSE e STM. A palavra “apenas” deixa a alternativa errada.', 'Correta. É o texto do art. 92, § 1º: STF, CNJ e Tribunais Superiores têm sede na Capital Federal, Brasília. Sede é o endereço do órgão. Os Tribunais Superiores são quatro: STJ, TST, TSE e STM.', 'Errada. Os TRFs não estão no § 1º: eles ficam espalhados pelo país, como o da 3ª Região, em São Paulo. E faltaram o CNJ e os Tribunais Superiores.', 'Errada. O TJSP, por exemplo, é órgão do Judiciário e fica em São Paulo. O § 1º cita só STF, CNJ e Tribunais Superiores. Desconfie da palavra “todos”.', 'Errada. Os Tribunais de Justiça ficam em cada Estado, e não em Brasília. E faltaram o CNJ e os demais Tribunais Superiores.'] },
    { q: 'Segundo o art. 92 da Constituição Federal, têm jurisdição em todo o território nacional:',
      alts: ['somente o Supremo Tribunal Federal.', 'o Supremo Tribunal Federal e os Tribunais Superiores.', 'o Supremo Tribunal Federal, o Conselho Nacional de Justiça e os Tribunais Superiores.', 'os Tribunais Regionais Federais e o Superior Tribunal de Justiça.', 'todos os tribunais previstos no artigo.'],
      correta: 1,
      exp: ['Errada. Os Tribunais Superiores (STJ, TST, TSE e STM) também julgam casos do país inteiro. A palavra “somente” deixa a alternativa errada.', 'Correta. É o texto do art. 92, § 2º: STF e Tribunais Superiores têm jurisdição em todo o território nacional. Jurisdição é o poder de julgar; “em todo o território nacional” quer dizer que a decisão deles alcança o Brasil inteiro.', 'Errada. É a pegadinha preferida: o CNJ está no § 1º (sede), mas não no § 2º (jurisdição). O motivo é que ele não julga processos: fiscaliza e administra. Se a pergunta fala em jurisdição, risque a alternativa com CNJ.', 'Errada. Cada TRF julga só na sua região, que reúne alguns Estados. E faltaram o STF e os outros Tribunais Superiores.', 'Errada. A maioria dos tribunais atua em uma parte do país. O TJSP, por exemplo, só julga causas do Estado de São Paulo.'] },
    { q: 'O Tribunal de Justiça do Estado de São Paulo integra, no art. 92 da Constituição Federal, a categoria de órgãos do Poder Judiciário denominada:',
      alts: ['Tribunais Regionais Federais e Juízes Federais.', 'Tribunais e Juízes do Trabalho.', 'Tribunais e Juízes dos Estados e do Distrito Federal e Territórios.', 'Tribunais Superiores.', 'Tribunais e Juízes Militares.'],
      correta: 2,
      exp: ['Errada. Esse é o inciso III, da Justiça Federal, que em regra julga causas que envolvem a União.', 'Errada. Esse é o inciso IV, da Justiça do Trabalho, que julga conflitos entre empregado e empregador.', 'Correta. O TJSP é tribunal de um Estado, então está no inciso VII, o último da lista. A Justiça Estadual cuida do que não é das outras: família, contratos e a maioria dos crimes. É onde o escrevente vai trabalhar.', 'Errada. Tribunais Superiores são STJ, TST, TSE e STM, que atuam no país inteiro. O TJSP atua só em São Paulo. “Tribunal de Justiça” não é o mesmo que “Superior Tribunal de Justiça”.', 'Errada. Esse é o inciso VI, da Justiça Militar, que julga crimes militares.'] },
    { q: 'Assinale a alternativa que apresenta apenas órgãos do Poder Judiciário previstos no art. 92 da Constituição Federal.',
      alts: ['Supremo Tribunal Federal, Superior Tribunal de Justiça, Tribunais e Juízes Eleitorais e Tribunal de Contas da União.', 'Supremo Tribunal Federal, Conselho Nacional de Justiça, Tribunal Superior do Trabalho e Tribunais e Juízes Militares.', 'Superior Tribunal de Justiça, Conselho Nacional de Justiça e Ministério Público.', 'Tribunal Superior do Trabalho, Defensoria Pública e Tribunais Regionais Federais.', 'Supremo Tribunal Federal, Conselho Nacional do Ministério Público e Tribunal Superior do Trabalho.'],
      correta: 1,
      exp: ['Errada. O intruso é o Tribunal de Contas da União, que auxilia o Congresso e não está no art. 92. Os outros três estão na lista, mas basta um intruso para a alternativa cair.', 'Correta. Todos estão na lista: STF (I), CNJ (I-A), TST (II-A) e Tribunais e Juízes Militares (VI). Neste tipo de questão, o caminho mais rápido é procurar o intruso em cada alternativa; a que não tiver nenhum é a resposta.', 'Errada. O intruso é o Ministério Público, que é função essencial à Justiça (CF, art. 127), e não órgão do Judiciário. O promotor pede; quem decide é o juiz.', 'Errada. A intrusa é a Defensoria Pública, que defende quem não pode pagar advogado e não está no art. 92.', 'Errada. O intruso é o Conselho Nacional do Ministério Público (CNMP). Não o confunda com o Conselho Nacional de Justiça (CNJ), que está na lista.'] },
    { q: 'Quanto ao Conselho Nacional de Justiça, é correto afirmar, nos termos do art. 92 da Constituição Federal, que:',
      alts: ['é órgão do Poder Judiciário e tem sede na Capital Federal, mas não é citado entre os que têm jurisdição em todo o território nacional.', 'não é órgão do Poder Judiciário, por exercer função administrativa.', 'é órgão do Poder Judiciário e, por previsão expressa, tem jurisdição em todo o território nacional.', 'é um dos Tribunais Superiores.', 'tem sede na capital de cada Estado.'],
      correta: 0,
      exp: ['Correta. Confira em três passos: 1º) é do Judiciário? Sim, inciso I-A. 2º) tem sede na Capital Federal? Sim, § 1º. 3º) está no § 2º, da jurisdição nacional? Não, o § 2º cita só o STF e os Tribunais Superiores. O CNJ fiscaliza e administra, mas não julga processos.', 'Errada. A função do CNJ é mesmo administrativa, mas isso não o tira do Judiciário: ele está na lista do art. 92, no inciso I-A. A alternativa mistura uma verdade com uma conclusão falsa.', 'Errada. Não existe essa previsão: o § 2º, que trata da jurisdição nacional, não cita o CNJ.', 'Errada. Os Tribunais Superiores são STJ, TST, TSE e STM. O § 1º cita o CNJ separadamente deles, o que mostra que são coisas diferentes.', 'Errada. Há um só CNJ, com sede na Capital Federal (§ 1º). Quem existe em cada Estado é o Tribunal de Justiça.'] },
    { q: 'Assinale a alternativa que NÃO corresponde a órgão do Poder Judiciário previsto no art. 92 da Constituição Federal.',
      alts: ['Tribunais e Juízes Militares.', 'Tribunais e Juízes Eleitorais.', 'Juízes Federais.', 'Tribunal de Contas do Estado.', 'Tribunal Superior do Trabalho.'],
      correta: 3,
      exp: ['Errada como resposta, porque os Tribunais e Juízes Militares são órgãos do Judiciário: inciso VI.', 'Errada como resposta, porque os Tribunais e Juízes Eleitorais são órgãos do Judiciário: inciso V. O TSE está incluído aí.', 'Errada como resposta, porque os Juízes Federais são órgãos do Judiciário: inciso III. Repare que o próprio juiz, e não só o tribunal, é chamado de órgão.', 'Correta. A questão pede o que não é do Judiciário. O Tribunal de Contas do Estado fiscaliza os gastos públicos e auxilia o Legislativo estadual. A palavra “tribunal” é a isca: o que importa é estar ou não na lista do art. 92, e ele não está.', 'Errada como resposta, porque o TST é órgão do Judiciário: inciso II-A, incluído pela Emenda 92/2016.'] },
    { q: 'Considere as afirmações, com base no art. 92 da Constituição Federal: I. Os Tribunais e Juízes Militares são órgãos do Poder Judiciário. II. Todos os órgãos do Poder Judiciário têm sede na Capital Federal. III. O Supremo Tribunal Federal e os Tribunais Superiores têm jurisdição em todo o território nacional. Está correto o que se afirma em:',
      alts: ['I, apenas.', 'II, apenas.', 'I e II, apenas.', 'I e III, apenas.', 'I, II e III.'],
      correta: 3,
      exp: ['Errada. A I está certa, mas não sozinha: a III também está, pois repete o § 2º.', 'Errada. A II é falsa. Só STF, CNJ e Tribunais Superiores têm sede na Capital Federal por força do § 1º. O TJSP, por exemplo, fica em São Paulo.', 'Errada. A I está certa, mas a II é falsa por causa da palavra “todos”.', 'Correta. Julgue uma de cada vez. I: verdadeira, inciso VI. II: falsa, porque o § 1º fala só em STF, CNJ e Tribunais Superiores, e não em todos os órgãos. III: verdadeira, é o texto do § 2º. Truque: achando que a II é falsa, você já elimina todas as alternativas que têm II.', 'Errada. Para ser esta, a II teria de ser verdadeira, e ela generaliza com “todos os órgãos”.'] },
    { q: 'No art. 92 da Constituição Federal, o Tribunal Superior do Trabalho:',
      alts: ['está previsto em inciso próprio (II-A), separado dos Tribunais e Juízes do Trabalho (IV).', 'está previsto no mesmo inciso do Superior Tribunal de Justiça.', 'aparece apenas no § 1º, fora da lista de incisos.', 'não é citado, por ser vinculado ao Poder Executivo.', 'é citado como órgão auxiliar do Supremo Tribunal Federal.'],
      correta: 0,
      exp: ['Correta. O TST tem inciso só para ele, o II-A, incluído pela Emenda 92/2016. Os demais tribunais e os juízes do trabalho ficam no inciso IV. O TST já existia antes; a emenda só passou a citá-lo pelo nome na lista.', 'Errada. O STJ está no inciso II, e o TST, no II-A. São vizinhos, mas são incisos diferentes.', 'Errada. O TST está na lista de incisos, no II-A. O § 1º nem o cita pelo nome: fala em “Tribunais Superiores”, grupo do qual ele faz parte.', 'Errada. O TST é órgão do Judiciário e é citado expressamente. Não tem vínculo com o Executivo; não o confunda com o Ministério do Trabalho, que é do Executivo.', 'Errada. O art. 92 não fala em órgão auxiliar. O TST é a última instância da Justiça do Trabalho, com função própria de julgar.'] }
  ]
};

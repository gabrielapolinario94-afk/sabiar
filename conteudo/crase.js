/* ============================================================ CRASE
   Cada passo tem:
     id      → identificador fixo (as gravações de voz usam este id; não troque depois de publicado)
     html    → resumo visual
     jeitos  → quatro formas de explicar a mesma coisa: simples, comparacao, tecnica, pratica
     checar  → pergunta rápida (c = índice da alternativa certa)
     voz     → missão de gravação e os pontos que a explicação deveria ter
   Termos técnicos: escreva [[chave|texto]] e o significado sai do GLOSSARIO. */
TOPICS.crase = {
  blocoId: 'b1',
  titulo: 'Crase',
  bloco: 'Língua Portuguesa',
  fonte: 'Edital 02/2026 · Bloco I · gramática (crase)',
  passos: [
    { id: 'oque', titulo: 'O que é crase, de verdade?', html: `
      <p>Crase <b>não é o acento</b>: é a <b>fusão de duas letras “a”</b>. O sinal grave (<b>à</b>) só avisa que a fusão aconteceu.</p>
      <div class="eq"><span class="chip c1">a<small>preposição</small></span><span class="op">+</span><span class="chip c2">a<small>artigo (ou pronome)</small></span><span class="op">=</span><span class="chip c3">à<small>crase</small></span></div>
      <div class="ex ok">Vou <b>à</b> escola. <small>→ vou <b>a</b> + <b>a</b> escola</small></div>
      <p class="dica">Ou seja: só existe crase se <b>algo pede “a”</b> (preposição) e <b>a palavra seguinte aceita “a”</b> (artigo feminino).</p>`,
      jeitos: {
        simples: `
          <p>Às vezes a frase precisa de <b>dois “a” seguidos</b>: “Vou <b>a a</b> escola”. Como ninguém fala assim, juntamos os dois em um só e colocamos um sinal em cima para avisar: <i>aqui tem dois</i>.</p>
          <p>Se a frase só precisa de <b>um</b> “a”, não há o que juntar. Logo, não há crase.</p>`,
        comparacao: `
          <p>Pense em <b>duas gotas d’água</b> que se encostam e viram uma gota só. O acento é a etiqueta que diz: “esta gota, na verdade, são duas”.</p>
          <p>Colocar crase onde só existe um “a” é colar a etiqueta em uma gota comum.</p>`,
        tecnica: `
          <p>Crase é a <b>contração</b> da [[preposicao|preposição]] “a” com outro “a”, que pode ser:</p>
          <ul><li>o [[artigo|artigo definido]] feminino <b>a / as</b>: a + a ordem = <b>à</b> ordem;</li>
          <li>o “a” inicial de <b>aquele, aquela, aquilo</b>: a + aquele = <b>àquele</b>;</li>
          <li>o pronome <b>a / as</b> com sentido de “aquela(s)”: semelhante <b>à</b> que vi.</li></ul>
          <p>A preposição é exigida pelo [[regente|termo regente]] (o verbo ou nome que “pede” o “a”). O artigo vem do [[regido|termo regido]] (a palavra seguinte). O sinal (<b>&#96;</b>) chama-se <b>acento grave</b>; <i>crase</i> é o nome da fusão.</p>`,
        pratica: `
          <p>Frase: <b>“O servidor obedeceu ___ ordem.”</b></p>
          <ol class="pap">
            <li><b>O verbo pede “a”?</b> Quem obedece, obedece <b>a</b> alguém ou <b>a</b> algo. Sim.</li>
            <li><b>A palavra seguinte aceita “a”?</b> “<b>A</b> ordem foi dada.” Sim.</li>
            <li><b>Junte:</b> a + a = <b>à</b>. Resposta: obedeceu <b>à</b> ordem.</li>
          </ol>
          <p>Agora compare: <b>“O servidor cumpriu a ordem.”</b> Quem cumpre, cumpre <i>algo</i> (sem “a”). Falta a preposição, então não há crase.</p>` },
      checar: { q: 'Por que não há crase em “O juiz leu a sentença”?', alts: ['Porque “sentença” não aceita artigo.', 'Porque quem lê, lê algo: o verbo não pede a preposição “a”.', 'Porque o verbo está no passado.'], c: 1, exp: '“A sentença” tem artigo, mas “ler” não pede preposição. Só existe um “a”, então não há fusão.' },
      voz: { pergunta: 'Explique o que é crase para alguém que nunca entendeu o assunto.', pontos: ['Crase é a fusão de dois “a”; o acento só sinaliza isso.', 'O primeiro “a” é a preposição, pedida pelo verbo ou pelo nome anterior.', 'O segundo “a” é o artigo feminino da palavra seguinte (ou o “a” de “aquele/aquela”).', 'Se faltar um dos dois, não há crase.', 'Dei um exemplo com crase e um sem crase.'] } },

    { id: 'testes', titulo: 'Dois testes que resolvem quase tudo', html: `
      <div class="duo">
        <div class="box"><h4>① Troque por masculino</h4>
          <p>Se aparecer <b>“ao”</b>, há crase.</p>
          <div class="ex ok">Vou <b>à</b> escola → Vou <b>ao</b> colégio ✔</div>
          <div class="ex no">Vou a pé → Vou a <i>cavalo</i> (sem “ao”) ✘</div></div>
        <div class="box"><h4>② Volto DA / volto DE</h4>
          <p>Se “volto <b>da</b>…” funciona, há crase. Se é “volto <b>de</b>…”, não há.</p>
          <div class="ex ok">Volto <b>da</b> Bahia → vou <b>à</b> Bahia ✔</div>
          <div class="ex no">Volto <b>de</b> Brasília → vou <b>a</b> Brasília ✘</div></div>
      </div>
      <p class="dica">Cidades como Brasília e Roma não usam artigo; já Bahia e “a sede” usam.</p>`,
      jeitos: {
        simples: `
          <p>É difícil enxergar dois “a” grudados. Então trocamos a palavra por uma <b>masculina</b>: com ela, os dois pedaços aparecem separados, como “<b>ao</b>”.</p>
          <p>“Entreguei <b>à</b> juíza” → “entreguei <b>ao</b> juiz”. Apareceu “ao”? Havia dois pedaços. Tem crase.</p>`,
        comparacao: `
          <p>É como passar a frase no <b>raio X</b>. Por fora, “a” e “à” parecem iguais quando falamos. O masculino mostra o que está por dentro: <b>a + o = ao</b>.</p>
          <p>O “volto da / volto de” é o mesmo raio X, só que feito para <b>nomes de lugares</b>.</p>`,
        tecnica: `
          <p>Os testes verificam se existe <b>artigo</b> depois da preposição.</p>
          <ul><li><b>Masculino:</b> “ao” é a combinação da preposição “a” com o artigo “o”. Se ela aparece, a estrutura tem preposição e artigo, e no feminino isso gera crase.</li>
          <li><b>Volto da / de:</b> “da” = de + a (há artigo); “de” = só preposição (não há artigo).</li></ul>
          <p><b>Detalhe de prova:</b> o lugar que não usa artigo passa a usar quando recebe uma característica: vou <b>a</b> Roma, mas vou <b>à</b> Roma <b>dos Césares</b> (volto <i>da</i> Roma dos Césares).</p>`,
        pratica: `
          <p>Frase: <b>“O advogado dirigiu-se ___ secretaria e depois viajou ___ Curitiba.”</b></p>
          <ol class="pap">
            <li>“Secretaria” é feminina. Troque por “cartório”: dirigiu-se <b>ao</b> cartório. Apareceu “ao” → <b>à</b> secretaria.</li>
            <li>“Curitiba” é lugar. Use a volta: volto <b>de</b> Curitiba. Não apareceu “da” → viajou <b>a</b> Curitiba.</li>
          </ol>
          <p>Ao trocar, escolha um masculino que caiba <b>no mesmo sentido</b> e não mexa no resto da frase.</p>` },
      checar: { q: 'Complete: “Vou ___ Bahia e depois ___ Salvador.”', alts: ['à – à', 'a – a', 'à – a'], c: 2, exp: 'Volto DA Bahia → à Bahia. Volto DE Salvador → a Salvador.' },
      voz: { pergunta: 'Ensine os dois testes da crase e aplique cada um em um exemplo seu.', pontos: ['Teste 1: trocar a palavra feminina por uma masculina.', 'Se aparecer “ao”, há crase.', 'Teste 2 (lugares): “volto da” indica crase; “volto de” indica que não há.', 'Expliquei por que funciona: o teste revela se existe artigo.', 'Apliquei cada teste em um exemplo.'] } },

    { id: 'nunca', titulo: 'Quando NUNCA há crase', html: `
      <ul class="lista nao">
        <li><b>Antes de palavra masculina</b><span>a pé, a cavalo, a lápis</span></li>
        <li><b>Antes de verbo</b><span>começou <u>a</u> trabalhar · <u>a</u> partir de</span></li>
        <li><b>Antes de pronomes pessoais e de “quem”</b><span>a ela, a você, a quem</span></li>
        <li><b>Antes de “uma”</b><span>Refiro-me <u>a</u> uma decisão</span></li>
        <li><b>Antes de plural sem artigo</b><span>Refiro-me <u>a</u> pessoas · daqui <u>a</u> duas semanas</span></li>
        <li><b>Expressões com palavra repetida</b><span>frente a frente, gota a gota, cara a cara</span></li>
      </ul>`,
      jeitos: {
        simples: `
          <p>Todos esses casos têm o mesmo motivo: <b>a palavra seguinte não aceita o “a” feminino na frente</b>. Sem o segundo “a”, não há o que juntar.</p>
          <p>Ninguém diz “<i>a</i> pé”, “<i>a</i> trabalhar” ou “<i>a</i> você chegou”. Se soa estranho com artigo, não leva crase.</p>`,
        comparacao: `
          <p>Pense em uma <b>tomada de dois pinos</b>: a preposição é um pino, o artigo é o outro. Antes de verbo, de masculino ou de “você”, falta um pino. Por mais que você empurre, não liga.</p>`,
        tecnica: `
          <p>A crase exige artigo feminino, e estes termos o rejeitam:</p>
          <ul><li><b>Verbos no infinitivo:</b> não recebem artigo feminino.</li>
          <li><b>Pronomes pessoais, indefinidos e a maioria dos de tratamento:</b> a ela, a toda pessoa, a Vossa Excelência. Exceção: <b>senhora</b> e <b>senhorita</b> aceitam artigo (dirigi-me <b>à</b> senhora).</li>
          <li><b>“Uma”:</b> já é artigo (indefinido); não cabem dois artigos juntos. Na indicação de hora, “uma” é numeral, por isso escrevemos <b>à</b> uma hora.</li>
          <li><b>Plural depois de “a” no singular:</b> se houvesse artigo, ele seria “as” e teríamos “às”. Um “a” sozinho antes de plural é só preposição.</li></ul>`,
        pratica: `
          <p>Encontre o erro: <b>“A certidão foi entregue à partes interessadas.”</b></p>
          <ol class="pap">
            <li>“Partes” está no <b>plural</b>, mas o “à” está no <b>singular</b>. Não combinam.</li>
            <li>Só há duas saídas corretas: entregue <b>a</b> partes interessadas (sem artigo) ou entregue <b>às</b> partes interessadas (com artigo).</li>
            <li>“<b>À</b> + plural” é sempre erro. Na prova, elimine a alternativa na hora.</li>
          </ol>` },
      checar: { q: 'Qual frase está correta?', alts: ['Ele começou à digitar a ata.', 'Encaminhei o pedido a Vossa Senhoria.', 'A decisão interessa à pessoas idosas.'], c: 1, exp: 'Pronome de tratamento não aceita artigo: a Vossa Senhoria. “Digitar” é verbo, e “à” no singular não combina com “pessoas”.' },
      voz: { pergunta: 'Explique pelo menos quatro casos em que nunca há crase e o motivo comum a todos.', pontos: ['Antes de palavra masculina.', 'Antes de verbo.', 'Antes de pronomes como ela, você e quem.', 'Antes de “uma” e em palavras repetidas (frente a frente).', '“À” no singular antes de plural é erro.', 'Motivo comum: a palavra seguinte não aceita o artigo feminino.'] } },

    { id: 'sempre', titulo: 'Quando SEMPRE há crase', html: `
      <ul class="lista sim">
        <li><b>Locuções femininas</b><span>à noite, à tarde, às vezes, às pressas, à vista, à direita</span></li>
        <li><b>Horas determinadas</b><span>às duas horas · à uma hora</span></li>
        <li><b>a + aquele(s), aquela(s), aquilo</b><span>Refiro-me <u>àquele</u> processo</span></li>
        <li><b>a + a qual / as quais</b><span>a decisão <u>à qual</u> me referi</span></li>
        <li><b>Verbos que pedem “a” + palavra feminina</b><span>assistir à sessão, obedecer à ordem, referir-se à lei, responder à intimação</span></li>
      </ul>
      <p class="dica">Com <b>assistir</b> no sentido de “ver”, “presenciar”, a preposição é obrigatória.</p>`,
      jeitos: {
        simples: `
          <p>Separe em dois grupos:</p>
          <ul><li><b>Expressões prontas</b> com palavra feminina: à noite, às vezes, às pressas. É só memorizar.</li>
          <li><b>Encontro de “a” com “a”</b>: alguém pede “a” (obedecer, referir-se, assistir) e a palavra seguinte traz outro “a”. Aqui vale o teste do masculino.</li></ul>`,
        comparacao: `
          <p>As expressões prontas são como <b>nome próprio com acento</b>: você não calcula, já sabe que “às vezes” se escreve assim, do mesmo jeito que sabe que “José” tem acento.</p>
          <p>Os verbos são como <b>conta de somar</b>: “obedecer a” + “a ordem” = “obedecer à ordem”.</p>`,
        tecnica: `
          <ul><li>[[locucao|Locuções]] <b>adverbiais</b> (à noite, às pressas), <b>prepositivas</b> (à espera de, à procura de) e <b>conjuntivas</b> (à medida que, à proporção que) com núcleo feminino.</li>
          <li>“<b>À moda de</b>” subentendido, até diante de masculino: gol <b>à</b> Pelé, bife <b>à</b> milanesa.</li>
          <li><b>[[regencia|Regência]]:</b> <i>assistir</i> (presenciar), <i>obedecer</i>, <i>referir-se</i>, <i>aspirar</i> (desejar) e <i>visar</i> (ter como objetivo) são [[vti|transitivos indiretos]] e pedem “a”.</li></ul>
          <p>Cuidado com a mudança de sentido: assistir <b>à</b> sessão (ver) e o médico assistiu <b>a</b> paciente (prestar assistência: aqui a preposição não é obrigatória).</p>`,
        pratica: `
          <p>Frase: <b>“___ medida que o prazo avançava, todos assistiam ___ sessão e obedeciam ___quela regra.”</b></p>
          <ol class="pap">
            <li>“À medida que” é locução pronta → <b>À</b>.</li>
            <li>Assistir (ver) pede “a”; “a sessão” tem artigo → <b>à</b> sessão.</li>
            <li>Obedecer pede “a”; a + aquela → <b>àquela</b>.</li>
          </ol>` },
      checar: { q: 'Em qual frase falta a crase?', alts: ['O réu chegou a pé ao fórum.', 'O expediente vai das 13h as 17h.', 'Refiro-me a você.'], c: 1, exp: 'Hora determinada com artigo: das 13h às 17h. “Das” (de + as) já mostra que o artigo está presente.' },
      voz: { pergunta: 'Explique em que situações a crase é obrigatória, com um exemplo de cada.', pontos: ['Locuções femininas: à noite, às vezes, às pressas, à medida que.', 'Horas determinadas: às duas horas.', 'A + aquele(s), aquela(s), aquilo.', 'Verbos que pedem “a” + palavra feminina: obedecer à ordem.', '“Assistir” no sentido de ver pede “a”.'] } },

    { id: 'facultativo', titulo: 'Quando é facultativo', html: `
      <p>Há <b>três situações</b> em que a crase pode ou não ser usada, e as duas formas estão corretas:</p>
      <div class="trio">
        <div class="box"><h4>Possessivo feminino singular</h4><div class="ex ok">Entreguei o relatório <b>à</b> / <b>a</b> minha chefe.</div></div>
        <div class="box"><h4>Nome próprio feminino</h4><div class="ex ok">Falei <b>à</b> / <b>a</b> Maria.</div></div>
        <div class="box"><h4>Depois de “até”</h4><div class="ex ok">Fui até <b>à</b> / <b>a</b> praça.</div></div>
      </div>
      <p class="dica">Se a prova pedir “a alternativa em que a crase é <b>facultativa</b>”, procure uma dessas três.</p>`,
      jeitos: {
        simples: `
          <p><b>Facultativo</b> quer dizer “você escolhe”. Nesses três casos, a palavra seguinte aceita o “a”, mas também vive bem sem ele.</p>
          <p>Você pode dizer “<b>minha</b> chefe chegou” ou “<b>a minha</b> chefe chegou”. As duas formas existem, então a crase também é opcional.</p>`,
        comparacao: `
          <p>É como <b>cebola no lanche</b>: com ou sem, continua sendo o mesmo lanche. Já nos casos obrigatórios, tirar a crase seria tirar o pão.</p>
          <p>Para lembrar dos três: <b>“Até Maria, minha amiga”</b>: <i>até</i>, <i>nome de mulher</i>, <i>possessivo</i>.</p>`,
        tecnica: `
          <ul><li><b>[[possessivo|Possessivo]] feminino singular</b> acompanhando um substantivo: o artigo é opcional. Com o substantivo escondido, ele volta a ser obrigatório: “não me refiro a sua sala, mas <b>à minha</b>”.</li>
          <li><b>Nome próprio feminino:</b> o artigo indica familiaridade, por isso varia. Com sobrenome de pessoa ilustre, a norma-padrão dispensa o artigo: referiu-se <b>a</b> Clarice Lispector.</li>
          <li><b>Depois de “até”:</b> pode-se usar só “até” (até a praça) ou “até a” (até <b>à</b> praça).</li></ul>
          <p>No plural, há duas formas certas e uma errada: <b>a minhas</b> chefes ✔, <b>às minhas</b> chefes ✔, <b>à minhas</b> chefes ✘.</p>`,
        pratica: `
          <p>A questão pede a crase <b>facultativa</b>:</p>
          <ol class="pap">
            <li>Procure primeiro as três pistas: <b>até</b>, <b>nome de mulher</b>, <b>minha/sua/nossa</b>.</li>
            <li>Confirme que o termo anterior pede “a”: “entreguei <b>a</b>…” ✔.</li>
            <li>Teste tirar a crase. “Entreguei a minha chefe o relatório” continua correto → é facultativa.</li>
          </ol>
          <p>Pista falsa: “Vi <b>a minha</b> chefe”. Quem vê, vê <i>alguém</i>. Sem preposição, a crase não é facultativa: é <b>proibida</b>.</p>` },
      checar: { q: 'Em qual frase a crase é facultativa?', alts: ['O advogado foi até à secretaria.', 'O advogado chegou à noite.', 'O advogado obedeceu à lei.'], c: 0, exp: 'Depois de “até”, as duas formas valem: até à secretaria / até a secretaria.' },
      voz: { pergunta: 'Explique o que é crase facultativa e quais são os três casos.', pontos: ['Facultativa: com ou sem crase, a frase está certa.', 'Antes de possessivo feminino singular (minha, sua, nossa).', 'Antes de nome próprio de mulher.', 'Depois de “até”.', 'O motivo: nesses casos o artigo (ou a preposição) é opcional.'] } },

    { id: 'ha', titulo: 'Cuidado: a × à × há', html: `
      <div class="duo">
        <div class="box"><h4>há</h4><p>verbo <b>haver</b> = tempo <b>passado</b></p><div class="ex ok">Trabalha aqui <b>há</b> dez anos.</div></div>
        <div class="box"><h4>a</h4><p>tempo <b>futuro</b> ou distância</p><div class="ex ok">O júri será <b>daqui a</b> dez dias.</div></div>
      </div>
      <p class="dica">Truque: troque por “faz”. Se couber (“trabalha aqui <i>faz</i> dez anos”), é <b>há</b>.</p>`,
      jeitos: {
        simples: `
          <p>Os três têm o mesmo som, mas fazem trabalhos diferentes:</p>
          <ul><li><b>há</b> = já passou, ou “existe”;</li><li><b>a</b> = ainda vai acontecer, ou distância;</li><li><b>à</b> = dois “a” juntos.</li></ul>`,
        comparacao: `
          <p>Imagine uma <b>linha do tempo</b> com você no meio. Olhando para trás, use <b>há</b> (“há dez dias” já aconteceu). Olhando para a frente, use <b>a</b> (“daqui a dez dias”).</p>
          <p>Gancho: <b>h</b>á tem <b>h</b> de <b>h</b>istória, que é passado.</p>`,
        tecnica: `
          <p><b>Há</b> é o verbo <i>haver</i>, [[impessoal|impessoal]] quando indica tempo decorrido ou existência: fica sempre no singular (<b>há</b> vários processos, <b>havia</b> muitas pessoas).</p>
          <p>“Há dez anos <b>atrás</b>” é [[pleonasmo|pleonasmo]]: “há” já indica passado. Use “há dez anos” <i>ou</i> “dez anos atrás”.</p>
          <p>Atenção ao verbo no passado: “ele trabalhava ali <b>havia</b> dez anos” (= fazia dez anos).</p>`,
        pratica: `
          <p>Frase: <b>“___ dois anos moro ___ cinco quilômetros do fórum; daqui ___ um mês, mudo-me.”</b></p>
          <ol class="pap">
            <li>Cabe “faz”? “<i>Faz</i> dois anos” ✔ → <b>Há</b>.</li>
            <li>Distância, sem “faz” → <b>a</b> cinco quilômetros.</li>
            <li>Futuro (“daqui”) → <b>a</b> um mês.</li>
          </ol>` },
      checar: { q: 'Complete: “O processo está parado ___ meses e só será julgado daqui ___ um ano.”', alts: ['a – há', 'há – a', 'há – à'], c: 1, exp: '“Faz meses” cabe → há. “Daqui a” indica futuro → a, sem crase.' },
      voz: { pergunta: 'Explique a diferença entre “a”, “à” e “há”, com um exemplo de cada.', pontos: ['“Há” é o verbo haver: tempo passado ou existência.', 'Teste: se couber “faz”, é “há”.', '“A” indica tempo futuro ou distância.', '“À” é a fusão de dois “a”.', '“Há dez anos atrás” repete a ideia de passado.'] } },

    { id: 'especiais', titulo: 'Casa, terra e distância', html: `
      <p>Três palavras femininas que <b>às vezes</b> levam crase. O que decide é se elas vêm <b>especificadas</b>.</p>
      <table class="tab">
        <tr><th>Palavra</th><th>Sozinha → sem crase</th><th>Especificada → com crase</th></tr>
        <tr><td><b>casa</b></td><td>Voltei <b>a</b> casa cedo. <small>(a minha)</small></td><td>Fui <b>à</b> casa <u>do juiz</u>.</td></tr>
        <tr><td><b>terra</b></td><td>Os marinheiros desceram <b>a</b> terra. <small>(chão firme)</small></td><td>Voltou <b>à</b> terra <u>natal</u>.</td></tr>
        <tr><td><b>distância</b></td><td>Curso <b>a</b> distância.</td><td>Ficou <b>à</b> distância <u>de dez metros</u>.</td></tr>
      </table>
      <p class="dica">Pergunte: “qual casa? qual terra? que distância?”. Se a frase <b>responde</b>, use crase.</p>`,
      jeitos: {
        simples: `
          <p>“Casa” sozinha é a sua: ninguém diz “cheguei <i>da</i> casa”, e sim “cheguei <i>de</i> casa”. Sem artigo, sem crase.</p>
          <p>Quando você diz <b>de quem</b> é a casa, ela vira uma casa específica e ganha o artigo: “cheguei <i>da</i> casa do João”.</p>`,
        comparacao: `
          <p>É como um <b>endereço</b>. “Vou a casa” não precisa de endereço: todo mundo entende que é a sua. “Vou à casa do juiz” traz o endereço escrito, e o artigo acompanha esse detalhe.</p>`,
        tecnica: `
          <p>O [[determinante|determinante ou modificador]] (do juiz, natal, de dez metros) torna o substantivo <b>definido</b>, e isso exige artigo. Sem ele, “casa” (lar), “terra” (oposto de bordo) e “distância” têm sentido vago e dispensam o artigo.</p>
          <p>“Terra” como <b>planeta</b> sempre tem artigo: a nave voltou <b>à</b> Terra.</p>
          <p>Alguns autores aceitam “à distância” mesmo sem especificação, para evitar ambiguidade. Em prova, a regra tradicional da tabela é a mais segura.</p>`,
        pratica: `
          <p>Frase: <b>“Depois da sessão, voltou ___ casa e, mais tarde, foi ___ casa da mãe.”</b></p>
          <ol class="pap">
            <li>Primeira: qual casa? A frase não diz (é a dele). “Voltou <i>de</i> casa” → <b>a</b> casa.</li>
            <li>Segunda: “da mãe” especifica. “Voltou <i>da</i> casa da mãe” → <b>à</b> casa da mãe.</li>
          </ol>` },
      checar: { q: 'Qual frase está correta?', alts: ['Cansado, o escrevente voltou à casa.', 'O oficial foi à casa do réu.', 'Os marinheiros desceram à terra para descansar.'], c: 1, exp: '“Do réu” especifica a casa → à casa do réu. Já “casa” (o próprio lar) e “terra” (chão firme), sozinhas, não levam crase.' },
      voz: { pergunta: 'Explique quando “casa”, “terra” e “distância” levam crase.', pontos: ['Sozinhas, sem especificação, não levam crase.', 'Com especificação (casa do juiz, terra natal, distância de dez metros), levam.', 'O motivo: o detalhe torna a palavra definida e traz o artigo.', 'Terra como planeta sempre tem artigo: à Terra.'] } },

    { id: 'metodo', titulo: 'Método para a hora da prova', html: `
      <p>Diante de qualquer lacuna, faça estas perguntas <b>nesta ordem</b>:</p>
      <div class="ordem">
        <div><b>1.</b> É tempo passado? (cabe “faz”) → <b>há</b></div>
        <div><b>2.</b> É expressão pronta? (à noite, às vezes, à medida que) → <b>crase</b></div>
        <div><b>3.</b> Vem verbo, masculino, “uma”, “você/ela/quem” ou palavra repetida? → <b>sem crase</b></div>
        <div><b>4.</b> É “à” singular + plural? → <b>errado</b></div>
        <div><b>5.</b> Ainda em dúvida? Troque por masculino: deu “ao” → <b>crase</b></div>
      </div>
      <p class="dica">As perguntas 1 a 4 eliminam alternativas em segundos. Guarde o teste do masculino para o que sobrar.</p>`,
      jeitos: {
        simples: `
          <p>Não tente decidir “de ouvido”, porque “a”, “à” e “há” soam iguais. Siga a lista: ela começa pelo que é mais rápido de reconhecer e deixa o mais trabalhoso para o fim.</p>`,
        comparacao: `
          <p>É a <b>triagem de um hospital</b>: primeiro resolvem-se os casos evidentes; só o que sobra vai para o exame completo. O teste do masculino é o exame.</p>`,
        tecnica: `
          <p>A ordem segue a estrutura da língua: (1) descarta o verbo <i>haver</i>; (2) reconhece [[locucao|locuções]] fixas; (3) e (4) verificam se o termo regido <b>admite artigo</b> feminino no mesmo número; (5) confirma, ao mesmo tempo, a <b>preposição</b> e o <b>artigo</b>.</p>`,
        pratica: `
          <p>Frase: <b>“___ noite, o escrevente voltou ___ examinar o pedido feito ___ dias e anexou-o ___ petição.”</b></p>
          <ol class="pap">
            <li>“À noite”: expressão pronta → <b>À</b>.</li>
            <li>“Examinar” é verbo → <b>a</b>.</li>
            <li>“Faz dias” cabe → <b>há</b>.</li>
            <li>Anexar algo <b>a</b> + a petição; anexou-o <b>ao</b> processo → <b>à</b>.</li>
          </ol>` },
      checar: { q: 'Na prova aparece “à decisões”. O que você conclui na hora?', alts: ['Está errado: “à” no singular antes de plural.', 'Está certo: “decisões” é feminina.', 'É facultativo.'], c: 0, exp: 'O correto seria “a decisões” (sem artigo) ou “às decisões” (com artigo).' },
      voz: { pergunta: 'Invente uma frase com lacuna e resolva em voz alta, seguindo o método passo a passo.', pontos: ['Verifiquei se era tempo passado (“faz” → há).', 'Verifiquei se era expressão pronta.', 'Verifiquei os casos proibidos (verbo, masculino, pronome, repetição).', 'Conferi singular e plural.', 'Usei o teste do masculino para confirmar.'] } }
  ],
  // Cartões e questões: acrescente sempre no FIM da lista. O progresso salvo usa a posição de cada item.
  cartoes: [
    ['Qual é o teste do masculino para a crase?', 'Troque a palavra feminina por uma masculina. Se aparecer “ao”, há crase. Ex.: vou à escola → vou ao colégio.'],
    ['Qual é o teste “volto da / volto de”?', 'Se “volto DA…” funciona, há crase (vou à Bahia). Se funciona “volto DE…”, não há (vou a Brasília).'],
    ['Crase antes de verbo?', 'Nunca. Ex.: começou a trabalhar; a partir de segunda-feira.'],
    ['Crase antes de plural sem artigo (“pessoas”, “duas semanas”)?', 'Não há crase. Ex.: refiro-me a pessoas; daqui a duas semanas.'],
    ['Como se escreve: a + aquele?', 'àquele (a + aquele). Também àquela, àquilo.'],
    ['Crase em horas', 'Há crase com hora determinada: às duas horas; à uma hora.'],
    ['Quando a crase é facultativa?', 'Antes de possessivo feminino singular, antes de nome próprio feminino e depois de “até”.'],
    ['Expressões com palavra repetida levam crase?', 'Não. Ex.: frente a frente, cara a cara, gota a gota.'],
    ['“Assistir” (ver, presenciar) pede qual preposição?', '“a”. Com palavra feminina: assisti à sessão.'],
    ['“Há” ou “a”: como decidir?', 'Troque por “faz”. Se couber, é “há” (tempo passado). “A” indica futuro ou distância: daqui a dez dias.'],
    ['“Casa” leva crase?', 'Sozinha (o próprio lar), não: voltei a casa. Especificada, sim: fui à casa do juiz.'],
    ['Por que “à pessoas” é sempre errado?', 'O “à” está no singular e “pessoas” no plural. Só cabem “a pessoas” (sem artigo) ou “às pessoas” (com artigo).'],
    ['Pronomes de tratamento levam crase?', 'Em geral, não: a Vossa Excelência, a você. Exceção: senhora e senhorita (dirigi-me à senhora).'],
    ['“Obedecer a ordem” ou “obedecer à ordem”?', 'Obedecer à ordem. O verbo pede “a” e “ordem” traz o artigo: a + a = à.']
  ],
  questoes: [
    { q: 'Assinale a alternativa em que o sinal indicativo de crase está empregado de acordo com a norma-padrão.',
      alts: ['Os documentos foram entregues à pessoas credenciadas.', 'O novo expediente vigorará à partir de segunda-feira.', 'O servidor dirigiu-se à Secretaria da Vara para protocolar o pedido.', 'A sessão de julgamento será realizada daqui à duas semanas.', 'O atendimento é prestado somente à quem possui senha.'],
      correta: 2,
      exp: ['Errada. Crase é a preposição “a” junto com o artigo “a”. “Pessoas” está no plural: se houvesse artigo, seria “às pessoas”. Como o “a” ficou no singular, não há artigo, só preposição: “entregues a pessoas credenciadas”. Regra rápida: “a” no singular antes de palavra no plural nunca tem crase.', 'Errada. “Partir” é verbo, e verbo não aceita o artigo “a”. Sem artigo não há fusão, então não há crase: “a partir de segunda-feira”. Isso vale para qualquer verbo: a fazer, a contar, a começar.', 'Correta. São duas perguntas. 1ª) O verbo pede “a”? Sim: quem se dirige, dirige-se a algum lugar. 2ª) A palavra aceita artigo “a”? Sim: a Secretaria. Então a + a = à. Teste do masculino: troque por “cartório”. “Dirigiu-se ao cartório”: apareceu “ao”, então no feminino é “à”.', 'Errada. Em “daqui a duas semanas”, o “a” é só preposição e indica tempo futuro. “Duas semanas” está no plural e sem artigo. Escreve-se “daqui a duas semanas”.', 'Errada. “Quem” não aceita artigo: ninguém diz “a quem chegou” com artigo. Só existe a preposição: “prestado somente a quem possui senha”.'] },
    { q: 'Assinale a alternativa que preenche, correta e respectivamente, as lacunas: “Chegamos ___ Brasília ___ tarde e fomos direto ___ sede do tribunal.”',
      alts: ['à – à – a', 'a – a – à', 'à – à – à', 'a – à – à', 'a – à – a'],
      correta: 3,
      exp: ['Errada na 1ª e na 3ª lacuna. Brasília não usa artigo (volto de Brasília), então “a Brasília”. E “ir a” + “a sede” pede crase: “à sede”.', 'Errada na 2ª lacuna. “À tarde” é uma expressão feminina que indica quando; expressões desse tipo levam crase: à tarde, à noite, às vezes, às pressas.', 'Errada na 1ª lacuna. Teste do “volto”: volto de Brasília, e não “da Brasília”. Se é “de”, não há artigo nem crase.', 'Correta. 1ª lacuna: “volto de Brasília”, sem artigo, então “a Brasília”. 2ª: “à tarde” é expressão feminina de tempo, com crase. 3ª: fomos a + a sede = “à sede”; no masculino seria “ao prédio”. Macete: volto da, crase há; volto de, crase para quê?', 'Errada na 3ª lacuna. Quem vai, vai a algum lugar, e “sede” tem artigo: a + a = à. Teste: “fomos direto ao prédio” mostra o “ao”.'] },
    { q: 'O sinal indicativo de crase está empregado corretamente em:',
      alts: ['A reunião terminou às pressas, por volta das quinze horas.', 'Passei o dia andando de porta à porta pelos cartórios.', 'Refiro-me à aquele processo arquivado em 2020.', 'O réu foi condenado à mais de dois anos de reclusão.', 'O advogado ficou frente à frente com o magistrado.'],
      correta: 0,
      exp: ['Correta. “Às pressas” é uma expressão formada com palavra feminina que indica o modo como algo acontece (uma locução adverbial). Essas expressões levam crase: às pressas, à vontade, às escondidas, à noite. Já “das quinze horas” não tem crase porque ali a preposição é “de”.', 'Errada. Em expressão com palavra repetida não há artigo, só preposição: porta a porta, cara a cara, dia a dia. O certo é “de porta a porta”.', 'Errada. O “a” se funde com o “a” que já existe no começo de “aquele”: a + aquele = àquele. Escreve-se “Refiro-me àquele processo”, com um “a” só, e não “à aquele”.', 'Errada. “Mais de dois anos” é quantidade e não tem artigo feminino. Fica só a preposição: “condenado a mais de dois anos”.', 'Errada. “Frente a frente” é expressão com palavra repetida, sem artigo e sem crase.'] },
    { q: 'Em qual das frases o emprego do sinal indicativo de crase é facultativo?',
      alts: ['Fui à Bahia durante o feriado.', 'Entreguei o relatório à minha chefe.', 'Os autos chegaram ao cartório à noite.', 'O juiz referiu-se àquela lei.', 'Assisti à sessão de ontem.'],
      correta: 1,
      exp: ['Errada como resposta, porque aqui a crase é obrigatória. Teste do “volto”: volto da Bahia. Se é “da”, a palavra tem artigo, e ir a + a Bahia = à Bahia.', 'Correta. Facultativo quer dizer que as duas formas estão certas. Antes de possessivo feminino no singular (minha, tua, sua, nossa), o artigo é opcional: “minha chefe” ou “a minha chefe”. Com artigo, há crase: “à minha chefe”. Sem artigo, não há: “a minha chefe”. Os outros casos facultativos são: antes de nome próprio feminino (à Maria ou a Maria) e depois de “até” (até à porta ou até a porta).', 'Errada como resposta, porque aqui a crase é obrigatória. “À noite” é expressão feminina de tempo e sempre leva crase. Já em “ao cartório” a palavra é masculina.', 'Errada como resposta, porque aqui a crase é obrigatória. “Referir-se” pede a preposição “a”, que se funde com o “a” de “aquela”: a + aquela = àquela.', 'Errada como resposta, porque aqui a crase é obrigatória. “Assistir”, no sentido de ver, pede “a”, e “sessão” tem artigo: a + a = à. Teste: “assisti ao julgamento”.'] },
    { q: 'Assinale a alternativa que preenche corretamente as lacunas: “A funcionária ___ qual me dirigi obedeceu ___ ordem do juiz.”',
      alts: ['à – à', 'a – à', 'à – a', 'a – a', 'às – à'],
      correta: 0,
      exp: ['Correta. 1ª lacuna: quem se dirige, dirige-se a alguém; a + a qual = à qual. Teste: “o funcionário ao qual me dirigi”. 2ª lacuna: quem obedece, obedece a algo; a + a ordem = à ordem. Teste: “obedeceu ao comando”. Nos dois testes apareceu “ao”, então no feminino há crase nas duas.', 'Errada na 1ª lacuna. O verbo “dirigir-se” pede a preposição “a”, que se junta ao artigo de “a qual”: “à qual me dirigi”.', 'Errada na 2ª lacuna. “Obedecer” pede preposição: obedece-se a algo. Com o artigo de “a ordem”, o resultado é “à ordem”. É um erro comum, porque na fala se diz “obedeceu a ordem”.', 'Errada. As duas lacunas pedem crase, porque os dois verbos exigem “a”, e as duas palavras têm artigo. Teste: “o funcionário ao qual”, “obedeceu ao comando”.', 'Errada na 1ª lacuna. “Às” é plural, mas “a funcionária” e “a qual” estão no singular. O certo é “à qual”.'] },
    { q: 'Assinale a alternativa correta quanto ao emprego ou à ausência do sinal indicativo de crase.',
      alts: ['O cartório funciona de segunda à sexta-feira.', 'A audiência ocorrerá das 13h as 17h.', 'A funcionária começou à redigir a certidão.', 'A resposta foi enviada a Vossa Excelência ontem.', 'Os autos foram remetidos a segunda instância.'],
      correta: 3,
      exp: ['Errada. Observe o par: “de segunda”, e não “da segunda”. Se o primeiro termo está sem artigo, o segundo também fica sem: “de segunda a sexta-feira”. Se fosse “da segunda”, seria “à sexta”.', 'Errada. Aqui o par tem artigo: “das 13h” é de + as. Então o segundo termo também tem: a + as = às. O certo é “das 13h às 17h”.', 'Errada. “Redigir” é verbo, e verbo não aceita artigo feminino. Fica só a preposição: “começou a redigir”.', 'Correta. Pronomes de tratamento, como Vossa Excelência, Vossa Senhoria e você, não aceitam artigo. Ninguém diz “a Vossa Excelência chegou”. Só existe a preposição pedida por “enviada a”, então não há crase. As exceções são “senhora” e “senhorita”: “enviada à senhora”.', 'Errada. Quem remete, remete algo a algum lugar, e “segunda instância” tem artigo: a + a = à. O certo é “remetidos à segunda instância”. Teste: “remetidos ao segundo grau”.'] },
    { q: 'Assinale a alternativa que preenche, correta e respectivamente, as lacunas: “___ três meses o processo aguarda decisão; a audiência será daqui ___ dez dias, ___ 14 horas.”',
      alts: ['A – há – as', 'Há – à – às', 'Há – a – às', 'À – a – as', 'Há – a – as'],
      correta: 2,
      exp: ['Errada. As duas primeiras estão trocadas. Tempo que já passou pede “há” (“faz três meses”); tempo que ainda vem pede “a” (“daqui a dez dias”). E a hora exige crase: às 14 horas.', 'Errada na 2ª lacuna. “Dias” é palavra masculina e não aceita o artigo “a”. Sem artigo não há crase: “daqui a dez dias”.', 'Correta. 1ª lacuna: troque por “faz”. “Faz três meses” cabe, então é o verbo: há. 2ª: é tempo futuro, só preposição: a. 3ª: hora determinada leva crase: às 14 horas. Teste: “ao meio-dia” mostra o “ao”, e por isso “às 14 horas”.', 'Errada na 1ª e na 3ª lacuna. “Faz três meses” pede o verbo “há”, e não “à”. E a hora determinada exige crase: às 14 horas.', 'Errada na 3ª lacuna. Falta a crase na hora determinada: “às 14 horas”. As duas primeiras estão certas.'] },
    { q: 'O emprego do sinal indicativo de crase está de acordo com a norma-padrão em:',
      alts: ['Após o expediente, o escrevente voltou à casa para descansar.', 'O oficial de justiça foi à casa do réu entregar a intimação.', 'Depois de meses no mar, os marinheiros finalmente desceram à terra.', 'O documento foi dirigido à Vossa Senhoria.', 'O benefício não se aplica à pessoas jurídicas.'],
      correta: 1,
      exp: ['Errada. “Casa”, no sentido do próprio lar e sem explicação ao lado, não usa artigo: digo “estou em casa”, e não “na casa”. Sem artigo não há crase: “voltou a casa para descansar”.', 'Correta. Aqui se diz de quem é a casa: “do réu”. Com essa especificação, a palavra passa a ter artigo: “estive na casa do réu”. Então foi a + a casa = “à casa do réu”. Compare: voltei a casa (a minha, sem especificar); fui à casa do réu (especificada).', 'Errada. “Terra”, no sentido de chão firme, o contrário de estar a bordo, não usa artigo. Escreve-se “desceram a terra”. Haveria crase com especificação: “voltaram à terra natal”.', 'Errada. Vossa Senhoria é pronome de tratamento e não aceita artigo: “dirigido a Vossa Senhoria”.', 'Errada. O “à” está no singular, e “pessoas”, no plural. Ou não há artigo (“a pessoas jurídicas”), ou ele vai para o plural (“às pessoas jurídicas”). “À pessoas” é sempre erro.'] },
    { q: 'Na frase “O advogado fez referência ao dispositivo legal”, a substituição de “ao dispositivo legal” mantém a correção em: O advogado fez referência…',
      alts: ['a lei citada pelo juiz.', 'à leis anteriores.', 'às leis anteriores.', 'à este decreto.', 'à uma lei anterior.'],
      correta: 2,
      exp: ['Errada. “Fazer referência” pede “a”, e “lei citada pelo juiz” é uma lei definida, com artigo. Então a + a = “à lei citada pelo juiz”. Faltou o acento.', 'Errada. “À” está no singular, e “leis”, no plural. Cabem “a leis anteriores” (sem artigo) ou “às leis anteriores” (com artigo).', 'Correta. A frase original tem “ao dispositivo”: preposição a + artigo o. Trocando por palavra feminina no plural, fica a + as leis = às leis. O “ao” da frase já mostra que a preposição existe; basta juntar o artigo da palavra nova.', 'Errada. “Decreto” é palavra masculina, e “este” não aceita artigo. Fica só a preposição: “a este decreto”.', 'Errada. “Uma” já é artigo, o indefinido. Não cabem dois artigos juntos, então sobra só a preposição: “a uma lei anterior”.'] },
    { q: 'Assinale a alternativa que preenche as lacunas: “Esta decisão é semelhante ___ que foi proferida ontem, mas contraria ___ que lemos em maio, embora ambas se refiram ___ mesma lei.”',
      alts: ['a – à – a', 'à – à – à', 'a – a – à', 'à – a – à', 'à – a – a'],
      correta: 3,
      exp: ['Errada. As duas primeiras estão trocadas. “Semelhante” pede “a” (semelhante a algo), então há crase; “contrariar” não pede preposição (contraria algo), então não há.', 'Errada na 2ª lacuna. Quem contraria, contraria algo, sem preposição. “Contraria a que lemos” é o mesmo que “contraria aquela que lemos”: um “a” só, sem crase.', 'Errada na 1ª lacuna. “Semelhante” pede preposição: semelhante a + a (aquela) que = “à que foi proferida ontem”.', 'Correta. Troque “decisão” por “despacho”, que é masculino, e veja onde aparece “ao”. 1ª lacuna: semelhante ao que foi proferido, então à. 2ª: contraria o que lemos, então a. 3ª: refiram-se ao mesmo artigo, então à mesma lei. Onde deu “ao”, há crase; onde deu só “o”, não há.', 'Errada na 3ª lacuna. “Referir-se” pede “a”, e “a mesma lei” tem artigo: a + a = à. Teste: “se refiram ao mesmo artigo”.'] }
  ]
};

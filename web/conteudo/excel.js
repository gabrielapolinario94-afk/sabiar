/* ============================================================ EXCEL
   A estrutura de cada passo está explicada no início de crase.js. */
TOPICS.excel = {
  blocoId: 'b3',
  titulo: 'Excel, revisão para a prova: fórmulas',
  bloco: 'Informática',
  fonte: 'Edital 02/2026 · Bloco III · Informática (pacote Microsoft 365: Excel)',
  passos: [
    { id: 'igual', titulo: 'Toda fórmula começa com “=”', html: `
      <p>No Excel, o sinal <code>=</code> avisa que o que vem depois é um <b>cálculo</b>, e não um texto.</p>
      <table class="grade"><tr><th></th><th>A</th><th>B</th></tr>
        <tr><th>1</th><td>10</td><td class="f">=A1*2</td></tr>
        <tr><th>2</th><td>20</td><td class="f">=A2*2</td></tr>
        <tr><th>3</th><td>30</td><td class="f">=SOMA(A1:A3)</td></tr></table>
      <p>A célula B3 mostra <b>60</b> (10 + 20 + 30), e não o texto da fórmula.</p>
      <p class="dica">No Excel em português, os argumentos são separados por <b>ponto e vírgula</b> (<code>;</code>).</p>`,
      jeitos: {
        simples: `
          <p>O Excel não adivinha se você quer escrever ou calcular. O <code>=</code> é o seu aviso: “<b>agora é conta</b>”.</p>
          <p>Sem ele, <code>A1*2</code> é só um texto. Com ele, <code>=A1*2</code> vira resultado.</p>`,
        comparacao: `
          <p>A célula é uma <b>janela com cortina</b>: por fora você vê o resultado (60); por trás está a fórmula (<code>=SOMA(A1:A3)</code>). Para ver atrás da cortina, clique na célula e olhe a <b>barra de fórmulas</b>.</p>
          <p>O endereço funciona como <b>batalha naval</b>: letra da coluna + número da linha.</p>`,
        tecnica: `
          <ul><li>[[celula|Célula]]: encontro de uma <b>coluna</b> (letra) com uma <b>linha</b> (número). B3 = coluna B, linha 3.</li>
          <li><b>Fórmula</b> é qualquer cálculo iniciado por <code>=</code>. [[funcao|Função]] é uma fórmula pronta, com nome e [[argumento|argumentos]]: <code>=SOMA(A1:A3)</code>.</li>
          <li>Usar a <b>referência</b> (A1) em vez do valor (10) faz o resultado se atualizar quando A1 muda.</li>
          <li>O Excel também aceita iniciar com <code>+</code> ou <code>-</code>, mas acrescenta o <code>=</code> sozinho. Em prova, a regra é: começa com <code>=</code>.</li></ul>`,
        pratica: `
          <p>Some A1, A2 e A3 na célula B3:</p>
          <ol class="pap">
            <li>Clique em <b>B3</b> e digite <code>=SOMA(</code></li>
            <li>Arraste o mouse de A1 até A3. Aparece <code>A1:A3</code>.</li>
            <li>Digite <code>)</code> e tecle <b>Enter</b>. Aparece <b>60</b>.</li>
            <li>Mude A1 para 20: o resultado passa a <b>70</b>, sem mexer na fórmula.</li>
          </ol>` },
      checar: { q: 'Você digitou A1+A2 em uma célula (sem o sinal de igual). O que aparece?', alts: ['A soma das duas células', 'O texto A1+A2', 'Um erro #NOME?'], c: 1, exp: 'Sem o =, o Excel entende como texto e mostra exatamente o que foi digitado.' },
      voz: { pergunta: 'Explique para um iniciante o que é uma fórmula no Excel e por que ela começa com “=”.', pontos: ['O “=” avisa que o conteúdo é um cálculo.', 'A célula mostra o resultado; a fórmula aparece na barra de fórmulas.', 'Célula = coluna (letra) + linha (número).', 'Usar a referência (A1) faz o resultado se atualizar.', 'Diferenciei fórmula e função.'] } },

    { id: 'ordem', titulo: 'A ordem das operações', html: `
      <div class="ordem">
        <div><b>1º</b> Parênteses <code>( )</code></div>
        <div><b>2º</b> Potência <code>^</code></div>
        <div><b>3º</b> Multiplicação e divisão <code>* /</code></div>
        <div><b>4º</b> Soma e subtração <code>+ -</code></div>
      </div>
      <div class="ex ok"><code>=2+3*4^2/8</code> → 4^2 = 16 → 3×16 = 48 → 48÷8 = 6 → 2 + 6 = <b>8</b></div>
      <p class="dica">Dentro do mesmo nível, o Excel calcula da esquerda para a direita.</p>`,
      jeitos: {
        simples: `
          <p>O Excel <b>não</b> calcula na ordem em que você lê. Ele faz primeiro o que é “mais forte”: potência, depois vezes e dividir, e só então mais e menos.</p>
          <p>Quer mudar a ordem? Use parênteses: o que está dentro é feito antes de tudo.</p>`,
        comparacao: `
          <p>Pense em uma <b>fila preferencial</b>: parênteses passam na frente de todos, depois a potência, depois a dupla <code>*</code> <code>/</code> e, por último, <code>+</code> <code>-</code>. Entre iguais, vale quem chegou primeiro (da esquerda para a direita).</p>
          <p>Frase: “<b>P</b>ato <b>P</b>equeno <b>M</b>ergulha <b>D</b>evagar, <b>S</b>em <b>S</b>usto” (Parênteses, Potência, Multiplicação, Divisão, Soma, Subtração).</p>`,
        tecnica: `
          <p>Isso se chama [[precedencia|precedência de operadores]]. A ordem completa no Excel:</p>
          <ol><li>parênteses</li><li>sinal negativo (<code>-5</code>)</li><li>porcentagem (<code>%</code>)</li><li>potência (<code>^</code>)</li><li>multiplicação e divisão</li><li>soma e subtração</li><li>junção de textos (<code>&amp;</code>)</li><li>comparações (<code>= &lt; &gt; &lt;= &gt;= &lt;&gt;</code>)</li></ol>
          <p>Curiosidade que derruba: <code>=-2^2</code> dá <b>4</b> no Excel, porque o sinal negativo é aplicado antes da potência.</p>
          <p><code>*</code> e <code>/</code> têm a <b>mesma</b> força: <code>=12/3*2</code> → 4*2 = <b>8</b>, e não 2.</p>`,
        pratica: `
          <p>Resolva <code>=(2+4)*3-10/5</code> reescrevendo a cada passo:</p>
          <ol class="pap">
            <li>Parênteses: <code>6*3-10/5</code></li>
            <li>Vezes e dividir: <code>18-2</code></li>
            <li>Subtração: <b>16</b></li>
          </ol>
          <p>Sem os parênteses, <code>=2+4*3-10/5</code> → 2+12-2 = <b>12</b>.</p>` },
      checar: { q: 'Qual é o resultado de =10-2*3?', alts: ['24', '4', '16'], c: 1, exp: 'Multiplicação primeiro: 2*3 = 6. Depois 10-6 = 4. O 24 é de quem faz 10-2 antes.' },
      voz: { pergunta: 'Explique a ordem das operações no Excel resolvendo um exemplo em voz alta.', pontos: ['Parênteses vêm primeiro.', 'Depois, a potência (^).', 'Depois, multiplicação e divisão.', 'Por último, soma e subtração.', 'No mesmo nível, da esquerda para a direita.', 'Resolvi um exemplo passo a passo.'] } },

    { id: 'intervalo', titulo: 'Intervalo (:) × células soltas (;)', html: `
      <div class="duo">
        <div class="box ok"><h4><code>A1:A4</code></h4><p>dois-pontos = <b>do A1 até o A4</b> (todas as células).</p></div>
        <div class="box no"><h4><code>A1;A4</code></h4><p>ponto e vírgula = <b>só</b> A1 e A4.</p></div>
      </div>
      <div class="ex ok">A1=10, A2=20, A3=30, A4=40<br><code>=SOMA(A1:A4)</code> → <b>100</b><br><code>=SOMA(A1;A4)</code> → <b>50</b></div>
      <p class="dica">Esta é uma das pegadinhas mais comuns de prova.</p>`,
      jeitos: {
        simples: `
          <p>Leia os sinais em português:</p>
          <ul><li><code>:</code> = “<b>até</b>” → A1 <i>até</i> A4</li><li><code>;</code> = “<b>e</b>” → A1 <i>e</i> A4</li></ul>`,
        comparacao: `
          <p>Na escola: “leiam as páginas <b>10 até 20</b>” (todas) é diferente de “leiam as páginas <b>10 e 20</b>” (só duas).</p>
          <p>Gancho: os dois pontos <code>:</code> são as <b>pontas</b> de uma corda, e tudo o que está no meio vem junto.</p>`,
        tecnica: `
          <ul><li><code>:</code> é o <b>operador de [[intervalo|intervalo]]</b>: forma um bloco retangular entre dois cantos. <code>A1:B3</code> tem 2 colunas × 3 linhas = <b>6 células</b>.</li>
          <li><code>;</code> separa [[argumento|argumentos]]. Cada argumento pode ser uma célula, um número ou outro intervalo.</li>
          <li>Os dois podem se misturar: <code>=SOMA(A1:A3;C1;10)</code> soma o bloco A1 a A3, a célula C1 e o número 10.</li></ul>`,
        pratica: `
          <p>A1=1, A2=2, A3=3, B1=10, B2=20, B3=30.</p>
          <ol class="pap">
            <li><code>=SOMA(A1:B2)</code> → bloco A1, A2, B1, B2 → 1+2+10+20 = <b>33</b></li>
            <li><code>=SOMA(A1;B2)</code> → só duas → 1+20 = <b>21</b></li>
            <li><code>=SOMA(A1:A3;B3)</code> → 6+30 = <b>36</b></li>
          </ol>` },
      checar: { q: 'Quantas células existem em A1:B4?', alts: ['2', '4', '8'], c: 2, exp: '2 colunas (A e B) × 4 linhas = 8 células.' },
      voz: { pergunta: 'Explique a diferença entre =SOMA(A1:A4) e =SOMA(A1;A4).', pontos: ['Dois-pontos significa “até”: todas as células do intervalo.', 'Ponto e vírgula significa “e”: só as células citadas.', 'Dei um exemplo com números e os dois resultados.', 'Mencionei que os dois podem ser usados juntos.'] } },

    { id: 'funcoes', titulo: 'Funções mais cobradas', html: `
      <table class="tab">
        <tr><th>Função</th><th>O que faz</th></tr>
        <tr><td><code>SOMA</code></td><td>soma os valores</td></tr>
        <tr><td><code>MÉDIA</code></td><td>média aritmética</td></tr>
        <tr><td><code>MÁXIMO</code> / <code>MÍNIMO</code></td><td>maior / menor valor</td></tr>
        <tr><td><code>CONT.NÚM</code></td><td>conta células com <b>números</b></td></tr>
        <tr><td><code>CONT.VALORES</code></td><td>conta células <b>não vazias</b></td></tr>
        <tr><td><code>SE</code></td><td>teste: <code>=SE(teste; se verdadeiro; se falso)</code></td></tr>
      </table>
      <div class="ex ok"><code>=SE(C1&gt;=5;"Aprovado";"Reprovado")</code><br>C1 = 5 → <b>Aprovado</b> (“maior ou igual”)</div>`,
      jeitos: {
        simples: `
          <p>Função é um <b>ajudante com uma tarefa só</b>. Você chama pelo nome e entrega os dados entre parênteses.</p>
          <p>A função <code>SE</code> faz uma pergunta de sim ou não: “<b>Se</b> a nota for maior ou igual a 5, escreva Aprovado; <b>senão</b>, escreva Reprovado”.</p>`,
        comparacao: `
          <p>É uma <b>máquina de suco</b>: entram as frutas (os argumentos), a máquina faz sempre a mesma coisa, sai o suco (o resultado).</p>
          <p>O <code>SE</code> é uma <b>bifurcação na estrada</b>: placa com a pergunta, um caminho para “sim” e outro para “não”. Só se anda por um deles.</p>`,
        tecnica: `
          <ul><li><code>SE(teste_lógico; valor_se_verdadeiro; valor_se_falso)</code>. Textos vão entre <b>aspas</b>.</li>
          <li>[[operadores|Operadores de comparação]]: <code>=</code> igual, <code>&lt;&gt;</code> diferente, <code>&gt;=</code> maior ou igual, <code>&lt;=</code> menor ou igual.</li>
          <li><code>MÉDIA</code> <b>ignora</b> células vazias e textos, mas <b>conta o zero</b>.</li>
          <li><code>CONT.VALORES</code> conta números, textos, erros e até fórmulas que mostram vazio. Só pula a célula realmente vazia.</li></ul>`,
        pratica: `
          <p>A1=8, A2=<i>vazia</i>, A3=0, A4=“faltou”, A5=10.</p>
          <ol class="pap">
            <li><code>=CONT.NÚM(A1:A5)</code> → 8, 0 e 10 → <b>3</b></li>
            <li><code>=CONT.VALORES(A1:A5)</code> → os três números + “faltou” → <b>4</b></li>
            <li><code>=MÉDIA(A1:A5)</code> → (8+0+10) ÷ 3 = <b>6</b></li>
            <li><code>=SE(A1&gt;=7;"Bom";"Rever")</code> → 8 ≥ 7 é verdade → <b>Bom</b></li>
          </ol>` },
      checar: { q: 'A1=10, A2 está vazia e A3=20. Quanto é =MÉDIA(A1:A3)?', alts: ['10', '15', '30'], c: 1, exp: 'A célula vazia é ignorada: (10+20) ÷ 2 = 15. Se A2 tivesse zero, a média seria 10.' },
      voz: { pergunta: 'Explique a função SE e a diferença entre CONT.NÚM e CONT.VALORES.', pontos: ['SE tem três partes: teste, valor se verdadeiro, valor se falso.', 'As partes são separadas por ponto e vírgula, e textos vão entre aspas.', 'CONT.NÚM conta só números.', 'CONT.VALORES conta tudo o que não está vazio.', 'MÉDIA ignora vazias, mas considera o zero.'] } },

    { id: 'condicionais', titulo: 'Contar e somar com condição', html: `
      <p>Duas funções juntam a ideia do <code>SE</code> com contar ou somar:</p>
      <div class="duo">
        <div class="box ok"><h4><code>CONT.SE</code></h4><p><b>Quantas</b> células atendem à condição?</p><p><code>=CONT.SE(intervalo; condição)</code></p></div>
        <div class="box ok"><h4><code>SOMASE</code></h4><p><b>Quanto</b> somam os valores que atendem à condição?</p><p><code>=SOMASE(intervalo; condição; intervalo_soma)</code></p></div>
      </div>
      <table class="grade"><tr><th></th><th>A (Vara)</th><th>B (Processos)</th></tr>
        <tr><th>1</th><td>Cível</td><td>30</td></tr><tr><th>2</th><td>Criminal</td><td>20</td></tr><tr><th>3</th><td>Cível</td><td>15</td></tr></table>
      <div class="ex ok"><code>=CONT.SE(A1:A3;"Cível")</code> → <b>2</b> <small>(aparece em duas linhas)</small><br><code>=SOMASE(A1:A3;"Cível";B1:B3)</code> → 30 + 15 = <b>45</b></div>
      <p class="dica">Condição com sinal vai entre aspas: <code>"&gt;=8"</code>, <code>"&lt;&gt;0"</code>.</p>`,
      jeitos: {
        simples: `
          <p><code>CONT.SE</code> responde “<b>quantos?</b>”. <code>SOMASE</code> responde “<b>quanto dá a soma?</b>”.</p>
          <p>Na tabela: quantas linhas são “Cível”? Duas. Quantos processos elas têm juntas? 45.</p>`,
        comparacao: `
          <p>Em uma <b>gaveta de notas fiscais</b>: CONT.SE conta quantas são de mercado; SOMASE soma o valor das que são de mercado. Nas duas, você primeiro separa e só depois conta ou soma.</p>`,
        tecnica: `
          <ul><li>No <code>SOMASE</code>, o 1º argumento é onde está a <b>condição</b>; o 3º é onde estão os <b>valores a somar</b>.</li>
          <li>O 3º argumento é opcional: <code>=SOMASE(B1:B3;"&gt;=20")</code> testa e soma a própria coluna B (30+20 = 50).</li>
          <li>Maiúsculas e minúsculas não fazem diferença na condição.</li>
          <li>Para várias condições, existem <code>CONT.SES</code> e <code>SOMASES</code>.</li></ul>`,
        pratica: `
          <p>Com a tabela acima, quantos registros têm 20 processos ou mais?</p>
          <ol class="pap">
            <li>A pergunta é “quantos?” → <code>CONT.SE</code>.</li>
            <li>Os números estão na coluna B → <code>B1:B3</code>.</li>
            <li>Condição “20 ou mais” → <code>"&gt;=20"</code>.</li>
            <li><code>=CONT.SE(B1:B3;"&gt;=20")</code> → 30 e 20 → <b>2</b>.</li>
          </ol>` },
      checar: { q: 'Com B1=30, B2=20 e B3=15, quanto é =CONT.SE(B1:B3;">15")?', alts: ['2', '3', '50'], c: 0, exp: 'Maiores que 15: 30 e 20 → 2. O 15 não entra (seria “>=15”) e 50 é a soma, não a contagem.' },
      voz: { pergunta: 'Explique a diferença entre CONT.SE e SOMASE com um exemplo do seu dia a dia.', pontos: ['CONT.SE conta quantas células atendem à condição.', 'SOMASE soma os valores que atendem à condição.', 'A condição com sinal vai entre aspas.', 'No SOMASE, o último intervalo é o que será somado.', 'Dei um exemplo próprio.'] } },

    { id: 'referencias', titulo: 'Referências: relativa × absoluta', html: `
      <p>Ao <b>copiar</b> uma fórmula, as referências mudam, a menos que estejam <b>travadas com $</b>.</p>
      <table class="tab">
        <tr><th>Tipo</th><th>Exemplo</th><th>Ao copiar</th></tr>
        <tr><td>Relativa</td><td><code>B2</code></td><td>muda (B3, B4…)</td></tr>
        <tr><td>Absoluta</td><td><code>$F$1</code></td><td>fica sempre F1</td></tr>
        <tr><td>Mista</td><td><code>$F1</code> ou <code>F$1</code></td><td>trava só coluna ou só linha</td></tr>
      </table>
      <div class="ex ok">Em C2: <code>=B2*$F$1</code> → copiada para C3: <code>=B3*$F$1</code></div>
      <p class="dica">Atalho para travar: tecla <b>F4</b> depois de digitar a referência.</p>`,
      jeitos: {
        simples: `
          <p>Quando você copia uma fórmula para baixo, o Excel faz os endereços <b>andarem junto</b>: B2 vira B3, B4…</p>
          <p>Às vezes um endereço precisa ficar parado, como a célula que guarda a taxa de juros. O <code>$</code> é o <b>cadeado</b>: o que vem logo depois dele não muda.</p>`,
        comparacao: `
          <p><b>Relativa</b> é “a casa <i>ao lado da minha</i>”: se eu me mudo, a casa ao lado é outra. <b>Absoluta</b> é “Rua das Flores, 10”: não importa onde eu esteja, é sempre o mesmo endereço.</p>`,
        tecnica: `
          <p>O <code>$</code> trava <b>o que vem logo depois</b> dele:</p>
          <table class="tab"><tr><th>Referência</th><th>Coluna</th><th>Linha</th><th>Copiada 1 para a direita e 1 para baixo</th></tr>
            <tr><td><code>A1</code></td><td>livre</td><td>livre</td><td><code>B2</code></td></tr>
            <tr><td><code>$A1</code></td><td>travada</td><td>livre</td><td><code>$A2</code></td></tr>
            <tr><td><code>A$1</code></td><td>livre</td><td>travada</td><td><code>B$1</code></td></tr>
            <tr><td><code>$A$1</code></td><td>travada</td><td>travada</td><td><code>$A$1</code></td></tr></table>
          <p>Isso vale para <b>copiar</b> (Ctrl+C) e para a alça de preenchimento. Ao <b>recortar</b> (Ctrl+X) e colar, a fórmula não muda.</p>
          <p>A tecla <b>F4</b> alterna entre as quatro formas.</p>`,
        pratica: `
          <p><code>=B2*$F$1</code> está em C2 e foi copiada para <b>D5</b>. Como fica?</p>
          <ol class="pap">
            <li>Deslocamento: de C para D = <b>1 coluna</b>; de 2 para 5 = <b>3 linhas</b>.</li>
            <li>B2 é livre: B+1 = C; 2+3 = 5 → <code>C5</code>.</li>
            <li><code>$F$1</code> está travada → continua.</li>
            <li>Resultado: <code>=C5*$F$1</code>.</li>
          </ol>` },
      checar: { q: 'A fórmula =A$1 está em B1 e é copiada para C2. Como fica?', alts: ['=B$1', '=A$1', '=B$2'], c: 0, exp: 'A coluna está livre: A vira B. A linha está travada pelo $: continua 1.' },
      voz: { pergunta: 'Explique para que serve o $ em uma fórmula e dê um exemplo em que ele é necessário.', pontos: ['Ao copiar, a referência relativa muda.', 'O $ trava a coluna, a linha ou as duas.', '$F$1 é absoluta; $F1 e F$1 são mistas.', 'F4 é o atalho.', 'Dei um exemplo (como uma taxa usada em várias linhas).'] } },

    { id: 'erros', titulo: 'O que o Excel quer dizer com cada erro', html: `
      <p>Cada mensagem de erro aponta para uma causa. A prova mostra a mensagem e pergunta o motivo, ou o contrário.</p>
      <table class="tab">
        <tr><th>Mensagem</th><th>O que aconteceu</th><th>Exemplo</th></tr>
        <tr><td><code>#DIV/0!</code></td><td>divisão por zero ou por célula vazia</td><td><code>=A1/0</code></td></tr>
        <tr><td><code>#NOME?</code></td><td>nome que o Excel não reconhece</td><td><code>=SOMAR(A1:A3)</code></td></tr>
        <tr><td><code>#VALOR!</code></td><td>tipo errado, como texto em uma conta</td><td><code>="abc"+1</code></td></tr>
        <tr><td><code>#REF!</code></td><td>a célula usada na fórmula foi excluída</td><td>apagou a coluna usada</td></tr>
        <tr><td><code>#N/D</code></td><td>valor procurado não foi encontrado</td><td>comum em <code>PROCV</code></td></tr>
        <tr><td><code>#####</code></td><td>coluna estreita: <b>não é erro de cálculo</b></td><td>alargue a coluna</td></tr>
      </table>
      <p class="dica">Pegadinha clássica: <code>#####</code> se resolve aumentando a largura da coluna, sem mexer na fórmula.</p>`,
      jeitos: {
        simples: `
          <p>Leia a mensagem como uma frase curta do Excel:</p>
          <ul><li><code>#NOME?</code> “não conheço esse nome”;</li><li><code>#REF!</code> “a célula que eu usava sumiu”;</li><li><code>#N/D</code> “procurei e não achei”;</li><li><code>#####</code> “não cabe aqui”.</li></ul>`,
        comparacao: `
          <p>São como <b>luzes no painel do carro</b>: cada uma indica onde olhar. <code>#####</code> nem é defeito: é o visor pequeno demais para o número.</p>`,
        tecnica: `
          <ul><li><code>#NOME?</code> também aparece quando se esquecem as aspas de um texto: <code>=SE(A1&gt;5;Sim;Não)</code>.</li>
          <li><code>#N/D</code> = “não disponível”.</li>
          <li><code>#####</code> também aparece em datas ou horas negativas.</li>
          <li><code>SEERRO(fórmula; valor_se_erro)</code> troca a mensagem por outra: <code>=SEERRO(A1/B1;0)</code> mostra 0 quando a divisão falha.</li></ul>`,
        pratica: `
          <p>A célula mostra <code>#NOME?</code> em <code>=SOMMA(A1:A3)</code>. Como investigar?</p>
          <ol class="pap">
            <li>#NOME? → algum <b>nome</b> está errado.</li>
            <li>A função se chama <code>SOMA</code>, com um “M” só.</li>
            <li>Corrija para <code>=SOMA(A1:A3)</code>.</li>
          </ol>` },
      checar: { q: 'Uma célula mostra ##### no lugar de um valor. O que fazer primeiro?', alts: ['Refazer a fórmula', 'Aumentar a largura da coluna', 'Apagar a célula de referência'], c: 1, exp: 'O número existe, só não cabe na largura atual da coluna.' },
      voz: { pergunta: 'Explique o que significam pelo menos quatro mensagens de erro do Excel.', pontos: ['#DIV/0!: divisão por zero ou célula vazia.', '#NOME?: nome de função escrito errado ou texto sem aspas.', '#VALOR!: tipo de dado errado na conta.', '#REF!: a célula referenciada foi excluída.', '#####: a coluna está estreita, não é erro de cálculo.'] } }
  ],
  // Cartões e questões: acrescente sempre no FIM da lista. O progresso salvo usa a posição de cada item.
  cartoes: [
    ['Com o que toda fórmula do Excel começa?', 'Com o sinal de igual (=).'],
    ['=SOMA(A1:A4) × =SOMA(A1;A4)', 'A1:A4 soma o intervalo inteiro (A1 a A4). A1;A4 soma só as duas células A1 e A4.'],
    ['Ordem das operações no Excel', 'Parênteses → potência → multiplicação e divisão → soma e subtração (esquerda para a direita no mesmo nível).'],
    ['CONT.NÚM × CONT.VALORES', 'CONT.NÚM conta só células com números. CONT.VALORES conta células não vazias (qualquer conteúdo).'],
    ['Sintaxe da função SE', '=SE(teste; valor se verdadeiro; valor se falso)'],
    ['O que o $ faz em $F$1?', 'Trava a referência (coluna e linha): ao copiar a fórmula, continua F1.'],
    ['Qual separador de argumentos no Excel em português?', 'Ponto e vírgula (;).'],
    ['CONT.SE × SOMASE', 'CONT.SE conta quantas células atendem à condição. SOMASE soma os valores que atendem à condição.'],
    ['O que significa ##### em uma célula?', 'A coluna está estreita demais para mostrar o número. Basta alargá-la.'],
    ['O que significa #NOME?', 'O Excel não reconheceu um nome: função escrita errada ou texto sem aspas.'],
    ['A função MÉDIA considera células vazias? E o zero?', 'Ignora as vazias, mas inclui o zero no cálculo.'],
    ['=A$1 copiada uma coluna à direita e uma linha abaixo', 'Vira =B$1: a coluna anda, a linha está travada.']
  ],
  questoes: [
    { q: 'Em uma planilha do Excel, as células A1, A2, A3 e A4 contêm, respectivamente, os valores 10, 20, 30 e 40. O resultado da fórmula `=SOMA(A1;A4)` é:',
      alts: ['100', '50', '40', '70', '#VALOR!'],
      correta: 1,
      exp: ['Errada. 100 seria a soma de todas: 10 + 20 + 30 + 40. Para isso, a fórmula teria dois-pontos: =SOMA(A1:A4). Aqui há ponto e vírgula.', 'Correta. O ponto e vírgula quer dizer “e”: some A1 e A4, só essas duas. Conta: 10 + 40 = 50. Já os dois-pontos querem dizer “até”: A1:A4 é de A1 até A4. Essa troca de sinal é uma das pegadinhas mais comuns da prova.', 'Errada. 40 é só o valor de A4. Falta somar o 10 de A1.', 'Errada. 70 é 10 + 20 + 40, com a A2 incluída por engano. A fórmula cita só A1 e A4.', 'Errada. #VALOR! aparece quando se faz conta com texto. Aqui as células têm números, e a fórmula está bem escrita.'] },
    { q: 'Considere que as células B1, B2 e B3 contêm os valores 6, 4 e 8, respectivamente. O resultado de `=MÉDIA(B1:B3)` é:',
      alts: ['4', '5', '6', '8', '18'],
      correta: 2,
      exp: ['Errada. 4 é só o valor de B2, o menor dos três.', 'Errada. 5 é a média de 6 e 4, só as duas primeiras. O intervalo B1:B3 vai até B3, então o 8 também entra.', 'Correta. Média é somar tudo e dividir pela quantidade. Passo a passo: 1º) some: 6 + 4 + 8 = 18. 2º) conte os valores: 3. 3º) divida: 18 ÷ 3 = 6. A função MÉDIA faz isso sozinha.', 'Errada. 8 é o maior valor, que seria o resultado de =MÁXIMO(B1:B3).', 'Errada. 18 é a soma, o resultado de =SOMA(B1:B3). Falta dividir por 3.'] },
    { q: 'O resultado da fórmula `=2+3*4^2/8`, digitada em uma célula do Excel, é:',
      alts: ['6', '8', '10', '14', '26'],
      correta: 1,
      exp: ['Errada. 6 é só a parte 3*4^2/8. Falta somar o 2 do começo.', 'Correta. Siga a ordem: potência, depois multiplicação e divisão, e por último a soma. 1º) 4^2 = 4 × 4 = 16. 2º) 3 × 16 = 48. 3º) 48 ÷ 8 = 6. 4º) 2 + 6 = 8. O sinal ^ é a potência, e a multiplicação e a divisão são feitas da esquerda para a direita.', 'Errada. 10 aparece quando se soma primeiro: (2 + 3) × 16 ÷ 8 = 10. Sem parênteses, a soma fica por último.', 'Errada. 14 é 2 + 3 × 4, sem a potência e sem a divisão por 8. Todas as partes da fórmula precisam entrar.', 'Errada. 26 é 2 + 24, conta de quem trata 4^2 como 4 × 2 = 8 e ainda esquece a divisão por 8. Potência é 4 × 4 = 16.'] },
    { q: 'Na célula C1 está digitado o valor 5. O resultado da fórmula `=SE(C1>=5;"Aprovado";"Reprovado")` é:',
      alts: ['Aprovado', 'Reprovado', 'VERDADEIRO', '#NOME?', '5'],
      correta: 0,
      exp: ['Correta. Leia o SE em três partes: teste; se sim; se não. 1º) o teste é C1>=5. 2º) C1 vale 5, e >= quer dizer “maior ou igual”; 5 é igual a 5, então o teste é verdadeiro. 3º) sendo verdadeiro, aparece a segunda parte: Aprovado.', 'Errada. “Reprovado” só apareceria se C1 fosse menor que 5. O sinal >= inclui o próprio 5; se fosse só >, aí sim daria Reprovado.', 'Errada. VERDADEIRO é o resultado do teste sozinho, como em =C1>=5. O SE troca esse resultado pelo texto escolhido.', 'Errada. #NOME? apareceria com a função escrita errado ou com os textos sem aspas. Aqui está tudo certo.', 'Errada. O 5 é usado só no teste. O SE mostra um dos dois textos, e não o valor da célula.'] },
    { q: 'A fórmula `=B2*$F$1` foi digitada na célula C2 e depois copiada para a célula C3. A fórmula resultante em C3 é:',
      alts: ['=B2*$F$1', '=B3*$F$1', '=B3*$F$2', '=B3*F2', '=C3*$F$1'],
      correta: 1,
      exp: ['Errada. B2 não tem cifrão, então está solta e acompanha a cópia: uma linha para baixo, vira B3.', 'Correta. De C2 para C3 é uma linha para baixo. B2 está solta e vira B3. $F$1 tem cifrão na coluna e na linha, então não muda. Imagine o cifrão como um cadeado: ele tranca o que vem logo depois.', 'Errada. O cifrão antes do 1 tranca a linha. $F$1 continua $F$1 em qualquer cópia.', 'Errada. O cifrão não some ao copiar, e a linha 1 continua travada: $F$1, e não F2.', 'Errada. A cópia foi para baixo, e isso só muda a linha. A letra B só mudaria se a cópia fosse para o lado.'] },
    { q: 'As células A1 a A5 contêm, respectivamente, os valores 10, 5, 8, 5 e 12. O resultado de `=CONT.SE(A1:A5;">=8")` é:',
      alts: ['1', '2', '3', '5', '30'],
      correta: 2,
      exp: ['Errada. Há mais de um valor que serve: 10, 8 e 12.', 'Errada. Ficou de fora o 8. O sinal >= quer dizer “maior ou igual”, então o próprio 8 conta.', 'Correta. CONT.SE conta quantas células atendem à condição. Teste uma a uma: 10 sim; 5 não; 8 sim (é igual); 5 não; 12 sim. São 3. A condição fica entre aspas, com o sinal junto: “>=8”.', 'Errada. 5 é o total de células do intervalo. A função conta só as que atendem à condição.', 'Errada. 30 é a soma dos que servem (10 + 8 + 12), o que faria a SOMASE. CONT.SE diz quantos são, e não quanto somam.'] },
    { q: 'A célula A1 contém 10, a A2 está vazia e a A3 contém 20. O resultado de `=MÉDIA(A1:A3)` é:',
      alts: ['10', '15', '20', '30', '#DIV/0!'],
      correta: 1,
      exp: ['Errada. 10 seria 30 ÷ 3, contando a célula vazia. A MÉDIA ignora as vazias. Se A2 tivesse um zero digitado, aí sim o resultado seria 10.', 'Correta. A MÉDIA olha só as células com número. 1º) soma: 10 + 20 = 30. 2º) quantas têm número? Duas, porque A2 está vazia. 3º) 30 ÷ 2 = 15. Guarde: vazia não conta; zero conta.', 'Errada. 20 é o maior valor, que seria o resultado de =MÁXIMO(A1:A3).', 'Errada. 30 é a soma. Falta dividir por 2.', 'Errada. #DIV/0! só apareceria se nenhuma célula tivesse número, pois não haveria por quanto dividir. Aqui há dois números.'] },
    { q: 'Em uma planilha, a célula A1 contém 50 e a célula B1 contém 0. A fórmula `=A1/B1` exibe:',
      alts: ['0', '50', '#NOME?', '#DIV/0!', '#####'],
      correta: 3,
      exp: ['Errada. Zero seria o resultado do contrário, 0 ÷ 50. Aqui é 50 ÷ 0, que não tem resultado.', 'Errada. 50 seria o resultado de 50 ÷ 1. Dividir por zero não é o mesmo que não dividir.', 'Errada. #NOME? indica um nome que o Excel não conhece, como função escrita errado. Aqui há só dois endereços e uma barra.', 'Correta. Dividir por zero é impossível: não dá para repartir 50 em zero partes. O Excel avisa com #DIV/0!, que se lê “divisão por zero”. O mesmo erro aparece se a célula de baixo da divisão estiver vazia.', 'Errada. ##### indica coluna estreita demais para mostrar o número. Basta alargá-la; não é erro de conta.'] },
    { q: 'A fórmula `=$A1+B$1` foi digitada na célula C1 e copiada para a célula D3. A fórmula resultante em D3 é:',
      alts: ['=$A1+B$1', '=$A3+C$1', '=$B3+C$1', '=$A3+B$1', '=$A3+C$3'],
      correta: 1,
      exp: ['Errada. Só não muda o que tem cifrão. Em $A1 a linha está solta, e em B$1 a coluna está solta, então as duas partes mudam.', 'Correta. De C1 para D3 anda-se 1 coluna para a direita e 2 linhas para baixo. Veja cada parte: $A1 tem a coluna travada e a linha solta: 1 + 2 = 3, vira $A3. B$1 tem a linha travada e a coluna solta: B vira C, fica C$1. Resultado: =$A3+C$1.', 'Errada. O cifrão antes do A tranca a coluna. $A continua $A em qualquer cópia, e não vira $B.', 'Errada. Em B$1, a coluna não tem cifrão antes dela. Como a cópia foi uma coluna para a direita, o B vira C.', 'Errada. Em B$1, o cifrão está antes do 1, então a linha fica travada em 1 e não vira 3.'] },
    { q: 'Considere A1 = 5, A2 = “TJSP”, A3 vazia, A4 = 0 e A5 = 12. As fórmulas `=CONT.NÚM(A1:A5)` e `=CONT.VALORES(A1:A5)` resultam, respectivamente, em:',
      alts: ['2 e 3', '2 e 4', '3 e 5', '4 e 3', '3 e 4'],
      correta: 4,
      exp: ['Errada. O zero de A4 foi esquecido nas duas. Zero é um número digitado, e não uma célula vazia.', 'Errada. A segunda está certa, mas a primeira esqueceu o zero. Números: 5, 0 e 12, ou seja, 3.', 'Errada. A primeira está certa, mas o 5 contou também a A3, que está vazia. CONT.VALORES conta só as preenchidas.', 'Errada. Os números estão trocados. A quantidade de números nunca passa da quantidade de células preenchidas.', 'Correta. CONT.NÚM conta só números: 5, 0 e 12 = 3. CONT.VALORES conta tudo o que está preenchido, número ou texto: 5, TJSP, 0 e 12 = 4. A A3, vazia, não entra em nenhuma.'] }
  ]
};

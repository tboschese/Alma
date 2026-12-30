# ALMA · Relatório de testes de mesa v0.3

**30 de dezembro de 2026 · Semente 29122026 · 119.352 duelos simulados**

## Decisão de design

Mantenha o Presságio cumprido, a guarda baixa, o Eclipse fixo e o baralho com três cartas de cada naipe. Nas tabelas, **Base** é o jogo sem o Eclipse. No confronto direto de 1.200 partidas da versão base, o agente que decide quando preparar conseguiu 72,63% dos pontos contra o que sempre joga imediatamente. Isso justifica testar a decisão com pessoas. Um agente limitado pode deixar de ver um contra-ataque que um jogador encontraria.

**Por que o Presságio cumprido.** A primeira revisão foi medida com um agente que preparava demais. Com um agente mais atento, que pesa várias respostas do rival, o Presságio caiu para 18% das jogadas e decidir quando preparar rendia só 56,6% dos pontos contra jogar sempre agora. A decisão central do jogo quase não importava. Com 1 de ataque e 1 de escudo na rodada em que o Presságio resolve, como era na segunda revisão, ele voltou a um terço das jogadas. Na mesma medição à parte, as trocas de liderança por duelo foram de 2,7 para 4,3 e as vitórias de quem esteve 5 ou mais de vida atrás, de 26% para 44%. Essas duas medidas agora fazem parte desta bateria, na tabela abaixo.

**Por que a guarda baixa.** Com o Presságio cumprido, preparar passou de raro a quase obrigatório. Na terceira revisão, com o Eclipse, o agente que prepara sempre que pode fazia 63,01% dos pontos e o que joga sempre agora, 40,63%. Preparar era a resposta certa em quase toda rodada, e a escolha ficava óbvia. A quarta revisão deu preço aos dois caminhos. O Presságio cumprido passou a valer 2 de ataque e 1 de escudo, e quem prepara fica de guarda baixa: o golpe que receber naquela rodada causa 1 a mais. Dez cartas passaram a pagar pelo momento em que são jogadas, com as expressões Sozinha e Contra um naipe, ao lado do Como Presságio que já existia, e outras nove tiveram os números ajustados. Agora os dois planos fixos ficam lado a lado, com 54,33% para quem sempre prepara e 57,86% para quem sempre joga agora, e quem decide a cada rodada continua muito à frente, com 82,76%.

**O tamanho dos golpes.** O preço da guarda baixa aparece nos golpes grandes. Numa simulação à parte, de 4.000 duelos entre agentes de leitura com baralhos sorteados, os golpes de 12 ou mais passaram de 0,3% para 1,8% das rodadas de cada lado, e os duelos decididos até a rodada 5, de 1,9% para 5,9%. Todo golpe desse tamanho vem de duas cartas, o Presságio cumprido e a carta jogada com ele, e 86% deles caem em quem preparou naquela mesma rodada. A ameaça é pública, porque o Presságio do rival fica à vista na mesa. Por isso a partida avisa, na linha de apoio sob a mão, quando o rival vai cumprir um Presságio. O Aprendiz de Fogo, a carta que mais aparecia nesses golpes, voltou a causar 5 com Espadas. Medimos também subir o escudo do Presságio cumprido e não somar a guarda baixa ao Presságio: as duas saídas cortam mais golpes grandes, mas a primeira desequilibra os Regentes de defesa e a segunda deixa a escolha da rodada mais óbvia.

**Por que a quinta revisão.** As cartas e os poderes faziam contas parecidas: quase tudo causava 3, ou 5 com alguma condição. A quinta revisão reescreveu 21 cartas e 13 Regentes para criar viradas com o que a rodada já tem: o dano da rodada anterior, a rodada par ou ímpar, a outra carta que resolve junto e o Presságio do rival, que agora pode ser adiado, copiado ou escondido. Nenhum passo novo entrou na rodada. Numa simulação à parte, de 3.000 duelos entre agentes de leitura com baralhos sorteados, o ritmo quase não mudou. Os duelos passaram de 9,7 para 9,2 rodadas. As vitórias de quem esteve 5 ou mais de vida atrás foram de 59,8% para 60,6%. Os dois planos fixos seguem lado a lado. O custo aparece no começo do duelo: os decididos até a rodada 6 foram de 12,2% para 16,1%, e os golpes de 12 ou mais, de 1,9% para 2,4% das rodadas de cada lado, porque o conjunto novo tem menos cura. Entre os Regentes, O Mago ficou para trás: o poder dele não mudou e as outras cartas ganharam mais com a revisão. Um ponto a mais no poder dele vale uns 10 pontos de resultado, e nenhuma das seis variantes medidas parou perto de 50%. A simulação não diz se uma carta é interessante de jogar. Isso pede partidas entre pessoas.

O principal risco da versão base é chegar ao fim do baralho com os dois vivos, o que acontece em 20,07% dos duelos sem o Eclipse. A partir da rodada 9, o Eclipse tira 3 de vida de cada um ao fim de toda rodada em que os dois ainda estão de pé, e leva quase todo duelo a terminar por queda. Na revisão anterior, 17,1% dos duelos com Eclipse ainda chegavam ao fim das cartas, quase todos entre baralhos só de cura e escudo. A exigência de três cartas de cada naipe tirou esses baralhos do jogo. O custo do Eclipse é a queda dupla: os dois caem na mesma rodada em 22,76% dos duelos, e o vencedor sai da comparação da vida negativa ou da rodada extra, algo que precisa ser compreensível na tela. Na revisão anterior eram 29,2%. Desde então o Eclipse deixou de cair na rodada em que as cartas já derrubaram alguém, e vence quem derrubou o rival primeiro. As linhas abaixo separam as quedas duplas resolvidas sem rodada extra das que levam à rodada extra.

| Medida | Base | Eclipse |
|---|---:|---:|
| Duelos | 36.576 | 36.576 |
| Média de rodadas | 10,63 | 9,14 |
| Mediana | 10 | 9 |
| Percentil 95 | 16 | 13 |
| Máximo observado | 17 | 17 |
| Cartas esgotadas com ambos vivos | 7.339 (20,07%) | 43 (0,12%) |
| Uma queda | 22.911 (62,64%) | 28.208 (77,12%) |
| Queda dupla sem rodada extra | 4.904 (13,41%) | 6.159 (16,84%) |
| Encerramento na rodada extra | 1.422 (3,89%) | 2.166 (5,92%) |
| Empates em qualquer tipo de fim | 940 (2,57%) | 513 (1,4%) |
| Trocas de liderança por duelo | 3,54 | 3,05 |
| Vitória de quem esteve 5 ou mais de vida atrás | 21.430 (58,59%) | 20.201 (55,23%) |
| Última rodada começou com até 3 de vida de diferença | 19.241 (52,61%) | 20.642 (56,44%) |

A linha de empates se sobrepõe às quatro categorias de fim. As três últimas linhas medem o ritmo: uma troca de liderança é contada quando, ao fim de uma rodada, quem tem mais vida deixa de ser o mesmo. Uma escolha simultânea de 20 segundos em cada uma de 17 rodadas ocuparia 5 min 40 s. Esse cálculo exclui apresentação, conexão, acessibilidade e animações. A meta de dez minutos precisa de medição humana.

## Cobertura de resolução

Foram verificadas **17.888.640 configurações**. Cada uma também foi resolvida invertendo os lados. A conta não duplica as inversões. O teste verifica simetria de todos os campos decisivos, teto de vida, memória de dano, reflexão limitada ao bloqueio, conservação da transferência e relação entre ataque, bloqueio e dano. As asserções de resultado conhecido ficam em regras.test.js.

| Conjunto | Configurações | Falhas | Ataque máximo | Dano recebido máximo |
|---|---:|---:|---:|---:|
| 22x22 Regentes e 56x56 Presentes R1 | 1.517.824 | 0 | 7 | 7 |
| 22x22 Regentes e 56x56 Presentes R9 | 1.517.824 | 0 | 8 | 8 |
| 22x22 Regentes e 56x56 Presentes R8 | 1.517.824 | 0 | 8 | 8 |
| Dois pares ordenados distintos | 9.486.400 | 0 | 15 | 14 |
| Um par contra uma carta por Regente | 3.794.560 | 0 | 16 | 15 |
| Preparação contra Presente e preparação | 54.208 | 0 | 9 | 9 |

- As três primeiras linhas cruzam 484 duplas ordenadas de Regentes, inclusive iguais, com 3.136 pares de cartas. A rodada 1 usa 20 contra 20. A 9 usa 5 contra 14 e dano anterior nos dois lados. A 8 usa 13 contra 7 e dano prévio só no segundo. Nas duas últimas situações há Passado e o Imperador traz escudo.
- Dois pares cobrem 3.080 combinações ordenadas de Presságio e Presente de cada lado, sem repetição dentro do par. O Mago tem 9 de vida e O Sol 19 na rodada 6. Ambos sofreram dano. Esses estados exercitam o cálculo local de efeitos e podem incluir histórias sintéticas.
- O terceiro bloco de confrontos usa cada Regente com um par contra o Imperador que joga uma única carta na rodada 7. O último alterna preparação e resposta. Nenhum desses testes percorre todas as mãos, históricos, regentes e baralhos simultaneamente.
- Os duelos completos validam a legalidade das ações, a conservação de 16 cartas únicas por jogador a cada rodada, o encerramento em até 17 rodadas e se todos os Menores chegaram a resolver ao menos uma vez em cada variante. Simetria isolada não comprova os números de uma regra.

## Regentes

Com o Eclipse, A Morte obteve 54,54% dos pontos e O Mago obteve 44,79%. Estes números já incluem as cinco revisões de equilíbrio. Na quarta, a faixa ia de 46,3% (O Mundo) a 54,54% (A Morte). Na terceira, a faixa ia de 43,85% (A Imperatriz) a 55,06% (O Julgamento). No primeiro relatório, a faixa com o Eclipse ia de 38,52% (O Sol) a 64,66% (O Mago). O agente de agora é mais atento que o daquele relatório, então os números não se comparam ponto a ponto. A coluna da base serve só de referência, porque o Eclipse faz parte da regra. A tabela está ordenada pelos pontos com o Eclipse.

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| A Morte | 2.016 | 54,99% | 54,54% | 33,73% |
| O Mundo | 2.016 | 54,41% | 53,27% | 33,9% |
| A Força | 2.016 | 51,34% | 52,5% | 34,23% |
| A Estrela | 2.016 | 45,66% | 51,98% | 33,74% |
| O Sol | 2.016 | 48,21% | 51,84% | 35,41% |
| O Julgamento | 2.016 | 47,82% | 51,54% | 35,72% |
| A Torre | 2.016 | 53,5% | 51,41% | 33,49% |
| A Justiça | 2.016 | 50,69% | 50,84% | 34,25% |
| O Enforcado | 2.016 | 52,9% | 50,82% | 34,97% |
| A Roda da Fortuna | 2.016 | 52,85% | 50,4% | 31,74% |
| O Diabo | 2.016 | 52,46% | 50,25% | 34,55% |
| Os Enamorados | 2.016 | 51,54% | 50,1% | 39% |
| O Carro | 2.016 | 50,84% | 49,85% | 31,09% |
| O Imperador | 2.016 | 51,36% | 49,5% | 33,29% |
| O Hierofante | 2.016 | 50,87% | 49,48% | 35,09% |
| A Lua | 2.016 | 51,31% | 49,38% | 38,49% |
| A Imperatriz | 2.016 | 46,18% | 49,31% | 34,59% |
| A Temperança | 2.016 | 45,41% | 48,41% | 35,85% |
| O Louco | 2.016 | 48,41% | 46,85% | 34,46% |
| A Sacerdotisa | 2.016 | 48,04% | 46,7% | 30,92% |
| O Eremita | 2.016 | 47,32% | 46,23% | 31,83% |
| O Mago | 2.016 | 43,87% | 44,79% | 37,41% |

## Baralhos prontos

Cada Regente tem um baralho pronto de 16 cartas, com as quatro cartas-chave dele. Aqui os 22 jogam todos contra todos, cada um com o seu baralho: 231 pares, 200 duelos por par com o Eclipse e agentes de leitura, 46.200 duelos. O Imperador fez 51,74% dos pontos e A Lua, 47,07%. Os baralhos foram ajustados carta a carta para ficar nessa faixa e para nenhuma carta entrar em mais de dez deles. A média esconde confrontos que pendem para um lado: 3 dos 231 pares ficaram fora de 30% a 70%, e nenhum fora de 25% a 75%. Com 200 duelos, cada par tem uns 3 pontos de incerteza, e a conta dos pares de fora sai um pouco maior do que é. As duas últimas colunas mostram o rival mais difícil e o mais fácil de cada baralho.

| Baralho de | Pontos | Rival mais difícil | Rival mais fácil |
|---|---:|---|---|
| O Imperador | 51,74% | A Torre (37%) | A Estrela (61,25%) |
| O Mundo | 51,27% | A Torre (40,75%) | O Eremita (61%) |
| O Louco | 50,98% | Os Enamorados (41,75%) | A Roda da Fortuna (63%) |
| A Justiça | 50,98% | O Eremita (30,25%) | A Imperatriz (70,25%) |
| O Diabo | 50,86% | A Estrela (38%) | O Eremita (67,25%) |
| O Sol | 50,83% | Os Enamorados (36%) | O Enforcado (62%) |
| O Julgamento | 50,63% | O Eremita (30%) | A Torre (64,25%) |
| A Estrela | 50,3% | O Imperador (38,75%) | O Enforcado (64,5%) |
| A Temperança | 50,29% | A Roda da Fortuna (35,25%) | A Lua (63,5%) |
| A Imperatriz | 50,21% | A Justiça (29,75%) | A Lua (65,5%) |
| O Mago | 50,19% | O Eremita (30,75%) | A Roda da Fortuna (64,5%) |
| O Carro | 50,19% | A Lua (35%) | O Eremita (71%) |
| A Torre | 49,93% | O Enforcado (34,5%) | O Imperador (63%) |
| A Força | 49,89% | O Julgamento (39%) | Os Enamorados (62,5%) |
| A Sacerdotisa | 49,73% | O Hierofante (37,25%) | O Eremita (63,75%) |
| O Eremita | 49,68% | A Roda da Fortuna (26%) | O Julgamento (70%) |
| A Roda da Fortuna | 49,55% | O Mago (35,5%) | O Eremita (74%) |
| Os Enamorados | 49,54% | O Enforcado (32%) | A Lua (67%) |
| O Hierofante | 48,98% | A Morte (35%) | A Sacerdotisa (62,75%) |
| O Enforcado | 48,79% | A Estrela (35,5%) | Os Enamorados (68%) |
| A Morte | 48,39% | A Imperatriz (36,5%) | O Hierofante (65%) |
| A Lua | 47,07% | Os Enamorados (33%) | O Carro (65%) |

## Estratégias

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| Leitura | 3.600 | 82,97% | 82,76% | 35,64% |
| Imediato | 3.600 | 50,08% | 57,86% | 0% |
| Sempre preparar | 3.600 | 57,56% | 54,33% | 50,87% |
| Sorteio | 3.600 | 9,39% | 5,04% | 34,54% |

**Imediato** escolhe o Presente. **Sempre preparar** escolhe o Presságio quando legal. **Leitura** compara os dois momentos. Os três pontuam cada jogada contra quatro respostas possíveis do rival, com pesos fixos: um ataque simples, um ataque que ignora escudo, um escudo e uma cura. Se o rival não tem Presságio em resolução, consideram também que ele pode preparar um. Para avaliar a preparação, somam a rodada atual com a seguinte, em que o Presságio resolve ao lado da melhor parceira da mão, e descontam um custo fixo de espera. Essa aproximação não blefa e subestima cartas que ignoram escudo quando preparadas. **Sorteio** escolhe uniformemente entre ações legais, incluindo trocas do Louco. Os agentes sabem qual Presságio foi anunciado, não consultam a mão rival e não aprendem com as partidas. Preparo é a fração de ações de mão usadas para preparar.

## Composição de baralhos

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| Sustento | 3.600 | 52,72% | 51,18% | 34,7% |
| Livre | 3.600 | 49,46% | 50,68% | 34,32% |
| Misto | 3.600 | 49,44% | 49,74% | 34,24% |
| Pressão | 3.600 | 48,38% | 48,4% | 33,78% |

Cada número representa a quantidade de Espadas, Copas, Ouros e Paus, nessa ordem. Misto usa 4/4/4/4, Pressão usa 5/3/3/5 e Sustento usa 3/5/5/3. Livre sorteia 16 cartas distintas com pelo menos três de cada naipe, como a regra de montagem pede.

## Como repetir e interpretar

Cada variante reúne três experiências. No teste de Regentes, 231 pares distintos jogam com 48 conjuntos de baralhos em duas posições, usando Leitura. São 22.176 duelos. No teste de estratégia, seis pares jogam 600 cenários duas vezes com os planos trocados. No teste de baralhos, seis pares jogam 600 cenários trocando os Regentes e mantendo os baralhos. Cada experiência adicional soma 7.200 duelos. As duas variantes usam os mesmos sorteios iniciais de baralhos e Regentes. As escolhas posteriores podem divergir.

Cada vitória vale 1, empate 0,5 e derrota 0. Os percentuais são pontos sobre os pontos possíveis. Os conjuntos são pareados, têm baralhos aleatórios e compartilham um motor. Não representam probabilidades de vitória de jogadores humanos.

No VS Code, execute a tarefa **ALMA · Rodar todos os testes** ou use **npm run verificar**. A pasta resultados guarda as planilhas CSV, o resumo JSON e um duelo detalhado por variante. A coluna resultado vale 1 para vitória de A, −1 para B e 0 para empate. Os índices começam em zero e seguem a ordem do catálogo, dos planos e dos baralhos em duelos.js. O registro identifica as partidas pela ordem gerada com a semente indicada. As recomendações editoriais refletem a quarta revisão de equilíbrio.

## Próximo teste com pessoas

Faça uma série curta com o Eclipse e inclua uma partida sem ele para comparar. Troque de lado a cada partida. Registre os segundos reais até o fim, a rodada da primeira preparação, a quantidade de vezes que o jogador abriu o Passado e se soube explicar o dano final. Observe se ele consegue antecipar a Vigília e se entende por que ganhou ou perdeu quando os dois caem juntos. Pergunte se percebeu o Presságio cumprido sem ajuda, se isso mudou a vontade de preparar e se a guarda baixa o fez hesitar.

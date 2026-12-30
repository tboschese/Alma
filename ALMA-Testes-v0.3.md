# ALMA · Relatório de testes de mesa v0.3

**30 de dezembro de 2026 · Semente 29122026 · 73.152 duelos simulados**

## Decisão de design

Mantenha o Presságio cumprido, a guarda baixa, o Eclipse fixo e o baralho com três cartas de cada naipe. Nas tabelas, **Base** é o jogo sem o Eclipse. No confronto direto de 1.200 partidas da versão base, o agente que decide quando preparar conseguiu 76,29% dos pontos contra o que sempre joga imediatamente. Isso justifica testar a decisão com pessoas. Um agente limitado pode deixar de ver um contra-ataque que um jogador encontraria.

**Por que o Presságio cumprido.** A primeira revisão foi medida com um agente que preparava demais. Com um agente mais atento, que pesa várias respostas do rival, o Presságio caiu para 18% das jogadas e decidir quando preparar rendia só 56,6% dos pontos contra jogar sempre agora. A decisão central do jogo quase não importava. Com 1 de ataque e 1 de escudo na rodada em que o Presságio resolve, como era na segunda revisão, ele voltou a um terço das jogadas. Na mesma medição à parte, as trocas de liderança por duelo foram de 2,7 para 4,3 e as vitórias de quem esteve 5 ou mais de vida atrás, de 26% para 44%. Essas duas medidas agora fazem parte desta bateria, na tabela abaixo.

**Por que a guarda baixa.** Com o Presságio cumprido, preparar passou de raro a quase obrigatório. Na terceira revisão, com o Eclipse, o agente que prepara sempre que pode fazia 63,01% dos pontos e o que joga sempre agora, 40,63%. Preparar era a resposta certa em quase toda rodada, e a escolha ficava óbvia. A quarta revisão deu preço aos dois caminhos. O Presságio cumprido passou a valer 2 de ataque e 1 de escudo, e quem prepara fica de guarda baixa: o golpe que receber naquela rodada causa 1 a mais. Dez cartas passaram a pagar pelo momento em que são jogadas, com as expressões Sozinha e Contra um naipe, ao lado do Como Presságio que já existia, e outras dez tiveram os números ajustados. Agora os dois planos fixos ficam lado a lado, com 54,22% para quem sempre prepara e 53,31% para quem sempre joga agora, e quem decide a cada rodada continua muito à frente, com 86,22%.

O principal risco da versão base é chegar ao fim do baralho com os dois vivos, o que acontece em 25,47% dos duelos sem o Eclipse. A partir da rodada 9, o Eclipse tira 3 de vida de cada um ao fim de toda rodada em que os dois ainda estão de pé, e leva quase todo duelo a terminar por queda. Na revisão anterior, 17,1% dos duelos com Eclipse ainda chegavam ao fim das cartas, quase todos entre baralhos só de cura e escudo. A exigência de três cartas de cada naipe tirou esses baralhos do jogo. O custo do Eclipse é a queda dupla: os dois caem na mesma rodada em 23,32% dos duelos, e o vencedor sai da comparação da vida negativa ou da rodada extra, algo que precisa ser compreensível na tela. Na revisão anterior eram 29,2%. Desde então o Eclipse deixou de cair na rodada em que as cartas já derrubaram alguém, e vence quem derrubou o rival primeiro. As linhas abaixo separam as quedas duplas resolvidas sem rodada extra das que levam à rodada extra.

| Medida | Base | Eclipse |
|---|---:|---:|
| Duelos | 36.576 | 36.576 |
| Média de rodadas | 11,33 | 9,56 |
| Mediana | 11 | 10 |
| Percentil 95 | 16 | 13 |
| Máximo observado | 17 | 17 |
| Cartas esgotadas com ambos vivos | 9.316 (25,47%) | 28 (0,08%) |
| Uma queda | 21.536 (58,88%) | 28.019 (76,6%) |
| Queda dupla sem rodada extra | 4.166 (11,39%) | 5.959 (16,29%) |
| Encerramento na rodada extra | 1.558 (4,26%) | 2.570 (7,03%) |
| Empates em qualquer tipo de fim | 1.269 (3,47%) | 691 (1,89%) |
| Trocas de liderança por duelo | 3,85 | 3,21 |
| Vitória de quem esteve 5 ou mais de vida atrás | 20.682 (56,55%) | 19.157 (52,38%) |
| Última rodada começou com até 3 de vida de diferença | 20.129 (55,03%) | 21.907 (59,89%) |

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

Com o Eclipse, A Morte obteve 54,22% dos pontos e O Mundo obteve 46,06%. Estes números já incluem as quatro revisões de equilíbrio. Na terceira, a faixa ia de 43,85% (A Imperatriz) a 55,06% (O Julgamento). No primeiro relatório, a faixa com o Eclipse ia de 38,52% (O Sol) a 64,66% (O Mago). O agente de agora é mais atento que o daquele relatório, então os números não se comparam ponto a ponto. A coluna da base serve só de referência, porque o Eclipse faz parte da regra. A tabela está ordenada pelos pontos com o Eclipse.

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| A Morte | 2.016 | 56,35% | 54,22% | 34,24% |
| O Louco | 2.016 | 53,67% | 53,6% | 35,32% |
| A Torre | 2.016 | 52,65% | 53,08% | 34,41% |
| O Julgamento | 2.016 | 49,8% | 52,95% | 37,03% |
| A Sacerdotisa | 2.016 | 51,51% | 52,28% | 31,25% |
| A Temperança | 2.016 | 47,2% | 52,01% | 36,5% |
| O Enforcado | 2.016 | 54,61% | 51,49% | 38,07% |
| A Força | 2.016 | 51,88% | 51,41% | 34,77% |
| O Carro | 2.016 | 51,59% | 51,19% | 30,41% |
| O Hierofante | 2.016 | 49,21% | 50,67% | 36,13% |
| O Diabo | 2.016 | 49,68% | 50,22% | 35,24% |
| O Imperador | 2.016 | 51,41% | 49,45% | 33,62% |
| Os Enamorados | 2.016 | 49,9% | 49,26% | 39,95% |
| A Justiça | 2.016 | 51,76% | 49,18% | 36,15% |
| O Sol | 2.016 | 46,85% | 49,18% | 35,31% |
| O Mago | 2.016 | 47,22% | 48,31% | 38,45% |
| A Roda da Fortuna | 2.016 | 49,58% | 48,07% | 33,36% |
| A Estrela | 2.016 | 48,29% | 48,07% | 32,27% |
| A Lua | 2.016 | 46,85% | 46,8% | 38,53% |
| A Imperatriz | 2.016 | 45,01% | 46,43% | 34,95% |
| O Eremita | 2.016 | 47,17% | 46,08% | 31,46% |
| O Mundo | 2.016 | 47,79% | 46,06% | 34,04% |

## Estratégias

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| Leitura | 3.600 | 84,68% | 86,22% | 35,94% |
| Sempre preparar | 3.600 | 59,4% | 54,22% | 51,4% |
| Imediato | 3.600 | 42,71% | 53,31% | 0% |
| Sorteio | 3.600 | 13,21% | 6,25% | 34,79% |

**Imediato** escolhe o Presente. **Sempre preparar** escolhe o Presságio quando legal. **Leitura** compara os dois momentos. Os três pontuam cada jogada contra quatro respostas possíveis do rival, com pesos fixos: um ataque simples, um ataque que ignora escudo, um escudo e uma cura. Se o rival não tem Presságio em resolução, consideram também que ele pode preparar um. Para avaliar a preparação, somam a rodada atual com a seguinte, em que o Presságio resolve ao lado da melhor parceira da mão, e descontam um custo fixo de espera. Essa aproximação não blefa e subestima cartas que ignoram escudo quando preparadas. **Sorteio** escolhe uniformemente entre ações legais, incluindo trocas do Louco. Os agentes sabem qual Presságio foi anunciado, não consultam a mão rival e não aprendem com as partidas. Preparo é a fração de ações de mão usadas para preparar.

## Composição de baralhos

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| Livre | 3.600 | 50,01% | 50,93% | 34,98% |
| Pressão | 3.600 | 50,53% | 49,97% | 34,37% |
| Misto | 3.600 | 49,99% | 49,83% | 34,93% |
| Sustento | 3.600 | 49,47% | 49,26% | 35,3% |

Cada número representa a quantidade de Espadas, Copas, Ouros e Paus, nessa ordem. Misto usa 4/4/4/4, Pressão usa 5/3/3/5 e Sustento usa 3/5/5/3. Livre sorteia 16 cartas distintas com pelo menos três de cada naipe, como a regra de montagem pede.

## Como repetir e interpretar

Cada variante reúne três experiências. No teste de Regentes, 231 pares distintos jogam com 48 conjuntos de baralhos em duas posições, usando Leitura. São 22.176 duelos. No teste de estratégia, seis pares jogam 600 cenários duas vezes com os planos trocados. No teste de baralhos, seis pares jogam 600 cenários trocando os Regentes e mantendo os baralhos. Cada experiência adicional soma 7.200 duelos. As duas variantes usam os mesmos sorteios iniciais de baralhos e Regentes. As escolhas posteriores podem divergir.

Cada vitória vale 1, empate 0,5 e derrota 0. Os percentuais são pontos sobre os pontos possíveis. Os conjuntos são pareados, têm baralhos aleatórios e compartilham um motor. Não representam probabilidades de vitória de jogadores humanos.

No VS Code, execute a tarefa **ALMA · Rodar todos os testes** ou use **npm run verificar**. A pasta resultados guarda as planilhas CSV, o resumo JSON e um duelo detalhado por variante. A coluna resultado vale 1 para vitória de A, −1 para B e 0 para empate. Os índices começam em zero e seguem a ordem do catálogo, dos planos e dos baralhos em duelos.js. O registro identifica as partidas pela ordem gerada com a semente indicada. As recomendações editoriais refletem a quarta revisão de equilíbrio.

## Próximo teste com pessoas

Faça uma série curta com o Eclipse e inclua uma partida sem ele para comparar. Troque de lado a cada partida. Registre os segundos reais até o fim, a rodada da primeira preparação, a quantidade de vezes que o jogador abriu o Passado e se soube explicar o dano final. Observe se ele consegue antecipar a Vigília e se entende por que ganhou ou perdeu quando os dois caem juntos. Pergunte se percebeu o Presságio cumprido sem ajuda, se isso mudou a vontade de preparar e se a guarda baixa o fez hesitar.

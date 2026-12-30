# ALMA · Relatório de testes de mesa v0.3

**30 de dezembro de 2026 · Semente 29122026 · 73.152 duelos simulados**

## Decisão de design

Mantenha o Presságio cumprido, o Eclipse fixo e o baralho com três cartas de cada naipe. Nas tabelas, **Base** é o jogo sem o Eclipse. No confronto direto de 1.200 partidas da versão base, o agente que decide quando preparar conseguiu 86,46% dos pontos contra o que sempre joga imediatamente. Isso justifica testar a decisão com pessoas. Um agente limitado pode deixar de ver um contra-ataque que um jogador encontraria.

**Por que o Presságio cumprido.** A primeira revisão foi medida com um agente que preparava demais. Com um agente mais atento, que pesa várias respostas do rival, o Presságio caiu para 18% das jogadas e decidir quando preparar rendia só 56,6% dos pontos contra jogar sempre agora. A decisão central do jogo quase não importava. Com 1 de ataque e 1 de escudo na rodada em que o Presságio resolve, ele voltou a um terço das jogadas. Na mesma medição à parte, as trocas de liderança por duelo foram de 2,7 para 4,3 e as vitórias de quem esteve 5 ou mais de vida atrás, de 26% para 44%. Essas duas medidas agora fazem parte desta bateria, na tabela abaixo.

O principal risco da versão base é chegar ao fim do baralho com os dois vivos, o que acontece em 46,05% dos duelos sem o Eclipse. O Eclipse tira 3 de vida de cada um por rodada a partir da 9 e leva quase todo duelo a terminar por queda. Na revisão anterior, 17,1% dos duelos com Eclipse ainda chegavam ao fim das cartas, quase todos entre baralhos só de cura e escudo. A exigência de três cartas de cada naipe tirou esses baralhos do jogo. O custo do Eclipse é a queda dupla: os dois caem na mesma rodada em cerca de três de cada dez duelos, e o vencedor sai da comparação da vida negativa ou da rodada extra, algo que precisa ser compreensível na tela. As linhas abaixo separam as quedas duplas resolvidas sem rodada extra das que levam à rodada extra.

| Medida | Base | Eclipse |
|---|---:|---:|
| Duelos | 36.576 | 36.576 |
| Média de rodadas | 13,27 | 10,8 |
| Mediana | 15 | 11 |
| Percentil 95 | 16 | 14 |
| Máximo observado | 17 | 17 |
| Cartas esgotadas com ambos vivos | 16.844 (46,05%) | 170 (0,46%) |
| Uma queda | 16.281 (44,51%) | 25.726 (70,34%) |
| Queda dupla sem rodada extra | 2.514 (6,87%) | 8.230 (22,5%) |
| Encerramento na rodada extra | 937 (2,56%) | 2.450 (6,7%) |
| Empates em qualquer tipo de fim | 2.042 (5,58%) | 823 (2,25%) |
| Trocas de liderança por duelo | 4,87 | 3,93 |
| Vitória de quem esteve 5 ou mais de vida atrás | 16.610 (45,41%) | 15.196 (41,55%) |
| Última rodada começou com até 3 de vida de diferença | 20.838 (56,97%) | 23.380 (63,92%) |

A linha de empates se sobrepõe às quatro categorias de fim. As três últimas linhas medem o ritmo: uma troca de liderança é contada quando, ao fim de uma rodada, quem tem mais vida deixa de ser o mesmo. Uma escolha simultânea de 20 segundos em cada uma de 17 rodadas ocuparia 5 min 40 s. Esse cálculo exclui apresentação, conexão, acessibilidade e animações. A meta de dez minutos precisa de medição humana.

## Cobertura de resolução

Foram verificadas **17.888.640 configurações**. Cada uma também foi resolvida invertendo os lados. A conta não duplica as inversões. O teste verifica simetria de todos os campos decisivos, teto de vida, memória de dano, reflexão limitada ao bloqueio, conservação da transferência e relação entre ataque, bloqueio e dano. As asserções de resultado conhecido ficam em regras.test.js.

| Conjunto | Configurações | Falhas | Ataque máximo | Dano recebido máximo |
|---|---:|---:|---:|---:|
| 22x22 Regentes e 56x56 Presentes R1 | 1.517.824 | 0 | 7 | 7 |
| 22x22 Regentes e 56x56 Presentes R9 | 1.517.824 | 0 | 8 | 8 |
| 22x22 Regentes e 56x56 Presentes R8 | 1.517.824 | 0 | 8 | 8 |
| Dois pares ordenados distintos | 9.486.400 | 0 | 14 | 13 |
| Um par contra uma carta por Regente | 3.794.560 | 0 | 14 | 13 |
| Preparação contra Presente e preparação | 54.208 | 0 | 8 | 8 |

- As três primeiras linhas cruzam 484 duplas ordenadas de Regentes, inclusive iguais, com 3.136 pares de cartas. A rodada 1 usa 20 contra 20. A 9 usa 5 contra 14 e dano anterior nos dois lados. A 8 usa 13 contra 7 e dano prévio só no segundo. Nas duas últimas situações há Passado e o Imperador traz escudo.
- Dois pares cobrem 3.080 combinações ordenadas de Presságio e Presente de cada lado, sem repetição dentro do par. O Mago tem 9 de vida e O Sol 19 na rodada 6. Ambos sofreram dano. Esses estados exercitam o cálculo local de efeitos e podem incluir histórias sintéticas.
- O terceiro bloco de confrontos usa cada Regente com um par contra o Imperador que joga uma única carta na rodada 7. O último alterna preparação e resposta. Nenhum desses testes percorre todas as mãos, históricos, regentes e baralhos simultaneamente.
- Os duelos completos validam a legalidade das ações, a conservação de 16 cartas únicas por jogador a cada rodada, o encerramento em até 17 rodadas e se todos os Menores chegaram a resolver ao menos uma vez em cada variante. Simetria isolada não comprova os números de uma regra.

## Regentes

Com o Eclipse, O Julgamento obteve 55,06% dos pontos e A Imperatriz obteve 43,85%. Estes números já incluem as três revisões de equilíbrio. No primeiro relatório, a faixa com o Eclipse ia de 38,52% (O Sol) a 64,66% (O Mago). O agente de agora é mais atento que o daquele relatório, então os números não se comparam ponto a ponto. A coluna da base serve só de referência, porque o Eclipse faz parte da regra. A tabela está ordenada pelos pontos com o Eclipse.

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| O Julgamento | 2.016 | 38,91% | 55,06% | 35,86% |
| O Eremita | 2.016 | 56,75% | 54,69% | 29,53% |
| A Sacerdotisa | 2.016 | 55,78% | 53,67% | 30,85% |
| A Estrela | 2.016 | 50,42% | 53,57% | 35,74% |
| O Hierofante | 2.016 | 52,18% | 52,11% | 37,21% |
| O Louco | 2.016 | 49,33% | 51,93% | 35,12% |
| A Torre | 2.016 | 53,15% | 51,51% | 35,71% |
| A Força | 2.016 | 51,22% | 50,94% | 37,32% |
| Os Enamorados | 2.016 | 53,13% | 50,72% | 39,76% |
| A Lua | 2.016 | 52,6% | 50,52% | 40,19% |
| A Roda da Fortuna | 2.016 | 50,69% | 50,45% | 32,93% |
| A Morte | 2.016 | 48,66% | 50,3% | 34,83% |
| O Imperador | 2.016 | 53,25% | 49,31% | 34,36% |
| A Temperança | 2.016 | 41,34% | 49,28% | 37,11% |
| A Justiça | 2.016 | 53,1% | 48,86% | 37,3% |
| O Mundo | 2.016 | 53,2% | 48,49% | 35,11% |
| O Sol | 2.016 | 45,49% | 47,82% | 36,65% |
| O Enforcado | 2.016 | 51,02% | 47,67% | 39,29% |
| O Mago | 2.016 | 49,03% | 47,02% | 39,62% |
| O Diabo | 2.016 | 50,5% | 46,73% | 36,67% |
| O Carro | 2.016 | 48,88% | 45,51% | 30,41% |
| A Imperatriz | 2.016 | 41,37% | 43,85% | 35,92% |

## Estratégias

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| Leitura | 3.600 | 83,71% | 87,17% | 35,35% |
| Sempre preparar | 3.600 | 69% | 63,01% | 50,64% |
| Imediato | 3.600 | 28,15% | 40,63% | 0% |
| Sorteio | 3.600 | 19,14% | 9,19% | 34,52% |

**Imediato** escolhe o Presente. **Sempre preparar** escolhe o Presságio quando legal. **Leitura** compara os dois momentos. Os três pontuam cada jogada contra quatro respostas possíveis do rival, com pesos fixos: um ataque simples, um ataque que ignora escudo, um escudo e uma cura. Se o rival não tem Presságio em resolução, consideram também que ele pode preparar um. Para avaliar a preparação, somam a rodada atual com a seguinte, em que o Presságio resolve ao lado da melhor parceira da mão, e descontam um custo fixo de espera. Essa aproximação não blefa e subestima cartas que ignoram escudo quando preparadas. **Sorteio** escolhe uniformemente entre ações legais, incluindo trocas do Louco. Os agentes sabem qual Presságio foi anunciado, não consultam a mão rival e não aprendem com as partidas. Preparo é a fração de ações de mão usadas para preparar.

## Composição de baralhos

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| Livre | 3.600 | 52,06% | 51,17% | 35,9% |
| Sustento | 3.600 | 48,56% | 50,38% | 35,83% |
| Misto | 3.600 | 49,31% | 49,43% | 35,85% |
| Pressão | 3.600 | 50,08% | 49,03% | 36,04% |

Cada número representa a quantidade de Espadas, Copas, Ouros e Paus, nessa ordem. Misto usa 4/4/4/4, Pressão usa 5/3/3/5 e Sustento usa 3/5/5/3. Livre sorteia 16 cartas distintas com pelo menos três de cada naipe, como a regra de montagem pede.

## Como repetir e interpretar

Cada variante reúne três experiências. No teste de Regentes, 231 pares distintos jogam com 48 conjuntos de baralhos em duas posições, usando Leitura. São 22.176 duelos. No teste de estratégia, seis pares jogam 600 cenários duas vezes com os planos trocados. No teste de baralhos, seis pares jogam 600 cenários trocando os Regentes e mantendo os baralhos. Cada experiência adicional soma 7.200 duelos. As duas variantes usam os mesmos sorteios iniciais de baralhos e Regentes. As escolhas posteriores podem divergir.

Cada vitória vale 1, empate 0,5 e derrota 0. Os percentuais são pontos sobre os pontos possíveis. Os conjuntos são pareados, têm baralhos aleatórios e compartilham um motor. Não representam probabilidades de vitória de jogadores humanos.

No VS Code, execute a tarefa **ALMA · Rodar todos os testes** ou use **npm run verificar**. A pasta resultados guarda as planilhas CSV, o resumo JSON e um duelo detalhado por variante. A coluna resultado vale 1 para vitória de A, −1 para B e 0 para empate. Os índices começam em zero e seguem a ordem do catálogo, dos planos e dos baralhos em duelos.js. O registro identifica as partidas pela ordem gerada com a semente indicada. As recomendações editoriais refletem a segunda revisão de equilíbrio.

## Próximo teste com pessoas

Faça uma série curta com o Eclipse e inclua uma partida sem ele para comparar. Troque de lado a cada partida. Registre os segundos reais até o fim, a rodada da primeira preparação, a quantidade de vezes que o jogador abriu o Passado e se soube explicar o dano final. Observe se ele consegue antecipar a Vigília e se entende por que ganhou ou perdeu quando os dois caem juntos. Pergunte se percebeu o Presságio cumprido sem ajuda e se isso mudou a vontade de preparar.

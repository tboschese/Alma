# ALMA · Relatório de testes de mesa v0.3

**29 de dezembro de 2026 · Semente 29122026 · 73.152 duelos simulados**

## Decisão de design

Preserve o Presságio e mantenha o Eclipse em teste. No confronto direto de 1.200 partidas da versão base, o agente que decide quando preparar conseguiu 60,38% dos pontos contra o que sempre joga imediatamente. Isso justifica testar a decisão com pessoas. Um agente limitado pode deixar de ver um contra-ataque que um jogador encontraria.

O principal risco da versão base é chegar ao fim do baralho com os dois vivos. O Eclipse diminui os empates, mas aumenta as quedas simultâneas. Nesse caso, parte das vitórias depende de comparar a vida negativa, algo que precisa ser compreensível na tela. As linhas abaixo separam as quedas duplas resolvidas sem rodada extra das que levam à rodada extra.

| Medida | Base | Eclipse |
|---|---:|---:|
| Duelos | 36.576 | 36.576 |
| Média de rodadas | 13,85 | 11,77 |
| Mediana | 16 | 13 |
| Percentil 95 | 17 | 16 |
| Máximo observado | 17 | 17 |
| Cartas esgotadas com ambos vivos | 22.827 (62,41%) | 50 (0,14%) |
| Uma queda | 10.401 (28,44%) | 20.611 (56,35%) |
| Queda dupla sem rodada extra | 2.541 (6,95%) | 13.479 (36,85%) |
| Encerramento na rodada extra | 807 (2,21%) | 2.436 (6,66%) |
| Empates em qualquer tipo de fim | 7.414 (20,27%) | 1.386 (3,79%) |

A linha de empates se sobrepõe às quatro categorias de fim. Uma escolha simultânea de 20 segundos em cada uma de 17 rodadas ocuparia 5 min 40 s. Esse cálculo exclui apresentação, conexão, acessibilidade e animações. A meta de dez minutos precisa de medição humana.

## Cobertura de resolução

Foram verificadas **17.888.640 configurações**. Cada uma também foi resolvida invertendo os lados. A conta não duplica as inversões. O teste verifica simetria de todos os campos decisivos, teto de vida, memória de dano, reflexão limitada ao bloqueio, conservação da transferência e relação entre ataque, bloqueio e dano. As asserções de resultado conhecido ficam em regras.test.js.

| Conjunto | Configurações | Falhas | Ataque máximo | Dano recebido máximo |
|---|---:|---:|---:|---:|
| 22x22 Regentes e 56x56 Presentes R1 | 1.517.824 | 0 | 8 | 8 |
| 22x22 Regentes e 56x56 Presentes R9 | 1.517.824 | 0 | 8 | 8 |
| 22x22 Regentes e 56x56 Presentes R8 | 1.517.824 | 0 | 8 | 8 |
| Dois pares ordenados distintos | 9.486.400 | 0 | 13 | 13 |
| Um par contra uma carta por Regente | 3.794.560 | 0 | 14 | 13 |
| Preparação contra Presente e preparação | 54.208 | 0 | 8 | 8 |

- As três primeiras linhas cruzam 484 duplas ordenadas de Regentes, inclusive iguais, com 3.136 pares de cartas. A rodada 1 usa 20 contra 20. A 9 usa 5 contra 14 e dano anterior nos dois lados. A 8 usa 13 contra 7 e dano prévio só no segundo. Nas duas últimas situações há Passado e o Imperador traz escudo.
- Dois pares cobrem 3.080 combinações ordenadas de Presságio e Presente de cada lado, sem repetição dentro do par. O Mago tem 9 de vida e O Sol 19 na rodada 6. Ambos sofreram dano. Esses estados exercitam o cálculo local de efeitos e podem incluir histórias sintéticas.
- O terceiro bloco de confrontos usa cada Regente com um par contra o Imperador que joga uma única carta na rodada 7. O último alterna preparação e resposta. Nenhum desses testes percorre todas as mãos, históricos, regentes e baralhos simultaneamente.
- Os duelos completos validam a legalidade das ações, a conservação de 16 cartas únicas por jogador a cada rodada, o encerramento em até 17 rodadas e se todos os Menores chegaram a resolver ao menos uma vez em cada variante. Simetria isolada não comprova os números de uma regra.

## Regentes

O Mago obteve 64,71% dos pontos e O Julgamento obteve 41,49% na base. A primeira revisão deve comparar o Mago atual com uma versão que conceda apenas 1 de ataque ao combinar naipes diferentes. Avalie também o Hierofante, a Lua e a utilidade de salvar exatamente zero de vida. Nenhuma dessas mudanças entrou na base.

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| O Mago | 2.016 | 64,71% | 64,66% | 47,48% |
| O Hierofante | 2.016 | 61,58% | 59,13% | 44,36% |
| A Lua | 2.016 | 61,31% | 60,99% | 47,89% |
| O Mundo | 2.016 | 60,14% | 54,76% | 41,65% |
| Os Enamorados | 2.016 | 59,45% | 59,67% | 44,12% |
| O Enforcado | 2.016 | 53,6% | 55,13% | 45,24% |
| A Roda da Fortuna | 2.016 | 51,59% | 54,29% | 39,66% |
| A Sacerdotisa | 2.016 | 51,49% | 51,24% | 41,46% |
| A Estrela | 2.016 | 49,55% | 55,65% | 42% |
| A Força | 2.016 | 49,48% | 52,43% | 42,72% |
| A Torre | 2.016 | 49,28% | 50,32% | 40,84% |
| O Imperador | 2.016 | 47,22% | 46,75% | 37,76% |
| A Morte | 2.016 | 46,65% | 49,85% | 41,18% |
| A Imperatriz | 2.016 | 45,81% | 51,31% | 41,88% |
| O Diabo | 2.016 | 45,14% | 44,02% | 40,98% |
| O Louco | 2.016 | 44,92% | 45,96% | 41,48% |
| O Sol | 2.016 | 44,39% | 38,52% | 39,51% |
| O Eremita | 2.016 | 44,27% | 43,06% | 40,04% |
| A Justiça | 2.016 | 43,28% | 42,21% | 43,39% |
| O Carro | 2.016 | 42,63% | 40,3% | 40,13% |
| A Temperança | 2.016 | 42,01% | 39,41% | 43,12% |
| O Julgamento | 2.016 | 41,49% | 40,33% | 41,16% |

## Estratégias

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| Leitura | 3.600 | 66,03% | 74,19% | 42,22% |
| Sempre preparar | 3.600 | 52,61% | 50,07% | 50,53% |
| Imediato | 3.600 | 49,54% | 64,61% | 0% |
| Sorteio | 3.600 | 31,82% | 11,13% | 34,22% |

**Imediato** escolhe o Presente. **Sempre preparar** escolhe o Presságio quando legal. **Leitura** compara os dois momentos. Os três pontuam a mão contra ataques de referência e uma hipótese periódica de escudo. Na avaliação de preparar, supõem que sofrerão dano e estimam a próxima rodada com um ataque de referência. Essa aproximação pode favorecer a Lâmina e ignora certas combinações. **Sorteio** escolhe uniformemente entre ações legais, incluindo trocas do Louco. Os agentes sabem qual Presságio foi anunciado, não consultam a mão rival e não aprendem com as partidas. Preparo é a fração de ações de mão usadas para preparar.

## Composição de baralhos

| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |
|---|---:|---:|---:|---:|
| Misto | 3.600 | 54,39% | 49,36% | 41,21% |
| Livre | 3.600 | 52,47% | 48,64% | 41,3% |
| Pressão | 3.600 | 52,17% | 48,81% | 40,32% |
| Sustento | 3.600 | 40,97% | 53,19% | 42,48% |

Cada número representa a quantidade de Espadas, Copas, Ouros e Paus, nessa ordem. Misto usa 4/4/4/4, Pressão usa 8/1/1/6 e Sustento usa 1/7/7/1. Livre sorteia 16 cartas distintas sem restringir naipes.

## Como repetir e interpretar

Cada variante reúne três experiências. No teste de Regentes, 231 pares distintos jogam com 48 conjuntos de baralhos em duas posições, usando Leitura. São 22.176 duelos. No teste de estratégia, seis pares jogam 600 cenários duas vezes com os planos trocados. No teste de baralhos, seis pares jogam 600 cenários trocando os Regentes e mantendo os baralhos. Cada experiência adicional soma 7.200 duelos. As duas variantes usam os mesmos sorteios iniciais de baralhos e Regentes. As escolhas posteriores podem divergir.

Cada vitória vale 1, empate 0,5 e derrota 0. Os percentuais são pontos sobre os pontos possíveis. Os conjuntos são pareados, têm baralhos aleatórios e compartilham um motor. Não representam probabilidades de vitória de jogadores humanos.

No VS Code, execute a tarefa **ALMA · Rodar todos os testes** ou use **npm run verificar**. A pasta resultados guarda as planilhas CSV, o resumo JSON e um duelo detalhado por variante. A coluna resultado vale 1 para vitória de A, −1 para B e 0 para empate. Os índices começam em zero e seguem a ordem do catálogo, dos planos e dos baralhos em duelos.js. O registro identifica as partidas pela ordem gerada com a semente indicada. As recomendações editoriais refletem a rodada inicial de testes.

## Próximo teste com pessoas

Faça uma série curta alternando a versão base e o Eclipse. Troque de lado a cada partida. Registre os segundos reais até o fim, a rodada da primeira preparação, a quantidade de vezes que o jogador abriu o Passado e se soube explicar o dano final. Observe se ele consegue antecipar a Vigília e se entende por que ganhou ou perdeu quando os dois caem juntos.

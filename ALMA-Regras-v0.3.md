# ALMA · Duelo de Arcanos

**Livro de regras v0.3 · Protótipo web para duas pessoas · 29 de dezembro de 2026**

*O passado não pode ser desfeito. O presente exige uma escolha. O futuro ainda pode ser escrito.*

## 1. Uma partida em um minuto de leitura

Você e seu rival começam com **20 de vida**. Cada um escolhe um Regente e 16 cartas diferentes. Embaralhem e comprem quatro. No início de cada rodada, comprem mais uma se houver. Na primeira escolha, cada jogador tem cinco cartas na mão.

Escolha **uma** carta em segredo. **Jogar agora** usa o efeito nesta rodada. **Preparar Presságio** abre mão do efeito agora e mostra a carta ao rival quando ambos revelarem as escolhas. Na próxima rodada o Presságio entra junto com a carta que você jogar. Nessa rodada você só pode jogar no Presente.

O jogo revela as decisões ao mesmo tempo e calcula os dois lados juntos. Se apenas um Regente chegar a zero ou menos, o outro vence. Você pode reler o **Passado** a qualquer momento. A partida tem como meta durar até dez minutos.

**O que mudou nesta edição.** A v0.2 já fixava os 20 pontos, o Presságio público, quatro conceitos de cartas e os poderes do Louco, do Imperador e do Sol. Esta versão propõe os efeitos restantes, a associação entre nomes e valores do tarô, a fórmula do Cálice e decisões de resolução para testes. Os números ainda podem mudar. A ordem usada aqui põe A Força em VIII e A Justiça em XI.

## 2. O que fica à vista

| Zona | O que você pode consultar |
|---|---|
| Regente | Arcano Maior, poder, vida atual, escudo guardado e uso de poder único. |
| Mão | Você vê suas cartas. O rival só vê a quantidade. |
| Baralho | Quantidade restante. Os dois baralhos são independentes e podem compartilhar nomes. |
| Passado | Descarte público separado por jogador. Toque para consultar rodada, carta e efeito real. |
| Presente | A escolha só é pública a partir da revelação. |
| Presságio | Uma carta visível por jogador. Permanece protegida até a resolução. |

Uma ilustração pode mostrar uma criatura ou uma pessoa. A carta gera um efeito e sai da mesa. O custo de preparar é esperar e revelar sua intenção. Não há mana, vida de criatura nem ataque persistente. Qualquer combinação de 16 Arcanos Menores distintos é válida. Os 78 arcanos competitivos ficam disponíveis gratuitamente. Itens pagos só podem alterar a aparência.

## 3. Sequência da rodada

1. Compre uma carta, se houver. Registre a vida, o escudo guardado, os naipes no Passado e quem recebeu dano na rodada anterior.
2. O Louco pode trocar seu próprio Presságio antes de escolher o Presente. A carta que saiu do Presságio volta à mão e já pode ser escolhida. A substituição usa o poder mesmo se a partida terminar nessa rodada.
3. Escolha uma carta e o momento. Um Presságio pendente obriga a escolher o Presente. Se a mão estiver vazia, passe e resolva o Presságio pendente sozinho.
4. Revelem juntos. Um Presságio anunciado agora fica à vista e ainda não produz seu efeito. O poder de um Regente pode reagir ao anúncio. Uma carta preparada na rodada passada resolve agora. Nenhuma carta deste conjunto cancela a preparação rival.
5. Resolva os efeitos conforme a seção 4. Aplique a vida dos dois lados simultaneamente.
6. Coloque no Passado de cada jogador primeiro o Presságio resolvido, depois o Presente. Essa ordem serve apenas ao histórico e ao Hierofante. Uma preparação nova permanece fora do Passado.
7. Confira a vitória. Em caso de continuidade, descarte o escudo temporário e retenha apenas o que o Imperador permitir.

## 4. Como calcular os efeitos

**Linguagem das cartas.** Ataques sempre miram o Regente rival. Valores de escudo e cura valem para você, salvo indicação contrária. “Causa 6” substitui o ataque anterior. “Também” acrescenta outro efeito. “Se vier com” considera só sua outra carta em resolução. “Como Presságio” vale exclusivamente para a carta que esperou. “Contra um Presságio em resolução” considera a preparação anterior do rival. “Se preparar agora” observa a escolha revelada nesta rodada.

**Ordem de cálculo**

1. Use a situação inicial para todas as condições de vida, escudo prévio, dano anterior e Passado. Contabilize no máximo quatro naipes distintos por jogador. Avalie as duas cartas do mesmo lado de forma independente.
2. Some ataque, escudo, cura, penetração e perda de vida. Aplique o poder do Regente uma vez na rodada. Os poderes do Imperador, do Louco e do Julgamento usam as janelas específicas indicadas neste livro. A Temperança só conta a cura das próprias cartas, inclusive cura que exceder o limite.
3. Acrescente a cura recebida de Banquete. A cura útil é limitada ao que falta para 20 no início da rodada. O Sol converte o excesso em ataque comum antes do dano. Os demais perdem o excesso. Quem começa com 19, cura 4 e recebe 3 de dano acaba com 17. Com O Sol também terá gerado 3 de ataque.
4. **Cálice do Destino** transfere do mais forte ao mais fraco o menor valor entre 4 e metade da diferença inicial, arredondada para baixo. Duas cópias simultâneas fazem uma única transferência. Com 18 e 9, ficam 14 e 13 antes dos demais efeitos. Com 10 e 9, nada muda. É transferência direta, sem escudo, cura excedente ou gatilho de dano.
5. Some o escudo guardado. Subtraia a penetração do rival do escudo total até o mínimo de zero. A penetração gasta o escudo comum antes do refletor. O ataque restante encontra primeiro o escudo refletor. Cada ponto bloqueado por esse escudo volta uma vez ao atacante. O retorno atravessa escudo e encerra a cadeia. Penetração e escudo excedentes expiram, exceto o escudo que O Imperador guardar como proteção comum.
6. Some cura útil e transferência líquida à vida inicial. Subtraia ataque que passou, reflexão recebida e custos de vida. A vida final pode ser negativa e tem teto 20. Ataque que passou e reflexão contam como dano mesmo se a cura o compensar. Transferência, custos de vida e desgaste opcional ficam fora dessa memória. Uma rodada sem dano desliga a condição de vingança.
7. O Julgamento pode salvar seu Regente exatamente em zero uma vez. Depois verifique o resultado. Não há vantagem para quem clicou primeiro.

**Exemplo de combate.** Você sofreu dano e agora resolve a Lâmina da Vingança junto com Fogo Profano. São 6 + 2 de ataque e 2 de penetração. Contra Muralha de Marfim, sobram 3 de escudo e passam 5. Contra Armadura de Espinhos sozinha, sobra 1 de escudo, passam 7 e você sofre 1 refletido.

## 5. Os 56 Arcanos Menores

**O Seis de Espadas e a Lâmina da Vingança são a mesma carta.** Na mão, leia o nome do tarô no alto e o nome de combate no rodapé. O catálogo encontra a carta pelos dois nomes. Cada um dos 56 Arcanos Menores ocupa uma única posição, identificada por valor e naipe. O nome de combate e o efeito são criações de ALMA.

O valor do tarô identifica a carta. O texto define o dano. Por exemplo, a Lâmina causa 3 de dano e passa a causar 6 se você sofreu dano na rodada anterior. Prepará-la como Presságio adia a verificação dessa condição para a próxima rodada.

### Espadas

Ataque, pressão e resposta a ferimentos.

| Arcano Menor | Nome de combate | Efeito |
|---|---|---|
| Ás de Espadas | Flecha Noturna | Causa 4 de dano. |
| Dois de Espadas | Fio Duplo | Causa 2 de dano e concede 2 de escudo. |
| Três de Espadas | Três Flechas | Causa 3 de dano e ignora 1 de escudo. |
| Quatro de Espadas | Guarda da Alvorada | Concede 3 de escudo. Se você já tinha escudo, causa 2 de dano. |
| Cinco de Espadas | Corte do Exílio | Causa 3 de dano. Se você começou atrás em vida, causa 5. |
| Seis de Espadas | Lâmina da Vingança | Causa 3 de dano. Se você sofreu dano na rodada anterior, causa 6. |
| Sete de Espadas | Emboscada | Causa 3 de dano. Contra um Presságio em resolução, causa 5. |
| Oito de Espadas | Cerco | Causa 3 de dano. Como Presságio, também ignora 3 de escudo. |
| Nove de Espadas | Juramento de Sangue | Causa 6 de dano. Você perde 2 de vida. |
| Dez de Espadas | Último Suspiro | Causa 3 de dano. Com 5 de vida ou menos, causa 6. |
| Valete de Espadas | Batedor | Causa 3 de dano. Se o rival preparar um Presságio agora, causa 5. |
| Cavaleiro de Espadas | Investida | Causa 3 de dano. Se vier com outro naipe, causa 5. |
| Rainha de Espadas | Rainha do Luto | Causa 3 de dano. Se o rival sofreu dano na rodada anterior, recupera 1 de vida. |
| Rei de Espadas | Golpe Real | Causa 4 de dano. Se o rival tiver escudo guardado, ignora 2 de escudo. |

### Copas

Cura, troca de vida e recuperação.

| Arcano Menor | Nome de combate | Efeito |
|---|---|---|
| Ás de Copas | Fonte Serena | Recupera 4 de vida. |
| Dois de Copas | Cálice do Destino | O Regente com mais vida transfere ao outro metade da diferença, arredondada para baixo, até 4. |
| Três de Copas | Brinde dos Três | Recupera 3 de vida. Se vier com outro naipe, concede 2 de escudo. |
| Quatro de Copas | Água Parada | Recupera 2 de vida e concede 2 de escudo. |
| Cinco de Copas | Taça Partida | Causa 2 de dano. Se você sofreu dano na rodada anterior, recupera 3 de vida. |
| Seis de Copas | Memória das Águas | Recupera 2 de vida. Se houver Copas no seu Passado, recupera 4. |
| Sete de Copas | Sete Miragens | Concede 3 de escudo. Contra um Presságio em resolução, recupera 2 de vida. |
| Oito de Copas | Maré Lunar | Recupera 3 de vida. Como Presságio, recupera 5. |
| Nove de Copas | Poço das Estrelas | Recupera 2 de vida. Com 8 de vida ou menos, recupera 5. |
| Dez de Copas | Banquete | Recupera 5 de vida. O rival recupera 1. |
| Valete de Copas | Mensageiro da Chuva | Recupera 3 de vida. Se o rival preparar um Presságio agora, causa 2 de dano. |
| Cavaleiro de Copas | Cavaleiro da Bruma | Causa 2 de dano e recupera 2 de vida. |
| Rainha de Copas | Rainha das Marés | Recupera 3 de vida. Se você começou atrás em vida, causa 2 de dano. |
| Rei de Copas | Rei do Estuário | Recupera 3 de vida. Se vier com Espadas, o ataque ignora 2 de escudo. |

### Ouros

Defesa, conservação e reflexão.

| Arcano Menor | Nome de combate | Efeito |
|---|---|---|
| Ás de Ouros | Véu de Ouro | Concede 4 de escudo. Se o rival começou com mais vida, concede 5. |
| Dois de Ouros | Moeda de Duas Faces | Concede 2 de escudo e recupera 1 de vida. Com outro naipe, também causa 2 de dano. |
| Três de Ouros | Muralha de Marfim | Concede 5 de escudo. |
| Quatro de Ouros | Cofre Selado | Concede 3 de escudo. Se você já tinha escudo, recupera 2 de vida. |
| Cinco de Ouros | Abrigo dos Exilados | Concede 2 de escudo. Com 10 de vida ou menos, recupera 3 de vida. |
| Seis de Ouros | Armadura de Espinhos | Concede 3 de escudo e devolve o dano que essa proteção bloquear. |
| Sete de Ouros | Colheita | Concede 2 de escudo. Recupera 1 de vida por naipe no seu Passado, até 3. |
| Oito de Ouros | Bastião | Concede 3 de escudo. Contra um Presságio em resolução, concede 7. |
| Nove de Ouros | Espelho de Bronze | Concede 2 de escudo que reflete o dano bloqueado. Recupera 1 de vida. |
| Dez de Ouros | Fortaleza Antiga | Concede 4 de escudo. Como Presságio, também causa 2 de dano. |
| Valete de Ouros | Sentinela | Concede 3 de escudo. Se o rival sofreu dano na rodada anterior, causa 2 de dano. |
| Cavaleiro de Ouros | Cavaleiro da Rosa | Concede 3 de escudo e causa 1 de dano. |
| Rainha de Ouros | Rainha do Jardim | Concede 3 de escudo. Se vier com Copas, recupera 3 de vida. |
| Rei de Ouros | Rei de Pedra | Concede 4 de escudo. Se você sofreu dano na rodada anterior, causa 1 de dano. |

### Paus

Amplificação, ruptura e combinações de naipes.

| Arcano Menor | Nome de combate | Efeito |
|---|---|---|
| Ás de Paus | Brasa Viva | Causa 2 de dano. Se vier com outra carta, causa 4. |
| Dois de Paus | Fogo Profano | Causa 2 de dano. O ataque da rodada ignora até 2 de escudo. |
| Três de Paus | Fornalha | Causa 3 de dano. Com outro naipe, ignora 3 de escudo. |
| Quatro de Paus | Festa das Lanternas | Causa 2 de dano. Recupera 1 de vida por naipe no seu Passado, até 2. |
| Cinco de Paus | Duelo de Faíscas | Causa 3 de dano. Se ambos resolverem Presságios, causa 6. |
| Seis de Paus | Tocha da Vitória | Causa 3 de dano. Se você começou à frente em vida, concede 2 de escudo. |
| Sete de Paus | Círculo de Cinzas | Concede 2 de escudo e causa 2 de dano. Como Presságio, ignora 2 de escudo. |
| Oito de Paus | Cometa | Causa 3 de dano. Como Presságio, causa 5. |
| Nove de Paus | Fênix | Causa 3 de dano. Com 6 de vida ou menos, recupera 3 de vida. |
| Dez de Paus | Pira | Causa 5 de dano. Você perde 1 de vida. |
| Valete de Paus | Aprendiz de Fogo | Causa 2 de dano. Se vier com Espadas, causa 5. |
| Cavaleiro de Paus | Cavaleiro do Vento | Causa 3 de dano. Se o rival preparar um Presságio agora, causa 5 e ignora 1 de escudo. |
| Rainha de Paus | Rainha das Cinzas | Causa 3 de dano. Se houver os quatro naipes no seu Passado, causa 5. |
| Rei de Paus | Rei da Forja | Causa 3 de dano. Se vier com Ouros, causa 5 e ignora 1 de escudo. |

## 6. Os 22 Arcanos Maiores

Cada jogador escolhe uma **carta de Regente ilustrada** entre os 22 Arcanos Maiores. Os dois podem escolher o mesmo. Coloque cada carta de Regente aberta em seu próprio espaço na mesa, com vida ao lado. Toque para ampliar a arte e consultar o poder. O Regente permanece à vista durante o duelo e fica fora das 16 cartas do baralho. Não vai para a mão, o Presente, o Presságio ou o Passado.

| Arcano | Regente | Poder | Regra |
|---|---|---|---|
| 0 | O Louco | Salto de fé | Uma vez por duelo, troque seu Presságio em resolução por uma carta da mão antes de escolher o Presente. Revele a troca junto das jogadas. |
| I | O Mago | Transmutação | Se resolver duas cartas de naipes diferentes, ganhe 1 de ataque e 1 de escudo. |
| II | A Sacerdotisa | Vigília | Se o rival preparar um Presságio e você resolver uma carta, ganhe 2 de ataque. |
| III | A Imperatriz | Abundância | Ao resolver Copas, se começou com 12 de vida ou menos, recupere 1 de vida. |
| IV | O Imperador | Legado de ferro | Guarde até 1 de escudo intacto para a rodada seguinte. |
| V | O Hierofante | Rito | Ao resolver uma carta do mesmo naipe que a última do seu Passado, ganhe 1 de ataque e 1 de escudo. |
| VI | Os Enamorados | Pacto | Se resolver duas cartas do mesmo naipe, recupere 2 de vida e ganhe 1 de ataque. |
| VII | O Carro | Conquista | Ao atacar, se o rival sofreu dano na rodada anterior, ignore 2 de escudo adicionais. |
| VIII | A Força | Coragem | Ao atacar com 10 de vida ou menos, ganhe 1 de ataque. |
| IX | O Eremita | Vigília solitária | Ao resolver uma única carta, se o rival estiver resolvendo um Presságio, ganhe 2 de escudo. |
| X | A Roda da Fortuna | Giro | Nas rodadas 3, 6, 9, 12 e 15, se resolver uma carta, ganhe 1 de ataque e 1 de escudo. |
| XI | A Justiça | Reparação | Se começar com pelo menos 4 de vida a menos que o rival e resolver uma carta, recupere 1 de vida. |
| XII | O Enforcado | Entrega | Ao preparar um Presságio, recupere 1 de vida. |
| XIII | A Morte | Ceifa | Ao atacar um rival com 7 de vida ou menos, ganhe 1 de ataque e ignore 1 de escudo adicional. |
| XIV | A Temperança | Alquimia | Se suas cartas gerarem cura e ataque na mesma rodada, ganhe 1 de escudo. |
| XV | O Diabo | Preço do poder | Se suas cartas cobrarem vida, ganhe 2 de ataque. |
| XVI | A Torre | Ruína | Ao resolver Paus com ataque, ignore 2 de escudo adicionais. |
| XVII | A Estrela | Esperança | Se começou com 8 de vida ou menos e resolveu uma carta, recupere 1 de vida. |
| XVIII | A Lua | Reflexo | Ao resolver seu Presságio, ganhe 1 de escudo que reflete o dano bloqueado. |
| XIX | O Sol | Zênite | Transforme a cura acima de 20 em ataque. Calcule o excesso antes dos danos desta rodada. |
| XX | O Julgamento | Despertar | Uma vez por duelo, se sua vida final for exatamente 0, volte com 1 de vida. |
| XXI | O Mundo | Ciclo completo | Se os quatro naipes já estiverem no seu Passado e você resolver uma carta, ganhe 1 de ataque. |

**Limites.** O Louco só pode trocar com a própria mão quando o Presságio estiver prestes a resolver. A troca é revelada com as escolhas. Na estreia do Hierofante não há última carta para comparar. Um Presságio sem carta do Presente conta como uma carta em resolução. O Enforcado e a Sacerdotisa podem ativar na preparação, sem que o Presságio recém-anunciado produza seu próprio efeito.

## 7. Vitória, empate e fim do baralho

- Se apenas um Regente mantiver vida positiva, ele vence. Se ambos caírem, compare os valores finais com sinal. Quem acabou em −1 vence quem acabou em −3.
- Se ambos caírem com a mesma vida e ambos puderem jogar uma carta da mão ou comprar, restaure ambos a 1 e dispute **uma** rodada extra. Preserve escudo guardado, memória de dano, Passado, poderes já gastos e Presságios pendentes. Só se joga no Presente. Compare a vida ao final, mesmo se ambos sobreviverem. Igualdade é empate.
- Sem carta disponível para a rodada extra em qualquer dos lados, a queda igual dá empate. Um Presságio pendente não conta como carta de mão.
- Com a pilha de compra vazia, continue jogando da mão. Se ambas as mãos e pilhas estiverem vazias e os dois sobreviverem, resolva antes qualquer Presságio remanescente. Depois vence a maior vida. Igualdade é empate. Assim, a 16ª escolha pode deixar um último Presságio para a rodada 17.
- A prévia não usa cronômetro. A meta experimental é 20 segundos por escolha simultânea. Tempo de leitura, animações, acessibilidade e reconexão precisam de teste com pessoas antes de fixar penalidades.

## 8. Uma decisão da partida

O Imperador e a Sacerdotisa começam com 20. A tabela segue a mesa da demonstração.

| Rodada | Imperador | Sacerdotisa | Vida ao fim |
|---|---|---|---|
| 1 | Golpe Real | Flecha Noturna | 16 e 16 |
| 2 | Véu de Ouro | Três Flechas | 16 e 16. Dos 4 de escudo, 1 foi ignorado e 3 bloquearam o ataque. |
| 3 | Brasa Viva | Prepara Fogo Profano | 16 e 14 |
| 4, caminho A | Lâmina agora | Véu de Ouro e Fogo Profano | 14 e 14. O Véu bloqueou os 3 da Lâmina. |
| 4, caminho B | Prepara a Lâmina | Véu de Ouro e Fogo Profano | 12 e 14. A Vigília somou 2 ao Fogo. A Lâmina valerá 6 na rodada 5. |

A informação pública na escolha da rodada 4 é o Fogo Profano e o poder da Sacerdotisa. O Véu ainda está escondido. Os dois caminhos permitem comparar o resultado depois da revelação. Preparar expõe a Lâmina ao rival e abre a chance de combiná-la com outra carta.

## 9. Baralhos para começar

**O Mago** · Experimente resolver naipes diferentes juntos.

- Espadas (4) — Flecha Noturna, Lâmina da Vingança, Juramento de Sangue, Batedor.
- Copas (4) — Cálice do Destino, Taça Partida, Maré Lunar, Cavaleiro da Bruma.
- Ouros (4) — Véu de Ouro, Armadura de Espinhos, Bastião, Fortaleza Antiga.
- Paus (4) — Brasa Viva, Fogo Profano, Cometa, Aprendiz de Fogo.

**O Imperador** · Segure o ataque do rival e devolva o dano que bloquear.

- Espadas (4) — Flecha Noturna, Guarda da Alvorada, Lâmina da Vingança, Golpe Real.
- Copas (3) — Água Parada, Taça Partida, Maré Lunar.
- Ouros (6) — Véu de Ouro, Muralha de Marfim, Armadura de Espinhos, Bastião, Espelho de Bronze, Rei de Pedra.
- Paus (3) — Fogo Profano, Cometa, Rei da Forja.

**O Sol** · Crie pressão com o excesso de cura. Observe sua vida antes da revelação.

- Espadas (3) — Fio Duplo, Lâmina da Vingança, Cerco.
- Copas (8) — Fonte Serena, Brinde dos Três, Água Parada, Memória das Águas, Maré Lunar, Banquete, Cavaleiro da Bruma, Rainha das Marés.
- Ouros (2) — Véu de Ouro, Armadura de Espinhos.
- Paus (3) — Fogo Profano, Festa das Lanternas, Fênix.

## 10. Laboratório e escopo digital

**Variante opcional · Eclipse.** A partir da rodada 9, ambos perdem vida igual ao número da rodada menos 8. A perda passa de 1 para 2, depois 3 e assim por diante. Aplique junto dos custos de vida, antes do Julgamento. Não ativa a Lâmina nem passa por escudo. A regra base continua sem desgaste. Consulte o relatório de testes antes de considerar sua adoção.

A interface deve preservar a pintura original ampliável, o título na mão e os efeitos ao selecionar. O Passado mostra o efeito efetivo por rodada. A leitura final do duelo poderá destacar três eventos reais, sem alterar o vencedor. O catálogo, o construtor de baralhos, o tutorial e o modo independente de leitura tradicional de tarô são partes do plano de produto. A leitura independente não usa vitória, derrota ou efeitos de combate.

### Histórico

Fases iniciais exploraram soluções que o projeto abandonou, entre elas mana e criaturas persistentes. A v0.2 fixou a vida em 20. A v0.3 expande a coleção e permite repetir os testes pelo projeto no VS Code. Os valores ainda pedem partidas humanas, sobretudo o equilíbrio entre cura, ataque e desgaste.

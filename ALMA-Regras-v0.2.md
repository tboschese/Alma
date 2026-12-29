# ALMA — Duelo de Arcanos

**Livro de regras e especificação de jogabilidade · v0.2**  
Status: proposta para protótipo digital mobile-first, ainda sujeita a playtests.

## 1. Visão

O passado não pode ser desfeito. O presente exige uma escolha. O futuro ainda pode ser escrito.

ALMA é um jogo competitivo de cartas inspirado no tarô, para dois jogadores, com partidas de até dez minutos como meta. Sua identidade está no confronto de efeitos e na possibilidade de preparar o futuro por meio do Presságio. A profundidade deve nascer das combinações e do contexto, não de regras excessivas ou receitas de combos.

## 2. Componentes

- 22 Arcanos Maiores: Regentes, cada qual com um poder próprio.
- 56 Arcanos Menores: quatro naipes de 14 cartas (Ás a Dez, Valete, Cavaleiro, Rainha e Rei).
- Cada jogador escolhe um Regente e monta um baralho de 16 Arcanos Menores distintos.
- Todos os arcanos competitivos devem estar disponíveis gratuitamente.
- Não existem cartas de mana, pontos de mana por turno, corredores de combate ou criaturas persistentes na versão atual. As ilustrações podem representar criaturas, mas sua função mecânica é produzir efeitos.

## 3. Preparação

Cada Regente começa com 20 pontos de vida. Cada jogador embaralha seu baralho e compra quatro cartas. Os Regentes e seus poderes são públicos; as mãos são privadas.

Para o primeiro protótipo, recomenda-se permitir quaisquer 16 Arcanos Menores sem repetição, independentemente do naipe. A construção livre ainda precisa ser comparada com modelos de afinidade e especialização.

## 4. As três áreas

| Área | Função |
|---|---|
| Passado | Descarte público de cartas já utilizadas. Permite acompanhar o que não está mais disponível. |
| Presente | Carta escolhida para produzir seu efeito na rodada atual. |
| Futuro (Presságio) | Uma carta pública preparada para produzir seu efeito na próxima rodada. |

O Passado não tem efeitos automáticos. Uma carta só interage com o descarte se seu texto autorizar explicitamente.

## 5. Como funciona uma rodada

1. Ambos compram uma carta, se houver cartas no baralho.
2. Cada jogador escolhe uma carta da mão e decide se será usada no Presente ou preparada como Presságio, quando permitido.
3. As escolhas são reveladas juntas. Não há etapa de adivinhação da carta rival.
4. O Presságio da rodada anterior, se existir, resolve junto da carta atual. Um novo Presságio não produz efeito nesta rodada.
5. Os efeitos dos dois lados são resolvidos; a vida dos Regentes é atualizada.
6. Cartas utilizadas vão para o Passado; escudos temporários expiram, salvo poderes que os preservem.
7. Verifica-se a condição de vitória.

A simultaneidade evita vantagem de ordem e espera prolongada. O jogador deve conseguir ler a mesa e escolher com calma dentro de um limite curto.

## 6. Presságio — a mecânica central

Em vez de usar uma carta imediatamente, o jogador pode prepará-la para a próxima rodada. Ela fica revelada, protegida e ocupa o único espaço de Presságio daquele jogador.

Na rodada seguinte, o Presságio produz seu efeito junto da nova carta do Presente. Não é permitido preparar outro Presságio na rodada em que o anterior resolve. O Presságio não recebe bônus automático de força: a vantagem é combinar dois efeitos, ao custo de abrir mão de um efeito imediato e revelar parte da estratégia.

Exemplo: preparar uma Lâmina da Vingança, aceitar dano agora e combiná-la com Fogo Profano na rodada seguinte. O rival vê a Lâmina e pode se preparar, mas não conhece a segunda carta.

Por padrão, não se cancela ou remove um Presságio. Poderes explicitamente definidos podem alterar o próprio Presságio, como o do Louco.

## 7. Resolução de efeitos

Para tornar o protótipo implementável, propõe-se a seguinte ordem determinística (ainda não aprovada em playtest):

1. Capturar o estado inicial da rodada e avaliar condições baseadas no passado.
2. Resolver modificadores de ataque, defesa e cura, incluindo os poderes aplicáveis dos Regentes.
3. Somar ataques e escudos de cada lado; aplicar penetração de escudo.
4. Calcular dano bloqueado, dano recebido, contra-ataques e cura.
5. Aplicar simultaneamente a variação líquida de vida; limitar a vida máxima a 20.
6. Registrar o dano efetivamente recebido e demais eventos para a próxima rodada.

Efeitos não devem depender da ordem de clique. Contra-ataques não desencadeiam novos contra-ataques na mesma rodada. Para o protótipo, dano refletido não é bloqueado novamente; esta é uma decisão técnica provisória para evitar ciclos. A cura excedente do Sol é calculada sobre a vida inicial, antes do dano simultâneo, e convertida em ataque normal.

Exemplo: ataque 8 contra escudo 5 com penetração 2. O escudo efetivo é 3, portanto passam 5 pontos de dano.

## 8. Identidade dos naipes

| Naipe | Tendência |
|---|---|
| Espadas | Dano, pressão e vingança |
| Copas | Cura, recuperação e manipulação de vida |
| Ouros | Proteção, resistência e contra-ataque |
| Paus | Transformação, amplificação e ruptura |

São tendências, não restrições rígidas. Nenhuma carta deve depender exclusivamente de um Regente ou de um combo predefinido. O valor de uma carta deve variar conforme o momento, o adversário e o Presságio.

## 9. Cartas experimentais

Os nomes abaixo são nomes de trabalho; o vínculo com os 56 arcanos tradicionais ainda será definido.

| Carta | Naipe | Efeito proposto |
|---|---|---|
| Lâmina da Vingança | Espadas | Causa 3 de dano; causa 6 se você recebeu dano na rodada anterior. |
| Cálice do Destino | Copas | Aproxima as vidas por transferência entre Regentes, limitada a 4 pontos por jogador. A fórmula exata ainda está em aberto. |
| Armadura de Espinhos | Ouros | Gera 3 de escudo e devolve o dano que bloqueou. |
| Fogo Profano | Paus | Causa 2 de dano e permite que o ataque total ignore até 2 pontos de escudo nesta rodada. |

Exemplo de combinação: Lâmina da Vingança ativada (6) + Fogo Profano (2) = ataque 8 com penetração 2. Contra escudo 5, causa 5 de dano. O contra-ataque da Armadura, se presente, é calculado sobre o dano realmente bloqueado por ela.

## 10. Regentes experimentais

| Regente | Poder |
|---|---|
| O Sol | Transforma cura excedente em dano ao adversário. |
| O Imperador | Preserva até 1 ponto de escudo não utilizado para a próxima rodada. |
| O Louco | Uma vez por partida, pode substituir seu Presságio por uma carta da mão antes da revelação da rodada em que ele resolve. |

Para o Louco, propõe-se devolver a carta substituída à mão, manter a nova como Presságio e revelar a troca junto das escolhas. O poder não permite uma segunda troca na partida. Os outros 19 Regentes ainda precisam ser definidos.

Os poderes devem alterar pequenas regras gerais, permitindo combinações emergentes. Evitar bônus que obriguem o uso de cartas específicas.

## 11. Vitória e encerramento

- Vence quem reduzir o Regente rival a zero ou menos de vida, permanecendo vivo.
- Se ambos caírem simultaneamente, vence quem tiver o maior valor de vida final, mesmo que negativo.
- Se ambos tiverem exatamente a mesma vida final, propõe-se uma rodada extra com 1 ponto de vida cada, sem novo Presságio, se ambos ainda tiverem cartas disponíveis. Persistindo a igualdade, empate.
- O encerramento por esgotamento de cartas ainda não foi definido para esta versão. Para o protótipo, propõe-se permitir passar quando não houver carta na mão, resolver Presságios pendentes e, quando nenhum jogador puder agir, declarar vencedor quem tiver mais vida (ou empate).
- Meta de duração: até 10 minutos. Sugestão provisória: limite de 20 segundos de escolha por rodada e resolução visual curta; validar tempo real antes de estabelecer um limite rígido de partida.

## 12. Narrativa do duelo

Cada partida representa uma disputa pelo destino. A narrativa emerge das escolhas, não de diálogos longos.

Ao final, apresentar uma leitura curta das três cartas ou acontecimentos decisivos, associando Passado, Presente e Futuro. A seleção deve refletir eventos reais da partida, como dano evitado, Presságio decisivo ou virada de vida. Essa leitura não altera o resultado competitivo.

## 13. Experiência digital

- Duelo: partida, Regentes, vida, mão, descarte público, Presente e Presságio.
- Arcanos: coleção e consulta de efeitos.
- Baralhos: montagem e experimentação de estratégias.
- Grimório: regras e tutorial jogável.
- Oráculo: modo independente de leitura tradicional de tarô, sem vitória ou derrota; tiragens a definir posteriormente.

Direção visual: fantasia medieval sombria, dourado envelhecido, preto e vermelho profundo, com interface limpa e legível em celular. O mockup da caixa é referência estética, não definição de um produto físico nem fonte de regras.

## 14. Monetização e integridade competitiva

Sem pay-to-win: nenhuma carta, poder, melhoria de atributo ou vantagem competitiva exclusiva de pagamento. Monetização possível por ilustrações alternativas, versos, tabuleiros, animações e outros cosméticos. Progressão e ranking não devem alterar a força das cartas.

## 15. Próximos testes e decisões abertas

- Validar se preparar um Presságio é uma escolha situacional, e não uma obrigação ou uma armadilha.
- Testar construção livre contra afinidade de naipe e especialização.
- Definir os 56 efeitos e os 22 poderes, preservando a simbologia do tarô.
- Medir equilíbrio entre Regentes, estratégias agressivas, defensivas e de combinação.
- Testar dano simultâneo, cura excedente, escudos preservados, reflexão, efeitos condicionais e interações com descarte.
- Definir fórmula do Cálice do Destino, esgotamento, desempate, desconexão e escolha por tempo esgotado.
- Medir duração real com 20 pontos de vida, empates, diversidade de baralhos e vontade espontânea de jogar novamente. Validar a meta de até 10 minutos; se necessário, ajustar primeiro a potência das cartas.
- Validar com jogadores humanos antes de tratar números e poderes como definitivos.

## 16. Histórico das decisões

As versões anteriores exploraram mana crescente, criaturas persistentes, bloqueadores e corredores de combate. Foram abandonadas para evitar reproduzir Magic e Hearthstone. Também foi descartada a etapa de prever qual carta o rival escolheria, por tornar a rodada confusa. O núcleo atual é efeito contra efeito, uma carta escolhida por rodada e Presságio visível para combinar efeitos futuros.

Os números de simulações discutidos anteriormente não acompanham este documento como evidência reproduzível: não há código ou logs de teste anexados. As regras e valores acima são hipóteses de protótipo, não comprovação de balanceamento. A ordem de resolução, detalhes do Louco, regra de esgotamento e tempo de escolha foram explicitados como propostas para permitir implementação e revisão.

### v0.2 — Vida dos Regentes

Vida inicial e máxima alteradas de 18 para 20 pontos por Regente. A meta de duração permanece em até 10 minutos. As demais regras permanecem inalteradas; o impacto no balanceamento ainda precisa ser validado.

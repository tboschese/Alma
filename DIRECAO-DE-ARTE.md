# ALMA · Direção de arte

A primeira leitura é a silhueta. A segunda revela o que aconteceu. Na Lâmina da Vingança, uma aliança presa à espada é a pista sobre o motivo do duelo.

## Pintura de fantasia dos anos 1980

Trabalhe como numa capa de livro de aventura impressa em papel poroso. Comece pela massa escura do personagem, escolha uma fonte de luz e reserve uma grande área de silêncio. Varie as bordas. O aço pode ter um único reflexo bem definido enquanto a capa se perde no céu. Deixe marcas localizadas de pincel, tinta irregular e granulação perceptível principalmente nas sombras. Preserve a cor profunda dos pigmentos.

Cada naipe precisa de variedade. Uma figura de costas, um cavalo descansando, uma tempestade distante e uma mão sobre um objeto contam histórias diferentes. Reserve o clarão de quatro pontas para raras cenas. Evite repetir céu cortado por feixe, simetria frontal, chiaroscuro uniforme, brilho de contorno, saturação igual em todas as cores e cenas em que todos os personagens posam em triunfo.

## Leitura na mesa

Os Regentes são cartas verticais permanentes. Reserve os algarismos romanos aos Arcanos Maiores. O nome do Regente fica sob a pintura, e a vida de cada lado no alto, perto do centro da mesa. Nos Menores, o alto da carta mostra a identidade do tarô e o rodapé mostra o nome de combate. Seis de Espadas e Lâmina da Vingança são a mesma carta. A correspondência é uma escolha criativa desta edição. O número do tarô não equivale ao dano. A descrição, uma frase da carta e a previsão de cada momento aparecem ao abrir a carta. Mantenha o desenho em arquivo próprio e o texto da interface em HTML para não perder nitidez. Confira cada arte grande, na mão e na miniatura de Presságio. A visualização ampliada deve preservar a proporção original.

## Moldura, carta aberta e selos

A moldura é um passe-partout: papel escuro de bordas gastas e um fio de marfim em volta da pintura, sem ouro e sem brilho. O dos Regentes é de meia-noite, com o algarismo romano entre constelações. Nos Menores o pano vem tingido pelo naipe, para reconhecê-lo de relance: aço para Espadas, vinho para Copas, bronze para Ouros e musgo para Paus. A identidade do tarô, no alto, leva a mesma cor. Cada moldura é uma imagem só, aplicada por web/moldura.css: web/moldura-regente.png, web/moldura-naipe-0.webp a web/moldura-naipe-3.webp, na ordem dos naipes, e web/moldura-menor.png, de meia-noite, para o Regente que traz o nome no rodapé. A miniatura e a carta estreita levam apenas o fio, na cor do naipe.

Ao toque, a carta cresce do lugar onde estava. Ao lado da pintura ficam o efeito e uma frase curta, dita por alguém daquele mundo, sem números e sem repetir a regra. As frases estão em web/citacoes.js. Os valores de combate ficam fora da pintura, em selos com os símbolos do palco: lâmina para o ataque, escudo, coração para a cura e gota para o custo. O selo aceso avisa que a rodada pôs o valor acima do normal da carta. Cada lado da mesa guarda o Passado numa pilha que abre ao toque e reserva um lugar para o Presságio esperar.

## A mesa

A mesa é um palco só, sem painéis nem caixas: o cenário aparece inteiro atrás das cartas. São quatro, do mesmo pintor e da mesma noite, e cada duelo sorteia um: O Vale, O Estuário, A Colina das Lanternas e O Passo. Todos guardam o centro quieto, o primeiro plano escuro e o que chama o olho nas pontas, onde as cartas não cobrem. Você fica à esquerda e o rival à direita, com os dois Regentes voltados para o centro. No centro ficam os dois lugares do Presente. Nas pontas, cada lado empilha o Passado e guarda o Presságio. A mão fica embaixo, em leque, e os versos da mão do rival no alto. A carta escolhida sai da mão e ocupa o lugar dela na mesa, com um fio de brasa em volta, até a jogada ser fechada. Os selos ficam ao lado da carta, nunca sobre a pintura. O rodapé leva a rodada, o trilho das cinco fases e uma única ação.

No fim da rodada, o saldo ocupa a mesa. Os Regentes vão para as pontas, as cartas resolvidas ficam ao lado de cada um e os ataques se cruzam no centro. Embaixo aparecem só as medidas que mudaram naquela rodada, além do dano sofrido. O fim do duelo traz o resultado em letras grandes e os dois Regentes, com o vencido em tom apagado.

As posições estão em web/mesa.css, em unidades que acompanham a tela, para a mesa caber inteira sem rolagem. Em retrato a divisão é a mesma, com o Passado e o Presságio numa fileira abaixo do Presente e o baralho guardado no Menu. Ao mudar uma posição, confira a mesa deitada e em pé, com a mão cheia, com Presságio dos dois lados e no saldo da rodada.

## Após a batalha

É a direção principal do jogo inteiro. O vale prolonga a paisagem da Lâmina. A lua ilumina o fundo e deixa o primeiro plano para as cartas. Repita a espada e a aliança em apenas dois lugares, no L do logotipo e no verso das cartas. O verso é pintado: pano de meia-noite gasto, com a espada e a aliança em marfim. O logotipo parece impresso, e não recortado: tinta marfim sobre papel poroso, com desgaste perto da base e a aliança em ouro velho, fosco. Marfim envelhecido para a letra, azul de meia-noite nas sombras e ferrugem nas ações. Use o contraste para manter a leitura em tamanhos pequenos. Títulos, nomes, rótulos e ações em Cinzel. Textos e efeitos em Alegreya, com algarismos alinhados para os valores de combate.

Cada carta tem a própria pintura, feita sozinha e em tamanho cheio, de 941 por 1672, nunca em prancha. Quinze já estão nesse padrão. Seis Regentes: O Louco, O Mago, A Sacerdotisa, A Imperatriz, O Imperador e O Hierofante. Nove Menores: a Lâmina da Vingança, Flecha Noturna, Juramento de Sangue, Fonte Serena, Cálice do Destino, Muralha de Marfim, Rei de Pedra, Brasa Viva e Festa das Lanternas. Os outros 16 Regentes e três Menores ainda vêm das pranchas antigas e serão refeitos. 44 Menores ainda não têm pintura. A referência de escala e acabamento é a Lâmina, em web/silencio.png. O diário de cada pintura, com o pedido usado, fica em arte/. A aba Arte conserva os estudos Noite estelar, Ruínas e Dourado para comparação.

## Para acrescentar uma carta

Mantenha o valor e o naipe definidos pelo índice de web/cartas.js. Grave a pintura em web/cartas/, em 941 por 1672: r04.webp para o Regente IV, m15.webp para o Menor de ID 15. Inclua a chave em proprias, em web/arte.js. A partida passa a usar a pintura no lugar da face de texto. Escreva a frase dela em web/citacoes.js. Confira a carta aberta, na mão, no Presente, no Presságio, na pilha do Passado, no saldo da rodada, no catálogo, no zoom e na mesa em retrato. Use as duas primeiras linhas da descrição para dizer o que acontece, com o gatilho perto do valor que ele muda.

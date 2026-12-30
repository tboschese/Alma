# ALMA · Direção de arte

A primeira leitura é a silhueta. A segunda revela o que aconteceu. Na Lâmina da Vingança, uma aliança presa à espada é a pista sobre o motivo do duelo.

## Pintura de fantasia dos anos 1980

Trabalhe como numa capa de livro de aventura impressa em papel poroso. Comece pela massa escura do personagem, escolha uma fonte de luz e reserve uma grande área de silêncio. Varie as bordas. O aço pode ter um único reflexo bem definido enquanto a capa se perde no céu. Deixe marcas localizadas de pincel, tinta irregular e granulação perceptível principalmente nas sombras. Preserve a cor profunda dos pigmentos.

Cada naipe precisa de variedade. Uma figura de costas, um cavalo descansando, uma tempestade distante e uma mão sobre um objeto contam histórias diferentes. Reserve o clarão de quatro pontas para raras cenas. Evite repetir céu cortado por feixe, simetria frontal, chiaroscuro uniforme, brilho de contorno, saturação igual em todas as cores e cenas em que todos os personagens posam em triunfo.

## Leitura na mesa

Os Regentes são cartas verticais permanentes. Reserve os algarismos romanos aos Arcanos Maiores. A vida fica ao lado da pintura. Nos Menores, o alto da carta mostra a identidade do tarô e o rodapé mostra o nome de combate. Seis de Espadas e Lâmina da Vingança são a mesma carta. A correspondência é uma escolha criativa desta edição. O número do tarô não equivale ao dano. A descrição, uma frase da carta e a previsão de cada momento aparecem ao abrir a carta. Mantenha o desenho em arquivo próprio e o texto da interface em HTML para não perder nitidez. Confira cada arte grande, na mão e na miniatura de Presságio. A visualização ampliada deve preservar a proporção original.

## Moldura, carta aberta e selos

A moldura é um passe-partout de meia-noite: papel azul-escuro de bordas gastas e um fio de marfim em volta da pintura, sem ouro e sem brilho. Nos Menores, a identidade do tarô vem tingida pela cor do naipe. Nos Regentes, o algarismo romano fica entre constelações. Cada moldura é uma imagem só, web/moldura-menor.png e web/moldura-regente.png, aplicada por web/moldura.css. A miniatura e a carta estreita levam apenas o fio.

Ao toque, a carta cresce do lugar onde estava. Ao lado da pintura ficam o efeito e uma frase curta, dita por alguém daquele mundo, sem números e sem repetir a regra. As frases estão em web/citacoes.js. Os valores de combate ficam fora da pintura, em selos com os símbolos do palco: lâmina para o ataque, escudo, coração para a cura e gota para o custo. O selo aceso avisa que a rodada pôs o valor acima do normal da carta. Cada lado da mesa guarda o Passado numa pilha que abre ao toque e reserva um lugar para o Presságio esperar.

## Após a batalha

É a direção principal do jogo inteiro. O vale prolonga a paisagem da Lâmina. A lua ilumina o fundo e deixa o primeiro plano para as cartas. Repita a espada e a aliança em apenas dois lugares, no L do logotipo e no verso das cartas. O verso é pintado: pano de meia-noite gasto, com a espada e a aliança em marfim. O logotipo parece impresso, e não recortado: tinta marfim sobre papel poroso, com desgaste perto da base e a aliança em ouro velho, fosco. Marfim envelhecido para a letra, azul de meia-noite nas sombras e ferrugem nas ações. Use o contraste para manter a leitura em tamanhos pequenos. Títulos, nomes, rótulos e ações em Cinzel. Textos e efeitos em Alegreya, com algarismos alinhados para os valores de combate.

Cada carta tem a própria pintura, feita sozinha e em tamanho cheio, de 941 por 1672, nunca em prancha. Sete já estão nesse padrão: a Lâmina da Vingança, O Imperador, A Sacerdotisa, Cálice do Destino, Juramento de Sangue, Muralha de Marfim e Brasa Viva. Os outros 20 Regentes e três Menores ainda vêm das pranchas antigas e serão refeitos. 48 Menores ainda não têm pintura. A referência de escala e acabamento é a Lâmina, em web/silencio.png. O diário de cada pintura, com o pedido usado, fica em arte/. A aba Arte conserva os estudos Noite estelar, Ruínas e Dourado para comparação.

## Para acrescentar uma carta

Mantenha o valor e o naipe definidos pelo índice de web/cartas.js. Grave a pintura em web/cartas/, em 941 por 1672: r04.webp para o Regente IV, m15.webp para o Menor de ID 15. Inclua a chave em proprias, em web/arte.js. A partida passa a usar a pintura no lugar da face de texto. Escreva a frase dela em web/citacoes.js. Confira a carta aberta, ao lado de um Regente, na mão, na pilha do Passado, no catálogo, no zoom e na mesa em retrato. Use as duas primeiras linhas da descrição para dizer o que acontece, com o gatilho perto do valor que ele muda.

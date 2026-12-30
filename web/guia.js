// Guia dos Regentes para a tela de escolha: como cada um joga e com quais Arcanos Menores combina.
// Tudo aqui sai das regras em cartas.js e motor.js. O teste em testes/guia.test.js confere, no motor,
// que cada carta indicada faz o que o guia promete.
// estilo: o jeito de jogar em duas ou três palavras. jeito: o que fazer na mesa, em uma frase.
// naipes: até dois naipes em que o baralho deve se apoiar (0 Espadas, 1 Copas, 2 Ouros, 3 Paus), o principal primeiro.
// Lista vazia: o poder não depende de naipe e pede um baralho variado.
// baralho: a composição sorteada que mais combina (chave de composicoes, em baralhos.js).
// cartas: quatro Menores que mostram a combinação. motivo: o que essas quatro têm em comum.
export const guia=[
 {estilo:'Improviso',jeito:'Prepare um Presságio sem medo: na hora de resolver, troque por outra carta da mão, que entra já como Presságio.',
  naipes:[],baralho:'Misto',cartas:[49,2,37,21],motivo:'Valem mais como Presságio, e o Salto de fé as põe nesse lugar na hora.'},
 {estilo:'Combinação',jeito:'Resolva sempre duas cartas de naipes diferentes: uma espera como Presságio, a outra vem no Presente.',
  naipes:[],baralho:'Misto',cartas:[52,44,16,40],motivo:'Ficam mais fortes ao lado de outro naipe, a mesma condição da Transmutação.'},
 {estilo:'Leitura do rival',jeito:'Adivinhe a rodada em que o rival prepara um Presságio: nela, seu golpe causa 2 a mais, além da guarda baixa.',
  naipes:[],baralho:'Misto',cartas:[10,6,46,39],motivo:'Pagam quando você adivinha o que o rival faz na rodada: preparar, ou resolver certo naipe.'},
 {estilo:'Sustento',jeito:'Resolva Copas em toda rodada: cada rodada com Copas devolve 1 de vida a mais, e o duelo longo passa a ser seu.',
  naipes:[1],baralho:'Sustento',cartas:[25,18,40,45],motivo:'São Copas que também atacam, ou cartas que curam quando vêm com Copas.'},
 {estilo:'Muralha',jeito:'Levante mais escudo do que o rival consegue quebrar: até 2 do que sobrar intacto fica para a rodada seguinte.',
  naipes:[2],baralho:'Sustento',cartas:[30,37,35,33],motivo:'Dão escudo alto, que sobra para guardar, ou devolvem o dano bloqueado.'},
 {estilo:'Sequência',jeito:'Repita o naipe da última carta que resolveu. Enquanto a sequência durar, toda rodada rende 1 de ataque e 1 de escudo.',
  naipes:[0,3],baralho:'Pressão',cartas:[5,4,49,50],motivo:'Golpes firmes em dois naipes só: com eles em maioria, a sequência não quebra.'},
 {estilo:'Pares',jeito:'Resolva duas cartas do mesmo naipe, uma como Presságio e outra no Presente: cada par devolve 2 de vida e traz 2 de escudo.',
  naipes:[3,1],baralho:'Pressão',cartas:[42,49,19,21],motivo:'Uma vale mais acompanhada e a outra vale mais como Presságio, no mesmo naipe.'},
 {estilo:'Pressão contínua',jeito:'Fira o rival toda rodada. Enquanto ele vier de uma rodada com dano, seu ataque ganha 1 e você ganha 1 de escudo.',
  naipes:[0,3],baralho:'Pressão',cartas:[2,43,12,53],motivo:'Furam o escudo para o dano não falhar, ou valem mais com o rival ferido.'},
 {estilo:'Virada',jeito:'Não tema ficar com pouca vida: com 10 ou menos, toda carta que você resolve vem com 1 de ataque a mais.',
  naipes:[0,3],baralho:'Pressão',cartas:[9,50,22,32],motivo:'Ficam mais fortes com 10 de vida ou menos, como a Coragem.'},
 {estilo:'Contragolpe',jeito:'Quando o Presságio do rival for resolver, responda com uma carta só: ela vem com 4 de escudo.',
  naipes:[2,1],baralho:'Sustento',cartas:[20,35,36,33],motivo:'Valem mais contra um Presságio em resolução, ou devolvem o que o escudo segura.'},
 {estilo:'Rodadas marcadas',jeito:'As rodadas 3, 6 e 9 são suas. Prepare o Presságio na rodada anterior para resolver duas cartas nelas.',
  naipes:[],baralho:'Misto',cartas:[49,21,37,48],motivo:'Preparadas nas rodadas 2, 5 e 8, resolvem como Presságio na rodada do Giro.'},
 {estilo:'Recuperação',jeito:'Ficar atrás em vida não é o fim: nessas rodadas você recupera 1 de vida e suas melhores cartas acendem.',
  naipes:[1],baralho:'Sustento',cartas:[4,41,26,18],motivo:'Valem mais quando você está atrás em vida ou vem de uma rodada com dano.'},
 {estilo:'Dois tempos',jeito:'Alterne: numa rodada prepara o Presságio atrás de 2 de escudo, na outra resolve duas cartas de uma vez.',
  naipes:[],baralho:'Misto',cartas:[21,49,31,2],motivo:'Valem mais como Presságio, a jogada que a Entrega recompensa.'},
 {estilo:'Finalização',jeito:'Leve o rival a 10 de vida o quanto antes. Daí em diante, seu ataque causa 2 a mais em toda rodada.',
  naipes:[0,3],baralho:'Pressão',cartas:[8,51,47,13],motivo:'Derrubam a vida depressa, ou ficam mais fortes com você à frente em vida.'},
 {estilo:'Resistência',jeito:'Cure um pouco em toda rodada: a rodada em que você recupera vida vem com 2 de escudo.',
  naipes:[1,2],baralho:'Sustento',cartas:[17,25,36,24],motivo:'Recuperam vida e fazem outra coisa junto, então a Alquimia entra sem perder a rodada.'},
 {estilo:'Agressão',jeito:'Você começa com 18 de vida e precisa acabar logo. Ataque em toda rodada: seu ataque causa 1 a mais.',
  naipes:[],baralho:'Misto',cartas:[4,18,26,50],motivo:'Acendem com você atrás em vida, ferido ou com pouca vida, e o Diabo já começa atrás.'},
 {estilo:'Quebra-escudo',jeito:'O escudo do rival vale 2 a menos contra você. Escolha os golpes mais pesados e deixe a defesa dele sem uso.',
  naipes:[0,3],baralho:'Pressão',cartas:[8,51,0,13],motivo:'São os golpes mais pesados: a Ruína já fura o escudo, então o que conta é o dano.'},
 {estilo:'Sobrevivência',jeito:'Com 10 de vida ou menos, cada rodada em que você resolve uma carta só devolve 1 de vida. Você custa a cair.',
  naipes:[1,2],baralho:'Sustento',cartas:[22,32,50,9],motivo:'Ficam mais fortes com 10 de vida ou menos, como a Esperança.'},
 {estilo:'Presságio que fere',jeito:'Prepare Presságios de ataque. Quando eles resolvem, o golpe vem com 1 a mais, além do Presságio cumprido.',
  naipes:[3,0],baralho:'Pressão',cartas:[49,2,48,37],motivo:'Atacam mais como Presságio, a rodada em que o Reflexo vale.'},
 {estilo:'Cura que ataca',jeito:'Na rodada em que você recupera vida, ganha também 1 de ataque. Cure e pressione ao mesmo tempo.',
  naipes:[1,3],baralho:'Sustento',cartas:[25,18,26,50],motivo:'Curam e atacam na mesma carta, e o Zênite soma mais 1.'},
 {estilo:'Segunda chance',jeito:'Arrisque mais do que os outros: na primeira vez que cair, você volta com 2 de vida.',
  naipes:[0,3],baralho:'Pressão',cartas:[8,22,9,50],motivo:'Cobram vida para bater forte, ou acendem com pouca vida, depois do Despertar.'},
 {estilo:'Variedade',jeito:'Passe pelos quatro naipes logo cedo. Com os quatro no Passado, toda rodada rende 1 de ataque até o fim.',
  naipes:[],baralho:'Misto',cartas:[34,54,44,16],motivo:'Pedem os quatro naipes no Passado, como o Ciclo completo, ou outro naipe ao lado.'}
]

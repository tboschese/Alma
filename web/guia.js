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
  naipes:[],baralho:'Misto',cartas:[49,2,37,31],motivo:'Valem mais como Presságio, e o Salto de fé as põe nesse lugar na hora.'},
 {estilo:'Combinação',jeito:'Resolva sempre duas cartas de naipes diferentes: uma espera como Presságio, a outra vem no Presente.',
  naipes:[],baralho:'Misto',cartas:[44,16,27,40],motivo:'Ficam mais fortes ao lado de outro naipe, a mesma condição da Transmutação.'},
 {estilo:'Leitura do rival',jeito:'Adivinhe a rodada em que o rival prepara um Presságio: nela, seu golpe causa 2 a mais, além da guarda baixa.',
  naipes:[],baralho:'Misto',cartas:[10,3,46,39],motivo:'Pagam quando você adivinha a jogada do rival: preparar, vir com uma carta só ou certo naipe.'},
 {estilo:'Sustento',jeito:'Resolva Copas em toda rodada: cada uma devolve 1 de vida a mais, e a vida que passar de 20 vira ataque, até 3.',
  naipes:[1],baralho:'Sustento',cartas:[25,18,40,45],motivo:'São Copas que também atacam, ou cartas que curam quando vêm com Copas.'},
 {estilo:'Muralha',jeito:'Levante mais escudo do que o rival consegue quebrar: até 2 do que sobrar intacto fica para a rodada seguinte.',
  naipes:[2],baralho:'Sustento',cartas:[30,37,35,33],motivo:'Dão escudo alto, que sobra para guardar, ou devolvem o dano bloqueado.'},
 {estilo:'Sequência',jeito:'Repita o naipe da última carta que resolveu. Enquanto a sequência durar, toda rodada rende 1 de ataque e 1 de escudo.',
  naipes:[0,3],baralho:'Pressão',cartas:[5,4,43,50],motivo:'Golpes firmes em dois naipes só: com eles em maioria, a sequência não quebra.'},
 {estilo:'Pares',jeito:'Resolva duas cartas do mesmo naipe, uma como Presságio e outra no Presente: cada par devolve 2 de vida e traz 2 de escudo.',
  naipes:[3,1],baralho:'Pressão',cartas:[42,49,18,24],motivo:'Valem mais ao lado de outra carta ou como Presságio, e cada dupla é do mesmo naipe.'},
 {estilo:'Pressão contínua',jeito:'Fira o rival toda rodada: cada rodada seguida com dano soma 1 ao seu ataque, até 3. Uma rodada sem ferir zera a conta.',
  naipes:[0,3],baralho:'Pressão',cartas:[2,43,0,53],motivo:'Furam o escudo ou batem firme: o dano não falha e a sequência não quebra.'},
 {estilo:'Virada',jeito:'Não tema ficar com pouca vida: com 8 ou menos, toda carta que você resolve ganha 1 de ataque. Com 3 ou menos, ganha 2.',
  naipes:[0,3],baralho:'Pressão',cartas:[9,50,22,32],motivo:'Ficam mais fortes com pouca vida, como a Coragem.'},
 {estilo:'Contragolpe',jeito:'Quando o Presságio do rival for resolver, responda com uma carta só: ela vem com 4 de escudo.',
  naipes:[2,1],baralho:'Sustento',cartas:[20,35,36,33],motivo:'Respondem ao Presságio do rival: valem mais contra ele, copiam ou devolvem o golpe.'},
 {estilo:'Rodada marcada',jeito:'A rodada 6 é sua: guarde para ela a carta de número mais alto e jogue-a sozinha. Ataque, escudo e cura valem em dobro.',
  naipes:[],baralho:'Misto',cartas:[8,28,23,51],motivo:'Têm os números mais altos quando resolvem sozinhas: é o que o Giro dobra.'},
 {estilo:'Revide',jeito:'Golpe grande pede troco: depois de sofrer 6 ou mais de dano numa rodada, seu ataque seguinte ganha 2.',
  naipes:[0],baralho:'Pressão',cartas:[5,12,4,41],motivo:'Valem mais quando você vem de uma rodada com dano ou está atrás em vida.'},
 {estilo:'Dois tempos',jeito:'Alterne: numa rodada prepara o Presságio, e nenhum golpe lhe tira mais de 8. Na outra, resolve duas cartas de uma vez.',
  naipes:[],baralho:'Misto',cartas:[49,31,2,37],motivo:'Valem mais como Presságio, a jogada que a Entrega protege.'},
 {estilo:'Finalização',jeito:'Leve o rival a 10 de vida o quanto antes. Daí em diante, seu ataque causa 2 a mais em toda rodada.',
  naipes:[0,3],baralho:'Pressão',cartas:[8,51,47,13],motivo:'Derrubam a vida depressa, ou ficam mais fortes com você à frente em vida.'},
 {estilo:'Resistência',jeito:'Cure um pouco em toda rodada: até 2 da vida que suas cartas recuperam valem também como escudo.',
  naipes:[1,2],baralho:'Sustento',cartas:[17,25,40,34],motivo:'Recuperam vida sem perder a rodada: a Alquimia faz dessa cura escudo.'},
 {estilo:'Agressão',jeito:'Você começa com 18 de vida e precisa acabar logo. Ataque em toda rodada: seu ataque causa 1 a mais.',
  naipes:[],baralho:'Misto',cartas:[4,41,26,50],motivo:'Acendem com você atrás em vida, ferido ou com pouca vida, e o Diabo já começa atrás.'},
 {estilo:'Quebra-escudo',jeito:'O escudo do rival vale 2 a menos contra você. Escolha os golpes mais pesados e deixe a defesa dele sem uso.',
  naipes:[0,3],baralho:'Pressão',cartas:[8,51,0,13],motivo:'São os golpes mais pesados: a Ruína já fura o escudo, então o que conta é o dano.'},
 {estilo:'Sobrevivência',jeito:'Com 4 de vida ou menos, toda vida que você recupera vem em dobro. Você custa a cair.',
  naipes:[1,2],baralho:'Sustento',cartas:[22,32,50,9],motivo:'Ficam mais fortes com pouca vida, quando a Esperança dobra a cura.'},
 {estilo:'Presságio oculto',jeito:'Seu Presságio espera virado para baixo: o rival não sabe o que vem. Quando ele resolve, o golpe ganha 1.',
  naipes:[3,0],baralho:'Pressão',cartas:[49,2,48,37],motivo:'Atacam mais como Presságio, e o rival só as vê na hora em que resolvem.'},
 {estilo:'Cura que ataca',jeito:'Na rodada em que você recupera vida, ganha 1 de ataque e seu golpe ignora 1 de escudo. Cure e pressione ao mesmo tempo.',
  naipes:[1,3],baralho:'Sustento',cartas:[25,27,26,50],motivo:'Curam e atacam na mesma carta, e o Zênite soma 1 ao golpe.'},
 {estilo:'Segunda chance',jeito:'Arrisque mais do que os outros: na primeira vez que cair, você volta com 1 de vida.',
  naipes:[0,3],baralho:'Pressão',cartas:[8,22,9,50],motivo:'Cobram vida para bater forte, ou acendem com pouca vida, depois do Despertar.'},
 {estilo:'Variedade',jeito:'Passe por três naipes logo cedo. Com três no Passado, toda carta que você resolve rende 1 de ataque até o fim.',
  naipes:[],baralho:'Misto',cartas:[34,54,44,16],motivo:'Crescem com os naipes do seu Passado, como o Ciclo, ou pedem outro naipe ao lado.'}
]

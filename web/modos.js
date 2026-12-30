// Modos de duelo oferecidos depois de "Jogar", na ordem em que aparecem no menu.
// livro: Regente e baralho prontos, os três baralhos iniciais do livro (iniciais, em baralhos.js). O rival usa outro dos três.
// sorteado: qualquer Regente, 16 cartas sorteadas para cada lado numa das composições (composicoes, em baralhos.js).
// comum: um monte só de 56 cartas para os dois, sempre com Eclipse.
export const modos=[
 {id:'livro',nome:'Baralhos do livro',chamada:'Para aprender o jogo',
  resumo:'Regente e baralho já vêm prontos: O Mago, O Imperador ou O Sol, com as 16 cartas do livro. O rival joga com outro dos três.',
  detalhe:'As cartas são sempre as mesmas: dá para conhecer o baralho e planejar.'},
 {id:'sorteado',nome:'Baralho sorteado',chamada:'Para variar a cada duelo',
  resumo:'Escolha qualquer um dos 22 Regentes. Cada lado recebe 16 cartas sorteadas a cada partida.',
  detalhe:'Você define o perfil: Misto, Pressão (ataque), Sustento (defesa) ou Livre.'},
 {id:'comum',nome:'Monte comum',chamada:'Sem vantagem de baralho',
  resumo:'Um único monte de 56 cartas para os dois. Cada carta aparece uma vez: a que você compra, o rival não terá.',
  detalhe:'O Eclipse entra junto, para o duelo acabar por queda.'}
]

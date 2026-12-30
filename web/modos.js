// Modos de duelo oferecidos depois de "Jogar", na ordem em que aparecem no menu.
// livro: Regente e baralho prontos, os três baralhos iniciais do livro (iniciais, em baralhos.js). O rival usa outro dos três.
// sorteado: qualquer Regente, 16 cartas sorteadas para cada lado numa das composições (composicoes, em baralhos.js).
// comum: um monte só de 56 cartas para os dois, sempre com Eclipse.
export const modos=[
 {id:'livro',nome:'Baralhos do livro',chamada:'Para o primeiro duelo',
  resumo:'Regente e baralho já vêm prontos: O Mago, O Imperador ou O Sol, cada um com as 16 cartas do livro de regras.',
  detalhe:'O rival joga com outro dos três.'},
 {id:'sorteado',nome:'Baralho sorteado',chamada:'Os 22 Regentes',
  resumo:'Escolha qualquer Regente. Cada lado recebe 16 cartas sorteadas a cada partida.',
  detalhe:'Você escolhe a composição do baralho: Misto, Pressão, Sustento ou Livre.'},
 {id:'comum',nome:'Monte comum',chamada:'Sem baralho fixo',
  resumo:'Um único monte de 56 cartas para os dois. Cada carta aparece uma vez no duelo.',
  detalhe:'O Eclipse entra junto, para o duelo acabar por queda.'}
]

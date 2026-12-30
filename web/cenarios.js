// Cenários da mesa: a pintura que aparece inteira atrás das cartas (DIRECAO-DE-ARTE.md, "A mesa").
// Cada duelo sorteia um, a não ser que a pessoa escolha um em Opções do duelo. O primeiro é o das outras telas do jogo.
// Para acrescentar um: grave a pintura em web/, em 1672 por 941, com o nome cenario-<id>.webp, e inclua uma linha aqui.
// (O servidor só entrega as pastas que já conhece, por isso a pintura fica ao lado de vale.png.)
export const cenarios=[
 {id:'vale',nome:'O Vale',arquivo:'vale.png'},
 {id:'estuario',nome:'O Estuário',arquivo:'cenario-estuario.webp'},
 {id:'lanternas',nome:'A Colina das Lanternas',arquivo:'cenario-lanternas.webp'},
 {id:'passo',nome:'O Passo',arquivo:'cenario-passo.webp'}
]
export const cenario=id=>cenarios.find(c=>c.id===id)
// O sorteio não repete o cenário do duelo anterior quando há outro para pôr no lugar.
export function sortearCenario(anterior,dado=Math.random){
 const outros=cenarios.filter(c=>c.id!==anterior)
 const lista=outros.length?outros:cenarios
 return lista[Math.floor(dado()*lista.length)]
}

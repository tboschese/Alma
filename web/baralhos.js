// Baralhos iniciais do livro e composições dos testes de mesa. Os números são IDs de web/cartas.js.
export const iniciais=[
 ['O Mago','Experimente resolver naipes diferentes juntos.',[0,5,8,10,15,18,21,25,28,33,35,37,42,43,49,52]],
 ['O Imperador','Segure o ataque do rival e devolva o dano que bloquear.',[0,3,5,13,17,18,21,28,30,33,35,36,41,43,49,55]],
 ['O Sol','Crie pressão com o excesso de cura. Observe sua vida antes da revelação.',[1,5,7,14,16,17,19,21,23,25,26,28,33,43,45,50]]
]
// Quantidade de Espadas, Copas, Ouros e Paus. Livre sorteia 16 cartas sem restringir naipes.
export const composicoes={'Misto':[4,4,4,4],'Pressão':[8,1,1,6],'Sustento':[1,7,7,1],'Livre':null}
const range=n=>Array.from({length:n},(_,i)=>i)
export function embaralhar(arr,rand=Math.random){
 for(let i=arr.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 return arr
}
export function sortear(tipo,rand=Math.random){
 const v=composicoes[tipo]
 if(!v)return embaralhar(range(56),rand).slice(0,16)
 return embaralhar(v.flatMap((n,i)=>embaralhar(range(14),rand).slice(0,n).map(k=>k+i*14)),rand)
}

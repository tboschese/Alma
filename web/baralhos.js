// Baralhos iniciais do livro e composições dos testes de mesa. Os números são IDs de web/cartas.js.
export const iniciais=[
 ['O Mago','Experimente resolver naipes diferentes juntos.',[0,5,8,10,15,18,21,25,28,33,35,37,42,43,49,52]],
 ['O Imperador','Segure o ataque do rival e devolva o dano que bloquear.',[0,3,5,13,17,18,21,28,30,33,35,36,41,43,49,55]],
 ['O Sol','Cada cura vem com 1 de ataque. Recupere vida e pressione ao mesmo tempo.',[1,5,7,14,16,19,21,23,25,26,28,33,36,43,45,50]]
]
// Quantidade de Espadas, Copas, Ouros e Paus. Todo baralho tem pelo menos 3 cartas de cada naipe.
// Livre sorteia 16 cartas e repete o sorteio até cumprir esse mínimo.
export const composicoes={'Misto':[4,4,4,4],'Pressão':[5,3,3,5],'Sustento':[3,5,5,3],'Livre':null}
export const valido=ids=>[0,1,2,3].every(n=>ids.filter(k=>Math.floor(k/14)===n).length>=3)
const range=n=>Array.from({length:n},(_,i)=>i)
export function embaralhar(arr,rand=Math.random){
 for(let i=arr.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 return arr
}
export function sortear(tipo,rand=Math.random){
 const v=composicoes[tipo]
 if(!v)for(;;){const ids=embaralhar(range(56),rand).slice(0,16);if(valido(ids))return ids}
 return embaralhar(v.flatMap((n,i)=>embaralhar(range(14),rand).slice(0,n).map(k=>k+i*14)),rand)
}

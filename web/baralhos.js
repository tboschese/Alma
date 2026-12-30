// Baralhos prontos do livro, um por Regente e na ordem dos Regentes: nome, dica de uma frase e 16 cartas (IDs de web/cartas.js).
// Cada um traz as quatro cartas-chave do guia (web/guia.js) e foi ajustado para enfrentar os outros 21 em igualdade.
export const iniciais=[
 ['O Louco','Prepare sem medo: ao resolver, você pode trocar o Presságio por outra carta da mão.',[0,2,5,9,16,17,24,27,31,33,35,37,45,49,50,55]],
 ['O Mago','Resolva duas cartas de naipes diferentes: juntas, elas valem 1 de ataque a mais.',[5,7,9,11,15,16,21,27,36,37,40,41,42,44,45,50]],
 ['A Sacerdotisa','Guarde o golpe para a rodada em que o rival preparar um Presságio.',[3,7,10,12,18,22,23,24,34,35,39,40,41,44,46,55]],
 ['A Imperatriz','Jogue Copas com a vida cheia: a cura que sobra vira ataque.',[1,5,13,14,17,18,23,25,33,34,35,36,40,45,48,55]],
 ['O Imperador','O escudo que sobra fica para a rodada seguinte, até 2. Defenda primeiro, ataque depois.',[9,11,12,16,21,22,23,24,30,33,35,37,41,45,47,48]],
 ['O Hierofante','Repita o naipe da rodada anterior para manter o Rito aceso.',[4,5,7,9,10,21,22,23,34,36,38,42,43,49,50,53]],
 ['Os Enamorados','Junte duas cartas do mesmo naipe: o par cura e protege.',[0,7,9,10,11,18,22,24,30,34,41,42,48,49,52,55]],
 ['O Carro','Fira o rival em toda rodada. Cada golpe que passa deixa o próximo mais forte.',[0,2,3,6,12,14,19,24,27,38,40,41,43,47,53,55]],
 ['A Força','Deixe a vida cair até 8: daí em diante, todo golpe seu vem mais pesado.',[1,6,9,10,12,15,19,22,28,32,35,45,48,50,53,55]],
 ['O Eremita','Espere o Presságio do rival e responda com uma carta só.',[6,7,11,16,19,20,22,27,33,34,35,36,41,47,52,54]],
 ['A Roda da Fortuna','Guarde a sua melhor carta para a rodada 6 e jogue-a sozinha.',[4,7,8,12,16,19,23,24,26,28,32,35,38,43,46,51]],
 ['A Justiça','Apanhou forte? A rodada seguinte é sua: o troco vem com 2 a mais.',[4,5,6,10,12,14,21,26,33,34,41,45,46,49,53,54]],
 ['O Enforcado','Prepare quando o rival vier com tudo: o golpe não passa de 8.',[2,5,10,12,14,21,24,31,34,37,39,42,43,45,49,53]],
 ['A Morte','Leve o rival a 10 de vida depressa. Dali em diante, a Ceifa termina o serviço.',[4,5,8,11,13,25,26,27,28,36,40,47,51,52,53,55]],
 ['A Temperança','Cure um pouco em toda rodada: a cura também vira escudo.',[5,6,11,14,17,20,25,26,32,33,34,36,40,44,48,52]],
 ['O Diabo','Você começa com 18 de vida e bate mais forte. Não deixe o duelo se alongar.',[4,6,10,12,16,17,24,26,28,36,38,41,47,49,50,53]],
 ['A Torre','O escudo do rival vale 2 a menos. Bata onde ele pensa estar protegido.',[0,8,9,11,13,18,20,23,26,36,39,41,48,49,51,55]],
 ['A Estrela','Com 4 de vida ou menos, a cura vem em dobro. Você volta de onde ninguém volta.',[7,9,12,15,17,18,22,27,31,32,34,37,38,50,52,55]],
 ['A Lua','Seu Presságio fica oculto. Deixe o rival adivinhar o que vem.',[2,5,9,11,13,21,22,24,37,39,41,45,48,49,50,54]],
 ['O Sol','Cada cura vem com 1 de ataque. Recupere vida e pressione ao mesmo tempo.',[0,3,7,17,21,25,26,27,28,29,33,36,40,42,46,50]],
 ['O Julgamento','Arrisque a vida nas cartas que cobram por ela: a primeira queda não é o fim.',[4,5,7,8,9,20,22,24,29,30,31,45,48,50,52,54]],
 ['O Mundo','Passe por três naipes nas primeiras rodadas e o Ciclo acende até o fim.',[1,7,11,12,16,19,21,22,34,35,36,38,42,44,45,54]]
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

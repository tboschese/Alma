// Os 22 baralhos prontos do livro, todos contra todos: cada par de Regentes joga com o baralho do seu Regente.
// Uso: node testes/prontos.js. Grava resultados/prontos.json. SEED e DUELOS (por par) mudam a semente e o tamanho.
import {jogador,baralho,aplicar,resolver,desfecho} from '../web/motor.js'
import {escolher} from '../web/bot.js'
import {regentes} from '../web/cartas.js'
import {iniciais} from '../web/baralhos.js'
import {writeFileSync} from 'node:fs'
const SEED=Number(process.env.SEED||29122026)>>>0,N=Number(process.env.DUELOS||200)
let seed=SEED,choiceSeed=SEED^953
function randomMove(n){choiceSeed=(Math.imul(choiceSeed,1664525)+1013904223)>>>0;return Math.floor(choiceSeed/4294967296*n)}
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const shuffle=ids=>{const a=[...ids];for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
// Um duelo com o Eclipse entre dois agentes de Leitura. Devolve 1, 0 ou −1 do ponto de vista de u.
function jogo(u,v){
 let a=jogador(u),b=jogador(v),extra=false
 const d=baralho(shuffle(iniciais[u][2])),e=baralho(shuffle(iniciais[v][2]))
 for(let r=1;r<=17;r++){
  for(const f of [d,e])if(f.stock.length)f.hand.push(f.stock.shift())
  const m=escolher(a,b,d.hand,1,r,extra,true,randomMove),n=escolher(b,a,e.hand,1,r,extra,true,randomMove)
  aplicar(a,d,m,extra);aplicar(b,e,n,extra)
  const [x,y]=resolver(a,b,m,n,r,true)
  const res=desfecho(x,y,extra,!!(d.stock.length+d.hand.length),!!(e.stock.length+e.hand.length))
  if(res==='extra'){extra=true;x.hp=y.hp=1}
  else if(res!==null)return res
  a=x;b=y
 }
 throw Error('Duelo não encerrou')
}
const mat=regentes.map(()=>regentes.map(()=>null))
for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){
 let p=0
 // Metade dos duelos com cada lado na primeira posição.
 for(let k=0;k<N;k++)p+=k%2?(1-jogo(j,i))/2:(1+jogo(i,j))/2
 mat[i][j]=p/N;mat[j][i]=1-p/N
}
const pct=v=>+(100*v).toFixed(2)
const linhas=regentes.map((g,i)=>{
 const outros=mat[i].map((p,j)=>[p,j]).filter(([,j])=>j!==i).sort((a,b)=>a[0]-b[0])
 return {regente:g.nome,pontos:pct(outros.reduce((s,[p])=>s+p,0)/21),pior:[regentes[outros[0][1]].nome,pct(outros[0][0])],melhor:[regentes[outros.at(-1)[1]].nome,pct(outros.at(-1)[0])]}
})
const pares=[];for(let i=0;i<22;i++)for(let j=i+1;j<22;j++)pares.push(mat[i][j])
const fora=lim=>pares.filter(p=>Math.abs(p-.5)>lim).length
const resumo={semente:SEED,duelosPorPar:N,duelos:N*pares.length,pares:pares.length,fora2575:fora(.25),fora3070:fora(.2),linhas}
writeFileSync('resultados/prontos.json',JSON.stringify(resumo,null,1)+'\n')
const ord=[...linhas].sort((a,b)=>b.pontos-a.pontos)
console.log('Baralhos prontos: de '+ord.at(-1).pontos+'% ('+ord.at(-1).regente+') a '+ord[0].pontos+'% ('+ord[0].regente+') em '+resumo.duelos+' duelos · pares fora de 25–75: '+resumo.fora2575)

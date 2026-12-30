import {jogador,acao,resolver} from '../web/motor.js'
import {writeFileSync} from 'node:fs'
const ids=Array.from({length:56},(_,i)=>i), each=ids.map(k=>acao(k))
const pairs=ids.flatMap(a=>ids.filter(b=>a!==b).map(b=>acao(a,b)))
const csv=['grupo;estados;falhas;maiorAtaque;maiorDanoRecebido']
function check(a,b){
 return a.hp===b.hp&&a.guard===b.guard&&a.hurt===b.hurt&&a.mask===b.mask&&a.spent===b.spent&&a.omen===b.omen&&a.last===b.last&&a.attack===b.attack&&a.damage===b.damage&&a.reflected===b.reflected&&a.heal===b.heal&&a.block===b.block&&a.transfer===b.transfer&&a.loss===b.loss&&a.poupado===b.poupado&&a.lastId===b.lastId&&a.embalo===b.embalo&&a.poupado>=0&&a.hp<=20&&Number.isInteger(a.hp)&&a.damage>=0&&a.guard>=0&&a.guard<=2&&a.reflected<=a.block&&a.hurt===(a.damage>0)
}
// O ataque de um lado se divide entre o que o outro bloqueou, o que sofreu e o que a Entrega do Enforcado poupou.
function grupo(name,f){
 let count=0,max=0,damage=0
 function run(x,y,m,n,round){
  const [a,b]=resolver(x,y,m,n,round),[c,d]=resolver(y,x,n,m,round)
  if(!check(a,d)||!check(b,c)||a.transfer+b.transfer!==0||a.attack!==b.block+b.damage+b.poupado-a.reflected||b.attack!==a.block+a.damage+a.poupado-b.reflected)throw Error(JSON.stringify({x,y,m,n,a,b,c,d,round}))
  max=Math.max(max,a.attack,b.attack);damage=Math.max(damage,a.damage,b.damage);count++
 }
 f(run);csv.push([name,count,0,max,damage].join(';'));console.log(csv.at(-1))
}
for(const [hp,hq,hurt,old,round] of [[20,20,false,false,1],[5,14,true,true,9],[13,7,false,true,8]]){
 grupo('22x22 Regentes e 56x56 Presentes R'+round,run=>{
  for(let u=0;u<22;u++)for(let v=0;v<22;v++){
   const x={...jogador(u,hp),hurt,mask:old?15:0,last:old?2:0,guard:+(old&&u===4)}
   const y={...jogador(v,hq),hurt:old,mask:old?9:0,last:old?1:0,guard:+(old&&v===4)}
   for(const m of each)for(const n of each)run(x,y,m,n,round)
  }
 })
}
grupo('Dois pares ordenados distintos',run=>{
 const x={...jogador(1,9),hurt:true,mask:15,last:1},y={...jogador(19,19),hurt:true,mask:6,last:4}
 for(const m of pairs)for(const n of pairs)run(x,y,m,n,6)
})
grupo('Um par contra uma carta por Regente',run=>{
 for(let k=0;k<22;k++){
 const x={...jogador(k,6),hurt:true,mask:11,last:8},y={...jogador(4,9),guard:1,hurt:true,mask:3,last:1}
 for(const m of pairs)for(const n of each)run(x,y,m,n,7)
 }
})
grupo('Preparação contra Presente e preparação',run=>{
 for(let u=0;u<22;u++)for(let v=0;v<22;v++){
 const x=jogador(u,10),y=jogador(v,8)
 for(const m of each){run(x,y,acao(-1,-1,1),m,4);run(x,y,acao(-1,-1,m.now),acao(-1,-1,0),4)}
 }
})
writeFileSync('resultados/mesa.csv',csv.join('\n')+'\n')

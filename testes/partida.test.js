import test from 'node:test'
import assert from 'node:assert/strict'
import {novoDuelo,jogadas,jogar,previsao,aceitarDestino} from '../web/duelo.js'
import {composicoes,iniciais,sortear,valido} from '../web/baralhos.js'
import {acao} from '../web/motor.js'
let seed=20261229
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=n=>Math.floor(rand()*n)
const inteiro=(f,x)=>{
 const list=f.stock.concat(f.hand,f.past,x.omen<0?[]:[x.omen])
 assert.equal(list.length,16);assert.equal(new Set(list).size,16)
}
test('baralhos iniciais e composições geram 16 cartas distintas, com três ou mais de cada naipe',()=>{
 for(const [, ,ids] of iniciais){assert.equal(new Set(ids).size,16);assert.ok(valido(ids))}
 for(const tipo of Object.keys(composicoes))for(let k=0;k<40;k++){
  const ids=sortear(tipo,rand),v=composicoes[tipo]
  assert.equal(new Set(ids).size,16);assert.ok(valido(ids))
  if(v)assert.deepEqual([0,1,2,3].map(n=>ids.filter(i=>Math.floor(i/14)===n).length),v)
 }
})
test('partidas contra o agente terminam em até 17 rodadas e conservam as cartas',()=>{
 const tipos=Object.keys(composicoes),fins={}
 for(let k=0;k<1320;k++){
  const s=novoDuelo({reg:k%22,rival:pick(22),ids:sortear(tipos[k%4],rand),jds:sortear(tipos[pick(4)],rand),plano:k%4,eclipse:k%3===0,sorteio:pick})
  assert.equal(s.d.hand.length,5);assert.equal(s.r,1)
  while(!s.fim){
   const ops=jogadas(s),m=ops[pick(ops.length)],r=s.r
   assert.ok(Number.isFinite(previsao(s,m).a))
   const e=jogar(s,m)
   assert.equal(e.r,r);assert.ok(r<=17)
   inteiro(s.d,s.a);inteiro(s.e,s.b)
   for(const l of e.lados)assert.ok(l.hp1<=20&&Object.values(l.bonus).every(v=>v>=0))
   if(e.novaExtra)assert.deepEqual([s.a.hp,s.b.hp,s.extra],[1,1,true])
  }
  const {res,tipo,hp}=s.fim
  assert.ok([-1,0,1].includes(res))
  if(tipo==='queda')assert.equal(res,hp[0]>0?1:-1)
  if(tipo==='estoque')assert.ok(hp[0]>0&&hp[1]>0&&res===Math.sign(hp[0]-hp[1]))
  assert.throws(()=>jogar(s,acao()))
  fins[tipo]=(fins[tipo]||0)+1
 }
 assert.deepEqual(Object.keys(fins).sort(),['dupla','estoque','extra','queda'])
})
test('monte comum com Eclipse: 56 cartas únicas na mesa e nenhum fim por falta de cartas',()=>{
 let maior=0
 for(let k=0;k<660;k++){
  const monte=Array.from({length:56},(_,i)=>i)
  for(let i=55;i>0;i--){const j=pick(i+1);[monte[i],monte[j]]=[monte[j],monte[i]]}
  const s=novoDuelo({reg:k%22,rival:pick(22),monte,plano:k%4,eclipse:true,sorteio:pick})
  assert.equal(s.d.stock,s.e.stock);assert.equal(s.d.hand.length,5);assert.equal(s.e.hand.length,5)
  while(!s.fim){
   const ops=jogadas(s)
   jogar(s,ops[pick(ops.length)])
   const todas=s.d.stock.concat(s.d.hand,s.d.past,s.e.hand,s.e.past,[s.a.omen,s.b.omen].filter(i=>i>=0))
   assert.equal(todas.length,56);assert.equal(new Set(todas).size,56)
  }
  assert.notEqual(s.fim.tipo,'estoque')
  maior=Math.max(maior,s.fim.rodadas)
 }
 assert.ok(maior<=24,'rodadas: '+maior)
 assert.throws(()=>novoDuelo({reg:0,rival:1,monte:[0,1,2]}))
})
test('aceitar destino entrega o duelo ao rival, sem mexer nas vidas, e só vale uma vez',()=>{
 const s=novoDuelo({reg:4,rival:2,ids:sortear('Misto',rand),jds:sortear('Misto',rand)})
 jogar(s,jogadas(s)[0])
 const vidas=[s.a.hp,s.b.hp],rodada=s.r,rodadas=s.log.length
 const fim=aceitarDestino(s)
 assert.deepEqual(fim,{res:-1,tipo:'destino',hp:vidas,rodadas:rodada})
 assert.equal(s.fim,fim)
 // Nada mais se joga depois, e o que já foi jogado continua no histórico.
 assert.equal(s.log.length,rodadas)
 assert.throws(()=>jogar(s,jogadas(s)[0]))
 assert.throws(()=>aceitarDestino(s))
})
test('o agente escolhe antes de você e não muda com a sua jogada',()=>{
 const s=novoDuelo({reg:4,rival:2,ids:sortear('Misto',rand),jds:sortear('Misto',rand)})
 const antes=s.rival,e=jogar(s,jogadas(s)[0])
 assert.equal(e.lados[1].jogada,antes)
})

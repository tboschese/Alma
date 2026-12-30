import test from 'node:test'
import assert from 'node:assert/strict'
import {novoDuelo,jogadas,jogar} from '../web/duelo.js'
import {composicoes,sortear,embaralhar} from '../web/baralhos.js'
import {menores} from '../web/cartas.js'
import {roteiro,parcelas} from '../web/roteiro.js'
// O roteiro é a conta que a tela mostra passo a passo. Ele precisa fechar com o motor em toda rodada.
let seed=20261230
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=n=>Math.floor(rand()*n)
const tipos=Object.keys(composicoes)
function duelos(n,cada){
 const vistos={}
 for(let k=0;k<n;k++){
  const comum=k%5===4
  const cartas=comum?{monte:embaralhar(menores.map(c=>c.id),rand)}:{ids:sortear(tipos[k%4],rand),jds:sortear(tipos[pick(4)],rand)}
  const s=novoDuelo({reg:k%22,rival:pick(22),...cartas,plano:k%4,eclipse:k%3!==1,sorteio:pick})
  while(!s.fim){
   const ops=jogadas(s),e=jogar(s,ops[pick(ops.length)])
   const atos=roteiro(e)
   for(const a of atos)vistos[a.tipo]=(vistos[a.tipo]||0)+1
   cada(e,atos)
  }
 }
 return vistos
}
test('as parcelas de cada lado somam o efeito que o motor calculou',()=>{
 duelos(700,e=>{
  for(const l of e.lados){
   const p=parcelas(l)
   for(const k of ['a','p','b','r','h','gift','d','t'])assert.equal(p.reduce((n,x)=>n+x[k],0),l.ef[k],k)
   assert.ok(p.every(x=>['carta','pressagio','regente','guarda'].includes(x.de)))
   assert.equal(p.filter(x=>x.de==='carta').length,l.partes.length)
  }
 })
})
test('o roteiro abre na revelação, fecha a rodada e chega à mesma vida do motor',()=>{
 const vistos=duelos(1100,(e,atos)=>{
  assert.equal(atos[0].tipo,'revelar')
  assert.equal(atos.at(-1).tipo,e.fim?'fim':'fecho')
  const antesDaExtra=e.novaExtra?atos.at(-3):atos.at(-1)
  // Até o Cálice, a vida mostrada nunca passa de 20: a tela não precisa esconder nada no meio da conta.
  const calice=atos.findIndex(a=>a.tipo==='calice')
  atos.forEach((a,n)=>{if(calice<0||n<calice)assert.ok(a.vida[0]<=20&&a.vida[1]<=20,a.tipo)})
  e.lados.forEach((l,i)=>{
   assert.equal(Math.min(20,antesDaExtra.vida[i]),l.hp1)
   assert.equal(atos.at(-1).vida[i],e.novaExtra?1:l.hp1)
  })
  if(e.novaExtra)assert.equal(atos.at(-2).tipo,'extra')
 })
 // A amostra precisa passar por todos os atos, senão o teste não prova nada sobre eles.
 for(const tipo of ['revelar','efeitos','cura','ataque','custo','eclipse','calice','despertar','guarda','extra','fecho','fim'])assert.ok(vistos[tipo]>0,tipo)
})
test('cada ataque mostra escudo, bloqueio e reflexo coerentes com o dano do motor',()=>{
 duelos(700,(e,atos)=>{
  const golpes=atos.filter(a=>a.tipo==='ataque')
  assert.equal(golpes.length,e.lados.filter(l=>l.res.attack).length)
  for(const g of golpes){
   const l=e.lados[g.de],o=e.lados[1-g.de]
   assert.ok(g.fura>=0&&g.fura<=g.escudo&&g.bloqueio>=0&&g.bloqueio<=g.ataque&&g.passou>=0&&g.sobra>=0)
   assert.ok(g.reflexo<=g.bloqueio)
   assert.equal(g.escudo-g.fura-g.bloqueio,g.sobra)
   assert.equal(g.passou,o.res.damage-l.res.reflected)
  }
  // O dano de cada lado é o que passou pelo próprio escudo mais o que voltou do escudo rival.
  e.lados.forEach((l,i)=>{
   const sofrido=golpes.reduce((n,g)=>n+(g.de===i?g.reflexo:g.passou),0)
   assert.equal(sofrido,l.res.damage)
  })
 })
})

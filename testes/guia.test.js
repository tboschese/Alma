import test from 'node:test'
import assert from 'node:assert/strict'
import {guia} from '../web/guia.js'
import {modos} from '../web/modos.js'
import {menores,regentes} from '../web/cartas.js'
import {composicoes,iniciais} from '../web/baralhos.js'
import {base} from '../web/motor.js'
// O guia diz ao jogador com quais Menores cada Regente combina. Aqui o motor confirma que cada carta
// indicada faz mesmo o que o guia promete, para o texto não envelhecer quando uma carta mudar.
const neutro={hp:20,enemy:20,hurt:false,foeHurt:false,guard:0,enemyGuard:0,mask:0,last:0,suits:0,round:1,active:0,
 set:false,setByRival:false,omen:false,rival:false,pair:false,single:false,different:false,fore:false,other:-1,swap:false,contra:0,
 pain:0,calmo:false,par:null,soDois:false,agora:null,embalo:0}
const dupla={pair:true,single:false}
const situacoes={
 pressagio:{fore:true,omen:true},par:dupla,outroNaipe:{...dupla,different:true},contraPressagio:{rival:true},
 rivalPrepara:{setByRival:true},ferido:{hurt:true,pain:6},rivalFerido:{foeHurt:true},poucaVida:{hp:10,enemy:10},beira:{hp:5,enemy:10},
 soDois:{single:true,soDois:true},comCura:{...dupla,other:1,par:{h:4}},pressagioComCura:{...dupla,fore:true,omen:true,other:1,par:{h:4}},
 atras:{hp:15,enemy:20},aFrente:{hp:20,enemy:15},quatroNaipes:{suits:4},comCopas:{...dupla,other:1},doisPressagios:{omen:true,rival:true},
 comEspadas:{...dupla,different:true,other:0},sozinha:{single:true},
 contraEspadas:{contra:1},contraCopas:{contra:2},contraOuros:{contra:4},contraPaus:{contra:8}
}
const chaves=['a','p','b','r','h','gift','d','t']
const em=(id,sit)=>menores[id].efeito({...neutro,...situacoes[sit]})
const sobe=(id,...sits)=>sits.some(sit=>{const b=base(id),v=em(id,sit);return chaves.some(k=>(v[k]||0)>(b[k]||0))})
const naipe=id=>Math.floor(id/14)
const B=id=>({a:0,p:0,b:0,r:0,h:0,d:0,...base(id)})
// O que as quatro cartas de cada Regente precisam ter em comum, na ordem dos Regentes.
const promessas=[
 c=>c.every(id=>sobe(id,'pressagio')),
 c=>c.every(id=>sobe(id,'outroNaipe','comEspadas','comCopas')&&!sobe(id,'par')),
 c=>c.every(id=>sobe(id,'rivalPrepara','soDois','contraEspadas','contraCopas','contraOuros','contraPaus')),
 c=>c.every(id=>naipe(id)===1&&B(id).a>0||sobe(id,'comCopas')&&!sobe(id,'par')),
 c=>c.every(id=>B(id).b>=3),
 c=>[[c[0],c[1]],[c[2],c[3]]].every(([x,y])=>naipe(x)===naipe(y))&&c.every(id=>B(id).a>=3),
 c=>[[c[0],c[1]],[c[2],c[3]]].every(([x,y])=>naipe(x)===naipe(y))&&c.every(id=>sobe(id,'par','pressagio','comCura','pressagioComCura')),
 c=>c.every(id=>B(id).p>0||em(id,'sozinha').p>0||B(id).a>=4),
 c=>c.every(id=>sobe(id,'poucaVida','beira')),
 c=>c.every(id=>sobe(id,'contraPressagio')||B(id).r>0||menores[id].espelho),
 c=>c.every(id=>B(id).a>=5||B(id).h>=5||sobe(id,'sozinha')),
 c=>c.every(id=>sobe(id,'atras','ferido')),
 c=>c.every(id=>sobe(id,'pressagio')),
 c=>c.every(id=>B(id).a>=5||B(id).p>0||sobe(id,'aFrente')),
 c=>c.every(id=>Object.keys(situacoes).some(sit=>em(id,sit).h>0)),
 c=>c.every(id=>sobe(id,'atras','ferido','poucaVida','beira')),
 c=>c.every(id=>B(id).a>=4||B(id).p>0),
 c=>c.every(id=>sobe(id,'poucaVida','beira')),
 c=>c.every(id=>sobe(id,'pressagio')&&em(id,'pressagio').a>0),
 c=>c.every(id=>Object.keys(situacoes).some(sit=>em(id,sit).a>0&&em(id,sit).h>0)),
 c=>c.every(id=>B(id).d>0||sobe(id,'poucaVida','beira')),
 c=>c.every(id=>sobe(id,'quatroNaipes','outroNaipe'))
]
test('o guia tem uma ficha completa para cada Regente, em textos que cabem na tela',()=>{
 assert.equal(guia.length,regentes.length)
 guia.forEach((g,i)=>{
  const nome=regentes[i].nome
  assert.ok(g.estilo&&g.estilo.length<=20,nome+': estilo')
  assert.ok(g.jeito&&g.jeito.length<=125&&g.jeito.endsWith('.'),nome+': jeito '+g.jeito.length)
  assert.ok(g.motivo&&g.motivo.length<=95&&g.motivo.endsWith('.'),nome+': motivo '+g.motivo.length)
  assert.ok(g.baralho in composicoes,nome+': baralho')
  assert.ok(g.naipes.length<=2&&new Set(g.naipes).size===g.naipes.length&&g.naipes.every(n=>[0,1,2,3].includes(n)),nome+': naipes')
  assert.ok(g.cartas.length===4&&new Set(g.cartas).size===4&&g.cartas.every(id=>menores[id]),nome+': cartas')
 })
 assert.equal(new Set(guia.map(g=>g.estilo)).size,guia.length)
})
test('as cartas indicadas fazem, no motor, o que o guia promete para o Regente',()=>{
 assert.equal(promessas.length,guia.length)
 guia.forEach((g,i)=>assert.ok(promessas[i](g.cartas),regentes[i].nome+': '+g.cartas.map(id=>menores[id].nome).join(', ')))
})
test('os naipes do guia aparecem nas cartas indicadas e a composição sugerida se apoia neles',()=>{
 guia.forEach((g,i)=>{
  const nome=regentes[i].nome,v=composicoes[g.baralho]
  if(!g.naipes.length){
   // Sem naipe de apoio, o baralho sugerido é o equilibrado e as cartas indicadas passam por três naipes ou mais.
   assert.equal(g.baralho,'Misto',nome)
   assert.ok(new Set(g.cartas.map(naipe)).size>=3,nome+': variedade')
   return
  }
  // Cada naipe citado aparece entre as cartas, e pelo menos metade delas é desses naipes.
  assert.ok(g.naipes.every(n=>g.cartas.some(id=>naipe(id)===n)),nome+': naipe sem carta')
  assert.ok(g.cartas.filter(id=>g.naipes.includes(naipe(id))).length>=2,nome+': cartas fora dos naipes')
  // A composição sugerida traz o naipe principal em maioria.
  assert.equal(v[g.naipes[0]],Math.max(...v),nome+': '+g.baralho)
  assert.ok(Math.max(...v)>Math.min(...v),nome+': composição sem maioria')
 })
})
test('os modos do menu têm nome, textos curtos e os baralhos do livro apontam para Regentes que existem',()=>{
 assert.deepEqual(modos.map(m=>m.id),['livro','sorteado','comum'])
 for(const m of modos){
  assert.ok(m.nome&&m.nome.length<=20,m.id)
  assert.ok(m.chamada&&m.chamada.length<=24,m.id)
  assert.ok(m.resumo.length<=125&&m.resumo.endsWith('.'),m.id)
  assert.ok(m.detalhe.length<=80&&m.detalhe.endsWith('.'),m.id)
 }
 assert.ok(modos[0].resumo.includes(regentes.length+' Regentes'))
})
test('cada Regente tem um baralho pronto do livro, com as cartas-chave do guia e uma dica curta',()=>{
 // O modo do livro lê os baralhos pela ordem dos Regentes.
 assert.deepEqual(iniciais.map(([nome])=>nome),regentes.map(g=>g.nome))
 const usos=Array(56).fill(0)
 iniciais.forEach(([nome,dica,ids],i)=>{
  assert.ok(dica&&dica.length<=90&&dica.endsWith('.'),nome+': dica '+dica.length)
  assert.equal(new Set(ids).size,16,nome)
  assert.ok(guia[i].cartas.every(id=>ids.includes(id)),nome+': faltam cartas-chave')
  assert.deepEqual(ids,[...ids].sort((a,b)=>a-b),nome+': fora de ordem')
  for(const id of ids)usos[id]++
 })
 // Nenhuma carta fica de fora dos 22 baralhos, e nenhuma está em mais da metade deles.
 assert.ok(usos.every(n=>n>=1&&n<=11),'usos '+usos.join(' '))
})

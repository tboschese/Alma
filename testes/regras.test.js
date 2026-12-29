import test from 'node:test'
import assert from 'node:assert/strict'
import {menores,regentes} from '../web/cartas.js'
import {acao as m,jogador as j,impacto,resolver as run,baralho,opcoes,aplicar,desfecho} from '../web/motor.js'
const livre=(n=20)=>j(0,n), marcado=()=>({...livre(16),hurt:true}), vazio=m()
test('78 registros únicos e quatro naipes completos',()=>{
 assert.equal(regentes.length,22);assert.equal(menores.length,56)
 assert.equal(new Set([...regentes,...menores].map(k=>k.nome)).size,78)
 assert.equal(new Set(menores.map(k=>k.valor+k.naipe)).size,56)
})
test('baralho válido, mão e rejeição de cartas ilegais',()=>{
 const ids=Array.from({length:16},(_,i)=>i)
 assert.equal(baralho(ids).hand.length,4)
 for(const v of [ids.slice(1),[55,55,...ids.slice(2)],[56,...ids.slice(1)]])assert.throws(()=>baralho(v))
})
test('Lâmina 3 ou 6, Fogo soma e perfura 2, armadura reflete apenas o que bloqueia',()=>{
 assert.equal(run(livre(),livre(),m(5),vazio)[1].hp,17)
 const [a,b]=run(marcado(),livre(),m(43,5),m(33))
 assert.deepEqual([a.attack,a.hp,b.hp,b.reflected,b.block],[8,15,13,1,1])
 assert.equal(run(marcado(),livre(),m(43,5),m(30))[1].hp,15)
})
test('Cálice único e duplo, arredondamento e limite',()=>{
 for(let a=1;a<=20;a++)for(let b=1;b<=20;b++){
 const t=Math.trunc((b-a)/2),k=Math.max(-4,Math.min(4,t))
 for(const other of [vazio,m(15)]){
 const [x,y]=run(livre(a),livre(b),m(15),other)
 assert.deepEqual([x.hp,y.hp],[a+k,b-k])
 }
 }
})
test('reflexão não reflete novamente',()=>{
 const [x,y]=run(livre(),livre(),m(33,0),m(33,0))
 assert.deepEqual([x.hp,y.hp,x.reflected],[16,16,3])
})
test('penetração contra escudos mistos e bloqueio prioritário',()=>{
 assert.deepEqual(impacto({a:5,p:4},{b:6,r:3}),{block:2,received:3,reflect:2,left:0})
})
test('cura simultânea não apaga a memória do dano recebido',()=>{
 const [x]=run(livre(10),livre(),m(14),m(0));assert.equal(x.hp,10);assert(x.hurt)
 assert.equal(run(x,livre(),m(5),vazio)[1].hp,14)
})
test('perda voluntária não ativa a Lâmina',()=>assert.equal(run(livre(),livre(),m(8),vazio)[0].hurt,false))
test('cura excedente do Sol usa a vida inicial e pode ser bloqueada',()=>{
 const [x,y]=run(j(19,19),livre(),m(14),m(1))
 assert.deepEqual([x.hp,y.hp,x.attack],[18,19,3])
})
test('Imperador conserva no máximo um. Penetração consome proteção',()=>{
 const [x]=run(j(4),livre(),m(30),m(43));assert.equal(x.guard,1)
 assert.equal(run(x,livre(),vazio,m(0))[0].hp,17)
 assert.equal(run(j(4),livre(),m(28),m(43))[0].guard,0)
})
test('o Louco substitui uma vez, podendo jogar a carta devolvida',()=>{
 const base={...j(0),omen:5},deck={hand:[0,1,2],past:[]}
 const choices=opcoes(base,deck.hand)
 assert(!choices.some(k=>k.set>=0));assert.equal(choices.length,12)
 const pick=choices.find(k=>k.fore===1&&k.now===5)
 aplicar(base,deck,pick);assert.deepEqual(deck.past,[1,5]);assert.deepEqual(deck.hand,[0,2])
 assert(opcoes(base,deck.hand).every(k=>!k.swap))
 assert.throws(()=>aplicar(base,deck,{...m(-1,-1,0),swap:false}))
})
test('preparar protege a carta, não ativa o efeito e consome a única ação',()=>{
 const [x,y]=run(livre(),livre(),m(-1,-1,5),m(43));assert.deepEqual([x.hp,y.hp,x.omen],[18,20,5])
 assert.equal(run(x,y,m(43,5),vazio)[1].hp,12)
})
test('fim de estoque resolve Presságio sem Presente',()=>{
 const a={...j(3),omen:49}
 assert.equal(desfecho(a,j(),false,false,false),null)
 const [x,y]=run(a,j(),opcoes(a,[])[0],vazio,17)
 assert.equal(y.hp,15);assert.equal(desfecho(x,y,false,false,false),1)
})
test('morte dupla e rodada extra isolada',()=>{
 assert.equal(desfecho(j(0,-1),j(1,-3)),1)
 assert.equal(desfecho(j(0,-1),j(1,-1)),'extra')
 assert.equal(desfecho(j(0,1),j(1,1),true),0)
 assert.equal(desfecho(j(0,1),j(1,4),true),-1)
 assert.equal(desfecho(j(0,0),j(1,0),false,false,true),0)
 assert(opcoes(j(0),[0,2],true).every(k=>k.set<0))
})
test('Julgamento só salva vida igual a zero e só uma vez',()=>{
 const [x]=run(j(20,4),j(),vazio,m(0));assert.equal(x.hp,1);assert(x.spent)
 assert.equal(run({...x,hp:4},j(),vazio,m(0))[0].hp,0)
 assert.equal(run(j(20,3),j(),vazio,m(0))[0].hp,-1)
})
test('ordem do Passado e afinidades',()=>{
 const [x]=run(j(5),j(),m(0,14),vazio)
 assert.equal(x.last,1);assert.equal(x.mask,3)
 assert.equal(run(x,j(),m(0),vazio)[0].attack,5)
})
test('a partida mostrada na mesa chega a 16 contra 14, Lâmina ainda não ativada',()=>{
 let a=j(4),b=j(2)
 for(const [u,v] of [[m(13),m(0)],[m(28),m(2)],[m(42),m(-1,-1,43)]])[a,b]=run(a,b,u,v)
 assert.deepEqual([a.hp,b.hp,a.hurt,b.omen],[16,14,false,43])
})
test('desgaste opcional começa na rodada 9, atravessa escudo, não ativa vingança',()=>{
 const f=(r,k)=>run(livre(),livre(),m(30),vazio,r,k)[0]
 assert.equal(f(8,true).hp,20);assert.equal(f(9,true).hp,19)
 assert.equal(f(13,true).hp,15);assert.equal(f(13,false).hp,20);assert(!f(13,true).hurt)
})
test('a demonstração cobra a Vigília só se você anunciar a Lâmina',()=>{
 const a=j(4,16),b={...j(2,14),omen:43}
 assert.deepEqual(run(a,b,m(5),m(28,43),4).map(s=>s.hp),[14,14])
 assert.deepEqual(run(a,b,m(-1,-1,5),m(28,43),4).map(s=>s.hp),[12,14])
})

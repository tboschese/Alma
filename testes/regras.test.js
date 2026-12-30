import test from 'node:test'
import assert from 'node:assert/strict'
import {menores,regentes} from '../web/cartas.js'
import {acao as m,jogador as j,impacto,resolver as run,baralho,opcoes,aplicar,desfecho,DESPERTAR} from '../web/motor.js'
const livre=(n=20)=>j(0,n), marcado=()=>({...livre(16),hurt:true}), vazio=m()
test('78 registros únicos e quatro naipes completos',()=>{
 assert.equal(regentes.length,22);assert.equal(menores.length,56)
 assert.equal(new Set([...regentes,...menores].map(k=>k.nome)).size,78)
 assert.equal(new Set(menores.map(k=>k.valor+k.naipe)).size,56)
})
test('baralho válido, mão e rejeição de cartas ilegais',()=>{
 const ids=[0,1,2,3,14,15,16,17,28,29,30,31,42,43,44,45]
 assert.equal(baralho(ids).hand.length,4)
 for(const v of [ids.slice(1),[55,55,...ids.slice(2)],[56,...ids.slice(1)]])assert.throws(()=>baralho(v))
})
test('baralho pede pelo menos três cartas de cada naipe',()=>{
 const dois=[0,1,2,3,4,5,14,15,16,17,28,29,30,31,42,43]
 assert.throws(()=>baralho(dois),/3 cartas de cada naipe/)
 assert.throws(()=>baralho(Array.from({length:16},(_,i)=>i)),/3 cartas de cada naipe/)
 assert.equal(baralho([...dois.slice(1),44]).stock.length,12)
})
test('Lâmina 3 ou 5, Fogo soma 3 e perfura 2, armadura reflete apenas o que bloqueia',()=>{
 assert.equal(run(livre(),livre(),m(5),vazio)[1].hp,17)
 // Lâmina como Presságio (5) + Fogo Profano (3) + Presságio cumprido (2).
 const [a,b]=run(marcado(),livre(),m(43,5),m(33))
 assert.deepEqual([a.attack,a.hp,b.hp,b.reflected,b.block],[10,15,11,1,1])
 assert.equal(run(marcado(),livre(),m(43,5),m(30))[1].hp,13)
})
test('Presságio cumprido: 2 de ataque e 1 de escudo na rodada em que o Presságio resolve',()=>{
 // Fonte Serena não ataca nem protege: o que aparece é só o bônus.
 const [x,y]=run({...livre(15),omen:14},livre(),m(-1,14),m(0))
 assert.deepEqual([x.attack,x.block,x.hp,y.hp],[2,1,16,18])
 // Sem Presságio em resolução não há bônus, nem na rodada em que se prepara.
 assert.equal(run(livre(),livre(),m(14),vazio)[0].attack,0)
 assert.equal(run(livre(),livre(),m(-1,-1,14),vazio)[0].attack,0)
})
test('Guarda baixa: quem prepara leva 1 a mais do golpe do rival, e só de golpe',()=>{
 // A Flecha causa 4. Contra quem prepara, 5.
 assert.equal(run(livre(),livre(),m(0),vazio)[1].hp,16)
 assert.equal(run(livre(),livre(),m(0),m(-1,-1,14))[1].hp,15)
 // Cura e escudo não viram golpe: quem não ataca não ganha nada com a guarda baixa do outro.
 assert.equal(run(livre(),livre(),m(14),m(-1,-1,14))[0].attack,0)
 assert.equal(run(livre(),livre(),m(30),m(-1,-1,14))[1].hp,20)
 // Dois preparando: ninguém ataca, ninguém perde vida.
 assert.deepEqual(run(livre(),livre(),m(-1,-1,0),m(-1,-1,0)).map(k=>k.hp),[20,20])
 // O Presságio que resolve também cobra a guarda baixa: Flecha (4), Presságio cumprido (2) e guarda baixa (1).
 assert.equal(run({...livre(),omen:0},livre(),m(-1,0),m(-1,-1,14))[1].hp,13)
})
test('Cálice rouba 2 de vida, sem passar pelo escudo, e dois Cálices se compensam',()=>{
 for(let a=1;a<=20;a++)for(let b=1;b<=20;b++){
 for(const [other,k] of [[vazio,2],[m(30),2],[m(15),0]]){
 const [x,y]=run(livre(a),livre(b),m(15),other)
 assert.deepEqual([x.hp,y.hp],[Math.min(20,a+k),Math.min(20,b-k)])
 }
 }
})
test('reflexão não reflete novamente',()=>{
 // Cada lado ataca com 6 (Flecha e Presságio cumprido) contra 4 de escudo: 2 passam e 3 voltam da Armadura.
 const [x,y]=run(livre(),livre(),m(33,0),m(33,0))
 assert.deepEqual([x.hp,y.hp,x.reflected],[15,15,3])
})
test('penetração contra escudos mistos e bloqueio prioritário',()=>{
 assert.deepEqual(impacto({a:5,p:4},{b:6,r:3}),{block:2,received:3,reflect:2,left:0})
})
test('cura simultânea não apaga a memória do dano recebido',()=>{
 const [x]=run(livre(10),livre(),m(14),m(0));assert.equal(x.hp,10);assert(x.hurt)
 assert.equal(run(x,livre(),m(5),vazio)[1].hp,15)
})
test('perda voluntária não ativa a Lâmina',()=>assert.equal(run(livre(),livre(),m(8),vazio)[0].hurt,false))
test('o Sol ganha 1 de ataque ao recuperar vida, e esse ataque pode ser bloqueado',()=>{
 const [x,y]=run(j(19,19),livre(),m(14),m(1))
 assert.deepEqual([x.hp,y.hp,x.attack],[17,20,1])
 assert.equal(run(j(19),livre(),m(0),vazio)[0].attack,4)
})
test('Imperador conserva no máximo dois. Penetração consome proteção',()=>{
 assert.equal(run(j(4),livre(),m(30),vazio)[0].guard,2)
 const [x]=run(j(4),livre(),m(30),m(2));assert.equal(x.guard,1)
 assert.equal(run(x,livre(),vazio,m(0))[0].hp,17)
 assert.equal(run(j(4),livre(),m(17),m(43))[0].guard,0)
})
test('o Louco substitui o Presságio, podendo jogar a carta devolvida, sem limite de vezes',()=>{
 const base={...j(0),omen:5},deck={hand:[0,1,2],past:[]}
 const choices=opcoes(base,deck.hand)
 assert(!choices.some(k=>k.set>=0));assert.equal(choices.length,12)
 const pick=choices.find(k=>k.fore===1&&k.now===5)
 aplicar(base,deck,pick);assert.deepEqual(deck.past,[1,5]);assert.deepEqual(deck.hand,[0,2])
 assert(opcoes(base,deck.hand).some(k=>k.swap))
 assert.throws(()=>aplicar(base,deck,{...m(-1,-1,0),swap:false}))
 // A troca vale 1 de escudo: com Fio Duplo (2) e o Presságio cumprido (1), bloqueia os 4 da Flecha.
 assert.equal(run(base,livre(),pick,m(0))[0].hp,20)
 assert.equal(run({...j(0),omen:1},livre(),m(5,1),m(0))[0].hp,19)
})
test('preparar guarda a carta, não ativa o efeito, baixa a guarda e consome a única ação',()=>{
 // Fogo Profano (3) contra quem prepara: guarda baixa, 4 de dano.
 const [x,y]=run(livre(),livre(),m(-1,-1,5),m(43));assert.deepEqual([x.hp,y.hp,x.omen],[16,20,5])
 // Na rodada seguinte: Lâmina ferida (5), Fogo Profano (3) e Presságio cumprido (2).
 assert.equal(run(x,y,m(43,5),vazio)[1].hp,10)
})
test('fim de estoque resolve Presságio sem Presente',()=>{
 const a={...j(3),omen:49}
 assert.equal(desfecho(a,j(),false,false,false),null)
 const [x,y]=run(a,j(),opcoes(a,[])[0],vazio,17)
 assert.equal(y.hp,13);assert.equal(desfecho(x,y,false,false,false),1)
})
test('morte dupla e rodada extra isolada',()=>{
 assert.equal(desfecho(j(0,-1),j(1,-3)),1)
 assert.equal(desfecho(j(0,-1),j(1,-1)),'extra')
 assert.equal(desfecho(j(0,1),j(1,1),true),0)
 assert.equal(desfecho(j(0,1),j(1,4),true),-1)
 assert.equal(desfecho(j(0,0),j(1,0),false,false,true),0)
 assert(opcoes(j(0),[0,2],true).every(k=>k.set<0))
})
test('Julgamento salva de qualquer queda, mas só uma vez',()=>{
 const [x]=run(j(20,4),j(),vazio,m(0));assert.equal(x.hp,DESPERTAR);assert(x.spent)
 assert.equal(run({...x,hp:4},j(),vazio,m(0))[0].hp,0)
 assert.equal(run(j(20,3),j(),vazio,m(0))[0].hp,DESPERTAR)
 // O texto do Regente diz a mesma vida que o motor devolve.
 assert.match(regentes[20].texto,new RegExp('volte com '+DESPERTAR+' de vida'))
})
test('Diabo começa com 18 de vida e ataca com 1 a mais. Morte ceifa rival com 10 ou menos',()=>{
 assert.equal(j(15).hp,18);assert.equal(j(14).hp,20)
 assert.equal(run(j(15),livre(),m(0),vazio)[1].hp,15)
 assert.equal(run(j(15),livre(),m(30),vazio)[0].attack,0)
 assert.equal(run(j(13),livre(11),m(0),vazio)[1].hp,7)
 assert.equal(run(j(13),livre(10),m(0),vazio)[1].hp,4)
})
test('condições novas: Guarda em dupla, Cofre como Presságio, Golpe Real à frente',()=>{
 assert.equal(run(livre(),livre(),m(3),vazio)[0].attack,0)
 assert.equal(run({...livre(),omen:3},livre(),m(30,3),vazio)[0].attack,5)
 assert.equal(run(livre(15),livre(),m(31),vazio)[0].hp,15)
 assert.equal(run({...livre(15),omen:31},livre(),m(-1,31),vazio)[0].hp,18)
 assert.equal(run(livre(),livre(),m(13),m(30))[1].hp,20)
 assert.equal(run(livre(),livre(19),m(13),m(30))[1].hp,18)
})
test('condições revistas: Festa com Copas, Colheita com os quatro naipes, Memória em dupla, Estuário com Espadas',()=>{
 assert.equal(run(livre(10),livre(),m(45),vazio)[0].hp,10)
 assert.equal(run({...livre(10),omen:14},livre(),m(45,14),vazio)[0].hp,18)
 assert.equal(run({...livre(10),mask:7},livre(),m(34),vazio)[0].hp,10)
 assert.equal(run({...livre(10),mask:15},livre(),m(34),vazio)[0].hp,14)
 assert.equal(run(livre(10),livre(),m(19),vazio)[0].hp,12)
 assert.equal(run({...livre(10),omen:0},livre(),m(19,0),vazio)[0].hp,15)
 assert.equal(run(livre(),livre(),m(27),vazio)[0].attack,0)
 assert.equal(run({...livre(),omen:0},livre(),m(27,0),vazio)[1].hp,11)
})
test('poderes revistos: Torre, Lua, Eremita, Mundo, Carro, Força, Enforcado, Estrela, Enamorados e Roda',()=>{
 // A Torre ignora 2 de escudo com qualquer naipe: dos 5 da Muralha sobram 3.
 assert.equal(run(j(16),livre(),m(0),m(30))[1].hp,19)
 // A Lua soma 1 de ataque ao Presságio cumprido: Flecha (4), 2 e 1.
 assert.equal(run({...j(18),omen:0},livre(),m(-1,0),vazio)[0].attack,7)
 // O Eremita ganha 4 de escudo sozinho contra um Presságio em resolução, e só nesse caso.
 const rival={...livre(),omen:0}
 assert.equal(run(j(9),rival,m(14),m(-1,0))[0].hp,18)
 assert.equal(run(j(9),livre(),m(14),m(0))[0].hp,16)
 assert.equal(run({...j(9),omen:1},rival,m(14,1),m(-1,0))[0].hp,17)
 // O Mundo ataca com 1 mesmo quando a carta não ataca.
 assert.equal(run({...j(21),mask:15},livre(),m(14),vazio)[0].attack,1)
 assert.equal(run({...j(21),mask:7},livre(),m(14),vazio)[0].attack,0)
 // O Carro ganha 1 de ataque e 1 de escudo.
 assert.deepEqual(run(j(7),{...livre(),hurt:true},m(0),m(0)).map(k=>k.hp),[17,15])
 // A Força, com 10 de vida ou menos, ganha 1 de ataque em qualquer carta que resolver, mesmo a que não ataca.
 assert.deepEqual(run(j(8,10),livre(),m(0),m(0)).map(k=>k.hp),[6,15])
 assert.deepEqual(run(j(8,11),livre(),m(0),m(0)).map(k=>k.hp),[7,16])
 assert.equal(run(j(8,10),livre(),m(30),vazio)[0].attack,1)
 // O Enforcado prepara atrás de 2 de escudo: da Flecha com guarda baixa (5) passam 3.
 assert.equal(run(j(12),livre(),m(-1,-1,0),m(0))[0].hp,17)
 assert.equal(run(j(12),livre(),m(0),m(0))[0].hp,16)
 // A Estrela, com 10 de vida ou menos, recupera 1 só quando resolve uma única carta.
 assert.equal(run(j(17,10),livre(),m(0),vazio)[0].hp,11)
 assert.equal(run({...j(17,10),omen:1},livre(),m(0,1),vazio)[0].hp,10)
 assert.equal(run(j(17,11),livre(),m(0),vazio)[0].hp,11)
 // Os Enamorados, com duas cartas do mesmo naipe, recuperam 2 e ganham 2 de escudo: com o do Presságio cumprido, 3.
 assert.deepEqual(run({...j(6,10),omen:0},livre(),m(4,0),m(0)).map(k=>k.hp),[11,9])
 // A Roda, nas rodadas 3, 6, 9…, ganha 1 de ataque e 1 de escudo.
 assert.deepEqual(run(j(10),livre(),m(0),m(0),3).map(k=>k.hp),[17,15])
 assert.deepEqual(run(j(10),livre(),m(0),m(0),4).map(k=>k.hp),[16,16])
})
test('Sozinha: a carta vale mais quando resolve sem outra carta sua na rodada',()=>{
 // Investida: 5 sozinha. Ao lado do Presságio, 3, mais a Flecha (4) e o Presságio cumprido (2).
 assert.equal(run(livre(),livre(),m(11),vazio)[0].attack,5)
 assert.equal(run({...livre(),omen:0},livre(),m(11,0),vazio)[0].attack,9)
 // O Presságio que resolve sem carta no Presente também está sozinho.
 assert.equal(run({...livre(),omen:11},livre(),m(-1,11),vazio)[0].attack,7)
 // Véu de Ouro: 7 sozinho segura o Juramento (6). Acompanhado, 4 e 1 do Presságio cumprido deixam passar 1.
 assert.equal(run(livre(),livre(),m(28),m(8))[0].hp,20)
 assert.equal(run({...livre(),omen:14},livre(),m(28,14),m(8))[0].hp,19)
 // Mensageiro da Chuva ataca com 2 só quando vem sozinho.
 assert.equal(run(livre(),livre(),m(24),vazio)[0].attack,2)
 // Acompanhado, o ataque que aparece é só o do Presságio cumprido.
 assert.equal(run({...livre(),omen:14},livre(),m(24,14),vazio)[0].attack,2)
 assert.equal(run({...livre(),omen:14},livre(),m(24,14),vazio,1,false)[0].heal,0)
 // Cavaleiro do Vento: sozinho causa 4 e passa por todo o escudo. Acompanhado, o Véu (7) segura quase tudo.
 assert.equal(run(livre(),livre(),m(53),m(28))[1].hp,16)
 assert.equal(run({...livre(),omen:0},livre(),m(53,0),m(28))[1].hp,18)
 // Moeda de Duas Faces: sozinha é escudo (6), com outra carta é golpe (4).
 const so=run(livre(),livre(),m(29),m(8))[0],junto=run({...livre(),omen:0},livre(),m(29,0),m(0))[0]
 assert.deepEqual([so.attack,so.hp],[0,20])
 assert.deepEqual([junto.attack,junto.hp],[10,17])
})
test('Contra um naipe: vale o que o rival resolve na rodada, no Presente ou como Presságio, e não o que ele prepara',()=>{
 // Emboscada contra Copas causa 6. Contra outro naipe, 3.
 assert.equal(run(livre(),livre(),m(6),m(14))[1].hp,14)
 assert.equal(run(livre(),livre(),m(6),m(0))[1].hp,17)
 // O Presságio de Copas que resolve também conta (o Presságio cumprido dele bloqueia 1).
 assert.equal(run(livre(),{...livre(),omen:14},m(6),m(0,14))[1].hp,15)
 // A carta de Copas que ele só prepara não conta: 3 da Emboscada e 1 da guarda baixa.
 assert.equal(run(livre(),livre(),m(6),m(-1,-1,14))[1].hp,16)
 // Cerco contra Ouros passa por toda a Muralha. Contra o Fio Duplo, o escudo segura.
 assert.equal(run(livre(),livre(),m(7),m(30))[1].hp,18)
 assert.equal(run(livre(),livre(),m(7),m(1))[1].hp,20)
 // Duelo de Faíscas contra Paus causa 6.
 assert.equal(run(livre(),livre(),m(46),m(42))[1].hp,14)
 // Cavaleiro da Rosa contra Espadas ergue 6 e segura o Juramento. Contra a Pira, 3.
 assert.equal(run(livre(),livre(),m(39),m(8))[0].hp,20)
 assert.equal(run(livre(),livre(),m(39),m(51))[0].hp,18)
 // Sentinela contra Paus ergue 7 e segura a Pira. Contra o Juramento, 4.
 assert.equal(run(livre(),livre(),m(38),m(51))[0].hp,20)
 assert.equal(run(livre(),livre(),m(38),m(8))[0].hp,18)
 // Batedor contra quem prepara: 6, e mais 1 da guarda baixa.
 assert.equal(run(livre(),livre(),m(10),m(-1,-1,14))[1].hp,13)
 assert.equal(run(livre(),livre(),m(10),m(14))[1].hp,17)
})
test('ordem do Passado e afinidades',()=>{
 const [x]=run(j(5),j(),m(0,14),vazio)
 assert.equal(x.last,1);assert.equal(x.mask,3)
 assert.equal(run(x,j(),m(0),vazio)[0].attack,5)
})
test('a partida mostrada na mesa chega a 16 contra 13, Lâmina ainda não ativada',()=>{
 let a=j(4),b=j(2)
 for(const [u,v] of [[m(13),m(0)],[m(28),m(2)],[m(42),m(-1,-1,43)]])[a,b]=run(a,b,u,v)
 // O Véu sozinho (7) segura as Três Flechas e deixa 2 de escudo guardados com o Imperador. A Brasa cobra a guarda baixa.
 assert.deepEqual([a.hp,b.hp,a.hurt,a.guard,b.omen],[16,13,false,2,43])
})
test('Eclipse tira 3 de vida por rodada a partir da 9, atravessa escudo, não ativa vingança',()=>{
 const f=(r,k)=>run(livre(),livre(),m(30),vazio,r,k)[0]
 assert.equal(f(8,true).hp,20);assert.equal(f(9,true).hp,17)
 assert.equal(f(13,true).hp,17);assert.equal(f(13,false).hp,20);assert(!f(13,true).hurt)
})
test('o Eclipse fecha a rodada e não cai quando as cartas já derrubaram alguém',()=>{
 // Com 2 de vida, você derruba com a Flecha o rival que tinha 4: o Eclipse para e você vence de pé.
 let [x,y]=run(livre(2),livre(4),m(0),vazio,9,true)
 assert.deepEqual([x.hp,y.hp,x.fatigue,y.fatigue],[2,0,0,0]);assert.equal(desfecho(x,y),1)
 // Se as cartas não derrubam ninguém, o Eclipse cobra dos dois e cai primeiro quem tinha menos vida.
 ;[x,y]=run(livre(2),livre(8),m(0),vazio,9,true)
 assert.deepEqual([x.hp,y.hp,x.fatigue,y.fatigue],[-1,1,3,3]);assert.equal(desfecho(x,y),-1)
 ;[x,y]=run(livre(3),livre(6),m(0),vazio,9,true)
 assert.deepEqual([x.hp,y.hp],[0,-1]);assert.equal(desfecho(x,y),1)
 // Os dois caem pelos golpes: vale a vida final de cada um, e o Eclipse não entra na conta.
 ;[x,y]=run(livre(3),livre(4),m(0),m(8),9,true)
 assert.deepEqual([x.hp,y.hp,x.fatigue],[-3,-2,0]);assert.equal(desfecho(x,y),-1)
 // O Julgamento que cai pelos golpes se levanta, e o Eclipse não cai nessa rodada.
 ;[x,y]=run(j(20,3),livre(2),vazio,m(0),9,true)
 assert.deepEqual([x.hp,y.hp,x.spent,y.fatigue],[DESPERTAR,2,true,0])
 // Se é o Eclipse que o derruba, ele se levanta do mesmo jeito.
 ;[x,y]=run(j(20,3),livre(9),vazio,vazio,9,true)
 assert.deepEqual([x.hp,y.hp,x.spent],[DESPERTAR,6,true])
 // A vida roubada pelo Cálice também derruba antes do Eclipse.
 ;[x,y]=run(livre(5),livre(2),m(15),vazio,9,true)
 assert.deepEqual([x.hp,y.hp,x.fatigue],[7,0,0])
 // A vida não passa de 20 antes de o Eclipse cair.
 ;[x,y]=run(livre(20),livre(9),m(15),vazio,9,true)
 assert.deepEqual([x.hp,y.hp],[17,4])
})
test('a demonstração cobra a Vigília só se você anunciar a Lâmina',()=>{
 const a={...j(4,16),guard:2},b={...j(2,13),omen:43}
 // Lâmina agora: o Fogo Profano (3) e o Presságio cumprido (2) furam os 2 de escudo guardados.
 assert.deepEqual(run(a,b,m(5),m(28,43),4).map(s=>s.hp),[11,13])
 // Lâmina preparada: a guarda baixa (1) e a Vigília (2) entram no mesmo golpe.
 assert.deepEqual(run(a,b,m(-1,-1,5),m(28,43),4).map(s=>s.hp),[8,13])
})
test('nenhum Menor perde para outro em toda situação, fora a Flecha Noturna para o Golpe Real',()=>{
 // Situações que as condições das cartas consultam: vida comparada, pouca vida, dano na rodada anterior dos dois lados,
 // lugar da carta (sozinha, ao lado do Presságio ou como Presságio), naipe da parceira, Presságio do rival e naipes no Passado.
 const naipe=id=>Math.floor(id/14),sit=[]
 for(const vida of [-1,0,1])for(const pouca of [false,true])for(const hurt of [false,true])for(const foeHurt of [false,true])
 for(const lugar of [0,1,2])for(const parceira of lugar?[0,1,2,3]:[-1])
 for(const rival of [false,true])for(const setByRival of rival?[false]:[false,true])for(const suits of [3,4])
 // O naipe que o rival resolve nesta rodada: nenhum (ele prepara ou não tem carta) ou um dos quatro.
 for(const contra of setByRival?[0]:[0,1,2,4,8])
  sit.push({vida,pouca,hurt,foeHurt,lugar,parceira,rival,setByRival,suits,contra})
 const estado=(q,id)=>{
  const hp=q.pouca?(q.vida>0?10:8):(q.vida<0?12:16),pair=q.lugar>0
  return {hp,enemy:hp-3*q.vida,hurt:q.hurt,foeHurt:q.foeHurt,guard:0,enemyGuard:0,mask:0,last:0,suits:q.suits,round:5,active:0,
   set:false,setByRival:q.setByRival,omen:pair,rival:q.rival,pair,single:!pair,different:pair&&q.parceira!==naipe(id),fore:q.lugar===2,other:q.parceira,swap:false,contra:q.contra}
 }
 // Ganhos contam a favor; a vida que a carta cobra e a cura que ela dá ao rival contam contra.
 const ef=menores.map(c=>sit.map(q=>{const v=c.efeito(estado(q,c.id));return [v.a,v.b,v.h,v.p,v.r,v.t,-v.d,-v.gift].map(n=>n||0)}))
 const piores=[]
 for(const x of menores)for(const y of menores){
  if(x===y)continue
  let mais=false,nunca=true
  for(let i=0;i<sit.length&&nunca;i++)for(let k=0;k<8;k++){const d=ef[x.id][i][k]-ef[y.id][i][k];if(d<0){nunca=false;break}if(d>0)mais=true}
  if(nunca&&mais)piores.push(y.nome+' < '+x.nome)
 }
 // A exceção é de propósito: a Flecha Noturna é o golpe simples do exemplo do livro, e o Golpe Real é ela com uma condição a mais.
 assert.equal(sit.length,4752)
 assert.deepEqual(piores,['Flecha Noturna < Golpe Real'])
})

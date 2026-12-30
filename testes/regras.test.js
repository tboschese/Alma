import test from 'node:test'
import assert from 'node:assert/strict'
import {menores,regentes} from '../web/cartas.js'
import {acao as m,jogador as j,impacto,resolver as run,baralho,opcoes,aplicar,desfecho,efeito,assentar,adia,DESPERTAR,ENTREGA} from '../web/motor.js'
const livre=(n=20)=>j(0,n), marcado=()=>({...livre(16),hurt:true,damage:5}), vazio=m()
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
test('Lâmina devolve o dano da rodada anterior (de 3 a 6), Fogo soma 3 e perfura 2, armadura reflete apenas o que bloqueia',()=>{
 assert.equal(run(livre(),livre(),m(5),vazio)[1].hp,17)
 // Lâmina como Presságio devolve os 5 sofridos, mais Fogo Profano (3) e Presságio cumprido (2).
 const [a,b]=run(marcado(),livre(),m(43,5),m(33))
 assert.deepEqual([a.attack,a.hp,b.hp,b.reflected,b.block],[10,15,11,1,1])
 assert.equal(run(marcado(),livre(),m(43,5),m(30))[1].hp,13)
 // O que ela devolve acompanha o dano sofrido: nunca menos que 3, nunca mais que 6.
 assert.deepEqual([0,2,3,4,6,9].map(dano=>run({...livre(),damage:dano},livre(),m(5),vazio)[0].attack),[3,3,3,4,6,6])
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
 const [x]=run(livre(10),livre(),m(14),m(0));assert.equal(x.hp,10);assert(x.hurt);assert.equal(x.damage,4)
 // A Lâmina devolve os 4 da Flecha, mesmo com a vida de volta ao que era.
 assert.equal(run(x,livre(),m(5),vazio)[1].hp,16)
})
test('perda voluntária não ativa a Lâmina',()=>assert.equal(run(livre(),livre(),m(8),vazio)[0].hurt,false))
test('o Sol ganha 1 de ataque ao recuperar vida e ignora 1 de escudo, e esse ataque pode ser bloqueado',()=>{
 // Fio Duplo ergue 2: o Zênite ignora 1 e o que sobra segura o golpe de 1.
 const [x,y]=run(j(19,19),livre(),m(14),m(1))
 assert.deepEqual([x.hp,y.hp,x.attack],[17,20,1])
 // Contra 1 de escudo, o do Presságio cumprido, o golpe passa.
 assert.equal(run(j(19,19),{...livre(),omen:14},m(14),m(-1,14))[1].hp,19)
 // Sem cura na rodada, nada muda: a Flecha causa 4 e a Muralha bloqueia tudo.
 assert.equal(run(j(19),livre(),m(0),vazio)[0].attack,4)
 assert.equal(run(j(19),livre(),m(0),m(30))[1].hp,20)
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
 // A troca não soma nada por si: vale pela carta que entra. Fio Duplo (2) e Presságio cumprido (1) deixam passar 1 da Flecha.
 assert.equal(run(base,livre(),pick,m(0))[0].hp,19)
 assert.equal(run({...j(0),omen:1},livre(),m(5,1),m(0))[0].hp,19)
})
test('preparar guarda a carta, não ativa o efeito, baixa a guarda e consome a única ação',()=>{
 // Fogo Profano (3) contra quem prepara: guarda baixa, 4 de dano.
 const [x,y]=run(livre(),livre(),m(-1,-1,5),m(43));assert.deepEqual([x.hp,y.hp,x.omen],[16,20,5])
 // Na rodada seguinte: a Lâmina devolve os 4 sofridos, mais Fogo Profano (3) e Presságio cumprido (2).
 assert.equal(run(x,y,m(43,5),vazio)[1].hp,11)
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
test('condições: Guarda da Alvorada contra quem prepara, Cofre como Presságio, Golpe Real à frente',()=>{
 assert.equal(run(livre(),livre(),m(3),vazio)[0].attack,0)
 // Contra quem prepara, a Guarda ataca com 5, e a guarda baixa soma 1.
 assert.equal(run(livre(),livre(),m(3),m(-1,-1,0))[1].hp,14)
 assert.equal(run(livre(15),livre(),m(31),vazio)[0].hp,15)
 assert.equal(run({...livre(15),omen:31},livre(),m(-1,31),vazio)[0].hp,18)
 assert.equal(run(livre(),livre(),m(13),m(30))[1].hp,20)
 assert.equal(run(livre(),livre(19),m(13),m(30))[1].hp,18)
})
test('condições: Festa com Copas, Colheita e Rainha das Cinzas com os naipes do Passado, Estuário com Espadas',()=>{
 assert.equal(run(livre(10),livre(),m(45),vazio)[0].hp,10)
 assert.equal(run({...livre(10),omen:14},livre(),m(45,14),vazio)[0].hp,18)
 // Colheita recupera 1 de vida por naipe já resolvido. Rainha das Cinzas causa 1, mais 1 por naipe.
 assert.deepEqual([0,1,7,15].map(mask=>run({...livre(10),mask},livre(),m(34),vazio)[0].hp),[10,11,13,14])
 assert.deepEqual([0,1,7,15].map(mask=>run({...livre(),mask},livre(),m(54),vazio)[0].attack),[1,2,4,5])
 assert.equal(run(livre(),livre(),m(27),vazio)[0].attack,0)
 assert.equal(run({...livre(),omen:0},livre(),m(27,0),vazio)[1].hp,11)
})
test('memória da rodada anterior: Investida descansada, Rainha do Luto e Rei de Pedra feridos',()=>{
 // Investida causa 5 se você não atacou na rodada anterior. Na primeira rodada não há rodada anterior: causa 3.
 assert.equal(run(livre(),livre(),m(11),vazio)[0].attack,3)
 assert.equal(run({...livre(),attack:4},livre(),m(11),vazio)[0].attack,3)
 assert.equal(run({...livre(),attack:0},livre(),m(11),vazio)[0].attack,5)
 // Quem preparou um Presságio não atacou: a Investida da rodada seguinte vem cheia.
 const [x]=run(livre(),livre(),m(-1,-1,0),vazio)
 assert.equal(run(x,livre(),m(11,0),vazio)[0].attack,5+4+2)
 // Rainha do Luto recupera o dano sofrido na rodada anterior, até 3.
 assert.deepEqual([0,2,7].map(dano=>run({...livre(10),damage:dano},livre(),m(12),vazio)[0].hp),[10,12,13])
 assert.equal(run({...livre(),hurt:true},livre(),m(41),vazio)[0].attack,4)
 assert.equal(run(livre(),livre(),m(41),vazio)[0].attack,0)
})
test('rodada par ou ímpar: Maré Lunar e Moeda de Duas Faces trocam de face, e o Cerco cresce com o duelo',()=>{
 const mare=r=>run(livre(10),livre(),m(21),vazio,r)[0],moeda=r=>run(livre(),livre(),m(29),m(8),r)[0]
 assert.deepEqual([mare(1).attack,mare(1).hp],[3,10])
 assert.deepEqual([mare(2).attack,mare(2).hp],[0,15])
 // A Moeda é escudo (6) em rodada ímpar e segura o Juramento. Em rodada par é golpe (4) e não segura nada.
 assert.deepEqual([moeda(3).attack,moeda(3).hp],[0,20])
 assert.deepEqual([moeda(4).attack,moeda(4).hp],[4,14])
 assert.deepEqual([1,2,3,4,5,9].map(r=>run(livre(),livre(),m(7),vazio,r)[0].attack),[2,2,3,4,5,5])
})
test('cartas que olham a parceira: Taça Partida, Mensageiro da Chuva, Aprendiz de Fogo e Rei da Forja',()=>{
 const com=(omen,now,hp=20)=>run({...livre(hp),omen},livre(),m(now,omen),vazio)[0]
 // Taça Partida causa 2, mais a cura da outra carta (até 4). Com a Fonte: 6, e 2 do Presságio cumprido.
 assert.equal(run(livre(),livre(),m(18),vazio)[0].attack,2)
 assert.equal(com(14,18).attack,8)
 assert.equal(com(23,18).attack,2+4+2)
 assert.equal(com(25,18).attack,2+2+2+2)
 // Mensageiro como Presságio repete a cura da carta do Presente. No Presente, só recupera 3.
 assert.equal(com(24,14,5).hp,5+3+4+4)
 assert.equal(com(14,24,5).hp,5+4+3)
 // Aprendiz causa o mesmo que a outra carta de ataque, entre 3 e 5.
 assert.equal(run(livre(),livre(),m(52),vazio)[0].attack,3)
 assert.equal(com(0,52).attack,4+4+2)
 assert.equal(com(8,52).attack,5+6+2)
 assert.equal(com(14,52).attack,3+2)
 // Rei da Forja soma ao golpe o escudo da outra carta, até 3.
 assert.equal(run(livre(),livre(),m(55),vazio)[0].attack,3)
 assert.equal(com(30,55).attack,3+3+2)
 assert.equal(com(1,55).attack,3+2+3+2)
 // Cada uma consulta o que a parceira faz por conta própria: duas cartas assim não se alimentam em roda.
 assert.equal(com(52,55).attack,3+3+2)
})
test('Emboscada adia o Presságio do rival: ele não resolve, não conta como cumprido e segue à espera',()=>{
 const rival={...livre(),omen:0}
 const [x,y]=run(livre(),rival,m(6),m(14,0))
 // O rival resolveu só a Fonte: a Flecha continua como Presságio dele, fora do Passado.
 assert.deepEqual([x.hp,y.hp,y.attack,y.omen,y.mask,y.lastId],[20,17,0,0,2,14])
 // Na rodada seguinte ela resolve como qualquer Presságio, com o Presságio cumprido.
 assert.equal(run(x,y,vazio,m(15,0))[1].attack,4+2)
 // aplicar já levou o Presságio ao Passado. assentar o devolve à espera.
 const deck={hand:[14,15],past:[]}
 aplicar(rival,deck,m(14,0));assert.deepEqual(deck.past,[0,14])
 assentar(deck,m(14,0),y);assert.deepEqual(deck.past,[14])
 // Só no Presente: como Presságio, a Emboscada é um golpe de 3.
 const [u,v]=run({...livre(),omen:6},rival,m(14,6),m(28,0))
 assert.deepEqual([u.hp,v.omen,v.attack],[15,-1,6])
 assert(!adia({...livre(),omen:6},m(14,6),m(28,0)))
 // Sem Presságio do outro lado, nada a adiar.
 assert.equal(run(livre(),livre(),m(6),m(14))[1].hp,17)
 // A Memória das Águas que repete a Emboscada também adia.
 assert.equal(run({...livre(),lastId:6},rival,m(19),m(14,0))[1].omen,0)
 // O naipe do Presságio adiado não conta para as cartas "contra um naipe": a Sentinela não vê a Pira que ficou à espera.
 const pira={...livre(),omen:51}
 assert.equal(efeito({...livre(),omen:38},pira,m(0,38),m(14,51),1).b,7+1)
 assert.equal(efeito({...livre(),omen:38},pira,m(6,38),m(14,51),1).b,4+1)
})
test('Memória das Águas repete a última carta do seu Passado',()=>{
 // Sem Passado, recupera 2 de vida.
 assert.equal(run(livre(10),livre(),m(19),vazio)[0].hp,12)
 assert.equal(run({...livre(10),lastId:14},livre(),m(19),vazio)[0].hp,14)
 assert.equal(run({...livre(),lastId:0},livre(),m(19),vazio)[0].attack,4)
 // A carta repetida vale na situação de agora: o Cometa repetido como Presságio causa 5.
 assert.equal(run({...livre(),omen:19,lastId:49},livre(),m(14,19),vazio)[0].attack,5+2)
 // A última carta é a do Presente, ou o Presságio se a rodada não teve Presente.
 assert.equal(run({...livre(),omen:0},livre(),m(14,0),vazio)[0].lastId,14)
 assert.equal(run({...livre(),omen:0},livre(),m(-1,0),vazio)[0].lastId,0)
 assert.equal(run(livre(),livre(),m(-1,-1,5),vazio)[0].lastId,-1)
 // Repetir a si mesma não entra em roda.
 assert.equal(run({...livre(10),lastId:19},livre(),m(19),vazio)[0].hp,12)
})
test('Espelho de Bronze copia o Presságio que o rival resolve e soma a cópia ao próprio escudo',()=>{
 const rival={...livre(),omen:0}
 // O rival resolve a Flecha como Presságio (4 e 2). O Espelho bloqueia 2 e ataca com os 4 da cópia, e o Presságio cumprido do rival bloqueia 1.
 const [x,y]=run(livre(),rival,m(36),m(14,0))
 assert.deepEqual([x.attack,x.block,x.hp,y.hp],[4,2,16,17])
 // A cópia vale como Presságio: o Cometa copiado causa 5.
 assert.equal(run(livre(),{...livre(),omen:49},m(36),m(14,49))[0].attack,5)
 // Sem Presságio do rival, é só o escudo.
 const [u,w]=run(livre(),livre(),m(36),m(0))
 assert.deepEqual([u.attack,u.hp,w.hp],[0,18,20])
 // A Emboscada copiada chega como Presságio: é um golpe de 3 e não adia nada.
 const cilada=run(livre(),{...livre(),omen:6},m(36),m(14,6))
 assert.deepEqual([cilada[0].attack,cilada[1].omen,cilada[1].attack],[3,-1,3+2])
 // Um espelho não copia outro, e o Presságio adiado pela sua Emboscada não é copiado.
 assert.equal(run(livre(),{...livre(),omen:36},m(36),m(14,36))[0].attack,0)
 assert.equal(run({...livre(),omen:36},rival,m(6,36),m(14,0))[0].attack,3+2)
})
test('poderes que ficaram: Torre, Lua, Eremita, Mundo e Enamorados',()=>{
 // A Torre ignora 2 de escudo com qualquer naipe: dos 5 da Muralha sobram 3.
 assert.equal(run(j(16),livre(),m(0),m(30))[1].hp,19)
 // A Lua soma 1 de ataque ao Presságio cumprido: Flecha (4), 2 e 1.
 assert.equal(run({...j(18),omen:0},livre(),m(-1,0),vazio)[0].attack,7)
 // O Eremita ganha 4 de escudo sozinho contra um Presságio em resolução, e só nesse caso.
 const rival={...livre(),omen:0}
 assert.equal(run(j(9),rival,m(14),m(-1,0))[0].hp,18)
 assert.equal(run(j(9),livre(),m(14),m(0))[0].hp,16)
 assert.equal(run({...j(9),omen:1},rival,m(14,1),m(-1,0))[0].hp,17)
 // O Mundo, com três naipes ou mais no Passado, ataca com 1 mesmo quando a carta não ataca.
 assert.deepEqual([15,7,3,0].map(mask=>run({...j(21),mask},livre(),m(14),vazio)[0].attack),[1,1,0,0])
 assert.equal(run({...j(21),mask:7},livre(),m(-1,-1,14),vazio)[0].attack,0)
 // Os Enamorados, com duas cartas do mesmo naipe, recuperam 2 e ganham 2 de escudo: com o do Presságio cumprido, 3.
 // O Corte do Exílio, 10 de vida atrás, causa 6: com a Flecha (4) e o Presságio cumprido (2), 12.
 assert.deepEqual(run({...j(6,10),omen:0},livre(),m(4,0),m(0)).map(k=>k.hp),[11,8])
})
test('poderes novos: Imperatriz, Carro, Força, Roda, Justiça, Enforcado, Temperança e Estrela',()=>{
 // A Imperatriz recupera 1 a mais com Copas. Com 18 de vida, dos 5 da Fonte cabem 2 e os outros 3 viram ataque.
 assert.deepEqual(run(j(3,18),livre(),m(14),vazio).map(k=>k.hp),[20,17])
 // O que vira ataque para em 3: com a vida cheia, os 5 da Fonte dão 3 de ataque.
 assert.equal(run(j(3,20),livre(),m(14),vazio)[0].attack,3)
 assert.deepEqual(run(j(3,10),livre(),m(14),vazio).map(k=>k.hp),[15,20])
 assert.equal(run(j(3,20),livre(),m(0),vazio)[0].attack,4)
 // O Carro soma 1 por rodada seguida ferindo o rival, até 3. Rodada sem ferir zera a conta.
 const carro=n=>({...j(7),embalo:n})
 assert.deepEqual([0,1,2,3].map(n=>run(carro(n),livre(),m(0),vazio)[0].attack),[4,5,6,7])
 assert.deepEqual([0,2,3].map(n=>run(carro(n),livre(),m(0),vazio)[0].embalo),[1,3,3])
 // Véu de Ouro sozinho (7) segura os 6 do golpe: ninguém se fere e a conta volta a zero. A Muralha (5) deixa passar 1.
 assert.equal(run(carro(2),livre(),m(0),m(28))[0].embalo,0)
 assert.equal(run(carro(2),livre(),m(0),m(30))[0].embalo,3)
 assert.equal(run(carro(2),livre(),m(-1,-1,0),vazio)[0].embalo,0)
 assert.equal(run(carro(2),livre(),m(14),vazio)[0].attack,0)
 // Só o Carro tem essa conta.
 assert.equal(run(livre(),livre(),m(0),vazio)[0].embalo,0)
 // A Força ganha 1 de ataque com 8 de vida ou menos e 2 com 3 ou menos, em qualquer carta que resolver.
 assert.deepEqual([9,8,4,3,1].map(hp=>run(j(8,hp),livre(),m(0),vazio)[0].attack),[4,5,5,6,6])
 assert.equal(run(j(8,8),livre(),m(30),vazio)[0].attack,1)
 assert.equal(run(j(8,8),livre(),m(-1,-1,0),vazio)[0].attack,0)
 // A Roda dobra ataque, escudo e cura da carta que resolve sozinha, nas rodadas 6, 12…
 assert.deepEqual([5,6,7,12].map(r=>run(j(10),livre(),m(0),vazio,r)[0].attack),[4,8,4,8])
 assert.equal(run({...j(10),omen:1},livre(),m(0,1),vazio,6)[0].attack,4+3+2)
 // O custo de vida não dobra: o Juramento causa 12 e cobra 2. A Fonte recupera 8, o Véu ergue 14.
 assert.deepEqual(run(j(10),livre(),m(8),vazio,6).map(k=>k.hp),[18,8])
 assert.equal(run(j(10,10),livre(),m(14),vazio,6)[0].hp,18)
 assert.equal(run(j(10),{...livre(),omen:8},m(28),m(51,8),6)[0].hp,20-(5+6+2-14>0?5+6+2-14:0))
 // O Presságio que resolve sozinho, sem carta na mão, também é a carta única: 8 da Flecha em dobro e 2 do Presságio cumprido.
 assert.equal(run({...j(10),omen:0},livre(),m(-1,0),vazio,6)[0].attack,8+2)
 // A Justiça ganha 2 de ataque depois de uma rodada em que sofreu 6 ou mais.
 assert.deepEqual([0,5,6,9].map(dano=>run({...j(11),damage:dano},livre(),m(0),vazio)[0].attack),[4,4,6,6])
 assert.equal(run({...j(11),damage:9},livre(),m(14),vazio)[0].attack,0)
 // O Enforcado, na rodada em que prepara, sofre no máximo 8: Pira (5), Juramento (6), Presságio cumprido (2) e guarda baixa (1).
 const forte={...livre(),omen:8}
 const [h]=run(j(12),forte,m(-1,-1,0),m(51,8))
 assert.deepEqual([h.hp,h.damage,h.poupado],[20-ENTREGA,ENTREGA,6])
 // Sem preparar, o golpe vem inteiro. E golpe menor que o teto não muda.
 assert.deepEqual([run(j(12),forte,m(14),m(51,8))[0].hp,run(j(12),forte,m(14),m(51,8))[0].poupado],[7,0])
 assert.deepEqual([run(j(12),livre(),m(-1,-1,0),m(0))[0].hp,run(j(12),livre(),m(-1,-1,0),m(0))[0].poupado],[15,0])
 assert.equal(run(livre(),forte,m(-1,-1,0),m(51,8))[0].hp,6)
 // A Temperança faz da cura escudo, até 2: dos 4 da Flecha passam 2.
 assert.equal(run(j(14,10),livre(),m(14),m(0))[0].hp,12)
 assert.equal(run(j(14,10),livre(),m(25),m(0))[0].hp,10)
 assert.equal(run(j(14),livre(),m(0),m(0))[0].hp,16)
 // A Estrela recupera o dobro com 4 de vida ou menos.
 assert.deepEqual([5,4,2].map(hp=>run(j(17,hp),livre(),m(14),vazio)[0].hp),[9,12,10])
 assert.equal(run(j(17,4),livre(),m(0),vazio)[0].hp,4)
})
test('Sozinha: a carta vale mais quando resolve sem outra carta sua na rodada',()=>{
 // Véu de Ouro: 7 sozinho segura o Juramento (6). Acompanhado, 4 e 1 do Presságio cumprido deixam passar 1.
 assert.equal(run(livre(),livre(),m(28),m(8))[0].hp,20)
 assert.equal(run({...livre(),omen:14},livre(),m(28,14),m(8))[0].hp,19)
 // Cavaleiro do Vento: sozinho causa 4 e passa por todo o escudo. Acompanhado, o Véu (7) segura quase tudo.
 assert.equal(run(livre(),livre(),m(53),m(28))[1].hp,16)
 assert.equal(run({...livre(),omen:0},livre(),m(53,0),m(28))[1].hp,18)
 // O Presságio que resolve sem carta no Presente também está sozinho.
 assert.equal(run({...livre(),omen:53},livre(),m(-1,53),m(28))[1].hp,20-4-2)
 // Duelo de Faíscas: causa 5 quando os dois lados resolvem uma carta só.
 assert.equal(run(livre(),livre(),m(46),m(14))[1].hp,15)
 // Se o rival resolve duas (o Presságio cumprido dele bloqueia 1), nenhuma (passa ou prepara) ou se você vem com duas, causa 3.
 assert.equal(run(livre(),{...livre(),omen:14},m(46),m(0,14))[1].hp,18)
 assert.equal(run(livre(),livre(),m(46),vazio)[1].hp,17)
 assert.equal(run(livre(),livre(),m(46),m(-1,-1,14))[1].hp,16)
 assert.equal(run({...livre(),omen:0},livre(),m(46,0),m(14))[1].hp,20-3-4-2)
 // O Presságio do rival que a sua Emboscada adiou não resolve: ele fica com uma carta só.
 assert.equal(efeito({...livre(),omen:46},{...livre(),omen:0},m(6,46),m(14,0),1).a,3+3+2)
})
test('Contra um naipe: vale o que o rival resolve na rodada, no Presente ou como Presságio, e não o que ele prepara',()=>{
 // Cavaleiro da Rosa contra Espadas ergue 6 e segura o Juramento. Contra a Pira, 3.
 assert.equal(run(livre(),livre(),m(39),m(8))[0].hp,20)
 assert.equal(run(livre(),livre(),m(39),m(51))[0].hp,18)
 // Sentinela contra Paus ergue 7 e segura a Pira. Contra o Juramento, 4.
 assert.equal(run(livre(),livre(),m(38),m(51))[0].hp,20)
 assert.equal(run(livre(),livre(),m(38),m(8))[0].hp,18)
 // O Presságio de Paus que resolve também conta: a Sentinela segura a Pira (5) e o Presságio cumprido (2).
 assert.equal(run(livre(),{...livre(),omen:51},m(38),m(14,51))[0].hp,20)
 // A carta de Paus que ele só prepara não conta.
 assert.equal(efeito(livre(),livre(),m(38),m(-1,-1,51),1).b,4)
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
 // Situações que as condições das cartas consultam: vida comparada, pouca vida, dano e ataque na rodada anterior,
 // rodada par ou ímpar, lugar da carta (sozinha, ao lado do Presságio ou como Presságio), naipe e efeito da parceira,
 // o que o rival faz na rodada e naipes no Passado.
 const naipe=id=>Math.floor(id/14),sit=[]
 const parceiras=[{a:6},{b:5},{h:4}]
 for(const vida of [-1,0,1])for(const nivel of [16,9,5])for(const pain of [0,4,7])for(const calmo of [false,true])for(const round of [1,2,5,6])
 for(const lugar of [0,1,2])for(const parceira of lugar?[0,1,2,3]:[-1])for(const par of lugar?parceiras:[null])for(const soDois of lugar?[false]:[false,true])
 for(const rival of [false,true])for(const setByRival of rival?[false]:[false,true])for(const suits of [1,4])
 // O naipe que o rival resolve nesta rodada: nenhum (ele prepara ou não tem carta) ou um dos quatro.
 for(const contra of setByRival?[0]:[0,1,2,4,8])
  sit.push({vida,nivel,pain,calmo,round,lugar,parceira,par,soDois,rival,setByRival,suits,contra})
 const estado=(q,id)=>{
  const hp=q.nivel,pair=q.lugar>0
  return {hp,enemy:hp-5*q.vida,hurt:q.pain>0,foeHurt:false,guard:0,enemyGuard:0,mask:0,last:0,suits:q.suits,round:q.round,active:0,
   set:false,setByRival:q.setByRival,omen:pair,rival:q.rival,pair,single:!pair,different:pair&&q.parceira!==naipe(id),fore:q.lugar===2,other:q.parceira,swap:false,contra:q.contra,
   pain:q.pain,calmo:q.calmo,par:q.par,soDois:q.soDois,agora:null,embalo:0}
 }
 // Ganhos contam a favor; a vida que a carta cobra e a cura que ela dá ao rival contam contra. As três cartas que agem
 // sobre outras (adiar, repetir e copiar) fazem algo que nenhum número mede: isso vale como um ganho só delas.
 const ef=menores.map(c=>sit.map(q=>{const v=c.efeito(estado(q,c.id));return [v.a,v.b,v.h,v.p,v.r,v.t,-v.d,-v.gift,c.adia||c.eco||c.espelho?1:0].map(n=>n||0)}))
 const piores=[]
 for(const x of menores)for(const y of menores){
  if(x===y)continue
  let mais=false,nunca=true
  for(let i=0;i<sit.length&&nunca;i++)for(let k=0;k<9;k++){const d=ef[x.id][i][k]-ef[y.id][i][k];if(d<0){nunca=false;break}if(d>0)mais=true}
  if(nunca&&mais)piores.push(y.nome+' < '+x.nome)
 }
 // A exceção é de propósito: a Flecha Noturna é o golpe simples do exemplo do livro, e o Golpe Real é ela com uma condição a mais.
 assert.equal(sit.length,123552)
 assert.deepEqual(piores,['Flecha Noturna < Golpe Real'])
})

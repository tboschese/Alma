// A regra impressa e sua implementação moram juntas. Efeitos recebem um resumo imutável da rodada.
// a = ataque, b = escudo, h = cura, p = penetração, r = escudo que reflete,
// d = custo de vida, t = transferência do Cálice. A ordem dos índices é fixa.
// O resumo traz também: pain (dano que você sofreu na rodada anterior), calmo (houve rodada anterior e você não atacou nela),
// par (o que a outra carta soma por conta própria, ou null), soDois (você e o rival resolvem uma carta só)
// e agora (o que a sua única carta soma, para o Regente que a dobra).
// Três cartas agem sobre outras cartas e são tratadas em motor.js pela marca do quarto argumento:
// adia (no Presente, segura por uma rodada o Presságio que o rival resolveria), eco (repete a última carta do seu Passado)
// e espelho (copia o Presságio que o rival resolve, além do que ela mesma faz). O efeito escrito aqui é o que
// elas fazem sem alvo.
export const naipes=['Espadas','Copas','Ouros','Paus']
export const valores=['Ás','Dois','Três','Quatro','Cinco','Seis','Sete','Oito','Nove','Dez','Valete','Cavaleiro','Rainha','Rei']
export const menores=[],regentes=[]
function c(nome,texto,efeito,marca={}){
 const id=menores.length
 menores.push({id,nome,texto,efeito,naipe:naipes[Math.floor(id/14)],valor:valores[id%14],...marca})
}
const atk=a=>({a}),esc=b=>({b}),cura=h=>({h})
const entre=(v,min,max)=>Math.max(min,Math.min(max,v))
// Espadas
c('Flecha Noturna','Causa 4 de dano.',()=>atk(4))
c('Fio Duplo','Causa 3 de dano e concede 2 de escudo.',()=>({a:3,b:2}))
c('Três Flechas','Causa 3 de dano e ignora 1 de escudo. Como Presságio, ignora todo o escudo.',s=>({a:3,p:s.fore?99:1}))
c('Guarda da Alvorada','Concede 4 de escudo. Se o rival preparar um Presságio agora, causa 5 de dano.',s=>({b:4,a:s.setByRival?5:0}))
c('Corte do Exílio','Causa 3 de dano. Se você começou atrás em vida, causa a diferença de vida, até 6.',s=>atk(s.hp<s.enemy?entre(s.enemy-s.hp,3,6):3))
c('Lâmina da Vingança','Causa 3 de dano. Se você sofreu mais que isso na rodada anterior, devolve o mesmo dano, até 6.',s=>atk(entre(s.pain,3,6)))
c('Emboscada','Causa 3 de dano. No Presente, adia o Presságio que o rival resolveria: ele espera mais uma rodada.',()=>atk(3),{adia:true})
c('Cerco','Causa 2 de dano. Com o duelo adiantado, causa o número da rodada, até 5.',s=>atk(entre(s.round,2,5)))
c('Juramento de Sangue','Causa 6 de dano. Você perde 2 de vida.',()=>({a:6,d:2}))
c('Último Suspiro','Causa 3 de dano. Com 6 de vida ou menos, causa 6.',s=>atk(s.hp<=6?6:3))
c('Batedor','Causa 3 de dano. Se o rival preparar um Presságio agora, causa 6.',s=>atk(s.setByRival?6:3))
c('Investida','Causa 3 de dano. Se você não atacou na rodada anterior, causa 5.',s=>atk(s.calmo?5:3))
c('Rainha do Luto','Causa 2 de dano. Se você sofreu dano na rodada anterior, recupera o mesmo valor, até 3.',s=>({a:2,h:Math.min(3,s.pain)}))
c('Golpe Real','Causa 4 de dano. Se você começou à frente em vida, ignora 2 de escudo.',s=>({a:4,p:s.hp>s.enemy?2:0}))
// Copas
c('Fonte Serena','Recupera 4 de vida.',()=>cura(4))
c('Cálice do Destino','Rouba 2 de vida do rival.',()=>({t:2}))
c('Brinde dos Três','Recupera 3 de vida. Se vier com outro naipe, concede 4 de escudo.',s=>({h:3,b:s.different?4:0}))
c('Água Parada','Recupera 2 de vida e concede 4 de escudo.',()=>({h:2,b:4}))
c('Taça Partida','Causa 2 de dano. Com outra carta que recupera vida, causa essa cura a mais, até 4.',s=>atk(2+Math.min(4,s.par?.h||0)))
c('Memória das Águas','Repete a última carta que você resolveu. Sem Passado, recupera 2 de vida.',()=>cura(2),{eco:true})
c('Sete Miragens','Concede 3 de escudo. Contra um Presságio em resolução, recupera 3 de vida.',s=>({b:3,h:s.rival?3:0}))
c('Maré Lunar','Em rodada par, recupera 5 de vida. Em rodada ímpar, causa 3 de dano.',s=>s.round%2?atk(3):cura(5))
c('Poço das Estrelas','Recupera 2 de vida. Com 10 de vida ou menos, recupera 5.',s=>cura(s.hp<=10?5:2))
c('Banquete','Recupera 5 de vida. O rival recupera 1.',()=>({h:5,gift:1}))
c('Mensageiro da Chuva','Recupera 3 de vida. Como Presságio, repete a cura da carta do Presente.',s=>cura(3+(s.fore?s.par?.h||0:0)))
c('Cavaleiro da Bruma','Causa 2 de dano e recupera 2 de vida.',()=>({a:2,h:2}))
c('Rainha das Marés','Recupera 3 de vida. Se você começou atrás em vida, causa 2 de dano.',s=>({h:3,a:s.hp<s.enemy?2:0}))
c('Rei do Estuário','Recupera 3 de vida. Se vier com Espadas, causa 3 de dano.',s=>({h:3,a:s.other===0?3:0}))
// Ouros
c('Véu de Ouro','Concede 4 de escudo. Sozinha, concede 7.',s=>esc(s.single?7:4))
c('Moeda de Duas Faces','Em rodada par, causa 4 de dano. Em rodada ímpar, concede 6 de escudo.',s=>s.round%2?esc(6):atk(4))
c('Muralha de Marfim','Concede 5 de escudo.',()=>esc(5))
c('Cofre Selado','Concede 3 de escudo. Como Presságio, recupera 3 de vida.',s=>({b:3,h:s.fore?3:0}))
c('Abrigo dos Exilados','Concede 3 de escudo. Com 10 de vida ou menos, recupera 3 de vida.',s=>({b:3,h:s.hp<=10?3:0}))
c('Armadura de Espinhos','Concede 3 de escudo e devolve o dano que essa proteção bloquear.',()=>({b:3,r:3}))
c('Colheita','Concede 2 de escudo. Com naipes no seu Passado, recupera 1 de vida para cada um.',s=>({b:2,h:s.suits}))
c('Bastião','Concede 3 de escudo. Contra um Presságio em resolução, concede 6.',s=>esc(s.rival?6:3))
c('Espelho de Bronze','Concede 2 de escudo. Copia o Presságio que o rival resolve nesta rodada.',()=>esc(2),{espelho:true})
c('Fortaleza Antiga','Concede 4 de escudo. Como Presságio, causa 3 de dano.',s=>({b:4,a:s.fore?3:0}))
c('Sentinela','Concede 4 de escudo. Contra Paus, concede 7.',s=>esc(s.contra&8?7:4))
c('Cavaleiro da Rosa','Concede 3 de escudo e causa 2 de dano. Contra Espadas, concede 6.',s=>({b:s.contra&1?6:3,a:2}))
c('Rainha do Jardim','Concede 3 de escudo. Se vier com Copas, recupera 4 de vida.',s=>({b:3,h:s.other===1?4:0}))
c('Rei de Pedra','Concede 4 de escudo. Se você sofreu dano na rodada anterior, causa 4 de dano.',s=>({b:4,a:s.hurt?4:0}))
// Paus
c('Brasa Viva','Causa 2 de dano. Se vier com outra carta, causa 5.',s=>atk(s.pair?5:2))
c('Fogo Profano','Causa 3 de dano e ignora 2 de escudo.',()=>({a:3,p:2}))
c('Fornalha','Causa 3 de dano. Se vier com outro naipe, ignora 3 de escudo.',s=>({a:3,p:s.different?3:0}))
c('Festa das Lanternas','Causa 2 de dano. Se vier com Copas, recupera 4 de vida.',s=>({a:2,h:s.other===1?4:0}))
c('Duelo de Faíscas','Causa 3 de dano. Se você e o rival resolverem uma carta só, causa 5.',s=>atk(s.soDois?5:3))
c('Tocha da Vitória','Causa 3 de dano. Se você começou à frente em vida, concede 4 de escudo.',s=>({a:3,b:s.hp>s.enemy?4:0}))
c('Círculo de Cinzas','Concede 2 de escudo e causa 2 de dano. Como Presságio, causa 4.',s=>({a:s.fore?4:2,b:2}))
c('Cometa','Causa 3 de dano. Como Presságio, causa 5.',s=>atk(s.fore?5:3))
c('Fênix','Causa 3 de dano. Com 6 de vida ou menos, recupera 3 de vida.',s=>({a:3,h:s.hp<=6?3:0}))
c('Pira','Causa 5 de dano. Você perde 1 de vida.',()=>({a:5,d:1}))
c('Aprendiz de Fogo','Causa 3 de dano. Com outra carta de ataque, causa o mesmo que ela, até 5.',s=>atk(entre(s.par?.a||0,3,5)))
c('Cavaleiro do Vento','Causa 3 de dano. Sozinha, causa 4 e ignora todo o escudo.',s=>s.single?{a:4,p:99}:atk(3))
c('Rainha das Cinzas','Causa 1 de dano. Com naipes no seu Passado, causa 1 a mais para cada um.',s=>atk(1+s.suits))
c('Rei da Forja','Causa 3 de dano. Com outra carta que concede escudo, causa esse escudo a mais, até 3.',s=>atk(3+Math.min(3,s.par?.b||0)))
const romanos='0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ')
function g(nome,poder,texto,passiva=()=>{}){
 const id=regentes.length
 regentes.push({id,valor:romanos[id],nome,poder,texto,passiva})
}
// Poderes de preparação, retenção, teto de dano e Presságio oculto ficam em motor.js, duelo.js e bot.js.
// Presença de naipe consulta as duas cartas em resolução. Cada passiva roda uma vez, depois das cartas.
g('O Louco','Salto de fé','Antes de escolher o Presente, você pode trocar seu Presságio em resolução por uma carta da mão.')
g('O Mago','Transmutação','Se resolver duas cartas de naipes diferentes, ganhe 1 de ataque.',(s,e)=>{if(s.different)e.a++})
g('A Sacerdotisa','Vigília','Se o rival preparar um Presságio e você atacar, ganhe 2 de ataque.',(s,e)=>{if(s.setByRival&&e.a)e.a+=2})
g('A Imperatriz','Abundância','Ao resolver Copas, recupere 1 de vida. A vida que passar do limite de 20 vira ataque, até 3.',(s,e)=>{if(s.active&2)e.h++;e.a+=entre(e.h-(20-s.hp),0,3)})
g('O Imperador','Legado de ferro','Guarde até 2 de escudo intacto para a rodada seguinte.')
g('O Hierofante','Rito','Ao resolver uma carta do mesmo naipe que a última do seu Passado, ganhe 1 de ataque e 1 de escudo.',(s,e)=>{if(s.active&s.last){e.a++;e.b++}})
g('Os Enamorados','Pacto','Se resolver duas cartas do mesmo naipe, recupere 2 de vida e ganhe 2 de escudo.',(s,e)=>{if(s.pair&&!s.different){e.h+=2;e.b+=2}})
g('O Carro','Conquista','Cada rodada seguida em que seu ataque fere o rival soma 1 ao seu ataque, até 3.',(s,e)=>{if(e.a)e.a+=s.embalo})
g('A Força','Coragem','Ao resolver uma carta com 8 de vida ou menos, ganhe 1 de ataque. Com 3 ou menos, ganhe 2.',(s,e)=>{if(s.active)e.a+=s.hp<=3?2:s.hp<=8?1:0})
g('O Eremita','Vigília solitária','Ao resolver uma única carta contra um Presságio em resolução, ganhe 4 de escudo.',(s,e)=>{if(s.single&&s.rival)e.b+=4})
g('A Roda da Fortuna','Giro','A cada seis rodadas (6, 12…), se você resolver uma carta só, o ataque, o escudo e a cura dela valem em dobro.',(s,e)=>{if(s.agora&&s.round%6===0){e.a+=s.agora.a||0;e.b+=s.agora.b||0;e.h+=s.agora.h||0}})
g('A Justiça','Olho por olho','Ao atacar, se você sofreu 6 ou mais de dano na rodada anterior, ganhe 2 de ataque.',(s,e)=>{if(e.a&&s.pain>=6)e.a+=2})
g('O Enforcado','Entrega','Na rodada em que prepara um Presságio, você sofre no máximo 8 de dano.')
g('A Morte','Ceifa','Ao atacar um rival com 10 de vida ou menos, ganhe 2 de ataque.',(s,e)=>{if(e.a&&s.enemy<=10)e.a+=2})
g('A Temperança','Alquimia','A vida que suas cartas recuperam vale também como escudo, até 2.',(s,e)=>{e.b+=Math.min(2,e.h)})
g('O Diabo','Preço do poder','Você começa o duelo com 18 de vida. Ao atacar, ganhe 1 de ataque.',(s,e)=>{if(e.a)e.a++})
g('A Torre','Ruína','Seus ataques ignoram 2 de escudo.',(s,e)=>{if(e.a)e.p+=2})
g('A Estrela','Esperança','Com 4 de vida ou menos, você recupera o dobro de vida.',(s,e)=>{if(s.hp<=4)e.h*=2})
g('A Lua','Véu','Seu Presságio espera oculto: o rival só o vê quando resolve. Ao resolvê-lo, ganhe 1 de ataque.',(s,e)=>{if(s.omen)e.a++})
g('O Sol','Zênite','Ao resolver uma carta que recupera vida, ganhe 1 de ataque e ignore 1 de escudo.',(s,e)=>{if(e.h){e.a++;e.p++}})
g('O Julgamento','Despertar','Uma vez por duelo, se sua vida cair a 0 ou menos, volte com 1 de vida.')
g('O Mundo','Ciclo','Com três naipes ou mais no seu Passado, ganhe 1 de ataque ao resolver uma carta.',(s,e)=>{if(s.active&&s.suits>=3)e.a++})

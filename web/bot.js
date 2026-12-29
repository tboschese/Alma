import {acao,opcoes,resolver} from './motor.js'
// Os agentes dos testes de mesa, usados também como rival na partida.
// Testam a mão própria contra hipóteses públicas. Nunca consultam a mão rival.
export const planos=['Imediato','Leitura','Sempre preparar','Sorteio']
// O que o rival pode estar escolhendo em segredo, com pesos: Flecha Noturna, Três Flechas,
// Muralha de Marfim e Fonte Serena. Sem Presságio em resolução, ele também pode preparar um.
const AGORA=[[0,.55],[2,.15],[30,.2],[14,.1]],PREPARA=.25
// Esperar custa: a carta fica à vista e duas cartas juntas desperdiçam escudo e cura.
const ESPERA=1.5,GUARDA=.45,QUEDA=18
function hipoteses(b,extra){
 const h=AGORA.map(([id,w])=>[acao(id,b.omen),w])
 if(b.omen<0&&!extra){for(const k of h)k[1]*=1-PREPARA;h.push([acao(-1,-1,0),PREPARA])}
 return h
}
export function escolher(a,b,hand,p,round,extra,eclipse=false,sorteio=n=>Math.floor(Math.random()*n)){
 const all=opcoes(a,hand,extra)
 if(all.length===1)return all[0]
 if(p===3)return all[sorteio(all.length)]
 const can=all.some(k=>k.set>=0),hip=hipoteses(b,extra)
 let best=-Infinity,play
 for(const m of all){
  if(p===0&&m.set>=0||p===2&&can&&m.set<0)continue
  let score=0
  for(const [other,w] of hip){
   const [u,v]=resolver(a,b,m,other,round,eclipse)
   if(m.set>=0){
    // Soma esta rodada com a próxima, em que o Presságio resolve ao lado da melhor parceira da mão.
    const pares=hand.filter(k=>k!==m.set)
    if(!pares.length)pares.push(-1)
    let melhor=-Infinity
    for(const par of pares){
     const [l,r]=resolver(u,v,acao(par,m.set),acao(0,other.set),round+1,eclipse)
     melhor=Math.max(melhor,(l.hp-r.hp)-(a.hp-b.hp)+(r.hp<=0&&l.hp>0?1:0))
    }
    score+=w*(melhor-ESPERA-(u.hp<=0||extra?50:0))
   }else score+=w*((u.hp-v.hp)-(a.hp-b.hp)+GUARDA*(u.guard-v.guard)+(v.hp<=0?QUEDA:0)-(u.hp<=0?QUEDA:0))
  }
  if(m.swap)score-=0.15
  if(score>best){best=score;play=m}
 }
 return play
}

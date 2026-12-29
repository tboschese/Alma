import {acao,opcoes,resolver} from './motor.js'
// Os agentes dos testes de mesa, usados também como rival na partida.
// Testam a mão própria contra hipóteses públicas. Nunca consultam a mão rival.
export const planos=['Imediato','Leitura','Sempre preparar','Sorteio']
export function escolher(a,b,hand,p,round,extra,eclipse=false,sorteio=n=>Math.floor(Math.random()*n)){
 const all=opcoes(a,hand,extra)
 if(all.length===1)return all[0]
 if(p===3)return all[sorteio(all.length)]
 const can=all.some(k=>k.set>=0)
 let best=-Infinity,play
 const opp=round%3===0?acao(30,b.omen):acao(0,b.omen)
 const basic=acao(2,b.omen)
 for(const m of all){
  if(p===0&&m.set>=0||p===2&&can&&m.set<0)continue
  let score=0
  if(m.set>=0){
   const [u,v]=resolver(a,b,m,basic,round,eclipse)
   // Compara o custo de esperar com a recuperação prevista, usando um ataque neutro como parceira.
   const [l,r]=resolver({...u,hurt:true},v,acao(m.set===0?13:0,m.set),acao(0),round+1,eclipse)
   score=(l.hp-r.hp)-(a.hp-b.hp)-0.32
   if(u.hp<=0||extra)score-=50
   if(r.hp<=0&&l.hp>0)score+=1
  }else{
   for(const other of [basic,opp]){
    const [u,v]=resolver(a,b,m,other,round,eclipse)
    score+=((u.hp-v.hp)-(a.hp-b.hp)+0.45*(u.guard-v.guard)+(v.hp<=0?18:0)-(u.hp<=0?18:0))/2
   }
   if(m.swap)score-=0.15
  }
  if(score>best){best=score;play=m}
 }
 return play
}

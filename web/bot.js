import {acao,opcoes,resolver} from './motor.js'
// Os agentes dos testes de mesa, usados também como rival na partida.
// Testam a mão própria contra hipóteses públicas. Nunca consultam a mão rival.
export const planos=['Imediato','Leitura','Sempre preparar','Sorteio']
// O que o rival pode estar escolhendo em segredo, com pesos: Flecha Noturna, Fogo Profano,
// Muralha de Marfim e Fonte Serena. Sem Presságio em resolução, ele também pode preparar um.
const AGORA=[[0,.35],[43,.2],[30,.25],[14,.2]],PREPARA=.25
// Esperar custa: a carta fica à vista e duas cartas juntas desperdiçam escudo e cura.
const ESPERA=1.5,GUARDA=.45,QUEDA=18
// O Presságio de A Lua espera oculto. O agente não o consulta: imagina no lugar dele uma carta comum (Flecha Noturna),
// e o Mestre sorteia uma entre as que ainda não viu.
const VEU=18,COMUM=0
const oculto=b=>b.reg===VEU&&b.omen>=0
function hipoteses(b,extra){
 const h=AGORA.map(([id,w])=>[acao(id,b.omen),w])
 if(b.omen<0&&!extra){for(const k of h)k[1]*=1-PREPARA;h.push([acao(-1,-1,0),PREPARA])}
 return h
}
// ruido faz o agente hesitar: 0 joga sempre a opção de maior nota; quanto maior, mais vezes sai a segunda ou a terceira.
// Cada jogada pesa pelo quanto fica abaixo da melhor: perto dela, quase empata; longe, quase nunca sai.
function decidir(notas,ruido,sorteio,publico){
 let best=-Infinity,segunda=-Infinity,play
 for(const [m,s] of notas){if(s>best){segunda=best;best=s;play=m}else if(s>segunda)segunda=s}
 // A folga entre as duas melhores jogadas diz se a escolha foi apertada. A mesa usa isso no tempo que o rival leva.
 if(publico)publico.folga=segunda>-Infinity?best-segunda:null
 if(ruido>0){
  const pesos=notas.map(([,s])=>Math.exp((s-best)/ruido))
  let u=(sorteio(1e6)+.5)/1e6*pesos.reduce((x,y)=>x+y,0)
  for(const [i,w] of pesos.entries()){u-=w;if(u<=0)return notas[i][0]}
 }
 return play
}
// publico só interessa ao Mestre (plano 4): o que qualquer um vê do outro lado da mesa.
export function escolher(a,b,hand,p,round,extra,eclipse=false,sorteio=n=>Math.floor(Math.random()*n),ruido=0,publico){
 const all=opcoes(a,hand,extra)
 if(all.length===1)return all[0]
 if(p===3)return all[sorteio(all.length)]
 if(p===4)return mestre(a,b,hand,all,round,extra,eclipse,sorteio,ruido,publico)
 if(oculto(b))b={...b,omen:COMUM}
 const can=all.some(k=>k.set>=0),hip=hipoteses(b,extra)
 const notas=[]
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
  notas.push([m,score])
 }
 return decidir(notas,ruido,sorteio,publico)
}

// Mestre: o nível mais forte. Em vez de hipóteses fixas, imagina mãos possíveis para o outro lado só com o que é
// público (as cartas que ele já jogou, o Presságio à vista, quantas cartas tem na mão), prevê o que ele faria com cada
// uma e responde ao conjunto, contando também a rodada seguinte. Continua sem ver a mão de ninguém.
// MAOS: quantas mãos imagina. JEITOS: como o outro lado pode jogar, [plano, peso de partida, chance de preparar quando pode].
const MAOS=12,ESPERA_MESTRE=1,JEITOS=[[1,.5,.55],[0,.25,.03],[2,.25,.97]]
// A nota de uma jogada contra uma resposta concreta: o saldo de vida desta rodada e o da próxima.
function nota(a,b,hand,m,o,round,eclipse,extra){
 const [u,v]=resolver(a,b,m,o,round,eclipse)
 if(m.set>=0){
  const pares=hand.filter(k=>k!==m.set)
  if(!pares.length)pares.push(-1)
  let melhor=-Infinity
  for(const par of pares){
   const [l,r]=resolver(u,v,acao(par,m.set),acao(0,o.set),round+1,eclipse)
   melhor=Math.max(melhor,(l.hp-r.hp)-(a.hp-b.hp)+(r.hp<=0&&l.hp>0?1:0))
  }
  return melhor-ESPERA_MESTRE-(u.hp<=0||extra?50:0)
 }
 const agora=(u.hp-v.hp)-(a.hp-b.hp)+GUARDA*(u.guard-v.guard)+(v.hp<=0?QUEDA:0)-(u.hp<=0?QUEDA:0)
 const resto=hand.filter(k=>k!==m.now&&k!==m.fore)
 if(u.hp<=0||v.hp<=0||!resto.length)return agora
 // A rodada seguinte: a melhor carta que sobra na mão contra o que o outro lado deixou armado.
 let melhor=-Infinity
 for(const par of resto){
  const [l,r]=resolver(u,v,acao(par),acao(0,o.set),round+1,eclipse)
  melhor=Math.max(melhor,(l.hp-r.hp)-(u.hp-v.hp))
 }
 return agora+melhor
}
// O que o outro lado já fez no duelo corrige os pesos: habito traz quantas vezes ele pôde preparar e quantas preparou.
function jeitos([pode,preparou]=[0,0]){
 const p=JEITOS.map(([plano,peso,taxa])=>[plano,peso*taxa**preparou*(1-taxa)**(pode-preparou)])
 const soma=p.reduce((s,[,w])=>s+w,0)
 return soma>0?p.map(([plano,w])=>[plano,w/soma]):JEITOS.map(([plano,peso])=>[plano,peso])
}
function mestre(a,b,hand,all,round,extra,eclipse,sorteio,ruido,publico={}){
 const fora=new Set(publico.vistas||[]),veu=oculto(b)
 if(b.omen>=0&&!veu)fora.add(b.omen)
 const monte=[]
 for(let i=0;i<56;i++)if(!fora.has(i))monte.push(i)
 const n=Math.min(publico.mao??5,monte.length),pesos=jeitos(publico.habito).filter(([,w])=>w>=.02)
 const soma=all.map(()=>0)
 for(let k=0;k<MAOS;k++){
  // Uma mão possível, sorteada entre as cartas que ainda não se viram do outro lado.
  const mao=[]
  for(let i=0;i<n;i++){const j=i+sorteio(monte.length-i);[monte[i],monte[j]]=[monte[j],monte[i]];mao.push(monte[i])}
  // Presságio oculto: nesta mão imaginada, ele é mais uma carta das que ainda não se viram.
  const ele=veu&&monte.length>n?{...b,omen:monte[n+sorteio(monte.length-n)]}:veu?{...b,omen:COMUM}:b
  for(const [plano,w] of pesos){
   const o=n?escolher(ele,a,mao,plano,round,extra,eclipse,sorteio):acao(-1,ele.omen)
   all.forEach((m,i)=>{soma[i]+=w*nota(a,ele,hand,m,o,round,eclipse,extra)})
  }
 }
 return decidir(all.map((m,i)=>[m,soma[i]/MAOS-(m.swap?.15:0)]),ruido,sorteio,publico)
}

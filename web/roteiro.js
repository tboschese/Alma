import {regentes} from './cartas.js'
// Roteiro da rodada: põe a entrada de duelo.js na ordem em que a tela conta o que houve.
// Sem DOM, para servir à tela e aos testes. O motor calcula tudo de uma vez. Aqui a conta vira
// atos que somam o mesmo resultado: a cura (já limitada a 20) vem antes das perdas, e o Cálice
// fica por último, porque o limite de 20 só volta a valer no fim.
const zero=()=>({a:0,p:0,b:0,r:0,h:0,gift:0,d:0,t:0})
const soma=p=>Object.keys(zero()).some(k=>p[k])

// O que cada fonte somou para um lado: cartas, Presságio cumprido, poder do Regente e escudo guardado.
export function parcelas(l){
 const m=l.jogada,lista=[]
 for(const id of [m.fore,m.now]){
  const v=l.partes.find(p=>p.id===id)
  if(v)lista.push({...zero(),...v,de:'carta'})
 }
 if(m.fore>=0)lista.push({...zero(),a:1,b:1,de:'pressagio',id:m.fore,nome:'Presságio cumprido'})
 const b=l.bonus
 lista.push({...zero(),a:b.a,b:b.b,h:b.h,p:b.p,r:b.r,de:'regente',nome:regentes[l.reg].poder})
 lista.push({...zero(),b:l.guarda0,de:'guarda',nome:'Escudo guardado'})
 return lista.filter(soma)
}

// Cada ato traz em vida o total dos dois lados depois dele, ainda sem o limite de 20.
export function roteiro(e){
 const L=e.lados,v=[L[0].hp0,L[1].hp0],atos=[]
 const ato=(tipo,dados)=>atos.push({tipo,...dados,vida:[...v]})
 ato('revelar')
 const somas=L.map(parcelas)
 if(somas.some(s=>s.length))ato('efeitos',{parcelas:somas})

 const curas=L.map((l,i)=>({bruta:l.ef.h+L[1-i].ef.gift,cura:l.res.heal}))
 if(curas.some(c=>c.bruta)){
  curas.forEach((c,i)=>{v[i]+=c.cura})
  ato('cura',{lados:curas})
 }
 for(const i of [0,1]){
  const l=L[i],o=L[1-i]
  if(!l.res.attack)continue
  // A penetração tira primeiro do escudo. O que sobra bloqueia, e a parte refletora devolve.
  const escudo=o.ef.b,fura=Math.min(l.ef.p,escudo),bloqueio=o.res.block,reflexo=o.res.reflected
  const passou=l.res.attack-bloqueio
  v[1-i]-=passou;v[i]-=reflexo
  ato('ataque',{de:i,ataque:l.res.attack,escudo,fura,bloqueio,passou,reflexo,sobra:escudo-fura-bloqueio})
 }
 const custos=L.map(l=>l.res.loss)
 if(custos.some(Boolean)){
  custos.forEach((c,i)=>{v[i]-=c})
  ato('custo',{lados:custos})
 }
 const perda=L[0].res.fatigue
 if(perda){
  v[0]-=perda;v[1]-=perda
  ato('eclipse',{perda})
 }
 if(L[0].ef.t||L[1].ef.t){
  const t=L[0].res.transfer
  v[0]+=t;v[1]-=t
  ato('calice',{para:t>0?0:t<0?1:-1,n:Math.abs(t)})
 }
 v[0]=Math.min(20,v[0]);v[1]=Math.min(20,v[1])
 L.forEach((l,i)=>{
  if(!l.despertar)return
  v[i]=1
  ato('despertar',{lado:i})
 })
 const guardas=L.map(l=>l.res.guard)
 if(guardas.some(Boolean))ato('guarda',{lados:guardas})
 if(e.novaExtra){
  v[0]=v[1]=1
  ato('extra')
 }
 ato(e.fim?'fim':'fecho')
 return atos
}

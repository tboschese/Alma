import {regentes,menores} from './cartas.js'
import {base,CUMPRIDO,GUARDA_BAIXA,DESPERTAR} from './motor.js'
// Roteiro da rodada: põe a entrada de duelo.js na ordem em que a tela conta o que houve.
// Sem DOM, para servir à tela e aos testes. O motor calcula tudo de uma vez. Aqui a conta vira
// atos que somam o mesmo resultado, sempre na mesma ordem: poder do Regente, cartas, cura, golpes
// e custos. A cura (já limitada a 20) vem antes das perdas, e o Cálice fica por último, porque o
// limite de 20 só volta a valer no fim. Ninguém ataca primeiro: os golpes dos dois lados são um ato só.
const zero=()=>({a:0,p:0,b:0,r:0,h:0,gift:0,d:0,t:0})
const chaves=Object.keys(zero())
const soma=p=>chaves.some(k=>p[k])

// O que cada fonte somou para um lado: cartas, Presságio cumprido, guarda baixa do rival, poder do Regente
// e escudo guardado. o é o outro lado: se ele preparou um Presságio nesta rodada, está de guarda baixa.
export function parcelas(l,o){
 const m=l.jogada,lista=[]
 for(const id of [m.fore,m.now]){
  const v=l.partes.find(p=>p.id===id)
  if(v)lista.push({...zero(),...v,de:'carta'})
 }
 if(m.fore>=0)lista.push({...zero(),...CUMPRIDO,de:'pressagio',id:m.fore,nome:'Presságio cumprido'})
 // A guarda baixa do rival soma ao golpe: a ficha sai da última carta deste lado que ataca.
 const golpe=lista.findLast(p=>p.a)
 if(o&&o.jogada.set>=0&&golpe)lista.push({...zero(),a:GUARDA_BAIXA,de:'guardaBaixa',id:golpe.id,nome:'Guarda baixa'})
 const b=l.bonus
 lista.push({...zero(),a:b.a,b:b.b,h:b.h,p:b.p,r:b.r,de:'regente',nome:regentes[l.reg].poder})
 lista.push({...zero(),b:l.guarda0,de:'guarda',nome:'Escudo guardado'})
 return lista.filter(soma)
}
// O que vem do Regente abre a conta. O escudo que o Imperador guardou entra junto: veio do poder dele.
const doRegente=p=>p.de==='regente'||p.de==='guarda'

// A condição como está impressa na carta: o começo da frase que diz quando ela vale mais.
export const condicao=texto=>texto.split('. ').map(f=>f.match(/^(?:(?:Se|Com|Como|Contra|Em) [^,]+|Sozinha(?=,))/)).find(Boolean)?.[0]||''
// Memória das Águas e Espelho de Bronze valem como outra carta: a frase diz qual.
const comoOutra=p=>(menores[p.id].eco?'Repete ':'Copia ')+menores[p.como].nome
// Em rodada par ou ímpar: a frase que vale é a da rodada em curso.
const daRodada=(texto,r)=>texto.split('. ').map(f=>f.match(/^Em rodada (par|ímpar)/)).find(m=>m&&(m[1]==='par')===(r%2===0))?.[0]
// As cartas que a situação da rodada deixou acima do que fazem sozinhas, e em quê.
export function condicoes(l,r=1){
 return l.partes.flatMap(p=>{
  const b=base(p.id),ganho={},texto=menores[p.id].texto
  for(const k of chaves)if((p[k]||0)>(b[k]||0))ganho[k]=(p[k]||0)-(b[k]||0)
  if(p.como!=null)return [{id:p.id,ganho,frase:comoOutra(p)}]
  return Object.keys(ganho).length?[{id:p.id,ganho,frase:daRodada(texto,r)||condicao(texto)}]:[]
 })
}

// Cada ato traz em vida o total dos dois lados depois dele, ainda sem o limite de 20.
export function roteiro(e){
 const L=e.lados,v=[L[0].hp0,L[1].hp0],atos=[]
 const ato=(tipo,dados)=>atos.push({tipo,...dados,vida:[...v]})
 // As condições leem o começo da rodada. Já estão decididas quando as cartas viram.
 ato('revelar',{condicoes:L.map(l=>condicoes(l,e.r)),adiados:L.map(l=>l.adiado??-1)})
 const somas=L.map((l,i)=>parcelas(l,L[1-i]))
 const poderes=somas.map(s=>s.filter(doRegente)),cartas=somas.map(s=>s.filter(p=>!doRegente(p)))
 if(poderes.some(s=>s.length))ato('regente',{parcelas:poderes})
 if(cartas.some(s=>s.length))ato('efeitos',{parcelas:cartas})

 const curas=L.map((l,i)=>({bruta:l.ef.h+L[1-i].ef.gift,cura:l.res.heal}))
 if(curas.some(c=>c.bruta)){
  curas.forEach((c,i)=>{v[i]+=c.cura})
  ato('cura',{lados:curas})
 }
 const golpes=[]
 for(const i of [0,1]){
  const l=L[i],o=L[1-i]
  if(!l.res.attack)continue
  // A penetração tira primeiro do escudo. O que sobra bloqueia, e a parte refletora devolve.
  const escudo=o.ef.b,fura=Math.min(l.ef.p,escudo),bloqueio=o.res.block,reflexo=o.res.reflected
  // poupado: o que O Enforcado deixou de sofrer por estar preparando um Presságio.
  const poupado=o.res.poupado||0,passou=l.res.attack-bloqueio-poupado
  v[1-i]-=passou;v[i]-=reflexo
  golpes.push({de:i,ataque:l.res.attack,escudo,fura,bloqueio,passou,poupado,reflexo,sobra:escudo-fura-bloqueio})
 }
 // Os dois golpes partem juntos e as duas vidas caem juntas.
 if(golpes.length)ato('golpes',{golpes})
 const custos=L.map(l=>l.res.loss)
 if(custos.some(Boolean)){
  custos.forEach((c,i)=>{v[i]-=c})
  ato('custo',{lados:custos})
 }
 if(L[0].ef.t||L[1].ef.t){
  const t=L[0].res.transfer
  v[0]+=t;v[1]-=t
  ato('calice',{para:t>0?0:t<0?1:-1,n:Math.abs(t)})
 }
 v[0]=Math.min(20,v[0]);v[1]=Math.min(20,v[1])
 // O Eclipse fecha a conta das cartas. Ele só cai se elas não derrubaram ninguém.
 const perda=L[0].res.fatigue
 if(perda){
  v[0]-=perda;v[1]-=perda
  ato('eclipse',{perda})
 }
 L.forEach((l,i)=>{
  if(!l.despertar)return
  v[i]=DESPERTAR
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

import {jogador,baralho,aplicar,resolver,desfecho,assentar} from '../web/motor.js'
import {escolher,planos as modos} from '../web/bot.js'
import {regentes,menores} from '../web/cartas.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const eclipse=process.argv.includes('--eclipse')
const dir=eclipse?'resultados/eclipse/':'resultados/'
const SEED=Number(process.env.SEED||29122026)>>>0
let seed=SEED,choiceSeed=SEED^953
function randomMove(n){choiceSeed=(Math.imul(choiceSeed,1664525)+1013904223)>>>0;return Math.floor(choiceSeed/4294967296*n)}
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=rand(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const range=n=>Array.from({length:n},(_,i)=>i)
const builds={'Misto':[4,4,4,4],'Pressão':[5,3,3,5],'Sustento':[3,5,5,3],'Livre':null}
// Livre repete o sorteio até ter pelo menos 3 cartas de cada naipe, como a regra de montagem pede.
const valido=ids=>range(4).every(n=>ids.filter(k=>Math.floor(k/14)===n).length>=3)
function sample(name){
 const v=builds[name]
 if(v)return shuffle(v.flatMap((n,i)=>shuffle(range(14)).slice(0,n).map(k=>k+i*14)))
 for(;;){const ids=shuffle(range(56)).slice(0,16);if(valido(ids))return ids}
}
const stat=name=>({name,n:0,pts:0,draw:0,turn:0,prep:0,dec:0,death:0})
const generals=regentes.map(k=>stat(k.nome)),modes=modos.map(stat),decks=Object.keys(builds).map(stat)
const reps=menores.map(k=>({...stat(k.nome),res:0,swap:0})),total=stat('total'),hist={},runs=[],sets={},turns=[]
const example=[]
// Ritmo do duelo: trocas de liderança, vitórias de quem esteve 5 ou mais de vida atrás e finais apertados.
const ritmo={viradas:0,reviravoltas:0,apertados:0}
// O agente mora em web/bot.js e também serve de rival na partida.
const escolha=(a,b,hand,p,round,extra)=>escolher(a,b,hand,p,round,extra,eclipse,randomMove)
function roundStats(k,res,t,prep,dec,end){k.n++;k.pts+=(1+res)/2;k.draw+=Number(!res);k.turn+=t;k.prep+=prep;k.dec+=dec;k.death+=Number(end==='estoque')}
function verify(d,x){
 const list=d.stock.concat(d.hand,d.past,x.omen<0?[]:[x.omen])
 if(list.length!==16||new Set(list).size!==16)throw Error('Carta repetida ou perdida')
}
function jogo(group,u,v,ids,jds,p,q,b1,b2){
 let a=jogador(u),b=jogador(v),extra=false,na=0,nb=0,ca=0,cb=0,sw=0
 let lider=0,viradas=0,antes=0
 const atras=[0,0]
 const d=baralho(ids),e=baralho(jds),rastro=[]
 const trace=example.length===0
 for(let r=1;r<=17;r++){
  for(const f of [d,e])if(f.stock.length)f.hand.push(f.stock.shift())
  const m=escolha(a,b,d.hand,p,r,extra),n=escolha(b,a,e.hand,q,r,extra)
  if(m.set>=0)na++;if(n.set>=0)nb++;if(m.now>=0||m.set>=0)ca++;if(n.now>=0||n.set>=0)cb++
  aplicar(a,d,m,extra);aplicar(b,e,n,extra)
  sw+=Number(m.swap)+Number(n.swap)
  antes=Math.abs(a.hp-b.hp)
  const [x,y]=resolver(a,b,m,n,r,eclipse)
  // O Presságio adiado pela Emboscada sai do Passado e volta à espera.
  assentar(d,m,x);assentar(e,n,y)
  verify(d,x);verify(e,y)
  const dif=x.hp-y.hp,sinal=Math.sign(dif)
  if(sinal&&lider&&sinal!==lider)viradas++
  if(sinal)lider=sinal
  atras[0]=Math.max(atras[0],-dif);atras[1]=Math.max(atras[1],dif)
  for(const k of [m,n]){
   if(k.now>=0)reps[k.now].res++
   if(k.fore>=0)reps[k.fore].res++
   if(k.set>=0)reps[k.set].prep++
   if(k.swap)reps[k.fore].swap++
  }
  if(trace)rastro.push({rodada:r,a:m,b:n,final:[x,y]})
  const da=!!(d.stock.length+d.hand.length),db=!!(e.stock.length+e.hand.length)
  let res=desfecho(x,y,extra,da,db)
  if(res==='extra'){extra=true;x.hp=y.hp=1}
  else if(res!==null){
   const end=extra?'extra':x.hp>0&&y.hp>0?'estoque':x.hp<=0&&y.hp<=0?'dupla':'queda'
   if(trace)example.push({u,v,ids,jds,p,q,rastro,res,end})
   const z=group==='regentes'?generals:group==='planos'?modes:decks
   roundStats(z[group==='regentes'?u:group==='planos'?p:b1],res,r,na,ca,end)
   roundStats(z[group==='regentes'?v:group==='planos'?q:b2],-res,r,nb,cb,end)
   roundStats(total,res,r,na+nb,ca+cb,end)
   sets[group]??=stat(group);roundStats(sets[group],res,r,na+nb,ca+cb,end)
   hist[end]=(hist[end]||0)+1;turns.push(r)
   ritmo.viradas+=viradas;ritmo.reviravoltas+=Number(res!==0&&atras[res>0?0:1]>=5);ritmo.apertados+=Number(antes<=3)
   for(const list of [ids,jds])for(const i of list)reps[i].n++
   runs.push([group,u,v,p,q,b1,b2,r,res,end,na,nb,sw,viradas].join(';'))
   return
  }
  a=x;b=y
 }
 throw Error('Duelo não encerrou')
}
const types=Object.keys(builds)
for(let u=0;u<22;u++)for(let v=u+1;v<22;v++)for(let k=0;k<48;k++){
 const idx=k%4,ids=sample(types[idx]),jds=sample(types[idx])
 jogo('regentes',u,v,ids,jds,1,1,idx,idx);jogo('regentes',v,u,ids,jds,1,1,idx,idx)
}
for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)for(let k=0;k<600;k++){
 const u=rand(22),v=rand(22),idx=k%4,dd=sample(types[idx]),ee=sample(types[idx])
 jogo('planos',u,v,dd,ee,a,b,idx,idx);jogo('planos',u,v,dd,ee,b,a,idx,idx)
 const x=sample(types[a]),y=sample(types[b])
 jogo('baralhos',u,v,x,y,1,1,a,b);jogo('baralhos',v,u,x,y,1,1,a,b)
}
assert.equal(total.n,36576)
assert(reps.every(k=>k.res>0))
turns.sort((a,b)=>a-b)
const statTable=z=>z.map(k=>[k.name,k.n,+(100*k.pts/k.n).toFixed(2),+(k.turn/k.n).toFixed(2),+(100*k.prep/k.dec).toFixed(2),k.draw,k.death])
const summary={eclipse,semente:SEED,duelos:total.n,media:+(total.turn/total.n).toFixed(2),p50:turns[Math.floor(turns.length*.5)],p95:turns[Math.floor(turns.length*.95)],max:turns.at(-1),fim:hist,empates:total.draw,ritmo:{...ritmo,viradas:+(ritmo.viradas/total.n).toFixed(2)},regentes:statTable(generals),planos:statTable(modes),baralhos:statTable(decks),grupos:sets}
console.log(summary)
writeFileSync(dir+'duelos.csv','grupo;regenteA;regenteB;planoA;planoB;baralhoA;baralhoB;rodadas;resultado;fim;preparoA;preparoB;trocas;viradas\n'+runs.join('\n')+'\n')
writeFileSync(dir+'amostra.json',JSON.stringify(example,null,2)+'\n')
writeFileSync(dir+'resumo.json',JSON.stringify(summary,null,2)+'\n')
writeFileSync(dir+'cartas.csv','carta;inclusoes;resolucoes;preparos;trocasRecebidas\n'+reps.map(k=>[k.name,k.n,k.res,k.prep,k.swap].join(';')).join('\n')+'\n')

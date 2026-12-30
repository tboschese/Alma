import test from 'node:test'
import assert from 'node:assert/strict'
import {novoDuelo,jogadas,jogar} from '../web/duelo.js'
import {composicoes,sortear,embaralhar} from '../web/baralhos.js'
import {menores} from '../web/cartas.js'
import {roteiro,parcelas,condicoes,condicao} from '../web/roteiro.js'
import {base} from '../web/motor.js'
// O roteiro é a conta que a tela mostra passo a passo. Ele precisa fechar com o motor em toda rodada.
let seed=20261230
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=n=>Math.floor(rand()*n)
const tipos=Object.keys(composicoes)
function duelos(n,cada){
 const vistos={}
 for(let k=0;k<n;k++){
  const comum=k%5===4
  const cartas=comum?{monte:embaralhar(menores.map(c=>c.id),rand)}:{ids:sortear(tipos[k%4],rand),jds:sortear(tipos[pick(4)],rand)}
  const s=novoDuelo({reg:k%22,rival:pick(22),...cartas,plano:k%4,eclipse:k%3!==1,sorteio:pick})
  while(!s.fim){
   const ops=jogadas(s),e=jogar(s,ops[pick(ops.length)])
   const atos=roteiro(e)
   for(const a of atos)vistos[a.tipo]=(vistos[a.tipo]||0)+1
   cada(e,atos)
  }
 }
 return vistos
}
test('as parcelas de cada lado somam o efeito que o motor calculou',()=>{
 duelos(700,e=>{
  for(const [i,l] of e.lados.entries()){
   const p=parcelas(l,e.lados[1-i])
   for(const k of ['a','p','b','r','h','gift','d','t'])assert.equal(p.reduce((n,x)=>n+x[k],0),l.ef[k],k)
   assert.ok(p.every(x=>['carta','pressagio','guardaBaixa','regente','guarda'].includes(x.de)))
   assert.equal(p.filter(x=>x.de==='carta').length,l.partes.length)
  }
 })
})
test('o roteiro abre na revelação, fecha a rodada e chega à mesma vida do motor',()=>{
 const vistos=duelos(1100,(e,atos)=>{
  assert.equal(atos[0].tipo,'revelar')
  assert.equal(atos.at(-1).tipo,e.fim?'fim':'fecho')
  const antesDaExtra=e.novaExtra?atos.at(-3):atos.at(-1)
  // Fora do ato do Cálice, a vida mostrada nunca passa de 20: a tela não precisa esconder nada no meio da conta.
  for(const a of atos)if(a.tipo!=='calice')assert.ok(a.vida[0]<=20&&a.vida[1]<=20,a.tipo)
  // O Eclipse fecha a conta das cartas e só entra em cena se elas deixaram os dois de pé.
  const ecl=atos.findIndex(a=>a.tipo==='eclipse')
  assert.equal(ecl>=0,e.lados[0].res.fatigue>0)
  assert.equal(e.lados[0].res.fatigue,e.lados[1].res.fatigue)
  if(ecl>=0){
   assert.ok(atos[ecl-1].vida.every(v=>v>0),'Eclipse sobre quem já tinha caído')
   assert.ok(atos.slice(ecl+1).every(a=>!['cura','golpes','custo','calice'].includes(a.tipo)))
  }
  e.lados.forEach((l,i)=>{
   assert.equal(Math.min(20,antesDaExtra.vida[i]),l.hp1)
   assert.equal(atos.at(-1).vida[i],e.novaExtra?1:l.hp1)
  })
  if(e.novaExtra)assert.equal(atos.at(-2).tipo,'extra')
 })
 // A amostra precisa passar por todos os atos, senão o teste não prova nada sobre eles.
 for(const tipo of ['revelar','regente','efeitos','cura','golpes','custo','eclipse','calice','despertar','guarda','extra','fecho','fim'])assert.ok(vistos[tipo]>0,tipo)
})
test('os golpes dos dois lados são um ato só, com escudo, bloqueio e reflexo coerentes com o dano do motor',()=>{
 let juntos=0
 duelos(700,(e,atos)=>{
  const cenas=atos.filter(a=>a.tipo==='golpes')
  assert.ok(cenas.length<=1)
  const golpes=cenas[0]?.golpes||[]
  assert.deepEqual(golpes.map(g=>g.de),[0,1].filter(i=>e.lados[i].res.attack))
  if(golpes.length===2)juntos++
  for(const g of golpes){
   const l=e.lados[g.de],o=e.lados[1-g.de]
   assert.ok(g.fura>=0&&g.fura<=g.escudo&&g.bloqueio>=0&&g.bloqueio<=g.ataque&&g.passou>=0&&g.sobra>=0)
   assert.ok(g.reflexo<=g.bloqueio)
   assert.equal(g.escudo-g.fura-g.bloqueio,g.sobra)
   assert.equal(g.passou,o.res.damage-l.res.reflected)
  }
  // O dano de cada lado é o que passou pelo próprio escudo mais o que voltou do escudo rival.
  e.lados.forEach((l,i)=>{
   const sofrido=golpes.reduce((n,g)=>n+(g.de===i?g.reflexo:g.passou),0)
   assert.equal(sofrido,l.res.damage)
   // A vida depois dos golpes é a de antes menos esse dano: nenhum dos dois cai antes do outro.
   if(cenas[0])assert.equal(cenas[0].vida[i],atos[atos.indexOf(cenas[0])-1].vida[i]-sofrido)
  })
 })
 assert.ok(juntos>0)
})
test('a conta segue sempre a mesma ordem: Regente, cartas, cura, golpes, custos, Cálice e, por último, o Eclipse',()=>{
 const ordem=['revelar','regente','efeitos','cura','golpes','custo','calice','eclipse','despertar','guarda','extra']
 duelos(700,(e,atos)=>{
  const meio=atos.slice(0,-1).map(a=>ordem.indexOf(a.tipo))
  // Só o Despertar pode se repetir: um ato para cada lado, quando os dois caem e voltam na mesma rodada.
  const dois=k=>atos[k].tipo==='despertar'&&atos[k-1].tipo==='despertar'&&atos[k].lado!==atos[k-1].lado
  assert.ok(meio.every((n,k)=>n>=0&&(k===0||n>meio[k-1]||dois(k))),atos.map(a=>a.tipo).join(' '))
  // O ato do Regente e o das cartas repartem as parcelas sem perder nem repetir nenhuma.
  const de=tipo=>atos.find(a=>a.tipo===tipo)?.parcelas||[[],[]]
  e.lados.forEach((l,i)=>{
   const todas=parcelas(l,e.lados[1-i])
   assert.ok(de('regente')[i].every(p=>p.de==='regente'||p.de==='guarda'))
   assert.ok(de('efeitos')[i].every(p=>p.de==='carta'||p.de==='pressagio'||p.de==='guardaBaixa'))
   assert.equal(de('regente')[i].length+de('efeitos')[i].length,todas.length)
  })
  // O poder do Regente não mexe na vida: ela só muda da cura em diante.
  const r=atos.find(a=>a.tipo==='regente')
  if(r)assert.deepEqual(r.vida,atos[0].vida)
 })
})
test('a condição acesa na revelação é a da carta e explica tudo o que ela somou a mais',()=>{
 // Toda carta com condição traz a frase dela no texto impresso.
 for(const c of menores){
  const frase=condicao(c.texto)
  assert.equal(/(?:^|\. )(?:(?:Se|Com|Como|Contra|Em) |Sozinha,)/.test(c.texto),!!frase,c.nome)
 }
 let acesas=0,outras=0
 duelos(700,(e,atos)=>{
  e.lados.forEach((l,i)=>{
   const lista=atos[0].condicoes[i]
   assert.deepEqual(lista,condicoes(l,e.r))
   for(const p of l.partes){
    const b=base(p.id),c=lista.find(x=>x.id===p.id)
    const mais=['a','p','b','r','h','gift','d','t'].filter(k=>(p[k]||0)!==(b[k]||0))
    // Nenhuma condição tira nada: ou a carta faz o de sempre, ou faz mais. As exceções trocam de face com a rodada:
    // a Moeda de Duas Faces é escudo na ímpar e golpe na par, a Maré Lunar é golpe na ímpar e cura na par.
    if(p.id===29||p.id===21){
     const par=e.r%2===0
     assert.ok(p.id===29?(par?p.a===4&&!p.b:p.b===6&&!p.a):(par?p.h===5&&!p.a:p.a===3&&!p.h),menores[p.id].nome)
     assert.equal(c?.frase,par?'Em rodada par':undefined,menores[p.id].nome)
     continue
    }
    // Memória das Águas e Espelho de Bronze valem como outra carta: a frase diz qual, e o ganho é o que veio a mais.
    if(p.como!=null){
     outras++
     assert.equal(c.frase,(p.id===19?'Repete ':'Copia ')+menores[p.como].nome)
     assert.ok([19,36].includes(p.id)&&p.como!==p.id)
     for(const k of Object.keys(c.ganho))assert.equal(c.ganho[k],(p[k]||0)-(b[k]||0))
     continue
    }
    assert.ok(mais.every(k=>(p[k]||0)>(b[k]||0)),menores[p.id].nome)
    assert.equal(!!c,mais.length>0,menores[p.id].nome)
    if(!c)continue
    acesas++
    assert.ok(c.frase,menores[p.id].nome)
    assert.deepEqual(Object.keys(c.ganho).sort(),mais.sort())
    for(const k of mais)assert.equal(c.ganho[k],(p[k]||0)-(b[k]||0))
   }
  })
 })
 assert.ok(acesas>100)
 assert.ok(outras>20)
})
test('o Presságio adiado não entra na conta da rodada, fica à espera e a revelação diz qual foi',()=>{
 let adiados=0,poupados=0
 duelos(1500,(e,atos)=>{
  e.lados.forEach((l,i)=>{
   const o=e.lados[1-i]
   assert.equal(atos[0].adiados[i],l.adiado)
   if(l.adiado<0){assert.deepEqual(l.jogada,l.pedida);return}
   adiados++
   // A jogada pedida trazia o Presságio. A que valeu, não: ele não soma nada, nem o Presságio cumprido.
   assert.equal(l.pedida.fore,l.adiado)
   assert.equal(l.jogada.fore,-1)
   assert.ok(!l.partes.some(p=>p.id===l.adiado))
   assert.ok(!parcelas(l,o).some(p=>p.de==='pressagio'))
   // Quem adiou jogou a Emboscada no Presente, ou a Memória das Águas que a repete.
   const feita=o.partes.find(p=>p.id===o.jogada.now)
   assert.equal(feita.como??feita.id,6)
   // O Presságio segue sendo o do lado.
   assert.equal(l.res.omen,l.adiado)
  })
  const g=atos.find(a=>a.tipo==='golpes')
  for(const x of g?.golpes||[]){
   assert.equal(x.passou,x.ataque-x.bloqueio-x.poupado)
   if(x.poupado){poupados++;assert.equal(e.lados[1-x.de].reg,12);assert.equal(x.passou,8)}
  }
 })
 assert.ok(adiados>10,'adiados '+adiados)
 assert.ok(poupados>3,'poupados '+poupados)
})
test('a encenação não redeclara dentro de uma função um nome do módulo',async()=>{
 // A encenação só roda no navegador. Um const local com o nome de uma função do módulo derruba a cena inteira
 // quando a função é usada antes dele, e nenhum outro teste daqui veria.
 const {readFileSync}=await import('node:fs')
 const linhas=readFileSync(new URL('../web/coreografia.js',import.meta.url),'utf8').split('\n')
 const nomes=d=>[...d.matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*=/g)].map(m=>m[1])
 const topo=new Set(linhas.flatMap(l=>{
  const f=l.match(/^(?:export )?(?:async )?function\*? ([A-Za-z_$][\w$]*)/),c=l.match(/^(?:export )?(?:const|let) (.+)/)
  return f?[f[1]]:c?nomes(c[1]):[]
 }))
 assert.ok(topo.has('espera')&&topo.size>10)
 const sombras=linhas.flatMap((l,i)=>/^\s/.test(l)?[...l.matchAll(/\b(?:const|let|var) ([A-Za-z_$][\w$]*)\s*=/g)].filter(m=>topo.has(m[1])).map(m=>i+1+': '+m[1]):[])
 assert.deepEqual(sombras,[])
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {novoDuelo,jogadas,jogar,aceitarDestino} from '../web/duelo.js'
import {criarDiario,antesDaJogada,FORMATO} from '../web/diario.js'
import {validar,gravar,ler,montar,versao} from '../diario-partidas.js'
import {resumir,texto} from '../partidas.js'
import {iniciais} from '../web/baralhos.js'
import {regentes} from '../web/cartas.js'

function semente(s){return()=>{s=Math.imul(s^s>>>15,2246822507)+0x9e3779b9|0;return((s^s>>>13)>>>0)/2**32}}
const embaralhar=(v,rand)=>{const a=[...v];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// Um duelo inteiro contra o agente, com escolhas ao acaso, passando pelo coletor como a mesa faz.
// parar: 'destino' entrega na rodada 3, 'saiu' larga o duelo na rodada 3.
function jogarDuelo(n,parar){
 const rand=semente(n),eventos=[]
 let agora=1_800_000_000_000+n*3_600_000
 const diario=criarDiario({enviar:e=>eventos.push(e),relogio:()=>agora,novoId:()=>'duelo-teste-'+String(n).padStart(4,'0')})
 const comum=n%3===2
 // No modo do livro, cada lado joga com o Regente e o baralho pronto dele. O rival vem sete Regentes adiante.
 const eu=n%22,ele=(n+7)%22
 const cartas=comum?{monte:embaralhar(Array.from({length:56},(_,k)=>k),rand)}:{ids:embaralhar([...iniciais[eu][2]],rand),jds:embaralhar([...iniciais[ele][2]],rand)}
 const cfg={modo:comum?'comum':'livro',meu:comum?'m:comum':'l:'+eu,deles:comum?'c:Misto':'l:'+ele,mao:5}
 const s=novoDuelo({reg:comum?n%22:eu,rival:comum?(n+1)%22:ele,...cartas,plano:4,ruido:.6,eclipse:true,sorteio:k=>Math.floor(rand()*k)})
 diario.inicio(cfg,s,cartas,{cenario:'vale',revanche:false})
 while(!s.fim){
  if(parar&&s.r===3){
   if(parar==='destino'){aceitarDestino(s);diario.fim(s)}
   else diario.saiu('nova partida',s)
   break
  }
  diario.fase('abertura')
  agora+=1500
  diario.escolha()
  const ops=jogadas(s),m=ops[Math.floor(rand()*ops.length)]
  diario.abriu(s.d.hand[0])
  agora+=4000+Math.floor(rand()*6000)
  diario.armou()
  diario.fechou(rand()<.5)
  const antes=antesDaJogada(s),entrada=jogar(s,m)
  diario.rodada(antes,entrada)
  if(rand()<.3)diario.pulou()
  agora+=5000
  diario.saldo(s)
 }
 return {s,eventos,cartas}
}

test('o diário registra o duelo inteiro: início, uma linha por rodada e o fim',()=>{
 for(let n=0;n<12;n++){
  const {s,eventos,cartas}=jogarDuelo(n)
  const [inicio]=eventos,fim=eventos.at(-1),rodadas=eventos.filter(e=>e.t==='rodada')
  assert.equal(inicio.t,'inicio')
  assert.equal(inicio.formato,FORMATO)
  assert.deepEqual(inicio.cartas,cartas)
  assert.deepEqual(eventos.map(e=>e.n),eventos.map((_,i)=>i))
  assert.ok(eventos.every(e=>e.id===inicio.id&&!Number.isNaN(Date.parse(e.quando))))
  assert.equal(rodadas.length,s.log.length)
  rodadas.forEach((r,i)=>{
   const [a,b]=s.log[i].lados
   assert.equal(r.r,s.log[i].r)
   assert.deepEqual([r.eu.hp0,r.eu.hp1,r.ele.hp0,r.ele.hp1],[a.hp0,a.hp1,b.hp0,b.hp1])
   assert.equal(r.eu.jogada.now,a.jogada.now)
   assert.equal(r.eu.damage,a.res.damage)
   assert.ok(r.pensou>=4000&&r.pensou<10000,'tempo de escolha')
   assert.ok(r.ms.escolha<=r.ms.fechou&&r.ms.fechou<=r.ms.revelou&&r.ms.revelou<=r.ms.saldo)
   // A carta jogada ou preparada estava na mão registrada.
   const id=r.eu.jogada.swap?r.eu.jogada.fore:r.eu.jogada.set>=0?r.eu.jogada.set:r.eu.jogada.now
   if(id>=0)assert.ok(r.mao.includes(id))
  })
  assert.equal(fim.t,'fim')
  assert.deepEqual([fim.res,fim.tipo,fim.rodadas],[s.fim.res,s.fim.tipo,s.fim.rodadas])
  assert.deepEqual(fim.hp,s.fim.hp)
  assert.ok(fim.durou>0)
 }
})

test('com o que o diário guarda dá para repetir o duelo, rodada por rodada',()=>{
 let adiados=0
 for(let n=0;n<60;n++){
  const {eventos}=jogarDuelo(n)
  const [d]=montar(eventos),i=d.inicio
  const s=novoDuelo({reg:i.reg,rival:i.rival,...i.cartas,plano:i.plano,ruido:i.ruido,eclipse:i.eclipse,mao:i.mao})
  for(const r of d.rodadas){
   assert.deepEqual(s.d.hand,r.mao)
   s.rival=r.ele.jogada
   const e=jogar(s,r.eu.jogada)
   assert.deepEqual([e.lados[0].hp1,e.lados[1].hp1],[r.eu.hp1,r.ele.hp1])
   // O Presságio adiado pela Emboscada fica anotado, e a jogada guardada é a que foi pedida.
   for(const [l,x] of [[e.lados[0],r.eu],[e.lados[1],r.ele]]){
    assert.equal(x.adiado??-1,l.adiado)
    if(l.adiado>=0){adiados++;assert.equal(x.jogada.fore,l.adiado)}
   }
  }
  assert.deepEqual(s.fim.hp,d.fim.hp)
 }
 assert.ok(adiados>0,'nenhum Presságio adiado nos duelos de teste')
})

test('entrega, saída pelo meio e evento repetido',()=>{
 const entregue=jogarDuelo(20,'destino'),largado=jogarDuelo(21,'saiu'),inteiro=jogarDuelo(22)
 assert.equal(entregue.eventos.at(-1).tipo,'destino')
 assert.equal(largado.eventos.at(-1).t,'saiu')
 assert.equal(largado.eventos.at(-1).r,3)
 // A fila reenvia eventos quando o servidor não respondeu: a leitura conta cada um uma vez, em qualquer ordem.
 const todos=[...inteiro.eventos,...entregue.eventos,...largado.eventos,...inteiro.eventos.slice(2,5)].reverse()
 const duelos=montar(todos)
 assert.equal(duelos.length,3)
 assert.deepEqual(duelos.map(d=>d.estado).sort(),['fim','fim','saiu'])
 const d=duelos.find(d=>d.id===inteiro.eventos[0].id)
 assert.equal(d.rodadas.length,inteiro.s.log.length)
 assert.deepEqual(d.rodadas.map(r=>r.r),inteiro.s.log.map(e=>e.r))
 // Sem início não há duelo. Saída seguida de mais rodadas (a página voltou do histórico) não é duelo largado.
 assert.equal(montar(inteiro.eventos.slice(1)).length,0)
 const voltou=[...largado.eventos.slice(0,-1),{...largado.eventos.at(-1),motivo:'pagina'},{...inteiro.eventos[1],id:largado.eventos[0].id,n:99}]
 assert.equal(montar(voltou)[0].estado,'aberto')
 // O coletor não registra nada antes do início nem depois do fim.
 const soltos=[]
 const vazio=criarDiario({enviar:e=>soltos.push(e)})
 vazio.escolha();vazio.abriu(3);vazio.usou('Baralho');vazio.saiu('pagina',null)
 assert.equal(soltos.length,0)
})

test('o resumo fecha as contas e o relatório sai em texto',()=>{
 const eventos=[]
 for(let n=0;n<30;n++)eventos.push(...jogarDuelo(n,n===7?'destino':n===11?'saiu':null).eventos)
 const duelos=montar(eventos),r=resumir(duelos),g=r.geral
 assert.equal(g.duelos,30)
 assert.equal(g.terminados,29)
 assert.equal(g.largados,1)
 assert.equal(g.entregues,1)
 assert.equal(g.vitorias+g.derrotas+g.empates,g.terminados)
 assert.equal(r.dec.rodadas,duelos.reduce((t,d)=>t+d.rodadas.length,0))
 assert.ok(r.dec.preparou>0&&r.dec.preparou<=r.dec.podia&&r.dec.podia<=r.dec.rodadas)
 assert.ok(r.dec.preparouComAviso<=r.dec.comAviso&&r.dec.comAviso<=r.dec.podia)
 for(const mapa of [r.porModo,r.porNivel,r.porRegente,r.porRival,r.porMao])assert.equal([...mapa.values()].reduce((t,p)=>t+p.n,0),30)
 // Cada rodada com carta escolhida conta uma escolha: agora ou preparada.
 const escolhas=duelos.flatMap(d=>d.rodadas).filter(x=>x.eu.jogada.now>=0||x.eu.jogada.set>=0).length
 assert.equal(r.cartas.reduce((t,k)=>t+k.agora+k.preparada,0),escolhas)
 assert.ok(r.cartas.every(k=>k.agora+k.preparada<=k.naMao&&k.vitorias<=k.duelos))
 assert.ok(r.uso['pulou:revelacao']>0)
 const saida=texto(r)
 for(const parte of ['RESULTADO','POR MODO','DECISÕES','GOLPES','CARTAS','Preparou Presságio em '+r.dec.preparou+' das '+r.dec.podia])assert.ok(saida.includes(parte),parte)
 assert.ok(!/undefined|NaN|null/.test(saida),saida)
 assert.ok(texto(resumir([])).includes('Nenhum duelo registrado'))
})

test('o servidor só guarda eventos bem formados, e a leitura devolve o que foi gravado',async()=>{
 const {eventos}=jogarDuelo(3)
 assert.equal(validar(eventos.slice(0,40)).length,Math.min(40,eventos.length))
 assert.equal(validar(eventos[0]).length,1)
 for(const ruim of [[],null,'texto',[{...eventos[0],id:'x'}],[{...eventos[0],t:'outro'}],[{...eventos[0],n:-1}],[{...eventos[0],quando:5}],
  [{...eventos[0],peso:'x'.repeat(7000)}],Array.from({length:61},()=>eventos[0])])assert.throws(()=>validar(ruim),e=>e.status===400)
 const dir=await mkdtemp(join(tmpdir(),'alma-diario-')),em=pathToFileURL(dir+'/')
 try{
  assert.deepEqual(await ler(em),[])
  await gravar(eventos.slice(0,2),{em})
  await gravar(eventos.slice(2),{em})
  const lidos=await ler(em)
  assert.equal(lidos.length,eventos.length)
  // O início sai carimbado com a versão das regras em uso; os outros eventos ficam como chegaram.
  assert.match(lidos[0].versao.regras,/^[0-9a-f]{10}$/)
  assert.deepEqual(lidos[0].versao,await versao())
  assert.deepEqual(lidos.slice(1),eventos.slice(1))
  assert.equal(montar(lidos)[0].estado,'fim')
 }finally{await rm(dir,{recursive:true,force:true})}
})

test('a rota do diário recusa pedido de outra página e grava o da própria',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'alma-diario-')),porta=4300+Math.floor(Math.random()*500)
 const subir=env=>new Promise((ok,falha)=>{
  const p=spawn(process.execPath,['servidor.js'],{cwd:fileURLToPath(new URL('..',import.meta.url)),env:{...process.env,PORT:String(porta),ALMA_DADOS:dir,...env},stdio:['ignore','pipe','inherit']})
  p.once('error',falha)
  p.stdout.once('data',()=>ok(p))
 })
 const parar=p=>new Promise(ok=>{p.once('exit',ok);p.kill()})
 const mandar=(corpo,cabecalhos={})=>fetch('http://127.0.0.1:'+porta+'/diario/partidas',{method:'POST',headers:{'Content-Type':'application/json',...cabecalhos},body:JSON.stringify(corpo)})
 const {eventos}=jogarDuelo(4)
 let servidor=await subir({})
 try{
  assert.equal((await mandar(eventos,{Origin:'http://outro.exemplo'})).status,403)
  assert.equal((await mandar(eventos,{'Content-Type':'text/plain'})).status,403)
  assert.equal((await mandar([{id:'x'}])).status,400)
  assert.equal((await mandar(eventos,{Origin:'http://127.0.0.1:'+porta})).status,204)
  const linhas=(await readFile(join(dir,'partidas.jsonl'),'utf8')).trim().split('\n')
  assert.equal(linhas.length,eventos.length)
  assert.equal(JSON.parse(linhas[0]).t,'inicio')
  await parar(servidor)
  // Com o diário desligado no servidor, a página recebe 410 e para de mandar.
  servidor=await subir({ALMA_DIARIO:'nao'})
  assert.equal((await mandar(eventos)).status,410)
  assert.equal((await readFile(join(dir,'partidas.jsonl'),'utf8')).trim().split('\n').length,eventos.length)
 }finally{
  await parar(servidor)
  await rm(dir,{recursive:true,force:true})
 }
})

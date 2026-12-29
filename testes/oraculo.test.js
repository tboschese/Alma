import test from 'node:test'
import assert from 'node:assert/strict'
import {maiores,menoresLidos,tiragens,arcano,tirar} from '../web/leituras.js'
import {regentes,menores} from '../web/cartas.js'

// Gerador determinístico, para repetir as tiragens.
function semente(s){return()=>{s=Math.imul(s^s>>>15,2246822507)+0x9e3779b9|0;return((s^s>>>13)>>>0)/2**32}}

test('os 78 arcanos têm leitura própria, com três palavras-chave e texto',()=>{
 assert.equal(maiores.length,regentes.length)
 assert.equal(menoresLidos.length,menores.length)
 const textos=new Set()
 for(let n=0;n<78;n++){
  const c=arcano(n)
  assert.equal(c.chaves.split(', ').length,3,c.nome)
  assert.ok(c.texto.length>=40&&/[.!?]$/.test(c.texto),c.nome)
  textos.add(c.texto)
 }
 assert.equal(textos.size,78)
 assert.throws(()=>arcano(78))
})

test('a leitura não usa nomes nem termos do duelo',()=>{
 const combate=/\b(dano|escudo|pressági|regente|rodada|rival|pontos? de vida)/i
 for(let n=0;n<78;n++){
  const c=arcano(n)
  assert.ok(!combate.test(c.chaves+' '+c.texto),c.nome)
  if(!c.maior)assert.notEqual(c.nome,menores[c.id].nome)
 }
 assert.equal(arcano(0).nome,'O Louco')
 assert.equal(arcano(22+5).nome,'Seis de Espadas')
 assert.equal(arcano(22+5).arte,'m5')
 assert.equal(arcano(77).nome,'Rei de Paus')
})

test('cada tiragem entrega uma carta por posição, sem repetir',()=>{
 const rand=semente(29122026),vistos=new Set()
 for(let i=0;i<4000;i++){
  for(const tipo of Object.keys(tiragens)){
   const completo=i%2===1
   const t=tirar(tipo,{completo,sorteio:rand})
   assert.deepEqual(t.map(p=>p.posicao),tiragens[tipo].posicoes.map(p=>p[0]))
   assert.equal(new Set(t.map(p=>p.carta.n)).size,t.length)
   for(const p of t){
    assert.ok(completo||p.carta.maior)
    if(completo)vistos.add(p.carta.n)
   }
  }
 }
 assert.equal(vistos.size,78)
 assert.throws(()=>tirar('cruz'))
})

// Leitura conjunta com IA: o servidor monta o pedido e chama o Claude Code local. Aqui entra um imitador.
import {fileURLToPath} from 'node:url'
import {validar,pedido,ler,sistema,LIMITE_PERGUNTA} from '../oraculo-ia.js'
const falso=modo=>[process.execPath,fileURLToPath(new URL('./claude-falso.js',import.meta.url)),modo]

test('o pedido da leitura com IA só aceita três arcanos diferentes e uma pergunta curta',()=>{
 assert.deepEqual(validar({cartas:[13,8,3]}),{cartas:[13,8,3],pergunta:''})
 assert.equal(validar({cartas:[0,1,77],pergunta:'  devo <b>mudar</b>\n de   cidade? '}).pergunta,'devo b mudar /b de cidade?')
 for(const ruim of [null,{},{cartas:[1,2]},{cartas:[1,1,2]},{cartas:[1,2,78]},{cartas:[1,2,'3']},{cartas:[1,2,3.5]},{cartas:[1,2,3],pergunta:7},{cartas:[1,2,3],pergunta:'a'.repeat(LIMITE_PERGUNTA+1)}])
  assert.throws(()=>validar(ruim),e=>e.status===400,JSON.stringify(ruim))
})

test('a mensagem traz as três cartas na ordem das posições e isola a pergunta',()=>{
 const p=pedido({cartas:[13,22+5,3],pergunta:'devo mudar de cidade?'})
 assert.equal(p.system,sistema)
 const t=p.messages[0].content
 assert.match(t,/Passado: A Morte \(Arcano Maior XIII\)[^\n]*\nPresente: Seis de Espadas \(Arcano Menor\)[^\n]*\nFuturo: A Imperatriz \(Arcano Maior III\)/)
 assert.ok(t.endsWith('<pergunta>devo mudar de cidade?</pergunta>'))
 assert.ok(!t.includes('Lâmina da Vingança'))
 assert.match(pedido({cartas:[0,1,2],pergunta:''}).messages[0].content,/leitura geral\.$/)
})

test('a leitura repassa só o texto do Claude, que roda sem ferramentas e sem MCP',async()=>{
 const partes=[]
 await ler({cartas:[13,8,3],pergunta:'e agora?'},{comando:falso('ok'),aoTexto:t=>partes.push(t)})
 assert.equal(partes.length,3)
 assert.equal(partes[0],'Primeiro parágrafo.\n\n')
 const {args,entrada}=JSON.parse(partes[2])
 assert.equal(args[args.indexOf('--tools')+1],'')
 assert.ok(args.includes('-p')&&args.includes('--strict-mcp-config')&&args.includes('--no-session-persistence'))
 assert.equal(args[args.indexOf('--system-prompt')+1],sistema)
 assert.ok(entrada.includes('Passado: A Morte')&&entrada.endsWith('<pergunta>e agora?</pergunta>'))
 assert.ok(!args.join(' ').includes('e agora?'))
})

test('a leitura explica quando o Claude Code falta, falha, demora ou é cancelado',async()=>{
 const dados={cartas:[1,2,3],pergunta:''}
 await assert.rejects(ler(dados,{comando:['comando-que-nao-existe-alma']}),e=>e.status===503&&e.codigo==='claude')
 await assert.rejects(ler(dados,{comando:falso('erro')}),e=>e.status===502&&e.message.endsWith('Ele respondeu: Not logged in · Please run /login'))
 await assert.rejects(ler(dados,{comando:falso('lento'),espera:300}),e=>e.status===504)
 const ctrl=new AbortController()
 setTimeout(()=>ctrl.abort(),200)
 await assert.rejects(ler(dados,{comando:falso('lento'),sinal:ctrl.signal}),e=>e.status===499)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {cenarios,cenario,sortearCenario} from '../web/cenarios.js'
test('cada cenário tem nome, identificador único e a pintura gravada em web/',()=>{
 assert.equal(cenarios[0].id,'vale')
 assert.equal(new Set(cenarios.map(c=>c.id)).size,cenarios.length)
 assert.equal(new Set(cenarios.map(c=>c.nome)).size,cenarios.length)
 for(const c of cenarios){
  assert.match(c.id,/^[a-z]+$/)
  assert.ok(c.nome.length>=3&&c.nome.length<=28,c.nome)
  assert.ok(existsSync(new URL('../web/'+c.arquivo,import.meta.url)),'falta '+c.arquivo)
  assert.equal(cenario(c.id),c)
 }
 assert.equal(cenario('nenhum'),undefined)
})
test('o sorteio passa por todos os cenários e não repete o do duelo anterior',()=>{
 let s=7
 const dado=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
 const vistos=new Set()
 let anterior
 for(let k=0;k<300;k++){
  const c=sortearCenario(anterior,dado)
  assert.ok(cenarios.includes(c))
  if(cenarios.length>1)assert.notEqual(c.id,anterior)
  vistos.add(c.id)
  anterior=c.id
 }
 assert.equal(vistos.size,cenarios.length)
})
test('a tela de título sorteia o cenário e não fixa o vale no fundo',()=>{
 const ler=nome=>readFileSync(new URL('../web/'+nome,import.meta.url),'utf8')
 const pagina=ler('index.html'),estilo=ler('titulo.css'),codigo=ler('titulo.js')
 assert.match(pagina,/<script type="module" src="titulo\.js">/)
 // Sem JavaScript, a página ainda mostra o vale.
 assert.match(pagina,/<noscript><style>[^<]*--cenario:url\(vale\.png\)/)
 assert.ok(!/rel="preload" href="vale\.png"/.test(pagina))
 assert.match(estilo,/var\(--cenario,none\)/)
 assert.ok(!estilo.includes('url(vale.png)'))
 assert.match(codigo,/sortearCenario\(/)
 // Quem fixou um cenário em Opções do duelo vê o mesmo na tela de título.
 assert.match(codigo,/localStorage\.getItem\('alma-cenario'\)/)
})

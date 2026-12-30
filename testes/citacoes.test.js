import test from 'node:test'
import assert from 'node:assert/strict'
import {menores,regentes} from '../web/cartas.js'
import {citacoesMenores,citacoesRegentes} from '../web/citacoes.js'
// Toda carta aberta mostra uma frase. Ela precisa existir, caber na tela e não disputar com a regra.
test('cada uma das 78 cartas tem a sua frase',()=>{
 assert.equal(citacoesMenores.length,menores.length)
 assert.equal(citacoesRegentes.length,regentes.length)
 const todas=[...citacoesMenores,...citacoesRegentes]
 assert.equal(new Set(todas.map(c=>c[0])).size,78,'frase repetida')
 for(const [frase,voz] of todas){
  assert.ok(frase.length>=12&&frase.length<=64,'fora do tamanho: '+frase)
  assert.match(frase,/[.?!]$/,'sem pontuação final: '+frase)
  assert.doesNotMatch(frase,/\d/,'frase com número: '+frase)
  assert.doesNotMatch(frase,/["“”]/,'as aspas são da tela: '+frase)
  if(voz!==undefined)assert.match(voz,/^[a-zà-ú][a-zà-ú ]{5,29}$/,'voz fora do padrão: '+voz)
 }
 // Os Regentes falam por si: só os Menores podem trazer uma voz.
 assert.ok(citacoesRegentes.every(c=>c.length===1))
})

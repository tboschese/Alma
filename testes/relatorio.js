import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const str=f=>readFileSync('resultados/'+f,'utf8').trim()
const csv=f=>str(f+'.csv').split('\n').slice(1).map(r=>r.split(';'))
const a=JSON.parse(str('resumo.json')),b=JSON.parse(str('eclipse/resumo.json')),m=csv('mesa')
const games=csv('duelos'),other=csv('eclipse/duelos')
assert.equal(a.semente,b.semente)
assert.equal(games.length,a.duelos)
assert.equal(other.length,b.duelos)
assert(games.every((r,i)=>r.slice(0,7).join()===other[i].slice(0,7).join()))
const fmt=n=>n.toLocaleString('pt-BR'),pct=(n,d)=>fmt(+(100*n/d).toFixed(2))+'%',end=(k,n)=>fmt(n)+' ('+pct(n,k.duelos)+')'
const all=m.reduce((x,r)=>x+Number(r[1]),0)
function ranking(key){
 return '| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |\n|---|---:|---:|---:|---:|\n'+a[key].map(([name,n,s,t,p],i)=>[name,n,s,b[key][i][2],p]).sort((a,b)=>b[2]-a[2]).map(([name,n,s,t,p])=>'| '+name+' | '+fmt(n)+' | '+fmt(s)+'% | '+fmt(t)+'% | '+fmt(p)+'% |').join('\n')
}
const duplas=games.filter(g=>g[0]==='planos'&&Math.max(+g[3],+g[4])===1)
const pontos=duplas.reduce((v,r)=>v+(1+(r[3]==='1'?1:-1)*Number(r[8]))/2,0)
const top=a.regentes.toSorted((x,y)=>y[2]-x[2])
const ends=(k,label)=>'| '+label+' | '+end(a,a.fim[k])+' | '+end(b,b.fim[k])+' |'
const report=`# ALMA · Relatório de testes de mesa v0.3

**29 de dezembro de 2026 · Semente ${a.semente} · ${fmt(a.duelos+b.duelos)} duelos simulados**

## Decisão de design

Preserve o Presságio e mantenha o Eclipse em teste. No confronto direto de ${fmt(duplas.length)} partidas da versão base, o agente que decide quando preparar conseguiu ${pct(pontos,duplas.length)} dos pontos contra o que sempre joga imediatamente. Isso justifica testar a decisão com pessoas. Um agente limitado pode deixar de ver um contra-ataque que um jogador encontraria.

O principal risco da versão base é chegar ao fim do baralho com os dois vivos. O Eclipse diminui os empates, mas aumenta as quedas simultâneas. Nesse caso, parte das vitórias depende de comparar a vida negativa, algo que precisa ser compreensível na tela. As linhas abaixo separam as quedas duplas resolvidas sem rodada extra das que levam à rodada extra.

| Medida | Base | Eclipse |
|---|---:|---:|
| Duelos | ${fmt(a.duelos)} | ${fmt(b.duelos)} |
| Média de rodadas | ${fmt(a.media)} | ${fmt(b.media)} |
| Mediana | ${a.p50} | ${b.p50} |
| Percentil 95 | ${a.p95} | ${b.p95} |
| Máximo observado | ${a.max} | ${b.max} |
${ends('estoque','Cartas esgotadas com ambos vivos')}
${ends('queda','Uma queda')}
${ends('dupla','Queda dupla sem rodada extra')}
${ends('extra','Encerramento na rodada extra')}
| Empates em qualquer tipo de fim | ${end(a,a.empates)} | ${end(b,b.empates)} |

A linha de empates se sobrepõe às quatro categorias de fim. Uma escolha simultânea de 20 segundos em cada uma de 17 rodadas ocuparia 5 min 40 s. Esse cálculo exclui apresentação, conexão, acessibilidade e animações. A meta de dez minutos precisa de medição humana.

## Cobertura de resolução

Foram verificadas **${fmt(all)} configurações**. Cada uma também foi resolvida invertendo os lados. A conta não duplica as inversões. O teste verifica simetria de todos os campos decisivos, teto de vida, memória de dano, reflexão limitada ao bloqueio, conservação da transferência e relação entre ataque, bloqueio e dano. As asserções de resultado conhecido ficam em regras.test.js.

| Conjunto | Configurações | Falhas | Ataque máximo | Dano recebido máximo |
|---|---:|---:|---:|---:|
${m.map(([label,n,f,x,y])=>'| '+label+' | '+fmt(+n)+' | '+f+' | '+x+' | '+y+' |').join('\n')}

- As três primeiras linhas cruzam 484 duplas ordenadas de Regentes, inclusive iguais, com 3.136 pares de cartas. A rodada 1 usa 20 contra 20. A 9 usa 5 contra 14 e dano anterior nos dois lados. A 8 usa 13 contra 7 e dano prévio só no segundo. Nas duas últimas situações há Passado e o Imperador traz escudo.
- Dois pares cobrem 3.080 combinações ordenadas de Presságio e Presente de cada lado, sem repetição dentro do par. O Mago tem 9 de vida e O Sol 19 na rodada 6. Ambos sofreram dano. Esses estados exercitam o cálculo local de efeitos e podem incluir histórias sintéticas.
- O terceiro bloco de confrontos usa cada Regente com um par contra o Imperador que joga uma única carta na rodada 7. O último alterna preparação e resposta. Nenhum desses testes percorre todas as mãos, históricos, regentes e baralhos simultaneamente.
- Os duelos completos validam a legalidade das ações, a conservação de 16 cartas únicas por jogador a cada rodada, o encerramento em até 17 rodadas e se todos os Menores chegaram a resolver ao menos uma vez em cada variante. Simetria isolada não comprova os números de uma regra.

## Regentes

${top[0][0]} obteve ${fmt(top[0][2])}% dos pontos e ${top.at(-1)[0]} obteve ${fmt(top.at(-1)[2])}% na base. A primeira revisão deve comparar o Mago atual com uma versão que conceda apenas 1 de ataque ao combinar naipes diferentes. Avalie também o Hierofante, a Lua e a utilidade de salvar exatamente zero de vida. Nenhuma dessas mudanças entrou na base.

${ranking('regentes')}

## Estratégias

${ranking('planos')}

**Imediato** escolhe o Presente. **Sempre preparar** escolhe o Presságio quando legal. **Leitura** compara os dois momentos. Os três pontuam a mão contra ataques de referência e uma hipótese periódica de escudo. Na avaliação de preparar, supõem que sofrerão dano e estimam a próxima rodada com um ataque de referência. Essa aproximação pode favorecer a Lâmina e ignora certas combinações. **Sorteio** escolhe uniformemente entre ações legais, incluindo trocas do Louco. Os agentes sabem qual Presságio foi anunciado, não consultam a mão rival e não aprendem com as partidas. Preparo é a fração de ações de mão usadas para preparar.

## Composição de baralhos

${ranking('baralhos')}

Cada número representa a quantidade de Espadas, Copas, Ouros e Paus, nessa ordem. Misto usa 4/4/4/4, Pressão usa 8/1/1/6 e Sustento usa 1/7/7/1. Livre sorteia 16 cartas distintas sem restringir naipes.

## Como repetir e interpretar

Cada variante reúne três experiências. No teste de Regentes, 231 pares distintos jogam com 48 conjuntos de baralhos em duas posições, usando Leitura. São 22.176 duelos. No teste de estratégia, seis pares jogam 600 cenários duas vezes com os planos trocados. No teste de baralhos, seis pares jogam 600 cenários trocando os Regentes e mantendo os baralhos. Cada experiência adicional soma 7.200 duelos. As duas variantes usam os mesmos sorteios iniciais de baralhos e Regentes. As escolhas posteriores podem divergir.

Cada vitória vale 1, empate 0,5 e derrota 0. Os percentuais são pontos sobre os pontos possíveis. Os conjuntos são pareados, têm baralhos aleatórios e compartilham um motor. Não representam probabilidades de vitória de jogadores humanos.

No VS Code, execute a tarefa **ALMA · Rodar todos os testes** ou use **npm run verificar**. A pasta resultados guarda as planilhas CSV, o resumo JSON e um duelo detalhado por variante. A coluna resultado vale 1 para vitória de A, −1 para B e 0 para empate. Os índices começam em zero e seguem a ordem do catálogo, dos planos e dos baralhos em duelos.js. O registro identifica as partidas pela ordem gerada com a semente indicada. As recomendações editoriais refletem a rodada inicial de testes.

## Próximo teste com pessoas

Faça uma série curta alternando a versão base e o Eclipse. Troque de lado a cada partida. Registre os segundos reais até o fim, a rodada da primeira preparação, a quantidade de vezes que o jogador abriu o Passado e se soube explicar o dano final. Observe se ele consegue antecipar a Vigília e se entende por que ganhou ou perdeu quando os dois caem juntos.
`
writeFileSync('ALMA-Testes-v0.3.md',report)

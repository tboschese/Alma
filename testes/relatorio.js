import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const str=f=>readFileSync('resultados/'+f,'utf8').trim()
const csv=f=>str(f+'.csv').split('\n').slice(1).map(r=>r.split(';'))
const a=JSON.parse(str('resumo.json')),b=JSON.parse(str('eclipse/resumo.json')),m=csv('mesa')
const games=csv('duelos'),other=csv('eclipse/duelos')
const prontos=JSON.parse(str('prontos.json')),pOrd=prontos.linhas.toSorted((x,y)=>y.pontos-x.pontos)
assert.equal(a.semente,b.semente)
assert.equal(games.length,a.duelos)
assert.equal(other.length,b.duelos)
assert(games.every((r,i)=>r.slice(0,7).join()===other[i].slice(0,7).join()))
const fmt=n=>n.toLocaleString('pt-BR'),pct=(n,d)=>fmt(+(100*n/d).toFixed(2))+'%',end=(k,n)=>fmt(n)+' ('+pct(n,k.duelos)+')'
const all=m.reduce((x,r)=>x+Number(r[1]),0)
function ranking(key){
 return '| Grupo | Participações por variante | Pontos na base | Pontos com Eclipse | Preparo na base |\n|---|---:|---:|---:|---:|\n'+a[key].map(([name,n,s,t,p],i)=>[name,n,s,b[key][i][2],p]).sort((a,b)=>b[3]-a[3]).map(([name,n,s,t,p])=>'| '+name+' | '+fmt(n)+' | '+fmt(s)+'% | '+fmt(t)+'% | '+fmt(p)+'% |').join('\n')
}
const duplas=games.filter(g=>g[0]==='planos'&&Math.max(+g[3],+g[4])===1)
const pontos=duplas.reduce((v,r)=>v+(1+(r[3]==='1'?1:-1)*Number(r[8]))/2,0)
const top=b.regentes.toSorted((x,y)=>y[2]-x[2])
const ends=(k,label)=>'| '+label+' | '+end(a,a.fim[k])+' | '+end(b,b.fim[k])+' |'
const report=`# ALMA · Relatório de testes de mesa v0.3

**30 de dezembro de 2026 · Semente ${a.semente} · ${fmt(a.duelos+b.duelos+prontos.duelos)} duelos simulados**

## Decisão de design

Mantenha o Presságio cumprido, a guarda baixa, o Eclipse fixo e o baralho com três cartas de cada naipe. Nas tabelas, **Base** é o jogo sem o Eclipse. No confronto direto de ${fmt(duplas.length)} partidas da versão base, o agente que decide quando preparar conseguiu ${pct(pontos,duplas.length)} dos pontos contra o que sempre joga imediatamente. Isso justifica testar a decisão com pessoas. Um agente limitado pode deixar de ver um contra-ataque que um jogador encontraria.

**Por que o Presságio cumprido.** A primeira revisão foi medida com um agente que preparava demais. Com um agente mais atento, que pesa várias respostas do rival, o Presságio caiu para 18% das jogadas e decidir quando preparar rendia só 56,6% dos pontos contra jogar sempre agora. A decisão central do jogo quase não importava. Com 1 de ataque e 1 de escudo na rodada em que o Presságio resolve, como era na segunda revisão, ele voltou a um terço das jogadas. Na mesma medição à parte, as trocas de liderança por duelo foram de 2,7 para 4,3 e as vitórias de quem esteve 5 ou mais de vida atrás, de 26% para 44%. Essas duas medidas agora fazem parte desta bateria, na tabela abaixo.

**Por que a guarda baixa.** Com o Presságio cumprido, preparar passou de raro a quase obrigatório. Na terceira revisão, com o Eclipse, o agente que prepara sempre que pode fazia 63,01% dos pontos e o que joga sempre agora, 40,63%. Preparar era a resposta certa em quase toda rodada, e a escolha ficava óbvia. A quarta revisão deu preço aos dois caminhos. O Presságio cumprido passou a valer 2 de ataque e 1 de escudo, e quem prepara fica de guarda baixa: o golpe que receber naquela rodada causa 1 a mais. Dez cartas passaram a pagar pelo momento em que são jogadas, com as expressões Sozinha e Contra um naipe, ao lado do Como Presságio que já existia, e outras nove tiveram os números ajustados. Agora os dois planos fixos ficam lado a lado, com ${fmt(b.planos[2][2])}% para quem sempre prepara e ${fmt(b.planos[0][2])}% para quem sempre joga agora, e quem decide a cada rodada continua muito à frente, com ${fmt(b.planos[1][2])}%.

**O tamanho dos golpes.** O preço da guarda baixa aparece nos golpes grandes. Numa simulação à parte, de 4.000 duelos entre agentes de leitura com baralhos sorteados, os golpes de 12 ou mais passaram de 0,3% para 1,8% das rodadas de cada lado, e os duelos decididos até a rodada 5, de 1,9% para 5,9%. Todo golpe desse tamanho vem de duas cartas, o Presságio cumprido e a carta jogada com ele, e 86% deles caem em quem preparou naquela mesma rodada. A ameaça é pública, porque o Presságio do rival fica à vista na mesa. Por isso a partida avisa, na linha de apoio sob a mão, quando o rival vai cumprir um Presságio. O Aprendiz de Fogo, a carta que mais aparecia nesses golpes, voltou a causar 5 com Espadas. Medimos também subir o escudo do Presságio cumprido e não somar a guarda baixa ao Presságio: as duas saídas cortam mais golpes grandes, mas a primeira desequilibra os Regentes de defesa e a segunda deixa a escolha da rodada mais óbvia.

**Por que a quinta revisão.** As cartas e os poderes faziam contas parecidas: quase tudo causava 3, ou 5 com alguma condição. A quinta revisão reescreveu 21 cartas e 13 Regentes para criar viradas com o que a rodada já tem: o dano da rodada anterior, a rodada par ou ímpar, a outra carta que resolve junto e o Presságio do rival, que agora pode ser adiado, copiado ou escondido. Nenhum passo novo entrou na rodada. Numa simulação à parte, de 3.000 duelos entre agentes de leitura com baralhos sorteados, o ritmo quase não mudou. Os duelos passaram de 9,7 para 9,2 rodadas. As vitórias de quem esteve 5 ou mais de vida atrás foram de 59,8% para 60,6%. Os dois planos fixos seguem lado a lado. O custo aparece no começo do duelo: os decididos até a rodada 6 foram de 12,2% para 16,1%, e os golpes de 12 ou mais, de 1,9% para 2,4% das rodadas de cada lado, porque o conjunto novo tem menos cura. Entre os Regentes, O Mago ficou para trás: o poder dele não mudou e as outras cartas ganharam mais com a revisão. Um ponto a mais no poder dele vale uns 10 pontos de resultado, e nenhuma das seis variantes medidas parou perto de 50%. A simulação não diz se uma carta é interessante de jogar. Isso pede partidas entre pessoas.

O principal risco da versão base é chegar ao fim do baralho com os dois vivos, o que acontece em ${pct(a.fim.estoque,a.duelos)} dos duelos sem o Eclipse. A partir da rodada 9, o Eclipse tira 3 de vida de cada um ao fim de toda rodada em que os dois ainda estão de pé, e leva quase todo duelo a terminar por queda. Na revisão anterior, 17,1% dos duelos com Eclipse ainda chegavam ao fim das cartas, quase todos entre baralhos só de cura e escudo. A exigência de três cartas de cada naipe tirou esses baralhos do jogo. O custo do Eclipse é a queda dupla: os dois caem na mesma rodada em ${pct(b.fim.dupla+b.fim.extra,b.duelos)} dos duelos, e o vencedor sai da comparação da vida negativa ou da rodada extra, algo que precisa ser compreensível na tela. Na revisão anterior eram 29,2%. Desde então o Eclipse deixou de cair na rodada em que as cartas já derrubaram alguém, e vence quem derrubou o rival primeiro. As linhas abaixo separam as quedas duplas resolvidas sem rodada extra das que levam à rodada extra.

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
| Trocas de liderança por duelo | ${fmt(a.ritmo.viradas)} | ${fmt(b.ritmo.viradas)} |
| Vitória de quem esteve 5 ou mais de vida atrás | ${end(a,a.ritmo.reviravoltas)} | ${end(b,b.ritmo.reviravoltas)} |
| Última rodada começou com até 3 de vida de diferença | ${end(a,a.ritmo.apertados)} | ${end(b,b.ritmo.apertados)} |

A linha de empates se sobrepõe às quatro categorias de fim. As três últimas linhas medem o ritmo: uma troca de liderança é contada quando, ao fim de uma rodada, quem tem mais vida deixa de ser o mesmo. Uma escolha simultânea de 20 segundos em cada uma de 17 rodadas ocuparia 5 min 40 s. Esse cálculo exclui apresentação, conexão, acessibilidade e animações. A meta de dez minutos precisa de medição humana.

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

Com o Eclipse, ${top[0][0]} obteve ${fmt(top[0][2])}% dos pontos e ${top.at(-1)[0]} obteve ${fmt(top.at(-1)[2])}%. Estes números já incluem as cinco revisões de equilíbrio. Na quarta, a faixa ia de 46,3% (O Mundo) a 54,54% (A Morte). Na terceira, a faixa ia de 43,85% (A Imperatriz) a 55,06% (O Julgamento). No primeiro relatório, a faixa com o Eclipse ia de 38,52% (O Sol) a 64,66% (O Mago). O agente de agora é mais atento que o daquele relatório, então os números não se comparam ponto a ponto. A coluna da base serve só de referência, porque o Eclipse faz parte da regra. A tabela está ordenada pelos pontos com o Eclipse.

${ranking('regentes')}

## Baralhos prontos

Cada Regente tem um baralho pronto de 16 cartas, com as quatro cartas-chave dele. Aqui os 22 jogam todos contra todos, cada um com o seu baralho: ${fmt(prontos.pares)} pares, ${fmt(prontos.duelosPorPar)} duelos por par com o Eclipse e agentes de leitura, ${fmt(prontos.duelos)} duelos. ${pOrd[0].regente} fez ${fmt(pOrd[0].pontos)}% dos pontos e ${pOrd.at(-1).regente}, ${fmt(pOrd.at(-1).pontos)}%. Os baralhos foram ajustados carta a carta para ficar nessa faixa e para nenhuma carta entrar em mais de dez deles. A média esconde confrontos que pendem para um lado: ${prontos.fora3070} dos ${fmt(prontos.pares)} pares ficaram fora de 30% a 70%, e ${prontos.fora2575||'nenhum'} fora de 25% a 75%. Com ${fmt(prontos.duelosPorPar)} duelos, cada par tem uns 3 pontos de incerteza, e a conta dos pares de fora sai um pouco maior do que é. As duas últimas colunas mostram o rival mais difícil e o mais fácil de cada baralho.

| Baralho de | Pontos | Rival mais difícil | Rival mais fácil |
|---|---:|---|---|
${pOrd.map(l=>'| '+l.regente+' | '+fmt(l.pontos)+'% | '+l.pior[0]+' ('+fmt(l.pior[1])+'%) | '+l.melhor[0]+' ('+fmt(l.melhor[1])+'%) |').join('\n')}

## Estratégias

${ranking('planos')}

**Imediato** escolhe o Presente. **Sempre preparar** escolhe o Presságio quando legal. **Leitura** compara os dois momentos. Os três pontuam cada jogada contra quatro respostas possíveis do rival, com pesos fixos: um ataque simples, um ataque que ignora escudo, um escudo e uma cura. Se o rival não tem Presságio em resolução, consideram também que ele pode preparar um. Para avaliar a preparação, somam a rodada atual com a seguinte, em que o Presságio resolve ao lado da melhor parceira da mão, e descontam um custo fixo de espera. Essa aproximação não blefa e subestima cartas que ignoram escudo quando preparadas. **Sorteio** escolhe uniformemente entre ações legais, incluindo trocas do Louco. Os agentes sabem qual Presságio foi anunciado, não consultam a mão rival e não aprendem com as partidas. Preparo é a fração de ações de mão usadas para preparar.

## Composição de baralhos

${ranking('baralhos')}

Cada número representa a quantidade de Espadas, Copas, Ouros e Paus, nessa ordem. Misto usa 4/4/4/4, Pressão usa 5/3/3/5 e Sustento usa 3/5/5/3. Livre sorteia 16 cartas distintas com pelo menos três de cada naipe, como a regra de montagem pede.

## Como repetir e interpretar

Cada variante reúne três experiências. No teste de Regentes, 231 pares distintos jogam com 48 conjuntos de baralhos em duas posições, usando Leitura. São 22.176 duelos. No teste de estratégia, seis pares jogam 600 cenários duas vezes com os planos trocados. No teste de baralhos, seis pares jogam 600 cenários trocando os Regentes e mantendo os baralhos. Cada experiência adicional soma 7.200 duelos. As duas variantes usam os mesmos sorteios iniciais de baralhos e Regentes. As escolhas posteriores podem divergir.

Cada vitória vale 1, empate 0,5 e derrota 0. Os percentuais são pontos sobre os pontos possíveis. Os conjuntos são pareados, têm baralhos aleatórios e compartilham um motor. Não representam probabilidades de vitória de jogadores humanos.

No VS Code, execute a tarefa **ALMA · Rodar todos os testes** ou use **npm run verificar**. A pasta resultados guarda as planilhas CSV, o resumo JSON e um duelo detalhado por variante. A coluna resultado vale 1 para vitória de A, −1 para B e 0 para empate. Os índices começam em zero e seguem a ordem do catálogo, dos planos e dos baralhos em duelos.js. O registro identifica as partidas pela ordem gerada com a semente indicada. As recomendações editoriais refletem a quarta revisão de equilíbrio.

## Próximo teste com pessoas

Faça uma série curta com o Eclipse e inclua uma partida sem ele para comparar. Troque de lado a cada partida. Registre os segundos reais até o fim, a rodada da primeira preparação, a quantidade de vezes que o jogador abriu o Passado e se soube explicar o dano final. Observe se ele consegue antecipar a Vigília e se entende por que ganhou ou perdeu quando os dois caem juntos. Pergunte se percebeu o Presságio cumprido sem ajuda, se isso mudou a vontade de preparar e se a guarda baixa o fez hesitar.
`
writeFileSync('ALMA-Testes-v0.3.md',report)

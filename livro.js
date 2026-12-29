import {menores,regentes,naipes} from './web/cartas.js'
import {iniciais as baralhos} from './web/baralhos.js'
import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const table=(heads,lines)=>'| '+heads.join(' | ')+' |\n|'+heads.map(()=>'---').join('|')+'|\n'+lines.map(v=>'| '+v.join(' | ')+' |').join('\n')
const ficha=(k)=>[k.valor+' de '+k.naipe,k.nome,k.texto]
const old=read('ALMA-Regras-v0.2.md')
const book=`# ALMA · Duelo de Arcanos

**Livro de regras v0.3 · Protótipo web para duas pessoas · 29 de dezembro de 2026**

*O passado não pode ser desfeito. O presente exige uma escolha. O futuro ainda pode ser escrito.*

## 1. Uma partida em um minuto de leitura

Você e seu rival começam com **20 de vida**. Cada um escolhe um Regente e 16 cartas diferentes. Embaralhem e comprem quatro. No início de cada rodada, comprem mais uma se houver. Na primeira escolha, cada jogador tem cinco cartas na mão.

Escolha **uma** carta em segredo. **Jogar agora** usa o efeito nesta rodada. **Preparar Presságio** abre mão do efeito agora e mostra a carta ao rival quando ambos revelarem as escolhas. Na próxima rodada o Presságio entra junto com a carta que você jogar. Nessa rodada você só pode jogar no Presente.

O jogo revela as decisões ao mesmo tempo e calcula os dois lados juntos. Se apenas um Regente chegar a zero ou menos, o outro vence. Você pode reler o **Passado** a qualquer momento. A partida tem como meta durar até dez minutos.

**O que mudou nesta edição.** A v0.2 já fixava os 20 pontos, o Presságio público, quatro conceitos de cartas e os poderes do Louco, do Imperador e do Sol. Esta versão propõe os efeitos restantes, a associação entre nomes e valores do tarô, a fórmula do Cálice e decisões de resolução para testes. Os números ainda podem mudar. A ordem usada aqui põe A Força em VIII e A Justiça em XI.

## 2. O que fica à vista

| Zona | O que você pode consultar |
|---|---|
| Regente | Arcano Maior, poder, vida atual, escudo guardado e uso de poder único. |
| Mão | Você vê suas cartas. O rival só vê a quantidade. |
| Baralho | Quantidade restante. Os dois baralhos são independentes e podem compartilhar nomes. |
| Passado | Descarte público separado por jogador. Toque para consultar rodada, carta e efeito real. |
| Presente | A escolha só é pública a partir da revelação. |
| Presságio | Uma carta visível por jogador. Permanece protegida até a resolução. |

Uma ilustração pode mostrar uma criatura ou uma pessoa. A carta gera um efeito e sai da mesa. O custo de preparar é esperar e revelar sua intenção. Não há mana, vida de criatura nem ataque persistente. Qualquer combinação de 16 Arcanos Menores distintos é válida. Os 78 arcanos competitivos ficam disponíveis gratuitamente. Itens pagos só podem alterar a aparência.

## 3. Sequência da rodada

1. Compre uma carta, se houver. Registre a vida, o escudo guardado, os naipes no Passado e quem recebeu dano na rodada anterior.
2. O Louco pode trocar seu próprio Presságio antes de escolher o Presente. A carta que saiu do Presságio volta à mão e já pode ser escolhida. A substituição usa o poder mesmo se a partida terminar nessa rodada.
3. Escolha uma carta e o momento. Um Presságio pendente obriga a escolher o Presente. Se a mão estiver vazia, passe e resolva o Presságio pendente sozinho.
4. Revelem juntos. Um Presságio anunciado agora fica à vista e ainda não produz seu efeito. O poder de um Regente pode reagir ao anúncio. Uma carta preparada na rodada passada resolve agora. Nenhuma carta deste conjunto cancela a preparação rival.
5. Resolva os efeitos conforme a seção 4. Aplique a vida dos dois lados simultaneamente.
6. Coloque no Passado de cada jogador primeiro o Presságio resolvido, depois o Presente. Essa ordem serve apenas ao histórico e ao Hierofante. Uma preparação nova permanece fora do Passado.
7. Confira a vitória. Em caso de continuidade, descarte o escudo temporário e retenha apenas o que o Imperador permitir.

## 4. Como calcular os efeitos

**Linguagem das cartas.** Ataques sempre miram o Regente rival. Valores de escudo e cura valem para você, salvo indicação contrária. “Causa 6” substitui o ataque anterior. “Também” acrescenta outro efeito. “Se vier com” considera só sua outra carta em resolução. “Como Presságio” vale exclusivamente para a carta que esperou. “Contra um Presságio em resolução” considera a preparação anterior do rival. “Se preparar agora” observa a escolha revelada nesta rodada.

**Ordem de cálculo**

1. Use a situação inicial para todas as condições de vida, escudo prévio, dano anterior e Passado. Contabilize no máximo quatro naipes distintos por jogador. Avalie as duas cartas do mesmo lado de forma independente.
2. Some ataque, escudo, cura, penetração e perda de vida. Aplique o poder do Regente uma vez na rodada. Os poderes do Imperador, do Louco e do Julgamento usam as janelas específicas indicadas neste livro. A Temperança só conta a cura das próprias cartas, inclusive cura que exceder o limite.
3. Acrescente a cura recebida de Banquete. A cura útil é limitada ao que falta para 20 no início da rodada. O Sol converte o excesso em ataque comum antes do dano. Os demais perdem o excesso. Quem começa com 19, cura 4 e recebe 3 de dano acaba com 17. Com O Sol também terá gerado 3 de ataque.
4. **Cálice do Destino** transfere do mais forte ao mais fraco o menor valor entre 4 e metade da diferença inicial, arredondada para baixo. Duas cópias simultâneas fazem uma única transferência. Com 18 e 9, ficam 14 e 13 antes dos demais efeitos. Com 10 e 9, nada muda. É transferência direta, sem escudo, cura excedente ou gatilho de dano.
5. Some o escudo guardado. Subtraia a penetração do rival do escudo total até o mínimo de zero. A penetração gasta o escudo comum antes do refletor. O ataque restante encontra primeiro o escudo refletor. Cada ponto bloqueado por esse escudo volta uma vez ao atacante. O retorno atravessa escudo e encerra a cadeia. Penetração e escudo excedentes expiram, exceto o escudo que O Imperador guardar como proteção comum.
6. Some cura útil e transferência líquida à vida inicial. Subtraia ataque que passou, reflexão recebida e custos de vida. A vida final pode ser negativa e tem teto 20. Ataque que passou e reflexão contam como dano mesmo se a cura o compensar. Transferência, custos de vida e desgaste opcional ficam fora dessa memória. Uma rodada sem dano desliga a condição de vingança.
7. O Julgamento pode salvar seu Regente exatamente em zero uma vez. Depois verifique o resultado. Não há vantagem para quem clicou primeiro.

**Exemplo de combate.** Você sofreu dano e agora resolve a Lâmina da Vingança junto com Fogo Profano. São 6 + 2 de ataque e 2 de penetração. Contra Muralha de Marfim, sobram 3 de escudo e passam 5. Contra Armadura de Espinhos sozinha, sobra 1 de escudo, passam 7 e você sofre 1 refletido.

## 5. Os 56 Arcanos Menores

**O Seis de Espadas e a Lâmina da Vingança são a mesma carta.** Na mão, leia o nome do tarô no alto e o nome de combate no rodapé. O catálogo encontra a carta pelos dois nomes. Cada um dos 56 Arcanos Menores ocupa uma única posição, identificada por valor e naipe. O nome de combate e o efeito são criações de ALMA.

O valor do tarô identifica a carta. O texto define o dano. Por exemplo, a Lâmina causa 3 de dano e passa a causar 6 se você sofreu dano na rodada anterior. Prepará-la como Presságio adia a verificação dessa condição para a próxima rodada.

${naipes.map((n,i)=>'### '+n+'\n\n'+['Ataque, pressão e resposta a ferimentos.','Cura, troca de vida e recuperação.','Defesa, conservação e reflexão.','Amplificação, ruptura e combinações de naipes.'][i]+'\n\n'+table(['Arcano Menor', 'Nome de combate','Efeito'],menores.filter(k=>k.naipe===n).map(ficha))).join('\n\n')}

## 6. Os 22 Arcanos Maiores

Cada jogador escolhe uma **carta de Regente ilustrada** entre os 22 Arcanos Maiores. Os dois podem escolher o mesmo. Coloque cada carta de Regente aberta em seu próprio espaço na mesa, com vida ao lado. Toque para ampliar a arte e consultar o poder. O Regente permanece à vista durante o duelo e fica fora das 16 cartas do baralho. Não vai para a mão, o Presente, o Presságio ou o Passado.

${table(['Arcano','Regente','Poder','Regra'],regentes.map(k=>[k.valor,k.nome,k.poder,k.texto]))}

**Limites.** O Louco só pode trocar com a própria mão quando o Presságio estiver prestes a resolver. A troca é revelada com as escolhas. Na estreia do Hierofante não há última carta para comparar. Um Presságio sem carta do Presente conta como uma carta em resolução. O Enforcado e a Sacerdotisa podem ativar na preparação, sem que o Presságio recém-anunciado produza seu próprio efeito.

## 7. Vitória, empate e fim do baralho

- Se apenas um Regente mantiver vida positiva, ele vence. Se ambos caírem, compare os valores finais com sinal. Quem acabou em −1 vence quem acabou em −3.
- Se ambos caírem com a mesma vida e ambos puderem jogar uma carta da mão ou comprar, restaure ambos a 1 e dispute **uma** rodada extra. Preserve escudo guardado, memória de dano, Passado, poderes já gastos e Presságios pendentes. Só se joga no Presente. Compare a vida ao final, mesmo se ambos sobreviverem. Igualdade é empate.
- Sem carta disponível para a rodada extra em qualquer dos lados, a queda igual dá empate. Um Presságio pendente não conta como carta de mão.
- Com a pilha de compra vazia, continue jogando da mão. Se ambas as mãos e pilhas estiverem vazias e os dois sobreviverem, resolva antes qualquer Presságio remanescente. Depois vence a maior vida. Igualdade é empate. Assim, a 16ª escolha pode deixar um último Presságio para a rodada 17.
- A prévia não usa cronômetro. A meta experimental é 20 segundos por escolha simultânea. Tempo de leitura, animações, acessibilidade e reconexão precisam de teste com pessoas antes de fixar penalidades.

## 8. Uma decisão da partida

O Imperador e a Sacerdotisa começam com 20. A tabela segue a mesa da demonstração.

| Rodada | Imperador | Sacerdotisa | Vida ao fim |
|---|---|---|---|
| 1 | Golpe Real | Flecha Noturna | 16 e 16 |
| 2 | Véu de Ouro | Três Flechas | 16 e 16. Dos 4 de escudo, 1 foi ignorado e 3 bloquearam o ataque. |
| 3 | Brasa Viva | Prepara Fogo Profano | 16 e 14 |
| 4, caminho A | Lâmina agora | Véu de Ouro e Fogo Profano | 14 e 14. O Véu bloqueou os 3 da Lâmina. |
| 4, caminho B | Prepara a Lâmina | Véu de Ouro e Fogo Profano | 12 e 14. A Vigília somou 2 ao Fogo. A Lâmina valerá 6 na rodada 5. |

A informação pública na escolha da rodada 4 é o Fogo Profano e o poder da Sacerdotisa. O Véu ainda está escondido. Os dois caminhos permitem comparar o resultado depois da revelação. Preparar expõe a Lâmina ao rival e abre a chance de combiná-la com outra carta.

## 9. Baralhos para começar

${baralhos.map(([reg,idea,arr])=>'**'+reg+'** · '+idea+'\n\n'+naipes.map((n,i)=>'- '+n+' ('+arr.filter(v=>Math.floor(v/14)===i).length+') — '+arr.filter(v=>Math.floor(v/14)===i).map(v=>menores[v].nome).join(', ')+'.').join('\n')).join('\n\n')}

## 10. Laboratório e escopo digital

**Variante opcional · Eclipse.** A partir da rodada 9, ambos perdem vida igual ao número da rodada menos 8. A perda passa de 1 para 2, depois 3 e assim por diante. Aplique junto dos custos de vida, antes do Julgamento. Não ativa a Lâmina nem passa por escudo. A regra base continua sem desgaste. Consulte o relatório de testes antes de considerar sua adoção.

A interface deve preservar a pintura original ampliável, o título na mão e os efeitos ao selecionar. O Passado mostra o efeito efetivo por rodada. A leitura final do duelo poderá destacar três eventos reais, sem alterar o vencedor. O catálogo, o construtor de baralhos, o tutorial e o modo independente de leitura tradicional de tarô são partes do plano de produto. A leitura independente não usa vitória, derrota ou efeitos de combate.

### Histórico

Fases iniciais exploraram soluções que o projeto abandonou, entre elas mana e criaturas persistentes. A v0.2 fixou a vida em 20. A v0.3 expande a coleção e permite repetir os testes pelo projeto no VS Code. Os valores ainda pedem partidas humanas, sobretudo o equilíbrio entre cura, ataque e desgaste.
`
for(const [, ,arr] of baralhos)if(new Set(arr).size!==16||arr.some(i=>!menores[i]))throw Error('Baralho de exemplo inválido')
if(!old.includes('20 pontos de vida'))throw Error('Confira o arquivo de base')
writeFileSync('ALMA-Regras-v0.3.md',book)

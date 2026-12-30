import {menores,regentes,naipes} from './web/cartas.js'
import {iniciais as baralhos} from './web/baralhos.js'
import {CUMPRIDO,GUARDA_BAIXA,DESPERTAR,ENTREGA} from './web/motor.js'
import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const table=(heads,lines)=>'| '+heads.join(' | ')+' |\n|'+heads.map(()=>'---').join('|')+'|\n'+lines.map(v=>'| '+v.join(' | ')+' |').join('\n')
const ficha=(k)=>[k.valor+' de '+k.naipe,k.nome,k.texto]
const old=read('ALMA-Regras-v0.2.md')
const book=`# ALMA · Duelo de Arcanos

**Livro de regras v0.3 · Protótipo web para duas pessoas · 30 de dezembro de 2026**

*O passado não pode ser desfeito. O presente exige uma escolha. O futuro ainda pode ser escrito.*

## 1. Uma partida em um minuto de leitura

Você e seu rival começam com **20 de vida**. Cada um escolhe um Regente e 16 cartas diferentes, com pelo menos três de cada naipe. Embaralhem e comprem quatro. No início de cada rodada, comprem mais uma se houver. Na primeira escolha, cada jogador tem cinco cartas na mão.

Escolha **uma** carta em segredo. **Jogar agora** usa o efeito nesta rodada. **Preparar Presságio** abre mão do efeito agora e mostra a carta ao rival quando ambos revelarem as escolhas. Na próxima rodada o Presságio entra junto com a carta que você jogar. Nessa rodada você só pode jogar no Presente. A espera é recompensada: na rodada em que o seu Presságio resolve, você ganha ${CUMPRIDO.a} de ataque e ${CUMPRIDO.b} de escudo. É o **Presságio cumprido**. E tem um preço: na rodada em que você prepara, fica de **guarda baixa**, e o golpe que receber causa ${GUARDA_BAIXA} a mais.

O jogo revela as decisões ao mesmo tempo e calcula os dois lados juntos. Se apenas um Regente chegar a zero ou menos, o outro vence. A partir da rodada 9 chega o **Eclipse**: se os dois chegarem de pé ao fim da rodada, cada um perde 3 de vida, e o duelo se decide. Você pode reler o **Passado** a qualquer momento. A partida tem como meta durar até dez minutos.

**O que mudou nesta edição.** A v0.2 já fixava os 20 pontos, o Presságio público, quatro conceitos de cartas e os poderes do Louco, do Imperador e do Sol. Esta versão propõe os efeitos restantes, a associação entre nomes e valores do tarô, a fórmula do Cálice e decisões de resolução para testes. Os números ainda podem mudar. A ordem usada aqui põe A Força em VIII e A Justiça em XI.

**Revisão de equilíbrio.** Os poderes dos Regentes e parte das cartas foram reescritos para caber em uma frase com uma única condição. As condições de vida usam um só limite, 10 de vida ou menos. Textos que dependiam de escudo guardado, e por isso só funcionavam com O Imperador, ganharam condições que valem para todos. O Eclipse virou regra e ficou fixo em 3 de vida por rodada. O Cálice do Destino passou a roubar vida. O Louco, O Sol, O Diabo e O Julgamento mudaram de poder ou perderam restrições.

**Segunda revisão.** Contra um rival de teste mais atento, preparar um Presságio quase nunca compensava. Entrou o **Presságio cumprido**, a única regra nova: 1 de ataque e 1 de escudo na rodada em que o Presságio resolve. O baralho passou a pedir três cartas de cada naipe, porque dois baralhos só de cura e escudo arrastavam o duelo até o fim das cartas. Quatro condições que eram verdadeiras quase sempre viraram escolhas: Festa das Lanternas, Colheita, Memória das Águas e Rei do Estuário agora dependem da carta que as acompanha ou dos quatro naipes no Passado. Cinco cartas fracas ganharam 1 ponto: Fogo Profano, Fio Duplo, Guarda da Alvorada, Água Parada e Cavaleiro da Rosa. Nove Regentes tiveram o poder ajustado: O Louco, O Hierofante, O Carro, A Força, O Eremita, O Diabo, A Torre, A Lua e O Mundo.

**Terceira revisão.** Nove cartas nunca eram a melhor escolha: em qualquer situação, outra carta fazia o mesmo ou mais. Quinze cartas mudaram, quase sempre em 1 ponto no que a condição paga. Memória das Águas, Poço das Estrelas, Sete Miragens, Cofre Selado, Fortaleza Antiga, Sentinela, Rei de Pedra, Brasa Viva, Rei da Forja, Rainha do Luto, Aprendiz de Fogo e Água Parada ganharam 1, e a Tocha da Vitória ganhou 2 de escudo. Três Flechas e Círculo de Cinzas passaram a causar 4 de dano como Presságio. Três Regentes foram ajustados: o Giro da Roda da Fortuna dá 2 de escudo, o Pacto dos Enamorados traz também 1 de escudo e a Vigília da Sacerdotisa só vale quando ela ataca. Os três baralhos para começar foram refeitos e agora se enfrentam em igualdade.

**Quarta revisão.** Preparar um Presságio era quase sempre a melhor jogada, e a escolha da rodada ficava óbvia. Agora os dois caminhos têm preço. O Presságio cumprido passou a valer ${CUMPRIDO.a} de ataque e ${CUMPRIDO.b} de escudo, e quem prepara fica de **guarda baixa**: o golpe que receber naquela rodada causa ${GUARDA_BAIXA} a mais. Dezenove cartas mudaram. Dez foram reescritas para pagar pelo momento em que são jogadas, com duas expressões novas: **Sozinha** paga quem joga sem Presságio e **Contra** um naipe paga quem lê o que o rival vai resolver. Elas se juntam a **Como Presságio**, que já pagava quem espera. As outras nove tiveram os números ajustados. Sete Regentes foram ajustados: Os Enamorados, A Força, A Roda da Fortuna, O Enforcado, O Diabo, que agora começa com 18 de vida, A Estrela e O Julgamento, que volta com ${DESPERTAR}. O Eclipse passou a fechar a rodada: se as cartas já derrubaram alguém, ele não cai, e vence quem derrubou o rival primeiro.

**Quinta revisão.** As cartas e os poderes faziam contas parecidas, e as rodadas se repetiam. Vinte e uma cartas foram reescritas para criar viradas, sem regra nova na rodada. Algumas olham a **rodada anterior**: a Lâmina da Vingança devolve o dano que você sofreu, a Investida vem cheia depois de uma rodada sem ataque. Outras olham a **rodada par ou ímpar**, como a Maré Lunar e a Moeda de Duas Faces, ou a **outra carta** que resolve com elas, como a Taça Partida, o Aprendiz de Fogo e o Rei da Forja. Três cartas agem sobre outras cartas: a **Emboscada adia** o Presságio do rival, a **Memória das Águas repete** a sua última carta e o **Espelho de Bronze copia** o Presságio que o rival resolve. Treze Regentes mudaram. O Carro soma ataque a cada rodada seguida ferindo o rival, A Roda da Fortuna dobra a carta que resolve sozinha na rodada 6, O Enforcado sofre no máximo ${ENTREGA} de dano enquanto prepara, A Temperança faz da cura escudo e A Lua esconde o Presságio. O Salto de fé do Louco deixou de valer escudo, e O Julgamento agora volta com ${DESPERTAR} de vida. Cada um dos 22 Regentes ganhou um baralho pronto, e os 22 se enfrentam em igualdade.

## 2. O que fica à vista

| Zona | O que você pode consultar |
|---|---|
| Regente | Arcano Maior, poder, vida atual, escudo guardado e uso de poder único. |
| Mão | Você vê suas cartas. O rival só vê a quantidade. |
| Baralho | Quantidade restante. Os dois baralhos são independentes e podem compartilhar nomes. |
| Passado | Descarte público separado por jogador. Toque para consultar rodada, carta e efeito real. |
| Presente | A escolha só é pública a partir da revelação. |
| Presságio | Uma carta visível por jogador. Permanece protegida até a resolução. O de A Lua espera de verso para cima. |

Uma ilustração pode mostrar uma criatura ou uma pessoa. A carta gera um efeito e sai da mesa. O custo de preparar é esperar e revelar sua intenção. Não há mana, vida de criatura nem ataque persistente. Um baralho tem 16 Arcanos Menores distintos, com pelo menos três de cada naipe. Os 78 arcanos competitivos ficam disponíveis gratuitamente. Itens pagos só podem alterar a aparência.

## 3. Sequência da rodada

1. Compre uma carta, se houver. Registre a vida, o escudo guardado, os naipes no Passado e quanto dano cada um recebeu na rodada anterior.
2. O Louco pode trocar seu próprio Presságio antes de escolher o Presente. A carta que saiu do Presságio volta à mão e já pode ser escolhida.
3. Escolha uma carta e o momento. Um Presságio pendente obriga a escolher o Presente. Se a mão estiver vazia, passe e resolva o Presságio pendente sozinho.
4. Revelem juntos. Um Presságio anunciado agora fica à vista e ainda não produz seu efeito. Quem o anuncia fica de guarda baixa nesta rodada. O poder de um Regente pode reagir ao anúncio. Uma carta preparada na rodada passada resolve agora e vale o Presságio cumprido. Nenhuma carta cancela a preparação rival. Só a Emboscada mexe nela: adia por uma rodada o Presságio que resolveria agora.
5. Resolva os efeitos conforme a seção 4. Aplique a vida dos dois lados simultaneamente.
6. Coloque no Passado de cada jogador primeiro o Presságio resolvido, depois o Presente. Essa ordem serve apenas ao histórico e ao Hierofante. Uma preparação nova e um Presságio adiado permanecem fora do Passado.
7. Confira a vitória. Em caso de continuidade, descarte o escudo temporário e retenha apenas o que o Imperador permitir.

## 4. Como calcular os efeitos

**Linguagem das cartas.** Ataques sempre miram o Regente rival. Valores de escudo e cura valem para você, salvo indicação contrária. “Causa 5” substitui o ataque anterior. “Se vier com” considera só sua outra carta em resolução. “Se vier com outra carta” e “com outra carta” pedem duas cartas suas em resolução, de qualquer naipe. “Sozinha” pede que ela seja a sua única carta em resolução, no Presente ou como Presságio. “Contra Copas”, e o mesmo para os outros naipes, pede que o rival resolva nesta rodada pelo menos uma carta desse naipe, no Presente ou como Presságio. “Ignora todo o escudo” atravessa qualquer proteção, também a guardada e a que reflete. “Como Presságio” vale exclusivamente para a carta que esperou. “Contra um Presságio em resolução” considera a preparação anterior do rival. “Se preparar agora” observa a escolha revelada nesta rodada. “Começou atrás” e “começou à frente” comparam a vida dos dois no início da rodada. “Com 10 de vida ou menos” olha a sua vida no início da rodada. “Ao atacar” vale em toda rodada em que o seu ataque for maior que zero, contando o do Presságio cumprido. “Na rodada anterior” olha o que houve com você na rodada que acabou de passar: o dano sofrido conta o golpe e o reflexo, e não conta o custo das suas cartas nem o Eclipse. Quem preparou um Presságio não atacou. Na primeira rodada não há rodada anterior. “Em rodada par” e “em rodada ímpar” olham o número da rodada em curso. “Com outra carta que recupera vida”, “de ataque” ou “que concede escudo” olha o que a sua outra carta em resolução faz por conta própria nesta rodada. “Com naipes no seu Passado” conta os naipes diferentes que você já resolveu, de nenhum a quatro. “Você e o rival resolverem uma carta só” pede exatamente uma carta de cada lado: quem prepara ou passa não resolve nenhuma. “Com o duelo adiantado” vale quando o número da rodada passa do valor básico da carta.

**Cartas que agem sobre outras cartas.** A **Emboscada**, jogada no Presente, **adia** o Presságio que o rival resolveria: ele não resolve, não vale o Presságio cumprido e continua à espera para a rodada seguinte. Nesta rodada o rival resolve só a carta do Presente. Como Presságio, a Emboscada é só um golpe. A **Memória das Águas repete** a última carta que você resolveu, a do Presente ou, se a rodada só teve Presságio, o Presságio. A carta repetida vale na situação de agora, com as condições desta rodada. O **Espelho de Bronze copia** o Presságio que o rival resolve nesta rodada: soma ao próprio escudo o que aquela carta faz como Presságio. Ele não copia outro Espelho nem um Presságio adiado, e a cópia de uma Emboscada não adia nada.

**Ordem de cálculo**

1. Se uma Emboscada no Presente adia o Presságio do rival, tire esse Presságio da conta: ele não resolve nesta rodada. Use a situação inicial para todas as condições de vida, dano anterior e Passado. Contabilize no máximo quatro naipes distintos por jogador. Avalie as duas cartas do mesmo lado de forma independente.
2. Some ataque, escudo, cura, penetração e perda de vida. Se o seu Presságio resolveu nesta rodada, some o **Presságio cumprido**: ${CUMPRIDO.a} de ataque e ${CUMPRIDO.b} de escudo, mesmo que ele tenha resolvido sozinho. Se o rival preparou um Presságio nesta rodada e você tem ataque, some ${GUARDA_BAIXA}: é a **guarda baixa** dele. Depois aplique o poder do Regente uma vez na rodada. Os poderes do Imperador, do Louco e do Julgamento usam as janelas específicas indicadas neste livro. A Temperança e O Sol olham só a cura das próprias cartas, mesmo que ela exceda o limite.
3. Acrescente a cura recebida de Banquete. A cura útil é limitada ao que falta para 20 no início da rodada. O excesso se perde. Quem começa com 19, cura 4 e recebe 3 de dano acaba com 17.
4. **Cálice do Destino** rouba vida: o rival perde e você ganha o mesmo valor. Se os dois jogarem o Cálice, os roubos se compensam. Com 9 contra 18, quem joga o Cálice fica com 11 e deixa o rival com 16 antes dos demais efeitos. É transferência direta: não passa por escudo, não conta como dano nem como cura.
5. Some o escudo guardado. Subtraia a penetração do rival do escudo total até o mínimo de zero. A penetração gasta o escudo comum antes do refletor. O ataque restante encontra primeiro o escudo refletor. Cada ponto bloqueado por esse escudo volta uma vez ao atacante. O retorno atravessa escudo e encerra a cadeia. Penetração e escudo excedentes expiram, exceto o escudo que O Imperador guardar como proteção comum.
6. Some cura útil e transferência líquida à vida inicial. Subtraia ataque que passou, reflexão recebida e custos de vida. A vida final pode ser negativa e tem teto 20. Ataque que passou e reflexão contam como dano mesmo se a cura o compensar. Transferência, custos de vida e Eclipse ficam fora dessa memória. Uma rodada sem dano zera essa memória. O Enforcado, na rodada em que prepara, deixa de sofrer o que o golpe do rival passar de ${ENTREGA}.
7. Com o Eclipse, a partir da rodada 9: se os dois Regentes estiverem de pé depois dessa conta, cada um perde 3 de vida. Se as cartas já derrubaram alguém, o Eclipse não cai nesta rodada.
8. O Julgamento salva seu Regente uma vez por duelo: se a vida cair a zero ou menos, pelas cartas ou pelo Eclipse, ele volta com ${DESPERTAR}. Depois verifique o resultado. Não há vantagem para quem clicou primeiro.

**Exemplo de combate.** Você sofreu 5 de dano na rodada anterior e agora resolve a Lâmina da Vingança, que estava preparada, junto com Fogo Profano. São 5 + 3 de ataque, mais 2 do Presságio cumprido, e 2 de escudo ignorados. Contra Muralha de Marfim, sobram 3 de escudo e passam 7. Contra Armadura de Espinhos sozinha, sobra 1 de escudo, passam 9 e você sofre 1 refletido. Nos dois casos você ainda conta com 1 de escudo do Presságio cumprido.

## 5. Os 56 Arcanos Menores

**O Seis de Espadas e a Lâmina da Vingança são a mesma carta.** Na mão, leia o nome do tarô no alto e o nome de combate no rodapé. O catálogo encontra a carta pelos dois nomes. Cada um dos 56 Arcanos Menores ocupa uma única posição, identificada por valor e naipe. O nome de combate e o efeito são criações de ALMA.

O valor do tarô identifica a carta. O texto define o dano. Por exemplo, a Lâmina causa 3 de dano e, se você sofreu mais que isso na rodada anterior, devolve o mesmo dano, até 6. Prepará-la como Presságio adia a verificação dessa condição para a próxima rodada: ela devolve o que você sofrer enquanto espera.

${naipes.map((n,i)=>'### '+n+'\n\n'+['Ataque, pressão e resposta a ferimentos.','Cura, troca de vida e recuperação.','Defesa, conservação e reflexão.','Amplificação, ruptura e combinações de naipes.'][i]+'\n\n'+table(['Arcano Menor', 'Nome de combate','Efeito'],menores.filter(k=>k.naipe===n).map(ficha))).join('\n\n')}

## 6. Os 22 Arcanos Maiores

Cada jogador escolhe uma **carta de Regente ilustrada** entre os 22 Arcanos Maiores. Os dois podem escolher o mesmo. Coloque cada carta de Regente aberta em seu próprio espaço na mesa, com vida ao lado. Toque para ampliar a arte e consultar o poder. O Regente permanece à vista durante o duelo e fica fora das 16 cartas do baralho. Não vai para a mão, o Presente, o Presságio ou o Passado.

${table(['Arcano','Regente','Poder','Regra'],regentes.map(k=>[k.valor,k.nome,k.poder,k.texto]))}

**Limites.** O Louco só pode trocar com a própria mão quando o Presságio estiver prestes a resolver. A troca é revelada com as escolhas e pode se repetir em toda rodada em que houver um Presságio em resolução. O Diabo começa com 18 de vida e pode se curar até 20. Na estreia do Hierofante não há última carta para comparar. Um Presságio sem carta do Presente conta como uma única carta em resolução e também vale o Presságio cumprido. O Eremita só ganha o escudo quando resolve uma carta sozinha na mesma rodada em que o rival resolve um Presságio. A Sacerdotisa pode ativar contra a preparação do rival, sem que o Presságio recém-anunciado produza seu próprio efeito. A Entrega do Enforcado limita só o golpe do rival na rodada em que ele prepara: reflexo, custo de vida, Cálice e Eclipse passam inteiros. A conta do Carro sobe quando o golpe dele tira vida do rival depois do escudo, e volta a zero na rodada em que isso não acontece, também quando ele prepara. O Giro da Roda dobra o ataque, o escudo e a cura da carta única: o Presságio cumprido, a guarda baixa, o custo de vida e o escudo ignorado não dobram. Na Abundância da Imperatriz, o que passa de 20 é a cura das cartas mais o 1 do próprio poder. A Esperança da Estrela dobra a cura das suas cartas, não o que o Cálice rouba nem o que o rival lhe dá. O Presságio de A Lua espera de verso para cima: o rival sabe que ele resolve na próxima rodada, mas não qual é a carta. A Emboscada pode adiá-lo sem revelá-lo, e o Espelho de Bronze o copia quando ele resolve.

## 7. Vitória, empate e fim do baralho

- Se apenas um Regente mantiver vida positiva, ele vence. Se ambos caírem, compare os valores finais com sinal. Quem acabou em −1 vence quem acabou em −3.
- Se ambos caírem com a mesma vida e ambos puderem jogar uma carta da mão ou comprar, restaure ambos a 1 e dispute **uma** rodada extra. Preserve escudo guardado, memória de dano, Passado, poderes já gastos e Presságios pendentes. Só se joga no Presente. Compare a vida ao final, mesmo se ambos sobreviverem. Igualdade é empate.
- Sem carta disponível para a rodada extra em qualquer dos lados, a queda igual dá empate. Um Presságio pendente não conta como carta de mão.
- **Eclipse.** A partir da rodada 9, o Eclipse fecha cada rodada: se os dois Regentes ainda estiverem de pé depois das cartas, cada um perde 3 de vida. Se as cartas já derrubaram alguém, ele não cai nessa rodada e vence quem derrubou o rival primeiro. Não conta como dano, não ativa a Lâmina e não passa por escudo. O Julgamento desperta tanto da queda pelas cartas quanto da queda pelo Eclipse.
- Com a pilha de compra vazia, continue jogando da mão. Se ambas as mãos e pilhas estiverem vazias e os dois sobreviverem, resolva antes qualquer Presságio remanescente. Depois vence a maior vida. Igualdade é empate. Assim, a 16ª escolha pode deixar um último Presságio para a rodada 17.
- A prévia não usa cronômetro. A meta experimental é 20 segundos por escolha simultânea. Tempo de leitura, animações, acessibilidade e reconexão precisam de teste com pessoas antes de fixar penalidades.

## 8. Uma decisão da partida

O Imperador e a Sacerdotisa começam com 20. A tabela segue a mesa da demonstração.

| Rodada | Imperador | Sacerdotisa | Vida ao fim |
|---|---|---|---|
| 1 | Golpe Real | Flecha Noturna | 16 e 16 |
| 2 | Véu de Ouro | Três Flechas | 16 e 16. Sozinho, o Véu concedeu 7 de escudo: 1 foi ignorado, 3 bloquearam o ataque e o Imperador guardou 2 dos 3 que sobraram. |
| 3 | Brasa Viva | Prepara Fogo Profano | 16 e 13. A Brasa causou 2, mais 1 pela guarda baixa de quem prepara. |
| 4, caminho A | Lâmina agora | Véu de Ouro e Fogo Profano | 11 e 13. O Véu, que desta vez veio acompanhado, bloqueou os 3 da Lâmina. O Fogo causou 3, mais 2 do Presságio cumprido, e ignorou os 2 de escudo guardados. |
| 4, caminho B | Prepara a Lâmina | Véu de Ouro e Fogo Profano | 8 e 13. Aos 5 do caminho A somaram-se 1 da guarda baixa e 2 da Vigília. Na rodada 5 a Lâmina devolverá 6, o teto dela, mais 2 do Presságio cumprido. |

A informação pública na escolha da rodada 4 é o Fogo Profano e o poder da Sacerdotisa. O Véu ainda está escondido. Os dois caminhos permitem comparar o resultado depois da revelação. Preparar expõe a Lâmina ao rival, baixa a guarda nesta rodada e abre a chance de combiná-la com outra carta na próxima.

## 9. Baralhos para começar

Um baralho pronto para cada Regente, com as quatro cartas-chave dele e uma dica de como jogar. É o modo **Baralhos do livro** da partida: você escolhe o Regente, ou deixa o sorteio escolher, e o rival joga com o baralho do Regente dele. Em simulação, os 22 se enfrentam em igualdade, cada um perto da metade dos pontos contra os outros 21. Os números estão no relatório de testes.

${baralhos.map(([reg,idea,arr])=>'**'+reg+'** · '+idea+'\n\n'+naipes.map((n,i)=>'- '+n+' ('+arr.filter(v=>Math.floor(v/14)===i).length+') — '+arr.filter(v=>Math.floor(v/14)===i).map(v=>menores[v].nome).join(', ')+'.').join('\n')).join('\n\n')}

## 10. Laboratório e escopo digital

**Sem Eclipse.** Para uma partida longa, joguem sem o Eclipse. Nas simulações, um em cada quatro duelos sem ele chegou ao fim do baralho com os dois Regentes vivos, por isso ele entrou na regra.

**Dois modos em teste.** No **Baralho montado**, cada jogador escolhe 16 cartas diferentes antes do duelo, como na regra base. No **Monte comum**, ninguém monta baralho. Embaralhem os 56 Menores em uma única pilha. Cada um compra quatro e, no início de cada rodada, os dois compram uma carta dessa mesma pilha. A ordem da compra não importa, porque a pilha está embaralhada. Cada carta aparece uma única vez no duelo: o que já está no Passado ou à vista como Presságio não volta para ninguém. O Monte comum usa sempre o Eclipse, para o duelo terminar por queda. O restante da rodada não muda.

Nas simulações com baralhos sorteados, os dois modos têm o mesmo ritmo, com 9 a 10 rodadas em média, e quase nenhum duelo chega ao fim das cartas. As três cartas de cada naipe existem por isso: sem esse mínimo, dois baralhos só de cura e escudo chegavam ao fim das cartas em três de cada quatro duelos. Uma terceira ideia, escolher a cada rodada qualquer uma das 56 cartas, foi simulada e descartada: dez cartas concentraram 52% das jogadas e os empates passaram de 3% para 11%. Nenhum dos modos foi jogado por pessoas ainda.

A interface deve preservar a pintura original ampliável, o título na mão e os efeitos ao selecionar. O Passado mostra o efeito efetivo por rodada. A leitura final do duelo poderá destacar três eventos reais, sem alterar o vencedor. O catálogo, o construtor de baralhos, o tutorial e o modo independente de leitura tradicional de tarô são partes do plano de produto. A leitura independente não usa vitória, derrota ou efeitos de combate.

### Histórico

Fases iniciais exploraram soluções que o projeto abandonou, entre elas mana e criaturas persistentes. A v0.2 fixou a vida em 20. A v0.3 expande a coleção e permite repetir os testes pelo projeto no VS Code. Os valores ainda pedem partidas humanas, sobretudo o equilíbrio entre cura, ataque e desgaste.
`
for(const [, ,arr] of baralhos)if(new Set(arr).size!==16||arr.some(i=>!menores[i]))throw Error('Baralho de exemplo inválido')
if(!old.includes('20 pontos de vida'))throw Error('Confira o arquivo de base')
writeFileSync('ALMA-Regras-v0.3.md',book)

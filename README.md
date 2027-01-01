<p align="center">
  <img src="docs/banner.jpg" alt="ALMA · Duelo de Arcanos" width="100%">
</p>

<p align="center">
  <em>O passado não pode ser desfeito. O presente exige uma escolha. O futuro ainda pode ser escrito.</em>
</p>

<p align="center">
  <strong>Protótipo v0.3</strong> · jogo de cartas para duas pessoas · em português brasileiro · roda no navegador, sem dependências
</p>

---

**ALMA** é um duelo de cartas construído sobre o baralho de tarô. Os 22 Arcanos Maiores são os **Regentes**, cada um com um poder permanente. Os 56 Arcanos Menores são as cartas de combate. Os dois jogadores escolhem ao mesmo tempo, em segredo, e a decisão de cada rodada é uma só: usar a carta **agora** ou deixá-la à vista do rival como **Presságio**, para resolver duas de uma vez na rodada seguinte.

Este repositório traz o livro de regras, o motor do jogo, uma partida jogável contra um rival automático e os testes de mesa que sustentam os números.

<p align="center">
  <img src="docs/regentes.jpg" alt="Os 22 Regentes, todos com a pintura nova: O Louco, O Mago, A Sacerdotisa, A Imperatriz, O Imperador, O Hierofante, Os Enamorados, O Carro, A Força, O Eremita, A Roda da Fortuna, A Justiça, O Enforcado, A Morte, A Temperança, O Diabo, A Torre, A Estrela, A Lua, O Sol, O Julgamento e O Mundo" width="100%">
</p>
<p align="center">
  <img src="docs/menores.jpg" alt="Os 56 Arcanos Menores, todos com a pintura nova: Flecha Noturna, Fio Duplo, Três Flechas, Guarda da Alvorada, Corte do Exílio, Lâmina da Vingança, Emboscada, Cerco, Juramento de Sangue, Último Suspiro, Batedor, Investida, Rainha do Luto, Golpe Real, Fonte Serena, Cálice do Destino, Brinde dos Três, Água Parada, Taça Partida, Memória das Águas, Sete Miragens, Maré Lunar, Poço das Estrelas, Banquete, Mensageiro da Chuva, Cavaleiro da Bruma, Rainha das Marés, Rei do Estuário, Véu de Ouro, Moeda de Duas Faces, Muralha de Marfim, Cofre Selado, Abrigo dos Exilados, Armadura de Espinhos, Colheita, Bastião, Espelho de Bronze, Fortaleza Antiga, Sentinela, Cavaleiro da Rosa, Rainha do Jardim, Rei de Pedra, Brasa Viva, Fogo Profano, Fornalha, Festa das Lanternas, Duelo de Faíscas, Tocha da Vitória, Círculo de Cinzas, Cometa, Fênix, Pira, Aprendiz de Fogo, Cavaleiro do Vento, Rainha das Cinzas e Rei da Forja" width="100%">
</p>
<p align="center">
  <sub>As 78 pinturas, uma por carta: os 22 Regentes e os 56 Arcanos Menores.</sub>
</p>

## Jogar

Você precisa de [Node.js](https://nodejs.org) 20 ou superior. Não há nada para instalar.

```bash
git clone https://github.com/tboschese/Alma.git
cd Alma
npm start
```

Abra **http://127.0.0.1:4173/** para chegar ao título. Escolha **Jogar** para o duelo, **Oráculo** para uma leitura de tarô ou **Como jogar** para a ajuda. Encerre o servidor com Ctrl+C.

| | |
| --- | --- |
| <img src="docs/preparo.jpg" alt="Tela de preparo: o carrossel dos Regentes com A Morte ao centro, o poder e o estilo de jogo à esquerda, as cartas com que ela combina e o baralho pronto à direita, o botão Sortear sob o nome e o botão Começar duelo"> | <img src="docs/partida.jpg" alt="Mesa na rodada 4: A Morte de um lado, A Estrela do outro, a carta Corte do Exílio posta no Presente, o Presságio de cada um à espera, quatro cartas na mão e, no alto, a linha que conta as rodadas até o Eclipse"> |
| **Preparo.** Escolha o modo de duelo e o Regente, ou deixe o acaso escolher em Sortear. Cada um mostra o poder, o estilo de jogo e as cartas com que combina. | **Mesa.** Você de um lado, o rival do outro. No centro, o Presente dos dois. Nas pontas, o Passado e o Presságio de cada um. A carta escolhida vai para a mesa, e um toque nela deixa mudar de ideia. |
| <img src="docs/carta.jpg" alt="Carta aberta: Tocha da Vitória, com a pintura grande, o selo de ataque, o efeito, uma frase da carta e os dois momentos da jogada"> | <img src="docs/revelacao.jpg" alt="Revelação da rodada 4: Lâmina da Vingança e Corte do Exílio de um lado, Fortaleza Antiga e Fênix do outro, com os selos de ataque e escudo de cada lado e a conta no passo dos golpes"> |
| **Carta aberta.** Um toque mostra a pintura, o efeito, uma frase da carta e os dois momentos, cada um com a previsão do que soma. Preparar avisa do risco: a guarda baixa. | **Revelação.** As cartas viram juntas e cada lado soma ataque, escudo e cura à vista. |
| <img src="docs/rodada.jpg" alt="Fim da rodada 4: os dois ataques se cruzam entre os Regentes, com o que foi bloqueado, o dano sofrido e a vida de cada um antes e depois"> | <img src="docs/fim.jpg" alt="Fim do duelo na rodada 6: a palavra Vitória, os dois Regentes e a vida final de cada um"> |
| **Fim da rodada.** O saldo fica na mesa: quem atacou com quanto, o que foi bloqueado e como a vida de cada Regente mudou. | **Fim do duelo.** O resultado, a vida final dos dois Regentes e a revanche a um toque. |
| <img src="docs/oraculo.jpg" alt="Oráculo, com uma tiragem de três cartas: A Sacerdotisa, A Roda da Fortuna e A Lua"> | <img src="docs/vitrine.jpg" alt="Vitrine, com a cena da rodada 4"> |
| **Oráculo.** Uma tiragem de três cartas, Passado, Presente e Futuro, com o texto de cada uma. | **Vitrine.** Uma cena fixa da rodada 4, com o catálogo dos 78 arcanos. |

<p align="center">
  <img src="docs/cenarios.jpg" alt="Os quatro cenários, pintados pela mesma mão: O Vale, com a bandeira rasgada e o castelo em ruínas; O Estuário, com a lua sobre a maré baixa e um barco encalhado; A Colina das Lanternas, com a árvore seca, as pedras e as lanternas acesas; e O Passo, com a torre e os picos nevados" width="100%">
</p>
<p align="center">
  <sub><strong>Cenários.</strong> O Vale, O Estuário, A Colina das Lanternas e O Passo. A tela de título e cada duelo sorteiam um.</sub>
</p>

## Como se joga

Os dois começam com **20 de vida**, um Regente e um baralho de 16 cartas diferentes, com pelo menos três de cada naipe. Cada um compra quatro cartas e mais uma no início de cada rodada.

1. **Escolha uma carta da mão.** O rival escolhe ao mesmo tempo, em segredo.
2. **Decida o momento.** *Jogar agora* usa o efeito nesta rodada. *Preparar Presságio* não faz nada agora: a carta fica à vista do rival e resolve na rodada seguinte, junto da carta que você jogar. Quem espera ganha 2 de ataque e 1 de escudo nessa rodada: é o **Presságio cumprido**. Em troca, quem prepara fica de **guarda baixa**: o golpe que receber enquanto espera causa 1 a mais.
3. **Revelação.** As escolhas aparecem juntas e os dois lados são calculados ao mesmo tempo. Ninguém age primeiro.

Dano tira vida do Regente rival. Escudo bloqueia dano só naquela rodada. Cura recupera vida até o limite de 20. Quem chegar a zero perde. Se os dois caírem juntos, vence quem ficou com mais vida, e a queda igual leva a uma rodada extra.

As regras completas, com os 78 textos e a ordem de cálculo, estão no [livro de regras](ALMA-Regras-v0.3.md).

## O que há no protótipo

- **Partida contra o rival automático.** Um duelo completo, com trilho de fases e ajuda *Como jogar*. A mesa cabe inteira na tela, sem rolagem, do celular ao monitor: você de um lado, o rival do outro, o Presente dos dois no centro e, nas pontas, a pilha do Passado, que abre para rever as cartas jogadas, e o lugar onde o Presságio espera. Um toque abre a carta: a pintura grande, o efeito, uma frase dela e os dois momentos da jogada, cada um com a previsão do que soma. A carta escolhida sai da mão e vai para a mesa, e um toque nela deixa mudar de ideia até a jogada ser fechada. Por fora das cartas, selos mostram o ataque, o escudo, a cura e o custo daquela rodada. Ao fechar a jogada, a rodada é encenada passo a passo: as cartas viram, somam ataque, escudo e cura, golpeiam, e a vida de cada Regente muda à vista, com uma frase dizendo o que aconteceu. Depois o saldo da rodada fica na mesa, com os ataques, o que foi bloqueado e a vida antes e depois, e o duelo termina numa tela de vitória, derrota ou empate, com a revanche a um toque. Dá para pular a encenação com um clique e para deixar as animações rápidas no Menu. Efeitos sonoros de carta, lâmina e metal acompanham cada passo, e o Menu desliga o som. O rival tem três níveis, Aprendiz, Adepto e Mestre: decide só com o que está à vista, imagina o que você pode ter na mão e leva um instante para pensar. O botão **Aceitar destino** entrega o duelo a qualquer momento.
- **Os 22 Regentes ilustrados**, cada um com seu poder.
- **Um baralho pronto por Regente.** No modo *Baralhos do livro*, cada um dos 22 Regentes traz 16 cartas montadas em volta do poder dele, e o rival joga com o baralho do Regente dele. O botão *Sortear* escolhe o Regente por você.
- **Cartas que viram a rodada.** A Emboscada adia o Presságio do rival, a Memória das Águas repete a sua última carta e o Espelho de Bronze copia o Presságio que o rival resolve. A Lâmina da Vingança devolve o dano que você sofreu na rodada anterior, e A Lua esconde o Presságio até a hora de resolver.
- **Quatro cenários.** A tela de título e cada duelo sorteiam a pintura do fundo: O Vale, O Estuário, A Colina das Lanternas ou O Passo. Nas Opções do duelo dá para fixar um.
- **Vitrine.** A escolha da rodada 4 entre usar a Lâmina da Vingança agora ou como Presságio, o catálogo pesquisável dos 78 arcanos e os estudos de direção de arte.
- **Oráculo.** Uma leitura tradicional de tarô, à parte do duelo e sem vencedor. Tire uma carta ou três (Passado, Presente e Futuro), só com os 22 Maiores ou com os 78 arcanos. Cada carta traz palavras-chave e um texto curto. Com as três cartas abertas, uma IA pode escrever a leitura das três juntas, à luz da sua pergunta. Nada é guardado.
- **Eclipse.** A partir da rodada 9, se os dois chegarem de pé ao fim da rodada, cada um perde 3 de vida, e o duelo termina por queda em vez de acabar por falta de cartas. Se as cartas já derrubaram alguém, o Eclipse não cai e vence quem derrubou o rival primeiro. A mesa avisa quantas rodadas faltam, escurece quando ele chega e mostra a cobrança. Faz parte da regra e vem ligado na partida.
- **Monte comum.** Modo em teste sem baralho montado: os dois compram de um único monte com os 56 Menores, e cada carta aparece uma vez no duelo. A regra está na seção 10 do livro.

## Estado do projeto

ALMA é um protótipo em teste, e não um jogo pronto.

- **Ainda não há duelo entre duas pessoas.** Não existe servidor de partidas nem fila. Hoje se joga contra um rival automático. O Mestre repara no seu jeito de jogar ao longo do duelo, mas nenhum nível aprende de uma partida para a outra.
- **As 78 cartas têm pintura própria.** Cada uma foi pintada sozinha, em tamanho cheio: os 22 Regentes e os 56 Arcanos Menores. Nenhuma carta usa mais as pranchas antigas nem a gravura do naipe. A moldura dos Menores leva a cor do naipe: aço, vinho, bronze ou musgo.
- **O balanceamento passou por cinco revisões, só em simulação.** Os poderes dos Regentes foram reescritos para caber em uma frase, e a faixa de pontos entre eles, com o Eclipse, caiu de 38,5%–64,7% para 44,8%–54,5%. A segunda revisão trouxe o Presságio cumprido, porque preparar quase nunca compensava contra um rival mais atento. A terceira mexeu em quinze cartas, nove delas sempre piores que outra, e refez os três baralhos do livro para se enfrentarem em igualdade. A quarta deu preço aos dois caminhos da escolha, porque preparar tinha virado quase sempre a melhor jogada: o Presságio cumprido vale mais, quem prepara fica de guarda baixa, e dez cartas passaram a pagar pelo momento em que são jogadas, com as palavras *Sozinha* e *Contra* um naipe. A quinta trocou as contas parecidas por efeitos que criam viradas: 21 cartas e 13 Regentes foram reescritos, sem regra nova na rodada, e cada Regente ganhou um baralho pronto. Os 22 baralhos ficam entre 47% e 52% dos pontos uns contra os outros. O Mago, que não mudou, virou o Regente mais fraco e é o próximo a rever. Os números estão no [relatório de testes](ALMA-Testes-v0.3.md), vêm de um agente limitado e ainda pedem partidas entre pessoas.
- **Ainda não há música.** A partida tem efeitos sonoros, mas não tem trilha nem toques próprios de cura, vitória e derrota.
- **O Oráculo é simples.** Não há cartas invertidas nem tiragens maiores.
- **A leitura com IA depende do seu computador.** Ela não usa chave de API: o servidor local chama o [Claude Code](https://claude.com/claude-code) instalado e logado na sua máquina, e gasta o uso dessa conta. As três cartas e a pergunta são enviadas ao Claude. Sem o Claude Code, o resto do Oráculo funciona igual.
- **Construtor de baralhos, um Como jogar interativo e mais cenários** fazem parte do plano e ainda não foram feitos. Hoje o Como jogar é uma ficha de texto, e há quatro cenários.

## Regras, testes e direção de arte

| Documento | O que traz |
| --- | --- |
| [ALMA-Regras-v0.3.md](ALMA-Regras-v0.3.md) | Livro de regras: sequência da rodada, cálculo dos efeitos, os 56 Menores, os 22 Regentes, vitória e empate. |
| [ALMA-Testes-v0.3.md](ALMA-Testes-v0.3.md) | Relatório dos testes de mesa: 119.352 duelos simulados e 17.888.640 configurações de resolução verificadas. |
| [DIRECAO-DE-ARTE.md](DIRECAO-DE-ARTE.md) | A direção *Após a batalha*: pintura, leitura na mesa e como acrescentar uma carta. |

```bash
npm test            # regras, partidas completas contra o agente, frases das cartas, Oráculo e diário
npm run verificar   # repete a bateria de mesa, os duelos, os baralhos prontos, o livro e o relatório
```

`npm run verificar` sobrescreve a pasta `resultados/`. Para outra semente, use `SEED=123 npm run verificar`.

## Diário de partidas

Cada duelo jogado com `npm start` fica registrado nesta máquina, em `dados/partidas.jsonl`: o modo, os Regentes, as cartas de cada rodada, o que você escolheu, quanto tempo levou para decidir e como o duelo terminou. Serve para estudar o jogo com partidas de verdade, e não só com simulações. Nada sai do computador, e a pasta `dados/` não vai para o Git.

```bash
npm run partidas             # resultados, decisões, golpes, cartas e evolução por versão das regras
npm run partidas -- --lista  # um duelo por linha
```

Para jogar sem registrar, abra `partida.html?diario=nao` ou suba o servidor com `ALMA_DIARIO=nao npm start`. Para apagar o histórico, apague a pasta `dados/`.

## Por dentro do código

Tudo é HTML, CSS e JavaScript puro, em módulos ES, na pasta `web/`.

| Arquivo | Papel |
| --- | --- |
| `web/cartas.js` | Os 78 arcanos, com o texto impresso e o efeito de cada carta lado a lado. |
| `web/motor.js` | Jogadas legais, resolução simultânea da rodada, vitória e empate. |
| `web/duelo.js` | Uma partida completa contra o agente, sem tela. Serve à mesa e aos testes. |
| `web/roteiro.js` | A rodada resolvida contada em atos, na ordem em que a vida muda. Sem tela e coberto por testes. |
| `web/coreografia.js` | Encena esses atos na mesa: cartas, selos de ataque e escudo, golpes e barras de vida. |
| `web/bot.js` | Os quatro agentes dos testes de mesa e o rival da partida, em três níveis. |
| `web/baralhos.js` | Os 22 baralhos prontos do livro, um por Regente, e as composições sorteadas. |
| `web/partida.html`, `.css`, `.js` | A partida jogável: preparo, carta aberta, palco da rodada e janelas. |
| `web/mesa.css` | A mesa, a mão, o rodapé de fases e o saldo da rodada, em medidas que acompanham o tamanho da tela. |
| `web/eclipse.js`, `eclipse.css`, `eclipse.webp` | O Eclipse na mesa: o aviso das rodadas que faltam, a abertura na rodada 9 e a cobrança. |
| `web/cenarios.js` | Os cenários da mesa e o sorteio de um por duelo. |
| `web/diario.js` | O diário de partidas do lado da página: o que cada duelo registra e o envio ao servidor local. |
| `web/citacoes.js` | Uma frase para cada um dos 78 arcanos, mostrada na carta aberta. |
| `web/som.js`, `web/sons/` | Os efeitos sonoros da partida e o momento em que cada um toca. |
| `web/moldura.css` | A face das cartas com a moldura, igual na partida, no Oráculo e na vitrine. |
| `web/leituras.js` | Os 78 significados de leitura e as tiragens do Oráculo. |
| `web/oraculo.html`, `.css`, `.js` | A tela do Oráculo. |
| `web/index.html`, `titulo.css` | Tela de título. |
| `web/identidade.css` | Tipografia e controles compartilhados. |
| `web/vitrine.html`, `app.js`, `style.css` | A vitrine e o catálogo. |
| `web/arte.js`, `web/cartas/` | A pintura de cada carta, uma por arquivo em `web/cartas/`. O verso das cartas também fica ali. |
| `arte/` | Diários de produção das pinturas e do logo, com os pedidos usados. |
| `livro.js` | Gera o livro de regras a partir do catálogo. Edite o gerador, e não o arquivo gerado. |
| `testes/` | Casos de resultado esperado, partidas completas, varredura por simetria, duelos, baralhos prontos e relatório. |
| `resultados/` | Planilhas e resumos da última bateria de testes. |
| `oraculo-ia.js` | Monta o pedido da leitura com IA e chama o Claude Code local, sem ferramentas. |
| `diario-partidas.js`, `partidas.js` | Guardam e leem o diário em `dados/` e montam o relatório de `npm run partidas`. |
| `servidor.js` | Servidor local. Entrega só a pasta `web/`, repassa a leitura com IA e guarda o diário de partidas. |

## Créditos

As fontes Cinzel e Alegreya acompanham o projeto com as respectivas licenças em `web/fonts`.

Os efeitos sonoros são de Kenney Vleugels ([kenney.nl](https://kenney.nl)), dos pacotes Casino Audio e RPG Audio, em CC0. A lista dos arquivos está em `web/sons/licenca.txt`.

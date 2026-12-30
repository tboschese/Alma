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
  <img src="docs/regentes.jpg" alt="Oito dos 22 Regentes: A Temperança, O Diabo, A Torre, A Estrela, A Lua, O Sol, O Julgamento e O Mundo" width="100%">
</p>

## Jogar

Você precisa de [Node.js](https://nodejs.org) 20 ou superior. Não há nada para instalar.

```bash
git clone https://github.com/tboschese/Alma.git
cd Alma
npm start
```

Abra **http://127.0.0.1:4173/** para chegar ao título. Escolha **Jogar** para o duelo, **Oráculo** para uma leitura de tarô, **Como jogar** para a ajuda ou **Arcanos** para a vitrine. Encerre o servidor com Ctrl+C.

| | |
| --- | --- |
| <img src="docs/preparo.jpg" alt="Tela de preparo, com a escolha do Regente e do baralho"> | <img src="docs/partida.jpg" alt="Mesa da partida, com a mão e os selos de cada carta, as pilhas do Passado e os lugares dos Presságios"> |
| **Preparo.** Escolha seu Regente, o baralho e como o rival joga. | **Mesa.** Sua mão com os selos de cada carta, a pilha do Passado de cada lado e o lugar onde o Presságio espera. |
| <img src="docs/carta.jpg" alt="Carta aberta, com a pintura grande, os selos, o efeito, uma frase da carta e os dois momentos da jogada"> | <img src="docs/revelacao.jpg" alt="Revelação, com as cartas dos dois lados viradas e os selos de ataque, escudo e cura de cada um"> |
| **Carta aberta.** Um toque mostra a pintura, o efeito, uma frase da carta e os dois momentos, cada um com a previsão do que soma. | **Revelação.** As cartas viram juntas e cada lado soma ataque, escudo e cura à vista. |
| <img src="docs/oraculo.jpg" alt="Oráculo, com uma tiragem de três cartas: O Sol, A Torre e A Lua"> | <img src="docs/vitrine.jpg" alt="Vitrine, com a cena da rodada 4"> |
| **Oráculo.** Uma tiragem de três cartas, Passado, Presente e Futuro, com o texto de cada uma. | **Vitrine.** Uma cena fixa da rodada 4, com o catálogo dos 78 arcanos. |

## Como se joga

Os dois começam com **20 de vida**, um Regente e um baralho de 16 cartas diferentes, com pelo menos três de cada naipe. Cada um compra quatro cartas e mais uma no início de cada rodada.

1. **Escolha uma carta da mão.** O rival escolhe ao mesmo tempo, em segredo.
2. **Decida o momento.** *Jogar agora* usa o efeito nesta rodada. *Preparar Presságio* não faz nada agora: a carta fica à vista do rival e resolve na rodada seguinte, junto da carta que você jogar. Quem espera ganha 1 de ataque e 1 de escudo nessa rodada: é o **Presságio cumprido**.
3. **Revelação.** As escolhas aparecem juntas e os dois lados são calculados ao mesmo tempo. Ninguém age primeiro.

Dano tira vida do Regente rival. Escudo bloqueia dano só naquela rodada. Cura recupera vida até o limite de 20. Quem chegar a zero perde. Se os dois caírem juntos, vence quem ficou com mais vida, e a queda igual leva a uma rodada extra.

As regras completas, com os 78 textos e a ordem de cálculo, estão no [livro de regras](ALMA-Regras-v0.3.md).

## O que há no protótipo

- **Partida contra o rival automático.** Um duelo completo, com trilho de fases e ajuda *Como jogar*. Um toque abre a carta: a pintura grande, o efeito, uma frase dela e os dois momentos da jogada, cada um com a previsão do que soma. Por fora das cartas, selos mostram o ataque, o escudo, a cura e o custo daquela rodada. Cada lado da mesa tem a pilha do Passado, que abre para rever as cartas jogadas, e o lugar onde o Presságio espera. Ao fechar a jogada, a rodada é encenada passo a passo: as cartas vão à mesa, somam ataque, escudo e cura, golpeiam, e a vida de cada Regente muda à vista, com uma frase dizendo o que aconteceu. Dá para pular com um clique e para deixar as animações rápidas no Menu. Efeitos sonoros de carta, lâmina e metal acompanham cada passo, e o Menu desliga o som. O rival decide antes de você, só com o que está à vista.
- **Os 22 Regentes ilustrados**, cada um com seu poder.
- **Vitrine.** A escolha da rodada 4 entre usar a Lâmina da Vingança agora ou como Presságio, o catálogo pesquisável dos 78 arcanos e os estudos de direção de arte.
- **Oráculo.** Uma leitura tradicional de tarô, à parte do duelo e sem vencedor. Tire uma carta ou três (Passado, Presente e Futuro), só com os 22 Maiores ou com os 78 arcanos. Cada carta traz palavras-chave e um texto curto. Com as três cartas abertas, uma IA pode escrever a leitura das três juntas, à luz da sua pergunta. Nada é guardado.
- **Eclipse.** A partir da rodada 9 os dois perdem 3 de vida por rodada, e o duelo termina por queda em vez de acabar por falta de cartas. Faz parte da regra e vem ligado na partida.
- **Monte comum.** Modo em teste sem baralho montado: os dois compram de um único monte com os 56 Menores, e cada carta aparece uma vez no duelo. A regra está na seção 10 do livro.

## Estado do projeto

ALMA é um protótipo em teste, e não um jogo pronto.

- **Ainda não há duelo entre duas pessoas.** Não existe servidor de partidas nem fila. Hoje se joga contra o agente dos testes de mesa, que é limitado e não aprende.
- **As pinturas estão sendo refeitas, uma por carta.** Sete cartas já têm a pintura nova, em tamanho cheio. Os outros 20 Regentes e três Menores ainda vêm das pranchas antigas, e 48 dos 56 Menores usam a pintura do naipe.
- **O balanceamento passou por duas revisões, só em simulação.** Os poderes dos Regentes foram reescritos para caber em uma frase, e a faixa de pontos entre eles, com o Eclipse, caiu de 38,5%–64,7% para 45,5%–57,7%. A segunda revisão trouxe o Presságio cumprido, porque preparar quase nunca compensava contra um rival mais atento. Os números estão no [relatório de testes](ALMA-Testes-v0.3.md), vêm de um agente limitado e ainda pedem partidas entre pessoas.
- **Ainda não há música.** A partida tem efeitos sonoros, mas não tem trilha nem toques próprios de cura, vitória e derrota.
- **O Oráculo é simples.** Não há cartas invertidas nem tiragens maiores.
- **A leitura com IA depende do seu computador.** Ela não usa chave de API: o servidor local chama o [Claude Code](https://claude.com/claude-code) instalado e logado na sua máquina, e gasta o uso dessa conta. As três cartas e a pergunta são enviadas ao Claude. Sem o Claude Code, o resto do Oráculo funciona igual.
- **Construtor de baralhos e tutorial** fazem parte do plano e ainda não foram feitos.

## Regras, testes e direção de arte

| Documento | O que traz |
| --- | --- |
| [ALMA-Regras-v0.3.md](ALMA-Regras-v0.3.md) | Livro de regras: sequência da rodada, cálculo dos efeitos, os 56 Menores, os 22 Regentes, vitória e empate. |
| [ALMA-Testes-v0.3.md](ALMA-Testes-v0.3.md) | Relatório dos testes de mesa: 73.152 duelos simulados e 17.888.640 configurações de resolução verificadas. |
| [DIRECAO-DE-ARTE.md](DIRECAO-DE-ARTE.md) | A direção *Após a batalha*: pintura, leitura na mesa e como acrescentar uma carta. |

```bash
npm test            # regras, partidas completas contra o agente, frases das cartas e Oráculo
npm run verificar   # repete a bateria de mesa, os duelos, o livro e o relatório
```

`npm run verificar` sobrescreve a pasta `resultados/`. Para outra semente, use `SEED=123 npm run verificar`.

## Por dentro do código

Tudo é HTML, CSS e JavaScript puro, em módulos ES, na pasta `web/`.

| Arquivo | Papel |
| --- | --- |
| `web/cartas.js` | Os 78 arcanos, com o texto impresso e o efeito de cada carta lado a lado. |
| `web/motor.js` | Jogadas legais, resolução simultânea da rodada, vitória e empate. |
| `web/duelo.js` | Uma partida completa contra o agente, sem tela. Serve à mesa e aos testes. |
| `web/roteiro.js` | A rodada resolvida contada em atos, na ordem em que a vida muda. Sem tela e coberto por testes. |
| `web/coreografia.js` | Encena esses atos na mesa: cartas, selos de ataque e escudo, golpes e barras de vida. |
| `web/bot.js` | Os quatro agentes dos testes de mesa, usados também como rival. |
| `web/baralhos.js` | Baralhos iniciais do livro e composições sorteadas. |
| `web/partida.html`, `.css`, `.js` | A mesa jogável. |
| `web/citacoes.js` | Uma frase para cada um dos 78 arcanos, mostrada na carta aberta. |
| `web/som.js`, `web/sons/` | Os efeitos sonoros da partida e o momento em que cada um toca. |
| `web/moldura.css` | A face das cartas com a moldura, igual na partida, no Oráculo e na vitrine. |
| `web/leituras.js` | Os 78 significados de leitura e as tiragens do Oráculo. |
| `web/oraculo.html`, `.css`, `.js` | A tela do Oráculo. |
| `web/index.html`, `titulo.css` | Tela de título. |
| `web/identidade.css` | Tipografia e controles compartilhados. |
| `web/vitrine.html`, `app.js`, `style.css` | A vitrine e o catálogo. |
| `web/arte.js`, `web/cartas/` | Qual pintura cada carta usa: a própria, em `web/cartas/`, ou o recorte das pranchas antigas. O verso das cartas também fica ali. |
| `arte/` | Diários de produção das pinturas e do logo, com os pedidos usados. |
| `livro.js` | Gera o livro de regras a partir do catálogo. Edite o gerador, e não o arquivo gerado. |
| `testes/` | Casos de resultado esperado, partidas completas, varredura por simetria, duelos e relatório. |
| `resultados/` | Planilhas e resumos da última bateria de testes. |
| `oraculo-ia.js` | Monta o pedido da leitura com IA e chama o Claude Code local, sem ferramentas. |
| `servidor.js` | Servidor local. Entrega só a pasta `web/` e repassa a leitura com IA. |

## Créditos

As fontes Cinzel e Alegreya acompanham o projeto com as respectivas licenças em `web/fonts`.

Os efeitos sonoros são de Kenney Vleugels ([kenney.nl](https://kenney.nl)), dos pacotes Casino Audio e RPG Audio, em CC0. A lista dos arquivos está em `web/sons/licenca.txt`.

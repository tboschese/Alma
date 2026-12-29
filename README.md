# ALMA · Duelo de Arcanos

Protótipo v0.3 em português brasileiro. A vitrine reproduz uma escolha real da rodada 4. A partida deixa uma pessoa jogar um duelo completo contra um rival automático. O motor também simula duelos completos localmente. Este pacote não inclui servidor de partidas, fila competitiva nem duelo entre duas pessoas.

## Abrir no VS Code

1. Descompacte o ZIP e abra a pasta ALMA ou o arquivo ALMA.code-workspace.
2. Use Node.js 20 ou superior com npm. Não há dependências para instalar.
3. Pressione **F5** e escolha **ALMA · Abrir no navegador**. Também dá para iniciar pelo terminal da pasta. Execute `npm start` e abra [a prévia local](http://127.0.0.1:4173/). O servidor lê somente a pasta web. Encerre com Shift+F5 ou, no terminal, Ctrl+C.
4. Rode `npm test` para as regras e `npm run verificar` para repetir a bateria de mesa, os 73.152 duelos, o livro e o relatório. As mesmas tarefas estão em Terminal → Executar Tarefa no VS Code.

## Jogar uma partida

Na vitrine, clique em **Jogar**, ou abra [a partida](http://127.0.0.1:4173/partida.html) direto. Escolha seu Regente, o baralho e como o rival joga. Os baralhos podem ser sorteados por composição ou vir das três listas iniciais do livro. A cada rodada, selecione uma carta, escolha entre jogar agora e preparar um Presságio e trave a escolha em **Fechar jogada**. As cartas vão à mesa fechadas, viram juntas e os efeitos aparecem sobre a vida de cada lado. Clique, Enter ou Espaço pulam a animação. O trilho no rodapé mostra a rodada do duelo, onde o Eclipse começa e a fase atual. O saldo de fim de rodada dá acesso à revelação narrada e à conta completa. **Passado** guarda todas as rodadas. O rival é o agente dos testes de mesa. Ele decide antes de você, só com o que está à vista, e não aprende. Use a partida para testar a compreensão das regras e o ritmo, não o balanceamento. As cartas sem pintura aparecem com o texto da regra. O Eclipse já vem marcado, para o duelo terminar por queda e não por falta de cartas. Em **Seu baralho**, a opção **Monte comum** é uma variante experimental sem baralho fixo: os dois compram de um único monte com os 56 Menores. Ela não está no livro de regras.

## O que experimentar

- Na mesa, clique em uma carta de Regente ao lado da vida. O botão **Ver os 22** abre o conjunto completo. Cada um tem uma ilustração e um poder. A carta de Regente fica fora do baralho.
- Selecione a Lâmina da Vingança. Compare jogar imediatamente e preparar. Os dois botões resolvem a mesma rodada contra o mesmo adversário. O resultado não avança para uma partida livre. As outras quatro cartas da mão abrem a descrição.
- Clique em **Passado** e escolha um jogador para conferir os efeitos efetivos. Use **Arcanos** para pesquisar os 78 textos. Busque por **Seis de Espadas** ou por **Lâmina da Vingança** para encontrar a mesma carta. A identificação do tarô sempre acompanha o título de combate. Use o X para voltar à mesa.
- **Arte** compara Noite estelar, Ruínas, Dourado e Após a batalha. Após a batalha é a edição principal. Os estudos anteriores permitem comparar a arte da Lâmina. **Aa** alterna os títulos. Clique na pintura para ampliar, arraste e use os botões de zoom.
- Os 22 Regentes e os 5 Menores da cena receberam pinturas na direção Após a batalha. Há regras para os outros 51 Menores no catálogo. A arte individual deles está em aberto. O logotipo, o vale, os versos, a mão, o Presságio e os Regentes são elementos separados da mesa.

## Código e regras

- **web/cartas.js** concentra as regras curtas e os efeitos. IDs 0 a 55 indexam os Menores. IDs 0 a 21 indexam os Regentes em lista separada.
- **web/motor.js** calcula jogadas legais, troca do Louco, resolução e vitória. A função resolver pressupõe escolhas normalizadas. Para validar mão e estoque, use opcoes e aplicar antes de resolver.
- **web/duelo.js** conduz a partida contra o agente, sem tela. **web/partida.js**, partida.html e partida.css são a mesa jogável. **web/bot.js** guarda os agentes, usados também por testes/duelos.js. **web/baralhos.js** guarda as listas iniciais e as composições.
- **web/arte.js** guarda a posição de cada pintura nas pranchas, para a vitrine e para a partida.
- **web/app.js** controla a amostra, o catálogo e as variações visuais. As imagens completas ficam em web. As pranchas de ilustração são enquadradas por CSS. O texto permanece selecionável no catálogo.
- **livro.js** gera ALMA-Regras-v0.3.md. Edite o gerador e o catálogo para preservar mudanças na próxima execução. ALMA-Regras-v0.2.md permanece como referência.
- **testes/** contém casos de resultado esperado, partidas completas contra o agente, varredura por simetria, duelos e relatório. Verifique ALMA-Testes-v0.3.md antes de interpretar o balanceamento.
- **resultados/** guarda as duas variantes, todas as partidas resumidas, o uso de cartas e uma partida detalhada por variante. As listas estão em ordem de compra. Para outra semente no Mac, rode `SEED=123 npm run verificar`. O comando sobrescreve os resultados locais. Duplique a pasta se quiser guardar uma comparação.
- Fontes Cormorant Garamond e DM Sans incluídas com licenças em web/fonts. As referências enviadas para orientar as novas ilustrações não foram anexadas como recursos de produção.

## Próxima etapa

Validar as regras com duas pessoas. Revisar os poderes com maior diferença de pontuação antes de fechar o baralho competitivo. A variante Eclipse permanece opcional.

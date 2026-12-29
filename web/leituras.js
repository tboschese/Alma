import {regentes,menores} from './cartas.js'
import {embaralhar} from './baralhos.js'
// Oráculo: leitura tradicional de tarô, separada do duelo. Nada aqui usa efeitos de combate,
// vida ou vencedor. Cada entrada traz três palavras-chave e um texto curto.
// A ordem acompanha web/cartas.js: 22 Maiores, depois Espadas, Copas, Ouros e Paus, do Ás ao Rei.
export const maiores=[
 ['começo, salto, confiança','Um começo sem garantias. Algo novo pede o primeiro passo antes que você tenha todas as respostas.'],
 ['vontade, recursos, ação','As ferramentas já estão na mesa. Falta decidir e começar.'],
 ['intuição, silêncio, segredo','Nem tudo se resolve falando ou agindo. Escute o que você já sabe e ainda não admitiu.'],
 ['abundância, cuidado, criação','Tempo de nutrir e deixar crescer. O que recebe atenção e paciência dá fruto.'],
 ['estrutura, autoridade, limite','Ordem e responsabilidade sustentam o que você quer construir. Defina o limite e mantenha-o.'],
 ['tradição, ensino, pertencimento','Há sabedoria em quem veio antes. Procure um mestre, um rito ou uma comunidade, e veja o que ainda faz sentido seguir.'],
 ['escolha, vínculo, valores','Uma escolha que revela quem você é. Decidir por alguém ou por algo significa abrir mão do resto.'],
 ['direção, disciplina, conquista','Avanço conquistado com vontade firme. Forças opostas só puxam juntas quando você segura as rédeas.'],
 ['coragem, paciência, domínio de si','A força pedida aqui é mansa. Acolher o próprio medo adianta mais do que gritar com ele.'],
 ['recolhimento, busca, prudência','Hora de se afastar do barulho. A resposta vem devagar, com a luz pequena que você carrega.'],
 ['ciclo, mudança, acaso','O que estava em cima desce e o que estava embaixo sobe. A virada não depende de você. O modo de atravessá-la, sim.'],
 ['equilíbrio, verdade, consequência','Cada ato pede sua conta. Olhe os fatos com honestidade e decida de cabeça fria.'],
 ['pausa, entrega, outro olhar','Parar também é um movimento. Visto de cabeça para baixo, o problema mostra o que escondia.'],
 ['fim, transformação, passagem','Algo terminou e pede despedida. O espaço que fica pertence ao que vem depois.'],
 ['medida, mistura, cura','Nem tudo, nem nada. Combine os opostos aos poucos até achar a dose certa.'],
 ['apego, excesso, sombra','Uma corrente que você mesmo ajuda a segurar. Reconhecer o desejo ou o hábito que prende é o começo da saída.'],
 ['ruptura, revelação, queda','O que foi erguido sobre base falsa desaba de uma vez. Dói, e mostra o que era verdade.'],
 ['esperança, calma, renovação','Depois da tempestade, o céu limpo. Confie de novo, sem pressa, e deixe a ferida fechar.'],
 ['ilusão, medo, sonho','O caminho está mal iluminado e as formas enganam. Avance com cuidado e desconfie das certezas da noite.'],
 ['alegria, clareza, vitalidade','Tudo fica visível e leve. Aproveite o calor e compartilhe o que deu certo.'],
 ['chamado, despertar, acerto de contas','Uma voz pede que você se levante e responda. É hora de rever o que passou, perdoar e recomeçar de olhos abertos.'],
 ['conclusão, plenitude, integração','Um ciclo se fecha inteiro. Reconheça o caminho percorrido antes de abrir a próxima porta.']
]
export const menoresLidos=[
 // Espadas: a mente, a palavra e o conflito
 ['clareza, verdade, decisão','Uma ideia corta a confusão. Use essa lucidez para dizer o que precisa ser dito.'],
 ['impasse, trégua, olhos vendados','Duas opções se equilibram e você evita olhar para elas. A paz dura enquanto a decisão for adiada.'],
 ['mágoa, perda, verdade que dói','Uma dor que precisa ser sentida para passar. Dar nome à ferida já é parte da cura.'],
 ['descanso, recolhimento, recuperação','Baixe as armas por um tempo. O corpo e a cabeça pedem silêncio antes do próximo passo.'],
 ['conflito, vitória vazia, orgulho','Ganhar a discussão pode custar mais do que perder. Pergunte o que vale a pena levar da briga.'],
 ['travessia, afastamento, alívio','Você deixa águas agitadas rumo a outras mais calmas. A tristeza vai junto no barco e fica mais leve no caminho.'],
 ['astúcia, segredo, atalho','Alguém tenta sair levando mais do que deveria. Veja se a esperteza não esconde uma fuga.'],
 ['prisão, dúvida, impotência','As amarras são mais frouxas do que parecem. O que prende é a crença de que não há saída.'],
 ['angústia, insônia, culpa','O medo cresce no escuro e dentro da cabeça. Dito em voz alta, costuma ser menor.'],
 ['fim doloroso, esgotamento, fundo do poço','O pior já aconteceu. Ali não há mais o que perder, e o dia começa a clarear.'],
 ['curiosidade, vigilância, mente inquieta','Vontade de saber e de testar ideias. Observe bem antes de falar.'],
 ['pressa, ímpeto, franqueza','Uma investida direta e veloz. A coragem é real. Falta olhar para onde se corre.'],
 ['lucidez, independência, palavra franca','Alguém que enxerga sem ilusão e fala sem rodeio. A experiência ensinou a separar afeto de engano.'],
 ['razão, autoridade, juízo','Decisão tomada com critério e distância. A regra vale para todos, a começar por quem a dita.'],
 // Copas: os sentimentos e os vínculos
 ['amor, emoção nova, abertura','O coração transborda. Um sentimento novo pede para ser recebido.'],
 ['encontro, parceria, reciprocidade','Dois que se reconhecem e se oferecem por igual. Um vínculo nasce ou se renova.'],
 ['celebração, amizade, comunidade','Motivo para brindar com quem está perto. A alegria cresce quando é dividida.'],
 ['tédio, apatia, recusa','Você olha tanto para o que falta que não vê o que é oferecido. Levante os olhos.'],
 ['luto, arrependimento, perda','Três taças caíram e duas continuam de pé. Chore o que se foi e depois vire-se para o que ficou.'],
 ['lembrança, infância, ternura','O passado volta com doçura. Há um presente nele, desde que você não tente morar lá.'],
 ['fantasia, possibilidades, ilusão','Muitas promessas brilham ao mesmo tempo. Nem todas são reais. Escolha uma e teste.'],
 ['partida, busca, desapego','Você deixa para trás o que já não preenche. Ir embora dá trabalho, e ficar custaria mais.'],
 ['satisfação, desejo atendido, prazer','O que você queria está ao alcance. Aproveite sem culpa e sem exagero.'],
 ['harmonia, família, plenitude','Afeto firme e casa em paz. A felicidade aqui é a de todos juntos.'],
 ['sensibilidade, recado, imaginação','Uma notícia ou um gesto terno chega de surpresa. Receba com a curiosidade de quem ainda se encanta.'],
 ['convite, romance, idealismo','Alguém chega com uma proposta feita de sentimento. É bonita de ouvir. Veja se ela se sustenta.'],
 ['empatia, acolhimento, intuição','Quem sente o que o outro sente e sabe cuidar. Atenção para não se perder na emoção alheia.'],
 ['maturidade, generosidade, calma','Sentir fundo e manter o prumo. Aconselha sem julgar e fica sereno na tormenta.'],
 // Ouros: o trabalho, o corpo e o sustento
 ['oportunidade, semente, prosperidade','Uma chance concreta aparece. Plantada agora e bem cuidada, vira sustento.'],
 ['equilíbrio, adaptação, jogo de cintura','Duas demandas ao mesmo tempo, e você dá conta mantendo o ritmo. Só não acrescente uma terceira.'],
 ['ofício, colaboração, reconhecimento','Trabalho bem-feito e em conjunto. Sua habilidade é vista por quem entende.'],
 ['posse, segurança, avareza','Segurar com força protege e também imobiliza. Veja o que você guarda por necessidade e o que guarda por medo.'],
 ['escassez, exclusão, aperto','Tempo de frio e de pouco. Há uma porta iluminada por perto: peça ajuda.'],
 ['generosidade, troca, partilha','Dar e receber na medida justa. Repare de que lado da balança você está agora.'],
 ['espera, avaliação, paciência','Você plantou e o fruto ainda amadurece. Pare, olhe o que cresceu e decida onde seguir investindo.'],
 ['dedicação, aprendizado, capricho','Repetir até ficar bom. O progresso vem peça por peça, sem atalho.'],
 ['independência, conforto, colheita','Você desfruta do que construiu com o próprio esforço. Permita-se o descanso merecido.'],
 ['herança, estabilidade, legado','Riqueza que atravessa gerações: bens, casa, história. Pense no que você recebeu e no que vai deixar.'],
 ['estudo, plano, primeiro passo','Um projeto começa pequeno e sério. Aprenda o ofício antes de querer o resultado.'],
 ['constância, método, confiança','Devagar e sempre. Quem faz o trabalho todo dia chega, mesmo sem brilho.'],
 ['cuidado prático, fartura, aconchego','Quem transforma recursos em bem-estar para si e para os seus. Pé no chão e mesa posta.'],
 ['solidez, prosperidade, provisão','O sucesso material conquistado e bem administrado. Uma segurança que permite ser generoso.'],
 // Paus: a vontade, o fogo e a criação
 ['impulso, inspiração, início','Uma centelha acende. A vontade está aí. Dê a ela uma direção.'],
 ['planejamento, visão, decisão','Você tem o mundo na mão e olha o horizonte. Falta escolher entre ficar no seguro e partir.'],
 ['expansão, espera ativa, horizonte','Os navios já saíram. O plano está em andamento e os primeiros resultados vêm chegando.'],
 ['festa, lar, conquista comum','Uma etapa cumprida merece celebração. Há chão firme e gente querida por perto.'],
 ['disputa, competição, atrito','Muita gente querendo ter razão ao mesmo tempo. O embate pode ser treino, se ninguém o levar a sério demais.'],
 ['vitória, reconhecimento, confiança','Você é visto e aplaudido pelo que fez. Receba o louro sem esquecer quem ajudou.'],
 ['defesa, firmeza, resistência','Você está em posição mais alta e sob pressão. Sustente aquilo em que acredita.'],
 ['rapidez, notícia, movimento','Tudo se acelera de repente. As coisas chegam ao destino. Acompanhe o ritmo.'],
 ['persistência, cautela, último fôlego','Cansado e ainda de pé. Falta pouco: poupe forças e continue atento.'],
 ['sobrecarga, dever, peso','Você carrega mais do que precisa. Veja o que dá para dividir ou largar antes de chegar.'],
 ['entusiasmo, descoberta, mensagem','Uma ideia nova empolga. Explore sem medo de parecer iniciante.'],
 ['aventura, paixão, impulsividade','Energia de sobra e pressa de partir. Ótimo para começar, difícil para terminar.'],
 ['carisma, calor, confiança','Presença que anima e atrai. Sabe o que quer e não pede licença para brilhar.'],
 ['liderança, visão, ousadia','Quem enxerga longe e leva os outros junto. Lidera pelo exemplo e assume o risco.']
]
// Cada posição tem um nome e a pergunta que a carta responde ali.
export const tiragens={
 uma:{nome:'Uma carta',posicoes:[['Conselho','Uma imagem para levar com você hoje.']]},
 tres:{nome:'Três cartas',posicoes:[
  ['Passado','O que não pode ser desfeito.'],
  ['Presente','O que exige uma escolha.'],
  ['Futuro','O que ainda pode ser escrito.']
 ]}
}
// n de 0 a 21 é um Arcano Maior. De 22 a 77, um Menor, na ordem de web/cartas.js.
// O Menor aparece só com o nome do tarô. O nome de combate pertence ao duelo.
export function arcano(n){
 if(!Number.isInteger(n)||n<0||n>77)throw Error('Arcano desconhecido.')
 const maior=n<22,id=maior?n:n-22
 const [chaves,texto]=(maior?maiores:menoresLidos)[id]
 const k=maior?regentes[id]:menores[id]
 return {n,maior,id,nome:maior?k.nome:k.valor+' de '+k.naipe,numero:maior?k.valor:null,naipe:maior?null:Math.floor(id/14),chaves,texto,arte:maior?id:'m'+id}
}
// Embaralha o baralho pedido e entrega uma carta por posição, sem repetir.
export function tirar(tipo,{completo=false,sorteio=Math.random}={}){
 const t=tiragens[tipo]
 if(!t)throw Error('Tiragem desconhecida.')
 const monte=embaralhar(Array.from({length:completo?78:22},(_,i)=>i),sorteio)
 return t.posicoes.map(([posicao,nota],i)=>({posicao,nota,carta:arcano(monte[i])}))
}

import {regentes,menores,naipes} from './cartas.js'
import {suit,acao,base,CUMPRIDO,GUARDA_BAIXA,DESPERTAR} from './motor.js'
import {quadro} from './arte.js'
import {iniciais,composicoes,sortear,embaralhar} from './baralhos.js'
import {novoDuelo,jogadas,jogar,previsao,parcela,parcelaRival,aceitarDestino,oculto} from './duelo.js'
import {encenar,escudoSvg} from './coreografia.js'
import {parcelas} from './roteiro.js'
import {mostrarCeu,abrirEclipse} from './eclipse.js'
import {citacoesMenores,citacoesRegentes} from './citacoes.js'
import {som,somLigado,alternarSom} from './som.js'
import {guia} from './guia.js'
import {modos} from './modos.js'
import {cenarios,cenario,sortearCenario} from './cenarios.js'
import {diarioDaPagina,antesDaJogada} from './diario.js'
// Tela da partida contra o agente. As regras ficam em duelo.js e motor.js.
const $=id=>document.getElementById(id)
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const tarot=k=>k.valor+' de '+k.naipe
const nome=id=>menores[id].nome
const vida=n=>String(n).replace('-','−')
// Destaca nos textos o que é dano, escudo, cura, escudo ignorado e custo de vida.
const marca=/\b[Cc]aus(?:a|ou) \d+(?: de dano)?|\d+ de dano|\d+ de ataque|ignor(?:am|a|e) (?:(?:até )?\+?\d+ de escudo(?: adiciona(?:l|is))?|todo o escudo)|[Cc]oncede \d+(?: de escudo)?|\d+ de escudo|perde \d+ de vida|custa \d+ de vida|[Rr]ecuper[ae] \d+(?: de vida)?|[Rr]ouba \d+ de vida|\d+ de cura/g
// As três palavras que se repetem nas cartas ganham peso, para a condição saltar aos olhos.
const palavra=/\bSozinha\b|\bContra (?:Espadas|Copas|Ouros|Paus|um Presságio em resolução)|\bComo Presságio\b/g
const cor=t=>t.replace(marca,m=>'<i class="k '+(/ignor/.test(m)?'fura':/perde|custa/.test(m)?'custo':/dano|ataque|[Cc]aus/.test(m)?'dano':/escudo|[Cc]oncede/.test(m)?'escudo':'cura')+'">'+m+'</i>').replace(palavra,m=>'<b class="pal">'+m+'</b>')
// Quanto escudo o ataque atravessa. Há cartas que atravessam tudo.
const TUDO=90,furo=p=>p>=TUDO?'todo o escudo':p+' de escudo'
const icone=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
// Presságio cumprido: o que a rodada ganha quando o Presságio resolve.
const bonus=cor(CUMPRIDO.a+' de ataque e '+CUMPRIDO.b+' de escudo')
const seloBonus='<span class="bonus"><span class="dano">+'+CUMPRIDO.a+' ataque</span> · <span class="escudo">+'+CUMPRIDO.b+' escudo</span></span>'
// Guarda baixa: o risco de preparar. Se o rival atacar na mesma rodada, o golpe dele vale mais.
const riscoPreparo='Guarda baixa: golpe do <span style="white-space:nowrap">rival <span class="dano">+'+GUARDA_BAIXA+'</span></span>'
const anunciar=texto=>{$('leitor').textContent=texto}
const panel=$('panel'),inside=$('inside')
let S=null,cfg=null,ui={sel:null,troca:null}
// O diário guarda o que acontece em cada duelo, para estudar o jogo depois (web/diario.js). Fica só nesta máquina.
const diario=diarioDaPagina(()=>S)
function popup(title,html){
 $('titulo').textContent=title;inside.innerHTML=html
 if(!panel.open)panel.showModal()
 else panel.querySelector('.close').focus({preventScroll:true})
 panel.scrollTop=0
}
panel.querySelector('.close').onclick=()=>panel.close()
panel.addEventListener('click',e=>{if(e.target!==panel)return;const b=panel.getBoundingClientRect();if(e.clientX>b.right||e.clientX<b.left||e.clientY<b.top||e.clientY>b.bottom)panel.close()})
function acoes(...pares){
 const box=el('div','acoes')
 for(const [rotulo,fn] of pares){const b=el('button','action',rotulo);b.onclick=fn;box.append(b)}
 inside.append(box)
}

// A pintura própria tem prioridade sobre a gravura compartilhada do naipe.
function carta(id,mini=false){
 const k=menores[id]
 const q=quadro('m'+id,mini?{}:{alto:tarot(k),rodape:k.nome})
 if(q)return q
 const f=el('div',mini?'face mini':'face')
 f.dataset.naipe=suit(id)
 f.append(el('span','reliquia'))
 if(!mini)f.append(el('span','rank',tarot(k)),el('span','quiet',k.nome))
 return f
}
// Selos do que a carta soma, com os símbolos do palco. Ficam do lado de fora da carta.
// v é a parcela da carta na rodada em curso. O selo acende quando a situação pôs o valor acima da base.
const medidas=[['a','blade','dano','ataque'],['p','pierce','fura','ignora escudo'],['b','shield','escudo','escudo'],
 ['h','heart','cura','cura'],['t','chalice','cura','rouba vida'],['d','drop','custo','custo']]
function valores(id,v,grande){
 const b=base(id),box=el(grande?'div':'span',grande?'medidas':'valores')
 box.setAttribute('aria-hidden','true')
 for(const [k,simbolo,classe,rotulo] of medidas){
  if(!v?.[k])continue
  const tudo=k==='p'&&v.p>=TUDO,n=tudo?'tudo':v[k]
  const tom=classe+(v[k]>(b[k]||0)?' aceso':'')+(k==='b'&&v.r?' reflete':'')+(tudo?' tudo':'')
  box.append(grande?el('div','selo '+tom,'<span class="miolo">'+(k==='b'?escudoSvg:icone(simbolo))+'<b>'+n+'</b></span><small>'+(k==='b'&&v.r?'escudo que reflete':tudo?'ignora o escudo':rotulo)+'</small>'):
   el('i',tom,icone(simbolo)+'<b>'+n+'</b>'))
 }
 return box
}
// A jogada que resolve a carta agora, com o Presságio ou a troca que já estiverem na mesa.
function lance(id){
 const ops=jogadas(S)
 return ui.troca!=null?ops.find(o=>o.swap&&o.fore===ui.troca&&o.now===id):ops.find(o=>!o.swap&&o.now===id)
}
// Carta aberta. A carta cresce de onde estava e mostra o que faz e a frase dela.
// Se vier da mão, traz também os momentos da jogada. O rodapé fica de fora: é nele que a jogada se fecha.
const aberta=$('aberta')
const reduzido=matchMedia('(prefers-reduced-motion: reduce)')
let lente=null,saida=[]
const atras=()=>[document.querySelector('.topo'),$('preparo'),$('mesa'),$('turno'),$('saldo')]
const retangulo=no=>no.getBoundingClientRect()
function deslocamento(de,para){
 const x=de.left+de.width/2-para.left-para.width/2
 const y=de.top+de.height/2-para.top-para.height/2
 return 'translate('+x+'px,'+y+'px) scale('+de.width/para.width+')'
}
function fichaMenor(id,lugar,v){
 const k=menores[id],[frase,voz]=citacoesMenores[id]
 return {face:carta(id),naipe:suit(id),sobre:tarot(k)+(lugar?' · '+lugar:''),nome:k.nome,texto:k.texto,frase,voz,selos:v&&valores(id,v,true)}
}
function fichaRegente(i,papel='Regente'){
 const g=regentes[i]
 return {face:quadro(i,{alto:g.valor}),sobre:'Arcano Maior '+g.valor+' · '+papel,nome:g.nome,poder:g.poder,texto:g.texto,frase:citacoesRegentes[i][0]}
}
function soltarOrigem(){
 for(const n of document.querySelectorAll('.fora'))n.classList.remove('fora')
}
// itens são as cartas que dá para percorrer sem fechar. ficha(item) descreve a carta,
// extras(leitura,item) acrescenta o que só aquele lugar tem e origem(item) aponta de onde ela saiu.
function abrir(itens,i,ficha,extras,origem){
 for(const a of saida)a.cancel()
 saida=[]
 aberta.classList.remove('saindo')
 const de=origem(itens[i])
 lente={itens,i,ficha,extras,origem,volta:document.activeElement}
 for(const p of atras())p.inert=true
 aberta.hidden=false
 folhear(0,de&&retangulo(de))
}
// passo muda de carta. de é o lugar de onde a carta chega. quieto redesenha sem animar.
function folhear(passo,de,quieto){
 const l=lente
 if(!quieto)som('abrir')
 l.i=(l.i+passo+l.itens.length)%l.itens.length
 const item=l.itens[l.i],f=l.ficha(item)
 if(passo&&l.mao)diario.abriu(item)
 const estampa=el('div','estampa'),leitura=el('div','leitura',
  '<small class="rot">'+f.sobre+'</small><h2 id="abertaNome">'+f.nome+'</h2>'+(f.poder?'<h3>'+f.poder+'</h3>':'')+
  '<p class="regra">'+cor(f.texto)+'</p><figure class="citacao"><blockquote>“'+f.frase+'”</blockquote>'+
  (f.voz?'<figcaption>'+f.voz+'</figcaption>':'')+'</figure>')
 if(f.naipe!=null)leitura.dataset.naipe=f.naipe
 estampa.append(f.face)
 if(f.selos?.childElementCount)estampa.append(f.selos)
 const folha=el('div','folha')
 folha.append(estampa,leitura)
 const sair=el('button','sair',icone('cross'))
 sair.setAttribute('aria-label','Fechar a carta')
 sair.onclick=()=>fecharAberta()
 aberta.replaceChildren(folha,sair)
 if(l.itens.length>1)for(const [classe,sentido,rotulo] of [['ant',-1,'Carta anterior'],['prox',1,'Próxima carta']]){
  const b=el('button','vizinha '+classe,icone('arrow'))
  b.setAttribute('aria-label',rotulo)
  b.onclick=()=>folhear(sentido)
  aberta.append(b)
 }
 l.extras?.(leitura,item)
 soltarOrigem()
 l.origem(item)?.classList.add('fora')
 aberta.scrollTop=0
 ;(leitura.querySelector('.momento[aria-pressed=true]')||leitura.querySelector('.momento,.action:enabled')||sair).focus({preventScroll:true})
 if(quieto||reduzido.matches||!aberta.animate)return
 if(de){
  aberta.animate([{opacity:0},{opacity:1}],{duration:220,pseudoElement:'::before'})
  f.face.animate([{transform:deslocamento(de,retangulo(f.face))},{transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.75,.2,1)'})
  f.selos?.animate([{opacity:0},{opacity:1}],{duration:260,delay:160,fill:'backwards'})
  leitura.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:280,delay:120,fill:'backwards'})
 }else folha.animate([{opacity:0,transform:'translateX('+passo*22+'px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})
}
// foco diz quem recebe o foco. Sem ele, volta para quem abriu a carta. seco fecha sem animar.
function fecharAberta(foco,seco){
 if(!lente)return
 const l=lente,alvo=l.origem(l.itens[l.i]),face=aberta.querySelector('.estampa').firstChild
 lente=null
 for(const p of atras())p.inert=false
 const limpar=()=>{
  if(lente)return
  for(const a of saida)a.cancel()
  saida=[]
  aberta.classList.remove('saindo')
  aberta.hidden=true
  aberta.replaceChildren()
  soltarOrigem()
 }
 if(l.mao&&S&&!S.fim)desenharEscolha()
 ;(foco||(l.volta?.isConnected&&!l.volta.disabled?l.volta:alvo?.closest('button'))||fechar).focus({preventScroll:true})
 if(seco||reduzido.matches||!aberta.animate){limpar();return}
 // A carta volta para o lugar dela, que fica vazio até ela chegar.
 soltarOrigem()
 alvo?.scrollIntoView({block:'nearest',inline:'nearest'})
 alvo?.classList.add('fora')
 aberta.classList.add('saindo')
 const some=[{opacity:1},{opacity:0}]
 saida=[aberta.animate(some,{duration:200,pseudoElement:'::before',fill:'forwards'})]
 for(const n of aberta.querySelectorAll('.leitura,.medidas,.sair,.vizinha'))saida.push(n.animate(some,{duration:120,fill:'forwards'}))
 const volta=alvo?face.animate([{transform:'none'},{transform:deslocamento(retangulo(alvo),retangulo(face))}],{duration:230,easing:'cubic-bezier(.4,0,.5,1)',fill:'forwards'}):
  face.animate(some,{duration:200,fill:'forwards'})
 saida.push(volta)
 volta.onfinish=limpar
}
aberta.addEventListener('click',e=>{if(e.target===aberta)fecharAberta()})
document.addEventListener('keydown',e=>{
 if(!lente||panel.open)return
 if(e.key==='Escape'){e.preventDefault();fecharAberta()}
 else if(lente.itens.length>1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();folhear(e.key==='ArrowLeft'?-1:1)}
})
// No toque, arrastar a carta para o lado passa para a vizinha.
let arrasto=null
aberta.addEventListener('pointerdown',e=>{arrasto=e.pointerType==='mouse'?null:[e.clientX,e.clientY]})
aberta.addEventListener('pointerup',e=>{
 if(!arrasto||!lente||lente.itens.length<2)return
 const dx=e.clientX-arrasto[0],dy=e.clientY-arrasto[1]
 arrasto=null
 if(Math.abs(dx)>56&&Math.abs(dx)>2*Math.abs(dy))folhear(dx<0?1:-1)
})
// Presságio à vista: lugar diz de quem é, estado diz quando resolve.
function verCarta(id,lugar,estado,origem,v){
 abrir([id],0,i=>fichaMenor(i,lugar,v),estado?l=>l.append(el('p','estado',estado)):null,()=>origem?.isConnected?origem:null)
}
function verRegente(i,marcas=[],papel='Regente',origem=null){
 abrir([i],0,k=>fichaRegente(k,papel),marcas.length?l=>l.append(el('div','marcas',marcas.join('<br>'))):null,()=>origem?.isConnected?origem:null)
}

// Preparo
// Os três Regentes que ilustram o modo do livro no menu: O Mago, O Imperador e O Sol.
const amostraLivro=[1,4,19]
const pre={reg:4,modo:null,ids:[]}
const faixaRegentes=$('regentes')
// Como o rival joga, no valor "plano:ruído" (bot.js): três níveis do agente que imagina a sua mão e aprende com o seu jeito
// de jogar, e os três estilos fixos, para treino. O Adepto vem escolhido.
const rivais=[['4:1.5','Aprendiz · erra bastante'],['4:0.6','Adepto · às vezes hesita'],['4:0','Mestre · prevê sua jogada']]
const treinos=[['0:0','Imediato · nunca prepara'],['2:0','Sempre preparar · se puder'],['3:0','Sorteio · ao acaso']]
// Atalho de conferência: partida.html?mao=3 (ou 4) joga com a mão menor. A mesa é pensada para 5: quatro e a compra da rodada.
const maoPedida=()=>{const n=+new URLSearchParams(location.search).get('mao');return n===3||n===4?n:5}

function painelModo(modo){
 const b=el('button','modo '+modo.id)
 const cena=el('span','amostra')
 cena.setAttribute('aria-hidden','true')
 if(modo.id==='sorteado'){
  for(const id of [14,8,5,45,30])cena.append(carta(id,id!==5))
 }else{
  for(const id of modo.id==='livro'?amostraLivro:[0,2]){
   cena.append(quadro(id,{alto:regentes[id].valor}))
  }
  if(modo.id==='comum')cena.append(el('span','pilhaComum'))
 }
 b.append(cena,el('strong',null,modo.nome),el('span','chamada',modo.chamada),
  el('span','resumo',modo.resumo),el('span','detalhe',modo.detalhe))
 b.onclick=()=>escolherModo(modo)
 return b
}

function escolherModo(modo){
 const sorteado=modo.id==='sorteado'
 pre.modo=modo.id
 pre.ids=regentes.map(g=>g.id)
 $('modoAtual').textContent=modo.nome
 $('composicao').hidden=$('notaBaralho').hidden=!sorteado
 $('eclipse').parentElement.hidden=modo.id==='comum'
 $('eclipseComum').hidden=modo.id!=='comum'
 $('modos').hidden=true
 $('escolha').hidden=false
 faixaRegentes.replaceChildren(...pre.ids.map(i=>{
  const g=regentes[i],op=el('div','retrato')
  op.id='regente'+i
  op.setAttribute('role','option')
  op.setAttribute('aria-label',g.valor+' · '+g.nome)
  op.append(quadro(i,{alto:g.valor}))
  return op
 }))
 marcarRegente(pre.reg)
 mostrarEscolha()
}

function notaBaralho(){
 const tipo=$('meuBaralho').value.slice(2)
 const quantidades=composicoes[tipo]
 const resumo=quantidades?quantidades.map((n,i)=>n+'\u00a0'+naipes[i]).join(', '):'Pelo menos 3 cartas de cada naipe.'
 $('notaBaralho').textContent=resumo
 const titulo=tipo===guia[pre.reg].baralho?'Baralho sugerido':'Seu baralho'
 $('sugestao').innerHTML='<strong>'+titulo+': '+tipo+'</strong><span>'+resumo+'</span>'
}

function marcarRegente(id){
 pre.reg=id
 const g=regentes[id],d=guia[id]
 // Ao comparar as combinações, conserve a posição mesmo que o estilo ocupe mais linhas.
 const painel=$('guia')
 const deslocamento=painel.scrollTop?painel.scrollTop-$('combinacoes').offsetTop:null
 for(const op of faixaRegentes.children)op.setAttribute('aria-selected',op.id==='regente'+id)
 faixaRegentes.setAttribute('aria-activedescendant','regente'+id)
 const n=pre.ids.indexOf(id)+1
 $('posicao').textContent=n+' / '+pre.ids.length
 if((n===1&&document.activeElement===$('anterior'))||
    (n===pre.ids.length&&document.activeElement===$('proximo')))faixaRegentes.focus({preventScroll:true})
 $('anterior').disabled=n===1
 $('proximo').disabled=n===pre.ids.length
 $('nomeRegente').textContent=g.nome
 $('poder').innerHTML='<h3>Poder</h3><h4>'+g.poder+'</h4><p>'+cor(g.texto)+'</p>'
 $('estilo').innerHTML='<h3>Estilo de jogo</h3><h4>'+d.estilo+'</h4><p>'+d.jeito+'</p>'
 $('naipesGuia').textContent=d.naipes.map(i=>naipes[i]).join(' e ')||'Qualquer naipe'
 $('motivo').textContent=d.motivo
 const cartas=d.cartas.map((k,i)=>{
  const b=el('button')
  b.setAttribute('aria-label',nome(k)+', '+tarot(menores[k]))
  b.setAttribute('aria-haspopup','dialog')
  b.append(carta(k,true),el('span',null,nome(k)))
  b.onclick=()=>abrir(d.cartas,i,j=>fichaMenor(j),null,j=>cartas[d.cartas.indexOf(j)].firstChild)
  return b
 })
 $('menoresGuia').replaceChildren(...cartas)
 if(pre.modo==='livro'){
  // No modo do livro, Regente e baralho andam juntos: as 16 cartas ficam a um toque, para ler antes de começar.
  const ids=iniciais[id][2],ver=el('button',null,'Ver as 16 cartas')
  ver.setAttribute('aria-haspopup','dialog')
  // Cada carta diz em que ponto do baralho se está: «3 de 16».
  ver.onclick=()=>abrir(ids,0,j=>{const f=fichaMenor(j);return {...f,sobre:f.sobre+' · '+(ids.indexOf(j)+1)+' de '+ids.length}},null,()=>ver)
  $('sugestao').innerHTML='<strong>Baralho de '+g.nome+'</strong><span>16 cartas prontas, com as quatro cartas-chave. </span>'
  $('sugestao').lastChild.append(ver)
 }else if(pre.modo==='comum')$('sugestao').innerHTML='<strong>Monte comum</strong><span>56 cartas para os dois, com o Eclipse sempre ligado.</span>'
 else{
  $('meuBaralho').value='c:'+d.baralho
  notaBaralho()
 }
 if(deslocamento!==null&&deslocamento>=-1)painel.scrollTop=$('combinacoes').offsetTop+deslocamento
}

// O centro da faixa determina a escolha, inclusive durante o gesto nativo de toque.
// Medir o passo entre duas casas evita acumular erros de arredondamento até a última carta.
const passo=()=>retangulo(faixaRegentes.children[1]).left-retangulo(faixaRegentes.children[0]).left
const indice=()=>pre.ids.indexOf(pre.reg)
let destino=null
function irPara(i,animar=true){
 i=Math.max(0,Math.min(pre.ids.length-1,i))
 const suave=animar&&!reduzido.matches&&Math.abs(i-indice())===1
 destino=suave?i:null
 faixaRegentes.scrollTo({left:i*passo(),behavior:suave?'smooth':'instant'})
 if(!suave&&pre.ids[i]!==pre.reg)marcarRegente(pre.ids[i])
}
function mostrarEscolha(){
 window.scrollTo(0,0)
 $('guia').scrollTop=0
 irPara(indice(),false)
 faixaRegentes.focus({preventScroll:true})
}

function galeria(){
 const mover=delta=>irPara((destino??indice())+delta)
 $('anterior').onclick=()=>mover(-1)
 $('proximo').onclick=()=>mover(1)
 // Sortear: a faixa passa por alguns Regentes e para em um ao acaso, diferente do que estava escolhido.
 let sorteio=[]
 $('sortearRegente').onclick=()=>{
  sorteio.forEach(clearTimeout)
  const n=pre.ids.length,atual=indice()
  let alvo=Math.floor(Math.random()*(n-1))
  if(alvo>=atual)alvo++
  const paradas=reduzido.matches?[alvo]:[...Array.from({length:5},()=>Math.floor(Math.random()*n)),alvo]
  sorteio=paradas.map((i,k)=>setTimeout(()=>irPara(i,false),k*90))
 }
 $('escolha').onkeydown=e=>{
  if(e.target===faixaRegentes&&e.key==='Enter'){
   verRegente(pre.reg,[],'Regente',faixaRegentes.children[indice()].firstChild)
   return
  }
  const i=destino??indice()
  const alvo={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:pre.ids.length-1}[e.key]
  if(alvo==null||e.altKey||e.ctrlKey||e.metaKey)return
  e.preventDefault()
  faixaRegentes.focus({preventScroll:true})
  irPara(alvo)
 }
 faixaRegentes.onscroll=()=>{
  if(!faixaRegentes.clientWidth)return
  const i=Math.round(faixaRegentes.scrollLeft/passo())
  if(pre.ids[i]!=null&&i!==indice())marcarRegente(pre.ids[i])
  if(i===destino)destino=null
 }
 new ResizeObserver(()=>{
  if(faixaRegentes.clientWidth)irPara(indice(),false)
 }).observe(faixaRegentes)

 // O trackpad horizontal e o toque ficam com o navegador. A roda vertical avança por carta.
 let ultima=0
 faixaRegentes.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
  e.preventDefault()
  if(ultima&&e.timeStamp-ultima<140)return
  ultima=e.timeStamp
  mover(Math.sign(e.deltaY))
 },{passive:false})

 let gesto=null,arrastou=false
 faixaRegentes.onpointerdown=e=>{
  destino=null
  arrastou=false
  if(e.pointerType==='mouse'&&e.button===0)gesto={x:e.clientX,inicio:faixaRegentes.scrollLeft}
 }
 faixaRegentes.onpointermove=e=>{
  if(!gesto)return
  const dx=gesto.x-e.clientX
  if(!arrastou){
   if(Math.abs(dx)<5)return
   arrastou=true
   faixaRegentes.setPointerCapture(e.pointerId)
   faixaRegentes.classList.add('arrastando')
  }
  faixaRegentes.scrollLeft=gesto.inicio+dx
 }
 faixaRegentes.onpointerup=faixaRegentes.onpointercancel=faixaRegentes.onlostpointercapture=()=>{
  if(gesto&&arrastou)faixaRegentes.classList.remove('arrastando')
  gesto=null
 }
 faixaRegentes.onpointerleave=()=>{if(!arrastou)gesto=null}
 faixaRegentes.onclick=e=>{
  const op=e.target.closest('.retrato')
  if(!op||arrastou)return
  const i=Array.from(faixaRegentes.children).indexOf(op)
  if(i===indice())verRegente(pre.reg,[],'Regente',op.firstChild)
  else irPara(i)
 }
}

// Em telas pequenas, a ficha também pode ser percorrida de cima a baixo.
function atalhosGuia(){
 const painel=$('guia'),combinacoes=$('combinacoes')
 $('lerPoder').onclick=()=>painel.scrollTop=0
 $('lerMenores').onclick=()=>painel.scrollTop=combinacoes.offsetTop
 painel.onscroll=()=>{
  const lendo=painel.scrollTop>0&&combinacoes.offsetTop-painel.scrollTop<painel.clientHeight/2
  $('lerPoder').setAttribute('aria-pressed',!lendo)
  $('lerMenores').setAttribute('aria-pressed',lendo)
 }
}

function montarPreparo(){
 $('caminhos').append(...modos.map(painelModo))
 galeria()
 atalhosGuia()
 $('trocar').onclick=()=>{
  $('escolha').hidden=true
  $('modos').hidden=false
  $('caminhos').querySelector('.'+pre.modo).focus()
 }
 const opcoes=$('opcoesDuelo')
 $('ajustes').onclick=()=>opcoes.showModal()
 opcoes.querySelector('.close').onclick=()=>opcoes.close()
 const tipos=Object.keys(composicoes).map(n=>'<option value="c:'+n+'">'+n+(composicoes[n]?' · '+composicoes[n].join('/'):'')+'</option>').join('')
 for(const id of ['meuBaralho','baralhoRival'])$(id).innerHTML=tipos
 $('eclipse').checked=true
 $('regRival').innerHTML='<option value="-1">Sortear</option>'+regentes.map(g=>'<option value="'+g.id+'">'+g.valor+' · '+g.nome+'</option>').join('')
 const opcao=([v,t])=>'<option value="'+v+'">'+t+'</option>'
 $('plano').innerHTML=rivais.map(opcao).join('')+'<optgroup label="Para treinar">'+treinos.map(opcao).join('')+'</optgroup>'
 $('plano').value='4:0.6'
 $('meuBaralho').onchange=notaBaralho
 // O cenário é sorteado a cada duelo, a não ser que a pessoa fixe um. A escolha fica guardada neste navegador.
 $('cenario').innerHTML='<option value="sorteio">Sortear a cada duelo</option>'+cenarios.map(c=>'<option value="'+c.id+'">'+c.nome+'</option>').join('')
 $('cenario').parentElement.hidden=cenarios.length<2
 opcoes.classList.toggle('comCenario',cenarios.length>1)
 try{
  const guardado=localStorage.getItem('alma-cenario')
  if(cenario(guardado))$('cenario').value=guardado
 }catch{}
 $('cenario').onchange=()=>{try{localStorage.setItem('alma-cenario',$('cenario').value)}catch{}}
 $('comecar').onclick=()=>{
  const monte=pre.modo==='comum',[plano,ruido]=$('plano').value.split(':').map(Number)
  cfg={modo:pre.modo,reg:pre.reg,rivalPedido:+$('regRival').value,meu:monte?'m:comum':$('meuBaralho').value,
   deles:$('baralhoRival').value,plano,ruido,mao:maoPedida(),eclipse:monte||$('eclipse').checked,monte,cenario:$('cenario').value}
  if(pre.modo==='livro'){
   // Cada Regente joga com o baralho dele. O rival sorteado é sempre outro Regente.
   if(cfg.rivalPedido<0){
    const outros=pre.ids.filter(i=>i!==pre.reg)
    cfg.rivalPedido=outros[Math.floor(Math.random()*outros.length)]
   }
   cfg.meu='l:'+pre.reg
   cfg.deles='l:'+cfg.rivalPedido
  }
  iniciar(false)
 }
}
// l: o baralho pronto do Regente (iniciais, na ordem dos Regentes). c: uma composição sorteada.
const montar=valor=>{const [t,v]=valor.split(':');return t==='l'?[...iniciais[+v][2]]:sortear(v)}
function iniciar(revanche){
 if(!revanche){
  cfg.rival=cfg.rivalPedido<0?Math.floor(Math.random()*22):cfg.rivalPedido
  if(!cfg.monte){cfg.ids=montar(cfg.meu);cfg.jds=montar(cfg.deles)}
 }
 const cartas=cfg.monte?{monte:embaralhar(menores.map(k=>k.id))}:{ids:embaralhar([...cfg.ids]),jds:embaralhar([...cfg.jds])}
 clearTimeout(relogioRival)
 aoRivalJogar=null
 S=novoDuelo({reg:cfg.reg,rival:cfg.rival,...cartas,plano:cfg.plano,ruido:cfg.ruido,mao:cfg.mao,eclipse:cfg.eclipse})
 // Cada duelo tem o seu cenário: o escolhido nas opções ou um sorteado, diferente do duelo anterior.
 const lugar=cenario(cfg.cenario)||sortearCenario(cenarioDoDuelo)
 cenarioDoDuelo=lugar.id
 vestirCenario(lugar)
 // Atalhos de conferência: partida.html?rodada=8 começa o duelo na rodada 8, para ver o Eclipse chegar sem jogar oito rodadas;
 // partida.html?rodada=9&vida=3 começa com os dois em 3 de vida, para ver como o duelo termina.
 const atalho=new URLSearchParams(location.search)
 const pulo=+atalho.get('rodada'),vida=Math.floor(+atalho.get('vida'))
 if(pulo>1&&pulo<17)S.r=pulo
 if(vida>=1&&vida<20)for(const p of [S.a,S.b])p.hp=Math.min(p.hp,vida)
 som('embaralhar')
 $('bAjuda').hidden=true
 ui={sel:null,troca:null}
 $('ferramentas').hidden=false;$('preparo').hidden=true;$('jogo').hidden=false
 $('bDestino').hidden=false
 if(panel.open)panel.close()
 let visto=false
 try{visto=localStorage.getItem('alma-ajuda')==='1';localStorage.setItem('alma-ajuda','1')}catch{}
 const registrar=()=>diario.inicio(cfg,S,cartas,{cenario:lugar.id,revanche:!!revanche,ritmo,som:somLigado(),
  ...(visto?{}:{primeira:true}),...(pulo>1&&pulo<17||vida>=1&&vida<20?{atalho:true}:{})})
 if(!visto){
  desenhar()
  ajuda()
  registrar()
  panel.addEventListener('close',abrirRodada,{once:true})
 }else{
  registrar()
  abrirRodada()
 }
}
// O cenário que está atrás da mesa, o último que foi pedido e o do duelo anterior. A pintura só troca depois de carregada.
let cenarioPosto=cenarios[0].id,cenarioPedido=cenarioPosto,cenarioDoDuelo=null
// As pinturas já carregadas ficam guardadas: quem volta a um cenário não espera por ele de novo.
const pinturas=new Map()
function vestirCenario(c){
 if(c.id===cenarioPedido)return
 cenarioPedido=c.id
 const raiz=document.documentElement
 let pintura=pinturas.get(c.id)
 if(!pintura){
  pintura=new Image()
  pintura.src=c.arquivo
  pinturas.set(c.id,pintura)
 }
 pintura.decode().then(()=>{
  // Outro pedido chegou enquanto esta pintura carregava.
  if(cenarioPedido!==c.id)return
  const sai=getComputedStyle(raiz).getPropertyValue('--cenario').trim()||'url("'+new URL(cenarios[0].arquivo,location.href).href+'")'
  raiz.style.setProperty('--cenario','url("'+pintura.src+'")')
  cenarioPosto=c.id
  if(reduzido.matches||!document.body.animate)return
  const veu=el('div','veuCenario')
  veu.style.backgroundImage=sai
  document.body.append(veu)
  const tirar=()=>veu.remove()
  veu.animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-in-out'}).finished.then(tirar,tirar)
 },()=>{
  // A pintura não carregou: fica a que está, e a próxima tentativa começa do zero.
  pinturas.delete(c.id)
  if(cenarioPedido===c.id)cenarioPedido=cenarioPosto
 })
}
function preparo(){
 diario.saiu('nova partida',S)
 // As telas de preparo ficam sempre no vale.
 vestirCenario(cenarios[0])
 clearTimeout(relogioRival)
 aoRivalJogar=null
 document.body.classList.remove('rivalPensa')
 if(panel.open)panel.close()
 $('bAjuda').hidden=false;$('ferramentas').hidden=true;$('jogo').hidden=true;$('preparo').hidden=false
 mostrarEscolha()
}

// Mesa. Você fica de um lado e o rival do outro, com o Presente dos dois no centro.
// Onde uma carta da sua mão está agora: na mão ou, se já estiver na jogada, na mesa.
const lugarDe=id=>document.querySelector('#mao [data-id="'+id+'"],#ladoVoce [data-id="'+id+'"]')
// Cada lugar tem o tamanho de uma carta e o nome dele embaixo.
function lugar(tipo,rotulo,conteudo){
 const l=el('div','lugar '+tipo)
 l.append(conteudo,el('small','rot',rotulo))
 return l
}
function livre(simbolo,rotulo){
 const v=el('span','livre',icone(simbolo))
 v.setAttribute('role','img')
 v.setAttribute('aria-label',rotulo)
 return v
}
// A carta que está na jogada fica na mesa, no lugar do momento escolhido. Tocar nela abre a carta de novo.
function posta(id,momento){
 const k=menores[id],b=el('button','posta')
 b.dataset.id=id
 b.append(carta(id))
 if(momento==='agora')b.append(valores(id,parcela(S,lance(id),id)))
 b.setAttribute('aria-haspopup','dialog')
 b.setAttribute('aria-label',k.nome+', '+tarot(k)+'. Na jogada, '+(momento==='agora'?'no Presente':'como Presságio')+'. Abrir a carta para mudar.')
 b.onclick=()=>abrirMao(id)
 return b
}
// O Presente: a sua carta, quando escolhida para agora, e a do rival, fechada até a revelação.
function presente(rival){
 if(!rival)return lugar('presente','Presente',ui.sel!=null&&ui.momento==='agora'?posta(ui.sel,'agora'):livre('sun','Seu Presente, vazio'))
 if(!S.e.hand.length)return lugar('presente','Presente',livre('sun','Presente do rival, vazio'))
 // Enquanto o rival pensa, o lugar dele fica vazio: a carta só pousa quando ele decide.
 if(!rivalPronto)return lugar('presente','Pensando',livre('sun','O rival ainda está pensando'))
 const verso=el('span','back')
 verso.setAttribute('role','img')
 verso.setAttribute('aria-label','Jogada do rival, fechada até a revelação')
 return lugar('presente','Presente',verso)
}
// O lugar do Presságio fica sempre à vista: é ali que a carta preparada espera a vez.
function pressagio(p,rival){
 const titulo=rival?'Presságio rival':'Seu Presságio'
 const omen=!rival&&ui.troca!=null?ui.troca:p.omen
 if(omen<0)return lugar('pressagio','Presságio',!rival&&ui.sel!=null&&ui.momento==='depois'?posta(ui.sel,'depois'):livre('moon',titulo+', vazio'))
 // O Presságio de A Lua espera de verso para cima: você sabe que ele vem, não qual é. Tocar nele abre o poder dela.
 if(rival&&oculto(p)){
  const b=el('button','espera')
  b.append(el('span','back'))
  b.setAttribute('aria-haspopup','dialog')
  b.setAttribute('aria-label','Presságio rival, oculto pelo poder de '+regentes[p.reg].nome+'. Resolve nesta rodada. Ver o poder.')
  b.onclick=()=>verRegente(p.reg,[],'Regente rival',b.firstChild)
  return lugar('pressagio','Presságio oculto',b)
 }
 // O que o Presságio soma sozinho quando resolver, sem contar a carta que vier com ele.
 const v=rival?parcelaRival(S):parcela(S,acao(-1,omen),omen)
 const quando='Resolve nesta rodada'+(!rival&&oculto(p)?' · oculto para o rival':'')
 const b=el('button','espera')
 b.dataset.id=omen
 b.append(carta(omen),valores(omen,v))
 b.setAttribute('aria-haspopup','dialog')
 b.setAttribute('aria-label',titulo+' · '+nome(omen)+'. '+menores[omen].texto+' '+quando+'. Mais '+CUMPRIDO.a+' de ataque e '+CUMPRIDO.b+' de escudo. Abrir a carta.')
 b.onclick=()=>verCarta(omen,titulo,icone('moon')+quando+' · '+seloBonus,b,v)
 return lugar('pressagio','Presságio',b)
}
function desenharLado(node,p,rival){
 const g=regentes[p.reg],dono=rival?'Rival':'Você'
 const marcas=[]
 if(p.hurt)marcas.push('<span class="dano">Sofreu '+(p.damage||'')+' de dano na última rodada</span>')
 if(p.reg===7&&p.embalo)marcas.push(g.poder+' · +'+p.embalo+' de ataque')
 if(p.lastId>=0)marcas.push('Última carta · '+nome(p.lastId))
 if(p.guard)marcas.push('<span class="escudo">Escudo guardado '+p.guard+'</span>')
 if(p.spent)marcas.push(g.poder+' já usado')
 const vistos=naipes.filter((_,i)=>p.mask>>i&1)
 if(vistos.length)marcas.push('Passado · '+vistos.join(', '))
 if(p.reg===5&&p.last)marcas.push('Último naipe · '+naipes[Math.log2(p.last)])
 const identidade=el('div','identidade','<small class="rot">'+dono+'</small><strong>'+icone('heart')+vida(p.hp)+'<span> / 20</span></strong>')
 const rb=el('button','regente')
 rb.append(quadro(p.reg,{alto:g.valor}))
 rb.setAttribute('aria-haspopup','dialog')
 rb.setAttribute('aria-label',dono+', '+g.nome+', '+vida(p.hp)+' de 20 de vida. '+g.poder+'. Ver poder e estado.')
 rb.onclick=()=>verRegente(p.reg,marcas,rival?'Regente rival':'Seu Regente',rb.firstChild)
 node.replaceChildren(identidade,rb,el('h2','nomeRegente',g.nome),presente(rival),pilha(+rival,vistos),pressagio(p,rival))
}
// O Passado de um lado, da carta mais recente à mais antiga, com a rodada e o que cada uma somou.
function passado(i){
 const lista=[]
 for(const e of S.log){
  const l=e.lados[i],m=l.jogada
  for(const [id,papel] of [[m.fore,'Resolveu como Presságio'],[m.now,'Jogada no Presente']]){
   if(id>=0)lista.push({id,papel,r:e.r,extra:e.extra,v:l.partes.find(p=>p.id===id)})
  }
 }
 return lista.reverse()
}
// A pilha do Passado, com a última carta por cima e a contagem no canto. Abre as cartas uma a uma.
function pilha(i,vistos){
 const lista=passado(i),n=lista.length,titulo=i?'Passado rival':'Seu Passado'
 if(!n)return lugar('passado','Passado',livre('history',titulo+', vazio'))
 const b=el('button','pilha'+(n>2?' muitas':n>1?' varias':''))
 b.append(carta(lista[0].id,true),el('b',null,n))
 b.setAttribute('aria-haspopup','dialog')
 b.setAttribute('aria-label',titulo+', '+n+(n>1?' cartas':' carta')+(vistos.length?'. Naipes: '+vistos.join(', '):'')+'. Abrir as cartas.')
 b.onclick=()=>{
  diario.usou(titulo)
  abrir(lista,0,c=>fichaMenor(c.id,titulo,c.v),
   (l,c)=>l.append(el('p','estado',icone('history')+c.papel+' na rodada '+c.r+(c.extra?' extra':'')+' · '+(lista.indexOf(c)+1)+' de '+n)),
   c=>c===lista[0]&&b.isConnected?b.firstChild:null)
 }
 return lugar('passado','Passado',b)
}
// A mão fechada do rival, sem a carta que ele já pôs no Presente, e o seu baralho.
function desenharEstoques(){
 const v=document.querySelector('.versos'),n=Math.max(0,S.e.hand.length-(rivalPronto?1:0))
 v.replaceChildren()
 v.setAttribute('aria-label','Mão do rival, '+n+(n===1?' carta fechada':' cartas fechadas'))
 for(let i=0;i<n;i++){
  const verso=el('span','back')
  verso.style.setProperty('--i',i-(n-1)/2)
  v.append(verso)
 }
 const resto=S.d.stock.length,monte=S.comum?'Monte comum':'Baralho'
 $('estoque').innerHTML='<span class="monte'+(resto>2?' muitas':resto>1?' varias':'')+'">'+(resto?'<span class="back"></span>':'<span class="livre"></span>')+
  '<b>'+resto+'</b></span><small class="rot">'+monte+'</small>'
 $('estoque').setAttribute('aria-label',(S.comum?'Suas cartas. Monte comum':'Seu baralho')+', '+resto+' para comprar. Ver cartas e contagens.')
}
const maoVisivel=()=>ui.troca==null?S.d.hand:S.d.hand.filter(i=>i!==ui.troca).concat(S.a.omen)
// A mão mostra as cartas que ainda não estão na jogada.
function desenharMao(){
 const box=$('mao'),ids=maoVisivel().filter(id=>id!==ui.sel)
 box.replaceChildren()
 ids.forEach((id,n)=>{
  const k=menores[id],b=el('button','carta'),nova=id===S.compra[0]
  b.dataset.id=id
  b.style.setProperty('--i',n-(ids.length-1)/2)
  b.append(carta(id),valores(id,parcela(S,lance(id),id)))
  if(nova)b.append(el('span','nova','Nova'))
  b.setAttribute('aria-haspopup','dialog')
  b.setAttribute('aria-label',(nova?'Nova, ':'')+k.nome+', '+tarot(k)+'. '+k.texto+' Abrir a carta.')
  b.onclick=()=>abrirMao(id)
  box.append(b)
 })
 if(!maoVisivel().length)box.append(el('p','vazio','Sem cartas na mão. '+(S.a.omen>=0?'Seu Presságio, '+nome(S.a.omen)+', resolve sozinho.':'Você passa esta rodada.')))
}
function abrirMao(id){
 diario.abriu(id)
 const itens=maoVisivel()
 abrir(itens,itens.indexOf(id),i=>fichaMenor(i,null,parcela(S,lance(i),i)),momentos,lugarDe)
 lente.mao=true
 desenharEscolha()
}
// Os momentos da jogada, dentro da carta aberta, com a previsão do que cada um soma.
function momentos(leitura,id){
 const ops=jogadas(S),troca=ui.troca!=null
 const agora=lance(id)
 const depois=troca?null:ops.find(o=>o.set===id)
 const marcado=ui.sel===id?ui.momento:null
 const grupo=el('div','momentos')
 grupo.setAttribute('role','group')
 grupo.setAttribute('aria-label','Momento da jogada')
 const botao=(classe,simbolo,titulo,nota,fn)=>{
  const b=el('button','momento '+classe,icone(simbolo)+'<span><b>'+titulo+'</b><small>'+nota+'</small></span>')
  if(classe!=='salto')b.setAttribute('aria-pressed',marcado===classe)
  b.onclick=fn
  grupo.append(b)
 }
 botao('agora','sun',agora.fore>=0?'Jogar agora com o Presságio':'Jogar agora',somas(previsao(S,agora))||'Sem efeito próprio nesta rodada',()=>armar(id,agora,'agora'))
 if(depois){
  const resto=somas(previsao(S,depois))
  botao('depois','moon','Preparar Presságio',seloBonus+' na próxima rodada'+(resto?' · agora, '+resto:'')+'<br>'+riscoPreparo,()=>armar(id,depois,'depois'))
 }
 if(!troca&&ops.some(o=>o.swap&&o.fore===id))botao('salto','star','Salto de fé','Troca de lugar com '+nome(S.a.omen)+', seu Presságio, e resolve agora no lugar dele.',()=>{fecharAberta(null,true);trocar(id)})
 leitura.append(grupo,el('p','ressalva',(S.extra?'Na rodada extra só se joga no Presente. ':'')+
  'A previsão soma '+(agora.fore>=0?nome(agora.fore)+', o Presságio cumprido':'a carta')+' e o seu Regente. A jogada do rival ainda é segredo.'))
}
// Escolher um momento leva a carta para a mesa. O mesmo momento, de novo, devolve a carta à mão.
function armar(id,acao,momento){
 // A carta aberta já está fechando: um segundo toque no mesmo botão não desfaz a escolha.
 if(!lente)return
 const tirar=ui.sel===id&&ui.momento===momento
 ui.sel=tirar?null:id
 ui.acao=tirar?null:acao
 ui.momento=tirar?null:momento
 desenharLado($('ladoVoce'),S.a,false)
 desenharMao()
 if(tirar){
  folhear(0,null,true)
  desenharEscolha()
  anunciar(nome(id)+' voltou para a mão.')
  return
 }
 fecharAberta(fechar)
 diario.armou()
 som('armar')
 anunciar(nome(id)+(momento==='agora'?' no Presente.':' como Presságio.')+' Feche a jogada para revelar.')
}
function somas(e){
 const p=[]
 if(e.a)p.push(e.a+' de ataque'+(e.p?', ignora '+furo(e.p):''))
 if(e.b)p.push(e.b+' de escudo'+(e.r?', '+e.r+' de reflexo':''))
 if(e.h)p.push(e.h+' de cura')
 if(e.gift)p.push('rival recupera '+e.gift+' de vida')
 if(e.t)p.push('transferência do Cálice')
 if(e.d)p.push('custa '+e.d+' de vida')
 return cor(p.join(' · '))
}
// O motor já comprou a carta seguinte quando jogar retorna. Até avançar,
// o saldo usa a entrada da rodada encerrada, sem antecipar a próxima mão.
const fechar=$('fechar'),cena=$('cena')
let sequencia=null
// O rival leva um tempo, diferente a cada rodada, para pôr a carta na mesa. A escolha em si já foi feita pelo
// agente quando a rodada abriu (duelo.js), só com o que é público: demorar não dá a ele nenhuma informação.
let rivalPronto=true,relogioRival=null,aoRivalJogar=null
// Ritmo das animações, escolhido no Menu: calmas (1) ou rápidas (60% do tempo).
let ritmo=1
try{if(localStorage.getItem('alma-ritmo')==='rapidas')ritmo=.6}catch{}
// Quase sempre de 1 a 5 segundos. Ele demora mais quando a escolha foi apertada (S.folga pequena) e responde depressa
// quando era óbvia; de vez em quando demora além disso, como quem está em dúvida.
const tempoDoRival=()=>{
 const aperto=S.folga==null?.5:1/(1+S.folga)
 return (900+aperto*2500+Math.random()**1.7*1900+(Math.random()<.12?1400+Math.random()*1900:0))*ritmo
}
function rivalPensa(){
 clearTimeout(relogioRival)
 if(rivalPronto)return
 document.body.classList.add('rivalPensa')
 relogioRival=setTimeout(rivalJoga,tempoDoRival())
}
function rivalJoga(){
 clearTimeout(relogioRival)
 relogioRival=null
 document.body.classList.remove('rivalPensa')
 if(rivalPronto)return
 rivalPronto=true
 // Uma das cartas fechadas sai do leque e pousa no Presente dele.
 const leque=[...document.querySelectorAll('.versos .back')],de=leque.length?retangulo(leque[Math.floor(Math.random()*leque.length)]):null
 $('ladoRival').querySelector('.lugar.presente')?.replaceWith(presente(true))
 desenharEstoques()
 const verso=$('ladoRival').querySelector('.presente .back')
 const voa=verso&&de&&de.width&&!reduzido.matches&&verso.animate
 if(voa)verso.animate([{transform:deslocamento(de,retangulo(verso))},{transform:'none'}],{duration:420*ritmo,easing:'ease-in-out'})
 som('mesa')
 const seguir=aoRivalJogar
 aoRivalJogar=null
 if(seguir)setTimeout(seguir,voa?480*ritmo:0)
 else anunciar('O rival escolheu a jogada.')
}
function configurarBotao(texto,apagado=false){
 fechar.removeAttribute('aria-description')
 fechar.disabled=apagado
 fechar.innerHTML=texto+(apagado?'':icone('arrow'))
}
function fase(indice){
 $('fases').setAttribute('aria-label','Fase atual · '+$('fases').children[indice].textContent)
 for(const [i,item] of Array.from($('fases').children).entries()){
  item.classList.toggle('feita',i<indice)
  if(i===indice)item.setAttribute('aria-current','step')
  else item.removeAttribute('aria-current')
 }
}
function trilho(r,extra){
 $('rodada').innerHTML=(extra?'Extra':'Rodada')+' <b>'+r+'</b>'
 const aviso=mostrarCeu(r,S.eclipse)
 $('limiar').hidden=true
 $('limiar').textContent=aviso
 $('calendario').setAttribute('aria-label',[$('rodada').textContent+'.',aviso,'Ver trilho das rodadas'].filter(Boolean).join(' '))
 $('calendario').onclick=()=>{
  popup('Rodadas do duelo','<ol id="rodadas" aria-label="Trilho das rodadas"></ol>'+
   (S.eclipse?'<p class="eclipse">'+icone('moon')+'Eclipse · −3 de vida por rodada a partir da 9ª.</p>':'<p>Duelo sem Eclipse.</p>'))
  for(let n=1;n<=Math.max(17,r);n++){
   const item=el('li',S.eclipse&&n>=9?'eclipsada':'',n)
   item.setAttribute('aria-label','Rodada '+n+(n===r?', atual':'')+(S.eclipse&&n===9?', início do Eclipse':''))
   if(n===r)item.setAttribute('aria-current','step')
   if(n<r)item.classList.add('feita')
   $('rodadas').append(item)
  }
 }
}
fechar.onclick=()=>{
 if(sequencia)return
 // O rodapé fica ativo com uma carta aberta. Ao usá-lo, a carta fecha antes de a mesa mudar.
 fecharAberta(fechar,true)
 if(!$('saldo').hidden){
  if(S.fim)iniciar(true)
  else abrirRodada()
 }else if(ui.acao){
  diario.fechou(rivalPronto)
  if(rivalPronto){travar();return}
  // Você fechou antes do rival: ele decide em seguida, e a mesa espera sem aceitar mudança.
  aoRivalJogar=travar
  $('mesa').inert=$('turno').inert=true
  configurarBotao('O rival está pensando',true)
  anunciar('Jogada travada. O rival está pensando.')
  clearTimeout(relogioRival)
  relogioRival=setTimeout(rivalJoga,(350+Math.random()*650)*ritmo)
 }
}
function travar(){
 $('mesa').inert=$('turno').inert=false
 anunciar('Jogada travada. Revelação.')
 som('travar')
 const antes=antesDaJogada(S)
 const entrada=jogar(S,ui.acao)
 diario.rodada(antes,entrada)
 ui.acao=null
 apresentar(()=>encenar(entrada,palco(entrada)),()=>encerrarRodada(entrada))
}
// O saldo toma o lugar da mesa: os Regentes nas pontas, as cartas de cada um e o que a rodada tirou e devolveu.
// É desenhado por baixo do palco antes de ele se desfazer. Pode rodar mais de uma vez.
const medida=(tom,simbolo,valor,rotulo)=>'<div class="medida '+tom+'"><b>'+icone(simbolo)+valor+'</b><small>'+rotulo+'</small></div>'
function arcano(reg,dono,rival){
 const g=regentes[reg],b=el('button','arcano')
 b.append(quadro(reg,{alto:g.valor}))
 b.setAttribute('aria-haspopup','dialog')
 b.setAttribute('aria-label',dono+', '+g.nome+'. '+g.poder+'. Ver poder.')
 b.onclick=()=>verRegente(reg,[],rival?'Regente rival':'Seu Regente',b.firstChild)
 return b
}
// Um lado da rodada: o que jogou, o ataque que saiu e a conta da vida, com o sinal de cada parcela.
function balanco(e,i){
 const l=e.lados[i],m=l.jogada,r=l.res,dono=i?'Rival':'Você'
 const sec=el('section','balanco '+(i?'rival':'voce'))
 sec.setAttribute('aria-label',dono)
 const tom=l.hp1<l.hp0?'dano':l.hp1>l.hp0?'cura':''
 const mudanca=el('div','mudanca','<small class="rot">'+dono+'</small><strong>'+icone('heart')+vida(l.hp0)+'<span>→</span><b class="'+tom+'">'+vida(l.hp1)+'</b></strong>')
 const cartas=el('div','resolvidas')
 for(const [id,papel,rotulo,onde] of [[m.fore,'fore',icone('moon')+'Presságio','Resolveu como Presságio'],[m.now,'now','Presente','Jogada no Presente'],
  [m.set,'set',icone('moon')+'Preparado',e.fim?'Ficou sem resolver':'Resolve na próxima rodada'],
  [l.adiado??-1,'adiado',icone('moon')+'Adiado',e.fim?'Ficou sem resolver':'Adiado pela Emboscada. Resolve na próxima rodada']]){
  if(id<0)continue
  const b=el('button','resolvida')
  b.dataset.papel=papel
  b.setAttribute('aria-haspopup','dialog')
  cartas.append(b)
  // A carta que o rival deixa à espera sob o Véu de A Lua fica de verso para cima. Tocar nela abre o poder.
  if(l.velado&&papel!=='fore'&&papel!=='now'){
   b.append(el('span','back'),el('small','rot',rotulo))
   b.setAttribute('aria-label',dono+' · Presságio oculto. '+onde+'. Ver o poder de '+regentes[l.reg].nome+'.')
   b.onclick=()=>verRegente(l.reg,[],'Regente rival',b.firstChild)
   continue
  }
  b.append(carta(id),el('small','rot',rotulo))
  b.setAttribute('aria-label',dono+' · '+nome(id)+'. '+onde+'. Abrir a carta.')
  b.onclick=()=>verCarta(id,dono,icone(papel==='now'?'sun':'moon')+onde,b,l.partes.find(p=>p.id===id))
 }
 if(!cartas.childElementCount)cartas.append(el('p','passou',i?'O rival passou':'Você passou'))
 sec.append(arcano(l.reg,dono,i),mudanca,cartas)
 if(r.attack)sec.append(el('div','ofensiva',medida('dano','blade',r.attack,(i?'Ataque rival':'Seu ataque')+
  (l.ef.p?'<i class="fura">ignora '+furo(l.ef.p)+'</i>':''))+'<span class="seta">'+icone('arrow')+'</span>'))
 const conta=[]
 if(r.block)conta.push(medida('escudo','shield',r.block,'Bloqueado'))
 conta.push(medida(r.damage?'dano':'nulo','heart',r.damage?'−'+r.damage:0,'Dano sofrido'))
 if(r.heal)conta.push(medida('cura','heart','+'+r.heal,'Cura'))
 if(r.transfer)conta.push(medida(r.transfer>0?'cura':'custo','chalice',(r.transfer>0?'+':'−')+Math.abs(r.transfer),'Cálice'))
 if(r.loss)conta.push(medida('custo','drop','−'+r.loss,'Custo'))
 if(r.fatigue)conta.push(medida('custo','moon','−'+r.fatigue,'Eclipse'))
 if(l.despertar)conta.push(medida('fura','star',DESPERTAR,'Despertar'))
 if(r.guard)conta.push(medida('escudo','shield',r.guard,'Guardado'))
 sec.append(el('div','razao',conta.join('')))
 return sec
}
function pintarSaldo(e){
 ui={sel:null,troca:null}
 fase(4)
 $('mesa').hidden=$('turno').hidden=true
 const saldo=$('saldo'),f=e.fim
 saldo.hidden=false
 saldo.className=f?'final':'rodada'
 saldo.replaceChildren()
 // Quem aceita o destino encerra o duelo fora de uma rodada: não há revelação nem conta para rever.
 const consultas=el('div','consultas',e.destino?'':'<button id="narracao">'+icone('eye')+'Ver revelação</button><button id="conta">'+icone('book')+'Conta completa</button>')
 if(f){
  $('bDestino').hidden=true
  saldo.append(el('div','sentenca','<small class="rot">Fim do duelo · Rodada '+e.r+(e.extra?' extra':'')+'</small><h2>'+veredito(f)+'</h2><p>'+fimTexto(f)+'</p>'))
  e.lados.forEach((l,i)=>{
   const dono=i?'Rival':'Você',caiu=i?f.res>0:f.res<0
   const sec=el('section','finalista '+(i?'rival':'voce')+(caiu?' caido':''))
   sec.setAttribute('aria-label',dono)
   sec.append(arcano(l.reg,dono,i),el('div','titular','<small class="rot">'+dono+'</small><b>'+regentes[l.reg].nome+'</b><strong>'+icone('heart')+vida(f.hp[i])+'</strong>'))
   saldo.append(sec)
  })
  if(e.destino&&S.log.length){
   const rodadas=el('button',null,icone('history')+'Rodadas anteriores')
   rodadas.onclick=verPassado
   consultas.append(rodadas)
  }
  const nova=el('button',null,icone('duel')+'Nova partida')
  nova.onclick=preparo
  consultas.append(nova)
 }else{
  saldo.append(el('h2',null,e.novaExtra?'Rodada extra':'Fim da rodada'))
  if(e.novaExtra)saldo.append(el('p',null,'Vidas iguais. Ambos voltam com 1 de vida.'))
  saldo.append(balanco(e,0),balanco(e,1))
  if(e.lados.every(l=>l.res.attack))saldo.append(el('i','fiel'))
 }
 saldo.append(consultas)
 if(e.destino)return
 $('narracao').onclick=()=>revelar(e)
 $('conta').onclick=()=>revelar(e,true)
}
// Aceitar destino: você entrega o duelo. Pede confirmação, porque não tem volta.
function pedirDestino(){
 if(!S||S.fim)return
 popup('Aceitar destino','<p>O duelo termina agora, com a sua derrota. Não dá para voltar atrás.</p>')
 acoes(['Aceitar destino',cumprirDestino],['Seguir no duelo',()=>panel.close()])
}
function cumprirDestino(){
 if(panel.open)panel.close()
 if(!S||S.fim)return
 // O rival para de pensar: nada mais vai ser revelado.
 clearTimeout(relogioRival)
 relogioRival=aoRivalJogar=null
 rivalPronto=true
 document.body.classList.remove('rivalPensa')
 $('mesa').inert=$('turno').inert=false
 fecharAberta(fechar,true)
 terminar()
 // A rodada que a mesa mostra: com o saldo aberto, é a que acabou de ser resolvida.
 const r=!$('saldo').hidden&&S.log.length?S.log.at(-1).r:S.r
 const fim=aceitarDestino(S)
 diario.fim(S)
 ui.acao=null
 pintarSaldo({r,extra:S.extra,destino:true,fim,lados:[{reg:S.a.reg},{reg:S.b.reg}]})
 configurarBotao('Revanche')
 som('baque')
 anunciar(veredito(fim)+'. '+fimTexto(fim))
 fechar.focus({preventScroll:true})
}
function encerrarRodada(e){
 diario.saldo(S)
 pintarSaldo(e)
 configurarBotao(e.fim?'Revanche':'Próxima rodada')
 const [a,b]=e.lados
 anunciar((e.fim?veredito(e.fim)+'. '+fimTexto(e.fim):e.novaExtra?'Rodada extra. Vidas iguais: ambos voltam com 1 de vida.':'Fim da rodada.')+
  ' Você: '+resumo(a,b)+'. Rival: '+resumo(b,a)+'.')
 fechar.focus({preventScroll:true})
}
// O que o palco da rodada precisa da mesa: de onde as cartas saem e onde pousam no saldo.
function palco(e){
 const lado=i=>$(i?'ladoRival':'ladoVoce')
 return {
  cena,el,icone,vida,carta,depois,animar,fase,veredito,fimTexto,som,
  // O Regente, o Presságio que esperava à vista ou a carta fechada da jogada.
  fonte:(i,tipo)=>lado(i).querySelector(tipo==='regente'?'.regente .painting':tipo==='zona'?'.espera':i?'.presente .back':'.posta'),
  destino:(i,papel)=>$('saldo').querySelector('.balanco.'+(i?'rival':'voce')+' [data-papel="'+papel+'"]'),
  pintar:()=>pintarSaldo(e)
 }
}

// Cada sequência tem uma única saída, inclusive ao pular ou redimensionar.
// Só as cópias no palco se movem. Os alvos na mesa mantêm o espaço reservado.
// montar desenha a sequência e devolve quanto ela dura.
function apresentar(montar,concluir){
 if(reduzido.matches||!Element.prototype.animate){concluir();return}
 const partes=[$('calendario'),document.querySelector('.topo'),$('mesa'),$('turno'),$('saldo')]
 sequencia={animacoes:[],tempos:[],concluir,partes,inicio:performance.now()}
 cena.hidden=false
 document.body.classList.add('animando')
 partes.forEach(p=>p.inert=true)
 configurarBotao('Pular animação')
 fechar.focus({preventScroll:true})
 try{
  depois(montar(),terminar)
 }catch(erro){
  terminar()
  throw erro
 }
}
function terminar(){
 if(!sequencia)return
 const seq=sequencia
 sequencia=null
 seq.tempos.forEach(clearTimeout)
 seq.animacoes.forEach(a=>a.cancel())
 cena.replaceChildren()
 cena.hidden=true
 cena.className=''
 document.body.classList.remove('animando')
 seq.partes.forEach(p=>p.inert=false)
 seq.concluir()
}
function depois(ms,fn){
 const seq=sequencia
 seq.tempos.push(setTimeout(()=>{if(sequencia===seq)fn()},ms*ritmo))
}
function animar(no,quadros,duracao,atraso=0,easing='ease-in-out',fill='both'){
 sequencia.animacoes.push(no.animate(quadros,{duration:duracao*ritmo,delay:atraso*ritmo,easing,fill}))
}
// O clique que fecha a jogada não pode pular a própria animação: há uma folga no começo.
function pular(e){
 if(!sequencia)return
 e.preventDefault()
 e.stopImmediatePropagation()
 if(performance.now()-sequencia.inicio>400){diario.pulou();terminar()}
}
document.addEventListener('click',pular,true)
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'&&e.key!==' ')return
 if(e.repeat){if(sequencia||e.target===fechar)e.preventDefault();return}
 pular(e)
},true)
reduzido.addEventListener('change',terminar)
window.addEventListener('resize',terminar)

function transportar(origem,destino,id,atraso=0,compra=false,ms=350){
 const caixa=retangulo(destino)
 const copia=el('div','voo')
 Object.assign(copia.style,{left:caixa.left+'px',top:caixa.top+'px',width:caixa.width+'px'})
 copia.append(carta(id))
 cena.append(copia)
 animar(destino,[{opacity:0},{opacity:0}],1)
 animar(copia,[{transform:deslocamento(origem,caixa)+' rotate(-9deg)'},{transform:'none'}],ms,atraso,'cubic-bezier(.2,.7,.2,1)')
 if(compra){
  const verso=el('span','back')
  copia.append(verso)
  animar(verso,[{opacity:1},{opacity:0}],ms*.3,atraso+ms*.3)
 }
}
// A compra sai do baralho. Em telas estreitas o baralho fica no Menu, e a carta sobe do rodapé.
function origemDaCompra(){
 const monte=$('estoque').querySelector('.back,.livre'),r=monte&&retangulo(monte)
 if(r?.width)return r
 const base=retangulo($('controle'))
 return {left:base.left+14,top:base.top-34,width:17,height:30}
}
function abrirRodada(){
 rivalPronto=!S.e.hand.length
 diario.fase('abertura')
 desenhar()
 const nova=$('mao').querySelector('.nova')?.parentElement
 window.scrollTo(0,0)
 fase(0)
 apresentar(()=>{
  // No começo do duelo, os dois Regentes se apresentam antes da primeira rodada.
  const eclipse=S.eclipse&&S.r===9
  if(eclipse)abrirEclipse({cena,el,animar,depois,som},S.extra)
  const antes=eclipse?650:S.r===1&&!S.log.length?duelistas():0
  // A carta comprada só aparece na mão quando chega do baralho.
  if(nova)animar(nova,[{opacity:0},{opacity:0}],1)
  depois(antes,()=>{
   if(!eclipse){
    const faixa=el('div','faixaRodada','<small class="rot">'+(S.extra?'Rodada extra':S.r===1&&cenarios.length>1?cenario(cenarioPedido).nome:'Duelo de Arcanos')+'</small><h2>Rodada '+S.r+'</h2><p>'+contexto()+'</p>')
    cena.append(faixa)
    animar(faixa,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none',offset:.16},{opacity:1,transform:'none',offset:.84},{opacity:0,transform:'translateY(-8px)'}],1500)
   }
   if(!nova)return
   transportar(origemDaCompra(),nova,S.compra[0],900,true,560)
   depois(900,()=>som('compra'))
  })
  return antes+(nova?1560:1500)
 },()=>{
  fase(1)
  diario.escolha()
  desenharEscolha()
  anunciar($('rodada').textContent+'. '+$('limiar').textContent+' '+$('aviso').textContent+' '+fechar.textContent+'.')
  rivalPensa()
  const alvo=nova||$('mao').querySelector('button')||fechar
  alvo.focus({preventScroll:true})
 })
}
// A faixa comum anuncia a rodada extra ou os Presságios à espera.
function contexto(){
 const meu=S.a.omen>=0,dele=S.b.omen>=0
 return $('aviso').textContent||(meu&&dele?'Os dois Presságios resolvem nesta rodada.':meu?'Seu Presságio resolve nesta rodada.':
  dele?'O Presságio do rival resolve nesta rodada.':
  S.r===1?'Escolha uma carta. As duas jogadas são reveladas juntas.':'')
}
function duelistas(){
 const lado=(p,rotulo)=>{
  const g=regentes[p.reg],d=el('div','duelista','<small class="rot">'+rotulo+'</small><b>'+g.nome+'</b><span>'+g.poder+'</span>')
  d.prepend(quadro(p.reg,{alto:g.valor}))
  return d
 }
 const v=el('div','versus')
 v.append(lado(S.a,'Você'),el('i',null,'×'),lado(S.b,'Rival'))
 cena.append(v)
 animar(v,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.86},{opacity:0}],1900)
 animar(v.firstChild,[{translate:'-46px 0'},{translate:'0 0'}],560,0,'cubic-bezier(.2,.7,.2,1)','backwards')
 animar(v.lastChild,[{translate:'46px 0'},{translate:'0 0'}],560,0,'cubic-bezier(.2,.7,.2,1)','backwards')
 return 1900
}
function trocar(id){
 const ida=id!=null
 const sai=ida?id:S.a.omen,entra=ida?S.a.omen:ui.troca
 const pressagio=()=>$('ladoVoce').querySelector('.espera')
 const mao=retangulo(lugarDe(sai)),zona=retangulo(pressagio())
 ui={sel:null,troca:id}
 desenhar()
 const alvo=lugarDe(entra)
 apresentar(()=>{
  transportar(mao,pressagio(),sai,0,false,560)
  transportar(zona,alvo,entra,0,false,560)
  som('mesa')
  return 620
 },()=>{
  desenharEscolha()
  alvo.focus({preventScroll:true})
  anunciar(ida?'Salto de fé. '+nome(id)+' é o Presságio.':'Troca desfeita.')
 })
}

function fimTexto(f){
 const [a,b]=f.hp.map(vida)
 return {
  queda:f.eclipse?(f.res>0?'O Eclipse derrubou o Regente rival. Você ficou de pé, com '+a+' de vida.':'O Eclipse derrubou o seu Regente. O rival ficou de pé, com '+b+' de vida.'):
   f.res>0?'Você zerou a vida do Regente rival primeiro. Você terminou com '+a+'.':'O rival zerou a vida do seu Regente primeiro. Ele terminou com '+b+'.',
  // Quando é o Eclipse que derruba os dois, a conta é a da vida que cada um tinha antes dele, sem número negativo.
  dupla:f.eclipse?'O Eclipse derrubou os dois na mesma rodada. '+(f.res?'Cai por último quem tinha mais vida: '+vida(f.hp[0]+f.eclipse)+' contra '+vida(f.hp[1]+f.eclipse)+'.':'Os dois tinham a mesma vida e não há carta para a rodada extra: empate.'):
   'Os golpes derrubaram os dois na mesma rodada. Vale a vida final: '+a+' contra '+b+'.'+(f.res?' Quem cai menos vence.':' Vidas iguais e sem carta para a rodada extra: empate.'),
  estoque:'As cartas acabaram com os dois de pé. Vence a maior vida: '+a+' contra '+b+'.',
  extra:'Na rodada extra vale a vida final: '+a+' contra '+b+'.',
  destino:'Você aceitou o destino. O duelo fica com o rival.'
 }[f.tipo]
}
const veredito=f=>f.res>0?'Vitória':f.res<0?'Derrota':'Empate'
// O que falta para fechar a jogada: o botão do rodapé e a linha de apoio sob a mão.
function desenharEscolha(){
 const dica=$('dica')
 dica.replaceChildren()
 if(!S.d.hand.length){
  ui.acao=jogadas(S)[0]
  configurarBotao(S.a.omen>=0?'Resolver Presságio':'Passar a rodada')
  return
 }
 if(ui.sel==null){
  ui.acao=null
  configurarBotao(lente?.mao?'Escolha o momento':'Escolha uma carta',true)
 }else{
  configurarBotao('Fechar jogada')
  fechar.setAttribute('aria-description',nome(ui.sel)+(ui.momento==='agora'?', no Presente.':', como Presságio.'))
 }
 // A linha de apoio. O Presságio do rival está à vista na mesa: quem prepara agora recebe as duas cartas dele sem se defender.
 if(ui.troca!=null){
  dica.innerHTML='<b>Salto de fé.</b> '+nome(ui.troca)+' resolve como Presságio. '
  const b=el('button',null,'Desfazer troca')
  b.onclick=()=>trocar(null)
  dica.append(b)
 }else if(ui.sel==null&&!S.extra&&S.b.omen>=0&&S.a.omen<0)dica.innerHTML='<b>O rival cumpre um Presságio:</b> vêm duas cartas dele.'
 else dica.textContent=ui.sel!=null?'Toque na carta que está na mesa para mudar de ideia.':S.extra?'Rodada extra: só se joga no Presente.':
  S.a.omen>=0&&S.b.omen>=0?'Os dois Presságios resolvem nesta rodada.':
  S.a.omen>=0?'Seu Presságio resolve junto da carta que você jogar.':'Abra uma carta para ler e decidir quando jogar.'
}
function desenhar(){
 $('saldo').hidden=true
 $('mesa').hidden=$('turno').hidden=false
 trilho(S.r,S.extra)
 fase(1)
 $('aviso').textContent=S.extra?(S.eclipse?'Extra · vence quem tiver mais vida.':'Rodada extra: vence quem terminar com mais vida.'):''
 desenharLado($('ladoVoce'),S.a,false)
 desenharLado($('ladoRival'),S.b,true)
 desenharEstoques()
 desenharMao();desenharEscolha()
 lugarDoDestino()
}
// O botão Aceitar destino divide a faixa do alto com a mão do rival. Onde os dois não cabem, ele fica só no Menu.
// Sem a mão do rival à vista, vale a última medida.
function lugarDoDestino(){
 const b=$('bDestino'),v=document.querySelector('.versos')
 if(!v?.getClientRects().length)return
 b.classList.remove('semLugar')
 const r=b.getBoundingClientRect(),m=v.getBoundingClientRect(),folga=28
 b.classList.toggle('semLugar',r.left<m.right+folga&&r.right>m.left-folga&&r.top<m.bottom&&r.bottom>m.top)
}
window.addEventListener('resize',()=>{if(S&&!$('jogo').hidden)lugarDoDestino()})

// Revelação e Passado
function descrever(l){
 const m=l.jogada,p=[]
 if(m.swap)p.push('Salto de fé: '+nome(l.pressagioAntes)+' voltou à mão')
 if(m.fore>=0)p.push('Presságio: <b>'+nome(m.fore)+'</b>')
 if(m.now>=0)p.push('Presente: <b>'+nome(m.now)+'</b>')
 if(m.set>=0)p.push(l.velado?'Preparou um Presságio oculto':'Preparou <b>'+nome(m.set)+'</b>')
 for(const k of l.partes)if(k.como!=null)p.push(nome(k.id)+' '+(menores[k.id].eco?'repetiu':'copiou')+' <b>'+nome(k.como)+'</b>')
 if(l.adiado>=0)p.push('Presságio adiado'+(l.velado?'':': <b>'+nome(l.adiado)+'</b>'))
 return p.join('<br>')||'Passou'
}
function poderTxt(l){
 const b=l.bonus,p=[]
 if(b.a)p.push('+'+b.a+' de ataque')
 if(b.b)p.push('+'+b.b+' de escudo'+(b.r?' que reflete':''))
 if(b.h)p.push('+'+b.h+' de cura')
 if(b.p)p.push('ignora +'+b.p+' de escudo')
 if(l.jogada.swap)p.push('trocou o Presságio')
 if(l.despertar)p.push('voltou com '+DESPERTAR+' de vida')
 if(l.res.guard)p.push('guarda '+l.res.guard+' de escudo')
 return p.length?regentes[l.reg].poder+': '+p.join(', '):''
}
// O que o golpe ganhou porque o outro lado estava preparando um Presságio.
const guardaBaixa=(l,o)=>parcelas(l,o).find(p=>p.de==='guardaBaixa')?.a||0
const campos=[
 ['Jogada',descrever],
 ['Presságio cumprido',l=>l.jogada.fore>=0?'+'+bonus:''],
 ['Guarda baixa',(l,o)=>guardaBaixa(l,o)?cor('+'+guardaBaixa(l,o)+' de ataque'):''],
 ['Regente',poderTxt],
 ['Ataque',l=>l.res.attack?l.res.attack+(l.ef.p?' · ignora '+furo(l.ef.p):''):''],
 ['Escudo',l=>l.ef.b?l.ef.b+' · bloqueou '+l.res.block+(l.res.reflected?' · devolveu '+l.res.reflected:''):''],
 ['Dano sofrido',(l,o)=>(l.res.damage?'<b>'+l.res.damage+'</b>'+(o.res.reflected?' ('+o.res.reflected+' por reflexo)':''):'0')+(l.res.poupado?' · '+regentes[l.reg].poder+' poupou '+l.res.poupado:'')],
 ['Cura',l=>l.res.heal?'+'+l.res.heal:''],
 ['Cálice',l=>l.res.transfer?(l.res.transfer>0?'+':'−')+Math.abs(l.res.transfer):''],
 ['Custo de vida',l=>l.res.loss?'−'+l.res.loss:''],
 ['Eclipse',l=>l.res.fatigue?'−'+l.res.fatigue:'']
]
// Conta a rodada em frases, na ordem em que ela se explica: jogada, ataque, defesa, cura e custos.
function narrar(e){
 const [a,b]=e.lados,f=[],n=v=>'<b>'+v+'</b>'
 for(const [l,o,eu] of [[a,b,true],[b,a,false]]){
  const S1=eu?'Você':'O rival',O1=eu?'O rival':'Você',m=l.jogada
  if(m.swap)f.push(S1+' usou o Salto de fé: '+n(nome((l.pedida||m).fore))+' entrou como Presságio e '+nome(l.pressagioAntes)+' voltou à mão.')
  const cartas=[m.fore,m.now].filter(i=>i>=0).map(i=>n(nome(i)))
  if(cartas.length)f.push(S1+' resolveu '+(m.fore>=0?'o Presságio ':'')+cartas.join(' junto com ')+'.'+(m.fore>=0?' O Presságio cumprido valeu '+bonus+'.':''))
  if(m.set>=0)f.push(l.velado?S1+' preparou um Presságio oculto.'+(e.fim?' A carta ficou sem resolver.':' Ele resolve na próxima rodada, e só então você vê qual é.'):
   S1+' preparou '+n(nome(m.set))+' como Presságio.'+(e.fim?' A carta ficou sem resolver.':eu&&l.reg===18?' Só você a vê: para o rival, ela espera oculta e resolve na próxima rodada.':' A carta fica à vista e resolve na próxima rodada.'))
  for(const k of l.partes)if(k.como!=null)f.push(n(nome(k.id))+' '+(menores[k.id].eco?'repetiu a última carta do Passado':'copiou o Presságio '+(eu?'do rival':'que você resolveu'))+': valeu como '+n(nome(k.como))+'.')
  if(l.adiado>=0)f.push((eu?'A Emboscada do rival adiou o seu Presságio':'A sua Emboscada adiou o Presságio do rival')+': '+(l.velado?'a carta oculta':n(nome(l.adiado)))+' não resolveu e espera mais uma rodada.')
  if(guardaBaixa(l,o))f.push(O1+' preparou um Presságio e ficou de guarda baixa: '+(eu?'seu golpe':'o golpe do rival')+' causou '+cor(guardaBaixa(l,o)+' de dano')+' a mais.')
  if(!cartas.length&&m.set<0)f.push(S1+' passou a rodada.')
  const poder=poderTxt(l)
  if(poder&&!m.swap)f.push((eu?'Seu Regente':'O Regente rival')+' usou '+cor(poder)+'.')
  if(l.res.attack){
   const passou=o.res.damage-l.res.reflected
   f.push('<i class="k dano">'+S1+' atacou com '+l.res.attack+'</i>'+(l.ef.p?', ignorando '+furo(l.ef.p):'')+'. '+
    (o.res.block?O1+' <i class="k escudo">bloqueou '+o.res.block+'</i> e sofreu '+n(passou)+'.':O1+' não bloqueou nada e sofreu '+n(passou)+'.')+
    (o.res.reflected?' O escudo refletor devolveu '+n(o.res.reflected)+' de dano a quem atacou.':'')+
    (o.res.poupado?' '+cor(regentes[o.reg].poder)+': por estar preparando um Presságio, '+(eu?'o rival':'você')+' deixou de sofrer '+n(o.res.poupado)+'.':''))
  }
  if(l.res.heal)f.push('<i class="k cura">'+S1+' recuperou '+l.res.heal+' de vida</i>.')
  if(l.ef.h+o.ef.gift>l.res.heal)f.push('A cura '+(eu?'do seu Regente':'do rival')+' atingiu o limite de 20 de vida antes do dano.')
  if(l.res.loss)f.push('<i class="k custo">'+S1+' pagou '+l.res.loss+' de vida</i> pelo efeito da própria carta.')
 }
 if(a.res.transfer)f.push('O Cálice do Destino passou '+n(Math.abs(a.res.transfer))+' de vida '+(a.res.transfer>0?'do rival para você':'de você para o rival')+'.')
 if(a.res.fatigue)f.push('<i class="k custo">O Eclipse tirou '+a.res.fatigue+' de vida de cada um</i>.')
 else if(S.eclipse&&e.r>=9)f.push('As cartas derrubaram alguém antes do Eclipse: ele não caiu nesta rodada.')
 return '<ul class="narra">'+f.map(t=>'<li>'+t+'</li>').join('')+'</ul>'
}
function ajuda(){
 diario.usou('Como jogar')
 popup('Como jogar','<div class="ajuda">'+
  '<p><b>Objetivo.</b> Levar a vida do Regente rival a 0. O Diabo começa com 18 de vida. Os demais Regentes começam com 20.</p>'+
  '<h3>Cada rodada</h3><ol>'+
  '<li>Você compra uma carta e <b>escolhe uma da mão</b>. O rival escolhe ao mesmo tempo, em segredo.</li>'+
  '<li><b>Jogar agora</b> usa o efeito nesta rodada. Ao <b>Preparar Presságio</b>, você deixa a carta à vista do rival. Ela resolve na próxima rodada junto da carta que você jogar. Por ter esperado, você ganha '+bonus+' nessa rodada: é o <b>Presságio cumprido</b>. Esperar tem um risco: na rodada em que você prepara, fica de <b>guarda baixa</b>, e o golpe do rival causa '+GUARDA_BAIXA+' a mais.</li>'+
  '<li>Use <b>Fechar jogada</b> para confirmar. A rodada é contada passo a passo. Para pular, clique ou pressione Enter ou Espaço. No Menu, dá para deixar as animações rápidas e desligar o som. Confira o saldo e avance em <b>Próxima rodada</b>.</li>'+
  '<li>As duas escolhas são <b>reveladas juntas</b>. A conta segue sempre a mesma ordem: <b>poder do Regente, cartas, cura, golpes e custos</b>. Ninguém ataca primeiro: os dois golpes saem juntos e as duas vidas caem ao mesmo tempo.</li></ol>'+
  '<h3>O que as cartas fazem</h3>'+
  '<p>Os selos em cima de cada carta mostram o que ela soma nesta rodada. Um <b>selo aceso</b> avisa que a situação da rodada deixou o valor acima do normal da carta.</p><ul class="simbolos">'+
  '<li><i class="k dano">'+icone('blade')+'Dano</i> tira vida do Regente rival.</li>'+
  '<li><i class="k escudo">'+icone('shield')+'Escudo</i> bloqueia dano só nesta rodada. O que sobrar se perde.</li>'+
  '<li><i class="k cura">'+icone('heart')+'Cura</i> recupera vida, até o limite de 20.</li>'+
  '<li><i class="k fura">'+icone('pierce')+'Ignorar escudo</i> faz o ataque atravessar parte do escudo rival.</li>'+
  '<li><i class="k cura">'+icone('chalice')+'Roubo de vida</i> tira vida do rival e entrega a você.</li>'+
  '<li><i class="k custo">'+icone('drop')+'Custo</i> é vida que você mesmo paga para usar a carta.</li></ul>'+
  '<p style="margin-top:.9em"><b>Palavras das cartas.</b> <b>Sozinha</b>: a carta resolve sem outra carta sua na rodada. <b>Contra Copas</b>, ou outro naipe: o rival resolve uma carta desse naipe na rodada. <b>Como Presságio</b>: a carta foi preparada antes e resolve agora. <b>Rodada par ou ímpar</b>: vale o número da rodada em curso. <b>Rodada anterior</b>: o que houve com você na rodada passada. A carta do seu Regente guarda essa anotação.</p>'+
  '<details><summary>Onde olhar na mesa</summary><ul>'+
  '<li><b>Você</b> fica de um lado e o <b>rival</b> do outro, cada um com o Regente e a vida. Toque num Regente para abrir a carta dele, com o poder e o que ficou da rodada anterior.</li>'+
  '<li>No <b>centro</b> fica o Presente: a sua carta, depois que você escolhe, e a do rival, fechada até a revelação.</li>'+
  '<li>Cada lado tem o <b>Passado</b>, a pilha das cartas já jogadas, e o lugar do <b>Presságio</b>, onde a carta preparada espera a vez. Toque em qualquer um dos dois para ler as cartas.</li>'+
  '<li>Na <b>sua mão</b>, toque numa carta para abri-la. Ali estão o efeito, a frase dela e os dois momentos, cada um com a previsão do que soma. Ao escolher o momento, a carta vai para a mesa. Toque nela para mudar de ideia, até fechar a jogada.</li>'+
  '<li>Leia o <b>poder do Regente rival</b> antes de decidir a jogada.</li></ul></details>'+
  '<details><summary>Como acaba o duelo</summary><ul>'+
  '<li>Quem chegar a 0 de vida primeiro perde. Se os golpes derrubarem os dois na mesma rodada, vence quem ficou com mais vida.</li>'+
  '<li>Com o <b>Eclipse</b>, a partir da rodada 9 os dois perdem 3 de vida no fim de cada rodada. Ele só cai se os dois ainda estiverem de pé: se as cartas já derrubaram alguém, o duelo acaba ali.</li></ul></details></div>')
 acoes(['Entendi',()=>panel.close()])
}
function revelar(e,conta=false){
 diario.usou(conta?'A conta completa':'Revelação em texto')
 const [a,b]=e.lados
 const linhas=campos.map(([rotulo,f])=>{const u=f(a,b),v=f(b,a);return u||v?'<tr><th>'+rotulo+'</th><td>'+(u||'—')+'</td><td>'+(v||'—')+'</td></tr>':''}).join('')
 const caiu=l=>e.novaExtra?' · volta a 1':''
 let html='<div class="vidas">'+[a,b].map((l,i)=>
  '<section><div><small>'+(i?'Rival':'Você')+' · '+regentes[l.reg].nome+'</small>'+icone('heart')+
  vida(l.hp0)+' → <b class="'+(l.hp1<l.hp0?'dano':l.hp1>l.hp0?'cura':'')+'">'+vida(l.hp1)+'</b></div></section>'
 ).join('')+'</div>'
 html+=narrar(e)+'<details><summary>Ver a conta completa</summary><table class="placar"><thead><tr><th></th><th>Você · '+regentes[a.reg].nome+'</th><th>Rival · '+regentes[b.reg].nome+'</th></tr></thead><tbody>'+linhas+
  '<tr class="vida"><th>Vida</th>'+[a,b].map(l=>'<td>'+vida(l.hp0)+' → <b>'+vida(l.hp1)+'</b>'+caiu(l)+'</td>').join('')+'</tr></tbody></table>'
 html+='</details>'
 if(e.novaExtra)html+='<p class="destaque">Os dois caíram com a mesma vida. Ambos voltam a 1 e disputam uma rodada extra, só com cartas no Presente. Vence quem terminar com mais vida.</p>'
 if(e.fim)html+='<h3 class="fim">'+veredito(e.fim)+'</h3><p>'+fimTexto(e.fim)+'</p>'
 popup('Revelação · Rodada '+e.r+(e.extra?' · extra':''),html)
 inside.querySelectorAll('.vidas section').forEach((sec,i)=>{
  const {fore,now,set}=e.lados[i].jogada
  const mini=el('div','reveladas')
  for(const id of [fore,now,set])if(id>=0)mini.append(carta(id,true))
  if(mini.childElementCount)sec.prepend(mini)
 })
 if(conta){
  inside.querySelector('details').open=true
  inside.querySelector('details').scrollIntoView({block:'nearest'})
 }
 if(e.fim&&e===S.log.at(-1))acoes(['Revanche',()=>iniciar(true)],['Nova partida',preparo],['Fechar',()=>panel.close()])
 else acoes([e===S.log.at(-1)?'Voltar à mesa':'Fechar',()=>panel.close()])
}
function resumo(l,o){
 const p=[]
 if(l.res.attack)p.push('atacou com '+l.res.attack)
 if(l.res.block)p.push('bloqueou '+l.res.block)
 if(l.res.damage)p.push('sofreu '+l.res.damage)
 if(l.res.heal)p.push('curou '+l.res.heal)
 p.push('vida '+vida(l.hp0)+' → '+vida(l.hp1))
 return p.join(' · ')
}
function verPassado(){
 diario.usou('Rodadas anteriores')
 const html=S.log.length?S.log.slice().reverse().map((e,i)=>'<div class="entry"><small>Rodada '+e.r+(e.extra?' · extra':'')+'</small>'+
  e.lados.map((l,k)=>'<p><b>'+(k?'Rival':'Você')+'</b> · '+descrever(l).replaceAll('<br>',' · ')+'<br><span class="num">'+resumo(l,e.lados[1-k])+'</span></p>').join('')+
  '<button class="action" data-i="'+(S.log.length-1-i)+'">Ver a revelação</button></div>').join(''):'<p>Nenhuma rodada resolvida ainda.</p>'
 popup('Rodadas anteriores',html)
 for(const b of inside.querySelectorAll('[data-i]'))b.onclick=()=>revelar(S.log[+b.dataset.i])
}
function verBaralho(){
 diario.usou('Baralho')
 const onde=new Map()
 const compra=!$('saldo').hidden&&!S.fim?S.compra[0]:-1
 S.d.hand.filter(i=>i!==compra).forEach(i=>onde.set(i,'Na mão'));S.d.past.forEach(i=>onde.set(i,'No Passado'))
 if(compra>=0&&!S.comum)onde.set(compra,'No baralho')
 if(!S.comum)S.d.stock.forEach(i=>onde.set(i,'No baralho'))
 if(S.a.omen>=0)onde.set(S.a.omen,'Presságio')
 const ids=[...onde.keys()].sort((x,y)=>x-y)
 const restam=S.d.stock.length+(compra>=0?(S.comum?2:1):0)
 popup(S.comum?'Suas cartas':'Seu baralho','<p>Sua mão · '+(S.d.hand.length-Number(compra>=0))+'<br>Mão rival · '+(S.e.hand.length-Number(compra>=0))+(S.comum?'':' · Baralho rival · '+(S.e.stock.length+Number(compra>=0)))+'</p><p>'+(S.comum?'Restam '+restam+' cartas no monte comum, para os dois. Abaixo, as que já passaram pela sua mão.':'Restam '+restam+' cartas para comprar. A ordem de compra fica oculta.')+'</p><div class="lista">'+
  ids.map(i=>'<div><span><b>'+nome(i)+'</b> <small>'+tarot(menores[i])+'</small><br>'+cor(menores[i].texto)+'</span><em>'+onde.get(i)+'</em></div>').join('')+'</div>')
 inside.querySelectorAll('.lista>div').forEach((linha,n)=>linha.prepend(carta(ids[n],true)))
}
$('estoque').onclick=verBaralho
$('bAjuda').onclick=ajuda
$('bDestino').onclick=pedirDestino
$('bMenu').onclick=()=>{
 popup('Menu da partida','<div class="opcoes"></div>')
 const opcoes=[['Como jogar',ajuda],[S.comum?'Suas cartas':'Seu baralho',verBaralho]]
 if(S.log.length)opcoes.push(['Rodadas anteriores',verPassado])
 opcoes.push(['Nova partida',preparo])
 for(const [texto,fn] of opcoes){
  const b=el('button',null,texto)
  b.onclick=fn
  inside.firstChild.append(b)
 }
 // A escolha vale para as próximas animações e fica guardada neste navegador.
 const veloz=el('button')
 const rotular=()=>{veloz.textContent='Animações: '+(ritmo<1?'rápidas':'calmas')}
 veloz.onclick=()=>{
  ritmo=ritmo<1?1:.6
  try{localStorage.setItem('alma-ritmo',ritmo<1?'rapidas':'calmas')}catch{}
  rotular()
 }
 rotular()
 inside.firstChild.lastChild.before(veloz)
 const audio=el('button')
 const dizer=()=>{audio.textContent='Som: '+(somLigado()?'ligado':'desligado')}
 audio.onclick=()=>{
  alternarSom()
  dizer()
 }
 dizer()
 inside.firstChild.lastChild.before(audio)
 if(!S.fim){
  const destino=el('button',null,'Aceitar destino')
  destino.onclick=pedirDestino
  inside.firstChild.lastChild.before(destino)
 }
}
montarPreparo()
if(location.hash==='#como-jogar')ajuda()

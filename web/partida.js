import {regentes,menores,naipes} from './cartas.js'
import {suit} from './motor.js'
import {planos} from './bot.js'
import {quadro} from './arte.js'
import {iniciais,composicoes,sortear,embaralhar} from './baralhos.js'
import {novoDuelo,jogadas,jogar,previsao} from './duelo.js'
// Tela da partida contra o agente. As regras ficam em duelo.js e motor.js.
const $=id=>document.getElementById(id)
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const tarot=k=>k.valor+' de '+k.naipe
const nome=id=>menores[id].nome
const vida=n=>String(n).replace('-','−')
// Destaca nos textos o que é dano, escudo, cura, escudo ignorado e custo de vida.
const marca=/\b[Cc]aus(?:a|ou) \d+(?: de dano)?|\d+ de dano|\d+ de ataque|ignor[ae] (?:até )?\+?\d+ de escudo(?: adiciona(?:l|is))?|[Cc]oncede \d+(?: de escudo)?|\d+ de escudo|perde \d+ de vida|custa \d+ de vida|[Rr]ecuper[ae] \d+(?: de vida)?|\d+ de cura/g
const cor=t=>t.replace(marca,m=>'<i class="k '+(/ignor/.test(m)?'fura':/perde|custa/.test(m)?'custo':/dano|ataque|[Cc]aus/.test(m)?'dano':/escudo|[Cc]oncede/.test(m)?'escudo':'cura')+'">'+m+'</i>')
const icone=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
// Presságio cumprido: o que a rodada ganha quando o Presságio resolve.
const bonus=cor('1 de ataque e 1 de escudo')
const panel=$('panel'),inside=$('inside')
let S=null,cfg=null,ui={sel:null,troca:null}
function popup(title,html){
 $('titulo').textContent=title;inside.innerHTML=html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
document.querySelector('.close').onclick=()=>panel.close()
panel.addEventListener('click',e=>{if(e.target!==panel)return;const b=panel.getBoundingClientRect();if(e.clientX>b.right||e.clientX<b.left||e.clientY<b.top||e.clientY>b.bottom)panel.close()})
function acoes(...pares){
 const box=el('div','acoes')
 for(const [rotulo,fn] of pares){const b=el('button','action',rotulo);b.onclick=fn;box.append(b)}
 inside.append(box);box.firstChild.focus({preventScroll:true})
}

// A pintura própria tem prioridade sobre a gravura compartilhada do naipe.
function carta(id,mini=false){
 const k=menores[id]
 const q=quadro('m'+id,mini?{}:{alto:tarot(k),rodape:k.nome})
 if(q)return q
 const f=el('div','face')
 f.dataset.naipe=suit(id)
 f.append(el('span','reliquia'))
 if(!mini)f.append(el('span','rank',tarot(k)),el('span','quiet',k.nome))
 return f
}
function verCarta(id){
 const k=menores[id]
 popup(k.nome,'<div class="cartaGrande"></div><small>Arcano Menor · '+tarot(k)+'</small><p>'+cor(k.texto)+'</p>')
 inside.firstChild.append(carta(id))
}
function verRegente(i){
 const g=regentes[i]
 popup(g.nome,'<div class="major"><div class="cartaGrande"></div><div><small>Arcano Maior '+g.valor+' · Regente</small><h3>'+g.poder+'</h3><p>'+cor(g.texto)+'</p></div></div>')
 inside.querySelector('.cartaGrande').append(quadro(i,{alto:g.valor}))
}

// Preparo
const pre={reg:4}
const notas={Misto:'Quatro cartas de cada naipe, sorteadas a cada partida.',Pressão:'Cinco Espadas e cinco Paus: ataque constante, pouca defesa.',Sustento:'Cinco Copas e cinco Ouros: cura e escudo, pouco ataque.',Livre:'Dezesseis cartas sorteadas entre as 56, com pelo menos três de cada naipe.'}
const estilos=['nunca prepara','compara as opções','se possível','ao acaso']
function marcarRegente(id){
 pre.reg=(id+regentes.length)%regentes.length
 const g=regentes[pre.reg]
 const cards=$('regentes')
 cards.replaceChildren()
 for(let i=-2;i<=2;i++){
  const r=regentes[(pre.reg+i+regentes.length)%regentes.length]
  const b=el('button','retrato')
  b.append(quadro(r.id,{alto:r.valor}))
  b.setAttribute('aria-label',(i?'Escolher ':'Ampliar ')+r.nome)
  b.onclick=()=>{
   if(!i)return verRegente(r.id)
   marcarRegente(r.id)
   cards.children[2].focus({preventScroll:true})
  }
  cards.append(b)
 }
 $('poder').innerHTML='<h2>'+g.nome+'</h2><h3 class="rot ornamento">'+g.poder+'</h3><p>'+cor(g.texto)+'</p>'
}
function galeria(){
 popup('Os 22 Regentes','<div class="colecao"></div>')
 for(const g of regentes){
  const b=el('button')
  b.append(quadro(g.id,{alto:g.valor}),g.nome)
  b.setAttribute('aria-pressed',g.id===pre.reg)
  b.setAttribute('aria-label',g.nome+' · '+g.poder+'. '+g.texto)
  b.onclick=()=>{panel.close();marcarRegente(g.id)}
  inside.firstChild.append(b)
 }
}
function notaBaralho(){
 const [t,v]=$('meuBaralho').value.split(':')
 const monte=t==='m'
 $('notaBaralho').textContent=monte?'Experimental. Um único monte de 56 cartas para os dois, e cada carta aparece uma vez no duelo. O Eclipse entra junto para o duelo acabar por queda, nunca por falta de cartas.':t==='i'?iniciais[+v][1]:notas[v]
 $('baralhoRival').disabled=monte
 $('baralhoRival').parentElement.hidden=monte
 $('eclipse').disabled=monte
 if(monte)$('eclipse').checked=true
}
function montarPreparo(){
 $('anterior').onclick=()=>marcarRegente(pre.reg-1)
 $('proximo').onclick=()=>marcarRegente(pre.reg+1)
 $('todos').onclick=galeria
 const tipos=Object.keys(composicoes).map(n=>'<option value="c:'+n+'">'+n+(composicoes[n]?' · '+composicoes[n].join('/'):'')+'</option>').join('')
 const livro=iniciais.map(([r],i)=>'<option value="i:'+i+'">Inicial · '+r+'</option>').join('')
 for(const id of ['meuBaralho','baralhoRival'])$(id).innerHTML='<optgroup label="Sorteados">'+tipos+'</optgroup><optgroup label="Do livro de regras">'+livro+'</optgroup>'
 $('meuBaralho').insertAdjacentHTML('beforeend','<optgroup label="Sem baralho fixo"><option value="m:comum">Monte comum · 56 cartas</option></optgroup>')
 $('eclipse').checked=true
 $('regRival').innerHTML='<option value="-1">Sortear</option>'+regentes.map(g=>'<option value="'+g.id+'">'+g.valor+' · '+g.nome+'</option>').join('')
 $('plano').innerHTML=[1,0,2,3].map(i=>'<option value="'+i+'">'+planos[i]+' · '+estilos[i]+'</option>').join('')
 $('meuBaralho').onchange=notaBaralho
 $('comecar').onclick=()=>{
  cfg={reg:pre.reg,rivalPedido:+$('regRival').value,meu:$('meuBaralho').value,deles:$('baralhoRival').value,plano:+$('plano').value,eclipse:$('eclipse').checked}
  cfg.monte=cfg.meu.startsWith('m:')
  iniciar(false)
 }
 marcarRegente(pre.reg);notaBaralho()
}
const montar=valor=>{const [t,v]=valor.split(':');return t==='i'?[...iniciais[+v][2]]:sortear(v)}
function iniciar(revanche){
 if(!revanche){
  cfg.rival=cfg.rivalPedido<0?Math.floor(Math.random()*22):cfg.rivalPedido
  if(!cfg.monte){cfg.ids=montar(cfg.meu);cfg.jds=montar(cfg.deles)}
 }
 const cartas=cfg.monte?{monte:embaralhar(menores.map(k=>k.id))}:{ids:embaralhar([...cfg.ids]),jds:embaralhar([...cfg.jds])}
 S=novoDuelo({reg:cfg.reg,rival:cfg.rival,...cartas,plano:cfg.plano,eclipse:cfg.eclipse})
 $('bBaralho').querySelector('span').textContent=S.comum?'Suas cartas':'Seu baralho'
 ui={sel:null,troca:null}
 $('ferramentas').hidden=false;$('preparo').hidden=true;$('jogo').hidden=false
 if(panel.open)panel.close()
 let visto=false
 try{visto=localStorage.getItem('alma-ajuda')==='1';localStorage.setItem('alma-ajuda','1')}catch{}
 if(!visto){
  desenhar()
  ajuda()
  panel.addEventListener('close',abrirRodada,{once:true})
 }else abrirRodada()
}
function preparo(){
 if(panel.open)panel.close()
 $('ferramentas').hidden=true;$('jogo').hidden=true;$('preparo').hidden=false;window.scrollTo(0,0)
 $('regentes').children[2].focus({preventScroll:true})
}

// Mesa
function desenharLado(node,p,rival,fechado=false){
 const quando=fechado?"Resolve na próxima rodada":"Resolve nesta rodada"
 const g=regentes[p.reg]
 const rb=el('button','regente')
 rb.append(quadro(p.reg,{alto:g.valor}))
 rb.setAttribute('aria-label','Regente '+g.nome+'. Ampliar')
 rb.onclick=()=>verRegente(p.reg)
 const marcas=[]
 if(p.hurt)marcas.push('<span class="dano">Sofreu dano na última rodada</span>')
 if(p.guard)marcas.push('<span class="escudo">Escudo guardado '+p.guard+'</span>')
 if(p.spent)marcas.push(g.poder+' já usado')
 const vistos=naipes.filter((_,i)=>p.mask>>i&1)
 if(vistos.length)marcas.push('Passado · '+vistos.join(', '))
 if(p.reg===5&&p.last)marcas.push('Último naipe · '+naipes[Math.log2(p.last)])
 const info=el('div','quem',
  '<div class="identidade"><small class="rot">'+(rival?'Rival':'Você')+'</small>'+
  '<strong>'+icone('heart')+vida(p.hp)+'<span> / 20 de vida</span></strong></div>'+
  '<div class="barra" style="--hp:'+Math.max(0,Math.min(20,p.hp))*5+'%"></div>'+
  '<h2>'+g.nome+'</h2><p><b>'+g.poder+'.</b> '+cor(g.texto)+'</p>'+
  '<div class="marcas">'+marcas.join(' · ')+'</div>')
 const omen=!rival&&ui.troca!=null?ui.troca:p.omen
 const zona=el(omen>=0?'button':'div','zona')
 const titulo=rival?'Presságio rival':'Seu Presságio'
 if(omen>=0){
  zona.append(carta(omen,true),el('div',null,'<small class="rot">'+titulo+'</small><h3>'+nome(omen)+'</h3>'+
   '<p>'+cor(menores[omen].texto)+'</p>'+(!S.fim?'<strong>'+icone('moon')+quando+'</strong>':'')))
  zona.setAttribute('aria-label',titulo+' · '+nome(omen)+'. '+menores[omen].texto+(S.fim?'':' '+quando+'.')+' Ampliar')
  zona.onclick=()=>verCarta(omen)
 }else{
  zona.append(el('span','espaco',icone('moon')),el('div',null,'<small class="rot">'+titulo+'</small><p>Nenhuma carta preparada</p>'))
 }
 node.replaceChildren(rb,info,zona)
}
function desenharEstoques(){
 const v=document.querySelector('.versos')
 v.replaceChildren()
 for(let i=0;i<S.e.hand.length;i++){
  const verso=el('span','back')
  verso.style.setProperty('--i',i-(S.e.hand.length-1)/2)
  v.append(verso)
 }
 $('contagem').textContent='Mão rival · '+S.e.hand.length+(S.comum?'':'   /   Baralho · '+S.e.stock.length)
 $('quantidade').innerHTML=icone('cards')+'Sua mão · '+S.d.hand.length
 $('estoque').textContent=(S.comum?'Monte comum':'Seu baralho')+' · '+S.d.stock.length
}
const maoVisivel=()=>ui.troca==null?S.d.hand:S.d.hand.filter(i=>i!==ui.troca).concat(S.a.omen)
// Em telas estreitas, também é possível percorrer a mão sem arrastar.
function navegacaoMao(){
 const mao=$('mao'),fim=mao.scrollWidth-mao.clientWidth
 $('voltarMao').hidden=$('avancarMao').hidden=fim<2
 $('voltarMao').disabled=mao.scrollLeft<1
 $('avancarMao').disabled=mao.scrollLeft>=fim-1
}
function percorrerMao(sentido){
 const mao=$('mao')
 mao.scrollBy({left:sentido*mao.clientWidth*.78,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
$('voltarMao').onclick=()=>percorrerMao(-1)
$('avancarMao').onclick=()=>percorrerMao(1)
$('mao').onscroll=navegacaoMao
new ResizeObserver(navegacaoMao).observe($('mao'))
function desenharMao(){
 const box=$('mao');box.replaceChildren()
 for(const id of maoVisivel()){
  const k=menores[id],b=el('button','carta'+(id===ui.sel?' sel':''))
  b.dataset.id=id
  b.append(carta(id));b.style.setProperty('--i',box.childElementCount-(S.d.hand.length-1)/2)
  b.setAttribute('aria-label',k.nome+', '+tarot(k)+'. '+k.texto);b.setAttribute('aria-pressed',id===ui.sel)
  if(id===S.compra[0]&&!S.fim)b.append(el('span','nova','Nova'))
  b.disabled=!!S.fim
  b.onclick=()=>{
   ui.sel=ui.sel===id?null:id
   for(const c of box.children){
    const sel=c===b&&ui.sel!=null
    c.classList.toggle('sel',sel)
    c.setAttribute('aria-pressed',sel)
   }
   desenharEscolha()
   if(ui.sel!=null){
    b.scrollIntoView({block:'nearest',inline:'nearest'})
    $('escolha').scrollIntoView({block:'nearest'})
   }
  }
  box.append(b)
 }
 if(!box.children.length)box.append(el('p','vazio','Sua mão está vazia.'))
 box.scrollLeft=0
 navegacaoMao()
}
function somas(e){
 const p=[]
 if(e.a)p.push(e.a+' de ataque'+(e.p?', ignora '+e.p+' de escudo':''))
 if(e.b)p.push(e.b+' de escudo'+(e.r?', '+e.r+' reflete':''))
 if(e.h)p.push(e.h+' de cura')
 if(e.gift)p.push('rival recupera '+e.gift+' de vida')
 if(e.t)p.push('transferência do Cálice')
 if(e.d)p.push('custa '+e.d+' de vida')
 return cor(p.join(' · '))
}
// O motor já comprou a carta seguinte quando jogar retorna. Até avançar,
// o saldo usa a entrada da rodada encerrada, sem antecipar a próxima mão.
const fechar=$('fechar'),cena=$('cena')
const reduzido=matchMedia('(prefers-reduced-motion: reduce)')
let sequencia=null
function configurarBotao(texto,apagado=false){
 fechar.disabled=apagado
 fechar.textContent=texto
}
function fase(indice){
 for(const [i,item] of Array.from($('fases').children).entries()){
  item.classList.toggle('feita',i<indice)
  if(i===indice)item.setAttribute('aria-current','step')
  else item.removeAttribute('aria-current')
 }
}
function trilho(r,extra){
 $('atual').textContent=extra?'Extra · '+r:'Rodada '+r
 $('limiar').textContent=S.eclipse?'Eclipse · 9':''
 $('limiar').hidden=!S.eclipse
 const lista=$('rodadas')
 lista.replaceChildren()
 const inicio=Math.max(1,r-13)
 for(let n=inicio;n<inicio+17;n++){
  const perda=S.eclipse&&n>=9?3:0
  const item=el('li',perda?'eclipsada':'',n+(perda?'<small>−'+perda+'</small>':''))
  item.setAttribute('aria-label','Rodada '+n+(perda?', menos '+perda+' de vida':''))
  if(n===r)item.setAttribute('aria-current','step')
  if(n<r)item.classList.add('feita')
  lista.append(item)
 }
}
function selecionarMomento(acao,b){
 ui.acao=acao
 for(const opcao of b.parentElement.children)opcao.setAttribute('aria-pressed',opcao===b)
 configurarBotao('Fechar jogada')
 fechar.focus({preventScroll:true})
}
fechar.onclick=()=>{
 if(sequencia)return
 if(!$('saldo').hidden){
  if(S.fim)iniciar(true)
  else abrirRodada()
 }else if(ui.acao){
  const entrada=jogar(S,ui.acao)
  ui.acao=null
  apresentar(2220,()=>animarRodada(entrada),()=>encerrarRodada(entrada))
 }
}
function encerrarRodada(e){
 ui={sel:null,troca:null}
 fase(4)
 $('turno').hidden=true
 $('saldo').hidden=false
 $('pronto').hidden=$('contagem').hidden=$('rever').hidden=true
 document.querySelector('.versos').hidden=true
 $('rodada').textContent='Rodada '+e.r+(e.extra?' · extra':'')
 $('aviso').textContent=e.novaExtra?'Vidas iguais. Os dois voltam com 1 de vida para a rodada extra.':''
 for(const [i,lado] of [S.a,S.b].entries()){
  desenharLado($(i?'ladoRival':'ladoVoce'),{...lado,hp:e.lados[i].hp1},!!i,true)
 }
 const saldo=$('saldo')
 saldo.innerHTML='<div class="placa"><div class="rot">'+(e.fim?'Fim do duelo · '+e.r+' rodadas':'Saldo de vida')+'</div>'+
  '<h2>'+(e.fim?veredito(e.fim):e.novaExtra?'Rodada extra':'Fim da rodada')+'</h2>'+
  (e.fim?'<p>'+fimTexto(e.fim)+'</p>':'')+'</div>'+
  '<div class="vidas"></div><div class="consultas"><button id="narracao">'+icone('eye')+'Ver revelação</button><button id="conta">'+icone('book')+'Conta completa</button></div>'
 for(const [i,l] of e.lados.entries()){
  const sec=el('section',null,'<div><small>'+(i?'Rival':'Você')+' · '+regentes[l.reg].nome+'</small>'+
   icone('heart')+vida(l.hp0)+' → <b class="'+(l.hp1<l.hp0?'dano':l.hp1>l.hp0?'cura':'')+'">'+vida(l.hp1)+'</b></div>')
  const jogada=el('div','resumoJogada',descrever(l))
  sec.firstChild.append(jogada)
  saldo.querySelector('.vidas').append(sec)
 }
 $('narracao').onclick=()=>revelar(e)
 $('conta').onclick=()=>revelar(e,true)
 if(e.fim){
  const nova=el('button',null,icone('duel')+'Nova partida')
  nova.onclick=preparo
  saldo.querySelector('.consultas').append(nova)
 }
 configurarBotao(e.fim?'Revanche':'Próxima rodada')
 saldo.scrollIntoView({block:'nearest'})
 fechar.focus({preventScroll:true})
}

// Cada sequência tem uma única saída, inclusive ao pular ou redimensionar.
// Só as cópias no palco se movem. Os alvos na mesa mantêm o espaço reservado.
function apresentar(ms,montar,concluir){
 if(reduzido.matches||!Element.prototype.animate){concluir();return}
 const partes=[document.querySelector('.topo'),$('mesa'),$('turno'),$('saldo')]
 const seq=sequencia={animacoes:[],tempos:[],concluir,partes}
 cena.hidden=false
 document.body.classList.add('animando')
 partes.forEach(p=>p.inert=true)
 configurarBotao('Pular animação')
 fechar.focus({preventScroll:true})
 try{
  montar()
  depois(ms,terminar)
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
 seq.tempos.push(setTimeout(()=>{if(sequencia===seq)fn()},ms))
}
function animar(no,quadros,duracao,atraso=0,easing='ease-in-out',fill='both'){
 sequencia.animacoes.push(no.animate(quadros,{duration:duracao,delay:atraso,easing,fill}))
}
function pular(e){
 if(!sequencia)return
 e.preventDefault()
 e.stopImmediatePropagation()
 terminar()
}
document.addEventListener('click',pular,true)
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'&&e.key!==' ')return
 if(e.repeat){if(sequencia||e.target===fechar)e.preventDefault();return}
 pular(e)
},true)
reduzido.addEventListener('change',terminar)
window.addEventListener('resize',terminar)

const retangulo=no=>no.getBoundingClientRect()
function deslocamento(de,para){
 const x=de.left+de.width/2-para.left-para.width/2
 const y=de.top+de.height/2-para.top-para.height/2
 return 'translate('+x+'px,'+y+'px) scale('+de.width/para.width+')'
}
function transportar(origem,destino,id,atraso=0,compra=false){
 const caixa=retangulo(destino)
 const copia=el('div','voo')
 Object.assign(copia.style,{left:caixa.left+'px',top:caixa.top+'px',width:caixa.width+'px'})
 copia.append(carta(id))
 cena.append(copia)
 animar(destino,[{opacity:0},{opacity:0}],1)
 animar(copia,[{transform:deslocamento(origem,caixa)+' rotate(-9deg)'},{transform:'none'}],350,atraso)
 if(compra){
  const verso=el('span','back')
  copia.append(verso)
  animar(verso,[{opacity:1},{opacity:0}],100,atraso+105)
 }
}
function abrirRodada(){
 desenhar()
 const nova=$('mao').querySelector('.nova')?.parentElement
 if(nova)$('mao').scrollLeft=$('mao').scrollWidth
 window.scrollTo(0,0)
 // Em telas baixas, trazer a compra para dentro da área útil.
 if(nova&&retangulo($('estoque')).bottom>retangulo($('controle')).top)$('estoque').scrollIntoView({block:'nearest'})
 fase(0)
 apresentar(nova?780:460,()=>{
  const faixa=el('div','faixaRodada','<small class="rot">'+(S.extra?'Rodada extra':'Duelo de Arcanos')+'</small><h2>Rodada '+S.r+'</h2><p>'+$('aviso').textContent+'</p>')
  cena.append(faixa)
  animar(faixa,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none',offset:.2},{opacity:1,offset:.8},{opacity:0,transform:'translateY(-8px)'}],450)
  if(nova){
   const estoque=retangulo($('estoque'))
   const topo=retangulo($('controle')).top
   transportar({left:estoque.left,top:Math.min(estoque.top,topo-25),width:15,height:24},nova,S.compra[0],415,true)
  }
 },()=>{
  fase(1)
  desenharEscolha()
  const alvo=nova||$('mao').querySelector('button')||fechar
  alvo.focus({preventScroll:true})
 })
}
function trocar(id){
 const ida=id!=null
 const sai=ida?id:S.a.omen,entra=ida?S.a.omen:ui.troca
 const naMao=i=>$('mao').querySelector('[data-id="'+i+'"]')
 const pressagio=()=>$('ladoVoce').querySelector('.zona').firstChild
 const mao=retangulo(naMao(sai)),zona=retangulo(pressagio())
 ui={sel:null,troca:id}
 desenhar()
 const alvo=naMao(entra)
 alvo.scrollIntoView({block:'nearest',inline:'nearest'})
 apresentar(370,()=>{
  transportar(mao,pressagio(),sai)
  transportar(zona,alvo,entra)
 },()=>{
  desenharEscolha()
  alvo.focus({preventScroll:true})
 })
}

// Revelação simultânea em dois campos, com as cartas preparadas nas bordas.
function campo(l,i){
 const area=el('div','campo',
  '<div class="combatente"><div><small class="rot">'+(i?'Rival':'Você')+'</small><strong>'+icone('heart')+'<span>'+vida(l.hp0)+'</span></strong><div class="medidor"><i></i></div></div></div>'+
  '<div class="selo">'+(i?'Rival pronto':'Jogada travada')+'</div>'+
  '<div class="par"></div><div class="destino">'+icone('history')+'Passado</div>')
 area.firstChild.prepend(quadro(l.reg,{alto:regentes[l.reg].valor}))
 return area
}
function moverCartas(area,l,i){
 const m=l.jogada
 const id=m.set>=0?m.set:m.now
 const par=area.querySelector('.par')
 const zona=$(i?'ladoRival':'ladoVoce').querySelector('.zona').firstChild
 const passado=retangulo(area.querySelector('.destino'))
 function recolher(no){
  const pos=retangulo(no)
  const alvo={left:passado.left+passado.width/2-9,top:passado.top,width:18,height:passado.height}
  animar(no,[{transform:'none',opacity:1},{transform:deslocamento(alvo,pos),opacity:0}],300,1750)
 }
 if(m.fore>=0){
  const anterior=el('div','anterior')
  anterior.append(carta(m.fore),el('div','anuncio',icone('moon')+'Presságio'))
  par.append(anterior)
  const origem=retangulo(zona)
  const inicio=deslocamento(origem,retangulo(anterior))
  animar(anterior,[{transform:inicio,opacity:0},{transform:'none',opacity:1}],320,490)
  if(id<0)recolher(par)
 }
 if(id<0)return
 const lugar=el('div','lugar')
 const virada=el('div','virada')
 virada.append(el('span','back'),carta(id))
 lugar.append(virada)
 par.append(lugar)
 const fonte=i?$('pronto').querySelector('.back'):$('mao').querySelector('.sel')
 const origem=retangulo(fonte)
 const pos=retangulo(lugar)
 const inicio=origem.width?deslocamento(origem,pos):'translateY(-40vh) scale(.5)'
 animar(fonte,[{opacity:0},{opacity:0}],1)
 animar(lugar,[{transform:inicio+' rotate(-8deg)'},{transform:'none'}],280,i?70:0)
 animar(virada,[{transform:'rotateY(0deg)'},{transform:'rotateY(180deg)'}],360,475)
 if(m.set>=0){
  const rot=el('div','anuncio',icone('moon')+'Presságio')
  lugar.append(rot)
  animar(rot,[{opacity:0},{opacity:1}],170,780)
  animar(lugar,[{transform:'none'},{transform:deslocamento(retangulo(zona),pos)}],290,1710,'ease-in','forwards')
 }else{
  // Um invólucro separado evita que a saída substitua a animação de entrada.
  recolher(par)
 }
}
function efeitos(area,outro,l,oponente){
 const r=l.res
 const hp=area.querySelector('.combatente')
 const barra=area.querySelector('.medidor i')
 const nivel=v=>'scaleX('+Math.min(1,Math.max(0,v/20))+')'
 animar(barra,[{transform:nivel(l.hp0)},{transform:nivel(l.hp1)}],380,1170)
 depois(1280,()=>{hp.querySelector('strong span').textContent=vida(l.hp1)})
 function cruzar(classe,tempo,bloqueio=false){
  const raio=el('span','raio '+classe)
  hp.append(raio)
  const distancia=retangulo(outro).left-retangulo(area).left
  const x=distancia-(bloqueio?Math.sign(distancia)*retangulo(hp).width*.5:0)
  animar(raio,[{transform:'translateX(0) scaleX(.15)',opacity:0},
   {opacity:1,offset:.25},{opacity:1,offset:.86},
   {transform:'translateX('+x+'px) scaleX(1)',opacity:0}],300,tempo)
 }
 if(r.attack)cruzar('dano',855,oponente.res.block>0)
 if(r.reflected)cruzar('escudo',1120)
 if(r.transfer<0)cruzar('cura',1000)
 if(l.ef.b){
  const defesa=el('div','defesa','<svg viewBox="0 0 44 52"><path d="M22 2L42 9V22Q42 38 22 50Q2 38 2 22V9Z"/></svg><b>'+r.block+'</b>')
  hp.append(defesa)
  animar(defesa,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)',offset:.22},{opacity:1,transform:'scale(1.15)',offset:.6},{opacity:0,transform:'scale(1)'}],710,790)
 }
 const textos=[]
 const numero=(tipo,n,rotulo)=>{if(n)textos.push('<b class="'+tipo+'">'+(n>0?'+':'')+vida(n)+' '+rotulo+'</b>')}
 numero('dano',-r.damage,'dano')
 numero('cura',r.heal,'cura')
 numero('custo',-r.loss,'custo')
 if(r.block)textos.push('<b class="escudo">'+r.block+' bloqueado</b>')
 if(r.reflected)textos.push('<b class="escudo">'+r.reflected+' de reflexo</b>')
 numero('cura',r.transfer,'Cálice')
 numero('custo',-r.fatigue,'Eclipse')
 if(l.despertar)numero('cura',1,'Despertar')
 const numeros=el('div','numeros',textos.join(''))
 hp.append(numeros)
 animar(numeros,[{opacity:0,transform:'translateY(18px)'},{opacity:1,offset:.16},{opacity:1,offset:.85},{opacity:0,transform:'translateY(-12px)'}],930,1040)
}
function animarRodada(e){
 const duelo=el('div','confronto')
 const campos=e.lados.map(campo)
 duelo.append(...campos)
 cena.append(duelo)
 animar(duelo,[{opacity:0},{opacity:1}],145)
 depois(385,()=>fase(2))
 depois(850,()=>fase(3))
 depois(1740,()=>fase(4))
 for(const [i,area] of campos.entries()){
  moverCartas(area,e.lados[i],i)
  efeitos(area,campos[1-i],e.lados[i],e.lados[1-i])
 }
 if(e.fim||e.novaExtra){
  const fim=el('div','faixaRodada desfecho','<small class="rot">'+(e.fim?'Fim do duelo':'Vidas iguais')+'</small><h2>'+(e.fim?veredito(e.fim):'Rodada extra')+'</h2>')
  cena.append(fim)
  animar(fim,[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1)'}],265,1880)
 }
}
function fimTexto(f){
 const [a,b]=f.hp.map(vida)
 return {
  queda:f.res>0?'A vida do Regente rival chegou a '+b+'. Você terminou com '+a+'.':'A vida do seu Regente chegou a '+a+'. O rival terminou com '+b+'.',
  dupla:'Os dois caíram na mesma rodada. Vale a vida final: '+a+' contra '+b+'.'+(f.res?' Quem cai menos vence.':' Vidas iguais e sem carta para a rodada extra: empate.'),
  estoque:'As cartas acabaram com os dois de pé. Vence a maior vida: '+a+' contra '+b+'.',
  extra:'Na rodada extra vale a vida final: '+a+' contra '+b+'.'
 }[f.tipo]
}
const veredito=f=>f.res>0?'Vitória':f.res<0?'Derrota':'Empate'
function desenharEscolha(){
 const box=$('escolha')
 box.replaceChildren()
 const botao=(rotulo,fn)=>{const b=el('button','action',rotulo);b.onclick=fn;box.append(b)}
 ui.acao=null
 configurarBotao(ui.sel==null?'Escolha uma carta':'Escolha o momento',true)
 const ops=jogadas(S),rot='<small class="rot">Rodada '+S.r+(S.extra?' · extra':'')+'</small>'
 if(!S.d.hand.length){
  box.append(el('div',null,rot+'<h2>Sem cartas na mão</h2><p>'+(S.a.omen>=0?'Seu Presságio, '+nome(S.a.omen)+', resolve sozinho.':'Você passa esta rodada.')+'</p>'))
  ui.acao=ops[0]
  configurarBotao(S.a.omen>=0?'Resolver Presságio':'Passar a rodada')
  return
 }
 if(ui.sel==null){
  const dica=S.extra?'Na rodada extra só se joga no Presente.':S.a.omen>=0||ui.troca!=null?'Seu Presságio resolve junto da carta que você jogar agora e vale '+bonus+' a mais.':'Jogue agora ou prepare um Presságio para a próxima rodada.'
  box.append(el('div','instrucao','<small class="rot ornamento">'+icone('star')+'Sua vez</small><h2>Escolha uma carta</h2><p>Selecione uma carta da mão para ver o efeito e a previsão.</p><p>'+dica+'</p><small class="hint">'+icone('eye')+'O rival já escolheu em segredo.</small>'))
 }else{
  const k=menores[ui.sel],troca=ui.troca!=null
  const agora=troca?ops.find(o=>o.swap&&o.fore===ui.troca&&o.now===ui.sel):ops.find(o=>!o.swap&&o.now===ui.sel)
  const depois=troca?null:ops.find(o=>o.set===ui.sel)
  box.append(el('div',null,'<small class="rot">'+tarot(k)+' · Arcano Menor</small><h2>'+k.nome+'</h2><p class="effect">'+cor(k.texto)+'</p>'))
  const ch=el('div','choices')
  const b1=el('button','now','<svg><use href="#sun"/></svg><span>'+(agora.fore>=0?'Jogar agora com o Presságio':'Jogar agora')+'<small>'+(somas(previsao(S,agora))||'Sem efeito próprio nesta rodada')+'</small></span>')
  b1.onclick=()=>selecionarMomento(agora,b1)
  const extra=depois?somas(previsao(S,depois)):''
  const motivo=depois?'Fica à vista e resolve na próxima rodada, com '+bonus+' a mais.'+(extra?' Nesta rodada, '+extra+'.':'')
   :S.extra?'Na rodada extra só se joga no Presente'
   :troca?'A troca já definiu seu Presságio':'Você já tem um Presságio em resolução'
  const b2=el('button','later','<svg><use href="#moon"/></svg><span>Preparar Presságio<small>'+motivo+'</small></span>')
  if(depois)b2.onclick=()=>selecionarMomento(depois,b2);else b2.disabled=true
  for(const b of [b1,b2])b.setAttribute('aria-pressed','false')
  ch.append(b1,b2);box.append(ch)
  box.append(el('p','hint',icone('eye')+'A previsão soma suas cartas, o Presságio cumprido e o poder do Regente, antes do limite de 20 de vida e da jogada oculta do rival.'))
  if(!troca&&ops.some(o=>o.swap&&o.fore===ui.sel))botao('Salto de fé · Trocar Presságio',()=>trocar(ui.sel))
 }
 if(ui.troca!=null){
  box.append(el('p','lembrete','<b>Salto de fé.</b> '+nome(ui.troca)+' entra como Presságio e '+nome(S.a.omen)+' voltou à mão. Escolha o Presente.'))
  botao('Desfazer troca',()=>trocar(null))
 }
}
function desenhar(){
 $('saldo').hidden=true
 $('turno').hidden=false
 $('pronto').hidden=false
 $('pronto').querySelector('.back').hidden=!S.e.hand.length
 $('contagem').hidden=false
 document.querySelector('.versos').hidden=false
 trilho(S.r,S.extra)
 fase(1)
 $('rodada').textContent=S.fim?'Fim do duelo':'Rodada '+S.r+(S.extra?' · extra':'')
 const perda=S.eclipse&&!S.fim&&S.r>=9?3:0
 $('aviso').textContent=[S.extra&&!S.fim?'Vence quem terminar com mais vida.':'',perda?'No Eclipse, ambos perdem '+perda+' de vida.':''].filter(Boolean).join(' ')
 $('rever').hidden=!S.log.length
 desenharLado($('ladoRival'),S.b,true)
 desenharLado($('ladoVoce'),S.a,false)
 desenharEstoques()
 desenharMao();desenharEscolha()
}

// Revelação e Passado
function descrever(l){
 const m=l.jogada,p=[]
 if(m.swap)p.push('Salto de fé: '+nome(l.pressagioAntes)+' voltou à mão')
 if(m.fore>=0)p.push('Presságio: <b>'+nome(m.fore)+'</b>')
 if(m.now>=0)p.push('Presente: <b>'+nome(m.now)+'</b>')
 if(m.set>=0)p.push('Preparou <b>'+nome(m.set)+'</b>')
 return p.join('<br>')||'Passou'
}
function poderTxt(l){
 const b=l.bonus,p=[]
 if(b.a)p.push('+'+b.a+' de ataque')
 if(b.b)p.push('+'+b.b+' de escudo'+(b.r?' que reflete':''))
 if(b.h)p.push('+'+b.h+' de cura')
 if(b.p)p.push('ignora +'+b.p+' de escudo')
 if(l.jogada.swap)p.push('trocou o Presságio')
 if(l.despertar)p.push('voltou com 1 de vida')
 if(l.res.guard)p.push('guarda '+l.res.guard+' de escudo')
 return p.length?regentes[l.reg].poder+': '+p.join(', '):''
}
const campos=[
 ['Jogada',descrever],
 ['Presságio cumprido',l=>l.jogada.fore>=0?'+'+bonus:''],
 ['Regente',poderTxt],
 ['Ataque',l=>l.res.attack?l.res.attack+(l.ef.p?' · ignora '+l.ef.p+' de escudo':''):''],
 ['Escudo',l=>l.ef.b?l.ef.b+' · bloqueou '+l.res.block+(l.res.reflected?' · devolveu '+l.res.reflected:''):''],
 ['Dano sofrido',(l,o)=>l.res.damage?'<b>'+l.res.damage+'</b>'+(o.res.reflected?' ('+o.res.reflected+' por reflexo)':''):'0'],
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
  if(m.swap)f.push(S1+' usou o Salto de fé: '+n(nome(m.fore))+' entrou como Presságio e '+nome(l.pressagioAntes)+' voltou à mão.'+(l.bonus.b?' A troca valeu '+cor(l.bonus.b+' de escudo')+'.':''))
  const cartas=[m.fore,m.now].filter(i=>i>=0).map(i=>n(nome(i)))
  if(cartas.length)f.push(S1+' resolveu '+(m.fore>=0?'o Presságio ':'')+cartas.join(' junto com ')+'.'+(m.fore>=0?' O Presságio cumprido valeu '+bonus+'.':''))
  if(m.set>=0)f.push(S1+' preparou '+n(nome(m.set))+' como Presságio.'+(e.fim?' A carta ficou sem resolver.':' A carta fica à vista e resolve na próxima rodada.'))
  if(!cartas.length&&m.set<0)f.push(S1+' passou a rodada.')
  const poder=poderTxt(l)
  if(poder&&!m.swap)f.push((eu?'Seu Regente':'O Regente rival')+' usou '+cor(poder)+'.')
  if(l.res.attack){
   const passou=o.res.damage-l.res.reflected
   f.push('<i class="k dano">'+S1+' atacou com '+l.res.attack+'</i>'+(l.ef.p?', ignorando '+l.ef.p+' de escudo':'')+'. '+
    (o.res.block?O1+' <i class="k escudo">bloqueou '+o.res.block+'</i> e sofreu '+n(passou)+'.':O1+' não bloqueou nada e sofreu '+n(passou)+'.')+
    (o.res.reflected?' O escudo refletor devolveu '+n(o.res.reflected)+' de dano a quem atacou.':''))
  }
  if(l.res.heal)f.push('<i class="k cura">'+S1+' recuperou '+l.res.heal+' de vida</i>.')
  if(l.ef.h+o.ef.gift>l.res.heal)f.push('A cura '+(eu?'do seu Regente':'do rival')+' atingiu o limite de 20 de vida antes do dano.')
  if(l.res.loss)f.push('<i class="k custo">'+S1+' pagou '+l.res.loss+' de vida</i> pelo efeito da própria carta.')
 }
 if(a.res.transfer)f.push('O Cálice do Destino passou '+n(Math.abs(a.res.transfer))+' de vida '+(a.res.transfer>0?'do rival para você':'de você para o rival')+'.')
 if(a.res.fatigue)f.push('<i class="k custo">O Eclipse tirou '+a.res.fatigue+' de vida de cada um</i>.')
 return '<ul class="narra">'+f.map(t=>'<li>'+t+'</li>').join('')+'</ul>'
}
function ajuda(){
 popup('Como jogar','<div class="ajuda">'+
  '<p><b>Objetivo.</b> Levar a vida do Regente rival a 0. Os dois começam com 20.</p>'+
  '<h3>Cada rodada</h3><ol>'+
  '<li>Você compra uma carta e <b>escolhe uma da mão</b>. O rival escolhe ao mesmo tempo, em segredo.</li>'+
  '<li><b>Jogar agora</b> usa o efeito nesta rodada. Ao <b>Preparar Presságio</b>, você deixa a carta à vista do rival. Ela resolve na próxima rodada junto da carta que você jogar. Por ter esperado, você ganha '+bonus+' nessa rodada: é o <b>Presságio cumprido</b>.</li>'+
  '<li>Use <b>Fechar jogada</b> para confirmar. Clique ou pressione Enter ou Espaço para pular a animação. Confira o saldo e avance em <b>Próxima rodada</b>.</li>'+
  '<li>As duas escolhas são <b>reveladas juntas</b> e os dois lados são calculados ao mesmo tempo. Ninguém age primeiro.</li></ol>'+
  '<h3>O que as cartas fazem</h3><ul>'+
  '<li><i class="k dano">Dano</i> tira vida do Regente rival.</li>'+
  '<li><i class="k escudo">Escudo</i> bloqueia dano só nesta rodada. O que sobrar se perde.</li>'+
  '<li><i class="k cura">Cura</i> recupera vida, até o limite de 20.</li>'+
  '<li><i class="k fura">Ignorar escudo</i> faz o ataque atravessar parte do escudo rival.</li>'+
  '<li><i class="k custo">Custo</i> é vida que você mesmo paga para usar a carta.</li></ul>'+
  '<details><summary>Onde olhar na mesa</summary><ul>'+
  '<li><b>Em cima</b>, o rival. <b>Logo abaixo</b>, você. Cada lado mostra a vida, o poder do Regente e o Presságio que vai resolver.</li>'+
  '<li>Em <b>Sua mão</b>, selecione uma carta para ver as duas opções com a previsão do que ela soma. Você pode mudar de carta antes de confirmar.</li>'+
  '<li>Leia o <b>poder do Regente rival</b> antes de decidir a jogada.</li></ul></details>'+
  '<details><summary>Como acaba o duelo</summary><ul>'+
  '<li>Quem chegar a 0 de vida perde. Se os dois caírem na mesma rodada, vence quem ficou com mais vida.</li>'+
  '<li>Com o <b>Eclipse</b>, a partir da rodada 9 os dois perdem 3 de vida por rodada.</li></ul></details></div>')
 acoes(['Entendi',()=>panel.close()])
}
function revelar(e,conta=false){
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
 if(e.fim&&e===S.log.at(-1))acoes(['Revanche',()=>iniciar(true)],['Nova partida',preparo],['Ver a mesa',()=>panel.close()])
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
 const html=S.log.length?S.log.slice().reverse().map((e,i)=>'<div class="entry"><small>Rodada '+e.r+(e.extra?' · extra':'')+'</small>'+
  e.lados.map((l,k)=>'<p><b>'+(k?'Rival':'Você')+'</b> · '+descrever(l).replaceAll('<br>',' · ')+'<br><span class="num">'+resumo(l,e.lados[1-k])+'</span></p>').join('')+
  '<button class="action" data-i="'+(S.log.length-1-i)+'">Ver a revelação</button></div>').join(''):'<p>Nenhuma rodada resolvida ainda.</p>'
 popup('Passado',html)
 for(const b of inside.querySelectorAll('[data-i]'))b.onclick=()=>revelar(S.log[+b.dataset.i])
}
function verBaralho(){
 const onde=new Map()
 const compra=!$('saldo').hidden&&!S.fim?S.compra[0]:-1
 S.d.hand.filter(i=>i!==compra).forEach(i=>onde.set(i,'Na mão'));S.d.past.forEach(i=>onde.set(i,'No Passado'))
 if(compra>=0&&!S.comum)onde.set(compra,'No baralho')
 if(!S.comum)S.d.stock.forEach(i=>onde.set(i,'No baralho'))
 if(S.a.omen>=0)onde.set(S.a.omen,'Presságio')
 const ids=[...onde.keys()].sort((x,y)=>x-y)
 const restam=S.d.stock.length+(compra>=0?(S.comum?2:1):0)
 popup(S.comum?'Suas cartas':'Seu baralho','<p>'+(S.comum?'Restam '+restam+' cartas no monte comum, para os dois. Abaixo, as que já passaram pela sua mão.':'Restam '+restam+' cartas para comprar. A ordem de compra fica oculta.')+'</p><div class="lista">'+
  ids.map(i=>'<div><span><b>'+nome(i)+'</b> <small>'+tarot(menores[i])+'</small><br>'+cor(menores[i].texto)+'</span><em>'+onde.get(i)+'</em></div>').join('')+'</div>')
}
$('bPassado').onclick=verPassado
$('bBaralho').onclick=verBaralho
$('bNova').onclick=preparo
$('bAjuda').onclick=ajuda
$('rever').onclick=()=>revelar(S.log.at(-1))
montarPreparo()

import {quadro} from './arte.js'
import {tirar} from './leituras.js'
// Tela do Oráculo. A lógica e os textos ficam em leituras.js. Nada é guardado entre visitas.
const $=id=>document.getElementById(id)
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
const acaso=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32
const calmo=matchMedia('(prefers-reduced-motion: reduce)')
const mesa=$('mesa'),acao=$('acao')
const conjunta=$('conjunta'),pedir=$('pedir'),pergunta=$('pergunta'),textoIA=$('textoIA')
const estado={tipo:'tres',completo:false,cartas:[],abertas:0,vez:0,pedido:null}

// Maiores e os cinco Menores pintados usam a pintura. Os outros Menores usam a pintura do naipe.
function face(c){
 const q=quadro(c.arte,{alto:c.numero,rodape:c.nome})
 if(q)return q
 const f=el('div','face')
 f.dataset.naipe=c.naipe
 f.append(el('span','reliquia'),el('span','quiet',c.nome))
 return f
}
function posicao(t,i){
 const art=el('article','posicao')
 art.style.setProperty('--i',i)
 const b=el('button','arcano')
 b.type='button'
 b.setAttribute('aria-label','Virar a carta da posição '+t.posicao)
 const giro=el('span','giro'),frente=el('span','frente')
 frente.setAttribute('aria-hidden','true')
 frente.append(face(t.carta))
 giro.append(el('span','verso'),frente)
 b.append(giro)
 const texto=el('div','leitura')
 texto.setAttribute('aria-live','polite')
 b.onclick=()=>abrir(art,t)
 art.append(el('h2','rot',t.posicao),b,texto)
 return art
}
function abrir(art,t){
 if(art.classList.contains('aberta'))return
 art.classList.add('aberta')
 const b=art.querySelector('.arcano')
 b.setAttribute('aria-label',t.carta.nome+', na posição '+t.posicao)
 b.querySelector('.frente').removeAttribute('aria-hidden')
 art.querySelector('.leitura').append(
  el('p','nota',t.nota),
  el('h3','',t.carta.nome),
  el('p','chaves',t.carta.chaves.split(', ').join(' · ')),
  el('p','',t.carta.texto)
 )
 estado.abertas++
 atualizar()
}
function atualizar(){
 const n=estado.cartas.length
 acao.textContent=estado.abertas<n?(n>1?'Virar todas':'Virar a carta'):'Nova tiragem'
 // A leitura conjunta só aparece com as três cartas abertas.
 conjunta.hidden=n!==3||estado.abertas<n
}
// Leitura das três cartas juntas, escrita por IA. O servidor local repassa o pedido ao Claude.
function mostrar(texto,cls){
 textoIA.replaceChildren(...texto.split(/\n\s*\n/).filter(t=>t.trim()).map(t=>el('p',cls,t.trim())))
}
async function lerJuntas(){
 const vez=estado.vez,ctrl=new AbortController()
 estado.pedido=ctrl
 pedir.hidden=true
 mostrar('Lendo as três cartas…','espera')
 // O leitor de tela só anuncia o texto quando ele estiver completo.
 textoIA.setAttribute('aria-busy','true')
 let texto=''
 try{
  const r=await fetch('oraculo/leitura',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,
   body:JSON.stringify({cartas:estado.cartas.map(t=>t.carta.n),pergunta:pergunta.value})})
  if(!r.ok)throw Error((await r.json().catch(()=>null))?.erro||'O servidor não respondeu à leitura.')
  const leitor=r.body.pipeThrough(new TextDecoderStream()).getReader()
  for(;;){
   const {done,value}=await leitor.read()
   if(done)break
   texto+=value
   if(vez===estado.vez)mostrar(texto)
  }
  if(!texto.trim())throw Error('A IA não devolveu texto. Tente de novo.')
  if(vez===estado.vez)textoIA.append(el('p','autoria','Leitura escrita por IA, a partir das três cartas.'))
 }catch(e){
  if(ctrl.signal.aborted||vez!==estado.vez)return
  mostrar(texto?texto+'\n\nA leitura foi interrompida.':e instanceof TypeError?'O servidor local não respondeu. Confira se ele está rodando.':e.message,texto?'':'erro')
  pedir.hidden=false
 }finally{
  if(vez===estado.vez)textoIA.removeAttribute('aria-busy')
 }
}
pedir.onsubmit=e=>{e.preventDefault();lerJuntas()}
function distribuir(){
 estado.vez++
 estado.pedido?.abort()
 pedir.hidden=false
 textoIA.replaceChildren()
 textoIA.removeAttribute('aria-busy')
 estado.cartas=tirar(estado.tipo,{completo:estado.completo,sorteio:acaso})
 estado.abertas=0
 mesa.dataset.n=estado.cartas.length
 mesa.replaceChildren(...estado.cartas.map(posicao))
 atualizar()
}
// Vira as cartas fechadas em sequência. Uma nova tiragem no meio do caminho cancela o resto.
function virarTodas(){
 const vez=estado.vez
 const fechadas=[...mesa.children].map((art,i)=>[art,estado.cartas[i]]).filter(([art])=>!art.classList.contains('aberta'))
 fechadas.forEach(([art,t],i)=>{
  const passo=()=>{if(vez===estado.vez)abrir(art,t)}
  if(calmo.matches||!i)passo()
  else setTimeout(passo,i*420)
 })
}
acao.onclick=()=>{
 if(estado.abertas<estado.cartas.length)virarTodas()
 else{distribuir();mesa.querySelector('.arcano').focus()}
}
for(const r of document.querySelectorAll('input[name=tipo]'))r.onchange=()=>{estado.tipo=r.value;distribuir()}
for(const r of document.querySelectorAll('input[name=baralho]'))r.onchange=()=>{estado.completo=r.value==='78';distribuir()}
distribuir()

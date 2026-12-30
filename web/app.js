import {regentes,menores,naipes} from './cartas.js'
import {acao,jogador,resolver,CUMPRIDO,GUARDA_BAIXA} from './motor.js'
import {album,book,pintura,quadro} from './arte.js'
const $=id=>document.getElementById(id)
const game=$('game'),panel=$('panel'),inside=$('inside'),viewer=$('viewer')
const words=['Presente','Presságio']
function show(name){
 game.dataset.screen=name;$('board').inert=name!=='board'
 if(panel.open)panel.close()
 window.scrollTo(0,0)
}
show('pick')
$('leave').onclick=()=>show('board')
$('play').onclick=()=>{location.href='partida.html'}
$('oracle').onclick=()=>{location.href='oraculo.html'}
const flash=t=>{$('tip').textContent=t;$('tip').className='show';clearTimeout(flash.timeout);flash.timeout=setTimeout(()=>$('tip').className='',1900)}
$('type').onclick=()=>{
 const clean=document.body.classList.toggle('plain')
 $('type').setAttribute('aria-pressed',String(clean))
 flash(clean?'Alegreya':'Cinzel + Alegreya')
}
function popup(title,content,style=''){
 $('paneltitle').textContent=title;inside.innerHTML=content;panel.className=style
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
document.querySelectorAll('.close').forEach(k=>k.onclick=()=>k.closest('dialog').close())
panel.addEventListener('click',e=>{if(e.target!==panel)return;const b=panel.getBoundingClientRect();if(e.clientX>b.right||e.clientX<b.left||e.clientY<b.top||e.clientY>b.bottom)panel.close()})
const tarot=k=>k.valor+' de '+k.naipe
const identity=k=>k.nome+' · '+tarot(k)
$('arcano').textContent=tarot(menores[5])
function entry(k){
 const title=k.poder?k.valor+' · Regente':'Arcano Menor · '+tarot(k)
 return '<div class="entry"><small>'+title+'</small><h3>'+k.nome+'</h3><p>'+(k.poder?'<b>'+k.poder+'.</b> ':'')+k.texto+'</p></div>'
}
function inspect(id){popup(menores[id].nome,'<button id="viewMinor" aria-label="Ampliar carta"></button>'+'<small>Arcano Menor · '+tarot(menores[id])+'</small><p>'+menores[id].texto+'</p><button class="action" id="back">Voltar à mesa</button>');$('back').onclick=()=>panel.close()
 if($('viewMinor')){$('viewMinor').append(picture('m'+id));$('viewMinor').onclick=()=>openArt('m'+id)}
}
for(const i of album){
 const b=document.createElement('button');b.setAttribute('aria-label',identity(menores[i]));b.title=identity(menores[i])
 b.onclick=()=>i===5?show('pick'):inspect(i)
 $('hand').appendChild(b)
}
$('omen').onclick=()=>inspect(43)
$('deck').onclick=()=>flash('Restam 8 cartas no seu baralho.')
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
$('library').onclick=()=>{
 popup('Arcanos','<div class="filters"><input id="search" type="search" placeholder="Nome, naipe ou efeito" aria-label="Nome, naipe ou efeito"><select id="filter" aria-label="Filtrar arcanos">'+['Todos','Regentes',...naipes].map(n=>'<option>'+n+'</option>').join('')+'</select></div><p id="count"></p><div id="entries"></div>')
 const filter=()=>{
  const needle=norm($('search').value.trim())
  const key=$('filter').value
  const pool=[...regentes,...menores].filter(k=>key==='Todos'||(key==='Regentes'?k.poder:k.naipe===key))
  const list=pool.filter(k=>norm([k.nome,k.poder,k.texto,k.valor+' de '+(k.naipe||'')].join(' ')).includes(needle))
  $('count').textContent=list.length===1?'1 arcano':list.length+' arcanos'
  $('entries').replaceChildren()
  if(!list.length)$('entries').textContent='Nenhum arcano encontrado.'
  const majors=list.filter(k=>k.poder)
  const grid=document.createElement('div')
  grid.className='regGrid'
  for(const k of majors){
    const item=document.createElement('button');item.append(picture(k.id));item.setAttribute('aria-label',k.nome)
    item.onclick=()=>regent(k.id);grid.appendChild(item)
  }
  if(majors.length)$('entries').appendChild(grid)
  for(const k of list.filter(k=>!k.poder)){
    const row=document.createElement('div');row.className='minorRow'
    if(album.includes(k.id)){
      const thumb=document.createElement('button');thumb.append(picture(k.id===5?'blade':'m'+k.id,'mini'));thumb.setAttribute('aria-label','Ver '+identity(k))
      thumb.onclick=()=>{if(k.id===5)show('pick');else inspect(k.id)}
      row.append(thumb)
    }
    row.insertAdjacentHTML('beforeend',entry(k))
    $('entries').append(row)
  }
 }
 $('search').oninput=$('filter').onchange=filter;filter()
}
const played=[[3,42,1,'3 de dano',143],[2,28,1,'Bloqueou 3 de dano',312],[2,2,2,'Ataque bloqueado',439],[1,13,1,'4 de dano',609],[1,0,2,'4 de dano',734]]
$('history').onclick=()=>{
 popup('Passado','<div class="tabs">'+['Todos','Você','Oponente'].map(x=>'<button>'+x+'</button>').join('')+'</div><div id="list"></div>','past')
 const tabs=Array.from(document.querySelectorAll('.tabs button'))
 function select(which){
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===which))
  $('list').innerHTML=played.filter(v=>!which||which===v[2]).map(([r,i,o,t,y])=>'<button class="line" data-id="'+i+'"><i>'+menores[i].valor+'</i><span><small>Rodada '+r+' · '+tabs[o].textContent+' · '+tarot(menores[i])+'</small><b>'+menores[i].nome+'</b>'+t+'</span></button>').join('')
  for(const b of document.querySelectorAll('.line'))b.onclick=()=>{popup('Passado',entry(menores[b.dataset.id])+'<button id="return" class="action">Voltar ao histórico</button>','past');$('return').onclick=()=>$('history').click()}
 }
 tabs.forEach((b,k)=>b.onclick=()=>select(k));select(0)
}
function round(future){
 // A cena segue a tabela da seção 8 do livro: o Imperador guardou 2 do escudo que o Véu de Ouro deu sozinho na rodada 2,
 // e a Brasa Viva da rodada 3 causou 1 a mais porque a Sacerdotisa preparava o Fogo Profano.
 const x=Object.assign(jogador(4,16),{mask:13,last:8,guard:2})
 const y=Object.assign(jogador(2,13),{mask:1,last:1,hurt:true,omen:43})
 const [a,b]=resolver(x,y,future?acao(-1,-1,5):acao(5),acao(28,43),4)
 const sentence=future?'Você sofreu '+a.damage+' de dano. Fogo Profano causou 3 e ignorou os 2 de escudo que você guardava, o Presságio cumprido somou '+CUMPRIDO.a+', a sua guarda baixa somou '+GUARDA_BAIXA+' e a Vigília da Sacerdotisa acrescentou 2 porque você preparou um Presságio. Na próxima rodada a Lâmina devolve '+Math.min(6,Math.max(3,a.damage))+' de dano'+(a.damage>=6?', o teto dela':'')+', mais '+CUMPRIDO.a+' do seu Presságio cumprido.':'O Véu de Ouro bloqueou os 3 de dano da Lâmina. Você sofreu '+a.damage+' de dano: 3 do Fogo Profano, que ignorou os 2 de escudo que você guardava, e '+CUMPRIDO.a+' do Presságio cumprido.'
 popup('Rodada 4','<small>Simulação · '+words[+future]+'</small><p>A Sacerdotisa revelou Véu de Ouro junto de Fogo Profano.</p><p>'+sentence+'</p><div class="life"><span>Você · '+a.hp+'/20</span><span>Rival · '+b.hp+'/20</span></div><button class="action" id="repeat">Rever a escolha</button><button class="action" id="compare">Comparar com '+words[+!future]+'</button>')
 $('repeat').onclick=()=>panel.close();$('compare').onclick=()=>round(!future)
}
for(const b of document.querySelectorAll('[data-play]'))b.onclick=()=>round(b.dataset.play==='1')
const stage=$('glass'),art=$('zoomArt')
let z=1,x=0,y=0,drag=null
function render(){
 const maxX=Math.max(0,(art.clientWidth*z-stage.clientWidth)/2),maxY=Math.max(0,(art.clientHeight*z-stage.clientHeight)/2)
 x=Math.min(maxX,Math.max(-maxX,x));y=Math.min(maxY,Math.max(-maxY,y))
 art.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
 stage.style.cursor=z===1?'zoom-in':'grab'
 $('reset').textContent=z===1?'Ajustar':Math.round(z*100)+'%'
}
function zoom(to,dx=0,dy=0){const old=z;z=Math.max(1,Math.min(to,5));x=dx-(dx-x)*z/old;y=dy-(dy-y)*z/old;render()}
$('art').onclick=()=>openArt('blade')
$('out').onclick=()=>zoom(z/1.5);$('in').onclick=()=>zoom(z*1.5);$('reset').onclick=()=>zoom(1)
stage.onwheel=e=>{e.preventDefault();zoom(z*(e.deltaY<0?1.16:1/1.16),e.clientX-stage.clientWidth/2,e.clientY-stage.clientHeight/2)}
stage.onpointerdown=e=>{if(!e.isPrimary)return;stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y]}
stage.onpointermove=e=>{if(drag&&e.isPrimary){x=drag[2]+e.clientX-drag[0];y=drag[3]+e.clientY-drag[1];render()}}
stage.onpointerup=e=>{if(!drag||!e.isPrimary)return;if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6)zoom(z===1?2.5:1,e.clientX-stage.clientWidth/2,e.clientY-stage.clientHeight/2);drag=null}
stage.onpointercancel=()=>drag=null
window.onresize=()=>{if(viewer.open)render()}
window.addEventListener('keydown',e=>{
 if(viewer.open){if(e.key==='+')zoom(z*1.5);if(e.key==='-')zoom(z/1.5);return}
 if(e.key==='Escape'&&!panel.open)show('board')
})
const styles=['Noite estelar','Ruínas','Dourado','Após a batalha']
let theme=3
function graphic(key){
 if(theme===3)return pintura(key==='blade'?'m5':key)
 if(theme!==2&&[2,4,'blade'].includes(key))return {src:theme===1?'ruinas.png':'noite.png',slot:key===2?0:key===4?2:1,total:3,ratio:'1672/2823',label:key==='blade'?menores[5].nome:regentes[key].nome}
 if(key==='blade')return {src:'lamina.png',slot:0,total:1,ratio:'2/3',label:menores[5].nome}
 if(typeof key==='number'||theme!==0)return book(key)
 const k=Number(key.slice(1))
 return {src:[15,33].includes(k)?'escudo.png':'fogo.png',slot:[33,21].includes(k)?1:0,total:2,ratio:'1/2',label:menores[k].nome}
}
// Na direção principal a face é a mesma da partida e do Oráculo: a pintura dentro do passe-partout.
// O modo 'mini' tira os letreiros e o modo 'mesa' deixa o Regente só com o número.
function emoldurar(el,key,modo){
 const maior=typeof key==='number',k=key==='blade'?'m5':key
 const card=maior?regentes[key]:menores[+k.slice(1)]
 const q=quadro(k,modo==='mini'?{}:maior?{alto:card.valor,rodape:modo==='mesa'?null:card.nome}:{alto:tarot(card),rodape:card.nome})
 el.className=q.className+' emoldurada'
 if(maior)delete el.dataset.naipe
 else el.dataset.naipe=q.dataset.naipe
 el.style.setProperty('--size','9/16')
 el.replaceChildren(...q.childNodes)
}
// A arte ampliada e a pintura grande da Lâmina ficam sem moldura. Os estudos antigos também.
function paint(el,key,modo){
 if(theme===3&&el.id!=='zoomArt'&&el.id!=='feature')return emoldurar(el,key,modo)
 const g=graphic(key)
 el.className='painting'
 delete el.dataset.naipe
 el.style.setProperty('--size',g.ratio)
 const strip=document.createElement('img')
 strip.loading=(key==='blade'||key===2||key===4||typeof key==='string'||el.id==='zoomArt')?'eager':'lazy';strip.src=g.src;strip.alt=g.label;strip.draggable=false
 strip.style.width=g.total*100+'%';strip.style.left=-g.slot*100+'%'
 strip.style.height=(g.height||1)*100+'%';strip.style.top=(g.top||0)*100+'%'
 el.replaceChildren(strip)
 if(el.id==='zoomArt')return
 const minor=typeof key==='string'?menores[key==='blade'?5:+key.slice(1)]:null
 if(minor||g.number!=null){
   const n=document.createElement('div');n.className=minor?'e-rank':'e-roman'
   n.textContent=minor?tarot(minor):g.number;el.append(n)
 }
 if(g.local||g.quiet||minor){
  const text=document.createElement('span')
  text.className='e-quiet';text.textContent=g.label;el.appendChild(text)
 }
}
function picture(key,modo){
 const box=document.createElement('div');paint(box,key,modo);return box
}
function openArt(key){
 paint(art,key);viewer.setAttribute('aria-label',graphic(key).label)
 viewer.showModal();zoom(1)
}
function regent(i){
 const g=regentes[i]
 popup(g.nome,'<div class="major"><button id="regPic" aria-label="Ampliar pintura"></button><div><small>Arcano Maior '+g.valor+' · Regente</small><h3>'+g.poder+'</h3><p>'+g.texto+'</p><button class="action" id="zoomReg">Ampliar arte</button><button class="action" id="regList">Ver os 22</button></div></div>')
 $('regPic').append(picture(i))
 $('regPic').onclick=$('zoomReg').onclick=()=>openArt(i)
 $('regList').onclick=()=>{panel.close();$('library').click();$('filter').value='Regentes';$('filter').onchange()}
}
function refreshArt(){
 game.dataset.theme='0';game.dataset.art=theme
 paint($('feature'),'blade')
 for(const [i,id] of [[2,'p1'],[4,'p2']]){
  const node=document.querySelector('.'+id)
  let card=node.querySelector('button')
  if(!card){card=document.createElement('button');card.className='reg';node.append(card)}
  card.replaceChildren(picture(i,'mesa'));card.setAttribute('aria-label','Regente '+regentes[i].nome);card.onclick=()=>regent(i)
 }
 for(const [i,b] of Array.from($('hand').children).entries()){
  const id=album[i]
  b.replaceChildren()
  b.append(picture(id===5?'blade':'m'+id))
 }
 let face=$('foreFace')
 if(!face){face=document.createElement('button');face.id='foreFace';face.setAttribute('aria-label','Ver '+identity(menores[43]));face.onclick=()=>inspect(43);document.querySelector('.table').append(face)}
 face.replaceChildren();face.append(picture('m43'))
}
$('mode').onclick=()=>{
 popup('Direção de arte','<div class="artSet"></div><p>Compare a Lâmina e as duas cartas de Regente. Após a batalha é a direção principal. As demais são estudos anteriores.</p>')
 const current=theme
 ;[3,0,1,2].forEach(i=>{
  const name=styles[i]
  const option=document.createElement('button');theme=i
  option.setAttribute('aria-pressed',current===i);option.append(picture('blade'),name)
  option.onclick=()=>{theme=i;refreshArt();panel.close();flash(name)}
  document.querySelector('.artSet').appendChild(option)
 })
 theme=current
}
for(let i=-2;i<=2;i++){
 const k=document.createElement('span')
 k.className='back'
 k.style.setProperty('--j',i)
 k.style.setProperty('--dy',i*i)
 $('backs').append(k)
}
refreshArt()
show('board')

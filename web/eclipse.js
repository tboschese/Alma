// O céu só acompanha a rodada exposta na mesa. Ao resolver uma jogada,
// o motor já pode estar na rodada seguinte, mas o saldo ainda é da anterior.
const ceu=document.getElementById('ceu')
const arco=ceu.querySelector('.trajeto')
const legenda=ceu.querySelector('.orbita span')

// Nove posições sobre a parábola do traço. A lua é um recorte da pintura do vale.
for(let n=0;n<8;n++){
 const casa=document.createElement('i')
 casa.style.left=n/8*100+'%'
 casa.style.top=(1-n/8)**2*100+'%'
 arco.append(casa)
}

export function mostrarCeu(r,ligado){
 ceu.hidden=!ligado
 const total=ligado&&r>=9
 ceu.classList.toggle('total',total)
 ceu.classList.toggle('perto',ligado&&r>=7&&!total)
 if(!ligado)return ''
 if(total)return (r===9?'O Eclipse começou.':'Eclipse em curso.')+' Se os dois chegarem de pé ao fim da rodada, cada um perde 3 de vida.'
 for(const [n,casa] of [...arco.querySelectorAll('i:not(.astro)')].entries()){
  casa.className=n===r-1?'lua':n<r-1?'passou':''
 }
 legenda.textContent=r===8?'Eclipse na próxima rodada':'Eclipse em '+(9-r)+' rodadas'
 return legenda.textContent+'.'
}

// Substitui o anúncio comum da 9ª. O céu definitivo já está por baixo,
// então pular, girar a tela ou cancelar a sequência deixa a mesma mesa.
export function abrirEclipse({cena,el,animar,depois,som},extra){
 const marco=el('div','marcoEclipse',
  '<div class="penumbra"></div><i class="astro"></i><div class="nomeEclipse">'+
  '<small>'+(extra?'Rodada extra':'Rodada 9')+'</small><h2>Eclipse</h2>'+
  '<p>Cada um perde 3&nbsp;de&nbsp;vida no fim da rodada.</p></div>')
 cena.append(marco)
 animar(ceu.querySelector('.penumbra'),[{opacity:0},{opacity:1}],850)
 animar(ceu.querySelector('.totalidade'),[{opacity:0},{opacity:1}],400,900)
 animar(marco,[{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.77},{opacity:0}],2100)
 animar(marco.firstChild,[{opacity:0},{opacity:1}],850)
 const astro=marco.querySelector('.astro')
 animar(astro,[{opacity:0,scale:.82},{opacity:1,scale:1,offset:.45},{opacity:1,scale:1.04}],1650)
 animar(marco.lastChild,[{opacity:0},{opacity:1}],420,360)
 depois(420,()=>som('baque'))
}

// Na arena estreita as vidas se separam na vertical. Os fios passam por
// fora das cartas e se encontram na folga acima dos passos da conta.
const viagem=760
export const duracaoEclipse=viagem+1120
export function cobrarEclipse({cena,el,animar,depois},alas,chegou){
 const caixa=no=>no.getBoundingClientRect()
 const barras=alas.map(ala=>caixa(ala.querySelector('.medidor')))
 const legenda=cena.querySelector('.legenda')
 const vertical=barras[0].top>barras[1].bottom
 const largura=cena.clientWidth
 const x=largura/2
 const alvo=caixa(vertical?legenda:alas[0].querySelector('.heroi'))
 const y=alvo.top+alvo.height*(vertical?.14:.5)
 const luz=el('div','cobranca','<svg></svg><i class="astro"></i>')
 cena.append(luz)
 const astro=luz.lastChild
 astro.style.left=x+'px'
 astro.style.top=y+'px'
 const raio=astro.offsetWidth*.18
 if(vertical){
  animar(legenda,[{paddingTop:'20px'},{paddingTop:'20px'}],duracaoEclipse,0,'linear','none')
 }
 animar(luz,[{opacity:0},{opacity:1,offset:.09},{opacity:1,offset:.78},{opacity:0}],duracaoEclipse)
 for(const [i,barra] of barras.entries()){
  const a=i?barra.left:barra.right,b=barra.top+barra.height/2
  const lado=vertical?(i?-1:1):(i?1:-1)
  const margem=x+lado*(x-14)
  const fim=x+lado*raio
  const curva=vertical?
   'C'+margem+' '+b+' '+margem+' '+b+' '+margem+' '+(b+y)/2+
   ' S'+margem+' '+y+' '+fim+' '+y:
   'C'+(a+(fim-a)*.4)+' '+b+' '+(x+lado*raio*2)+' '+(y-raio*.65)+' '+fim+' '+y
  // O fio e a ponta mais clara percorrem a mesma fração da curva,
  // independentemente da distância até cada barra.
  for(const ponta of [false,true]){
   const fio=document.createElementNS('http://www.w3.org/2000/svg','path')
   fio.setAttribute('d','M'+a+' '+b+' '+curva)
   fio.setAttribute('pathLength','1')
   fio.setAttribute('stroke-dasharray',ponta?'.035 1.965':'1 1')
   luz.firstChild.append(fio)
   const inicio=ponta?.035:1
   animar(fio,[{strokeDashoffset:inicio},{strokeDashoffset:inicio-1}],viagem,0,'cubic-bezier(.4,0,.8,.6)')
  }
 }
 depois(viagem,()=>{
  chegou()
  animar(astro,[{filter:'brightness(2.6)'},{filter:'brightness(1.4)'}],530)
  animar(luz.firstChild,[{opacity:1},{opacity:0}],510)
 })
}

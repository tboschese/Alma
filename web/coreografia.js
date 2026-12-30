import {regentes,menores} from './cartas.js'
import {quadro} from './arte.js'
import {cobrarEclipse,duracaoEclipse} from './eclipse.js'
import {roteiro} from './roteiro.js'
import {DESPERTAR} from './motor.js'
// Coreografia da rodada: encena no palco, um ato de cada vez, o roteiro montado em roteiro.js.
// Só desenha e anima. Tempo, cancelamento e pulo ficam com quem chama (depois e animar).
// Cada ato cria as próprias animações quando começa. Quem se move é sempre o miolo de uma
// célula parada, para a origem e o destino de cada voo não dependerem do que está em movimento.
const PASSO=430
const ENTRADA=620
const rotulos={fore:'Presságio',now:'Presente',set:'Preparado',adiado:'Adiado'}
// As cartas que ficam à espera: não resolvem, não atacam e não vão para o Passado.
const espera=p=>p.papel==='set'||p.papel==='adiado'
export const escudoSvg='<svg class="forma" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 2L42 9V22Q42 38 22 50Q2 38 2 22V9Z"/></svg>'
const nomeDe=id=>'<b>'+menores[id].nome+'</b>'
const ret=no=>no.getBoundingClientRect()
const meio=r=>[r.left+r.width/2,r.top+r.height/2]
const nivel=v=>Math.min(1,Math.max(0,v/20))
const quem=(i,voce,rival)=>i?rival:voce
// Os cinco passos da conta, na ordem em que valem em toda rodada, e o ato que acende cada um.
const PASSOS=['<i>Poder do </i>Regente','Cartas','Cura','Golpes','Custos']
const passoDe={regente:0,efeitos:1,cura:2,golpes:3,custo:4,eclipse:4}
// Quando os golpes chegam: ao escudo, à vida de quem apanha e, se o escudo devolve, à de quem bateu.
// Os dois lados usam o mesmo relógio, para as duas vidas caírem juntas.
const NO_ESCUDO=660,DEVOLVE=1220
const chegada=golpes=>golpes.some(g=>g.escudo&&g.passou)?1000:740
function deslocamento(de,para){
 const [x,y]=meio(de),[u,w]=meio(para)
 return 'translate('+(x-u)+'px,'+(y-w)+'px) scale('+de.width/para.width+')'
}
const duracao={
 revelar:a=>1350+(a.condicoes.some(c=>c.length)?850:0),
 regente:a=>1380+PASSO*Math.max(...a.parcelas.map(p=>p.length)),
 efeitos:a=>250+PASSO*Math.max(...a.parcelas.map(p=>p.length))+780,
 cura:()=>1250,
 golpes:a=>Math.max(...a.golpes.map(g=>g.reflexo?DEVOLVE:g.passou?chegada(a.golpes):NO_ESCUDO))+(a.golpes.length>1?1300:950),
 custo:()=>1150,
 eclipse:()=>duracaoEclipse,
 calice:a=>a.para<0?1000:1700,
 despertar:()=>1500,
 guarda:()=>1150,
 extra:()=>1700,
 fecho:()=>900,
 fim:()=>2100
}

// k traz o que a tela da partida empresta: cena, el, icone, vida, carta, depois, animar, fase,
// fonte(i,'mao'|'zona'|'regente'), destino(i,papel), pintar(), veredito(f), fimTexto(f) e, se houver, som(evento).
// Devolve a duração total, na medida de depois().
export function encenar(e,k){
 const {cena,el,icone,vida,carta,depois,animar}=k
 // A mesa empresta os sons. Sem ela, a cena corre muda.
 const som=k.som||(()=>{})
 const L=e.lados,atos=roteiro(e)
 const somas=atos.find(a=>a.tipo==='efeitos')?.parcelas||[[],[]]
 const estado=L.map(l=>({hp:l.hp0,a:0,p:0,b:0,r:0,h:0,d:0,t:0}))
 // Cada lado só recebe os selos que vai usar, para nada mudar de lugar no meio da conta.
 const selo=(usa,chave,simbolo,classe)=>usa?'<div class="selo '+classe+'" data-k="'+chave+'" data-ic="'+simbolo+'"><span class="miolo">'+
  (chave==='b'?escudoSvg:icone(simbolo))+'<b>0</b></span><small></small></div>':''

 const arena=el('div','arena')
 const legenda=el('div','legenda','<small class="rot"></small><p></p>')
 const alas=L.map((l,i)=>{
  const g=regentes[l.reg],n=nivel(l.hp0),f=l.ef
  // Ataque e escudo ficam na frente, de cara para o rival. Cura, custo e Cálice ficam junto do Regente.
  const ala=el('div','ala '+(i?'rival':'voce'),
   '<div class="heroi"><div class="figura"><i class="clarao"></i></div><div class="vital">'+
   '<div class="nomes"><small class="rot">'+(i?'Rival':'Você')+'</small><b class="alcunha">'+g.nome+'</b></div>'+
   '<div class="pulso"><strong>'+icone('heart')+'<span class="pv">'+vida(l.hp0)+'</span><em>/ 20</em></strong>'+
   '<div class="medidor"><i class="rastro" style="transform:scaleX('+n+')"></i><i class="nivel" style="transform:scaleX('+n+')"></i></div></div></div></div>'+
   '<div class="amparo">'+selo(f.h+L[1-i].ef.gift,'h','heart','cura')+selo(f.d,'d','drop','custo')+selo(f.t,'t','chalice','cura')+'</div>'+
   '<div class="lance"></div>'+
   '<div class="frente">'+selo(f.a,'a','blade','dano')+selo(f.b,'b','shield','escudo')+'</div>')
  ala.querySelector('.figura').prepend(quadro(l.reg))
  return ala
 })
 arena.append(alas[1],legenda,alas[0])
 cena.append(arena)

 // Uma peça por carta em cena. A célula fica parada; o corpo voa, avança e sai.
 const pecas=L.map((l,i)=>{
  const m=l.jogada,jogo=alas[i].querySelector('.lance'),mapa=new Map()
  // de diz de onde a carta sai: da mão ou do lugar do Presságio. fechada fica de verso para cima a rodada toda.
  const por=(id,papel,virar,de,fechada)=>{
   const no=el('div','peca '+papel,'<div class="corpo"></div><small class="etiqueta">'+rotulos[papel]+'</small>')
   const corpo=no.firstChild
   let virada=null
   if(fechada)corpo.append(el('span','back'))
   else if(virar){
    virada=el('div','virada')
    virada.append(el('span','back'),carta(id))
    corpo.append(virada)
   }else corpo.append(carta(id))
   jogo.append(no)
   mapa.set(id,{id,no,corpo,papel,virada,de,fechada})
  }
  // O Presságio já estava à vista. No Salto de fé do rival, a carta nova sai da mão, virada,
  // e o Presságio antigo, se for jogado agora, sai da mesa já aberto.
  // O Presságio de A Lua espera de verso para cima: do lado rival, ele só vira quando resolve.
  const salto=!!(i&&m.swap),veu=!!l.velado,velho=salto&&m.now===l.pressagioAntes
  if(m.fore>=0)por(m.fore,'fore',salto||veu,salto?'mao':'zona')
  if(m.now>=0)por(m.now,'now',!velho,velho?'zona':'mao')
  if(m.set>=0)por(m.set,'set',true,'mao',veu)
  // O Presságio que a Emboscada do outro lado adiou continua no lugar dele.
  if(l.adiado>=0)por(l.adiado,'adiado',false,'zona',veu)
  if(!mapa.size)jogo.append(el('p','passou',i?'O rival passou':'Você passou'))
  return mapa
 })
 const retrato=i=>alas[i].querySelector('.figura')
 // O vão entre o nome do Regente e as cartas dele: ali cabe um aviso sem cobrir nenhum dos dois.
 function vao(i){
  const v=ret(alas[i].querySelector('.vital')),l=ret(alas[i].querySelector('.lance'))
  return [v.left+v.width/2,l.top>=v.bottom?(v.bottom+l.top)/2:(l.bottom+v.top)/2]
 }
 const marca=(i,chave)=>alas[i].querySelector('.selo[data-k="'+chave+'"]')

 // Na conta, o título da legenda é a fila dos cinco passos: acende o que está em cena, e o que não
 // acontece nesta rodada fica apagado. Fora da conta (revelação, Cálice, fim) o título é um nome só.
 const presentes=new Set(atos.map(a=>passoDe[a.tipo]).filter(n=>n!=null))
 function legendar(titulo,texto){
  const rot=legenda.firstChild,passo=typeof titulo==='number'
  if(passo){
   k.fase(3)
   if(rot.dataset.passo!==String(titulo)){
    rot.dataset.passo=titulo
    rot.className='rot passos'
    rot.innerHTML=PASSOS.map((nome,n)=>'<span class="'+(n===titulo?'agora':!presentes.has(n)?'ausente':n<titulo?'feito':'')+'">'+nome+'</span>').join('')
    animar(rot.children[titulo],[{scale:1.18},{scale:1}],300,0,'ease-out','none')
   }
  }else{
   delete rot.dataset.passo
   rot.className='rot'
   rot.textContent=titulo
   animar(rot,[{opacity:.2},{opacity:1}],220,0,'ease-out','none')
  }
  legenda.lastChild.innerHTML=texto
  animar(legenda.lastChild,[{opacity:.2},{opacity:1}],220,0,'ease-out','none')
 }
 // Tudo o que voa nasce numa âncora sem tamanho, para girar e crescer em torno do próprio centro.
 function ancora(classe,html,x,y){
  const a=el('span','sinal '+classe,'<i>'+html+'</i>')
  cena.append(a)
  const folga=a.firstChild.offsetWidth/2+6
  a.style.left=Math.min(Math.max(x,folga),Math.max(folga,cena.clientWidth-folga))+'px'
  a.style.top=Math.max(y,16)+'px'
  return a
 }
 // Uma ficha nasce sobre a fonte, espera um instante e voa até o selo que ela alimenta.
 function ficha(classe,html,[x,y],para,atraso,chegar,dx,dy=0){
  const [u,w]=meio(ret(para))
  const f=ancora(classe,html,x+dx,y+dy)
  const fim=(u-parseFloat(f.style.left))+'px '+(w-parseFloat(f.style.top))+'px'
  animar(f,[
   {opacity:0,scale:.5,translate:'0 0'},
   {opacity:1,scale:1.16,translate:'0 0',offset:.16},
   {opacity:1,scale:1,translate:'0 0',offset:.5},
   {opacity:1,scale:.8,translate:fim,offset:.93},
   {opacity:0,scale:.6,translate:fim}
  ],780,atraso,'ease-in-out','both')
  depois(atraso+720,()=>{
   chegar()
   som('ficha')
  })
 }
 function lancar(de,para,classe,ms,html,atraso=0){
  const [x,y]=meio(ret(de)),[u,w]=meio(ret(para))
  const p=ancora('projetil '+classe,html??icone(de.dataset.ic)+'<b>'+de.querySelector('b').textContent+'</b>',x,y)
  const fim=(u-parseFloat(p.style.left))+'px '+(w-parseFloat(p.style.top))+'px'
  animar(p,[
   {opacity:0,scale:.8,translate:'0 0'},
   {opacity:1,scale:1,translate:'0 0',offset:.08},
   {opacity:1,scale:1.08,translate:fim,offset:.9},
   {opacity:0,scale:1.5,translate:fim}
  ],ms,atraso,'cubic-bezier(.5,0,.75,.45)','both')
 }
 function flutuar(no,texto,classe,grande){
  const r=ret(no)
  const f=ancora('flutua '+classe+(grande?' grande':''),texto,r.left+r.width/2,grande?r.top+r.height*.46:r.top-6)
  animar(f,[
   {opacity:0,scale:.7,translate:'0 8px'},
   {opacity:1,scale:1.12,translate:'0 0',offset:.14},
   {opacity:1,scale:1,translate:'0 -6px',offset:.72},
   {opacity:0,scale:1,translate:'0 -26px'}
  ],grande?1050:900,0,'ease-out','both')
 }
 function rotular(no,texto,altura=.5){
  const r=ret(no)
  rotularEm([r.left+r.width/2,r.top+r.height*altura],texto)
 }
 function rotularEm([x,y],texto){
  const t=ancora('rotulo',texto,x,y)
  animar(t,[
   {opacity:0,translate:'0 6px'},
   {opacity:1,translate:'0 0',offset:.14},
   {opacity:1,translate:'0 0',offset:.84},
   {opacity:0,translate:'0 -6px'}
  ],PASSO+560,0,'ease-out','both')
 }
 const pulsar=no=>animar(no,[{scale:1},{scale:1.07},{scale:1}],360,0,'ease-out','none')
 const tremer=no=>animar(no,[{translate:'0 0'},{translate:'-5px 0'},{translate:'4px 0'},{translate:'-2px 0'},{translate:'0 0'}],340,0,'ease-out','none')
 // O lado inteiro de quem apanha balança, tanto mais quanto maior o golpe.
 function abalar(i,n){
  const a=Math.min(11,3+n*1.3),s=i?-1:1
  animar(alas[i],[{translate:'0 0'},{translate:-a+'px '+a*.45*s+'px'},{translate:a*.7+'px '+-a*.3*s+'px'},{translate:-a*.35+'px 0'},{translate:'0 0'}],360,0,'ease-out','none')
 }
 // A condição cumprida aparece escrita sobre a carta, com as palavras da própria carta.
 function condizer(p,frase){
  const r=ret(p.no)
  const t=ancora('rotulo condicao',frase,r.left+r.width/2,r.top+r.height*(p.papel==='fore'?.36:.7))
  animar(t,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0',offset:.1},{opacity:1,translate:'0 0',offset:.88},{opacity:0,translate:'0 -6px'}],1300,0,'ease-out','both')
 }
 // O Regente aparece inteiro no lugar das cartas dele, com o nome do poder numa faixa como a do fim do duelo.
 // Devolve a figura, de onde saem as fichas do que o poder dá.
 function vulto(i){
  const g=regentes[L[i].reg],r=ret(alas[i].querySelector('.lance'))
  const h=(r.height-10)*1.05,w=h*.5625,x=r.left+r.width/2,y=r.top+5+r.height/2
  const v=el('div','vulto')
  Object.assign(v.style,{left:x-w/2+'px',top:y-h/2+'px',width:w+'px'})
  v.append(quadro(L[i].reg,{alto:g.valor}))
  cena.append(v)
  animar(v,[{opacity:0,scale:.9},{opacity:1,scale:1,offset:.16},{opacity:1,scale:1.02,offset:.74},{opacity:0,scale:1.07}],1400,0,'ease-out','both')
  const f=ancora('poder','<small>'+g.nome+'</small><b>'+g.poder+'</b>',x,y+h*.25)
  animar(f,[{opacity:0,scale:.86},{opacity:1,scale:1,offset:.16},{opacity:1,scale:1,offset:.8},{opacity:0,scale:1.04}],1400,0,'ease-out','both')
  return v
 }
 // As fichas de uma parcela nascem sobre a fonte, a carta ou a figura do Regente, e voam até os selos que alimentam.
 function fichas(i,p,fonte,naCarta,t0){
  const v=estado[i],mais=p.de==='carta'?'':'+',lote=[]
  if(p.a)lote.push(['dano',icone('blade')+mais+p.a,marca(i,'a'),()=>marcar(i,'a',v.a+p.a)])
  // A penetração pode chegar antes do ataque, quando vem do Regente: o selo aparece já com ela.
  // Há cartas que atravessam o escudo inteiro: a ficha diz tudo em vez de um número.
  if(p.p)lote.push(['fura','ignora '+(p.p>=90?'tudo':p.p),marca(i,'a'),()=>{v.p+=p.p;marcar(i,'a',v.a,'ignora '+(v.p>=90?'tudo':v.p))}])
  if(p.b||p.r)lote.push(['escudo',p.b?icone('shield')+mais+p.b:'reflete '+p.r,marca(i,'b'),()=>{
   v.r+=p.r
   marcar(i,'b',v.b+p.b,v.r?'reflete '+v.r:null)
  }])
  if(p.h)lote.push(['cura',icone('heart')+'+'+p.h,marca(i,'h'),()=>marcar(i,'h',v.h+p.h)])
  if(p.gift)lote.push(['cura',icone('heart')+'+'+p.gift,marca(1-i,'h'),()=>marcar(1-i,'h',estado[1-i].h+p.gift)])
  if(p.d)lote.push(['custo',icone('drop')+'−'+p.d,marca(i,'d'),()=>marcar(i,'d',v.d+p.d)])
  if(p.t)lote.push(['cura',icone('chalice')+p.t,marca(i,'t'),()=>marcar(i,'t',v.t+p.t)])
  // Sem o selo de destino (penetração sem ataque, reflexo sem escudo) a parcela não muda a conta.
  const voam=lote.filter(f=>f[2])
  // Na carta, as fichas nascem lado a lado no meio da pintura; na figura do Regente, uma acima da outra.
  const rf=ret(fonte),passo=Math.max(46,Math.min(58,rf.width*.5))
  const berco=[rf.left+rf.width/2,rf.top+rf.height*(naCarta?.52:.5)]
  voam.forEach(([classe,html,alvo,chegar],j)=>{
   const fora=j-(voam.length-1)/2
   ficha(classe,html,berco,alvo,t0+j*70,chegar,naCarta?fora*passo:0,naCarta?0:fora*28)
  })
 }
 function marcar(i,chave,n,nota){
  const s=marca(i,chave)
  estado[i][chave]=n
  s.classList.add('visivel')
  s.querySelector('b').textContent=(chave==='h'?'+':chave==='d'?'−':'')+n
  if(nota!=null)s.querySelector('small').textContent=nota
  animar(s.firstChild,[{scale:1},{scale:1.28},{scale:1}],280,0,'ease-out','none')
 }
 // A barra cai na hora e o rastro claro demora um instante, para o tamanho da perda ficar à vista.
 function mudar(i,v,tom){
  const s=estado[i],h=alas[i].querySelector('.heroi'),de=nivel(s.hp),para=nivel(v),maior=Math.max(de,para)
  s.hp=v
  h.querySelector('.pv').textContent=vida(Math.min(20,v))
  animar(h.querySelector('.nivel'),[{transform:'scaleX('+de+')'},{transform:'scaleX('+para+')'}],260,0,'ease-out','forwards')
  animar(h.querySelector('.rastro'),[{transform:'scaleX('+maior+')'},{transform:'scaleX('+maior+')',offset:.5},{transform:'scaleX('+para+')'}],820,0,'ease-in-out','forwards')
  animar(h.querySelector('strong'),[{scale:1},{scale:1.24},{scale:1}],320,0,'ease-out','none')
  if(!tom)return
  if(tom==='cura')som('cura')
  const r=retrato(i)
  r.dataset.tom=tom
  animar(r.querySelector('.clarao'),[{opacity:0},{opacity:.6,offset:.2},{opacity:0}],480,0,'ease-out','none')
  if(tom==='dano')tremer(r)
 }
 // Um risco claro atravessa a figura de quem leva o golpe.
 function talho(no){
  const r=ret(no),t=ancora('talho','',r.left+r.width/2,r.top+r.height/2)
  t.firstChild.style.width=Math.max(44,r.height*1.25)+'px'
  animar(t,[{opacity:0,scale:.15},{opacity:1,scale:1,offset:.35},{opacity:0,scale:1.08}],380,0,'ease-out','both')
 }
 function acertar(i,v,n,classe='dano'){
  mudar(i,v,'dano')
  som(classe==='custo'?'custo':'dano')
  if(classe==='dano')talho(retrato(i))
  // Golpe e escudo que devolve têm peso: o lado balança e o baque acompanha o corte.
  if(classe!=='custo'){
   abalar(i,n)
   if(n>=3)som('baque')
  }
  flutuar(retrato(i),'−'+n,classe,true)
 }
 function voarDe(no,fonte,ms,atraso,giro=0){
  animar(no,[{transform:deslocamento(ret(fonte),ret(no))+' rotate('+giro+'deg)'},{transform:'none'}],ms,atraso,'cubic-bezier(.2,.7,.2,1)','backwards')
 }

 // A mesa vira palco: os Regentes e as cartas saem de onde estavam.
 function entrada(){
  animar(arena,[{opacity:0},{opacity:1}],240,0,'ease-out','backwards')
  L.forEach((l,i)=>{
   const reg=k.fonte(i,'regente')
   if(reg&&ret(reg).width)voarDe(retrato(i),reg,520,0)
   if(pecas[i].size)depois(i?90:0,()=>som('mesa'))
   for(const p of pecas[i].values()){
    const fonte=k.fonte(i,p.de)
    const atraso=(i?90:0)+(p.papel==='fore'?0:60)
    if(fonte&&ret(fonte).width){
     animar(fonte,[{opacity:0},{opacity:0}],1,0,'linear','both')
     voarDe(p.corpo,fonte,480,atraso,-7)
    }else animar(p.corpo,[{opacity:0,translate:'0 '+(i?-40:40)+'px'},{opacity:1,translate:'0 0'}],420,atraso,'ease-out','backwards')
   }
  })
 }
 function linha(i){
  const l=L[i],m=l.jogada,q=i?'Rival':'Você'
  if(m.set>=0)return q+': prepara '+(l.velado?'um Presságio oculto':nomeDe(m.set)+' como Presságio')
  const r=[m.fore,m.now].filter(id=>id>=0).map(nomeDe)
  // A Emboscada do outro lado segurou o Presságio: ele não resolve e espera mais uma rodada.
  const adiado=l.adiado>=0?' · Presságio '+(l.velado?'oculto':nomeDe(l.adiado))+' adiado':''
  if(!r.length)return q+': passa a rodada'+adiado
  return q+': '+(m.swap?'Salto de fé · ':'')+(m.now<0?'Presságio ':'')+r.join(' + ')+adiado
 }
 const cenas={
  revelar(at){
   k.fase(2)
   legendar('Revelação',linha(0)+'<br>'+linha(1))
   pecas.forEach((mapa,i)=>{
    if([...mapa.values()].some(p=>p.virada))depois(380+i*70,()=>som('virar'))
   })
   for(const mapa of pecas)for(const p of mapa.values()){
    if(p.virada)animar(p.virada,[{transform:'rotateY(0deg)'},{transform:'rotateY(180deg)'}],520,140,'ease-in-out','forwards')
    animar(p.no.lastChild,[{opacity:0},{opacity:1}],260,p.virada?560:120,'ease-out','both')
   }
   // O Presságio adiado treme no lugar e avisa que fica.
   at.adiados.forEach((id,i)=>{
    const p=id>=0&&pecas[i].get(id)
    if(p)depois(700,()=>{
     tremer(p.corpo)
     rotular(p.no,'Espera mais uma rodada',.52)
    })
   })
   // As condições leem o começo da rodada. A que se cumpriu acende na carta antes de qualquer número se mexer.
   const acesas=at.condicoes.flatMap((lista,i)=>lista.map(c=>[pecas[i].get(c.id),c.frase])).filter(([p])=>p)
   if(acesas.length)depois(820,()=>{
    som('aceso')
    for(const [p,frase] of acesas){
     p.no.classList.add('acesa')
     animar(p.corpo,[{scale:1},{scale:1.07},{scale:1}],420,0,'ease-out','none')
     condizer(p,frase)
    }
   })
  },
  // O poder do Regente abre a conta, antes das cartas, da cura e dos golpes. O retrato cresce sobre um halo,
  // o Regente aparece inteiro no lugar das cartas, com o nome do poder, e só então o que ele dá voa para os selos.
  regente(at){
   const frases=[]
   at.parcelas.forEach((lista,i)=>{
    if(!lista.length)return
    const r=retrato(i),g=regentes[L[i].reg],halo=el('i','halo')
    r.append(halo)
    animar(halo,[{opacity:0,scale:.5,rotate:'0deg'},{opacity:1,scale:1,rotate:'14deg',offset:.22},{opacity:1,scale:1.05,rotate:'38deg',offset:.74},{opacity:0,scale:1.22,rotate:'50deg'}],1500,0,'ease-out','both')
    animar(r,[{scale:1},{scale:1.2,offset:.2},{scale:1.2,offset:.72},{scale:1}],1500,0,'ease-in-out','none')
    animar(alas[i].querySelector('.lance'),[{opacity:1},{opacity:.12,offset:.16},{opacity:.12,offset:.72},{opacity:1}],1400,0,'ease-in-out','none')
    const figura=vulto(i)
    lista.forEach((p,n)=>{
     fichas(i,p,figura,false,520+n*PASSO)
     frases.push(p.de==='guarda'?'<b>'+g.poder+'</b>: '+quem(i,'você traz ','o rival traz ')+p.b+' de escudo guardado.':
      quem(i,'Seu Regente usa ','O Regente rival usa ')+'<b>'+p.nome+'</b>: '+
      [p.a&&'+'+p.a+' de ataque',p.b&&'+'+p.b+' de escudo',p.h&&'+'+p.h+' de vida',p.p&&'ignora '+p.p+' de escudo',p.r&&'reflete '+p.r].filter(Boolean).join(' e ')+'.')
    })
   })
   som('poder')
   legendar(0,frases.join('<br>'))
  },
  efeitos(at){
   // Quem preparou um Presságio nesta rodada está de guarda baixa: o golpe do outro lado vale mais.
   const baixa=at.parcelas.map(lista=>lista.find(p=>p.de==='guardaBaixa'))
   legendar(1,'Cada carta soma o que faz. Os dois lados contam ao mesmo tempo.'+baixa.map((p,i)=>p?'<br><b>Guarda baixa</b>: '+quem(i,'o rival preparou um Presságio e o seu golpe causa ','você preparou um Presságio e o golpe do rival causa ')+p.a+' a mais.':'').join(''))
   at.parcelas.forEach((lista,i)=>lista.forEach((p,n)=>{
    const t0=220+n*PASSO,peca=pecas[i].get(p.id)
    depois(t0,()=>{
     pulsar(peca.corpo)
     if(p.nome)rotular(peca.no,p.nome,.3)
    })
    fichas(i,p,peca.no,true,t0)
   }))
  },
  cura(at){
   const frases=[]
   at.lados.forEach((c,i)=>{
    if(!c.bruta)return
    const s=marca(i,'h')
    lancar(s,retrato(i),'cura',420)
    depois(420,()=>{
     mudar(i,at.vida[i],c.cura?'cura':null)
     flutuar(retrato(i),c.cura?'+'+c.cura:'vida cheia','cura',true)
     s.classList.add('gasto')
    })
    frases.push(c.cura===c.bruta?quem(i,'Você recupera ','O rival recupera ')+c.cura+' de vida.':
     c.cura?quem(i,'Você recupera ','O rival recupera ')+c.cura+' de vida e chega ao limite de 20.':
     quem(i,'Sua vida já está em 20: a cura se perde.','A vida do rival já está em 20: a cura se perde.'))
   })
   legendar(2,frases.join('<br>'))
  },
  // Ninguém ataca primeiro: os dois golpes partem juntos, cruzam-se e chegam na mesma hora.
  golpes(at){
   const G=at.golpes,bate=chegada(G)
   const abre=g=>quem(g.de,'Você ataca','O rival ataca')+' com '+g.ataque+(g.fura?' (ignora '+g.fura+')':'')
   const fecha=g=>{
    const alvo=quem(g.de,'o rival','você')
    return !g.escudo?alvo+', sem escudo, sofre '+g.passou+'.':
     (g.bloqueio?alvo+' bloqueia '+g.bloqueio+(g.passou?' e sofre '+g.passou+'.':' e não sofre dano.'):'o escudo não segura nada e '+alvo+' sofre '+g.passou+'.')+
     (g.reflexo?' O escudo devolve '+g.reflexo+'.':'')+
     // O Enforcado, preparando um Presságio, sofre no máximo 8: o que passaria disso se perde.
     (g.poupado?' <b>'+regentes[12].poder+'</b>: '+alvo+' deixa de sofrer '+g.poupado+'.':'')
   }
   legendar(3,G.map(g=>abre(g)+'.').join('<br>'))
   depois(NO_ESCUDO,()=>legendar(3,G.map(g=>abre(g)+': '+fecha(g)).join('<br>')))
   depois(150,()=>som('golpe'))
   for(const g of G){
    const i=g.de,j=1-i,golpe=marca(i,'a'),escudo=marca(j,'b')
    // As cartas de quem ataca avançam um passo na direção do rival.
    const [ax,ay]=meio(ret(alas[i])),[bx,by]=meio(ret(alas[j])),d=Math.hypot(bx-ax,by-ay)||1
    const ux=(bx-ax)/d,uy=(by-ay)/d,longe=Math.min(46,ret(golpe).width*.8)
    const passo=ux*longe+'px '+uy*longe+'px',giro=(ux||(i?-1:1))*4+'deg'
    const donas=new Set(somas[i].filter(p=>p.de==='carta'&&p.a).map(p=>p.id))
    for(const p of pecas[i].values()){
     if(espera(p)||donas.size&&!donas.has(p.id))continue
     animar(p.corpo,[{translate:'0 0',rotate:'0deg'},{translate:passo,rotate:giro,offset:.3},{translate:'0 0',rotate:'0deg'}],640,0,'ease-out','none')
    }
    // O número sai do selo e vira o golpe.
    depois(150,()=>golpe.classList.add('gasto'))
    if(!g.escudo){
     lancar(golpe,retrato(j),'dano',bate-140,null,140)
     depois(bate,()=>acertar(j,estado[j].hp-g.passou,g.passou))
     if(g.poupado)depois(bate,()=>rotularEm(vao(j),regentes[12].poder+' · '+g.poupado+' a menos'))
     continue
    }
    if(g.fura)depois(170,()=>{
     marcar(j,'b',g.escudo-g.fura)
     flutuar(escudo,'−'+g.fura+' ignorado','fura')
    })
    lancar(golpe,escudo,'dano',NO_ESCUDO-140,null,140)
    depois(NO_ESCUDO,()=>{
     tremer(escudo.firstChild)
     marcar(j,'b',g.sobra)
     if(g.bloqueio){
      flutuar(escudo,'bloqueia '+g.bloqueio,'escudo')
      som('escudo')
     }
     if(g.passou)lancar(escudo,retrato(j),'dano',bate-NO_ESCUDO,icone('blade')+'<b>'+g.passou+'</b>')
     if(g.reflexo)lancar(escudo,retrato(i),'escudo',DEVOLVE-NO_ESCUDO-140,icone('shield')+'<b>'+g.reflexo+'</b>',140)
    })
    if(g.passou)depois(bate,()=>acertar(j,estado[j].hp-g.passou,g.passou))
    if(g.poupado)depois(bate,()=>rotularEm(vao(j),regentes[12].poder+' · '+g.poupado+' a menos'))
    if(g.reflexo)depois(DEVOLVE,()=>acertar(i,estado[i].hp-g.reflexo,g.reflexo,'escudo'))
   }
  },
  custo(at){
   const frases=[]
   at.lados.forEach((n,i)=>{
    if(!n)return
    const s=marca(i,'d')
    lancar(s,retrato(i),'custo',420)
    depois(420,()=>{
     acertar(i,at.vida[i],n,'custo')
     s.classList.add('gasto')
    })
    frases.push(quem(i,'Você paga ','O rival paga ')+n+' de vida pelo efeito da própria carta.')
   })
   legendar(4,frases.join('<br>'))
  },
  eclipse(at){
   legendar(4,'<b>Eclipse</b>: cada um perde '+at.perda+' de vida.')
   cobrarEclipse(k,alas,()=>{
    for(const i of [0,1])acertar(i,at.vida[i],at.perda,'custo')
   })
  },
  calice(at){
   if(at.para<0){
    legendar('Cálice do Destino','Os dois Cálices se anulam.')
    return
   }
   const g=at.para,p=1-g
   legendar('Cálice do Destino','O Cálice passa '+at.n+' de vida '+(g?'de você para o rival':'do rival para você')+'.')
   lancar(marca(g,'t'),retrato(p),'cura',380)
   depois(380,()=>{
    acertar(p,at.vida[p],at.n,'custo')
    marca(g,'t').classList.add('gasto')
    lancar(retrato(p),retrato(g),'cura',520,icone('heart')+'<b>+'+at.n+'</b>')
    depois(520,()=>{
     const ganho=Math.min(20,at.vida[g])-Math.min(20,estado[g].hp)
     mudar(g,at.vida[g],'cura')
     flutuar(retrato(g),ganho>0?'+'+ganho:'vida cheia','cura',true)
    })
   })
  },
  despertar(at){
   const i=at.lado
   legendar('Despertar',regentes[L[i].reg].nome+' cai, mas volta com '+DESPERTAR+' de vida. Só acontece uma vez por duelo.')
   pulsar(retrato(i))
   rotularEm(vao(i),'Despertar')
   depois(480,()=>{
    mudar(i,DESPERTAR,'cura')
    flutuar(retrato(i),icone('heart')+DESPERTAR,'fura',true)
   })
  },
  guarda(at){
   const frases=[]
   at.lados.forEach((n,i)=>{
    if(!n)return
    marcar(i,'b',n,'guardado')
    lancar(marca(i,'b'),retrato(i),'escudo',520,null,300)
    frases.push(quem(i,'Você guarda ','O rival guarda ')+n+' de escudo para a próxima rodada.')
   })
   legendar(regentes[4].poder,frases.join(' '))
  },
  extra(){
   legendar('Vidas iguais','Os dois caíram com a mesma vida. Ambos voltam com 1 e disputam uma rodada extra.')
   depois(520,()=>{
    for(const i of [0,1]){
     mudar(i,1,'cura')
     flutuar(retrato(i),icone('heart')+'1','fura',true)
    }
   })
  },
  // A mesa por baixo já mostra o saldo quando o palco se desfaz.
  fecho(at){
   k.fase(4)
   for(const i of [0,1])if(estado[i].hp!==at.vida[i])mudar(i,at.vida[i])
   legendar('Fim da rodada',[0,1].map(i=>quem(i,'Você ','Rival ')+vida(L[i].hp0)+' → <b>'+vida(at.vida[i])+'</b>').join(' · '))
   k.pintar()
   if(pecas.some(mapa=>[...mapa.values()].some(p=>!espera(p))))som('passado')
   L.forEach((l,i)=>{
    for(const p of pecas[i].values()){
     const atraso=p.papel==='now'?80:0
     // Cada carta pousa no lugar dela no saldo da rodada, que já está desenhado por baixo do palco.
     const alvo=k.destino?.(i,p.papel),zr=alvo&&ret(alvo)
     if(!zr||!zr.width||zr.bottom<0||zr.top>cena.clientHeight){
      // Sem esse lugar, como no fim do duelo, as cartas resolvidas saem para o Passado.
      if(!espera(p))p.no.lastChild.textContent='Passado'
      animar(p.corpo,[{translate:'0 0',scale:1},{translate:'0 14px',scale:.9}],420,atraso,'ease-in','forwards')
      animar(p.no,[{opacity:1},{opacity:0}],420,atraso,'ease-in','forwards')
      continue
     }
     const copia=el('div','voo')
     Object.assign(copia.style,{left:zr.left+'px',top:zr.top+'px',width:zr.width+'px'})
     copia.append(p.fechada?el('span','back'):carta(p.id))
     cena.append(copia)
     // O lugar fica vazio até a carta chegar.
     animar(alvo,[{opacity:0},{opacity:0,offset:.94},{opacity:1}],760+atraso,0,'linear','backwards')
     animar(copia,[{transform:deslocamento(ret(p.corpo),zr)},{transform:'none'}],560,120+atraso,'cubic-bezier(.3,0,.2,1)','both')
     animar(p.no,[{opacity:1},{opacity:0}],120,100+atraso,'linear','forwards')
     if(p.papel==='set')depois(640,()=>som('armar'))
    }
   })
   const pausa=e.fim?1650:430
   depois(pausa,()=>animar(arena,[{opacity:1},{opacity:0}],380,0,'ease-in','forwards'))
   if(!e.fim)return
   const faixa=el('div','faixaRodada desfecho','<small class="rot">Fim do duelo</small><h2>'+k.veredito(e.fim)+'</h2><p>'+k.fimTexto(e.fim)+'</p>')
   cena.append(faixa)
   animar(faixa,[{opacity:0,scale:.94},{opacity:1,scale:1}],300,380,'ease-out','both')
   depois(pausa,()=>animar(faixa,[{opacity:1},{opacity:0}],380,0,'ease-in','forwards'))
  }
 }
 cenas.fim=cenas.fecho

 entrada()
 let t=ENTRADA
 for(const at of atos){
  const ms=duracao[at.tipo](at)
  depois(t,()=>cenas[at.tipo](at))
  t+=ms
 }
 return t
}

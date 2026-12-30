// Sons da partida: efeitos curtos e secos, de carta, pano e metal.
// Os arquivos são de Kenney Vleugels, em CC0 (sons/licenca.txt).
// Nada toca antes do primeiro clique ou tecla do jogador, como os navegadores exigem.
const pasta='sons/'
const VOLUME=.7
// Cada evento sorteia um dos arquivos. v é o volume e t é quanto o tom varia a cada vez.
// O número ao lado do arquivo pula o silêncio do começo da gravação, para o som cair junto com a imagem.
const eventos={
 embaralhar:{v:.6,t:0,f:[['card-shuffle',0]]},
 compra:{v:.5,f:[['card-slide-1',.08],['card-slide-2',0],['card-slide-3',0]]},
 abrir:{v:.32,f:[['card-slide-5',0],['card-slide-6',.02]]},
 armar:{v:.6,f:[['card-place-2',.04],['card-place-4',0]]},
 travar:{v:.3,f:[['metalLatch',.01]]},
 mesa:{v:.55,f:[['card-shove-1',0],['card-shove-2',0],['card-shove-3',0],['card-shove-4',0]]},
 virar:{v:.55,f:[['card-place-1',.06],['card-place-3',.18]]},
 ficha:{v:.22,t:.08,f:[['chip-lay-1',.04],['chip-lay-2',.03],['chip-lay-3',.02]]},
 golpe:{v:.5,f:[['knifeSlice',.07],['knifeSlice2',.01]]},
 escudo:{v:.2,f:[['metalPot2',.1],['metalPot3',0]]},
 dano:{v:.4,t:.07,f:[['chop',0]]},
 custo:{v:.3,f:[['dropLeather',0]]},
 cura:{v:.5,f:[['cloth1',.03],['cloth2',.03]]},
 passado:{v:.3,f:[['card-fan-1',0]]},
 // r toca o arquivo mais devagar ou mais depressa. Mais devagar, o mesmo metal e o mesmo couro soam mais graves e pesados.
 aceso:{v:.2,r:1.5,t:.02,f:[['chip-lay-2',.03]]},
 poder:{v:.34,r:.5,t:0,f:[['metalPot3',0]]},
 baque:{v:.5,r:.55,t:.04,f:[['dropLeather',0]]}
}
let ligado=true
try{ligado=localStorage.getItem('alma-som')!=='mudo'}catch{}
let ctx=null,mestre=null
const bytes=new Map(),prontos=new Map(),pedidos=new Map(),ultimo={}

// Os arquivos são pequenos e já vêm a caminho enquanto o jogador escolhe o Regente.
function baixar(nome){
 if(!bytes.has(nome))bytes.set(nome,fetch(pasta+nome+'.ogg').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null))
 return bytes.get(nome)
}
function carregar(){
 for(const e of Object.values(eventos))for(const [nome] of e.f)baixar(nome)
}
// Devolve o som pronto para tocar, ou nada se o navegador não souber ler o arquivo.
function decodificar(nome){
 if(!pedidos.has(nome))pedidos.set(nome,baixar(nome).then(b=>b&&ctx.decodeAudioData(b)).catch(()=>null).then(b=>{
  if(b)prontos.set(nome,b)
  return b||null
 }))
 return pedidos.get(nome)
}
function despertar(){
 if(!ligado)return
 if(!ctx){
  const Contexto=window.AudioContext||window.webkitAudioContext
  if(!Contexto)return
  ctx=new Contexto()
  mestre=ctx.createGain()
  mestre.gain.value=VOLUME
  mestre.connect(ctx.destination)
  for(const e of Object.values(eventos))for(const [nome] of e.f)decodificar(nome)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function tocar(buffer,inicio,e){
 const fonte=ctx.createBufferSource(),ganho=ctx.createGain()
 fonte.buffer=buffer
 fonte.playbackRate.value=(e.r??1)*(1+(Math.random()*2-1)*(e.t??.04))
 ganho.gain.value=e.v
 fonte.connect(ganho).connect(mestre)
 fonte.start(0,inicio)
}
export function som(evento){
 const e=eventos[evento]
 if(!ligado||!ctx||!e)return
 // O mesmo evento pedido duas vezes no mesmo instante soa uma vez só.
 const agora=performance.now()
 if(agora-(ultimo[evento]??-1e9)<45)return
 ultimo[evento]=agora
 const [nome,inicio]=e.f[Math.floor(Math.random()*e.f.length)]
 const pronto=prontos.get(nome)
 if(pronto&&ctx.state==='running')return tocar(pronto,inicio,e)
 // Logo depois do primeiro clique o som ainda está chegando. Espera um instante e desiste se demorar.
 decodificar(nome).then(b=>{
  if(b&&ligado&&ctx.state==='running'&&performance.now()-agora<700)tocar(b,inicio,e)
 })
}
export const somLigado=()=>ligado
// Chamado por um clique no Menu, então já pode acordar o som na mesma hora.
export function alternarSom(){
 ligado=!ligado
 try{localStorage.setItem('alma-som',ligado?'ligado':'mudo')}catch{}
 if(ligado){
  carregar()
  despertar()
  som('armar')
 }
 return ligado
}
if(ligado)carregar()
for(const tipo of ['click','keydown'])addEventListener(tipo,despertar,{capture:true,passive:true})

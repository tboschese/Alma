import {jogador,acao,baralho,opcoes,aplicar,resolver,desfecho,efeito,assentar} from './motor.js'
import {escolher} from './bot.js'
// Uma partida de uma pessoa (lado a) contra o agente (lado b). Sem DOM: serve à tela e aos testes.
// ids e jds já chegam embaralhados, na ordem de compra.
// Variante experimental sem baralho fixo: monte traz os 56 Menores embaralhados. Cada lado
// compra quatro e os dois seguem comprando da mesma pilha, então cada carta aparece uma vez no duelo.
// mao é quantas cartas cada lado tem na hora de escolher (a mão inicial tem uma a menos, e a compra completa).
// ruido é o quanto o agente hesita (ver bot.js). plano 4 é o Mestre, que usa o que é público do seu lado da mesa.
export function novoDuelo({reg,rival,ids,jds,monte=null,plano=1,eclipse=false,sorteio,mao=5,ruido=0}){
 if(![3,4,5].includes(mao))throw Error('A mão tem 3, 4 ou 5 cartas.')
 const ini=mao-1
 if(monte&&(monte.length!==56||new Set(monte).size!==56||!monte.every(k=>Number.isInteger(k)&&k>=0&&k<56)))throw Error('O monte comum usa os 56 arcanos menores.')
 const pilha=monte&&monte.slice(2*ini)
 const d=monte?{hand:monte.slice(0,ini),stock:pilha,past:[]}:baralho(ids)
 const e=monte?{hand:monte.slice(ini,2*ini),stock:pilha,past:[]}:baralho(jds)
 // Com a mão menor, as cartas que sobram voltam para o alto do baralho, na mesma ordem.
 if(!monte)for(const f of [d,e])while(f.hand.length>ini)f.stock.unshift(f.hand.pop())
 const s={a:jogador(reg),b:jogador(rival),d,e,comum:!!monte,r:0,extra:false,plano,ruido,eclipse,sorteio,log:[],fim:null,rival:null,compra:[-1,-1],
  habito:[0,0],folga:null}
 abrirRodada(s)
 return s
}
function abrirRodada(s){
 if(s.r>=(s.comum?40:17))throw Error('Duelo não encerrou')
 s.r++
 s.compra=[s.d,s.e].map(f=>{if(!f.stock.length)return -1;const id=f.stock.shift();f.hand.push(id);return id})
 // O agente decide antes de você, só com o que é público: as cartas que já saíram do seu lado (no monte comum, todas as
 // que ele já viu), quantas você tem na mão e quantas vezes você preparou um Presságio quando podia.
 const publico={vistas:s.comum?[...s.d.past,...s.e.past,...s.e.hand,s.b.omen].filter(k=>k>=0):s.d.past,mao:s.d.hand.length,habito:s.habito}
 s.rival=escolher(s.b,s.a,s.e.hand,s.plano,s.r,s.extra,s.eclipse,s.sorteio,s.ruido,publico)
 // O quanto a melhor jogada dele ficou à frente da segunda: a mesa usa para o tempo que ele leva pensando.
 s.folga=publico.folga??null
}
export const jogadas=s=>opcoes(s.a,s.d.hand,s.extra)
// Soma das suas cartas e do seu Regente supondo que o rival só resolva o Presságio à vista.
// O Presságio de A Lua espera oculto: a previsão sabe que ele existe, mas não o lê (o Espelho de Bronze não o copia antes da hora).
export const oculto=p=>p.reg===18&&p.omen>=0
const aVista=s=>({...acao(-1,s.b.omen),oculto:oculto(s.b)})
export const previsao=(s,m)=>efeito(s.a,s.b,m,aVista(s),s.r)
// O que uma carta soma por conta própria na jogada m, na mesma suposição da previsão.
export function parcela(s,m,id){
 const partes=[]
 efeito(s.a,s.b,m,aVista(s),s.r,partes)
 return partes.find(p=>p.id===id)
}
// O mesmo para o Presságio à vista do rival, supondo que ele não jogue mais nada.
export function parcelaRival(s){
 if(oculto(s.b))return null
 const partes=[]
 efeito(s.b,s.a,acao(-1,s.b.omen),acao(-1,s.a.omen),s.r,partes)
 return partes[0]
}
function lado(me,foe,m,n,res,antes,round){
 const partes=[]
 const real=efeito(me,foe,m,n,round,partes),base=efeito({...me,reg:4},foe,m,n,round)
 // Presságio adiado pela Emboscada do outro lado: não resolveu e segue à espera. A tela conta a rodada pelo que
 // resolveu (jogada, sem ele) e sabe qual carta ficou (adiado). pedida é a jogada como foi feita, para o diário.
 const adiado=partes.find(p=>p.adiada)?.id??-1
 return {reg:me.reg,jogada:adiado<0?m:{...m,fore:-1},pedida:m,adiado,pressagioAntes:antes.omen,hp0:antes.hp,hp1:res.hp,res,ef:real,
  partes:partes.filter(p=>!p.adiada),guarda0:antes.guard,
  bonus:{a:res.attack-base.a,b:real.b-base.b,h:real.h-base.h,p:real.p-base.p,r:real.r-base.r},
  despertar:me.reg===20&&res.spent&&!antes.spent}
}
export function jogar(s,m){
 if(s.fim)throw Error('O duelo já terminou')
 const n=s.rival,a0={...s.a},b0={...s.b}
 if(s.a.omen<0&&!s.extra&&s.d.hand.length){s.habito[0]++;if(m.set>=0)s.habito[1]++}
 aplicar(s.a,s.d,m,s.extra);aplicar(s.b,s.e,n,s.extra)
 const [x,y]=resolver(s.a,s.b,m,n,s.r,s.eclipse)
 assentar(s.d,m,x);assentar(s.e,n,y)
 const entrada={r:s.r,extra:s.extra,lados:[lado(s.a,s.b,m,n,x,a0,s.r),lado(s.b,s.a,n,m,y,b0,s.r)],fim:null,novaExtra:false}
 // velado: a carta que o rival deixa à espera (preparada ou adiada) não é mostrada a você.
 entrada.lados[1].velado=s.b.reg===18
 const temA=!!(s.d.stock.length+s.d.hand.length),temB=!!(s.e.stock.length+s.e.hand.length)
 const res=desfecho(x,y,s.extra,temA,temB)
 if(res==='extra'){s.extra=true;x.hp=y.hp=1;entrada.novaExtra=true}
 else if(res!==null){
  const tipo=s.extra?'extra':x.hp>0&&y.hp>0?'estoque':x.hp<=0&&y.hp<=0?'dupla':'queda'
  // eclipse: quanto o Eclipse tirou de cada um na última rodada. É 0 quando as cartas decidiram antes dele.
  s.fim=entrada.fim={res,tipo,hp:[x.hp,y.hp],rodadas:s.r,eclipse:x.fatigue}
 }
 s.a=x;s.b=y;s.log.push(entrada)
 if(!s.fim)abrirRodada(s)
 return entrada
}
// Aceitar destino: você entrega o duelo, a qualquer momento antes do fim. As vidas ficam como estavam e o rival vence.
export function aceitarDestino(s){
 if(s.fim)throw Error('O duelo já terminou')
 return s.fim={res:-1,tipo:'destino',hp:[s.a.hp,s.b.hp],rodadas:s.r}
}

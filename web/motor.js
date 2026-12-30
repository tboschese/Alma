import {menores,regentes} from './cartas.js'
export const suit=i=>i<0?-1:Math.floor(i/14)
const bit=i=>i<0?0:1<<suit(i)
const pop=Array.from({length:16},(_,i)=>i.toString(2).split('1').length-1)
// lastId: a última carta que o lado resolveu (Memória das Águas a repete). embalo: rodadas seguidas ferindo o rival (O Carro).
export const jogador=(reg=0,hp=reg===15?18:20)=>({reg,hp,guard:0,hurt:false,mask:0,last:0,spent:false,omen:-1,lastId:-1,embalo:0})
export const acao=(now=-1,fore=-1,set=-1)=>({now,fore,set})
// O que a carta soma sem nenhuma condição cumprida. A tela compara com a rodada em curso
// para acender o que a situação acrescentou.
const neutro={hp:20,enemy:20,hurt:false,foeHurt:false,guard:0,enemyGuard:0,mask:0,last:0,suits:0,round:1,active:0,
 set:false,setByRival:false,omen:false,rival:false,pair:false,single:false,different:false,fore:false,other:-1,swap:false,contra:0,
 pain:0,calmo:false,par:null,soDois:false,agora:null,embalo:0}
export const base=id=>menores[id].efeito(neutro)
// Uma ação já normalizada só contém os IDs a resolver e o que vai esperar.
// Presságio cumprido: a rodada em que o Presságio resolve vale isto a mais.
export const CUMPRIDO={a:2,b:1}
// Guarda baixa: quem prepara um Presságio não se defende nesta rodada. O golpe que receber causa isto a mais.
export const GUARDA_BAIXA=1
// Despertar: a vida com que O Julgamento se levanta, uma vez por duelo.
export const DESPERTAR=1
// Entrega: o máximo de dano que O Enforcado sofre do golpe do rival na rodada em que prepara um Presságio.
export const ENTREGA=8
// Cartas que agem como outra. Memória das Águas repete a última carta do seu Passado; Espelho de Bronze copia o
// Presságio que o rival resolve (vivo diz se ele resolve mesmo) e soma a cópia ao próprio escudo. Devolve a carta
// que de fato vale e se ela chega como cópia de um Presságio. Uma cópia segue no máximo três passos e um espelho não copia outro.
function alvo(id,me,n,vivo,passo=0,copia=false){
 const k=menores[id]
 if(passo<3){
  if(k.eco&&me.lastId>=0&&me.lastId!==id)return alvo(me.lastId,me,n,vivo,passo+1,copia)
  if(k.espelho&&vivo&&n.fore>=0&&!n.oculto&&!menores[n.fore].espelho)return alvo(n.fore,me,n,vivo,passo+1,true)
 }
 return {id,copia}
}
// Emboscada: jogada no Presente, adia o Presságio que o outro lado resolveria. Vale também para a carta que a repete.
// adia(me,m,n): o lado me, com a jogada m, adia o Presságio da jogada n.
// A cópia do Espelho de Bronze chega como Presságio, então nunca adia.
export function adia(me,m,n){
 if(m.now<0||n.fore<0)return false
 const k=alvo(m.now,me,n,true)
 return !k.copia&&!!menores[k.id].adia
}
// partes, quando informado, recebe o que cada carta somou. A tela usa isso para mostrar a conta.
export function efeito(me,foe,m,n,round,partes){
 // Presságio adiado não resolve: nesta rodada o lado resolve só o Presente, e o Presságio segue à espera.
 const adiado=m.fore>=0&&adia(foe,n,m),vivo=n.fore>=0&&!adia(me,m,n)
 const now=m.now,fore=adiado?-1:m.fore
 const active=bit(now)|bit(fore)
 const s={hp:me.hp,enemy:foe.hp,hurt:me.hurt,foeHurt:foe.hurt,guard:me.guard,enemyGuard:foe.guard,
  mask:me.mask,last:me.last,suits:pop[me.mask],round,active,set:m.set>=0,setByRival:n.set>=0,
  omen:fore>=0,rival:n.fore>=0,pair:now>=0&&fore>=0,single:(now>=0)!=(fore>=0),
  different:pop[active]>1,fore:false,other:-1,swap:!!m.swap,contra:bit(n.now)|(vivo&&!n.oculto?bit(n.fore):0),
  pain:me.damage||0,calmo:me.attack===0,par:null,soDois:(now>=0)!=(fore>=0)&&(n.now>=0)!=vivo,agora:null,embalo:me.embalo||0}
 // agora: o que a carta soma quando é a única que o lado resolve (A Roda da Fortuna dobra).
 const e={a:0,b:0,p:0,h:0,r:0,t:0,d:0,gift:0}
 // Cada carta é lida duas vezes: a primeira dá o que ela soma por conta própria, que a outra carta pode consultar.
 const postas=[[now,false,suit(fore)],[fore,true,suit(now)]].filter(([id])=>id>=0)
 function ler([id,emPressagio,outra],par){
  const k=alvo(id,me,n,vivo)
  s.fore=emPressagio||k.copia;s.other=outra;s.par=par
  const v={...menores[k.id].efeito(s)}
  // O espelho soma a cópia ao escudo que ele mesmo concede.
  if(k.copia){s.fore=emPressagio;for(const [c,n] of Object.entries(menores[id].efeito(s)))v[c]=(v[c]||0)+n}
  return {v,como:k.id}
 }
 const sozinhas=postas.map(p=>ler(p,null).v)
 postas.forEach((p,i)=>{
  const {v,como}=ler(p,sozinhas[1-i]||null)
  if(partes)partes.push({id:p[0],...v,...(como!==p[0]&&{como})})
  if(postas.length===1)s.agora=v
  e.a+=v.a||0;e.b+=v.b||0;e.h+=v.h||0;e.p+=v.p||0;e.r+=v.r||0;e.t+=v.t||0;e.d+=v.d||0;e.gift+=v.gift||0
 })
 if(adiado&&partes)partes.push({id:m.fore,adiada:true})
 s.fore=fore>=0;s.other=-1;s.par=null
 if(fore>=0){e.a+=CUMPRIDO.a;e.b+=CUMPRIDO.b}
 // Só há guarda baixa para quem ataca: cura e escudo não ganham nada com ela.
 if(n.set>=0&&e.a>0)e.a+=GUARDA_BAIXA
 regentes[me.reg].passiva(s,e)
 e.b+=me.guard
 return e
}
function preparar(me,e,o){
 e.h+=o.gift
 e.h=Math.min(e.h,20-me.hp)
}
export function impacto(at,def){
 // A penetração consome proteção comum primeiro. A parte refletora bloqueia primeiro.
 const useful=Math.max(0,def.b-at.p),block=Math.min(at.a,useful)
 return {block,received:at.a-block,reflect:Math.min(def.r,block),left:useful-block}
}
// Vida depois das cartas da rodada: cura, Cálice, dano sofrido e custo próprio. Ela não passa de 20.
const depois=(me,e,i,j,t)=>Math.min(20,me.hp+e.h+t-i.received-j.reflect-e.d)
function finalizar(me,m,e,i,j,t,fatigue){
 const damage=i.received+j.reflect
 let hp=depois(me,e,i,j,t)-fatigue
 const revive=me.reg===20&&!me.spent&&hp<=0
 if(revive) hp=DESPERTAR
 return {reg:me.reg,hp,guard:me.reg===4?Math.min(i.left,2):0,hurt:damage>0,
  mask:me.mask|bit(m.now)|bit(m.fore),last:bit(m.now)||bit(m.fore)||me.last,spent:me.spent||revive,omen:m.set,
  lastId:m.now>=0?m.now:m.fore>=0?m.fore:me.lastId,embalo:me.reg===7&&j.received>0?Math.min(3,(me.embalo||0)+1):0,
  damage,block:i.block,reflected:i.reflect,attack:e.a,heal:e.h,transfer:t,loss:e.d,fatigue,poupado:i.poupado||0}
}
export function resolver(x,y,m,n,round=1,eclipse=false){
 const e=efeito(x,y,m,n,round),f=efeito(y,x,n,m,round)
 preparar(x,e,f);preparar(y,f,e)
 const i=impacto(f,e),j=impacto(e,f)
 // O Enforcado, na rodada em que prepara um Presságio, sofre no máximo ENTREGA de dano do golpe.
 for(const [lado,jogada,golpe] of [[x,m,i],[y,n,j]])if(lado.reg===12&&jogada.set>=0){golpe.poupado=Math.max(0,golpe.received-ENTREGA);golpe.received-=golpe.poupado}
 const tr=e.t-f.t
 // O Eclipse fecha a rodada e só cai se as cartas não derrubaram ninguém: quem zera o rival primeiro vence ali.
 const fatigue=eclipse&&round>=9&&depois(x,e,i,j,tr)>0&&depois(y,f,j,i,-tr)>0?3:0
 // O Presságio adiado continua sendo o Presságio do lado: não entra no Passado nem conta como resolvido.
 const fica=(k,adiado)=>adiado?{...k,fore:-1,set:k.fore}:k
 return [finalizar(x,fica(m,adia(y,n,m)),e,i,j,tr,fatigue),finalizar(y,fica(n,adia(x,m,n)),f,j,i,-tr,fatigue)]
}
export function baralho(ids){
 if(ids.length!==16||new Set(ids).size!==16||!ids.every(k=>Number.isInteger(k)&&k>=0&&k<56))throw Error('São necessários 16 arcanos menores distintos.')
 // Três cartas de cada naipe impedem o baralho só de cura e escudo, que arrasta o duelo até o fim das cartas.
 if([0,1,2,3].some(n=>ids.filter(k=>suit(k)===n).length<3))throw Error('O baralho precisa de pelo menos 3 cartas de cada naipe.')
 return {hand:ids.slice(0,4),stock:ids.slice(4),past:[]}
}
export function opcoes(me,hand,extra=false){
 const all=[]
 if(!hand.length)return [{...acao(-1,me.omen),swap:false}]
 for(const id of hand){
   all.push({...acao(id,me.omen),swap:false})
   if(!extra&&me.omen<0)all.push({...acao(-1,-1,id),swap:false})
 }
 if(me.reg===0&&me.omen>=0){
   for(const id of hand)for(const target of [...hand,me.omen]){
     if(target!==id)all.push({...acao(target,id),swap:true})
   }
 }
 return all
}
export function aplicar(me,deck,m,extra=false){
 if(!opcoes(me,deck.hand,extra).some(k=>k.now===m.now&&k.fore===m.fore&&k.set===m.set&&!!k.swap===!!m.swap))throw Error('Jogada inválida')
 if(m.swap){deck.hand.splice(deck.hand.indexOf(m.fore),1,me.omen)}
 const id=m.set>=0?m.set:m.now
 if(id>=0)deck.hand.splice(deck.hand.indexOf(id),1)
 if(m.fore>=0)deck.past.push(m.fore)
 if(m.now>=0)deck.past.push(m.now)
}
// aplicar leva o Presságio em resolução ao Passado antes de as jogadas se encontrarem. Se ele foi adiado, volta de lá.
export function assentar(deck,m,depois){
 if(m.fore>=0&&depois.omen===m.fore)deck.past.splice(deck.past.lastIndexOf(m.fore),1)
}
export function desfecho(a,b,extra=false,temA=true,temB=true){
 if(extra)return Math.sign(a.hp-b.hp)
 if(a.hp<=0||b.hp<=0){
  if(a.hp===b.hp&&temA&&temB)return 'extra'
  return Math.sign(a.hp-b.hp)
 }
 if(!temA&&!temB&&a.omen<0&&b.omen<0)return Math.sign(a.hp-b.hp)
 return null
}
